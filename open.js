'use strict';
// GRAVETIDE 10: open shores. Lasting places that loop, bigger than the window both ways, where crowds sleep that you can let a build loose on. No screen in here. Loaded after run10.js, endgame.js and aims.js.
// A trip is one Run with map.open: its board is the whole place, the window goes with you while nobody is awake and stands still in a fight (fight.js: S.top, S.col, w.open). Every place has a strength that never changes, on the same scale as charts, and lies under water until a chart two tiers below it has been won (h.sea).
// Life is what a trip is made of: it does not come back between fights. Landings mend you, once in so many fights, and what you carry is safe from there on. Going home ends the trip. Falling ends it too, and what was not safe yet is lost.
// What this place owns: you choose what you are after. A chart gives what it gives; here three people have something each, you say whom you go after, and after a few places he comes out with it on him (the hunt, below). Also the hired hand's gear.
//   h.sea   the highest tier really won, h.rose what came up and has not been shown yet
//   h.open  { p, met {'marsh.A': 1}, lit {marsh: ['1']}, gate {marsh: {x: 1}}, ms { id, st, got }, did {id: 1}, trips, hunt { w, n, on, L } }   what a character has done there
//   w.o     the trip under way, plain, inside the Run: { p, fights, land, lamp {k: n}, back {key: n}, party, bell, bank, xp, tot }
if (typeof module !== 'undefined') Object.assign(globalThis, require('./endgame.js'), require('./might.js'), require('./aims.js'), require('./engine.js'));
const OPEN = (() => {
  // back: fights until a place fills up again. lamp: fights until a lantern is lit again. call: steps away somebody can hear you. far: nobody lies down again nearer than that. salt, xp: what a place pays, as a share of a chart of that tier, by kind (1 crowd, 2 guards, 3 the one with a name). gear, ember, chart: how often the first of them carries it
  const X = {},
    K = (X.K = {
      back: 6,
      lamp: 5,
      call: 18,
      far: 7,
      wade: 6,
      salt: [0, 0.105, 0.12, 1],
      purse: 0.035, // what the captain of the guards has on him, as a share of a chart: twice that if half of his still stand (fight.js)
      xp: [0, 0.1, 0.15, 0.8],
      gear: [0, 0.07, 0.22, 1],
      ember: [0, 0.03, 0.07, 1],
      chart: [0, 0.03, 0.08, 1],
      more: 1.5,
      mend: 0.1, // a beaten company gives back that share of your life
      crowd: { x: 0.42, bx: 0.36, n: t => (t < 5 ? 6 : t < 10 ? 8 : 9) },
      band: { x: 0.6, bx: 0.6, w: 1.6 }, // who is with somebody: so much more of them, and so much slighter
      guard: 0.7, // a company on a shore against the same one on a chart: life does not come back out here, so its blows are lighter
      weak: 1,
      // the hunt. need: what has to be beaten before he comes out (OPEN.worth). big: every so manieth all three have something with a name, and it takes longer. x, w: his own life, and who is with him. far: he comes out no nearer than that
      hunt: { need: 5, big: 6, bigNeed: 8, x: 1.45, bx: 0.75, w: t => 1.3 + t * 0.04, far: 6, salt: 0.3, xp: 0.3 }
    });
  const P0 = {
    marsh: {
      id: 'marsh',
      n: 'The Long Marsh',
      bio: 0,
      say: 'This was the low end of town. It sank when the sea came back, and reeds grew over the roofs.',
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
~~~~~~~#.....#~~~~~~~`
        .trim()
        .split('\n'),
      spots: {
        A: ['Cockle Bank', 1, 2],
        B: ['Eel Beds', 1, 3],
        C: ['The Sluice', 2, 4],
        D: ['Tern Hide', 1, 4],
        E: ['Withy Cut', 1, 5],
        F: ['The Wreck', 2, 6],
        G: ['Long Hide', 1, 7],
        H: ['Tar House', 2, 9],
        I: ['Reed Gate', 1, 8],
        J: ['Sheep Wash', 1, 8],
        K: ['Black Pool', 1, 10],
        Z: ['The Ferry', 3, 12]
      }, // name, kind (1 a crowd, 2 guards, 3 the hard corner), strength on the scale of the chart tiers. It never changes
      land: { 1: ['The Landing', 'gear'], 2: ['The Old Weir', 'skills'], 3: ['The North Stair', 'tree'] },
      party: [
        ['A', 'D', 'G', 'F'],
        ['B', 'E', 'J', 'K'],
        ['D', 'H', 'I', 'F']
      ],
      boss: { id: 'r_ferryman', line: 'keeps the Ferry' },
      scene: [
        [18, 14, 'wreck'],
        [3, 13, 'ferry']
      ],
      gate: { x: 'the lower causeway', y: 'the ferry steps' },
      chest: 'the Wreck',
      wet: 0.6,
      from: 7,
      sea: 0,
      stair: [31, 7, 4]
    },
    ribs: {
      id: 'ribs',
      n: 'The Ribs',
      bio: 4,
      say: 'Forty whales came ashore the night before the flood. The whalers hung a bell in the biggest.',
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
~~~~~~~~~~~~~~~~~~~~~~~`
        .trim()
        .split('\n'),
      spots: {
        A: ['Gull Flat', 1, 16],
        B: ['The Salt Pans', 1, 15],
        C: ['Flensing Yard', 2, 14],
        D: ['The Knuckles', 1, 12],
        E: ['Kelp Racks', 1, 13],
        F: ['Tail Bank', 1, 9],
        G: ['The Try Pots', 1, 11],
        H: ['Harpoon Row', 2, 10],
        I: ['The Slipway', 2, 8],
        J: ['Cooper\u2019s Hut', 1, 7],
        Z: ['The Skull', 3, 17]
      },
      land: { 1: ['The Jawbone', 'gear'], 2: ['The Oil Store', 'skills'], 3: ['The Spine', 'tree'] },
      party: null,
      bell: 'N',
      boss: { id: 'r_diver', line: 'keeps the Skull' },
      scene: [
        [18, 9, 'ribbell'],
        [3, 15, 'skull'],
        [16, 4, 'ribs'],
        [18, 14, 'ribs'],
        [15, 14, 'ribs'],
        [9, 6, 'ribs'],
        [25, 12, 'ribs']
      ],
      gate: { x: 'the way through the ribs', y: 'the back of the Skull' },
      chest: 'Harpoon Row',
      wet: 0.15,
      from: 7,
      sea: 6,
      ring: ['The Bell', 5, 13]
    }
  };
  X.PLACES = P0;
  const LINES = (X.LINES = {
    first: 'Lift a stone out of a bucket and the water drops. Whoever you beat out there is at rest now, so the sea has one less to hold.',
    marsh: {
      A: 'Baskets, half full. People were still picking up fish when the water turned.',
      B: 'Shoes, dozens of pairs, taken off to walk on the sand.',
      C: 'The gate is shut and sound. The water never came through here. It came up from below.',
      D: 'The warden\u2019s log for that night: \u201cSea running out fast. No wind.\u201d',
      E: 'A row of chimney pots in the mud. The houses are still under them.',
      F: 'The silver ship. The padlock on her hold belongs to the town council.',
      G: 'The bottom street runs under here. The lamps go past, down towards the Sluice.',
      J: 'Small boot prints, down to the street and back. They are fresh.',
      I: 'A wooden box under the gate lamp, for somebody short to stand on.',
      H: 'Shelves for twelve oil cans. Two have been taken, and one brought back.',
      K: 'Chalk on the post, in the town clerk\u2019s writing: \u201cSearched. Not here.\u201d',
      Z: 'Coll Braddock\u2019s slate: two hundred and seven rowed out, none rowed back.'
    },
    ribs: {
      J: 'The cooper counted the whales on his wall. All forty came in the night before.',
      I: 'Silas Oake\u2019s boat, with twelve pairs of dry boots in it.',
      F: 'Heaps of cut stone, dug out from under the harbour.',
      H: 'Empty beds, neatly made. The whalers saw the whales and took their children up the hill.',
      G: 'Clean lamp oil in the smallest pot, and a can about the size for a child.',
      D: 'A council notice, nailed to the bone: \u201cDigging will continue as normal.\u201d',
      N: 'Scratched inside it by the whalers: \u201cSo the boy knows we heard him.\u201d',
      E: 'Lamp wicks, hung to dry on the lowest rail.',
      C: 'Eleven tea cans on a plank. Nobody came back up for them.',
      B: 'A stair, cut straight down through the rock. This is where the sea went.',
      A: 'Footprints, set hard. They all turn back at the bell, except one set.',
      Z: 'Oake lives on the top step of his own stairs, and sends everyone back up.'
    },
    won: {
      marsh: 'He rowed people out that morning at two pence a head. He robs them now so they\u2019ll turn round and go home.',
      ribs: 'Eleven pay packets, never opened. The last one says T. Pellow.'
    }
  });
  X.line = (p, k) => LINES[p]?.[k] || '';
  const D4 = FT.DIR,
    cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d)),
    rn = () => GEAR.rng(),
    ra = L => L[Math.floor(rn() * L.length)],
    the = s => s.replace(/^The /, 'the '),
    clampT = (v, a, b) => Math.max(a, Math.min(b, v)),
    shut = v => v === 1 || v === 2; // rock and deep water: nobody walks there. Oil and shallows are ground
  for (const k in P0) {
    const P = P0[k];
    P.rows = P.rows.map((r, y) =>
      [...r].map((ch, c) => (ch === '#' && (y * 7 + c * 13) % 20 < P.wet * 20 && !(P.scene || []).some(q => q[0] === y && q[1] === c) ? '~' : ch)).join('')
    );
    /* a marsh: most of what is in the way is water */ P.at = {};
    P.h = P.rows.length;
    P.w = P.rows[0].length;
    P.rows.forEach((r, y) =>
      [...r].forEach((ch, c) => {
        if (/[A-Z1-3xy$*]/.test(ch)) P.at[ch] = [y, c];
      })
    );
  }
  // the way down stands on six squares of its own by the Sluice, and is gone into from the row below them
  for (const k in P0) {
    const P = P0[k];
    if (P.stair) {
      const [y, c] = P.stair;
      for (let i = 0; i < 6; i++) {
        const a = y + ((i / 3) | 0),
          b = c + (i % 3);
        P.rows[a] = P.rows[a].slice(0, b) + '#' + P.rows[a].slice(b + 1);
      }
      P.at.stair = [y + 2, c + 1];
    }
  }

  // ================= the sea =================
  // OPEN.S(p, k) the strength of a place (k: its letter, N the bell, a landing's number, $ * a chest).  OPEN.need(p, k) the tier to win before it is dry, 0 if it always is.  OPEN.dry(h, p, k).  OPEN.rise(h, was) what came up since: [{ p, k, n, S }], weakest first. OPEN.would(h, t): what a win at tier t would bring up
  X.all = p => ({ ...P0[p].spots, ...(P0[p].ring ? { N: P0[p].ring } : {}) });
  const needS = S => Math.max(0, S - 2);
  X.sea = h => (Number.isFinite(h?.sea) ? h.sea : seaOf(h));
  const seaOf = h => {
    const L = Object.keys(h?.done || {})
      .filter(k => ATL[k])
      .map(k => Math.max(ATL[k].tier, +h.done[k] || 0));
    return Math.min(17, Math.max(0, ...L, h?.st?.maps && h.maxTier > 1 ? h.maxTier : 0));
  };
  X.need = (p, k) => {
    const P = P0[p];
    return Math.max(P.sea, k === 'stair' ? P.stair[2] : X.all(p)[k] ? needS(X.all(p)[k][2]) : P.deep[P.at[k][0]][P.at[k][1]]);
  };
  X.S = (p, k) => X.all(p)[k]?.[2] ?? P0[p].zone[P0[p].at[k][0]][P0[p].at[k][1]];
  X.dry = (h, p, k) => X.sea(h) >= X.need(p, k);
  // every square belongs to the place it is nearest to by walking, and lies as deep as that place does; the first landing never drowns. Then the shortest way to each place is lifted with it, so that whatever is dry can always be walked to from the first landing
  for (const id in P0) {
    const P = P0[id],
      open = (y, c) => y >= 0 && c >= 0 && y < P.h && c < P.w && !/[~#xyN]/.test(P.rows[y][c]),
      four = (y, c) => D4.map(d => [y + d[0], c + d[1]]).filter(q => open(...q)),
      nil = () => Array.from({ length: P.h }, () => Array(P.w).fill(null)),
      zone = (P.zone = nil()),
      deep = (P.deep = nil());
    let q = [];
    const src = (y, c, S, n) => {
      if (open(y, c) && zone[y][c] == null) {
        zone[y][c] = S;
        deep[y][c] = n;
        q.push([y, c]);
      }
    };
    src(...P.at[1], Math.min(...Object.values(P.spots).map(s => s[2])), 0);
    for (const k in P.spots) src(...P.at[k], P.spots[k][2], needS(P.spots[k][2]));
    if (P.ring) for (const s of four(...P.at.N)) src(...s, P.ring[2], needS(P.ring[2]));
    if (P.stair) src(...P.at.stair, P.stair[2], P.stair[2]);
    while (q.length) {
      const n = [];
      for (const [y, c] of q)
        for (const [a, b] of four(y, c))
          if (zone[a][b] == null) {
            zone[a][b] = zone[y][c];
            deep[a][b] = deep[y][c];
            n.push([a, b]);
          }
      q = n;
    }
    const lift = [
      ...Object.keys(P.spots).map(k => [P.at[k], needS(P.spots[k][2])]),
      ...Object.keys(P.land).map(k => [P.at[k], deep[P.at[k][0]][P.at[k][1]]]),
      ...(P.ring
        ? four(...P.at.N)
            .slice(0, 1)
            .map(s => [s, needS(P.ring[2])])
        : []),
      ...(P.stair ? [[P.at.stair, P.stair[2]]] : [])
    ].sort((a, b) => a[1] - b[1]);
    for (const [to, need] of lift) {
      const D = new Map([[P.at[1] + '', 0]]),
        F = new Map(),
        L = [P.at[1]];
      while (L.length) {
        L.sort((a, b) => D.get(b + '') - D.get(a + ''));
        const s = L.pop();
        if (s + '' === to + '') break;
        for (const t of four(...s)) {
          const v = D.get(s + '') + (deep[t[0]][t[1]] > need ? 100 : 1);
          if (v < (D.get(t + '') ?? 1e9)) {
            D.set(t + '', v);
            F.set(t + '', s);
            L.push(t);
          }
        }
      }
      for (let s = to; s; s = F.get(s + '')) deep[s[0]][s[1]] = Math.min(deep[s[0]][s[1]], need);
    }
    // what can only be reached through deeper water is as deep as that
    {
      const W = new Map([[P.at[1] + '', 0]]);
      let L = [P.at[1]];
      while (L.length) {
        const n = [];
        for (const s of L)
          for (const t of four(...s)) {
            const v = Math.max(W.get(s + ''), deep[t[0]][t[1]]);
            if (v < (W.get(t + '') ?? 1e9)) {
              W.set(t + '', v);
              n.push(t);
            }
          }
        L = n;
      }
      for (let y = 0; y < P.h; y++) for (let c = 0; c < P.w; c++) if (deep[y][c] != null) deep[y][c] = W.get([y, c] + '') ?? 99;
    }
    for (const g of 'xy')
      if (P.at[g]) {
        const [y, c] = P.at[g],
          L = four(y, c);
        deep[y][c] = Math.max(...L.map(t => deep[t[0]][t[1]]));
        zone[y][c] = Math.max(...L.map(t => zone[t[0]][t[1]]));
      }
  }
  // what lies about on a shore, the same for everybody and for good: shallows along the water in the Marsh, whale oil in the Ribs, a hatch and two kegs near whoever holds a crossing. Never on a way one square wide, a landing or a place
  for (const id in P0) {
    const P = P0[id],
      open = (y, c) => /[.g]/.test(P.rows[y]?.[c] || '#'),
      any = (y, c) => !/[~#xyN]/.test(P.rows[y]?.[c] || '#'),
      dice = (y, c, n) => ((Math.imul(y * 73 + c * 151 + n * 977, 2654435761) >>> 0) % 1000) / 1000,
      wide = (y, c) => [-1, 0, 1].every(a => [-1, 0, 1].every(b => any(y + a, c + b))),
      far = (y, c) => Object.values(P.land).length && Object.keys(P.land).every(k => cheb(y, c, ...P.at[k]) > 2);
    P.soil = {};
    P.hatch = [];
    P.kegs = [];
    for (let y = 1; y < P.h - 1; y++)
      for (let c = 1; c < P.w - 1; c++) {
        if (!open(y, c) || !far(y, c)) continue;
        const wet = D4.filter(([a, b]) => P.rows[y + a][c + b] === '~').length;
        if (id === 'marsh' && wet && dice(y >> 1, c >> 1, 3) < 0.3) P.soil[y * P.w + c] = GROUND.shallow.g;
        if (id === 'ribs' && dice(y >> 1, c >> 1, 5) < 0.13) P.soil[y * P.w + c] = GROUND.oil.g;
      }
    for (const k in P.spots) {
      const [y0, c0] = P.at[k],
        L = [],
        W = new Map([[y0 * P.w + c0, 0]]);
      /* only what is a short walk from there and dry as soon as it is: across the water is out of reach */
      for (const [k, n] of W) if (n < 7) for (const [a, b] of D4) if (any(((k / P.w) | 0) + a, (k % P.w) + b) && P.deep[((k / P.w) | 0) + a][(k % P.w) + b] <= P.deep[y0][c0] && !W.has(k + a * P.w + b)) W.set(k + a * P.w + b, n + 1);
      for (let y = y0 - 4; y <= y0 + 4; y++) for (let c = c0 - 4; c <= c0 + 4; c++) if (W.has(y * P.w + c) && open(y, c) && far(y, c) && !P.soil[y * P.w + c]) L.push([dice(y, c, 7) + (wide(y, c) ? 0 : 1), y, c, cheb(y, c, y0, c0)]);
      L.sort((a, b) => a[0] - b[0]);
      const free = q => ![...P.hatch, ...P.kegs].some(t => cheb(t[0], t[1], q[1], q[2]) < 2),
        h = L.find(q => q[3] >= 3 && free(q));
      if (h) P.hatch.push([h[1], h[2]]);
      if (P.spots[k][1] === 1 && dice(y0, c0, 1) < 0.5) continue;
      for (const q of L.filter(q => q[0] < 1 && (q[3] === 2 || q[3] === 3)).slice(0, 9)) {
        if (!free(q) || P.kegs.filter(t => cheb(...t, y0, c0) < 4).length >= 2) continue;
        P.kegs.push([q[1], q[2]]);
      }
    }
  }
  // the ways that a win opens for good: under water in the Marsh, shut by bones in the Ribs
  const wallAt = (P, gate, y, c, sea) => {
    const ch = P.rows[y][c],
      g = /[xy]/.test(ch);
    return ch === '#' || ch === 'N' ? 1 : ch === '~' ? 2 : g && !gate[ch] ? (P.id === 'marsh' ? 2 : 1) : P.deep[y][c] > sea ? 2 : P.soil[y * P.w + c] || 0;
  };
  // everything that is dry for him now, and what a win has brought up: what is dry after it and was not before. A shore that opens counts as risen, with all that is dry on it
  X.up = h => X.list(h).flatMap(p => [...Object.keys(X.all(p)), ...(P0[p].stair ? ['stair'] : [])].filter(k => X.dry(h, p, k)).map(k => p + '.' + k));
  X.rung = id => {
    const [p, k] = id.split('.'),
      q = k === 'stair' ? ['The way down', 0, 0] : X.all(p)?.[k];
    return q ? { p, k, n: q[0], S: q[2] } : null;
  };
  X.rise = (h, was) =>
    X.up(h)
      .filter(id => !was.includes(id))
      .map(X.rung)
      .sort((a, b) => a.S - b.S);
  // what winning a chart of tier t would bring up
  X.would = (h, t) => (t <= X.sea(h) && X.opens(h) ? [] : X.rise({ ...h, sea: Math.max(X.sea(h), t), st: { ...h.st, maps: (h.st?.maps || 0) + 1 } }, X.up(h)));
  // what is still paid at strength S: all within two of the best tier won, a third within four, further down nothing but the walk
  X.pay = (h, S) => {
    const d = X.sea(h) - S;
    return d <= 2 ? 1 : d <= 4 ? 1 / 3 : 0;
  };

  // ================= the first win: one prize each, named beforehand =================
  // hand: a certain piece for the hired hand (GEAR.HBASE) with a certain line (GEAR.HLINE), a tier above the place. rig: one of three. ember. named: by class, or one for all
  const PRIZE = (X.PRIZE = {
    marsh: {
      A: ['hand', 0, 'hexp'],
      B: ['hand', 5, 'hboot'],
      C: ['ember', 'graft'],
      D: ['hand', 1, 'hpush'],
      E: ['rig'],
      F: ['hand', 2, 'hboot'],
      G: ['ember', 'zenith'],
      J: ['hand', 1, 'hburn'],
      I: ['hand', 3, 'hweak'],
      H: ['hand', 4, 'hbleed'],
      K: ['hand', 0, 'hchill'],
      Z: ['named', { pyre: 44, storm: 37, reaver: 7, stalker: 23, binder: 33 }]
    },
    ribs: {
      J: ['hand', 0, 'hbleed'],
      I: ['hand', 5, 'hshock'],
      F: ['hand', 4, 'hweak'],
      H: ['hand', 1, 'hbleed'],
      G: ['ember', 'graft'],
      D: ['hand', 3, 'hpush'],
      N: ['named', 59],
      E: ['hand', 2, 'hchill'],
      C: ['hand', 0, 'hburn'],
      B: ['rig'],
      A: ['hand', 4, 'hexp'],
      Z: ['named', 28]
    }
  });
  const HSAY = { hbleed: 'Bleed', hburn: 'Burn', hchill: '1 Chill', hshock: '1 Shock', hweak: 'Weakened', hexp: 'Exposed' },
    an = n => (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n;
  // { k, n in words, it the thing itself, or c an ember }. The same every time it is asked
  X.prize = (p, k, h) => {
    const q = PRIZE[p]?.[k];
    if (!q) return null;
    const [t, x, l] = q,
      S = X.S(p, k);
    if (t === 'rig') return { k: t, n: 'a rig you choose' };
    if (t === 'ember') return { k: t, c: x, n: an(GEAR.EMBER[x].n) };
    if (t === 'named') {
      const u = typeof x === 'number' ? x : (x[h?.cls] ?? x.reaver);
      return { k: t, u, n: GEAR.NAMED[u].n, t: S };
    }
    const b = GEAR.HBASE[x],
      it = { id: `first.${p}.${k}`, b: x, t: S + 1, r: 2, roll: 1, x: [], l: [l], h: 1 },
      w = b[1] === 'hweapon',
      dd = h?.cls === 'binder',
      who = dd ? 'the dead' : 'your hired hand';
    return {
      k: t,
      it,
      t: S + 1,
      n:
        an(b[0]) +
        (l === 'hboot'
          ? ` that lets ${who} walk a square further`
          : l === 'hpush'
            ? ` that lets ${who} shove a square further`
            : w
              ? ` whose hits leave ${/^[WE]/.test(HSAY[l]) ? 'them ' : ''}${HSAY[l]}`
              : `. What ${who} ${dd ? 'hit' : 'hits'} ${/^[WE]/.test(HSAY[l]) ? 'is' : 'takes'} ${HSAY[l]}`)
    };
  };

  // ================= what a character has done there =================
  const fresh = () => ({ v: 10, p: 'marsh', met: {}, lit: {}, gate: {}, ms: null, did: {}, trips: 0 }),
    Ob = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  X.state = h => {
    if (!h.open || h.open.v !== 10) h.open = fresh();
    return h.open;
  };
  X.mend = h => {
    h.sea = Number.isFinite(h.sea) ? clampT(Math.floor(h.sea), 0, 17) : seaOf(h);
    {
      const r = Ob(h.rose),
        L = (Array.isArray(r.L) ? r.L : []).filter(id => typeof id === 'string' && P0[id.split('.')[0]] && X.rung(id) && X.dry(h, ...id.split('.')));
      h.rose = L.length ? { was: clampT(Math.floor(+r.was) || 0, 0, 17), L } : null;
    }
    h.owe = Number.isFinite(h.owe) ? clampT(Math.floor(h.owe), 0, 9) : 0;
    if (h.open == null) return;
    const o = Ob(h.open);
    if (o.v !== 10) {
      h.open = null;
      return;
    }
    h.open = o;
    const has = (a, k) => Object.hasOwn(a, k);
    if (!has(P0, o.p)) o.p = 'marsh';
    delete o.t;
    o.trips = Number.isFinite(o.trips) ? Math.max(0, Math.floor(o.trips)) : 0;
    const met = Ob(o.met);
    o.met = {};
    for (const p in P0) for (const k of [...Object.keys(P0[p].spots), 'N']) if (met[p + '.' + k]) o.met[p + '.' + k] = 1;
    const lit = Ob(o.lit),
      gate = Ob(o.gate);
    o.lit = {};
    o.gate = {};
    for (const p in P0) {
      const L = Array.isArray(lit[p]) ? lit[p].filter(k => has(P0[p].land, k)).map(String) : [];
      if (L.length) o.lit[p] = [...new Set(L)];
      const g = Ob(gate[p]);
      if (g.x || g.y) o.gate[p] = { ...(g.x ? { x: 1 } : {}), ...(g.y ? { y: 1 } : {}) };
    }
    const did = Ob(o.did);
    o.did = {};
    for (const k in did) if (has(MS, k)) o.did[k] = 1;
    o.hunt = huntMend(h, o.hunt);
    const m = Ob(o.ms);
    o.ms =
      has(MS, m.id) && !o.did[m.id]
        ? {
            id: m.id,
            st: clampT(Math.floor(+m.st) || 0, 0, MS[m.id].steps.length - 1),
            got: Array.isArray(m.got) ? m.got.filter(k => typeof k === 'string').slice(0, 5) : [],
            ...(ATL[m.cid] ? { cid: m.cid } : {})
          }
        : null;
  };
  X.opens = (h, p = 'marsh') => (h?.st?.maps || 0) >= P0[p].from && X.sea(h) >= P0[p].sea;
  X.list = h => Object.keys(P0).filter(p => X.opens(h, p));
  X.place = h => P0[X.state(h).p];
  X.met = (h, p, k) => !!h?.open?.met?.[p + '.' + k];

  // ================= a trip =================
  X.map = (h, p = X.state(h).p) => {
    const P = P0[p],
      t = X.sea(h);
    return { id: 'open', open: p, n: P.n, place: P.n, ep: P.say, tier: t, s: t, bio: P.bio, bossN: null, boss: null, danger: {}, dn: 0, rules: {}, up: 0, odd: 1 };
  };
  X.go = (h, p) => {
    const o = X.state(h);
    if (p && P0[p] && X.opens(h, p)) o.p = p;
    if (!X.opens(h, o.p)) o.p = 'marsh';
    o.trips++;
    mission(h);
    return X.map(h);
  };
  X.is = R => !!R?.map?.open;
  const place = R => P0[R.map.open],
    key = (W, y, c) => y * W.w + c;
  X.build = (R, S) => {
    const h = R.h,
      M = R.map,
      P = P0[M.open],
      s = X.state(h),
      t = M.tier,
      sea = X.sea(h),
      gate = s.gate[P.id] || {},
      g = P.rows.map((r, y) => [...r].map((_, c) => wallAt(P, gate, y, c, sea))),
      lit = (s.lit[P.id] ||= ['1']);
    const w = {
      open: 1,
      h: P.h,
      w: P.w,
      cols: T10.cols,
      rows: T10.rows,
      mend: K.mend,
      hatch: P.hatch.filter(([y, c]) => !g[y][c]),
      kegs: P.kegs.filter(([y, c]) => !g[y][c]),
      g,
      packs: [],
      things: [],
      top: 0,
      left: 0,
      me: P.at[1].slice(),
      gate: -1,
      tier: t,
      weak: 0,
      d: {},
      L: SHORE.life(t),
      B: SHORE.blow(t),
      aim: { k: 'open' },
      o: {
        p: P.id,
        sea,
        to: M.to || null,
        fights: 0,
        seen: 0,
        land: '1',
        lamp: { 1: K.lamp },
        back: {},
        party: null,
        bell: { n: 0, back: 0 },
        bank: 0,
        xp: 0,
        tot: { salt: 0, xp: 0, items: [], cur: {}, charts: [], up: 0, opens: [], notes: [], lost: 0 },
        from: [h.lvl, h.xp / GEAR.need(h.lvl)],
        ro: 0
      }
    };
    w.top = clampT(w.me[0] - 5, 0, w.h - w.rows);
    w.left = clampT(w.me[1] - 4, 0, w.w - w.cols);
    if (!lit.includes('1')) lit.push('1');
    const dry = k => X.dry(h, P.id, k);
    s.lit[P.id] = lit.filter(k => dry(k));
    if (!s.lit[P.id].includes('1')) s.lit[P.id].push('1');
    for (const k in { ...P.spots, ...(P.ring ? { N: 1 } : {}) })
      if (!dry(k)) w.things.push({ k: 'sunk', y: P.at[k][0], c: P.at[k][1], id: k, n: X.all(P.id)[k][0], S: X.all(P.id)[k][2], need: X.need(P.id, k), scene: 1 });
    if (P.stair)
      w.things.push({ k: dry('stair') ? 'stair' : 'stair_shut', y: P.stair[0] + 1, c: P.stair[1] + 1, id: 'stair', n: 'The way down', need: P.stair[2], scene: 1 });
    for (const k in P.land)
      if (dry(k)) {
        const [y, c] = P.at[k];
        w.things.push({ k: 'land', y, c, id: k, n: P.land[k][0], art: P.land[k][1] });
      }
    for (const k of '$*') if (P.at[k] && dry(k)) w.things.push({ k: 'chest', y: P.at[k][0], c: P.at[k][1], id: k });
    for (const [y, c, k] of P.scene || []) if (!(k === 'ribbell' && !dry('N'))) w.things.push({ k, y, c, scene: 1 });
    const T = { h, w, map: M };
    for (const k in P.spots) {
      const p = { i: w.packs.length, key: k, n: P.spots[k][0], kind: P.spots[k][1], mem: [], waves: [], y: P.at[k][0], c: P.at[k][1], y0: 0, y1: 0 };
      w.packs.push(p);
      if (dry(k)) fill(T, p);
      else {
        p.S = P.spots[k][2];
        p.done = 1;
        p.sunk = 1;
      }
    }
    for (const k of ['party', 'bell'])
      w.packs.push({
        i: w.packs.length,
        key: k,
        n: k === 'party' ? 'The burial party' : 'The bell',
        kind: k === 'party' ? 4 : 5,
        mem: [],
        waves: [],
        y: 0,
        c: 0,
        y0: 0,
        y1: 0
      });
    w.packs.push({ i: w.packs.length, key: 'hunt', n: '', kind: 6, mem: [], waves: [], y: 0, c: 0, y0: 0, y1: 0 });
    // he was out already when you went home, or fell: he is still there
    if (huntDue(h)) huntOut(T, 1);
    return w;
  };
  // free squares round a spot, nearest first by the way there
  const round = (w, y, c, n, not = new Set()) => {
    const seen = new Set([key(w, y, c)]),
      out = not.has(key(w, y, c)) ? [] : [[y, c]];
    let q = [[y, c]];
    while (q.length && out.length < n) {
      const o = [];
      for (const [a, b] of q)
        for (const [d, e] of D4) {
          const p = a + d,
            r = b + e,
            k = key(w, p, r);
          if (p < 0 || r < 0 || p >= w.h || r >= w.w || seen.has(k) || shut(w.g[p][r]) || w.kegs?.some(q => q[0] === p && q[1] === r)) continue;
          seen.add(k);
          o.push([p, r]);
        }
      for (const s of o.sort(() => rn() - 0.5)) if (out.length < n && !not.has(key(w, ...s))) out.push(s);
      q = o;
    }
    return out;
  };
  // S: a keg may have been shoved, and nobody lies down on it
  const busy = (w, S) => new Set([...(S?.foes || []).filter(e => e.prop && e.hp > 0).map(e => key(w, e.y, e.c)), ...(w.hatch || []).map(q => key(w, ...q)), ...w.things.filter(t => !t.scene).map(t => key(w, t.y, t.c)), ...w.packs.flatMap(p => p.mem).map(m => key(w, m.y, m.c))]);
  const seat = (R, p, ks, S) => {
    const w = R.w,
      t = S ?? P0[w.o.p].spots[p.key][2],
      at = round(w, p.y, p.c, ks.length, busy(w, R.S));
    p.S = Math.min(20, t);
    p.wade = X.wades(R.h, w.o.p, p) ? 1 : 0;
    p.L = SHORE.life(p.S);
    p.B = SHORE.blow(p.S);
    p.weak = GEAR.might(R.h) - p.S >= K.weak || (p.kind === 1 && GEAR.might(R.h) >= p.S) ? 1 : 0;
    p.waves = [];
    if (p.kind !== 2) p.name = p.order = null;
    p.mem = at.map((s, i) => ({ r: 0, ...ks[i], y: s[0], c: s[1] }));
    if (p.mem[0]) p.mem[0].lead = 1;
    p.done = 0;
  };
  // so far beneath you that they wade off when they see who it is. Somebody with a name stands his ground until he has been beaten once, and whoever the bell brings comes
  X.wades = (h, id, p) => p.kind < 5 && !(p.kind === 3 && !X.met(h, id, p.key)) && p.S <= MIGHT.s(h) - K.wade;
  // a place fills up. A crowd: many, slight, two kinds. Guards: a few at full strength round a fine one. The one with a name: four tiers above the rest
  const fill = (R, p) => {
    const h = R.h,
      o = R.w.o,
      t = P0[o.p].spots[p.key][2],
      rnd = rn;
    let ks;
    if (p.kind === 1) {
      const small = [
          'husk',
          'hound',
          'skitter',
          'husk',
          ...(t > 1 ? ['bloater', 'wisp'] : []),
          ...(t > 2 ? ['archer', 'netter'] : []),
          ...(t > 3 ? ['chorister', 'chorister'] : [])
        ],
        a = ra(['husk', 'husk', 'hound', 'skitter', ...(t > 3 ? ['chorister'] : [])]),
        b = ra(small.filter(k => k !== a)),
        n = K.crowd.n(t);
      ks = Array.from({ length: n }, (_, i) => {
        const k = i % 3 === 2 ? b : a;
        return { k, x: K.crowd.x * clampT(11 / FOES[k].hp, 0.8, 1.6), bx: K.crowd.bx };
      });
    } else if (p.kind === 2) {
      const q = SHORE.company(rnd, t);
      ks = [q.C, ...q.S, ...q.B, ...q.F.slice(0, 5), ...q.L]; /* you may come from any side: the captain in the middle, bows next to him, the rest round them */
      for (const m of [...ks, ...q.waves.flatMap(v => v.ks)]) m.bx = (m.bx || 1) * K.guard;
      ks[0].r = 1;
      ks[0].tr = ra(Object.keys(TRAITS));
      ks[0].x = 0.9;
      ks[0].purse = Math.ceil(GEAR.salt(t) * K.purse * X.pay(h, t));
      Object.assign(p, { name: q.n, d: q.d, order: q.order, later: q.waves });
    } else {
      const B = P0[o.p].boss;
      ks = [{ k: B.id, x: 1.1 }, ...SHORE.band(rnd, t, 2.2 * K.band.w, {}).map(k => ({ k, x: K.band.x + 0.1, bx: K.band.bx }))];
    }
    seat(R, p, ks);
    p.waves = p.kind === 2 ? p.later || [] : [];
    delete p.later;
    load(R, p);
  };
  // what the first of them carries: it can be seen on him before the fight
  const chart = (h, w, t) => {
    const bio = P0[w.o.p].bio,
      L = ATLAS.filter(n => n.bio === bio && !n.g && n.tier <= t + 1 && isOpen(h, n.id)),
      c = EG.dropChart(h, { id: L.length ? ra(L).id : 'm0', tier: t, sum: {} }, Math.min(16, t + (rn() < 0.4 ? 1 : 0)), { same: L.length ? 1 : 0 });
    return { k: 'chart', c, n: `A tier ${c.t} chart` };
  };
  const load = (R, p) => {
    const h = R.h,
      t = p.S,
      m = p.mem,
      k = p.kind,
      y = X.pay(h, t);
    if (!m.length) return;
    const L = [];
    if (rn() < K.gear[k] * y) L.push({ k: 'item', it: GEAR.found(h.cls, Math.min(18, t + (k === 3 ? 1 : 0)), { h: 1 }) });
    if (rn() < K.ember[k] * y) L.push({ k: 'ember', c: ra(['flux', 'flux', 'graft', 'zenith', 'hollow']), n: 1 });
    if (rn() < K.chart[k] * y) L.push(chart(h, R.w, Math.min(16, t, Math.max(1, X.sea(h) + 1))));
    L.forEach((c, i) => {
      if (m[i]) m[i].carry = c;
    });
    p.bears = L[0]?.k || null;
  };

  // ================= after everything you do =================
  const note = (R, s, o = {}) => R.S.ev.push({ t: 'note', s, ...o });
  X.after = R => {
    const S = R.S,
      w = R.w,
      o = w.o;
    if (S.over || !S.quiet) return;
    let some = 0;
    for (const p of w.packs)
      if (S.ps[p.i] === 2 && !p.done) {
        p.done = 1;
        if (!p.gone) some++;
        over(R, p);
      }
    if (some) {
      o.fights += some;
      partyGo(R);
    }
    if (some || !w.packs.some(p => p.kind !== 3 && !p.wade && p.mem.length && S.ps[p.i] < 2)) {
      again(R);
      FT.bring(S);
    }
    const [y, c] = [S.me.y, S.me.c],
      t = w.things.find(t => t.y === y && t.c === c && !t.scene && !t.used);
    if (t?.k === 'land') landed(R, t);
    if (t?.k === 'chest') chest(R, t);
  };
  // one place beaten: what it pays, the first time and every time
  const over = (R, p) => {
    const S = R.S,
      w = R.w,
      o = w.o,
      t = p.S,
      h = R.h,
      k = p.key === 'bell' ? 'N' : p.key,
      y = X.pay(h, t);
    let sh = K.salt[p.kind],
      xp = K.xp[p.kind],
      pk = k;
    if (p.kind === 4) {
      /* whoever slept where the party stood has joined it: with the party beaten, that place is cleared */ pk = road(o)[o.party?.i ?? -1];
      if (w.packs.some(q => q.key === pk && q.mem.length && S.ps[q.i] < 2)) pk = null;
      const n = o.party?.n || 6;
      sh = 0.05 * n;
      xp = 0.05 * n;
      o.party = { n: 0, back: o.fights + K.back + 2 };
      w.things = w.things.filter(t => t.k !== 'coffin');
      S.ev.push({ t: 'things' });
      if (n > 8 && y === 1) give(R, { k: 'item', it: GEAR.found(h.cls, Math.min(17, t + 1), { h: 1 }) });
      if (y === 1) give(R, { k: 'ember', c: ra(['graft', 'zenith', 'hollow']), n: 1 });
      note(R, `The coffin was full of salt. ${n} of them were carrying it`);
    }
    const hunted = p.kind === 6 ? 0 : p.gone ? 0 : X.worth(h, o.p, p);
    if (p.kind === 6) {
      sh = K.hunt.salt;
      xp = K.hunt.xp;
    }
    if (p.kind === 5) {
      sh = 0.1;
      xp = 0.15;
      o.bell.n++;
      o.bell.up = 0;
      note(R, o.bell.n < 3 ? 'The bell holds more now. Take it, or ring again' : 'The bell is full. Take what it holds');
      if (step(h)?.rings && o.bell.n >= step(h).rings) next(R);
    }
    const salt = Math.round(GEAR.salt(t) * sh * (p.pay || 1) * y);
    if (p.gone) sh = 0;
    else {
      if (salt) give(R, { k: 'salt', n: salt });
      o.xp += GEAR.xpOf(t, 0, h.lvl) * xp;
    }
    p.gone = 0;
    o.back[p.key] = o.fights + 1 + K.back;
    p.mem = [];
    p.waves = [];
    p.bears = null;
    p.pay = 1;
    const s = X.state(h),
      id = o.p + '.' + k;
    if ((P0[o.p].spots[k] || k === 'N') && !s.met[id]) {
      s.met[id] = 1;
      const z = X.prize(o.p, k, h);
      if (z.k === 'hand') give(R, { k: 'item', it: { ...JSON.parse(JSON.stringify(z.it)), id: nextId() }, first: 1 });
      if (z.k === 'named') give(R, { k: 'item', it: GEAR.fit(h, GEAR.named(z.u, t)), first: 1 });
      if (z.k === 'ember') give(R, { k: 'ember', c: z.c, n: 1, first: 1 });
      if (z.k === 'rig') give(R, { k: 'rig', n: 1, first: 1 });
      if (p.kind === 3) {
        (s.gate[o.p] ||= {}).y = 1;
        way(R, 'y');
      }
      S.ev.push({ t: 'first', p: o.p, k, n: X.all(o.p)[k][0], prize: z.n, line: p.kind === 3 ? LINES.won[o.p] : X.line(o.p, k) });
    }
    if (o.to === k) o.to = null;
    if (p.kind === 6) huntWon(R, p);
    else if (hunted) huntOn(R, hunted);
    const m = s.ms,
      q = step(h);
    if (m && q && MS[m.id].p === o.p) {
      if (q.downs && q.downs.includes(pk) && !m.got.includes(pk)) {
        m.got.push(pk);
        if (q.downs.every(x => m.got.includes(x))) next(R);
      } else if (q.down && q.down === pk) next(R);
    }
  };
  const o_ = R => R.w.o.sea,
    way = (R, k) => {
      const w = R.w,
        P = P0[w.o.p],
        [y, c] = P.at[k];
      if (!w.g[y][c]) return;
      if (P.deep[y][c] > o_(R)) return note(R, `${P.gate[k].replace(/^./, x => x.toUpperCase())} is open, and still under water`);
      w.g[y][c] = 0;
      R.S.ev.push({ t: 'things' });
      note(R, `${P.gate[k].replace(/^./, x => x.toUpperCase())} is open for good`);
    };
  const give = (R, g, chest) => {
    R.S.got.push(g);
    R.S.ev.push({ t: 'loot', what: g, y: R.S.me.y, c: R.S.me.c, chest });
  };
  const chest = (R, t) => {
    const o = R.w.o,
      h = R.h;
    t.used = 1;
    o.back['c' + t.id] = o.fights + K.back + 1;
    const T = X.S(o.p, t.id),
      y = X.pay(h, T),
      n = Math.round(GEAR.salt(T) * 0.12 * y);
    if (n) give(R, { k: 'salt', n }, 1);
    if (rn() < 0.25 * y) give(R, { k: 'item', it: GEAR.found(h.cls, T, { h: 1 }) });
    else if (rn() < 0.3 * y) give(R, { k: 'ember', c: ra(['flux', 'graft']), n: 1 });
    R.S.ev.push({ t: 'things' });
    if (step(h)?.chest === t.id) next(R);
  };
  // places fill up again once you are well away
  const again = R => {
    const w = R.w,
      o = w.o,
      me = R.S.me,
      none = !w.packs.some(p => p.kind !== 3 && !p.wade && p.mem.length && R.S.ps[p.i] < 2);
    /* with everybody down nobody waits for more fights */ for (const p of w.packs)
      if (
        p.kind < 4 &&
        p.done &&
        !p.sunk &&
        (!(o.back[p.key] > o.fights) || (none && !X.wades(R.h, o.p, p))) &&
        cheb(p.y, p.c, me.y, me.c) >= K.far &&
        !(o.party?.n && road(o)[o.party.i] === p.key) &&
        !(huntUp(R) && huntUp(R).at === p.key)
      ) {
        fill(R, p);
        R.S.ps[p.i] = 0;
        /* and somebody has rolled up new powder */
        for (const [y, c] of w.kegs || []) if (cheb(y, c, p.y, p.c) <= 4 && cheb(y, c, me.y, me.c) >= K.far && !R.S.foes.some(e => e.prop && e.hp > 0 && cheb(e.y, e.c, y, c) < 2)) R.S.foes.push(FT.foe(R.S, 'keg', y, c));
      }
    for (const t of w.things) if (t.k === 'chest' && t.used && !(o.back['c' + t.id] > o.fights) && cheb(t.y, t.c, me.y, me.c) >= K.far) t.used = 0;
  };

  // ================= landings: mended, and what you carry is safe =================
  X.lamp = (R, k) => !(R.w.o.lamp[k] > R.w.o.fights);
  const landed = (R, t) => {
    const S = R.S,
      w = R.w,
      o = w.o,
      h = R.h,
      lit = X.state(h).lit[o.p],
      first = !lit.includes(t.id),
      hurt = S.me.hp < S.me.max || S.fl < R.K.flasks,
      was = o.land;
    o.land = t.id;
    if (first) lit.push(t.id);
    const kept = X.bank(R);
    if (hurt && (first || X.lamp(R, t.id))) {
      o.lamp[t.id] = o.fights + K.lamp;
      const n = S.me.max - S.me.hp;
      S.me.hp = S.me.max;
      S.fl = R.K.flasks;
      for (const p of S.pals) if (p.hp > 0) p.hp = p.max;
      if (R.K.hand?.k && !S.pals.some(p => p.id === 'p0' && p.hp > 0)) {
        S.pals = S.pals.filter(p => p.id !== 'p0');
        FT.hands(S, 1);
        FT.follow(S);
        S.ev.push({ t: 'spawn', id: 'p0' });
      }
      S.ev.push({ t: 'heal', id: 'me', n }, { t: 'things' });
      note(R, 'The lantern mends you and fills your flasks', { n: t.n });
    } else if (kept) note(R, `${kept} ${kept === 1 ? 'thing is' : 'things are'} safe now`, { n: t.n });
    else if (first || was !== t.id)
      note(
        R,
        first
          ? 'You can travel here from the plan now'
          : X.lamp(R, t.id)
            ? 'You need no mending'
            : `Its lantern is lit again after ${o.lamp[t.id] - o.fights} more fight${o.lamp[t.id] - o.fights === 1 ? '' : 's'}`,
        { n: t.n }
      );
  };
  // what was picked up goes to the character himself. Gives how many things that was
  X.bank = R => {
    const S = R.S,
      o = R.w.o,
      h = R.h,
      T = o.tot,
      L = S.got.slice(o.bank);
    o.bank = S.got.length;
    let n = 0;
    for (const g of L) {
      if (g.k === 'salt') {
        h.dust += g.n;
        T.salt += g.n;
        continue;
      }
      n += g.n > 0 && g.k === 'ember' ? g.n : 1;
      if (g.k === 'item') {
        const it = JSON.parse(JSON.stringify(g.it));
        it.nw = 1;
        h.bag.push(it);
        T.items.push(it.id);
      }
      if (g.k === 'ember') {
        h.cur[g.c] = (h.cur[g.c] || 0) + g.n;
        T.cur[g.c] = (T.cur[g.c] || 0) + g.n;
      }
      if (g.k === 'rig' && g.r) {
        h.rigbag[g.r] = (h.rigbag[g.r] || 0) + 1;
        (T.rigs ??= []).push(g.r);
      } else if (g.k === 'rig') {
        if (h.pick) h.owe = (h.owe || 0) + 1;
        else {
          const L = GEAR.rigChoice(h);
          if (L.length) h.pick = L;
        }
      }
      if (g.k === 'chart') {
        if (h.charts.length < EG.CAPC) {
          h.charts.push(g.c);
          T.charts.push(g.c);
        } else {
          const v = EG.saltOf({ k: 'chart', c: g.c }, h);
          h.dust += v;
          T.salt += v;
        }
      }
    }
    while (h.bag.length > BAG) {
      const Q = h.bag.filter(x => x.r < 3 && !x.lock && !inBuild(h, x).length && !T.items.includes(x.id));
      if (!Q.length) break;
      const x = Q.reduce((a, b) => (b.t < a.t ? b : a));
      h.bag.splice(h.bag.indexOf(x), 1);
      h.dust += GEAR.sell(x);
    }
    learn(R);
    return n;
  };
  const learn = R => {
    const o = R.w.o,
      h = R.h,
      x = Math.round(o.xp);
    if (!x) return;
    o.xp = 0;
    o.tot.xp += x;
    const up = gainXp(h, x);
    if (h.opened) {
      o.tot.opens.push(...h.opened);
      delete h.opened;
    }
    if (up) {
      o.tot.up += up;
      if (R.S.quiet && !R.S.over) {
        R.kit();
        FT.refit(R.S, R.K);
        note(R, `You are level ${h.lvl} now`);
      }
    }
  };
  // to a landing you have reached, from anywhere, with nobody awake
  X.canJump = (R, k) => R.S.quiet && !R.S.over && X.state(R.h).lit[R.w.o.p].includes(k);
  X.jump = (R, k) =>
    X.canJump(R, k) &&
    R.act(S => {
      [S.me.y, S.me.c] = P0[R.w.o.p].at[k];
      for (const p of S.pals) p.y = -9;
      S.ev.push({ t: 'move', id: 'me', y: S.me.y, c: S.me.c, how: 'blink' });
      FT.scroll(S);
    }, 0);
  X.home = R => {
    if (!R.S.quiet || R.S.over) return false;
    R.S.over = 'home';
    R.S.ev.push({ t: 'over', how: 'home' });
    return true;
  };

  // ================= calling, the bell, the burial party =================
  const awakeN = S => FT.awake(S).length + S.waves.reduce((a, w) => a + w.ks.length, 0);
  // the nearest pack that hears you: { p, n, d } or null. In a fight they come at the end of the turn, and pay half as much again if three still stand
  X.canCall = R => {
    const S = R.S,
      w = R.w;
    if (S.over || !X.is(R) || S.waves.length) return null;
    const D = X.dist(w, [S.me.y, S.me.c], K.call),
      up = awakeN(S);
    let b = null;
    for (const p of w.packs) {
      if (
        p.kind === 3 ||
        p.kind === 6 ||
        S.ps[p.i] === 2 ||
        !p.mem.length ||
        p.wade ||
        p.S > Math.max(MIGHT.s(R.h) + 1.5, S.quiet ? 0 : FT.awake(S).reduce((a, e) => Math.max(a, w.packs[e.pk]?.S || 0), 0))
      )
        continue;
      const d = Math.min(...p.mem.map(m => D.get(key(w, m.y, m.c)) ?? 99));
      if (d <= K.call && (S.quiet || up + p.mem.length <= 15) && (!b || d < b.d)) b = { p, n: p.mem.length, d, pay: !S.quiet && FT.awake(S).length >= 3 ? 1 : 0 };
    }
    return b;
  };
  X.call = R => {
    const q = X.canCall(R);
    if (!q) return false;
    return R.act(S => {
      const p = q.p;
      S.ev.push({ t: 'called', n: q.n, at: p.n });
      if (S.quiet) return gather(R, p, 1);
      if (q.pay) p.pay = K.more;
      const dy = p.y - S.me.y,
        dc = p.c - S.me.c;
      S.foes = S.foes.filter(e => e.pk !== p.i);
      S.ps[p.i] = 2;
      S.waves.push({
        t: S.turn + 1,
        L: null,
        pk: p.i,
        from: Math.abs(dy) >= Math.abs(dc) ? (dy < 0 ? 'n' : 's') : dc < 0 ? 'w' : 'e',
        ks: p.mem.map(({ y, c, cap, ...m }) => ({ ...m, L: p.L })) /* whoever is called into a fight comes without his order */
      });
      S.n0 += p.mem.length;
      FT.waveSpots(S);
    }, 0);
  };
  // they come to you: they stand at the edge of the window on their own side (all: on every side), awake
  const gather = (R, p, near) => {
    const S = R.S,
      w = R.w,
      D = X.dist(w, [S.me.y, S.me.c], 9),
      at = [];
    for (let y = S.top; y < S.top + S.w.rows; y++)
      for (let c = S.col; c < S.col + FT.cols(S); c++) {
        const d = D.get(key(w, y, c));
        if (d >= 3 && !FT.at(S, y, c)) at.push([y, c, near ? cheb(y, c, p.y, p.c) + (d < 4 ? 2 : 0) : (d > 4 ? 0 : 3) + rn() * 3]);
      }
    at.sort((a, b) => a[2] - b[2]);
    if (!at.length) return false;
    S.foes = S.foes.filter(e => e.pk !== p.i);
    S.ps[p.i] = 0;
    p.mem = p.mem.slice(0, at.length);
    p.mem.forEach((m, i) => {
      m.y = at[i][0];
      m.c = at[i][1];
    });
    FT.bring(S);
    FT.wake(S, p.i, 'called');
  };
  X.bell = R => {
    const P = place(R),
      w = R.w,
      S = R.S;
    if (!P.bell || !S.quiet || S.over || !X.dry(R.h, P.id, 'N')) return null;
    const [y, c] = P.at.N,
      b = w.o.bell,
      near = cheb(y, c, S.me.y, S.me.c) <= 1;
    return { y, c, near, n: b.n, wait: b.n ? 0 : Math.max(0, b.back - w.o.fights), ring: b.n < 3 && !(b.back > w.o.fights && !b.n), take: b.n > 0, come: 5 + b.n };
  };
  X.ring = R => {
    const q = X.bell(R);
    if (!q?.near || !q.ring) return false;
    return R.act(S => {
      const p = R.w.packs.find(p => p.key === 'bell'),
        t = place(R).ring[2];
      [p.y, p.c] = [q.y, q.c];
      seat(
        R,
        p,
        SHORE.band(rn, t, (3 + q.n * 0.8) * K.band.w, { not: ['cart', 'buoy'] }).map((k, i) => ({ k, x: K.band.x, bx: K.band.bx, ...(i || !q.n ? {} : { r: 1, tr: ra(Object.keys(TRAITS)) }) })),
        t + q.n
      );
      p.done = 0;
      R.w.o.bell.up = 1;
      if (q.n) p.waves = [{ t: 2, ks: SHORE.band(rn, t, 2 + q.n, { small: 1 }), x: K.band.x, bx: K.band.bx, from: ra(['n', 's', 'w', 'e']) }];
      S.ev.push({ t: 'ring' });
      return gather(R, p, 0);
    }, 0);
  };
  X.takeBell = R => {
    const q = X.bell(R);
    if (!q?.near || !q.take) return false;
    return R.act(() => {
      const t = place(R).ring[2],
        y = X.pay(R.h, t);
      give(R, { k: 'salt', n: Math.max(1, Math.round(GEAR.salt(t) * [0.2, 0.5, 1.1][q.n - 1] * y)) });
      if (y === 1) {
        if (q.n > 1) give(R, { k: 'item', it: GEAR.found(R.h.cls, Math.min(17, t + q.n - 1), { h: 1 }) });
        if (q.n > 2) {
          give(R, chart(R.h, R.w, Math.min(16, t, X.sea(R.h) + 1)));
          give(R, { k: 'ember', c: ra(['graft', 'hollow', 'zenith']), n: 1 });
        }
      }
      R.w.o.bell = { n: 0, back: R.w.o.fights + K.back + 3 };
    }, 0);
  };
  // it goes one place further after each of your fights, never while you could see it, and gathers whoever sleeps where it comes
  const road = (o, r = o.party?.r || 0) => (P0[o.p].party?.[r % P0[o.p].party.length] || []).filter(k => o.sea >= X.need(o.p, k) && o.sea - P0[o.p].spots[k][2] <= 4);
  X.road = R => road(R.w.o);
  const partyGo = R => {
    const w = R.w,
      o = w.o,
      S = R.S,
      P = place(R);
    if (!P.party) return;
    const p = w.packs.find(p => p.key === 'party'),
      far = k => cheb(...P.at[k], S.me.y, S.me.c) > 6,
      off = q => {
        S.foes = S.foes.filter(e => e.pk !== q.i);
        S.ps[q.i] = 2;
        q.done = 1;
        q.mem = [];
      };
    const at = (k, n) => {
      const s = w.packs.find(q => q.key === k);
      let more = 0;
      if (S.ps[s.i] < 2 && s.mem.length) {
        more = 2;
        off(s);
        o.back[k] = o.fights + K.back;
      }
      o.party.n = Math.min(12, n + more);
      [p.y, p.c] = P.at[k];
      w.things = w.things.filter(t => t.k !== 'coffin');
      w.things.push({ k: 'coffin', y: p.y, c: p.c, scene: 1 });
      const t = P.spots[k][2],
        N = o.party.n,
        big = t > 3 ? 'bearer' : 'crab';
      seat(R, p, [{ k: big, x: 0.8 }, ...Array.from({ length: Math.min(7, N - 1) }, () => ({ k: 'husk', x: 0.55, bx: 0.5 }))], t);
      if (N > 8) p.waves = [{ t: 2, ks: Array(N - 8).fill('husk'), x: 0.6, bx: 0.6 }];
      S.ps[p.i] = 0;
      S.ev.push({ t: 'things' });
      return more;
    };
    if (!o.party?.n) {
      if (o.fights < Math.max(2, o.party?.back || 0)) return;
      const r = Math.floor(rn() * P.party.length),
        k = road(o, r)[0];
      if (road(o, r).length < 2 || !far(k)) return;
      o.party = { r, i: 0, n: 5 };
      at(k, 4);
      return note(R, `A burial party has set out from ${the(P.spots[k][0])}. The more who join, the more the coffin holds`);
    }
    if (S.ps[p.i] === 2) return;
    const L = road(o).filter(k => huntUp(R)?.at !== k || k === road(o)[o.party.i]),
      a = road(o)[o.party.i],
      b = L[L.indexOf(a) + 1];
    if (!far(a) || (b && !far(b))) return;
    off(p);
    if (!b) {
      o.party = { n: 0, back: o.fights + K.back };
      w.things = w.things.filter(t => t.k !== 'coffin');
      S.ev.push({ t: 'things' });
      return note(R, 'The burial party has sunk its coffin');
    }
    o.party.i = road(o).indexOf(b);
    at(b, o.party.n);
    note(R, `The burial party is at ${the(P.spots[b][0])} now, ${o.party.n} of them`);
  };

  // ================= the hunt: whom you go after, and what he has =================
  // A chart gives what it gives. Here you see three people and what each of them has, and choose. Every place worth your while that you beat counts towards him, on any trip and for good. When it is enough he comes out somewhere on this shore, with the thing on him, and whoever slept there is gone. If you fall he is still there next time. Beat him and it is yours at once.
  // h.open.hunt: { w: how many you have won, n: what has been beaten so far, on: which of the three, L: [{ who, k: item | rig | ember, it | r | c n, S, big }] }. Every K.hunt.big-th time all three have something with a name.
  const HWHO = ['r_widow', 'r_twins', 'r_magistrate', 'r_boy'];
  // the places of the body, worst dressed first
  const thin = h =>
    Object.keys(GEAR.SLOT)
      .map(s => [Math.max(-9, ...[h.gear?.[s], ...h.bag.filter(it => !it.h && GEAR.kind(it) === GEAR.KIND(s))].filter(Boolean).map(it => it.t + it.r * 1.5 - 3)), GEAR.KIND(s)])
      .sort((a, b) => a[0] - b[0])
      .map(q => q[1])
      .filter((k, i, L) => L.indexOf(k) === i);
  const huntT = h => clampT(X.sea(h) + 1, 2, 17),
    huntS = h => clampT(Math.round(MIGHT.s(h)), Math.max(1, X.sea(h) - 2), X.sea(h) + 1);
  const deal = (h, w) => {
    const t = huntT(h),
      S = huntS(h),
      big = w % K.hunt.big === K.hunt.big - 1,
      who = HWHO.slice().sort(() => rn() - 0.5),
      had = [], // no two of them with the same line
      gear = kind => {
        const M = GEAR.mine(h),
          it = GEAR.found(h.cls, t, { ...M, not: [...M.not, ...had], kind });
        had.push(...it.l);
        it.roll = 1.04 + rn() * 0.08;
        return { k: 'item', it };
      };
    let L = [];
    if (big) {
      const own = GEAR.owned(h),
        here = new Set(Object.entries(PRIZE).flatMap(([p, q]) => Object.entries(q).map(([k, z]) => (z[0] === 'named' && !X.met(h, p, k) ? X.prize(p, k, h).u : null)))),
        all = Object.values(GEAR.NAMED).filter(n => GEAR.forWhom(n, h.cls) && n.t <= t + 1),
        A = all.filter(n => !own.has('u' + n.i) && !here.has(n.i)).sort(() => rn() - 0.5),
        // when he owns nearly all of them a second one is still good for blending
        B = all.filter(n => !A.includes(n)).sort(() => rn() - 0.5);
      L = [...A, ...B].slice(0, 3).map(n => ({ k: 'item', it: GEAR.fit(h, GEAR.named(n.i, t)) }));
    }
    if (L.length < 3) {
      const T = thin(h),
        rig = GEAR.rigPlaces(h.lvl) ? GEAR.rigChoice(h) : [];
      L = [
        gear(T[0]),
        rig.length ? { k: 'rig', r: rig.sort((a, b) => (h.rigbag[a] || 0) - (h.rigbag[b] || 0))[0] } : gear(T[2]),
        w % 2 ? { k: 'ember', c: ra(t < 5 ? ['graft', 'zenith'] : ['graft', 'zenith', 'hollow']), n: 3 } : gear(T[1])
      ];
      return { w, n: 0, on: 0, L: L.map((q, i) => ({ who: who[i], S, ...q })) };
    }
    return { w, n: 0, on: 0, big: 1, L: L.map((q, i) => ({ who: who[i], S, ...q })) };
  };
  const huntMend = (h, v) => {
    v = Ob(v);
    const L = (Array.isArray(v.L) ? v.L : []).map(Ob).map(q => {
      if (!HWHO.includes(q.who) || !Number.isFinite(q.S)) return null;
      const o = { who: q.who, S: clampT(Math.round(q.S), 1, 18), k: q.k };
      if (q.k === 'item') return (o.it = GEAR.mendItem(q.it)) && !o.it.h ? o : null;
      if (q.k === 'rig') return typeof q.r === 'string' && Object.hasOwn(RIGS, q.r) ? { ...o, r: q.r } : null;
      if (q.k === 'ember') return typeof q.c === 'string' && Object.hasOwn(GEAR.EMBER, q.c) ? { ...o, c: q.c, n: clampT(Math.floor(+q.n) || 1, 1, 3) } : null;
      return null;
    });
    const w = Number.isFinite(v.w) ? clampT(Math.floor(v.w), 0, 99999) : 0;
    if (L.length !== 3 || L.some(q => !q)) return w ? { w } : null;
    return { w, n: Number.isFinite(v.n) ? clampT(Math.floor(v.n), 0, K.hunt.bigNeed) : 0, on: [0, 1, 2].includes(v.on) ? v.on : 0, ...(v.big ? { big: 1 } : {}), L };
  };
  const need = H => (H.big ? K.hunt.bigNeed : K.hunt.need),
    huntDue = h => !!h.open?.hunt?.L && h.open.hunt.n >= need(h.open.hunt),
    huntUp = R => R.w.packs.find(p => p.kind === 6 && p.mem.length && !p.done && !(R.S && R.S.ps[p.i] === 2));
  X.huntUp = huntUp;
  // the hunt as it stands: { w, n, need, on, big, out, it (whom you go after), L, till }. What they have grows with the sea until he is out, so that it is never beneath you
  X.hunt = h => {
    if (!X.opens(h)) return null;
    const s = X.state(h);
    if (!s.hunt?.L) s.hunt = deal(h, s.hunt?.w || 0);
    const H = s.hunt,
      out = huntDue(h);
    if (!out) {
      const t = huntT(h),
        S = huntS(h);
      for (const q of H.L) {
        q.S = S;
        if (q.it) q.it.t = Math.max(q.it.t, t);
      }
    }
    return { w: H.w, n: Math.min(H.n, need(H)), need: need(H), on: H.on, big: !!H.big, out, it: H.L[H.on], L: H.L, till: K.hunt.big - 1 - (H.w % K.hunt.big) };
  };
  X.huntPick = (h, i) => {
    const H = X.hunt(h);
    if (!H || H.out || !H.L[i]) return false;
    h.open.hunt.on = i;
    return true;
  };
  X.huntThing = q => {
    if (q.k === 'rig') return `the rig ${RIGS[q.r].n}`;
    if (q.k === 'ember') return `${['', 'one', 'two', 'three'][q.n]} ${GEAR.EMBER[q.c].n}s`;
    const n = GEAR.itemName(q.it);
    return q.it.r > 2 || /s$/.test(n) ? n : an(n);
  };
  // who it is, said of: she has, she comes, she is
  X.huntHas = (q, w = 'has') => {
    const i = { has: 0, comes: 1, is: 2 }[w];
    return q.who === 'r_twins' ? 'They ' + ['have', 'come', 'are'][i] : (q.who === 'r_widow' ? 'She ' : 'He ') + w;
  };
  // in one or two sentences: what he has, and how far it is
  X.huntSay = h => {
    const H = X.hunt(h),
      q = H.it,
      left = H.need - H.n;
    return `${X.huntHas(q)} ${X.huntThing(q)}. ${H.out ? `${X.huntHas(q, 'is')} out on the shore now` : `${X.huntHas(q, 'comes')} out after ${left}${H.n ? ' more' : ''} place${left > 1 ? 's' : ''}`}.`;
  };
  X.huntName = h => X.huntThing(X.hunt(h).it);
  // what a place counts for: guards and the burial party two, the one with a name three, the rest one. Two below the best tier you have won and lower it is never more than one, and where nothing is paid it is nothing
  X.worth = (h, id, p) => {
    const y = X.pay(h, p.S ?? X.S(id, p.key));
    return !y ? 0 : y < 1 ? 1 : [0, 1, 2, 3, 2, 1][p.kind] || 0;
  };
  // what the dry places of a shore come to for him now, and the shore where that is most
  X.worthAll = (h, p) => Object.entries(P0[p].spots).reduce((a, [k, q]) => a + (X.dry(h, p, k) && !X.wades(h, p, { key: k, kind: q[1], S: q[2] }) ? X.worth(h, p, { key: k, kind: q[1] }) : 0), 0);
  X.huntShore = h => X.list(h).sort((a, b) => X.worthAll(h, b) - X.worthAll(h, a))[0] || 'marsh';
  const huntOn = (R, n) => {
    const h = R.h,
      H0 = X.hunt(h);
    if (!H0 || H0.out) return;
    h.open.hunt.n = Math.min(H0.need, h.open.hunt.n + n);
    const H = X.hunt(h),
      who = FOES[H.it.who].n;
    R.S.ev.push({ t: 'hunt', n: H.n, need: H.need, out: H.out });
    if (n > 1 && !H.out) note(R, `That was as good as ${n === 2 ? 'two' : 'three'} places`, { n: `${H.n} of ${H.need}` });
    if (H.out) {
      const p = huntOut(R);
      if (p) note(R, `${X.huntThing(H.it).replace(/^./, c => c.toUpperCase())} is yours if you win`, { n: `${who} ${H.it.who === 'r_twins' ? 'are' : 'is'} at ${the(P0[R.w.o.p].spots[p.at][0])}`, big: 1 });
    }
  };
  // he comes out: a dry place well away from you, as near to his own strength as there is, never the one with a name nor where a mission wants you
  const huntOut = (R, fresh) => {
    const h = R.h,
      w = R.w,
      o = w.o,
      P = P0[o.p],
      p = w.packs.find(p => p.kind === 6),
      q = X.hunt(h).it,
      me = R.S?.me ? [R.S.me.y, R.S.me.c] : w.me,
      st = step(h),
      L = Object.keys(P.spots)
        .filter(k => P.spots[k][1] < 3 && X.dry(h, o.p, k) && cheb(...P.at[k], ...me) >= K.hunt.far && !(o.party?.n && road(o)[o.party.i] === k))
        .sort((a, b) => (st?.down === a || st?.downs?.includes(a)) - (st?.down === b || st?.downs?.includes(b)) || Math.abs(P.spots[a][2] - q.S) - Math.abs(P.spots[b][2] - q.S)),
      k = L[0] || Object.keys(P.spots).find(k => X.dry(h, o.p, k) && P.spots[k][1] < 3 && cheb(...P.at[k], ...me) > 3);
    if (!k) return null;
    const s = w.packs.find(p => p.key === k);
    if (R.S) {
      R.S.foes = R.S.foes.filter(e => e.pk !== s.i);
      R.S.ps[s.i] = 2;
      R.S.ps[p.i] = 0;
    }
    s.mem = [];
    s.done = 1;
    o.back[k] = o.fights + K.back;
    [p.y, p.c] = P.at[k];
    p.at = k;
    p.n = FOES[q.who].n;
    seat(R, p, [{ k: q.who, x: K.hunt.x, bx: K.hunt.bx, hunt: 1 }, ...SHORE.band(rn, q.S, K.hunt.w(q.S) * K.band.w, { not: ['cart', 'buoy'] }).map(k => ({ k, x: K.band.x + 0.1, bx: K.band.bx }))], q.S);
    p.weak = 0;
    const m = p.mem[0];
    if (q.k === 'item') m.wears = JSON.parse(JSON.stringify(q.it));
    else m.carry = q.k === 'rig' ? { k: 'rig', r: q.r, n: 1 } : { k: 'ember', c: q.c, n: q.n };
    p.bears = q.k;
    if (!fresh && R.S) {
      R.S.ev.push({ t: 'things' });
      FT.bring(R.S);
    }
    return p;
  };
  // it is his at once: the bag is made safe where he stands, and three others have something
  const huntWon = (R, p) => {
    const h = R.h,
      H = h.open.hunt,
      o = R.w.o;
    p.at = null;
    p.n = '';
    X.bank(R);
    o.tot.hunts = (o.tot.hunts || 0) + 1;
    const won = H.L[H.on];
    h.open.hunt = { w: H.w + 1 };
    X.hunt(h);
    // the whole shore is up again, so that the next hunt begins with somewhere to go
    for (const k in o.back) o.back[k] = Math.min(o.back[k], o.fights);
    R.S.ev.push({ t: 'hunt', won });
    note(R, 'All you carried is safe. The places you beat have filled up again', { n: `${FOES[H.L[H.on].who].n} is beaten`.replace('Tarn is', 'Tarn are') });
  };

  // ================= finding the way =================
  X.dist = (w, from, n = 999, stop) => {
    const D = new Map([[key(w, ...from), 0]]);
    let q = [from];
    for (let s = 1; s <= n && q.length; s++) {
      const o = [];
      for (const [y, c] of q)
        for (const [d, e] of D4) {
          const a = y + d,
            b = c + e,
            k = key(w, a, b);
          if (a < 0 || b < 0 || a >= w.h || b >= w.w || D.has(k) || shut(w.g[a][b]) || stop?.has(k)) continue;
          D.set(k, s);
          o.push([a, b]);
        }
      q = o;
    }
    return D;
  };
  // squares on which somebody would wake, over the whole place: square -> pack
  X.hot = R => {
    const S = R.S,
      w = R.w,
      o = new Map(),
      n = T10.wake - (FT.has(S, 'ghush') ? 1 : 0);
    for (const p of w.packs) if (S.ps[p.i] < 2) for (const m of p.mem) for (const k of X.dist(w, [m.y, m.c], n).keys()) o.set(k, p.i);
    return o;
  };
  // the way to a square that wakes nobody, or as near to it as that goes; then stop says who lies across it
  X.way = (R, y, c) => {
    const S = R.S,
      w = R.w,
      hot = X.hot(R),
      me = [S.me.y, S.me.c],
      T = X.dist(w, [y, c]),
      D = X.dist(w, me, 999, new Set([...hot.keys(), ...S.foes.filter(e => e.prop && e.hp > 0).map(e => key(w, e.y, e.c))])),
      v = k => T.get(k) ?? 999;
    let b = key(w, ...me);
    for (const k of D.keys()) if (v(k) < v(b) || (v(k) === v(b) && D.get(k) < D.get(b))) b = k;
    const path = [];
    let k = b;
    while (D.get(k) > 0) {
      const Y = Math.floor(k / w.w),
        C = k % w.w;
      path.unshift([Y, C]);
      const q = D4.map(d => key(w, Y + d[0], C + d[1])).find(q => D.get(q) === D.get(k) - 1);
      if (q == null) break;
      k = q;
    }
    return { path, left: v(b) };
  };
  // who wakes first on the way to a square, if it is not whoever sleeps there: the pack, or null. Whoever would only wade off stops nobody
  X.across = (R, y, c) => {
    const w = R.w,
      s = X.way(R, y, c),
      hot = X.hot(R),
      T = X.dist(w, [y, c]),
      aim = w.packs.find(p => p.y === y && p.c === c && p.mem.length);
    if (!s.left || s.left > 900) return null;
    let q = s.path[s.path.length - 1] || [R.S.me.y, R.S.me.c];
    for (let n = T.get(key(w, ...q)); n > 0; n--) {
      q = D4.map(d => [q[0] + d[0], q[1] + d[1]]).find(p => p[0] >= 0 && p[1] >= 0 && p[0] < w.h && p[1] < w.w && T.get(key(w, ...p)) === n - 1);
      const p = w.packs[hot.get(key(w, ...q))];
      if (p && !p.wade) return p === aim ? null : p;
    }
    return null;
  };
  // goes there in one go, as far as that wakes nobody. wake: then takes the last steps as well
  X.walk = (R, y, c, wake) => {
    const s = X.way(R, y, c);
    let did = false,
      i = 0;
    while (i < s.path.length && R.S.quiet && !R.S.over && !R.ask) {
      let j = -1;
      const T = FT.steps(R.S);
      for (let q = Math.min(s.path.length - 1, i + 12); q >= i; q--)
        if (T[FT.key(R.S, ...s.path[q])] && !Object.keys(FT.wakesAt(R.S, ...s.path[q])).length) {
          j = q;
          break;
        }
      if (j < 0 || !R.step(...s.path[j])) break;
      did = true;
      i = j + 1;
    }
    if (!s.left || !wake || (did && s.path.length > 6 && s.left > 4)) return did;
    const T = Object.values(FT.steps(R.S)),
      D = X.dist(R.w, [y, c]),
      g = T.filter(p => Object.keys(FT.wakesAt(R.S, p.y, p.c)).length).sort(
        (a, b) => (D.get(key(R.w, a.y, a.c)) ?? 99) - (D.get(key(R.w, b.y, b.c)) ?? 99) || a.n - b.n
      )[0];
    if (g) return R.step(g.y, g.c) || did;
    if (did) return did;
    const at = p => D.get(key(R.w, p.y, p.c)) ?? 999,
      b = T.sort((a, b) => at(a) - at(b) || a.n - b.n)[0];
    return !!b && at(b) < at(R.S.me) && R.step(b.y, b.c);
  };
  // where one could sensibly go now, best first: { k: pack land chest bell, y, c, n, s, id }
  X.targets = (R, max = 3) => {
    const S = R.S,
      w = R.w,
      o = w.o,
      h = R.h,
      P = place(R),
      D = X.dist(w, [S.me.y, S.me.c]),
      far = (y, c) => D.get(key(w, y, c)) ?? 999,
      L = [],
      hurt = S.me.hp < S.me.max * 0.5,
      g = X.goal(R),
      st = n => (n === 1 ? '1 step' : n + ' steps'),
      add = (k, y, c, n, s, v, id) => {
        const d = far(y, c);
        if (d > 0 && d < 999) L.push({ k, y, c, n, s, v, id });
      };
    for (const t of w.things)
      if (t.k === 'land') {
        const lit = X.state(h).lit[o.p].includes(t.id),
          d = far(t.y, t.c);
        if (hurt && X.lamp(R, t.id)) add('land', t.y, t.c, t.n, 'Its lantern mends you', -90 + d * 0.1, t.id);
        else if (S.got.length > o.bank && S.got.slice(o.bank).some(q => q.k !== 'salt'))
          add('land', t.y, t.c, t.n, (n => `${n} thing${n === 1 ? '' : 's'} to make safe`)(S.got.slice(o.bank).filter(q => q.k !== 'salt').length), d + 6, t.id);
        else if (!lit) add('land', t.y, t.c, t.n, `A lantern, ${st(d)}`, d + 3, t.id);
      } else if (t.k === 'chest' && !t.used) add('chest', t.y, t.c, 'A chest', st(far(t.y, t.c)), far(t.y, t.c) - 3, t.id);
    const b = X.bell(R);
    if (b && !b.near && (b.ring || b.take)) {
      const q = D4.map(d => [b.y + d[0], b.c + d[1]]).sort((p, r) => far(...p) - far(...r))[0];
      add('bell', q[0], q[1], 'The bell', b.take ? 'It holds something' : `${b.come} answer it`, b.take ? -20 : far(...q), 'N');
    }
    for (const p of w.packs)
      if (S.ps[p.i] < 2 && p.mem.length && p.kind === 6) add('pack', p.y, p.c, p.n, `${p.S}, ${MIGHT.word(h, p.S).n}. Has ${X.huntName(h)}`, -55, 'hunt');
      else if (S.ps[p.i] < 2 && p.mem.length && p.key !== 'bell')
        add(
          'pack',
          p.y,
          p.c,
          p.n,
          `${p.S}, ${MIGHT.word(h, p.S).n}. ${!X.met(h, o.p, p.key) && X.prize(o.p, p.key, h) ? 'First: ' + X.prize(o.p, p.key, h).n : `${p.mem.length} asleep${p.bears ? `, ${{ item: 'gear', ember: 'an ember', chart: 'a chart' }[p.bears]}` : ''}`}`,
          far(p.y, p.c) + [40, 5, 0, 25, 120][MIGHT.word(h, p.S).k] - (p.bears ? 5 : 0) - (X.met(h, o.p, p.key) || p.kind > 3 ? 0 : 14) + (X.pay(h, p.S) ? 0 : 30),
          p.key
        );
    const to = o.to;
    for (const t of L)
      if (to ? t.id === to : g && t.id === g.k && !huntUp(R)) {
        t.v = -50;
        t.goal = 1;
      }
    if (P.stair && X.dry(h, P.id, 'stair'))
      add('stair', ...P.at.stair, 'The way down', to === 'stair' ? 'The lamps are lit' : st(far(...P.at.stair)), to === 'stair' ? -60 : far(...P.at.stair) + 12, 'stair');
    return L.sort((a, b) => a.v - b.v).slice(0, max);
  };

  // ================= missions: shore, chart, shore. One at a time, in order, and each once =================
  const MS = (X.MISSIONS = {
    weir: {
      id: 'weir',
      p: 'marsh',
      n: 'The broken weir',
      who: 'Dot',
      why: 'The lower causeway has been under water since the weir broke. The chart to the weir went down with the Wreck.',
      steps: [
        { t: 'Open the chest at the Wreck', chest: '$' },
        { t: 'Win Broken Weir', chart: 1, cid: 'm3' },
        { t: 'Beat whoever holds the Sluice', down: 'C', open: 'x' }
      ]
    },
    widow: {
      id: 'widow',
      p: 'marsh',
      n: 'Seven husbands',
      who: 'Mrs Lantry',
      why: 'Dorcas Vine came through the marsh with other people\u2019s rings in her pocket. Somebody at each of three places saw which way she went.',
      steps: [
        { t: 'Clear Withy Cut, Long Hide and Sheep Wash', downs: ['E', 'G', 'J'] },
        { t: 'Catch Dorcas Vine', chart: 1, aim: 'run', who: 'r_widow' },
        { t: 'Open her box at the Tar House', down: 'H' }
      ]
    },
    bell: {
      id: 'bell',
      p: 'ribs',
      n: 'What the bell was for',
      who: 'Dot',
      why: 'The whalers hung that bell to answer the boy\u2019s, so he\u2019d know somebody had heard. Something else answers it now, from the far side of the bones.',
      steps: [
        { t: 'Ring the bell twice before you take what it holds', rings: 2 },
        { t: 'Hold the winch', chart: 1, aim: 'hold' },
        { t: 'Go through the bones to Harpoon Row', down: 'H', open: 'x' }
      ]
    },
    oak: {
      id: 'oak',
      p: 'ribs',
      n: 'Bring the diver up',
      who: 'Mrs Lantry',
      why: 'Silas Oake took eleven men down under the harbour and still has their wages. Eleven families would like to know why.',
      steps: [
        { t: 'Clear Flensing Yard and the Slipway', downs: ['C', 'I'] },
        { t: 'Strip his wreck', chart: 1, aim: 'strip' },
        { t: 'Finish it with Silas Oake at the Skull', down: 'Z' }
      ]
    }
  });
  // the one under way: the first that is not done on a shore that is open
  const mission = (X.mission = h => {
    const s = X.state(h);
    if (!s.ms) {
      const m = Object.values(MS).find(m => !s.did[m.id] && X.opens(h, m.p));
      if (m) s.ms = { id: m.id, st: 0, got: [] };
    }
    return s.ms;
  });
  const step = h => {
    const m = h.open?.ms;
    return m ? MS[m.id].steps[m.st] : null;
  };
  X.step = step;
  X.stepText = h => {
    const s = step(h),
      m = h.open?.ms;
    if (!s) return '';
    {
      const p = MS[m.id].p,
        w = s.chart
          ? null
          : (s.downs ? s.downs.filter(k => !m.got.includes(k)) : [s.rings ? 'N' : s.chest || s.down])
              .filter(k => !X.dry(h, p, k))
              .sort((a, b) => X.need(p, b) - X.need(p, a))[0];
      if (w) return `Win a tier ${X.need(p, w)} chart: ${w === '$' ? the(P0[p].chest) : the(X.all(p)[w][0])} is under water`;
    }
    if (s.downs) {
      const L = s.downs.filter(k => !m.got.includes(k)).map(k => the(P0[MS[m.id].p].spots[k][0]));
      return `Clear ${L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]}`;
    }
    return s.chart && m.cid && !s.cid ? `${s.t} at ${ATL[m.cid].n}` : s.t;
  };
  // where it wants you on this shore. wait: nobody is there now, and it takes so many more fights until they are back
  X.goal = R => {
    const m = R.h.open?.ms,
      s = step(R.h),
      P = place(R);
    if (!m || !s || s.chart || MS[m.id].p !== R.w.o.p) return null;
    let k = s.rings ? 'N' : s.chest || s.down;
    if (s.downs) {
      const D = X.dist(R.w, [R.S.me.y, R.S.me.c]);
      k = s.downs.filter(k => !m.got.includes(k)).sort((a, b) => (D.get(key(R.w, ...P.at[a])) ?? 999) - (D.get(key(R.w, ...P.at[b])) ?? 999))[0];
    }
    if (!k || !X.dry(R.h, P.id, k)) return null;
    const o = R.w.o,
      p = R.w.packs.find(p => p.key === k),
      t = R.w.things.find(t => t.k === 'chest' && t.id === k),
      none = p ? p.key !== 'bell' && !(p.mem.length && R.S.ps[p.i] < 2) : t?.used;
    return { k, y: P.at[k][0], c: P.at[k][1], wait: none ? Math.max(1, (o.back[t ? 'c' + k : k] || 0) - o.fights) : 0 };
  };
  // the chart a mission asks for is given to you, and given again if it is lost
  X.msChart = h => {
    const m = h.open?.ms,
      s = step(h);
    if (!m || !s?.chart) return null;
    let c = h.charts.find(c => c.ms === m.id);
    if (!c) {
      const t = clampT(h.maxTier || 1, AIMS.K.from, 16);
      if (!ATL[m.cid]) m.cid = s.cid || ATLAS.filter(n => !n.g && isOpen(h, n.id) && n.tier <= t).sort((a, b) => b.tier - a.tier)[0].id;
      c = {
        ...EG.mk(m.cid, Math.max(ATL[m.cid].tier, s.cid ? ATL[m.cid].tier : Math.max(AIMS.K.from, t - 1))),
        ms: m.id,
        ...(s.aim ? { aim: s.aim } : {}),
        ...(s.who ? { who: s.who } : {})
      };
      h.charts.push(c);
    }
    return c;
  };
  // what a finished mission pays: something with a name that he can use, also when he owns one of each already
  X.reward = h => {
    const t = Math.min(17, X.sea(h) + 1),
      it = GEAR.drop(h, t, 1, 1);
    if (it.r > 2) return it;
    const L = Object.values(GEAR.NAMED).filter(n => GEAR.forWhom(n, h.cls) && n.t <= t + 1);
    return GEAR.fit(h, GEAR.named(ra(L).i, t));
  };
  const next = R => {
    const h = R.h,
      s = X.state(h),
      m = s.ms;
    m.st++;
    m.got = [];
    const q = step(h);
    if (!q) {
      s.did[m.id] = 1;
      s.ms = null;
      const it = { ...X.reward(h), nw: 1 };
      h.bag.push(it);
      R.w.o.tot.items.push(it.id);
      R.S.ev.push({ t: 'loot', what: { k: 'item', it }, y: R.S.me.y, c: R.S.me.c });
      /* his at once: it is paid only once, so a fall on the way home does not lose it */ note(R, 'The mission is done. What it paid is yours, whatever happens', {
        n: MS[m.id].n,
        big: 1
      });
      mission(h);
    } else {
      if (q.chart) X.msChart(h);
      note(R, X.stepText(h), { n: q.chart ? 'The chart is in your case' : MS[m.id].n, big: 1 });
    }
  };
  // a chart was won (engine.js settle): was it the one a mission wanted
  X.chartWon = (h, M) => {
    const m = h.open?.ms,
      s = step(h);
    if (!m || !s?.chart || M.chart?.ms !== m.id) return null;
    m.st++;
    m.got = [];
    delete m.cid;
    const q = step(h);
    if (q?.open) (X.state(h).gate[MS[m.id].p] ||= {})[q.open] = 1;
    return { n: MS[m.id].n, s: X.stepText(h) };
  };

  // ================= the end of a trip =================
  // the same shape as settle() in engine.js, so that the same sheet can show it
  X.settle = (h, R) => {
    const S = R.S,
      o = R.w.o,
      T = o.tot,
      fell = S.over !== 'home',
      lost = fell ? S.got.slice(o.bank).filter(g => g.k !== 'salt') : [];
    if (fell) {
      S.over = 'lost';
      o.bank = S.got.length;
      learn(R);
    } else X.bank(R);
    h.st.kills += S.kills;
    h.st.turns += S.turns + S.turn;
    if (fell) h.st.deaths++;
    h.last = Date.now();
    h.pending = null;
    const items = [...h.bag, ...Object.values(h.hgear)].filter(i => T.items.includes(i.id));
    return {
      won: !fell,
      open: 1,
      first: false,
      kills: S.kills,
      turns: S.turns + S.turn,
      fights: o.fights,
      hurt: S.hurt,
      items,
      cur: T.cur,
      other: [],
      notes: [
        ...(T.rigs || []).map(r => `You won the rig ${RIGS[r].n}. It waits for you in Skills.`),
        ...(fell && lost.length ? [`You lost ${lost.length} ${lost.length === 1 ? 'thing' : 'things'} you had not taken to a landing.`] : [])
      ],
      sold: 0,
      xp: T.xp,
      salt: T.salt,
      up: T.up,
      opens: T.opens,
      lv: { from: o.from[0], x0: o.from[1], to: h.lvl, x1: h.xp / GEAR.need(h.lvl) },
      charts: T.charts,
      hunts: T.hunts || 0,
      rigs: T.rigs || [],
      lures: {},
      letters: {},
      keys: {},
      nearly: [],
      lost,
      choice: h.pick
    };
  };
  // somebody with water between you and him goes round by a way you cannot see, and comes in where he can get at you: two turns without a way there, and he is there
  FT.MODE.open = {
    wade(S, i) {
      const p = S.w.packs[i];
      if (!p.wade) return 0;
      S.foes = S.foes.filter(e => e.pk !== i);
      S.ps[i] = 2;
      p.gone = 1;
      FT.tell(S, { t: 'wade', n: p.mem.length, at: p.n });
      FT.tell(S, { t: 'note', n: p.n, s: 'They know you, and they wade off' });
      return 1;
    },
    end(S) {
      let F = null;
      for (const e of FT.awake(S)) {
        F ??= FT.flood(S, S.me);
        if (FT.key(S, e.y, e.c) in F) {
          e.cut = 0;
          continue;
        }
        if ((e.cut = (e.cut || 0) + 1) < 2) continue;
        let b = null,
          bv = 99;
        for (const k in F) {
          const y = Math.floor(k / S.w.w),
            c = k % S.w.w,
            v = Math.abs(y - e.y) + Math.abs(c - e.c);
          if (v < bv && F[k] > 1 && !FT.at(S, y, c)) {
            bv = v;
            b = [y, c];
          }
        }
        if (b) {
          [e.y, e.c] = b;
          e.cut = 0;
          FT.tell(S, { t: 'move', id: e.id, y: b[0], c: b[1], how: 'follow' });
        }
      }
    }
  };

  // ================= for the bots: nobody is awake, what does a sensible player do next =================
  X.auto = (R, o = {}) => {
    const S = R.S,
      w = R.w;
    if (!S.quiet) return false;
    if (S.me.hp < S.me.max * 0.5) {
      const L = X.targets(R, 9).filter(t => t.k === 'land' && X.lamp(R, t.id)),
        k = L.find(t => X.canJump(R, t.id));
      if (k) return X.jump(R, k.id);
      if (L[0]) {
        if (X.walk(R, L[0].y, L[0].c, 1)) return true;
      }
      if (S.fl) return R.drink();
      if (o.home) return X.home(R);
    }
    const b = X.bell(R);
    if (b?.near && (b.ring || b.take)) return b.take && (!b.ring || S.me.hp < S.me.max * 0.7) ? X.takeBell(R) : X.ring(R);
    if (o.call !== 0 && X.canCall(R) && rn() < 0.5) return X.call(R);
    for (const t of X.targets(R, 8)) if ((t.k !== 'pack' || t.id !== 'Z' || o.brave) && X.walk(R, t.y, t.c, 1)) return true;
    return X.call(R) || false;
  };
  return X;
})();
if (typeof module !== 'undefined') {
  module.exports = { ...require('./aims.js'), OPEN };
  globalThis.OPEN = OPEN;
}
