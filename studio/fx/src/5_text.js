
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
    x.shadowColor = 'rgba(2,5,7,.95)'; x.shadowBlur = px * .3 * d; x.shadowOffsetY = px * .05 * d; x.strokeStyle = 'rgba(3,7,9,.5)'; x.lineWidth = Math.max(1.5, px * .085); x.strokeText(s, p, y); x.shadowColor = 'transparent'; x.fillStyle = mix(c[0], c[1], this.st[style] ? .42 : .55); x.fillText(s, p, y); cv._s = s; g = { cv, w: w + p * 2, h: px * 1.15 + p * 2, tw: w }; this.m.set(k, g); return g;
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
  big_() { return clamp(this.geo.cw / 52, 1, 1.45); }, // figures grow with the squares
      big(s, c, sub, k = 0) { if (this.B && this.B.s !== s && this.B.t < this.B.d - .25) { if ((this.BQ ??= []).length < 3) this.BQ.push([s, c, sub, k]); this.B.d = Math.min(this.B.d, Math.max(this.B.t + .5, 1.1)); return; } this.B = { s, c, sub, t: 0, k, d: k === 2 ? 2.1 : k === 3 ? 1.5 : 1.8 }; },
  skull(x, cx, cy, s) { const q = this.sk || (this.sk = new Path2D(IC.skull)); x.save(); x.translate(cx - 32 * s, cy - 32 * s); x.scale(s, s); x.lineWidth = 13; x.strokeStyle = 'rgba(8,16,20,.92)'; x.stroke(q); x.fillStyle = '#fff6e2'; x.fill(q, 'evenodd'); x.restore(); },
        // a soft dark breath behind words, never a box
  soft(x, cx, cy, rx, ry, a) { x.save(); x.globalAlpha = a; x.translate(cx, cy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(3,7,9,1)'); g.addColorStop(.45, 'rgba(3,7,9,.72)'); g.addColorStop(1, 'rgba(3,7,9,0)'); x.fillStyle = g; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore(); },
  // ----- loot -----
          });
