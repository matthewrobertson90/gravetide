'use strict';
// GRAVETIDE encyclopaedia: figures and links. Used twice: by studio/wiki/build.js when the pages are made, and by the pages themselves, which load the game's own fight_data.js, fight.js, shore10.js and build10.js and so always say what the game says.
const FIG = (() => {
  const X = {};
  // the four amounts of somebody whose things have kept up with a tier: the game's own growth (T10.grow). life null: what the class begins with, grown in the same way
  X.at = t => { const n = Math.round(10 * Math.pow(T10.grow, t - 1)); return { t, strike: n, guard: n, craft: n, life: null }; };
  X.life = (cls, s) => s.life ?? Math.round((LIFE[cls] || T10.life) + T10.life * (Math.pow(T10.grow, (s.t || 1) - 1) - 1));
  const kit = (cls, s) => { const q = { strike: s.strike, guard: s.guard, craft: s.craft, life: X.life(cls, s) }, half = v => 10 + (v - 10) * .5; return { cls, s: q, ps: { strike: half(q.strike), guard: half(q.guard), life: half(q.life / 6) }, r: {}, cards: {} }; };
  X.card = (id, pat = [], rigs = []) => FT.make(id, rigs, pat.map(p => p[0] === 'n' ? GEAR.NAMED[p.slice(1)].p[id] : GEAR.PATCH[p].m));
  X.cardText = (id, s, pat, rigs) => FT.text({ K: kit(CARDS[id].cls || 'any', s), me: { g: 0, st: {} } }, X.card(id, pat, rigs)).replace(' (0)', '');
  const by = (s, cls = 'any') => (k, n) => !k ? n : Math.round(k === 'life' ? n * X.life(cls, s) / T10.life : n * s[k] / 10);
  // what a figure on a page asks for. c:card:lines and items:rigs   r:rule   l:line   n:what a Named item says itself   s:a class's signature   t:what a raised one keeps
  X.say = (q, s) => { const [k, a, b, c] = q.split(':'), L = v => v ? v.split(',') : []; return k === 'c' ? X.cardText(a, s, L(b), L(c)) : k === 'r' ? ruleText(a, by(s)) : k === 'l' ? GEAR.lineText(a, { ...s, life: X.life('any', s) }) : k === 'n' ? GEAR.fill(GEAR.NAMED[a].d, { ...s, life: X.life('any', s) }) : k === 's' ? sigText(a, X.life(a, s)) : k === 't' ? TAKES[a].d.replace('{pop}', TAKES[a].pop && Math.round(TAKES[a].pop * kit('binder', s).ps.strike / 10)) : ''; };

  // ---------- names in a text become links. W: [[words, address]], longest first. Each address once a text, and never the page you are on ----------
  const esc = X.esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); let re = null, map = null;
  X.names = W => { map = new Map(W); re = new RegExp('(?<![\\w’\'])(?:' + W.map(w => w[0]).sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]")).join('|') + ')(?![\\w])', 'g'); };
  X.link = (t, self) => { const seen = new Set([self]); let o = '', i = 0; t = String(t); re.lastIndex = 0; for (let m; m = re.exec(t);) { const id = map.get(m[0]) || map.get(m[0].replace(/’/g, "'")) || map.get(m[0].replace(/'/g, '’')); if (!id || seen.has(id)) continue; seen.add(id); o += esc(t.slice(i, m.index)) + `<a href="#${id}">${esc(m[0])}</a>`; i = m.index + m[0].length; } return o + esc(t.slice(i)); };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { FIG };
