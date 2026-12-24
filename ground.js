'use strict';
// GRAVETIDE - the ground and the road. What lies on the squares, what it does to whoever stands there, and how one stretch of a map gives way to the next. No DOM in here.
// The rules in plain words: studio/fight/DESIGN.md. Loaded after crew.js.
// Rock and deep water stand in C.grid as ROCK and DEEP, so every "is it free" in the game already respects them. Everything you can walk on lies in C.ter[y][c] = { k, n }.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));

const GROUND = (() => {
  const X = {}, { DIR, on } = BOARD, G = X.G = { bump: .9, drown: [.6, .45, .25], burn: .7, vent: 1.1, spore: .8, pool: .45, you: .11, burnT: 2, ice: 3, every: 3 };
  // in Husks unless said: bump: into a rock. drown: share of its life an ordinary, a fine and a rare monster lose in deep water, once each. burn, vent, spore: a turn on burning oil, an eruption, a burst. pool: share of a lightning hit that runs through the water. you: share of your life any of these takes from you. every: turns between eruptions
  const each = f => { for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) f(y, c); }, at = X.at = (C, y, c) => on(y, c) && C.ter && C.ter[y]?.[c] || null, is = X.is = (C, y, c, k) => at(C, y, c)?.k === k, set = (C, y, c, k, n) => { C.ter[y][c] = k ? { k, ...(n ? { n } : {}) } : null; };
  // the squares joined to this one that hold the same thing
  const patch = X.patch = (C, y, c) => { const k = at(C, y, c)?.k, o = [], seen = new Set(), q = [[y, c]]; if (!k) return o; while (q.length) { const [a, b] = q.pop(), i = a * COLS + b; if (seen.has(i) || !is(C, a, b, k)) continue; seen.add(i); o.push([a, b]); for (let d = 0; d < 8; d += 2) q.push([a + DIR[d][0], b + DIR[d][1]]); } return o; };
  X.view = C => { const o = []; each((y, c) => { const t = C.ter?.[y][c], g = C.grid[y][c]; if (g === ROCK || g === DEEP) o.push([y, c, g === ROCK ? 'rock' : 'deep']); else if (t) o.push([y, c, t.k, t.n]); }); return o; };
  const tell = C => C.emit({ t: 'ground', L: X.view(C) });

  // ================= what each kind of place is made of =================
  // rock: how many. then patches of [kind, how many patches, squares in each]
  const LAY = X.LAY = [
    { rock: [2, 3], p: [['pool', 1, 6], ['deep', 1, 3]] },   // Saltmarsh
    { rock: [2, 3], p: [['vent', 2, 1], ['oil', 1, 4]] },     // Cinder Coast
    { rock: [3, 4], p: [['pool', 1, 5], ['deep', 1, 2]] },   // Sunken Nave: pillars and a flooded floor
    { rock: [2, 3], p: [['spore', 3, 1]] },                    // Blightwood
    { rock: [3, 4], p: [['oil', 2, 4]] },                      // Whalebone Flats
    { rock: [1, 2], p: [['ice', 1, 6], ['deep', 2, 2]] }     // Glass Reef
  ];
  // lay out a stretch. calm: the ground of a first map or a boss, with little on it
  X.make = (C, o = {}) => {
    const bio = C.map.bio, L = LAY[bio] || LAY[0], keep = o.keep || []; C.ter = Array.from({ length: ROWS }, () => Array(COLS).fill(null)); each((y, c) => { if (C.grid[y][c] === ROCK || C.grid[y][c] === DEEP) C.grid[y][c] = 0; }); C.air = []; if (o.bare) return;
    const boss = !!o.boss, y0 = boss ? 3 : 1, y1 = ROWS - 3, held = (y, c) => keep.some(k => k[0] === y && k[1] === c), free = (y, c) => on(y, c) && y >= y0 && y <= y1 && !C.grid[y][c] && !C.ter[y][c] && !held(y, c), any = () => { const S = []; each((y, c) => { if (free(y, c)) S.push([y, c]); }); return S.length ? pick(S) : null; };
    const open = () => { const seen = new Set(), q = [[ROWS - 1, C.me.c]]; while (q.length) { const [y, c] = q.pop(), i = y * COLS + c; if (!on(y, c) || seen.has(i) || C.grid[y][c] === ROCK || C.grid[y][c] === DEEP) continue; seen.add(i); for (let d = 0; d < 8; d += 2) q.push([y + DIR[d][0], c + DIR[d][1]]); } let n = 0, blocked = 0; each((y, c) => { const g = C.grid[y][c]; if (g === ROCK || g === DEEP) blocked++; }); n = ROWS * COLS - blocked; return seen.size === n; };
    const few = boss || o.calm; for (const [k, n, sz] of L.p) { if (boss && k === 'deep') continue; for (let i = 0; i < (few ? 1 : n); i++) { let s = any(); if (!s) continue; const P = [s], want = few ? Math.min(sz, 4) : Math.max(1, sz + ri(-1, 1)); let g = 0; while (P.length < want && g++ < 40) { const [y, c] = pick(P), d = DIR[2 * ri(0, 3)], q = [y + d[0], c + d[1]]; if (free(...q) && !P.some(p => p[0] === q[0] && p[1] === q[1])) P.push(q); } for (const [y, c] of P) if (k === 'deep') { C.grid[y][c] = DEEP; if (!open()) C.grid[y][c] = 0; } else set(C, y, c, k, k === 'vent' ? 1 + (i + ri(0, 1)) % G.every + 1 : 0); } }
    for (let i = few ? 1 : ri(...L.rock); i > 0; i--) { let g = 0; while (g++ < 12) { const s = any(); if (!s) break; C.grid[s[0]][s[1]] = ROCK; if (open()) break; C.grid[s[0]][s[1]] = 0; } }
  };

  // ================= the road =================
  // the pack is beaten: everybody walks on, and new ground comes down the board
  X.advance = (C, w) => {
    if (C.light) C.light = null; C.back = null; const U = C.units(), m0 = { ...C.me }, rel = U.map(m => [m, m.y - m0.y, m.c - m0.c]); for (const m of U) C.grid[m.y][m.c] = 0; C.grid[m0.y][m0.c] = 0; C.me = { y: ROWS - 2, c: m0.c }; X.make(C, { boss: w.k === 'boss', calm: C.map.gd || C.map.tier < 2, bare: C.map.gd === 1, keep: [[ROWS - 2, m0.c]] }); C.grid[ROWS - 2][m0.c] = -1;
    const put = []; for (const [m, dy, dc] of rel) { let b = null, bd = 99; each((y, c) => { if (C.grid[y][c] || y < ROWS - 4) return; const d = Math.hypot(y - (ROWS - 2 + dy), c - (m0.c + dc)); if (d < bd) { bd = d; b = [y, c]; } }); if (!b) { m.y = m0.y; m.c = m0.c; m.down = 1; continue; } m.y = b[0]; m.c = b[1]; C.grid[b[0]][b[1]] = m.eid; put.push([m.eid, ...b]); }
    C.emit({ t: 'road', L: X.view(C), me: [ROWS - 2, m0.c], from: [m0.y, m0.c], units: put }); C.beat(420);
  };
  // now and then the road splits. Each way is one line: what it is and what you get
  const WAYS = X.WAYS = {
    lead: { n: 'The hard road', d: 'A rare leader and his guard. He drops something rare.', ic: 'skull', hard: 1, f: (C, w) => { w.lead = 1; w.prize = 1; delete w.form; } },
    hold: { n: 'A sealed hold', d: 'Its guard is tough. Kill him and it opens.', ic: 'chest', hard: 1, t: 3, f: (C, w) => { w.k = 'vault'; delete w.form; } },
    quiet: { n: 'The quiet way', d: 'Half a pack. You get back 25% of your life first.', ic: 'life', f: (C, w) => { w.n = Math.max(2, Math.floor(w.n / 2)); delete w.form; C.heal(C.D.life * .25); } },
    shrine: { n: 'A shrine', d: 'The usual pack, and a shrine whose gift lasts all map.', ic: 'star', f: (C, w) => { w.shrine = ri(0, SHRINES.length - 1); } },
    nest: { n: 'A nest', d: 'A dozen small things that die to one hit. Embers and salt.', ic: 'swarm', f: (C, w) => { w.form = NEST; w.n = NEST.m.length; w.ember = 1; } }
  };
  const NEST = { n: 'Nest', m: [['skitter', 0, 1], ['skitter', 0, 3], ['skitter', 0, 5], ['skitter', 1, 0], ['skitter', 1, 2], ['skitter', 1, 4], ['skitter', 1, 6], ['skitter', 2, 1], ['skitter', 2, 3], ['skitter', 2, 5]] };
  X.forks = (C, W) => { const t = C.map.tier; if (C.map.gd || t < 2 || C.map.eg?.clock) return; const L = W.map((w, i) => i).filter(i => i > 0 && W[i].k === 'pack' && !W[i].fog && !W[i].mk && !W[i].rift); for (const i of shuffle(L).slice(0, t > 7 ? 2 : 1)) W[i].fork = 1; };
  X.offer = (C, w) => { const t = C.map.tier, K = Object.keys(WAYS), hard = pick(K.filter(k => WAYS[k].hard && t >= (WAYS[k].t || 0))), soft = pick(K.filter(k => !WAYS[k].hard && !(k === 'shrine' && w.shrine != null))); C.offerRoad = [soft, hard].map(k => ({ k, n: WAYS[k].n, d: WAYS[k].d, ic: WAYS[k].ic })); C.emit({ t: 'fork', L: C.offerRoad }); };
  Combat.prototype.takeRoad = function (i) { const o = this.offerRoad?.[i]; if (!o) return false; this.offerRoad = null; const w = this.waves[this.wi + 1]; delete w.fork; WAYS[o.k].f(this, w); w.way = o.k; this.totalMon = this.waves.reduce((a, w) => a + w.n + (w.k === 'boss' || w.k === 'rival' ? 1 : 0), 0); this.nextWave(); this.emit({ t: 'state', ...this.snap() }); return true; };

  // ================= what the ground does =================
  const you = (C, k, why) => { if (C.over || C.fell) return; C.wetBy = why; C.lose(usualLife(C) * G.you * k * (C.S.haz == null ? 1 : Math.max(0, 1 - C.S.haz / 100)), 'dot'); if (C.fell && !C.over) BOARD.land(C); };
  const husk = C => monLife(C.map.tier) * (1 + (C.S.hazd || 0) / 100);
  const burnAt = (C, L, d, ty, k) => { for (const [y, c] of L) { const e = C.at(y, c), g = C.grid[y][c]; if (e && e.hp > 0) C.hurt(e, d * C.resF(e, ty, 0), ty, false, null, true); else if (g === -1) you(C, k, ty); else if (g <= -10) { const m = C.minAt(y, c); if (m) C.hitMin(m); } } };
  // fire on oil: the whole slick goes up, and burns for G.burnT turns
  X.light = (C, y, c) => { const L = patch(C, y, c); if (!L.length || at(C, y, c).k !== 'oil') return; for (const [a, b] of L) set(C, a, b, 'fire', G.burnT); C.emit({ t: 'haz', k: 'fire', L }); tell(C); burnAt(C, L, husk(C) * G.burn, 'fire', 0); CREWB.fire(C, 'ground', { k: 'fire' }); };
  X.burst = (C, y, c) => { if (!is(C, y, c, 'spore')) return; set(C, y, c, null); const L = []; for (let a = y - 1; a <= y + 1; a++) for (let b = c - 1; b <= c + 1; b++) if (on(a, b)) L.push([a, b]); C.emit({ t: 'haz', k: 'spore', y, c, L }); tell(C); const d = husk(C) * G.spore; for (const [a, b] of L) { const e = C.at(a, b); if (e && e.hp > 0) { if (e.pois.length < 12) e.pois.push({ d: d * .35, n: 3 }); C.hurt(e, d * .4, 'void', false, null, true); } } if (L.some(([a, b]) => a === C.me.y && b === C.me.c)) you(C, .8, 'spore'); for (const [a, b] of L) if (is(C, a, b, 'spore')) X.burst(C, a, b); };
  // a skill has landed on these squares
  X.struck = (C, I, L, y, c) => {
    if (!C.ter || C.over) return; const raw = I.raw || {}, big = t => raw[t] > 0 && raw[t] >= I.total * .3; const T = ['chain', 'proj', 'single', 'random'].includes(I.sk.shape) ? (C.hitAt || []) : L;
    if (big('fire')) for (const [a, b] of T) if (is(C, a, b, 'oil')) X.light(C, a, b);
    if (big('cold')) { let n = 0; for (const [a, b] of T) if (is(C, a, b, 'pool')) { set(C, a, b, 'ice', G.ice); n++; } if (n) { C.emit({ t: 'haz', k: 'ice', L: T }); tell(C); } }
    if (big('light')) { const done = new Set(); for (const [a, b] of T) if (is(C, a, b, 'pool') && C.at(a, b) && !done.has(a * COLS + b)) { const P = patch(C, a, b); for (const [q, r] of P) done.add(q * COLS + r); const E = P.map(p => C.at(...p)).filter((e, i, A) => e && e.hp > 0 && A.indexOf(e) === i); if (E.length < 2) continue; C.emit({ t: 'haz', k: 'shock', L: P }); for (const e of E) C.hurt(e, C.expect(I, e, G.pool) * (1 + (C.S.hazd || 0) / 100), 'light', false, null, true); CREWB.fire(C, 'ground', { k: 'shock' }); } }
    C.explosions();
  };
  // pushed one square on: returns true if the push ends here
  X.pushedInto = (C, e, y, c) => {
    const g = on(y, c) ? C.grid[y][c] : 0; if (g === DEEP) { C.emit({ t: 'haz', k: 'drown', id: e.id, y, c }); C.gainMom(); if (!e.wet) { if (e.r) e.wet = 1; C.whole = 1; C.hurt(e, e.max * G.drown[e.rival ? 2 : Math.min(2, e.r)] * (1 + (C.S.hazd || 0) / 100), 'phys', false, null, true); C.whole = 0; } if (e.hp > 0) C.emit({ t: 'move', id: e.id, y: e.y, c: e.c, push: 1 }); /* what is left climbs out where he stood */ CREWB.fire(C, 'bump', { e }); CREWB.fire(C, 'ground', { k: 'drown' }); return true; }
    return false;
  };
  X.died = (C, y, c) => { if (!C.ter) return; y = Math.round(y); c = Math.round(c); if (is(C, y, c, 'spore')) X.burst(C, y, c); };
  X.boomed = (C, b) => { if (!C.ter || b.ty !== 'fire') return; each((y, c) => { if (is(C, y, c, 'oil') && Math.hypot(y - b.y, c - b.c) <= b.r) X.light(C, y, c); }); };
  // the end of the turn: fire burns down, ice melts, vents count
  const ring = (y, c) => { const o = [[y, c]]; for (let d = 0; d < 8; d += 2) if (on(y + DIR[d][0], c + DIR[d][1])) o.push([y + DIR[d][0], c + DIR[d][1]]); return o; };
  X.endTurn = C => {
    if (!C.ter || C.over || !C.ents.size) return; const F = [], V = []; let ch = 0; each((y, c) => { const t = C.ter[y][c]; if (!t) return; if (t.k === 'fire' && !t.my) F.push([y, c]); if (t.k === 'vent' && t.n <= 1) V.push([y, c]); });
    if (F.length) burnAt(C, F, husk(C) * G.burn, 'fire', 1); for (const v of V) { if (C.over) return; const L = ring(...v); C.emit({ t: 'haz', k: 'vent', y: v[0], c: v[1], L }); C.beat(160); burnAt(C, L, husk(C) * G.vent, 'fire', 1.4); for (const [a, b] of L) X.light(C, a, b); CREWB.fire(C, 'ground', { k: 'vent' }); }
    each((y, c) => { const t = C.ter[y][c]; if (!t) return; if (t.k === 'vent') { t.n = t.n <= 1 ? G.every : t.n - 1; ch = 1; } else if (t.k === 'fire' && t.n < 90 && --t.n <= 0) { C.ter[y][c] = null; ch = 1; } else if (t.k === 'ice' && t.n && --t.n <= 0) { set(C, y, c, 'pool'); ch = 1; } }); if (ch) tell(C); C.explosions();
  };
  // what standing here at the end of the turn costs you, for the red squares and the warning
  X.danger = (C, y, c) => { if (!C.ter || !C.ents.size && !C.W) return 0; let d = 0, w = C.W ? WORLD.wetSoon(C, y) : 0; if (!C.ents.size) return w; if (is(C, y, c, 'fire')) d += 1; for (const [a, b] of ring(y, c)) if (is(C, a, b, 'vent') && at(C, a, b).n <= 1) d += 1.4; return w + d * usualLife(C) * G.you * (C.S.haz == null ? 1 : Math.max(0, 1 - C.S.haz / 100)); };
  X.red = C => { const o = []; if (C.ter) each((y, c) => { if (is(C, y, c, 'fire') || ring(y, c).some(([a, b]) => is(C, a, b, 'vent') && at(C, a, b).n <= 1)) o.push([y, c]); }); return o; };
  X.sticky = (C, y, c) => { const k = at(C, y, c)?.k; return k === 'oil'; };
  X.NAME = { rock: ['Rock', 'Nobody walks through it and straight shots stop at it. Push something into it to hurt it.'], deep: ['Deep water', 'Nobody walks here. Push an ordinary monster in and it loses 60% of its life, a fine one 45%, a rare one 25%. Fine and rare ones only once.'], oil: ['Oil', 'You and they stop when you step in it. Fire sets the whole slick alight.'], fire: ['Burning oil', 'Hurts whoever stands in it at the end of the turn.'], pool: ['Shallow water', 'Lightning that hits something in it runs to everything in the same water. Cold turns it to ice.'], ice: ['Ice', 'Whatever is pushed on it slides until something stops it.'], vent: ['Vent', 'Erupts when its count runs out, on its own square and the four beside it.'], spore: ['Spore cap', 'Bursts when something dies on it or is pushed on to it, and poisons every square round it.'] };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { GROUND };
