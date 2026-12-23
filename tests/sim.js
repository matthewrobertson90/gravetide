// Bots that play whole careers. mode 'opt': greedy builder, clean play. mode 'human': half-random supports and tree, sloppy cards.
// node tests/sim.js [seed]            one career per class, both bots
// node tests/sim.js [seed] <class>    one career, map by map (add "human" for the sloppy bot)
const E = require('../engine.js'); const D = require('../data.js');
const seedRng = q => E.setRng(() => { q = (q + 0x6D2B79F5) | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; });
let hs = 1; const hr = () => { hs = (hs * 16807) % 2147483647; return hs / 2147483647; }, any = a => a[Math.floor(hr() * a.length)];
const score = h => { const p = E.power(h); return Math.log(p.dmg) + Math.log(p.tough) * .8; };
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
function tree(h, lock) { while (E.treePoints(h) > 0) { let b = null, bv = -1e9; const base = score(h), ban = i => D.TREE[i].t === 'key' && lock?.noKey; for (const n of D.TREE) if (E.canAlloc(h, n.id) && !ban(n.id)) { h.tree.push(n.id); let v = score(h) - base; for (const a of n.adj) if (E.canAlloc(h, a) && !ban(a)) { h.tree.push(a); v = Math.max(v, (score(h) - base) / 2); h.tree.pop(); } h.tree.pop(); if (v > bv) { bv = v; b = n.id; } } if (b == null) break; h.tree.push(b); } }
function treeHuman(h) { while (E.treePoints(h) > 0) { const c = D.TREE.filter(n => E.canAlloc(h, n.id)); if (!c.length) break; let b = any(c); if (hr() < .5) { let bv = -1e9; for (const n of c) { h.tree.push(n.id); const v = score(h); h.tree.pop(); if (v > bv) { bv = v; b = n; } } } h.tree.push(b.id); } }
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
module.exports = { run, seedRng, playMap, score, tree, gems, asc, tryEquip };
if (require.main === module) { const s = +process.argv[2] || 1; seedRng(s * 999); if (process.argv[3]) run(process.argv[3], 1, 90, process.argv[4] || 'opt', { seed: s }); else for (const m of ['opt', 'human']) for (const c in D.CLASSES) { const r = run(c, 0, 90, m, { seed: s }); delete r.h; delete r.rec; console.log(m, JSON.stringify(r)); } }
