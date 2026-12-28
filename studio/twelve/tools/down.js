// The way down: how deep bots get and what a floor costs. node studio/twelve/tools/down.js [runs a build=2] [tries=16]
// TS=6,9,12,16 strength of the build ; FROM=0 the landing (-1: the one he is offered) ; ROOT=/tmp/old measures another tree with the same characters ; D="DOWN.K.toll=.05" tries a change ; TO=30 stop there ; B=plans ; SECS=220
const Z = process.env, ROOT = (Z.ROOT || require('path').resolve(__dirname, '../../..')) + '/', fs = require('fs'), [, , n = 2, tries = 16] = process.argv.map((x, i) => (i > 1 ? +x : x));
const { hero, C } = require(ROOT + 'studio/ten/tools/par.js'), { think, seed } = require(ROOT + 'studio/ten/tools/bot.js');
Object.assign(globalThis, require(ROOT + 'endgame.js'), require(ROOT + 'aims.js'), require(ROOT + 'open.js'), require(ROOT + 'might.js'), require(ROOT + 'down.js')); const E0 = require(ROOT + 'engine.js');
if (Z.D) (0, eval)(Z.D);
const DIR = '/tmp/down-heroes/', T0 = Date.now(), SECS = +(Z.SECS || 220), TO = +(Z.TO || 40), names = Z.B ? Z.B.split(',') : Object.keys(C.PLANS); fs.mkdirSync(DIR, { recursive: true });
const mk = (nm, t, s) => { const f = DIR + nm + t + '_' + s + '.json'; if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(Object.assign(E0.newHero(C.PLANS[nm].cls), hero(C.PLANS[nm], t, s), { st: { kills: 0, maps: 40, deaths: 0, turns: 0 } }))); return JSON.parse(fs.readFileSync(f)); };
const pc = v => String(Math.round(v * 100)).padStart(3) + '%', mid = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
for (const t of (Z.TS || '6,9,12,16').split(',').map(Number)) {
  const F = {}, D = [], by = {}; let out = 0, keep = 0, froms = [];
  for (let i = 0; i < n; i++) for (const nm of names) {
    if ((Date.now() - T0) / 1000 > SECS) { out++; continue; }
    const h = mk(nm, t, (i % 3) + 1); seed(i * 7 + 3); C.setSeed(i + 5);
    const from = +(Z.FROM || 0) < 0 ? DOWN.from(h) : +(Z.FROM || 0); if (from) DOWN.state(h).deep = from + 3;
    const R = new Run(h, DOWN.start(h, from)); let g = 0, a = null, cost = 0, hp = 0; froms.push(from);
    while (!R.over && g++ < 900 && R.way.won < TO) {
      const S = R.S;
      if (R.ask) { DOWN.auto(R); if (R.over || R.ask) continue; a = F[R.way.n] ??= { m: 0, won: 0, cost: 0, t: 0, now: 0, }; a.m++; a.name = R.way.door?.name || R.way.door?.boss; hp = S.me.hp; cost = 0; a.now += hp / S.me.max; continue; }
      if (S.me.hp < S.me.max * 0.35 && S.fl > 0) { const b = S.me.hp; R.drink(); hp += S.me.hp - b; }
      const h0 = S.hurt || 0; think(S, { tries }); a.t++; a.cost += Math.max(0, (S.hurt || 0) - h0) / S.me.max; R._a = null; R.P.after(R); if (R.ask) a.won++; S.ev.length = 0;
    }
    const w = R.way.won + from; if (!R.over) R.S.over = 'lost'; if (DOWN.settle(h, R).left?.boss) keep++;
    D.push(w); (by[h.cls] ??= []).push(w);
  }
  console.log(`== strength ${t}: ${D.length} runs from ${mid(froms)}, floors beaten: middle ${mid(D)}, mean ${(D.reduce((a, b) => a + b, 0) / D.length).toFixed(1)}, keepers ended ${keep}${out ? `, ${out} runs left out (time)` : ''} |`, Object.entries(by).map(([k, v]) => `${k} ${mid(v)} (${Math.min(...v)}-${Math.max(...v)})`).join(', '));
  for (const k of Object.keys(F).map(Number)) { const f = F[k]; if (f.m > 3) console.log('  floor', String(k).padStart(2), DOWN.isKeeper(k) ? 'keeper' : '      ', 'came', String(f.m).padStart(3), 'won', pc(f.won / f.m), 'life at the door', pc(f.now / f.m), 'lost', pc(f.cost / f.m), 'turns', (f.t / f.m).toFixed(1)); }
}
