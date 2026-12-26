// Bots that play whole careers. mode 'opt': greedy builder, clean play. mode 'human': half-random supports and tree, sloppy cards.
// node tests/sim.js [seed]            one career per class, both bots
// node tests/sim.js [seed] <class>    one career, map by map (add "human" for the sloppy bot)
const E = require('../engine.js'); const D = { ...require('../data.js'), ...require('../tree_data.js') };
const seedRng = q => E.setRng(() => { q = (q + 0x6D2B79F5) | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; });
let hs = 1; const hr = () => { hs = (hs * 16807) % 2147483647; return hs / 2147483647; }, any = a => a[Math.floor(hr() * a.length)];
const score = h => { const p = E.power(h); return Math.log(p.raw) + Math.log(p.tough) * .8; };
function tryEquip(h, H) {
  const slots = Object.keys(D.SLOTS); for (const it of h.bag.splice(0)) { if (H && hr() < .15) continue; const k = E.kindOf(it); let best = score(h) + (H ? .01 : 0), bs = null; for (const sl of slots) if ((D.KIND[sl] || sl) === k) { if (sl[0] === 'j' && +sl[1] > E.socketCount(h)) continue; const o = h.gear[sl]; h.gear[sl] = it; const v = score(h); if (o) h.gear[sl] = o; else delete h.gear[sl]; if (v > best) { best = v; bs = sl; } } if (bs) h.gear[bs] = it; }
}
const ownSup = (h, id) => Object.keys(h.gems).filter(g => D.SUPPORTS[g] && E.supFits(g, D.SKILLS[id]));
function gems(h, lock) {
  for (const slot of ['main', 'second']) { const sk = h.skills[slot], n = E.supSlots(h, slot), av = ownSup(h, sk.id).filter(g => g !== lock?.ban); for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { let b = sk.s[i], bv = -1e9; for (const g of av) { if (sk.s.includes(g) && sk.s[i] !== g) continue; if (slot === 'second' && h.skills.main.s.includes(g)) continue; const o = sk.s[i]; sk.s[i] = g; const v = score(h); sk.s[i] = o; if (v > bv) { bv = v; b = g; } } sk.s[i] = b; } }
  let b = null, bv = -1e9; for (const a of [null, ...Object.keys(h.gems).filter(g => D.AURAS[g])]) { h.skills.aura = a; const v = score(h) - (a ? .12 : 0); if (v > bv) { bv = v; b = a; } } h.skills.aura = b;
}
function gemsHuman(h) {
  for (const slot of ['main', 'second']) { const sk = h.skills[slot], n = E.supSlots(h, slot); for (let i = 0; i < n; i++) { if (sk.s[i] && E.supFits(sk.s[i], D.SKILLS[sk.id]) && hr() > .12) continue; const used = [...h.skills.main.s, ...h.skills.second.s], av = ownSup(h, sk.id).filter(g => !used.includes(g)); if (!av.length) continue; let g = any(av); if (hr() < .5) { let bv = -1e9; const o = sk.s[i]; for (const q of [g, any(av), any(av)]) { sk.s[i] = q; const v = score(h); if (v > bv) { bv = v; g = q; } } sk.s[i] = o; } sk.s[i] = g; } }
  if (!h.skills.aura || hr() < .1) h.skills.aura = any([D.CLASSES[h.cls].aura, ...Object.keys(h.gems).filter(g => D.AURAS[g])]);
}
// Spends every point. Looks at each notable, keystone, socket and unfinished cluster within reach and takes the path worth most for each point.
// lock: { noKey, ban(node), noise 0-1 (a person's judgement), moor: false to leave moorings empty, bias(node) added worth }
function tree(h, lock = {}) {
  lock = lock || {}; const T = D.TREE, CL = D.TREE_CL, wob = new Map(), nz = i => { if (!lock.noise) return 1; if (!wob.has(i)) wob.set(i, 1 + (hr() * 2 - 1) * lock.noise); return wob.get(i); }, no = n => n.t === 'key' && lock.noKey || lock.ban && lock.ban(n);
  const tie = () => { if (lock.moor === false) return; for (const c of D.TR.open(h)) { let b = -1, bv = -1e9; const used = D.TR.taken(h, c.id); D.MOOR[c.moor].o.forEach((o, i) => { if (used.includes(i)) return; h.moor[c.id] = i; const v = score(h); if (v > bv) { bv = v; b = i; } }); delete h.moor[c.id]; if (b >= 0) D.TR.tie(h, c.id, b); } };
  tie(); while (E.treePoints(h) > 0) {
    const P = E.treePoints(h), own = new Set(h.tree), base = score(h), memo = new Map(), val = n => { const k = JSON.stringify(n.m) + (n.t === 'socket' ? 's' + (E.socketCount(h) < 4) : ''); let v = memo.get(k); if (v == null) { h.tree.push(n.id); v = score(h) - base; h.tree.pop(); if (n.t === 'socket' && E.socketCount(h) < 4) v += lock.jewel ?? .12; memo.set(k, v); } return v * nz(n.id) + (lock.bias ? lock.bias(n) : 0); };
    const d = new Map(), from = new Map(), sum = new Map(); let q = []; for (const i of own) { d.set(i, 0); sum.set(i, 0); q.push(i); } const reach = Math.min(P, 13), L = [];
    for (let k = 1; k <= reach; k++) { const nx = new Map(); for (const a of q) for (const b of T[a].adj) { if (d.has(b) || no(T[b])) continue; const s = sum.get(a) + val(T[b]); if (!nx.has(b) || s > nx.get(b)[0]) nx.set(b, [s, a]); } q = []; for (const [b, [s, a]] of nx) { d.set(b, k); sum.set(b, s); from.set(b, a); q.push(b); L.push(b); } }
    let best = null, bv = -1e9; const path = t => { const p = []; let c = t; while (!own.has(c)) { p.unshift(c); c = from.get(c); } return p; };
    for (const t of L) { const r = sum.get(t) / d.get(t); if (r > bv) { bv = r; best = path(t); } }
    for (const c of CL) { if (!c.moor || lock.moor === false) continue; const left = c.ids.filter(i => !own.has(i)); if (!left.length || !left.every(i => d.has(i))) continue; const e = left.reduce((a, i) => d.get(i) < d.get(a) ? i : a, left[0]), way = path(e).slice(0, -1), n = way.length + left.length; if (n > P) continue; const v = (way.reduce((a, i) => a + val(T[i]), 0) + left.reduce((a, i) => a + val(T[i]), 0) + .15) / n; if (v > bv) { bv = v; const o = way.slice(), S = new Set([...own, ...way]), R = new Set(left); while (R.size) { const i = [...R].find(i => T[i].adj.some(a => S.has(a))); if (i == null) break; S.add(i); R.delete(i); o.push(i); } best = o; } }
    if (!best || !best.length) break; h.tree.push(...best.slice(0, P)); tie();
  }
}
const treeHuman = h => tree(h, { noise: .8, moor: hr() < .5 ? false : undefined });
function asc(h, H) { if (!h.ascPts) return; if (!h.asc) { h.asc = { id: 0, nodes: [] }; if (H) h.asc.id = hr() < .5 ? 0 : 1; else { const V = [0, 1].map(id => { h.asc = { id, nodes: [0, 1, 2, 3] }; return score(h); }); h.asc = { id: V[1] > V[0] ? 1 : 0, nodes: [] }; } } while (h.asc.nodes.length < h.ascPts) { const left = [0, 1, 2, 3, 4].filter(i => !h.asc.nodes.includes(i)); let b = any(left), bv = -1e9; if (!H) for (const i of left) { h.asc.nodes.push(i); const v = score(h); h.asc.nodes.pop(); if (v > bv) { bv = v; b = i; } } h.asc.nodes.push(b); } }
function stepHuman(C) {
  if (C.over) return; if (C.offer) return C.takeBoon(Math.floor(hr() * 3)); if (C.life < C.D.life * .35 && C.flasks[0].c >= C.flasks[0].max / 2 && hr() < .8) return C.drink(0); if (C.mana < 1 && hr() < .3 && C.drink(1)) return;
  const x = hr(); if (x < .05) return C.endTurn(); if (x < .3) { const ok = C.hand.map((c, i) => i).filter(i => C.canPay(C.hand[i]) && C.costOf(C.hand[i]) <= C.mana); if (ok.length) { const i = any(ok), e = any([...C.ents.values()]); if (e && C.play(i, e.y, e.c)) return; } } C.autoStep();
}
// play one map; returns the combat
function playMap(h, id, danger, mods, H, cap = 4000) { const C = new E.Combat(h, E.mapInfo(h, id, danger, mods)); let g = 0, lo = 1; while (!C.over && g++ < cap) { H ? stepHuman(C) : C.autoStep(); C.ev = []; lo = Math.min(lo, (C.life + C.ward) / (C.D.life + C.D.ward)); } C.lo = lo; if (!C.over) { C.over = 'lost'; C.stall = 1; } return C; }
function run(cls, verbose, maxMaps = 90, mode = 'opt', o = {}) {
  const H = mode === 'human', h = E.newHero(cls); let tier = 1, fails = 0, log = [], tot = 0, fail0 = 0; const rec = []; if (o.setup) o.setup(h); if (H) hs = 1 + Math.abs((o.seed || 1) * 7919) % 2147483646;
  for (let i = 0; i < maxMaps; i++) {
    if (H) { treeHuman(h); gemsHuman(h); asc(h, 1); } else { tree(h, o.lock); gems(h, o.lock); asc(h); }
    let id; if (fails) { const t = Math.max(1, Math.min(16, tier - 1 - (fails > 2))); id = E.ATLAS.filter(n => n.tier === t)[i % 3].id; } else id = (E.ATLAS.filter(n => n.tier === tier && !h.done[n.id])[0] || { id: 'tide' }).id;
    const n = E.ATL[id], C = playMap(h, id, 0, E.rollMapMods(n.tier < 4 ? 0 : n.tier < 9 ? 1 : n.tier < 14 ? 2 : 3), H), p = E.power(h), r = E.settle(h, C); if (C.stall) log.push('STALL');
    tot += r.turns; if (r.won) { const c = H ? any(r.choice) : r.choice[0]; if (c) h.gems[c] = (h.gems[c] || 0) + 1; }
    rec.push({ t: n.tier, won: r.won, turns: r.turns, falls: 3 - C.portals, lo: C.portals < 3 ? 0 : C.lo, cards: C.deckN || 0, stall: !!C.stall, farm: !!fails, id }); log.push(`${n.tier}${r.won ? '+' : 'x'} L${h.lvl} t${r.turns} p${C.portals} w${C.wi + 1}/${C.waves.length} dmg${Math.round(p.dmg)} ehp${Math.round(p.tough)} loot${r.items.length}(u${r.items.filter(x => x.r > 2).length})`);
    tryEquip(h, H); if (r.won) { if (fails) fails--; else if (id === 'tide' || n.tier >= 17) { if (E.ATLAS.filter(x => x.tier === 17).every(x => h.done[x.id])) tier = 19; if (h.done.tide) { log.push('DONE'); break; } } else if (n.tier === tier) tier++; } else { fails += 1 + (fails < 2); fail0++; }
  }
  if (verbose) console.log(log.join('\n')); return { cls, maps: h.st.maps, lvl: h.lvl, tier, fail0, turns: Math.round(tot / Math.max(1, h.st.maps + fail0)), done: !!h.done.tide, best: h.st.best, h, rec };
}
// the board against the lists: you are -1, monsters their id, the raised dead and the crew their eid. Says what is wrong, or '' when all is well
function onGrid(C) {
  const G = C.grid, seen = new Set(), at = (id, y, c, w) => { if (!(G[y] && G[y][c] === id)) return `${w} should be on ${y},${c}, which holds ${G[y]?.[c]}`; const k = y * E.COLS + c; if (seen.has(k)) return `two on ${y},${c}`; seen.add(k); return ''; }; let bad = G.length === E.ROWS && G.every(r => r.length === E.COLS) ? at(-1, C.me.y, C.me.c, 'you') : 'the board has changed size';
  for (const e of C.ents.values()) for (let y = 0; y < e.h; y++) for (let c = 0; c < e.w; c++) bad = bad || at(e.id, e.y + y, e.c + c, e.ty); for (const m of [...C.minions.filter(m => !m.down), ...C.crew]) bad = bad || (m.eid < -9 ? '' : 'eid ' + m.eid) || at(m.eid, m.y, m.c, m.crew ? 'crew ' + m.id : 'one of the dead');
  if (!bad) G.forEach((r, y) => r.forEach((v, c) => { if (v && v !== E.ROCK && v !== E.DEEP && !seen.has(y * E.COLS + c)) bad = bad || `a ghost, ${v}, on ${y},${c}`; })); if (!bad && C.crew.length > 4) bad = 'crew of ' + C.crew.length; if (!bad && C.air.some(([y, c]) => !(y >= 0 && y < E.ROWS && c >= 0 && c < E.COLS))) bad = 'air off the board'; return bad;
}
// one random thing a player may do now, other than ending the turn: move, take it back, shove, strike, send and bid somebody, swap, play a card at a square it reaches, drink. False when what it drew was not allowed
function anyAct(C, any) {
  const S = [...Array(ROWS * COLS).keys()].map(i => [Math.floor(i / COLS), i % COLS]), E = [...C.ents.values()], k = any([0, 0, 1, 2, 2, 3, 4, 4, 5, 5, 6, 7, 7, 7, 7, 7, 8]); if (C.offerRoad) return C.takeRoad(any([0, 1])); if (C.over || C.offer || C.offerFog) return false;
  if (k === 0) { const L = [...C.steps().values()]; return !!L.length && C.canStep() && ((p) => C.step(p.y, p.c))(any(L)); } if (k === 1) return C.unstep(); if (k === 2 || k === 3) { const L = E.filter(e => k === 2 ? C.canShove(e) : C.canSwing(e)); return !!L.length && C[k === 2 ? 'shove' : 'swing'](any(L).id); }
  if (k === 4 || k === 5) { const U = C.units(); if (!U.length) return false; const u = any(U); if (k === 4) { const L = CREWB.range(C, u); return !!L.length && C.send(u.eid, ...any(L)); } const L = E.filter(e => CREWB.reaches(C, u, e)); return !!L.length && C.bid(u.eid, any(L).id); }
  if (k === 6) return !!C.hand.length && C.swap(Math.floor(any(S)[1] * C.hand.length / COLS)); if (k === 8) return C.drink(any([0, 1])); const H = C.hand.map((c, i) => i).filter(i => C.canPay(C.hand[i])); if (!H.length) return false; const i = any(H), I = C.K[C.hand[i].s], L = I.kind === 'crew' ? CREWB.places(C, I) : I.kind === 'rite' || I.minion ? S : S.filter(p => C.inReach(I, ...p) && C.targets(I, ...p).length); return !!L.length && C.play(i, ...any(L));
}
// bare, dry, level ground for a check of one rule: nobody on it, no rock, no tide, nothing further up but one pack too far off to hear anything. You stand on y, c, in a fight
function bare(C, y = 5, c = 2) {
  for (const e of [...C.ents.values()]) C.ents.delete(e.id); C.boss = null; C.queue = []; C.air = []; C.minions = []; C.crew = []; C.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0)); C.ter = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  Object.assign(C.W, { h: ROWS, oy: 0, ox: 0, g: Array.from({ length: ROWS }, () => Array(COLS).fill(null)), packs: [{ i: 0, w: { k: 'pack', n: 1 }, st: 'sleep', opt: 0, mem: [], y: -99, c: 3 }], comers: [], things: [], boss: null, fight: 1, flood: 0, sea: -1e9 }); C.W.stir.clear(); C.me = { y, c }; C.grid[y][c] = -1; return C;
}
module.exports = { anyAct, onGrid, bare, run, seedRng, playMap, score, tree, gems, asc, tryEquip };
if (require.main === module) { const s = +process.argv[2] || 1; seedRng(s * 999); if (process.argv[3]) run(process.argv[3], 1, 90, process.argv[4] || 'opt', { seed: s }); else for (const m of ['opt', 'human']) for (const c in D.CLASSES) { const r = run(c, 0, 90, m, { seed: s }); delete r.h; delete r.rec; console.log(m, JSON.stringify(r)); } }
