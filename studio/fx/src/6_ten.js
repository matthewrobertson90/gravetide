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
    help: 'M28 2h8v6c10 4 14 12 14 24v18H14V32c0-12 4-20 14-24zM12 54h40v8H12z',
    call: 'M8 24h12L44 8v48L20 40H8zM50 20c8 6 8 18 0 24z',
    shell: 'M32 3l25 8v18c0 16-10 26-25 32C17 55 7 45 7 29V11z',
    ice: 'M32 2l9 26-3 34h-12l-3-34zM14 26l6 12-2 24H8L6 40zM50 26l8 14-2 22H46l-2-24z',
    pull: 'M58 8v22c0 14-10 24-24 24-8 0-14-3-19-8l-9 8V30h24l-9 8c3 3 8 5 13 5 8 0 13-6 13-13V8z',
    mend: 'M26 6h12v20h20v12H38v20H26V38H6V26h20z',
    skull: IC.skull,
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
    this.wait = 0;
    this.B = null;
    this.hurt = this.flash = this.shake = this.slow = this.stopT = 0;
    this.t0 = this.t;
    this.act = null;
    this.rush = this.pc = 1;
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
    this.fire0 = '';
    this.L0 = [];
    this.laid(v.things);
    this.ground(this.L0, -2, Math.min(WR - 4, v.h + 2), 1);
    for (const t of v.things) if (t.open) for (const p of this.gp) if (p.wy === t.y && p.c === t.c) p.open = 1;
    for (const u of v.units) this.unit(u, 1);
    this.lights(v.fire);
    const two = k => ['mon/' + k, 'mon/' + k + '_a'],
      gk = this.floorKey(),
      first = [`bio/${this.scene}`, gk, ...v.units.flatMap(u => two(u.ty)), ...[1, 2, 3].map(n => `prop/${v.bio}_rock${n}`), 'prop/chest', 'prop/chest_open'],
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
      for (let c = 0; c < this.wd; c++) if (v.g[y][c] === DEEP || (v.g[y][c] && !S.has(y * this.wd + c))) this.L0.push([y, c, v.g[y][c] === ROCK ? 'rock' : 'deep']);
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
    if (this.g && !this.g.T.has(k)) this.pre = [k, k + '_a', ...this.pre.filter(q => q !== k && q !== k + '_a')];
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
    let cw = Math.min((R.w - 8) / COLS, 150),
      hd = cw * 0.74,
      hh = R.h - hd - 8;
    const most = cw * ROWS * 0.9;
    if (hh > most) hh = most;
    else if (hh < cw * ROWS * 0.62) {
      cw = (R.h - 8) / (ROWS * 0.62 + 0.74);
      hd = cw * 0.74;
      hh = cw * ROWS * 0.62;
    }
    const spare = R.h - hd - 8 - hh,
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
    } else p.S = p.s * BIG(v) * SMALL * (v.r ? 1.1 : 1);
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
    if (r > -0.05 && (L.some(v => on(v, y, x)) || this.I.lit?.has(y * this.wd + x))) return [y, x];
    let b = null;
    for (const v of L) {
      if ((v.me || v.ally) && r > -0.05) continue;
      /* your own hat never hides a square */ const o = this.place(v);
      if (Math.abs(px - o.p.x) < o.S * 0.26 && py < o.y + 4 && py > o.y - o.S * (LOW[v.ty] ? 0.6 : 0.86) && (!b || v.Y > b.Y)) b = v;
    }
    return b ? [b.y, b.c] : r > -0.25 ? [y, x] : null;
  },
  // ---------- playing it out ----------
  send(L) {
    this.q.push(...L);
  },
  busy() {
    return this.q.length > 0 || this.wait > 0;
  },
  hurry() {
    this.rush = 9;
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
      Object.assign(v, { hp, max, g, y, c, f, slp, r, st: { ...u.st }, chg: u.chg, pose: u.pose, drown: 0 });
      v.w = v.h = v.s = u.s;
    }
    for (const v of this.V.values()) if (!seen.has(v.id) && !v.dead && !v.leave) this.V.delete(v.id);
    if (w.top !== this.top) this.top = w.top;
    if (w.left != null) this.left = w.left;
    this.lights(w.fire);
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
      if (e.t === 'move') eta += 80;
      else if (e.t === 'blow') {
        const v = this.V.get(e.id);
        if (!v || e.pre || v.dead) continue;
        const t = v.B.R.d.t,
          lead = t[0] + t[1] * 0.8;
        if (eta <= lead * 1000) {
          e.pre = 1;
          this.wind(v, KB[e.k] || {}, lead - eta / 1000);
        }
      } else if (/^(hit|spawn|die)$/.test(e.t)) return;
    }
  },
  // begin a blow that was not seen coming; returns how long until it lands
  swing(v, e, o) {
    if (e.pre) return 0;
    const t = v.B.R.d.t,
      l = t[0] + t[1] * 0.8;
    this.wind(v, o, l * 0.35);
    return this.cm ? 0 : Math.min(0.26, l * 0.5);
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
  // whoever stands straight in front of somebody goes thin, so that both can be read. A figure never leaves its square for it
  apart() {
    const k = Math.min(1, this.rdt * 8),
      L = [...this.V.values()].filter(v => !v.dead && !v.leave),
      hot = this.I.look;
    const over = (o, y, c, w, h, tall) => L.some(t => t !== o && t.y + t.h - 1 < y && t.y + t.h - 1 >= y - tall && t.c < c + w && t.c + t.w > c);
    for (const v of L) {
      const n = v.id !== hot && v.id !== this.act && over(v, v.y, v.c, v.w, v.h, v.boss ? 2 : 1) ? (v.me ? 0.3 : v.boss ? 0.42 : 0.46) : 0;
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
  heft(v, d) {
    const k = clamp(d / Math.max(1, v.max), 0, 1);
    this.shake = Math.max(this.shake, 1.5 + 8 * k * (v.boss ? 2.5 : 1));
    if (k > 0.12 && this.stopCd < 0 && !this.cm && this.speed < 3 && this.rush === 1) {
      this.stopT = 0.02 + 0.05 * Math.min(1, k);
      this.stopCd = 0.13;
    }
    return k;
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
            ty: e.ty,
            dir: e.dir
          };
        m?.B.strike(e.swing ? '' : 'cast');
        sfx('cast_' + (e.ty || 'phys'));
        if (!g) break;
        if (e.swing && m) {
          const p = this.at(e.y, e.c),
            a = Math.atan2((p.y - h.y) * 1.5, p.x - h.x);
          X.slash(h.x, h.y - U * 0.3, U * 1.15, a - 1.1, 2.2, 0.3, c, 0.42, { fy: 0.7 });
          X.light(p.x, p.y, U * 2, c, 0.8);
          if (e.area !== 'one') X.cast(look);
          w = 110;
        } else if (LOOKS[e.look]) {
          X.cast(look);
          (e.ids || []).forEach((i, n) => {
            const t = V.get(i);
            if (!t) return;
            const o = { id: e.look, to: [t.Y, t.X], ty: e.ty };
            X.after(n * 0.06, () => (LOOKS[e.look] === 'arc' ? X.arc(o) : X.proj(o)));
          });
          w = 150;
        } else {
          X.cast(look);
          w = 170;
        }
        break;
      }
      case 'hit':
        if (v) {
          const l = Math.max(0, e.d - e.g),
            by = V.get(e.by);
          v.hp = Math.max(0, v.hp - l);
          v.g = Math.max(0, v.g - e.g);
          v.hit = 1;
          v.hc = LC[e.ty] || LC.white;
          v.last = e.ty;
          this.act = v.me ? e.by : this.act;
          if (v.me) this.hurtMe(e, l, by);
          else {
            const k = this.heft(v, l);
            this.knock(v, { ty: e.ty, crit: e.back });
            if (g) X.hit(v, { ty: e.ty, crit: e.back, d: e.d });
            const z = Math.round(17 + 15 * Math.min(1, k * (v.boss ? 3 : 1)));
            if (l || !e.g)
              this.tell(
                v,
                String(l),
                e.back ? 'crit' : v.ally ? 'ouch' : Glyph.st[e.ty] ? e.ty : 'phys',
                z + (e.back ? 5 : 0),
                e.back ? 'from behind' : e.shell ? 'shell' : ''
              );
            if (e.g) this.tell(v, l ? e.g + ' blocked' : 'blocked', KC.guard, 14, '', l ? 20 : 0);
            sfx(e.back ? 'crit' : 'hit', { ty: e.ty, ...pan });
            w = v.ally ? 160 : 55;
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
          v.hc = e.k === 'burn' ? LC.fire : e.k === 'poison' ? LC.dot : LC.blood;
          if (g) X.hit(v, { ty: 'dot', d: e.d });
          this.tell(
            v,
            (v.me ? '-' : '') + l,
            KC[e.k] || (v.me ? 'ouch' : 'phys'),
            v.me ? 22 : 17,
            WN[e.k] || (e.k === 'spike' ? 'spikes' : e.k === 'deep' ? 'deep water' : e.k === 'pay' ? 'paid' : '')
          );
          if (v.me) this.hurt = Math.max(this.hurt, 0.4);
          sfx(/burn|poison|bleed/.test(e.k) ? e.k : 'hit', { ty: 'phys', ...pan });
          w = v.me ? 200 : 90;
        }
        break;
      case 'die':
        if (v && !v.dead) {
          v.hp = 0;
          v.dead = 0.001;
          this.fell2(v, e);
          if (g) X.die(v, e);
          if (v.boss) {
            this.shake = 22;
            this.flash = 0.25;
            if (!this.cm) this.slow = 0.8;
            sfx('bossdie');
            w = this.cm ? 500 : 1300;
          } else if (v.me) {
            sfx('portal');
            this.flash = 0.5;
            this.fc = [0.7, 0.08, 0.08];
            w = 900;
          } else {
            sfx('die', { r: v.r, ...pan });
            if (v.ally && !v.thing) this.tell(v, 'falls', '#ff9a82', 18);
            if (!this.cm && this.speed < 3 && this.rush === 1) this.stopT = Math.max(this.stopT, 0.06);
            w = v.ally ? 260 : 60;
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
            this.big('They run', '#ffe2a0', 'Half are down. The rest are no match', 1);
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
          w = 200;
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
          w = 35;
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
          this.tell(v, '+' + e.n, KC.guard, v.me ? 21 : 15);
          sfx('ward', { v: 0.9, ...pan });
          if (g) {
            const p = this.foot(v);
            X.ev(0.4, q => X.ring(LG, p.x, p.y + p.s * 0.06, p.s * (0.75 - eo(q) * 0.29), [1, 0.7, 0.34], 1 - q * 0.4, 0.85, 0.1, 0.4, 0.5));
          }
          w = v.me ? 130 : 50;
        }
        break;
      case 'drop':
        if (v) {
          const lost = v.g - e.n;
          v.g = e.n;
          if (lost > 0) {
            this.shatter(v.y0 ?? v.y, v.c0 ?? v.c);
            if (v.me) this.tell(v, `-${lost} Guard`, KC.guard, 16);
            w = v.me ? 110 : 30;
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
          w = v.me ? (this.q[0]?.t === 'scroll' ? 90 : 95) : e.how === 'follow' || e.how === 'swap' ? 10 : 62;
        }
        break;
      case 'bump':
        if (v) {
          const gg = Math.min(v.g, e.d);
          v.g -= gg;
          v.hp = Math.max(0, v.hp - e.d + gg);
          v.hit = 1;
          v.hc = LC.white;
          const p = this.at(e.y, e.c);
          this.tell(v, String(e.d - gg), 'phys', 22, 'crash');
          v.B.hit(e.c > v.c ? 1 : e.c < v.c ? -1 : 0.3, -1, 1.4, this.face(v));
          if (g) {
            X.flash(p.x, p.y - U * 0.4, U * 0.7, LC.gold, 1, 0.14, A.STAR);
            X.sparks(p.x, p.y - U * 0.3, 10, 280, LC.phys);
            X.chunks(p.x, p.y - U * 0.2, 5, 200, [4, 7], U * 0.16);
          }
          sfx('slam', { v: 0.9 });
          this.kick(9);
          if (!this.cm) this.stopT = 0.05;
          w = 150;
        }
        break;
      case 'stuck':
        if (v) this.tell(v, 'too heavy', '#c9c0aa', 14);
        break;
      case 'turnto':
        if (v && e.f) v.f = e.f;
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
        w = 220;
        break;
      case 'boom': {
        const p = this.at(e.y, e.c);
        if (g) X.boom(p.x, p.y, p.s * (e.r * 1.1 + 0.55), LC[e.ty] ? e.ty : 'fire', 1);
        sfx('boom', { ty: e.ty, x: p.x / this.W });
        this.kick(8);
        w = 120;
        break;
      }
      case 'fire':
        if (e.on) {
          sfx('burn', { v: 1.1 });
          const o = {};
          for (const k of this.fire0.split(',')) if (k) o[k] = 1;
          for (const [y, c] of e.L) if (this.C.g[y]?.[c] === 0) o[y * this.wd + c] = 1;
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
          w = 110;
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
          v.B.strike(e.t === 'mswing' ? '' : v.B.R.d.way === 'shoot' ? '' : 'cast');
          if (t && g) {
            const a = this.head(v),
              b = this.foot(t);
            if (e.t === 'mshot') {
              X.after(0.05, () => (X.bolted ? X.bolted(a.x, a.y - a.S * 0.45, b.x, b.y - b.S * 0.4, 'phys', 0.14, 0.8) : 0));
            } else {
              const an = Math.atan2((b.y - a.y) * 1.5, b.x - a.x);
              X.slash(a.x, a.y - U * 0.3, U, an - 1, 2, 0.26, LC.phys, 0.36, { fy: 0.7 });
            }
          }
          sfx(e.t === 'mshot' ? 'shot' : 'cast_phys', { v: 0.8, ...pan });
          w = 170;
        }
        break;
      case 'theirs':
        this.act = null;
        this.pc = Math.min(1, 4.6 / Math.max(1, this.foes().length));
        w = 90;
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
          if (lag > 0.02 && g) X.after(lag * XR, go);
          else go();
          w = lag * 1000 + (o.rng ? 130 : 30);
        }
        break;
      case 'miss':
      case 'short':
        if (v) {
          if (e.t === 'miss') {
            this.tell(v, 'hits nobody', '#b3ad9c', 14);
            sfx('miss', { v: 0.6 });
            w = 70;
          } else w = 30; /* the grey figure over him said so already */
        }
        break;
      case 'frozen':
        if (v) {
          this.tell(v, 'frozen', KC.chill, 16);
          if (g) X.shards(this.head(v).x, this.head(v).y - U * 0.3, 7, 200);
          sfx('freeze', { v: 0.7 });
          w = 150;
        }
        break;
      case 'wind':
        if (v) {
          this.glint(v);
          sfx('charge', { v: 0.5, ...pan });
          w = 90;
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
          w = 200;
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
          w = 110;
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
      case 'loot':
        if (e.chest) this.lid({ wy: e.y, c: e.c });
        {
          const p = this.at(e.y, e.c),
            n = this.pop(p.x, p.y - U * 0.5, e.s || 'salt', e.col || '#f3c677', 17);
          n.vx = 0;
          n.d = 1.6;
          if (g) {
            X.sparks(p.x, p.y - U * 0.3, 10, 260, LC.gold);
            X.lum(p.x, p.y - U * 0.3, U * 1.6, LC.gold, 1, 0.6);
          }
          sfx(e.fine ? 'drop2' : 'drop1', { x: p.x / this.W });
        }
        w = 90;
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
    if (e.g) {
      h.gf = 1;
      this.tell(h, l ? e.g + ' blocked' : 'blocked ' + e.g, KC.guard, 17, '', l ? 26 : 0);
      sfx('block');
      if (this.g) {
        X.ev(0.3, q => X.ring(LG, p.x, p.y + p.s * 0.06, p.s * (0.46 + q * 0.25), [1, 0.72, 0.36], 1.4 * (1 - q), 0.85, 0.1, 0.4, 0.5));
        X.sparks(p.x, p.y - U * 0.3, 8, 260, LC.gold);
      }
      if (!h.g) this.shatter(h.y, h.c);
    }
    if (l || !e.g) {
      this.kick(3 + 15 * Math.min(1, k * 2.6));
      this.hurt = Math.max(this.hurt, Math.min(1, 0.16 + k * 2.6));
      h.hit = 1;
      h.hc = LC.blood;
      h.B.hit(a ? clamp((p.x - a.x) / U, -1, 1) || 0.3 : 0.3, 1, 0.5 + k * 1.6, this.face(h));
      const n = this.tell(h, '-' + l, 'ouch', Math.round(24 + 22 * Math.min(1, k * 2)), by?.n || '');
      n.d = 1.3;
      if (this.g) X.sparks(p.x, p.y - U * 0.5, 6 + 26 * k, 200 + 300 * k, LC.blood);
      if (!this.cm && this.speed < 3 && this.rush === 1) this.stopT = Math.max(this.stopT, 0.03 + 0.07 * Math.min(1, k * 2));
      sfx('ouch', { big: k > 0.2 });
    }
    this.wait += (l ? 190 : 130) * this.pc;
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
        goal: o(I.goal),
        wake: s(I.wake),
        aim: s(I.aim),
        two: s(I.two),
        path: s(I.path),
        way: s(I.way),
        me: I.me && [I.me[0], I.me[1] - a]
      };
    }
    const cv = this.mcv || (this.mcv = Object.assign(document.createElement('canvas'), { width: COLS * PQ, height: ROWS * PQ })),
      x = cv.getContext('2d'),
      T = this.top,
      Q = PQ,
      k = (y, c) => y * COLS + c,
      on = y => y >= T && y < T + ROWS;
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
      P = L => L.map(p => [p.y, p.c]);
    const txt = (s, X, Y, z, col) => {
      x.font = `700 ${z}px ${FG}`;
      x.lineWidth = z * 0.22;
      x.strokeStyle = 'rgba(10,3,2,.85)';
      x.strokeText(s, X, Y);
      x.fillStyle = col;
      x.fillText(s, X, Y);
    };
    if (I.wake?.length) {
      fill(I.wake, 'rgba(243,181,97,.10)');
      edge(I.wake, 'rgba(243,181,97,.75)', 4, [12, 12]);
    }
    // what the place asks for: squares to stand on or to keep, in bronze. way: where somebody means to go
    if (I.goal?.length) {
      const L = P(I.goal);
      fill(L, 'rgba(224,169,90,.20)', 6);
      for (const [y, c] of L)
        if (on(y)) {
          x.strokeStyle = '#e0a95a';
          x.lineWidth = 6;
          x.strokeRect(c * Q + 9, (y - T) * Q + 9, Q - 18, Q - 18);
        }
    }
    if (I.way?.length > 1) {
      x.fillStyle = 'rgba(255,214,140,.9)';
      for (let i = 1; i < I.way.length; i++) {
        const [a, b] = I.way[i - 1],
          [y, c] = I.way[i],
          X = ((b + c) / 2 + 0.5) * Q,
          Y = ((a + y) / 2 - T + 0.5) * Q,
          dy = y - a,
          dc = c - b;
        x.beginPath();
        x.moveTo(X + dc * 13, Y + dy * 13);
        x.lineTo(X - dc * 8 + dy * 12, Y - dy * 8 + dc * 12);
        x.lineTo(X - dc * 8 - dy * 12, Y - dy * 8 - dc * 12);
        x.fill();
      }
    }
    const M = I.me;
    if (M && on(M[0])) edge([M], 'rgba(255,214,140,.85)', 5);
    const R = (I.red || []).filter(p => on(p.y)),
      now = R.filter(p => p.d || !p.soon),
      soon = R.filter(p => !p.d && p.soon);
    if (soon.length) {
      x.save();
      x.beginPath();
      for (const p of soon) x.rect(p.c * Q, (p.y - T) * Q, Q, Q);
      x.clip();
      x.fillStyle = 'rgba(120,52,14,.20)';
      x.fill();
      x.strokeStyle = 'rgba(232,120,52,.36)';
      x.lineWidth = 9;
      for (let i = -ROWS * Q; i < COLS * Q; i += 32) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i + ROWS * Q, ROWS * Q);
        x.stroke();
      }
      x.restore();
      edge(P(soon), 'rgba(240,140,70,.85)', 4);
    }
    if (now.length) {
      fill(P(now), 'rgba(190,38,22,.46)');
      edge(P(now), '#ff5a3e', 6);
    }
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
          x.moveTo(X + Q / 2 - 17, Y + 26 + o);
          x.lineTo(X + Q / 2, Y + 40 + o);
          x.lineTo(X + Q / 2 + 17, Y + 26 + o);
          x.lineWidth = 6;
          x.stroke();
        }
        x.globalAlpha = 1;
      }
    for (const p of I.walk || [])
      if (on(p.y)) {
        const X = (p.c + 0.5) * Q,
          Y = (p.y - T + 0.5) * Q;
        x.fillStyle = 'rgba(4,16,16,.6)';
        x.beginPath();
        x.arc(X, Y, p.cost ? 9 : 13, 0, 7);
        x.fill();
        x.fillStyle = p.cost ? 'rgba(143,211,203,.55)' : '#a9f0e4';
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
    for (const [y, c] of I.two || [])
      if (on(y)) {
        const X = (c + 0.8) * Q,
          Y = (y - T + 0.26) * Q;
        x.fillStyle = 'rgba(16,10,2,.8)';
        x.beginPath();
        x.arc(X, Y, 20, 0, 7);
        x.fill();
        x.strokeStyle = '#f3b561';
        x.lineWidth = 3.5;
        x.stroke();
        txt('\u00d72', X, Y + 2, 24, '#ffd98a');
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
    // each red place says its figure once
    for (const p of R)
      if (p.n) {
        const X = p.c * Q + (p.n === 1 ? Q / 2 : Q - 27),
          Y = (p.y - T) * Q + (p.n === 1 ? Q / 2 : Q - 22);
        if (p.d) txt(String(p.d), X, Y, p.n === 1 ? 46 : 36, '#fff1e6');
        else {
          txt(String(p.soon), X - 8, Y, p.n === 1 ? 38 : 30, '#f0b48a');
          x.fillStyle = '#f0a05a';
          const bx = X + (p.n === 1 ? 32 : 20),
            by = Y - 17;
          x.beginPath();
          x.arc(bx, by, 14, 0, 7);
          x.fill();
          x.font = `700 21px ${FG}`;
          x.fillStyle = '#241003';
          x.fillText('2', bx, by + 1.5);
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
      this.mkA = Math.min(this.mkA ?? 0, 0.35);
    }
    this.mkA = Math.min(1, (this.mkA ?? 0) + this.rdt * 7);
    const u = G.use(G.P.grid, [G.fx.noise, G.li.t, G.sheets[0], G.sheets[1], this.mtx]),
      V = G.view,
      W = ((this.top % WR) + WR) % WR;
    gl.uniform4f(u.uV, 1 / G.W, 1 / G.H, V.z, 0);
    gl.uniform4f(u.uW, 0, 0, V.x * (1 - V.z) + V.sx, V.y * (1 - V.z) + V.sy);
    gl.uniform1f(u.uOf, this.top - this.cy);
    gl.uniform3f(u.uX, this.left - this.cx, this.left, this.wd);
    gl.uniform1f(u.uOy, W);
    gl.uniform1f(u.uSea, 999);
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
      const A0 = v.fa,
        n = 11,
        wd = v.slk > 0.5 ? 0.5 : 1,
        c = v.slk > 0.5 ? [1.1, 1.5, 1.6] : this.I.look === v.id ? [5, 3.4, 1.6] : [4.6, 1.5, 0.8];
      for (let i = 0; i < n; i++) {
        const a = A0 + (i / (n - 1) - 0.5) * 3.3;
        q[i * 2] = p.x + Math.cos(a) * R;
        q[i * 2 + 1] = y + Math.sin(a) * R * fy;
      }
      X.strip(
        LG,
        q.subarray(0, n * 2),
        u => p.s * 0.05 * wd * (1 - Math.pow(Math.abs(u * 2 - 1), 4) * 0.8),
        u => 1 - Math.pow(Math.abs(u * 2 - 1), 3) * 0.8,
        c,
        M.TENDRIL,
        -0.97,
        0.3,
        0.6
      );
      const h = p.s * (v.boss ? 0.24 : 0.17),
        cx = p.x + Math.cos(A0) * (R + h * 0.45),
        cy = y + Math.sin(A0) * (R + h * 0.45) * fy;
      for (const s of [-1, 1]) {
        q[0] = cx + Math.cos(A0) * h;
        q[1] = cy + Math.sin(A0) * h * fy;
        q[2] = cx + Math.cos(A0 + s * 1.57) * h * 0.55;
        q[3] = cy + Math.sin(A0 + s * 1.57) * h * 0.55 * fy;
        q[4] = cx + Math.cos(A0 + s * 2.2) * h * 0.9;
        q[5] = cy + Math.sin(A0 + s * 2.2) * h * 0.9 * fy;
        X.strip(
          LG,
          q.subarray(0, 6),
          () => p.s * 0.045 * (0.5 + wd / 2),
          () => 1,
          c,
          M.TENDRIL,
          -0.97,
          0.1,
          0.6
        );
      }
    }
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
    if (calm_) this.signs(x);
    for (const v of L) this.sign(x, v, calm_);
    if (calm_) for (const o of this.I.names || []) this.pill(x, o);
    if (calm_ && this.I.say) this.pill(x, this.I.say);
    this.nums(x, dt);
    x.setTransform(d, 0, 0, d, 0, 0);
    if (this.B) this.banner(x);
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
      w = p.s * (v.boss ? 1.6 : 0.7),
      z = this.big_(),
      hot = this.I.look === v.id,
      pv = this.I.pv?.get(v.id),
      h = (hot || pv?.d ? 11 : v.boss ? 8 : 5.5) * z,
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
    x.fillStyle = v.ally ? '#6fbf8f' : v.r ? '#e0803a' : '#c9392a';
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
    const W = Object.keys(v.st).filter(k => v.st[k] > 0 && k !== 'guard');
    if (W.length) {
      if (hot || v.me) {
        x.font = `700 ${Math.round(12 * z)}px ${FN}`;
        x.textBaseline = 'middle';
        const ws = W.map(k => x.measureText(v.st[k]).width + 15 * z),
          tot = ws.reduce((a, b) => a + b + 3, -3);
        let X = clamp(p.x - tot / 2, this.R.x + 2, this.R.x + this.R.w - tot - 2);
        const Y = y + h + 10 * z;
        W.forEach((k, i) => {
          x.fillStyle = 'rgba(5,9,11,.9)';
          x.beginPath();
          x.roundRect(X, Y - 8 * z, ws[i], 16 * z, 4);
          x.fill();
          x.fillStyle = KC[k];
          x.beginPath();
          x.arc(X + 7 * z, Y, 3.4 * z, 0, 7);
          x.fill();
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
  // over somebody's head: what he means to do, to whom and for how much. Where the signs go is worked out once for a picture: those that find you first, and never over a head or each other
  // full: verb and figure, below it what comes with it. mid: verb and figure. mini: a mark and the figure
  signBox(x, s, form, z) {
    const big = s.to === 'me',
      f1 = `700 ${Math.round((big ? 15 : 13) * z)}px ${FN}`,
      f2 = `700 ${Math.round((big ? 18 : 14.5) * z)}px ${FG}`,
      f3 = `600 ${Math.round(11.5 * z)}px ${FN}`,
      n = s.n == null ? '' : String(s.n),
      v = form === 'mini' ? s.m || '' : s.v || '',
      sub = form === 'full' ? s.x || '' : '',
      ic = ((form === 'mini' && !v) || !v || s.k === 'skull' || s.k === 'ice') && s.k ? (big ? 16 : 15) * z : 0;
    x.font = f1;
    const wv = v ? x.measureText(v).width : 0;
    x.font = f2;
    const wn = n ? x.measureText(n).width : 0;
    x.font = f3;
    const ws = sub ? x.measureText(sub).width : 0;
    const g = 4 * z,
      row = ic + wv + wn + g * ([ic, wv, wn].filter(Boolean).length - 1),
      w = Math.max(row, ws) + 12 * z,
      h = (big ? 22 : 18) * z + (sub ? 13 * z : 0);
    return { form, f1, f2, f3, n, v, sub, ic, wv, wn, row, w, h, g, z };
  },
  signLay(x) {
    const I = this.I,
      z = this.big_(),
      G = this.geo,
      R = this.R,
      L = [...this.V.values()].filter(v => !v.dead && !v.leave && v.in > 0.4),
      U = [],
      heads = [],
      top = v => {
        const o = this.place(v);
        return { x: o.p.x, y: o.y - o.S * (LOW[v.ty] ? 0.74 : v.boss ? 0.86 : 0.93) - 2 * z, S: o.S, f: o.y };
      };
    for (const v of L) {
      const t = top(v),
        hw = t.S * (v.boss ? 0.2 : 0.13);
      heads.push({ id: v.id, x0: t.x - hw, x1: t.x + hw, y0: t.y, y1: t.y + t.S * (LOW[v.ty] ? 0.3 : 0.34), k: v.me ? 3 : 2 });
      const s = I.sign?.get(v.id),
        pv = I.pv?.get(v.id);
      if (pv && (pv.d || pv.dead || pv.g)) {
        heads.push({ x0: t.x - 24 * z, x1: t.x + 24 * z, y0: t.y - 26 * z, y1: t.y, k: 6 });
        continue;
      }
      if (s) U.push({ v, s, t });
    }
    const m = this.hero,
      out = [],
      crowd = U.length > 4,
      rank = u => (u.s.to === 'me' ? 0 : u.s.to ? 1 : u.s.late || u.s.off ? 2 : 3);
    if (m && I.mine) {
      const p = this.at(m.Y, m.X);
      out.push(this.mineBox(x, p, z));
    }
    for (const p of I.red || [])
      if (p.n) {
        const q = this.at(p.y, p.c),
          o = p.n === 1 ? 0 : q.s * 0.24;
        heads.push({ x0: q.x + o - 15 * z, x1: q.x + o + 15 * z, y0: q.y - 12 * z, y1: q.y + 11 * z, k: 1.5 });
      }
    U.sort((a, b) => rank(a) - rank(b) || b.v.Y - a.v.Y);
    const hit = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    for (const u of U) {
      const r = rank(u),
        forms = r === 0 ? ['full', 'mid', 'mini'] : crowd && r > 1 ? ['mini'] : crowd ? ['mid', 'mini'] : ['full', 'mid', 'mini'];
      let best = null;
      for (const [fi, form] of forms.entries()) {
        const b = this.signBox(x, u.s, form, r ? z * (crowd && r > 1 ? 0.92 : 1) : z),
          S = u.t.S;
        for (const [dx, dy] of [
          [0, 0],
          [-0.28, 0],
          [0.28, 0],
          [0, -0.2],
          [-0.3, -0.2],
          [0.3, -0.2],
          [-0.5, 0.3],
          [0.5, 0.3],
          [0, -0.42],
          [-0.55, 0.1],
          [0.55, 0.1],
          [-0.6, 0.55],
          [0.6, 0.55]
        ]) {
          const cx = clamp(u.t.x + dx * S + Math.sign(dx) * (Math.abs(dx) > 0.4 ? b.w * 0.5 : 0), R.x + b.w / 2 + 2, R.x + R.w - b.w / 2 - 2),
            cy = Math.max(R.y - 4 + b.h / 2, u.t.y - 5 * z - b.h / 2 + dy * S),
            q = { x0: cx - b.w / 2 - 1, x1: cx + b.w / 2 + 1, y0: cy - b.h / 2 - 1, y1: cy + b.h / 2 + 1 };
          let c = fi * (r ? 90 : 260) + Math.hypot(cx - u.t.x, (cy + b.h / 2 - u.t.y) * 1.2) * 4;
          for (const h of heads) c += hit(q, h) * (h.k || 1) * (h.id === u.v.id ? 0.7 : 1);
          for (const o of out) c += hit(q, o) * 14;
          if (!best || c < best.c) best = { c, ...q, cx, cy, b, u };
        }
      }
      out.push(best);
    }
    this.sl = { I, z, cw: G.cw, cy: this.cy, L: out };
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
      if (pv.dead) return this.ico(x, 'skull', X, Y, (28 + Math.sin(this.t * 6)) * z, '#ffe2a0');
      if (pv.g > 0) {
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
      x.font = `700 ${Math.round(23 * z)}px ${FG}`;
      x.lineWidth = 5;
      x.strokeStyle = 'rgba(6,8,10,.92)';
      x.strokeText(t, X, Y + 8 * z);
      x.fillStyle = pv.back ? '#ffd27a' : pv.d < 0 ? '#86efb0' : '#fff6e2';
      x.fillText(t, X, Y + 8 * z);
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
    const C = {
      me: ['#8f1f14', '#ff8a6b', '#ffe9e2', '#fff'],
      pal: ['#4a3414', '#c99a50', '#ffe2b0', '#ffe2b0'],
      good: ['rgba(8,38,38,.9)', 'rgba(143,211,203,.55)', '#bfeee6', '#bfeee6'],
      late: ['rgba(52,26,8,.93)', '#d98a4a', '#ffcf9c', '#ffcf9c'],
      off: ['rgba(9,12,13,.88)', 'rgba(255,122,92,.7)', '#ffc2b0', '#ffc2b0'],
      help: ['rgba(9,12,13,.88)', 'rgba(243,198,119,.6)', '#f3d9a6', '#f3d9a6']
    };
    x.textBaseline = 'middle';
    for (const q of D.L)
      if (q.b) {
        const { b, cx, cy, u } = q,
          s = u.s,
          z = b.z,
          [bg, ed, c1, c2] = C[s.to || (s.good ? 'good' : s.late ? 'late' : s.off ? 'off' : 'help')],
          hot = this.I.look === u.v.id,
          X = cx - b.w / 2,
          Y = cy - b.h / 2;
        x.globalAlpha = 1;
        const far = Math.hypot(cx - u.t.x, cy + b.h / 2 - u.t.y) > 12 * z;
        x.strokeStyle = ed;
        x.fillStyle = ed;
        if (far) {
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(cx, cy);
          x.lineTo(u.t.x, u.t.y + u.t.S * 0.1);
          x.stroke();
        } else {
          x.beginPath();
          x.moveTo(clamp(u.t.x, X + 8, X + b.w - 8) - 5, Y + b.h - 0.5);
          x.lineTo(clamp(u.t.x, X + 8, X + b.w - 8), Y + b.h + 5);
          x.lineTo(clamp(u.t.x, X + 8, X + b.w - 8) + 5, Y + b.h - 0.5);
          x.fill();
        }
        x.fillStyle = bg;
        x.lineWidth = hot ? 2.4 : 1.4;
        x.beginPath();
        x.roundRect(X, Y, b.w, b.h, 4);
        x.fill();
        x.stroke();
        let l = cx - b.row / 2,
          y1 = Y + (s.to === 'me' ? 11.5 : 9.5) * z;
        x.textAlign = 'left';
        if (b.ic) {
          this.ico(x, s.k, l + b.ic / 2, y1, b.ic, c1);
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
          x.fillStyle = c2;
          x.fillText(b.n, l, y1 + 1);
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
  mineBox(x, p, z) {
    const M = this.I.mine,
      T =
        M.hit || M.lose
          ? [
              `${M.then ? 'then hit' : 'hit'} ${M.hit}`,
              M.dead ? `${M.g ? `Guard ${M.g}, ` : ''}you fall` : M.g ? `Guard ${M.g}, lose ${M.lose}` : M.lose !== M.hit ? `lose ${M.lose}` : ''
            ]
          : [M.then ? 'then nothing hits you' : 'nothing hits you', ''];
    x.font = `700 ${Math.round((M.hit ? 17 : 12.5) * z)}px ${M.hit ? FG : FN}`;
    const a = x.measureText(T[0]).width;
    x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
    const w = Math.max(a, T[1] ? x.measureText(T[1]).width : 0) + 12 * z,
      h = (T[1] ? 35 : M.hit ? 21 : 17) * z,
      words = this.hero && Object.keys(this.hero.st).some(k => this.hero.st[k] > 0 && k !== 'guard'),
      G = this.R,
      y0 = Math.min(p.y + p.s * 0.23 + (words ? 26 : 9) * z, G.y + G.h - h + 3),
      h_ = this.hero,
      by = h_ && [...this.V.values()].filter(v => v !== h_ && !v.dead && !v.leave && v.y === h_.y + 1),
      full = c => by && by.some(v => c >= v.c && c < v.c + v.w),
      sd = !full(h_?.c) ? 0 : !full(h_.c + 1) && h_.c < this.left + COLS - 1 ? 1 : !full(h_.c - 1) ? -1 : 0,
      cx = clamp(p.x + sd * (w / 2 + p.s * 0.34), G.x + w / 2 + 2, G.x + G.w - w / 2 - 2);
    return { mine: M, T, x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + h, cx, z };
  },
  mineTag(x, q) {
    const { mine: M, T, z } = q,
      bad = M.lose > 0;
    x.fillStyle = M.dead ? '#b3140c' : bad ? '#8f1f14' : 'rgba(8,38,38,.92)';
    x.strokeStyle = bad ? '#ff8a6b' : 'rgba(143,211,203,.7)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.roundRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0, 4);
    x.fill();
    x.stroke();
    x.fillStyle = bad ? '#fff' : '#bfeee6';
    x.font = `700 ${Math.round((M.hit ? 17 : 12.5) * z)}px ${M.hit ? FG : FN}`;
    x.fillText(T[0], q.cx, q.y0 + (M.hit ? 11 : 9) * z);
    if (T[1]) {
      x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
      x.fillStyle = bad ? '#ffd9cc' : '#bfeee6';
      x.fillText(T[1], q.cx, q.y0 + 27 * z);
    }
  },
  // a thread from whoever strikes to whom he finds: red for you, bronze for your people, broken when it is not due yet
  threads(x) {
    const K = { me: ['#ff5a3e', 3.4], pal: ['#e0a95a', 2.2], own: ['#8fd3cb', 2.2], late: ['#e8914e', 2.4], off: ['rgba(255,110,80,.75)', 2] },
      L = this.I.links || [],
      pv = this.I.pv?.size;
    for (const l of L) {
      const a = this.V.get(l.a),
        t = l.b && this.V.get(l.b);
      if (!a || a.dead || (!t && !l.at)) continue;
      const p = this.foot(a),
        q = t ? this.foot(t) : this.at(...l.at),
        [c, w] = K[l.c],
        ax = p.x,
        ay = p.y - p.s * (a.boss ? 0.5 : 0.3);
      let bx = q.x,
        by = q.y - (t ? q.s * 0.28 : 0);
      const dx = bx - ax,
        dy = by - ay,
        d = Math.hypot(dx, dy) || 1,
        stop = t ? q.s * (t.boss ? 0.7 : 0.3) : 6;
      if (d < stop + 8) {
        bx = q.x - (dx / d) * 4;
        by = q.y - (dy / d) * 4;
      } else {
        bx -= (dx / d) * stop;
        by -= (dy / d) * stop;
      }
      const bend = Math.min(20, d * 0.12) * (dx >= 0 ? 1 : -1),
        mx = (ax + bx) / 2 - (dy / d) * bend,
        my = (ay + by) / 2 + (dx / d) * bend * 0.4 - Math.min(14, d * 0.08);
      x.globalAlpha = (l.c === 'me' ? 1 : 0.85) * (pv ? 0.45 : 1);
      x.lineCap = 'round';
      for (const [lw, col] of [
        [w + 3.4, 'rgba(10,3,2,.8)'],
        [w, c]
      ]) {
        x.lineWidth = lw;
        x.strokeStyle = col;
        x.setLineDash(l.c === 'late' ? [8, 7] : l.c === 'off' ? [2, 6] : []);
        x.beginPath();
        x.moveTo(ax, ay);
        x.quadraticCurveTo(mx, my, bx, by);
        x.stroke();
      }
      x.setLineDash([]);
      if (l.c !== 'off') {
        const an = Math.atan2(by - my, bx - mx),
          s = l.c === 'me' ? 9 : 7;
        x.save();
        x.translate(bx, by);
        x.rotate(an);
        x.beginPath();
        x.moveTo(s, 0);
        x.lineTo(-s * 0.7, -s * 0.75);
        x.lineTo(-s * 0.7, s * 0.75);
        x.closePath();
        x.lineWidth = 3;
        x.strokeStyle = 'rgba(10,3,2,.8)';
        x.stroke();
        x.fillStyle = c;
        x.fill();
        x.restore();
      }
    }
    x.globalAlpha = 1;
  },
  // dotted ways: yours, your hired hand's and where a shove would leave somebody
  lines(x) {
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
    for (const P of I.pals || []) {
      if (P.path.length > 1) {
        way(P.path, '#f3b561');
        spot(P.path[P.path.length - 1], '#f3b561');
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
          [2.6, '#f3b561']
        ]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.setLineDash([7, 6]);
          x.beginPath();
          x.moveTo(ax, ay);
          x.quadraticCurveTo(mx, my, ex, ey);
          x.stroke();
        }
        x.setLineDash([]);
        head(ex, ey, Math.atan2(ey - my, ex - mx), 8, '#f3b561');
      }
    }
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
      L = [].concat(o.s),
      f = `600 ${Math.round(12.5 * z)}px ${FN}`;
    x.font = f;
    const w = Math.max(...L.map(s => x.measureText(s).width)) + 14 * z,
      lh = 16 * z,
      h = L.length * lh + 6 * z,
      X = clamp(p.x, this.R.x + w / 2 + 3, this.R.x + this.R.w - w / 2 - 3),
      low = p.y - p.s * 0.5 - h < this.R.y + 4,
      Y = low ? p.y + p.s * 0.42 : p.y - p.s * 0.42 - h;
    x.fillStyle = 'rgba(6,12,13,.93)';
    x.strokeStyle = o.bad ? '#e2674e' : 'rgba(143,211,203,.65)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.roundRect(X - w / 2, Y, w, h, 5);
    x.fill();
    x.stroke();
    x.fillStyle = o.bad ? '#ffc2b0' : '#dff5f0';
    L.forEach((s, i) => x.fillText(s, X, Y + lh * (i + 0.78) + 2 * z));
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
      if (this.mcv) x.drawImage(this.mcv, 0, r * PQ, COLS * PQ, Math.max(1, (r1 - r) * PQ), G.mx - w / 2, y, w, 2.4);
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
    const L = [...this.V.values(), ...this.gp.filter(p => p.wy >= this.top && p.wy < this.top + ROWS)].sort((a, b) => (a.Y ?? a.wy) - (b.Y ?? b.wy));
    for (const v of L) {
      if (v.thing && v.wy != null) {
        this.thingFlat(x, v);
        continue;
      }
      const o = this.place(v),
        im = ART.get('mon/' + v.ty + (v.B.m > 0.5 ? '_a' : '')) || ART.get('mon/' + v.ty);
      if (!im) continue;
      x.save();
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
