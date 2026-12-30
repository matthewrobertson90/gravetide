// 15.0, the Smuggler: his five cards, three crossings and six doors, each by hand on a board. node tests/fifteen_stalker.js
Object.assign(globalThis, require('../endgame.js'), require('../might.js'), require('../aims.js'));
let bad = 0, n = 0;
const J = JSON.stringify, ok = (c, m) => { n++; if (!c && ++bad < 25) console.log('BAD', m); return c; }, eq = (a, b, m) => ok(J(a) === J(b), `${m}: ${J(a)} not ${J(b)}`);
const FLAT = Array(10).fill('.........').join(' '), NEW = ['drinks', 'duckgun', 'eeltrap', 'nosaw', 'drop'], CX = ['x_stairs_marsh', 'x_marsh_gate', 'x_gate_stairs'];
const board = (foes, o = {}) => {
  const Q = SHORE.scene((o.T || FLAT).split(' ')), h = GEAR.fresh('stalker'); h.lvl = 20; h.hand = null; h.deck = GEAR.cardsOf('stalker', 50).slice(0, 6);
  const K = GEAR.kit(h); K.r = o.r || {}; K.hooks = FT.hooks(K.r); Object.assign(K.s, { life: 5000, strike: 10, guard: 10, craft: 10 });
  for (const c of o.hand || []) K.cards[c] = o.cards?.[c] || FT.make(c);
  const w = { h: 10, w: 9, rows: 10, g: Q.g, hatch: Q.hatch, kegs: Q.kegs, top: 0, gate: -1, tier: 8, L: 1, B: 1, me: o.me || [8, 4], things: [], d: {}, mend: 0, packs: [{ i: 0, y0: 0, y1: 9, order: null, act: null, L: 1, B: 1, mem: foes.map(([k, y, c]) => ({ k, y, c })) }], land: 'yards', seed: 5 };
  const S = FT.begin(K, w, 5); if (!o.quiet) { FT.wake(S, 0, 'near'); S.call = null; }
  S.foes.forEach((e, i) => { e.hp = e.max = 1000; e.foot = 0; if (!o.quiet) { [, e.y, e.c] = foes[i]; e.f = foes[i][3] || [1, 0]; } if (!o.walk) e.mv = 0; });
  S.breath = 9; S.nodin = 1; S.hand = (o.hand || []).map((id, i) => ({ id, u: 100 + i })); S.ev = []; return S;
};
// plays card i at y, c. What the look on a copy said must be what comes, and the real one must not move for it
const play = (S, id, y, c, m) => {
  const i = S.hand.findIndex(k => k.id === id), a = FT.aims(S, i).find(a => a.self || (a.y === y && a.c === c));
  if (!ok(a, m + ': can be aimed')) return;
  const was = J({ ...S, ev: 0, K: 0, w: 0 }), N = FT.copy(S); N.ev = []; FT.play(N, i, a); eq(J({ ...S, ev: 0, K: 0, w: 0 }), was, m + ': a look changes nothing');
  FT.play(S, i, a); eq(J({ ...S, ev: 0, K: 0, w: 0 }), J({ ...N, ev: 0, K: 0, w: 0 }), m + ': as the look said');
};
const ends = (S, m) => { const A = FT.ahead(S), h = S.me.hp; FT.end(S); eq(h - Math.max(0, S.me.hp), A.me, m + ': End turn is true'); };
const lost = S => S.foes.map(e => 1000 - e.hp), pois = S => S.foes.map(e => e.st.poison || 0);

// ---------- Round of Drinks ----------
{ const S = board([['husk', 4, 3], ['husk', 4, 5], ['husk', 0, 0]], { hand: ['drinks'], me: [6, 4] }); play(S, 'drinks', 4, 4, 'drinks'); eq([S.me.y, S.me.c, pois(S), lost(S)], [4, 4, [5, 5, 0], [0, 0, 0]], 'drinks'); }
{ const S = board([['husk', 2, 4]], { hand: ['drinks'], quiet: 1 }); eq(FT.aims(S, 0).length, 0, 'nobody is awake: not as a way to walk'); }
// ---------- Duck Gun ----------
for (const [y, v, m] of [[7, 7, 'near'], [6, 7, 'two'], [5, 21, 'three'], [3, 21, 'five']]) { const S = board([['husk', y, 4]], { hand: ['duckgun'] }); play(S, 'duckgun', y, 4, 'duck gun ' + m); eq(lost(S), [v], 'duck gun ' + m); }
{ const S = board([['husk', 5, 4, [-1, 0]]], { hand: ['duckgun'] }); S.me.st.might = 4; play(S, 'duckgun', 5, 4, 'far, behind, Might'); eq(lost(S), [66], 'far, behind, Might'); }
{ const S = board([['husk', 6, 4], ['husk', 4, 4], ['husk', 5, 6]], { hand: ['duckgun'] }); ok(!FT.aims(S, 0).some(a => a.y === 5 && a.c === 6), 'only straight ahead'); play(S, 'duckgun', 6, 4, 'the first in the line'); eq(lost(S), [7, 0, 0], 'the first in the line stops it'); }
// ---------- Eel Trap ----------
{ const S = board([['husk', 4, 4]], { hand: ['eeltrap'], walk: 1, me: [7, 4] }); play(S, 'eeltrap', 5, 4, 'trap'); eq(S.traps, [{ k: FT.key(S, 5, 4), fx: { poison: 5 } }], 'it lies there'); ends(S, 'trap');
  eq([S.foes[0].y, S.foes[0].c, S.traps.length, lost(S)[0], pois(S)[0], S.me.hp], [5, 4, 0, 5, 4, S.me.max], 'he stops in it and does not reach you'); ok(!S.foes[0].stuck, 'free again'); ends(S, 'after it'); ok(S.foes[0].y > 5, 'and walks on'); }
{ const S = board([['husk', 6, 4]], { hand: ['eeltrap', 'ledge'], walk: 1, me: [7, 4] }); play(S, 'eeltrap', 4, 4, 'trap behind him'); play(S, 'ledge', 6, 4, 'shoved in'); eq([S.foes[0].stuck, pois(S)[0]], [1, 5], 'shoved into it: held'); ends(S, 'shoved in'); }
{ const S = board([['husk', 0, 0]], { hand: ['eeltrap', 'eeltrap', 'eeltrap', 'eeltrap'] }); for (const c of [3, 4, 5]) play(S, 'eeltrap', 7, c, 'trap ' + c); eq(S.traps.map(q => q.k), [FT.key(S, 7, 4), FT.key(S, 7, 5)], 'two at most, the oldest goes'); play(S, 'eeltrap', 7, 5, 'twice on one square'); eq(S.traps[1].fx.poison, 10, 'they add up'); eq(S.traps.length, 2, 'still two');
  S.foes[0].hp = 0; S.hand = [{ id: 'coat', u: 9 }]; S.clear = 1; S.breath = 9; FT.end(S); eq([S.quiet, S.traps], [1, []], 'gone with the fight'); }
{ const S = board([['husk', 5, 4], ['husk', 5, 5], ['husk', 3, 0]], { hand: ['eeltrap'], walk: 1, me: [8, 4] }); play(S, 'eeltrap', 6, 4, 'two of them'); const ev0 = FT.ahead(S); ok(ev0.me === 0, 'neither reaches you'); ends(S, 'two of them'); eq(pois(S), [4, 4, 0], 'whoever is next to him is caught too'); }
{ const S = board([['b_dredge', 2, 3]], { hand: ['eeltrap'] }), e = S.foes[0]; play(S, 'eeltrap', 5, 4, 'boss'); FT.shift(S, e, 4, 3, 'walk'); eq([e.stuck || 0, e.st.poison], [0, 5], 'a boss only takes the Poison'); }
// ---------- Nobody Saw ----------
{ const S = board([['husk', 6, 4, [-1, 0]], ['husk', 4, 3, [-1, 0]], ['husk', 7, 5], ['husk', 2, 4, [-1, 0]]], { hand: ['nosaw'] }); play(S, 'nosaw', 8, 4, 'nobody saw'); eq(lost(S), [12, 12, 6, 0], 'backs twice, whoever is unhurt once, only within 4'); S.hand = [{ id: 'nosaw', u: 9 }]; S.foes[0].f = S.foes[1].f = [1, 0]; play(S, 'nosaw', 8, 4, 'again'); eq(lost(S), [12, 12, 6, 0], 'hurt and facing you: not again'); }
{ const S = board([['husk', 5, 4], ['husk', 4, 4], ['husk', 4, 5]], { hand: ['nosaw'], quiet: 1, me: [8, 4] }); play(S, 'nosaw', 8, 4, 'on sleepers'); eq([lost(S), S.quiet], [[12, 12, 12], 0], 'each of them asleep when it was played has it from behind'); }
{ const S = board([['husk', 6, 4]], { hand: ['nosaw'] }); S.foes[0].hp--; play(S, 'nosaw', 8, 4, 'nobody turned'); eq(lost(S), [1], 'nobody turned'); }
// ---------- Every Last Drop ----------
{ const S = board([['husk', 5, 4], ['husk', 0, 0], ['husk', 0, 8]], { hand: ['drop'] }); eq(FT.aims(S, 0).length, 0, 'no Poison, nothing to do'); S.foes[1].st.poison = 7; S.foes[2].st.poison = 4; ok(/as much as all the Poison.*: 11\./.test(FT.text(S, FT.card(S, 'drop'))), 'its words say how much: ' + FT.text(S, FT.card(S, 'drop')));
  play(S, 'drop', 5, 4, 'drop'); eq([lost(S), pois(S)], [[11, 0, 0], [0, 7, 4]], 'all of it at one, and it stays'); }
// ---------- the Eel Steps ----------
{ const S = board([['husk', 6, 4]], { hand: ['knives', 'nosaw', 'knives', 'knives'], r: { x_stairs_marsh: 1 } }); play(S, 'knives', 6, 4, 'poisoned'); eq([S.foes[0].f, lost(S)], [[-1, 0], [4]], 'he turns his back'); play(S, 'nosaw', 0, 0, 'then the knives'); eq(lost(S), [16], 'from behind'); S.foes[0].f = [1, 0]; play(S, 'knives', 6, 4, 'again'); eq(S.foes[0].f, [-1, 0], 'a second time'); S.foes[0].f = [1, 0]; play(S, 'knives', 6, 4, 'and again'); eq(S.foes[0].f, [1, 0], 'twice a turn'); }
{ const S = board([['husk', 4, 3], ['husk', 4, 5]], { hand: ['drinks'], me: [6, 4], r: { x_stairs_marsh: 1 } }); play(S, 'drinks', 4, 4, 'a round'); ok(S.foes.every(e => FT.side(e, 4, 4) < 0), 'all of them'); }
{ const S = board([['b_dredge', 4, 3]], { hand: ['knives'], r: { x_stairs_marsh: 1 } }), f = S.foes[0].f; play(S, 'knives', 5, 3, 'a boss'); ok(FT.side(S.foes[0], S.me.y, S.me.c) < 0, 'a boss too: ' + J(f) + J(S.foes[0].f)); }
// ---------- the Quarantine Dock ----------
{ const S = board([['husk', 4, 4], ['husk', 6, 5]], { hand: ['duckgun', 'rime', 'knives', 'knives'], r: { x_marsh_gate: 1 } }); S.foes[0].st.poison = 20; S.foes[1].st.poison = 20; play(S, 'duckgun', 4, 4, 'far'); eq([lost(S), pois(S)], [[61, 0], [20, 20]], 'the Poison bites and stays'); play(S, 'rime', 4, 4, 'again'); eq(lost(S), [106, 0], 'every time'); play(S, 'knives', 6, 5, 'near'); eq(lost(S), [106, 4], 'not when he is near'); }
{ const S = board([['husk', 5, 4]], { hand: ['knives'], r: { x_marsh_gate: 1 } }); play(S, 'knives', 5, 4, 'its own'); eq([lost(S), pois(S)], [[4], [3]], 'not what the card itself brings'); }
{ const S = board([['husk', 4, 4], ['husk', 0, 0]], { hand: ['duckgun'], r: { x_marsh_gate: 1, pdraw: 1 } }); S.foes[0].st.poison = 20; S.foes[0].hp = 45; S.breath = 1; play(S, 'duckgun', 4, 4, 'dies of it'); eq([S.foes[0].hp, S.breath], [0, 1], 'and it counts as Poison that kills'); }
// ---------- the Blind Alley ----------
{ const S = board([['husk', 7, 4, [-1, 0]], ['husk', 7, 5, [-1, 0]], ['husk', 7, 3]], { hand: ['gut', 'gut', 'gut', 'gut'], r: { x_gate_stairs: 1 } }); S.foes[0].hp = 20; S.foes[1].hp = 50; S.breath = 2;
  play(S, 'gut', 7, 4, 'one in the back'); eq([S.foes[0].hp, S.breath, FT.cost(S, S.hand[0])], [0, 1, 0], 'the next one is free'); play(S, 'gut', 7, 5, 'then the next'); eq([S.foes[1].hp, S.breath, FT.cost(S, S.hand[0])], [0, 1, 1], 'it lands twice, and once a turn is all'); }
{ const S = board([['husk', 7, 4], ['husk', 7, 5]], { hand: ['gut', 'gut'], r: { x_gate_stairs: 1 } }); S.foes[0].hp = 5; play(S, 'gut', 7, 4, 'from the front'); eq(FT.cost(S, S.hand[0]), 1, 'not from the front'); }
{ const S = board([['husk', 7, 4, [-1, 0]], ['husk', 0, 0]], { hand: ['gut', 'coat'], r: { x_gate_stairs: 1 } }); S.foes[0].hp = 5; play(S, 'gut', 7, 4, 'last of the turn'); ends(S, 'unused'); eq(S.alley, 0, 'it is gone with the turn'); }
// ---------- doors ----------
for (const [w, k] of [['marsh', 3], ['gate', 3]]) { const W = WARDS.find(q => q.id === w); eq(W.o.length, k, w + ' has its doors'); for (const r of W.o) ok(RULES[r].small && (ruleText(r).endsWith('Once a turn.') || RULES[r].on === 'fight') && !/undefined/.test(ruleText(r)), r + ': ' + ruleText(r)); }
{ const S = board([['husk', 6, 4]], { hand: ['knives'], r: { o_reeds: 1 } }), f = S.free; play(S, 'knives', 6, 4, 'reeds'); eq(S.free, f === 0 ? 1 : 1, 'a free square'); }
{ const S = board([['husk', 7, 4], ['husk', 6, 4]], { hand: ['gut'], r: { o_air: 1, o_less: 1 } }); S.foes[0].hp = 5; play(S, 'gut', 7, 4, 'a kill'); eq([pois(S)[1], S.me.g], [2, 3], 'air and Guard'); }
{ const S = board([['husk', 7, 4]], { r: { o_food: 1 } }); S.breath = 0; ends(S, 'hurt'); ok(S.foes[0].st.poison > 0 || lost(S)[0] > 0, 'whoever hurts you'); }
{ const S = board([['husk', 4, 4]], { r: { o_key: 1 } }); S.foes[0].mv = 1; ends(S, 'short'); ok(S.foes[0].st.exposed > 0, 'falls short of you'); }
{ const a = board([['husk', 1, 1]], { quiet: 1 }), b = board([['husk', 1, 1]], { quiet: 1, r: { o_latch: 1 } }); for (const S of [a, b]) FT.wake(S, 0, 'near'), FT.wake(S, 0, 'near'); eq(b.hand.length + (b.owe || 0) - a.hand.length - (a.owe || 0), 1, 'a card as it begins'); }
// ---------- words: every card with every rig and every line, and lifted by its crossings ----------
{ const S = board([['husk', 4, 4]], { hand: NEW }); S.foes[0].st.poison = 6;
  const say = (c, m) => { const t = FT.text(S, c); ok(!/[{}?]|undefined|NaN/.test(t) && !/1 times/.test(t), m + ': ' + t); return t; };
  for (const id of NEW) { const L = Object.keys(GEAR.PATCH).filter(k => GEAR.PATCH[k].card === id); ok(L.length === 4, id + ' has four lines'); if (process.env.SAY) console.log('\n' + CARDS[id].n + ': ' + say(FT.make(id), id));
    for (const l of L) { const c = FT.make(id, [], [GEAR.PATCH[l].m]), t = say(c, l); if (process.env.SAY) console.log('   ', GEAR.PATCH[l].d, '|', c.cost, t); }
    for (const r in RIGS) if (RIGS[r].ok(FT.make(id))) { const c = FT.make(id, [r]), t = say(c, id + ' ' + r); if (process.env.SAY) console.log('   ', RIGS[r].n, '|', t); }
    ok(CARDS[id].rung && CARDS[id].cost <= 2 && WORKS.marsh.ok(CARDS[id]) + WORKS.stairs.ok(CARDS[id]) + WORKS.gate.ok(CARDS[id]) >= (id === 'duckgun' ? 1 : 2), id + ' belongs'); } }
for (const w of CLASSW.stalker) ok(NEW.concat('knives', 'slipby', 'coat', 'gut', 'decoy', 'murk', 'behind', 'callin', 'lampout').filter(k => WORKS[w].ok(CARDS[k])).length >= 4, w + ' has cards of his');
for (const x of CX) { const C = CROSS.find(q => q.id === x); ok(C.s && !/TODO/.test(C.n + C.s + RULES[x].d), x + ' is written');
  const r = { [x]: 1 }, st = [C.a, C.b].map(w => WARDS.find(q => q.id === w).r[1]); for (const k of st) r[k] = 1;
  const cards = Object.fromEntries(['knives', 'gut', 'duckgun', 'eeltrap', 'nosaw', 'drop'].map(k => [k, FT.make(k)])), v = cards.nosaw.v, L = GEAR.works(r, cards, { life: 100 }), q = L.find(q => q.w === x); ok(q && q.at === 1, x + ' works again: ' + J(q)); if (x !== 'x_marsh_gate') ok(cards.nosaw.v >= v * 2.5, x + ' lifts'); }
{ const c = FT.make('drop'), S = board([['husk', 5, 4]], { hand: ['drop'] }); S.foes[0].st.poison = 10; const K = { drop: c, knives: FT.make('knives'), callin: FT.make('callin') }; GEAR.works({ brew: 1, pspread: 1, pweak: 1 }, K, { life: 1 }); S.K.cards.drop = c; const t = FT.text(S, c); play(S, 'drop', 5, 4, 'lifted'); eq(lost(S)[0], +t.match(/: (\d+)\./)[1], 'the figure on it is what it takes: ' + t); }
for (const w of GEAR.PICKS.stalker) for (const k of w) ok(CARDS[k], k);
ok(GEAR.NAMED[80].r.x_marsh_gate && GEAR.itemName(GEAR.named(80, 9)) === 'Yellow Jack', 'Yellow Jack');
console.log(n, 'checks', bad ? bad + ' failed' : 'all well'); process.exitCode = bad ? 1 : 0;
