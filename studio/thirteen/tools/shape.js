// The shape of a fight: how dangerous each of its turns is, for companies and for bosses. It reads what weigh.js wrote. node studio/thirteen/tools/shape.js file [tag]
// lost: share of his life he lost in that turn ; awake: how many stood there when it began ; still: turns in which nobody struck ; n: how many such turns were seen
const fs = require('fs'), [, , file, only] = process.argv, T = {};
for (const r of fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse)) if (!only || r.tag === only) { const Q = (T[r.tag + ' gap ' + r.gap] ??= { m: 0, bm: 0, s: {}, trip: 0, bt: 0 }); Q.m++; Q.bm += r.bm; Q.trip += r.trip; Q.bt += r.bt; for (const k in r.shape) { const z = (Q.s[k] ??= [0, 0, 0, 0]); r.shape[k].forEach((v, i) => (z[i] += v)); } }
for (const k in T) for (const w of 'cb') {
  const Q = T[k], row = f => [1, 2, 3, 4, 5, 6, 7, 8].map(i => (Q.s[w + i] ? f(Q.s[w + i]) : '-').padStart(6)).join('');
  console.log((k + (w === 'c' ? ', companies' : ', bosses')).padEnd(32), 'turn     1     2     3     4     5     6     7    8+', w === 'b' ? '   off his feet ' + (Q.trip / Math.max(1, Q.bm)).toFixed(1) + ' times in ' + (Q.bt / Math.max(1, Q.bm)).toFixed(1) + ' turns' : '');
  for (const [n, f] of [['lost', z => ((z[1] / z[0]) * 100).toFixed(1)], ['awake', z => (z[2] / z[0]).toFixed(1)], ['still %', z => ((z[3] / z[0]) * 100).toFixed(0)], ['n', z => String(z[0])]]) console.log(n.padStart(37), row(f));
}
