/* Watak budak kampung gaya filem animasi: rangka bersendi, animasi ikut kelajuan sebenar */
{
const {pbr, rbox, ball, caps, lathe, tube, Build, grp, damp, Spring, v3} = Bentuk;
const SKIN = '#d9925f', WARM = '#d96a48', EAR = '#c4623f', HAIR = '#33221b', CREAM = '#fff3dd';
const WARNA = ['#e2502a', '#2580c9', '#f0a51e', '#7f4cc0', '#17967f', '#e95f93'];
const HR = .36;                                                     // jejari kepala
const S = Math.sin, CO = Math.cos, PI = Math.PI, DS = THREE.DoubleSide;

function tex(w, h, draw, rx = 1, ry = 1, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const strand = tex(16, 256, (x, w, h) => { for (let y = 0; y < h; y++) { const v = 176 + 46 * S(y * .39) + 28 * S(y * 1.31 + 2) + 22 * S(y * 2.77); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, y, w, 1); } });
const weave = tex(128, 128, (x, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = (i + j) % 2; x.fillStyle = a ? '#ffffff' : '#c9c1b2'; x.fillRect(i * 32, j * 32, 32, 32); x.fillStyle = 'rgba(70,40,10,.3)'; a ? x.fillRect(i * 32, j * 32 + 28, 32, 4) : x.fillRect(i * 32 + 28, j * 32, 4, 32); x.fillStyle = 'rgba(255,255,255,.35)'; a ? x.fillRect(i * 32, j * 32 + 3, 32, 5) : x.fillRect(i * 32 + 4, j * 32, 5, 32); } }, 2, 2);
const floral = () => tex(256, 256, (x) => {
  x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  for (const [px, py, s] of [[48, 52, 1], [176, 40, .8], [112, 138, 1.1], [222, 150, .9], [36, 206, .85], [166, 226, 1]]) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
    x.save(); x.translate(px + ox, py + oy); x.scale(s, s); x.fillStyle = '#ffeeb5'; for (let i = 0; i < 5; i++) { x.rotate(PI * .4); x.beginPath(); x.ellipse(0, -15, 9, 13, 0, 0, 7); x.fill(); }
    x.fillStyle = '#d2532a'; x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); x.fillStyle = '#3c8a55'; x.beginPath(); x.ellipse(27, 21, 11, 5, .7, 0, 7); x.fill(); x.restore(); } }, 3, 1.6);
const eyeTex = tex(256, 256, (x) => {                                // anak mata coklat berkilat
  const g0 = x.createRadialGradient(128, 128, 40, 128, 128, 128); g0.addColorStop(0, '#ffffff'); g0.addColorStop(.75, '#fbf6f2'); g0.addColorStop(1, '#d9c3b8'); x.fillStyle = g0; x.fillRect(0, 0, 256, 256);
  const g = x.createRadialGradient(128, 128, 14, 128, 128, 60); g.addColorStop(0, '#3a1a0a'); g.addColorStop(.45, '#7a3f17'); g.addColorStop(.82, '#a8642a'); g.addColorStop(.93, '#4a230e'); g.addColorStop(1, '#2a130a'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 60, 0, 7); x.fill();
  x.globalAlpha = .55; const g2 = x.createRadialGradient(128, 168, 4, 128, 160, 36); g2.addColorStop(0, '#f2b05c'); g2.addColorStop(1, 'rgba(242,176,92,0)'); x.fillStyle = g2; x.beginPath(); x.arc(128, 128, 54, 0, 7); x.fill(); x.globalAlpha = 1;
  x.fillStyle = '#0c0504'; x.beginPath(); x.arc(128, 128, 32, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(150, 100, 14, 0, 7); x.fill(); x.globalAlpha = .75; x.beginPath(); x.arc(108, 154, 6, 0, 7); x.fill(); });
const skinM = pbr({roughness: .52, side: DS}, .55, .3), clothM = pbr({roughness: .86, side: DS}, .12, .22), softM = pbr({roughness: .6, side: DS}, .1, .25), hairM = pbr({roughness: .46, side: DS, map: strand, bumpMap: strand, bumpScale: 1.4, envMapIntensity: .8}, .05, .3), eyeM = pbr({roughness: .08, map: eyeTex, envMapIntensity: .55}, 0, 0), inkM = pbr({roughness: .5, side: DS}, 0, .06), weaveM = pbr({roughness: .8, map: weave}, .1, .2);

/* ---------- kepala diukir: pipi tembam, soket mata, dagu ---------- */
const bump = (d, x, y, z, w) => { const l = Math.hypot(x, y, z), k = (d.x * x + d.y * y + d.z * z) / l; return Math.exp(-(1 - k) / w); };
const headR = d => HR * (1 + (d.y > 0 ? .02 * d.y : 0)) - .012 * d.y * d.y + .034 * (bump(d, .62, -.42, .66, .07) + bump(d, -.62, -.42, .66, .07)) + .016 * bump(d, 0, -.8, .6, .04) - .026 * (bump(d, .4, .06, .9, .03) + bump(d, -.4, .06, .9, .03)) + .012 * bump(d, 0, -.38, .92, .05) - .03 * Math.max(0, -d.y - .45) * (d.z < 0 ? 1.6 : .4);
const dv = v3(0, 0, 1), headZ = (x, y) => { let z = .3; for (let i = 0; i < 8; i++) { dv.set(x, y, z).normalize(); const R = headR(dv); z = Math.sqrt(Math.max(.0004, R * R - x * x - y * y)); } return z; };
function headGeo() {
  const g = new THREE.SphereGeometry(1, 72, 54), p = g.attributes.position, d = v3(), c = new Float32Array(p.count * 3), a = new THREE.Color(SKIN), w = new THREE.Color(WARM), q = new THREE.Color(), lite = new THREE.Color('#eeb283');
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); const R = headR(d); p.setXYZ(i, d.x * R, d.y * R, d.z * R);
    q.copy(a).lerp(lite, .45 * bump(d, 0, .5, .85, .14)).lerp(w, Math.min(.72, .74 * (bump(d, .66, -.24, .7, .045) + bump(d, -.66, -.24, .7, .045)) + .4 * bump(d, 0, -.13, 1, .016))); q.toArray(c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
  const n = g.attributes.normal; for (let r = 0; r <= 54; r++) { const i = r * 73, j = i + 72, m = v3(n.getX(i) + n.getX(j), n.getY(i) + n.getY(j), n.getZ(i) + n.getZ(j)).normalize(); n.setXYZ(i, m.x, m.y, m.z); n.setXYZ(j, m.x, m.y, m.z); }
  return g;
}
/* tampalan yang ikut lengkung muka (mulut, gigi, lidah, jeragat) */
function patch(f, off, nu = 26, nv = 8) { const p = [], id = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y] = f(i / nu * 2 - 1, j / nv); p.push(x, y, headZ(x, y) + off); if (i < nu && j < nv) { const k = j * (nu + 1) + i; id.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; }
const M0 = -.142, MW = .108, mTop = u => M0 + .03 * u * u, mBot = u => mTop(u) - .088 * Math.sqrt(Math.max(0, 1 - u * u));
const line = (f, r, n = 14) => { const p = []; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n * 2 - 1); p.push([x, y, headZ(x, y) + .003]); } return tube(p, r, 26, 7); };

/* ---------- rambut: jambak menirus yang mengikut bentuk kepala ---------- */
const dir = (az, el) => v3(S(az) * CO(el), S(el), CO(az) * CO(el));
function clump(b, az0, el0, az1, el1, lift, r, tip = 0, col = HAIR) {
  const a = dir(az0, el0), c = dir(az1, el1), pts = [], q = v3();
  for (let i = 0; i <= 5; i++) { const t = i / 5; q.copy(a).lerp(c, t).normalize().multiplyScalar(HR + .012 + lift * S(PI * Math.min(1, t * .8 + .1)) + tip * t * t); pts.push([q.x, q.y, q.z]); }
  const g = tube(pts, [r * .55, r, r * .95, r * .6, .003], 14, 9), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * .5 + az1 * 1.7 + el0); b.add(g, col);
}
function skullcap(b, front, back, r = HR + .014) {                  // bahagian belakang kepala, garis rambut naik di dahi
  const T = (PI / 2) - (front + back) / 2, tilt = (front - back) / 2, g = new THREE.SphereGeometry(r, 48, 22, 0, PI * 2, 0, T), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i) * 5); b.add(g, HAIR, [0, 0, -.004], [-tilt, 0, 0], [1.02, 1, 1]);
}
const D2 = PI / 180, hairLite = pbr({roughness: .7}, 0, .1);

/* kitaran lari ikut pose kunci (fasa 0 = tapak mendarat), disambung lengkung licin berkala */
const kunci = K => { const n = K.length; return t => { t -= Math.floor(t); let i = n - 1; for (let k = 0; k < n; k++) if (K[k][0] <= t) i = k; const P = j => { const q = Math.floor(j / n), m = K[j - q * n]; return [m[0] + q, m[1]]; }, [t0, a] = P(i - 1), [t1, b] = P(i), [t2, c] = P(i + 1), [t3, d] = P(i + 2), u = (t - t1) / (t2 - t1), h = t2 - t1, m1 = (c - a) / (t2 - t0) * h, m2 = (d - b) / (t3 - t1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * c + (u3 - u2) * m2; }; };
const LARI = {
  pinggul: kunci([[0, .54], [.14, .16], [.34, -.5], [.46, -.42], [.62, .3], [.8, 1.06], [.91, .86]]),   // + = peha ke depan
  lutut: kunci([[0, .24], [.13, .56], [.32, .16], [.46, 1.2], [.6, 1.85], [.78, 1.4], [.91, .5]]),
  tapak: kunci([[0, -.14], [.08, .02], [.2, .12], [.34, .78], [.46, 1.35], [.62, 1.75], [.8, .55], [.91, -.12]]),   // sudut tapak kaki di dunia
  badan: kunci([[0, -.05], [.12, -.062], [.24, -.035], [.36, .03], [.43, .045], [.5, -.05], [.62, -.062], [.74, -.035], [.86, .03], [.93, .045]]),
};
class Watak {
  constructor({sex = 'L', gaya = 0, warna = 0, baju = 0} = {}) {
    if (self.Adik) return new Adik({sex, warna, baju, gaya});
    const col = WARNA[warna] || WARNA[0], girl = sex === 'P', tunic = girl && baju, sampin = !girl && baju, tudung = girl && gaya, B = () => new Build(0), H = () => { const b = new Build(0); b.uv = 1; return b; };
    const shade = k => '#' + new THREE.Color(col).multiplyScalar(k).getHexString(), dark = shade(.5), jeans = girl ? '#4a5f8c' : '#46566b', pant = baju ? (sampin ? col : dark) : jeans, long = baju || tudung, X = [PI / 2, 0, 0];
    const ring = (b, r, t, c, y, sz = .84, seg = 40) => b.add(new THREE.TorusGeometry(r, t, 10, seg), c, [0, y, 0], X, [1, sz, 1]);
    this.root = grp(); this.sq = grp(); this.root.add(this.sq); const body = this.body = grp(), spine = this.spine = grp(), neck = this.neck = grp(); this.sq.add(body); body.add(spine);

    /* ---- badan & baju ---- */
    body.add(B().add(ball(.178, 28, 20), pant, [0, -.03, 0], [0, 0, 0], [1.03, .72, .9]).mesh(clothM));
    if (tunic) {
      const g = lathe([[.292, -.2], [.27, -.1], [.225, .03], [.202, .16], [.196, .26], [.15, .335], [.09, .372]], 40), k = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3));
      const m = new THREE.Mesh(g, pbr({map: Watak.fl ??= floral(), roughness: .8, side: DS}, .12, .22)); m.scale.z = .86; m.castShadow = m.receiveShadow = true; spine.add(m); const t = B(); ring(t, .291, .016, '#ffd873', -.195, .86); ring(t, .094, .017, '#ffd873', .368, .9); spine.add(t.mesh(softM));
    } else if (sampin) {
      const t = B().add(lathe([[.212, -.1], [.212, .02], [.203, .16], [.2, .26], [.155, .335], [.095, .37]], 40), col, [0, 0, 0], [0, 0, 0], [1, 1, .86]).add(rbox(.05, .19, .02, .009), shade(.82), [0, .235, .168], [-.1, 0, 0]).add(rbox(.085, .085, .02, .009), shade(.86), [.1, .2, .152], [0, .42, 0]).add(rbox(.09, .02, .024, .009), shade(.7), [.1, .245, .153], [0, .42, 0]);
      ring(t, .094, .026, shade(.85), .372, .92); for (let i = 0; i < 3; i++) t.add(ball(.0135, 12, 10), '#ffd34d', [0, .3 - i * .055, .181 - i * -.002]); spine.add(t.mesh(clothM));
      const k = B().add(lathe([[.272, -.2], [.264, -.09], [.24, .02], [.214, .07]], 40), '#3b1f5e', [0, 0, 0], [0, 0, 0], [1, 1, .88]); for (const [y, q, r] of [[-.19, .273, .012], [-.158, .271, .007], [-.03, .254, .007], [.04, .234, .011]]) ring(k, q, r, '#f0bd3a', y, .88); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.add(new THREE.OctahedronGeometry(.026), '#f0bd3a', [S(a) * .264, -.095, CO(a) * .233], [0, a, 0], [.8, 1.3, .3]); } body.add(k.mesh(softM));
    } else {                                                         // jaket terbuka, baju putih di dalam, beg anyaman
      spine.add(B().add(lathe([[.188, -.13], [.192, .0], [.186, .16], [.18, .25], [.14, .33], [.088, .365]], 36), CREAM, [0, 0, 0], [0, 0, 0], [1, 1, .85]).add(rbox(.1, .012, .02, .005), '#f0a51e', [0, .1, .162]).add(new THREE.CircleGeometry(.036, 24, 0, PI), '#e2502a', [0, .106, .164]).add(rbox(.13, .012, .02, .005), '#4c9a5a', [0, .082, .162]).mesh(clothM));
      const gap = .46, prof = [[.226, -.13], [.232, -.02], [.222, .12], [.212, .24], [.168, .335], [.108, .375]].map(p => new THREE.Vector2(...p)), jk = B().add(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(24), 44, gap, PI * 2 - gap * 2), col, [0, 0, 0], [0, 0, 0], [1, 1, .87]);
      jk.add(new THREE.TorusGeometry(.227, .03, 12, 44, PI * 2 - gap * 2), shade(.78), [0, -.125, 0], [PI / 2, 0, PI / 2 + gap], [1, .87, 1.05]);
      for (const s of [1, -1]) { jk.add(tube(prof.map(p => [s * S(gap) * p.x, p.y, CO(gap) * p.x * .87]), [.014, .016, .014], 16, 8), shade(.85)); jk.add(tube([[s * .112, .3, .13], [s * .118, .37, .06], [s * .08, .4, -.045]], [.022, .032, .026], 12, 10), shade(.8)).add(rbox(.095, .1, .026, .012), shade(.9), [s * .15, -.015, .148], [0, s * .75, 0]).add(rbox(.1, .034, .032, .012), shade(.75), [s * .151, .03, .15], [0, s * .75, 0]); jk.add(tube([[s * .115, .36, -.05], [s * .137, .345, .085], [s * .158, .19, .152], [s * .188, .02, .125], [s * .19, -.04, -.06]], [.021, .021, .021], 22, 8), '#8a5730'); } jk.add(tube([[-.08, .4, -.045], [0, .41, -.07], [.08, .4, -.045]], [.026, .03, .026], 10, 10), shade(.8));
      spine.add(jk.mesh(clothM));
      const bg = H().add(rbox(.29, .3, .15, .06), '#d79a4d', [0, .12, -.255]); { const u = bg.T, P = bg.P; for (let i = 0; i < P.length / 3; i++) { u[i * 2] = (P[i * 3] + P[i * 3 + 2]) * 5; u[i * 2 + 1] = P[i * 3 + 1] * 5; } } spine.add(bg.mesh(weaveM));
      spine.add(B().add(rbox(.3, .13, .165, .055), '#8a5730', [0, .225, -.257]).add(rbox(.045, .13, .02, .009), '#b5763f', [0, .145, -.338]).add(ball(.018, 14, 10), '#ffd34d', [0, .1, -.35], [0, 0, 0], [1, 1, .5]).add(rbox(.2, .1, .05, .024), '#c4843f', [0, .035, -.335]).add(tube([[-.05, .28, -.24], [0, .335, -.24], [.05, .28, -.24]], [.012, .012], 10, 8), '#8a5730').mesh(softM));
      if (!girl) { const g = B(); g.add(tube([[0, -.09, 0], [0, .03, 0]], [.015, .015], 4), '#7a4a22').add(tube([[0, .02, 0], [.045, .07, 0], [.05, .13, 0]], [.014, .012], 8), '#7a4a22').add(tube([[0, .02, 0], [-.045, .07, 0], [-.05, .13, 0]], [.014, .012], 8), '#7a4a22').add(tube([[.05, .12, 0], [.03, .0, -.03], [-.03, .0, -.03], [-.05, .12, 0]], [.008, .008], 14, 6), '#c0392b'); const m = g.mesh(softM); m.position.set(.2, .02, -.29); m.rotation.set(0, .5, -.35); spine.add(m); }
    }

    /* ---- kepala ---- */
    neck.position.y = .36; spine.add(neck); neck.add(B().add(caps(.075, .08, 18), '#cc8250', [0, .0, 0]).mesh(skinM));
    const head = this.head = grp(); head.position.y = .335; neck.add(head); const hm = new THREE.Mesh(Watak.hg ??= headGeo(), skinM); hm.castShadow = hm.receiveShadow = true; head.add(hm);
    const f = B().add(ball(.04, 24, 18), '#dc7a50', [0, -.052, headZ(0, -.052) + .016], [0, 0, 0], [1.18, .86, .85]).add(ball(.022, 14, 10), '#d57549', [.034, -.06, headZ(.034, -.06) + .006]).add(ball(.022, 14, 10), '#d57549', [-.034, -.06, headZ(-.034, -.06) + .006]);
    if (!tudung) for (const s of [1, -1]) f.add(ball(.09, 24, 18), '#d9875a', [s * .378, -.055, -.015], [0, s * .3, s * -.12], [.42, 1.05, .82], '#d07048').add(new THREE.TorusGeometry(.068, .019, 12, 28), '#dc8a5c', [s * .402, -.052, -.004], [0, s * PI / 2 - s * .35, 0], [.85, 1.08, 1]).add(ball(.05, 18, 14), EAR, [s * .398, -.058, .004], [0, s * .3, 0], [.35, 1, .8]);
    if (!girl) for (const [x, y] of [[.13, -.075], [.16, -.095], [.185, -.07], [.155, -.055], [.118, -.1]]) for (const s of [1, -1]) f.add(ball(.0062, 8, 6), '#b5603a', [s * x, y + s * .004, headZ(x, y) + .001], [0, s * .5, 0], [1, 1, .3]);
    head.add(f.mesh(skinM));

    /* mata: bebola, kelopak yang betul-betul menutup */
    const ER = .09; Watak.eg ??= (() => { const g = new THREE.SphereGeometry(ER, 36, 28), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) > 0 ? p.getX(i) / ER * .5 + .5 : .02, p.getY(i) / ER * .5 + .5); const c = new Float32Array(p.count * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; })();
    this.eyes = [1, -1].map(s => {
      const g = grp(), e = new THREE.Mesh(Watak.eg, eyeM), lid = grp(), low = grp(); g.add(e, lid, low);
      lid.add(B().add(new THREE.SphereGeometry(ER * 1.07, 32, 14, 0, PI * 2, 0, PI / 2), '#cf8152').mesh(skinM)); const la = B().add(new THREE.TorusGeometry(ER * 1.075, girl ? .0085 : .0062, 8, 30, PI), '#1c100c', [0, 0, 0], [PI / 2, 0, 0]);
      if (girl) for (const [a, l] of [[.32, .036], [.62, .033], [.94, .026]]) { const q = s > 0 ? a : PI - a, x = CO(q) * ER * 1.07, z = S(q) * ER * 1.07; la.add(tube([[x, 0, z], [x * 1.16 + s * .006, .008, z * 1.12], [x * 1.22 + s * l * .5, l * .8, z * 1.16]], [.0075, .005, .001], 8, 6), '#1c100c'); }
      lid.add(la.mesh(inkM)); low.add(B().add(new THREE.SphereGeometry(ER * 1.05, 32, 10, 0, PI * 2, PI * .5, PI * .5), '#d98a5b').mesh(skinM)); low.rotation.x = .62;
      g.position.set(s * .136, .024, headZ(.136, .024) - .05); g.rotation.set(-.03, s * .27, 0); g.scale.set(1, 1.1, .86); head.add(g); return {g, e, lid, s};
    });
    this.brows = [1, -1].map(s => { const y0 = .156, m = B().add(tube([[s * -.066, -.012, .0], [s * -.03, .012, .012], [s * .02, .016, .01], [s * .07, -.014, -.018]], girl ? [.008, .0135, .011, .003] : [.013, .021, .017, .005], 18, 9), HAIR, [0, 0, 0], [0, 0, 0], [1, 1, .7]).mesh(hairLite); m.position.set(s * .142, y0, headZ(.142, y0) + .01); m.rotation.set(-.42, s * .36, 0); m.y0 = y0; head.add(m); return m; });
    /* senyum lebar bergigi, dan mulut terkejut */
    const sm = B().add(patch((u, v) => [u * MW, mTop(u) + (mBot(u) - mTop(u)) * v], .0015), '#4a1212').add(patch((u, v) => [u * MW * .86, mTop(u * .86) - .001 - .024 * v * Math.sqrt(1 - u * u * .85)], .0045, 24, 3), '#fffaf2').add(patch((u, v) => [u * MW * .56, mBot(u * .56) + .004 + (.034 * Math.sqrt(1 - u * u)) * (1 - v)], .003, 18, 5), '#dd6256');
    this.smile = grp(sm.mesh(inkM), B().add(line(u => [u * (MW + .004), mTop(u) + .002], [.003, .0065, .0065, .003]), '#b0583a').add(line(u => [u * (MW + .002), mBot(u) - .003], [.002, .0075, .0085, .0075, .002]), '#c9694a').mesh(skinM)); const mo = B().add(patch((u, v) => { const a = (u + 1) * PI, r = v; return [S(a) * .047 * r, -.175 + CO(a) * .05 * r]; }, .002, 28, 5), '#4a1212').add(patch((u, v) => [u * .026, -.207 + .02 * Math.sqrt(1 - u * u) * (1 - v)], .004, 12, 4), '#dd6256').add(line(u => { const a = (u + 1) * PI; return [S(a) * .049, -.175 + CO(a) * .052]; }, [.006, .006], 24), '#b0583a').mesh(inkM); this.mouthO = mo; head.add(this.smile, mo); mo.visible = false;

    /* ---- rambut ---- */
    this.tails = []; const tail = (parent, m, x, y, z, k = 90, c = 7) => { const g = grp(m); g.position.set(x, y, z); parent.add(g); this.tails.push({g, x: new Spring(k, c), z: new Spring(k, c)}); };
    if (tudung) {
      const hood = B().add(new THREE.SphereGeometry(.405, 52, 30, 0, PI * 2, 0, 2.23), col, [0, .012, -.045], [-PI / 2, 0, 0], [1.02, 1, 1.02]), rim = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * PI * 2; rim.push([S(a) * .318, .012 + CO(a) * .32, .2 - .012 * S(a) * S(a)]); }
      hood.add(tube(rim, [.04, .04], 60, 14), col).add(tube(rim.map(([x, y, z]) => [x * .925, y * .925, z + .012]), [.024, .024], 60, 10), shade(.72)); head.add(hood.mesh(clothM));
      const cape = B().add(lathe([[.34, -.2], [.325, -.1], [.27, .02], [.215, .12], [.2, .2]], 44), col, [0, 0, 0], [0, 0, 0], [1, 1, .9]); ring(cape, .339, .013, '#ffd873', -.197, .9); for (const [a0, a1] of [[-.5, .15], [-.15, .55], [2.6, 3.3], [3.5, 2.95]]) cape.add(tube([[S(a0) * .235, .1, CO(a0) * .215], [S((a0 + a1) / 2) * .285, .0, CO((a0 + a1) / 2) * .256], [S(a1) * .33, -.13, CO(a1) * .297]], [.006, .02, .008], 14, 8), shade(.9)); cape.add(ball(.026, 18, 14), '#ffd34d', [.05, .085, .25], [0, 0, 0], [1, 1, .6]); neck.add(cape.mesh(clothM));
      tail(neck, B().add(tube([[0, .05, 0], [0, -.1, -.04], [0, -.26, -.035], [0, -.37, -.01]], [.13, .19, .15, .012], 18, 20), col, [0, 0, 0], [0, 0, 0], [1, 1, .3]).mesh(clothM), 0, .03, -.27, 70, 6);
    } else {
      const h = H();
      if (girl) {                                                    // belah tepi, disikat ke tocang
        skullcap(h, 42 * D2, -40 * D2); const P = .22;
        for (const s of [1, -1]) { for (let i = 0; i < 7; i++) { const t = i / 6; clump(h, P * (1 - t) + s * .04, (62 + 24 * t) * D2, s * (1.18 + t * 1.15), (6 - t * 30) * D2, .032, .062); } for (let i = 0; i < 4; i++) clump(h, PI + s * (.05 + i * .06), (78 - i * 26) * D2, s * (2.05 + i * .03), (-22 - i * 5) * D2, .026, .06); }
        clump(h, P, 60 * D2, -1.02, 12 * D2, .062, .066, .0); clump(h, P, 66 * D2, -.7, 30 * D2, .066, .062, .01); clump(h, P + .05, 58 * D2, .98, 16 * D2, .054, .058); clump(h, P + .1, 64 * D2, 1.0, 28 * D2, .05, .058); clump(h, -1.1, 14 * D2, -1.2, -16 * D2, .012, .02, .012); clump(h, 1.12, 14 * D2, 1.24, -16 * D2, .012, .02, .012);
        for (const s of [1, -1]) { const t = H(); for (let i = 0; i < 6; i++) { const r = .064 - i * .0055, y = -.045 - i * .068; for (const q of [1, -1]) { const g = ball(1, 16, 12), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getY(k), uv.getX(k) * 2); t.add(g, HAIR, [q * r * .42, y - (q > 0 ? .034 : 0), 0], [0, 0, q * .62], [r * .72, r * 1.05, r * .82]); } } t.add(tube([[0, -.44, 0], [0, -.5, .01], [.012, -.555, .02]], [.026, .042, .003], 10, 10), HAIR);
          const rb = B().add(new THREE.TorusGeometry(.03, .016, 10, 20), col, [0, -.44, 0], X); for (const q of [1, -1]) rb.add(ball(.05, 18, 14), col, [q * .055, .0, .03], [0, 0, q * .45], [1.15, .78, .5]).add(tube([[0, 0, .03], [q * .035, -.05, .045], [q * .05, -.095, .04]], [.012, .02, .012], 8, 8), shade(.85)); rb.add(ball(.026, 14, 10), shade(.8), [0, 0, .045]); tail(head, grp(t.mesh(hairM), rb.mesh(softM)), s * .345, -.13, -.13); }
      } else if (gaya) {                                             // songkok
        skullcap(h, 38 * D2, -36 * D2); for (let i = 0; i < 14; i++) { const a = PI + (i - 6.5) * .235; clump(h, a, 20 * D2, a, (-34 - 5 * CO((i - 6.5) * .4)) * D2, .014, .044); } for (const s of [1, -1]) for (let i = 0; i < 3; i++) clump(h, s * (1.25 + i * .16), 26 * D2, s * (1.2 + i * .19), (-2 - i * 9) * D2, .012, .036);
        const sk = B().add(lathe([[.34, 0], [.338, .05], [.322, .15], [.304, .195], [.284, .208], [0, .212]], 52), '#1b1a22', [0, .16, -.02], [-.13, 0, 0], [1, 1, 1.04]).add(new THREE.TorusGeometry(.342, .011, 10, 52), '#d8a637', [0, .167, -.02], [PI / 2 - .13, 0, 0], [1, 1.04, 1]).add(tube([[-.3, .36, .05], [0, .372, .1], [.3, .36, .05]].map(([x, y, z]) => [x * .8, y + .01, z - .05]), [.004, .005, .004], 16, 6), '#3a3846'); head.add(sk.mesh(clothM));
      } else {                                                       // sisir tepi, hujung terpacak
        skullcap(h, 42 * D2, -38 * D2);
        for (let i = 0; i < 13; i++) { const a = PI + (i - 6) * .27; clump(h, a * .985, 58 * D2, a, (-6 - (i % 2) * 7) * D2, .034, .062, .004); clump(h, a + .12, 10 * D2, a + .1, (-37 - 4 * CO((i - 6) * .4)) * D2, .02, .05, .006); }
        for (const s of [1, -1]) for (let i = 0; i < 4; i++) clump(h, s * (1.08 + i * .18), 38 * D2, s * (1.16 + i * .2), (2 - i * 8 + (i ? 0 : -8)) * D2, .02, .042, .004);
        for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const u = i / 5; clump(h, -1.15 + u * .35 - r * .42, (46 + r * 9 + u * 6) * D2, -.55 + u * 1.75 + (r - 1) * .12 * (u - .3), (30 + r * 12 - u * 7 + (i % 2) * 5) * D2, .05 + r * .014, .066 - r * .003, .022 + (i % 3) * .016 + r * .006); }
        for (const [a0, e0, a1, e1, l, t] of [[2.6, 70, 2.2, 52, .07, .09], [-2.7, 72, -2.5, 50, .07, .1], [PI, 66, 3.3, 42, .06, .08], [1.7, 74, 1.5, 48, .08, .09], [-1.7, 70, -1.55, 46, .05, .06]]) clump(h, a0, e0 * D2, a1, e1 * D2, l, .055, t);
      }
      head.add(h.mesh(hairM));
    }

    /* ---- tangan berjari ---- */
    this.arms = [1, -1].map(s => {
      const sh = grp(), el = grp(); sh.position.set(s * .19, .285, 0); el.position.y = -.155; sh.add(el); spine.add(sh); const up = B(), lo = B(), hd = B(), cl = baju || tudung || !baju ? col : col;
      up.add(tube([[-s * .03, .03, 0], [0, -.05, 0], [0, -.165, 0]], [.062, .084, .072], 10, 18), cl).add(ball(.07, 18, 14), cl, [0, -.155, 0]);
      const cuffY = long ? -.135 : -.085; lo.add(tube([[0, .02, 0], [0, cuffY * .5, 0], [0, cuffY, 0]], long ? [.07, .072, .078] : [.071, .068, .066], 8, 18), cl); lo.add(new THREE.TorusGeometry(long ? .074 : .062, long ? .013 : .018, 10, 26), long ? '#ffd873' : shade(.78), [0, cuffY, 0], X).add(caps(.043, .1, 16), SKIN, [0, -.11, 0]);
      hd.add(ball(.058, 22, 16), SKIN, [0, -.19, .004], [0, 0, 0], [.74, 1.02, .98]); for (let i = 0; i < 4; i++) { const z = .036 - i * .0245, l = [.92, 1, .96, .8][i]; hd.add(tube([[-s * .0, -.215, z], [s * .006, -.258 - .012 * l, z], [-s * .022, -.28 * (.94 + .06 * l), z], [-s * .045, -.258, z]], [.0185, .018, .0165, .013], 10, 9), SKIN).add(ball(.0135, 10, 8), '#e08a62', [-s * .045, -.258, z]); } hd.add(tube([[-s * .01, -.165, .045], [-s * .02, -.198, .078], [-s * .03, -.236, .074]], [.022, .02, .015], 10, 10), SKIN).add(ball(.0155, 10, 8), '#e08a62', [-s * .03, -.236, .074]);
      sh.add(up.mesh(clothM)); el.add(lo.mesh(clothM), hd.mesh(skinM)); return {sh, el, s};
    });
    /* ---- seluar longgar & kasut tebal ---- */
    this.legs = [1, -1].map(s => {
      const hip = grp(), kn = grp(), ft = grp(); hip.position.set(s * .092, -.05, 0); kn.position.y = -.185; ft.position.y = -.2; hip.add(kn); kn.add(ft); body.add(hip); const c2 = '#' + new THREE.Color(pant).multiplyScalar(.75).getHexString();
      hip.add(B().add(tube([[0, .04, 0], [0, -.06, 0], [0, -.19, 0]], [.088, .098, .088], 10, 20), pant).add(ball(.086, 18, 14), pant, [0, -.185, .002]).mesh(clothM));
      kn.add(B().add(tube([[0, .01, 0], [0, -.07, 0], [0, -.13, 0], [0, -.165, 0]], [.086, .09, .093, .07], 12, 20), pant).add(new THREE.TorusGeometry(.068, .018, 10, 26), baju ? '#ffd873' : c2, [0, -.16, 0], X).add(caps(.045, .04, 14), baju ? SKIN : CREAM, [0, -.18, 0]).mesh(clothM));
      const u = baju ? '#4a3040' : girl ? shade(.9) : '#7a4b32', lt = '#fff8ea', sh = B(); sh.add(ball(.09, 26, 18), u, [0, .012, -.012], [0, 0, 0], [.86, .78, 1.02]).add(ball(.085, 26, 18), u, [0, -.014, .075], [0, 0, 0], [.94, .62, 1.12]).add(ball(.078, 24, 16), lt, [0, -.026, .128], [0, 0, 0], [1.06, .56, .86]);
      { const pr = new THREE.Shape(); pr.absellipse(0, .115, .088, .085, 0, PI); pr.lineTo(-.076, -.04); pr.absellipse(0, -.045, .076, .066, PI, PI * 2); const e = new THREE.ExtrudeGeometry(pr, {depth: .026, bevelEnabled: true, bevelSize: .009, bevelThickness: .009, bevelSegments: 4, curveSegments: 20}); sh.add(e, lt, [0, -.031, .008], [PI / 2, 0, 0], [.98, .96, 1]); }
      sh.add(new THREE.TorusGeometry(.055, .02, 10, 24), c2, [0, .052, -.016], X).add(tube([[0, .052, .034], [0, .034, .085], [0, .01, .12]], [.026, .03, .02], 8, 10), lt, [0, 0, 0], [0, 0, 0], [1, 1, 1]); for (let i = 0; i < 3; i++) sh.add(tube([[-.042, .032 - i * .013, .052 + i * .024], [0, .068 - i * .015, .062 + i * .026], [.042, .032 - i * .013, .052 + i * .024]], [.0075, .0085, .0075], 10, 7), lt); ft.add(sh.mesh(softM)); return {hip, kn, ft, s};
    });
    /* lastik di tangan kiri, dan wau untuk terbang */
    this.sling = grp(B().add(tube([[0, -.1, 0], [0, .05, 0]], [.02, .02], 4, 10), '#7a4a22').add(tube([[0, .03, 0], [.06, .1, 0], [.07, .2, 0]], [.02, .017], 10, 10), '#7a4a22').add(tube([[0, .03, 0], [-.06, .1, 0], [-.07, .2, 0]], [.02, .017], 10, 10), '#7a4a22').mesh(softM)); this.band = grp(B().add(tube([[-.07, .19, 0], [0, .17, -1]], [.009, .009], 4, 6), '#d23a2a').add(tube([[.07, .19, 0], [0, .17, -1]], [.009, .009], 4, 6), '#d23a2a').mesh(softM)); this.sling.add(this.band); this.sling.position.set(0, -.215, .03); this.sling.rotation.x = PI / 2; this.sling.visible = false; this.arms[0].el.add(this.sling);
    /* peluh cuak, mulut herot, tudung saji perisai */
    this.peluh = [[.2, .19, .24], [-.23, .15, .22], [.29, .05, .12], [-.31, .1, .05]].map(([x, y, z], i) => { const m = B().add(lathe([[0, -.04], [.026, -.028], [.03, -.005], [.017, .03], [0, .062]], 14), '#8fdcff').add(ball(.008, 6, 5), '#ffffff', [-.012, -.002, .024]).mesh(pbr({roughness: .1, envMapIntensity: 1}, 0, .5)); m.p0 = [x, y, z]; m.visible = false; m.castShadow = false; head.add(m); return m; });
    this.mouthW = B().add(line(u => [u * .07, -.158 + .013 * S(u * 9)], [.004, .0085, .0085, .004], 24), '#6b2a20').mesh(inkM); this.mouthW.visible = false; head.add(this.mouthW);
    this.saji = Jalan.tudungSaji(); this.saji.position.set(0, .17, -.02); this.saji.visible = false; head.add(this.saji);
    this.wau = grp(Tebuan.wau(), B().add(tube([[0, .1, 0], [.02, -.62, .1]], [.006, .006], 3, 5), '#fff6e0').mesh(softM)); this.wau.position.set(0, 2.15, -.1); this.wau.visible = false; this.sq.add(this.wau);
    const st = B(); for (let i = 0; i < 4; i++) { const a = i * PI / 2; st.add(new THREE.OctahedronGeometry(.065), '#ffd23f', [CO(a) * .38, 0, S(a) * .38], [0, a, 0], [1, 1.3, .5]); }
    this.stars = st.mesh(softM); this.stars.position.y = .5; this.stars.visible = false; head.add(this.stars);
    Object.assign(this, {ph: 0, w: {run: 0, air: 0, duck: 0, hit: 0, sit: 0, cheer: 0, cuak: 0, aim: 0, shock: 0, fly: 0, diz: 0, flail: 0}, sqz: new Spring(260, 15), lean: new Spring(130, 15), yaw: new Spring(110, 15), nod: new Spring(150, 9), t: Math.random() * 9, blink: 2, bl: 0, gx: 0, gy: 0, px: 0, py: 0, vx: 0, vy: 0, step: 0});
  }
  /* s: {x, y, speed, air, duck, hit, dead, cheer, wave} */
  /* gerakan masa diam: lambai, garu kepala, malu, regang, tengok sekeliling, gelak. Setiap satu masuk dan keluar perlahan */
  gerak(dt, s) {
    const {w} = this, {sin, cos} = Math, sst = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, L = (o, x, y, z, k) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; o.rotation.z += (z - o.rotation.z) * k; };
    const kiri = this.arms[0], kanan = this.arms[1], kkn = this.legs[1], kki = this.legs[0], t = this.t;
    /* menangis: penumbuk gosok mata, bahu terhenjut */
    const cy = w.cry || 0; if (cy > .01) { const run = w.run, sob = Math.abs(sin(t * 7.5)) ** 3; for (const A of this.arms) { const k = cy * (.12 + .88 * sst(-.15, .45, A.s * sin(t * 1.9))) * (A.s > 0 ? 1 : 1 - run * .85), g = sin(t * 11 + A.s) * .07; L(A.sh, -1.72 + g, -A.s * .3, A.s * (.2 + g), k); L(A.el, -1.2 - g, 0, 0, k); } this.spine.rotation.x += cy * (.12 + sob * .1); this.neck.rotation.x += cy * (.22 - sob * .16) * (1 - run * .7); this.neck.rotation.z += cy * .12 * sin(t * 3.7); }
    /* cangkung main pasir */
    const jg = w.jong; if (jg > .005) { const g = t * 4.2; this.body.position.y += ((this.U?.badan ?? .5) * .42 - this.body.position.y) * jg; for (const K of this.legs) { L(K.hip, -1.86, K.s * -.1, K.s * .42, jg); K.kn.rotation.x += (2.42 - K.kn.rotation.x) * jg; K.ft.rotation.x += (-.56 - K.ft.rotation.x) * jg; K.ft.rotation.z *= 1 - jg; } this.spine.rotation.x += jg * .46; this.neck.rotation.x += jg * .16; this.neck.rotation.z += jg * .08 * sin(t * 1.3); L(kanan.sh, -.62 + .12 * sin(g), .25 * cos(g), -.05, jg); L(kanan.el, -.18, 0, 0, jg); L(kiri.sh, -.85 + .05 * sin(t * 2), 0, .18, jg); L(kiri.el, -.35 - .25 * Math.abs(sin(t * 2.1)), 0, 0, jg); }
    const boleh = s.hidup && !s.cheer && !s.dead && s.speed < .5; this.gd = damp(this.gd || 0, boleh ? 1 : 0, 6, dt); if (!s.hidup && this.gd < .01) { this.gerakN = null; this.gt = -.9; return; }
    const SENARAI = ['lambai', 'garu', 'malu', 'regang', 'tengok', 'geli', 'joget', 'bintang', 'pinggang'], LAMA = {joget: 4.6, bintang: 2.6, pinggang: 3.6, lambai: 2.6, garu: 3.4, malu: 4.2, regang: 4.4, tengok: 3.2, geli: 2.4};
    this.gt = (this.gt ?? -.9) + dt; if (!this.gerakN && this.gt > 0 && boleh) { this.gi = this.gi === undefined ? Math.random() * 9 | 0 : (this.gi + 1 + (Math.random() * 3 | 0)) % 9; this.gerakN = s.paksa || SENARAI[this.gi]; this.gt = 0; }
    if (s.paksa !== undefined && s.gt !== undefined) { this.gerakN = s.paksa; this.gt = s.gt; this.gd = 1; }
    /* berat badan beralih kiri kanan supaya tak tegak kaku */
    const diam = this.gd * (1 - w.run), ay = sin(t * .9), hp = diam * .06 * ay; this.body.position.x = hp * .55; this.body.rotation.z += hp; this.spine.rotation.z -= hp * 1.5; this.neck.rotation.z += hp * .9; for (const K of this.legs) { K.hip.rotation.z -= hp + diam * hp * .35; const lk = Math.max(0, -K.s * ay) * diam; K.hip.rotation.x -= lk * .13; K.kn.rotation.x += lk * .26; K.ft.rotation.x -= lk * .13; }
    const n = this.gerakN; if (!n) return; const T = this.gt, D = LAMA[n]; if (T > D) { this.gerakN = null; this.gt = -(.8 + Math.random() * 1.2); return; }
    const k = sst(0, .5, T) * (1 - sst(D - .55, D, T)) * this.gd; this.gerakE = {lambai: 'senyum', garu: 'garu', malu: 'malu', regang: T < 2.9 ? 'nguap' : 'lega', tengok: 'tengok', geli: 'geli', joget: 'ceria', bintang: 'wow', pinggang: 'ceria'}[n]; if (T > D - .5) this.gerakE = 'senyum';
    if (n === 'lambai') { L(kanan.sh, -.25, 0, -2.0, k); L(kanan.el, 0, 0, (.25 + .42 * sin(T * 9.5)), k); this.neck.rotation.z += k * .13; this.spine.rotation.z += k * .05; }
    if (n === 'garu') { const g = sin(T * 15) * .12; L(kanan.sh, -.62, 0, -(2.72 + g * .3), k); L(kanan.el, 0, 0, -(1.72 + g), k); this.neck.rotation.x += k * .2; this.neck.rotation.z += k * .17; this.neck.rotation.y += k * .22; this.spine.rotation.z += k * .06; }
    if (n === 'malu') { const g = sin(T * 2.6); for (const A of this.arms) { L(A.sh, -.42, -A.s * .85, A.s * .06, k); L(A.el, -.72, 0, 0, k); } this.neck.rotation.x += k * .26; this.neck.rotation.y += k * (.38 + .06 * g); this.neck.rotation.z += k * .16; this.body.rotation.y += k * .2 * g; this.spine.rotation.y += k * .12 * g; kkn.hip.rotation.x += k * .1; kkn.kn.rotation.x += k * .42; kkn.ft.rotation.x += k * .38; kkn.hip.rotation.y += k * .4 * g; }
    if (n === 'regang') { const u = sst(.3, 1.5, T) * (1 - sst(2.8, 3.5, T)), c = sin((T - 1.3) * 1.9) * sst(1.2, 1.7, T) * (1 - sst(2.6, 3.0, T)); for (const A of this.arms) { L(A.sh, -.12, 0, A.s * (2.78 + .04 * sin(T * 22) * u), k * sst(.1, 1.1, T) * (1 - sst(2.9, 3.7, T))); L(A.el, 0, 0, A.s * .28, k * u); } this.spine.rotation.x -= u * k * .2; this.neck.rotation.x -= u * k * .24; this.spine.rotation.z += k * c * .22; this.body.position.y += u * k * .035; for (const K of this.legs) K.ft.rotation.x += u * k * .33; this.spine.scale.y *= 1 + u * k * .03; }
    if (n === 'tengok') { const g = sst(.3, .9, T) - 2 * sst(1.4, 2.0, T) + sst(2.5, 3.0, T); this.neck.rotation.y += k * g * .72; this.spine.rotation.y += k * g * .18; this.neck.rotation.x -= k * .05; this.gx = k * g * .5; }
    if (n === 'joget') { const b = sin(T * 7.2), c = Math.abs(sin(T * 7.2)); for (const A of this.arms) { L(A.sh, -.55 + .5 * b * A.s, 0, A.s * .55, k); L(A.el, -1.5, 0, 0, k); } this.body.position.x += k * b * .05; this.body.position.y -= k * c * .035; this.body.rotation.y += k * b * .3; this.spine.rotation.z += k * b * .12; this.neck.rotation.z -= k * b * .14; for (const K of this.legs) { const u = Math.max(0, b * K.s); K.hip.rotation.x -= k * (.12 + u * .35); K.kn.rotation.x += k * (.24 + u * .6); K.ft.rotation.x -= k * .12; } }
    if (n === 'bintang') { const u = ((T - .45) % .85) / .85, on = T > .45 && T < 2.15 ? 1 : 0, j = Math.sin(Math.PI * Math.min(1, u * 1.35)) * on, sq = on * Math.max(0, u - .74) / .26; for (const A of this.arms) { L(A.sh, -.1, 0, A.s * (.4 + 1.9 * j), k); L(A.el, 0, 0, A.s * .15, k); } this.sq.position.y += k * j * .34; this.body.position.y -= k * sq * .05; for (const K of this.legs) { K.hip.rotation.z += k * K.s * j * .5; K.hip.rotation.x -= k * sq * .4; K.kn.rotation.x += k * sq * .8; K.ft.rotation.x += k * (j * .35 - sq * .4); } }
    if (n === 'pinggang') { const b = sin(T * 2.4); for (const A of this.arms) { L(A.sh, .25, A.s * .5, A.s * .95, k); L(A.el, -.35, 0, -A.s * 1.65, k); } this.spine.rotation.x -= k * .08; this.neck.rotation.x -= k * .1; this.spine.rotation.y += k * b * .16; this.neck.rotation.y -= k * b * .1; }
    if (n === 'geli') { const g = Math.abs(sin(T * 12)); L(kanan.sh, -1.42, .5, -.12, k); L(kanan.el, -1.75, 0, 0, k); L(kiri.sh, -.5, -.9, .1, k); L(kiri.el, -.9, 0, 0, k); this.body.position.y -= k * g * .012; this.spine.rotation.x += k * (.1 + g * .05); this.neck.rotation.x += k * (.04 - g * .08); this.neck.rotation.z -= k * .12; }
  }
  update(dt, s) {
    const {w} = this; w.cry ??= 0; w.jong ??= 0; const D = (k, to, r) => w[k] = damp(w[k], to ? 1 : 0, r, dt), sin = Math.sin, cos = Math.cos; this.t += dt;
    const vx = dt ? (s.x - this.px) / dt : 0, vy = dt ? (s.y - this.py) / dt : 0; this.px = s.x; this.py = s.y; this.vx = damp(this.vx, vx, 25, dt); this.vy = vy;
    D('run', s.speed > .5 && !s.dead, 9); D('air', s.air, 18); D('duck', s.duck && !s.air, 17); D('hit', s.hit, 14); D('sit', 0, 7); D('aim', s.aim > 0, 12); D('shock', s.shock, 13); D('fly', s.fly, 8); D('cuak', s.cuak, 6); D('cry', s.nangis, 7); D('jong', s.jongkok, 6); this.back = damp(this.back || 0, s.back || 0, 6.5, dt); D('diz', s.dizzy, 7); D('flail', s.flail, 12); const fnt = s.faint || 0, fl = w.fly; D('cheer', s.cheer, 8);
    const stride = 2.5 + s.speed * .165, prev = this.ph;
    this.ph += dt * s.speed / stride * 2 * Math.PI * (1 - .75 * w.air);         // tapak kaki ikut laju jalan
    this.step = Math.floor(this.ph / Math.PI) !== Math.floor(prev / Math.PI) && !s.air && !s.dead && s.speed > 1;
    const p = this.ph, dk = w.duck, r = w.run * (1 - w.air) * (1 - fl) * (1 - dk), fz = p / (2 * PI), a = w.air * (1 - fl), idle = (1 - w.run) * (1 - fl), rise = Math.max(-1, Math.min(1, vy / 9));
    const br = sin(this.t * 2.3);
    this.root.position.set(s.x, s.y, this.root.position.z);
    if (s.land) this.sqz.v -= Math.min(5.5, s.land * .42); if (s.jump) this.sqz.v += 3.4;
    let q = 0; for (let i = 0; i < 2; i++) q = this.sqz.step(0, dt / 2); q = Math.max(-.3, Math.min(.3, q));
    this.sq.scale.set(1 - q * .5, 1 + q, 1 - q * .5);
    const ln = this.lean.step(-this.vx * .042, dt), yw = this.yaw.step(this.vx * .055, dt);
    this.sq.rotation.z = -ln * (1 - dk * .4); this.sq.rotation.y = -yw + w.hit * sin(this.t * 24) * .12;
    const wob = 1 - fnt; this.sq.rotation.z += w.diz * wob * .3 * sin(this.t * 3.4); this.sq.rotation.x = -PI / 2 * fnt + w.diz * wob * .14 * cos(this.t * 3.4) + fl * .3 - w.shock * .12; this.sq.position.y = (this.U?.baring ?? .3) * fnt;
    this.body.position.y = (this.U?.badan ?? .505) + r * LARI.badan(fz) - dk * ((this.U?.badan ?? .505) - (this.U?.duduk ?? .2)) + idle * br * .006 - w.sit * .36;
    this.body.rotation.set(-dk * .74, r * cos(p) * -.16 + dk * .3, r * sin(p) * .05 + dk * .06);
    this.spine.rotation.set(r * .2 - dk * .34 + a * (.14 - rise * .12) + w.hit * .5 - w.sit * .1 + idle * .01 * br, r * cos(p) * .34 - dk * .12, -r * sin(p) * .06 + idle * .02 * sin(this.t * 1.1));
    this.spine.scale.setScalar(1 + idle * br * .008);
    const nd = this.nod.step(-vy * .018 + r * .05 * cos(2 * p + .8), dt); this.neck.rotation.set(nd + dk * .82 - r * .14 - a * .1 + w.sit * .15 + r * .035 * cos(2 * p) - w.hit * .3, -r * cos(p) * .16 - dk * .16 + idle * sin(this.t * .6) * .16, ln * .5 + idle * .045 * sin(this.t * 1.1) + w.diz * wob * .34 * sin(this.t * 3.4 + 1) + fnt * .25); this.head.rotation.x = -w.aim * .22 - fl * .35 + w.diz * wob * .2 * cos(this.t * 3.4);
    this.spine.rotation.y += this.back * .62; this.neck.rotation.y += this.back * 1.3; this.neck.rotation.x -= Math.abs(this.back) * .06;
    this.saji.visible = !!s.saji; if (s.saji) { this.saji.rotation.y = this.t * 1.6; this.saji.scale.setScalar(1 + .03 * sin(this.t * 5)); }
    this.peluh.forEach((m, i) => { m.visible = w.cuak > .25; if (!m.visible) return; const u = (this.t * .85 + i * .27) % 1, k = Math.min(1, u * 5) * (u > .85 ? (1 - u) / .15 : 1); m.position.set(m.p0[0] * (1 + u * .12), m.p0[1] - u * u * .2, m.p0[2] + .012); m.scale.setScalar(Math.max(.01, k * w.cuak) * 1.35); });
    for (const L of this.legs) {
      const f = p + (L.s > 0 ? 0 : Math.PI), fk = f / (2 * PI);
      const h0 = -LARI.pinggul(fk), k0 = LARI.lutut(fk); let h = r * h0, k = r * k0, ft = r * Math.max(-.65, Math.min(.6, LARI.tapak(fk) - h0 - k0));
      if (L.s > 0) { h += dk * -.86; k += dk * .1; ft += dk * .12; } else { h += dk * -1.5; k += dk * 1.62; ft += dk * -.1; }
      const up = L.s > 0 ? 1 : .35; h += a * -(.35 + up * .95 * (.6 + rise * .4)); k += a * (.75 + up * .75 + rise * .2); ft += a * .45;
      h += fl * (.55 + .22 * sin(this.t * 5 + L.s * 1.4)); k += fl * (.55 + .25 * sin(this.t * 5 + L.s)); ft += fl * .5; h -= w.diz * wob * .22 * (1 + sin(this.t * 3.4 + L.s)); k += w.diz * wob * .45 * (1 + sin(this.t * 3.4 + L.s)) * .7;
      h += w.sit * -1.45; k += w.sit * .2;
      L.hip.rotation.set(h, 0, L.s * (.02 + idle * (this.U?.kangkang ?? .05) + fnt * .22 + a * .08)); L.kn.rotation.x = Math.max(.02, k); L.ft.rotation.x = ft - (h + k) * idle; if (this.U) L.ft.rotation.z = -L.hip.rotation.z * idle;
    }
    for (const A of this.arms) {
      const f = p + (A.s > 0 ? Math.PI : 0), wave = s.wave && A.s < 0 ? 1 : 0, ch = w.cheer;
      let x = r * (.2 + .74 * cos(f)) + a * (-.7 - rise * .6) + dk * (A.s > 0 ? 1.15 : -1.15) - w.sit * -.35 + idle * .05 * br, z = .1 + r * (.13 + .05 * cos(f)) + a * (.95 + rise * .35) + dk * (A.s > 0 ? .35 : 1.05) + idle * .2 + w.sit * .4 + w.hit * .9, e = -(r * (1.42 - .2 * cos(f)) + a * .5 + dk * (A.s > 0 ? .15 : .7) + idle * .22 + w.sit * .1);
      if (wave * idle > .5 && !ch) { z = 2.45; x = -.15; e = 0; }
      x += (-.2 - x) * ch; z += (2.6 + .22 * sin(this.t * 13) - z) * ch; e += (-.25 - e) * ch;
      const mix = (k, X, Z, E2) => { x += (X - x) * k; z += (Z - z) * k; e += (E2 - e) * k; };
      mix(fl, -.12, 2.72 + .06 * sin(this.t * 4), -.12); mix(w.diz * wob, -.2 + .3 * sin(this.t * 3.4 + A.s), .75 + .25 * sin(this.t * 3.4), -.3); mix(fnt, -.1, 1.25, -.2);
      A.s > 0 ? mix(w.aim, -1.62, .06, -.04) : mix(w.aim, -1.05, 1.0, -1.35 - .75 * (s.aim || 0)); mix(w.shock, -.5, 2.1 + .25 * sin(this.t * 26 + A.s), -.7);
      mix(w.flail, -1.5 + 1.15 * sin(this.t * 19 + A.s * 1.6), 1.5 + .75 * sin(this.t * 15 + A.s), -.75 + .55 * sin(this.t * 23 + A.s * 2));
      A.sh.rotation.set(x, -A.s * r * .22 * Math.max(0, -cos(f)), A.s * z); A.el.rotation.set(e, 0, wave * idle > .5 && !ch ? A.s * (.35 + .38 * sin(this.t * 8)) : 0);
    }
    this.gerak(dt, s);
    this.tails.forEach((o, i) => {                              // rambut/kain lambat sikit dari badan
      const bx = this.neck.rotation.x + this.spine.rotation.x, drag = Math.min(.95, s.speed * .042) * w.run;
      o.g.rotation.x = o.x.step(Math.max(-.2, Math.min(1.9, drag + bx * .75 - vy * .085 + r * .13 * cos(2 * p + i))), dt);
      o.g.rotation.z = o.z.step(Math.max(-1, Math.min(1, -this.vx * .11)) + r * .1 * sin(p), dt);
    });
    this.blink -= dt; if (this.blink < -.12) { this.blink = 1.6 + Math.random() * 3; if (Math.random() < .5) { this.gx = (Math.random() - .5) * .5; this.gy = (Math.random() - .5) * .2; } else this.gx = this.gy = 0; }
    this.sling.visible = w.aim > .15; this.band.scale.z = .04 + .36 * (s.aim || 0); this.wau.visible = fl > .05; this.wau.scale.setScalar(Math.max(.01, fl) * 1.15); this.wau.rotation.set(-.35 + .06 * sin(this.t * 3), 0, .1 * sin(this.t * 2.2) - ln * .6);
    const woozy = w.diz * wob > .4; if (woozy) { this.gx = .42 * cos(this.t * 7); this.gy = .34 * sin(this.t * 7); } const sad = s.nangis || w.hit > .4 || w.shock > .3 || w.cuak > .4 || w.flail > .3 || woozy, ey = fnt > .25 ? .66 : woozy ? -.3 + .2 * sin(this.t * 5) : w.aim > .5 ? -.5 : this.blink < 0 ? .62 : sad ? -1.05 : s.cheer ? -.42 : -.74;
    this.bl = damp(this.bl, ey, 38, dt); this.eyes.forEach(e => { e.lid.rotation.x = this.bl - (this.bl < 0 ? e.buka || 0 : 0); e.e.rotation.y = damp(e.e.rotation.y, this.gx - e.s * (e.y0 ?? .2), 16, dt); e.e.rotation.x = damp(e.e.rotation.x, this.gy, 16, dt); });
    this.brows.forEach((b, i) => { b.position.y = damp(b.position.y, b.y0 + (sad ? .03 : s.cheer ? .022 : .006 * sin(this.t * .9)), 14, dt); b.rotation.z = (b.z0 || 0) + (i ? 1 : -1) * (sad ? .3 : w.aim > .3 ? -.34 : .1); });
    this.mouthO.visible = (sad || a > .5) && fnt < .3 || fnt >= .3; this.mouthW.visible = !this.mouthO.visible && w.cuak > .4; this.smile.visible = !this.mouthO.visible && !this.mouthW.visible;
    this.stars.visible = w.diz > .4 || fnt > .3; this.stars.rotation.y = this.t * 3.4;
  }
}
self.Watak = Watak; self.WARNA = WARNA;
}
