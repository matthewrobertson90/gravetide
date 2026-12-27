// What a plan loses to at maps of its own strength (GAP tiers harder): the last blow, boss or pack, and how much life goes where. node studio/eleven/tools/lost.js plan,plan [maps a tier=16] [tries=20] ; TS=5,9,13,16 GAP=0 E= NOSIG=1
const { C, hero } = require('../../ten/tools/par.js'), { run } = require('../../ten/tools/bot.js');
if (process.env.E) (0, eval)(process.env.E);
const [, , pl, n = 16, tries = 20] = process.argv, TS = (process.env.TS || '5,9,13,16').split(',').map(Number), H = {};
for (const nm of pl.split(',')) {
  const P = C.PLANS[nm], by = {}, boss = {}, hurt = {}, T = {}, pl_ = {};
  let w = 0, a = 0, inB = 0, turns = 0;
  for (const t of TS) for (let j = 0; j < n; j++) {
    const k = nm + t + '_' + j, i = j * 3 + 1, h = JSON.parse((H[k] ??= JSON.stringify(hero(P, t, i + 1))));
    if (process.env.H) (0, eval)(process.env.H)(h);
    C.setSeed(i * 1009 + t * 131);
    const m = C.map(h, Math.max(1, t + +(process.env.GAP || 0))), K = GEAR.kit(h);
    let last = null;
    const R = run(K, m, i + t, { who: 'think', tries: +tries, nosig: process.env.NOSIG, see: S => (last = S) });
    a++;
    w += R.won;
    (T[t] ??= [0, 0])[0]++;
    T[t][1] += R.won;
    turns += R.won ? R.S.turn : 0;
    const b = m.packs.find(p => p.boss).mem[0].k, q = (boss[b] ??= [0, 0]);
    q[0]++;
    q[1] += R.won;
    if (!R.won) { by[R.S.by] = (by[R.S.by] || 0) + 1; inB += R.S.foes.some(e => e.boss && e.hp > 0 && !e.slp); }
    for (const c in R.plays) pl_[c] = (pl_[c] || 0) + R.plays[c];
  }
  const s = o => Object.entries(o).sort((x, y) => y[1] - x[1]).map(([k, v]) => k + ' ' + v).join(', '), z = Object.values(pl_).reduce((x, y) => x + y, 0);
  console.log(nm.padEnd(10), Math.round((w / a) * 100) + '%', 'of', a, '| tiers', Object.entries(T).map(([t, q]) => t + ':' + Math.round((q[1] / q[0]) * 100)).join(' '), '| boss turns', (turns / w).toFixed(1), '| lost to a boss', inB, 'of', a - w);
  if (!process.env.Q) console.log('   by', s(by), '\n   bosses', Object.entries(boss).map(([k, q]) => k.slice(2) + ' ' + q[1] + '/' + q[0]).join(' '), '\n   plays', Object.entries(pl_).sort((x, y) => y[1] - x[1]).map(([k, v]) => k + ' ' + Math.round((v / z) * 100)).join(' '));
}
