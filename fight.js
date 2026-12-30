'use strict';
// GRAVETIDE 10: the fight. Rules only, no screen, no save. Everything it reads is in fight_data.js.
// S is plain data. S.K (who you are: stats, cards, rules) and S.w (the ground) never change during a map and are shared, the rest is copied by copy(S).
// That copy is the whole trick: the figures on End turn, the previews, Undo and the bots all play the real rules on a copy and compare.
// Nothing is rolled after a card is in your hand. Only the order of the deck and what lies on the shore is luck.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./fight_data.js'));
const FT = (() => {
  const DIR = [
      [-1, 0],
      [0, 1],
      [1, 0],
      [0, -1]
    ],
    R = T10,
    DROWN = 1e9, // more than anybody has
    X = { DIR };
  const cu = u => ({ ...u, st: { ...u.st }, int: u.int ? { ...u.int } : null });
  const copy = (X.copy = S => ({
    ...S,
    ev: null,
    me: cu(S.me),
    pals: S.pals.map(cu),
    foes: S.foes.map(cu),
    fire: { ...S.fire },
    traps: (S.traps || []).slice(),
    draw: S.draw.slice(),
    disc: S.disc.slice(),
    hand: S.hand.slice(),
    gone: S.gone.slice(),
    cnt: { ...S.cnt },
    pw: { ...S.pw },
    ps: S.ps.slice(),
    waves: S.waves.map(w => ({ ...w })),
    late: S.late.slice(),
    graves: S.graves.slice(),
    graveOf: { ...S.graveOf },
    debt: (S.debt || []).slice(),
    spent: { ...S.spent },
    got: S.got.slice(),
    cmds: (S.cmds || []).slice(),
    order: S.order ? { ...S.order } : null,
    aim: S.aim ? { ...S.aim } : null,
    soul: S.soul ? { ...S.soul } : null
  }));
  const rnd = (X.rnd = S => {
    S.seed = (S.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(S.seed ^ (S.seed >>> 15), 1 | S.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  });
  const mix_ = (X.mix = (S, a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd(S) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });
  const emit = (S, e) => {
    if (S.ev) S.ev.push(e);
  };
  X.tell = emit;
  const D = (X.D = e => FOES[e.k] || BOSS[e.k] || PROPS[e.k]),
    has = (X.has = (S, k) => S.K.r[k] || 0),
    dng = (S, k) => S.w.d && S.w.d[k];
  // what a place asks besides the fight: S.aim = { k, ... } is plain data, MODE[k] its rules (aims.js, open.js, down.js): end, die, boss, act, more, squares
  const MODE = (X.MODE = {}),
    mode = (S, f, ...a) => S.aim && MODE[S.aim.k]?.[f]?.(S, ...a),
    CN = (X.cols = S => S.w.cols || S.w.w);
  // somebody in danger, S.soul: people.js has the rules (FOLK): wake, near, end, rest
  const folk = (S, f, ...a) => X.FOLK && X.FOLK[f](S, ...a);
  // a number as this character has it
  const sc = (X.sc = (S, k, n) => Math.round(n * (k === 'life' ? S.K.s.life / R.life : (S.K.s[k] || 10) / 10))),
    CR = { burn: 1, poison: 1, bleed: 1 };
  // Burn, Poison and Bleed on you are a share of your life, whatever you wear: nobody grows out of them (13.0)
  const sore = (X.sore = (S, n) => Math.max(1, Math.round(n * R.sore * S.me.max))),
    soreTop = u => Math.max(1, Math.ceil(u.max * R.soreMax));
  // takes one of the three down on somebody of yours. n: what is left of it
  const ease = (S, u, k, n) => {
    if (!u.st[k] || n >= u.st[k]) return;
    if (n > 0) u.st[k] = n;
    else delete u.st[k];
    if (u.raw?.[k]) u.raw = { ...u.raw, [k]: Math.min(u.raw[k], n) };
    emit(S, { t: 'ease', id: u.id, k, n: u.st[k] || 0 });
  };
  // ---------- footing (13.0) ----------
  // whoever leads: e.foot how many ways are still wanted, e.ways those he has felt, e.lost what this turn has taken from him, e.held what it held back: it lands when he goes over, e.trip he misses his turn, e.fell the turn in which he went over (a boss gets up again)
  const footCap = (X.footCap = e => (e.foot > 0 ? Math.max(1, Math.ceil(e.max * (e.boss ? R.footBoss : R.footCap))) : Infinity));
  const footOf = (X.footOf = (S, e) => (S.w.early /* the first six maps */ ? 0 : e.boss ? R.foot.boss : D(e).rival ? R.foot.rival : e.cap ? (S.w.tier >= R.foot.capTo ? R.foot.more : R.foot.cap) : 0));
  const trouble = (S, e, w) => {
    if (!e || !(e.foot > 0) || e.hp <= 0 || e.slp || S.over || (e.ways || []).includes(w)) return;
    e.ways = [...(e.ways || []), w];
    e.foot--;
    emit(S, { t: 'foot', id: e.id, w, n: e.foot });
    if (e.foot) return;
    e.trip = 1;
    e.fell = S.turn;
    e.st.exposed = Math.max(e.st.exposed || 0, 2) + (S.yet ? 1 : 0);
    emit(S, { t: 'trip', id: e.id });
    /* what his footing held back was never lost: it all lands now */
    if (e.held) {
      const v = e.held;
      e.held = 0;
      emit(S, { t: 'tick', id: e.id, k: 'held', d: v });
      lose(S, e, v, 'held', S.me);
    }
  };

  // ---------- geometry. Never slantwise ----------
  const key = (X.key = (S, y, c) => y * S.w.w + c),
    on = (X.on = (S, y, c) => y >= S.top && c >= S.col && y < S.top + S.w.rows && y < S.w.h && c < S.col + CN(S));
  const cellsOf = (X.cellsOf = u =>
      u.s === 2
        ? [
            [u.y, u.c],
            [u.y, u.c + 1],
            [u.y + 1, u.c],
            [u.y + 1, u.c + 1]
          ]
        : [[u.y, u.c]]),
    mid = (X.mid = u => (u.s === 2 ? [u.y + 0.5, u.c + 0.5] : [u.y, u.c]));
  const is = (u, y, c) => (u.s === 2 ? (y === u.y || y === u.y + 1) && (c === u.c || c === u.c + 1) : y === u.y && c === u.c);
  const at = (X.at = (S, y, c) => {
    const m = S.me;
    if (m.hp > 0 && m.y === y && m.c === c) return m;
    for (const u of S.pals) if (u.hp > 0 && u.y === y && u.c === c) return u;
    for (const u of S.foes) if (u.hp > 0 && is(u, y, c)) return u;
    return null;
  });
  const awake = (X.awake = S => S.foes.filter(e => e.hp > 0 && !e.slp && !e.prop)),
    asleep = (X.asleep = S => S.foes.filter(e => e.hp > 0 && e.slp)),
    pals = (X.pals = S => S.pals.filter(p => p.hp > 0 && !p.thing));
  const wall = (X.wall = (S, y, c) => !on(S, y, c) || S.w.g[y][c] === 1),
    wet = (X.wet = (S, y, c) => on(S, y, c) && S.w.g[y][c] === 2),
    oil = (X.oil = (S, y, c) => on(S, y, c) && S.w.g[y][c] === GROUND.oil.g),
    shallow = (X.shallow = (S, y, c) => on(S, y, c) && S.w.g[y][c] === GROUND.shallow.g);
  // where somebody new can lie or get up: here, or the nearest dry square with nobody on it. out: past the window as well
  const spot = (S, y, c, out) => {
    const free = (a, b) => (out || on(S, a, b)) && S.w.g[a]?.[b] != null && S.w.g[a][b] !== 1 && S.w.g[a][b] !== 2 && !at(S, a, b);
    if (free(y, c)) return [y, c];
    let o = null,
      v = 99;
    for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (Math.abs(a) + Math.abs(b) < v && free(y + a, c + b)) [o, v] = [[y + a, c + b], Math.abs(a) + Math.abs(b)];
    return o || [y, c];
  };
  const gap = (X.gap = (a, b) => {
      const as = (a.s || 1) - 1,
        bs = (b.s || 1) - 1,
        dy = Math.max(b.y - a.y - as, a.y - b.y - bs, 0),
        dc = Math.max(b.c - a.c - as, a.c - b.c - bs, 0);
      return Math.max(dy, dc);
    }),
    gapTo = (u, y, c) => gap(u, { y, c, s: 1 });
  // where a square is, seen from the way u faces: 1 in front, -1 behind, 0 to the side
  const side = (X.side = (u, y, c) => {
    const [my, mc] = mid(u),
      a = y - my,
      b = c - mc,
      d = a * u.f[0] + b * u.f[1],
      w = Math.abs(a * u.f[1] - b * u.f[0]);
    return d > 0 && w <= d ? 1 : d < 0 && w <= -d ? -1 : 0;
  });
  const fits = (S, u, y, c) => {
    for (const [a, b] of cellsOf({ y, c, s: u.s })) {
      if (wall(S, a, b) || (S.w.g[a][b] === 2 && !(u.int && u.int.seek))) return false;
      const t = at(S, a, b);
      if (t && t !== u && t.id !== u.id && !(u.id === 'me' && t.side === 'us' && !t.thing)) return false;
    }
    return true;
  };
  // n: what the way costs. A step out of shallows counts as two, but whoever can walk at all always gets one step far
  const walks = (X.walks = (S, u, n) => {
    const k0 = key(S, u.y, u.c),
      seen = { [k0]: { y: u.y, c: u.c, n: 0, path: [] } },
      q = [[seen[k0]]];
    for (let s = 0; s < n; s++)
      for (const p of q[s] || []) {
        if (seen[key(S, p.y, p.c)] !== p) continue;
        const v = s + (u.s !== 2 && shallow(S, p.y, p.c) ? (s ? 2 : Math.min(2, n)) : 1);
        if (v > n) continue;
        for (const [a, b] of DIR) {
          const y = p.y + a,
            c = p.c + b,
            k = key(S, y, c);
          if (!on(S, y, c) || (seen[k] && seen[k].n <= v) || !fits(S, u, y, c)) continue;
          (q[v] ??= []).push((seen[k] = { y, c, n: v, path: [...p.path, [y, c]] }));
        }
      }
    return seen;
  });
  const flood = (X.flood = (S, t, thru) => {
    /* asked thousands of times a turn: plain loops on purpose */
    const o = {},
      q = [],
      g = S.w.g,
      w = S.w.w,
      y1 = Math.min(S.top + S.w.rows, S.w.h),
      c1 = S.col + CN(S);
    for (const p of cellsOf(t)) {
      o[p[0] * w + p[1]] = 0;
      q.push(p[0], p[1]);
    }
    for (let i = 0; i < q.length; i += 2) {
      const n = o[q[i] * w + q[i + 1]] + 1;
      for (let j = 0; j < 4; j++) {
        const y = q[i] + DIR[j][0],
          c = q[i + 1] + DIR[j][1];
        if (y < S.top || c < S.col || y >= y1 || c >= c1) continue;
        const v = g[y][c],
          k = y * w + c;
        if (v === 1 || (v === 2 && !thru) || o[k] !== undefined) continue;
        o[k] = n;
        q.push(y, c);
      }
    }
    return o;
  });
  const line = (S, y, c, [a, b], n, stop) => {
    const o = [];
    let k = stop || 0;
    for (let i = 1; i <= n; i++) {
      const p = [y + a * i, c + b * i];
      if (wall(S, ...p)) break;
      o.push(p);
      if (k && at(S, ...p) && !--k) break;
    }
    return o;
  };
  const front = (y, c, [a, b]) =>
    a
      ? [
          [y + a, c - 1],
          [y + a, c],
          [y + a, c + 1]
        ]
      : [
          [y - 1, c + b],
          [y, c + b],
          [y + 1, c + b]
        ];
  const box = (X.box = (S, y, c, r) => {
    const o = [];
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (on(S, y + a, c + b)) o.push([y + a, c + b]);
    return o;
  });
  const bodies = (S, L, not) => {
    const o = [];
    for (const p of L) {
      const u = at(S, ...p);
      if (u && u !== not && !o.includes(u)) o.push(u);
    }
    return o;
  };
  const way = (X.way = (a, e) => {
    const [y, c] = mid(e),
      [q, r] = mid(a),
      dy = y - q,
      dc = c - r;
    return Math.abs(dy) >= Math.abs(dc) ? [Math.sign(dy) || 1, 0] : [0, Math.sign(dc)];
  });
  const near = (S, u) => S.foes.filter(e => e.hp > 0 && e !== u && !e.prop && gap(e, u) <= 1),
    /* how far what you leave on them goes over to others: those awake within R.spread, and whoever is right beside */
    round = (S, u) => S.foes.filter(e => e.hp > 0 && e !== u && !e.prop && gap(e, u) <= (e.slp ? 1 : R.spread)),
    froze = (X.froze = e => (e.st.chill || 0) >= R.freeze || e.ice > 0);

  // ---------- companies (12.0) ----------
  // S.cmds: [{ k, id, pk }] the orders that hold now, k in ORDERS, id the captain. Objects in it are never changed, only taken out or replaced.
  // then: what he will order when your turn ends, was: what he ordered before (14.1, turns_)
  // further off than this, a boss walks a square more, and walks while he winds up as well: nobody shoots him from the far end for nothing
  const AFAR = 3;
  const under = (X.under = (S, e, k) => (S.cmds || []).some(o => o.k === k && o.pk === e.pk)),
    /* three or fewer left and nobody on his way: they do not run and do not hang back, they close in */
    closing = (X.closing = S => !S.quiet && !S.waves.length && ((L => L.length > 0 && L.length <= R.close && !L.some(e => e.boss))(awake(S)))),
    cornered = (X.cornered = S => S.w.tier >= 3 && closing(S)),
    pace = (X.pace = (S, e) => (e.stuck ? 0 : e.mv ? e.mv + (under(S, e, 'quick') || (e.cap && under(S, e, 'lead')) || (!e.run && closing(S)) || (e.boss && gap(e, prey(S, e)) > AFAR) ? 1 : 0) + (S.w.tier >= 3 ? Math.min(R.chase, e.dry || 0) : 0) : 0));
  // the gap in the mill wheel: along the columns and back again
  const lane = (S, n) => ((w, p) => (p < w ? p : 2 * w - 2 - p))(CN(S), n % (2 * CN(S) - 2));
  // the other one of two who have somebody between them: straight across from e, as seen from t
  const pinch = (X.pinch = (S, e, t) => {
    if (!e.id || e.prop || t.thing || gap(e, t) !== 1 || (t === S.me && S.fast)) return null; /* Stand Fast: nobody catches you between two */
    const c = cellsOf(e).find(p => Math.max(Math.abs(p[0] - t.y), Math.abs(p[1] - t.c)) === 1 && ((x => x && x !== e && x.side === 'foe' && !x.slp && !x.prop)(at(S, 2 * t.y - p[0], 2 * t.c - p[1]))));
    return c ? at(S, 2 * t.y - c[0], 2 * t.c - c[1]) : null;
  });
  // Pile On (12.0): half as hard again with one of yours next to him, twice as hard with one straight across him from you
  X.piled = (S, me, t) => {
    const L = S.pals.filter(p => p.hp > 0 && !p.thing && gap(p, t) <= 1);
    if (!L.length) return 1;
    const across = ([y, c], p) => {
      const a = p.y - y,
        b = p.c - c,
        q = y - me.y,
        r = c - me.c;
      return Math.max(Math.abs(a), Math.abs(b)) === 1 && Math.sign(q) === a && Math.sign(r) === b && (!q || !r || Math.abs(q) === Math.abs(r));
    };
    return cellsOf(t).some(k => L.some(p => across(k, p))) ? 2 : 1.5;
  };
  const broken = (S, u) => {
    for (const o of (S.cmds || []).filter(o => o.id === u.id)) {
      S.cmds = S.cmds.filter(q => q !== o);
      const L = awake(S).filter(e => e !== u && e.pk === o.pk);
      emit(S, { t: 'broke', id: u.id, k: o.k, ids: L.map(e => e.id) });
      for (const e of L) give(S, e, 'weak', 2, 1);
    }
  };
  // how many of a captain's company still stand, himself not counted, with those on their way
  const stand = (S, u) => awake(S).filter(e => e !== u && e.pk === u.pk).length + S.waves.flatMap(w => w.ks.filter(k => (k.u ? k.u.pk : w.pk) === u.pk)).length;
  // half of them are down: he says what comes next, and a turn later that is his order in place of the first. Once a captain. A frozen one has to wait
  const turns_ = S => {
    S.cmds = (S.cmds || []).map(o => {
      const u = S.foes.find(e => e.id === o.id && e.hp > 0),
        a = S.w.packs[o.pk]?.act;
      if (!u || froze(u) || u.thaw /* he has just missed his turn */ || o.was || !ORDERS[a]?.act) return o;
      if (o.then) {
        emit(S, { t: 'act', id: u.id, k: o.then, pk: o.pk, ids: awake(S).filter(e => e !== u && e.pk === o.pk).map(e => e.id) });
        return { k: o.then, id: o.id, pk: o.pk, was: o.k };
      }
      const n = stand(S, u);
      if (!u.of || !n || n * 2 > u.of - 1) return o;
      emit(S, { t: 'told', id: u.id, k: a });
      return { ...o, then: a };
    });
  };
  const grudge = (S, u) => {
    if (u.cap || !under(S, u, 'grudge')) return;
    for (const e of awake(S)) if (e !== u && e.pk === u.pk) give(S, e, 'might', Math.max(1, Math.round(R.grudge * S.B)));
  };
  // a keg goes off. What it does to them grows with their life, what it does to you with their blows
  const blast = (S, u) => {
    const d = D(u).pop;
    emit(S, { t: 'boom', y: u.y, c: u.c, r: 1, ty: 'fire' });
    const L = box(S, u.y, u.c, 1),
      him = { side: 'us', st: {} };
    for (const t of bodies(S, L, u)) {
      if (t.hp <= 0 || (u.spare && t.side === 'us')) continue;
      if (t.slp) wake(S, t.pk, 'hit');
      /* one of your own (15.0, Mind the Keg): what the card said, to them */ const [w] = t.prop ? [1] : u.pw && t.side === 'foe' ? amount(S, him, t, weigh(S, t, u.pw)) : amount(S, { side: 'foe', st: {} }, t, Math.round(d * (t.side === 'foe' ? S.L * (t.boss ? 0.7 : 1) : S.B)));
      emit(S, { t: 'hit', id: t.id, by: u.id, d: w, g: Math.min(t.g, w), ty: 'fire', burst: 1 });
      if (t === S.me) S.by = D(u).n;
      lose(S, t, w, 'hit', u);
      if (t.foot > 0) trouble(S, t, 'ground');
      if (S.over) return;
      if (u.pfx && t.side === 'foe' && !t.prop) for (const k in u.pfx) give(S, t, k, u.pfx[k], 1);
    }
    const O = L.filter(p => oil(S, ...p));
    if (O.length) light(S, O, 2);
  };

  // ---------- one signature a class: SIGX[class][when](S, ...) is called by sigs(S, when, ...). Words in SIGS (fight_data.js) ----------
  // signatures
  const SIGX = (X.SIGX = {
    // breath on the slate. S.debt: for each open mark the turns left. due: end of the round. Whoever falls by your hand, your words or your shoves pays the oldest
    reaver: {
      dies: (S, u, why, src) => {
        if (u.side !== 'foe' || !S.debt?.length || src?.pal || src?.side === 'foe') return;
        S.debt = S.debt.slice(1);
        emit(S, { t: 'paid', n: S.debt.length });
        heal(S, S.me, paidOf(S));
      },
      due: S => {
        if (!S.debt?.length || (S.clear && !awake(S).length)) return;
        const L = S.debt.map(n => n - 1),
          v = debtOf(S);
        S.debt = L.filter(n => n > 0);
        for (const n of L)
          if (n <= 0 && !S.over) {
            const d = Math.min(v, S.me.hp - 1); /* it leaves you 1 life: nobody falls to his own slate */
            emit(S, { t: 'due', d });
            lose(S, S.me, d, 'debt');
          }
      },
      rest: S => {
        if (S.debt?.length) emit(S, { t: 'paid', n: 0 });
        S.debt = [];
      },
      sig: S => {
        const why = S.quiet || S.over ? 'Nobody is awake.' : S.lent ? 'Once a turn.' : (S.debt || []).length >= 3 ? 'Three marks are open.' : null;
        return { can: !why, why, val: (S.debt || []).slice(), cost: debtOf(S), d: SIGS.reaver.d.replace('{x}', debtOf(S)).replace('{h}', paidOf(S)) };
      }
    },
    // one card up the sleeve: { id, u, hid: 1 }
    stalker: {
      sig: S => {
        const why = S.quiet || S.over ? 'Nobody is awake.' : S.hidden ? 'Once a fight.' : !S.hand.length ? 'No card to hide.' : null;
        return { can: !why, why, val: S.hand.find(k => k.hid)?.u || 0 };
      }
    },
    // the raised keep one thing (TAKES). falls: gives 1 if he gets up again
    binder: {
      falls: (S, u) => {
        if (!TAKES[u.trait]?.again || u.again) return 0;
        u.again = 1;
        u.hp = Math.ceil(u.max / 2);
        emit(S, { t: 'saved', id: u.id });
        return 1;
      },
      dies: (S, u) => {
        if (u.side === 'foe') {
          if (!wet(S, u.y, u.c)) S.graveOf = { ...S.graveOf, [key(S, u.y, u.c)]: u.k };
          return;
        }
        if (!TAKES[u.trait]?.pop) return;
        emit(S, { t: 'boom', y: u.y, c: u.c, r: 1, ty: 'fire' });
        for (const e of near(S, u)) if (!e.slp && !S.over) hit(S, u, e, popOf(S, u.trait), { ty: 'fire' });
      },
      sig: S => ({ val: S.graves.filter(k => TAKES[S.graveOf?.[k]]).length })
    },
    // fire that is passed on: to the nearest within R.pass of the dead, straight beside before slantwise, then the one with most life left. No word rules, so nothing doubles it
    pyre: {
      dies: (S, u) => {
        const t = passTo(S, u);
        if (!t) return;
        emit(S, { t: 'pass', a: u.id, b: t.id, n: u.st.burn });
        give(S, t, 'burn', u.st.burn);
      },
      sig: S => ({ val: awake(S).filter(e => passTo(S, e)).length })
    },
    // Thunder nobody used waits in the rods. end: put away. take: what the next Thunder brings along. dies: the last rod takes it with him
    storm: {
      end: S => {
        const n = storing(S);
        if (!n) return;
        S.store = (S.store || 0) + n;
        emit(S, { t: 'store', n: S.store });
      },
      dies: S => {
        if (!rodsOf(S).length) S.store = 0;
      },
      /* nc: cards towards Thunder this turn. next: the next card brings it. struck: it has come for this turn. rod: is there one, standing or in the deck */ sig: S => {
        const nc = S.quiet ? 0 : S.nc || 0;
        return { val: S.store || 0, more: storing(S), nc, next: nc === 2 || (nc === 1 && !!has(S, 'thunder2')), struck: nc >= 3, up: rodsOf(S).length > 0, rod: rodsOf(S).length > 0 || [...S.draw, ...S.disc, ...S.hand, ...S.gone].some(k => X.card(S, k)?.rod) };
      }
    }
  });
  const sigs = (S, on_, ...a) => SIGX[S.K.cls]?.[on_]?.(S, ...a);
  X.sig = S => {
    const c = S.K.cls,
      Q = SIGX[c];
    return Q ? { ...SIGS[c], can: false, why: null, val: 0, ...Q.sig?.(S) } : null;
  };
  const debtOf = S => Math.max(1, Math.round(S.K.s.life * R.debt)),
    paidOf = S => Math.max(1, Math.round(S.K.s.life * R.paid)),
    popOf = (S, kind) => Math.round((TAKES[kind].pop * S.K.ps.strike) / 10);
  X.borrow = S => {
    if (S.K.cls !== 'reaver' || !X.sig(S).can) return false;
    S.lent = 1;
    S.debt = [...(S.debt || []), 3];
    S.breath++;
    emit(S, { t: 'mark', n: S.debt.length });
    return true;
  };
  X.hide = (S, i) => {
    const k = S.hand[i];
    if (S.K.cls !== 'stalker' || !k || !X.sig(S).can) return false;
    S.hidden = 1;
    S.hand[i] = { ...k, hid: 1 };
    emit(S, { t: 'hide', id: k.id, u: k.u });
    return true;
  };
  // where the dead can get up once the first has: where somebody fell, or out of a hatch (12.0)
  X.openTo = (S, y, c) => S.graves.includes(key(S, y, c)) || !!S.w.hatch?.some(q => q[0] === y && q[1] === c);
  // who lies on a square and what he would keep, with its figure. null: a plain Husk
  X.takesAt = (S, y, c) => {
    const kind = S.K.cls === 'binder' && S.graves.includes(key(S, y, c)) && S.graveOf?.[key(S, y, c)];
    return TAKES[kind] ? { kind, who: FOES[kind].n, n: TAKES[kind].n, d: X.traitText(S, kind) } : null;
  };
  X.traitText = (S, kind) => TAKES[kind].d.replace('{pop}', TAKES[kind].pop && popOf(S, kind));
  const passTo = (X.passTo = (S, u) => {
    if (S.K.cls !== 'pyre' || u.side !== 'foe' || !u.st.burn) return null;
    const far = e => {
      const [y, c] = mid(e),
        [q, r] = mid(u);
      return Math.abs(y - q) + Math.abs(c - r);
    };
    return (
      awake(S)
        .filter(e => e !== u && gap(e, u) <= R.pass)
        .sort((a, b) => gap(a, u) - gap(b, u) || far(a) - far(b) || b.hp - a.hp)[0] || null
    );
  });
  const rodsOf = S => S.pals.filter(p => p.hp > 0 && p.k === 'rod');
  // cards since the last Thunder of this turn: what End turn would put away
  const storing = S => {
    if (S.K.cls !== 'storm' || S.quiet || !rodsOf(S).length) return 0;
    const n = S.nc >= 3 ? S.nc - 3 : has(S, 'thunder2') && S.nc === 2 ? 0 : S.nc;
    return Math.min(R.store - (S.store || 0), n);
  };
  // the squares stored Thunder strikes. Two rods: along the row of the upper one, then straight down to the lower. One rod, or two side by side: all next to them
  X.arcCells = S => {
    const [a, b] = rodsOf(S).sort((p, q) => p.y - q.y || p.c - q.c);
    if (!a) return [];
    const o = [];
    if (b) {
      const d = Math.sign(b.c - a.c);
      for (let c = a.c; c !== b.c; c += d) o.push([a.y, c]);
      for (let y = a.y; y <= b.y; y++) o.push([y, b.c]);
    }
    const L = o.length > 2 ? o : rodsOf(S).flatMap(p => box(S, p.y, p.c, 1)),
      seen = {};
    return L.filter(p => {
      const k = key(S, ...p);
      if (seen[k] || wall(S, ...p) || [a, b].some(r => r && r.y === p[0] && r.c === p[1])) return false;
      return (seen[k] = true);
    });
  };

  // ---------- what sets off what ----------
  const count = (S, rid, lim) => {
    const n = S.cnt[rid] || 0;
    if (lim && n >= lim * (has(S, rid) || 1)) return false;
    S.cnt[rid] = n + 1;
    return true;
  };
  const fire_ = (X.trigger = (S, on_, e, sub) => {
    const L = S.K.hooks[on_];
    if (!L || S.over || S.deep > 5) return;
    S.deep = (S.deep || 0) + 1;
    for (const rid of L) {
      const Q = RULES[rid],
        w = Q.on.split(':')[1];
      if (w && w !== sub) continue;
      let n = 1;
      if (Q.if && !Q.per) {
        if (Q.if === 'third' ? S.nc !== 3 : Q.if === 'alone' ? near(S, S.me).some(x => !x.slp) : !(e && e.st[Q.if])) continue;
      }
      if (Q.per) {
        n = awake(S).filter(x => x.st[Q.per]).length;
        if (!n) continue;
      }
      if (!count(S, rid, Q.lim)) continue;
      for (const a of Q.do) effect(S, a, e, n * (on_ === 'fight' || on_ === 'held' || on_ === 'start' ? has(S, rid) : 1));
    }
    S.deep--;
  });
  const effect = (S, [k, n, who], e, times = 1) => {
    if (S.over && k !== 'heal') return;
    n *= times;
    if (k === 'breath') {
      if (S.mine) {
        S.breath += n;
        emit(S, { t: 'gain', k, n });
      } else S.nbreath += n;
      return;
    }
    if (k === 'nbreath') {
      S.nbreath += n;
      return;
    }
    if (k === 'draw') {
      if (S.mine) S.owe += n;
      else S.ndraw += n;
      return;
    }
    if (k === 'guard') return give(S, S.me, 'guard', sc(S, 'guard', n));
    if (k === 'might') return give(S, S.me, 'might', Math.max(1, sc(S, 'strike', n)));
    if (k === 'tmight') {
      const v = Math.max(1, sc(S, 'strike', n));
      S.tmight = (S.tmight || 0) + v;
      return give(S, S.me, 'might', v);
    }
    if (k === 'heal') return heal(S, S.me, sc(S, 'life', n));
    if (k === 'win') return winBack(S, sc(S, 'life', n));
    if (k === 'mheal') {
      for (const p of pals(S)) heal(S, p, sc(S, 'life', n));
      return;
    }
    if (k === 'flask') {
      S.fl = Math.min(S.K.flasks, S.fl + n);
      return;
    }
    if (k === 'step') {
      if (S.mine) S.free += n;
      else S.nfree += n;
      return;
    }
    if (k === 'mstrike') {
      for (const p of pals(S)) palHit(S, p);
      return;
    }
    const L = who === 'it' ? [e] : who === 'by' ? round(S, e) : who === 'near' ? near(S, S.me).filter(x => !x.slp) : who === 'rods' ? awake(S).filter(x => [S.me, ...rodsOf(S)].some(r => gap(r, x) <= 1)) : who === 'lead' ? awake(S).sort((p, q) => !!q.boss - !!p.boss || !!q.cap - !!p.cap || q.hp - p.hp).slice(0, 1) : awake(S);
    for (const t of L)
      if (t && t.hp > 0 && t.side === 'foe')
        k === 'hit'
          ? (emit(S, { t: 'tick', id: t.id, k: 'spark', d: sc(S, 'strike', n) }), lose(S, t, sc(S, 'strike', n), 'hit'))
          : give(S, t, k, CR[k] ? sc(S, 'craft', n) : n, 1);
  };
  const heal = (S, u, n) => {
    const v = Math.min(n, u.max - u.hp);
    if (v > 0 && u.hp > 0) {
      u.hp += v;
      emit(S, { t: 'heal', id: u.id, n: v });
    }
  };

  // 15.0: S.bled is the life he lost since his last turn ended, by a blow or by his own hand. Whatever wins it back takes it off again, so nobody gains by waiting
  const winBack = (S, n) => {
    const v = Math.min(S.bled || 0, Math.round(n));
    if (v <= 0) return;
    S.bled -= v;
    heal(S, S.me, v);
  };
  // the Barber Surgeon: the first card that hits each turn takes a tenth of his life (S.lentB) and hits twice as hard (S.hard, for this card only). repay: it comes back
  const lend = (S, c) => {
      S.hard = 0;
      if (!(c.v || c.by) || c.clear || !has(S, 'x_bell_infirm') || !count(S, '_lend', 1)) return;
      S.hard = 1;
      const v = Math.min(S.me.hp - 1, Math.round(S.me.max / 10));
      if (v <= 0) return;
      S.me.hp -= v;
      S.lentB = (S.lentB || 0) + v;
      emit(S, { t: 'tick', id: 'me', k: 'pay', d: v });
    },
    repay = (S, v) => {
      if (!v) return;
      S.lentB = Math.max(0, (S.lentB || 0) - v);
      heal(S, S.me, v);
    };
  // the Lychgate: Might that comes to him in his own turn sends his dead, twice a turn, if one of them reaches anybody
  const rung = S => {
    if (!S.mine || S.over || !has(S, 'x_parish_bell')) return;
    const L = pals(S).filter(p => reachOf(S, p).length);
    if (L.length && count(S, '_rung', 2)) for (const p of L) palHit(S, p);
  };

  // ---------- who gets hurt, and how much ----------
  // o.from: where the blow comes from. o.card: it is one of yours. Gives [damage, 1 front | -1 behind | 0]
  const amount = (X.amount = (S, src, t, d, o = {}) => {
    let v = d + (src.st.might || 0) + (src.pal && has(S, 'mhired') ? S.me.st.might || 0 : 0),
      sd = 0,
      was = d;
    /* 15.0 */ if (src.pal && src.g > 0 && has(S, 'x_infirm_parish')) v += Math.floor(src.g / 3);
    if (o.card && src === S.me && S.hard) v *= 2;
    /* what a blow on you is made of, for whoever asks (o.of: { own, might, pinch ... }, adding up to it) */ const of = o.of,
      by = of && (k => (v !== was && (of[k] = (of[k] || 0) + v - was), (was = v)));
    if (of) (of.own = d), by('might');
    const foe = t.side === 'foe',
      mine = src.side === 'us';
    if (mine && foe && o.card) {
      if (has(S, 'gfresh') && t.hp === t.max) v += sc(S, 'strike', 3);
    }
    if (src.st.weak || (!mine && has(S, 'dread') && gap(src, S.me) <= 1 && src.id) || (src.side === 'foe' && src.st.burn && has(S, 'fuse'))) v *= R.weak;
    by?.('weak');
    if (t.st.exposed) v *= R.exposed;
    by?.('exposed');
    if (!mine && t.side === 'us' && src.id) {
      if (pinch(S, src, t)) v *= R.pinch;
      by?.('pinch');
      if (!src.boss && cornered(S)) v *= R.corner; /* the last of them have nothing to lose (13.0) */
      by?.('corner');
      if (S.din && t === S.me && v > 0) v += R.din.blow * S.din * S.me.max; /* the louder it is, the harder they hit. A share of his life: nobody grows out of it */
      by?.('din');
      if (t === S.me && S.struck && under(S, src, 'pile')) v *= 1 + R.pile * Math.min(R.pileMax, S.struck);
      by?.('pile');
      if (under(S, src, 'lead') && S.foes.some(e => e.cap && e.hp > 0 && e.pk === src.pk && gap(e, src) <= R.leadR)) v *= R.lead;
      by?.('lead');
      if (under(S, src, 'all')) v *= R.all;
      by?.('all');
    }
    if (mine && foe && under(S, t, 'ranks') && near(S, t).some(e => !e.slp && e.pk === t.pk)) v *= R.ranks;
    if (mine && foe && under(S, t, 'all')) v *= R.allMe;
    if (o.from && foe) {
      sd = side(t, ...o.from);
      if (t.slp) sd = dng(S, 'light') ? 0 : -1;
      if ((o.fresh && t.hp === t.max) || o.bk /* Nobody Saw found him so when it was played */) sd = -1;
      if (o.farX && o.card && gap(src, t) >= R.far) v *= o.farX;
      if (sd < 0) v *= (t.slp && has(S, 'ghush')) || dng(S, 'hide') ? 3 : o.backX || (has(S, 'wbehind') && mine ? 2.5 : R.back);
      else if (sd > 0 && D(t).shell) v *= R.shell;
      else if (sd > 0 && dng(S, 'hide')) {
        v *= 0.67;
        sd = 0;
      } else {
        if (!sd && mine && has(S, 'wside')) v *= 1.5;
        sd = 0;
      }
    }
    if (mine && foe) {
      if (froze(t) && has(S, 'shatter')) v *= 2;
      if (o.card && !src.pal && has(S, 'hpile')) v *= X.piled(S, src, t);
      if (o.cid && D(t).learn && t.knows && t.knows.includes(o.cid)) v *= 0.3;
      if (D(t).choir) v = v;
    }
    if (!mine && has(S, 'p_swell') && src.id) v *= 2;
    by?.('swell');
    if (!mine && foe && has(S, 'triple')) v *= 3;
    if (mine && foe && t.lead && dng(S, 'guards') && S.foes.some(e => e !== t && !e.prop && e.hp > 0 && gap(e, t) <= 1)) v *= 0.5;
    if (t.trait && TAKES[t.trait].shell && !mine && src.id && side(t, ...mid(src)) > 0) {
      v *= R.shell;
      sd = 1;
    }
    if (t.tr === 'warded' && !t.wd) v = 0;
    by?.('else');
    return [Math.max(0, Math.round(v)), sd];
  });
  // what adds up has a limit on a boss: Burn, Poison or Bleed takes a share of his full life at most at one time (T10.bite)
  const bite = (X.bite = (u, v) => (u.boss ? Math.min(v, Math.ceil(u.max * R.bite)) : v));
  // and the first time he is under half of his life he shakes off half of all three. Not while a new one is left on him: those come after
  const shake = (S, u) => {
    if (!u.boss || u.shook || u.hp <= 0 || u.hp * 2 > u.max) return;
    u.shook = 1;
    let any = 0;
    for (const k in CR)
      if (u.st[k]) {
        any = 1;
        u.st[k] = Math.floor(u.st[k] / 2);
        if (!u.st[k]) delete u.st[k];
      }
    if (any) emit(S, { t: 'shake', id: u.id });
  };
  const lose = (X.lose = (S, u, v, why, src) => {
    if (u.hp <= 0 || v < 0) return 0;
    if (CR[why]) v = bite(u, v);
    const g = why === 'hit' || why === 'bump' ? Math.min(u.g, v) : 0;
    u.g -= g;
    let l = v - g;
    if (u.foot > 0 && why !== 'burst' && !(why === 'deep' && v >= DROWN)) {
      /* whoever drowns, drowns. Water that only hurts him is like any other blow */
      const most = Math.max(0, footCap(u) - (u.lost || 0));
      if (l > most) {
        u.held = (u.held || 0) + l - most;
        l = most;
        const w = S.ev?.findLast(e => e.id === u.id && ['hit', 'tick', 'bump'].includes(e.t));
        if (w) w.d = Math.min(w.d, g + l); /* the figure over his head is what it took */
        emit(S, { t: 'firm', id: u.id, n: u.held });
      }
    }
    if (u.side === 'foe') u.lost = (u.lost || 0) + l;
    if (u.max < l && why !== 'deep') l = Math.min(l, 9999);
    /* asif (ahead): he stays on his feet, so that what comes after the last blow is counted too */ const last = u === S.me && l >= u.hp;
    if (u === S.me && l >= u.hp && has(S, 'vone') && !S.saved) {
      S.saved = 1;
      l = u.hp - 1;
      emit(S, { t: 'saved', id: 'me' });
    }
    if (u.pal && l >= u.hp && u.oaths && u.oaths.includes('last') && !S.psaved) {
      S.psaved = 1;
      l = u.hp - 1;
      emit(S, { t: 'saved', id: u.id });
    }
    if (S.asif && last && !(l < u.hp)) l = u.hp - 1;
    u.hp = Math.max(0, u.hp - l);
    if (u === S.me && l) {
      S.hurt += l;
      S.bled = (S.bled || 0) + l;
      if (why === 'hit' && !S.mine) S.hitme = 1;
    }
    if (u.hp <= 0) dies(S, u, why, src);
    else shake(S, u);
    return l;
  });
  const dies = (S, u, why, src) => {
    if (u.pal && sigs(S, 'falls', u)) return;
    emit(S, { t: 'die', id: u.id, why, y: u.y, c: u.c, ...(u.side === 'foe' && u.did === S.turn ? { did: 1 } : {}) }); // did: he had had his turn
    if (u === S.me) {
      S.over = 'lost';
      return;
    }
    if (u.prop) return void (why === 'deep' || blast(S, u)); /* under water it only sinks */
    sigs(S, 'dies', u, why, src);
    if (u.side === 'us') {
      if (!u.thing) fire_(S, 'mfall', src || u);
      return;
    }
    S.kills++;
    S.tk++;
    if (S.mine && S.tk >= R.rush && !S.rushed) {
      S.rushed = 1;
      emit(S, { t: 'rush', id: u.id });
      effect(S, ['breath', 1]);
      effect(S, ['draw', 1]);
    }
    if (why !== 'din' && !wet(S, u.y, u.c)) S.graves.push(key(S, u.y, u.c));
    if (u.st.bleed && has(S, 'bheir')) {
      const t = awake(S)
        .filter(e => e !== u)
        .sort((a, b) => gap(a, u) - gap(b, u))[0];
      if (t) give(S, t, 'bleed', u.st.bleed);
    }
    grudge(S, u);
    const first = !S.dead1 && !u.up;
    if (first) S.dead1 = u.id;
    if (u.cap) broken(S, u);
    drops(S, u);
    if (first && why !== 'din' /* swallowed is gone */ && awake(S).some(e => D(e).raise && e !== u) && !u.boss && !D(u).raise) {
      const e = { ...cu(u), hp: Math.max(1, Math.round(u.max * 0.4)), up: 1, cap: 0, purse: 0, carry: null, wears: null, st: {}, g: 0, id: 'e' + ++S.eid, isnew: 1, foot: 0, ways: [], lost: 0, held: 0, trip: 0, fell: 0 }; /* nor has he any footing left */
      const spot = box(S, u.y, u.c, 1).find(p => !at(S, ...p) && !wall(S, ...p) && !wet(S, ...p));
      if (spot) {
        [e.y, e.c] = spot;
        S.foes.push(e);
        next(S, e);
        aimed(S, e);
        emit(S, { t: 'spawn', id: e.id, how: 'rise' });
      }
    }
    if (why !== 'din') hear(S, R.din.kill, 'kill'); /* whoever or whatever did it, and whenever: a build that burns them or sends others is no quieter */
    if (S.mine) {
      fire_(S, 'kill', u);
    }
    if (why === 'burn' || why === 'poison' || why === 'bleed') fire_(S, 'wordkill', u, why);
    if (src && src.pal) fire_(S, 'mkill', u);
    if ((D(u).pop || u.tr === 'burst' || (dng(S, 'gas') && !u.boss)) && !S.over && !u.popped) {
      u.popped = 1;
      const v = Math.round((D(u).pop || (u.tr === 'burst' ? 9 : 11)) * S.B),
        gas = !D(u).pop && u.tr !== 'burst';
      emit(S, { t: 'boom', y: u.y, c: u.c, r: 1, ty: 'fire' });
      const O = box(S, u.y, u.c, 1).filter(p => oil(S, ...p));
      if (O.length) light(S, O, 2);
      for (const t of bodies(S, box(S, u.y, u.c, 1), u)) {
        if (t.hp <= 0) continue;
        if (t.slp) wake(S, t.pk, 'hit');
        if (t === S.me) S.by = D(u).n;
        const [w] = amount(S, { side: 'foe', st: {} }, t, gas && t.side === 'foe' ? Math.round(v / 3) : v);
        emit(S, { t: 'hit', id: t.id, by: u.id, d: w, g: Math.min(t.g, w), ty: 'fire', burst: 1 });
        const gone = lose(S, t, w, 'hit');
        if (t.foot > 0) trouble(S, t, 'ground');
        if (S.over) return;
        if (gone && t.side === 'us' && !t.thing && D(u).popFx) for (const k in D(u).popFx) give(S, t, k, sore(S, D(u).popFx[k]));
      }
    }
    if (u.boss && !mode(S, 'boss', u)) {
      S.over = 'won';
      emit(S, { t: 'over', how: 'won' });
      return;
    }
    mode(S, 'die', u);
    if (!S.over) settle_(S);
  };
  // what somebody had on him: what he wears (an item) and what he carries
  const drops = (S, u) => {
    /* a captain's purse: double if at least half of his company still stand */
    const half = u.cap && u.of && stand(S, u) >= (u.of - 1) / 2;
    for (const g of [u.wears && { k: 'item', it: u.wears }, u.carry, u.purse && { k: 'salt', n: Math.round(u.purse * (half ? R.purse : 1)), purse: half ? 2 : 1 }])
      if (g) {
        S.got.push(g);
        emit(S, { t: 'loot', id: u.id, what: g, y: u.y, c: u.c });
      }
  };
  // since 12.0 nobody runs because others are down: a company stands until it is beaten
  X.runsAt = () => ({ will: false, why: 'They stand until the last of them is down.', left: 0 });
  const settle_ = S => {
    if (S.over || S.quiet) return;
    const L = awake(S);
    if (L.some(e => e.boss || e.run)) return;
    const more = S.waves.length || mode(S, 'more'),
      full = more && !mode(S, 'more') && S.waves.every(w => w.full); /* the rest only wait for room: those who would never make any go */
    if (
      L.length &&
      (!more || (full && L.length >= R.most)) &&
      !L.some(e => {
        const d = D(e);
        return d.loop || !['light', 'mend'].includes(d.blow.k) || (d.alt && d.alt.d);
      })
    )
      for (const e of L) {
        e.hp = 0;
        S.kills++;
        S.fled++;
        drops(S, e);
        emit(S, { t: 'flee', id: e.id, why: 'harmless' });
        S.cmds = [];
      } /* nobody left who could hurt anybody */
    else if (L.length && (!more || (full && S.turn >= R.last))) {
      const late = (!more && L.length === 1 && S.turn >= R.late) || S.turn >= R.last /* no fight without a boss goes on for ever */;
      if (late)
        for (const e of L) {
          e.hp = 0;
          S.kills++;
          S.fled++;
          drops(S, e);
          emit(S, { t: 'flee', id: e.id, why: 'late' });
          S.cmds = [];
        }
    }
    if (!awake(S).length && !more) S.clear = 1;
  };
  const hit = (X.hit = (S, src, t, d, o = {}) => {
    if (!t || t.hp <= 0 || S.over) return 0;
    if (t.prop) {
      emit(S, { t: 'hit', id: t.id, by: src.id, d: 1, g: 0, ty: o.ty || 'phys' });
      return lose(S, t, 1, 'hit', src);
    }
    const of = S.ev && t === S.me && src.side === 'foe' ? {} : null;
    let [v, sd] = amount(S, src, t, d, of ? { ...o, of } : o);
    if (t.slp) {
      wake(S, t.pk, 'hit');
      o = { ...o, nap: 1 }; /* struck asleep: he had no footing to lose */
    }
    if (t.tr === 'warded' && !t.wd && src.side === 'us') t.wd = 1;
    const foe = t.side === 'foe';
    if (foe && o.card && src === S.me) t.hk = S.turn; /* you hit him this turn: Hooks Outward */
    if (foe && src.side === 'us' && D(t).choir) {
      const C = awake(S).filter(e => D(e).choir);
      if (C.length > 1) {
        v = Math.round(v / C.length);
        for (const e of C)
          if (e !== t) {
            emit(S, { t: 'hit', id: e.id, by: src.id, d: v, g: Math.min(e.g, v), ty: 'void' });
            lose(S, e, v, 'hit', src);
          }
      }
    }
    if (foe && src.side === 'us' && !D(t).cover) {
      const m = S.foes.find(e => e.hp > 0 && !e.slp && D(e).cover && gap(e, t) <= 1);
      if (m) {
        const h = Math.round(v / 2);
        v -= h;
        emit(S, { t: 'hit', id: m.id, by: src.id, d: h, g: Math.min(m.g, h), ty: 'phys' });
        lose(S, m, h, 'hit', src);
      }
    }
    const g = Math.min(t.g, v),
      whole = v > 0 && g === v,
      h0 = t.hp;
    emit(S, { t: 'hit', id: t.id, by: src.id, d: v, g, back: sd < 0, shell: sd > 0, ty: o.ty || 'phys', ...(of ? { of } : {}) });
    if (t === S.me && src.side === 'foe') S.struck = (S.struck || 0) + 1;
    const l = lose(S, t, v, 'hit', src);
    if (foe && t.foot > 0 && !o.nap) {
      if (src.side === 'foe') trouble(S, t, 'ground');
      else if (src.pal) trouble(S, t, 'hand');
      else if (o.card && S.nc >= 3) trouble(S, t, 'third');
      if (sd < 0 && src === S.me) trouble(S, t, 'back');
    }
    if (foe && o.card && src === S.me && !S.over) {
      /* the Quarantine Dock (15.0): what is on him already bites, not what this card brings */
      if (t.hp > 0 && t.st.poison && has(S, 'x_marsh_gate') && gap(src, t) >= R.far) {
        const q = bite(t, 2 * t.st.poison);
        emit(S, { t: 'tick', id: t.id, k: 'poison', d: q });
        lose(S, t, q, 'poison');
        if (S.over) return l;
      }
      /* the Blind Alley (15.0) */
      if (sd < 0 && t.hp <= 0 && l > 0 && has(S, 'x_gate_stairs') && count(S, '_alley', 1)) S.alley = 1;
    }
    if (o.cid && foe && D(t).learn) t.knows = [...(t.knows || []), o.cid];
    if (l > 0 && src.trait && TAKES[src.trait].latch) heal(S, src, l);
    if (src.side === 'foe' && src.hp > 0) {
      if (t === S.me) S.by = D(src)?.n || src.n;
      if (g && t === S.me && src.hk === S.turn && has(S, 'spike')) {
        const q = Math.max(1, Math.round(g / (has(S, 'keep') ? 1 : 2)));
        emit(S, { t: 'tick', id: src.id, k: 'spike', d: q });
        lose(S, src, q, 'spike');
      }
      if (t === S.me && l > 0) fire_(S, 'hurt', src);
      if (t === S.me && whole) {
        trouble(S, src, 'block');
        fire_(S, 'block', src);
        if (has(S, 'gdraw')) for (const k in CR) ease(S, t, k, 0);
      }
      if (t === S.me && l > 0 && dng(S, 'cuts')) give(S, t, 'bleed', sore(S, 2));
      if (l > 0 && D(src).latch) {
        heal(S, src, l);
        give(S, src, 'might', Math.round(D(src).latch * S.B));
      }
      if (t.oaths && t.oaths.includes('grudge')) give(S, t, 'might', Math.round((2 * S.K.ps.strike) / 10));
    }
    if (foe && t.hp > 0 && D(t).split && l > 0 && (t.sp || 0) < 2 && h0 > 3) {
      const spot = box(S, t.y, t.c, 1).find(p => !at(S, ...p) && !wall(S, ...p) && !wet(S, ...p));
      if (spot) {
        const n = cu(t);
        n.half = 1; /* one more than R.most is allowed */
        n.id = 'e' + ++S.eid;
        n.carry = null;
        n.wears = null;
        n.cap = n.purse = 0; /* one captain, one purse */
        n.sp = t.sp = (t.sp || 0) + 1;
        n.hp = Math.ceil(t.hp / 2);
        t.hp = Math.max(1, Math.floor(t.hp / 2));
        t.max = n.max = Math.max(t.hp, n.hp);
        t.lost = n.lost = 0; /* a share of what each of them is now */
        if (t.held) n.held = t.held - (t.held = Math.floor(t.held / 2)); /* and half each of what her footing holds back */
        [n.y, n.c] = spot;
        S.foes.push(n);
        emit(S, { t: 'spawn', id: n.id, how: 'split' });
      }
    }
    /* what Guard stops whole leaves nothing on you or yours */
    if (t.hp > 0 && !(t.side === 'us' && src.side === 'foe' && whole)) for (const k in o.fx || {}) give(S, t, k, o.fx[k], src.side === 'us');
    if (sd < 0 && src === S.me && foe && !S.over) {
      if (o.card && (t.boss || D(t).rival) && t.hp > 0) t.felt = 1; /* he turns round once the card has landed: rounds */
      if (o.backFx && t.hp > 0) for (const k in o.backFx) give(S, t, k, sc(S, 'craft', o.backFx[k]), 1);
      fire_(S, 'back', t);
    }
    if (o.card && src === S.me && t.hp > 0) fire_(S, 'hit', t);
    if (foe && t.st.shock && o.card && !S.over && !(o.fx && o.fx.shock && t.st.shock <= o.fx.shock)) {
      const n = t.st.shock - (o.fx?.shock || 0);
      if (n > 0) {
        t.st.shock -= n;
        if (!t.st.shock) delete t.st.shock;
        const far = has(S, 'arc'),
          ice = has(S, 'x_ice_spire') ? e => e.st.chill > 0 || e.ice > 0 : () => false, /* 15.0, the Fish Market: Chilled ones carry it to each other */
          cold = ice(t);
        const to = S.foes.filter(e => e.hp > 0 && !e.slp && !e.prop && e !== t && (far || gap(e, t) <= 2 || (cold && ice(e))));
        /* a card jumps to nobody twice */
        const J = to
          .filter(e => !(S.jumped || []).includes(e.id))
          .sort((a, b) => (far ? leads(S, b) - leads(S, a) : 0) || gap(a, t) - gap(b, t))
          .filter((e, i) => i < n || (cold && ice(e)));
        /* nobody to jump to: it strikes the same one again */
        if (!to.length && t.hp > 0) {
          const w = Math.round(v * (far || cold ? 1 : R.lone));
          emit(S, { t: 'hit', id: t.id, by: src.id, d: w, g: Math.min(t.g, w), ty: 'light' });
          lose(S, t, w, 'hit', src);
          if (S.over) return l;
        }
        for (const e of J) {
          emit(S, { t: 'jump', a: t.id, b: e.id });
          /* a card's first two jumps (R.jumps), and any to somebody who leads it, are whole. Every other does R.later of it */
          const on_ = leads(S, e),
            bk = far && on_ === 2,
            w = Math.round((bk ? v * 2 : v) * (S.jumped?.length >= R.jumps && !on_ && !(cold && ice(e)) ? R.later : 1));
          S.jumped = [...(S.jumped || []), e.id];
          emit(S, { t: 'hit', id: e.id, by: src.id, d: w, g: Math.min(e.g, w), back: bk, ty: 'light' });
          lose(S, e, w, 'hit', src);
          fire_(S, 'jump', e);
          if (S.over) return l;
        }
      }
    }
    return l;
  });
  // who leads Shock on: 2 a boss, or whoever stands in shallows or next to a rod, 1 a captain
  const leads = (X.leads = (S, e) => (cellsOf(e).some(p => X.shallow(S, ...p)) || rodsOf(S).some(r => gap(r, e) <= 1) || e.boss ? 2 : e.cap ? 1 : 0));
  const give = (X.give = (S, u, k, n, mine) => {
    if (u.hp <= 0 || !n) return;
    if (u.prop) {
      if (k === 'burn' && !u.lit) {
        u.lit = 1;
        emit(S, { t: 'st', id: u.id, k, n: 1 });
      }
      return; /* a lit keg goes off after their turn */
    }
    if (k === 'guard') {
      if (n <= 0) return;
      u.g += n;
      return emit(S, { t: 'guard', id: u.id, n });
    }
    if (k === 'chill' && u.st.burn) {
      delete u.st.burn;
      emit(S, { t: 'out', id: u.id });
    }
    if (k === 'chill' && u.thaw) return;
    if (k === 'chill' && u.boss) n = Math.min(n, 2 - (u.st.chill || 0));
    if (mine && u.side === 'foe' && k !== 'might' && has(S, 'p_twice')) n *= 2;
    if ((k === 'exposed' || k === 'weak') && mine && u.side === 'foe' && has(S, 'llong')) n++;
    if (n <= 0) return;
    /* what falls by 1 each turn, left on one who has none of it when your turn is over: this round does not count, or it would be gone before you could use it. Exposed always, the others once he has struck */
    const old = u.st[k] || 0,
      q = n + (mine && u.side === 'foe' && !u.isnew && !u.st[k] && (k === 'exposed' ? S.yet : S.acts === u.id && (k === 'weak' || k === 'chill')) ? 1 : 0);
    if (k === 'exposed' || k === 'weak') u.st[k] = Math.min(5, Math.max(u.st[k] || 0, q) + (u.st[k] ? 1 : 0));
    else u.st[k] = (u.st[k] || 0) + q;
    if (CR[k] && u.side === 'us') {
      /* never more than a share of your life, and it waits until the end of your next turn: there is always a turn to answer it in */
      u.st[k] = Math.max(old, Math.min(u.st[k], soreTop(u)));
      u.raw = { ...u.raw, [k]: Math.min(u.st[k], (u.raw?.[k] || 0) + u.st[k] - old) }; /* what was there already bites on */
    }
    if (u.foot > 0 && mine && k !== 'might') trouble(S, u, 'word');
    emit(S, { t: 'st', id: u.id, k, n });
    if (k === 'might' && u === S.me) rung(S);
    if (mine && u.side === 'foe') fire_(S, 'word', u, k);
    if (k === 'chill' && old && mine && S.mine && u.side === 'foe' && has(S, 'x_count_ice') && !S.slip && count(S, 'x_count_ice', 2)) {
      S.slip = 1; /* 15.0, the Slipway */
      emit(S, { t: 'slip' });
    }
    if (k === 'poison' && mine && S.mine && u.side === 'foe' && !u.slp && u.hp > 0 && !S.over && has(S, 'x_stairs_marsh') && side(u, S.me.y, S.me.c) >= 0 && count(S, '_eel', 2)) about(S, u); /* the Eel Steps (15.0) */
  });
  const catches = (S, u) => give(S, u, 'burn', Math.max(1, Math.round((S.foefire && !S.mineFire ? S.B * 2 : sc(S, 'craft', 3)) * (u.st.burn ? 0.5 : 1))), 1);
  // fire on one square of oil is fire on all of it that hangs together
  const slick = (X.slick = (S, L) => {
    const o = L.slice(),
      seen = new Set(L.map(p => key(S, ...p)));
    for (let i = 0; i < o.length; i++) {
      if (!oil(S, ...o[i])) continue;
      for (const [a, b] of DIR) {
        const p = [o[i][0] + a, o[i][1] + b],
          k = key(S, ...p);
        if (seen.has(k) || !oil(S, ...p)) continue;
        seen.add(k);
        o.push(p);
      }
    }
    return o;
  });
  // Poison runs through shallows: whoever stands in water that hangs together, or next to it, has as much of it as the one who has most. After a card and at the end of a round, never in the middle of one: a card that hits several would feed itself
  const pool = (X.pool = (S, y, c) => {
    const o = shallow(S, y, c) ? [[y, c]] : [],
      seen = new Set(o.map(p => key(S, ...p)));
    for (let i = 0; i < o.length; i++)
      for (const [a, b] of DIR) {
        const p = [o[i][0] + a, o[i][1] + b],
          k = key(S, ...p);
        if (!shallow(S, ...p) || seen.has(k)) continue;
        seen.add(k);
        o.push(p);
      }
    return o;
  });
  // all of the water somebody stands in or next to
  const shores = (X.shores = (S, u) => {
    const o = [],
      seen = new Set();
    for (const [y, c] of cellsOf(u).flatMap(([y, c]) => box(S, y, c, 1))) if (!seen.has(key(S, y, c))) for (const p of pool(S, y, c)) if (!seen.has(key(S, ...p))) seen.add(key(S, ...p)), o.push(p);
    return o;
  });
  const seep = S => {
    if (S.over || S.quiet) return;
    for (const u of awake(S).filter(e => e.st.poison).sort((a, b) => b.st.poison - a.st.poison)) {
      if (u.hp <= 0) continue;
      const n = u.st.poison,
        P = shores(S, u),
        L = P.length ? awake(S).filter(e => e !== u && (e.st.poison || 0) < n && P.some(p => gapTo(e, ...p) <= 1)) : [];
      if (!L.length) continue;
      emit(S, { t: 'seep', id: u.id, L: P, ids: L.map(e => e.id) });
      for (const e of L) {
        if (e.hp <= 0) continue;
        const d = n - (e.st.poison || 0);
        e.st.poison = n;
        emit(S, { t: 'st', id: e.id, k: 'poison', n: d });
        if (S.mine && e.foot > 0) trouble(S, e, 'word');
        if (S.over) return;
      }
    }
  };
  const light = (X.light = (S, L, n = 2, foe, own) => {
    const done = [];
    L = slick(S, L);
    for (const p of L)
      if (on(S, ...p) && !wall(S, ...p) && !wet(S, ...p) && !shallow(S, ...p)) {
        const k = key(S, ...p);
        S.fire[k] = Math.max(S.fire[k] || 0, n);
        const u = at(S, ...p);
        if (u && !foe && u.side === 'foe' && !u.slp && !done.includes(u)) {
          done.push(u);
          catches(S, u);
        }
        if (u && u.side === 'us' && !u.thing && !own && !(u === S.me && has(S, 'torch')) && oil(S, ...p) && !done.includes(u)) {
          done.push(u);
          give(S, u, 'burn', sore(S, 2));
        }
      }
    emit(S, { t: 'fire', L, on: 1 });
  });
  // an eel trap (15.0): S.traps = [{ k: its square, fx: what it leaves }], oldest first. Whoever of them comes onto it by whatever way, and those beside him, walk no further until their next turn is over. A boss only takes the Poison
  const snap = (S, u) => {
    for (const [y, c] of cellsOf(u)) {
      const k = key(S, y, c),
        q = S.traps.find(q => q.k === k);
      if (!q || u.hp <= 0) continue;
      S.traps = S.traps.filter(x => x !== q);
      emit(S, { t: 'snap', id: u.id, y, c, L: S.traps.map(x => x.k) });
      for (const e of [u, ...near(S, u).filter(e => !e.slp)]) {
        if (e.s !== 2) e.stuck = 1;
        for (const w in q.fx) give(S, e, w, q.fx[w], 1);
      }
    }
  };
  // one square further: Guard is lost (yours: half of it once a round, if somebody else moves you), a bleeder bleeds, fire catches
  const shift = (X.shift = (S, u, y, c, how) => {
    const y0 = u.y,
      c0 = u.c;
    if (u === S.me) {
      S.moved = 1;
      if (how !== 'push' && how !== 'drag') S.paces = (S.paces || 0) + 1;
      const m = S.pals.find(p => p.hp > 0 && !p.thing && p.y === y && p.c === c);
      if (m) {
        m.y = y0;
        m.c = c0;
        emit(S, { t: 'move', id: m.id, y: y0, c: c0, how: 'swap' });
      }
    }
    u.y = y;
    u.c = c;
    emit(S, { t: 'move', id: u.id, y, c, how });
    if (S.soul && u.side === 'us') folk(S, 'near');
    if (u.g) {
      const own = u === S.me && how !== 'push' && how !== 'drag',
        kp =
          u.pal || (u.side === 'us' && u !== S.me && !u.thing)
            ? u.g
            : own
              ? S.carry || (how === 'walk' && S.paces === 1 && has(S, 'keep')) /* Rooted: the first square of a turn */
                ? u.g
                : has(S, 'carry')
                  ? Math.ceil(u.g / 2)
                  : 0
              : u === S.me
                ? S.tug
                  ? u.g
                  : Math.ceil(u.g / 2)
                : 0;
      if (u === S.me && !own) S.tug = 1;
      if (kp !== u.g) {
        u.g = kp;
        emit(S, { t: 'drop', id: u.id, n: kp });
      }
    }
    if (u === S.me && !S.quiet) {
      if (how === 'walk') {
        if (has(S, 'torch') || S.trail) light(S, [[y0, c0]], 2, 0, 1);
        fire_(S, 'walk', u);
        for (const e of near(S, u)) if (!e.slp && side(e, y, c) < 0) fire_(S, 'behindwalk', e);
      }
    }
    if (u.st.bleed && how !== 'swap' && !(u === S.me && how === 'walk' && has(S, 'stairs'))) {
      /* out of shallows a step counts as two, for this as well. Not for a boss, whom water does not hold, nor for whoever leaps */
      const s0 = S.saved, p0 = S.psaved; /* whoever has just been saved is not killed by the same step */
      for (let i = shallow(S, y0, c0) && u.s !== 2 && how !== 'blink' ? 2 : 1; i > 0 && u.hp > 0 && u.st.bleed && !S.over; i--) {
        const v = u.st.bleed - (u.raw?.bleed || 0); /* dragged along by whoever has just cut you: not yet */
        if (v <= 0) break;
        emit(S, { t: 'tick', id: u.id, k: 'bleed', d: v });
        lose(S, u, v, 'bleed');
        if (S.saved !== s0 || S.psaved !== p0) break;
      }
    }
    /* walked off: every square takes half of the fire off you, and shallows put it out */
    if (u.side === 'us' && u.st.burn && (how === 'walk' || shallow(S, y, c))) ease(S, u, 'burn', shallow(S, y, c) ? 0 : Math.floor(u.st.burn / 2));
    if (u.side === 'foe' && u.foot > 0 && how !== 'walk' && how !== 'follow' && S.mine) trouble(S, u, 'move');
    if (u.side === 'foe' && !u.prop && S.traps?.length) snap(S, u);
    if (u.hp > 0 && S.fire[key(S, y, c)] && !u.pal) {
      if (u.side === 'foe') catches(S, u);
      else if ((S.foefire || oil(S, y, c)) && !(u === S.me && has(S, 'torch'))) give(S, u, 'burn', sore(S, 2));
    }
  });
  const bumpV = S => sc(S, 'strike', has(S, 'slam') ? 10 : R.bump) + (has(S, 'yballast') ? S.me.g : 0);
  // a boss does not budge. A shove turns him a quarter away from where it came, a drag, a light or a decoy a quarter towards it: once a turn.
  // to: which way he is moved, from: where that comes from, near: 1 it draws him, 0 it sends him off. What he is winding up goes with him
  const swing = (X.swing = (S, e, to, from, near) => {
    if (S.over || e.s !== 2 || e.hp <= 0 || e.slp || !e.int) return false;
    const [a, b] = e.f,
      d = a * to[0] + b * to[1];
    let f = to;
    if (has(S, 'yface') && (!near || from === S.me)) f = way(from, e);
    else if (d > 0) return false;
    else if (d < 0) {
      const [y, c] = mid(e),
        w = (a ? mid(from)[1] - c : mid(from)[0] - y) * (near ? 1 : -1) >= 0 ? 1 : -1;
      f = a ? [0, w] : [w, 0];
    }
    if ((f[0] === a && f[1] === b) || !count(S, '_turn', 1)) return false;
    e.f = f;
    astray(S, e);
    trouble(S, e, 'move');
    emit(S, { t: 'turnto', id: e.id, f, how: 'turned' });
    emit(S, { t: 'plan', id: e.id });
    return true;
  });
  // his blow once he has been turned: a charge runs the new way, a slam comes down in front of him, rows, columns and blades move on by one. All round him and strikes stay as they are
  const before = (S, e) => {
    const b = e.int,
      [y, c] = e.f,
      m = S.me,
      n = b.k === 'drop' || b.k === 'pot' ? 1 : 2,
      side_ = (p, q) => (Math.abs(p - q) >= Math.abs(p + 1 - q) ? p : p + 1);
    b.at = y ? [y > 0 ? e.y + 1 + n : e.y - n, side_(e.c, m.c)] : [side_(e.y, m.y), c > 0 ? e.c + 1 + n : e.c - n];
  };
  const astray = (S, e) => {
    const b = e.int;
    if (b.go) return;
    b.turned = 1;
    if (PLACED.includes(b.k)) before(S, e);
    else if (b.k === 'rows' || b.k === 'cols') b.alt = b.alt ? 0 : 1;
    else if (b.k === 'comb') b.lane = lane(S, ++e.lane);
    else if (b.k === 'oars') b.across = b.across ? 0 : 1;
    else if (D(e).cut && D(e).cut.includes(b.k)) {
      if (b.call) b.call = [b.call[0], 0];
      if (b.might) b.might = 0;
      b.off = 1;
    }
  };
  // a boss or a rival whom a card of yours has hit from behind turns to face you once all of that card has landed, once a turn: a back is earned each time.
  // What he strikes the way he looks goes with him, and so does a slam that was turned before. The rest of what he is winding up stays as it is
  const rounds = S => {
    for (const e of S.foes) {
      if (!e.felt) continue;
      delete e.felt;
      if (S.over || S.quiet || e.hp <= 0 || froze(e)) continue;
      const f = way(e, S.me);
      if ((f[0] === e.f[0] && f[1] === e.f[1]) || !count(S, '_round' + e.id, 1)) continue;
      e.f = f;
      if (e.int?.turned && PLACED.includes(e.int.k)) before(S, e);
      emit(S, { t: 'turnto', id: e.id, f, how: 'felt' });
    }
  };
  // 15.0, the Gutting Shed: whoever stands next to somebody shoved into something bleeds as much as he does. As much, never more: it cannot run away
  const spill = (S, u) => {
    const n = u.st.bleed || 0;
    if (!n || u.hp <= 0 || S.over || !has(S, 'x_ledger_yard')) return;
    for (const e of near(S, u)) {
      const d = n - (e.st.bleed || 0);
      if (d <= 0 || e.slp || e.side !== 'foe') continue;
      e.st.bleed = n;
      emit(S, { t: 'st', id: e.id, k: 'bleed', n: d });
      if (e.foot > 0) trouble(S, e, 'word');
      if (S.over) return;
    }
  };
  const push = (X.push = (S, u, [a, b], n, mine, from) => {
    if (u.hp <= 0 || S.over || (u === S.me && has(S, 'moor'))) return;
    if (mine && has(S, 'yfar')) n++;
    if (dng(S, 'boots') && u.side === 'foe') n = Math.min(n, 1);
    if (mine && u.side === 'foe' && u.s !== 2 && !u.prop) fire_(S, 'shove', u);
    if (u.s === 2 && mine && count(S, '_boss', has(S, 'slam') ? R.slams : 1)) {
      const v = bumpV(S);
      fire_(S, 'shove', u);
      swing(S, u, [a, b], from || S.me);
      if (u.hp <= 0) return; /* what his footing held back has taken him */
      spill(S, u);
      if (u.hp <= 0 || S.over) return;
      emit(S, { t: 'bump', id: u.id, y: u.y + 0.5, c: u.c + 0.5, d: v });
      lose(S, u, v, 'bump');
      if (!S.over) fire_(S, 'bump', u);
      return;
    }
    for (let i = 0; i < n && u.hp > 0 && !S.over; i++) {
      if (u.s === 2 || u.thing) return emit(S, { t: 'stuck', id: u.id });
      const y = u.y + a,
        c = u.c + b,
        w = on(S, y, c) && at(S, y, c);
      if (wet(S, y, c) && !w) {
        if (u.side === 'foe' && !D(u).big && !u.r) {
          emit(S, { t: 'drown', id: u.id, y, c });
          u.y = y;
          u.c = c;
          lose(S, u, DROWN, 'deep');
          if (mine && !S.over) fire_(S, 'bump', u);
          return;
        }
        const v = Math.round(R.deep * (u.side === 'foe' ? S.K.s.strike / 10 : S.B));
        emit(S, { t: 'tick', id: u.id, k: 'deep', d: v });
        lose(S, u, v, 'deep');
        if (mine && !S.over && u.side === 'foe' && !u.prop) fire_(S, 'bump', u);
        return give(S, u, 'chill', 1, mine);
      }
      if (wall(S, y, c) || w) {
        if (mine && u.side === 'foe' && !u.prop) spill(S, u);
        if (u.hp <= 0 || S.over) return;
        const v = u.side === 'foe' ? bumpV(S) : Math.round(R.bump * S.B);
        emit(S, { t: 'bump', id: u.id, y: u.y + a / 2, c: u.c + b / 2, d: v });
        lose(S, u, v, 'bump');
        if (u.foot > 0) trouble(S, u, 'ground');
        if (w && w.hp > 0 && !S.over && w.side === 'foe') {
          emit(S, { t: 'tick', id: w.id, k: 'bump', d: v });
          lose(S, w, v, 'bump');
          if (w.foot > 0) trouble(S, w, 'ground');
        }
        if (mine && !S.over && !u.prop) fire_(S, 'bump', u);
        break;
      }
      shift(S, u, y, c, 'push');
    }
    if (mine && has(S, 'yface') && u.hp > 0) u.f = way(S.me, u);
  });
  const drag = (X.drag = (S, u, to, n, mine) => {
    if (u.hp <= 0 || u.thing || (u === S.me && has(S, 'moor'))) return;
    if (u.s === 2) return void (mine && swing(S, u, way(u, to), to, 1));
    if (dng(S, 'boots') && u.side === 'foe') n = Math.min(n, 1);
    if (mine && u.side === 'foe' && u.s !== 2 && !u.prop) fire_(S, 'shove', u);
    for (let i = 0; i < n && u.hp > 0 && gap(u, to) > 1; i++) {
      if (u.s === 2) return;
      const [ty, tc] = mid(to),
        a = Math.sign(Math.round(ty - u.y)),
        b = Math.sign(Math.round(tc - u.c)),
        vert = Math.abs(ty - u.y) >= Math.abs(tc - u.c) ? a : b ? 0 : a,
        d = vert ? [vert, 0] : [0, b],
        y = u.y + d[0],
        c = u.c + d[1];
      if ((!d[0] && !d[1]) || (on(S, y, c) && at(S, y, c)) || wall(S, y, c)) break;
      if (wet(S, y, c)) return push(S, u, d, 1);
      shift(S, u, y, c, 'drag');
    }
    if (mine && has(S, 'yface') && u.hp > 0) u.f = way(to, u);
  });

  // ---------- cards ----------
  const C = (X.card = (S, k) => S.K.cards[k.id || k]);
  // the squares you may walk for nothing at the start of a turn. S.foot: how many of S.free your first card ends. What an effect gives you stays
  const feet = (S, more = 0) => {
    const n = Math.max(0, (has(S, 'nofree') || has(S, 'd_still') ? 0 : R.free) + (has(S, 'stairs') ? 1 : 0) - (S.me.st.chill || 0));
    S.foot = has(S, 'stairs') ? 0 : n;
    S.free = n + more;
    S.shut = n || !(S.me.st.chill > 0) ? 0 : 2;
    if (S.nc) footless(S);
  };
  const footless = S => {
    if (S.foot > 0 && S.free > 0) S.shut = 1;
    S.free = Math.max(0, S.free - (S.foot || 0));
    S.foot = 0;
  };
  // S.shut: 1 a card ended it, 2 Chill took it. Why no square is free, for the screen. '' while one is, or while nobody is awake. A card that only walks you ends the free square like any other: it is a way out that costs no breath already
  X.whyStep = S => {
    if (S.quiet || S.over || S.free > 0) return '';
    if ((has(S, 'nofree') || has(S, 'd_still')) && !has(S, 'stairs')) return has(S, 'd_still') ? 'No square is free on this map.' : 'Hold Still leaves you no free square.';
    if (S.shut === 2) return 'Chill has taken your free square.';
    if (S.shut) return `${S.used[0] ? CARDS[S.used[0]].n : 'Your first card'} ended your free square. Step first, then play cards.`;
    return S.walked ? 'You have walked your free square this turn.' : '';
  };
  const cost = (X.cost = (S, k) => {
    if (S.alley || (k.u && k.u === S.nil)) return 0;
    const c = C(S, k);
    if (S.slip) return 0; /* the Slipway: the next one that asks for breath is free */
    let n = c.cost;
    if (c.sit && S.walked && !S.quiet) n++;
    if (!S.nc && c.early) n--;
    if (c.once0 && !(S.fr || []).includes(c.id)) n = 0;
    if (has(S, 'first') && S.turn <= 1 && !S.nc && !S.firstDone) n = 0;
    if (has(S, 'bfree') && S.turn > 0 && S.turn % 4 === 0 && !S.nc) n = 0;
    return Math.max(0, n);
  });
  // the same, aimed: a hidden card costs nothing if everyone it touches would have it from behind
  const costOf = (X.costOf = (S, k, a) => {
    const n = cost(S, k);
    if (!k.hid || !a || !n) return n;
    const c = C(S, k),
      e = c.blink && at(S, a.y, a.c),
      T = e ? [e] : targets(S, c, a.y, a.c, a.dir);
    return T.length && T.every(e => (e.slp ? !dng(S, 'light') : side(e, S.me.y, S.me.c) < 0 || (c.fresh && e.hp === e.max))) ? 0 : n;
  });
  // is the card in hand, or the one being played, the third of the turn or a later one
  const late3 = S => (S.nc || 0) + (S.mine ? 0 : 1) >= 3;
  // the squares a card touches, played at (y, c) or that way
  const cells = (X.cells = (S, c, y, x, d) => {
    const m = S.me;
    switch (c.area) {
      case 'front':
        return front(m.y, m.c, d).filter(p => on(S, ...p));
      case 'horse':
        return [
          ...front(m.y, m.c, d),
          ...[
            [m.y + d[1], m.c + d[0]],
            [m.y - d[1], m.c - d[0]]
          ]
        ].filter(p => on(S, ...p));
      case 'wide': {
        const o = [];
        for (const q of [0, -1, 1]) {
          const L = line(S, m.y + q * Math.abs(d[1]), m.c + q * Math.abs(d[0]), d, c.len);
          o.push(...L);
        }
        return o;
      }
      case 'line':
        /* third.back: as a late card it runs behind you as well */
        return [...line(S, m.y, m.c, d, c.len, c.stop), ...(c.third?.back && late3(S) ? line(S, m.y, m.c, [-d[0], -d[1]], c.len, c.stop) : [])];
      case 'ring':
        return box(S, m.y, m.c, c.rad).filter(p => p[0] !== m.y || p[1] !== m.c);
      case 'spot':
        return box(S, y, x, c.rad);
      case 'front1':
        return front(m.y, m.c, way(m, at(S, y, x) || { y, c: x })).filter(p => on(S, ...p));
      case 'burning':
        return awake(S)
          .filter(e => e.st.burn)
          .flatMap(cellsOf);
      case 'nearest':
        return targetsNear(S, c).flatMap(cellsOf);
      case 'fires':
        return Object.keys(
          Object.fromEntries(
            Object.keys(S.fire)
              .flatMap(k => box(S, Math.floor(k / S.w.w), k % S.w.w, 1))
              .map(p => [key(S, ...p), 1])
          )
        ).map(k => [Math.floor(k / S.w.w), k % S.w.w]);
      case 'backs':
        return backsOf(S, c).flatMap(cellsOf);
      default:
        return [[y, x]];
    }
  });
  const targetsNear = (S, c) =>
    awake(S)
      .filter(e => gap(e, S.me) <= c.rad)
      .sort((a, b) => gap(a, S.me) - gap(b, S.me) || a.hp - b.hp)
      .slice(0, c.most);
  // Nobody Saw: everyone who is unhurt or has his back to you, sleepers too
  const away = (S, e) => (e.slp ? !dng(S, 'light') : side(e, S.me.y, S.me.c) < 0),
    backsOf = (S, c) => S.foes.filter(e => e.hp > 0 && !e.prop && on(S, e.y, e.c) && gap(e, S.me) <= c.rad && (e.hp === e.max || away(S, e))).sort((a, b) => gap(a, S.me) - gap(b, S.me));
  const targets = (S, c, y, x, d) => {
    let L;
    if (!c.area) return [];
    if (c.area === 'nearest') L = targetsNear(S, c);
    else if (c.area === 'backs') L = backsOf(S, c);
    else if (c.area === 'one') {
      const e = at(S, y, x);
      L = e && e.side === 'foe' ? [e] : [];
      if (L.length && c.also)
        L.push(
          ...S.foes
            .filter(q => q.hp > 0 && !q.slp && !q.prop && q !== e && gap(q, S.me) <= (c.rng || 1) + 0)
            .sort((a, b) => gap(a, e) - gap(b, e))
            .slice(0, c.also)
        );
    } else L = bodies(S, cells(S, c, y, x, d)).filter(u => u.side === 'foe');
    if (c.only) L = L.sort((a, b) => a.hp - b.hp).slice(-1);
    return L;
  };
  const aims = (X.aims = (S, i) => (S.hand[i].hid ? aims_(S, i).filter(a => costOf(S, S.hand[i], a) <= S.breath) : aims_(S, i)));
  const aims_ = (S, i) => {
    const k = S.hand[i],
      c = C(S, k),
      m = S.me,
      o = [];
    if ((!k.hid && cost(S, k) > S.breath) || S.over || (has(S, 'd_once') && S.used.includes(c.id))) return o;
    const quiet = S.quiet;
    const add = (y, x, d, L) => {
      if (quiet && !bodies(S, L).some(u => u.side === 'foe')) return;
      o.push({ y, c: x, dir: d, cells: L });
    };
    if (c.aim === 'self') {
      const L = c.area ? cells(S, c, m.y, m.c) : [];
      if (quiet) {
        if (c.area && bodies(S, L).some(u => u.side === 'foe') && (c.v || c.by)) o.push({ y: m.y, c: m.c, self: 1, cells: L });
        return o;
      }
      if (c.redraw && S.hand.length < 2) return o;
      return [{ y: m.y, c: m.c, self: 1, cells: L.length ? L : [[m.y, m.c]] }];
    }
    if ((quiet && !(c.v || c.by || c.fx)) || (quiet && c.fool)) return o;
    if (c.aim === 'dir') {
      for (const d of DIR) {
        const L = cells(S, c, 0, 0, d);
        if (L.length) for (const p of L) add(p[0], p[1], d, L);
      }
      return o;
    }
    if (c.aim === 'step') {
      if (quiet) return o; /* nobody is awake: you walk for nothing as it is */
      for (const p of Object.values(walks(S, m, c.rng))) if (p.n) o.push({ y: p.y, c: p.c, cells: c.area ? box(S, p.y, p.c, c.rad) : [[p.y, p.c]], step: 1 });
      return o;
    }
    if (c.aim === 'pal') {
      for (const p of pals(S)) if (!(c.bury && p.risen)) o.push({ y: p.y, c: p.c, cells: c.area ? box(S, p.y, p.c, c.rad) : [[p.y, p.c]] });
      return o;
    }
    if (c.aim === 'far') {
      for (const [y, x] of box(S, m.y, m.c, c.rng)) {
        if (wall(S, y, x) || (y === m.y && x === m.c)) continue;
        if (c.empty && (at(S, y, x) || wet(S, y, x))) continue;
        if (c.raise && S.raised && !X.openTo(S, y, x)) continue;
        add(y, x, 0, cells(S, c, y, x));
      }
      return o;
    }
    for (const e of S.foes)
      if (
        e.hp > 0 &&
        on(S, e.y, e.c) &&
        gap(e, m) <= (c.aim === 'near' ? 1 : c.rng) &&
        (!e.prop || ((c.v || c.push || c.pull) && !c.blink && !c.by)) &&
        (!c.need || e.st[c.need]) &&
        (!c.pot || allPoison(S)) &&
        !(c.blink && !backOf(S, e)) &&
        !(quiet && !(c.v || c.by || c.fx))
      )
        for (const p of cellsOf(e)) o.push({ y: p[0], c: p[1], cells: c.area === 'front1' ? cells(S, c, ...p) : cellsOf(e), id: e.id });
    return o;
  };
  // why a card finds nobody though somebody of yours stands there. '' if that is not the reason
  X.whyNot = (S, i) => {
    const c = S.hand[i] && C(S, S.hand[i]),
      L = pals(S);
    return c?.bury && L.length && L.every(p => p.risen) ? 'Not in the turn they get up.' : '';
  };
  const backOf = (S, e) => {
    const [a, b] = e.f,
      L =
        e.s === 2
          ? cellsOf(e)
              .map(p => [p[0] - a, p[1] - b])
              .filter(p => !is(e, ...p))
          : [[e.y - a, e.c - b]];
    return L.find(p => on(S, ...p) && !wall(S, ...p) && fits(S, S.me, ...p));
  };
  // two ways can share a square (the corner of a sweep): the one that does more is meant
  X.aimAt = (S, i, y, c) => {
    const L = aims(S, i).filter(a => a.y === y && a.c === c);
    if (L.length < 2) return L[0];
    const v = a => X.look(S, i, a).reduce((s, x) => s + (x.side === 'foe' ? x.d + (x.dead ? 9 : 0) : 0), 0);
    return L.map(a => [v(a), a]).sort((a, b) => b[0] - a[0])[0][1];
  };
  // all the Poison there is on whoever is awake
  const allPoison = S => awake(S).reduce((n, e) => n + (e.st.poison || 0), 0);
  // what a card hits for, before what stands on them
  const base = (X.base = (S, c, e) => {
    let v = c.by === 'guard' ? S.me.g : c.pot ? allPoison(S) * (c.mul || 1) : c.by ? ((e && e.st[c.by]) || 0) * (c.mul || 1) : c.v ? sc(S, 'strike', c.v) : 0;
    if (c.by && c.v) v += sc(S, 'strike', c.v);
    if (c.throng && e) v = Math.round(v * (1 + c.throng.n * pals(S).filter(p => gap(p, e) <= c.throng.r).length));
    if (c.low && S.me.hp * 2 < S.me.max) v *= c.low;
    return c.per ? v * (1 + ((e && e.st[c.per]) || 0)) : v; /* 15.0, Break the Ice */
  });
  // 15.0: what a card that costs 2 or more does with a crossing. led: another card lured, turned, Weakened or Exposed him this turn (Wreckers' Slip). His Burn on top (The Boiler House)
  const weigh = (S, e, v, self) => (v + (has(S, 'x_winch_kiln') && e.st.burn ? bite(e, e.st.burn) : 0)) * (has(S, 'x_lamp_winch') && e.led === S.turn && !(self && e.ledn === S.nc) ? 2 : 1);
  const lead_ = (S, e) => {
    if (e.led !== S.turn) (e.led = S.turn), (e.ledn = S.nc);
  };
  const wordN = (S, k, n) => (CR[k] ? Math.max(1, sc(S, 'craft', n)) : n);
  // Turncoat. Whom he strikes: the nearest friend within R.spread that his blow can reach, whether he strikes or winds up. onto: turns him, or where it lands, that way
  const onto = (S, e, t) => {
      e.f = way(e, t);
      if (PLACED.includes(e.int.k)) e.int.at = [t.y, t.c];
    },
    beside = (S, e) => {
      const F = round(S, e)
        .filter(x => !x.slp)
        .sort((a, b) => gap(a, e) - gap(b, e));
      if (e.int.go) {
        /* a strike walks: the nearest it can hit this turn */
        const [y, c, f] = [e.y, e.c, e.f],
          W = F.length ? Object.values(walks(S, e, Math.max(0, pace(S, e) + (e.int.seek ? 1 : 0) - (e.st.chill || 0)))) : [];
        const t = F.find(x => W.some(p => DIR.some(d => (([e.y, e.c, e.f] = [p.y, p.c, d]), blowCells(S, e).some(q => is(x, ...q))))));
        [e.y, e.c, e.f] = [y, c, f];
        return t;
      }
      const f = e.f,
        at_ = e.int.at,
        t = F.find(x => (onto(S, e, x), bodies(S, blowCells(S, e), e).includes(x)));
      e.f = f;
      e.int.at = at_;
      return t;
    };
  const turned = (S, e) => {
    e.fool = 1;
    if (!e.int.go) {
      e.int.n = 1; /* what he winds up comes down this turn, on his friend */
      onto(S, e, beside(S, e));
    }
    emit(S, { t: 'ring', id: e.id, r: 1 });
  };
  // The Chandlery (15.0): whoever has most Burn loses his head when you end your turn. Who it would be now, for the screen as well. null: nobody
  X.mad = S =>
    has(S, 'x_kiln_lamp') && !S.maddened && !S.over && !S.quiet && !calm(S)
      ? awake(S)
          .filter(e => e.st.burn && !e.fool && !e.isnew && !X.whyFool(S, e))
          .sort((a, b) => b.st.burn - a.st.burn || gap(a, S.me) - gap(b, S.me))[0] || null
      : null;
  // a copy in which that one is turned already: what the board says of each of them has to have it in
  const asMad = S => {
    const e = X.mad(S);
    if (!e) return S;
    const N = copy(S);
    N.maddened = 1;
    turned(N, N.foes.find(x => x.id === e.id));
    return N;
  };
  // a burning monster has struck a friend: the friend burns as well
  const spreads = (S, e, t) => {
    if (e.st.burn && t.hp > 0 && has(S, 'x_kiln_lamp') && count(S, '_wick', 1)) give(S, t, 'burn', Math.ceil(e.st.burn / 2), 1);
  };
  // why he cannot be made to strike a friend. '' if he can
  X.whyFool = (S, e) =>
    e.boss ? 'A boss has no friends.' : e.run ? 'He only runs.' : froze(e) ? 'Frozen.' : e.trip ? 'He is down.' : !round(S, e).some(x => !x.slp) ? 'No friend near him.' : !e.int?.d || !beside(S, e) ? 'His blow reaches no friend.' : '';
  // a light: whoever stands in it walks to it, a boss turns to it
  const lures = (S, c, a, T) => {
    for (const e of T.filter(e => e.hp > 0 && !e.prop)) lead_(S, e);
    for (const e of T.filter(e => e.s === 2 && e.hp > 0)) {
      if (e.slp) wake(S, e.pk, 'hit');
      swing(S, e, way(e, a), a, 1);
    }
    for (const e of T.filter(e => e.s !== 2 && !e.prop).sort((p, q) => gapTo(p, a.y, a.c) - gapTo(q, a.y, a.c)))
      for (let i = 0; i < c.lure && e.hp > 0 && !S.over; i++) {
        if (e.slp) wake(S, e.pk, 'hit');
        let b = null,
          bv = Math.abs(e.y - a.y) + Math.abs(e.c - a.c);
        for (const [p, q] of DIR) {
          const w = Math.abs(e.y + p - a.y) + Math.abs(e.c + q - a.c);
          if (w < bv && fits(S, e, e.y + p, e.c + q)) {
            bv = w;
            b = [p, q];
          }
        }
        if (!b) break;
        e.f = b;
        shift(S, e, e.y + b[0], e.c + b[1], 'lured');
      }
  };
  // he turns his back on you
  const about = (S, e) => {
    const f = e.f;
    e.f = way(S.me, e);
    if (e.boss && e.int && (f[0] !== e.f[0] || f[1] !== e.f[1]) && count(S, '_turn', 1)) {
      astray(S, e);
      trouble(S, e, 'move');
    }
    emit(S, { t: 'turnto', id: e.id });
  };
  const once = (S, c, a, half) => {
    const m = S.me;
    let T = targets(S, c, a.y, a.c, a.dir);
    const L = c.area ? cells(S, c, a.y, a.c, a.dir) : [],
      from = [m.y, m.c],
      fx = {};
    for (const k in c.fx || {}) fx[k] = wordN(S, k, c.fx[k]);
    if (half) T = S.foes.filter(e => half.ids.includes(e.id) && e.hp > 0);
    const F = c.flare ? Object.keys(S.fire).map(k => [Math.floor(k / S.w.w), k % S.w.w]) : [];
    emit(S, {
      t: 'cast',
      id: c.id,
      look: c.look || c.art,
      y: a.y,
      c: a.c,
      dir: a.dir,
      cells: L,
      ty: c.el || (c.ty === 'hit' ? 'phys' : 'rite'),
      area: c.area,
      ids: T.map(e => e.id),
      swing: c.aim === 'near' || c.area === 'front' || c.area === 'horse'
    });
    const slept = T.some(e => e.slp),
      B = c.area === 'backs' ? T.filter(e => away(S, e)) : []; /* who had his back to you when it was played: the first blow wakes the rest and turns them round */
    if (c.gather) {
      /* 15.0: they come first, then it lands on whoever has come close */
      lures(S, c, a, T);
      T = T.filter(e => e.hp > 0 && gapTo(e, a.y, a.c) <= c.gather);
    }
    const near_F = c.flare ? new Map(T.map(e => [e, Math.min(c.flare, F.filter(p => gapTo(e, ...p) <= 1).length)])) : null;
    if (c.flare && !c.stays) {
      S.fire = {};
      emit(S, { t: 'fire' });
    }
    const pot = c.pot ? base(S, c) : 0; /* all there is as it is played, for each of them */
    let n = 0,
      kegs_ = 0;
    for (const e of T) {
      if (S.over || e.hp <= 0) continue;
      if (e.prop) kegs_++;
      let v = c.pot ? pot : base(S, c, e);
      if (near_F) v *= near_F.get(e) ?? 0;
      if (c.cost > 1 && v && !e.prop) v = weigh(S, e, v, 1);
      if (half) v = Math.round(v * half.f);
      if (!e.prop && (c.fool || c.face || fx.weak || fx.exposed)) lead_(S, e);
      n++;
      if (c.clear && !S.over) {
        delete e.st[c.clear];
        if (e.slp) wake(S, e.pk, 'hit');
        const w = bite(e, v);
        emit(S, { t: 'boom', y: mid(e)[0], c: mid(e)[1], r: 0, ty: c.el });
        emit(S, { t: 'tick', id: e.id, k: c.by, d: w });
        lose(S, e, w, c.by);
        if (S.nc >= 3) trouble(S, e, 'third');
        if (e.hp > 0) for (const k in fx) give(S, e, k, fx[k], 1);
        if (has(S, 'fleet') && c.id === 'boats')
          for (const x of near(S, e))
            if (!S.over) {
              emit(S, { t: 'tick', id: x.id, k: 'burn', d: Math.round(w / 2) });
              lose(S, x, Math.round(w / 2), 'burn');
            }
      } else if (c.v || c.by) hit(S, m, e, v, { card: 1, from, fx, ty: c.el, backX: c.backX, farX: c.farX, bk: B.includes(e), fresh: c.fresh, backFx: c.backFx, cid: c.id });
      else {
        if (e.slp) wake(S, e.pk, 'hit');
        if (c.fool) {
          if (X.whyFool(S, e)) {
            give(S, e, 'weak', 2, 1);
            give(S, e, 'exposed', 2, 1);
          } else {
            turned(S, e);
          }
        }
        for (const k in fx) give(S, e, k, fx[k], 1);
      }
      if (c.crowd && !e.prop)
        for (const x of awake(S).filter(x => x !== e && gap(x, e) <= c.crowd)) {
          /* 15.0: its friends strike it. Their blow, so what holds for monsters who hit each other holds here */
          if (S.over || e.hp <= 0) break;
          if (froze(x)) continue;
          hit(S, { side: 'foe', st: {}, id: x.id }, e, v + (m.st.might || 0), { ty: c.el });
          spreads(S, x, e);
          S.own++;
          fire_(S, 'own', e);
        }
      if (c.use && e.st[c.per]) {
        const q = e.st[c.per] - (c.fx?.[c.per] || 0); /* what this card has just left stays */
        if (q > 0) e.st[c.per] -= q;
        if (!e.st[c.per]) delete e.st[c.per];
      }
      if (e.hp > 0 && !S.over) {
        /* doubled once a turn, each monster */ if (c.dbl && e.st[c.dbl] && count(S, '_dbl' + e.id, 1)) give(S, e, c.dbl, e.st[c.dbl], 1);
        if (c.cash && (e.boss || e.cap) && e.st[c.dbl]) {
          const q = bite(e, e.st[c.dbl]);
          emit(S, { t: 'tick', id: e.id, k: c.dbl, d: q });
          lose(S, e, q, c.dbl);
          if (S.over) break;
        }
        if (c.face) {
          about(S, e);
          if (e.int?.go) e.shy = 1;
        }
      }
      if (c.guardHit) give(S, m, 'guard', sc(S, 'guard', c.guardHit));
      if (c.follow) for (const p of pals(S)) palHit(S, p, e);
      if (c.fork && !S.over) {
        const x = near(S, e).filter(q => !T.includes(q))[0];
        if (x) {
          emit(S, { t: 'jump', a: e.id, b: x.id });
          hit(S, m, x, Math.round(v / 2), { card: 1, ty: c.el, fx, cid: c.id });
        }
      }
    }
    if (!c.push && !c.pull && !S.over && has(S, 'p_knock') && (c.v || c.by))
      for (const e of T.filter(e => e.hp > 0).sort((p, q) => gap(q, m) - gap(p, m))) if (!S.over) push(S, e, way(m, e), 2, 1);
    if (c.push && !S.over) {
      const O = c.bury ? { y: a.y, c: a.c, s: 1 } : m,
        S2 = T.filter(e => e.hp > 0).sort((p, q) => gap(q, O) - gap(p, O));
      for (const e of S2) push(S, e, a.dir && c.area !== 'front1' && !c.third?.back ? a.dir : way(O, e), c.push + (c.third?.push && late3(S) ? c.third.push : 0), 1, O);
    }
    if (c.pull && !S.over) for (const e of T.filter(e => e.hp > 0).sort((p, q) => gap(p, m) - gap(q, m))) drag(S, e, m, c.pull, 1);
    if (c.lure && !c.gather) lures(S, c, a, T);
    if (c.fire && !S.over) light(S, c.gather ? box(S, a.y, a.c, c.gather) : L, 2, 0, 1); /* own: what your cards light spares you and yours where you stand */
    if (c.breathPer && !half) {
      const q = Math.min(c.breathMax, near(S, m).filter(e => !e.slp).length) * c.breathPer;
      if (q && !S.over) {
        S.breath += q;
        emit(S, { t: 'gain', k: 'breath', n: q });
      }
    }
    if (c.mightPer) give(S, m, 'might', Math.max(n > kegs_ ? 1 : 0, sc(S, 'strike', c.mightPer * Math.min(c.mightMax, n - kegs_))));
    return [n, T];
  };
  // no card gives more than about half a life of Guard for one breath
  const guardCap = S => Math.round(S.K.s.life / 2);
  const play = (X.play = (S, i, a) => {
    const h = S.hand[i],
      k = h?.hid ? { id: h.id, u: h.u } : h,
      pay = k && costOf(S, h, a);
    let c = k && C(S, k);
    if (S.over || !a || !c || pay > S.breath || (has(S, 'd_once') && S.used.includes(c.id))) return false;
    const free1 = has(S, 'first') && S.turn <= 1 && !S.nc && !S.firstDone,
      free2 = S.alley ? 1 : 0; /* the Blind Alley */
    S.breath -= pay;
    const wired = S.wire && (c.v || c.by) ? S.wire : 0; /* 15.0, the Telegraph Office: what waits goes with this hit */
    if (wired) S.wire = 0;
    if (S.slip) {
      S.slip = 0;
      if (!cost(S, k)) S.slip = 1; /* it would have cost nothing anyway */
    }
    S.hand.splice(i, 1);
    S.spent[c.ty] = (S.spent[c.ty] || 0) + Math.max(0.5, pay);
    S.used = [...S.used, c.id];
    if (c.once0) S.fr = [...(S.fr || []), c.id];
    S.nc++;
    S.jumped = [];
    footless(S);
    if (S.nc > R.din.from && !S.quiet) hear(S, R.din.card, 'card');
    if (free1) S.firstDone = 1;
    S.alley = 0;
    emit(S, { t: 'card', id: c.id, u: k.u, n: S.nc, ...(h.hid ? { hid: 1 } : {}) });
    if (S.keep === k.u) S.keep = 0;
    const m = S.me,
      g0 = m.g,
      tk = S.tk;
    S.mine = 1;
    if (c.pay) {
      emit(S, { t: 'tick', id: 'me', k: 'pay', d: sc(S, 'life', c.pay) });
      const was = m.hp;
      m.hp = Math.max(1, m.hp - sc(S, 'life', c.pay));
      S.bled = (S.bled || 0) + was - m.hp;
    }
    const owed = c.ty === 'guard' ? S.lentB : 0; /* what is owed before this card. The Guard card that strikes first does not pay for itself */
    lend(S, c);
    if (c.carry) S.carry = 1;
    if (c.fast) S.fast = 1;
    if (c.brk) S.brk = Math.max(S.brk || 0, c.brk); /* Breakwater: land */
    let rep = (c.rep || 1) + (free1 ? 1 : 0) + free2 + (c.swell && S.nc >= 3 ? 1 : 0) + (c.each ? S.nc - 2 + c.each : 0) + (S.nc === 1 && has(S, 'p_pair') ? 1 : 0),
      T = [];
    if (c.aim === 'step') {
      if (c.trail) S.trail = 1;
      stroll(S, m, a.y, a.c, c.rng);
      S.trail = 0;
    }
    if (c.blink) {
      const e = S.foes.find(e => e.hp > 0 && is(e, a.y, a.c)),
        p = e && backOf(S, e);
      if (p) shift(S, m, ...p, 'blink');
    }
    if (c.swap) {
      const p = pals(S).find(p => p.y === a.y && p.c === a.c);
      if (p) shift(S, m, p.y, p.c, 'swap');
    }
    if (c.bury) {
      const p = pals(S).find(p => p.y === a.y && p.c === a.c);
      if (p) {
        p.hp = 0;
        if (!sigs(S, 'falls', p)) {
          emit(S, { t: 'die', id: p.id, y: p.y, c: p.c });
          sigs(S, 'dies', p);
        }
      }
    }
    for (let r = 0; r < rep && !S.over; r++) {
      if (c.area && !c.empty) {
        const q = c.flare && r < rep - 1 ? { ...c, stays: 1 } : c, /* the fires go out with the last landing */
          [n, L] = once(S, wired && !r ? { ...q, fx: { ...q.fx, shock: (q.fx?.shock || 0) + wired } } : q, a);
        if (n) T = L;
      } else if (!c.area && c.aim === 'self') emit(S, { t: 'cast', id: c.id, look: c.look || c.art, y: m.y, c: m.c, cells: [[m.y, m.c]], ty: 'rite', ids: [] });
      if (S.over) break;
      if (c.guard) {
        let g = c.guard;
        if (c.third?.guard && S.nc >= 3) g += c.third.guard;
        let v = sc(S, 'guard', g);
        if (c.guardPer) v += sc(S, 'guard', c.guardPer.n) * awake(S).filter(e => e.st[c.guardPer.k]).length;
        if (has(S, 'loud')) v += m.st.might || 0;
        if (c.guardOf) v = Math.max(v, Math.min(guardCap(S), v + awake(S).filter(e => gap(e, m) <= c.ofR).reduce((n, e) => n + (e.st[c.guardOf] || 0), 0)));
        give(S, m, 'guard', v);
      }
      if (c.win) winBack(S, Math.ceil((S.bled || 0) * c.win));
      if (c.palGuard) for (const p of pals(S)) if (!c.palNear || gap(p, m) <= c.palNear) give(S, p, 'guard', sc(S, 'guard', c.palGuard));
      if (c.palHeal && (T.length || c.always)) for (const p of pals(S)) heal(S, p, Math.round((c.palHeal * S.K.ps.life) / 10));
      if (c.palMight) for (const p of pals(S)) give(S, p, 'might', Math.round((c.palMight * S.K.ps.strike) / 10));
      if (c.call) {
        const e = S.foes.find(e => e.hp > 0 && is(e, a.y, a.c)) || T.find(e => e.hp > 0);
        if (e) for (const p of pals(S)) palGo(S, p, e, c.call);
      }
      if (c.raise) raise(S, c.raise, a.y, a.c);
      if (c.pit && !wet(S, a.y, a.c) && !wall(S, a.y, a.c) && !S.graves.includes(key(S, a.y, a.c))) S.graves.push(key(S, a.y, a.c));
      if (c.rod && !S.pals.some(p => p.hp > 0 && p.k === 'rod' && p.y === a.y && p.c === a.c)) thing(S, 'rod', a.y, a.c, 2);
      if (c.keg && !at(S, a.y, a.c)) {
        const e = mk(S, 'keg', a.y, a.c);
        e.pw = sc(S, 'strike', c.keg) + (m.st.might || 0);
        e.lit = 1;
        if (!c.rash) e.spare = 1; /* it does nothing to you and yours */
        if (c.fx) e.pfx = Object.fromEntries(Object.keys(c.fx).map(k => [k, wordN(S, k, c.fx[k])]));
        S.foes.push(e);
        emit(S, { t: 'spawn', id: e.id, how: 'called' });
      }
      if (c.trap) {
        const q = key(S, a.y, a.c), old = S.traps?.find(x => x.k === q), fx = { ...old?.fx };
        for (const w in c.fx) fx[w] = (fx[w] || 0) + wordN(S, w, c.fx[w]);
        S.traps = [...(S.traps || []).filter(x => x !== old).slice(old ? 0 : -1), { k: q, fx }];
        emit(S, { t: 'trap', y: a.y, c: a.c, L: S.traps.map(x => x.k) });
      }
      if (c.decoy) {
        thing(S, 'decoy', a.y, a.c, 1, Math.round((c.decoy * S.K.s.life) / R.life));
        for (const e of awake(S)) if (e.s === 2 && gapTo(e, a.y, a.c) <= R.draws) swing(S, e, way(e, a), a, 1);
      }
      if (c.order) for (const p of pals(S)) palHit(S, p);
      if (c.pw) S.pw[c.pw] = (S.pw[c.pw] || 0) + 1;
    }
    S.hard = 0;
    if (!S.over) repay(S, owed);
    if (!S.over && c.by === 'guard' && T.length && m.g && !has(S, 'keep')) {
      m.g = Math.floor(m.g / 2);
      emit(S, { t: 'drop', id: 'me', n: m.g });
    } /* a blow out of your Guard spends half of it: hit now or hold. Rooted keeps it */
    if (!S.over) {
      if (
        c.draw &&
        (c.cost > 0 || !S.used.includes('+' + c.id)) &&
        (!c.drawIf || near(S, m).some(e => !e.slp && (c.drawIf === 'near' || side(e, m.y, m.c) <= 0)))
      ) {
        S.owe += c.draw;
        S.used.push('+' + c.id);
      }
      if (c.breath) {
        S.breath += c.breath;
        emit(S, { t: 'gain', k: 'breath', n: c.breath });
      }
      if (c.walk) S.free++;
      if (has(S, 'p_run') && T.length && (c.v || c.by)) {
        S.free++;
        emit(S, { t: 'gain', k: 'step', n: 1 });
      }
      if (has(S, 'p_crew')) for (const p of pals(S)) palHit(S, p);
      if (!pay && has(S, 'x_spire_count')) S.wire = Math.min(3, (S.wire || 0) + 1);
      if (c.steps) S.free += c.steps;
      if (c.late && T.length) S.late.push({ id: c.id, ids: T.map(e => e.id), a, f: c.late });
      if (has(S, 'czero') && !c.cost) give(S, m, 'guard', sc(S, 'guard', 3));
      if (c.cost >= 2) fire_(S, 'heavy', m);
      if (has(S, 'bspend') && c.cost >= 2) give(S, m, 'guard', sc(S, 'guard', 5));
      if (c.redraw) {
        const L = S.hand.filter(k => !k.hid);
        S.disc.push(...L);
        S.hand = S.hand.filter(k => k.hid);
        S.owe += L.length;
      }
      if (c.ty === 'guard') {
        const d = m.g - g0;
        if (d > 0)
          for (const p of pals(S)) {
            if (p.oaths && p.oaths.includes('share')) give(S, p, 'guard', Math.round(d / 2));
            if (p.oaths && p.oaths.includes('word')) palHit(S, p);
          }
        fire_(S, 'guard', m);
        /* 15.0, the Lock Gates */ if (has(S, 'x_yard_wall')) for (const e of near(S, m).filter(e => !e.slp)) if (!S.over) push(S, e, way(m, e), 1, 1);
      }
      if (S.nc === 2 && has(S, 'thunder2') && S.K.cls === 'storm') thunder(S);
      if (S.nc === 3) {
        if (S.K.cls === 'storm') thunder(S);
        fire_(S, 'third', m);
      }
    }
    rounds(S);
    if (S.nil === k.u) S.nil = 0;
    if (((c.ret && !S.back1) || (has(S, 'p_back') && S.back1 < 2)) && S.tk > tk && !S.over) {
      S.back1++;
      if (has(S, 'p_back')) S.nil = k.u;
      S.hand.push(k);
      emit(S, { t: 'draw', u: k.u, back: 1 });
    } else if (c.exh) S.gone.push(k);
    else S.disc.push(k);
    if (!S.over && !S.hand.length && !S.owe) fire_(S, 'empty', m);
    pay_(S);
    /* nobody is awake and it was only a keg: no turn will end, so a lit one goes off now, and you have your hand and your breath back */
    if (S.quiet) for (const e of S.foes) if (e.prop && e.lit && e.hp > 0 && !S.over) lose(S, e, 1, 'burn');
    seep(S);
    pay_(S); /* what shakes somebody there may win you a card */
    S.mine = 0;
    rest(S);
    if (S.quiet && S.nc && !S.over) {
      calmed(S);
      fresh(S);
    }
    return true;
  });
  // what a fight leaves on you and on the ground is gone
  const calmed = S => {
    S.me.g = 0;
    S.me.st = {};
    S.me.raw = null;
    repay(S, S.lentB);
    S.bled = 0;
    S.fire = {};
    S.traps = [];
    S.alley = 0;
    S.late = [];
    S.struck = S.nbreath = S.ndraw = S.nfree = 0;
    for (const p of S.pals) {
      p.g = 0;
      p.st = {};
      p.raw = null;
      if (p.thing) p.hp = 0;
    }
    S.pals = S.pals.filter(p => p.hp > 0);
    for (const e of S.foes) if (e.lit) e.lit = 0;
  };
  const pay_ = S => {
    folk(S, 'near');
    while (S.owe > 0 && !S.over) {
      const n = S.owe;
      S.owe = 0;
      draw(S, n);
    }
  };
  const thunder = S => {
    const v = Math.round(sc(S, 'strike', R.thunder) * (S.K.th || 1)),
      rods = S.pals.filter(p => p.hp > 0 && p.k === 'rod'),
      L = awake(S).filter(e => e.st.shock || rods.some(r => gap(r, e) <= 1) || has(S, 'thunderall')),
      arcs = S.store || 0,
      A = arcs ? X.arcCells(S) : [];
    S.store = 0;
    emit(S, { t: 'thunder', ids: L.map(e => e.id) });
    for (const e of L) {
      delete e.st.shock;
      hit(S, S.me, e, v, { ty: 'light' });
      if (S.over) return;
    }
    // what was stored strikes along the rods as they stood when it began
    for (let i = 0; i < arcs; i++) {
      const T = bodies(S, A).filter(e => e.side === 'foe' && !e.slp);
      emit(S, { t: 'arc', cells: A, ids: T.map(e => e.id) });
      for (const e of T) {
        hit(S, S.me, e, v, { ty: 'light' });
        if (S.over) return;
      }
    }
  };
  const raise = (S, k, y, c) => {
    const T = X.takesAt(S, y, c);
    S.raised = 1;
    S.graves = S.graves.filter(q => q !== key(S, y, c));
    const L = pals(S);
    if (L.length >= 3 + has(S, 'fourdead')) {
      const w = L.sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      heal(S, w, w.max);
      return;
    }
    const two = T && TAKES[T.kind].two && box(S, y, c, 1).find(p => !at(S, ...p) && !wall(S, ...p) && !wet(S, ...p) && (p[0] !== y || p[1] !== c));
    getUp(S, k, y, c, T?.kind, two ? 2 : 1);
    if (two && L.length + 1 < 3 + has(S, 'fourdead')) getUp(S, k, ...two, T.kind, 2);
  };
  const getUp = (S, k, y, c, trait, part) => {
    const d = DEAD[k],
      n = Math.ceil(Math.round((d.hp * S.K.ps.life) / 10) / part);
    [y, c] = spot(S, y, c); /* somebody may be standing on the grave */
    S.pals.push({
      id: 'p' + ++S.eid,
      side: 'us',
      pal: 1,
      dead: 1,
      k,
      n: S.names[S.eid % S.names.length],
      y,
      c,
      s: 1,
      hp: n,
      max: n,
      g: 0,
      st: {},
      f: [-1, 0],
      int: null,
      oaths: S.K.hand?.oaths || [],
      risen: 1 /* got up this turn: not to be buried yet */,
      ...(trait ? { trait } : {})
    });
    emit(S, { t: 'spawn', id: 'p' + S.eid, how: 'rise', ...(trait ? { trait } : {}) });
  };
  const DEAD = (X.DEAD = { husk: { hp: 11, atk: 4, mv: 2, reach: 'near', guard: 0 }, hound: { hp: 7, atk: 3, mv: 4, reach: 'near', guard: 0, on: { burn: 2 } } });
  const thing = (S, k, y, c, most, hp = 1) => {
    const L = S.pals.filter(p => p.hp > 0 && p.k === k);
    if (L.length >= most) {
      L[0].hp = 0;
      emit(S, { t: 'die', id: L[0].id, y: L[0].y, c: L[0].c });
    }
    S.pals.push({ id: 'p' + ++S.eid, side: 'us', thing: 1, k, n: k === 'rod' ? 'Rod' : 'Decoy', y, c, s: 1, hp, max: hp, g: 0, st: {}, f: [-1, 0], int: null });
    emit(S, { t: 'spawn', id: 'p' + S.eid });
  };
  // the same card on a copy: who loses what
  X.look = (S, i, a) => {
    const N = copy(S);
    play(N, i, a);
    return diff(S, N);
  };
  // somebody sent back to wait for room is not dead
  const waits = (S, id) => S.waves.flatMap(w => w.ks).find(k => k.u && k.u.id === id)?.u;
  const diff = (X.diff = (S, N) => {
    const o = [];
    for (const u of [S.me, ...S.pals, ...S.foes]) {
      if (u.hp <= 0) continue;
      const v = u.id === 'me' ? N.me : u.side === 'us' ? N.pals.find(p => p.id === u.id) : N.foes.find(e => e.id === u.id) || waits(N, u.id),
        d = u.hp - Math.max(0, v ? v.hp : 0),
        st = {};
      const ft = v && u.foot > 0 && v.foot !== u.foot ? v.foot : null;
      if (v)
        for (const k in WORDS) {
          const n = k === 'guard' ? v.g - u.g : (v.st[k] || 0) - (u.st[k] || 0);
          if (n) st[k] = n;
        }
      /* turned: a boss who has been turned, or a boss or a rival who has turned to face you, looks this way now, and what he winds up has gone with him */
      const turned = v && v.hp > 0 && ((v.boss && v.int?.turned) || N.cnt['_round' + v.id]) && (v.f[0] !== u.f[0] || v.f[1] !== u.f[1]) ? v.f : null;
      /* off: what he was about to do comes to nothing. The Might he would have given, or 'call' */
      const off = v?.int?.off && u.int && !u.int.off ? u.int.might || 'call' : null; // whoever sleeps has nothing in mind yet
      /* fool: he will strike a friend now */
      const fool = v?.fool && !u.fool ? 1 : 0;
      if (d || turned || off || fool || ft != null || Object.keys(st).length || (v && (v.y !== u.y || v.c !== u.c)))
        o.push({ id: u.id, side: u.side, d, dead: !v || v.hp <= 0, st, y: v?.y, c: v?.c, ...(turned ? { turned } : {}), ...(off ? { off } : {}), ...(fool ? { fool } : {}), ...(ft != null ? { foot: ft } : {}) });
    }
    return o;
  });

  // the same in words, for one of those look() gives: how he is turned, and what comes of it. '' if he is not
  X.turnSay = (S, x) => {
    const e = S.foes.find(e => e.id === x?.id);
    if (!e || !(x.turned || x.off)) return '';
    const a = x.off ? (x.off === 'call' ? ' and nobody comes' : ` and gives no Might, not ${x.off}`) : '',
      f = x.turned;
    return `${D(e).n} turns ${!f ? 'away' : f[0] < 0 ? 'to the far end' : f[0] > 0 ? 'to the near end' : f[1] < 0 ? 'left' : 'right'}${a}`;
  };

  // ---------- your own feet ----------
  // the way there while nobody is awake: round those who sleep, if there is a way round. Never past them: who wants that walks it himself
  const route = (X.route = (S, y, c, p) => {
    const up = q => Object.keys(X.wakesAt(S, ...q)).length > 0;
    if (!S.quiet || !p || !p.path.slice(0, -1).some(up)) return p;
    const P = new Set(p.path.flatMap(q => Object.keys(X.wakesAt(S, ...q))));
    if (S.foes.some(e => e.hp > 0 && P.has(String(e.pk)) && y <= e.y)) return p;
    const k0 = key(S, S.me.y, S.me.c),
      seen = { [k0]: [] };
    let q = [[S.me.y, S.me.c]];
    while (q.length) {
      const nx = [];
      for (const [a0, b0] of q)
        for (const [a, b] of DIR) {
          const t = [a0 + a, b0 + b],
            k = key(S, ...t);
          if (!on(S, ...t) || seen[k] || !fits(S, S.me, ...t)) continue;
          seen[k] = [...seen[key(S, a0, b0)], t];
          if (t[0] === y && t[1] === c) return { ...p, path: seen[k] };
          if (!up(t)) nx.push(t);
        }
      q = nx;
    }
    return p;
  });
  const stroll = (S, u, y, c, n) => {
    let p = walks(S, u, n)[key(S, y, c)];
    if (!p) return false;
    if (u === S.me) p = route(S, y, c, p);
    for (const q of p.path) {
      if (u.hp <= 0 || S.over) break;
      shift(S, u, ...q, 'walk');
      if (u === S.me && S.quiet) {
        scroll(S, y);
        if (rouse(S)) break;
      }
    }
    return true;
  };
  const steps = (X.steps = S => {
    if (S.over) return {};
    const o = {};
    for (const [k, p] of Object.entries(walks(S, S.me, S.quiet ? 40 : S.free + S.breath))) if (p.n) o[k] = { ...p, cost: S.quiet ? 0 : Math.max(0, p.n - S.free) };
    return o;
  });
  // breath the next square costs: 0 or 1, out of shallows up to 2
  X.stepCost = S => (S.quiet || S.over ? 0 : Math.max(0, (shallow(S, S.me.y, S.me.c) ? Math.max(1, Math.min(2, S.free + S.breath)) : 1) - S.free));
  X.step = (S, y, c) => {
    const p = steps(S)[key(S, y, c)];
    if (!p) return false;
    S.mine = 1;
    if (!S.quiet) {
      S.free = Math.max(0, S.free - p.n);
      S.foot = Math.max(0, (S.foot || 0) - p.n);
      S.breath -= p.cost;
      S.spent.move = (S.spent.move || 0) + p.cost;
      S.walked += p.path.length;
    }
    const q = S.quiet;
    stroll(S, S.me, y, c, p.n);
    pay_(S);
    S.mine = 0;
    rest(S);
    return true;
  };
  const draw = (S, n) => {
    for (let i = 0; i < n && S.hand.length < 8; i++) {
      if (!S.draw.length) {
        S.draw = mix_(S, S.disc);
        S.disc = [];
      }
      if (!S.draw.length) return;
      const k = S.draw.pop();
      S.hand.push(k);
      S.seen++;
      emit(S, { t: 'draw', u: k.u });
    }
  };
  // is there anything a flask would do: life to mend, or Burn, Poison or Bleed to take off
  X.thirst = S => S.me.hp < S.me.max || Object.keys(CR).some(k => S.me.st[k] > 0);
  X.drink = S => {
    if (S.fl < 1 || S.drank || S.over || !X.thirst(S)) return false;
    S.fl--;
    S.drank = S.quiet ? 0 : 1;
    S.mine = 1;
    emit(S, { t: 'flask' });
    heal(S, S.me, Math.round(S.me.max * (S.K.flask || R.flask)));
    for (const k in CR) ease(S, S.me, k, 0);
    if (has(S, 'vflask') && !S.quiet) {
      give(S, S.me, 'guard', sc(S, 'guard', 15));
      draw(S, 1);
    }
    S.mine = 0;
    return true;
  };

  // ---------- the shore: who sleeps, who wakes ----------
  // how much life a boss has against his tier: T10.bossLow up to tier T10.bossFlat, so that a first boss is no matter of one turn
  // 13.0: and from tier 5 on more and more of it, T10.bossL times as much from T10.bossTo on: he has footing, and a build that works does three times as much
  const bossLife = (X.bossLife = t => (t < 1 ? 1 : t < R.bossTo ? (R.bossLow + (1 - R.bossLow) * Math.max(0, (t - R.bossFlat) / (R.bossTo - R.bossFlat))) * (1 + (R.bossL - 1) * Math.max(0, (t - R.bossFlat + 1) / (R.bossTo - R.bossFlat + 1))) : R.bossL));
  const mk = (X.foe = (S, k, y, c, o = {}) => {
    const d = FOES[k] || BOSS[k] || PROPS[k],
      rare = o.r || 0,
      hp = Math.max(1, Math.round(d.hp * (o.L || S.L) * [1, 1.5, 2.2][rare] * (o.x || 1) * (BOSS[k] ? bossLife(S.w.tier) : 1)));
    return {
      id: 'e' + ++S.eid,
      side: 'foe',
      k,
      y,
      c,
      s: BOSS[k] ? 2 : 1,
      hp,
      max: hp,
      g: 0,
      st: {},
      f: [1, 0],
      mv: d.mv + (o.tr === 'swift' ? 1 : 0) + (dng(S, 'quick') && d.mv ? 1 : 0),
      boss: BOSS[k] ? 1 : 0,
      r: rare,
      tr: o.tr || null,
      nm: o.nm || null,
      wears: o.wears || (o.carry?.k === 'item' ? o.carry.it : null), // what you win when he falls: GEAR.lines(e.wears)
      carry: o.carry?.k === 'item' ? null : o.carry || null,
      lead: o.lead ? 1 : 0,
      pk: o.pk ?? null,
      slp: o.slp ? 1 : 0,
      turn: 0,
      int: null,
      ...(PROPS[k] ? { prop: 1, hp: 1, max: 1 } : {}),
      ...(o.cap ? { cap: 1 } : {}),
      ...(footOf(S, { boss: BOSS[k] ? 1 : 0, k, cap: o.cap }) ? { foot: footOf(S, { boss: BOSS[k] ? 1 : 0, k, cap: o.cap }) } : {}),
      ...(o.purse ? { purse: o.purse } : {}),
      ...(o.bx ? { bx: o.bx } : {}),
      ...(o.run ? { run: 1, mv: 1 } : {}),
      ...(o.goer ? { goer: 1 } : {}),
      ...(o.hunt ? { hunt: 1 } : {}),
      ...(o.watch ? { watch: 1 } : {})
    };
  });
  const near_ = (S, P) => P.mem.some(m => m.y >= S.top - 2 && m.y < S.top + S.w.rows + 2 && m.c >= S.col - 2 && m.c < S.col + CN(S) + 2);
  const bring = (X.bring = S => {
    S.w.packs.forEach((P, i) => {
      if (S.w.open) {
        if (S.ps[i] === 2) return;
        const n = near_(S, P);
        if (S.ps[i] && !n) {
          S.ps[i] = 0;
          S.foes = S.foes.filter(e => e.pk !== i);
        }
        if (S.ps[i] || !n || !P.mem.length) return;
        S.ps[i] = 1;
        for (const m of P.mem) S.foes.push(mk(S, m.k, ...(BOSS[m.k] ? [m.y, m.c] : spot(S, m.y, m.c, 1)), { ...m, L: P.L, pk: i, slp: 1 }));
        emit(S, { t: 'pack', i });
        return;
      }
      if (S.ps[i] || P.y1 < S.top) return;
      if (P.y0 < S.top) return;
      S.ps[i] = 1;
      for (const m of P.mem) S.foes.push(mk(S, m.k, ...(BOSS[m.k] ? [m.y, m.c] : spot(S, m.y, m.c, 1)), { ...m, pk: i, slp: 1 }));
      emit(S, { t: 'pack', i });
    });
  });
  // the window goes with you while nobody is awake (an open shore: both ways), and once more when a pack wakes, to hold as many of them as it can. After that it stands still until they are down
  const slide = (X.slide = (S, t, l) => {
    if (t === S.top && l === S.col) return;
    const d = t - S.top,
      x = l - S.col;
    S.top = t;
    S.col = l;
    emit(S, { t: 'scroll', d, x });
  });
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const face = (S, L) => {
    const W = S.w,
      m = S.me,
      n = CN(S);
    let b = null;
    for (let t = lim(S.top - 4, 0, W.h - W.rows); t <= Math.min(S.top + 4, W.h - W.rows); t++)
      for (let l = lim(S.col - 4, 0, W.w - n); l <= Math.min(S.col + 4, W.w - n); l++) {
        if (m.y < t || m.y >= t + W.rows || m.c < l || m.c >= l + n) continue;
        const v =
          L.filter(e => e.y >= t && e.y < t + W.rows && e.c >= l && e.c < l + n).length * 10 -
          Math.abs(t - S.top) -
          Math.abs(l - S.col) -
          (m.y === t || m.y === t + W.rows - 1 ? 3 : 0) -
          (m.c === l || m.c === l + n - 1 ? 3 : 0);
        if (!b || v > b.v) b = { v, t, l };
      }
    slide(S, b.t, b.l);
  };
  // nobody fights from beyond the edge: he comes in to the nearest free square
  const inside = (S, L) => {
    for (const e of L)
      if (!on(S, e.y, e.c)) {
        let b = null,
          bv = 99;
        for (let y = S.top; y < S.top + S.w.rows; y++)
          for (let c = S.col; c < S.col + CN(S); c++) {
            const v = Math.abs(y - e.y) + Math.abs(c - e.c);
            if (v < bv && !wall(S, y, c) && !wet(S, y, c) && !at(S, y, c) && gapTo(S.me, y, c) > 1) {
              bv = v;
              b = [y, c];
            }
          }
        if (b) {
          [e.y, e.c] = b;
          emit(S, { t: 'move', id: e.id, y: b[0], c: b[1], how: 'follow' });
        }
      }
  };
  const scroll = (X.scroll = (S, to = 0) => {
    if (S.quiet && S.w.open) {
      const W = S.w,
        t = lim(S.me.y - (W.rows >> 1), 0, W.h - W.rows),
        l = lim(S.me.c - (CN(S) >> 1), 0, W.w - CN(S));
      if (t !== S.top || l !== S.col) {
        slide(S, t, l);
        S.foes = S.foes.filter(e => e.hp > 0);
        for (const p of S.pals) if (p.hp > 0 && !on(S, p.y, p.c)) p.y = -9;
      }
      bring(S);
      return follow(S);
    }
    if (!S.quiet || S.w.fixed) return;
    const seat = S.w.seatTop ?? 0;
    let t = Math.max(0, Math.min(S.top, Math.max(S.me.y, to) - (S.w.rows - 2)));
    /* a side room goes out of sight only once you have gone by its door */ for (const e of asleep(S)) if (e.y > S.me.y && on(S, e.y, e.c)) t = Math.max(t, Math.min(S.top, e.y + e.s - S.w.rows, S.me.y - 4));
    /* but never so long that you walk in among the next company before it is there */ S.w.packs.forEach((P, i) => !S.ps[i] && P.y0 < S.top && P.y0 >= Math.max(S.me.y, to) - (S.w.rows - 2) && (t = Math.min(t, P.y0)));
    if (S.me.y <= S.w.gate) t = Math.min(t, seat);
    if (t !== S.top) {
      const d = t - S.top;
      S.top = t;
      S.foes = S.foes.filter(e => e.hp > 0);
      for (const p of S.pals) if (p.hp > 0 && !on(S, p.y, p.c)) p.y = -9;
      emit(S, { t: 'scroll', d });
      bring(S);
    }
    follow(S);
  });
  // whoever is with you keeps up while nobody is awake
  const follow = (X.follow = S => {
    if (!S.quiet) return;
    for (const p of S.pals)
      if (p.hp > 0 && !p.thing && gap(p, S.me) > 1) {
        const q = [
          [1, 0],
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, -1],
          [1, 1],
          [-1, -1],
          [-1, 1]
        ]
          .map(d => [S.me.y + d[0], S.me.c + d[1]])
          .find(q => on(S, ...q) && !wall(S, ...q) && !wet(S, ...q) && !at(S, ...q));
        if (q) {
          [p.y, p.c] = q;
          emit(S, { t: 'move', id: p.id, y: q[0], c: q[1], how: 'follow' });
        }
      }
  });
  X.wakesAt = (S, y, c) => {
    if (!S.foes.some(e => e.slp && e.hp > 0)) return {};
    const o = {},
      F = flood(S, { y, c, s: 1 }, 1),
      w = R.wake + (dng(S, 'light') ? 6 : 0) - (has(S, 'ghush') ? 1 : 0);
    for (const e of asleep(S)) if (o[e.pk] === undefined && cellsOf(e).some(p => (F[key(S, ...p)] ?? 99) <= w + (e.boss ? 1 : 0) + (e.watch ? R.watch : 0))) o[e.pk] = e.id;
    return o;
  };
  const rouse = S => {
    let n = 0;
    for (const k in X.wakesAt(S, S.me.y, S.me.c)) {
      if (S.quiet && mode(S, 'wade', +k)) continue;
      wake(S, +k, 'near');
      n = 1;
    }
    return n;
  };
  const wake = (X.wake = (S, pk, how) => {
    if (S.ps[pk] === 2) return;
    S.ps[pk] = 2;
    const L = S.foes.filter(e => e.slp && e.pk === pk && e.hp > 0);
    for (const e of L) {
      e.slp = 0;
      e.nw = 1;
    }
    S.many = 1;
    const was = S.quiet,
      PK = S.w.packs[pk];
    if (PK.L) {
      S.L = was ? PK.L : Math.max(S.L, PK.L);
      S.B = was ? PK.B : Math.max(S.B, PK.B);
      S.wk = was ? PK.weak : 0;
      if (was) face(S, L);
    }
    inside(S, L);
    if (was) {
      S.order = null;
      S.store = 0;
      S.tmight = 0;
      S.stood = 0;
      S.nguard = 0;
      S.carry = 0;
      S.quiet = 0;
      S.turn = 1;
      S.graves = [];
      S.graveOf = {};
      for (const p of S.pals) p.risen = 0;
      S.debt = [];
      S.lent = 0;
      S.hidden = 0;
      S.raised = 0;
      S.n0 = 0;
      S.fled = 0;
      S.psaved = 0;
      S.held = 0;
      S.walked1 = 0;
      S.paces = S.fast = S.brk = 0;
      S.tug = 0;
      S.pw = {};
      S.dead1 = null;
      S.moved = 0;
      feet(S);
      S.fights++;
    }
    S.n0 += L.filter(e => !D(e).small).length || L.length;
    for (const w of S.w.packs[pk].waves || []) {
      S.waves.push({ ...w, pk, t: S.turn + w.t, L: null });
      S.n0 += w.ks.length;
    }
    const cap = PK.order && L.find(e => e.cap);
    if (was) {
      S.cmds = [];
      S.struck = S.mores = 0;
    }
    if (cap) {
      S.cmds = [...(S.cmds || []), { k: PK.order, id: cap.id, pk }];
      cap.of = L.length + (PK.waves || []).reduce((a, w) => a + w.ks.length, 0);
    }
    emit(S, { t: 'wake', ids: L.map(e => e.id), pk, how, boss: L.some(e => e.boss), ...(cap ? { order: PK.order, cap: cap.id } : {}), ...(PK.name && (PK.d || PK.order) ? { n: PK.name } : {}) });
    for (const e of L) {
      next(S, e);
      const t = prey(S, e);
      e.f = way(e, t);
      aimed(S, e);
      if (dng(S, 'crust')) give(S, e, 'guard', Math.round(5 * S.L));
    }
    waveSpots(S);
    if (was) {
      const m = S.mine;
      /* on his first six maps a Wakekeeper is never alone: if none of his dead stands as a company wakes, one gets up beside him. Why, and why not for good: studio/thirteen/BALANCE.md 0 */
      if (S.K.cls === 'binder' && S.w.early && !S.w.fixed && !pals(S).length) getUp(S, 'husk', S.me.y, S.me.c + 1, null, 1);
      S.mine = 1;
      fire_(S, 'fight', S.me);
      if (has(S, 'd_thin')) give(S, S.me, 'exposed', 2);
      if (dng(S, 'strong')) for (const e of awake(S)) give(S, e, 'might', Math.round(3 * S.B));
      S.mine = m;
    }
    if (S.mine || how === 'hit') S.call = [...(S.call || []), pk]; /* once the card or step that woke them has been played out: nobody is shoved onto them */
    else folk(S, 'wake', pk);
    fire_(S, 'wakes', S.me);
    /* you walked up to them: those who strike come to meet you, as far as they can walk. Hit them while they sleep and they are only getting up */
    if (was && how === 'near' && PK.meet !== 0 && !L.some(e => e.boss) && !S.w.fixed) for (const e of L) if (e.hp > 0 && !e.cap && e.int?.go && e.int.k !== 'shot' && !S.over) approach(S, e);
    if (!S.mine && how !== 'hit') crowd(S);
  });
  // never more than R.most awake at once: once the card or step that woke them has been played out, the rest go and wait, as they are, until there is room.
  // Those who were awake already stay, whoever is hurt, who leads or carries, and then the nearest
  const crowd = S => {
    if (!S.many || S.over || S.quiet) return;
    S.many = 0;
    const A = awake(S).filter(e => !e.half),
      n = A.length - R.most,
      v = e => (e.nw ? 0 : 4) + (e.hp < e.max || e.st.burn || e.st.poison || e.st.bleed ? 2 : 0) + (e.lead || e.carry ? 1 : 0) + (e.cap ? 8 : 0);
    if (n > 0) {
      const L = A.filter(e => !e.boss && !e.run)
          .sort((a, b) => v(a) - v(b) || gap(b, S.me) - gap(a, S.me))
          .slice(0, n),
        q = L[0];
      S.foes = S.foes.filter(e => !L.includes(e));
      emit(S, { t: 'wait', ids: L.map(e => e.id) });
      const from = [
        ['n', q.y - S.top],
        ['w', q.c - S.col],
        ['e', S.col + CN(S) - 1 - q.c],
        ['s', S.top + S.w.rows - 1 - q.y]
      ].sort((a, b) => a[1] - b[1])[0][0];
      S.waves.push({ t: S.turn + 1, L: null, from, full: 1, ks: L.map(e => ({ k: e.k, u: { ...cu(e), nw: 0, int: null, turn: 0 } })) });
      waveSpots(S);
    }
    for (const e of S.foes) e.nw = 0;
  };
  // nobody left awake: the turn is over, everything is put back, and you may walk
  const rest = S => {
    if (S.over || S.quiet) return;
    S.yet = S.acts = 0;
    seep(S); /* after a step and as a turn begins as well */
    if (S.owe > 0) pay_(S);
    if (S.over) return;
    crowd(S);
    if (S.call) {
      const L = S.call;
      S.call = null;
      for (const pk of L) folk(S, 'wake', pk);
    }
    if (!S.clear) {
      rouse(S);
      rise(S);
      return;
    }
    S.clear = 0;
    if (awake(S).length || S.waves.length) return;
    S.graves = [];
    S.graveOf = {};
    const m = S.me;
    S.tmight = 0;
    sigs(S, 'rest');
    folk(S, 'rest');
    fire_(S, 'packdown', m);
    /* a company beaten: a breather. w.mend is the share of your life it gives back */
    if (S.w.mend) heal(S, m, Math.round(m.max * S.w.mend));
    S.quiet = 1;
    S.by = null; /* who struck last is a question about this fight */
    S.turns += S.turn;
    S.turn = 0;
    S.waves = [];
    S.cmds = [];
    calmed(S);
    S.rise = null;
    if (S.din) hear(S, -Math.ceil(S.din * R.din.rest), 'rest');
    S.store = 0;
    fresh(S);
    emit(S, { t: 'quiet' });
    scroll(S);
  };
  // the same outing with other gear on: only while nobody is awake (an open shore, back from the town)
  X.refit = (S, K) => {
    S.K = K;
    const m = S.me,
      k = m.hp / m.max;
    m.max = Math.round(K.s.life);
    m.hp = Math.max(1, Math.min(m.max, Math.round(m.max * k)));
    S.fl = Math.min(S.fl, K.flasks);
    let u = 0;
    S.draw = K.deck.map(id => ({ id, u: ++u }));
    S.disc = [];
    S.hand = [];
    S.gone = [];
    const p = S.pals.find(p => p.id === 'p0'),
      want = K.hand?.k;
    if (!want || !p || p.k !== want) S.pals = S.pals.filter(p => p.id !== 'p0');
    if (want) {
      const n = Math.round((HIRES[want].hp * K.ps.life) / 10),
        q = S.pals.find(p => p.id === 'p0');
      if (q) {
        q.hp = Math.max(1, Math.round((n * q.hp) / q.max));
        q.max = n;
        q.oaths = K.hand.oaths || [];
      } else hands(S, p && p.hp <= 0 ? 0 : 1);
    }
    fresh(S);
    follow(S);
  };
  const hands = (S, on) => {
    const K = S.K,
      d = HIRES[K.hand.k],
      n = Math.round((d.hp * K.ps.life) / 10);
    if (on)
      S.pals.unshift({
        id: 'p0',
        side: 'us',
        pal: 1,
        k: K.hand.k,
        n: d.n,
        y: -9,
        c: S.me.c,
        s: 1,
        hp: n,
        max: n,
        g: 0,
        st: {},
        f: [-1, 0],
        int: null,
        oaths: K.hand.oaths || []
      });
  };
  X.hands = hands;
  const fresh = (X.fresh = S => {
    S.draw = mix_(S, [...S.draw, ...S.disc, ...S.hand.map(k => (k.hid ? { id: k.id, u: k.u } : k)), ...S.gone]);
    S.disc = [];
    S.hand = [];
    S.gone = [];
    S.cnt = {};
    S.nc = 0;
    S.used = [];
    S.fr = [];
    S.owe = 0;
    S.firstDone = 0;
    S.drank = 0;
    S.back1 = 0;
    S.keep = 0;
    S.nil = 0;
    S.wire = S.slip = 0;
    S.breath = maxBreath(S);
    S.tk = S.rushed = 0;
    feet(S);
    draw(S, S.K.draw + 2 * has(S, 'p_hands') + (has(S, 'fourth') ? -1 : 0));
    const hits = k => {
      const c = C(S, k);
      return c.ty === 'hit' && (c.v || c.by);
    };
    if (S.hand.length && !S.hand.some(hits)) {
      const i = S.draw.findIndex(hits);
      if (i >= 0) {
        const k = S.hand[S.hand.length - 1];
        S.hand[S.hand.length - 1] = S.draw[i];
        S.draw[i] = k;
        const e = S.ev?.findLast(e => e.t === 'draw');
        if (e) e.u = S.hand[S.hand.length - 1].u;
      }
    } /* the first hand always holds something to hit with */
  });
  const maxBreath = (X.maxBreath = S => S.K.breath + (has(S, 'fourth') ? 1 : 0));

  // ---------- what a blow covers ----------
  const PLACED = ['cross', 'net', 'slam', 'drop', 'pot'],
    FREE = [...PLACED, 'light', 'shell', 'call', 'howl', 'mend', 'pull', 'outer', 'rows', 'cols', 'oars', 'comb', 'burst', 'ring'];
  const blowCells = (X.blowCells = (S, e) => {
    const b = e.int;
    if (!b) return [];
    const [a, d] = e.f,
      K = b.k;
    if (e.s === 2 && (K === 'claw' || K === 'broad')) {
      const o = [],
        own = cellsOf(e).filter(p => !is(e, p[0] + a, p[1] + d));
      for (const p of own)
        for (let i = 1; i <= (K === 'claw' ? 2 : 9); i++) {
          const q = [p[0] + a * i, p[1] + d * i];
          if (wall(S, ...q)) break;
          o.push(q);
        }
      return o;
    }
    if (K === 'jab') return line(S, e.y, e.c, e.f, 1);
    if (K === 'lunge') return line(S, e.y, e.c, e.f, 2);
    if (K === 'arc') return front(e.y, e.c, e.f).filter(p => !wall(S, ...p));
    if (K === 'shot') return line(S, e.y, e.c, e.f, 9, 1);
    if (K === 'roll') return line(S, e.y, e.c, e.f, 9);
    if (K === 'burst') return box(S, e.y, e.c, 1).filter(p => !wall(S, ...p) && !is(e, ...p));
    const board = () => {
      const o = [];
      for (let y = S.top; y < S.top + S.w.rows; y++) for (let c = S.col; c < S.col + CN(S); c++) if (!wall(S, y, c) && !is(e, y, c)) o.push([y, c]);
      return o;
    };
    if (K === 'oars') return board().filter(p => (b.across ? p[1] !== e.c && p[1] !== e.c + 1 : p[0] !== e.y && p[0] !== e.y + 1));
    if (K === 'comb') return board().filter(p => p[1] - S.col !== (b.lane ?? 0));
    if (K === 'ring') return board().filter(p => gapTo(e, ...p) === 1);
    if (K === 'outer') return board().filter(p => gapTo(e, ...p) > 1);
    if (K === 'rows') return board().filter(p => (p[0] - S.top + (b.odd ? 1 : 0) + (b.alt ? 1 : 0)) % 2 === 0);
    if (K === 'cols') return board().filter(p => (p[1] - S.col + (b.odd ? 1 : 0) + (b.alt ? 1 : 0)) % 2 === 0);
    if (!b.at) return [];
    const [y, c] = b.at,
      /* r: a boss's slam goes so many squares each way from its middle, corners cut */ slam = () => (b.r ? box(S, y, c, b.r).filter(p => Math.abs(p[0] - y) + Math.abs(p[1] - c) <= b.r) : box(S, y, c, 1));
    if (b.turned) {
      const s = e.s - 1;
      return (K === 'cross' ? [[y, c], ...DIR.map(([p, q]) => [y + p, c + q])] : K === 'net' || K === 'slam' ? slam() : [[y, c]]).filter(
        p => !wall(S, ...p) && (a ? (a > 0 ? p[0] > e.y + s : p[0] < e.y) : d > 0 ? p[1] > e.c + s : p[1] < e.c)
      );
    }
    if (K === 'cross') return [[y, c], ...DIR.map(([p, q]) => [y + p, c + q])].filter(p => !wall(S, ...p));
    if (K === 'net' || K === 'slam') return slam().filter(p => !wall(S, ...p));
    return [[y, c]];
  });
  // every red square: what lands there on you, and when
  X.danger = S => {
    const o = {},
      n0 = S.struck,
      m = S.me,
      y0 = m.y,
      c0 = m.c,
      nth = {}; /* blows that land there before this one: Pile In */
    for (const e of awake(S)) {
      if (!e.int || !e.int.d || e.int.go || froze(e) || (e.int.n > 1 && PLACED.includes(e.int.k) && !e.int.turned)) continue;
      /* one that is still following you has no squares yet */ const Q_ = blowCells(S, e),
        d = e.int.share ? Math.round(e.int.d / Math.max(1, bodies(S, Q_, e).filter(u => u !== m).length + 1)) : e.int.d;
      for (const p of Q_) {
        const k = key(S, ...p);
        /* as if you stood there: caught between counts there, not where you are */
        S.struck = nth[k] || 0;
        [m.y, m.c] = p;
        const v = amount(S, e, m, d)[0],
          q = (o[k] = o[k] || { d: 0, soon: 0, by: [] });
        if (e.int.n > 1 || e.trip || calm(S)) q.soon += v;
        else {
          q.d += v;
          nth[k] = (nth[k] || 0) + 1;
        }
        q.by.push(e.id);
      }
      m.y = y0;
      m.c = c0;
    }
    S.struck = n0;
    if (S.rise)
      for (const p of riseCells(S)) {
        const q = (o[key(S, ...p)] ??= { d: 0, soon: 0, by: [] });
        q.d += riseD(S);
        q.by.push('din');
      }
    return o;
  };
  // ---------- the Din (13.0): the price of a loud turn ----------
  // S.din: how loud it is, for the whole map, not only this fight. Each blow on you is harder by T10.din.blow of your life for each notch (amount). S.rise: { y, c }, it is full: the Listener comes up there at the end of this very turn, once they have had theirs. Nothing is heard while it is on its way. S.nodin: switched off, for studio/thirteen/tools/weigh.js
  const loud = (X.loud = S => !S.nodin && (S.w.tier >= R.din.tier || !!dng(S, 'early')) && !S.w.early),
    dinFull = (X.dinFull = S => (dng(S, 'early') ? R.din.soon : R.din.full)),
    hear = (S, n, why) => {
      if (!n || !loud(S) || S.over || S.rise) return;
      const was = S.din || 0;
      S.din = Math.max(0, Math.min(dinFull(S), was + n));
      if (S.din !== was) emit(S, { t: 'din', n: S.din, d: S.din - was, why });
    },
    riseCells = (X.riseCells = S => {
      const q = S.rise;
      return q ? box(S, q.y, q.c, R.din.r).filter(p => Math.abs(p[0] - q.y) + Math.abs(p[1] - q.c) <= R.din.cut && !wall(S, ...p)) : [];
    }),
    riseD = (X.riseD = S => Math.max(1, Math.round(S.me.max * R.din.me))),
    // full in your own turn: under you, once the card or step that filled it has been played out (rest). What fills it once the turn is over opens when the next begins (start): you always have a turn, or the rest of one
    rise = S => {
      if (S.quiet || S.over || S.clear || S.rise || !loud(S) || (S.din || 0) < dinFull(S)) return;
      S.rise = { y: S.me.y, c: S.me.c };
      S.free += R.maw.slip; /* the ground gives way towards the edge: you need not have kept breath for all of the way out */
      emit(S, { t: 'rising', y: S.rise.y, c: S.rise.c, L: riseCells(S) });
    },
    breaks = S => {
      if (!S.rise) return;
      const L = riseCells(S),
        T = bodies(S, L).sort((a, b) => (a === S.me) - (b === S.me)); /* you last: whoever stands where does not settle who falls first */
      emit(S, { t: 'risen', y: S.rise.y, c: S.rise.c, L });
      S.rise = null;
      S.din = 0;
      for (const u of T) {
        if (S.over) return;
        if (u.hp <= 0 || u.slp) continue;
        if (u.prop || u.thing) {
          lose(S, u, u.hp, 'deep');
          continue;
        }
        const v = Math.max(1, Math.round(u.max * (u.side === 'us' ? R.din.me : u.boss || u.cap || D(u).rival ? R.din.lead : R.din.foe)));
        emit(S, { t: 'hit', id: u.id, by: 'din', d: v, g: 0, ty: 'void' });
        if (u === S.me) S.by = 'The Listener';
        lose(S, u, v, 'din');
        if (u.foot > 0 && u.hp > 0) trouble(S, u, 'ground');
      }
    };
  // Long Swell: on every other turn of a fight they only stand there
  const calm = (X.calm = S => !!has(S, 'p_swell') && S.turn > 0 && S.turn % 2 === 0);
  // ---------- monsters ----------
  const prey = (X.prey = (S, e) => {
    if (e.fool) {
      const b = e.int?.go && beside(S, e);
      if (b) return b;
      const L = awake(S)
        .filter(x => x !== e)
        .sort((a, b) => gap(e, a) - gap(e, b));
      if (L.length) return L[0];
    }
    let b = S.me,
      bv = gap(e, S.me) - 1.5;
    for (const p of S.pals) {
      if (p.hp <= 0 || p.k === 'rod') continue;
      const g = gap(e, p);
      if (p.k === 'decoy') {
        if (g <= R.draws) return p;
        continue;
      }
      const H = HIRES[p.k];
      if (H?.taunt && g <= 1) return p;
      const v = g + (H?.cower ? 3 : 0);
      if (v < bv - 1e-9) {
        b = p;
        bv = v;
      }
    }
    return b;
  });
  const reaim = (S, e) => {
    if (e.int.turned) return;
    const t = prey(S, e);
    if (PLACED.includes(e.int.k)) e.int.at = [t.y, t.c];
    else e.f = way(e, t);
  };
  // what it means to do next. A boss's loop is given in full: he can be read a round ahead
  const cools = (X.cools = (S, e) => box(S, e.y, e.c, 2).some(p => wet(S, ...p) && gapTo(e, ...p) === 1));
  const RUNS = { blow: { k: 'jab', d: 13, go: 1 } },
    next = (X.next = (S, e) => {
      const d = e.run ? RUNS : D(e),
        n = e.turn,
        b = d.loop ? d.loop[n % d.loop.length] : d.alt && n % 2 ? d.alt : d.blow;
      if (d.loop && n && n % d.loop.length === 0) {
        give(S, e, 'might', Math.round(3 * S.B));
      }
      if (d.heat && !(d.cool && cools(S, e))) give(S, e, 'might', Math.round(d.heat * S.B));
      e.turn++;
      e.int = { n: 1, ...b };
      if (e.boss && e.int.n > 1 && e.hp <= e.max / 2 && S.w.tier >= 5) e.int.n--; /* under half of his life he no longer waits (13.0) */
      if (b.k === 'comb') {
        e.lane = e.lane == null ? S.me.c - S.col : e.lane + 1;
        e.int.lane = lane(S, e.lane);
      }
      if (d.loop && e.hp <= e.max / 2 && (b.k === 'rows' || b.k === 'cols')) e.int.alt = n % 2;
      if (e.int.fx) {
        e.int.fx = { ...b.fx };
        for (const k in e.int.fx) if (CR[k]) e.int.fx[k] = sore(S, b.fx[k]);
      }
      for (const k of ['d', 'might']) if (b[k]) e.int[k] = Math.max(1, Math.round(b[k] * S.B * (e.bx || 1) * (e.boss && k === 'd' ? R.bossBx : 1)));
      /* three turns without reaching anybody: he comes looking. The one who shoots always, anybody else only if there is no dry way */ if (
        b.go &&
        !d.loop &&
        (e.dry || 0) >= R.dry &&
        d.mv &&
        (b.k === 'shot' || !(key(S, e.y, e.c) in flood(S, prey(S, e))))
      )
        e.int.seek = 1;
      for (const k of ['guard', 'heal']) if (b[k]) e.int[k] = Math.max(1, Math.round(b[k] * S.L));
      if (e.r && e.int.d) e.int.d = Math.round(e.int.d * [1, 1.15, 1.3][e.r]);
      emit(S, { t: 'plan', id: e.id });
    });
  const aimed = (S, e) => {
    if (e.hp > 0 && PLACED.includes(e.int.k)) {
      const t = prey(S, e);
      e.int.at = [t.y, t.c];
    }
  };
  X.loop = e => {
    const d = D(e),
      t = Math.max(0, e.turn - 1);
    return d.loop && !e.run ? d.loop.map((b, i) => d.loop[(t + i) % d.loop.length]) : null;
  };
  // where it would go and which way it would turn
  const choose = (S, e) => {
    const b = e.int,
      t = prey(S, e),
      mv = Math.max(0, pace(S, e) + (b.seek ? 1 : 0) - (e.st.chill || 0)),
      W = Object.values(walks(S, e, mv)),
      F = (e.goer && mode(S, 'goal', e)) || flood(S, t, b.seek),
      y0 = e.y,
      c0 = e.c,
      f0 = e.f,
      abs = FREE.includes(b.k),
      near3 = !e.boss && closing(S),
      led = !!e.cap && under(S, e, 'lead'); /* he comes himself, whatever he does for a living, right up to you */
    let best = null;
    for (const p of W) {
      e.y = p.y;
      e.c = p.c;
      let base = p.n * 0.3 + (e.st.bleed ? p.n * 0.1 : 0);
      for (const q of p.path) if (S.fire[key(S, ...q)]) base += 1.5;
      if (!e.boss) {
        for (const u of S.foes)
          if (u !== e && u.hp > 0 && !u.slp && gapTo(u, p.y, p.c) <= 1) base += u.prop ? 0.8 : under(S, e, 'ranks') ? -0.35 : 0.35; /* room between them, unless they are told to close up */
        if (shallow(S, p.y, p.c)) base += 0.4;
      }
      const g = gap(e, t),
        fl = (F[key(S, p.y, p.c)] ?? 30) * 1.1;
      if (e.goer) base += (F[key(S, p.y, p.c)] ?? 30) * 0.5;
      for (const f of abs ? [way(e, t)] : DIR) {
        e.f = f;
        let v = base;
        if (abs) v += e.boss ? (b.k === 'ring' ? g * 2 : b.k === 'outer' ? 0 : Math.max(0, g - AFAR) * 2) : b.k === 'burst' ? g * 2 : Math.abs(g - (near3 ? 2 : e.cap ? 5 : 4)) * 1.2;
        else {
          const L = blowCells(S, e);
          let h = 0;
          for (const q of L) if (is(t, ...q)) h = 1;
          v += h ? -20 : fl + (side(e, t.y, t.c) > 0 ? -0.5 : 0);
          if (h) {
            for (const u of bodies(S, L, e)) if (u.side === 'foe' && u !== t) v += 3;
            if (!t.thing && !e.boss && g === 1 && pinch(S, e, t)) v -= 2.5; /* across from a friend: caught between */
          }
          if (b.k === 'shot') v += g < 2 ? 2 : e.boss || near3 ? 0 : -0.3 * Math.min(g, 5);
        }
        if (led) v = (v < -10 ? -20 : 0) + base + g * 2 + (g > 2 ? fl : 0); /* near first, and a line to you if there is one from there */
        if (!best || v < best.v - 1e-9) best = { v, p, f };
      }
    }
    e.y = y0;
    e.c = c0;
    e.f = f0;
    return best;
  };
  const approach = (S, e) => {
    if (e.shy) {
      e.shy = 0;
    }
    const best = choose(S, e);
    for (const q of best.p.path) {
      if (e.hp <= 0 || S.over) return;
      e.f = [q[0] - e.y, q[1] - e.c];
      shift(S, e, ...q, 'walk');
      if (e.stuck) break;
    }
    if (e.hp > 0) {
      e.f = best.p.path.length && e.stuck ? choose(S, e).f : best.f;
      emit(S, { t: 'turnto', id: e.id });
    }
  };
  const spawn = (S, k, n, how) => {
    const top = [];
    for (let y = S.top; y < S.top + 3; y++)
      for (let c = S.col; c < S.col + CN(S); c++) if (on(S, y, c) && !at(S, y, c) && !wall(S, y, c) && !wet(S, y, c) && gapTo(S.me, y, c) > 1) top.push([y, c]);
    mix_(S, top);
    for (const p of top) {
      if (n <= 0 || awake(S).length >= R.most) break;
      const e = mk(S, k, ...p, { x: 0.6 });
      S.foes.push(e);
      next(S, e);
      e.f = way(e, prey(S, e));
      aimed(S, e);
      e.isnew = 1;
      emit(S, { t: 'spawn', id: e.id, how });
      n--;
    }
    if (n > 0) S.waves.push({ t: S.turn + 2, L: null, full: 1, ks: Array(n).fill({ k, x: 0.6 }) }); /* no room: they are shown next turn and come after it */
  };
  // 15.0, the Customs Quay: a bleeding monster pays before its blow lands. A boss, who bleeds for every blow he strikes, pays then and not again after
  const duty = (S, e) => {
    if (!e.st.bleed || !has(S, 'x_wall_ledger')) return 0;
    const q = bite(e, e.st.bleed);
    emit(S, { t: 'tick', id: e.id, k: 'bleed', d: q });
    const l = lose(S, e, q, 'bleed');
    if (!S.over) give(S, S.me, 'guard', l);
    return 1;
  };
  const land = (X.land = (S, e) => {
    const b = e.int;
    if (!b) return;
    const friends = () => awake(S).filter(x => x !== e);
    if (b.k === 'light') {
      const t = friends().sort((a, q) => (a.st.might || 0) - (q.st.might || 0) || q.max - a.max)[0];
      if (t) {
        emit(S, { t: 'beam', a: e.id, b: t.id });
        give(S, t, 'might', b.might);
      }
      return;
    }
    if (b.k === 'mend') {
      const t = (e.boss ? [e] : awake(S)).sort((a, q) => gap(e, a) - (a === e ? -9 : 0) - (gap(e, q) - (q === e ? -9 : 0)) || q.max - q.hp - (a.max - a.hp))[0];
      if (t) {
        emit(S, { t: 'beam', a: e.id, b: t.id });
        heal(S, t, b.heal);
      }
      return;
    }
    if (b.k === 'howl') {
      for (const x of awake(S)) give(S, x, 'might', b.might);
      return;
    }
    if (b.guard) give(S, e, 'guard', b.guard);
    if (b.call) {
      emit(S, { t: 'blow', id: e.id, k: 'call', L: [] });
      spawn(S, b.call[0], b.call[1], 'called');
      return;
    }
    if (b.k === 'shell') return;
    if (b.k === 'pull') {
      if (b.d) duty(S, e);
      if (e.hp <= 0 || S.over) return;
      emit(S, { t: 'blow', id: e.id, k: 'pull', L: [] });
      const L = [S.me, ...pals(S), ...(b.all ? friends() : [])].sort((p, q) => gap(p, e) - gap(q, e));
      for (const u of L) {
        if (S.over) return;
        if (u.side === 'us' && b.d) hit(S, e, u, b.d, { ty: 'cold' });
        if (u.hp > 0) drag(S, u, e, b.pull);
      }
      return;
    }
    const L = blowCells(S, e),
      T = bodies(S, L, e);
    if (b.go && !T.some(u => u.side === 'us' || e.fool)) {
      S.short++;
      e.dry = (e.dry || 0) + 1;
      emit(S, { t: 'short', id: e.id });
      return fire_(S, 'short', e);
    }
    if (b.go) e.dry = 0;
    const paid = b.d && b.k !== 'burst' && T.includes(S.me) && duty(S, e);
    if (e.hp <= 0 || S.over) return;
    emit(S, { t: 'blow', id: e.id, k: b.k, L, d: b.d, f: e.f });
    let any = 0;
    if (b.k === 'burst') {
      e.popped = 0;
      const h = e.hp;
      lose(S, e, h, 'burst');
      return;
    }
    const dv = b.share ? Math.round(b.d / Math.max(1, T.length)) : b.d;
    if (b.d && !b.go && !T.includes(S.me) && has(S, 'lopen')) S.nguard = (S.nguard || 0) + Math.round(b.d / 4);
    for (const u of T) {
      if (S.over) return;
      const own = u.side === 'foe';
      if (own && b.cage) {
        give(S, u, 'chill', 3);
        continue;
      }
      hit(S, e, u, b.k === 'roll' && own ? Math.round(b.d * 1.5) : dv, { fx: own ? null : b.fx, ty: b.fx?.burn ? 'fire' : 'phys' });
      if (own && !u.prop) {
        S.own++;
        spreads(S, e, u);
        fire_(S, 'own', u);
      }
      any = 1;
      if (e.hp <= 0) return;
      if (b.pull && u.hp > 0 && u.side === 'us' && !S.over) drag(S, u, e, b.pull);
      if (b.cage && u === S.me) S.ndraw -= b.cage;
    }
    if (!any) emit(S, { t: 'miss', id: e.id });
    if (b.fire) {
      S.foefire = 1;
      light(S, L, 3, 1);
    } else if (dng(S, 'hot') && b.d) {
      S.foefire = 1;
      light(S, L, 2, 1);
    }
    if (!paid && e.st.bleed && (e.boss || has(S, 'bcut')) && e.hp > 0) {
      const q = bite(e, e.st.bleed);
      emit(S, { t: 'tick', id: e.id, k: 'bleed', d: q });
      lose(S, e, q, 'bleed');
    }
    if (b.k === 'broad' || b.k === 'roll')
      for (let i = 0; i < 8 && e.hp > 0 && !e.stuck && !S.over && fits(S, e, e.y + e.f[0], e.c + e.f[1]); i++) shift(S, e, e.y + e.f[0], e.c + e.f[1], 'walk');
    if (S.brk && b.d && T.includes(S.me) && e.hp > 0 && !S.over && gap(e, S.me) <= 1) push(S, e, way(S.me, e), S.brk, 1); /* Breakwater */
    if (b.k === 'broad' && D(e).crash && !any && e.hp > 0 && !S.over) give(S, e, 'exposed', 2);
  });

  // ---------- whoever fights beside you: acts by itself when you end the turn, and shows it first ----------
  const def = (X.palDef = p => HIRES[p.k] || (p.trait ? dressed(DEAD[p.k], TAKES[p.trait]) : DEAD[p.k])),
    dressed = (d, T) => ({ ...d, mv: d.mv + (T.mv || 0), atk: d.atk * (T.atk || 1), reach: T.reach || d.reach, on: { ...d.on, ...T.on } }),
    pst = (X.pst = (S, p, k) => {
      const d = def(p),
        H = S.K.hand || {};
      if (k === 'mv') return d.mv + (H.mv || 0);
      if (k === 'push') return (d.push || 0) + (H.push || 0);
      return Math.round(((d[k] || 0) * (S.K.ps[k === 'atk' ? 'strike' : 'guard'] || 10)) / 10);
    }),
    pfx = (X.pfx = (S, p) => {
      const o = {},
        a = { ...(def(p).on || {}) };
      for (const k in S.K.hand?.on || {}) a[k] = (a[k] || 0) + S.K.hand.on[k];
      if (p.oaths.includes('mark')) a.exposed = (a.exposed || 0) + 1;
      if (p.oaths.includes('bucket')) a.poison = (a.poison || 0) + 3;
      /* in your own turn this one counts as well: until your next turn ends */
      if (S.mine && (p.oaths.includes('mark') || HIRES[p.k]?.on?.exposed || S.K.hand?.on?.exposed)) a.exposed++;
      for (const k in a) o[k] = CR[k] ? Math.max(1, Math.round((a[k] * S.K.ps.strike) / 10)) : a[k];
      return o;
    });
  const reachOf = (S, p) => {
    const r = def(p).reach,
      F = awake(S);
    if (r === 'near' || r === 'back') return F.filter(e => gap(e, p) <= 1);
    if (r === 'area') return F.filter(e => gap(e, p) <= 4);
    return DIR.map(d => {
      const L = line(S, p.y, p.c, d, 9, 1),
        q = L[L.length - 1],
        u = q && at(S, ...q);
      return u && u.side === 'foe' && !u.slp && !u.prop ? u : null;
    }).filter(Boolean);
  };
  // one of the dead on a hatch somebody is about to come up through stays on it and strikes from there, unless told to go further (12.0)
  X.keeps = (S, p) => !!p.dead && S.waves.some(w => w.t <= S.turn + 1 && w.L?.some(x => x.p[0] === p.y && x.p[1] === p.c && lidded(S, x)));
  const plan = (X.palPlan = (S, p, far = 0) => {
    if (p.hp <= 0 || p.thing || S.over || S.quiet) return null;
    const F = awake(S);
    if (!F.length) return null;
    const d = def(p),
      r = d.reach,
      atk = pst(S, p, 'atk'),
      O = S.order && S.order.pal === p.id ? S.order : null,
      want = O?.id && F.find(e => e.id === O.id),
      y0 = p.y,
      c0 = p.c;
    let W = Object.values(walks(S, p, Math.max(0, pst(S, p, 'mv') + far - (p.st.chill || 0)))),
      best = null;
    if (O && !O.id) W = W.filter(q => q.y === O.y && q.c === O.c);
    if ((!O || reachOf(S, p).some(e => e.id === O.id)) && X.keeps(S, p)) W = [];
    if (!W.length) W = [{ y: y0, c: c0, n: 0, path: [] }];
    const dz = X.danger(S),
      T =
        want ||
        (r === 'back' ? F.slice().sort((a, b) => gap(b, S.me) - gap(a, S.me) || a.hp - b.hp) : F.slice().sort((a, b) => gap(a, S.me) - gap(b, S.me) || a.hp - b.hp))[0];
    for (const q of W) {
      p.y = q.y;
      p.c = q.c;
      let t = null,
        tv = -9;
      for (const e of reachOf(S, p)) {
        const sd = side(e, q.y, q.c),
          v =
            (e === want ? 50 : 0) +
            (e.hp + e.g <= atk ? 4 : 0) +
            (e === T ? 2 : 0) +
            (sd < 0 ? (r === 'back' ? 5 : 1.5) : sd > 0 && D(e).shell ? -3 : 0) +
            (r === 'area' ? near(S, e).length * 1.5 - (gap(e, S.me) <= 1 ? 0 : 0) : 0);
        if (v > tv) {
          tv = v;
          t = e;
        }
      }
      const red = dz[key(S, q.y, q.c)]?.d || 0,
        melee = r === 'near' || r === 'back',
        v =
          (t ? 10 + tv : 0) -
          q.n * (r === 'back' ? 0.02 : 0.25) -
          (red / S.B) * (d.taunt ? 0.4 : 1.2) -
          gap(T, p) * (melee ? 0.8 : 0.1) -
          (melee ? 0 : t && gap(t, p) < 2 ? 2 : 0);
      if (!best || v > best.v + 1e-9) best = { v, y: q.y, c: q.c, path: q.path, id: t?.id || null };
    }
    p.y = y0;
    p.c = c0;
    return best;
  });
  const palBlow = (S, p, t) => {
    const from = [p.y, p.c],
      d = def(p),
      dir = way(p, t);
    p.f = dir;
    emit(S, { t: d.reach === 'near' || d.reach === 'back' ? 'mswing' : 'mshot', id: p.id, at: t.id, y: mid(t)[0], c: mid(t)[1] });
    const fx = pfx(S, p),
      v = pst(S, p, 'atk');
    if (d.reach === 'area') {
      const L = [t, ...near(S, t).filter(e => !e.slp)];
      for (const e of L) hit(S, p, e, L.length > 1 ? v : Math.round(v / 2), { fx: L.length > 1 ? fx : {}, ty: 'fire', card: 1 });
    } else hit(S, p, t, v, { from, fx, card: 1, ty: d.on?.burn ? 'fire' : 'phys' });
    if (S.over) return;
    if (p.g > 2 && has(S, 'x_infirm_parish')) {
      p.g -= Math.floor(p.g / 3); /* the Dead House: it went into the blow */
      emit(S, { t: 'drop', id: p.id, n: p.g });
    }
    if (t.hp > 0) fire_(S, 'mstrike', t);
    const n = pst(S, p, 'push') - (d.ask && !(S.order && S.order.pal === p.id && S.order.id === t.id) ? d.push : 0);
    if (t.hp > 0 && n > 0 && !S.over) push(S, t, dir, n);
  };
  const palHit = (S, p, only) => {
    if (p.hp <= 0 || p.thing || S.over) return;
    const L = reachOf(S, p)
      .filter(e => !only || e === only)
      .sort((a, b) => a.hp - b.hp);
    if (L[0]) palBlow(S, p, L[0]);
  };
  // far: how many squares further than usual he goes for it
  const palGo = (S, p, e, far = 0) => {
    const o = S.order;
    S.order = { pal: p.id, id: e.id };
    const q = plan(S, p, far);
    S.order = o;
    if (!q || q.id !== e.id) return;
    for (const s of q.path) {
      if (p.hp <= 0) return;
      shift(S, p, ...s, 'walk');
    }
    if (e.hp > 0) palBlow(S, p, e);
  };
  const palAct = (S, p) => {
    const q = plan(S, p);
    if (!q) return;
    for (const s of q.path) {
      if (p.hp <= 0) return;
      shift(S, p, ...s, 'walk');
    }
    const t = S.foes.find(e => e.id === q.id && e.hp > 0);
    if (t) palBlow(S, p, t);
    if ((has(S, 'second') || p.oaths.includes('twice')) && !S.over) palHit(S, p);
    if (S.over || p.hp <= 0) return;
    const g = pst(S, p, 'guard');
    if (g) give(S, p, 'guard', g);
    if (p.oaths.includes('oil') && gap(p, S.me) <= 1) give(S, S.me, 'guard', sc(S, 'guard', 5));
  };
  X.orderOk = (S, p) => {
    if (S.order || S.quiet || S.over || !p || p.thing || p.hp <= 0) return null;
    const o = { ids: [], at: [] };
    for (const q of Object.values(walks(S, p, Math.max(0, pst(S, p, 'mv') - (p.st.chill || 0))))) o.at.push([q.y, q.c]);
    for (const e of awake(S)) o.ids.push(e.id);
    return o;
  };

  // ---------- turns ----------
  const q4 = n => Math.max(1, Math.floor(n / 4)),
    fade = (S, u, L) => {
      const fast = u === S.me && has(S, 'vclean') ? 2 : 1;
      for (let i = 0; i < fast; i++)
        for (const k of L)
          if (u.st[k]) {
            u.st[k] -= CR[k] ? q4(u.st[k]) : 1;
            if (u.st[k] <= 0) delete u.st[k];
          }
    };
  const tick = (S, u) => {
    for (const k of ['burn', 'poison'])
      if (u.st[k] && u.hp > 0 && !S.over) {
        const foe = u.side === 'foe',
          v = foe ? bite(u, u.st[k]) : u.st[k] - (u.raw?.[k] || 0);
        if (!foe) {
          if (v <= 0) continue;
          emit(S, { t: 'tick', id: u.id, k, d: v });
          lose(S, u, v, k);
          if (k === 'burn' && u === S.me && has(S, 'vclean')) ease(S, u, k, 0);
          if (k === 'poison') ease(S, u, k, u.st[k] - q4(u.st[k]));
          continue;
        }
        if (k === 'burn' && foe && has(S, 'fuse')) {
          const q = bite(u, u.hp); /* what it takes to go off: his life, or as much of it as Burn may take at one time */
          if (u.st.burn >= q) {
            emit(S, { t: 'boom', y: mid(u)[0], c: mid(u)[1], r: 0, ty: 'fire' });
            emit(S, { t: 'tick', id: u.id, k, d: q });
            if (u.boss) u.st.burn = Math.max(1, Math.round(q * R.embers)); /* that little is left, and he has to be lit again */
            const y = u.y, c = u.c, up = !u.boss;
            lose(S, u, q, 'burn');
            if (up && !S.over) light(S, box(S, y, c, 1), 2, 0, 1); /* and what stands round him catches: friends, oil, kegs */
          } else u.st.burn *= 2;
          continue;
        }
        emit(S, { t: 'tick', id: u.id, k, d: v });
        lose(S, u, v, k);
        if (k === 'burn') {
          if (u.st[k]) u.st[k] += q4(u.st[k]);
        } else if (u.st[k] && !(foe && has(S, 'brew'))) {
          u.st[k] -= q4(u.st[k]);
          if (u.st[k] <= 0) delete u.st[k];
        }
      }
  };
  const start = S => {
    S.turn++;
    const low = has(S, 'lastrope') && S.me.hp < S.me.max / 2 ? 1 : 0;
    S.stood = S.held ? (S.stood || 0) + 1 : 0;
    S.lentB = 0; /* the Barber Surgeon: what no Guard card gave back in its turn is gone */
    S.breath = Math.max(0, maxBreath(S) + low + S.nbreath + (has(S, 'save') ? Math.min(1, S.saveB || 0) : 0) + (has(S, 'bheld') && S.stood >= 2 ? 1 : 0));
    S.order = null;
    S.nil = 0;
    S.wire = S.slip = 0; /* 15.0: Shock waiting for the next hit (the Telegraph Office), a free card waiting (the Slipway) */
    S.moved = 0;
    S.tug = 0;
    S.walked = 0;
    S.paces = S.fast = S.brk = 0;
    S.nc = 0;
    feet(S, S.nfree);
    for (const e of S.foes) {
      e.lost = 0;
      if (e.boss && e.fell && S.turn - e.fell > R.footBack && e.hp > 0) {
        e.fell = 0;
        e.ways = [];
        e.falls = (e.falls || 0) + 1;
        e.foot = Math.min(Object.keys(FOOT).length - 1 /* who fights alone has six ways at most */, R.foot.boss + e.falls); /* each time he is harder to put down: nobody is kept on the floor */
        emit(S, { t: 'foot', id: e.id, n: e.foot, up: 1 });
      }
    }
    S.used = [];
    S.cnt = {};
    S.tk = S.rushed = 0;
    S.alley = 0;
    S.back1 = 0;
    S.drank = 0;
    S.carry = 0;
    S.lent = 0;
    S.struck = 0;
    if (S.tmight) {
      S.me.st.might = Math.max(0, (S.me.st.might || 0) - S.tmight);
      if (!S.me.st.might) delete S.me.st.might;
      S.tmight = 0;
    }
    for (const u of [S.me, ...S.pals])
      if (u.hp > 0) {
        u.raw = null;
        if (has(S, 'd_wet')) u.g = 0;
        else u.g = u === S.me && has(S, 'keep') && (S.held || S.walked1) ? Math.max(Math.min(u.g, u.max), Math.floor(u.g * R.keepGuard)) : Math.floor(u.g * R.keepGuard);
        fade(S, u, ['chill']);
      }
    S.mine = 1;
    if (S.nguard) {
      const v = S.nguard;
      S.nguard = 0;
      give(S, S.me, 'guard', v);
    }
    if (S.held) {
      if (S.pw.dig) give(S, S.me, 'guard', sc(S, 'guard', 4 * S.pw.dig));
      fire_(S, 'held', S.me);
    }
    fire_(S, 'start', S.me);
    const L = S.late;
    S.late = [];
    for (const l of L)
      if (!S.over) {
        const c = C(S, l.id);
        if (c) once(S, { ...c, fire: 0 }, l.a, l);
        rounds(S);
      }
    S.owe += Math.max(1, S.K.draw + low + S.ndraw + 2 * has(S, 'p_hands') - (has(S, 'fourth') ? 1 : 0));
    S.nbreath = S.ndraw = S.nfree = 0;
    pay_(S);
    S.mine = 0;
    rise(S);
    emit(S, { t: 'turn', n: S.turn });
    rest(S);
  };
  // those on their way: their squares are settled and shown a turn before they come
  // from: n (far, as always), s, w, e. ks: kinds, or { k, ... } with what mk() takes
  const waveSpots = (X.waveSpots = S => {
    for (const w of S.waves)
      if (!w.L && w.t <= S.turn + 1) {
        const E = [],
          f = w.from || 'n',
          H = w.from ? [] : mix_(S, (S.w.hatch || []).filter(([y, c]) => on(S, y, c)));
        for (let y = S.top; y < S.top + S.w.rows; y++)
          for (let c = S.col; c < S.col + CN(S); c++)
            if (
              (f === 'n' ? y < S.top + 2 : f === 's' ? y > S.top + S.w.rows - 3 : f === 'w' ? c < S.col + 2 : c > S.col + CN(S) - 3) &&
              on(S, y, c) &&
              !wall(S, y, c) &&
              !wet(S, y, c) &&
              !at(S, y, c) &&
              gapTo(S.me, y, c) > 1
            )
              E.push([y, c]);
        mix_(S, E);
        /* up through the hatches first, whatever stands on them now; more than there are come one after the other round the same ones, or over the edge */
        if (H.length) E.splice(0, 99, ...(w.ks.length > H.length * 2 ? [...H, ...E] : H));
        w.L = w.ks.map((k, i) => ({ ...(w.from ? { side: 1 } : {}), ...(k.k ? { k: k.k, o: k } : { k }), p: E[i % Math.max(1, E.length)] || [S.top, S.col + (i % CN(S))] }));
        emit(S, { t: 'coming', L: w.L, n: w.t - S.turn });
      }
  });
  // a lid held down by you or yours: x is one of a wave's L. side: he comes over the edge, and only crosses the hatch
  const lidded = (X.lidded = (S, x) => !x.side && !!S.w.hatch?.some(q => q[0] === x.p[0] && q[1] === x.p[1]) && at(S, ...x.p)?.side === 'us');
  const arrive = S => {
    if (!S.waves.length) return;
    if (!awake(S).length) {
      const f = S.waves[0];
      f.t = Math.min(f.t, S.turn);
      if (!f.L) {
        waveSpots({ ...S, waves: [f] });
      }
    }
    const left = [],
      free = q => on(S, ...q) && !at(S, ...q) && !wall(S, ...q) && !wet(S, ...q);
    for (const w of S.waves) {
      if (w.t > S.turn || !w.L) {
        left.push(w);
        continue;
      }
      const L = [],
        held = [];
      for (const x of w.L) {
        /* the lid is held down by you or yours: he stays below, and drowns if it goes on */
        if (lidded(S, x)) {
          const n = (x.held || 0) + 1;
          emit(S, { t: 'lid', y: x.p[0], c: x.p[1], n, of: R.lid, k: x.k, dead: n >= R.lid ? 1 : 0 });
          /* he beats against it from below: whoever stands there feels it, and a rod or a decoy breaks */
          const u = at(S, ...x.p),
            d = u.thing ? u.hp : u.dead ? Math.ceil(u.max / 2) : /* one of the dead can hold it for two turns if nothing else hits him */ amount(S, { side: 'foe', st: {} }, u, Math.max(1, Math.round(R.lidHit * S.B)))[0];
          emit(S, { t: 'hit', id: u.id, by: 'lid', d, g: Math.min(u.g, d), ty: 'phys' });
          if (u === S.me) S.by = 'Whoever is under the hatch';
          lose(S, u, d, 'hit');
          if (S.over) {
            S.waves = left;
            return;
          }
          if (n < R.lid) held.push({ ...x, held: n });
          else {
            S.kills++;
            hear(S, R.din.kill, 'kill');
            if (x.o?.u) drops(S, { ...x.o.u, y: x.p[0], c: x.p[1], cap: 0 });
          }
          continue;
        }
        const p = awake(S).length < R.most && (free(x.p) ? x.p : box(S, ...x.p, 2).find(free) || box(S, ...x.p, 9).find(free));
        if (!p) {
          L.push(x);
          continue;
        }
        const e = x.o?.u ? { ...cu(x.o.u), y: p[0], c: p[1] } : mk(S, x.k, ...p, { ...(w.x ? { x: w.x, bx: w.bx } : {}), ...x.o, pk: w.pk ?? null });
        S.foes.push(e);
        if (S.traps?.length) snap(S, e);
        next(S, e);
        e.f = way(e, prey(S, e));
        aimed(S, e);
        const PK = e.cap && S.w.packs[e.pk];
        if (PK?.order && !(S.cmds || []).some(o => o.id === e.id)) {
          S.cmds = [...(S.cmds || []), { k: PK.order, id: e.id, pk: e.pk }];
          e.of ??= PK.mem.length;
        }
        emit(S, { t: 'spawn', id: e.id, how: 'wave' });
      }
      if (held.length) left.push({ ...w, t: S.turn + 1, L: held, ks: held.map(x => x.o || x.k) });
      if (L.length) left.push({ ...w, t: S.turn + 1, full: 1, L, ks: L.map(x => x.o || x.k) }); /* no room yet: they stay where they are shown */
    }
    S.waves = left;
  };
  // who is on the way. now: come when you end the turn, as many as there is room for. wait: would, but for want of room. next: how many come after that, and in how many turns. held: who stays below because his lid is held down
  X.due = S => {
    const none = !awake(S).length,
      on_ = w => (w.L && w.t <= S.turn + 1) || (none && w === S.waves[0]),
      sum = L => L.reduce((a, w) => a + w.ks.length, 0),
      held = S.waves.filter(on_).flatMap(w => (w.L || []).filter(x => lidded(S, x))).length,
      n = sum(S.waves.filter(on_)) - held,
      now = Math.max(0, Math.min(n, R.most - awake(S).length)),
      Q = S.waves.filter(w => !on_(w)),
      t = Math.min(...Q.map(w => w.t));
    return { now, wait: n - now, held, next: Q.length ? { n: sum(Q.filter(w => w.t === t)), in: Math.max(2, t - S.turn) } : null };
  };
  const end = (X.end = S => {
    if (S.over || S.quiet) return;
    S.saveB = S.breath;
    S.bled = 0;
    if (has(S, 'wbehind') || has(S, 'yface')) for (const e of awake(S)) if (gap(e, S.me) <= 3 && side(e, S.me.y, S.me.c) < 0) give(S, e, 'weak', 1, 1);
    /* breath you do not spend goes into your stance */ if (S.breath > 0) give(S, S.me, 'guard', sc(S, 'guard', R.rest * S.breath));
    if (has(S, 'p_hands')) {
      const was = S.rushed;
      S.mine = 1;
      for (const k of S.hand) {
        const e = awake(S).sort((a, b) => gap(a, S.me) - gap(b, S.me) || a.hp - b.hp)[0];
        if (!e || S.over) break;
        emit(S, { t: 'cast', id: k.id, look: 'splitvolley', y: e.y, c: e.c, cells: cellsOf(e), ty: 'phys', ids: [e.id] });
        hit(S, S.me, e, sc(S, 'strike', 3), { from: [S.me.y, S.me.c] });
      }
      S.mine = 0;
      if (S.rushed && !was) S.nbreath++; /* the turn is over: the breath of a rush is there in the next */
      if (S.over) return;
      if (S.clear && !awake(S).length && !S.waves.length) return rest(S);
    }
    const n = has(S, 'keep2') ? 3 : 1,
      stay = S.hand.filter(k => k.hid || C(S, k).stay),
      rest_ = S.hand.filter(k => !stay.includes(k)).sort((a, b) => (b.u === S.keep) - (a.u === S.keep) || C(S, b).cost - C(S, a).cost),
      kept = [...rest_.slice(0, n), ...stay];
    S.disc.push(...S.hand.filter(k => !kept.includes(k)));
    S.hand = kept;
    S.keep = 0;
    S.left += S.breath;
    S.left_ = S.breath;
    sigs(S, 'end');
    S.mine = 0;
    S.yet = 1;
    S.hitme = 0;
    for (const p of [...S.pals]) {
      palAct(S, p);
      if (S.over) return;
    }
    if (S.clear) return rest(S);
    for (const p of S.pals) p.risen = 0;
    S.held = !S.moved;
    S.walked1 = S.paces === 1 ? 1 : 0;
    if (S.held) S.holds++;
    hear(S, -(Math.min(R.din.hush, R.din.breath * S.left_) + (S.held ? R.din.held : 0)), 'calm');
    if (S.held) ease(S, S.me, 'bleed', 0);
    if (S.me.st.poison && S.left_ > 0) ease(S, S.me, 'poison', Math.floor(S.me.st.poison / 2 ** S.left_));
    {
      const e = X.mad(S);
      if (e && !e.fool) turned(S, e);
    }
    S.struck = 0;
    emit(S, { t: 'theirs' });
    /* whoever is turned on a friend is quicker than the friend */ const slow = e => (e.fool && e.int ? 0 : 1);
    for (const e of [...S.foes].sort((a, b) => slow(a) - slow(b))) {
      if (e.hp <= 0 || e.slp || e.prop || S.over) continue;
      if (e.isnew) {
        e.isnew = 0;
        continue;
      }
      e.wd = 0;
      e.did = S.turn;
      S.acts = e.id;
      e.g = Math.floor(e.g * R.keepGuard);
      const was = e.ice;
      if (e.ice) e.ice--;
      if (e.trip) {
        e.trip = 0;
        emit(S, { t: 'over_', id: e.id });
        if (e.int?.n > 1 && !PLACED.includes(e.int.k)) e.int.n = Math.max(2, e.int.n);
      } else if (froze(e) || was) {
        emit(S, { t: 'frozen', id: e.id });
        if (e.st.chill >= R.freeze) {
          delete e.st.chill;
          if (has(S, 'shatter')) e.ice = 1;
        }
        if (!e.ice) e.thaw = 2;
        if (e.int?.n > 1 && !PLACED.includes(e.int.k)) e.int.n = Math.max(2, e.int.n);
      } else if (calm(S)) {
      } else if (e.int && e.int.n > 1) {
        e.int.n--;
        if (e.int.n > 1 || !['broad', 'roll'].includes(e.int.k)) reaim(S, e);
        else e.f = e.f;
        if (e.int.k === 'burst' || (e.cap && PLACED.includes(e.int.k) && under(S, e, 'lead'))) approach(S, e); /* what is meant for a square does not hold him where he is */
        emit(S, { t: 'wind', id: e.id });
      } else if (e.run) {
        mode(S, 'act', e);
        if (S.over) break;
      } else if (e.int?.go) {
        approach(S, e);
        if (S.over) break;
        if (e.hp > 0) land(S, e);
        if (S.over) break;
        if (e.hp > 0) {
          next(S, e);
          if (!e.int.go) reaim(S, e);
        }
      } else {
        land(S, e);
        if (S.over) break;
        if (e.hp > 0) {
          next(S, e);
          if (!e.int.go) {
            approach(S, e);
            if (e.hp > 0) reaim(S, e);
          }
        }
      }
      if (e.thaw) e.thaw--;
      e.stuck = 0;
      if (S.over) break;
      if (e.hp > 0) {
        const k = cellsOf(e).some(p => S.fire[key(S, ...p)]);
        if (k) catches(S, e);
        if (dng(S, 'mend') && !e.boss) {
          if (e.hp >= (e.hp0 ?? e.hp)) heal(S, e, Math.round(e.max / 4));
        }
        if (e.tr === 'stone') give(S, e, 'guard', Math.round(5 * S.L));
        if (!e.cap && under(S, e, 'shields')) give(S, e, 'guard', Math.max(1, Math.round(R.shields * S.L)));
        if (e.tr === 'savage') give(S, e, 'might', Math.round(2 * S.B));
        if (e.tr === 'mend') heal(S, e, Math.round(e.max * 0.08));
        tick(S, e);
        e.hp0 = e.hp;
        if (e.hp > 0) fade(S, e, has(S, 'blood') ? ['chill', 'exposed', 'weak'] : ['bleed', 'chill', 'exposed', 'weak']);
        e.fool = 0;
        if (e.hp > 0 && dng(S, 'proof'))
          for (const k in CR)
            if (e.st[k]) {
              e.st[k] = Math.floor(e.st[k] / 2);
              if (!e.st[k]) delete e.st[k];
            }
      }
    }
    S.yet = S.acts = 0;
    if (S.over) return;
    breaks(S);
    if (S.over) return;
    /* lit kegs, and those that stand in fire */
    for (const e of S.foes)
      if (e.prop && e.hp > 0 && (e.lit || S.fire[key(S, e.y, e.c)]) && !S.over && on(S, e.y, e.c)) lose(S, e, 1, 'burn');
    if (S.over) return;
    for (const u of [S.me, ...S.pals])
      if (u.hp > 0) {
        tick(S, u);
        if (S.over) return;
        fade(S, u, u === S.me ? ['exposed', 'weak'] : ['bleed', 'exposed', 'weak']);
      }
    if (has(S, 'catch'))
      for (const [e, n] of awake(S)
        .filter(e => e.st.burn)
        .map(e => [e, e.st.burn]))
        for (const x of round(S, e)) if (!x.slp && (x.st.burn || 0) < n) give(S, x, 'burn', n - (x.st.burn || 0), 1);
    sigs(S, 'due');
    if (S.over) return;
    mode(S, 'end');
    if (S.over) return;
    for (const o of S.cmds || [])
      if (o.k === 'more' && S.turn % R.more === 0 && (S.mores || 0) < R.moreMax && S.foes.some(e => e.id === o.id && e.hp > 0 && !froze(e) && !e.thaw)) {
        S.mores = (S.mores || 0) + 1;
        S.waves.push({ t: S.turn + 2, L: null, pk: o.pk, x: 0.6, bx: 0.7, ks: S.mores % 2 ? ['husk', 'hound'] : ['husk', 'husk'] });
        emit(S, { t: 'called', id: o.id });
      }
    turns_(S);
    seep(S);
    S.turn++;
    arrive(S);
    waveSpots(S);
    S.turn--;
    /* they have been at it too long: it is heard whatever you do (in place of the tide of 10.0) */
    if (S.turn >= R.din.late - 1 && !S.w.open) hear(S, R.din.lateBy, 'late');
    /* nothing lasts for ever: from the twentieth turn the water is with all of them, bosses too, and more each turn */ if (S.turn >= 20) {
      emit(S, { t: 'tide' });
      for (const e of awake(S)) give(S, e, 'might', Math.max(1, Math.round(S.B * (S.turn - 18))));
    }
    for (const k in S.fire) if (--S.fire[k] <= 0) delete S.fire[k];
    emit(S, { t: 'fire' });
    if (S.over) return;
    if (S.turn >= R.late || !awake(S).length) settle_(S); /* the last of them may have drowned under a lid */
    if (S.clear) {
      if (!awake(S).length && !S.waves.length) return rest(S);
      S.clear = 0;
    }
    folk(S, 'end');
    start(S);
  });
  // what ending the turn now would do, on a copy: every hit on you, whoever falls, what is left. The figure on End turn is N.me.hp against S.me.hp and nothing else
  X.ahead = S => {
    const N = copy(S);
    N.ev = [];
    end(N);
    /* he falls by it: played once more without his falling, so that all who would have struck are in the sum, and not only those up to the last blow */
    let ev = N.ev;
    if (N.over === 'lost') {
      const M = copy(S);
      M.ev = [];
      M.asif = 1;
      end(M);
      ev = M.ev;
    }
    let mine = 1;
    const hits = [],
      fell = [],
      before = [];
    let maw = null; // the Listener, if it shuts at the end of this turn: whom it finds where they will stand by then. gone: swallowed whole, hurt: leaders, us: yours, me: what it takes from you, 0 if you are out of it
    for (const e of ev) {
      if (e.t === 'theirs') mine = 0;
      if (e.t === 'turn') break;
      if (e.t === 'risen') maw = { gone: [], hurt: [], us: [], me: 0 };
      if (maw && e.t === 'hit' && e.by === 'din') e.id === 'me' ? (maw.me = e.d) : e.id[0] === 'e' ? maw.hurt.push({ id: e.id, d: e.d }) : maw.us.push(e.id);
      if (maw && e.t === 'die' && maw.hurt.some(q => q.id === e.id)) maw.hurt = maw.hurt.filter(q => q.id !== e.id), maw.gone.push(e.id);
      if (e.t === 'hit' && (e.id === 'me' || e.id[0] === 'p')) hits.push({ by: e.by, id: e.id, d: e.d, g: e.g, burst: e.burst, of: e.of });
      if (e.t === 'tick' && e.id === 'me') hits.push({ by: e.k, id: 'me', d: e.d, g: 0 });
      if (e.t === 'due') hits.push({ by: 'debt', id: 'me', d: e.d, g: 0 });
      if (e.t === 'die') {
        fell.push(e.id);
        if (e.id[0] === 'e' && !e.did) before.push(e.id);
      }
    }
    return { hits, fell, before, maw, N, all: diff(S, N), me: S.me.hp - Math.max(0, N.me.hp), dead: N.over === 'lost', won: N.over === 'won' || !!N.quiet };
  };
  // what the blows on you in H (hits of ahead) are made of, added up: [[what, how much]], his own first, then the largest. The parts add up to the blows
  X.madeOf = H => {
    const o = {};
    let sum = 0;
    for (const h of H) {
      if (!h.of) continue;
      sum += h.d;
      for (const k in h.of) o[k] = (o[k] || 0) + h.of[k];
    }
    const L = Object.entries(o)
      .map(([k, n]) => [k, Math.round(n)])
      .filter(([k, n]) => n || k === 'own')
      .sort((a, b) => (b[0] === 'own') - (a[0] === 'own') || Math.abs(b[1]) - Math.abs(a[1]));
    if (L.length) L[0][1] += sum - L.reduce((a, q) => a + q[1], 0);
    return L;
  };
  // out of the Listener's mouth on foot, as you stand now: null if you are not in it. { cost: breath for the nearest square outside (0: free), free: squares left that cost nothing, ok: you can pay for it, no: there is no way out at all }
  X.wayOut = S => {
    if (!S.rise || S.over) return null;
    const M = new Set(X.riseCells(S).map(p => key(S, p[0], p[1])));
    if (!M.has(key(S, S.me.y, S.me.c))) return null;
    const out = p => p.n && !M.has(key(S, p.y, p.c)) && !at(S, p.y, p.c),
      now = Object.values(X.steps(S)).filter(out).map(p => p.cost);
    if (now.length) return { cost: Math.min(...now), free: S.free, ok: 1 };
    const n = Math.min(...Object.values(walks(S, S.me, 40)).filter(out).map(p => p.n));
    if (!isFinite(n)) return { no: 1, ok: 0, free: S.free, cost: 0 };
    return { cost: Math.max(0, n - S.free), free: S.free, ok: 0 };
  };
  // whom a card that hits one more besides him would have found: null if it does, or is not such a card. Otherwise why the nearest of the others is not hit: { id, why: asleep | far, n: how far from you }
  X.missed = (S, i, a) => {
    const c = S.hand[i] && C(S, S.hand[i]),
      e = a && at(S, a.y, a.c);
    if (!c?.also || c.area !== 'one' || !e || e.side !== 'foe' || targets(S, c, a.y, a.c).length > c.also) return null;
    const q = S.foes.filter(q => q.hp > 0 && !q.prop && q !== e && on(S, q.y, q.c) && !targets(S, c, a.y, a.c).includes(q)).sort((p, q) => gap(p, e) - gap(q, e))[0];
    return q ? { id: q.id, why: q.slp ? 'asleep' : 'far', n: gap(q, S.me), of: c.rng || 1 } : null;
  };
  // does he fall before he has had his turn, if you end yours now? Burn, Poison and a fuse work after he has struck, so whoever only burns to death strikes first. A: FT.ahead(S), if it is there already
  X.diesBefore = (S, id, A = X.ahead(S)) => A.before.includes(id);
  // the same for one square: you step to (y, c) and end the turn. null: you cannot get there. hits: every blow on you, on the way there too
  // new Burn, Poison or Bleed the end of the turn leaves on you: { burn: n }. ev: what happened, N: how it stands then
  X.leaves = (N, ev) => {
    const o = {};
    for (const e of ev || []) if (e.t === 'st' && e.id === 'me' && CR[e.k] && N.me.st[e.k]) o[e.k] = N.me.st[e.k];
    return o;
  };
  X.stand = (S, y, c) => {
    if (S.over || S.quiet) return null;
    const N = copy(S);
    N.ev = [];
    if ((y !== S.me.y || c !== S.me.c) && !X.step(N, y, c)) return null;
    const hits = N.ev.filter(e => e.t === 'tick' && e.id === 'me').map(e => ({ by: e.k, id: 'me', d: e.d, g: 0 }));
    if (N.over) return { me: S.me.hp - Math.max(0, N.me.hp), dead: N.over === 'lost', hits };
    const A = X.ahead(N);
    return { me: S.me.hp - Math.max(0, A.N.me.hp), dead: A.dead, sore: X.leaves(A.N, [...N.ev, ...A.N.ev]), hits: [...hits, ...A.hits.filter(h => h.id === 'me')] };
  };
  // what an act has rung, from what happened (N: how it stands after it, S: before): { n bells, card: the card itself rang one, dead: how many deaths did, up: it opens the Listener }. What no longer fits on the rail is not counted
  X.rang = (S, N) => {
    const o = { n: 0, card: 0, dead: 0, kills: 0, up: !!N.rise && !S.rise }; // kills: how many die, though there may be fewer bells left to ring
    for (const e of N.ev || [])
      if (e.t === 'die' && e.id[0] === 'e' && e.why !== 'din' && !S.foes.find(q => q.id === e.id)?.prop) o.kills++;
      else if (e.t === 'din' && e.d > 0) {
        o.n += e.d;
        if (e.why === 'card') o.card = 1;
        else if (e.why === 'kill') o.dead += e.d;
      }
    return o;
  };
  // would the next card ring a bell by itself, whatever it does
  X.rings = S => !S.quiet && !S.rise && loud(S) && S.nc + 1 > R.din.from;
  // who could reach you on each square you may step to, and on your own. No figures: the exact loss is stand().
  // strike: somebody who, moving as he would, could hit you there. slam: a square that is red now and struck when this turn ends. soon: red, but not struck yet
  X.threat = S => {
    const o = {};
    if (S.over || S.quiet) return o;
    S = asMad(S);
    const m = S.me,
      y0 = m.y,
      c0 = m.c,
      A = awake(S),
      P = [{ y: y0, c: c0, path: [] }, ...Object.values(steps(S))];
    for (const p of P) o[key(S, p.y, p.c)] = { strike: [], slam: [], soon: [] };
    const put = (y, c, w, id) => {
      const q = o[key(S, y, c)];
      if (q && !q[w].includes(id)) q[w].push(id);
    };
    const goes = [];
    for (const e of A) {
      const b = e.int;
      if (!b || froze(e)) continue;
      const wait = b.n > 1 || e.isnew || e.trip || calm(S);
      if (e.run || b.go) {
        if (!wait) goes.push(e);
        continue;
      }
      if (!b.d || (b.n > 1 && PLACED.includes(b.k))) continue;
      if (b.k === 'pull') for (const p of P) put(p.y, p.c, wait ? 'soon' : 'slam', e.id);
      else for (const p of blowCells(S, e)) put(...p, wait ? 'soon' : 'slam', e.id);
    }
    // you on p, and whoever fights beside you moved out of your way, as a step does it
    const there = (p, f) => {
      const B = [];
      let a = [y0, c0];
      for (const q of p.path) {
        const u = S.pals.find(u => u.hp > 0 && !u.thing && u.y === q[0] && u.c === q[1]);
        if (u) {
          B.push([u, u.y, u.c]);
          [u.y, u.c] = a;
        }
        a = q;
      }
      m.y = p.y;
      m.c = p.c;
      const v = f(B.length);
      for (const [u, y, c] of B.reverse()) {
        u.y = y;
        u.c = c;
      }
      m.y = y0;
      m.c = c0;
      return v;
    };
    // e on p, turned to f: what his blow covers
    const from = (e, p, f) => {
      const { y, c, f: f0 } = e;
      e.y = p.y;
      e.c = p.c;
      e.f = f;
      const L = blowCells(S, e);
      e.y = y;
      e.c = c;
      e.f = f0;
      return L;
    };
    const ways = e => Object.values(walks(S, e, Math.max(0, pace(S, e) + (e.int.seek ? 1 : 0) - (e.st.chill || 0)))),
      upon = (e, w, y, c) => is({ ...e, y: w.y, c: w.c }, y, c) || w.path.some(q => is({ ...e, y: q[0], c: q[1] }, y, c));
    for (const e of goes) {
      if (e.run) {
        /* a runner strikes only if nothing lets him nearer to his boat */
        for (const p of P)
          if (gapTo(e, p.y, p.c) <= 1 && (p.y === e.y || p.c === e.c)) {
            const N = copy(S);
            N.ev = [];
            N.me.y = p.y;
            N.me.c = p.c;
            mode(N, 'act', N.foes.find(x => x.id === e.id));
            if (N.ev.some(x => x.t === 'hit' && x.id === 'me')) put(p.y, p.c, 'strike', e.id);
          }
        continue;
      }
      // as if you were nowhere: from where he could cover which square. You are in his way only on squares he could walk over himself
      const cov = {},
        own = {};
      /* whoever goes before him will have made way */
      const gone = goes.slice(0, goes.indexOf(e)).filter(x => x.mv && x.s !== 2);
      const Y = gone.map(x => x.y);
      for (const x of gone) x.y = -99;
      m.y = -99;
      for (const w of ways(e)) {
        for (const q of cellsOf({ y: w.y, c: w.c, s: e.s })) own[key(S, ...q)] = 1;
        for (const f of DIR) for (const q of from(e, w, f)) (cov[key(S, ...q)] ??= []).push(w);
      }
      m.y = y0;
      const plain = {};
      for (const p of P) {
        const k = key(S, p.y, p.c),
          hit_ = there(p, moved => {
            const t = prey(S, e);
            if (t === m) {
              if (!moved && !own[k]) return !!cov[k];
              if (!moved && (cov[k] || []).some(w => !upon(e, w, p.y, p.c))) return true;
              return ways(e).some(w => DIR.some(f => from(e, w, f).some(q => q[0] === p.y && q[1] === p.c)));
            }
            /* he is after somebody else: only if you stand in the way of that */
            let b = !moved && plain[t.id];
            if (!b) {
              m.y = -99;
              b = choose(S, e);
              m.y = p.y;
              b.L = from(e, b.p, b.f);
              if (!moved) plain[t.id] = b;
            }
            if (!upon(e, b.p, p.y, p.c) && !b.L.some(q => q[0] === p.y && q[1] === p.c)) return false;
            b = choose(S, e);
            return from(e, b.p, b.f).some(q => q[0] === p.y && q[1] === p.c);
          });
        if (hit_) put(p.y, p.c, 'strike', e.id);
      }
      gone.forEach((x, i) => (x.y = Y[i]));
    }
    return o;
  };

  // everywhere one of them could strike this turn, whoever stood there: { cells: [[y, c]], now: 1 it lands when this turn ends, 0 later, path: the way he will walk if you end the turn here, to: [y, c] where he ends, hit: 1 he finds you }.
  // Whoever stands in his way now counts as in his way. For slams it is what is red. null: he does nothing to anybody
  X.reach = (S, e) => {
    S = asMad(S);
    e = S.foes.find(x => x.id === e.id) || e;
    const b = e.int;
    if (!b || e.hp <= 0 || e.slp || e.prop || S.over || S.quiet) return null;
    const o = { cells: [], now: b.n > 1 || e.isnew || e.trip || froze(e) || calm(S) ? 0 : 1, path: [], to: [e.y, e.c], hit: 0 },
      seen = {},
      add = L => {
        for (const p of L) {
          const k = key(S, ...p);
          if (!seen[k] && on(S, ...p) && !wall(S, ...p)) {
            seen[k] = 1;
            o.cells.push(p);
          }
        }
      };
    if (b.go && !e.run) {
      const { y, c, f } = e,
        m = S.me,
        y0 = m.y;
      m.y = -99; /* as if you were nowhere: you do not hide what is behind you */
      const W = Object.values(walks(S, e, Math.max(0, pace(S, e) + (b.seek ? 1 : 0) - (e.st.chill || 0))));
      for (const w of W)
        for (const d of DIR) {
          e.y = w.y;
          e.c = w.c;
          e.f = d;
          add(blowCells(S, e));
        }
      m.y = y0;
      Object.assign(e, { y, c, f });
    } else if (b.d) add(blowCells(S, e));
    const N = copy(S);
    N.ev = [];
    end(N);
    let at_ = [e.y, e.c],
      theirs = 0;
    for (const x of N.ev) {
      if (x.t === 'turn') break;
      if (x.t === 'theirs') theirs = 1;
      if (theirs && x.t === 'move' && x.id === e.id) {
        if (!o.path.length) o.path.push(at_);
        o.path.push((at_ = [x.y, x.c]));
      }
      if (x.t === 'hit' && x.by === e.id && x.id === 'me') o.hit = 1;
    }
    o.to = at_;
    return o;
  };

  // which way a monster turns when he next acts, if you end the turn where you are, or at y, c. All of it is played on a copy.
  // { f, y, c, cells }: how he strikes and where. now: 0 if he only winds up or cannot act. then: { f, y, c, cells }: how he stands when it is your turn again, and what is red then (his back is what you walk behind). null: he will not be there
  X.turnsTo = (S, e, y, c) => {
    const id = e.id || e,
      N = copy(S);
    if (y != null && (y !== N.me.y || c !== N.me.c)) {
      N.ev = null;
      const p = steps(N)[key(N, y, c)];
      if (p) X.step(N, y, c);
      else {
        N.me.y = y;
        N.me.c = c;
      }
    }
    if (N.over || N.quiet) return null;
    N.ev = [];
    end(N);
    const u = N.foes.find(x => x.id === id && x.hp > 0),
      b = N.ev.find(x => x.t === 'blow' && x.id === id);
    if (!u) return null;
    const then = { f: u.f, y: u.y, c: u.c, cells: u.int && !u.int.go ? blowCells(N, u) : [] };
    return { ...(b ? { f: b.f || u.f, cells: b.L, now: 1 } : { f: u.f, cells: [], now: 0 }), y: u.y, c: u.c, then };
  };

  // the cheapest way behind a boss this turn that leaves breath for a hit in his back: a step or none, then a card that turns him or brings you round, or none, then the hit. All of it is played on copies.
  // { id, step: [y, c] | null, u, n, at: [y, c]: the card and where it is aimed | null, now: 1 you stand behind him already, hu: the card that hits }. null: there is none
  X.wayBehind = S => {
    if (S.over || S.quiet) return null;
    let best = null;
    const turns = c => c.push || c.pull || c.lure || c.decoy || c.face || c.blink,
      // the best hit in his back from here
      hitOf = (N, id) => {
        let b = null;
        for (let i = 0; i < N.hand.length; i++) {
          const c = C(N, N.hand[i]);
          if (!(c.v || c.by) || c.aim === 'pal') continue;
          const L = aims(N, i).filter(a => a.id === id || a.cells.some(p => at(N, ...p)?.id === id)),
            seen = new Set();
          for (const a of L) {
            const k = a.id || (a.dir ? 'd' + a.dir : a.y + '.' + a.c);
            if (seen.has(k) || seen.size > 5) continue;
            seen.add(k);
            const M = copy(N);
            M.ev = [];
            play(M, i, a);
            const d = M.ev.filter(e => e.t === 'hit' && e.id === id && e.by === 'me' && e.back).reduce((n, e) => n + e.d + 0.01, 0); /* one that his footing stops is still one from behind */
            if (d > 0 && (!b || d > b.d)) b = { d, u: N.hand[i].u };
          }
        }
        return b;
      };
    for (const e of S.foes) {
      if (e.s !== 2 || e.hp <= 0 || e.slp) continue;
      const from = [[S, null]],
        W = steps(S);
      for (const k in W) {
        const p = W[k];
        if (p.cost > 1 || gapTo(e, p.y, p.c) > 2) continue;
        const N = copy(S);
        N.ev = null;
        if (X.step(N, p.y, p.c) && !N.over && !N.quiet) from.push([N, p]);
      }
      const tell = (N, p, j, a) => {
        const u = N.foes.find(x => x.id === e.id);
        if (N.over || N.quiet || !u || u.hp <= 0 || gap(u, N.me) > 1 || side(u, N.me.y, N.me.c) >= 0) return;
        const h = hitOf(N, e.id);
        if (!h) return;
        const v = h.d - (p ? p.cost * 0.1 + 0.01 * p.n : 0) - (a ? 0.2 : 0);
        if (best && v <= best.v) return;
        best = { v, id: e.id, step: p ? [p.y, p.c] : null, u: a ? S.hand[j].u : 0, n: a ? C(S, S.hand[j]).n : '', at: a ? [a.y, a.c] : null, self: a && a.self ? 1 : 0, now: !p && !a ? 1 : 0, hu: h.u };
      };
      for (const [N, p] of from) {
        tell(N, p);
        if (best?.now) return best;
        for (let j = 0; j < N.hand.length; j++) {
          const c = C(N, N.hand[j]);
          if (!turns(c)) continue;
          const seen = new Set();
          for (const a of aims(N, j)) {
            const k = a.id || (a.dir ? 'd' + a.dir : a.y + '.' + a.c);
            if (seen.has(k) || (a.id ? a.id !== e.id : gapTo(e, a.y, a.c) > 3)) continue;
            seen.add(k);
            const M = copy(N);
            M.ev = null;
            if (play(M, j, a)) tell(M, p, j, a);
          }
        }
      }
    }
    return best;
  };

  // ---------- a map ----------
  // K: who you are (build10.js). w: the ground and who lies on it (shore10.js). Everything that is luck comes from seed
  X.begin = (K, w, seed, o = {}) => {
    const S = {
      K,
      w,
      seed: seed | 0,
      eid: 0,
      L: w.L,
      B: w.B,
      top: w.top,
      col: w.left || 0,
      aim: w.aim ? { ...w.aim } : null,
      call: null, // packs a card of this turn has just woken
      soul: null,
      turn: 0,
      turns: 0,
      over: null,
      ev: [],
      quiet: 1,
      fights: 0,
      kills: 0,
      tk: 0,
      own: 0,
      short: 0,
      left: 0,
      holds: 0,
      hurt: 0,
      fled: 0,
      seen: 0,
      n0: 0,
      nc: 0,
      cnt: {},
      used: [],
      fr: [],
      pw: {},
      spent: {},
      order: null,
      nil: 0,
      keep: 0,
      fire: {},
      traps: [],
      foefire: 0,
      din: 0,
      rise: null,
      waves: [],
      late: [],
      graves: [],
      graveOf: {},
      raised: 0,
      debt: [],
      lent: 0,
      hidden: 0,
      store: 0,
      got: [],
      cmds: [],
      struck: 0,
      foes: [],
      pals: [],
      ps: w.packs.map(() => 0),
      draw: [],
      disc: [],
      hand: [],
      gone: [],
      breath: 0,
      free: 1,
      foot: 1,
      shut: 0,
      rushed: 0,
      many: 0,
      yet: 0,
      acts: 0,
      walked: 0,
      held: 0,
      nbreath: 0,
      ndraw: 0,
      nfree: 0,
      owe: 0,
      fl: (o.fl ?? K.flasks) + 0,
      names: w.names || ['Old Tam', 'Widow Pell', 'Small Agnes', 'The Purser', 'Cook', 'Jonah Smith'],
      deep: 0
    };
    S.me = {
      id: 'me',
      side: 'us',
      k: K.cls,
      n: K.n,
      y: w.me[0],
      c: w.me[1],
      s: 1,
      hp: Math.max(1, Math.round(o.hp ?? K.s.life)),
      max: Math.round(K.s.life),
      g: 0,
      st: {},
      f: [-1, 0],
      int: null
    };
    if (K.hand && K.hand.k) {
      const d = HIRES[K.hand.k],
        n = Math.round((d.hp * K.ps.life) / 10);
      S.pals.push({
        id: 'p0',
        side: 'us',
        pal: 1,
        k: K.hand.k,
        n: d.n,
        y: S.me.y + 1,
        c: S.me.c,
        s: 1,
        hp: n,
        max: n,
        g: 0,
        st: {},
        f: [-1, 0],
        int: null,
        oaths: K.hand.oaths || []
      });
    }
    let u = 0;
    S.draw = K.deck.map(id => ({ id, u: ++u }));
    kegs(S);
    bring(S);
    follow(S);
    if (S.pals[0] && (wall(S, S.pals[0].y, S.pals[0].c) || wet(S, S.pals[0].y, S.pals[0].c))) {
      S.pals[0].y = -9;
      follow(S);
    }
    fresh(S);
    return S;
  };
  // what stands about on the ground: w.kegs [[y, c]]
  const kegs = S => {
    for (const [y, c] of S.w.kegs || []) if (!S.foes.some(e => e.hp > 0 && is(e, y, c))) S.foes.push(mk(S, 'keg', y, c));
  };
  // another room, the same person: life, flasks and who is with you stay, all else begins again. Everybody in it is awake
  X.enter = (S, w) => {
    S.w = w;
    Object.assign(S, {
      L: w.L,
      B: w.B,
      top: w.top || 0,
      col: 0,
      foes: [],
      ps: w.packs.map(() => 0),
      waves: [],
      late: [],
      graves: [],
      graveOf: {},
      debt: [],
      fire: {},
      traps: [],
      foefire: 0,
      din: 0 /* another floor, another place: nothing down there has heard you yet */,
      rise: null,
      clear: 0,
      store: 0,
      many: 0,
      cmds: [],
      struck: 0,
      quiet: 1,
      turn: 0,
      wk: undefined
    });
    kegs(S);
    [S.me.y, S.me.c] = w.me;
    S.me.g = 0;
    S.me.st = {};
    S.me.raw = null;
    S.pals = S.pals.filter(p => p.hp > 0 && !p.thing);
    for (const p of S.pals) {
      p.y = -9;
      p.g = 0;
      p.st = {};
      p.raw = null;
    }
    emit(S, { t: 'room' });
    fresh(S);
    bring(S);
    follow(S);
    S.mine = 1;
    wake(S, 0, 'near');
    pay_(S);
    S.mine = 0;
    crowd(S);
  };
  // rules a character has, sorted by what sets them off
  X.hooks = r => {
    const o = {};
    for (const k in r) if (r[k] && RULES[k] && RULES[k].on) (o[RULES[k].on.split(':')[0]] ??= []).push(k);
    return o;
  };
  // a card as this character has it: its rigs and what items have done to it
  // lines that say what a figure is come before those that add to it, whatever order they are worn in
  const SETS_ = /c\.(v|guard|aim|area|cost|fx) = /;
  X.make = (id, rigs = [], patches = []) => {
    const c = { ...CARDS[id], fx: CARDS[id].fx ? { ...CARDS[id].fx } : undefined };
    for (const p of patches.slice().sort((a, b) => (SETS_.test(b) ? 1 : 0) - (SETS_.test(a) ? 1 : 0))) p(c);
    if (c.aim === 'self' && ['front', 'horse', 'line', 'one', 'front1'].includes(c.area)) {
      c.area = 'ring';
      c.rad = 1;
    }
    for (const r of rigs) if (r && RIGS[r].ok(c)) RIGS[r].m(c);
    return c;
  };
  // its words, with the figures it has now
  const NUM = [0, 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
  // a: where it is aimed. Raise then says what that one keeps
  X.text = (S, c, a) => {
    const s = (k, n) => sc(S, k, n || 0),
      f = S.wire && (c.v || c.by) ? { ...c.fx, shock: (c.fx?.shock || 0) + S.wire } : c.fx || {};
    const v = c.by === 'guard' ? S.me.g : c.v ? s('strike', c.v) + (S.me.st.might || 0) : 0,
      D_ = c.raise && DEAD[c.raise];
    const M = {
      v,
      kg: has(S, 'keep') ? 'You keep the Guard.' : 'Half of your Guard goes.',
      g: s('guard', c.guard) + (has(S, 'loud') ? S.me.st.might || 0 : 0),
      g3: s('guard', (c.guard || 0) + (c.third?.guard || 0)),
      pg: c.palGuard && s('guard', c.palGuard),
      gp: c.guardPer && s('guard', c.guardPer.n),
      keg: c.keg && s('strike', c.keg) + (S.me.st.might || 0),
      flare: c.flare,
      mp: c.mightPer && Math.max(1, s('strike', c.mightPer)),
      fire: s('craft', 3),
      rad: c.rad,
      rng: c.rng,
      len: c.len,
      push: c.push,
      pull: c.pull,
      brk: c.brk,
      near: c.ofR > 1 ? `within ${c.ofR} of you` : 'next to you',
      cap: c.guardOf && Math.max(guardCap(S), s('guard', c.guard) + (has(S, 'loud') ? S.me.st.might || 0 : 0)),
      lure: c.lure,
      most: c.most,
      mul: c.mul,
      sum: c.pot && S.foes && !S.quiet && allPoison(S) ? ': ' + (base(S, c) + (S.me.st.might || 0)) : '',
      mulx: c.mul > 1 ? c.mul + ' times' : 'as much as',
      pay: s('life', c.pay),
      pw: s('guard', 4),
      decoy: c.decoy && Math.round((c.decoy * S.K.s.life) / R.life),
      rl: D_ && Math.round((D_.hp * S.K.ps.life) / 10),
      ra: D_ && Math.round((D_.atk * S.K.ps.strike) / 10),
      ph: c.palHeal && Math.round((c.palHeal * S.K.ps.life) / 10),
      pm: c.palMight && Math.round((c.palMight * S.K.ps.strike) / 10)
    };
    for (const k in f) M[k] = wordN(S, k, f[k]);
    let t = c.tx.replace(/\{(\w+)\}/g, (_, k) => M[k] ?? '?');
    const no = q => !q.test(c.tx); // what a line, an item or a rig has added and the card's own words do not say
    for (const k in f)
      if (f[k] && no(new RegExp(WORDS[k].n.replace(/ed$/, ''))))
        t += k === 'weak' || k === 'exposed' ? ` ${f[k] > 1 ? f[k] + ' ' : ''}${WORDS[k].n}.` : ` ${M[k]} ${WORDS[k].n}.`;
    if (c.use && f[c.per]) t = t.replace(/Then (its|the) Chill is gone/, `Then ${f[c.per]} Chill is left`);
    if (c.push && no(/[Ss]hove/)) t += ` Shoved ${c.push}.`;
    if (c.draw && no(/[Dd]raw/)) t += c.draw > 1 ? ` Draw ${c.draw} cards.` : ' Draw a card.';
    if (c.guard && no(/Guard/)) t += ` ${M.g} Guard.`;
    if (c.sayHit && c.guardHit) t += ` ${s('guard', c.guardHit)} Guard for each one it hits.`;
    const T = c.raise && a && X.takesAt(S, a.y, a.c);
    if (T) t += ` From a ${T.who}: ${T.d}`;
    if (c.steps && no(/free square/)) t += ` ${c.steps} free ${c.steps > 1 ? 'squares' : 'square'} to walk.`;
    if (c.aim === 'far' && c.rng > CARDS[c.id].rng && no(/\{rng\}/)) t += ` Reaches ${c.rng} squares.`;
    if (c.once0 && c.cost) t += ' The first in a fight costs nothing.';
    if (c.win && S.bled) t += ` Now ${Math.ceil(S.bled * c.win)}.`;
    // how many bodies it takes is counted, never written
    if (c.also && c.area === 'one' && c.aim === 'foe') t = t.replace(/\b(one|two|three|four)(?= within)/i, w => ((w[0] < 'a' ? q => q[0].toUpperCase() + q.slice(1) : q => q)(NUM[1 + c.also] || 1 + c.also + '')));
    // and what is said of one is said of several
    if (c.also && c.area === 'one')
      t = t
        .replace(/ takes (.+?) its Poison/, ' each take $1 their Poison')
        .replace(' strikes a friend within 2 squares of it', ' each strike a friend within 2 squares of them')
        .replace('for each Chill on it. Then its Chill is gone', 'for each Chill on them. Then their Chill is gone')
        .replace('double its Bleed', 'double their Bleed')
        .replace('of your dead next to it', 'of your dead next to them')
        .replace('of your dead within 2 squares of it', 'of your dead within 2 squares of them')
        .replace('Your dead go and strike it now', 'Your dead go and strike the first of them now')
        .replace('It turns its back', 'They turn their backs')
        .replace('Drags it a square', 'Drags them a square')
        .replace('leave it Exposed', 'leave them Exposed')
        .replace(/(next to|within 2 of) it strikes it/, '$1 one of them strikes him');
    if (c.stop > 1) t = t.replace(/^First( \w+)? in a line/, `First ${NUM[c.stop] || c.stop} in a line`).replace('drag it', 'drag them');
    return t;
  };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./fight_data.js'), FT };
