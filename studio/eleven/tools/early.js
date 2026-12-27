// The first eight maps as the town makes them (EG, Run, settle), with each pair of the cards offered after maps 1 and 2: how often a careful bot wins, and one who knows two cards and nothing else, and how fast the bosses fall.
// node studio/eleven/tools/early.js [careers a choice=2] [tries=16] ; B=classes  MAPS=8  E="T10.x=1"
// FINDS=1 (CARDS=1: only the cards, LV=4: the level): one boss fight after another, for everything somebody can find or choose early, by the two cards that go best with it. [fights a line=6] ; T=1,2,3,4,5 TOP=12
const P = require('path'), D = process.env.D || P.join(__dirname, '../../..'), T = require(D + '/tests/ten.js'), { BOT, walkOn, seed, acts, doit, X, worth, r, any } = require(D + '/studio/ten/tools/bot.js'), Z = process.env;
if (Z.E) (0, eval)(Z.E);
const FINDS = !!Z.FINDS, [, , n = FINDS ? 6 : 2, tries = 16] = process.argv.map((x, i) => (i > 1 ? +x : x)), CLS = (Z.B || 'reaver,pyre,storm,stalker,binder').split(','), MAPS = +Z.MAPS || 8;
const js = x => JSON.parse(JSON.stringify(x)), combos = L => L.flatMap((a, i) => L.slice(i + 1).map(b => [a, b])), pc = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '-').padStart(4);
// he looks for the most he can do with two cards (and his feet), and guards with what is left
const pair = (S, ids, tr) => {
  let best = [], bv = -1e9;
  const hurt = N => S.foes.reduce((a, e) => a + (e.hp > 0 && !e.slp ? (e.hp - Math.max(0, N.foes.find(x => x.id === e.id)?.hp || 0)) / S.L + 0.3 * Math.min(e.hp, (N.foes.find(x => x.id === e.id)?.st.poison || 0) + (N.foes.find(x => x.id === e.id)?.st.burn || 0)) / S.L : 0), 0);
  for (let t = 0; t < tr; t++) {
    const N = X.copy(S), q = [];
    for (let g = 0; g < 9 && !N.over && !N.quiet; g++) {
      const L = acts(N, {}).filter(a => (a[0] === 1 ? ids.includes(N.hand[a[1]].id) : a[0] === 4 ? ids.includes(N.hand[a[1]].id) : 1));
      if (!L.length || r() < 0.08) break;
      const C = L.filter(a => a[0]), a = C.length && r() < 0.7 ? any(C) : any(L);
      if (!doit(N, a)) break;
      q.push(a);
    }
    const v = (N.over === 'won' ? 999 : N.over ? -999 : hurt(N) * 3) + worth(N) * 0.5 - q.length * 0.03;
    if (v > bv) { bv = v; best = q; }
  }
  for (const a of best) if (!S.over && !S.quiet) doit(S, a);
  if (!S.over && !S.quiet) BOT.wall(S);
};
const play = (R, who, ids) => { let g = 0; while (!R.over && g++ < 260) { const S = R.S; if (S.quiet) { if (!walkOn(S)) break; R.touch(); } else { if (S.me.hp < S.me.max * 0.3) R.drink(); who === 'pair' ? pair(S, ids, tries) : BOT.think(S, { tries }); } S.ev.length = 0; } if (!R.over) R.S.over = 'lost'; return R; };
// a boss and nobody else
const duel = (h, t, i, ids) => { const w = SHORE.lay({ tier: t, packs: 0, boss: ALL[i % ALL.length] }, { seed: i * 7717 + 3 }), S = X.begin(GEAR.kit(h), w, i + 1); S.ev = []; seed(i * 3 + 1); let g = 0; while (!S.over && g++ < 60) { if (S.quiet) { if (!walkOn(S)) break; } else pair(S, ids, tries); S.ev.length = 0; } return S.over === 'won' ? S.turn : 0; }, ALL = Object.keys(BOSS).filter(b => !['b_harbour', 'b_tide'].includes(b));
const deckOf = (h, must) => { const G = GEAR.STARTDECK[h.cls].find(k => CARDS[k].ty === 'guard'); return [...new Set([...must, G, ...GEAR.STARTDECK[h.cls], ...h.deck])].slice(0, GEAR.places(h.lvl)); };
// the two cards of his that beat bosses fastest, the ones he must have in it if there are any
const bestPair = (h, must, t) => { const own = [...new Set([...GEAR.STARTDECK[h.cls], ...must])].filter(k => CARDS[k].ty !== 'guard'); let b = null; for (const p of combos(own)) { if (must.some(k => own.includes(k)) && !p.some(k => must.includes(k))) continue; const x = js(h); x.deck = deckOf(h, p); let v = 0; for (let i = 0; i < 4; i++) v += 1 / (duel(x, t, i * 5 + 1, p) || 14); if (!b || v > b[0]) b = [v, p]; } return b[1]; };
module.exports = { pair, duel, bestPair, deckOf };
if (require.main !== module) return;
if (FINDS) {
  const TS = (Z.T || '1,2,3,4,5').split(',').map(Number);
  for (const cls of CLS) {
    const base = newHero(cls); base.lvl = +Z.LV || 4; base.st.maps = 3; base.tree = [base.tree[0]]; seed(3); for (let i = 1; i < base.lvl; i++) base.tree.push(GEAR.TREE.find(x => GEAR.canTake(base, x.id)).id);
    const wear = t => { const h = js(base); for (const [s, b] of [['weapon', 0], ['chest', 14]]) h.gear[s] = { id: s, b, t, r: 2, roll: 1, x: [], l: [] }; return h; }, MORE = [...new Set([...GEAR.PICKS[cls].flat(), ...GEAR.cardsOf(cls, base.lvl)])].filter(k => !GEAR.STARTDECK[cls].includes(k)), can = [...GEAR.STARTDECK[cls], ...MORE], out = [];
    const L = [['nothing', null, []], ...MORE.map(k => ['card ' + CARDS[k].n, null, [k]]), ...[...GEAR.linePool(cls, 'rule'), ...GEAR.linePool(cls, 'small'), ...GEAR.linePool(cls, 'word')].filter(k => !GEAR.PATCH[k] || can.includes(GEAR.PATCH[k].card)).map(k => [k + ' ' + GEAR.lineText(k), k, GEAR.PATCH[k] ? [GEAR.PATCH[k].card] : []])];
    const PR = {}; if (Z.CARDS) L.splice(1 + MORE.length);
    for (const [nm, k, must] of L) { if (must.length && CARDS[must[0]].ty === 'guard') continue; const h2 = wear(2); if (k) h2.gear.weapon.l = [k]; const p = (PR[k || nm] ??= bestPair(h2, must, 2)); let f = 0, w = 0, m = 0, s = 0; for (const t of TS) for (let i = 0; i < n; i++) { const h = wear(t); if (k) h.gear.weapon.l = [k]; h.deck = deckOf(h, p); const q = duel(h, t, i * 7 + t, p); m++; if (q) { w++; s += q; if (q < 3) f++; } } out.push([f / m, nm, p.join('+'), w / m, s / Math.max(1, w)]); }
    out.sort((a, b) => b[0] - a[0] || a[4] - b[4]); console.log('== ' + cls + ', boss fights alone: under 3 turns, won, turns'); for (const o of out.slice(0, +Z.TOP || 12)) console.log(pc(o[0], 1), pc(o[3], 1), o[4].toFixed(1).padStart(5), ' ', o[1], '|', o[2]);
  }
  process.exit(0);
}
console.log('class    choices'.padEnd(26) + 'bot    won by map'.padEnd(47) + 'boss turns by map'.padEnd(43) + 'under 3');
for (const cls of CLS) { const tot = {}; for (const a of [0, 1]) for (const b of [0, 1]) {
  const [p, q] = [GEAR.PICKS[cls][0][a], GEAR.PICKS[cls][1][b]];
  for (const who of ['think', 'pair']) {
    const W = [], BT = []; let fast = 0, all = 0, last = '';
    for (let i = 0; i < n; i++) {
      const h = newHero(cls); let must = [], ids = null, fell = 0;
      for (let j = 0; j < MAPS; j++) {
        while (h.cardPick) { const k = h.cardPick.find(k => k === p || k === q) || h.cardPick[0]; must.push(k); takeCard(h, k); ids = null; }
        if (who === 'pair') { ids ||= bestPair(h, must, Math.max(1, h.maxTier)); h.deck = deckOf(h, ids); last = ids.join('+'); } else h.deck = deckOf(h, must);
        const m = GEAR.might(h) + (fell ? 0 : 1.5), c = h.charts.filter(c => c.t <= m).sort((x, y) => y.t - x.t)[0] || EG.freeRun(h, 'm0'), M = EG.launch(h, { chart: c, lures: [] });
        seed(i * 77 + j * 5 + 1);
        const R = play(new Run(h, M), who, ids); fell = R.over === 'won' ? 0 : 1;
        (W[j] ??= [0, 0])[0]++; W[j][1] += !fell; if (!fell && !M.aim && M.tier <= 5) { (BT[j] ??= []).push(R.S.turn); all++; fast += R.S.turn < 3; }
        settle(h, R); const cp = h.cardPick; h.cardPick = null; T.live(h, {}); h.cardPick = cp;
      }
    }
    const z = (tot[who] ??= [0, 0, 0, 0]); z[0] += fast; z[1] += all; z[2] += W.reduce((s, x) => s + x[1], 0); z[3] += W.reduce((s, x) => s + x[0], 0);
    console.log((cls + '  ' + p + ', ' + q).padEnd(26) + who.padEnd(6) + W.map(x => pc(x[1], x[0])).join(' ') + '  ' + Array.from({ length: MAPS }, (_, j) => (BT[j] ? (BT[j].reduce((s, x) => s + x, 0) / BT[j].length).toFixed(1) : '-').padStart(4)).join(' ') + '  ' + pc(fast, all), who === 'pair' ? last : '');
  } }
  console.log('  ' + cls + ' in all: ' + Object.entries(tot).map(([k, z]) => `${k} won ${pc(z[2], z[3]).trim()}, bosses under 3 turns ${pc(z[0], z[1]).trim()} (${z[1]})`).join('; ')); }
