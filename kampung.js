/* Scenery kampung, binatang, halangan dan syiling */
{
const {depthT, U, mat: mat0, rbox, plank, ball, caps, lathe, tube, leaf, Build, grp, pick, rnd, damp, MU, tompok, fasa} = Bentuk;
const mat = (o, sway, rim) => mat0(o, sway, rim, 1), {JENIS, TEX, GTEX, Jalur, tanahLuas, Simpang, Kambing, Motor, Buah, geo: JG} = Jalan;
const LANE = 2.1, AHEAD = [88, 104, 118][MU], JAUH = [58, 84, 200][MU], S = Math.sin, CO = Math.cos;
const solid = mat({}, 0, .22), dbl = mat({side: THREE.DoubleSide}, 0, .22), plant = mat({side: THREE.DoubleSide}, 1, .28), cloth = mat({side: THREE.DoubleSide}, 2, .2);
const B = ao => new Build(ao);

/* ---------- tekstur ---------- */
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = [2, 4, 8][MU]; return t;
}
const wrapBlob = (x, w, h, px, py, rx, ry, a, fill) => { x.fillStyle = fill; for (const oy of [-h, 0, h]) { x.beginPath(); x.ellipse(px, py + oy, rx, ry, a, 0, 7); x.fill(); } };
const roadTex = canvasTex(1024, 1024, (x, w, h) => {
  const px = m => (m + 5) / 10 * w, edge = (y, k) => 3.75 + .16 * S(y / h * Math.PI * 4 + k) + .1 * S(y / h * Math.PI * 10 + k * 2);
  const shape = (off, col) => { x.fillStyle = col; x.beginPath(); for (let y = 0; y <= h; y += 8) x.lineTo(px(-edge(y, 1) + off), y); for (let y = h; y >= 0; y -= 8) x.lineTo(px(edge(y, 4) - off), y); x.fill(); };
  shape(-.16, 'rgba(94,120,40,.75)'); shape(0, '#a9512a'); shape(.16, '#c4683a'); shape(.42, '#cf7644');
  for (const c of [-2.1, 0, 2.1]) for (const [o, wd] of [[0, 1.15], [0, .8]]) {   // tiga laluan yang kerap dipijak
    x.fillStyle = o + wd > 1 ? 'rgba(226,150,98,.4)' : 'rgba(236,166,114,.45)'; x.beginPath();
    for (let y = 0; y <= h; y += 8) x.lineTo(px(c - wd / 2 + .06 * S(y / h * Math.PI * 6 + c)), y); for (let y = h; y >= 0; y -= 8) x.lineTo(px(c + wd / 2 + .06 * S(y / h * Math.PI * 6 + c + 1)), y); x.fill();
  }
  for (let i = 0; i < 130; i++) { const X = px(rnd(-3.4, 3.4)), Y = rnd(0, h), r = rnd(3, 9); wrapBlob(x, w, h, X + 2, Y + 3, r, r * .7, 0, 'rgba(110,48,22,.4)'); wrapBlob(x, w, h, X, Y, r, r * .7, 0, pick(['#dd9a6c', '#b56a42', '#e7b48c'])); }
  for (let i = 0; i < 60; i++) { const X = px(pick([-1.05, 1.05]) + rnd(-.2, .2)), Y = rnd(0, h); for (let k = 0; k < 5; k++) wrapBlob(x, w, h, X + rnd(-9, 9), Y + rnd(-9, 9), 3, rnd(7, 13), rnd(-.6, .6), pick(['#7d9a3a', '#93ad45', '#69872f'])); }
}, 1, 21);
const grassTex = canvasTex(512, 512, (x, w, h) => {
  x.fillStyle = '#7db13f'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const X = rnd(0, w), Y = rnd(0, h), r = rnd(30, 80), c = pick(['rgba(142,190,72,.35)', 'rgba(104,156,52,.35)']); for (const o of [-w, 0, w]) wrapBlob(x, w, h, X + o, Y, r, r * .7, 0, c); }
  for (let i = 0; i < 420; i++) { x.strokeStyle = pick(['#94c44f', '#669a34', '#a3cf5c']); x.lineWidth = 3; x.lineCap = 'round'; const X = rnd(8, w - 8), Y = rnd(20, h); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + rnd(-5, 5), Y - rnd(8, 16)); x.stroke(); }
}, 22, 30);

/* ---------- pokok ---------- */
function kelapa() {
  const b = B(.2), top = [.9, 6.4, 0], pts = [[0, 0, 0], [.1, 1.6, 0], [.45, 3.9, 0], top];
  b.add(tube(pts, [.3, .19, .16, .14], 22, 12), '#8d7257', [0, 0, 0], [0, 0, 0], 1, '#b59a78');
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  for (let i = 1; i < 14; i += MU ? 1 : 3) { const p = c.getPointAt(i / 14.5); b.add(new THREE.TorusGeometry(.205 - i * .0045, .022, 6, 14), '#75593f', [p.x, p.y, p.z], [Math.PI / 2, 0, 0]); }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i += MU || !r ? 1 : 2) b.add(leaf(2.9 - r * .5, .42, 1.55 - r * .75, .55, 16, .45), r ? '#8cc63f' : '#4f9a35', top, [r ? -.55 : -.12, i * Math.PI * 2 / 9 + r * .35, 0, 'YXZ'], 1, r ? '#a6d64f' : '#6bb33f');
  for (let i = 0; i < 6; i++) b.add(ball(.19, 14, 10), i % 2 ? '#d58a2b' : '#7fa53a', [top[0] + S(i * 1.05) * .28, top[1] - .2 - (i % 2) * .1, CO(i * 1.05) * .28], [0, 0, 0], [1, 1.15, 1]);
  return b.geo();
}
function pisang() {
  const b = B(.2);
  for (const [x, z, k] of [[0, 0, 1], [.75, .3, .72], [-.5, .5, .55]]) {
    b.add(tube([[x, 0, z], [x + .04, k * 1.1, z], [x, k * 2, z]], [.17 * k, .13 * k, .08 * k], 8, 12), '#9fb357', [0, 0, 0], [0, 0, 0], 1, '#c6d27a');
    for (let i = 0; i < 6; i++) b.add(leaf(1.75 * k, .33 * k, 1.25, .25, 12), i % 2 ? '#5fae3a' : '#79c243', [x, k * 1.95, z], [-.75 - (i % 3) * .14, i * 1.07 + k, 0, 'YXZ'], 1, '#93d153');
  }
  b.add(tube([[0, 1.9, 0], [.3, 1.95, .1], [.42, 1.45, .14]], [.04, .03], 8, 8), '#8aa24a');
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i += MU ? 1 : 2) { const a = i * .9; b.add(caps(.035, .13, 8), '#f4cf3a', [.42 + S(a) * .1, 1.62 - r * .15, .14 + CO(a) * .1], [CO(a) * .6, 0, -S(a) * .6]); }
  b.add(ball(.08, 12, 10), '#8e2f5c', [.43, 1.14, .14], [0, 0, 0], [1, 1.7, 1]);
  return b.geo();
}
function rendang(fruit) {                                         // pokok rendang (rambutan)
  const b = B(.2); b.add(tube([[0, 0, 0], [.06, .9, 0], [-.05, 1.9, .05]], [.27, .17, .15], 8, 12), '#7a5638');
  for (const s of [1, -1]) b.add(tube([[0, 1.3, 0], [s * .5, 1.9, .1], [s * .8, 2.4, .1]], [.1, .06], 8, 8), '#7a5638');
  for (const [x, y, z, r, c] of [[0, 3.1, 0, 1.15, '#62a83a'], [.95, 2.6, .2, .85, '#519833'], [-.95, 2.65, .1, .88, '#579f36'], [.1, 2.55, .85, .8, '#5ba337'], [0, 2.6, -.8, .85, '#4c9130'], [.45, 3.75, .1, .7, '#79bd44'], [-.5, 3.6, .25, .68, '#72b741']]) b.add(ball(r, 20, 14), c, [x, y, z], [0, 0, 0], [1, .86, 1], '#8fcf50');
  if (fruit) for (let i = 0; i < 26; i += MU ? 1 : 2) { const a = i * 2.4, y = 2.1 + (i % 7) * .27, r = 1.72 - Math.abs(y - 2.7) * .45; b.add(ball(.1, 7, 5), '#e2332c', [S(a) * r, y, CO(a) * r]); }
  return b.geo();
}
function semak() { const b = B(.3); for (const [x, z, r, c] of [[0, 0, .5, '#5ba337'], [.5, .1, .38, '#6bb33f'], [-.45, .12, .4, '#519833'], [.1, .35, .34, '#79bd44']]) b.add(ball(r, 16, 12), c, [x, r * .62, z], [0, 0, 0], [1, .85, 1], '#92d154'); for (let i = 0; i < 9; i++) b.add(ball(.055, 8, 6), pick(['#ff5a4d', '#ff8fb0', '#fff1c4']), [S(i * 2.2) * .5, .42 + (i % 3) * .12, .2 + CO(i * 2.2) * .3]); return b.geo(); }
function rumput() { const b = B(.35); for (let i = 0; i < 9; i++) b.add(leaf(rnd(.35, .62), .035, .8, .3, 5), pick(['#6fae3a', '#8cc44c', '#5d9c33']), [rnd(-.18, .18), 0, rnd(-.18, .18)], [-1.15 + rnd(-.2, .2), i * .7, 0, 'YXZ']); return b.geo(); }

/* ---------- rumah & binaan ---------- */
function rumah(wall, wall2, roof, roof2) {
  const b = B(.3), W = 4.6, D = 3.6, F = 1.25, H = 1.9;
  for (const x of [-2, 0, 2]) for (const z of [-1.5, 0, 1.5]) b.add(rbox(.2, F, .2, .04), '#6b4a30', [x, F / 2 + .1, z]).add(rbox(.42, .24, .42, .05), '#c9c2b4', [x, .12, z]);
  b.add(rbox(W + .3, .16, D + .3, .05), '#7f5836', [0, F, 0]);
  const wn = 15; for (let i = 0; i < wn; i++) for (const z of [-1, 1]) b.add(plank(W / wn + .001, H, .09), i % 2 ? wall : wall2, [-W / 2 + (i + .5) * W / wn, F + H / 2, z * D / 2]);
  const wd = 12; for (let i = 0; i < wd; i++) for (const x of [-1, 1]) b.add(plank(.09, H, D / wd + .001), i % 2 ? wall : wall2, [x * W / 2, F + H / 2, -D / 2 + (i + .5) * D / wd]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(rbox(.16, H + .05, .16, .03), '#fff3d9', [x * W / 2, F + H / 2, z * D / 2]);
  const win = (x, y, z, ry) => { const R = (dx, dz) => [x + dx * CO(ry) + dz * S(ry), z - dx * S(ry) + dz * CO(ry)]; const put = (g, c, dx, dy, dz, e = 0) => { const q = R(dx, dz); b.add(g, c, [q[0], y + dy, q[1]], [0, ry + e, 0]); };
    put(rbox(.8, 1.05, .05, .02), '#3a2a22', 0, 0, .04); for (const s of [1, -1]) { put(rbox(.09, 1.15, .1, .02), '#fff3d9', s * .43, 0, .05); put(rbox(.42, 1.05, .05, .02), '#2f8f83', s * .63, 0, .16, -s * .75); for (let k = 0; k < 5; k++) put(plank(.34, .05, .03), '#57b5a6', s * .63, -.36 + k * .18, .2, -s * .75); }
    put(rbox(.98, .09, .1, .02), '#fff3d9', 0, .56, .05); put(rbox(1, .1, .16, .02), '#fff3d9', 0, -.56, .07); for (let k = -3; k < 4; k++) put(plank(.045, .38, .045), '#fff3d9', k * .11, -.33, .08); };
  win(-1.45, F + 1.05, D / 2, 0); win(1.45, F + 1.05, D / 2, 0); for (const z of [-.9, .9]) { win(W / 2, F + 1.05, z, Math.PI / 2); win(-W / 2, F + 1.05, z, -Math.PI / 2); }
  b.add(rbox(.86, 1.55, .06, .02), '#5b3a22', [0, F + .82, D / 2 + .05]).add(rbox(.36, 1.4, .06, .02), '#2f8f83', [-.2, F + .8, D / 2 + .1]).add(rbox(.36, 1.4, .06, .02), '#2f8f83', [.2, F + .8, D / 2 + .1]);
  for (let i = 0; i < 5; i++) b.add(rbox(1.15, .12, .32, .03), '#cdb79a', [0, .16 + i * .24, D / 2 + 1.45 - i * .27]);
  for (const s of [1, -1]) b.add(tube([[s * .62, .15, D / 2 + 1.5], [s * .62, .95, D / 2 + 1.4], [s * .62, 2.05, D / 2 + .15]], [.05, .05], 10, 8), '#fff3d9');
  const ty = F + H, rh = 1.75, ov = .55, sl = Math.hypot(D / 2 + ov, rh), an = Math.atan2(rh, D / 2 + ov);
  for (const s of [1, -1]) { const n = 20; for (let i = 0; i < n; i++) b.add(plank((W + 1.2) / n + .001, i % 2 ? .1 : .13, sl + .1), i % 2 ? roof : roof2, [-(W + 1.2) / 2 + (i + .5) * (W + 1.2) / n, ty + rh / 2 + .02, s * (D / 2 + ov) / 2], [s * an, 0, 0]); }
  b.add(tube([[-W / 2 - .7, ty + rh + .1, 0], [0, ty + rh + .06, 0], [W / 2 + .7, ty + rh + .1, 0]], [.1, .09, .1], 8, 10), roof2);
  for (const s of [1, -1]) {                                       // tebar layar
    const sh = new THREE.Shape(); sh.moveTo(-D / 2 - .1, 0); sh.lineTo(D / 2 + .1, 0); sh.lineTo(0, rh - .14); const g = new THREE.ShapeGeometry(sh);
    b.add(g, '#fff3d9', [s * (W / 2 + .02), ty, 0], [0, s * Math.PI / 2, 0]);
    for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI, l = .52 + .75 * S(a) ** 2; b.add(rbox(.03, l, .05, .01), '#d98a3a', [s * (W / 2 + .05), ty + .12 + S(a) * l / 2, CO(a) * l / 2], [s * (a - Math.PI / 2), 0, 0]); }
  }
  b.add(lathe([[.2, 0], [.36, .2], [.38, .45], [.24, .66], [.27, .74]], 18), '#a85a34', [1.35, 0, D / 2 + 1]); for (const x of [-1.2, -1.75]) b.add(lathe([[.14, 0], [.2, .26], [.22, .3]], 14), '#d9683c', [x, 0, D / 2 + 1.1]).add(ball(.27, 12, 10), '#5fae3a', [x, .5, D / 2 + 1.1]).add(ball(.07, 8, 6), '#ff5a7d', [x + .12, .68, D / 2 + 1.25]).add(ball(.07, 8, 6), '#ff5a7d', [x - .14, .6, D / 2 + 1.3]);
  return b.geo();
}
function wakaf() { const b = B(.3); for (const x of [-1, 1]) for (const z of [-.8, .8]) b.add(rbox(.13, 2.1, .13, .03), '#7a5334', [x, 1.05, z]); b.add(rbox(2.4, .12, 2, .04), '#b98352', [0, .62, 0]); for (const z of [-.85, .85]) b.add(rbox(2.1, .07, .07, .02), '#8f6340', [0, 1.05, z]);
  for (let i = 0; i < 4; i++) b.add(rbox(1, .14, 1, .06), i % 2 ? '#b8892f' : '#caa043', [0, 2.18 + i * .24, 0], [0, 0, 0], [3 - i * .78, 1, 2.6 - i * .68]); b.add(ball(.13), '#8f6340', [0, 3.1, 0]); return b.geo(); }
function pagar() { const b = B(.3), L = 4; for (let i = 0; i < 9; i++) { const h = .82 + (i % 3) * .05; b.add(rbox(.13, h, .06, .025), i % 2 ? '#fdf4de' : '#f3e4c2', [0, h / 2, -L / 2 + i * .5], [rnd(-.04, .04), Math.PI / 2, 0]); } for (const y of [.3, .64]) b.add(rbox(.06, .08, L + .04, .02), '#e2cda3', [-.05, y, 0]); return b.geo(); }
function tiang() { const b = B(.2); b.add(tube([[0, 0, 0], [0, 6.2, 0]], [.13, .09], 3, 10), '#8a6a4b').add(rbox(1.5, .1, .1, .03), '#6b4e35', [0, 5.8, 0]); for (const x of [-.65, 0, .65]) b.add(caps(.045, .08, 8), '#f4f1e6', [x, 5.92, 0]);
  for (const x of [-.65, 0, .65]) { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push([x, 5.98 - .75 * 4 * t * (1 - t), -t * 28]); } b.add(tube(p, [.018, .018], 20, 5), '#3b3a3a'); } return b.geo(); }
function sawah() {
  const b = B(0), W = 11, L = 12; b.add(new THREE.PlaneGeometry(W, L, 1, 6), '#8fb7a6', [0, .03, 0], [-Math.PI / 2, 0, 0]);
  for (const s of [1, -1]) b.add(rbox(W + .5, .34, .5, .16), '#a8763f', [0, .1, s * L / 2]).add(rbox(.5, .34, L + .5, .16), '#a8763f', [s * W / 2, .1, 0]);
  const [ni, nj, nk, tb] = [[9, 9, 3, .1], [12, 12, 3, .075], [15, 16, 4, .055]][MU];
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const x = -W / 2 + .6 + i * 9.8 / (ni - 1), z = -L / 2 + .6 + j * 10.8 / (nj - 1); for (let k = 0; k < nk; k++) b.add(leaf(.78, tb, .9, .2, 3), pick(['#a5cf3c', '#c3dc4a', '#8cc03a']), [x + rnd(-.1, .1), 0, z + rnd(-.1, .1)], [-1.2, k * 1.6 + i, 0, 'YXZ'], 1, k % 2 ? '#e6d65a' : '#bfe04f'); }
  return b.geo();
}
function kolam() { const b = B(0), g = new THREE.CircleGeometry(1, 40); b.add(g, '#a9793f', [0, .02, 0], [-Math.PI / 2, 0, 0], [3.3, 4.4, 1]).add(g, '#55b7c4', [0, .04, 0], [-Math.PI / 2, 0, 0], [3, 4.1, 1]).add(g, '#7fd2d6', [-.3, .05, .3], [-Math.PI / 2, 0, 0], [2.2, 3.1, 1]).add(g, '#a5e3df', [-.6, .06, .6], [-Math.PI / 2, 0, .3], [1, 1.5, 1]);
  for (let i = 0; i < 9; i++) { const a = i * 1.3, r = 1.7 + (i % 3) * .35; b.add(new THREE.CircleGeometry(.32, 16, .3, 5.7), '#4ea544', [S(a) * r, .08, CO(a) * r * 1.35], [-Math.PI / 2, 0, a]); if (i % 3 === 0) for (let k = 0; k < 6; k++) b.add(ball(.1, 10, 8), '#ff9cc2', [S(a) * r + S(k) * .1, .19, CO(a) * r * 1.35 + CO(k) * .1], [0, 0, 0], [.6, 1.3, .6]); }
  for (let i = 0; i < 14; i++) { const a = i * .45; b.add(ball(.2, 10, 8), pick(['#b9b3a6', '#9d978b', '#cbc5b6']), [S(a) * 3.15, .05, CO(a) * 4.25], [0, a, 0], [1.2, .7, 1]); } return b.geo(); }

/* ---------- halangan ---------- */
function balak(w) { const b = B(.15); b.add(tube([[-w / 2, .36, 0], [0, .37, .02], [w / 2, .36, 0]], [.34, .33, .35], 10, 18), '#8a6345'); for (const s of [1, -1]) for (const [r, c] of [[.35, '#6e4b32'], [.29, '#e2b57e'], [.19, '#cf9a60'], [.09, '#b57c46']]) b.add(new THREE.CylinderGeometry(r, r, .03, 20), c, [s * (w / 2 + .012 * (4 - r * 8)), .36, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < w * 3; i++) b.add(new THREE.TorusGeometry(.338, .018, 6, 18), '#6e4b32', [-w / 2 + (i + .5) / 3, .365, 0], [0, Math.PI / 2, 0]); for (const x of [-w * .28, w * .3]) b.add(ball(.13, 12, 8), '#7fb83f', [x, .66, .06], [0, 0, 0], [1.9, .5, 1.2]).add(tube([[x + .3, .6, 0], [x + .34, .8, .02]], [.02, .02], 3, 6), '#fff1dc').add(ball(.085, 12, 8), '#e8402f', [x + .34, .82, .02], [0, 0, 0], [1, .65, 1]); return b.geo(); }
function ampaian() {
  const b = B(.1); for (const s of [1, -1]) b.add(tube([[s * 3.9, 0, 0], [s * 3.85, 1.4, 0], [s * 3.9, 2.75, 0]], [.09, .075, .07], 8, 10), '#b7a248').add(new THREE.TorusGeometry(.085, .015, 6, 12), '#8f7c2f', [s * 3.86, .9, 0], [Math.PI / 2, 0, 0]).add(new THREE.TorusGeometry(.085, .015, 6, 12), '#8f7c2f', [s * 3.87, 1.8, 0], [Math.PI / 2, 0, 0]);
  b.add(tube([[-3.9, 2.55, 0], [0, 2.38, 0], [3.9, 2.55, 0]], [.018, .018], 16, 6), '#f7f2e2'); return b.geo();
}
function kainJemur() {
  const b = B(0); const sheet = (x, w, h, c, c2, n = 7) => { for (let i = 0; i < n; i++) b.add(new THREE.PlaneGeometry(w / n + .002, h, 1, 10), i % 2 ? c2 : c, [x - w / 2 + (i + .5) * w / n, 2.4 - h / 2, 0]); for (const s of [1, -1]) b.add(rbox(.05, .13, .06, .015), '#f2a71b', [x + s * w * .4, 2.42, 0]); };
  sheet(-2.85, 1.35, 1.06, '#e8402f', '#ffb84d'); sheet(-1.35, 1.2, 1, '#1f8fd6', '#fff6e0'); sheet(.05, 1.3, 1.06, '#8a4fc9', '#f7c1dd', 9); sheet(2.9, 1.35, 1.04, '#12a38b', '#ffe08a');
  const sh = new THREE.Shape(); sh.moveTo(-.33, 0); sh.lineTo(-.72, -.24); sh.lineTo(-.58, -.48); sh.lineTo(-.36, -.36); sh.lineTo(-.36, -1.02); sh.lineTo(.36, -1.02); sh.lineTo(.36, -.36); sh.lineTo(.58, -.48); sh.lineTo(.72, -.24); sh.lineTo(.33, 0); sh.quadraticCurveTo(0, -.17, -.33, 0); b.add(new THREE.ShapeGeometry(sh), '#fff8ea', [1.5, 2.42, 0]).add(new THREE.PlaneGeometry(.72, .14), '#e8402f', [1.5, 1.78, .004]); return b.geo();
}
function kereta() {                                                // kereta sorong jerami
  const b = B(.2); b.add(rbox(1.6, .14, 1.7, .04), '#a86d3c', [0, .62, 0]); for (const s of [1, -1]) { for (let i = 0; i < 3; i++) b.add(rbox(.07, .13, 1.7, .025), i % 2 ? '#c98a50' : '#b97a44', [s * .8, .78 + i * .16, 0]); b.add(new THREE.TorusGeometry(.42, .06, 10, 28), '#5d3b22', [s * .92, .46, 0], [0, Math.PI / 2, 0]).add(ball(.1, 12, 8), '#e0a53a', [s * .95, .46, 0]); for (let i = 0; i < 4; i++) b.add(rbox(.05, .8, .06, .02), '#8a5a34', [s * .92, .46, 0], [i * Math.PI / 4, 0, 0]); b.add(tube([[s * .45, .62, -.8], [s * .42, .72, -1.7]], [.045, .04], 4, 8), '#8a5a34'); }
  for (const [x, y, z, r] of [[0, 1.2, 0, .82], [.35, 1.05, .45, .5], [-.38, 1.05, .4, .52], [0, 1.65, .05, .52], [.3, 1.05, -.5, .5], [-.3, 1.1, -.45, .5]]) b.add(ball(r, 20, 14), '#e0b040', [x, y, z], [0, 0, 0], [1, .8, 1], '#f8d86a');
  for (let i = 0; i < 70; i++) { const a = i * 2.4, t = (i % 10) / 10; b.add(leaf(.38, .022, .6, .1, 3), i % 2 ? '#fff0a0' : '#c9922c', [S(a) * .78 * (1 - t * .55), .95 + t * .95, CO(a) * .8 * (1 - t * .55)], [rnd(-1.2, .6), a + rnd(-.8, .8), 0, 'YXZ']); } return b.geo();
}
function guni() { const b = B(.25), sack = (x, y, z, r, c = '#dcc08c') => { b.add(ball(.42, 20, 14), c, [x, y, z], [0, r, 0], [1.05, .72, .85], '#f0dcae').add(tube([[0, 0, 0], [.03, .16, 0]], [.09, .13], 4, 10), c, [x + S(r) * .02, y + .24, z]).add(new THREE.TorusGeometry(.1, .022, 6, 14), '#d94835', [x, y + .3, z], [Math.PI / 2, 0, 0]); }; sack(-.42, .3, .2, .2); sack(.44, .3, .22, -.2); sack(0, .3, -.35, .1); sack(-.4, .32, -.55, .5); sack(.42, .32, -.5, .9); sack(-.2, .82, 0, .5); sack(.26, .82, -.12, -.3); sack(0, 1.3, -.05, .2); return b.geo(); }

/* ---------- binatang ---------- */
const HW = {putih: ['#fffaf0', '#f3e3c8'], merah: ['#c4552a', '#8f3518'], hitam: ['#3d3a45', '#25232c'], kuning: ['#ffd84a', '#ffc21f']};
class Ayam {
  constructor(kind = 'merah', s = 1) {
    const [c, c2] = HW[kind], b = B(0), chick = kind === 'kuning'; this.g = grp(); this.b = grp(); this.g.add(this.b); this.g.scale.setScalar(s); this.t = rnd(0, 9); this.b.position.y = .3;
    b.add(ball(.23, 22, 16), c, [0, .1, 0], [-.25, 0, 0], [.85, .88, 1.15]).add(tube([[0, .13, .12], [0, .3, .22], [0, .42, .24]], [.16, .1, .085], 8, 14), c);
    if (!chick) for (let i = 0; i < 7; i++) b.add(tube([[0, .14, -.16], [(i - 3) * .03, .36, -.3], [(i - 3) * .055, .4 - Math.abs(i - 3) * .04, -.44], [(i - 3) * .07, .26 - Math.abs(i - 3) * .03, -.54]], [.05, .045, .03, .006], 10, 7), i % 2 ? c2 : kind === 'merah' ? '#1f5a4c' : c); else b.add(ball(.07), c2, [0, .17, -.25]);
    this.b.add(b.mesh(solid)); this.h = grp(); this.h.position.set(0, .42, .24); this.b.add(this.h);
    const h = B(0).add(ball(.105, 18, 14), c, [0, .03, .01]).add(new THREE.ConeGeometry(.038, .11, 10), '#f2a71b', [0, .015, .14], [Math.PI / 2, 0, 0]); for (const s2 of [1, -1]) h.add(ball(.021, 10, 8), '#120b08', [s2 * .082, .055, .055]).add(ball(.008, 6, 6), '#ffffff', [s2 * .098, .063, .064]);
    if (!chick) h.add(ball(.034), '#e2332c', [0, .14, .055]).add(ball(.042), '#e2332c', [0, .15, .005]).add(ball(.034), '#e2332c', [0, .135, -.045]).add(ball(.03), '#e2332c', [0, -.05, .105], [0, 0, 0], [.6, 1.3, .7]); this.h.add(h.mesh(solid));
    this.w = [1, -1].map(q => { const w = grp(B(0).add(ball(.15, 16, 12), c2, [0, -.07, -.04], [0, 0, 0], [.32, .75, 1.15]).mesh(solid)); w.position.set(q * .19, .19, .02); this.b.add(w); return w; });
    this.l = [1, -1].map(q => { const l = grp(B(0).add(tube([[0, 0, 0], [0, -.13, -.02], [0, -.27, 0]], [.026, .017], 5, 7), '#f2a71b').add(tube([[-.05, -.275, .07], [0, -.27, 0], [.05, -.275, .07]], [.012, .015, .012], 6, 6), '#f2a71b').mesh(solid)); l.position.set(q * .08, .28, 0); this.g.add(l); return l; });
    this.flee = 0; this.r = .3;
  }
  tick(dt, z) {                                                     // mematuk; lari bila pemain datang dekat jalan
    this.t += dt; const near = Math.abs(this.x) < 5.6 && z > -15 && z < 3; this.flee = damp(this.flee, near ? 1 : 0, 6, dt); const f = this.flee, t = this.t, c = (t * .5 + this.r * 7) % 3, peck = c < 1.3 ? Math.max(0, S(c / 1.3 * Math.PI)) * (.75 + .25 * CO(t * 16)) : 0;
    if (f > .05) { this.x += this.sd * f * 4.2 * dt; this.g.position.x = this.x; }
    this.g.rotation.y += ((this.sd > 0 ? Math.PI / 2 : -Math.PI / 2) * f + this.ry * (1 - f) + (1 - f) * .35 * S(t * .4) - this.g.rotation.y) * Math.min(1, dt * 9);
    this.b.rotation.x = peck * .75 * (1 - f); this.h.rotation.x = peck * .5 * (1 - f); this.h.position.z = .24 + f * .03 * S(t * 26); this.b.position.y = .3 + f * Math.abs(S(t * 13)) * .12;
    this.w.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * f * (1 + .8 * S(t * 34))); this.l.forEach((l, i) => l.rotation.x = f * S(t * 26 + i * Math.PI));
  }
}
class Itik {
  constructor(kind = 0) {
    const c = kind ? '#c9965c' : '#fffdf4', c2 = kind ? '#8d6236' : '#ece6d3'; this.g = grp(); this.b = grp(); this.g.add(this.b); this.t = rnd(0, 9); this.b.position.y = .2;
    this.b.add(B(0).add(ball(.24, 24, 16), c, [0, .14, 0], [-.1, 0, 0], [.88, .74, 1.38]).add(new THREE.ConeGeometry(.12, .24, 14), c, [0, .24, -.35], [-1.1, 0, 0], [1, 1, .6]).add(ball(.17, 16, 12), c2, [.15, .18, -.05], [0, 0, 0], [.35, .7, 1.3]).add(ball(.17, 16, 12), c2, [-.15, .18, -.05], [0, 0, 0], [.35, .7, 1.3]).mesh(solid));
    this.h = grp(); this.h.position.set(0, .2, .24); this.b.add(this.h); const h = B(0).add(tube([[0, -.03, -.03], [0, .14, .06], [0, .3, .02], [0, .4, .05]], [.13, .085, .07, .085], 14, 14), c).add(ball(.115, 20, 14), kind ? '#2f7d5c' : c, [0, .42, .06], [0, 0, 0], [.95, .95, 1.08]).add(ball(.07, 16, 10), '#f58a1f', [0, .39, .2], [.1, 0, 0], [1.05, .38, 1.5]); if (kind) h.add(new THREE.TorusGeometry(.072, .018, 8, 18), '#ffffff', [0, .31, .03], [Math.PI / 2, 0, 0]); for (const s of [1, -1]) h.add(ball(.021, 10, 8), '#120b08', [s * .09, .455, .12]).add(ball(.008, 6, 6), '#fff', [s * .104, .463, .13]); this.h.add(h.mesh(solid));
    this.l = [1, -1].map(q => { const l = grp(B(0).add(tube([[0, 0, 0], [0, -.16, 0]], [.026, .022], 3, 7), '#f58a1f').add(ball(.07, 12, 8), '#f58a1f', [0, -.17, .045], [0, 0, 0], [.95, .22, 1.3]).mesh(solid)); l.position.set(q * .1, .19, 0); this.g.add(l); return l; });
  }
  tick(dt) { this.t += dt; const t = this.t; if (this.swim) { this.b.position.y = .0 + .02 * S(t * 2); this.b.rotation.z = 0; this.a += dt * .3; this.g.position.set(this.cx + S(this.a) * 1.5, .02, this.cz + CO(this.a) * 2.2); this.g.rotation.y = this.a + Math.PI / 2; this.l.forEach(l => l.visible = false); }
    else { this.l.forEach((l, i) => { l.visible = true; l.rotation.x = S(t * 7 + i * Math.PI) * .6; }); this.b.position.y = .2; this.b.rotation.z = S(t * 7) * .13; this.g.rotation.y = this.ry; this.g.position.z += dt * .55 * CO(this.ry); this.g.position.x += dt * .55 * S(this.ry); }
    this.h.rotation.x = .1 * S(t * 7) + (this.swim ? .55 * Math.max(0, S(t * .7)) ** 4 : 0); this.h.rotation.y = .3 * S(t * .8); }
}
class Lembu {
  constructor(kind = 0) {
    const [c, c2, m] = kind ? ['#f6efe2', '#e6d8c1', '#e9b7a4'] : ['#b06a35', '#96551f', '#f2dcc0']; this.g = grp(); this.t = rnd(0, 9); const b = B(0);
    b.add(ball(.5, 28, 20), c, [0, 1.02, -.1], [0, 0, 0], [.86, .82, 1.5]).add(ball(.42, 24, 16), c, [0, 1.06, .42], [0, 0, 0], [.88, .98, .95]).add(ball(.24, 18, 14), c2, [0, 1.46, .36], [-.2, 0, 0], [.72, .85, 1]).add(ball(.4, 22, 16), c, [0, 1.06, -.58], [0, 0, 0], [.95, .92, .85]).add(ball(.36, 20, 14), m, [0, .8, -.08], [0, 0, 0], [.75, .7, 1.7]);
    if (kind) for (const [x, y, z, r] of [[.37, 1.15, -.15, .26], [-.36, 1.1, -.5, .27], [-.34, 1.2, .3, .2], [.2, 1.36, -.55, .22]]) b.add(ball(r, 16, 12), '#4a3a36', [x, y, z], [0, 0, 0], [.45, .9, 1.1]);
    this.g.add(b.mesh(solid)); this.l = [[.24, .5], [-.24, .5], [.24, -.62], [-.24, -.62]].map(([x, z]) => { const l = grp(B(0).add(tube([[0, .05, 0], [0, -.32, .01], [0, -.42, 0], [0, -.7, 0]], [.15, .1, .08, .078], 10, 12), c).add(tube([[0, -.5, 0], [0, -.72, 0]], [.083, .085], 3, 12), '#fff3e0').add(lathe([[.1, 0], [.098, .1], [.07, .12]], 14), '#3b2b24', [0, -.82, .01]).mesh(solid)); l.position.set(x, .82, z); this.g.add(l); return l; });
    this.h = grp(); this.h.position.set(0, 1.22, .72); this.g.add(this.h); const h = B(0).add(tube([[0, -.12, -.12], [0, .02, .16], [0, .12, .32]], [.27, .2, .17], 8, 16), c).add(ball(.215, 22, 16), c, [0, .16, .38], [.25, 0, 0], [.92, .95, 1.1]).add(ball(.165, 20, 14), m, [0, .03, .58], [.25, 0, 0], [1, .82, .95]);
    for (const s of [1, -1]) h.add(ball(.026, 10, 8), '#5b3428', [s * .06, .07, .725]).add(ball(.05, 14, 12), '#ffffff', [s * .165, .23, .5], [0, s * .8, 0], [.8, 1.1, .5]).add(ball(.034, 12, 10), '#1c100b', [s * .176, .232, .518], [0, s * .8, 0], [.85, 1.1, .6]).add(ball(.011, 8, 6), '#fff', [s * .176, .25, .537]).add(ball(.12, 16, 12), c2, [s * .29, .24, .3], [0, 0, -s * .35], [1.35, .55, .45]).add(tube([[s * .1, .33, .32], [s * .2, .45, .32], [s * .19, .58, .36]], [.045, .035, .006], 10, 10), '#efe0c2');
    h.add(ball(.07, 12, 8), c2, [0, .35, .38], [0, 0, 0], [1.3, .7, 1]).add(new THREE.TorusGeometry(.2, .022, 8, 24), '#d94835', [0, -.02, .14], [.5, 0, 0], [1.05, 1.1, 1]).add(ball(.06, 14, 10), '#ffd23f', [0, -.25, .26]); this.h.add(h.mesh(solid));
    this.tl = grp(B(0).add(tube([[0, 0, 0], [0, -.2, -.13], [0, -.68, -.12]], [.04, .024, .02], 10, 8), c).add(ball(.07, 12, 8), '#3b2b24', [0, -.74, -.12], [0, 0, 0], [.8, 1.6, .8]).mesh(solid)); this.tl.position.set(0, 1.26, -.9); this.g.add(this.tl);
  }
  tick(dt) { this.t += dt; const t = this.t, e = this.graze ? .5 + .5 * S(t * .35) : 0, k = Math.min(1, Math.max(0, e * 1.8 - .4)); this.h.rotation.x = k * 1.12 + .05 * S(t * 1.7) + k * .06 * S(t * 7); this.h.rotation.y = .3 * S(t * .5) * (1 - k) + (this.look || 0); this.tl.rotation.z = .5 * S(t * 2.3); this.tl.rotation.x = .1; }
}

/* babi hutan: gempal, bulu tengkuk tegak, taring, lari mencongklang */
class Babi {
  constructor() {
    const c = '#5a4338', c2 = '#3d2c26', m = '#8a6a58'; this.g = grp(); this.b = grp(); this.g.add(this.b); this.b.position.y = .55; this.t = rnd(0, 9);
    const b = B(0).add(ball(.42, 28, 20), c, [0, .1, .16], [0, 0, 0], [.86, .98, 1.12]).add(ball(.36, 26, 18), c, [0, .05, -.34], [0, 0, 0], [.88, .92, 1.2]).add(ball(.3, 20, 14), m, [0, -.1, -.06], [0, 0, 0], [.8, .7, 1.7]);
    for (let i = 0; i < 13; i++) { const t = i / 12, z = .5 - t * 1.05, y = .46 + .1 * S(t * 2.6) - t * .16; b.add(tube([[0, y - .08, z], [0, y + .1 - t * .05, z - .05], [0, y + .17 - t * .09, z - .15]], [.055, .036, .003], 8, 7), i % 2 ? c2 : '#2c1f1b'); }
    this.b.add(b.mesh(solid)); this.h = grp(); this.h.position.set(0, .12, .5); this.b.add(this.h);
    const h = B(0).add(ball(.31, 26, 18), c, [0, .02, .06], [0, 0, 0], [.92, .95, 1.05]).add(tube([[0, 0, .15], [0, -.05, .36], [0, -.08, .52]], [.25, .165, .135], 12, 18), c, [0, 0, 0], [0, 0, 0], 1, m).add(ball(.137, 22, 14), '#d08a7c', [0, -.08, .525], [0, 0, 0], [1.08, .9, .42]);
    for (const s of [1, -1]) h.add(ball(.032, 12, 10), '#5a2a26', [s * .05, -.075, .578], [0, 0, 0], [.75, 1.1, .4]).add(tube([[s * .115, -.14, .38], [s * .195, -.12, .44], [s * .205, .0, .47], [s * .18, .07, .46]], [.032, .03, .02, .003], 14, 9), '#fff6df').add(ball(.062, 18, 14), '#ffffff', [s * .15, .13, .27], [0, s * .5, 0], [.85, 1, .6]).add(ball(.036, 14, 10), '#1c0f0b', [s * .152, .125, .305], [0, s * .5, 0], [.9, 1.05, .5]).add(ball(.011, 8, 6), '#ffffff', [s * .158, .145, .324]).add(tube([[s * .06, .165, .335], [s * .15, .215, .3], [s * .225, .235, .2]], [.018, .032, .012], 10, 8), c2).add(tube([[s * .15, .22, .02], [s * .23, .38, .01], [s * .27, .5, -.03]], [.085, .075, .006], 10, 12), c2, [0, 0, 0], [0, 0, 0], [1, 1, .7]).add(ball(.05, 12, 8), '#b9786c', [s * .225, .36, .045], [0, 0, -s * .3], [.7, 1.5, .3]);
    this.h.add(h.mesh(solid)); this.l = [[.2, .3], [-.2, .3], [.19, -.52], [-.19, -.52]].map(([x, z]) => { const l = grp(B(0).add(tube([[0, .06, 0], [0, -.14, .01], [0, -.36, 0]], [.125, .085, .06], 8, 12), c).add(lathe([[.072, 0], [.07, .07], [.05, .09]], 12), '#1f1613', [0, -.45, .005]).mesh(solid)); l.position.set(x, .45, z); this.g.add(l); return l; });
    this.tl = grp(B(0).add(tube([[0, 0, 0], [.03, .1, -.08], [-.02, .17, -.13], [.02, .25, -.12]], [.024, .018, .02], 10, 7), c2).mesh(solid)); this.tl.position.set(0, .22, -.74); this.b.add(this.tl);
  }
  tick(dt) { this.t += dt * 15; const t = this.t; this.l.forEach((l, i) => l.rotation.x = 1.05 * S(t + (i > 1 ? 2.2 : 0) + (i % 2) * .45)); this.b.position.y = .55 + .09 * S(t + .6); this.b.rotation.x = .13 * S(t + 1.9); this.h.rotation.x = -.12 * S(t + 1.3) + .08; this.tl.rotation.x = .3 * S(t * 1.3); }
}

/* pakcik kayuh beca, datang dari depan; +z = arah ke pemain */
class Beca {
  constructor() {
    this.g = grp(); this.t = rnd(0, 9); const X = [Math.PI / 2, 0, 0], skin = '#b9744a', steel = '#d8dde0', red = '#d9262e', teal = '#17967f', b = B(0);
    /* tempat duduk penumpang di depan, bumbung lipat, bunga */
    b.add(rbox(1.06, .1, .74, .04), '#8a5730', [0, .5, .5]).add(rbox(1.02, .16, .62, .07), '#f0a51e', [0, .62, .48]).add(rbox(1.06, .62, .15, .07), red, [0, .9, .16], [-.18, 0, 0]).add(rbox(.86, .42, .1, .05), '#f0a51e', [0, .92, .235], [-.18, 0, 0]);
    for (const s of [1, -1]) { b.add(rbox(.1, .4, .74, .045), red, [s * .54, .72, .48]).add(tube([[s * .55, .93, .86], [s * .55, .98, .5], [s * .55, 1.05, .12]], [.035, .035], 10, 8), steel).add(rbox(.24, .07, .72, .035), teal, [s * .74, .86, .46]).add(tube([[s * .74, .5, .1], [s * .74, .83, .2]], [.02, .02], 3, 6), steel); for (let i = 0; i < 5; i++) b.add(ball(.05, 10, 8), i % 2 ? '#fff3dd' : '#ffd23f', [s * .6, .7, .2 + i * .14], [0, 0, 0], [.4, 1, 1]); }
    for (let i = 0; i < 4; i++) b.add(tube([[-.58, .98 + i * .1, .06 - i * .07], [0, 1.16 + i * .105, .03 - i * .07], [.58, .98 + i * .1, .06 - i * .07]], [.045, .055, .045], 16, 8), i % 2 ? '#fff3dd' : teal);
    b.add(rbox(1.14, .2, .06, .028), teal, [0, .5, .9]).add(rbox(1.0, .06, .3, .025), '#8a5730', [0, .33, 1.02]); for (let i = 0; i < 7; i++) { const x = (i - 3) * .165; for (let k = 0; k < 5; k++) b.add(ball(.042, 9, 7), i % 2 ? '#ffd23f' : '#ff4f6d', [x + S(k * 1.257) * .045, .52 + CO(k * 1.257) * .045, .945], [0, 0, 0], [1, 1, .5]); b.add(ball(.028, 8, 6), '#fff6d8', [x, .52, .97]); }
    for (const s of [1, -1]) b.add(ball(.085, 16, 12), '#fff3b0', [s * .5, .68, .92], [0, 0, 0], [1, 1, .7]).add(new THREE.TorusGeometry(.085, .02, 8, 20), steel, [s * .5, .68, .94]); b.add(ball(.19, 14, 10), '#c9b23a', [-.2, .84, .5]).add(ball(.17, 14, 10), '#b7a233', [.18, .82, .56]); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 - i / 13, r = Math.sqrt(Math.max(0, 1 - y * y)), q = i % 2 ? [-.2, .84, .5, .19] : [.18, .82, .56, .17]; b.add(new THREE.ConeGeometry(.03, .07, 6), '#8f8427', [q[0] + CO(a) * r * q[3], q[1] + y * q[3], q[2] + S(a) * r * q[3]], [S(a) * r * 1.5, 0, -CO(a) * r * 1.5]); }
    /* rangka basikal */
    b.add(tube([[0, .48, .1], [0, .4, -.3], [0, .42, -.62], [0, .42, -1.05]], [.045, .04, .04, .035], 16, 10), red).add(tube([[0, .42, -.62], [0, .98, -.8]], [.038, .03], 4, 10), red).add(rbox(.24, .07, .32, .035), '#2b2320', [0, 1.0, -.8]).add(tube([[-.46, 1.12, -.12], [-.3, 1.2, -.1], [0, 1.14, .04], [.3, 1.2, -.1], [.46, 1.12, -.12]], [.026, .024, .026], 20, 8), steel).add(ball(.05, 12, 8), '#ffd23f', [.24, 1.25, -.07]);
    this.g.add(b.mesh(dbl)); const wheel = (r, x, y, z) => { const w = B(0).add(new THREE.TorusGeometry(r, .042, 10, 32), '#2b2623', [0, 0, 0], [0, Math.PI / 2, 0]).add(new THREE.TorusGeometry(r - .045, .016, 8, 30), steel, [0, 0, 0], [0, Math.PI / 2, 0]).add(ball(.05, 12, 8), red, [0, 0, 0], [1.4, 1, 1]); for (let i = 0; i < 8; i++) w.add(rbox(.012, r * 1.9, .012, .004), steel, [0, 0, 0], [i * Math.PI / 8, 0, 0]); const g = grp(w.mesh(solid)); g.position.set(x, y, z); this.g.add(g); return g; };
    this.wh = [wheel(.4, .66, .42, .42), wheel(.4, -.66, .42, .42), wheel(.4, 0, .42, -1.05)];
    /* pakcik: baju pagoda, kain pelikat, misai putih, topi */
    this.u = grp(); this.u.position.set(0, 1.04, -.78); this.g.add(this.u); const p = B(0).add(lathe([[.2, -.04], [.235, .08], [.22, .24], [.2, .36], [.13, .46], [.07, .5]], 26), '#fffaf0', [0, 0, 0], [.22, 0, 0], [1, 1, .85]).add(ball(.2, 20, 14), '#fffaf0', [0, .1, .1], [0, 0, 0], [.95, .8, .7]);
    for (const s of [1, -1]) p.add(tube([[s * .2, .4, .1], [s * .33, .24, .2], [s * .35, .14, .46], [s * .36, .13, .64]], [.075, .062, .05, .045], 16, 10), skin).add(ball(.08, 14, 10), '#fffaf0', [s * .2, .4, .1]).add(ball(.062, 14, 10), skin, [s * .37, .13, .67]); for (let i = 0; i < 3; i++) p.add(ball(.012, 6, 5), '#c9b99a', [0, .34 - i * .09, .25 - i * .005]);
    this.u.add(p.mesh(dbl)); this.h = grp(); this.h.position.set(0, .7, .16); this.u.add(this.h); const h = B(0).add(ball(.235, 28, 20), skin, [0, 0, 0], [0, 0, 0], [1, .98, .98]).add(ball(.1, 16, 12), skin, [.1, -.09, .12]).add(ball(.1, 16, 12), skin, [-.1, -.09, .12]).add(ball(.05, 16, 12), '#a8623c', [0, -.02, .25], [0, 0, 0], [1.2, .95, .9]).add(caps(.07, .12, 12), skin, [0, -.24, -.03]);
    for (const s of [1, -1]) h.add(ball(.06, 14, 10), skin, [s * .235, -.02, 0], [0, 0, 0], [.5, 1.15, .85]).add(ball(.05, 14, 12), '#ffffff', [s * .09, .055, .2], [0, s * .3, 0], [.9, 1, .5]).add(ball(.027, 12, 10), '#2a140c', [s * .086, .05, .226], [0, 0, 0], [1, 1.1, .5]).add(ball(.009, 6, 5), '#fff', [s * .08, .062, .24]).add(tube([[s * .035, .125, .225], [s * .095, .15, .21], [s * .155, .115, .175]], [.014, .02, .008], 8, 8), '#f1efe8').add(tube([[0, -.075, .262], [s * .06, -.085, .262], [s * .125, -.085, .225], [s * .165, -.05, .2]], [.028, .036, .026, .004], 12, 9), '#f7f5ee').add(ball(.075, 12, 8), '#efece2', [s * .2, .03, -.08], [0, 0, 0], [.6, 1.1, 1]);
    h.add(tube([[-.05, -.125, .235], [0, -.145, .245], [.05, -.125, .235]], [.008, .013, .008], 8, 6), '#6b1f1c').add(lathe([[.43, -.02], [.4, .01], [.27, .03], [.245, .06], [.235, .15], [.17, .22], [0, .235]], 34), '#dcb566', [0, .115, -.01], [-.1, 0, 0]).add(new THREE.TorusGeometry(.248, .022, 8, 32), red, [0, .175, -.015], [Math.PI / 2 - .1, 0, 0]).add(ball(.24, 20, 12), '#efece2', [0, .0, -.05], [0, 0, 0], [1, .9, .92]); this.h.add(h.mesh(dbl));
    this.lg = [1, -1].map(s => { const a = grp(B(0).add(tube([[0, .02, 0], [0, -.2, 0], [0, -.38, 0]], [.115, .1, .078], 8, 14), s > 0 ? '#3a6ea5' : '#3a6ea5').add(new THREE.TorusGeometry(.098, .012, 6, 20), '#f3e3c0', [0, -.22, 0], X).add(new THREE.TorusGeometry(.106, .012, 6, 20), red, [0, -.12, 0], X).mesh(dbl)), k = grp(B(0).add(tube([[0, 0, 0], [0, -.2, 0], [0, -.36, 0]], [.066, .055, .045], 8, 12), skin).add(rbox(.1, .05, .22, .024), '#2f6fc4', [0, -.4, .05]).mesh(dbl)); k.position.y = -.38; a.add(k); a.position.set(s * .13, 1.02, -.74); this.g.add(a); return {a, k, s}; });
    this.v = 0;
  }
  tick(dt) {
    this.t += dt * (.8 + this.v); const t = this.t, w = this.v / .42; this.wh.forEach(o => o.rotation.x += w * dt); this.cr = (this.cr || 0) + dt * (this.v ? 6.5 : 0);
    for (const L of this.lg) { const a = this.cr + (L.s > 0 ? 0 : Math.PI), ty = .5 + .14 * S(a) - 1.02, tz = -.36 + .14 * CO(a) + .74, D = Math.min(.755, Math.hypot(ty, tz)), q = Math.acos(Math.min(1, D / .76)); L.a.rotation.x = Math.atan2(-tz, -ty) - q; L.k.rotation.x = 2 * q; }
    this.u.rotation.z = .07 * S(this.cr); this.u.position.y = 1.04 + .015 * S(this.cr * 2); this.h.rotation.z = -.09 * S(this.cr); this.h.rotation.y = .16 * S(t * .3); this.g.rotation.z = .02 * S(this.cr * 1.0);
  }
}

/* ---------- dunia ---------- */
let CV = 0;                                                         // id cabang: 0 = semua pemain nampak
class Pool {
  constructor(geo, m, n, shadow = true) {
    this.m = new THREE.InstancedMesh(geo, m, n); this.v = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); geo.setAttribute('aVid', this.v); this.m.customDepthMaterial = depthT; this.m.frustumCulled = false; this.m.castShadow = shadow; this.m.receiveShadow = m !== plant && m !== cloth; this.n = n; this.a = []; this.k = this.kb = 0; const p = this; Object.defineProperty(this.m, 'count', {get: () => fasa.bayang ? p.kb : p.k, set: v => { p.k = p.kb = v; }});
  }
  put(x, d, ry = 0, s = 1, y = 0) { M.compose(P.set(x, y, -d), Q.setFromEuler(E.set(0, ry, 0)), typeof s === 'number' ? V.setScalar(s) : V.set(...s)); const o = {p: this, m: M.clone(), x, d, ry, s, y, v: CV}; this.a.push(o); this.dirty = true; return o; }
  /* hantar hanya yang berada dekat pemain */
  pack(lo, hi, vids, D = 0, nampak = lo) {
    hi = Math.min(hi, D + (this.had || 999)); this.a = this.a.filter(o => o.d > lo && (!o.v || vids.has(o.v))); let k = 0; const a = this.a, isi = o => { this.m.setMatrixAt(k, o.m); this.v.setX(k++, o.v); }, dekat = o => o.d > D - 16 && o.d < D + 34;
    for (const o of a) if (k < this.n && o.d <= hi && dekat(o)) isi(o); this.kb = k; for (const o of a) if (k < this.n && o.d <= hi && o.d > nampak && !dekat(o)) isi(o); this.k = k; this.m.instanceMatrix.needsUpdate = this.v.needsUpdate = true; this.dirty = false; }
}
const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3();
class Dunia {
  constructor(scene) {
    this.scene = scene; this.w = grp(); scene.add(this.w); this.dist = 0; this.fl = []; this.obs = []; this.coins = [];
    this.tex = t => TEX[t] || roadTex; this.gtex = t => GTEX[t] || grassTex; this.grass = tanahLuas(grassTex); scene.add(this.grass);
    this.road = [0, 1].map(() => { const j = new Jalur(10, 210, 0, 0, {map: roadTex, transparent: true, depthWrite: false}); j.o.renderOrder = 1; scene.add(j.o); return j; });
    const lt = canvasTex(1024, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#f7ead0'); g.addColorStop(.012, '#ffffff'); g.addColorStop(.022, '#9fe3df'); g.addColorStop(.09, '#4cc3cf'); g.addColorStop(.4, '#2a9fc4'); g.addColorStop(1, '#1d82b4'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2.5; x.lineCap = 'round'; for (let i = 0; i < 150; i++) { const X = rnd(30, w), Y = rnd(8, h - 8), k = rnd(6, 20); x.beginPath(); x.moveTo(X, Y - k); x.quadraticCurveTo(X + 5, Y, X, Y + k); x.stroke(); } });
    this.seaT = lt; this.sea = [0, 1].map(() => { const j = new Jalur(95, 210, 0, .035, {map: lt, side: THREE.DoubleSide}, 'laut'); scene.add(j.o); return j; }); this.sim = new Simpang(); scene.add(this.sim.g);
    this.base = {type: 'tanah', vid: 0, sea: 0}; this.vars = [this.base]; this.J = null; this.vn = 0; this.lv = 1; this.tJ = 36;
    const q = (g, m, n, sh) => { const p = new Pool(g, m, n, sh); this.w.add(p.m); return p; };
    this.p = {kelapa: q(kelapa(), plant, 44), pisang: q(pisang(), plant, 34), rambutan: q(rendang(1), plant, 26), pokok: q(rendang(0), plant, 44), semak: q(semak(), plant, 60), rumput: q(rumput(), plant, 240, false),
      r0: q(rumah('#e8b06a', '#dda25a', '#b5482f', '#c9583a'), dbl, 9), r1: q(rumah('#8fd0c0', '#7fc4b3', '#8d5a3a', '#9c6845'), dbl, 9), r2: q(rumah('#f3d98b', '#eacb74', '#4d7f94', '#5b91a7'), dbl, 9), wakaf: q(wakaf(), solid, 5), pagar: q(pagar(), solid, 60), tiang: q(tiang(), solid, 8), sawah: q(sawah(), mat({side: THREE.DoubleSide}, 0, .15), 20, false), kolam: q(kolam(), solid, 6, false),
      balak: q(balak(7.2), solid, 10), balakS: q(balak(1.9), solid, 16), ampaian: q(ampaian(), solid, 10), kain: q(kainJemur(), cloth, 10), kereta: q(kereta(), dbl, 12), guni: q(guni(), solid, 12),
      k0: q(JG.kedai('#f3c46b', '#c9503a', '#8d3b2c', '#e8402f'), dbl, 10), k1: q(JG.kedai('#8fd0c0', '#2a7f8c', '#3b5a68', '#1f8fd6'), dbl, 10), k2: q(JG.kedai('#f0a99a', '#8a4fa8', '#5a3c70', '#8a4fc9'), dbl, 10), lampu: q(JG.lampu(), solid, 20), batu: q(JG.batu(4), solid, 34), batu1: q(JG.batu(1), solid, 40), buluh: q(JG.buluh(), plant, 20), perahu: q(JG.perahu(), solid, 10), payung: q(JG.payung(), dbl, 16),
      lumpur: q(JG.lumpur(), solid, 10, false), titi: q(JG.jambatan(), solid, 6, false)};
    if (MU < 2) for (const [k, v] of Object.entries({semak: 62, rumput: 40, pagar: 70, pisang: 74, lampu: 80, batu1: 60, wakaf: 80})) this.p[k].had = v * (MU ? 1.25 : 1);
    if (!MU) { const t = tompok(), g = t.g.clone(); this.tv = new THREE.InstancedBufferAttribute(new Float32Array(150), 1); g.setAttribute('aVid', this.tv); this.tm = new THREE.InstancedMesh(g, t.dunia, 150); this.tm.frustumCulled = false; this.tm.renderOrder = 1.5; this.w.add(this.tm); }
    this.zoo = {ayam: [], itik: [], lembu: []};
    const kinds = ['merah', 'putih', 'hitam', 'merah', 'kuning', 'kuning', 'kuning']; for (let i = 0; i < 21; i++) { const k = kinds[i % 7]; this.zoo.ayam.push(new Ayam(k, k === 'kuning' ? .5 : rnd(1.15, 1.4))); }
    for (let i = 0; i < 14; i++) { const a = new Itik(i % 3 === 2); a.g.scale.setScalar(1.25); this.zoo.itik.push(a); } for (let i = 0; i < 22; i++) this.zoo.lembu.push(new Lembu(i % 3 === 1));
    this.zoo.babi = []; for (let i = 0; i < 4; i++) { const a = new Babi(); a.g.scale.setScalar(1.22); this.zoo.babi.push(a); } this.zoo.beca = [new Beca(), new Beca()]; this.zoo.kambing = Array.from({length: 12}, (_, i) => { const a = new Kambing(i % 3); a.g.scale.setScalar(1.3); return a; }); this.zoo.motor = [new Motor(), new Motor()]; this.zoo.buah = Array.from({length: 5}, () => new Buah()); this.zi = {ayam: 0, itik: 0, lembu: 0, babi: 0, beca: 0, kambing: 0, motor: 0, buah: 0}; for (const k in this.zoo) for (const a of this.zoo[k]) { a.g.position.z = 1e4; a.g.visible = a.on = false; a.g.traverse(o => { o.frustumCulled = false; if (o.isMesh) o.customDepthMaterial = depthT; }); this.w.add(a.g); }
    /* syiling */
    const cb = B(0).add(new THREE.LatheGeometry([[0, -.05], [.225, -.05], [.245, -.078], [.3, -.078], [.335, -.045], [.335, .045], [.3, .078], [.245, .078], [.225, .05], [0, .05]].map(p => new THREE.Vector2(...p)), [12, 18, 26][MU]), '#ffc21f', [0, 0, 0], [Math.PI / 2, 0, 0]); for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; cb.add(ball(.052, 7, 5), '#fff0a0', [S(a) * .085, CO(a) * .085, s * .058], [0, 0, -a], [.8, 1.5, .35]); }
    this.coinM = new THREE.InstancedMesh(cb.geo(), mat({}, 0, .9), 180);
    const du = B(0).add(ball(.32, 22, 16), '#f6b81c', [0, 0, 0], [0, 0, 0], [.95, 1.15, .95], '#ffe25a').add(tube([[0, .34, 0], [.02, .47, 0]], [.045, .06], 4, 8), '#8a5a34'); for (let i = 0; i < 70; i++) { const y = 1 - (i + .5) / 35, r = Math.sqrt(1 - y * y), a = i * 2.39996, n = new THREE.Vector3(CO(a) * r, y, S(a) * r), qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n), e = new THREE.Euler().setFromQuaternion(qn); du.add(new THREE.ConeGeometry(.055, .13, 7), i % 2 ? '#ffd23f' : '#e59a12', [n.x * .33, n.y * .4, n.z * .33], [e.x, e.y, e.z]); }
    this.durM = new THREE.InstancedMesh(du.geo(), mat({}, 0, .9), 6);
    /* hati: tambah nyawa */
    const hs = new THREE.Shape(); hs.moveTo(0, -.34); hs.bezierCurveTo(-.16, -.2, -.38, -.04, -.38, .14); hs.bezierCurveTo(-.38, .32, -.12, .38, 0, .19); hs.bezierCurveTo(.12, .38, .38, .32, .38, .14); hs.bezierCurveTo(.38, -.04, .16, -.2, 0, -.34);
    const hg = new THREE.ExtrudeGeometry(hs, {depth: .08, bevelEnabled: true, bevelSize: .07, bevelThickness: .09, bevelSegments: 6, curveSegments: 14}); hg.translate(0, 0, -.04);
    this.hatiM = new THREE.InstancedMesh(B(0).add(hg, '#e81f3a', [0, 0, 0], [0, 0, 0], 1, '#ff5468').add(ball(.07, 12, 8), '#ffd9de', [-.2, .17, .12], [0, 0, .6], [1.25, .75, .4]).add(ball(.07, 12, 8), '#ffd9de', [.2, .17, -.12], [0, 0, -.6], [1.25, .75, .4]).geo(), mat({}, 0, .7), 4);
    this.kuasaM = ['laju', 'dua', 'wau', 'magnet', 'saji', 'asap', 'teh'].map(k => new THREE.InstancedMesh(Tebuan.ikon[k]().geo(), mat({side: THREE.DoubleSide}, 0, .7), 3));
    this.pick = [this.coinM, this.durM, this.hatiM, ...this.kuasaM]; for (const m of this.pick) { m.customDepthMaterial = depthT; m.frustumCulled = false; m.castShadow = true; scene.add(m); }
    this.sky(); this.reset();
  }
  sky() {
    const g = new THREE.SphereGeometry(300, 32, 20), m = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec3 p; void main(){ vec3 d = normalize(p); float h = d.y; vec3 c = mix(vec3(1., .86, .58), vec3(.55, .83, .95), smoothstep(-.06, .2, h)); c = mix(c, vec3(.16, .55, .87), smoothstep(.12, .75, h)); float s = max(dot(d, normalize(vec3(-.42, .2, -1.))), 0.); c += vec3(1., .72, .3) * pow(s, 14.) * .3 + vec3(1., .95, .75) * smoothstep(.9986, .999, s); gl_FragColor = vec4(c, 1.); }'});
    const s = new THREE.Mesh(g, m); s.renderOrder = -5; this.scene.add(s);
    this.bd = grp(); this.scene.add(this.bd);
    const hill = (R, y, col, col2, a, f) => { const n = 220, p = [], c = [], id = [], A = new THREE.Color(col), Bc = new THREE.Color(col2); for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, h = y + a * (.6 * S(t * Math.round(5 * f) + R) + .3 * S(t * Math.round(12 * f) + R * 2) + .12 * S(t * Math.round(31 * f))); p.push(R * S(t), -70, -R * CO(t), R * S(t), h, -R * CO(t)); c.push(...Bc.toArray(), ...A.toArray()); if (i < n) { const k = i * 2; id.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g2.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g2.setIndex(id); const o = new THREE.Mesh(g2, new THREE.ShaderMaterial({vertexColors: true, side: THREE.DoubleSide, vertexShader: 'varying vec3 c; void main(){ c = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 c; void main(){ gl_FragColor = linearToOutputTexel(vec4(c, 1.)); }'})); o.frustumCulled = false; this.bd.add(o); };
    hill(250, 24, '#8fc3cf', '#cfe0c4', 15, 1); hill(215, 11, '#6fae9a', '#cbd9a2', 9, 1.4); hill(180, 1, '#5c9c4c', '#a9c968', 6, 2.2);
    const cb = B(0); for (const [x, y, r] of [[0, 0, 7], [8, -1, 5.5], [-8, -1.5, 5], [3, 3, 5.5], [-4, 2.4, 4.5], [14, -2.5, 3.6], [-14, -2.8, 3.2]]) cb.add(ball(r, 20, 14), '#e8f1f2', [x, y, 0], [0, 0, 0], [1.15, .8, .8], '#ffffff'); const cm = new THREE.MeshBasicMaterial({vertexColors: true, fog: false}), cg = cb.geo(); this.clouds = [[-95, 74, -235, 1], [60, 88, -240, 1.35], [135, 60, -230, .85], [-10, 112, -245, 1.1], [-170, 98, -230, 1.2], [230, 80, -60, 1.1], [235, 100, 70, 1], [-235, 84, -20, 1.2], [-220, 70, 110, .9], [40, 86, 235, 1.2], [-90, 100, 225, 1]].map(([x, y, z, s2]) => { const c = new THREE.Mesh(cg, cm); c.position.set(x, y, z); c.scale.setScalar(s2); c.lookAt(0, y, 0); this.bd.add(c); return c; });
  }
  /* tompok bayang bawah pokok, rumah, halangan dan binatang yang dekat */
  tompokkan() {
    const T = Dunia.TOMPOK, m = this.tm, D = this.dist; let n = 0; const isi = (x, z, a, b, ry, v) => { if (n >= 150) return; M.compose(P.set(x + a * .18, .022, z - a * .1), Q.setFromEuler(E.set(0, ry, 0)), V.set(a, 1, b)); m.setMatrixAt(n, M); this.tv.setX(n++, v); };
    for (const k in T.p) { const [a, b] = T.p[k]; for (const o of this.p[k].a) if (o.d > D - 6 && o.d < D + 52 && o.y > -1) { const s = typeof o.s === 'number' ? o.s : 1; isi(o.x, -o.d, a * s, b * s, o.ry, o.v); } }
    for (const k in T.z) { const [a, b] = T.z[k]; for (const o of this.zoo[k]) if (o.on && !o.swim) { const g = o.g, z = g.position.z + D; if (z < 6 && z > -52) isi(g.position.x, g.position.z, a * g.scale.x, b * g.scale.x, g.rotation.y, o.v || 0); } }
    m.count = n; m.instanceMatrix.needsUpdate = this.tv.needsUpdate = true;
  }
  animal(k, x, d, ry, o = {}) { const a = this.zoo[k][this.zi[k]++ % this.zoo[k].length]; a.g.visible = a.on = true; a.v = CV; a.x = x; a.d = d; a.ry = ry; a.sd = Math.sign(x) || 1; a.g.position.set(x, 0, -d); a.g.rotation.y = ry; Object.assign(a, {swim: 0, graze: 0, look: 0, flee: 0}, o); return a; }
  reset() { this.sceneD = Math.floor(this.dist / 14) * 14 - 56; this.poleD = this.dist - 28; while (this.sceneD < this.dist + AHEAD) this.side(); this.obs = []; this.coins = []; }
  /* mula semula di kampung untuk giliran baru */
  fresh() { this.J = null; this.base = {type: 'tanah', vid: 0, sea: 0}; this.vars = [this.base]; for (const k in this.p) { this.p[k].a = []; } for (const k in this.zoo) for (const a of this.zoo[k]) a.g.visible = a.on = false; this.reset(); this.pack(); }
  pack() { const v = new Set(this.vars.map(q => q.vid)); if (this.J) { v.add(this.J.L.vid); v.add(this.J.R.vid); for (const q of this.J.old) v.add(q.vid); } this.vids = v; for (const k in this.p) this.p[k].pack(this.dist - 62, this.dist + AHEAD + 10, v, this.dist, this.belakang()); }
  /* masa lari, barang yang dah lama lepas di belakang tak perlu dilukis */
  belakang() { return this.dist - (this.lari && !this.J ? 18 : 62); }
  planJ(used) {
    const all = ['tanah', 'tar', 'kerikil', 'pasir'].filter(t => !used.includes(t)).sort(() => Math.random() - .5); if (all.length < 2) all.push(...['tanah', 'tar', 'kerikil', 'pasir'].filter(t => !all.includes(t)));
    const mk = (type, dir) => ({type, dir, vid: ++this.vn, sea: type === 'pasir' ? -dir : 0}); this.J = {d: this.sceneD + 42, L: mk(all[0], -1), R: mk(all[1], 1), old: this.vars}; this.sim.set(this.J.L, this.J.R, v => (this.tx2 ??= {})[v] ??= (() => { const t = this.tex(v).clone(); t.repeat.set(1, 1); t.offset.set(0, 0); t.needsUpdate = true; return t; })());
  }
  side() {                                                          // satu blok 14 m, kiri dan kanan
    const d = this.sceneD, J = this.J; this.sceneD += 14; if (J && d === J.d + 14) this.vars = [J.L, J.R];
    const skip = J && d >= J.d - 14 && d < J.d + 14, tight = J && (d >= J.d - 42 && d < J.d || d >= J.d + 14 && d < J.d + 42);
    if (!skip) for (const v of this.vars) { CV = v.vid; for (const s of [1, -1]) this.blok(d, s, v, tight); } CV = 0;
    while (this.poleD < this.sceneD) { if (!J || this.poleD < J.d - 40 || this.poleD > J.d + 14) this.p.tiang.put(-6.9, this.poleD, 0); this.poleD += 28; }
  }
  blok(d, s, v, tight) {
    const p = this.p, L = 14, X = q => s * q, Z = q => d + q, face = s > 0 ? -Math.PI / 2 : Math.PI / 2, R = () => rnd(0, 6), last = 'l' + s + v.vid; let k;
    const choose = a => { do k = pick(a); while (k === this[last] && a.length > 1); this[last] = k; return k; };
    if (v.type !== 'pasir') { const n = v.type === 'tar' ? 2 : MU ? 5 : 3; for (let i = 0; i < n; i++) p.rumput.put(X(rnd(4.1, 5)), Z(rnd(0, L)), R(), rnd(.7, 1.3)); for (let i = 0; i < 3; i++) p.rumput.put(X(rnd(5, 14)), Z(rnd(0, L)), R(), rnd(1, 1.7)); }
    if (v.sea === s) {                                              // tepi laut
      k = choose(['perahu', 'payung', 'kelapa', 'batu']); p.kelapa.put(X(6.2), Z(rnd(1, 4)), s > 0 ? 0 : Math.PI, rnd(.85, 1.1)); if (k === 'perahu') p.perahu.put(X(8.6), Z(8), rnd(-.6, .6) + 1.2, 1.15); else if (k === 'payung') { p.payung.put(X(6.9), Z(7), s > 0 ? 0 : Math.PI, 1); p.payung.put(X(7), Z(11.5), s > 0 ? 0 : Math.PI, .95); } else if (k === 'batu') { p.batu.put(X(8.4), Z(9), R(), 1); p.batu1.put(X(6), Z(12), R(), .7); } else p.kelapa.put(X(7.2), Z(10), R(), 1.15);
      if (Math.random() < .3) p.perahu.put(X(rnd(17, 30)), Z(rnd(0, 14)), R(), 1.3, -.15); return;
    }
    if (tight) { p.pagar.put(X(5.7), Z(3), s > 0 ? 0 : Math.PI); p.pagar.put(X(5.7), Z(7), s > 0 ? 0 : Math.PI); p.semak.put(X(6.6), Z(11.5), R(), 1); (v.type === 'pasir' ? p.kelapa : v.type === 'kerikil' ? p.buluh : p.pokok).put(X(10), Z(5), R(), v.type === 'tar' ? 1.1 : 1); return; }
    if (v.type === 'tar') {                                         // pekan
      p.lampu.put(X(5), Z(2), s > 0 ? Math.PI : 0, 1); k = choose(['kedai', 'kedai2', 'taman']); if (k === 'taman') { p.pokok.put(X(8.5), Z(4), R(), 1.1); p.rambutan.put(X(10), Z(10), R(), 1.1); p.semak.put(X(6.2), Z(7), R(), .9); p.semak.put(X(6.2), Z(12), R(), .8); this.hens(X(6.6), Z(9), s); } else { p[pick(['k0', 'k1', 'k2'])].put(X(9.3), Z(3.6), face, 1.12); p[pick(['k0', 'k1', 'k2'])].put(X(9.3), Z(10.2), face, 1.12); }
      p.pokok.put(X(rnd(17, 22)), Z(rnd(2, 12)), R(), rnd(1.6, 2.1)); p.kelapa.put(X(16), Z(7), R(), 1.3);
    } else if (v.type === 'kerikil') {                              // kaki bukit
      k = choose(['batu', 'buluh', 'hutan', 'kambing']); p.batu1.put(X(rnd(5, 6)), Z(rnd(0, 13)), R(), rnd(.5, .9)); p.batu1.put(X(rnd(5, 7)), Z(rnd(0, 13)), R(), rnd(.4, .8));
      if (k === 'batu') { p.batu.put(X(8.4), Z(4), R(), 1.6); p.batu.put(X(12), Z(10), R(), 2.4); p.semak.put(X(7), Z(11), R(), 1.1); } else if (k === 'buluh') { p.buluh.put(X(7.6), Z(3), R(), 1); p.buluh.put(X(9), Z(8), R(), 1.2); p.buluh.put(X(7.8), Z(12.5), R(), 1); } else if (k === 'hutan') { p.pokok.put(X(8), Z(3), R(), 1.4); p.pokok.put(X(11.5), Z(9), R(), 1.8); p.pisang.put(X(7.4), Z(8), R(), 1.1); p.batu.put(X(7), Z(12.5), R(), .9); } else { this.animal('kambing', X(8), Z(4), R(), {rag: 1}); this.animal('kambing', X(9.5), Z(8), R(), {rag: 1}); p.batu.put(X(12), Z(6), R(), 1.5); p.pagar.put(X(5.8), Z(3), s > 0 ? 0 : Math.PI); p.pagar.put(X(5.8), Z(7), s > 0 ? 0 : Math.PI); }
      p.pokok.put(X(rnd(17, 24)), Z(rnd(1, 6)), R(), rnd(1.8, 2.4)); p.pokok.put(X(rnd(17, 30)), Z(rnd(7, 13)), R(), rnd(1.8, 2.5));
    } else if (v.type === 'pasir') {                                // kampung nelayan
      k = choose(['rumah', 'kelapa', 'wakaf', 'jemur']); p.kelapa.put(X(rnd(6.4, 7.6)), Z(1), R(), rnd(.95, 1.2)); p.kelapa.put(X(rnd(14, 18)), Z(9), R(), 1.35); if (k === 'rumah') { p[pick(['r0', 'r1', 'r2'])].put(X(11.8), Z(7), face, 1.08); p.payung.put(X(6.6), Z(12), s > 0 ? 0 : Math.PI, .9); } else if (k === 'kelapa') { p.kelapa.put(X(8), Z(6), R(), 1.1); p.kelapa.put(X(10.5), Z(11), R(), 1.25); p.semak.put(X(7), Z(9), R(), .9); } else if (k === 'wakaf') { p.wakaf.put(X(8.2), Z(7), face, 1.15); p.perahu.put(X(12.4), Z(9), R(), 1.1); } else { p.perahu.put(X(8.2), Z(5), 1.4, 1.1); p.payung.put(X(7), Z(10.5), s > 0 ? 0 : Math.PI, 1); p.kelapa.put(X(11.5), Z(12), R(), 1.2); }
    } else {
      choose(['rumah', 'rumah', 'sawah', 'sawah', 'padang', 'padang', 'kolam', 'dusun', 'wakaf']);
      if (k === 'rumah') { p[pick(['r0', 'r1', 'r2'])].put(X(11.4), Z(7), face, 1.12); for (const z of [2, 12]) p.pagar.put(X(5.6), Z(z), s > 0 ? 0 : Math.PI); p.kelapa.put(X(8), Z(13), R(), rnd(.95, 1.2)); p.pisang.put(X(rnd(7.6, 9)), Z(.8), R(), 1.1); this.hens(X(6.6), Z(7), s); p.pokok.put(X(17), Z(3), R(), 1.5); p.kelapa.put(X(18), Z(10), R(), 1.35); }
      else if (k === 'sawah') { p.sawah.put(X(11.2), Z(7), 0, [1, 1, 1.12]); p.sawah.put(X(22.6), Z(7), 0, [1, 1, 1.12]); p.kelapa.put(X(rnd(28, 32)), Z(7), R(), 1.3); p.semak.put(X(5.1), Z(rnd(1, 13)), R(), .8); if (Math.random() < .6) for (let i = 0; i < 3; i++) this.animal('itik', X(5.1), Z(4 + i * 1.1), 0); }
      else if (k === 'padang') { for (const z of [2, 6, 10, 14]) p.pagar.put(X(5.8), Z(z), s > 0 ? 0 : Math.PI); this.animal('lembu', X(rnd(7.6, 9)), Z(4), rnd(-1.2, 1.2) + face, {graze: 1}).g.scale.setScalar(1.15); this.animal('lembu', X(rnd(9.5, 13)), Z(10), R(), {graze: 1}).g.scale.setScalar(1.15); p.pokok.put(X(rnd(14, 17)), Z(7), R(), 1.45); p.semak.put(X(17), Z(12), 0, 1.4); p.kelapa.put(X(20), Z(3), R(), 1.2); }
      else if (k === 'kolam') { p.kolam.put(X(9.4), Z(7)); for (let i = 0; i < 3; i++) this.animal('itik', X(9.4), Z(7), 0, {swim: 1, a: i * 2.1 + rnd(0, 1), cx: X(9.4), cz: -Z(7)}); p.pisang.put(X(13.5), Z(4), R(), 1.15); p.kelapa.put(X(14), Z(11), R(), 1.1); p.semak.put(X(6), Z(1), 1, .9); p.semak.put(X(6.2), Z(13), 3, 1); }
      else if (k === 'dusun') { p.rambutan.put(X(8.2), Z(3), R(), 1.05); p.rambutan.put(X(12.5), Z(8), R(), 1.2); p.pisang.put(X(7.8), Z(9.5), R(), 1.2); p.pokok.put(X(17), Z(5), R(), 1.4); p.semak.put(X(6), Z(6.4), 0, 1); this.hens(X(6), Z(12), s); }
      else { p.wakaf.put(X(7.9), Z(7), face, 1.15); p.rambutan.put(X(12), Z(11), 1, 1.2); p.kelapa.put(X(10.5), Z(2), R(), 1.05); p.semak.put(X(6.2), Z(11), 0, .9); this.hens(X(6), Z(3), s); }
    }
    if (Math.random() < .7) p.pokok.put(X(rnd(24, 34)), Z(rnd(2, 12)), R(), rnd(1.5, 2.1));
  }
  hens(x, d, s) { const n = 3 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) this.animal('ayam', x + rnd(-1.1, .9), d + rnd(-2.2, 2.2), rnd(-3, 3)); }

  /* ----- halangan ikut kelajuan supaya sempat bergerak ----- */
  beginRun() { this.J = null; this.tJ = 36; this.rowD = this.dist + 42; this.free = 0; this.n = 0; this.obs = []; this.coins = []; this.coinRun(this.dist + 16, this.rowD - 8, 0); }
  coinRun(a, b, lane, y = .95) { for (let d = a; d < b; d += 1.9) this.coins.push({d, x: lane * LANE, y, t: 0, got: [false, false]}); }
  row(speed) {
    const J = this.J; if (J && this.rowD > J.d - 27 && this.rowD < J.d + 30) { for (let k = 0; k < 8; k++) for (const l of [-1, 1]) this.coins.push({d: J.d - 24 + k * 2.1, x: l * LANE, y: .95, t: 0, got: [false, false]}); this.rowD = J.d + 30; return; }
    let d = this.rowD; const p = this.p, lv = this.lv; this.n++;
    const D = {1: ['blok1', 'blok1', 'balak', 'ampaian', 'blok2'], 2: ['blok1', 'blok2', 'balak', 'ampaian', 'babi', 'lumpur', 'campur'], 3: ['blok2', 'balak', 'ampaian', 'babi', 'lumpur', 'campur', 'kelapa', 'kelapa', 'kambing'], 4: ['blok2', 'balak', 'ampaian', 'babi', 'campur', 'kelapa', 'kambing', 'motor', 'titi', 'kombo'], 5: ['blok2', 'ampaian', 'babi', 'campur', 'kelapa', 'kambing', 'motor', 'titi', 'kombo', 'kombo']}[lv];
    let type = this.n < 4 ? ['blok1', 'balak', 'ampaian'][this.n - 1] : pick(D.filter(t => t !== this.lastT || t === 'balak')); if (lv > 1 && this.n % 9 === 4) type = 'beca'; if (this.force) { type = this.force; this.force = 0; } if (type === 'motor' && J && d + speed * 4 > J.d - 27 && d < J.d) type = 'blok2'; if (type === 'beca') d += 22;
    const block = l => { const k = pick(['lembu', 'kereta', 'guni']), x = l * LANE; let r; if (k === 'lembu') { r = this.animal('lembu', x, d, pick([0, .5, -.5, 1.2, -1.2]), {graze: 0}); r.g.scale.setScalar(1.08); r.g.rotation.x = r.g.rotation.z = 0; } else r = p[k].put(x, d, k === 'kereta' ? rnd(-.2, .2) : rnd(0, 6), k === 'guni' ? 1.12 : 1); this.obs.push({ref: [r], d, lane: l, type: 'blok', hd: .75, done: [0, 0]}); };
    this.lastT = type; let f = this.free; const near = [-1, 0, 1].filter(l => Math.abs(l - f) <= 1);
    if (type === 'balak') { this.obs.push({ref: [p.balak.put(0, d)], d, lane: null, type: 'bawah', hd: .34, done: [0, 0]}); f = pick(near); for (let i = -3; i <= 3; i++) this.coins.push({d: d + i * speed * .085, x: f * LANE, y: .95 + 1.45 * (1 - (i / 3.4) ** 2), t: 0, got: [false, false]}); }
    else if (type === 'ampaian') { this.obs.push({ref: [p.ampaian.put(0, d), p.kain.put(0, d)], d, lane: null, type: 'atas', hd: .3, done: [0, 0]}); f = pick(near); for (let i = -2; i <= 2; i++) this.coins.push({d: d + i * 1.5, x: f * LANE, y: .5, t: 0, got: [false, false]}); }
    else if (type === 'lumpur') { this.obs.push({ref: [], d, lane: null, type: 'bawah', mud: 1, hd: .95, done: [0, 0]}); p.lumpur.put(0, d, 0, [1.62, 1, 1.1]); f = pick(near); }
    else if (type === 'titi') { p.titi.put(0, d); this.obs.push({ref: [], d, lane: null, type: 'bawah', air: 1, hd: .85, done: [0, 0]}); f = pick(near); for (let i = -3; i <= 3; i++) this.coins.push({d: d + i * speed * .085, x: f * LANE, y: .95 + 1.45 * (1 - (i / 3.4) ** 2), t: 0, got: [false, false]}); }
    else if (type === 'kelapa') { const a = this.animal('buah', f * LANE, d, 0); a.c.position.y = 30; a.s.scale.setScalar(.01); a.land = 0; p.kelapa.put((f || 1) * 5.3, d + 1.5, f < 0 ? 0 : Math.PI, 1.12); this.obs.push({ref: [a], d, lane: f, type: 'blok', low: 1, buah: a, hd: .55, done: [0, 0]}); f = pick(near.filter(l => l !== f)); }
    else if (type === 'kambing') { const nf = pick(near); const g = [-1, 0, 1].filter(l => l !== nf).map(l => { const a = [0, 1].map(i => { const q = this.animal('kambing', l * LANE + (i - .5) * .75, d + (i - .5) * 1.1, -Math.PI / 2, {rag: 0}); q.x0 = q.x; return q; }); this.obs.push({ref: a, d, lane: l, type: 'blok', hd: .8, goats: a, done: [0, 0]}); return a; }); f = nf; }
    else if (type === 'motor') { const a = this.animal('motor', f * LANE, d - 500, Math.PI); a.g.visible = a.on = false; this.obs.push({ref: [a], d, d0: d, lane: f, type: 'motor', m: a, t: 0, hd: 1, done: [0, 0]}); f = pick(near.filter(l => l !== f)); d += speed * 3.1; }
    else if (type === 'kombo') { this.obs.push({ref: [p.balak.put(0, d)], d, lane: null, type: 'bawah', hd: .34, done: [0, 0]}); const e = d + Math.max(11, speed * 1.2); this.obs.push({ref: [p.ampaian.put(0, e), p.kain.put(0, e)], d: e, lane: null, type: 'atas', hd: .3, done: [0, 0]}); f = pick(near); d = e; }
    else if (type === 'babi') { p.semak.put(8.3, d, 1, 1.75); p.semak.put(8.6, d + 1.3, 3, 1.4); this.obs.push({d, lane: null, type: 'babi', hd: .5, done: [0, 0], x: 8.4, xt: f * LANE, v: 0, a: null}); f = pick(near.filter(l => l !== f)); }
    else if (type === 'beca') { const r = this.animal('beca', f * LANE, d, 0); r.v = 0; r.g.rotation.x = r.g.rotation.z = 0; this.obs.push({ref: [r], d, lane: f, type: 'blok', beca: r, hd: 1.15, done: [0, 0]}); f = pick(near.filter(l => l !== f)); }
    else if (type === 'blok1') { const b = this.n === 1 ? 0 : f; f = pick([-1, 0, 1].filter(l => l !== b && Math.abs(l - b) <= 1)); block(b); }
    else { const nf = pick(near.filter(l => l !== f).concat(f)); f = nf; const o = [-1, 0, 1].filter(l => l !== f); if (type === 'blok2') o.forEach(block); else { o.forEach(block); this.obs.push({ref: [p.balakS.put(f * LANE, d)], d, lane: f, type: 'bawah', hd: .34, done: [0, 0]}); } }
    const gap = speed * [2.15, 1.95, 1.72, 1.52, 1.38][lv - 1] + 3; this.free = f;
    if (type.startsWith('blok') && f !== undefined && Math.random() < .95) this.coins.push(...[-1, 0, 1].map(i => ({d: d + i * 1.6, x: f * LANE, y: .95, t: 0, got: [false, false]})));
    if (this.n % 5 === 0) { this.bag = this.bag?.length ? this.bag : (this.solo ? [3, 4, 5, 6, 7, 8, 9] : [3, 4, 5, 6, 7, 8]).sort(() => Math.random() - .5); this.coins.push({d: d + gap * .5, x: pick([-1, 0, 1].filter(l => l !== f)) * LANE, y: 1.1, t: this.bag.pop(), got: [false, false]}); this.coinRun(d + gap * .36, d + gap * .72, f); }
    else if (this.n % (lv > 4 ? 11 : 7) === 6) this.coins.push({d: d + gap * .5, x: pick([-1, 0, 1].filter(l => l !== f)) * LANE, y: 1.1, t: 2, got: [false, false]});
    else if (this.n % 6 === 5) this.coins.push({d: d + gap * .5, x: pick([-1, 0, 1]) * LANE, y: 1.15, t: 1, got: [false, false]});
    else this.coinRun(d + gap * .36, d + gap * .72, f);
    this.rowD = d + gap;
  }
  update(dt, speed, playing, plan, time = 0) {
    this.dist += speed * dt; const D = this.dist; this.w.position.z = D; U.uTime.value += dt;
    const oy = (D / 10) % 1; for (const t of [roadTex, TEX.tar, TEX.kerikil, TEX.pasir]) { t.offset.y = oy; t.repeat.set(1, 21); } this.seaT.repeat.set(1, 8.75); this.seaT.offset.y = (D / 24 + U.uTime.value * .02) % 1; this.sim.step(dt); this.clouds.forEach((c, i) => c.position.x += dt * (.5 + i * .12));
    if (this.sceneD < D + AHEAD) this.side(); if (playing) { if (!this.J && time > this.tJ) this.planJ(this.used || ['tanah']); while (this.rowD < D + AHEAD) this.row(plan); }
    this.lari = playing; for (const o of this.obs) this.gerak(o, dt, speed, D);
    for (const o of this.obs) if (o.beca && !o.fl) { const r = o.beca, z = o.d - D; if (z < 80 && z > -9 && speed > 1) { if (!r.v) { r.v = 4.6; r.said = 0; } o.d -= r.v * dt; r.d = o.d; r.g.position.set(r.x + .12 * S(U.uTime.value * 1.7), 0, -o.d); if (!r.said && z / (speed + r.v) < 2.6) { r.said = 1; this.onBeca?.(); } } else if (speed <= 1) r.v = 0; }
    this.flings(dt); for (const o of this.obs) if (o.type === 'babi') this.babi(o, dt, speed);
    this.obs = this.obs.filter(o => o.d > D - 6 || o.type === 'motor' && !o.end); this.coins = this.coins.filter(c => c.d > D - 5);
    for (const k in this.zoo) for (const a of this.zoo[k]) { const z = a.g.position.z + D; if (z > 14 && a.on && !(k === 'motor')) a.g.visible = a.on = false; else if (a.on) a.tick(dt, z); }
    this.pt = (this.pt || 0) - dt; let dirty = this.pt <= 0; if (!dirty) for (const k in this.p) if (this.p[k].dirty) this.p[k].pack(D - 62, D + AHEAD + 10, this.vids, D, this.belakang()); if (dirty) { this.pt = .2; this.pack(); } if (this.tm) this.tompokkan();
  }
  gerak(o, dt, speed, D) {
    if (o.fl) return; const z = o.d - D, eta = z / Math.max(6, speed);
    if (o.buah) { const a = o.buah; a.s.scale.setScalar(Math.max(.01, Math.min(1.25, (2.7 - eta) * .95))); if (eta < 1.55 && speed > .5) { a.ft = (a.ft || 0) + dt; const y = 11 - 21 * a.ft * a.ft; if (y > 0) a.c.position.y = y; else { a.c.position.y = 0; if (!a.land) { a.land = 1; a.sq.v = -9; this.onBuah?.(a.x, -z); } } } else if (!a.land) { a.c.position.y = 30; a.ft = 0; } }
    if (o.goats) for (const a of o.goats) { a.x = a.x0 + Math.min(4.5, Math.max(-6, eta * 1.3)); a.g.position.x = a.x; }
    if (o.type === 'motor' && speed > .5) {
      if (!o.t) { if (D < o.d0 - speed * .2) return; this.onMotor?.(o.lane); o.z = -15; } o.t += dt; if (o.t < 1.45) return; if (!o.go) { o.go = 1; o.m.g.visible = o.m.on = true; }
      o.z += 14 * dt; o.d = D + o.z; o.m.d = o.d; const u = Math.max(0, o.z - 15), sd = o.lane || 1; o.x = o.lane * LANE + sd * u * u * .035; o.m.g.position.set(o.x, 0, -o.d); o.m.g.rotation.y = Math.PI - sd * Math.min(.7, u * .06); o.m.g.rotation.z = sd * Math.min(.25, u * .03); if (o.z > 30) { o.end = 1; o.m.g.visible = o.m.on = false; }
    }
  }
  /* pilih apa yang setiap pemain nampak: arah simpang, jenis jalan, laut, tanah */
  prepare(p) {
    const J = this.J, zJ = J ? this.dist - J.d : 0, tr = p?.tr, dir = J && tr?.dir || 0, psi = dir ? tr.psi : 0, th = -dir * Math.PI / 2, A = p?.jal || this.base, C = dir < 0 ? J.L : dir > 0 ? J.R : null, r = (p?.yaw || 0) - psi;
    U.uTurn.value.set(zJ, -psi, th - psi, J ? dir ? 2 : 1 : 0); U.uVid.value.set(A.vid, C ? C.vid : 0);
    const set = (j, c, a, k, off) => { if (j.m.map !== off.map(c)) j.m.map = off.map(c); j.o.visible = off.show(c); j.set(zJ, a, k, J ? off.w : 0); };
    const road = {map: c => this.tex(c.type), show: () => true, w: 1}, sea = {map: () => this.seaT, show: c => !!c.sea, w: 15};
    set(this.road[0], A, -psi, 1, road); set(this.sea[0], A, -psi, 1, sea); this.sea[0].o.scale.x = A.sea || 1; this.sea[0].o.position.x = (A.sea || 1) * 56.5; if (C) { set(this.road[1], C, th - psi, -1, road); set(this.sea[1], C, th - psi, -1, {...sea, w: 1}); this.sea[1].o.scale.x = C.sea || 1; this.sea[1].o.position.x = (C.sea || 1) * 56.5; } else this.road[1].o.visible = this.sea[1].o.visible = false;
    const g = this.grass; g.material.map = this.gtex(A.type); g.u.uM2.value = this.gtex((C || A).type); const e = dir ? Math.abs(psi) / (Math.PI / 2) : 0; g.u.uMix.value = e * e * (3 - 2 * e); g.u.uG.value.set(p?.gx || 0, p ? p.gz : -(this.dist % 8), Math.cos(-r), Math.sin(-r)); this.bd.rotation.y = r;
    this.sim.g.visible = !!J && zJ > -125 && zJ < 40; if (J) this.sim.pose(zJ, psi, dir, tr?.late);
    for (const k in this.zoo) for (const a of this.zoo[k]) a.g.visible = a.on && a.g.position.z + this.dist > -JAUH && (!a.v || a.v === (J && a.d > J.d ? C?.vid : A.vid));
  }
  /* semua pemain dah lepas simpang: jalan baru jadi jalan biasa */
  doneJ(ps) { const J = this.J, u = [...new Set(ps.map(p => p.tr.dir < 0 ? J.L : J.R))]; for (const p of ps) { p.jal = p.tr.dir < 0 ? J.L : J.R; p.yaw += p.tr.dir * Math.PI / 2; p.tr = null; } this.vars = u; this.base = u[0]; this.J = null; this.used = u.map(q => q.type); this.pack(); }
  /* halangan yang dirempuh masa kuasa laju */
  fling(o, x) { if (o.fl) return; o.fl = true; o.end = 1; const s = Math.sign((o.lane ?? 0) * LANE - x) || pick([1, -1]); for (const r of o.ref || (o.a ? [o.a] : [])) this.fl.push({r, t: 0, vx: s * rnd(4, 8), vy: rnd(8, 11), vz: rnd(10, 16), rx: rnd(-7, -4), rz: -s * rnd(2, 5)}); }
  flings(dt) { this.fl = this.fl.filter(f => { f.t += dt; const t = f.t, r = f.r, y = Math.max(0, f.vy * t - 11 * t * t), z = f.vz * t; if (r.wh) { const e = Math.min(1, t * 1.6); r.g.position.set(r.x + Math.sign(f.vx) * 4.6 * e * (2 - e), .5 * S(Math.min(1, t * 2) * Math.PI), -r.d - z * .25); r.g.rotation.y = Math.sign(f.vx) * .7 * S(e * Math.PI); r.g.rotation.z = -Math.sign(f.vx) * .3 * S(e * Math.PI); } else if (r.g) { r.g.position.set(r.x + f.vx * t, y, -r.d - z); r.g.rotation.x = f.rx * t; r.g.rotation.z = f.rz * t; if (t > 1.1) { r.g.visible = r.on = false; r.g.rotation.x = r.g.rotation.z = 0; } }
    else { M.compose(P.set(r.x + f.vx * t, t > 1.1 ? -50 : y, -r.d - z), Q.setFromEuler(E.set(f.rx * t, r.ry, f.rz * t)), V.setScalar(r.s)); r.m.copy(M); r.p.dirty = true; } return t <= 1.1; }); }
  /* laluan syiling di udara untuk pemain yang terbang sahaja */
  airCoins(i, speed, secs) { let l = 0; const a = this.dist + speed * .9, n = Math.floor(speed * (secs - 1.6) / 2.1); for (let k = 0; k < n; k++) { if (k % 7 === 6) l = pick([-1, 0, 1].filter(q => Math.abs(q - l) === 1)); const g = [true, true]; g[i] = false; this.coins.push({d: a + k * 2.1, x: l * LANE, y: 3.55 + .12 * S(k * .8), t: 0, got: g}); } }
  /* meluru dari kanan ke kiri, dikira supaya sampai di lorong pemain tepat pada masanya */
  babi(o, dt, speed) { if (o.fl) return;
    const z = o.d - this.dist, eta = z / Math.max(6, speed);
    if (!o.a) { if (eta > (o.x - o.xt) / 5.4) return; o.a = this.animal('babi', o.x, o.d, -Math.PI / 2); this.onBabi?.(o.x, -z); }
    if (z > 1.2) o.v = Math.min(10, Math.max(3.2, (o.x - o.xt) / Math.max(.12, eta))); o.x -= o.v * dt;
    const hop = c => Math.max(0, 1 - ((o.x - c) / 1.5) ** 2); o.y = 1.05 * Math.max(hop(5.7), hop(-5.9)); if (o.a.d === o.d) o.a.g.position.set(o.x, o.y, -o.d);
  }
clearRun() { this.fl = []; this.obs = []; this.coins = []; this.used = ['tanah']; this.lv = 1; this.fresh(); }
  drawCoins(i, pl) {
    const t = U.uTime.value, n = this.pick.map(() => 0);
    for (const c of this.coins) {
      if (c.got[i]) continue; const z = this.dist - c.d, m = this.pick[c.t]; if (z < -105 || n[c.t] >= m.instanceMatrix.count) continue;
      const face = c.t > 1; const mg = pl && pl.pw.magnet > 0 && c.t === 0 && z > -10 ? Math.min(1, (z + 10) / 9) ** 2 : 0; M.compose(P.set(c.x + (mg ? (pl.x - c.x) * mg : 0), c.y + .07 * S(t * 3 + c.d) + (mg ? (pl.y + .9 - c.y) * mg : 0), z), Q.setFromEuler(E.set(0, face ? .7 * S(t * 2.6) : t * 3.2 + c.d * .28, 0)), V.setScalar(face ? 1.25 + .1 * S(t * 7) : c.t ? 1.25 : 1)); m.setMatrixAt(n[c.t]++, M);
    }
    this.pick.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; });
  }
  noCoins() { this.pick.forEach(m => m.count = 0); }
}
Dunia.TOMPOK = {p: {kelapa: [.9, .9], pisang: [1.2, 1.2], rambutan: [1.9, 1.9], pokok: [1.9, 1.9], semak: [.85, .75], r0: [3.4, 3], r1: [3.4, 3], r2: [3.4, 3], wakaf: [1.6, 1.4], balak: [4, .6], balakS: [1.15, .6], kereta: [1.25, 1.3], guni: [1.15, 1], k0: [3.4, 3.2], k1: [3.4, 3.2], k2: [3.4, 3.2], batu: [1, 1], buluh: [1.1, 1.1], perahu: [1, 1.8], payung: [1.4, 1.4], pagar: [.35, 2.1]}, z: {ayam: [.28, .36], itik: [.28, .4], lembu: [.62, 1.15], babi: [.5, .85], beca: [.95, 1.35], kambing: [.35, .6], motor: [.5, 1.1], buah: [.4, .4]}};
self.Kampung = {AHEAD, Dunia, LANE, Ayam, Itik, Lembu};
}
