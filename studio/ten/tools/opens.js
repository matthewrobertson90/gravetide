// What opens for a new character after each of the first maps won: the parts of the harbour (first.js QUEUE), and beside them what the levels bring. Fails if two parts open on one map, if something already seen is hidden again, or if a character from 10.0 loses anything.
// node studio/ten/tools/opens.js [maps=14] [careers=2 for each class] [a class]
const fs = require('fs'), vm = require('vm'), G = __dirname + '/../../../', [, , MAPS = 14, N = 2, ONLY] = process.argv, T = require(G + 'tests/ten.js'); Object.assign(globalThis, require(G + 'goal.js'));
// first.js wants a page. It gets one on which nothing is ever there
const none = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { add() { }, remove() { }, toggle() { } } : none, set: () => true, apply: () => none });
Object.assign(globalThis, { document: { querySelector: () => null, querySelectorAll: () => [], createElement: () => none, body: none }, $: () => none, acts: {}, save() { }, sfx() { }, calm: () => true, C: null, HB: { S: {} }, uShrShut: 0, uHireDue: () => 1, setInterval: () => 0 }); globalThis.h = null;
vm.runInThisContext(fs.readFileSync(G + 'first.js', 'utf8').replace('var GUIDE', 'globalThis.GUIDE').replace("'use strict';", ''));
const nm = k => ({ gear: 'Gear', tree: 'the tree', skills: 'Skills', case: 'choosing a chart', hand: 'hiring', market: 'the Market', shore: 'the open shore', rack: 'dangers', sea: 'the sea chart', post: 'letters', ember: 'embers', hooks: 'lures', sound: 'Soundings', hero: 'the Character tab', ledger: 'the collection and saved setups', rig: 'rigs' })[k] || k;
let bad = 0; const no = m => { bad++; console.log('BAD', m); }, parts = GUIDE.QUEUE.map(q => q[0]);
for (const cls of ONLY ? [ONLY] : Object.keys(CLASSES)) for (let i = 0; i < +N; i++) {
  const x = globalThis.h = newHero(cls); GUIDE.st(x).at = 0; const line = {}, seen = new Set(); let lost = 0;
  while (x.st.maps < +MAPS && lost < 60) {
    const m0 = x.st.maps, l0 = x.lvl, r = T.out(x, { tries: 6 }); if (!r) { no(cls + ' could not set out'); break; } lost += !r.won; T.live(x, r); GUIDE.reveal();
    const now = parts.filter(k => !GUIDE.shut(k)), fresh = now.filter(k => !seen.has(k)), L = line[x.st.maps] ??= { p: [], l: [] }; for (const k of seen) if (!now.includes(k)) no(`${cls}: ${k} hidden again`); fresh.forEach(k => seen.add(k)); L.p.push(...fresh); if (x.st.maps === m0 && fresh.length) no(`${cls}: ${fresh} opened after a lost map`);
    for (let l = l0 + 1; l <= x.lvl; l++) L.l.push(`level ${l}: ` + opensAt(x, l).filter(o => o.k !== 'point').map(o => o.n).join(', '));
  }
  console.log(`\n${CLASSES[cls].n}, career ${i + 1} (${lost} maps lost)`); for (const m in line) { const L = line[m]; if (L.p.length > 1) no(`${cls}: ${L.p} together after map ${m}`); console.log(String(m).padStart(3), (L.p.map(nm).join(' AND ') || '-').padEnd(26), L.l.join('; ')); }
}
// a character from 10.0: whatever was open to him then is still open now, whether he had been shown it or not
for (const cls of Object.keys(CLASSES)) for (let m = 0; m <= 14; m++) { const x = globalThis.h = newHero(cls); x.st.maps = m; x.lvl = Math.max(1, Math.ceil(m * .7)); x.sea = x.maxTier = Math.min(16, Math.ceil(m / 3)); if (m > 2) x.cur.flux = 1; x.gd = { v: 10, r: m > 6 ? { gear: 1, tree: 1, skills: 1, case: 1, sea: 1, slate: 1, hero: 1, market: 1, post: 1, inks: 1 } : {}, d: {} };
  const was = [...(m >= 1 ? ['gear'] : []), ...(x.lvl > 1 ? ['tree'] : []), ...(x.lvl > 2 ? ['skills', 'hand'] : []), ...(m >= 3 ? ['case', 'sea'] : []), ...(m >= 4 ? ['slate', 'hero'] : []), ...(m >= 5 ? ['market'] : []), ...(m >= 6 ? ['post', 'inks'] : []), ...(m >= 8 ? ['rack'] : []), ...(m >= 9 ? ['hooks'] : []), ...(m >= 10 ? ['sound'] : []), ...(m >= 11 ? ['ledger'] : []), ...(m >= 12 ? ['courses'] : []), ...(OPEN.opens(x) ? ['shore'] : [])], chk = w => { for (const k of was) if (GUIDE.shut(k)) no(`a ${cls} of ${m} maps from 10.0 lost ${k} (${w})`); };
  chk('before the harbour is drawn'); GUIDE.reveal(); chk('after'); x.st.maps++; GUIDE.reveal(); chk('a map later'); }
console.log(bad ? `\n${bad} BAD` : '\nall well'); process.exitCode = bad ? 1 : 0;
