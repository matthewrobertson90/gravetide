// 15.0, the Wakekeeper: five cards, three crossings, six doors, each by hand on a board; the copy, what a look says, the words. node tests/fifteen_binder.js
Object.assign(globalThis, require('../endgame.js'), require('../might.js'), require('../aims.js'));
let bad = 0, n = 0; const J = JSON.stringify, ok = (c, m) => { n++; if (!c && ++bad < 25) console.log('BAD', m); return c; }, eq = (a, b, m) => ok(J(a) === J(b), `${m}: ${J(a)} not ${J(b)}`);
const FLAT = Array(10).fill('.........').join(' '), NEW = ['handbell', 'stitch', 'broth', 'reckon', 'highwater'], X3 = ['x_parish_bell', 'x_bell_infirm', 'x_infirm_parish'];
// amounts of 10 and 100 life, so that what a card says is what it does
const board = (foes, o = {}) => {
  const Q = SHORE.scene(FLAT.split(' ')), h = GEAR.fresh('binder'); h.lvl = 20; h.deck = GEAR.cardsOf('binder', 50).slice(0, 6);
  const K = GEAR.kit(h); K.r = o.r || {}; K.hooks = FT.hooks(K.r); Object.assign(K.s, { life: 60, strike: 10, guard: 10, craft: 10 }); Object.assign(K.ps, { life: 10, strike: 10, guard: 10 }); for (const c of o.hand || []) K.cards[c] = FT.make(c, o.rigs || [], o.lines || []);
  const w = { h: 10, w: 9, rows: 10, g: Q.g, hatch: Q.hatch, kegs: Q.kegs, top: 0, gate: -1, tier: 8, L: 1, B: 1, me: [8, 4], things: [], d: {}, mend: 0, packs: [{ i: 0, y0: 0, y1: 9, order: null, act: null, meet: 0, waves: [], mem: foes.map(([k, y, c]) => ({ k, y, c })) }] };
  const S = FT.begin(K, w, 5); S.pals = []; FT.wake(S, 0, 'near'); S.call = null;
  for (const e of S.foes) { e.hp = e.max = o.hp || 1000; e.foot = 0; e.mv = 0; e.st = {}; e.g = 0; }
  for (const [y, c, m] of o.pals || []) S.pals.push({ id: 'p' + ++S.eid, side: 'us', pal: 1, dead: 1, k: 'husk', n: 'Ada', y, c, s: 1, hp: 11, max: 11, g: 0, st: {}, f: [-1, 0], int: null, oaths: [], ...m });
  S.me.st = {}; S.me.g = 0; S.me.max = 60; S.me.hp = 60; S.breath = 9; S.nodin = 1; S.cnt = {}; S.nc = 0; S.used = []; S.tmight = 0; S.bled = 0; S.hand = (o.hand || []).map((id, i) => ({ id, u: 100 + i })); S.ev = []; return S;
};
const flat = S => J({ ...S, K: 0, w: 0, ev: 0 }), took = (S, i) => 1000 - S.foes[i].hp, ev = (S, t) => S.ev.filter(e => e.t === t);
// every play: the look says what then happens and touches nothing
const play = (S, id, at) => {
  const i = S.hand.findIndex(k => k.id === id), A = FT.aims(S, i), a = at ? A.find(a => a.y === at[0] && a.c === at[1]) : A[0]; if (!ok(a, id + ' has an aim')) return S;
  const was = flat(S), L = FT.look(S, i, a), hp = Object.fromEntries([S.me, ...S.foes, ...S.pals].map(u => [u.id, u.hp + u.g])); eq(flat(S), was, id + ': a look touches nothing');
  ok(FT.play(S, i, a), id + ' is played'); for (const e of S.foes) eq(L.find(x => x.id === e.id)?.d || 0, hp[e.id] - e.hp - e.g, id + ': the look is true for ' + e.id); return S;
};
const N3 = [['husk', 7, 3], ['husk', 7, 4], ['husk', 7, 5]];

// ---------- cards ----------
{ const S = play(board([...N3, ['husk', 9, 4]], { hand: ['handbell'] }), 'handbell', [7, 4]); eq([0, 1, 2, 3].map(i => took(S, i)), [6, 6, 6, 0], 'Hand Bell: the three in front'); eq(S.me.st.might, 3, 'and Might for each');
  const T = play(board([N3[1]], { hand: ['handbell'] }), 'handbell', [7, 4]); eq(T.me.st.might, 1, 'one for one'); }
{ const S = board([N3[0], N3[1], N3[2], ['husk', 9, 3], ['husk', 9, 4]], { hand: ['handbell'], lines: [GEAR.PATCH.p_handbell1.m] }); play(S, 'handbell'); eq([took(S, 4), S.me.st.might], [6, 3], 'all the way round, never more than three Might'); }
{ const S = board([N3[1]], { hand: ['stitch'] }); S.me.hp = 40; S.bled = 9; play(S, 'stitch'); eq([S.me.hp, S.bled, S.me.g], [45, 4, 13], 'Stitch It Up: half of nine, and what is left over is less'); }
{ const S = board([N3[1]], { hand: ['stitch'] }); S.me.hp = 40; play(S, 'stitch'); eq(S.me.hp, 40, 'nothing lost, nothing won: waiting heals nobody'); }
{ const S = board([N3[1]], { hand: ['stitch', 'broth'] }), h = S.me.hp; play(S, 'broth'); eq([h - S.me.hp, S.bled], [6, 6], 'what he pays counts as lost'); play(S, 'stitch'); eq(S.me.hp, h - 3, 'and is won back'); }
{ const S = board([['husk', 7, 4]], { hand: ['stitch'] }); S.bled = 7; S.breath = 0; FT.end(S); const lost = S.hurt; ok(lost > 0, 'he was struck'); eq(S.bled, lost, 'only what was lost since the last turn ended'); const h = S.me.hp, g = S.hand.findIndex(k => k.id === 'stitch'); if (ok(g >= 0, 'kept')) { FT.play(S, g, FT.aims(S, g)[0]); eq(S.me.hp - h, Math.ceil(lost / 2), 'half of a real blow'); } }
{ const S = board([['husk', 0, 0]], { hand: ['broth'], pals: [[7, 4, { hp: 3 }], [1, 8]] }); play(S, 'broth'); eq([S.me.hp, S.pals.map(p => [p.hp, p.g]), S.breath], [54, [[8, 7], [11, 7]], 9], 'Something Warm: wherever they stand, for no breath'); S.me.hp = 3; S.hand = [{ id: 'broth', u: 9 }]; play(S, 'broth'); eq(S.me.hp, 1, 'never his last'); }
for (const [P, v] of [[[], 7], [[[4, 4]], 11], [[[4, 4], [5, 3]], 14], [[[4, 4], [5, 3], [4, 5]], 18], [[[8, 5]], 7]]) { const S = play(board([['husk', 5, 4]], { hand: ['reckon'], pals: P }), 'reckon', [5, 4]); eq(took(S, 0), v, `Dead Reckoning with ${P.length}`); }
{ const S = play(board([['husk', 5, 4]], { hand: ['reckon'], pals: [[7, 4]], lines: [GEAR.PATCH.p_reckon1.m] }), 'reckon', [5, 4]); eq(took(S, 0), 11, 'counts within two squares'); }
for (const [h, v] of [[60, 5], [30, 5], [29, 10]]) { const S = board(N3, { hand: ['highwater'] }); S.me.hp = h; play(S, 'highwater'); eq([took(S, 1), S.me.g], [v, 12], 'High Water at ' + h); }

// ---------- crossings ----------
{ const r = { x_parish_bell: 1 }, S = board(N3, { hand: ['handbell', 'handbell', 'handbell'], r, pals: [[6, 4]] }); play(S, 'handbell', [7, 4]); eq(ev(S, 'mswing').length, 1, 'the Lychgate: Might, and the dead strike'); play(S, 'handbell', [7, 4]); play(S, 'handbell', [7, 4]); eq(ev(S, 'mswing').length, 2, 'twice a turn');
  const T = board(N3, { hand: ['handbell'], r, pals: [[1, 1]] }); play(T, 'handbell', [7, 4]); eq([ev(T, 'mswing').length, T.cnt._rung], [0, undefined], 'nobody in reach: not counted'); FT.end(T); const U = board(N3, { hand: ['handbell'], pals: [[6, 4]] }); play(U, 'handbell', [7, 4]); eq(ev(U, 'mswing').length, 0, 'not without the stone');
  const V = board(N3, { r, pals: [[6, 4]] }); FT.give(V, V.me, 'might', 2); eq(ev(V, 'mswing').length, 0, 'only in his own turn'); const W = board(N3, { r: { ...r, mkill: 1 }, hand: ['handbell'], pals: [[6, 4]], hp: 5 }); play(W, 'handbell', [7, 4]); ok(!W.foes.some(e => e.hp > 0), 'kills, Might and strikes end somewhere'); }
{ const r = { x_bell_infirm: 1 }, S = board(N3, { hand: ['handbell', 'handbell', 'stitch', 'stitch'], r }); play(S, 'handbell', [7, 4]); eq([took(S, 1), S.me.hp, S.lentB, S.bled], [12, 54, 6, 0], 'the Barber Surgeon: twice as hard for a tenth'); S.me.st = {}; play(S, 'handbell', [7, 4]); eq([took(S, 1), S.me.hp], [18, 54], 'the first only'); play(S, 'stitch'); eq([S.me.hp, S.lentB], [60, 0], 'a Guard card gives it back'); play(S, 'stitch'); eq(S.me.hp, 60, 'once');
  const T = board(N3, { hand: ['highwater', 'stitch'], r }); T.me.hp = 33; play(T, 'highwater'); eq([took(T, 1), T.me.hp], [20, 27], 'it takes him under half first, and does not pay for itself'); play(T, 'stitch'); eq(T.me.hp, 33, 'the next one does'); { const Z = board([['husk', 7, 4]], { hand: ['handbell', 'stitch'], r }); play(Z, 'handbell', [7, 4]); Z.breath = 1; Z.S0 = Z.hurt; FT.end(Z); eq([Z.lentB, Z.me.hp], [0, 54 - Z.hurt], 'after his turn it is gone'); }
  const U = board(N3, { hand: ['handbell'], r }); U.me.hp = 4; play(U, 'handbell', [7, 4]); eq([U.me.hp, U.lentB, took(U, 1)], [1, 3, 12], 'never his last'); const V = board([N3[1]], { hand: ['handbell'], r, hp: 5 }); play(V, 'handbell', [7, 4]); eq([V.over || V.quiet, V.me.hp], [1, 60], 'the end of the fight gives it back');
  const W = board(N3, { hand: ['toll', 'handbell'], r, pals: [[6, 4]] }); play(W, 'toll', [7, 4]); eq(took(W, 1), 6 + 8, 'his blow (theirs comes from behind) is doubled, not theirs'); }
{ const r = { x_infirm_parish: 1 }, S = board([['husk', 5, 4]], { hand: ['toll', 'shroud'], r, pals: [[6, 4, { g: 9 }]] }); play(S, 'toll', [5, 4]); eq([took(S, 0), S.pals[0].g], [3 + 2 * (4 + 3), 6], 'the Dead House: a third of nine, and that is spent'); const T = board([['husk', 5, 4]], { hand: ['toll'], pals: [[6, 4, { g: 9 }]] }); play(T, 'toll', [5, 4]); eq(took(T, 0), 3 + 2 * 4, 'not without the stone'); }

// ---------- doors ----------
{ const S = board(N3, { hand: ['reckon', 'reckon'], r: { o_rope: 1 } }); play(S, 'reckon', [7, 4]); eq(S.me.st.might, 1, 'Hand on the Rope'); play(S, 'reckon', [7, 4]); eq(S.me.st.might, 1, 'once'); FT.end(S); eq(S.me.st.might, undefined, 'until his next turn'); }
{ const S = board([['husk', 0, 0]], { r: { o_swing: 1 }, hand: ['broth', 'broth', 'broth'] }); for (let i = 0; i < 3; i++) play(S, 'broth'); eq(S.me.g, 4, 'Back Swing'); }
{ const S = board([N3[1]], { r: { o_sill: 1 } }); S.me.g = 50; FT.end(S); eq(S.me.st.might, 1, 'Stone Sill'); }
{ const S = board([['husk', 0, 0]], { r: { o_basin: 1 }, hand: ['shroud', 'shroud'] }); S.me.hp = 40; S.bled = 10; play(S, 'shroud'); play(S, 'shroud'); eq([S.me.hp, S.bled], [43, 7], 'Clean Basin'); }
{ const S = board([N3[1]], { r: { o_salts: 1, o_draught: 1 } }); S.breath = 0; FT.end(S); ok(S.hurt > 0 && S.free === 2, 'Smelling Salts: ' + S.free); ok(S.foes[0].st.weak > 0, 'Bitter Draught'); }

// ---------- where they belong, words, things ----------
eq(NEW.map(id => ['parish', 'bell', 'infirm'].filter(w => WORKS[w].ok(CARDS[id])).length), [1, 1, 2, 2, 2], 'three of them belong to two places'); for (const w of ['parish', 'bell', 'infirm']) { const L = GEAR.cardsOf('binder', 50).filter(id => WORKS[w].ok(CARDS[id])); ok(L.length > (WORKS[w].n || WORKS.n)[1], `${w} has cards enough: ${L}`); }
const S0 = K => ({ K, me: { g: 0, st: {} } }), BADW = /undefined|NaN|\?|\{|\d\.\d|—/;
for (const id of NEW) { const h = GEAR.fresh('binder'); h.lvl = 50; for (const r of [[], ...Object.keys(RIGS).filter(k => RIGS[k].ok(CARDS[id])).map(k => [k])]) for (const l of [null, ...Object.keys(GEAR.PATCH).filter(k => GEAR.PATCH[k].card === id)]) { const K = GEAR.kit(h), c = FT.make(id, r, l ? [GEAR.PATCH[l].m] : []), t = FT.text(S0(K), c); ok(!BADW.test(t), `${id} ${r} ${l}: ${t}`); if (c.guard) ok(/Guard/.test(t), `${id} ${r} ${l} does not name its Guard: ${t}`); if (c.aim !== 'self' || c.area) { const S = board(N3, { hand: [id], rigs: r, lines: l ? [GEAR.PATCH[l].m] : [], pals: [[6, 4]] }); for (let i = 0; i < 1; i++) play(S, id); } } }
{ const S = board([N3[1]], { hand: ['stitch'] }); S.bled = 9; ok(/Now 5\./.test(FT.text(S, S.K.cards.stitch)), 'Stitch It Up says how much it is now'); }
for (const r of [...X3, ...WARDS.find(w => w.id === 'bell').o, ...WARDS.find(w => w.id === 'infirm').o]) { ok(RULES[r].n && !BADW.test(ruleText(r)), r + ': ' + ruleText(r)); ok(GEAR.TREE.filter(q => q.r === r).length === 1, r + ' stands in the tree once'); }
for (const c of CROSS.filter(c => c.cls === 'binder')) { ok(!/TODO/.test(c.n + c.s) && c.s, c.id + ' has a name'); const h = GEAR.fresh('binder'); h.lvl = 40; h.deck = NEW.concat('shroud'); const K = GEAR.kit(h, { r: { [c.r]: 1, ...Object.fromEntries([...WARDS.find(w => w.id === c.a).r.slice(1, 4), ...WARDS.find(w => w.id === c.b).r.slice(1, 4)].map(k => [k, 1])) } }); eq(K.wk.find(q => q.w === c.id)?.at, 2, c.n + ' works in full'); }
{ const h = GEAR.fresh('binder'); h.lvl = 20; h.gear.helm = GEAR.named(81, 9); ok(GEAR.kit(h).r.x_bell_infirm === 1, 'the Barber’s Basin carries the crossing'); }
eq(FT.copy(Object.assign(board([N3[1]]), { lentB: 4, bled: 3 })).lentB, 4, 'the copy has it');
console.log(n, 'checks', bad ? bad + ' failed' : 'all well'); process.exitCode = bad ? 1 : 0;
