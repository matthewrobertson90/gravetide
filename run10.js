'use strict';
// GRAVETIDE 10: one outing. Holds the fight (S, plain data, fight.js), what lies on the shore, what has been picked up, Undo and the written-down fight.
// The screen only ever talks to this. Nothing here draws, and nothing outside fight.js changes S.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./build10.js'));
class Run {
  // M: { id, n, tier, bio, bossN (index in BOSSES) or boss (id in BOSS), packs, fork, danger: {id: 1}, rules: {id: 1} on you, up (tiers better the finds are), odd (how much likelier Named), seed, first,
  //      weak, L, B (monsters' life and blows), wave, sets (who comes), kin (what the boss is known for), dn (what the dangers are worth, not how many), pay (times the salt), xp, stock (more for GEAR.stock), chestx, chestember }
  // open (a place on an open shore), down, aim, pw (powers): see open.js, down.js, aims.js. A place has: build(R), after(R), touch(R, thing)
  constructor(h, M, snap) {
    this.h = h;
    this.map = M;
    this.dn = M.dn ?? Object.keys(M.danger || {}).length;
    this.P = M.open ? OPEN : M.down ? DOWN : null;
    this.lvl0 = h.lvl;
    this.log = [];
    if (snap) {
      const { w, S, seed, opened, picked, way } = JSON.parse(JSON.stringify(Run.widen(snap)));
      this.way = way || null;
      this.rec = Run.rec(snap.rec, 1);
      this.kit();
      this.w = w;
      this.seed = seed;
      this.opened = opened;
      this.picked = picked;
      this.S = { ...S, K: this.K, w, ev: [] };
      for (const u of [this.S.me, ...this.S.pals, ...this.S.foes]) u.int ??= null;
      if (M.early || M.sets) w.early = 1; /* not written down before 13.0 */
      Run.sores(this.S);
      if (M.open && S.quiet && !S.over) FT.refit(this.S, this.K);
    } else {
      this.seed = M.seed ?? Math.floor(GEAR.rng() * 2147483647);
      this.opened = [];
      this.picked = [];
      this.way = null;
      this.rec = Run.rec();
      this.kit();
      const R = { seed: this.seed };
      if (this.P) this.w = this.P.build(this, R);
      else {
        const aim = M.aim && AIMS.ok(M.aim);
        this.w = SHORE.lay(
          {
            tier: M.tier,
            L: M.L,
            B: M.B,
            packs: M.packs ?? 2,
            boss: M.boss,
            room: aim ? AIMS.room(M, () => FT.rnd(R)) : null,
            weak: M.weak ?? GEAR.might(h, this.K) - M.tier >= 2.5,
            danger: M.danger,
            land: M.land,
            early: M.early,
            not: Array.isArray(h.co) ? h.co.filter(n => typeof n === 'string').slice(0, 5) : [], // whom you met on the last maps
            fork: M.fork,
            rival: M.rival,
            first: M.first,
            wave: M.wave,
            sets: M.sets,
            bossx: M.bossx,
            spoil: M.spoil
          },
          R
        );
        if (!M.practice) h.co = [...this.w.packs.filter(P => P.order || P.d).map(P => P.name), ...(Array.isArray(h.co) ? h.co : [])].slice(0, 5);
        if (!M.practice) GEAR.stock(h, this.w, { up: M.up, odd: M.odd, danger: this.dn, from: M.kin, ...M.stock });
        if (aim) AIMS.stow(this.w);
        if (typeof PEOPLE !== 'undefined' && !M.practice) PEOPLE.lay(this);
      }
      this.S = FT.begin(this.K, this.w, R.seed, { hp: M.hp, fl: M.fl });
    }
    this.past = [];
    this.recs = []; // the record as it was, one for each step of Undo
    this.n = 0;
    this._a = null;
  }
  // who he is out here: himself, what the chart does to him, and the powers he has taken on the way down
  kit() {
    this.K = GEAR.kit(this.h, { r: { ...this.map.rules, ...Object.fromEntries((this.way?.pw || []).map(k => [k, 1])) } });
    if (this.S) this.S.K = this.K;
    return this.K;
  }
  // something has to be answered before anything goes on: a door, a rope (down.js)
  get ask() {
    return this.way?.ask || null;
  }
  get over() {
    return this.S.over;
  }
  get quiet() {
    return !!this.S.quiet;
  }
  // every act goes through here: remembers for Undo, forgets once a card has been seen, somebody woke or the turn is over
  act(f, keep = 1) {
    const S = this.S;
    if (S.over || this.ask) return false;
    const was = FT.copy(S),
      n = S.ev.length,
      seen = S.seen,
      q = S.quiet,
      rec = JSON.stringify(this.rec);
    const ok = f(S);
    if (ok === false) {
      return false;
    }
    this.n++;
    this._a = null;
    const L = S.ev.slice(n);
    Run.see(this.rec, was, S, L);
    if (keep && !q && !S.quiet && S.seen === seen && !S.over && !L.some(e => e.t === 'wake' || e.t === 'turn')) this.recs.push(rec), this.past.push(was);
    else this.past = this.recs = [];
    const o = this.opened.length;
    this.touch();
    if (this.opened.length > o) this.past = this.recs = []; /* a chest stays open: Undo would take back what was in it */
    this.P?.after(this);
    return true;
  }
  play(i, a) {
    return this.act(S => FT.play(S, i, a));
  }
  step(y, c) {
    return this.act(S => FT.step(S, y, c));
  }
  borrow() {
    return this.act(S => FT.borrow(S));
  }
  hide(i) {
    return this.act(S => FT.hide(S, i));
  }
  drink() {
    return this.act(S => FT.drink(S));
  }
  end() {
    return this.act(S => {
      if (S.quiet) return false;
      FT.end(S);
    }, 0);
  }
  order(p, o) {
    return this.act(S => {
      if (S.order || S.quiet) return false;
      S.order = { pal: p, ...o };
      S.ev.push({ t: 'order', id: p });
    });
  }
  keep(u) {
    this.S.keep = this.S.keep === u ? 0 : u;
    this._a = null;
  }
  get canUndo() {
    return this.past.length > 0 && !this.S.over;
  }
  undo() {
    if (!this.canUndo || this.ask) return false;
    const ev = this.S.ev;
    this.S = this.past.pop();
    this.rec = JSON.parse(this.recs.pop());
    this.S.ev = ev;
    ev.push({ t: 'undo' });
    this._a = null;
    this.n++;
    return true;
  }
  // what ending the turn now would do. Worked out once for each state
  ahead() {
    return (this._a ??= this.S.quiet || this.S.over ? null : FT.ahead(this.S));
  }
  look(i, a) {
    return FT.look(this.S, i, a);
  }
  // things that lie about: a chest is opened by standing on it once whoever guards it is gone
  touch() {
    const S = this.S;
    if (this.P) return;
    /* one company to try a build on: when they are down it is over (practice in engine.js) */
    if (this.map.practice && S.quiet && !S.over && S.kills && !S.foes.some(e => e.hp > 0 && !e.prop)) {
      S.over = 'won';
      S.ev.push({ t: 'over', how: 'won' });
    }
    for (const t of this.w.things)
      if (
        t.k === 'chest' &&
        !this.opened.includes(t.k + t.y + '_' + t.c) &&
        S.me.y === t.y &&
        S.me.c === t.c &&
        (t.pk == null || !(S.foes.some(e => e.pk === t.pk && e.hp > 0) || S.waves.some(w => w.ks.some(k => k.u?.pk === t.pk)))) /* some of them may wait for room */
      ) {
        this.opened.push(t.k + t.y + '_' + t.c);
        const n = Math.round(GEAR.salt(this.map.tier) * 0.5 * (1 + (this.map.chestx || 0)));
        S.got.push({ k: 'salt', n });
        S.ev.push({ t: 'loot', what: { k: 'salt', n }, y: t.y, c: t.c, chest: 1 });
        if (this.map.chestember) {
          const g = { k: 'ember', c: GEAR.rng() < 0.5 ? 'graft' : 'flux', n: 1 };
          S.got.push(g);
          S.ev.push({ t: 'loot', what: g, y: t.y, c: t.c });
        }
      }
  }
  // for the save: plain data. The character is not written, only what he took with him is worked out again
  snap() {
    if (this.S.over) return null;
    const { K, w, ev, ...S } = this.S;
    return JSON.parse(JSON.stringify({ v: 10, map: this.map, w: this.w, S, seed: this.seed, opened: this.opened, picked: this.picked, way: this.way, rec: this.rec }));
  }
  // what he comes home with. Falling keeps what was picked up
  spoils() {
    const S = this.S,
      won = S.over === 'won',
      o = {
        won,
        items: [],
        embers: {},
        salt: Math.round(GEAR.salt(this.map.tier, this.dn, this.h.lvl) * (this.map.pay ?? 1) * (won ? 1 : 0.4)),
        other: [],
        kills: S.kills,
        turns: S.turns + S.turn,
        hurt: S.hurt
      };
    for (const g of S.got) {
      if (g.k === 'item') o.items.push(g.it);
      else if (g.k === 'ember') o.embers[g.c] = (o.embers[g.c] || 0) + g.n;
      else if (g.k === 'salt') o.salt += g.n;
      else o.other.push(g);
    }
    /* sure to be won: if you walked past the one who wore it, it is there when the boss is down */
    if (won && this.map.stock?.sure && !o.items.length) {
      const m = this.w.packs.flatMap(p => p.mem).find(m => m.wears);
      if (m) o.items.push(m.wears);
    }
    const all = this.w.packs.reduce((a, p) => a + p.mem.length, 0);
    o.xp = Math.round(GEAR.xpOf(this.map.tier, this.dn) * (this.map.xp ?? 1) * (won ? 1 : 0.4 * Math.min(1, S.kills / Math.max(1, all))));
    if (S.aim && typeof AIMS !== 'undefined') AIMS.pay(this, o);
    return o;
  }
}
// ---------- 13.0: what mattered on this outing, in a few numbers. Only for what Dot says after a fall (hints.js). Written from the events after every act, taken back by Undo, kept in a fight that waits; nothing in the rules reads it ----------
// t turns ended in a fight. br breath left over. moved turns in which you moved. lost life lost, and of it: strike, slam, pinch (between two of them), din (the Listener). hurt turns that cost a tenth of your life; of those gh with a Guard card still in the hand, ws with a square in reach that would have cost half or less
// c how often each card, g Guard cards played, hits yours, back from behind, sh how often you moved one of them. sore[k]: life, turns with it, turns in which you did nothing about it. who[kind]: life, turns. sl slams that hit, pn blows between two, found by the Listener, firm blows that footing held back, trip leaders who went down, crowd the most blows in one turn, long the longest fight
// hand: { k, t } your hired hand fell, in that turn of a fight. last: your life at the start of the last turn, as a share. maw: the turn (as t counts) in which he rang the last bell himself. bit: he stood in the Listener's mouth as his last turn ended: 2 he had opened it in that turn, 1 it was open before. part: 1 it was begun by an older version, so nothing can be said to have never happened
Run.rec = (q, old) => {
  const O = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null),
    z = { t: 0, br: 0, moved: 0, lost: 0, strike: 0, slam: 0, pinch: 0, din: 0, hurt: 0, gh: 0, ws: 0, g: 0, hits: 0, back: 0, sh: 0, sl: 0, pn: 0, found: 0, firm: 0, trip: 0, crowd: 0, long: 0, last: 1, part: 0, maw: 0, bit: 0 },
    o = { ...z, c: {}, who: {}, sore: { burn: [0, 0, 0], poison: [0, 0, 0], bleed: [0, 0, 0] }, hand: null };
  if (!O(q)) return old ? { ...o, part: 1 } : o;
  for (const k in z) if (Number.isFinite(q[k])) o[k] = q[k];
  for (const k in O(q.c) || {}) if (Object.hasOwn(CARDS, k) && Number.isFinite(q.c[k])) o.c[k] = q.c[k];
  for (const k in O(q.who) || {}) if ((Object.hasOwn(FOES, k) || Object.hasOwn(BOSS, k)) && Array.isArray(q.who[k])) o.who[k] = [0, 1].map(i => +q.who[k][i] || 0);
  for (const k in o.sore) if (Array.isArray(O(q.sore)?.[k])) o.sore[k] = [0, 1, 2].map(i => +q.sore[k][i] || 0);
  if (O(q.hand) && Object.hasOwn(HIRES, q.hand.k)) o.hand = { k: q.hand.k, t: +q.hand.t || 0 };
  return o;
};
// how a fall stood, for the page after it: who was left and how near it was. boss, pc: his life in percent. n, one: how many others, pc theirs. late: who was still on his way. aim, of, k: what a map without a boss had come to.
// more: companies not met yet, end: the boss who still waited behind them. Only what was so: nothing here is made to look closer than it was
Run.left = R => {
  const S = R.S,
    L = FT.awake(S),
    b = L.find(e => e.boss),
    ahead = R.w?.open || R.way ? [] : (R.w?.packs || []).filter((p, i) => !p.opt && p.mem.length && S.ps[i] !== 2),
    him = ahead.find(p => p.boss)?.mem.find(m => BOSS[m.k]),
    pc = q => Math.max(1, Math.round((q.reduce((a, e) => a + e.hp, 0) / Math.max(1, q.reduce((a, e) => a + e.max, 0))) * 100)),
    o = { more: ahead.filter(p => !p.boss).length, end: him ? BOSS[him.k].n : (S.aim && ahead.some(p => p.boss) && { strip: 'the wreck', run: 'the runner', hold: 'the winch' }[S.aim.k]) || '', late: S.waves.reduce((a, w) => a + w.ks.length, 0) };
  if (S.aim?.need && S.ps[0] === 2) return { ...o, k: S.aim.k, aim: S.aim.n || 0, of: S.aim.need };
  return b ? { ...o, boss: BOSS[b.k].n, pc: pc([b]) } : { ...o, n: L.length, pc: L.length ? pc(L) : 0, one: L.length === 1 ? FOES[L[0].k].n : '' };
};
// S0: how it stood before the act, S after it, L what happened
Run.see = (R, S0, S, L) => {
  const foe = id => S.foes.find(e => e.id === id) || S0.foes.find(e => e.id === id),
    end = !S0.quiet && L.some(e => e.t === 'theirs'),
    max = S0.me.max,
    had = {};
  let lost = 0,
    blows = 0;
  for (const e of L) {
    if (e.t === 'card' && !S0.quiet) {
      R.c[e.id] = (R.c[e.id] || 0) + 1;
      if (S.K.cards[e.id]?.ty === 'guard') R.g++;
    } else if (e.t === 'hit' && e.id === 'me') {
      const d = Math.max(0, e.d - (e.g || 0)),
        f = foe(e.by),
        q = S0.foes.find(x => x.id === e.by);
      lost += d;
      if (e.by === 'din') (R.din += d), R.found++;
      if (!f) continue;
      blows++;
      if (!d) continue;
      if (q?.int?.go && !e.burst) R.strike += d;
      else (R.slam += d), R.sl++;
      if (!e.burst && FT.pinch(S, f, S.me)) (R.pinch += d), R.pn++;
      if (f.prop) continue;
      const w = (R.who[f.k] ??= [0, 0]);
      w[0] += d;
      if (!had[f.k]) (had[f.k] = 1), w[1]++;
    } else if (e.t === 'tick' && e.id === 'me') {
      lost += e.d;
      if (R.sore[e.k]) R.sore[e.k][0] += e.d;
    } else if (e.t === 'due') lost += e.d;
    else if (e.t === 'hit' && e.by === 'me' && foe(e.id) && !foe(e.id).prop) {
      R.hits++;
      if (e.back) R.back++;
    } else if (e.t === 'move' && ['push', 'drag', 'lured'].includes(e.how) && foe(e.id) && !foe(e.id).prop) R.sh++;
    else if (e.t === 'turnto' && e.how === 'turned') R.sh++;
    else if (e.t === 'firm') R.firm++;
    else if (e.t === 'trip') R.trip++;
    else if (e.t === 'die' && !R.hand) {
      const p = S0.pals.find(p => p.id === e.id);
      if (p && !p.thing && !p.dead && HIRES[p.k]) R.hand = { k: p.k, t: S0.turn };
    }
  }
  R.lost += lost;
  if (!end) {
    if (!S0.rise && L.some(e => e.t === 'rising')) R.maw = R.t + 1;
    return;
  }
  R.bit = S0.rise && FT.riseCells(S0).some(p => p[0] === S0.me.y && p[1] === S0.me.c) ? (R.maw === R.t + 1 ? 2 : 1) : 0;
  const m = S0.me,
    st = m.st;
  R.t++;
  R.br += S0.breath;
  if (S0.moved) R.moved++;
  R.crowd = Math.max(R.crowd, blows);
  R.long = Math.max(R.long, S0.turn);
  R.last = m.hp / max;
  /* did he do this turn what takes it off him */ for (const [k, did] of [['burn', S0.paces > 0], ['poison', S0.breath > 0], ['bleed', !S0.moved]])
    if (st[k] > 0) {
      R.sore[k][1]++;
      if (!did) R.sore[k][2]++;
    }
  if (lost < max * 0.1) return;
  R.hurt++;
  if (S0.hand.some(k => FT.card(S0, k)?.ty === 'guard')) R.gh++;
  /* the nearest few squares are enough: it is asked on a phone, in the middle of a fight */ for (const p of Object.values(FT.steps(S0))
    .sort((a, b) => a.cost - b.cost || a.path.length - b.path.length)
    .slice(0, 10)) {
    const x = FT.stand(S0, p.y, p.c);
    if (x && !x.dead && x.me * 2 <= lost) {
      R.ws++;
      break;
    }
  }
};
// A fight written down before 13.0: nothing has been heard yet, whoever leads gets his footing, and what burns on you or will is a share of your life like any other. Changes S; one from 13.0 stays as it is
Run.sores = S => {
  if (S.din != null) return S;
  S.din = 0;
  S.rise = null;
  const top = Math.max(1, Math.ceil(S.me.max * T10.soreMax)),
    K = ['burn', 'poison', 'bleed'];
  for (const u of [S.me, ...S.pals]) for (const k of K) if (u.st[k]) u.st[k] = Math.min(u.st[k], Math.max(1, Math.ceil(u.max * T10.soreMax)));
  for (const e of [...S.foes, ...S.waves.flatMap(w => w.ks.map(k => k.u).filter(Boolean))]) {
    if (e.foot == null && FT.footOf(S, e)) e.foot = FT.footOf(S, e);
    for (const k of K) if (e.int?.fx?.[k]) e.int.fx[k] = Math.min(e.int.fx[k], top);
  }
  return S;
};
// A fight or a map written down before 12.0, when the board was 7 by 8, made to fit the board of 9 by 10. Gives a new one and leaves the old as it was; what fits already is given back as it is.
// A chart gets a column on either side, so everything moves one to the right; the way down two rows on top as well. An open shore stays as it is and only the window grows. Whoever is awake stays where he was to everybody else.
Run.widen = snap => {
  const W = snap?.w;
  if (!W || !snap.S || !(W.rows < T10.rows || (W.cols || W.w) < T10.cols)) return snap;
  const q = JSON.parse(JSON.stringify(snap)),
    { w, S } = q,
    A = L => (Array.isArray(L) ? L : []),
    w0 = w.w,
    r0 = w.rows,
    c0 = w.cols || w0,
    dc = w.open ? 0 : 1,
    dy = w.fixed ? T10.rows - r0 : 0; // how far everything moves
  // ---------- what holds a place: { y, c }, [y, c], y * w.w + c, 'chest' + y + '_' + c
  const at = o => {
      if (o && Number.isFinite(o.y) && Number.isFinite(o.c)) {
        if (o.y >= 0) o.y += dy; /* -9: nowhere yet */
        o.c += dc;
      }
      return o;
    },
    sq = p => [p[0] + dy, p[1] + dc],
    key = k => (Math.floor(k / w0) + dy) * w.w + (k % w0) + dc,
    keys = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [key(+k), v])),
    who = u => {
      at(u);
      if (u?.int?.at) u.int.at = sq(u.int.at);
      return u;
    },
    aim = a => {
      at(a);
      A(a?.at).forEach(at);
    };
  if (dc) {
    const side = (r, c) => (r[c] === 2 ? 2 : 0);
    w.w = w0 + 2;
    w.g = w.g.map(r => [side(r, 0), ...r, side(r, w0 - 1)]);
    for (let i = 0; i < dy; i++) w.g.unshift(Array(w.w).fill(0));
    while (w.g.length < T10.rows) w.g.push(Array(w.w).fill(0));
    w.h = w.g.length;
    if (w.me) w.me = sq(w.me);
    if (w.gate >= 0) w.gate += dy;
    aim(w.aim);
    A(w.things).forEach(at);
    for (const p of A(w.packs)) {
      at(p);
      p.y0 += dy;
      p.y1 += dy;
      A(p.mem).forEach(at);
    }
    for (const u of [S.me, ...A(S.pals), ...A(S.foes)]) who(u);
    aim(S.aim);
    at(S.soul);
    at(S.order);
    S.fire = keys(S.fire);
    S.graveOf = keys(S.graveOf);
    S.graves = A(S.graves).map(key);
    for (const l of A(S.late)) {
      at(l.a);
      if (l.a?.cells) l.a.cells = l.a.cells.map(sq);
    }
    for (const v of A(S.waves)) {
      for (const k of A(v.ks)) who(k?.u);
      for (const x of A(v.L)) {
        x.p = sq(x.p);
        who(x.o?.u);
      }
    }
    q.opened = A(q.opened).map(k => String(k).replace(/(\d+)_(\d+)$/, (_, y, c) => `${+y + dy}_${+c + dc}`));
    /* new ground that nobody can walk to is water */
    const seen = new Set(),
      L = [[S.me.y, S.me.c]];
    while (L.length) {
      const [y, c] = L.pop(),
        v = w.g[y]?.[c];
      if (v == null || v === 1 || v === 2 || seen.has(y * w.w + c)) continue;
      seen.add(y * w.w + c);
      for (const [a, b] of FT.DIR) L.push([y + a, c + b]);
    }
    w.g.forEach((r, y) => [0, w.w - 1].forEach(c => !r[c] && !seen.has(y * w.w + c) && (r[c] = 2)));
  }
  // ---------- the window: the old one lies inside the new one, with as few more sleepers in it as can be
  w.rows = T10.rows;
  if (w.open) w.cols = T10.cols;
  const cols = w.cols || w.w,
    lim = (v, a, b) => Math.max(a, Math.min(b, v)),
    t0 = S.top + dy,
    l0 = (S.col || 0) + dc,
    asleep = (t, l) => S.foes.filter(e => e.hp > 0 && e.slp && e.y >= t && e.y < t + w.rows && e.c >= l && e.c < l + cols).length + A(w.packs).filter((p, i) => !S.ps[i] && A(p.mem).some(m => m.y >= t && m.y < t + w.rows && m.c >= l && m.c < l + cols)).length;
  let b = null;
  for (let t = lim(t0, 0, w.h - w.rows); t >= lim(t0 + r0 - w.rows, 0, w.h - w.rows); t--)
    for (let l = lim(l0, 0, w.w - cols); l >= lim(l0 + c0 - cols, 0, w.w - cols); l--) {
      const v = S.quiet ? 0 : asleep(t, l) * 9 + Math.abs(l0 - 1 - l);
      if (!b || v < b.v) b = { v, t, l };
    }
  S.top = b.t;
  S.col = b.l;
  // blows that are counted from the edge of the window fall where they were shown
  for (const e of S.foes) {
    const i = e.int;
    if (!i) continue;
    if (i.k === 'comb') i.lane = e.lane = (((i.lane ?? 0) % c0) + l0 - S.col) % cols;
    if ((i.k === 'rows' && (t0 - S.top) % 2) || (i.k === 'cols' && (l0 - S.col) % 2)) i.odd = i.odd ? 0 : 1;
  }
  // ---------- what 12.0 knows besides
  S.cmds ??= [];
  S.struck ??= 0;
  S.mores ??= 0;
  w.mend ??= w.open ? OPEN.K.mend : w.fixed ? 0 : T10.mend;
  w.hatch ??= [];
  w.kegs ??= [];
  const Z = { ...S, w, ev: [] },
    P = w.open && OPEN.PLACES[w.o?.p];
  if (P) {
    /* none in the middle of a fight: a keg may stand in the way of what is shown */
    const full = new Set([S.me, ...S.pals, ...S.foes.filter(e => e.hp > 0), ...w.packs.flatMap(p => A(p.mem))].map(u => u.y + ',' + u.c));
    w.hatch = P.hatch.map(p => p.slice());
    w.kegs = P.kegs.filter(([y, c]) => !w.g[y][c] && !full.has(y + ',' + c) && (S.quiet || !FT.on(Z, y, c))).map(p => p.slice());
    for (const p of w.kegs) Z.foes.push(FT.foe(Z, 'keg', ...p));
  }
  // ---------- companies who lie in the part that has come into sight
  /* 11.3 could begin a trip with your hired hand in the water: he comes to you, in a fight to the nearest dry square */
  for (const p of S.pals)
    if (p.hp > 0 && p.y >= 0 && FT.wet(Z, p.y, p.c)) {
      const d = q => Math.abs(q[0] - p.y) + Math.abs(q[1] - p.c),
        q = !S.quiet && FT.box(Z, p.y, p.c, 9).filter(q => !FT.wall(Z, ...q) && !FT.wet(Z, ...q) && !FT.at(Z, ...q)).sort((a, b) => d(a) - d(b))[0];
      if (q) [p.y, p.c] = q;
      else p.y = -9;
    }
  S.quiet ? FT.scroll(Z) : FT.bring(Z);
  const { w: _, ev, ...o } = Z;
  q.S = o;
  return q;
};
if (typeof module !== 'undefined') module.exports = { ...require('./build10.js'), Run };
