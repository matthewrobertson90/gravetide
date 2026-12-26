'use strict';
// GRAVETIDE, trimmed - three cheap changes to today's rules, as an overlay on the game. No DOM in here. Loaded after every rule file and after the classes.
//   1. While somebody is awake a step costs 1 breath, and stepping out of a blow no longer makes your next card hit harder.
//   2. Two copies of a card at most: 2 main, 2 second, 3 of your trade's other skills, 2 rites, 1 of each crew.
//   3. Four cards a turn, not five.
// TRIM.set(true) turns all of it on, TRIM.set(false) gives today's game back, to the letter. It wraps, as cls_*.js and aims.js do; nothing in the game is edited.
if (typeof module !== 'undefined') { // in node the engine keeps two of its own functions to itself; in a browser they are there for everybody
  require('../../endgame.js'); Object.assign(globalThis, require('../../engine.js')); const src = require('fs').readFileSync(__dirname + '/../../engine.js', 'utf8'), at = src.indexOf('function buildSkill('); if (typeof buildSkill === 'undefined') (0, eval)(src.match(/const supFits = .*/)[0].replace('const', 'var') + src.match(/const gemRank = .*/)[0].replace('const', 'var') + src.match(/const gemLevel = .*/)[0].replace('const', 'var') + src.slice(at, src.indexOf('function buildAll(', at)));
}

const TRIM = (() => {
  const X = { on: false }, P = Combat.prototype, SLIP = HOLD.slip;
  // the only dials: what the trimmed fight adds to a monster's life and blows, in percent, by tier. They stayed at nought: studio/trim/measure.js finds the same losses and turns as today, and 8% harder blows changed neither
  X.DIAL = { 4: { mhp: 0, mdmg: 0 }, 9: { mhp: 0, mdmg: 0 }, 13: { mhp: 0, mdmg: 0 } };
  // which of the trade's own other skills fill the places the copies left, and how many of each
  X.EXTRA = { reaver: [['gravequake', 2], ['bonecyclone', 1]], pyre: [['fuse', 2], ['tar', 1]] };
  X.MAX = 2; X.CREW = 1; X.DRAW = 1; X.STEP = 1;
  X.set = on => { X.on = !!on; HOLD.slip = on ? 0 : SLIP; };
  // the map as these rules want it: only monster life and blows differ
  X.map = M => { if (!X.on) return M; const t = Object.keys(X.DIAL).map(Number).sort((a, b) => Math.abs(a - M.tier) - Math.abs(b - M.tier))[0], D = X.DIAL[t], m = { ...M.m }; for (const k in D) if (D[k]) m[k] = (m[k] || 0) + D[k]; return { ...M, m }; };
  const wrap = (name, f) => { const o = P[name]; P[name] = function (...a) { return X.on ? f.call(this, (...b) => o.apply(this, b), ...a) : o.apply(this, a); }; };

  // ----- 1. a step costs breath. What a card, a rite or a knack gives you is still yours: those moves are bought or earned -----
  wrap('startTurn', function (go) { const n = this.ev.length; go(); this.free = Math.max(0, this.free - 1); for (let i = n; i < this.ev.length; i++) if (this.ev[i].t === 'turn') this.ev[i].free = this.free; });
  // Near Miss pays for the same thing, so it pays nothing either
  const f0 = CREWB.fire; CREWB.fire = (C, on, x) => { if (X.on && on === 'miss') return; return f0(C, on, x); };

  // ----- 2 and 3. the deck and the hand -----
  wrap('rebuild', function (go) {
    go(); const h = this.h, K = this.D.K, L = X.EXTRA[h.cls] || [], main = h.skills.main; for (const k in K) K[k].copies = Math.min(K[k].copies, K[k].kind === 'crew' ? X.CREW : X.MAX);
    // the others come at the main card's own level and wear those of its supports that fit
    if (this.S.f_alone !== 1) L.forEach(([id, n], i) => { if (K.main?.id === id || K.second?.id === id) return; const up = gemRank(h.gems[main.id] || 0) - gemRank(h.gems[id] || 0), I = buildSkill(h, this.D, id, main.s.slice(0, supSlots(h, 'main')), 'x' + i, up); I.copies = n; K['x' + i] = I; });
    this.D.draw = Math.max(2, this.D.draw - X.DRAW); this.K = K;
  });

  // ----- the bots and the suggested move: with no free step, a step has to be worth the breath -----
  // the best your cards could do from (y, c) with this much breath
  const worth = (C, y, c, mana) => { const m0 = C.me, g = C.grid, was = g[y][c]; g[m0.y][m0.c] = 0; C.me = { y, c }; g[y][c] = -1; const L = [], seen = {}; for (const k of C.hand) { const I = C.K[k.s]; if (I.kind !== 'skill' || k.cage) continue; const q = seen[k.s] ??= I.minion ? 0 : C.best(I)?.v || 0, cost = C.costOf(k); L.push([q / Math.max(.5, cost), q, cost]); } g[y][c] = was; C.me = m0; g[m0.y][m0.c] = -1; L.sort((a, b) => b[0] - a[0]); let v = 0, f = 1; for (const [, q, cost] of L) if (cost <= mana) { mana -= cost; v += q * f; f *= .8; } return v / monLife(C.map.tier) + .02 * mana; };
  const t0 = BOARD.tactics; BOARD.tactics = (C, w = 6) => {
    if (!X.on || C.free > 0 || C.over || C.halt || !C.ents.size || C.W && WORLD.quiet(C) || !C.canStep()) return t0(C, w); if (C.S.f_heavy) { const t = REAVER.botHint(C, w, [...C.steps().values()]); if (t) return t; }
    if (!C.swung) { const L = [...C.ents.values()].filter(e => C.canSwing(e)).sort((a, b) => a.hp - b.hp); if (L.length) return ['swing', L[0].id]; }
    const pool = Math.max(1, C.life + C.ward), D = (y, c) => IT.danger(C, y, c) / pool, here = D(C.me.y, C.me.c), S = [...C.steps().values()], m = C.mana, sq = S.map(s => [s, D(s.y, s.c)]), out = sq.sort((a, b) => a[1] - b[1])[0];
    const stay = worth(C, C.me.y, C.me.c, m) - w * here, leave = out ? worth(C, C.me.y, C.me.c, m - 1) - w * out[1] : -1e9; let b = null, bv = Math.max(stay, leave) + .12; for (const [s, d] of sq) { const v = worth(C, s.y, s.c, m - 1) - w * d + (C.air.some(a => a[0] === s.y && a[1] === s.c) ? .3 : 0); if (v > bv) { bv = v; b = s; } } if (b) return ['step', b.y, b.c];
    const cheap = Math.min(99, ...C.hand.filter(k => C.canPay(k) && (C.K[k.s].kind !== 'skill' || C.canHit(C.K[k.s]))).map(k => C.costOf(k))); if (leave > stay + .05 && m - cheap < 1) return ['step', out[0].y, out[0].c]; const q = t0(C, w); return q?.[0] === 'step' ? here > out[1] + .03 ? q : null : q;
  };
  return X;
})();
if (typeof module !== 'undefined') module.exports = globalThis.TRIM = TRIM;
