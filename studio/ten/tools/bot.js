// The bots for 10.0. They look at a copy of the fight and play. Balance only: a bot cannot tell you whether it is fun.
// think: tries many whole turns on a copy and plays the best, one turn ahead. bash: attacks only. wall: Guard only, then what is left. dodge: steps off the red and attacks.
Object.assign(globalThis, require('../../../shore10.js'));
const DINW = +(process.env.DINW ?? 6), RISW = +(process.env.RISW ?? 1);
let q = 7;
const r = () => (q = (q * 16807) % 2147483647) / 2147483647,
  any = a => a[Math.floor(r() * a.length)],
  seed = n => {
    q = n * 97 + 3;
  };
const X = FT,
  mean = S => S.L;
// what a fight is worth to somebody who looks one turn ahead. Life counts for more the less of it there is
const worth = S => {
  if (S.over === 'lost') return -1e5;
  const L = S.L,
    B = S.B,
    m = S.me,
    lf = m.hp / B;
  let v =
    lf * 1.5 +
    Math.min(20, lf) * 0.8 +
    (m.g / B) * (S.K.r.keep && !S.moved ? 0.75 : 0.3) +
    ((m.st.might || 0) / L) * 2.5 -
    (((m.st.poison || 0) * 1.6 + (m.st.burn || 0) * 1.8 + (m.st.bleed || 0) * 0.6) / B) * 1.5 -
    (m.st.exposed || 0) * 2 -
    (m.st.weak || 0) * 2 +
    S.fl * 9 +
    (S.over === 'won' ? 90 : S.quiet ? 40 : 0) +
    (S.pw.dig || 0) * 6;
  v += (S.store || 0) * 1.5;
  /* the Din: how much harder they hit for it, the more of them there are; and once the Listener is on its way, whoever stands there */ if (X.loud(S)) {
    if (S.rise) {
      const K = new Set(X.riseCells(S).map(p => X.key(S, ...p)));
      let n = 0;
      for (const e of S.foes) if (e.hp > 0 && !e.slp && !e.prop && K.has(X.key(S, e.y, e.c))) n += e.boss || e.cap ? 2 : 1;
      v += RISW * (n * 3 - 4);
    } else v -= DINW * ((S.din || 0) / X.dinFull(S)) ** 2;
  }
  for (const p of S.pals) if (p.hp > 0 && !p.thing) v += (p.hp / B) * 0.25 + 3;
  for (const e of S.foes) {
    if (e.hp <= 0 || e.slp || e.prop) continue;
    const h = e.hp / L;
    v -= h * (e.boss ? 0.8 : 1) + (e.boss ? 0 : 5) + (e.cap ? 4 : 0) + (e.g / L) * 0.4 + (e.st.might || 0) / B;
    const s = e.st;
    v +=
      Math.min(h, ((s.burn || 0) * (S.K.r.fuse ? 2 : 1.8) + (s.poison || 0) * 2.2 + (s.bleed || 0) * (S.K.r.blood ? 1.2 : 0.7)) / L) +
      (s.exposed || 0) +
      (s.weak || 0) +
      (s.chill || 0) * 1.5 +
      (s.shock || 0);
    if (e.held && e.foot > 0) v += (Math.min(e.held, e.hp) / L) * 0.5;
    if (e.ways) v += e.ways.length * (e.boss ? 3 : 2) + (e.trip ? 6 : 0);
  }
  /* who waits for room counts as much as if he stood there */ for (const w of S.waves) for (const k of w.ks) v -= 5 + (k.u ? k.u.hp / L : FOES[k.k || k].hp * (k.x || w.x || 1));
  if (S.soul) v += PEOPLE.worth(S);
  if (S.aim && FT.MODE[S.aim.k]) v += AIMS.worth(S);
  /* open marks: what they will cost, less if there is somebody to kill in time. A card up the sleeve is worth keeping for a back */ if (S.debt?.length) {
    const small = S.foes.filter(e => e.hp > 0 && !e.slp && !e.boss).length;
    S.debt.forEach((n, i) => (v -= ((S.K.s.life * T10.debt) / B) * 1.8 * (i < small ? 0.35 : 1)));
  }
  if (S.hand.some(k => k.hid)) v += 3;
  for (const p of S.pals) if (p.hp > 0 && p.trait) v += 1;
  return v;
};
const acts = (S, o) => {
  const L = [];
  for (let i = 0; i < S.hand.length; i++) {
    const c = X.card(S, S.hand[i]);
    if (o.only && !o.only.includes(c.ty)) continue;
    const seen = new Set();
    for (const a of X.aims(S, i)) {
      const id = a.dir ? 'd' + a.dir : a.id || a.y * 99 + a.c;
      if (seen.has(id)) continue;
      seen.add(id);
      if (c.keg && !S.foes.some(e => e.hp > 0 && !e.slp && !e.prop && X.gap(e, { y: a.y, c: a.c, s: 1 }) <= 2)) continue; /* a keg where nobody is or will be */
      if (
        c.aim === 'far' &&
        !c.empty &&
        !a.cells.some(p => {
          const u = X.at(S, ...p);
          return u && u.side === 'foe';
        })
      )
        continue;
      L.push([1, i, a]);
    }
  }
  if (!o.nostep) for (const p of Object.values(X.steps(S))) if (p.cost < 2) L.push([0, p.y, p.c]);
  if (!o.nosig && !S.quiet) {
    const g = X.sig(S);
    if (g?.can && g.k === 'borrow') L.push([3]);
    if (g?.can && g.k === 'hide')
      S.hand.forEach((k, i) => {
        if (X.card(S, k).cost > 0 && X.card(S, k).ty !== 'guard') L.push([4, i]);
      });
  }
  return L;
};
const doit = (S, a) => (a[0] === 1 ? X.play(S, a[1], a[2]) : a[0] === 2 ? X.drink(S) : a[0] === 3 ? X.borrow(S) : a[0] === 4 ? X.hide(S, a[1]) : X.step(S, a[1], a[2]));
// the maw is open under him: before he ends the turn he looks for the way out, as anybody would. Four times in five, so that staying gets its try as well
const clear = (N, seq) => {
  if (!N.rise || N.over || N.quiet || r() < 0.2) return;
  const K = new Set(X.riseCells(N).map(p => X.key(N, ...p)));
  if (!K.has(X.key(N, N.me.y, N.me.c))) return;
  const L = Object.values(X.steps(N)).filter(p => !K.has(X.key(N, p.y, p.c)));
  if (!L.length) return;
  const m = Math.min(...L.map(p => p.cost)),
    p = any(L.filter(p => p.cost <= m + (r() < 0.3 ? 1 : 0))),
    a = [0, p.y, p.c];
  if (doit(N, a)) seq.push(a);
};
const think = (S, o = {}) => {
  const tries = o.tries || 24;
  let best = null,
    bv = -1e9;
  for (let t = 0; t < tries; t++) {
    const N = X.copy(S),
      seq = [];
    for (let g = 0; g < 9 && !N.over && !N.quiet; g++) {
      const L = acts(N, o);
      if (!L.length || r() < 0.1) break;
      let a = any(L);
      if (!a[0] && r() < 0.5) a = any(L);
      if (!doit(N, a)) break;
      seq.push(a);
    }
    if (X.riseCells && !o.nostep) clear(N, seq);
    if (!N.over && !N.quiet) X.end(N);
    const v = worth(N) - seq.length * 0.03;
    if (v > bv) {
      bv = v;
      best = seq;
    }
  }
  for (const a of best) {
    if (S.over || S.quiet) return;
    doit(S, a);
  }
  if (!S.over && !S.quiet) X.end(S);
};
const best1 = (S, o) => {
  let b = null,
    bv = 0.01;
  for (const a of acts(S, o)) {
    const N = X.copy(S);
    doit(N, a);
    const v =
      X.diff(S, N).reduce((s, x) => s + (x.side === 'foe' ? x.d / S.L + (x.dead ? 6 : 0) + Object.values(x.st).reduce((p, w) => p + Math.max(0, w), 0) / S.L : 0), 0) +
      ((N.me.g - S.me.g) / S.B) * (o.g || 0);
    if (v > bv) {
      bv = v;
      b = a;
    }
  }
  return b;
};
const endT = S => {
    if (!S.over && !S.quiet) X.end(S);
  },
  hits = { nostep: 1, only: ['hit', 'set'] };
const nearer = S => {
  const F = X.awake(S);
  if (F.some(e => X.gap(e, S.me) <= 1)) return;
  const d = p => Math.min(...F.map(e => Math.max(Math.abs(e.y - p.y), Math.abs(e.c - p.c)))),
    L = Object.values(X.steps(S))
      .filter(p => p.cost < 2)
      .sort((a, b) => d(a) - d(b) || a.cost - b.cost)[0];
  if (L) X.step(S, L.y, L.c);
};
const spam = (S, o) => {
  let a,
    g = 0;
  while (!S.over && !S.quiet && g++ < 14 && (a = best1(S, o))) doit(S, a);
};
const BOT = {
  think,
  bash: S => {
    spam(S, hits);
    if (!S.over && !S.quiet) {
      nearer(S);
      spam(S, hits);
    }
    endT(S);
  },
  // point and click: whatever hits hardest now, and up to them if nobody is in reach. No thought of Guard, sores, footing or the Din. One look before the turn ends: if it would kill him he does it again with Guard first, and steps off the red if he can
  careless: S => {
    const hit = N => {
      spam(N, hits);
      if (!N.over && !N.quiet) {
        nearer(N);
        spam(N, hits);
        spam(N, { nostep: 1, g: 0.5 }); /* what breath is left goes on whatever is left */
      }
    };
    const N = X.copy(S);
    hit(N);
    if (N.over !== 'lost' && (N.over || N.quiet || !X.ahead(N).dead)) hit(S);
    else {
      const D = X.danger(S),
        red = (y, c) => D[X.key(S, y, c)]?.d || 0,
        L = Object.values(X.steps(S))
          .filter(p => p.cost < 2 && red(p.y, p.c) < red(S.me.y, S.me.c))
          .sort((a, b) => red(a.y, a.c) - red(b.y, b.c) || a.cost - b.cost)[0];
      if (L) X.step(S, L.y, L.c);
      spam(S, { nostep: 1, only: ['guard'], g: 1 });
      spam(S, hits);
    }
    endT(S);
  },
  wall: S => {
    spam(S, { nostep: 1, only: ['guard'], g: 1 });
    spam(S, { nostep: 1, only: ['set'] });
    endT(S);
  },
  guardfirst: S => {
    spam(S, { nostep: 1, only: ['guard'], g: 1 });
    spam(S, { nostep: 1 });
    endT(S);
  },
  dodge: S => {
    const D = X.danger(S),
      red = (y, c) => D[X.key(S, y, c)]?.d || 0;
    if (red(S.me.y, S.me.c)) {
      const L = Object.values(X.steps(S))
        .filter(p => red(p.y, p.c) === 0)
        .sort((x, y) => x.cost - y.cost)[0];
      if (L) X.step(S, L.y, L.c);
    }
    spam(S, hits);
    if (!S.over && !S.quiet && S.free) nearer(S);
    endT(S);
  }
};
// on along the shore while nobody is awake: up, towards the next who sleep. Drinks when hurt before it goes
const walkOn = S => {
  if (S.me.hp < S.me.max * 0.55 && S.fl > 0) X.drink(S);
  const L = Object.values(X.steps(S)).filter(p => !Object.keys(X.wakesAt(S, p.y, p.c)).length),
    up = Object.values(X.steps(S)).sort((a, b) => a.y - b.y || Math.abs(a.c - 4) - Math.abs(b.c - 4));
  const safe = L.sort((a, b) => a.y - b.y || Math.abs(a.c - 4) - Math.abs(b.c - 4))[0];
  if (safe && safe.y < S.me.y) return X.step(S, safe.y, safe.c);
  const F = X.asleep(S);
  /* open with a card if one reaches */ for (let i = 0; i < S.hand.length; i++) {
    const c = X.card(S, S.hand[i]);
    if ((c.v || c.by) && c.aim !== 'near') {
      const a = X.aims(S, i).find(a =>
        a.cells.some(p => {
          const u = X.at(S, ...p);
          return u && u.slp;
        })
      );
      if (a) return X.play(S, i, a);
    }
  }
  if (up[0] && up[0].y < S.me.y) return X.step(S, up[0].y, up[0].c);
  /* the way is full of sleepers and nothing reaches them: wake them */ const w = up.find(p => Object.keys(X.wakesAt(S, p.y, p.c)).length);
  if (w) return X.step(S, w.y, w.c);
  return false;
};
const run = (K, w, sd, o = {}) => {
  seed(sd);
  const S = X.begin(K, w, sd, o);
  S.ev = [];
  let g = 0,
    inp = 0,
    low = 1,
    n0;
  const plays = {};
  while (!S.over && g++ < 400) {
    if (S.quiet) {
      if (!walkOn(S)) {
        S.stuck = 1;
        break;
      }
      inp++;
    } else {
      if (S.me.hp < S.me.max * 0.3 && S.fl > 0) {
        X.drink(S);
        inp++;
      }
      S.ev = [];
      n0 = S.walked;
      (o.see || (() => {}))(S);
      BOT[o.who || 'think'](S, o);
      const U = S.ev.filter(e => e.t === 'card').map(e => e.id);
      inp += 1 + U.length;
      for (const c of U) plays[c] = (plays[c] || 0) + 1;
      if (S.turn > 60) break;
    }
    low = Math.min(low, S.me.hp / S.me.max);
  }
  return { won: S.over === 'won', S, turns: S.turns + S.turn, inp, kills: S.kills, low, hurt: S.hurt, plays, stuck: S.stuck };
};
module.exports = { clear, BOT, run, think, worth, acts, doit, seed, r, any, walkOn, X };
