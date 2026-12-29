// 13.0, the last screens: what a blow is made of, the way out of the Listener, why a card found only one, what a find takes away, prizes that repeat nothing. node tests/polish13.js [n=60]
const SEED = +(process.env.SEED || Date.now() % 1e6); { let a = SEED >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; process.on('exit', c => c && console.log('SEED=' + SEED + ' to see it again')); }
const { hero, C } = require('../studio/ten/tools/par.js'), { think, walkOn, seed } = require('../studio/ten/tools/bot.js');
Object.assign(globalThis, require('../endgame.js'), require('../aims.js'), require('../people.js'));
const N = +(process.argv[2] || 60), P = Object.values(C.PLANS), js = x => JSON.parse(JSON.stringify(x));
let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c && ++bad < 25) console.log('BAD', m); return c; };

// ---------- fights played through: the parts of every blow add up to it, and nothing about them changes a fight ----------
const seen = {}, outs = { free: 0, pay: 0, cannot: 0, no: 0 }, missed = { far: 0, asleep: 0 };
for (let i = 0; i < N; i++) {
  seed(SEED + i);
  const t = 5 + i % 12, h = hero(P[i % P.length], t, i), R = new Run(h, { tier: t, packs: 2, boss: 'b_brute', seed: SEED + i });
  for (let g = 0; !R.over && g < 140; g++) {
    const S = R.S;
    if (S.quiet) { if (!walkOn(S)) break; R.touch?.(); S.ev = []; continue; }
    const A = FT.ahead(S), H = A.hits.filter(x => x.id === 'me' && x.of);
    ok(A.hits.filter(x => x.id === 'me' && x.by?.[0] === 'e' && !x.burst && !S.foes.find(e => e.id === x.by)?.prop && S.foes.some(e => e.id === x.by)).every(x => x.of), 'a blow without its parts');
    for (const x of H) { const s = Object.values(x.of).reduce((a, b) => a + b, 0); ok(Math.abs(s - x.d) < 0.51, `parts ${JSON.stringify(x.of)} are ${s}, the blow ${x.d}`); }
    if (H.length) { const L = FT.madeOf(H); ok(L[0][0] === 'own' && L.reduce((a, q) => a + q[1], 0) === H.reduce((a, x) => a + x.d, 0), 'they add up'); for (const [k] of L) seen[k] = (seen[k] || 0) + 1; }
    // the way out: what is said of it is what a walk costs
    const o = FT.wayOut(S), M = new Set(FT.riseCells(S).map(p => p.join()));
    ok(!!o === (!!S.rise && M.has(S.me.y + ',' + S.me.c)), 'only in it');
    if (o) {
      const T = Object.values(FT.steps(S)).filter(p => !M.has(p.y + ',' + p.c) && !FT.at(S, p.y, p.c));
      ok(!!o.ok === T.length > 0, 'you can or you cannot');
      if (o.ok) { const p = T.sort((a, b) => a.cost - b.cost)[0], Z = FT.copy(S); FT.step(Z, p.y, p.c); ok(Z.breath === S.breath - o.cost || Z.over, `out costs ${S.breath - Z.breath}, said ${o.cost}`); outs[o.cost ? 'pay' : 'free']++; }
      else { ok(o.no || o.cost > S.breath, `cannot, yet it costs ${o.cost} of ${S.breath}`); outs[o.no ? 'no' : 'cannot']++; }
    }
    think(S, { tries: 4 });
    S.ev = [];
  }
}
console.log('parts seen', JSON.stringify(seen), 'ways out', JSON.stringify(outs));
ok(seen.din && seen.might && seen.pinch, 'bells, Might and two sides all came up');

// ---------- a card that hits one more ----------
{
  const h = GEAR.fresh('stalker'); h.lvl = 20; h.deck = ['knives']; h.gear.ring1 = { id: 1, b: 0, t: 6, r: 2, roll: 1, x: [], l: ['p_knives1'] };
  const put = (L, slp) => { const R = new Run(h, { tier: 6, packs: 1, boss: 'b_brute', seed: 3 }), S = R.S; for (const r of S.w.g) r.fill(0); S.foes = []; S.quiet = 0; S.me.y = S.top + 8; S.me.c = 4; S.breath = 3; L.forEach(([y, c], i) => { const e = FT.foe(S, 'brute', S.top + y, c, { pk: 0 }); e.f = [1, 0]; if (slp === i) e.slp = 1; S.foes.push(e); }); S.hand = [{ id: 'knives', u: 5 }]; return S; };
  const hits = S => { const a = FT.aimAt(S, 0, S.top + 6, 4), m = FT.missed(S, 0, a), Z = FT.copy(S); Z.ev = []; FT.play(Z, 0, a); return [new Set(Z.ev.filter(e => e.t === 'hit').map(e => e.id)).size, m]; };
  let q = hits(put([[6, 4], [6, 5]])); ok(q[0] === 2 && !q[1], 'two in reach, two hit: ' + JSON.stringify(q));
  q = hits(put([[6, 4], [4, 4]])); ok(q[0] === 1 && q[1]?.why === 'far' && q[1].n === 4, 'the other is four away from you: ' + JSON.stringify(q)); missed.far++;
  q = hits(put([[6, 4], [6, 5]], 1)); ok(q[0] === 1 && q[1]?.why === 'asleep', 'the other sleeps: ' + JSON.stringify(q)); missed.asleep++;
  q = hits(put([[6, 4]])); ok(q[0] === 1 && !q[1], 'nobody else there');
}

// ---------- bells: as many deaths as die, though fewer are left to ring ----------
{
  const h = hero(P[0], 6, 1), R = new Run(h, { tier: 9, packs: 1, boss: 'b_brute', seed: 3 }), S = R.S;
  S.quiet = 0; S.din = FT.dinFull(S) - 1; S.foes = S.foes.slice(0, 0); S.waves = [];
  const N = FT.copy(S); N.din = FT.dinFull(S); N.ev = [{ t: 'die', id: 'e1' }, { t: 'die', id: 'e2' }, { t: 'die', id: 'e3', why: 'din' }, { t: 'din', d: 1, why: 'kill' }];
  const q = FT.rang(S, N); ok(q.n === 1 && q.kills === 2, 'two deaths, one bell: ' + JSON.stringify(q));
}
// ---------- hints: the Listener's mouth, an empty place, a hint that has been followed ----------
{
  const { HINTS } = require('../hints.js'), h = mendHero({ ...newHero('storm'), ...js(hero(C.PLANS.arc || P[0], 6, 2)) }); h.name = 'x'; h.st.maps = 30; h.st.deaths = 0; h.maxTier = 16;
  const R = new Run(h, { tier: 9, packs: 2, boss: 'b_brute', seed: 8, id: 'm0', n: 'x', danger: {}, rules: {} }), S = R.S;
  Object.assign(R.rec, { t: 5, hurt: 3, gh: 3, ws: 3, lost: 300, strike: 200, last: 0.9 });
  R.S.over = 'lost'; Object.defineProperty(R, 'over', { value: 'lost', configurable: true });
  // the record itself, from an act and an end
  const z = Run.rec(), S0 = { ...S, quiet: 0, rise: null }, S1 = { ...S0, rise: { y: S.me.y, c: S.me.c } };
  z.t = 4; Run.see(z, S0, S1, [{ t: 'rising' }]); Run.see(z, S1, { ...S1, over: 'lost' }, [{ t: 'theirs' }]); ok(z.maw === 5 && z.bit === 2, 'he opened it and stayed: ' + z.maw + ' ' + z.bit);
  Run.see(z, S1, S1, [{ t: 'theirs' }]); ok(z.bit === 1, 'open before'); Run.see(z, S0, S0, [{ t: 'theirs' }]); ok(z.bit === 0, 'not in it'); ok(JSON.stringify(Run.rec(js(z))) === JSON.stringify(z), 'kept in a save');
  R.rec.bit = 2; for (const d of [0, 1, 9]) { h.st.deaths = d; const a = HINTS.of(h, R); ok(a[0].id === 'maw' && a[0].go === 'how:din' && /bell|Listener/.test(a[0].s), `fall ${d + 1}: ${a[0].id}`); }
  R.rec.bit = 0; h.st.deaths = 12; h.tip = HINTS.mend();
  const it = Object.entries(h.gear).find(([s, x]) => x && s === 'helm') || Object.entries(h.gear).find(([, x]) => x); delete h.gear[it[0]]; h.bag = [it[1]]; h.gear.amulet && (h.gear.amulet.t = 1);
  const w = HINTS.weigh(HINTS.BUILD, h, R).map(q => q.id); ok(w.includes('empty') && (w.indexOf('empty') < w.indexOf('gear') || !w.includes('gear')), 'an empty place before an old thing: ' + w);
  for (const x of [1, 2]) { h.tip = HINTS.mend(); h.st.deaths = 12; const a = HINTS.of(h, R).find(q => q.id in HINTS.BUILD); if (!a) continue; h.st.deaths++; ok(HINTS.followed(h, a.go) === a.id, 'she knows which was followed'); h.tip = HINTS.mend(js(h.tip)); for (let i = 0; i < HINTS.REST; i++) { ok(!HINTS.weigh(HINTS.BUILD, h, R).some(q => q.id === a.id), `${a.id} rests, fall ${i + 1}`); h.st.deaths++; } ok(HINTS.weigh(HINTS.BUILD, h, R).some(q => q.id === a.id), a.id + ' comes back'); }
}

// ---------- finds ----------
{
  // what you lose: a line that something else he wears gives as well is not lost, the only one is
  const h = GEAR.fresh('storm'), staff = GEAR.BASE?.findIndex?.(b => b[1] === 'weapon') ?? 0; h.lvl = 20;
  const it = (id, l, more = {}) => ({ id, b: 0, t: 5, r: 2, roll: 1, x: [], l, ...more });
  h.gear = { ring1: it(1, ['p_rail1']), ring2: it(2, ['p_rail1']) };
  ok(!GEAR.loses(h, 'ring1', it(3, [])).length, 'the other ring gives it too: ' + GEAR.loses(h, 'ring1', it(3, [])));
  h.gear = { ring1: it(1, ['p_rail1']) };
  ok(GEAR.loses(h, 'ring1', it(3, []))[0] === 'Live Wire costs nothing and hits for half.', 'the only one is lost');
  ok(!GEAR.loses(h, 'ring1', it(3, ['p_rail1'])).length, 'the new one has it');
  h.gear = { ring1: it(1, ['wbleed']) }; ok(!GEAR.loses(h, 'ring1', it(3, ['wbleed'], { t: 9 })).length, 'the same line with other figures is no loss');
}
let two = 0, again = 0, idle = 0, all = 0, lost = 0;
for (let i = 0; i < N * 25; i++) {
  const t = 1 + i % 16, h = hero(P[i % P.length], t, i % 40), w = { tier: t, packs: [{ mem: [{ k: 'husk', r: 0 }] }, { mem: [{ k: 'husk', r: 0, lead: 1 }], opt: i % 2 }, { boss: 1, mem: [{ k: 'b_brute' }] }] };
  h.st = { ...(h.st || {}), maps: i % 9 ? 20 : 0 };
  GEAR.stock(h, w, { sure: 1 });
  const L = w.packs.flatMap(p => p.mem.map(m => m.wears)).filter(Boolean), have = new Set(Object.values(h.gear).flatMap(x => x?.l || []));
  if (L.length > 1) { two++; const a = L[0].l.filter(k => GEAR.PATCH[k]), b = L[1].l.filter(k => GEAR.PATCH[k]); if (a.some(k => b.includes(k))) again++; }
  for (const x of L) {
    all++;
    for (const k of x.l) if (GEAR.PATCH[k] && have.has(k)) { const pool = [...GEAR.linePool(h.cls, x.t < 4 ? 'small' : 'rule')].filter(q => !have.has(q) && GEAR.cardsOf(h.cls, h.lvl, h).includes(GEAR.PATCH[q].card) && GEAR.helps(h, q)); if (!ok(!pool.length, `${k} again, with ${pool.length} others that would have helped`)) idle++; }
    // and the red line is true: with it back on, the kit would be better
    const kd = GEAR.kind(x), sl = kd === 'ring' ? 'ring1' : kd;
    if (!x.h) for (const s of GEAR.loses(h, sl, x)) { lost++; ok(h.gear[sl] && s && !/undefined|NaN|\{/.test(s), 'a line that reads: ' + s); }
  }
}
ok(!again, `two prizes of one map with the same line: ${again} of ${two}`);
console.log(`${all} prizes, ${two} maps with two, ${lost} lines said to be lost`);
console.log(n, 'checks', bad ? bad + ' failed' : 'all well'); process.exitCode = bad ? 1 : 0;
