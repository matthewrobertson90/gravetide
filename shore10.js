'use strict';
// GRAVETIDE 10: what a shore looks like and who lies on it. Plain data out: X.lay(spec, rnd) gives the w that FT.begin takes. No fight rules here.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./fight.js'));
const SHORE = (() => {
  const X = {},
    T_ = s =>
      s
        .trim()
        .split(/\n\s*/)
        .map(l => l.trim().split(/\s+/));
  // . open  # rock  ~ deep water  z where one lies  L the leader  Z M the same for the hard side, $ a chest. Six rows, a pack never more than three deep
  const ON = (X.ON = T_(`....... ..~~... .zLz.#. ..z.z.. ....... .#.....
    ....... #.zLz.# ~..z..~ ....... ..#.... .......
    ~~...~~ .z.L.z. ...z... #.....# ....... .......
    ....... .zz.~~. .Lz.~~. ....... ..#.... .......
    .#...#. ..zLz.. .z...z. ~.....~ ....... ...#...
    ...~... .z.~.z. ..zLz.. ....... #.....# .......
    ....~~. .zL.~~. .zz.... ...#... ....... .......
    .~~.... .~zLz#. ...zz.. ....... .#..... .......
    ....... ~~zLz~~ ~.z.z.~ ....... ...#... .......
    ..###.. ..zLz.. ..z.z.. ~.....~ ....... .......
    .....#. .z.z... ..Lz... ....~~. .#..... .......
    ....... #zzLzz# ....... ..~.~.. ....... ...#...
    ....#.. .zzz... .#Lz... ....~~. ....... ..#....
    .~...~. .~zLz~. ..z.z.. .#...#. ....... .......
    ....... .zz.#.. .Lz.... ....#.. .~..... .~.....
    #..~..# .zz~zz. ...L... ....... ..#.#.. .......`));
  const FORK = (X.FORK = T_(`....... ...#... .zL#M$. .zz#ZZ. ...#Z.. ...#... ....... .......
    ....... ...#..~ .zz#MZ$ .L.#ZZ. .z.#... ...#... ....... .......`));
  const mirror = T => T.map(r => [...r].reverse().join(''));
  // who comes together. t: from which tier. each is a small picture of its own; s: how many bodies, more or less, by tier
  const SETS = (X.SETS = [
    { n: 'Slipway', t: 1, k: ['husk', 'husk', 'hound'] },
    { n: 'Two and a bow', t: 1, k: ['husk', 'archer', 'husk'] },
    { n: 'Swarm', t: 1, k: ['skitter', 'skitter', 'skitter', 'skitter', 'skitter', 'husk'] },
    { n: 'The Pack', t: 1, k: ['hound', 'hound', 'husk'] },
    { n: 'Rock Pool', t: 2, k: ['crab', 'husk', 'skitter', 'skitter'] },
    { n: 'Hook and curse', t: 3, k: ['whaler', 'acolyte', 'husk'] },
    { n: 'Curse and carry', t: 2, k: ['acolyte', 'husk', 'husk', 'hound'] },
    { n: 'Two curses', t: 2, k: ['acolyte', 'acolyte', 'hound'] },
    { n: 'Night Round', t: 2, k: ['lamplighter', 'husk', 'husk', 'hound'] },
    { n: 'Shield Wall', t: 3, k: ['crab', 'crab', 'archer', 'husk'] },
    { n: 'Big Man', t: 3, k: ['brute', 'hound', 'archer'] },
    { n: 'Whale Hunt', t: 3, k: ['whaler', 'hound', 'hound', 'husk'] },
    { n: 'Firing Line', t: 4, k: ['archer', 'archer', 'crab', 'husk'] },
    { n: 'Swarm and shepherd', t: 3, k: ['skitter', 'skitter', 'skitter', 'skitter', 'skitter', 'acolyte'] },
    { n: 'Procession', t: 5, k: ['brute', 'acolyte', 'husk', 'husk'] },
    { n: 'Boarding', t: 6, k: ['whaler', 'crab', 'lamplighter', 'hound', 'husk'] },
    { n: 'Two bells', t: 8, k: ['brute', 'whaler', 'lamplighter', 'hound'] },
    { n: 'Black Mass', t: 8, k: ['acolyte', 'acolyte', 'crab', 'hound', 'husk'] },
    // from here on: stage B's monsters
    { n: 'Net Loft', t: 3, k: ['netter', 'husk', 'husk', 'archer'], b: 1 },
    { n: 'Gas', t: 2, k: ['bloater', 'husk', 'husk', 'skitter', 'skitter'], b: 1 },
    { n: 'Night Watch', t: 2, k: ['wisp', 'husk', 'hound', 'husk'], b: 1 },
    { n: 'Market Day', t: 3, k: ['potter', 'husk', 'husk', 'hound'], b: 1 },
    { n: 'Low Water', t: 3, k: ['eels', 'eels', 'archer'], b: 1 },
    { n: 'Powder Store', t: 4, k: ['stoker', 'husk', 'husk', 'skitter', 'skitter'], b: 1 },
    { n: 'Choir Practice', t: 4, k: ['chorister', 'chorister', 'chorister', 'acolyte'], b: 1 },
    { n: 'Funeral', t: 5, k: ['bearer', 'husk', 'husk', 'hound'], b: 1 },
    { n: 'Sick Ward', t: 5, k: ['leech', 'wisp', 'husk', 'husk'], b: 1 },
    { n: 'Runaway', t: 4, k: ['cart', 'husk', 'hound', 'husk'], b: 1 },
    { n: 'Glass House', t: 5, k: ['ray', 'archer', 'husk'], b: 1 },
    { n: 'Reef', t: 5, k: ['buoy', 'skitter', 'skitter', 'husk', 'archer'], b: 1 },
    { n: 'Wake', t: 7, k: ['bearer', 'leech', 'potter', 'hound'], b: 1 },
    { n: 'Works outing', t: 7, k: ['stoker', 'cart', 'crab', 'husk'], b: 1 }
  ]);
  // from his third map on every second pack up to tier T10.spoilTo, and one in three after it (T10.spoil), is one that spoils what a class does by habit. They come in place of an ordinary pack, made up to the same weight.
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
      { n: 'Shell and harpoon', t: 3, k: ['crab', 'whaler'], wide: 1 }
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
  // the same weight as the pack it stands in for, the rest are Husks and Tidehounds
  X.spoil = (P, set) => {
    const w = L => L.reduce((a, k) => a + FOES[k].w, 0),
      ks = P.k.slice(),
      n = w(set.k);
    while (ks.length < 7 && w(ks) < n - 0.5) ks.push(ks.length % 2 ? 'hound' : 'husk');
    return { ...P, k: ks };
  };
  const WAVES = [
    ['husk', 'hound'],
    ['skitter', 'skitter', 'skitter'],
    ['husk', 'husk'],
    ['hound', 'hound'],
    ['archer', 'husk']
  ];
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
  X.full = 1; // 0: only the monsters of stage A
  // o: { tier, packs, boss, weak, hard: 0-1 how often a pack has more behind it, danger: {id: 1}, fork, L, B, sets }
  X.lay = (o, S) => {
    const rnd = () => FT.rnd(S),
      pick = a => a[Math.floor(rnd() * a.length)],
      t = o.tier,
      rows = [],
      packs = [],
      things = [],
      w = 7,
      used = new Set();
    const rv = o.rival ? Math.floor(rnd() * o.packs) : -1;
    const put = (T, f) => {
      const y0 = rows.length;
      T.forEach((r, i) => {
        rows.push([...r].map(ch => (ch === '#' ? 1 : ch === '~' ? 2 : 0)));
      });
      f && f(y0);
      return y0;
    };
    const cellsOf = (T, y0, chs) => {
      const o = [];
      T.forEach((r, y) =>
        [...r].forEach((ch, c) => {
          if (chs.includes(ch)) o.push([y0 + y, c, ch]);
        })
      );
      return o;
    };
    const people = (T, y0, chs, hard, i) => {
      const P = cellsOf(T, y0, chs),
        lead = P.find(p => 'LM'.includes(p[2])) || P[0],
        rest = FT.mix(
          S,
          P.filter(p => p !== lead)
        ),
        F = (o.sets || SETS).filter(s => s.t <= t && (t < 6 || s.t >= t - 9 || s.k.length > 4) && (X.full || !s.b) && !used.has(s.n)),
        set_ = pick(F.length ? F : SETS.filter(s => s.t <= t && (X.full || !s.b))),
        Z = o.spoil && SPOIL[o.spoil] && !hard && !o.sets && rnd() < T10.spoil[t > T10.spoilTo ? 1 : 0] ? SPOIL[o.spoil].filter(s => s.t <= t) : [],
        set = Z.length ? X.spoil(pick(Z), set_) : set_;
      used.add(set.n);
      let ks = [...set.k];
      if (t === 1 && o.first) ks = ks.slice(0, 2 + i);
      if (t >= 7) ks.push(pick(['husk', 'hound', 'skitter']));
      if (t >= 12 && rnd() < 0.6) ks.push(pick(['husk', 'hound', 'archer']));
      if (o.more || o.danger?.full) ks.push('husk');
      ks = ks.slice(0, 7);
      const big = ks.map((k, j) => [FOES[k].w, j]).sort((a, b) => b[0] - a[0])[0][1];
      [ks[0], ks[big]] = [ks[big], ks[0]];
      const spots = [lead, ...rest];
      while (spots.length < ks.length) {
        const a = spots[spots.length % Math.max(1, P.length)],
          q = [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0]
          ]
            .map(d => [a[0] + d[0], a[1] + d[1]])
            .find(q => rows[q[0]] && rows[q[0]][q[1]] === 0 && !spots.some(s => s[0] === q[0] && s[1] === q[1]) && q[0] >= y0 && q[0] <= y0 + 3);
        if (!q) break;
        spots.push(q);
      }
      if (set.wide) {
        for (let y = y0; y < y0 + 4; y++) for (let c = 0; c < w; c++) if (rows[y] && rows[y][c] === 0 && !spots.some(s => s[0] === y && s[1] === c)) spots.push([y, c]);
        const far = s => Math.min(...out.map(q => Math.max(Math.abs(q[0] - s[0]), Math.abs(q[1] - s[1])))),
          out = [spots.shift()];
        while (out.length < ks.length && spots.length) out.push(...spots.splice(spots.map(far).reduce((b, v, i, a) => (v > a[b] ? i : b), 0), 1));
        spots.splice(0, 99, ...out);
      }
      const mem = ks.slice(0, spots.length).map((k, j) => ({ k, y: spots[j][0], c: spots[j][1], r: 0 }));
      const r = hard ? 2 : t >= 2 && rnd() < 0.35 + t * 0.02 ? 1 : 0;
      if (r) {
        mem[0].r = r;
        mem[0].tr = pick(Object.keys(TRAITS));
      }
      mem[0].lead = 1;
      if (rv === i && !hard) {
        mem[0] = { ...mem[0], k: o.rival, r: 0, tr: null };
      }
      if (set.watch) mem[mem.length - 1].watch = 1;
      const ys = mem.map(m => m.y),
        waves =
          (o.danger?.second && !hard) || (!hard && !o.weak && t >= 3 && rnd() < (o.wave ?? 0.35)) ? [{ t: 3 + Math.floor(rnd() * 2), ks: pick(WAVES).slice() }] : [];
      packs.push({ i: packs.length, mem, waves, y0: Math.min(...ys), y1: Math.max(...ys), opt: hard ? 1 : 0, name: set.n });
    };
    // what stands at the far end in place of a boss (aims.js): eight rows, and who sleeps there
    if (o.room)
      put(o.room.rows, y0 => {
        packs.push({ i: 0, boss: 1, seat: 1, mem: o.room.mem.map(m => ({ r: 0, ...m, y: m.y + y0 })), waves: [], y0, y1: y0 + 2, name: o.room.k });
        things.push(...(o.room.things || []));
      });
    else if (o.boss)
      put(['.......', '.......', '.......', '.......', '.......', '.......', '.......'], y0 => {
        const n = 1 + Math.floor(rnd() * 3);
        for (let i = 0; i < n; i++) {
          const y = 2 + Math.floor(rnd() * 3),
            c = pick([0, 1, 5, 6]);
          rows[y0 + y][c] = rnd() < 0.5 ? 1 : 2;
        }
        const Q = BOSS[o.boss]?.room || {}; // on either side of him, a square away from the edge
        for (const [k, v] of [['rock', 1], ['deep', 2]]) for (let i = 0; i < (Q[k] || 0); i++) rows[y0 + 3 + Math.floor(rnd() * 2)][i % 2 ? 5 : 1] = v;
        packs.push({
          i: 0,
          boss: 1,
          mem: [{ k: o.boss, y: y0 + 1, c: 2 + Math.floor(rnd() * 2), r: 0, ...(o.bossx ? { x: o.bossx } : {}) }],
          waves: [],
          y0: y0 + 1,
          y1: y0 + 2,
          name: 'boss'
        });
      });
    const n = o.packs,
      fk = o.fork ? Math.floor(rnd() * n) : -1;
    for (let i = 0; i < n; i++) {
      let T = i === fk ? pick(FORK) : pick(ON.filter(T => !used.has(T.join())));
      used.add(T.join());
      if (rnd() < 0.5) T = mirror(T);
      const y0 = put(T);
      people(T, y0, 'zL', 0, n - 1 - i);
      if (i === fk) {
        people(T, y0, 'ZM', 1, i);
        const s = cellsOf(T, y0, '$')[0];
        if (s) things.push({ k: 'chest', y: s[0], c: s[1], pk: packs.length - 1 });
      }
    }
    put(['.......', '.......', '.......']);
    const h = rows.length;
    return {
      h,
      w,
      rows: 8,
      g: rows,
      packs,
      things,
      top: Math.max(0, h - 8),
      me: [h - 2, 3],
      gate: -1,
      tier: t,
      weak: o.weak ? 1 : 0,
      d: o.danger || {},
      L: o.L ?? X.life(t),
      B: o.B ?? X.blow(t),
      names: o.names,
      ...(o.room ? { aim: o.room.aim } : {})
    };
  };
  X.tune = { life: 1, blow: 1 };
  /* five tiers to learn in, then so much a tier for good */ X.curve = (t, a, b, g) => (t < 5 ? a * Math.pow(b / a, (t - 1) / 4) : b * Math.pow(g, t - 5));
  X.life = t => X.curve(t, T10.lifeAt1, T10.lifeAt5, T10.growL) * X.tune.life;
  X.blow = t => X.curve(t, T10.blowAt1, T10.blowAt5, T10.growB) * X.tune.blow * (T10.hump[t] || 1); // hump: where a habit without a thought won too long
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./fight.js'), SHORE };
