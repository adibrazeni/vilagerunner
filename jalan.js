/* Jenis jalan, simpang tiga, dan cabaran baru */
{
const {U, ROT, ramp, mat, rbox, plank, ball, caps, lathe, tube, leaf, Build, grp, pick, rnd, damp, Spring} = Bentuk;
const S = Math.sin, CO = Math.cos, PI = Math.PI, B = ao => new Build(ao ?? 0), DS = THREE.DoubleSide;
const JENIS = {
  tanah: {nama: 'Kampung', debu: '#e2a777', laju: 1}, tar: {nama: 'Pekan', debu: '#c9ccd0', laju: 1.07},
  kerikil: {nama: 'Bukit', debu: '#b9b2a4', laju: 1}, pasir: {nama: 'Pantai', debu: '#f6dfa6', laju: .96}
};
function kanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const px = m => (m + 5) / 10 * 1024, wrapE = (x, X, Y, rx, ry, a, f) => { x.fillStyle = f; for (const o of [-1024, 0, 1024]) { x.beginPath(); x.ellipse(X, Y + o, rx, ry, a, 0, 7); x.fill(); } };
const edge = (y, k) => 3.75 + .16 * S(y / 1024 * PI * 4 + k) + .1 * S(y / 1024 * PI * 10 + k * 2);
const shape = (x, off, col) => { x.fillStyle = col; x.beginPath(); for (let y = 0; y <= 1024; y += 8) x.lineTo(px(-edge(y, 1) + off), y); for (let y = 1024; y >= 0; y -= 8) x.lineTo(px(edge(y, 4) - off), y); x.fill(); };
const TEX = {                                                       // 10 m x 10 m setiap ulangan
  tar: kanvas(1024, 1024, x => {
    x.fillStyle = '#c9b58a'; x.fillRect(px(-4.2), 0, px(4.2) - px(-4.2), 1024); x.fillStyle = '#4b5058'; x.fillRect(px(-3.75), 0, px(3.75) - px(-3.75), 1024);
    for (let i = 0; i < 2600; i++) wrapE(x, px(rnd(-3.7, 3.7)), rnd(0, 1024), rnd(1, 2.6), rnd(1, 2.6), 0, pick(['#5b616a', '#3f444b', '#686e77']));
    for (let i = 0; i < 5; i++) wrapE(x, px(rnd(-3, 3)), rnd(0, 1024), rnd(30, 70), rnd(40, 90), rnd(0, 3), 'rgba(50,54,60,.55)');
    x.fillStyle = '#f7f4e8'; for (const s of [-1.05, 1.05]) for (const y of [90, 602]) x.fillRect(px(s) - 7, y, 14, 300); x.fillStyle = '#ffd23f'; for (const s of [-3.55, 3.55]) x.fillRect(px(s) - 6, 0, 12, 1024);
  }),
  kerikil: kanvas(1024, 1024, x => {
    shape(x, -.16, 'rgba(96,104,70,.7)'); shape(x, 0, '#8d867a'); shape(x, .2, '#a8a093');
    for (let i = 0; i < 1500; i++) { const X = px(rnd(-3.6, 3.6)), Y = rnd(0, 1024), r = rnd(4, 13), a = rnd(0, 3); wrapE(x, X + 2, Y + 4, r, r * .75, a, 'rgba(70,64,55,.5)'); wrapE(x, X, Y, r, r * .75, a, pick(['#c9c2b4', '#b3aa9b', '#d9d3c7', '#978f82', '#a39d95'])); wrapE(x, X - r * .2, Y - r * .25, r * .45, r * .3, a, 'rgba(255,255,255,.28)'); }
    for (const c of [-2.1, 0, 2.1]) { x.fillStyle = 'rgba(214,206,190,.33)'; x.fillRect(px(c - .5), 0, px(.5) - px(-.5), 1024); }
  }),
  pasir: kanvas(1024, 1024, x => {
    shape(x, -.3, 'rgba(236,205,140,.6)'); shape(x, 0, '#e9c680'); shape(x, .3, '#f2d596');
    x.lineCap = 'round'; for (let i = 0; i < 90; i++) { const X = px(rnd(-3.3, 3)), Y = rnd(20, 1000), w = rnd(40, 130); x.strokeStyle = pick(['rgba(214,172,98,.55)', 'rgba(255,240,196,.7)']); x.lineWidth = rnd(3, 6); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + w / 2, Y - 12, X + w, Y); x.stroke(); }
    for (const c of [-2.1, 0, 2.1]) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) wrapE(x, px(c) + s * 15, i * 114 + (s > 0 ? 57 : 0), 11, 20, 0, 'rgba(203,160,90,.6)');
    for (let i = 0; i < 40; i++) { const X = px(rnd(-3.6, 3.6)), Y = rnd(0, 1024); wrapE(x, X, Y, 6, 5, 0, pick(['#ffffff', '#ffd9c4', '#f3a98c'])); }
  })
};
const GTEX = {
  pasir: kanvas(512, 512, x => { x.fillStyle = '#f0d291'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) for (const o of [-512, 0, 512]) { x.fillStyle = i % 2 ? 'rgba(250,228,176,.5)' : 'rgba(222,186,118,.4)'; x.beginPath(); x.ellipse(i * 97 % 512 + o, i * 61 % 512, 46, 20, .2, 0, 7); x.fill(); } }),
  tar: kanvas(512, 512, x => { x.fillStyle = '#a9c36a'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) for (const o of [-512, 0, 512]) { x.fillStyle = i % 2 ? 'rgba(190,210,130,.45)' : 'rgba(140,176,82,.4)'; x.beginPath(); x.ellipse(i * 97 % 512 + o, i * 61 % 512, 50, 30, 0, 0, 7); x.fill(); } }),
  kerikil: kanvas(512, 512, x => { x.fillStyle = '#6f9a45'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) for (const o of [-512, 0, 512]) { x.fillStyle = i % 2 ? 'rgba(96,136,58,.5)' : 'rgba(140,168,86,.4)'; x.beginPath(); x.ellipse(i * 97 % 512 + o, i * 61 % 512, 44, 28, 0, 0, 7); x.fill(); } for (let i = 0; i < 26; i++) { x.fillStyle = '#b8b2a5'; x.beginPath(); x.ellipse(rnd(12, 500), rnd(12, 500), rnd(4, 10), rnd(3, 7), 0, 0, 7); x.fill(); } })
};

/* jalur jalan/laut yang dipotong di simpang dan diputar */
class Jalur {
  constructor(w, len, x, y, o = {}, tag = '') {
    this.s = {value: new THREE.Vector4(0, 0, 1, 0)}; this.m = new THREE.MeshToonMaterial({gradientMap: ramp, color: '#ffffff', ...o}); this.m.onBeforeCompile = s => {
      s.uniforms.uBend = U.uBend; s.uniforms.uTime = U.uTime; s.uniforms.uS = this.s; s.vertexShader = '#define STRIP\nuniform vec4 uS; varying float vPz;\n' + ROT + s.vertexShader;
      s.fragmentShader = 'uniform vec4 uS; varying float vPz;\n' + s.fragmentShader.replace('void main() {', 'void main() { if (uS.w > .5 && (vPz - uS.x - (uS.w - 1.) * uS.z) * uS.z < 0.) discard;'); };
    this.m.customProgramCacheKey = () => 'jalur' + tag; this.o = new THREE.Mesh(new THREE.PlaneGeometry(w, len, Math.max(4, Math.round(w / 5)), Math.round(len / 1.75)), this.m); this.o.rotation.x = -PI / 2; this.o.position.set(x, y, 82 - len / 2); this.o.receiveShadow = true; this.o.frustumCulled = false;
  }
  set(zJ, ang, keep, on) { this.s.value.set(zJ, ang, keep, on || 0); }
}
/* tanah: corak ikut kedudukan sebenar pemain, dan bercampur bila tukar kawasan */
function tanahLuas(tex) {
  const u = {uG: {value: new THREE.Vector4(0, 0, 1, 0)}, uM2: {value: tex}, uMix: {value: 0}}, m = new THREE.MeshToonMaterial({map: tex, gradientMap: ramp});
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u, {uBend: U.uBend, uTime: U.uTime}); s.vertexShader = 'uniform vec4 uG;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vec3 wq = (modelMatrix * vec4(position, 1.)).xyz; vMapUv = vec2(uG.x + wq.x * uG.z + wq.z * uG.w, -(uG.y - wq.x * uG.w + wq.z * uG.z)) / 8.;'); s.fragmentShader = 'uniform sampler2D uM2; uniform float uMix;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= mix(texture2D(map, vMapUv), texture2D(uM2, vMapUv), uMix);'); };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(200, 240, 24, 90), m); o.rotation.x = -PI / 2; o.position.set(0, -.02, -26); o.receiveShadow = true; o.frustumCulled = false; o.u = u; return o;
}

/* ---------- scenery ikut kawasan ---------- */
function kedai(w1, w2, roof, aw) {
  const b = B(.2); b.add(plank(5.6, .22, 5), '#b9b2a6', [0, .11, .5]).add(plank(5.2, 5.4, 4), w1, [0, 2.9, 0]).add(plank(5.3, .22, 4.2), '#fff3d9', [0, 3.05, 0]).add(plank(5.6, .5, 4.4), w2, [0, 5.7, 0]).add(plank(5.8, .16, 4.7), roof, [0, 6.02, 0]);
  b.add(rbox(3.2, .75, .1, .04), w2, [0, 5.75, 2.24]); for (let i = 0; i < 4; i++) b.add(rbox(.5, .16, .06, .02), '#fff3d9', [-1.05 + i * .7, 5.75, 2.3]);
  for (const x of [-1.6, 0, 1.6]) { b.add(plank(1.02, 1.35, .08), '#fff3d9', [x, 4.25, 2.0]).add(plank(.38, 1.15, .1), '#2f8f83', [x - .22, 4.25, 2.04]).add(plank(.38, 1.15, .1), '#2f8f83', [x + .22, 4.25, 2.04]); for (let k = 0; k < 4; k++) for (const s of [-.22, .22]) b.add(plank(.3, .05, .03), '#57b5a6', [x + s, 3.85 + k * .26, 2.1]); }
  b.add(plank(4.4, 2.3, .1), '#3a2a22', [0, 1.4, 2.0]).add(plank(4.4, .75, .9), '#a86d3c', [0, .62, 1.75]).add(plank(4.5, .07, 1), '#c98a50', [0, 1.02, 1.78]); for (let i = 0; i < 9; i++) b.add(ball(.15, 8, 6), pick(['#ff7a2f', '#ffd23f', '#e2332c', '#7fbf3f']), [-1.9 + i * .47, 1.18, 1.85 + (i % 2) * .16]); for (let i = 0; i < 6; i++) b.add(plank(.4, .5, .3), pick(['#e8402f', '#1f8fd6', '#ffc933', '#12a38b']), [-1.8 + i * .7, 1.95, 1.98]);
  for (let i = 0; i < 9; i++) b.add(plank(.5, .05, 1.35), i % 2 ? '#fffaf0' : aw, [-2 + i * .5, 2.75, 2.6], [.42, 0, 0]); for (const x of [-2.5, 2.5]) b.add(plank(.28, 3, .28), '#fff3d9', [x, 1.5, 2.1]); return b.geo();
}
function lampu() { const b = B(.2); b.add(tube([[0, 0, 0], [0, 4.4, 0], [.35, 5, 0], [1.1, 5.1, 0]], [.09, .06, .05, .045], 18, 10), '#4a5a63').add(rbox(.5, .13, .24, .05), '#4a5a63', [1.2, 5.06, 0]).add(ball(.14, 12, 8), '#fff3b0', [1.2, 4.98, 0], [0, 0, 0], [1.5, .5, .8]).add(lathe([[.16, 0], [.13, .3], [.09, .4]], 12), '#4a5a63'); for (const s of [1, -1]) b.add(plank(.03, .7, .5), s > 0 ? '#e8402f' : '#ffc933', [0, 3.6, s * .32]); return b.geo(); }
function batu(k) { const b = B(.3); for (let i = 0; i < k; i++) { const r = rnd(.5, 1.15); b.add(new THREE.IcosahedronGeometry(1, 2), pick(['#a39d92', '#8f897f', '#b8b2a7']), [rnd(-1.4, 1.4) * (k > 1 ? 1 : 0), r * .45, rnd(-1, 1) * (k > 1 ? 1 : 0)], [rnd(0, 3), rnd(0, 3), 0], [r, r * rnd(.62, .85), r * rnd(.8, 1)], '#cdc8bd'); } for (let i = 0; i < 5; i++) b.add(ball(.2, 10, 7), '#7fb04a', [rnd(-1.6, 1.6), .1, rnd(-1.2, 1.2)], [0, 0, 0], [1.3, .7, 1]); return b.geo(); }
function buluh() { const b = B(.2); for (let i = 0; i < 9; i++) { const a = i * .7, r = .25 + (i % 3) * .16, x = S(a) * r, z = CO(a) * r, h = rnd(4.4, 6.4), lx = S(a) * 1.3, lz = CO(a) * 1.3; b.add(tube([[x, 0, z], [x * 1.4, h * .5, z * 1.4], [x + lx, h, z + lz]], [.085, .07, .03], 10, 8), i % 2 ? '#8fae3f' : '#a9c452'); for (let k = 0; k < 7; k++) { const t = .45 + k * .085; b.add(leaf(rnd(.7, 1.1), .09, 1.1, .3, 5), pick(['#7fb83f', '#9acb4c', '#6aa436']), [x + lx * t * t, h * t, z + lz * t * t], [-.7, k * 2.1 + i, 0, 'YXZ']); } } return b.geo(); }
function perahu() { const b = B(.1), st = 9; for (let i = 0; i < st; i++) { const t = i / (st - 1) * 2 - 1, w = .78 * Math.sqrt(Math.max(.03, 1 - t * t * .96)), y = .42 + .5 * t * t; for (const s of [1, -1]) b.add(rbox(.09, .5, .62, .04), i % 2 ? '#e8402f' : '#f2542f', [s * w, y, t * 2.2], [0, s * t * .62, s * .22]).add(rbox(.11, .1, .64, .04), '#ffe9b0', [s * (w + .06), y + .28, t * 2.2], [0, s * t * .62, 0]); b.add(plank(w * 1.9, .08, .58), '#a86d3c', [0, .3 + .42 * t * t, t * 2.2]); } b.add(ball(.24, 12, 8), '#fff3dd', [0, 1.15, 2.3], [.5, 0, 0], [.5, 1.7, .5]).add(ball(.24, 12, 8), '#fff3dd', [0, 1.15, -2.3], [-.5, 0, 0], [.5, 1.7, .5]); for (const z of [-.7, .8]) b.add(plank(1.4, .07, .3), '#c98a50', [0, .72, z]); b.add(tube([[.3, .85, -1.6], [-.2, .95, 1.5]], [.035, .035], 3, 8), '#8a5a34'); return b.geo(); }
function payung() { const b = B(.1); b.add(tube([[0, 0, 0], [.12, 2.5, 0]], [.05, .045], 3, 8), '#fff3d9'); for (let i = 0; i < 10; i++) { const g = new THREE.SphereGeometry(1.5, 5, 8, i / 10 * PI * 2, PI / 5, 0, PI * .36); b.add(g, i % 2 ? '#fffaf0' : '#1f8fd6', [.08, 1.3, 0], [0, 0, -.06], [1, .85, 1]); } b.add(ball(.09, 10, 8), '#ffc933', [.16, 2.6, 0]).add(rbox(1.1, .06, 2, .03), '#ff7a4d', [1.2, .06, .3]); for (let i = 0; i < 3; i++) b.add(rbox(1.12, .065, .2, .03), '#ffe08a', [1.2, .065, -.4 + i * .7]); return b.geo(); }

/* ---------- halangan baru ---------- */
function lumpur() { const b = B(), bl = (r, c, y, k) => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, q = r * (1 + .13 * S(a * 3 + k) + .08 * S(a * 5 + k * 2)); s[i ? 'lineTo' : 'moveTo'](CO(a) * q * 1.75, S(a) * q); } b.add(new THREE.ShapeGeometry(s), c, [0, y, 0], [-PI / 2, 0, 0]); }; bl(1.32, '#7a4526', .024, 0); bl(1.16, '#5a3219', .032, .3); bl(.95, '#6b3d20', .04, .6); for (const [x, z, r] of [[-.7, -.2, .3], [.5, .25, .42], [1.1, -.3, .2]]) b.add(new THREE.CircleGeometry(r, 20), '#a9744a', [x, .046, z], [-PI / 2, 0, 0], [1.6, .5, 1]); for (let i = 0; i < 14; i++) { const a = i * .45; b.add(ball(.13, 10, 7), '#6b3d20', [CO(a) * 2.25, .03, S(a) * 1.28], [0, 0, 0], [1.5, .55, 1]); } return b.geo(); }
function jambatan() {                                               // anak sungai merentas jalan, titi patah di tengah
  const b = B(); b.add(new THREE.PlaneGeometry(90, 8.4, 40, 1), '#8a5a34', [0, .012, 0], [-PI / 2, 0, 0]).add(new THREE.PlaneGeometry(90, 7, 40, 1), '#3f9fb5', [0, .02, 0], [-PI / 2, 0, 0]).add(new THREE.PlaneGeometry(90, 4.4, 40, 1), '#57b9c8', [0, .028, 0], [-PI / 2, 0, 0]); for (let i = 0; i < 26; i++) b.add(plank(rnd(.8, 2), .012, .07), '#c9f0ef', [rnd(-26, 26), .04, rnd(-2.8, 2.8)]);
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const z = s * (1.32 + i * .53), br = i === 0; for (let k = 0; k < (br ? 5 : 1); k++) b.add(rbox(br ? 1.38 : 7.6, .13, .46 * (br ? rnd(.6, 1.1) : 1), .03), i % 2 ? '#a5713f' : '#b9824b', [br ? -2.95 + k * 1.48 : 0, .1, z - (br ? s * rnd(0, .3) : 0)], [br ? rnd(-.14, .14) : 0, br ? rnd(-.16, .16) : 0, 0]); }
  for (const x of [-3.85, 3.85]) { for (const z of [-4, -2.6, -1.3, 1.3, 2.6, 4]) b.add(rbox(.16, 1.2, .16, .04), '#7a5334', [x, .6, z], [0, 0, Math.abs(z) < 2 ? Math.sign(x) * .2 : 0]); for (const s of [1, -1]) b.add(tube([[x, 1.1, s * 4], [x, 1.02, s * 2.6], [x * 1.03, .95, s * 1.4]], [.05, .045], 8, 8), '#8f6340'); }
  for (let i = 0; i < 10; i++) b.add(ball(.35, 10, 8), pick(['#a39d92', '#b8b2a7', '#8f897f']), [(i % 2 ? 1 : -1) * (4.8 + i * .8), .05, (i % 3 - 1) * 3.7], [0, i, 0], [1.2, .7, 1]); return b.geo();
}
const solid = mat({side: DS}, 0, .25, 1);
class Kambing {
  constructor(k = 0) {
    const [c, c2] = [['#fff8ea', '#e8dcc6'], ['#a5744a', '#7f5534'], ['#3e3a40', '#2a272c']][k]; this.g = grp(); this.t = rnd(0, 9); this.b = grp(); this.g.add(this.b); this.b.add(B().add(ball(.3, 22, 16), c, [0, .72, 0], [0, 0, 0], [.82, .86, 1.4]).add(ball(.25, 18, 12), c, [0, .76, -.24], [0, 0, 0], [.9, .92, 1]).add(tube([[0, .8, .28], [0, .98, .42], [0, 1.12, .48]], [.17, .12, .11], 8, 12), c).add(tube([[0, .9, -.42], [0, 1.02, -.52], [0, .98, -.6]], [.055, .05, .015], 6, 8), c2).mesh(solid));
    this.h = grp(); this.h.position.set(0, 1.18, .5); this.b.add(this.h); const h = B().add(ball(.155, 20, 14), c, [0, .03, .04], [.2, 0, 0], [.88, .95, 1.1]).add(ball(.115, 16, 12), c2, [0, -.04, .19], [.2, 0, 0], [.85, .8, 1.05]).add(tube([[0, -.12, .2], [0, -.22, .2], [.01, -.31, .17]], [.045, .035, .004], 6, 8), '#f4efe4'); for (const s of [1, -1]) h.add(ball(.036, 12, 10), '#fff', [s * .115, .07, .13], [0, s * .8, 0], [.8, 1.1, .5]).add(ball(.021, 10, 8), '#1c100b', [s * .124, .07, .143]).add(ball(.075, 12, 8), c2, [s * .19, .06, -.01], [0, 0, -s * .5], [1.5, .55, .5]).add(tube([[s * .055, .15, .02], [s * .075, .28, -.04], [s * .09, .34, -.15]], [.032, .025, .004], 8, 8), '#8a7a63'); this.h.add(h.mesh(solid));
    this.l = [[.14, .25], [-.14, .25], [.14, -.3], [-.14, -.3]].map(([x, z]) => { const l = grp(B().add(tube([[0, .04, 0], [0, -.25, 0], [0, -.5, 0]], [.075, .045, .038], 6, 9), c).add(ball(.05, 10, 7), '#2b211c', [0, -.52, .01], [0, 0, 0], [1, .8, 1.2]).mesh(solid)); l.position.set(x, .56, z); this.g.add(l); return l; });
  }
  tick(dt) { this.t += dt; const t = this.t * 7; this.l.forEach((l, i) => l.rotation.x = .5 * S(t + (i % 3 ? PI : 0))); this.b.position.y = .02 * Math.abs(S(t)); this.h.rotation.x = .12 * S(t) + .1; this.h.rotation.y = .35 * S(this.t * .9); }
}
class Motor {                                                       // abang kapcai; depan = +z
  constructor() {
    this.g = grp(); this.t = 0; const b = B(), skin = '#c98452', red = '#e8402f';
    b.add(tube([[0, .85, .62], [0, .62, .36], [0, .5, 0], [0, .62, -.5]], [.1, .13, .15, .12], 16, 12), red).add(rbox(.3, .5, .1, .05), '#fffaf0', [0, .68, .42], [-.35, 0, 0]).add(rbox(.27, .13, .82, .06), '#24211f', [0, .82, -.32]).add(ball(.13, 16, 12), red, [0, 1.0, .6], [0, 0, 0], [1, .85, .8]).add(ball(.085, 14, 10), '#fff3b0', [0, 1.0, .69], [0, 0, 0], [1, 1, .5]).add(tube([[-.36, 1.12, .46], [-.18, 1.1, .56], [.18, 1.1, .56], [.36, 1.12, .46]], [.026, .024, .026], 12, 8), '#3a3a3d').add(tube([[.13, .42, -.1], [.17, .4, -.5], [.17, .46, -.82]], [.04, .055, .05], 8, 10), '#c9ced2').add(rbox(.24, .1, .5, .04), red, [0, .72, -.72], [.2, 0, 0]).add(rbox(.42, .32, .36, .05), '#12a38b', [0, 1.02, -.8]);
    b.add(lathe([[.17, -.02], [.2, .14], [.2, .34], [.12, .46], [.07, .5]], 24), '#1f8fd6', [0, .9, -.28], [.2, 0, 0], [1, 1, .82]); for (const s of [1, -1]) b.add(tube([[s * .18, 1.3, -.17], [s * .3, 1.16, .06], [s * .33, 1.13, .42]], [.065, .055, .045], 12, 10), '#1f8fd6').add(ball(.055, 12, 8), skin, [s * .34, 1.13, .46]).add(tube([[s * .1, .92, -.24], [s * .2, .84, .14], [s * .16, .42, .12]], [.1, .085, .06], 14, 10), '#3a4a66').add(rbox(.1, .07, .24, .03), '#7a4b32', [s * .16, .36, .17]).add(ball(.035, 12, 10), '#fff', [s * .075, 1.62, .06], [0, 0, 0], [.9, 1.1, .5]).add(ball(.019, 10, 8), '#1c100b', [s * .072, 1.62, .08]);
    b.add(ball(.2, 24, 18), skin, [0, 1.58, -.13], [0, 0, 0], [1, 1, .98]).add(ball(.04, 12, 8), '#b56f45', [0, 1.57, .08]).add(tube([[-.06, 1.5, .055], [0, 1.475, .07], [.06, 1.5, .055]], [.008, .014, .008], 8, 6), '#6b1f1c').add(new THREE.SphereGeometry(.245, 28, 16, 0, PI * 2, 0, PI * .55), '#ffc933', [0, 1.62, -.14], [-.12, 0, 0]).add(rbox(.3, .025, .14, .012), '#ffc933', [0, 1.68, .13], [.2, 0, 0]).add(rbox(.05, .02, .4, .009), red, [0, 1.866, -.14]); this.g.add(b.mesh(solid));
    this.w = [.62, -.62].map(z => { const o = B().add(new THREE.TorusGeometry(.3, .065, 12, 30), '#24211f', [0, 0, 0], [0, PI / 2, 0]).add(new THREE.TorusGeometry(.22, .02, 8, 26), '#d8dde0', [0, 0, 0], [0, PI / 2, 0]); for (let i = 0; i < 6; i++) o.add(plank(.016, .46, .016), '#d8dde0', [0, 0, 0], [i * PI / 6, 0, 0]); const g = grp(o.mesh(solid)); g.position.set(0, .36, z); this.g.add(g); return g; });
  }
  tick(dt) { this.t += dt; this.w.forEach(w => w.rotation.x += dt * 40); this.g.children[0].position.y = .014 * S(this.t * 60); }
}
class Buah {                                                        // kelapa jatuh, dengan bayang amaran
  constructor() { this.g = grp(); this.c = grp(); const b = B(); for (const [x, z, k] of [[-.42, .1, 0], [.4, .2, 1], [.02, -.32, 0], [0, .12, 1]]) { const y = x === 0 ? .86 : .34; b.add(ball(.34, 20, 16), k ? '#86ad3f' : '#a5c14c', [x, y, z], [rnd(-.4, .4), 0, rnd(-.4, .4)], [1, 1.12, 1], k ? '#a9c95a' : '#c4d96c').add(ball(.1, 10, 8), '#8a6a45', [x, y + .35, z], [0, 0, 0], [1, .4, 1]); } this.c.add(b.mesh(solid)); this.s = new THREE.Mesh(new THREE.CircleGeometry(1, 30), mat({color: '#2b1408', transparent: true, opacity: .55, depthWrite: false, vertexColors: false}, 0, 0, 1)); this.s.rotation.x = -PI / 2; this.s.position.y = .06; this.g.add(this.c, this.s); this.sq = new Spring(300, 11); }
  tick(dt) { const q = Math.max(-.35, Math.min(.35, this.sq.step(0, Math.min(dt, .02)))); this.c.scale.set(1 - q * .5, 1 + q, 1 - q * .5); }
}

/* ---------- simpang tiga ---------- */
class Simpang {
  constructor() {
    const fs = mat({side: DS}, 0, .22), fp = mat({side: DS}, 1, .28); this.g = grp(); this.g.visible = false;
    const t = B(.2); t.add(tube([[0, 0, 0], [.08, 1.4, 0], [-.06, 5.2, .05]], [.72, .4, .34], 10, 18), '#7a5638', [0, 0, 0], [0, 0, 0], 1, '#94704c'); for (let i = 0; i < 6; i++) { const a = i * 1.05; t.add(tube([[S(a) * .3, .5, CO(a) * .3], [S(a) * .8, .12, CO(a) * .8], [S(a) * 1.25, .02, CO(a) * 1.25]], [.2, .13, .03], 8, 8), '#6f4d31'); } for (const [x, y, z, r, c] of [[0, 5, 0, 2, '#5ba337'], [1.6, 4.4, .3, 1.45, '#4f9632'], [-1.6, 4.45, .2, 1.5, '#549c34'], [.2, 4.2, 1.4, 1.3, '#62a83a'], [0, 4.3, -1.4, 1.4, '#4c9130'], [.8, 6.2, .1, 1.2, '#79bd44'], [-.8, 6, .3, 1.15, '#72b741']]) t.add(ball(r, 22, 16), c, [x, y + 2.1, z], [0, 0, 0], [1, .84, 1], '#94d255');
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; t.add(rbox(.52, .4, .34, .1), i % 2 ? '#fffaf0' : '#e8402f', [S(a) * 1.35, .2, CO(a) * 1.35], [0, a, 0]); } this.tree = grp(t.mesh(fp)); this.g.add(this.tree); this.shake = new Spring(120, 5);
    const bd = B(); bd.add(rbox(2.6, .62, .1, .04), '#1b1a22', [0, 1.35, .75]); for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const x = s * (.25 + i * .24); if (Math.abs(x) < 1.25) for (const q of [1, -1]) bd.add(rbox(.075, .34, .04, .015), '#ffd23f', [x, 1.35 + q * .115, .815], [0, 0, q * s * -.75]); } this.bd = bd.mesh(fs); this.g.add(this.bd);
    /* cabang kiri & kanan */
    this.half = [-1, 1].map(s => { const m = new THREE.MeshToonMaterial({gradientMap: ramp, transparent: true, depthWrite: false}); m.onBeforeCompile = q => { q.uniforms.uBend = U.uBend; q.uniforms.uTime = U.uTime; }; m.customProgramCacheKey = () => 'cabang'; const g = new THREE.PlaneGeometry(10, 80, 6, 40), o = new THREE.Mesh(g, m), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 8); o.rotation.set(-PI / 2, 0, -s * PI / 2); o.position.set(s * 40, .012, 0); o.renderOrder = 2; o.receiveShadow = true; o.frustumCulled = false; this.g.add(o); return o; });
    this.far = [-1, 1].map(s => { const g = grp(), a = B(.2); for (let i = 0; i < 7; i++) for (const q of [1, -1]) { const x = s * (17 + i * 8.5), z = q * (7.4 + (i % 2) * 2.2); a.add(tube([[x, 0, z], [x + .05, 2, z]], [.24, .15], 5, 9), '#7a5638').add(ball(1.25, 14, 10), i % 2 ? '#62a83a' : '#549c34', [x, 3, z], [0, 0, 0], [1, .9, 1], '#8fcf50').add(ball(.85, 12, 9), '#72b741', [x + .6, 3.6, z + .2], [0, 0, 0], [1, .85, 1], '#94d255'); } g.add(a.mesh(fp)); this.g.add(g); return g; });
    const he = B(.3); for (const s of [1, -1]) for (let i = 0; i < 5; i++) he.add(ball(.75, 14, 10), i % 2 ? '#5ba337' : '#6bb33f', [s * (6.2 + i * 1.5), .5, 6.6 + (i % 2) * .35], [0, 0, 0], [1.1, .85, 1], '#92d154'); for (let i = 0; i < 15; i++) he.add(ball(.85, 14, 10), i % 2 ? '#549c34' : '#66ad3b', [-11.5 + i * 1.65, .55, -7.2 - (i % 3) * .3], [0, 0, 0], [1.1, .95, 1], '#92d154'); for (let i = 0; i < 26; i++) he.add(ball(.09, 7, 5), pick(['#ff5a4d', '#ffd23f', '#ff9cc2']), [-11 + i * .88, 1.0 + (i % 3) * .16, -6.5]); this.g.add(he.mesh(fp));
    /* papan tanda gantung */
    const p = B(.2); for (const x of [-4.9, 4.9]) p.add(tube([[x, 0, 0], [x, 5.6, 0]], [.15, .12], 3, 12), '#7a5334').add(ball(.2, 12, 8), '#ffc933', [x, 5.7, 0]); p.add(tube([[-5, 5.35, 0], [0, 5.45, 0], [5, 5.35, 0]], [.1, .1], 8, 10), '#7a5334'); for (const x of [-3.6, -1, 1, 3.6]) p.add(tube([[x, 5.4, 0], [x, 4.95, 0]], [.02, .02], 2, 6), '#3a2a22'); this.sign = grp(p.mesh(fs)); this.sign.position.z = 31; this.g.add(this.sign);
    this.cv = document.createElement('canvas'); this.cv.width = 1024; this.cv.height = 220; this.ct = new THREE.CanvasTexture(this.cv); this.ct.colorSpace = THREE.SRGBColorSpace; const bm = new THREE.MeshToonMaterial({gradientMap: ramp, map: this.ct}); bm.onBeforeCompile = q => { q.uniforms.uBend = U.uBend; q.uniforms.uTime = U.uTime; }; bm.customProgramCacheKey = () => 'papan'; const bo = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.89, .12), bm); bo.position.y = 4.1; bo.castShadow = true; this.sign.add(bo);
  }
  set(l, r, tex) {
    this.half[0].material.map = tex(l.type); this.half[1].material.map = tex(r.type); this.half.forEach(h => h.material.needsUpdate = true); const x = this.cv.getContext('2d'), W = 1024, H = 220;
    x.fillStyle = '#a5713f'; x.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#b27d48' : '#9c6939'; x.fillRect(0, i * 44, W, 42); } const half = (x0, t, dir, bg) => { x.fillStyle = bg; x.beginPath(); x.roundRect(x0 + 14, 14, 484, 192, 24); x.fill(); x.fillStyle = '#fff'; x.beginPath(); const ax = dir < 0 ? x0 + 40 : x0 + 472, s = dir; x.moveTo(ax, 110); x.lineTo(ax - s * 78, 42); x.lineTo(ax - s * 78, 84); x.lineTo(ax - s * 138, 84); x.lineTo(ax - s * 138, 136); x.lineTo(ax - s * 78, 136); x.lineTo(ax - s * 78, 178); x.fill(); x.font = '400 78px "Lilita One", Nunito, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, x0 + 256 - dir * 74, 114, 300); };
    const bg = {tanah: '#17695e', tar: '#2f5fb3', kerikil: '#7a5a2e', pasir: '#1494b8'}; half(0, JENIS[l.type].nama, -1, bg[l.type]); half(512, JENIS[r.type].nama, 1, bg[r.type]); this.ct.needsUpdate = true;
  }
  pose(z, psi, chosen, late) { this.tree.visible = this.bd.visible = z < (late ? 1.9 : 3); this.g.position.set(0, 0, z); this.g.rotation.y = -psi; this.half.forEach((h, i) => h.visible = chosen !== (i ? 1 : -1)); this.far.forEach((h, i) => h.visible = chosen !== (i ? 1 : -1)); }
  hit() { this.shake.v = 2.2; } step(dt) { this.tree.rotation.x = -this.shake.step(0, Math.min(dt, .03)); }
}

/* ikon kuasa tambahan */
const ring = b => b.add(new THREE.TorusGeometry(.56, .035, 10, 40), '#fff6c9');
Object.assign(Tebuan.ikon, {
  magnet() { const b = B(); b.add(tube([[-.24, -.14, 0], [-.25, .08, 0], [-.15, .27, 0], [0, .33, 0], [.15, .27, 0], [.25, .08, 0], [.24, -.14, 0]], [.1, .1], 30, 14), '#e3202c'); for (const s of [1, -1]) b.add(new THREE.CylinderGeometry(.103, .103, .15, 18), '#f1f4f6', [s * .24, -.2, 0]); return ring(b); },
  saji() { const b = B(); b.add(...sajiArgs(.42, -.16)); sajiHias(b, .42, -.16); return ring(b); },
  asap() { const b = B(), p = []; for (let i = 0; i <= 44; i++) { const a = i / 44 * PI * 5.2, r = .07 + i / 44 * .31; p.push([CO(a) * r, S(a) * r, 0]); } b.add(tube(p, [.05, .045, .045, .045], 90, 9), '#2f9a4a').add(ball(.062, 12, 8), '#ff6a2f', [p[44][0], p[44][1], 0]); return ring(b); },
  teh() { const b = B(); b.add(lathe([[.0, -.34], [.19, -.34], [.2, -.3], [.24, .14], [.24, .16]], 26), '#c8793a', [0, 0, 0], [0, 0, 0], 1, '#dc9656').add(lathe([[.245, .14], [.25, .22], [.2, .3], [.08, .33], [0, .335]], 26), '#fff1d6').add(new THREE.TorusGeometry(.255, .022, 8, 28), '#e8f4f7', [0, .22, 0], [PI / 2, 0, 0]).add(tube([[.23, .1, 0], [.41, .08, 0], [.4, -.14, 0], [.215, -.18, 0]], [.035, .035], 16, 8), '#e8f4f7'); for (let i = 0; i < 7; i++) b.add(ball(.04, 8, 6), '#fffaf0', [S(i) * .14, .32, CO(i) * .14]); return ring(b); }
});
function sajiArgs(r, y) { return [lathe([[r, 0], [r * .93, r * .28], [r * .62, r * .74], [r * .2, r * 1.02], [0, r * 1.06]], 32), '#d9262e', [0, y, 0]]; }
function sajiHias(b, r, y) { const pr = [[1, 0], [.93, .28], [.62, .74], [.2, 1.02]]; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.add(tube(pr.map(([q, h]) => [S(a) * r * q * 1.02, y + r * h, CO(a) * r * q * 1.02]), [r * .1, r * .09, r * .03], 12, 6), i % 2 ? '#ffc933' : '#1c8f6a'); } for (const [q, h, c] of [[1, 0, '#1c1a22'], [.88, .4, '#ffc933'], [.62, .74, '#1c8f6a']]) b.add(new THREE.TorusGeometry(r * q, r * .045, 8, 36), c, [0, y + r * h, 0], [PI / 2, 0, 0]); b.add(ball(r * .1, 10, 8), '#1c1a22', [0, y + r * 1.1, 0]); }
const tudungSaji = () => { const b = B(); b.add(...sajiArgs(.62, 0)); sajiHias(b, .62, 0); return b.mesh(mat({side: DS}, 0, .35)); };
self.Jalan = {JENIS, TEX, GTEX, Jalur, tanahLuas, Simpang, Kambing, Motor, Buah, geo: {kedai, lampu, batu, buluh, perahu, payung, lumpur, jambatan}, tudungSaji};
}
