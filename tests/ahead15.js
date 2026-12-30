// 15.0: the sum on End turn when he falls by it. More Guard never makes it worse (it used to stop at the blow that took the last of him). node tests/ahead15.js [maps=60]
Object.assign(globalThis, require('../endgame.js')); const { C } = require('../studio/ten/tools/par.js'), T = require('../studio/ten/tools/bot.js');
const N = +(process.argv[2] || 60), K = Object.keys(C.PLANS); let n = 0, bad = 0, dead = 0;
const sum = A => A.hits.filter(h => h.id === 'me').reduce((a, h) => a + h.d - h.g, 0);
T.BOT.see_ = S => { if (!S.quiet && !S.over) { const A = FT.ahead(S); n++; if (A.dead) { dead++; if (sum(A) < S.me.hp) bad++ < 9 && console.log('BAD he falls by less than he has', sum(A), S.me.hp); const M = FT.copy(S); M.me.g += 20; const B = FT.ahead(M); if (sum(B) > sum(A) + 1) bad++ < 9 && console.log('BAD worse with Guard', sum(A), sum(B)); } else if (Math.abs(A.me - Math.max(0, S.me.hp - A.N.me.hp)) > 0) bad++; } T.think(S, { tries: 4 }); };
for (let i = 0; i < N; i++) { const P = C.PLANS[K[i % K.length]], h = GEAR.fresh(P.cls); C.setSeed(i + 5); h.lvl = 9; h.maxTier = 9; h.dry = 0; h.oaths = {}; h.deck = GEAR.cardsOf(h.cls, 9).slice(0, GEAR.places(9)); const w = C.map(h, 6 + i % 8); T.run(GEAR.kit(h), w, i + 3, { who: 'see_', tries: 4 }); }
console.log(`${n} turns, ${dead} he would fall by, ${bad ? bad + ' failed' : 'all well'}`); process.exit(bad ? 1 : 0);
