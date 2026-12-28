// Does it pay to hold back? choice.js looks at one turn; this one plays on. node studio/thirteen/tools/greed.js [maps a plan=1] [lines a turn=30]
// Each turn it tries whole turns on copies, takes the one that does most and up to five that do less, and plays every one of them on for two more turns with the same luck. Then it compares life lost and work done over all three:
// greed is right   doing the most also cost least (within 5% of his life): nothing to weigh
// a trade          something gentler saved him 5% of his life or more, and was behind in work for it: hit or be safe, not both
// greed is wrong   something gentler saved him as much and was not behind at all: think first
// GAP=0,-2 ; TS=11,15 ; B=plans ; TRY="..." ; ROOT=/tmp/old plays another version (its own bot, so the copies of the rules never mix)
const Z = process.env, R = require('path').resolve(Z.ROOT || __dirname + '/../../..') + '/', fs = require('fs'), { C, hero } = require(R + 'studio/ten/tools/par.js'), T = require(R + 'studio/ten/tools/bot.js'), X = FT;
if (Z.TRY) Z.TRY.split('::').forEach(e => (0, eval)(e));
const [, , n = 1, tries = 30] = process.argv.map((x, i) => (i > 1 ? +x : x)), TS = (Z.TS || '11,15').split(',').map(Number), names = (Z.B || 'wall,fuse,thunder,back,parish,arc,puppet,brew').split(','), GAPS = (Z.GAP || '0,-2').split(',').map(Number), dir = '/tmp/choice-heroes/';
fs.mkdirSync(dir, { recursive: true });
const who = (nm, t, i) => { const f = dir + nm + t + '_' + i + '.json'; if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(hero(C.PLANS[nm], t, i * 3 + 2))); return JSON.parse(fs.readFileSync(f)); };
const left = S => { let v = 0; for (const e of S.foes) if (e.hp > 0 && !e.slp && !e.prop) v += e.hp / S.L + 4; for (const w of S.waves) for (const k of w.ks) v += 4 + (k.u ? k.u.hp / S.L : FOES[k.k || k].hp * (k.x || w.x || 1)); return v; };
const pc = (a, b) => String(Math.round((a / Math.max(1, b)) * 100)).padStart(3) + '%';
for (const gap of GAPS) {
  const q = { m: 0, won: 0, t: 0, right: 0, trade: 0, wrong: 0, hurt: 0, save: 0, rise: 0, hitby: 0, din: 0, cards: 0 };
  for (const nm of names) for (const t of TS) for (let j = 0; j < n; j++) {
    const h = who(nm, t, j % 3); C.setSeed(j * 1009 + t * 131); const w = C.map(h, Math.max(1, t + gap)); let sd = 1;
    T.BOT.spy_ = (S, o) => {
      const L0 = left(S), M = S.me.max, L = [];
      for (let i = 0; i < tries; i++) {
        const N = X.copy(S), seq = [];
        for (let g = 0; g < 10 && !N.over && !N.quiet; g++) { const A = T.acts(N, {}); if (!A.length || T.r() < 0.08) break; let a = T.any(A); if (!a[0] && T.r() < 0.5) a = T.any(A); if (!T.doit(N, a)) break; seq.push(a); }
        if (!N.over && !N.quiet) X.end(N);
        L.push({ N, seq, v: T.worth(N) - seq.length * 0.03, gain: N.over === 'won' || N.quiet ? L0 : L0 - left(N) });
      }
      const best = L.reduce((a, b) => (b.v > a.v ? b : a)), G = L.slice().sort((a, b) => b.gain - a.gain || b.v - a.v), top = G[0], P = [top];
      if (best !== top) P.push(best);
      for (const f of [0.85, 0.65, 0.45, 0.2]) { const K = G.filter(l => l.gain <= top.gain * f + 1e-9 && !P.includes(l)); if (K.length) P.push(K.slice(0, 8).reduce((a, b) => (b.v > a.v ? b : a))); }
      const keep = ++sd;
      for (const l of P) {
        l.loss = 0; l.work = 0;
        for (const z of [1, 2]) { const N = X.copy(l.N); N.ev = []; T.seed(keep * 10 + z); for (let k = 0; k < 2 && !N.over && !N.quiet; k++) T.think(N, { tries: 9 }); l.loss += (N.over === 'lost' ? 1 : Math.min(1, Math.max(0, N.hurt - S.hurt) / M)) / 2; l.work += (N.over === 'won' || N.quiet ? L0 : L0 - left(N)) / 2; }
      }
      T.seed(keep * 7 + 3);
      const s = P.filter(l => l.loss < top.loss - 0.05), ok = s.filter(l => l.work >= top.work - 0.05 * L0);
      q.t++; if (!s.length) q.right++; else { q.save += top.loss - Math.min(...s.map(l => l.loss)); ok.length ? q.wrong++ : q.trade++; }
      S.ev = []; for (const a of best.seq) { if (S.over || S.quiet) break; if (a[0] === 1) q.cards++; T.doit(S, a); } if (!S.over && !S.quiet) X.end(S);
      for (const e of S.ev) { if (e.t === 'rising') q.rise++; if (e.t === 'hit' && e.id === 'me' && e.by === 'din') q.hitby++; }
      q.din += (S.din || 0);
    };
    const O = T.run(GEAR.kit(h), w, j + t, { who: 'spy_', tries }); q.m++; q.won += O.won; q.hurt += O.S.hurt / O.S.me.max;
  }
  console.log((Z.N || 'here').padEnd(12), 'gap', String(gap).padStart(2), '(' + q.m + ' maps, ' + q.t + ' turns) won', pc(q.won, q.m), '| greed is right', pc(q.right, q.t), 'a trade', pc(q.trade, q.t), 'greed is wrong', pc(q.wrong, q.t), 'saved then', pc(q.save, q.trade + q.wrong), '| turns', (q.t / q.m).toFixed(1), 'cards', (q.cards / q.t).toFixed(1), 'life lost a map', pc(q.hurt, q.m), '| it came', (q.rise / q.m).toFixed(1), 'a map, found him', (q.hitby / q.m).toFixed(1), 'Din', (q.din / q.t).toFixed(1));
}
