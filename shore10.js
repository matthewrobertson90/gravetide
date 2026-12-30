'use strict';
// GRAVETIDE 12: what a shore looks like and who lies on it. Plain data out: X.lay(spec, rnd) gives the w that FT.begin takes. No fight rules here.
// A map is made of scenes, one for each company, and a room for the boss. A scene is a picture of ground with places in it; a company says who stands where in it, who comes later, and what order their captain has given (ORDERS, fight_data.js).
// Why: studio/twelve/DESIGN.md
if (typeof module !== 'undefined') Object.assign(globalThis, require('./fight.js'));
const SHORE = (() => {
  const X = {},
    ROWS = T10.rows,
    COLS = T10.cols,
    rowsOf = s => s.trim().split(/\s+/),
    T_ = s => s.trim().split(/\n\s*\n/).map(rowsOf);
  // . open  # rock  ~ deep water  o oil  w shallows  H a hatch  K a keg  $ a chest
  // C the captain, S who shoots or curses, F the front, B somebody big, L who comes round the side. A place nobody takes is open ground. Ten rows; they come from the top and you from below, and the last three rows are yours
  const LANDS = (X.LANDS = {
    streets: {
      n: 'Streets', d: 'House fronts and alleys. Few of them can reach you at a time, but shots carry far.',
      T: T_(`
        ..S.C.S..  .##...##.  .##F.F##.  L..F.F..L  .##...##.  .##.K.##.  .........  ....H....  .#.....#.  .........

        .S..C..S.  ...###...  .F.....F.  ##.F.F.##  ...K.K...  L.......L  ##..H..##  .........  ...###...  .........

        C.S.#....  ..S.#.H..  .F..#....  .F.F...L.  .K..#....  ....#.L..  ##.##.##.  .........  .........  ...#.....

        ..S...S..  .#..C..#.  .#.F.F.#.  .#..F..#.  .L.....L.  .#.K.K.#.  .#.....#.  .H.....H.  ...#.#...  .........

        #..SCS..#  #.......#  ...F.F...  .##.B.##.  .##...##.  L.......L  ..K.H.K..  .........  ##.....##  .........`)
    },
    causeway: {
      n: 'The causeway', d: 'A road with deep water on both sides. Anyone small shoved off it drowns.',
      T: T_(`
        ~~.SCS.~~  ~~..B..~~  ~..F.F..~  ~..F.F..~  ~~..w..~~  ~~.www.~~  L..w.w..L  ~.......~  ~~..H..~~  ~~~...~~~

        ..S.C.S..  .F.F.F.F.  ~~~...~~~  ~~~.L.~~~  ~~~...~~~  ..K...K..  .L.....L.  ....H....  ~~.....~~  ~~~...~~~

        ~...C...~  ~.S...S.~  ~.F.~.F.~  ~.F.~.F.~  ~.L.~.L.~  ~...~...~  ~.......~  ~..H.H..~  ~~.....~~  ~~~...~~~

        S..~~~..S  ...~~~...  .F..C..F.  .F.B...F.  ...~~~...  L..~~~..L  .........  ~~.w.w.~~  ~~..H..~~  ~~~...~~~

        ~~.S.S.~~  ~...C...~  ~.F.F.F.~  ~~.....~~  ~~~.L.~~~  ~~~...~~~  ~~..K..~~  L.......L  ~..H.H..~  ~~.....~~`)
    },
    yards: {
      n: 'Open yards', d: 'Room to walk, and no wall at your back. Hatches on either side.',
      T: T_(`
        .S..C..S.  ....B....  ..F.F.F..  .........  L..K.K..L  .........  H.......H  .........  ....#....  .........

        .........  ..S.C.S..  .F.....F.  .F..#..F.  ...###...  L...#...L  ..K...K..  H.......H  .........  .........

        S...C...S  .#.....#.  ...F.F...  .F.....F.  ....K....  L..#.#..L  .........  .H.....H.  .#.....#.  .........

        ..S...S..  ..F.C.F..  ..F.B.F..  ..F...F..  .........  K.......K  L.......L  ...H.H...  .........  .#.....#.

        .C.....S.  ..F...F..  ...F.F...  ..S.B....  .#.....#.  ...K.....  L.......L  .....H...  .H.....#.  .........`)
    },
    islands: {
      n: 'Islands', d: 'Ground in pieces, with water between. Every crossing is narrow.',
      T: T_(`
        .S.~C~.S.  ...~.~...  .F.....F.  ~~.F.F.~~  ~~..w..~~  ....w....  .L..w..L.  .H.~~~.H.  ...~~~...  .........

        ~..S.S..~  ~...C...~  ~~.....~~  .F.F.F.F.  ..~~.~~..  L.~~.~~.L  ..~~.~~..  ....H....  .~.....~.  .........

        S.~...~.S  ..~.C.~..  .F..B..F.  ..~...~..  ~~~.F.~~~  L..w.w..L  ...w.w...  .~~.H.~~.  .~~...~~.  .........

        ..C..~~~~  .S.S.~...  .....w.L.  .F.F.w...  .F.F.~~..  ~~.~~~~.L  ~~.~~....  ....H....  .~~....~.  .........

        ~~.S.S.~~  ~...C...~  ..F.~.F..  .F.~~~.F.  L..~~~..L  ...~~~...  ~...K...~  ~~.....~~  ...H.H...  .........`)
    },
    wharf: {
      n: 'The wharf', d: 'Powder kegs and spilt oil. Fire and blasts hurt you as well as them.',
      T: T_(`
        .S..C..S.  .K.....K.  ..F.F.F..  ...ooo...  L..ooo..L  ...o.o...  .K.....K.  ....H....  ~~.....~~  ~~~...~~~

        S.K.C.K.S  .........  .F.F.F.F.  .ooo.ooo.  .o.....o.  L.......L  .K..#..K.  .H.....H.  .........  ~~.....~~

        ..S.C.S..  .##...##.  .KF.B.FK.  ..F...F..  .ooo.ooo.  L.......L  .........  .H..#..H.  .........  ...~.~...

        .C..#..S.  ....#....  .F.F.F.K.  .F..#....  ....oooo.  L.K.o..o.  ....o.L..  .H..#..H.  .........  .........

        ~S..C..S~  ~.......~  ..F.K.F..  .F..K..F.  ..ooooo..  L.o...o.L  .........  .H.....H.  .~~...~~.  .~~...~~.`)
    },
    wrecks: {
      n: 'Among the wrecks', d: 'Broken hulls and shallows. A step out of the shallows counts as two.',
      T: T_(`
        S...#...S  ..C.#....  .F....F..  .F.#..F..  ..ww#....  L.ww..w.L  .....ww..  .#.H..#..  .........  ...#.....

        .S.#C#.S.  .........  .F.....F.  .wwF.Fww.  .ww.B.ww.  L.......L  ..#...#..  ....H....  .........  .#.....#.

        .........  .S..C..S.  #..F.F..#  ..www.F..  .Fwww....  L.www...L  .....#...  .H.....H.  ..#......  .........

        C..#..S..  .F.#.F...  .F...F.S.  .K.#.....  ##.##.ww.  L.....wwL  ......ww.  ..H......  .......#.  .#.......

        ..S.C.S..  .#.....#.  .F.www.F.  .F.www.F.  .....B...  L..#.#..L  .........  .H..K..H.  .........  ..#...#..`)
    },
    // only on the way down (down.js): the row of doors, the bakery, the stairs, the lamp at the crossing, the cellars, the back gardens
    street: {
      n: 'The drowned street', d: 'Doors on both sides, and somebody behind most of them.',
      T: T_(`
        ##.SCS.##  #.......#  ..F.F.F..  #.......#  #L.....L#  ..H.K.H..  #.......#  #.......#  .........  ##.....##

        #S..C..S#  #.#####.#  ..F.F.F..  L.......L  ##.#K#.##  ....B....  .H.....H.  ...ooo...  .........  ..#...#..

        ...SCS...  ##.....##  ##F.F.F##  ##..B..##  L.......L  ..#...#..  ..#.H.#..  .........  .........  .#.....#.

        S.##.##.S  ..##C##..  ...F.F...  .F.....F.  ##..#..##  ##.....##  L..H.H..L  .........  ##.....##  ##.....##

        .S..C..S.  .~~...~~.  .~~F.F~~.  ...F.F...  .~~...~~.  L~~...~~L  ....H....  ..ww.ww..  ..ww.ww..  .........

        C..#.S.#.  ...#...#.  .F...F..H  .F.#...#.  ##.##.###  L..K....L  ...ww....  .H.ww....  .........  #...#...#`)
    }
  });
  X.LANDK = Object.keys(LANDS).filter(k => k !== 'street'); // the kinds of ground a chart may have
  // two rooms side by side, the one on the right with more in it and a chest: ZM and Q for those who sleep there
  const FORK = (X.FORK = T_(`
    ..S.#....  .C..#.M$.  .F.F#.ZZ.  .F..#.Q..  ....#....  .L..#.Z..  ....#....  .........  ...#.....  .........

    .S..#..$.  ..C.#..M.  .F..#.Z..  ..F.#..Q.  L...#.Z..  ....#....  ..K.#....  .........  .........  ..#...#..`));
  // where a boss lives: nine rows of nine. B his upper left corner (he takes two by two, and there is always a way two wide for him), Z who sleeps beside him (house in BOSS), H and K as above, R what his room is promised (room in BOSS): rock or deep water, a rock or nothing if it is promised neither
  const ROOMS = (X.ROOMS = T_(`
    .........  ...B.....  .Z.....Z.  ..R...R..  ....Z....  .H.....H.  ..#...#..  .........  .........

    .........  ....B....  .Z.....Z.  ..R...R..  .....Z...  H..ww...H  ..wwww...  ~.www...~  .........

    .........  ...B.....  .K.....K.  Z.R...R.Z  ...ooo...  .H.oZ..H.  ..ooo....  ......K..  .........

    .........  ....B....  Z.......Z  ..R...R..  ....Z....  ##.....##  .H..K..H.  .........  .........`));
  const mirror = T => T.map(r => [...r].reverse().join(''));
  // who comes together, and how. t: from which tier. C the captain. W: who comes later, [turns after they wake, who]. o, o2: his order, one of the two, from the third tier on. a: what he orders once half of them are down, from tier T10.act on. d: what they are up to, one line
  // The names are those of a harbour town. What they do is in their kinds, their places and the order
  const COMPANY = (X.COMPANY = [
    { n: 'The Slipway', a: 'all', t: 1, o: 'quick', o2: 'pile', C: 'husk', F: ['husk', 'husk'], L: ['hound'], W: [[2, ['husk']]], d: 'Plain folk, coming straight up the ramp.' },
    { n: 'The Rowing Club', a: 'lead', t: 1, o: 'pile', o2: 'more', C: 'archer', F: ['husk', 'husk'], L: ['hound'], W: [[2, ['skitter', 'skitter']]], d: 'One shoots while the others row in.' },
    { n: 'Low Tide', a: 'all', t: 1, o: 'more', o2: 'pile', C: 'husk', F: ['skitter', 'skitter', 'skitter'], L: ['skitter'], W: [[2, ['skitter', 'skitter']]], d: 'Small ones, and more on their way.' },
    { n: 'The Kennels', a: 'all', t: 1, o: 'quick', o2: 'grudge', C: 'husk', F: ['husk'], L: ['hound', 'hound'], W: [[2, ['hound']]], d: 'Hounds round the side, and another on its way.' },
    { n: 'The Rock Pool', a: 'lead', t: 2, o: 'ranks', o2: 'shields', C: 'lamplighter', F: ['crab', 'crab'], S: ['archer'], L: ['skitter', 'skitter'], W: [[3, ['skitter', 'skitter']]], d: 'Two shells, and somebody shooting over them.' },
    { n: 'Evensong', a: 'lead', t: 2, o: 'more', o2: 'grudge', C: 'acolyte', F: ['husk', 'husk', 'husk'], S: ['acolyte'], W: [[2, ['hound', 'hound']]], d: 'They curse the ground and send the rest across it.' },
    { n: 'The Night Round', a: 'lead', t: 2, o: 'shields', o2: 'ranks', C: 'lamplighter', F: ['husk', 'husk', 'husk'], S: ['wisp'], L: ['hound'], W: [[3, ['husk', 'husk']]], d: 'The longer you wait, the stronger they get.' },
    { n: 'The Gasworks', a: 'all', t: 2, o: 'quick', o2: 'more', C: 'lamplighter', F: ['husk', 'bloater', 'husk'], L: ['skitter', 'skitter'], W: [[2, ['bloater', 'husk']]], d: 'Bloaters go off when they die. Choose who is next to them.' },
    { n: 'The Shield Wall', a: 'lead', t: 3, o: 'ranks', o2: 'shields', C: 'whaler', F: ['crab', 'crab', 'crab'], S: ['archer', 'archer'], W: [[3, ['husk', 'husk']]], d: 'A row of shells, with bows behind.' },
    { n: 'The Whale Hunt', a: 'all', t: 3, o: 'pile', o2: 'quick', C: 'acolyte', F: ['husk', 'husk'], S: ['whaler', 'whaler'], L: ['hound', 'hound'], W: [[2, ['hound', 'husk']]], d: 'They harpoon you, and drag you in among the rest.' },
    { n: 'The Big Man', a: 'lead', t: 3, o: 'shields', o2: 'grudge', C: 'netter', B: ['brute'], F: ['husk', 'husk'], S: ['archer'], L: ['hound'], W: [[3, ['husk', 'husk']]], d: 'They hold you still for him.' },
    { n: 'The Net Loft', a: 'lead', t: 3, o: 'quick', o2: 'pile', C: 'netter', F: ['husk', 'husk', 'husk'], S: ['netter', 'archer'], W: [[2, ['skitter', 'skitter', 'skitter']]], d: 'Nets hold you still while the rest walk up.' },
    { n: 'Market Day', a: 'all', t: 3, o: 'more', o2: 'quick', C: 'potter', F: ['husk', 'husk', 'husk'], S: ['potter'], L: ['hound', 'hound'], W: [[3, ['husk', 'husk']]], d: 'Crab pots from the back, Husks from the front.' },
    { n: 'Low Water', a: 'all', t: 3, o: 'pile', o2: 'grudge', C: 'archer', F: ['eels', 'eels'], S: ['archer'], L: ['skitter', 'skitter'], W: [[3, ['eels']]], d: 'Cut one, and there are two.' },
    { n: 'The Powder Store', a: 'lead', t: 4, o: 'grudge', o2: 'quick', C: 'archer', F: ['husk', 'stoker', 'husk'], S: ['acolyte'], L: ['skitter', 'skitter'], W: [[2, ['stoker', 'husk']]], d: 'The Stoker goes off in three turns.' },
    { n: 'Choir Practice', a: 'all', t: 4, o: 'shields', o2: 'grudge', C: 'acolyte', F: ['chorister', 'chorister', 'chorister', 'chorister'], S: ['acolyte'], W: [[2, ['chorister', 'chorister']]], d: 'What hits one Chorister is shared between all of them.' },
    { n: 'The Firing Line', a: 'lead', t: 4, o: 'pile', o2: 'more', C: 'whaler', F: ['crab', 'crab'], S: ['archer', 'archer', 'archer'], W: [[2, ['husk', 'husk']]], d: 'Stay out of their lines, or behind a rock.' },
    { n: 'The Runaway', a: 'lead', t: 4, o: 'quick', o2: 'more', C: 'lamplighter', F: ['husk', 'husk'], S: ['cart', 'cart'], L: ['hound'], W: [[2, ['hound', 'hound']]], d: 'Carts roll down from the back. Stay out of their way.' },
    { n: 'The Funeral', a: 'all', t: 5, o: 'grudge', o2: 'quick', C: 'acolyte', F: ['bearer', 'husk', 'husk', 'husk'], L: ['hound'], W: [[3, ['husk', 'husk']]], d: 'The first to die gets up again.' },
    { n: 'The Sick Ward', a: 'lead', t: 5, o: 'shields', o2: 'ranks', C: 'lamplighter', F: ['leech', 'husk', 'husk'], S: ['wisp', 'wisp'], W: [[3, ['leech']]], d: 'They heal faster than they fall, if you let them.' },
    { n: 'The Glass House', a: 'lead', t: 5, o: 'ranks', o2: 'shields', C: 'netter', F: ['ray', 'ray', 'husk'], S: ['archer'], L: ['hound'], W: [[3, ['ray']]], d: 'The same card does little to a Glass Ray twice.' },
    { n: 'The Reef', a: 'lead', t: 5, o: 'ranks', o2: 'pile', C: 'whaler', F: ['husk', 'buoy', 'husk'], S: ['archer'], L: ['skitter', 'skitter', 'skitter'], W: [[3, ['skitter', 'skitter']]], d: 'The Buoy Maid takes half of what is meant for those next to her.' },
    { n: 'The Procession', a: 'all', t: 5, o: 'grudge', o2: 'ranks', C: 'acolyte', B: ['brute'], F: ['husk', 'husk', 'husk'], S: ['acolyte'], W: [[3, ['husk', 'hound']]], d: 'Two crosses on the ground, and a club for whoever stands still.' },
    { n: 'The Boarding Party', a: 'all', t: 6, o: 'more', o2: 'pile', C: 'lamplighter', F: ['crab', 'husk', 'husk'], S: ['whaler'], L: ['hound', 'hound'], W: [[2, ['husk', 'hound']]], d: 'From the front, from the sides, and from below.' },
    { n: 'The Wake', a: 'all', t: 7, o: 'grudge', o2: 'ranks', C: 'acolyte', F: ['bearer', 'leech', 'husk'], S: ['potter'], L: ['hound', 'hound'], W: [[3, ['bearer']]], d: 'The first to fall gets up again, and hounds come round the sides.' },
    { n: 'The Works Outing', a: 'lead', t: 7, o: 'more', o2: 'grudge', C: 'potter', F: ['stoker', 'crab', 'stoker', 'husk'], S: ['cart'], W: [[2, ['stoker', 'husk']]], d: 'Stokers in front, a cart behind.' },
    { n: 'Two Bells', a: 'all', t: 8, o: 'shields', o2: 'quick', C: 'lamplighter', B: ['brute'], F: ['brute', 'husk'], S: ['whaler'], L: ['hound', 'hound'], W: [[3, ['brute']]], d: 'Two clubs, and somebody to drag you under them.' },
    { n: 'The Black Mass', a: 'lead', t: 8, o: 'pile', o2: 'ranks', C: 'acolyte', F: ['crab', 'crab', 'husk'], S: ['acolyte', 'acolyte'], W: [[2, ['hound', 'hound']]], d: 'Three crosses a turn. Keep moving.' },
    { n: 'The Pack', a: 'all', t: 8, o: 'pile', o2: 'quick', C: 'whaler', F: ['hound', 'hound'], L: ['hound', 'hound', 'hound'], W: [[2, ['hound', 'hound']]], d: 'Hounds from the front and from both sides.' },
    { n: 'The Drowned Regiment', a: 'lead', t: 10, o: 'ranks', o2: 'grudge', C: 'brute', F: ['husk', 'crab', 'crab', 'husk'], S: ['archer', 'archer', 'acolyte'], W: [[2, ['husk', 'husk']], [4, ['husk', 'archer']]], d: 'Shells in front, bows behind, and more come twice.' }
  ]);
  const all_ = P => [P.C, ...(P.B || []), ...(P.F || []), ...(P.S || []), ...(P.L || []), ...(P.W || []).flatMap(w => w[1])];
  // the same as a plain list, for whoever only wants to know who may be met
  const SETS = (X.SETS = COMPANY.map(P => ({ n: P.n, t: P.t, k: all_(P), d: P.d, o: P.o })));
  // life and blows of the rank and file, of the others, of a captain
  const PAR = (X.PAR = { file: { x: 0.55, bx: 0.52 }, main: { x: 0.8, bx: 0.62 }, cap: { x: 1.1, bx: 0.77 } }),
    // from tier 4 on they live longer, all of it from tier 7: long enough to do what they came for (studio/twelve/BALANCE.md)
    GROWN = (X.GROWN = { file: 1.13, main: 1.25, cap: 1.27, from: 3, to: 7 }),
    FILE = k => FOES[k].w <= 1 && ['husk', 'hound', 'skitter', 'chorister'].includes(k),
    part = k => (FILE(k) ? PAR.file : PAR.main),
    ROLE = (X.ROLE = k => ({ archer: 'S', whaler: 'S', acolyte: 'S', netter: 'S', wisp: 'S', potter: 'S', lamplighter: 'S', cart: 'S', hound: 'L', brute: 'B' })[k] || 'F');
  // from his third map on every second pack up to tier T10.spoilTo, and one in three after it (T10.spoil), is one that spoils what a class does by habit. They step in for those of a company who do the same work.
  // t: from which tier. watch: one of them keeps watch, and the pack wakes from two squares further off. wide: they lie far apart
  const SPOIL = (X.SPOIL = {
    // the Tallyman stands fast and counts: here he has to move. A cross in each: what stands still is Exposed, whatever Guard it has
    reaver: [
      { n: 'Cross and bow', t: 1, k: ['acolyte', 'archer'] },
      { n: 'Cross and harpoon', t: 3, k: ['acolyte', 'whaler'] },
      { n: 'Cross and net', t: 3, k: ['acolyte', 'netter'] }
    ],
    // the Wrecklight calls them off for nothing: these do not have to walk
    pyre: [
      { n: 'Two bows', t: 1, k: ['archer', 'archer'], wide: 1 },
      { n: 'Bow and cross', t: 2, k: ['archer', 'acolyte'] },
      { n: 'Harpoon and cross', t: 3, k: ['whaler', 'acolyte'] }
    ],
    // the Steeplejack shocks and lets it jump: too far apart, or behind a shell
    storm: [
      { n: 'Shell and bow', t: 1, k: ['crab', 'archer'], wide: 1 },
      { n: 'Two shells', t: 2, k: ['crab', 'crab'], wide: 1 },
      { n: 'Shell and cross', t: 3, k: ['crab', 'acolyte'], wide: 1 }
    ],
    // the Smuggler hits them asleep and collars up: one is awake, or a cross reaches him anywhere
    stalker: [
      { n: 'Lookout', t: 1, k: ['hound', 'archer'], watch: 1 },
      { n: 'Lookout and cross', t: 2, k: ['acolyte', 'hound'], watch: 1 },
      { n: 'Lookout and club', t: 3, k: ['brute', 'acolyte'], watch: 1 }
    ],
    // the Wakekeeper hides behind his dead: a shell they cannot break, a burst that takes them all
    binder: [
      { n: 'Shell and pack', t: 1, k: ['crab', 'archer'] },
      { n: 'Shell and gas', t: 2, k: ['crab', 'bloater'] },
      { n: 'Gas and bow', t: 3, k: ['bloater', 'archer', 'bloater'] }
    ]
  });
  // a handful of whoever lives at tier t, up to so much weight. rnd: 0 to 1. o: { small: only light ones, not: [kinds] }
  X.band = (rnd, t, w, o = {}) => {
    const L = Object.keys(FOES).filter(k => {
        const f = FOES[k];
        return !f.rival && (f.t || 1) <= t && !(o.not || []).includes(k) && (!o.small || (f.w <= 1 && f.mv > 1));
      }),
      out = [];
    let v = 0,
      g = 0;
    while (v < w - 0.3 && g++ < 30 && out.length < 7) {
      const k = L[Math.floor(rnd() * L.length)],
        f = FOES[k];
      if (v + f.w > w + 0.5 || out.filter(q => q === k).length > (f.w <= 1 ? 2 : 0) || (f.w > 1.3 && out.some(q => FOES[q].w > 1.3))) continue;
      out.push(k);
      v += f.w;
    }
    if (!out.length) out.push('husk');
    return out.sort((a, b) => FOES[b].w - FOES[a].w);
  };
  // somebody out of SPOIL steps in for those of a company who do the same work
  X.LATER = { n: [2, 3], t: 2, move: 0 };
  const spoiled = (X.spoil = (P, Z) => {
    const Q = { ...P, F: [...(P.F || [])], S: [...(P.S || [])], L: [...(P.L || [])], B: [...(P.B || [])] };
    Z.k.forEach((k, i) => {
      const r = ROLE(k),
        L = Q[r],
        at = L.findIndex((q, j) => q !== k && !Z.k.includes(q));
      if (L.includes(k) && Z.k.filter(q => q === k).length <= L.filter(q => q === k).length) return;
      if (at >= 0) L[at] = k;
      else L.push(k);
    });
    return { ...Q, watch: Z.watch };
  });
  // a company made ready for tier t: { n, d, order, C, F, S, L, B: [{ k, x, bx }], waves }. o: { spoil: class, full, second, not: names already used, big: how many more }
  X.company = (rnd, t, o = {}) => {
    const pick = a => a[Math.floor(rnd() * a.length)],
      can = COMPANY.filter(P => P.t <= t && (t < 7 || P.t >= Math.min(3, t - 9)) && (t < 3 || P.t > 1 || rnd() < 0.5)),
      F = can.filter(P => !(o.not || []).includes(P.n)),
      P0 = pick(F.length ? F : can.length ? can : COMPANY.filter(P => P.t <= t)),
      Z = o.spoil && SPOIL[o.spoil] && rnd() < T10.spoil[t > T10.spoilTo ? 1 : 0] ? SPOIL[o.spoil].filter(s => s.t <= t) : [],
      P = Z.length ? spoiled(P0, pick(Z)) : P0,
      out = { n: P.n, d: P.d, order: t >= 3 && !o.early ? (rnd() < 0.4 ? P.o2 : P.o) : null, act: t >= T10.act && !o.early ? P.a : null, watch: P.watch };
    for (const r of 'BFSL') out[r] = (P[r] || []).map(k => ({ k, ...part(k) }));
    if (t < 2) out.F = out.F.slice(0, 2);
    if (t >= 3 && t <= 5) (out.F.length > 2 ? out.F : out.L.length > 1 ? out.L : out.S.length > 1 ? out.S : []).pop(); /* one fewer while he is still learning: studio/twelve/BALANCE.md */
    const more = (o.big || 0) + T10.big.filter(q => t >= q).length + (o.full ? 1 : 0);
    for (let i = 0; i < more; i++) out.F.push({ k: i % 2 ? 'hound' : 'husk', ...PAR.file });
    const cap = t >= 3 && !o.early;
    out.C = { k: P.C, cap: cap ? 1 : 0, ...(cap ? PAR.cap : part(P.C)) };
    out.waves = (P.W || []).map(([n, ks]) => ({ t: n, ks: ks.map(k => ({ k, ...part(k) })) }));
    /* 13.0: not all of them at once, or the first turn is the whole fight. From tier 4 some of the front come up when it has begun: studio/thirteen/DESIGN.md */
    if (t >= 4 && !o.early) {
      const L = out.L.length > 1 ? out.L : out.F,
        n = X.LATER.n[t >= 9 ? 1 : 0],
        m = X.LATER.move ? Math.min(n, L.length - 1) : 0,
        ks = L.slice(L.length - Math.min(n, L.length)).map(q => ({ ...q }));
      while (ks.length < n) ks.push({ k: 'husk', ...PAR.file });
      L.length -= Math.max(0, m);
      out.waves.push({ t: X.LATER.t, ks });
    }
    if (t >= 10) out.waves[0].ks.push({ k: pick(['husk', 'hound']), ...PAR.file });
    if (o.second) out.waves.push({ t: 4, ks: ['husk', 'hound', 'husk'].map(k => ({ k, ...PAR.file })) });
    const up = Math.min(1, Math.max(0, (t - GROWN.from) / (GROWN.to - GROWN.from)));
    if (up > 0) [...'BFSL'].flatMap(r => out[r]).concat(out.C, out.waves.flatMap(w => w.ks)).forEach(q => (q.x *= 1 + up * (GROWN[q.cap ? 'cap' : FILE(q.k) ? 'file' : 'main'] - 1)));
    return out;
  };
  // the places of a scene: { g: rows of ground, at: { C: [[y, c]], ... }, hatch, kegs, things }. y0: the row it begins in
  X.scene = (T, y0 = 0) => {
    const o = { g: [], at: {}, hatch: [], kegs: [], things: [] };
    T.forEach((r, i) => {
      o.g.push([...r].map(ch => (ch === '#' ? 1 : ch === '~' ? 2 : ch === 'o' ? GROUND.oil.g : ch === 'w' ? GROUND.shallow.g : 0)));
      [...r].forEach((ch, c) => {
        if (ch === 'H') o.hatch.push([y0 + i, c]);
        else if (ch === 'K') o.kegs.push([y0 + i, c]);
        else if (ch === '$') o.things.push({ k: 'chest', y: y0 + i, c });
        else if (/[A-Z]/.test(ch)) (o.at[ch] ??= []).push([y0 + i, c]);
      });
    });
    return o;
  };
  // who stands where. Whoever finds no place of his kind takes one nobody wants, then the free square next to those of his kind
  X.seat = (Q, P, rnd, y0 = 0) => {
    const free = {},
      taken = new Set(),
      put = (m, p) => {
        taken.add(p.join());
        return { r: 0, ...m, y: p[0], c: p[1] };
      },
      mem = [],
      dry = new Set(), // what can be walked to from below
      open = (y, c) => dry.has(y + ',' + c) && Q.g[y - y0]?.[c] === 0 && !taken.has(y + ',' + c) && !Q.kegs.some(k => k[0] === y && k[1] === c) && !Q.hatch.some(k => k[0] === y && k[1] === c);
    for (const r in Q.at) free[r] = Q.at[r].slice();
    {
      const q = [],
        go = (y, c) => {
          const v = Q.g[y - y0]?.[c];
          if (v == null || v === 1 || v === 2 || dry.has(y + ',' + c)) return;
          dry.add(y + ',' + c);
          q.push([y, c]);
        };
      for (let c = 0; c < COLS; c++) go(y0 + Q.g.length - 1, c);
      while (q.length) {
        const [y, c] = q.shift();
        for (const [a, b] of FT.DIR) go(y + a, c + b);
      }
    }
    const mix = L => {
      for (let i = L.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [L[i], L[j]] = [L[j], L[i]];
      }
      return L;
    };
    for (const r of 'SL') if (free[r]) mix(free[r]);
    const late = [];
    for (const [r, L] of [['C', [P.C]], ['B', P.B], ['F', P.F], ['S', P.S], ['L', P.L]])
      for (const m of L) {
        const p = free[r]?.shift();
        p ? mem.push(put(m, p)) : late.push([r, m]);
      }
    for (const [r, m] of late) {
      const near = Q.at[r] || Q.at.F || Q.at.C,
        L = [];
      for (let y = y0; y < y0 + 6; y++)
        for (let c = 0; c < COLS; c++) if (open(y, c)) L.push([Math.min(...near.map(q => Math.abs(q[0] - y) + Math.abs(q[1] - c))) + rnd() * 0.5 + (y > y0 + 4 ? 3 : 0), [y, c]]);
      L.sort((a, b) => a[0] - b[0]);
      if (L[0]) mem.push(put(m, L[0][1]));
    }
    mem[0].lead = 1;
    if (P.watch && mem.length > 1) mem[mem.length - 1].watch = 1;
    return mem;
  };
  // one of the scenes of a kind of ground, now and then turned round. not: those used already
  X.pickScene = (rnd, land, not = new Set()) => {
    const A = (LANDS[land] || LANDS.yards).T,
      L = A.filter(T => !not.has(T)),
      T = (L.length ? L : A)[Math.floor(rnd() * (L.length || A.length))];
    not.add(T);
    return rnd() < 0.5 ? mirror(T) : T;
  };
  // what does not lie about yet: kegs from tier 2, oil from tier 3, shallows from tier 2, hatches from tier 1
  X.plain = (Q, t) => {
    if (t < 2) Q.kegs = [];
    Q.g = Q.g.map(r => r.map(v => ((v === GROUND.oil.g && t < 3) || (v === GROUND.shallow.g && t < 2) ? 0 : v)));
    return Q;
  };
  // o: { tier, packs, boss, weak, danger: {id: 1}, fork, L, B, sets, land, spoil, rival, room, first, wave, bossx, not: companies met lately }
  X.lay = (o, S) => {
    const rnd = () => FT.rnd(S),
      pick = a => a[Math.floor(rnd() * a.length)],
      t = o.tier,
      rows = [],
      packs = [],
      things = [],
      hatch = [],
      kegs = [],
      w = COLS,
      used = new Set(),
      names = (o.not || []).slice(),
      land = LANDS[o.land] ? o.land : pick(t < 2 ? ['streets', 'yards', 'wrecks'] : X.LANDK);
    const rv = o.rival ? Math.floor(rnd() * o.packs) : -1;
    const put = Q => {
        rows.push(...Q.g);
        hatch.push(...Q.hatch);
        kegs.push(...Q.kegs);
      },
      join = (mem, more) => {
        const ys = mem.map(m => m.y),
          P = { i: packs.length, mem, waves: [], y0: Math.min(...ys), y1: Math.max(...ys), opt: 0, ...more };
        packs.push(P);
        return P;
      };
    // what stands at the far end in place of a boss (aims.js): ten rows, and who sleeps there
    if (o.room) {
      const Q = X.scene(o.room.rows, 0);
      put(Q);
      join(o.room.mem.map(m => ({ r: 0, ...m })), { boss: 1, seat: 1, y0: 0, y1: 2, name: '' });
      things.push(...(o.room.things || []));
    } else if (o.boss) {
      const him = { k: o.boss, y: 1, c: 3 + Math.floor(rnd() * 2), r: 0, ...(o.bossx ? { x: o.bossx } : {}) },
        q = BOSS[o.boss],
        pr = q?.room || {},
        more = { boss: 1, y0: 1, y1: 2, name: 'boss' };
      if (t < 3 || o.sets) {
        /* to learn on: he is alone, and there is little in his way */
        const g = Array.from({ length: 9 }, () => Array(w).fill(0)),
          n = 1 + Math.floor(rnd() * 3);
        for (let i = 0; i < n; i++) g[2 + Math.floor(rnd() * 4)][pick([0, 1, 7, 8])] = rnd() < 0.5 ? 1 : 2;
        for (const [k, v] of [['rock', 1], ['deep', 2]]) for (let i = 0; i < (pr[k] || 0); i++) g[3 + Math.floor(rnd() * 2)][i % 2 ? 6 : 2] = v;
        put({ g, hatch: [], kegs: [] });
        join([him], more);
      } else {
        const T = pick(ROOMS),
          m = rnd() < 0.5,
          Q = X.scene(m ? mirror(T) : T),
          h = t >= 5 && q?.house;
        for (const [y, c] of Q.at.R) Q.g[y][c] = pr.deep ? 2 : pr.rock || rnd() < 0.5 ? 1 : 0;
        him.c = Q.at.B[0][1] - (m ? 1 : 0); /* turned round, his mark is his right side */
        if (!h) Q.hatch = [];
        put(Q);
        join([him, ...(h?.by || []).map((k, i) => ({ k, r: 0, ...PAR.file, y: Q.at.Z[i][0], c: Q.at.Z[i][1] }))], { ...more, waves: h?.up ? [{ t: h.t || 2, ks: h.up.map(k => ({ k, ...PAR.file })) }] : [] });
      }
    }
    const n = o.packs,
      fk = o.fork ? Math.floor(rnd() * n) : -1;
    for (let i = 0; i < n; i++) {
      const T = i === fk ? (rnd() < 0.5 ? mirror(pick(FORK)) : pick(FORK)) : X.pickScene(rnd, land, used),
        dry = r => [...r].map(ch => (typeof ch === 'string' ? !'#~K'.includes(ch) : ch !== 1 && ch !== 2)),
        up = rows.length && dry(rows[rows.length - 1]),
        down = dry(T[0]);
      if (up && !(up.every((v, c) => !v || down[c]) || up.filter((v, c) => v && down[c]).length > 1)) rows.push(Array(w).fill(0)); /* a row of open ground where two scenes would not meet */
      const y0 = rows.length,
        Q = X.plain(X.scene(T, y0), o.sets || o.early ? 1 : t);
      if (o.sets) Q.hatch = [];
      put(Q);
      let P;
      if (o.sets) {
        // a lesson: few, and where they can be seen
        const s = o.sets[Math.min(o.sets.length - 1, n - 1 - i)],
          k = s.k.slice(),
          big = k.map((q, j) => [FOES[q].w, j]).sort((a, b) => b[0] - a[0])[0][1];
        [k[0], k[big]] = [k[big], k[0]];
        const one = q => ({ k: q });
        P = { n: s.n, C: one(k[0]), B: [], F: k.slice(1).filter(q => ROLE(q) !== 'S').map(one), S: k.slice(1).filter(q => ROLE(q) === 'S').map(one), L: [], waves: [] };
        if (Q.at.F && Q.at.C) Q.at.C = [Q.at.F.shift()]; /* nobody far at the back on a first map */
      } else P = X.company(rnd, t, { spoil: i === fk ? null : o.spoil, early: o.early, full: o.danger?.full || o.more, second: o.danger?.second, not: names });
      names.push(P.n);
      const mem = X.seat(Q, P, rnd, y0),
        r = !o.sets && t >= 2 && rnd() < 0.35 + t * 0.02 ? 1 : 0;
      if (r) {
        mem[0].r = r;
        mem[0].tr = pick(Object.keys(TRAITS));
        if (mem[0].cap) mem[0].x = 1.1;
      }
      if (rv === i) mem[0] = { ...mem[0], k: o.rival, r: 0, tr: null, x: 1, bx: 1 };
      join(mem, { name: P.n, d: P.d, order: P.order, act: P.act, waves: P.waves });
      if (i === fk) {
        const at = { C: Q.at.M, F: [...(Q.at.Z || []), ...(Q.at.Q || [])] },
          ks = X.band(rnd, t, 3 + t * 0.05).map(k => ({ k, ...part(k) })),
          mem = X.seat({ ...Q, at }, { C: ks[0], B: [], F: ks.slice(1, 5), S: [], L: [] }, rnd, y0);
        mem[0].r = 2;
        mem[0].tr = pick(Object.keys(TRAITS));
        const H = join(mem, { opt: 1, name: 'The locked room' });
        for (const s of Q.things) things.push({ ...s, pk: H.i });
      }
    }
    for (let i = 0; i < 3; i++) rows.push(Array(w).fill(0));
    const h = rows.length;
    return {
      h,
      w,
      rows: ROWS,
      g: rows,
      packs,
      things,
      hatch,
      kegs,
      land,
      mend: T10.mend,
      top: Math.max(0, h - ROWS),
      me: [h - 2, 4],
      gate: -1,
      tier: t,
      weak: o.weak ? 1 : 0,
      d: o.danger || {},
      L: o.L ?? X.life(t),
      B: o.B ?? X.blow(t),
      names: o.names,
      ...(o.early || o.sets ? { early: 1 } : {}),
      ...(o.room ? { aim: o.room.aim } : {})
    };
  };
  X.tune = { life: 1, blow: 1 };
  /* five tiers to learn in, then so much a tier for good */ X.curve = (t, a, b, g) => (t < 5 ? a * Math.pow(b / a, (t - 1) / 4) : b * Math.pow(g, t - 5));
  // from T10.steep.from to steep.to they grow by so much on top. A working place gives as much back (WORKS): who has none falls behind
  const steep = (t, k) => 1 + (T10.steep[k] - 1) * Math.min(1, Math.max(0, (t - T10.steep.from) / (T10.steep.to - T10.steep.from)));
  // hump (blows) and humpL (life): a figure for a tier on top of the curve, so that tiers 4 to 9 are a slope and not a step. Whole tiers only: the floors of the way down lie between them and have an ease of their own
  X.life = t => X.curve(t, T10.lifeAt1, T10.lifeAt5, T10.growL) * steep(t, 'life') * X.tune.life * (T10.humpL[t] || 1);
  X.blow = t => X.curve(t, T10.blowAt1, T10.blowAt5, T10.growB) * steep(t, 'blow') * X.tune.blow * (T10.hump[t] || 1);
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./fight.js'), SHORE };
