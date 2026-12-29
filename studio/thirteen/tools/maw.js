// The Listener is under him, or would be: is it better to stay in its mouth, to step out, or to lure? Whole turns tried on copies as in weigh.js, and each turn in which some line has it open is asked: what does the best line that stays cost, and the best that gets out.
// [TAG=name] [TRY="T10.maw.out=0"] [TS=6,9,13] [GAP=0] [J=0] [B=plans] [TRIES=60] node --max-semi-space-size=64 studio/thirteen/tools/maw.js
const Z = process.env, R = require('path').resolve(__dirname + '/../../..') + '/', { C, hero } = require(R + 'studio/ten/tools/par.js'), T = require(R + 'studio/ten/tools/bot.js'), X = FT;
if (Z.TRY) Z.TRY.split('::').forEach(e => (0, eval)(e));
const tries = +Z.TRIES || 60, q = { maps: 0, won: 0, hurt: 0, n: 0, only: 0, stay: 0, out: 0, lure: 0, cs: 0, co: 0, cheap: 0, open: 0, oStay: 0, oOut: 0, took: 0, found: 0, came: 0 };
T.BOT.maw_ = S => {
  const L = [], M = S.me.max, was = !!S.rise;
  for (let i = 0; i < tries; i++) {
    const N = X.copy(S), seq = []; N.ev = [];
    for (let g = 0; g < 9 && !N.over && !N.quiet; g++) { const A = T.acts(N, {}); if (!A.length || T.r() < 0.1) break; let a = T.any(A); if (!a[0] && T.r() < 0.5) a = T.any(A); if (!T.doit(N, a)) break; seq.push(a); }
    if (i % 2) T.clear(N, seq);
    const open = !!N.rise, was_ = N.ev.length;
    if (!N.over && !N.quiet) X.end(N);
    const E = N.ev.slice(was_), hit = E.some(e => e.t === 'hit' && e.id === 'me' && e.by === 'din'), took = E.filter(e => e.t === 'hit' && e.by === 'din' && /^e/.test(e.id)).length;
    L.push({ seq, open, hit, took, v: T.worth(N) - seq.length * 0.03, price: N.over === 'lost' ? 1 : Math.max(0, S.me.hp - N.me.hp) / M });
  }
  const top = K => K.reduce((a, b) => (b.v > a.v ? b : a)), O = L.filter(l => l.open), IN = O.filter(l => l.hit), OUT = O.filter(l => !l.hit), best = top(L);
  if (best.open) {
    q.n++; if (!OUT.length) q.only++; best.hit ? q.stay++ : q.out++; if (!best.hit && best.took) q.lure++;
    if (IN.length && OUT.length) { q.cs += top(IN).price; q.co += top(OUT).price; q.cheap += Math.min(...IN.map(l => l.price)) < Math.min(...OUT.map(l => l.price)) ? 1 : 0; q.both = (q.both || 0) + 1; }
  }
  S.ev = []; for (const a of best.seq) { if (S.over || S.quiet) break; T.doit(S, a); } if (!S.over && !S.quiet) X.end(S);
  for (const e of S.ev) { if (e.t === 'rising') q.came++; if (e.t === 'hit' && e.by === 'din') e.id === 'me' ? q.found++ : /^e/.test(e.id) && q.took++; }
};
for (const j of (Z.J || '0').split(',')) for (const gap of (Z.GAP || '0').split(',')) for (const nm of (Z.B || Object.keys(C.PLANS).join()).split(',')) for (const t of (Z.TS || '6,9,13').split(',')) {
  const i = j * 3 + 1, h = hero(C.PLANS[nm], +t, i + 1); C.setSeed(i * 1009 + t * 131);
  const O = T.run(GEAR.kit(h), C.map(h, +t + +gap), i + +t, { who: 'maw_', tries }); q.maps++; q.won += O.won ? 1 : 0; q.hurt += O.S.hurt / O.S.me.max;
}
const p = (a, b) => Math.round((100 * a) / (b || 1)), d = (a, b) => (a / (b || 1)).toFixed(1);
console.log(`${(Z.TAG || 'x').padEnd(12)} maps ${q.maps} won ${p(q.won, q.maps)} life ${p(q.hurt, q.maps)} | comes ${d(q.came, q.maps)} finds him ${d(q.found, q.maps)} takes ${d(q.took, q.maps)} | turns with it open ${q.n}: stays ${p(q.stay, q.n)}% (no way out ${p(q.only, q.n)}%), gets out ${p(q.out, q.n)}%, of those luring ${p(q.lure, q.n)}% | best line in it costs ${p(q.cs, q.both)}%, out of it ${p(q.co, q.both)}%; staying is the cheapest in ${p(q.cheap, q.both)}%`);
