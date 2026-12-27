// How many turns a boss fight takes, by class, tier and boss, for a careful bot. node studio/eleven/tools/bosses.js [maps a plan and tier=2] [tries=16] ; TS=1,2,3,4,5 ; B=plans ; E="T10.bossLow=.8" tries a change
const { C, hero } = require('../../ten/tools/par.js'), { run } = require('../../ten/tools/bot.js');
if (process.env.E) (0, eval)(process.env.E);
const [, , n = 2, tries = 16] = process.argv.map((x, i) => (i > 1 ? +x : x)), TS = (process.env.TS || '1,2,3,4,5').split(',').map(Number), T = {}, B = {}, W = {};
for (const nm of (process.env.B || Object.keys(C.PLANS).join()).split(',')) for (const t of TS) for (let j = 0; j < n; j++) {
  const P = C.PLANS[nm], h = hero(P, t, j * 3 + 1);
  C.setSeed(j * 1009 + t * 131 + nm.length * 17);
  h.maps = Math.max(2, h.maps || 0);
  const w = C.map(h, t, { packs: 1 }), x = run(GEAR.kit(h), w, j + t, { who: 'think', tries }), b = w.packs.find(p => p.boss).mem[0].k;
  (W[t] ??= [0, 0])[0]++;
  W[t][1] += x.won;
  if (x.won) for (const [M, k] of [[T, P.cls + ' ' + t], [B, b + ' ' + (t < 4 ? 'early' : 'later')]]) (M[k] ??= []).push(x.S.turn);
}
const m = L => (L ? (L.reduce((a, b) => a + b, 0) / L.length).toFixed(1) : '-').padStart(5);
console.log('tier'.padEnd(10), TS.map(t => String(t).padStart(5)).join(' '), '| won', TS.map(t => Math.round((W[t][1] / W[t][0]) * 100) + '%').join(' '));
for (const c of ['reaver', 'pyre', 'storm', 'stalker', 'binder']) console.log(c.padEnd(10), TS.map(t => m(T[c + ' ' + t])).join(' '));
for (const b in BOSS) if (B[b + ' early'] || B[b + ' later']) console.log(b.padEnd(12), m(B[b + ' early']), m(B[b + ' later']));
