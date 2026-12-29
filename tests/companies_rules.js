// The rules of 12.0: companies, captains and their orders, hatches, kegs, oil, shallows, caught between. node tests/companies_rules.js [maps] [SEED]
// First each rule on a board built by hand, then maps played at random, where after every act the board has to be in order and every preview has to have been true.
Object.assign(globalThis, require('../endgame.js'), require('../might.js'), require('../aims.js'));
const { acts, doit, seed, r, any, walkOn } = require('../studio/ten/tools/bot.js');
const MAPS = +(process.argv[2] || 400), SEED = +(process.argv[3] || process.env.SEED || 12), J = JSON.stringify;
let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c && ++bad < 25) console.log('BAD', m); return c; },
  eq = (a, b, m) => ok(J(a) === J(b), `${m}: ${J(a)} not ${J(b)}`);
// foes: [k, y, c, { pk, cap, purse, slp, hp }]. T: rows of ground as in shore10.js. o: { order, waves, me, cls, hand, meet }. Kegs and hatches come out of the rows
const board = (foes, o = {}) => {
  const Q = SHORE.scene((o.T || Array(10).fill('.........').join(' ')).split(' ')), h = GEAR.fresh(o.cls || 'reaver');
  h.lvl = 20; h.hand = null; h.deck = GEAR.cardsOf(h.cls, 50).slice(0, 6);
  const K = GEAR.kit(h); K.r = o.r || {}; K.hooks = FT.hooks(K.r); K.s.life = 5000;
  for (const c of o.hand || []) K.cards[c] = FT.make(c);
  const np = 1 + Math.max(0, ...foes.map(f => f[3]?.pk || 0)), w = { h: 10, w: 9, rows: 10, g: Q.g, hatch: Q.hatch, kegs: Q.kegs, top: 0, gate: -1, tier: 5, L: 1, B: 1, me: o.me || [8, 4], things: [], d: {}, mend: 0,
    packs: Array.from({ length: np }, (_, i) => ({ i, y0: 0, y1: 9, order: [].concat(o.order || [])[i] || null, meet: o.meet ? 1 : 0, waves: i ? [] : o.waves || [], mem: foes.filter(f => (f[3]?.pk || 0) === i).map(([k, y, c, m]) => ({ k, y, c, ...m })) })) };
  const S = FT.begin(K, w, 5);
  if (!o.quiet) { for (let i = 0; i < np; i++) if (!foes.some(f => (f[3]?.pk || 0) === i && f[3]?.sleep)) FT.wake(S, i, 'near'); S.call = null; }
  for (const e of S.foes) if (!e.prop) { const f = foes.find(f => f[1] === e.y && f[2] === e.c); e.hp = e.max = f?.[3]?.hp || 1000; delete e.foot; /* footing has its own test: thirteen.js */ if (o.still !== 0) e.mv = 0; }
  S.breath = 9; S.nodin = 1; /* the Din has its own test: thirteen.js */ S.hand = (o.hand || []).map((id, i) => ({ id, u: 100 + i })); S.ev = [];
  return S;
}, F = (S, k) => S.foes.filter(e => e.k === k), ev = (S, t) => S.ev.filter(e => e.t === t), kill = (S, e) => FT.lose(S, e, 1e6, 'hit'),
  play = (S, id, y, c) => { const i = S.hand.findIndex(k => k.id === id); return FT.play(S, i, FT.aims(S, i).find(a => a.y === y && a.c === c)); },
  ends = (S, m) => { const A = FT.ahead(S), h = S.me.hp; S.ev = []; FT.end(S); eq(h - Math.max(0, S.me.hp), A.me, m + ': the figure on End turn'); return S; };

// shallows
{ const T = '......... ......... ......... ......... ......... ......... ......... ...www... ...www... ...www...', S = board([['husk', 0, 0]], { T }), W = (n, u = S.me) => FT.walks(S, u, n), k = (y, c) => FT.key(S, y, c);
  eq([1, 2, 3, 4].map(n => Object.keys(W(n)).length > 5), [false, false, false, true], 'always one step, and the second for two more'); eq([W(3)[k(7, 4)].n, W(3)[k(6, 4)], W(4)[k(6, 4)].n, W(4)[k(6, 4)].path.length], [2, undefined, 4, 2], 'what the way costs');
  S.free = 2; S.breath = 1; eq([FT.stepCost(S), FT.steps(S)[k(7, 4)].cost], [0, 0], 'two free squares are one step'); S.free = 1; eq([FT.stepCost(S), FT.steps(S)[k(7, 4)].cost], [1, 1], 'one free square and a breath'); S.free = 0; S.breath = 0; eq(FT.stepCost(S), 1, 'none at all');
  S.free = 2; S.breath = 3; for (const p of Object.values(FT.steps(S))) { const N = FT.copy(S); FT.step(N, p.y, p.c); eq([N.me.y, N.me.c, N.breath], [p.y, p.c, S.breath - p.cost], 'steps() and the walk'); } S.free = 2; FT.step(S, 7, 4); eq(S.walked, 1, 'one square is one square'); }
{ const S = board([['husk', 1, 1]], { T: 'wwwwwwwww wwwwwwwww ......... ......... ......... ......... ......... ......... ......... .........', still: 0 }), e = S.foes[0]; e.mv = 1; FT.end(S); eq([e.y, e.c], [2, 1], 'a monster with one step gets out'); }
{ const S = board([['husk', 1, 1]], { T: 'www...... w.w...... www...... ......... ......... ......... ......... ......... ......... .........' }); FT.light(S, [[0, 0]], 2); eq(S.fire, {}, 'no fire in shallows'); }
// kegs: who may hit one, chains, water, a boss, sleepers
{ const T = '......... ......... ......... ......... ......... ...K.K... ....K.... ......... ......... .........', S = board([['husk', 4, 4], ['husk', 0, 0]], { T }), e = S.foes.find(e => e.y === 4); FT.hit(S, S.me, FT.at(S, 6, 4), 1); eq([ev(S, 'boom').length, F(S, 'keg').filter(e => e.hp > 0).length, 1000 - e.hp], [3, 0, 34], 'one sets off the next, and both hurt him'); eq([S.kills, S.graves.length, FT.awake(S).length], [0, 0, 2], 'a keg is nobody'); }
{ const T = '......... ......... ......... ......... ......... ....K.... ....~.... ......... ......... .........', S = board([['husk', 4, 4]], { T }); FT.push(S, F(S, 'keg')[0], [1, 0], 1, 1); eq([ev(S, 'boom').length, F(S, 'keg').filter(e => e.hp > 0).length, F(S, 'husk')[0].hp], [0, 0, 1000], 'under water it only sinks'); }
{ const T = '......... ......... ......... ......... ......... ......... ....K.... ......... ......... .........', S = board([['b_dredge', 4, 3]], { T }), h = S.me.hp; S.me.y = 7; FT.push(S, F(S, 'keg')[0], [-1, 0], 1, 1); ok(ev(S, 'boom').length === 1 && 1000 - S.foes.find(e => e.boss).hp === Math.round(17 * .7) + 4, 'into a boss: ' + S.foes.find(e => e.boss).hp); eq(h - S.me.hp, 17, 'and you beside it'); }
{ const T = '......... ......... ......... ......... ......... ....K.... ......... ......... ......... .........', S = board([['husk', 4, 4, { slp: 1 }], ['husk', 0, 0]], { T, quiet: 1 }); FT.hit(S, S.me, F(S, 'keg')[0], 1); eq([S.quiet, FT.awake(S).length, F(S, 'husk')[0].hp], [0, 2, 983], 'it wakes who sleeps beside it'); }
{ const T = '......... ......... ......... ......... ......... ......... ......... ....K.... ......... .........', S = board([['husk', 0, 0]], { T, quiet: 1, cls: 'reaver', hand: ['sweep'] }), b = FT.maxBreath(S); S.breath = b; ok(play(S, 'sweep', 7, 4), 'a keg may be hit while they sleep'); eq([S.quiet, S.breath, S.nc, S.hand.length > 1, S.me.st, S.fire], [1, b, 0, true, {}, {}], 'nobody woke: hand and breath are back'); }
{ const T = '......... ......... ......... ......... ......... ....K.... ......... ......... ......... .........', S = board([['husk', 0, 0]], { T }); S.pals.push({ id: 'p0', side: 'us', pal: 1, k: 'husk', n: 'x', y: 6, c: 4, s: 1, hp: 50, max: 50, g: 0, st: {}, f: [-1, 0], int: null, oaths: [] }); FT.DEAD.husk.reach = 'line'; FT.DEAD.husk.mv = 0; ends(S, 'a pal'); ok(F(S, 'keg')[0].hp > 0, 'whoever fights beside you does not shoot at kegs'); FT.DEAD.husk.reach = 'near'; FT.DEAD.husk.mv = 2; }
{ const T = '......... ......... ......... ......... ......... ....K.... ......... ......... ......... .........', S = board([['husk', 4, 4]], { T }); FT.give(S, F(S, 'keg')[0], 'burn', 3); eq([F(S, 'keg')[0].lit, F(S, 'keg')[0].hp], [1, 1], 'lit'); ends(S, 'a lit keg'); eq([ev(S, 'boom').length, F(S, 'husk')[0].hp], [1, 983], 'goes off after their turn'); }
// oil
{ const T = '......... ......... ......... ..ooooo.. ......o.. o........ ......... ......... ......... .........', S = board([['husk', 3, 6], ['husk', 5, 0]], { T }); S.me.y = 4; S.me.c = 6; FT.light(S, [[3, 2]], 2); eq([Object.keys(S.fire).length, F(S, 'husk').map(e => !!e.st.burn), S.me.st.burn], [6, [true, false], FT.sore(S, 2)], 'all of it that hangs together, and who stands there'); }
{ const T = '......... ......... ......... ......... ......... ....Ko... ......o.. ......... ......... .........', S = board([['husk', 0, 0]], { T }); FT.hit(S, S.me, F(S, 'keg')[0], 1); eq(Object.keys(S.fire).length, 1, 'a keg lights the oil beside it, never slantwise on'); }
// a captain and his orders
const co = (order, o = {}) => board([['acolyte', 0, 0, { cap: 1, purse: 10 }], ['husk', 2, 4], ['husk', 2, 5], ['husk', 5, 8]], { order, ...o });
{ const S = co('ranks'), [a, , c] = F(S, 'husk'); eq([a, c].map(e => FT.amount(S, S.me, e, 100)[0]), [67, 100], 'Close Ranks'); kill(S, S.foes[0]); eq([ev(S, 'broke').length, S.cmds, F(S, 'husk').map(e => e.st.weak), FT.amount(S, S.me, a, 100)[0]], [1, [], [2, 2, 2], 100], 'his order ends with him, once'); eq(S.got, [{ k: 'salt', n: 20, purse: 2 }], 'all of them stood: double'); }
{ const S = co('grudge'), L = F(S, 'husk'); kill(S, L[0]); eq([L[1].st.might, S.foes[0].st.might], [2, 2], 'One for One'); kill(S, L[1]); kill(S, S.foes[0]); eq([L[2].st.might, S.got[0].n], [4, 10], 'not for the captain, and one of three is less than half'); }
{ const S = co('shields'), L = F(S, 'husk'); ends(S, 'Shields Up'); eq([L[0].g, S.foes[0].g], [4, 0], 'Shields Up'); FT.shift(S, L[0], 3, 4, 'push'); eq(L[0].g, 0, 'gone when he is moved'); }
{ const S = co('quick'), e = F(S, 'husk')[0]; e.mv = 2; eq([FT.pace(S, e), FT.pace(S, F(S, 'husk')[1])], [3, 0], 'On the Double'); }
{ const S = co('more', { T: '......... ......... ......... ......... ......... ......... ......... H.......H ......... .........' }); for (let i = 0; i < 3; i++) ends(S, 'More to Come'); eq([ev(S, 'called').length, ev(S, 'coming')[0].n, S.waves[0].L.map(x => x.p[0]), FT.due(S)], [1, 1, [7, 7], { now: 2, wait: 0, held: 0, next: null }], 'two on their way on the third turn, through the hatches'); ends(S, 'and they come'); eq(ev(S, 'spawn').length, 2, 'they come'); }
{ const S = board([['acolyte', 0, 0, { cap: 1 }], ['husk', 7, 4], ['husk', 8, 3], ['husk', 9, 4]], { order: 'pile' }); S.foes[0].int = null; const d = S.foes[1].int.d, L = ends(S, 'Pile In').ev.filter(e => e.t === 'hit' && e.id === 'me').map(e => e.d); eq(L, [1.5, 1.25, 2.25].map(x => Math.round(d * x)), 'each after the first a quarter more, and two of them across from each other'); S.foes[0].int = null; ends(S, 'the first again'); eq(S.ev.find(e => e.t === 'hit' && e.id === 'me').d, L[0], 'counted anew each turn'); }
{ const S = board([['acolyte', 0, 0, { cap: 1 }], ['husk', 0, 5], ['acolyte', 0, 8, { pk: 1, cap: 1 }], ['husk', 5, 8, { pk: 1 }]], { order: ['ranks', 'shields'] }); eq(S.cmds.map(o => o.k), ['ranks', 'shields'], 'two companies, two orders'); kill(S, S.foes[0]); eq([S.cmds.map(o => o.k), S.foes[3].st.weak], [['shields'], undefined], 'one captain is one order'); }
{ const S = board([['acolyte', 0, 0, { cap: 1, purse: 10 }], ['bearer', 2, 4], ['husk', 5, 8]], { order: 'ranks' }); kill(S, S.foes[0]); const u = S.foes.find(e => e.up); ok(u, 'he gets up'); kill(S, u); eq([S.got.length, ev(S, 'broke').length], [1, 1], 'raised he has no purse and no order'); }
{ const S = board([['eels', 7, 4, { cap: 1, purse: 10 }], ['husk', 0, 8]], { order: 'ranks' }); FT.hit(S, S.me, S.foes[0], 100); const L = F(S, 'eels'); eq([L.length, L.filter(e => e.cap).length], [2, 1], 'cut in two there is one captain'); for (const e of L) kill(S, e); eq(S.got.length, 1, 'and one purse'); }
{ const S = board([['acolyte', 0, 0, { cap: 1 }], ...Array.from({ length: 10 }, (_, i) => ['husk', 2 + (i / 5 | 0), i % 5])], { order: 'ranks', still: 0 }); eq([FT.awake(S).length, S.foes.some(e => e.cap), S.waves.flatMap(w => w.ks).length], [8, true, 3], 'the captain is never the one who waits for room'); }
// hatches
const hat = '......... ......... ......... ......... ......... ......... ......... ......... ....H.... .........';
{ const S = board([['husk', 0, 0]], { T: hat, waves: [{ t: 1, ks: ['husk'] }] }); eq([FT.due(S).now, FT.due(S).held], [0, 1], 'who is held down is not on his way up'); ends(S, 'the lid'); eq([ev(S, 'lid').map(e => [e.n, e.dead]), ev(S, 'spawn').length, S.waves.length], [[[1, 0]], 0, 1], 'he stays down'); ends(S, 'the lid again'); eq([ev(S, 'lid').map(e => [e.n, e.dead]), S.waves.length, S.kills], [[[2, 1]], 0, 1], 'two turns, and he drowns'); }
{ const S = board([['husk', 0, 0]], { T: hat, waves: [{ t: 1, ks: ['husk'] }] }); ends(S, 'the lid'); FT.step(S, 8, 5); eq(FT.due(S).now, 1, 'let go'); ends(S, 'let go'); eq(ev(S, 'spawn').length, 1, 'you step off, and he comes'); }
{ const S = board([['husk', 0, 0]], { T: hat, waves: [{ t: 1, ks: ['husk'] }] }); kill(S, S.foes[0]); ok(!S.quiet && !S.clear, 'not over while one is on his way'); ends(S, 'nobody left above'); ok(!S.quiet, 'not over while he is held'); ends(S, 'nobody left above'); ok(S.quiet && !S.over, 'the last one drowned: it is over'); }
{ const S = board([['husk', 0, 0]], { T: hat.replace('....H', 'K...H'), waves: [{ t: 1, ks: ['husk'] }], me: [5, 4] }), k = S.foes.find(e => e.prop); k.y = 8; k.c = 4; ends(S, 'a keg on the lid'); ok(ev(S, 'spawn').length === 1 && k.hp > 0, 'a keg holds nobody down'); }
// caught between, meeting you, closing in, nobody runs
{ const S = board([['husk', 7, 4], ['husk', 9, 4], ['husk', 8, 3], ['husk', 0, 0], ['husk', 0, 8]]), [a, b, c] = S.foes, v = e => FT.amount(S, e, S.me, 10)[0]; eq([v(a), v(b), v(c)], [15, 15, 10], 'caught between'); kill(S, b); eq(v(a), 10, 'no more'); }
{ const S = board([['b_dredge', 6, 4], ['husk', 9, 4], ['husk', 0, 0]]); eq([!!FT.pinch(S, S.foes[0], S.me), !!FT.pinch(S, S.foes[1], S.me)], [true, true], 'with a boss of two by two'); S.foes[1].c = 3; eq([FT.pinch(S, S.foes[0], S.me)?.k, FT.pinch(S, S.foes[1], S.me)?.k], ['husk', 'b_dredge'], 'slantwise, by the corner he has there'); S.foes[1].c = 5; eq(!!FT.pinch(S, S.foes[1], S.me), false, 'not where he is not'); }
{ const f = [['acolyte', 1, 0, { cap: 1 }], ['husk', 3, 4], ['archer', 3, 6]], S = board(f, { order: 'ranks', meet: 1 }), Q = board(f, { order: 'ranks' }); ok(S.foes[1].y > 3 && S.foes[0].y === 1 && S.foes[2].y === 3, 'they come to meet you, the captain and the bow do not'); eq(Q.foes[1].y, 3, 'or not'); }
{ const S = board([['husk', 0, 0], ['husk', 0, 4], ['husk', 0, 8], ['husk', 2, 2]]); S.foes[0].mv = 2; eq(FT.pace(S, S.foes[0]), 2, 'four'); kill(S, S.foes[3]); eq([FT.closing(S), FT.pace(S, S.foes[0])], [true, 3], 'three close in'); S.waves = [{ t: 9, ks: ['husk'] }]; eq(FT.closing(S), false, 'not while somebody is on his way'); S.waves = []; kill(S, S.foes[2]); eq(FT.awake(S).length, 2, 'nobody runs'); }

// the Wakekeeper: the dead come up out of a hatch and hold it for two turns, Shroud reaches 2 squares, a bell brings them a square further, a grave is dug, Pile On from both sides
const dead = (S, y, c, o = {}) => { const p = { id: 'q' + S.pals.length, side: 'us', pal: 1, dead: 1, k: 'husk', n: 'x', y, c, s: 1, hp: 20, max: 20, g: 0, st: {}, f: [-1, 0], int: null, oaths: [], ...o }; S.pals.push(p); return p; };
{ const S = board([['husk', 0, 0]], { T: hat, cls: 'binder', hand: ['raise'], me: [6, 4], waves: [{ t: 1, ks: ['husk'] }] }); S.raised = 1; eq(FT.aims(S, S.hand.findIndex(k => k.id === 'raise')).map(a => [a.y, a.c]), [[8, 4]], 'out of a hatch'); play(S, 'raise', 8, 4); const p = FT.pals(S)[0], m = p.max; eq([p.y, p.c, FT.due(S).now], [8, 4, 0], 'he holds it'); ends(S, 'one turn'); eq([p.y, p.c].join(), '8,4', 'and stays'); eq(FT.pals(S)[0].hp, m - Math.ceil(m / 2), 'for half of his life'); ends(S, 'two turns'); eq([ev(S, 'lid').map(e => e.dead), S.waves.length], [[1], 0], 'then the other has drowned'); }
{ const S = board([['husk', 0, 0], ['husk', 6, 4]], { T: hat, cls: 'binder', waves: [{ t: 1, ks: ['husk'] }] }), p = dead(S, 8, 4); S.me.y = 5; eq([FT.palPlan(S, p).y, FT.palPlan(S, p).c], [8, 4], 'nobody in reach: he stays'); S.order = { pal: p.id, id: S.foes[1].id }; eq(FT.palPlan(S, p).id, S.foes[1].id, 'an order sends him off it'); }
{ const S = board([['husk', 0, 0]], { cls: 'binder', hand: ['shroud'] }), a = dead(S, 6, 4), b = dead(S, 5, 4); play(S, 'shroud', 8, 4); eq([a.g > 0, b.g], [true, 0], 'Shroud reaches two squares'); }
{ const S = board([['husk', 4, 4]], { cls: 'binder', hand: ['toll'] }), p = dead(S, 8, 0, { y: 8, c: 4 }); S.me.y = 7; S.me.c = 2; eq(FT.palPlan(S, p)?.id, null, 'too far for him'); play(S, 'toll', 4, 4); eq([p.y, ev(S, 'mswing').length], [5, 1], 'the bell brings him'); }
{ const S = board([['husk', 5, 4], ['husk', 0, 0]], { cls: 'binder', hand: ['grave', 'raise'] }); S.raised = 1; S.me.y = 7; S.me.c = 4; play(S, 'grave', 6, 4); ok(S.graves.includes(FT.key(S, 6, 4)), 'a grave is dug'); ok(play(S, 'raise', 6, 4), 'and somebody gets up in it'); }
{ const S = board([['husk', 5, 4]], { cls: 'binder', r: { hpile: 1 } }), e = S.foes[0], v = () => FT.amount(S, S.me, e, 100, { card: 1 })[0]; eq(v(), 100, 'alone'); const p = dead(S, 5, 5); eq(v(), 150, 'beside him'); p.y = 4; p.c = 4; eq(v(), 200, 'straight across'); }

// ---------- maps played at random ----------
const flat = S => { const go = v => Array.isArray(v) ? v.map(go) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter(k => v[k] != null).map(k => [k, go(v[k])])) : v; return J(go({ ...S, K: 0, w: 0, ev: 0 })); };
const seen = { fights: 0, turns: 0, long: 0, over: 0 }, C5 = ['reaver', 'pyre', 'storm', 'stalker', 'binder'], BK = Object.keys(BOSS), EV = ['boom', 'broke', 'called', 'lid', 'drown', 'wake', 'spawn', 'arc', 'fire'], got = {};
const order = (S, nm) => {
  const at = {};
  for (const u of [S.me, ...S.pals, ...S.foes]) {
    if (u.hp <= 0 || u.y < 0) continue;
    if (![u.hp, u.g, u.y, u.c].every(Number.isInteger) || u.g < 0) ok(0, `${nm} not whole ${J(u)}`);
    for (const p of FT.cellsOf(u)) {
      const k = p.join(), g = S.w.g[p[0]]?.[p[1]];
      if (at[k]) ok(0, `${nm} two on ${k}: ${at[k]} and ${u.k}`);
      at[k] = u.k;
      if (g === 1 || g == null || (g === 2 && !u.thing && !u.sought)) ok(0, `${nm} ${u.k} ${u.id} stands in ${g === 2 ? 'deep water' : 'rock'} on ${k}`);
    }
  }
  if (new Set((S.cmds || []).map(o => o.id)).size !== (S.cmds || []).length) ok(0, nm + ' one captain, two orders');
  for (const o of S.cmds || []) if (!S.foes.some(e => e.id === o.id && e.hp > 0) && !S.waves.some(w => w.ks.some(k => k.u?.id === o.id))) ok(0, `${nm} an order without its captain`);
  n++;
};
const T0 = Date.now();
for (let i = 0; i < MAPS; i++) {
  const cls = C5[i % 5], tier = 1 + ((i * 7) % 16), nm = `map ${i} ${cls} tier ${tier}`;
  seed(SEED * 1000 + i);
  { let q = SEED * 7919 + i * 31 + 1; setRng(() => (q = (q * 48271) % 2147483647) / 2147483647); }
  const h = GEAR.fresh(cls), all = GEAR.cardsOf(cls, 50); h.lvl = 40; h.hand = cls === 'binder' ? null : Object.keys(HIRES)[i % 6]; h.oaths[h.hand] = [Object.keys(OATHS)[i % 8]]; h.deck = Array.from({ length: 6 }, (_, j) => all[(i * 5 + j * 3) % all.length]).filter((c, j, a) => a.indexOf(c) === j);
  for (const c of all) if (h.deck.length < 6 && !h.deck.includes(c)) h.deck.push(c);
  const R = new Run(h, { tier, boss: BK[i % BK.length], packs: 1 + (i % 3), fork: i % 4 === 1, danger: i % 6 === 5 ? { full: 1, second: 1 } : {}, land: SHORE.LANDK[i % 6], seed: SEED * 1e5 + i });
  R.S.me.max = R.S.me.hp = Math.round(250 * R.S.B); // he is to last
  try {
    let g = 0;
    order(R.S, nm);
    while (!R.over && g++ < 260) {
      const S = R.S;
      S.ev.length = 0;
      for (const e of S.foes) e.int?.seek && (e.sought = 1); // he has been through deep water, and may still be in it
      if (S.quiet) { if (!walkOn(S)) { ok(0, nm + ' stuck'); break; } R.touch(); }
      else {
        const was = flat(S), L = acts(S, {});
        if (S.turn > 45) { /* a boss takes longer since 13.0: footing */ ok(0, `${nm} still going in turn ${S.turn}: ${FT.awake(S).map(e => e.k)} ${J(S.waves)}`); seen.long++; break; }
        if (L.length && r() < .72) {
          const a = any(L), N = FT.copy(S);
          if (a[0] === 1) FT.look(S, a[1], a[2]); else if (!a[0] && r() < .3) { const Q = FT.stand(S, a[1], a[2]), M = FT.copy(S); FT.step(M, a[1], a[2]); if (!M.over && !M.quiet) FT.end(M); eq(Q.me, S.me.hp - Math.max(0, M.me.hp), nm + ' stand()'); }
          if (a[0] < 2 && r() < .1) FT.threat(S);
          FT.danger(S);
          if (flat(S) !== was) ok(0, nm + ' a preview has changed something');
          N.ev = [];
          ok(doit(N, a), nm + ' refused ' + J(a));
          if (flat(S) !== was) ok(0, nm + ' the copy shares something ' + J(a));
          const op = R.opened.length;
          (a[0] === 1 ? R.play(a[1], a[2]) : a[0] === 3 ? R.borrow() : a[0] === 4 ? R.hide(a[1]) : R.step(a[1], a[2]));
          if (R.opened.length > op) ok(!R.canUndo, nm + ' Undo would lose the chest'); else if (flat(R.S) !== flat(N)) ok(0, nm + ' the copy goes another way ' + J(a));
          if (R.canUndo && r() < .3) { R.undo(); if (flat(R.S) !== was) ok(0, nm + ' Undo differs ' + J(a)); }
        } else {
          const A = R.ahead(), h0 = S.me.hp, Q = JSON.parse(J({ ...S, K: 0, w: 0, ev: 0 }));
          Object.assign(Q, { K: S.K, w: JSON.parse(J(S.w)), ev: [] });
          if (flat(S) !== was) ok(0, nm + ' ahead() has changed something');
          const op = R.opened.length; R.end(); FT.end(Q); seen.turns++;
          eq(h0 - Math.max(0, R.S.me.hp), A.me, nm + ' the figure on End turn');
          if (R.opened.length === op /* a chest that opens is paid by the map, not by the fight */ && flat(Q) !== flat(R.S)) ok(0, nm + ' written down and read again it goes another way');
        }
      }
      for (const e of R.S.ev) if (EV.includes(e.t)) got[e.t] = (got[e.t] || 0) + 1;
      if (!R.over) order(R.S, nm);
    }
    seen.fights += R.S.fights; seen.over += !!R.over;
  } catch (e) { ok(0, nm + ' ' + e.stack.split('\n').slice(0, 4).join(' ')); }
}
for (const k of EV) if (MAPS >= 200 && k !== 'arc') ok(got[k], 'never seen: ' + k);
console.log(`SEED ${SEED}`, J(seen), J(got), `${Math.round((Date.now() - T0) / 1000)}s`);
console.log(n, 'checks', bad ? bad + ' failed' : 'all well');
process.exitCode = bad ? 1 : 0;
