// The climb of new characters: how often each class wins, by map, and the tier it is on. node studio/eleven/tools/climb.js [careers a plan=1] [maps=40] [tries=16] ; B=plans E="T10.x=1"
// TO=16: play on until tier 16 is won (at most 120 maps) and print the map
const C = require('../../ten/tools/career.js');
const [, , N = 1, M = 40, tries = 16] = process.argv.map((x, i) => (i > 1 ? +x : x)), names = (process.env.B || Object.keys(C.PLANS).join()).split(',');
const BINS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 120], bin = j => BINS.findIndex(b => j <= b), A = {}, P1 = {}, first = [], T = {}, by = {};
for (const nm of names) for (let i = 0; i < N; i++) {
  const P = C.PLANS[nm];
  C.setSeed(i * 31 + nm.length * 7 + nm.charCodeAt(0));
  const h = C.fresh(P);
  let fell = 0, f = 0;
  for (let j = 1; j <= M; j++) {
    const m = GEAR.might(h);
    let t = Math.max(1, Math.min(h.maxTier, 16, Math.floor(m + 0.5)));
    if (fell > 1) t = Math.max(1, t - 1);
    const R = C.play(h, P, t, { tries });
    if (!R.won && j > 10) by[R.S.by] = (by[R.S.by] || 0) + 1;
    fell = R.won ? 0 : fell + 1;
    for (const k of [P.cls, 'all']) { const q = ((A[k] ??= {})[bin(j)] ??= [0, 0, 0]); q[0]++; q[1] += R.won; q[2] += t; }
    const q = (P1[nm] ??= [0, 0]); q[0]++; q[1] += R.won;
    const z = (T[t] ??= [0, 0]); z[0]++; z[1] += R.won;
    if (t === 16 && R.won) { f = j; if (process.env.TO) break; }
  }
  if (process.env.TO) first.push(nm + ' ' + (f || '-'));
}
const pc = q => (q ? String(Math.round((q[1] / q[0]) * 100)) : '-').padStart(4), used = BINS.map((b, i) => i).filter(i => A.all[i]);
console.log('map up to'.padEnd(9), used.map(i => String(BINS[i]).padStart(4)).join(''));
for (const c of ['reaver', 'pyre', 'storm', 'stalker', 'binder', 'all']) if (A[c]) console.log(c.padEnd(9), used.map(i => pc(A[c][i])).join(''));
console.log('tier     ', used.map(i => (A.all[i][2] / A.all[i][0]).toFixed(1).padStart(4)).join(''));
console.log('by tier  ', Object.entries(T).map(([t, q]) => t + ':' + pc(q).trim() + '(' + q[0] + ')').join(' '));
console.log('plans    ', Object.entries(P1).map(([k, q]) => k + pc(q)).join('  '));
if (first.length) console.log('tier 16 first won at', first.join(', '));
if (process.env.WHY) console.log('lost to, from map 11', Object.entries(by).sort((a, b) => b[1] - a[1]).map(q => q.join(' ')).join(', '));
