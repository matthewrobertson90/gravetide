// Are the rooms of the bosses sound: nine by nine, his body can walk nearly everywhere and down to the door, nobody sleeps on anybody, what is promised is there. node studio/twelve/tools/rooms.js
Object.assign(globalThis, require('../../../shore10.js')); let bad = 0; const no = (...a) => (bad++, console.log(...a));
SHORE.ROOMS.forEach((T, i) => { if (T.length !== 9 || T.some(r => r.length !== 9)) no('size', i, T.map(r => r.length)); });
for (const boss in BOSS) for (const tier of [1, 2, 3, 4, 5, 9, 14]) for (let i = 0; i < 40; i++) {
  const w = SHORE.lay({ tier, packs: 1, boss }, { seed: i * 7717 + tier }), P = w.packs[0], [b, ...L] = P.mem, H = BOSS[boss].house, S = { w, top: 0, col: 0, me: { hp: 0 }, pals: [], foes: [] }, id = boss + ' ' + tier + ' ' + i;
  if (b.k !== boss || !P.boss) no(id, 'not first'); if (L.length !== (tier < 5 ? 0 : H.by.length) || P.waves.length !== (tier < 5 ? 0 : 1)) no(id, 'household', L.length, P.waves.length);
  const own = FT.cellsOf({ ...b, s: 2 }), all = [...own, ...L.map(m => [m.y, m.c]), ...w.kegs.filter(k => k[0] < 9)].map(String); if (new Set(all).size !== all.length || all.some(p => { const [y, c] = p.split(','); return [1, 2, undefined].includes(w.g[y]?.[c]); })) no(id, 'on top of each other');
  if (tier > 4 && w.hatch.filter(h => h[0] < 9).length < 2) no(id, 'hatches');
  const ok = (y, c) => FT.cellsOf({ y, c, s: 2 }).every(([a, d]) => a >= 0 && a < 9 && d >= 0 && d < 9 && ![1, 2].includes(w.g[a][d]) && !w.kegs.some(k => k[0] === a && k[1] === d)), seen = { [b.y * 9 + b.c]: 1 }, q = [[b.y, b.c]]; let can = 0; for (let y = 0; y < 8; y++) for (let c = 0; c < 8; c++) can += ok(y, c);
  for (const [y, c] of q) for (const [p, r] of FT.DIR) if (ok(y + p, c + r) && !seen[(y + p) * 9 + c + r]) { seen[(y + p) * 9 + c + r] = 1; q.push([y + p, c + r]); } if (q.length < can * 0.9 || q.length < 24 || !q.some(p => p[0] === 7)) no(id, 'he cannot walk', q.length, can);
  const n = v => w.g.slice(0, 9).flat().filter(x => x === v).length, R = BOSS[boss].room || {}; if (n(1) < (R.rock || 0) || n(2) < (R.deep || 0)) no(id, 'promise');
}
console.log(bad ? bad + ' wrong' : 'all well');
