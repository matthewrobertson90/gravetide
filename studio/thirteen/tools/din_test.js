// The Din and the footing, each rule on a board built by hand, then maps at random: what ending the turn promises is what happens, and nobody is swallowed without a turn's notice, or the rest of one. node studio/thirteen/tools/din_test.js [maps=30]
const T = require('../../ten/tools/bot.js'), { hero, C } = require('../../ten/tools/par.js'), J = JSON.stringify, X = FT, n = +process.argv[2] || 30;
let bad = 0, all = 0; const eq = (a, b, m) => { all++; if (J(a) !== J(b)) { bad++; console.log('BAD', m, J(a), 'not', J(b)); } };
const board = (foes, o = {}) => {
  const h = GEAR.fresh('reaver'); h.lvl = 20; h.hand = null; h.deck = GEAR.cardsOf('reaver', 50).slice(0, 6);
  const K = GEAR.kit(h); K.r = {}; K.hooks = X.hooks({}); K.s.life = 1000;
  const w = { h: 10, w: 9, rows: 10, g: Array.from({ length: 10 }, () => Array(9).fill(0)), hatch: [], kegs: [], top: 0, gate: -1, tier: 9, L: 100, B: 1, me: [6, 4], things: [], d: o.d || {}, mend: 0, packs: [{ i: 0, y0: 0, y1: 5, waves: [], mem: foes.map(([k, y, c, m]) => ({ k, y, c, r: 0, ...m })) }] };
  const S = X.begin(K, w, 3, {}); S.ev = []; if (S.quiet) X.wake(S, 0, 'near'); if (S.quiet) { S.quiet = 0; } S.ev = []; return S;
};
const kill = (S, e) => { S.mine = 1; X.lose(S, e, 1e9, 'burn'); S.mine = 0; }, F = S => S.foes.filter(e => e.hp > 0);
{ const S = board([['husk', 5, 4], ['husk', 5, 3], ['crab', 0, 0], ['crab', 0, 8]]); S.din = T10.din.full - 1; kill(S, F(S)[1]); eq(S.rise, { y: 6, c: 4 }, 'full in your turn: it opens there and then'); eq(X.riseCells(S).length, 21, 'how much it opens');
  const A = X.ahead(S); X.end(S); eq(S.me.hp, A.N.me.hp, 'what End turn says'); eq([S.din, S.rise], [0, null], 'quiet again'); eq(S.ev.some(e => e.t === 'hit' && e.by === 'din' && e.id === 'me' && e.d === Math.round(S.me.max * T10.din.me)), true, 'you, if you stay'); eq(S.foes.find(e => e.k === 'husk' && e.y > 3 && e.hp > 0), undefined, 'and whoever is there'); }
{ const S = board([['husk', 0, 0], ['crab', 0, 8]]); S.din = 2; const e = F(S)[0], d0 = (S.din = 0, X.amount(S, e, S.me, 100)[0]); S.din = 3; eq(X.amount(S, e, S.me, 100)[0] - d0, Math.round(3 * T10.din.blow * S.me.max), 'each mark makes a blow harder by a share of your life'); eq(X.amount(S, e, S.me, 0)[0], 0, 'nothing stays nothing'); }
{ const S = board([['husk', 5, 4, { cap: 1 }], ['crab', 0, 0]]), e = F(S)[0], m = e.max, cap = X.footCap(e); S.mine = 1; X.lose(S, e, Math.round(m * 0.6), 'burn'); eq(m - e.hp, cap, 'footing holds the rest back'); eq(e.held, Math.round(m * 0.6) - cap, 'and it is not lost'); X.lose(S, e, m, 'burn'); eq(e.hp > 0, true, 'one turn does not take him while he stands'); for (const k of ['weak', 'exposed']) X.give?.(S, e, k, 1); S.mine = 0; }
{ const S = board([['husk', 5, 4], ['crab', 0, 0], ['crab', 0, 8]]); F(S)[0].hp = 1; S.K.cards.shoulder ??= X.make('shoulder'); S.hand = [{ id: 'shoulder', u: 901 }]; S.breath = 3; S.free = S.foot = 1; S.din = T10.din.full - 1; X.play(S, 0, X.aims(S, 0).find(a => a.y === 5 && a.c === 4)); eq(S.rise, { y: 6, c: 4 }, 'a first card that kills, with a free square left: it opens there and then'); }
const D = {}; let maps = 0, open = 0, ate = 0;
for (const nm of ['wall', 'fuse', 'thunder', 'back', 'parish']) for (let i = 0; i < n / 5; i++) {
  const h = hero(C.PLANS[nm], 9, i + 1); C.setSeed(i * 7 + 5); const w = C.map(h, 9); maps++;
  T.BOT.t_ = S => { S.ev = []; let best = [], bv = -1e9; for (let k = 0; k < 12; k++) { const N = X.copy(S), q = []; while (q.length < 9 && !N.over && !N.quiet) { const L = T.acts(N, {}); if (!L.length || T.r() < 0.1) break; const a = T.any(L); if (!T.doit(N, a)) break; q.push(a); } if (!N.over && !N.quiet) X.end(N); const v = T.worth(N); if (v > bv) { bv = v; best = q; } } for (const a of best) if (!S.over && !S.quiet) T.doit(S, a); if (S.over || S.quiet) return;
    const r = S.rise && J(S.rise), A = X.ahead(S); S.ev = []; X.end(S); eq([S.me.hp, S.over, S.din, F(S).length], [A.N.me.hp, A.N.over, A.N.din, F(A.N).length], nm + ' what End turn says'); const q = S.ev.find(e => e.t === 'risen'); if (q) { open++; eq(J({ y: q.y, c: q.c }), r, 'it came up where it was shown'); } ate += S.ev.filter(e => e.t === 'die' && e.why === 'din').length; for (const e of S.foes) if (e.hp > 0 && e.foot === 0 && e.held) eq(e.held, 0, 'all of it landed'); };
  T.run(GEAR.kit(h), w, i, { who: 't_' });
}
console.log(bad ? bad + ' bad of ' + all : `the Din and footing: ${all} checks on ${maps} maps, opened ${open} times, swallowed ${ate}: all well`); process.exit(bad ? 1 : 0);
