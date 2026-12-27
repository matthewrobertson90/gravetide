// The same characters on the same maps, before and after a change. Wins, life lost a map (in whole lives) and turns a boss takes, by plan and class.
// node studio/eleven/tools/mid.js [maps a plan and tier=4] [tries=14] ; TS=4,6,8,10,12 GAP=1 B=plans E="T10.x=1" BIN=10 (how many characters are made once and kept in $TMPDIR)
const { C, hero } = require('../../ten/tools/par.js'), { run } = require('../../ten/tools/bot.js'), fs = require('fs'), Z = process.env;
const [, , n = 4, tries = 14] = process.argv.map((x, i) => (i > 1 ? +x : x)), TS = (Z.TS || '4,6,8,10,12').split(',').map(Number), names = (Z.B || Object.keys(C.PLANS).join()).split(','), dir = (Z.TMPDIR || '/tmp') + '/mid-heroes/';
fs.mkdirSync(dir, { recursive: true });
const heroOf = (nm, t, i) => {
  const f = dir + nm + t + '_' + i + '.json';
  if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(hero(C.PLANS[nm], t, i + 1)));
  return JSON.parse(fs.readFileSync(f));
};
if (Z.E) Z.E.split('::').forEach(e => (0, eval)(e));
const A = {}, add = (k, t, R) => { const q = (A[k] ??= { n: 0, w: 0, h: 0, b: 0, by: {}, t: {} }); q.n++; q.w += R.won; q.h += R.S.hurt / R.S.me.max; q.b += R.won ? R.S.turn : 0; const z = (q.t[t] ??= [0, 0]); z[0]++; z[1] += R.won; if (!R.won) q.by[R.S.by] = (q.by[R.S.by] || 0) + 1; };
for (const nm of names) for (const t of TS) for (let j = 0; j < n; j++) {
  const i = j * 3 + 1, P = C.PLANS[nm], h = heroOf(nm, t, i);
  if (Z.H) (0, eval)(Z.H)(h, P);
  C.setSeed(i * 1009 + t * 131 + nm.charCodeAt(1));
  const w = C.map(h, Math.max(1, t + +(Z.GAP ?? 1))), R = run(GEAR.kit(h), w, i + t, { who: Z.WHO || 'think', tries });
  add(nm, t, R);
  if (names.length > 1) { add('- ' + P.cls, t, R); add('- all', t, R); }
}
for (const k of Object.keys(A).sort()) { const q = A[k]; console.log(k.padEnd(11), String(Math.round((q.w / q.n) * 100)).padStart(3) + '%', 'lives', (q.h / q.n).toFixed(2), 'boss', (q.b / Math.max(1, q.w)).toFixed(1), Object.entries(q.t).map(([t, z]) => t + ':' + Math.round((z[1] / z[0]) * 100)).join(' '), Z.WHY ? '| ' + Object.entries(q.by).sort((a, b) => b[1] - a[1]).slice(0, 7).map(x => x.join(' ')).join(', ') : ''); }
