// The way down from the start he is offered: does he reach the first rope, how many floors, how long. He goes on at every rope until he falls or has won TO floors, so it also says what going on costs.
// node studio/fourteen/tools/street.js [runs a build=2] ; TS=6,8,11,14 strengths ; SKILL=careful,ordinary (40 and 12 tries a turn, as in studio/thirteen/tools/weigh.js) ; FROM=3 a start of your own (else the one offered to somebody who has never been down) ; TO=9 ; ROOT=/tmp/old another tree, same characters ; D="DOWN.K.toll=.05" tries a change ; SECS=560
const Z = process.env, ROOT = (Z.ROOT || require('path').resolve(__dirname, '../../..')) + '/', fs = require('fs'), n = +process.argv[2] || 2;
const { hero, C } = require(ROOT + 'studio/ten/tools/par.js'), { think, seed } = require(ROOT + 'studio/ten/tools/bot.js');
Object.assign(globalThis, require(ROOT + 'endgame.js'), require(ROOT + 'aims.js'), require(ROOT + 'open.js'), require(ROOT + 'might.js'), require(ROOT + 'down.js'));
const E0 = require(ROOT + 'engine.js');
if (Z.D) (0, eval)(Z.D);
const DIR = (Z.HEROES || '/tmp/street-heroes') + '/', T0 = Date.now(), SECS = +(Z.SECS || 560), TO = +(Z.TO || 9), names = Z.B ? Z.B.split(',') : Object.keys(C.PLANS), TRIES = { careful: 40, ordinary: 12 };
fs.mkdirSync(DIR, { recursive: true });
const mk = (nm, t, s) => {
  const f = `${DIR}${nm}${t}_${s}.json`;
  if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(Object.assign(E0.newHero(C.PLANS[nm].cls), hero(C.PLANS[nm], t, s), { st: { kills: 0, maps: 40, deaths: 0, turns: 0 } })));
  const h = JSON.parse(fs.readFileSync(f));
  h.maxTier = Math.max(1, Math.min(16, Math.round(t)));
  return h;
};
const pc = (a, b) => String(b ? Math.round((a / b) * 100) : 0).padStart(3) + '%', avg = L => L.reduce((a, b) => a + b, 0) / Math.max(1, L.length);
// a power for whoever he is: the first two dealt, as somebody would who does not know them yet
const run = (nm, t, i, tries) => {
  const h = mk(nm, t, i + 1);
  seed(i * 7 + 3);
  C.setSeed(i + 5);
  if (Z.FROM) DOWN.landings = () => [0, +Z.FROM];
  const from = Z.FROM ? +Z.FROM : DOWN.from(h),
    w0 = MIGHT.word(h, DOWN.tier(from + 1)),
    R = new Run(h, DOWN.start(h, from)),
    ropes = [];
  let g = 0;
  while (!R.over && g++ < 900 && R.way.won < TO) {
    const S = R.S;
    if (R.ask) {
      if (R.ask.k === 'rope') ropes.push({ life: S.me.hp / S.me.max, turns: S.turns + S.turn });
      DOWN.auto(R);
      continue;
    }
    if (S.me.hp < S.me.max * 0.35 && S.fl > 0) R.drink();
    think(S, { tries });
    R._a = null;
    R.P.after(R);
    S.ev.length = 0;
  }
  while (ropes.length < R.way.ropes) ropes.push({ life: R.S.me.hp / R.S.me.max, turns: R.S.turns + R.S.turn });
  const q = { from, k: w0.k, d: w0.d, won: R.way.won, ropes, turns: R.S.turns + R.S.turn, boss: 0 };
  if (!R.over) R.S.over = 'lost';
  q.boss = R.way.won < TO && DOWN.settle(h, R).left?.boss ? 1 : 0;
  return q;
};
for (const sk of (Z.SKILL || 'careful,ordinary').split(',')) {
  for (const t of (Z.TS || '6,8,11,14').split(',').map(Number)) {
    const L = [];
    let out = 0;
    for (let i = 0; i < n; i++) for (const nm of names) (Date.now() - T0) / 1000 > SECS ? out++ : L.push(run(nm, t, i, TRIES[sk]));
    const r = k => L.filter(q => q.ropes.length >= k),
      fl = Array.from({ length: TO }, (_, i) => pc(L.filter(q => q.won > i).length, L.filter(q => q.won >= i).length));
    console.log(`${sk.padEnd(8)} strength ${String(t).padStart(2)}, ${L.length} runs, start at ${[...new Set(L.map(q => q.from))].sort((a, b) => a - b).join('/')}, first floor ${MIGHT.WORDS[Math.round(avg(L.map(q => q.k)))][0]} (${avg(L.map(q => q.d)).toFixed(1)}) | first rope ${pc(r(1).length, L.length)}, second ${pc(r(2).length, r(1).length)} of those, third ${pc(r(3).length, r(2).length)} | floors won ${avg(L.map(q => q.won)).toFixed(1)}, to the first rope ${avg(r(1).map(q => q.ropes[0].turns)).toFixed(0)} turns, whole run ${avg(L.map(q => q.turns)).toFixed(0)}, life at the first rope ${pc(avg(r(1).map(q => q.ropes[0].life)), 1)}, fell to a keeper ${pc(L.filter(q => q.boss).length, L.filter(q => q.won < TO).length)}${out ? `, ${out} left out (time)` : ''}`);
    console.log('         each floor won: ' + fl.join(' '));
  }
}
