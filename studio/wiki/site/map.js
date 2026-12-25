'use strict';
// a map you can push about and zoom: the passive tree, the sea chart and the Soundings are all drawn by this. The canvas is only painted when something has changed.
const IMG = {}, image = (f, on) => { let i = IMG[f]; if (!i) { i = IMG[f] = new Image(); i.w = []; i.onload = () => { i.ok = 1; i.w.forEach(q => q()); i.w = []; }; i.src = 'img/' + f + '.webp'; } if (!i.ok && on) i.w.push(on); return i.ok ? i : null; };
class MapView {
  // D: { nodes: [{ x, y, r, t, n, g, lab, c }], edges: Path2D, R: half the world, names: [{ x, y, s, size, c, max }], bg, bgR }. t: 0 small, 1 notable, 2 key, 3 socket, 4 place
  constructor(cv, D, o = {}) {
    Object.assign(this, { cv, D, o, x: 0, y: 0, k: 0, lit: null, sel: -1, raf: 0 }); this.paths = {}; this.g = cv.getContext('2d'); this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv); this.size(); if (!o.still) this.hands(); document.fonts?.ready.then(() => this.draw());
  }
  size() { const r = this.cv.getBoundingClientRect(); if (!r.width) return; this.W = r.width; this.H = r.height; this.dpr = Math.min(2, devicePixelRatio || 1); this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr); this.k0 = Math.min(this.W, this.H - (this.o.still ? 0 : 60)) / (2 * this.D.R); if (!this.k) { this.k = this.D.sea && !this.o.still ? Math.max(this.W, this.H) / (2 * this.D.R) * .98 : this.k0; if (this.want) { const w = this.want; this.want = null; this.to(...w); } } this.clamp(); this.draw(); }
  clamp() { this.k = Math.max(this.k0 * .94, Math.min(this.o.kMax || 2, this.k)); const m = this.D.R; this.x = Math.max(-m, Math.min(m, this.x)); this.y = Math.max(-m, Math.min(m, this.y)); }
  to(x, y, k) { if (!this.k) { this.want = [x, y, k]; return; } this.x = x; this.y = y; if (k) this.k = k; this.clamp(); this.draw(); }
  // show all of these at once
  fit(L, pad = 60) { if (!L.length) return; const X = L.map(n => n.x), Y = L.map(n => n.y), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); if (!this.k) { this.want = [(a + b) / 2, (c + d) / 2]; return; } this.to((a + b) / 2, (c + d) / 2, Math.min(1.15, (this.W - pad) / (b - a + 120), (this.H - pad - 80) / (d - c + 120))); }
  draw() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.paint(); }); }
  kill() { this.ro.disconnect(); cancelAnimationFrame(this.raf); this.dead = 1; }
  paint() {
    if (this.dead || !this.W) return; const { g, D, k, lit } = this, again = () => this.draw(), S = k * this.dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05090b'; g.fillRect(0, 0, this.cv.width, this.cv.height); g.setTransform(S, 0, 0, S, this.cv.width / 2 - this.x * S, this.cv.height / 2 - this.y * S);
    const bg = D.bg && image(D.bg, again); if (bg) { g.globalAlpha = D.bgA || 1; g.drawImage(bg, -D.bgR, -D.bgR, 2 * D.bgR, 2 * D.bgR); g.globalAlpha = 1; }
    const dim = !!lit; g.lineCap = 'butt'; g.globalAlpha = dim ? .45 : 1; if (D.sea) { g.strokeStyle = '#f2ede2'; g.globalAlpha *= .6; g.lineWidth = 2; g.setLineDash([7, 6]); g.stroke(D.edges); g.setLineDash([]); } else if (k > .3) { for (const [c, w] of [['#020405', 7.5], ['#4a3216', 5], ['#17403a', 2.4], ['#b98544', .9]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(D.edges); } } else { g.strokeStyle = '#6b4d26'; g.lineWidth = Math.max(3, .9 / k); g.stroke(D.edges); } g.globalAlpha = 1;
    const x0 = this.x - this.W / 2 / k - 60, x1 = this.x + this.W / 2 / k + 60, y0 = this.y - this.H / 2 / k - 60, y1 = this.y + this.H / 2 / k + 60, dots = k < .34, late = [], P = ['b-n', 'b-n', 'b-k', 'b-j', 'b-n'];
    for (let i = 0; i < D.nodes.length; i++) { const n = D.nodes[i]; if (n.x < x0 || n.x > x1 || n.y < y0 || n.y > y1) continue; const on = lit?.has(i) || this.sel === i; if (on) { late.push(i); continue; } this.stone(n, 0, dim, dots, P, again); }
    for (const i of late) { const n = D.nodes[i], r = Math.max(n.r * 2.6, 9 / k), h = g.createRadialGradient(n.x, n.y, 0, n.x, n.y, r); h.addColorStop(0, '#ffb65acc'); h.addColorStop(1, '#ff9a3600'); g.fillStyle = h; g.beginPath(); g.arc(n.x, n.y, r, 0, 7); g.fill(); }
    for (const i of late) this.stone(D.nodes[i], 1, 0, dots, P, again);
    if (this.sel >= 0) { const n = D.nodes[this.sel]; g.strokeStyle = '#ffe9c4'; g.lineWidth = 2 / k; g.beginPath(); g.arc(n.x, n.y, n.r * 1.62 + 3 / k, 0, 7); g.stroke(); }
    this.words(lit);
  }
  stone(n, on, dim, dots, P, again) {
    const g = this.g, k = this.k; if (dots && !this.D.big) { g.globalAlpha = on ? 1 : dim ? .35 : n.t ? .9 : .6; g.fillStyle = on ? '#ffe9c4' : n.t ? n.c : '#6d8a93'; g.beginPath(); g.arc(n.x, n.y, Math.max(n.r * .72, (on ? 2.6 : [1, 2.4, 3.6, 2.4][n.t]) / k), 0, 7); g.fill(); g.globalAlpha = 1; return; }
    const q = n.r * (n.t === 2 ? 1.72 : n.t ? 1.42 : 1.5), im = image(P[n.t] + (on ? 1 : 0) + '', again); g.globalAlpha = dim ? .5 : 1; g.fillStyle = '#05090b'; g.beginPath(); g.arc(n.x, n.y, n.r, 0, 7); g.fill(); if (im) g.drawImage(im, n.x - q, n.y - q, 2 * q, 2 * q);
    if (n.g && (n.t || k > .8) && GL[n.g]) { const [b, d] = GL[n.g], p = this.paths[n.g] ||= new Path2D(d), z = n.r * (n.t === 2 ? .92 : n.t ? 1.12 : 1.32) / b; g.save(); g.translate(n.x - b / 2 * z, n.y - b / 2 * z); g.scale(z, z); g.fillStyle = on ? '#2a1503' : n.c || '#d9ccb0'; g.fill(p, 'evenodd'); g.restore(); }
    if (n.txt && k * n.r > 9) { g.fillStyle = on ? '#2a1503' : '#eee3cd'; g.font = `700 ${n.r * .95}px "Gravetide Text"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n.txt, n.x, n.y + n.r * .06); } g.globalAlpha = 1;
  }
  words(lit) {
    const g = this.g, k = this.k, d = this.dpr, box = []; g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const px = (x, y) => [(x - this.x) * k + this.W / 2, (y - this.y) * k + this.H / 2];
    const put = (s, x, y, size, c, face, a = 1) => { g.font = `${face ? 400 : 600} ${size}px "${face ? 'Gravetide Display' : 'Gravetide Text'}"`; const w = g.measureText(s).width / 2 + 4, h = size * .62; if (x - w < 2 || x + w > this.W - 2 || y < 4 || y > this.H - 4 || box.some(b => Math.abs(b[0] - x) < b[2] + w && Math.abs(b[1] - y) < b[3] + h)) return; box.push([x, y, w, h]); g.globalAlpha = a; g.strokeStyle = '#05090be6'; g.lineWidth = 4; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); g.globalAlpha = 1; };
    if (this.sel >= 0) { const n = this.D.nodes[this.sel], [x, y] = px(n.x, n.y); put(n.n, x, y + n.r * k * 1.6 + 14, 16, '#ffe9c4'); }
    if (k < .55) for (const n of this.D.names || []) { const [x, y] = px(n.x, n.y); if (n.big || k > .2) put(n.s, x, y, n.big ? (this.W < 700 ? 18 : 24) : 16, n.c, 1, lit ? .5 : .95); }
    if (k > (this.D.nameAt ?? .42)) for (const t of [2, 1, 3, 4, 0]) for (let i = 0; i < this.D.nodes.length; i++) { const n = this.D.nodes[i]; if (n.t !== t || i === this.sel || !t && k < 1.35 || lit && !lit.has(i)) continue; const [x, y] = px(n.x, n.y); if (x < -40 || y < -20 || x > this.W + 40 || y > this.H + 20) continue; put(n.n, x, y + n.r * k * 1.5 + 11, t === 2 ? 16 : 14, t === 2 ? '#f0dcb4' : '#d8cdb6'); }
  }
  at(x, y) { const wx = (x - this.W / 2) / this.k + this.x, wy = (y - this.H / 2) / this.k + this.y; let b = -1, bd = 1e9; this.D.nodes.forEach((n, i) => { const d = Math.hypot(n.x - wx, n.y - wy) - n.r * .5; if (d < bd) { bd = d; b = i; } }); return bd * this.k < 22 ? b : -1; }
  zoom(f, x = this.W / 2, y = this.H / 2) { const wx = (x - this.W / 2) / this.k + this.x, wy = (y - this.H / 2) / this.k + this.y; this.k *= f; this.clamp(); this.x = wx - (x - this.W / 2) / this.k; this.y = wy - (y - this.H / 2) / this.k; this.clamp(); this.draw(); }
  hands() {
    const P = new Map(), cv = this.cv, pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let moved = 0, d0 = 0; cv.tabIndex = 0;
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, pos(e)); moved = P.size > 1 ? 99 : 0; if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } };
    cv.onpointermove = e => { const o = P.get(e.pointerId); if (!o) return; const p = pos(e); if (P.size === 1) { moved += Math.hypot(p[0] - o[0], p[1] - o[1]); if (moved > 6) { this.x -= (p[0] - o[0]) / this.k; this.y -= (p[1] - o[1]) / this.k; this.clamp(); this.draw(); } } P.set(e.pointerId, p); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) this.zoom(d / d0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); d0 = d; } };
    cv.onpointerup = cv.onpointercancel = e => { const p = P.get(e.pointerId); P.delete(e.pointerId); d0 = 0; if (p && moved <= 6 && e.type === 'pointerup') { const i = this.at(...p); this.o.pick?.(i); } };
    cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0014), ...pos(e)); }, { passive: false });
    cv.onkeydown = e => { const s = 60 / this.k, M = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (M) { e.preventDefault(); this.to(this.x + M[0], this.y + M[1]); } else if (e.key === '+' || e.key === '=') this.zoom(1.3); else if (e.key === '-') this.zoom(1 / 1.3); };
  }
}
let GL = {}; // the glyphs, filled by wiki.js
const mixc = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
const Worlds = {
  tree(T) { const p = new Path2D(); for (const [a, b, cx, cy, r] of T.e) { const A = T.n[a], B = T.n[b]; if (r == null) { p.moveTo(A[0], A[1]); p.lineTo(B[0], B[1]); continue; } const u = Math.atan2(A[1] - cy, A[0] - cx); let d = Math.atan2(B[1] - cy, B[0] - cx) - u; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; p.moveTo(A[0], A[1]); p.arc(cx, cy, r, u, u + d, d < 0); }
    const ang = (r, q) => { const a = (q * 45 + (r > 440 ? (r - 440) * .0135 : (r - 440) * .05)) * Math.PI / 180; return [Math.sin(a) * r, -Math.cos(a) * r]; };
    return { R: 1400, bg: 'ui-deep', bgR: 1400, edges: p, nodes: T.n.map(n => ({ x: n[0], y: n[1], t: n[2], r: [10.5, 21, 34, 21][n[2]], n: n[4], g: n[5], c: mixc(T.s[n[3]][1], '#f4ecdc', .45) })), names: T.s.map((s, i) => { const [x, y] = i === 16 ? [0, 0] : ang(i < 8 ? 880 : 1130, s[2]); return { x, y, s: s[0], big: i < 8 || i === 16, c: mixc(s[1], '#c3d2d2', .6) }; }) }; },
  sea(S) { const by = Object.fromEntries(S.n.map(n => [n[6], n])), p = new Path2D(); for (const [a, b] of S.e) { p.moveTo(by[a][0], by[a][1]); p.lineTo(by[b][0], by[b][1]); } return { R: S.r, bg: 'harbour-seachart', bgR: S.r, sea: 1, big: 1, nameAt: .75, edges: p, nodes: S.n.map(n => ({ x: n[0], y: n[1], t: n[2] ? 2 : 4, r: n[2] ? 26 : 17, n: n[4], txt: n[2] ? '' : String(n[5]), g: n[2] ? 'crown' : '', id: n[3] })) }; },
  sound(S) { const by = Object.fromEntries(S.n.map(n => [n[3], n])), p = new Path2D(); for (const [a, b] of S.e) { p.moveTo(by[a][0], by[a][1]); p.lineTo(by[b][0], by[b][1]); } return { R: 720, bg: 'ui-deep', bgR: 900, big: 1, nameAt: .9, edges: p, nodes: S.n.map(n => ({ x: n[0], y: n[1], t: [1, 0, 1, 2][n[2]], r: [16, 9, 14, 20][n[2]], n: n[4], g: n[2] === 3 ? 'crown' : '', id: 'sounding-' + n[3] })) }; },
};
