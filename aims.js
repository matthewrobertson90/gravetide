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
      mob: { x: 0.6, bx: 0.55 }, // w0, w: how many are there, and how many come at a time. late: how many come up behind the runner. mob: who is there, and who keeps coming: more of them than up to 11.3, and slighter
      strip: { need: 4, most: 8, w0: () => 3.8, w: t => 1.8 + t * 0.05, x: 1, pay: 0.3 },
      run: { x: 1, w: t => 2.8 + t * 0.1, late: 1.6 },
      hold: { need: 5, w0: () => 3.5, w: t => 2.05 + t * 0.065, x: 1 }
    });
  const NUMS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  const cap_ = s => s[0].toUpperCase() + s.slice(1);
  X.INFO = {
    strip: { n: 'Strip the wreck', d: `No boss. Stand on the wreck for ${NUMS[K.strip.need]} turns while they come. Stay longer and it pays more.`, art: 'wreck', how: `${cap_(NUMS[K.strip.need])} crates`, do: 'End your turns standing on the wreck. Each one brings a crate up.' },
    run: { n: 'The runner', d: 'No boss. Somebody is making for his boat, one square a turn. Kill him before he gets there.', art: 'jetty', how: 'Stop him', do: 'Kill him before he reaches his boat. Stand in his way and he has to stop.' },
    hold: { n: 'Hold the winch', d: `No boss. The winch turns while one of you stands next to it and none of them does. It has to turn ${NUMS[K.hold.need]} times.`, art: 'winch', how: `${cap_(NUMS[K.hold.need])} turns of it`, do: 'End your turns next to the winch, with none of them next to it.' }
  };
  X.IDS = Object.keys(X.INFO);
  X.ok = k => X.IDS.includes(k);
  // which chart asks for what: settled by the chart itself, so it never changes under your hand
  X.of = (c, k) => (X.ok(c.aim) ? c.aim : c.free || c.t < K.from || !ATL[c.cid] || ATL[c.cid].g ? null : (k >>> 11) % K.one ? null : X.IDS[(k >>> 14) % 3]);
  const RUNNERS = ['r_ferryman', 'r_widow', 'r_diver', 'r_magistrate', 'r_boy'],
    sq = (y, c) => ({ y, c });
  // The last ten rows, nine squares wide, two rooms for each aim. The ground is written as in shore10.js (# ~ o w H K). 1 to 7: who sleeps there, the first of them first.
  // X the wreck, J where his boat may lie (one of them), R the runner, W the winch, which nobody walks through
  const ROOMS = (X.ROOMS = {
    strip: [
      // on the flat: open all round. One square of the wreck lies next to the powder, and so does a hatch
      '..6...5.. .#..1..#. .2..3K.4. ....X.7.. ...XX.KH. .H....... #..~.~..# ......... ......... .........',
      // in the reef: two squares with a rock beside them, and one in front of it that sees more of them
      '.5..1..6. ..2...3.. .~7.4..~. ..#XX#... .H..X..H. .K.....K. ~~.....~~ ..w...w.. ......... .........'
    ],
    run: [
      // round the rock: powder on his way, and by the way in
      '..JJ..... ....2.... .~..#.5.. ..K.1..3. .4...R..H H...6...7 #...K..~. ..w...w.. ......... .........',
      // over the creek: he takes the ford, or the bank behind it. Go after him, or go round on the left and wait for him there
      '.JJ...... ...2..5.. ...~~.1.. .K.~~..3. .H.w.R... ..4~~.6.. 7..~~..K. ...w...H. ......... .........'
    ],
    hold: [
      // out in the open: hatches three squares off on both sides, powder between one of them and the winch
      '...5.6... .~..1..#. ..2.3.4.. ..K...... .H..W..H. ......K.. #.......~ ......... ......... .........',
      // over the cellar: two of the squares next to it are hatches. Stand on one and he stays down while it turns
      '.5..1..6. ..2...3.. ~~..4..~~ ...H..... #...W...# .....H... .K.....K. ..w...w.. ......... .........'
    ]
  });
  // rnd: 0 to 1, the map's own luck. M: the map. M.aimroom: a certain one of the two
  X.room = (M, rnd) => {
    const t = M.tier,
      k = X.ok(M.aim) ? M.aim : 'hold',
      flip = rnd() < 0.5,
      A = ROOMS[k],
      T = A[M.aimroom ?? Math.floor(rnd() * A.length)].split(' ').map(r => (flip ? [...r].reverse().join('') : r)),
      find = ch => T.flatMap((r, y) => [...r].flatMap((q, c) => (q === ch ? [sq(y, c)] : []))),
      seats = '1234567'.split('').flatMap(find),
      sit = ks => ks.slice(0, seats.length).map((k, i) => ({ k, ...K.mob, ...seats[i] })),
      o = { k, rows: T.map(r => r.replace(/[1-7XJR]/g, '.').replace('W', '#')) };
    if (k === 'strip') {
      const at = find('X');
      return { ...o, mem: sit(SHORE.band(rnd, t, K.strip.w0(t), { not: ['cart', 'buoy'] })), things: at.map(p => ({ k: 'crate', ...p })), aim: { k, at, n: 0, need: K.strip.need, most: K.strip.most, t, won: 0, s: 0 } };
    }
    if (k === 'run') {
      const J = find('J'),
        p = J[Math.floor(rnd() * J.length)],
        who = M.who || RUNNERS[Math.floor(rnd() * RUNNERS.length)];
      return {
        ...o,
        mem: [{ k: who, ...find('R')[0], r: 1, x: K.run.x / 1.5, run: 1 }, ...sit(SHORE.band(rnd, t, K.run.w(t), { not: ['cart', 'buoy', 'stoker'] }))],
        things: [{ k: 'jetty', ...p }],
        aim: { k, ...p, t, s: 0 }
      };
    }
    const w = find('W')[0];
    return { ...o, mem: sit(SHORE.band(rnd, t, K.hold.w0(t), { not: ['cart', 'buoy'] })).map(q => ({ ...q, goer: 1 })), things: [{ k: 'winch', ...w }], aim: { k, ...w, n: 0, need: K.hold.need, t, s: 0 } };
  };
  // the next of them, called on when none are on their way
  const more = (S, w, x, goer) => {
    const a = S.aim,
      from = a.k === 'run' ? null : goer ? ['n', null, 'w', null, 'e'][a.s % 5] : ['n', null, 'w', 'e'][a.s % 4]; /* null: up through the hatches */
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
    const w = { y: S.aim.y, c: S.aim.c, s: 1 },
      who = FT.awake(S).filter(e => FT.gap(e, w) <= 1 && !FT.froze(e)).map(e => e.id);
    return { ours: [S.me, ...FT.pals(S)].filter(u => FT.gap(u, w) <= 1).length, theirs: who.length, who };
  };
  M.run = {
    // once, on the first turn: those of his who were below come up through the hatches the turn after next
    end(S) {
      if (on(S) && !S.aim.s && K.run.late) more(S, K.run.late, K.run.x);
    },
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
    return { e, path: o, n: Math.ceil((o.length - 1) / Math.max(1, e.mv)) + 1 + (e.trip || FT.froze(e) ? 1 : 0) }; /* down or frozen, he stays a turn where he is */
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
  // How it stands, for everything that shows it: the plate at the top, the marks on the board, the words under it, End turn. P: FT.ahead of what is looked at. S.aim.n is what is done already.
  //   st  on: it counts when this turn ends. jam: one of them stops it (ids: who). off: nobody of yours is where he must be. done: enough, leave or stay. go: the runner is on his way, last: he is gone when this turn ends
  X.look = (S, P) => {
    const a = S.aim;
    if (!a || !X.ok(a.k)) return null;
    if (a.k === 'run') {
      const w = X.way(S);
      return { k: 'run', st: w ? (w.n <= 1 ? 'last' : 'go') : 'done', left: w ? w.n : 0, path: w ? w.path : [], id: w?.e.id, ids: [] };
    }
    const N = P?.N,
      goes = !!N?.aim && N.aim.n > a.n,
      done = X.canLeave(S),
      o = { k: a.k, n: a.n, of: a.k === 'strip' && a.n >= a.need ? a.most : a.need, ids: [], more: done ? 1 : 0 };
    if (goes) return { ...o, st: 'on' };
    if (a.k === 'strip') return { ...o, st: done ? 'done' : 'off', near: stands(S) ? 1 : 0 };
    const h = X.held(S),
      T = N && !N.over ? N : S,
      ids = X.held(T).who;
    return { ...o, st: S.quiet ? 'off' : h.ours && ids.length ? 'jam' : 'off', near: h.ours ? 1 : 0, ids: S.quiet ? [] : ids };
  };
  // the same in words. names: who is meant by ids
  X.say = (S, P, names = '') => {
    const q = X.look(S, P);
    if (!q) return null;
    if (q.k === 'run') return { n: q.left ? `${q.left} turn${q.left === 1 ? '' : 's'}` : '', s: !q.left ? 'Kill him before he gets to his boat' : q.st === 'last' ? 'He is gone when you end the turn' : 'until he is away', ok: q.left > 2 };
    const strip = q.k === 'strip';
    return {
      n: `${q.n} of ${q.of}`,
      ok: q.st === 'on',
      s: S.quiet
        ? strip
          ? 'Stand on the wreck, and hold it'
          : 'Stand next to the winch, and keep them off it'
        : q.st === 'on'
          ? strip
            ? `${q.more ? 'One more crate' : 'A crate'} comes up when you end the turn`
            : 'It turns when you end the turn'
          : q.st === 'done'
            ? 'Enough. Leave with it, or stay: each one more adds salt, every second an ember'
            : q.st === 'jam'
              ? `It will not turn: ${names || 'one of them'} will be next to it`
              : q.near
                ? `You will not be ${strip ? 'on the wreck' : 'next to it'} when the turn ends`
                : strip
                  ? S.aim.at.some(p => Math.max(Math.abs(p.y - S.me.y), Math.abs(p.c - S.me.c)) === 1)
                    ? 'You are beside the wreck, not on it'
                    : 'Stand on the wreck'
                  : 'Stand next to the winch'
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
