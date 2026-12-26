'use strict';
// GRAVETIDE - open shores: lasting places that loop, with crowds to let a build loose on, landings, an event and somebody much too strong. Why: studio/open/DESIGN.md. No DOM in here. Loaded after endgame.js.
// The rules of the fight are the same as on a map: world.js slides a window of ROWS by COLS over the place, sideways as well. What is different is here: who lies where, what comes back, falling, the lanterns, calling, missions.
// h.open = what the character has done there and where he is: a plain object that is saved. C.W.o is the same object while he is out.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./endgame.js'), require('./world.js'), require('./engine.js')); // the engine last: its settle() is the one everybody means

const OPEN = (() => {
  const endMap = typeof module !== 'undefined' ? require('./engine.js').settle : settle; // in node endgame.js puts its own settle() in the global place
  const X = {}, K = X.K = { back: 5, far: 8, call: 14, most: 14, more: 1.25, over: 2, crowd: 4, body: .34, blow: 1, lamp: 5, party: 2, rings: 3, ropes: 3, wade: 6, purse: 2.2, lift: { 1: [[5, 8], [6, 10], [9, 11], [12, 14]], 2: [[5, 8], [2, 3], [1, 2], [5, 7]], 3: [[2, 4], [2, 4], [2, 4], [5, 9]], 4: [[4, 6], [4, 7], [6, 8], [8, 10]], 5: [[11, 15], [11, 15], [11, 15], [11, 15]] } };
  // from (on a place): maps won before it opens, sea: the best tier won that opens it. base: places up to this strength are always dry there. stair: where the way down stands (row, first column, tier that opens it), ring: the bell's name, kind and strength. back: fights until a place fills up again, far: never nearer to you than this. call: how far a pack hears you, in steps. most: bodies on the ground when you call. more: what a called pack is worth, crowd: if so many were still standing when you called. over: a called place is never more than this much stronger than the fight you are in. body, blow: life and blow of one of a crowd. lamp: fights until a landing's lantern is lit again. ropes: how often you may fall in a trip. wade: so far beneath you, they walk off instead of fighting. purse: how much more salt and experience one of them is worth than on a chart, so that a turn here pays about 85% of a turn on a chart of that strength (studio/open/compare.js).
  // lift: by kind (1 crowd, 2 guards, 3 corner, 4 burial party, 5 the bell), how many tiers more life and harder blows they have than the number of their place (up to 5, 6 to 9, 10 to 13, above), so that it is as dangerous as the words say: measured by studio/open/fair.js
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
      spots: { A: ['Cockle Bank', 1, 2], B: ['Eel Beds', 1, 3], C: ['The Sluice', 2, 4], D: ['Tern Hide', 1, 4], E: ['Withy Cut', 1, 5], F: ['The Wreck', 2, 6], G: ['Long Hide', 1, 7], H: ['Tar House', 2, 9], I: ['Reed Gate', 1, 8], J: ['Sheep Wash', 1, 8], K: ['Black Pool', 1, 10], Z: ['The Ferry', 3, 12] }, // name, kind (1 a crowd, 2 guards, 3 the hard corner), strength on the scale of the chart tiers. It never changes
      land: { 1: ['The Landing', 'gear'], 2: ['The Old Weir', 'skills'], 3: ['The North Stair', 'tree'] }, party: [['A', 'D', 'G', 'F'], ['B', 'E', 'J', 'K'], ['D', 'H', 'I', 'F']],
      boss: { id: 'r_ferryman', guard: ['crab', 'crab', 'crab', 'crab'], wake: 3, keep: c => c >= 14, line: 'keeps the Ferry' },
      scene: [[18, 14, 'wreck'], [3, 13, 'ferry']],
      gate: { x: 'the lower causeway', y: 'the ferry steps' }, chest: 'the Wreck', wet: .6, from: 7, base: 5, stair: [31, 7, 4],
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
      spots: { A: ['Gull Flat', 1, 16], B: ['The Salt Pans', 1, 15], C: ['Flensing Yard', 2, 14], D: ['The Knuckles', 1, 12], E: ['Kelp Racks', 1, 13], F: ['Tail Bank', 1, 9], G: ['The Try Pots', 1, 11], H: ['Harpoon Row', 2, 10], I: ['The Slipway', 2, 8], J: ['Cooper\u2019s Hut', 1, 7], Z: ['The Skull', 3, 17] },
      land: { 1: ['The Jawbone', 'gear'], 2: ['The Oil Store', 'skills'], 3: ['The Spine', 'tree'] }, party: null, bell: 'N',
      boss: { id: 'r_diver', guard: ['brute', 'crab', 'crab', 'hound'], wake: 3, keep: (c, y) => c >= 14 && y <= 8, line: 'keeps the Skull' },
      scene: [[18, 9, 'ribbell'], [3, 15, 'skull'], [16, 4, 'ribs'], [18, 14, 'ribs'], [15, 14, 'ribs'], [9, 6, 'ribs'], [25, 12, 'ribs']],
      gate: { x: 'the way through the ribs', y: 'the back of the Skull' }, chest: 'Harpoon Row', wet: .15, from: 7, sea: 6, base: 8, ring: ['The Bell', 5, 13],
    },
  };
  X.PLACES = P0;
  const key = (W, y, c) => y * W.w + c, solid = g => g === ROCK || g === DEEP, cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d)), D8 = BOARD.DIR;
  for (const k in P0) { const P = P0[k]; P.rows = P.rows.map((r, y) => [...r].map((ch, c) => ch === '#' && (y * 7 + c * 13) % 20 < P.wet * 20 && !(P.scene || []).some(q => q[0] === y && q[1] === c) ? '~' : ch).join('')); /* a marsh: most of what is in the way is water, and a wreck stands here and there */ P.at = {}; P.h = P.rows.length; P.w = P.rows[0].length; P.rows.forEach((r, y) => [...r].forEach((ch, c) => { if (/[A-Z1-9xy$*]/.test(ch)) P.at[ch] = [y, c]; })); const N = P.at[P.bell]; if (N) P.rows[N[0]] = P.rows[N[0]].slice(0, N[1]) + '#' + P.rows[N[0]].slice(N[1] + 1); }
  for (const k in P0) { const P = P0[k]; if (P.stair) for (let i = 0; i < 6; i++) { const y = P.stair[0] + (i / 3 | 0), c = P.stair[1] + i % 3; P.rows[y] = P.rows[y].slice(0, c) + '#' + P.rows[y].slice(c + 1); } }

  // ================= the sea, and what a place is worth (9.0) =================
  // For the screens. p: 'marsh' or 'ribs'. k: a place's letter (Z the corner, N the bell in the Ribs), a landing's number, '$' the chest, '*' the shrine, or 'stair' the way down
  //   OPEN.S(p, k) its strength.  OPEN.need(p, k) the tier to win before it is dry, 0 if it always is.  OPEN.dry(h, p, k).  OPEN.sea(h) the best tier really won
  //   OPEN.rise(h, was) what rose when the sea fell from was to now: [{ p, k, n, S }], weakest first; settle() gives the same as res.rise
  //   OPEN.prize(p, k, h) { k, n } what the first win there gives.  OPEN.met(h, p, k) true once that is done.  OPEN.line(p, k) its line of the story, OPEN.LINES.first the one said the very first time
  //   OPEN.pay(h, S) 1, 1/3 or 0: what is still paid at strength S.  OPEN.rungs(h) the ladder.  OPEN.stair(C) { y, c, near, open, at }: y, c the square you go in from, at: top left of the 3 by 2 it stands on. y, c are squares of the place
  // the best tier of a chart really won. Before 9.0 nobody wrote it down: then it is what he has won since the beginning, 16 at most
  const seaOf = h => Math.min(16, Math.max(0, ...Object.entries(h?.done || {}).filter(([k, v]) => v && ATL[k]).map(([k, v]) => Math.max(ATL[k].tier, +v || 0)), (h?.maxTier || 1) > 1 ? h.maxTier : 0));
  X.sea = h => Number.isFinite(h?.sea) ? h.sea : seaOf(h);
  const ribs0 = h => h?.ribs ? 1 : h && !Number.isFinite(h.sea) && (h.st?.maps || 0) >= 18 ? 1 : 0; // he had the Ribs open before the sea came into it
  X.all = p => ({ ...P0[p].spots, ...(P0[p].ring ? { N: P0[p].ring } : {}) }); X.S = (p, k) => X.all(p)[k]?.[2] ?? (k === 'stair' ? 1 : P0[p].zone[P0[p].at[k][0]][P0[p].at[k][1]]);
  // places of strength S rise with tier S - 2. The first ones of a shore are dry as soon as the shore is open
  const needS = (P, S) => S <= P.base ? P.sea || 0 : S - 2, level = (h, p) => Math.max(X.sea(h), P0[p].sea && X.opens(h, p) ? P0[p].sea : 0);
  X.need = (p, k) => k === 'stair' ? P0[p].stair[2] : X.all(p)[k] ? needS(P0[p], X.all(p)[k][2]) : P0[p].deep[P0[p].at[k][0]][P0[p].at[k][1]];
  X.dry = (h, p, k) => level(h, p) >= X.need(p, k);
  // every square belongs to the place it is nearest to by walking and lies as deep as that place does; the first landing never drowns. Then the shortest way to each place is lifted out of the water with it, so that whatever is dry can always be reached from the first landing
  for (const id in P0) {
    const P = P0[id], open = (y, c) => y >= 0 && c >= 0 && y < P.h && c < P.w && !/[~#xy]/.test(P.rows[y][c]), four = (y, c) => [0, 2, 4, 6].map(d => [y + BOARD.DIR[d][0], c + BOARD.DIR[d][1]]).filter(q => open(...q)), nil = () => Array.from({ length: P.h }, () => Array(P.w).fill(null)), zone = P.zone = nil(), deep = P.deep = nil(); let q = []; const src = (y, c, S, n) => { if (open(y, c) && zone[y][c] == null) { zone[y][c] = S; deep[y][c] = n; q.push([y, c]); } };
    src(...P.at[1], Math.min(...Object.values(P.spots).map(s => s[2])), P.sea || 0); for (const k in P.spots) src(...P.at[k], P.spots[k][2], needS(P, P.spots[k][2])); if (P.ring) for (const [y, c] of four(...P.at.N)) src(y, c, P.ring[2], needS(P, P.ring[2]));
    while (q.length) { const n = []; for (const [y, c] of q) for (const [a, b] of four(y, c)) if (zone[a][b] == null) { zone[a][b] = zone[y][c]; deep[a][b] = deep[y][c]; n.push([a, b]); } q = n; }
    for (const [k, need] of [...Object.keys(P.spots), ...Object.keys(P.land), ...(P.ring ? ['N'] : [])].map(k => k === 'N' ? [four(...P.at.N)[0], needS(P, P.ring[2])] : [P.at[k], deep[P.at[k][0]][P.at[k][1]]]).sort((a, b) => a[1] - b[1])) { // as few drowned squares as can be, then as short as can be
      const D = new Map([[P.at[1] + '', 0]]), F = new Map(), L = [P.at[1]]; while (L.length) { L.sort((a, b) => D.get(b + '') - D.get(a + '')); const s = L.pop(); if (s + '' === k + '') break; for (const t of four(...s)) { const v = D.get(s + '') + (deep[t[0]][t[1]] > need ? 100 : 1); if (v < (D.get(t + '') ?? 1e9)) { D.set(t + '', v); F.set(t + '', s); L.push(t); } } } for (let s = k; s; s = F.get(s + '')) deep[s[0]][s[1]] = Math.min(deep[s[0]][s[1]], need); }
    { const W = new Map([[P.at[1] + '', deep[P.at[1][0]][P.at[1][1]]]]); let L = [P.at[1]]; while (L.length) { const n = []; for (const s of L) for (const t of four(...s)) { const v = Math.max(W.get(s + ''), deep[t[0]][t[1]]); if (v < (W.get(t + '') ?? 1e9)) { W.set(t + '', v); n.push(t); } } L = n; } for (let y = 0; y < P.h; y++) for (let c = 0; c < P.w; c++) if (deep[y][c] != null) deep[y][c] = W.get([y, c] + '') ?? 99; }
    for (const g of 'xy') if (P.at[g]) { const [y, c] = P.at[g], L = four(y, c); deep[y][c] = Math.max(...L.map(t => deep[t[0]][t[1]])); zone[y][c] = Math.max(...L.map(t => zone[t[0]][t[1]])); }
  }
  X.rise = (h, was) => { const o = []; for (const p of X.list(h)) { const P = P0[p], a = P.sea && ribs0(h) ? Math.max(was, P.sea) : was, b = level(h, p), all = X.all(p); for (const k in all) { const n = X.need(p, k); if (n > a && n <= b) o.push({ p, k, n: all[k][0], S: all[k][2] }); } if (P.stair && P.stair[2] > a && P.stair[2] <= b) o.push({ p, k: 'stair', n: 'The way down', S: 1 }); } return o.sort((a, b) => a.S - b.S); };
  // what is still paid at strength S: all of it within two of your best tier, a third within four, nothing further down. Never by what you wear
  X.pay = (h, S) => { const d = X.sea(h) - S; return d <= 2 ? 1 : d <= 4 ? 1 / 3 : 0; };
  // the first win at a place: one prize each, the same for everybody and named beforehand. chart and found take the strength of the place; own: by class, from his own shelf
  const PRIZE = X.PRIZE = {
    marsh: { A: ['cur', 'flux'], B: ['found', 'boots'], C: ['chart'], D: ['lure', 'rip1'], E: ['letter', 'l8'], F: ['found', 'ring'], G: ['cur', 'zenith'], J: ['lure', 'hold2'], I: ['chart'], H: ['found', 'chest'], K: ['letter', 'l17'], Z: ['named', { pyre: 44, storm: 37, reaver: 7, stalker: 23, binder: 33 }] },
    ribs: { J: ['cur', 'graft'], I: ['found', 'weapon'], F: ['lure', 'chart2'], H: ['chart'], G: ['cur', 'hollow'], D: ['found', 'helm'], N: ['letter', 'l25'], E: ['found', 'amulet'], C: ['cur', 'zenith'], B: ['lure', 'rip3'], A: ['chart'], Z: ['named', 34] },
  };
  const named = (x, h) => typeof x === 'number' ? x : x[h?.cls];
  X.prize = (p, k, h) => { const q = PRIZE[p]?.[k]; if (!q) return null; const [t, x] = q, S = X.S(p, k); return { k: t, n: t === 'chart' ? `A tier ${S} chart` : t === 'cur' ? CUR[x].n : t === 'lure' ? `${LURE[x].n}, a ${GRADE[LURE[x].grade].n.toLowerCase()} lure` : t === 'letter' ? `A letter from ${LETTER[x].n.split(',')[0].replace(/^The /, 'the ')}` : t === 'found' ? `${{ boots: 'Boots', ring: 'A ring', chest: 'A chest piece', weapon: 'A weapon', helm: 'A helm', amulet: 'An amulet' }[x]} made for you` : UNIQ[named(x, h)]?.n || SALVOR[P0[p].boss.id].n + '\u2019s Named item' }; };
  X.met = (h, p, k) => { const o = h?.open; return !!(o && (o.p === p ? o.met : o.els?.[p]?.met)?.[k]); };
  // the story, one line a place (studio/descent/STORY.md C). won: said when the corner is beaten
  const LINES = X.LINES = { first: 'Lift a stone out of a bucket and the water drops. Whoever you beat out there is at rest now, so the sea has one less to hold.',
    marsh: { A: 'Baskets, half full. People were still picking up fish when the water turned.', B: 'Shoes, dozens of pairs, taken off to walk on the sand.', C: 'The gate is shut and sound. The water never came through here. It came up from below.', D: 'The warden\u2019s log for that night: \u201cSea running out fast. No wind.\u201d', E: 'A row of chimney pots in the mud. The houses are still under them.', F: 'The silver ship. The padlock on her hold belongs to the town council.', G: 'The bottom street comes up here.', J: 'Small boot prints, down to the street and back. They are fresh.', I: 'A wooden box under the gate lamp, for somebody short to stand on.', H: 'Shelves for twelve oil cans. Two have been taken, and one brought back.', K: 'Chalk on the post, in the town clerk\u2019s writing: \u201cSearched. Not here.\u201d', Z: 'Coll Braddock\u2019s slate: two hundred and seven rowed out, none rowed back.' },
    ribs: { J: 'The cooper counted the whales on his wall. All forty came in the night before.', I: 'Silas Oake\u2019s boat, with twelve pairs of dry boots in it.', F: 'Heaps of cut stone, dug out from under the harbour.', H: 'Empty beds, neatly made. The whalers saw the whales and took their children up the hill.', G: 'Clean lamp oil in the smallest pot, and a can about the size for a child.', D: 'A council notice, nailed to the bone: \u201cDigging will continue as normal.\u201d', N: 'Scratched inside it by the whalers: \u201cSo the boy knows we heard him.\u201d', E: 'Lamp wicks, hung to dry on the lowest rail.', C: 'Eleven tea cans on a plank. Nobody came back up for them.', B: 'A stair, cut straight down through the rock. This is where the sea went.', A: 'Footprints, set hard. They all turn back at the bell, except one set.', Z: 'Oake lives on the top step of his own stairs, and sends everyone back up.' },
    won: { marsh: 'He rowed people out that morning at two pence a head. He robs them now so they\u2019ll turn round and go home.', ribs: 'Eleven pay packets, never opened. The last one says T. Pellow.' } };
  X.line = (p, k) => LINES[p]?.[k] || '';
  // the ladder: everything worth reaching, strongest first. st: beaten, open (you can go there now) or sea (not yet); need: the tier to win first; say: what opens it, empty when it is open
  X.rungs = h => {
    const o = [], put = q => o.push({ p: null, need: 0, prize: null, say: '', ...q }), left = P0.marsh.from - (h.st?.maps || 0), win = t => `Win a tier ${t} chart`, D = h.done || {};
    for (const p in P0) { const on = X.opens(h, p), all = X.all(p); for (const k in all) { const need = X.need(p, k), met = X.met(h, p, k), dry = on && X.dry(h, p, k), old = all[k][1] === 3 && ((h.open?.p === p ? h.open : h.open?.els?.[p])?.gate?.y ? 1 : 0); put({ k: all[k][1] === 3 ? 'corner' : 'place', p, key: k, n: all[k][0], S: all[k][2], st: met || old ? 'beaten' : dry ? 'open' : 'sea', need, prize: met ? null : X.prize(p, k, h), say: dry ? '' : left > 0 && X.sea(h) >= need ? `Win ${left} more chart${left > 1 ? 's' : ''}` : win(need) }); } }
    for (const g of ['g0', 'g1', 'g2']) put({ k: 'gate', key: g, n: ATL[g].n, S: ATL[g].tier, st: D[g] ? 'beaten' : isOpen(h, g) ? 'open' : 'sea', need: 16, say: D[g] || isOpen(h, g) ? '' : 'Win the tier 16 place beside it' });
    const T = ['g0', 'g1', 'g2'].every(g => D[g]); put({ k: 'tide', key: 'tide', n: ATL.tide.n, S: ATL.tide.tier, st: D.tide ? 'beaten' : T ? 'open' : 'sea', need: 17, say: T || D.tide ? '' : 'Beat the three gates' }); if (h.invd) put({ k: 'gate', key: 'harbour', n: HARBOURMASTER.n, S: HARBOURMASTER.tier, st: h.ledger?.b?.[9] ? 'beaten' : 'open', need: 17 });
    put({ k: 'down', p: 'marsh', key: 'stair', n: 'The way down', S: 1, st: left <= 0 && X.dry(h, 'marsh', 'stair') ? 'open' : 'sea', need: 4, say: X.sea(h) < 4 ? win(4) : left > 0 ? `Win ${left} more chart${left > 1 ? 's' : ''}` : '' }); return o.sort((a, b) => b.S - a.S || (a.k === 'corner' ? -1 : 0) - (b.k === 'corner' ? -1 : 0));
  };
  // the way down in the Marsh. Going in is not done here
  X.stair = C => { const P = C?.W?.P; if (!X.is(C) || !P.stair) return null; const [y, c, n] = P.stair, me = [C.me.y + C.W.oy, C.me.c + C.W.ox]; return { y: y + 2, c: c + 1, near: me[0] >= y - 1 && me[0] <= y + 2 && me[1] >= c - 1 && me[1] <= c + 3, open: X.sea(C.h) >= n, at: [y, c] }; };
  X.is = C => !!C?.W && C.W.fmt === 'open';
  X.opens = (h, p = 'marsh') => (h?.st?.maps || 0) >= P0[p].from && (!P0[p].sea || X.sea(h) >= P0[p].sea || !!ribs0(h)); X.list = h => Object.keys(P0).filter(k => X.opens(h, k));
  X.place = h => P0[h?.open?.p] || P0.marsh;

  // ================= what is remembered =================
  const fresh = p => ({ v: 1, p, t: 1, on: 0, at: null, land: '1', lit: ['1'], lamp: {}, fights: 0, visits: 0, back: {}, life: 1, ward: 1, fl: null, ropes: 0, gate: {}, met: {}, party: null, bell: null, ms: null, done: {}, trip: null, els: {} });
  // what belongs to one place. The rest (fights fought, mission, this trip) goes with you to any of them. t is the old choice of tier: kept in the save, read by nobody
  const OWN = ['land', 'lit', 'lamp', 'back', 'gate', 'party', 'bell', 'visits', 'met'];
  // go to another shore. Only from the harbour, with no trip under way
  X.sail = (h, p) => { const o = X.state(h); if (o.on || !P0[p] || !X.opens(h, p)) return false; if (o.p === p) return true; const F = fresh(p), was = {}; o.els = o.els || {}; for (const k of OWN) { was[k] = o[k]; o[k] = o.els[p]?.[k] ?? F[k]; } o.els[o.p] = was; delete o.els[p]; o.p = p; o.at = null; return true; };
  X.state = h => { if (!h.open || typeof h.open !== 'object') h.open = fresh('marsh'); return h.open; };
  // whatever was cut short, edited or comes from a later version is made whole again
  X.mend = h => { X.mark(h); if (h.open == null) return; const o = h.open, F = fresh('marsh'); if (typeof o !== 'object' || !P0[o.p] || o.v !== 1) { delete h.open; return; } const N = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, P = P0[o.p], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}; for (const k in F) if (o[k] === undefined) o[k] = F[k];
    o.t = N(o.t, 1, 16, 1); o.on = o.on ? 1 : 0; o.fights = N(o.fights, 0, 1e9, 0); o.life = N(o.life, .05, 1, 1); o.ward = N(o.ward, 0, 1, 1); o.ropes = N(o.ropes, 0, 9, 0); delete o.wash; delete o.washing; o.done = obj(o.done); o.els = obj(o.els); const own = (o, P) => { if (!P.land[o.land]) o.land = '1'; o.lit = (Array.isArray(o.lit) ? o.lit : []).filter(k => P.land[k]); if (!o.lit.includes('1')) o.lit.unshift('1'); o.lamp = obj(o.lamp); o.back = obj(o.back); o.gate = obj(o.gate); o.met = obj(o.met); delete o.brad; o.visits = N(o.visits, 0, 1e9, 0); if (o.party && (!P.party || !Number.isFinite(o.party.i))) o.party = null; if (o.bell && (!P.bell || !Number.isFinite(o.bell.n))) o.bell = null; }; own(o, P); for (const k in o.els) { if (!P0[k] || k === o.p || !o.els[k] || typeof o.els[k] !== 'object') delete o.els[k]; else own(o.els[k], P0[k]); }
    if (!Array.isArray(o.at) || !(o.at[0] >= 0 && o.at[0] < P.h && o.at[1] >= 0 && o.at[1] < P.w)) o.at = null; /* a square that is under water now is seen to in build() */ if (!Array.isArray(o.fl) || o.fl.length !== 2 || !o.fl.every(Number.isFinite)) o.fl = null; if (o.ms && !MS[o.ms.id]) o.ms = null; if (o.ms) { o.ms.st = N(o.ms.st, 0, 9, 0); if (!P0[o.ms.p]) o.ms.p = MS[o.ms.id].p || 'marsh'; } if (o.trip && typeof o.trip !== 'object') o.trip = null; if (!o.on) o.trip = null; };
  // written down once for a character from before 9.0: how far the sea has gone back for him, and that he had the Ribs
  X.mark = h => { if (!Number.isFinite(h.sea)) { if (ribs0(h)) h.ribs = 1; h.sea = seaOf(h); } return h.sea = Math.max(0, Math.min(17, h.sea)); };
  // a chart won, at the end of settle(): the sea goes back only when something was beaten. A boss, a runner, a winch, or a wreck with three crates open. Returns what rose
  X.won = (h, C, was) => { const m = C.map, g = m.eg || {}, real = C.over === 'won' && !m.open && !g.nocap && !g.clock && (m.aim !== 'strip' || (C.W?.aimS?.n || 0) >= 3); X.mark(h); if (real) h.sea = Math.max(h.sea, Math.min(17, m.tier)); return X.rise(h, was); };

  // ================= going out =================
  // the map a fight is made from: a plain chart of the place's own kind, with nothing on it but what is set here
  X.map = h => {
    const o = X.state(h), P = P0[o.p], t = X.S(o.p, '1'), /* the tier follows whoever you fight: mood() */ node = ATLAS.filter(n => n.bio === P.bio && !n.g).sort((a, b) => Math.abs(a.tier - t) - Math.abs(b.tier - t))[0], M = EG.build(h, { chart: { id: 0, cid: node.id, t, r: 0, m: [], q: 0, cor: 0 }, lures: [], first: [] }); for (const k in M.eg.mech) M.eg.mech[k] = { p: 0, sure: 0, rest: 0, mean: 0, all: 0 };
    Object.assign(M, { id: 'open', open: o.p, n: P.n, place: P.n, bossN: '', ep: P.say, aim: undefined, node: node.id }); Object.assign(M.eg, { nocap: 1, free: false, K: [], lt: [], any: 0, cost: [], glass: 0 }); return M;
  };
  // begins a trip, or takes up the one that is under way
  X.go = h => { const o = X.state(h); if (!o.on) { Object.assign(o, { on: 1, at: null, life: 1, ward: 1, fl: null, ropes: K.ropes, visits: o.visits + 1, trip: { xp: 0, salt: 0, kills: 0, turns: 0, fights: 0, items: 0, up: 0 } }); o.land = '1'; if (o.party) o.party = null; } return X.map(h); };
  // cut short while they were still coming (the last rope, a page closed): what the bell held is gone
  const unrung = o => { if (o.bell?.up) o.bell = { n: 0, back: o.fights + K.back }; };
  X.build = C => {
    const o = X.state(C.h); unrung(o); const P = P0[C.map.open], h = C.h, lv = level(h, o.p), gv = [['pool', 'pool'], ['oil', 'vent'], ['pool', 'pool'], ['spore', 'spore'], ['oil', 'oil'], ['ice', 'pool']][P.bio], W = C.W = { fmt: 'open', o, P, things: [], packs: [], comers: [], stir: new Set(), fight: 0, flood: 0, boss: null, seen: new Set(), h: P.h, w: P.w, lands: [], fights: 0, lv, gv };
    W.g = P.rows.map((r, y) => [...r].map((ch, c) => square(W, y, c)));
    for (const k in P.land) W.lands.push({ k, y: P.at[k][0], c: P.at[k][1], n: P.land[k][0], art: P.land[k][1], ...(P.deep[P.at[k][0]][P.at[k][1]] > lv ? { wet: 1 } : {}) }); W.wakes0 = 1;
    for (const k in P.spots) { const [y, c] = P.at[k], p = { i: W.packs.length, key: k, n: P.spots[k][0], kind: P.spots[k][1], S: P.spots[k][2], st: 'done', opt: 1, watch: 0, near: k === 'Z' ? P.boss.wake : 0, mem: [], y, c, y0: y, c0: c, w: { k: 'pack', n: 0 } }; W.packs.push(p); if (!(o.back[k] > o.fights) && !wetAt(W, k)) fill(C, p); }
    { const p = { i: W.packs.length, key: 'party', n: 'The burial party', kind: 4, S: 1, st: 'done', opt: 1, watch: 0, mem: [], y: 0, c: 0, w: { k: 'pack', n: 0 } }; W.packs.push(p); if (o.party?.n && !road(h, P, o.party)[o.party.i]) o.party = null; if (P.party && o.party && o.party.n) partyAt(C, p); }
    if (P.bell) { const [y, c] = P.at[P.bell]; W.packs.push({ i: W.packs.length, key: 'bell', n: P.n, kind: 5, S: P.ring[2], st: 'done', opt: 1, watch: 0, mem: [], y, c, y0: y, c0: c, w: { k: 'pack', n: 0 } }); }
    chests(C); sunken(C); const dryL = k => k && P.at[k] && !wetAt(W, k); if (!dryL(o.land)) o.land = '1'; if (o.at && solid(W.g[o.at[0]][o.at[1]])) { /* he stood where there is water now: the nearest landing he has reached that is dry */ o.land = o.lit.filter(dryL).sort((a, b) => cheb(...P.at[a], ...o.at) - cheb(...P.at[b], ...o.at))[0] || '1'; o.at = null; } const L = P.at[o.land], me = o.at ? o.at : [L[0] + (P.rows[L[0] + 1]?.[L[1]] === '.' ? 1 : 0), L[1]];
    // nobody lies so close that he wakes as you arrive: he lies down elsewhere, or comes when you are away
    for (const p of W.packs) { const near = () => p.st === 'sleep' && p.mem.some(m => cheb(m.wy, m.wc, ...me) <= (p.near || WORLD.K.wake)); for (let i = 0; i < 6 && near(); i++) p.key === 'party' ? partyAt(C, p) : fill(C, p); if (near()) { p.mem = []; p.st = 'done'; if (p.key === 'party') { o.party = null; W.things = W.things.filter(t => t.id !== 'coffin'); } } }
    C.life = Math.max(1, C.D.life * o.life); C.ward = C.D.ward * o.ward; C.portals = o.ropes || K.ropes; if (o.fl) C.flasks.forEach((f, i) => { f.c = clamp(o.fl[i], 0, f.max); });
    const [oy, ox] = X.window(W, me[0], me[1]); W.oy = oy; W.ox = ox; C.me = { y: me[0] - oy, c: me[1] - ox }; C.wi = 0; W.first = 1; WORLD.frame(C, oy, ox); W.first = 0; X.mood(C);
  };
  // what one square of the place is, with the sea where it is now
  const square = (W, y, c) => { const P = W.P, ch = P.rows[y][c], s = P.stair, gv = W.gv; if (s && y >= s[0] && y < s[0] + 2 && c >= s[1] && c < s[1] + 3) return W.lv >= s[2] ? ROCK : DEEP; return ch === '#' ? ROCK : ch === '~' || P.deep[y][c] > W.lv ? DEEP : ch === 'g' ? { k: gv[0] } : ch === 'v' ? { k: gv[1], ...(gv[1] === 'vent' ? { n: 2 } : {}) } : (ch === 'x' || ch === 'y') && !W.o.gate[ch] ? DEEP : null; };
  const wetAt = (W, k) => P0[W.o.p].spots[k] || k === 'N' ? X.need(W.o.p, k) > W.lv : W.P.deep[W.P.at[k][0]][W.P.at[k][1]] > W.lv;
  // for the picture: a lamp under the water where each drowned place lies, and the way down. lock: nothing to pick up
  const sunken = C => { const W = C.W, P = W.P, s = P.stair; W.things = W.things.filter(t => t.k !== 'sunk' && !/^stair/.test(t.k)); for (const k in X.all(W.o.p)) if (wetAt(W, k)) W.things.push({ k: 'sunk', y: P.at[k][0], c: P.at[k][1], key: k, lock: -1 }); if (s) W.things.push({ k: W.lv >= s[2] ? 'stair' : 'stair_shut', y: s[0], c: s[1], w: 3, h: 2, key: 'stair', lock: -1 }); };
  // the sea went back while a trip was under way: what is dry now comes up, with whoever lives there. Only with nobody awake
  X.ebb = C => { const W = C.W, lv = level(C.h, W.o.p); if (lv <= W.lv || !WORLD.quiet(C)) return false; const was = W.lv; W.lv = lv; for (let y = 0; y < W.h; y++) for (let c = 0; c < W.w; c++) if (W.P.deep[y][c] > was && W.P.deep[y][c] <= lv || W.P.stair) { const v = square(W, y, c); if (solid(v) !== solid(W.g[y][c]) || v === ROCK) W.g[y][c] = v; } for (const l of W.lands) if (!wetAt(W, l.k)) delete l.wet; sunken(C); chests(C); for (const p of W.packs) if (p.kind < 4 && p.st === 'done' && !p.mem.length && W.P.deep[p.y0][p.c0] > was && !wetAt(W, p.key)) fill(C, p); W.hotK = null; WORLD.frame(C, W.oy, W.ox); X.mood(C); return true; };

  // ================= the tier follows the fight =================
  // f with the map at another tier for a moment
  X.as = (C, S, f) => { const m = C.map; if (!S || m.tier === S) return f(); C.map = { ...m, tier: S }; try { return f(); } finally { C.map = m; } };
  X.of = (C, e) => C.W?.packs[e.pk]?.S ?? C.map.tier;
  // everything the rules ask of the map (your resistances, what a blow may do at most, what armour is worth) is asked of the strongest who is awake, and with nobody awake of the nearest who sleeps in sight, so that what you read before a fight is what you get in it. Each body keeps the life and blows of its own place
  X.mood = C => { const W = C.W, up = W.packs.filter(p => p.st === 'up' && p.mem.some(m => !m.dead)); let S = Math.max(0, ...up.map(p => p.S)); if (!S) { let d = 1e9; for (const p of W.packs) if (p.st === 'sleep') for (const m of p.mem) if (!m.dead && m.e && C.ents.has(m.e.id)) { const v = BOARD.gap(m.e, C.me.y, C.me.c) - p.S / 100; if (v < d) { d = v; S = p.S; } } } if (!S || S === C.map.tier) return; C.map = { ...C.map, tier: S }; const life = C.life, ward = C.ward; C.rebuild(); C.life = Math.min(life, C.D.life); C.ward = ward; C.lp = lootPlan(C.S, C.map, C.ap); C.emit({ t: 'tier', v: S }); C.emit({ t: 'state', ...C.snap() }); };
  // so far beneath you that they wade off when they see who it is. The place counts as cleared, but it is no fight: nothing else fills up again for it and no lantern is lit. A corner stands his ground until he has been beaten once, and whoever the bell brings comes
  X.wades = (h, p) => !!p && p.kind !== 5 && !(p.kind === 3 && !X.met(h, h.open?.p, p.key)) && p.S <= MIGHT.s(h) - K.wade;
  X.wade = (C, p) => { if (!X.wades(C.h, p)) return false; const n = p.mem.filter(m => !m.dead).length; unseat(C, p); C.emit({ t: 'wade', n, k: p.key, at: p.n }); over(C, p); C.W.hotK = null; tick(C, 0); X.mood(C); return true; };
  X.window = (W, y, c) => [clamp(y - 4, 0, W.h - ROWS), clamp(c - 3, 0, W.w - COLS)];

  // ================= who lies where =================
  // free squares round a spot, nearest first by the way there
  const round = (C, y, c, n, all) => { const W = C.W, seen = new Set([key(W, y, c)]), out = [[y, c]], busy = new Set(W.packs.filter(p => p.st === 'sleep').flatMap(p => p.mem).filter(m => !m.dead).map(m => key(W, m.wy, m.wc))), keep = (a, b) => W.lands.some(l => l.y === a && l.c === b) || W.things.some(t => !t.used && t.y === a && t.c === b); let q = [[y, c]]; while (q.length && out.length < n) { const o = []; for (const [a, b] of q) for (let d = 0; d < 8; d += 2) { const e = a + D8[d][0], f = b + D8[d][1], k = key(W, e, f); if (e < 1 || f < 0 || e >= W.h - 1 || f >= W.w || seen.has(k) || solid(W.g[e][f])) continue; seen.add(k); o.push([e, f]); } for (const s of shuffle(o)) if (!busy.has(key(W, ...s)) && !keep(...s)) out.push(s); q = o; } return out.slice(0, n); };
  const SIGN = [['chart', 28], ['lure', 11], ['letter', 27], ['cur', 22]], letterHere = C => { const t = C.map.tier, P = C.W.P, ids = ATLAS.filter(n => n.bio === P.bio).map(n => n.id), own = LETTERS.filter(l => Array.isArray(l.src) && l.min <= t && l.w >= 1 && l.src.some(s => ids.includes(s))), any = LETTERS.filter(l => Array.isArray(l.src) && l.min <= t && l.w >= 1), L = own.length ? own : any, pin = L.find(l => l.id === C.h.pin); return L.length ? { k: 'letter', id: (pin && rng() < .35 ? pin : wpick(L, l => l.w)).id, n: 1 } : null; };
  // a chart of this shore's own places, for the tier you are on
  X.chart = (h, t, bio, up = 0) => { const L = ATLAS.filter(n => n.bio === bio && !n.g && n.tier <= t + 1 && isOpen(h, n.id)), n = L.length ? pick(L) : null, c = EG.dropChart(h, { id: n ? n.id : 'm0', tier: t, eg: { sum: n ? {} : {} } }, Math.min(16, t + up)); if (n) { c.cid = n.id; c.t = Math.max(c.t, n.tier); } return c; };
  const sign = (C, m, k) => { const g = k === 'chart' ? { k: 'chart', chart: X.chart(C.h, C.map.tier, C.W.P.bio, rng() < .3 ? 1 : 0) } : k === 'lure' ? { k: 'lure', id: EG.anyLure() } : k === 'letter' ? letterHere(C) : { k: 'cur' }; if (!g) return; if (g.k === 'cur') (m.o.loot = m.o.loot || []).push(g); else (m.o.carry = m.o.carry || []).push(g); m.o.bears = k; };
  // a place fills up. A crowd: many, weak, two kinds at most, close together. Guards: a few at full strength round a rare one, with something worth the fight
  const fill = (C, p) => X.as(C, p.S, () => fill1(C, p)), lift = (p, S = p.S) => { const [a, b] = K.lift[p.kind][S < 6 ? 0 : S < 10 ? 1 : S < 14 ? 2 : 3]; return [monLife(S + a) / monLife(S), monDmg(S + b) / monDmg(S)]; };
  const fill1 = (C, p) => {
    const W = C.W, t = C.map.tier, f = X.pay(C.h, p.S), S = W.o, B = W.P.bio; p.mem = []; p.st = 'sleep'; p.bears = null; delete S.back[p.key]; const here = monHere(B, t), wt = k => MON[k].w, [y, c] = [p.y0, p.c0]; let L = [];
    if (p.kind === 1) {
      const small = here.filter(k => MON[k].hp <= 1.3 && !(MON[k].rng && k !== 'archer')), a = wpick(small, wt), b = wpick(small.filter(k => k !== a), wt) || a, big = wpick(here.filter(k => MON[k].hp >= .8), wt) || a, n = 7 + ri(0, 2) + (t > 7 ? 1 : 0); L = [[big, 1, { hpx: .8 }], ...Array.from({ length: n - 1 }, (_, i) => [i % 3 === 2 ? b : a, 0, {}])];
      const mean = L.slice(1).reduce((s, q) => s + MON[q[0]].hp, 0) / (n - 1); for (const q of L.slice(1)) Object.assign(q[2], { crowd: 1, hpx: K.body * clamp(.85 / mean, .7, 1.35), worth: .5 });
    } else if (p.kind === 2) { const w = { k: 'pack', n: 5 }, F = FORMS.filter(f => t >= f.t && f.m && f.m.length <= 6 && !f.guard && f.bio.includes(B)); if (F.length && rng() < .6) { w.form = pick(F); w.n = w.form.m.length; } L = C.members(w).map(q => [q[0], Math.min(1, q[1]), { ...q[2], at: undefined }]); L.sort((a, b) => MON[b[0]].hp - MON[a[0]].hp); L[0][1] = t > 5 ? 2 : 1; L[0][2].hpx = 1.1; for (const q of L) { delete q[2].form; q[2].hpx = (q[2].hpx || 1) * .9; } }
    else if (p.kind === 3) { const Q = W.P.boss, s = SALVOR[Q.id]; L = [[s.id, 2, { rival: 1, name: s.n, us: s.us, sure: s.mods, keeps: 1, el: s.el, M: { hp: .8 * s.hp, dmg: 1.7 * s.dmg, sp: s.sp, rng: 0 }, worth: 3 }], ...Q.guard.map(g => [g, 0, { hpx: .8 }])]; } raise(p, L);
    const at = round(C, y, c, L.length + 3); p.mem = L.map((q, j) => { const s = at[j] || at[0]; return { ty: q[0], r: q[1], o: { ...q[2], ...(j ? {} : { lead: 1 }) }, wy: s[0], wc: s[1] }; }); p.y = p.mem[0].wy; p.c = p.mem[0].wc; p.w = { k: 'pack', n: L.length }; const lead = p.mem[0], il = dropLvl(t, 1);
    if (p.kind === 1) { const x = rng(); if (x < .5 * f) { p.bears = wpick(SIGN, s => s[1])[0]; sign(C, lead, p.bears); } else if (x < .65 * f) { wear(C, lead, C.find(il)); p.bears = 'gear'; } if (rng() < .08 * f) (lead.o.loot = lead.o.loot || []).push({ k: 'cur' }); if (rng() < .06 * f) (lead.o.loot = lead.o.loot || []).push({ k: 'gem' }); }
    else if (rng() >= f) ; /* nothing is paid this far down */ else if (p.kind === 2) { if (rng() < .65) { wear(C, lead, C.find(dropLvl(t, 2))); p.bears = 'gear'; } else { p.bears = wpick(SIGN, s => s[1])[0]; sign(C, lead, p.bears); } const m = p.mem[1]; if (m && rng() < .4) sign(C, m, wpick(SIGN, s => s[1])[0]); }
    else if (p.kind === 3) { wear(C, lead, rng() < .35 ? makeUnique(dropLvl(Math.min(16, t), 2), SALVOR[W.P.boss.id].us, 1, C.h) : bestMod(C.find(dropLvl(Math.min(16, t), 2)))); (lead.o.carry = lead.o.carry || []).push({ k: 'chart', chart: X.chart(C.h, C.map.tier, B, 0) }, { k: 'lure', id: EG.anyLure(3) || EG.anyLure() }); lead.o.loot = [{ k: 'cur' }, { k: 'cur' }]; p.bears = 'gear'; }
    return p;
  };
  // everybody of a place gets the lift of its kind
  const raise = (p, L) => { const [a, b] = lift(p); for (const q of L) q[2] = { ...q[2], hpx: (q[2].hpx || 1) * a, dmgx: (q[2].dmgx || 1) * b }; };
  const wear = (C, m, it) => { if (!it) return; m.o.wears = it; m.o.wtell = IT.tell(C.h, it)?.t; if (m.r < 1) m.r = 1; };
  // the chest and the shrine, where it is dry. A chest far beneath you is not there, unless a mission wants it
  const chests = C => { const W = C.W, o = W.o, P = W.P, want = o.ms && o.ms.p === o.p && MS[o.ms.id].steps[o.ms.st]?.chest, put = (k, ch, more = {}) => { const id = 'c' + ch; if (wetAt(W, ch) || k === 'chest' && want !== ch && !X.pay(C.h, X.S(o.p, ch)) || o.back[id] > o.fights || W.things.some(t => t.id === id && !t.used)) return; W.things = W.things.filter(t => t.id !== id); const [y, c] = P.at[ch]; W.things.push({ k, y, c, id, ...more }); }; put('chest', '$'); put('shrine', '*'); };

  // ================= the burial party =================
  // it goes one place further after each of your fights, never while you could see it, and gathers whoever sleeps where it comes. Four places, by one of several roads, and then the coffin is sunk
  // the roads only lead where it is dry and where you are still paid
  const road = (h, P, q) => P.party ? P.party[(q?.r || 0) % P.party.length].filter(k => X.dry(h, P.id, k) && X.pay(h, P.spots[k][2])) : []; X.road = (h, o = X.state(h)) => road(h, P0[o.p], o.party);
  const partyAt = (C, p) => {
    const W = C.W, o = W.o, q = o.party, P = W.P, k = road(C.h, P, q)[q.i], t = p.S = P.spots[k][2], [y, c] = P.at[k], n = Math.min(14, q.n), big = t >= 4 ? 'bearer' : 'crab'; const L = [[big, t > 7 ? 2 : 1, { hpx: .9 }], [big, 0, { hpx: .6 }], ...Array.from({ length: n - 2 }, () => ['husk', 0, { crowd: 1, hpx: K.body, worth: .5 }])]; raise(p, L); W.things = W.things.filter(x => x.id !== 'coffin');
    const at = round(C, y, c, L.length + 4), cof = at[0]; p.mem = L.map((m, j) => { const s = at[j + 1] || at[at.length - 1]; return { ty: m[0], r: m[1], o: { ...m[2], ...(j ? {} : { lead: 1 }) }, wy: s[0], wc: s[1] }; }); p.st = 'sleep'; p.y0 = cof[0]; p.c0 = cof[1]; p.y = p.mem[0].wy; p.c = p.mem[0].wc; p.w = { k: 'pack', n: L.length }; p.bears = 'coffin'; W.things.push({ k: 'coffin', id: 'coffin', y: cof[0], c: cof[1], lock: p.i, n: q.n, S: t });
  };
  X.partyNext = C => { const o = C.W?.o || {}, q = o.party, P = C.W.P; return q && q.n && q.i + 1 < road(C.h, P, q).length ? P.spots[road(C.h, P, q)[q.i + 1]][0] : null; };
  // what is in the coffin for so many mourners
  X.coffin = n => n >= 13 ? 4 : n >= 10 ? 3 : n > 7 ? 2 : 1;
  const partyGo = C => {
    if (!C.W.P.party) return; const W = C.W, o = W.o, p = W.packs.find(p => p.key === 'party'), P = W.P, far = k => { const [y, c] = P.at[k]; return cheb(y, c, C.me.y + W.oy, C.me.c + W.ox) > 6; };
    if (!o.party) { const R = ((o.visits || 0) + (o.trip?.pt || 0)) % P.party.length, L = road(C.h, P, { r: R }); if (L.length < 2) { if (o.trip) o.trip.pt = (o.trip.pt || 0) + 1; return; } if (o.trip && o.trip.fights >= K.party && far(L[0])) { o.trip.pt = (o.trip.pt || 0) + 1; o.party = { i: 0, n: 7, r: R }; const s = W.packs.find(q => q.key === L[0]); if (s.st === 'sleep') { unseat(C, s); o.back[s.key] = o.fights + K.back; } partyAt(C, p); C.emit({ t: 'party', k: 'new', at: P.spots[L[0]][0], n: 7 }); } return; }
    if (!o.party.n) { if (o.fights >= (o.party.back || 0)) o.party = null; return; } if (p.st !== 'sleep') return; const a = road(C.h, P, o.party)[o.party.i], b = road(C.h, P, o.party)[o.party.i + 1]; if (!a) return; if (!far(a)) return; if (!b) { unseat(C, p); W.things = W.things.filter(x => x.id !== 'coffin'); o.party = { i: 0, n: 0, back: o.fights + K.back }; C.emit({ t: 'party', k: 'gone', at: P.spots[a][0] }); return; } if (!far(b)) return;
    unseat(C, p); const s = W.packs.find(q => q.key === b); let more = 0; if (s.st === 'sleep') { more = 2; unseat(C, s); o.back[b] = o.fights + K.back; } o.party.i++; o.party.n = Math.min(14, o.party.n + more); partyAt(C, p); C.emit({ t: 'party', k: 'on', at: P.spots[b][0], n: o.party.n, more });
  };
  // take a sleeping pack off the ground
  const unseat = (C, p) => { for (const m of p.mem) if (m.e && C.ents.has(m.e.id)) { C.put(m.e, 0); C.ents.delete(m.e.id); C.emit({ t: 'gone', id: m.e.id, off: 1 }); } p.mem = []; p.st = 'done'; };

  // ================= what a chart does to the shore =================
  X.chartWon = (h, map) => { if (!h.open || !X.opens(h) || map.open) return null; const o = h.open, step = msWon(h, map); o.fights += 3; /* a chart is time spent elsewhere: places fill up again */ return step ? { step } : null; };

  // ================= the turn goes round =================
  X.follow = (C, late) => { const W = C.W, wy = C.me.y + W.oy, wx = C.me.c + W.ox; let [oy, ox] = X.window(W, wy, wx); if (!WORLD.quiet(C)) { if (!late) return; /* in a fight it stands still, and at the end of a turn it moves only if you stand near its edge */ const s = (v, o, n, hi) => v - o <= 1 ? clamp(o - 2, 0, hi) : v - o >= n - 2 ? clamp(o + 2, 0, hi) : o; oy = s(wy, W.oy, ROWS, W.h - ROWS); ox = s(wx, W.ox, COLS, W.w - COLS); } if (oy !== W.oy || ox !== W.ox) WORLD.frame(C, oy, ox); X.mood(C); };
  // a pack wakes: the window slides once, up to two squares each way, to hold as many of them as it can with you
  X.face = (C, p) => { const W = C.W, L = p.mem.filter(m => !m.dead), my = C.me.y + W.oy, mc = C.me.c + W.ox; if (!L.length) return; const mid = a => (Math.min(...a) + Math.max(...a)) / 2, at = L.map(m => m.e && C.ents.has(m.e.id) ? [m.e.y + W.oy, m.e.c + W.ox] : [m.wy, m.wc]), go = (o, v, m, n, hi, k) => clamp(clamp(Math.round((v + m) / 2 - (n - 1) / 2), o - 2, o + 2), Math.max(0, m - n + 1 + k), Math.min(hi, m - k)), oy = go(W.oy, mid(at.map(q => q[0])), my, ROWS, W.h - ROWS, 1), ox = go(W.ox, mid(at.map(q => q[1])), mc, COLS, W.w - COLS, 1); if (oy !== W.oy || ox !== W.ox) WORLD.frame(C, oy, ox); };
  X.stepped = C => { const W = C.W, y = C.me.y + W.oy, c = C.me.c + W.ox, o = W.o, l = W.lands.find(l => l.y === y && l.c === c); o.at = [y, c]; if (l) land(C, l); X.mood(C); };
  // the lantern of a landing heals and fills your flasks, once in so many fights
  X.lampOn = (o, k) => !(o.lamp[k] > o.fights);
  const land = (C, l) => { const W = C.W, o = W.o, first = !o.lit.includes(l.k); o.land = l.k; if (first) o.lit.push(l.k); const on = X.lampOn(o, l.k), hurt = C.life < C.D.life * .97 || C.ward < C.D.ward * .97 || C.flasks.some(f => f.c < f.max * .97); if (on && hurt || first) { o.lamp[l.k] = o.fights + K.lamp; C.life = C.D.life; C.ward = Math.max(C.ward, C.D.ward); C.dotsMe = []; C.debt = 0; for (const f of C.flasks) f.c = f.max; C.emit({ t: 'lamp', n: l.n, k: l.k, first: first ? 1 : 0, y: C.me.y, c: C.me.c }); C.emit({ t: 'state', ...C.snap() }); C.emit({ t: 'ground', L: WORLD.view(C) }); if (first) C.fall({ k: 'cur' }, C.me); } };
  // jump to a landing you have reached. Only with nobody awake
  X.jump = (C, k) => { const W = C.W, l = W.lands.find(l => l.k === k); if (!l || l.wet || !W.o.lit.includes(k) || !WORLD.quiet(C)) return false; put(C, l.y, l.c); X.stepped(C); WORLD.watch(C); return true; };
  const put = (C, y, c) => { const W = C.W, [oy, ox] = X.window(W, y, c); for (const m of [...C.units()]) { if (C.grid[m.y]?.[m.c] === m.eid) C.grid[m.y][m.c] = 0; m.y = -9; m.c = -9; } C.grid[C.me.y][C.me.c] = 0; C.me = { y: y - W.oy, c: c - W.ox }; W.leap = 1; WORLD.frame(C, oy, ox); W.leap = 0; };
  // you fell, or left the fight: Dot hauls you to the last landing, and whoever was awake goes back to sleep, whole again. The dead stay dead
  X.haul = C => { const W = C.W; W.chain = 0; for (const e of [...C.ents.values()]) { C.put(e, 0); C.ents.delete(e.id); C.emit({ t: 'gone', id: e.id, off: 1 }); } for (const p of W.packs) if (p.st === 'up') { if (p.key === 'bell') { p.mem = []; p.st = 'done'; const lost = W.o.bell?.n; W.o.bell = { n: 0, back: W.o.fights + K.back }; C.emit({ t: 'rung', n: 0, lost }); } else lieDown(C, p); } W.comers = []; W.fight = 0; W.called = null; C.waveTurn = 0; C.dotsMe = []; C.debt = 0; C.light = null; C.air = []; if (C.bodies?.length) C.bodies = []; const l = W.lands.find(l => l.k === W.o.land) || W.lands[0]; W.o.lamp[l.k] = Math.max(W.o.lamp[l.k] || 0, W.o.fights + K.lamp); put(C, l.y, l.c); C.emit({ t: 'lull' }); W.o.at = [l.y, l.c]; X.mood(C); };
  const lieDown = (C, p) => { p.st = 'sleep'; const at = round(C, p.y0, p.c0, p.mem.length + 2); let j = 0; for (const m of p.mem) { m.e = null; if (m.dead) continue; const s = at[j++] || at[0]; m.wy = s[0]; m.wc = s[1]; m.o.cld = 0; } if (p.mem.every(m => m.dead)) p.st = 'done'; };
  // give up a fight: it costs a rope, like a fall. On the last one the trip is over
  X.leave = C => { if (C.over || WORLD.quiet(C)) return false; C.portals--; W0(C); if (C.portals <= 0) { C.over = 'home'; C.emit({ t: 'over', w: 0, home: 1 }); return true; } C.life = C.D.life; C.ward = Math.max(C.ward, C.D.ward); X.haul(C); C.disc.push(...C.hand.filter(c => !c.cage && !c.st)); C.hand = C.hand.filter(c => c.cage || c.st); C.startTurn(); return true; }; const W0 = C => { C.W.o.ropes = Math.max(0, C.portals); };
  // called when the last one awake is down
  X.cleared = C => { const W = C.W, o = W.o; if (W.chain) C.emit({ t: 'paid', v: Math.min(3, W.chain) * (K.more - 1) * 100, n: W.chain }); W.chain = 0; let some = 0; for (const p of W.packs) if (p.st === 'done' && p.mem.length && p.mem.every(m => m.dead)) { some++; over(C, p); } W.called = null; if (some) tick(C, some); X.mood(C); };
  // one place is done with, beaten or left to you
  const over = (C, p) => { const o = C.W.o, W = C.W; p.mem = []; p.bears = null; if (p.key === 'party') { o.party = { i: 0, n: 0, back: o.fights + K.back + 1, had: o.party?.n || 7 }; const t = W.things.find(t => t.id === 'coffin'); if (t) { t.free = 1; } } else if (p.key === 'bell') { first(C, 'N'); o.bell = { n: (o.bell?.n || 0) + 1 }; C.emit({ t: 'rung', n: o.bell.n, of: K.rings }); msRing(C, o.bell.n); } else { o.back[p.key] = o.fights + 1 + K.back; if (p.kind === 3 && !o.gate.y) openGate(C, 'y'); first(C, p.key); msDown(C, p); } };
  const tick = (C, n) => { const W = C.W, o = W.o; o.fights += n; W.fights += n; if (o.trip) o.trip.fights += n; o.back.c$ ??= 0; again(C); partyGo(C); };
  // the first time a place is beaten: its prize, and its line of the story
  const first = (C, k) => { const W = C.W, o = W.o, h = C.h, p = o.p; if ((o.met ||= {})[k] || !PRIZE[p]?.[k]) return; o.met[k] = 1; const [t, x] = PRIZE[p][k], S = X.S(p, k), at = { y: C.me.y, c: C.me.c }, prize = X.prize(p, k, h); C.emit({ t: 'first', k, n: X.all(p)[k][0], prize, line: X.all(p)[k][1] === 3 ? LINES.won[p] : X.line(p, k) }); if (C.fore) return;
    X.as(C, S, () => { if (t === 'cur') C.fall({ k: 'cur', id: x }, at); if (t === 'chart') EG.give(C, { k: 'chart', chart: { ...X.chart(h, S, W.P.bio), t: S, r: 0, m: [], q: 0 } }, at); if (t === 'lure') EG.give(C, { k: 'lure', id: x }, at); if (t === 'letter') EG.give(C, { k: 'letter', id: x, n: 1 }, at); if (t === 'named') { const u = named(x, h); C.give(makeItem(Math.max(dropLvl(S, 2), UNIQ[u].il), 3, { u }), at); } if (t === 'found') { let b = null, bv = -1e9; for (let i = 0; i < 6; i++) { const it = bestMod(makeItem(dropLvl(S, 2), 2, { kind: x, h })), v = IT.worthIt(h, it).v; if (v > bv) { bv = v; b = it; } } C.give(b, at); } }); };
  const openGate = (C, k) => { const W = C.W, [y, c] = W.P.at[k]; W.o.gate[k] = 1; if (W.P.deep[y][c] > W.lv) return; /* open, but still under water */ W.g[y][c] = null; if (y >= W.oy && y < W.oy + ROWS && c >= W.ox && c < W.ox + COLS && C.grid[y - W.oy][c - W.ox] === DEEP) C.grid[y - W.oy][c - W.ox] = 0; C.emit({ t: 'way', k, n: W.P.gate[k], wy: y, wc: c }); C.emit({ t: 'ground', L: WORLD.view(C) }); };
  // places fill up again once you are well away
  const again = C => { const W = C.W, o = W.o; for (const p of W.packs) if (p.kind < 4 && p.st === 'done' && !p.mem.length && !wetAt(W, p.key) && !(o.back[p.key] > o.fights) && cheb(p.y0, p.c0, C.me.y + W.oy, C.me.c + W.ox) >= K.far) { if (o.party?.n && road(C.h, W.P, o.party)[o.party.i] === p.key) continue; fill(C, p); } const want = o.ms && o.ms.p === o.p && MS[o.ms.id].steps[o.ms.st]?.chest; for (const id of ['c$', 'c*']) { const t = W.things.find(t => t.id === id); if (t?.used && (!(o.back[id] > o.fights) || id === 'c' + want)) { const [y, c] = W.P.at[id[1]]; if (cheb(y, c, C.me.y + W.oy, C.me.c + W.ox) >= K.far) t.used = 0; } } };
  // one of four grades of a good chest: the coffin's and the bell's
  const payout = (C, g, at, S) => X.as(C, S, () => payout1(C, rng() < X.pay(C.h, S) ? g : 0, at)), payout1 = (C, g, at) => { const T = C.map.tier, W = C.W; C.emit({ t: 'chest', n: 1 }); if (!g) return; if (g < 3) C.fall({ k: 'cur' }, at); if (g > 1) C.give(g > 2 ? C.wanted(dropLvl(T, 2), 1) : C.find(dropLvl(T, 2)), at); if (g > 1) EG.give(C, { k: 'chart', chart: X.chart(C.h, T, W.P.bio, 1) }, at); if (g > 2) { EG.give(C, { k: 'lure', id: EG.anyLure(2) || EG.anyLure() }, at); const l = letterHere(C); if (l) EG.give(C, { ...l, n: 2 }, at); } if (g > 3) C.give(rng() < .35 ? makeUnique(dropLvl(T, 2), null, 0, C.h) : bestMod(C.find(dropLvl(T, 3))), at); };
  // what you stand on
  X.pick = C => { const W = C.W, o = W.o, t = W.things.find(t => !t.used && t.y === C.me.y + W.oy && t.c === C.me.c + W.ox); if (!t || t.lock != null && !t.free) return; t.used = 1; const at = { y: C.me.y, c: C.me.c }; if (t.k === 'shrine') { if (W.blest != null) C.temp.splice(C.temp.indexOf(W.blest), 1); C.shrineAt(ri(0, SHRINES.length - 1)); W.blest = C.temp[C.temp.length - 1]; o.back[t.id] = o.fights + K.back + 2; return; }
    if (t.k === 'chest') { o.back[t.id] = o.fights + K.back + 1; const f = X.pay(C.h, X.S(o.p, t.id[1])); C.emit({ t: 'chest', n: 1 }); if (rng() < f) C.fall({ k: 'cur' }, at); if (rng() < .2 * f) EG.give(C, { k: 'lure', id: EG.anyLure() }, at); msChest(C, at); }
    if (t.k === 'coffin') { payout(C, X.coffin(o.party?.had || t.n || 7), at, t.S || C.map.tier); W.things = W.things.filter(x => x !== t); } };
  X.view = C => { const W = C.W, o = [], inn = (y, c) => y >= W.oy && y < W.oy + ROWS && c >= W.ox && c < W.ox + COLS; for (const l of W.lands) if (!l.wet && inn(l.y, l.c)) o.push([l.y - W.oy, l.c - W.ox, 'land_' + l.art + (X.lampOn(W.o, l.k) ? '' : '_off')]); return o; };
  // everything that stands there from the start, for the picture: [y, c, kind] in squares of the place
  X.standing = W => [...W.lands.filter(l => !l.wet).map(l => [l.y, l.c, 'land_' + l.art + (X.lampOn(W.o, l.k) ? '' : '_off')])];
  // rocks that are something else: the bow of a wreck, the ferry's post
  X.scene = W => { if (W.sc) return W.sc; const M = new Map(), P = W.P; for (const [y, c, k] of P.scene || []) M.set(y * W.w + c, k); if (P.stair) for (let i = 0; i < 6; i++) M.set((P.stair[0] + (i / 3 | 0)) * W.w + P.stair[1] + i % 3, 'stairbed'); /* the thing 'stair' is drawn over these six, so no rock of their own */ return W.sc = M; };
  // the end of a monsters' turn. True when the turn has been dealt with here
  X.turnOver = C => { const W = C.W; if (C.fell) { W0(C); X.haul(C); return true; } const z = W.packs.find(p => p.kind === 3 && p.st === 'up'); if (z && !W.P.boss.keep(C.me.c + W.ox, C.me.y + W.oy)) { for (const m of z.mem) if (m.e && C.ents.has(m.e.id)) { C.put(m.e, 0); C.ents.delete(m.e.id); C.emit({ t: 'gone', id: m.e.id, off: 1 }); } W.comers = W.comers.filter(x => x.p !== z); lieDown(C, z); C.emit({ t: 'kept', n: SALVOR[W.P.boss.id].n }); if (!WORLD.awake(C)) { W.fight = 0; C.waveTurn = 0; C.emit({ t: 'lull' }); } } goRound(C); X.mood(C); return false; };
  // whoever is cut off from you by water inside the window goes round by the place itself, out of sight for a turn or two, and comes in where the way leads
  const goRound = C => {
    const W = C.W; if (!W.fight) return; const near = new Set([C.me.y * COLS + C.me.c]); let q = [[C.me.y, C.me.c]]; while (q.length) { const n = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + D8[i][0], b = c + D8[i][1], k = a * COLS + b; if (!BOARD.on(a, b) || near.has(k) || solid(C.grid[a][b])) continue; near.add(k); n.push([a, b]); } q = n; }
    let D = null; for (const e of [...C.ents.values()]) { if (e.slp || e.boss || e.rival || e.frz || e.pk == null || near.has(e.y * COLS + e.c)) { e.cut = 0; continue; } e.cut = (e.cut || 0) + 1; if (e.cut < 2 || e.tel && e.atMe) continue; D = D || dist(W, [[C.me.y + W.oy, C.me.c + W.ox]]); let y = e.y + W.oy, c = e.c + W.ox, d = D.get(key(W, y, c)); if (d == null) continue; let s = 0, left = 0, inn = null; for (; d > 1; s++) { let b = null; for (let i = 0; i < 8; i += 2) { const a = y + D8[i][0], f = c + D8[i][1], v = D.get(key(W, a, f)); if (v === d - 1) { b = [a, f]; break; } } if (!b) break; [y, c] = b; d--; const wy = y - W.oy, wc = c - W.ox, on = BOARD.on(wy, wc) && near.has(wy * COLS + wc); if (on) { inn = [y, c]; break; } left = 1; }
      const m = W.packs[e.pk].mem.find(m => m.e === e); if (!inn || !m) continue; C.put(e, 0); C.ents.delete(e.id); C.emit({ t: 'gone', id: e.id, off: 1 }); e.tel = null; e.cut = 0; m.wy = inn[0]; m.wc = inn[1]; W.comers.push({ p: W.packs[e.pk], m, n: 1 + Math.ceil(s / 6) }); }
  };

  // ================= the bell in the Ribs =================
  // stand beside it with nobody awake and ring: a crowd comes from every side. Each time it is rung again before you take what it holds, more come, they hit harder, one more of them swings each turn, and it holds more. Three times at most. Fall, or leave the fight, and it is empty
  X.bell = C => { const W = C.W, P = W?.P; if (!X.is(C) || !P.bell || !WORLD.quiet(C) || C.halt || C.over) return null; const [y, c] = P.at[P.bell], b = W.o.bell || { n: 0, back: 0 }, d = cheb(y, c, C.me.y + W.oy, C.me.c + W.ox); if (wetAt(W, 'N')) return null; return { n: b.n, near: d <= 1, y, c, wait: b.n ? 0 : Math.max(0, (b.back || 0) - W.o.fights), ring: b.n < K.rings && !(b.back > W.o.fights && !b.n), take: b.n > 0, come: X.bellCrowd(C, b.n) }; };
  X.bellCrowd = (C, n) => 8 + 3 * n;
  X.ring = C => X.as(C, C.W?.P?.ring?.[2], () => ring(C)); const ring = C => {
    const q = X.bell(C); if (!q || !q.near || !q.ring) return false; const W = C.W, o = W.o, t = C.map.tier, p = W.packs.find(p => p.key === 'bell'), here = monHere(W.P.bio, t), wt = k => MON[k].w, small = here.filter(k => MON[k].hp <= 1.3 && !(MON[k].rng && k !== 'archer')), a = wpick(small, wt), b = wpick(small.filter(k => k !== a), wt) || a, big = wpick(here.filter(k => MON[k].hp >= .8), wt) || a; o.bell = { n: q.n, up: 1 };
    const L = [...Array.from({ length: q.n + (q.n ? 0 : 1) }, () => [big, q.n ? (t > 5 && q.n > 1 ? 2 : 1) : 0, { hpx: .8, dmgx: 1 + .2 * q.n }])]; while (L.length < q.come) L.push([L.length % 3 === 2 ? b : a, 0, { crowd: 1, hpx: K.body, worth: .5, dmgx: 1 + .2 * q.n }]); raise(p, L);
    const D = dist(W, [[C.me.y + W.oy, C.me.c + W.ox]], 11), busy = X.hot(C), at = shuffle([...D].filter(([k, d]) => d >= 5 && !busy.has(k) && !W.lands.some(l => key(W, l.y, l.c) === k) && !W.things.some(t => !t.used && key(W, t.y, t.c) === k)).map(([k, d]) => [Math.floor(k / W.w), k % W.w, d])).sort((x, y) => (x[2] >> 1) - (y[2] >> 1)), side = (y, c) => (y - q.y > Math.abs(c - q.c) ? 0 : q.y - y > Math.abs(c - q.c) ? 1 : c > q.c ? 2 : 3), S = [0, 1, 2, 3].map(i => at.filter(s => side(s[0], s[1]) === i)).filter(l => l.length), spot = []; for (let i = 0, g = 0; spot.length < L.length && g++ < 200; i++) { const l = S[i % S.length]; if (l.length) spot.push(l.shift()); } if (spot.length < L.length) return false;
    p.mem = L.map((m, j) => ({ ty: m[0], r: m[1], o: { ...m[2], ...(j ? {} : { lead: 1 }) }, wy: spot[j][0], wc: spot[j][1] })); p.st = 'sleep'; p.y = p.mem[0].wy; p.c = p.mem[0].wc; p.w = { k: 'pack', n: L.length }; C.emit({ t: 'ring', n: q.n + 1, come: L.length }); WORLD.rouse(C, p, 'noise'); W.comers.forEach((x, i) => { x.n = i < 6 ? 1 : 2; }); /* six by the next turn, the rest behind them */ C.emit({ t: 'state', ...C.snap() }); return true;
  };
  X.takeBell = C => { const q = X.bell(C); if (!q || !q.near || !q.take) return false; payout(C, [1, 2, 4][q.n - 1], { y: C.me.y, c: C.me.c }, C.W.P.ring[2]); C.W.o.bell = { n: 0, back: C.W.o.fights + K.back + 4 }; C.emit({ t: 'rung', n: 0, took: q.n }); return true; };

  // ================= calling =================
  // a pack called with a crowd still standing is worth a quarter more. Never one much stronger than the fight you are in, never a corner, and nobody who would only wade off
  // the nearest pack that sleeps within hearing, and whether it may be called now: { p, n, d } or null
  X.canCall = C => { const W = C.W; if (!X.is(C) || C.over || C.halt || !W.fight || WORLD.quiet(C) || W.comers.length) return null; let up = 0; for (const e of C.ents.values()) if (e.hp > 0 && !e.slp) { up++; if (e.cld) return null; } const pay = up >= K.crowd ? 1 : 0; const D = dist(W, [[C.me.y + W.oy, C.me.c + W.ox]], K.call); let b = null; for (const p of W.packs) { if (p.st !== 'sleep' || p.kind === 3 || p.S > C.map.tier + K.over || X.wades(C.h, p)) continue; const n = p.mem.filter(m => !m.dead).length, d = Math.min(...p.mem.filter(m => !m.dead).map(m => D.get(key(W, m.wy, m.wc)) ?? 99)); if (d <= K.call && n + up <= K.most && (!b || d < b.d)) b = { p, n, d, pay }; } return b; };
  X.call = C => { const q = X.canCall(C); if (!q) return false; const W = C.W; W.called = q.p.key; for (const m of q.p.mem) { m.o.cld = q.pay + 1; if (m.e) m.e.cld = q.pay + 1; } if (q.pay) W.chain = 1; C.emit({ t: 'called', n: q.n, at: q.p.n }); const me = [C.me.y + W.oy, C.me.c + W.ox]; WORLD.rouse(C, q.p, 'noise'); for (const x of W.comers) if (x.p === q.p) x.n = 1 + (Math.min(...[0]) || (cheb(x.m.wy, x.m.wc, ...me) > 9 ? 1 : 0)); C.emit({ t: 'state', ...C.snap() }); return true; };
  // while any of a called pack stands, one more of them swings each turn; and one more out of five or more, but not on the weakest places
  X.swings = C => { if (!X.is(C)) return 0; let up = 0, cld = 0; for (const e of C.ents.values()) if (e.hp > 0 && !e.slp) { up++; if (e.cld) cld = 1; } const b = C.W.packs.find(p => p.key === 'bell'); return cld + (b?.st === 'up' ? C.W.o.bell?.n || 0 : 0) + (C.map.tier > 3 && up >= 5 ? 1 : 0); };
  // what one of them pays in salt and experience: by where it lives, against the best you have won
  X.worth = (C, e) => (e.worth ?? 1) * (e.cld > 1 ? K.more : 1) * X.pay(C.h, X.of(C, e)) * K.purse;

  // ================= finding the way =================
  const dist = (W, from, n = 999, stop) => { const D = new Map(); let q = from.map(g => [...g]); for (const g of q) D.set(key(W, ...g), 0); for (let s = 1; s <= n && q.length; s++) { const o = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + D8[i][0], b = c + D8[i][1], k = key(W, a, b); if (a < 0 || b < 0 || a >= W.h || b >= W.w || D.has(k) || solid(W.g[a][b]) || stop?.(k)) continue; D.set(k, s); o.push([a, b]); } q = o; } return D; }; X.dist = dist;
  // the squares on which somebody would wake, and which pack: over the whole place, so that nobody beyond the edge of the window is a surprise
  X.hot = C => { const W = C.W, k = [C.turn, W.fights, W.packs.map(p => p.st === 'sleep' ? p.mem.filter(m => !m.dead).length + '.' + p.y + p.c : '').join(), C.S.f_moth].join(); if (W.hotK === k) return W.hotM; const M = new Map(); for (const p of W.packs) if (p.st === 'sleep') for (const m of p.mem) { if (m.dead) continue; const own = p.kind === 3 ? W.P.boss.keep : null, e = m.e && C.ents.get(m.e.id); if (e?.duped) continue; const y0 = e ? e.y + W.oy : m.wy, c0 = e ? e.c + W.ox : m.wc, n = C.S.f_moth ? 1 : p.near || WORLD.K.wake, seen = new Set([key(W, y0, c0)]); M.set(key(W, y0, c0), p.i); let q = [[y0, c0]]; for (let s = 0; s < n; s++) { const o = []; for (const [y, c] of q) for (const [vy, vx] of D8) { const a = y + vy, b = c + vx, k = key(W, a, b); if (a < 0 || b < 0 || a >= W.h || b >= W.w || seen.has(k)) continue; seen.add(k); if (W.g[a][b] === ROCK) continue; if (own && !own(b, a)) continue; if (!M.has(k)) M.set(k, p.i); o.push([a, b]); } q = o; } } W.hotK = k; W.hotM = M; return M; };
  X.hotAt = (C, y, c) => X.hot(C).get(key(C.W, y + C.W.oy, c + C.W.ox)) ?? null;
  // the way to a square of the place, as far as you can go without waking anybody: { path, to, stop: the pack that lies across the way, or null }
  X.way = (C, ty, tc) => { const W = C.W, me = [C.me.y + W.oy, C.me.c + W.ox], mk = key(W, ...me), hot = X.hot(C), from = new Map(), D = new Map([[mk, 0]]); let q = [me]; while (q.length) { const o = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + D8[i][0], b = c + D8[i][1], k = key(W, a, b); if (a < 0 || b < 0 || a >= W.h || b >= W.w || D.has(k) || solid(W.g[a][b]) || hot.has(k)) continue; D.set(k, D.get(key(W, y, c)) + 1); from.set(k, key(W, y, c)); o.push([a, b]); } q = o; }
    const T = dist(W, [[ty, tc]]), v = k => T.get(k) ?? 999; let b = mk; for (const k of D.keys()) if (v(k) < v(b) || v(k) === v(b) && D.get(k) < D.get(b)) b = k; const path = []; for (let k = b; k !== mk; k = from.get(k)) path.unshift([Math.floor(k / W.w), k % W.w]); let stop = null; if (v(b) > 0) { let k = b; for (let g = 0; g < 200 && v(k) > 0; g++) { const y = Math.floor(k / W.w), c = k % W.w; let n = null; for (let i = 0; i < 8; i += 2) { const q = key(W, y + D8[i][0], c + D8[i][1]); if (T.has(q) && T.get(q) < v(k)) { n = q; break; } } if (n == null) break; k = n; if (hot.has(k)) { stop = hot.get(k); break; } } } return { path, stop, left: v(b), far: v(mk) }; };
  // go there in one go, stopping short of whoever sleeps across the way. Returns what way() said, or null when there was nowhere to go
  X.walk = (C, ty, tc) => { if (!WORLD.quiet(C) || C.halt || C.over) return null; const s = X.way(C, ty, tc); if (!s.path.length) return null; const W = C.W; let i = -1; for (let g = 0; g < 90 && i < s.path.length - 1; g++) { const S = WORLD.steps(C); let j = -1; for (let q = s.path.length - 1; q > i && j < 0; q--) { const y = s.path[q][0] - W.oy, c = s.path[q][1] - W.ox, t = BOARD.on(y, c) && S.get(y * COLS + c); if (t && !t.wakes) j = q; } if (j < 0 || !C.step(s.path[j][0] - W.oy, s.path[j][1] - W.ox)) break; i = j; if (C.halt || C.over || !WORLD.quiet(C)) break; } return i < 0 ? null : s; };

  // ================= missions =================
  // steps: shore or chart. A step on the shore is done by msDown (a pack falls), msChest (a chest opens) or by standing at a place; a step on a chart by winning it
  const mapOf = (h, t, L) => { const o = L.map(i => ATL[i]).filter(n => n && isOpen(h, n.id)); return (o.sort((a, b) => Math.abs(a.tier - t) - Math.abs(b.tier - t))[0] || ATL.m3).id; };
  const MS = X.MISSIONS = {
    weir: { id: 'weir', p: 'marsh', n: 'The broken weir', who: 'Dot', once: 1, t: 5, why: 'The lower causeway has been under water since the weir broke. The chart to the weir went down with the Wreck.',
      steps: [{ k: 'shore', t: 'Take the chart from the chest at the Wreck', at: 'F', chest: '$', give: 'weir' }, { k: 'chart', t: 'Win Broken Weir', cid: 'm3' }, { k: 'shore', t: 'Cross the lower causeway to the Sluice', at: 'C', down: 'C', open: 'x' }] },
    widow: { id: 'widow', p: 'marsh', n: 'Seven husbands', who: 'Mrs Lantry', once: 1, t: 8, why: 'Dorcas Vine came through the marsh with other people\u2019s rings in her pocket. Somebody at each of three places saw which way she went.',
      steps: [{ k: 'shore', t: 'Clear Withy Cut, Long Hide and Sheep Wash', down3: ['E', 'G', 'J'], at: 'E' }, { k: 'chart', t: 'Catch Dorcas Vine', aim: 'run', who: 'r_widow' }, { k: 'shore', t: 'Open her box at the Tar House', at: 'H', down: 'H' }] },
    bell: { id: 'bell', p: 'ribs', n: 'What the bell was for', who: 'Dot', once: 1, t: 12, why: 'The whalers hung that bell to answer the boy\u2019s, so he\u2019d know somebody had heard. Something else answers it now, from the far side of the bones.',
      steps: [{ k: 'shore', t: 'Ring the bell in the Ribs twice before you take what it holds', bell: 1, rings: 2 }, { k: 'chart', t: 'Hold the winch', aim: 'hold' }, { k: 'shore', t: 'Go through the bones to Harpoon Row', at: 'H', down: 'H', open: 'x' }] },
    oak: { id: 'oak', p: 'ribs', n: 'Bring the diver up', who: 'Mrs Lantry', once: 1, t: 15, why: 'Silas Oake took eleven men down under the harbour and still has their wages. Eleven families would like to know why.',
      steps: [{ k: 'shore', t: 'Clear Flensing Yard and the Slipway', down3: ['C', 'I'], at: 'C' }, { k: 'chart', t: 'Strip his wreck', aim: 'strip' }, { k: 'shore', t: 'Finish it with Silas Oake at the Skull', at: 'Z', down: 'Z' }] },
  };
  // where a step sends you on the shore, and the first of those that is still under water
  const atOf = (ms, s) => s?.k !== 'shore' ? [] : s.bell ? ['N'] : s.chest ? [s.chest] : s.down3 ? s.down3.filter(k => !(ms.got || []).includes(k)) : [s.down || s.at], sunkOf = (h, ms) => atOf(ms, MS[ms.id].steps[ms.st]).filter(k => !X.dry(h, ms.p, k)).sort((a, b) => X.need(ms.p, b) - X.need(ms.p, a))[0];
  // what can be taken up now: at most two, and only where the first of it is dry
  X.offers = h => { const o = X.state(h), L = Object.values(MS).filter(m => !(m.once && o.done[m.id]) && m.id !== o.ms?.id && m.p === o.p && !sunkOf(h, { id: m.id, p: m.p, st: 0 })); return L.slice(0, 2).map(m => ({ id: m.id, n: m.n, who: m.who, why: m.why, t: m.t, first: X.stepText(h, { id: m.id, p: m.p, st: 0 }) })); };
  X.take = (h, id) => { const o = X.state(h), m = MS[id]; if (!m) return false; o.ms = { id, p: m.p, st: 0, got: [] }; if (m.steps[0].chest) delete o.back['c' + m.steps[0].chest]; X.rewards(h); return true; };
  X.drop = h => { X.state(h).ms = null; };
  X.stepText = (h, ms = X.state(h).ms) => { if (!ms) return ''; const m = MS[ms.id], s = m.steps[ms.st], P = P0[ms.p] || P0.marsh, nm = k => P.spots[k][0].replace(/^The /, 'the '); if (!s) return 'Done. Choose your reward'; const wet = sunkOf(h, ms); if (wet) return `Win a tier ${X.need(ms.p, wet)} chart: ${wet === 'N' ? 'the bell' : wet === '$' ? P.chest : nm(wet)} is under water`; if (s.k === 'chart' && ms.cid && s.aim) return `${s.t} at ${ATL[ms.cid].n}`; if (s.down3) { const left = s.down3.filter(k => !(ms.got || []).includes(k)).map(nm); return `Clear ${left.length > 1 ? left.slice(0, -1).join(', ') + ' and ' + left[left.length - 1] : left[0]}`; } return s.t; };
  // where the mission wants you on the shore: { y, c, n } or null
  X.goal = C => { const o = C.W.o, ms = o.ms; if (!ms || ms.p !== o.p) return null; const s = MS[ms.id].steps[ms.st], W = C.W, P = W.P; if (!s || s.k !== 'shore' || sunkOf(C.h, ms)) return null; if (s.bell) { const [y, c] = P.at[P.bell]; return { y, c, k: 'bell', n: 'the bell' }; } const near = L => { const D = dist(W, [[C.me.y + W.oy, C.me.c + W.ox]]); return L.map(k => [k, D.get(key(W, ...P.at[k])) ?? 999]).sort((a, b) => a[1] - b[1])[0]?.[0]; }; let k = s.chest || s.down || s.at; const got = ms.got || []; if (s.down3) k = near(s.down3.filter(k => !got.includes(k))); if (!k) return null; const n = P.spots[k]?.[0] || (k === '$' ? P.chest : ''); return { y: P.at[k][0], c: P.at[k][1], k, n }; };
  const nextStep = (h, C, at) => { const o = X.state(h), ms = o.ms, m = MS[ms.id]; ms.st++; ms.got = []; const s = m.steps[ms.st]; if (s?.k === 'chart') { const cid = s.cid || (s.who ? mapOf(h, m.t, ATLAS.filter(n => !n.g && n.tier > 1 && n.tier <= m.t + 1).map(n => n.id)) : mapOf(h, m.t, ATLAS.filter(n => n.bio === (P0[ms.p] || P0[o.p]).bio && !n.g).map(n => n.id))), t = Math.max(ATL[cid].tier, m.t), c = EG.dropChart(h, { id: cid, tier: t, eg: null }, t); Object.assign(c, { cid, t, r: 0, m: [], ms: 1 }); delete c.aim; delete c.who; if (s.aim) c.aim = s.aim; if (s.who) c.who = s.who; ms.cid = cid; ms.t = t; if (C) { C.got.charts.push(c); C.emit({ t: 'drop', k: 'chart', id: cid, tier: t, r: 0, name: EG.chartName(c), y: at?.y ?? C.me.y, c: at?.c ?? C.me.c }); } else h.charts.push(c); } if (s?.open && C) openGate(C, s.open); if (C) C.emit({ t: 'mission', st: ms.st, done: s ? 0 : 1, s: X.stepText(h) }); };
  const msRing = (C, n) => { const o = C.W.o, ms = o.ms, s = ms && ms.p === o.p && MS[ms.id].steps[ms.st]; if (s && s.rings && n >= s.rings) nextStep(C.h, C); };
  const msDown = (C, p) => { const o = C.W.o, ms = o.ms; if (!ms || ms.p !== o.p) return; const s = MS[ms.id].steps[ms.st]; if (!s || s.k !== 'shore') return; const need = s.down3; if (need) { if (need.includes(p.key) && !(ms.got ||= []).includes(p.key)) { ms.got.push(p.key); if (need.every(k => ms.got.includes(k))) nextStep(C.h, C); else C.emit({ t: 'mission', st: ms.st, s: X.stepText(C.h) }); } return; } if (s.down === p.key) nextStep(C.h, C); };
  const msChest = (C, at) => { const ms = C.W.o.ms; if (ms && ms.p === C.W.o.p && MS[ms.id].steps[ms.st]?.chest) nextStep(C.h, C, at); };
  const msWon = (h, map) => { const o = h.open, ms = o.ms; if (!ms) return 0; const s = MS[ms.id].steps[ms.st]; if (!s || s.k !== 'chart' || map.id !== ms.cid || s.aim && !map.aim && !map.eg?.free) return 0; if (s.aim && map.aim !== s.aim) return 0; nextStep(h, null); const g = MS[ms.id].steps[ms.st]?.open; if (g) { if (ms.p === o.p) o.gate[g] = 1; else { const e = (o.els = o.els || {})[ms.p] ||= { ...Object.fromEntries(OWN.map(k => [k, fresh(ms.p)[k]])) }; (e.gate ||= {})[g] = 1; } } return 1; };
  // the chart a mission asked for, if you hold it. If it is gone, another is made: a mission can never be lost
  X.msChart = h => { const o = h.open, ms = o?.ms; if (!ms || MS[ms.id].steps[ms.st]?.k !== 'chart') return null; let c = h.charts.find(c => c.ms && c.cid === ms.cid); if (!c) { const s = MS[ms.id].steps[ms.st]; c = EG.dropChart(h, { id: ms.cid, tier: ms.t || 1, eg: null }, ms.t || ATL[ms.cid].tier); Object.assign(c, { cid: ms.cid, t: Math.max(ATL[ms.cid].tier, ms.t || 1), r: 0, m: [], ms: 1 }); delete c.aim; delete c.who; if (s.aim) c.aim = s.aim; if (s.who) c.who = s.who; h.charts.push(c); } return c; };
  // three things to choose from, settled when the mission is taken so that you know what you go for
  X.rewards = h => { const ms = X.state(h).ms; if (!ms) return []; if (!ms.rw) { const t = MS[ms.id].t, il = dropLvl(Math.min(16, t + 1), 2), L = LETTERS.filter(l => Array.isArray(l.src) && l.min <= t && l.w >= 1), l = L.find(l => l.id === h.pin) || L.slice().sort((a, b) => (h.letters[b.id] || 0) / b.need - (h.letters[a.id] || 0) / a.need)[0]; ms.rw = [t > 3 && rng() < .55 ? { k: 'unique', u: makeUnique(il, null, 0, h).u } : { k: 'rare', il }, l ? { k: 'letter', id: l.id, n: 2 } : { k: 'cur', id: 'flux', n: 4 }, { k: 'lure', id: EG.anyLure(t > 7 ? 3 : 2) || EG.anyLure(), n: 1 }]; } return ms.rw; };
  X.ready = h => { const ms = h.open?.ms; return !!ms && ms.st >= MS[ms.id].steps.length; };
  // the reward goes straight to you. Returns what it was
  X.claim = (h, i) => { if (!X.ready(h)) return null; const o = h.open, r = X.rewards(h)[i]; if (!r) return null; const il = dropLvl(Math.min(16, MS[o.ms.id].t + 1), 2); let item = null; if (r.k === 'unique') item = makeItem(Math.max(il, UNIQ[r.u].il), 3, { u: r.u }); if (r.k === 'rare') { item = bestMod(makeItem(il, 2, { h })); } if (r.k === 'letter') h.letters[r.id] = (h.letters[r.id] || 0) + r.n; if (r.k === 'lure') h.lures[r.id] = (h.lures[r.id] || 0) + r.n; if (r.k === 'cur') h.cur[r.id] = (h.cur[r.id] || 0) + r.n; o.done[o.ms.id] = (o.done[o.ms.id] || 0) + 1; o.ms = null; return { ...r, item }; };

  // ================= home, and in and out of the bag =================
  // what is kept while you are away. Only ever with nobody awake
  X.keep = C => { const W = C.W, o = W.o; o.at = [C.me.y + W.oy, C.me.c + W.ox]; o.life = clamp(C.life / C.D.life, .05, 1); o.ward = C.D.ward ? clamp(C.ward / C.D.ward, 0, 1) : 1; o.fl = C.flasks.map(f => Math.round(f.c)); o.ropes = C.portals; };
  // everything found so far goes to the character, and the pots are empty again. The same settle() as at the end of a map, without its end
  X.bank = (h, C) => { const was = C.over; C.over = 'home'; const kills = C.kills, r = endMap(h, C); C.over = was; const T = X.state(h).trip; if (T) { T.xp += r.xp; T.salt += r.salt; T.kills += C.kills - (C.k0 || 0); T.turns += C.turn - (C.t0 || 0); T.items += r.items.length; T.up += r.up; T.ids = [...(T.ids || []), ...r.items.map(i => i.id)].slice(-80); const N = T.n = T.n || {}, add = (k, n) => { if (n) N[k] = (N[k] || 0) + n; }, all = o => Object.values(o || {}).reduce((a, b) => a + b, 0); add('charts', r.charts?.length); add('lures', all(r.lures)); add('letters', all(r.letters)); add('embers', all(C.cur)); add('gems', C.newGems?.length); } C.k0 = kills; C.t0 = C.turn; C.loot = []; C.cur = {}; C.newGems = []; C.salt = 0; C.xp = 0; C.xpPaid = 0; C.lvl0 = h.lvl; C.xp0 = h.xp / xpNeed(h.lvl); C.got = { charts: [], lures: {}, letters: {}, glass: 0, keys: {}, kept: [] }; C.opens = []; C.beat1 = []; return r; };
  // you changed something in town: the sheet and the deck are made again, life keeps its share
  X.changed = C => { const a = C.life / C.D.life, b = C.D.ward ? C.ward / C.D.ward : 1; C.rebuild(); C.life = Math.max(1, Math.min(C.D.life, C.D.life * a)); C.ward = C.D.ward * b; C.lp = lootPlan(C.S, C.map, C.ap); for (const m of [...C.minions]) if (!C.K[m.s]?.minion || C.K[m.s].id !== m.id) { C.grid[m.y] && C.grid[m.y][m.c] === m.eid && (C.grid[m.y][m.c] = 0); C.minions.splice(C.minions.indexOf(m), 1); C.emit({ t: 'gone', id: m.eid }); } const has = new Set(Object.values(C.K).filter(I => I.kind === 'crew').map(I => I.id)); for (const m of [...C.crew]) if (!has.has(m.id)) { C.grid[m.y][m.c] = 0; C.crew.splice(C.crew.indexOf(m), 1); C.emit({ t: 'gone', id: m.eid }); } C.deck = []; C.disc = []; C.hand = []; C.spent = []; C.stash = []; C.makeDeck(); C.carry = 0; C.mana = C.D.mana; C.drawN(C.D.draw); C.W.hotK = null; X.ebb(C); X.mood(C); C.emit({ t: 'state', ...C.snap() }); };
  // the trip is over: by choice, or on the last rope
  X.end = h => { const o = X.state(h), T = o.trip || {}; unrung(o); o.on = 0; o.at = null; o.trip = null; o.party = null; return T; };

  // ================= for the bots =================
  // nobody awake: what a sensible player does next. Heals when hurt, then the mission, then the nearest place worth it that is not too strong for him. False: play cards
  X.auto = C => {
    const W = C.W, o = W.o; if (!WORLD.quiet(C) || C.halt) return false; const s0 = X.brave ? 99 : MIGHT.s(C.h) + 1.5, fits = p => p && p.S <= s0 && (p.kind !== 3 || X.brave); const hit = C.hand.some(k => C.canPay(k) && C.K[k.s].kind === 'skill' && !C.K[k.s].minion && !C.K[k.s].sk.tar && C.canHit(C.K[k.s])); if (hit && [...C.ents.values()].some(e => e.slp && fits(W.packs[e.pk]))) return false;
    const D = dist(W, [[C.me.y + W.oy, C.me.c + W.ox]]), far = (y, c) => D.get(key(W, y, c)) ?? 999, L = []; if (C.life < C.D.life * .6) for (const l of W.lands) if (o.lit.includes(l.k) && X.lampOn(o, l.k)) { if (X.jump(C, l.k)) return true; } for (const t of W.things) if (!t.used && (t.lock == null || t.free)) L.push([t.y, t.c, far(t.y, t.c) - 6]); for (const l of W.lands) if (!l.wet && !o.lit.includes(l.k)) L.push([l.y, l.c, far(l.y, l.c) - 4]); const b = W.P.ring && W.P.ring[2] <= s0 ? X.bell(C) : null; if (b?.near && (b.ring || b.take)) { if (b.take && (!b.ring || C.life < C.D.life * .7)) return X.takeBell(C); if (b.ring && X.ring(C)) return true; if (b.take) return X.takeBell(C); } if (b && (b.ring || b.take)) for (let i = 0; i < 8; i += 2) { const y = b.y + D8[i][0], c = b.c + D8[i][1]; if (D.has(key(W, y, c))) L.push([y, c, far(y, c) - (b.take ? 30 : 5)]); } const g = X.goal(C); for (const p of W.packs) if (p.st === 'sleep' && fits(p)) L.push([p.y, p.c, far(p.y, p.c) + (X.pay(C.h, p.S) < 1 ? 20 : 0) - (g && g.k === p.key ? 14 : 0) - (p.key === 'party' ? 4 : 0), p]);
    L.sort((a, b) => a[2] - b[2]); for (const [y, c] of L.slice(0, 4)) { if (X.walk(C, y, c)) return true; const S = [...C.steps().values()].filter(s => s.wakes && fits(W.packs[X.hotAt(C, s.y, s.c)])).sort((a, b) => cheb(a.y + W.oy, a.c + W.ox, y, c) - cheb(b.y + W.oy, b.c + W.ox, y, c))[0]; if (S && C.step(S.y, S.c)) return true; } if (W.stuckT === C.turn) return false; W.stuckT = C.turn; C.endTurn(); return true;
  };
  return X;
})();
if (typeof module !== 'undefined') { module.exports = { OPEN }; globalThis.OPEN = OPEN; globalThis.MIGHT = require('./might.js').MIGHT; } // might.js: who is so far above a place that they wade off
