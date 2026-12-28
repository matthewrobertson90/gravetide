// The fifteen plans with the same characters in two versions of the game, a line written for every map so that a run may be stopped and gone on with.
// node studio/twelve/tools/kit.js run NAME [maps a plan and tier=4] [tries=16] ; D=/tmp/old plays that tree ; G=fair,hard2,noguard,bash,guardfirst,easy ; TS=5,9,13,16 ; B=plans ; E="..." a change to try ; R=rule,rule put on everybody ; DNG=danger ; SEC=220 stops by itself
// node studio/twelve/tools/kit.js sum NAME [NAME ...] [plan|cls|t|boss|by]
// Who plays was grown once (by whatever tree came first) and lies in OUT/heroes. OUT=/tmp/kit
const fs = require('fs'), P = require('path'), Z = process.env, OUT = Z.OUT || '/tmp/kit', [, , what, name, ...rest] = process.argv;
const KEYS = ['plan', 'cls', 't', 'boss', 'by', 'g'];
if (what === 'sum') {
  const names = [name, ...rest].filter(x => !KEYS.includes(x)), key = rest.find(x => KEYS.includes(x)), rows = {};
  for (const nm of names) for (const l of fs.readFileSync(`${OUT}/r/${nm}.jsonl`, 'utf8').trim().split('\n')) {
    const q = JSON.parse(l);
    if (key === 'by' && q.won) continue;
    for (const k of key ? [q[key]] : ['']) { const o = ((rows[q.g + ' ' + (k ?? '-')] ??= {})[nm] ??= { n: 0, w: 0, turns: 0, bt: 0, low: 0, pk: 0, inp: 0, pd: 0 }); o.n++; o.w += q.won; o.turns += q.pt / q.packs; o.inp += q.hurt; o.pd += !q.won && !q.atboss; if (q.won) o.bt += q.bt; }
  }
  for (const k of Object.keys(rows).sort()) console.log(k.padEnd(22), names.map(nm => { const o = rows[k][nm]; return o ? `${nm} ${Math.round((o.w / o.n) * 100)}% (${o.n}) a pack ${(o.turns / o.n).toFixed(1)} boss ${(o.bt / Math.max(1, o.w)).toFixed(1)} life lost ${Math.round((o.inp / o.n) * 100)}% fell to packs ${Math.round((o.pd / o.n) * 100)}%` : nm + ' -'; }).join('  |  '));
  return;
}
const D = Z.D || P.join(__dirname, '../../..'), { C, hero } = require(D + '/studio/ten/tools/par.js'), { run } = require(D + '/studio/ten/tools/bot.js'), n = +rest[0] || 4, tries = +rest[1] || 16;
if (Z.E) Z.E.split('::').forEach(e => (0, eval)(e));
const MODE = { fair: {}, easy: { gap: -3 }, hard2: { gap: 2 }, noguard: { o: { only: ['hit', 'set', 'move'] } }, bash: { o: { who: 'bash' } }, guardfirst: { o: { who: 'guardfirst' } } };
const names = (Z.B || Object.keys(C.PLANS).join()).split(','), TS = (Z.TS || '5,9,13,16').split(',').map(Number), end = Date.now() + 1e3 * (Z.SEC || 220), f = `${OUT}/r/${name}.jsonl`;
fs.mkdirSync(OUT + '/r', { recursive: true }); fs.mkdirSync(OUT + '/heroes', { recursive: true });
const had = new Set(fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l).id) : []);
const who = (nm, t, i) => { const p = `${OUT}/heroes/${nm}${t}_${i}.json`; if (!fs.existsSync(p)) fs.writeFileSync(p, JSON.stringify(hero(C.PLANS[nm], t, i + 1))); return JSON.parse(fs.readFileSync(p)); };
let left = 0;
for (let j = 0; j < n; j++) for (const g of (Z.G || 'fair').split(',')) for (const nm of names) for (const t of TS) {
  const id = [g, nm, t, j].join(), o = MODE[g];
  if (had.has(id)) continue;
  if (Date.now() > end) { left++; continue; }
  const i = (j % 6) * 3 + 1, h = who(nm, t, i);
  C.setSeed((j * 3 + 1) * 1009 + t * 131);
  if (Z.DNG) { const lay = SHORE.lay; SHORE.lay = (q, S) => ((SHORE.lay = lay), lay({ ...q, danger: { [Z.DNG]: 1 } }, S)); }
  const w = C.map(h, Math.max(1, t + (o.gap || 0))), K = GEAR.kit(h, Z.R ? { r: Object.fromEntries(Z.R.split(',').map(k => [k, 1])) } : {}), R = run(K, w, i + t + j * 17, { who: 'think', tries, ...o.o }), S = R.S;
  fs.appendFileSync(f, JSON.stringify({ id, g, plan: nm, cls: C.PLANS[nm].cls, t, boss: w.packs[0].mem[0].k, won: R.won ? 1 : 0, packs: w.packs.length - 1, turns: R.turns, bt: S.turn, pt: R.won ? R.turns - S.turn : R.turns, hurt: S.hurt / S.me.max, by: S.by, atboss: S.foes.some(e => e.boss && !e.slp) ? 1 : 0 }) + '\n');
}
console.log(name, left ? left + ' maps left' : 'done');
