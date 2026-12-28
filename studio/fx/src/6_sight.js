// ================= 12.0: reading the board. What each square would cost you, how far one of them reaches, who finds you where you point =================
// The grammar and the reasons: studio/twelve/READING.md. In I: ground { L: [{ y, c, cost, own, k: safe | hurt | fall, n }], ok, done, after } (the same object is filled while it is shown; ground_() says that there is more of it),
// figs (the figures too), drops (the breath too), faint (somebody is touched: his field lies over it), reach { cells, now }, tracks [[[y, c], ...]] how they walk, ghost { y, c } you where you would stand.
{
  const P = Field.prototype,
    was = {},
    SM = 14, // points to a square in the soft picture of the washes
    SKULL_ = new Path2D(IC.skull),
    WASH = { safe: '124,190,180', hurt: '176,44,26', fall: '96,8,10' };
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
      if (g?.ok) {
        const L = g.L.filter(p => p.k && on(p)),
          cv = this.scv || (this.scv = Object.assign(document.createElement('canvas'), { width: COLS * SM, height: ROWS * SM })),
          s = cv.getContext('2d'),
          K = new Map(L.map(p => [p.y * 100 + p.c, p.k === 'safe' ? 1 : 2])),
          red = new Set((I.red || []).filter(r => r.d).map(r => r.y * 100 + r.c + A0));
        s.clearRect(0, 0, cv.width, cv.height);
        for (const p of L) {
          const X = (p.c - A0) * SM,
            Y = (p.y - T) * SM,
            /* the more it costs, the darker */ sh = p.n ? 0.16 + 0.3 * Math.min(1, p.n / Math.max(1, g.B.me.hp * 0.7)) : 0.3,
            a = (p.k === 'safe' ? 0.25 : p.k === 'hurt' ? sh * (red.has(p.y * 100 + p.c) ? 0.4 : 1) : 0.6) * (g.after ? 0.85 : I.faint ? 0.55 : 1),
            G = s.createRadialGradient(X + SM / 2, Y + SM / 2, 1, X + SM / 2, Y + SM / 2, SM * 0.8);
          G.addColorStop(0, `rgba(${WASH[p.k]},${a})`);
          G.addColorStop(1, `rgba(${WASH[p.k]},${a * 0.62})`);
          s.fillStyle = G;
          s.fillRect(X, Y, SM, SM);
        }
        x.save();
        x.imageSmoothingEnabled = true;
        x.imageSmoothingQuality = 'high';
        x.drawImage(cv, 0, 0, COLS * Q, ROWS * Q);
        x.restore();
        // the line
        x.save();
        x.lineCap = x.lineJoin = 'round';
        const edge = (w, col, d) => {
          x.lineWidth = w;
          x.strokeStyle = col;
          x.beginPath();
          for (const p of L) {
            if (p.k !== 'safe') continue;
            const X = (p.c - A0) * Q,
              Y = (p.y - T) * Q;
            for (const [a, b, x0, y0, x1, y1] of [[-1, 0, 0, d, Q, d], [1, 0, 0, Q - d, Q, Q - d], [0, -1, d, 0, d, Q], [0, 1, Q - d, 0, Q - d, Q]])
              if (K.get((p.y + a) * 100 + p.c + b) === 2) {
                x.moveTo(X + x0, Y + y0);
                x.lineTo(X + x1, Y + y1);
              }
          }
          x.stroke();
        };
        edge(20, 'rgba(170,232,220,.13)', 9);
        edge(8, 'rgba(4,14,15,.6)', 1);
        edge(4, '#cdeee4', 1);
        x.restore();
      }
      if (I.sea) {
        /* the swell, before it breaks: rows of foam across the squares it takes, thickest where it comes from */
        x.save();
        x.lineCap = 'round';
        for (const [y, c] of I.sea.L) {
          if (!on({ y, c })) continue;
          const X = (c - A0) * Q,
            Y = (y - T) * Q;
          for (const k of [0.22, 0.52, 0.82]) {
            for (const [w, col] of [[9, 'rgba(4,20,24,.5)'], [4.5, `rgba(206,240,234,${0.75 - k * 0.45})`]]) {
              x.lineWidth = w;
              x.strokeStyle = col;
              x.beginPath();
              for (let i = 0; i <= 8; i++) {
                const u = (i / 8) * Q,
                  h = Math.sin((i / 8) * Math.PI * 2 + (y + c) * 0) * Q * 0.045 + k * Q;
                /* rows are crossed by crests that lie along the way it runs */ if (I.sea.a === 'y') i ? x.lineTo(X + h, Y + u) : x.moveTo(X + h, Y + u);
                else i ? x.lineTo(X + u, Y + h) : x.moveTo(X + u, Y + h);
              }
              x.stroke();
            }
          }
        }
        x.restore();
      }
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
    figures(x) {
      const I = this.I,
        g = I.ground;
      this.fgL = null;
      if (!g?.ok || !(I.figs || I.drops)) return;
      const z = this.big_(),
        G = I.ghost,
        h = Math.round(clamp(this.geo.cw * 0.29, 12.5, 21)),
        out = (this.fgL = []);
      x.textBaseline = 'middle';
      x.lineJoin = 'round';
      for (const q of g.L) {
        if (q.own || !q.k || q.y < this.top || q.y >= this.top + ROWS || (G && G.y === q.y && G.c === q.c)) continue;
        const p = this.figAt(q),
          row = this.geo.yr(q.y + 1 + this.off) - this.geo.yr(q.y + this.off);
        /* somebody stands before it and hides its ground: what is written there would be read as his. A touch still tells */ if (p.front) continue;
        if (q.cost && I.drops) {
          // breath, as a drop with its number in the corner of the square
          const b = clamp(p.s * 0.135, 6.4, 9.5),
            X = p.x + p.s * 0.33,
            Y = this.geo.yr(q.y + 1 + this.off) - Math.max(b * 1.15, row * 0.24);
          x.globalAlpha = G ? 0.55 : 0.95;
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
          x.fillText(q.cost, X, Y + 0.4);
        }
        const low = q.k !== 'safe' && I.figs && !(q.k === 'hurt' && !q.n),
          M = this.sl?.I === I && this.sl.L.find(b => b.mine);
        /* under the plate at your own feet it goes lower */ if (M && p.x > M.x0 - h * 0.6 && p.x < M.x1 + h * 0.6 && p.y > M.y0 - h * 0.4 && p.y < M.y1 + h * 0.45) {
          p.y = M.y1 + h * 0.5;
          p.hid = p.under = 1;
        }
        if (!q.cost && I.free) {
          // costs no breath: said on the square itself, while Move is open
          const f = clamp(p.s * 0.2, 10, 13.5);
          x.globalAlpha = G ? 0.55 : 1;
          x.font = `700 ${Math.round(f)}px ${FN}`;
          x.lineWidth = 3.5;
          x.strokeStyle = 'rgba(4,16,16,.9)';
          const Y = p.under ? p.y : this.geo.yr(q.y + 1 + this.off) - Math.max(f * 0.6, row * 0.17);
          const X_ = p.x + (p.under && low ? h * 1.5 : 0); /* beside the figure if that had to go under your plate */
          if (q.w > 0) {
            // no breath, but life: in red, and in full where there is room for it
            const s = [`free, lose ${q.w}`, `free \u2212${q.w}`].find(s => x.measureText(s).width < p.s * (p.under && low ? 0.5 : 0.95)) || `\u2212${q.w}`;
            x.strokeText(s, X_, Y);
            x.fillStyle = '#ff9c80';
            x.fillText(s, X_, Y);
          } else {
            x.strokeText('free', X_, Y);
            x.fillStyle = '#a9f0e4';
            x.fillText('free', X_, Y);
          }
        }
        if (!low) continue;
        const f = p.hid ? h * 0.86 : h;
        x.globalAlpha = G ? 0.5 : 1;
        if (q.k === 'fall') {
          const s = f * 1.12;
          x.save();
          x.translate(p.x - s / 2, p.y - s / 2);
          x.scale(s / 64, s / 64);
          x.lineWidth = 12;
          x.strokeStyle = 'rgba(12,2,2,.85)';
          x.stroke(SKULL_);
          x.fillStyle = '#e88a74';
          x.fill(SKULL_, 'evenodd');
          x.restore();
        } else {
          x.font = `700 ${f}px ${FG}`;
          x.lineWidth = f * 0.24;
          x.strokeStyle = 'rgba(16,4,3,.8)';
          x.strokeText(q.n, p.x, p.y);
          x.fillStyle = '#f0c9b4';
          x.fillText(q.n, p.x, p.y);
          /* and what it would leave on you: Burn, Poison or Bleed in its own colour beside the figure */
          (q.sore || []).slice(0, 2).forEach((k, i) => {
            const r = f * 0.42,
              X = p.x + x.measureText(q.n).width / 2 + r * 1.25,
              Y = p.y + (q.sore.length > 1 ? (i ? 1 : -1) * r * 1.05 : 0);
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
          });
        }
        out.push({ x0: p.x - f * 0.8, x1: p.x + f * 0.8, y0: p.y - f * 0.55, y1: p.y + f * 0.55, k: 5 });
      }
      x.globalAlpha = 1;
      x.textBaseline = 'alphabetic';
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
