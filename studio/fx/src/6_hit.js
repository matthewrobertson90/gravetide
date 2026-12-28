// ================= impact: every blow has a wind-up, a contact and a follow-through, in three sizes =================
// Sizes are read off the events themselves (weigh): 1 a graze, 2 a solid blow (a kill, or a big share of a life), 3 a boss falling, a rush, or a third of a boss gone in one act. 3 is rare: slow for less than half a second, the eye leans in, the lantern flares, the shore answers.
// Time: this.wait is only as long as the next thing has to wait for this one. Bodies, sparks and figures go on by themselves; 'rest' (and with it the finger) does not wait for them.
const TURN_MS = 1750, // what a whole turn of theirs may cost at speed 1, holds not counted; each beyond five adds to it
  COST = { move: 70, blow: 150, hit: 110, tick: 50, st: 10, die: 45, guard: 35, drop: 40, miss: 55, short: 25, frozen: 60, wind: 45, beam: 110, spawn: 50, heal: 50, boom: 60, bump: 110, tide: 200, loot: 40, called: 260, lid: 260, broke: 520 };
const HITL = [0, 0.24, 0.46, 0.6],
  HITB = [0, 0.1, 0.2, 0.34]; // how far a body lights up when it is struck, by the size of the blow
Object.assign(Field.prototype, {
  // ---------- before it is played: how much each blow is ----------
  weigh(L) {
    const H = new Map(),
      at = id => (H.has(id) ? H.get(id) : this.V.get(id)?.hp ?? 0),
      kills = [];
    let foe = 0,
      cast = null,
      boss = 0,
      great = 0,
      need = 0,
      mine = 0,
      ms = 0;
    this.strollers(L);
    for (const e of L) {
      if (e.t === 'theirs') foe = e;
      else if (e.t === 'turn' && foe) {
        foe.ms = ms;
        foe = 0;
      }
      if (foe && !e.wk) ms += COST[e.t] || 0;
      if (e.t === 'cast' || e.t === 'blow' || e.t === 'mswing' || e.t === 'mshot') {
        cast = e;
        e.z = 0;
        if (e.t === 'cast') {
          boss = 0;
          mine = 1;
        }
      } else if (e.t === 'spawn' && e.u) H.set(e.u.id, e.u.hp);
      else if (e.t === 'heal') H.set(e.id, at(e.id) + e.n);
      else if (e.t === 'hit' || e.t === 'tick' || e.t === 'bump') {
        const v = this.V.get(e.id),
          h = at(e.id),
          l = Math.max(0, e.d - (e.g || 0));
        H.set(e.id, h - l);
        if (!v) continue;
        const dies = h > 0 && h <= l,
          k = l / Math.max(1, v.max);
        e.z = dies || k >= (v.boss ? 0.12 : v.me ? 0.16 : 0.3) ? 2 : 1;
        if (dies) {
          kills.push(e);
          if (!foe && !v.ally && l >= h * 2) need++;
        }
        if (v.boss) {
          boss += l;
          if (dies || (!great && !foe && boss >= v.max / 3 && l)) {
            great = 1;
            e.z = 3;
          }
        }
        if (cast) cast.z = Math.max(cast.z, e.z);
      } else if (e.t === 'rush') {
        const k = kills.findLast(k => this.V.get(k.id) && !this.V.get(k.id).ally);
        if (k) {
          k.z = 3;
          if (cast) cast.z = 3;
          great = 1;
        }
      }
    }
    // a build that has outgrown the pack: kills with twice the strength they needed, one after another, or acts played without a pause. It quickens by itself and calms down as soon as something stands up to it
    if (mine) {
      const T = this.t;
      this.did = [...(this.did || []).filter(t => t <= T && T - t < 2.6), T];
      this.swp = need ? Math.min(4, (this.swp || 0) + need) : kills.length ? this.swp || 0 : 0;
      this.qk = clamp(1 + 0.4 * this.swp + (this.did.length > 2 ? 0.5 : 0), 1, 2.5);
      if (great) this.qk = 1; /* the great ones keep their time */
    } else if (L.some(e => e.t === 'theirs')) this.qk = 1;
  },
  // in their turn, whoever only walks has no moment of his own: he sets out with the others and the next one begins. wk on his events
  strollers(L) {
    const a = L.findIndex(e => e.t === 'theirs'),
      b = L.findIndex((e, i) => i > a && e.t === 'turn');
    if (a < 0) return;
    const T = L.slice(a, b < 0 ? undefined : b),
      busy = new Set();
    for (const e of T) {
      if (!/^(move|turnto|plan|short|st|guard|wind)$/.test(e.t) || (e.t === 'move' && e.how !== 'walk')) for (const k of [e.id, e.by, e.a, e.b]) if (k != null) busy.add(k);
    }
    const n = {};
    for (const e of T)
      if (e.id && !busy.has(e.id) && /^(move|short|wind)$/.test(e.t) && !this.V.get(e.id)?.boss) {
        e.wk = 1;
        if (e.t === 'move') n[e.id] = (n[e.id] || 0) + 1;
      }
    if (b >= 0) L[b].wks = Math.max(0, ...Object.values(n)); /* they are there before it is your turn */
  },
  // how fast the clock of the fight goes: never quick through a great moment
  pace() {
    const s = this.speed;
    return this.bigT > 0 ? Math.min(1, s) : Math.max(s, Math.min(3, s * (this.qk || 1)));
  },
  hold(ms) {
    if (this.cm || this.rush > 1 || this.speed > 3 || this.stopCd > 0) return;
    const q = Math.max(1, this.pace());
    this.stopT = Math.max(this.stopT, ms / 1000 / q);
    this.stopCd = 0.16;
  },
  more(re) {
    return this.q.some(e => re.test(e.t));
  },
  // ---------- the wind-up ----------
  // the body draws back from where it is going to strike and lands there after so many ms, however long its own swing is
  coil(v, to, ms, kind, k = 1) {
    const t = v.B.R.d.t,
      l = t[0] + t[1] * 0.8;
    v.B.strike(kind, 0, l / Math.max(0.03, ms / 1000));
    this.aimed(v, to, k);
    this.crouch(v);
  },
  // the knees give and the shoulders go back
  crouch(v) {
    if (this.cm || v.boss) return;
    const w = v.ld || [0, -1],
      B = v.B;
    B.vy += 0.42;
    B.vx -= w[0] * this.face(v) * 0.7;
    B.rv -= w[0] * this.face(v) * 2.6;
  },
  aimed(v, to, k = 1) {
    if (!to) return (v.ld = null);
    const p = this.foot(v),
      dx = to.x - p.x,
      dy = to.y - p.y,
      d = Math.hypot(dx, dy);
    v.ld = d < 4 ? null : [(dx / d) * k, (dy / d) * k];
  },
  mark_(e) {
    const m = this.hero,
      L = e.L || [];
    if (!L.length) return null;
    const q = (m && L.find(p => p[0] === m.y && p[1] === m.c)) || L[Math.floor(L.length / 2)];
    return this.at(q[0], q[1]);
  },
  // ---------- contact ----------
  // the way a blow travels over the screen, from whoever dealt it to whoever has it
  wayOf(v, by) {
    const p = this.foot(v),
      a = by && by !== v && this.foot(by),
      dx = a ? p.x - a.x : 0,
      dy = a ? p.y - a.y : 0,
      d = Math.hypot(dx, dy);
    return d < 4 ? [rnd(-0.5, 0.5), -0.8] : [dx / d, dy / d];
  },
  // the body gives way, lights up for a moment in the colour of what struck it, and comes back
  jar(v, w, z, ty) {
    const cm = this.cm ? 0.25 : 1,
      h = 1.2 - v.B.R.d.wt * 0.55;
    v.kx = w[0] || 0.1;
    v.kd = w;
    v.kt = this.t;
    v.hit = 1;
    v.hz = z;
    v.hc = !ty || ty === 'phys' ? [1.3, 0.72, 0.22] : LC[ty] || LC.white;
    if (v.frz) return;
    v.kb = Math.max(v.kb || 0, [0, 0.1, 0.24, 0.34][z] * h * cm * (v.boss ? 0.45 : 1));
    v.B.hit(w[0], w[1] * 0.7 - 0.2, [0, 0.35, 0.85, 1.25][z] * (v.boss ? 0.5 : 1) * cm, this.face(v));
  },
  // what flies: on along the blow, never back over the figures. The ground at his feet answers too
  chips(v, w, z, ty) {
    const X = this.FX,
      p = this.foot(v),
      S = p.S,
      U = this.geo.cw,
      c = LC[ty] || LC.phys,
      an = Math.atan2(w[1], w[0]),
      x = p.x - w[0] * S * 0.05,
      y = p.y - S * (v.boss ? 0.34 : 0.4);
    for (let i = X.n([0, 4, 9, 14][z]); i-- > 0; ) {
      const a = an + rnd(-0.55, 0.55),
        s = U * rnd(3, 8.5) * (0.7 + z * 0.2);
      X.p({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.8 - U * 0.9, g: 560, dr: 2, m: rnd(0.22, 0.5), s: rnd(3, 6), cell: A.STREAK, st: 0.06, c: i % 3 ? c : LC.gold, k: 2.4 });
    }
    if (z > 1) {
      const st = this.air().st,
        l = this.layerOf(v),
        fy = p.y + p.s * 0.1;
      X.after(0.05, () => {
        X.foot(p.x + w[0] * U * 0.18, fy, st, 1.2 + 0.4 * z, l);
        if (st === 'wet') X.ev(0.7, q => X.ring(LG, p.x, fy, U * (0.3 + eo(q) * (0.35 + 0.2 * z)), [0.62, 0.84, 0.84], (1 - q) * 0.8, 0.88, 0.05, 0.3, 0.4));
      });
    }
  },
  // a guard that holds: the bronze rings between you and him, sparks thrown back in his face, and he is the one who gives way
  clang(v, by, w, part) {
    const X = this.FX,
      p = this.foot(v),
      U = this.geo.cw,
      a = Math.atan2(-w[1], -w[0]),
      cm = this.cm ? 0.25 : 1;
    v.gf = 1.4;
    v.kd = w;
    v.kb = Math.max(v.kb || 0, 0.07 * cm);
    v.B.hit(w[0] * 0.5, 0.5, 0.28 * cm, this.face(v));
    if (by && by !== v && !part && Math.hypot(by.X - v.X, by.Y - v.Y) < 2.4 + (by.boss ? 1 : 0)) {
      by.kd = [-w[0], -w[1]];
      by.kb = Math.max(by.kb || 0, 0.2 * cm * (1.2 - by.B.R.d.wt * 0.7) * (by.boss ? 0.4 : 1));
      by.B.hit(-w[0], -w[1] * 0.6, (by.boss ? 0.25 : 0.6) * cm, this.face(by));
    }
    if (!this.g) return;
    // the bronze that lies round him flares where it was struck, and gives a little
    const x = p.x,
      y = p.y - (v.boss ? p.s * 0.4 : 0) + p.s * 0.02,
      R = p.s * (v.boss ? 1.04 : 0.46),
      q = new Float32Array(26);
    X.ev(0.45, k => {
      const f = 1 - k;
      for (const [d, h, c, o] of [
        [0.1 + 0.16 * eo(k), 0.075, [0.95, 0.52, 0.16], 1],
        [0.05 + 0.05 * k, 0.05, [2, 1.3, 0.6], 1]
      ]) {
        for (let i = 0; i < 13; i++) {
          const b = a + (i / 12 - 0.5) * 2.1;
          q[i * 2] = x + Math.cos(b) * (R + d * U);
          q[i * 2 + 1] = y + Math.sin(b) * (R + d * U) * 0.74;
        }
        X.strip(LG, q, u => U * h * Math.sin(0.25 + u * 2.64), () => Math.min(1, f * 1.8) * o, c, M.SOFT, 3, 0, 0);
      }
      X.light(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.74, U * 1.5, LC.gold, 0.8 * f);
    });
    X.ev(0.2, k => {
      for (let i = 0; i < 13; i++) {
        const b = a + (i / 12 - 0.5) * 1.7;
        q[i * 2] = x + Math.cos(b) * R * (1.1 + 0.2 * k);
        q[i * 2 + 1] = y - p.S * (v.boss ? 0 : 0.24) + Math.sin(b) * R * (1 + 0.2 * k);
      }
      X.strip(LF, q, u => U * 0.034 * Math.sin(0.2 + u * 2.74), () => 1 - k, [2, 1.5, 0.8], M.SOFT, 3, 0, 0);
    });
    const hx = x + Math.cos(a) * R,
      hy = y + Math.sin(a) * R * 0.74 - U * 0.3;
    X.flash(hx, hy, U * (part ? 0.4 : 0.62), [1, 0.86, 0.6], 1.1, 0.16, A.STAR);
    for (let i = X.n(part ? 7 : 16); i-- > 0; ) {
      const b = a + rnd(-1, 1) + (Math.random() < 0.5 ? 0.7 : -0.7),
        s = U * rnd(3, 8);
      X.p({ x: hx, y: hy, vx: Math.cos(b) * s, vy: Math.sin(b) * s * 0.7 - U, g: 620, dr: 1.6, m: rnd(0.25, 0.55), s: rnd(2.5, 5), cell: A.STREAK, st: 0.05, c: i & 1 ? LC.gold : [1, 0.9, 0.7], k: 2.4 });
    }
  },
  // everything one body feels of one blow
  blow(v, by, e, z) {
    const w = e.w || this.wayOf(v, by);
    this.jar(v, w, z, e.ty);
    if (this.g) {
      this.FX.hit(v, { ty: e.ty, crit: e.back, d: e.d, a: Math.atan2(w[1], w[0]), z });
      this.chips(v, w, z, e.ty);
    }
    this.kick(v.me ? 3 + z * 3 : [0, 1.5, 5, 10][z]);
    if (z > 2) this.great(v);
    this.hold([0, 40, 65, 110][z]);
    return w;
  },
  // the great one. Nothing is thrown over the figures: light, water and the ground do it
  great(v) {
    if (this.bigT > 0) return;
    const X = this.FX,
      p = this.foot(v),
      U = this.geo.cw,
      y = p.y + p.s * 0.1,
      wet = this.air().st === 'wet',
      c = wet ? [0.6, 0.86, 0.86] : [0.9, 0.78, 0.55];
    if (this.rush > 1) this.rush = 1;
    this.bigT = v.boss ? 0.62 : 0.55;
    this.flare = 0.55;
    if (!this.cm) {
      this.slow = 0.44;
      this.focus(v, v.boss ? 1.09 : 1.13, 0.4);
    }
    sfx('boom', { v: 1.1, rate: 0.62, x: p.x / this.W });
    sfx('cascade', { v: 0.8 });
    if (!this.g) return;
    for (let i = 0; i < 3; i++)
      X.ev(1.15, k => X.ring(LG, p.x, y, U * (0.4 + eo(k) * (3.4 - i * 0.75)), c, (1 - k) * (0.62 - i * 0.1), 0.9, 0.05 + 0.05 * (1 - k), 0.2, 0.5), i * 0.14);
    X.lum(p.x, y - U * 0.4, U * 3, LAMP, 0.32, 0.5);
    X.warp(p.x, y, U * 2, 0.4, 0.14, 0.5);
    // the wave goes out and lifts whoever and whatever it passes
    for (const u of this.V.values()) {
      if (u === v || u.dead || u.leave) continue;
      const q = this.foot(u),
        d = Math.hypot(q.x - p.x, (q.y - p.y) * 1.4) / U;
      if (d > 0.3)
        X.after(0.06 + d * 0.06, () => {
          if (u.dead || u.frz) return;
          u.B.hit(clamp((q.x - p.x) / U / 3, -0.5, 0.5), -1, (this.cm ? 0.1 : 0.55) / (0.7 + d * 0.25), 1);
        });
    }
    for (const r of this.gp) {
      if (r.wy < this.top - 0.5 || r.wy > this.top + ROWS) continue;
      const q = this.at(r.wy, r.c),
        d = Math.hypot(q.x - p.x, (q.y - p.y) * 1.4) / U;
      X.after(0.06 + d * 0.06, () => {
        r.jt = this.t;
        if (wet && d < 5 && Math.random() < 0.6) X.foot(q.x + rnd(-0.3, 0.3) * q.s, q.y + q.s * 0.2, 'wet', 1.1);
      });
    }
  },
  // where a body lies in the end: thrown on along the blow, and then the water has it
  thrown(v, z) {
    if (v.boss || v.me || this.cm || v.frz) return;
    v.sl = [0, 0.16, 0.34, 0.5][z || 1] * (1.25 - v.B.R.d.wt * 0.6);
    v.kd = v.kd || [v.kx || 0, -0.4];
    if (!this.g) return;
    const p = this.foot(v),
      st = this.air().st,
      x = p.x + v.kd[0] * v.sl * p.s,
      y = p.y + p.s * 0.12 + v.kd[1] * v.sl * p.s * 0.75,
      X = this.FX;
    X.after(0.4, () => {
      X.foot(x, y, st, 1.5, this.layerOf(v));
      if (st === 'wet') {
        X.mark(D.FOAM, x, y, this.geo.cw * 0.46, [0.42, 0.6, 0.6], 1.1, { m: M.FROST, dark: 0.3, heat: 0.15, sp: 6, gr: 1 });
        X.ev(1, k => X.ring(LG, x, y, this.geo.cw * (0.2 + eo(k) * 0.55), [0.55, 0.78, 0.8], (1 - k) * 0.6, 0.9, 0.04, 0.3, 0.4), 0.12);
      }
    });
  },
  // against a rock: he stops dead, the rock gives a little, and it is the stone that comes off
  crash(v, e) {
    const X = this.FX,
      p = this.foot(v),
      r = this.at(e.y, e.c),
      U = this.geo.cw,
      dx = r.x - p.x,
      dy = r.y - p.y,
      d = Math.hypot(dx, dy) || 1,
      w = (this.bw = [dx / d, dy / d]);
    this.jar(v, w, 2);
    v.kb = this.cm ? 0.06 : 0.3;
    v.B.hit(-w[0], -0.6, this.cm ? 0.2 : 1, this.face(v));
    for (const q of this.gp) if (Math.hypot(q.c - e.c, q.wy - e.y) < 1.01) q.jt = this.t;
    if (this.g) {
      const y = r.y - U * 0.3;
      X.flash(r.x, y, U * 0.5, LC.gold, 1, 0.13, A.STAR);
      const a0 = Math.atan2(-w[1], -w[0]);
      for (let i = X.n(9); i-- > 0; ) {
        const a = a0 + rnd(-1.1, 1.1),
          s = U * rnd(1.4, 3.6);
        X.p({ x: r.x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6 - U * rnd(1, 2.6), g: 980, dr: 0.4, m: rnd(0.5, 0.9), s: U * rnd(0.07, 0.17), s1: U * 0.06, prop: [4, 7][i & 1], r: rnd(TAU), vr: rnd(-12, 12), fl: r.y + rnd(0, 14), c: LC.white, fade: 1 });
      }
      X.puffs(r.x, r.y, 4, 120, U * 0.5, [0.42, 0.42, 0.38], 0.5);
      X.foot(p.x, p.y + p.s * 0.1, this.air().st, 1.8, this.layerOf(v));
      X.shock(r.x, r.y + U * 0.1, U * 1.1, LC.phys, 0.35, 0.8, 0.1, 0.5);
    }
    sfx('slam', { v: 1, rate: 0.9 });
    sfx('hit', { v: 0.9, rate: 0.7, x: p.x / this.W });
    this.kick(11);
    this.hold(85);
  },
  // ---------- how each size sounds: light, full, and the big one (great). A boss is heavier to strike, a shield is iron ----------
  ring_(v, e, z, pan) {
    if (e.back) sfx('crit', { ty: e.ty, ...pan });
    else sfx('hit', { ty: e.ty, ...pan, v: z > 1 ? 1.1 : 0.62, rate: z > 1 ? 0.88 : 1.22 });
    if (v.boss) sfx('stagger', { v: 0.22 + 0.18 * z, rate: 0.72 });
    else if (z > 1) sfx('cull', { v: 0.7, rate: 0.9, ...pan });
  },
  clank(big) {
    sfx('block', { v: big ? 1.3 : 1, rate: big ? 0.72 : 0.92 });
    if (big) sfx('stagger', { v: 0.35, rate: 1.75 });
  }
});
