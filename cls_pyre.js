'use strict';
// GRAVETIDE - the Wrecklight: what is its own in a fight. No DOM in here. Loaded after world.js. It wraps Combat.prototype, CREWB, IT, GROUND, BOARD and WORLD; every wrap asks first for the thing that turns it on.
// In plain words: you put a light where you want them (free, once a turn, moved as often as you like until the turn ends), your coals leave fire on the ground, a burning monster that dies passes its fire on, and Burn the Boats sets off every fire on the screen at once.
// What changes with the levels: 5 Tar Barrel, 7 fire jumps, 10 Running Fire (another main card), 13 smoke, 16 you can call them in. The first class point falls between.
// Events for the screen:
//   light {y, c, all: [[y,c]..]}      the light was put down or moved. all: every light, with The Second Lamp there are two
//   lured {id}, collapse {y, c, n}    as before. n: how many it caught
//   ground {L}                        fire on the ground is kind 'fire' with n turns left (99: until used), oil is 'oil'
//   haz {k: 'fire', L}                squares that catch light now
//   fx {k: 'leap', y, c, to: [ids], n}      a burning monster died and its fire jumps to these. n: Fire xN this turn
//   fx {k: 'chain', n}                Fire x4: you gain a breath
//   fx {k: 'firehit', id, y, c, d}    somebody is burned by the ground he stands on or is pushed on to
//   fx {k: 'blaze', L}                Burn the Boats: these fires go up and are gone
//   fx {k: 'roll', from, L, end}      a tar barrel rolls over L and stops at end
//   fx {k: 'eye', id, from}           Evil Eye settles on id. from: the one it jumped from, or nothing
//   lured {id} also comes in your own turn, when you call them in (the act 'call')
//   fx {k: 'warm', from, to}          Warm Feet: from one fire to another
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
const PYRE = (() => {
  const X = {}, P = Combat.prototype, { DIR, on, gap } = BOARD, F = X.F = { lvl: 7, call: 16, smoke: 13, choke: 35, damp: 50, dazzle: 40, edge: .7, pass: .5, all: .8, reach: 1.5, breath: 4, burn: .5, you: .08, turns: 2, oil: 3, hot: 2, boats: .45, boatsMax: 3, light: .6, more: .1, most: 5, calls: 2, calls20: 3, far: 4, sleep: 2, lamp2: .7, coat: 3, slick: 3, interest: 8, interestMax: 80, warm: 5, walk: .3, match: .6, tar: 4, tarN: 3 };
  // call: the level at which you can call them in, smoke: the level from which a burning monster hits you choke% less, and damp% less when he bursts, dazzle: Dazzled, edge: Emberlob on the squares beside its own
  // lvl: when fire starts to jump. pass: share of a burn that jumps, all: the same for an Ashmother, reach: how far. breath: Fire xN that gives a breath. burn: a turn in fire, as a share of the main card. you: the same for you, as a share of life. turns, oil: how long fire lasts on bare ground and on oil, hot: times the damage on oil
  // boats: each fire near a monster adds this much of Burn the Boats, at most boatsMax times. light, more, most: the light's blast, more for each one caught, up to so many. far: how far from you it can stand. sleep: sleepers this near wake and walk to it
  const mineC = X.on = C => !!(C.S.f_light || C.S.f_neverout), chains = C => !!C.S.f_burnspread || mineC(C) && C.h.lvl >= F.lvl, cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d));
  const at = (C, y, c) => GROUND.at(C, y, c), isFire = X.isFire = (C, y, c) => at(C, y, c)?.k === 'fire', tell = C => C.emit({ t: 'ground', L: C.W ? WORLD.view(C) : GROUND.view(C) }), bare = (C, y, c) => on(y, c) && !BOARD.solid(C.grid[y][c]) && !C.ter?.[y]?.[c];
  const each = f => { for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) f(y, c); }, fires = X.fires = C => { const o = []; if (C.ter) each((y, c) => { if (C.ter[y][c]?.k === 'fire') o.push([y, c]); }); return o; };
  const last = (C, n) => C.S.f_neverout ? 99 : n + Math.min(2, C.S.fireT || 0);

  // ================= fire on the ground =================
  // what a turn on a burning square takes from this monster
  X.heat = (C, e, t) => { const M = C.K.main; if (!M) return 0; let d = 0; for (const k of TYPES) if (M.raw[k]) d += M.raw[k] * C.resF(e, 'fire', M.S.pen); return d * F.burn * (t?.hot ? F.hot : 1) * M.dotMul * (M.minion ? 1.6 : 1) * C.mine(M, e) * C.theirs(e) * (1 + (C.S.t_burnsq || 0) / 100) * (1 + (C.interest || 0) / 100); };
  // burning oil does a monster at most as much in a turn as F.slick of your main cards, however hot you burn. now: it is happening, so it counts
  X.slick = (C, e, t, d, now) => { if (!t?.hot || !C.K.main) return d; const had = e.slickT === C.turn ? e.slick || 0 : 0, r = Math.min(d, Math.max(0, C.expect(C.K.main, e, 1) * F.slick - had)); if (now) { e.slickT = C.turn; e.slick = had + r; } return r; };
  X.scorch = (C, e, by) => { if (e.hp <= 0) return; let t = by || null; for (let y = e.y; y < e.y + e.h; y++) for (let c = e.c; c < e.c + e.w; c++) { const q = at(C, y, c); if (q?.k === 'fire' && q.my && (!t || q.hot)) t = q; } if (!t) return; const d = X.slick(C, e, t, X.heat(C, e, t), 1), [y, c] = C.pos(e); if (d <= 0) return; C.emit({ t: 'fx', k: 'firehit', id: e.id, y, c, d }); if (!e.burn) C.setBurn(e, d * .25, 2, C.K.main); C.hurt(e, d, 'dot', false, C.K.main); };
  // lay fire on bare ground. Water puts it out, oil goes up as a whole
  X.lay = (C, L, hot) => { if (!C.ter || C.over) return; const o = []; for (const [y, c] of L) { const t = at(C, y, c); if (t?.k === 'oil') { GROUND.light(C, y, c); continue; } if (t?.k === 'fire') { t.n = Math.max(t.n || 0, last(C, F.turns)); t.my = 1; continue; } if (!bare(C, y, c)) continue; C.ter[y][c] = { k: 'fire', n: last(C, F.turns), my: 1, ...(hot ? { hot: 1 } : {}) }; o.push([y, c]); } if (o.length) { C.emit({ t: 'haz', k: 'fire', L: o }); tell(C); } };
  const light0 = GROUND.light; GROUND.light = (C, y, c) => { if (!mineC(C)) return light0(C, y, c); const L = GROUND.patch(C, y, c); if (!L.length || at(C, y, c).k !== 'oil') return; for (const [a, b] of L) C.ter[a][b] = { k: 'fire', n: last(C, F.oil) + (C.ending > 1 ? 1 : 0), my: 1, hot: 1 }; C.emit({ t: 'haz', k: 'fire', L }); tell(C); X.touch(C, L); for (const e of [...C.ents.values()]) if (L.some(([a, b]) => e.y <= a && a < e.y + e.h && e.c <= b && b < e.c + e.w)) X.scorch(C, e); CREWB.fire(C, 'ground', { k: 'fire' }); };
  // the kegs of your Powder Boys, on these squares
  X.touch = (C, L) => { for (const m of [...C.crew]) if (m.id === 'powder' && C.crew.includes(m) && L.some(([y, c]) => y === m.y && c === m.c)) CREWB.fall(C, m); };
  const boomed0 = GROUND.boomed; GROUND.boomed = (C, b) => { boomed0(C, b); if (b.ty === 'fire' && C.crew?.length) X.touch(C, C.crew.filter(m => Math.hypot(m.y - b.y, m.c - b.c) <= b.r).map(m => [m.y, m.c])); };
  const struck0 = GROUND.struck; GROUND.struck = (C, I, L, y, c) => { if (I.sk.tar) return; struck0(C, I, L, y, c); if (C.over || !(I.raw?.fire > 0 && I.raw.fire >= I.total * .3)) return; X.touch(C, ['chain', 'proj', 'single', 'random'].includes(I.sk.shape) ? C.hitAt || [] : L); if (I.sk.lays) X.lay(C, I.sk.run ? L : [[y, c]]); };
  // walking through: when the only way to where he ended up led over your fire, he burns for a turn of it
  const walk0 = BOARD.walk; BOARD.walk = (C, e) => {
    if (!mineC(C) || INTENT[e.ty]?.fly || !fires(C).length) return walk0(C, e); const a = e.y, b = e.c; walk0(C, e); if (e.y === a && e.c === b) return; let hit = at(C, e.y, e.c); if (!(hit?.k === 'fire' && hit.my)) {
      hit = null; const seen = new Set([a * COLS + b]), sp = e.sp + (C.tideUp > 2 ? 1 : 0); let q = [[a, b]], got = 0, met = null; for (let s = 0; s < sp && !got; s++) { const n = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const Y = y + DIR[i][0], Z = c + DIR[i][1]; if (!on(Y, Z) || seen.has(Y * COLS + Z)) continue; seen.add(Y * COLS + Z); if (Y === e.y && Z === e.c) got = 1; const t = at(C, Y, Z); if (t?.k === 'fire' && t.my) { if (!met || t.hot) met = t; continue; } if (!C.grid[Y][Z]) n.push([Y, Z]); } q = n; } if (!got) hit = met; }
    if (hit) (C.crossed = C.crossed || []).push([e, hit]);
  };
  // your turn is over: whoever stands in your fire burns, then the burns on them tick
  const tick0 = P.tickDots; P.tickDots = function () { if (this.ter && fires(this).length) { for (const e of [...this.ents.values()]) X.scorch(this, e); this.explosions(); } tick0.call(this); };
  X.youF = C => C.S.f_walkfire ? 0 : F.you * (C.S.f_tarcoat ? .6 : 1) * Math.max(0, 1 - (C.S.haz || 0) / 100);
  const end0 = GROUND.endTurn; GROUND.endTurn = C => { if (C.crossed?.length) { const L = C.crossed; C.crossed = null; for (const [e, t] of L) if (C.ents.has(e.id)) X.scorch(C, e, t); C.explosions(); if (C.over) return; } if (at(C, C.me.y, C.me.c)?.my && isFire(C, C.me.y, C.me.c) && C.ents.size && !C.over && !C.fell) { const d = X.youF(C) * usualLife(C); if (d) { C.wetBy = 'fire'; C.lose(d, 'dot'); if (C.fell && !C.over) BOARD.land(C); } } if (C.over) return; const e = C.ending; C.ending = 2; end0(C); C.ending = e; };
  const dang0 = GROUND.danger; GROUND.danger = (C, y, c) => { const t = C.ter?.[y]?.[c]; let d = dang0(C, y, c); if (t?.my && t.k === 'fire' && C.ents.size) d += usualLife(C) * (X.youF(C) - GROUND.G.you * Math.max(0, 1 - (C.S.haz || 0) / 100)); return Math.max(0, d); };
  // a Bursting monster beside you that your fire will kill when the turn ends goes off in your face, and the warning says so
  const threat0 = IT.threat; IT.threat = C => {
    const T = threat0(C); if (!C.ter || !mineC(C) || C.over) return T; let x = 0, n = 0; for (const e of C.only ? [C.only] : C.ents.values()) if (!e.boss && e.hp > 0 && (e.mods.includes('burst') || MON[e.ty]?.burst) && gap(e, C.me.y, C.me.c) <= 1 && X.due(C, e) >= e.hp) { n++; let d = e.dmg * 1.3 * (1 - C.D.res.fire / 100) * C.S.more_taken * IT.guard(C, e, 0, 1) * smoke(C, e, 1) / smoke(C, e, 0); x += softBlow(C, d, e) * (C.S.f_nohit ? 1 / 3 : 1); }
    if (!x) return T; T.dmg = Math.round(T.dmg + x); T.lines = [...T.lines, { text: n > 1 ? `${n} burst when they burn to death` : 'Bursts when he burns to death', dmg: Math.round(x) }]; T.life = Math.round(T.life + Math.max(0, x - (T.life ? 0 : Math.max(0, C.ward + C.barrier - T.dmg + x)))); T.dead = T.life >= C.life; return T;
  };
  // smoke: whoever burns hits you less, and a body that died burning goes off at half
  const smoke = (C, e, dead) => e && e.burn && mineC(C) && C.h.lvl >= F.smoke ? 1 - (dead ? F.damp : F.choke) / 100 : 1;
  const guard0 = IT.guard; IT.guard = (C, e, ...a) => guard0(C, e, ...a) * smoke(C, e, e?.hp <= 0);
  const pushed0 = IT.pushed; IT.pushed = (C, e) => { pushed0(C, e); if (C.ter && e.hp > 0) X.scorch(C, e); };

  // ================= fire that jumps =================
  // a burn remembers what your cards gave it (o), so a long chain adds up and does not run away
  const setBurn0 = P.setBurn; P.setBurn = function (e, d, n, by) { return setBurn0.call(this, e, d * (1 + (this.interest || 0) / 100), n, by); };
  X.leap = (C, e, b, y, c) => {
    const to = C.around(y, c, F.reach + (C.S.f_onematch ? 1 : 0)).filter(n => n !== e), v = (b.o ?? b.d) * (C.S.f_burnspread ? F.all : F.pass); C.fchain = (C.fchain || 0) + 1; C.emit({ t: 'fx', k: 'leap', y, c, to: to.map(n => n.id), n: C.fchain });
    if (C.S.f_compound) C.interest = Math.min(F.interestMax, (C.interest || 0) + F.interest); if (C.S.f_chainfeed && C.fchain === 2) C.drawN(1); if (C.fchain === F.breath) { C.gainMana(1); C.emit({ t: 'fx', k: 'chain', n: C.fchain, mana: C.mana }); }
    for (const n of to) { if (n.hp <= 0) continue; const u = n.burn; n.burn = u ? { ...u, o: u.o ?? u.d, d: u.d + v, n: Math.max(u.n, b.n, 1) } : { d: v, o: v, n: Math.max(2, b.n), by: b.by, k: 1 }; C.emit({ t: 'ail', id: n.id, k: 'burn' }); C.hurt(n, v * C.theirs(n), 'dot', false, b.by, true); if (C.over) return; }
  };
  const kill0 = P.kill; P.kill = function (e, I, over) {
    const had = this.ents.has(e.id), b = e.burn, eye = e.eye && e.hexT > 0 ? { hex: e.hex, n: e.hexT } : null, [y, c] = this.pos(e); kill0.call(this, e, I, over); if (!had || this.over || this.whole === 2) return;
    if (eye) { const n = this.around(y, c, 99).filter(x => x !== e && !x.slp).sort((a, q) => this.dist(a, y, c) - this.dist(q, y, c))[0]; if (n) X.mark(this, n, eye.hex, eye.n, e.id); } if (b && this.S.f_ashes) X.lay(this, [[Math.round(y), Math.round(c)]]); if (b && !e.boss && chains(this)) X.leap(this, e, b, y, c);
  };

  // ================= Evil Eye: one monster, and when he dies the next =================
  X.mark = (C, e, a, n, from) => { e.eye = 1; e.hex = Math.max(e.hexT ? e.hex : 0, a); e.hexT = Math.max(e.hexT || 0, n); C.emit({ t: 'ail', id: e.id, k: 'hex' }); C.emit({ t: 'fx', k: 'eye', id: e.id, from }); };
  P.eye = function (a) { const L = [...this.ents.values()].filter(e => e.hp > 0), A = this.aimAt && this.at(...this.aimAt); if (!L.length) return; const w = e => (e.eye && e.hexT ? -1e15 : 0) + (e.slp ? -1e14 : 0) + e.hp; const e = A && A.hp > 0 && !(A.eye && A.hexT) ? A : L.sort((p, q) => w(q) - w(p))[0]; X.mark(this, e, a, 3); };
  const play0 = P.play; P.play = function (i, y, c) { this.aimAt = on(y, c) ? [y, c] : null; const r = play0.call(this, i, y, c); this.aimAt = null; return r; };

  // ================= the False Light =================
  // C.light is one light, or two with The Second Lamp: { y, c, o: { y, c } }
  const lights = X.lights = C => C.light ? [C.light, ...(C.light.o ? [C.light.o] : [])] : [], ready = X.ready = C => !!C.S.f_light && !C.over && !C.halt && !C.ending && (!C.lit || !!C.light) && !(C.called && C.light && !C.S.f_dawn);
  // calling them in: they walk to the light now, not when your turn ends. With Early Morning it costs nothing, the light goes off at once and you can put down another
  const knows = C => !!C.S.f_light && (C.S.f_dawn || C.h.lvl >= F.call), price = C => C.S.f_dawn ? 0 : 1, canCall = X.canCall = C => knows(C) && !!C.light && !C.called && !C.over && !C.halt && !C.ending && C.mana >= price(C);
  X.call = C => { if (!canCall(C)) return false; C.called = 1; C.back = null; C.mana -= price(C); const L = [...X.pull(C).keys()]; C.lure(); for (const e of L) { e.lured = 0; e.moved = 0; } if (C.S.f_dawn && !C.over) { C.collapse(); C.lit = 0; } if (!C.over) { IT.plan(C); C.after(); } return true; };
  X.spots = C => { const o = [], m = C.me; if (!ready(C)) return o; each((y, c) => { const d = cheb(y, c, m.y, m.c); if (d && d <= F.far && (!C.grid[y][c] || C.grid[y][c] <= -10)) o.push([y, c]); }); return o; };
  X.put = (C, y, c) => { if (!ready(C) || !on(y, c) || !X.spots(C).some(p => p[0] === y && p[1] === c)) return false; const L = lights(C); if (L.some(l => l.y === y && l.c === c)) return false; if (C.S.f_lamp2 && L.length) C.light = { y, c, o: { y: L[0].y, c: L[0].c } }; else C.light = { y, c }; C.lit = 1; C.back = null; C.emit({ t: 'light', y, c, all: lights(C).map(l => [l.y, l.c]) }); IT.plan(C); C.emit({ t: 'state', ...C.snap() }); return true; };
  // rock between him and the light: he does not see it. Rares and bosses know better
  const walled = (C, e, l) => { const n = Math.ceil(C.dist(e, l.y, l.c) * 2); for (let i = 1; i < n; i++) if (C.grid[Math.round(e.y + (l.y - e.y) * i / n)]?.[Math.round(e.c + (l.c - e.c) * i / n)] === ROCK) return true; return false; };
  const drawn = (C, l) => { const r = BOARD.T.light + (C.S.t_lightfar ? 2 : 0); return [...C.ents.values()].filter(e => !e.boss && e.r < 2 && !e.rival && !walled(C, e, l) && !e.slp && !e.frz && e.hp > 0 && !(e.baitT && e.baitT === C.turn - 1) && C.dist(e, l.y, l.c) <= r).sort((a, b) => C.dist(a, l.y, l.c) - C.dist(b, l.y, l.c) || b.y - a.y); };
  X.pull = C => { const o = new Map(); if (!C.light) return o; for (const l of lights(C)) { let k = 0; for (const e of drawn(C, l)) { if (k >= (C.h.lvl >= 20 ? F.calls20 : F.calls) + C.S.lightN) break; if (o.has(e)) continue; o.set(e, l); k++; } } return o; };
  P.toLight = function () { return [...X.pull(this).keys()]; };
  // those asleep beside it get up and walk to it with the rest: a way to choose where a fight starts, without the water
  P.lure = function () {
    if (this.W) for (const l of lights(this)) for (const e of [...this.ents.values()]) if (e.slp && e.pk != null && gap(e, l.y, l.c) <= F.sleep && !walled(this, e, l)) WORLD.rouse(this, this.W.packs[e.pk], 'near');
    for (const [e, { y, c }] of X.pull(this)) { if (e.hp <= 0) continue; e.lured = 1; e.baitT = this.turn; e.moved = 0; for (let s = 0; s < e.sp + 1; s++) { let b = null, bd = this.dist(e, y, c); for (const [vy, vx] of DIR) { const Y = e.y + vy, Z = e.c + vx; if (!on(Y, Z) || this.grid[Y][Z]) continue; const d = Math.hypot(Y - y, Z - c); if (d < bd - .01) { bd = d; b = [Y, Z]; } } if (!b) break; this.put(e, 0); [e.y, e.c] = b; this.put(e, 1); e.moved = 1; this.emit({ t: 'move', id: e.id, y: e.y, c: e.c, lured: 1 }); if (isFire(this, e.y, e.c) && e.hotT !== this.turn) { e.hotT = this.turn; X.scorch(this, e); if (e.hp <= 0) break; } } this.emit({ t: 'lured', id: e.id }); } this.explosions();
  };
  X.blast = (C, n) => (F.light + F.more * Math.min(F.most, n)) * (1 + C.S.lightP / 100) * (C.S.f_lamp2 ? F.lamp2 : 1);
  P.collapse = function () {
    const L = lights(this), M = this.K.main; this.light = null; for (const { y, c } of L) { if (this.over) return; const A = this.around(y, c, 1.5), p = X.blast(this, A.length); this.emit({ t: 'collapse', y, c, n: A.length }); if (!M) continue; this.emit({ t: 'boom', y, c, rad: 1.5, ty: M.sk.ty });
      for (const e of A) { if (e.hp <= 0) continue; let d = 0; for (const t of TYPES) d += M.raw[t] * this.resF(e, t, M.S.pen); d *= p * this.mine(M, e); if (this.S.f_lightburn) this.setBurn(e, d * .25 * M.dotMul, M.dur, M); this.hurt(e, d * this.theirs(e), M.sk.ty, false, M); if (this.S.f_dazzle && e.hp > 0) { e.hex = Math.max(e.hexT ? e.hex : 0, F.dazzle); e.hexT = Math.max(e.hexT || 0, 2); this.emit({ t: 'ail', id: e.id, k: 'hex' }); } }
      GROUND.boomed(this, { y, c, r: 1.5, ty: 'fire' }); if (this.S.f_lightburn) X.lay(this, [[y, c]]); this.explosions(); this.beat(120); }
  };
  const frame0 = WORLD.frame; WORLD.frame = (C, oy, ox) => { const o = C.light?.o, dy = C.W.first ? 0 : oy - C.W.oy, dx = C.W.first ? 0 : ox - C.W.ox; frame0(C, oy, ox); if (o && C.light) { const q = { y: o.y - dy, c: o.c - dx }; C.light = { y: C.light.y, c: C.light.c, ...(on(q.y, q.c) ? { o: q } : {}) }; } };

  // ================= Burn the Boats, One Match and the tar barrel =================
  // how many fires touch each monster
  const stoked = (C, e) => Math.min(F.boatsMax, fires(C).filter(([y, c]) => gap(e, y, c) <= 1).length);
  // Running Fire: a straight line from you, one square longer for each radius, until it meets rock
  X.line = (C, I, y, c) => { const o = [], d = BOARD.dirTo(C.me.y, C.me.c, y, c); for (let s = 1; s <= I.sk.run + Math.max(0, I.rad - (I.sk.rad || 0)); s++) { const a = C.me.y + DIR[d][0] * s, b = C.me.c + DIR[d][1] * s; if (!on(a, b) || C.grid[a][b] === ROCK) break; o.push([a, b]); } return o; };
  // a thrown coal does not go over rock
  X.clear = (C, y, c) => { const m = C.me, n = cheb(y, c, m.y, m.c) * 2; for (let i = 1; i < n; i++) { const a = m.y + (y - m.y) * i / n, b = m.c + (c - m.c) * i / n; if (C.grid[Math.round(a)][Math.round(b)] === ROCK) return false; } return true; };
  const cells0 = P.cells; P.cells = function (I, y, c) { if (I.sk.tar) return X.rollTo(this, y, c).L; if (I.sk.run) return X.line(this, I, y, c); const o = cells0.call(this, I, y, c); if (I.sk.boats) { const s = new Set(o.map(p => p[0] * COLS + p[1])); for (const [a, b] of fires(this)) for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) if (on(i, j) && this.grid[i][j] !== ROCK && !s.has(i * COLS + j)) { s.add(i * COLS + j); o.push([i, j]); } } return o; };
  const targets0 = P.targets; P.targets = function (I, y, c) {
    if (I.sk.tar) { const r = X.rollTo(this, y, c); return r.e ? [[r.e, 1]] : []; } if (I.sk.run) return X.line(this, I, y, c).map(p => this.at(...p)).filter((e, i, L) => e && e.hp > 0 && L.indexOf(e) === i).map(e => [e, 1]); if (I.sk.edge) return targets0.call(this, I, y, c).map(([e, k]) => [e, gap(e, y, c) ? k * F.edge : k]); if (!I.sk.boats) return targets0.call(this, I, y, c); const m = this.me, r = [1.5, 1.5, 2.3, 3.2, 4.3, 9][Math.min(5, I.rad)], o = []; for (const e of this.ents.values()) { if (e.hp <= 0) continue; const k = (this.dist(e, m.y, m.c) <= r ? 1 : 0) + F.boats * stoked(this, e); if (k) o.push([e, k]); } return o.sort((a, b) => this.dist(a[0], m.y, m.c) - this.dist(b[0], m.y, m.c));
  };
  const cast0 = P.cast; P.cast = function (I, y, c, mul) {
    if (I.sk.tar) return X.barrel(this, I, y, c, mul); const L = I.sk.boats && this.ter ? fires(this) : []; if (L.length) this.emit({ t: 'fx', k: 'blaze', L }); cast0.call(this, I, y, c, mul); if (L.length && this.ter) { for (const [a, b] of L) if (this.ter[a][b]?.k === 'fire') this.ter[a][b] = null; tell(this); }
  };
  X.rollTo = (C, y, c) => { const d = BOARD.dirTo(C.me.y, C.me.c, y, c), L = []; let e = null; for (let s = 1; s <= F.tar + (C.S.sr_tar || 0); s++) { const a = C.me.y + DIR[d][0] * s, b = C.me.c + DIR[d][1] * s; if (!on(a, b) || BOARD.solid(C.grid[a][b])) break; L.push([a, b]); e = C.at(a, b); if (e) break; } return { d, L, e }; };
  X.barrel = (C, I, y, c, mul = 1) => {
    const n = 1 + I.echo; for (let k = 0; k < n && !C.over; k++) { const { d, L, e } = X.rollTo(C, y, c); if (!L.length) return; C.emit({ t: 'cast', id: I.id, ty: I.sk.ty, shape: 'column', y, c, rad: 0, echo: k, cells: L }); C.emit({ t: 'fx', k: 'roll', y: C.me.y, c: C.me.c, L, end: L[L.length - 1] }); C.beat(140); const lit = L.some(p => isFire(C, ...p));
      if (e) { C.hit(I, e, C.cardMul(!C.hand.length) * mul); if (e.hp > 0) C.knock(e, d, 1); if (e.hp > 0 && !L.some(([a, b]) => a === e.y && b === e.c) && gap(e, ...L[L.length - 1]) <= 1) L.push([e.y, e.c]); } const o = L.slice(-F.tarN).filter(p => bare(C, ...p)); for (const [a, b] of o) C.ter[a][b] = { k: 'oil' }; if (o.length) tell(C); if (lit && o.length) for (const p of o) GROUND.light(C, ...p); C.explosions(); }
  };
  const inReach0 = P.inReach; P.inReach = function (I, y, c) { return I.sk.tar ? X.rollTo(this, y, c).L.length > 0 && (y !== this.me.y || c !== this.me.c) : inReach0.call(this, I, y, c) && (!I.sk.edge || X.clear(this, y, c)); };
  const canHit0 = P.canHit; P.canHit = function (I) { return I.sk.tar ? [0, 2, 4, 6].some(d => X.rollTo(this, this.me.y + DIR[d][0], this.me.c + DIR[d][1]).L.length) : canHit0.call(this, I); };
  const vary = new WeakMap(), card0 = IT.card; IT.card = (C, card) => { const I = card0(C, card); if (!C.S.f_onematch || C.skillN || I.kind !== 'skill' || I.sk.shape !== 'blast' || C.casting && C.now && C.now.card !== card) return I; let J = vary.get(I); if (!J) { J = { ...I, rad: 0, raw: { ...I.raw }, total: I.total * (1 + F.match), one: 1 }; for (const t of TYPES) J.raw[t] *= 1 + F.match; vary.set(I, J); } return J; };

  // ================= on your feet in it =================
  const mine0 = IT.mine; IT.mine = (C, I, e) => { const m = mine0(C, I, e); return C.S.f_walkfire && C.ter && isFire(C, C.me.y, C.me.c) ? m * (1 + F.walk) : m; };
  const warm = C => C.S.f_warmfeet && !C.warmed && C.ter && isFire(C, C.me.y, C.me.c), warmTo = C => fires(C).filter(([y, c]) => !C.grid[y][c] && cheb(y, c, C.me.y, C.me.c) <= F.warm);
  const sticky0 = GROUND.sticky; GROUND.sticky = (C, y, c) => C.coatOn ? false : sticky0(C, y, c);
  const steps0 = P.steps; P.steps = function () { this.coatOn = this.S.f_tarcoat ? 1 : 0; const o = warm(this) && this.stepCost() && this.mana < 1 ? new Map() : steps0.call(this); this.coatOn = 0; if (warm(this) && !this.grabbed()) for (const [y, c] of warmTo(this)) o.set(y * COLS + c, { y, c, path: [[y, c]], warm: 1 }); return o; };
  const canStep0 = P.canStep; P.canStep = function () { return canStep0.call(this) || !this.over && !this.grabbed() && !!warm(this) && warmTo(this).length > 0; };
  const step0 = P.step; P.step = function (y, c) {
    const from = [this.me.y, this.me.c], w = warm(this) && isFire(this, y, c) && this.steps().get(y * COLS + c), coat = this.S.f_tarcoat && this.steps().get(y * COLS + c); if (w?.warm) { this.free++; } const r = step0.call(this, y, c); if (!r) { if (w?.warm) this.free--; return r; } if (w?.warm) { this.warmed = 1; this.back = null; this.emit({ t: 'fx', k: 'warm', from, to: [y, c] }); }
    if (coat && !coat.warm) { let n = 0; const [dy, dx] = [this.me.y - y, this.me.c - c]; for (const [a, b] of [from, ...coat.path.slice(0, -1)]) { if ((this.coated || 0) >= F.coat) break; const p = [a + dy, b + dx]; if (!bare(this, ...p)) continue; this.ter[p[0]][p[1]] = { k: 'oil' }; this.coated = (this.coated || 0) + 1; n++; } if (n) { this.back = null; tell(this); } } return r;
  };
  const start0 = P.startTurn; P.startTurn = function () { if (this.interest && this.W?.fight && !this.fchain) this.interest = 0; this.fchain = 0; this.warmed = 0; this.coated = 0; this.called = 0; this.crossed = null; start0.call(this); };
  const stats0 = TR.stats; TR.stats = S => { stats0(S); if (S.f_walkfire) S.wardrate = 0; if (S.f_neverout) S.f_light = 0; return S; };
  globalThis.ARTAS = globalThis.ARTAS || {};

  // ================= what the interface asks =================
  const f0 = v => v >= 1e6 ? (v / 1e6).toFixed(1) + 'm' : v >= 1e4 ? Math.round(v / 1e3) + 'k' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : String(Math.round(v));
  // what fire takes from this monster when you end the turn: the ground under it and the burn on it
  X.due = (C, e) => { let t = null; if (C.ter) for (let y = e.y; y < e.y + e.h; y++) for (let c = e.c; c < e.c + e.w; c++) { const q = at(C, y, c); if (q?.k === 'fire' && q.my && (!t || q.hot)) t = q; } return (t ? X.slick(C, e, t, X.heat(C, e, t)) : 0) + (e.burn ? e.burn.d * C.theirs(e) : 0); };
  const sig0 = P.sig; P.sig = function () {
    if (!mineC(this)) return sig0.call(this); const S = this.S, l = lights(this), L = fires(this), r = ready(this), n = this.toLight().length, marks = []; for (const e of this.ents.values()) { const d = e.hp > 0 ? X.due(this, e) : 0; if (d > 0) marks.push({ id: e.id, s: f0(d), kill: d >= e.hp ? 1 : 0 }); }
    return { k: 'light', on: l.length > 0, ready: r && !l.length, y: l[0]?.y, c: l[0]?.c, all: l.map(q => [q.y, q.c]), n: 3 + S.lightN, draws: n, fire: L.length, chain: this.fchain || 0, chains: chains(this) ? 1 : 0, interest: this.interest || 0, line: this.fchain > 1 ? `Fire x${this.fchain}` : l.length ? `Draws ${n}` : L.length ? `${L.length} burning square${L.length > 1 ? 's' : ''}` : r ? 'Light ready' : 'No light', marks,
      acts: S.f_light ? [{ id: 'light', n: 'False Light', s: l.length ? 'move it' : 'free', on: r ? 1 : 0, why: r ? '' : this.halt ? 'Choose first' : this.called ? 'They have been called' : 'Not on this turn', aim: X.spots(this) }, ...(knows(this) && this.light ? [{ id: 'call', n: 'Call them in', s: price(this) ? '1 breath' : 'free', on: canCall(this) ? 1 : 0, why: this.called ? 'Once a turn' : 'You need 1 breath' }] : [])] : [] };
  };
  // what one light standing there would do: who walks to it, and what each takes
  X.look = (C, y, c) => { const was = C.light; C.light = { y, c, ...(C.S.f_lamp2 && was ? { o: { y: was.y, c: was.c } } : {}) }; const L = drawn(C, { y, c }).slice(0, 3 + C.S.lightN); C.light = was; const M = C.K.main, near = C.around(y, c, 1.5).filter(e => !L.includes(e)), ids = [...L, ...near.filter(e => e.boss || e.slp || e.frz || e.sp < 1)], all = L.length || near.length ? ids : []; return { draw: L, hit: all, d: M ? X.blast(C, all.length) * M.total : 0 }; };
  const act0 = P.sigAct; P.sigAct = function (id, y, c) { return id === 'light' ? X.put(this, y, c) : id === 'call' ? X.call(this) : act0 ? act0.call(this, id, y, c) : false; };
  const view0 = P.sigView; P.sigView = function (id, y, c) { if (id === 'call') return { cells: [], ids: this.toLight().map(e => e.id), text: this.S.f_dawn ? 'They walk to your light now, and it goes off' : 'They walk to your light now' }; if (id !== 'light') return view0 ? view0.call(this, id, y, c) : null; const v = X.look(this, y, c), cells = []; each((a, b) => { if (Math.hypot(a - y, b - c) <= 1.5 && this.grid[a][b] !== ROCK) cells.push([a, b]); }); const wakes = this.W && [...this.ents.values()].some(e => e.slp && gap(e, y, c) <= F.sleep); return { cells, ids: v.hit.map(e => e.id), text: wakes ? 'Wakes them, and they walk to it' : v.hit.length ? `${v.draw.length ? `Draws ${v.draw.length}. ` : ''}Hits ${v.hit.length > 1 ? 'each ' : ''}for ${f0(v.d)}` : 'Nobody near enough' }; };
  const prac0 = IT.practice; IT.practice = (h, D = buildAll(h)) => { const L = prac0(h, D); if (h.cls !== 'pyre') return L; for (const q of L) { const I = D.K[q.slot]; let v = 0; if (!I.sk.dot && !I.minion) { let t = I.raw.fire * .2 * I.dotMul * I.ail, s = 0; for (let i = 0; i < Math.min(3, I.dur); i++) { s += t; if (i < 3) t *= 1.25; } v = s * Math.min(1, I.S.burnC / 100) + (I.sk.lays && D.K.main ? (I.sk.run ? 1 : 2) * D.K.main.total * F.burn * D.K.main.dotMul : 0); } q.over = Math.round(q.hit + v); } return L; };
  // what the numbers on the sheet cannot see: fire on the ground and fire that jumps grow with damage over time
  const worth0 = IT.worth; IT.worth = (S, D) => { const w = worth0(S, D); let f = 1; const M = D.K.main; if (!M?.sk.lays) return w; const c = M.critC / 100, h = c * M.critM + 1 - c, dot = F.burn * M.dotMul * (1 + (S.t_burnsq || 0) / 100), burn = .15 * M.dotMul * M.ail; f *= (h + burn + dot * (.35 + .1 * Math.min(2, S.fireT || 0)) + (S.f_burnspread ? .15 : .1) * M.dotMul * M.ail * (S.f_onematch ? 1.25 : 1)) / (h + burn); if (S.f_onematch) f *= .95; if (S.f_compound) f *= 1.18; if (S.f_lamp2) f *= 1.12; if (S.f_walkfire) f *= 1.08; if (S.f_neverout) f *= .97; if (S.f_chainfeed) f *= 1.06; if (S.f_tarcoat) f *= 1.08; if (S.f_warmfeet) f *= 1.05; if (S.t_lightfar) f *= 1.04; if (S.f_dawn) f *= 1.2; if (S.f_dazzle) f *= 1.15; if (S.f_ashes) f *= 1.1; return w * Math.sqrt(f); /* power() counts this twice */ };

  // ================= for the bots =================
  // where to put the light: worth is what it saves you and what it does, in lives of a Husk
  X.bestLight = C => {
    const T = new Map(), pool = Math.max(1, C.life + C.ward), ml = monLife(C.map.tier), was = C.light; C.light = null; for (const e of C.ents.values()) if (!e.slp) { C.only = e; T.set(e, IT.threat(C).dmg); } C.only = null; C.light = was; let b = null;
    for (const [y, c] of X.spots(C)) { const v = X.look(C, y, c); if (!v.hit.length) continue; let w = 0; for (const e of v.draw) w += (T.get(e) || 0) / pool * 8 + .05; for (const e of v.hit) w += Math.min(e.hp, v.d) / ml; if (C.W && [...C.ents.values()].some(e => e.slp && gap(e, y, c) <= F.sleep)) w -= 2; w -= .02 * cheb(y, c, C.me.y, C.me.c); if (!b || w > b.v) b = { y, c, v: w }; } return b;
  };
  X.botHint = C => {
    if (!ready(C) || !C.ents.size || C.W && WORLD.quiet(C)) return null; const k = C.turn * 10 + (C.light ? 1 : 0); if (C.lightAsk === k) return null; const spent = !C.hand.some(q => C.canPay(q) && C.K[q.s].kind === 'skill' && C.canHit(C.K[q.s])); if (C.light && !spent) return null; C.lightAsk = C.light ? k : k + 0; const b = X.bestLight(C); if (!b || lights(C).some(l => l.y === b.y && l.c === b.c)) return null; return ['light', b.y, b.c];
  };
  // tar first, if it reaches somebody and a coal can follow
  const tarHint = C => { const i = C.hand.findIndex(k => C.K[k.s].sk?.tar && C.canPay(k)); if (i < 0 || C.tarT === C.turn || C.mana < C.costOf(C.hand[i]) + 1 || !C.hand.some(k => C.K[k.s].sk?.lays)) return false; let b = null, bv = 1; for (const [vy, vx] of DIR) { const r = X.rollTo(C, C.me.y + vy, C.me.c + vx); if (!r.e || r.e.boss && r.L.length < 2) continue; const v = [...C.ents.values()].filter(e => !e.slp && r.L.some(([a, c]) => gap(e, a, c) <= 1)).length + (r.e.hp > C.K.main.total * 1.5 ? 1 : 0); if (v > bv) { bv = v; b = [C.me.y + vy, C.me.c + vx]; } } if (!b) return false; C.tarT = C.turn; return C.play(i, ...b); };
  (globalThis.HINTS = globalThis.HINTS || {}).pyre = C => tarHint(C);
  // worth a breath when two or more come and a card that hits several can follow
  const callHint = C => canCall(C) && (C.S.f_dawn || C.mana > 2 && C.hand.some(k => C.K[k.s].sk?.lays || C.K[k.s].sk?.boats)) && X.pull(C).size > (C.S.f_dawn ? 0 : 1) ? ['call'] : null;
  const tac0 = BOARD.tactics; BOARD.tactics = (C, w) => (C.S.f_light && (X.botHint(C) || callHint(C))) || tac0(C, w);
  const do0 = P.doTactic; P.doTactic = function (t) { return t && t[0] === 'light' ? X.put(this, t[1], t[2]) : t && t[0] === 'call' ? X.call(this) : do0.call(this, t); };
  return X;
})();
if (typeof module !== 'undefined') module.exports = globalThis.PYRE = PYRE;
// ART: skill/tar - a tar barrel rolling along wet boards, a black trail behind it
// ART: skill/fuse - a narrow line of fire running away over wet sand, seen from behind it
// ART: uniq The Second Lamp - two small ship's lamps on one hook, only one of them lit
// ART: uniq Tar Coat - a sailor's long coat stiff with tar, dripping at the hem
