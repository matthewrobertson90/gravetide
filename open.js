'use strict';
// GRAVETIDE 10: open shores. Lasting places that loop, bigger than the window both ways, where crowds sleep that you can let a build loose on. No screen in here. Loaded after run10.js, endgame.js and aims.js.
// A trip is one Run with map.open: its board is the whole place, the window goes with you while nobody is awake and stands still in a fight (fight.js: S.top, S.col, w.open). You choose the tier.
// Life is what a trip is made of: it does not come back between fights. Landings mend you, once in so many fights, and what you carry is safe from there on. Going home ends the trip. Falling ends it too, and what was not safe yet is lost.
// What this place owns: the hired hand's gear, and the best road to charts.
//   h.open  { p, t, met {'marsh.A': 1}, lit {marsh: ['1']}, gate {marsh: {x: 1}}, ms { id, st, got }, did {id: 1}, trips }   what a character has done there
//   w.o     the trip under way, plain, inside the Run: { p, fights, land, lamp {k: n}, back {key: n}, party, bell, bank, xp, tot }
if (typeof module !== 'undefined') Object.assign(globalThis, require('./endgame.js'), require('./aims.js'), require('./engine.js'));
const OPEN = (() => {
  // back: fights until a place fills up again. lamp: fights until a lantern is lit again. call: steps away somebody can hear you. far: nobody lies down again nearer than that. salt, xp: what a place pays, as a share of a chart of that tier, by kind (1 crowd, 2 guards, 3 the one with a name). gear, ember, chart: how often the first of them carries it
  const X = {}, K = X.K = { back: 6, lamp: 5, call: 18, far: 7, up: [0, 0, 1, 4], salt: [0, .1, .17, 1.2], xp: [0, .1, .15, .8], gear: [0, .07, .22, 1], ember: [0, .03, .07, 1], chart: [0, .03, .08, 1], more: 1.5, crowd: { x: .5, bx: .55, n: t => t < 5 ? 5 : t < 10 ? 6 : 7 }, guard: t => 3 + t * .09, weak: 1 };
  const P0 = {
    marsh: {
      id: 'marsh', n: 'The Long Marsh', bio: 0, say: 'This was the low end of town. It sank when the sea came back, and reeds grew over the roofs.',
      d: 'Three loops of causeway through the reed beds. Crowds sleep on the long banks, guards hold the crossings.',
      rows: `
~~~~~~~#######~~~~~~~
~~...~~#.....#~.....~
~.....~#.....#~..Z..~
~..K.....g.3........~
~....g...............
~~.....#.....#~.....~
~~~...##.....#~~~.~~~
~~#...#...g...#~~y~~~
~.....#..#.#..#~...~~
~......g......#.....~
~..J...~.....~..H...~
~.g....~~.I.~~......~
~.....#~~...~~#..g..~
#....##.......##...##
#...###.*...g..#...##
##...#...........g..#
~......v..~~~.......~
~.2.......~~~....G..~
~......#..~$..#.....~
~..g...#......##....#
##...###...F..###...#
#....##.......##....#
~.....#...g...#.....~
~..E..##.....##.g...~
~.......~~x~~.......~
~.g....#~~.~~#...D..~
~~.....#.....#......~
~~~...##..C..##....~~
##....#.......#...###
#..............g...##
#..B...#.g.........##
~......##...##..A...~
~.g...###...###.....~
~~.....#.....#.....~~
~~~.............g.~~~
~~~~.....g......~~~~~
~~~~~~#...1...#~~~~~~
~~~~~~~#.....#~~~~~~~`.trim().split('\n'),
      spots: { A: ['Cockle Bank', 1], B: ['Eel Beds', 1], C: ['The Sluice', 2], D: ['Tern Hide', 1], E: ['Withy Cut', 1], F: ['The Wreck', 2], G: ['Long Hide', 1], H: ['Tar House', 2], I: ['Reed Gate', 1], J: ['Sheep Wash', 1], K: ['Black Pool', 1], Z: ['The Ferry', 3] }, // name, kind (1 a crowd, 2 guards, 3 the hard corner), strength on the scale of the chart tiers. It never changes
      land: { 1: ['The Landing', 'gear'], 2: ['The Old Weir', 'skills'], 3: ['The North Stair', 'tree'] }, party: [['A', 'D', 'G', 'F'], ['B', 'E', 'J', 'K'], ['D', 'H', 'I', 'F']],
      boss: { id: 'r_ferryman', line: 'keeps the Ferry' },
      scene: [[18, 14, 'wreck'], [3, 13, 'ferry']],
      gate: { x: 'the lower causeway', y: 'the ferry steps' }, chest: 'the Wreck', wet: .6, from: 7, tier: 2,
    },
    ribs: {
      id: 'ribs', n: 'The Ribs', bio: 4, say: 'Forty whales came ashore the night before the flood. The whalers hung a bell in the biggest.',
      d: 'Wide flats between the bones, and few places to hide. In the middle hangs a bell that brings everybody.',
      rows: `
~~~~~~~~~~~~~~~~~~~~~~~
~~~......~~~~~~~~~~~~~~
~~........~~~~....~~~~~
~...A.......~~.#....~~~
~...........~~..Z...~~~
~......##...~~.......~~
~~....##..##~~.......~~
~~.g..#....#~~#.....~~~
~.....#..3...y..#...~~~
~.B...#....#~~.##....~~
~.....#.....#....#....~
~....##.....##....C...~
~...#...###...#..g....~
~~..#...~~~...#......~~
~~......~~~..........~~
~...#..#~~~#..#......~~
~.E.#.........#..#...~~
~...........*....##..~~
~...#....N....#..#...~~
~g..#.........#.....g.~
~......#.~.#..........~
~...##..~x~..##....D..~
~....#..#.#...#.......~
~.....#.....###.##....~
~.G.......g..........~~
~.....#.....#...#....~~
~~....##.H..##.##...~~~
~~..g..#...##..$.....~~
~.......###........F..~
~......~~~~....g......~
~.2....~~~~~I.........~
~.......~~~......##...~
~~...J...........##..~~
~~~...g..........#..~~~
~~~~.............1.~~~~
~~~~~~~~......~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~`.trim().split('\n'),
      spots: { A: ['Gull Flat', 1], B: ['The Salt Pans', 1], C: ['Flensing Yard', 2], D: ['The Knuckles', 1], E: ['Kelp Racks', 1], F: ['Tail Bank', 1], G: ['The Try Pots', 1], H: ['Harpoon Row', 2], I: ['The Slipway', 2], J: ['Cooper\u2019s Hut', 1], Z: ['The Skull', 3] },
      land: { 1: ['The Jawbone', 'gear'], 2: ['The Oil Store', 'skills'], 3: ['The Spine', 'tree'] }, party: null, bell: 'N',
      boss: { id: 'r_diver', line: 'keeps the Skull' },
      scene: [[18, 9, 'ribbell'], [3, 15, 'skull'], [16, 4, 'ribs'], [18, 14, 'ribs'], [15, 14, 'ribs'], [9, 6, 'ribs'], [25, 12, 'ribs']],
      gate: { x: 'the way through the ribs', y: 'the back of the Skull' }, chest: 'Harpoon Row', wet: .15, from: 18, tier: 5,
    },
  };
  X.PLACES = P0;
  const LINES = X.LINES = {
    marsh: { A: 'Baskets, half full. People were still picking up fish when the water turned.', B: 'Shoes, dozens of pairs, taken off to walk on the sand.', C: 'The gate is shut and sound. The water never came through here. It came up from below.', D: 'The warden\u2019s log for that night: \u201cSea running out fast. No wind.\u201d', E: 'A row of chimney pots in the mud. The houses are still under them.', F: 'The silver ship. The padlock on her hold belongs to the town council.', G: 'The bottom street comes up here.', J: 'Small boot prints, down to the street and back. They are fresh.', I: 'A wooden box under the gate lamp, for somebody short to stand on.', H: 'Shelves for twelve oil cans. Two have been taken, and one brought back.', K: 'Chalk on the post, in the town clerk\u2019s writing: \u201cSearched. Not here.\u201d', Z: 'Coll Braddock\u2019s slate: two hundred and seven rowed out, none rowed back.' },
    ribs: { J: 'The cooper counted the whales on his wall. All forty came in the night before.', I: 'Silas Oake\u2019s boat, with twelve pairs of dry boots in it.', F: 'Heaps of cut stone, dug out from under the harbour.', H: 'Empty beds, neatly made. The whalers saw the whales and took their children up the hill.', G: 'Clean lamp oil in the smallest pot, and a can about the size for a child.', D: 'A council notice, nailed to the bone: \u201cDigging will continue as normal.\u201d', N: 'Scratched inside it by the whalers: \u201cSo the boy knows we heard him.\u201d', E: 'Lamp wicks, hung to dry on the lowest rail.', C: 'Eleven tea cans on a plank. Nobody came back up for them.', B: 'A stair, cut straight down through the rock. This is where the sea went.', A: 'Footprints, set hard. They all turn back at the bell, except one set.', Z: 'Oake lives on the top step of his own stairs, and sends everyone back up.' },
    won: { marsh: 'He rowed people out that morning at two pence a head. He robs them now so they\u2019ll turn round and go home.', ribs: 'Eleven pay packets, never opened. The last one says T. Pellow.' } };
  X.line = (p, k) => LINES[p]?.[k] || '';
  const D4 = FT.DIR, cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d)), rn = () => GEAR.rng(), ra = L => L[Math.floor(rn() * L.length)], the = s => s.replace(/^The /, 'the '), clampT = (v, a, b) => Math.max(a, Math.min(b, v));
  for (const k in P0) { const P = P0[k]; P.rows = P.rows.map((r, y) => [...r].map((ch, c) => ch === '#' && (y * 7 + c * 13) % 20 < P.wet * 20 && !(P.scene || []).some(q => q[0] === y && q[1] === c) ? '~' : ch).join('')); /* a marsh: most of what is in the way is water */ P.at = {}; P.h = P.rows.length; P.w = P.rows[0].length; P.rows.forEach((r, y) => [...r].forEach((ch, c) => { if (/[A-Z1-3xy$*]/.test(ch)) P.at[ch] = [y, c]; })); }
  const wallAt = (P, gate, y, c) => { const ch = P.rows[y][c]; return ch === '#' || ch === 'N' || /[xy]/.test(ch) && !gate[ch] ? 1 : ch === '~' ? 2 : 0; };

  // ================= what a character has done there =================
  const fresh = () => ({ v: 10, p: 'marsh', t: 0, met: {}, lit: {}, gate: {}, ms: null, did: {}, trips: 0 }), Ob = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  X.state = h => { if (!h.open || h.open.v !== 10) h.open = fresh(); return h.open; };
  X.mend = h => { if (h.open == null) return; const o = Ob(h.open); if (o.v !== 10) { h.open = null; return; } h.open = o; const has = (a, k) => Object.hasOwn(a, k); if (!has(P0, o.p)) o.p = 'marsh'; o.t = Number.isFinite(o.t) ? clampT(Math.round(o.t), 0, 16) : 0; o.trips = Number.isFinite(o.trips) ? Math.max(0, Math.floor(o.trips)) : 0; const met = Ob(o.met); o.met = {}; for (const p in P0) for (const k of [...Object.keys(P0[p].spots), 'N']) if (met[p + '.' + k]) o.met[p + '.' + k] = 1; const lit = Ob(o.lit), gate = Ob(o.gate); o.lit = {}; o.gate = {}; for (const p in P0) { const L = Array.isArray(lit[p]) ? lit[p].filter(k => has(P0[p].land, k)).map(String) : []; if (L.length) o.lit[p] = [...new Set(L)]; const g = Ob(gate[p]); if (g.x || g.y) o.gate[p] = { ...(g.x ? { x: 1 } : {}), ...(g.y ? { y: 1 } : {}) }; } const did = Ob(o.did); o.did = {}; for (const k in did) if (has(MS, k)) o.did[k] = 1; const m = Ob(o.ms); o.ms = has(MS, m.id) && !o.did[m.id] ? { id: m.id, st: clampT(Math.floor(+m.st) || 0, 0, MS[m.id].steps.length - 1), got: Array.isArray(m.got) ? m.got.filter(k => typeof k === 'string').slice(0, 5) : [], ...(ATL[m.cid] ? { cid: m.cid } : {}) } : null; };
  X.opens = (h, p = 'marsh') => (h?.st?.maps || 0) >= P0[p].from; X.list = h => Object.keys(P0).filter(p => X.opens(h, p)); X.place = h => P0[X.state(h).p];
  // the tiers you may choose: up to the highest you have won
  X.top = h => clampT(h.maxTier || 1, 1, 16); X.low = p => P0[p].tier; X.tier = h => { const o = X.state(h), a = Math.min(X.low(o.p), X.top(h)); return clampT(o.t || Math.min(X.top(h), Math.max(a, Math.round(GEAR.might(h)))), a, X.top(h)); };
  X.all = p => ({ ...P0[p].spots, ...(P0[p].bell ? { N: ['The Bell', 5] } : {}) }); X.met = (h, p, k) => !!h?.open?.met?.[p + '.' + k];

  // ================= a trip =================
  X.map = (h, p = X.state(h).p, t = X.tier(h)) => { const P = P0[p]; return { id: 'open', open: p, n: P.n, place: P.n, ep: P.say, tier: t, s: t, bio: P.bio, bossN: null, boss: null, danger: {}, dn: 0, rules: {}, up: 0, odd: 1 }; };
  X.go = (h, p, t) => { const o = X.state(h); if (p && P0[p] && X.opens(h, p)) o.p = p; if (t) o.t = t; o.trips++; mission(h); return X.map(h); };
  X.is = R => !!R?.map?.open; const place = R => P0[R.map.open], key = (W, y, c) => y * W.w + c;
  X.build = (R, S) => {
    const h = R.h, M = R.map, P = P0[M.open], s = X.state(h), t = M.tier, gate = s.gate[P.id] || {}, g = P.rows.map((r, y) => [...r].map((_, c) => wallAt(P, gate, y, c))), lit = s.lit[P.id] ||= ['1'];
    const w = { open: 1, h: P.h, w: P.w, cols: 7, rows: 8, g, packs: [], things: [], top: 0, left: 0, me: P.at[1].slice(), gate: -1, tier: t, weak: 0, d: {}, L: SHORE.life(t), B: SHORE.blow(t), aim: { k: 'open' }, o: { p: P.id, fights: 0, seen: 0, land: '1', lamp: { 1: K.lamp }, back: {}, party: null, bell: { n: 0, back: 0 }, bank: 0, xp: 0, tot: { salt: 0, xp: 0, items: [], cur: {}, charts: [], up: 0, opens: [], notes: [], lost: 0 }, from: [h.lvl, h.xp / GEAR.need(h.lvl)], ro: 0 } };
    w.top = clampT(w.me[0] - 4, 0, w.h - 8); w.left = clampT(w.me[1] - 3, 0, w.w - 7); if (!lit.includes('1')) lit.push('1');
    for (const k in P.land) { const [y, c] = P.at[k]; w.things.push({ k: 'land', y, c, id: k, n: P.land[k][0], art: P.land[k][1] }); } for (const k of '$*') if (P.at[k]) w.things.push({ k: 'chest', y: P.at[k][0], c: P.at[k][1], id: k }); for (const [y, c, k] of P.scene || []) w.things.push({ k, y, c, scene: 1 });
    const T = { h, w, map: M }; for (const k in P.spots) { const p = { i: w.packs.length, key: k, n: P.spots[k][0], kind: P.spots[k][1], mem: [], waves: [], y: P.at[k][0], c: P.at[k][1], y0: 0, y1: 0 }; w.packs.push(p); fill(T, p); } for (const k of ['party', 'bell']) w.packs.push({ i: w.packs.length, key: k, n: k === 'party' ? 'The burial party' : 'The bell', kind: k === 'party' ? 4 : 5, mem: [], waves: [], y: 0, c: 0, y0: 0, y1: 0 }); return w;
  };
  // free squares round a spot, nearest first by the way there
  const round = (w, y, c, n, not = new Set()) => { const seen = new Set([key(w, y, c)]), out = not.has(key(w, y, c)) ? [] : [[y, c]]; let q = [[y, c]]; while (q.length && out.length < n) { const o = []; for (const [a, b] of q) for (const [d, e] of D4) { const p = a + d, r = b + e, k = key(w, p, r); if (p < 0 || r < 0 || p >= w.h || r >= w.w || seen.has(k) || w.g[p][r]) continue; seen.add(k); o.push([p, r]); } for (const s of o.sort(() => rn() - .5)) if (out.length < n && !not.has(key(w, ...s))) out.push(s); q = o; } return out; };
  const busy = w => new Set([...w.things.filter(t => !t.scene).map(t => key(w, t.y, t.c)), ...w.packs.flatMap(p => p.mem).map(m => key(w, m.y, m.c))]);
  const seat = (R, p, ks, S) => { const w = R.w, t = R.map.tier + (S ?? K.up[p.kind]), at = round(w, p.y, p.c, ks.length, busy(w)); p.S = Math.min(20, t); p.L = SHORE.life(p.S); p.B = SHORE.blow(p.S); p.weak = GEAR.might(R.h) - p.S >= K.weak || p.kind === 1 && GEAR.might(R.h) >= p.S ? 1 : 0; p.waves = []; p.mem = at.map((s, i) => ({ r: 0, ...ks[i], y: s[0], c: s[1] })); if (p.mem[0]) p.mem[0].lead = 1; p.done = 0; };
  // a place fills up. A crowd: many, slight, two kinds. Guards: a few at full strength round a fine one. The one with a name: four tiers above the rest
  const fill = (R, p) => {
    const h = R.h, t = R.map.tier, o = R.w.o, rnd = rn; let ks;
    if (p.kind === 1) { const small = ['husk', 'hound', 'skitter', 'husk', ...(t > 1 ? ['bloater', 'wisp'] : []), ...(t > 2 ? ['archer', 'netter'] : []), ...(t > 3 ? ['chorister', 'chorister'] : [])], a = ra(['husk', 'husk', 'hound', 'skitter', ...(t > 3 ? ['chorister'] : [])]), b = ra(small.filter(k => k !== a)), n = K.crowd.n(t); ks = Array.from({ length: n }, (_, i) => { const k = i % 3 === 2 ? b : a; return { k, x: K.crowd.x * clampT(11 / FOES[k].hp, .8, 1.6), bx: K.crowd.bx }; }); }
    else if (p.kind === 2) { ks = SHORE.band(rnd, t, K.guard(t), {}).map(k => ({ k, x: .85 })); ks[0].r = 1; ks[0].tr = ra(Object.keys(TRAITS)); ks[0].x = .8; }
    else { const B = P0[o.p].boss; ks = [{ k: B.id, x: 1.1 }, ...SHORE.band(rnd, t, 2.2, {}).map(k => ({ k, x: .8 }))]; }
    seat(R, p, ks); load(R, p);
  };
  // what the first of them carries: it can be seen on him before the fight
  const chart = (h, w, t) => { const bio = P0[w.o.p].bio, L = ATLAS.filter(n => n.bio === bio && !n.g && n.tier <= t + 1 && isOpen(h, n.id)), c = EG.dropChart(h, { id: L.length ? ra(L).id : 'm0', tier: t, sum: {} }, Math.min(16, t + (rn() < .4 ? 1 : 0)), { same: L.length ? 1 : 0 }); return { k: 'chart', c, n: `A tier ${c.t} chart` }; };
  const load = (R, p) => { const h = R.h, t = R.map.tier, m = p.mem, k = p.kind; if (!m.length) return; const L = []; if (rn() < K.gear[k]) L.push({ k: 'item', it: GEAR.found(h.cls, Math.min(17, t + (k === 3 ? 2 : 0)), { h: 1 }) }); if (rn() < K.ember[k]) L.push({ k: 'ember', c: ra(['flux', 'flux', 'graft', 'zenith', 'hollow']), n: 1 }); if (rn() < K.chart[k]) L.push(chart(h, R.w, t)); L.forEach((c, i) => { if (m[i]) m[i].carry = c; }); p.bears = L[0]?.k || null; };

  // ================= after everything you do =================
  const note = (R, s, o = {}) => R.S.ev.push({ t: 'note', s, ...o });
  X.after = R => {
    const S = R.S, w = R.w, o = w.o; if (S.over || !S.quiet) return; let some = 0;
    for (const p of w.packs) if (S.ps[p.i] === 2 && !p.done) { p.done = 1; some++; over(R, p); } if (some) { o.fights += some; again(R); partyGo(R); FT.bring(S); }
    const [y, c] = [S.me.y, S.me.c], t = w.things.find(t => t.y === y && t.c === c && !t.scene && !t.used); if (t?.k === 'land') landed(R, t); if (t?.k === 'chest') chest(R, t);
  };
  // one place beaten: what it pays, the first time and every time
  const over = (R, p) => {
    const S = R.S, w = R.w, o = w.o, t = R.map.tier, h = R.h, k = p.key === 'bell' ? 'N' : p.key; let v = p.kind < 4 ? 1 : 1, sh = K.salt[p.kind], xp = K.xp[p.kind]; if (p.kind === 4) { const n = o.party?.n || 6; sh = .05 * n; xp = .05 * n; o.party = { n: 0, back: o.fights + K.back + 2 }; w.things = w.things.filter(t => t.k !== 'coffin'); S.ev.push({ t: 'things' }); if (n > 8) give(R, { k: 'item', it: GEAR.found(h.cls, Math.min(17, t + 1), { h: 1 }) }); give(R, { k: 'ember', c: ra(['graft', 'zenith', 'hollow']), n: 1 }); note(R, `The coffin was full of salt. ${n} of them were carrying it`); }
    if (p.kind === 5) { sh = .1; xp = .15; o.bell.n++; o.bell.up = 0; note(R, o.bell.n < 3 ? 'The bell holds more now. Take it, or ring again' : 'The bell is full. Take what it holds'); if (step(h)?.rings && o.bell.n >= step(h).rings) next(R); }
    give(R, { k: 'salt', n: Math.max(1, Math.round(GEAR.salt(t) * sh * (p.pay || 1))) }); o.xp += GEAR.xpOf(t, 0) * xp; o.back[p.key] = o.fights + 1 + K.back; p.mem = []; p.waves = []; p.bears = null; p.pay = 1;
    const s = X.state(h), id = o.p + '.' + k; if (P0[o.p].spots[k] || k === 'N') { if (!s.met[id]) { s.met[id] = 1; give(R, p.kind === 1 ? { k: 'salt', n: Math.round(GEAR.salt(t) * .4) } : { k: 'ember', c: ra(['flux', 'graft', 'zenith', 'hollow']), n: 1 }); if (p.kind === 3) { (s.gate[o.p] ||= {}).y = 1; way(R, 'y'); } note(R, p.kind === 3 ? LINES.won[o.p] : X.line(o.p, k), { n: X.all(o.p)[k][0], first: 1 }); } }
    const m = s.ms, q = step(h); if (m && q && MS[m.id].p === o.p) { if (q.downs && q.downs.includes(k) && !m.got.includes(k)) { m.got.push(k); if (q.downs.every(x => m.got.includes(x))) next(R); } else if (q.down === k) next(R); }
  };
  const way = (R, k) => { const w = R.w, P = P0[w.o.p], [y, c] = P.at[k]; if (!w.g[y][c]) return; w.g[y][c] = 0; R.S.ev.push({ t: 'things' }); note(R, `${P.gate[k].replace(/^./, x => x.toUpperCase())} is open for good`); };
  const give = (R, g) => { R.S.got.push(g); R.S.ev.push({ t: 'loot', what: g, y: R.S.me.y, c: R.S.me.c }); };
  const chest = (R, t) => { const o = R.w.o, h = R.h; t.used = 1; o.back['c' + t.id] = o.fights + K.back + 1; give(R, { k: 'salt', n: Math.round(GEAR.salt(R.map.tier) * .15) }); if (rn() < .3) give(R, { k: 'item', it: GEAR.found(h.cls, R.map.tier, { h: 1 }) }); else if (rn() < .4) give(R, { k: 'ember', c: ra(['flux', 'graft']), n: 1 }); R.S.ev.push({ t: 'things' }); if (step(h)?.chest === t.id) next(R); };
  // places fill up again once you are well away
  const again = R => { const w = R.w, o = w.o, me = R.S.me; for (const p of w.packs) if (p.kind < 4 && p.done && !(o.back[p.key] > o.fights) && cheb(p.y, p.c, me.y, me.c) >= K.far && !(o.party?.n && road(o)[o.party.i] === p.key)) { fill(R, p); R.S.ps[p.i] = 0; } for (const t of w.things) if (t.k === 'chest' && t.used && !(o.back['c' + t.id] > o.fights) && cheb(t.y, t.c, me.y, me.c) >= K.far) t.used = 0; };

  // ================= landings: mended, and what you carry is safe =================
  X.lamp = (R, k) => !(R.w.o.lamp[k] > R.w.o.fights);
  const landed = (R, t) => {
    const S = R.S, w = R.w, o = w.o, h = R.h, lit = X.state(h).lit[o.p], first = !lit.includes(t.id), hurt = S.me.hp < S.me.max || S.fl < R.K.flasks, was = o.land; o.land = t.id; if (first) lit.push(t.id); const kept = X.bank(R);
    if (hurt && (first || X.lamp(R, t.id))) { o.lamp[t.id] = o.fights + K.lamp; const n = S.me.max - S.me.hp; S.me.hp = S.me.max; S.fl = R.K.flasks; for (const p of S.pals) if (p.hp > 0) p.hp = p.max; if (R.K.hand?.k && !S.pals.some(p => p.id === 'p0' && p.hp > 0)) { S.pals = S.pals.filter(p => p.id !== 'p0'); FT.hands(S, 1); FT.follow(S); S.ev.push({ t: 'spawn', id: 'p0' }); } S.ev.push({ t: 'heal', id: 'me', n }, { t: 'things' }); note(R, 'The lantern mends you and fills your flasks', { n: t.n }); } else if (kept) note(R, `${kept} ${kept === 1 ? 'thing is' : 'things are'} safe now`, { n: t.n }); else if (first || was !== t.id) note(R, first ? 'You can travel here from the plan now' : X.lamp(R, t.id) ? 'You need no mending' : `Its lantern is lit again after ${o.lamp[t.id] - o.fights} more fight${o.lamp[t.id] - o.fights === 1 ? '' : 's'}`, { n: t.n });
  };
  // what was picked up goes to the character himself. Gives how many things that was
  X.bank = R => {
    const S = R.S, o = R.w.o, h = R.h, T = o.tot, L = S.got.slice(o.bank); o.bank = S.got.length; let n = 0;
    for (const g of L) { if (g.k === 'salt') { h.dust += g.n; T.salt += g.n; continue; } n += g.n > 0 && g.k === 'ember' ? g.n : 1; if (g.k === 'item') { const it = JSON.parse(JSON.stringify(g.it)); it.nw = 1; h.bag.push(it); T.items.push(it.id); } if (g.k === 'ember') { h.cur[g.c] = (h.cur[g.c] || 0) + g.n; T.cur[g.c] = (T.cur[g.c] || 0) + g.n; } if (g.k === 'chart') { if (h.charts.length < EG.CAPC) { h.charts.push(g.c); T.charts.push(g.c); } else { const v = EG.saltOf({ k: 'chart', c: g.c }, h); h.dust += v; T.salt += v; } } }
    while (h.bag.length > BAG) { const Q = h.bag.filter(x => x.r < 3 && !x.lock && !T.items.includes(x.id)); if (!Q.length) break; const x = Q.reduce((a, b) => b.t < a.t ? b : a); h.bag.splice(h.bag.indexOf(x), 1); h.dust += GEAR.sell(x); }
    learn(R); return n;
  };
  const learn = R => { const o = R.w.o, h = R.h, x = Math.round(o.xp); if (!x) return; o.xp = 0; o.tot.xp += x; const up = gainXp(h, x); if (h.opened) { o.tot.opens.push(...h.opened); delete h.opened; } if (up) { o.tot.up += up; if (R.S.quiet && !R.S.over) { R.kit(); FT.refit(R.S, R.K); note(R, `You are level ${h.lvl} now`); } } };
  // to a landing you have reached, from anywhere, with nobody awake
  X.canJump = (R, k) => R.S.quiet && !R.S.over && X.state(R.h).lit[R.w.o.p].includes(k); X.jump = (R, k) => X.canJump(R, k) && R.act(S => { [S.me.y, S.me.c] = P0[R.w.o.p].at[k]; for (const p of S.pals) p.y = -9; S.ev.push({ t: 'move', id: 'me', y: S.me.y, c: S.me.c, how: 'blink' }); FT.scroll(S); }, 0);
  X.home = R => { if (!R.S.quiet || R.S.over) return false; R.S.over = 'home'; R.S.ev.push({ t: 'over', how: 'home' }); return true; };

  // ================= calling, the bell, the burial party =================
  const awakeN = S => FT.awake(S).length + S.waves.reduce((a, w) => a + w.ks.length, 0);
  // the nearest pack that hears you: { p, n, d } or null. In a fight they come at the end of the turn, and pay half as much again if three still stand
  X.canCall = R => { const S = R.S, w = R.w; if (S.over || !X.is(R) || S.waves.length) return null; const D = X.dist(w, [S.me.y, S.me.c], K.call), up = awakeN(S); let b = null; for (const p of w.packs) { if (p.kind === 3 || S.ps[p.i] === 2 || !p.mem.length) continue; const d = Math.min(...p.mem.map(m => D.get(key(w, m.y, m.c)) ?? 99)); if (d <= K.call && (S.quiet || up + p.mem.length <= 11) && (!b || d < b.d)) b = { p, n: p.mem.length, d, pay: !S.quiet && FT.awake(S).length >= 3 ? 1 : 0 }; } return b; };
  X.call = R => { const q = X.canCall(R); if (!q) return false; return R.act(S => { const p = q.p; S.ev.push({ t: 'called', n: q.n, at: p.n }); if (S.quiet) return gather(R, p, 1); if (q.pay) p.pay = K.more; const dy = p.y - S.me.y, dc = p.c - S.me.c; S.foes = S.foes.filter(e => e.pk !== p.i); S.ps[p.i] = 2; S.waves.push({ t: S.turn + 1, L: null, from: Math.abs(dy) >= Math.abs(dc) ? dy < 0 ? 'n' : 's' : dc < 0 ? 'w' : 'e', ks: p.mem.map(({ y, c, ...m }) => ({ ...m, L: p.L })) }); S.n0 += p.mem.length; FT.waveSpots(S); }, 0); };
  // they come to you: they stand at the edge of the window on their own side (all: on every side), awake
  const gather = (R, p, near) => { const S = R.S, w = R.w, D = X.dist(w, [S.me.y, S.me.c], 9), at = []; for (let y = S.top; y < S.top + 8; y++) for (let c = S.col; c < S.col + 7; c++) { const d = D.get(key(w, y, c)); if (d >= 3 && !FT.at(S, y, c)) at.push([y, c, near ? cheb(y, c, p.y, p.c) + (d < 4 ? 2 : 0) : (d > 4 ? 0 : 3) + rn() * 3]); } at.sort((a, b) => a[2] - b[2]); if (!at.length) return false; S.foes = S.foes.filter(e => e.pk !== p.i); S.ps[p.i] = 0; p.mem = p.mem.slice(0, at.length); p.mem.forEach((m, i) => { m.y = at[i][0]; m.c = at[i][1]; }); FT.bring(S); FT.wake(S, p.i, 'called'); };
  X.bell = R => { const P = place(R), w = R.w, S = R.S; if (!P.bell || !S.quiet || S.over) return null; const [y, c] = P.at.N, b = w.o.bell, near = cheb(y, c, S.me.y, S.me.c) <= 1; return { y, c, near, n: b.n, wait: b.n ? 0 : Math.max(0, b.back - w.o.fights), ring: b.n < 3 && !(b.back > w.o.fights && !b.n), take: b.n > 0, come: 5 + b.n }; };
  X.ring = R => { const q = X.bell(R); if (!q?.near || !q.ring) return false; return R.act(S => { const p = R.w.packs.find(p => p.key === 'bell'), t = R.map.tier; [p.y, p.c] = [q.y, q.c]; seat(R, p, SHORE.band(rn, t, 3 + q.n * .8, { not: ['cart', 'buoy'] }).map((k, i) => ({ k, x: .7, ...(i || !q.n ? {} : { r: 1, tr: ra(Object.keys(TRAITS)) }) })), q.n); p.done = 0; R.w.o.bell.up = 1; if (q.n) p.waves = [{ t: 2, ks: SHORE.band(rn, t, 1.5 + q.n * .5, { small: 1 }), x: .7, from: ra(['n', 's', 'w', 'e']) }]; S.ev.push({ t: 'ring' }); return gather(R, p, 0); }, 0); };
  X.takeBell = R => { const q = X.bell(R); if (!q?.near || !q.take) return false; return R.act(() => { const t = R.map.tier; give(R, { k: 'salt', n: Math.round(GEAR.salt(t) * [.2, .5, 1.1][q.n - 1]) }); if (q.n > 1) give(R, { k: 'item', it: GEAR.found(R.h.cls, Math.min(17, t + q.n - 1), { h: 1 }) }); if (q.n > 2) { give(R, chart(R.h, R.w, t)); give(R, { k: 'ember', c: ra(['graft', 'hollow', 'zenith']), n: 1 }); } R.w.o.bell = { n: 0, back: R.w.o.fights + K.back + 3 }; }, 0); };
  // it goes one place further after each of your fights, never while you could see it, and gathers whoever sleeps where it comes
  const road = o => P0[o.p].party?.[(o.party?.r || 0) % P0[o.p].party.length] || []; X.road = R => road(R.w.o);
  const partyGo = R => {
    const w = R.w, o = w.o, S = R.S, P = place(R); if (!P.party) return; const p = w.packs.find(p => p.key === 'party'), far = k => cheb(...P.at[k], S.me.y, S.me.c) > 6, off = q => { S.foes = S.foes.filter(e => e.pk !== q.i); S.ps[q.i] = 2; q.done = 1; q.mem = []; };
    const at = (k, n) => { const s = w.packs.find(q => q.key === k); let more = 0; if (S.ps[s.i] < 2 && s.mem.length) { more = 2; off(s); o.back[k] = o.fights + K.back; } o.party.n = Math.min(12, n + more); [p.y, p.c] = P.at[k]; w.things = w.things.filter(t => t.k !== 'coffin'); w.things.push({ k: 'coffin', y: p.y, c: p.c, scene: 1 }); const t = R.map.tier, N = o.party.n, big = t > 3 ? 'bearer' : 'crab'; seat(R, p, [{ k: big, x: .8 }, ...Array.from({ length: Math.min(6, N - 1) }, () => ({ k: 'husk', x: .6, bx: .6 }))], 0); if (N > 7) p.waves = [{ t: 2, ks: Array(N - 7).fill('husk'), x: .6, bx: .6 }]; S.ps[p.i] = 0; S.ev.push({ t: 'things' }); return more; };
    if (!o.party?.n) { if (o.fights < Math.max(2, o.party?.back || 0)) return; const r = Math.floor(rn() * P.party.length), k = P.party[r][0]; if (!far(k)) return; o.party = { r, i: 0, n: 5 }; at(k, 4); return note(R, `A burial party has set out from ${the(P.spots[k][0])}. The more who join, the more the coffin holds`); }
    if (S.ps[p.i] === 2) return; const L = road(o), a = L[o.party.i], b = L[o.party.i + 1]; if (!far(a) || b && !far(b)) return; off(p); if (!b) { o.party = { n: 0, back: o.fights + K.back }; w.things = w.things.filter(t => t.k !== 'coffin'); S.ev.push({ t: 'things' }); return note(R, 'The burial party has sunk its coffin'); } o.party.i++; at(b, o.party.n); note(R, `The burial party is at ${the(P.spots[b][0])} now, ${o.party.n} of them`);
  };

  // ================= finding the way =================
  X.dist = (w, from, n = 999, stop) => { const D = new Map([[key(w, ...from), 0]]); let q = [from]; for (let s = 1; s <= n && q.length; s++) { const o = []; for (const [y, c] of q) for (const [d, e] of D4) { const a = y + d, b = c + e, k = key(w, a, b); if (a < 0 || b < 0 || a >= w.h || b >= w.w || D.has(k) || w.g[a][b] || stop?.has(k)) continue; D.set(k, s); o.push([a, b]); } q = o; } return D; };
  // squares on which somebody would wake, over the whole place: square -> pack
  X.hot = R => { const S = R.S, w = R.w, o = new Map(), n = T10.wake - (FT.has(S, 'ghush') ? 1 : 0); for (const p of w.packs) if (S.ps[p.i] < 2) for (const m of p.mem) for (const k of X.dist(w, [m.y, m.c], n).keys()) o.set(k, p.i); return o; };
  // the way to a square that wakes nobody, or as near to it as that goes; then stop says who lies across it
  X.way = (R, y, c) => { const S = R.S, w = R.w, hot = X.hot(R), me = [S.me.y, S.me.c], T = X.dist(w, [y, c]), D = X.dist(w, me, 999, hot), v = k => T.get(k) ?? 999; let b = key(w, ...me); for (const k of D.keys()) if (v(k) < v(b) || v(k) === v(b) && D.get(k) < D.get(b)) b = k; const path = []; let k = b; while (D.get(k) > 0) { const Y = Math.floor(k / w.w), C = k % w.w; path.unshift([Y, C]); const q = D4.map(d => key(w, Y + d[0], C + d[1])).find(q => D.get(q) === D.get(k) - 1); if (q == null) break; k = q; } return { path, left: v(b) }; };
  // goes there in one go, as far as that wakes nobody. wake: then takes the last steps as well
  X.walk = (R, y, c, wake) => { const s = X.way(R, y, c); let did = false, i = 0; while (i < s.path.length && R.S.quiet && !R.S.over && !R.ask) { let j = -1; const T = FT.steps(R.S); for (let q = Math.min(s.path.length - 1, i + 12); q >= i; q--) if (T[FT.key(R.S, ...s.path[q])] && !Object.keys(FT.wakesAt(R.S, ...s.path[q])).length) { j = q; break; } if (j < 0 || !R.step(...s.path[j])) break; did = true; i = j + 1; } if (!s.left || !wake || did && s.path.length > 6 && s.left > 4) return did; const T = Object.values(FT.steps(R.S)), D = X.dist(R.w, [y, c]), g = T.filter(p => Object.keys(FT.wakesAt(R.S, p.y, p.c)).length).sort((a, b) => (D.get(key(R.w, a.y, a.c)) ?? 99) - (D.get(key(R.w, b.y, b.c)) ?? 99) || a.n - b.n)[0]; if (g) return R.step(g.y, g.c) || did; if (did) return did; const at = p => D.get(key(R.w, p.y, p.c)) ?? 999, b = T.sort((a, b) => at(a) - at(b) || a.n - b.n)[0]; return !!b && at(b) < at(R.S.me) && R.step(b.y, b.c); };
  // where one could sensibly go now, best first: { k: pack land chest bell, y, c, n, s, id }
  X.targets = (R, max = 3) => {
    const S = R.S, w = R.w, o = w.o, h = R.h, P = place(R), D = X.dist(w, [S.me.y, S.me.c]), far = (y, c) => D.get(key(w, y, c)) ?? 999, L = [], hurt = S.me.hp < S.me.max * .5, g = X.goal(R), st = n => n === 1 ? '1 step' : n + ' steps', add = (k, y, c, n, s, v, id) => { const d = far(y, c); if (d > 0 && d < 999) L.push({ k, y, c, n, s, v, id }); };
    for (const t of w.things) if (t.k === 'land') { const lit = X.state(h).lit[o.p].includes(t.id), d = far(t.y, t.c); if (hurt && X.lamp(R, t.id)) add('land', t.y, t.c, t.n, 'Its lantern mends you', -90 + d * .1, t.id); else if (S.got.length > o.bank && S.got.slice(o.bank).some(q => q.k !== 'salt')) add('land', t.y, t.c, t.n, `${S.got.slice(o.bank).filter(q => q.k !== 'salt').length} things to make safe`, d + 6, t.id); else if (!lit) add('land', t.y, t.c, t.n, `A lantern, ${st(d)}`, d + 3, t.id); } else if (t.k === 'chest' && !t.used) add('chest', t.y, t.c, 'A chest', st(far(t.y, t.c)), far(t.y, t.c) - 3, t.id);
    const b = X.bell(R); if (b && !b.near && (b.ring || b.take)) { const q = D4.map(d => [b.y + d[0], b.c + d[1]]).sort((p, r) => far(...p) - far(...r))[0]; add('bell', q[0], q[1], 'The bell', b.take ? 'It holds something' : `${b.come} answer it`, b.take ? -20 : far(...q), 'N'); }
    for (const p of w.packs) if (S.ps[p.i] < 2 && p.mem.length && p.key !== 'bell') add('pack', p.y, p.c, p.n, `${p.S > R.map.tier ? `Tier ${p.S}, ` : ''}${p.mem.length} asleep${p.bears ? `, ${{ item: 'gear', ember: 'an ember', chart: 'a chart' }[p.bears]}` : ''}`, far(p.y, p.c) + (p.kind === 3 ? 40 : 0) - (p.bears ? 5 : 0), p.key); if (g) for (const t of L) if (t.id === g.k) { t.v = -50; t.goal = 1; } return L.sort((a, b) => a.v - b.v).slice(0, max);
  };

  // ================= missions: shore, chart, shore. One at a time, in order, and each once =================
  const MS = X.MISSIONS = {
    weir: { id: 'weir', p: 'marsh', n: 'The broken weir', who: 'Dot', why: 'The lower causeway has been under water since the weir broke. The chart to the weir went down with the Wreck.', steps: [{ t: 'Open the chest at the Wreck', chest: '$' }, { t: 'Win Broken Weir', chart: 1, cid: 'm3' }, { t: 'Beat whoever holds the Sluice', down: 'C', open: 'x' }] },
    widow: { id: 'widow', p: 'marsh', n: 'Seven husbands', who: 'Mrs Lantry', why: 'Dorcas Vine came through the marsh with other people\u2019s rings in her pocket. Somebody at each of three places saw which way she went.', steps: [{ t: 'Clear Withy Cut, Long Hide and Sheep Wash', downs: ['E', 'G', 'J'] }, { t: 'Catch Dorcas Vine', chart: 1, aim: 'run', who: 'r_widow' }, { t: 'Open her box at the Tar House', down: 'H' }] },
    bell: { id: 'bell', p: 'ribs', n: 'What the bell was for', who: 'Dot', why: 'The whalers hung that bell to answer the boy\u2019s, so he\u2019d know somebody had heard. Something else answers it now, from the far side of the bones.', steps: [{ t: 'Ring the bell twice before you take what it holds', rings: 2 }, { t: 'Hold the winch', chart: 1, aim: 'hold' }, { t: 'Go through the bones to Harpoon Row', down: 'H', open: 'x' }] },
    oak: { id: 'oak', p: 'ribs', n: 'Bring the diver up', who: 'Mrs Lantry', why: 'Silas Oake took eleven men down under the harbour and still has their wages. Eleven families would like to know why.', steps: [{ t: 'Clear Flensing Yard and the Slipway', downs: ['C', 'I'] }, { t: 'Strip his wreck', chart: 1, aim: 'strip' }, { t: 'Finish it with Silas Oake at the Skull', down: 'Z' }] },
  };
  // the one under way: the first that is not done on a shore that is open
  const mission = X.mission = h => { const s = X.state(h); if (!s.ms) { const m = Object.values(MS).find(m => !s.did[m.id] && X.opens(h, m.p)); if (m) s.ms = { id: m.id, st: 0, got: [] }; } return s.ms; };
  const step = h => { const m = h.open?.ms; return m ? MS[m.id].steps[m.st] : null; }; X.step = step;
  X.stepText = h => { const s = step(h), m = h.open?.ms; if (!s) return ''; if (s.downs) { const L = s.downs.filter(k => !m.got.includes(k)).map(k => the(P0[MS[m.id].p].spots[k][0])); return `Clear ${L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]}`; } return s.chart && m.cid && !s.cid ? `${s.t} at ${ATL[m.cid].n}` : s.t; };
  // where it wants you on this shore
  X.goal = R => { const m = R.h.open?.ms, s = step(R.h), P = place(R); if (!m || !s || s.chart || MS[m.id].p !== R.w.o.p) return null; let k = s.rings ? 'N' : s.chest || s.down; if (s.downs) { const D = X.dist(R.w, [R.S.me.y, R.S.me.c]); k = s.downs.filter(k => !m.got.includes(k)).sort((a, b) => (D.get(key(R.w, ...P.at[a])) ?? 999) - (D.get(key(R.w, ...P.at[b])) ?? 999))[0]; } return k ? { k, y: P.at[k][0], c: P.at[k][1] } : null; };
  // the chart a mission asks for is given to you, and given again if it is lost
  X.msChart = h => { const m = h.open?.ms, s = step(h); if (!m || !s?.chart) return null; let c = h.charts.find(c => c.ms === m.id); if (!c) { const t = clampT(h.maxTier || 1, AIMS.K.from, 16); if (!ATL[m.cid]) m.cid = s.cid || ATLAS.filter(n => !n.g && isOpen(h, n.id) && n.tier <= t).sort((a, b) => b.tier - a.tier)[0].id; c = { ...EG.mk(m.cid, Math.max(ATL[m.cid].tier, s.cid ? ATL[m.cid].tier : Math.max(AIMS.K.from, t - 1))), ms: m.id, ...(s.aim ? { aim: s.aim } : {}), ...(s.who ? { who: s.who } : {}) }; h.charts.push(c); } return c; };
  const next = R => { const h = R.h, s = X.state(h), m = s.ms; m.st++; m.got = []; const q = step(h); if (!q) { s.did[m.id] = 1; s.ms = null; const it = GEAR.drop(h, Math.min(17, R.map.tier + 1), 1, 1); give(R, { k: 'item', it }); note(R, 'The mission is done', { n: MS[m.id].n, big: 1 }); mission(h); } else { if (q.chart) X.msChart(h); note(R, X.stepText(h), { n: q.chart ? 'The chart is in your case' : MS[m.id].n, big: 1 }); } };
  // a chart was won (engine.js settle): was it the one a mission wanted
  X.chartWon = (h, M) => { const m = h.open?.ms, s = step(h); if (!m || !s?.chart || M.chart?.ms !== m.id) return null; m.st++; m.got = []; delete m.cid; const q = step(h); if (q?.open) (X.state(h).gate[MS[m.id].p] ||= {})[q.open] = 1; return { n: MS[m.id].n, s: X.stepText(h) }; };

  // ================= the end of a trip =================
  // the same shape as settle() in engine.js, so that the same sheet can show it
  X.settle = (h, R) => {
    const S = R.S, o = R.w.o, T = o.tot, fell = S.over !== 'home', lost = fell ? S.got.slice(o.bank).filter(g => g.k !== 'salt') : []; if (fell) { S.over = 'lost'; o.bank = S.got.length; learn(R); } else X.bank(R);
    h.st.kills += S.kills; h.st.turns += S.turns + S.turn; if (fell) h.st.deaths++; h.last = Date.now(); h.pending = null; const items = [...h.bag, ...Object.values(h.hgear)].filter(i => T.items.includes(i.id));
    return { won: !fell, open: 1, first: false, kills: S.kills, turns: S.turns + S.turn, fights: o.fights, hurt: S.hurt, items, cur: T.cur, other: [], notes: fell && lost.length ? [`You lost ${lost.length} ${lost.length === 1 ? 'thing' : 'things'} you had not taken to a landing.`] : [], sold: 0, xp: T.xp, salt: T.salt, up: T.up, opens: T.opens, lv: { from: o.from[0], x0: o.from[1], to: h.lvl, x1: h.xp / GEAR.need(h.lvl) }, charts: T.charts, lures: {}, letters: {}, keys: {}, nearly: [], lost, choice: h.pick };
  };
  // somebody with water between you and him goes round by a way you cannot see, and comes in where he can get at you: two turns without a way there, and he is there
  FT.MODE.open = { end(S) { let F = null; for (const e of FT.awake(S)) { F ??= FT.flood(S, S.me); if (FT.key(S, e.y, e.c) in F) { e.cut = 0; continue; } if ((e.cut = (e.cut || 0) + 1) < 2) continue; let b = null, bv = 99; for (const k in F) { const y = Math.floor(k / S.w.w), c = k % S.w.w, v = Math.abs(y - e.y) + Math.abs(c - e.c); if (v < bv && F[k] > 1 && !FT.at(S, y, c)) { bv = v; b = [y, c]; } } if (b) { [e.y, e.c] = b; e.cut = 0; FT.tell(S, { t: 'move', id: e.id, y: b[0], c: b[1], how: 'follow' }); } } } };

  // ================= for the bots: nobody is awake, what does a sensible player do next =================
  X.auto = (R, o = {}) => { const S = R.S, w = R.w; if (!S.quiet) return false; if (S.me.hp < S.me.max * .5) { const L = X.targets(R, 9).filter(t => t.k === 'land' && X.lamp(R, t.id)), k = L.find(t => X.canJump(R, t.id)); if (k) return X.jump(R, k.id); if (L[0]) { if (X.walk(R, L[0].y, L[0].c, 1)) return true; } if (S.fl) return R.drink(); if (o.home) return X.home(R); } const b = X.bell(R); if (b?.near && (b.ring || b.take)) return b.take && (!b.ring || S.me.hp < S.me.max * .7) ? X.takeBell(R) : X.ring(R); if (o.call !== 0 && X.canCall(R) && rn() < .5) return X.call(R); for (const t of X.targets(R, 8)) if ((t.k !== 'pack' || t.id !== 'Z' || o.brave) && X.walk(R, t.y, t.c, 1)) return true; return X.call(R) || false; };
  return X;
})();
if (typeof module !== 'undefined') { module.exports = { ...require('./aims.js'), OPEN }; globalThis.OPEN = OPEN; }
