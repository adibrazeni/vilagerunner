/* muka hidup: mata, kening, mulut, pipi & air mata dilukis semula ikut nilai yang bergerak licin. Koordinat ikut model (tinggi budak = 1) */
{
const N = self.MUTU === 0 ? 256 : 512, X0 = -.105, Y1 = .35, SP = .21, sat = v => Math.max(0, Math.min(1, v)), PI = Math.PI;
/* lid: kelopak atas (0 buka, 1 tutup), pipi: kelopak bawah naik, arc: garis tutup (+ melengkung ke atas), kY/kA: kening naik / condong sedih(+) marah(-), kB: beza kening kiri, mata: besar mata, anak: besar anak mata, dx/dy: pandangan
   w: lebar mulut, o: bukaan, c: hujung mulut naik, gigi, lidah, gelom: bibir menggeletar, mx: mulut senget, merah: pipi merah, air: air mata, sedih: mata sayu */
const ASAS = {lid: .06, pipi: 0, arc: -.35, kY: 0, kA: .05, kB: 0, mata: 1, anak: 1, dx: 0, dy: 0, w: .03, o: 0, c: .35, gigi: 0, lidah: 0, gelom: 0, mx: 0, merah: .25, air: 0, sedih: 0, bengkak: 0};
const EKSP = {
  biasa: {}, senyum: {pipi: .22, c: .85, w: .036, merah: .5, kY: .004}, gelak: {lid: .3, pipi: .62, arc: .75, w: .037, o: .85, c: .9, gigi: 1, lidah: 1, merah: .7, kY: .009},
  geli: {lid: 1, pipi: .5, arc: .8, w: .031, o: .4, c: .95, gigi: 1, merah: .9, kY: .008}, malu: {lid: .34, pipi: .3, dx: .5, dy: -.45, w: .021, c: .8, mx: .006, merah: 1.25, kA: .22, kY: .003},
  garu: {lid: .1, pipi: .28, dx: -.55, dy: .45, w: .035, o: .26, c: .55, gigi: 1.4, merah: .6, kA: .16, kB: .010, kY: .002}, nguap: {lid: 1, arc: -.5, w: .019, o: 1.35, c: -.1, lidah: 1, kY: .009, kA: .16, merah: .35},
  ceria: {pipi: .22, c: .95, w: .037, o: .72, gigi: 1, lidah: 1, merah: .6, kY: .007}, ceriaMalu: {lid: .2, pipi: .34, c: .95, w: .033, o: .55, gigi: 1, lidah: 1, merah: 1.25, kA: .2, kY: .005}, asyik: {lid: .3, pipi: .2, dy: -.9, c: .9, w: .031, o: .2, gigi: 1.2, merah: .6, kY: .006},
  lega: {lid: 1, pipi: .2, arc: -.6, c: .75, w: .031, merah: .45}, tengok: {kY: .008, kB: .006, w: .017, o: .16, c: .1, mata: 1.05},
  nakal: {lid: .2, pipi: .22, kA: -.24, kY: -.003, kB: .010, w: .034, c: .75, mx: .008, merah: .35}, wow: {mata: 1.08, kY: .011, w: .029, o: .7, c: .55, gigi: 1, lidah: 1, merah: .45},
  lari: {pipi: .12, kA: -.1, w: .03, o: .32, c: .55, gigi: 1, merah: .55}, terkejut: {lid: 0, mata: 1.22, anak: .62, kY: .020, kA: .16, w: .022, o: 1.3, c: -.15, lidah: .8, merah: .15},
  cuak: {lid: 0, mata: 1.12, anak: .75, kY: .011, kA: .36, w: .034, o: .5, c: -.6, gigi: 1.7, gelom: .7, merah: .2, sedih: .3}, sakit: {lid: 1, pipi: .4, arc: .15, kA: -.34, kY: -.007, w: .032, o: .5, c: -.4, gigi: 2, merah: .6},
  pening: {lid: .42, pipi: .12, anak: .8, kA: .3, w: .024, o: .3, c: -.3, gelom: 1, merah: .3}, pengsan: {lid: 1, arc: -.5, kA: .22, w: .021, o: .42, c: -.35, lidah: 1, merah: .35},
  nangis: {lid: .52, pipi: .42, arc: .3, kA: .56, kY: .006, w: .034, o: 1, c: -.85, gigi: .7, lidah: 1, gelom: 1, merah: 1.1, air: 1, sedih: 1}, sebak: {lid: .28, pipi: .2, kA: .5, kY: .007, w: .024, o: .0, c: -.95, gelom: 1.2, merah: .9, air: .6, sedih: .9, dy: -.3},
};
class Muka {
  constructor(gadis = false) { this.gadis = gadis; const c = this.c = document.createElement('canvas'); c.width = c.height = N; this.x = c.getContext('2d'); this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 8; this.t.generateMipmaps = true; this.p = {...ASAS}; this.kelip = 0; this.m = 0; this.lukis(); }
  /* gerakkan nilai ke arah ekspresi n; r = kelajuan */
  ke(n, dt, r, tambah) { const e = EKSP[n] || EKSP.biasa, k = 1 - Math.exp(-r * dt), p = this.p; for (const a in ASAS) { let v = e[a] ?? ASAS[a]; if (tambah && a in tambah) v = tambah[a]; p[a] += (v - p[a]) * (a === 'bengkak' ? 1 : k); } this.m += dt; }
  lukis() {
    const x = this.x, p = this.p, q = N / SP; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, N, N); x.setTransform(q, 0, 0, -q, -X0 * q, Y1 * q); x.lineCap = x.lineJoin = 'round';
    /* pipi merah + bengkak */
    const tompok = (X, Y, r, w, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${w},${a})`); g.addColorStop(.55, `rgba(${w},${a * .55})`); g.addColorStop(1, `rgba(${w},0)`); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); };
    for (const s of [1, -1]) tompok(s * .077, .213, .031, '238,84,70', sat(p.merah * .62)); tompok(0, .2235, .0185, '232,84,62', .20 + .16 * sat(p.merah));
    if (!this.gadis) { x.fillStyle = 'rgba(176,92,58,.34)'; for (const [X, Y, r] of [[.049, .2175, .0011], [.058, .2105, .0009], [.066, .2185, .0010], [.056, .2225, .0008], [.073, .2110, .0008]]) for (const s of [1, -1]) { x.beginPath(); x.arc(s * X, Y + (s > 0 ? .001 : 0), r, 0, 7); x.fill(); } }
    if (p.bengkak > .02) { const b = p.bengkak; tompok(.066, .218, .036, '222,52,48', .62 * b); tompok(-.07, .21, .032, '222,52,48', .55 * b); tompok(.056, .283, .03, '205,60,92', .5 * b); tompok(0, .222, .02, '226,58,50', .55 * b); tompok(-.03, .336, .02, '222,52,48', .5 * b); for (const [X, Y] of [[.074, .226], [-.079, .214], [-.052, .2], [.047, .296], [.008, .228], [-.028, .335]]) { x.fillStyle = `rgba(150,22,28,${.85 * b})`; x.beginPath(); x.arc(X, Y, .0016, 0, 7); x.fill(); } }
    /* mata */
    for (const s of [1, -1]) {
      const bk = s > 0 ? p.bengkak * .42 : p.bengkak * .1, lid = sat(Math.max(p.lid + bk, this.kelip)), pip = p.pipi + bk * .5, rx = .0298 * (1 + (p.mata - 1) * .5), ry = .0338 * p.mata, CX = s * .0565, CY = .2615, n = 40;
      const atas = [], bawah = [], tutup = u => CY - ry * .3 + p.arc * ry * .62 * (1 - u * u); for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, k = Math.sqrt(1 - u * u) ** .92, T = CY + ry * k - p.sedih * ry * .3 * sat(u * s) * k, B = CY - ry * k, m = tutup(u), t = T + (m - T) * lid; atas.push([CX + rx * u, t]); bawah.push([CX + rx * u, Math.min(t, B + (m - B) * Math.max(lid ** 3, sat(pip)))]); }
      const jalan = a => a.forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v));
      if (lid < .97) {
        x.save(); x.beginPath(); jalan(atas); bawah.slice().reverse().forEach(v => x.lineTo(...v)); x.closePath(); x.clip();
        { const w = x.createRadialGradient(CX, CY + .002, .012, CX, CY, .036); w.addColorStop(0, '#ffffff'); w.addColorStop(.7, '#f7f3f0'); w.addColorStop(1, '#d9cbc6'); x.fillStyle = w; } x.fillRect(CX - .045, CY - .05, .09, .1); const ix = CX - s * .0035 + p.dx * .0085, iy = CY - .0005 + p.dy * .008, R = .0222 * (.9 + .1 * p.anak);
        let g = x.createRadialGradient(ix, iy, R * .2, ix, iy, R); g.addColorStop(0, '#8a4a22'); g.addColorStop(.62, '#7a3f1d'); g.addColorStop(.86, '#4a2412'); g.addColorStop(1, '#231009'); x.fillStyle = g; x.beginPath(); x.arc(ix, iy, R, 0, 7); x.fill();
        g = x.createRadialGradient(ix, iy - R * .72, 0, ix, iy - R * .62, R * .85); g.addColorStop(0, 'rgba(232,158,84,.95)'); g.addColorStop(1, 'rgba(206,120,58,0)'); x.fillStyle = g; x.beginPath(); x.arc(ix, iy, R * .9, 0, 7); x.fill();
        x.fillStyle = '#0c0d11'; x.beginPath(); x.arc(ix, iy, R * .56 * p.anak, 0, 7); x.fill();
        g = x.createLinearGradient(0, CY + ry, 0, CY + ry * .1); g.addColorStop(0, 'rgba(38,20,26,.62)'); g.addColorStop(1, 'rgba(38,20,26,0)'); x.fillStyle = g; x.fillRect(CX - .045, CY, .09, .05);
        x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(ix - R * .34, iy + R * .40, R * .29, R * .34, .4, 0, 7); x.fill(); x.globalAlpha = .75; x.beginPath(); x.arc(ix + R * .42, iy - R * .40, R * .13, 0, 7); x.fill(); x.globalAlpha = 1;
        if (p.air > .05) { g = x.createLinearGradient(0, CY - ry, 0, CY - ry * .25); g.addColorStop(0, `rgba(196,236,255,${.95 * p.air})`); g.addColorStop(1, 'rgba(196,236,255,0)'); x.fillStyle = g; x.fillRect(CX - .04, CY - ry - .004, .08, ry); }
        x.restore(); x.strokeStyle = 'rgba(120,58,44,.55)'; x.lineWidth = .0014; x.beginPath(); jalan(bawah.slice(5, -5)); x.stroke();
      }
      /* garis bulu mata tebal di tengah */
      x.fillStyle = '#26130f'; x.beginPath(); jalan(atas); for (let i = n; i >= 0; i--) { const u = -1 + 2 * i / n; x.lineTo(atas[i][0], atas[i][1] + .0014 + .0036 * (1 - u * u) ** .6 * (1 + .25 * u * s)); } x.closePath(); x.fill();
      if (this.gadis) { x.strokeStyle = '#26130f'; x.lineWidth = .0021; const v = atas[s > 0 ? n - 3 : 3], v2 = atas[s > 0 ? n - 7 : 7]; for (const [q, a, l] of [[v, .35, .0095], [v2, .85, .0085]]) { x.beginPath(); x.moveTo(q[0], q[1]); x.quadraticCurveTo(q[0] + s * l * .6, q[1] + l * a * .3, q[0] + s * l, q[1] + l * a); x.stroke(); } }
      if (lid < .9) { x.strokeStyle = 'rgba(150,78,56,.42)'; x.lineWidth = .0013; x.beginPath(); jalan(atas.slice(5, -4).map(([a, b]) => [a + s * .0012, b + .0082 * (1 - lid * .6)])); x.stroke(); }
      /* kening */
      const by = .3235 + p.kY + (s < 0 ? p.kB : 0) - bk * .008, an = -s * p.kA; x.save(); x.translate(s * .0555, by); x.rotate(an); this.gadis ? x.scale(.95, .72) : x.scale(1.06, 1.12); const L = .0315, g2 = x.createLinearGradient(0, -.007, 0, .009); g2.addColorStop(0, '#1d100c'); g2.addColorStop(1, '#3d241a'); x.fillStyle = g2; x.beginPath(); x.moveTo(-s * L * .92, -.0062); x.quadraticCurveTo(-s * L * 1.08, .001, -s * L * .9, .0062); x.quadraticCurveTo(s * L * .15, .0125, s * L * 1.08, -.0045); x.quadraticCurveTo(s * L * .25, -.0005, -s * L * .92, -.0062); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(112,72,50,.35)'; x.lineWidth = .0009; for (let i = 0; i < 7; i++) { const u = -.8 + i * .22; x.beginPath(); x.moveTo(s * L * u, -.0022 + .003 * (1 - u * u)); x.lineTo(s * L * (u + .17), .0036 + .0028 * (1 - u * u) - Math.max(0, u) * .006); x.stroke(); } x.restore();
      /* air mata mengalir */
      if (p.air > .25) for (const [o, h, w] of [[.012, 0, .0042], [-.009, .45, .0033]]) { const X = CX + s * o, top = CY - ry * .8, len = .052 * sat((p.air - .25) * 1.6), g3 = x.createLinearGradient(0, top, 0, top - len); g3.addColorStop(0, 'rgba(214,242,255,.95)'); g3.addColorStop(1, 'rgba(150,212,246,.75)'); x.strokeStyle = g3; x.lineWidth = w; x.beginPath(); x.moveTo(X, top); x.bezierCurveTo(X + s * .003, top - len * .3, X + s * .001, top - len * .7, X + s * .004, top - len); x.stroke(); const u = (this.m * 1.5 + h + (s > 0 ? .2 : 0)) % 1; x.fillStyle = '#eefaff'; x.beginPath(); x.ellipse(X + s * .003 * u, top - len * u, w * .75, w * 1.15, 0, 0, 7); x.fill(); }
    }
    /* mulut */
    const w = p.w, o = Math.max(0, p.o) * .0205, MX = p.mx, MY = .189 + o * .22, cy = p.c * .0085, gl = p.gelom * .0011, seg = 24, A = [], B = []; for (let i = 0; i <= seg; i++) { const u = -1 + 2 * i / seg, e = (1 - u * u), sud = cy * (u * u) + MX * .55 * u, gm = gl * Math.sin(u * 9 + this.m * 16); A.push([MX + w * u, MY + sud + o * .42 * e ** .55 * (1 - .75 * sat(p.c)) - cy * .35 + gm]); B.push([MX + w * u, MY + sud - o * (.72 + .5 * sat(p.c)) * e ** .55 - cy * .35 + gm]); }
    if (p.bengkak > .02) { tompok(MX, MY + .004, .03, '220,60,56', .4 * p.bengkak); }
    const J = a => a.forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v));
    if (o > .0016) {
      x.save(); x.beginPath(); J(A); B.slice().reverse().forEach(v => x.lineTo(...v)); x.closePath(); x.fillStyle = '#4b1216'; x.fill(); x.clip();
      if (p.lidah > .05) { x.fillStyle = '#e06a64'; x.beginPath(); x.ellipse(MX, MY - o * (1.05 + .35 * sat(p.c)), w * .62, o * .62 * p.lidah, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(160,40,44,.5)'; x.lineWidth = .001; x.beginPath(); x.moveTo(MX, MY - o * .7); x.lineTo(MX, MY - o * 1.3); x.stroke(); }
      if (p.gigi > .05) { const h = Math.min(.0058, o * .5) * Math.min(1, p.gigi); x.fillStyle = '#fffdf6'; x.beginPath(); J(A); A.slice().reverse().forEach(([a, b]) => x.lineTo(a, b - h)); x.closePath(); x.fill(); if (p.gigi > 1.2) { x.beginPath(); J(B); B.slice().reverse().forEach(([a, b]) => x.lineTo(a, b + h * Math.min(1, p.gigi - 1))); x.closePath(); x.fill(); } }
      x.restore(); x.strokeStyle = '#8a3a30'; x.lineWidth = .0019; x.beginPath(); J(A); B.slice().reverse().forEach(v => x.lineTo(...v)); x.closePath(); x.stroke();
    } else { x.strokeStyle = '#8c4335'; x.lineWidth = .0029; x.beginPath(); J(A); x.stroke(); }
    x.strokeStyle = 'rgba(150,72,54,.6)'; x.lineWidth = .0019; for (const s of [1, -1]) { const v = s > 0 ? A[seg] : A[0]; x.beginPath(); x.moveTo(v[0] - s * .001, v[1] - .0032); x.quadraticCurveTo(v[0] + s * .0034, v[1] - .0002, v[0] + s * .0012, v[1] + .0036); x.stroke(); }
    x.strokeStyle = 'rgba(168,84,62,.2)'; x.lineWidth = .003; x.beginPath(); const lb = MY - o * 1.25 - .0085; x.moveTo(MX - w * .34, lb); x.quadraticCurveTo(MX, lb - .0022, MX + w * .34, lb); x.stroke();
    this.t.needsUpdate = true;
  }
}
Object.assign(Muka, {EKSP, X0, Y1, SP}); self.Muka = Muka;
}
