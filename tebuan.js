/* Tebuan, sarang, wau dan ikon kuasa */
{
const {mat, rbox, ball, lathe, tube, Build, grp, rnd, damp, Spring} = Bentuk, S = Math.sin, CO = Math.cos, B = () => new Build(0);
const solid = mat({side: THREE.DoubleSide}, 0, .35);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), V = new THREE.Vector3();

function badan() {                                                  // depan = +z
  const b = B().add(ball(.075, 16, 12), '#2a1a12', [0, 0, .03], [0, 0, 0], [1, 1, 1.05]);
  [['#ffc21f', .082, -.055], ['#241510', .088, -.095], ['#ffc21f', .086, -.135], ['#241510', .074, -.175], ['#ffc21f', .056, -.21]].forEach(([c, r, z]) => b.add(ball(r, 16, 12), c, [0, -.012 + z * .12, z], [0, 0, 0], [1, 1, .5]));
  b.add(new THREE.ConeGeometry(.017, .11, 8), '#120a07', [0, -.045, -.285], [-Math.PI / 2 - .15, 0, 0]).add(ball(.072, 16, 12), '#ffb81a', [0, .012, .125], [0, 0, 0], [1.05, .95, .85]);
  for (const s of [1, -1]) b.add(ball(.034, 12, 10), '#ffffff', [s * .042, .034, .168], [0, 0, 0], [.95, 1.1, .6]).add(ball(.018, 10, 8), '#120a07', [s * .036, .028, .186]).add(tube([[s * .012, .058, .19], [s * .042, .078, .18], [s * .075, .09, .155]], [.007, .011, .006], 6, 6), '#120a07').add(tube([[s * .025, .07, .14], [s * .05, .14, .17], [s * .075, .16, .22]], [.006, .005, .009], 8, 6), '#120a07').add(tube([[s * .035, -.05, .05], [s * .07, -.1, .03], [s * .06, -.14, -.01]], [.008, .006, .004], 6, 5), '#120a07');
  return b.geo();
}
function sayap() { const b = B(); for (const s of [1, -1]) b.add(ball(.1, 14, 8), '#f4fbff', [s * .105, .085, -.02], [0, s * .35, s * .45], [1.05, .06, .5]).add(ball(.07, 12, 8), '#dff1fa', [s * .08, .07, -.075], [0, s * .7, s * .4], [1, .06, .5]); return b.geo(); }

/* sekawan tebuan: setiap ekor kejar titik sendiri di sekeliling sasaran */
class Kawan {
  constructor(scene, n = [8, 11, 13][Bentuk.MU]) {
    this.n = n; this.m = new THREE.InstancedMesh(badan(), solid, n); this.wm = new THREE.InstancedMesh(sayap(), mat({side: THREE.DoubleSide, transparent: true, opacity: .62, depthWrite: false}, 0, .5), n);
    for (const m of [this.m, this.wm]) { m.frustumCulled = false; scene.add(m); } this.t = rnd(0, 9); this.on = false;
    this.a = Array.from({length: n}, (_, i) => ({p: new THREE.Vector3(0, -30, 0), v: new THREE.Vector3(), a: i * 2.4, r: .55 + .45 * ((i * .618) % 1), k: rnd(.7, 1.3), s: rnd(.95, 1.35), y: 0}));
  }
  set visible(v) { this.m.visible = this.wm.visible = v && this.on; }
  at(x, y, z) { this.on = true; for (const b of this.a) { b.p.set(x + rnd(-.1, .1), y + rnd(-.1, .1), z + rnd(-.1, .1)); b.v.set(rnd(-3, 3), rnd(-1, 3), rnd(-3, 1)); } }
  /* c: pusat; sp: lebar kawanan; look: titik yang ditenung; stiff: garang */
  step(dt, cx, cy, cz, sp, lx, ly, lz, stiff = 1, open = 0, size = .8) {
    this.t += dt; const t = this.t; this.z = damp(this.z ?? size, size, 4, dt); const z1 = this.z;
    this.a.forEach((b, i) => {
      const an = b.a + t * .9 * b.k, side = i % 2 ? 1 : -1, tx = cx + (open ? side * (open + (.5 + .5 * CO(an)) * sp * b.r) : CO(an) * sp * b.r) + .18 * S(t * 7 * b.k + i), ty = cy + S(an * 1.3) * sp * b.r * .55 + .14 * S(t * 9 * b.k + i * 2), tz = cz + S(an) * sp * b.r * .5 + .12 * S(t * 6 + i), k = 38 * stiff * b.k, c = 7.5 * Math.sqrt(stiff);
      b.v.x += ((tx - b.p.x) * k - b.v.x * c) * dt; b.v.y += ((ty - b.p.y) * k - b.v.y * c) * dt; b.v.z += ((tz - b.p.z) * k - b.v.z * c) * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < .15) { b.p.y = .15; b.v.y = Math.abs(b.v.y); }
      const dx = lx - b.p.x, dy = ly - b.p.y, dz = lz - b.p.z; E.set(-Math.atan2(dy, Math.hypot(dx, dz)) * .7 + .12 * S(t * 11 + i), Math.atan2(dx, dz), -b.v.x * .06); Q.setFromEuler(E);
      this.m.setMatrixAt(i, M.compose(b.p, Q, V.setScalar(b.s * z1))); const f = S(t * 95 + i * 2); this.wm.setMatrixAt(i, M.compose(b.p, Q, V.set(b.s * z1, b.s * z1 * (.35 + f * 1.1), b.s * z1)));
    });
    this.m.instanceMatrix.needsUpdate = this.wm.instanceMatrix.needsUpdate = true;
  }
}

/* pokok dengan sarang tebuan tergantung */
class Sarang {
  constructor() {
    this.g = grp(); const b = new Build(.2); b.add(tube([[-1.9, 0, 0], [-1.8, 1.7, .05], [-1.95, 3.3, 0], [-1.7, 4.9, 0]], [.36, .24, .2, .14], 16, 14), '#7a5638', [0, 0, 0], [0, 0, 0], 1, '#94704c').add(tube([[-1.92, 2.9, 0], [-1.1, 3.55, .02], [0, 3.72, 0], [.9, 3.6, .1]], [.15, .11, .08, .03], 14, 10), '#7a5638');
    for (const [x, y, z, r, c] of [[-1.8, 5.2, 0, 1.25, '#62a83a'], [-.8, 5, .3, .9, '#579f36'], [-2.8, 4.8, .1, .95, '#519833'], [-1.6, 5.9, -.2, .85, '#79bd44'], [.75, 4.05, .1, .5, '#6bb33f'], [.2, 4.3, -.2, .55, '#5ba337']]) b.add(ball(r, 20, 14), c, [x, y, z], [0, 0, 0], [1, .82, 1], '#8fcf50');
    this.g.add(b.mesh(solid)); this.h = grp(); this.h.position.set(.1, 3.66, 0); this.g.add(this.h);
    const h = B().add(tube([[0, .06, 0], [0, -.16, 0]], [.05, .09], 4, 10), '#8a6a45'), R = [.16, .29, .37, .4, .38, .31, .2, .09]; R.forEach((r, i) => h.add(ball(1, 26, 12), i % 2 ? '#c99a5b' : '#ddb677', [0, -.24 - i * .115, 0], [0, 0, .04 * S(i * 2)], [r, .098, r], i % 2 ? '#b98748' : '#eccb92')); h.add(ball(.1, 18, 12), '#2b1910', [.02, -.72, -.36], [0, 0, 0], [1, 1.05, .5]).add(new THREE.TorusGeometry(.1, .025, 10, 22), '#a87840', [.02, -.72, -.385]);
    this.h.add(h.mesh(solid)); this.sx = new Spring(60, 2.2); this.sz = new Spring(60, 2.2);
  }
  hit() { this.sx.v = 9; this.sz.v = 5; }
  step(dt) { this.h.rotation.x = this.sx.step(0, dt); this.h.rotation.z = this.sz.step(0, dt); }
}

/* wau bulan */
function wau() {
  const b = B(), sh = (f, d = .02) => { const s = new THREE.Shape(); f(s); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 20}); g.translate(0, 0, -d / 2); return g; };
  const wing = k => s => { s.moveTo(-.78 * k, .2); s.quadraticCurveTo(-.3 * k, .2 + .34 * k, 0, .2 + .3 * k); s.quadraticCurveTo(.3 * k, .2 + .34 * k, .78 * k, .2); s.quadraticCurveTo(.3 * k, .2 - .22 * k, 0, .2 - .16 * k); s.quadraticCurveTo(-.3 * k, .2 - .22 * k, -.78 * k, .2); };
  const moon = k => s => { s.absarc(0, -.38, .36 * k, Math.PI * .08, Math.PI * .92, true); s.absarc(0, -.27, .3 * k, Math.PI * .95, Math.PI * .05, false); };
  b.add(sh(wing(1)), '#d9262e').add(sh(wing(.78), .036), '#ffc933').add(sh(wing(.56), .05), '#1c7d6c').add(sh(moon(1)), '#d9262e').add(sh(moon(.82), .036), '#ffc933').add(tube([[0, .62, 0], [0, -.76, 0]], [.016, .016], 4, 8), '#8a5a34').add(tube([[-.24, .56, 0], [0, .66, 0], [.24, .56, 0]], [.012, .016, .012], 10, 8), '#8a5a34').add(ball(.06, 14, 10), '#fff3dd', [0, .2, .04], [0, 0, 0], [1, 1, .4]);
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) b.add(ball(.03, 10, 8), '#fff3dd', [s * (.13 + i * .09), .21 + .01 * i, .036], [0, 0, 0], [1, 1, .4]); for (const s of [1, -1]) b.add(tube([[s * .78, .2, 0], [s * .84, .05, .02], [s * .8, -.12, 0]], [.012, .03, .004], 10, 8), '#ffc933'); return b;
}
const ring = b => b.add(new THREE.TorusGeometry(.56, .035, 10, 40), '#fff6c9');
const ikon = {
  laju() { const b = B(); b.add(tube([[-.02, .24, 0], [.06, .1, 0], [.05, -.12, 0], [-.12, -.36, 0]], [.13, .155, .11, .008], 20, 18), '#e3170f', [0, 0, 0], [0, 0, 0], 1, '#ff4a2c').add(ball(.13, 18, 12), '#3f9a35', [-.025, .25, 0], [0, 0, .2], [1, .5, 1]).add(tube([[-.03, .27, 0], [-.06, .38, 0], [-.01, .46, 0]], [.035, .028, .035], 8, 8), '#3f9a35').add(ball(.04, 10, 8), '#ffc9bd', [.0, .1, .13], [0, 0, -.2], [.6, 1.8, .4]); return ring(b); },
  dua() { const b = B(); for (const s of [1, -1]) b.add(rbox(.075, .3, .1, .035), '#ffd23f', [-.24, -.03, 0], [0, 0, s * Math.PI / 4]); b.add(tube([[.02, .14, 0], [.07, .27, 0], [.2, .29, 0], [.28, .17, 0], [.2, .0, 0], [.06, -.15, 0], [.0, -.24, 0]], [.05, .055, .055, .05], 26, 12), '#ffd23f').add(tube([[.0, -.24, 0], [.15, -.24, 0], [.31, -.24, 0]], [.052, .052], 6, 12), '#ffd23f').add(ball(.052, 12, 10), '#ffd23f', [.31, -.24, 0]).add(ball(.05, 12, 10), '#ffd23f', [.02, .14, 0]).add(new THREE.CylinderGeometry(.5, .5, .05, 40), '#7f3fd0', [0, 0, 0], [Math.PI / 2, 0, 0]); return ring(b); },
  wau() { const b = wau(), k = .62; for (let i = 0; i < b.P.length; i++) b.P[i] *= k; return ring(b); }
};
self.Tebuan = {Kawan, Sarang, wau: () => wau().mesh(solid), ikon};
}
