// ================= 12.0: reading the board. What each square would cost you, how far one of them reaches, who finds you where you point =================
// The grammar and the reasons: studio/thirteen/READING.md. In I: ground { L: [{ y, c, cost, own, k: safe | hurt | fall, n }], ok, done, after } (the same object is filled while it is shown; ground_() says that there is more of it),
// figs (the soundings too), free (Move is open: every square to the point), plain (the simple view), faint (somebody is touched: his field lies over it), reach { cells, now }, tracks [[[y, c], ...]] how they walk, ghost { y, c } you where you would stand.
{
  const P = Field.prototype,
    was = {};
  // the coast of a set of squares (y * 100 + c), in loops, land on the right hand. Squares that touch only at a corner are two islands. far: the set on the other side that is meant, and only that
  const coast = (S, far) => {
      const E = [],
        at = new Map();
      for (const k of S) {
        const y = Math.floor(k / 100),
          c = k % 100;
        for (const [d, x0, y0, x1, y1, nx, ny] of [[-100, c, y, c + 1, y, 0, -1], [1, c + 1, y, c + 1, y + 1, 1, 0], [100, c + 1, y + 1, c, y + 1, 0, 1], [-1, c, y + 1, c, y, -1, 0]])
          if (!S.has(k + d)) {
            const e = { k, x0, y0, x1, y1, nx, ny, f: !far || far.has(k + d) };
            E.push(e);
            const j = y0 * 1000 + x0;
            (at.get(j) || at.set(j, []).get(j)).push(e);
          }
      }
      const out = [];
      for (const e of E) {
        if (e.u) continue;
        const L = [];
        for (let q = e; q && !q.u; ) {
          q.u = 1;
          L.push(q);
          const N = at.get(q.y1 * 1000 + q.x1).filter(n => !n.u || n === e);
          q = N.find(n => n.k === q.k) || N[0];
        }
        out.push(L);
      }
      return out;
    },
    // draws those loops, o farther out and with round corners. only: no more than the stretches that were meant
    trail = (p, loops, X0, Y0, o, r, only) => {
      const Q = PQ;
      for (const L of loops) {
        const n = L.length,
          turn = (a, b) => a.nx * b.ny - a.ny * b.nx, /* above nothing: a cape, below: a bay */
          corner = i => {
            const a = L[i % n],
              b = L[(i + 1) % n],
              s = turn(a, b);
            return [a.x1 * Q - X0 + o * (a.nx + (s ? b.nx : 0)), a.y1 * Q - Y0 + o * (a.ny + (s ? b.ny : 0)), s];
          },
          round = i => {
            const [x, y, s] = corner(i);
            if (!s) return p.lineTo(x, y);
            const b = L[(i + 1) % n];
            p.arcTo(x, y, x - b.ny * Q, y + b.nx * Q, Math.max(5, r + (s > 0 ? o : -o)));
          },
          all = !only || L.every(e => e.f);
        if (all) {
          const e = L[0];
          p.moveTo(((e.x0 + e.x1) / 2) * Q - X0 + o * e.nx, ((e.y0 + e.y1) / 2) * Q - Y0 + o * e.ny);
          for (let i = 0; i < n; i++) round(i);
          p.closePath();
          continue;
        }
        const b0 = L.findIndex((e, i) => e.f && !L[(i + n - 1) % n].f);
        if (b0 < 0) continue;
        for (let j = 0; j < n; j++) {
          const e = L[(b0 + j) % n];
          if (!e.f) continue;
          if (!j || !L[(b0 + j + n - 1) % n].f) p.moveTo(e.x0 * Q - X0 + o * e.nx, e.y0 * Q - Y0 + o * e.ny);
          if (L[(b0 + j + 1) % n].f && j < n - 1) round((b0 + j) % n);
          else p.lineTo(e.x1 * Q - X0 + o * e.nx, e.y1 * Q - Y0 + o * e.ny);
        }
      }
    };
  // ---------- things ----------
  // one of the things on gear.webp (studio/art/ground), its middle at X, Y, w wide. l: the sheet
  const thing_ = (x, l, k, X, Y, w, a = 0) => {
      const [sx, sy, sw, sh] = GEAR_AT[k],
        h = (w * sh) / sw;
      if (!a) return x.drawImage(l, sx, sy, sw, sh, X - w / 2, Y - h / 2, w, h);
      x.save();
      x.translate(X, Y);
      x.rotate(a);
      x.drawImage(l, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
      x.restore();
    },
    // a plate as long as it has to be: its ends stay as they were cast, only its middle is drawn out
    plate_ = (x, l, k, x0, y0, w, h) => {
      const [sx, sy, sw, sh] = GEAR_AT[k],
        e = sh * 0.62,
        E = Math.min((e / sh) * h, w / 2);
      x.drawImage(l, sx, sy, e, sh, x0, y0, E, h);
      x.drawImage(l, sx + e, sy, sw - 2 * e, sh, x0 + E - 0.3, y0, w - 2 * E + 0.6, h);
      x.drawImage(l, sx + sw - e, sy, e, sh, x0 + w - E, y0, E, h);
    },
    // rope, chain or chalk laid along points, h thick. n: how far along the strip it begins. Gives back where it ends
    lay_ = (x, l, k, L, h, n = 0, st = 4) => {
      const [sx, sy, sw, sh] = GEAR_AT[k],
        q = sh / h;
      for (let i = 1; i < L.length; i++) {
        const [ax, ay] = L[i - 1],
          dx = L[i][0] - ax,
          dy = L[i][1] - ay,
          d = Math.hypot(dx, dy);
        if (d < 0.01) continue;
        const m = Math.max(1, Math.round(d / st)),
          s = d / m;
        x.save();
        x.transform(dx / d, dy / d, -dy / d, dx / d, ax, ay);
        for (let j = 0; j < m; j++) {
          const u = (n * q) % (sw - s * q - 1);
          x.drawImage(l, sx + u, sy, s * q, sh, j * s - 0.4, -h / 2, s + 0.8, h);
          n += s;
        }
        x.restore();
      }
      return n;
    },
    // the coast as points, for things that are laid along it: lists of [x, y]
    points = (loops, X0, Y0, o, r, only) => {
      const out = [];
      let L = null,
        px = 0,
        py = 0;
      const add = (X, Y) => (L.push([X, Y]), (px = X), (py = Y));
      trail(
        {
          moveTo: (X, Y) => {
            out.push((L = []));
            add(X, Y);
          },
          lineTo: add,
          arcTo: (cx, cy, nx, ny, R) => {
            const a = Math.hypot(cx - px, cy - py) || 1,
              b = Math.hypot(nx - cx, ny - cy) || 1,
              A = [cx - ((cx - px) / a) * R, cy - ((cy - py) / a) * R],
              B = [cx + ((nx - cx) / b) * R, cy + ((ny - cy) / b) * R];
            add(...A);
            for (let t = 1; t < 7; t++) {
              const k = t / 7,
                j = 1 - k;
              L.push([j * j * A[0] + 2 * j * k * cx + k * k * B[0], j * j * A[1] + 2 * j * k * cy + k * k * B[1]]);
            }
            add(...B);
          },
          closePath: () => add(...L[0])
        },
        loops,
        X0,
        Y0,
        o,
        r,
        only
      );
      return out;
    };
  // a line drawn on the stones by hand, whole or broken
  const scored = (x, l, k, paths, h, broken) => {
    for (const p of paths) {
      if (!broken) {
        lay_(x, l, k, p, h, 0, 12);
        continue;
      }
      let d = 0;
      for (let i = 1; i < p.length; i++) {
        const [ax, ay] = p[i - 1],
          [bx, by] = p[i],
          e = Math.hypot(bx - ax, by - ay),
          m = Math.max(1, Math.round(e / 6));
        for (let j = 0; j < m; j++) if ((d + (e * j) / m) % 30 < 18) lay_(x, l, k, [[ax + ((bx - ax) * j) / m, ay + ((by - ay) * j) / m], [ax + ((bx - ax) * (j + 1)) / m, ay + ((by - ay) * (j + 1)) / m]], h, d + (e * j) / m, 12);
        d += e;
      }
    }
  };
  for (const k of ['lines', 'onBodies', 'paint', 'start', 'text']) was[k] = P[k];
  Object.assign(P, {
    gear() {
      return ART.get('prop/gear');
    },
    start(v) {
      was.start.call(this, v);
      this.first(['prop/gear']);
    },
    text(dt) {
      if (!this.grOn && this.gear()) {
        this.grOn = 1;
        this.paint(this.I);
      }
      was.text.call(this, dt);
    },
    paint(I = {}) {
      was.paint.call(this, I);
      if (I.ground?.ok) this.tallies(this.mcv.getContext('2d'), I.ground, I);
    },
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
        x.fillStyle = `rgba(226,120,56,${r.now ? 0.17 : 0.09})`;
        for (const p of L) x.fillRect((p.c - A0) * Q, (p.y - T) * Q, Q, Q);
        const l = this.gear();
        if (l) scored(x, l, 'chalk', points(coast(S), A0 * Q, T * Q, -5, 16), 9, !r.now);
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
    // ---------- 13.0: the ground as a sea chart ----------
    band(g, q) {
      const m = Math.max(1, g.B.me.max);
      return q.k === 'safe' ? 0 : q.k === 'fall' ? 4 : !q.n ? 2 : q.n < m * 0.12 ? 1 : q.n < m * 0.28 ? 2 : 3;
    },
    // squares of one band that touch each other, and the coasts of everything that has one. Worked out once for each ground
    bands(g, on) {
      const key = this.top + ',' + this.left + ',' + g.done;
      if (g.bd && g.bdT === key) return g.bd;
      const M = new Map(g.L.filter(p => p.k && on(p)).map(p => [p.y * 100 + p.c, p])),
        lv = new Map([...M].map(([k, p]) => [k, this.band(g, p)])),
        some = f => new Set([...M.keys()].filter(k => f(lv.get(k)))),
        patch = S => {
          const o = [],
            seen = new Set();
          for (const k of S) {
            if (seen.has(k)) continue;
            const R = [k];
            seen.add(k);
            for (let i = 0; i < R.length; i++)
              for (const d of [100, -100, 1, -1]) {
                const j = R[i] + d;
                if (S.has(j) && !seen.has(j)) {
                  seen.add(j);
                  R.push(j);
                }
              }
            o.push(R);
          }
          return o;
        },
        R = [0, 1, 2, 3, 4].flatMap(b => patch(some(v => v === b)).map(K => ({ b, L: K.map(k => M.get(k)) }))),
        safe = some(v => !v),
        bad = some(v => v > 0);
      g.bdT = key;
      return (g.bd = { M, lv, R, safe, bad, all: coast(new Set(M.keys())), sea: [1, 2, 3, 4].map(n => coast(some(v => v >= n))), shore: coast(safe, bad), pools: patch(safe) });
    },
    // a soft shade: drawn small, made smaller, and let out again
    shade_(draw) {
      const A = (this.sfA ||= [4, 14, 4].map(k => Object.assign(document.createElement('canvas'), { width: Math.ceil((COLS * PQ) / k), height: Math.ceil((ROWS * PQ) / k), k }))),
        X = A.map(c => c.getContext('2d'));
      A.forEach((c, i) => {
        X[i].setTransform(1, 0, 0, 1, 0, 0);
        X[i].clearRect(0, 0, c.width, c.height);
        X[i].imageSmoothingQuality = 'high';
      });
      X[0].scale(1 / 4, 1 / 4);
      draw(X[0]);
      X[1].drawImage(A[0], 0, 0, A[1].width, A[1].height);
      X[2].drawImage(A[1], 0, 0, A[2].width, A[2].height);
      return A[2];
    },
    chartOf(x, g, I, on) {
      const Q = PQ,
        W = COLS * Q,
        H = ROWS * Q,
        D = this.bands(g, on),
        dim = g.after ? 0.85 : I.faint ? 0.45 : 1,
        lay = (p, E, o = 0, only) => trail(p, E, (this.left || 0) * Q, this.top * Q, o, 26, only),
        full = E => {
          const p = new Path2D();
          lay(p, E);
          return p;
        },
        safe = full(D.shore),
        bad = full(D.sea[0]),
        // a shade let out softly over everything but one place, so that it ends sharp at the shore and nowhere else
        wash = (not, a, L) => {
          const p = new Path2D();
          p.rect(0, 0, W, H);
          p.addPath(not);
          x.save();
          x.clip(p, 'evenodd');
          x.globalAlpha = a * dim;
          x.drawImage(
            this.shade_(c => {
              for (const [col, q] of L) {
                c.fillStyle = `rgba(${col})`;
                c.fill(q);
              }
            }),
            0,
            0,
            W,
            H
          );
          x.restore();
        };
      x.save();
      x.lineCap = 'round';
      x.lineJoin = 'round';
      // each depth lies over the one before it, so it darkens step by step
      if (D.bad.size) wash(safe, 1, (I.plain ? [['160,62,36,.26', 0], ['34,2,6,.6', 3]] : [['74,24,16,.42', 0], ['66,14,10,.26', 1], ['58,9,8,.3', 2], ['10,0,3,.62', 3]]).map(([c, i]) => [c, i ? full(D.sea[i]) : bad]));
      if (D.safe.size) {
        wash(bad, 0.8, [['140,206,190,.24', safe]]);
        if (!I.plain) {
          // lines of water along the coast, fainter the farther out, as they were engraved
          x.save();
          x.clip(bad);
          for (const [o, w, a] of [[11, 2.6, 0.42], [22, 2.2, 0.26], [34, 2, 0.14]]) {
            x.strokeStyle = `rgba(190,226,214,${a * dim})`;
            x.lineWidth = w;
            x.beginPath();
            lay(x, D.shore, o, 1);
            x.stroke();
          }
          x.restore();
        }
        this.netLine(x, D, dim, lay);
      }
      if (I.free) {
        /* how far you can go */ x.strokeStyle = 'rgba(150,226,214,.4)';
        x.lineWidth = 2;
        x.beginPath();
        lay(x, D.all, -2);
        x.stroke();
      }
      x.restore();
    },
    // the edge of safe ground: a net line, hemp with glass floats, laid on the stones. Kept as a picture for as long as the ground is the same
    netLine(x, D, dim, lay) {
      const l = this.gear();
      if (!l) {
        for (const [w, col] of [[10, `rgba(3,12,13,${0.5 * dim})`], [4.2, `rgba(208,240,230,${dim})`]]) {
          x.lineWidth = w;
          x.strokeStyle = col;
          x.beginPath();
          lay(x, D.shore, 0, 1);
          x.stroke();
        }
        return;
      }
      const cv = (this.rpC ||= Object.assign(document.createElement('canvas'), { width: this.mcv.width, height: this.mcv.height }));
      if (this.rpD !== D) {
        this.rpD = D;
        const c = cv.getContext('2d'),
          k = cv.width / (COLS * PQ);
        c.setTransform(k, 0, 0, k, 0, 0);
        c.clearRect(0, 0, COLS * PQ, ROWS * PQ);
        c.lineCap = c.lineJoin = 'round';
        const L = points(D.shore, (this.left || 0) * PQ, this.top * PQ, 0, 26, 1);
        for (const [w, a, o] of [[17, 0.34, 4], [11, 0.5, 2]]) {
          c.lineWidth = w;
          c.strokeStyle = `rgba(2,8,9,${a})`;
          c.beginPath();
          for (const p of L) p.forEach(([X, Y], i) => (i ? c.lineTo(X + o * 0.6, Y + o) : c.moveTo(X + o * 0.6, Y + o)));
          c.stroke();
        }
        for (const p of L) lay_(c, l, 'rope', p, 13);
        // a float at every end, and one for every two or three squares between
        for (const p of L) {
          let d = 0;
          const all = p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0),
            open = Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) > 2,
            n = Math.max(1, Math.round(all / (PQ * 2.4))),
            at = Array.from({ length: n + (open ? 1 : 0) }, (_, i) => clamp((i * all) / n, open ? 9 : 0, all - 9));
          for (let i = 1, j = 0; i < p.length && j < at.length; i++) {
            const e = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
            while (j < at.length && d + e >= at[j]) {
              const k = e ? (at[j] - d) / e : 0;
              thing_(c, l, 'float', p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k, 36);
              j++;
            }
            d += e;
          }
        }
      }
      x.globalAlpha = dim;
      x.drawImage(cv, 0, 0, COLS * PQ, ROWS * PQ);
      x.globalAlpha = 1;
    },
    // where a slam lands: a line with teeth that point inward, as a chart marks ground to keep out of. Whole: when you end the turn. Broken: later
    slams(x, L, late, known) {
      const E = coast(new Set(L.map(p => p.y * 100 + p.c))),
        Q = PQ,
        T = this.top * Q,
        o = -7;
      x.save();
      x.lineCap = 'round';
      if (!known) {
        x.fillStyle = late ? 'rgba(150,84,40,.13)' : 'rgba(176,44,24,.26)';
        x.beginPath();
        trail(x, E, 0, T, o, 16);
        x.fill('evenodd');
      }
      const l = this.gear();
      if (!l) return x.restore();
      const k = late ? 'chalk' : 'lead',
        h = late ? 7 : 9;
      scored(x, l, k, points(E, 0, T, o, 16), h, late); /* and short strokes across the line that point in */
      for (const C of E)
        for (const e of C)
          for (const t of late ? [0.5] : [0.25, 0.5, 0.75]) {
            const X = (e.x0 + (e.x1 - e.x0) * t) * Q + e.nx * o,
              Y = (e.y0 + (e.y1 - e.y0) * t) * Q - T + e.ny * o;
            lay_(x, l, k, [[X, Y], [X - e.nx * 15, Y - e.ny * 15]], h, t * 90, 15);
          }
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
    // what lies on the ground: a cast tally with the figure in it, a black token with a skull where you would fall, glass beads for the breath it costs to step there, an anchor on the nearest safe ground, and what would open, burn or poison you.
    // At rest only the squares next to you tell their price; while Move is open all of them do. Painted into the ground, so whoever stands before it hides it
    tallies(x, g, I) {
      this.tlL = [];
      const l = this.gear();
      if (!l || !I.figs) return;
      const Q = PQ,
        A0 = this.left || 0,
        on = p => p.y >= this.top && p.y < this.top + ROWS && p.c >= A0 && p.c < A0 + COLS,
        D = this.bands(g, on),
        { M, lv } = D,
        G = I.ghost,
        me = g.B.me,
        L = this.tlL,
        P_ = q => [(q.c - A0 + 0.5) * Q, (q.y - this.top + 0.5) * Q],
        // on a low screen the rows are flatter than the columns: things are drawn out as much again, or their figures could not be read
        R0 = this.top + 7 + (this.off || 0),
        flat = (this.geo.yr(R0 + 1) - this.geo.yr(R0)) / (this.geo.cw * this.geo.sr(R0 + 0.5)),
        ky = clamp(0.92 / flat, 1, 1.4),
        up = (X, Y, f) => {
          x.save();
          x.translate(X, Y);
          x.scale(1, ky);
          x.translate(-X, -Y);
          f();
          x.restore();
        },
        beads = (n, X, Y) => {
          const s = Math.min(15, (Q * 0.86) / n);
          for (let i = 0; i < n; i++) thing_(x, l, 'bead', X + (i - (n - 1) / 2) * s, Y, 19);
        },
        hz = { burn: 'coals', poison: 'spores', bleed: 'hooks' },
        put = q => {
          const [X, Y0] = P_(q),
            f = this.figAt(q);
          if (f.front) return 0;
          const b = lv.get(q.y * 100 + q.c),
            n = b === 4 ? 0 : q.cost,
            Y = Y0 + (n ? -7 : 0) + (f.hid ? 8 : 0) + (q.c === me.c && q.y === me.y + 1 ? 9 : 0), /* clear of what hangs at your feet */
            S = (q.sore || []).filter(k => hz[k]).slice(0, 2);
          up(X, Y0, () => {
          if (!I.free) S.forEach((k, i) => thing_(x, l, hz[k], X + (i ? -28 : 28), Y - 22, 64));
          if (b === 4) thing_(x, l, 'skull', X, Y, 50);
          else if (b) {
            const h = [0, 38, 42, 47][b] / Math.sqrt(ky),
              s = String(q.n);
            let z = Math.round(h * 0.8);
            x.font = `700 ${z}px ${FG}`;
            const w = clamp(x.measureText(s).width + h * 0.62, h * 1.35, Q * 0.94);
            plate_(x, l, 'tally', X - w / 2 - 4, Y - h / 2 - 4, w + 8, h + 8);
            if (x.measureText(s).width > w - h * 0.5) x.font = `700 ${(z = Math.round((z * (w - h * 0.5)) / x.measureText(s).width))}px ${FG}`;
            x.fillStyle = 'rgba(0,0,0,.85)';
            x.fillText(s, X + 1.5, Y + 3.5);
            x.fillStyle = ['', '#fff0cf', '#ffdcae', '#ffc09c'][b];
            x.fillText(s, X, Y + 1.5);
            if (I.free) S.forEach((k, i) => this.seal(x, k, X + w / 2 - i * 24, Y - h * 0.5, 13)); /* one square, one tally: what it leaves is set into its corner */
          }
          if (n) beads(n, X, Y + 31 / Math.sqrt(ky));
          });
          L.push({ y: q.y, c: q.c });
          return 1;
        };
      x.save();
      x.globalAlpha = I.faint ? 0.6 : 1;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      const here = q => q.own || (G && G.y === q.y && G.c === q.c);
      if (I.free) for (const q of M.values()) !here(q) && (lv.get(q.y * 100 + q.c) || q.cost) && put(q);
      else {
        for (const q of M.values()) if (!here(q) && lv.get(q.y * 100 + q.c) && Math.abs(q.y - me.y) + Math.abs(q.c - me.c) === 1 && !(I.mine && q.y > me.y)) put(q); /* below you hangs your own plate */
        const far = q => Math.hypot(q.y - me.y, q.c - me.c),
          one = (K, f) => K.filter(q => !here(q) && !this.figAt(q).front && !this.figAt(q).hid && !L.some(p => p.y === q.y && p.c === q.c)).sort((a, b) => a.cost - b.cost || far(a) - far(b)).some(f);
        // one skull for each stretch where you would fall, and once what else lies in wait on the way
        for (const r of D.R) if (r.b === 4 && !r.L.some(q => L.some(p => p.y === q.y && p.c === q.c))) one(I.mine ? r.L.filter(q => q.y !== me.y + 1 || q.c !== me.c) : r.L, q => put({ ...q, cost: 0 }));
        for (const k of ['burn', 'poison', 'bleed']) {
          const K = [...M.values()].filter(q => q.sore?.includes(k) && !here(q));
          if (K.length && !K.some(q => L.some(p => p.y === q.y && p.c === q.c)))
            one(K, q => {
              const [X, Y] = P_(q);
              up(X, Y, () => thing_(x, l, hz[k], X, Y, 66));
              L.push({ y: q.y, c: q.c });
              return 1;
            });
        }
        if (lv.get(me.y * 100 + me.c))
          for (const K of D.pools.map(p => p.map(k => M.get(k))).slice(0, 3))
            one(K, q => {
              const [X, Y] = P_(q);
              up(X, Y, () => {
                thing_(x, l, 'anchor', X, Y - (q.cost ? 6 : 0), 58 / Math.sqrt(ky));
                if (q.cost) beads(q.cost, X, Y + 31 / Math.sqrt(ky));
              });
              L.push({ y: q.y, c: q.c });
              return 1;
            });
      }
      x.restore();
      this.mch = 1;
    },
    // where they lie on the screen, for the plates that make room for them
    figures() {
      const L = this.tlL;
      if (!L?.length || !this.I.figs) return (this.fgL = null);
      const at = this.cy * 97 + this.geo.cw + (this.cx || 0) * 31;
      if (this.fgT === L && Math.abs(this.fgA - at) < 0.02) return;
      this.fgT = L;
      this.fgA = at;
      this.fgL = L.map(q => (p => ({ x0: p.x - p.s * 0.42, x1: p.x + p.s * 0.42, y0: p.y - p.s * 0.36, y1: p.y + p.s * 0.2, k: 6 }))(this.at(q.y, q.c)));
    },
    // a sore: its sign on lit glass, set in bronze. out: it would be left, and your Guard keeps it off, so the glass is dark
    seal(x, k, X, Y, r, out) {
      const l = this.gear();
      if (l) thing_(x, l, out ? 'cab_out' : 'cab_' + k, X, Y, r * 2.5);
      x.save();
      x.translate(X - r * 0.66, Y - r * 0.66);
      x.scale((r * 1.32) / 64, (r * 1.32) / 64);
      x.fillStyle = out ? KC[k] : '#1a0703';
      x.globalAlpha *= out ? 0.75 : 0.92;
      x.fill(sgp(k), 'evenodd');
      x.restore();
    },
    // for the signs over heads (6_ten.js): a plate, the line that runs from him to you
    cast(x, k, x0, y0, w, h) {
      const l = this.gear();
      if (l) plate_(x, l, k, x0, y0, w, h);
      return !!l;
    },
    haul(x, L, k, h, end) {
      const l = this.gear();
      if (!l) return;
      lay_(x, l, k, L, h, 0, 5);
      const [a, b] = [L[L.length - 2], L[L.length - 1]];
      if (end) thing_(x, l, end, b[0], b[1], h * 4.4, Math.atan2(b[1] - a[1], b[0] - a[0]));
    },
    stud(x, k, X, Y, w) {
      const l = this.gear();
      if (l) thing_(x, l, k, X, Y, w);
      return !!l;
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
