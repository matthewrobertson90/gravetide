'use strict';
// GRAVETIDE - the Wakekeeper: the dead, the bodies they are raised from, and the Toll. No DOM in here. Loaded after world.js.
// The rules in plain words
//   Few, strong and mortal: 3 of your dead at most, 4 from level 14, 5 from level 34, never more than 6. One who falls is gone, and leaves a body.
//   Raise what fell: a monster you kill leaves a body. Raise Husk on it and he gets up there, and strikes the way that monster did.
//   The Toll: when your own card hits a monster, each of your dead who can get to it goes and strikes it. Once a turn each.
//   Orders: one of them a turn does as he is told for nothing. All on it sends everybody who can get there, for 1 breath. One blow each a turn: whoever answered the Toll takes no order, and whoever was ordered does not answer it.
//   Whoever gets up from a body strikes at once, for half.
//   Raise a body when you have as many as you can lead, and the one with the fewest kills lies down to make room, but never one you raised this turn.
//   Lay to rest: at your limit, Raise on one of your own: he goes off, and gets up again with one blow left in him and half his kills. If he had only one left, he stays down.
//   He takes it for you: a blow that lands on one of yours never catches you in passing. It costs him one of the blows he can stand.
//   The First Name: you start a map with one of them beside you, and the best who lives through it comes along to the next.
// Rules about bodies, shapes and orders hold for anybody who raises the dead. The Toll, the names and the First Name need f_named, which only this class has.
//
// EVENTS for the screen
//   { t: 'bodies', L: [{ id, y, c, ty, name? }] }   the whole list, whenever it changes (window squares). ty is a kind of monster, or 'name' for one of your own who fell
//   { t: 'body', id, y, c, on, ty, name }            the same, one at a time: it appears (on 1) or goes (on 0)
//   { t: 'mup', eid, id, y, c, n, as, st, hp, max }  as: the monster whose body he got up from. Draw him as that monster in the pale colour of the dead
//   { t: 'mmove', ..., toll: 1 }                     he runs to answer the Toll
//   { t: 'mhit', ..., heal: 1 }                      he has his strength back
//   { t: 'rank', eid, n, rank }                      5, 10 or 20 kills. rank 1 to 3
//   { t: 'fx', k: 'toll', y, c, n }                  one bell stroke on the monster: n of your dead are coming
//   { t: 'fx', k: 'blow', y, c, st, cells, eid }     one of your dead strikes. cells: the squares he strikes
//   { t: 'fx', k: 'rest', y, c, n }                  laid to rest: he goes off, every square round him
//   { t: 'fx', k: 'song', y, c, n }                  a singer sings n times
//   { t: 'fx', k: 'eat', y, c, eid, n }              a hound eats a body. n: how many in this map
//   { t: 'fx', k: 'firstname', y, c, eid, n, kills } he was with you on the last map
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
const DEAD = (() => {
  const X = {}, P = Combat.prototype, { gap, DIR, on, solid } = BOARD, key = (y, c) => y * COLS + c, cheb = (y, c, a, b) => Math.max(Math.abs(y - a), Math.abs(c - b));
  // toll, auto, rest, song: shares of his strike. reach: how far off a body may lie. bodies: how many lie at once. rank: kills. keep: kills a First Name brings along
  const T = X.T = { toll: .5, auto: .15, rest: .5, song: .38, sung: 3, reach: 3, bodies: 4, rank: [5, 10, 20], again: .5, keep: 10, keep2: 25, meat: 10, rise: .5, tired: .5, stand: 1, rare: 1.8, king: 3, ward: 4 };
  // how each kind of monster strikes when it is yours. m: share of a strike on each one it hits
  const SHAPE = X.SHAPE = { jab: { m: 1, d: 'strikes one monster next to him' }, lunge: { m: .9, d: 'strikes 2 squares in a line' }, around: { m: .65, d: 'strikes everything round him' }, arc: { m: .8, d: 'strikes three in front of him' }, shot: { m: .8, d: 'strikes along a line at any distance' }, cross: { m: .65, d: 'strikes a cross up to 3 squares away' } };
  const AS = { hook: 'shot', drop: 'shot', square: 'cross', roll: 'lunge', boom: 'around' };
  const shapeOf = X.shapeOf = ty => { const s = INTENT[ty]?.st || 'jab'; return SHAPE[s] ? s : AS[s] || 'jab'; };
  const isM = I => !!I && I.kind === 'skill' && I.minion, raiser = C => isM(C.K.main) ? C.K.main : isM(C.K.second) ? C.K.second : null, live = C => [...C.ents.values()].filter(e => e.hp > 0);
  const sings = m => m.id === 'bonechoir', eats = m => m.id === 'pyrehound', shapes = m => m.sts || ['jab'];
  const rank = X.rank = m => T.rank.filter(n => m.k >= n).length, TOUGH = ['stone', 'warded', 'veil'];
  const stand = (C, m) => m.king ? 1 : T.stand + (C.S.f_named && m.k >= T.rank[0] ? 1 : 0) + (C.S.blows || 0) + (m.rare ? 2 : 0) + (m.mods?.some(k => TOUGH.includes(k)) ? 2 : 0);
  const pace = X.pace = (C, m) => m.king ? 1 : (C.K[m.s]?.sk.msp || 2) + (m.mods?.includes('swift') ? 2 : 0);
  X.places = C => C.minions.reduce((a, m) => a + (m.king ? 0 : m.rare ? 2 : 1), 0);

  // ================= how one of them strikes =================
  // which way a straight line runs from him to e within n squares, or null
  const lineTo = (C, m, e, n) => { for (const [vy, vx] of DIR) for (let s = 1; s <= n; s++) { const y = m.y + vy * s, c = m.c + vx * s; if (!on(y, c) || C.grid[y][c] === ROCK) break; const w = C.grid[y][c]; if (w === e.id) return [vy, vx]; if (w > 0 || w <= -10 && w !== m.eid) break; } return null; };
  // the monsters he would hit going for e in shape st, or null when e is out of his reach. He never touches a pack that sleeps, unless e is one of them
  const hits = (C, m, e, st) => {
    const g = gap(e, m.y, m.c), k = SHAPE[st].m, ok = x => !x.slp || x.pk === e.pk, near = (y, c) => live(C).filter(x => gap(x, y, c) <= 1 && ok(x));
    if (st === 'jab') return g <= 1 ? [[e, k]] : null; if (st === 'around') return g <= 1 ? near(m.y, m.c).map(x => [x, k]) : null;
    if (st === 'arc') return g <= 1 ? [[e, k], ...near(m.y, m.c).filter(x => x !== e && gap(x, e.y, e.c) <= 1).slice(0, 2).map(x => [x, k])] : null;
    if (st === 'cross') return g <= 3 ? [[e, k], ...near(e.y, e.c).filter(x => x !== e && (x.y === e.y || x.c === e.c)).map(x => [x, k])] : null;
    if (st === 'shot') return lineTo(C, m, e, 9) ? [[e, k]] : null;
    const d = lineTo(C, m, e, 2), o = new Set([e]); if (!d) return g > 1 ? null : [[e, k]]; for (let s = 1; s < 3; s++) { const x = C.at(m.y + d[0] * s, m.c + d[1] * s); if (x && x.hp > 0 && ok(x)) o.add(x); } return [...o].map(x => [x, k]);
  };
  // with two shapes he uses the one that hits most
  const how = (C, m, e) => { if (!e || e.hp <= 0) return null; if (sings(m)) return gap(e, m.y, m.c) <= 3 ? { st: 'jab', L: [[e, 1]] } : null; let b = null, bv = 0; for (const st of shapes(m)) { const L = hits(C, m, e, st), v = L ? L.reduce((a, x) => a + x[1], 0) : 0; if (v > bv) { bv = v; b = { st, L }; } } return b; };
  X.reach = (C, m, e) => !!how(C, m, e);
  const might = X.might = (C, m) => (C.S.f_named ? 1 + Math.min(100, m.k * 4) / 100 : 1) * CREWB.lead(C, m) * (m.rare ? T.rare : 1) * (m.king ? T.king : 1) * (eats(m) ? 1 + (C.S.f_meat ? .2 : .1) * (C.meat || 0) : 1) * (m.risen === C.turn ? 1 + (C.S.raised || 0) / 100 : 1);
  // what the state of a monster adds, and what one of them will do to it in one go, as it will be shown
  const onto = (C, e) => e.slp || e.fresh ? 1 + (C.S.slpM || 0) / 100 : 1, does = (C, m, e, f = 1) => IT.armoured(e, C.expect(C.K[m.s], e, 1) * might(C, m) * SHAPE[shapes(m)[0]].m * onto(C, e) * f), restK = C => (C.S.f_burial ? 1 : T.rest) * (1 + (C.S.restP || 0) / 100);
  const front = (C, m, d) => [7, 0, 1].map(i => DIR[(d + i) % 8]).map(([a, b]) => [m.y + a, m.c + b]).filter(p => on(...p));
  const cellsOf = (C, m, e, st) => {
    const [y, c] = C.pos(e).map(Math.round); if (st === 'around') return DIR.map(([a, b]) => [m.y + a, m.c + b]).filter(p => on(...p)); if (st === 'arc') return front(C, m, BOARD.dirTo(m.y, m.c, y, c)); if (st === 'cross') return [[y, c], [y - 1, c], [y + 1, c], [y, c - 1], [y, c + 1]].filter(p => on(...p));
    const d = (st === 'lunge' || st === 'shot') && lineTo(C, m, e, st === 'shot' ? 9 : 2); if (!d) return [[y, c]]; const o = []; for (let s = 1; s < (st === 'shot' ? 9 : 3); s++) { const a = m.y + d[0] * s, b = m.c + d[1] * s; if (!on(a, b)) break; o.push([a, b]); if (st === 'shot' && C.grid[a][b] === e.id) break; } return o;
  };
  X.blow = (C, m, e, f = 1) => {
    const I = C.K[m.s], W = I && !C.over ? how(C, m, e) : null; if (!W) return false; const k0 = C.kills, k = f * might(C, m), all = q => { for (const [x, p] of W.L) if (x.hp > 0) C.hit(I, x, k * p * q * onto(C, x)); };
    C.emit({ t: 'proj', id: 'minion', ty: I.sk.ty, eid: m.eid, to: C.pos(e) }); C.emit({ t: 'fx', k: 'blow', y: m.y, c: m.c, st: W.st, eid: m.eid, cells: cellsOf(C, m, e, W.st) });
    all(1); if (m.mods?.includes('savage')) all(.5); if (C.S.f_named && m.k >= T.rank[2]) all(T.again); C.explosions(); C.credit(m, C.kills - k0); if (eats(m)) X.eat(C, m); C.beat(60); return true;
  };
  // a singer: n strikes, each at the weakest who is awake within 3 squares
  X.sing = (C, m, n, f) => { let any = 0; for (let i = 0; i < n && !C.over; i++) { const e = live(C).filter(e => !e.slp && gap(e, m.y, m.c) <= 3).sort((a, b) => a.hp - b.hp)[0]; if (!e) break; if (!any++) C.emit({ t: 'fx', k: 'song', y: m.y, c: m.c, n }); X.blow(C, m, e, f); } };
  X.eat = (C, m) => { for (const b of [...(C.bodies || [])]) if (b.ty !== 'name' && cheb(b.y, b.c, m.y, m.c) <= (C.S.f_meat ? 2 : 1) && (C.meat || 0) < T.meat) { C.meat = (C.meat || 0) + 1; X.unlay(C, b); C.emit({ t: 'fx', k: 'eat', y: b.y, c: b.c, eid: m.eid, n: C.meat }); if (m.hp < m.max) { m.hp++; C.emit({ t: 'mhit', eid: m.eid, hp: m.hp, heal: 1 }); } } };

  // ================= getting there =================
  // free squares he can walk to in n steps, past his friends but not past monsters. eight: corner to corner as well
  const walks = (C, m, n, eight) => { const seen = new Set([key(m.y, m.c)]), o = []; let q = [[m.y, m.c]]; for (let s = 0; s < n; s++) { const nx = []; for (const [y, c] of q) for (let i = 0; i < 8; i += eight ? 1 : 2) { const a = y + DIR[i][0], b = c + DIR[i][1]; if (!on(a, b) || seen.has(key(a, b)) || C.grid[a][b] > 0 || solid(C.grid[a][b])) continue; seen.add(key(a, b)); if (!GROUND.sticky(C, a, b)) nx.push([a, b]); if (!C.grid[a][b]) o.push([a, b]); } q = nx; } return o; };
  // how many blows are marked on each square
  const redAt = C => { const m = new Map(); for (const e of C.ents.values()) if (!e.slp && e.tel && !e.frz) for (const [y, c] of BOARD.squares(C, e)) m.set(key(y, c), (m.get(key(y, c)) || 0) + 1); return m; }, wakesOther = (C, y, c, e) => C.W && live(C).some(x => x.slp && x.pk !== e.pk && gap(x, y, c) <= WORLD.K.near);
  // the square he would strike e from, or null: where fewest blows are coming, then where he hits most, then the nearest
  const goal = X.goal = (C, m, e, red) => { if (sings(m)) return null; const y0 = m.y, c0 = m.c, R = red || redAt(C); if (gap(e, y0, c0) > pace(C, m) + 3 && !shapes(m).includes('shot')) return null; let b = null, bv = 1e9; for (const [y, c] of [[y0, c0], ...walks(C, m, pace(C, m), 1)]) { m.y = y; m.c = c; const w = how(C, m, e); if (!w || wakesOther(C, y, c, e)) continue; const v = (R.get(key(y, c)) || 0) * 3 + cheb(y, c, y0, c0) * .5 - w.L.length + (GROUND.is(C, y, c, 'fire') ? 5 : 0); if (v < bv) { bv = v; b = [y, c]; } } m.y = y0; m.c = c0; return b; };
  const go = (C, m, y, c, toll) => { if (m.y === y && m.c === c) return; C.grid[m.y][m.c] = 0; m.y = y; m.c = c; C.grid[y][c] = m.eid; C.emit({ t: 'mmove', eid: m.eid, y, c, ...(toll ? { toll: 1 } : {}) }); if (eats(m)) X.eat(C, m); };

  // ================= the Toll =================
  const rung = (C, m) => !m.down && !m.struck && !sings(m) && (m.tolled !== C.turn || C.S.f_firstname && m === C.minions[0]), twice = C => C.S.f_toll2 ? 2 : 1, peal = X.peal = C => T.toll * (1 + (C.S.toll || 0) / 100);
  // who would answer for this monster now. Kept until somebody moves, because the preview asks for every square
  X.tollers = (C, e) => { if (!C.S.f_named || !e || e.hp <= 0) return []; const k = [C.turn, C.played, C.ents.size, C.ev.length, key(C.me.y, C.me.c), ...C.minions.map(m => m.eid + ':' + key(m.y, m.c) + ':' + (m.tolled || 0))].join(); if (C.tm?.k !== k || C.tm.C !== C) C.tm = { k, C, m: new Map(), red: redAt(C) }; let L = C.tm.m.get(e.id); if (!L) C.tm.m.set(e.id, L = C.minions.filter(m => rung(C, m) && goal(C, m, e, C.tm.red))); return L; };
  X.toll = C => {
    if (!C.S.f_named || C.over) return; const H = [...(C.lastHits || [])], first = C.ents.get(C.point), A = () => [...new Set([...(H.includes(first) ? [first] : []), ...H])].filter(e => e && e.hp > 0 && C.ents.has(e.id)), e0 = A()[0]; if (!e0) return; let n = 0; const [y, c] = C.pos(e0), at = C.ev.length;
    for (const m of C.minions.filter(m => rung(C, m)).sort((a, b) => gap(e0, a.y, a.c) - gap(e0, b.y, b.c))) { if (C.over) break; if (!C.minions.includes(m)) continue; let e = null, g = null; for (const x of A()) if (g = goal(C, m, x)) { e = x; break; } if (!e) continue; m.tolled = C.turn; n++; go(C, m, ...g, 1); for (let i = 0; i < twice(C); i++) if (e.hp > 0) X.blow(C, m, e, peal(C)); }
    if (n) C.ev.splice(at, 0, { t: 'fx', k: 'toll', y, c, n });
  };
  const played0 = CREWB.played; CREWB.played = (C, I, y, c) => { if (I.kind === 'skill' && !I.minion) X.toll(C); else if (I.kind === 'rite') for (const m of C.standing()) if (sings(m)) X.sing(C, m, (1 + Math.min(T.sung, (C.bodies || []).length)) * twice(C), T.song); return played0(C, I, y, c); };
  // what a card will do, with those who answer it
  const pre0 = P.preview; P.preview = function (I, y, c) { const o = pre0.call(this, I, y, c); if (!this.S.f_named || I.kind !== 'skill' || I.minion || !this.minions.length || !o.size) return o; let e = this.at(y, c); if (!e || !o.has(e.id)) e = this.ents.get([...o.keys()][0]); if (!e) return o; for (const m of X.tollers(this, e)) o.set(e.id, o.get(e.id) + does(this, m, e, peal(this)) * twice(this)); return o; };

  // a blow that lands on one of yours does not catch you in passing: he took it for you
  const grazes0 = BOARD.grazes; BOARD.grazes = (C, e, me) => grazes0(C, e, me) && !(C.S.f_named && BOARD.squares(C, e, me).some(([y, c]) => C.minAt(y, c)));

  // ================= doing as they are told =================
  const reaches0 = CREWB.reaches; CREWB.reaches = (C, m, e) => m.crew ? reaches0(C, m, e) : X.reach(C, m, e);
  const strike0 = CREWB.strike; CREWB.strike = (C, m, e, k = 1) => { m.crew ? strike0(C, m, e, k) : X.blow(C, m, e, k); };
  const range0 = CREWB.range; CREWB.range = (C, m) => m.crew ? range0(C, m) : walks(C, m, pace(C, m), 0);
  const spent = (C, m) => m.tolled === C.turn && !(C.S.f_firstname && m === C.minions[0]); // one blow each a turn: the Toll or an order
  const tired = X.tired = (C, m) => m.tolled === C.turn ? T.tired : 1; // whoever has answered the Toll this turn has less left in him for an order
  P.actOn = function (m, e) { X.blow(this, m, e, tired(this, m)); };
  // left to himself he keeps his square, and strikes what comes to it, but not hard
  P.actMin = function (m, f = 1) { if (!this.ents.size || m.down || this.over) return; if (sings(m)) return X.sing(this, m, 1, this.ending ? T.song : f * T.song); const e = live(this).filter(e => !e.slp && X.reach(this, m, e)).sort((a, b) => a.hp - b.hp)[0]; if (e) X.blow(this, m, e, this.ending && f === 1 ? T.auto : f); };
  // everybody who can get to this monster and has not struck yet goes and strikes it
  X.ready = (C, e) => e && e.hp > 0 && !C.over ? C.standing().filter(m => !m.struck && !spent(C, m) && !sings(m) && (m.moved ? X.reach(C, m, e) : goal(C, m, e))) : [];
  // one order a turn is free. All on it costs a breath, unless there is only one to send
  const word = X.word = C => C.wordT !== C.turn; X.price = (C, L) => C.S.f_order || L.length === 1 && word(C) ? 0 : 1;
  const canBid0 = P.canBid; P.canBid = function (m) { return canBid0.call(this, m) && (m.crew || !spent(this, m) && (word(this) || !!this.S.f_order)); };
  // whom he can strike when you tell him: from where he stands, or after a walk if he has not walked yet
  X.told = (C, m, e) => X.reach(C, m, e) || !m.moved && !!goal(C, m, e); CREWB.told = (C, m, e) => m.crew || sings(m) ? CREWB.reaches(C, m, e) : X.told(C, m, e);
  const bid0 = P.bid; P.bid = function (eid, id) { const m = this.unit(eid), e = this.ents.get(id); if (!m || m.crew) return bid0.call(this, eid, id); if (!this.canBid(m) || !e || e.hp <= 0 || this.halt) return false; if (!X.reach(this, m, e)) { const g = !m.moved && goal(this, m, e); if (!g) return false; m.moved = 1; go(this, m, ...g); } const ok = bid0.call(this, eid, id); if (ok) this.wordT = this.turn; return ok; };
  P.rally = function (id) { const e = this.ents.get(id), L = this.halt ? [] : X.ready(this, e), k = X.price(this, L); if (!L.length || k > this.mana) return false; this.mana -= k; if (!k) this.wordT = this.turn; this.back = null; IT.fresh(this); for (const m of L) { if (e.hp <= 0 || this.over) break; if (!this.minions.includes(m)) continue; const g = m.moved ? X.reach(this, m, e) && [m.y, m.c] : goal(this, m, e); if (!g) continue; if (g[0] !== m.y || g[1] !== m.c) m.moved = 1; go(this, m, ...g); m.struck = 1; X.blow(this, m, e, tired(this, m)); } IT.plan(this); this.after(); return true; };

  // ================= bodies =================
  const told = C => C.emit({ t: 'bodies', L: (C.bodies || []).map(b => ({ id: b.id, y: b.y, c: b.c, ty: b.ty, ...(b.name ? { name: b.name } : {}) })) });
  // the list and what is in it are never changed in place: a bot that thinks ahead shares them with the real fight
  X.lay = (C, b) => { for (const q of (C.bodies || []).filter(q => q.y === b.y && q.c === b.c)) X.unlay(C, q, 1); b.id = C.bodyN = (C.bodyN || 0) + 1; C.bodies = [...(C.bodies || []), b]; while (C.bodies.length > (C.S.f_spade ? 8 : T.bodies)) X.unlay(C, C.bodies[0], 1); C.emit({ t: 'body', id: b.id, y: b.y, c: b.c, on: 1, ty: b.ty, name: b.name }); told(C); };
  X.unlay = (C, b, still) => { if (!C.bodies.includes(b)) return; C.bodies = C.bodies.filter(q => q !== b); C.emit({ t: 'body', id: b.id, y: b.y, c: b.c, on: 0 }); if (!still) told(C); };
  const kill0 = P.kill; P.kill = function (e, I, o) { if (!e.boss) this.lastTy = e.ty; const b = { y: e.y, c: e.c, ty: e.ty, r: e.r, mods: [...e.mods] }, had = this.ents.has(e.id), boss = e.boss; kill0.call(this, e, I, o); if (!had || this.ents.has(e.id)) return; if (boss) this.beaten = { n: boss.n, ty: boss.art }; else if (raiser(this) && on(b.y, b.c)) X.lay(this, b); };
  // bodies move with the ground, and are left behind with it
  const frame0 = WORLD.frame; WORLD.frame = (C, oy, ox) => { const W = C.W, dy = W.first ? 0 : oy - W.oy, dx = W.first ? 0 : ox - W.ox; frame0(C, oy, ox); if (!C.bodies?.length || !dy && !dx) return; C.bodies = C.bodies.map(b => ({ ...b, y: b.y - dy, c: b.c - dx })).filter(b => on(b.y, b.c) && !solid(C.grid[b.y][b.c])); told(C); };
  // one of yours falls: he stays down. Raise him again and he keeps his name and half his kills
  P.fallMin = function (m) { if (this.S.f_burial && !m.king && !m.spent && this.K[m.s] && !this.over) { m.spent = 1; X.burst(this, m, restK(this)); if (!this.minions.includes(m)) return; } this.grid[m.y][m.c] = 0; const i = this.minions.indexOf(m); if (i >= 0) this.minions.splice(i, 1); this.emit({ t: 'mdown', eid: m.eid, n: m.n, gone: 1 }); this.emit({ t: 'minions', min: this.minions.map(m => m.id) }); if (!m.king) X.lay(this, { y: m.y, c: m.c, ty: 'name', name: m.n, k: m.k, sts: m.sts, as: m.as, r: m.rare ? 2 : 0, mods: m.mods || [] }); if (m.mods?.includes('burst')) X.burst(this, m, 1); if (this.S.t_falls) this.gainMana(this.S.t_falls); CREWB.fire(this, 'fall', { m }); };
  // nobody is crushed under a boss who gets up: he steps aside
  const boss0 = P.spawnBoss; P.spawnBoss = function () { for (const m of [...this.minions]) if (!m.down && m.y < 2 && m.c > 1 && m.c < 5) CREWB.aside(this, m); return boss0.call(this); };
  const hm0 = P.hitMin; P.hitMin = function (m, big) { if (!m.crew && !m.down && this.S.f_minward) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + this.D.ward * T.ward / 100)); return hm0.call(this, m, big); };

  // ================= raising =================
  const reachB = C => T.reach + (C.S.f_spade ? 2 : 0), full = X.full = C => X.places(C) >= C.D.cap, big = (C, b) => C.S.f_coin && b.r === 2 && C.D.cap > 1, only = C => C.S.f_tone && C.minions.find(m => !m.king);
  // where this card may be played: a body (k 'body'), a free square beside you ('free'), or at your limit one of your own ('rest')
  P.raiseSpots = function (I) {
    const o = [], me = this.me; if (!isM(I)) return o; const one = only(this), up = full(this); if (I.id !== 'bonechoir') for (const b of this.bodies || []) if (cheb(b.y, b.c, me.y, me.c) <= reachB(this) && !this.grid[b.y][b.c] && (one || X.places(this) - (up ? 1 : 0) + (big(this, b) ? 2 : 1) <= this.D.cap)) o.push({ y: b.y, c: b.c, k: 'body', b });
    if (up) { for (const m of this.standing()) if (!m.king) o.push({ y: m.y, c: m.c, k: 'rest', m }); } else for (const [a, b] of DIR) { const y = me.y + a, c = me.c + b; if (on(y, c) && !this.grid[y][c] && !o.some(s => s.y === y && s.c === c)) o.push({ y, c, k: 'free' }); } return o;
  };
  // who makes room when you raise one more than you can lead: the one with the fewest kills
  X.least = C => C.standing().filter(m => !m.king).sort((a, b) => (a.born === C.turn) - (b.born === C.turn) || a.k - b.k || a.hp - b.hp)[0];
  // played at no square in particular: the nearest body, or beside you. At your limit, whoever is worst off
  const spotFor = (C, I, at) => { const L = C.raiseSpots(I), s = at && L.find(s => s.y === at[0] && s.c === at[1]), d = s => cheb(s.y, s.c, C.me.y, C.me.c); return s || !full(C) && L.filter(s => s.k === 'body').sort((a, b) => d(a) - d(b))[0] || L.filter(s => s.k === 'rest').sort((a, b) => a.m.hp - b.m.hp || a.m.k - b.m.k)[0] || null; };
  const up = (C, m) => C.emit({ t: 'mup', eid: m.eid, id: m.id, y: m.y, c: m.c, n: m.n, as: m.as, st: shapes(m)[0], hp: m.hp, max: m.max, king: m.king, rare: m.rare }), place = (C, m, y, c) => { m.y = y; m.c = c; m.max = m.hp = stand(C, m); m.down = 0; C.grid[y][c] = m.eid; up(C, m); };
  P.raise = function (m) { let b = null, bd = 1e9; const Z = live(this).filter(e => e.slp); for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!this.grid[y][c] && !Z.some(e => gap(e, y, c) <= 1)) { const d = Math.hypot(y - this.me.y + .6, c - this.me.c); if (d < bd) { bd = d; b = [y, c]; } } if (!b) { m.down = 1; return false; } place(this, m, ...b); return true; };
  // he takes up the body: its way of striking, or his old name if he was yours before
  const from = (C, m, b) => { if (eats(m) && b.ty !== 'name') { C.grid[m.y]?.[m.c] === m.eid && (C.grid[m.y][m.c] = 0); m.y = b.y; m.c = b.c; return X.eat(C, m); } X.unlay(C, b); if (b.ty === 'name') { m.n = b.name; m.k = Math.max(m.k, Math.floor(b.k / 2)); m.sts = b.sts; m.as = b.as; m.mods = b.mods; if (b.r === 2) m.rare = 1; return; } const s = shapeOf(b.ty); m.sts = C.S.f_tone && m.sts ? [...new Set([s, ...m.sts])].slice(0, 2) : [s]; m.as = b.ty; if (big(C, b)) { m.rare = 1; m.mods = b.mods.slice(0, 1); } };
  // he goes off: everything round him takes his strike
  X.burst = (C, m, f) => { const I = C.K[m.s]; if (!I) return; C.emit({ t: 'fx', k: 'rest', y: m.y, c: m.c, n: m.n }); C.emit({ t: 'boom', y: m.y, c: m.c, rad: 1.5, ty: I.sk.ty }); C.beat(90); const k = f * might(C, m); for (const e of live(C)) if (gap(e, m.y, m.c) <= 1) C.hit(I, e, k); C.explosions(); };
  const rose = (C, m, body) => { m.born = C.turn; if (body) { m.risen = C.turn; if (!C.S.t_arrive && !sings(m)) { const e = live(C).filter(e => !e.slp && X.reach(C, m, e)).sort((a, b) => a.hp - b.hp)[0]; if (e) X.blow(C, m, e, T.rise); } if (C.minions.includes(m)) CREWB.fire(C, 'risen', { m }); } if (C.S.t_arrive && !C.over) { const e = live(C).filter(e => !e.slp && X.reach(C, m, e)).sort((a, b) => a.hp - b.hp)[0]; if (e) X.blow(C, m, e, 1); } };
  P.summon = function (I) {
    this.emit({ t: 'cast', id: I.id, ty: I.sk.ty, shape: 'summon', cells: [] }); let n = 1 + I.echo + (this.S.f_firsttwice && !this.skillN ? 1 : 0) + (this.twin || 0) + IT.echo(this, I), at = this.aimAt; this.aimAt = null;
    for (; n > 0 && !this.over; n--, at = null) {
      const s = spotFor(this, I, at), one = only(this); if (one) { if (s?.k === 'body') { this.grid[one.y][one.c] = 0; from(this, one, s.b); place(this, one, s.y, s.c); rose(this, one, 1); } else { one.max = one.hp = stand(this, one); up(this, one); this.actMin(one, .5); } continue; }
      if (s?.k === 'rest') { const o = s.m, { y, c } = o; X.burst(this, o, restK(this)); if (!this.minions.includes(o) || o.down) continue; if (o.hp < 2) { o.spent = 1; this.fallMin(o); continue; } o.k = Math.floor(o.k / 2); this.grid[y][c] = 0; place(this, o, y, c); o.hp = 1; up(this, o); CREWB.fire(this, 'fall', { m: o }); continue; }
      if (full(this)) { const o = s && X.least(this); if (!o) break; if (this.S.f_spade) { X.burst(this, o, restK(this)); if (!this.minions.includes(o)) continue; } this.grid[o.y][o.c] = 0; this.minions.splice(this.minions.indexOf(o), 1); this.emit({ t: 'mdown', eid: o.eid, n: o.n, gone: 1, rest: 1 }); if (full(this)) break; } const m = this.enlist(I); this.minions.push(m); if (s) { if (s.b) from(this, m, s.b); place(this, m, s.y, s.c); } else this.raise(m); if (!m.down) rose(this, m, s?.k === 'body');
    }
    this.explosions(); this.emit({ t: 'minions', min: this.minions.map(m => m.id) });
  };
  const play0 = P.play; P.play = function (i, y, c) { const k = this.hand[i]; this.aimAt = k && this.K[k.s]?.minion ? [y, c] : null; const r = play0.call(this, i, y, c); this.aimAt = null; return r; };
  // names, kills and what they earn
  P.credit = function (m, n) { if (!n || !this.S.f_named) return; const more = (m, n) => { const r = rank(m); m.k += n; const q = rank(m); if (q > r) { if (!r) { m.max++; m.hp++; } this.emit({ t: 'rank', eid: m.eid, n: m.n, rank: q }); } if (q > 1 && !sings(m) && shapes(m).length < 2 && this.lastTy) { const s = shapeOf(this.lastTy); if (!shapes(m).includes(s)) { m.sts = [...shapes(m), s]; this.emit({ t: 'learn', eid: m.eid, n: m.n, st: s, from: this.lastTy, does: SHAPE[s].d }); } } this.emit({ t: 'named', i: this.minions.indexOf(m), eid: m.eid, n: m.n, k: m.k, more: Math.min(100, m.k * 4) }); }, a = this.minions[0]; more(m, n); if (this.S.f_firstname && a && a !== m) more(a, n); };
  // the last one awake is down: yours get their strength back
  const clear0 = WORLD.clear; WORLD.clear = C => { for (const m of C.minions) if (!m.down && m.hp < m.max) { m.hp = m.max; C.emit({ t: 'mhit', eid: m.eid, hp: m.hp, heal: 1 }); } return clear0(C); };

  // with nobody awake they walk with you, a step ahead, and keep off whoever sleeps. Orders you gave them stand until you walk again
  const gather0 = WORLD.gather; WORLD.gather = C => { const Z = live(C).filter(e => e.slp), me = C.me, D = new Map([[key(me.y, me.c), 0]]); { let q = [[me.y, me.c]]; while (q.length) { const n = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + DIR[i][0], b = c + DIR[i][1]; if (!on(a, b) || D.has(key(a, b)) || solid(C.grid[a][b])) continue; D.set(key(a, b), D.get(key(y, c)) + 1); n.push([a, b]); } q = n; } } /* the way there on foot, so nobody ends behind a wall */ for (const m of C.minions) { if (m.down || m.y < me.y && cheb(m.y, m.c, me.y, me.c) <= 1 && D.get(key(m.y, m.c)) < 3) continue; const g = C.grid[m.y][m.c]; C.grid[m.y][m.c] = 0; let b = [m.y, m.c], bd = 1e9; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!C.grid[y][c] && !Z.some(e => gap(e, y, c) <= WORLD.K.near)) { const d = Math.hypot(y - me.y + .9, c - me.c) + (y < me.y ? 0 : .7) + Math.max(0, (D.get(key(y, c)) ?? 40) - 2) * 2; if (d < bd) { bd = d; b = [y, c]; } } C.grid[m.y][m.c] = g; go(C, m, ...b); } return gather0(C); };

  // ================= the First Name =================
  const mostKills = C => C.S.f_register ? T.keep2 : T.keep;
  const st0 = P.startTurn; P.startTurn = function () {
    if (!this.turn && !this.come && this.S.f_named && isM(this.K.main)) {
      this.come = 1; const I = this.K.main, L = (Array.isArray(this.h.wake) ? this.h.wake : []).filter(w => w?.n).slice(0, this.S.f_register ? 2 : 1); if (!L.length) L.push(null); for (const w of L) { if (full(this)) break; const m = this.enlist(I); if (w) { m.n = String(w.n).replace(/[<>&]/g, '').slice(0, 30); m.k = Math.min(mostKills(this), w.k || 0); if (!eats(m) && !sings(m)) { const s = (w.sts || []).filter(s => SHAPE[s]); m.sts = s.length ? s : undefined; m.as = MON[w.as] ? w.as : undefined; } } this.minions.push(m); if (this.raise(m)) this.emit({ t: 'fx', k: 'firstname', y: m.y, c: m.c, eid: m.eid, n: m.n, kills: m.k }); }
      const q = this.h.king; if (this.S.f_king && q?.n) { const m = this.enlist(I); Object.assign(m, { n: String(q.n).replace(/[<>&]/g, '').slice(0, 40), king: 1, sts: ['around'], as: q.ty, k: 0 }); this.minions.push(m); this.raise(m); }
    } st0.call(this);
  };
  X.keep = C => { const L = C.minions.filter(m => !m.king && !m.down).sort((a, b) => b.k - a.k); C.h.wake = L.slice(0, C.S.f_register ? 2 : 1).map(m => ({ n: m.n, k: Math.min(mostKills(C), m.k), sts: m.sts || null, as: m.as || null })); if (C.S.f_king && C.beaten) C.h.king = C.beaten; };
  const win0 = P.win; P.win = function () { if (!this.over && !this.sim && !this.sim0 && this.S.f_named && isM(this.K.main)) X.keep(this); return win0.call(this); };

  // ================= for the screen =================
  const nameOf = b => b.name || MON[b.ty]?.n || 'Husk', bodyShape = b => b.ty === 'name' ? b.sts?.[0] || 'jab' : shapeOf(b.ty);
  const sig0 = P.sig; P.sig = function () {
    if (!this.S.f_named) return sig0.call(this); const R = raiser(this), h = this.hand.findIndex(k => this.K[k.s]?.minion && this.canPay(k)), S = h >= 0 ? this.raiseSpots(this.K[this.hand[h].s]) : [], have = this.hand.some(k => this.K[k.s]?.minion), can = live(this).filter(e => X.ready(this, e).length), cost = Math.max(0, ...can.map(e => X.price(this, X.ready(this, e))));
    return { k: 'named', names: this.minions.map(m => ({ n: m.n, k: m.k, more: Math.min(100, m.k * 4), eid: m.eid, hp: m.hp, max: m.max || m.hp, down: m.down || 0, rank: rank(m), as: m.as || null, st: shapes(m)[0], does: sings(m) ? 'sings when you play a rite' : shapes(m).map(s => SHAPE[s].d).join(', and '), struck: m.struck ? 1 : 0, toll: rung(this, m) ? 1 : 0 })), lim: this.D.cap, up: X.places(this), meat: this.meat || 0,
      bodies: (this.bodies || []).map(b => { const ok = S.some(s => s.b === b); return { id: b.id, y: b.y, c: b.c, n: nameOf(b), ty: b.ty, does: SHAPE[bodyShape(b)].d, cost: h >= 0 ? this.costOf(this.hand[h]) : R ? R.cost : 1, on: ok ? 1 : 0, why: ok ? '' : !have ? 'No Raise card in your hand' : h < 0 ? 'Not enough breath' : this.grid[b.y][b.c] ? 'Somebody stands on it' : `Too far away. ${reachB(this)} squares at most` }; }),
      line: `${X.places(this)} of ${this.D.cap} up`, word: word(this) || this.S.f_order ? 1 : 0, room: full(this) ? X.least(this)?.n || null : null, acts: [{ id: 'rally', n: 'All on it', s: cost ? '1 breath' : 'free', on: can.length && cost <= this.mana ? 1 : 0, why: can.length ? 'It costs 1 breath' : 'None of yours can get to a monster now', aim: can.flatMap(e => { const o = []; for (let y = 0; y < e.h; y++) for (let c = 0; c < e.w; c++) o.push([e.y + y, e.c + c]); return o; }) }] };
  };
  const act0 = P.sigAct; P.sigAct = function (id, y, c) {
    if (id === 'rally') { const e = this.at(y, c); return !!e && this.rally(e.id); }
    if (id === 'raise') { if (this.halt || this.over) return false; const i = this.hand.findIndex(k => this.K[k.s]?.minion && this.canPay(k) && this.raiseSpots(this.K[k.s]).some(s => s.y === y && s.c === c)); return i >= 0 && this.play(i, y, c); } return act0 ? act0.call(this, id, y, c) : false;
  };
  // who goes and what it does, before you press: 'rally' on a monster, 'toll' for one of your cards on it, 'rest' on one of your own
  const view0 = P.sigView; P.sigView = function (id, y, c) {
    if (id === 'rally' || id === 'toll') { const e = this.at(y, c); if (!e) return null; const L = id === 'rally' ? X.ready(this, e) : X.tollers(this, e), d = Math.round(L.reduce((a, m) => a + does(this, m, e, id === 'toll' ? peal(this) : tired(this, m)) * (id === 'toll' ? twice(this) : 1), 0)), why = L.length ? (id === 'rally' ? X.price(this, L) ? '. 1 breath' : '. Free' : '') + (e.veil ? '. His veil takes the first blow whole' : '') + (e.mods.includes('stone') ? '. Stoneclad: the shell takes part of each blow' : '') : ''; return { cells: [[y, c]], ids: L.map(m => m.eid), dmg: d, text: L.length ? `${L.length} of yours ${L.length > 1 ? 'go' : 'goes'} for it, about ${d} damage${why}` : 'None of yours can get to it' }; }
    if (id === 'rest') { const m = this.minAt(y, c); return m && !m.crew ? { cells: DIR.map(([a, b]) => [y + a, c + b]).filter(p => on(...p)), ids: live(this).filter(e => gap(e, y, c) <= 1).map(e => e.id), text: m.hp < 2 ? `${m.n} goes off and stays down` : `${m.n} goes off, and gets up again with one blow left and half his kills` } : null; } return view0 ? view0.call(this, id, y, c) : null;
  };

  // ================= for the bots =================
  const WORTH = { arc: 5, around: 4, cross: 4.5, shot: 4, lunge: 3.5, jab: 2 };
  // one thing at a time: raise the best body, call the Toll where most will answer, then send whoever has not struck. True when it did something
  X.botHint = C => {
    if (!raiser(C) || C.over || C.halt || !C.ents.size) return false; const i = C.hand.findIndex(k => C.K[k.s].minion && C.canPay(k) && C.costOf(k) <= C.mana), all = live(C), A = all.filter(e => !e.slp), Z = all.filter(e => e.slp), ml = monLife(C.map.tier), red = redAt(C), r = (y, c) => red.get(key(y, c)) || 0;
    if (i >= 0 && !full(C)) { let b = null, bv = -1e9; for (const s of C.raiseSpots(C.K[C.hand[i].s])) { if (Z.some(e => gap(e, s.y, s.c) <= 1)) continue; const v = (s.b ? 1 + (s.b.ty === 'name' ? 3 + s.b.k * .2 : WORTH[shapeOf(s.b.ty)]) : 1) - r(s.y, s.c) * 1.5 - .4 * Math.min(9, ...all.map(e => gap(e, s.y, s.c))); if (v > bv) { bv = v; b = s; } } if (b && C.play(i, b.y, b.c)) return true; }
    if (C.standing().some(m => sings(m) && A.some(e => gap(e, m.y, m.c) <= 3))) { const j = C.hand.findIndex(k => C.K[k.s].kind === 'rite' && C.canPay(k) && C.costOf(k) <= C.mana); if (j >= 0 && C.play(j, 0, 0)) return true; }
    if (C.S.f_named && C.standing().some(m => rung(C, m))) { let b = null, bv = 0; C.hand.forEach((k, i) => { const I = C.K[k.s]; if (I.kind !== 'skill' || I.minion || !C.canPay(k) || C.costOf(k) > C.mana) return; for (const e of all) for (let y = e.y; y < e.y + e.h; y++) for (let c = e.c; c < e.c + e.w; c++) { if (!C.inReach(I, y, c)) continue; let v = 0; for (const [id, d] of C.preview(I, y, c)) { const x = C.ents.get(id); if (x) v += Math.min(d, x.hp) + (d >= x.hp ? ml * (.5 + x.r * .3) + (x.tel && !x.slp ? ml * .3 : 0) : 0); } if (v > bv) { bv = v; b = [i, y, c]; } } }); if (b && C.play(...b)) return true; }
    if (A.length) { const V = (m, e) => { const d = does(C, m, e, tired(C, m)); return Math.min(d, e.hp) / ml + (d >= e.hp ? .6 : 0) + (e.tel ? .2 : 0) + e.r * .1; }; let b = null, bv = 0, one = null, ov = 0; for (const e of A) { const L = X.ready(C, e), p = X.price(C, L); if (L.length > 1 && p <= C.mana) { let d = 0; for (const m of L) d += does(C, m, e, tired(C, m)); const v = Math.min(d, e.hp) / ml + (d >= e.hp ? .6 : 0) + (e.tel ? .3 : 0) + e.r * .1; if (v > bv) { bv = v; b = e; } } for (const m of L) if (C.canBid(m)) { const v = V(m, e); if (v > ov) { ov = v; one = [m, e]; } } }
      if (one && (!b || ov > bv * .8) && C.bid(one[0].eid, one[1].id)) return true; if (b && C.rally(b.id)) return true; }
    for (const m of C.standing()) { if (m.struck || m.moved || sings(m) || !A.length || A.some(e => X.reach(C, m, e))) continue; const d = (y, c) => Math.min(...A.map(e => gap(e, y, c))) + r(y, c) * 1.2, R = CREWB.range(C, m).filter(p => !Z.some(e => gap(e, ...p) <= 1)).map(p => [p, d(...p)]).sort((a, b) => a[1] - b[1])[0]; if (R && R[1] < d(m.y, m.c) && C.send(m.eid, ...R[0])) return true; m.moved = 1; }
    if (i >= 0 && full(C) && !C.S.f_tone) { const o = X.least(C), I = C.K[C.hand[i].s], w = o && o.k < 3 && I.id === 'raisehusk' ? WORTH[shapes(o)[0]] + o.k * .5 + 1 : 99, s = C.raiseSpots(I).filter(s => s.b && s.b.ty !== 'name' && WORTH[shapeOf(s.b.ty)] > w && !r(s.y, s.c) && !Z.some(e => gap(e, s.y, s.c) <= 1))[0]; if (s && C.play(i, s.y, s.c)) return true; let b = null, bv = 1; for (const m of C.standing()) { const n = m.king || m.hp < 2 && m.k > 2 ? 0 : A.filter(e => gap(e, m.y, m.c) <= 1).length, v = n - m.k * .05 + (n && r(m.y, m.c) >= m.hp ? .8 : 0); if (v > bv) { bv = v; b = m; } } if (b) return C.play(i, b.y, b.c); }
    return false;
  };
  (globalThis.HINTS = globalThis.HINTS || {}).binder = X.botHint;
  return X;
})();
if (typeof module !== 'undefined') module.exports = globalThis.DEAD = DEAD;
// ART: until these exist the screen uses what is named after the arrow
// ART: raised men: no new pictures. `as` on mup gives the monster to draw, pale violet, eyes lit, a rope round the wrist
// ART: body: a dead monster lying flat and grey, a soft violet edge when it can be raised -> the monster's own figure, laid down and darkened
// ART: knack/graveside: a hand coming up out of wet sand, holding a hammer -> skull
// ART: Sexton's Spade: a short iron spade, blade worn to a curve, a brass bell tied to the handle -> Bone Sceptre
// ART: Ferryman's Coin: one black coin on a chain, a boat on one side -> Tooth Amulet
// ART: The Parish Register: a swollen black book held shut with rope, names on the edge of the pages -> Grave Idol
