// ================= what you win is felt: it comes out of the body or the chest, is held up in its own light, and lands in you with weight =================
// Every 'loot' event comes here, and a floor of the way down that gives a power. c.js says what it is: e.ks its pictures, e.s its name, e.n how many, e.z how great (worth.js), e.up that it is better than what he wears, e.stage that it is held up.
// Salt: grains burst out, hang, and fly into you one after another while the sum counts up over your head.
// Whatever goes into the pack (e.pack): a light with the thing in it leaves the body and flies to the pack at the top (this.sack says where that is), pale and quick for what is no better than his own, warm and with a moment's hanging for what is. Several leave one after another and arrive as a run of notes. When it is there, this.got(e) lets the pack answer.
// What is great (e.stage: Named, Kept, the first find of a life) only comes out of the body here: this.give(e, where, done) holds it up over the screen (prize.js) and the turn waits for "Take it" (this.pin).
// Nothing else is waited for: the turn goes on as soon as the thing has been seen to leave the body (BEATS.SEE). A tap hastens it like everything else (hurry). With calm motion it flies straight, and nothing sparks.
{
  const was = { run: Field.prototype.run, text: Field.prototype.text, start: Field.prototype.start, rest: Field.prototype.rest },
    TINT = [[0.75, 0.72, 0.64], [0.7, 0.82, 0.92], [1, 0.76, 0.26], [1, 0.46, 0.16], [0.72, 1, 1]],
    HEX = ['#e4dcc8', '#dbe6ee', '#ffd968', '#ffa45c', '#dffcff'],
    // seconds: up out of the body, held, down into you
    TIME = { 2: [0.3, BEATS.T[2].held, 0.26], 3: [0.32, BEATS.T[3].held, 0.26], 4: [0.4, BEATS.T[4].held, 0.28] },
    // into the pack, plain and better, seconds: up out of the body, hanging, the flight
    FLY = [[0.16, 0, 0.42], [0.22, 0.24, 0.46]],
    PALE = [0.74, 0.86, 0.9],
    WARM = [1, 0.74, 0.28],
    RISE = 0.5,
    LAST = 1.1, // the sum stays to be read after the last grain; the turn does not wait for that
    GRAIN = [[22, 311, 32, 33], [283, 318, 80, 59]], // two loose lumps cut from the picture of the sack
    back = p => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2),
    FANS = {},
    // drawn once a colour: brightness round the circle from a few slow waves, no edge anywhere, gone before the rim
    shafts = (i, c) => {
      const k = i + c.join();
      if (FANS[k]) return FANS[k];
      const v = document.createElement('canvas'),
        n = 256;
      v.width = v.height = n * 2;
      const x = v.getContext('2d'),
        w = c.map((q, j) => q * 0.72 + 0.28 * [1, 0.86, 0.66][j]),
        f = [[3, 7, 11], [2, 5, 13]][i];
      if (x.createConicGradient) {
        const g = x.createConicGradient(0, n, n);
        for (let j = 0; j <= 120; j++) {
          const b = (j / 120) * TAU,
            m = 0.5 + 0.22 * Math.sin(b * f[0] + 1 + i) + 0.17 * Math.sin(b * f[1] + 2.3) + 0.11 * Math.sin(b * f[2] + 4 * i);
          g.addColorStop(j / 120, rgba(w, clamp(m * m * 1.25, 0, 1)));
        }
        x.fillStyle = g;
        x.fillRect(0, 0, n * 2, n * 2);
      }
      const r = x.createRadialGradient(n, n, 0, n, n, n);
      r.addColorStop(0, 'rgba(0,0,0,.85)');
      r.addColorStop(0.35, 'rgba(0,0,0,.42)');
      r.addColorStop(0.7, 'rgba(0,0,0,.1)');
      r.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalCompositeOperation = 'destination-in';
      x.fillStyle = r;
      x.fillRect(0, 0, n * 2, n * 2);
      return (FANS[k] = v);
    },
    rgba = (c, a) => `rgba(${c.map(v => Math.round(v * 255)).join()},${a})`,
    buzz_ = k => typeof buzz === 'function' && buzz(k);
  Object.assign(Field.prototype, {
    start(v) {
      this.tk = [];
      was.start.call(this, v);
      ART.load(['item/x_salt', 'item/cur_flux', 'item/cur_graft']);
    },
    run(e) {
      if (e.t === 'floor' && e.gift?.k === 'power' && this.hero) this.take({ ...e, ks: e.ks, s: '', z: 3, r: 2, y: this.hero.y, c: this.hero.c }, 0.24);
      if (e.t !== 'loot') return was.run.call(this, e);
      if (e.ks) ART.load(e.ks);
      let late = 0;
      if (e.chest) late = this.lid({ y: e.y, c: e.c }) ? 0.22 : 0;
      if (e.pack && this.sack) this.stow(e, late);
      else this.take(e, 0.4, late);
      this.on(e);
    },
    // out of the body and into the pack, each a little after the one before
    stow(e, late = 0) {
      const v = e.id != null && this.V.get(e.id),
        a = this.at(e.y, e.c),
        up = e.up ? 1 : 0,
        l = this.tk.findLast(q => q.fly),
        gap = l ? Math.max(0, BEATS.RUN - l.t) : 0,
        n = l && l.t < l.d + 0.35 ? l.i + 1 : 0,
        T = FLY[up].map(t => (this.cm ? t * 0.8 : t));
      this.tk.push({ e, fly: 1, up, i: n, T, d: T[0] + T[1] + T[2], t: -Math.max(late, gap), x: v?.wx ?? a.x, y: v?.wy_ ?? a.y - this.geo.cw * 0.4, c: up ? WARM : PALE, L: [] });
      this.wait += (late + (n ? 0.04 : BEATS.SEE[up])) * 1000 * this.pc;
    },
    take(e, h = 0.4, late = 0) {
      const v = e.id != null && this.V.get(e.id),
        a = this.at(e.y, e.c),
        U = this.geo.cw,
        z = e.z || 1,
        cm = this.cm,
        q = { e, z, t: -late, h, x: v?.wx ?? a.x, y: v?.wy_ ?? a.y - U * 0.4, c: TINT[e.r ?? 1] || TINT[1], hex: HEX[e.r ?? 1] || HEX[1] };
      if (z === 1) {
        const n = cm ? 6 : clamp(11 + Math.round(Math.sqrt(e.n || 1)), 13, 26);
        q.box = e.chest ? 1 : 0;
        // each leaves at its own moment, is thrown high, and turns towards you as it falls
        q.g = Array.from({ length: n }, (_, i) => ({ i: i % 2, t0: (i / n) * 0.2, x: rnd(-1, 1), v: rnd(0.75, 1.2), r: rnd(6), w: rnd(-9, 9), s: rnd(0.24, 0.44) * (i % 2 ? 1.35 : 1), go: 0.5 + (i / n) * 0.42, in: 0 }));
        q.d = 1.25;
        q.got = 0;
      } else {
        const T = TIME[z].map(t => (cm ? t * 0.8 : t));
        q.T = T;
        q.d = T[0] + T[1] + T[2];
        if (e.stage && this.give) {
          q.give = this.pin = 1;
          q.d = RISE;
        }
      }
      this.tk.push(q);
      /* the salt flies while the turn goes on */ if (!q.give) this.wait += (late + (z === 1 ? 0.06 : q.d + 0.06)) * 1000;
    },
    // the moment it leaves the ground
    leaves(q) {
      const X = this.FX,
        U = this.geo.cw,
        z = q.z,
        pan = { x: q.x / this.W };
      if (z === 1) sfx('drop1', { ...pan, v: 1.1 });
      else {
        if (q.give) sfx('drop1', { ...pan, v: 1.2 });
        else BEATS.land(z, pan);
        this.kick([0, 0, 3, 6, 9][z]);
        if (z === 4 && !this.cm) this.flashK(q.c, 0.22);
      }
      if (!this.g) return;
      X.sparks(q.x, q.y, z === 1 ? 12 : 10 + z * 8, 220 + z * 60, z === 1 ? LC.gold : q.c);
      X.lum(q.x, q.y, U * (1.4 + z * 0.4), z === 1 ? LC.gold : q.c, 1.1, 0.6);
      if (z > 1) X.shock(q.x, q.y + U * 0.35, U * (0.9 + z * 0.45), q.c, 0.55, 0.9, 0.07, this.cm ? 0 : 0.4);
    },
    // the moment it is yours
    lands(q) {
      const X = this.FX,
        U = this.geo.cw,
        p = this.meAt(),
        y = p.y - p.S * 0.42,
        z = q.z,
        c = z === 1 ? LC.gold : q.c,
        pan = { x: p.x / this.W };
      this.kick([0, 0, 7, 11, 15][z]);
      if (this.hero && !this.hero.dead && !(z === 1 && this.busy())) this.hero.B.hit(0, -1, (this.cm ? 0.15 : 0.5) + z * 0.2, 1);
      BEATS.mine(z, pan);
      if (z === 1) sfx('dropc', { ...pan, v: 1.2 });
      this.got?.(q.e);
      if (!this.g) return;
      X.lum(p.x, y, U * (1.5 + z * 0.5), c, 1.3, 0.55);
      X.sparks(p.x, y, 10 + z * 8, 200 + z * 70, c);
      X.shock(p.x, p.y, U * (0.8 + z * 0.55), c, 0.5, 1, 0.08, this.cm ? 0 : 0.5);
      if (z > 2) X.embers(p.x, y, z * 6, 150, c, 1.1);
    },
    // where it is held up
    shown(q) {
      const R = this.R;
      return { x: lerp(R.x + R.w / 2, q.x, 0.12), y: R.y + R.h * q.h, s: this.geo.cw * (q.z === 4 ? 2.9 : q.z === 3 ? 2.4 : 2) };
    },
    grains(x, q) {
      const im = ART.get('item/x_salt'),
        U = this.geo.cw,
        p = this.meAt(),
        my = p.y - p.S * 0.45,
        n = q.g.length;
      if (q.box) this.chestUp(x, q);
      for (const g of q.g) {
        if (g.in) continue;
        const t = q.t - g.t0;
        if (t < 0) continue;
        const air = Math.min(t, 0.95),
          k = clamp((q.t - g.go) / 0.24, 0, 1);
        let X = q.x + g.x * U * 1.9 * eo(Math.min(1, air / 0.6)),
          Y = Math.min(q.y + U * 0.45, q.y - (q.box ? U * 0.95 : 0) - g.v * U * 5.4 * air + U * 6.4 * air * air);
        if (k >= 1) {
          g.in = 1;
          q.got++;
          BEATS.tick(q.got, n, { x: p.x / this.W });
          /* he is only jogged by it when he is not in the middle of something */ if (this.hero && !this.cm && !this.busy()) this.hero.B.hit(rnd(-0.3, 0.3), -0.3, 0.12, 1);
          if (this.g && q.got % 2) this.FX.sparks(p.x, my, 3, 130, LC.gold);
          if (q.got === n) this.lands(q);
          continue;
        }
        const e = k * k;
        X = lerp(X, p.x, e);
        Y = lerp(Y, my, e) - Math.sin(k * 3.14) * U * 0.35;
        const s = U * g.s * (1 - e * 0.35),
          r = GRAIN[g.i];
        x.save();
        x.translate(X, Y);
        x.rotate(g.r + g.w * t);
        if (im) {
          const f = im.width / 384;
          x.drawImage(im, r[0] * f, r[1] * f, r[2] * f, r[3] * f, -s / 2, (-s * r[3]) / r[2] / 2, s, (s * r[3]) / r[2]);
        } else {
          x.fillStyle = '#eef4f2';
          x.fillRect(-s / 3, -s / 3, s * 0.66, s * 0.66);
        }
        x.restore();
      }
    },
    // one sum for all the salt that is in the air, in the place over your head where everything about you is written (6_say.js), so that it lies on nothing
    purse() {
      const L = this.tk.filter(q => q.z === 1 && q.t > 0);
      if (!L.length) return (this.sum = null);
      const p = (this.sum ??= { n: 0, s: '' });
      for (const q of L) {
        const a = Math.round(((q.e.n || 0) * q.got) / q.g.length);
        p.n += a - (q.had || 0);
        q.had = a;
      }
      if (!p.n || !this.hero || this.hero.dead) return;
      const s = `+${p.n} salt`;
      if (s === p.s) return;
      const n = this.slot_(this.hero);
      n.W.delete(p.s);
      n.W.set(s, 5);
      if (!n.fig && !n.bl) {
        n.wz = Math.round(21 * this.big_());
        n.wr = 5;
        n.ws = '#ffe3a6';
      }
      n.t = Math.min(n.t, 0.12);
      n.d = Math.max(n.d, LAST);
      n.txt = null;
      p.s = s;
    },
    // you stand on it, so the chest is thrown open above you for a moment
    chestUp(x, q) {
      const im = ART.get('prop/chest_open'),
        U = this.geo.cw,
        t = q.t,
        a = clamp(t / 0.2, 0, 1),
        out = clamp((q.d - 0.35 - t) * 4, 0, 1);
      if (!im || !out) return;
      const s = U * 2.1 * (this.cm ? eo(a) : back(a)) * (0.8 + 0.2 * out),
        X = q.x,
        Y = q.y - U * 0.75 - eo(a) * U * 0.35,
        r = U * 2.6,
        g = x.createRadialGradient(X, Y - U * 0.2, 0, X, Y - U * 0.2, r);
      g.addColorStop(0, `rgba(255,190,92,${0.6 * out})`);
      g.addColorStop(0.5, `rgba(255,160,64,${0.18 * out})`);
      g.addColorStop(1, 'rgba(255,150,60,0)');
      x.fillStyle = g;
      x.fillRect(X - r, Y - r, r * 2, r * 2);
      x.save();
      x.globalAlpha = out;
      x.translate(X, Y);
      if (!this.cm) x.rotate(Math.sin(t * 34) * 0.07 * Math.exp(-t * 5));
      x.drawImage(im, -s / 2, -s / 2, s, (s * im.height) / im.width);
      x.restore();
    },
    word(x, s, X, Y, f, c, a, font = FG, w = 700) {
      x.globalAlpha = a;
      x.font = `${w} ${f}px ${font}`;
      x.lineWidth = 5;
      x.strokeStyle = 'rgba(3,9,11,.9)';
      x.strokeText(s, X, Y);
      x.fillStyle = c;
      x.fillText(s, X, Y);
      x.globalAlpha = 1;
    },
    // a line too long for the board is set in two or three
    wrap(x, s, w) {
      const L = [''];
      for (const k of s.split(' ')) {
        const t = L[L.length - 1] ? L[L.length - 1] + ' ' + k : k;
        if (x.measureText(t).width > w && L[L.length - 1]) L.push(k);
        else L[L.length - 1] = t;
      }
      return L;
    },
    // what it is is not said yet: only a light in its colour, out of whoever had it and up to the middle of the screen
    orb(x, q) {
      const p = clamp(q.t / q.d, 0, 1),
        e = p * p * (3 - 2 * p),
        U = this.geo.cw,
        X = lerp(q.x, innerWidth / 2 - this.cv.getBoundingClientRect().left, e),
        Y = lerp(q.y, innerHeight * 0.34, e) - Math.sin(p * 3.14) * U * 0.7,
        r = U * (0.8 + 1.5 * p),
        g = x.createRadialGradient(X, Y, 0, X, Y, r);
      x.fillStyle = `rgba(3,7,9,${0.55 * p})`;
      x.fillRect(0, 0, this.W, this.H);
      g.addColorStop(0, `rgba(255,250,236,${0.95 * Math.min(1, p * 5)})`);
      g.addColorStop(0.16, rgba(q.c, 0.85));
      g.addColorStop(0.5, rgba(q.c, 0.22));
      g.addColorStop(1, rgba(q.c, 0));
      x.fillStyle = g;
      x.fillRect(X - r, Y - r, r * 2, r * 2);
      if (this.g && !this.cm) this.FX.sparks(X, Y, 1, 60, q.c);
    },
    // the light on its way to the pack, with the thing itself in the middle of it for as long as it is near enough to be seen
    flight(x, q) {
      const [a, b, c] = q.T,
        U = this.geo.cw,
        t = q.t,
        to = this.sack() || { x: q.x, y: 0 },
        rise = eo(clamp(t / a, 0, 1)),
        k = clamp((t - a - b) / c, 0, 1),
        e = k * k * (1.6 - 0.6 * k),
        x0 = q.x,
        y0 = q.y - rise * U * (q.up ? 0.95 : 0.6),
        /* a bow, not a line: it leans outwards before it turns up */ side = x0 < to.x ? -1 : 1,
        X = lerp(x0, to.x, e) + side * Math.sin(k * 3.14) * U * (q.up ? 0.7 : 0.4) * (1 - k),
        Y = lerp(y0, to.y, e),
        hang = q.up ? clamp((t - a * 0.5) / (a + b), 0, 1) * (1 - k) : 0,
        r = U * (q.up ? 0.8 + 0.75 * hang : 0.46) * (0.5 + 0.5 * rise) * (1 - 0.35 * e),
        glow = (R, s) => {
          const g = x.createRadialGradient(X, Y, 0, X, Y, R);
          g.addColorStop(0, `rgba(255,250,236,${0.9 * s})`);
          g.addColorStop(0.22, rgba(q.c, 0.75 * s));
          g.addColorStop(0.55, rgba(q.c, 0.2 * s));
          g.addColorStop(1, rgba(q.c, 0));
          x.fillStyle = g;
          x.fillRect(X - R, Y - R, R * 2, R * 2);
        };
      x.save();
      x.globalCompositeOperation = 'lighter';
      // the tail
      if (k > 0) q.L.push([X, Y]);
      if (q.L.length > (q.up ? 12 : 8)) q.L.shift();
      x.lineCap = 'round';
      for (let i = 1; i < q.L.length; i++) {
        const w = i / q.L.length;
        x.strokeStyle = rgba(q.c, w * w * (q.up ? 0.7 : 0.45));
        x.lineWidth = U * w * (q.up ? 0.32 : 0.16);
        x.beginPath();
        x.moveTo(...q.L[i - 1]);
        x.lineTo(...q.L[i]);
        x.stroke();
      }
      if (hang > 0.02) {
        const L = U * 2.5 * hang;
        x.translate(X, Y);
        x.rotate(this.cm ? 0 : t * 0.5);
        x.globalAlpha = 0.85 * hang;
        x.drawImage(shafts(0, q.c), -L, -L, L * 2, L * 2);
        x.rotate(this.cm ? 0 : -t * 0.5);
        x.globalAlpha = 1;
        x.translate(-X, -Y);
      }
      glow(r, 1);
      x.restore();
      let im = null;
      for (const s of q.e.ks || []) if ((im = ART.get(s))) break;
      if (im && k < 0.8) {
        const s = U * (q.up ? 0.95 : 0.66) * (0.45 + 0.55 * rise) * (1 - 0.6 * e),
          h = (s * im.height) / im.width;
        x.globalAlpha = 1 - clamp((k - 0.5) / 0.3, 0, 1);
        x.drawImage(im, X - s / 2, Y - h / 2, s, h);
        x.globalAlpha = 1;
      }
      if (q.up && this.g && !this.cm && k > 0 && k < 0.95) this.FX.sparks(X, Y, 1, 70, q.c);
    },
    // out of the body
    out(q) {
      const X = this.FX,
        U = this.geo.cw,
        pan = { x: q.x / this.W };
      BEATS.leave(q.up, pan);
      if (!this.g) return;
      X.lum(q.x, q.y, U * (q.up ? 2.1 : 1.2), q.c, q.up ? 1.3 : 0.7, q.up ? 0.7 : 0.4);
      X.sparks(q.x, q.y, q.up ? 22 : 7, q.up ? 330 : 190, q.c);
      if (q.up) X.shock(q.x, q.y + U * 0.35, U * 1.25, q.c, 0.5, 0.9, 0.07, 0);
    },
    held(x, q) {
      const [up, st, dn] = q.T,
        t = q.t,
        o = this.shown(q),
        p = this.meAt(),
        U = this.geo.cw,
        R = this.R,
        a = clamp(t / up, 0, 1),
        d = clamp((t - up - st) / dn, 0, 1),
        e = d * d * d,
        on = Math.min(1, a * 1.6) * (1 - d);
      let X = lerp(q.x, o.x, eo(a)),
        Y = lerp(q.y, o.y, eo(a)) - Math.sin(a * 3.14) * U * 0.35,
        s = lerp(U * 0.45, o.s, this.cm ? eo(a) : back(a));
      if (a >= 1 && !this.cm) {
        const b = t - up;
        Y += Math.sin(b * 3.2) * U * 0.045;
        s *= 1 + 0.05 * Math.exp(-b * 6) * Math.cos(b * 22);
      }
      if (d > 0) {
        X = lerp(X, p.x, e);
        Y = lerp(Y, p.y - p.S * 0.45, e) - Math.sin(d * 3.14) * U * 0.3;
        s = lerp(s, U * 0.42, d * d);
      }
      // the shore steps back behind it
      x.fillStyle = `rgba(3,7,9,${[0, 0, 0.3, 0.46, 0.68][q.z] * on})`;
      x.fillRect(0, 0, this.W, this.H);
      const r = o.s * (q.z === 4 ? 1.25 : 1),
        g = x.createRadialGradient(X, Y, 0, X, Y, r);
      g.addColorStop(0, rgba(q.c, 0.62 * on));
      g.addColorStop(0.45, rgba(q.c, 0.2 * on));
      g.addColorStop(1, rgba(q.c, 0));
      x.fillStyle = g;
      x.fillRect(X - r, Y - r, r * 2, r * 2);
      // for a fine one, light through murky water: two soft, uneven fans that drift across each other
      if (q.z > 2 && on > 0.02) {
        const L = o.s * (q.z === 4 ? 2.3 : 1.7) * eo(a);
        x.save();
        x.translate(X, Y);
        x.globalCompositeOperation = 'lighter';
        for (const [i, v] of [[0, 0.1], [1, -0.07]]) {
          x.save();
          x.rotate(i + (this.cm ? 0 : t * v));
          x.globalAlpha = on * (q.z === 4 ? 0.62 : 0.5);
          x.drawImage(shafts(i, q.c), -L, -L, L * 2, L * 2);
          x.restore();
        }
        x.restore();
      }
      let im = null;
      for (const k of q.e.ks || []) if ((im = ART.get(k))) break;
      if (im) {
        const h = (s * im.height) / im.width;
        x.save();
        x.translate(X, Y);
        if (!this.cm) x.rotate(lerp(-0.5, 0, eo(a)) + e * 1.2);
        x.drawImage(im, -s / 2, -h / 2, s, h);
        x.restore();
      }
      const w = clamp((t - up * 0.75) * 7, 0, 1) * (1 - Math.min(1, d * 3));
      if (w > 0 && q.e.s) {
        const z = this.big_(),
          cx = R.x + R.w / 2;
        let f = [0, 0, 22, 25, 30][q.z] * z,
          y = o.y + o.s * 0.5 + f * 0.95;
        x.font = `700 ${f}px ${FG}`;
        const m = x.measureText(q.e.s).width;
        if (m > R.w * 0.92) f *= (R.w * 0.92) / m;
        this.word(x, q.e.s, cx, y, Math.round(f), q.hex, w);
        if (q.e.sub) {
          const k = Math.round(15 * z);
          x.font = `600 ${k}px ${FN}`;
          for (const l of this.wrap(x, q.e.sub, R.w * 0.84).slice(0, 3)) this.word(x, l, cx, (y += k * 1.3), k, '#f4ead4', w, FN, 600);
        }
      }
    },
    text(dt) {
      was.text.call(this, dt);
      if (!this.tk?.length || this.open) return;
      const x = this.x,
        d = this.d;
      this.purse();
      x.setTransform(d, 0, 0, d, 0, 0);
      x.textAlign = 'center';
      x.lineJoin = 'round';
      for (const q of [...this.tk]) {
        const t0 = q.t;
        q.t += (this.ddt || 0) * (this.rush || 1); /* a tap hastens it with everything else */
        if (q.t < 0) continue;
        if (t0 <= 0 && !q.on) {
          q.on = 1;
          q.fly ? this.out(q) : this.leaves(q);
        }
        if (q.fly) {
          if (q.t < q.d) this.flight(x, q);
          else {
            this.tk.splice(this.tk.indexOf(q), 1);
            BEATS.pack(q.up, q.i, { x: (this.sack()?.x ?? this.W) / this.W });
            this.got?.(q.e, q.i);
          }
        } else if (q.z === 1) {
          this.grains(x, q);
          if (q.t >= q.d + 0.1) this.tk.splice(this.tk.indexOf(q), 1);
        } else if (q.give) {
          if (q.t >= q.d) {
            if (!q.up) {
              q.up = 1;
              const B = this.cv.getBoundingClientRect(),
                off = () => {
                  const i = this.tk.indexOf(q);
                  if (i >= 0) this.tk.splice(i, 1);
                  this.pin = 0;
                };
              this.give(q.e, off, B);
            }
          } else this.orb(x, q);
        } else if (q.t >= q.d) {
          this.tk.splice(this.tk.indexOf(q), 1);
          this.lands(q);
        } else this.held(x, q);
      }
      x.globalAlpha = 1;
    }
  });
}
