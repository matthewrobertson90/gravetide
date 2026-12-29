// A new card is taken along for one map, then he says which of the two stays (engine.js: tryCard, dueTry in settle, sayTry). node tests/trycard.js
const T = require('./ten.js'), J = JSON.stringify; let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) bad++, console.log('BAD', m); }, eq = (a, b, m) => ok(J(a) === J(b), `${m}: ${J(a)} not ${J(b)}`), js = x => JSON.parse(J(x));
const out = (h, over, played) => { const c = EG.freeRun(h, 'm0'), M = EG.launch(h, { chart: { ...c, t: 1, r: 0, m: [] }, lures: [] }), R = new Run(h, M); R.S.over = over; if (played) R.rec.c[h.tryC.k] = played; settle(h, R); };
for (const cls of Object.keys(CLASSES)) for (const over of ['won', 'lost']) {
  const mk = () => { const h = newHero(cls); out(h, 'won'); const k = h.cardPick[0], t = takeCard(h, k); ok(!t.in, 'the deck is full'); return [h, k]; };
  { const [h, k] = mk(), d = h.deck.slice(), o = d[3]; ok(tryCard(h, k, o), 'taken along'); ok(h.deck.includes(k) && !h.deck.includes(o) && h.deck.length === 4, 'one in, one out'); eq(mendHero(js(h)).tryC, h.tryC, 'kept in the save'); out(h, over, 3); eq(h.tryC, { k, out: o, due: 1, n: 3 }, `${cls}, ${over}: he is asked`);
    const a = js(h), b = js(h); ok(sayTry(a, k) && a.deck.includes(k) && !a.tryC, 'the new one stays'); ok(sayTry(b, o) && !b.tryC, 'the old one comes back'); eq(b.deck, d, 'to its own place'); ok(!sayTry(js(h), 'zz'), 'nothing else can be said'); }
  { const [h, k] = mk(); tryCard(h, k, h.deck[0]); const o = h.tryC.out; h.lvl = 4; out(h, over); ok(!h.tryC && h.deck.includes(k) && h.deck.includes(o) && h.deck.length === 5, 'a fifth place opened: room for both'); }
  { const [h, k] = mk(), o = h.deck[1]; tryCard(h, k, o); putCard(h, o, k); out(h, over); ok(!h.tryC, 'he has put it back himself'); }
  for (const v of [5, 'x', {}, { k: 'zz', out: 'open' }, [1]]) { const [h] = mk(), x = js(h); x.tryC = v; eq(mendHero(x).tryC, null, 'a broken one is forgotten'); }
}
console.log(`${n} looked at, ${bad} failed`); process.exitCode = bad ? 1 : 0;
