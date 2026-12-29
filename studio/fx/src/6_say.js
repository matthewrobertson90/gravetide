// ================= 13.0: what flies over the board. One rule for all of it =================
// Whoever something happens to has ONE place for it, over his head. In it stands one figure, large: blows on him add up in it, so that it ends where the card said it would. Under it one line, small: the one or two words that weigh most (RANK), the rest is not said.
// What a wedge, a shield or a life bar shows by itself gets no words at all. No place lies on another, on a life, on a plate or on a banner: it moves aside, then goes without its line, then smaller, then waits. tests/crowd.py measures it.
// Over the calm board the same for the figures of the card you hold (weighLay, weighed), and the thread of a plate that had to move (tether).
{
  const P = Field.prototype,
    RANK = s => (/^(Goes down|Still standing|Rush|drown|falls|frozen|calls|held down)/.test(s) ? 6 : /blocked|held back/.test(s) ? 5 : /behind|crash|shell|breaks|heavy|nobody|misses|shakes|turns|gone|closes/.test(s) ? 4 : 3),
    lap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0,
    over = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)),
    LINE = 14,
    // from the place itself outwards: over it, at its sides, down along him
    ROUND = [[0, 0]];
  for (const r of [0.25, 0.45, 0.7, 1, 1.35, 1.75, 2.2]) for (const [a, b] of [[0, -1], [-0.8, -0.5], [0.8, -0.5], [-1, 0], [1, 0], [-1, 0.6], [1, 0.6], [-0.6, 1.1], [0.6, 1.1]]) ROUND.push([a * r, b * r]);
  Object.assign(P, {
    // the top of somebody's head
    top_(v) {
      const o = this.place(v);
      return { x: o.p.x, y: o.y - o.S * (LOW[v.ty] ? 0.74 : v.boss ? 0.86 : 0.93), S: o.S };
    },
    // his place, there already or new. at: a place on the ground instead of a body
    slot_(v, at) {
      let n = v && this.N.find(o => o.v === v.id && o.t < o.d * 0.92);
      if (n) return n;
      if (this.N.length > 24) this.N.shift();
      const a = at || this.top_(v);
      n = { v: v ? v.id : null, me: v?.me, x: a.x, y: a.y, S: a.S || this.geo.cw, fig: null, bl: 0, W: new Map(), M: new Map(), st: 'phys', z: 0, wz: 0, t: 0, n: 0, d: 1.05, crit: 0, wt: 0 };
      this.N.push(n);
      return n;
    },
    // s: a figure (it is added to what stands there) or words; sub: words for the line under it
    tell(v, s, st, z, sub) {
      const m = /^([-+]?)(\d+)$/.exec(s || ''),
        k = m && (m[1] === '+' ? 'h' : 'd'),
        big = this.big_();
      let n = this.slot_(v);
      if (k && n.fig && n.fig.k !== k) {
        /* life given after life taken is another matter: it comes when the first has been read */ if (n.t < 0.4) return (n.next ||= []).push([v, s, st, z, sub]), n;
        this.N.splice(this.N.indexOf(n), 1);
        n = this.slot_(v);
      }
      if (k) {
        n.fig ||= { k, sg: m[1], v: 0 };
        n.fig.v += +m[2];
        n.z = Math.max(n.z, Math.round(z * big));
        n.st = st;
      } else if (s) {
        n.W.set(s, RANK(s));
        if (!n.wz || RANK(s) >= n.wr) (n.wz = Math.round(z * big)), (n.wr = RANK(s)), (n.ws = st);
      }
      if (sub) n.W.set(sub, RANK(sub));
      n.t = 0;
      n.n++;
      n.d = Math.max(1.05, n.d);
      n.txt = null;
      return n;
    },
    // what Guard has taken of it
    kept_(v, g) {
      const n = this.slot_(v);
      n.bl += g;
      n.t = 0;
      n.n++;
      n.txt = null;
      return n;
    },
    // a word laid on him: the lights under his life show it, so it is said only if there is nothing else to say
    lays_(v, k, c) {
      const n = this.slot_(v);
      n.M.set(k, (n.M.get(k) || 0) + c);
      n.t = Math.min(n.t, 0.2);
      n.txt = null;
    },
    pop(x, y, s, st, z) {
      const n = this.slot_(null, { x, y });
      n.W.set(s, 6);
      n.wz = Math.round(z * this.big_());
      n.ws = st;
      return n;
    },
    // what stands there now: the figure or the weightiest word large, one line under it
    word_(n) {
      if (n.txt) return n.txt;
      const big = this.big_(),
        W = [...n.W].sort((a, b) => b[1] - a[1]),
        who = W.filter(w => w[1] === 2).length > 1, /* by several: then nobody is named */
        L = W.filter(w => w[1] !== 2 || !who).map(w => w[0]);
      let main, st, z;
      if (n.fig) {
        main = n.fig.sg + n.fig.v;
        st = n.st;
        z = n.z;
        if (n.bl) L.unshift(`${n.bl} blocked`);
      } else if (n.bl) {
        main = String(n.bl);
        st = KC.guard;
        z = Math.round((n.me ? 22 : 18) * big);
        L.unshift('blocked');
      } else if (L.length) {
        main = L.shift();
        st = n.ws || '#e9dcc0';
        z = n.wz || Math.round(15 * big);
      }
      const M = [...n.M].slice(0, 2).map(([k, c]) => (c ? c + ' ' : '') + WN[k]);
      if (!main) {
        if (!M.length) return (n.txt = {});
        main = M.join(', ');
        st = KC[[...n.M.keys()][0]];
        z = Math.round(LINE * big);
      }
      const x = this.x,
        lz = Math.round(LINE * Math.min(1.2, big)),
        most = Math.max(118 * big, 2.3 * this.geo.cw);
      x.font = `600 ${lz}px ${FN}`;
      let line = '';
      for (const s of L.slice(0, 2)) if (!line) line = s;
        else if (x.measureText(line + ', ' + s).width <= most) line += ', ' + s;
      const lw = line ? x.measureText(line).width : 0;
      x.font = `800 ${z}px ${FN}`;
      return (n.txt = { main, st, z, line, lz, lw, dg: /^[-\d]+$/.test(main), w: x.measureText(main).width });
    },
    // everything a word may not lie on, as it is in this picture
    walls_() {
      const z = this.big_(),
        s = this.sl,
        o = [];
      if (!this.busy() && s && s.I === this.I) o.push(...s.hard.filter(b => !b.body), ...s.L);
      else {
        for (const v of this.V.values()) {
          if (v.dead || v.leave || !(v.in > 0.4) || v.ty === 'keg' || (v.slk > 0.5 && !v.boss && !v.tag)) continue;
          o.push(this.barBox(v, z));
          if (v.cap != null && v.px != null) o.push({ x0: v.px - v.pS * 0.15, x1: v.px + v.pS * 0.15, y0: v.py - v.pS * 0.15, y1: v.py + v.pS * 0.15 });
        }
        o.push(...this.aimBox(this.x, z));
      }
      for (const b of [this.B, this.co]) if (b?.box) o.push(b.box);
      return o;
    },
    // where it goes: gives back the box, or null
    fit_(n, w, h, H, S) {
      const R = this.R,
        top = R.y + (R.y > 8 ? -2 : 4);
      let best = null;
      for (const [a, b] of ROUND) {
        const cx = clamp(n.x + a * (w / 2 + n.S * 0.3), R.x + w / 2 + 2, R.x + R.w - w / 2 - 2),
          y0 = clamp(n.y - h - 2 + b * n.S * 0.55, top, R.y + R.h - h),
          q = { x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + h };
        if (H.some(o => o !== n.box && lap(q, o))) continue;
        let c = Math.hypot(cx - n.x, y0 + h + 2 - n.y) * 2;
        for (const o of S) c += over(q, o) * (o.id === n.v ? 0.12 : o.me ? 0.7 : 0.3);
        if (!best || c < best.c) best = { c, ...q };
      }
      return best;
    },
    nums(x, dt) {
      this.words_(x, dt);
      if (!this.N.length) return;
      const H = this.walls_(),
        B = [...this.V.values()].filter(v => !v.dead && !v.leave && v.o?.p).map(v => ({ id: v.id, me: v.me, x0: v.o.p.x - v.o.S * 0.22, x1: v.o.p.x + v.o.S * 0.22, y0: v.o.y - v.o.S * 0.86, y1: v.o.y }));
      // who is spoken of longest keeps his place, whoever comes later finds another
      const L = this.N.slice();
      for (const n of L) {
        const T = this.word_(n);
        if (!T.main || n.t > n.d) continue;
        if (n.me && this.thr && (n.fig || n.bl)) n.t = Math.min(n.t, n.d * 0.55);
        if (n.next && n.t > 0.42) {
          const q = n.next;
          this.N.splice(this.N.indexOf(n), 1);
          for (const a of q) this.tell(...a);
          continue;
        }
        const others = L.filter(o => o !== n && o.box && o.t <= o.d && this.N.includes(o)).map(o => o.box),
          W = [...H, ...others],
          pad = 4;
        let ok = n.box && n.of === T && !W.some(o => lap(n.box, o));
        if (!ok) {
          n.box = null;
          for (const [f, line] of [[1, 1], [1, 0], [0.76, 0]]) {
            if (line && !T.line) continue;
            const z = T.z * f,
              w = Math.max(T.w * f * 1.06, line ? T.lw : 0) + pad * 2,
              h = z * 0.84 + (line ? T.lz * 1.12 : 0) + pad,
              q = this.fit_(n, w, h, W, B);
            if (!q) continue;
            Object.assign(n, { box: q, f, line, of: T });
            break;
          }
        }
        if (!n.box) {
          /* no room anywhere: it waits for some, and not for ever */ if ((n.wt += dt) > 1.2) n.t = n.d + 1;
          continue;
        }
        n.t += dt;
        const q = n.t / n.d,
          { box } = n,
          X = (box.x0 + box.x1) / 2,
          z = T.z * n.f,
          Y = box.y0 + pad / 2,
          s = n.f * (this.cm ? 1 : n.t < 0.12 ? lerp(1.2, 1, eo(n.t / 0.12)) : 1), /* it leaps upwards, away from its line */
          up = (s / n.f - 1) * z * 0.42;
        x.globalAlpha = q > 0.74 ? Math.max(0, (1 - q) / 0.26) : 1;
        // set by its middle, so that it leaps where it stands
        if (T.dg) {
          const g = Glyph.strip(T.st, T.z);
          Glyph.stamp(x, g, T.main, Glyph.width(g, T.main), X, Y - up + z * 0.42 - (g.p + T.z * 0.5) * s, s);
        } else {
          const g = Glyph.get(T.main, T.st, T.z);
          x.drawImage(g.cv, X - (g.w * s) / 2, Y - up + z * 0.42 - (T.z * 0.92) * s, g.w * s, g.h * s);
        }
        if (n.line) {
          const u = Glyph.get(T.line, '#e9dcc0', T.lz, 600);
          x.drawImage(u.cv, X - u.w / 2, Y + z * 0.84 + T.lz * 0.5 - T.lz * 0.86, u.w, u.h);
        }
      }
      x.globalAlpha = 1;
      this.N = this.N.filter(n => n.t < n.d);
    },
    // a wedge that has been knocked out from under him flies
    wedges(x, v, at, r) {
      if (!v.fk) return;
      v.fk = v.fk.filter(([i, t]) => {
        const k = (this.t - t) / 0.75;
        if (k >= 1) return false;
        const [X, Y] = at(i),
          d = i & 1 ? 1 : -1;
        x.save();
        x.globalAlpha = Math.min(1, (1 - k) * 2);
        x.translate(X + d * k * r * 7, Y - Math.sin(k * 2.4) * r * 5 + k * k * r * 7);
        x.rotate(d * k * 5);
        const s = r * (3.4 - k);
        if (!this.stud(x, 'peg', 0, 0, s)) {
          x.fillStyle = '#e8b25c';
          x.fillRect(-s / 4, -s / 2, s / 2, s);
        }
        x.restore();
        return true;
      });
    },
    // ---------- banners and names: they never lie over anybody once you may act ----------
    // called once a picture, before anything is written
    words_(x, dt) {
      for (const b of [this.B, this.co]) {
        if (!b?.box) continue;
        if (this.busy()) {
          b.q0 = null;
          continue;
        }
        b.q0 ??= b.t;
        const s = this.sl,
          D = s && s.I === this.I ? s.L.concat(s.pv ? [...s.pv.values()] : []) : [];
        if (D.some(q => lap(q, b.box))) b.gone = 1;
        b.d = Math.min(b.d, b.q0 + (b.over ? 0.35 : 1.1));
      }
    },
    banner(x) {
      const b = this.B,
        W = Math.min(this.W, this.R.w + 16),
        H = this.H,
        MX = this.R.x + this.R.w / 2; /* over the board, not under the cards beside it */
      b.t += this.rdt;
      const a = b.gone ? 0 : Math.min(1, b.t * 4, (b.d - b.t) * 2.4);
      if (a <= 0 && b.t > 0.1) {
        this.B = null;
        if (this.BQ?.length) this.big(...this.BQ.shift());
        return;
      }
      const hero = b.k > 1,
        bs = b.k === 2 && this.hero;
      let z = Math.min(hero ? 36 : 27, W * (hero ? 0.086 : 0.066));
      x.font = `700 ${z}px ${FG}`;
      const w0 = x.measureText(b.s).width;
      if (w0 > W * 0.86) z *= (W * 0.86) / w0;
      z = Math.round(z);
      x.font = `500 14px ${FN}`;
      const sw = b.sub ? Math.min(W * 0.92, x.measureText(b.sub).width) : 0,
        w = Math.max(Math.min(w0, W * 0.86), sw) + 10,
        hh = z * 1.15 + (b.sub ? 20 : 4),
        /* where nobody stands */ y = (b.y ??= bs ? Math.min(H * 0.6, this.head(this.hero).y - this.hero.o.S * 0.95 - 30) : this.free_(MX, w / 0.84, hh, b) + z),
        e = eo(Math.min(1, b.t * 2.2)),
        g = Glyph.get(b.s, b.c, z, 700, FG);
      b.box = { x0: MX - w / 2, x1: MX + w / 2, y0: y - z, y1: y - z + hh + 9 };
      this.soft(x, MX, y + hh / 2 - z * 0.7, Math.min(W * 0.62, 420), hh * 1.15, 0.86 * a);
      x.globalAlpha = a;
      const s = 1 + (1 - e) * 0.16;
      x.drawImage(g.cv, MX - (g.w * s) / 2, y - g.h * s * 0.74 + z * 0.06, g.w * s, g.h * s);
      if (b.sub) {
        x.globalAlpha = a * clamp((b.t - 0.18) * 5, 0, 1);
        x.font = `500 14px ${FN}`;
        x.fillStyle = '#e9dcc0';
        x.fillText(b.sub, MX, y + z * 0.28 + 12, W * 0.92);
      }
      x.globalAlpha = 1;
    },
    // ---------- over the calm board ----------
    // where everything over the heads goes, worked out once for as long as nothing has moved
    laidOut(x) {
      let at = 0;
      for (const v of this.V.values()) at += v.X * 31 + v.Y * 7 + (v.in > 0.4 && !v.dead && !v.leave ? 1e3 : 0);
      at += this.capT ? 1e4 : 0; /* the captain's plaque is there while they wake */
      const s = this.sl;
      if (s && s.I === this.I && s.z === this.big_() && s.cw === this.geo.cw && Math.abs(s.cy - this.cy) < 0.01 && Math.abs(s.at - at) < 0.02) return s;
      const D = this.signLay(x);
      D.at = at;
      return D;
    },
    // a short thread from a plate that had to move to whose it is, and a stud where it is made fast
    tether(x, x0, y0, x1, y1, z, col) {
      x.lineCap = 'round';
      for (const [w, c] of [[4.2 * z, 'rgba(6,8,9,.75)'], [1.6 * z, col]]) {
        x.lineWidth = w;
        x.strokeStyle = c;
        x.beginPath();
        x.moveTo(x0, y0);
        x.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 3 * z, x1, y1);
        x.stroke();
      }
      if (!this.stud(x, 'float', x1, y1, 8 * z)) {
        x.beginPath();
        x.arc(x1, y1, 2.6 * z, 0, 7);
        x.fillStyle = col;
        x.fill();
      }
    },
    // the near half of the rim of your own square, before your feet and over your lamp: pale where nothing gets through, red on dark where it does. The far half lies on the ground (paint, 6_ten.js)
    ownRim(x) {
      const g = this.I.ground,
        m = this.hero,
        q = g?.ok && m && !g.after && g.L.find(q => q.own);
      if (!q?.k || q.y !== m.y || q.c !== m.c) return;
      const G = this.geo,
        r = q.y + this.off,
        c = q.c - this.cx,
        at = (a, b) => [G.xr(c + a, r + b), G.yr(r + b)],
        z = this.big_(),
        bad = q.k !== 'safe';
      x.lineCap = x.lineJoin = 'round';
      for (const [w, col] of bad ? [[6.5, 'rgba(18,2,3,.9)'], [2.8, '#ff5638']] : [[5, 'rgba(8,12,12,.55)'], [2.4, '#fff3d2']]) {
        x.lineWidth = w * z;
        x.strokeStyle = col;
        x.beginPath();
        [at(0.05, 0.42), at(0.05, 0.94), at(0.95, 0.94), at(0.95, 0.42)].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
        x.stroke();
      }
    },
    // moved aside: a thread to whose it is. Under the life bars and shields, so that it strikes no figure out
    tethers(x) {
      if (!this.I.sign?.size && !this.I.mine) return;
      for (const q of this.laidOut(x).L)
        if (q.b && Math.hypot(q.cx - q.u.t.x, q.cy + q.b.h / 2 - q.u.t.y) > 16 * q.b.z) this.toHim(x, q, q.u.v, q.b.z, q.u.s.to === 'me' && !q.u.s.kept ? '#ff9a72' : q.u.s.miss || q.u.s.good ? '#8fd3cb' : '#d3a660');
    },
    // from a plate, q, to somebody: made fast on the side of him that is nearest
    toHim(x, q, v, z, col) {
      const o = this.place(v),
        t = this.top_(v),
        w = o.S * (v.boss ? 0.26 : 0.15),
        mx = (q.x0 + q.x1) / 2,
        X = clamp(mx, t.x - w, t.x + w),
        Y = clamp((q.y0 + q.y1) / 2, t.y + t.S * 0.07, t.y + t.S * 0.34),
        a = clamp(X, q.x0 + 5, q.x1 - 5),
        b = clamp(Y, q.y0 + 3, q.y1 - 3);
      if (Math.hypot(a - X, b - Y) > 7 * z) this.tether(x, a, b, X, Y, z, col);
    },
    // what the card you hold would do to each of them: a figure over his head, and under it, in one box with it, why it counts more. Nearest to you first
    weighLay(x, W, z, hard, soft) {
      const T = { asleep: 'asleep', jump: 'jump' },
        told = new Set(),
        out = new Map(),
        R = this.R,
        h = this.hero,
        far = u => (this.I.look === u.v.id ? -1 : h ? Math.hypot(u.v.X - h.X, u.v.Y - h.Y) : 0);
      W.sort((a, b) => far(a) - far(b));
      for (const { v, pv, t } of W) {
        const keg = v.ty === 'keg',
          kind = pv.dead || keg ? 'skull' : pv.g > 0 ? 'g' : 'd',
          s = kind === 'g' ? '+' + pv.g : (pv.d < 0 ? '+' : '-') + Math.abs(pv.d),
          fs = Math.round((kind === 'g' ? 19 : W.length > 3 ? 18 : 23) * z);
        x.font = `700 ${fs}px ${FG}`;
        const w0 = kind === 'skull' ? 28 * z : x.measureText(s).width + (kind === 'g' ? 20 * z : 0),
          h0 = kind === 'skull' ? 28 * z : fs * 0.86;
        x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
        let best = null;
        const w1 = T[pv.xw] || 'from behind',
          V = pv.x && !keg ? [...(told.has(w1) ? [] : [`${w1} \u00d7${pv.x}`]), `\u00d7${pv.x}`, ''] : [''];
        V.forEach((n, i) => {
          const wn = n ? x.measureText(n).width : 0,
            w = Math.max(w0, wn) + 6,
            H = h0 + (n ? 14 * z : 0) + 4;
          for (const [a, b] of ROUND) {
            const cx = clamp(t.x + a * (w / 2 + t.S * 0.22), R.x + w / 2 + 2, R.x + R.w - w / 2 - 2),
              y0 = Math.max(R.y - (R.y > 8 ? 4 : -2), t.y - H + b * t.S * 0.5),
              q = { x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + H };
            let c = i * 70 + Math.hypot(cx - t.x, y0 + H - t.y) * 2.4;
            for (const o of hard) if (lap(q, o)) c += 3000 + over(q, o) * 8;
            for (const o of soft) c += over(q, o) * (o.id === v.id ? 0.1 : 0.5);
            const d0 = Math.hypot(cx - t.x, y0 + H - t.y);
            for (const o of W) if (o.v !== v && Math.hypot(cx - o.t.x, y0 + H - o.t.y) < d0) c += 260;
            if (!best || c < best.c) best = { c, ...q, cx, n, s, fs, kind, h0, z, far: d0 > 20 * z, v, t, pv, keg };
          }
        });
        if (best.n && best.n[0] !== '\u00d7') told.add(w1);
        out.set(v.id, best);
        hard.push(best);
      }
      return out;
    },
    weighed(x) {
      const D = this.laidOut(x).pv;
      for (const q of D.values()) {
        if (q.keg) continue; /* 6_mob.js: it burns */
        const { cx, z, pv } = q,
          y = q.y0 + 2 + q.h0;
        if (q.far) this.toHim(x, q, q.v, z, 'rgba(255,226,170,.8)');
        if (q.kind === 'skull') this.ico(x, 'skull', cx, q.y0 + 2 + q.h0 / 2, (27 + Math.sin(this.t * 6)) * z, '#ffe2a0');
        else {
          let X = cx;
          if (q.kind === 'g') {
            this.ico(x, 'shell', q.cx - (q.x1 - q.x0) / 2 + 11 * z, y - q.h0 * 0.42, 17 * z, KC.guard);
            X += 9 * z;
          }
          x.font = `700 ${q.fs}px ${FG}`;
          x.lineWidth = 5;
          x.strokeStyle = 'rgba(6,8,10,.92)';
          x.strokeText(q.s, X, y - q.h0 * 0.1);
          x.fillStyle = q.kind === 'g' ? '#ffe2b0' : pv.x ? '#ffd27a' : pv.d < 0 ? '#86efb0' : '#fff6e2';
          x.fillText(q.s, X, y - q.h0 * 0.1);
        }
        if (q.n) {
          x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
          x.lineWidth = 4;
          x.strokeStyle = 'rgba(6,8,10,.95)';
          x.strokeText(q.n, cx, q.y1 - 4 * z);
          x.fillStyle = '#ffd27a';
          x.fillText(q.n, cx, q.y1 - 4 * z);
        }
      }
    }
  });
}
