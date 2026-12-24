'use strict';
// GRAVETIDE - the Smuggler: what is his own in a fight. No DOM in here. Loaded after world.js.
// The turn: hide a card in the crate (free next turn, 50% harder for each turn hidden), get behind them or make them look away (Blind Side, the Decoy Boy), poison them, and call the poison in.
// ----- for the screen -----
// C.sig() = { k: 'stash', line, max: places in the crate, left: free places, step: % a turn, top: most %,
//   crate: [{ u, s, st, more, ink }] put away this turn, or gone back in;  cards: the same, for hidden cards now in the hand (free to play; what is not played goes back by itself and grows),
//   blind: [ids of monsters your cards take from behind, where you stand now], pois: [{ id, d: damage a turn, left: all of it }], clouds: [[y, c, turns]] }
// C.canStow(i) 1 or why not; C.stow(i); C.unstow(u) takes back a card put away this turn. C.riteView(I, y, c) = { cells, ids, dmg: [[id, damage, kills]] } for Call It In, C.riteBest(I) its best square. RITES.x.aim says a rite wants a square; without one it finds its own.
// Events: 'stash' { cards } hidden cards back in the hand. { t: 'fx', k } with
//   stow { u, on }          a card goes into the crate (on: 1) or comes out again (0)
//   blind { id, y, c }      a card lands on somebody who is not looking
//   callin { y, c, cells, again }   the poison in these squares goes up; again: from Bill of Lading
//   lantern { y, c, ids }   the Decoy Boy lifts his lantern and these turn to look
//   cloud { L: [[y, c, n]] }   the clouds on the board now, n turns left
//   hush { ids }            killed in their sleep and nobody heard
//   back { u }              Contraband, or the One Eel after a kill, flies back into the crate
//   round { id, y, c, from }   you are gone from one square and stand behind him on another
//   nape { id }             the first kill from behind this turn: a breath back
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
(() => {
  const P = Combat.prototype, { gap, on, DIR, dirTo } = BOARD, T = { step: 50, turns: 4, room: 3, call: 1.5, bill: .5, cloud: 2, dose: .5, stairs: 2, lamp: 3, lampslp: 2, lampmove: 2, far: 4, open: 1.5 };
  // step: % a turn hidden. turns: how many count. call: how far round its square Call It In reaches. bill: the second go. cloud: turns it hangs. dose: its poison, as a share of your main card's. lamp: how far the lantern is seen. far: how far off he may be for Round the Back. open: the most that sleep, his blind side and hiding can do together to a pack that has not yet had a turn
  const mine_ = C => !!C.S.f_stash, away = (a, b) => { const d = Math.abs(a - b) % 8; return Math.min(d, 8 - d); }, fx = (C, k, o) => C.emit({ t: 'fx', k, ...o }), alive = C => [...C.ents.values()].filter(e => e.hp > 0), quiet = C => !!C.W && WORLD.quiet(C);
  const wpos = (C, y, c) => C.W ? WORLD.pos(C, y, c) : [y, c], back = (C, y, c) => C.W ? [y - C.W.oy, c - C.W.ox] : [y, c];

  // ================= the crate =================
  const room = C => mine_(C) ? CLASSES.stalker.on.crate.filter(l => C.h.lvl >= l).length + C.S.stashN : 0, most = C => T.turns + (C.S.hideT || 0), held = C => C.hand.filter(k => k.st);
  // st: turns hidden. Half a turn is a card hidden while nobody is awake: free, but no stronger. It grows only while somebody is about
  P.hid = function (n) { n = Math.floor(n || 0); return n * T.step / 100 + Math.min(2, n) * (this.S.t_hidden || 0) / 100; };
  P.canStow = function (i) {
    const k = this.hand[i], I = k && this.K[k.s]; if (!k || this.over || this.halt) return 'Not now'; if (!room(this)) return mine_(this) ? 'The crate opens at level ' + CLASSES.stalker.on.crate[0] : 'Only a Smuggler can hide cards'; if (k.st) return 'It goes back by itself if you do not play it';
    if (k.cage) return 'It is caught in a crab pot'; if (I.kind !== 'skill' || I.minion) return 'Only skill cards fit in the crate'; if (this.stash.length + held(this).length >= room(this)) return 'The crate is full'; return 1;
  };
  const say = C => { C.back = null; IT.plan(C); C.emit({ t: 'state', ...C.snap() }); };
  P.stow = function (i) { if (this.canStow(i) !== 1) return false; const k = this.hand.splice(i, 1)[0]; k.st = 0; k.new = 1; this.stash.push(k); fx(this, 'stow', { u: k.u, on: 1 }); say(this); return true; };
  P.unstow = function (u) { const i = this.stash.findIndex(k => k.u === u && k.new); if (i < 0 || this.over || this.hand.length > 9) return false; const k = this.stash.splice(i, 1)[0]; delete k.st; delete k.new; this.hand.push(k); fx(this, 'stow', { u, on: 0 }); say(this); return true; };
  P.hide = function () { const L = held(this); this.hand = this.hand.filter(k => !k.st); this.stash.push(...L); }; // what you did not play goes back in
  const start0 = P.startTurn; P.startTurn = function () {
    if (!mine_(this)) return start0.call(this); const L = [...this.stash, ...held(this)]; const still = quiet(this); for (const k of L) { k.st = still ? k.st || .5 : Math.min(most(this), Math.floor(k.st || 0) + 1); delete k.new; } this.stairN = this.napeN = 0; this.behind = this.nape = null; for (const e of this.ents.values()) if (e.duped === 2) e.duped = 0;
    const r = start0.call(this); if (L.length) this.emit({ t: 'stash', cards: L.map(k => ({ u: k.u, st: Math.floor(k.st), s: k.s })) }); this.murk?.length && drift(this); if (this.bill) bill(this); return r;
  };
  const sig0 = P.sig; P.sig = function () {
    if (!mine_(this)) return sig0.call(this); const n = room(this), H = held(this), f = k => ({ u: k.u, s: k.s, st: Math.floor(k.st || 0), more: Math.round(this.hid(k.st || 0) * 100), ink: k.ink }), used = this.stash.length + H.length, L = alive(this);
    return { k: 'stash', line: n ? `${used} of ${n} hidden` : 'Crate from level ' + CLASSES.stalker.on.crate[0], max: n, left: Math.max(0, n - used), step: T.step, top: T.step * most(this), crate: this.stash.map(f), cards: H.map(f), blind: X.has(this) ? L.filter(e => X.blind(this, e)).map(e => e.id) : [], pois: L.filter(e => e.pois.length).map(e => ({ id: e.id, ...X.poison(this, e) })), clouds: spots(this) };
  };

  // ================= Blind Side =================
  const X = {}; X.has = C => C.D.kn.find(k => k.id === 'blind');
  X.blind = (C, e) => { if (e.slp || e.staggered) return true; if (e.boss || e.face == null) return false; const m = C.me; return gap(e, m.y, m.c) > 0 && away(e.face, dirTo(e.y, e.c, m.y, m.c)) >= (C.S.f_stairs ? 2 : 3); };
  const mul = C => 1 + (X.has(C).a + (C.S.blind || 0)) / 100;
  // the opener: on somebody who has not had a turn yet, sleep, his blind side and hiding add up instead of multiplying, and stop at T.open
  const m0 = IT.mine; IT.mine = (C, I, e) => {
    const m = m0(C, I, e); if (!e || I.minion || I.kind !== 'skill' || C.from || !(C.casting || C.look || C.sizing)) return m; const b = X.has(C) && X.blind(C, e) ? mul(C) : 1, n = C.nape?.id === e.id ? 1 + C.nape.a / 100 : 1;
    if (b > 1 && C.casting && C.now) { const B = C.behind = C.behind || new Set(); if (!B.has(e)) { B.add(e); fx(C, 'blind', { id: e.id, y: e.y, c: e.c }); } }
    if (!mine_(C) || !e.slp && !e.fresh) return m * b * n; const near = C.aimed(I, e) ? WORLD.K.asleep : 1, h = 1 + C.hid(C.st || C.look?.st || 0); return m * n * Math.min(T.open, near + h - 1 + b - 1) / near / h;
  };
  const x0 = P.expect; P.expect = function (I, e, k) { const s = this.sizing; this.sizing = 1; try { return x0.call(this, I, e, k); } finally { this.sizing = s; } };
  const kill0 = P.kill; P.kill = function (e, I, o) { const was = this.ents.has(e.id); kill0.call(this, e, I, o); if (was && this.S.f_stairs && this.casting && this.behind?.has(e) && (this.stairN || 0) < T.stairs) { this.stairN = (this.stairN || 0) + 1; this.free++; } if (was && this.S.f_nape && this.casting && this.behind?.has(e) && !this.napeN) { this.napeN = 1; this.gainMana(1); fx(this, 'nape', { id: e.id }); } };

  // ================= lines, and knives that go through =================
  const t0 = P.targets; P.targets = function (I, y, c) {
    const L = t0.call(this, I, y, c), S = this.S, g = I.sk.gainL; if (g && L.length > 1) return L.map(([e, k], i) => [e, k * (1 + Math.min(75, i * (g + (S.lineG || 0))) / 100)]);
    if (S.t_through && I.id === 'venomfang' && L.length && L[0][0]) { const a = L[0][0], m = this.me, d = DIR[dirTo(m.y, m.c, a.y, a.c)]; for (let s = 1; s < 4; s++) { const e = this.at(a.y + d[0] * s, a.c + d[1] * s); if (e && e !== a && e.hp > 0) { L.push([e, 1]); break; } } } return L;
  };

  // ================= Call It In =================
  const all = e => e.pois.reduce((s, p) => s + p.d * p.n, 0); X.poison = (C, e) => { const k = C.theirs(e); return { d: Math.round(e.pois.reduce((s, p) => s + p.d, 0) * k), left: Math.round(all(e) * k) }; };
  const near1 = (C, e, y, c) => C.at(y, c) === e ? 1 : .5; // whole on the square you name, half beside it
  const inIt = (C, y, c) => alive(C).filter(e => e.pois.length && C.dist(e, y, c) <= T.call);
  X.value = (C, a, y, c) => { let v = 0; for (const e of inIt(C, y, c)) { const d = all(e) * a / 100 * near1(C, e, y, c) * C.theirs(e); v += Math.min(e.hp, d) + (d >= e.hp ? monLife(C.map.tier) * (.5 + e.r * .4) : 0); } return v; };
  P.riteBest = function (I) { let b = null; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) { const v = X.value(this, I.a, y, c) * (this.at(y, c) ? 1.001 : 1); if (v > 0 && (!b || v > b.v)) b = { y, c, v }; } return b; };
  const box = (y, c) => { const o = []; for (let a = y - 1; a <= y + 1; a++) for (let b = c - 1; b <= c + 1; b++) if (on(a, b)) o.push([a, b]); return o; };
  P.riteView = function (I, y, c) { if (I.id !== 'callin') return null; const L = inIt(this, y, c); return { cells: box(y, c), ids: L.map(e => e.id), dmg: L.map(e => { const d = all(e) * I.a / 100 * near1(this, e, y, c) * this.theirs(e); return [e.id, Math.round(d), d >= e.hp ? 1 : 0]; }) }; };
  const call = (C, a, y, c, again) => {
    fx(C, 'callin', { y, c, cells: box(y, c), again }); C.beat(120); const L = inIt(C, y, c).map(e => [e, all(e) * a / 100 * near1(C, e, y, c) * C.theirs(e), [...e.pois]]);
    for (const [e, d, old] of L) { if (e.hp <= 0) continue; e.called = 1; C.hurt(e, d, 'void', false, old[0].by); e.called = 0; if (e.hp > 0) e.pois = e.pois.filter(p => !old.includes(p)); } C.explosions(); if (C.S.f_cloud) cloud(C, y, c, 1);
  };
  const play0 = P.play; P.play = function (i, y, c) { const k = this.hand[i], n = k?.st || 0; this.aimAt = [y, c]; const moth = n && this.S.f_moth && this.W ? alive(this).filter(e => e.slp && e.pk != null) : null, I = k && this.K[k.s], k0 = this.kills, r = play0.call(this, i, y, c); if (r && I.kind === 'skill') { this.nape = null; if (this.S.f_oneeel && I.sk.shape === 'proj' && this.kills > k0) again(this, k); } if (r && moth) moths(this, k, moth); return r; };
  // One Eel: a kill, and he is back in the crate
  const again = (C, k) => { const D = C.disc; if (C.over || !D.includes(k) || C.stash.length + held(C).length >= room(C)) return; D.splice(D.indexOf(k), 1); delete k.st; C.stash.push(k); fx(C, 'back', { u: k.u }); C.emit({ t: 'state', ...C.snap() }); };
  const rite0 = P.rite; P.rite = function (I) {
    if (I.id === 'roundback') return round(this, I); if (I.id !== 'callin') return rite0.call(this, I); this.emit({ t: 'cast', id: I.id, ty: 'rite', shape: 'rite', cells: [] }); let [y, c] = this.aimAt || [0, 0]; if (!on(y, c) || !inIt(this, y, c).length) { const b = this.riteBest(I); if (!b) return; y = b.y; c = b.c; }
    call(this, I.a, y, c); if (this.S.f_bill) { const [wy, wc] = wpos(this, y, c); this.bill = { wy, wc, a: I.a * T.bill }; } if (this.S.f_minstrike) this.minionAct(.5);
  };
  const bill = C => { const b = C.bill, [y, c] = back(C, b.wy, b.wc); C.bill = null; if (C.over || !on(y, c) || !inIt(C, y, c).length) return; call(C, b.a, y, c, 1); C.after(); };

  // ================= Round the Back =================
  // the square behind him, or the free one nearest to it that is still at his back. Behind a boss: where he is not about to strike
  const landing = (C, e) => { const L = []; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!C.grid[y][c] && gap(e, y, c) === 1) L.push([y, c]); if (e.boss) return L.length ? BOARD.safest(C, L) : null; const B = L.filter(([y, c]) => away(e.face ?? 4, dirTo(e.y, e.c, y, c)) >= 3); return B.sort((a, b) => away(e.face ?? 4, dirTo(e.y, e.c, ...b)) - away(e.face ?? 4, dirTo(e.y, e.c, ...a)) || IT.danger(C, ...a) - IT.danger(C, ...b))[0] || null; };
  const canRound = (C, e) => e && e.hp > 0 && gap(e, C.me.y, C.me.c) <= T.far && !C.grabbed?.() ? landing(C, e) : null;
  const rb0 = P.riteBest; P.riteBest = function (I) { if (I.id !== 'roundback') return I.id === 'callin' ? rb0.call(this, I) : null; let b = null; for (const e of alive(this)) { const p = canRound(this, e); if (!p) continue; const v = (e.boss ? 3 : 1 + e.r) * (e.hp > this.K.main.total ? 1.5 : 1) + Math.min(2, (IT.danger(this, this.me.y, this.me.c) - IT.danger(this, ...p)) / Math.max(1, this.D.life) * 3) - (e.slp ? .5 : 0); if (!b || v > b.v) b = { y: e.y, c: e.c, v }; } return b; };
  const rv0 = P.riteView; P.riteView = function (I, y, c) { if (I.id !== 'roundback') return rv0.call(this, I, y, c); const e = this.at(y, c), p = canRound(this, e); return p ? { cells: [p], ids: [e.id], dmg: [] } : null; };
  const round = (C, I) => {
    C.emit({ t: 'cast', id: I.id, ty: 'rite', shape: 'rite', cells: [] }); let e = C.aimAt && on(...C.aimAt) && C.at(...C.aimAt), p = canRound(C, e); if (!p) { const b = C.riteBest(I); if (!b) return; e = C.at(b.y, b.c); p = canRound(C, e); } const from = [C.me.y, C.me.c];
    for (const x of alive(C)) if (x.slp && !x.boss && !x.duped) x.duped = 2; /* nobody hears you till your next turn */ BOARD.place(C, ...p); C.emit({ t: 'step', y: p[0], c: p[1], path: [p], from, round: 1 }); fx(C, 'round', { id: e.id, y: p[0], c: p[1], from }); C.nape = { id: e.id, a: I.a }; C.breathe(); if (C.W) { WORLD.pick(C); WORLD.watch(C); } IT.plan(C); if (C.S.f_minstrike) C.minionAct(.5);
  };

  // ================= clouds =================
  const spots = C => (C.murk || []).flatMap(q => q.L.map(([y, c]) => [...back(C, y, c), q.n])).filter(([y, c]) => on(y, c)), tell = C => fx(C, 'cloud', { L: spots(C) });
  const cloud = (C, y, c, rad) => { const M = C.K.main, d = (M.sk.dot ? M.total * M.dotMul : M.total * .2 * M.dotMul * M.ail) * T.dose, L = []; for (let a = 0; a < ROWS; a++) for (let b = 0; b < COLS; b++) if (Math.hypot(a - y, b - c) <= (rad > 1 ? 2.3 : 1.5) && C.grid[a][b] !== ROCK) L.push(wpos(C, a, b)); C.murk = [...(C.murk || []), { L, n: T.cloud, d, by: M }].slice(-4); tell(C); };
  const drift = C => { for (const q of C.murk) { const S = new Set(q.L.map(([y, c]) => back(C, y, c).join())); for (const e of alive(C)) if (!e.slp && [...S].some(s => { const [y, c] = s.split(',').map(Number); return gap(e, y, c) === 0; })) { e.pois.push({ d: q.d * C.resF(e, 'void', 0), n: q.by.dur, by: q.by }); C.emit({ t: 'ail', id: e.id, k: 'poison' }); } q.n--; } C.murk = C.murk.filter(q => q.n > 0); tell(C); };

  // ================= the dark =================
  // Lights Out: whoever a hidden card kills outright in his sleep was never heard. Moth's Coat: the card comes back, once for each pack
  const stir0 = WORLD.stirred; WORLD.stirred = (C, e) => { if (C.S.f_dark && C.st && C.casting) { (C.dark = C.dark || new Set()).add(e); return; } stir0(C, e); };
  const heard0 = WORLD.heard; WORLD.heard = C => { const W = C.W; if (C.S.f_papers && !C.ending && C.played < 3 && W.stir.size && !WORLD.awake(C) && [...W.stir].every(i => i === 'boss' ? C.boss?.hp > 0 : W.packs[i].mem.some(m => !m.dead))) return; heard0(C); };
  const moths = (C, k, L) => { const W = C.W, e = L.find(e => (C.lastHits || []).has?.(e) && !W.packs[e.pk].moth); if (!e || C.over) return; const D = C.disc.includes(k) ? C.disc : null; if (!D || C.stash.length + held(C).length >= room(C)) return; W.packs[e.pk].moth = 1; D.splice(D.indexOf(k), 1); k.st = 0; C.stash.push(k); fx(C, 'back', { u: k.u }); C.emit({ t: 'state', ...C.snap() }); };
  const played0 = CREWB.played; CREWB.played = (C, I, y, c) => {
    if (C.dark) { const D = [...C.dark], up = D.filter(e => e.hp > 0); C.dark = null; if (up.length) up.forEach(e => stir0(C, e)); else fx(C, 'hush', { ids: D.map(e => e.id) }); for (const e of D) { const p = C.W?.packs[e.pk]; if (p && p.st === 'sleep' && p.mem.every(m => m.dead)) WORLD.rouse(C, p, 'hit'); } }
    if (C.S.f_cloud && I.id === 'plaguebloom') cloud(C, y, c, I.rad); if (C.behind) { const e = [...C.behind][0]; C.behind = null; if (e) CREWB.fire(C, 'blind', { e }); } played0(C, I, y, c);
  };

  // ================= the Decoy Boy =================
  const look = (C, m) => {
    const L = alive(C).filter(e => !e.boss && gap(e, m.y, m.c) <= (e.slp ? T.lampslp : T.lamp)).sort((a, b) => gap(a, m.y, m.c) - gap(b, m.y, m.c));
    for (const e of L) { if (e.slp) e.duped = 1; if (e.slp) for (let s = 0; s < T.lampmove && gap(e, m.y, m.c) > 1; s++) { let b = null, bd = Math.hypot(e.y - m.y, e.c - m.c); for (const [vy, vx] of DIR) { const y = e.y + vy, c = e.c + vx, d = Math.hypot(y - m.y, c - m.c); if (on(y, c) && !C.grid[y][c] && d < bd - .01) { bd = d; b = [y, c]; } } if (!b) break; C.put(e, 0); [e.y, e.c] = b; C.put(e, 1); C.emit({ t: 'move', id: e.id, y: e.y, c: e.c, lured: 1 }); } e.face = dirTo(e.y, e.c, m.y, m.c); }
    fx(C, 'lantern', { y: m.y, c: m.c, ids: L.map(e => e.id) });
  };
  const arrive0 = CREWB.arrive; CREWB.arrive = (C, I, card, y, c) => { arrive0(C, I, card, y, c); if (I.id === 'decoy') { const m = C.crew.find(m => m.card === card); if (m) { look(C, m); IT.plan(C); } } };
  // where he does most good: many of them looking, their backs to you, and he not in the way
  const place0 = CREWB.bestPlace; CREWB.bestPlace = (C, I) => {
    if (I.id !== 'decoy') return place0(C, I); let b = null, bv = -1e9; const L = alive(C).filter(e => !e.boss); for (const [y, c] of CREWB.places(C, I)) { let v = rng() * .1; for (const e of L) { const g = gap(e, y, c); if (g > (e.slp ? T.lampslp : T.lamp)) continue; const d = away(dirTo(e.y, e.c, y, c), dirTo(e.y, e.c, C.me.y, C.me.c)); v += (d > 2 ? 2 : d > 1 ? 1 : .4) + (e.slp ? .3 : 0) - (g === 1 ? .1 : 0); } if (v > bv) { bv = v; b = [y, c]; } } return b;
  };

  // ================= for the bots =================
  // one decision at a time, asked before anything else: true when it did something
  X.botHint = C => {
    if (!mine_(C) || C.over || C.halt) return false; const H = C.hand, q = quiet(C), can = i => C.canStow(i) === 1, val = i => (H[i].s === 'main' ? 2 : 1) + (H[i].ink ? .5 : 0), bestStow = () => { let b = -1; H.forEach((k, i) => { if (can(i) && (b < 0 || val(i) > val(b))) b = i; }); return b; };
    if (q) { // somebody asleep in reach: send the boy out, then strike. Waiting costs more water than it is worth
      if (!alive(C).some(e => e.slp)) return false; const key = C.W.packs.filter(p => p.st === 'sleep').length + '/' + (C.boss ? 1 : 0); if (C.botW === key) return false;
      const d = H.findIndex(k => C.K[k.s].id === 'decoy' && C.canPay(k)); if (d >= 0) { const p = CREWB.bestPlace(C, C.K[H[d].s]); if (p && C.play(d, ...p)) return true; } C.botW = key; return false;
    }
    const g = H.findIndex(k => C.K[k.s].id === 'roundback' && C.canPay(k)); if (g >= 0 && H.some(k => C.K[k.s].kind === 'skill' && !C.K[k.s].minion && C.costOf(k) <= C.mana - C.costOf(H[g]))) { const b = C.riteBest(C.K[H[g].s]); if (b && C.at(b.y, b.c).hp > C.K.main.total) return C.play(g, b.y, b.c); }
    const r = H.findIndex(k => C.K[k.s].id === 'callin' && C.canPay(k)); if (r >= 0) { const I = C.K[H[r].s], b = C.riteBest(I), M = Math.min(...alive(C).map(e => e.hp)); if (b) { const v = C.riteView(I, b.y, b.c).dmg, k = v.filter(x => x[2]).length; if (k > 1 || k && (C.mana < 2 || v.length < 3) || C.mana < 2 && b.v > C.K.main.total * 2) return C.play(r, b.y, b.c); } }
    if (!H.some(k => C.canPay(k) && !k.st && C.K[k.s].kind === 'skill' && C.canHit(C.K[k.s])) || C.mana < 1) { const i = bestStow(); if (i >= 0) return C.stow(i); } return false;
  };
  (globalThis.HINTS = globalThis.HINTS || {}).stalker = X.botHint; globalThis.STALKER = X;
})();
// ART: skill/callin (a hand closing on a green glow under the skin of the water), skill/cr_decoy (a small boy holding up a lantern on a pole), knack/blind (a figure seen from behind, a knife at the edge of the frame)
// ART: skill/roundback (a wet footprint behind a man who looks the other way; now a copy of slipstream)
// ART: item pictures for One Eel (one long knife in an empty quiver), The Long Cellar (sash with a trapdoor buckle), Bill of Lading (sealed paper on a cord), The Back Stairs (felt-soled boots), Moth's Coat (soft grey coat, moth wings)
