// What the ordinary fights of a map ask of a player: not whether he wins, but whether he has to think. node studio/twelve/tools/mobs.js [maps a plan=6] [tries=24]
// TS=5,10,14 ; B=plans ; GAP=0 (minus: the map is weaker than he is) ; WHO=think,bash ; E="..." (:: between several) tries a change ; V=1 by plan, V=2 by the name of the pack as well
const { C, hero } = require('../../ten/tools/par.js'), B = require('../../ten/tools/bot.js'), X = FT, Z = process.env, fs = require('fs');
const [, , n = 6, tries = 24] = process.argv.map((x, i) => (i > 1 ? +x : x)), TS = (Z.TS || '5,10,14').split(',').map(Number), names = (Z.B || Object.keys(C.PLANS).join()).split(','), GAP = +(Z.GAP || 0);
if (Z.E) Z.E.split('::').forEach(e => (0, eval)(e));
const FX = (nm, t, i) => { const d = '/tmp/mid-heroes/'; fs.mkdirSync(d, { recursive: true }); const f = d + nm + t + '_' + i + '.json'; if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(hero(C.PLANS[nm], t, i + 1))); return JSON.parse(fs.readFileSync(f)); };
const zero = () => ({ m: 0, won: 0, f: 0, t: 0, body: 0, mute: 0, free: 0, hurt: 0, fled: 0, most: 0, red: 0, turns: 0, one: 0, ms: 0, worst: 0 });
const row = (k, q) => console.log(k.padEnd(22), 'won', String(Math.round((q.won / Math.max(1, q.m)) * 100)).padStart(3) + '%', 'packs', String(q.f).padStart(4), 'turns', (q.t / q.f).toFixed(1), 'bodies', (q.body / q.f).toFixed(1), 'never struck', String(Math.round((q.mute / q.body) * 100)).padStart(3) + '%', 'packs that never touched him', String(Math.round((q.free / q.f) * 100)).padStart(3) + '%', 'life lost a pack', (q.hurt / q.f).toFixed(0).padStart(3) + '%', 'turns that threaten a third', String(Math.round((q.red / q.turns) * 100)).padStart(3) + '%', 'over in 2 turns', String(Math.round((q.one / q.f) * 100)).padStart(3) + '%', 'ran', String(Math.round((q.fled / q.body) * 100)).padStart(2) + '%');
for (const who of (Z.WHO || 'think').split(',')) {
  const all = zero(), byT = {}, byP = {}, byS = {};
  for (const nm of names) for (const t of TS) for (let j = 0; j < n; j++) {
    const i = (j % 3) * 3 + 1, h = FX(nm, t, i);
    C.setSeed(j * 1009 + t * 131);
    const w = C.map(h, Math.max(1, t + GAP)), Q = [all, (byT['tier ' + t] ??= zero()), (byP[nm] ??= zero())];
    let F = null;
    const close = S => { if (!F || F.boss) return (F = null); const L = [...Q, (byS[F.n] ??= zero())]; const hurt = Math.max(0, S.hurt - F.h0) / S.me.max * 100; for (const q of L) { q.f++; q.t += F.t; q.body += F.ids.size; q.mute += [...F.ids].filter(k => !F.did.has(k)).length; q.free += hurt <= 0; q.hurt += hurt; q.fled += S.fled || 0; q.red += F.red; q.turns += F.t; q.one += F.t <= 2; if (S.over === 'lost') q.worst++; } F = null; };
    let last = null;
    const act = B.BOT[who];
    B.BOT.spy_ = (S, o) => {
      if (S.turn === 1 && (!F || F.fight !== S.fights)) { close(S); const pk = X.awake(S)[0]; F = { fight: S.fights, t: 0, ids: new Set(), did: new Set(), h0: S.hurt, red: 0, boss: X.awake(S).some(e => e.boss), n: S.w.packs[pk?.pk]?.name || '?' }; }
      F.t++; for (const e of X.awake(S)) F.ids.add(e.id);
      const A = X.ahead(S); if (A.me >= S.me.max / 3) F.red++;
      S.ev = []; act(S, o);
      for (const e of S.ev || []) if (e.t === 'blow') F.did.add(e.id);
      last = S;
    };
    const R = B.run(GEAR.kit(h), w, j + t, { who: 'spy_', tries });
    close(R.S);
    for (const q of Q) { q.m++; q.won += R.won; }
  }
  console.log('==', who); if (Z.V) for (const k in byP) row(k, byP[k]); if (Z.V > 1) for (const k in byS) row('  ' + k, byS[k]); for (const k in byT) row(k, byT[k]); row('all', all);
}
