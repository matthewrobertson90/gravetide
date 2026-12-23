// difficulty table: node tests/tab.js [careers per class] [opt|human|both] [detail]
const { run, seedRng } = require('./sim.js'), D = require('../data.js'), N = +process.argv[2] || 4, M = process.argv[3] || 'both', B = [[1, 1], [2, 4], [5, 7], [8, 10], [11, 13], [14, 15], [16, 16], [17, 17], [19, 19]];
const row = R => B.map(([a, b]) => { const v = R.filter(r => r.t >= a && r.t <= b && !r.farm); if (!v.length) return '-'.padStart(19); const m = f => v.reduce((s, x) => s + f(x), 0) / v.length; return `${m(r => r.turns).toFixed(1).padStart(5)}t ${m(r => r.falls).toFixed(1)}f ${(m(r => r.lo) * 100).toFixed(0).padStart(2)}l ${(m(r => !r.won) * 100).toFixed(0).padStart(3)}%`; }).join('|');
for (const mode of M === 'both' ? ['opt', 'human'] : [M]) {
  const all = [], sum = []; console.log(mode.padEnd(8) + B.map(([a, b]) => `T${a}${b > a ? '-' + b : ''}`.padStart(19)).join('|') + '   (turns, falls, lowest life %, lost)');
  for (const c in D.CLASSES) { const mine = []; for (let s = 1; s <= N; s++) { seedRng(s * 999 + c.length); const r = run(c, 0, 80, mode, { seed: s }); mine.push(...r.rec); sum.push((r.done ? 'done' : 'T' + r.tier) + '/' + (r.maps + r.fail0)); } all.push(...mine); console.log(c.padEnd(8) + row(mine) + '  ' + sum.splice(0).join(' ')); }
  console.log('all'.padEnd(8) + row(all), 'one-turn maps', all.filter(r => r.won && r.turns < 2).length, 'stalls', all.filter(r => r.stall).length);
  const early = all.filter(r => r.t <= 4 && !r.farm), lostE = early.filter(r => !r.won).length / early.length; if (all.some(r => r.stall || (r.won && r.turns < 2)) || lostE > .03) { console.log('OUT OF BOUNDS: stall, one-turn map or early losses', lostE.toFixed(2)); process.exitCode = 1; }
}
