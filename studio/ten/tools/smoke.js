// Quick health check of the rules: every card, rig, line and Named item in some fight, snap and back, undo. node smoke.js
Object.assign(globalThis, require('../../../run10.js'));
const { acts, doit, seed, r, any, walkOn } = require('./bot.js');
const flat = S => {
  const go = v =>
    Array.isArray(v)
      ? v.map(go)
      : v && typeof v === 'object'
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .filter(k => v[k] != null)
              .map(k => [k, go(v[k])])
          )
        : v;
  return JSON.stringify(go({ ...S, K: 0, w: 0, ev: 0 }));
};
let bad = 0,
  fights = 0;
const did = {},
  seen_ = { pass: 0, store: 0, arc: 0 },
  act = (R, a) => {
    const ok = a[0] === 1 ? R.play(a[1], a[2]) : a[0] === 3 ? R.borrow() : a[0] === 4 ? R.hide(a[1]) : R.step(a[1], a[2]);
    if (ok && a[0] > 2) did[a[0] === 3 ? 'borrow' : 'hide'] = (did[a[0] === 3 ? 'borrow' : 'hide'] || 0) + 1;
    return ok;
  };
const say = m => {
  bad++;
  if (bad < 12) console.log('BAD', m);
};
const go = (h, M, nm) => {
  try {
    const R = new Run(h, M);
    seed(fights++);
    let g = 0;
    while (!R.over && g++ < 160) {
      const S = R.S;
      if (S.quiet) {
        const n = S.ev.length;
        if (!walkOn(S)) {
          say(nm + ' stuck');
          break;
        }
        R.touch();
      } else {
        const A = R.ahead(),
          L = acts(S, {});
        if (L.length && r() < 0.8) {
          const a = any(L),
            was = JSON.stringify({ ...S, K: 0, w: 0, ev: 0 });
          const ok = act(R, a);
          if (!ok) say(nm + ' refused ' + JSON.stringify(a));
          if (ok && R.canUndo && r() < 0.3) {
            R.undo();
            if (JSON.stringify({ ...R.S, K: 0, w: 0, ev: 0 }) !== was) say(nm + ' undo differs');
          }
        } else {
          const me = S.me.hp - R.ahead().me;
          R.end();
          if (Math.max(0, R.S.me.hp) !== me) say(nm + ' figure ' + me + ' was ' + R.S.me.hp);
        }
      }
      for (const u of [R.S.me, ...R.S.foes, ...R.S.pals])
        if (![u.hp, u.g, u.y, u.c].every(Number.isInteger)) {
          say(nm + ' not whole ' + JSON.stringify(u));
          return;
        }
      if (g % 40 === 0 && !R.over) {
        const Q = new Run(h, M, JSON.parse(JSON.stringify(R.snap())));
        if (flat(Q.S) !== flat(R.S)) say(nm + ' snap differs');
      }
      for (const e of R.S.ev)
        if (['paid', 'due'].includes(e.t) || (e.t === 'card' && e.hid) || (e.t === 'spawn' && e.trait)) {
          const k = e.trait ? 'raised ' + e.trait : e.t === 'card' ? 'hidden card played' : e.t;
          did[k] = (did[k] || 0) + 1;
        }
      for (const e of R.S.ev) if (e.t in seen_) seen_[e.t]++;
      R.S.ev.length = 0;
    }
  } catch (e) {
    say(nm + ' ' + e.stack.split('\n').slice(0, 3).join(' '));
  }
};
const B = Object.keys(BOSS),
  M = i => ({ tier: 1 + (i % 16), boss: B[i % B.length], packs: 1 + (i % 3), fork: i % 2, danger: {} });
let i = 0;
for (const cls of ['reaver', 'pyre', 'storm', 'stalker', 'binder']) {
  const base = d => {
      const h = GEAR.fresh(cls);
      h.lvl = 40;
      h.hand = cls === 'binder' ? null : Object.keys(HIRES)[i % 6];
      h.oaths[h.hand] = [Object.keys(OATHS)[i % 8], Object.keys(OATHS)[(i + 3) % 8]];
      h.deck = d;
      return h;
    },
    all = GEAR.cardsOf(cls, 50);
  for (const c of all) {
    const h = base([c, ...all.filter(x => x !== c).slice(i % 6, (i % 6) + 5)]);
    go(h, M(i++), cls + ' ' + c);
  }
  for (const k in RIGS) {
    const L = all.filter(c => RIGS[k].ok(CARDS[c])).slice(0, 6);
    if (!L.length) continue;
    const h = base(L);
    for (const c of L) h.rigs[c] = [k];
    go(h, M(i++), cls + ' rig ' + k);
  }
  for (const k of [...GEAR.linePool(cls, 'rule'), ...GEAR.linePool(cls, 'small')]) {
    const h = base([GEAR.PATCH[k].card, ...all.filter(x => x !== GEAR.PATCH[k].card).slice(0, 5)]);
    const it = GEAR.found(cls, 5, { kind: 'weapon' });
    it.l = [k];
    h.gear.weapon = it;
    go(h, M(i++), cls + ' line ' + k);
  }
  for (const u in GEAR.NAMED) {
    const n = GEAR.NAMED[u];
    if (n.cls && n.cls !== cls) continue;
    const h = base(all.slice(i % 5, (i % 5) + 6));
    h.gear.x = GEAR.named(u, 5);
    go(h, M(i++), cls + ' named ' + n.n);
  }
  for (const w of WARDS) {
    const h = base(all.slice(i % 5, (i % 5) + 6));
    h.tree.push(...GEAR.TREE.filter(n => n.w === w.id).map(n => n.id));
    go(h, M(i++), cls + ' ward ' + w.id);
  }
}
// every blend: two Named items of one slot in one, with a finished tree and rigs, and nobody may play for ever in one turn (acts in a turn are counted by a bot that plays whatever it can)
const B1 = (h, M, nm) => {
  go(h, M, nm);
  const R = new Run(h, M);
  seed(fights);
  let g = 0;
  while (R.quiet && !R.over && g++ < 60 && walkOn(R.S)) R.touch();
  for (let t = 0; t < 4 && !R.over && !R.quiet; t++) {
    let n = 0;
    while (!R.over && !R.quiet && n < 90) {
      const L = acts(R.S, { nostep: 1 });
      if (!L.length) break;
      const a = any(L);
      if (!act(R, a)) break;
      n++;
    }
    if (n >= 90) {
      say(nm + ' plays for ever in one turn');
      break;
    }
    if (!R.over && !R.quiet) R.end();
  }
};
if (!process.env.NOBLEND) {
  const N = Object.values(GEAR.NAMED),
    C5 = ['reaver', 'pyre', 'storm', 'stalker', 'binder'],
    P = require('./plans.js'),
    PL = Object.values(P);
  let pairs = 0;
  for (const a of N)
    for (const b of N) {
      const A = GEAR.named(a.i, 16),
        B_ = GEAR.named(b.i, 16);
      if (a.i >= b.i || !GEAR.canBlend(A, B_)) continue;
      const cs = C5.filter(c => GEAR.forWhom(a, c) && GEAR.forWhom(b, c));
      if (!cs.length) continue;
      const cls = cs[pairs % cs.length],
        own = PL.filter(p => p.cls === cls),
        p = own[pairs % own.length];
      pairs++;
      const h = GEAR.fresh(cls);
      h.lvl = 40;
      h.hand = cls === 'binder' ? null : p.hand;
      h.oaths[h.hand] = p.oaths || [];
      const can = GEAR.cardsOf(cls, 50),
        patched = [...Object.keys(a.p || {}), ...Object.keys(b.p || {})].filter(c => can.includes(c));
      h.deck = [...new Set([...patched, ...p.deck])].slice(0, 6);
      for (const w of p.tree) {
        const n = GEAR.TREE.find(n => n.r === w);
        if (n) h.tree.push(n.id);
      }
      h.rigs = {};
      for (const c of h.deck) h.rigs[c] = (p.rigs[c] || []).slice(0, 3);
      h.gear.x = GEAR.blended(A, B_);
      const L = GEAR.lines(h.gear.x, GEAR.kit(h).s);
      if (!L.length || L.some(l => /undefined|NaN/.test(l))) say('blend words ' + a.n + ' ' + b.n);
      if (!GEAR.mendItem(JSON.parse(JSON.stringify(h.gear.x))).u2) say('blend lost in the save ' + a.n);
      B1(h, M(i++), `blend ${cls} ${a.n} and ${b.n}`);
    }
  console.log('blends', pairs);
}
{
  // the signatures, one by one, on a bare floor: what they say is what they do
  const FL = Array.from({ length: 8 }, () => Array(7).fill(0)),
    bare = (cls, deck, foes) => {
      const h = GEAR.fresh(cls);
      h.lvl = 20;
      h.hand = null;
      h.deck = deck;
      const K = GEAR.kit(h),
        w = {
          h: 8,
          w: 7,
          rows: 8,
          g: FL.map(r => r.slice()),
          top: 0,
          gate: -1,
          fixed: 1,
          L: 9,
          B: 1,
          me: [5, 3],
          things: [],
          weak: 0,
          packs: [{ i: 0, y0: 0, y1: 7, mem: foes.map(f => ({ r: 0, ...f })), waves: [] }]
        },
        S = FT.begin(K, w, 5);
      FT.wake(S, 0, 'near');
      S.breath = 9;
      S.top = 0;
      return S;
    },
    is = (a, b, m) => {
      if (JSON.stringify(a) !== JSON.stringify(b)) say(m + ': ' + JSON.stringify(a) + ' not ' + JSON.stringify(b));
    },
    put = (S, c) => {
      const i = S.hand.findIndex(k => k.id === c);
      if (i >= 0) return i;
      S.hand.push({ id: c, u: 90 + S.hand.length });
      return S.hand.length - 1;
    };
  {
    const S = bare(
        'reaver',
        ['sweep', 'stand', 'hook'],
        [
          { k: 'cart', y: 0, c: 0 },
          { k: 'cart', y: 0, c: 6 }
        ]
      ),
      b = S.breath;
    is([FT.borrow(S), FT.borrow(S), S.breath - b, S.debt], [true, false, 1, [3]], 'borrow');
    S.me.hp = S.me.max = 1e4;
    FT.end(S);
    FT.end(S);
    is(S.debt, [1], 'mark after two turns');
    const A = FT.ahead(S),
      own = A.hits.find(x => x.by === 'debt');
    S.me.g = 500;
    const h0 = S.me.hp;
    FT.end(S);
    is([S.debt, own?.d, h0 - S.me.hp >= own?.d], [[], Math.round(S.K.s.life * T10.debt), true], 'debt due through Guard');
    FT.borrow(S);
    FT.end(S);
    FT.borrow(S);
    is(S.debt, [2, 3], 'two marks');
    const e = S.foes[0];
    e.hp = 1;
    e.y = 4;
    e.c = 3;
    const i = put(S, 'sweep');
    FT.play(
      S,
      i,
      FT.aims(S, i).find(a => a.y === 4 && a.c === 3)
    );
    is(S.debt, [3], 'a kill pays the oldest');
  }
  {
    const S = bare(
        'stalker',
        ['gut', 'coat', 'knives'],
        [
          { k: 'crab', y: 4, c: 3 },
          { k: 'cart', y: 0, c: 0 }
        ]
      ),
      i = put(S, 'gut'),
      e = S.foes[0];
    e.f = [1, 0];
    is([FT.hide(S, i), FT.hide(S, i)], [true, false], 'hide once');
    S.breath = 0;
    is(FT.aims(S, i).length, 0, 'hidden, from the front, no breath');
    e.f = [-1, 0];
    const a = FT.aims(S, i)[0];
    is([a && FT.costOf(S, S.hand[i], a), FT.cost(S, S.hand[i])], [0, 1], 'hidden, from behind');
    S.me.hp = S.me.max = 1e4;
    const u = S.hand[i].u;
    for (let t = 0; t < 3; t++) FT.end(S);
    const j = S.hand.findIndex(k => k.u === u);
    is(S.hand[j]?.hid, 1, 'stays in hand');
    e.f = [-1, 0];
    e.y = 4;
    e.c = 3;
    S.breath = 0;
    FT.play(S, j, FT.aims(S, j)[0]);
    is([S.breath, S.disc.some(k => k.u === u && !k.hid)], [0, true], 'played for nothing, then a card like any other');
  }
  for (const kind in TAKES) {
    const S = bare(
        'binder',
        ['raise', 'shroud', 'bury'],
        [
          { k: kind, y: 3, c: 3 },
          { k: 'cart', y: 0, c: 0 },
          { k: 'cart', y: 1, c: 3 }
        ]
      ),
      e = S.foes[0];
    S.me.hp = S.me.max = 1e4;
    e.hp = 0;
    S.graves = [FT.key(S, 3, 3)];
    S.graveOf = { [FT.key(S, 3, 3)]: kind };
    const i = put(S, 'raise'),
      a = FT.aims(S, i).find(a => a.y === 3 && a.c === 3),
      T = FT.takesAt(S, 3, 3);
    if (!FT.text(S, FT.card(S, 'raise'), a).includes(T.d) || /[{}]|undefined|NaN/.test(T.d)) say('words of ' + kind);
    FT.play(S, i, a);
    const p = S.pals[0];
    is([p?.trait, S.pals.length, FT.takesAt(S, 3, 3)], [kind, TAKES[kind].two ? 2 : 1, null], 'raised ' + kind);
    if (TAKES[kind].shell) {
      const n = { ...e, k: 'husk', hp: 9, y: 2, c: 3 };
      p.f = [-1, 0];
      is([FT.amount(S, n, p, 10)[0], FT.amount(S, { ...n, y: 4 }, p, 10)[0]], [3, 10], 'shell');
    }
    const c = S.foes[2];
    c.y = 2;
    c.c = 3;
    const h0 = c.hp;
    S.breath = 9;
    if (TAKES[kind].pop || TAKES[kind].again) {
      const N = FT.copy(S);
      FT.hit(N, N.foes[1], N.pals[0], 999);
      is([N.pals[0].hp > 0, N.foes[2].hp < h0, N.me.hp], [!!TAKES[kind].again, !!TAKES[kind].pop, S.me.hp], 'falls ' + kind);
    }
  }
  console.log('signatures', JSON.stringify(did));
  for (const k of ['borrow', 'hide', 'paid', 'due', 'hidden card played', 'raised skitter']) if (!did[k]) say('never seen: ' + k);
}
// signatures of the Wrecklight and the Steeplejack, on a bare board: who gets the Burn, chains, what doubles it; what is stored, where it strikes, what loses it
{
  const eq = (nm, a, b) => {
      if (JSON.stringify(a) !== JSON.stringify(b)) say('sig ' + nm + ': ' + JSON.stringify(a) + ' not ' + JSON.stringify(b));
    },
    K = (c, r = {}) => {
      const h = GEAR.fresh(c);
      h.lvl = 40;
      h.deck = GEAR.cardsOf(c, 50).slice(0, 6);
      const K = GEAR.kit(h);
      K.r = r;
      K.hooks = FT.hooks(r);
      return K;
    };
  const at = (c, foes, r, rods = []) => {
    const w = {
        g: Array.from({ length: 8 }, () => Array(7).fill(0)),
        w: 7,
        h: 8,
        rows: 8,
        top: 0,
        fixed: 1,
        gate: 0,
        me: [7, 3],
        L: 1,
        B: 1,
        packs: [{ mem: foes.map(([y, c, k]) => ({ y, c, k: k || 'husk' })), y0: 0, y1: 7 }]
      },
      S = FT.begin(K(c, r), w, 5);
    FT.wake(S, 0, 'near');
    S.nc = 0;
    S.waves = [];
    S.foes.forEach((e, i) => {
      e.hp = foes[i][3] || 500;
      e.max = 500;
      e.mv = 0;
      e.st = foes[i][4] ? { burn: foes[i][4] } : {};
    });
    for (const [y, c] of rods) S.pals.push({ id: 'r' + y + c, side: 'us', thing: 1, k: 'rod', n: 'Rod', y, c, s: 1, hp: 1, max: 1, g: 0, st: {}, f: [-1, 0], int: null });
    S.ev = [];
    return S;
  };
  const ends = (nm, S) => {
      const A = FT.ahead(S);
      FT.end(S);
      eq(nm + ' ahead', flat(A.N), flat(S));
      return S;
    },
    burn = S => S.foes.map(e => (e.hp > 0 ? e.st.burn || 0 : 'x')),
    n = (S, t) => S.ev.filter(e => e.t === t).length,
    kill = (S, i) => FT.lose(S, S.foes[i], 999, 'hit');
  let S = at('pyre', [
    [2, 2, 0, 9, 8],
    [3, 3, 0, 400],
    [2, 3, 0, 60],
    [3, 2, 0, 50],
    [2, 5, 0, 499]
  ]);
  eq('passTo', FT.passTo(S, S.foes[0])?.id, S.foes[2].id);
  kill(S, 0);
  eq('pass', burn(S), ['x', 0, 8, 0, 0]);
  eq('pass of one not burning', FT.passTo(S, S.foes[1]), null);
  S = ends(
    'chain',
    at('pyre', [
      [2, 1, 0, 5, 5],
      [2, 2, 0, 5, 1],
      [2, 3, 0, 5, 1],
      [2, 5, 0, 400]
    ])
  );
  eq('chain', [burn(S).slice(0, 3), n(S, 'pass')], [['x', 'x', 'x'], 3]); /* the last of the three is two squares from the fourth */
  S = ends(
    'fuse',
    at(
      'pyre',
      [
        [2, 1, 0, 8, 8],
        [2, 2, 0, 400, 3]
      ],
      { fuse: 1 }
    )
  );
  eq('fuse', burn(S), ['x', 30]); /* 3 and the 8 passed on, then his square is set on fire (2) and he stands in it at his turn (2), doubled */
  S = ends(
    'coats',
    at(
      'pyre',
      [
        [2, 1, 0, 8, 8],
        [2, 2],
        [2, 3]
      ],
      { catch: 1 }
    )
  );
  eq('coats', burn(S), ['x', 10, 10]);
  S = at(
    'pyre',
    [
      [2, 1, 0, 8, 8],
      [2, 2]
    ],
    { p_twice: 1 }
  );
  kill(S, 0);
  eq('twice', burn(S), ['x', 8]);
  S = at('pyre', [
    [2, 1, 0, 8, 8],
    [2, 2, 0, 400, 4]
  ]);
  S.hand = [{ id: 'boats', u: 99 }];
  S.K.cards.boats = FT.make('boats');
  S.breath = 9;
  FT.play(S, 0, FT.aims(S, 0)[0]);
  eq('boats', [burn(S), n(S, 'pass')], [['x', 0], 0]);
  const T = (
      nc,
      r,
      rods,
      foes = [
        [1, 3],
        [5, 3],
        [3, 5]
      ]
    ) => {
      const S = at('storm', foes, r, rods);
      S.nc = nc;
      return S;
    },
    third = S => {
      S.hand = [{ id: 'tick', u: 99 }];
      S.K.cards.tick = FT.make('tick');
      const h = S.foes.map(e => e.hp),
        was = flat(S),
        l = FT.look(S, 0, FT.aims(S, 0)[0]);
      eq('look leaves it', flat(S), was);
      FT.play(S, 0, FT.aims(S, 0)[0]);
      const o = S.foes.map((e, i) => h[i] - e.hp);
      eq(
        'look',
        S.foes.map(e => l.find(x => x.id === e.id)?.d || 0),
        o
      );
      return o;
    };
  for (const [nc, r, w] of [
    [0, {}, 0],
    [1, {}, 1],
    [2, {}, 2],
    [3, {}, 0],
    [4, {}, 1],
    [7, {}, 2],
    [1, { thunder2: 1 }, 1],
    [2, { thunder2: 1 }, 0]
  ])
    eq('stored after ' + nc, ends('store', T(nc, r, [[0, 0]])).store, w);
  eq('no rod', ends('no rod', T(2, {}, [])).store || 0, 0);
  S = T(
    2,
    {},
    [
      [1, 1],
      [3, 5]
    ],
    [
      [1, 3],
      [5, 3],
      [2, 5]
    ]
  );
  eq('bent', FT.arcCells(S), [
    [1, 2],
    [1, 3],
    [1, 4],
    [1, 5],
    [2, 5]
  ]);
  S.w.g[1][4] = 1;
  eq('rock', FT.arcCells(S).length, 4);
  S.store = 2;
  const v = third(S);
  eq('arc', [v[0] > 0 && v[0] % 2 === 0, v[1], v[2] > v[0] / 2, S.store, n(S, 'arc')], [true, 0, true, 0, 2]);
  S = T(2, {}, [
    [6, 1],
    [2, 1]
  ]);
  eq('straight', FT.arcCells(S), [
    [3, 1],
    [4, 1],
    [5, 1]
  ]);
  eq(
    'side by side',
    FT.arcCells(
      T(0, {}, [
        [2, 2],
        [2, 3]
      ])
    ).length,
    10
  );
  eq('one', FT.arcCells(T(0, {}, [[2, 2]])).length, 8);
  eq('none', FT.arcCells(T(0, {}, [])), []);
  S = T(2, { thunderall: 1 }, [
    [1, 1],
    [1, 5]
  ]);
  S.store = 2;
  {
    const v = third(S);
    eq('all awake', v[0], v[1] * 3);
  }
  S = T(1, { thunder2: 1 }, [
    [1, 1],
    [1, 5]
  ]);
  S.store = 1;
  {
    const v = third(S);
    eq('second card', [v[0] > 0, v[1], S.store], [true, 0, 0]);
  }
  S = T(0, {}, [
    [1, 1],
    [1, 5]
  ]);
  S.store = 2;
  const R_ = S.pals.filter(p => p.k === 'rod');
  FT.lose(S, R_[0], 9, 'hit');
  eq('one rod left', S.store, 2);
  FT.lose(S, R_[1], 9, 'hit');
  eq('no rod left', S.store, 0);
  delete S.store;
  eq('an old fight', FT.sig(S).val, 0);
  // what the seal says of Thunder, with no rod anywhere
  for (const [n, two, next, struck] of [[0, 0, false, false], [1, 0, false, false], [1, 1, true, false], [2, 0, true, false], [3, 0, false, true]]) {
    S = T(0, two ? { thunder2: 1 } : {}, []);
    S.nc = n;
    const g = FT.sig(S);
    eq(`seal at ${n}`, [g.nc, g.next, g.struck], [n, next, struck]);
  }
}
if (!seen_.pass || !seen_.store || !seen_.arc) say('a signature never came up: ' + JSON.stringify(seen_));
console.log('signatures', JSON.stringify(seen_));
console.log('fights', fights, bad ? bad + ' BAD' : 'all well');
process.exitCode = bad ? 1 : 0;
