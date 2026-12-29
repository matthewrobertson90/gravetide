// The first eight maps by class: won, and life lost a map (100 = a full bar), for a careful beginner (think) and one who knows two cards (pair). early.js asks how fast bosses fall, this one what a map costs
// OUT=file [TAG=name] [B=classes] [WHO=think,pair] [E="T10.hump[2]=1.2" tried first] [I0=100 first seed] [PAIR=raise+toll these two cards] node --max-semi-space-size=64 studio/thirteen/tools/first8.js [careers for each choice of cards=2] [tries=16]
// sum: node studio/thirteen/tools/first8.js sum file
if (process.argv[2] === 'sum') {
  const N = { reaver: 'Tallyman', pyre: 'Wrecklight', storm: 'Steeplejack', stalker: 'Smuggler', binder: 'Wakekeeper' }, R = require('fs').readFileSync(process.argv[3], 'utf8').trim().split('\n').map(JSON.parse), m = (L, f) => { const g = {}; for (const r of L) (g[r.cls + r.i + '.' + r.c] ??= []).push(f(r)); const G = Object.values(g), v = G.flat().reduce((a, b) => a + b, 0) / (L.length || 1); return `${Math.round(v * 100)} ± ${Math.round((100 * Math.sqrt(G.reduce((s, q) => s + (q.reduce((a, b) => a + b, 0) - v * q.length) ** 2, 0))) / (L.length || 1))}`; };
  for (const t of new Set(R.map(r => r.tag))) for (const w of ['think', 'pair']) for (const c of [...Object.keys(N), '']) { const L = R.filter(r => r.tag === t && r.who === w && (!c || r.cls === c)); if (L.length) console.log(t.padEnd(8), w.padEnd(6), (N[c] || 'all').padEnd(12), String(L.length).padStart(4), 'maps, won', m(L, r => r.won).padEnd(9), 'life lost, maps 3 to 8', m(L.filter(r => r.j > 1), r => r.hurt)); }
  return;
}
const D = process.env.D || require('path').join(__dirname, '../../..'), T = require(D + '/tests/ten.js'), { BOT, walkOn, seed, X } = require(D + '/studio/ten/tools/bot.js'), Z = process.env, fs = require('fs');
const { pair, bestPair, deckOf } = require(D + '/studio/eleven/tools/early.js');
const n = +process.argv[2] || 2, tries = +process.argv[3] || 16, I0 = +Z.I0 || 100;
for (const cls of (Z.B || 'reaver,pyre,storm,stalker,binder').split(',')) for (const who of (Z.WHO || 'think').split(',')) for (let i = I0; i < I0 + n; i++) for (const c of [0, 1, 2, 3]) {
  const p = GEAR.PICKS[cls][0][c & 1], q = GEAR.PICKS[cls][1][c >> 1], h = newHero(cls); let must = [], ids = null, fell = 0;
  for (let j = 0; j < 8; j++) {
    while (h.cardPick) { const k = h.cardPick.find(k => k === p || k === q) || h.cardPick[0]; must.push(k); takeCard(h, k); ids = null; }
    if (who === 'pair') { ids ||= Z.PAIR ? Z.PAIR.split('+') : bestPair(h, must, Math.max(1, h.maxTier)); h.deck = deckOf(h, ids); } else h.deck = deckOf(h, must);
    const m = GEAR.might(h) + (fell ? 0 : 1.5), ch = h.charts.filter(c => c.t <= m).sort((x, y) => y.t - x.t)[0] || EG.freeRun(h, 'm0'), M = EG.launch(h, { chart: ch, lures: [] });
    seed(i * 77 + j * 5 + 1); const R = new Run(h, M); let g = 0;
    while (!R.over && g++ < 260) { const S = R.S; if (S.quiet) { if (!walkOn(S)) break; R.touch(); } else { if (S.me.hp < S.me.max * .3) R.drink(); who === 'pair' ? pair(S, ids, tries) : BOT.think(S, { tries }); } S.ev.length = 0; }
    if (!R.over) R.S.over = 'lost'; fell = R.over === 'won' ? 0 : 1;
    fs.appendFileSync(Z.OUT || '/tmp/first8.jsonl', JSON.stringify({ tag: Z.TAG || '', cls, who, i, c, j, t: M.tier, aim: M.aim?.k || M.aim || 0, lvl: h.lvl, mg: +GEAR.might(h).toFixed(1), won: fell ? 0 : 1, hurt: R.S.hurt / R.S.me.max, turns: R.S.turn, by: fell ? R.S.by : 0, boss: X.awake(R.S).some(e => e.boss) ? 1 : 0, ids }) + '\n');
    settle(h, R); const cp = h.cardPick; h.cardPick = null; T.live(h, {}); h.cardPick = cp;
  }
}
