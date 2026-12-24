// The first twelve maps, played in order the way a new salvor meets them (what opens when: ../GUIDE.md).
//   node curve.js run <players> <runs a class> <first seed> <out.json> [classes]     plays, and adds to out.json (run it in pieces)
//   node curve.js show <out.json> [more.json ...]                                    tables: averages by player, then each class
// players, joined by commas:
//   careless  random cards at anything, never keeps breath, drinks late or not at all, wears the first two upgrades it sees, any gem in the first socket, any blessing
//   sensible  thinks two turns in three and is careless the rest
//   good      tests/careful.js: plays the turn out in its head. Best gems and a vow as well
// All of them take the chart the harbour lays out, take Dot's suggested path on the tree from map 3, and burn a Kindling Ember on every chart once Embers open.
// A map is counted by its first try. A lost map is tried again (another chart, as in the game) up to three times before the player moves on.
// GUIDE=/path/guide.js tries another guide; MUT='js' runs a line of code first, to try a number without saving it. NOKINDLE=1: only the first ember is burned.
const path = require('path'), fs = require('fs'), G = path.resolve(process.env.G || path.join(__dirname, '../../..')) + '/';
const MAPS = 12, OUT = {}, [, , cmd, ...arg] = process.argv, avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
if (cmd === 'show') { show(arg.flatMap(f => JSON.parse(fs.readFileSync(f)))); process.exit(); }
require(G + 'endgame.js'); const E = require(G + 'engine.js'), S = require(G + 'tests/sim.js'), V = require(G + 'tests/value.js'), PL = require(G + 'tests/careful.js')(E, V);
(0, eval)(fs.readFileSync(process.env.GUIDE || G + 'guide.js', 'utf8').replace("'use strict';", '').replace(/^const GD =/m, 'globalThis.GD =')); if (process.env.MUT) (0, eval)(process.env.MUT);

// ---------- the tree's own Suggest, cut out of tree.js so that it is always today's ----------
const TS = fs.readFileSync(G + 'tree.js', 'utf8'), cutA = TS.indexOf('  let vals = null; const worthOf'), cutB = TS.indexOf('  // ================= the still picture'); if (cutA < 0 || cutB < 0) throw Error('tree.js has moved: find worthOf and suggest again');
const suggestFor = new Function('h', 'P0', 'own', `const on = i => own.has(i), withPath = () => 0; ${TS.slice(cutA, cutB)}; return suggest();`);
function spend(h, goal) { if (h.goal !== 'key' || h.tree.includes(h.goalKey)) h.goal = goal; let g = 0; while (treePoints(h) > 0 && g++ < 30) { const s = suggestFor(h, power(h), new Set(h.tree)); if (!s) break; if (s.keys?.length && !h.tree.some(i => TREE[i].t === 'key')) { h.goalWas = goal; h.goal = 'key'; h.goalKey = s.keys.slice().sort((a, b) => b.v - a.v)[0].id; continue; } for (const i of s.p) if (canAlloc(h, i)) h.tree.push(i); } }

// ---------- what guide.js does round a map when there is a page. Keep in step with launch, settle and curate there ----------
function launch(h, c) { const g = h.gd, keep = g.s < 3 && !c.free, M = EG.launch(h, { chart: c, lures: [] }); if (!M) throw Error(EG.why); if (g.s < 5 && M.eg?.mech) for (const k in M.eg.mech) M.eg.mech[k] = { ...M.eg.mech[k], sure: 0, rest: 0 }; if (keep && (g.s > 1 ? c.t < 4 : !c.r && c.t < 3)) M.gd = g.s + 1; if (g.s === 0) g.hit = GD.plain(h); return M; }
function finish(h, C, c) { const g = h.gd, n = g.s, r = (n < 3 && GD.grow(h, C, n + 1), settle(h, C)); if (r.won && n < 2) h.chest = null; if (n < 3 && !r.won && !c.free) h.charts.unshift(c); if (n < 5) for (const x of r.charts || []) if (ATL[x.cid]) { Object.assign(x, { r: 0, m: [], ...(GD.band ? {} : { t: Math.max(n < 2 ? Math.min(2, x.t) : x.t, 1) }) }); delete x.mt; delete x.salt; } if (GD.band && n < 10) GD.band(h, r.won ? n + 1 : Math.max(1, n), r.charts); h.failed = r.won ? null : C.map.id; if (r.won) { g.s = n + 1; if (n === 0) r.choice = null; if (n === 1) r.choice = curate(h) || r.choice; } return r; }
function curate(x) { const s = x.skills.main, n = supSlots(x, 'main'), p0 = power(x).dmg, L = []; for (const k in SUPPORTS) { if (x.gems[k] || !supFits(k, SKILLS[s.id])) continue; let b = -9; for (let i = 0; i < n; i++) { const was = s.s[i]; s.s[i] = k; b = Math.max(b, (power(x).dmg / p0 - 1) * 100); s.s[i] = was; } if (b > 5) L.push([k, b]); } L.sort((a, b) => Math.abs(a[1] - 16) - Math.abs(b[1] - 16)); return L.length > 2 ? shuffle(L.slice(0, 3)).map(z => z[0]) : null; }
// the chart the harbour lays on the table (harbour.js suggest), or a place already open if the case is empty
function chart(h) { const L = h.charts, m = EG.topTier(h); if (!L.length) { const p = ATLAS.filter(n => !n.g && isOpen(h, n.id) && n.tier <= m).sort((a, b) => b.tier - a.tier)[0]; return EG.freeRun(h, p.id); } const sc = c => (ATL[c.cid] && !h.done[c.cid] && isOpen(h, c.cid) ? 40 : 0) + (c.t <= m + 1 ? c.t * 3 : m * 3 - (c.t - m) * 9) + c.r * 1.5 - (h.failed === c.cid ? 30 : 0); return L.slice().sort((a, b) => sc(b) - sc(a))[0]; }

// ---------- between maps ----------
const upOf = (h, it) => { const c = IT.compare(h, it); return c && c.v > .01 ? c : null; }, put = (h, it, sl) => { const o = h.gear[sl]; h.gear[sl] = it; h.bag = h.bag.filter(x => x !== it); if (o) h.bag.push(o); };
function wearAll(h) { for (let g = 0; g < 30; g++) { let b = null; for (const it of h.bag) { const c = upOf(h, it); if (c && (!b || c.v > b.c.v)) b = { c, it }; } if (!b) return; put(h, b.it, b.c.slot); } }
function wearSome(h, n) { for (const it of h.bag.slice()) { if (!n) return; const c = upOf(h, it); if (c) { put(h, it, c.slot); n--; } } }
const fitsOf = (h, sl) => Object.keys(h.gems).filter(g => SUPPORTS[g] && supFits(g, SKILLS[h.skills[sl].id])), score = h => { const p = power(h); return Math.log(p.dmg) + .8 * Math.log(p.tough); };
function fitGems(h) { for (let r = 0; r < 2; r++) for (const sl of ['main', 'second']) { const s = h.skills[sl], o = h.skills[sl === 'main' ? 'second' : 'main']; for (let i = 0; i < supSlots(h, sl); i++) { let b = s.s[i], bv = b && supFits(b, SKILLS[s.id]) ? score(h) : -9; for (const g of fitsOf(h, sl)) { if (s.s.includes(g) || o.s.includes(g)) continue; const was = s.s[i]; s.s[i] = g; const v = score(h); s.s[i] = was; if (v > bv + .01) { bv = v; b = g; } } s.s[i] = b; } } }
function care(h, who, r) { while (h.chest) IT.takeChest(h, IT.bestOf(h, h.chest.items)); if (h.named) IT.takeNamed(h, Math.max(0, IT.bestOf(h, h.named)));
  const s = h.gd.s, bad = who === 'careless'; if (s > 1) fitTeam(h); if (r) { const it = h.bag.find(x => x.gd); if (it) put(h, it, 'weapon'); }
  if (s >= 1) bad ? wearSome(h, 2) : wearAll(h);
  if (r?.choice?.length) { const L = r.choice.filter(g => SUPPORTS[g] && supFits(g, SKILLS[h.skills.main.id])); let g = bad ? pick(r.choice) : null; if (!bad) { let bv = -9; for (const k of r.choice) { let v = -1; if (L.includes(k)) { const m = h.skills.main; for (let i = 0; i < supSlots(h, 'main'); i++) { const was = m.s[i]; m.s[i] = k; v = Math.max(v, score(h)); m.s[i] = was; } } if (v > bv) { bv = v; g = k; } } } h.gems[g] = (h.gems[g] || 0) + 1; if (bad && s >= 2 && L.includes(g) && !h.skills.main.s.includes(g)) { const m = h.skills.main, n = supSlots(h, 'main'); let i = 0; while (i < n && m.s[i]) i++; if (i < n) m.s[i] = g; else if (s === 2) m.s[n - 1] = g; } }
  if (s >= 3) spend(h, bad ? 'hit' : 'both'); if (s >= 2 && !bad) who === 'good' ? S.gems(h) : fitGems(h); if (s >= 7 && h.ascPts) S.asc(h, bad);
}

// ---------- three players ----------
const half = (C, i) => C.flasks[i].c >= C.flasks[i].max / 2, soon = C => [...C.ents.values()].filter(e => e.wind || e.aim || e.ready), poolOf = C => C.life + C.ward + C.barrier;
// careless plays whatever reaches and never looks at the red squares. sensible looks at the board two turns in three and plays it well then, and is careless the rest
const careless = V.spam; function sensible(C) { if (C.lapseT !== C.turn) { C.lapseT = C.turn; C.lapse = rng() < .34; } return (C.lapse ? V.spam : V.think)(C); }
function fitTeam(h) { for (const [k, T, n] of [['crew', CREW, E.crewSlots(h)], ['kn', KNACKS, E.knackSlots(h)]]) for (let i = 0; i < n; i++) if (!h.skills[k][i]) { const g = Object.keys(h.gems).find(x => T[x] && !h.skills[k].includes(x)); if (g) h.skills[k][i] = g; } }
const HANDS = { careless, sensible, good: PL }, P = Combat.prototype, end0 = P.endTurn; let scare = 0; P.endTurn = function () { if (!this.sim && this.ents.size) { const m = this.mana, d = this.disc; this.mana = 0; let t = 0; try { t = IT.threat(this).dmg; } finally { this.mana = m; } if (t * .65 > (this.D.life + this.D.ward) * .25) scare = 1; } return end0.call(this); }; // bracing mattered: two breath would have saved a quarter of all you have

function career(cls, who, seed) {
  S.seedRng(seed * 7919 + Object.keys(CLASSES).indexOf(cls) * 101 + 7); const h = newHero(cls), rows = []; h.gd = { v: 2, s: 0, d: {}, r: {} };
  for (let m = 1; m <= MAPS; m++) for (let tr = 0; tr < 4; tr++) {
    care(h, who, null); const c = chart(h); if (h.gd.s >= 6 && !c.free && c.r < 2 && h.dust >= EG.rollCost(c) && !(process.env.NOKINDLE && h.gd.kd)) { EG.craftChart(h, c, 'roll'); if (!h.gd.kd) { h.gd.kd = 1; GD.mild(h, c); } }
    const lv = h.lvl, M = launch(h, c), p = power(h), pr = IT.practice(h), C = new Combat(h, M); scare = 0; let low = 1, g = 0, life = 0, nl = 0; const see = () => { for (const e of C.ev) if (e.t === 'ouch') low = Math.min(low, e.life / C.D.life); else if (e.t === 'spawn' && e.e.ty === 'husk' && !e.e.r) { life += e.e.max; nl++; } C.ev = []; }; see(); const w0 = C.portals;
    while (!C.over && g++ < 3000) { HANDS[who](C); see(); } if (!C.over) { C.over = 'lost'; C.stall = 1; }
    const won = C.over === 'won' ? 1 : 0, r = finish(h, C, c); if (!tr) rows.push([m, won, w0 - C.portals, C.turn, +low.toFixed(3), Math.round(p.dmg), Math.round(p.tough), lv, +((nl ? life / nl : monLife(M.tier)) / Math.max(1, pr[0].hit)).toFixed(2), scare, M.tier, c.free ? 1 : 0, c.m.length, EG.chartInfo ? 0 : 0, C.stall || 0]);
    if (h.gd.s < m && tr === 3) h.gd.s = m; care(h, who, r); h.bag = []; if (won) break;
  }
  return rows;
}
if (cmd === 'run') { const [pl, n, s0, out, cls] = arg, all = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : [], t0 = Date.now(); for (const who of pl.split(',')) for (const c of cls ? cls.split(',') : Object.keys(CLASSES)) { for (let i = 0; i < +n; i++) all.push({ who, c, s: +s0 + i, r: career(c, who, +s0 + i) }); fs.writeFileSync(out, JSON.stringify(all)); } console.log(((Date.now() - t0) / 1000).toFixed(0) + 's, ' + all.length + ' careers in ' + out); }

function show(A) {
  const pc = x => (x * 100).toFixed(0).padStart(4), H = 'map tier  won%  ropes turns  low%  <40%   damage  jump toughness level  hits brace%'; const K = [...new Set(A.map(a => a.c))];
  const line = L => { const col = i => avg(L.map(r => r[i])), g = i => Math.exp(avg(L.map(r => Math.log(Math.max(1, r[i]))))); return { won: col(1), ropes: col(2), turns: col(3), low: col(4), sc: avg(L.map(r => r[4] < .4 ? 1 : 0)), dmg: g(5), tough: g(6), lvl: col(7), hits: col(8), br: col(9), tier: col(10) }; };
  for (const who of [...new Set(A.map(a => a.who))]) { const B = A.filter(a => a.who === who); console.log(`\n${who}, ${B.length / K.length} runs a class\n${H}`); let was = 0; for (let m = 1; m <= MAPS; m++) { const x = line(B.flatMap(a => a.r.filter(r => r[0] === m))); console.log(`${String(m).padStart(3)} ${x.tier.toFixed(1).padStart(4)} ${pc(x.won)}   ${x.ropes.toFixed(2)} ${x.turns.toFixed(1).padStart(5)} ${pc(x.low)}  ${pc(x.sc)} ${x.dmg.toFixed(0).padStart(8)} ${was ? ('+' + ((x.dmg / was - 1) * 100).toFixed(0) + '%').padStart(5) : '    -'} ${x.tough.toFixed(0).padStart(8)} ${x.lvl.toFixed(1).padStart(6)} ${x.hits.toFixed(2).padStart(5)} ${pc(x.br)}`); was = x.dmg; }
    console.log('won% by class, maps 1 to 12, then the mean of 3 to 12'); for (const c of K) { const W = Array.from({ length: MAPS }, (_, i) => line(B.filter(a => a.c === c).flatMap(a => a.r.filter(r => r[0] === i + 1))).won); console.log('  ' + c.padEnd(8) + W.map(pc).join('') + '   ' + pc(avg(W.slice(2)))); } }
}
if (typeof module !== 'undefined') module.exports = { launch, finish, chart, spend, care, wearAll, fitGems, fitTeam, HANDS };
