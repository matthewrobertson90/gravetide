// How many of the ways to be effective does a build give? And do builds with more of them win more? node studio/thirteen/tools/ways.js [file of weigh.js with WHO= in it]
// It asks the cards as he has them (rigs, lines, stones and places on), not their names. Twelve of them: seven ways to shake a leader, then reach, many at once, feet, breath, life. One counts when two of his cards give it, or one that a working place lifts: a single weak card is not access
const R = require('path').resolve(process.env.ROOT || __dirname + '/../../..') + '/', fs = require('fs'), { C } = require(R + 'studio/ten/tools/par.js');
const WAYS = {
  back: (c, k, S) => c.backX || c.backFx || c.swap || c.blink || c.face || (c.aim === 'step' && !c.guard), move: c => c.push || c.pull || c.lure || c.face, word: c => Object.keys(c.fx || {}).some(k => k !== 'might') || c.fire || c.trail || c.backFx,
  third: (c, k) => k.deck.filter(q => q.cost <= 1).length >= 4 || c.draw || c.breath, hand: (c, k) => k.pal, block: c => c.guard || c.guardHit, ground: c => (c.push || c.pull || c.fire),
  reach: c => (c.v || c.by) && (c.rng >= 3 || c.len >= 3 || c.aim === 'far'), many: c => (c.v || c.by) && !['one', 'nearest', undefined].includes(c.area), feet: c => c.aim === 'step' || c.steps || c.walk || c.carry || c.blink || c.swap, breath: c => !c.cost || c.breath, heal: c => c.heal || c.latch
};
const ways = h => { const K = GEAR.kit(h), D = h.deck.map(k => K.cards[k]).filter(Boolean), k = { deck: D, pal: !!K.hire || !!h.hand || D.some(c => c.raise) }; const lift = new Set((K.wk || []).filter(w => w.at).flatMap(w => w.cd)), F = ['third', 'hand']; return Object.keys(WAYS).filter(w => { const L = h.deck.filter(q => K.cards[q] && WAYS[w](K.cards[q], k)); return F.includes(w) ? L.length > 0 : L.length > 1 || L.some(q => lift.has(q)); }); };
module.exports = { ways, WAYS };
if (require.main === module) {
  const dir = (process.env.HEROES || '/tmp/heroes13') + '/', rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse), H = {}, W = {};
  const of = r => { const w = r.tag.split(' ')[1], f = `${dir}${w}_${r.nm}_${r.j}.json`; return (W[f + r.t] ??= ways((H[f] ??= JSON.parse(fs.readFileSync(f)))[r.t])); };
  const by = {}; for (const r of rows.filter(r => /planned|mixed|default/.test(r.tag) && r.t > 5)) { const q = ((by[r.tag] ??= {})[of(r).length] ??= [0, 0, 0]); q[0]++; q[1] += r.won; q[2] += r.might; }
  for (const t in by) console.log(t.padEnd(28), Object.entries(by[t]).map(([n, q]) => `${n} ways: ${Math.round((q[1] / q[0]) * 100)}% of ${q[0]}`).join(' | '));
  /* at the same plan, tier and skill nothing differs but luck, so: how far do those with more ways than the rest of their tier and tag stand above it */
  for (const tag in by) { const R_ = rows.filter(r => r.tag === tag && r.t > 5), g = {}; for (const r of R_) (g[r.t] ??= []).push(r); let sx = 0, sxy = 0, sy = 0, n = 0; for (const t in g) { const L = g[t], mx = L.reduce((a, r) => a + of(r).length, 0) / L.length, my = L.reduce((a, r) => a + r.won, 0) / L.length; for (const r of L) { const x = of(r).length - mx, y = r.won - my; sx += x * x; sxy += x * y; sy += y * y; n++; } } const b = sxy / sx, se = Math.sqrt((sy - b * sxy) / Math.max(1, n - 2) / sx); console.log(tag.padEnd(28), `one way more: ${(b * 100).toFixed(1)} ± ${(se * 100).toFixed(1)} points (${n} maps, same tier)`); }
  const P = {}; for (const r of rows.filter(r => /planned/.test(r.tag) && r.t === 14 && !r.j)) P[r.nm] = of(r); for (const k in P) console.log(k.padEnd(10), P[k].length, Object.keys(WAYS).filter(w => !P[k].includes(w)).map(w => 'no ' + w).join(', '));
}
