// Finished builds that go too far: packs that are dead before anybody has struck, how many cards one turn can hold, turns without end. node studio/eleven/tools/runaway.js [maps a build=8] [tries=24]
// TS=13,16 (tier of the maps) GAP=0 ; B=plans, or SET=engine: every plan with the stones that give breath and cards back, level 50 ; E="T10.x=1" ; R=p_back,p_bell adds rules (powers of the way down) ; V=1 prints the longest turn of each
const { C, hero } = require('../../ten/tools/par.js'), B = require('../../ten/tools/bot.js'), X = FT, Z = process.env, fs = require('fs');
const [, , n = 8, tries = 24] = process.argv.map((x, i) => (i > 1 ? +x : x)), TS = (Z.TS || '13,16').split(',').map(Number), names = (Z.B || Object.keys(C.PLANS).join()).split(',');
if (Z.E) Z.E.split('::').forEach(e => (0, eval)(e));
const ENG = ['bkill', 'ckill', 'cthird', 'cempty', 'mkill', 'keep2', 'czero', 'save'], OWN = { reaver: ['bdraw', 'bspread', 'ydraw', 'yring', 'slam'], pyre: ['kdraw', 'catch', 'kfirst'], storm: ['sbreath', 'skill', 'arc', 'sthird'], stalker: ['pdraw', 'pspread', 'wback', 'wkill'], binder: ['hbreath', 'second', 'hword', 'hkill'] };
const FX = (nm, t, i) => { const d = (Z.TMPDIR || '/tmp') + '/mid-heroes/'; fs.mkdirSync(d, { recursive: true }); const f = d + nm + t + '_' + i + '.json'; if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(hero(C.PLANS[nm], t, i + 1))); return JSON.parse(fs.readFileSync(f)); };
// a player who goes on as long as there is anything to gain: whole turns of up to 40 acts, not 9
B.BOT.spy = (S, o) => {
  o.fight(S);
  const t = S.turn; let best = null, bv = -1e9;
  for (let k = 0; k < o.tries; k++) {
    const N = X.copy(S), seq = [];
    for (let g = 0; g < 40 && !N.over && !N.quiet; g++) { const L = B.acts(N, {}), H = L.filter(a => a[0] === 1); if (!L.length || (!H.length && B.r() < 0.5) || B.r() < 0.02) break; const a = B.any(H.length && B.r() < 0.8 ? H : L); if (!B.doit(N, a)) break; seq.push(a); }
    if (!N.over && !N.quiet) X.end(N);
    const v = B.worth(N);
    if (v > bv) { bv = v; best = seq; }
  }
  S.ev = [];
  for (const a of best) { if (S.over || S.quiet) break; B.doit(S, a); }
  if (!S.over && !S.quiet) X.end(S);
  o.after(S, t, S.ev);
};
const all = [];
for (const nm of names) {
  const P = C.PLANS[nm], q = { nm, f: 0, first: 0, un: 0, won: 0, m: 0, max: 0, sum: 0, t: 0, long: '', capped: 0 };
  for (const t of TS) for (let j = 0; j < n; j++) {
    const i = (j % 4) * 3 + 1, h = FX(nm, t, i);
    if (Z.SET === 'engine') { h.lvl = 50; h.tree = [h.tree[0]]; C.grow(h, { ...P, tree: [...OWN[P.cls], ...ENG, ...P.tree] }); for (const c of h.deck) h.rigs[c] = ['back', ...(h.rigs[c] || [])].filter((r, k, L) => L.indexOf(r) === k && RIGS[r].ok(FT.make(c, []))).slice(0, 3); }
    C.setSeed(j * 1009 + t * 131);
    const w = C.map(h, Math.max(1, t + +(Z.GAP || 0)));
    let F = null;
    const done = () => { if (F) { q.f++; q.first += F.t <= 1; q.un += !F.hit; } F = null; };
    // each turn: how many cards were played, and whether anybody of theirs struck in this fight
    const R = B.run(GEAR.kit(h, Z.R ? { r: Object.fromEntries(Z.R.split(',').map(k => [k, 1])) } : undefined), w, j + t, { who: 'spy', tries, fight: S => { if (S.turn === 1) { done(); F = { t: 1, hit: 0 }; } F.t = S.turn; }, after: (S, turn, L) => { const k = L.filter(e => e.t === 'card').length; q.t++; q.sum += k; if (k > q.max) { q.max = k; q.long = L.filter(e => e.t === 'card').map(e => e.id).join(' '); } if (k >= 25) q.capped++; if (F && L.some(e => e.t === 'theirs')) F.hit = 1; } });
    done();
    q.m++;
    q.won += R.won;
  }
  all.push(q);
  console.log(nm.padEnd(10), 'won', String(Math.round((q.won / q.m) * 100)).padStart(3) + '%', 'fights', String(q.f).padStart(3), 'over before anybody acts', String(Math.round((q.un / q.f) * 100)).padStart(3) + '%', 'cards a turn', (q.sum / q.t).toFixed(1), 'most', q.max, Z.V ? '| ' + q.long : '');
}
