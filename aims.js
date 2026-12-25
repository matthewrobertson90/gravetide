'use strict';
// GRAVETIDE - what a map asks of you. About one chart in three wants something other than the boss at the end: Strip the wreck, The runner, Hold the winch. No DOM in here. Loaded after world.js, before the classes.
// A chart carries aim: 'strip' | 'run' | 'hold', EG.build puts it on the map (map.aim, and map.who for the runner), and everything below asks for map.aim first. Why it is so: studio/open/DESIGN.md, decision 15.
// Most of it wraps WORLD, BOARD, IT and Combat.prototype, as the classes do. What could not be wrapped is marked map.aim in world.js, engine.js and endgame.js.
// What an aim knows about itself while you play is C.W.aimS (k says which), in rows of the whole shore, so that a copy of the fight (fore.js) copies it too.
//   strip { n opened, lost under water, cum paid so far, ex when the captain's own rolls fall }   things of kind 'crate' and 'jetty'
//   run   { pk his pack, run: { wait, n legs left, path [[row, col]..], line } or null, held, away, last }   his body is e.runner
//   hold  { wound, need, side, spots [[row, col]..], t, roll who is still to come, came }   a thing of kind 'winch' on a square of rock
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));

const AIMS = (() => {
  const X = {}, { DIR, on } = BOARD, P = Combat.prototype, cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d)), solid = g => g === ROCK || g === DEEP;
  const K = X.K = {
    strip: { packs: 5, bite: .5, rise: 1.75, wait: 4, cost: 4, pay: [10, 15, 20, 25, 30], gift: t => [null, t > 5 ? 'cur' : null, t > 5 ? 'item' : null, 'cur', 'item'], show: [0, 1, 2, 3, 3, 4], xp: t => 1 + .36 * t, salt: 2 },
    run: { packs: 5, at: [.7, .35], leap: 2, legs: 2, step: 2, mend: .1, pieces: 3, hp: .5, dmg: .75, xp: t => 1 + .36 * t, salt: 2 },
    hold: { need: 13, four: 4, every: 3, few: 3, most: 10, drop: 28, rare: 8, boon: 6, y: 4, c: 3, goers: 3, hpx: t => t < 5 ? 1.15 : 1.55, dmg: t => t < 5 ? 1 : 1.2, xp: t => Math.max(.4, .41 * t - .9), salt: 1.5 },
  };
  // strip. rise: rows the water comes up for each turn of a fight, wait: for a turn ended with nobody awake, cost: for a crate. pay: what the first, second... crate you open holds, in percent of the boss's pay. gift: what lies on top of that. show: how many pieces lie in his chest at the jetty, by crates opened
  // run. at: shares of his life at which he makes for the far end, legs: turns he runs, step: squares a turn, mend: what he gets back when he is away
  // hold. need: winds, four: how many come at once, every: turns between them, few: so few left and the next are called, most: on the ground at once, drop: how many of them carry anything, rare: the wind at which a rare one joins, boon: the wind that brings a blessing, y, c: where the winch stands, goers: how many of each four make for the winch, hpx, dmg: their life and blows, as there is no boss
  // xp, salt: how much of a boss's experience and salt the whole of it is worth, so that a map pays the same as one with a boss, whose packs are longer (tests/aims.js measures it)
  X.INFO = { strip: { n: 'Strip the wreck' }, run: { n: 'The runner' }, hold: { n: 'Hold the winch' } }; X.IDS = Object.keys(X.INFO); X.ok = a => X.IDS.includes(a);
  X.fits = c => !!c && !!ATL[c.cid] && !ATL[c.cid].g && c.cid !== 'tide' && !c.sp && !c.free && c.t > 1;
  const RUN1 = () => SALVORS.filter(s => !s.n2), /* one body: the Misses Tarn are two */ HER = { he: 'she', He: 'She', him: 'her', his: 'her', His: 'Her' }; X.her = (s, who) => who === 'r_widow' ? s.replace(/\b(he|He|him|his|His)\b/g, w => HER[w]) : s;
  X.whoOf = c => c.who && SALVOR[c.who] ? c.who /* a mission may name him */ : RUN1()[Math.abs(Math.floor(+c.id || 0)) % RUN1().length].id;
  const st = C => C.map.aim && C.W ? C.W.aimS || null : null, is = (C, k) => C.map.aim === k && !!st(C);
  X.is = is;

  // ================= the boss's pay =================
  // share: how much of it. all: with what only a boss carries: his chart, the ink, the seal, the Kept, the tolls
  const body = (C, at, x) => ({ boss: BOSSES[C.map.boss], r: 3, mods: [], ty: BOSSES[C.map.boss].art, y: at.y, c: at.c, ...x });
  X.extras = (C, at, o = {}) => { if (C.map.eg) for (let i = C.ap.bossagain ? 2 : 1; i > 0; i--) EG.onKill(C, body(C, at, o)); };
  X.pay = (C, share, at) => {
    const L = C.lp, q = K[C.map.aim], xp = killXp(C.map.tier) * 30 * share * q.xp(C.map.tier) * (1 + C.S.xp / 100) * xpFade(C.h.lvl, C.map.tier); C.xp += xp; C.emit({ t: 'xp', v: xp, y: at.y, c: at.c, f: C.xpF() }); C.salt += LOOT.salt[3] * (1 + LOOT.saltT * C.map.tier) * L.salt * share * q.salt;
  };
  // the pieces the boss's chest shows when you come home
  X.show = (C, n) => is(C, 'strip') ? Math.max(0, n - 3 + K.strip.show[Math.min(5, st(C).n)]) : n;
  X.chest = C => !!st(C) && X.show(C, 3) > 0;

  // ================= laying it out =================
  X.waves = (C, W, size) => { const k = C.map.aim; if (k === 'strip' || k === 'run') while (W.length < K[k].packs) W.push({ k: 'pack', n: size() }); if (k === 'hold') while (W.reduce((a, w) => a + w.n, 0) < K.hold.drop - 4) W.push({ k: 'pack', n: size() }); };
  // squares you can walk to from the near end, with how far each is
  const reach = (W, from, stop = () => false) => { const D = new Map(), q = [from]; D.set(from[0] * W.w + from[1], 0); for (let i = 0; i < q.length; i++) { const [y, c] = q[i], d = D.get(y * W.w + c); for (let j = 0; j < 8; j += 2) { const a = y + DIR[j][0], b = c + DIR[j][1], k = a * W.w + b; if (a < 0 || b < 0 || a >= W.h || b >= W.w || D.has(k) || solid(W.g[a][b]) || stop(a, b)) continue; D.set(k, d + 1); q.push([a, b]); } } return D; };
  const mems = W => W.packs.flatMap(p => p.mem), taken = (W, y, c) => mems(W).some(m => !m.dead && m.wy === y && m.wc === c) || W.things.some(t => !t.used && t.y === y && t.c === c);
  X.place = C => { const W = C.W; if (C.map.aim === 'strip') strip(C, W); if (C.map.aim === 'run') runner(C, W); };
  function strip(C, W) {
    // the jetty stands in the sea at the far end, and the way to it is open
    for (let c = 0; c < W.w; c++) if (c !== 3) W.g[0][c] = DEEP; W.g[0][3] = null; for (const c of [2, 3, 4]) { W.g[1][c] = null; if (solid(W.g[2][c])) W.g[2][c] = null; } W.things.push({ k: 'jetty', y: 0, c: 3 });
    const D = reach(W, [W.h - 2, 3]), L = W.packs.slice(), n = K.strip.pay.length; while (L.length > n) L.splice(ri(1, L.length - 1), 1);
    // one crate to a stretch, off to the side and level with the pack or behind it, so that you have to go in among them
    for (const p of L) { let b = null, bv = -1e9; const far = Math.min(...p.mem.map(m => m.wy)); for (let y = Math.max(3, far - 3); y <= Math.min(W.h - 6, p.y + 3); y++) for (let c = 0; c < W.w; c++) { if (!D.has(y * W.w + c) || taken(W, y, c)) continue; const v = Math.abs(c - 3) * 1.2 - Math.abs(y - far) * .5 + rng() * 1.5 - (W.g[y][c] ? 4 : 0) - (y > p.y + 1 ? 3 : 0); if (v > bv) { bv = v; b = [y, c]; } } if (b) W.things.push({ k: 'crate', y: b[0], c: b[1] }); }
    W.aimS = { k: 'strip', n: 0, of: W.things.filter(t => t.k === 'crate').length, lost: 0, cum: 0, ex: rng() };
  }
  function runner(C, W) {
    const who = C.map.who || X.whoOf(C.map.eg?.chart || {}), s = SALVOR[who], p = W.packs[1]; for (const q of W.packs) if (q.w.who === who) q.w.who = pick(SALVORS.filter(x => x.id !== who)).id;
    const f = 1 + ((C.map.m.boss || 0) + (C.ap.boss || 0)) / 100, m = { ty: who, r: 2, o: { rival: 1, runner: 1, name: s.n, us: s.us, sure: s.mods.filter(k => k !== 'mend') /* a chase is long enough without him healing */, el: s.el, lead: 1, floor: K.run.at[0], M: { hp: 2 * [1.1, .9, .75][s.mods.filter(k => k === 'stone' || k === 'warded').length] /* those with a shell need less behind it: each of the six is about as long a chase */ * f * K.run.hp, dmg: 1.7 * s.dmg * f * K.run.dmg, sp: s.sp, rng: s.rng || 0 } }, wy: p.y, wc: p.c };
    for (const x of p.mem) delete x.o.lead; const b = spot(W, p.y, p.c); if (p.mem[0]) [p.mem[0].wy, p.mem[0].wc] = b; p.mem.unshift(m); p.opt = 0; W.aimS = { k: 'run', pk: p.i, run: null, held: 0, away: 0, last: 0, m };
  }
  const spot = (W, y, c) => { let b = [y, c], bd = 1e9; for (let a = Math.max(1, y - 3); a <= Math.min(W.h - 6, y + 3); a++) for (let d = 0; d < W.w; d++) { const v = Math.hypot(a - y, d - c); if (v < bd && !solid(W.g[a][d]) && !taken(W, a, d)) { bd = v; b = [a, d]; } } return b; };
  // his pieces: the best on top, and he throws away the poorest first
  const dress0 = P.dress; P.dress = function () {
    dress0.call(this); const W = this.W, S = st(this); if (!S || S.k !== 'run' || this.ap.nogear) return; const il = dropLvl(this.map.tier, 2), s = SALVOR[S.m.ty], L = [rng() * 100 < LOOT.rival + (this.ap.rivalu || 0) ? makeUnique(il, s.us, 1, this.h) : this.wanted(il, 1)]; while (L.length < K.run.pieces) L.push(this.wanted(il)); const v = it => it.r > 2 ? 99 : IT.worthIt(this.h, it).v || 0; L.sort((a, b) => v(b) - v(a));
    S.m.o.wears = L[0]; S.m.o.wtell = IT.tell(this.h, L[0])?.t; S.m.o.loot = [...(S.m.o.loot || []).filter(x => x.k !== 'item'), ...L.slice(1).map(it => ({ k: 'item', it }))]; let n = 0; for (const p of W.packs) for (const m of p.mem) if (m !== S.m && m.o.wears && n++ > 0) { delete m.o.wears; delete m.o.wtell; }
  };
  X.pieces = C => { const S = st(C), o = S?.m && (S.m.e || S.m.o); return !o ? [] : [o.wears, ...(o.loot || []).filter(c => c.k === 'item').map(c => c.it)].filter(Boolean); };

  // one screen, a winch in the middle, and room round it
  const ROOM = [`
    .......  .#...~.  .......  .......  ...#...  .......  .g...#.  .g.....`, `
    .......  .~...#.  .g....g  .......  ...#...  .......  .#...~.  .......`, `
    ...g...  #.....#  .......  .......  ...#...  .......  ~.....~  .......`, `
    ..g....  .#..#..  .......  .......  ...#...  .......  ..~..~.  ....g..`].map(t => t.trim().split(/\s+/));
  const hold = C => {
    const gv = [['pool'], ['oil'], ['pool'], ['spore'], ['oil'], ['ice']][C.map.bio] || ['pool'], T = pick(ROOM), W = C.W = { fmt: 'shore', things: [{ k: 'winch', y: K.hold.y, c: K.hold.c }], packs: [], comers: [], stir: new Set(), fight: 1, flood: 0, boss: null, seen: new Set(), h: ROWS, w: COLS, oy: 0, ox: 0, g: T.map(r => [...r].map(ch => ch === '#' ? ROCK : ch === '~' ? DEEP : ch === 'g' ? { k: gv[0] } : null)) }, t = C.map.tier, roll = []; let rares = 0;
    for (const w of C.waves) { const p = { i: W.packs.length, w, st: 'wait', opt: 0, watch: 0, y: -99, c: 3 }; p.mem = C.members(w).map((q, j) => { let r = q[1]; if (r === 2 && t < 12 && rares++ >= (t < 6 ? 1 : 2)) r = 1; return { ty: q[0], r, o: { ...q[2], at: undefined, ...(j ? {} : { lead: 1 }) }, wy: -99, wc: 3 }; }).sort((a, b) => (b.o.lead || 0) - (a.o.lead || 0)); W.packs.push(p); for (const m of p.mem) roll.push([p.i, m]); }
    W.aimS = { k: 'hold', wound: 0, need: K.hold.need, side: null, spots: [], t: 0, roll, came: 0, rare: 0, boon: 0 }; C.me = { y: ROWS - 2, c: 3 }; C.dress(); C.wi = 0; mark(C); W.first = 1; WORLD.frame(C, 0, 0); W.first = 0;
  };
  const SIDES = { n: ['the far side', 0, 0], s: ['behind you', 1, 0], w: ['the left', 0, 1], e: ['the right', 1, 1] }; X.SIDES = SIDES;
  // the next four show where they will come up, a turn ahead: four squares that lie together on one side
  function mark(C) {
    const S = st(C), W = C.W, was = S.side, L = Object.keys(SIDES).filter(k => k !== was), k = S.side = pick(L), [, z, v] = SIDES[k], n = v ? ROWS : COLS, o = []; for (let i = 0; i < n; i++) { const y = v ? i : z ? ROWS - 1 : 0, c = v ? z ? COLS - 1 : 0 : i; if (!solid(W.g[y][c])) o.push([y, c]); } const a = ri(1, Math.max(1, o.length - 5)); S.spots = o.slice(a, a + K.hold.four); C.emit({ t: 'side', side: k, L: S.spots });
  }
  const awake = C => [...C.ents.values()].filter(e => e.hp > 0);
  // do they come when this turn ends: every third turn, or as soon as two are left
  X.due = C => { const S = st(C), n = awake(C).length; return n <= K.hold.most - 2 && (!S.came || n <= K.hold.few || S.t >= K.hold.every); };
  function arrive(C) {
    const S = st(C), W = C.W, n = Math.min(K.hold.four, K.hold.most - awake(C).length), ids = [], open = new Set(); S.t = 0; const at = S.spots; S.side = null; S.spots = [];
    const come = (ty, r, o, p, i) => { const e = C.add(ty, r, { ...o, hpx: (o.hpx || 1) * K.hold.hpx(C.map.tier) }, at[i % at.length]); if (!e) return null; e.dmg *= K.hold.dmg(C.map.tier); if (i < K.hold.goers && !INTENT[ty]?.rng && !e.rng) e.goer = 1; e.tel = null; if (p) { e.pk = p.i; if (p.st === 'wait') { p.st = 'up'; open.add(p); } } ids.push(e.id); return e; };
    for (let i = 0; i < n; i++) {
      if (!i && S.wound >= K.hold.rare && !S.rare) { S.rare = 1; come(wpick(monHere(C.map.bio, C.map.tier), k => MON[k].w), 2, { lead: 1 }, null, 1); continue; }
      const q = S.roll.shift(), m = q && q[1]; if (q) { m.e = come(m.ty, m.r, m.o, W.packs[q[0]], i); if (!m.e) { S.roll.unshift(q); break; } S.came++; } else come(wpick(monHere(C.map.bio, C.map.tier), k => MON[k].w), 0, { noloot: 1, extra: 1 }, null, i);
    }
    mark(C); if (ids.length) C.emit({ t: 'wake', ids, how: 'side', k: 'pack' }); for (const p of open) { C.wi = C.waves.indexOf(p.w); C.openWave(p.w); } BOARD.pocket(C); WORLD.rush(C, ids);
  }

  // ================= Strip the wreck =================
  const top = W => W.h - 2;
  X.raise = (C, n) => { const W = C.W; W.sea = Math.max(W.sea || 0, W.flood) + n; const f = Math.min(top(W), Math.floor(W.sea)); if (f > W.flood) { W.flood = f; C.emit({ t: 'flood', n: f, L: WORLD.view(C) }); } sunk(C); };
  // a crate the water has reached is gone
  const sunk = C => { const S = st(C), W = C.W; for (const t of W.things) if (t.k === 'crate' && !t.used && t.y >= W.h - W.flood) { t.used = 2; S.lost++; C.emit({ t: 'crate', y: t.y - W.oy, c: t.c - W.ox, lost: 1 }); } };
  X.open = (C, t) => {
    const S = st(C), at = { y: C.me.y, c: C.me.c }, i = Math.min(S.n, K.strip.pay.length - 1), share = K.strip.pay[i] / 100, was = S.cum; t.used = 1; C.back = null; /* no taking back the step that opened it */ S.n++; S.cum += share; C.emit({ t: 'crate', y: at.y, c: at.c, n: S.n, of: S.of, share: K.strip.pay[i] }); X.pay(C, share, at);
    if (!i) C.map.eg ? EG.bossChart(C, at) : 0; if (S.ex >= was && S.ex < S.cum) X.extras(C, at, { nochart: 1 }); const B = C.bossLoot, n = Math.round(B.length * Math.min(1, S.cum)) - Math.round(B.length * was); for (const c of B.slice(Math.round(B.length * was), Math.round(B.length * was) + n)) C.fall(c, at);
    const G = K.strip.gift(C.map.tier)[i]; if (G === 'item' && !C.ap.nogear) C.give(C.wanted(dropLvl(C.map.tier, 2)), at); if (G === 'cur') C.fall({ k: 'cur' }, at); X.raise(C, K.strip.cost);
  };
  X.atJetty = (C, y, c) => { const W = C.W, J = W.things.find(t => t.k === 'jetty'); return !!J && cheb(y + W.oy, c + W.ox, J.y, J.c) <= 1; };

  // ================= The runner =================
  X.runner = C => { const S = st(C), e = S?.k === 'run' && S.m.e; return e && C.ents.has(e.id) ? C.ents.get(e.id) : null; };
  // no one turn takes him past the next of his marks: what is left of the blow is lost
  X.cut = (C, e, d) => { const lim = e.floor * e.max; if (e.hp - d > lim) return d; e.trig = 1; return Math.max(0, e.hp - lim); };
  const ahead = (C, e) => C.W.packs.filter(q => q.st === 'sleep' && !q.opt && q.i !== e.pk && q.y < C.W.packs[e.pk].y).sort((a, b) => b.y - a.y)[0];
  function trigger(C, e) {
    const S = st(C), W = C.W; e.trig = 0; if (!ahead(C, e)) { e.floor = 0; S.last = 1; C.emit({ t: 'runner', k: 'stand', id: e.id }); return; }
    // the window goes up with him, as far as you still stand in it, so that the whole way is on the screen
    const n = Math.min(6 - e.y, ROWS - 1 - C.me.y, W.oy); if (n > 0) WORLD.frame(C, W.oy - n, W.ox); const Q = route(C, e); if (!Q) { e.trig = 1; return; } /* shut in: he waits for a gap */ e.floor = K.run.at.find(v => v < e.floor) || 0; S.run = { wait: 1, n: K.run.legs, ...Q }; e.run = 1; e.tel = null; e.grip = 0; C.emit({ t: 'runner', k: 'marks', id: e.id }); /* he breaks away at once, and then shows the rest of his way */ if (!e.frz) for (let i = 0; i < K.run.leap && S.run && S.run.path.length > 1; i++) pace(C, e); IT.plan(C);
  }
  // the way he will go: the furthest row he can make in two turns, round whatever stands still. His own people let him by
  function route(C, e) {
    const W = C.W, n = K.run.leap + K.run.legs * K.run.step, D = new Map([[e.y * COLS + e.c, 0]]), from = new Map(); let q = [[e.y, e.c]], b = null, bv = 0; for (let s = 1; s <= n; s++) { const o = []; for (const [y, c] of q) for (const i of [0, 1, 7, 2, 6]) { const a = y + DIR[i][0], d = c + DIR[i][1], k = a * COLS + d; if (!on(a, d) || D.has(k)) continue; const g = C.grid[a][d]; if (solid(g) || g < 0 || GROUND.sticky(C, a, d) || i % 2 && (solid(C.grid[y][d]) || solid(C.grid[a][c]))) continue; D.set(k, s); from.set(k, y * COLS + c); o.push([a, d]); const v = (e.y - a) * 10 - s - Math.abs(d - e.c) * .1; if (e.y - a > 0 && v > bv && !(g > 0 && C.ents.get(g)?.boss)) { bv = v; b = k; } } q = o; }
    if (b == null) return null; const path = []; for (let k = b; k !== e.y * COLS + e.c; k = from.get(k)) path.unshift([Math.floor(k / COLS) + W.oy, k % COLS + W.ox]); return { path, line: path[path.length - 1][0] };
  }
  X.stop = (C, e, why) => { const S = st(C); if (!S?.run) return; S.run = null; S.held++; e.run = 0; e.tel = null; C.emit({ t: 'runner', k: 'held', id: e.id, why }); };
  // one square of it
  function pace(C, e) {
    const R = st(C).run, W = C.W; if (!R?.path.length) return false; const [Y, D] = R.path[0], y = Y - W.oy, c = D - W.ox; if (!on(y, c) || cheb(e.y, e.c, y, c) !== 1) { X.stop(C, e, 'off'); return false; } const g = C.grid[y][c], x = g > 0 ? C.ents.get(g) : null; if (g < 0) { X.stop(C, e, 'block'); return false; }
    C.put(e, 0); const [a, b] = [e.y, e.c]; if (x) C.put(x, 0); e.y = y; e.c = c; C.put(e, 1); if (x) { x.y = a; x.c = b; x.tel = x.slp ? x.tel : undefined; C.put(x, 1); C.emit({ t: 'move', id: x.id, y: a, c: b }); } e.moved = 1; C.emit({ t: 'move', id: e.id, y, c }); R.path.shift(); return true;
  }
  // the end of a turn: two squares along the way he showed, unless somebody stands on it
  function flee(C, e) {
    const S = st(C), R = S.run, W = C.W; if (!R) return; R.moved = C.turn; if (R.wait > 0) { R.wait--; return; }
    const n = Math.max(1, Math.ceil(R.path.length / Math.max(1, R.n))); for (let i = 0; i < Math.min(K.run.step, n) && S.run; i++) if (!pace(C, e)) return;
    R.n--; if (!R.path.length) R.n = 0;
  }
  // he is over his line: one piece goes into the sea, he joins the next pack and gets his breath back
  function gone(C, e) {
    const S = st(C), W = C.W, p = W.packs[e.pk], q = ahead(C, e); S.run = null; e.run = 0; if (!q) { e.floor = 0; S.last = 1; return; } const L = e.loot || [], i = L.map(c => c.k).lastIndexOf('item'); let it = null; if (i >= 0) it = L.splice(i, 1)[0].it; S.away++; S.lost = [...(S.lost || []), it].filter(Boolean);
    C.put(e, 0); C.ents.delete(e.id); C.emit({ t: 'runner', k: 'away', id: e.id, it: it?.n, r: it?.r }); C.emit({ t: 'gone', id: e.id, off: 1 }); p.mem = p.mem.filter(m => m !== S.m); q.mem.unshift(S.m); for (const m of q.mem) if (m !== S.m && m.e) m.e.lead = 0; else if (m !== S.m) delete m.o.lead; e.hp = Math.min(e.max, e.hp + e.max * K.run.mend); e.pk = S.pk = q.i; e.slp = 1; e.fresh = 0; e.tel = null; e.y = e.c = 0; [S.m.wy, S.m.wc] = spot(W, q.y, q.c); if (!ahead(C, e)) { e.floor = 0; S.last = 1; }
    const y = S.m.wy - W.oy, c = S.m.wc - W.ox; if (on(y, c)) WORLD.wakeUp(C, q, S.m, y, c);
  }
  // he is down: that is the map
  const caught = C => { const S = st(C), e = S.m.e; if (C.over || !e || e.hp > 0) return false; const at = { y: clamp(e.y, 0, ROWS - 1), c: clamp(e.c, 0, COLS - 1) }; C.queue = []; C.whole = 2; for (const x of [...C.ents.values()]) if (!x.slp) C.hurt(x, x.hp + 1, 'void', false, null, true); C.whole = 0; for (const c of C.bossLoot) C.fall(c, at); X.pay(C, 1, at); X.extras(C, at); C.win(); return true; };

  // ================= Hold the winch =================
  const by = (y, c) => cheb(y, c, K.hold.y, K.hold.c) === 1; X.beside = by;
  // what ending the turn here and now would wind, and why it is not more
  X.winds = C => { if (!by(C.me.y, C.me.c)) return { n: 0, at: 0, foes: 0 }; const foes = awake(C).filter(e => BOARD.gap(e, K.hold.y, K.hold.c) === 1).length; return { n: foes ? 1 : 2, at: 1, foes }; };
  X.wind = C => {
    const S = st(C), { n } = X.winds(C); if (!n) return; S.wound = Math.min(S.need, S.wound + n); C.waveTurn = 0; C.emit({ t: 'wind', n, v: S.wound, of: S.need }); if (S.wound < S.need) return; const at = { y: K.hold.y, c: K.hold.c };
    // it is home: whoever is left goes down with the line, and what the rest were carrying comes up on it, so that winding slowly never pays more
    C.whole = 2; for (const x of awake(C)) C.hurt(x, x.hp + 1, 'void', false, null, true); C.whole = 0; for (const [, m] of S.roll) { for (const c of m.o.carry || []) EG.give(C, c, at); for (const c of m.o.loot || []) C.fall(c, at); if (m.o.wears) C.give(m.o.wears, at); } S.roll = []; for (const c of C.bossLoot) C.fall(c, at); X.pay(C, 1, at); X.extras(C, at); C.win();
  };

  // ================= the hooks =================
  const wrap = (O, k, f) => { const f0 = O[k]; O[k] = (...a) => a[0].map.aim ? f(f0, ...a) : f0(...a); };
  wrap(WORLD, 'build', (f, C) => C.map.aim === 'hold' && !C.shore ? hold(C) : f(C));
  wrap(WORLD, 'awake', (f, C) => is(C, 'hold') ? !C.over : f(C));
  wrap(WORLD, 'rises', (f, C) => is(C, 'hold') ? 0 : is(C, 'strip') ? C.W.fight ? K.strip.rise : K.strip.wait : f(C));
  wrap(WORLD, 'tide', (f, C) => { f(C); if (is(C, 'strip')) sunk(C); });
  wrap(WORLD, 'follow', (f, C, late) => is(C, 'hold') || is(C, 'run') && st(C).run && !WORLD.quiet(C) ? undefined : f(C, late));
  wrap(WORLD, 'view', (f, C) => { const o = f(C); return is(C, 'hold') ? o.filter(q => !(q[2] === 'rock' && q[0] === K.hold.y && q[1] === K.hold.c)) : o; });
  // the wreck: each crate you have opened makes the water cost half as much again, so that the last ones are a choice
  wrap(WORLD, 'wetCost', (f, C, ...a) => f(C, ...a) * (is(C, 'strip') ? 1 + K.strip.bite * st(C).n : 1));
  wrap(WORLD, 'pick', (f, C) => { const S = st(C); if (S?.k !== 'strip') return f(C); if (X.atJetty(C, C.me.y, C.me.c)) return void C.win(); const t = C.W.things.find(t => !t.used && t.k === 'crate' && t.y === C.me.y + C.W.oy && t.c === C.me.c + C.W.ox); return t ? X.open(C, t) : f(C); });
  // after anything you do
  wrap(WORLD, 'after', (f, C) => { if (is(C, 'run') && !C.over) { if (caught(C)) return; const e = X.runner(C); if (e?.trig) trigger(C, e); } f(C); });
  // the end of the turn, after everybody has struck and walked
  wrap(WORLD, 'turnOver', (f, C) => {
    const S = st(C); if (S?.k === 'run') { if (caught(C)) return; const e = X.runner(C); if (e) { const R = S.run; if (R && R.moved !== C.turn) X.stop(C, e, e.frz ? 'frozen' : 'held'); if (S.run && !S.run.n) gone(C, e); else if (e.trig && !S.run) trigger(C, e); } }
    if (S?.k === 'hold') { S.t++; if (X.due(C)) arrive(C); if (S.wound >= K.hold.boon && !S.boon) { S.boon = 1; C.offerBoon(); } }
    f(C);
  });
  const end0 = P.endTurn; P.endTurn = function () { if (is(this, 'hold') && !this.over && !this.halt) { X.wind(this); if (this.over) return; } return end0.call(this); };
  // most of each four go for the winch and stay there: while one of them stands at it, it winds at half the pace
  const toWinch = (C, e) => {
    if (by(e.y, e.c)) return true; const D = new Map(); let q = []; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (by(y, c) && !C.grid[y][c]) { D.set(y * COLS + c, 0); q.push([y, c]); } if (!q.length) return false; C.put(e, 0);
    while (q.length) { const o = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + DIR[i][0], b = c + DIR[i][1], k = a * COLS + b; if (!on(a, b) || D.has(k) || C.grid[a][b]) continue; D.set(k, D.get(y * COLS + c) + 1); o.push([a, b]); } q = o; }
    let [y, c] = [e.y, e.c]; if (!D.has(y * COLS + c)) { C.put(e, 1); return false; } for (let s = 0; s < e.sp + 1; s++) { const n = [0, 2, 4, 6].map(i => [y + DIR[i][0], c + DIR[i][1]]).find(([a, b]) => on(a, b) && D.get(a * COLS + b) < D.get(y * COLS + c)); if (!n) break; [y, c] = n; } const mv = y !== e.y || c !== e.c; [e.y, e.c] = [y, c]; C.put(e, 1); if (mv) { e.moved = 1; C.emit({ t: 'move', id: e.id, y, c }); } return true;
  };
  wrap(BOARD, 'walk', (f, C, e) => e.run ? flee(C, e) : e.goer && is(C, 'hold') && toWinch(C, e) ? undefined : f(C, e));
  wrap(BOARD, 'ready', (f, C, e) => { if (e.run) { e.tel = null; return; } f(C, e); });
  // at the winch one more of them swings in a turn
  wrap(BOARD, 'queue', (f, C) => { if (!is(C, 'hold')) return f(C); const T = BOARD.T, was = T.turnsAt; T.turnsAt = was.map(n => n + 1); try { f(C); } finally { T.turnsAt = was; } });
  wrap(IT, 'pushed', (f, C, e) => { f(C, e); if (e.run && e.hp > 0) X.stop(C, e, 'shove'); });
  wrap(IT, 'plan', (f, C) => { f(C); const S = st(C), e = S?.run && X.runner(C); if (e?.intent && e.run) e.intent = { k: 'walk', n: S.run.wait ? 'runs for the far end next turn' : 'runs for the far end', dmg: 0, off: e.frz ? 1 : undefined }; });
  wrap(IT, 'care', (f, C, e, k) => f(C, e, k) * (!is(C, 'run') || !e.runner ? 1 : e.floor && e.hp <= e.floor * e.max + 1 ? .05 : 1.5));

  // ================= walk on =================
  // where you stand and what lies between: { D, path(row, col) } without waking anybody
  const quietWay = C => { const W = C.W, me = [C.me.y + W.oy, C.me.c + W.ox], hot = new Set(); for (const p of W.packs) if (p.st === 'sleep') for (const m of p.mem) if (!m.dead) { const e = m.e && C.ents.get(m.e.id), y = e ? e.y + W.oy : m.wy, c = e ? e.c + W.ox : m.wc, n = p.watch && (e ? e.lead : m.o.lead) ? WORLD.K.watch : WORLD.K.wake; for (let a = y - n; a <= y + n; a++) for (let b = Math.max(0, c - n); b <= Math.min(W.w - 1, c + n); b++) hot.add(a * W.w + b); } const D = reach(W, me, (a, b) => hot.has(a * W.w + b)); return { D, d: (y, c) => c < 0 || c >= W.w ? undefined : D.get(y * W.w + c), path: (y, c) => { const o = []; let k = y * W.w + c; while (D.get(k) > 0) { const a = Math.floor(k / W.w), b = k % W.w; o.unshift([a, b]); k = [0, 2, 4, 6].map(i => [a + DIR[i][0], b + DIR[i][1]]).filter(([u, v]) => v >= 0 && v < W.w && D.get(u * W.w + v) === D.get(k) - 1).map(([u, v]) => u * W.w + v)[0]; } return o; } }; };
  wrap(WORLD, 'nextStop', (f, C) => {
    const S = st(C), W = C.W; if (S?.k === 'hold') return null; if (S?.k !== 'strip') return f(C); if (!WORLD.quiet(C) || C.halt || C.over) return null; const Q = quietWay(C), me = [C.me.y + W.oy, C.me.c + W.ox], J = W.things.find(t => t.k === 'jetty'); W.past = W.past || new Set();
    // to the square beside a crate, not on to it: opening one is for you to say
    let b = null; for (const t of W.things) if (t.k === 'crate' && !t.used && !W.past.has('c' + t.y)) { const L = [0, 2, 4, 6].map(i => [t.y + DIR[i][0], t.c + DIR[i][1]]).filter(p => Q.d(...p) != null).sort((p, q) => Q.d(...p) - Q.d(...q))[0]; if (!L) continue; const d = Q.d(...L); if (!d) { W.past.add('c' + t.y); continue; } if (!b || d < b.d) b = { d, p: L, t }; } if (b && b.t.y <= me[0] + 6) return { path: Q.path(...b.p), why: 'crate' };
    const j = [[J.y + 1, J.c - 1], [J.y + 1, J.c], [J.y + 1, J.c + 1]].filter(p => Q.d(...p) != null).sort((p, q) => Q.d(...p) - Q.d(...q))[0]; if (j) return Q.d(...j) ? { path: Q.path(...j), why: 'jetty' } : null;
    const L = W.things; W.things = L.filter(t => t.k !== 'crate' && t.k !== 'jetty'); try { const s = f(C); return s && s.why === 'end' ? null : s; } finally { W.things = L; }
  });
  // the crate you stand beside, if there is one: [row, col] in the window
  X.crateBy = C => { if (!is(C, 'strip')) return null; const W = C.W; for (const t of W.things) if (t.k === 'crate' && !t.used) { const y = t.y - W.oy, c = t.c - W.ox; if (on(y, c) && Math.abs(y - C.me.y) + Math.abs(c - C.me.c) < 3 && C.steps().has(y * COLS + c)) return [y, c]; } return null; };

  // what the map itself wants of you this turn, in the middle of a fight, as far as one move or a shove will do it: [{ y, c or id, n the button, s under it }]
  X.moves = C => {
    const S = st(C), o = []; if (!S || C.over || C.halt || WORLD.quiet(C)) return o; const W = C.W, L = C.canStep() ? [...C.steps().values()] : [], pay = L.length ? C.stepCost() ? C.stepCost() + ' breath' : 'free' : '', least = (M, n, s) => { const b = M.sort((a, b) => IT.danger(C, a.y, a.c) - IT.danger(C, b.y, b.c) || cheb(a.y, a.c, C.me.y, C.me.c) - cheb(b.y, b.c, C.me.y, C.me.c))[0]; if (b) o.push({ y: b.y, c: b.c, n, s: `${pay}, ${s}` }); };
    if (S.k === 'strip') { least(L.filter(s => X.atJetty(C, s.y, s.c)), 'To the jetty', 'and you win'); least(L.filter(s => W.things.some(t => t.k === 'crate' && !t.used && t.y === s.y + W.oy && t.c === s.c + W.ox)), 'Take the crate', `water +${K.strip.cost} rows`); }
    if (S.k === 'run' && S.run) { const e = X.runner(C); if (e && C.canShove(e)) o.push({ id: e.id, n: 'Shove him', s: `${C.shoveCost(e)} breath, he stays` }); if (!S.run.path.slice(0, 2).some(p => p[0] === C.me.y + W.oy && p[1] === C.me.c + W.ox)) least(L.filter(s => S.run.path.slice(0, 2).some(p => p[0] === s.y + W.oy && p[1] === s.c + W.ox)), 'Block his way', 'he stays'); }
    if (S.k === 'hold' && !by(C.me.y, C.me.c)) least(L.filter(s => by(s.y, s.c)), 'To the winch', `+${awake(C).some(e => BOARD.gap(e, K.hold.y, K.hold.c) === 1) ? 1 : 2} this turn`); return o;
  };

  // ================= saying it =================
  // what you are doing and how far you are: { s the line, sub, hot }
  X.line = C => { const q = line0(C), w = C.W?.aimS?.m?.ty; return q && w ? { ...q, s: X.her(q.s, w), sub: X.her(q.sub, w) } : q; };
  const line0 = C => {
    const S = st(C); if (!S || C.over) return null; const W = C.W, pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`; if (S.k === 'strip') { const left = W.things.filter(t => t.k === 'crate' && !t.used).length, d = C.me.y + W.oy - 1, dry = W.h - W.flood - 1 - C.me.y - W.oy; return { s: `${S.n} of ${S.of} crates`, sub: `jetty ${pl(d, 'row')} ahead${W.flood ? dry >= 0 ? `, water ${dry} behind` : ', in the water' : ''}`, left }; }
    if (S.k === 'hold') { const q = X.winds(C); return { s: `${S.wound} of ${S.need}, +${q.n} this turn`, sub: !q.at ? 'Stand beside the winch' : q.foes ? `${q.foes === 1 ? 'One of them is' : q.foes + ' of them are'} at the winch` : '', hot: q.n < 1 }; }
    const e = X.runner(C), n = X.pieces(C).length, w = SALVOR[S.m.ty].n, R = S.run; if (R) return { s: R.wait ? 'He runs in 1 turn: block, shove or freeze him' : 'He runs this turn: block, shove or freeze him', sub: '', hot: 1 }; if (e && !e.slp) return { s: S.last ? `${w} stands and fights` : `${w} has ${pl(n, 'piece')}`, sub: S.last ? '' : e.floor ? `He runs at ${Math.round(e.floor * 100)}% life` : 'Now he can be killed' }; return { s: `${w} has ${pl(n, 'piece')}`, sub: S.away ? 'He is with the next pack' : `He is with the second pack` };
  };
  // the rule in one line, before you go
  X.say = (k, who) => ({ strip: 'No boss. Open crates, then reach the jetty. Each crate brings the water up.', run: `No boss. Catch ${who ? SALVOR[who].n : 'the runner'}, who wears three pieces of gear.`, hold: 'No boss. Wind the winch ' + K.hold.need + ' times while they come at you.' }[k] || '');
  X.brief = (k, who) => ({ strip: 'Strip the wreck: open crates, then reach the jetty', run: `The runner: catch ${who ? SALVOR[who].n : 'him'}, who wears three pieces`, hold: `Hold the winch: wind it ${K.hold.need} times while they come` }[k] || '');
  X.more = (k, who) => ({
    strip: [`A crate lies in each of the ${K.strip.packs} stretches. Each one you open pays more than the last, brings the water up ${K.strip.cost} rows, and makes it hurt more.`, 'The first holds a chart. The chest at the end holds more for each one you open.', 'You win when you reach the jetty, even in the middle of a fight.'],
    run: [`${who ? SALVOR[who].n : 'He'} leads the second pack. At 70% and at 35% of his life he runs for the far end, and shows his way first.`, 'Stand in his way, shove him or freeze him, and he stays with all he has.', 'If he gets over the line, he throws one piece into the sea and joins the next pack.'],
    hold: [`One place, and no walking on. End your turn beside the winch and it winds once, or twice if none of them stands beside it.`, 'They come four at a time. The side is marked a turn ahead.', 'It pays the same however long you take.'],
  }[k] || []).map(s => X.her(s, who));

  // ================= for the bots =================
  const sq = C => [...C.steps().values()], pool = C => Math.max(1, C.life + C.ward), risk = (C, y, c) => IT.danger(C, y, c) / pool(C);
  const go = (C, L, v) => { let b = null, bv = 1e9; for (const s of L) { const k = v(s); if (k < bv) { bv = k; b = s; } } return b; };
  // is one more crate worth the water, for somebody careful
  X.greed = C => { const W = C.W, S = st(C), me = C.me.y + W.oy, dry = W.h - Math.max(W.flood, Math.floor(W.sea || 0)) - 1 - me; return dry >= K.strip.cost - 1 + (S.n > 2 ? 2 : 0) || me <= 9 && C.life > C.D.life * (S.n > 2 ? .75 : .5); };
  const auto = {
    strip(C) {
      const W = C.W, S = st(C), quiet = WORLD.quiet(C), can = C.canStep(), L = can ? sq(C) : [], want = X.greed(C), J = L.find(s => X.atJetty(C, s.y, s.c)), crates = W.things.filter(t => t.k === 'crate' && !t.used), onC = s => crates.some(t => t.y === s.y + W.oy && t.c === s.c + W.ox), near = L.filter(s => onC(s) && !s.wakes && (quiet || risk(C, s.y, s.c) < .35));
      if (J && (quiet || !want || !near.length)) return C.step(J.y, J.c); if (want && near.length) return C.step(near[0].y, near[0].c);
      if (quiet) { if (C.goT !== C.turn) { C.goT = C.turn; C.goN = 0; } if (C.goN++ > 12) { C.endTurn(); return true; } /* two goals can each look better from the other for ever */ const Q = quietWay(C); let goal = null; if (want) for (const t of crates) { const d = Q.d(t.y, t.c); if (d != null && d < 14 && (!goal || d < goal[2])) goal = [t.y, t.c, d]; } if (!goal) for (const c of [2, 3, 4]) { const d = Q.d(1, c); if (d != null && (!goal || d < goal[2])) goal = [1, c, d]; } if (!goal) return null; const p = Q.path(goal[0], goal[1]); let b = null; for (const [y, c] of p) { const s = L.find(s => s.y === y - W.oy && s.c === c - W.ox && !s.wakes && !onC(s)); if (s) b = s; } return b ? C.step(b.y, b.c) : null; }
      // the water is at your heels: up the shore, past them if need be
      const wet = WORLD.wetSoon(C, C.me.y); if (wet && can && (C.free > 0 || C.mana > 1 && C.runT !== C.turn)) { if (!(C.free > 0)) C.runT = C.turn; const b = go(C, L.filter(s => s.y < C.me.y && !s.wakes), s => s.y + risk(C, s.y, s.c) * 8); if (b && risk(C, b.y, b.c) < risk(C, C.me.y, C.me.c) + .15) return C.step(b.y, b.c); } return null;
    },
    run(C) {
      const S = st(C), R = S.run, e = R && X.runner(C); if (!e || WORLD.quiet(C)) return null; if (C.canShove(e)) return C.shove(e.id); if (!C.canStep()) return null; const W = C.W, L = sq(C), way = R.path.slice(0, 3), b = go(C, L, s => { const i = way.findIndex(p => p[0] === s.y + W.oy && p[1] === s.c + W.ox), adj = cheb(s.y, s.c, e.y, e.c) === 1 && C.mana - (C.free > 0 ? 0 : 1) >= 1; return (i >= 0 && (R.wait ? i < 2 : i < 2) ? 0 : adj ? .1 : 9) + risk(C, s.y, s.c); });
      const here = way.some((p, i) => i < 2 && p[0] === C.me.y + W.oy && p[1] === C.me.c + W.ox); if (here || !b) return null; const v = way.findIndex(p => p[0] === b.y + W.oy && p[1] === b.c + W.ox), adj = cheb(b.y, b.c, e.y, e.c) === 1; if (v < 0 && !adj || risk(C, b.y, b.c) > .5 || C.chaseN === C.turn * 10 + 2) return null; C.chaseN = C.chaseN >= C.turn * 10 ? C.chaseN + 1 : C.turn * 10 + 1; return C.step(b.y, b.c);
    },
    hold(C) { if (C.halt || C.over || by(C.me.y, C.me.c) || !(C.free > 0) || !C.canStep() || C.holdT === C.turn) return null; C.holdT = C.turn; const b = go(C, sq(C), s => (by(s.y, s.c) ? 0 : cheb(s.y, s.c, K.hold.y, K.hold.c)) + risk(C, s.y, s.c) * 3); return b && (by(b.y, b.c) || cheb(b.y, b.c, K.hold.y, K.hold.c) < cheb(C.me.y, C.me.c, K.hold.y, K.hold.c)) ? C.step(b.y, b.c) : null; },
  };
  wrap(WORLD, 'auto', (f, C) => { const S = st(C); if (!S || C.halt || C.over) return f(C); if (auto[S.k](C)) return true; if (C.over) return true; return S.k === 'hold' ? false : f(C); });
  // a bot at the winch keeps beside it while it can stand the blows, and clears the ring with what breath is left
  const tac0 = BOARD.tactics; BOARD.tactics = (C, w) => {
    const t = tac0(C, w); if (!is(C, 'hold') || C.over || C.halt) return t; const here = by(C.me.y, C.me.c); if (t && t[0] === 'step' && (here || by(t[1], t[2]))) { const L = [...(here ? [{ y: C.me.y, c: C.me.c, me: 1 }] : []), ...sq(C).filter(s => by(s.y, s.c))], b = go(C, L, s => risk(C, s.y, s.c) + (s.me ? 0 : .02)), out = risk(C, t[1], t[2]); if (b && risk(C, b.y, b.c) < Math.max(.3, out + .2)) return b.me ? null : ['step', b.y, b.c]; return t; }
    if (!t && here && C.mana > 0 && !C.hand.some(k => C.canPay(k) && C.K[k.s].kind === 'skill' && C.canHit(C.K[k.s]))) { const L = awake(C).filter(e => BOARD.gap(e, K.hold.y, K.hold.c) === 1); if (L.length === 1 && C.canShove(L[0])) { const d = BOARD.dirTo(C.me.y, C.me.c, L[0].y, L[0].c), y = L[0].y + DIR[d][0], c = L[0].c + DIR[d][1]; if (on(y, c) && !C.grid[y][c] && !by(y, c)) return ['shove', L[0].id]; } } return t;
  };
  // for the tests and the tables: how it went
  X.stat = C => { const S = st(C); return !S ? null : S.k === 'strip' ? { crates: S.n, lost: S.lost, wet: C.W.flood / C.W.h } : S.k === 'run' ? { pieces: C.over === 'won' ? K.run.pieces - S.away : X.pieces(C).length, held: S.held, away: S.away } : { came: S.came, left: S.roll.length }; };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { AIMS };
