// The lessons of the first six maps: in the order they were asked for, each line under 14 words, and each of them done by every class on its own map with the deck it has by then. node tests/lessons.js [careers for each class=12]
const fs = require('fs'), vm = require('vm'), G = __dirname + '/../', N = +process.argv[2] || 12, T = require('./ten.js'), { acts, walkOn, seed, r, any, think } = require('../studio/ten/tools/bot.js');
// first.js wants a page. It gets one on which nothing is ever there (as in studio/ten/tools/opens.js)
const none = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { add() { }, remove() { }, toggle() { } } : none, set: () => true, apply: () => none });
Object.assign(globalThis, { document: { querySelector: () => null, querySelectorAll: () => [], createElement: () => none, body: none }, $: () => none, acts: {}, save() { }, sfx() { }, calm: () => true, C: null, HB: { S: {} }, setInterval: () => 0 }); globalThis.h = null;
vm.runInThisContext(fs.readFileSync(G + 'first.js', 'utf8').replace('var GUIDE', 'globalThis.GUIDE').replace("'use strict';", ''));
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c && ++bad < 30) console.log('BAD', m); return c; }, words = t => t.replace(/<[^>]+>/g, '').replace(/\{guard\}/, 'Shutter the Lamp').trim().split(/\s+/).length, K = Object.keys(CLASSES), F = EG.FIRST;
const line = (t, w) => ok(words(t) < 14 && !/[\u2014]|undefined|\{(?!guard|breath)/.test(t), `${w}, ${words(t)} words: ${t}`);
ok(F.map(f => f.see).join() === 'strike,guard,walk,lit,sig,turn', 'the order'); ok(T10.free === 2, 'the lesson says two squares are free');
for (const f of F) for (const q of [f, f.or].filter(Boolean)) { for (const [w, t] of q.dot) line(t, `map ${q.see}, ${w}`); if (Array.isArray(q.les)) line(q.les[1], q.see); else for (const c of K) line(q.les[c] || 'undefined', q.see + ' ' + c); }
for (const c of K) { globalThis.h = newHero(c); for (const [id, , , t] of GUIDE.MET) line(t(), id); }
// a turn in which the lesson is done, looked for on copies. Every card, step and signature is tried, then the turn is ended
const doit = (S, a) => a[0] === 1 ? FT.play(S, a[1], a[2]) : a[0] === 3 ? FT.borrow(S) : a[0] === 4 ? FT.hide(S, a[1]) : FT.step(S, a[1], a[2]);
const find = (S, k, tries = 400) => { const D = GUIDE.DID[k]; for (let t = 0; t < tries; t++) { const N = FT.copy(S); N.ev = []; for (let g = 0; g < 8 && !N.over && (S.quiet || !N.quiet); g++) { const L = acts(N, {}); if (!L.length || r() < .12) break; const i = N.ev.length; if (!doit(N, any(L))) break; if (N.ev.slice(i).some(e => D(e, N))) return true; } if (!N.over && !N.quiet) { const i = N.ev.length; FT.end(N); if (N.ev.slice(i).some(e => D(e, N))) return true; } } return false; };
const res = {}; for (const cls of K) for (let i = 0; i < N; i++) {
  const h = globalThis.h = newHero(cls);
  for (let m = 0; m < 6; m++) {
    const c = h.charts.filter(c => c.t < 3)[0] || EG.freeRun(h, 'm0'), M = EG.launch(h, { chart: { ...c, t: Math.min(2, c.t), r: 0, m: [] }, lures: [] }), R = new Run(h, M), C = { map: R.map, S: R.S }; if (!ok(M.les && M.see === F[m].see, `map ${m + 1} teaches ${M.see}`)) break;
    const l = GUIDE.lesson(C), q = res[cls] ??= [], z = q[m] ??= { can: 0, n: 0, k: {} }; seed(i * 31 + m * 7 + 1); z.n++; if (!ok(l && l.n && l.t, `${cls}, map ${m + 1}: no lesson`)) continue; z.k[l.k] = 1; let g = 0, can = 0;
    while (!R.over && g++ < 200) { if (R.S.quiet) { if (!can && R.S.foes.some(e => e.hp > 0) && find(R.S, l.k, 200)) can = 1; if (!walkOn(R.S)) break; R.touch(); } else { if (!can && find(R.S, l.k)) can = 1; think(R.S, { tries: 6 }); } } z.can += can; if (!can) z.no = (z.no || '') + l.k + ':' + Object.keys(R.S.K.cards) + ' ';
    // the map is won whatever the bot made of it: this is about what can be done there
    R.S.over = 'won'; T.live(h, settle(h, R)); if (h.st.maps !== m + 1) { h.st.maps = m + 1; }
  }
}
// what came with 12.0 is met by whoever is long past the lessons: each line has its moment somewhere in a few charts, and never while nobody is awake (that is tick's own rule)
{ const NEW = ['cap', 'hatch', 'pinch', 'keg', 'oil', 'shallow'], met = {}, h = globalThis.h = newHero('reaver'); h.lvl = 20; h.st.maps = 60; for (let i = 0; i < 16; i++) { const M = EG.build(h, { chart: { id: 'q' + i, cid: ATLAS[9 + i].id, t: 5, r: 0, m: [] }, lures: [] }), w = SHORE.lay({ tier: 5, packs: 2, boss: M.boss, land: M.land }, { seed: i * 77 + 5 }), S = FT.begin(GEAR.kit(h), w, i + 3); seed(i + 9); let g = 0; while (!S.over && g++ < 160) { if (S.quiet) { if (!walkOn(S)) break; } else { for (const [id, n, f, t, late] of GUIDE.MET) if (NEW.includes(id)) { ok(late && n <= 6, id + ' is for everybody'); if (f(S)) met[id] = (met[id] || 0) + 1; } think(S, { tries: 4 }); } } } console.log('met', JSON.stringify(met)); for (const id of NEW) ok(met[id], 'never the moment for ' + id); }
for (const cls of K) { console.log(cls.padEnd(8), res[cls].map(z => `${Object.keys(z.k).join('/')} ${z.can}/${z.n}`).join('  ')); res[cls].forEach((z, m) => ok(z.can / z.n > .85, `${cls}, map ${m + 1}: done on ${z.can} of ${z.n}. ${z.no}`)); }
console.log(n, 'checks', bad ? bad + ' failed' : 'all well'); process.exitCode = bad ? 1 : 0;
