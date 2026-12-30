/* Budak kampung: badan, baju, kasut dan tudung diukir sebagai bentuk licin (ukir.py), dipasang rangka 14 sendi, digerakkan oleh Watak.prototype.update */
{
const {pbr, ball, lathe, tube, Build, grp, Spring} = Bentuk, S = 1.74, PI = Math.PI, B = () => new Build(0), licin = pbr({roughness: .62, side: THREE.DoubleSide}, .06, .22);
/* rangka (tinggi penuh = 1). PV: pusat kepala dalam koordinat asal rambut, KB: besar kepala */
const R = {pinggul: .262, bahu: [.076, .512, -.004], sudut: .62, atas: .118, leher: .545, kepala: .578, lutut: .165, buku: .078, kx: .05}, PV = .662, KB = 1.17;
const A = THREE.BufferAttribute, buf = (s, T) => new T(s); let topeng;
const DI_KEPALA = new Set(['kepala', 'telinga', 'dasarasal', 'songkok', 'pendek', 'belah', 'kerinting', 'mangkuk', 'tocang', 'ekorkuda', 'sanggul', 'bob', 'panjang', 'asal', 'tudung']);
/* pakaian: jala berasingan pada rangka yang sama. C = warna asas, K = 1 kalau ikut warna pilihan, 2 = warna pinafore */
const sat = v => Math.max(0, Math.min(1, v)), JENIS_BAJU = {L: ['hoodie', 'melayu', 'tshirt', 'sekolah'], P: ['hoodie', 'kurung', 'tshirt', 'pinafore']}, GAYA = {L: ['asal', 'songkok', 'pendek', 'belah', 'kerinting', 'mangkuk'], P: ['tocang', 'tudung', 'bob', 'ekorkuda', 'sanggul', 'panjang']}, simpan = {};
function jalaBaju(n) {
  if (simpan[n]) return simpan[n]; const M = BAJU[n], bebas = n === 'jalin' || n === 'ekor', kp = DI_KEPALA.has(n), g = new THREE.BufferGeometry(), p = buf(M.P, Int16Array), q = new Float32Array(p.length), nr = buf(M.N, Int8Array), n4 = new Float32Array(nr.length);
  /* kepala dan rambut: titik asal di pusat kepala. Badan: titik asal di tanah */
  for (let i = 0; i < p.length; i++) { q[i] = p[i] / 32767 * .51; if (!bebas) q[i] = (q[i] + (i % 3 === 1 ? kp ? .5 - PV : .5 : 0)) * S; n4[i] = nr[i] / 127; }
  g.setAttribute('position', new A(q, 3)); g.setAttribute('normal', new A(n4, 3)); g.setAttribute('uv', new A(buf(M.T, Uint16Array), 2, true)); if (!bebas && !kp) { g.setAttribute('skinIndex', new A(buf(M.J, Uint8Array), 4)); g.setAttribute('skinWeight', new A(buf(M.W, Uint8Array), 4, true)); } g.setIndex(new A(buf(M.I, Uint16Array), 1)); g.dasar = buf(M.C, Uint8Array); g.ikut = buf(M.K, Uint8Array); return simpan[n] = g;
}
function muat() {
  if (topeng) return;
  /* bengkak kena sengat: pipi, bibir, kelopak mata, telinga dan dahi mengembang (morph) */
  const G = [[.080, .212, .075, .042, .026], [-.082, .205, .075, .042, .019], [0, .186, .115, .022, .012], [.06, .287, .10, .019, .011], [.13, .235, 0, .032, .016], [0, .222, .135, .02, .012], [-.03, .338, .10, .017, .011]], bk = P => { const d = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const X = P.getX(i) / S, Y = P.getY(i) / S + PV - .5, Z = P.getZ(i) / S; if (Y < .15 || Y > .37) continue; let k = 0; for (const [a, b, c, r, h] of G) { const e = ((X - a) ** 2 + (Y - b) ** 2 + (Z - c) ** 2) / (r * r); if (e < 5) k += h * Math.exp(-e); } if (k < 1e-4) continue; const L = Math.hypot(X, (Y - .25) * .6, Z) || 1; d[i * 3] = X / L * k * S; d[i * 3 + 1] = (Y - .25) * .6 / L * k * S; d[i * 3 + 2] = Z / L * k * S; } return new A(d, 3); };
  /* topeng muka depan, dipetakan rata kepada kanvas Muka */
  const kp = jalaBaju('kepala'); kp.morphAttributes.position = [bk(kp.attributes.position)]; kp.morphTargetsRelative = true;
  const P = kp.attributes.position, Q = kp.attributes.normal, D = kp.morphAttributes.position[0], I = kp.index.array, ok = new Uint8Array(P.count), mp = new Map(), p2 = [], n2 = [], u2 = [], d2 = [], i2 = [], e = .0014 * S;
  for (let i = 0; i < P.count; i++) { const X = P.getX(i) / S, Y = P.getY(i) / S + PV - .5, Z = P.getZ(i) / S; ok[i] = Math.abs(X) < .107 && Y > .142 && Y < .362 && Z > .03 && Q.getZ(i) > -.05 ? 1 : 0; }
  for (let i = 0; i < I.length; i += 3) { if (!ok[I[i]] || !ok[I[i + 1]] || !ok[I[i + 2]]) continue; for (let k = 0; k < 3; k++) { const v = I[i + k]; let t = mp.get(v); if (t === undefined) { mp.set(v, t = p2.length / 3); const X = P.getX(v), Y = P.getY(v), Z = P.getZ(v); p2.push(X + Q.getX(v) * e, Y + Q.getY(v) * e, Z + Q.getZ(v) * e); n2.push(Q.getX(v), Q.getY(v), Q.getZ(v)); u2.push((X / S - Muka.X0) / Muka.SP, 1 - (Muka.Y1 - (Y / S + PV - .5)) / Muka.SP); d2.push(D.getX(v), D.getY(v), D.getZ(v)); } i2.push(t); } }
  topeng = new THREE.BufferGeometry(); const f = (a, k) => new THREE.Float32BufferAttribute(a, k); topeng.setAttribute('position', f(p2, 3)); topeng.setAttribute('normal', f(n2, 3)); topeng.setAttribute('uv', f(u2, 2)); topeng.setIndex(i2); topeng.morphAttributes.position = [f(d2, 3)]; topeng.morphTargetsRelative = true;
}
let bunga; function kainBunga() { // corak bunga kecil untuk baju kurung
  if (bunga) return bunga; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#c9c4c4'; x.fillRect(0, 0, 256, 256);
  for (const [X, Y, r, d] of [[60, 64, 26, 0], [188, 192, 26, .6], [190, 58, 15, .3], [62, 196, 15, .9]]) { x.save(); x.translate(X, Y); x.rotate(d); x.fillStyle = '#8d9a86'; for (const a of [.6, 3.4]) { x.save(); x.rotate(a); x.beginPath(); x.ellipse(r * 1.25, 0, r * .55, r * .22, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * 1.2566); x.beginPath(); x.ellipse(r * .55, 0, r * .5, r * .36, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#ffd98a'; x.beginPath(); x.arc(0, 0, r * .26, 0, 7); x.fill(); x.restore(); }
  bunga = new THREE.CanvasTexture(c); bunga.wrapS = bunga.wrapT = THREE.RepeatWrapping; bunga.repeat.set(7, 7); bunga.colorSpace = THREE.SRGBColorSpace; bunga.anisotropy = 8; return bunga;
}
const KW = new THREE.Color();
/* w = warna ikut pilihan, k = warna penuh untuk bahagian lain (contoh: kasut sekolah) */
function warnai(n, w, tukar) { const a = jalaBaju(n), g = a.clone(), d = a.dasar, k = a.ikut, c = new Float32Array(d.length); for (let i = 0; i < k.length; i++) { KW.setRGB(d[i * 3] / 255, d[i * 3 + 1] / 255, d[i * 3 + 2] / 255, THREE.SRGBColorSpace); if (k[i] && w) KW.multiply(w); if (tukar) tukar(KW); c[i * 3] = KW.r; c[i * 3 + 1] = KW.g; c[i * 3 + 2] = KW.b; } g.setAttribute('color', new A(c, 3)); return g; }
let songket; function kainSongket() {
  if (songket) return songket; const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#231d3a'; x.fillRect(0, 0, 128, 256); x.strokeStyle = x.fillStyle = '#d3ab4c'; x.lineWidth = 3;
  const wajik = (X, Y, r, f) => { x.beginPath(); x.moveTo(X, Y - r); x.lineTo(X + r, Y); x.lineTo(X, Y + r); x.lineTo(X - r, Y); x.closePath(); f ? x.fill() : x.stroke(); };
  for (let Y = 24; Y < 150; Y += 42) for (const X of [0, 64, 128]) { wajik(X, Y, 19); wajik(X, Y, 9, 1); wajik(X + 32, Y + 21, 7, 1); } x.fillStyle = '#8f9ac4'; for (let Y = 45; Y < 150; Y += 42) for (const X of [0, 64, 128]) wajik(X, Y, 4, 1);
  x.fillStyle = '#d3ab4c'; for (const Y of [158, 166, 246]) x.fillRect(0, Y, 128, 3); for (let X = 0; X < 128; X += 32) { x.beginPath(); x.moveTo(X + 2, 240); x.lineTo(X + 16, 176); x.lineTo(X + 30, 240); x.closePath(); x.fill(); x.fillStyle = '#231d3a'; wajik(X + 16, 222, 7, 1); x.fillStyle = '#d3ab4c'; wajik(X, 182, 6, 1); wajik(X + 32, 182, 6, 1); }
  songket = new THREE.CanvasTexture(c); songket.wrapS = THREE.RepeatWrapping; songket.repeat.set(9, 1); songket.colorSpace = THREE.SRGBColorSpace; songket.anisotropy = 8; return songket;
}
/* kasut sekolah hitam, kasut raya coklat: ikut cerah gelap warna asal */
const KASUT = {hitam: c => { const l = c.r > .7 && c.g > .6 ? .12 : .035; c.setRGB(l, l, l * 1.12); }, raya: c => { const l = c.r > .7 && c.g > .6; l ? c.set('#3a2a22') : c.set('#7a4a2c'); }, manis: c => { c.r > .7 && c.g > .6 ? 0 : c.set('#e07a8c'); }};
class Adik {
  constructor({sex = 'L', warna = 1, baju = 2, gaya = 0} = {}) {
    muat(); const bn = (x, y, z) => { const b = new THREE.Bone(); b.position.set(x * S, y * S, z * S); return b; };
    this.U = {badan: R.pinggul * S, duduk: .15, baring: .24, kangkang: .02, tangan: .30}; this.root = grp(); this.sq = grp(); this.root.add(this.sq);
    const body = this.body = bn(0, R.pinggul, 0), spine = this.spine = bn(0, .01, 0), neck = this.neck = bn(0, R.leher - R.pinggul - .01, -.006), head = this.head = bn(0, R.kepala - R.leher, .004); this.sq.add(body); body.add(spine); spine.add(neck); neck.add(head);
    this.arms = [1, -1].map(s => { const sh = bn(s * R.bahu[0], R.bahu[1] - R.pinggul - .01, R.bahu[2]), el = bn(0, -R.atas, 0); sh.rotation.z = s * R.sudut; sh.add(el); spine.add(sh); return {sh, el, s}; });
    this.legs = [1, -1].map(s => { const hip = bn(s * R.kx, 0, -.002), kn = bn(0, R.lutut - R.pinggul, 0), ft = bn(s * .003, R.buku - R.lutut, -.008); hip.add(kn); kn.add(ft); body.add(hip); return {hip, kn, ft, s}; });
    const [a, b] = this.arms, [k, l] = this.legs, tl = [body, spine, neck, head, a.sh, a.el, b.sh, b.el, k.hip, k.kn, k.ft, l.hip, l.kn, l.ft]; this.root.updateMatrixWorld(true); const rangka = new THREE.Skeleton(tl), I4 = new THREE.Matrix4();
    const jn = JENIS_BAJU[sex][baju] || 'tshirt', rmb = GAYA[sex][gaya] || GAYA[sex][0], pilih = new THREE.Color(WARNA[warna] || WARNA[1]), muda = q => pilih.clone().lerp(KW.set('#ffffff'), q), pinaf = new THREE.Color('#1f9d9a');
    /* kpl: semua yang melekat pada kepala, dibesarkan ikut nisbah kartun */
    const kpl = this.kpl = grp(); kpl.scale.setScalar(KB); head.add(kpl);
    const kain = pbr({roughness: .84, envMapIntensity: .55, side: MUTU ? THREE.FrontSide : THREE.DoubleSide}, .07, .22, .95), kulit = pbr({roughness: .66, envMapIntensity: .55}, .16, .22, .95), rambut = pbr({roughness: .58, envMapIntensity: .7, side: THREE.DoubleSide}, .05, .3, .95);
    const pasang = (q, mt) => { q.castShadow = q.receiveShadow = true; q.frustumCulled = false; return q; };
    const pakai = (n, mt = kain, w = muda(.08), tukar) => { const g = warnai(n, w, tukar); if (DI_KEPALA.has(n)) { const q = pasang(new THREE.Mesh(g, mt)); kpl.add(q); return q; } const q = pasang(new THREE.SkinnedMesh(g, mt)); this.sq.add(q); q.bind(rangka, I4); return q; };
    this.kepala = pakai('kepala', kulit); this.kepala.updateMorphTargets(); this.jala = pakai('kulit', kulit); if (!['tudung', 'bob', 'panjang'].includes(rmb)) pakai('telinga', kulit);
    pakai('kasut', pbr({roughness: .5, envMapIntensity: .7}, 0, .25, .95), null, KASUT[jn === 'sekolah' || jn === 'pinafore' ? 'hitam' : jn === 'melayu' ? 'raya' : jn === 'kurung' ? 'manis' : '']);
    const loft = pbr({map: jn === 'kurung' ? kainBunga() : null, roughness: .8, envMapIntensity: .6, side: THREE.DoubleSide}, .08, .22, .95), dua = pbr({roughness: .84, envMapIntensity: .55, side: THREE.DoubleSide}, .07, .22, .95);
    if (jn === 'tshirt') { pakai('tshirt'); pakai('seluar'); pakai('buku'); } else if (jn === 'hoodie') { pakai('hoodie'); pakai('seluargelap'); pakai('buku'); } else if (jn === 'melayu') { pakai('melayu'); pakai('seluarputih'); pakai('samping', pbr({map: kainSongket(), roughness: .5, envMapIntensity: .9, side: THREE.DoubleSide}, 0, .22, .95), null); }
    else if (jn === 'sekolah') { pakai('sekolah'); pakai('seluarbiru'); pakai('buku'); } else if (jn === 'pinafore') { pakai('pinafore', dua, pinaf); pakai('betis', kulit); } else { pakai('kurung', loft); pakai('kain', dua, muda(.05)); pakai('betis', kulit); }
    if (rmb === 'songkok') pakai('dasarasal', rambut); if (rmb === 'asal') pakai('dasarasal', rambut); if (rmb === 'tudung') { const w = jn === 'pinafore' ? new THREE.Color('#fbfbf6') : pilih.clone().lerp(KW.set('#ffe9c4'), .5); pakai('tudung', dua, w); pakai('lilit', dua, w); } else pakai(rmb, rambut, muda(.1));
    /* tocang dan ekor kuda berayun sendiri */
    this.tails = []; const ayun = (n, x, y, z, rz = 0) => { const q = grp(new THREE.Mesh(warnai(n, muda(.1)), rambut)), o = grp(q); q.scale.setScalar(S); q.children[0].castShadow = true; o.position.set(x * S, (y - .162) * S, z * S); q.rotation.z = rz; kpl.add(o); this.tails.push({g: o, x: new Spring(95, 7), z: new Spring(95, 7)}); };
    if (rmb === 'tocang') { ayun('jalin', .112, .222, -.018, .10); ayun('jalin', -.112, .222, -.018, -.10); } if (rmb === 'ekorkuda') ayun('ekor', 0, .372, -.128);
    this.muka = new Muka(sex === 'P'); this.topeng = new THREE.Mesh(topeng.clone(), pbr({map: this.muka.t, vertexColors: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: .5, envMapIntensity: .45}, .14, .12, .95)); this.topeng.receiveShadow = true; this.topeng.frustumCulled = false; this.topeng.renderOrder = 2; kpl.add(this.topeng);
    if (!Bentuk.MU) { const t = Bentuk.tompok(); this.tb = new THREE.Mesh(t.g, t.watak); this.tb.scale.set(.42, 1, .36); this.tb.renderOrder = 1.6; this.tb.frustumCulled = false; this.root.add(this.tb); }
    this.topeng.updateMorphTargets(); this.bengkak = 0; this.bv = 0; this.eks = 'biasa'; this.fr = 0;
    /* alat dan kesan */
    this.eyes = []; this.brows = []; this.smile = grp(); this.mouthO = grp(); this.mouthW = grp();
    this.sling = grp(B().add(tube([[0, -.08, 0], [0, .04, 0]], [.014, .014], 4, 10), '#7a4a22').add(tube([[0, .03, 0], [.045, .08, 0], [.052, .15, 0]], [.014, .012], 10, 10), '#7a4a22').add(tube([[0, .03, 0], [-.045, .08, 0], [-.052, .15, 0]], [.014, .012], 10, 10), '#7a4a22').mesh(licin)); this.band = grp(B().add(tube([[-.052, .145, 0], [0, .13, -1]], [.006, .006], 4, 6), '#d23a2a').add(tube([[.052, .145, 0], [0, .13, -1]], [.006, .006], 4, 6), '#d23a2a').mesh(licin)); this.sling.add(this.band); this.sling.position.set(-.02, -.245, .02); this.sling.rotation.x = PI / 2; this.sling.visible = false; a.el.add(this.sling);
    this.peluh = [[.155, .3, .15], [-.165, .28, .145], [.19, .17, .06], [-.19, .18, .055]].map(p => { const m = B().add(lathe([[0, -.02], [.0125, -.014], [.0145, -.003], [.008, .015], [0, .031]], 14), '#8fdcff').add(ball(.004, 6, 5), '#ffffff', [-.006, -.001, .012]).mesh(pbr({roughness: .1, envMapIntensity: 1}, 0, .5)); m.p0 = p; m.visible = false; m.castShadow = false; this.kpl.add(m); return m; });
    this.saji = grp(Jalan.tudungSaji()); this.saji.children[0].scale.setScalar(.72); this.saji.position.set(0, .36, -.02); this.saji.visible = false; this.kpl.add(this.saji);
    this.wau = grp(Tebuan.wau(), B().add(tube([[0, .1, 0], [.02, -.55, .1]], [.006, .006], 3, 5), '#fff6e0').mesh(licin)); this.wau.position.set(0, 2.25, -.1); this.wau.visible = false; this.sq.add(this.wau); const st = B(); for (let i = 0; i < 4; i++) { const a = i * PI / 2; st.add(new THREE.OctahedronGeometry(.045), '#ffd23f', [Math.cos(a) * .27, 0, Math.sin(a) * .27], [0, a, 0], [1, 1.3, .5]); } this.stars = st.mesh(licin); this.stars.position.y = .62; this.stars.visible = false; this.kpl.add(this.stars);
    Object.assign(this, {ph: 0, w: {run: 0, air: 0, duck: 0, hit: 0, sit: 0, cheer: 0, cuak: 0, aim: 0, shock: 0, fly: 0, diz: 0, flail: 0}, sqz: new Spring(260, 15), lean: new Spring(130, 15), yaw: new Spring(110, 15), nod: new Spring(150, 9), t: Math.random() * 9, blink: 2, bl: 0, gx: 0, gy: 0, px: 0, py: 0, vx: 0, vy: 0, step: 0});
  }
  gerak(dt, s) { Watak.prototype.gerak.call(this, dt, s); }
  /* pilih ekspresi ikut apa yang sedang berlaku, kemudian gerakkan muka dengan licin */
  update(dt, s) {
    Watak.prototype.update.call(this, dt, s); const w = this.w, f = s.faint || 0, m = this.muka;
    const e = s.nangis ? 'nangis' : s.sebak ? 'sebak' : f > .3 ? 'pengsan' : w.diz > .4 ? 'pening' : s.shock ? 'terkejut' : s.hit ? 'sakit' : s.cuak ? 'cuak' : s.aim > 0 ? 'nakal' : s.cheer ? 'gelak' : s.fly || s.air ? 'wow' : s.duck ? 'wow' : s.speed > .5 ? 'lari' : s.jongkok ? 'asyik' : s.ceria ? (this.gerakN === 'malu' ? 'ceriaMalu' : 'ceria') : this.gerakN ? this.gerakE || 'senyum' : 'senyum';
    const pantas = e === 'terkejut' || e === 'sakit' ? 26 : 9; this.eks = e;
    { const to = s.bengkak || 0, a = (to - this.bengkak) * 150 - this.bv * 13; this.bv += a * Math.min(dt, .033); this.bengkak += this.bv * Math.min(dt, .033); if (!to && Math.abs(this.bengkak) < .002) this.bengkak = this.bv = 0; }
    const kelip = this.blink < 0 ? 1 : 0; m.kelip += (kelip - m.kelip) * Math.min(1, dt * 34); this.kepala.morphTargetInfluences[0] = this.topeng.morphTargetInfluences[0] = Math.max(0, this.bengkak);
    const T = {bengkak: sat(this.bengkak)}, E = Muka.EKSP[e]; if (w.diz > .4 && f < .3 && !s.nangis) { T.dx = .9 * Math.cos(this.t * 7); T.dy = .8 * Math.sin(this.t * 7); } else if (!('dx' in E)) { T.dx = this.gx * 1.7; T.dy = (E.dy || 0) + this.gy * 1.6; }
    if (this.tb) { const h = Math.max(0, this.root.position.y); this.tb.position.y = .024 - this.root.position.y; const k = 1 / (1 + h * .5); this.tb.scale.set(.42 * k, 1, .36 * k); }
    m.ke(e, dt, pantas, T); const nampak = !Bentuk.MU ? ++this.fr % (s.jarang ? 7 : 3) === 0 && (s.jarang || !s.back) : s.jarang ? ++this.fr % 3 === 0 : s.back || s.dead || Math.cos(this.root.rotation.y) > -.55; if (nampak || ++this.fr % 10 === 0) m.lukis();
  }
}
self.Adik = Adik;
}
