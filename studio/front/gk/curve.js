// The first twelve maps, played in order the way a new salvor meets them (what opens when: ../GUIDE.md).
//   node curve.js run <players> <runs a class> <first seed> <out.json> [classes]     plays, and adds to out.json (run it in pieces)
//   node curve.js show <out.json> [more.json ...]                                    tables: averages by player, then each class
// players, joined by commas:
//   careless  random cards at anything, never keeps breath, drinks late or not at all, wears the first two upgrades it sees, any gem in the first socket, any blessing
//   sensible  the best card for its breath, keeps 2 breath when something is winding up or a blow would take a third of it, wears every green arrow, fits gems by the numbers, no vow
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
function spend(h, goal) { h.goal = goal; let g = 0; while (treePoints(h) > 0 && g++ < 30) { const s = suggestFor(h, power(h), new Set(h.tree)); if (!s) break; for (const i of s.p) if (canAlloc(h, i)) h.tree.push(i); } }

// ---------- what guide.js does round a map when there is a page. Keep in step with launch, settle and curate there ----------
function launch(h, c) { const g = h.gd, keep = g.s < 3 && !c.free, M = EG.launch(h, { chart: c, lures: [] }); if (!M) throw Error(EG.why); if (g.s < 5 && M.eg?.mech) for (const k in M.eg.mech) M.eg.mech[k] = { ...M.eg.mech[k], sure: 0, rest: 0 }; if (keep && (g.s > 1 ? c.t < 4 : !c.r && c.t < 3)) M.gd = g.s + 1; if (g.s === 0) g.hit = GD.plain(h); return M; }
function finish(h, C, c) { const g = h.gd, n = g.s, r = settle(h, C); if (n < 3 && !r.won && !c.free) h.charts.unshift(c); if (n < 5) for (const x of r.charts || []) if (ATL[x.cid]) { Object.assign(x, { r: 0, m: [], ...(GD.band ? {} : { t: Math.max(n < 2 ? Math.min(2, x.t) : x.t, 1) }) }); delete x.mt; delete x.salt; } if (GD.band && n < 10) GD.band(h, r.won ? n + 1 : Math.max(1, n), r.charts); h.failed = r.won ? null : C.map.id; if (r.won) { g.s = n + 1; if (n === 0) r.choice = null; if (n === 1) r.choice = curate(h) || r.choice; } return r; }
function curate(x) { const s = x.skills.main, n = supSlots(x, 'main'), p0 = power(x).dmg, L = []; for (const k in SUPPORTS) { if (x.gems[k] || !supFits(k, SKILLS[s.id])) continue; let b = -9; for (let i = 0; i < n; i++) { const was = s.s[i]; s.s[i] = k; b = Math.max(b, (power(x).dmg / p0 - 1) * 100); s.s[i] = was; } if (b > 5) L.push([k, b]); } L.sort((a, b) => Math.abs(a[1] - 16) - Math.abs(b[1] - 16)); return L.length > 2 ? shuffle(L.slice(0, 3)).map(z => z[0]) : null; }
// the chart the harbour lays on the table (harbour.js suggest), or a place already open if the case is empty
function chart(h) { const L = h.charts, m = EG.topTier(h); if (!L.length) { const p = ATLAS.filter(n => !n.g && isOpen(h, n.id) && n.tier <= m).sort((a, b) => b.tier - a.tier)[0]; return EG.freeRun(h, p.id); } const sc = c => (ATL[c.cid] && !h.done[c.cid] && isOpen(h, c.cid) ? 40 : 0) + (c.t <= m + 1 ? c.t * 3 : m * 3 - (c.t - m) * 9) + c.r * 1.5 - (h.failed === c.cid ? 30 : 0); return L.slice().sort((a, b) => sc(b) - sc(a))[0]; }

// ---------- between maps ----------
const upOf = (h, it) => { const c = IT.compare(h, it); return c && c.v > .01 ? c : null; }, put = (h, it, sl) => { const o = h.gear[sl]; h.gear[sl] = it; h.bag = h.bag.filter(x => x !== it); if (o) h.bag.push(o); };
function wearAll(h) { for (let g = 0; g < 30; g++) { let b = null; for (const it of h.bag) { const c = upOf(h, it); if (c && (!b || c.v > b.c.v)) b = { c, it }; } if (!b) return; put(h, b.it, b.c.slot); } }
function wearSome(h, n) { for (const it of h.bag.slice()) { if (!n) return; const c = upOf(h, it); if (c) { put(h, it, c.slot); n--; } } }
const fitsOf = (h, sl) => Object.keys(h.gems).filter(g => SUPPORTS[g] && supFits(g, SKILLS[h.skills[sl].id])), score = h => { const p = power(h); return Math.log(p.dmg) + .8 * Math.log(p.tough); };
function fitGems(h) { for (let r = 0; r < 2; r++) for (const sl of ['main', 'second']) { const s = h.skills[sl], o = h.skills[sl === 'main' ? 'second' : 'main']; for (let i = 0; i < supSlots(h, sl); i++) { let b = s.s[i], bv = b && supFits(b, SKILLS[s.id]) ? score(h) : -9; for (const g of fitsOf(h, sl)) { if (s.s.includes(g) || o.s.includes(g)) continue; const was = s.s[i]; s.s[i] = g; const v = score(h); s.s[i] = was; if (v > bv + .01) { bv = v; b = g; } } s.s[i] = b; } } }
function care(h, who, r) {
  const s = h.gd.s, bad = who === 'careless'; if (r) { const it = h.bag.find(x => x.gd); if (it) put(h, it, 'weapon'); }
  if (s >= 1) bad ? wearSome(h, 2) : wearAll(h);
  if (r?.choice?.length) { const L = r.choice.filter(g => SUPPORTS[g] && supFits(g, SKILLS[h.skills.main.id])); let g = bad ? pick(r.choice) : null; if (!bad) { let bv = -9; for (const k of r.choice) { let v = -1; if (L.includes(k)) { const m = h.skills.main; for (let i = 0; i < supSlots(h, 'main'); i++) { const was = m.s[i]; m.s[i] = k; v = Math.max(v, score(h)); m.s[i] = was; } } if (v > bv) { bv = v; g = k; } } } h.gems[g] = (h.gems[g] || 0) + 1; if (bad && s >= 2 && L.includes(g) && !h.skills.main.s.includes(g)) { const m = h.skills.main, n = supSlots(h, 'main'); let i = 0; while (i < n && m.s[i]) i++; if (i < n) m.s[i] = g; else if (s === 2) m.s[n - 1] = g; } }
  if (s >= 3) spend(h, bad ? 'hit' : 'both'); if (s >= 2 && !bad) who === 'good' ? S.gems(h) : fitGems(h); if (s >= 7 && h.ascPts) S.asc(h, bad);
}

// ---------- three players ----------
const half = (C, i) => C.flasks[i].c >= C.flasks[i].max / 2, soon = C => [...C.ents.values()].filter(e => e.wind || e.aim || e.ready), poolOf = C => C.life + C.ward + C.barrier;
function careless(C) { if (C.offerFog) return C.takeFog(rng() < .5); if (C.offer) return C.takeBoon(Math.floor(rng() * C.offer.length)); if (C.life < C.D.life * .35 && half(C, 0) && rng() < .3) return C.drink(0); const L = C.hand.map((c, i) => i).filter(i => C.canPay(C.hand[i]) && C.costOf(C.hand[i]) <= C.mana && (C.ents.size || C.K[C.hand[i].s].kind === 'rite' || C.K[C.hand[i].s].minion)); if (!L.length) return C.endTurn(); const i = pick(L), I = C.K[C.hand[i].s]; let p = { y: 0, c: 0 }; if (I.kind !== 'rite' && !I.minion) p = rng() < .5 && C.best(I) || pick([...C.ents.values()]); const n = C.hand.length; if (!C.play(i, Math.floor(p.y), p.c) && C.hand.length === n) C.endTurn(); }
function sensible(C) {
  if (C.offerFog || C.offer) return V.think(C); const T = IT.threat(C), pool = poolOf(C); if (half(C, 0) && (C.life < C.D.life * .45 || T.dmg > pool && C.life < C.D.life * .8)) return C.drink(0);
  const W = soon(C), keep = T.dmg > pool * .33 || W.length && T.dmg > pool * .15 ? 2 : 0; let b = null;
  C.hand.forEach((card, i) => { if (!C.canPay(card)) return; const I = IT.card(C, card), c = C.costOf(card); if (c > C.mana) return; C.look = card; let v = 0, p = { y: 0, c: 0 }, stops = 0;
    if (I.kind === 'rite') { const n = C.ents.size, more = C.mana - c - keep > 0; v = { warhorn: more ? 1.5 : 0, hex: more && n > 2 && ![...C.ents.values()].some(e => e.hexT) ? 2 : 0, slipstream: C.hand.length < 8 ? 3 : 0, bastion: T.dmg > pool * .3 ? 4 : .1, bloodletting: C.life > C.D.life * .7 ? 2 : 0, detonate: .8, undertow: .7 }[I.id] * 1e9; stops = I.id === 'bastion' && keep; }
    else if (I.minion) v = C.minions.length < C.D.cap ? 1.8e9 : C.ents.size ? I.total * I.sk.mhits * C.minions.length * .75 / Math.max(.5, c) : 0;
    else { const q = C.best(I); if (q) { p = q; v = q.v / Math.max(.5, c); if (keep && W.length) { const P = C.preview(I, q.y, q.c); stops = W.some(e => (P.get(e.id) || 0) >= e.hp); } } }
    if (c > 0 && C.mana - c < keep && !stops) return; if (stops) v *= 3; if (v > 0 && (!b || v > b.v)) b = { v, i, y: p.y, c: p.c }; }); C.look = null;
  if (b) { const n = C.hand.length; if (C.play(b.i, b.y, b.c) || C.hand.length !== n) return; } if (C.mana < 1 && half(C, 1) && C.ents.size > 3) return C.drink(1); C.endTurn();
}
const HANDS = { careless, sensible, good: PL }, P = Combat.prototype, end0 = P.endTurn; let scare = 0; P.endTurn = function () { if (!this.sim && this.ents.size) { const m = this.mana, d = this.disc; this.mana = 0; let t = 0; try { t = IT.threat(this).dmg; } finally { this.mana = m; } if (t * .65 > (this.D.life + this.D.ward) * .25) scare = 1; } return end0.call(this); }; // bracing mattered: two breath would have saved a quarter of all you have

function career(cls, who, seed) {
  S.seedRng(seed * 7919 + Object.keys(CLASSES).indexOf(cls) * 101 + 7); const h = newHero(cls), rows = []; h.gd = { v: 2, s: 0, d: {}, r: {} };
  for (let m = 1; m <= MAPS; m++) for (let tr = 0; tr < 4; tr++) {
    care(h, who, null); const c = chart(h); if (h.gd.s >= 6 && !c.free && c.r < 2 && h.cur.kindle > 0 && !(process.env.NOKINDLE && h.gd.kd)) { EG.craftChart(h, c, 'kindle'); if (!h.gd.kd) { h.gd.kd = 1; GD.mild(h, c); } }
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
