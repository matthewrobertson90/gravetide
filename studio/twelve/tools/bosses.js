// Each boss alone in his room (no companies before him), the same builds in this game and in an older one. node studio/twelve/tools/bosses.js [fights a boss=30] [tries=14]
// ROOT=/tmp/old: that game instead ; BOSS=ids ; TS=3,5,7,9,11,14 ; B=plans ; GAP=0 (2: he is two tiers over them) ; FAR=1: a player who keeps as far off as he can ; ALONE=1: no household ; E="..." (:: between several) tries a change ; V=1 every fight ; J=file for the figures ; HEROES=dir (grown by whichever game runs first: let the older one)
const Z = process.env, R = require('path').resolve(Z.ROOT || __dirname + '/../../..') + '/', fs = require('fs'), { C, hero } = require(R + 'studio/ten/tools/par.js'), T = require(R + 'studio/ten/tools/bot.js'), X = FT;
if (Z.E) Z.E.split('::').forEach(e => (0, eval)(e));
if (Z.ALONE) for (const k in BOSS) delete BOSS[k].house;
const [, , n = 30, tries = 14] = process.argv.map((x, i) => (i > 1 ? +x : x)), TS = (Z.TS || '3,5,7,9,11,14').split(',').map(Number), names = (Z.B || Object.keys(C.PLANS).join()).split(','), GAP = +(Z.GAP || 0), dir = (Z.HEROES || '/tmp/boss-heroes') + '/';
fs.mkdirSync(dir, { recursive: true });
const who = (nm, t) => { const f = dir + nm + t + '.json'; if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(hero(C.PLANS[nm], t, 7))); return JSON.parse(fs.readFileSync(f)); };
const pc = (a, b) => String(Math.round((a / Math.max(1, b)) * 100)).padStart(3) + '%', avg = L => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0), OUT = {};
const fight = (nm, t, b, i) => {
  const w = SHORE.lay({ tier: t + GAP, packs: 0, boss: b }, { seed: i * 7717 + 3 }), S = X.begin(GEAR.kit(who(nm, t)), w, i + 1), q = { nm, t, turns: 0, acts: 0, on: 0, life: 0, idle: 0, others: 0 };
  T.seed(i * 3 + 1);
  let g = 0;
  while (!S.over && g++ < 80) {
    if (S.quiet) { if (!T.walkOn(S)) break; continue; }
    if (S.me.hp < S.me.max * 0.3 && S.fl > 0) X.drink(S);
    S.ev = [];
    const id = (S.foes.find(e => e.boss) || {}).id, h0 = S.hurt;
    T.think(S, { tries });
    q.turns++;
    let on = 0;
    for (const e of S.ev) { if (e.t === 'blow' && e.id === id) q.acts++; if (e.t === 'hit' && e.id === 'me') { if (e.by === id) on = 1; else q.others += e.d; } }
    q.on += on;
    if (S.hurt <= h0) q.idle++;
  }
  q.won = S.over === 'won' ? 1 : 0; q.life = S.hurt / S.me.max; q.kills = S.kills;
  return q;
};
if (Z.FAR) { /* on his copies being far off is worth something to him, so he keeps away and still hits */ const st = X.end, cp = X.copy; X.copy = S => Object.assign(cp(S), { _far: 1 }); X.end = S => { st(S); const b = S._far && !S.over && S.foes.find(e => e.boss && e.hp > 0 && !e.slp); if (b) S.fl += Math.min(6, X.gap(b, S.me)) * 0.3; }; }
console.log((Z.ROOT || 'here') + ', gap ' + GAP + (Z.FAR ? ', from afar' : ''));
const all = [];
for (const b of (Z.BOSS || Object.keys(BOSS).join()).split(',')) {
  const L = [];
  for (let i = 0; i < n; i++) { const t = TS[i % TS.length], nm = names[(i * 7 + Math.floor(i / names.length) * 3) % names.length]; L.push(fight(nm, t, b, i)); if (Z.V) console.log(b, JSON.stringify(L[L.length - 1])); }
  const W = L.filter(q => q.won), tw = W.map(q => q.turns).sort((a, b) => a - b);
  OUT[b] = L; all.push(...L);
  console.log(b.padEnd(10), 'won', pc(W.length, L.length), 'turns', avg(tw).toFixed(1).padStart(4), 'median', tw[tw.length >> 1], `(${tw[0]} to ${tw[tw.length - 1]})`.padEnd(10), 'under 4', pc(tw.filter(x => x < 4).length, tw.length), 'over 9', pc(tw.filter(x => x > 9).length, tw.length), 'blows', avg(L.map(q => q.acts)).toFixed(1), 'turns he hits you', pc(avg(L.map(q => q.on)), avg(L.map(q => q.turns))), 'turns unhurt', pc(avg(L.map(q => q.idle)), avg(L.map(q => q.turns))), 'life', pc(avg(L.map(q => q.life)), 1), 'others fell', avg(L.map(q => q.kills - q.won)).toFixed(1));
}
{ const W = all.filter(q => q.won); console.log('all'.padEnd(10), 'won', pc(W.length, all.length), 'turns', avg(W.map(q => q.turns)).toFixed(1), 'life', pc(avg(all.map(q => q.life)), 1), '| won by class', Object.entries(all.reduce((o, q) => ((o[C.PLANS[q.nm].cls] ??= []).push(q.won), o), {})).map(([k, v]) => k + pc(avg(v), 1)).join(' '), '| turns', Object.entries(W.reduce((o, q) => ((o[C.PLANS[q.nm].cls] ??= []).push(q.turns), o), {})).map(([k, v]) => k + ' ' + avg(v).toFixed(1)).join(' ')); }
if (Z.J) fs.writeFileSync(Z.J, JSON.stringify(OUT));
