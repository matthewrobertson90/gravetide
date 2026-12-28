'use strict';
// GRAVETIDE 10: what a map asks of you in place of a boss. From tier 4 about one chart in three wants one of these. No screen in here. Loaded after run10.js and engine.js.
//   strip  Strip the wreck: every turn you end on the wreck brings a crate up, while they keep coming. Four win the map. Every one more pays more, until you leave with it
//   run    The runner: somebody with something on him makes for his boat, a square a turn. Kill him before he leaves. Stand in his way, shove him back, chill him
//   hold   Hold the winch: it turns at the end of a turn if one of you stands next to it and none of them does. Five turns of it win the map. They come from every side
// The map carries aim: k (EG.build). The room at the far end comes from room(), what the aim knows about itself is S.aim, plain data, and the rules below are FT.MODE[k], so that a look ahead plays them too.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
const AIMS = (() => {
  const X = {},
    K = (X.K = {
      from: 4,
      one: 3,
      mob: { x: 0.6, bx: 0.55 }, // who is there, and who keeps coming: more of them than up to 11.3, and slighter
      strip: { need: 4, most: 8, w: t => 2.1 + t * 0.06, x: 1, pay: 0.3 },
      run: { x: 1, w: t => 2.8 + t * 0.1 },
      hold: { need: 5, w: t => 2.2 + t * 0.07, x: 1 }
    });
  const NUMS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  X.INFO = {
    strip: { n: 'Strip the wreck', d: `No boss. Stand on the wreck for ${NUMS[K.strip.need]} turns while they come. Stay longer and it pays more.`, art: 'wreck' },
    run: { n: 'The runner', d: 'No boss. Somebody is making for his boat, one square a turn. Kill him before he gets there.', art: 'jetty' },
    hold: { n: 'Hold the winch', d: `No boss. The winch turns while one of you stands next to it and none of them does. It has to turn ${NUMS[K.hold.need]} times.`, art: 'winch' }
  };
  X.IDS = Object.keys(X.INFO);
  X.ok = k => X.IDS.includes(k);
  // which chart asks for what: settled by the chart itself, so it never changes under your hand
  X.of = (c, k) => (X.ok(c.aim) ? c.aim : c.free || c.t < K.from || !ATL[c.cid] || ATL[c.cid].g ? null : (k >>> 11) % K.one ? null : X.IDS[(k >>> 14) % 3]);
  const RUNNERS = ['r_ferryman', 'r_widow', 'r_diver', 'r_magistrate', 'r_boy'],
    sq = (y, c) => ({ y, c });
  // the last ten rows, nine squares wide. rnd: 0 to 1, the map's own luck. M: the map
  X.room = (M, rnd) => {
    const t = M.tier,
      flip = rnd() < 0.5,
      m = c => (flip ? T10.cols - 1 - c : c),
      G = L =>
        L.trim()
          .split(/\s+/)
          .map(r => (flip ? [...r].reverse() : [...r]).join('')),
      sit = (ks, S) => ks.slice(0, S.length).map((k, i) => ({ k, ...K.mob, y: S[i][0], c: m(S[i][1]) }));
    if (M.aim === 'strip') {
      const at = [
        [4, 3],
        [4, 4],
        [3, 4]
      ].map(p => sq(p[0], m(p[1])));
      return {
        k: 'strip',
        rows: G('......... .#.....#. ......... ......... ......~.. #........ ........# .H.....H. ......... .........'),
        mem: sit(SHORE.band(rnd, t, 3.8, { not: ['cart', 'buoy'] }), [
          [1, 4],
          [2, 2],
          [1, 5],
          [2, 6],
          [1, 3],
          [0, 4],
          [2, 7]
        ]),
        things: at.map(p => ({ k: 'crate', ...p })),
        aim: { k: 'strip', at, n: 0, need: K.strip.need, most: K.strip.most, t, won: 0, s: 0 }
      };
    }
    if (M.aim === 'run') {
      const c = m(rnd() < 0.5 ? 2 : 3),
        who = M.who || RUNNERS[Math.floor(rnd() * RUNNERS.length)];
      return {
        k: 'run',
        rows: G('......... ......... .~...#... ......... ......... ......... #...K..~. ..w...w.. ....H.... .........'),
        mem: [
          { k: who, y: 4, c: m(5), r: 1, x: K.run.x / 1.5, run: 1 },
          ...sit(SHORE.band(rnd, t, K.run.w(t), { not: ['cart', 'buoy', 'stoker'] }), [
            [3, 4],
            [5, 4],
            [4, 2],
            [3, 6],
            [5, 6],
            [2, 4],
            [4, 7]
          ])
        ],
        things: [{ k: 'jetty', y: 0, c }],
        aim: { k: 'run', y: 0, c, t }
      };
    }
    return {
      k: 'hold',
      rows: G('......... .~.....#. ......... ......... ....#.... ......... #.......~ .H.....H. ......... .........'),
      mem: sit(SHORE.band(rnd, t, 3.5, { not: ['cart', 'buoy'] }), [
        [1, 4],
        [2, 2],
        [1, 5],
        [2, 6],
        [0, 3],
        [0, 5]
      ]).map(q => ({ ...q, goer: 1 })),
      things: [{ k: 'winch', y: 4, c: 4 }],
      aim: { k: 'hold', y: 4, c: 4, n: 0, need: K.hold.need, t, s: 0 }
    };
  };
  // the next of them, called on when none are on their way
  const more = (S, w, x, goer) => {
    const a = S.aim,
      from = goer ? ['n', null, 'w', null, 'e'][a.s % 5] : ['n', null, 'w', 'e'][a.s % 4]; /* null: up through the hatches */
    a.s++;
    S.waves.push({
      t: S.turn + 2,
      L: null,
      from,
      ks: SHORE.band(() => FT.rnd(S), a.t, w, { not: ['cart', 'buoy', 'bearer'] }).map((k, i) => ({ k, x: K.mob.x * x, bx: K.mob.bx, ...(goer && i < 3 ? { goer: 1 } : {}) }))
    });
  };
  const on = S => S.ps[0] === 2,
    stands = S => S.aim.at.some(p => p.y === S.me.y && p.c === S.me.c),
    win = S => {
      S.over = 'won';
      FT.tell(S, { t: 'over', how: 'won' });
    };
  const M = FT.MODE;
  M.strip = {
    more: S => (on(S) ? 1 : 0),
    end(S) {
      const a = S.aim;
      if (!on(S)) return;
      if (stands(S)) {
        a.n++;
        FT.tell(S, { t: 'aim', k: 'strip', n: a.n, of: a.need });
        if (a.n >= a.most) return win(S);
      }
      if (!S.waves.length) more(S, K.strip.w(a.t) + a.s * 0.15, K.strip.x);
    }
  };
  M.hold = {
    more: S => (on(S) ? 1 : 0),
    goal: S => FT.flood(S, { y: S.aim.y, c: S.aim.c, s: 1 }),
    end(S) {
      const a = S.aim;
      if (!on(S)) return;
      const h = X.held(S);
      if (h.ours && !h.theirs) {
        a.n++;
        FT.tell(S, { t: 'aim', k: 'hold', n: a.n, of: a.need });
        if (a.n >= a.need) return win(S);
      }
      if (!S.waves.length) more(S, K.hold.w(a.t), K.hold.x, 1);
    }
  };
  // who stands next to the winch now
  X.held = S => {
    const w = { y: S.aim.y, c: S.aim.c, s: 1 };
    return { ours: [S.me, ...FT.pals(S)].filter(u => FT.gap(u, w) <= 1).length, theirs: FT.awake(S).filter(e => FT.gap(e, w) <= 1 && !FT.froze(e)).length };
  };
  M.run = {
    // he goes; if nothing lets him nearer, he strikes whoever is next to him. A turn on the jetty and he is away
    act(S, e) {
      const a = S.aim,
        F = FT.flood(S, { y: a.y, c: a.c, s: 1 }),
        k = p => F[FT.key(S, p.y, p.c)] ?? 99;
      if (k(e) === 0) {
        e.hp = 0;
        S.away = 1;
        S.over = 'lost';
        FT.tell(S, { t: 'flee', id: e.id });
        FT.tell(S, { t: 'over', how: 'away' });
        return;
      }
      const b = Object.values(FT.walks(S, e, Math.max(0, e.mv - (e.st.chill || 0)))).sort((p, q) => k(p) - k(q) || p.n - q.n)[0];
      if (b && k(b) < k(e)) {
        for (const q of b.path) {
          if (e.hp <= 0 || S.over) return;
          e.f = [q[0] - e.y, q[1] - e.c];
          FT.shift(S, e, ...q, 'walk');
        }
      } else {
        const t = [S.me, ...FT.pals(S)].filter(u => FT.gap(u, e) <= 1 && (u.y === e.y || u.c === e.c)).sort((p, q) => (p === S.me ? -1 : 0) - (q === S.me ? -1 : 0))[0];
        if (t) {
          e.f = FT.way(e, t);
          FT.land(S, e);
        }
      }
      if (e.hp > 0 && !S.over) FT.next(S, e);
    },
    die(S, u) {
      if (u.run && !S.over) win(S);
    }
  };
  // the way he means to go, and in how many of his turns he is gone
  X.way = S => {
    const e = S.foes.find(e => e.run && e.hp > 0),
      a = S.aim;
    if (!e || a?.k !== 'run') return null;
    const F = FT.flood(S, { y: a.y, c: a.c, s: 1 }),
      o = [[e.y, e.c]];
    let [y, c] = o[0],
      d = F[FT.key(S, y, c)] ?? 99;
    if (d > 60) return { e, path: o, n: 99 };
    while (d > 0) {
      const q = FT.DIR.map(v => [y + v[0], c + v[1]]).find(q => F[FT.key(S, ...q)] === d - 1 && FT.on(S, ...q));
      if (!q) break;
      [y, c] = q;
      o.push(q);
      d--;
    }
    return { e, path: o, n: Math.ceil((o.length - 1) / Math.max(1, e.mv)) + 1 };
  };
  // the wreck has given what the map asked: go now with what is up
  X.canLeave = S => S.aim?.k === 'strip' && S.aim.n >= S.aim.need && !S.over;
  X.leave = S => {
    if (!X.canLeave(S)) return false;
    win(S);
  };
  // squares to draw, and what to say. P: FT.ahead, so that what the end of the turn will bring is known, not guessed
  X.squares = S => {
    const a = S.aim;
    return !a
      ? []
      : a.at ||
          (a.k === 'run'
            ? [sq(a.y, a.c)]
            : FT.box(S, a.y, a.c, 1)
                .filter(p => p[0] !== a.y || p[1] !== a.c)
                .filter(p => !FT.wall(S, ...p))
                .map(p => sq(...p)));
  };
  X.say = (S, P) => {
    const a = S.aim,
      N = P?.N?.aim,
      go = N ? N.n - a.n : 0;
    if (!a || !X.ok(a.k)) return null;
    if (a.k === 'strip') {
      const d = a.n >= a.need;
      return {
        n: `${a.n} of ${a.need}`,
        s: S.quiet
          ? 'Stand on the wreck, and hold it'
          : go
            ? d
              ? 'One more crate this turn'
              : 'A crate comes up this turn'
            : d
              ? 'Leave with it. Each one more adds salt, every second an ember'
              : 'Stand on the wreck',
        ok: go > 0
      };
    }
    if (a.k === 'hold') {
      const h = X.held(S),
        t = P ? X.held(P.N) : h;
      return {
        n: `${a.n} of ${a.need}`,
        s: S.quiet
          ? 'Stand next to the winch, and keep them off it'
          : go
            ? 'The winch turns this turn'
            : !h.ours
              ? 'Nobody of yours is at the winch'
              : t.theirs || h.theirs
                ? 'They will be at the winch'
                : 'It will not turn',
        ok: go > 0
      };
    }
    const w = X.way(S);
    return {
      n: w ? `${w.n} turn${w.n === 1 ? '' : 's'}` : '',
      s: w ? (w.n === 1 ? 'He is gone when you end the turn' : 'until he is away') : 'Kill him before he gets to his boat',
      ok: w && w.n > 2
    };
  };
  // the find a boss would carry lies in the wreck, or is wound up. The runner has his on him
  X.stow = w => {
    const p = w.packs[0],
      a = w.aim;
    if (!a || a.k === 'run' || !(p.mem[0]?.wears || p.mem[0]?.carry)) return;
    const m = p.mem[0];
    a.find = m.wears ? { k: 'item', it: m.wears } : m.carry;
    if (m.wears) delete m.wears;
    else delete m.carry;
  };
  // what the wreck pays past what was asked: a share of the map's salt a crate, an ember with the second and the fourth
  X.pay = (R, o) => {
    const a = R.S.aim;
    if (!a || !o.won) return;
    if (a.find) {
      const g = a.find;
      if (g.k === 'item') o.items.push(g.it);
      else if (g.k === 'ember') o.embers[g.c] = (o.embers[g.c] || 0) + g.n;
    }
    const n = a.k === 'strip' ? a.n - a.need : 0;
    if (n > 0) {
      o.salt = Math.round(o.salt * (1 + K.strip.pay * n));
      if (n > 1) o.embers.graft = (o.embers.graft || 0) + Math.floor(n / 2);
      o.more = n;
    }
  };
  // for the bots: what an aim is worth to somebody who looks a turn ahead
  X.worth = S => {
    const a = S.aim;
    if (!X.ok(a.k)) return 0;
    if (a.k === 'run') {
      const w = X.way(S);
      return w ? w.n * 7 - (w.e.hp / S.L) * 1.4 : 40;
    }
    const h = a.k === 'hold' && X.held(S);
    return a.n * 45 + (a.k === 'strip' ? -Math.min(...a.at.map(p => Math.abs(p.y - S.me.y) + Math.abs(p.c - S.me.c))) * 4 : (h.ours ? 6 : 0) - h.theirs * 6);
  };
  return X;
})();
if (typeof module !== 'undefined') {
  module.exports = { ...require('./engine.js'), AIMS };
  globalThis.AIMS = AIMS;
}
