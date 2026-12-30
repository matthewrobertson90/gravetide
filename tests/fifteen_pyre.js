// 15.0, the Wrecklight: five cards, three crossings, six doors, each by hand on a board. What a look ahead says is what happens, and a copy is left alone. node tests/fifteen_pyre.js
Object.assign(globalThis, require('../endgame.js'), require('../might.js'), require('../aims.js'));
let bad = 0, n = 0;
const J = JSON.stringify, ok = (c, m) => { n++; if (!c && ++bad < 30) console.log('BAD', m); return c; }, eq = (a, b, m) => ok(J(a) === J(b), `${m}: ${J(a)} not ${J(b)}`);
const FLAT = Array(10).fill('.........').join(' '), NEW = ['itwas', 'keg', 'rocks', 'come', 'quay'], X3 = ['x_kiln_lamp', 'x_lamp_winch', 'x_winch_kiln'], KEG = CARDS.keg.keg, FIRE = CARDS.quay.v;
const board = (foes, hand, o = {}) => {
  const Q = SHORE.scene(FLAT.split(' ')), h = GEAR.fresh('pyre'); h.lvl = 20; h.hand = null;
  const K = GEAR.kit(h); K.r = Object.fromEntries((o.r || []).map(k => [k, 1])); K.hooks = FT.hooks(K.r); K.s = { life: 5000, strike: 10, guard: 10, craft: 10 };
  for (const c of hand) K.cards[c] = FT.make(c, (o.rigs || {})[c], (o.lines || {})[c]);
  const w = { h: 10, w: 9, rows: 10, g: Q.g, hatch: [], kegs: [], top: 0, gate: -1, tier: 8, L: 1, B: 1, me: o.me || [8, 4], things: [], d: {}, mend: 0, packs: [{ i: 0, y0: 0, y1: 9, order: null, act: null, meet: 0, waves: [], mem: foes.map(([k, y, c]) => ({ k, y, c })) }] };
  const S = FT.begin(K, w, 5); FT.wake(S, 0, 'near'); S.call = null;
  for (const e of S.foes) { e.hp = e.max = 1000; e.foot = 0; if (!o.walk) e.mv = 0; }
  S.breath = 9; S.nodin = 1; S.free = 0; S.hand = hand.map((id, i) => ({ id, u: 100 + i })); S.ev = []; return S;
};
const lost = S => S.foes.filter(e => !e.prop).map(e => 1000 - e.hp), burn = S => S.foes.filter(e => !e.prop).map(e => e.st.burn || 0), ats = S => S.foes.filter(e => !e.prop).map(e => [e.y, e.c]);
// plays the first card called id at (y, c). The look before it must say what it does, and must leave the board alone
const play = (S, id, y, c, dir) => {
  const i = S.hand.findIndex(k => k.id === id), a = FT.aims(S, i).find(a => (y == null || (a.y === y && a.c === c)) && (!dir || J(a.dir) === J(dir)));
  if (!ok(a, id + ' can be aimed there')) return S;
  const was = J({ ...S, K: 0, w: 0 }), L = FT.look(S, i, a), hp = Object.fromEntries(S.foes.map(e => [e.id, e.hp]));
  eq(J({ ...S, K: 0, w: 0 }) === was, true, id + ' looked at changes nothing');
  FT.play(S, i, a);
  for (const x of L.filter(x => x.side === 'foe')) eq(x.d, hp[x.id] - (S.foes.find(e => e.id === x.id)?.hp ?? 0), id + ' does what the look said');
  return S;
};
const ends = (S, m) => { const h = S.me.hp, A = FT.ahead(S), F = S.foes.map(e => [e.id, A.N.foes.find(x => x.id === e.id)?.hp ?? 0]); FT.end(S); eq(h - S.me.hp, A.me, m + ': End turn is true'); eq(S.foes.map(e => [e.id, e.hp]).filter(q => F.some(f => f[0] === q[0])), F.filter(f => S.foes.some(e => e.id === f[0])), m + ': for them too'); return S; };
const text = (S, id) => FT.text(S, S.K.cards[id]);

// ---------- It Was Him ----------
{ const S = play(board([['husk', 5, 4], ['husk', 5, 5], ['husk', 4, 4], ['husk', 2, 4]], ['itwas']), 'itwas', 5, 4); eq(lost(S), [4 + 6 + 6, 0, 0, 0], 'two friends strike him, and he is Exposed by then'); eq([S.foes[0].st.exposed, S.own], [1, 2], 'one of theirs hit one of theirs, twice'); }
{ const S = play(board([['husk', 5, 4], ['husk', 2, 4]], ['itwas']), 'itwas', 5, 4); eq(lost(S), [4, 0], 'nobody beside him: the one hit'); }
{ const S = play(board([['husk', 5, 4], ['husk', 5, 5]], ['itwas'], { r: ['triple', 'lown', 'o_quarrel'] }), 'itwas', 5, 4); eq(lost(S), [4 + 18, 0], 'Crossed Lines counts for it'); eq([S.nbreath, S.me.g], [1, 4], 'and so do Mind Your Friends and Not My Quarrel'); }
{ const S = play(board([['husk', 5, 4], ['husk', 3, 4]], ['itwas'], { lines: { itwas: [GEAR.PATCH.p_itwas1.m] } }), 'itwas', 5, 4); eq(lost(S), [10, 0], 'two squares away, with the line for it'); }
{ const S = board([['husk', 5, 4], ['husk', 5, 5]], ['itwas']); S.foes[1].st.chill = 3; play(S, 'itwas', 5, 4); eq(lost(S), [4, 0], 'a frozen one strikes nobody'); }
{ const S = board([['husk', 5, 4], ['husk', 5, 5]], ['itwas']); S.foes[0].hp = 9; play(S, 'itwas', 5, 4); ok(S.foes.every(e => e.hp > 0 || e.id === S.foes[0].id) && S.tk === 1, 'whoever falls to a friend counts as yours: ' + S.tk); }

// ---------- Mind the Keg ----------
{ const S = play(board([['husk', 5, 4], ['husk', 3, 4], ['husk', 5, 7]], ['keg']), 'keg', 6, 4), k = S.foes.find(e => e.prop); ok(k?.lit && k.y === 6 && k.pw === KEG, 'a lit one stands there'); eq(lost(S), [0, 0, 0], 'nothing yet'); ends(S, 'keg'); eq(lost(S), [KEG, 0, 0], 'after their turn it goes off'); eq(S.me.hp, S.me.max, 'two squares away you are out of it'); ok(!S.foes.some(e => e.prop && e.hp > 0), 'and it is gone'); }
{ const S = play(board([['husk', 5, 4]], ['keg']), 'keg', 7, 4); S.breath = 0; ends(S, 'near'); eq(S.me.max, S.me.hp, 'your own keg spares you'); }
{ const S = play(board([['husk', 5, 4]], ['keg'], { lines: { keg: [GEAR.PATCH.p_keg2.m, GEAR.PATCH.p_keg1.m] } }), 'keg', 6, 5); S.me.y = 7; S.me.c = 4; S.breath = 0; ends(S, 'rash'); eq([S.me.max - S.me.hp, lost(S)[0], burn(S)[0]], [17, KEG * 1.5, 6], 'the rash one hurts you as any keg does, the tarred one leaves Burn'); }
{ const S = play(play(board([['husk', 5, 4], ['husk', 5, 5]], ['keg', 'lob']), 'keg', 6, 4), 'lob', 6, 4); eq(lost(S), [KEG, KEG], 'hit by a card it goes off at once'); ends(S, 'and not again'); }
{ const S = board([['husk', 5, 4]], ['keg']); eq(FT.aims(S, 0).some(a => a.y === 5 && a.c === 4), false, 'not on top of somebody'); const N = FT.copy(S); FT.play(N, 0, FT.aims(N, 0)[0]); eq(S.foes.length, 1, 'the copy has the keg, you have not: Undo'); ok(!JSON.stringify(N).includes('undefined') && JSON.parse(J({ ...N, K: 0, w: 0 })).foes.some(e => e.pw), 'it is saved with the fight'); }
{ const S = play(board([['husk', 5, 4]], ['keg'], { r: ['triple'] }), 'keg', 6, 4); ends(S, 'yours'); eq(lost(S), [KEG], 'your keg is not one of them: Crossed Lines leaves it alone'); }

// ---------- Onto the Rocks ----------
{ const S = play(board([['husk', 2, 4], ['husk', 5, 2], ['husk', 5, 7], ['husk', 0, 0]], ['rocks']), 'rocks', 5, 4); eq(ats(S), [[4, 4], [5, 4], [5, 5], [0, 0]], 'they come'); eq(lost(S), [11, 11, 11, 0], 'then it lands on them'); }
{ const S = play(board([['husk', 5, 2]], ['rocks'], { rigs: { rocks: ['shove'] } }), 'rocks', 5, 4); eq(lost(S), [11], 'a rig goes with it'); }
{ const S = play(board([['husk', 5, 1], ['husk', 5, 3]], ['rocks'], { rigs: { rocks: ['lit'] } }), 'rocks', 5, 4); eq(Object.keys(S.fire).length, 9, 'Kindle lights where it lands, not where they came from'); }
{ const S = board([['b_crab', 2, 3]], ['rocks']), f = J(S.foes[0].f); play(S, 'rocks', 4, 1); ok(lost(S)[0] === 0 && J(S.foes[0].f) !== f, 'a boss turns to it, and is not hit from two squares away'); }

// ---------- Come and See ----------
{ const S = play(board([['husk', 5, 4], ['husk', 8, 1], ['husk', 8, 7], ['husk', 0, 4]], ['come']), 'come'); eq(ats(S), [[7, 4], [8, 3], [8, 5], [0, 4]], 'they come to you'); eq(burn(S), [2, 2, 2, 0], 'and burn'); eq(S.breath, 9 - 1 + 2, 'two breath, not three'); }
{ const S = play(board([['husk', 4, 4]], ['come']), 'come'); eq([S.breath, ats(S)[0]], [8, [6, 4]], 'whoever does not get here gives nothing'); }
{ const S = play(board([['husk', 5, 4], ['husk', 8, 1], ['husk', 8, 7]], ['come'], { lines: { come: [GEAR.PATCH.p_come1.m, GEAR.PATCH.p_come2.m] } }), 'come'); eq([S.breath, S.foes[0].st.weak], [11, 1], 'three with the line, and Weakened with the other'); }

// ---------- Up Goes the Quay ----------
{ const S = play(play(board([['husk', 5, 4], ['husk', 4, 6], ['husk', 7, 3], ['husk', 1, 1]], ['runfire', 'quay']), 'runfire', 5, 4, [-1, 0]), 'quay'); eq(lost(S), [3 + 3 * FIRE, 0, 2 * FIRE, 0], 'as many fires as stand next to him, three at most'); eq(Object.keys(S.fire).length, 0, 'and the ground is dark'); }
{ const S = play(play(board([['husk', 5, 4]], ['runfire', 'quay'], { lines: { quay: [GEAR.PATCH.p_quay1.m] } }), 'runfire', 5, 4, [-1, 0]), 'quay'); eq(Object.keys(S.fire).length, 4, 'with the line they burn on'); }
{ const S = play(board([['husk', 5, 4]], ['quay']), 'quay'); eq(lost(S), [0], 'no fire, no blow'); }

// ---------- The Chandlery ----------
{ const S = board([['husk', 5, 4], ['husk', 5, 5], ['husk', 2, 0]], [], { r: ['x_kiln_lamp'], walk: 1 }); S.foes[0].st.burn = 6; S.foes[2].st.burn = 4; const m = FT.mad(S); eq(m?.id, S.foes[0].id, 'the one who burns most, if he has a friend in reach'); const T = FT.threat(S); ok(!Object.values(T).some(q => q.strike.includes(m.id)), 'the board does not say he comes for you'); ok(FT.reach(S, m) && !S.foes[0].fool, 'a question leaves him as he is'); const h = S.foes[1].hp; ends(S, 'mad'); ok(S.foes[1].hp < h && S.foes[1].st.burn > 0, 'he strikes his friend, who burns now: ' + J(S.foes[1].st)); }
{ const S = board([['husk', 5, 4], ['husk', 5, 5], ['husk', 4, 4], ['husk', 6, 4], ['husk', 5, 3]], ['itwas'], { r: ['x_kiln_lamp'] }); for (const e of S.foes.slice(1)) e.st.burn = 5; play(S, 'itwas', 5, 4); eq(burn(S)[0], 5, 'a burning friend who strikes him leaves his, once a turn'); }
{ const S = board([['husk', 5, 4], ['husk', 1, 0]], [], { r: ['x_kiln_lamp'] }); S.foes[0].st.burn = 6; eq(FT.mad(S), null, 'alone he keeps his head'); }
{ const S = board([['b_crab', 2, 3], ['husk', 5, 4]], [], { r: ['x_kiln_lamp'] }); S.foes[0].st.burn = 9; eq(FT.mad(S), null, 'a boss has no friends'); }

// ---------- Wreckers' Slip ----------
{ const S = play(play(board([['husk', 5, 4], ['husk', 5, 6]], ['itwas', 'rocks'], { r: ['x_lamp_winch'] }), 'itwas', 5, 4), 'rocks', 5, 5); eq(lost(S), [4 + 33, 11], 'twice as hard whom another card has shown up (Exposed as well), once whoever this one drew itself'); }
{ const S = play(play(board([['husk', 5, 4]], ['false_', 'keg'], { r: ['x_lamp_winch'] }), 'false_', 5, 5), 'keg', 6, 4); ends(S, 'led to the keg'); eq(lost(S), [2 * KEG], 'the keg as well'); }
{ const S = play(board([['husk', 5, 4]], ['false_', 'keg'], { r: ['x_lamp_winch'] }), 'false_', 5, 5); ends(S, 'a turn later'); S.breath = 9; S.hand = [{ id: 'keg', u: 1 }]; play(S, 'keg', 6, 4); ends(S, 'too late'); eq(lost(S), [KEG], 'only in the same turn'); }
{ const S = play(play(board([['husk', 5, 4]], ['itwas', 'lob'], { r: ['x_lamp_winch'] }), 'itwas', 5, 4), 'lob', 5, 4); eq(lost(S), [4 + 6], 'a card that costs 1 is as it was'); }

// ---------- The Boiler House ----------
{ const S = board([['husk', 5, 4], ['husk', 5, 6]], ['rocks'], { r: ['x_winch_kiln'] }); S.foes[0].st.burn = 7; play(S, 'rocks', 5, 5); eq([lost(S), burn(S)], [[18, 11], [7, 0]], 'the Burn on top, and it stays'); }
{ const S = board([['husk', 5, 4]], ['boats'], { r: ['x_winch_kiln'] }); S.foes[0].st.burn = 7; play(S, 'boats'); eq([lost(S), burn(S)], [[21], [0]], 'three times, not two, for Burn the Boats, which still puts it out'); }
{ const S = board([['husk', 5, 4]], ['keg'], { r: ['x_winch_kiln'] }); S.foes[0].st.burn = 7; play(S, 'keg', 6, 4); ends(S, 'boiler keg'); ok(lost(S)[0] >= KEG + 7 + 7, 'a keg takes it as well: ' + lost(S)); }

// ---------- doors ----------
{ const S = play(board([['husk', 7, 4]], ['quay'], { r: ['o_clear', 'o_rivet'] }), 'quay'); eq([S.free, lost(S)], [1, [2]], 'Stand Clear and Loose Rivets with a card that costs 2'); }
{ const S = play(board([['husk', 7, 4]], ['itwas'], { r: ['o_clear', 'o_rivet'] }), 'itwas', 7, 4); eq([S.free, lost(S)], [0, [4]], 'not with one that costs 1'); }
{ const S = play(board([['husk', 5, 4]], ['smoke'], { r: ['o_spots'] }), 'smoke', 6, 4); eq(lost(S), [2], 'Seeing Spots'); }
{ const S = board([['husk', 0, 0]], [], { r: ['o_dazzle', 'o_plant'] }); ends(S, 'doors'); eq([S.foes[0].st.weak > 0, S.me.g >= 4], [true, true], 'Dazzled and Set Your Feet'); }
for (const w of ['lamp', 'winch']) { const T = GEAR.TREE.filter(q => q.w === w && q.k === 'small' && RULES[q.r]?.small); eq(T.length, 3, w + ' has its three small rules on the tree'); for (const q of T) ok(!/undefined|TODO/.test(ruleText(q.r)), ruleText(q.r)); }

// ---------- words, figures, places ----------
{ const h = GEAR.fresh('pyre'); h.lvl = 50; const S = { K: GEAR.kit(h), me: { g: 0, st: {} } };
  for (const id of NEW) { ok(CARDS[id].cls === 'pyre' && CARDS[id].tx && CARDS[id].art === id, id);
    const L = [null, ...Object.keys(GEAR.PATCH).filter(k => GEAR.PATCH[k].card === id)]; ok(L.filter(k => k && !GEAR.PATCH[k].sm).length >= 1, id + ' has a line');
    for (const l of L) for (const r of [null, ...Object.keys(RIGS)]) { const c = FT.make(id, r ? [r] : [], l ? [GEAR.PATCH[l].m] : []), t = FT.text(S, c); ok(!/undefined|NaN|\?|\{|—/.test(t), `${id} ${l} ${r}: ${t}`); } } }
for (const [w, k] of [['kiln', 9], ['lamp', 8], ['winch', 6]]) ok(Object.values(CARDS).filter(c => (!c.cls || c.cls === 'pyre') && WORKS[w].ok(c)).length >= k, w + ' has cards enough');
for (const id of X3) { const c = CROSS.find(c => c.id === id); ok(c.n && c.s && !/TODO/.test(c.n + RULES[c.r].d), id + ' has its words'); }
{ const h = GEAR.fresh('pyre'); h.lvl = 30; h.gear.off = GEAR.named(78, 9); ok(GEAR.rulesOf(h.gear.off).x_lamp_winch, "the Donkey's Lantern carries a crossing"); h.deck = ['rocks', 'keg', 'itwas', 'smoke', 'lob', 'shutter']; const K = GEAR.kit(h); eq(K.cards.rocks.lure, 3, 'and draws them further'); ok(!/undefined/.test(J(GEAR.lines(h.gear.off, K.s))), 'its words'); }
{ const h = GEAR.fresh('pyre'); eq(GEAR.PICKS.pyre[0], ['itwas', 'rocks'], 'one for the Lamp Room, one for the Winch'); ok(GEAR.PICKS.pyre[0].every(k => !GEAR.cardsOf('pyre', 2, h).includes(k)), 'the choice is one: neither is there anyway'); }
// ---------- whole fights with each crossing: a look ahead never touches the fight, and what it says comes true ----------
{ const { acts, doit, seed, walkOn } = require('../studio/ten/tools/bot.js'), PLANS = require('../studio/ten/tools/plans.js'), CAR = require('../studio/ten/tools/career.js'); let turns = 0, mad = 0, kegs = 0, z = 9; const r = () => (z = (z * 48271) % 2147483647) / 2147483647, bare = S => J({ ...S, K: 0, w: 0, ev: 0 });
  for (const nm of ['chandler', 'wreck', 'boiler', 'heavy']) for (let i = 0; i < 6; i++) { const h = GEAR.fresh('pyre'); h.lvl = 24; h.maxTier = 9; CAR.grow(h, PLANS[nm]); const R = new Run(h, { tier: 7, boss: Object.keys(BOSS)[i], packs: 1, danger: {}, land: 'yards', seed: 30 + i }), S = R.S; seed(i + 1); S.K.s.life = S.me.hp = S.me.max = 4000;
    for (let g = 0; g < 40 && !S.over; g++) { if (S.quiet) { if (!walkOn(S)) break; R.touch(); continue; } for (let c = 0; c < 4 && !S.over && !S.quiet; c++) { const A = acts(S, {}); if (!A.length) break; const a = A[Math.floor(r() * A.length)], was = bare(S), L = a[0] === 1 ? FT.look(S, a[1], a[2]) : null, u = L && S.foes.map(e => [e.id, e.hp]); ok(!L || bare(S) === was, nm + ': a look leaves the fight alone'); if (a[0] === 1 && S.K.cards[S.hand[a[1]].id].keg) kegs++; doit(S, a); if (L && !S.quiet) for (const x of L.filter(x => x.side === 'foe')) { const e = S.foes.find(e => e.id === x.id); if (e) eq(x.d, u.find(q => q[0] === x.id)[1] - e.hp, nm + ': the look was true'); } }
      if (S.over || S.quiet) continue; if (FT.mad(S)) mad++; const was = bare(S), A = FT.ahead(S), hp = S.me.hp; FT.threat(S); for (const e of FT.awake(S)) FT.reach(S, e); ok(bare(S) === was, nm + ': looking ahead leaves it alone'); FT.end(S); turns++; eq(hp - S.me.hp, A.me, nm + ': End turn is true'); } }
  ok(turns > 100 && mad > 5 && kegs > 5, 'enough of it was seen: ' + [turns, mad, kegs]); }
console.log(n, 'checks', bad ? bad + ' failed' : 'all well'); process.exitCode = bad ? 1 : 0;
