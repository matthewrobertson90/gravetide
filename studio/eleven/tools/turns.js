// Bosses turned by shoves, drags and lights, and FT.turnsTo against what then happens. node studio/eleven/tools/turns.js [fights a boss=6]
Object.assign(globalThis, require('../../../run10.js'));
const { acts, doit, seed, r, any, think, walkOn } = require('../../ten/tools/bot.js');
const N = +process.argv[2] || 6, J = JSON.stringify;
let bad = 0, asked = 0, turned = 0;
const say = m => { if (bad++ < 12) console.log('BAD', m); };
const DECK = { reaver: ['shoulder', 'hook', 'brace', 'ledge', 'sweep', 'stand'], pyre: ['false_', 'barrel', 'brace', 'lob', 'shutter', 'runfire'], stalker: ['decoy', 'ledge', 'lampout', 'knives', 'coat', 'slipby'] };
const hero = cls => { const h = GEAR.fresh(cls); h.lvl = 40; h.deck = DECK[cls]; return h; };
const row = {};
for (const boss in BOSS) for (const cls in DECK) for (let i = 0; i < N; i++) {
  const h = hero(cls), R = new Run(h, { tier: 6, boss, packs: 0, fork: 0, danger: {}, seed: i * 91 + 7 }), S = R.S;
  S.me.hp = S.me.max = 999;
  seed(i * 7 + 1);
  let g = 0;
  while (S.quiet && !S.over && g++ < 30 && walkOn(S));
  for (let t = 0; t < 14 && !S.over && !S.quiet; t++) {
    const e = S.foes.find(x => x.boss && x.hp > 0);
    if (!e) break;
    // every card that would turn him: what is shown is what comes, and his blow does go somewhere else
    for (let k = 0; k < S.hand.length; k++) for (const a of FT.aims(S, k)) {
      const L = FT.look(S, k, a), x = L.find(q => q.id === e.id && q.turned);
      if (!x) continue;
      turned++;
      const M = FT.copy(S), was = J(FT.blowCells(S, e).sort());
      M.ev = [];
      FT.play(M, k, a);
      const u = M.foes.find(q => q.id === e.id);
      if (J(u.f) !== J(x.turned)) say(boss + ' look says another way');
      const q = ((row[boss] ??= {})[e.int.k] ??= [0, 0]);
      q[0]++;
      q[1] += J(FT.blowCells(M, u).sort()) !== was || !!u.int.off;
      const A = FT.ahead(M), E = FT.copy(M);
      E.ev = [];
      FT.end(E);
      if (M.me.hp - Math.max(0, E.me.hp) !== A.me) say(boss + ' ahead');
      if (FT.cellsOf(u).length !== 4 || (u.int.at && !u.int.at.every(Number.isInteger))) say(boss + ' at ' + u.int.at);
    }
    const st = Object.values(FT.steps(S)), p = st.length && r() < 0.6 ? any(st) : null, was = J({ ...S, K: 0, w: 0, ev: 0 }), T = FT.turnsTo(S, e, p?.y, p?.c);
    if (J({ ...S, K: 0, w: 0, ev: 0 }) !== was) say('turnsTo changed the fight');
    const M = FT.copy(S);
    if (p) FT.step(M, p.y, p.c);
    if (!M.over && !M.quiet) { M.ev = []; FT.end(M); const u = M.foes.find(q => q.id === e.id && q.hp > 0); asked++; if (!!u !== !!T || (u && (J(u.f) !== J(T.then.f) || u.y !== T.y || u.c !== T.c))) say(boss + ' turnsTo'); }
    const L = acts(S, {});
    if (L.length) doit(S, any(L));
    if (!S.over && !S.quiet) FT.end(S);
    S.ev.length = 0;
  }
}
for (const b in row) console.log(BOSS[b].n.padEnd(26), Object.entries(row[b]).map(([k, q]) => `${k} ${q[1]}/${q[0]}`).join('  '));
console.log(asked, 'asked', turned, 'turned', bad ? bad + ' BAD' : 'all well');
process.exitCode = bad ? 1 : 0;
