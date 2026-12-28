// ================= 12.0: reading the board. What each square would cost you, how far one of them reaches, who finds you where you point =================
// The grammar and the reasons: studio/twelve/READING.md. In I: ground { L: [{ y, c, cost, own, k: safe | hurt | fall, n }], ok, done, after } (the same object is filled while it is shown; ground_() says that there is more of it),
// figs (the figures too), drops (the breath too), faint (somebody is touched: his field lies over it), reach { cells, now }, tracks [[[y, c], ...]] how they walk, ghost { y, c } you where you would stand.
{
  const P = Field.prototype,
    was = {},
    SKULL_ = new Path2D(IC.skull);
  for (const k of ['lines', 'onBodies']) was[k] = P[k];
  Object.assign(P, {
    // more of the ground is known: painted over what is there, without beginning to glow again
    ground_() {
      this.paint(this.I);
      this.mkKeep = 1;
      this.sl = null; /* the signs make room for the figures that have come */
    },
    // under every other mark: light on wet stone where you may go, a dull red where it costs life, one line between the two
    under(x, I) {
      const g = I.ground,
        T = this.top,
        A0 = this.left || 0,
        Q = PQ,
        on = p => p.y >= T && p.y < T + ROWS && p.c >= A0 && p.c < A0 + COLS;
      if (g?.ok) this.chartOf(x, g, I, on);
      if (I.rise) this.maw(x, I.rise, T, A0);
      const r = I.reach;
      if (r) {
        const L = r.cells.map(([y, c]) => ({ y, c })).filter(on),
          S = new Set(L.map(p => p.y * 100 + p.c));
        x.save();
        x.lineCap = 'round';
        x.fillStyle = `rgba(226,120,56,${r.now ? 0.2 : 0.1})`;
        for (const p of L) x.fillRect((p.c - A0) * Q, (p.y - T) * Q, Q, Q);
        for (const [w, col] of [
          [11, 'rgba(20,6,2,.55)'],
          [5, '#f2a56a']
        ]) {
          x.lineWidth = w;
          x.strokeStyle = col;
          x.setLineDash(r.now ? [] : [18, 16]);
          x.beginPath();
          for (const p of L) {
            const X = (p.c - A0) * Q,
              Y = (p.y - T) * Q;
            for (const [a, b, x0, y0, x1, y1] of [[-1, 0, 0, 3, Q, 3], [1, 0, 0, Q - 3, Q, Q - 3], [0, -1, 3, 0, 3, Q], [0, 1, Q - 3, 0, Q - 3, Q]])
              if (!S.has((p.y + a) * 100 + p.c + b)) {
                x.moveTo(X + x0, Y + y0);
                x.lineTo(X + x1, Y + y1);
              }
          }
          x.stroke();
        }
        x.restore();
      }
    },
    // where the figure of a square lies: in its middle, or at its side if somebody stands before it
    figAt(q) {
      const p = this.at(q.y, q.c);
      let front = false,
        hid = false;
      /* for every square in every picture: nothing is made here */ for (const v of this.V.values()) {
        if (v.dead || v.leave || !(v.in > 0.4) || v.c > q.c || v.c + v.w <= q.c) continue;
        if (v.y > q.y && v.y - q.y <= (v.boss ? 2 : 1)) front = hid = true;
        else if (v.y <= q.y && v.y + v.h > q.y) hid = true;
      }
      return { x: p.x + (hid ? p.s * 0.31 : 0), y: p.y - p.s * (hid ? 0.02 : 0.07), s: p.s, hid, front };
    },
    // ---------- 13.0: the ground as a sea chart. Bands of depth in place of a colour for each square, a bright line where safe ground ends, thin dotted lines where the next breath begins, and soundings: one figure for each band, not one for each square. What a single square costs to the point is said when it is touched, or while Move is open ----------
    band(g, q) {
      const m = Math.max(1, g.B.me.max);
      return q.k === 'safe' ? 0 : q.k === 'fall' ? 4 : !q.n ? 2 : q.n < m * 0.12 ? 1 : q.n < m * 0.28 ? 2 : 3;
    },
    // squares of one band that touch each other
    bands(g, on) {
      if (g.bd && g.bdT === this.top + ',' + this.left + g.done) return g.bd;
      const M = new Map(g.L.filter(p => p.k && on(p)).map(p => [p.y * 100 + p.c, p])),
        done = new Set(),
        out = [];
      for (const [k, p] of M) {
        if (done.has(k)) continue;
        const b = this.band(g, p),
          R = [p];
        done.add(k);
        for (let i = 0; i < R.length; i++)
          for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const j = (R[i].y + a) * 100 + R[i].c + c,
              q = M.get(j);
            if (q && !done.has(j) && this.band(g, q) === b) {
              done.add(j);
              R.push(q);
            }
          }
        out.push({ b, L: R });
      }
      g.bd = { M, R: out };
      g.bdT = this.top + ',' + this.left + g.done;
      return g.bd;
    },
    chartOf(x, g, I, on) {
      const Q = PQ,
        T = this.top,
        A0 = this.left || 0,
        { M, R } = this.bands(g, on),
        dim = g.after ? 0.85 : I.faint ? 0.5 : 1,
        red = new Set((I.red || []).filter(r => r.d).map(r => r.y * 100 + r.c)),
        TINT = ['116,190,178', '190,104,58', '178,58,32', '142,24,16', '66,4,8'],
        AL = [0.13, 0.17, 0.26, 0.36, 0.62],
        lv = (y, c) => {
          const q = M.get(y * 100 + c);
          return q ? this.band(g, q) : -1;
        },
        P = (p, r = 0) => [(p.c - A0) * Q + r, (p.y - T) * Q + r];
      x.save();
      for (const { b, L } of R) {
        x.fillStyle = `rgba(${TINT[b]},${AL[b] * dim})`;
        for (const p of L) {
          const [X, Y] = P(p);
          x.globalAlpha = red.has(p.y * 100 + p.c) ? 0.45 : 1;
          x.fillRect(X, Y, Q + 0.5, Q + 0.5);
        }
      }
      x.globalAlpha = 1;
      x.lineCap = x.lineJoin = 'round';
      const SIDES = [[-1, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 1], [0, -1, 0, 0, 0, 1], [0, 1, 1, 0, 1, 1]],
        // the edges between two squares for which f holds, drawn once, a little inside the first
        edge = (w, col, dash, f, d = 0) => {
          x.lineWidth = w;
          x.strokeStyle = col;
          x.setLineDash(dash);
          x.beginPath();
          for (const p of M.values())
            for (const [a, c, x0, y0, x1, y1] of SIDES) {
              const q = M.get((p.y + a) * 100 + p.c + c);
              if (!q || !f(p, q)) continue;
              const [X, Y] = P(p),
                ox = -c * d,
                oy = -a * d;
              x.moveTo(X + x0 * Q + ox, Y + y0 * Q + oy);
              x.lineTo(X + x1 * Q + ox, Y + y1 * Q + oy);
            }
          x.stroke();
          x.setLineDash([]);
        },
        b_ = p => this.band(g, p);
      // contours: deeper on one side than on the other
      if (I.figs) {
        edge(3, `rgba(255,196,160,${0.2 * dim})`, [], (p, q) => b_(p) > 0 && b_(q) > b_(p));
        // where the next breath begins
        edge(4.5, `rgba(150,226,214,${0.5 * dim})`, [1, 15], (p, q) => p.cost < q.cost);
        // what would leave something on you: strokes in its colour, as reeds are drawn on a chart
        for (const p of M.values())
          (p.sore || []).slice(0, 2).forEach((k, i) => {
            const [X, Y] = P(p);
            x.strokeStyle = KC[k];
            x.globalAlpha = 0.34 * dim;
            x.lineWidth = 3;
            x.beginPath();
            for (let j = 0; j < 3; j++) {
              const u = X + Q * (0.2 + j * 0.3 + i * 0.12);
              x.moveTo(u, Y + Q * 0.9);
              x.lineTo(u + Q * 0.1, Y + Q * 0.74);
            }
            x.stroke();
            x.globalAlpha = 1;
          });
      }
      // the one bright line
      const safe = (p, q) => p.k === 'safe' && q.k !== 'safe';
      edge(22, `rgba(170,232,220,${0.1 * dim})`, [], safe, 9);
      edge(8, `rgba(4,14,15,${0.55 * dim})`, [], safe, 1);
      edge(4, `rgba(205,238,228,${dim})`, [], safe, 1);
      x.restore();
    },
    // the Listener, under the squares it is about to take
    maw(x, q, T, A0) {
      const Q = PQ,
        X = (q.c - A0 + 0.5) * Q,
        Y = (q.y - T + 0.5) * Q,
        R = Q * 2.35;
      x.save();
      x.beginPath();
      for (const [y, c] of q.L) x.rect((c - A0) * Q, (y - T) * Q, Q, Q);
      x.clip();
      let G = x.createRadialGradient(X, Y, 0, X, Y, R);
      G.addColorStop(0, 'rgba(0,3,5,.96)');
      G.addColorStop(0.62, 'rgba(2,10,13,.86)');
      G.addColorStop(1, 'rgba(6,26,30,.3)');
      x.fillStyle = G;
      x.fillRect(X - R * 1.1, Y - R * 1.1, R * 2.2, R * 2.2);
      // rings of water, and teeth like the ribs of a boat, all pointing in
      x.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        x.lineWidth = 5 - k;
        x.strokeStyle = `rgba(140,214,206,${0.3 - k * 0.08})`;
        x.beginPath();
        x.arc(X, Y, R * (0.98 - k * 0.09), 0, 7);
        x.stroke();
      }
      for (const [n, r0, r1, w, a] of [[34, 0.86, 0.5, 13, 0.62], [21, 0.52, 0.3, 9, 0.4]])
        for (let i = 0; i < n; i++) {
          const t = (i / n) * Math.PI * 2 + (r0 < 0.6 ? 0.1 : 0),
            l = r1 + 0.07 * Math.sin(i * 2.7),
            bend = 0.16,
            g2 = x.createLinearGradient(X + Math.cos(t) * R * r0, Y + Math.sin(t) * R * r0, X + Math.cos(t + bend) * R * l, Y + Math.sin(t + bend) * R * l);
          g2.addColorStop(0, `rgba(120,132,120,${a * 0.25})`);
          g2.addColorStop(1, `rgba(232,224,196,${a})`);
          x.fillStyle = g2;
          x.beginPath();
          x.moveTo(X + Math.cos(t - w / R / 1.4) * R * r0, Y + Math.sin(t - w / R / 1.4) * R * r0);
          x.quadraticCurveTo(X + Math.cos(t + bend * 0.3) * R * (r0 + l) * 0.5, Y + Math.sin(t + bend * 0.3) * R * (r0 + l) * 0.5, X + Math.cos(t + bend) * R * l, Y + Math.sin(t + bend) * R * l);
          x.quadraticCurveTo(X + Math.cos(t + bend * 0.7 + w / R) * R * (r0 + l) * 0.5, Y + Math.sin(t + bend * 0.7 + w / R) * R * (r0 + l) * 0.5, X + Math.cos(t + w / R / 1.4) * R * r0, Y + Math.sin(t + w / R / 1.4) * R * r0);
          x.fill();
        }
      G = x.createRadialGradient(X, Y, 0, X, Y, R * 0.3);
      G.addColorStop(0, 'rgba(190,255,238,.55)');
      G.addColorStop(0.25, 'rgba(80,190,176,.3)');
      G.addColorStop(1, 'rgba(10,40,44,0)');
      x.fillStyle = G;
      x.fillRect(X - R, Y - R, R * 2, R * 2);
      x.restore();
    },
    figures(x) {
      const I = this.I,
        g = I.ground;
      this.fgL = null;
      if (!g?.ok || !(I.figs || I.drops)) return;
      const z = this.big_(),
        G = I.ghost,
        A0 = this.left || 0,
        on = p => p.y >= this.top && p.y < this.top + ROWS && p.c >= A0 && p.c < A0 + COLS,
        h = Math.round(clamp(this.geo.cw * (I.free ? 0.25 : 0.3), 12, 21)),
        out = (this.fgL = []),
        { M, R } = this.bands(g, on);
      x.save();
      x.textBaseline = 'middle';
      x.textAlign = 'center';
      x.lineJoin = 'round';
      const clear = p => {
          const f = this.figAt(p);
          return { f, v: (f.front ? 60 : 0) + (f.hid ? 14 : 0) };
        },
        seal = (k, X, Y, r) => {
          x.fillStyle = KC[k];
          x.beginPath();
          x.arc(X, Y, r, 0, 7);
          x.fill();
          x.lineWidth = 1.2;
          x.strokeStyle = 'rgba(16,4,3,.85)';
          x.stroke();
          x.save();
          x.translate(X - r * 0.72, Y - r * 0.72);
          x.scale((r * 1.44) / 64, (r * 1.44) / 64);
          x.fillStyle = '#1c0a04';
          x.fill(sgp(k), 'evenodd');
          x.restore();
        },
        // one sounding: a figure or a skull, and the seals of what it leaves
        put = (q, s, sore, f) => {
          const p = this.figAt(q),
            m = this.sl?.I === I && this.sl.L.find(b => b.mine);
          let { x: X, y: Y } = p;
          if (m && X > m.x0 - f && X < m.x1 + f && Y > m.y0 - f * 0.5 && Y < m.y1 + f * 0.5) Y = m.y1 + f * 0.6; /* under the plate at your own feet it goes lower */
          x.font = `700 ${f}px ${FG}`;
          const w = s === 'fall' ? f : x.measureText(s).width,
            r = f * 0.4,
            all = w + sore.length * r * 2.2;
          let l = clamp(X - all / 2, this.R.x + 3, this.R.x + this.R.w - all - 3);
          x.globalAlpha = G ? 0.5 : 1;
          if (s === 'fall') {
            const e = f * 1.1;
            x.save();
            x.translate(l, Y - e / 2);
            x.scale(e / 64, e / 64);
            x.lineWidth = 12;
            x.strokeStyle = 'rgba(12,2,2,.85)';
            x.stroke(SKULL_);
            x.fillStyle = '#e88a74';
            x.fill(SKULL_, 'evenodd');
            x.restore();
          } else {
            x.lineWidth = f * 0.26;
            x.strokeStyle = 'rgba(16,4,3,.82)';
            x.strokeText(s, l + w / 2, Y);
            x.fillStyle = '#f4d6c2';
            x.fillText(s, l + w / 2, Y);
          }
          sore.forEach((k, i) => seal(k, l + w + r * 1.35 + i * r * 2.2, Y, r));
          x.globalAlpha = 1;
          out.push({ x0: l - 2, x1: l + all + 2, y0: Y - f * 0.6, y1: Y + f * 0.6, k: 5 });
        };
      if (I.free) {
        /* Move is open: every square to the point */
        for (const q of M.values()) {
          if (q.own || q.k === 'safe' || (q.k === 'hurt' && !q.n) || (G && G.y === q.y && G.c === q.c)) continue;
          if (this.figAt(q).front) continue;
          put(q, q.k === 'fall' ? 'fall' : String(q.n), (q.sore || []).slice(0, 2), h);
        }
      } else if (I.figs)
        for (const { b, L } of R) {
          if (!b) continue;
          const K = L.filter(q => !q.own && !(G && G.y === q.y && G.c === q.c) && (q.k === 'fall' || q.n));
          if (!K.length) continue;
          const cy = K.reduce((a, q) => a + q.y, 0) / K.length,
            cc = K.reduce((a, q) => a + q.c, 0) / K.length,
            at_ = K.map(q => [clear(q).v + Math.hypot(q.y - cy, q.c - cc) * 4 + out.reduce((a, o) => (f => a + Math.max(0, 70 - Math.hypot(f.x - (o.x0 + o.x1) / 2, f.y - o.y0)))(this.figAt(q)), 0) * 0.4, q]).sort((a, c) => a[0] - c[0])[0];
          if (at_[0] >= 60 && K.length < 3) continue; /* behind bodies: a touch tells */
          const lo = Math.min(...K.map(q => q.n)),
            hi = Math.max(...K.map(q => q.n)),
            sore = [...new Set(K.flatMap(q => q.sore || []))].slice(0, 3);
          put(at_[1], b === 4 ? 'fall' : lo === hi ? String(lo) : `${lo}\u2013${hi}`, sore, h);
        }
      if (I.drops) {
        // how many breaths, once for each line: a drop on the first square beyond it that is nearest to you
        const m = g.B.me,
          far = Math.max(...[...M.values()].map(q => q.cost));
        for (let n = I.free ? 0 : 1; n <= far; n++) {
          const L = [...M.values()].filter(q => q.cost === n && !q.own && !(G && G.y === q.y && G.c === q.c));
          if (!L.length) continue;
          const q = L.map(q => {
              const f = this.figAt(q),
                hit = out.some(o => f.x + f.s * 0.33 > o.x0 - 6 && f.x + f.s * 0.33 < o.x1 + 6 && Math.abs(f.y + f.s * 0.2 - (o.y0 + o.y1) / 2) < h);
              return [(f.front ? 40 : 0) + (f.hid ? 8 : 0) + (hit ? 30 : 0) + Math.abs(q.y - m.y) * 0.9 + Math.abs(q.c - m.c) + (q.y > m.y ? 1 : 0), q];
            }).sort((a, b) => a[0] - b[0])[0][1],
            p = this.figAt(q),
            b = clamp(p.s * 0.14, 6.8, 10),
            X = p.x + p.s * 0.31,
            Y = p.y + p.s * 0.24;
          x.globalAlpha = G ? 0.55 : 1;
          if (!n) {
            x.font = `700 ${Math.round(clamp(p.s * 0.2, 10, 13.5))}px ${FN}`;
            x.lineWidth = 3.5;
            x.strokeStyle = 'rgba(4,16,16,.9)';
            const s = q.w > 0 ? `free \u2212${q.w}` : 'free';
            x.strokeText(s, p.x, Y);
            x.fillStyle = q.w > 0 ? '#ff9c80' : '#a9f0e4';
            x.fillText(s, p.x, Y);
            continue;
          }
          x.beginPath();
          x.moveTo(X, Y - b * 1.75);
          x.bezierCurveTo(X + b * 0.5, Y - b * 1.05, X + b, Y - b * 0.55, X + b, Y);
          x.arc(X, Y, b, 0, Math.PI);
          x.bezierCurveTo(X - b, Y - b * 0.55, X - b * 0.5, Y - b * 1.05, X, Y - b * 1.75);
          x.closePath();
          x.fillStyle = '#12494c';
          x.fill();
          x.lineWidth = 1.1;
          x.strokeStyle = '#8fd3cb';
          x.stroke();
          x.font = `700 ${Math.round(b * 1.62)}px ${FN}`;
          x.fillStyle = '#eafffa';
          x.fillText(n, X, Y + 0.4);
        }
      }
      x.restore();
      x.globalAlpha = 1;
      x.textBaseline = 'alphabetic';
      x.textAlign = 'center';
    },
    onBodies(x) {
      this.figures(x);
      was.onBodies.call(this, x);
    },
    lines(x) {
      was.lines.call(this, x);
      // how they walk before they strike
      for (const L of this.I.tracks || []) {
        const Q = L.map(p => this.at(...p));
        x.lineCap = 'round';
        x.lineJoin = 'round';
        for (const [w, c] of [
          [4.6, 'rgba(18,5,2,.7)'],
          [2.2, '#ff9a72']
        ]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.setLineDash([0.5, 6.5]);
          x.beginPath();
          Q.forEach((p, i) => (i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)));
          x.stroke();
        }
        x.setLineDash([]);
        const e = Q[Q.length - 1];
        x.beginPath();
        x.ellipse(e.x, e.y, e.s * 0.2, e.s * 0.13, 0, 0, 7);
        x.lineWidth = 4;
        x.strokeStyle = 'rgba(18,5,2,.7)';
        x.stroke();
        x.lineWidth = 1.8;
        x.strokeStyle = '#ff9a72';
        x.stroke();
      }
      const G = this.I.ghost,
        m = this.hero;
      if (G && m) {
        const im = this.ghostPic(m.ty);
        if (im) {
          const p = this.at(G.y, G.c),
            S = m.o?.S || p.s * 1.4;
          x.globalAlpha = 0.8 + (this.cm ? 0 : 0.08 * Math.sin(this.t * 2.6));
          x.drawImage(im, p.x - S * 0.53, p.y + p.s * 0.1 - S * 1.06 * 0.94, S * 1.06, S * 1.06);
          x.globalAlpha = 1;
        }
      }
    },
    // you, as light on the water would show you
    ghostPic(ty) {
      if (this.ghP?.ty === ty) return this.ghP.cv;
      const im = ART.get('mon/' + ty);
      if (!im) return null;
      const n = 256,
        cv = Object.assign(document.createElement('canvas'), { width: n, height: n }),
        x = cv.getContext('2d');
      x.drawImage(im, 0, 0, n, n);
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = 'rgba(150,220,208,.42)';
      x.fillRect(0, 0, n, n);
      this.ghP = { ty, cv };
      return cv;
    }
  });
}
