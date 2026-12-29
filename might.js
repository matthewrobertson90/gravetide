'use strict';
// GRAVETIDE - strength: one honest number for you, on the same scale as the tiers of charts and places, and one word for how a thing stands to you. No DOM in here. Loaded after endgame.js.
// Your number is GEAR.might (build10.js), fitted to what careful bots win: studio/ten/tools/fit.js. A map's number is its tier and what its dangers add (EG.strength)
if (typeof module !== 'undefined') Object.assign(globalThis, require('./endgame.js'));
const MIGHT = (() => {
  const X = {};
  // the words, and how many tiers above you each begins
  const W = X.WORDS = [['Weak', 'm0'], ['Easy', 'm1'], ['A fair match', 'm2'], ['Hard', 'm3'], ['It would kill you', 'm4']], CUT = X.CUT = [-2.5, -0.5, 1.25, 3];
  let memo = null; const key = h => JSON.stringify([h.cls, h.lvl, h.gear, h.tree, h.deck, h.rigs]);
  X.s = h => { const k = key(h); if (memo?.k !== k) memo = { k, s: Math.max(1, Math.round(GEAR.might(h) * 10) / 10) }; return memo.s; }; X.fmt = s => s.toFixed(1);
  // risen: how much harder than its number a thing is, in tiers
  X.word = (h, T, o = {}) => { const d = T + (o.risen || 0) - X.s(h), k = d <= CUT[0] ? 0 : d <= CUT[1] ? 1 : d < CUT[2] ? 2 : d < CUT[3] ? 3 : 4; return { k, n: W[k][0], cls: W[k][1], d }; };
  // the strongest whole number that is still a fair match: what to look for next
  X.next = h => Math.max(1, Math.ceil(X.s(h) + CUT[2]) - 1);
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./endgame.js'), MIGHT };
