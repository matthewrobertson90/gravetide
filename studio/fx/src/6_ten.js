// ================= 10.0: the rules' own events played out, the marks on the ground, and what stands over people =================
// Every square is a square of the whole shore, as in the rules. this.top is the first row of the window, this.cy the row the eye has got to, this.R the part of the picture the board may use.
// c.js talks to this and to nothing else here: start(v), send(events), rest(v), show(I), pickAt(x, y), speed, hurry().
Object.assign(RIGS, { m_hound: RIGS.hound, c_dog: RIGS.hound, m_husk: RIGS.m_husk || RIGS.husk });
for (const k of ['h_', 'c_', 'm_'])
  for (const id of {
    h_: ['pyre', 'storm', 'reaver', 'stalker', 'binder'],
    c_: ['deckhand', 'bell', 'powder', 'lamp', 'gunner', 'net', 'diver', 'captain', 'echo', 'decoy', 'rod'],
    m_: ['choir', 'husk', 'hound']
  }[k])
    TALL[k + id] = k === 'h_' ? 1.86 : 1.66;
TALL.c_decoy = 1.45;
TALL.c_rod = 1.9;
LOW.m_hound = 1;
const SMALL = 0.84,
  BOSSY = { b_harbour: 0.085, b_saint: 0.042, b_witch: 0.022, b_moth: 0.022, b_isolde: 0.045, b_dredge: 0.02, b_furnace: 0.02, b_council: 0.016, b_wheel: 0.02 };
const PQ = 96,
  MS = self.devicePixelRatio > 1.2 ? 1.5 : 1, // the sheet of marks is finer on a fine screen
  KC = {
    guard: '#e0a95a',
    might: '#ffcf5e',
    burn: '#ff8b3d',
    poison: '#a7d65a',
    bleed: '#ff6a63',
    chill: '#8fd8ff',
    shock: '#ffe85c',
    exposed: '#ff9fc0',
    weak: '#b9a7ff'
  },
  WN = { guard: 'Guard', might: 'Might', burn: 'Burn', poison: 'Poison', bleed: 'Bleed', chill: 'Chill', shock: 'Shock', exposed: 'Exposed', weak: 'Weakened' };
// signs, drawn in a 64 by 64 box
const SG = {
    blade: 'M56 3l5 5-33 33 6 6-5 5-8-8-11 12-6-6 12-11-8-8 5-5 6 6z',
    bow: 'M12 4c26 4 44 22 48 48l-6-2C48 30 34 16 14 10zM12 4l46 46-4 4L10 10zM6 50l36-36 8 8-36 36z',
    slam: 'M32 60L10 34h13V4h18v30h13z',
help: 'M32 4l25 26H42v12H22V30H7zM22 48h20v10H22z', // he makes the others stronger
    call: 'M8 24h12L44 8v48L20 40H8zM50 20c8 6 8 18 0 24z',
    shell: 'M32 3l25 8v18c0 16-10 26-25 32C17 55 7 45 7 29V11z',
    ice: 'M32 2l9 26-3 34h-12l-3-34zM14 26l6 12-2 24H8L6 40zM50 26l8 14-2 22H46l-2-24z',
    pull: 'M58 8v22c0 14-10 24-24 24-8 0-14-3-19-8l-9 8V30h24l-9 8c3 3 8 5 13 5 8 0 13-6 13-13V8z',
    mend: 'M26 6h12v20h20v12H38v20H26V38H6V26h20z',
    skull: IC.skull,
    wind: 'M14 4h36v7h-4c0 10-5 15-10 21 5 6 10 11 10 21h4v7H14v-7h4c0-10 5-15 10-21-5-6-10-11-10-21h-4z',
    burn: IC.flame,
    bleed: IC.drop,
    poison: IC.spore,
    chill: IC.spike,
    shock: IC.bolt,
    exposed: IC.eye,
    weak: IC.rend,
    cage: IC.cards,
    latch: IC.life,
    foot: 'M18 4h20v28c4 6 20 6 20 18v8H16zM16 60h42v3H16z'
  },
  SGP = {},
  sgp = k => SGP[k] || (SGP[k] = new Path2D(SG[k] || SG.blade));
// how each kind of blow looks: rng thrown, big a great one's
const KB = {
  shot: { rng: 1, k: 'shoot' },
  roll: { k: 'roll' },
  cross: { rng: 1, k: 'cast' },
  drop: { rng: 1, k: 'cast' },
  net: { rng: 1, k: 'net' },
  pot: { rng: 1, k: 'pot' },
  slam: { k: 'crush' },
  arc: { k: 'crush' },
  burst: { k: 'blow' },
  pull: { rng: 1, k: 'haul' }
};
const LOOKS = { glacierspike: 'proj', splitvolley: 'proj', venomfang: 'proj', stormleash: 'arc' };
Object.assign(Field.prototype, {
  // ---------- setting out ----------
  shoreInit() {
    this.off = this.ofx = this.ox = this.cx = this.oy = this.cy = this.cv_ = this.cum = this.pk0 = this.pkx = this.bf = 0;
    this.gp = [];
    this.wd = COLS;
    this.gk = new Uint8Array(WR * WC);
    this.sh = [0, 1].map(() => ({ want: new Uint8Array(SHX * SHY * 4), cur: new Uint8Array(SHX * SHY * 4) }));
    this.shT = 0;
    this.shOn = null;
    this.cq = [0, 0];
    this.r0 = 0;
    this.r1 = -1;
    this.lullT = this.fogK = this.dk = 0;
    this.I = {};
    this.top = 0;
  },
  start(v) {
    this.C = v;
    this.V.clear();
    this.N = [];
    this.q = [];
    this.fly = [];
    this.wait = this.pin = this.nap = 0;
    this.B = null;
    this.BQ = [];
    this.hurt = this.flash = this.shake = this.slow = this.stopT = 0;
    this.t0 = this.t;
    this.act = null;
    this.rush = this.pc = this.qk = 1;
    this.bigT = this.flare = this.swp = 0;
    this.did = [];
    this.I = {};
    this.FX.reset();
    this.scene = v.look ?? v.bio;
    this.airO = { 6: AIRS.harbour, 7: AIRS.under, 8: AIRS.street }[this.scene] || null;
    this.oy = this.ox = this.ofx = this.pk0 = this.pkx = this.bf = this.bk = 0;
    this.wd = v.w || COLS;
    this.left = this.cx = v.left || 0;
    this.cvx = 0;
    this.top = this.cy = v.top;
    this.cv_ = 0;
    this.off = -v.top;
    this.gp = [];
    this.gk.fill(0);
    this.shOn = null;
    for (const q of this.sh) (q.want.fill(0), q.cur.fill(0)); /* nothing of the last place lies about in this one */
    this.shT = 0;
    this.fire0 = '';
    this.L0 = [];
    this.laid(v.things);
    this.ground(this.L0, -2, Math.min(WR - 4, v.h + 2), 1);
    for (const t of v.things) if (t.open) for (const p of this.gp) if (p.wy === t.y && p.c === t.c) p.open = 1;
    for (const u of v.units) this.unit(u, 1);
    this.lights(v.fire);
    const two = k => (k === 'keg' ? ['prop/keg'] : ['mon/' + k, 'mon/' + k + '_a']),
      gk = this.floorKey(),
      first = [`bio/${this.scene}`, gk, ...v.units.flatMap(u => two(u.ty)), ...[1, 2, 3].map(n => `prop/${v.bio}_rock${n}`), 'prop/chest', 'prop/chest_open', 'prop/lantern'],
      keep = new Set([...first, ...v.pre.flatMap(two)]);
    const old = k => ((k.startsWith('bio') || k.startsWith('mon/b_')) && !keep.has(k)) || k.startsWith('v:') || k === 'scn';
    if (this.g) for (const k of [...this.g.T.keys()]) if (old(k)) this.g.drop(k);
    for (const [k, e] of [...BM])
      if (old(k)) {
        e.v?.close?.();
        BM.delete(k);
      }
    ART.load(first).then(() => ART.load([...keep]));
    this.pre = [...keep];
    this.fn = -1500;
    this.open = performance.now();
    if (this.g) {
      this.g.blank();
      this.g.rush = this.g.fr + 60;
    }
    this.size();
    this.paint();
    if (!this.raf) {
      this.last = performance.now();
      const f = n => {
        this.raf = requestAnimationFrame(f);
        const d = n - this.last;
        this.last = n;
        this.tune(d);
        this.step(Math.max(0, Math.min(50, d)) / 1000);
      };
      this.raf = requestAnimationFrame(f);
    }
  },
  pull() {},
  // everything that stands or lies on the ground, from the start or once something has changed there
  laid(things) {
    const v = this.C,
      S = new Set(things.map(t => t.y * this.wd + t.c)),
      at = t => (THING[t.k] ? t.k : 'shrine');
    this.L0 = [];
    for (let y = 0; y < v.h; y++)
      for (let c = 0; c < this.wd; c++) if (v.g[y][c] === DEEP || (v.g[y][c] && !S.has(y * this.wd + c))) this.L0.push([y, c, ['', 'rock', 'deep', 'oil', 'pool'][v.g[y][c]] || 'deep']);
    for (const t of things) this.L0.push([t.y, t.c, at(t)]);
  },
  things(L) {
    this.laid(L);
    this.fire0 = '-';
    this.ground(this.L0, 0, Math.min(WR - 4, this.C.h));
  },
  unit(u, still) {
    const n = {
      ...u,
      st: { ...u.st },
      w: u.s,
      h: u.s,
      X: u.c + (u.s - 1) / 2,
      Y: u.y + u.s - 1,
      shp: u.hp,
      in: still ? 1 : 0,
      roar: still ? 1 : 0,
      hit: 0,
      lunge: 0,
      kb: 0,
      stp: 0,
      vx: 0,
      ph: Math.random() * 6,
      sz: 1,
      tn: u.ally ? [1, 1, 1] : [rnd(0.96, 1.03), rnd(0.97, 1.03), rnd(0.96, 1.03)],
      ail: {},
      ax: [0, 0, 0, 0, 0, 0],
      mv: 0,
      pvx: 0,
      elt: u.ally ? 'fire' : BTY[this.C.bio],
      born: performance.now()
    };
    n.Y1 = n.Y;
    n.slk = n.slp ? 1 : 0;
    n.fa = Math.atan2(u.f[0], u.f[1]);
    n.B = new Body(Rig.of(n.ty), n);
    if (n.B.R.d.mill) {
      n.B.ta = n.B.tg = n.B.tv = 0;
      n.side = 0;
    }
    this.V.set(n.id, n);
    if (n.me) this.hero = n;
    const k = 'mon/' + n.ty;
    if (this.g && n.ty !== 'keg' && !this.g.T.has(k)) this.pre = [k, k + '_a', ...this.pre.filter(q => q !== k && q !== k + '_a')];
    return n;
  },
  // ---------- where the board lies ----------
  size() {
    const p = this.cv.parentElement.getBoundingClientRect(),
      b = (this.box || this.cv.parentElement).getBoundingClientRect();
    if (!p.width || !p.height || !b.width) return;
    const W = p.width,
      H = p.height,
      dp = devicePixelRatio || 1,
      ar = W * H,
      d = Math.min(this.Q < 2 ? 1.5 : 2, dp, Math.max(1, Math.sqrt(5e6 / ar)));
    this.W = W;
    this.H = this.Hc = H;
    this.d = d;
    this.R = { x: b.left - p.left, y: b.top - p.top, w: b.width, h: b.height };
    this.cv.style.height = this.ov.style.height = H + 'px';
    const w = Math.round(W * d),
      h = Math.round(H * d);
    if (this.ov.width !== w || this.ov.height !== h) {
      this.ov.width = w;
      this.ov.height = h;
    }
    this.dol = { k: 1, dy: 0, hz: 0 };
    if (this.g) {
      this.g.size(W, H, Math.min(dp, [0.8, 1, 1.35, 1.7, 2][this.Q], Math.sqrt([0.6e6, 1.1e6, 1.9e6, 3.2e6, 5.5e6][this.Q] / ar)));
      this.g.drop('scn');
    }
    this.lie();
    const G = this.geo;
    this.dol.hz = G.hz;
    if (this.g) this.g.grid(G);
  },
  // one true plane from the far edge to the near one. Past the far edge the shore curves away and is gone by the skyline
  lie() {
    const R = this.R,
      s0 = 0.86,
      a = 1 - s0;
    const HEAD_ = R.y > 8 ? 0.5 : 0.95, // (nothing lies over it on a phone on its side) room over the far row for whoever stands in it, in squares
      FLAT = 0.6; // no square is lower than this, to its width
    let cw = Math.min((R.w - 8) / COLS, 150),
      hd = cw * HEAD_,
      hh = R.h - hd - 6;
    const most = cw * ROWS * 0.9;
    if (hh > most) hh = most;
    else if (hh < cw * ROWS * FLAT) {
      cw = (R.h - 6) / (ROWS * FLAT + HEAD_);
      hd = cw * HEAD_;
      hh = cw * ROWS * FLAT;
    }
    const spare = R.h - hd - 6 - hh,
      top = R.y + hd + spare * 0.62,
      bot = top + hh,
      hz = top - Math.max(16, cw * 0.42),
      d0 = (hh * s0) / ROWS,
      g = top - hz,
      mx = R.x + R.w / 2;
    const sr = r => {
        if (r >= 0) return s0 / (1 - (a * r) / ROWS);
        const q = Math.exp((d0 * r) / g);
        return s0 * (1 - 0.5 * (1 - q) * (1 - q));
      },
      yr = r => (r >= 0 ? top + (hh * (sr(r) - s0)) / a : hz + g * Math.exp((d0 * r) / g)),
      ry = y => {
        if (y >= top) {
          const s = s0 + (a * (y - top)) / hh;
          return (ROWS * (1 - s0 / s)) / a;
        }
        return (g / d0) * Math.log(Math.max(0.001, (y - hz) / g));
      };
    this.geo = { mx, top, bot, cw, hz, s0, d0, sr, yr, ry, xr: (c, r) => mx + (c - COLS / 2) * cw * sr(r) };
  },
  sky() {
    return this.geo.hz;
  },
  frame(a) {
    const W = this.W,
      H = this.H,
      w = a ? a.naturalWidth || a.w : 1600,
      h = a ? a.naturalHeight || a.h : 1500,
      hz = this.geo.hz,
      s = Math.max((W + 34) / w, (hz + 8) / (h * 0.3)),
      ih = h * s,
      T = H - hz + 8;
    return { w: w * s, h: ih, y: hz - ih * 0.3, hz, ky: clamp((300 * s) / hz, 1, W > H ? 1.7 : 1.35), T, st: Math.max(0, T - ih * 0.7) };
  },
  at(y, c) {
    const G = this.geo,
      r = y + 0.62 + this.off,
      k = G.cw * G.sr(r);
    return { x: G.mx + (c - this.cx + 0.5 - COLS / 2) * k, y: G.yr(r), s: k };
  },
  foot(v) {
    const p = this.at(v.Y, v.X);
    if (v.boss) {
      p.S = this.geo.cw * 2.75;
      p.y += p.s * 0.22 + (BOSSY[v.ty] || 0) * 1.5 * p.S;
    } else p.S = p.s * BIG(v) * SMALL * (v.r ? 1.1 : v.cap != null ? 1.14 : 1) * (1 - 0.13 * (v.cr || 0));
    return p;
  },
  meAt() {
    return this.hero ? this.foot(this.hero) : { x: this.W / 2, y: this.H, s: this.geo.cw, S: this.geo.cw };
  },
  hand() {
    const p = this.meAt();
    return { x: p.x + p.S * 0.12, y: p.y - p.S * 0.52 };
  },
  foes() {
    return [...this.V.values()].filter(v => !v.dead && !v.ally && !v.leave && !v.slp);
  },
  face(v) {
    if (v.me) return v.fc ?? 1;
    if (Math.abs(Math.cos(v.fa || 0)) > 0.5) v.fc = Math.cos(v.fa) > 0 ? -1 : 1;
    return v.fc ?? (v.fc = v.ph > 3 ? 1 : -1);
  },
  // a finger means the square it is on. If nobody stands there, and it is not one that is lit, the body that covers the spot is meant
  pickAt(px, py) {
    const G = this.geo,
      r = G.ry(py),
      c = (px - G.mx) / (G.cw * G.sr(Math.max(0, r))) + COLS / 2;
    if (r < -0.9 || r > ROWS + 0.35 || c < -0.3 || c > COLS + 0.3) return null;
    const y = clamp(Math.floor(r), 0, ROWS - 1) + this.top,
      x = clamp(Math.floor(c + this.cx), this.left, this.left + COLS - 1),
      on = (v, y, c) => y >= v.y && y < v.y + v.h && c >= v.c && c < v.c + v.w,
      L = [...this.V.values()].filter(v => !v.dead && !v.leave && v.in > 0.5);
    if (!this.I.lit?.size) for (const v of L) if (v.wear && v.wx != null && Math.hypot(px - v.wx, py - v.wy_) < v.wS * 0.36) return [v.y, v.c];
    if (r > -0.05 && (L.some(v => on(v, y, x)) || this.I.lit?.has(y * this.wd + x))) return [y, x];
    let b = null;
    for (const v of L) {
      if ((v.me || v.ally) && r > -0.05) continue;
      /* your own hat never hides a square */ if (v.boss && r > -0.05 && this.I.ok?.has(y * this.wd + x)) continue;
      const o = this.place(v);
      if (Math.abs(px - o.p.x) < o.S * 0.26 && py < o.y + 4 && py > o.y - o.S * (LOW[v.ty] ? 0.6 : 0.86) && (!b || v.Y > b.Y)) b = v;
    }
    return b ? [b.y, b.c] : r > -0.25 ? [y, x] : null;
  },
  // ---------- playing it out ----------
  send(L) {
    this.weigh(L);
    this.q.push(...L);
  },
  busy() {
    return this.q.length > 0 || this.wait > 0 || !!this.pin;
  },
  hurry() {
    this.rush = this.rush > 1 ? 9 : 3.5; /* one tap hastens it, a second one ends it */
  },
  // the state after everything has been played: what stands where is put right to the last figure
  rest(w) {
    const seen = new Set();
    for (const u of w.units) {
      seen.add(u.id);
      let v = this.V.get(u.id);
      if (!v || v.dead || v.leave) {
        if (v) this.V.delete(u.id);
        v = this.unit(u, 1);
      }
      const { hp, max, g, y, c, f, slp, r } = u;
      if (v.y !== y || v.c !== c) v.wp = null;
      Object.assign(v, { hp, max, g, y, c, f, slp, r, foot: u.foot, foot0: u.foot0, st: { ...u.st }, chg: u.chg, pose: u.pose, tr: u.tr, drown: 0 });
      v.w = v.h = v.s = u.s;
    }
    for (const v of this.V.values()) if (!seen.has(v.id) && !v.dead && !v.leave) v.slp ? (v.leave = this.t) : this.V.delete(v.id);
    if (w.top !== this.top) this.top = w.top;
    if (w.left != null) this.left = w.left;
    this.lights(w.fire);
    /* what is still in the air makes room for what comes next */ for (const n of this.N) if (!n.crit) n.d = Math.max(0.35, Math.min(n.d, n.t + 0.5));
    this.act = null;
    this.rush = this.pc = 1;
    this.nf = 0;
  },
  lights(fire) {
    const k = Object.keys(fire).join();
    if (k === this.fire0) return;
    this.fire0 = k;
    this.ground([...this.L0, ...Object.keys(fire).map(k => [Math.floor(k / this.wd), k % this.wd, 'fire'])], this.top - 1, this.top + ROWS + 1);
  },
  // look a third of a second into the queue, so a creature has already drawn back by the time its blow is due
  ahead2() {
    let eta = Math.max(0, this.wait),
      n = 0;
    for (const e of this.q) {
      if (eta > 520 || n++ > 30) return;
      if (e.t === 'move') eta += 75 * this.pc;
      else if (e.t === 'blow') {
        const v = this.V.get(e.id);
        if (!v || e.pre || v.dead) continue;
        const t = v.B.R.d.t,
          lead = t[0] + t[1] * 0.8;
        if (eta <= lead * 1000) {
          e.pre = 1;
          this.wind(v, KB[e.k] || {}, 0);
          v.B.sk = lead / Math.max(v.boss ? 0.2 : 0.12, eta / 1000);
          this.aimed(v, this.mark_(e));
          this.crouch(v);
        }
        return; /* one draws back at a time */
      } else if (e.t === 'hit') eta += 95 * this.pc;
      else if (/^(spawn|die|rest)$/.test(e.t)) return;
    }
  },
  // begin a blow that was not seen coming; returns how long until it lands
  swing(v, e, o) {
    const t = v.B.R.d.t,
      l = t[0] + t[1] * 0.8;
    if (e.pre) return v.B.at >= 0 && v.B.at < l ? Math.min(0.2, (l - v.B.at) / v.B.sk) : 0;
    this.wind(v, o, 0);
    const s = v.boss ? 0.2 : 0.13;
    v.B.sk = l / s;
    this.aimed(v, this.mark_(e));
    this.crouch(v);
    return this.cm ? 0.04 : s;
  },
  roll(dt) {
    const x = this.cy - this.top,
      c0 = this.cy;
    if (this.cm || (Math.abs(x) < 0.002 && Math.abs(this.cv_) < 0.01)) {
      this.cy = this.top;
      this.cv_ = 0;
    } else {
      const w = 11,
        e = Math.exp(-w * dt),
        t = (this.cv_ + w * x) * dt;
      this.cy = this.top + (x + t) * e;
      this.cv_ = (this.cv_ - w * t) * e;
    }
    const d = c0 - this.cy;
    this.cum += d;
    this.off = -this.cy;
    const z = this.cx - this.left,
      x0 = this.cx;
    if (this.cm || (Math.abs(z) < 0.002 && Math.abs(this.cvx) < 0.01)) {
      this.cx = this.left;
      this.cvx = 0;
    } else {
      const w = 11,
        e = Math.exp(-w * dt),
        t = (this.cvx + w * z) * dt;
      this.cx = this.left + (z + t) * e;
      this.cvx = (this.cvx - w * t) * e;
    }
    const dx = x0 - this.cx;
    if (Math.abs(d) + Math.abs(dx) > 1e-5) this.ride(d, dx);
    for (const v of this.V.values()) {
      if (v.leave && this.t - v.leave > 0.8) this.V.delete(v.id);
      if (v.fa != null && v.f) {
        const to = Math.atan2(v.f[0], v.f[1]);
        let q = to - v.fa;
        q = Math.atan2(Math.sin(q), Math.cos(q));
        v.fa += q * Math.min(1, this.rdt * 12);
      }
    }
    if (this.shT > 0) {
      this.shT -= this.rdt;
      const k = this.shT <= 0 ? 1 : 1 - Math.pow(0.0006, this.rdt);
      for (let s = 0; s < 2; s++) {
        const a = this.sh[s].cur,
          b = this.sh[s].want;
        for (let r = this.r0; r <= this.r1; r++) {
          const o = wrap_(r) * CX * SHX * 4;
          for (let i = o, e = o + CX * SHX * 4; i < e; i++) if (a[i] !== b[i]) a[i] += k === 1 ? b[i] - a[i] : Math.round((b[i] - a[i]) * k) || Math.sign(b[i] - a[i]);
        }
      }
      this.shOn = null;
      if (this.shT <= 0) {
        this.r0 = 0;
        this.r1 = -1;
      }
    }
  },
  // Whoever stands in front of something that matters goes thin: another body, or the square you have touched or aim at. You never go below about 60%, never while a blow is being played, and of bodies only for a low one: the rest look out over you.
  // Nobody goes thin for a square that could merely be walked to. A figure never leaves its square for it
  apart() {
    const k = Math.min(1, this.rdt * 8),
      L = [...this.V.values()].filter(v => !v.dead && !v.leave),
      I = this.I,
      hot = I.look;
    if (this.apI !== I) {
      const F = (this.apF = new Set()),
        a = p => F.add(p[0] * 100 + p[1]);
      this.apI = I;
      for (const p of I.aim || []) a(p);
      if (I.path?.length) a(I.path[I.path.length - 1]);
      if (I.go) a(I.go[1]);
      if (I.aimT && this.obj?.k === 'hold') a([this.obj.y, this.obj.c]); /* nobody hides the winch */
    }
    const over = (o, y, c, w, h, tall, less) => L.some(t => t !== o && t.y + t.h - 1 < y && t.y + t.h - 1 >= y - tall && t.c < c + w && t.c + t.w > c && !(less && (t.boss || t.thing || t.slp || (less === 1 && !LOW[t.ty])))),
      hides = (v, tall) => {
        if (this.apF.size) for (let y = v.y - tall; y < v.y; y++) for (let c = v.c; c < v.c + v.w; c++) if (this.apF.has(y * 100 + c)) return 1;
        return 0;
      };
    for (const v of L) {
      const big = v.me || v.boss || v.r || (TALL[v.ty] || 0) >= 1.8,
        tall = v.boss ? 2 : 1,
        free = v.id !== hot && v.id !== this.act && !(v.me && this.busy()),
        plain = !v.me && !v.boss,
        hid = free && big && hides(v, tall),
        on = (free || plain) && over(v, v.y, v.c, v.w, v.h, tall, v.me ? 1 : v.boss ? 2 : 0),
        n = !free ? 0 : hid || on ? (v.me ? 0.38 : v.boss ? 0.36 : hid ? 0.5 : 0.62) : 0;
      /* one of a crowd: only his head goes thin before whoever stands behind him, his feet stay, and all of them draw in a little */ v.hd = plain && on && !hid ? 1 : 0;
      const cr = plain && (on || L.some(t => t !== v && !t.me && !t.boss && t.y > v.y && t.y - v.y <= 1 && t.c === v.c)) ? 1 : 0;
      v.cr = (v.cr ?? cr) + (cr - (v.cr ?? cr)) * k;
      v.fd = (v.fd || 0) + (n - (v.fd || 0)) * k;
      if (v.fd < 0.004) v.fd = 0;
    }
    for (const p of this.gp)
      if (p.k === 'rock') {
        const n = over(p, p.wy, p.c, 1, 1, 1) ? 0.5 : 0;
        p.fd = (p.fd || 0) + (n - (p.fd || 0)) * k;
      }
    for (const v of this.V.values()) if (v.leave) v.fd = clamp((this.t - v.leave) * 1.5, 0, 0.95);
  },
  posed(v, E) {
    const p = v.pose;
    E.hold = p === 'wind' || p === 'aim' ? 1 : 0;
    E.shake = p === 'wind' ? 0.8 : 0;
    E.crouch = p === 'shell' ? 1 : 0;
  },
  // a figure rising from somebody. Blows on one body in quick succession add up
  tell(v, s, st, z, sub, up = 0) {
    const p = this.head(v),
      n = this.pop(p.x, p.y - (v.boss ? p.S * 0.5 : p.S * 0.62) - up, s, st, z);
    n.vx = 0;
    n.d = 1.05;
    if (sub) n.sub = sub;
    return n;
  },
  // the bronze ring gives way: pieces of it drop where it stood
  shatter(y, c, n) {
    const p = this.at(y, c),
      X = this.FX,
      U = p.s;
    sfx('stagger', { v: 0.5, rate: 1.4 });
    sfx('block', { v: 0.6, rate: 0.7 });
    if (!this.g) return;
    X.ev(0.5, q => X.ring(LG, p.x, p.y + q * 6, U * (0.46 + q * 0.1), [0.9, 0.6, 0.26], (1 - q) * 1.1, 0.84, 0.1, 0.5, 0.5));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      X.p({
        x: p.x + Math.cos(a) * U * 0.44,
        y: p.y + Math.sin(a) * U * 0.24,
        vx: Math.cos(a) * rnd(20, 70),
        vy: rnd(-90, -30),
        g: 520,
        m: rnd(0.4, 0.7),
        s: rnd(7, 13),
        s1: 6,
        cell: A.SHARD,
        c: [0.95, 0.62, 0.28],
        k: 1.1,
        r: a,
        vr: rnd(-7, 7),
        fl: p.y + 12
      });
    }
  },
  surge(L, c) {
    const X = this.FX;
    if (!this.g) return;
    L.forEach(([y, q]) => {
      const p = this.at(y, q);
      X.after(rnd(0.12), () => {
        X.spray(p.x + rnd(-0.2, 0.2) * p.s, p.y, 'wet', 0.7);
        X.ev(0.42, k => {
          X.ring(LG, p.x, p.y, p.s * (0.15 + eo(k) * 0.4), c, (1 - k) * 1.1, 0.85, 0.08, 0.3, 0.45);
          X.spr(LG, A.GLOW, p.x, p.y, p.s * 1.2, p.s * 0.7, 0, c, 0.5, 1 - k);
        });
      });
    });
  },
  goal(e) {
    const L = e.sq || [],
      m = this.hero;
    if (!L.length) return this.meAt();
    const q = (m && L.find(p => p[0] === m.y && p[1] === m.c)) || L[L.length - 1];
    return this.at(q[0], q[1]);
  },
  rays(e) {
    const m = this.hero,
      d = e.dir || [-1, 0],
      g = new Map();
    for (const [y, c] of e.cells) {
      const s = d[0] ? (y - m.y) / d[0] : (c - m.c) / d[1],
        o = d[0] ? c - m.c : y - m.y,
        q = g.get(o);
      if (!q || s > q[0]) g.set(o, [s, y, c]);
    }
    return [...g].map(([o, [, y, c]]) => {
      const a = this.at(m.y + (d[0] ? 0 : o), m.c + (d[0] ? o : 0)),
        t = this.at(y + d[0] * 0.4, c + d[1] * 0.4);
      return [
        { x: a.x, y: a.y - a.s * 0.4, s: a.s },
        { x: t.x, y: t.y - t.s * 0.3 }
      ];
    });
  },
  struck(e) {
    const X = this.FX,
      L = e.sq || [],
      m = this.hero;
    if (this.g)
      L.forEach(([y, q], i) => {
        const p = this.at(y, q),
          me = m && y === m.y && q === m.c;
        X.after(e.rng ? i * 0.02 : 0.03, () => {
          X.ev(0.3, k => {
            X.spr(LF, A.CLAW, p.x, p.y - p.s * 0.2 + k * 6, p.s * 1.1, p.s * 0.95, 0, [1, 0.42, 0.26], me ? 2 : 1, 1 - k);
            X.ring(LG, p.x, p.y, p.s * (0.2 + k * 0.4), [1, 0.3, 0.16], (1 - k) * 0.9, 0.85, 0.08, 0.3, 0.4);
          });
        });
      });
  },
  run(e) {
    const X = this.FX,
      g = this.g,
      V = this.V,
      v = e.id != null ? V.get(e.id) : null,
      U = this.geo.cw,
      pan = v ? { x: this.foot(v).x / this.W } : {};
    let w = 0;
    switch (e.t) {
      case 'cast': {
        const m = this.hero,
          h = m && this.meAt(),
          c = LC[e.ty] || LC.phys,
          look = {
            id: e.look,
            rad: e.area === 'ring' || e.area === 'spot' ? Math.max(1, Math.round((Math.sqrt(e.cells.length) - 1) / 2)) : 1,
            y: e.y,
            c: e.c,
            cells: e.cells,
            swing: e.swing,
            ty: e.ty,
            dir: e.dir
          };
        // a card with a blow in it: he draws back, longer for a heavier one, and what he does goes out at the end of that
        const z = e.z || 0,
          W = this.cm ? 60 : [70, 95, 125, 155][z],
          fx = ms => (ms / 1000) * XR;
        if (m) this.coil(m, e.y === m.y && e.c === m.c ? null : this.at(e.y, e.c), W, e.swing ? '' : 'cast', e.swing ? 1 : 0.5);
        sfx('cast_' + (e.ty || 'phys'), { v: z === 1 ? 0.8 : 1 });
        w = W;
        if (!g) break;
        if (e.swing && m) {
          const p = this.at(e.y, e.c),
            a = Math.atan2((p.y - h.y) * 1.5, p.x - h.x);
          X.after(fx(W - 30), () => {
            if (e.area === 'one') X.slash(h.x + Math.cos(a) * U * 0.2, h.y - U * 0.34 + Math.sin(a) * U * 0.2, U * (z > 1 ? 1.2 : 1.05), a - 1.1, 2.2, z > 1 ? 0.34 : 0.22, c, 0.36, { fy: 0.7 });
            if (e.area !== 'one') X.cast(look);
          });
        } else if (LOOKS[e.look]) {
          X.after(fx(W - 40), () => X.cast(look));
          (e.ids || []).forEach((i, n) => {
            const t = V.get(i);
            if (!t) return;
            const o = { id: e.look, to: [t.Y, t.X], ty: e.ty };
            X.after(fx(W - 40) + n * 0.03, () => (LOOKS[e.look] === 'arc' ? X.arc(o) : X.proj(o)));
          });
          w = W + 45;
        } else {
          X.after(fx(W - 40), () => X.cast(look));
          w = z ? W + 50 : W;
        }
        break;
      }
      case 'hit':
        if (v) {
          const l = Math.max(0, e.d - e.g),
            by = V.get(e.by);
          v.hp = Math.max(0, v.hp - l);
          v.g = Math.max(0, v.g - e.g);
          v.last = e.ty;
          this.act = v.me ? e.by : this.act;
          if (v.me) this.hurtMe(e, l, by);
          else {
            const k = clamp(l / Math.max(1, v.max), 0, 1),
              s = e.z || 1;
            if (!e.d && !e.g && this.wardBreak(v)) {
              this.jar(v, this.wayOf(v, by), 1, e.ty);
              w = 60;
              break;
            }
            if (e.g) this.clang(v, by, this.wayOf(v, by), l > 0);
            if (l || !e.g) this.blow(v, by, e, s);
            else {
              v.hit = 0.4;
              v.hz = 1;
              v.hc = LC.gold;
              this.hold(45);
            }
            const z = Math.round([0, 17, 23, 31][s] + 7 * Math.min(1, k * (v.boss ? 3 : 1)));
            if (l || !e.g) {
              const n = this.tell(
                v,
                String(l),
                e.back ? 'crit' : v.ally ? 'ouch' : Glyph.st[e.ty] ? e.ty : 'phys',
                z + (e.back ? 5 : 0),
                e.back ? 'from behind' : e.shell ? 'shell' : ''
              );
              n.vx = (v.kd?.[0] || 0) * 46;
              if (s > 2) n.crit = 1;
            }
            if (e.g) {
              this.tell(v, l ? e.g + ' blocked' : 'blocked', KC.guard, 14, '', l ? -20 : 0);
              this.clank(0);
            }
            if (l || !e.g) this.ring_(v, e, s, pan);
            /* several bodies in one sweep are struck as good as together; the last one is given its moment */ w = v.ally ? 110 : this.q[0]?.t === 'die' ? 12 : this.more(/^(hit|cast|blow|tick|bump)$/) ? 28 : 120;
          }
        }
        break;
      case 'tick':
        if (v) {
          const blunt = e.k === 'bump',
            gg = blunt ? Math.min(v.g, e.d) : 0,
            l = e.k === 'spark' ? Math.max(0, e.d - v.g) : e.d - gg;
          v.g -= gg;
          v.hp = Math.max(0, v.hp - l);
          v.hit = 0.7;
          v.hz = 1;
          if (blunt) this.blow(v, null, { d: e.d, w: this.bw }, e.z || 1);
          v.hc = e.k === 'burn' ? LC.fire : e.k === 'poison' ? LC.dot : blunt ? LC.gold : LC.blood;
          if (g) X.hit(v, { ty: 'dot', d: e.d });
          const z = !v.me && !v.ally && !blunt && v.in > 0.5 ? e.z || 1 : 1;
          if (z > 1) {
            const p = this.foot(v),
              c = e.k === 'burn' ? LC.fire : e.k === 'poison' ? LC.dot : LC.blood;
            v.hz = z;
            this.blow(v, null, { d: e.d, w: [0, -1], ty: e.k === 'burn' ? 'fire' : 'dot' }, z);
            if (g) {
              X.lum(p.x, p.y - p.S * 0.4, p.S * (z > 2 ? 2.6 : 1.7), c, 1.2, 0.4);
              if (e.k === 'burn') {
                X.flash(p.x, p.y - p.S * 0.4, p.S * (z > 2 ? 1.2 : 0.8), c, 1.1, 0.2, A.STAR);
                X.embers(p.x, p.y - p.S * 0.4, z > 2 ? 26 : 14, 300, c, 1.3);
              }
            }
            sfx(e.k === 'burn' ? 'boom' : 'crit', { v: 0.55 + 0.2 * z, rate: 1.15, ...pan });
          }
          this.tell(
            v,
            (v.me ? '-' : '') + l,
            KC[e.k] || (v.me ? 'ouch' : 'phys'),
            v.me ? 22 : [17, 17, 27, 36][z],
            WN[e.k] || (e.k === 'spike' ? 'spikes' : e.k === 'deep' ? 'deep water' : e.k === 'pay' ? 'paid' : '')
          );
          if (v.me) this.hurt = Math.max(this.hurt, 0.4);
          sfx(/burn|poison|bleed/.test(e.k) ? e.k : 'hit', { ty: 'phys', ...pan });
          w = v.me ? 110 : z > 1 ? [0, 0, 150, 420][z] : this.q[0]?.t === 'die' ? 15 : 40;
        }
        break;
      case 'die':
        if (v && !v.dead) {
          v.hp = 0;
          v.dead = 0.001;
          this.thrown(v, v.hz);
          this.fell2(v, e);
          if (g) X.die(v, e);
          if (v.boss) {
            this.great(v);
            this.shake = 18;
            this.flash = 0.2;
            sfx('bossdie');
            w = this.cm ? 400 : 850;
          } else if (v.me) {
            sfx('portal');
            this.flash = 0.5;
            this.fc = [0.7, 0.08, 0.08];
            w = 900;
          } else {
            sfx('die', { r: v.r, ...pan });
            if (v.ally && !v.thing) this.tell(v, 'falls', '#ff9a82', 18);
            w = v.ally ? (v.thing ? 60 : 170) : this.more(/^(hit|cast|blow|tick|move|theirs)$/) ? 25 : 130;
          }
        }
        break;
      case 'flee':
        if (v) {
          v.leave = this.t;
          v.hp = 0;
          v.y = this.top - 2;
          v.f = [-1, 0];
          v.pose = null;
          if (!this.nf++) {
            this.big('They leave', '#ffe2a0', e.why === 'harmless' ? 'Nobody is left who could hurt you' : 'What they carry they drop', 1);
            sfx('tide_down', { v: 0.7 });
            sfx('a_cry', { v: 0.7 });
            w = 260;
          }
          if (g) {
            const p = this.foot(v);
            X.puffs(p.x, p.y, 3, 90, U * 0.5, [0.4, 0.42, 0.4], 0.5);
          }
        }
        break;
      case 'drown':
        if (v) {
          v.drown = 1;
          v.y = e.y;
          v.c = e.c;
          this.tell(v, 'drowns', '#bfe8ec', 18);
          sfx('a_drip', { ...pan, v: 2.4 });
          sfx('tide_up', { v: 0.8, rate: 1.3 });
          if (g) {
            this.kick(6);
            const p = this.at(e.y, e.c);
            for (let i = 0; i < 3; i++)
              X.after(0.1 + i * 0.13, () => {
                for (let j = 0; j < 4; j++) X.spray(p.x + rnd(-0.3, 0.3) * p.s, p.y, 'wet', 1 - i * 0.22);
                X.ev(0.9, q => X.ring(LG, p.x, p.y, p.s * (0.2 + eo(q) * 0.9), [0.72, 0.92, 0.92], 1 - q, 0.88, 0.06, 0.3, 0.4));
              });
          }
          w = 160;
        }
        break;
      case 'st':
        if (v) {
          v.st[e.k] = e.k === 'exposed' || e.k === 'weak' ? Math.max(v.st[e.k] || 0, e.n) : (v.st[e.k] || 0) + e.n;
          const w_ = (CRN[e.k] ? e.n + ' ' : '') + WN[e.k],
            near = this.t - (v.stT || -9) < 0.35 && v.stL && v.stL.t < 0.5;
          v.stT = this.t;
          /* words that come together are one line, not a pile */ if (near && !v.stL.s.includes(WN[e.k])) {
            v.stL.s += ', ' + w_;
            v.stL.t = Math.min(v.stL.t, 0.1);
          } else if (!near) v.stL = this.tell(v, w_, KC[e.k], 14, '', -18);
          if (e.k === 'chill' && v.st.chill >= 3 && !v.me && g) X.iceBurst(this.foot(v).x, this.foot(v).y, U * 0.7, 0.8);
          sfx({ burn: 'burn', poison: 'poison', bleed: 'bleed', chill: 'chill', shock: 'shock' }[e.k] || 'hex', { v: 0.7, ...pan });
          w = 10;
        }
        break;
      case 'din':
        /* the gauge on End turn says how much: here only the sound of it */
        if (e.d > 0 && e.n >= 4) sfx('a_creak', { v: 0.25 + e.n * 0.06, rate: 0.6 });
        break;
      case 'rising':
        this.big('Something heard you', '#bfeee6', 'It comes up here when you end the turn', 0);
        sfx('tide_up', { v: 1.1, rate: 0.6 });
        this.kick(7);
        if (g) {
          const p = this.at(e.y, e.c);
          for (let i = 0; i < 4; i++) X.ev(1.1, q => X.ring(LG, p.x, p.y, p.s * (2.6 - eo(q) * 2.2), [0.5, 0.86, 0.82], q * (1 - q) * 3, 0.9, 0.05, 0.3, 0.4), i * 0.18);
        }
        w = 520;
        break;
      case 'risen':
        sfx('tide_up', { v: 1.6, rate: 0.5 });
        sfx('hit_phys', { v: 1.4, rate: 0.5 });
        this.kick(16);
        if (g) {
          const p = this.at(e.y, e.c);
          X.boom(p.x, p.y, p.s * 2.6, 'cold', 1);
          e.L.forEach(([y, c], i) =>
            X.after((Math.abs(y - e.y) + Math.abs(c - e.c)) * 0.05, () => {
              const q = this.at(y, c);
              for (let j = 0; j < 4; j++) X.spray(q.x + rnd(-0.4, 0.4) * q.s, q.y, 'wet', 1.3);
              X.puffs(q.x, q.y - q.s * 0.3, 2, 150, q.s * 0.6, [0.2, 0.36, 0.38], 0.7);
            })
          );
        }
        w = 420;
        break;
      case 'ease':
        if (v) {
          /* walked off, closed or breathed out: said in what is left of it */
          if (e.n) v.st[e.k] = e.n;
          else delete v.st[e.k];
          if (v.me) this.tell(v, e.n ? `${WN[e.k]} ${e.n}` : { burn: 'fire out', bleed: 'wound closes', poison: 'poison gone' }[e.k], e.n ? KC[e.k] : '#a9f0e4', 15, '', -22);
          if (g && e.k === 'burn') X.puffs(this.foot(v).x, this.foot(v).y - U * 0.3, 2, 40, U * 0.45, [0.6, 0.7, 0.72], 0.4);
          w = v.me && !e.n ? 60 : 10;
        }
        break;
      case 'foot':
        if (v) {
          v.foot = e.n;
          if (e.up) this.tell(v, 'finds his feet', '#e9dcc0', 15);
          else if (e.n) {
            this.tell(v, FOOT[e.w].n, '#ffd98a', 16, `footing ${e.n}`, 12);
            sfx('a_creak', { v: 0.9, ...pan });
            if (g) this.kick(3);
          }
          w = e.up || e.n ? 45 : 0;
        }
        break;
      case 'trip':
        if (v) {
          v.foot = 0;
          this.tell(v, 'Goes down', '#ffd27a', 25, 'misses a turn, Exposed').d = 1.1;
          sfx('hit_phys', { v: 1.3, rate: 0.7, ...pan });
          if (g) {
            const p = this.foot(v);
            X.puffs(p.x, p.y, 8, 200, U * 0.8, [0.5, 0.44, 0.36], 0.7);
            X.ev(0.5, q => X.ring(LG, p.x, p.y, p.s * (0.3 + eo(q) * 1.1), [1, 0.78, 0.42], 1 - q, 0.88, 0.07, 0.3, 0.4));
            this.kick(9);
          }
          w = 230;
        }
        break;
      case 'firm':
        if (v && this.t - (v.fmT ?? -9) > 1.2) {
          v.fmT = this.t;
          this.tell(v, 'keeps his feet', '#c9c0aa', 14, '', 10);
          w = 30;
        }
        break;
      case 'over_':
        if (v) {
          this.tell(v, 'getting up', '#c9c0aa', 15);
          w = 60;
        }
        break;
      case 'out':
        if (v) {
          delete v.st.burn;
          if (g) X.puffs(this.foot(v).x, this.foot(v).y - U * 0.3, 2, 40, U * 0.5, [0.6, 0.7, 0.72], 0.4);
        }
        break;
      case 'guard':
        if (v) {
          v.g += e.n;
          v.gf = 1;
          if (v.me) {
            // yours is said beside the shield it goes into
            const p = this.at(v.Y, v.X),
              n = { x: p.x + p.s * 0.72, y: p.y + p.s * 0.2, s: '+' + e.n, st: KC.guard, z: Math.round(19 * this.big_()), crit: 0, t: 0, vx: 0, d: 0.75 };
            this.N.push(n);
          } else this.tell(v, '+' + e.n, KC.guard, 15).d = 0.7;
          sfx('ward', { v: 0.9, ...pan });
          if (g) {
            const p = this.foot(v);
            X.ev(0.4, q => X.ring(LG, p.x, p.y + p.s * 0.06, p.s * (0.75 - eo(q) * 0.29), [1, 0.7, 0.34], 1 - q * 0.4, 0.85, 0.1, 0.4, 0.5));
          }
          w = v.me ? (this.more(/^(hit|theirs|cast)$/) ? 45 : 110) : 35;
        }
        break;
      case 'drop':
        if (v) {
          const lost = v.g - e.n;
          v.g = e.n;
          if (lost > 0) {
            this.shatter(v.y0 ?? v.y, v.c0 ?? v.c);
            if (v.me) this.tell(v, `-${lost} Guard`, KC.guard, 16);
            w = v.me ? 60 : 20;
          }
        }
        break;
      case 'move':
        if (v) {
          v.y0 = v.y;
          v.c0 = v.c;
          if (e.how === 'walk' && !v.me) v.f = [Math.sign(e.y - v.y), Math.sign(e.c - v.c)];
          if (v.me && e.c !== v.c) v.fc = e.c > v.c ? 1 : 1;
          v.y = e.y;
          v.c = e.c;
          const far = Math.abs(v.y - v.y0) + Math.abs(v.c - v.c0) > 1;
          if (e.wk) {
            /* all his steps come at once: he goes square by square, never across a corner */ (v.wp ??= []).push([v.y + v.h - 1, v.c + (v.w - 1) / 2]);
            v.wsp = 8;
          } else v.wp = null;
          if (e.how === 'drag' || e.how === 'push') {
            v.drag = 1;
            if (g && e.how === 'drag') this.heels(v);
          }
          if (e.how === 'blink' && far) {
            if (g) {
              const p = this.at(v.y0, v.c0);
              X.puffs(p.x, p.y - U * 0.3, 4, 80, U * 0.6, [0.3, 0.4, 0.42], 0.5);
            }
            v.X = v.c;
            v.Y = v.y;
          }
          if (e.how === 'walk') sfx('step', { v: v.me ? 1 : 0.6, ...pan });
          const on = this.q.find(x => x.t !== 'turnto' && x.t !== 'plan'),
            own = on && on.id === v.id; /* while he walks, somebody whose business it is not may already begin his */
          w = v.me ? (this.q[0]?.t === 'scroll' ? 90 : 95) : e.how === 'follow' || e.how === 'swap' ? 10 : own ? (on.t === 'blow' ? 85 : 62) : 24;
          if (e.how === 'push') {
            v.shv = 1; /* he flies, and is there when the rock is */
            w = own && /^(move|bump)$/.test(on.t) ? 72 : 60;
          }
        }
        break;
      case 'bump':
        if (v) {
          const gg = Math.min(v.g, e.d);
          v.g -= gg;
          v.hp = Math.max(0, v.hp - e.d + gg);
          this.crash(v, e);
          this.tell(v, String(e.d - gg), 'phys', 25, 'crash');
          w = this.q[0]?.t === 'die' ? 60 : 110;
        }
        break;
      case 'stuck':
        if (v) this.tell(v, 'too heavy', '#c9c0aa', 14);
        break;
      case 'turnto':
        if (v && e.f) v.f = e.f;
        /* struck from behind, and now he faces you: said, because his back is gone */ if (v && e.how === 'felt') {
          this.tell(v, 'turns to face you', '#ffd98a', 15, '', 14);
          sfx('a_creak', { v: 1.2 });
          w = 90;
        }
        break;
      case 'shake':
        if (v) {
          /* half of his Burn, Poison and Bleed is gone (fight.js) */ for (const k of ['burn', 'poison', 'bleed']) if (v.st[k] && !(v.st[k] = Math.floor(v.st[k] / 2))) delete v.st[k];
          this.tell(v, 'shakes off half', '#e9dcc0', 17, 'Burn, Poison, Bleed');
          sfx('hit_phys', { v: 0.8 });
          if (g) {
            const p = this.foot(v);
            X.puffs(p.x, p.y - p.s * 0.5, 6, 160, U * 0.7, [0.5, 0.44, 0.36], 0.6);
            this.kick(6);
          }
          w = 170;
        }
        break;
      case 'jump': {
        const a = V.get(e.a),
          b = V.get(e.b);
        if (a && b && g) X.arc({ from: [a.Y, a.X], to: [b.Y, b.X], ty: 'light' });
        sfx('hit_light');
        w = 90;
        break;
      }
      case 'thunder':
        this.big('Thunder', '#ffe58a', '', 0);
        sfx('a_thunder', { v: 2 });
        for (const i of e.ids) {
          const t = V.get(i);
          if (t && g) {
            const p = this.foot(t);
            X.strike(p.x + rnd(-26, 26), -12, p.x, p.y, LC.light, 7, 0);
          }
        }
        this.kick(9);
        w = 140;
        break;
      case 'boom': {
        const p = this.at(e.y, e.c);
        if (g) X.boom(p.x, p.y, p.s * (e.r * 1.1 + 0.55), LC[e.ty] ? e.ty : 'fire', 1);
        sfx('boom', { ty: e.ty, x: p.x / this.W });
        this.kick(8);
        w = 60;
        break;
      }
      case 'fire':
        if (e.on) {
          sfx('burn', { v: 1.1 });
          const o = {};
          for (const k of this.fire0.split(',')) if (k) o[k] = 1;
          for (const [y, c] of e.L) if ((v => v === 0 || v === GROUND.oil.g)(this.C.g[y]?.[c])) o[y * this.wd + c] = 1;
          this.lights(o);
          if (g)
            for (const [y, c] of e.L) {
              const p = this.at(y, c);
              X.embers(p.x, p.y - 6, 4, 150, LC.fire);
            }
          w = 60;
        }
        break;
      case 'heal':
        if (v) {
          v.hp = Math.min(v.max, v.hp + e.n);
          this.tell(v, '+' + e.n, '#86efb0', v.me ? 22 : 16);
          if (g) {
            const p = this.foot(v);
            X.motes(p.x, p.y - U * 0.3, 9, 90, v.ally ? [1, 0.5, 0.4] : [0.45, 1, 0.55]);
          }
          sfx('mend', pan);
          w = v.me ? 60 : 35;
        }
        break;
      case 'flask':
        sfx('flask');
        if (g) {
          const p = this.meAt();
          X.motes(p.x, p.y - U * 0.4, 22, U * 2, [1, 0.42, 0.36], { s: 1.3 });
          X.lum(p.x, p.y - U * 0.4, U * 3, [1, 0.4, 0.3], 1, 0.8);
        }
        w = 120;
        break;
      case 'saved':
        if (v) {
          this.tell(v, 'Still standing', '#ffe2a0', 22);
          sfx('shrine');
          w = 350;
        }
        break;
      case 'mswing':
      case 'mshot':
        if (v) {
          this.act = v.id;
          const t = V.get(e.at);
          const W = this.cm ? 60 : [100, 100, 125, 140][e.z || 0];
          this.coil(v, t && this.at(t.Y, t.X), W, e.t === 'mswing' ? '' : v.B.R.d.way === 'shoot' ? '' : 'cast', e.t === 'mswing' ? 1 : 0.4);
          if (t && g) {
            const a = this.head(v),
              b = this.foot(t);
            if (e.t === 'mshot') {
              X.after((W / 1000) * XR, () => (X.bolted ? X.bolted(a.x, a.y - a.S * 0.45, b.x, b.y - b.S * 0.4, 'phys', 0.14, 0.8) : 0));
            } else {
              const an = Math.atan2((b.y - a.y) * 1.5, b.x - a.x);
              X.after(((W - 25) / 1000) * XR, () => X.slash(a.x, a.y - U * 0.3, U, an - 1, 2, 0.26, LC.phys, 0.36, { fy: 0.7 }));
            }
          }
          sfx(e.t === 'mshot' ? 'shot' : 'cast_phys', { v: 0.8, ...pan });
          w = W + (e.t === 'mshot' ? 85 : 0);
        }
        break;
      case 'theirs':
        this.act = null;
        this.pc = clamp((TURN_MS + Math.max(0, this.foes().length - 5) * 150) / Math.max(1, e.ms || 1), 0.42, 1);
        w = 50;
        break; // the more of them there are, the quicker each has his say
      case 'blow':
        if (v) {
          this.act = v.id;
          if (v.side != null) {
            v.side = 1 - v.side;
            v.B.tg += Math.PI;
          }
          const big = v.boss ? 1 : 0,
            o = { ...(KB[e.k] || { k: 'hit' }), sq: e.L, big: big && e.k !== 'claw' ? 1 : 0, id: v.id };
          if ((big && !KB[e.k]) || (big && e.k === 'slam')) o.k = e.k === 'call' ? 'summon' : 'slam';
          const lag = this.swing(v, e, o);
          this.paint({ red: (e.L || []).map(p => ({ y: p[0], c: p[1] })) });
          const go = () => {
            if (v.dead) return;
            if (g) X.atk(v, o, v.elt);
            if (big && e.L?.length > 6) {
              this.surge(e.L, LC[v.elt]);
              this.kick(14);
            }
            if (e.k === 'slam' || e.k === 'arc' || big) sfx('slam', { v: big ? 1 : 0.8 });
            if (e.k === 'shot') sfx('shot', pan);
          };
          if (lag > 0.02 && g) X.after(Math.max(0, lag - 0.02) * XR, go);
          else go();
          this.wait += lag * 1000;
          w = o.rng ? 115 : 12;
        }
        break;
      case 'miss':
      case 'short':
        if (v) {
          if (e.t === 'miss') {
            this.tell(v, 'hits nobody', '#b3ad9c', 14);
            sfx('miss', { v: 0.6 });
            w = 55;
          } else w = 30; /* the grey figure over him said so already */
        }
        break;
      case 'frozen':
        if (v) {
          this.tell(v, 'frozen', KC.chill, 16);
          if (g) X.shards(this.head(v).x, this.head(v).y - U * 0.3, 7, 200);
          sfx('freeze', { v: 0.7 });
          w = 60;
        }
        break;
      case 'wind':
        if (v) {
          this.glint(v);
          sfx('charge', { v: 0.5, ...pan });
          w = v.boss ? 90 : 35;
        }
        break;
      case 'beam': {
        const a = V.get(e.a),
          b = V.get(e.b);
        if (a && b) {
          a.B.strike('cast');
          if (g)
            X.ev(0.55, p => {
              const x = this.foot(a),
                y = this.foot(b);
              this.thread(x.x, x.y - x.S * 0.6, y.x, y.y - y.S * 0.5, LC.gold, 1 - p, 3.4, -0.3);
            });
          sfx('cast_rite', { v: 0.6 });
          w = 110;
        }
        break;
      }
      case 'spawn':
        if (e.u) {
          const n = this.unit(e.u, 0);
          if (e.how === 'rise') n.risen = 1;
          if (g) X.spawn(n);
          if (n.ally && g) {
            const p = this.at(n.y, n.c);
            X.shock(p.x, p.y, U * 0.9, LC.mint, 0.45, 0.9);
          }
          sfx(e.how === 'called' ? 'summon' : 'spawn', { v: 1.2 });
          w = 45;
        }
        break;
      case 'pack':
        for (const u of e.units || []) if (!V.has(u.id)) this.unit(u, 1);
        break;
      case 'wake':
        this.stirs(e);
        break;
      case 'quiet':
        this.lullT = 1.5;
        sfx('a_chime', { v: 1.2 });
        if (g) {
          const p = this.meAt();
          X.ev(1.1, q => X.ring(LG, p.x, p.y, U * (0.4 + eo(q) * 2.6), [0.95, 0.84, 0.62], (1 - q) * 0.55, 0.9, 0.03, 0.3, 0.42));
        }
        w = 160;
        break;
      case 'scroll':
        this.top += e.d;
        this.left += e.x || 0;
        for (const u of e.units || []) if (!V.has(u.id)) this.unit(u, 1);
        break;
      case 'things':
        this.things(e.L);
        break;
      case 'tide':
        this.big('The tide turns', '#8fe6d2', 'They hit harder every turn now', 0);
        sfx('tide_up');
        w = 350;
        break;
      case 'turn':
        this.act = null;
        this.pc = 1;
        sfx('turn', { v: 0.7 });
        w = 40;
        break;
      case 'rush':
        // three in one turn: said over your own head, in one line
        if (this.hero) {
          this.tell(this.hero, 'Rush', '#ffd27a', 25, 'one breath, one card').d = 1.1;
          sfx('mom', { n: 4 });
          w = 90;
        }
        break;
      case 'undo':
        sfx('close');
        break;
      case 'order':
        sfx('ui');
        break;
      case 'rest':
        this.rest(e.w);
        break;
      case 'over':
        if (e.how === 'won') {
          sfx('level', { v: 0.7 });
        }
        w = 500;
        break;
    }
    if (e.wk) w = 0;
    if (e.t === 'turn' && e.wks && [...this.V.values()].some(v => v.wp && !v.dead)) w += Math.min(300, 60 + e.wks * 70);
    this.wait += (this.cm ? w * 0.6 : w) * this.pc;
    this.on(e);
  },
  // what a blow does to you: first what the bronze took, then what it cost
  hurtMe(e, l, by) {
    const h = this.hero,
      k = clamp(l / Math.max(1, h.max), 0, 1),
      p = this.meAt(),
      X = this.FX,
      U = this.geo.cw,
      a = by && this.foot(by);
    const way = this.wayOf(h, by);
    if (e.g) {
      this.clang(h, by, way, l > 0);
      this.clank(!l && e.g > h.max * 0.15);
      if (!l) {
        this.tell(h, String(e.g), KC.guard, 22, 'blocked', p.S * 0.22).d = 0.8;
        h.hit = 0.6;
        h.hz = 1;
        h.hc = LC.gold;
        this.hold(e.g > h.max * 0.15 ? 65 : 40);
        this.kick(3);
      }
      if (!h.g) this.shatter(h.y, h.c);
    }
    if (l || !e.g) {
      const z = e.z || 1;
      this.kick(3 + 15 * Math.min(1, k * 2.6));
      this.hurt = Math.max(this.hurt, Math.min(1, 0.16 + k * 2.6));
      this.jar(h, way, z, 'blood');
      if (this.g) {
        X.hit(h, { ty: 'phys', a: Math.atan2(way[1], way[0]), z });
        this.chips(h, way, z, 'blood');
      }
      const n = this.tell(h, '-' + l, 'ouch', Math.round(24 + 20 * Math.min(1, k * 2)), [by?.n, e.g ? e.g + ' blocked' : ''].filter(Boolean).join(', '));
      n.d = 1.15;
      this.hold(z > 1 ? 70 : 45);
      sfx('ouch', { big: k > 0.2 });
    }
    this.wait += (this.more(/^(hit|blow|tick|move)$/) ? 110 : 150) * this.pc;
  },
  // ---------- the marks on the ground ----------
  // I: red [{y, c, d, soon, n (put the figure here)}], waves [{y, c, now}], can [{y, c, hit}], aim [[y, c]], walk [{y, c, cost}], wake [[y, c]], path [[y, c]], two [[y, c]] squares behind; lit: Set of squares a finger may mean
  show(I) {
    this.I = I;
    this.paint(I);
  },
  paint(I = {}) {
    // the marks are painted in squares of the window
    if (this.left) {
      const a = this.left,
        i = c => c >= a && c < a + COLS,
        o = L => L && L.filter(p => i(p.c)).map(p => ({ ...p, c: p.c - a })),
        s = L => L && L.filter(p => i(p[1])).map(p => [p[0], p[1] - a]);
      I = {
        ...I,
        red: o(I.red),
        waves: o(I.waves),
        can: o(I.can),
        price: o(I.price),
        walk: o(I.walk),
        wake: s(I.wake),
        aim: s(I.aim),
        two: s(I.two),
        path: s(I.path),
        me: I.me && [I.me[0], I.me[1] - a]
      };
    }
    const cv = this.mcv || (this.mcv = Object.assign(document.createElement('canvas'), { width: COLS * PQ * MS, height: ROWS * PQ * MS })),
      x = cv.getContext('2d'),
      T = this.top,
      Q = PQ,
      k = (y, c) => y * COLS + c,
      on = y => y >= T && y < T + ROWS;
    x.setTransform(MS, 0, 0, MS, 0, 0); /* everybody draws on it in points of PQ to a square */
    x.clearRect(0, 0, cv.width, cv.height);
    this.mch = 1;
    x.lineJoin = x.lineCap = 'round';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const fill = (L, f, i = 0) => {
        x.fillStyle = f;
        for (const [y, c] of L) if (on(y)) x.fillRect(c * Q + i, (y - T) * Q + i, Q - i * 2, Q - i * 2);
      },
      edge = (L, col, w, dash) => {
        const S = new Set(L.map(p => k(...p))),
          e = w / 2 + 1;
        x.strokeStyle = col;
        x.lineWidth = w;
        x.setLineDash(dash || []);
        x.beginPath();
        for (const [y, c] of L) {
          const X = c * Q,
            Y = (y - T) * Q,
            u = S.has(k(y - 1, c)),
            d = S.has(k(y + 1, c)),
            l = c && S.has(k(y, c - 1)),
            r = c < COLS - 1 && S.has(k(y, c + 1));
          const x0 = l ? X : X + e,
            x1 = r ? X + Q : X + Q - e,
            y0 = u ? Y : Y + e,
            y1 = d ? Y + Q : Y + Q - e;
          if (!u) {
            x.moveTo(x0, Y + e);
            x.lineTo(x1, Y + e);
          }
          if (!d) {
            x.moveTo(x0, Y + Q - e);
            x.lineTo(x1, Y + Q - e);
          }
          if (!l) {
            x.moveTo(X + e, y0);
            x.lineTo(X + e, y1);
          }
          if (!r) {
            x.moveTo(X + Q - e, y0);
            x.lineTo(X + Q - e, y1);
          }
        }
        x.stroke();
        x.setLineDash([]);
      },
      P = L => L.map(p => [p.y, p.c]),
      // a glow that lies inside a patch of squares, strongest at its border
      ember = (L, col, a) => {
        x.save();
        x.beginPath();
        for (const [y, c] of L) if (on(y)) x.rect(c * Q, (y - T) * Q, Q, Q);
        x.clip();
        x.globalAlpha = a;
        x.shadowColor = col;
        x.shadowBlur = 38;
        edge(L, col, 5);
        x.shadowBlur = 14;
        edge(L, col, 3);
        x.restore();
      };
    const txt = (s, X, Y, z, col) => {
      x.font = `700 ${z}px ${FG}`;
      x.lineWidth = z * 0.22;
      x.strokeStyle = 'rgba(10,3,2,.85)';
      x.strokeText(s, X, Y);
      x.fillStyle = col;
      x.fillText(s, X, Y);
    };
    // burning ground is bright: what is written on it gets dark ground of its own
    const burn = new Set(String(this.fire0 || '').split(',')),
      dark = (y, c, a = 0.62) => {
        if (!burn.has(String(y * this.wd + c)) || !on(y)) return 0;
        x.fillStyle = `rgba(5,9,12,${a})`;
        x.beginPath();
        x.roundRect(c * Q + 7, (y - T) * Q + 7, Q - 14, Q - 14, 14);
        x.fill();
        return 1;
      };
    this.under(x, I); // what each square would cost you (6_sight.js)
    for (const p of [...(I.waves || []), ...(I.red || []).filter(p => p.n && p.n < 3)]) dark(p.y, p.c);
    for (const p of [...(I.near || []), ...(I.two || [])]) dark(p[0], p[1], 0.5);
    if (I.wake?.length) {
      fill(I.wake, 'rgba(243,181,97,.10)');
      edge(I.wake, 'rgba(243,181,97,.75)', 4, [12, 12]);
    }
    this.aimPaint(x, I); // what a map without a boss asks for (6_aim.js)
    const M = I.me;
    if (M && on(M[0])) edge([M], 'rgba(255,214,140,.85)', 5);
    const R = (I.red || []).filter(p => on(p.y)),
      now = R.filter(p => p.d || !p.soon),
      soon = R.filter(p => !p.d && p.soon);
    if (soon.length) this.slams(x, soon, 1, 0);
    if (now.length) this.slams(x, now, 0, I.ground?.ok); /* 6_sight.js */
    for (const w of I.waves || [])
      if (on(w.y)) {
        const X = w.c * Q,
          Y = (w.y - T) * Q,
          a = w.now ? 1 : 0.6;
        x.globalAlpha = a;
        x.strokeStyle = '#ffb27a';
        x.lineWidth = 5;
        const e = 12,
          l = 22;
        for (const [p, q, a, b] of [
          [e, e, 1, 1],
          [Q - e, e, -1, 1],
          [e, Q - e, 1, -1],
          [Q - e, Q - e, -1, -1]
        ]) {
          x.beginPath();
          x.moveTo(X + p, Y + q + b * l);
          x.lineTo(X + p, Y + q);
          x.lineTo(X + p + a * l, Y + q);
          x.stroke();
        }
        x.fillStyle = '#ffb27a';
        for (const o of [0, 20]) {
          x.beginPath();
          const u = w.hat ? 14 : 0; /* over the edge they come down the shore, through a hatch they come up */
          x.moveTo(X + Q / 2 - 17, Y + 26 + o + u);
          x.lineTo(X + Q / 2, Y + 40 + o - u);
          x.lineTo(X + Q / 2 + 17, Y + 26 + o + u);
          x.lineWidth = 6;
          x.stroke();
        }
        x.globalAlpha = 1;
      }
    for (const p of I.walk || [])
      if (on(p.y)) {
        const X = (p.c + 0.5) * Q,
          Y = (p.y - T + 0.5) * Q;
        const hot = burn.has(String(p.y * this.wd + p.c));
        x.fillStyle = hot ? 'rgba(3,12,13,.92)' : 'rgba(4,16,16,.6)';
        x.beginPath();
        x.arc(X, Y, (p.cost ? 9 : 13) + (hot ? 8 : 0), 0, 7);
        x.fill();
        x.fillStyle = p.cost && !hot ? 'rgba(143,211,203,.55)' : '#a9f0e4';
        x.beginPath();
        x.arc(X, Y, p.cost ? 6 : 9, 0, 7);
        x.fill();
      }
    for (const p of I.can || [])
      if (on(p.y)) {
        const X = p.c * Q,
          Y = (p.y - T) * Q,
          col = p.hit ? '243,181,97' : p.kind === 'hit' ? '205,182,146' : '143,211,203',
          a = p.hit ? 1 : 0.5;
        x.fillStyle = `rgba(${col},${p.hit ? 0.16 : 0.07})`;
        x.fillRect(X + 8, Y + 8, Q - 16, Q - 16);
        x.strokeStyle = `rgba(${col},${a})`;
        x.lineWidth = p.hit ? 5 : 3;
        x.strokeRect(X + 8, Y + 8, Q - 16, Q - 16);
      }
    if (I.aim?.length) {
      const L = I.aim.filter(p => on(p[0])),
        c = I.good ? '143,211,203' : '243,181,97';
      fill(L, `rgba(${c},.34)`);
      edge(L, '#fff0cc', 6);
    }
    const tw = `\u00d7${I.twoN || 2}`;
    for (const [y, c, big] of I.two || [])
      if (on(y) && big) {
        // behind a boss: gold ground, and what a blow from there is worth
        const X = c * Q,
          Y = (y - T) * Q;
        x.fillStyle = 'rgba(243,181,97,.13)';
        x.fillRect(X + 6, Y + 6, Q - 12, Q - 12);
        x.strokeStyle = 'rgba(243,190,110,.85)';
        x.lineWidth = 4;
        x.setLineDash([10, 9]);
        x.strokeRect(X + 8, Y + 8, Q - 16, Q - 16);
        x.setLineDash([]);
      } else if (on(y)) {
        const X = (c + 0.8) * Q,
          Y = (y - T + 0.26) * Q;
        x.fillStyle = 'rgba(16,10,2,.8)';
        x.beginPath();
        x.arc(X, Y, 20, 0, 7);
        x.fill();
        x.strokeStyle = '#f3b561';
        x.lineWidth = 3.5;
        x.stroke();
        txt(tw, X, Y + 2, tw.length > 2 ? 17 : 24, '#ffd98a');
      }
    for (const p of I.price || [])
      if (on(p.y)) {
        const X = p.c * Q,
          Y = (p.y - T) * Q;
        x.fillStyle = 'rgba(5,16,17,.80)';
        x.fillRect(X + 9, Y + 9, Q - 18, Q - 18);
        x.strokeStyle = 'rgba(143,211,203,.8)';
        x.lineWidth = 3;
        x.strokeRect(X + 9, Y + 9, Q - 18, Q - 18);
        txt(p.n === 'fall' ? 'fall' : String(p.n), X + Q / 2, Y + Q / 2, p.n === 'fall' ? 32 : 38, '#dff5f0');
      }
    // a slam that lands later: in how many turns, in a ring. On ground that says what it costs now the ring stands alone in a corner
    const ring = (n, X, Y, r) => {
      x.beginPath();
      x.arc(X, Y, r, 0, 7);
      x.fillStyle = 'rgba(20,11,5,.82)';
      x.fill();
      x.lineWidth = 2.6;
      x.strokeStyle = '#d9935a';
      x.stroke();
      x.font = `700 ${Math.round(r * 1.45)}px ${FG}`;
      x.fillStyle = '#f3bd8c';
      x.fillText(n, X, Y + 1.5);
    };
    for (const p of R)
      if (p.n === 3) ring(p.tn || 2, (p.c + 1) * Q - 23, (p.y - T) * Q + 23, 14);
    // each red place says its figure once
    for (const p of R)
      if (p.n === 1) {
        const X = (p.c + 0.5) * Q,
          Y = (p.y - T + 0.5) * Q;
        if (p.d) txt(String(p.d), X, Y, 42, '#fff1e6');
        else {
          txt(String(p.soon), X, Y - 12, 34, '#eec19a');
          ring(p.tn || 2, X, Y + 23, 14);
        }
      }
  },
  drawGrid(G, gl, B) {
    this.lay(G);
    if (!this.mtx || this.mtg !== G) {
      this.mtx = G.tex(1, 1, false, true);
      this.mtg = G;
      this.mch = 1;
    }
    if (this.mch && this.mcv) {
      this.mch = 0;
      gl.bindTexture(gl.TEXTURE_2D, this.mtx);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.mcv);
      gl.generateMipmap(gl.TEXTURE_2D);
      if (!this.mkKeep) this.mkA = Math.min(this.mkA ?? 0, 0.35);
      this.mkKeep = 0;
    }
    this.mkA = Math.min(1, (this.mkA ?? 0) + this.rdt * 7);
    const u = G.use(G.P.grid, [G.fx.noise, G.li.t, G.sheets[0], G.sheets[1], this.mtx, G.lw.t]),
      V = G.view,
      W = ((this.top % WR) + WR) % WR;
    gl.uniform4f(u.uV, 1 / G.W, 1 / G.H, V.z, 0);
    gl.uniform4f(u.uW, 0, 0, V.x * (1 - V.z) + V.sx, V.y * (1 - V.z) + V.sy);
    gl.uniform1f(u.uOf, this.top - this.cy);
    gl.uniform3f(u.uX, this.left - this.cx, this.left, this.wd);
    gl.uniform1f(u.uOy, W);
    gl.uniform1f(u.uSea, 999);
    gl.uniform1f(u.uNt, this.nt);
    gl.uniform1f(u.uMk, this.mkA * (this.cm ? 1 : 0.93 + 0.07 * Math.sin(this.t * 3.4)));
    gl.uniform1f(u.uPx, 1 / this.geo.cw / (G.w / G.W));
    gl.uniform3f(u.uInk, 0.55 + B.fog[0], 0.55 + B.fog[1], 0.5 + B.fog[2]);
    gl.bindVertexArray(G.gva);
    gl.drawArrays(gl.TRIANGLES, 0, G.gn);
  },
  // which way everybody looks: a bow of light before them, open at the back. And the bronze round whoever has Guard
  planFx(dt) {
    const X = this.FX,
      T = this.t,
      q = this.fq || (this.fq = new Float32Array(30));
    for (const v of this.V.values()) {
      if (v.dead || v.leave || v.in < 0.5) continue;
      const p = this.at(v.Y - (v.boss ? 0.5 : 0), v.X),
        y = p.y + p.s * 0.02,
        R = v.boss ? p.s * 0.98 : p.s * 0.43,
        fy = 0.74;
      if (v.g > 0) {
        v.gf = Math.max(0, (v.gf || 0) - this.rdt * 2.5);
        const f = v.gf || 0;
        for (const [r, w, c] of [
          [1.06, 0.17, [0.16, 0.09, 0.03]],
          [1.04, 0.1, [0.92 + f, 0.6 + f * 0.6, 0.24 + f * 0.5]],
          [0.97, 0.035, [1.2, 0.95, 0.6]]
        ])
          X.ring(LG, p.x, y, R * r, c, v.me ? 1.25 : 0.8, 0.86, w, 0.5, fy);
        if (v.me) X.light(p.x, y, p.s, [1, 0.7, 0.35], 0.3 + f * 0.5);
      }
      if (v.ally) {
        if (v.me) X.light(p.x, p.y - p.s * 0.4, p.s * 1.5, [1, 0.74, 0.42], 0.42);
        continue;
      }
      if (v.boss && v.slk < 0.5 && this.g) {
        const A = v.fa,
          n = 7,
          C = v.lit > 0.3 ? [1.15, 0.55, 0.24] : [0.5, 0.72, 0.8],
          k = (this.I.look === v.id ? 1.3 : 1) * (v.lit > 0.3 ? 0.62 : 0.5);
        for (let i = 0; i < n; i++) {
          const d = p.s * (0.35 + (i / (n - 1)) * 2.6);
          q[i * 2] = p.x + Math.cos(A) * d;
          q[i * 2 + 1] = y + Math.sin(A) * d * fy;
        }
        const wide = 1 - 0.26 * Math.abs(Math.cos(A));
        X.strip(LG, q.subarray(0, n * 2), u => p.s * (1.15 + u * 1.75) * wide, u => k * Math.min(1, u * 5) * Math.pow(1 - u, 1.1), C, M.SOFT, 0.6, 0, 0);
      }
      // light on the ground, not a ring: warm before those who will strike you, a cold trace before the rest
      const A0 = v.fa,
        n = 11,
        hot = this.I.look === v.id,
        q0 = Math.max(v.lit || 0, hot ? 0.8 : 0),
        a = v.slk > 0.5 ? 0.45 : 0.6 + 0.6 * q0,
        c = [0.36 + 0.84 * q0, 0.6 - 0.1 * q0, 0.7 - 0.52 * q0],
        S = p.s * (v.boss ? 1.5 : 1);
      for (let i = 0; i < n; i++) {
        const a = A0 + (i / (n - 1) - 0.5) * 2.7;
        q[i * 2] = p.x + Math.cos(a) * R;
        q[i * 2 + 1] = y + Math.sin(a) * R * fy;
      }
      X.strip(
        LG,
        q.subarray(0, n * 2),
        () => S * 0.085,
        u => a * Math.pow(Math.sin(u * Math.PI), 1.5),
        c,
        M.SOFT,
        3.2,
        0,
        0
      );
      const h = p.s * (v.boss ? 0.26 : 0.17),
        cx = p.x + Math.cos(A0) * (R + h * 0.5),
        cy = y + Math.sin(A0) * (R + h * 0.5) * fy;
      for (const s of [-1, 1]) {
        q[0] = cx + Math.cos(A0) * h;
        q[1] = cy + Math.sin(A0) * h * fy;
        q[2] = cx + Math.cos(A0 + s * 1.57) * h * 0.8 + Math.cos(A0) * h * 0.1;
        q[3] = cy + Math.sin(A0 + s * 1.57) * h * 0.8 * fy + Math.sin(A0) * h * 0.1 * fy;
        X.strip(LG, q.subarray(0, 4), () => S * 0.07, u => a * (1.1 - u * 0.7), c, M.SOFT, 3.2, 0, 0);
      }
    }
    this.turnFx();
  },
  // ---------- over the picture ----------
  text(dt) {
    const x = this.x,
      d = this.d,
      V = this.g?.view;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, this.W, this.H);
    if (V) x.setTransform(d * V.z, 0, 0, d * V.z, d * (V.x + V.sx - V.x * V.z), d * (V.y + V.sy - V.y * V.z));
    x.textAlign = 'center';
    x.lineJoin = 'round';
    x.globalAlpha = 1;
    if (this.open) return;
    if (this.fly?.length) this.flyers(x);
    const L = [...this.V.values()].filter(v => !v.dead && v.in > 0.4 && !v.leave).sort((a, b) => a.Y - b.Y),
      calm_ = !this.busy();
    if (calm_) {
      this.threads(x);
      this.lines(x);
    }
    for (const v of L) this.bar(x, v);
    if (calm_) this.onBodies(x);
    if (calm_) this.signs(x);
    this.pvB = [];
    this.pvW = [];
    const near_ = v => (this.I.look === v.id ? -1 : this.hero ? Math.hypot(v.X - this.hero.X, v.Y - this.hero.Y) : 0);
    for (const v of this.I.pv?.size ? [...L].sort((a, b) => near_(a) - near_(b)) : L) this.sign(x, v, calm_);
    this.why(x);
    if (calm_) for (const o of this.I.names || []) this.pill(x, o);
    if (calm_ && this.I.say) this.pill(x, this.I.say);
    this.nums(x, dt);
    x.setTransform(d, 0, 0, d, 0, 0);
    if (this.B) this.banner(x);
  },
  // what a red square is hit for when somebody stands on it: a small plate over him, because the ground is hidden there
  onBodies(x) {
    const z = this.big_();
    x.textBaseline = 'middle';
    for (const p of this.I.red || []) {
      const v = p.d || p.soon;
      if (p.n !== 2 || !v || p.y < this.top || p.y >= this.top + ROWS) continue;
      const q = this.at(p.y, p.c),
        X = q.x + (p.up ? 0 : q.s * 0.27),
        Y = q.y - q.s * (p.up ? 0.22 : 0.02);
      x.font = `700 ${Math.round(14 * z)}px ${FG}`;
      const w = x.measureText(v).width + (p.d ? 8 : 18) * z,
        h = 16 * z;
      x.fillStyle = p.d ? 'rgba(74,14,8,.92)' : 'rgba(34,20,9,.92)';
      x.beginPath();
      x.roundRect(X - w / 2, Y - h / 2, w, h, 3);
      x.fill();
      x.fillStyle = p.d ? '#fff1e6' : '#f7bd94';
      x.fillText(v, X - (p.d ? 0 : 5 * z), Y + 0.8);
      if (!p.d) {
        /* in how many turns */ const g = 5.6 * z,
          bx = X + w / 2 - g - 1.5 * z;
        x.fillStyle = '#f0a05a';
        x.beginPath();
        x.arc(bx, Y, g, 0, 7);
        x.fill();
        x.font = `700 ${Math.round(10 * z)}px ${FG}`;
        x.fillStyle = '#241003';
        x.fillText(p.tn || 2, bx, Y + 0.8);
      }
    }
    x.textBaseline = 'alphabetic';
  },
  ico(x, k, cx, cy, s, c) {
    x.save();
    x.translate(cx - s / 2, cy - s / 2);
    x.scale(s / 64, s / 64);
    x.lineWidth = 12;
    x.strokeStyle = 'rgba(6,8,10,.9)';
    x.stroke(sgp(k));
    x.fillStyle = c;
    x.fill(sgp(k), 'evenodd');
    x.restore();
  },
  // life at somebody's feet: what is left, and pale what the thing you hold would take
  bar(x, v) {
    if ((v.thing && v.ty === 'c_rod') || (v.slk > 0.5 && this.I.look !== v.id && !this.I.pv?.has(v.id))) return;
    const p = this.at(v.Y, v.X),
      w = p.s * (v.boss ? 1.6 : 0.7 - 0.1 * (v.cr || 0)),
      z = this.big_(),
      hot = this.I.look === v.id,
      pv = this.I.pv?.get(v.id),
      whole = !hot && !pv?.d && !v.ally && !v.me && !v.boss && !v.r && v.hp >= v.max, /* unhurt and not asked about: only a thread of it */
      h = (hot || pv?.d ? 11 : v.boss ? 8 : whole ? 3 : 5.5) * z,
      l = p.x - w / 2,
      y = p.y + p.s * (v.boss ? 0.36 : 0.23),
      f = clamp(v.hp / v.max, 0, 1),
      sf = clamp(v.shp / v.max, 0, 1);
    x.globalAlpha = Math.min(1, v.in * 1.5);
    x.fillStyle = 'rgba(4,8,10,.88)';
    x.fillRect(l - 1.5, y - 1.5, w + 3, h + 3);
    if (sf > f) {
      x.fillStyle = '#fff0cf';
      x.fillRect(l, y, w * sf, h);
    }
    x.fillStyle = v.ally ? '#6fbf8f' : v.r ? '#e0803a' : whole ? '#93382c' : '#c9392a';
    x.fillRect(l, y, w * f, h);
    if (pv?.d > 0) {
      const k = Math.min(f, pv.d / v.max);
      x.fillStyle = `rgba(255,244,220,${0.72 + Math.sin(this.t * 7) * 0.22})`;
      x.fillRect(l + w * (f - k), y, w * k, h);
    }
    if (hot || pv?.d) {
      x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
      x.textBaseline = 'middle';
      x.lineWidth = 3;
      x.strokeStyle = 'rgba(5,6,8,.9)';
      const s = String(Math.max(0, v.hp - (pv?.d || 0)));
      x.strokeText(s, p.x, y + h / 2 + 0.5);
      x.fillStyle = '#fff';
      x.fillText(s, p.x, y + h / 2 + 0.5);
      x.textBaseline = 'alphabetic';
    }
    if (v.g > 0) {
      const s = String(v.g),
        bz = v.me ? 15 : 12.5,
        bx = v.me ? p.x + p.s * 0.42 : l - 3,
        by = v.me ? p.y + p.s * 0.2 : y + h / 2;
      this.ico(x, 'shell', bx, by, bz * z * 1.7, v.me ? '#b87a34' : '#7d6240');
      x.font = `700 ${Math.round(bz * z)}px ${FG}`;
      x.textBaseline = 'middle';
      x.fillStyle = '#fff3dc';
      x.lineWidth = 2.5;
      x.strokeStyle = 'rgba(30,14,2,.8)';
      x.strokeText(s, bx, by);
      x.fillText(s, bx, by);
      x.textBaseline = 'alphabetic';
    }
    if (v.foot0 && !v.slp) {
      /* his footing: a bronze stud for each way that is still wanted. Hollow: gone, or it would go with what you are holding */
      const n = v.foot0,
        lit = v.foot || 0,
        pv = this.I.pv?.get(v.id)?.foot,
        r = (v.boss ? 5.2 : 4.2) * z,
        gp = r * 2.5,
        Y = v.tag ? y + h / 2 : y - r - 2.5 * z;
      for (let i = 0; i < n; i++) {
        /* the plaque of a captain stands where they would be: beside his bar then */ const X = v.tag ? l + w + r + 4 * z + i * gp : p.x + (i - (n - 1) / 2) * gp,
          goes = pv != null && i >= pv && i < lit;
        if (i < lit && !goes && this.stud(x, 'peg', X, Y, r * 2.1)) continue; /* a wedge at his feet, until it is knocked out */
        x.beginPath();
        x.moveTo(X - r * 0.8, Y - r);
        x.lineTo(X + r * 0.8, Y - r);
        x.lineTo(X, Y + r);
        x.closePath();
        x.fillStyle = i < lit && !goes ? '#e8b25c' : 'rgba(8,10,10,.85)';
        x.fill();
        x.lineWidth = goes ? 2.2 * z : 1.4 * z;
        x.strokeStyle = goes ? '#fff0c8' : i < lit ? '#3a2408' : '#8a7550';
        x.stroke();
      }
    }
    const W = Object.keys(v.st).filter(k => v.st[k] > 0 && k !== 'guard');
    if (W.length) {
      if (hot || v.me) {
        x.font = `700 ${Math.round(12 * z)}px ${FN}`;
        x.textBaseline = 'middle';
        const ws = W.map(k => x.measureText(v.st[k]).width + 15 * z),
          tot = ws.reduce((a, b) => a + b + 3, -3);
        let X = clamp(p.x - tot / 2, this.R.x + 2, this.R.x + this.R.w - tot - 2);
        const Y = this.lowMe(v, y, z) ? y - 10 * z : y + h + 10 * z;
        W.forEach((k, i) => {
          x.fillStyle = v.me && !IC10_[k] ? 'rgba(5,9,11,.55)' : 'rgba(5,9,11,.9)';
          x.beginPath();
          x.roundRect(X, Y - 8 * z, ws[i], 16 * z, 8 * z);
          x.fill();
          x.fillStyle = KC[k];
          if (v.me && IC10_[k]) {
            x.save();
            x.translate(X + 1.2 * z, Y - 5.6 * z);
            x.scale((11 * z) / 64, (11 * z) / 64);
            x.fill(sgp(k), 'evenodd');
            x.restore();
          } else {
            x.beginPath();
            x.arc(X + 7 * z, Y, 3.4 * z, 0, 7);
            x.fill();
          }
          x.textAlign = 'left';
          x.fillText(v.st[k], X + 12 * z, Y + 0.5);
          X += ws[i] + 3;
        });
        x.textAlign = 'center';
        x.textBaseline = 'alphabetic';
      } else
        W.forEach((k, i) => {
          const X = l + 4 * z + i * 9 * z,
            Y = y + h + 6 * z;
          x.fillStyle = 'rgba(4,8,10,.9)';
          x.beginPath();
          x.arc(X, Y, 4.6 * z, 0, 7);
          x.fill();
          x.fillStyle = KC[k];
          x.beginPath();
          x.arc(X, Y, 3 * z, 0, 7);
          x.fill();
        });
    }
    x.globalAlpha = 1;
  },
  // over somebody's head. Three kinds: a figure for a blow that lands on you or yours, with one mark for the word it leaves; one mark alone for what else matters; the words, only over whoever is touched.
  // Where they go is worked out once for a picture, all together: none may lie on another, on a life bar, on your own total or on a figure that is being weighed
  signBox(x, s, z, full) {
    const me = s.to === 'me',
      f1 = `700 ${Math.round(13 * z)}px ${FN}`,
      f2 = `700 ${Math.round((me ? 19 : 16) * z)}px ${FG}`,
      f3 = `600 ${Math.round(11.5 * z)}px ${FN}`,
      n = s.n == null ? '' : String(s.n),
      v = full || s.warn ? s.v || '' : '', /* warn: the one you hired falls, in words */
      sub = full ? s.x || '' : '',
      ic = (!full || s.warn) && !n ? (s.idle ? 10 : 15) * z : 0,
      tn = !full && s.tn ? String(s.tn) : '',
      wi = !full && n && s.w ? (IC10_[s.w] ? 19 : 13) * z : 0,
      sk = n && s.sk ? 16 * z : 0;
    x.font = f1;
    const wv = v ? x.measureText(v).width : 0;
    x.font = f2;
    const wn = n ? x.measureText(n).width : tn ? x.measureText(tn).width : 0;
    x.font = f3;
    const ws = sub ? x.measureText(sub).width : 0,
      g = 3.5 * z,
      row = ic + wv + wn + wi + sk + g * ([ic, wv, wn, wi, sk].filter(Boolean).length - 1),
      w = Math.max(row, ws) + (s.idle && ic ? 2 : tn ? 15 : ic ? 10 : 18) * z,
      h = (s.idle && ic ? 12 : ic ? 25 : me ? 28 : 24) * z + (sub ? 13 * z : 0);
    return { f1, f2, f3, n: n || tn, v, sub, ic, wi, sk, wv, wn, row, w, h, g, z };
  },
  // you stand at the lower edge: what is on you goes above the bar, so that what you would lose keeps its place under it
  lowMe(v, y, z) {
    return v.me && y + 53 * z > this.R.y + this.R.h;
  },
  // the rows of a life bar and what hangs under it
  barBox(v, z) {
    const p = this.at(v.Y, v.X),
      w = p.s * (v.boss ? 1.6 : 0.7 - 0.1 * (v.cr || 0)),
      y = p.y + p.s * (v.boss ? 0.36 : 0.23),
      hot = this.I.look === v.id || this.I.pv?.get(v.id)?.d,
      st = Object.keys(v.st).some(k => v.st[k] > 0 && k !== 'guard'),
      low = st && this.lowMe(v, y, z);
    return { x0: p.x - w / 2 - (v.g && !v.me ? 11 * z : 2), x1: p.x + w / 2 + (v.g && v.me ? 14 * z : 2), y0: y - (low ? 19 * z : v.g ? 6 * z : 2), y1: y + (hot ? 12 : v.boss ? 9 : 6.5) * z + (st && !low ? (hot || v.me ? 19 : 11) * z : 0), bar: v.id };
  },
  signLay(x) {
    const I = this.I,
      z = this.big_(),
      G = this.geo,
      R = this.R,
      m = this.hero,
      L = [...this.V.values()].filter(v => !v.dead && !v.leave && v.in > 0.4),
      U = [],
      hard = [],
      soft = [],
      out = [],
      lap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    for (const v of L) {
      const o = this.place(v),
        t = { x: o.p.x, y: o.y - o.S * (LOW[v.ty] ? 0.74 : v.boss ? 0.86 : 0.93) - 2 * z, S: o.S },
        hw = t.S * (v.boss ? 0.2 : 0.13),
        s = I.sign?.get(v.id),
        pv = I.pv?.get(v.id),
        hot = I.look === v.id;
      soft.push({ id: v.id, x0: t.x - hw, x1: t.x + hw, y0: t.y, y1: t.y + t.S * 0.34, k: v.me ? 3 : 1.6 });
      if (!(v.thing && v.ty === 'c_rod') && (v.slk < 0.5 || hot || pv)) hard.push(this.barBox(v, z));
      if (v.cap != null && v.px != null) hard.push({ x0: v.px - v.pS * 0.17, x1: v.px + v.pS * 0.17, y0: v.py - v.pS * 0.17, y1: v.py + v.pS * 0.17 }); // the plate of a captain's pennant (6_mob.js)
      if (v.wear && v.wx != null) hard.push({ x0: v.wx - v.wS * 0.36, x1: v.wx + v.wS * 0.36, y0: v.wy_ - v.wS * 0.38, y1: v.wy_ + v.wS * 0.36 });
      if (pv && (pv.d || pv.dead || pv.g)) hard.push({ x0: t.x - (pv.x ? 52 : 24) * z, x1: t.x + (pv.x ? 52 : 24) * z, y0: Math.max(R.y, t.y - 26 * z), y1: Math.max(R.y, t.y - 26 * z) + (pv.x ? 46 : 27) * z });
      else if (s && (s.to || s.m || hot)) U.push({ v, s, t, hot });
    }
    for (const p of I.red || [])
      if (p.n) {
        const q = this.at(p.y, p.c),
          o = p.n === 1 || p.up ? 0 : q.s * 0.27,
          u = p.up ? q.s * 0.22 : 0;
        soft.push({ x0: q.x + o - 16 * z, x1: q.x + o + 16 * z, y0: q.y - u - 12 * z, y1: q.y - u + 11 * z, k: 8 });
      }
    for (const [y, c, b] of I.two || [])
      if (b) {
        const q = this.at(y, c);
        soft.push({ x0: q.x - 20 * z, x1: q.x + 20 * z, y0: q.y - 14 * z, y1: q.y + 17 * z, k: 2 });
      }
    for (const h of I.hats || [])
      if (h.us) hard.push((p => ({ x0: p.x - p.s * 0.6, x1: p.x - p.s * 0.2, y0: p.y - p.s * 0.18, y1: p.y + p.s * 0.22 }))(this.at(h.y, h.c))); // the count at a hatch held down (6_mob.js)
    hard.push(...this.aimBox(x, z)); // nor over what the winch, the wreck or the boat says (6_aim.js)
    if (this.so) hard.push(...this.soulBox(z)); // no sign over somebody in danger (6_soul.js)
    if (m && I.mine) {
      const q = this.mineBox(x, this.at(m.Y, m.X), z, hard, [...soft, ...(I.free && this.fgL ? this.fgL.map(q => ({ ...q, k: 0.6 })) : []), ...(I.ground?.ok ? I.ground.L.filter(q => q.k === 'safe' && !q.own).map(q => ((p => ({ x0: p.x - p.s * 0.48, x1: p.x + p.s * 0.48, y0: p.y - p.s * 0.35, y1: p.y + p.s * 0.25, k: I.mine.lose ? 2.2 : 0 }))(this.at(q.y, q.c)))) : []), /* a loss is not written on safe ground if there is another place */ ...L.map(v => this.place(v)).map(o => ({ x0: o.p.x - o.S * 0.2, x1: o.p.x + o.S * 0.2, y0: o.y - o.S * 0.8, y1: o.y, k: o === this.hero?.o ? 4 : 1 }))], lap);
      out.push(q);
      hard.push(q);
    }
    for (const p of this.fgL || []) soft.push(p);
    const rank = u => (u.hot || u.s.warn ? 0 : u.s.to === 'me' ? 1 : u.s.to || u.s.miss ? 2 : u.s.idle ? 4 : 3);
    U.sort((a, b) => rank(a) - rank(b) || b.v.Y - a.v.Y);
    // near his head first, then in widening rings: beside it, over it, down his side
    const D = [[0, 0]];
    for (const r of [0.22, 0.36, 0.52, 0.7, 0.9, 1.15, 1.45]) for (const [a, b] of [[0, -0.7], [-0.7, -0.35], [0.7, -0.35], [-1, 0.1], [1, 0.1], [-0.95, 0.55], [0.95, 0.55], [-0.8, 1], [0.8, 1]]) D.push([a * r, b * r]);
    for (const u of U) {
      const S = u.t.S * (u.v.boss ? 0.7 : 1);
      let best = null;
      /* at the far edge there is no room above the heads: three or more there and the figures are smaller, and whoever does nothing to you is not marked until he is touched */ const far = !u.hot && !u.s.warn && !u.v.boss && u.t.y < R.y + 1.1 * G.cw && U.filter(o => o !== u && o.t.y < R.y + 1.1 * G.cw && Math.abs(o.t.x - u.t.x) < 2.4 * G.cw).length > 1;
      if (far && u.s.idle) continue;
      for (const f of far ? [0.82, 0.74] : [1, 0.86, 0.74]) {
        const b = this.signBox(x, u.s, z * f, u.hot);
        for (const [dx, dy] of D) {
          const cx = clamp(u.t.x + dx * S + Math.sign(dx) * (Math.abs(dy) < 0.3 && dy > -0.1 ? b.w * 0.5 : 0), R.x + b.w / 2 + 3, R.x + R.w - b.w / 2 - 3),
            cy = Math.max(R.y + (R.y > 8 ? -4 : 3) + b.h / 2, u.t.y - 3 * z - b.h / 2 + dy * S),
            q = { x0: cx - b.w / 2 - 2, x1: cx + b.w / 2 + 2, y0: cy - b.h / 2 - 2, y1: cy + b.h / 2 + 2 };
          let c = (1 - f) * 900 + Math.hypot(cx - u.t.x, (cy + b.h / 2 - u.t.y) * 1.2) * 3;
          for (const h of hard) {
            const l = lap(q, h);
            if (l > 0) c += 4000 + l * 20;
          }
          for (const h of soft) c += lap(q, h) * (h.id === u.v.id ? 0.35 : h.k);
          /* nearer to somebody else's head it would be read as his */ const d0 = Math.hypot(cx - u.t.x, cy - u.t.y);
          for (const o of U) if (o !== u && Math.hypot(cx - o.t.x, cy - o.t.y) < d0) c += 500;
          if (!best || c < best.c) best = { c, ...q, cx, cy, b, u };
        }
        if (best.c < 3000) break;
      }
      if (best.c > 3900 && !u.hot && !u.s.warn && u.s.to !== 'me') continue; /* no room: a sign is left out before two lie on each other */
      out.push(best);
      hard.push(best);
    }
    this.sl = { I, z, cw: G.cw, cy: this.cy, L: out, hard };
    return this.sl;
  },
  sign(x, v, calm_) {
    if (!calm_) return;
    const pv = this.I.pv?.get(v.id);
    if (!pv) return;
    const z = this.big_(),
      o = this.place(v),
      Y = Math.max(this.R.y + 12 * z, o.y - o.S * (LOW[v.ty] ? 0.74 : v.boss ? 0.86 : 0.93) - 6 * z),
      X = clamp(o.p.x, this.R.x + 22, this.R.x + this.R.w - 22);
    if (pv.d || pv.dead || pv.g) {
      if (pv.x) this.pvW.push({ X, y: Y + (pv.dead ? 25 : 23) * z, n: pv.x, w: pv.xw, z });
      if (pv.dead) this.pvB.push([X, Y, 15 * z, 19 * z]);
      if (pv.dead) return this.ico(x, 'skull', X, Y, (28 + Math.sin(this.t * 6)) * z, '#ffe2a0');
      if (pv.g > 0) {
        this.pvB.push([X, Y, 26 * z, 15 * z]);
        this.ico(x, 'shell', X - 13 * z, Y, 17 * z, KC.guard);
        x.font = `700 ${Math.round(19 * z)}px ${FG}`;
        x.lineWidth = 4;
        x.strokeStyle = 'rgba(6,8,10,.9)';
        x.strokeText('+' + pv.g, X + 9 * z, Y + 6 * z);
        x.fillStyle = '#ffe2b0';
        x.fillText('+' + pv.g, X + 9 * z, Y + 6 * z);
        return;
      }
      const t = (pv.d < 0 ? '+' : '-') + Math.abs(pv.d);
      x.font = `700 ${Math.round(((this.I.pv.size > 3 ? 18 : 23)) * z)}px ${FG}`;
      x.lineWidth = 5;
      x.strokeStyle = 'rgba(6,8,10,.92)';
      const w = x.measureText(t).width / 2 + 2;
      let X_ = X,
        Y_ = Y;
      for (const [a, b] of [[0, 0], [1.1, 0], [-1.1, 0], [0, 17], [0, -17], [1.1, 17], [-1.1, 17]]) {
        X_ = clamp(X + a * w * 2, this.R.x + w, this.R.x + this.R.w - w);
        Y_ = Math.max(this.R.y + 12 * z, Y + b * z);
        if (!this.pvB.some(q => Math.abs(q[0] - X_) < q[2] + w && Math.abs(q[1] - Y_) < 17 * z)) break;
      }
      this.pvB.push([X_, Y_, w]);
      x.strokeText(t, X_, Y_ + 8 * z);
      x.fillStyle = pv.x ? '#ffd27a' : pv.d < 0 ? '#86efb0' : '#fff6e2';
      x.fillText(t, X_, Y_ + 8 * z);
    }
  },
  // why a figure counts more, under it: the nearest of each kind in words, the rest only how much, and nothing where there is no room. None lies on another or on a figure
  why(x) {
    const T = { asleep: 'asleep', jump: 'jump', behind: 'from behind', unhurt: 'unhurt', round: 'from behind', turned: 'from behind' },
      put = [],
      told = new Set();
    x.textBaseline = 'alphabetic';
    for (const { X, y, n, w, z } of this.pvW) {
      x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
      x.lineWidth = 4;
      for (const s of [told.has(T[w]) ? '' : `${T[w] || 'from behind'} \u00d7${n}`, `\u00d7${n}`].filter(Boolean)) {
        const h = x.measureText(s).width / 2 + 2,
          cx = clamp(X, this.R.x + h + 1, this.R.x + this.R.w - h - 1),
          my = y - 4 * z;
        if (this.pvB.some(q => Math.abs(q[0] - cx) < q[2] + h && Math.abs(q[1] - my) < (q[3] || 15 * z)) || put.some(q => Math.abs(q[0] - cx) < q[2] + h + 3 && Math.abs(q[1] - my) < 13 * z)) continue;
        put.push([cx, my, h]);
        if (s[0] !== '\u00d7') told.add(T[w]);
        x.strokeStyle = 'rgba(6,8,10,.95)';
        x.strokeText(s, cx, y);
        x.fillStyle = '#ffd27a';
        x.fillText(s, cx, y);
        break;
      }
    }
  },
  signs(x) {
    if (!this.I.sign?.size && !this.I.mine) return;
    let at = 0;
    for (const v of this.V.values()) at += v.X * 31 + v.Y * 7 + (v.in > 0.4 && !v.dead && !v.leave ? 1e3 : 0);
    const s0 = this.sl,
      D =
        s0 && s0.I === this.I && s0.z === this.big_() && s0.cw === this.geo.cw && Math.abs(s0.cy - this.cy) < 0.01 && Math.abs(s0.at - at) < 0.02 ? s0 : this.signLay(x);
    D.at = at;
    // plates of dark glass; only those over whoever finds you are warm
    const C = {
      me: ['rgba(74,14,8,.88)', 'rgba(255,150,104,.62)', '#ffd2ba', '#fff1e4'],
      kept: ['rgba(24,19,12,.86)', 'rgba(190,146,84,.6)', '#d8bd8e', '#e8d3a8'], /* he hits you, and your Guard takes all of it */
      pal: ['rgba(38,26,10,.86)', 'rgba(201,154,80,.5)', '#eacb94', '#f6dcab'],
      good: ['rgba(6,20,22,.82)', 'rgba(143,211,203,.4)', '#bfe6df', '#bfe6df'],
      late: ['rgba(10,9,8,.6)', '#e8965a', '#ffc48e', '#ffc48e'],
      off: ['rgba(9,12,13,.86)', 'rgba(200,150,130,.4)', '#dcc4b8', '#dcc4b8'],
      idle: ['rgba(9,12,13,.8)', 'rgba(160,160,150,.35)', '#a8a798', '#a8a798'],
      miss: ['rgba(6,20,22,.88)', 'rgba(143,211,203,.7)', '#a9cfc8', '#a9cfc8'],
      help: ['rgba(9,22,22,.84)', 'rgba(120,186,170,.75)', '#d6e2cc', '#d6e2cc']
    };
    x.textBaseline = 'middle';
    for (const q of D.L)
      if (q.b) {
        const { b, cx, cy, u } = q,
          s = u.s,
          z = b.z,
          [bg, ed, c1, c2] = C[s.miss ? 'miss' : s.kept ? 'kept' : s.warn ? 'me' : s.to || (s.good ? 'good' : s.late ? 'late' : s.idle ? 'idle' : s.off ? 'off' : 'help')],
          X = cx - b.w / 2,
          Y = cy - b.h / 2,
          far = Math.hypot(cx - u.t.x, cy + b.h / 2 - u.t.y) > 16 * z;
        x.globalAlpha = 1;
        if (far) {
          // a hair of light from the plate to his head
          x.strokeStyle = ed;
          x.lineWidth = 1.3;
          x.beginPath();
          x.moveTo(clamp(u.t.x, X + 4, X + b.w - 4), clamp(u.t.y, Y, Y + b.h));
          x.lineTo(u.t.x, u.t.y + u.t.S * 0.09);
          x.stroke();
        }
        x.fillStyle = bg;
        x.strokeStyle = ed;
        x.lineWidth = s.late ? 1.9 * z : 1.1;
        x.beginPath();
        // helps the others: round. Anything of a blow: a plate
        if (s.help && b.ic) x.arc(cx, cy, b.h / 2, 0, 7);
        else x.roundRect(X, Y, b.w, b.h, b.sub ? 5 : b.h / 2.6);
        const K = s.miss || s.good ? 'sea' : s.kept || s.to === 'pal' ? 'held' : s.to || s.warn ? 'red' : 'tally';
        if (s.help && b.ic) this.stud(x, 'cab_out', cx, cy, b.h * 1.12);
        else if (!(s.idle && b.ic) && (b.sub || !this.cast(x, K, X, Y, b.w, b.h))) {
          x.fill();
          x.stroke();
        }
        let l = cx - b.row / 2;
        const y1 = b.sub ? Y + 10.5 * z : cy;
        x.textAlign = 'left';
        if (b.ic) {
          x.save();
          x.translate(l, y1 - b.ic / 2);
          x.scale(b.ic / 64, b.ic / 64);
          x.fillStyle = c1;
          if (s.idle) {
            x.lineWidth = 16;
            x.strokeStyle = 'rgba(5,8,9,.75)';
            x.stroke(sgp(s.k));
          }
          x.fill(sgp(s.k), 'evenodd');
          x.restore();
          l += b.ic + b.g;
        }
        if (b.v) {
          x.font = b.f1;
          x.fillStyle = c1;
          x.fillText(b.v, l, y1 + 0.5);
          l += b.wv + b.g;
        }
        if (b.n) {
          x.font = b.f2;
          x.fillStyle = 'rgba(0,0,0,.8)'; /* raised letters: they throw a little shade */
          x.fillText(b.n, l + 0.9 * z, y1 + 2.2 * z);
          x.fillStyle = c2;
          x.fillText(b.n, l, y1 + 1.2 * z);
          if (s.miss) {
            /* struck out: not any more */ x.strokeStyle = '#d9f4ec';
            x.lineWidth = 2 * z;
            x.beginPath();
            x.moveTo(l - 3 * z, y1 + 4.5 * z);
            x.lineTo(l + b.wn + 3 * z, y1 - 4.5 * z);
            x.stroke();
          }
          l += b.wn + b.g;
        }
        if (b.wi) {
          if (IC10_[s.w]) this.seal(x, s.w, l + b.wi / 2, y1, b.wi / 2 + (s.kept ? 0 : 1), s.kept); /* what it leaves on you: a disc of its colour, as loud as the figure. Hollow while your Guard keeps it off */
          else {
            x.save();
            x.translate(l, y1 - b.wi / 2);
            x.scale(b.wi / 64, b.wi / 64);
            x.fillStyle = KC[s.w] || c1;
            x.fill(sgp(s.w), 'evenodd');
            x.restore();
          }
        }
        if (b.sk) {
          x.save();
          x.translate(l + (b.wi ? b.wi + b.g : 0), y1 - b.sk / 2);
          x.scale(b.sk / 64, b.sk / 64);
          x.fillStyle = '#dff5f0';
          x.fill(sgp('skull'), 'evenodd');
          x.restore();
        }
        x.textAlign = 'center';
        if (b.sub) {
          x.font = b.f3;
          x.fillStyle = c1;
          x.fillText(b.sub, cx, Y + b.h - 7.5 * z);
        }
      }
    const m = D.L.find(q => q.mine);
    if (m) this.mineTag(x, m);
    x.textBaseline = 'alphabetic';
  },
  // your own square: all that lands on it, what Guard takes of that, and what is left for you to lose
  mineBox(x, p, z, hard = [], soft = [], lap) {
    const M = this.I.mine,
      T = [`${M.then ? 'then ' : ''}${M.dead ? 'you fall' : M.lose ? `lose ${M.lose}` : M.hit ? 'Guard holds' : 'safe'}`, Object.entries(M.sore || {}).map(([k, n]) => [k, String(n), 0])]; /* blow by blow, and what Guard takes of it: under the board */
    x.font = `700 ${Math.round((M.lose ? 17 : 13) * z)}px ${M.lose ? FG : FN}`;
    const a = x.measureText(T[0]).width;
    x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
    let w = a + 20 * z;
    for (const s of T[1]) w += s[2] = x.measureText(s[1]).width + 22 * z; /* what it leaves on you stands beside the figure, with its seal */
    const h = (M.lose ? 25 : 23) * z,
      G = this.R,
      own = hard.find(b => b.bar === 'me' || b.bar === this.hero?.id),
      y0 = (own ? own.y1 : p.y + p.s * 0.3) + 1.5 * z;
    let best = null;
    for (const [dx, y, up] of [
      [0, y0],
      [1, y0],
      [-1, y0],
      [1, p.y - p.s * 0.1],
      [-1, p.y - p.s * 0.1],
      [1, p.y - p.s * 0.5],
      [-1, p.y - p.s * 0.5],
      [1, y0 + h * 0.6],
      [-1, y0 + h * 0.6],
      [0, y0 + h * 0.7],
      [1.9, y0],
      [-1.9, y0],
      [1, p.y - p.s],
      [-1, p.y - p.s],
      [0, p.y - p.s * 1.75 - h, 1],
      [0.6, p.y - p.s * 1.75 - h, 1],
      [-0.6, p.y - p.s * 1.75 - h, 1]
    ]) {
      const cx = clamp(p.x + dx * (w / 2 + p.s * 0.36), G.x + w / 2 + 2, G.x + G.w - w / 2 - 2),
        Y = clamp(y, G.y - (G.y > 8 ? 4 : -3), G.y + G.h - h + 2),
        q = { x0: cx - w / 2, x1: cx + w / 2, y0: Y, y1: Y + h };
      let c = Math.hypot(cx - p.x, Y - y0) * (up ? 2.4 : 3);
      if (lap) {
        for (const b of hard) {
          const l = lap(q, b);
          if (l > 0) c += 4000 + l * 20;
        }
        for (const b of soft) c += lap(q, b) * b.k;
      }
      if (!best || c < best.c) best = { c, mine: M, T, ...q, cx, z };
    }
    return best;
  },
  mineTag(x, q) {
    const { mine: M, T, z } = q,
      bad = M.lose > 0,
      m = this.hero && this.at(this.hero.Y, this.hero.X);
    if (m && (m.x < q.x0 || m.x > q.x1)) {
      /* it had to hang to one side: a hair of light says whose it is */ x.strokeStyle = bad || M.dead ? 'rgba(255,170,130,.8)' : 'rgba(143,211,203,.7)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(m.x < q.x0 ? q.x0 + 4 : q.x1 - 4, (q.y0 + q.y1) / 2);
      x.lineTo(m.x + (m.x < q.x0 ? 1 : -1) * m.s * 0.2, m.y + m.s * 0.05);
      x.stroke();
    }
    x.fillStyle = M.dead ? 'rgba(150,18,11,.96)' : bad ? 'rgba(112,24,15,.95)' : 'rgba(8,30,31,.9)';
    x.strokeStyle = bad ? 'rgba(255,150,116,.85)' : 'rgba(143,211,203,.5)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.roundRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0, (q.y1 - q.y0) / 2.6);
    if (!this.cast(x, bad || M.dead ? 'red' : 'sea', q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0)) {
      x.fill();
      x.stroke();
    }
    x.fillStyle = bad ? '#fff' : '#bfeee6';
    x.font = `700 ${Math.round((M.lose ? 17 : 13) * z)}px ${M.lose ? FG : FN}`;
    const y = (q.y0 + q.y1) / 2;
    x.textAlign = 'left';
    x.fillText(T[0], q.x0 + 10 * z, y + (M.lose ? 1 : 0.5) * z);
    let l = q.x1 - 9 * z;
    x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
    for (let i = T[1].length - 1; i >= 0; i--) {
      const [k, n, w] = T[1][i];
      l -= w;
      this.seal(x, k, l + 13 * z, y, 7.5 * z);
      x.fillStyle = '#ffe3d6';
      x.fillText(n, l + 22 * z, y + 0.5);
    }
    x.textAlign = 'center';
  },
  // a thread from whoever strikes you to you, thin as a spider's: it glows where it lands. Anybody else's only while he is touched
  threads(x) {
    const K = { me: '255,128,84', pal: '224,169,90', own: '143,211,203', late: '232,145,78', off: '255,140,110' },
      I = this.I,
      pv = I.pv?.size;
    for (const l of I.links || []) {
      if (l.c !== 'me' && l.c !== 'cut' && I.look !== l.a) continue;
      const a = this.V.get(l.a),
        t = l.b && this.V.get(l.b);
      if (!a || a.dead || (!t && !l.at)) continue;
      const p = this.foot(a),
        q = t ? this.foot(t) : this.at(...l.at),
        ax = p.x,
        ay = p.y - p.s * (a.boss ? 0.5 : 0.34);
      let bx = q.x,
        by = q.y - (t ? q.s * 0.3 : 0);
      const dx = bx - ax,
        dy = by - ay,
        d = Math.hypot(dx, dy) || 1,
        stop = t ? q.s * (t.boss ? 0.7 : l.c === 'me' ? 0.46 : 0.34) : 6;
      if (d < stop + 26) continue; /* side by side needs no thread */
      bx -= (dx / d) * stop;
      by -= (dy / d) * stop;
      const bend = Math.min(20, d * 0.12) * (dx >= 0 ? 1 : -1),
        mx = (ax + bx) / 2 - (dy / d) * bend,
        my = (ay + by) / 2 + (dx / d) * bend * 0.4 - Math.min(14, d * 0.08),
        c = K[l.c],
        hk = l.c === 'me' || l.c === 'cut',
        g = hk || x.createLinearGradient(ax, ay, bx, by);
      if (hk) {
        /* a line with a barbed head, run out from him to you. Cut: what is left of it lies slack on the ground */
        const L = [],
          cut = l.c === 'cut',
          n = 16;
        for (let i = 0; i <= (cut ? 6 : n); i++) {
          const k = i / n,
            j = 1 - k,
            sag = cut ? Math.sin(i * 0.9) * 5 + i * 3 : 0;
          L.push([j * j * ax + 2 * j * k * mx + k * k * bx, j * j * ay + 2 * j * k * my + k * k * by + sag]);
        }
        x.globalAlpha = cut ? 0.7 : pv ? 0.5 : 1;
        this.haul(x, L, 'chain', q.s * 0.15, cut ? '' : 'harp');
        x.globalAlpha = 1;
        continue;
      }
      g.addColorStop(0, `rgba(${c},0)`);
      g.addColorStop(0.3, `rgba(${c},.35)`);
      g.addColorStop(1, `rgba(${c},.95)`);
      x.globalAlpha = pv ? 0.4 : 0.9;
      x.lineCap = 'round';
      x.strokeStyle = g;
      x.setLineDash(l.c === 'late' ? [7, 7] : l.c === 'off' ? [2, 6] : []);
      for (const [w, al] of [
        [5, 0.16],
        [1.7, 1]
      ]) {
        x.lineWidth = w;
        x.globalAlpha = (pv ? 0.4 : 0.9) * al;
        x.beginPath();
        x.moveTo(ax, ay);
        x.quadraticCurveTo(mx, my, bx, by);
        x.stroke();
      }
      x.setLineDash([]);
      x.globalAlpha = pv ? 0.4 : 0.95;
      const an = Math.atan2(by - my, bx - mx);
      x.save();
      x.translate(bx, by);
      x.rotate(an);
      x.beginPath();
      x.moveTo(6, 0);
      x.lineTo(-4, -4);
      x.lineTo(-2, 0);
      x.lineTo(-4, 4);
      x.closePath();
      x.fillStyle = `rgb(${c})`;
      x.fill();
      x.restore();
    }
    x.globalAlpha = 1;
  },
  // dotted ways: yours, your hired hand's and where a shove would leave somebody
  lines(x) {
    // behind a boss: said over his body, which hides the ground there while he looks at you
    for (const [y, c, big] of this.I.two || []) {
      if (!big || y < this.top || y >= this.top + ROWS) continue;
      const p = this.at(y, c),
        z = this.big_();
      x.lineWidth = 4;
      x.strokeStyle = 'rgba(10,5,2,.9)';
      x.fillStyle = '#ffd98a';
      for (const [s, f, d] of [[`\u00d7${this.I.twoN || 2}`, `700 ${Math.round(18 * z)}px ${FG}`, 1], ['back', `700 ${Math.round(12 * z)}px ${FN}`, 14]]) {
        x.font = f;
        x.strokeText(s, p.x, p.y + d * z);
        x.fillText(s, p.x, p.y + d * z);
      }
    }
    const I = this.I,
      way = (L, c, w = 3.4) => {
        x.lineCap = 'round';
        for (const [lw, col] of [
          [w + 3.5, 'rgba(6,8,8,.75)'],
          [w, c]
        ]) {
          x.lineWidth = lw;
          x.strokeStyle = col;
          x.setLineDash([0.5, w * 2.6]);
          x.lineDashOffset = this.cm ? 0 : -this.t * 14;
          x.beginPath();
          L.forEach(([y, q], i) => {
            const p = this.at(y, q);
            i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y);
          });
          x.stroke();
        }
        x.setLineDash([]);
      },
      spot = ([y, q], c) => {
        const p = this.at(y, q);
        x.beginPath();
        x.ellipse(p.x, p.y, p.s * 0.25, p.s * 0.17, 0, 0, 7);
        x.lineWidth = 5;
        x.strokeStyle = 'rgba(6,8,8,.7)';
        x.stroke();
        x.lineWidth = 2.6;
        x.strokeStyle = c;
        x.stroke();
      },
      head = (px, py, a, s, c) => {
        x.save();
        x.translate(px, py);
        x.rotate(a);
        x.beginPath();
        x.moveTo(s, 0);
        x.lineTo(-s * 0.7, -s * 0.75);
        x.lineTo(-s * 0.7, s * 0.75);
        x.closePath();
        x.lineWidth = 3;
        x.strokeStyle = 'rgba(6,8,8,.8)';
        x.stroke();
        x.fillStyle = c;
        x.fill();
        x.restore();
      };
    if (I.path?.length > 1) {
      way(I.path, '#a9f0e4');
      spot(I.path[I.path.length - 1], '#a9f0e4');
    }
    if (I.go) {
      const [f, t] = I.go;
      way([f, t], '#ff9a72', 4);
      spot(t, '#ff9a72');
      const a = this.at(...f),
        b = this.at(...t),
        an = Math.atan2(b.y - a.y, b.x - a.x);
      head(b.x, b.y, an, 9, '#ff9a72');
    }
    // yours: green as his life, and a whole line. What is theirs is red or amber, and broken
    x.globalAlpha = I.look ? 1 : 0.6; /* quiet until he is touched */
    for (const P of I.pals || []) {
      if (P.path.length > 1) {
        way(P.path, '#8fe0a8');
        spot(P.path[P.path.length - 1], '#8fe0a8');
      }
      if (P.at) {
        const a = this.at(...P.path[P.path.length - 1]),
          b = this.at(...P.at),
          ax = a.x,
          ay = a.y - a.s * 0.5,
          bx = b.x,
          by = b.y - b.s * 0.45,
          dx = bx - ax,
          dy = by - ay,
          L = Math.hypot(dx, dy) || 1,
          k = Math.max(0.25, 1 - (b.s * 0.3) / L),
          ex = ax + dx * k,
          ey = ay + dy * k,
          mx = (ax + ex) / 2,
          my = (ay + ey) / 2 - Math.min(26, L * 0.2);
        for (const [w, c] of [
          [6, 'rgba(12,6,0,.7)'],
          [2.6, '#8fe0a8']
        ]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.beginPath();
          x.moveTo(ax, ay);
          x.quadraticCurveTo(mx, my, ex, ey);
          x.stroke();
        }
        head(ex, ey, Math.atan2(ey - my, ex - mx), 8, '#8fe0a8');
      }
    }
    x.globalAlpha = 1;
    for (const [id, p] of I.pv || []) {
      const v = this.V.get(id);
      if (!v || p.y == null || (p.y === v.y && p.c === v.c) || p.dead) continue;
      const m = (v.s - 1) / 2,
        a = this.at(v.y + m, v.c + m),
        b = this.at(p.y + m, p.c + m),
        an = Math.atan2(b.y - a.y, b.x - a.x),
        c = v.ally ? '#a9f0e4' : '#ffd98a';
      for (const [w, q] of [
        [8, 'rgba(12,6,0,.75)'],
        [4, c]
      ]) {
        x.lineWidth = w;
        x.strokeStyle = q;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(b.x - Math.cos(an) * 8, b.y - Math.sin(an) * 8);
        x.stroke();
      }
      head(b.x, b.y, an, 10, c);
    }
  },
  // a few words by the square a finger is on
  pill(x, o) {
    const z = this.big_(),
      p = this.at(o.y, o.c),
      L = [],
      f = `600 ${Math.round(12.5 * z)}px ${FN}`;
    x.font = f;
    for (const s of [].concat(o.s)) {
      L.push('');
      for (const w of s.split(' ')) {
        const t = (L[L.length - 1] + ' ' + w).trim();
        if (L[L.length - 1] && x.measureText(t).width > Math.min(this.R.w * 0.78, 300 * z)) L.push(w);
        else L[L.length - 1] = t;
      }
    }
    const w = Math.max(...L.map((s, i) => x.measureText(s).width * (o.end && !i ? 1.22 : 1))) + 14 * z,
      lh = 16 * z,
      h = L.length * lh + 6 * z,
      low = p.y - p.s * 0.5 - h < this.R.y + 4;
    let X = clamp(p.x, this.R.x + w / 2 + 3, this.R.x + this.R.w - w / 2 - 3),
      Y = low ? p.y + p.s * 0.42 : p.y - p.s * 0.42 - h;
    if (o.end) {
      // what it comes to is said by your ghost, where it covers least of whoever has a sign, of you and of the ghost
      const m = this.hero && this.at(this.hero.Y, this.hero.X),
        rh = this.geo.yr(o.y + 1 + this.off) - this.geo.yr(o.y + this.off),
        near = { x0: p.x - p.s * 1.5, x1: p.x + p.s * 1.5, y0: p.y - rh * 1.6, y1: p.y + rh * 1.4 },
        B = [{ x0: p.x - p.s * 0.45, x1: p.x + p.s * 0.45, y0: p.y - p.s * 1.15, y1: p.y + p.s * 0.2 }, ...(m ? [{ x0: m.x - m.s * 0.4, x1: m.x + m.s * 0.4, y0: m.y - m.s * 1.1, y1: m.y + m.s * 0.3 }] : []), ...(this.sl?.hard || [])],
        N = [...this.V.values()].filter(v => !v.dead && !v.leave && !v.me && v.o?.p).map(v => ({ x0: v.o.p.x - v.o.S * 0.24, x1: v.o.p.x + v.o.S * 0.24, y0: v.o.y - v.o.S * 0.8, y1: v.o.y })),
        U = this.fgL || [];
      let least = 1e9;
      const up = near.y0 - h - 3,
        dn = near.y1 + 3,
        sd = 1.5 * p.s + w / 2 + 4;
      for (const [dx, y] of [[0, up], [0, dn], [sd, p.y - h / 2], [-sd, p.y - h / 2], [sd * 0.6, up], [-sd * 0.6, up], [sd * 0.6, dn], [-sd * 0.6, dn], [sd, up], [-sd, up], [sd, dn], [-sd, dn], [0, up - rh * 1.2], [0, dn + rh * 1.2], [0, p.y - p.s * 1.2 - h], [0, p.y + p.s * 0.34]]) {
        const a = clamp(p.x + dx, this.R.x + w / 2 + 3, this.R.x + this.R.w - w / 2 - 3),
          b = clamp(y, this.R.y - 2, this.R.y + this.R.h - h),
          lap = q => Math.max(0, Math.min(a + w / 2, q.x1) - Math.max(a - w / 2, q.x0)) * Math.max(0, Math.min(b + h, q.y1) - Math.max(b, q.y0));
        let c = Math.hypot(a - p.x, b + h / 2 - p.y) * 1.6 + lap(near) * 0.8;
        for (const q of B) c += lap(q);
        for (const q of U) c += lap(q) * 0.35;
        for (const q of N) c += lap(q) * 0.7;
        if (c < least) [least, X, Y] = [c, a, b];
      }
    }
    if (o.end) {
      /* a hair of light to the square it speaks of */ const q = [clamp(p.x, X - w / 2, X + w / 2), clamp(p.y, Y, Y + h)];
      x.strokeStyle = 'rgba(169,240,228,.8)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(...q);
      x.lineTo(p.x, p.y);
      x.stroke();
    }
    x.fillStyle = 'rgba(6,12,13,.93)';
    x.strokeStyle = o.bad ? '#e2674e' : 'rgba(143,211,203,.65)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.roundRect(X - w / 2, Y, w, h, 5);
    x.fill();
    x.stroke();
    x.fillStyle = o.bad ? '#ffc2b0' : '#dff5f0';
    L.forEach((s, i) => {
      /* what it comes to stands first, larger than the rest */ if (o.end) x.font = i ? f : `700 ${Math.round(14.5 * z)}px ${FG}`;
      x.fillText(s, X, Y + lh * (i + 0.78) + 2 * z);
    });
  },
  // ---------- without WebGL: flat pictures on the same board ----------
  flat(dt) {
    const c = this.x,
      d = this.d,
      G = this.geo,
      W = this.W,
      H = this.H,
      B = ART.get('bio/' + this.scene);
    this.g0 ??= Object.assign(document.createElement('canvas'));
    this.text(dt);
    const o = this.fl2 || (this.fl2 = document.createElement('canvas'));
    if (o.width !== this.ov.width || o.height !== this.ov.height) {
      o.width = this.ov.width;
      o.height = this.ov.height;
    }
    const x = o.getContext('2d');
    x.setTransform(d, 0, 0, d, 0, 0);
    x.fillStyle = '#0b1417';
    x.fillRect(0, 0, W, H);
    if (B) {
      const f = this.frame(B);
      x.drawImage(B, W / 2 - f.w / 2, f.y, f.w, f.h + f.st);
    }
    x.fillStyle = 'rgba(5,9,11,.45)';
    x.fillRect(0, G.top, W, H);
    for (let y = G.top; y < G.bot; y += 2) {
      const r = G.ry(y),
        r1 = G.ry(y + 2),
        w = COLS * G.cw * G.sr(r);
      if (this.mcv) x.drawImage(this.mcv, 0, r * PQ * MS, COLS * PQ * MS, Math.max(1, (r1 - r) * PQ * MS), G.mx - w / 2, y, w, 2.4);
    }
    x.strokeStyle = 'rgba(190,210,205,.16)';
    x.lineWidth = 1;
    x.beginPath();
    for (let c = 0; c <= COLS; c++) {
      x.moveTo(G.xr(c, 0), G.yr(0));
      x.lineTo(G.xr(c, ROWS), G.yr(ROWS));
    }
    for (let r = 0; r <= ROWS; r++) {
      x.moveTo(G.xr(0, r), G.yr(r));
      x.lineTo(G.xr(COLS, r), G.yr(r));
    }
    x.stroke();
    for (const p of this.hx || []) {
      const q = this.at(p.wy, p.c),
        im = ART.get('prop/hatch');
      if (im && p.wy >= this.top && p.wy < this.top + ROWS) x.drawImage(im, q.x - q.s / 2, q.y - q.s * 0.56, q.s, q.s * 0.94);
    }
    this.lamp(dt);
    for (const v of this.V.values())
      if (v.lit) {
        const p = this.foot(v),
          r = p.s * (v.boss ? 2 : 1.1),
          g = x.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(255,170,80,${0.5 * v.lit})`);
        g.addColorStop(1, 'rgba(255,150,60,0)');
        x.save();
        x.translate(p.x, p.y);
        x.scale(1, 0.7);
        x.fillStyle = g;
        x.fillRect(-r, -r, r * 2, r * 2);
        x.restore();
      }
    const L = [...this.V.values(), ...this.gp.filter(p => p.wy >= this.top && p.wy < this.top + ROWS)].sort((a, b) => (a.Y ?? a.wy) - (b.Y ?? b.wy));
    for (const v of L) {
      if (v.thing && v.wy != null) {
        this.thingFlat(x, v);
        continue;
      }
      const o = this.place(v),
        im = v.ty === 'keg' ? ART.get('prop/keg') : ART.get('mon/' + v.ty + (v.B.m > 0.5 ? '_a' : '')) || ART.get('mon/' + v.ty);
      if (!im) continue;
      x.save();
      if (!v.ally && !v.lit) x.filter = 'brightness(.62) saturate(.6)';
      x.globalAlpha = (1 - (v.fd || 0)) * (v.dead ? Math.max(0, 1 - v.dead) : v.in);
      x.translate(o.p.x, o.y);
      x.scale(this.face(v), 1);
      x.drawImage(im, -o.S / 2, -o.S * 0.94, o.S, o.S);
      x.restore();
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'destination-over';
    c.drawImage(o, 0, 0);
    c.restore();
  },
  draw(dt, rdt = dt) {
    this.rdt = rdt;
    this.shake *= Math.pow(0.004, dt);
    if (this.shake < 0.3) this.shake = 0;
    this.flash *= Math.pow(0.0004, rdt);
    this.hurt *= Math.pow(0.05, dt);
    this.ca *= Math.pow(0.01, dt);
    this.zm *= Math.pow(0.25, dt);
    this.move(dt);
    if (this.g && !this.lost) this.deep(dt);
    else this.flat(dt);
  }
});
const IC10_ = { burn: 1, poison: 1, bleed: 1 }; // drawn as themselves on you: what is on you has an answer, so it has to be seen
const CRN = { burn: 1, poison: 1, bleed: 1, might: 1, chill: 1, shock: 1 };
// ---------- 11.0: the signatures on the ground. Told by c.js in I.sig (studio/ui/work/sig.js): graves [{ y, c, t (what he would keep), hot }], arc [[y, c]], free [[y, c]], pass [{ a, b }]; sgs = { store, more } for the rods ----------
{
  const P0 = Field.prototype,
    { paint, run, lines, planFx } = P0,
    BOLT = new Path2D('M34 4L14 36h14l-6 24 28-36H34l8-20z'),
    STONE = new Path2D('M13 60V23a19 19 0 0 1 38 0v37zM29 17h6v8h8v6h-8v15h-6V31h-8v-6h8z'),
    FLAME = new Path2D('M30 60C16 60 8 51 8 39 8 22 26 18 24 2c17 10 32 25 32 39 0 12-10 19-26 19zM31 54c7 0 11-4 11-9 0-6-5-9-6-15-7 4-14 9-14 16 0 5 4 8 9 8z');
  Object.assign(P0, {
    paint(I = {}) {
      paint.call(this, I);
      const g = I.sig;
      if (!g || !this.mcv) return;
      const x = this.mcv.getContext('2d'),
        Q = PQ,
        L = this.left || 0,
        T = this.top,
        on = (y, c) => y >= T && y < T + ROWS && c >= L && c < L + COLS,
        put = (y, c, p, s, dx, dy, f, st) => {
          x.save();
          x.translate((c - L + dx) * Q - s / 2, (y - T + dy) * Q - s / 2);
          x.scale(s / 64, s / 64);
          x.lineWidth = 9;
          x.strokeStyle = st || 'rgba(4,8,10,.85)';
          x.stroke(p);
          x.fillStyle = f;
          x.fill(p, 'evenodd');
          x.restore();
        };
      for (const p of g.graves || [])
        if (on(p.y, p.c)) {
          if (p.t) {
            const G = x.createRadialGradient((p.c - L + 0.5) * Q, (p.y - T + 0.55) * Q, 4, (p.c - L + 0.5) * Q, (p.y - T + 0.55) * Q, Q * 0.52);
            G.addColorStop(0, `rgba(255,190,96,${p.hot ? 0.62 : 0.42})`);
            G.addColorStop(1, 'rgba(255,170,80,0)');
            x.fillStyle = G;
            x.fillRect((p.c - L) * Q, (p.y - T) * Q, Q, Q);
          }
          put(p.y, p.c, STONE, p.t ? 54 : 34, 0.5, 0.52, p.t ? '#ffd58c' : 'rgba(150,158,152,.75)');
        }
      if (g.arc?.length) {
        const C = g.arc.filter(p => on(...p));
        x.fillStyle = 'rgba(255,226,92,.22)';
        for (const [y, c] of C) x.fillRect((c - L) * Q + 5, (y - T) * Q + 5, Q - 10, Q - 10);
        x.strokeStyle = 'rgba(255,232,120,.9)';
        x.lineWidth = 4;
        x.setLineDash([14, 9]);
        for (const [y, c] of C) x.strokeRect((c - L) * Q + 7, (y - T) * Q + 7, Q - 14, Q - 14);
        x.setLineDash([]);
        for (const [y, c] of C) put(y, c, BOLT, 40, 0.24, 0.27, '#ffe85c');
      }
      for (const [y, c] of g.free || [])
        if (on(y, c)) {
          x.font = `700 32px ${FG}`;
          x.lineWidth = 8;
          x.strokeStyle = 'rgba(2,16,18,.9)';
          x.fillStyle = '#0d4a4c';
          x.beginPath();
          x.arc((c - L + 0.17) * Q, (y - T + 0.24) * Q, 17, 0, 7);
          x.stroke();
          x.fill();
          x.fillStyle = '#eafffa';
          x.fillText('0', (c - L + 0.17) * Q, (y - T + 0.24) * Q + 2);
        }
      this.mch = 1;
    },
    // whom the fire of somebody who falls goes to
    lines(x) {
      lines.call(this, x);
      for (const l of this.I.sig?.pass || []) {
        const a = this.V.get(l.a),
          b = this.V.get(l.b);
        if (!a || !b) continue;
        const p = this.foot(a),
          q = this.foot(b),
          x0 = p.x,
          y0 = p.y - p.s * 0.5,
          x1 = q.x,
          y1 = q.y - q.s * 0.45,
          mx = (x0 + x1) / 2,
          my = Math.min(y0, y1) - p.s * 0.45,
          at = k => [(1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * mx + k * k * x1, (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * my + k * k * y1];
        x.lineCap = 'round';
        for (const [w, c] of [
          [8, 'rgba(20,6,0,.75)'],
          [4, '#ff8b3d']
        ]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.beginPath();
          x.moveTo(x0, y0);
          x.quadraticCurveTo(mx, my, x1, y1);
          x.stroke();
        }
        const k = this.cm ? 0.55 : (this.t * 0.8) % 1,
          [fx, fy] = at(k),
          s = p.s * 0.36;
        for (const [X, Y, z] of [
          [fx, fy, s],
          [x1, y1, s * 0.8]
        ]) {
          x.save();
          x.translate(X - z / 2, Y - z * 0.6);
          x.scale(z / 64, z / 64);
          x.lineWidth = 10;
          x.strokeStyle = 'rgba(20,6,0,.85)';
          x.stroke(FLAME);
          x.fillStyle = '#ffc266';
          x.fill(FLAME, 'evenodd');
          x.restore();
        }
      }
    },
    // rods glow with what they store, and breathe with what End turn would add
    planFx(dt) {
      planFx.call(this, dt);
      const s = this.sgs;
      if (!s || !(s.store || s.more)) return;
      const X = this.FX,
        k = s.store + s.more * (0.3 + 0.3 * Math.sin(this.t * 4));
      for (const v of this.V.values()) {
        if (v.ty !== 'c_rod' || v.dead || v.in < 0.5) continue;
        const p = this.foot(v),
          y = p.y - p.S * 0.62;
        X.light(p.x, p.y - p.s * 0.3, p.s * (1 + 0.35 * k), [1, 0.86, 0.36], 0.35 * k);
        X.spr(LG, A.GLOW, p.x, y, p.s * (0.5 + 0.22 * k), p.s * (0.5 + 0.22 * k), 0, [1, 0.88, 0.42], 0.55 * k, 1);
        X.ring(LG, p.x, p.y, p.s * 0.36, [1, 0.85, 0.35], 0.4 * k, 0.85, 0.08, 0.3, 0.6);
        if (!this.cm && s.store && Math.random() < 0.05 * s.store) {
          const a = Math.random() * TAU;
          X.bolt(LF, p.x, y, p.x + Math.cos(a) * p.s * 0.4, p.y + Math.sin(a) * p.s * 0.2, 2.2, LC.light, 0.9, Math.random());
        }
      }
    },
    run(e) {
      const X = this.FX,
        U = this.geo.cw,
        me = this.hero,
        g = this.g,
        more = w => (this.wait += (this.cm ? w * 0.6 : w) * this.pc);
      switch (e.t) {
        case 'mark':
          if (me) this.tell(me, '+1 breath', '#a9f0e4', 18);
          sfx('cast_rite', { v: 0.5, rate: 1.5 });
          more(120);
          break;
        case 'paid':
          if (me) this.tell(me, 'mark paid', '#e9e6da', 16, '', 26);
          sfx('a_chime', { v: 0.6, rate: 1.3 });
          more(60);
          break;
        case 'due':
          if (me) {
            const b = Math.min(me.g, e.d);
            me.g -= b;
            me.hp = Math.max(0, me.hp - e.d + b);
            me.hit = 1;
            me.hc = LC.blood;
            this.hurt = Math.max(this.hurt, 0.5);
            this.tell(me, '-' + (e.d - b), 'ouch', 26, 'the slate');
            sfx('ouch', { big: 0 });
            more(260);
          }
          break;
        case 'hide':
          sfx('card');
          sfx('step', { v: 0.6 });
          more(60);
          break;
        case 'store':
          for (const v of this.V.values())
            if (v.ty === 'c_rod' && !v.dead) {
              const p = this.foot(v);
              if (g) {
                X.strike(p.x + rnd(-8, 8), p.y - p.S * 1.5, p.x, p.y - p.S * 0.6, LC.light, 4, 0);
                X.lum(p.x, p.y - p.s * 0.4, p.s * 2, [1, 0.86, 0.36], 1.1, 0.5);
              }
            }
          this.sgs = { store: e.n, more: 0 };
          sfx('charge', { v: 0.6, rate: 1.3 });
          more(150);
          break;
        case 'arc': {
          const R = [...this.V.values()].filter(v => v.ty === 'c_rod' && !v.dead).map(v => this.foot(v)),
            C = e.cells.map(p => this.at(...p)),
            row = e.cells.every((p, i) => !i || Math.abs(p[0] - e.cells[i - 1][0]) + Math.abs(p[1] - e.cells[i - 1][1]) < 2);
          if (g && R.length) {
            const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y),
              top = p => [p.x, p.y - (p.S || 0) * 0.6];
            if (row && R.length > 1) {
              const a = R.sort((p, q) => far(p, C[0]) - far(q, C[0]))[0],
                L = [top(a), ...C.map(p => [p.x, p.y - p.s * 0.2]), top(R[1])];
              for (let n = 0; n < 2; n++) for (let i = 1; i < L.length; i++) X.strike(...L[i - 1], ...L[i], LC.light, n ? 3 : 7, i * 0.02 + n * 0.07);
            } else
              C.forEach((p, i) => {
                const a = R.slice().sort((r, q) => far(r, p) - far(q, p))[0];
                X.strike(...top(a), p.x, p.y, LC.light, 5, i * 0.015);
              });
            for (const p of C) {
              X.lum(p.x, p.y, p.s * 1.6, [1, 0.9, 0.5], 1.2, 0.35);
              X.sparks(p.x, p.y - p.s * 0.1, 4, 200, LC.light);
            }
          }
          this.sgs = { store: Math.max(0, (this.sgs?.store || 1) - 1), more: 0 };
          sfx('hit_light');
          sfx('a_thunder', { v: 1.1, rate: 1.4 });
          this.kick(9);
          more(230);
          break;
        }
        case 'pass': {
          const a = this.V.get(e.a),
            b = this.V.get(e.b);
          if (a && b) {
            const p = this.foot(a),
              q = this.foot(b),
              x0 = p.x,
              y0 = p.y - p.s * 0.4,
              x1 = q.x,
              y1 = q.y - q.s * 0.45,
              up = Math.max(p.s * 0.7, Math.hypot(x1 - x0, y1 - y0) * 0.45);
            if (g && !this.cm) {
              let last = 0;
              X.ev(0.34, k => {
                const X_ = x0 + (x1 - x0) * k,
                  Y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * up;
                X.light(X_, Y, U * 2, LC.fire, 1.1);
                X.spr(LG, A.GLOW, X_, Y, U * 1.1, U * 1.1, 0, [1, 0.5, 0.14], 1.7, 1);
                X.spr(LG, A.GLOW, X_, Y, U * 0.3, U * 0.34, 0, [1, 0.92, 0.6], 2.2, 1);
                if (k - last > 0.05) {
                  last = k;
                  X.embers(X_, Y, 8, 80, LC.fire, 1.5);
                }
              });
              X.after(0.32, () => {
                X.embers(x1, y1, 16, 200, LC.fire);
                X.lum(x1, y1, U * 2.2, LC.fire, 1.2, 0.4);
              });
            }
            sfx('burn', { v: 1.2, rate: 0.85 });
            more(this.cm ? 60 : 320);
          }
          break;
        }
        case 'rush': {
          const h = this.meAt();
          this.big('Three in one turn', '#ffd98a', '1 breath and a card', 1);
          sfx('a_chime', { v: 1.6, rate: 0.8 });
          sfx('level', { v: 0.55 });
          this.kick(7);
          if (!this.cm && this.speed < 3 && this.rush === 1) this.slow = Math.max(this.slow, 0.35);
          if (g) {
            for (let i = 0; i < 3; i++)
              X.after(i * 0.09, () => X.ev(0.75, q => X.ring(LG, h.x, h.y, U * (0.4 + eo(q) * (2.2 + i)), i === 1 ? [0.55, 1, 0.92] : [1, 0.76, 0.36], (1 - q) * 1.2, 0.86, 0.06, 0.4, 0.5)));
            X.lum(h.x, h.y - U * 0.4, U * 4.5, [1, 0.78, 0.42], 1.4, 0.7);
            X.motes(h.x, h.y - U * 0.3, 26, U * 3, [1, 0.8, 0.42], { s: 1.4 });
          }
          more(380);
          break;
        }
      }
      return run.call(this, e);
    }
  });
}
