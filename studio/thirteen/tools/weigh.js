// One pass, everything that is asked of the balance of 13.0. It plays maps with a careful bot and writes one line of JSON a map; `sum` reads them. So a change can be compared map by map, on the same heroes, maps and luck.
// play: OUT=file [TAG=name] [TRY="..." (:: between several)] [ROOT=/tmp/old] [B=plans] [TS=5,9,13,16] [GAP=0,-2] [J=0,1 which maps] [DEEP=0.1 share of turns played on] [TRIES=40] [SEEDS=4 play-outs that judge; with 16 the noise is about a third] node --max-semi-space-size=64 studio/thirteen/tools/weigh.js
// sum:  node studio/thirteen/tools/weigh.js sum file [V=1 by class and tier] [CURVE=won,life,real one line each, by tier] [BASE=tag: differences from it, on the maps both have]
// WHO=planned | default: the players of builds.js, with as many maps behind them as its yardstick says, on its maps and luck (that is how 13.0 was calibrated). Without WHO: characters grown until their strength is that of the tier, on the maps and luck of classes.js (12.1 was judged so)
// SKILL=careful (40 lines a turn) | ordinary (12) | careless (bot.js: attacks first, one look before he would die). LITE=1: without the questions about the Din, quicker
// HEROES=folder keeps them: one for each version of the characters
// real choice  (every turn, one turn ahead) two lines worth taking, and the one that does most costs 5% of his life or more over the safest: hit or be safe, not both. choice.js explains the rest: calm, solved
// trade        (some turns, three turns ahead) the gentler line saved him 5% of his life or more, and was behind in work for it. better: it saved him as much and was behind in nothing. greed: neither, doing the most was right
// differs      (3 turns in 10, or every one with ALL=1) with the Din switched off he would have played another line, and that one costs him 2% of his life or more with it on. back: the one he plays is quieter. fill: louder, on purpose. fDiffers fBack fFill fCame fTook: the share of fights in which it happened at least once (use ALL=1)
// came found took: how often the Listener came, found him and how many it swallowed, a map. cost: life the Din took from him a map, its share of their blows counted in
//              The gentler line is picked on one set of play-outs and judged on another. greed.js did both on the same ones, and so took luck for skill. noise: how often the same line, judged twice, seems to save him 5% against itself
const Z = process.env, fs = require('fs');
const mean = L => L.reduce((a, b) => a + b, 0) / Math.max(1, L.length);
if (process.argv[2] === 'sum') {
  const rows = fs.readFileSync(process.argv[3], 'utf8').trim().split('\n').map(JSON.parse), CN = { reaver: 'Tallyman', pyre: 'Wrecklight', storm: 'Steeplejack', stalker: 'Smuggler', binder: 'Wakekeeper' }, id = r => [r.nm, r.t, r.gap, r.j].join();
  /* a share of turns has its error from map to map, not from turn to turn */
  const ratio = (R, a, b) => { const A = R.map(a), B = R.map(b), sb = B.reduce((x, y) => x + y, 0) || 1, v = A.reduce((x, y) => x + y, 0) / sb, n = R.length; return [v * 100, n > 1 ? (Math.sqrt((A.reduce((s, x, i) => s + (x - v * B[i]) ** 2, 0) * n) / (n - 1)) / sb) * 100 : 0]; };
  const one = () => 1, F = { won: [r => r.won, one], life: [r => r.hurt, one], turns: [r => r.turns / 100, one], calm: [r => r.calm, r => r.n], solved: [r => r.solved, r => r.n], real: [r => r.real, r => r.n], price: [r => r.price, r => r.real], greed: [r => r.dn - r.trade - r.better, r => r.dn], trade: [r => r.trade, r => r.dn], better: [r => r.better, r => r.dn], noise: [r => r.noise, r => r.nn], bossT: [r => (r.bw ? r.bt / 100 : 0), r => r.bw], bossL: [r => r.bh, r => r.bm], ail: [r => r.dA, r => 1 - r.won], cards: [r => r.cards / 100, r => r.n], din: [r => r.din / 100, r => r.n], came: [r => r.rise / 100, one], found: [r => r.found / 100, one], took: [r => (r.took || 0) / 100, one], cost: [r => r.hit || 0, one], differs: [r => r.differs || 0, r => r.en || 0], back: [r => r.back || 0, r => r.en || 0], fill: [r => r.fill || 0, r => r.en || 0], ...Object.fromEntries(['fDiffers', 'fBack', 'fFill', 'fCame', 'fTook'].map((k, i) => [k, [r => (r.F || []).reduce((a, f) => a + f[i], 0), r => (r.F || []).length]])) };
  const line = (k, R) => k.padEnd(24) + String(R.length).padStart(4) + Object.entries(F).map(([f, [a, b]]) => { const [v, e] = ratio(R, a, b); return ' ' + f + ' ' + (['turns', 'bossT', 'cards', 'din', 'came', 'found', 'took'].includes(f) ? v.toFixed(1) : v.toFixed(0) + (Z.E === '0' ? '' : '±' + e.toFixed(0))); }).join('');
  const by = (R, f) => R.reduce((o, r) => ((o[f(r)] ??= []).push(r), o), {}), T = by(rows, r => r.tag);
  if (Z.CURVE) { /* by tier: won, then life lost, real choice, turns, and turns and life lost at the boss */
    const ts = [...new Set(rows.map(r => r.t))].sort((a, b) => a - b); console.log(''.padEnd(30) + ts.map(t => String(t).padStart(5)).join('') + '    all');
    for (const tag in T) for (const [g, R] of Object.entries(by(T[tag], r => r.gap)).sort((a, b) => b[0] - a[0])) for (const f of Z.CURVE.split(',')) console.log(`${tag} ${+g ? g : ''} ${f}`.padEnd(30) + [...ts.map(t => R.filter(r => r.t === t)), R].map(Q => { const v = ratio(Q, ...F[f])[0]; return (Q.length ? ['turns', 'bossT', 'found', 'came', 'took'].includes(f) ? v.toFixed(1) : v.toFixed(0) : '-').padStart(5); }).join('') + '  (' + R.length + ')');
    return;
  }
  for (const tag in T) for (const [g, R] of Object.entries(by(T[tag], r => r.gap)).sort((a, b) => b[0] - a[0])) {
    console.log(line(tag + ' gap ' + g, R));
    if (Z.V) for (const f of [r => CN[r.cls], r => 'tier ' + String(r.t).padStart(2), ...(Z.V > 1 ? [r => r.nm] : [])]) for (const [k, Q] of Object.entries(by(R, f)).sort()) console.log(line('    ' + k, Q));
    if (Z.BASE && Z.BASE !== tag) { const O = new Map((T[Z.BASE] || []).map(r => [id(r), r])), P = R.filter(r => O.has(id(r))); console.log('    against ' + Z.BASE + ' (' + P.length + ')', Object.entries(F).slice(0, 14).map(([f, [a, b]]) => { const d = ratio(P, a, b)[0] - ratio(P.map(r => O.get(id(r))), a, b)[0], J = []; for (let i = 0; i < P.length; i++) { const Q = P.filter((_, x) => x !== i); J.push(ratio(Q, a, b)[0] - ratio(Q.map(r => O.get(id(r))), a, b)[0]); } const m = mean(J), se = Math.sqrt(((P.length - 1) / P.length) * J.reduce((s, x) => s + (x - m) ** 2, 0)); return f + ' ' + (d > 0 ? '+' : '') + d.toFixed(['turns', 'bossT'].includes(f) ? 1 : 0) + '±' + se.toFixed(['turns', 'bossT'].includes(f) ? 1 : 0); }).join(' ')); }
  }
  return;
}
const R = require('path').resolve(Z.ROOT || __dirname + '/../../..') + '/', { C, hero } = require(R + 'studio/ten/tools/par.js'), T = require(R + 'studio/ten/tools/bot.js'), X = FT;
if (Z.TRY) Z.TRY.split('::').forEach(e => (0, eval)(e));
const SK = Z.SKILL || 'careful', tries = +Z.TRIES || { careful: 40, ordinary: 12 }[SK] || 1, DEEP = +(Z.DEEP ?? 0.1), TS = (Z.TS || '5,9,13,16').split(',').map(Number), names = (Z.B || Object.keys(C.PLANS).join()).split(','), GAPS = (Z.GAP || '0').split(',').map(Number), JS = (Z.J || '0').split(',').map(Number), dir = (Z.HEROES || '/tmp/weigh-heroes') + '/', U = Z.WHO && require(R + 'studio/thirteen/tools/builds.js'), PL = Object.keys(C.PLANS), sdOf = (nm, j) => j * 31 + PL.indexOf(nm) + 1;
fs.mkdirSync(dir, { recursive: true });
const who = (nm, t, i) => { const f = dir + nm + t + '_' + i + '.json'; if (!fs.existsSync(f)) { const s = JSON.stringify(hero(C.PLANS[nm], t, i + 1)); fs.writeFileSync(f + process.pid, s); fs.renameSync(f + process.pid, f); } return JSON.parse(fs.readFileSync(f)); };
const life = (nm, t, j) => { const f = `${dir}${Z.WHO}_${nm}_${j}.json`; if (!fs.existsSync(f)) { const s = JSON.stringify(U.life(Z.WHO, nm, sdOf(nm, j), 16)); fs.writeFileSync(f + process.pid, s); fs.renameSync(f + process.pid, f); } return JSON.parse(fs.readFileSync(f))[t]; };
const left = S => { let v = 0; for (const e of S.foes) if (e.hp > 0 && !e.slp && !e.prop) v += e.hp / S.L + 4; for (const w of S.waves) for (const k of w.ks) v += 4 + (k.u ? k.u.hp / S.L : FOES[k.k || k].hp * (k.x || w.x || 1)); return v; };
const owed = S => ['burn', 'poison', 'bleed'].reduce((a, k) => a + (S.me.st[k] || 0), 0);
const on = (S, L0, l, seeds) => { let loss = 0, work = 0; for (const z of seeds) { const N = X.copy(l.N); N.ev = []; T.seed(z); for (let k = 0; k < 2 && !N.over && !N.quiet; k++) T.think(N, { tries: 9 }); loss += N.over === 'lost' ? 1 : Math.min(1, Math.max(0, N.hurt - S.hurt) / S.me.max); work += N.over === 'won' || N.quiet ? L0 : L0 - left(N); } return { loss: loss / seeds.length, work: work / seeds.length }; };
for (const j of JS) for (const gap of GAPS) for (const nm of names) for (const t of TS) {
  if (t + gap < 1) continue;
  const i = U ? sdOf(nm, j) : j * 3 + 1, h = U ? life(nm, t, j) : who(nm, t, i); C.setSeed(i * 1009 + t * 131);
  const w = C.map(h, t + gap), q = { tag: (Z.TAG || 'x') + (U ? ' ' + Z.WHO : '') + (Z.SKILL ? ' ' + SK : ''), might: +GEAR.might(h).toFixed(1), nm, cls: h.cls, t, gap, j, n: 0, calm: 0, solved: 0, real: 0, price: 0, hit: 0, took: 0, en: 0, differs: 0, back: 0, fill: 0, dn: 0, trade: 0, better: 0, nn: 0, noise: 0, cards: 0, din: 0, rise: 0, found: 0, bm: 0, bh: 0, bt: 0, bw: 0, trip: 0, F: [], shape: {} };
  let k = 0, coin = i * 7 + t * 13 + 1;
  let still = -1;
  /* what a turn did to him, whoever played it: called before, and what it gives back after */
  const done = S => {
    const boss = X.awake(S).some(e => e.boss), turn = S.turn, h0 = S.hurt, aw = X.awake(S).length, M = S.me.max;
    if (turn <= 1 || !q.F.length) q.F.push([0, 0, 0, 0, 0]); /* this fight: another line, held back, filled it, it came, it swallowed somebody */
    const f = q.F[q.F.length - 1];
    return () => {
      const H = (S.hurt - h0) / M, z = (q.shape[(boss ? 'b' : 'c') + Math.min(turn, 8)] ??= [0, 0, 0, 0]);
      z[0]++; z[1] += H; z[2] += aw; z[3] += S.ev.some(e => e.t === 'blow') ? 0 : 1;
      if (boss) { q.bm = 1; q.bh += H; q.bt++; }
      if (still >= 0) q.hit += (S.hurt - still) / M;
      for (const e of S.ev) { if (e.t === 'die' && e.why === 'din') { q.took++; f[4] = 1; } if (e.t === 'rising') { q.rise++; f[3] = 1; } if (e.t === 'hit' && e.id === 'me' && e.by === 'din') q.found++; if (e.t === 'trip' && S.foes.find(f => f.id === e.id)?.boss) q.trip++; }
      if (S.over === 'lost') { const e = S.ev.filter(e => e.id === 'me' && (e.t === 'tick' || e.t === 'hit')).pop(); q.dA = e?.t === 'tick' && e.k !== 'debt' ? 1 : 0; q.by = S.by; }
      if (S.over === 'won' && boss) q.bw = 1;
    };
  };
  T.BOT.weigh_ = S => {
    const see = done(S);
    if (SK === 'careless') return S.ev = [], q.n++, T.BOT.careless(S), see();
    const L0 = left(S), M = S.me.max, L = [], h0 = S.hurt;
    for (let i = 0; i < tries; i++) {
      const N = X.copy(S), seq = [], only = i < tries / 10;
      for (let g = 0; g < 9 && !N.over && !N.quiet; g++) {
        const A = T.acts(N, only ? { nostep: 1, only: ['hit', 'set'], nosig: 1 } : {});
        if (!A.length || T.r() < (only ? 0.02 : 0.1)) break;
        let a = T.any(A); if (!a[0] && T.r() < 0.5) a = T.any(A);
        if (!T.doit(N, a)) break; seq.push(a);
      }
      T.clear?.(N, seq);
      const d1 = N.rise ? 0 : N.din || 0;
      if (!N.over && !N.quiet) X.end(N);
      L.push({ N, seq, din: d1, v: T.worth(N) - seq.length * 0.03, gain: N.over === 'won' || N.quiet ? L0 : L0 - left(N), price: N.over === 'lost' ? 1 : Math.max(0, S.me.hp - N.me.hp + Math.max(0, owed(N) - owed(S))) / M });
    }
    const best = L.reduce((a, b) => (b.v > a.v ? b : a)), top = L.reduce((a, b) => (b.gain > a.gain + 0.01 * L0 || (b.gain > a.gain - 0.01 * L0 && b.price < a.price) ? b : a)), safe = L.reduce((a, b) => (b.price < a.price - 0.005 || (b.price < a.price + 0.005 && b.gain > a.gain) ? b : a));
    const A = X.ahead(S), th = A.dead ? 1 : Math.max(0, A.me) / M, d = top.price - safe.price;
    q.n++;
    const f = q.F[q.F.length - 1];
    if (th < 0.05) q.calm++; else if (top.price < 0.02) q.solved++; else if (d >= 0.05 && top.gain > safe.gain + 0.03 * L0) { q.real++; q.price += d; }
    coin = (coin * 48271) % 2147483647;
    if ((coin % 1000) / 1000 < DEEP) {
      const keep = T.r() * 1e6 | 0, G = L.slice().sort((a, b) => b.gain - a.gain || b.v - a.v), hi = G[0], P = [];
      if (best !== hi) P.push(best);
      for (const f of [0.85, 0.6, 0.3]) { const K = G.filter(l => l.gain <= hi.gain * f + 1e-9 && l !== hi && !P.includes(l)); if (K.length) P.push(K.slice(0, 10).reduce((a, b) => (b.v > a.v ? b : a))); }
      q.dn++;
      if (P.length) {
        const sa = [keep + 1, keep + 2], SN = +Z.SEEDS || 4, many = k => Array.from({ length: SN }, (_, i) => keep + k + i), sb = many(3), c = P.map(l => [on(S, L0, l, sa).loss, l]).sort((a, b) => a[0] - b[0])[0][1], a = on(S, L0, hi, sb), b = on(S, L0, c, sb);
        if (b.loss < a.loss - 0.05) b.work >= a.work - 0.05 * L0 ? q.better++ : q.trade++;
        if (Z.NOISE) { const z = on(S, L0, hi, many(3 + SN)); q.nn++; if (z.loss < a.loss - 0.05) q.noise++; }
      }
      T.seed(keep + 11 + (+Z.SEEDS || 4) * 2);
    }
    /* the same lines with the Din switched off: would he have played another? ignored: what that line really costs him with it on, in shares of his life */
    const mute = () => { const N = X.copy(S); N.nodin = 1; N.din = 0; N.rise = null; return N; };
    still = -1;
    coin = (coin * 48271) % 2147483647;
    if (X.loud?.(S) && !Z.LITE && (Z.ALL || coin % 10 < 3)) {
      q.en++;
      let o = null, ov = -1e9;
      for (const l of L) { const N = mute(); for (const a of l.seq) if (N.over || N.quiet || !T.doit(N, a)) break; if (!N.over && !N.quiet) X.end(N); const v = T.worth(N) - l.seq.length * 0.03; if (v > ov) { ov = v; o = l; } if (l === best) still = N.hurt; }
      if (o !== best && (best.v - o.v) / ((1.5 * M) / S.B) >= 0.02) { q.differs++; f[0] = 1; if (best.din < o.din || (S.rise && best.gain < o.gain)) { q.back++; f[1] = 1; } else if (best.din > o.din || best.N.rise && !o.N.rise) { q.fill++; f[2] = 1; } }
    }
    S.ev = [];
    for (const a of best.seq) { if (S.over || S.quiet) break; if (a[0] === 1) q.cards++; T.doit(S, a); }
    q.din += S.din || 0;
    if (!S.over && !S.quiet) X.end(S);
    see();
  };
  const O = T.run(GEAR.kit(h), w, i + t, { who: 'weigh_', tries });
  Object.assign(q, { won: O.won ? 1 : 0, hurt: O.S.hurt / O.S.me.max, turns: O.turns, low: O.low }); q.dA ??= 0; q.hit *= q.n / Math.max(1, q.en);
  const s = JSON.stringify(q) + '\n'; Z.OUT ? fs.appendFileSync(Z.OUT, s) : process.stdout.write(s);
}
