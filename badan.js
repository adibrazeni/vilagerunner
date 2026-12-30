/* Webcam -> gerakan badan atau isyarat tangan. Model MediaPipe jalan dalam worker, dalam browser sendiri. */
{
const WORKER = `
let lm, hand, exports = {}, WASM;
const realFetch = self.fetch;
self.fetch = (u, o) => String(u && u.url || u).endsWith('.wasm') ? Promise.resolve(new Response(WASM, {headers: {'Content-Type': 'application/wasm'}})) : realFetch(u, o);
self.importScripts = () => { self.ModuleFactory = FACTORY; };
/*CJS*/
var FACTORY = (function(){ /*LOADER*/
  return ModuleFactory; })();
onmessage = async e => {
  const m = e.data;
  if (m.init) {
    WASM = m.wasm; hand = m.kind === 'tangan';
    for (const delegate of m.dg) {
      try {
        lm = await (hand ? exports.HandLandmarker : exports.PoseLandmarker).createFromOptions({wasmLoaderPath: 'x.js', wasmBinaryPath: 'x.wasm'}, {
          baseOptions: {modelAssetBuffer: new Uint8Array(m.model.slice(0)), delegate},
          canvas: new OffscreenCanvas(1, 1),
          runningMode: 'VIDEO', minTrackingConfidence: hand ? .4 : .5, ...(hand ? {numHands: 2 * m.n, minHandDetectionConfidence: .35, minHandPresenceConfidence: .4} : {numPoses: m.n, minPoseDetectionConfidence: .35, minPosePresenceConfidence: .5})});
        /* panaskan enjin supaya bingkai pertama tak lambat */
        const k = new OffscreenCanvas(480, 360); k.getContext('2d').fillRect(0, 0, 480, 360); lm.detectForVideo(k, 1); lm.detectForVideo(k, 2);
        postMessage({ready: delegate}); return;
      } catch (err) { if (delegate === 'CPU') postMessage({fail: String(err && err.message || err)}); }
    }
  } else if (m.n) { await lm.setOptions(hand ? {numHands: 2 * m.n} : {numPoses: m.n}); }
  else if (m.bmp) {
    let out = [];
    try { out = lm.detectForVideo(m.bmp, m.t).landmarks.map(p => p.map(q => [q.x, q.y, hand ? 1 : q.visibility])); }
    catch (err) { postMessage({fail: String(err)}); }
    m.bmp.close(); postMessage({poses: out, t: m.t});
  }
};`;

/* Satu pemain: tukar titik badan kepada lorong, lompat, tunduk */
class Body {
  constructor() { this.sens = 1; this.level = .35; /* jarak garis dari bahu, dalam nisbah bahu ke pinggang */ this.reset(); }
  reset() { this.lowT = -9; this.vr = 0; this.cal = null; this.lane = 0; this.duck = false; this.air = false; this.seen = 0; this.still = 0; this.f = null; this.jumps = 0; }
  static measure(p, aspect) {
    const [l, r, hl, hr] = [p[11], p[12], p[23], p[24]];
    const x = (l[0] + r[0]) / 2 * aspect, y = (l[1] + r[1]) / 2;
    const sw = Math.hypot((l[0] - r[0]) * aspect, l[1] - r[1]);
    const hip = Math.min(hl[2], hr[2]) > .5 ? Math.hypot(((hl[0] + hr[0]) / 2) * aspect - x, (hl[1] + hr[1]) / 2 - y) : 0;
    return {x, y, size: Math.max(sw * 1.35, hip), ok: Math.min(l[2], r[2]) > .45};
  }
  update(p, t, aspect) {               // t dalam saat
    const m = Body.measure(p, aspect);
    if (!m.ok) return;
    const f = this.f, dt = f ? Math.min(.2, Math.max(.001, t - f.t)) : .033;
    this.vr = f ? .65 * (f.ry - m.y) / dt + .35 * (this.vr || 0) : 0;
    const sx = f ? f.x + (m.x - f.x) * .65 : m.x, sy = f ? f.y + (m.y - f.y) * .75 : m.y;
    this.still = f && Math.hypot(sx - f.x, sy - f.y) / dt < .16 * m.size * 2.4 ? this.still + dt : 0;
    this.f = {x: sx, y: sy, ry: m.y, t}; this.seen = t; this.size = m.size;
    const c = this.cal;
    if (!c) return;
    const dx = -(sx - c.x) / c.size * this.sens;                   // cermin: gerak kanan = +
    const dy = (c.y - m.y) / c.size, v = this.vr / c.size, L = this.level;    // naik = +
    const T = .52, H = .16;
    if (this.lane === 0) this.lane = dx > T ? 1 : dx < -T ? -1 : 0;
    else if (this.lane > 0) { if (dx < T - H) this.lane = dx < -T ? -1 : 0; }
    else if (dx > -T + H) this.lane = dx > T ? 1 : 0;
    /* lompat: bahu cecah garis atas, atau sedang meluru naik dan akan cecah dalam 0.18 s (tak perlu tunggu sampai puncak) */
    if (this.duck) this.lowT = t;                                  // baru bangun dari tunduk: jangan anggap lompat awal
    const ahead = t - (this.lowT ?? -9) < .4 ? .07 : .18;
    if (!this.air && (dy > L || dy > .03 && v > 1.3 && dy + v * ahead > L)) { this.air = true; this.jumps++; this.duck = false; }
    else if (this.air && dy < Math.min(.12, L * .4) && v < .6) this.air = false;
    this.duck = !this.air && (this.duck ? dy < -L * .65 : dy < -L);
    if (!this.air && !this.duck && Math.abs(dy) < .18) {           // garis dasar ikut perlahan bila pemain hampir/jauh
      const k = 1 - Math.exp(-dt / 2.5); c.y += (sy - c.y) * k; c.size += (m.size - c.size) * k * .5;
    }
    this.dx = dx; this.dy = dy;
  }
  calibrate() { if (this.f) { this.cal = {x: this.f.x, y: this.f.y, size: this.size}; this.lane = 0; this.duck = this.air = false; } }
}

/* Satu tangan: arah lima jari jadi arahan. Genggam = rehat. */
class Tangan {
  constructor() { this.reset(); }
  reset() { this.cal = 1; this.lane = 0; this.duck = false; this.jumps = 0; this.seen = 0; this.f = null; this.g = ''; this.raw = ''; this.cnt = 0; this.open = false; this.rest = 0; this.kira = {u: 0, d: 0, l: 0, r: 0}; }
  /* bukaan jari berbanding saiz tapak tangan, dan arah jari (0 = atas, + = kanan pemain) */
  static measure(p, asp) {
    const P = i => [-p[i][0] * asp, p[i][1]], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), w = P(0), pal = [5, 9, 13, 17].map(P), tip = [8, 12, 16, 20].map(P);
    const size = Math.max(1e-4, pal.reduce((s, q) => s + D(q, w), 0) / 4, D(P(5), P(17)) * 1.15), ext = tip.map(q => D(q, w) / size).sort((a, b) => a - b), open = (ext[0] + ext[1] * 1.5 + ext[2] * 1.5 + ext[3]) / 5;
    const m = tip.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]); return {x: 1 * asp + w[0], y: w[1], size, open, ang: Math.atan2(m[0] - w[0], w[1] - m[1]) * 180 / Math.PI};
  }
  static arah(a) { const q = Math.abs(a); return q < 34 ? 'u' : q > 142 ? 'd' : q > 46 && q < 128 ? a > 0 ? 'r' : 'l' : ''; }
  update(p, t, asp) {
    const m = Tangan.measure(p, asp), dt = this.f ? Math.min(.2, t - this.f.t) : .03, lama = t - this.seen > .6;
    this.f = {...m, t}; this.seen = t; this.size = m.size;
    this.open = this.open ? m.open > 1.35 : m.open > 1.48;
    const g = this.open ? Tangan.arah(m.ang) : 'g';
    if (g !== this.raw || lama) { this.raw = g; this.cnt = 1; } else this.cnt++;
    this.rest = g === 'g' ? this.rest + dt : 0;
    /* sahkan dua bingkai berturut-turut supaya tangan yang sedang beralih tak dikira */
    if (g && this.cnt >= 2 && g !== this.g) {
      this.g = g; if (g !== 'g') this.kira[g]++;
      if (g === 'u') this.jumps++; else if (g === 'l') this.lane = Math.max(-1, this.lane - 1); else if (g === 'r') this.lane = Math.min(1, this.lane + 1);
    }
    this.duck = this.g === 'd';
  }
  calibrate() { this.lane = 0; }
}

const Cam = {
  cache: {}, kind: 'badan', Tangan, bodies: [new Body(), new Body()], n: 1, on: false, busy: false, poses: [], fps: 0, bil: 0, lambat: .03, kadar: 0, cubaCPU: false, Body,
  /* kind: 'badan' atau 'tangan'. Enjin sama, model lain; setiap satu dimuat turun sekali sahaja */
  async pack(name, n, step) {
    if (this.cache[name]) { step(n); return this.cache[name]; }
    for (let i = 0; i < n; i++) {
      if (!self.MP?.[name]?.[i]) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'm-' + name + i + '.js'; s.onload = ok; s.onerror = () => no(new Error('muat turun terputus')); document.body.append(s); });
      step(1);
    }
    const bin = atob(self.MP[name].join('')), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const buf = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), dv = new DataView(buf), out = [];
    for (let o = 0; o < buf.byteLength;) { const k = dv.getUint32(o, true); out.push(buf.slice(o + 4, o + 4 + k)); o += 4 + k; }
    self.MP[name] = null; return this.cache[name] = out;
  },
  async load(progress, kind = 'badan') {
    if (this.worker && this.kind === kind) return;
    this.worker?.terminate(); this.worker = null; this.kind = kind;
    const n = kind === 'badan' ? 3 : 4; let k = 0; const step = q => progress((k += q) / (n + 3));
    const [cjs, ldr, wasm] = await this.pack('inti', 2, step), [model] = await this.pack(kind, n, step), txt = b => new TextDecoder().decode(b);
    this.data = [wasm, model]; this.src = WORKER.replace('/*CJS*/', () => txt(cjs)).replace('/*LOADER*/', () => txt(ldr));
    await this.boot(['GPU', 'CPU']); progress(1);
  },
  async boot(dg) {
    this.lt = 0; const [wasm, model] = this.data, src = this.src, w = new Worker(URL.createObjectURL(new Blob([src], {type: 'text/javascript'})));
    await new Promise((ok, no) => {
      const to = setTimeout(() => no(new Error('model lambat')), 60000);
      w.onmessage = e => { clearTimeout(to); e.data.ready ? (this.delegate = e.data.ready, ok()) : no(new Error(e.data.fail)); };
      w.onerror = e => { clearTimeout(to); no(new Error(e.message || 'worker')); };
      w.postMessage({init: 1, kind: this.kind, n: this.n, wasm, model, dg});
    });
    w.onmessage = e => this.result(e.data);
    this.worker = w; this.busy = false;
  },
  async open(video) {
    this.video = video;
    if (!this.stream) {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), {name: 'NotAllowedError'});
      this.stream = await navigator.mediaDevices.getUserMedia({video: {width: {ideal: 640}, height: {ideal: 480}, frameRate: {ideal: self.TEL ? 30 : 60}, facingMode: 'user'}, audio: false});
    }
    video.srcObject = this.stream; await video.play();
  },
  start(n) { this.n = n; this.worker.postMessage({n}); this.bodies = [0, 1].map(() => this.kind === 'tangan' ? new Tangan() : new Body()); this.poses = []; this.on = true; this.busy = false; },
  stop() { this.on = false; this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; if (this.video) this.video.srcObject = null; },
  tick() {
    const v = this.video, now = performance.now();
    /* sesetengah kad grafik tersangkut: tukar ke CPU */
    if (this.on && this.busy && this.delegate === 'GPU' && !this.lt && now - this.sent > 12000) { this.worker.terminate(); this.delegate = 'CPU'; this.boot(['CPU']).then(() => this.worker.postMessage({n: this.n})).catch(() => {}); this.sent = now + 6e4; return; }
    if (!this.on || this.busy || v.readyState < 2 || v.currentTime === this.last) return;
    this.last = v.currentTime; this.busy = true; this.sent = now;
    const L = this.kind === 'tangan' ? 512 : 384;
    const k = L / Math.max(v.videoWidth, v.videoHeight), bw = Math.round(v.videoWidth * k), bh = Math.round(v.videoHeight * k);
    /* sesetengah telefon tak sokong kecilkan gambar terus: guna kanvas */
    const kecil = () => { const c = this.kv ??= document.createElement('canvas'); if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; } c.getContext('2d').drawImage(v, 0, 0, bw, bh); return createImageBitmap(c); };
    (this.guna ? kecil() : createImageBitmap(v, {resizeWidth: bw, resizeHeight: bh}).then(b => { if (b.width === bw) return b; this.guna = true; b.close(); return kecil(); }, () => { this.guna = true; return kecil(); }))
      .then(bmp => this.worker.postMessage({bmp, t: performance.now()}, [bmp])).catch(() => { this.busy = false; });
  },
  result(d) {
    this.busy = false;
    if (!d.poses || !this.on) return;
    const t = d.t / 1000, asp = this.video.videoWidth / this.video.videoHeight || 1.33;
    if (this.lt && t - this.lt < 4) { this.lambat = this.lambat * .9 + (t - this.lt) * .1; this.kadar = ++this.bil > 12 ? 1 / this.lambat : 0;
      /* kad grafik sibuk melukis game: cuba pemproses biasa sekali sahaja */
      if (this.delegate === 'GPU' && !this.cubaCPU && this.bil > (this.kadar < 7 ? 12 : 60) && this.kadar < 13) { this.cubaCPU = true; this.busy = true; const w = this.worker; this.bil = 0; this.boot(['CPU']).then(() => { w.terminate(); this.worker.postMessage({n: this.n}); }).catch(() => { this.worker = w; this.busy = false; }); }
    }
    if (this.lt) this.fps += (1 / Math.max(.001, t - this.lt) - this.fps) * .1; this.lt = t;
    this.poses = this.assign(d.poses, t, asp);
    this.poses.forEach((p, i) => p && this.bodies[i].update(p, t, asp)); if (this.kind === 'tangan') this.bodies.forEach(b => { if (t - b.seen > .5) { b.duck = false; b.g = b.raw = ''; b.open = false; } });
  },
  /* 2 pemain: siapa di kiri skrin = pemain 1, dan kekal ikut kedudukan terakhir */
  assign(ps, t, asp) {
    if (this.kind === 'tangan') {                                  // utamakan tangan yang terbuka dan yang sedang diikuti
      const out = [], best = []; for (const p of ps) { const m = Tangan.measure(p, asp), i = this.n > 1 && m.x > asp / 2 ? 1 : 0, b = this.bodies[i], s = m.size * (1 + (m.open > 1.55 ? .5 : 0) + (b.f && t - b.seen < .4 && Math.hypot(m.x - b.f.x, m.y - b.f.y) < b.size * 1.6 ? .7 : 0)); if (!(best[i] >= s)) { best[i] = s; out[i] = p; } } return out;
    }
    const X = p => (1 - (p[11][0] + p[12][0]) / 2) * asp;
    ps = ps.filter(p => Body.measure(p, asp).ok);
    if (this.n === 1) { ps.sort((a, b) => Body.measure(b, asp).size - Body.measure(a, asp).size); return [ps[0]]; }
    if (ps.length >= 2) return ps.slice(0, 2).sort((a, b) => X(a) - X(b));
    if (!ps.length) return [];
    const d = this.bodies.map((b, i) => Math.abs(X(ps[0]) - (b.f ? asp - b.f.x : asp * (i ? .75 : .25))));
    return d[0] <= d[1] ? [ps[0]] : [undefined, ps[0]];
  }
};
self.Cam = Cam;
}
