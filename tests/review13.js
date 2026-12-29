// What a second look at 13.0 found, each as somebody would meet it. node tests/review13.js
Object.assign(globalThis, require('../endgame.js'), require('../might.js'), require('../aims.js'), require('../people.js'), require('../open.js'), require('../down.js'));
const J = JSON.stringify, js = x => JSON.parse(J(x)), fs = require('fs'); let s = 7, bad = 0, n = 0; setRng(() => (s = s * 48271 % 2147483647) / 2147483647);
const ok = (c, m) => { n++; if (!c) bad++, console.log('BAD', m); return c; }, eq = (a, b, m) => ok(J(a) === J(b), `${m}: ${J(a)} not ${J(b)}`), has = (h, x) => h.bag.some(q => q.id === x.id);
const grown = (cls = 'reaver', lvl = 30) => { const h = Object.assign(newHero(cls), { lvl, maxTier: 8 }); h.st.maps = 30; h.st.deaths = 5; h.sea = 8; h.rigbag = Object.fromEntries(Object.keys(RIGS).map(k => [k, 1])); return mendHero(h); };
const find = (t, kind) => GEAR.found('reaver', t, { kind });

// 1. other cards put in the deck in town in the middle of a trip, then a fall: the end of the trip has to come, and what he no longer has is not spoken of
{ const h = grown(), all = GEAR.cardsOf(h.cls, h.lvl, h); h.deck = all.slice(0, 6); let R = new Run(h, OPEN.go(h, Object.keys(OPEN.PLACES)[0])); R.rec.c[h.deck[0]] = 9; R.rec.t = 3; h.pending = js(R.snap()); h.deck = all.slice(6, 12); ok(!h.deck.includes(all[0]) && !GEAR.kit(h).cards[all[0]], 'another deck'); R = new Run(h, h.pending.map, h.pending); R.S.over = 'lost'; let L = null; try { L = HINTS.of(h, R, { open: () => true }); settle(h, R); } catch (e) { ok(0, 'the fall is not settled: ' + e.message); } ok(L && L.every(q => q.id !== 'one'), 'nothing about the card he took out'); }

// 2. a thing that is part of a build he keeps is not sold for want of room, on a shore either
{ const h = grown(), x = find(1, 'helm'); h.gear.helm = x; keepBuild(h, 'x'); h.gear.helm = find(8, 'helm'); h.bag = [x]; while (h.bag.length < BAG) h.bag.push(find(5, 'boots')); const R = new Run(h, OPEN.go(h, Object.keys(OPEN.PLACES)[0])); for (let i = 0; i < 3; i++) R.S.got.push({ k: 'item', it: find(8, 'belt') }); OPEN.bank(R); ok(h.bag.length === BAG, 'the rest is sold: ' + h.bag.length); ok(has(h, x), 'the shore has sold a part of a build'); }
// nor by the one tap at the Market that sells all that is old
{ const src = fs.readFileSync(__dirname + '/../harbour.js', 'utf8').match(/const dull = (.*);/)[1]; const h = grown(), x = find(1, 'helm'), y = find(1, 'helm'); h.gear.helm = x; keepBuild(h, 'x'); h.gear.helm = find(8, 'helm'); h.bag = [x, y]; const dull = new Function('h', 'uTslots', 'uTin', 'inBuild', 'return ' + src)(h, () => ['helm'], k => h.gear[k], inBuild); eq([dull(x), dull(y)], [false, true], 'old items at the Market'); }

// 3. Builds says "On now" only of what is on
{ const mk = () => { const h = grown(); h.hired = { bram: 1 }; h.hand = 'bram'; h.deck = GEAR.cardsOf(h.cls, h.lvl, h).slice(0, 6); h.gear.helm = find(5, 'helm'); keepBuild(h, 'x'); return h; };
  { const h = mk(), a = J(h); ok(wornBuild(h, 0) && wornBuild(h, 0, 1), 'just kept'); eq(J(h), a, 'asking changes nothing'); }
  const back = (f, m) => { const h = mk(); f(h); ok(!wornBuild(h, 0), m + ': can be put on again'); wearBuild(h, 0); ok(wornBuild(h, 0), m + ': then it is on'); };
  back(h => { h.bag.push(h.gear.helm); delete h.gear.helm; }, 'the helm taken off'); back(h => { h.oaths.bram = [Object.keys(OATHS).find(k => OATHS[k].at <= h.lvl)]; }, 'another stone for the hired hand'); back(h => { h.deck.reverse(); }, 'the cards in another order'); back(h => { h.rigs[h.deck[0]] = [Object.keys(RIGS)[0]]; }, 'a rig');
  { const h = mk(); h.gear.boots = find(5, 'boots'); ok(wornBuild(h, 0) && !wornBuild(h, 0, 1), 'boots where it had none: it is on, and what he has on now can be kept'); }
  { const h = grown('reaver', 4); keepBuild(h, 'early'); h.lvl = 30; h.deck = mendHero(js(h)).deck; for (const k of GEAR.cardsOf(h.cls, 30, h)) if (h.deck.length < GEAR.places(30) && !h.deck.includes(k)) h.deck.push(k); wearBuild(h, 0); ok(wornBuild(h, 0), 'kept with four cards, put on with places for six'); } }

// 4. a bag fuller than it should be, with what may never be sold, comes through the save whole
{ const h = grown(); for (let b = 0; b < KEEPS; b++) { for (const k of Object.keys(GEAR.SLOT)) h.gear[k] = find(6, GEAR.KIND(k)); keepBuild(h); h.bag.push(...Object.values(h.gear)); h.gear = {}; } for (let i = 0; i < 45; i++) h.bag.push(GEAR.named(i % 60, 8)); const m = mendHero(js(h)); eq(m.bag.length, h.bag.length, 'things in the bag'); ok(J(m).length < 300000, 'and the save is far from its limit'); }
// 5. a kept build of which half was written can still be shown and put on (the page asks where its tree begins)
for (const t of [undefined, [], 'x', [null, 9999]]) { const h = grown(), was = h.tree.slice(); keepBuild(h, 'x'); const q = js(h); q.builds[0].tree = t; const m = mendHero(q); ok(GEAR.TREE[m.builds[0]?.tree[0]]?.k === 'start', 'a tree cut short: ' + J(t)); ok(wearBuild(m, 0).ok && J(m.tree) === J(was), 'and nothing breaks'); }
console.log(`${n} looked at, ${bad} failed`); process.exitCode = bad ? 1 : 0;
