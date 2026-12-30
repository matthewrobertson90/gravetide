// The tree of 15.0 without a screen: how it lies, and trees from before it walked again. node tests/tree15.js [trees=2000]
// tree140.json is the tree of 14.1: start, and of each stone kind, place, rule, amount and what it touched
const SEED = +(process.env.SEED || Date.now() % 1e6); { let a = SEED >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; process.on('exit', c => c && console.log('SEED=' + SEED + ' to see it again')); }
Object.assign(globalThis, require('../endgame.js'), require('../engine.js'), require('../might.js'), require('../people.js')); setRng(Math.random);
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c && ++bad < 25) console.log('BAD', m); return c; }, js = x => JSON.parse(JSON.stringify(x)), J = JSON.stringify, OLD = require('./tree140.json'), T = GEAR.TREE, N = +(process.argv[2] || 2000), any = L => L[Math.floor(Math.random() * L.length)];

// ---------- how it lies ----------
ok(T.every((q, i) => q.id === i && q.adj.length && !q.off && q.adj.every(a => T[a].adj.includes(i))), 'numbers and roads');
for (const cls in CLASSW) {
  const s = GEAR.START[cls], d = new Map([[s, 0]]), q = [s]; while (q.length) { const x = q.shift(); for (const a of T[x].adj) if (!d.has(a) && T[a].k !== 'start') { d.set(a, d.get(x) + 1); q.push(a); } }
  ok(d.size === T.length - 4, cls + ' can reach every stone'); ok(T[s].adj.length === 3 && new Set(T[s].adj.map(i => T[i].w)).size === 3 && T[s].adj.every(i => CLASSW[cls].includes(T[i].w)), cls + ' has his three places at the door');
  const G = CLASSW[cls].map(w => d.get(T.find(q => q.k === 'great' && !q.cross && q.w === w).id)), X = T.filter(q => q.cross && CROSS.find(c => c.id === q.cross).cls === cls).map(q => d.get(q.id));
  ok(new Set(G).size === 1 && G[0] === 5, `${cls}: the great stones cost ${G}`); ok(X.length === 3 && X.every(v => v <= 6), `${cls}: the crossings cost ${X}`); ok(T.filter(q => q.k === 'great' && d.get(q.id) <= 6).length === 6, cls + ' has six great stones near him');
  for (const c of CROSS.filter(c => c.cls === cls)) { const x = T.find(q => q.cross === c.id); ok(x.r === c.r && RULES[c.r].cross === c.id && RULES[c.r].great && x.adj.length === 2 && J(x.adj.map(i => T[T[i].adj.find(a => a !== x.id && !T[a].road)].w).sort()) === J([c.a, c.b].sort()), c.id + ' lies between its two places'); }
}
for (const a of T) for (const b of T) if (a.id < b.id && Math.hypot(a.x - b.x, a.y - b.y) < ({ small: 15, stone: 38, great: 92, start: 42 })[a.k] + ({ small: 15, stone: 38, great: 92, start: 42 })[b.k]) ok(0, `stones ${a.id} and ${b.id} lie on each other`);

// ---------- trees from before ----------
const grow = (cls, k) => { const t = [OLD.start[cls]], home = OLD.T[t[0]][4].map(i => OLD.T[i][1])[0]; const wide = Math.random(); while (t.length <= k) { const C = [...new Set(t.flatMap(i => OLD.T[i][4]))].filter(i => !t.includes(i) && OLD.T[i][0] !== 'start'); if (!C.length) break; const near = C.filter(i => OLD.T[i][1] === home || OLD.T[i][1] === OLD.T[t.at(-1)][1]), rule = C.filter(i => OLD.T[i][2]); t.push(any(Math.random() > wide && near.length ? near : Math.random() < .5 && rule.length ? rule : C)); } return t; };
const great = L => L.filter(i => T[i].k === 'great').length, rules = L => new Set(L.map(i => T[i].r).filter(Boolean)), sum = { had: 0, kept: 0, g: 0, gk: 0, free: 0, pts: 0 };
for (let i = 0; i < N; i++) {
  const cls = any(Object.keys(CLASSW)), k = 1 + Math.floor(Math.random() ** 1.5 * 40), old = grow(cls, k), w = `tree ${i}, ${cls}, ${old.length - 1} points`, t = GEAR.rewalk(old);
  ok(t[0] === old[0] && new Set(t).size === t.length, w + ': starts where he starts'); ok(t.length <= old.length, `${w}: ${t.length - 1} used`); ok(GEAR.whole(t), w + ' hangs together'); ok(t.slice(1).every((x, j) => T[x].adj.some(a => t.slice(0, j + 1).includes(a))), w + ': each stone touches one before it'); ok(t.slice(1).every(x => T[x].k !== 'start'), w + ' goes through nobody’s door');
  // the great ones first: one that is missing would not have been in reach of the points, whatever else had been left out
  const H = rules(old), A = rules(t), kept = [...H].filter(r => A.has(r)), Go = old.filter(x => T[x].k === 'great'), G1 = Go.filter(x => t.includes(x)); sum.had += H.size; sum.kept += kept.length; sum.g += Go.length; sum.gk += G1.length; sum.pts += old.length - 1; sum.free += old.length - t.length;
  if (Go.length) { const only = GEAR.rewalk([old[0], ...Go, ...Array(old.length - 1 - Go.length).fill(-1)]); ok(great(only) <= G1.length, `${w}: ${G1.length} great stones, ${great(only)} if nothing else were asked for`); if (old.length > 6) ok(G1.length || Go.every(x => GEAR.rewalk([old[0], x, ...Array(old.length - 2).fill(-1)]).length === 1), w + ' lost its only great stone though the points reach'); }
  if (i % 4) continue;
  // the whole way: a save, with builds he keeps
  const h = newHero(cls); h.lvl = old.length; h.maxTier = 5; h.tree = old.slice(); h.builds = [{ n: 'a', tree: grow(cls, k), deck: h.deck.slice(), rigs: {}, gear: {}, hand: null, oaths: [] }, { n: 'b', tree: old.slice(), deck: h.deck.slice(), rigs: {}, gear: {}, hand: null, oaths: [] }]; const nb = h.builds.map(b => b.tree.length); if (i % 8) delete h.tv; else h.tv = 3;
  const m = mendHero(js(h)), a = J([m.tree, m.builds, m.tnew, m.tv]); ok(m.tv === 15 && m.tnew === 1, w + ': the save knows and he is told'); ok(GEAR.whole(m.tree) && m.tree.length <= old.length && GEAR.points(m) >= 0 && GEAR.points(m) === m.lvl - m.tree.length, w + ': the points that are over are free'); m.builds.forEach((b, j) => ok(GEAR.whole(b.tree) && b.tree.length <= nb[j], `${w}: build ${j}`)); ok(J(m.builds[1].tree) === J(m.tree), w + ': the build he has on goes the same way');
  const z = mendHero(js(m)); ok(J([z.tree, z.builds, z.tnew, z.tv]) === a, w + ' mended twice'); delete z.tnew; ok(!('tnew' in mendHero(js(z))), w + ' is told once');
}
for (const cls in CLASSW) { const h = mendHero(js(newHero(cls))); ok(!h.tnew && h.tv === 15, cls + ', new, is told nothing'); h.lvl = 12; for (let i = 0; i < 11; i++) h.tree.push(any(T.filter(q => GEAR.canTake(h, q.id))).id); ok(J(mendHero(js(h)).tree) === J(h.tree) && !mendHero(js(h)).tnew, cls + ': a tree of today stays as it is'); const o = newHero(cls); delete o.tv; ok(!mendHero(js(o)).tnew, cls + ' from before without a stone is told nothing'); }

// ---------- what the places say of themselves ----------
{ const h = newHero('reaver'); h.lvl = 30; const at = r => T.find(q => q.r === r).id; h.tree = GEAR.rewalk([h.tree[0], at('spike'), at('bdraw'), ...Array(27).fill(-1)]); const K = GEAR.kit(h), L = GEAR.near(K), x = L.find(q => q.q.w === 'x_wall_ledger'); ok(x && !x.q.g && x.st === 1, 'a crossing between two places he has begun is one of the nearest: ' + J(L.map(q => [q.q.w, q.st, q.cd])));
  for (const c of CROSS) { ok(/TODO|\w/.test(c.n), c.id); for (const both of [true, false]) ok(!/undefined/.test(GEAR.asksFor({ w: c.id, cross: 1, both, kinds: both ? [c.a, c.b] : [c.a] })), 'what ' + c.id + ' wants'); ok(GEAR.asksFor({ w: c.id, cross: 1, both: false, kinds: [c.a] }) === WORKS[c.b].c, c.id + ' asks for the kind that is missing'); } }
console.log(`of ${sum.had} rules ${Math.round(sum.kept / sum.had * 100)}% kept, of ${sum.g} great stones ${Math.round(sum.gk / sum.g * 100)}%, ${Math.round(sum.free / sum.pts * 100)}% of the points free`); console.log(n + ' checks ' + (bad ? bad + ' failed' : 'all well')); process.exit(bad ? 1 : 0);
