// What the game asks of a new character, one outing after another, when he does what the Next line says. For each outing: the Next line as he reads it, how strong he is against what it proposes, and every separate ask he meets on that visit to the harbour. For a trip on a shore (only where Next still sends him to one, before 14.0) what it holds up on the way.
// node studio/fourteen/tools/road.js [n characters=3] [outings=28] [quiet=0]   TRIES=10 how well the bot plays. ROAD=1: he reads every line and still only wins charts, so that two versions are compared at the same number of maps. It also runs in a tree of 13.1, to compare
const fs = require('fs'), vm = require('vm'), G = __dirname + '/../../../';
const { C } = require(G + 'studio/ten/tools/par.js'), { think, seed, walkOn } = require(G + 'studio/ten/tools/bot.js');
Object.assign(globalThis, require(G + 'endgame.js'), require(G + 'aims.js'), require(G + 'might.js'), require(G + 'open.js'), require(G + 'goal.js'), require(G + 'story.js'));
const E0 = require(G + 'engine.js');
Object.assign(globalThis, E0);
if (process.env.E) (0, eval)(process.env.E);
const [, , N = 3, MAX = 28, Q = 0] = process.argv, TRIES = +process.env.TRIES || 10, ROAD = +process.env.ROAD;
let q = 1;
Math.random = () => (q = (q * 48271) % 2147483647) / 2147483647;
// first.js wants a page. It gets one on which nothing is ever there (as in studio/ten/tools/opens.js), and the figures the town works out for it
const none = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { add() {}, remove() {}, toggle() {} } : none), set: () => true, apply: () => none });
const better = it => {
  const H = it.h, was = H ? h.hgear : h.gear, sl = H ? GEAR.kind(it) : GEAR.kind(it) === 'ring' ? (h.gear.ring1 && !h.gear.ring2 ? 'ring2' : 'ring1') : GEAR.kind(it), old = was[sl];
  return H ? (h.hand || h.cls === 'binder') && (!old || it.t > old.t) : GEAR.might({ ...h, gear: { ...h.gear, [sl]: it } }) > GEAR.might(h) + 0.05;
};
Object.assign(globalThis, {
  document: { querySelector: () => null, querySelectorAll: () => [], createElement: () => none, body: none },
  $: () => none, acts: {}, save() {}, sfx() {}, calm: () => true, HB: { S: {} }, setInterval: () => 0, h: null, uTup: better, uTworth: it => it.r > 2 || better(it),
  uHireDue: () => (h.cls !== 'binder' && !GUIDE.shut('hand') && h.lvl >= 3 && !h.hand ? 1 : 0)
});
vm.runInThisContext(fs.readFileSync(G + 'first.js', 'utf8').replace('var GUIDE', 'globalThis.GUIDE').replace("'use strict';", ''));
globalThis.C = null;
const NEW = !!GOAL.big, PL = Object.values(C.PLANS), tot = {}, by = {}, kinds = {}, gap = {};
const stage = (h, w) => (w.k === 'item' ? (w.it.r > 1 ? 'stop' : 'hang') : w.k === 'salt' ? 'salt' : w.k === 'rig' && w.r ? 'stop' : 'hang');
const fight = (R, T, auto) => {
  let g = 0;
  while (!R.over && g++ < 600) {
    const S = R.S;
    if (S.quiet) {
      if (T.home && T.home(R)) break;
      if (!auto(R)) break;
    } else {
      if (S.me.hp < S.me.max * 0.3) R.drink();
      think(S, { tries: TRIES });
      R._a = null;
      R.P?.after?.(R);
    }
    for (const e of S.ev)
      if (e.t === 'loot') {
        const k = stage(R.h, e.what);
        T[k] = (T[k] || 0) + 1;
        if (e.what.k !== 'salt') (T.what ??= []).push(e.what.k === 'item' ? (e.what.it.h ? 'hand' : 'own') + e.what.it.r : e.what.k);
      }
    S.ev.length = 0;
  }
};
// every separate thing the game asks for or points at before he sets out again. Each counts once, however often it is written
const asks = (x, r, goal, st) => {
  const L = [], add = (k, s) => L.push([k, s]);
  GUIDE.reveal();
  const shut = GUIDE.shut, nw = x.bag.filter(i => i.nw), worth = NEW ? nw.filter(uTworth) : nw;
  // the page after an outing
  const stuck = r?.rise || [], page = NEW ? GOAL.big(stuck).length : stuck.length, line = NEW ? !page && GOAL.back(stuck) : GOAL.back(stuck);
  if (line) add('line', `${line} (end of the map)`);
  for (const n of r?.notes || []) if (/mission|One more gives/i.test(n)) add('note', n);
  // the Next line, one after another
  if (x.pick?.length) add('pick', 'Choose a rig');
  if (worth.length && !shut('gear')) add('finds', `Look at ${worth.length} finds`);
  if (uHireDue()) add('hire', 'Hire somebody');
  if (treePoints(x) > 0 && !shut('tree')) add('tree', `Spend ${treePoints(x)} on the tree`);
  if (!shut('post') && LETTERS.some(l => (x.letters[l.id] || 0) >= l.need)) add('letters', 'Trade in a set of letters');
  if (goal) add('goal', goal.short);
  // before 14.0 the step was often an errand, and the page it led to had one more on it
  if (goal && (goal.p || goal.floor)) add('errand', 'which leads off the road');
  if ((goal?.hunt || goal?.p) && x.open?.ms && OPEN.stepText?.(x)) add('mission', OPEN.stepText(x));
  // what speaks up by itself in the harbour: one or two a visit
  const rose = x.rose && (NEW ? !shut('shore') && GOAL.big(x.rose.L.map(OPEN.rung)).length : 1);
  let spoke = 0;
  if (rose) { add('page', 'The sea goes back, a page'); spoke = 1; }
  if (rose || !NEW) x.rose = null;
  if (NEW && x.rose && !GOAL.big(x.rose.L.map(OPEN.rung)).length) x.rose = null;
  const tale = STORY.next(x), way = tale?.id === 'way';
  if (!(NEW && (spoke || way))) { const k = GUIDE.due(); if (k) { GUIDE.heard(k); add('card', 'New in the harbour: ' + k); spoke = 1; } }
  if (tale && !(NEW && spoke)) { STORY.told(x, tale); add('story', tale.n); }
  // dots
  if (!shut('shore') && OPEN.opens(x) && (NEW ? !st.saw : !(x.open?.hunt?.w || x.open?.hunt?.n))) add('dot', 'Open shore, new');
  st.saw ||= !shut('shore') && OPEN.opens(x);
  if (!shut('sound') && EG.sNodes.some(n => EG.sCan(x, n.id))) add('dot', 'Soundings to spend');
  // what the chart on Set out says would come up
  if (goal?.chart && / goes back /.test(GOAL.moveSay(x, goal.chart) || GOAL.winSay(x, goal.chart.t))) add('set', 'what this win brings up');
  return L;
};
for (let i = 0; i < +N; i++) {
  const p = PL[(i * 7 + 2) % PL.length];
  q = i * 7919 + 77;
  seed(i * 31 + 5);
  const x = (globalThis.h = Object.assign(E0.newHero(p.cls), {})), st = {};
  let n = 0, last = null;
  x.oaths ??= {};
  GUIDE.st(x).at = 0;
  C.grow(x, p);
  if (!+Q) console.log(`\n== ${p.cls}`);
  const use = () => {
    let w = 0;
    for (const it of x.bag.splice(0)) w += C.wear(x, p, it);
    while (x.pick?.length) {
      const L = x.pick, k = L.find(k => x.deck.some(c => (p.rigs[c] || []).includes(k))) || L[0];
      x.rigbag[k] = (x.rigbag[k] || 0) + 1;
      x.pick = null;
      x.picks = (x.picks || 0) + 1;
      if (x.owe) { x.owe--; const M = GEAR.rigChoice(x); if (M.length) x.pick = M; }
    }
    x.cardPick = null;
    if (!GUIDE.shut('post')) for (const l of LETTERS) if ((x.letters[l.id] || 0) >= l.need) x.letters[l.id] -= l.need;
    if (!GUIDE.shut('hand') && x.lvl >= 3 && x.cls !== 'binder' && !x.hand) { try { hire(x, 'bram'); } catch (e) {} }
    if (!GUIDE.shut('sound')) while (EG.sNodes.some(n => EG.sCan(x, n.id))) EG.sToggle(x, EG.sNodes.find(n => EG.sCan(x, n.id)).id);
    C.spend(x, p);
    C.grow(x, p);
    return w;
  };
  while (n++ < +MAX) {
    GOAL.ensure(x);
    // he looks after his things first, so what he is asked for is read before and after
    const g0 = x.st.maps ? GOAL.next(x) : null, A = x.st.maps ? asks(x, last, g0, st) : [], m = x.st.maps;
    use();
    GOAL.ensure(x);
    let g = x.st.maps ? GOAL.next(x) : null;
    if (ROAD && g && !g.chart) g = { ...g, hunt: 0, p: null, floor: 0, key: '', chart: GOAL.chartFor(x, Math.min(16, OPEN.sea(x) + 1)).c };
    const lv = x.lvl, s = MIGHT.s(x), kind = g ? (g.hunt ? 'hunt' : g.floor || g.key === 'stair' ? 'down' : g.p ? 'shore' : 'chart') : 'chart', S = g ? (g.chart ? EG.strength(g.chart) : g.S) : 1, word = MIGHT.word(x, S).n;
    if (m) { const b = (by[m] ??= { n: 0, a: 0, gap: 0 }); b.n++; b.a += A.length; b.gap += S - s; for (const [k] of A) if (m >= 5 && m <= 16) kinds[k] = (kinds[k] || 0) + 1; if (m >= 5 && m <= 16) gap[word] = (gap[word] || 0) + 1; }
    tot[kind] = (tot[kind] || 0) + 1;
    let say = '', r = null;
    if (kind === 'shore' || kind === 'hunt') {
      const m0 = Object.keys(x.open?.met || {}).length, M = OPEN.go(x, g.p);
      M.to = g.key || null;
      const R = new Run(x, M), T = { home: R => R.w.o.fights >= 5 };
      fight(R, T, R => OPEN.auto(R, {}));
      if (!R.over) { if (R.S.quiet) OPEN.home(R); else R.S.over = 'lost'; }
      r = OPEN.settle(x, R);
      say = `${r.won ? 'home' : 'fell'}, ${r.fights} fights, ${r.turns} turns, places new ${Object.keys(x.open?.met || {}).length - m0}, held up ${(T.stop || 0) + (T.hang || 0)} (${T.stop || 0} full stop), salt ${T.salt || 0}: ${(T.what || []).join(' ')}`;
      tot.trips = (tot.trips || 0) + 1;
      tot.held = (tot.held || 0) + (T.stop || 0) + (T.hang || 0);
      tot.stop = (tot.stop || 0) + (T.stop || 0);
    } else if (kind === 'down') {
      const f = g.floor || 1, d = DOWN.state(x);
      d.runs++;
      d.deep = Math.max(d.deep || 0, Math.max(3, f));
      for (const id in DOWN.PRIZES) if (DOWN.PRIZES[id].at <= d.deep) d.had[id] = 1;
      say = '(taken as done)';
    } else {
      const c = g?.chart || x.charts.sort((a, b) => a.t - b.t)[0], M = EG.launch(x, { chart: c, lures: [] }), R = new Run(x, M);
      fight(R, {}, R => (walkOn(R.S) ? (R.touch(), 1) : 0));
      if (!R.over) R.S.over = 'lost';
      r = settle(x, R);
      say = `${ATL[c.cid].n} ${c.t} ${r.won ? 'won' : 'fell'}, ${r.items.length} finds`;
      tot[r.won ? 'won' : 'lost'] = (tot[r.won ? 'won' : 'lost'] || 0) + 1;
    }
    last = r;
    if (!+Q) { console.log(`${String(n).padStart(2)} maps ${String(m).padStart(2)} lvl ${lv} str ${s} to ${S}, ${word} | ${g?.say || 'Set out'} | ${say}`); if (A.length) console.log(`     ${A.length} asks: ${A.filter(a => a[0] !== 'goal').map(a => a[1]).join('; ') || 'only the next step'}`); }
  }
}
console.log('\noutings ' + JSON.stringify(tot));
const B = Object.keys(by).map(Number), mean = (a, b) => { const L = B.filter(m => m >= a && m <= b), n = L.reduce((t, m) => t + by[m].n, 0); return n ? (L.reduce((t, m) => t + by[m].a, 0) / n).toFixed(1) : '-'; };
console.log('by maps won, asks a visit and how far what is next lies over him: ' + B.map(m => `${m}: ${(by[m].a / by[m].n).toFixed(1)} (${(by[m].gap / by[m].n).toFixed(1)})`).join('  '));
console.log(`between 5 and 16 maps: ${mean(5, 16)} asks a visit, of these ${JSON.stringify(kinds)}; what is next stands to him as ${JSON.stringify(gap)}`);
