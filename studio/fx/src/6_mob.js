// ================= 12.0: companies. Kegs, hatches, the captain's pennant, who is caught between, the name of a company when it wakes =================
// The rules are fight.js. c.js gives with the units: prop (a keg), fuse (it burns), cap (the sign of his order, '' without one). With start(v): hatch [[y, c]].
// In I: hats [{ y, c, now, n, of, us }] hatches somebody comes up through next turn (n: turns he has been held down, us: one of yours stands on it), pin [[a, b]] the two squares you are caught between,
// burn [[y, c]] what a card would set on fire, blast [[y, c]] where a keg would hurt. Pictures: studio/art/props/hatch.py, pennon.py; prop/keg.
RIGS.keg = { t: [.2, .08, .2, .4], way: 'cast', gait: 'still', sp: 6, die: 'burst', wt: 0.9, b: ['hip -1 40 50 88 50 60  50 88 50 60'] };
TALL.keg = 1.45;
{
  const P = Field.prototype,
    was = {},
    KEG = v => v.ty === 'keg',
    HOT = [1, 0.5, 0.18],
    FLAME = new Path2D(IC.flame);
  for (const k of ['start', 'unit', 'unseen', 'rest', 'look', 'foes', 'standing', 'still', 'shoreFx', 'planFx', 'run', 'paint', 'text', 'show', 'lines', 'bar', 'barBox']) was[k] = P[k];
  Object.assign(P, {
    signOf: k => SG[k] || SG.blade, // for the plate over the board (c.js)
    start(v) {
      this.hx = (v.hatch || []).map(([y, c]) => ({ thing: 1, k: 'hatch', wy: y, c, ph: y * 1.7 + c, sh: 0, on: 0 }));
      this.co = this.pf = null;
      this.HL = 0;
      this.snares(v.traps);
      was.start.call(this, v);
      this.first([...(this.hx.length ? ['prop/hatch', 'prop/hatch_on'] : []), ...(v.units.some(u => u.cap != null) ? ['prop/pennon'] : []), 'prop/keg']);
      for (const k of ['hatch', 'hatch_on', 'pennon', 'keg']) ART.get('prop/' + k);
    },
    unit(u, still) {
      const n = was.unit.call(this, u, still);
      if (u.cap != null) this.first(['prop/pennon']);
      return n;
    },
    // its picture is no monster's: waited for under that name it would stand unseen for four seconds
    unseen(v) {
      return !KEG(v) && was.unseen.call(this, v);
    },
    // eel traps (15.0). L: their squares as keys. They lie flat, under whoever stands there
    snares(L) {
      const old = this.sn || [];
      this.sn = (L || []).map(k => old.find(p => p.n === k) || { thing: 1, k: 'eeltrap', n: k, wy: Math.floor(k / this.wd), c: k % this.wd, t0: this.t || 0 });
      if (this.sn.length) this.first(['prop/eeltrap']);
    },
    rest(w) {
      was.rest.call(this, w);
      if (w.traps) this.snares(w.traps);
      for (const u of w.units) {
        const v = this.V.get(u.id);
        if (v) Object.assign(v, { fuse: u.fuse, cap: u.cap });
      }
    },
    look(G, ty, atk) {
      if (ty !== 'keg') return was.look.call(this, G, ty, atk);
      const t = G.pic('prop/keg', () => artPx('prop/keg'));
      return t ? { t, m: G.M.get('prop/keg'), k: 1 } : null;
    },
    // a keg is nobody: it does not strike, and the turn is not quicker or slower for it
    foes() {
      return was.foes.call(this).filter(v => !v.prop);
    },
    // ---------- what is put among the bodies: grates first, under everything; a pennant just behind whoever carries it ----------
    standing(L) {
      const n = L.length;
      was.standing.call(this, L);
      for (let i = 0; i < n; i++) {
        const v = L[i];
        if (v.cap == null || v.dead || v.leave || v.in < 0.5) continue;
        const w = v.pn || (v.pn = { thing: 1, k: 'pennon', v });
        w.lay = v.lay;
        w.key = v.key - 0.004;
        L.push(w);
      }
      for (const p of [...(this.hx || []), ...(this.sn || [])]) {
        const r = p.wy - this.oy + this.off;
        if (r < -2.2 || r > ROWS + 0.2) continue;
        p.y = r;
        p.lay = 0;
        p.key = r - 50;
        L.push(p);
      }
    },
    still(G, p, B) {
      if (p.k === 'pennon') return this.pennon(G, p.v, B);
      if (p.k === 'eeltrap') {
        const q = this.at(p.wy, p.c),
          z = this.cm ? 1 : Math.min(1, (this.t - p.t0) * 5);
        return this.soulPut(G, B, ['prop/eeltrap'], q.x, q.y + q.s * 0.2, q.s * 0.86 * (0.6 + 0.4 * z), 0, { br: 1.05, rim: [0.6, 0.9, 0.4], rimK: 0.3, a: z, haze: 0.04 });
      }
      if (p.k !== 'hatch') return was.still.call(this, G, p, B);
      const r = p.wy + this.off,
        a = this.geo.yr(Math.max(-3, r + 0.03)),
        q = this.at(p.wy, p.c),
        b = this.geo.yr(r + 0.97),
        S = q.s * 1.02,
        sy = (b - a) / (S * 0.66),
        rat = p.sh > 0 && !this.cm ? Math.max(0, Math.sin(this.t * 38 + p.ph)) * Math.min(1, p.sh * 2) : 0,
        far = clamp(1 - r / (ROWS - 1), 0, 1),
        o = { sy, br: 0.6 + 0.28 * p.on, haze: Math.min(0.7, 0.05 + far * far * 0.18 + (r < 0 ? 0.14 - r * 0.2 : 0)), a: r < -1 ? 1 + (r + 1) : 1, rim: HOT, rimK: 0 };
      this.soulPut(G, B, p.on > 0.35 ? ['prop/hatch_on', 'prop/hatch'] : ['prop/hatch'], q.x + rat * S * 0.012, b - rat * S * 0.05, S, 0, o);
    },
    // his staff stands at his shoulder, on the side where there is room, and away from what he has on him
    pennon(G, v, B) {
      const o = this.place(v),
        s = o.p.s,
        S = v.boss ? this.geo.cw * 2.2 : Math.max(s * 1.95, 88), /* on a phone too its sign can be read */
        right = v.wear ? o.p.x > this.R.x + this.R.w * 0.72 : o.p.x < this.R.x + this.R.w * 0.8 && !(this.hero && Math.abs(this.hero.X - v.X) < 0.5 && Math.abs(this.hero.Y - v.Y + 1) < 0.5), /* never before the shield at your side */
        d = right ? 1 : -1,
        x = o.p.x + d * (s * 0.2 + S * 0.17),
        y = o.p.y + s * 0.02,
        sw = this.cm ? 0 : Math.sin(this.t * 1.3 + v.ph) * 0.02;
      v.px = x + d * S * 0.015;
      v.py = y - S * 0.485;
      v.pS = S;
      this.soulPut(G, B, ['prop/pennon'], x, y, S, v.lay, { sx: d, lean: sw, br: 1.35, rim: [1, 0.72, 0.36], rimK: 0.35, a: Math.min(1, v.in * 1.5), ph: v.ph, haze: 0.03 });
    },
    // ---------- light and sparks ----------
    shoreFx(dt) {
      was.shoreFx.call(this, dt);
      const X = this.FX,
        T = this.t,
        H = new Map((this.I.hats || []).filter(h => h.now).map(h => [h.y * 100 + h.c, h]));
      for (const p of this.hx || []) {
        const r = p.wy + this.off,
          h = H.get(p.wy * 100 + p.c);
        p.on += ((h ? 1 : 0) - p.on) * Math.min(1, dt * 5);
        if (r < -1 || r > ROWS) continue;
        const q = this.at(p.wy, p.c),
          s = q.s;
        X.spr(LG, A.GLOW, q.x, q.y, s * 1.5, s * 0.9, 0, [0.004, 0.012, 0.018], 1, 0.3, 1);
        if (p.sh > 0) p.sh -= dt;
        if (p.on < 0.03) continue;
        // whoever is under it knocks, and lets it be, and knocks again
        const k = (T * 0.62 + p.ph) % 1;
        if (k < 0.3 && p.sh <= 0 && !this.busy()) p.sh = 0.34;
        const f = p.on * (0.85 + 0.15 * Math.sin(T * 7 + p.ph));
        X.light(q.x, q.y - s * 0.1, s * 1.7, HOT, 0.75 * f);
        X.spr(LG, A.GLOW, q.x, q.y, s * 1.25, s * 0.75, 0, HOT, 0.42 * f, 1);
        if (!this.cm && Math.random() < dt * 5) X.embers(q.x + rnd(-0.3, 0.3) * s, q.y, 1, 60, LC.fire, 0.8);
        if (!this.cm && Math.random() < dt * 1.5) X.puffs(q.x, q.y - s * 0.1, 1, 14, s * 0.35, [0.3, 0.2, 0.14], 0.35, { up: 30 });
      }
    },
    planFx(dt) {
      // a keg looks nowhere and guards nothing
      const K = [];
      for (const [id, v] of this.V) if (KEG(v)) K.push([id, v]);
      const slp = K.map(([, v]) => v.leave);
      K.forEach(([, v]) => (v.leave = v.leave || 1e-9));
      was.planFx.call(this, dt);
      K.forEach(([, v], i) => (v.leave = slp[i]));
      const X = this.FX,
        T = this.t;
      for (const [id, v] of K) {
        if (v.dead || v.in < 0.5) continue;
        const o = this.place(v),
          S = o.S,
          hot = v.fuse || v.st?.burn || String(this.fire0 || '').split(',').includes(String(v.y * this.wd + v.c));
        if (this.I.look === id) X.ring(LG, o.p.x, o.p.y, o.p.s * 0.5, [1, 0.7, 0.34], 0.9, 0.86, 0.08, 0.3, 0.72);
        X.light(o.p.x, o.y - S * 0.2, o.p.s * 0.8, LAMP, 0.22);
        if (!hot) continue;
        const f = 0.8 + 0.2 * Math.sin(T * 23 + v.ph),
          x = o.p.x + S * 0.02,
          y = o.y - S * 0.24;
        X.light(x, y, o.p.s * 1.9, LC.fire, 1.05 * f);
        X.spr(v.lay || LF, A.GLOW, x, y, S * 0.7 * f, S * 0.6 * f, 0, HOT, 0.8, 1);
        for (const i of [0, 1]) X.book(v.lay || LF, M.FLAME, x + (i ? 0.17 : -0.12) * S, y - S * (i ? 0.3 : 0.16), S * 0.34, S * 0.52, (T * 34 + i * 13) % 35, LC.fire, 0.95, 1.2, 0.1, i);
        if (!this.cm) {
          if (Math.random() < dt * 40) X.sparks(x + rnd(-0.05, 0.05) * S, y, 1, 170, LC.gold);
          if (Math.random() < dt * 5) X.puffs(x, y - S * 0.3, 1, 18, S * 0.3, [0.16, 0.14, 0.14], 0.5, { up: 46 });
        }
      }
    },
    // whoever touches the board has read it
    show(I) {
      if (this.co && (I.path || I.aim || I.look || I.can?.length)) this.co.d = Math.min(this.co.d, this.co.t + 0.25);
      was.show.call(this, I);
    },
    // ---------- the marks on the ground ----------
    paint(I = {}) {
      was.paint.call(this, I);
      if (!this.mcv || (!I.burn?.length && !I.blast?.length)) return;
      const x = this.mcv.getContext('2d'),
        Q = PQ,
        L = this.left || 0,
        T = this.top,
        on = ([y, c]) => y >= T && y < T + ROWS && c >= L && c < L + COLS;
      for (const [y, c] of (I.burn || []).filter(on)) {
        const X = (c - L) * Q,
          Y = (y - T) * Q,
          G = x.createRadialGradient(X + Q / 2, Y + Q / 2, 6, X + Q / 2, Y + Q / 2, Q * 0.7);
        G.addColorStop(0, 'rgba(255,150,54,.62)');
        G.addColorStop(1, 'rgba(255,92,24,.28)');
        x.fillStyle = G;
        x.fillRect(X, Y, Q, Q);
        x.save();
        x.translate(X + Q * 0.5 - 17, Y + Q * 0.5 - 17);
        x.scale(34 / 64, 34 / 64);
        x.lineWidth = 9;
        x.strokeStyle = 'rgba(30,8,0,.8)';
        x.stroke(FLAME);
        x.fillStyle = '#ffd08a';
        x.fill(FLAME, 'evenodd');
        x.restore();
      }
      const B = (I.blast || []).filter(on),
        S = new Set(B.map(p => p[0] * 100 + p[1]));
      this.mch = 1;
      if (this.chalked?.(x, B, 'lead', 'rgba(255,120,40,.13)', 1)) return; /* drawn on the stones like every other field that will be hit */
      x.fillStyle = 'rgba(255,120,40,.17)';
      for (const [y, c] of B) x.fillRect((c - L) * Q, (y - T) * Q, Q, Q);
      x.strokeStyle = 'rgba(255,158,84,.95)';
      x.lineWidth = 5;
      x.setLineDash([16, 10]);
      x.beginPath();
      for (const [y, c] of B) {
        const X = (c - L) * Q,
          Y = (y - T) * Q;
        for (const [a, b, x0, y0, x1, y1] of [[-1, 0, 0, 3, Q, 3], [1, 0, 0, Q - 3, Q, Q - 3], [0, -1, 3, 0, 3, Q], [0, 1, Q - 3, 0, Q - 3, Q]])
          if (!S.has((y + a) * 100 + c + b)) {
            x.moveTo(X + x0, Y + y0);
            x.lineTo(X + x1, Y + y1);
          }
      }
      x.stroke();
      x.setLineDash([]);
      this.mch = 1;
    },
    // ---------- over the picture ----------
    bar(x, v) {
      if (!KEG(v)) was.bar.call(this, x, v);
    },
    barBox(v, z) {
      if (!KEG(v)) return was.barBox.call(this, v, z);
      const p = this.at(v.Y, v.X);
      return { x0: p.x, x1: p.x, y0: p.y, y1: p.y, bar: v.id };
    },
    sign(x, v, calm_) {
      const pv = KEG(v) && calm_ && this.I.pv?.get(v.id);
      if (!pv) return;
      if (!pv.dead) return;
      const z = this.big_(),
        o = this.place(v);
      this.ico(x, 'burn', o.p.x, o.y - o.S * 0.86, (27 + Math.sin(this.t * 9) * 1.5) * z, '#ffb45e');
    },
    lines(x) {
      was.lines.call(this, x);
      // caught between two of them: two jaws on your square, each on the side it comes from
      const z = this.big_(),
        m = this.hero;
      for (const [a, b] of m ? this.I.pin || [] : [])
        for (const q of [a, b]) {
          const p = this.at(m.y, m.c),
            t = this.at(...q),
            y0 = p.y - p.s * 0.06,
            an = Math.atan2(t.y - p.y, t.x - p.x),
            k = p.s * 0.5 - (this.cm ? 0 : Math.max(0, Math.sin(this.t * 4.2)) * p.s * 0.05),
            X = p.x + Math.cos(an) * k,
            Y = y0 + Math.sin(an) * k * 0.8,
            w = p.s * 0.24,
            d = p.s * 0.17;
          x.save();
          x.translate(X, Y);
          x.rotate(an);
          x.lineCap = x.lineJoin = 'round';
          x.beginPath();
          x.moveTo(d * 0.9, -w);
          x.lineTo(d * 0.1, -w * 0.55);
          x.lineTo(-d, 0);
          x.lineTo(d * 0.1, w * 0.55);
          x.lineTo(d * 0.9, w);
          x.lineTo(d * 0.45, 0);
          x.closePath();
          x.lineWidth = 4.5 * z;
          x.strokeStyle = 'rgba(24,4,2,.9)';
          x.stroke();
          x.fillStyle = '#ff7d52';
          x.fill();
          x.lineWidth = 1.2 * z;
          x.strokeStyle = '#ffd9c2';
          x.stroke();
          x.restore();
        }
    },
    text(dt) {
      was.text.call(this, dt);
      if (this.open) return;
      const x = this.x,
        d = this.d,
        z = this.big_(),
        V = this.g?.view;
      x.setTransform(d, 0, 0, d, 0, 0);
      if (V) x.setTransform(d * V.z, 0, 0, d * V.z, d * (V.x + V.sx - V.x * V.z), d * (V.y + V.sy - V.y * V.z));
      // the sign of his order on the plate of his pennant
      for (const v of this.V.values()) {
        if (!v.cap || v.dead || v.leave || v.px == null || v.in < 0.5) continue;
        const s = Math.max(11, v.pS * 0.2);
        x.save();
        x.globalAlpha = Math.min(1, v.in * 1.5);
        x.translate(v.px - s / 2, v.py - s * 0.56);
        x.scale(s / 64, s / 64);
        x.lineWidth = 9;
        x.strokeStyle = 'rgba(20,9,2,.85)';
        x.stroke(sgp(v.cap));
        x.fillStyle = v.slk > 0.5 ? '#c9b184' : '#ffdf9e';
        x.fill(sgp(v.cap), 'evenodd');
        x.restore();
      }
      x.setTransform(d, 0, 0, d, 0, 0);
      x.textAlign = 'center';
      if (!this.busy())
        for (const h of this.I.hats || [])
          if (h.us && h.now) {
            const p = this.at(h.y, h.c),
              r = clamp(p.s * 0.17, 9, 13) * Math.min(z, 1.15),
              X = p.x - p.s * 0.4,
              Y = p.y + p.s * 0.02,
              left = h.of - h.n;
            // held down: how many turns more until he drowns. Never a skull: at your own feet it would be read as yours. Who it is, on a touch
            x.beginPath();
            x.arc(X, Y, r, 0, 7);
            x.fillStyle = 'rgba(14,8,4,.93)';
            x.fill();
            x.lineWidth = 1.8;
            x.strokeStyle = '#ffb27a';
            x.stroke();
            x.font = `700 ${Math.round(r * 1.4)}px ${FG}`;
            x.textBaseline = 'middle';
            x.fillStyle = '#ffe2c4';
            x.fillText(left, X, Y + 1);
            x.textBaseline = 'alphabetic';
          }
      this.company(x);
    },
    // a company wakes: its name, the order it is under, and what that means. Once, and out of the way
    company(x) {
      const b = this.co;
      if (!b) return;
      b.t += this.rdt;
      /* it is read before you may act, and gone soon after (words_, 6_say.js) */
      const a = b.gone ? 0 : Math.min(1, b.t * 4, (b.d - b.t) * 2.2);
      if (b.gone || b.t >= b.d) return void (this.co = null);
      if (a <= 0) return;
      const R = this.R,
        z = clamp(this.geo.cw / 48, 1, 1.5),
        most = Math.min(R.w * 0.9, 430 * z),
        X = R.x + R.w / 2,
        L = [''];
      let f = 29 * z;
      x.font = `700 ${f}px ${FG}`;
      const w0 = x.measureText(b.n).width;
      if (w0 > most) f *= most / w0;
      const fs = 14.5 * z;
      x.font = `600 ${fs}px ${FN}`;
      if (b.s) for (const w of b.s.split(' ')) (t => (L[L.length - 1] && x.measureText(t).width > most * 0.92 ? L.push(w) : (L[L.length - 1] = t)))((L[L.length - 1] + ' ' + w).trim());
      const row = 25 * z,
        up = b.way ? fs * 1.4 : 0,
        h = up + f * 1.1 + (b.o ? row + L.length * fs * 1.25 : 0),
        Y = (b.Y ?? (b.Y = this.free_(X, most, h))) + up, /* its box: nothing else is written there */
        e = eo(Math.min(1, b.t * 2.4));
      b.box = { x0: X - most * 0.47, x1: X + most * 0.47, y0: Y - up, y1: Y - up + h };
      x.save();
      this.soft(x, X, Y - up + h * 0.48, Math.min(R.w * 0.62, most * 0.72), h * 1.05, 0.95 * a);
      x.globalAlpha = a;
      x.textBaseline = 'alphabetic';
      x.lineJoin = 'round';
      const put = (s, y, font, col, lw = 4) => {
        x.font = font;
        x.lineWidth = lw;
        x.strokeStyle = 'rgba(3,7,9,.85)';
        x.strokeText(s, X, y);
        x.fillStyle = col;
        x.fillText(s, X, y);
      };
      x.save();
      x.translate(X, Y + f * 0.8);
      x.scale(1 + (1 - e) * 0.14, 1 + (1 - e) * 0.14);
      x.translate(-X, -Y - f * 0.8);
      put(b.n, Y + f * 0.8, `700 ${f}px ${FG}`, '#f6ecd6', 5);
      x.restore();
      if (up) put(b.way, Y - fs * 0.35, `600 ${fs}px ${FN}`, '#ffb27a', 3.5);
      if (b.o) {
        x.globalAlpha = a * clamp((b.t - 0.16) * 5, 0, 1);
        const y = Y + f * 1.1 + row * 0.62,
          i = 17 * z;
        x.font = `700 ${18 * z}px ${FG}`;
        const w = x.measureText(b.o).width;
        this.ico(x, b.ic, X - w / 2 - i * 0.75, y - 6 * z, i, '#ffcf85');
        put(b.o, y, `700 ${18 * z}px ${FG}`, '#f3b561');
        L.forEach((s, j) => put(s, y + fs * (1.35 + j * 1.25), `600 ${fs}px ${FN}`, '#e9dcc0', 3.5));
      }
      x.restore();
    },
    // where nobody stands, or as little as can be: the height for words so wide and so high
    free_(X, w, h, b = this.co) {
      const R = this.R,
        L = [...this.V.values()].filter(v => !v.dead && !v.leave && v.o?.p).map(v => ({ x0: v.o.p.x - v.o.S * 0.3, x1: v.o.p.x + v.o.S * 0.3, y0: v.o.y - v.o.S * 0.85, y1: v.o.y + 6, k: v.slk > 0.5 || v.prop ? 0.5 : 1 }));
      let best = 0,
        least = 1e9;
      for (let i = 0; i <= 14; i++) {
        const y = R.y + 4 + ((R.h - h - 10) * i) / 14;
        let c = Math.abs(i - 6) * 40;
        for (const q of L) c += Math.max(0, Math.min(X + w * 0.42, q.x1) - Math.max(X - w * 0.42, q.x0)) * Math.max(0, Math.min(y + h, q.y1) - Math.max(y, q.y0)) * q.k;
        if (c < least) [least, best] = [c, y];
      }
      if (b) b.over = least > w * h * 0.12;
      return best;
    },
    // ---------- what happens ----------
    run(e) {
      const X = this.FX,
        g = this.g,
        v = e.id != null ? this.V.get(e.id) : null,
        more = w => (this.wait += (this.cm ? w * 0.6 : w) * this.pc);
      if (v && KEG(v)) {
        if (e.t === 'hit' || e.t === 'tick') {
          v.hp = 0;
          sfx('block', { v: 0.6, rate: 0.7 });
          more(20);
          return this.on(e);
        }
        if (e.t === 'bump') return this.on(e);
        if (e.t === 'st') {
          v.fuse = 1;
          sfx('burn', { v: 1, rate: 1.5 });
          if (g) X.sparks(this.foot(v).x, this.foot(v).y - v.o.S * 0.3, 14, 260, LC.gold);
          more(60);
          return this.on(e);
        }
        if (e.t === 'die') {
          const p = this.foot(v);
          this.V.delete(v.id);
          if (g && e.why !== 'deep') {
            X.chunks(p.x, p.y - p.S * 0.3, 14, 420, [8, 9, 10], p.s * 0.4);
            X.lum(p.x, p.y - p.s * 0.3, p.s * 5, LC.fire, 1.5, 0.45);
            this.kick(14);
            if (!this.cm) this.flash = Math.max(this.flash, 0.16);
          } else if (g) X.spray(p.x, p.y, 'wet', 1);
          return this.on(e);
        }
      }
      switch (e.t) {
        case 'wake':
          if (e.n && !e.boss) {
            this.co = { n: e.n, o: e.on || '', ic: e.ic, s: e.os || '', way: e.way || '', t: -0.12, d: e.on ? 3.1 : e.way ? 2.6 : 1.7 };
            if (e.on) sfx('a_bell', { v: 0.7, rate: 0.75 });
            was.run.call(this, e);
            more(e.on ? 1250 : e.way ? 1000 : 380); /* a tap hastens it */
            return;
          }
          break;
        case 'broke': {
          // his pennant goes down, and it goes through all of them
          const p = v ? this.foot(v) : this.meAt(),
            U = this.geo.cw;
          this.co = null;
          sfx('stagger', { v: 1.1, rate: 0.7 });
          sfx('a_bell', { v: 1.2, rate: 0.55 });
          if (!this.cm && this.speed < 3 && this.rush === 1) this.slow = Math.max(this.slow, 0.5);
          this.kick(11);
          if (g) {
            const px = v?.px ?? p.x,
              py = v?.py ?? p.y - U;
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * TAU;
              X.p({ x: px + Math.cos(a) * U * 0.14, y: py + Math.sin(a) * U * 0.14, vx: Math.cos(a) * rnd(40, 170), vy: rnd(-230, -60), g: 640, m: rnd(0.6, 1), s: rnd(8, 16), s1: 7, cell: A.SHARD, c: [1, 0.7, 0.32], k: 1.3, r: a, vr: rnd(-9, 9), fl: p.y + 8 });
            }
            X.flash(px, py, U * 1.1, LC.gold, 1.2, 0.3, A.STAR);
            X.ev(0.9, k => X.ring(LG, p.x, p.y, U * (0.4 + eo(k) * 4.2), [1, 0.74, 0.36], (1 - k) * 1.1, 0.9, 0.05, 0.3, 0.7));
            for (const id of e.ids || []) {
              const t = this.V.get(id);
              if (t && !t.dead) X.after(0.12 + Math.hypot(t.Y - (v?.Y ?? t.Y), t.X - (v?.X ?? t.X)) * 0.05, () => t.B && ((t.B.jolt = 1.6), t.B.hit(rnd(-0.5, 0.5), 1.6, 0.9, 1)));
            }
          }
          if (v) v.cap = null;
          this.big(`${e.on} is over`, '#ffd98a', e.ids?.length ? 'Their captain is down. All of them are Weakened' : 'Their captain is down', 1);
          more(520);
          return this.on(e);
        }
        // half of his company are down: he turns to them, and a turn later he has them doing something else
        case 'told':
          if (v) {
            v.B.strike('cast');
            this.tell(v, 'new order next turn', '#ffb27a', 17);
            sfx('a_cry', { v: 0.8, rate: 0.7 });
            more(300);
          }
          return this.on(e);
        case 'act': {
          const p = v ? this.foot(v) : null;
          sfx('a_bell', { v: 1, rate: 0.62 });
          if (v) {
            v.cap = e.ic;
            v.B.strike('cast');
          }
          if (g && p) for (const i of [0, 1]) X.ev(0.9, k => X.ring(LG, p.x, p.y, p.s * (0.5 + eo(k) * 3), [1, 0.74, 0.36], (1 - k) * 1.1, 0.9, 0.05, 0.3, 0.7), i * 0.18);
          this.co = { n: e.on, o: '', ic: e.ic, s: '', way: 'The captain changes his order', t: -0.05, d: 1.9 };
          for (const id of e.ids || []) this.V.get(id)?.B?.hit(0, 0.6, 0.5, 1);
          more(1050);
          return this.on(e);
        }
        // Poison runs through the water it stands in: one ring from square to square, from whoever has most
        case 'trap':
          this.snares(e.L);
          sfx('step', { v: 0.8, rate: 0.7 });
          more(120);
          return this.on(e);
        case 'snap':
          this.snares(e.L);
          if (g) {
            const p = this.at(e.y, e.c);
            X.ev(0.5, k => X.ring(LF, p.x, p.y, p.s * (0.7 - eo(k) * 0.45), LC.dot, (1 - k) * 0.9, 0.9, 0.06, 0.4, 0.7));
          }
          sfx('block', { v: 0.8, rate: 0.8 });
          more(180);
          return this.on(e);
        case 'seep':
          if (g && v) {
            const o = this.foot(v);
            for (const [y, c] of e.L || []) {
              const p = this.at(y, c);
              X.ev(0.75, k => X.ring(LF, p.x, p.y, p.s * (0.15 + eo(k) * 0.45), LC.dot, (1 - k) * 0.8, 0.9, 0.06, 0.4, 0.7), Math.min(0.5, Math.hypot(p.x - o.x, p.y - o.y) / (this.geo.cw * 9)));
            }
          }
          sfx('step', { v: 0.7, rate: 0.6 });
          more(e.ids?.length ? 220 : 60);
          return this.on(e);
        case 'called':
          if (v) {
            v.B.strike('cast');
            this.tell(v, 'calls two more', '#ffb27a', 17);
            sfx('a_cry', { v: 0.9, rate: 0.8 });
            if (g) {
              const p = this.foot(v);
              for (const i of [0, 1]) X.ev(0.7, k => X.ring(LF, p.x, p.y - p.S * 0.6, p.s * (0.2 + eo(k) * 1.5), HOT, (1 - k) * 0.9, 0.9, 0.05, 0.4, 0.7), i * 0.16);
            }
            more(260);
          }
          return this.on(e);
        case 'coming':
          for (const h of this.hx || []) if ((e.L || []).some(q => q.p[0] === h.wy && q.p[1] === h.c)) h.sh = 0.8;
          if ((this.hx || []).some(h => h.sh > 0.7)) sfx('a_creak', { v: 1.1, rate: 0.8 });
          break;
        case 'lid': {
          const p = this.at(e.y, e.c),
            h = this.hx?.find(h => h.wy === e.y && h.c === e.c),
            t = [...this.V.values()].find(t => t.ally && !t.dead && t.y === e.y && t.c === e.c);
          if (h) h.sh = 0.9;
          sfx('block', { v: 1, rate: 0.55 });
          this.kick(e.dead ? 7 : 5);
          if (t) {
            t.B.hit(0, -1.4, 0.7, 1);
            this.tell(t, e.dead ? 'drowned under it' : 'held down', e.dead ? '#bfe8ec' : '#ffcf9c', 18, e.dead ? '' : `${e.n} turn of ${e.of}`);
          }
          if (g) {
            X.puffs(p.x, p.y, 4, 90, p.s * 0.4, [0.4, 0.4, 0.38], 0.5);
            if (e.dead) for (let i = 0; i < 3; i++) X.after(i * 0.12, () => X.spray(p.x + rnd(-0.3, 0.3) * p.s, p.y, 'wet', 0.7));
          }
          if (e.dead) sfx('a_drip', { v: 2 });
          more(e.dead ? 380 : 260);
          return this.on(e);
        }
        case 'heal':
          // a company beaten gives some of your life back (c.js says which heal that is)
          if (v?.me && e.mend) {
            v.hp = Math.min(v.max, v.hp + e.n);
            this.tell(v, '+' + e.n, '#86efb0', 34, 'life, for a company beaten', this.at(v.Y, v.X).s * 0.75).d = 1.7; /* over the salt that is counted there */
            sfx('mend');
            sfx('a_chime', { v: 1 });
            if (g) {
              const p = this.foot(v);
              X.motes(p.x, p.y - p.s * 0.3, 30, p.s * 2.4, [0.5, 1, 0.6], { s: 1.4 });
              X.lum(p.x, p.y - p.s * 0.4, p.s * 3.4, [0.45, 1, 0.6], 1, 0.9);
              for (const i of [0, 1]) X.ev(1, k => X.ring(LG, p.x, p.y, p.s * (0.3 + eo(k) * 1.6), [0.5, 1, 0.62], (1 - k) * 0.9, 0.88, 0.05, 0.3, 0.72), i * 0.18);
            }
            more(420);
            return this.on(e);
          }
          break;
      }
      return was.run.call(this, e);
    }
  });
}
