'use strict';
// GRAVETIDE 10: the way down. A drowned street under the marsh that has no end: one room a floor, everybody in it awake, one life, powers that bend the rules, and a rope at every third floor. No screen in here. Loaded after open.js.
// A run is one Run with map.down whose board changes (FT.enter). What the run knows is R.way, plain, so that it is written down with the fight: { n floor, pw powers, bag, ropes, won, door, ask }.
// ask is the question to be answered before anything goes on: { k: 'door', L } two doors, or { k: 'rope', n, got } a landing.
//   h.down  { v, deep, had {prize: 1}, prz [{ id, n, pw }], deal [powers], runs, falls, seen {floor: 1}, keeps {floor: 1} }   what a character keeps
if (typeof module !== 'undefined') Object.assign(globalThis, require('./endgame.js'), require('./hints.js'), require('./open.js'), require('./engine.js'));
const DOWN = (() => {
  // toll: the share of your life the cold takes at every door. rest, mend: what a landing and a Rest door give back. tier(n): how strong floor n is.
  // most: powers at once; one more takes the place of the first
  const X = {},
    K = (X.K = {
      most: 5,
      step: 3,
      deal: 4,
      first: 2,
      toll: 0.1,
      rest: 0.1,
      mend: 0.25,
      fair: 16,
      top: 6, // floor 16 is an even match for a finished build. Below it strength nearly stands still and dangers pile up, one more every landing, until there are six; only then do they grow again
      tier: n => (n <= 16 ? 4 + (n - 1) * 1.1 : 20.5 + (n - 16) * 0.25 + Math.max(0, n - 33) * 0.5),
      big: n => Math.max(0, Math.floor((n - 6) / 7)), // so many more in a company
      even: 13, // up to this strength a blow is what it is on a chart. After it blows grow by soft a tier, no faster than your own life does: an ordinary one takes about two thirds of a full life at the strength shown, and no more
      soft: 1.1,
      foot: 0.85, // the life and the blows of a company behind a door, as a share of what it has on a chart: down here nothing is mended after a fight
      fist: 0.72,
      key: 0.42, // a keeper's life and blows. On a chart a boss has T10.bossL times his life since 13.0; down here, where nothing is mended, he has less of it
      keyb: 0.9,
      ease: n => Math.min(1, 0.76 + n * 0.024), // up to floor 10 all of them hit a little softer, and a keeper has a little less life: those floors are for whoever has just seen the street open
      xp: 0.35,
      dare: 1.6 // he is offered the deepest start whose first floor is no more than this above his own strength. Landings lie 3.3 tiers apart, so the first floor is between a little easy and just Hard. Measured: studio/fourteen/tools/street.js
    });
  X.isKeeper = n => n > 0 && n % K.step === 0;
  X.isLanding = n => n % K.step === 0;
  X.tier = n => Math.max(1, Math.round(K.tier(n)));
  // their life and their blows go up floor by floor, not in the steps of the number that is shown
  X.life = n => SHORE.life(K.tier(n));
  X.blow = n => SHORE.blow(Math.min(K.even, K.tier(n))) * Math.pow(K.soft, Math.max(0, K.tier(n) - K.even));
  X.FLOORS = [
    'There is a street down here, with the lamps still on their brackets.',
    'There is a row of doors, each with a number and a boot scraper.',
    'There is a wooden box under every lamp, for somebody short to stand on.',
    'The bakery is open, and there is bread in the window.',
    'The mud has been raked into straight lines.',
    'You can still hear the bell, from above.',
    'Somebody has chalked the depth on the wall, and the date, five years ago.',
    'The clerk\u2019s chalk again: \u201cLamps lit further down. Somebody is minding them.\u201d',
    'There are stairs, cut by hand, with a rope for a rail.',
    'Eleven men have cut their initials here. The last is T. P.',
    'A council notice: double wages below this step, paid in silver.',
    'The bottom step is broken through, and there is no floor under it.',
    'The street starts again. These houses came down with the water.',
    'The tables are laid for the evening of the flood.',
    'Eleven chairs are set out round a table. Ten have been pushed in.',
    'Somebody has left a coat here, folded, on the eleventh chair. It is newly mended.',
    'Two cups on the step, side by side, both empty.',
    'The clerk\u2019s chalk: \u201cFound T. One more to find, so I am going on.\u201d',
    'A small brown coat on a nail, hung up out of the wet.',
    'The twentieth lamp, outside old Mrs Harker\u2019s. Her daughter never reached it. It is lit.',
    'Chalk marks, low on the wall, one for each person. One is not crossed off.',
    'A box is being dragged along the floor below.',
    'The lamp here is still warm from somebody\u2019s hand.',
    'A boy is standing on the box, trimming the wick. \u201cThere\u2019s still one out,\u201d he says.'
  ];
  X.MORE = [
    'The lamp here is out, so you light it.',
    'A table laid for six, with the chairs pulled out.',
    'Somebody is scrubbing a doorstep further down. You can hear the brush.',
    'A shop with its blind up and the till open.',
    'A row of boots by a door, cleaned and left to dry.',
    'A schoolroom. The date on the board is the day of the flood.',
    'A candle in a window, and the bed turned down.',
    'More steps, and they have been swept.'
  ];
  // two lines a floor for the first twelve, the later one first, so that whoever gets to the twelfth finds the boy. '' once both have been read
  X.line = (h, n) => {
    const s = X.state(h).seen[n] || 0;
    return s > 1 || (n > 12 && s) ? '' : n > 12 ? X.MORE[(n * 5) % X.MORE.length] : X.FLOORS[n * 2 - 1 - s];
  };
  // who keeps each third floor: bosses the player knows, in the order of the story, the Bellringer last before the boy on floor 12, and after the last they come round again
  const KEEP = (X.KEEP = [
    ['b_witch', 'She bakes for the whole street every morning, and nobody comes.'],
    ['b_moth', 'She has kept the sick house open. All the beds are empty.'],
    ['b_dredge', 'It was hired to clear the harbour, and has dug its way down here.'],
    ['b_brute', 'He came down to look for the boy. He has been one floor behind him ever since.'],
    ['b_council', 'They are meeting to decide what caused the flood.'],
    ['b_wheel', 'It came down with the water, and the miller with it.'],
    ['b_saint', 'He blessed the stairs on the day they were opened.'],
    ['b_crab', 'He has found a bigger ship.']
  ]);
  X.keeperOf = n => {
    const i = n / K.step - 1,
      k = KEEP[i % KEEP.length];
    return { boss: k[0], say: i < KEEP.length ? k[1] : '' };
  };
  const rn = () => GEAR.rng(),
    ra = L => L[Math.floor(rn() * L.length)],
    mix = L => {
      for (let i = L.length - 1; i > 0; i--) {
        const j = Math.floor(rn() * (i + 1));
        [L[i], L[j]] = [L[j], L[i]];
      }
      return L;
    },
    clampD = (v, a, b) => Math.max(a, Math.min(b, v));

  // ================= powers: RULES with pw (fight_data.js) =================
  X.POW = Object.fromEntries(
    Object.keys(RULES)
      .filter(k => RULES[k].pw)
      .map(k => [k, RULES[k]])
  );
  X.say = k => ruleText(k, (s, n) => (s && typeof P0 !== 'undefined' && P0?.K ? FT.sc({ K: P0.K }, s, n) : n));
  // ================= below floor 16: dangers that break a habit. Which ones wait where is settled for each character and never changes, so that he can go home, change his build and come back =================
  // d: a flag of the place (fight.js dng), r: a rule on you, neither: done by MODE.down below
  X.DEEPS = {
    wet: { n: 'Wet Ground', t: 'No Guard stays overnight. Guard cards give a quarter more', r: 'd_wet' },
    drift: { n: 'Undertow', t: 'After the monsters, everybody is carried one square. The arrows show which way' },
    shy: { n: 'Keeping Away', t: 'After their turn, whoever stands next to you backs off two squares. Not a keeper' },
    once: { n: 'Butterfingers', t: 'You cannot play the same card twice in a turn', r: 'd_once' },
    boots: { n: 'Rubber Boots', t: 'Nobody can be shoved or dragged more than one square', d: 1 },
    proof: { n: 'Strong Stomach', t: 'Burn, Poison and Bleed on them fall by half each turn', d: 1 },
    still: { n: 'Dead Calm', t: 'No square is free, not even before your first card. The first turn of a fight you have 1 breath more', r: 'd_still' },
    numb: { n: 'Numb Fingers', t: 'You draw a card less each turn, and begin each fight with a little Guard', r: 'd_numb' }
  };
  X.count = n => (n <= K.fair ? 0 : Math.min(K.top, Math.ceil(n / K.step) - Math.floor(K.fair / K.step)));
  const hash = s => {
    let a = 2166136261;
    for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
    return () => {
      a = (Math.imul(a ^ (a >>> 15), 2246822507) + 0x9e3779b9) | 0;
      return ((a ^ (a >>> 13)) >>> 0) / 4294967296;
    };
  };
  X.deeps = (h, n) => {
    const k = X.count(n);
    if (!k) return [];
    const f = hash((h.hid || h.name || 'x') + ':' + Math.ceil(n / K.step)),
      L = Object.keys(X.DEEPS);
    for (let i = 0; i < 9; i++) f();
    for (let i = L.length - 1; i > 0; i--) {
      const j = Math.floor(f() * (i + 1));
      [L[i], L[j]] = [L[j], L[i]];
    }
    return L.slice(0, k);
  };
  // ================= whose floor it is: a build is its great stones, and has a name =================
  X.build_ = h => {
    const G = GEAR.TREE.filter(q => q.k === 'great' && h.tree.includes(q.id))
        .map(q => q.r)
        .sort(),
      wear = Object.values(h.gear)
        .filter(it => it && it.r > 2)
        .map(GEAR.itemName);
    return {
      k: h.cls + ':' + G.join('+'),
      n: G.length
        ? G.slice(0, 2)
            .map(r => RULES[r].n)
            .join(' and ') + (G.length > 2 ? ` and ${G.length - 2} more` : '')
        : 'No great stone',
      w: wear.slice(0, 4)
    };
  };
  const markBuild = (h, n) => {
    const d = X.state(h),
      b = X.build_(h),
      o = d.builds.find(q => q.k === b.k);
    if (o && o.f >= n) return 0;
    const was = o ? o.f : 0;
    if (o) Object.assign(o, b, { f: n });
    else d.builds.push({ ...b, f: n });
    d.builds.sort((a, q) => q.f - a.f);
    d.builds.splice(12);
    return was || 1;
  };
  X.best = h => {
    const k = X.build_(h).k;
    return X.state(h).builds.find(q => q.k === k)?.f || 0;
  };
  // is there anything for it to bend
  const own = h => h.cls === 'binder' || !!h.hand;
  X.fit = (h, id) => !!X.POW[id] && (id !== 'p_crew' || own(h)) && (id !== 'p_twice' || h.deck.some(k => CARDS[k].fx || CARDS[k].fire));
  const pool = (h, not = []) => mix(Object.keys(X.POW).filter(k => !not.includes(k) && X.fit(h, k)));

  // ================= prizes =================
  X.PRIZES = {
    keep: { n: 'Keepsake', at: 3, d: 'Takes one power from this run and gives it to one chart.' },
    nail: { n: 'Keel Nail', at: 6, d: 'Raises an item past the highest tier you have won. The deeper it was found, the higher.' },
    pen: { n: 'Pilot\u2019s Pen', at: 6, d: 'Strikes out one danger on a chart and writes in another you choose.' },
    sail: { n: 'Second Sailing', at: 9, d: 'Win the chart it is on, and the chart comes back to you once.' },
    chisel: { n: 'Cold Chisel', at: 9, d: 'Changes the card line of a found item for one you choose.' },
    bell: { n: 'Bell Bronze', at: 18, deep: 1, d: 'Makes one item out of two Named ones of the same kind. It keeps the rules of both.' },
    named: { n: 'A Named item', at: 18, deep: 1, d: 'One of two. You choose when you are home.' }
  };
  const PR = Object.keys(X.PRIZES).filter(k => !X.PRIZES[k].deep);
  // what the landing on floor n pays: the first never had that is no deeper than this floor, else one you know
  const prizeAt = (h, n, bag) => {
    const d = X.state(h),
      has = k => d.had[k] || bag.some(b => b.id === k),
      id = PR.find(k => !has(k) && X.PRIZES[k].at <= n),
      L = PR.filter(has);
    return { id: id || (L.length ? ra(L) : 'keep'), n, ...(id ? { first: 1 } : {}) };
  };

  // from floor 18 every landing also pays bell bronze, and one of two Named items: those he has not got, if there are any
  const deepPay = (h, n, bag) => {
    if (n < X.PRIZES.bell.at) return [];
    const has = new Set([...h.bag, ...Object.values(h.gear)].flatMap(it => (it ? [it.u, it.u2] : [])).concat([...X.state(h).prz, ...bag].flatMap(z => z.L || []))),
      all = Object.values(GEAR.NAMED)
        .filter(q => GEAR.forWhom(q, h.cls))
        .map(q => q.i),
      A = mix(all.filter(i => !has.has(i))),
      B = mix(all.filter(i => has.has(i)));
    const kd = i => GEAR.BASE[GEAR.NAMED[i].b][1],
      worn = new Set(
        Object.values(h.gear)
          .filter(it => GEAR.canBlend(it))
          .map(it => GEAR.kind(it))
      ),
      all_ = [...A, ...B],
      one = all_.find(i => worn.has(kd(i))) ?? all_[0],
      two = all_.find(i => i !== one && kd(i) !== kd(one)) ?? all_.find(i => i !== one);
    /* the first would go into something Named he wears, the second is for another place */ return [
      { id: 'bell', n },
      { id: 'named', n, L: [one, two].filter(i => i != null) }
    ];
  };
  // what the next rope gives, said before he stakes the bag for it. n: its floor, k: how many in all, sure: those it is certain to be, the never had first, more: how many of those he knows, at random
  X.offer = R => {
    const W = R.way,
      n = (Math.floor(W.n / K.step) + 1) * K.step,
      k = W.ropes + 1 + W.more,
      had = X.state(R.h).had,
      sure = PR.filter(id => !had[id] && !W.bag.some(b => b.id === id) && X.PRIZES[id].at <= n).slice(0, k),
      deep = n >= X.PRIZES.bell.at ? ['bell', 'named'] : [];
    return { n, k: k + deep.length, sure: [...sure, ...deep], more: k - sure.length };
  };
  // ================= what is remembered =================
  const fresh = () => ({ v: 10, deep: 0, had: {}, prz: [], deal: null, runs: 0, falls: 0, seen: {}, keeps: {}, bell: 0, builds: [] }),
    Ob = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
    num = (v, a, b) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.floor(v))) : a);
  X.state = h => {
    if (!h.down || h.down.v !== 10) h.down = fresh();
    const d = h.down;
    d.bell ??= 0;
    d.builds ??= [];
    return d;
  };
  X.mend = h => {
    if (h.down == null) return;
    const d = Ob(h.down);
    if (d.v !== 10) {
      h.down = null;
      return;
    }
    const keys = o =>
        Object.fromEntries(
          Object.keys(Ob(o))
            .filter(k => +k > 0 && +k < 1000)
            .map(k => [k, o[k] > 1 ? 2 : 1])
        ),
      had = Ob(d.had);
    h.down = {
      v: 10,
      deep: num(d.deep, 0, 999),
      had: Object.fromEntries(Object.keys(X.PRIZES).filter(k => had[k] || (k === 'bell' && num(d.bell, 0, 999) > 0)).map(k => [k, 1])), // bell and named are written down since 14.0
      prz: (Array.isArray(d.prz) ? d.prz : [])
        .filter(z => z && Object.hasOwn(X.PRIZES, z.id) && Number.isFinite(z.n))
        .slice(0, 60)
        .map(z => ({
          id: z.id,
          n: num(z.n, 1, 999),
          ...(z.id === 'keep' ? { pw: (Array.isArray(z.pw) ? z.pw : []).filter(p => Object.hasOwn(X.POW, p)) } : {}),
          ...(z.id === 'named' ? { L: (Array.isArray(z.L) ? z.L : []).filter(i => GEAR.NAMED[i]).slice(0, 2) } : {})
        }))
        .filter(z => z.id !== 'bell' && (z.id !== 'named' || z.L.length)),
      deal: Array.isArray(d.deal) && d.deal.every(p => Object.hasOwn(X.POW, p)) ? [...new Set(d.deal)].slice(0, K.deal) : null,
      runs: num(d.runs, 0, 1e9),
      falls: num(d.falls, 0, 1e9),
      seen: keys(d.seen),
      keeps: keys(d.keeps),
      bell: num(d.bell, 0, 999),
      builds: (Array.isArray(d.builds) ? d.builds : [])
        .filter(b => b && typeof b.k === 'string' && typeof b.n === 'string' && Number.isFinite(b.f))
        .slice(0, 12)
        .map(b => ({ k: b.k.slice(0, 200), n: b.n.slice(0, 80), f: num(b.f, 1, 999), w: (Array.isArray(b.w) ? b.w : []).filter(x => typeof x === 'string').slice(0, 4) }))
    };
    for (const z of h.down.prz) if (z.id === 'keep' && !z.pw.length) z.pw = ['p_pair'];
  };
  X.mark = h => h.down?.deep || 0;
  X.opens = h => (OPEN.opens(h) && OPEN.dry(h, 'marsh', 'stair')) || X.mark(h) > 0;
  // landings the rope reaches: those he has stood on, except the deepest, and those whose next floor would not kill him. How far down he dares to begin is his to say
  X.landings = h => {
    const o = [0];
    for (let n = K.step; n <= 60 && (n <= X.mark(h) - K.step || MIGHT.word(h, X.tier(n + 1)).k <= 3); n += K.step) o.push(n);
    return o;
  };
  // where he is offered to start, on the very first run as well: as deep as it can be without being hopeless. What lies above is not lost: a rope gives the prizes of the floors over it first
  X.from = h =>
    X.landings(h)
      .filter(n => K.tier(n + 1) - MIGHT.s(h) <= K.dare)
      .pop() || 0;
  // the powers dealt for the next run stay until a floor is won, so that nobody goes in and out for better ones
  X.deal = h => {
    const d = X.state(h);
    if (d.deal?.filter(k => X.fit(h, k)).length >= K.first) return (d.deal = d.deal.filter(k => X.fit(h, k)));
    return (d.deal = pool(h).slice(0, K.deal));
  };

  // ================= a run =================
  X.map = () => ({
    id: 'down',
    down: 1,
    n: 'The way down',
    place: 'The way down',
    ep: '',
    tier: 1,
    s: 1,
    bio: 2,
    look: 8,
    bossN: null,
    boss: null,
    danger: {},
    dn: 0,
    rules: {},
    up: 0,
    odd: 1
  });
  // from: the landing. take: two of the powers dealt
  X.start = (h, from, take) => {
    const d = X.state(h),
      L = X.landings(h),
      D = X.deal(h);
    d.runs++;
    return {
      ...X.map(),
      from: L.includes(from) ? from : 0,
      take: [...new Set((take || []).filter(k => D.includes(k)))].concat(D.filter(k => !(take || []).includes(k))).slice(0, K.first)
    };
  };
  X.is = R => !!R?.map?.down;
  const KROOM = '.........,.........,#.......#,.........,..#...#..,.........,.K.....K.,.........,.........,.........'.split(',');
  // where you come in: the middle of the last row but one, or the nearest free square to it if something is there
  const stand = Q => {
    const y0 = T10.rows - 2,
      c0 = T10.cols >> 1,
      L = [];
    Q.g.forEach((r, y) => r.forEach((v, c) => y >= y0 - 1 && !v && !(Q.kegs || []).concat(Q.hatch || []).some(k => k[0] === y && k[1] === c) && L.push([y, c])));
    const d = p => Math.abs(p[0] - y0) + Math.abs(p[1] - c0);
    return L.sort((a, b) => d(a) - d(b))[0] || [y0, c0];
  };
  // T: rows of a scene (shore10.js), Q: the same read already
  const room = (h, n, T, mem, more = {}, Q = SHORE.scene(T)) => {
    const t = X.tier(n);
    return {
      h: T10.rows,
      w: T10.cols,
      rows: T10.rows,
      fixed: 1,
      g: Q.g,
      hatch: Q.hatch,
      kegs: Q.kegs,
      packs: [{ i: 0, mem, waves: [], y0: 0, y1: 2, ...more }],
      things: [],
      top: 0,
      me: stand(Q),
      gate: -1,
      tier: t,
      weak: 0,
      d: {},
      L: X.life(n),
      B: X.blow(n),
      aim: { k: 'down' }
    };
  };
  // the ground of a floor: the street itself every other time, and between that the kinds of ground of the charts. None comes again until nearly all of its kind have been. W.sc: those he has seen, [kind, number]
  const place = W => {
    const all = W.sc || [],
      was = all[all.length - 1]?.[0],
      land = was !== 'street' && (was || rn() < 0.5) ? 'street' : ra(SHORE.LANDK.filter(k => !all.slice(-4).some(q => q[0] === k))),
      A = SHORE.LANDS[land].T,
      not = new Set(all.filter(q => q[0] === land).slice(2 - A.length).map(q => A[q[1]]));
    const old = new Set(not),
      T = SHORE.pickScene(rn, land, not);
    W.sc = [...all, [land, A.findIndex(q => not.has(q) && !old.has(q))]].slice(-40);
    return T;
  };
  const HALL = Array(T10.rows).fill('.'.repeat(T10.cols));
  X.build = R => {
    const M = R.map;
    R.way = { n: M.from, from: M.from, pw: M.take.slice(), bag: [], ropes: 0, won: 0, more: 0, best: X.mark(R.h), door: null, ask: null };
    R.kit();
    const w = room(R.h, M.from + 1, HALL, []);
    w.packs = [];
    R.way.ask = { k: 'door', L: doors(R, 1) };
    return w;
  };
  const WAYS = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1]
    ],
    deepIn = (S, k) => S.aim?.deep?.includes(k);
  X.drift = S => (S.aim?.k === 'down' && deepIn(S, 'drift') && !S.quiet && !S.over ? WAYS[(S.turn - 1 + 4) % 4] : null);
  FT.MODE.down = {
    // a boss down here is not the end of anything: whoever he called goes with him
    boss(S, u) {
      for (const e of FT.awake(S))
        if (e !== u && e.hp > 0) {
          e.hp = 0;
          FT.tell(S, { t: 'flee', id: e.id });
        }
      S.waves = [];
      S.clear = 1;
      return 1;
    },
    end(S) {
      if (S.over || S.clear) return;
      const free = (y, c) => !FT.wall(S, y, c) && !FT.wet(S, y, c) && !FT.at(S, y, c);
      if (deepIn(S, 'shy'))
        for (const e of FT.awake(S)) {
          if (e.boss || e.s === 2 || FT.gap(e, S.me) > 1 || (!e.mv && !FT.D(e).mv) || FT.froze(e)) continue;
          for (let i = 0; i < 2 && e.hp > 0 && !S.over; i++) {
            const q = WAYS.map(([a, b]) => [e.y + a, e.c + b])
              .filter(p => free(...p))
              .map(p => [Math.abs(p[0] - S.me.y) + Math.abs(p[1] - S.me.c), p])
              .filter(p => p[0] > Math.abs(e.y - S.me.y) + Math.abs(e.c - S.me.c))
              .sort((a, b) => b[0] - a[0])[0];
            if (!q) break;
            FT.shift(S, e, ...q[1], 'walk');
          }
        }
      const w = X.drift(S);
      if (!w || S.over) return; // those furthest along go first, so that nobody is in the way of who follows
      for (const u of [S.me, ...S.pals.filter(p => !p.thing), ...S.foes]
        .filter(u => u.hp > 0 && !u.slp && u.s !== 2)
        .sort((a, b) => (b.y - a.y) * w[0] + (b.c - a.c) * w[1])) {
        if (S.over) return;
        if (u.hp > 0 && free(u.y + w[0], u.c + w[1])) FT.shift(S, u, u.y + w[0], u.c + w[1], 'drag');
      }
    }
  };
  // two doors, never the same gift. What waits behind each is on it: the better the gift, the worse the company
  // o: which place in a scene he takes, late: he comes up later, in so many turns
  const company = (n, hard) => {
    const t = X.tier(n),
      P = SHORE.company(rn, t, { big: K.big(n) + (hard ? 2 : 0), second: n > 20 }),
      own = m => ({ ...m, x: +((m.x || 1) * K.foot).toFixed(3), bx: +((m.bx || 1) * K.fist * K.ease(n)).toFixed(3) }),
      L = ['C', 'B', 'F', 'S', 'L'].flatMap(o => [P[o]].flat().map(m => ({ ...own(m), o })));
    if (hard) {
      L[0].r = 1;
      L[0].tr = ra(Object.keys(TRAITS));
    }
    return { L: [...L, ...P.waves.flatMap(w => w.ks.map(m => ({ ...own(m), late: w.t })))], name: P.n, d: P.d, order: P.order };
  };
  const doors = (R, start) => {
    const h = R.h,
      W = R.way,
      n = W.n + 1,
      life = start ? 1 : R.S.me.hp / R.S.me.max;
    if (X.isKeeper(n)) {
      const A = X.keeperOf(n),
        first = !X.state(h).keeps[n],
        one = { n, boss: A.boss, say: first ? A.say : '' };
      if (first) return [one];
      return [one, { n, boss: ra(KEEP.filter(k => k[0] !== A.boss))[0], say: '' }];
    }
    let have = pool(h, [...W.pw, ...(W.no || [])]);
    if (!have.length) {
      W.no = [];
      have = pool(h, W.pw);
    }
    /* what you have turned down is not held out to you again while there is anything else */ const pow = () => {
        const id = have.shift();
        return id ? { k: 'power', id } : { k: 'prize' };
      },
      a = pow(),
      b = life < 0.6 ? { k: 'life' } : rn() < 0.4 && !W.more ? { k: 'prize' } : life < 0.9 || rn() < 0.5 ? { k: 'life' } : pow(),
      same = a.k === b.k,
      i = rn() < 0.5 ? 1 : 0,
      L = [a, b].map((g, j) => {
        const hard = same ? j === 0 : g.k !== 'life';
        return { n, gift: g, hard: hard ? 1 : 0, ...company(n, hard) };
      });
    return i ? L.reverse() : L;
  };
  X.toll = R => Math.round(R.S.me.max * K.toll);
  // through door i: the cold, then the room
  X.enter = (R, i) => {
    const W = R.way,
      q = W.ask?.k === 'door' && W.ask.L[i];
    if (!q) return false;
    const S = R.S,
      h = R.h,
      n = q.n;
    for (const x of W.ask.L) if (x !== q && x.gift?.k === 'power') (W.no ??= []).push(x.gift.id);
    W.ask = null;
    W.door = q;
    W.n = n;
    const deep = X.deeps(h, n);
    W.deep = deep;
    R.map.rules = Object.fromEntries(deep.filter(k => X.DEEPS[k].r).map(k => [X.DEEPS[k].r, 1]));
    R.kit();
    S.me.hp = Math.max(1, S.me.hp - X.toll(R));
    R.map.tier = R.map.s = X.tier(n);
    R.map.n = `Floor ${n}`;
    let w;
    if (q.boss) w = room(h, n, KROOM, [{ k: q.boss, y: 0, c: 3 + Math.floor(rn() * 2), r: 0, x: K.key * K.ease(n), bx: K.keyb * K.ease(n) }], { boss: 1 });
    else {
      const T = place(R.way),
        Q = SHORE.scene(T),
        now = q.L.filter(m => !m.late),
        P = { C: null, B: [], F: [], S: [], L: [] };
      /* a door from before 12.0 only says who is behind it */
      for (const { o, late, ...m } of now) o === 'C' || (!o && !P.C) ? (P.C = m) : P[o || SHORE.ROLE(m.k)].push(m);
      const W = {};
      for (const { late, o, ...m } of q.L.filter(m => m.late)) (W[late] ??= { t: +late, ks: [] }).ks.push(m);
      w = room(h, n, T, SHORE.seat(Q, P, rn), { waves: Object.values(W), name: q.name || '', d: q.d, order: q.order || null }, Q);
    }
    w.d = Object.fromEntries(deep.map(k => [k, 1]));
    w.aim.deep = deep;
    R.w = w;
    R.past = [];
    R._a = null;
    R.n++;
    S.over = null;
    FT.enter(S, w);
    {
      const s = X.state(h).seen;
      s[n] = Math.min(2, (s[n] || 0) + 1);
    }
    return true;
  };
  // everybody in the room is down
  X.after = R => {
    const S = R.S,
      W = R.way;
    if (S.over || W.ask || !S.quiet || !W.door) return;
    const h = R.h,
      d = X.state(h),
      n = W.n,
      q = W.door,
      first = n > X.mark(h),
      t = R.map.tier;
    W.door = null;
    W.won++;
    d.deal = null;
    d.deep = Math.max(d.deep, n);
    if (markBuild(h, n)) W.mine = n;
    if (q.boss) d.keeps[n] = 1;
    W.xp = (W.xp || 0) + GEAR.xpOf(t, 0) * K.xp;
    const g = q.gift,
      m = S.me;
    if (g?.k === 'power') {
      if (W.pw.length >= K.most) W.pw.shift();
      W.pw.push(g.id);
      R.kit();
    }
    if (g?.k === 'life') m.hp = Math.min(m.max, m.hp + Math.round(m.max * K.mend));
    if (g?.k === 'prize') W.more++;
    S.ev.push({ t: 'floor', n, first, gift: g || null, keeper: q.boss || null });
    if (!X.isLanding(n)) {
      W.ask = { k: 'door', L: doors(R) };
      return;
    }
    m.hp = Math.min(m.max, m.hp + Math.round(m.max * K.rest));
    S.fl = Math.min(R.K.flasks, S.fl + 1);
    for (const p of S.pals) p.hp = p.max;
    if (R.K.hand?.k && !S.pals.some(p => p.id === 'p0')) FT.hands(S, 1);
    W.ropes++;
    const got = [];
    for (let i = 0; i < W.ropes + W.more; i++) {
      const z = prizeAt(h, n, W.bag);
      W.bag.push(z);
      got.push(z);
    }
    for (const z of deepPay(h, n, W.bag)) {
      W.bag.push(z);
      got.push(z);
    }
    W.more = 0;
    W.ask = { k: 'rope', n, got, first };
  };
  // at a landing: on down, or up by the rope with the bag
  X.stay = R => {
    if (R.ask?.k !== 'rope') return false;
    R.way.ask = { k: 'door', L: doors(R) };
    return true;
  };
  X.up = R => {
    if (R.ask?.k !== 'rope') return false;
    R.way.ask = null;
    R.S.over = 'up';
    return true;
  };
  X.giveUp = R => {
    if (R.S.over) return;
    R.way.ask = null;
    R.way.quit = 1;
    R.S.over = 'lost';
  };
  X.names = (q, L = q.L) => {
    const c = {};
    for (const m of L) c[m.k] = (c[m.k] || 0) + 1;
    return Object.entries(c).map(([k, n]) => ({
      k,
      n,
      s: n > 1 ? `${n} ${FOES[k].n.replace(/ch$/, 'che').replace(/man$/, 'men').replace(/x$/, 'xe')}${/man$/.test(FOES[k].n) ? '' : 's'}` : FOES[k].n
    }));
  };
  // a company as a door tells it: who leads it, who is there, who comes later, and the order with its figures. A door from before 12.0 has no captain and nobody late
  X.company = q => {
    const cap = q.L.find(m => m.cap) || null,
      n = q.n;
    return {
      cap: cap && { k: cap.k, n: FOES[cap.k].n },
      tr: q.L[0].tr ? { ...TRAITS[q.L[0].tr], k: q.L[0].k, who: FOES[q.L[0].k].n } : null,
      now: X.names(q, q.L.filter(m => !m.late && m !== cap)),
      late: X.names(q, q.L.filter(m => m.late)),
      order: Object.hasOwn(ORDERS, q.order || '') ? { k: q.order, n: ORDERS[q.order].n, d: orderText(q.order, { L: X.life(n), B: X.blow(n) }) } : null
    };
  };
  // how a fall stood: who was left, and how near it was
  X.left = R => {
    const L = FT.awake(R.S),
      b = L.find(e => e.boss);
    return b
      ? { boss: BOSS[b.k].n, pc: Math.max(1, Math.round((b.hp / b.max) * 100)) }
      : {
          n: L.length,
          pc: Math.round(
            (L.reduce((a, e) => a + e.hp, 0) /
              Math.max(
                1,
                L.reduce((a, e) => a + e.max, 0)
              )) *
              100
          ),
          one: L.length === 1 ? FOES[L[0].k].n : ''
        };
  };
  // home again: up with the bag, or hauled up without it. The mark stays, and so does what you learned
  X.settle = (h, R) => {
    const d = X.state(h),
      W = R.way,
      S = R.S,
      up = S.over === 'up',
      o = {
        up,
        quit: !!W.quit,
        n: W.n,
        from: W.from,
        won: W.won,
        turns: S.turns + S.turn,
        kills: S.kills,
        pw: W.pw.slice(),
        mark: X.mark(h),
        better: X.mark(h) > W.best,
        was: W.best,
        build: X.build_(h).n,
        mine: W.mine || 0,
        prizes: [],
        lost: [],
        news: []
      },
      l0 = h.lvl,
      x0 = h.xp / GEAR.need(h.lvl);
    if (!S.over) S.over = 'lost';
    gainXp(h, W.xp || 0);
    o.lv = { from: l0, x0, to: h.lvl, x1: h.xp / GEAR.need(h.lvl) };
    o.opens = h.opened || [];
    delete h.opened;
    h.st.kills += S.kills;
    h.st.turns += o.turns;
    if (up)
      for (const b of W.bag) {
        if (b.id === 'bell') {
          d.bell++;
          d.had.bell = 1;
          o.prizes.push(b);
          continue;
        }
        const z = { id: b.id, n: b.n, ...(b.id === 'keep' ? { pw: W.pw.slice() } : {}), ...(b.L ? { L: b.L.slice() } : {}) };
        d.prz.push(z);
        o.prizes.push(z);
        if (!d.had[b.id]) {
          d.had[b.id] = 1;
          o.news.push(b.id);
        }
      }
    else {
      o.lost = W.bag.slice();
      d.falls++;
      o.left = X.left(R);
    }
    h.last = Date.now();
    h.pending = null;
    o.deal = X.deal(h);
    return o;
  };

  // ================= using a prize =================
  X.onChart = id => id === 'keep' || id === 'pen' || id === 'sail';
  const card = it => it.l.findIndex(k => GEAR.PATCH[k]);
  X.nailT = (h, z) => Math.min(20, 8 + z.n, Math.max(1, h.maxTier || 1) + 4);
  X.whyNot = (h, z, t) => {
    if (!z || !X.PRIZES[z.id]) return 'You do not have that.';
    if (z.id === 'named') return h.bag.length >= BAG ? 'Your bag is full.' : '';
    if (!t) return 'There is nothing to use it on.';
    if (z.id === 'nail') return t.t >= X.nailT(h, z) ? 'It is as strong as that already.' : '';
    if (z.id === 'chisel') return t.h || t.r !== 2 ? 'Only a found item of your own.' : card(t) < 0 ? 'It has no line that changes a card.' : '';
    if (t.free || EG.isSpecial(t)) return 'This run takes nothing with it.';
    if (z.id === 'keep') return t.kp ? 'It has a Keepsake already.' : '';
    if (z.id === 'sail') return t.sail ? 'It is already marked to come back.' : '';
    return t.m.length ? '' : 'Roll its dangers first.';
  };
  X.penCan = c => CHARTMODS.filter(M => !c.m.includes(M.id) && M.lvl <= Math.max(c.t, 1));
  X.chiselCan = (h, t) =>
    GEAR.linePool(
      h.cls,
      'rule',
      t.l.filter(k => GEAR.PATCH[k])
    ).filter(k => GEAR.PATCH[k] && GEAR.helps(h, k, t));
  // o: { pw } which power, { out, to } which danger goes and which comes, { to } which line
  X.use = (h, z, t, o = {}) => {
    const L = X.state(h).prz,
      i = L.indexOf(z);
    if (i < 0 || X.whyNot(h, z, t)) return false;
    if (z.id === 'keep') {
      if (!z.pw.includes(o.pw)) return false;
      t.kp = o.pw;
    } else if (z.id === 'sail') t.sail = 1;
    else if (z.id === 'pen') {
      if (!t.m.includes(o.out) || !X.penCan(t).some(M => M.id === o.to)) return false;
      t.m[t.m.indexOf(o.out)] = o.to;
    } else if (z.id === 'nail') t.t = X.nailT(h, z);
    else if (z.id === 'named') {
      if (!z.L.includes(o.u)) return false;
      h.bag.unshift({ ...GEAR.fit(h, GEAR.named(o.u, Math.max(1, h.maxTier || 1))), nw: 1 });
    } else {
      if (!X.chiselCan(h, t).includes(o.to)) return false;
      t.l[card(t)] = o.to;
    }
    L.splice(i, 1);
    return true;
  };
  // Second Sailing: the chart that was won comes back once (endgame.js settle)
  X.sailed = (h, M) => {
    const c = M.chart;
    if (!c?.sail || M.free) return null;
    const b = { ...c, id: nextId() };
    delete b.sail;
    delete b.s;
    delete b.kp;
    h.charts.push(b);
    return `${EG.chartName(b)}, tier ${b.t}, is back in your charts.`;
  };

  // ================= two Named items into one =================
  // the second is used up. Not a Kept one, not one that is blended already: everything would end in one item
  X.blendWith = (h, a) => (GEAR.canBlend(a) ? [...h.bag, ...Object.values(h.gear)].filter(b => b && b !== a && GEAR.canBlend(a, b)) : []);
  X.blend = (h, a, b) => {
    const d = X.state(h);
    if (d.bell < 1 || !X.blendWith(h, a).includes(b)) return false;
    Object.assign(a, GEAR.blended(a, b));
    const i = h.bag.indexOf(b);
    if (i >= 0) h.bag.splice(i, 1);
    else for (const sl in h.gear) if (h.gear[sl] === b) h.gear[sl] = null;
    d.bell--;
    return true;
  };

  // for the bots: the door with the better gift for the life he has, on while his life allows
  X.auto = (R, o = {}) => {
    const A = R.ask,
      l = R.S.me.hp / R.S.me.max;
    if (!A) return false;
    if (A.k === 'rope') return o.up && o.up(R) ? X.up(R) : X.stay(R);
    const v = q => (q.gift?.k === 'power' ? 2 : q.gift?.k === 'life' ? (1 - l) * 6 : 1) - (q.hard ? 1.5 - l : 0);
    return X.enter(R, A.L.length > 1 && v(A.L[1]) > v(A.L[0]) ? 1 : 0);
  };
  return X;
})();
if (typeof module !== 'undefined') {
  module.exports = { ...require('./hints.js'), OPEN, DOWN };
  globalThis.DOWN = DOWN;
}
