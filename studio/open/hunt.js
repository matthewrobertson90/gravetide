// How hard the one you hunt is, against what is said of him. A player of even strength goes to him with a whole life, and he has 5 .. 0 people (8 .. 0 when all three have a Named item) with him.
// node studio/open/hunt.js [n=30 fights a cell] [tiers=4,7,10,13] ; SKILL=careful (40 tries a turn) | ordinary (12) | careless ; LEFT=5,3,1,0 ; BIG=1 the eight ; WHO=r_boy only him ; H="x:2/3,thin:.7,r_boy:1/1.2" tries other figures of OPEN.K.hunt
// Printed: won, turns, life left when won, and the word he has against that player.
const { mk, P } = require('./worth.js'), { BOT, think, seed } = require('../ten/tools/bot.js');
if (process.env.H) for (const q of process.env.H.split(',')) { const [k, v] = q.split(':'), n = v.split('/').map(Number); if (/^r_/.test(k)) OPEN.K.hunt.who[k] = n; else OPEN.K.hunt[k] = n.length > 1 ? n : n[0]; }
const [, , N = 30, TS = '4,7,10,13'] = process.argv, Z = process.env, SK = Z.SKILL || 'careful', tries = { careful: 40, ordinary: 12 }[SK], BIG = +Z.BIG || 0, LEFT = (Z.LEFT || (BIG ? '8,6,4,2,0' : '5,4,3,2,1,0')).split(',').map(Number);
// straight at them from five steps away, whatever lies between
const fight = (R, p) => {
  const D = OPEN.dist(R.w, [p.y, p.c], 7), b = [...D].filter(([, d]) => d >= 5).map(([k]) => [Math.floor(k / R.w.w), k % R.w.w]).find(q => !R.S.foes.some(e => e.hp > 0 && e.y === q[0] && e.c === q[1]));
  for (const q of R.w.packs) if (q !== p) { q.mem = []; R.S.ps[q.i] = 2; q.done = 1; R.w.o.back[q.key] = 99; } R.S.foes = R.S.foes.filter(e => e.pk === p.i || e.prop); [R.S.me.y, R.S.me.c] = b; for (const q of R.S.pals) q.y = -9; FT.scroll(R.S); FT.bring(R.S); let g = 0;
  const w0 = R.h.open.hunt.w, won = () => R.h.open.hunt.w > w0;
  while (!R.over && !won() && g++ < 80) { if (R.S.quiet) { if (!OPEN.walk(R, p.y, p.c, 1)) break; } else { if (R.S.me.hp < R.S.me.max * 0.35) R.drink(); if (tries) think(R.S, { tries }); else BOT.careless(R.S); R._a = null; OPEN.after(R); } R.S.ev.length = 0; }
  return { won: won(), turns: R.S.turns + R.S.turn, hp: R.S.me.hp / R.S.me.max };
};
module.exports = { fight };
if (require.main !== module) return;
const sum = {}, whoS = {};
for (const t of String(TS).split(',').map(Number)) for (const left of LEFT) { let W = 0, T = 0, H = 0, d = 0;
  for (let i = 0; i < +N; i++) { const h = mk(P[(i * 7 + t) % P.length], t, i % 4 + 1, Math.max(2, t - 1)); seed(i * 13 + t * 7 + left); OPEN.state(h); h.open.hunt = { w: BIG ? 5 : i % 5 }; OPEN.hunt(h); if (BIG && !h.open.hunt.big) continue; const H0 = OPEN.hunt(h), q = Z.WHO ? { ...h.open.hunt.L[0], who: Z.WHO } : h.open.hunt.L[i % 3]; h.open.hunt.on = Z.WHO ? 0 : i % 3; if (Z.WHO) h.open.hunt.L[0] = q; for (const x of h.open.hunt.L) x.S = Math.round(MIGHT.s(h)); h.open.hunt.n = H0.need - left; const sh = i % 2 && t > 6 ? 'ribs' : 'marsh', R = new Run(h, OPEN.go(h, sh)), p = OPEN.huntUp(R);
    d += OPEN.hunt(h).S - MIGHT.s(h); const r = fight(R, p); W += r.won; T += r.turns; H += r.won ? r.hp : 0; (whoS[q.who] ??= [0, 0]); whoS[q.who][0]++; whoS[q.who][1] += r.won; }
  (sum[left] ??= []).push(W / N); console.log(SK.padEnd(9), 'tier', String(t).padStart(2), 'left', left, 'won', (W / N * 100).toFixed(0).padStart(3) + '%', 'turns', (T / N).toFixed(1), 'life left', (H / Math.max(1, W)).toFixed(2), 'said', (d / N).toFixed(1)); }
console.log(SK, 'all tiers:', LEFT.map(l => `${l} left ${(sum[l].reduce((a, b) => a + b, 0) / sum[l].length * 100).toFixed(0)}%`).join('  '), '|', Object.entries(whoS).map(([k, v]) => `${k} ${(v[1] / v[0] * 100).toFixed(0)}%`).join(' '));
