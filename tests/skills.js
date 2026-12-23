// every skill as a main card, both bots: node tests/skills.js [careers] [opt|human|both] [skill]
const { run, seedRng } = require('./sim.js'), D = require('../data.js'), N = +process.argv[2] || 2, M = process.argv[3] || 'both', only = process.argv[4];
const home = { fire: 'pyre', cold: 'storm', light: 'storm', void: 'pyre', phys: 'reaver' };
for (const k in D.SKILLS) {
  if (only && k !== only) continue; const sk = D.SKILLS[k], c = sk.tags.includes('minion') ? 'binder' : sk.tags.includes('attack') ? (sk.tags.includes('proj') ? 'stalker' : 'reaver') : home[sk.ty], out = [];
  const setup = h => { const C = D.CLASSES[c]; if (C.main !== k) { h.skills.second.id = C.main; h.skills.main.id = k; h.gems[k] = 1; } };
  for (const m of M === 'both' ? ['opt', 'human'] : [M]) { const R = []; let done = 0, maps = 0; for (let s = 1; s <= N; s++) { seedRng(s * 777); const r = run(c, 0, 60, m, { seed: s, setup }); R.push(...r.rec); done += r.done; maps += r.rec.length; } const f = (a, b) => { const v = R.filter(r => r.t >= a && r.t <= b && !r.farm); return v.length ? `${(v.reduce((s, x) => s + x.turns, 0) / v.length).toFixed(0).padStart(3)}t ${(v.filter(x => !x.won).length / v.length * 100).toFixed(0).padStart(3)}%` : '   -    '; }; out.push(`${m}: ${f(1, 4)} | ${f(5, 10)} | ${f(11, 15)} | ${f(16, 17)} | ${f(19, 19)}  done ${done}/${N} in ${Math.round(maps / N)}`); }
  console.log(k.padEnd(13), c.padEnd(8), out.join('   '));
}
