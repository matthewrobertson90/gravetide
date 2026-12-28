
// ================= overlay: numbers, bars, labels, banners =================
const FN = '"Gravetide Text",sans-serif', FG = '"Gravetide Display","Gravetide Text",serif';
// rendered once per style and string, then stamped; keeps a screen full of numbers cheap
const Glyph = {
  m: new Map(), S: new Map(), clear() { this.m.clear(); this.S.clear(); },
  // style: top colour, bottom colour, edge, glow
  st: { fire: ['#fff0c4', '#ff6a2a', '#3a0d06', '#ff5a1e'], cold: ['#ffffff', '#5fd0ff', '#06283c', '#3fb8ff'], light: ['#fffbe0', '#ffcf3a', '#3a2604', '#ffc22e'], phys: ['#ffffff', '#e2c79c', '#1c1712', '#a58a60'], void: ['#f6e8ff', '#a463ff', '#1c0838', '#8a3cff'], dot: ['#f4ffd8', '#9bd63a', '#16260a', '#7cc21c'], crit: ['#ffffff', '#ffc93c', '#4a1404', '#ff8a1e'], ouch: ['#ffd9d2', '#ff4b46', '#30050a', '#ff2a2a'] },
  get(s, style, px, font = 800, face = FN) {
    const k = s + '|' + style + '|' + px + '|' + font; let g = this.m.get(k); if (g) return g; if (this.m.size > 120) this.m.clear(); const c = this.st[style] || [mix(style, '#ffffff', .55), style, '#0a1216', style], d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'); let x = cv.getContext('2d'); const f = `${font} ${px}px ${face}`; x.font = f; const w = x.measureText(s).width, p = Math.ceil(px * .42); cv.width = Math.ceil((w + p * 2) * d); cv.height = Math.ceil((px * 1.15 + p * 2) * d); x.scale(d, d); x.font = f; x.lineJoin = 'round'; const y = p + px * .86;
// flat colour on a soft shadow: no outline, no gradient
    x.shadowColor = 'rgba(2,5,7,.95)'; x.shadowBlur = px * .3 * d; x.shadowOffsetY = px * .05 * d; x.strokeStyle = 'rgba(3,7,9,.5)'; x.lineWidth = Math.max(1.5, px * .085); x.strokeText(s, p, y); x.shadowColor = 'transparent'; x.fillStyle = mix(c[0], c[1], this.st[style] ? .42 : .55); x.fillText(s, p, y); g = { cv, w: w + p * 2, h: px * 1.15 + p * 2, tw: w }; this.m.set(k, g); return g;
  },
  // damage numbers change all the time, so they are set from a strip of digits drawn once per style: a row of glow, a row of edge, a row of face
  CH: '0123456789.km-',
  strip(style, px) {
    const k = style + px; let g = this.S.get(k); if (g) return g; if (this.S.size > 40) this.S.clear(); const c = this.st[style] || [mix(style, '#ffffff', .55), style, '#0a1216', style], d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), f = `800 ${px}px ${FN}`, p = Math.ceil(px * .42), h = Math.ceil((px * 1.15 + p * 2) * d) / d, X = {}; let x = cv.getContext('2d'), at = 0; x.font = f; for (const q of this.CH) { const a = x.measureText(q).width; X[q] = [at, a]; at += Math.ceil((a + p * 2) * d) / d; } cv.width = Math.ceil(at * d); cv.height = Math.ceil(h * d * 3); x = cv.getContext('2d'); x.scale(d, d); x.font = f; x.lineJoin = 'round'; x.strokeStyle = 'rgba(3,7,9,.55)'; x.lineWidth = Math.max(1.5, px * .085); const y = p + px * .86;
    for (const q of this.CH) { const l = X[q][0]; x.save(); x.beginPath(); x.rect(l, 0, X[q][1] + p * 2, h * 3); x.clip(); x.shadowColor = 'rgba(2,5,7,.95)'; x.shadowBlur = px * .3 * d; x.strokeText(q, l + p, y); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.strokeText(q, l + p, y + h); x.fillStyle = mix(c[0], c[1], this.st[style] ? .42 : .55); x.fillText(q, l + p, y + h * 2); x.restore(); }
    g = { cv, X, d, p, h }; this.S.set(k, g); return g;
  },
  width(g, s) { let w = 0; for (let i = 0; i < s.length; i++) w += g.X[s[i]][1]; return w; },
  // x is the middle, y the top of the text box
  stamp(x, g, s, w, X, y, k) { const { d, p, h } = g; for (let r = 0; r < 3; r++) { let l = X - (w / 2 + p) * k; for (let i = 0; i < s.length; i++) { const q = g.X[s[i]], cw = q[1] + p * 2; x.drawImage(g.cv, q[0] * d, r * h * d, cw * d, h * d, l, y, cw * k, h * k); l += q[1] * k; } } },
};
Object.assign(Field.prototype, {
  // nudge a new number clear of the ones already up
  room(n) { const w = String(n.s).length * n.z * .56; const top = this.R ? this.R.y + 44 : 46; n.y = Math.max(top, n.y); for (let k = 0; k < 14; k++) { const o = this.N.find(q => q !== n && q.t < q.d * .7 && Math.abs(q.y - 38 * eo(q.t / q.d) - n.y) < (q.z + n.z) * .5 + (q.sub ? 12 : 0) && Math.abs(q.x - n.x) < (w + String(q.s).length * q.z * .56) / 2); if (!o) return; if (k & 1) n.y += (k & 2 ? 1 : -1) * n.z * .9 * (1 + (k >> 2)); else n.x += (n.x >= o.x ? 1 : -1) * n.z * .9; n.x = clamp(n.x, w / 2, this.W - w / 2); n.y = Math.max(top, n.y); } },
  big_() { return clamp(this.geo.cw / 52, 1, 1.45); }, // figures grow with the squares
  pop(x, y, s, st, z, crit = 0) { z = Math.round(z * this.big_()); if (this.N.length > 44) this.N.splice(0, this.N.length - 44); const n = { x, y, s, st, z, crit, t: 0, vx: (Math.random() - .5) * 60, d: crit ? 1.15 : .95 }; this.N.push(n); this.room(n); return n; },
      big(s, c, sub, k = 0) { if (this.B && this.B.s !== s && this.B.t < this.B.d - .25) { if ((this.BQ ??= []).length < 3) this.BQ.push([s, c, sub, k]); this.B.d = Math.min(this.B.d, Math.max(this.B.t + .5, 1.1)); return; } this.B = { s, c, sub, t: 0, k, d: k === 2 ? 2.1 : k === 3 ? 1.5 : 1.8 }; },
      nums(x, dt) { for (const n of this.N) { n.t += dt; const q = n.t / n.d; if (q >= 1 || q < 0) continue; const dg = n.dg ?? (n.dg = /^[-\d.km]+$/.test(n.s)), g = dg ? Glyph.strip(n.st, n.z) : Glyph.get(n.s, n.st, n.z), tw = dg ? Glyph.width(g, n.s) : g.tw, s = n.crit ? (n.t < .09 ? lerp(2.1, .92, n.t / .09) : n.t < .16 ? lerp(.92, 1.06, (n.t - .09) / .07) : 1.06 - q * .1) : n.t < .07 ? lerp(1.5, 1, n.t / .07) : 1 - Math.max(0, q - .6) * .5, y = n.y - (n.crit ? 46 : 38) * eo(Math.min(1, q * 1.15)) + q * q * 10, mg = tw * .5 * s + 3 + (this.foc.z - 1) * this.W * .5, X = clamp(n.x + n.vx * eo(q) * .6, mg, this.W - mg); x.globalAlpha = q > .62 ? (1 - q) / .38 : 1; if (dg) Glyph.stamp(x, g, n.s, tw, X, y - g.h * s * .72, s); else x.drawImage(g.cv, X - g.w * s / 2, y - g.h * s * .72, g.w * s, g.h * s); if (n.sub) { const u = Glyph.get(n.sub, '#e9dcc0', 14, 600), ux = clamp(X, u.w / 2, this.W - u.w / 2); x.drawImage(u.cv, ux - u.w / 2, y + n.z * .1, u.w, u.h); } } x.globalAlpha = 1; this.N = this.N.filter(n => n.t < n.d); },
  skull(x, cx, cy, s) { const q = this.sk || (this.sk = new Path2D(IC.skull)); x.save(); x.translate(cx - 32 * s, cy - 32 * s); x.scale(s, s); x.lineWidth = 13; x.strokeStyle = 'rgba(8,16,20,.92)'; x.stroke(q); x.fillStyle = '#fff6e2'; x.fill(q, 'evenodd'); x.restore(); },
        // a soft dark breath behind words, never a box
  soft(x, cx, cy, rx, ry, a) { x.save(); x.globalAlpha = a; x.translate(cx, cy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(3,7,9,1)'); g.addColorStop(.45, 'rgba(3,7,9,.72)'); g.addColorStop(1, 'rgba(3,7,9,0)'); x.fillStyle = g; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore(); },
  banner(x) {
    const b = this.B, W = Math.min(this.W, this.R.w + 16), H = this.H, MX = this.R.x + this.R.w / 2; /* over the board, not under the cards beside it */ b.t += this.rdt; const a = Math.min(1, b.t * 4, (b.d - b.t) * 2.4); if (a <= 0 && b.t > .1) { this.B = null; if (this.BQ?.length) this.big(...this.BQ.shift()); return; } const hero = b.k > 1, bs = b.k === 2 && this.hero, y = bs ? Math.min(H * .60, this.head(this.hero).y - this.hero.o.S * .95 - 30) : H * (hero ? .86 : .47), e = eo(Math.min(1, b.t * 2.2)); let z = Math.min(hero ? 36 : 27, W * (hero ? .086 : .066)); x.font = `700 ${z}px ${FG}`; const w0 = x.measureText(b.s).width; if (w0 > W * .86) z *= W * .86 / w0; z = Math.round(z); const g = Glyph.get(b.s, b.c, z, 700, FG), hh = z * 1.15 + (b.sub ? 20 : 4);
    this.soft(x, MX, y + hh / 2 - z * .7, Math.min(W * .62, 420), hh * 1.15, .86 * a); x.globalAlpha = a; 
    const s = 1 + (1 - e) * .16; x.drawImage(g.cv, MX - g.w * s / 2, y - g.h * s * .74 + z * .06, g.w * s, g.h * s); if (b.sub) { x.globalAlpha = a * clamp((b.t - .18) * 5, 0, 1); x.font = `500 14px ${FN}`; x.fillStyle = '#e9dcc0'; x.fillText(b.sub, MX, y + z * .28 + 12, W * .92); } x.globalAlpha = 1;
  },
  // ----- loot -----
          });
Object.assign(Field.prototype, {
  say(v, s, c, z = 17) { if (this.N.filter(n => n.s === s && n.t < n.d * .7).length > 2) return; const p = this.head(v), n = this.pop(p.x, p.y - p.s * .75, s, c, z); n.vx = 0; n.d = 1.1; },
});
