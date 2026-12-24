'use strict';
// GRAVETIDE - the Steeplejack: what is his own in a fight. No DOM in here. Loaded after world.js.
// The class in one line: count your cards, choose which one lands Thunder, and stand beside your Rod when it rolls.
//   Thunder     every third card gives back part of what your cards have done to each monster since the last one: a quarter, then half, three quarters, and from the fourth Thunder of a fight all of it. Against a boss it stops at half. A monster that dies first hands half of what it owed to the nearest. With nothing to hit the count waits.
//   Charged     from level 10: end a turn one card short, and the next Thunder is 60% harder and stops every plain or fine monster it hits.
//   Earthed     each Thunder gives a barrier, twice as big beside your Rod.
//   The Rod     a crew card that never moves. Stormleash jumps through it, or can be aimed at it. Thunder strikes everything beside it.
//   Thunderhead leaves a cloud that strikes again with every Thunder. Thunderclap hits and pushes everything beside you.
// ---- what the screen is told, besides the old events ----
//   { t: 'thunder', n, w }                          the roll itself. n: monsters that owed, w: how many times it strikes, 1 to 3
//   { t: 'arc', thunder: 1, to }                     as before: down from the sky on to each one
//   { t: 'arc', rod: 1, from, to }                   Stormleash going into a Rod; the next arc starts there
//   { t: 'fx', k: 'cloud', y, c, cells, n }          a cloud gathers over these squares, for n turns
//   { t: 'fx', k: 'cloudhit', y, c, cells }          it strikes with Thunder
//   { t: 'fx', k: 'cloudoff', y, c }                 it blows away
//   { t: 'fx', k: 'rodhit', y, c, eid }              the Rod throws lightning at everything beside it
//   { t: 'fx', k: 'charged', y, c }                  the air is charged: he ended a turn one card short
//   { t: 'fx', k: 'owe', y, c, to: [y, c], id, d }   what a dead monster owed runs to the monster id
//   { t: 'fx', k: 'earth', y, c, v, rod }            the barrier comes up round you; rod: 1 when a Rod doubled it
// C.sig(): { k: 'thunder', n, need, line, mul, next: 1 when the next card lands it, step: which Thunder of the fight comes next, 1 to steps, owed: [{ id, d, kill }], clouds: [{ y, c, n, cells }], rods: [[y, c]], tight: 1 when charged }
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
const STORM = (() => {
  const K = { steps: [.25, .5, .75, 1], boss: .5, quick: .75, hold: 2, holdCut: .75, long: 1.5, pass: 3, heir: .5, jump: .65, rod: 3, tight: 1.6, tightAt: 10, linger: .33, again: .6, rite: .42, againRod: 1.2, last: 1, earth: .08, earthN: 2, self: .4, stroke: 4, strike: .5, clouds: 2, shock: 20 };
  const X = { K }, P = Combat.prototype, { gap, on } = BOARD, T = BOARD.T, rods = C => (C.crew || []).filter(m => m.id === 'rod'), live = C => [...C.ents.values()].filter(e => e.hp > 0), mine = C => !!C.S.f_thunder;
  X.rods = rods; const wrap = (O, k, f) => { const o = O[k]; O[k] = function (...a) { return f.call(this, o, ...a); }; };
  const closest = (C, y, c, L, r) => L.filter(e => C.dist(e, y, c) <= r).sort((a, b) => C.dist(a, y, c) - C.dist(b, y, c))[0];

  // the same in squares, corners counting one, as ranges do
  const inSq = (C, y, c, L, r) => closest(C, y, c, L.filter(e => gap(e, Math.round(y), Math.round(c)) <= r), 99);

  // ================= lightning that jumps, comes back, and goes through a Rod =================
  wrap(P, 'targets', function (o, I, y, c) {
    if (I.sk.shape !== 'chain') return o.call(this, I, y, c); const C = this, m = C.me, L = live(C), S0 = C.S; if (!L.length) return []; const R = rods(C).map(r => [r.y, r.c]), at = R.findIndex(r => r[0] === y && r[1] === c && !C.at(y, c)), used = new Set(), hit = new Set(), out = []; if (S0.f_human) R.push([m.y, m.c]); let e, via = null;
    if (at >= 0) { used.add(at); via = R[at]; e = inSq(C, y, c, L, K.rod); } else { e = closest(C, y, c, L.filter(e => gap(e, m.y, m.c) <= C.reach(I)), 1.5); } if (!e) return [];
    const S = I.S, [n, p] = I.sk.back || [0, 0], back = Math.max(p / 100, S.f_selfchain ? (n ? K.self : .3) : 0) * (n ? 1 + (S.t_back || 0) / 100 : 1), most = S.f_selfchain ? 99 : n; let k = 1;
    for (let i = 0; i <= I.chain && e; i++) {
      out.push(via ? [e, k, via] : [e, k]); const again = hit.has(e); hit.add(e); via = null; const p0 = C.pos(e), was = e, fresh = L.filter(x => !hit.has(x)); if (!again) k *= K.jump; e = closest(C, ...p0, fresh, T.jump); if (e) continue;
      if (fresh.length) for (const [j, r] of R.map((r, j) => [j, r]).filter(([j, r]) => !used.has(j) && gap(was, ...r) <= K.rod).sort((a, b) => C.dist(was, ...a[1]) - C.dist(was, ...b[1]))) { const q = inSq(C, ...r, fresh, K.rod); if (q) { used.add(j); via = r; e = q; k = Math.max(k, 1); break; } }
      if (e) continue; if (!back || out.length >= most) break; k = back; e = closest(C, ...p0, L.filter(x => x !== was), T.jump) || was;
    } return out;
  });

  // ================= Thunder =================
  P.countNeed = function () { return 3 + (this.S.f_longcount ? 1 : 0) - (this.S.f_quick ? 1 : 0); };
  P.thunMul = function (e) { const S = this.S; return Math.min(K.steps[Math.min(this.rolls || 0, K.steps.length - 1)], e?.boss ? K.boss : 1) * (S.f_hold ? K.hold : S.f_quick ? K.quick : 1) * (S.f_longcount ? K.long : 1) * (1 + (S.thunP || 0) / 100) * (this.tight ? K.tight : 1); };
  const under = (C, cl) => { const s = new Set(); for (const [y, c] of cl.cells) { const e = C.at(y, c); if (e && e.hp > 0 && !e.slp) s.add(e); } return [...s]; }, beside = (C, r) => live(C).filter(e => !e.slp && gap(e, r.y, r.c) <= 1), ROD = (C, r) => (r.me ? .4 : r.pct / 100) * (1 + (C.S.rodP || 0) / 100), CLOUD = (C, cl, k) => (k && k !== 'skill' ? K.rite : 1) * cl.k * (1 + (C.S.cloudP || 0) / 100), poles = C => C.S.f_human ? [...rods(C), { me: 1, y: C.me.y, c: C.me.c }] : rods(C), weight = (C, kind) => kind === 'rite' && C.S.f_fork ? 2 : 1;
  X.canRoll = C => live(C).some(e => e.thun > 0) || (C.clouds || []).some(cl => under(C, cl).length) || poles(C).some(r => beside(C, r).length);
  wrap(IT, 'begin', function (o, C, card) { const I = o(C, card); C.kindIn = I.kind; return I; });
  P.tally = function () { if (!mine(this) || this.kindIn !== 'skill' && this.W && WORLD.quiet(this)) return; /* no loading it up while everybody sleeps */ const need = this.countNeed(); this.count += weight(this, this.kindIn); if (this.count >= need && X.canRoll(this)) { this.count = Math.min(this.count - need, need - 1); this.thunder(); } else this.count = Math.min(this.count, need - 1); this.emit({ t: 'count', n: this.count, need }); };
  P.thunder = function () {
    const C = this, S = C.S, I = C.K.main, ty = 'light'; C.thunN = (C.thunN || 0) + 1; const again = S.f_strike && !C.struck2 ? K.strike : 0, w = S.f_stroke && C.thunN % K.stroke === 0 ? 2 : 1, rolls = [...Array(w).fill(1), ...(again ? [again] : [])], first = live(C).filter(e => e.thun > 0), owed = first.map(e => [e, e.thun, C.thunMul(e)]), wet = []; C.emit({ t: 'thunder', n: first.length, w: rolls.length }); C.struck2 = 1; C.rolls = (C.rolls || 0) + 1; const tight = C.tight; C.tight = 0; C.beat(120); for (const [e, v] of owed) e.thun = S.f_linger ? v * K.linger : 0;
    for (const f of rolls) { if (C.over) break; if (f < 1) C.beat(140);
      for (const [e, v, k] of owed) { if (e.hp <= 0) continue; const p = C.pos(e); C.emit({ t: 'arc', ty, from: null, to: p, thunder: 1 }); if (S.f_wetcoat) wet.push(p.map(Math.round)); if (S.t_thunshock) shock(C, e); if (tight && e.r < 2 && !e.boss) { e.rest = 1; e.tel = null; } C.hurt(e, v * k * f, ty, false, I); if (S.f_thunderarc) { const n = closest(C, ...p, live(C).filter(x => C.leaps(e, x)), 99); if (n) { C.emit({ t: 'arc', ty, from: p, to: C.pos(n) }); C.hurt(n, v * k * f / 2, ty, false, I); } } }
      for (const cl of C.clouds || []) { const L = under(C, cl); if (!L.length) continue; C.emit({ t: 'fx', k: 'cloudhit', y: cl.y, c: cl.c, cells: cl.cells }); C.beat(60); for (const e of L) C.hit(cl.I, e, CLOUD(C, cl, C.kindIn) * f); }
      for (const r of poles(C)) { const L = beside(C, r), M = C.K.main; if (!L.length || !M) continue; C.emit({ t: 'fx', k: 'rodhit', y: r.y, c: r.c, eid: r.eid }); C.beat(60); for (let q = 0; q < (S.f_rodtwin ? 2 : 1); q++) for (const e of L) if (e.hp > 0) { C.emit({ t: 'arc', ty, from: [r.y, r.c], to: C.pos(e) }); C.hit(M, e, ROD(C, r) * f); } }
      C.explosions();
    }
    if (wet.length && C.ter && !C.over) { let n = 0; for (const [y, c] of wet) if (on(y, c) && !BOARD.solid(C.grid[y][c]) && !C.ter[y][c]) { C.ter[y][c] = { k: 'pool' }; n++; } if (n) C.emit({ t: 'ground', L: C.W ? WORLD.view(C) : GROUND.view(C) }); }
    if (!C.over && (C.earthN || 0) < K.earthN) { C.earthN = (C.earthN || 0) + 1; const rod = S.f_human || rods(C).some(r => Math.max(Math.abs(r.y - C.me.y), Math.abs(r.c - C.me.c)) <= 1) ? 1 : 0, v = (C.D.life + C.D.ward) * K.earth * (1 + rod) * (1 + (S.earthP || 0) / 100); C.barrier += v; C.emit({ t: 'fx', k: 'earth', y: C.me.y, c: C.me.c, v, rod }); }
  };
  const shock = (C, e) => { const s = K.shock * (C.S.f_shock2 ? 2 : 1); e.shock = Math.max(e.shockT ? e.shock : 0, s); e.shockT = Math.max(e.shockT || 0, 2 + C.S.ailT); C.emit({ t: 'ail', id: e.id, k: 'shock' }); };
  // no loading up while everybody sleeps
  wrap(P, 'canPay', function (o, card) { return !(this.K[card.s]?.id === 'slipstream' && this.W && WORLD.quiet(this)) && o.call(this, card); });
  // what the dead owed
  const heir = (C, e, L = live(C)) => inSq(C, ...C.pos(e), L.filter(x => x !== e), K.pass);
  wrap(P, 'kill', function (o, e, I, over) {
    if (mine(this) && e.thun > 0 && this.ents.has(e.id) && !e.boss) { const n = heir(this, e), d = e.thun * K.heir; e.thun = 0; if (n) { n.thun = (n.thun || 0) + d; const [y, c] = this.pos(e); this.emit({ t: 'fx', k: 'owe', y, c, to: this.pos(n), id: n.id, d }); } } return o.call(this, e, I, over);
  });
  // The card you are looking at, with the Thunder it would land. Every number on the board then says what will really happen
  wrap(P, 'preview', function (o, I, y, c) {
    const M = o.call(this, I, y, c), C = this, tw = (C.S.f_strike && !C.struck2 ? 1 + K.strike : 1) + (C.S.f_stroke && ((C.thunN || 0) + 1) % K.stroke === 0 ? 1 : 0); if (!mine(C) || C.casting || I.minion || C.count + 1 < C.countNeed()) return M; const owe = new Map(), L = live(C); for (const e of L) { const d = Math.min(e.hp, M.get(e.id) || 0), t = (e.thun || 0) + d; if (t > 0) owe.set(e, t); }
    const dead = e => (M.get(e.id) || 0) >= e.hp, left = L.filter(e => !dead(e)); for (const e of L) if (dead(e) && owe.has(e)) { const n = heir(C, e, left); if (n) owe.set(n, (owe.get(n) || 0) + owe.get(e) * K.heir); owe.delete(e); }
    const add = (e, d) => { if (!dead(e)) M.set(e.id, (M.get(e.id) || 0) + d); }, more = []; for (const [e, t] of owe) more.push([e, t * C.thunMul(e)]); for (const cl of C.clouds || []) for (const e of under(C, cl)) more.push([e, C.expect(cl.I, e, CLOUD(C, cl, I.kind))]); if (C.K.main) for (const r of poles(C)) for (const e of beside(C, r)) more.push([e, C.expect(C.K.main, e, ROD(C, r)) * (C.S.f_rodtwin ? 2 : 1)]);
    for (const [e, d] of more) add(e, d * tw); return M;
  });
  wrap(P, 'cardMul', function (o, last) { return o.call(this, last) * (this.S.f_hold ? K.holdCut : 1); });
  wrap(P, 'sig', function (o) {
    const C = this; if (!mine(C)) return o.call(C); const need = C.countNeed(), k = C.thunMul(), left = need - C.count;
    return { k: 'thunder', n: C.count, need, mul: k, step: Math.min((C.rolls || 0) + 1, K.steps.length), steps: K.steps.length, next: left === 1 ? 1 : 0, tight: C.tight ? 1 : 0, line: C.tight ? (left === 1 ? 'Charged Thunder on the next' : `Charged Thunder in ${left} cards`) : left === 1 ? 'Thunder on the next' : `Thunder in ${left} cards`, owed: live(C).filter(e => e.thun > 0).map(e => ({ id: e.id, d: e.thun * C.thunMul(e), ...(e.thun * C.thunMul(e) >= e.hp ? { kill: 1 } : {}) })), clouds: (C.clouds || []).map(cl => ({ y: cl.y, c: cl.c, n: cl.n, cells: cl.cells })), rods: rods(C).map(r => [r.y, r.c]) };
  });
  wrap(P, 'startTurn', function (o) { this.earthN = this.struck2 = 0; if (this.clouds?.length) this.clouds = this.clouds.map(cl => ({ ...cl, n: cl.n - 1 })).filter(cl => cl.n > 0 || void this.emit({ t: 'fx', k: 'cloudoff', y: cl.y, c: cl.c })); return o.call(this); });
  // The Late Bell: the breath you keep counts, and still braces you
  wrap(P, 'endTurn', function (o) { if (this.S.f_latebell && !this.over && !this.halt) for (let n = Math.min(2, Math.floor(this.mana)); n > 0 && !this.over; n--) { this.kindIn = 'bell'; this.tally(); }
    if (mine(this) && this.h.lvl >= K.tightAt && !this.over && !this.halt && !this.tight && this.count === this.countNeed() - 1 && live(this).some(e => e.thun > 0)) { this.tight = 1; this.emit({ t: 'fx', k: 'charged', y: this.me.y, c: this.me.c }); } return o.call(this); });

  // ================= Thunderclap: into something, and it is hit again =================
  wrap(P, 'knock', function (o, e, d, n) {
    if (!this.clap || !e || e.boss || e.hp <= 0) return o.call(this, e, d, n); const i = this.ev.length, r = o.call(this, e, d, n), b = this.ev.slice(i).find(x => x.t === 'bump' && x.id === e.id); if (b && e.hp > 0) { const rod = this.minAt(b.y, b.c)?.id === 'rod'; if (rod) this.emit({ t: 'fx', k: 'rodhit', y: b.y, c: b.c }); this.hit(this.clap, e, (rod ? K.againRod : K.again) * (1 + (this.S.clapP || 0) / 100)); } return r;
  });
  wrap(IT, 'cast', function (o, C, I, y, c) { const was = C.clap; C.clap = I.id === 'thunderclap' ? I : null; try { return o(C, I, y, c); } finally { C.clap = was; } });

  // ================= the cloud =================
  wrap(IT, 'cast', function (o, C, I, y, c) {
    const r = o(C, I, y, c), q = I.sk.cloud; if (!q || C.over) return r; const cells = C.cells(I, y, c); C.clouds = [...(C.clouds || []), { y, c, n: q[0], k: q[1] / 100, I, cells }].slice(-K.clouds); C.emit({ t: 'fx', k: 'cloud', y, c, cells, n: q[0] }); return r;
  });

  // ================= the Rod =================
  // it turns the head of one monster, the nearest, and never of those who are after you. board.js asks
  X.turns = (C, m, e) => closest(C, m.y, m.c, live(C).filter(x => !x.slp && !x.boss && !x.eye), 99) === e;
  // knocked down it throws everything it has left at whatever stands beside it
  wrap(CREWB, 'fall', function (o, C, m) { if (m.id === 'rod' && C.crew.includes(m) && !C.over && C.K.main) { const L = beside(C, m); if (L.length) { C.emit({ t: 'fx', k: 'rodhit', y: m.y, c: m.c, eid: m.eid, last: 1 }); for (const e of L) if (e.hp > 0) { C.emit({ t: 'arc', ty: 'light', from: [m.y, m.c], to: C.pos(e) }); C.hit(C.K.main, e, ROD(C, m) * K.last); } } } return o(C, m); });
  // taken up again: no fall, and its card goes back to the pile
  const lift = X.lift = (C, m) => { if (!C.crew.includes(m)) return; C.crew.splice(C.crew.indexOf(m), 1); if (on(m.y, m.c) && C.grid[m.y][m.c] === m.eid) C.grid[m.y][m.c] = 0; C.disc.push(m.card); C.emit({ t: 'mdown', eid: m.eid, gone: 1, crew: 1, lift: 1 }); };
  wrap(CREWB, 'canPlace', function (o, C, I, y, c) { return I.sk.far ? C.crew.length < CREWMAX && on(y, c) && !C.grid[y][c] && Math.max(Math.abs(C.me.y - y), Math.abs(C.me.c - c)) <= I.sk.far : o(C, I, y, c); });
  wrap(CREWB, 'reaches', function (o, C, m, e) { return m.id === 'rod' ? false : o(C, m, e); }); // it strikes with Thunder, and with Pile On, never by itself
  wrap(CREWB, 'startTurn', function (o, C) { o(C); for (const m of rods(C)) m.moved = m.struck = 1; });
  // the most monsters beside it, off their red squares, and close enough for you to stand by it
  wrap(CREWB, 'bestPlace', function (o, C, I) {
    if (I.id !== 'rod') return o(C, I); let b = null, bv = -1e9; const L = live(C), R = rods(C), red = new Set(); for (const e of L) for (const [y, c] of BOARD.squares(C, e)) red.add(y * COLS + c);
    for (const [y, c] of CREWB.places(C, I)) { let v = 0; for (const e of L) { const g = gap(e, y, c); v += g <= 1 ? e.slp ? -3 : 1 : g <= 3 ? .25 : 0; } const d = Math.max(Math.abs(y - C.me.y), Math.abs(c - C.me.c)); v += d === 1 ? .5 : 0; if (red.has(y * COLS + c)) v -= .4; for (const r of R) if (Math.max(Math.abs(y - r.y), Math.abs(c - r.c)) < 3) v -= 1; if (v > bv) { bv = v; b = [y, c]; } } return b;
  });
  // the window moves: clouds go with the ground, and a Rod left behind comes back to you
  wrap(WORLD, 'frame', function (o, C, oy, ox) {
    if (C.W.first) return o(C, oy, ox); const dy = oy - C.W.oy, dx = ox - C.W.ox; for (const m of rods(C)) if (!on(m.y - dy, m.c - dx)) lift(C, m);
    if (C.clouds?.length) C.clouds = C.clouds.map(cl => ({ ...cl, y: cl.y - dy, c: cl.c - dx, cells: cl.cells.map(([y, c]) => [y - dy, c - dx]).filter(p => on(...p)) })).filter(cl => cl.cells.length); return o(C, oy, ox);
  });
  wrap(WORLD, 'gather', function (o, C) { const R = rods(C); if (!R.length) return o(C); const all = C.crew; C.crew = all.filter(m => m.id !== 'rod'); o(C); C.crew = all; });
  wrap(WORLD, 'clear', function (o, C) { C.rolls = 0; for (const m of rods(C)) lift(C, m); if (C.clouds?.length) { for (const cl of C.clouds) C.emit({ t: 'fx', k: 'cloudoff', y: cl.y, c: cl.c }); C.clouds = []; } return o(C); });
  // The Wet Coat
  wrap(IT, 'plan', function (o, C) { if (C.S.f_wetcoat) for (const e of C.ents.values()) if (!e.shockT && !e.boss && GROUND.is(C, e.y, e.c, 'pool')) { e.shock = K.shock * (C.S.f_shock2 ? 2 : 1); e.shockT = 1; } return o(C); });

  // ================= what it is all worth, for comparing items and for the bots =================
  const WORTH = { f_quick: 1.05, f_hold: 1.12, f_fork: 1.12, f_latebell: 1.1, f_rodtwin: 1.12, f_wetcoat: 1.12, f_stroke: 1.09, f_strike: 1.15, f_linger: 1.08, f_human: 1.1, t_thunshock: 1.06 };
  wrap(IT, 'worth', function (o, S, D) { let f = o(S, D); if (!S.f_thunder) return f; for (const k in WORTH) if (S[k]) f *= WORTH[k]; const M = D.K.main?.id === 'stormleash' ? .0015 : 0; return f * (1 + (S.thunP || 0) * .003) * (1 + (S.rodP || 0) * .0012) * (1 + (S.cloudP || 0) * (D.K.second?.id === 'thunderhead' ? .0012 : 0)) * (1 + (S.clapP || 0) * (D.K.second?.id === 'thunderclap' ? .0015 : 0)) * (1 + (S.t_back || 0) * M); });
  wrap(IT, 'toughAdd', function (o, S, D) { return o(S, D) + (S.f_thunder ? (D.life + D.ward) * (S.earthP || 0) * .0012 : 0); });
  // how much more, or less, a thinking bot should want this card here. tests/value.js multiplies by it
  X.botHint = (C, card, y, c) => {
    const I = C.K[card.s]; if (I.id === 'rod') { if (WORLD.quiet(C)) return 0; const n = live(C).filter(e => !e.slp && gap(e, y, c) <= 1).length, R = rods(C).length; return n ? (R ? .35 : .7) * n : 0; }
    if (I.sk?.cloud) return C.boss?.hp > 0 && !C.boss.slp ? 1.6 : 1.35; if (I.kind === 'rite' && C.count + weight(C, 'rite') >= C.countNeed() && live(C).some(e => e.thun > 0)) return 2; return 1;
  };
  (globalThis.BOTHINT = globalThis.BOTHINT || {}).storm = X.botHint;
  return X;
})();
if (typeof module !== 'undefined') module.exports = globalThis.STORM = STORM;
// ART: skill/cr_rod, a tall iron lightning rod wedged between wet stones, copper cable coiled at its foot, first spark on its tip
// ART: figure c_rod (mup id 'c_rod'), the same rod as a piece on the board, 3 blows: whole, bent, broken
// ART: skill/thunderclap, a steeplejack clapping two iron gloves together, a ring of white light throwing three figures back
// ART: fx cloud, a low black storm cloud over 3 x 3 squares, seen from above, lit from inside; cloudhit, several short bolts out of it
// ART: item/u60 to u64 (check the numbers in UNIQ): The Tuning Fork, The Late Bell (hand bell on a cord), Struck Every Year (staff with a melted copper tip), The Wet Coat, The Thirteenth Stroke (wraps, a clock face stitched on the back)
