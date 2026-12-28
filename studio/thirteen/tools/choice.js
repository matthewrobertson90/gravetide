// Is there a choice in it? Not whether he wins, but whether a turn asks anything of him. node studio/thirteen/tools/choice.js [maps a plan=2] [lines tried a turn=40]
// GAP=0,-2,-4 (minus: he is that many tiers over the map) ; TS=6,11,15 ; B=plans ; TRY="..." (:: between several) tries a change ; ROOT=/tmp/old plays another version ; V=1 by plan
// Every turn it plays many whole turns on copies. Each has a gain (what it does to them) and a price (what he has lost when their turn is over). From these:
// calm        if he did nothing at all he would lose under 5% of his life: nobody asks anything
// solved      somebody does, but the line that does most to them also costs him nothing (under 2% of his life): his build has answered it
// real choice at least two lines worth taking, and the one that does most costs 5% of his life or more over the safest: hit or be safe, not both
// price       that difference, in % of his life ; given up: how much less the safest of them does
// attack only how often a line of nothing but attacks, without a step or a Guard card, is as good as the best of all
// threat      what doing nothing would cost him, a turn
// silent      turns after which none of them had struck at all ; breath: spent a turn ; free breath: what came on top of the 3
const Z = process.env, R = require('path').resolve(Z.ROOT || __dirname + '/../../..') + '/', fs = require('fs'), { C, hero } = require(R + 'studio/ten/tools/par.js'), T = require(R + 'studio/ten/tools/bot.js'), X = FT;
if (Z.TRY) Z.TRY.split('::').forEach(e => (0, eval)(e));
const [, , n = 2, tries = 40] = process.argv.map((x, i) => (i > 1 ? +x : x)), TS = (Z.TS || '6,11,15').split(',').map(Number), names = (Z.B || Object.keys(C.PLANS).join()).split(','), GAPS = (Z.GAP || '0,-2,-4').split(',').map(Number);
const dir = (Z.HEROES || '/tmp/choice-heroes') + '/'; fs.mkdirSync(dir, { recursive: true });
const who = (nm, t, i) => { const f = dir + nm + t + '_' + i + '.json'; if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(hero(C.PLANS[nm], t, i * 3 + 2))); return JSON.parse(fs.readFileSync(f)); };
const left = S => { let v = 0; for (const e of S.foes) if (e.hp > 0 && !e.slp && !e.prop) v += e.hp / S.L + 4 + (e.boss ? 0 : 0); for (const w of S.waves) for (const k of w.ks) v += 4 + (k.u ? k.u.hp / S.L : FOES[k.k || k].hp * (k.x || w.x || 1)); return v; };
const AIL = ['burn', 'poison', 'bleed'], owed = S => AIL.reduce((a, k) => a + (S.me.st[k] || 0), 0);
const zero = () => ({ m: 0, won: 0, t: 0, nob: 0, calm: 0, thr: 0, real: 0, price: 0, up: 0, np: 0, att: 0, mute: 0, br: 0, fr: 0, cards: 0, hurt: 0, ail: 0, on: 0, dA: 0, dead: 0, low: 0 });
const pc = (a, b) => String(Math.round((a / Math.max(1, b)) * 100)).padStart(4) + '%';
const row = (k, q) => console.log(k.padEnd(20), 'won', pc(q.won, q.m), '| calm', pc(q.calm, q.t), 'solved', pc(q.nob, q.t), 'real choice', pc(q.real, q.t), 'price', pc(q.price, q.np), 'given up', pc(q.up, q.np), 'attack only', pc(q.att, q.t), 'silent', pc(q.mute, q.t), 'threat', pc(q.thr, q.t), '| turns', (q.t / q.m).toFixed(1).padStart(5), 'cards', (q.cards / q.t).toFixed(1), 'breath', (q.br / q.t).toFixed(1), 'life lost a map', pc(q.hurt, q.m), 'of it ailments', pc(q.ail, q.hurt), 'turns with one', pc(q.on, q.t), 'killed by one', q.dA + '/' + q.dead);
for (const gap of GAPS) {
  const all = zero(), byP = {}, byT = {};
  for (const nm of names) for (const t of TS) for (let j = 0; j < n; j++) {
    const h = who(nm, t, j % 3); C.setSeed(j * 1009 + t * 131);
    const w = C.map(h, Math.max(1, t + gap)), Q = [all, (byP[nm] ??= zero()), (byT['tier ' + t] ??= zero())], add = (k, v = 1) => { for (const q of Q) q[k] += v; };
    let lastTick = 0;
    T.BOT.spy_ = (S, o) => {
      const L0 = left(S), M = S.me.max, L = [];
      let best = null, bv = -1e9;
      for (let i = 0; i < tries; i++) {
        const N = X.copy(S), seq = [], only = i < 6; /* some lines of nothing but attacks, so that they get a fair try */
        for (let g = 0; g < 10 && !N.over && !N.quiet; g++) {
          const A = T.acts(N, only ? { nostep: 1, only: ['hit', 'set'], nosig: 1 } : {});
          if (!A.length || T.r() < (only ? 0.02 : 0.1)) break;
          let a = T.any(A); if (!a[0] && T.r() < 0.5) a = T.any(A);
          if (!T.doit(N, a)) break; seq.push(a);
        }
        if (!N.over && !N.quiet) X.end(N);
        const v = T.worth(N) - seq.length * 0.03, gain = N.over === 'won' || N.quiet ? L0 : L0 - left(N), price = N.over === 'lost' ? 1 : Math.max(0, (S.me.hp - N.me.hp + Math.max(0, owed(N) - owed(S)))) / M;
        L.push({ v, gain, price, only }); if (v > bv) { bv = v; best = seq; }
      }
      const top = L.reduce((a, b) => (b.gain > a.gain + 0.01 * L0 || (b.gain > a.gain - 0.01 * L0 && b.price < a.price) ? b : a)), safe = L.reduce((a, b) => (b.price < a.price - 0.005 || (b.price < a.price + 0.005 && b.gain > a.gain) ? b : a));
      { const A = X.ahead(S), th = A.dead ? 1 : Math.max(0, A.me) / M; add('thr', th); S._calm = th < 0.05; }
      add('t'); const d = top.price - safe.price;
      if (S._calm) add('calm'); else if (top.price < 0.02) add('nob'); else if (d >= 0.05 && top.gain > safe.gain + 0.03 * L0) { add('real'); add('np'); add('price', d); add('up', (top.gain - safe.gain) / Math.max(1, top.gain)); }
      if (Math.max(...L.filter(l => l.only).map(l => l.v)) >= bv - 1) add('att');
      if (owed(S)) add('on');
      S.ev = []; const b0 = S.breath; let spent = 0;
      for (const a of best) { if (S.over || S.quiet) break; if (a[0] === 1) { add('cards'); spent += X.card(S, S.hand[a[1]]).cost; } T.doit(S, a); }
      add('br', spent);
      if (!S.over && !S.quiet) X.end(S);
      if (!S.ev.some(e => e.t === 'blow')) add('mute');
      for (const e of S.ev) if (e.t === 'tick' && e.id === 'me') { add('ail', e.d / M); lastTick = e.d; } 
      if (S.over === 'lost') { add('dead'); const k = S.ev.filter(e => e.id === 'me' && (e.t === 'tick' || e.t === 'hit')).pop(); if (k?.t === 'tick') add('dA'); }
    };
    const O = T.run(GEAR.kit(h), w, j + t, { who: 'spy_', tries });
    add('m'); add('won', O.won ? 1 : 0); add('hurt', O.S.hurt / O.S.me.max);
  }
  console.log('== he is ' + (gap ? Math.abs(gap) + ' tiers ' + (gap < 0 ? 'over' : 'under') + ' the map' : 'level with the map'));
  if (Z.V) for (const k in byP) row(k, byP[k]);
  for (const k in byT) row(k, byT[k]); row('all', all);
}
