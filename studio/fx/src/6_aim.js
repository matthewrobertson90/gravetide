// ================= 12.1: who leads them, and what a map without a boss asks of you =================
// Rules: aims.js (AIMS.look says how it stands, here it is only drawn). c.js gives with start(v) goal { k, y, c, at }: where it lies, always drawn; with the units (view) aim { k, y, c, at, n, of } once its room is reached, null before;
// in I: aimT what AIMS.look says of what is being looked at, with tag (the words on the thing itself); co { cap, ids } a company whose order is being read. A unit has tag: 'Captain', 'Runner' or ''.
// The winch turns and draws a bell up out of the water, a fifth a turn. The wreck is an open hold: a crate comes up out of it and goes up on Dot's rope. The runner's way is a line on the ground, and his boat says how long you have.
// The band round the squares that count is the count as well: as many pieces as turns are asked, one lit for each that is done.
// Pictures: studio/art/props/aims.py
{
  const P = Field.prototype,
    was = {},
    AMB = [1, 0.7, 0.34],
    RED = [1, 0.27, 0.13],
    COLD = [0.34, 0.6, 0.64],
    WINCH = [0, 1, 2, 3, 4, 5].map(i => 'prop/winch_' + i),
    STEP = Math.PI / 18, // from one picture of the winch to the next
    SAY = { on: ['#2b1a06', '#f3b561', '#ffe3ac'], jam: ['#4a120b', '#ff7a58', '#ffe4d8'], last: ['#4a120b', '#ff7a58', '#ffe4d8'], off: ['#0d1719', '#b3ad9c', '#f4ead4'], go: ['#2b1a06', '#c79150', '#ffe3ac'], done: ['#2b1a06', '#f3b561', '#ffe3ac'] };
  for (const k of ['start', 'unit', 'rest', 'standing', 'still', 'shoreFx', 'text', 'bar', 'barBox', 'run', 'thingKeys']) was[k] = P[k];
  WIDE.winch = 2.05;
  // once round a patch of squares, from the middle of its far edge: corners in the units of the picture
  const round = (L, Q, T) => {
    const S = new Set(L.map(([y, c]) => y * 100 + c)),
      has = (y, c) => S.has(y * 100 + c),
      E = new Map();
    for (const [y, c] of L) {
      if (!has(y - 1, c)) E.set(y + ',' + c, [y, c + 1]);
      if (!has(y, c + 1)) E.set(y + ',' + (c + 1), [y + 1, c + 1]);
      if (!has(y + 1, c)) E.set(y + 1 + ',' + (c + 1), [y + 1, c]);
      if (!has(y, c - 1)) E.set(y + 1 + ',' + c, [y, c]);
    }
    const y0 = Math.min(...L.map(p => p[0])),
      R = L.filter(p => p[0] === y0).map(p => p[1]),
      m = (Math.min(...R) + Math.max(...R) + 1) / 2,
      a = [y0, Math.ceil(m)],
      out = [[y0, m]];
    let q = a;
    for (let i = 0; i < 80 && q; i++) {
      out.push(q);
      q = E.get(q[0] + ',' + q[1]);
      if (q && q[0] === a[0] && q[1] === a[1]) break;
    }
    out.push([y0, m]);
    return out.map(([y, c]) => [c * Q, (y - T) * Q]).filter((p, i, A) => !i || p[0] !== A[i - 1][0] || p[1] !== A[i - 1][1]);
  };
  Object.assign(P, {
    start(v) {
      this.obj = v.goal || null;
      this.aim = v.aim || null;
      this.wa = 0; // how far the winch has come round
      this.rise = this.obj?.k === 'hold' ? (v.aim ? v.aim.n / v.aim.of : 0) : 0;
      this.riseTo = this.rise;
      this.ups = [];
      this.capT = this.ring = this.spin = null;
      const ks = [...(this.obj?.k === 'hold' ? [...WINCH, 'prop/bell'] : this.obj?.k === 'strip' ? ['prop/deck', 'prop/crate'] : []), ...(v.units.some(u => u.cap != null) ? ['prop/capbase'] : [])];
      was.start.call(this, v);
      if (ks.length) this.first(ks);
      for (const k of ks) ART.get(k);
    },
    unit(u, still) {
      if (u.cap != null) this.first(['prop/capbase']);
      return was.unit.call(this, u, still);
    },
    rest(w) {
      was.rest.call(this, w);
      for (const u of w.units) {
        const v = this.V.get(u.id);
        if (v) v.tag = u.tag;
      }
      if (w.aim !== undefined) this.aim = w.aim;
      if (this.aim?.k === 'hold') this.riseTo = this.aim.n / this.aim.of;
    },
    thingKeys(p) {
      return p.k === 'winch' && this.obj?.k === 'hold' ? [WINCH[((Math.floor(this.wa / STEP) % 6) + 6) % 6], WINCH[0], 'prop/winch'] : was.thingKeys.call(this, p);
    },
    // ---------- what is put among the bodies ----------
    standing(L) {
      const n = L.length;
      was.standing.call(this, L);
      const put = (w, r, lay, key) => {
        if (r < -2.2 || r > ROWS + 0.4) return;
        w.y = r;
        w.lay = lay;
        w.key = key;
        L.push(w);
      };
      for (let i = 0; i < n; i++) {
        const v = L[i];
        if (v.cap == null || v.dead || v.leave || v.in < 0.4) continue;
        put(v.cb || (v.cb = { thing: 1, k: 'capbase', v }), v.Y + this.off, 0, v.Y + this.off - 49);
      }
      const o = this.obj;
      if (!o) return;
      if (o.k === 'strip') (o.D ??= o.at.map(p => ({ thing: 1, k: 'aimdeck', wy: p.y, c: p.c }))).forEach(d => put(d, d.wy + this.off, 0, d.wy + this.off - 49.5));
      if (o.k === 'hold') put((o.B ??= { thing: 1, k: 'aimbell', wy: -0.62, c: o.c }), -0.62 + this.off, 1, 98.6);
      for (const u of this.ups) put(u, u.wy + this.off, clamp(Math.floor(u.wy + this.off + 0.4), 0, ROWS - 1) + 1, 100 * (clamp(Math.floor(u.wy + this.off + 0.4), 0, ROWS - 1) + 1) + 60);
    },
    // a picture taken from above, laid on the ground: w squares wide and as deep
    groundPic(G, B, ks, y, c, w, o) {
      const r = y + this.off,
        a = this.geo.yr(Math.max(-3, r + 0.5 - w * 0.47)),
        b = this.geo.yr(r + 0.5 + w * 0.47),
        q = this.at(y, c),
        S = q.s * w * 1.03,
        far = clamp(1 - r / (ROWS - 1), 0, 1);
      return this.soulPut(G, B, ks, q.x, b, S, 0, { sy: (b - a) / (S * 0.72), haze: Math.min(0.7, 0.03 + far * far * 0.15 + (r < 0 ? 0.14 - r * 0.2 : 0)), ...o });
    },
    still(G, p, B) {
      if (p.k === 'capbase') {
        const v = p.v,
          hot = this.I.co?.cap === v.id || this.capT?.id === v.id ? 1 : 0;
        return this.groundPic(G, B, ['prop/capbase'], v.Y, v.X, 1.16 * (v.s || 1), { br: 1.15 + 0.5 * hot, a: Math.min(1, v.in * 1.5), rim: AMB, rimK: 0.5 * hot });
      }
      if (p.k === 'aimdeck') return this.groundPic(G, B, ['prop/deck'], p.wy, p.c, 1, { br: 1.45 });
      if (p.k === 'aimbell') {
        const q = this.at(p.wy, p.c),
          S = q.s * 1.75,
          sw = this.cm ? 0 : this.ring ? Math.sin(this.ring.t * 5.2) * 0.2 * Math.exp(-this.ring.t * 0.55) : this.spin ? Math.sin(this.t * 13) * 0.012 : Math.sin(this.t * 0.9) * 0.006;
        return this.soulPut(G, B, ['prop/bell'], q.x, q.y + q.s * 0.2, S, p.lay, { sink: Math.max(0.002, 0.7 * (1 - this.rise)), lean: sw, br: 0.95 + 0.4 * this.rise, lit: 0.45 + 0.5 * this.rise, rim: AMB, rimK: this.ring ? 1.2 * Math.exp(-this.ring.t) : 0.25 * this.rise, haze: 0.1 * (1 - this.rise), wet: 0.13 });
      }
      if (p.k === 'aimcrate') return p.t < 0 ? 0 : this.soulPut(G, B, ['prop/crate'], p.x, p.Y, p.S, p.lay, { lean: p.sw, br: 1.25, rim: AMB, rimK: 0.8, a: 1 });
      return was.still.call(this, G, p, B);
    },
    // ---------- light, chain and rope ----------
    shoreFx(dt) {
      was.shoreFx.call(this, dt);
      const X = this.FX,
        T = this.t,
        o = this.obj,
        st = this.I.aimT?.st;
      if (this.capT && (this.capT.t += dt) > 2.6) this.capT = null;
      if (!o) return;
      if (o.k === 'hold') {
        const s = this.spin;
        if (s) {
          const a = s.t;
          s.t += dt / s.d;
          const e = k => sm(0, 1, clamp(k, 0, 1));
          this.wa += (e(s.t) - e(a)) * s.by;
          this.rise = lerp(s.r0, s.r1, e(s.t));
          for (; s.c < s.t * 9; s.c++) sfx('block', { v: 0.32, rate: 1.7 + s.c * 0.05 }); /* the pawl, tooth by tooth */
          if (s.t >= 1) this.spin = null;
        } else this.rise += (this.riseTo - this.rise) * Math.min(1, dt * 3);
        if (this.ring) this.ring.t += dt;
        const w = this.at(o.y, o.c),
          b = this.at(-0.62, o.c),
          S = b.s * 1.75,
          go = s ? 1 : 0,
          by = b.y + b.s * 0.2,
          top = Math.min(by - S * 0.05, by - S * (0.8 - 0.7 * (1 - this.rise)));
        // the water the bell lies in, and the chain that runs to it
        X.spr(LG, A.GLOW, b.x, by, b.s * 3, b.s * 1, 0, [0.004, 0.02, 0.028], 1, 0.95, 1);
        if (!this.cm)
          for (let i = 0; i < 2; i++) {
            const k = (T * (0.3 + go) + i * 0.5) % 1;
            X.ring(LG, b.x, by, b.s * (0.5 + k * 0.7), COLD, Math.sin(k * 3.14) * (0.3 + 0.5 * go), 0.88, 0.03, 0.2, 0.36);
          }
        const q = this.chq || (this.chq = new Float32Array(24)),
          y0 = w.y - w.s * 0.3,
          sag = (go ? 0.02 : 0.12) * w.s;
        for (let i = 0; i < 12; i++) {
          const u = i / 11;
          q[i * 2] = lerp(w.x, b.x, u) + (go && !this.cm ? Math.sin(T * 50 + i * 2) * 1.1 : 0) + Math.sin(u * 3.14) * sag;
          q[i * 2 + 1] = lerp(y0, top, u);
        }
        /* a tarred cable, not a chain: chains are what they aim at you with */ X.strip(LG, q, () => w.s * 0.085, () => 1, [0.02, 0.014, 0.01], M.TENDRIL, -0.99, 0.2, 1);
        X.strip(LG, q, () => w.s * 0.05, () => 1, [0.34, 0.25, 0.15], M.TENDRIL, -0.95, 0.4, 0.1);
        const c = st === 'jam' ? RED : AMB,
          f = 0.9 + 0.1 * Math.sin(T * 2.2);
        if (this.aim) X.light(w.x, w.y - w.s * 0.5, w.s * (go ? 3.4 : 2.3), c, (go ? 1.3 : st === 'on' ? 0.95 : st === 'jam' ? 0.8 : 0.55) * f);
        X.light(b.x, by - S * 0.3, b.s * 2, LC.gold, 0.25 + 0.6 * this.rise);
        if (go && !this.cm) {
          if (Math.random() < dt * 26) X.sparks(w.x + rnd(-0.2, 0.2) * w.s, w.y - w.s * 0.5, 1, 170, LC.gold);
          if (Math.random() < dt * 16) X.spray(b.x + rnd(-0.5, 0.5) * b.s, by, 'wet', 0.5);
        }
      }
      if (o.k === 'strip') {
        const m = o.at.reduce((a, p) => ((p = this.at(p.y, p.c)), [a[0] + p.x / o.at.length, a[1] + p.y / o.at.length, p.s]), [0, 0, 0]);
        for (const p of o.at) {
          const q = this.at(p.y, p.c);
          X.light(q.x, q.y, q.s * 1.1, LC.gold, 0.3 + 0.07 * Math.sin(T * 2 + p.c));
        }
        if (this.aim) X.light(m[0], m[1], m[2] * 2.6, AMB, st === 'on' ? 0.8 : 0.45);
        for (const u of this.ups) {
          u.t += dt / (this.cm ? 0.7 : 1);
          if (u.t < 0) continue;
          const q = this.at(u.wy, u.c),
            up = Math.pow(clamp((u.t - 0.5) / 0.8, 0, 1), 1.9),
            out = eo(clamp(u.t / 0.4, 0, 1));
          u.S = q.s * 1.05;
          u.sw = this.cm ? 0 : Math.sin(u.t * 7) * 0.12 * (1 - up * 0.5);
          u.x = q.x + (this.cm ? 0 : Math.sin(u.t * 7) * q.s * 0.05) + q.s * 0.6 * out * u.dir;
          u.Y = q.y + q.s * 0.2 - out * q.s * 1.15 - up * (q.y + u.S);
          const r = u.r || (u.r = new Float32Array(6));
          r[0] = u.x;
          r[1] = -20;
          r[2] = u.x + u.sw * 20;
          r[3] = (u.Y - u.S * 0.7) / 2;
          r[4] = u.x + u.sw * u.S * 0.7;
          r[5] = u.Y - u.S * 0.68;
          if (r[5] > 0) X.strip(u.lay || LF, r, () => q.s * 0.03, () => 1, [0.62, 0.46, 0.27], M.TENDRIL, -0.95, 0.4, 0.1);
          X.light(u.x, u.Y - u.S * 0.4, q.s * 1.8, LC.gold, 0.9);
          if (!this.cm && Math.random() < dt * 14) X.spray(u.x + rnd(-0.2, 0.2) * u.S, u.Y, 'wet', 0.25);
        }
        this.ups = this.ups.filter(u => u.t < 1.35);
      }
      if (o.k === 'run' && this.aim) {
        const p = this.at(o.y, o.c),
          left = this.I.aimT?.left ?? this.aim.left ?? 9,
          hot = left <= 2;
        X.light(p.x, p.y - p.s * 0.8, p.s * 2.6, hot ? RED : LC.mint, hot ? 0.8 + 0.4 * Math.sin(T * 7) : 0.55);
        if (hot) X.ring(LG, p.x, p.y, p.s * (0.5 + 0.7 * ((T * 0.8) % 1)), RED, 0.9 * (1 - ((T * 0.8) % 1)), 0.88, 0.05, 0.3, 0.5);
        // a light runs along the way he means to go, so that it has a direction
        const W = this.I.aimT?.path;
        if (W?.length > 1 && !this.cm) {
          const k = ((T * 0.42) % 1) * (W.length - 1),
            i = Math.min(W.length - 2, k | 0),
            a = this.at(...W[i]),
            b = this.at(...W[i + 1]),
            x = lerp(a.x, b.x, k - i),
            y = lerp(a.y, b.y, k - i);
          X.light(x, y, p.s * 1.2, hot ? RED : AMB, 0.8);
          X.spr(LG, A.GLOW, x, y, p.s * 0.6, p.s * 0.34, 0, hot ? RED : AMB, 1.1, 1);
        }
      }
    },
    // ---------- the marks on the ground ----------
    aimPaint(x, I) {
      const o = this.obj,
        a = this.aim,
        t = I.aimT;
      if (!o || !a) return;
      const Q = PQ,
        T = this.top,
        on = y => y >= T && y < T + ROWS;
      if (o.k === 'run') {
        const W = t?.path || [],
          hot = t?.st === 'last' || (t && t.left <= 2),
          col = hot ? '255,122,88' : '243,181,97',
          mid = ([y, c]) => [(c + 0.5) * Q, (y - T + 0.5) * Q];
        x.fillStyle = `rgba(${col},.2)`;
        x.fillRect(o.c * Q + 4, (o.y - T) * Q + 4, Q - 8, Q - 8);
        x.lineWidth = 9;
        x.strokeStyle = `rgba(${col},.95)`;
        x.strokeRect(o.c * Q + 8, (o.y - T) * Q + 8, Q - 16, Q - 16);
        if (W.length < 2) return;
        x.lineCap = x.lineJoin = 'round';
        for (const [w, c] of [[24, 'rgba(12,7,3,.6)'], [12, `rgba(${col},.42)`]]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.beginPath();
          W.forEach((p, i) => (i ? x.lineTo(...mid(p)) : x.moveTo(...mid(p))));
          x.stroke();
        }
        // one arrow for each square, which is one of his turns
        x.fillStyle = `rgb(${col})`;
        for (let i = 1; i < W.length; i++) {
          const [X, Y] = mid(W[i]),
            dy = W[i][0] - W[i - 1][0],
            dc = W[i][1] - W[i - 1][1];
          x.beginPath();
          x.moveTo(X + dc * 20, Y + dy * 20);
          x.lineTo(X - dc * 14 + dy * 20, Y - dy * 14 + dc * 20);
          x.lineTo(X - dc * 5, Y - dy * 5);
          x.lineTo(X - dc * 14 - dy * 20, Y - dy * 14 - dc * 20);
          x.fill();
        }
        return;
      }
      const L = o.k === 'hold' ? [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => [o.y + i, o.c + j])) : o.at.map(p => [p.y, p.c]),
        st = t?.st || 'off',
        n = this.shownN ?? a.n,
        of = t?.of || a.of,
        path = round(L, Q, T);
      x.save();
      x.beginPath();
      for (const [y, c] of L) if (on(y)) x.rect(c * Q, (y - T) * Q, Q, Q);
      x.clip();
      x.fillStyle = st === 'on' ? 'rgba(243,181,97,.2)' : 'rgba(224,169,90,.1)';
      x.fill();
      let len = 0;
      for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      const line = () => {
          x.beginPath();
          path.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
        },
        seg = len / of,
        gap = Math.min(16, seg * 0.16),
        piece = (i, w, c, glow) => {
          x.setLineDash([seg - gap, len * 2]);
          x.lineDashOffset = -(i * seg + gap / 2);
          x.lineWidth = w;
          x.strokeStyle = c;
          x.shadowColor = c;
          x.shadowBlur = glow || 0;
          line();
          x.stroke();
          x.shadowBlur = 0;
        };
      x.lineCap = 'butt';
      x.lineJoin = 'miter';
      x.setLineDash([]);
      x.lineWidth = 42; /* half of every width lies outside and is cut away */
      x.strokeStyle = 'rgba(9,6,3,.72)';
      line();
      x.stroke();
      for (let i = 0; i < of; i++) {
        const done = i < n,
          next = i === n;
        piece(i, 32, done ? '#e88f24' : st === 'jam' ? '#3a3f3e' : '#5b472b');
        if (done) piece(i, 15, '#ffc35c', 20);
        else if (next && st === 'on') piece(i, 13, '#f3b561', 12);
      }
      x.restore();
      // whoever stops it: marks round his feet. Never red: red ground is ground where you are hurt, and nothing else
      if (st === 'jam')
        for (const id of t.ids) {
          const v = this.V.get(id);
          if (!v || !on(v.y)) continue;
          const X = v.X * Q,
            Y = (v.Y - T) * Q;
          x.lineWidth = 8;
          x.strokeStyle = '#ffb27a';
          x.lineCap = 'round';
          x.beginPath();
          for (const [a, b, c, d] of [[16, 16, 38, 38], [Q - 16, 16, Q - 38, 38], [16, Q - 16, 38, Q - 38], [Q - 16, Q - 16, Q - 38, Q - 38]]) {
            x.moveTo(X + a, Y + b);
            x.lineTo(X + c, Y + d);
          }
          x.stroke();
        }
    },
    // ---------- words on the board ----------
    // where the words of the winch, the wreck or the boat lie: on the thing itself, where nobody can stand
    aimBox(x, z) {
      const t = this.I.aimT,
        o = this.obj;
      if (!t?.tag || !o || !this.aim) return [];
      /* on the wreck: written on one of its own squares, the nearest to you where nobody stands, in two short lines so that it reaches over no other. While Move is open the squares tell their figures there */
      if (o.k === 'strip') return this.wreckTag(x, t.tag, z);
      const p = o;
      if (p.y < this.top || p.y >= this.top + ROWS) return [];
      const q = this.at(p.y, p.c),
        f = 13 * z;
      x.font = `700 ${f}px ${FN}`;
      const w = x.measureText(t.tag).width + 14 * z,
        h = 19 * z,
        cx = clamp(q.x, this.R.x + w / 2 + 2, this.R.x + this.R.w - w / 2 - 2),
        /* on its base, or on its head if somebody stands before it */ front = o.k === 'hold' && [...this.V.values()].some(v => !v.dead && !v.leave && v.c <= o.c && v.c + v.w > o.c && v.y > o.y && v.y <= o.y + 1),
        cy = o.k === 'hold' ? q.y + (front ? -1.12 : 0.1) * q.s : q.y;
      return [{ x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2, f, aim: 1 }];
    },
    wreckTag(x, s, z) {
      if (this.I.free) return [];
      const m = this.hero,
        L = this.obj.at.filter(p => p.y >= this.top && p.y < this.top + ROWS && ![...this.V.values()].some(v => !v.dead && !v.leave && p.y >= v.y && p.y < v.y + v.h && p.c >= v.c && p.c < v.c + v.w)),
        p = L.sort((a, b) => (m ? Math.hypot(a.y - m.y, a.c - m.c) - Math.hypot(b.y - m.y, b.c - m.c) : 0) || b.y - a.y)[0];
      if (!p) return [];
      const q = this.at(p.y, p.c),
        W = s.split(' '),
        L2 = [W[0], W.slice(1).join(' ')];
      let f = 13 * z;
      x.font = `700 ${f}px ${FN}`;
      const w0 = Math.max(...L2.map(t => x.measureText(t).width)) + 8 * z,
        k = Math.min(1, (q.s * 0.94) / w0),
        w = w0 * k,
        h = Math.min(q.s * 0.8, 30 * z * k);
      f *= k;
      return [{ x0: q.x - w / 2, x1: q.x + w / 2, y0: q.y - h / 2, y1: q.y + h / 2, f, aim: 1, L: L2, at: [p.y, p.c] }];
    },
    plate(x, b, s, [bg, edge, ink], f) {
      x.fillStyle = bg;
      x.strokeStyle = edge;
      x.lineWidth = 1.6;
      x.beginPath();
      x.roundRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 4);
      x.fill();
      x.stroke();
      x.font = `700 ${f}px ${FN}`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = ink;
      const mx = (b.x0 + b.x1) / 2,
        my = (b.y0 + b.y1) / 2 + 0.8;
      b.L ? b.L.forEach((t, i) => x.fillText(t, mx, my + (i - 0.5) * f * 1.02)) : x.fillText(s, mx, my);
      x.textBaseline = 'alphabetic';
    },
    // is the plaque "Captain" there: while his company wakes, while he or his order is touched, and otherwise only where no plate hangs near him. The pennant says it all the time
    tagOn(v) {
      if (!v.tag) return false;
      const I = this.I,
        id = v.id;
      if (v.cap == null || I.look === id || I.co?.cap === id || this.capT?.id === id) return true;
      const near = u => u && !u.dead && !u.leave && Math.hypot(u.X - v.X, u.Y - v.Y) < 2.1;
      for (const [k, s] of I.sign || []) if ((s.to || s.m) && near(this.V.get(k))) return false;
      return !(I.mine && near(this.hero));
    },
    // a name plate on the edge of his base, over his life
    tagBox(x, v, z) {
      const b = was.barBox.call(this, v, z),
        p = this.at(v.Y, v.X),
        f = 11.5 * z;
      x.font = `700 ${f}px ${FN}`;
      const w = x.measureText(v.tag).width + 9 * z,
        h = 14.5 * z,
        y = p.y + p.s * 0.23 - 2;
      return { x0: p.x - w / 2, x1: p.x + w / 2, y0: y - h, y1: y, f, b };
    },
    bar(x, v) {
      was.bar.call(this, x, v);
      if (v.dead || v.leave || v.in < 0.5 || !this.tagOn(v)) return;
      const b = this.tagBox(x, v, this.big_());
      x.globalAlpha = Math.min(1, v.in * 1.5);
      this.plate(x, b, v.tag, SAY.on, b.f);
      x.globalAlpha = 1;
    },
    barBox(v, z) {
      const b = was.barBox.call(this, v, z);
      if (!this.tagOn(v)) return b;
      const t = this.tagBox(this.x, v, z);
      return { ...b, x0: Math.min(b.x0, t.x0), x1: Math.max(b.x1, t.x1), y0: Math.min(b.y0, t.y0) };
    },
    text(dt) {
      was.text.call(this, dt);
      if (this.open) return;
      const x = this.x,
        d = this.d,
        V = this.g?.view;
      x.setTransform(d, 0, 0, d, 0, 0);
      if (V) x.setTransform(d * V.z, 0, 0, d * V.z, d * (V.x + V.sx - V.x * V.z), d * (V.y + V.sy - V.y * V.z));
      if (!this.busy()) for (const b of this.aimBox(x, this.big_())) this.plate(x, b, this.I.aimT.tag, SAY[this.I.aimT.st] || SAY.off, b.f);
      // whom his order helps: the sign from his pennant on a stud beside the life of each of them. While he or his order is touched, and for a moment when they wake, the nearest first
      const co = this.I.co || this.capT,
        c = co && this.V.get(co.cap ?? co.id),
        z = this.big_();
      if (c && !c.dead && c.cap)
        for (const id of co.ids || []) {
          const v = this.V.get(id);
          if (!v || v === c || v.dead || v.leave || v.in < 0.5) continue;
          const k = this.I.co ? 1 : clamp((co.t - Math.hypot(v.X - c.X, v.Y - c.Y) * 0.09) * 5, 0, 1) * clamp((2.6 - co.t) * 2.5, 0, 1);
          if (k <= 0) continue;
          const b = was.barBox.call(this, v, z),
            r = 9.5 * z * (1 + 0.5 * (1 - k)),
            X = b.x0 - 8 * z,
            Y = this.at(v.Y, v.X).y + this.at(v.Y, v.X).s * (v.boss ? 0.36 : 0.23) + 3 * z;
          x.globalAlpha = k;
          this.stud(x, 'cab_out', X, Y, r * 2.4);
          x.save();
          x.translate(X - r * 0.62, Y - r * 0.62);
          x.scale((r * 1.24) / 64, (r * 1.24) / 64);
          x.fillStyle = '#ffdf9e';
          x.fill(sgp(c.cap), 'evenodd');
          x.restore();
          x.globalAlpha = 1;
        }
      x.setTransform(d, 0, 0, d, 0, 0);
    },
    // ---------- what happens ----------
    run(e) {
      const X = this.FX,
        g = this.g,
        o = this.obj,
        more = w => (this.wait += (this.cm ? w * 0.6 : w) * this.pc);
      if (e.t === 'wake' && e.cap && !e.boss) {
        const c = this.V.get(e.cap);
        if (c) {
          this.capT = { id: e.cap, ids: e.ids, t: 0 };
          if (g) {
            const p = this.foot(c);
            for (const i of [0, 1]) X.ev(0.9, k => X.ring(LG, p.x, p.y, p.s * (0.5 + eo(k) * 2.6), AMB, (1 - k) * 1.1, 0.9, 0.05, 0.3, 0.7), 0.1 + i * 0.22);
            X.lum(p.x, p.y - p.S * 0.3, p.s * 3, AMB, 1.2, 1.1);
          }
        }
      }
      if (e.t === 'aim' && o && this.aim) {
        const last = e.n >= e.of,
          p = o.k === 'hold' ? this.at(o.y, o.c) : this.meAt();
        this.aim.n = e.n;
        const counted = () => {
          this.paint(this.I);
          this.on({ t: 'counted', n: e.n }); /* the plate at the top lights its notch at the same moment */
          const q = this.pop(p.x, p.y - p.s * (o.k === 'hold' ? 1.5 : 1.9), e.n <= e.of ? `${e.n} of ${e.of}` : 'One more', '#ffd98a', 28);
          q.vx = 0;
          q.d = 1.5;
        };
        if (o.k === 'hold') {
          const d = this.cm ? 0.6 : 1.15;
          this.spin = { t: 0, d, by: (this.cm ? 1 : 2.6) * Math.PI, r0: this.rise, r1: e.n / e.of, c: 0 };
          this.riseTo = e.n / e.of;
          sfx('a_chain', { v: 2.4, rate: 0.72 });
          sfx('a_creak', { v: 1.4, rate: 0.7 + e.n * 0.04 });
          this.kick(5);
          X.after(d * 0.92, () => {
            const w = this.at(o.y, o.c);
            counted();
            sfx('stagger', { v: 0.8, rate: 0.6 });
            sfx('a_chime', { v: 0.8, rate: 0.7 + e.n * 0.09 });
            this.kick(last ? 14 : 8);
            if (!g) return;
            X.shock(w.x, w.y, w.s * 2.6, LC.gold, 0.6, 1, 0.07, this.cm ? 0 : 0.5);
            X.lum(w.x, w.y - w.s * 0.5, w.s * 4, AMB, 1.2, 0.6);
            const b = this.at(-0.62, o.c);
            for (let i = 0; i < 4; i++) X.spray(b.x + rnd(-0.6, 0.6) * b.s, b.y, 'wet', 0.8);
          });
          more(d * 1000 + (last ? 150 : 330));
        } else if (o.k === 'strip') {
          const m = this.hero || { y: o.at[0].y, c: o.at[0].c };
          this.ups.push({ thing: 1, k: 'aimcrate', wy: m.y, c: m.c, t: -0.12, dir: m.c > COLS / 2 ? -1 : 1, x: p.x, Y: p.y, S: p.s, sw: 0 });
          sfx('a_creak', { v: 1.4, rate: 0.8 });
          sfx('stagger', { v: 0.9, rate: 0.8 });
          this.kick(7);
          if (g) {
            X.puffs(p.x, p.y, 5, 110, p.s * 0.45, [0.42, 0.36, 0.28], 0.55);
            X.chunks(p.x, p.y, 8, 300, [8, 9, 10], p.s * 0.22);
            for (let i = 0; i < 5; i++) X.after(0.1 + i * 0.03, () => X.spray(p.x + rnd(-0.35, 0.35) * p.s, p.y, 'wet', 0.9));
            X.shock(p.x, p.y, p.s * 1.9, LC.gold, 0.55, 1, 0.07, this.cm ? 0 : 0.4);
          }
          X.after(0.5, () => sfx('a_chain', { v: 1.6, rate: 1.1 }));
          X.after(0.62, () => {
            counted();
            sfx('a_chime', { v: 0.8, rate: 0.7 + Math.min(e.n, 8) * 0.08 });
          });
          more(1150);
        }
      }
      if (e.t === 'over' && o && this.aim) {
        if (e.how === 'won' && o.k === 'hold') {
          this.ring = { t: 0 };
          this.big('The bell is up', '#ffd98a', 'The winch is wound, and the shore falls quiet', 1);
          const b = this.at(-0.62, o.c),
            w = this.at(4, o.c);
          for (let i = 0; i < 3; i++)
            X.after(0.05 + i * 0.6, () => {
              sfx('a_bell', { v: 1.5 - i * 0.35, rate: 0.5 });
              if (g) X.ev(1.1, k => X.ring(LG, b.x, b.y, w.s * (0.5 + eo(k) * 8), AMB, (1 - k) * (1.1 - i * 0.3), 0.92, 0.03, 0.3, 0.7));
              if (g) X.lum(b.x, b.y - b.s * 0.5, b.s * 7, LC.gold, 1.2 - i * 0.3, 0.8);
              this.kick(6 - i * 2);
            });
          more(900);
        } else if (e.how === 'won') this.big(o.k === 'strip' ? 'The wreck is stripped' : 'He never reached his boat', '#ffd98a', o.k === 'strip' ? `${this.aim.n} crates up the rope` : 'What he carried is yours', 1);
        else if (e.how === 'away') {
          this.big('He got away', '#ff9a82', 'His boat has gone, and what he carried with it', 1);
          const p = this.at(o.y, o.c);
          sfx('a_bell', { v: 1, rate: 0.6 });
          if (g) for (let i = 0; i < 6; i++) X.after(i * 0.07, () => X.spray(p.x + rnd(-0.5, 0.5) * p.s, p.y, 'wet', 0.9));
          more(700);
        }
      }
      return was.run.call(this, e);
    }
  });
}
