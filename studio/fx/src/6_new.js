// ================= the endgame's own moments: gifts from the water, Fog, the Drowned Bell, the Kept, the far places =================
// air for places that are not one of the six
const AIRS = {
  harbour: { fog: [.17, .25, .25], wet: .8, shaft: [1, .75, .4, .34], amb: ['mote', 'mote'], gain: [1.06, 1.03, 1], lift: [.004, .012, .018], sat: 1, gr: [.95, 1], imm: .02, st: 'wet', sun: [.12, .34] },
  under: { fog: [.22, .38, .40], wet: .8, shaft: [.6, 1, .95, .4], amb: ['rise', 'bub'], gain: [1, 1, 1.03], lift: [.0, .010, .020], sat: 1, gr: [.95, 1], imm: .02, st: 'wet', sun: [.4, .2] },
};
AIRS.street = { fog: [.05, .13, .17], wet: .9, shaft: [1, .72, .36, .22], amb: ['bub', 'mote'], gain: [1, 1, 1.02], lift: [0, .008, .016], sat: 1, gr: [.95, 1], imm: .02, st: 'wet', sun: [.5, .3] };
Object.assign(Field.prototype, {
  air() { return this.airO || BFX[this.C.bio]; },
            // ----- what stands nearer than the fight: grass, posts, chains, coral -----
  // piece, side (0 left, 1 right), across, height it stands at, size, hangs, layer. Each place has its own, held to the edges
  wings(dt) {
    const f = this.g?.fx.fore; if (!f) return; const X = this.FX, W = this.W, H = this.H, T = this.t, G = this.geo, U = Math.min(G.cw, W * .16), L = WINGS[this.scene], up = L.filter_ || (L.filter_ = L.filter(q => !q[5]));
    for (const [i, sd, dx, y, s, hang] of L) if (hang) this.wing(X, i, sd, (sd ? W - dx * U : dx * U) + 1.4 * this.cam[0], H * (y - .06) + this.cam[1] * 2, U * s * .85, 1, LN - 1, .16, 2.2, .25);
    // the rest grows along the way, on both sides, and goes by as you walk
    const st = 2.3, k0 = Math.floor((this.cy - 2) / st), k1 = Math.ceil((this.cy + ROWS + 1.6) / st), wide = G.xr(-1.9, 4) > 0 || this.wd > COLS ? 2 : 1; for (let k = k0; k <= k1; k++) for (let sd = 0; sd < 2; sd++) for (let b = 0; b < wide; b++) { const a = h01(k, sd + b * 5), z = h01(k + .5, sd * 3 + b), r = (k + a * .8) * st - this.cy; if (r < -1.6 || r > ROWS + 1.5 || b && a < .55) continue; const q = up[(z * 97 | 0) % up.length], s = Math.min(2, q[4]) * (.82 + z * .3), c = (b ? 1.9 + a * 1.3 : .62 + z * .42), x = G.xr((sd ? this.wd + c : -c) - this.cx, r), S = U * s * G.sr(r), out = x < -S || x > W + S, near = r > ROWS + .2; if (!out) this.wing(X, q[0], sd ^ (k & 1), x + .6 * this.cam[0], G.yr(r), S, 0, near ? LN - 1 : clamp(Math.floor(r + .3), 0, ROWS - 1) + 1, near ? .24 : r < 0 ? .4 : .52, near ? 1.4 : r < 0 ? 1 : 0, near ? .4 : 1, r < 0 ? Math.exp(r * 1.4) : 1); }
  },
  wing(X, i, sd, x, y0, S, hang, l, dk, blur, lit, al = 1) { const T = this.t, u0 = (i % 4) / 4 + .002, v0 = (i >> 2) / 4 + .002, u1 = u0 + .246, v1 = v0 + .246, a = sd ? u1 : u0, b = sd ? u0 : u1, n = 4, sw = (hang ? .05 : i === 0 || i === 9 ? .045 : .008) * S, B = X.g.L[l], c = this.air().fog; if (l < LN - 1 && !hang) X.spr(LG, A.GLOW, x, y0, S * .9, S * .22, 0, [0, .01, .014], 1, .8 * al, 1); for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, h0 = hang ? t0 : 1 - t0, h1 = hang ? t1 : 1 - t1, x0 = Math.sin(T * 1.2 + i + x * .01 + h0 * 1.4) * sw * h0 * h0, x1 = Math.sin(T * 1.2 + i + x * .01 + h1 * 1.4) * sw * h1 * h1, yt = hang ? y0 + S * t0 : y0 - S * (1 - t0), yb = hang ? y0 + S * t1 : y0 - S * (1 - t1); B.q(x - S / 2 + x0, yt, x + S / 2 + x0, yt, x + S / 2 + x1, yb, x - S / 2 + x1, yb, a, lerp(v0, v1, t0), b, lerp(v0, v1, t1), dk + c[0] * .1, dk + c[1] * .1, dk + c[2] * .1, al, M.FORE, blur, lit, 0); } },
});
const WINGS = [
  [[0, 0, .15, .60, 1.7, 0, 2], [1, 1, .05, .70, 1.8, 0, 3], [0, 1, .0, .82, 1.9, 0, 4], [0, 0, .1, 1.05, 3.4, 0, 6], [1, 1, .1, 1.10, 3.3, 0, 6]],
  [[2, 0, .1, .62, 1.7, 0, 2], [2, 1, .05, .80, 1.9, 0, 4], [2, 0, .1, 1.08, 3.2, 0, 6], [3, 1, .45, -.05, 2.6, 1, 6]],
  [[4, 0, .1, .66, 1.3, 0, 3], [4, 1, .1, .84, 1.5, 0, 4], [4, 0, .1, 1.06, 2.7, 0, 6], [5, 1, .55, -.06, 2.6, 1, 6]],
  [[6, 0, .1, .64, 1.6, 0, 2], [6, 1, .05, .84, 1.8, 0, 4], [6, 1, .0, 1.08, 3.1, 0, 6], [7, 0, .5, -.05, 2.7, 1, 6]],
  [[8, 0, .05, .64, 1.6, 0, 2], [9, 1, .05, .76, 1.8, 0, 3], [8, 1, .0, 1.08, 3.2, 0, 6], [8, 0, .1, 1.12, 2.8, 0, 6]],
  [[10, 0, .1, .62, 1.5, 0, 2], [11, 1, .1, .78, 1.6, 0, 3], [10, 1, .1, 1.06, 3.0, 0, 6], [11, 0, .0, 1.10, 2.9, 0, 6]],
  [[1, 0, .0, .80, 1.8, 0, 4], [3, 1, .45, -.05, 2.8, 1, 6], [3, 0, .2, -.12, 2.4, 1, 6], [1, 1, .0, 1.12, 3.2, 0, 6]],
  [[0, 0, .1, .66, 1.6, 0, 3], [10, 1, .1, .82, 1.6, 0, 4], [0, 1, .1, 1.06, 3.2, 0, 6], [6, 0, .0, 1.08, 3.0, 0, 6]],
];
WINGS.push(WINGS[6]); // 8: the drowned street (down.js)
const ALIAS = { dues: 'volley', moor: 'slam', closing: 'blast', berth: 'hush' };

// ================= the five great ones of 3.0: what goes on about them, and the blows that are theirs alone =================
const PAPER = { c: ['mon/b_council_a', [26, 78, 28, 76.5, 32.6, 79, 31, 84, 26.4, 81.6], [43.4, 87.6, 47.4, 86, 49.4, 92, 45.6, 93.7], [82.4, 32, 88, 31.4, 88, 36.6, 83, 36.6], [70, 11.4, 74.6, 11.4, 74.6, 16, 70, 15.6]], f: ['mon/b_furnace_a', [14.4, 59.4, 19, 59, 21.6, 63, 19.6, 66.6, 14.4, 66], [12.4, 84, 17, 80.4, 20.6, 85, 15.4, 88.2], [7.4, 52.6, 10, 51, 13.2, 53.4, 10, 55.6]] };
const page = k => { const P = PAPER[k], i = 1 + Math.random() * (P.length - 1) | 0; return cutOf('pg' + k + i, P[0], P[i]); };
const SIDEC = [LC.fire, LC.cold], SIDET = ['#ffb482', '#a8e4ff'];
// each frame, for whoever is on the field
const BLIFE = {
  b_council(v, X, o, S, a, dt, l) {
    const T = this.t, t = this.tp, m = clamp(v.B.m, 0, 1); this.scr(v, .48 + v.B.tx, .575 + v.B.fy, t); const g = Math.sin(T * 2.3) + Math.sin(T * 3.7 + 1) + Math.sin(T * .83), gut = this.cm ? .12 : g > 1.5 ? .75 : .16 + .12 * Math.sin(T * 17) * Math.sin(T * 5.1), k = (1 - gut) * a; // the lamp gutters
    X.spr(l, A.GLOW, t[0], t[1], S * .13, S * .17, 0, [.03, .02, .01], 1, gut * .85 * a, 1); X.spr(l, A.GLOW, t[0], t[1], S * .5, S * .42, 0, LAMP, .22 * k, 1); X.light(t[0], t[1] + S * .04, S * .5, LAMP, .5 * k);
    if (!v.dead && Math.random() < dt * (m > .3 ? 5 : .75) * X.n(1)) this.leaf('c', t[0] + rnd(-.3, .3) * S, t[1] - S * .02, S, m > .3 ? 1 : .5);
  },
  b_isolde(v, X, o, S, a, dt, l) {
    const T = this.t, t = this.tp, m = clamp(v.B.m, 0, 1), y = o.y; for (let i = 0; i < 2; i++) { const q = (T * .3 + i * .5) % 1; X.ring(LG, o.p.x - S * .04, y - S * .01, S * (.24 + q * .42), [.45, .75, .85], (1 - q) * .5 * a, .88, .04, .3, .32); } this.part(v, 7, .6, t); const f = .55 + .45 * Math.sin(T * 1.1); X.spr(l, A.CORE, t[0], t[1], S * .09, S * .11, 0, LC.cold, (.3 + m) * f, a); X.light(t[0], t[1], S * .45, LC.cold, (.25 + m * .6) * f * a);
    if (m > .3) { this.scr(v, .44, .74, t); X.light(t[0], t[1], S * .8, LC.cold, .9 * m * a); if (Math.random() < dt * 14) X.p({ x: t[0] + rnd(-.1, .1) * S, y: t[1] + rnd(.15) * S, vy: -rnd(20, 60), m: rnd(.7, 1.2), s: rnd(4, 9), cell: A.WISP, c: LC.cold, k: 1.1, wb: 10, l }); }
    if (!v.dead && Math.random() < dt * 3.2) { this.part(v, 12 + (Math.random() * 4 | 0), 1, t); X.p({ x: t[0], y: t[1], vy: 10, g: 420, m: .7, s: 5, cell: A.DROP, c: [.6, .85, .95], k: 1, l, fl: y }); }
  },
  b_dredge(v, X, o, S, a, dt, l) {
    const t = this.tp, B = v.B, w = B.tw || 0; if (v.dead) return; const drip = (n, x, y) => { if (Math.random() < dt * n) { this.scr(v, x, y, t); X.p({ x: t[0], y: t[1], vx: rnd(-6, 6), vy: 14, g: 560, m: .8, s: rnd(4, 7), cell: A.DROP, c: [.55, .85, .92], k: 1, l, fl: o.y + rnd(-4, 4) }); } }; drip(7 + w * 6, rnd(.72, .93), rnd(.5, .68)); drip(4, rnd(.55, .72), .8); if (Math.random() < dt * (5 + (B.m > .5 ? 60 : 0))) { this.part(v, 5, rnd(.4, 1), t); X.p({ x: t[0] + rnd(-.07, .07) * S, y: t[1], vx: rnd(-8, 8), vy: 30, g: 760, m: .9, s: rnd(5, 10), cell: A.DROP, c: [.5, .85, .92], k: 1, l, fl: o.y + rnd(-4, 6) }); }
    if (w > 1 && Math.random() < dt * 20) { this.scr(v, .67, .48, t); X.sparks(t[0], t[1], 1, 160, LC.fire, { l }); }
    if (Math.random() < dt * 1.6) X.ring && X.ev(.7, p => X.ring(LG, o.p.x + S * .3, o.y, S * (.05 + p * .14), [.55, .8, .85], (1 - p) * .7, .86, .08, .3, .34));
  },
  b_furnace(v, X, o, S, a, dt, l) {
    const T = this.t, t = this.tp, m = clamp(v.B.m, 0, 1), br = .5 + .5 * Math.sin(T * 1.18 + v.ph), k = (.55 + .45 * br + m * .8 + (v.chg ? .7 : 0)) * (.92 + .08 * Math.sin(T * 19)) * a, B = v.B; this.scr(v, .52 + B.tx, .675 + B.fy, t); const x = t[0], y = t[1]; X.spr(l, A.GLOW, x, y, S * .42, S * .24, 0, LC.fire, .75 * k, 1); X.spr(l, A.CORE, x, y + S * .01, S * .3, S * .14, 0, [1, .55, .16], .35 * k, 1); X.light(x, y + S * .12, S * .85, LC.fire, .9 * k); X.book(l, M.FLAME, x, y - S * .005, S * .2, S * .11, (T * 30) % 35, LC.fire, .5 * k, 1.1, .05, 0);
    if (v.dead) return; this.part(v, 3, .8, t); if (Math.random() < dt * (4 + br * 6)) X.embers(t[0], t[1], 1, 40, LC.fire, .9, l); if (Math.random() < dt * 2.2) X.puffs(t[0], t[1] - S * .02, 1, 14, S * .09, [.2, .17, .16], .5, { up: 34, l }); this.part(v, 11, 1, t); if (Math.random() < dt * 4) X.embers(t[0], t[1], 1, 24, LC.fire, .7, l);
    if (Math.random() < dt * (m > .5 ? 7 : .95) * X.n(1)) this.leaf('f', x + rnd(-.08, .08) * S, y, S, 1);
  },
  // the half on top is the half that shields it: it burns or it is ice, it lights the ground, and the other half hangs in the dark
  b_wheel(v, X, o, S, a, dt, l) {
    const T = this.t, t = this.tp; if (v.side == null) return; v.sf = v.sf ?? v.side; v.sf += ((v.B.ta == null ? v.side : sm(.3, .7, .5 - .5 * Math.sin(v.B.turn))) - v.sf) * Math.min(1, dt * 7); const w = 1 - v.sf, C = SIDEC, x = o.p.x - S * .03, y = o.y - S * .47, hi = o.y - S * .72; for (let s = 0; s < 2; s++) { const k = (s ? v.sf : w) * a; if (k < .02) continue; const c = C[s]; X.light(x, hi, S * .85, c, 1.05 * k); X.light(x, o.y + S * .1, S * .8, c, .75 * k); X.spr(LG, A.GLOW, x, o.y + S * .02, S * 1.3, S * .4, 0, c, .55 * k, 1); if (this.Q > 2) X.spr(l, A.GLOW, x, hi - S * .04, S * .95, S * .5, 0, c, .2 * k, 1); }
    if (v.dead) return; const n = this.Q > 2 ? 7 : this.Q ? 5 : 3; if (w > .05) for (let i = 0; i < n; i++) { const q = -2.75 + (i + .5) / n * 2.36, z = S * (.11 + .05 * Math.sin(i * 2.7 + T * 2)) * w; X.book(l, M.FLAME, x + Math.cos(q) * S * .335, y + Math.sin(q) * S * .325 - z * .35, z * .95, z * 1.6, (T * 32 + i * 9) % 35, LC.fire, w * .95 * a, 1.15, .1, i & 1); } if (w > .5 && Math.random() < dt * 16) { const q = rnd(-2.8, -.35); X.embers(x + Math.cos(q) * S * .34, y + Math.sin(q) * S * .33, 1, 50, LC.fire, 1, l); }
    if (v.sf > .05) { for (let i = 0; i < n; i++) { const q = -2.75 + (i + .5) / n * 2.36, z = S * (.15 + .035 * Math.sin(i * 1.9)) * v.sf; X.spr(l, A.SHARD, x + Math.cos(q) * S * .365, y + Math.sin(q) * S * .355, z * .6, z * 1.25, q + 1.5708, [.62, .95, 1.1], 1, v.sf * .9 * a, .7); X.spr(l, A.FLARE, x + Math.cos(q) * S * .4, y + Math.sin(q) * S * .39, z * .7, z * .7, .4, LC.cold, .8 * Math.max(0, Math.sin(T * 2.3 + i * 2.1)), v.sf * a); } if (v.sf > .5 && Math.random() < dt * 18) { const q = rnd(-2.9, -.25); X.p({ x: x + Math.cos(q) * S * .36, y: y + Math.sin(q) * S * .34, vx: rnd(-14, 14), vy: rnd(14, 40), m: rnd(1, 1.7), s: rnd(6, 11), cell: A.FLAKE, c: LC.cold, k: 1.5, r: rnd(6), vr: rnd(-2, 2), wb: 10, l }); } }
    if (Math.random() < dt * (7 + Math.min(20, Math.abs(v.B.tv || 0) * 14))) { const s = Math.random() < .5 ? -1 : 1; X.p({ x: x + s * S * rnd(.26, .36), y: y + rnd(-.1, .15) * S, vx: s * rnd(4, 26), vy: 10, g: 520, m: .9, s: rnd(4, 8), cell: A.DROP, c: [.55, .85, .95], k: 1, l, fl: o.y + rnd(-4, 6) }); }
  },
};
Object.assign(Field.prototype, {
  // one sheet of paper takes to the air. The clerk's burn as they go up
  leaf(k, x, y, S, z = 1) { if (this.cm || (this.fly?.length || 0) > (this.Q > 1 ? 9 : 3)) return; const im = page(k); if (!im) return; const X = this.FX, f = k === 'f', s = S * rnd(.05, .075) * (f ? 1 : .9), d = rnd(1.5, 2.3), x1 = x + rnd(-.42, .42) * S * z, y1 = f ? y - S * rnd(.62, .95) : y + S * rnd(.06, .3), sw = rnd(9); this.toss({ im, x0: x, y0: y, x1, y1, arc: f ? .2 : 1.5 * z, s0: s, s1: f ? s * .35 : s, r0: rnd(-.6, .6), r1: rnd(-3, 3), d, flip: rnd(6, 11), sway: sw, out: 1 }); if (f) X.ev(d * XR, p => { const q = p, u = x + (x1 - x) * q + Math.sin(q * 9 + sw) * this.geo.cw * .22, w = lerp(y, y1, q) - Math.sin(q * 3.14) * .2 * this.geo.cw; X.spr(LF, A.GLOW, u, w, s * 2.6, s * 2.6, 0, LC.fire, .7 * (1 - q), 1, 1); if (Math.random() < .18) X.embers(u, w, 1, 16, LC.fire, .8); }); },
  // the furnace puts its foot down
  stomped(v, k) { const i = v.B.R.legs[k]; if (i == null) return; const X = this.FX, t = this.tp; this.part(v, i, 1, t); X.foot(t[0], this.place(v).y, this.air().st, 1.5, 1); X.embers(t[0], t[1], 5, 110, LC.fire, .9); this.kick(this.cm ? 0 : 2.6); v.B.jolt = Math.max(v.B.jolt, .35); },
  // dragged: heels cut the ground
  heels(v) { const X = this.FX, st = this.air().st; X.ev(.8, (p, tt, dt) => { if (v.dead) return; const o = this.place(v); if (Math.random() < dt * 13) X.spray(o.p.x + rnd(-.2, .2) * o.S, o.y - 2, st, .36); }); const p = this.foot(v), a = [p.x, p.y]; X.after(.25, () => X.mark(D.CRACK, a[0], a[1] + 8, p.s * .45, [.5, .7, .72], 1.6, { heat: .3, dark: .8, sp: 6 })); },
  // a chain of real links along a line of points; go slides them along it
  chain(l, p, w, go, a = 1, n = 60) { const X = this.FX; let L = 0; const N = p.length / 2; for (let i = 1; i < N; i++) L += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); const st = Math.max(w * 1.05, L / n); let s = ((go % (st * 2)) + st * 2) % (st * 2) - st * 2, j = 0, i = 1, at = 0; X.strip(l, p, () => w * .16, () => a, [.03, .035, .04], M.TENDRIL, -.98, .2, 1); for (; s < L; s += st, j++) { if (s < 0) continue; let sg = Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); while (i < N - 1 && at + sg < s) { at += sg; i++; sg = Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); } const u = (s - at) / (sg || 1), x = lerp(p[i * 2 - 2], p[i * 2], u), y = lerp(p[i * 2 - 1], p[i * 2 + 1], u), r = Math.atan2(p[i * 2 + 1] - p[i * 2 - 1], p[i * 2] - p[i * 2 - 2]), f = j & 1; X.spr(l, A.RING, x, y, w * 1.75, w * (f ? .55 : 1.05), r, [.05, .04, .04], 1, a, 1); X.spr(l, A.RING, x, y - w * .05, w * 1.55, w * (f ? .4 : .88), r, f ? [.95, .78, .66] : [1.7, 1.38, 1.08], 1, a, 1); } },
  // its chain goes out past everyone, round something at your feet, and everything on it comes with it
  haul(v) {
    const X = this.FX, U = this.geo.cw, W = this.W, H = this.H, t = this.tp, L = [...this.V.values()].filter(w => !w.boss && !w.ally && !w.dead && w.in > .3).slice(0, this.Q > 1 ? 12 : 7), G = [[], [], []]; for (const w of L) G[clamp(w.X / COLS * 3 | 0, 0, 2)].push(w); const q = new Float32Array(28);
    X.ev(2.3, (p, tt) => { const out = eo(clamp(p / .13, 0, 1)), pull = sm(.16, .28, p) * (1 - sm(.8, .95, p)), al = Math.min(1, (1 - p) * 5), go = -Math.max(0, tt - .36) * U * 3.4; this.part(v, 5, .3, t); const x0 = t[0], y0 = t[1]; for (let g = 0; g < 3; g++) { const M_ = G[g].filter(w => !w.dead).sort((a, b) => a.Y - b.Y); if (!M_.length && L.length) continue; const x1 = W / 2 + (g - 1) * Math.min(W * .3, U * 2.4), P = [[x0, y0], ...M_.map(w => { const o = this.place(w); return [o.p.x, o.y - o.S * .3]; }), [x1, H + 8]], n = q.length / 2, sg = P.length - 1; for (let i = 0; i < n; i++) { const u = i / (n - 1) * out * sg, k = Math.min(sg - 1, u | 0), z = u - k; q[i * 2] = lerp(P[k][0], P[k + 1][0], z) + Math.sin(tt * 60 + i * 2) * 1.3 * pull; q[i * 2 + 1] = lerp(P[k][1], P[k + 1][1], z) + Math.sin(z * 3.14) * U * .22 * (1 - pull); } this.chain(LF, q, U * .23, go, al, 40); if (out > .9) for (let i = 1; i < P.length - 1; i++) { const r = M_[i - 1] ? this.place(M_[i - 1]).S * .27 : U * .4, z = this.lk || (this.lk = new Float32Array(10)); for (let j = 0; j < 5; j++) { const a = j / 4 * 3.14; z[j * 2] = P[i][0] + Math.cos(a) * r; z[j * 2 + 1] = P[i][1] + Math.sin(a) * r * .42 - r * .1; } this.chain(LF, z, U * .17, go * .5, al, 9); if (pull > .5 && Math.random() < .12) X.sparks(P[i][0], P[i][1], 1, 150, LC.fire); } if (out > .95 && Math.random() < .25 * pull) X.sparks(x1, H - 4, 2, 260, LC.fire); } X.light(W / 2, H, W * .5, LC.fire, .4 * pull); });
    sfx('a_chain', { v: 2.6, rate: .8 }); X.after(.36, () => { sfx('a_chain', { v: 2.4, rate: .62 }); this.kick(9); }); this.wait += this.cm ? 60 : 210;
  },
  // a blow with a look of its own; false hands the rest to the usual ones
  bossAtk(v, e, c) {
    const X = this.FX, U = this.geo.cw, W = this.W, H = this.H, t = this.tp, o = this.place(v), S = o.S, x = o.p.x, y = o.y; switch (v.ty) {
      case 'b_council': { this.scr(v, .33, .6, t); const x0 = t[0], y0 = t[1]; X.shock(x0, y0, S * .34, LC.gold, .4, 1.1, .1, .5); X.flash(x0, y0, S * .26, LC.gold, 1, .14, A.STAR); X.sparks(x0, y0, 14, 300, LC.gold); X.chunks(x0, y0, 4, 230, [10, 12], U * .2); X.puffs(x0, y0, 3, 90, S * .12, [.6, .5, .36], .4); this.kick(10); for (let i = 0; i < 5; i++) this.leaf('c', x + rnd(-.32, .32) * S, y - S * .36, S, 1.4); v.B.jolt = 1; return 0; }
      case 'b_dredge': if (e.k === 'haul') { this.haul(v); return 1; } if (e.k === 'slam') for (let i = 0; i < 6; i++) X.spray(x - S * .3 + rnd(-.1, .1) * S, y, 'wet', 1); return 0;
      case 'b_furnace': this.scr(v, .38, .74, t); X.embers(t[0], t[1], 22, 380, LC.fire, 1.3); X.puffs(t[0], t[1], 4, 120, S * .22, [.24, .2, .19], .5); X.lum(t[0], t[1], S * 1.1, LC.fire, 1.2, .6); for (let i = 0; i < 4; i++) this.leaf('f', t[0] + rnd(-.1, .1) * S, t[1], S, 1.3); return 0;
      case 'b_isolde': this.scr(v, .44, .7, t); for (let i = 0; i < 2; i++) X.shock(x, y, S * (.6 + i * .25), LC.cold, .6 + i * .2, .6, .06, .4); X.lum(t[0], t[1], S, LC.cold, .9, .7); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) X.spray(x + s * S * rnd(.25, .42), y, 'wet', .6); return 0;
      case 'b_wheel': if (e.k === 'slam') for (let i = 0; i < 6; i++) X.spray(x + rnd(-.36, .36) * S, y, 'wet', 1); return 0;
    } return 0;
  },
  });
