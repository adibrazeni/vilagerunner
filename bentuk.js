/* Bahan kartun + pembina bentuk licin */
{
const T3 = THREE, C = T3.ShaderChunk, MU = self.MUTU ?? 2, KL = [.5, .72, 1][MU];
/* peranti lemah: bentuk bulat guna sisi lebih sedikit */
const sg = (v, m) => MU > 1 ? v : Math.max(Math.min(v, m), Math.round(v * KL));
if (MU < 2) for (const [n, f] of Object.entries({TorusGeometry: (r, t, a = 12, b = 48, c) => [r, t, sg(a, 4), sg(b, 9), c], CircleGeometry: (r, a = 32, ...q) => [r, sg(a, 8), ...q], CylinderGeometry: (a, c, h, s = 32, ...q) => [a, c, h, sg(s, 7), ...q], ConeGeometry: (r, h, s = 32, ...q) => [r, h, sg(s, 5), ...q]})) { const A = T3[n]; T3[n] = class extends A { constructor(...a) { super(...f(...a)); } }; }
// Dunia melengkung: apa yang jauh turun ke bawah ufuk. Peta bayang tidak dilengkungkan.
C.common += '\nuniform vec2 uBend; uniform float uTime;\n';
C.project_vertex = `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelMatrix * mvPosition;
#ifdef TURN
  mvPosition = jturn(mvPosition);
#endif
#ifdef STRIP
  vPz = mvPosition.z; mvPosition = jrot(mvPosition, uS.x, uS.y);
#endif
#ifndef NOBEND
  float bz = min(mvPosition.z + 4., 0.); mvPosition.y -= bz * bz * uBend.y; mvPosition.x += bz * bz * uBend.x;
#endif
mvPosition = viewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`;
C.worldpos_vertex = `
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
  vec4 worldPosition = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    worldPosition = instanceMatrix * worldPosition;
  #endif
  worldPosition = modelMatrix * worldPosition;
  #ifdef TURN
    worldPosition = jturn(worldPosition);
  #endif
  #ifdef STRIP
    worldPosition = jrot(worldPosition, uS.x, uS.y);
  #endif
#endif`;
/* Simpang: benda lepas simpang diputar mengikut arah pilihan pemain. uTurn = (z simpang, sudut jalan lama, sudut jalan baru, mod) */
const ROT = `vec4 jrot(vec4 w, float zj, float a) { float c = cos(a), s = sin(a); vec2 p = w.xz - vec2(0., zj); w.xz = vec2(p.x * c + p.y * s, -p.x * s + p.y * c) + vec2(0., zj); return w; }\n`;
const TURN = `#define TURN
attribute float aVid; uniform vec4 uTurn; uniform vec2 uVid;
` + ROT + `#define jturn(w) jturn2(w, JO)
#ifdef USE_INSTANCING
  #define JO (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).z
#else
  #define JO modelMatrix[3].z
#endif
vec4 jturn2(vec4 w, float oz) {
  bool on = uTurn.w > .5, b = on && oz < uTurn.x;
  if (b && uTurn.w < 1.5) w.y -= 900.;
  if (aVid > .5 && abs(aVid - (b ? uVid.y : uVid.x)) > .5) w.y -= 900.;
  return on ? jrot(w, uTurn.x, b ? uTurn.z : uTurn.y) : w;
}
`;
T3.ShaderLib.depth.vertexShader = '#define NOBEND\n' + T3.ShaderLib.depth.vertexShader;

const U = {uBend: {value: new T3.Vector2(0, .0013)}, uTime: {value: 0}, uTurn: {value: new T3.Vector4()}, uVid: {value: new T3.Vector2()}};
const depthT = new T3.MeshDepthMaterial({depthPacking: T3.RGBADepthPacking}); depthT.onBeforeCompile = s => { s.uniforms.uTurn = U.uTurn; s.uniforms.uVid = U.uVid; s.vertexShader = TURN + s.vertexShader; };
const ramp = new T3.DataTexture(new Uint8Array(64).map((_, i) => { const t = Math.min(1, Math.max(0, (i / 63 - .4) / .34)); return 255 * (t * t * (3 - 2 * t)); }), 64, 1, T3.RedFormat);
ramp.magFilter = ramp.minFilter = T3.LinearFilter; ramp.needsUpdate = true;

/* sway: 1 = pokok/daun ditiup angin, 2 = kain di ampaian */
function mat(o = {}, sway = 0, rim = .3, turn = 0) {
  const m = new T3.MeshToonMaterial({vertexColors: true, gradientMap: ramp, ...o});
  m.onBeforeCompile = s => {
    s.uniforms.uBend = U.uBend; s.uniforms.uTime = U.uTime;
    if (turn) { s.uniforms.uTurn = U.uTurn; s.uniforms.uVid = U.uVid; }
    if (sway) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .31;
      #else
        float ph = 0.;
      #endif
      ${sway === 1 ? `float hh = max(position.y, 0.); float w = hh * hh * .0032 + hh * .012;
        transformed.x += sin(uTime * 1.5 + ph + position.z * .5) * w; transformed.z += sin(uTime * 1.9 + ph + position.x * .8) * w * .7;`
      : `float hang = clamp((2.35 - position.y) / 1.2, 0., 1.);
        transformed.z += sin(uTime * 3.4 + position.x * 2.1 + ph) * .16 * hang * hang; transformed.x += sin(uTime * 2.1 + ph) * .05 * hang;`}`);
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float rim = pow(1. - max(dot(normalize(vViewPosition), normal), 0.), 2.6);
      gl_FragColor.rgb += rim * ${rim.toFixed(2)} * (diffuseColor.rgb * .8 + vec3(.12, .13, .1));`);
  };
  if (turn) { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.vertexShader = TURN + s.vertexShader; }; }
  m.customProgramCacheKey = () => 'k' + sway + rim + turn;
  return m;
}

/* bahan watak: PBR lembut, kulit ada cahaya hangat menembusi tepi bayang */
function pbr(o = {}, skin = 0, rim = .25, tone = 0) {
  const {roughness, envMapIntensity, metalness, ...or} = o, m = MU ? new T3.MeshStandardMaterial({vertexColors: true, roughness: .8, envMapIntensity: .55, ...o}) : new T3.MeshLambertMaterial({vertexColors: true, ...or});
  m.onBeforeCompile = s => {
    s.uniforms.uBend = U.uBend; s.uniforms.uTime = U.uTime;
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      #if NUM_DIR_LIGHTS > 0
        float nl = dot(normal, directionalLights[0].direction);
        outgoingLight += diffuseColor.rgb * vec3(.62, .2, .1) * ${skin.toFixed(2)} * smoothstep(-.6, .05, nl) * (1. - smoothstep(.05, .75, nl));
      #endif
      ${tone && MU ? 'outgoingLight += reflectedLight.directDiffuse * .16 - reflectedLight.indirectDiffuse * .3;' : ''}
      float rim = pow(1. - max(dot(normalize(vViewPosition), normal), 0.), 3.);
      outgoingLight += rim * ${rim.toFixed(2)} * (diffuseColor.rgb + vec3(.1, .12, .14));
      ${tone ? 'outgoingLight *= ' + tone.toFixed(2) + '; outgoingLight = outgoingLight * (1. + outgoingLight * .12) / (1. + outgoingLight * .36);' : ''}
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'p' + skin + '_' + rim + '_' + tone;
  return m;
}
const v3 = (x, y, z) => new T3.Vector3(x, y, z);
/* kotak bucu bulat, normal licin */
function rbox(w, h, d, r = .06) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  if (!MU && Math.min(w, h, d) < .3) return new T3.BoxGeometry(w, h, d);
  const q = Math.min(w, h, d) < (MU ? .2 : .5) ? 3 : 6, c = q === 3 ? [-1, 0, 0, 1] : [-1, -.55, 0, 0, 0, .55, 1], sg = q === 3 ? [-1, -1, 1, 1] : [-1, -1, -1, 0, 1, 1, 1];
  const g = new T3.BoxGeometry(1, 1, 1, q, q, q), p = g.attributes.position, n = g.attributes.normal, v = v3();
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map(a => Math.round((a + .5) * q)), hf = [w, h, d].map(a => a / 2 - r);
    v.set(c[k[0]], c[k[1]], c[k[2]]).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    p.setXYZ(i, ...k.map((q, a) => sg[q] * hf[a] + v.getComponent(a) * r));
  }
  return g;
}
const ball = (r = 1, a = 20, b = 14) => new T3.SphereGeometry(r, sg(a, 6), sg(b, 4));
const caps = (r, l, a = 14) => new T3.CapsuleGeometry(r, l, sg(a > 8 ? 6 : 3, 2), sg(a, 6));
const plank = (w, h, d) => new T3.BoxGeometry(w, h, d);
const lathe = (pts, s = 24) => new T3.LatheGeometry(new T3.SplineCurve(pts.map(p => new T3.Vector2(...p))).getPoints(sg(pts.length * 5, pts.length)), sg(s, 8));
/* tiub melengkung yang boleh menirus */
function tube(pts, rad, seg = 16, side = 10) {
  seg = pts.length < 3 && rad.length < 3 ? Math.min(seg, 1 + (MU << 3)) : sg(seg, Math.max(4, rad.length)); side = sg(side, 5);
  const curve = new T3.CatmullRomCurve3(pts.map(p => v3(...p))), g = new T3.TubeGeometry(curve, seg, 1, side), p = g.attributes.position, c = v3(), q = v3();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; curve.getPointAt(t, c);
    const f = t * (rad.length - 1), a = Math.floor(f), r = rad[a] + ((rad[a + 1] ?? rad[a]) - rad[a]) * (f - a);
    for (let j = 0; j <= side; j++) { const k = i * (side + 1) + j; q.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, q.x, q.y, q.z); }
  }
  g.computeVertexNormals(); return g;
}
/* pelepah: lengkung ke bawah, lipatan di tengah */
function leaf(len, wid, droop, fold = .35, seg = 10, notch = 0) {
  seg = sg(seg, 2); if (notch && seg % 2) seg++;
  const pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, a = t * droop, z = len * (droop ? Math.sin(a) / droop : t), y = len * (droop ? (Math.cos(a) - 1) / droop : 0);
    const w = wid * Math.sin(Math.PI * Math.min(1, t * .92 + .08)) ** .7 * (notch && i % 2 ? 1 - notch : 1);
    pos.push(-w, y - w * fold, z, 0, y, z, w, y - w * fold, z);
    if (i < seg) { const k = i * 3; idx.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5); }
  }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* Gabung banyak bentuk jadi satu geometri berwarna */
class Build {
  constructor(ao = .25) { this.P = []; this.N = []; this.K = []; this.T = []; this.ao = ao; }
  add(g, col, pos = [0, 0, 0], rot = [0, 0, 0], sc = [1, 1, 1], col2) {
    g = g.index ? g.toNonIndexed() : g;
    if (typeof sc === 'number') sc = [sc, sc, sc];
    const m = new T3.Matrix4().compose(v3(...pos), new T3.Quaternion().setFromEuler(new T3.Euler(...rot)), v3(...sc)), nm = new T3.Matrix3().getNormalMatrix(m);
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, oc = g.attributes.ao, a = new T3.Color(col), b = col2 && new T3.Color(col2), c = new T3.Color(), v = v3(), box = b && new T3.Box3().setFromBufferAttribute(p);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); c.copy(a);
      if (b) c.lerp(b, (v.y - box.min.y) / (box.max.y - box.min.y || 1));
      v.applyMatrix4(m); this.P.push(v.x, v.y, v.z);
      if (this.ao) c.multiplyScalar(1 - this.ao * (1 - Math.min(1, Math.max(0, v.y / .7))));
      if (oc) c.multiplyScalar(oc.getX(i)); this.K.push(c.r, c.g, c.b); if (this.uv) this.T.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); this.N.push(v.x, v.y, v.z);
    }
    return this;
  }
  geo() {
    const g = new T3.BufferGeometry(), F = T3.Float32BufferAttribute;
    g.setAttribute('position', new F(this.P, 3)); g.setAttribute('normal', new F(this.N, 3)); g.setAttribute('color', new F(this.K, 3)); if (this.uv) g.setAttribute('uv', new F(this.T, 2)); return g;
  }
  mesh(m) { const o = new T3.Mesh(this.geo(), m); o.castShadow = o.receiveShadow = true; return o; }
}
const grp = (...c) => { const g = new T3.Group(); c.length && g.add(...c); return g; };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a);
/* bayang tompok: ganti peta bayang pada peranti lemah */
let tk; function tompok() {
  if (tk) return tk; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(50,30,20,.50)'); g.addColorStop(.55, 'rgba(50,30,20,.36)'); g.addColorStop(1, 'rgba(50,30,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; const bahan = turn => { const m = new T3.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}); m.onBeforeCompile = s => { s.uniforms.uBend = U.uBend; s.uniforms.uTime = U.uTime; if (turn) { s.uniforms.uTurn = U.uTurn; s.uniforms.uVid = U.uVid; s.vertexShader = TURN + s.vertexShader; } }; m.customProgramCacheKey = () => 'tompok' + turn; return m; };
  const g2 = new T3.PlaneGeometry(2, 2); g2.rotateX(-Math.PI / 2); return tk = {g: g2, dunia: bahan(1), watak: bahan(0)};
}
/* spring: ayunan rambut, kain, hempasan badan */
class Spring { constructor(k = 120, c = 12, x = 0) { this.k = k; this.c = c; this.x = x; this.v = 0; } step(to, dt) { this.v += ((to - this.x) * this.k - this.v * this.c) * dt; return this.x += this.v * dt; } }

self.Bentuk = {U, ROT, depthT, ramp, mat, pbr, rbox, plank, ball, caps, lathe, tube, leaf, Build, grp, damp, pick, rnd, Spring, v3, sg, MU, tompok, fasa: {bayang: false}};
}
