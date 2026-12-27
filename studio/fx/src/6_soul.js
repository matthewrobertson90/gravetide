// ================= 11.0: somebody in danger, seen; and what a leader has on him =================
// The rules are people.js. c.js gives what is needed with the units (view().soul), folk.js with the events. Pictures: studio/art/props/souls.py, prop/soul_<place>_f|m with somebody on it, _0 with only the lamp left, soul_up_f|m on the rope, soul_lamp and soul_lamp_off for the turns.
// this.so: { id, art, sex, wy, c, t (turns left), st, sink (how far under), say }. Nobody can tap it: pickAt does not know it, a finger there means the square.
// v.wear: { ks: pictures, r: worth }. It hangs at his side, asleep or awake, and flies to you when he falls.
const SOULW = 1.98,
  SOULD = [0.62, 0.36, 0.21, 0.07],
  WORTH = [[0.75, 0.72, 0.64], [0.7, 0.82, 0.92], [1, 0.76, 0.26], [1, 0.46, 0.16], [0.72, 1, 1]];
{
  const P = Field.prototype,
    was = {};
  for (const k of ['unit', 'start', 'rest', 'standing', 'still', 'run', 'shoreFx', 'text', 'paint', 'apart', 'stop']) was[k] = P[k];
  const under = o => (o.st === 'lost' ? 1.02 : SOULD[clamp(o.t, 0, 3)]);
  Object.assign(P, {
    // ---------- as the rules have it: at the start, after every turn and when a turn is taken back ----------
    soulIs(s, now) {
      const o = this.so;
      if (!s || (s.st === 'lost' && !(o && o.id === s.id))) return void (this.so = null);
      if (!o || o.id !== s.id || o.wy !== s.y || o.c !== s.c) {
        this.so = { ...s, thing: 1, k: 'soul', wy: s.y, t0: this.t, ph: 1.7, sink: 0, fd: 0, tt: -9 };
        this.so.sink = under(this.so) + (now ? 0 : 0.3);
        for (const k of ['lamp', 'lamp_off']) ART.get('prop/soul_' + k);
        this.first(['prop/soul_up_' + s.sex, `prop/soul_${s.art}_0`, `prop/soul_${s.art}_${s.sex}`]);
      } else {
        if (o.st !== s.st) o.up = o.end = null;
        o.t = s.t;
        o.st = s.st;
      }
    },
    // pictures wanted before the rest of what the map needs; the last of them soonest
    first(L) {
      if (this.pre) this.pre = [...L.filter(k => !this.g?.T.has(k)).reverse(), ...this.pre.filter(k => !L.includes(k))];
    },
    unit(u, still) {
      const n = was.unit.call(this, u, still);
      if (n.wear) this.first(n.wear.ks.slice(0, 1));
      return n;
    },
    start(v) {
      this.so = this.line = null;
      was.start.call(this, v);
      this.soulIs(v.soul, 1);
    },
    rest(w) {
      was.rest.call(this, w);
      const o = this.so;
      if (!(o && w.soul && o.id === w.soul.id && o.st === w.soul.st && o.t === w.soul.t)) this.soulIs(w.soul, 1);
    },
    // ---------- drawn like everything that stands there ----------
    standing(L) {
      const o = this.so,
        off = this.off - this.oy;
      const n = L.length;
      was.standing.call(this, L);
      if (o) {
        for (let i = L.length - 1; i >= n; i--) if (L[i].k === 'rock' && L[i].wy === o.wy && L[i].c === o.c) L.splice(i, 1); /* the rock there is what they climbed on: it is under it now */
        const r = o.wy + off;
        if (r > -3.2 && r < ROWS + 1.2 && !(o.end > 2.6)) {
          o.y = r;
          o.lay = clamp(Math.floor(r + 0.4), 0, ROWS - 1) + 1;
          o.key = o.lay * 100 + 0.15 - (r < 0 ? 1 - r * 0.05 : 0);
          L.push(o);
          if (o.up > 0.3 && o.up < 3) L.push((this.sup = { thing: 1, k: 'soulup', o, lay: o.lay, key: o.key + 90 }));
        }
      }
      for (let i = 0; i < n; i++) {
        const v = L[i];
        if (!v.wear || v.dead || v.leave || v.in < 0.6) continue;
        const w = v.wo || (v.wo = { thing: 1, k: 'worn', v });
        w.lay = v.lay;
        w.key = v.key + 0.004;
        L.push(w);
      }
    },
    // one picture put among the others, with the light, the air and the water of the place on it
    soulPut(G, B, ks, x, y, S, lay, o) {
      let t = null,
        k;
      for (k of ks) if ((t = G.pic(k, () => artPx(k)))) break;
      if (!t || this.rn >= G.PN) return 0;
      if (!G.M.has(k)) G.card(k);
      const h = HD,
        q = this.rw[this.rn],
        i = this.rn++ * RW * 4,
        m = o.rim || [0, 0, 0];
      q.t = t;
      q.m = G.M.get(k);
      q.r = lay;
      h.fill(0);
      h[0] = x;
      h[1] = y;
      h[2] = S;
      h[3] = o.sink || 0;
      h[4] = 1;
      h[5] = Math.log2(t.w / 62);
      h[6] = 1;
      h[7] = o.ph || 0;
      h[8] = o.sx || 1;
      h[9] = o.sy || 1;
      h[10] = o.lean || 0;
      h[18] = o.br || 1;
      h[19] = o.a ?? 1;
      h[20] = m[0];
      h[21] = m[1];
      h[22] = m[2];
      h[23] = o.rimK || 0;
      h[28] = B.fog[0];
      h[29] = B.fog[1];
      h[30] = B.fog[2];
      h[31] = o.haze || 0;
      h[32] = h[33] = h[34] = 1;
      h[35] = o.foot ?? 0.88;
      h[40] = o.sink > 0.001 ? 1 : 0;
      h[42] = o.wet || 0;
      h[45] = o.lit || 0;
      if (o.lit) h[46] = 0.3, h[47] = -0.2;
      G.pa.set(h, i);
      for (let j = 0; j < 8; j++) G.pa[i + RH * 4 + j] = j === 0 || j === 5 ? 1 : 0;
      return 1;
    },
    still(G, p, B) {
      if (p.k === 'worn') return this.wornAt(G, p.v, B);
      if (p.k === 'soulup') return this.soulUp(G, p.o, B);
      if (p.k !== 'soul') return was.still.call(this, G, p, B);
      const q = this.soulAt(p),
        far = clamp(1 - p.y / (ROWS - 1), 0, 1),
        bob = this.cm || p.st === 'lost' ? 0 : Math.sin(this.t * 1.1 + p.ph);
      this.soulPut(G, B, [`prop/soul_${p.art}_${p.st === 'safe' && !(p.up < 0.42) ? '0' : p.sex}`, `prop/soul_${p.art}_${p.sex}`], q.x, q.y, q.S, p.lay, {
        sink: Math.max(0.002, p.sink + bob * 0.008),
        lean: bob * 0.022 + (p.st === 'lost' ? 0.16 * sm(0, 1.6, p.end || 0) : 0),
        a: clamp((this.t - p.t0) * 3, 0, 1) * (1 - p.fd),
        lit: p.st === 'wait' ? 0.75 : 0,
        br: 1.15 + (p.y - 3) * 0.022,
        rim: [1, 0.72, 0.36],
        rimK: p.st === 'wait' ? 0.9 + 0.35 * Math.sin(this.t * 2.6) : 0,
        haze: Math.min(0.7, 0.03 + far * far * 0.15 + (p.y < 0 ? 0.14 - p.y * 0.2 : 0)),
        wet: 0.13,
        ph: p.ph
      });
    },
    soulAt(o) {
      const p = this.at(o.wy - this.oy, o.c - this.ox),
        S = p.s * SOULW;
      return { x: p.x, y: p.y + p.s * 0.24, s: p.s, S, top: p.y + p.s * 0.24 - S * (0.8 - o.sink) };
    },
    soulBox(z) {
      const o = this.so;
      if (o.st !== 'wait') return [];
      const q = this.soulAt(o);
      return [{ x0: q.x - q.S * 0.27, x1: q.x + q.S * 0.2, y0: q.top - 24 * z, y1: q.top + q.S * 0.42, k: 5 }];
    },
    // up the rope: a moment to take hold, then quicker and quicker, into the light
    soulUp(G, o, B) {
      const q = this.soulAt(o),
        u = clamp((o.up - 0.5) / 1.9, 0, 1),
        y0 = q.y - q.S * (0.36 - o.sink * 0.6),
        y = lerp(y0, -q.S * 0.15, u * u * (1.6 - 0.6 * u)),
        x = q.x - q.S * 0.02 + (this.cm ? 0 : Math.sin(o.up * 2.6) * q.S * 0.03 * (1 - u));
      o.ux = x;
      o.uy = y;
      this.soulPut(G, B, ['prop/soul_up_' + o.sex], x, y, q.S, o.lay, { lean: this.cm ? 0 : Math.sin(o.up * 2.6 + 0.6) * 0.03, a: clamp((o.up - 0.32) * 7, 0, 1) * (1 - sm(0.86, 1, u)), br: 1.05 + u * 0.5, rim: [1, 0.8, 0.5], rimK: 0.4 + u, ph: 1 });
    },
    // the prize: over his head, big, in a light of its own, for as long as nothing else has to stand there; at his side once he has a sign over him or somebody close behind him
    wornAt(G, v, B) {
      const o = this.place(v),
        low = LOW[v.ty] || v.slk > 0.5,
        s = o.p.s,
        side = !v.boss && (this.I.pv?.get(v.id) || (this.I.sign?.get(v.id)?.to && v.slk < 0.5) || [...this.V.values()].some(u => u !== v && !u.dead && !u.leave && v.y - (u.y + u.h - 1) > 0 && v.y - (u.y + u.h - 1) <= 1 && u.c <= v.c && u.c + u.w > v.c)) ? 1 : 0;
      v.wk = v.wk == null ? side : v.wk + (side - v.wk) * Math.min(1, this.rdt * 7);
      const k = v.wk,
        S = v.boss ? this.geo.cw * 1.12 : lerp(Math.max(48, s * 1.02), Math.max(38, s * 0.8), k),
        f = this.cm ? 0 : Math.sin(this.t * 1.5 + v.ph),
        out = o.p.x > this.R.x + this.R.w * 0.72 ? -1 : 1,
        top = Math.max(this.R.y + S * 0.3, o.y - o.S * (low ? 0.56 : 0.84) - S * 0.32),
        x = v.boss ? o.p.x + o.S * 0.3 : o.p.x + out * lerp(0, s * 0.5, k),
        y = (v.boss ? o.y - o.S * 0.5 : lerp(top, o.y - o.S * (low ? 0.36 : 0.46), k)) + f * S * 0.04,
        c = WORTH[v.wear.r] || WORTH[1];
      v.wx = x;
      v.wy_ = y;
      v.wS = S;
      this.soulPut(G, B, v.wear.ks, x, y, S, v.lay, { foot: 0.5, lean: f * 0.05, rim: c, rimK: 1.7 + 0.5 * f, br: 1.4, a: v.in, ph: v.ph });
    },
    // ---------- light, water, glints ----------
    shoreFx(dt) {
      was.shoreFx.call(this, dt);
      const X = this.FX,
        o = this.so,
        T = this.t;
      if (o) {
        const to = under(o);
        if (o.up != null) o.up += dt;
        if (o.end != null) o.end += dt;
        o.sink = o.st === 'lost' ? Math.min(1.02, o.sink + dt * (o.end > 0.35 ? 0.5 : 0.08)) : o.sink + (to - o.sink) * (1 - Math.pow(0.12, dt));
        const q = this.soulAt(o),
          s = q.s,
          y = q.y - s * 0.05,
          f = 0.86 + 0.09 * Math.sin(T * 2.3) + 0.05 * Math.sin(T * 7.1),
          on = o.st === 'lost' ? 1 - sm(0.9, 1.9, o.end || 0) : 1,
          a = clamp((T - o.t0) * 3, 0, 1);
        // the water they are in, dark and moving, whatever the ground of the place is
        X.spr(LG, A.GLOW, q.x, y, s * 2.5, s * 0.98, 0, [0.006, 0.026, 0.034], 1, 0.96 * a, 1);
        X.spr(LG, A.GLOW, q.x, y - s * 0.06, s * 1.7, s * 0.6, 0, [0.004, 0.014, 0.02], 1, a, 1);
        if (!this.cm)
          for (let i = 0; i < 2; i++) {
            const k = (T * 0.34 + i * 0.5) % 1;
            X.ring(LG, q.x, y, s * (0.5 + k * 0.62), [0.4, 0.66, 0.68], Math.sin(k * 3.14) * 0.34 * a, 0.88, 0.03, 0.2, 0.36);
          }
        // the lamp in their hand, waved a little; its light goes with it under the water
        const w = this.cm ? 0 : Math.sin(T * 3.1) * s * 0.05,
          lx = o.up > 0.42 ? (o.ux ?? q.x) - q.S * 0.16 : q.x - q.S * 0.13 + w,
          ly = o.up > 0.42 ? (o.uy ?? q.y) - q.S * 0.34 : q.y - q.S * (0.62 - o.sink);
        if (on > 0) {
          X.light(lx, Math.min(ly, y), s * 2.6, LAMP, 1.15 * f * on * a);
          if (o.st === 'wait') X.ring(LG, q.x, y, s * (0.75 + 0.5 * ((T * 0.45) % 1)), [1, 0.72, 0.34], 0.8 * (1 - ((T * 0.45) % 1)) * a, 0.88, 0.05, 0.3, 0.5);
          X.spr(LF, A.GLOW, lx, Math.min(ly, y - 2), s * 0.62, s * 0.62, 0, LAMP, 0.62 * f * on * a, 1);
          if (o.st === 'wait' && Math.random() < dt * 1.6) X.motes(lx, ly, 1, 20, [1, 0.76, 0.4], { s: 0.6, l: LF });
        }
        if (o.st === 'lost' && o.end > 0.5 && o.end < 2.9 && Math.random() < dt * 9) X.p({ x: q.x + rnd(-0.3, 0.3) * s, y: y + rnd(-3, 3), vy: rnd(-16, -4), m: rnd(0.4, 0.8), s: rnd(5, 10), cell: A.BUBBLE, c: [0.62, 0.82, 0.84], k: 0.8, l: LF });
        if (o.up != null && o.up < 3.1) {
          const u = o.up,
            k = Math.min(1, u * 3) * (1 - sm(2.5, 3.1, u)),
            r = this.rp || (this.rp = new Float32Array(6)),
            hx_ = (u > 0.32 ? (o.ux ?? q.x) : q.x) + q.S * 0.055,
            hy = u > 0.32 ? (o.uy ?? q.y) - q.S * 0.78 : lerp(-20, q.y - q.S * 0.55, eo(clamp(u / 0.32, 0, 1)));
          X.g.L[LG].q(q.x - s * 0.5, -10, q.x + s * 0.5, -10, q.x + s * 1.1, y + s * 0.2, q.x - s * 1.1, y + s * 0.2, 0, 0, 1, 1, 1.1 * k, 0.78 * k, 0.42 * k, 0.8, M.SHAFT, 0.3, 0, 0);
          X.light(q.x, this.geo.top, s * 3.2, LAMP, 0.8 * k);
          r[0] = q.x + s * 0.12;
          r[1] = -24;
          r[2] = (r[0] + hx_) / 2;
          r[3] = hy / 2;
          r[4] = hx_;
          r[5] = hy;
          if (hy > 0) X.strip(o.lay, r, () => s * 0.026, () => 1 - sm(2.4, 2.8, u), [0.62, 0.46, 0.27], M.TENDRIL, -0.95, 0.4, 0.1);
        }
      }
      // what a leader has on him hangs in a small light in the colour of its worth, and catches it now and then
      for (const v of this.V.values()) {
        if (!v.wear || v.dead || v.leave || v.in < 0.6 || v.wx == null) continue;
        const c = WORTH[v.wear.r] || WORTH[1],
          S = v.wS,
          p = this.at(v.Y, v.X),
          l = this.layerOf(v),
          f = this.cm ? 1 : 0.9 + 0.1 * Math.sin(T * 2.1 + v.ph),
          up = 1 - (v.boss ? 1 : v.wk || 0);
        X.light(v.wx, v.wy_, S * 2, c, 1.1 * f);
        X.spr(LG, A.GLOW, p.x, p.y + p.s * 0.04, p.s * 2.3, p.s * 1.05, 0, c, 1.05 * f, 1);
        X.ring(LG, p.x, p.y + p.s * 0.04, p.s * 0.54, c, 0.9 * f, 0.86, 0.06, 0.4, 0.62);
        X.spr(l, A.GLOW, v.wx, v.wy_, S * 1.9, S * 1.9, 0, c, 0.62 * f, 1);
        if (up > 0.05) X.g.L[l].q(v.wx - S * 0.16, v.wy_ - S * 1.5, v.wx + S * 0.16, v.wy_ - S * 1.5, v.wx + S * 0.62, v.wy_ + S * 0.62, v.wx - S * 0.62, v.wy_ + S * 0.62, 0, 0, 1, 1, ...c, 0.4 * up * f, M.SHAFT, 0.3, 0, 0);
        const k = (T * 0.55 + v.ph) % 1;
        if (k < 0.34 && !this.cm) X.spr(LF, A.FLARE, v.wx + S * 0.2, v.wy_ - S * 0.22, S * 1.35 * Math.sin((k / 0.34) * 3.14), S * 1.35 * Math.sin((k / 0.34) * 3.14), 0.4 + k * 2, c, 2.1, 1);
        if (!this.cm && Math.random() < dt * 2.4) X.motes(v.wx, v.wy_, 1, 24, c, { s: 0.7, l: LF });
      }
    },
    apart() {
      was.apart.call(this);
      // a chest that has been walked past goes out of sight: nothing that can be touched lies under the words
      for (const p of this.gp) if (p.k === 'chest') p.fd = clamp((p.fd || 0) + (p.wy >= this.top + ROWS ? 1 : -1) * this.rdt * 4, 0, 1);
      const o = this.so;
      if (!o) return;
      const hid = [...this.V.values()].some(v => !v.dead && !v.leave && v.y + v.h - 1 <= o.wy && v.y + v.h - 1 >= o.wy - 1 && Math.abs(v.c + (v.w - 1) / 2 - o.c) < 0.9);
      o.fd += ((hid && o.st !== 'lost' ? 0.42 : 0) - o.fd) * Math.min(1, this.rdt * 8);
    },
    // ---------- what happens ----------
    run(e) {
      if (e.t === 'loot' && e.ks && this.g) this.wornFly(e);
      if (e.t !== 'soul') return was.run.call(this, e);
      let w = 0;
      if (!this.so || this.so.id !== e.id) this.soulIs({ ...e.o, t: e.left, st: 'wait' }, 0);
      const o = this.so,
        X = this.FX;
      if (o) {
        const q = this.soulAt(o),
          pan = { x: q.x / this.W };
        if (e.st === 'wait') {
          if (e.left < o.t) {
            o.tt = this.t;
            sfx('a_drip', { v: 2, ...pan });
            if (this.g) X.shock(q.x, q.y, q.s * 1.1, [0.4, 0.66, 0.7], 0.6, 0.5, 0.05, 0.3);
            w = 160;
          } else {
            o.say = e.say;
            o.st0 = this.t;
            sfx('a_cry', { v: 1.1, ...pan });
            if (this.g) X.ev(1.2, k => X.light(q.x, q.y - q.S * 0.4, q.s * 3, LAMP, 0.7 * Math.sin(k * 3.14)));
            w = 420;
          }
          o.t = e.left;
        } else if (e.st === 'safe') {
          o.st = 'safe';
          o.up = 0;
          o.say = '';
          this.line = { s: e.line, t: 0, d: 3.4, c: '#ffd694' };
          sfx('a_chime', { v: 1.3, ...pan });
          sfx('shrine', { v: 0.8 });
          w = 520;
        } else {
          e.hush?.();
          o.st = 'lost';
          o.t = 0;
          o.end = 0;
          o.tt = this.t;
          o.say = '';
          this.line = { s: e.line, t: -1.3, d: 3, c: '#a9c4c8' };
          w = 1500;
        }
      }
      this.wait += this.cm ? w * 0.6 : w;
      this.on(e);
    },
    wornFly(e) {
      let im = null;
      for (const k of e.ks) if ((im = ART.get(k))) break;
      if (!im) return;
      const v = this.V.get(e.id),
        m = this.meAt(),
        a = this.at(e.y, e.c),
        U = this.geo.cw;
      this.fly.push({ im, t: -0.12, d: this.cm ? 0.4 : 0.85, x0: v?.wx ?? a.x, y0: v?.wy_ ?? a.y - U * 0.4, x1: m.x, y1: m.y - m.S * 0.45, s0: U * 0.5, s1: U * 0.44, arc: this.cm ? 0 : 1.25, r0: -0.2, r1: 0.35, end: () => { const p = this.meAt(), c = WORTH[e.r] || WORTH[1]; if (!this.g) return; this.FX.lum(p.x, p.y - p.S * 0.4, U * 1.7, c, 1.1, 0.6); this.FX.sparks(p.x, p.y - p.S * 0.4, 14, 240, c); sfx('got'); } });
    },
    // the squares next to them, in their lamp's own light
    paint(I = {}) {
      was.paint.call(this, I);
      const L = I.near;
      if (!L?.length || !this.mcv) return;
      const x = this.mcv.getContext('2d'),
        Q = PQ;
      for (const [y, q] of L) {
        const c = q - (this.left || 0),
          r = y - this.top;
        if (c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
        const X = c * Q,
          Y = r * Q;
        x.fillStyle = 'rgba(255,190,104,.13)';
        x.fillRect(X + 5, Y + 5, Q - 10, Q - 10);
        x.strokeStyle = 'rgba(255,206,132,.8)';
        x.lineWidth = 4;
        x.beginPath();
        for (const [a, b, i, j] of [[8, 8, 1, 1], [Q - 8, 8, -1, 1], [8, Q - 8, 1, -1], [Q - 8, Q - 8, -1, -1]]) {
          x.moveTo(X + a, Y + b + j * 17);
          x.lineTo(X + a, Y + b);
          x.lineTo(X + a + i * 17, Y + b);
        }
        x.stroke();
      }
    },
    // ---------- over the picture: three lamps, one for each turn; what they call; a name ----------
    text(dt) {
      was.text.call(this, dt);
      const x = this.x,
        d = this.d;
      if (this.open) return;
      x.setTransform(d, 0, 0, d, 0, 0);
      x.textAlign = 'center';
      const z = this.big_(),
        o = this.so;
      if (o && o.st === 'wait' && !(o.y < -0.4)) {
        const q = this.soulAt(o),
          s = 25 * z,
          Y = Math.max(this.R.y + 6 * z, q.top - 13 * z),
          on = ART.get('prop/soul_lamp'),
          off = ART.get('prop/soul_lamp_off');
        if (on && off)
          for (let i = 0; i < 3; i++) {
            const lit = i < o.t,
              k = i === o.t ? clamp((this.t - o.tt) * 1.3, 0, 1) : 1,
              X = q.x + (i - 1) * s * 0.74;
            if (lit || k < 1) {
              const g = x.createRadialGradient(X, Y, 1, X, Y, s * 0.75);
              g.addColorStop(0, 'rgba(255,176,84,.5)');
              g.addColorStop(1, 'rgba(255,160,70,0)');
              x.globalAlpha = lit ? 1 : 1 - k;
              x.fillStyle = g;
              x.fillRect(X - s, Y - s, s * 2, s * 2);
            }
            x.globalAlpha = 1;
            const y = Y - s * 0.62 + (this.cm ? 0 : Math.sin(this.t * 1.7 + i) * 1.2);
            x.drawImage(off, X - s * 0.6, y, s * 1.2, s * 1.2);
            if (lit || k < 1) {
              x.globalAlpha = lit ? 1 : 1 - k;
              x.drawImage(on, X - s * 0.6, y, s * 1.2, s * 1.2);
            }
            x.globalAlpha = 1;
          }
        const a = this.t - (o.st0 ?? -99);
        if (o.say && a < 4.4) this.speech(x, o.say, q.x, Y - s * 0.75, z, Math.min(1, a * 5, (4.4 - a) * 3));
      }
      const g = this.I.tag,
        v = g && this.V.get(g.id);
      if (v && !v.dead && !v.leave && v.in > 0.4 && !(v.slk > 0.5)) {
        const p = this.place(v),
          b = !this.busy() && this.sl?.L.find(q => q.u?.v === v),
          y = Math.max(this.R.y + 10 * z, Math.min(p.y - p.S * (LOW[v.ty] ? 0.74 : 0.93) - 7 * z, b ? b.y0 - 5 * z : 1e9)),
          t0 = v.tg0 ?? (v.tg0 = this.t);
        x.font = `700 ${Math.round(14.5 * z)}px ${FG}`;
        x.lineWidth = 4;
        x.strokeStyle = 'rgba(3,9,11,.92)';
        const X = clamp(p.p.x, this.R.x + x.measureText(g.n).width / 2 + 3, this.R.x + this.R.w - x.measureText(g.n).width / 2 - 3);
        x.strokeText(g.n, X, y);
        x.fillStyle = '#c4e6e6';
        x.fillText(g.n, X, y);
        const a = this.t - t0;
        if (g.say && a < 5) this.speech(x, g.say, p.p.x, y - 15 * z, z, Math.min(1, a * 4, (5 - a) * 3), 1);
      }
      const w = this.I.prize,
        wv = w && this.V.get(w.id);
      if (wv && !wv.dead && !wv.leave && wv.wx != null && wv.in > 0.6) this.speech(x, w.s, wv.wx, wv.wy_ - wv.wS * 0.46, z, 1);
      const l = this.line;
      if (l) {
        l.t += this.rdt;
        const a = Math.min(1, l.t * 2.6, (l.d - l.t) * 2);
        if (l.t >= l.d) this.line = null;
        else if (a > 0) {
          let f = Math.min(25 * z, this.R.w * 0.062);
          x.font = `700 ${f}px ${FG}`;
          const w = x.measureText(l.s).width;
          if (w > this.R.w * 0.9) x.font = `700 ${(f *= (this.R.w * 0.9) / w)}px ${FG}`;
          const X = this.R.x + this.R.w / 2,
            Y = this.R.y + this.R.h * (o && o.y < 3.5 ? 0.8 : 0.17);
          this.soft(x, X, Y - f * 0.3, Math.min(this.R.w * 0.62, w * 0.8 + 40), f * 2.1, 0.82 * a);
          x.globalAlpha = a;
          x.lineWidth = 4;
          x.strokeStyle = 'rgba(3,9,11,.8)';
          x.strokeText(l.s, X, Y);
          x.fillStyle = l.c;
          x.fillText(l.s, X, Y);
          x.globalAlpha = 1;
        }
      }
    },
    speech(x, s, X, Y, z, a, cold) {
      x.font = `600 ${Math.round(13.5 * z)}px ${FN}`;
      const most = Math.min(this.R.w * 0.72, 250 * z),
        L = [''];
      for (const w of s.split(' ')) {
        const t = L[L.length - 1] + (L[L.length - 1] ? ' ' : '') + w;
        if (x.measureText(t).width > most) L.push(w);
        else L[L.length - 1] = t;
      }
      const lh = 17 * z,
        w = Math.max(...L.map(t => x.measureText(t).width)) + 18 * z,
        h = L.length * lh + 9 * z,
        /* never over a sign, a figure or a life bar: to one side, over or under, where the least is hidden */ S = [...(this.busy() ? [] : this.sl?.L || []), ...(this.busy() ? [] : this.sl?.hard || [])];
      let cx = 0,
        y = 0,
        least = 1e9;
      for (const dx of [0, -0.5, 0.5, -1, 1])
        for (const dy of [0, -h, h * 0.6, h * 1.4, h * 2.2]) {
          const a = clamp(X + dx * w, this.R.x + w / 2 + 4, this.R.x + this.R.w - w / 2 - 4),
            b = clamp(Y - h + dy, this.R.y - 2, this.R.y + this.R.h - h);
          let c = Math.hypot(a - X, b + h - Y) * 0.5;
          for (const q of S) c += Math.max(0, Math.min(a + w / 2, q.x1) - Math.max(a - w / 2, q.x0)) * Math.max(0, Math.min(b + h, q.y1) - Math.max(b, q.y0)) * 0.5;
          if (c < least) [least, cx, y] = [c, a, b];
        }
      x.globalAlpha = a;
      x.fillStyle = cold ? 'rgba(7,24,28,.95)' : 'rgba(26,15,6,.95)';
      x.strokeStyle = cold ? 'rgba(150,206,208,.6)' : 'rgba(243,181,97,.75)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.roundRect(cx - w / 2, y, w, h, 6);
      x.fill();
      x.stroke();
      x.fillStyle = cold ? '#cfe8e8' : '#ffe6bd';
      L.forEach((t, i) => x.fillText(t, cx, y + lh * (i + 0.8) + 3 * z));
      x.globalAlpha = 1;
    }
  });
}
