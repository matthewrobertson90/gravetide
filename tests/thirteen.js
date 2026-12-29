// The rules of 13.0: sores and what takes them off, footing, the Din and the Listener, the last of them. node tests/thirteen.js [maps] [SEED]
// First each rule on a board built by hand, its figures read from T10, then maps played at random with all fifteen builds, where after every act the state has to be in order and every preview has to have been true.
Object.assign(globalThis, require('../endgame.js'), require('../might.js'), require('../aims.js'), require('../people.js'), require('../open.js'), require('../down.js'));
const { acts, doit, worth, seed, r, any, walkOn } = require('../studio/ten/tools/bot.js'), { hero, C } = require('../studio/ten/tools/par.js');
const MAPS = +(process.argv[2] || 150), SEED = +(process.argv[3] || process.env.SEED || 13), J = JSON.stringify, T = T10, DN = T.din;
let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c && ++bad < 40) console.log('BAD', m); return c; },
  eq = (a, b, m) => ok(J(a) === J(b), `${m}: ${J(a)} not ${J(b)}`);
// foes: [k, y, c, { pk, cap, slp, hp }]. o: { T, tier, d, w, order, waves, me, cls, hand, r, still, life }. The far end is up; you stand on 8, 4
const FLAT = Array(10).fill('.........').join(' ');
const board = (foes, o = {}) => {
  const Q = SHORE.scene((o.T || FLAT).split(' ')), h = GEAR.fresh(o.cls || 'reaver');
  h.lvl = 20; h.hand = null; h.deck = GEAR.cardsOf(h.cls, 50).slice(0, 6);
  const K = GEAR.kit(h); K.r = o.r || {}; K.hooks = FT.hooks(K.r); K.s.life = o.life || 5000;
  for (const c of o.hand || []) K.cards[c] = FT.make(c);
  const np = 1 + Math.max(0, ...foes.map(f => f[3]?.pk || 0)), w = { h: 10, w: 9, rows: 10, g: Q.g, hatch: Q.hatch, kegs: Q.kegs, top: 0, gate: -1, tier: o.tier ?? 9, L: 1, B: 1, me: o.me || [8, 4], things: [], d: o.d || {}, mend: 0, ...o.w,
    packs: Array.from({ length: np }, (_, i) => ({ i, y0: 0, y1: 9, order: i ? null : o.order || null, meet: 0, waves: i ? [] : o.waves || [], mem: foes.filter(f => (f[3]?.pk || 0) === i).map(([k, y, c, m]) => ({ k, y, c, ...m })) })) };
  const S = FT.begin(K, w, 5);
  if (!o.quiet) for (let i = 0; i < np; i++) if (!foes.some(f => (f[3]?.pk || 0) === i && f[3]?.sleep)) FT.wake(S, i, 'near');
  S.call = null;
  for (const e of S.foes) if (!e.prop) { const f = foes.find(f => f[1] === e.y && f[2] === e.c); e.hp = e.max = f?.[3]?.hp || 1200; if (o.still !== 0) e.mv = 0; }
  S.breath = 9; S.hand = (o.hand || []).map((id, i) => ({ id, u: 100 + i })); S.ev = [];
  return S;
}, ev = (S, t) => S.ev.filter(e => e.t === t), F = (S, k) => S.foes.find(e => e.k === k),
  at = (S, id, y, c) => { const i = S.hand.findIndex(k => k.id === id); return [i, FT.aims(S, i).find(a => a.y === y && a.c === c)]; },
  play = (S, id, y, c) => { const [i, a] = at(S, id, y, c), L = FT.look(S, i, a), N = FT.copy(S); FT.play(N, i, a); ok(FT.play(S, i, a), 'refused ' + id); for (const x of L) { const e = x.id === 'me' ? S.me : S.foes.find(e => e.id === x.id); if (x.foot != null && e) eq(x.foot, e.foot, `${id}: look() and the footing left`); } eq(flat(N), flat(S), id + ' on a copy'); return S; },
  ends = (S, m) => { const was = flat(S), A = FT.ahead(S), D = FT.stand(S, S.me.y, S.me.c), h = S.me.hp; eq(flat(S), was, m + ': a look ahead has changed something'); S.ev = []; FT.end(S); eq(h - Math.max(0, S.me.hp), A.me, m + ': the figure on End turn'); if (D) eq(D.me, A.me, m + ': stand()'); eq(flat(A.N), flat(S), m + ': the look ahead went another way'); return S; },
  pal = (S, y, c, o = {}) => { const p = { id: 'q' + S.pals.length, side: 'us', pal: 1, dead: 1, k: 'husk', n: 'x', y, c, s: 1, hp: 400, max: 400, g: 0, st: {}, f: [-1, 0], int: null, oaths: [], ...o }; S.pals.push(p); return p; },
  mute = S => { for (const e of S.foes) e.int = { k: 'shell', n: 1 }; return S; };
const flat = S => { const go = v => Array.isArray(v) ? v.map(go) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter(k => v[k] != null).map(k => [k, go(v[k])])) : v; return J(go({ ...S, K: 0, w: 0, ev: 0 })); };
const hatR = '......... ......... ......... ......... ......... ......... ......... ......... ....H.... .........';
const far = [['husk', 0, 0], ['husk', 0, 2], ['husk', 0, 6], ['husk', 0, 8]], one = m => FT.sore({ me: { max: m } }, 1);
const put = (S, k, n, u = S.me) => { FT.give(S, u, k, n); u.raw = null; }; // one that has been on you for a turn

// ---------- sores ----------
{ const a = board(far), b = board(far, { life: 500 }); eq([FT.sore(a, 2), FT.sore(b, 2)], [Math.round(2 * T.sore * 5000), Math.round(2 * T.sore * 500)], 'a share of your life'); }
// Burn: waits a turn, then bites every turn, does not grow; a square walked halves it, shallows put it out, being dragged does not
{ const S = mute(board(far)), h = S.me.hp; FT.give(S, S.me, 'burn', 80); ends(S, 'new Burn'); eq([h - S.me.hp, S.me.st.burn], [0, 80], 'it waits a turn'); mute(S); ends(S, 'Burn'); eq([h - S.me.hp, S.me.st.burn], [80, 80], 'then it bites and stays as it is'); FT.step(S, 7, 4); eq(S.me.st.burn, 40, 'a square'); FT.step(S, 6, 4); eq(S.me.st.burn, 20, 'and another'); FT.shift(S, S.me, 5, 4, 'drag'); eq(S.me.st.burn, 20, 'dragged is not walked'); S.me.st.burn = 1; FT.step(S, 4, 4); eq([S.me.st.burn, ev(S, 'ease').at(-1).n], [undefined, 0], 'out'); }
{ const T_ = FLAT.split(' ').map((q, y) => (y === 7 ? '....w....' : q)).join(' '); for (const how of ['walk', 'drag', 'blink']) { const S = mute(board(far, { T: T_ })); put(S, 'burn', 200); FT.shift(S, S.me, 7, 4, how); eq(S.me.st.burn, undefined, 'shallows put it out: ' + how); } }
{ const S = mute(board(far)); put(S, 'burn', 100); FT.give(S, S.me, 'chill', 1); eq(S.me.st.burn, undefined, 'Chill puts it out'); }
// Bleed: each square, and it closes if you stay; dragged by whoever has just cut you costs nothing yet
{ const S = mute(board(far)), h = S.me.hp; put(S, 'bleed', 50); eq(FT.stand(S, 7, 4).me, 50, 'stand() has it'); FT.step(S, 7, 4); FT.step(S, 6, 4); eq([h - S.me.hp, S.me.st.bleed], [100, 50], 'each square'); mute(S); ends(S, 'walked'); eq(S.me.st.bleed, 50, 'you moved: it stays'); mute(S); ends(S, 'stood'); eq(S.me.st.bleed, undefined, 'you stood still: it closes'); }
{ const S = mute(board(far)); put(S, 'bleed', 50); FT.step(S, 7, 4); FT.step(S, 8, 4); mute(S); ends(S, 'there and back'); eq(S.me.st.bleed, 50, 'there and back is not standing still'); }
{ const S = mute(board(far)), h = S.me.hp; FT.give(S, S.me, 'bleed', 50); FT.shift(S, S.me, 7, 4, 'drag'); eq(h, S.me.hp, 'a fresh cut does not bite on the way'); put(S, 'bleed', 30); FT.shift(S, S.me, 6, 4, 'drag'); ok(S.me.hp < h, 'an old one does'); }
// Poison: straight through Guard, falls by a quarter; each breath kept halves it first
{ const S = mute(board(far)), h = S.me.hp; put(S, 'poison', 80); S.breath = 0; S.me.g = 999; ends(S, 'Poison'); eq([h - S.me.hp, S.me.st.poison], [80, 60], 'whole, and a quarter less'); mute(S); S.breath = 2; const h1 = S.me.hp; ends(S, 'two breaths'); eq([h1 - S.me.hp, S.me.st.poison], [15, 12], 'two breaths halve it twice'); mute(S); S.breath = 9; ends(S, 'nine'); eq(S.me.st.poison, undefined, 'and enough of them end it'); }
// never above the cap; more of it does not make what was there wait
for (const k in SORE) { const S = board(far), top = Math.ceil(S.me.max * T.soreMax); for (let i = 0; i < 9; i++) FT.give(S, S.me, k, 200); eq(S.me.st[k], top, k + ' has a cap'); S.me.raw = null; FT.give(S, S.me, k, 200); eq(S.me.raw[k], 0, k + ' at its cap: nothing new'); }
{ const S = mute(board(far)), h = S.me.hp; put(S, 'burn', 60); FT.give(S, S.me, 'burn', 40); ends(S, 'old and new'); eq([h - S.me.hp, S.me.st.burn], [60, 100], 'the old one bites, the new one waits'); const top = Math.ceil(S.me.max * T.soreMax), h1 = S.me.hp; mute(S); S.me.st.burn = top - 10; FT.give(S, S.me, 'burn', 500); ends(S, 'up to the cap'); eq(h1 - S.me.hp, top - 10, 'being burned again is no relief'); }
// the flask takes all of them off, at full life as well
{ const S = board(far); S.fl = 2; eq([FT.thirst(S), FT.drink(S)], [false, false], 'nothing to mend'); for (const k in SORE) FT.give(S, S.me, k, 20); ok(FT.drink(S), 'full of life, but sore'); eq([S.me.st, S.fl], [{}, 1], 'all off'); }
// a blow your Guard stops whole leaves nothing, on you or yours; one point through and it does. FT.leaves and stand() say so
{ const hit = (g, u) => { const S = board(far), t = u ? pal(S, 7, 4) : S.me; t.g = g; FT.hit(S, S.foes[0], t, 30, { fx: { poison: 9 } }); return t.st.poison; }; eq([hit(30), hit(29), hit(30, 1), hit(29, 1)], [undefined, 9, undefined, 9], 'full block'); }
{ const S = board([['whaler', 0, 0], ['leech', 7, 4], ['husk', 0, 8], ['husk', 0, 6]]), e = F(S, 'leech'); S.foes[0].int = null; S.breath = 0; const L = FT.leaves(FT.ahead(S).N, FT.ahead(S).N.ev); eq(L, { poison: FT.sore(S, FOES.leech.blow.fx.poison) }, 'leaves()'); eq(FT.stand(S, 8, 4).sore, L, 'stand() says it too'); S.me.g = 9999; eq(FT.stand(S, 8, 4).sore, {}, 'not through Guard'); ok(e.int.fx.poison === L.poison, 'the figure on her'); }
{ const T_ = FLAT.split(' ').map((q, y) => (y === 7 ? '....o....' : q)).join(' '), S = mute(board(far, { T: T_ })); FT.light(S, [[7, 4]], 2); eq(FT.stand(S, 7, 4).sore, { burn: FT.sore(S, 2) }, 'and what the walk there leaves on you'); }
{ const S = board(far, { r: { gdraw: 1 } }); for (const k in SORE) put(S, k, 30); S.me.g = 50; FT.hit(S, S.foes[0], S.me, 20); eq(S.me.st, {}, 'Third Coat'); }
{ const S = mute(board(far, { r: { vclean: 1 } })); put(S, 'poison', 160); put(S, 'burn', 40); put(S, 'bleed', 40); S.breath = 0; FT.step(S, 7, 4); S.breath = 0; ends(S, 'Salt and Vinegar'); eq([S.me.st.poison, S.me.st.burn, S.me.st.bleed], [120, undefined, 40], 'the fire goes out once it has bitten'); }
{ const S = mute(board(far, { r: { stairs: 1 } })), h = S.me.hp; put(S, 'bleed', 40); put(S, 'burn', 40); FT.step(S, 7, 4); eq([S.me.hp, S.me.st.burn], [h, 20], 'the Back Stairs: walking neither bleeds nor keeps the fire'); }
// yours carry them too, never above a share of their own life; monsters' own words are as they were
{ const S = mute(board(far)), p = pal(S, 8, 0); FT.give(S, p, 'burn', 1e4); eq(p.st.burn, Math.ceil(p.max * T.soreMax), 'the cap of one of yours'); p.k = 'rod'; p.thing = 1; const e = S.foes[0]; FT.give(S, e, 'burn', 100, 1); ends(S, 'a monster burns'); eq([e.max - e.hp, e.st.burn, e.raw], [100, 125, undefined], 'at once, and it grows'); }
// Stoker: whoever is next to him when he goes off burns
{ const S = board([['stoker', 7, 4], ['husk', 7, 3], ['husk', 0, 0], ['husk', 0, 8]]); FT.lose(S, S.foes[0], 1e6, 'hit'); eq([S.me.st.burn, S.foes[1].st.burn], [FT.sore(S, FOES.stoker.popFx.burn), undefined], 'you burn, his friends do not'); const Q = board([['stoker', 7, 4], ...far]); Q.me.g = 999; FT.lose(Q, Q.foes[0], 1e6, 'hit'); eq(Q.me.st.burn, undefined, 'not through Guard'); }
// nothing of it is left when a company is beaten, not even that it was new
{ const S = mute(board([['husk', 0, 0]])); for (const k in SORE) FT.give(S, S.me, k, 30); S.foes[0].hp = 0; FT.end(S); eq([S.quiet, S.me.st, S.me.raw], [1, {}, null], 'quiet'); }

// ---------- footing ----------
const cap = (o = {}) => board([['husk', 7, 4, { cap: 1 }], ...far], o), boss = (o = {}) => board([['b_dredge', 5, 3], ['husk', 0, 0]], o);
eq([cap({ tier: T.foot.capTo - 1 }), cap({ tier: T.foot.capTo }), boss(), board([['r_widow', 7, 4], ...far])].map(S => S.foes.find(e => e.foot)?.foot), [T.foot.cap, T.foot.more, T.foot.boss, T.foot.rival], 'who has how much'); ok(![cap({ w: { early: 1 } }), boss({ w: { early: 1 } })].some(S => S.foes.some(e => e.foot)), 'nobody on the first six maps'); ok(!board(far).foes.some(e => e.foot), 'nobody else');
// the cap: over a turn, theirs counted in; Burn and shoves too; not drowning; gone when he is down; and then he falls to anything
for (const [mk, sh] of [[cap, T.footCap], [boss, T.footBoss]]) { const S = mute(mk()), e = S.foes[0], c = Math.ceil(e.max * sh); eq(FT.footCap(e), c, 'footCap()'); FT.hit(S, S.me, e, 1e5); eq([e.max - e.hp, ev(S, 'firm').length, ev(S, 'hit')[0].d], [c, 1, c], 'one blow, and the figure over him'); FT.hit(S, S.me, e, 1e5); eq(e.max - e.hp, c, 'no more this turn'); put(S, 'burn', 900, e); FT.end(S); eq(e.max - e.hp, c, 'nor from Burn when it ends'); FT.hit(S, S.me, e, 1e5); eq(e.max - e.hp, 2 * c, 'a new turn'); e.foot = 0; FT.hit(S, S.me, e, 1e5); ok(e.hp <= 0, 'without it nothing holds'); }
{ const T_ = FLAT.split(' ').map((q, y) => (y === 6 ? '....~....' : q)).join(' '), S = cap({ T: T_ }), e = S.foes[0]; FT.push(S, e, [-1, 0], 1, 1); ok(e.hp <= 0 && ev(S, 'drown').length, 'he drowns all the same'); const Q = cap({ T: T_ }), b = Q.foes[0]; b.r = 1; Q.K.s.strike = 1e4; FT.push(Q, b, [-1, 0], 1, 1); eq(b.max - b.hp, Math.ceil(b.max * T.footCap), 'water that only hurts him is held like a blow'); const M = board(far, { T: T_ }), h = M.foes[0]; h.y = 7; h.c = 4; h.hp = h.max = 5e4; FT.push(M, h, [-1, 0], 1, 1); eq(h.hp, 0, 'however much life he has'); }
// the seven ways
const ways = (S, e = S.foes[0]) => (e.ways || []).join();
{ const S = cap(), e = S.foes[0]; e.f = [-1, 0]; FT.hit(S, S.me, e, 5, { card: 1, from: [8, 4] }); eq(ways(S), 'back', 'from behind'); FT.hit(S, S.me, e, 5, { card: 1, from: [8, 4] }); eq([ways(S), e.foot], ['back', T.foot.more - 1], 'the same again is nothing new'); }
{ const S = cap(), e = S.foes[0]; S.mine = 1; FT.push(S, e, [-1, 0], 1, 1); eq(ways(S), 'move', 'shoved'); const Q = cap({ me: [9, 4] }); Q.foes[0].y = 5; Q.mine = 1; FT.drag(Q, Q.foes[0], Q.me, 1, 1); eq(ways(Q), 'move', 'dragged'); const M = cap({ still: 0 }); M.foes[0].y = 2; ends(M, 'he walks'); eq(ways(M), '', 'his own feet do not count'); }
for (const k of ['burn', 'poison', 'bleed', 'chill', 'shock', 'exposed', 'weak']) { const S = cap(); FT.give(S, S.foes[0], k, 1, 1); eq(ways(S), 'word', k); } { const S = cap(); FT.give(S, S.foes[0], 'might', 3, 1); FT.give(S, S.foes[0], 'weak', 1); eq(ways(S), '', 'Might, or a word of theirs, is nothing'); }
{ const S = cap(); S.nc = 2; FT.hit(S, S.me, S.foes[0], 5, { card: 1 }); eq(ways(S), '', 'the second card'); S.nc = 3; FT.hit(S, S.me, S.foes[0], 5, {}); eq(ways(S), '', 'no card'); FT.hit(S, S.me, S.foes[0], 5, { card: 1 }); eq(ways(S), 'third', 'the third'); }
{ const S = cap(); FT.hit(S, pal(S, 6, 4), S.foes[0], 5, { card: 1 }); eq(ways(S), 'hand', 'by one of yours'); }
{ const S = cap(); S.me.g = 100; FT.hit(S, S.foes[0], S.me, 100); eq(ways(S), 'block', 'stopped whole'); const Q = cap(); Q.me.g = 99; FT.hit(Q, Q.foes[0], Q.me, 100); eq(ways(Q), '', 'not whole'); }
{ const S = cap(); FT.hit(S, S.foes[1], S.foes[0], 5); eq(ways(S), 'ground', 'by one of his own'); const Q = cap(); Q.foes[0].y = 0; Q.foes[0].c = 4; FT.push(Q, Q.foes[0], [-1, 0], 1, 1); eq(ways(Q), 'ground', 'into the edge'); const T_ = FLAT.split(' ').map((q, y) => (y === 6 ? '....K....' : q)).join(' '), M = cap({ T: T_ }); FT.hit(M, M.me, M.foes.find(e => e.prop), 1); eq(ways(M, M.foes.find(e => e.cap)), 'ground', 'a keg'); const B = board([['husk', 7, 4, { cap: 1 }], ['stoker', 6, 4], ...far]); FT.lose(B, B.foes[1], 1e6, 'hit'); eq(ways(B), 'ground', 'a Stoker'); }
// a boss only has to turn
for (const f of [S => FT.push(S, S.foes[0], [-1, 0], 1, 1), S => FT.drag(S, S.foes[0], S.me, 1, 1)]) { const S = boss({ me: [7, 2] }), e = S.foes[0]; e.f = [0, 1]; S.mine = 1; f(S); ok(ev(S, 'turnto').length ? ways(S).includes('move') : !ways(S).includes('move'), 'a boss: ' + ways(S)); }
{ const S = boss({ me: [7, 3], cls: 'stalker', hand: ['lampout'] }), e = S.foes[0]; e.f = [1, 0]; play(S, 'lampout', 7, 3); eq([e.f, ways(S)], [[-1, 0], 'move'], 'Lamp Out turns a boss'); }
// Burn the Boats as a third card
{ const S = cap({ cls: 'pyre', hand: ['boats'] }), e = S.foes[0]; e.st.burn = 5; S.nc = 2; play(S, 'boats', 8, 4); ok((e.ways || []).includes('third'), 'Burn the Boats as a third card'); }
// asleep he has none to lose: the first blow is from behind for nothing
{ const S = board([['husk', 5, 4, { cap: 1 }], ['husk', 0, 0], ['husk', 0, 8]], { quiet: 1 }), e = S.foes[0]; e.slp = 1; FT.hit(S, S.me, e, 5, { card: 1, from: [8, 4] }); eq([e.slp, ways(S, e), e.foot], [0, '', T.foot.more], 'struck asleep'); }
// at none he goes down: a turn missed, Exposed, no cap, and the red squares say so
const down = S => { const e = S.foes[0]; FT.give(S, e, 'weak', 1, 1); if (e.boss) { S.nc = 3; FT.hit(S, S.me, e, 1, { card: 1 }); S.nc = 0; } FT.hit(S, S.foes[1], e, 1); FT.hit(S, pal(S, 0, 4), e, 1); return e; };
{ const S = cap(), e = down(S); S.pals = []; eq([e.foot, e.trip, e.st.exposed, ev(S, 'trip').length, FT.footCap(e)], [0, 1, 2, 1, Infinity], 'he goes down'); e.int = { k: 'jab', d: 100, n: 1, go: 1 }; e.f = [1, 0]; const A = FT.ahead(S); eq([A.me, FT.threat(S)[FT.key(S, 8, 4)].strike, FT.reach(S, e).now], [0, [], 0], 'he strikes nobody'); ends(S, 'down'); eq([e.trip, ev(S, 'over_').length, S.me.hp], [0, 1, S.me.max], 'he gets up'); ends(S, 'up again'); eq([S.me.hp < S.me.max, e.foot], [true, 0], 'and strikes; a captain stays without'); }
{ const S = cap(), e = S.foes[0]; e.int = { k: 'slam', d: 100, n: 1, at: [8, 4] }; const k = FT.key(S, 8, 4); ok(FT.danger(S)[k].d > 0, 'red'); down(S); S.pals = []; eq([FT.danger(S)[k].d, FT.danger(S)[k].soon > 0, FT.threat(S)[k].slam, FT.threat(S)[k].soon], [0, true, [], [e.id]], 'red, but not yet'); ends(S, 'a slam put off'); ok(FT.danger(S)[k].d > 0, 'the turn after'); }
// in their turn: Exposed lasts into yours, and the one who has struck misses his next
{ const S = board([['husk', 7, 4, { cap: 1 }], ...far], { tier: T.foot.capTo - 1 }), e = S.foes[0]; FT.give(S, e, 'weak', 1, 1); S.me.g = 1e4; ends(S, 'blocked'); eq([e.foot, e.trip, e.st.exposed], [0, 1, 2], 'he goes down on your Guard'); S.me.g = 0; ends(S, 'the turn after'); eq(S.me.hp, S.me.max, 'he misses it'); }
// a boss finds his feet again, a captain does not
{ const S = mute(boss({ me: [9, 8] })), e = down(S); S.pals = []; const L = []; for (let i = 0; i <= T.footBack; i++) { mute(S); ends(S, 'a boss is up'); L.push(e.foot); } eq(L, [...Array(T.footBack).fill(0), T.foot.boss + 1], 'a boss gets up, and wants one way more'); eq([e.ways, ev(S, 'foot').at(-1).up, FT.footCap(e)], [[], 1, Math.ceil(e.max * T.footBoss)], 'with nothing on him'); }
// never locked down for ever, and never out of reach of who fights alone: every way he can use, each turn
{ const S = boss({ me: [9, 8] }), e = S.foes[0]; S.nodin = 1; let up = 0, most = 0; for (let i = 0; i < 24; i++) { S.mine = 1; S.nc = 3; e.f = [1, 0]; FT.give(S, e, 'weak', 1, 1); FT.push(S, e, [0, 1], 1, 1); FT.hit(S, S.foes[1], e, 1); FT.hit(S, S.me, e, 1, { card: 1 }); e.f = [1, 0]; FT.hit(S, S.me, e, 1, { from: [e.y - 2, e.c] }); S.me.g = 1e6; FT.hit(S, e, S.me, 1); S.me.g = 0; S.mine = 0; ok(!(e.foot > 0), 'alone he can be put down each time: ' + e.foot + ' ' + e.ways); e.held = 0; e.hp = e.max; up += !e.trip; S.breath = 0; ends(S, 'over and over'); most = Math.max(most, e.foot); S.me.hp = S.me.max; } ok(up >= 8, 'he acts in ' + up + ' of 24 turns'); eq(most, Object.keys(FOOT).length - 1, 'six ways at most'); }
// who is made out of somebody: a second life has none, two halves have each their own share
{ const S = board([['husk', 5, 4, { cap: 1 }], ['bearer', 1, 4], ...far]), e = S.foes[0]; FT.hit(S, S.me, e, 1e5); e.foot = 1; e.hp = 1; e.lost = 0; FT.hit(S, S.me, e, 1e5); const u = S.foes.find(q => q.up); ok(u, 'he gets up'); eq([u.foot, u.lost, u.trip, u.cap], [0, 0, 0, 0], 'a second life'); FT.hit(S, S.me, u, 1e5); ok(u.hp <= 0, 'and falls to one blow'); }
{ const S = board([['r_twins', 7, 4], ...far]), e = S.foes[0]; FT.hit(S, S.me, e, 1e5); const [a, b] = S.foes.filter(q => q.k === 'r_twins'); ok(b, 'two of them'); for (const q of [a, b]) eq(FT.lose(S, q, 1, 'spark'), 1, 'each can be hurt'); FT.give(S, a, 'weak', 1, 1); eq([a.foot, b.foot], [T.foot.rival - 1, T.foot.rival], 'each has his own footing'); }
{ const S = cap(), N = FT.copy(S); FT.give(N, N.foes[0], 'weak', 1, 1); FT.give(N, N.me, 'burn', 9); eq([ways(S), S.foes[0].foot, S.me.raw], ['', T.foot.more, undefined], 'a copy shares nothing'); FT.give(S, S.foes[0], 'weak', 1, 1); const M = FT.copy(S); FT.hit(M, M.foes[1], M.foes[0], 1); eq(ways(S), 'word', 'nor later'); }
// the runner who is down stays where he is
{ const S = board([['r_boy', 5, 4], ...far], { w: { aim: { k: 'run', y: 0, c: 4 } } }), e = S.foes[0]; e.run = 1; e.mv = 1; const k = AIMS.way(S).n; e.trip = 1; eq(AIMS.way(S).n, k + 1, 'a turn later'); }

// ---------- the Din ----------
{ const S = tier => board(far, { tier }); eq([S(DN.tier - 1), S(DN.tier), board(far, { tier: 1, d: { early: 1 } }), board(far, { w: { early: 1 } })].map(FT.loud), [false, true, true, false], 'where it is heard'); eq([FT.dinFull(S(9)), FT.dinFull(board(far, { d: { early: 1 } }))], [DN.full, DN.soon], 'when it is full'); eq([S(9).din, S(9).rise], [0, null], 'it begins at nothing'); }
{ const S = board(far, { tier: DN.tier - 1 }); S.mine = 1; FT.lose(S, S.foes[0], 1e6, 'hit'); eq(S.din, 0, 'too low a tier'); }
// up: whoever dies, and whenever; each card after the third
{ const S = board(far); S.mine = 1; FT.lose(S, S.foes[0], 1e6, 'hit'); S.mine = 0; FT.lose(S, S.foes[1], 1e6, 'burn'); eq([S.din, ev(S, 'din').map(e => e.why)], [2 * DN.kill, ['kill', 'kill']], 'each who dies, whoever did it'); }
{ const S = board([['husk', 7, 4], ...far], { hand: ['cut', 'cut', 'cut', 'cut', 'cut'].map(k => (CARDS[k] ? k : GEAR.STARTDECK.reaver[0])) }), id = S.hand[0].id, L = []; for (let i = 0; i < 5; i++) { S.breath = 9; const j = S.hand.findIndex(k => k.id === id), a = FT.aims(S, j)[0]; if (!a) break; FT.play(S, j, a); L.push(S.din); } eq(L, L.map((_, i) => Math.max(0, i + 1 - DN.from) * DN.card), 'cards after the third'); ok(L.length === 5, 'five cards'); }
// down: breath kept, one bell at most however much (hush), a turn without moving; never under nothing, never above full
{ const S = mute(board(far)); S.din = 5; S.breath = 2; ends(S, 'two breaths and still'); eq(S.din, Math.max(0, 5 - Math.min(DN.hush, 2 * DN.breath) - DN.held), 'one bell for breath, however much, and one for the square'); mute(S); S.din = 3; S.breath = 1; FT.step(S, 7, 4); S.breath = 1; ends(S, 'moved'); eq(S.din, 3 - DN.breath, 'only the breath'); mute(S); S.din = 1; S.breath = 9; ends(S, 'nine'); eq(S.din, 0, 'not under nothing'); S.din = FT.dinFull(S); S.mine = 1; FT.lose(S, S.foes[0], 1e6, 'hit'); eq(S.din, FT.dinFull(S), 'not above full'); }
// late: by itself, but not on an open shore
for (const open of [0, 1]) { const S = mute(board(far, { w: open ? { open: 1, cols: 9 } : {} })); S.turn = DN.late; S.breath = 0; FT.step(S, 7, 4); S.breath = 0; ends(S, 'late'); eq(S.din, open ? 0 : DN.lateBy, 'late, open ' + open); }
// full when your turn begins: it is announced where you stand, breaks when that turn ends, on you if you stay, on others if you do not, through Guard; then it is quiet
const loud = (foes = far, o = {}) => { const S = mute(board(foes, o)); S.din = FT.dinFull(S); S.breath = 0; S.moved = 1; ends(S, 'full'); mute(S); S.breath = 0; S.me.g = 0; return S; };
{ const S = loud(); eq([S.rise, ev(S, 'rising').length, S.me.hp, S.din], [{ y: 8, c: 4 }, 1, S.me.max, FT.dinFull(S)], 'announced'); const L = FT.riseCells(S); ok(L.length && L.every(p => Math.abs(p[0] - 8) + Math.abs(p[1] - 4) <= DN.cut && FT.on(S, ...p)), 'its squares'); const D = FT.danger(S); eq([D[FT.key(S, 8, 4)].d, D[FT.key(S, 8, 4)].by], [FT.riseD(S), ['din']], 'they are red'); S.mine = 1; FT.lose(S, S.foes[3], 1e6, 'hit'); eq(S.din, FT.dinFull(S), 'nothing is heard while it is on its way'); S.me.g = 9999; const h = S.me.hp; ends(S, 'you stayed'); eq([h - S.me.hp, S.rise, S.din, ev(S, 'risen').length], [Math.round(S.me.max * DN.me), null, 0, 1], 'straight through Guard, and quiet'); ends(mute(S), 'after it'); eq([S.rise, S.din], [null, 0], 'once'); }
{ const S = loud([['husk', 7, 4], ['husk', 6, 4, { cap: 1 }], ...far.slice(1)]), [a, b] = S.foes, p = pal(S, 8, 3); p.k = 'rod'; p.thing = 1; const q = pal(S, 9, 4, { dead: 0, k: 'husk' }); S.me.y = 3; eq(FT.stand(S, 3, 4).me, 0, 'you are gone'); const was = q.hp; FT.DEAD.husk.mv = 0; ends(S, 'on others'); FT.DEAD.husk.mv = 2; eq([a.max - a.hp, b.max - b.hp, b.ways, p.hp, was - q.hp, S.kills], [a.max, Math.min(Math.round(b.max * DN.lead), Math.ceil(b.max * T.footCap)), ['ground'], 0, q.max * DN.me, 1], 'whole, as much of a captain as he lets, the rod breaks'); eq(b.held || 0, Math.max(0, Math.round(b.max * DN.lead) - Math.ceil(b.max * T.footCap)), 'and the rest of it is held'); }
{ const T_ = FLAT.split(' ').map((q, y) => (y === 7 ? '....K....' : q)).join(' '), S = loud(far, { T: T_ }); S.me.y = 3; ends(S, 'a keg'); eq([ev(S, 'boom').length, S.foes.find(e => e.prop).hp], [0, 0], 'a keg only sinks'); }
// it kills: the last of them, a boss, you, and not with Not Today
{ const S = loud([['husk', 7, 4], ['husk', 0, 0]]); S.foes[1].hp = 0; S.foes[0].hp = 9; S.me.y = 2; ends(S, 'the last one'); eq([S.quiet, S.over, S.rise, S.din], [1, null, null, 0], 'the fight is over'); }
{ const S = loud([['b_dredge', 6, 4], ['husk', 0, 0]]), e = S.foes[0]; e.foot = 0; e.hp = 9; S.me.y = 2; S.me.c = 8; ends(S, 'a boss'); eq(S.over, 'won', 'won'); }
{ const S = loud(); S.me.hp = 9; ends(S, 'you'); eq([S.over, S.by], ['lost', 'The Listener'], 'you fall'); const Q = loud(far, { r: { vone: 1 } }); Q.me.hp = 9; ends(Q, 'Not Today'); eq([Q.over, Q.me.hp], [null, 1], 'Not Today'); }
{ const S = loud([['husk', 7, 4, { carry: { k: 'salt', n: 5 } }], ...far]); S.foes[0].hp = 9; S.me.y = 2; ends(S, 'loot'); eq(S.got, [{ k: 'salt', n: 5 }], 'what he carried is not lost'); }
for (const c of [2, 5]) { const S = loud([['b_dredge', 7, c], ['husk', 0, 0]]), e = S.foes[0]; e.foot = 0; e.hp = S.me.hp = 9; ends(S, 'both'); eq(S.over, 'won', 'you and a boss at once, on whichever side of you: he goes first'); }
// ---------- the Listener in the middle of your turn ----------
const strike = GEAR.STARTDECK.reaver[0], noisy = (foes, o = {}) => { const S = mute(board(foes, { hand: [strike, strike, strike, strike, strike], ...o })); S.din = FT.dinFull(S) - DN.kill; for (const e of S.foes) if (!e.prop) e.slp = 0; return S; }, hit1 = (S, i = 0) => { const a = FT.aims(S, i)[0]; return FT.play(S, i, a); };
{ const S = noisy([['husk', 7, 4, { hp: 1 }], ...far]); hit1(S); eq([S.rise, ev(S, 'rising').length, S.shut], [{ y: 8, c: 4 }, 1, 1], 'a first card that kills opens it, though the free square was not walked'); }
{ const S = noisy([['husk', 7, 4], ...far]); S.nc = DN.from; hit1(S); eq(S.rise, { y: 8, c: 4 }, 'and so does one card too many'); }
{ const S = noisy([['husk', 7, 4, { hp: 1 }], ['husk', 7, 3, { hp: 1 }], ['husk', 7, 5, { hp: 1 }], ...far], { hand: ['sweep'] }); play(S, 'sweep', 7, 4); eq([S.kills, ev(S, 'rising').length, S.din], [3, 1, FT.dinFull(S)], 'three at a blow open it once'); }
{ const S = noisy([['husk', 7, 4, { hp: 1 }]]); hit1(S); eq([S.quiet, S.rise, ev(S, 'rising').length, S.din], [1, null, 0, FT.dinFull(S) - Math.ceil(FT.dinFull(S) * DN.rest)], 'the last of them: nothing opens'); }
{ const S = noisy([['b_dredge', 6, 4], ['husk', 0, 0]]), e = S.foes[0]; e.foot = 0; e.hp = 1; hit1(S); eq([S.over, S.rise, ev(S, 'rising').length], ['won', null, 0], 'nor when the boss falls'); }
{ const S = noisy([['husk', 7, 4, { hp: 1 }], ['husk', 7, 3, { pk: 1, slp: 1, sleep: 1 }], ['husk', 0, 0]]); S.foes.find(e => e.pk === 1).slp = 1; hit1(S); ok(S.rise && !S.quiet, 'two companies'); }
{ const S = noisy([['husk', 7, 4], ...far]), e = S.foes[0]; e.st.burn = 5000; S.breath = 0; FT.step(S, 9, 4); S.breath = 0; ends(S, 'a death in their turn'); eq([S.rise, ev(S, 'rising').length, S.me.hp], [{ y: S.me.y, c: S.me.c }, 1, S.me.max], 'it opens when your turn begins, and you have that turn'); }
{ const S = noisy([['husk', 0, 0]], { T: hatR, waves: [{ t: 1, ks: ['husk'] }] }); S.din = 0; S.nodin = 0; S.breath = 0; S.waves[0].L[0].held = T.lid - 1; FT.step(S, 7, 4); const p = pal(S, 8, 4); p.hp = p.max = 999; FT.DEAD.husk.mv = 0; S.breath = 0; ends(S, 'the lid'); FT.DEAD.husk.mv = 2; eq(S.din, DN.kill, 'whoever drowns under a lid is heard as well'); }
{ const h = GEAR.fresh('reaver'), R = new Run(h, { tier: 9, boss: 'b_dredge', packs: 1, seed: 5 }); let g = 0; while (R.S.quiet && g++ < 40) walkOn(R.S); const S = R.S; S.din = FT.dinFull(S); S.rise = null; const L = Object.values(FT.steps(S)).filter(p => p.n === 1); R.step(L[0].y, L[0].c); ok(R.S.rise, 'it opens after a step as well'); if (R.canUndo) { R.undo(); eq(R.S.rise, null, 'Undo closes it'); } }
// swallowed whole: his purse, his order, what he carried; nobody gets up again; the one who runs is a leader
{ const S = loud([['husk', 7, 4, { hp: 50 }], ['bearer', 0, 4], ...far]); S.me.y = 2; S.me.c = 0; ends(S, 'a Pallbearer looks on'); eq([S.kills, S.foes.filter(e => e.up).length, ev(S, 'die').map(e => e.why)], [1, 0, ['din']], 'gone is gone'); }
{ const S = loud([['husk', 7, 4, { cap: 1, purse: 10 }], ['husk', 0, 0], ['husk', 0, 8]], { order: 'ranks' }), e = S.foes[0]; e.foot = 0; e.hp = 5; S.me.y = 2; ends(S, 'a captain'); eq([S.got, S.cmds, ev(S, 'broke').length], [[{ k: 'salt', n: 20, purse: 2 }], [], 1], 'his purse, and his order ends'); }
{ const S = loud([['r_boy', 7, 4], ...far]), e = S.foes[0]; e.foot = 0; S.me.y = 2; ends(S, 'a rival'); eq(e.max - e.hp, Math.round(e.max * DN.lead), 'who leads is not swallowed whole'); }

// ---------- what footing holds back lands when he goes down ----------
for (const [cls, id, w, mul] of [['pyre', 'boats', 'burn', 2], ['stalker', 'callin', 'poison', 3]]) for (const who of ['b_dredge', 'husk']) {
  const S = who === 'husk' ? cap({ cls, hand: [id] }) : board([['b_dredge', 6, 3], ...far], { cls, hand: [id] }), e = S.foes[0], n0 = who === 'husk' ? 500 : Math.round(e.max / mul), due = FT.bite(e, n0 * mul), c = FT.footCap(e);
  e.st[w] = n0; const [i] = at(S, id, 0, 0); const a = FT.aims(S, i).find(a => a.self || a.id === e.id); FT.play(S, i, a); eq([e.max - e.hp, e.held], [c, due - c], `${id} on ${who}: a part now, the rest held`);
  ends(mute(S), 'held over a turn'); eq(e.held, due - c, 'kept'); S.nc = 3; e.ways = []; e.foot = 1; FT.hit(S, S.foes[1], e, 0); eq([Math.max(0, e.hp), e.held || 0, ev(S, 'tick').filter(x => x.k === 'held').map(x => x.d)], [Math.max(0, e.max - due), 0, [due - c]], `${id} on ${who}: all of it in the end`); }
{ const S = mute(board([['b_dredge', 5, 3], ...far], { cls: 'pyre', r: { fuse: 1 } })), e = S.foes[0], half = Math.ceil(e.max * T.bite), c = FT.footCap(e); S.me.y = 9; S.me.c = 8; e.st.burn = e.max; ends(S, 'Slow Fuse'); eq([e.max - e.hp, e.held], [c, half - c], 'Slow Fuse: a part now'); e.foot = 1; const h = e.hp; FT.give(S, e, 'weak', 1, 1); eq([e.max - e.hp, e.held, h - e.hp], [half, 0, half - c], 'and the rest when he goes down'); }
// it kills: yours is the kill, by whichever way he fell, in your turn and in theirs, and what was held for the two of them is held once
{ const S = cap(), e = S.foes[0]; S.mine = 1; e.carry = { k: 'salt', n: 3 }; e.foot = 1; FT.hit(S, S.me, e, 1e5); ok(e.hp > 0, 'he stands'); FT.give(S, e, 'weak', 1, 1); eq([e.hp, S.kills, S.din, S.got.length], [0, 1, DN.kill, 1], 'he goes down and that is the end of him'); }
{ const S = board([['husk', 7, 4, { cap: 1 }], ...far]), e = S.foes[0]; e.foot = 1; FT.hit(S, S.me, e, 1e5); S.me.g = 1e5; ends(S, 'he dies on your Guard'); eq([e.hp, S.kills], [0, 1], 'in the middle of his own blow'); }
{ const S = boss(), e = S.foes[0]; e.foot = 1; e.hp = 1; e.lost = FT.footCap(e); FT.hit(S, S.me, e, 1e5); eq([e.hp, S.over], [1, null], 'a boss at 1 life who has had his share'); FT.give(S, e, 'weak', 1, 1); eq([e.hp, S.over], [0, 'won'], 'falls when he goes down'); }
{ const S = boss(), e = S.foes[0]; e.foot = 1; FT.hit(S, S.me, e, 1e5); e.f = [1, 0]; S.mine = 1; FT.push(S, e, [0, 1], 1, 1); eq([e.hp, S.over, ev(S, 'bump').length], [0, 'won', 0], 'turned, and gone before the shove lands'); }
{ const S = board([['r_twins', 7, 4], ...far]), e = S.foes[0]; FT.hit(S, S.me, e, 900); const [a, b] = S.foes.filter(q => q.k === 'r_twins'); eq((a.held || 0) + (b.held || 0), 500, 'the Misses Tarn: held once, half with each'); }
{ const S = cap(), N = FT.copy(S); FT.hit(N, N.me, N.foes[0], 1e5); eq(S.foes[0].held, undefined, 'a copy holds its own'); }
// ---------- each mark adds a share of your life to every blow ----------
{ const S = board([['husk', 7, 4], ['husk', 9, 4], ...far]), e = S.foes[0], sh = n => Math.round(DN.blow * n * S.me.max), v = (d = 100, q = S.me) => FT.amount(S, e, q, d)[0], b = v(); S.din = 3; eq([v() - b, v(0), v(100, pal(S, 5, 5))], [sh(3), 0, 100], 'yours only, and nothing stays nothing'); S.din = 1; S.me.g = v(); FT.hit(S, e, S.me, 100, { fx: { poison: 9 } }); eq([S.me.hp, S.me.st, S.me.g], [S.me.max, {}, 0], 'Guard stops it like the rest of the blow'); S.din = 2; mute(S); e.int = { k: 'slam', n: 1, d: 100, at: [8, 4] }; S.breath = 0; S.moved = 1; const D = FT.danger(S)[FT.key(S, 8, 4)].d, h = S.me.hp; ends(S, 'loud'); eq(h - S.me.hp, D, 'the red square says so'); }
// a fight ends while it is on its way: it does not come, and half of it goes
{ const S = loud([['husk', 7, 4]]), f = S.din; S.mine = 1; FT.lose(S, S.foes[0], 1e6, 'hit'); S.mine = 0; FT.end(S); eq([S.quiet, S.rise, S.din, S.me.hp], [1, null, f - Math.ceil(f * DN.rest), S.me.max], 'a company beaten'); }
{ const S = board([['husk', 2, 4], ['husk', 0, 0, { pk: 1, sleep: 1, slp: 1 }]]); S.din = 5; S.foes[0].hp = 0; S.clear = 1; FT.step(S, 9, 4); const k = S.din; ok(S.quiet, 'quiet'); eq(k, 5 - Math.ceil(5 * DN.rest), 'half goes'); FT.wake(S, 1, 'near'); eq([S.turn, S.din, S.rise], [1, k, null], 'the rest is carried into the next'); }
{ const S = board(far, { quiet: 1, T: FLAT.split(' ').map((q, y) => (y === 7 ? '....K....' : q)).join(' ') }); for (const e of S.foes) if (!e.prop) e.slp = 1; S.nc = DN.from + 2; FT.hit(S, S.me, S.foes.find(e => e.prop), 1); eq([S.quiet, S.din], [1, 0], 'nobody awake, nobody hears'); }
{ const S = board(far); S.din = 6; S.rise = { y: 1, c: 1 }; FT.give(S, S.me, 'burn', 5); FT.enter(S, S.w); eq([S.din, S.rise, S.me.raw], [0, null, null], 'another floor'); }
{ const S = board(far); S.rise = { y: 8, c: 4 }; S.din = 8; const N = FT.copy(S); FT.end(N); eq([S.rise, S.din, S.me.hp], [{ y: 8, c: 4 }, 8, S.me.max], 'a copy does not take it away'); }

// ---------- the last of them ----------
{ const S = board([['husk', 7, 4], ...far]), e = S.foes[0], v = () => FT.amount(S, e, S.me, 100)[0]; eq([FT.cornered(S), v()], [false, 100], 'five'); while (FT.awake(S).length > T.close) FT.lose(S, FT.awake(S).at(-1), 1e6, 'burn'); S.din = 0; eq([FT.cornered(S), v(), FT.danger(S) && 1], [true, 100 * T.corner, 1], 'the last three'); S.waves = [{ t: 9, ks: ['husk'] }]; eq(v(), 100, 'not while somebody is on his way'); S.waves = []; S.w.tier = 2; eq(v(), 100, 'not on the first tiers'); S.w.tier = 9; eq(FT.amount(S, e, FT.awake(S)[1], 100)[0], 100, 'nor among themselves'); }
{ const S = boss(); eq(FT.cornered(S), false, 'not with a boss'); }
{ const S = board([['husk', 0, 0], ['husk', 0, 2], ['husk', 0, 4], ['husk', 0, 6], ['husk', 0, 8]], { still: 0 }), e = S.foes[0]; e.mv = 1; const p = FT.pace(S, e), L = [1, 2, 3, 4].map(d => ((e.dry = d), FT.pace(S, e) - p)); eq(L, L.map((_, i) => Math.min(T.chase, i + 1)), 'whoever reached nobody walks further'); e.mv = 0; eq(FT.pace(S, e), 0, 'not who cannot walk'); e.mv = 1; e.dry = 0; ends(S, 'nobody reached'); eq(e.dry, 1, 'counted'); }
{ const S = boss({ tier: 9 }), Q = boss({ tier: 4 }), d = S => { S.foes[0].turn = 0; FT.next(S, S.foes[0]); return S.foes[0].int.d; }; const b = BOSS.b_dredge.loop[0].d; if (b) eq([d(S), d(Q)], [Math.round(b * T.bossBx), Math.round(b)], 'the blows of a boss'); const e = S.foes[0], i = BOSS.b_dredge.loop.findIndex(b => b.n > 1); if (i >= 0) { e.turn = i; FT.next(S, e); const n0 = e.int.n; e.hp = e.max / 2; e.turn = i; FT.next(S, e); eq(e.int.n, n0 - 1, 'under half he waits a turn less'); } }

// ---------- a fight written down before 13.0 ----------
{ const h = GEAR.fresh('reaver'), R = new Run(h, { tier: 9, boss: 'b_dredge', packs: 1, seed: 5 }); let g = 0; while (R.S.quiet && g++ < 40) walkOn(R.S); const q = R.snap(), o = JSON.parse(J(q)); delete o.S.din; delete o.S.rise; for (const e of o.S.foes) delete e.foot; o.S.me.st = { burn: 9999 }; const S = new Run(h, R.map, o).S, N = new Run(h, R.map, JSON.parse(J(q))).S; eq([S.din, S.rise, S.me.st.burn], [0, null, Math.ceil(S.me.max * T.soreMax)], 'an old fight'); eq(S.foes.map(e => e.foot), N.foes.map(e => e.foot), 'whoever leads has his footing'); N.din = 3; N.rise = { y: 1, c: 1 }; N.me.st.burn = 7; const Q = new Run(h, R.map, JSON.parse(J({ ...q, S: { ...q.S, din: 3, rise: { y: 1, c: 1 } } }))).S; eq([Q.din, Q.rise], [3, { y: 1, c: 1 }], 'one of 13.0 stays as it is'); FT.end(S); ok(Number.isFinite(S.me.hp), 'and goes on'); }

// ---------- maps played at random, all fifteen builds ----------
const PL = Object.keys(C.PLANS), seen = { fights: 0, turns: 0, won: 0, lost: 0 }, got = {}, EV = ['foot', 'trip', 'firm', 'over_', 'ease', 'din', 'rising', 'risen'], BK = Object.keys(BOSS), H = {}, T0 = Date.now();
const nums = (v, p, nm) => { if (typeof v === 'number') { if (!Number.isFinite(v)) ok(0, `${nm} ${p} is ${v}`); } else if (v && typeof v === 'object') for (const k in v) nums(v[k], p + '.' + k, nm); };
const order = (S, nm) => {
  n++;
  const { K, w, ev: _, ...o } = S; nums(o, 'S', nm);
  const D = S.din || 0; if (!(D >= 0 && D <= FT.dinFull(S)) || (D && !FT.loud(S))) ok(0, `${nm} the Din is ${D}`);
  if (S.rise && (S.quiet || !FT.on(S, S.rise.y, S.rise.c))) ok(0, `${nm} the Listener where nobody is`);
  for (const u of [S.me, ...S.pals, ...S.foes]) {
    if (u.hp < 0 || u.hp > u.max || !Number.isInteger(u.hp)) ok(0, `${nm} ${u.id} ${u.k} has ${u.hp} of ${u.max}`);
    for (const k in u.st) if (!(u.st[k] > 0)) ok(0, `${nm} ${u.id} ${k} ${u.st[k]}`);
    if (u.side === 'us') { for (const k in SORE) if ((u.st[k] || 0) > Math.max(1, Math.ceil(u.max * T.soreMax))) ok(0, `${nm} ${u.id} ${k} above its cap: ${u.st[k]} of ${u.max}`); }
    else if (u.foot != null) { if ((u.held || 0) < 0 || (u.held && !u.foot && u.hp > 0)) ok(0, `${nm} ${u.k} ${u.held} held and no footing`); if (!(u.foot >= 0) || new Set(u.ways || []).size !== (u.ways || []).length) ok(0, `${nm} footing ${u.foot} ${u.ways}`); }
  }
};
// somebody who looks a turn ahead: the best of a few acts, or null if ending the turn is as good
const wise = (S, L, many) => { const v = a => { const N = FT.copy(S); if (a) doit(N, a); if (!N.over && !N.quiet) FT.end(N); return worth(N); }; let b = null, bv = v(); for (let i = 0; i < many; i++) { const a = any(L), q = v(a); if (q > bv) [b, bv] = [a, q]; } return b; };
// nobody who keeps his feet loses more than his share between two of your turns
const share = (S, nm) => { for (const e of S.foes) if (e.hp > 0 && e.foot > 0 && !e.sp && (e.lost || 0) > FT.footCap(e)) ok(0, `${nm} ${e.k} lost ${e.lost} of ${e.max} on his feet`); };
for (let i = 0; i < MAPS && bad < 40; i++) {
  const pn = PL[i % PL.length], tier = [5, 9, 13, 16, 3][i % 5 ^ ((i / 15) | 0) % 4 && (i + ((i / 15) | 0)) % 5], nm = `map ${i} ${pn} tier ${tier} (SEED=${SEED})`;
  try {
    const h = JSON.parse(J((H[pn + tier] ??= hero(C.PLANS[pn], tier, 1))));
    seed(SEED * 1000 + i); { let q = SEED * 7919 + i * 31 + 1; setRng(() => (q = (q * 48271) % 2147483647) / 2147483647); }
    const aim = i % 7 === 3 ? ['strip', 'run', 'hold'][((i / 7) | 0) % 3] : null, danger = i % 4 === 1 ? { early: 1 } : i % 9 === 2 ? { full: 1, cuts: 1 } : i % 9 === 5 ? { second: 1, guards: 1, hot: 1 } : {},
      R = new Run(h, { tier, boss: aim ? null : BK[(i * 3) % BK.length], aim, packs: 1 + (i % 3), fork: i % 4 === 2, rival: i % 5 === 4 ? ['r_twins', 'r_widow', 'r_ferryman'][((i / 5) | 0) % 3] : null, danger, seed: SEED * 1e5 + i });
    const sly = i % 4; // one map in four is played without a thought
    if (sly < 2) R.S.me.max = R.S.me.hp = R.S.me.max * 3; // two are to last
    let g = 0, f = 0; order(R.S, nm);
    while (!R.over && g++ < 400) {
      const S = R.S; S.ev.length = 0;
      if (S.quiet) { if (!walkOn(S)) { if (!aim) ok(0, nm + ' stuck'); break; } R.touch(); }
      else {
        if (AIMS.canLeave(S)) { R.act(S => AIMS.leave(S)); break; }
        if (S.turn > 45) { ok(0, `${nm} still going in turn ${S.turn}: ${FT.awake(S).map(e => e.k + ' ' + e.hp + '/' + e.max)} ${J(S.aim)}`); break; }
        if (S.fights !== f) { f = S.fights; if (i % 3 === 0 && FT.loud(S) && !S.rise) S.din = FT.dinFull(S) - 2; } // one in three has been loud before
        const was = flat(S), L = acts(S, {});
        if (S.fl && !S.drank && r() < .05) { const N = FT.copy(S); N.ev = []; if (FT.drink(N)) { R.drink(); if (flat(R.S) !== flat(N)) ok(0, nm + ' the flask on a copy'); continue; } }
        const a = !L.length ? null : sly && r() < .9 ? wise(S, L, 10) : r() < .74 ? any(L) : null;
        if (a) {
          const N = FT.copy(S); N.ev = [];
          if (a[0] === 1) { const D = FT.look(S, a[1], a[2]); doit(N, a); eq(D, FT.diff(S, N), nm + ' look()'); }
          else { if (!a[0] && r() < .3) { const Q = FT.stand(S, a[1], a[2]), M = FT.copy(S); FT.step(M, a[1], a[2]); if (!M.over && !M.quiet) FT.end(M); if (Q) eq(Q.me, S.me.hp - Math.max(0, M.me.hp), nm + ' stand()'); } doit(N, a); }
          if (r() < .1) { FT.threat(S); FT.danger(S); for (const e of FT.awake(S)) FT.reach(S, e); FT.wayBehind(S); }
          if (flat(S) !== was) ok(0, nm + ' a preview has changed something, or a copy shares it: ' + J(a));
          const op = R.opened.length;
          (a[0] === 1 ? R.play(a[1], a[2]) : a[0] === 3 ? R.borrow() : a[0] === 4 ? R.hide(a[1]) : R.step(a[1], a[2]));
          if (R.opened.length === op && flat(R.S) !== flat(N)) ok(0, nm + ' the copy goes another way ' + J(a));
          if (R.canUndo && r() < .2) { R.undo(); if (flat(R.S) !== was) ok(0, nm + ' Undo differs ' + J(a)); }
        } else {
          const A = R.ahead(), h0 = S.me.hp, snap = JSON.parse(J({ ...S, K: 0, w: 0, ev: 0 })), Q = Object.assign(snap, { K: S.K, w: JSON.parse(J(S.w)), ev: [] });
          if (flat(S) !== was) ok(0, nm + ' ahead() has changed something');
          R.end(); FT.end(Q); seen.turns++;
          if (h0 - Math.max(0, R.S.me.hp) !== A.me) ok(0, `${nm} the figure on End turn: ${h0 - R.S.me.hp} not ${A.me}`);
          if (flat(A.N) !== flat(R.S)) ok(0, nm + ' ahead() went another way');
          if (flat(Q) !== flat(R.S)) ok(0, nm + ' written down and read again it goes another way');
        }
      }
      for (const e of R.S.ev) if (EV.includes(e.t)) got[e.t] = (got[e.t] || 0) + 1;
      order(R.S, nm); share(R.S, nm);
    }
    if (g >= 400) ok(0, nm + ' does not end');
    seen.fights += R.S.fights; if (R.over) seen[R.over]++;
  } catch (e) { ok(0, nm + ' ' + e.stack.split('\n').slice(0, 5).join(' ')); }
}
// everybody there is, asleep and awake: every card can be looked at on him before it is played, from near and from afar
{ const all = Object.keys({ ...FOES, ...BOSS }), cs = [...new Set(['reaver', 'pyre', 'storm', 'stalker', 'binder'].flatMap(c => GEAR.cardsOf(c, 50)))]; let looked = 0;
  for (const k of all) for (const sleep of [0, 1]) for (const me of [[5, 4], [8, 4]]) { let S; try { S = board([[k, 3, 4, { sleep }]], { hand: cs, me, still: 0 }); if (sleep) for (const e of S.foes) { e.slp = e.slp || 1; e.int = null; } } catch (e) { ok(0, `${k} cannot be put on a board: ${e.message}`); continue; }
    S.hand.forEach((c, i) => { for (const a of FT.aims(S, i)) { looked++; try { const L = FT.look(S, i, a); for (const x of L) FT.turnSay(S, x); } catch (e) { ok(0, `${c.id} looked at on ${k}${sleep ? ' asleep' : ''}: ${e.stack.split('\n').slice(0, 2).join(' ')}`); } } }); }
  ok(looked > 2000, 'too few looked at: ' + looked); }
// the way down and an open shore, by somebody who looks a turn ahead: the same order, floor after floor and company after company
for (let i = 0; i < Math.ceil(MAPS / 15) && bad < 40; i++) {
  const pn = PL[(i * 4) % PL.length], tier = [9, 13, 6][i % 3], open = i % 2, nm = `${open ? 'shore' : 'down'} ${i} ${pn} tier ${tier} (SEED=${SEED})`;
  try {
    const p = C.PLANS[pn], h = Object.assign(newHero(p.cls), JSON.parse(J((H[pn + tier] ??= hero(p, tier, 1)))), { sea: tier, st: { kills: 0, maps: 40, deaths: 0, turns: 0 } }); seed(SEED * 2000 + i); { let q = SEED * 7907 + i * 37 + 1; setRng(() => (q = (q * 48271) % 2147483647) / 2147483647); }
    const R = new Run(h, open ? OPEN.go(h, tier > 8 ? 'ribs' : 'marsh') : DOWN.start(h, 0)); let g = 0, room = R.w;
    while (!R.over && g++ < 160) {
      const S = R.S; S.ev.length = 0;
      if (R.w !== room) { room = R.w; if (S.din || S.rise) ok(0, nm + ' a new floor has heard you already'); }
      if (R.ask) { if (g > 120 && R.ask.k === 'rope') DOWN.up(R); else DOWN.auto(R, {}); }
      else if (S.quiet) { if (!open || g > 110 || !OPEN.auto(R, {})) { if (open) OPEN.home(R); break; } }
      else { for (let j = 0; j < 7 && !R.over && !R.quiet && !R.ask; j++) { const L = acts(R.S, {}), a = L.length && wise(R.S, L, 6); if (!a) break; a[0] === 1 ? R.play(a[1], a[2]) : a[0] === 3 ? R.borrow() : a[0] === 4 ? R.hide(a[1]) : R.step(a[1], a[2]); order(R.S, nm); } if (!R.over && !R.quiet && !R.ask) { const A = R.ahead(), h0 = R.S.me.hp; seen.turns++; R.act(S => { FT.end(S); if (h0 - Math.max(0, S.me.hp) !== A.me) ok(0, `${nm} the figure on End turn: ${h0 - S.me.hp} not ${A.me}`); if (flat(A.N) !== flat(S)) ok(0, nm + ' ahead() went another way'); }, 0); } }
      for (const e of R.S.ev) if (EV.includes(e.t)) got[e.t] = (got[e.t] || 0) + 1;
      order(R.S, nm); share(R.S, nm);
    }
    seen[open ? 'shore' : 'floors'] = (seen[open ? 'shore' : 'floors'] || 0) + (open ? R.S.fights : R.way.n);
  } catch (e) { ok(0, nm + ' ' + e.stack.split('\n').slice(0, 5).join(' ')); }
}
if (MAPS >= 100) for (const k of EV) ok(got[k], 'never seen: ' + k);
console.log(`SEED ${SEED}`, J(seen), J(got), `${Math.round((Date.now() - T0) / 1000)}s`);
console.log(n, 'checks', bad ? bad + ' failed' : 'all well');
process.exitCode = bad ? 1 : 0;
