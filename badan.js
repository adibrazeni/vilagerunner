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
/* Leret tangan di udara. Bentuk dan arah jari tak dikira: yang diikut ialah pergerakan buku tapak tangan dari titik tengah.
   Leret keluar dari tengah = isyarat. Patah balik ke tengah tak dikira, jadi tangan boleh balik sendiri. */
class Tangan {
  constructor() { this.sens = 1; this.reset(); }
  reset() { this.cal = 1; this.lane = 0; this.duck = false; this.jumps = this.ducks = 0; this.seen = this.masuk = 0; this.f = null; this.g = ''; this.luar = ''; this.siap = false; this.diam = 0; this.tG = this.tBalik = -9; this.jejak = []; this.kira = {u: 0, d: 0, l: 0, r: 0}; }
  /* x: + = kanan pemain, y: + = bawah, dalam nisbah tinggi gambar. size = pergelangan ke buku jari */
  static measure(p, asp) {
    const P = i => [-p[i][0] * asp, p[i][1]], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), w = P(0), pal = [5, 9, 13, 17].map(P), c = pal.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]);
    return {x: asp + c[0], y: c[1], size: Math.max(.02, D(c, w), D(P(5), P(17)) * 1.15)};
  }
  update(p, t, asp) { this.gerak(Tangan.measure(p, asp), t); }
  gerak(m, t) {
    const dt = t - this.seen, f = this.f; this.seen = t;
    /* tangan baru muncul, atau melompat ke tangan lain: tetapkan titik tengah dulu, jangan kira naik ke skrin sebagai lompat */
    if (!f || dt > .6 || Math.hypot(m.x - f.x, m.y - f.y) > f.size * (dt < .12 ? 3.6 : 5)) { this.f = {...m, t}; this.size = m.size; this.rumah = {x: m.x, y: m.y}; this.jejak = [{x: m.x, y: m.y, t}]; this.siap = false; this.masuk = t; this.luar = ''; this.diam = 0; this.vx = this.vy = 0; return; }
    if (dt <= 0) return;
    this.size += (m.size - this.size) * Math.min(1, dt * 4); this.f = {...m, t}; const J = this.jejak; J.push({x: m.x, y: m.y, t}); while (J.length > 2 && t - J[1].t >= .07) J.shift();
    const a = J[0], S = this.size, w = Math.max(.001, t - a.t), vx = this.vx = (m.x - a.x) / S / w, vy = this.vy = (m.y - a.y) / S / w, laju = Math.hypot(vx, vy), R = this.rumah;
    this.diam = laju < 1.1 ? this.diam + dt : 0;
    if (!this.siap) { R.x = m.x; R.y = m.y; if (this.diam > .1 || t - this.masuk > .7) this.siap = true; return; }
    this.cuba(t);
    /* titik tengah ikut perlahan bila tangan berehat; kalau tangan ditahan di tempat baru, situ jadi tengah baru */
    if (this.luar) { if (this.diam > .5) { R.x = m.x; R.y = m.y; this.luar = ''; } }
    else if (laju < 1.6) { const k = Math.min(1, dt * 2.2); R.x += (m.x - R.x) * k; R.y += (m.y - R.y) * k; }
    this.duck = this.luar === 'd' && t - this.tG < 1.2;
  }
  /* ada leretan? ramal = berapa saat ke depan, untuk bingkai yang kabur */
  cuba(t, ramal = .03) {
    const m = this.f, R = this.rumah, S = this.size, vx = this.vx, vy = this.vy, dx = (m.x - R.x) / S + vx * ramal, dy = (m.y - R.y) / S + vy * ramal, L = this.luar, had = .62 / this.sens;
    if (L) { const sisi = L === 'l' || L === 'r', maju = (sisi ? dx : dy) * (L === 'r' || L === 'd' ? 1 : -1); if (maju < .4) { this.luar = ''; this.tBalik = t; this.dari = L; } }
    const datar = Math.abs(dx) > Math.abs(dy), g = datar ? dx > 0 ? 'r' : 'l' : dy > 0 ? 'd' : 'u', jauh = Math.max(Math.abs(dx), Math.abs(dy)), v = datar ? vx * Math.sign(dx) : vy * Math.sign(dy), lain = Math.min(Math.abs(dx), Math.abs(dy));
    if (this.luar) {                                               // masih di luar: terima leret ke paksi lain sahaja
      if (g === this.luar || datar === (this.luar === 'l' || this.luar === 'r') || jauh < had * 1.25 || v < 2.4 || Math.abs(datar ? vx : vy) < Math.abs(datar ? vy : vx) * 1.5) return false;
    } else {
      /* baru balik dari arah bertentangan: terlajak sikit tak dikira */
      const songsang = {u: 'd', d: 'u', l: 'r', r: 'l'}[g] === this.dari && t - this.tBalik < .4;
      if (jauh < had * (songsang ? 1.6 : 1) || v < 1.9 || jauh < lain * 1.25 && jauh < had * 1.7) return false;
    }
    this.luar = this.g = g; this.tG = t; this.kira[g]++; this.diam = 0;
    if (g === 'u') { this.jumps++; this.duck = false; } else if (g === 'd') { this.ducks++; this.duck = true; } else this.lane = Math.max(-1, Math.min(1, this.lane + (g === 'r' ? 1 : -1)));
    return true;
  }
  /* tangan kabur semasa leret laju: habiskan leretan ikut arah terakhir */
  hilang(t) {
    const f = this.f, R = this.rumah, keluar = f && (f.x - R.x) * this.vx + (f.y - R.y) * this.vy > .25 * this.size * Math.hypot(this.vx, this.vy);   // hanya kalau bergerak menjauhi tengah
    if (keluar && this.siap && !this.luar && !this.ramal && t - this.tBalik > .4 && t - this.seen < .3 && Math.hypot(this.vx, this.vy) > 3.2) { this.ramal = true; this.cuba(t, .12); }
    if (t - this.tG > 1.2 || t - this.seen > .5) this.duck = false;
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
    this.poses.forEach((p, i) => p && this.bodies[i].update(p, t, asp)); if (this.kind === 'tangan') this.bodies.forEach((b, i) => { if (this.poses[i]) b.ramal = false; else b.hilang(t); });
  },
  /* 2 pemain: siapa di kiri skrin = pemain 1, dan kekal ikut kedudukan terakhir */
  assign(ps, t, asp) {
    if (this.kind === 'tangan') {                                  // kekal pada tangan yang sedang diikuti, walaupun leret laju atau melintasi tengah skrin
      const out = [], best = []; for (const p of ps) {
        const m = Tangan.measure(p, asp), dekat = this.bodies.map((b, i) => i < this.n && b.f && t - b.seen < .45 ? Math.hypot(m.x - b.f.x, m.y - b.f.y) / b.size : 99), k = dekat[1] < dekat[0] ? 1 : 0, ikut = dekat[k] < 3.4, i = ikut ? k : this.n > 1 && m.x > asp / 2 ? 1 : 0;
        const s = ikut ? 100 - dekat[k] : m.size; if (!(best[i] >= s)) { best[i] = s; out[i] = p; }
      } return out;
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
