'use strict';
// GRAVETIDE - strength: one honest number for you, on the same scale as the tiers of charts, places, bosses and floors, and one word for how a thing stands to you. No DOM in here. Loaded after endgame.js.
// Fitted to 1,620 measured cases of a careful player at a tier of his own and below and above it (4,860 fights, all classes, tiers 3 to 16: studio/balance/might.js), and to 300 fights deeper than 16. How often he fell, by class, is within a few in a hundred of what this says.
// Your strength is the tier where a careful player with this build falls about once in twelve. MIGHT.of(h) = { s, odds(T) } ; MIGHT.word(h, T) = { k: 0 to 4, n: the word, cls } ; k 0 below you, 1 easy, 2 a fair match, 3 hard, 4 it would kill you
if (typeof module !== 'undefined') Object.assign(globalThis, require('./endgame.js'), require('./engine.js'));
const MIGHT = (() => {
  const X = {}, A = X.A = { dmg: 2.4205, tough: 1.039, one: 20.7278, t: 1.7257, t2: -.01845, deep: .65, own: -2.44, cls: { pyre: .3837, reaver: -.6705, stalker: -.1425, storm: -2.631, binder: 0 } };
  // the words, and the logit of falling at which each begins: 0.3%, 3%, 35%, 80%
  const W = X.WORDS = [['Below you', 'm0'], ['Easy', 'm1'], ['A fair match', 'm2'], ['Hard', 'm3'], ['It would kill you', 'm4']], CUT = [-5.8, -3.5, -.6, 1.4];
  let memo = null; const sheet = (h, T) => { const m = h.maxTier, ink = IT.inkShare; h.maxTier = T; try { return power(h); } finally { h.maxTier = m; IT.inkShare = ink; } };
  const key = h => JSON.stringify([h.cls, h.lvl, h.gear, h.skills, h.tree, h.asc, h.gems]);
  // how the sheet stands at tier T: the logit of falling there
  X.of = h => {
    const k = key(h); if (memo?.k === k) return memo; const P = new Map(), at = T => { T = Math.max(1, Math.min(16, Math.round(T))); if (!P.has(T)) P.set(T, sheet(h, T)); return P.get(T); }, L = T => { if (T > 16) return L(16) + A.deep * (T - 16); const a = Math.max(1, Math.floor(T)), f = q => { const p = at(q); return A.one + (A.cls[h.cls] || 0) - A.dmg * Math.log(Math.max(1, p.raw)) - A.tough * Math.log(Math.max(1, p.tough)) + A.t * T + A.t2 * T * T; }; return a >= 16 || a === T ? f(a) : f(a) + (f(a + 1) - f(a)) * (T - a); };
    let lo = .5, hi = 60; if (L(lo) > A.own) hi = lo; for (let i = 0; i < 22 && hi - lo > .02; i++) { const m = (lo + hi) / 2; L(m) < A.own ? lo = m : hi = m; } return memo = { k, s: Math.max(1, Math.round(lo * 10) / 10), odds: L };
  };
  X.s = h => X.of(h).s; X.fmt = s => s.toFixed(1);
  // risen: how much harder than its number a thing is (dangers rolled on a chart), in tiers. beaten: you have done it before with your own hands, so it is never said to be hopeless
  X.word = (h, T, o = {}) => { const v = X.of(h).odds(Math.max(1, T + (o.risen || 0))); let k = CUT.findIndex(c => v < c); if (k < 0) k = 4; if (o.beaten && k > 3) k = 3; return { k, n: W[k][0], cls: W[k][1], p: 1 / (1 + Math.exp(-v)) }; };
  // the strongest whole number that is still a fair match: what to look for next
  X.next = h => { for (let T = 60; T > 1; T--) if (X.word(h, T).k <= 2) return T; return 1; };
  // what a fall had to do with it: the one or two things that would have helped most. src: what the fight wrote down (tale), all by the rules
  X.why = (h, C, T) => {
    const D = C.D, o = [], g = X.of(h), t = C.map.tier, N = { fire: 'Cinder', cold: 'Rime', light: 'Storm', void: 'Murk' }; const took = (T?.took || []).slice().sort((a, b) => b.d - a.d);
    const el = {}; for (const q of took) if (q.el && q.el !== 'phys') el[q.el] = (el[q.el] || 0) + q.d; const w = Object.keys(el).sort((a, b) => el[b] - el[a])[0]; if (w && D.res[w] < 60) { const cut = 1 - (100 - Math.min(75, D.res[w] + 30)) / (100 - D.res[w]); o.push({ k: 'res', v: el[w] * cut, s: `It was ${N[w].toLowerCase()}, and you resist ${Math.round(D.res[w])}%. 30% more would have saved you ${Math.round(el[w] * cut)}.`, go: 'gear' }); }
    if (T && !T.br) { const all = took.filter(q => !/water|tide|burn|debt/i.test(q.n)).reduce((a, q) => a + q.d, 0); if (all) o.push({ k: 'brace', v: all * .3, s: `You had no breath left to brace. One breath kept takes 30% off every blow.` }); }
    if (T?.step) o.push({ k: 'step', v: T.step * 1.5, s: 'You had a free step left, and a safer square within reach.' }); const pw = C.W?.dn ? 1 + .4 * C.W.dn.pw.length : 0 /* what a run's powers are worth, as DOWN.word has it */, p = g.odds(Math.max(1, t - pw)); if (p > CUT[2]) o.push({ k: 'weak', v: 1e9, s: pw ? `You are ${X.fmt(g.s)} and this was floor ${t}. Better gear from charts takes you deeper.` : `You are ${X.fmt(g.s)} and this is ${t}. Win charts near ${Math.max(1, Math.round(g.s))} first.`, go: 'chart' }); if (!o.length && took.some(q => /water|tide/i.test(q.n))) o.push({ k: 'water', v: 1, s: 'The water takes more each turn. Walk up the shore.' }); if (!o.length && took.length) o.push({ k: 'red', v: 1, s: 'You stood on red. One move a turn is free, and a shove moves them instead.' }); const L = o.sort((a, b) => b.v - a.v); return L[0]?.k === 'weak' && L[1] ? [L[1], L[0]] : L.slice(0, 2);
  };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./endgame.js'), MIGHT };
