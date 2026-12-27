// ================= one lantern: yours. It falls on whoever will hit you if you end the turn now; everybody else stands in the cold and the dark =================
// v.lit goes to 1 for him. The light itself is made in the shaders (1_gl.js: FS_LAMP lays it on the ground, FS_SPR on the bodies, FS_SHD throws the shadow); here is only who, where and how much.
// the lamp itself, cut from the post it hangs on along the shore
const lanternArt = im => {
  const cv = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }),
    x = cv.getContext('2d'),
    W = im.naturalWidth || im.width;
  x.beginPath();
  x.rect(38, 2, 88, 124);
  x.clip();
  x.drawImage(im, W * 0.427, W * 0.158, W * 0.36, W * 0.36, 0, 0, 128, 128);
  return cv;
};
Object.assign(Field.prototype, {
  // who is lit: those whose blow finds you, as the marks say. While things are being played out it stays as it was, and whoever strikes is lit
  lampOf(I) {
    if (!I.sign) return;
    this.lampS = I.sign;
  },
  lamp(dt) {
    const k = 1 - Math.pow(0.0025, this.rdt),
      k1 = 1 - Math.pow(0.03, this.rdt),
      S = this.lampS,
      h = this.hero;
    let up = 0,
      n = 0;
    for (const v of this.V.values()) {
      if (v.ally || v.dead) continue;
      if (v.slk < 0.5 && !v.leave) up = 1;
      const on = !v.leave && (S?.get(v.id)?.to === 'me' || (this.act === v.id && this.busy())) ? 1 : 0;
      v.lit = (v.lit || 0) + (on - (v.lit || 0)) * (on ? k : k1);
      if (v.lit < 0.004) v.lit = 0;
      n = Math.max(n, v.lit);
    }
    const to = up ? 1 : 0.3;
    this.nt = this.nt == null || this.open ? to : this.nt + (to - this.nt) * k1;
    // where it hangs: in your hand, on the side of the nearest of them
    const L = this.lp || (this.lp = { x: 0, y: 0, gx: 0, gy: 0, s: 1, k: 1, n: 0, F: new Float32Array(32), sd: 1 });
    if (!h) return;
    const p = this.foot(h),
      cm = this.cm,
      T = this.t,
      o = this.place(h);
    L.k = cm ? 1 : 0.95 + 0.035 * Math.sin(T * 5.3) + 0.025 * Math.sin(T * 11.7 + 1);
    // it flares at a great blow
    if (this.flare > 0.01) L.k *= 1 + 0.9 * (this.flare *= Math.pow(0.06, this.rdt));
    L.gx = p.x;
    L.gy = p.y + p.s * 0.06;
    L.s = p.s;
    L.x = p.x + p.S * 0.19;
    L.y = o.y - o.S * 0.3 + (cm ? 0 : Math.sin(T * 1.7) * 1.2);
    L.n = 0;
    const X = this.FX,
      live = h.dead ? Math.max(0, 1 - h.dead * 2) : h.in;
    L.own = (0.62 + 0.2 * n) * live * L.k * (0.35 + 0.65 * this.nt);
    if (!live || this.g == null) return;
    // the flame itself, and what the wet ground gives back of it
    const f = (0.55 + 0.45 * n) * live * L.k * (0.4 + 0.6 * this.nt) * (1 - 0.7 * (h.fd || 0)),
      U = p.s,
      l = this.layerOf(h);
    X.spr(l, A.GLOW, L.x, L.y, U * 0.95, U * 0.95, 0, LAMP, 0.24 * f, 1);
    X.spr(l, A.CORE, L.x, L.y, U * 0.17, U * 0.21, 0, [1, 0.8, 0.46], 1.6 * f, 1);
    X.spr(LG, A.GLOW, L.x, p.y + U * 0.42, U * 0.34, U * 0.95, 0, LAMP, 0.32 * f, 1);
    for (const v of this.V.values()) {
      if (!v.lit || L.n > 7) continue;
      const q = this.foot(v),
        a = v.lit * live * (v.dead ? Math.max(0, 1 - v.dead * 1.5) : v.in) * L.k,
        r = q.s * (v.boss ? 1.85 : 0.92 + 0.12 * (BIG(v) - 1.6)),
        i = L.n++ * 4;
      L.F[i] = q.x;
      L.F[i + 1] = (v.boss ? this.at(v.Y - 0.45, v.X).y : q.y) + q.s * 0.02;
      L.F[i + 2] = r;
      L.F[i + 3] = a * (v.boss ? 0.68 : 1.12);
      // the light in the air between you and him: broad, faint, with the damp drifting through it
      const S = q.S,
        tx = q.x,
        ty = q.y - S * (v.boss ? 0.36 : 0.42),
        dx = tx - L.x,
        dy = ty - L.y,
        D = Math.hypot(dx, dy) || 1,
        nx = -dy / D,
        ny = dx / D,
        w0 = U * 0.05,
        w1 = S * (v.boss ? 0.3 : 0.32),
        al = (v.boss ? 0.13 : 0.2) * a * Math.min(1, D / (U * 0.9)) * (0.75 + 0.25 / Math.max(1, n));
      for (let j = 0; j < 5; j++) {
        const u0 = j / 5,
          u1 = (j + 1) / 5,
          a0 = w0 + (w1 - w0) * u0,
          a1 = w0 + (w1 - w0) * u1,
          B = X.g.L[l > this.layerOf(v) ? l - 1 || 1 : l];
        B.q(L.x + dx * u0 - nx * a0, L.y + dy * u0 - ny * a0, L.x + dx * u0 + nx * a0, L.y + dy * u0 + ny * a0, L.x + dx * u1 + nx * a1, L.y + dy * u1 + ny * a1, L.x + dx * u1 - nx * a1, L.y + dy * u1 - ny * a1, 0, u0 * 0.97 + 0.03, 1, u1 * 0.97 + 0.03, LAMP[0], LAMP[1], LAMP[2], al, M.SHAFT, (v.ph * 0.37) % 1, 0, 0);
      }
      if (!cm && Math.random() < dt * 2.2 * a) {
        const u = rnd(0.2, 0.9);
        X.p({ x: L.x + dx * u + rnd(-0.12, 0.12) * S, y: L.y + dy * u + rnd(-0.1, 0.1) * S, vx: rnd(-7, 7), vy: rnd(-12, 2), m: rnd(0.9, 1.7), s: rnd(2.5, 4.5), cell: A.GLOW, c: [1, 0.74, 0.42], k: 1.3, a: 0.75, fade: 1, wb: 7, l: LF });
      }
    }
  },
  // the lantern at your belt, the same casting as the one on the shore. It swings a little
  lantern(G, v) {
    const pic = G.pic('p:lantern', () => ART.get('prop/lantern') && lanternArt(ART.get('prop/lantern'))),
      L = this.lp,
      q = this.rw[this.rn];
    if (!pic || !L || this.rn >= G.PN || v.dead) return;
    const o = this.place(v),
      h = HD,
      S = o.S * 0.27;
    q.t = pic;
    q.m = G.M.get('p:lantern');
    q.r = v.lay;
    const at = this.rn++ * RW * 4;
    h.fill(0);
    h[0] = L.x;
    h[1] = L.y + S * 0.46;
    h[2] = S;
    h[4] = 1;
    h[5] = Math.log2(pic.w / 40);
    h[6] = h[8] = h[9] = 1;
    h[10] = this.cm ? 0 : Math.sin(this.t * 1.7 + 0.6) * 0.07 - (v.vx || 0) * 0.12;
    h[18] = 1.25;
    h[19] = (1 - (v.fd || 0)) * v.in;
    h[32] = 1.25;
    h[33] = 1.05;
    h[34] = 0.85;
    h[35] = 0.9;
    h[45] = 0.2;
    G.pa.set(h, at);
    for (let i = 0; i < 8; i++) G.pa[at + RH * 4 + i] = i === 0 || i === 5 ? 1 : 0;
  },
  // which way they would turn if you stood on the square you have touched: a bow of light on the ground from where he looks now to where he will look, with its head there.
  // I.turns: [{ id, f: [dy, dx] }]
  turnFx() {
    const X = this.FX,
      q = this.tq || (this.tq = new Float32Array(40));
    for (const w of this.I.turns || []) {
      const v = this.V.get(w.id);
      if (!v || v.dead || v.leave) continue;
      const p = this.at(v.Y - (v.boss ? 0.5 : 0), v.X),
        y = p.y + p.s * 0.02,
        R = p.s * (v.boss ? 1.42 : 0.66),
        fy = 0.74,
        A0 = Math.atan2(v.f[0], v.f[1]);
      let d = Math.atan2(w.f[0], w.f[1]) - A0;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < 0.2) continue;
      const A1 = A0 + d,
        n = 16,
        T = this.cm ? 1 : (this.t * 0.55) % 1.35,
        c = [1.25, 0.72, 0.26],
        k = p.s * (v.boss ? 0.15 : 0.1);
      const e = A0 + d * 0.9;
      for (let i = 0; i < n; i++) {
        const a = A0 + ((e - A0) * i) / (n - 1);
        q[i * 2] = p.x + Math.cos(a) * R;
        q[i * 2 + 1] = y + Math.sin(a) * R * fy;
      }
      X.strip(LG, q.subarray(0, n * 2), u => k * (0.5 + 0.8 * u), u => Math.min(1, u * 1.8) * (0.62 + 0.55 * Math.exp(-Math.pow((u - T) * 5, 2))), c, M.SOFT, 2.4, 0, 0);
      // its head
      const s = Math.sign(d),
        hx = p.x + Math.cos(A1) * R,
        hy = y + Math.sin(A1) * R * fy,
        tx = -Math.sin(A1) * s,
        ty = Math.cos(A1) * s,
        l = p.s * (v.boss ? 0.42 : 0.26);
      for (const z of [-1, 1]) {
        q[0] = hx + tx * l * 0.35;
        q[1] = hy + ty * l * 0.35 * fy;
        q[2] = hx - tx * l * 0.55 + Math.cos(A1) * z * l * 0.62;
        q[3] = hy - ty * l * 0.55 * fy + Math.sin(A1) * z * l * 0.62 * fy;
        X.strip(LG, q.subarray(0, 4), () => k * 1.15, u => 1.15 - u * 0.5, c, M.SOFT, 2.4, 0, 0);
      }
      X.light(hx, hy, p.s * (v.boss ? 1.3 : 0.8), LAMP, 0.5);
    }
  },
  lampPass(G, gl) {
    const L = this.lp,
      u = (gl.disable(gl.BLEND), G.to(G.lw, 1), G.use(G.P.lamp, []));
    gl.uniform2f(u.uR, this.W, this.Hc);
    gl.uniform4f(u.uH, L.gx, L.gy, L.s * 1.15, this.hero ? L.own : 0);
    gl.uniform4fv(u.uF, L.F);
    gl.uniform1i(u.uN, L.n);
    G.tri();
    gl.enable(gl.BLEND);
  },
  // the last rows of the pose table: how much lamp is on him, which way it throws his shadow, and what he wears over his skin
  lampOn(v, h) {
    const L = this.lp;
    h[45] = h[46] = h[47] = 0;
    if (v.me) h[45] = 0.5 * (0.4 + 0.6 * this.nt);
    else if (v.ally) h[45] = 0.24 * this.nt;
    else if (v.lit && L) {
      const p = this.foot(v),
        dx = p.x - L.gx,
        dy = (p.y - (v.boss ? p.s * 0.6 : 0) - L.gy) * 1.42,
        D = Math.hypot(dx, dy) || 1,
        z = (v.boss ? 0.85 : 1.12) + 0.2 * Math.min(1.6, D / (L.s * 3));
      h[45] = Math.min(1, v.lit * (0.9 + 0.1 * L.k));
      h[46] = (dx / D) * z;
      h[47] = (dy / D) * z * 0.72 || -0.01;
    }
    const w = v.tr === 'warded' && !v.dead ? 1 : 0,
      q = 1 - Math.pow(w ? 0.05 : 0.00001, this.rdt);
    v.wf = (v.wf || 0) + (w - (v.wf || 0)) * q;
    v.wb = (v.wb || 0) * Math.pow(0.004, this.rdt);
    h[48] = v.wf < 0.01 ? 0 : v.wf * (1 - (v.slk || 0) * 0.6);
    h[49] = v.wb < 0.02 ? 0 : v.wb;
    h[50] = v.fh || 0;
    if (v.fd > 0 && v.fd < 0.9 && !v.leave) {
      h[19] /= 1 - v.fd;
      h[50] = v.hd ? v.fd : -v.fd;
    }
    h[51] = v.tr === 'stone' ? 1 : 0;
  },
  // the first blow of a turn breaks a ward: the skin goes in pieces and he stands there without it
  wardBreak(v) {
    if (v.tr !== 'warded') return 0;
    v.tr = '';
    v.wb = 1;
    const p = this.foot(v),
      S = p.S,
      X = this.FX,
      y = p.y - S * 0.42;
    sfx('freeze', { v: 0.6, rate: 1.35, x: p.x / this.W });
    this.tell(v, 'ward breaks', '#dff4f2', 15);
    if (!this.g) return 1;
    X.ev(0.4, q => X.dome(LF, p.x, y, S * (0.34 + q * 0.16), S * (0.46 + q * 0.16), [0.8, 0.95, 1], (1 - q) * 0.8, q));
    for (let i = X.n ? X.n(14) : 14; i-- > 0; ) {
      const a = rnd(TAU),
        c = i % 3 ? [0.82, 0.96, 1] : [1, 0.84, 0.95];
      X.p({ x: p.x + Math.cos(a) * S * 0.2, y: y + Math.sin(a) * S * 0.32, vx: Math.cos(a) * rnd(40, 150), vy: Math.sin(a) * rnd(40, 110) - 40, g: 260, dr: 1.2, m: rnd(0.4, 0.85), s: rnd(6, 13), s1: 3, cell: A.SHARD, c, k: 1.1, r: a, vr: rnd(-6, 6), fl: p.y + rnd(8) });
    }
    return 1;
  }
});
{
  const show = Field.prototype.show,
    start = Field.prototype.start;
  Field.prototype.show = function (I) {
    this.lampOf(I);
    show.call(this, I);
  };
  Field.prototype.start = function (v) {
    this.lampS = null;
    this.nt = null;
    start.call(this, v);
  };
}
