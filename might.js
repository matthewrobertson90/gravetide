'use strict';
// GRAVETIDE - strength: one honest number for you, on the same scale as the tiers of charts and places, and one word for how a thing stands to you. No DOM in here. Loaded after endgame.js.
// Your number is GEAR.might (build10.js), fitted to what careful bots win: studio/ten/tools/fit.js. A map's number is its tier and what its dangers add (EG.strength)
if (typeof module !== 'undefined') Object.assign(globalThis, require('./endgame.js'));
const MIGHT = (() => {
  const X = {};
  // the words, and how many tiers above you each begins
  const W = X.WORDS = [['Weak', 'm0'], ['Easy', 'm1'], ['A fair match', 'm2'], ['Hard', 'm3'], ['It would kill you', 'm4']], CUT = X.CUT = [-2.5, -1, 1.25, 3];
  let memo = null; const key = h => JSON.stringify([h.cls, h.lvl, h.gear, h.tree, h.deck, h.rigs]);
  X.s = h => { const k = key(h); if (memo?.k !== k) memo = { k, s: Math.max(1, Math.round(GEAR.might(h) * 10) / 10) }; return memo.s; }; X.fmt = s => s.toFixed(1);
  // risen: how much harder than its number a thing is, in tiers
  X.word = (h, T, o = {}) => { const d = T + (o.risen || 0) - X.s(h), k = d <= CUT[0] ? 0 : d <= CUT[1] ? 1 : d < CUT[2] ? 2 : d < CUT[3] ? 3 : 4; return { k, n: W[k][0], cls: W[k][1], d }; };
  // the strongest whole number that is still a fair match: what to look for next
  X.next = h => Math.max(1, Math.ceil(X.s(h) + CUT[2]) - 1);
  // what a fall had to do with it: the one or two things that would have helped most
  X.why = (h, C) => { const o = [], d = C.map.s - X.s(h), S = C.S; if (d >= CUT[2]) o.push({ k: 'weak', s: `You are ${X.fmt(X.s(h))} and this was ${X.fmt(C.map.s)}. Win maps near ${Math.max(1, Math.round(X.s(h)))} first.`, go: 'chart' }); if (S.fl > 0) o.push({ k: 'flask', s: `You still had ${S.fl === 1 ? 'a flask' : S.fl + ' flasks'}. Little or no life comes back between fights, so drink before you walk on.` }); if (treePoints(h) > 0) o.push({ k: 'tree', s: `You have ${treePoints(h)} tree point${treePoints(h) > 1 ? 's' : ''} to spend.`, go: 'tree' }); if (C.map.s >= 8 && !S.K.wk?.some(q => q.at)) o.push({ k: 'works', s: `No place of your tree works yet. With its great stone, ${WORKS.st[0]} stones beside it and cards that go with it, those cards do half as much again.`, go: 'tree' }); if (S.turn >= 9) o.push({ k: 'tide', s: 'From the ninth turn of a fight the tide makes them all stronger. Finish them sooner.' }); if (!o.length) o.push({ k: 'guard', s: 'End turn says what will get through. Guard, or a square out of reach, brings that number down.' }); return o.slice(0, 2); };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./endgame.js'), MIGHT };
