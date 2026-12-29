// What the screen says the Listener will take, against what it takes: FT.ahead(S).maw, asked before a card or a step that opens it, and again once it is open, then the act is done and the turn is ended. Also the bells a card is said to ring (FT.rang, FT.rings), and the way out. node tests/swallow.js [maps] [SEED]
Object.assign(globalThis, require('../endgame.js'), require('../might.js'), require('../aims.js'), require('../people.js'), require('../open.js'), require('../down.js'));
const { acts, doit, clear, seed, r, any, walkOn } = require('../studio/ten/tools/bot.js'), { hero, C } = require('../studio/ten/tools/par.js');
const MAPS = +(process.argv[2] || 60), SEED = +(process.argv[3] || process.env.SEED || 7), J = JSON.stringify;
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c && ++bad < 30) console.log('BAD', m); return c; }, eq = (a, b, m) => ok(J(a) === J(b), `${m}: ${J(a)} not ${J(b)}`);
const sum = { opened: 0, before: 0, open: 0, stayed: 0, out: 0, took: 0, leaders: 0, none: 0, bells: 0 };
// what really happened when it shut
const real = ev => { const i = ev.findIndex(e => e.t === 'risen'); if (i < 0) return null; const o = { gone: [], hurt: [], me: 0 }; for (const e of ev.slice(i)) { if (e.t === 'turn') break; if (e.t === 'hit' && e.by === 'din') { if (e.id === 'me') o.me = e.d; else if (e.id[0] === 'e') o.hurt.push(e.id); } if (e.t === 'die' && o.hurt.includes(e.id)) { o.hurt = o.hurt.filter(x => x !== e.id); o.gone.push(e.id); } } return o; };
const said = m => m && { gone: m.gone, hurt: m.hurt.map(q => q.id), me: m.me };
const PL = Object.keys(C.PLANS);
for (let i = 0; i < MAPS; i++) {
  const t = [6, 9, 12, 16][i % 4], h = hero(C.PLANS[PL[i % PL.length]], t, 1 + (i % 3)); C.setSeed(SEED * 1000 + i); seed(SEED * 77 + i); const S = FT.begin(GEAR.kit(h), C.map(h, t), SEED + i); S.ev = []; S.me.max *= 3; S.me.hp = S.me.max; let g = 0; const id = `map ${i} (${PL[i % PL.length]}, tier ${t})`;
  while (!S.over && g++ < 60) {
    if (S.quiet) { if (!walkOn(S)) break; continue; }
    if (S.me.hp < S.me.max / 2) S.me.hp = S.me.max;
    let first = null;
    for (let k = 0; k < 8 && !S.over && !S.quiet; k++) {
      const L = acts(S, {}).filter(a => !S.rise || a[0] === 0); if (!L.length || (S.rise && r() < .4)) break; const a = any(L), N = FT.copy(S); N.ev = [];
      const was = !!S.rise, rings = FT.rings(S), free = S.free, foot = S.foot || 0; doit(N, a); const q = FT.rang(S, N), A = N.over || N.quiet ? null : FT.ahead(N);
      S.ev = []; if (!doit(S, a)) break; const up = S.ev.some(e => e.t === 'rising'), d = S.ev.filter(e => e.t === 'din' && e.d > 0).reduce((s, e) => s + e.d, 0);
      eq([q.n, q.up], [d, up], id + ': the bells'); if (d) sum.bells++; if (a[0] === 1 && rings && !was && S.din < FT.dinFull(S) && !S.quiet) ok(d > 0, id + ': a card that rings by itself');
      if (up) { sum.before++; first = said(A?.maw); ok(!S.quiet && !S.over && !A?.won && !A?.dead ? !!A?.maw : 1, id + ': nothing said before the card that opens it'); ok(S.free >= T10.maw.slip, id + ': a free square to get out'); }
      else if (first && !S.quiet && !S.over) first = said(A?.maw);
    }
    if (S.over || S.quiet) continue;
    const A = FT.ahead(S), m = said(A.maw), h0 = S.me.hp, inside = S.rise && FT.riseCells(S).some(p => p[0] === S.me.y && p[1] === S.me.c), g0 = S.me.g; if (first) eq(m, first, id + ': said before and after the card');
    ok(!!S.rise === !!m || S.rise && (A.won || A.dead), id + ': open and nothing said'); if (S.rise) sum.open++; S.ev = []; FT.end(S); const z = real(S.ev); if (S.over === 'lost') continue; eq(z, m, id + `, turn ${S.turn}: whom it took`);
    if (z) { sum.opened++; z.me ? sum.stayed++ : sum.out++; sum.took += z.gone.length; sum.leaders += z.hurt.length; if (!z.gone.length && !z.hurt.length) sum.none++; if (z.me) eq(z.me, FT.riseD(S), id + ': what it takes from you, Guard or not'); }
  }
}
ok(sum.before > MAPS / 3 && sum.took > MAPS / 4 && sum.leaders && sum.out && sum.stayed, 'seen often enough ' + J(sum));
console.log(J(sum)); console.log(`${n} looked at, ${bad} failed. SEED=${SEED}`); process.exit(bad ? 1 : 0);
