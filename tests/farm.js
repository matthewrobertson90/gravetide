// Bots that farm one strategy each and report what it was worth. Every number comes from real maps fought by the autopilot with the real drop code.
// node tests/farm.js [maps per strategy and tier=200] [tiers=16] [only this strategy]     heroes are cached in /tmp/gt_heroes.json (delete to rebuild)
const EG = require('../endgame.js'), fs = require('fs'), { run, seedRng, tree, gems, asc, tryEquip } = require('./sim.js'), MIN = 3; // minutes a map
const HF = '/tmp/gt_heroes.json';
function heroes() {
  if (fs.existsSync(HF)) return JSON.parse(fs.readFileSync(HF)); const out = {}; let s = 0;
  for (const c of ['pyre', 'storm', 'reaver', 'binder']) for (; ;) { seedRng(++s * 31); const r = run(c, 0, 80); if (!r.done) continue; const h = r.h; h.lvl = Math.max(h.lvl, 78); for (let i = 0; i < 8; i++) { h.bag.push(...Array.from({ length: 6 }, () => makeItem(72, rng() < .06 ? 3 : 2))); tryEquip(h); } tree(h); gems(h); out[c] = h; break; }
  fs.writeFileSync(HF, JSON.stringify(out)); return out;
}
// take: marks to buy, in order, as far as the points go. at: letter or uniques to look for, for the location
const G = (g, ...r) => SOUNDINGS.filter(n => n.g === g && (!r.length || r.includes(n.type))).map(n => n.id), key = n => SOUNDINGS.find(x => x.n === n).id, all = g => G(g, 'notable', 'small');
const STRAT = {
  plain: { d: 'Plain charts, nothing set', take: [], lures: [], roll: 0, cid: 'm45' },
  rolled: { d: 'Rare charts, no plan', take: [], lures: [], roll: 1, cid: 'm45' },
  bare: { d: 'Bare Hook: rolled charts and nothing else', take: [key('Bare Hook'), ...all('dangers'), ...all('packs'), ...all('charts')], lures: [], roll: 1, q: 20, cid: 'm45' },
  rips: { d: 'Rips and Rip Keys', take: [...all('rift'), key('High Water'), ...all('packs'), ...all('dangers')], lures: ['rip2', 'chandler1', 'magpie1', 'post1'], roll: 1, cid: 'm45', keys: 1 },
  letters: { d: 'Letters for a named unique (Said Twice)', take: [...all('letters'), ...all('packs'), ...all('dangers'), ...all('fog')], lures: ['post2', 'fog1', 'bell1', 'magpie1'], roll: 1, cid: 'm38', want: 'l30' },
  bosses: { d: 'Bosses and their own uniques', take: [...all('captains'), ...all('dangers'), key('Bare Hook'), ...all('packs')].filter(k => k !== key('Bare Hook')), lures: ['crown2', 'magpie1', 'chandler1', 'post1'], roll: 1, cid: 'm45' },
  embers: { d: 'Sealed Holds and embers', take: [...all('vault'), ...all('embers'), ...all('packs'), ...all('dangers')], lures: ['hold2', 'chandler2', 'chart1', 'post1'], roll: 1, cid: 'm45' },
  fog: { d: 'Fog: letters and drowned things', take: [...all('fog'), key('Never Went Home'), ...all('packs'), ...all('dangers')], lures: ['fog2', 'post1', 'magpie1', 'chandler1'], roll: 1, cid: 'm45' },
  bells: { d: 'Drowned Bells', take: [...all('bell'), ...all('packs'), ...all('dangers')], lures: ['bell2', 'magpie1', 'post1', 'chandler1'], roll: 1, cid: 'm45' },
  rivals: { d: 'Rivals and what they wear', take: [...all('rival'), ...all('packs'), ...all('dangers')], lures: ['rival2', 'magpie2', 'post1', 'chandler1'], roll: 1, cid: 'm45' },
  kept: { d: 'Letters for a Kept', take: [...all('letters'), ...all('dangers'), ...all('packs')], lures: ['post3', 'fog1', 'bell1', 'magpie1'], roll: 1, cid: 'm46', want: 'l39' },
};
const PTS = { 6: 22, 11: 48, 16: 96 };
function outfit(h0, S, tier) {
  const h = JSON.parse(JSON.stringify(h0)); h.done = {}; for (const n of ATLAS) if (n.tier <= tier || tier >= 16) h.done[n.id] = 1; h.rough = {}; h.plans = [{ n: '', nodes: [] }, { n: '', nodes: [] }, { n: '', nodes: [] }]; h.plan = 0; const extra = PTS[tier] || 60, n0 = Object.keys(h.done).length; if (n0 > extra) h.done = Object.fromEntries(Object.keys(h.done).slice(-extra).map(k => [k, 1])); else for (const n of ATLAS.slice(0, 48)) if (EG.sEarned(h) < extra) h.rough[n.id] = 1;
  h.charts = []; h.lures = {}; h.letters = {}; h.glass = 0; h.held = []; h.late = {}; h.keys = { rip: 0, g0: 0, g1: 0, g2: 0, inv: 0 }; h.fav = []; h.st.maps = 50; h.ledger.n = { letter: 1, lure: 1 }; h.dust = 0; h.invd = 1; for (const k of S.take) EG.sTake(h, k); if (EG.sSum(h).nocap) throw Error('no'); return h;
}
const AVOID = CHARTMODS.filter(m => ['Short of Breath', 'Two Ropes', 'Numb Fingers', 'Well Rested', 'Thick Blood', 'Always Moving'].includes(m.n)).map(m => m.i);
function farm(name, tier, maps, H) {
  const S = STRAT[name], R0 = { n: 0, won: 0, haul: 0, cost: 0, turns: 0, sustain: 0, letters: 0, want: 0, lures: 0, uniq: 0, kept: 0, glass: 0, bell: 0, by: {}, falls: 0, embers: 0 }, sims = Object.values(H).map(h => outfit(h, S, tier)), cid = tier >= 16 ? S.cid : ATLAS.find(n => n.tier === Math.min(tier, 15) && !n.g).id;
  for (let i = 0; i < maps; i++) {
    const h = sims[i % sims.length]; h.bag = []; h.charts = []; for (const k in CUR) h.cur[k] = 99; for (const l of S.lures) h.lures[l] = 1; let c = { id: nextId(), cid, t: tier, r: 0, m: [], q: 0, cor: 0 }; h.charts.push(c); if (S.roll) { EG.rollSafe(h, c, AVOID); while (c.q < (S.q || 10)) EG.craftChart(h, c, 'tallow'); }
    const go = (c, lures) => { const before = { ...h.cur }, map = EG.launch(h, { chart: c, lures }); if (!map) throw Error(EG.why); const C = new Combat(h, map); let g = 0; while (!C.over && g++ < 3000) { C.autoStep(); C.ev = []; } if (!C.over) C.over = 'lost'; const r = settle(h, C); R0.n++; R0.won += r.won; R0.haul += r.haul.total; R0.cost += r.haul.cost; R0.turns += C.turn; if (c.cid === 'rip') { R0.chests = (R0.chests || 0) + C.chests; R0.ahaul = (R0.ahaul || 0) + r.haul.total - (r.kept.length * 5000); } else R0.kv = (R0.kv || 0) + r.kept.length * 5000; R0.falls += 3 - C.portals; R0.sustain += c.cid === 'rip' ? 0 : r.charts.filter(x => x.t >= Math.min(16, tier)).length; for (const k in r.letters) { R0.letters += r.letters[k]; if (k === S.want) R0.want += r.letters[k]; } for (const k in r.lures) R0.lures += r.lures[k]; for (const k in r.cur) R0.embers += r.cur[k]; R0.uniq += r.items.filter(x => x.r === 3).length; R0.kept += r.kept.length; R0.glass += r.glass; for (const l of r.haul.lines) R0.by[l.k] = (R0.by[l.k] || 0) + l.v;
      if (r.bell) { const d0 = r.bell.tolls, val = o => o.k === 'unique' ? 60 * (o.cor ? 1.3 : 1) : o.k === 'kept' ? 5000 : o.k === 'chart' ? o.n * (2 + tier) : EG.saltOf(o); let v = 0; for (; ;) { const L = r.bell.offers.map((o, i) => [val(o) / Math.max(1, o.price), i, o]).filter(x => !x[2].sold && x[2].price <= r.bell.tolls).sort((a, b) => b[0] - a[0]); if (!L.length) { if (r.bell.free > 0) { EG.bellReroll(h, r); continue; } break; } if (r.bell.free > 0 && L[0][0] < .4) { EG.bellReroll(h, r); continue; } const o = L[0][2], b = EG.bellBuy(h, r, L[0][1]); if (!b.ok) break; v += val(o); if (o.k === 'letter') { R0.letters++; if (o.id === S.want) R0.want++; } } R0.bell += v; R0.haul += v; R0.by.bell = (R0.by.bell || 0) + v; h.held = []; } };
    go(c, S.lures.slice(0, EG.slots(h))); if (S.keys) while (h.glass >= 60) { EG.makeRipKey(h); go(EG.keyCharts(h).find(k => k.cid === 'rip'), []); R0.n--; R0.arena = (R0.arena || 0) + 1; R0.n++; R0.haul -= 90; } // glass was counted when it dropped, and the key is spent
  }
  return R0;
}
module.exports = { chase, STRAT, farm, heroes, outfit, AVOID };
// hours to each chase item on the best course for it, worked out from the same numbers the slipway prints
function chase(H, N = 60) {
  const h0 = Object.values(H)[1], hrs = m => m * MIN / 60, lam = p => -Math.log(1 - Math.min(.9999, p / 100)), L = STRAT.kept, h = outfit(h0, { ...L, take: [...all('letters'), ...all('dangers'), ...all('packs')] }, 16); for (const k in CUR) h.cur[k] = 1e5; seedRng(99);
  const perMap = (l, lures) => { let b = 0; for (const cid of l.src.mech ? ['m45'] : l.src.filter(k => !ATL[k].g)) { let s = 0; for (let i = 0; i < 25; i++) { const c = { id: 0, cid, t: 16, r: 0, m: [], q: 10, cor: 0 }; EG.rollSafe(h, c, AVOID); c.id = 1; s += lam(EG.chartInfo(h, c, lures, { fast: 1 }).letters.find(x => x.L === l).pct); } b = Math.max(b, s / 25); } return b * (1 + (EG.sSum(h).letterpair || 0) / 100); };
  const post = l => l.src.mech ? [{ rift: 'rip3', rival: 'rival3', fog: 'fog2' }[l.src.mech], 'post2', 'bell1', 'magpie1'] : ['post3', 'fog1', 'bell1', 'magpie1'], out = LETTERS.map(l => ({ l, h: hrs(l.need / perMap(l, post(l))) })), P = {};
  const U = out.filter(x => ['uniq', 'fam', 'cuniq'].includes(x.l.rw.k)); console.log('\nLetter sets that return a unique, focused, minutes: ' + U.map(x => `${x.l.lost} ${Math.round(x.h * 60)}`).join(', '));
  const r = farm('rips', 16, N * 4, H), arena = (r.arena || 0) / r.n, b = outfit(h0, STRAT.bosses, 16), ch = sp => EG.chartInfo(b, sp, ['crown2', 'post1'], { fast: 1 }), twice = EG.sSum(b).boss2 ? 2 : 1, seal = 1 - (1 - EG.T.seal.free / 100) ** twice, cycle = 3 / seal + 1; // walk each gate until its Seal drops, then one Spring Tide
  console.log(`Rip Keys: one arena every ${(1 / arena).toFixed(1)} maps. Seals: a Spring Tide every ${cycle.toFixed(1)} maps with the Captains marks.`); let any = {};
  for (const K of KEPT) { const l = out.find(x => x.l.rw.k === 'kept' && x.l.rw.i === K.i), s = K.src, p = s.mech ? s.pct / 100 * arena : s.boss === 9 ? ch({ id: 0, cid: 'harbour', t: 18, r: 0, m: [], q: 0 }).kept.find(k => k.k === K.i).pct / 100 * INVITE.pct / 100 * twice : ch({ id: 0, cid: s.boss === 8 ? 'tide' : 'g' + (s.boss - 5), sp: 1, t: 17, r: 0, m: [], q: 0, pay: 'seals' }).kept.find(k => k.k === K.i).pct / 100 / cycle; any[s.mech ? 'rip' : 'boss' + s.boss] = (any[s.mech ? 'rip' : 'boss' + s.boss] || 0) + p; console.log(`  ${K.n.padEnd(28)} letters ${l.h.toFixed(1).padStart(5)} h   ${(s.mech ? 'Under the Rip' : (s.spring ? 'Spring ' : '') + BOSSES[s.boss].n).padEnd(30)} ${hrs(1 / p).toFixed(1).padStart(6)} h`); }
  const bySrc = {}; for (const x of out.filter(x => x.l.rw.k === 'kept')) for (const c of x.l.src) (bySrc[c] = bySrc[c] || []).push(x.h); console.log('First Kept of any kind: ' + Object.entries(any).map(([k, p]) => `${k} ${hrs(1 / p).toFixed(1)} h`).join(', ') + `, letters at Last Lighthouse (m46) ${Math.min(...bySrc.m46).toFixed(1)} h`);
}
if (require.main === module) {
  const N = +process.argv[2] || 200, tiers = (process.argv[3] || '16').split(',').map(Number), only = process.argv[4]?.split(','), H = heroes(), f = (x, d = 0) => x.toFixed(d).padStart(6);
  if (only?.[0] === 'chase') return chase(H, N);
  for (const t of tiers) { console.log(`\nTIER ${t}\n${'strategy'.padEnd(9)}   won  turns   haul   cost profit /turn  charts lett/h  uniq  glass  best kinds`); for (const s in STRAT) { if (only && !only.includes(s)) continue; seedRng(t * 77 + 5); const r = farm(s, t, N, H), n = r.n; console.log(s.padEnd(9), f(r.won / n * 100) + '%', f(r.turns / n, 1), f(r.haul / n), f(r.cost / n), f((r.haul - r.cost) / n), f((r.haul - r.cost) / r.turns, 1), f(r.sustain / (n - (r.arena || 0)), 2), f(r.letters / n * 60 / MIN, 1), f(r.uniq / n, 2), f(r.glass / n, 1), r.arena ? `arenas ${r.arena}, ${(r.chests / r.arena).toFixed(1)} chests, worth ${Math.round(r.ahaul / r.arena)}` : '', Object.entries(r.by).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => k + ' ' + Math.round(v / n)).join(', '), r.want ? `| wanted letter ${(r.want / n).toFixed(3)}/map, set in ${(LETTER[STRAT[s].want].need / (r.want / n) * MIN / 60).toFixed(1)} h` : ''); } }
}
