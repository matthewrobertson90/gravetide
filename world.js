'use strict';
// GRAVETIDE - the place a map is. One real piece of shore, bigger than the screen, with everything in it from the start: ground, sleeping packs, things worth going out of your way for, and a boss at the end.
// The fight only ever sees a window of it, ROWS by COLS, so every rule of the board works in window squares. frame() moves the window. No DOM in here. Loaded after ground.js.
// C.W = { fmt, h, w, g[][] (the ground, as in C.ter, or ROCK or DEEP), oy, ox (the window's top left square), packs, things, comers, flood (rows under water) }
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));

const WORLD = (() => {
  const X = {}, { DIR, on } = BOARD, cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d)), solid = g => g === ROCK || g === DEEP;
  const K = X.K = { wake: 2, watch: 3, asleep: 1.4, near: 1, dry: 2, tide: 1.5, wait: 4, wet: .1, wetMore: .04, wetMax: .4, noise: 4, seat: 5, boss: 4, slide: 3 };
  // wake: how near you can come before a pack stirs, watch: the same when one of them has a lantern, near: the same for those you send. asleep: the first card on a pack. dry: turns before the water moves, tide: rows a turn after that, wait: rows for a turn ended with nobody awake. wet: share of your life a turn in it costs. noise: the turn of a fight on which the next pack hears it. seat: the row of the window you walk on. boss: how near you come before he gets up. slide: rows the window moves when you reach its edge in a fight

  // ================= what a stretch looks like =================
  // . open  # rock  ~ deep water  g, v the ground of the place  z where a pack lies  L its leader  $ a chest  * a shrine
  const GV = [['pool', 'pool'], ['oil', 'vent'], ['pool', 'pool'], ['spore', 'spore'], ['oil', 'oil'], ['ice', 'pool']];
  // every stretch has something to shove into: deep water or rock beside where the pack lies
  const T_ = t => t.trim().split(/\n\s*/).map(r => r.trim()), ON = [`
    .......  ..~~...  .zL.z..  ..z.z#.  .gg....  .......`, `
    .......  #.zLz.#  ~..z..~  ...z...  ..gg...  .......`, `
    ~~...~~  .z.L.z.  ...z...  #.z...#  ..ggg..  .......`, `
    .......  .zz.~~.  .L..~~.  .zz.gg.  ...#g..  .......`, `
    .#...#.  ..z.z..  ~..L..~  ~zg.gz~  ..g.g..  .......`, `
    ...~...  .z.~.z.  ..#L#..  .z.v.z.  ...g...  .......`, `
    ....~~.  .zL.~~.  .zz.z..  .#...g.  ....gg.  .......`, `
    .~~....  .~zLz#.  ...zz..  .gg..#.  .gg....  .......`, `
    ...L...  ~~z.z~~  ~~...~~  ..z.z..  .#.v.#.  .......`, `
    ..###..  ..zLz..  ~.z.z.~  ~.....~  ..ggg..  .......`, `
    .....#.  .z.z...  ..L~~..  .z.~~z.  .g....g  .......`, `
    .......  #zz.zz#  .~.L.~.  .~...~.  ..gvg..  .......`, `
    ..~....  .z~z.#.  .zLz...  ..~g...  ..~gg..  .......`, `
    #.....#  ..zLz..  .#z.z#.  .......  ~~ggg~~  .......`, `
    ....#..  .gzz#..  .gLg...  .gzz~~.  .....~.  .......`, `
    .~...~.  .~z.z~.  ...L...  .#z.z#.  ...g...  ..ggg..`, `
    .......  .z.#.z.  ..zL...  ~~..z..  ~~.gg..  .......`, `
    #..~..#  .zz~zz.  ..L....  ...~...  .gg~gg.  .......`, `
    .......  ..z..~~  .zL..~~  .zz#...  ....g..  ..ggg..`, `
    .~~.~~.  ..z.z..  #..L..#  ..z.z..  .~g.g~.  .......`].map(t => t.trim().split(/\s+/));
  const NOOK = [`
    .......  ...#~zz  ...#zL$  ...##.z  .g....#  .......`, `
    .......  #...#z.  .g..~zL  .g..~z$  ....#..  .......`, `
    ..#..~~  ..#.zLz  ....#$z  ....###  .g.....  .......`, `
    .......  ....#z$  .gg..Lz  .gg.#z~  ....##~  .......`].map(t => t.trim().split(/\s+/));
  // two lanes with rock between them: the plain way (z L) and the hard one (Z M, a rare leader and a chest)
  const FORK = [`
    .......  ...#...  .zL#M$.  .z.#ZZ.  ~z.#Z.~  ~..#..~  .g.#.g.  .......`, `
    .......  ...#..~  zz.#ZM$  .L.#.Z.  .z~#Z..  ..~#..#  .gg#...  .......`, `
    .......  .~.#...  .L.#.M.  zz.#ZZ$  .z.#~Z.  .g.#~..  ...#.g.  .......`].map(t => t.trim().split(/\s+/));
  const mirror = T => T.map(r => [...r].reverse().join(''));
  const lay = (W, T, y0, x0, gv, out = {}) => { out.z = []; out.Z = []; T.forEach((r, y) => [...r].forEach((ch, x) => { const Y = y0 + y, C = x0 + x; let v = null; if (ch === '#') v = ROCK; if (ch === '~') v = DEEP; if (ch === 'g' || ch === 'v') { const k = gv[ch === 'g' ? 0 : 1]; v = { k, ...(k === 'vent' ? { n: 1 + ri(0, 2) } : {}) }; } if (ch === 'z') out.z.push([Y, C]); if (ch === 'L') out.L = [Y, C]; if (ch === 'Z') out.Z.push([Y, C]); if (ch === 'M') out.M = [Y, C]; if (ch === '$' || ch === '*') W.things.push({ k: ch === '$' ? 'chest' : 'shrine', y: Y, c: C }); W.g[Y][C] = v; })); return out; };
  // who lies in it, from the wave the map's own rules have made: the first is the leader
  // nobody lies in straight files: each may roll a square aside, and no line of theirs holds more than two
  const jumble = (C, S) => { if (C.map.gd) return; const W = C.W, free = (y, c) => y > 9 && y < W.h - 6 && c >= 0 && c < W.w && W.g[y][c] == null && !W.things.some(t => t.y === y && t.c === c) && !S.some(s => s[0] === y && s[1] === c) && !W.packs.some(p => p.mem.some(m => m.wy === y && m.wc === c)), lines = () => { let n = 0; for (const [y, c] of S) for (const [vy, vx] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { let k = 0; for (let q = 1; q < 5; q++) if (S.some(s => s[0] === y + vy * q && s[1] === c + vx * q)) k++; if (k > 1) n += k; } return n; }; let v = lines(); for (let g = 0; g < 40 && (v || g < 4); g++) { const j = ri(0, S.length - 1), s = S[j], [vy, vx] = pick(DIR), y = s[0] + vy, c = s[1] + vx, y0 = Math.min(...S.map(s => s[0])), y1 = Math.max(...S.map(s => s[0])); if (!free(y, c) || y < y0 - 1 || y > y1) continue; S[j] = [y, c]; const n = lines(); if (n > v) S[j] = s; else v = n; } };
  const people = (C, w, i, P, opt) => {
    const Q = C.members(w), t = C.map.tier; if (Q.length && !Q.some(q => q[1] > 0) && !C.map.gd) Q[0][1] = opt === 2 || rng() < .25 + t * .02 && t > 1 ? 2 : 1; Q.sort((a, b) => b[1] - a[1]); /* a rare is a rare: outside the hard lane one a map below tier 6, two below 12, and never two in a pack below 12 */ if (!C.map.gd && t < 12) Q.forEach((q, j) => { if (q[1] === 2 && opt !== 2 && (j || C.W.rares >= (t < 6 ? 1 : 2))) q[1] = 1; else if (q[1] === 2 && opt !== 2) C.W.rares = (C.W.rares || 0) + 1; else if (q[1] === 2 && j) q[1] = 1; }); const S = [P.L, ...shuffle(P.z)].filter(Boolean), c0 = P.L || P.z[0] || [0, 3];
    jumble(C, S); const mem = Q.map((q, j) => { const s = S[j] || c0; return { ty: q[0], r: q[1], o: { ...q[2], at: undefined, ...(j ? {} : { lead: 1 }) }, wy: s[0], wc: s[1], ...(j || opt !== 2 ? {} : { hard: 1 }) }; }); return { i, w, st: 'sleep', opt: opt ? 1 : 0, watch: t >= 5 && !C.map.gd && rng() < .33 ? 1 : 0, mem, y: c0[0], c: c0[1] };
  };
  // a shore laid by hand, for the taught maps (guide.js, GD.SHORE): C.shore = { rows: the whole place as text, @ where you start, packs: [{ w, mem: [{ ty, r, o, y, c }], opt, lane, bare }] }. Nothing here is left to chance
  X.laid = (C, S) => {
    const W = C.W = { fmt: 'shore', things: [], packs: [], comers: [], stir: new Set(), fight: 0, flood: 0, boss: C.waves.find(w => w.k === 'boss') || null, seen: new Set(), h: S.rows.length, w: COLS }, gv = GV[C.map.bio] || GV[0]; W.g = S.rows.map(() => Array(COLS).fill(null)); lay(W, S.rows, 0, 0, gv); let me = [W.h - 2, 3]; S.rows.forEach((r, y) => { if (r.includes('@')) me = [y, r.indexOf('@')]; });
    W.packs = S.packs.map((p, i) => ({ i, w: p.w, st: 'sleep', opt: p.opt ? 1 : 0, watch: 0, ...(p.lane != null ? { lane: p.lane } : {}), ...(p.bare ? { bare: 1 } : {}), mem: p.mem.map((m, j) => ({ ty: m.ty, r: m.r || 0, o: { ...m.o, ...(j ? {} : { lead: 1 }) }, wy: m.y, wc: m.c, ...(!j && p.opt ? { hard: 1 } : {}) })), y: p.mem[0].y, c: p.mem[0].c }));
    W.oy = clamp(me[0] - (ROWS - 2), 0, W.h - ROWS); W.ox = 0; C.me = { y: me[0] - W.oy, c: me[1] }; C.dress(); C.wi = 0; W.first = 1; X.frame(C, W.oy, W.ox); W.first = 0;
  };
  X.build = C => {
    if (C.shore) return X.laid(C, C.shore); if (C.map.open) return OPEN.build(C); /* a lasting place: open.js */ const gv = GV[C.map.bio] || GV[0], waves = C.waves.filter(w => w.k !== 'boss'), boss = C.waves.find(w => w.k === 'boss'), W = C.W = { fmt: 'shore', things: [], packs: [], comers: [], stir: new Set(), fight: 0, flood: 0, boss: boss || null, seen: new Set() }, pickT = (L, used) => { const F = L.filter(x => !used.has(x)); const T = pick(F.length ? F : L); used.add(T); return rng() < .5 ? T : mirror(T); };
    const t = C.map.tier, plain = waves.filter(w => w.k === 'pack' && !w.fog && !w.boon), split = !C.map.gd && !C.map.aim && t > 1 && plain.length > 1 ? pick(plain.slice(1)) : null, n = waves.length, nooks = waves.filter((w, i) => i && w !== split && !w.boon && (w.k !== 'pack' || n > 4)), nook = new Set(C.map.aim ? [] : shuffle(nooks).slice(0, n > 6 ? 2 : 1)), used = new Set();
    const L = waves.map(w => [w, w === split ? pickT(FORK, used) : nook.has(w) && t > 1 ? pickT(NOOK, used) : pickT(C.map.gd ? ON.slice(0, 4) : ON, used)]), H = (boss ? 9 : 1) + L.reduce((a, l) => a + l[1].length, 0) + 5; Object.assign(W, { h: H, w: COLS, g: Array.from({ length: H }, () => Array(COLS).fill(null)) });
    let y0 = H - 5; for (const [w, T] of L) { y0 -= T.length; const P = lay(W, T, y0, 0, gv); W.packs.push(people(C, w, W.packs.length, P, nook.has(w) && t > 1)); if (w === split) { const x = { k: 'pack', n: w.n, lane: 1 }; C.waves.splice(C.waves.indexOf(w) + 1, 0, x); C.totalMon += x.n; const a = W.packs[W.packs.length - 1], b = people(C, x, W.packs.length, { z: P.Z, L: P.M }, 2); W.packs.push(b); a.lane = b.i; b.lane = a.i; } }
    if (boss) { for (const c of [0, 1, 2, 4, 5, 6]) W.g[8][c] = ROCK; const A = pick([[[4, 1], [4, 5]], [[3, 0], [5, 6]], [[5, 1], [3, 6]]]); for (const [y, c] of A) W.g[y][c] = ROCK; for (const [y, c, k] of pick([[[5, 3, 0], [5, 4, 0], [6, 3, 0]], [[4, 3, 0], [6, 1, 1], [6, 2, 0]], [[6, 4, 0], [6, 5, 0], [4, 2, 1]]])) if (!W.g[y][c]) W.g[y][c] = { k: gv[k], ...(gv[k] === 'vent' ? { n: 2 } : {}) }; } W.oy = H - ROWS; W.ox = 0; C.me = { y: ROWS - 2, c: 3 };
    // the ground is never closed: a square that would cut the way is opened again
    { const reach = () => { const s = new Set(), q = [[W.h - 2, 3]]; while (q.length) { const [y, c] = q.pop(), k = y * W.w + c; if (y < 0 || c < 0 || y >= W.h || c >= W.w || s.has(k) || solid(W.g[y][c])) continue; s.add(k); for (let d = 0; d < 8; d += 2) q.push([y + DIR[d][0], c + DIR[d][1]]); } return s; }; for (let g = 0; g < 60; g++) { const s = reach(); let bad = null; for (let y = W.h - 1; y >= 0 && !bad; y--) for (let c = 0; c < W.w; c++) if (!solid(W.g[y][c]) && !s.has(y * W.w + c)) { bad = [y, c]; break; } if (!bad) break; const [y, c] = bad, L = [0, 2, 4, 6].map(d => [y + DIR[d][0], c + DIR[d][1]]).filter(([a, b]) => W.g[a]?.[b] !== undefined && solid(W.g[a][b])); if (!L.length) { W.g[y][c] = ROCK; continue; } const p = pick(L); W.g[p[0]][p[1]] = null; } }
    { const s = new Set(), q = [[W.h - 2, 3]]; while (q.length) { const [y, c] = q.pop(), k = y * W.w + c; if (y < 0 || c < 0 || y >= W.h || c >= W.w || s.has(k) || solid(W.g[y][c])) continue; s.add(k); for (let d = 0; d < 8; d += 2) q.push([y + DIR[d][0], c + DIR[d][1]]); } const all = W.packs.flatMap(p => p.mem); for (const m of all) if (!s.has(m.wy * W.w + m.wc)) { let b = null, bd = 99; for (const k of s) { const y = Math.floor(k / W.w), c = k % W.w, d = Math.hypot(y - m.wy, c - m.wc); if (d < bd && !all.some(o => o !== m && o.wy === y && o.wc === c)) { bd = d; b = [y, c]; } } if (b) [m.wy, m.wc] = b; } }
    if (C.map.aim) AIMS.place(C); /* crates and a jetty, or the runner: aims.js */ C.dress(); C.wi = 0; W.first = 1; X.frame(C, W.oy, W.ox); W.first = 0;
  };

  // ================= the window =================
  const near = (C, y, c) => { let b = null, bd = 1e9; for (let a = 0; a < ROWS; a++) for (let d = 0; d < COLS; d++) if (!C.grid[a][d]) { const v = Math.hypot(a - y, d - c); if (v < bd) { bd = v; b = [a, d]; } } return b; };
  const store = C => { const W = C.W; if (C.ter) for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!solid(C.grid[y][c])) W.g[y + W.oy][c + W.ox] = C.ter[y][c]; };
  const inside = (W, y, c) => y >= W.oy && y < W.oy + ROWS && c >= W.ox && c < W.ox + COLS;
  X.pos = (C, y, c) => [y + C.W.oy, c + C.W.ox];
  X.frame = (C, oy, ox) => {
    const W = C.W, dy = W.first ? 0 : oy - W.oy, dx = W.first ? 0 : ox - W.ox, moved = [], late = []; if (!W.first) store(C); W.oy = oy; W.ox = ox; C.back = null; C.me = { y: C.me.y - dy, c: C.me.c - dx };
    C.grid = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, c) => { const v = W.g[y + oy][c + ox]; return solid(v) ? v : 0; })); C.ter = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, c) => { const v = W.g[y + oy][c + ox]; return solid(v) ? null : v; }));
    if (C.grid[C.me.y][C.me.c]) { C.grid[C.me.y][C.me.c] = 0; W.g[C.me.y + oy][C.me.c + ox] = null; } C.grid[C.me.y][C.me.c] = -1;
    for (const e of [...C.ents.values()]) { e.y -= dy; e.c -= dx; const out = !on(e.y, e.c) || !on(e.y + e.h - 1, e.c + e.w - 1); if (e.tel?.at) e.tel.at = e.tel.at.map(([y, c]) => [y - dy, c - dx]).filter(p => on(...p)); if (out && e.slp) { const m = W.packs[e.pk].mem.find(m => m.e === e); m.wy = e.y + oy; m.wc = e.c + ox; C.ents.delete(e.id); C.emit({ t: 'gone', id: e.id, off: 1 }); continue; } if (out || C.grid[e.y][e.c] && e.w === 1) { late.push(e); continue; } C.put(e, 1); moved.push([e.id, e.y, e.c]); }
    const units = []; for (const m of C.units()) { m.y -= dy; m.c -= dx; const ok = on(m.y, m.c) && !C.grid[m.y][m.c], p = ok ? [m.y, m.c] : near(C, C.me.y, C.me.c); if (!p) continue; m.y = p[0]; m.c = p[1]; C.grid[p[0]][p[1]] = m.eid; units.push([m.eid, ...p]); }
    for (const e of late) { const p = near(C, clamp(e.y, 0, ROWS - 1), clamp(e.c, 0, COLS - 1)); if (!p) continue; [e.y, e.c] = p; e.tel = null; C.put(e, 1); moved.push([e.id, e.y, e.c]); }
    C.air = C.air.map(a => [a[0] - dy, a[1] - dx]).filter(a => on(...a) && !C.grid[a[0]][a[1]]); if (C.light) { C.light.y -= dy; C.light.c -= dx; if (!on(C.light.y, C.light.c)) C.light = null; }
    C.emit({ t: 'road', scroll: 1, first: W.first ? 1 : undefined, leap: W.leap ? 1 : undefined, dy, dx, L: X.view(C), me: [C.me.y, C.me.c], units, ents: moved });
    for (const p of W.packs) if (p.st !== 'done') for (const m of p.mem) if (!m.dead && inside(W, m.wy, m.wc) && !(m.e && C.ents.has(m.e.id)) && !W.comers.some(x => x.m === m)) X.wakeUp(C, p, m, m.wy - oy, m.wc - ox);
    X.watch(C); X.sight(C);
  };
  // put one of a pack on the board where it lies
  X.wakeUp = (C, p, m, y, c, comes) => { let e = m.e; if (e) { const q = C.grid[y][c] ? near(C, y, c) : [y, c]; if (!q) return null; [e.y, e.c] = q; C.ents.set(e.id, e); C.put(e, 1); C.emit({ t: 'spawn', e: C.view(e), still: comes ? undefined : 1 }); return e; } C.quietly = 1; e = C.map.open ? OPEN.as(C, p.S, () => C.add(m.ty, m.r, m.o, [y, c])) : C.add(m.ty, m.r, m.o, [y, c]); C.quietly = 0; if (!e) return null; if (m.o.dmgx) e.dmg *= m.o.dmgx; if (m.o.crowd) e.dmg *= OPEN.K.blow; m.e = e; e.pk = p.i; e.slp = p.st === 'sleep' ? 1 : 0; if (e.slp) e.tel = null; return e; };
  X.view = C => { const o = GROUND.view(C), W = C.W; if (W.fmt === 'open') { const sc = OPEN.scene(W); for (const q of o) if (q[2] === 'rock') { const k = sc.get((q[0] + W.oy) * W.w + q[1] + W.ox); if (k) q[2] = k; } o.push(...OPEN.view(C)); } const big = W.things.filter(t => t.w); if (big.length) for (let i = o.length; i--;) if (o[i][2] === 'rock' && big.some(t => { const y = o[i][0] + W.oy, c = o[i][1] + W.ox; return y >= t.y && y < t.y + t.h && c >= t.c && c < t.c + t.w; })) o.splice(i, 1); for (const t of W.things) if (!t.used && inside(W, t.y + (t.w ? 1 : 0), t.c + (t.w ? 1 : 0))) o.push([t.y + (t.w ? 1 : 0) - W.oy, t.c + (t.w ? 1 : 0) - W.ox, t.k, ...(t.slot ? [{ slot: t.slot, wt: t.wt }] : [])]); for (let y = 0; y < ROWS; y++) if (X.wet(C, y)) for (let c = 0; c < COLS; c++) o.push([y, c, 'flood']); return o; };
  // the boss is there before he moves: he stands at the end of his ground, and gets up when you come near or touch anybody there
  X.sight = C => { const W = C.W; if (!W.boss || W.bossUp || W.oy || C.over || !X.quiet(C) && [0, 1].some(y => [2, 3, 4].some(c => C.grid[y][c]))) return; const was = new Set(C.ents.keys()); W.bossUp = 1; C.quietly = 1; C.spawnBoss(); C.quietly = 0; for (const e of C.ents.values()) if (!was.has(e.id)) { e.slp = 1; e.court = 1; e.tel = null; } IT.plan(C); C.emit({ t: 'sight', id: C.boss.id }); X.watch(C); };
  X.meetBoss = (C, how) => { const W = C.W, ids = []; if (!C.boss?.slp) return; W.fight = 1; W.met = 1; C.waveTurn = 0; C.wi = C.waves.indexOf(W.boss); for (const e of C.ents.values()) if (e.court) { e.slp = 0; e.court = 0; e.fresh = how === 'near' ? 1 : 0; ids.push(e.id); if (e.boss) C.setIntent(e, e.mv || 0); } C.emit({ t: 'wave', k: 'boss', i: C.wi, n: C.waves.length }); C.emit({ t: 'wake', ids, how, k: 'boss' }); X.rush(C, ids); BOARD.aimBoss?.(C, C.boss); IT.plan(C); };

  // ================= who is awake =================
  X.awake = C => { for (const e of C.ents.values()) if (e.hp > 0 && !e.slp) return true; return C.W.comers.length > 0; };
  X.quiet = C => !!C.W && !C.over && !X.awake(C);
  // somebody hurt a sleeper, came too close, or made a noise: the whole pack is up
  X.rouse = (C, p, how) => {
    if (!p || p.st !== 'sleep') return; const W = C.W; if (W.fmt === 'open' && OPEN.wade(C, p)) return; p.st = 'up'; if (W.fmt === 'open') OPEN.mood(C); if (W.fmt === 'open' && how !== 'noise' && !W.fight) OPEN.face(C, p); const ids = []; for (const m of p.mem) { if (m.dead) continue; const e = m.e; if (e && C.ents.has(e.id)) { e.slp = 0; e.tel = null; e.fresh = how === 'near' ? 1 : 0; ids.push(e.id); } else W.comers.push({ p, m, n: how === 'noise' ? (W.comers.length % 2 ? 3 : 2) : 1 }); }
    if (!W.fight) { W.fight = 1; C.waveTurn = 0; if (!C.map.gd) BOARD.pocket(C); /* one air pocket for each fight */ } C.wi = Math.max(0, C.waves.indexOf(p.w)); C.emit({ t: 'wake', ids, how, k: p.w.k }); C.openWave(p.w); if (how !== 'noise') X.rush(C, ids); IT.plan(C);
  };
  // they get up and come at once, and show what they are about to do. What they show lands when you end the turn
  X.rush = (C, ids) => { if (C.map.gd && C.map.gd < 3 || C.fell) return; const L = ids.map(i => C.ents.get(i)).filter(e => e && e.hp > 0 && !e.frz && !e.boss).sort((a, b) => BOARD.gap(a, C.me.y, C.me.c) - BOARD.gap(b, C.me.y, C.me.c)); for (const e of L) BOARD.walk(C, e); for (const e of L) BOARD.ready(C, e); BOARD.queue(C); };
  // can somebody lying at e hear you at y, c: that many squares away, walking round rock
  const hears = (C, e, y, c, n) => { if (cheb(e.y, e.c, y, c) > n) return false; const seen = new Set([y * COLS + c]); let q = [[y, c]]; for (let s = 0; s < n; s++) { const o = []; for (const [a, b] of q) for (const [vy, vx] of DIR) { const Y = a + vy, X_ = b + vx, k = Y * COLS + X_; if (!on(Y, X_) || seen.has(k)) continue; seen.add(k); if (Y === e.y && X_ === e.c) return true; if (C.grid[Y][X_] !== ROCK) o.push([Y, X_]); } q = o; } return false; };
  const range = (C, e) => e.boss ? K.boss : e.duped ? 0 : C.S.f_moth ? 1 : e.pk != null && C.W.packs[e.pk].near ? C.W.packs[e.pk].near : e.pk != null && C.W.packs[e.pk].watch && e.lead ? K.watch : K.wake;
  X.wakes = (C, y, c) => { for (const e of C.ents.values()) if (e.slp && (e.boss ? BOARD.gap(e, y, c) <= K.boss : hears(C, e, y, c, range(C, e)))) return e; return null; };
  X.watch = C => { const L = [...C.ents.values()].filter(e => e.slp), U = C.units().filter(m => !CREW[m.id]?.hush); for (const e of L) { if (!e.slp) continue; const near = e.boss ? BOARD.gap(e, C.me.y, C.me.c) <= K.boss : hears(C, e, C.me.y, C.me.c, range(C, e)); if (near || U.some(m => BOARD.gap(e, m.y, m.c) <= K.near)) e.court ? X.meetBoss(C, 'near') : X.rouse(C, C.W.packs[e.pk], 'near'); } };
  X.stirred = (C, e) => { if (!C.W || C.sim0) return; if (e.court) C.W.stir.add('boss'); else if (e.pk != null) C.W.stir.add(e.pk); };

  // ================= your turn on it =================
  X.steps = C => { // nobody awake: walk as far as you can see, up to the edge of waking somebody
    const o = new Map(), m = C.me, seen = new Set([m.y * COLS + m.c]), open = C.W.fmt === 'open', edge = C.W.oy > 0 && !open ? 3 : 0; let q = [[m.y, m.c, []]]; while (q.length) { const n = []; for (const [y, c, p] of q) for (let i = 0; i < 8; i += 2) { const a = y + DIR[i][0], b = c + DIR[i][1], k = a * COLS + b; if (!on(a, b) || a < edge || seen.has(k) || C.grid[a][b] > 0 || solid(C.grid[a][b])) continue; seen.add(k); const w = [...p, [a, b]], up = !!X.wakes(C, a, b) || open && OPEN.hotAt(C, a, b) != null; if (C.grid[a][b] === 0 || C.grid[a][b] <= -10) o.set(k, { y: a, c: b, path: w, ...(up ? { wakes: 1 } : {}) }); if (!up) n.push([a, b, w]); } q = n; } return o;
  };
  // the window goes with you while nobody is awake. In a fight it stands still, and moves only at the end of a turn that finds you at its edge
  X.follow = (C, late) => { const W = C.W; if (W.fmt === 'open') return OPEN.follow(C, late); if (C.boss?.hp > 0 && !C.boss.slp) return; const q = X.quiet(C), wy = C.me.y + W.oy; let oy = W.oy; if (q) oy = wy - K.seat; else if (late && C.me.y <= 1) oy -= K.slide; else if (late && C.me.y >= ROWS - 1) oy += K.slide; oy = clamp(oy, 0, W.h - ROWS); if (oy !== W.oy) X.frame(C, oy, W.ox); };
  // yours keep up with you while nobody is about
  X.gather = C => { const U = C.units().filter(m => cheb(m.y, m.c, C.me.y, C.me.c) > 1 && !(m.id === 'decoy' && [...C.ents.values()].some(e => e.slp && cheb(m.y, m.c, e.y, e.c) < 4))); /* a Decoy with sleepers at his lantern stays with them */ if (!U.length) return; for (const m of U) C.grid[m.y][m.c] = 0; const L = [...C.ents.values()].filter(e => e.slp), ok = [], seen = new Set([C.me.y * COLS + C.me.c]); let q = [[C.me.y, C.me.c]]; while (q.length && ok.length < U.length + 2) { const n = []; for (const [y, c] of q) for (const d of [4, 2, 6, 0]) { const a = y + DIR[d][0], b = c + DIR[d][1], k = a * COLS + b; if (!on(a, b) || seen.has(k) || C.grid[a][b] > 0 || solid(C.grid[a][b])) continue; seen.add(k); n.push([a, b]); if (!C.grid[a][b] && !L.some(e => BOARD.gap(e, a, b) <= K.near)) ok.push([a, b]); } q = n; } for (const m of U) { const p = ok.shift(); if (p) { m.y = p[0]; m.c = p[1]; } else if (C.grid[m.y][m.c]) { const z = near(C, C.me.y, C.me.c); if (z) [m.y, m.c] = z; } C.grid[m.y][m.c] = m.eid; if (p) C.emit({ t: 'mmove', eid: m.eid, y: m.y, c: m.c }); } };
  X.stepped = C => { if (X.quiet(C)) { C.free = 1; X.gather(C); } X.pick(C); X.watch(C); if (C.W.fmt === 'open' && X.quiet(C)) OPEN.stepped(C); X.follow(C); X.watch(C); X.sight(C); };
  X.pick = C => { if (C.W.fmt === 'open') return OPEN.pick(C); const W = C.W, t = W.things.find(t => !t.used && t.y === C.me.y + W.oy && t.c === C.me.c + W.ox); if (!t) return; t.used = 1; if (t.k === 'chest') { C.openThing(t); C.emit({ t: 'chest', n: 1 }); } else C.shrineAt(ri(0, SHRINES.length - 1)); };

  // ================= walk on =================
  // one tap for the empty rows: where the next thing is that asks for a decision, and the way there. All in squares of the whole shore, not of the window
  const lying = C => { const W = C.W, o = []; for (const p of W.packs) if (p.st === 'sleep') for (const m of p.mem) if (!m.dead) { const e = m.e && C.ents.get(m.e.id); if (e?.duped) continue; o.push([e ? e.y + W.oy : m.wy, e ? e.c + W.ox : m.wc, C.S.f_moth ? 1 : p.watch && m.o.lead ? K.watch : K.wake, p]); } for (const e of C.ents.values()) if (e.slp && e.court && !e.boss) o.push([e.y + W.oy, e.c + W.ox, K.wake, null]); return o; };
  const ripple = (W, L, stop, n = 999, all) => { const D = new Map(), from = new Map(); let q = L.map(g => [...g]); q.forEach(([y, c]) => D.set(y * W.w + c, 0)); for (let s = 1; s <= n && q.length; s++) { const o = []; for (const [y, c] of q) for (let i = 0; i < 8; i += all ? 1 : 2) { const a = y + DIR[i][0], b = c + DIR[i][1], k = a * W.w + b; if (a < 0 || b < 0 || a >= W.h || b >= W.w || D.has(k) || stop(a, b, k)) continue; D.set(k, s); from.set(k, y * W.w + c); o.push([a, b]); } q = o; } return { D, from }; };
  // { path: [[y, c]..], why: 'chest', 'shrine', 'split', 'aside', 'pack', 'boss' or 'end', i: which pack } or null when you are there already
  X.nextStop = C => {
    const W = C.W; if (!W || W.fmt === 'open' || !X.quiet(C) || C.halt || C.over) return null; const me = [C.me.y + W.oy, C.me.c + W.ox], mk = me[0] * W.w + me[1], Z = lying(C), hot = new Set(Z.map(z => z[0] * W.w + z[1])); W.past = W.past || new Set();
    for (const [y, c, n] of Z) for (const k of ripple(W, [[y, c]], (a, b) => W.g[a][b] === ROCK, n, 1).D.keys()) hot.add(k); if (W.boss && !W.met) for (let y = 0; y <= 1 + K.boss; y++) for (let c = 0; c < W.w; c++) if (Math.max(y - 1, 2 - c, c - 4, 0) <= K.boss) hot.add(y * W.w + c);
    const { D, from } = ripple(W, [me], (a, b, k) => solid(W.g[a][b]) || hot.has(k)), path = k => { const o = []; for (; k !== mk; k = from.get(k)) o.unshift([Math.floor(k / W.w), k % W.w]); return o; };
    const T = W.things.filter(t => !t.used && t.y <= me[0] + 2 && D.has(t.y * W.w + t.c)).sort((a, b) => D.get(a.y * W.w + a.c) - D.get(b.y * W.w + b.c))[0]; if (T) return { path: path(T.y * W.w + T.c), why: T.k };
    const P = W.packs.filter(p => p.st === 'sleep' && p.y < me[0] + 2 && !(p.lane != null && W.packs[p.lane].st !== 'sleep') && !(p.opt && p.lane == null && W.past.has(p.i))).sort((a, b) => b.y - a.y || a.opt - b.opt)[0], far = L => ripple(W, L, (a, b) => solid(W.g[a][b])).D, at = p => p.mem.filter(m => !m.dead).map(m => [m.wy, m.wc]);
    const fork = P && P.lane != null && W.packs[P.lane].st === 'sleep' ? W.packs[P.lane] : null; if (fork && W.past.has('f' + Math.min(P.i, fork.i))) return null; const A = P ? far(at(P)) : far([[3, 3]]), B = fork ? far(at(fork)) : null, v = k => Math.max(A.get(k) ?? 999, B ? B.get(k) ?? 999 : 0); let b = mk; for (const k of D.keys()) if (v(k) < v(b) || v(k) === v(b) && D.get(k) < D.get(b)) b = k;
    const r = { path: path(b), why: fork ? 'split' : !P ? W.boss ? 'boss' : 'end' : P.opt ? 'aside' : 'pack', i: P?.i }; if (r.path.length) return r; if (fork) W.past.add('f' + Math.min(P.i, fork.i)); else if (P?.opt) { W.past.add(P.i); return X.nextStop(C); } return null;
  };
  // go there in one go. Returns what you came to, or null when there was nowhere to go
  X.walkOn = C => {
    const s = X.nextStop(C); if (!s) return null; const W = C.W, ev = C.ev.length; let i = -1; for (let g = 0; g < 60 && i < s.path.length - 1; g++) { const S = X.steps(C); let j = -1; for (let q = s.path.length - 1; q > i && j < 0; q--) { const t = S.get((s.path[q][0] - W.oy) * COLS + s.path[q][1] - W.ox); if (t && !t.wakes && BOARD.on(t.y, t.c) && t.y === s.path[q][0] - W.oy) j = q; } if (j < 0 || !C.step(s.path[j][0] - W.oy, s.path[j][1] - W.ox)) break; i = j; if (C.halt || C.over || !X.quiet(C)) break; }
    if (i < 0) return null; const last = C.ev.map(e => e.t).lastIndexOf('road'); C.ev = C.ev.filter((e, n) => n < ev || n > last || e.t !== 'mmove' && e.t !== 'state'); /* yours come along with the ground, not one by one */ return s;
  };

  // ================= the turn goes round =================
  // after anything you do: whoever was hurt in his sleep wakes the rest; when the last one awake is down, the fight is over and you have your breath back
  X.after = C => { const W = C.W; if (C.over) return; X.heard(C); if (W.met && C.boss?.hp <= 0 && !(C.again && !W.twice)) return C.win(); /* when he falls, it is over */ if (W.fight && !X.awake(C)) { X.clear(C); if (!C.over && !C.ending) { C.disc.push(...C.hand.filter(c => !c.cage && !c.st)); C.hand = C.hand.filter(c => c.cage || c.st); C.carry = 0; C.startTurn(); X.follow(C); X.sight(C); } } };
  X.heard = C => { const W = C.W; if (!W.stir.size) return; const L = [...W.stir]; W.stir.clear(); for (const i of L) { if (i === 'boss') X.meetBoss(C, 'hit'); else X.rouse(C, W.packs[i], 'hit'); } };
  // the first card that lands on a pack, asleep or just woken, hits harder. Once it has landed, that is over
  X.landed = C => { if (C.W && [...(C.lastHits || [])].some(e => e.fresh || e.slp)) for (const e of C.ents.values()) e.fresh = 0; };
  X.clear = C => { const W = C.W; if (C.fog?.on && !C.fog.all) EG.fogOut(C, 1); W.fight = 0; C.waveTurn = 0; for (const e of C.ents.values()) e.fresh = 0; let boon = 0; for (const p of W.packs) if (p.st === 'up') { p.st = 'done'; if (p.w.boon) boon = 1; } C.cleared = 0; C.emit({ t: 'lull' }); if (W.fmt === 'open') return OPEN.cleared(C);
    if (W.met && !(C.boss?.hp > 0)) { if (C.again && !W.twice) { W.twice = 1; C.spawnBoss(); W.fight = 1; return; } return C.win(); } if (!W.boss && !C.map.aim && W.packs.every(p => p.st === 'done' || p.opt)) return C.win(); if (boon) C.offerBoon(); };
  // the end of a turn, after everybody has struck and walked
  X.loud = C => C.map.open ? false : C.map.gd ? C.map.gd > 1 : C.map.tier > 1; // the first map is never heard
  X.noiseAt = C => C.map.gd === 2 ? 3 : Math.max(2, K.noise - (C.map.m.rush || 0) - (C.ap.rush || 0)); // the turn of a fight on which the next pack hears it
  X.turnOver = C => {
    const W = C.W, idle = !W.fight; if (W.fmt === 'open' && OPEN.turnOver(C)) return; X.heard(C); C.waveTurn++; for (const e of C.ents.values()) e.fresh = 0;
    for (const x of [...W.comers]) if (--x.n <= 0) { W.comers.splice(W.comers.indexOf(x), 1); const e = X.wakeUp(C, x.p, x.m, clamp(x.m.wy - W.oy, 0, ROWS - 1), clamp(x.m.wc - W.ox, 0, COLS - 1), 1); if (e) { e.slp = 0; e.tel = null; } else { x.n = 1; W.comers.push(x); } }
    // a long fight is heard further up the shore
    if (W.fight && C.waveTurn === X.noiseAt(C) && X.loud(C) && !(C.boss?.hp > 0)) { const me = C.me.y + W.oy, p = W.packs.filter(p => p.st === 'sleep' && !p.opt && p.y < me).sort((a, b) => b.y - a.y)[0]; if (p && me - p.y < 12) { X.rouse(C, p, 'noise'); C.emit({ t: 'noise', n: 2, k: p.mem.filter(m => !m.dead).length }); } }
    // the last one left comes for you
    const L = [...C.ents.values()].filter(e => !e.slp && !e.boss); if (W.fight && L.length === 1 && L[0].r < 2 && !W.comers.length && !L[0].alone) { L[0].alone = 1; L[0].sp += 2; }
    if (idle) W.waited = (W.waited || 0) + 1; if (W.fight && !X.awake(C)) X.clear(C); if (C.over) return; X.follow(C, 1); X.watch(C); X.sight(C);
  };

  // ================= the tide =================
  // after K.dry turns it takes one row behind you every turn, two for a turn spent waiting, as far as the boss's own ground
  X.wet = (C, y) => { const W = C.W; if (!W || !W.flood) return 0; return Math.max(0, y + W.oy - (W.h - W.flood) + 1); };
  X.rises = C => { const W = C.W; if (!W || W.fmt === 'open' || C.map.gd && C.map.gd < 3) return 0; return W.fight ? C.turn > K.dry ? K.tide : 0 : K.wait; };
  const upTo = (W, sea) => Math.min(W.h - (W.boss ? 9 : 2), Math.floor(sea));
  X.tide = C => { const W = C.W, n = X.rises(C); if (!n) return; W.sea = (W.sea || 0) + n; const f = upTo(W, W.sea); if (f > W.flood) { W.flood = f; C.emit({ t: 'flood', n: f, L: X.view(C) }); } };
  X.wetCost = (C, y, d = X.wet(C, y)) => d > 0 ? Math.min(K.wetMax, K.wet + K.wetMore * (d - 1)) * usualLife(C) : 0;
  // what it will cost to stand there when this turn ends, with the row or two the water is about to take
  X.wetSoon = (C, y) => { const W = C.W, f = Math.max(W.flood, upTo(W, (W.sea || 0) + X.rises(C))); return X.wetCost(C, y, f ? y + W.oy - (W.h - f) + 1 : 0); };
  X.endTurn = C => { X.tide(C); const w = X.wetCost(C, C.me.y); if (w && !C.over && !C.fell) { C.wetBy = 'water'; C.lose(w, 'dot'); if (C.fell && !C.over) BOARD.land(C); } };

  // ================= for the bots =================
  // nobody awake: go where there is something to do. Returns false when it is time to play cards instead
  X.auto = C => {
    const W = C.W; if (W.fmt === 'open') return OPEN.auto(C); if (!X.quiet(C) || C.halt) return false; const S = C.steps(), hit = C.hand.some(k => C.canPay(k) && C.K[k.s].kind === 'skill' && !C.K[k.s].minion && !C.K[k.s].sk.tar && C.canHit(C.K[k.s]));
    if (hit && [...C.ents.values()].some(e => e.slp)) return false; const goal = [], ok = p => p.st === 'sleep' && p.y < C.me.y + W.oy + 2 && !(p.lane != null && W.packs[p.lane].st !== 'sleep') && (!p.opt || C.life > C.D.life * .7);
    const L = W.packs.filter(ok).sort((a, b) => b.y - a.y || a.opt - b.opt)[0]; if (L) for (const m of L.mem) if (!m.dead) goal.push([m.wy, m.wc]); if (L && !goal.length) goal.push([L.y, L.c]); if (!goal.length) goal.push([3, 3]);
    const D = new Map(); let q = goal.map(g => [...g]); q.forEach(([y, c]) => D.set(y * W.w + c, 0)); while (q.length) { const n = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + DIR[i][0], b = c + DIR[i][1], k = a * W.w + b; if (a < 0 || b < 0 || a >= W.h || b >= W.w || D.has(k) || solid(W.g[a][b])) continue; D.set(k, D.get(y * W.w + c) + 1); n.push([a, b]); } q = n; }
    const v = (y, c) => D.get((y + W.oy) * W.w + c + W.ox) ?? 999, here = v(C.me.y, C.me.c); let b = null, bv = here, wk = null, wv = here; for (const s of S.values()) { const d = v(s.y, s.c); if (!s.wakes && d < bv) { bv = d; b = s; } if (s.wakes && d < wv) { wv = d; wk = s; } } const t = b || wk; if (t && C.step(t.y, t.c)) return true; if (C.stuckN === C.turn) return false; C.stuckN = C.turn; C.endTurn(); return true;
  };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { WORLD };
