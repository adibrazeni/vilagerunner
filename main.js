/* Aliran permainan, fizik pemain, kamera, markah, bunyi */
{
const $ = id => document.getElementById(id), {damp, Spring, U, mat, ball, rnd} = Bentuk, {LANE} = Kampung;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), num = n => Math.round(n).toLocaleString('en-US');
const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('larikampung.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('larikampung.' + k, JSON.stringify(v)); } catch {} }};
const show = (id, on) => { $(id).hidden = !on; };

/* ---------- data lokal ---------- */
let best = store.get('markah', {}), roster = store.get('pemain', []), mode = store.get('mod', 1), draft = {name: '', sex: 'L', gaya: 0, baju: 2, warna: 1}, edit = -1, muted = store.get('senyap', false);
$('mutu').addEventListener('click', e => { const v = e.target.closest('button')?.dataset.v; if (!v) return; store.set('mutu', v === 'auto' ? null : +v); if (v === 'auto') store.set('mutuAuto', null); if (roster.length || $('nama').value.trim() === '') location.reload(); else { $('mutuNota').textContent = 'Akan berubah bila game dibuka semula.'; } });
$('mutu').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v == MUTU_PILIH)); if (MUTU_PILIH === 'auto') $('mutuNota').textContent = 'Auto pilih tahap ' + ['ringan', 'sedang', 'cantik'][MUTU] + ' untuk peranti ni.';
if (SENTUH) { $('keyT').textContent = 'Leret skrin'; $('calKey').textContent = 'Leret skrin'; $('key').querySelector('svg').innerHTML = '<path d="M24 5v14M24 5l-5 5M24 5l5 5M24 43V29M24 43l-5-5M24 43l5-5M5 24h14M5 24l5-5M5 24l5 5M43 24H29M43 24l-5-5M43 24l-5 5"/>'; if (!document.documentElement.requestFullscreen) $('bFull').hidden = true; }
$('sens').value = store.get('peka', 1); $('garis').value = store.get('garis2', .35);

/* ---------- three ---------- */
let gl;
try { gl = new THREE.WebGLRenderer({canvas: $('gl'), antialias: MUTU > 0 || TEL, powerPreference: 'high-performance'}); }
catch { $('err').hidden = false; $('err').textContent = 'Browser ini tak dapat papar grafik 3D. Cuba Chrome atau Edge yang terkini.'; skrinGagal($('err').textContent); throw new Error('tiada WebGL'); }
const AWAN = [.95e6, 1.7e6, 4e6][MUTU];   // had piksel ikut tahap grafik
let kali = 1; const kiraPr = () => Math.max(.5, Math.min(devicePixelRatio || 1, [1.6, 1.75, 1.75][MUTU], Math.sqrt(AWAN * kali / (innerWidth * innerHeight)))); let pr = kiraPr();
gl.setPixelRatio(pr); gl.shadowMap.enabled = MUTU > 0; gl.shadowMap.type = MUTU > 1 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap; gl.setScissorTest(true);
{ const r = gl.shadowMap.render; gl.shadowMap.render = (...a) => { Bentuk.fasa.bayang = true; try { r.apply(gl.shadowMap, a); } finally { Bentuk.fasa.bayang = false; } }; }
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#d3e6c4', [44, 52, 58][MUTU], [96, 113, 128][MUTU]);
const sun = new THREE.DirectionalLight('#fff0cf', 3.1); sun.position.set(-7, 14, 7); sun.target.position.set(0, 0, -7); sun.castShadow = MUTU > 0; sun.shadow.mapSize.set(...(MUTU > 1 ? [1536, 1536] : [1024, 1024])); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, {left: -15, right: 15, top: 20, bottom: -14, near: 1, far: 44}); scene.add(sun, sun.target, new THREE.HemisphereLight('#d4efff', '#c9b67a', 2.05));
if (MUTU) { // pantulan langit lembut untuk mata, rambut dan kulit
  const es = new THREE.Scene(), box = (c, x, y, z, s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), new THREE.MeshBasicMaterial({color: c})); m.material.color.multiplyScalar(3); m.position.set(x, y, z); es.add(m); };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ gl_FragColor = vec4(mix(vec3(.62, .42, .26), mix(vec3(1., .9, .75), vec3(.45, .72, 1.), smoothstep(0., .8, p.y)), smoothstep(-.12, .1, p.y)), 1.); }'}));
  es.add(dome); box('#fff2d8', -7, 9, 8, 3.2); box('#cfe8ff', 9, 5, 4, 2.4); const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(es, .02).texture;
}
const world = new Kampung.Dunia(scene);

/* zarah: debu tapak kaki, kilau syiling, hentakan */
class Zarah {
  constructor() { this.n = 130; this.m = new THREE.InstancedMesh(new Bentuk.Build(0).add(ball(1, 10, 8), '#ffffff').geo(), mat({}, 0, 0), this.n); this.m.frustumCulled = false; this.a = Array.from({length: this.n}, () => ({l: 0})); this.i = 0; const c = new THREE.Color('#fff'); for (let i = 0; i < this.n; i++) this.m.setColorAt(i, c); scene.add(this.m); }
  add(x, y, z, vx, vy, vz, s, l, col, g = 6) { const k = this.i++ % this.n; this.a[k] = {x, y, z, vx, vy, vz, s, l, L: l, g}; this.m.setColorAt(k, C1.set(col)); this.m.instanceColor.needsUpdate = true; }
  step(dt, sp) { this.a.forEach((p, i) => { let s = 0; if (p.l > 0) { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(.03, p.y + p.vy * dt); p.z += (p.vz + sp) * dt; s = Math.max(0, p.l / p.L) ** .6 * p.s; } M1.makeScale(s, s, s).setPosition(p.x || 0, s ? p.y : -40, p.z || 0); this.m.setMatrixAt(i, M1); }); this.m.instanceMatrix.needsUpdate = true; }
}
const C1 = new THREE.Color(), M1 = new THREE.Matrix4(), dust = [new Zarah(), new Zarah()], swarm = [new Tebuan.Kawan(scene), new Tebuan.Kawan(scene)], hive = new Tebuan.Sarang(); world.w.add(hive.g); hive.g.visible = false;

/* ---------- bunyi ---------- */
const snd = {
  on() { if (!this.c) { try { this.c = new (window.AudioContext || webkitAudioContext)(); this.g = this.c.createGain(); this.g.gain.value = muted ? 0 : .5; this.g.connect(this.c.destination); this.next = 0; this.k = 0; } catch { return; } } this.c.resume?.(); },
  t(f, d, type = 'sine', v = .2, to = f, at = 0) { if (!this.c || muted) return; const c = this.c, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(this.g); o.start(t); o.stop(t + d + .02); },
  coin(k) { const f = 880 * 2 ** ([0, 2, 4, 7, 9, 12][Math.min(5, k % 6)] / 12); this.t(f, .09, 'triangle', .2); this.t(f * 1.5, .22, 'sine', .16, f * 1.5, .05); },
  durian() { [0, 4, 7, 12, 16].forEach((n, i) => this.t(660 * 2 ** (n / 12), .25, 'triangle', .2, undefined, i * .06)); },
  bell() { for (const a of [0, .1, .2, .5, .6, .7]) { this.t(2100, .16, 'sine', .22, 2080, a); this.t(3150, .12, 'sine', .1, 3120, a); } }, belok() { this.t(300, .35, 'triangle', .2, 760); }, simpang() { for (const a of [0, .22, .44]) { this.t(880, .15, 'square', .09, 880, a); this.t(660, .1, 'triangle', .2, 660, a + .11); } }, splat() { this.t(260, .22, 'sine', .4, 70); this.t(900, .12, 'sawtooth', .05, 160); }, kling() { [1320, 1980, 2640].forEach((f, i) => this.t(f, .5, 'sine', .16, f, i * .03)); }, hon() { for (const a of [0, .24]) { this.t(415, .2, 'square', .1, 415, a); this.t(523, .2, 'square', .08, 523, a); } this.t(70, 1.6, 'sawtooth', .12, 170, .9); }, naik() { [523, 659, 784, 1047].forEach((f, i) => this.t(f, .28, 'triangle', .24, f, i * .09)); },
  /* bunyi ombak bila dekat pantai */
  ombak(on) { if (!this.c) return; if (!this.ob) { const c = this.c, n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (.25 + .75 * Math.sin(i / n * Math.PI) ** 2); const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 750; this.ob = c.createGain(); this.ob.gain.value = 0; s.connect(f).connect(this.ob).connect(this.g); s.start(); } this.ob.gain.setTargetAtTime(on ? .22 : 0, this.c.currentTime, .4); }, power(t) { [0, 4, 7, 12, 16, 19].forEach((n, i) => this.t((t === 3 ? 330 : t === 4 ? 440 : 392) * 2 ** (n / 12), .22, t === 3 ? 'sawtooth' : 'triangle', t === 3 ? .09 : .22, undefined, i * .055)); }, yelp() { this.t(420, .3, 'triangle', .3, 980); this.t(980, .25, 'triangle', .22, 520, .28); }, twang() { this.t(700, .22, 'triangle', .3, 180); this.t(90, .1, 'square', .08, 60); }, thud() { this.t(160, .25, 'sine', .5, 55); this.t(420, .08, 'square', .06, 200); },
  /* dengung tebuan, makin kuat bila dekat */
  buzz(v) { if (!this.c) return; if (!this.bz) { const c = this.c, o = c.createOscillator(), o2 = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(); this.bz = c.createGain(); this.bz.gain.value = 0; o.type = o2.type = 'sawtooth'; o.frequency.value = 172; o2.frequency.value = 187; l.frequency.value = 7; lg.gain.value = 14; l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .8; o.connect(f); o2.connect(f); f.connect(this.bz).connect(this.g); o.start(); o2.start(); l.start(); } this.bz.gain.setTargetAtTime(v, this.c.currentTime, .12); }, heart() { [0, 5, 9, 12].forEach((n, i) => this.t(523 * 2 ** (n / 12), .3, 'sine', .24, undefined, i * .08)); }, jump() { this.t(260, .2, 'sine', .25, 620); }, duck() { this.t(420, .16, 'sine', .18, 190); }, land() { this.t(120, .1, 'sine', .3, 60); },
  hit() { this.t(190, .3, 'sawtooth', .17, 55); this.t(95, .35, 'sine', .4, 40); }, grunt() { for (let i = 0; i < 4; i++) this.t(130 + (i % 2) * 40, .11, 'sawtooth', .15, 62, i * .13); for (let i = 0; i < 9; i++) this.t(95, .05, 'sine', .28, 48, .1 + i * .11); }, beep(h) { this.t(h ? 1040 : 520, h ? .5 : .16, 'triangle', .28); },
  /* irama kompang + melodi ringkas, dijadualkan awal */
  music(on, sp) { if (!this.c || muted || !on) { this.next = 0; return; } const T = this.c.currentTime, s = 60 / (104 + sp * 1.6) / 2; if (!this.next || this.next < T) this.next = T + .05; while (this.next < T + .15) { const k = this.k++ % 32, at = this.next - T, mel = [0, , 4, 7, , 7, 9, 7, 4, , 7, 4, 2, , , , 2, , 4, 7, , 9, 12, 9, 7, , 4, 2, 0, , , ,][k]; if (mel !== undefined) this.t(392 * 2 ** (mel / 12), .26, 'triangle', .055, undefined, at); if ([0, 3, 6, 8, 11, 14].includes(k % 16)) this.t(150, .12, 'sine', .15, 75, at); if (k % 4 === 2) this.t(620, .04, 'square', .018, 420, at); if (k % 8 === 0) this.t(98 * [1, 1, .749, .89][k / 8 | 0], .5, 'sine', .11, undefined, at); this.next += s; } }
};

/* ---------- pemain ---------- */
const G = 35, FALL = 43, V0 = 11, HIT = 1.7, NYAWA = 5, KUASA = [null, null, null, {k: 'laju', n: 'Laju', s: 7, c: '#e8402f', m: 'Cili api! Rempuh!'}, {k: 'dua', n: 'Markah ×2', s: 10, c: '#7f3fd0', m: 'Markah berganda!'}, {k: 'wau', n: 'Terbang', s: 7, c: '#17967f', m: 'Terbang!'}, {k: 'magnet', n: 'Magnet', s: 8, c: '#c9302c', m: 'Magnet syiling!'}, {k: 'saji', n: 'Tudung saji', s: 1, c: '#1c8f6a', m: 'Perisai tudung saji!'}, {k: 'asap', n: 'Ubat nyamuk', s: 8, c: '#7d8a90', m: 'Tebuan lari!'}, {k: 'teh', n: 'Teh tarik', s: 5, c: '#b8692e', m: 'Relaks... teh tarik'}], PW0 = () => ({laju: 0, dua: 0, wau: 0, magnet: 0, saji: 0, asap: 0, teh: 0}), TAHAP = [0, 30, 60, 100, 150], {JENIS} = Jalan;
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
class Pemain {
  constructor(i, who, n) {
    this.i = i; this.who = who; this.w = new Watak(who); scene.add(this.w.root); this.w.root.rotation.y = Math.PI;
    this.x = 0; this.vx = 0; this.y = 0; this.vy = 0; this.lane = 0; this.buf = 0; this.duckT = 0; this.jn = 0; this.lives = NYAWA; this.coins = 0; this.streak = 0; this.combo = 1; this.pts = 0; this.dodge = 0; this.dur = 0; this.dist = 0; this.inv = 0; this.hitT = 0; this.dead = false; this.off = 0; this.pw = PW0(); this.jal = world.base; this.yaw = 0; this.gx = 0; this.gz = -(world.dist % 8); this.tr = null; this.deadT = 0; this.gap = 2.6; this.sting = 0; this.old = best[who.name]?.best || 0; this.shake = new Spring(420, 16);
    this.cam = new THREE.PerspectiveCamera(60, 1, .1, 600); this.cx = 0; this.cy = 0; this.n = n;
  }
  get score() { return Math.floor(this.dist + this.pts); }
  add(n) { this.pts += n * (this.pw.dua > 0 ? 2 : 1); }
  jump() { if (this.pw.wau <= 0) this.buf = .16; } duckKey() { this.duckT = .72; }
  input() { if (!useCam || this.dead) return; const b = Cam.bodies[this.i]; this.lane = b.lane; if (b.jumps !== this.jn) { this.jn = b.jumps; this.jump(); } if (TGN() && b.ducks !== this.dn) { this.dn = b.ducks; this.buf = 0; this.duckKey(); } this.held = b.duck; }
  physics(h) {
    this.vx += ((this.lane * LANE - this.x) * 210 - this.vx * 27) * h; this.x += this.vx * h;
    this.buf -= h; this.duckT -= h; const want = this.held || this.duckT > 0;
    if (this.y <= 0 && this.buf > 0 && !this.dead) { this.vy = V0; this.y = .001; this.buf = 0; this.duckT = 0; this.jf = true; snd.jump(); }
    if (this.pw.wau > 0 && !this.dead) { this.vy += ((2.95 + .16 * Math.sin(this.pw.wau * 3) - this.y) * 26 - this.vy * 9) * h; this.y = Math.max(.01, this.y + this.vy * h); this.fell = true; this.ducking = false; return; }
    if (this.y > 0) { this.vy -= ((this.vy > 0 ? G : FALL) + (want && this.duckT > 0 ? 55 : 0)) * h; this.y += this.vy * h; if (this.y <= 0) { this.lf = -this.vy; this.y = this.vy = 0; if (this.fell) { this.fell = false; this.inv = Math.max(this.inv, 1.1); this.calm = true; } } }
    const d = want && !this.dead; if (d && !this.ducking && !this.y) snd.duck(); this.ducking = d;
  }
  /* simpang: lorong kiri belok kiri, lorong kanan belok kanan, tengah langgar pokok */
  simpang(dt, speed) {
    const J = world.J; if (!J) return; const z = J.d - world.dist; let t = this.tr;
    if (!t && z < 7) { const free = this.dead || this.pw.wau > 0 || this.fell || this.pw.laju > 0, side = this.x < -1 ? -1 : this.x > 1 ? 1 : 0; t = this.tr = {dir: side || (free ? pick3([-1, 1]) : 0), psi: 0, t: 0, late: !side && !free}; amaran(this.i, false); if (t.dir) snd.belok(); }
    if (!t) return;
    if (!t.dir && z <= 1.1) { t.dir = pick3([-1, 1]); world.sim.hit(); if (!this.dead) { for (let k = 0; k < 26; k++) dust[this.i].add(rnd(-1.6, 1.6), rnd(1.5, 4), -.6, rnd(-3, 3), rnd(-1, 3), rnd(-3, 1), rnd(.08, .17), 1, k % 3 ? '#79bd44' : '#a5d85c', 4); this.hit({d: -1, type: 'pokok', ref: []}); if (!this.dead && this.inv === HIT) say(this.i, 'Aduh, pokok!'); } }
    if (t.dir) { let u; if (t.late) { t.t += dt; u = t.t / .75; } else u = (7 - z) / 14; u = Math.min(1, Math.max(0, u)); t.psi = -t.dir * Math.PI / 2 * u * u * (3 - 2 * u); t.u = u; t.done = u >= 1; }
  }
  mud() { this.combo = 1; this.streak = 0; this.inv = 1; snd.splat(); say(this.i, 'Eee, lumpur!'); const e = $('u' + this.i); e.className = 'lumpur'; void e.offsetWidth; e.className = 'lumpur on'; for (let k = 0; k < 18; k++) dust[this.i].add(this.x + rnd(-.5, .5), .1, 0, rnd(-4, 4), rnd(2, 6), rnd(-6, 1), rnd(.06, .15), .6, k % 2 ? '#5a3219' : '#7a4526', 12); }
  collide(speed) {
    const D = world.dist, H = this.ducking && !this.y ? .95 : 1.62;
    for (const o of world.obs) {
      if (o.done[this.i]) continue; const z = o.d - D;
      if (o.type === 'motor') { if (!o.go || o.fl) continue; const same = Math.abs(this.x - o.lane * LANE) < 1.05; if (z > 1.3) { o.done[this.i] = 1; if (this.inv <= 0 && this.pw.wau <= 0) { this.add(50); this.dodge++; say(this.i, 'Terlepas! +50'); } } else if (Math.abs(z) < 1.1 && same && this.y < 1.3 && this.inv <= 0 && this.pw.wau <= 0 && !this.fell) { o.done[this.i] = 1; this.pw.laju > 0 ? this.smash(o) : this.hit(o); } continue; }
      if (z < -o.hd - .25) { o.done[this.i] = 1; if (this.inv > 0 || this.pw.wau > 0 || this.fell) continue; if (o.lane === null || Math.abs(this.x - o.lane * LANE) < LANE * .6 || o.type === 'blok' && !o.done.p) { if (o.lane === null || o.type === 'bawah' || o.type === 'blok') { this.add(o.type === 'babi' || o.beca ? 50 : 25); if (o.beca) say(this.i, 'Terlepas! +50'); if (o.type === 'babi') say(this.i, 'Terlepas! +50'); this.dodge++; for (const q of world.obs) if (q !== o && q.d === o.d) q.done[this.i] = 1; } } continue; }
      if (z > o.hd + .28 || this.inv > 0 || this.pw.wau > 0 || this.fell) continue;
      const near = o.type === 'babi' ? Math.abs(this.x - o.x) < 1.05 : o.lane === null || Math.abs(this.x - o.lane * LANE) < (o.type === 'blok' ? 1.05 : 1.2);
      if (near && (o.type === 'blok' && !(o.low && this.y > .75) || o.type === 'babi' && this.y < .75 || o.type === 'bawah' && this.y < .5 || o.type === 'atas' && this.y + H > 1.2)) this.pw.laju > 0 ? this.smash(o) : o.mud ? (o.done[this.i] = 1, this.mud()) : this.hit(o);
    }
    for (const c of world.coins) if (!c.got[this.i] && Math.abs(c.d - D) < .55 + speed * .012 && (this.pw.magnet > 0 && c.t === 0 || Math.abs(c.x - this.x) < .95 && c.y > this.y - .3 && c.y < this.y + H + .45)) {
      c.got[this.i] = true; const z = D - c.d, dd = dust[this.i];
      if (c.t > 2) { const k = KUASA[c.t]; this.pw[k.k] = k.s; if (k.k === 'asap' && this.lives < NYAWA) this.lives++; snd.power(c.t); say(this.i, k.m); if (k.k === 'wau') { this.y = Math.max(this.y, .01); world.airCoins(this.i, speed, k.s); } for (let q = 0; q < 16; q++) dd.add(c.x, c.y, z, rnd(-4, 4), rnd(1.5, 6), rnd(-9, -3), rnd(.07, .14), .6, q % 2 ? k.c : '#fff3b0', 8); continue; }
      if (c.t === 2) { snd.heart(); if (this.lives < NYAWA) { this.lives++; say(this.i, '+1 nyawa'); } else { this.add(50); say(this.i, 'Nyawa penuh +50'); } for (let k = 0; k < 12; k++) dd.add(c.x, c.y, z, rnd(-3, 3), rnd(1.5, 5), rnd(-9, -4), rnd(.07, .13), .55, k % 2 ? '#ff5468' : '#ffd9de', 8); continue; }
      if (c.t) { this.add(100); this.dur++; snd.durian(); say(this.i, 'Durian emas +100'); } else { this.coins++; this.add(10 * this.combo); snd.coin(this.streak++); if (this.streak % 10 === 0 && this.combo < 5) { this.combo++; say(this.i, 'Kombo ×' + this.combo); } }
      for (let k = 0; k < (c.t ? 12 : 5); k++) dd.add(c.x, c.y, z, rnd(-2, 2), rnd(1.5, 4), rnd(-9, -5), rnd(.05, .1), .4, k % 2 ? '#fff3b0' : '#ffc21f', 9);
    }
  }
  smash(o) {
    for (const q of world.obs) if (q.d === o.d) q.done[this.i] = 1; world.fling(o, this.x); this.add(25); this.dodge++; this.shake.v = 6; snd.hit(); say(this.i, 'Rempuh! +' + (this.pw.dua > 0 ? 50 : 25));
    for (let k = 0; k < 18; k++) dust[this.i].add(this.x + rnd(-.8, .8), rnd(.2, 1.6), -.6, rnd(-6, 6), rnd(2, 7), rnd(-12, -3), rnd(.08, .18), .6, ['#ffc933', '#ff7a2f', '#fffdf5'][k % 3], 10);
  }
  hit(o) {
    if (this.pw.saji > 0) { this.pw.saji = 0; for (const q of world.obs) if (q.d === o.d) q.done[this.i] = 1; if (o.type !== 'pokok' && !o.air) world.fling(o, this.x); this.inv = 1.3; this.shake.v = 6; snd.kling(); say(this.i, 'Tudung saji selamatkan!'); for (let k = 0; k < 16; k++) dust[this.i].add(this.x + rnd(-.4, .4), rnd(1, 1.8), 0, rnd(-5, 5), rnd(1, 5), rnd(-6, 1), rnd(.07, .14), .6, ['#d9262e', '#ffc933', '#1c8f6a'][k % 3], 9); return; }
    if (o.air) { snd.splat(); for (let k = 0; k < 20; k++) dust[this.i].add(this.x + rnd(-.5, .5), .1, 0, rnd(-3, 3), rnd(3, 7), rnd(-5, 1), rnd(.07, .15), .7, k % 2 ? '#8fe0ea' : '#ffffff', 12); }
    this.sting = 1; this.calm = false;
    if (o.type === 'babi') snd.grunt();
    for (const q of world.obs) if (q.d === o.d) q.done[this.i] = 1;
    this.lives--; this.combo = 1; this.streak = 0; this.inv = HIT; this.hitT = .55; this.shake.v = 9; snd.hit(); if (players.length === 1) slow = .35;
    for (let k = 0; k < 14; k++) dust[this.i].add(this.x + rnd(-.3, .3), rnd(.5, 1.3), -.4, rnd(-4, 4), rnd(1, 5), rnd(-8, -2), rnd(.07, .15), .55, k % 2 ? '#fffdf5' : '#ffc933', 9);
    if (this.lives <= 0) { this.dead = true; this.held = false; this.pw = PW0(); this.inv = 0; say(this.i, 'Peningnya...'); } else say(this.i, o.air ? 'Tercebur!' : 'Aduh!');
  }
  frame(dt, sp) {
    this.inv -= dt; this.hitT -= dt; this.sting = Math.max(0, this.sting - dt * 1.1); for (const k in this.pw) if (k !== 'saji' && this.pw[k] > 0) { this.pw[k] -= dt; if (this.pw[k] <= 0 && k === 'laju') { this.inv = 1.1; this.calm = true; } }
    if (this.dead) return this.pengsan(dt, sp);
    const jf = this.jf, lf = this.lf, fly = this.pw.wau > 0, tur = this.pw.laju > 0; this.jf = this.lf = 0; this.w.root.position.z = 0; this.w.root.rotation.y = state === 'cal' ? 0 : Math.PI - (this.tr?.dir || 0) * .6 * Math.sin(Math.PI * (this.tr?.u || 0));
    this.w.update(dt, {x: this.x + this.off, y: this.y, speed: sp * (tur ? 1.15 : 1), air: this.y > 0, fly: fly || this.fell, duck: this.ducking, hit: this.hitT > 0, jump: jf, land: lf, saji: this.pw.saji > 0, back: state === 'count' ? count.look : 0, cuak: state === 'count', hidup: state === 'cal'});
    const dd = dust[this.i], X = this.x + this.off, debu = JENIS[this.jal.type].debu, rough = this.jal.type === 'kerikil' ? 3 : this.jal.type === 'pasir' ? 4 : this.jal.type === 'tar' ? 0 : 2;
    if (this.w.step && !fly) for (let k = 0; k < rough; k++) dd.add(X + rnd(-.15, .15), .05, .15, rnd(-.8, .8), rnd(.4, rough === 3 ? 2.4 : 1.1), -sp * .75, rnd(.05, .1), .42, debu, rough === 3 ? 9 : 1.5);
    if (this.ducking && this.y <= 0 && !this.dead && sp > 1) {   // slide: asap dan debu berkepul di belakang
      const mula = !this.slaid; this.slaid = true; this.asapT = (this.asapT || 0) + dt * 46 + (mula ? 9 : 0);
      for (; this.asapT > 1; this.asapT--) { const besar = Math.random() < .6; const tepi = Math.random() < .5 ? -1 : 1; dd.add(X + tepi * rnd(.05, .36), rnd(.04, .14), rnd(.55, 1), tepi * rnd(.2, 1.3), rnd(.3, besar ? 1.1 : 2.2), -sp * rnd(.42, .66), besar ? rnd(.11, .23) : rnd(.04, .08), besar ? rnd(.5, .85) : .4, besar ? pick3(['#fbf7ee', '#efe6d8', debu]) : debu, besar ? -.6 : 7); }
    } else this.slaid = false;
    if (this.pw.asap > 0 && Math.random() < dt * 30) dd.add(X + rnd(-.3, .3), rnd(.6, 1.6), .2, rnd(-.6, .6), rnd(.4, 1.2), -sp * .55, rnd(.14, .3), .9, pick3(['#dfe5e6', '#c3ccce', '#f3f6f6']), -1);
    if (tur) for (let k = 0; k < 2; k++) dd.add(X + rnd(-.25, .25), rnd(.15, .9), .3, rnd(-.8, .8), rnd(0, 1.6), rnd(-sp * .6, -sp * .3), rnd(.08, .17), .38, pick3(['#ff5a1f', '#ffc933', '#ff8a2b']), -2);
    if (this.pw.dua > 0 && Math.random() < dt * 22) dd.add(X + rnd(-.6, .6), this.y + rnd(.2, 1.7), rnd(-.3, .3), 0, 1.4, -sp, rnd(.05, .09), .55, pick3(['#ffd23f', '#b98bff', '#fff3b0']), -1);
    if (lf) { snd.land(); for (let k = 0; k < 9; k++) { const a = k * .7; dd.add(X, .05, 0, Math.sin(a) * 2.4, rnd(.5, 1.4), Math.cos(a) * 2 - sp * .8, rnd(.08, .15), .45, debu, 2); } }
    dd.step(dt, sp); this.blinkOn = this.inv > 0 && Math.floor(this.inv * 11) % 2 === 0;
    /* makin kurang nyawa, makin dekat tebuan */
    if (state === 'play' || state === 'count') {
      const g = .75 + (this.lives - 1) * .72 + (tur ? 1.7 : 0) + (this.pw.asap > 0 ? 4 : 0) - this.sting * .9; this.gap = damp(this.gap, Math.max(.15, g), 3, dt); const near = 1 - (this.lives - 1) / (NYAWA - 1), g1 = Math.min(1, this.gap / 3.4), H = this.y + 1.5 + g1 * .15;
      swarm[this.i].step(dt, X, H, this.gap, .8 + g1 * .25, X, this.y + 1.1, -.2, .8 + near + this.sting * 1.5, .3 + g1 * .55 - this.sting * .2, (.82 - g1 * .36) * (state === 'count' ? .7 : 1));
    }
  }
  /* pening -> jatuh pengsan -> disengat sampai bengkak -> bangun, gosok mata menangis -> lari sambil menangis */
  pengsan(dt, sp) {
    $('m' + this.i).style.top = H * .1 + 'px'; const T = this.deadT += dt, dd = dust[this.i], sw = swarm[this.i], w = this.w; if (this.dx0 === undefined) this.dx0 = this.x; const up = T > 3.3, bounce = u => u < 1 ? u * u : 1 - .09 * Math.sin(Math.min(1, (u - 1) / .5) * Math.PI);
    const faint = up ? 1 - sm(3.3, 4.0, T) : T > 1.35 ? bounce((T - 1.35) / .42) : 0; let x = this.dx0, y = 0; if (this.y > 0) { this.y = Math.max(0, this.y - 6 * dt); y = this.y; }
    if (T > 1.77 && !this.fall1) { this.fall1 = 1; snd.hit(); say(this.i, 'Pengsan!'); this.shake.v = 7; for (let k = 0; k < 16; k++) { const a = k * .39; dd.add(x, .08, .5, Math.sin(a) * 3, rnd(.5, 2), Math.cos(a) * 2.4, rnd(.1, .2), .6, '#e2a777', 3); } }
    /* tiga sengatan, setiap satu bengkak bertambah */
    const kena = [2.35, 2.75, 3.12].filter(t => T > t).length; if (kena > (this.kena || 0)) { this.kena = kena; snd.kling?.(); this.shake.v = 4; for (let k = 0; k < 6; k++) dd.add(x + rnd(-.2, .2), .4, rnd(.6, 1.1), rnd(-1.6, 1.6), rnd(1, 2.6), rnd(-1, 1), rnd(.04, .08), .4, k % 2 ? '#ff5a4a' : '#fff3b0', 5); }
    if (up && !this.up1) { this.up1 = 1; snd.yelp(); say(this.i, 'Adoi! Kena sengat!'); } if (T > 4.1 && !this.up2) { this.up2 = 1; say(this.i, 'Waaaa! Mak!'); }
    const u = Math.max(0, T - 5.35), lari = sm(5.25, 5.75, T), hinjut = T > 4 && T < 5.4 ? Math.abs(Math.sin((T - 4) * 6)) * .035 : 0; x = this.dx0 + (u < 1 ? u * u * 1.5 : 1.5 + (u - 1) * 3.6) ; if (up) y = hinjut;
    if (this.w.step && lari > .3 && !this.gone) for (let k = 0; k < 3; k++) dd.add(x, .05, 0, rnd(-1.2, 1.2), rnd(.4, 1.4), rnd(-1, 1), rnd(.06, .12), .4, '#e2a777', 3);
    if (T > 4.15 && !this.gone && Math.random() < dt * (26 + 18 * lari)) { const s = Math.random() < .5 ? -1 : 1; dd.add(x + rnd(-.1, .1) + s * .1, y + 1.36, -u * .25 - .2, s * rnd(.6, 1.7) - lari * 2.2, rnd(.9, 2.2), rnd(-1.4, .1), rnd(.022, .045), .6, pick3(['#bfe9ff', '#8fd4f7', '#e6f8ff']), 8); }
    if (T > 1.7 && !up && sp > 3 && Math.random() < dt * 40) dd.add(x + rnd(-.3, .3), .06, rnd(0, 1), rnd(-1, 1), rnd(.5, 1.8), -sp * .3, rnd(.09, .18), .5, '#e2a777', 3);
    w.root.position.z = -u * .25; const hadap = sm(3.35, 4.1, T); w.root.rotation.y = Math.PI + (2.62 - Math.PI) * hadap + (1.95 - 2.62) * lari;
    w.update(dt, {x, y, speed: 6.5 * lari, air: false, dizzy: T < 1.7, faint, dead: false, hit: false, back: .32 * lari, bengkak: [0, .4, .72, 1][kena], sebak: up && T < 3.95, nangis: T >= 3.95}); w.root.position.x = x;
    if (x > this.dx0 + 9) this.gone = true; dd.step(dt, sp); this.blinkOn = !!this.gone;
    const close = sm(1.5, 3.1, T); this.gap = damp(this.gap, .1, 1.6, dt); if (up) { const j = sm(3.3, 4.2, T) * (1 - lari); sw.step(dt, x - .5 * j - 1.1 * lari, y + 1.5 + .5 * j, -u * .25 + .5 * j, .8 + .3 * j, x, y + 1.2, -u * .25, 3.2, 0, .72); } else sw.step(dt, x, 1.75 - close * 1.0, this.gap * (1 - close) + close * .75, 1.1 - close * .45, x, .5 + (1 - close) * .7, close * .5, 1 + close * 2, 0, .72);
  }
  camera(dt, asp, sp, lerp) {
    this.flyK = damp(this.flyK || 0, this.pw.wau > 0 || this.fell ? 1 : 0, 4, dt); this.turK = damp(this.turK || 0, this.pw.laju > 0 ? 1 : 0, 5, dt);
    this.cx = damp(this.cx, this.x * .74, 9, dt); this.cy = damp(this.cy, this.y * (.3 + .5 * this.flyK), 9, dt); const s = this.shake.step(0, Math.min(dt, .02)), c = this.cam;
    const hf = Math.atan(.56) * 2; let v = 2 * Math.atan(Math.tan(hf / 2) / asp) * 180 / Math.PI; v = Math.max(50, Math.min(86, v)) + Math.min(7, sp * .32) + this.turK * 9;
    c.fov = v; c.aspect = asp; c.position.set(this.cx + s * .5, 3.55 + this.cy + s * .3, 5.9); if (this.jal.type === 'kerikil' && sp > 3 && this.y < .1) { c.position.y += Math.sin(world.dist * 5.1) * .022; c.position.x += Math.sin(world.dist * 3.7) * .012; } c.lookAt(this.cx * .96, 1.45 + this.cy * .8, -6);
    if (lerp < 1) { const e = lerp * lerp * (3 - 2 * lerp); C2.set(this.off * 1.2 + 1.3, 1.5, 4.1); c.position.lerpVectors(C2, C3.copy(c.position), e); C2.set(this.off, .95, 0); C3.set(this.cx * .96, 1.45, -6); c.lookAt(C2.lerp(C3, e)); }
    if (this.dead) { // kamera pusing ke depan untuk tengok muka yang pening
      const e = sm(.05, 1.15, this.deadT), far = asp < 1 ? 1.35 : 1; const an = 2.6 * e, rr = 5.9 + (3.9 * far - 5.9) * e; c.position.set(c.position.x + (this.dx0 - c.position.x) * e + Math.sin(an) * rr, c.position.y + (1.55 - c.position.y) * e, Math.cos(an) * rr); C3.set(this.cx * .96, 1.45, -6).lerp(C2.set(this.dx0 - .1, .85, .2), sm(0, .4, this.deadT)); c.lookAt(C3); c.fov = v + (Math.max(44, Math.min(70, 40 / asp)) - v) * e; }
    c.updateProjectionMatrix();
  }
}
const pick3 = a => a[Math.random() * a.length | 0], C2 = new THREE.Vector3(), C3 = new THREE.Vector3();

/* ---------- keadaan ---------- */
let state = 'menu', players = [], useCam = false, qi = 0, session = [], speed = 0, slow = 1, time = 0, intro = 1, endT = 0, lineup = [], actor, menuCam = new THREE.PerspectiveCamera(34, 1, .1, 600), autoT = 0;
const say = (i, t, stay) => { const m = $('m' + i); m.textContent = t; m.className = 'msg big'; void m.offsetWidth; m.classList.add(stay ? 'stay' : 'pop'); };
const quiet = () => { amaran(0, false); amaran(1, false); for (const i of [0, 1]) { $('u' + i).className = 'lumpur'; $('b' + i).hidden = true; } for (const i of [0, 1, 'c']) { $('m' + i).className = 'msg big'; $('m' + i).textContent = ''; } };
const PANAH = d => `<svg viewBox="0 0 120 90"><path fill="#ffc933" stroke="#fff" stroke-width="6" stroke-linejoin="round" d="${d < 0 ? 'M8 45L56 8v21h56v32H56v21z' : 'M112 45L64 8v21H8v32h56v21z'}"/></svg>`;
function amaran(i, J) { const e = $('w' + i); if (!J) { e.hidden = true; return; } e.innerHTML = `<b>SIMPANG!</b><div><span>${PANAH(-1)}${JENIS[J.L.type].nama}</span><span>${PANAH(1)}${JENIS[J.R.type].nama}</span></div>`; e.classList.toggle('satu', players.length < 2 && innerWidth > 760); e.hidden = false; }
$('u0').innerHTML = $('u1').innerHTML = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">' + Array.from({length: 17}, (_, i) => { const x = (i * 97 + 30) % 400, y = (i * 61 + 20) % 300, q = 13 + i * 7 % 27, m = Math.abs(x - 200) < 70 && Math.abs(y - 150) < 70 ? .4 : 1; return `<g fill="${i % 2 ? '#5a3219' : '#6f4123'}"><ellipse cx="${x}" cy="${y}" rx="${q * m}" ry="${q * .8 * m}"/><rect x="${x - q * .16}" y="${y}" width="${q * .32 * m}" height="${q * 1.9 * m}" rx="${q * .16}"/><circle cx="${x + q * 1.3}" cy="${y - q * .7}" r="${q * .27 * m}"/><circle cx="${x - q * 1.2}" cy="${y + q * .5}" r="${q * .2 * m}"/></g>`; }).join('') + '</svg>';
const drop = w => { scene.remove(w.root); w.root.traverse(o => o.geometry?.dispose()); w.muka?.t.dispose(); w.pasir && scene.remove(w.pasir); };

function board() {
  const live = state === 'play' || state === 'count' ? players : [], a = Object.entries(best).map(([name, b]) => ({name, s: b.best}));
  for (const p of live) { const e = a.find(r => r.name === p.who.name); if (e) { e.now = 1; e.s = Math.max(e.s, p.score); } else a.push({name: p.who.name, s: p.score, now: 1}); }
  a.sort((x, y) => y.s - x.s); const html = a.slice(0, 5).map((r, i) => `<li class="${r.now ? 'now' : ''}"><span>${i + 1}</span><span>${esc(r.name)}</span><b>${num(r.s)}</b></li>`).join('') || '<p>Belum ada markah. Jadi yang pertama.</p>';
  if (html !== board.h) $('rows').innerHTML = board.h = html;
}
const HEART = c => `<svg viewBox="0 0 24 24" class="${c}"><path fill="#ff4b3a" stroke="#fff" stroke-width="1.6" d="M12 20.500C5 15.500 2.500 12 2.500 8.300A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9.500 1.800c0 3.700-2.500 7.200-9.500 12.200z"/></svg>`, COIN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.500" fill="#ffc21f" stroke="#fff3b0" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#c98a10" stroke-width="2"/></svg>';
function hud() { players.forEach((p, i) => { const h = `<div class="nm">${esc(p.who.name)}</div><div class="sc big">${num(p.score)}</div><div class="ln">${p.combo > 1 ? `<span class="x">×${p.combo}</span>` : ''}<span>${COIN} ${p.coins}</span></div><div class="ln" style="gap:2px;margin-top:4px">${Array.from({length: NYAWA}, (_, k) => k + 1).map(k => HEART(k <= p.lives ? '' : 'off')).join('')}</div>${[3, 4, 5, 6, 7, 8, 9].map(t => { const q = KUASA[t], v = p.pw[q.k]; return v > 0 ? `<div class="pw"><i style="width:${Math.round(v / q.s * 50) * 2}%;background:${q.c}"></i><span>${q.n}</span></div>` : ''; }).join('')}`; if (p.h !== h) $('h' + i).innerHTML = p.h = h; }); }

/* ---------- menu ---------- */
const NAMA = {L: {baju: ['Hoodie', 'Baju Melayu', 'T-shirt', 'Baju sekolah'], gaya: ['Jambul', 'Songkok', 'Pendek', 'Belah tepi', 'Kerinting', 'Mangkuk']}, P: {baju: ['Hoodie', 'Baju kurung', 'T-shirt', 'Baju sekolah'], gaya: ['Tocang', 'Tudung', 'Bob', 'Ekor kuda', 'Sanggul dua', 'Panjang']}};
$('warna').innerHTML = WARNA.map((c, i) => `<button data-v="${i}" style="background:${c}" aria-label="Warna ${['merah', 'biru', 'kuning', 'ungu', 'hijau', 'merah jambu'][i]}"></button>`).join('');
function dress() { if (actor) drop(actor); actor = new Watak(draft); scene.add(actor.root); actor.sqz.v = 3.6; actor.cheerT = .9; }
function menuUI() {
  const p = (id, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v == v));
  p('mode', mode); p('sex', draft.sex); p('baju', draft.baju); p('gaya', draft.gaya); p('warna', draft.warna);
  for (const k of ['baju', 'gaya']) $(k).querySelectorAll('button').forEach(b => { const t = NAMA[draft.sex][k][b.dataset.v]; b.hidden = !t; b.textContent = t || ''; });
  $('warna').parentNode.hidden = draft.baju === 3 && !(draft.sex === 'P' && draft.gaya !== 2 && draft.gaya !== 5);
  $('modeNote').textContent = mode === 1 ? 'Pemain lari sorang-sorang ikut giliran.' : 'Dua pemain serentak, skrin dibahagi dua.';
  $('add').textContent = edit >= 0 ? 'Simpan perubahan' : 'Tambah pemain'; $('who').hidden = !roster.length;
  $('list').innerHTML = roster.map((r, i) => `<li class="${i === edit ? 'on' : ''}"><button data-e="${i}"><i style="background:${WARNA[r.warna] || WARNA[0]}"></i><span>${i + 1}. ${esc(r.name)}</span></button><button data-x="${i}" aria-label="Buang ${esc(r.name)}">×</button></li>`).join('');
  $('lama').innerHTML = Object.keys(best).map(n => `<option value="${esc(n)}">`).join('');
  store.set('pemain', roster); store.set('mod', mode);
}
/* skrin depan: setiap budak ada aksi sendiri. Kalau pemain belum ramai, kawan kampung isi tempat kosong */
const KAWAN = [{sex: 'P', gaya: 0, baju: 1, warna: 5}, {sex: 'L', gaya: 4, baju: 2, warna: 0}, {sex: 'L', gaya: 1, baju: 1, warna: 4}, {sex: 'P', gaya: 3, baju: 2, warna: 2}];
const AKSI = [['pasir', -1.12, -.55], ['lastik', 1.02, -1.25], ['lari', -.62, -2.1], ['gerak', .62, -2.3], ['gerak', -1.75, -1.9], ['gerak', 1.8, -2.2]];
const pasirG = () => { const b = new Bentuk.Build(0); b.add(ball(.2, 20, 12), '#e6c07a', [0, 0, 0], [0, 0, 0], [1.25, .42, 1]).add(ball(.1, 16, 10), '#efcf8f', [.13, .05, .05], [0, 0, 0], [1, .8, 1]); for (const [x, z, h] of [[-.05, 0, .13], [.06, -.05, .09]]) b.add(Bentuk.lathe([[0, 0], [.06, 0], [.045, h], [0, h]], 14), '#f3d79c', [x, .06, z]); b.add(Bentuk.tube([[-.05, .18, 0], [-.05, .33, 0]], [.005, .004], 3, 6), '#8a5a30').add(new THREE.BoxGeometry(.075, .05, .004), '#e8402f', [-.01, .3, 0]); return b.mesh(mat({}, 0, .3)); };
function lines() {
  lineup.forEach(drop); const ada = roster.filter((_, i) => i !== edit).slice(0, 6), n = MUTU ? Math.max(ada.length, 4) : Math.min(3, Math.max(ada.length, 2)), sempit = innerWidth < 820 ? .66 : 1;
  lineup = Array.from({length: n}, (_, i) => { const w = new Watak(ada[i] || KAWAN[i]), [aksi, x, z] = AKSI[i]; Object.assign(w, {aksi, bx: x * sempit, bz: z, at: -.6 * i, px: x * sempit, fasa: 0, ry: 0}); w.root.position.set(w.bx, 0, z); if (aksi === 'pasir') { w.pasir = pasirG(); w.pasir.position.set(w.bx + .14, 0, z + .44); scene.add(w.pasir); } scene.add(w.root); return w; });
}
const pusing = (a, b, r, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * (1 - Math.exp(-r * dt));
function aksiMenu(w, dt) {
  const t = w.at += dt, s = {x: w.bx, y: 0, speed: 0, hidup: true, jarang: true}; let ry = Math.atan2(-w.bx, 5) * .8;
  if (w.aksi === 'pasir') { // cangkung main pasir, sekali sekala bangun regang badan
    const c = (t + 100) % 15, jk = c < 10.5; s.jongkok = jk; s.hidup = !jk; ry = .28; if (jk && w.w.jong > .9 && Math.random() < dt * 7) dust[0].add(w.bx + .12 + rnd(-.1, .1), .14, w.bz + .5, rnd(-.7, .7), rnd(.7, 1.7), rnd(-.2, .7), rnd(.014, .03), .5, pick3(['#e6c07a', '#f3d79c', '#d4a95f']), 6);
  } else if (w.aksi === 'lastik') { // bidik kiri, lepas, bidik kanan, lepas
    const c = ((t + 100) % 9.6), k = c < 3.1 ? 0 : c < 6.2 ? 1 : 2, u = k < 2 ? c - k * 3.1 : 0, arah = k ? -.95 : .95; if (k < 2) { s.hidup = false; ry = arah; const a = u < 1.9 ? sm(.35, 1.7, u) : 0; s.aim = u < 1.9 ? Math.max(.01, a) : 0; s.cheer = u > 2.05 && u < 2.75; if (u > 1.9 && !w.lepas) { w.lepas = 1; dust[0].add(w.bx + Math.sin(ry) * .5, 1.18, w.bz + Math.cos(ry) * .5, Math.sin(ry) * 11, 2.6, Math.cos(ry) * 11, .045, .9, '#7d766e', 6); if (Math.random() < .5) snd.c && snd.t(520, .07, 'triangle', .03, 260); } if (u < 1) w.lepas = 0; }
  } else if (w.aksi === 'lari') { // lari keluar skrin, kemudian masuk balik
    const J = 6.2, L = 4.2; if (w.fasa === 0) { s.x = w.bx; if (t > 5) { w.fasa = 1; w.arah = Math.random() < .5 ? -1 : 1; w.at = 0; } } else if (w.fasa === 1) { s.hidup = false; const x = w.bx + w.arah * Math.max(0, t - .25) * L * Math.min(1, t); s.x = x; s.speed = 6.5 * Math.min(1, t * 2); ry = w.arah * Math.PI / 2; if (Math.abs(x) > J) { w.fasa = 2; w.at = 0; w.arah = Math.random() < .6 ? -w.arah : w.arah; } } else if (w.fasa === 2) { s.x = w.px = w.x0 = w.arah * J; s.hidup = false; if (t > 1.1) { w.fasa = 3; w.at = 0; } } else { const x = w.x0 + (w.bx - w.x0) * Math.min(1, t * L / Math.abs(w.bx - w.x0)), h = Math.abs(w.bx - x); s.x = x; s.hidup = false; s.speed = 6.5 * Math.min(1, h * 1.4); ry = h > .25 ? Math.sign(w.bx - w.x0) * Math.PI / 2 : ry; s.cheer = h < .02; if (h < .02 && t > Math.abs(w.bx - w.x0) / L + 1.2) { w.fasa = 0; w.at = 0; } }
    if (w.step && s.speed > 2) for (let k = 0; k < 3; k++) dust[0].add(s.x, .05, w.bz, rnd(-.6, .6), rnd(.3, 1), rnd(-.4, .4), rnd(.04, .09), .4, '#e2a777', 2);
  }
  w.ry = pusing(w.ry, ry, w.aksi === 'lastik' ? 5 : 8, dt); w.root.rotation.y = w.ry; w.update(dt, s);
}
function save() {
  const name = $('nama').value.trim().replace(/\s+/g, ' '); if (!name) { $('nama').focus(); oops('Letak nama pemain dulu.'); return false; }
  if (roster.some((r, i) => i !== edit && r.name.toLowerCase() === name.toLowerCase())) { oops('Nama ' + name + ' dah ada dalam giliran.'); return false; }
  const known = Object.keys(best).find(n => n.toLowerCase() === name.toLowerCase()), r = {...draft, name: known || name}; edit >= 0 ? roster[edit] = r : roster.push(r); edit = -1; oops(); $('nama').value = '';
  draft = {name: '', sex: draft.sex === 'L' ? 'P' : 'L', gaya: 0, baju: 2, warna: (draft.warna + 1) % WARNA.length}; dress(); lines(); menuUI(); return true;
}
const oops = t => { $('err').hidden = !t; $('err').textContent = t || ''; if (t) $('err').scrollIntoView({block: 'nearest'}); };
for (const id of ['mode', 'sex', 'baju', 'gaya', 'warna']) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; if (id === 'mode') mode = +v; else { draft[id] = id === 'sex' ? v : +v; if (id === 'sex') draft.gaya = 0; dress(); } menuUI(); });
$('add').onclick = save; $('nama').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') save(); });
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) { roster.splice(+b.dataset.x, 1); edit = -1; } else { edit = +b.dataset.e; draft = {...roster[edit]}; $('nama').value = draft.name; dress(); } lines(); menuUI(); });
let wipeT; $('wipe').onclick = e => { if (e.target.dataset.y) { best = {}; store.set('markah', best); board(); menuUI(); e.target.textContent = 'Papan markah dah kosong'; delete e.target.dataset.y; } else { e.target.dataset.y = 1; e.target.textContent = 'Tekan sekali lagi untuk padam semua'; } clearTimeout(wipeT); wipeT = setTimeout(() => { delete e.target.dataset.y; e.target.textContent = 'Kosongkan papan markah'; }, 3500); };
$('sens').oninput = e => store.set('peka', +e.target.value); $('garis').oninput = e => store.set('garis2', +e.target.value);
function toMenu() { state = 'menu'; berjaga(false); if (tunggu) { location.reload(); return; } Cam.stop(); useCam = false; players.forEach(p => drop(p.w)); players = []; swarm.forEach(q => q.on = false); hive.g.visible = false; quiet(); world.clearRun(); for (const i of ['cal', 'res', 'pau', 'count', 'pip', 'split', 'h0', 'h1', 'bPause']) show(i, false); show('menu', true); show('board', true); document.body.classList.add('m'); dress(); lines(); menuUI(); board(); }

world.onMotor = l => { snd.hon(); players.forEach((p, i) => p.dead || say(i, 'Motor! Lorong ' + ['kiri', 'tengah', 'kanan'][l + 1] + '!')); };
world.onBuah = (x, z) => { snd.thud(); players.forEach((p, i) => { p.shake.v += 3; for (let k = 0; k < 10; k++) dust[i].add(x, .1, z, rnd(-3, 3), rnd(1, 3), rnd(-3, 3), rnd(.08, .16), .5, JENIS[p.jal.type].debu, 5); }); };
world.onBeca = () => { snd.bell(); players.forEach((p, i) => p.dead || say(i, 'Kring kring! Tepi, tepi!')); };
world.onBabi = (x, z) => { snd.grunt(); players.forEach((p, i) => { if (p.dead) return; say(i, 'Awas, babi hutan!'); for (let k = 0; k < 22; k++) dust[i].add(x - rnd(0, 1.2), rnd(.3, 1.5), z + rnd(-.8, .8), rnd(-6, -1), rnd(1, 5), rnd(-2, 2), rnd(.09, .2), .8, k % 3 ? '#6bb33f' : '#e2a777', 7); }); };
/* ---------- giliran ---------- */
let kawal = 'badan', mahir = new Set(); const TGN = () => useCam && kawal === 'tangan';
async function begin(cam) {
  snd.on(); if ($('nama').value.trim() || !roster.length) if (!save()) return;
  oops(); useCam = !!cam; if (cam) kawal = cam; mahir.clear(); qi = 0; session = [];
  if (cam) {
    show('menu', false); show('cal', true); $('calT').textContent = 'Sediakan kamera'; $('calS').textContent = 'Benarkan kamera bila browser tanya.'; $('calB').firstChild.style.width = 0; show('calB', true); $('calW').innerHTML = ''; show('lat', false); show('calGo', false); show('pip', false); state = 'load';
    try { await Cam.open($('vid')); if (state !== 'load') { Cam.stop(); return; } $('calS').textContent = 'Memuatkan pengesan ' + kawal + ', kali pertama ambil masa sikit.'; await Cam.load(f => $('calB').firstChild.style.width = f * 100 + '%', kawal); }
    catch (e) { if (state !== 'load') return; toMenu(); oops({NotAllowedError: 'Kamera belum dibenarkan. Kalau baru tekan "Allow", tekan Mula sekali lagi. Dalam app Claude kamera telefon tak disokong: buka link game di Safari atau Chrome.', NotFoundError: 'Tiada kamera dijumpai. Sambung kamera, atau pilih cara main yang lain.', NotReadableError: 'Kamera sedang diguna app lain (Zoom, Meet?). Tutup app tu dan cuba lagi.'}[e.name] || 'Pengesan ' + kawal + ' tak dapat dimuatkan (' + e.message + '). Cuba lagi, atau main guna ' + (SENTUH ? 'leret skrin.' : 'papan kekunci.')); return; }
    if (state !== 'load') { Cam.stop(); return; }
  }
  turn();
}
$('cam').onclick = () => begin('badan'); $('tgn').onclick = () => begin('tangan'); $('key').onclick = () => begin(false);
function turn() {
  if (actor) { drop(actor); actor = null; } lineup.forEach(drop); lineup = []; players.forEach(p => drop(p.w)); quiet(); document.body.classList.remove('m');
  const g = roster.slice(qi, qi + mode); players = g.map((r, i) => new Pemain(i, r, g.length)); world.clearRun(); speed = 0; slow = 1; time = 0; intro = 0; endT = 0; swarm.forEach(q => q.on = false); players.forEach((p, i) => p.off = players.length > 1 ? (i ? -.62 : .62) : 0); show('menu', false); show('res', false); show('pau', false); layout();
  players.forEach((_, i) => show('h' + i, true)); show('h1', players.length > 1); show('split', players.length > 1);
  if (useCam) { if (kali > .7) { kali = .7; layout(); } if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } Cam.start(players.length); Cam.bodies.forEach(b => { b.sens = +$('sens').value; b.level = +$('garis').value; }); state = 'cal'; show('cal', true); show('calB', false); $('calT').textContent = 'Giliran ' + g.map(r => r.name).join(' dan '); $('calS').textContent = g.length > 1 ? g[0].name + ' berdiri sebelah kiri, ' + g[1].name + ' sebelah kanan. Berdiri tegak dan diam sekejap.' : (TEL ? 'Sandarkan peranti, undur sampai kepala hingga pinggang nampak. ' : '') + 'Berdiri di tengah, tegak, dan diam sekejap.'; $('slot').append($('pip')); show('pip', true); show('lat', TGN()); show('calGo', TGN()); $('cal').classList.toggle('tgn', TGN()); if (TGN()) latihan(); }
  else cine();
  hive.g.visible = true; hive.g.position.set(-.55, 0, 7.6 - world.dist); hive.g.rotation.y = 0; board(); hud();
}
/* babak nakal: lastik sarang tebuan */
let ct = 0, cs = {}, tahap = 1; const cineCam = new THREE.PerspectiveCamera(40, 1, .1, 600), peb = new Bentuk.Build(0).add(ball(.06, 12, 10), '#8d8a84').mesh(mat({}, 0, .3)); peb.visible = false; scene.add(peb);
const fikir = (i, t) => { if (i < 0) { $('b0').hidden = $('b1').hidden = true; return; } const e = $('b' + i); e.textContent = t; e.hidden = true; void e.offsetWidth; e.hidden = false; }, FV = new THREE.Vector3();
function letakFikir(c) { players.forEach((p, i) => { const e = $('b' + i); if (e.hidden) return; const left = players.length > 1 && i === 1, W = innerWidth, H = innerHeight; FV.set(p.off + (left ? -.34 : .36), 1.72, 0).project(c); const bw = e.offsetWidth, bh = e.offsetHeight; let x = (FV.x + 1) / 2 * W, y = (1 - FV.y) / 2 * H; x = Math.max(12, Math.min(W - bw - 12, left ? x - bw + 10 : x)); y = Math.max(bh + (left && x < 250 ? 130 : 64), Math.min(H - 80, y)); e.style.left = x + 'px'; e.style.top = y + 'px'; e.classList.toggle('r', left); }); }
function cine() { state = 'cine'; ct = 0; cs = {}; show('cal', false); show('pip', false); show('split', false); show('h0', false); show('h1', false); quiet(); }
const HV = new THREE.Vector3(-.45, 2.95, 7.2), once = (k, t, f) => { if (ct > t && !cs[k]) { cs[k] = 1; f(); } }, cap = (t, stay) => { const m = $('mc'); m.textContent = t; m.className = 'msg big'; void m.offsetWidth; m.classList.add(stay ? 'stay' : 'pop'); };
function cineTick(dt) {
  ct += dt; const T = ct, w = innerWidth / innerHeight, c = cineCam, wide = w < 1 ? 1.5 : 1, scare = T > 3.35, n = players.length;
  once('a', .12, () => { fikir(0, 'Ehh, aku nak lastik sarang tebuan ni lahhh!'); if (n > 1) fikir(1, 'Jom! Hehe'); }); once('a2', 1.72, () => fikir(-1)); once('b', 1.75, () => { snd.twang(); peb.visible = true; }); once('c', 2.15, () => { snd.thud(); hive.hit(); peb.visible = false; for (let k = 0; k < 16; k++) dust[0].add(HV.x, HV.y, HV.z - .3, rnd(-3, 3), rnd(0, 4), rnd(-4, 0), rnd(.05, .12), .7, k % 2 ? '#ddb677' : '#b98748', 9); });
  once('d', 2.4, () => { swarm[0].at(HV.x, HV.y, HV.z - .4); if (n > 1) swarm[1].at(HV.x, HV.y, HV.z - .4); }); once('e', 3.4, () => { snd.yelp(); fikir(0, 'Alamak...'); if (n > 1) fikir(1, 'Kau punya pasal!'); });
  if (peb.visible) { const u = Math.min(1, (T - 1.75) / .4); peb.position.set(HV.x * u + players[0].off * (1 - u), 1.25 + (HV.y - 1.25) * u + .5 * Math.sin(u * Math.PI), .6 + (HV.z - 1) * u); }
  const turn = sm(4.1, 4.5, T), hop = T > 3.4 && T < 3.8 ? Math.sin((T - 3.4) / .4 * Math.PI) * .5 : 0, run = T > 4.25;
  players.forEach((p, i) => { const lag = i * .12, aim = T < 1.75 + lag ? sm(.25 + lag, 1.3 + lag, T) : 0; p.w.root.position.z = 0; p.w.root.rotation.y = Math.PI * turn - (turn ? 0 : Math.atan2(p.off - HV.x, HV.z)) * (scare ? 0 : 1); p.w.update(dt, {x: p.off, y: hop, speed: run ? 6 : 0, aim: Math.max(aim, T < .3 ? .01 : 0), shock: scare && T < 3.85, cuak: T > 3.7, back: run ? 1 : 0, cheer: T > 2.2 + lag && T < 3.0, air: false}); });
  hive.step(dt); dust.forEach((d, i) => d.step(dt, 0));
  if (T > 2.4) swarm.forEach((s, i) => { if (!players[i]) return; const k = sm(3.2, 4.7, T), o = players[i].off; s.step(dt, HV.x + (o - HV.x) * k, HV.y + .1 + (2.35 - HV.y) * k, HV.z - .7 + (2.3 - HV.z + .7) * k, .35 + Math.min(1, (T - 2.4) * .9), o, 1.2, 0, 1.2, 0, .85 - .3 * k); });
  snd.buzz(T > 2.4 ? .16 : .0); c.aspect = w; c.fov = 40;
  if (T < 1.6) { const u = T / 1.6; c.position.set(-1.35 * wide - u * .15, 1.25 + u * .1, (2.9 - u * .35) * wide); c.lookAt(.05, 1.0, .1); }                                    // muka nakal
  else if (T < 3.3) { const u = (T - 1.6) / 1.7; c.position.set(1.15 * wide - u * .2, 1.75, (-2.3 + u * .5) * wide); c.lookAt(-.3, 2.05, 5); }                                       // dari belakang bahu ke sarang
  else { const u = sm(3.3, 4.9, T); c.position.set(.75 * (1 - u) + 1.3 * u, 1.35 + .15 * u, (2.7 + 1.4 * u) * wide); c.lookAt(0, 1.0, 0); }                                            // terkejut, pusing, cabut
  c.updateProjectionMatrix(); c.updateMatrixWorld(); letakFikir(c); if (T > 4.9) { fikir(-1); speed = 5; peb.visible = false; if (!swarm[0].on) swarm.forEach((s, i) => players[i] && s.at(players[i].off, 2.3, 2.3)); $('mc').className = 'msg big'; show('h0', true); show('h1', n > 1); show('split', n > 1); count(); }
}
let jaga; const berjaga = async on => { try { if (on) jaga ??= await navigator.wakeLock?.request('screen'); else { await jaga?.release(); jaga = null; } } catch {} }; document.addEventListener('visibilitychange', () => { jaga = null; });
function count() {
  berjaga(true);
  if (useCam) { players.forEach((p, i) => { Cam.bodies[i].calibrate(); p.jn = Cam.bodies[i].jumps; p.dn = Cam.bodies[i].ducks; }); document.body.append($('pip')); $('pip').classList.toggle('kiri', players.length < 2); show('pip', true); }
  show('cal', false); state = 'count'; let k = 3; count.look = 1; show('count', true); show('bPause', true); $('count').textContent = k; snd.beep(); const me = count.id = {};
  const go = () => { if (count.id !== me || state !== 'count') return; k--; if (k === 1) count.look = -.9; if (k > 0) { $('count').textContent = k; snd.beep(); setTimeout(go, 800); } else { show('count', false); snd.beep(1); count.look = 0; state = 'play'; tahap = 1; world.lv = 1; world.beginRun(); players.forEach((p, i) => say(i, 'Lari!')); } }; setTimeout(go, 800);
}
function finish() {
  state = 'res'; show('bPause', false); show('pip', false); quiet();
  const rows = players.map(p => { const o = best[p.who.name] || {best: 0, main: 0}, nw = p.score > o.best; best[p.who.name] = {best: Math.max(o.best, p.score), main: o.main + 1, jarak: Math.max(o.jarak || 0, Math.floor(p.dist))}; session.push({name: p.who.name, s: p.score}); return {p, nw}; }); store.set('markah', best); board();
  qi += mode; const more = qi < roster.length, top = Math.max(...players.map(p => p.score));
  $('resT').textContent = players.length > 1 ? (players[0].score === players[1].score ? 'Seri!' : players.find(p => p.score === top).who.name + ' menang!') : rows[0].nw ? 'Rekod baru ' + players[0].who.name + '!' : 'Syabas ' + players[0].who.name;
  $('resB').innerHTML = rows.map(({p, nw}) => `<div><h3>${esc(p.who.name)}</h3><div class="big ${nw ? 'new' : ''}">${num(p.score)}</div><table><tr><td>Jarak</td><td>${num(p.dist)} m</td></tr><tr><td>Syiling</td><td>${p.coins}</td></tr><tr><td>Durian emas</td><td>${p.dur}</td></tr><tr><td>Halangan dilepasi</td><td>${p.dodge}</td></tr><tr><td>Terbaik</td><td>${num(best[p.who.name].best)}</td></tr></table></div>`).join('');
  show('rank', !more && session.length > players.length); $('rank').innerHTML = [...session].sort((a, b) => b.s - a.s).map((r, i) => `<li><span>${i + 1}</span><span>${esc(r.name)}</span><b>${num(r.s)}</b></li>`).join('');
  finish.more = more; finish.lbl = more ? 'Giliran ' + roster.slice(qi, qi + mode).map(r => r.name).join(' dan ') : 'Main semula'; autoT = more && useCam ? 12 : 0; $('resGo').textContent = finish.lbl; show('res', true); $('resGo').focus();
}
function next() { if (state !== 'res') return; if (!finish.more) { qi = 0; session = []; } turn(); }
$('resGo').onclick = next; $('resX').onclick = $('calX').onclick = $('pauX').onclick = toMenu; $('calKey').onclick = () => { if (state === 'load' || state === 'cal') { Cam.stop(); useCam = false; show('pip', false); show('cal', false); turn(); } };
function pause(on) { if (on && state === 'play') { state = 'pause'; show('pau', true); show('pauCal', useCam && !TGN()); $('pauGo').focus(); } else if (!on && state === 'pause') { state = 'play'; show('pau', false); } }
$('bPause').onclick = () => pause(state === 'play'); $('pauGo').onclick = () => pause(false); $('pauCal').onclick = () => { players.forEach((p, i) => { Cam.bodies[i].calibrate(); p.jn = Cam.bodies[i].jumps; p.dn = Cam.bodies[i].ducks; }); pause(false); };
document.addEventListener('visibilitychange', () => document.hidden && pause(true));
const mute = () => { $('mx').toggleAttribute('hidden', !muted); $('mx').style.display = muted ? '' : 'none'; if (snd.g) snd.g.gain.value = muted ? 0 : .5; }; mute();
$('bMute').onclick = () => { muted = !muted; store.set('senyap', muted); mute(); };
$('bFull').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}); };

/* ---------- papan kekunci & leret ---------- */
const act = (p, a) => { if (!p || p.dead || state !== 'play') return; if (a === 'l') p.lane = Math.max(-1, p.lane - 1); if (a === 'r') p.lane = Math.min(1, p.lane + 1); if (a === 'u') p.jump(); if (a === 'd') p.duckKey(); };
const KEY = {ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd'}, WASD = {KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd'};
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'Escape' || e.code === 'KeyP') { pause(state === 'play'); return; } if (state === 'cine' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); ct = 9; return; } if (e.repeat || useCam) return; const two = players.length > 1; if (KEY[e.code]) { if (state === 'play') e.preventDefault(); act(players[two ? 1 : 0], KEY[e.code]); } else if (WASD[e.code]) act(players[0], WASD[e.code]); else if (e.code === 'Space' && state === 'play') { e.preventDefault(); act(players[0], 'u'); } });
const tp = {}; $('gl').addEventListener('pointerdown', e => { snd.on(); if (state === 'cine') { ct = 9; return; } tp[e.pointerId] = [e.clientX, e.clientY]; }); $('gl').addEventListener('pointermove', e => { const s = tp[e.pointerId]; if (!s || useCam) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return; delete tp[e.pointerId]; act(players[players.length > 1 && s[0] > innerWidth / 2 ? 1 : 0], Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'r' : 'l' : dy > 0 ? 'd' : 'u'); }); for (const t of ['pointerup', 'pointercancel']) $('gl').addEventListener(t, e => delete tp[e.pointerId]);

/* ---------- paparan webcam ---------- */
const px = $('pip').getContext('2d'), BONE = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24]];
function pip() {
  if ($('pip').hidden || !Cam.on) return; const v = $('vid'), cv = $('pip'), h = Math.round(480 * v.videoHeight / v.videoWidth) || 360; if (cv.height !== h) cv.height = h; const W = 480, x = px, now = performance.now() / 1000;
  x.save(); x.scale(-1, 1); x.drawImage(v, -W, 0, W, h); x.restore(); x.lineCap = x.lineJoin = 'round';
  if (players.length > 1) { x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.setLineDash([10, 10]); x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, h); x.stroke(); x.setLineDash([]); }
  if (TGN()) { lukisTangan(x, W, h, now); return; }
  players.forEach((p, i) => { const b = Cam.bodies[i], q = Cam.poses[i], col = i ? '#ffc933' : '#46e0b0', asp = W / h; if (!q || now - b.seen > .5 || !b.f) return;
    aras(x, b, i, W, h, asp);
    x.strokeStyle = col; x.lineWidth = 6; for (const [a, c] of BONE) if (q[a][2] > .5 && q[c][2] > .5) { x.beginPath(); x.moveTo((1 - q[a][0]) * W, q[a][1] * h); x.lineTo((1 - q[c][0]) * W, q[c][1] * h); x.stroke(); }
    if (b.cal && state !== 'cal') { const cx = (1 - b.cal.x / asp) * W, dx = .52 / b.sens * b.cal.size / asp * W; x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * dx, h * .1); x.lineTo(cx + s * dx, h * .9); x.stroke(); } x.fillStyle = '#e8402f'; x.beginPath(); x.arc((1 - b.f.x / asp) * W, b.f.ry * h, 11, 0, 7); x.fill(); } });
}
/* garis aras: lepas garis atas = lompat, bawah garis bawah = tunduk */
function aras(x, b, i, W, h, asp) {
  const c = b.cal && state !== 'cal' ? b.cal : {y: b.f.y, size: b.size}, n = players.length, x0 = W / n * i, w = W / n, d = b.level * c.size * h, y0 = c.y * h, up = Math.max(26, y0 - d), dn = Math.min(h - 8, y0 + d);
  const zone = (y, hh, on, col) => { x.fillStyle = col; x.globalAlpha = on ? .55 : .16; x.fillRect(x0, y, w, hh); x.globalAlpha = 1; };
  zone(0, up, b.air, '#ffc933'); zone(dn, h - dn, b.duck, '#ff5a3c');
  for (const [y, col, t, on] of [[up, '#ffc933', 'LOMPAT', b.air], [dn, '#ff6a4d', 'TUNDUK', b.duck]]) {
    x.strokeStyle = col; x.lineWidth = on ? 8 : 5; x.beginPath(); x.moveTo(x0 + 4, y); x.lineTo(x0 + w - 4, y); x.stroke();
    x.font = '900 23px Nunito, sans-serif'; x.textAlign = 'left'; const ty = t === 'LOMPAT' ? y - 7 : Math.min(h - 5, y + 24); x.lineWidth = 5; x.strokeStyle = '#083a35'; x.strokeText(t, x0 + 9, ty); x.fillStyle = '#fff'; x.fillText(t, x0 + 9, ty);
  }
  const s = b.f.ry * h, cx = (1 - b.f.x / asp) * W, hw = c.size * h * .5; x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.moveTo(cx - hw, s); x.lineTo(cx + hw, s); x.stroke();   // garis bahu sekarang
}
/* ---------- isyarat tangan ---------- */
const ISY = {u: ['Leret ke atas', 'lompat'], d: ['Leret ke bawah', 'tunduk'], l: ['Leret ke kiri', 'lorong kiri'], r: ['Leret ke kanan', 'lorong kanan']}, PUSING = {u: 0, d: 180, l: -90, r: 90};
const gbrTangan = g => `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${PUSING[g]} 50 50)"><path d="M50 4L72 28H59V56H41V28H28Z" fill="#e8402f"/></g><g class="leret ${g}" fill="#e9ab7c" stroke="#8a4a28" stroke-width="3"><rect x="40" y="70" width="20" height="18" rx="6"/><rect x="27" y="52" width="11" height="22" rx="5.500" transform="rotate(-38 32 70)"/><rect x="34" y="36" width="8" height="26" rx="4"/><rect x="42.500" y="32" width="8" height="28" rx="4"/><rect x="51" y="33" width="8" height="28" rx="4"/><rect x="59" y="38" width="7.500" height="24" rx="3.700"/><rect x="34" y="52" width="33" height="27" rx="9"/></g></svg>`;
const JARI = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
function lukisTangan(x, W, h, now) {
  players.forEach((p, i) => { const b = Cam.bodies[i], q = Cam.poses[i], n = players.length, x0 = W / n * i, w = W / n, col = i ? '#ffc933' : '#46e0b0', asp = W / h, on = now - b.tG < .55, nampak = q && now - b.seen < .5;
    if (nampak) { const P = k => [(1 - q[k][0]) * W, q[k][1] * h];
      /* bulatan tengah: leret keluar dari sini. Anak panah menunjukkan pergerakan sekarang */
      if (b.siap) { const cx = b.rumah.x / asp * W, cy = b.rumah.y * h, r = .62 / b.sens * b.size * h, fx = b.f.x / asp * W, fy = b.f.y * h; x.lineWidth = 5; x.strokeStyle = b.luar ? '#ff6a4d' : 'rgba(255,255,255,.9)'; x.fillStyle = b.luar ? 'rgba(255,106,77,.18)' : 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke(); x.lineWidth = 9; x.strokeStyle = col; x.beginPath(); x.moveTo(cx, cy); x.lineTo(fx, fy); x.stroke(); x.fillStyle = b.luar ? '#ff6a4d' : col; x.beginPath(); x.arc(fx, fy, 15, 0, 7); x.fill(); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke(); }
      x.globalAlpha = .55; x.strokeStyle = col; x.lineWidth = 4; for (const J of JARI) { x.beginPath(); J.forEach((k, m) => x[m ? 'lineTo' : 'moveTo'](...P(k))); x.stroke(); } x.globalAlpha = 1; }
    if (!on) return; const t = {u: 'LOMPAT', d: 'TUNDUK', l: 'KIRI', r: 'KANAN'}[b.g], cx = x0 + w / 2, cy = h - 40; x.font = '900 34px Nunito, sans-serif'; x.textAlign = 'center'; const tw = x.measureText(t).width + 62; x.fillStyle = '#e8402f'; x.beginPath(); x.roundRect(cx - tw / 2, cy - 27, tw, 54, 16); x.fill(); x.fillStyle = '#fff'; x.fillText(t, cx + 17, cy + 12);
    x.save(); x.translate(cx - tw / 2 + 28, cy); x.rotate(PUSING[b.g] * Math.PI / 180); x.beginPath(); x.moveTo(0, -17); x.lineTo(14, 0); x.lineTo(5, 0); x.lineTo(5, 16); x.lineTo(-5, 16); x.lineTo(-5, 0); x.lineTo(-14, 0); x.fill(); x.restore(); });
}
function latihan() {
  const n = players.length; $('calS').textContent = (n > 1 ? players[0].who.name + ' guna tangan di sebelah kiri skrin, ' + players[1].who.name + ' di sebelah kanan. ' : '') + (TEL ? 'Sandarkan telefon, tangan 40 hingga 80 cm dari kamera. ' : '') + 'Leret tangan ke arah yang kau nak, kemudian balik ke tengah. Cuba setiap satu sekali.';
  $('lat').innerHTML = players.map((p, i) => mahir.has(p.who.name) ? '' : `<div class="lat" id="lat${i}">${n > 1 ? `<h3>${esc(p.who.name)}</h3>` : ''}${['u', 'd', 'l', 'r'].map(g => `<div data-g="${g}">${gbrTangan(g)}${ISY[g][0]}<br>${ISY[g][1]}</div>`).join('')}</div>`).join(''); calHold = 0; calib.h = '';
}
function latihTangan(dt) {
  const now = performance.now() / 1000, st = players.map((p, i) => { const b = Cam.bodies[i], ada = now - b.seen < .5, e = $('lat' + i); let siap = true;
    if (e) { let next = true; e.querySelectorAll('[data-g]').forEach(c => { const g = c.dataset.g, ok = b.kira[g] > 0; if (ok && !c.classList.contains('ok')) snd.coin({u: 0, d: 2, l: 3, r: 5}[g]); c.classList.toggle('ok', ok); c.classList.toggle('kini', ada && b.g === g && now - b.tG < .5); c.classList.toggle('tunggu', !ok && next); if (!ok) next = siap = false; }); }
    return !ada ? 0 : !siap ? 1 : b.siap && !b.luar ? 3 : 2; });
  const h = players.map((p, i) => `<span class="${st[i] === 3 ? 'ok' : ''}">${esc(p.who.name)}: ${['tunjuk tangan pada kamera', 'leret ikut anak panah yang berbingkai', 'bagus, balik ke tengah', 'sedia'][st[i]]}</span>`).join('') + (Cam.kadar && Cam.kadar < 14 ? '<span>Kamera perlahan. Tambah cahaya dan tutup tab lain.</span>' : ''); if (calib.h !== h) $('calW').innerHTML = calib.h = h;
  calHold = st.every(q => q === 3) ? calHold + dt : 0; if (calHold > .5) siapLatih();
}
function siapLatih() { if (state !== 'cal') return; players.forEach(p => mahir.add(p.who.name)); calHold = 0; calib.h = ''; cine(); }
$('calGo').onclick = siapLatih;
let calHold = 0;
function calib(dt) {
  if (TGN()) return latihTangan(dt);
  const now = performance.now() / 1000, ok = players.map((p, i) => { const b = Cam.bodies[i]; return now - b.seen < .4 ? (b.still > .7 ? 2 : 1) : 0; });
  const h = players.map((p, i) => `<span class="${ok[i] === 2 ? 'ok' : ''}">${esc(p.who.name)}: ${['belum nampak', 'nampak, diam sekejap', 'sedia'][ok[i]]}</span>`).join(''); if (calib.h !== h) $('calW').innerHTML = calib.h = h;
  calHold = ok.every(o => o === 2) ? calHold + dt : 0; if (calHold > .5) { calHold = 0; calib.h = ''; cine(); }
}

/* ---------- susun atur & lukis ---------- */
let W = 0, H = 0;
function layout() {
  W = innerWidth; H = innerHeight; pr = kiraPr(); gl.setPixelRatio(pr); gl.setSize(W, H, false); const n = players.length || 1;
  for (let i = 0; i < 2; i++) { const w = W / n, h = $('h' + i), m = $('m' + i); h.style.right = `calc(${W - w * (i + 1) + 14}px + ${i === n - 1 ? 'var(--kn)' : '0px'})`; h.style.top = `calc(${i === n - 1 ? SENTUH ? 76 : 68 : 14}px + var(--at))`; m.style.left = w * (i + .5) + 'px'; m.style.top = H * .36 + 'px'; $('w' + i).style.left = w * (i + .5) + 'px'; $('u' + i).style.left = w * i + 'px'; $('u' + i).style.width = w + 'px'; }
  if (n > 1 && W < 820) $('h0').style.top = SENTUH ? 'calc(76px + var(--at))' : '205px';
}
addEventListener('resize', layout);
const view = (x, w, cam, i) => { gl.setViewport(x, 0, w, H); gl.setScissor(x, 0, w, H); if (i >= 0) { players.forEach((p, k) => p.w.root.visible = k === i && !p.blinkOn); dust.forEach((d, k) => d.m.visible = k === i); swarm.forEach((d, k) => d.visible = k === i); world.prepare(players[i]); world.drawCoins(i, players[i]); } else world.prepare(null); gl.render(scene, cam); };
/* masih berat walaupun dah dikecilkan: turun satu tahap. Di menu terus muat semula, kalau tengah main tunggu lepas balik ke menu */
let tunggu = false; function turunMutu() {
  if (!MUTU || MUTU_PILIH !== 'auto' || tunggu && state !== 'menu') return false; store.set('mutuAuto', MUTU - 1); if (store.get('mutuAuto') !== MUTU - 1) return false; tunggu = true;
  if (state !== 'menu') return false; const e = $('ringan'); e.hidden = false; setTimeout(() => location.reload(), 500); return true;
}
let last = performance.now(), acc = 0, slowF = 0, fpsT = 0, uiT = 0;
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, Math.max(.001, raw));
  if (innerWidth !== W || innerHeight !== H) layout();
  if (raw < .3) { slowF = damp(slowF, raw, 2, raw); fpsT += raw; if (fpsT > 3) { fpsT = 0; const sasar = MUTU ? .026 : .032; if (slowF > sasar && pr > .7) { kali *= .68; layout(); } else if (MUTU && slowF > .034 && sun.shadow.mapSize.x > 800) { sun.shadow.mapSize.set(768, 768); sun.shadow.map?.dispose(); sun.shadow.map = null; } else if (slowF > .036 && turunMutu()) return; else if (slowF > .034) for (const k of ['r0', 'r1', 'r2', 'pokok', 'rambutan', 'pisang', 'kelapa', 'semak', 'pagar', 'wakaf']) world.p[k].m.castShadow = false; } }
  Cam.tick(); pip();
  if (state === 'menu' || state === 'load') {
    world.update(dt, 0, false); if (actor) { actor.cheerT -= dt; const t = performance.now() / 1000; actor.root.rotation.y = Math.sin(t * .55) * .55 + .12; actor.update(dt, {x: 0, y: 0, speed: 0, cheer: actor.cheerT > 0, hidup: true, ceria: true}); }
    lineup.forEach(w => aksiMenu(w, dt)); dust[0].step(dt, 0); const r = $('menu').hidden ? null : $('menu').getBoundingClientRect(), side = W >= 820, fw = side && r ? r.left : W, fh = !side && r ? r.top : H, c = menuCam;
    c.aspect = W / H; const d = side ? 4.7 : 4.9 * Math.max(1, fh / fw * .75); c.fov = side ? 34 : 2 * Math.atan(Math.tan(.3) * H / fh) * 180 / Math.PI; c.position.set(.35, 1.35, d); c.lookAt(0, side ? .98 : .86, 0); c.setViewOffset(W, H, (W - fw) / 2, (H - fh) / 2, W, H); swarm.forEach(q => q.visible = false); dust.forEach((q, i) => q.m.visible = !i); world.noCoins(); snd.buzz(0); view(0, W, c, -1); snd.music(false); return;
  }
  if (state === 'cine') { world.update(dt, 0, false); cineTick(dt); if (state === 'cine') { players.forEach(p => p.w.root.visible = true); swarm.forEach((q, i) => q.visible = i < players.length); dust.forEach(d => d.m.visible = true); world.noCoins(); view(0, W, cineCam, -1); snd.music(false); return; } }
  const playing = state === 'play', paused = state === 'pause';
  if (state === 'cal') calib(dt); if (state === 'res' && autoT > 0) { autoT -= dt; $('resGo').textContent = finish.lbl + ' (' + Math.ceil(autoT) + ')'; if (autoT <= 0) next(); }
  if (!paused) {
    const alive = players.some(p => !p.dead); if (playing) { time += dt; slow = damp(slow, 1, 2.2, dt); }
    const solo = players.length < 2, one = players[0]; world.solo = solo; if (playing && alive) { const t = TAHAP.filter(q => time >= q).length; world.lv = t; if (t > tahap) { tahap = t; snd.naik(); players.forEach((p, i) => { if (!p.dead) { p.add(100 * t); say(i, 'Tahap ' + t + '! +' + 100 * t); } }); } }
    const to = playing && alive ? Math.min(21.5, 9.5 + time * .09) * slow * (solo ? (one.pw.laju > 0 ? 1.45 : 1) * (one.pw.teh > 0 ? .55 : 1) * JENIS[one.jal.type].laju : 1) : state === 'count' ? 6.5 : 0; speed = damp(speed, to, playing && !alive ? 3.5 : 5, dt); if (!playing && speed < .05) speed = 0;
    world.update(dt, speed, playing && alive, Math.min(21.5, 9.5 + (time + 6) * .09), time);
    { const J = world.J; if (J && playing) { const e = J.d - world.dist; if (!J.warn && e < speed * 4.2) { J.warn = 1; snd.simpang(); players.forEach((p, i) => p.dead || amaran(i, J)); } players.forEach(p => p.simpang(dt, speed)); if (e < -15 && players.every(p => p.tr?.done)) { world.doneJ(players); world.tJ = time + 32; } }
      for (const p of players) { const q = p.yaw - (p.tr?.psi || 0); p.gx = (p.gx + Math.sin(q) * speed * dt) % 8; p.gz = (p.gz - Math.cos(q) * speed * dt) % 8; } } if (state !== 'cal') intro = Math.min(1, intro + dt / 2.1);
    if (state !== 'cal') players.forEach(p => p.off = damp(p.off, 0, playing ? 6 : 1.2, dt)); if (playing && time > 2) hive.g.visible = false;
    acc += dt; const h = 1 / 120; players.forEach(p => playing && p.input()); while (acc >= h) { acc -= h; players.forEach(p => { p.physics(h); }); }
    players.forEach((p, i) => { if (playing && !p.dead) { p.dist += speed * dt; if (p.pw.dua > 0) p.pts += speed * dt; p.collide(speed); if (useCam && performance.now() / 1000 - Cam.bodies[i].seen > (TGN() ? 3 : 1.5) && time > 2) { if (!p.lost) say(i, 'Tak nampak ' + kawal, true); p.lost = true; } else if (p.lost) { p.lost = false; quiet(); } } p.frame(dt, speed); });
    if (playing && !alive && players.every(p => p.deadT > 7.6)) finish();
    uiT += dt; if (uiT > .08) { uiT = 0; hud(); if (playing) board(); }
  }
  snd.ombak(state === 'play' && players.some(p => p.jal.sea)); snd.music(playing && players.some(p => !p.dead), speed); snd.buzz(paused || state === 'res' || state === 'cal' ? 0 : Math.max(0, ...players.filter(p => !p.gone).map(p => .3 / (1 + p.gap * p.gap * .55)))); const n = players.length, w = W / n; players.forEach((p, i) => { p.camera(paused ? .001 : dt, w / H, speed, intro); view(Math.round(w * i), Math.ceil(w), p.cam, i); });
}
document.body.classList.add('m'); layout(); menuUI(); board(); 
/* bina semua shader di belakang tabir dulu, supaya skrin tak beku pada bingkai pertama */
(async () => {
  const rehat = ms => new Promise(r => setTimeout(r, ms));
  await BAJU_SEDIA; skrinMuat(68, 'Menyiapkan kampung…'); await rehat(30); dress(); lines();
  try {
    const cam = new THREE.PerspectiveCamera(34, 1, .1, 200); let siap = false;
    gl.compileAsync(scene, cam).then(() => { siap = true; }, () => { siap = true; });
    for (let i = 0; !siap && i < 450; i++) { const P = gl.info.programs; skrinMuat(70 + 26 * P.filter(p => p.isReady()).length / Math.max(1, P.length)); await rehat(100); }
  } catch (e) { console.warn(e); }
  skrinMuat(97); await rehat(30);
  requestAnimationFrame(t => { tick(t); self.SIAP = true; skrinMuat(100); });
})();
self.LK = {get s() { return {state, speed, time, players, world, slowF, gl}; }, act};
}
