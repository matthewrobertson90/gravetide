'use strict';
// GRAVETIDE - the small engine: luck, the generation of saves, a new character, the sea chart, what a level opens, and what a finished map leaves behind.
// A fight is fight.js and run10.js. Who you are is build10.js. Charts, letters, the market and Soundings are endgame.js. No DOM in here.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'), require('./run10.js'));

// ---------- luck ----------
let R = Math.random;
const setRng = f => {
    R = f;
  },
  rng = () => R();
const ri = (a, b) => a + Math.floor(R() * (b - a + 1)),
  pick = a => a[Math.floor(R() * a.length)],
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wpick = (a, w) => {
  let t = 0;
  for (const x of a) t += w(x);
  t *= R();
  for (const x of a) {
    t -= w(x);
    if (t <= 0) return x;
  }
  return a[a.length - 1];
};
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
if (typeof module !== 'undefined') globalThis.rng = rng; // build10.js asks for it by name
const ROWS = 8,
  COLS = 7,
  ROCK = -2,
  DEEP = -3; // the window on the shore, and two old names the field still draws by
let UID = Date.now() % 1e9;
const nextId = () => ++UID;
for (const k in CUR) CUR[k].d = GEAR.EMBER[k].d;

// ================= a character =================
// The generation of saves. A character made under a lower number belongs to a game that is gone: it is never loaded, only remembered (studio/front/RESET.md).
// To start everybody afresh again, raise this by one and rewrite the sheet in front.js (NEWS). Nothing else, and no database rule, has to change
const SAVE_GEN = 10;
// the build half is GEAR.fresh. The world half: done {place: highest tier won there}, st what has been counted, hired who works for you, pick three rigs to choose from, pending a fight that waits (Run.snap)
const newHero = cls => {
  const h = {
    v: 10,
    gen: SAVE_GEN,
    ...GEAR.fresh(cls),
    hired: {},
    pick: null,
    picks: 0,
    cards0: [],
    cardPick: null,
    // a new card taken along for one map to see what it is like: { k the card, out the one that made room, due: that map is over and he has not said which of the two stays, n how often he played it }
    tryC: null,
    pending: null,
    open: null,
    down: null,
    // builds he keeps to go back to, and the places of the tree that have won him a map (keepBuild, firstWith)
    builds: [],
    wins: {},
    sea: 0,
    // what was open to him before 14.0 asked for more maps (OPEN.was): nothing, if he is made now
    opn: {},
    rose: null,
    owe: 0,
    done: {},
    st: { kills: 0, maps: 0, deaths: 0, turns: 0 },
    at: 0,
    born: 0,
    played: 0,
    log: [],
    // people in danger (people.js)
    folk: {},
    folkNew: [],
    folkGift: null,
    folkOwe: [],
    folkAt: { n: 0, last: 0, lost: {} },
    // what Dot said after the last falls (hints.js)
    tip: { l: [], r: null },
    // how the tree lies that he knows: 15 since 15.0 (mendHero)
    tv: 15
  };
  if (typeof EG !== 'undefined') EG.migrate(h);
  return h;
};
const xpNeed = l => GEAR.need(l),
  treePoints = h => GEAR.points(h);
// A save can be cut short, hand-edited or from another version. What the game no longer knows is dropped, what is out of range is put right, and the character is never lost
function mendHero(h) {
  const N = (v, a, b, f) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : f),
    O = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
    A = v => (Array.isArray(v) ? v : []),
    own = Object.hasOwn,
    f = newHero(h.cls);
  if (h.sea === undefined && typeof OPEN !== 'undefined') h.sea = OPEN.sea(h);
  /* made before the sea was written down */
  // made before 14.0: whoever is made since has h.opn from the start, so this is asked once in a character's life
  if (h.opn === undefined && typeof OPEN !== 'undefined') h.opn = OPEN.was(h);
  /* a save from before 15.0 does not say how its tree lies */ if (h.tv === undefined) h.tv = 0;
  for (const k in f) if (h[k] === undefined || (h[k] === null && f[k] !== null)) h[k] = f[k];
  for (const k in f) if (typeof f[k] === 'number' && k !== 'at') h[k] = N(h[k], 0, 1e12, f[k]);
  h.v = 10;
  h.lvl = N(h.lvl, 1, GEAR.CAP, 1) | 0;
  h.xp = N(h.xp, 0, xpNeed(h.lvl), 0);
  h.dust = Math.floor(h.dust);
  h.maxTier = N(h.maxTier, 1, 17, 1) | 0;
  h.bonusPts = N(h.bonusPts, 0, 40, 0) | 0;
  h.dry = Math.floor(h.dry);
  h.born = N(h.born, 0, 1e15, 0);
  h.played = N(h.played, 0, 1e10, 0);
  h.log = A(h.log);
  if (typeof HINTS !== 'undefined') h.tip = HINTS.mend(h.tip);
  {
    const c = O(h.cur),
      t = O(h.st);
    h.cur = {};
    for (const k in f.cur) h.cur[k] = Math.floor(N(c[k], 0, 1e6, 0));
    h.st = {};
    for (const k in f.st) h.st[k] = Math.floor(N(t[k], 0, 1e12, 0));
  }
  h.done = O(h.done);
  for (const k in h.done) if (!own(ATL, k) || !(h.done[k] >= 1)) delete h.done[k];
  const it = x => GEAR.mendItem(x),
    seen = new Set(),
    once = x => {
      if (!x) return null;
      while (seen.has(String(x.id))) x.id = String(x.id) + 'b';
      seen.add(String(x.id));
      return x;
    };
  h.gear = O(h.gear);
  for (const s in h.gear) {
    const x = once(it(h.gear[s]));
    if (!x || x.h || !own(GEAR.SLOT, s) || GEAR.kind(x) !== GEAR.KIND(s)) {
      delete h.gear[s];
      if (x) h.bag = [...A(h.bag), x];
    } else h.gear[s] = x;
  }
  h.hgear = O(h.hgear);
  for (const s in h.hgear) {
    const x = once(it(h.hgear[s]));
    if (!x || !x.h || GEAR.kind(x) !== s) delete h.hgear[s];
    else h.hgear[s] = x;
  }
  {
    const worn = new Set([...Object.values(h.gear), ...Object.values(h.hgear)]);
    h.bag = A(h.bag)
      .map(x => (worn.has(x) ? x : once(it(x))))
      .filter(x => x && !worn.has(x))
      .slice(0, BAG * 6); /* what is Named or part of a build is never sold for want of room, so there can be a good many */
  }
  h.cards0 = [...new Set(A(h.cards0))].filter(k => own(CARDS, k) && (!CARDS[k].cls || CARDS[k].cls === h.cls) && CARDS[k].no !== h.cls).slice(0, 20);
  h.cp = h.cp === undefined && h.st.maps > 1 ? 2 : N(h.cp, 0, 2, 0) | 0; // cards chosen so far. Whoever was past the second map when this came owes nothing
  h.cardPick = A(h.cardPick).filter(k => h.cp < 2 && own(CARDS, k) && !GEAR.cardsOf(h.cls, h.lvl, h).includes(k));
  if (h.cardPick.length !== 2) h.cardPick = null;
  dealCards(h);
  const can = GEAR.cardsOf(h.cls, h.lvl, h);
  h.deck = [...new Set(A(h.deck).filter(k => can.includes(k)))].slice(0, GEAR.places(h.lvl));
  for (const k of f.deck) if (h.deck.length < 4 && !h.deck.includes(k)) h.deck.push(k);
  {
    const q = O(h.tryC);
    h.tryC = h.deck.includes(q.k) && can.includes(q.out) && !h.deck.includes(q.out) ? { k: q.k, out: q.out, due: q.due ? 1 : 0, n: N(q.n, 0, 999, 0) | 0 } : null;
  }
  {
    const b = O(h.rigbag),
      r = O(h.rigs),
      used = {};
    h.rigbag = {};
    for (const k in b) if (own(RIGS, k) && b[k] >= 1) h.rigbag[k] = Math.floor(N(b[k], 1, 99, 1));
    h.rigs = {};
    for (const c in r)
      if (own(CARDS, c)) {
        const L = [...new Set(A(r[c]).filter(k => k && own(RIGS, k)))].filter(k => (used[k] || 0) < (h.rigbag[k] || 0)).slice(0, 3);
        for (const k of L) used[k] = (used[k] || 0) + 1;
        if (L.length) h.rigs[c] = L;
      }
  }
  {
    const s = GEAR.START[h.cls],
      walk = t => {
        const L = [s, ...new Set(A(t).filter(i => Number.isInteger(i) && GEAR.TREE[i] && GEAR.TREE[i].k !== 'start'))];
        return GEAR.whole(L) ? L : GEAR.rewalk(L);
      };
    /* 15.0: the stones lie differently. Whoever is from before keeps his rules as far as his points reach, once, and is told */
    if (h.tv !== 15) {
      const was = A(h.tree).length;
      h.tree = walk(h.tree);
      for (const b of A(h.builds)) if (b && typeof b === 'object') b.tree = walk(b.tree);
      if (was > 1) h.tnew = 1;
      h.tv = 15;
    }
    const T = new Set(A(h.tree).filter(i => Number.isInteger(i) && GEAR.TREE[i] && GEAR.TREE[i].k !== 'start')),
      L = [s],
      q = [s];
    T.add(s);
    while (q.length)
      for (const a of GEAR.TREE[q.shift()].adj)
        if (T.has(a) && !L.includes(a)) {
          L.push(a);
          q.push(a);
        }
    const as = A(h.tree);
    L.sort((a, b) => (a === s ? -1 : b === s ? 1 : as.indexOf(a) - as.indexOf(b)));
    /* a stone whose rule he also wears has given its point back (GEAR.points) */
    while (L.length > h.lvl + h.bonusPts + GEAR.doubled({ tree: L, gear: h.gear }).length) {
      const i = L.findLastIndex(x => GEAR.canDrop({ tree: L }, x));
      if (i < 1) break;
      L.splice(i, 1);
    }
    h.tree = L;
  }
  {
    const g = O(h.hired),
      o = O(h.oaths);
    h.hired = {};
    for (const k in g) if (own(HIRES, k) && g[k]) h.hired[k] = 1;
    if (h.cls === 'binder' || !h.hired[h.hand]) h.hand = null;
    h.oaths = {};
    for (const k in o) if (own(HIRES, k) || k === 'null') h.oaths[k] = [...new Set(A(o[k]).filter(q => own(OATHS, q) && OATHS[q].at <= h.lvl))].slice(0, 2);
  }
  for (const p of [typeof OPEN !== 'undefined' && OPEN, typeof DOWN !== 'undefined' && DOWN]) if (p) p.mend(h); // before the fight that waits: it may be on one of them
  h.builds = A(h.builds)
    .filter(b => b && typeof b === 'object')
    .slice(0, KEEPS)
    .map((b, i) => ({
      n: typeof b.n === 'string' && b.n ? b.n.slice(0, 24) : 'Build ' + (i + 1),
      tree: [GEAR.START[h.cls], ...A(b.tree).filter(i => Number.isInteger(i) && GEAR.TREE[i] && GEAR.TREE[i].k !== 'start')] /* it always begins where his class does: wearBuild and the page count on it */,
      deck: A(b.deck).filter(k => own(CARDS, k)).slice(0, 6),
      rigs: Object.fromEntries(Object.entries(O(b.rigs)).filter(([c]) => own(CARDS, c)).map(([c, L]) => [c, A(L).filter(k => own(RIGS, k)).slice(0, 3)])),
      gear: Object.fromEntries(Object.entries(O(b.gear)).filter(([k, v]) => own(GEAR.SLOT, k) && ['string', 'number'].includes(typeof v))),
      hand: own(HIRES, b.hand ?? '') ? b.hand : null,
      oaths: A(b.oaths).filter(k => own(OATHS, k)).slice(0, 2)
    }));
  h.wins = Object.fromEntries(Object.entries(O(h.wins)).filter(([k, v]) => [...WARDS, ...CROSS].some(w => w.id === k) && v >= 1));
  h.pick = A(h.pick).filter(k => own(RIGS, k));
  if (!h.pick.length) h.pick = null;
  if (h.news && !(typeof h.news === 'object' && Array.isArray(h.news.opens))) delete h.news;
  if (h.pending)
    try {
      h.pending = Run.widen(h.pending);
      const R = new Run(h, h.pending.map, h.pending);
      R.ahead();
      if (!R.S.me || (!R.P && !BOSS[h.pending.map.boss])) throw 0;
      if (h.pending.map.open) OPEN.fit(h);
    } catch (e) {
      h.pending = null;
    }
  EG.mend(h);
  if (typeof STORY !== 'undefined') STORY.mend(h);
  if (typeof PEOPLE !== 'undefined') PEOPLE.mend(h);
  return h;
}
// ---------- hiring. The first is free, the others want salt. Whoever is hired stays hired ----------
const hirePay = (h, id) => (h.hired?.[id] ? 0 : !Object.keys(h.hired || {}).length ? 0 : HIREPAY[HIRES[id].rung] || 0);
const hireOk = (h, id) =>
  h.cls === 'binder'
    ? 'The dead stand with you. You hire nobody.'
    : !HIRES[id]
      ? 'There is nobody of that name.'
      : h.lvl < HIRES[id].rung && !h.hired?.[id]
        ? `At level ${HIRES[id].rung}.`
        : h.dust < hirePay(h, id)
          ? `You are ${hirePay(h, id) - h.dust} salt short.`
          : '';
function hire(h, id) {
  const why = id == null ? '' : hireOk(h, id);
  if (why) return { ok: false, why };
  if (id != null) {
    h.dust -= hirePay(h, id);
    (h.hired ??= {})[id] = 1;
  }
  h.hand = id ?? null;
  return { ok: true, why: '' };
}
// a rig from the three. Two of a kind at most (GEAR.rigChoice)
function takeRig(h, k) {
  if (!h.pick?.includes(k)) return false;
  h.rigbag[k] = (h.rigbag[k] || 0) + 1;
  h.pick = null;
  h.picks = (h.picks || 0) + 1;
  if (h.owe > 0) {
    h.owe--;
    const L = GEAR.rigChoice(h);
    if (L.length) h.pick = L;
  }
  return true;
}

// after the first map won and after the second: two cards, one of them to keep. It waits in the save until it is taken, and the second waits for the first
function dealCards(h) {
  h.cp ??= 0;
  while (!h.cardPick && h.cp < 2 && h.st.maps > h.cp) {
    const has = GEAR.cardsOf(h.cls, h.lvl, h),
      L = GEAR.PICKS[h.cls][h.cp].filter(k => !has.includes(k)),
      M = GEAR.cardsOf(h.cls, 50).filter(k => !has.includes(k) && !L.includes(k) && !GEAR.PICKS[h.cls].flat().includes(k));
    while (L.length < 2 && M.length) L.push(M.shift());
    if (L.length === 2) h.cardPick = L;
    else h.cp++;
  }
}
// gives { id, in: it is in the deck now }, or null
function takeCard(h, id) {
  if (!h.cardPick?.includes(id)) return null;
  h.cards0 = [...(h.cards0 || []), id];
  h.cardPick = null;
  h.cp = (h.cp || 0) + 1;
  const D = h.deck.filter(Boolean),
    room = D.length < GEAR.places(h.lvl);
  if (room) h.deck = [...D, id];
  dealCards(h);
  return { id, in: room };
}
// ---------- builds: kept as they are worn, and put on again. Things are kept by their number, so nothing is ever copied ----------
const KEEPS = 6;
// i: over the one that is there
function keepBuild(h, n, i) {
  if (i == null && h.builds.length >= KEEPS) return { ok: false, why: `You keep ${KEEPS} builds. Forget one first.` };
  const b = { n: String(n || '').trim().slice(0, 24) || h.builds[i]?.n || 'Build ' + (h.builds.length + 1), tree: h.tree.slice(), deck: h.deck.filter(Boolean), rigs: JSON.parse(JSON.stringify(h.rigs)), gear: Object.fromEntries(Object.entries(h.gear).filter(([, x]) => x).map(([s, x]) => [s, x.id])), hand: h.hand, oaths: (h.oaths[h.hand] || []).slice() };
  if (i == null) h.builds.push(b);
  else h.builds[i] = b;
  return { ok: true, i: i ?? h.builds.length - 1 };
}
// everything of it that he still has goes on. Gives { ok, gone: how many things are sold or changed hands, spare: points to spend since then }
function wearBuild(h, i) {
  const b = h.builds[i];
  if (!b) return { ok: false, why: 'That build has gone.' };
  const all = [...h.bag, ...Object.values(h.gear).filter(Boolean)],
    find = id => all.find(x => String(x.id) === String(id)),
    on = {};
  let gone = 0;
  for (const s in b.gear) {
    const x = find(b.gear[s]);
    if (x && !x.h && GEAR.kind(x) === GEAR.KIND(s) && !Object.values(on).includes(x)) on[s] = x;
    else gone++;
  }
  /* what he found since stays on where the build has nothing to wear */ for (const s in h.gear) if (h.gear[s] && !on[s] && !Object.values(on).includes(h.gear[s])) on[s] = h.gear[s];
  h.gear = on;
  h.bag = all.filter(x => !Object.values(on).includes(x));
  const can = GEAR.cardsOf(h.cls, h.lvl, h),
    D = b.deck.filter(k => can.includes(k));
  for (const k of h.deck) if (k && D.length < GEAR.places(h.lvl) && !D.includes(k)) D.push(k);
  h.deck = D.slice(0, GEAR.places(h.lvl));
  const used = {};
  h.rigs = {};
  for (const c in b.rigs) {
    const L = b.rigs[c].filter(k => (used[k] || 0) < (h.rigbag[k] || 0) && ((used[k] = (used[k] || 0) + 1), 1));
    if (L.length) h.rigs[c] = L;
  }
  const was = h.tree;
  h.tree = [GEAR.START[h.cls]];
  for (let n = 1, L = b.tree.slice(1); n; ) {
    n = 0;
    for (const id of L) if (GEAR.canTake(h, id)) h.tree.push(id), n++;
  }
  if (h.tree.length < 2 && b.tree.length > 1) h.tree = was;
  if (h.cls === 'binder' || (b.hand && h.hired?.[b.hand])) {
    h.hand = h.cls === 'binder' ? null : b.hand;
    h.oaths[h.hand] = b.oaths.filter(k => OATHS[k].at <= h.lvl);
  }
  return { ok: true, gone, spare: Math.max(0, GEAR.points(h)) };
}
// is it on: putting it on would change nothing. same: it is also all he has on, so there is nothing new to keep
function wornBuild(h, i, same) {
  const b = h.builds[i],
    L = a => a.map(String).sort().join(),
    all = x => JSON.stringify([L(x.tree), x.deck.filter(Boolean) /* in their order: with five cards the first two have a copy more */, Object.keys(x.gear).filter(s => x.gear[s]).sort().map(s => [s, String(x.gear[s].id ?? x.gear[s])]), Object.keys(x.rigs).filter(c => x.rigs[c].some(Boolean)).sort().map(c => [c, x.rigs[c].filter(Boolean)]), x.hand ?? null, x.gear === b.gear ? b.oaths : x.oaths[x.hand] || []]);
  if (!b) return false;
  if (same) return all(h) === all(b);
  const x = { ...h, gear: { ...h.gear }, oaths: { ...h.oaths } };
  return wearBuild(x, i).ok && all(x) === all(h);
}
const dropBuild = (h, i) => h.builds.splice(i, 1);
// is this thing part of a build he keeps
const inBuild = (h, x) => (h.builds || []).filter(b => Object.values(b.gear).some(id => String(id) === String(x.id)));
// a company to try a build on. Nobody carries anything, nothing is won and nothing is lost: finish (d.js) never settles it
const practice = (h, t) => {
  t = clamp(Math.round(t), 1, Math.min(16, Math.max(1, h.maxTier)));
  return { id: 'practice', practice: 1, n: 'Practice', tier: t, bio: 0, packs: 1, fork: 0, danger: {}, rules: {}, seed: Math.floor(rng() * 2147483647) };
};
// the first map won with a place that works: once for each of the fifteen, and for each crossing
const FIRSTWITH = { graft: 2, rig: 1 };
function firstWith(h, K) {
  const L = K.wk.filter(w => w.at && !h.wins[w.w]).map(w => w.w);
  for (const w of L) {
    h.wins[w] = Math.max(1, h.maxTier);
    h.cur.graft += FIRSTWITH.graft;
    if (!GEAR.rigPlaces(h.lvl)) continue;
    if (h.pick) h.owe = (h.owe || 0) + 1;
    else {
      const R = GEAR.rigChoice(h);
      if (R.length) h.pick = R;
    }
  }
  return L;
}

// one card of the deck makes room for another he has
function putCard(h, id, out) {
  const i = h.deck.indexOf(out);
  if (i < 0 || h.deck.includes(id) || !GEAR.cardsOf(h.cls, h.lvl, h).includes(id)) return false;
  h.deck = h.deck.map((k, j) => (j === i ? id : k));
  delete h.rigs[out];
  return true;
}

// the new card goes along on the next map in place of out, and then he says which of the two stays (sayTry)
function tryCard(h, k, out) {
  if (!putCard(h, k, out)) return false;
  h.tryC = { k, out, due: 0, n: 0 };
  return true;
}
// the map is over (settle): it is time to ask, unless he has changed his deck himself or there is room for both by now
function dueTry(h, n) {
  const q = h.tryC;
  if (!q || q.due) return;
  if (!h.deck.includes(q.k) || h.deck.includes(q.out)) return void (h.tryC = null);
  if (h.deck.filter(Boolean).length < GEAR.places(h.lvl)) {
    h.deck = [...h.deck.filter(Boolean), q.out];
    h.tryC = null;
    return;
  }
  h.tryC = { ...q, due: 1, n };
}
function sayTry(h, k) {
  const q = h.tryC;
  if (!q || (k !== q.k && k !== q.out)) return false;
  if (k === q.out && h.deck.includes(q.k)) putCard(h, q.out, q.k);
  h.tryC = null;
  return true;
}

// everything one level opens for this character, as things with a picture and a name: k is what sort of thing, id its picture where it has one. The moments (moments.js) and the end of a map both read this and nothing else
function opensAt(h, lv) {
  const O = GEAR.OPENS[lv] || [],
    L = [],
    solo = h.cls === 'binder',
    had = l => GEAR.cardsOf(h.cls, l),
    was = new Set(had(lv - 1));
  for (const id of had(lv)) if (!was.has(id) && !h.cards0?.includes(id)) L.push({ k: 'card', id, n: CARDS[id].n, d: 'A new card. Put it in your deck on the Skills page.', use: 1 });
  if (O.includes('card5') || O.includes('card6'))
    L.push({
      k: 'place',
      n: O.includes('card5') ? 'A fifth card' : 'A sixth card',
      d: O.includes('card5') ? 'Your deck holds five kinds now.' : 'Your deck holds six kinds now, two of each.',
      use: 1
    });
  for (const r of ['rig1', 'rig2', 'rig3'])
    if (O.includes(r))
      L.push({
        k: 'rig',
        n: { rig1: 'Rigs', rig2: 'A second rig on each card', rig3: 'A third rig on each card' }[r],
        d: r === 'rig1' ? 'A rig changes how one card lands. After every third map you win you choose one.' : 'One more place on every card.',
        use: 1
      });
  if (!solo)
    for (const id in HIRES)
      if (HIRES[id].rung === lv)
        L.push({ k: 'hand', id, n: HIRES[id].n, d: HIRES[id].job + (Object.keys(h.hired || {}).length ? ' Can be hired now.' : ' Would come out with you.'), use: 1 });
  if (!solo) {
    const o = Object.keys(OATHS).filter(k => OATHS[k].at === lv);
    if (o.length)
      L.push({ k: 'oath', n: o.length > 1 ? 'New stones for your hired hand' : 'A new stone for your hired hand', d: o.map(k => OATHS[k].n).join(', ') + '.', use: 1 });
  }
  if (O.includes('tree')) L.push({ k: 'tree', n: 'The tree', d: 'Every level gives you a point to spend there.', use: 1 });
  L.push({ k: 'point', n: 'A tree point', d: 'And 1 more life.' });
  return L;
}
function gainXp(h, x) {
  const from = h.lvl,
    up = GEAR.gain(h, Math.max(0, Math.round(x)));
  for (let l = from + 1; l <= h.lvl; l++) h.opened = [...(h.opened || []), ...opensAt(h, l).map(o => ({ ...o, lv: l }))];
  return up;
}
const lastLine = it => {
  let n = 0;
  for (const c of String(it.id)) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return LASTS[n % LASTS.length]
    .replace(/\{n\}/g, NAMES[Math.floor(n / 7) % NAMES.length])
    .replace(/([^.] )The (?=[A-Z])/g, '$1the ')
    .replace(/^\w/, m => m.toUpperCase());
};

// ================= the sea chart =================
// 48 maps on three arms, tiers 1-16; three gate guardians; then the Gravetide; then the Abyss.
const ATLAS = (() => {
  const N = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let t = 1; t <= 16; t++)
    for (let a = 0; a < 3; a++) {
      const ang = ((-90 + a * 120 + (t - 1) * 13.5 + (rnd() - 0.5) * 13) * Math.PI) / 180,
        r = 62 + t * 33 + (rnd() - 0.5) * 12;
      const i = N.length;
      N.push({
        id: 'm' + i,
        i,
        tier: t,
        arm: a,
        n: MAPNAMES[i],
        bio: (a * 2 + Math.floor((t - 1) / 2) + a) % 6,
        boss: (i * 2 + a) % 5,
        x: Math.cos(ang) * r,
        y: Math.sin(ang) * r,
        adj: []
      });
    }
  const L = (a, b) => {
    a.adj.push(b.id);
    b.adj.push(a.id);
  };
  for (const n of N) {
    const nx = N.find(m => m.tier === n.tier + 1 && m.arm === n.arm);
    if (nx) L(n, nx);
  }
  for (let a = 0; a < 3; a++) {
    const p = N.find(m => m.tier === 16 && m.arm === a),
      k = 1.13;
    const g = {
      id: 'g' + a,
      i: 48 + a,
      tier: 17,
      arm: a,
      n: ['First Gate', 'Second Gate', 'Third Gate'][a],
      bio: [4, 5, 1][a],
      boss: 5 + a,
      x: p.x * k,
      y: p.y * k,
      adj: [],
      g: 1
    };
    N.push(g);
    L(p, g);
  }
  N.push({ id: 'tide', i: 51, tier: 19, n: 'The Gravetide', bio: 3, boss: 8, x: 0, y: 0, adj: [], g: 2 });
  // the three newer bosses take one place a tier from their first one on, two from tier 9
  const first = { 10: 5, 11: 4, 12: 6 };
  let k = 0;
  for (let t = 4; t <= 16; t++)
    for (let j = 0; j < (t < 9 ? 1 : 2); j++) {
      const ok = Object.keys(first)
        .map(Number)
        .filter(b => first[b] <= t);
      N[(t - 1) * 3 + ((t * 2 + Math.floor(t / 3) + 2 + j) % 3)].boss = ok[k++ % ok.length];
    }
  return N;
})();
const ATL = Object.fromEntries(ATLAS.map(n => [n.id, n]));
const isOpen = (h, id) => {
  const n = ATL[id];
  if (id === 'tide') return ['g0', 'g1', 'g2'].every(g => h.done[g]);
  return n.tier === 1 || !!h.done[id] || n.adj.some(a => h.done[a] && ATL[a].tier <= n.tier);
};

// ================= what a finished map leaves =================
const BAG = 48; // what is carried and not worn. Past it the oldest Found things of the lowest tier are sold
// h: the character. C: a Run that is over, or one that was left (C.over null counts as lost). Everything it brought home goes into h, and res says what it was
function settle(h, C) {
  if (C.map.open) return OPEN.settle(h, C);
  const M = C.map,
    o = C.spoils(),
    won = o.won,
    place = !!ATL[M.id],
    first = won && place && !h.done[M.id],
    res = { won, first, kills: o.kills, turns: o.turns, hurt: o.hurt, items: o.items, cur: o.embers, other: o.other, notes: [], sold: 0 };
  res.xp = o.xp;
  res.lv = { from: h.lvl, x0: h.xp / xpNeed(h.lvl) };
  gainXp(h, o.xp);
  res.up = h.lvl - res.lv.from;
  Object.assign(res.lv, { to: h.lvl, x1: h.xp / xpNeed(h.lvl) });
  res.opens = h.opened || [];
  delete h.opened;
  for (const k in o.embers) h.cur[k] = (h.cur[k] || 0) + o.embers[k];
  res.salt = o.salt;
  h.dust += o.salt;
  h.dry++;
  for (const it of o.items) {
    it.nw = 1;
    h.bag.push(it);
    if (it.r > 2) h.dry = 0;
    if (it.u != null) h.ledger.u[it.u] = (h.ledger.u[it.u] || 0) + 1;
    if (it.kp != null) h.ledger.k[it.kp] = (h.ledger.k[it.kp] || 0) + 1;
  }
  while (h.bag.length > BAG) {
    const L = h.bag.filter(x => x.r < 3 && !x.lock && !inBuild(h, x).length && !o.items.includes(x));
    if (!L.length) break;
    const x = L.reduce((a, b) => (b.t < a.t ? b : a));
    h.bag.splice(h.bag.indexOf(x), 1);
    h.dust += GEAR.sell(x);
    res.sold++;
  }
  if (res.sold) res.notes.push(`Your bag was full. ${res.sold === 1 ? 'One old item was' : res.sold + ' old items were'} sold.`);
  const up = won && typeof OPEN !== 'undefined' ? OPEN.up(h) : null,
    sea0 = up && OPEN.sea(h);
  h.st.kills += o.kills;
  h.st.turns = (h.st.turns || 0) + o.turns;
  if (won) h.st.maps++;
  else h.st.deaths++;
  if (won) {
    if (place) {
      h.done[M.id] = Math.max(+h.done[M.id] || 0, M.tier);
      h.maxTier = Math.max(h.maxTier, Math.min(17, M.tier));
      if ((first && ATL[M.id].tier % 4 === 0) || (first && ATL[M.id].g)) {
        h.bonusPts = (h.bonusPts || 0) + 1;
        res.opens.push({ k: 'point', n: 'A bonus tree point', d: ATL[M.id].g ? 'For beating a gate.' : 'For the first map of this depth.' });
      }
    }
    // a rig to choose: after every third map from the level that opens them, when they open, and when a lure asked for it
    if (GEAR.rigPlaces(h.lvl) && (h.st.maps % GEAR.PAY.rig === 0 || M.rig || (!h.picks && !h.pick))) {
      const L = GEAR.rigChoice(h);
      if (L.length) h.pick = L;
    }
    // a build he has not won with before
    res.firsts = place ? firstWith(h, C.K) : [];
    if (res.firsts.length) {
      res.cur.graft = (res.cur.graft || 0) + FIRSTWITH.graft * res.firsts.length;
      for (const w of res.firsts) res.notes.push(`Your first map won with ${[...WARDS, ...CROSS].find(q => q.id === w).n.replace(/^The /, 'the ')} working. ${FIRSTWITH.graft} Graft Embers${h.pick ? ' and a rig' : ''}.`);
    }
    res.choice = h.pick;
    if (h.st.maps < 3) dealCards(h);
    res.cards = h.cardPick;
  }
  dueTry(h, C.rec?.c?.[h.tryC?.k] || 0);
  h.last = Date.now();
  h.pending = null;
  if (typeof PEOPLE !== 'undefined') PEOPLE.settle(h, C, res);
  if (typeof EG !== 'undefined') EG.settle(h, C, res); // the sea goes back when somebody has been let go: a boss, a runner, a winch wound, a wreck stripped. What came up is kept on him until it has been shown
  if (up) {
    h.sea = Math.max(OPEN.sea(h), Math.min(17, M.tier));
    res.rise = OPEN.rise(h, up);
    if (res.rise.length) h.rose = { was: h.rose?.was ?? sea0, L: [...new Set([...(h.rose?.L || []), ...res.rise.map(r => r.p + '.' + r.k)])] };
  }
  if (won && typeof OPEN !== 'undefined') {
    const m = OPEN.chartWon(h, M);
    if (m) res.notes.push(`${m.n}. ${m.s}.`);
    if (m?.it) res.items.push(m.it); // that chart was the last piece of it
  }
  return res;
}

if (typeof module !== 'undefined') {
  module.exports = {
    SAVE_GEN,
    BAG,
    ROWS,
    COLS,
    ROCK,
    DEEP,
    setRng,
    liveRng: () => R,
    rng,
    ri,
    pick,
    clamp,
    wpick,
    shuffle,
    nextId,
    newHero,
    mendHero,
    xpNeed,
    treePoints,
    hire,
    hireOk,
    hirePay,
    takeRig,
    dealCards,
    takeCard,
    putCard,
    tryCard,
    sayTry,
    KEEPS,
    keepBuild,
    wearBuild,
    wornBuild,
    dropBuild,
    inBuild,
    practice,
    FIRSTWITH,
    firstWith,
    opensAt,
    gainXp,
    lastLine,
    ATLAS,
    ATL,
    isOpen,
    settle
  };
  Object.assign(globalThis, module.exports);
}
