'use strict';
// GRAVETIDE - the endgame: charts and their dangers, lures, letters, Soundings, the Market, the Collection. No DOM in here.
// One rule runs through the file: EG.build() turns a chart and its lures into the map a Run is made of, and what you are shown (chartInfo) reads that same map. Nothing prints a number that the dice do not use.
// Special charts, made by EG.keyCharts(h): { cid: 'tide' | 'harbour', t }. Launched like any other.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'), require('./run10.js'), require('./engine.js'), require('./endgame_data.js'));

const EG = (() => {
  const E = { ready: true },
    has = (o, k) => Object.prototype.hasOwnProperty.call(o, k),
    hit = p => rng() * 100 < p,
    addN = (o, k, n = 1) => {
      o[k] = (o[k] || 0) + n;
      if (o[k] <= 0) delete o[k];
    },
    put = (o, fx, x = 1) => {
      for (const k in fx) o[k] = (o[k] || 0) + fx[k] * x;
      return o;
    },
    the = s => s.replace(/^The /, 'the ');
  const CAPC = (E.CAPC = 24),
    ROUGH_T = (E.ROUGH_T = 6),
    SEALS = ['g0', 'g1', 'g2'];
  // chances in percent on a map that is won. own: a letter is one of the place's own. up, same: the tier of the chart a boss leaves. two: a second chart. gate: a chart from tier 15 on is for a gate. seal: a gate walked without a chart still leaves its Seal
  const T = (E.T = { letter: 50, own: 45, up: 60, same: 25, two: 22, lure: 20, gate: 8, seal: 34, fork: 50, three: 18, slots: [1, 6, 11] });

  // ================= the character's half of this file =================
  const S0 = () => ({
    charts: [],
    fav: [],
    lures: {},
    letters: {},
    keys: { g0: 0, g1: 0, g2: 0, inv: 0 },
    plans: [1, 2, 3].map(i => ({ n: 'Plan ' + i, nodes: [] })),
    plan: 0,
    rough: {},
    ledger: { u: {}, k: {}, b: {}, l: {}, n: {} },
    courses: [],
    avoid: [],
    market: null,
    log: [],
    pin: null,
    invd: 0
  });
  const mk = (cid, t, m = []) => ({ id: nextId(), cid, t, r: m.length > 1 ? 2 : m.length, m });
  E.mk = mk;
  E.migrate = h => {
    const N = S0();
    for (const k in N) if (h[k] == null) h[k] = N[k];
    if (!h.charts.length && !h.st.maps) h.charts.push(mk('m0', 1), mk('m1', 1), mk('m2', 1));
    return h;
  };
  const chartOK = c => c && typeof c === 'object' && !!ATL[c.cid] && Number.isFinite(c.t);
  // drops anything a damaged save holds that the game does not know
  E.mend = h => {
    const Ob = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
      Ar = v => (Array.isArray(v) ? v : []),
      num = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a),
      N = S0(),
      dang = L => [...new Set(Ar(L).filter(k => has(CHARTMOD, k)))].slice(0, 4),
      whole = (o, ok) => {
        for (const k in o)
          if (!has(ok, k) || !(o[k] >= 1)) delete o[k];
          else o[k] = Math.floor(Math.min(o[k], 1e6));
        return o;
      };
    h.charts = Ar(h.charts)
      .filter(chartOK)
      .slice(0, CAPC + 8) /* the road and the missions put a chart in even when the case is full (GOAL.ensure, OPEN.msChart): none of his own is dropped for it */
      .map(c => {
        const m = dang(c.m);
        return { ...c, id: c.id ?? nextId(), t: num(c.t, ATL[c.cid].tier, 16 + (ATL[c.cid].g || 0) * 3) | 0, m, r: m.length > 1 ? 2 : m.length };
      });
    h.lures = whole(Ob(h.lures), LURE);
    h.letters = whole(Ob(h.letters), LETTER);
    {
      const k0 = Ob(h.keys);
      h.keys = {};
      for (const k in N.keys) h.keys[k] = num(k0[k], 0, 999) | 0;
    }
    h.fav = Ar(h.fav)
      .filter(k => ATL[k] && !ATL[k].g)
      .slice(0, 3);
    h.avoid = dang(h.avoid);
    h.rough = Ob(h.rough);
    for (const k in h.rough) if (!ATL[k]) delete h.rough[k];
    {
      const L = Ob(h.ledger);
      h.ledger = {};
      for (const k in N.ledger) h.ledger[k] = Ob(L[k]);
      for (const k in h.ledger.u) if (!GEAR.NAMED[k]) delete h.ledger.u[k];
      for (const k in h.ledger.k) if (!GEAR.KEPT_[k]) delete h.ledger.k[k];
      for (const k in h.ledger.l) if (!LETTER[k]) delete h.ledger.l[k];
      for (const k in h.ledger.b) if (!BOSSES[k]) delete h.ledger.b[k];
    }
    h.log = Ar(h.log)
      .filter(e => e && typeof e === 'object')
      .slice(0, 40);
    h.courses = Ar(h.courses)
      .filter(c => c && ATL[c.cid] && Array.isArray(c.lures))
      .slice(0, 12)
      .map(c => ({ ...c, lures: c.lures.filter(l => has(LURE, l)), avoid: dang(c.avoid) }));
    h.plan = num(h.plan, 0, 2) | 0;
    if (!LETTER[h.pin]) h.pin = null;
    h.invd = h.invd ? 1 : 0;
    h.plans = [0, 1, 2].map(i => {
      const p = Ob(Ar(h.plans)[i]);
      return { n: String(p.n || 'Plan ' + (i + 1)).slice(0, 24), nodes: Ar(p.nodes).filter(x => has(SOUNDING, x)) };
    });
    for (const p of h.plans) trim(h, p);
    if (h.market && !(Array.isArray(h.market.offers) && h.market.offers.every(offerOK) && Number.isFinite(h.market.at))) h.market = null;
    return h;
  };
  // the highest tier won, 16 at most: what the market and its prices go by
  const topT = (E.topTier = h => Math.max(1, Math.min(16, h.maxTier || 1)));
  E.slots = (h, sum) => {
    sum = sum || E.sSum(h);
    return sum.nolure ? 0 : T.slots.filter(t => topT(h) >= t).length + (h.done.tide ? 1 : 0) + (sum.lureslot || 0);
  };

  // ================= charts =================
  const SPN = { harbour: "The Harbourmaster's Office" },
    spec = (E.isSpecial = c => !ATL[c.cid] || c.cid === 'tide');
  E.chartName = c => ['', 'Choppy ', 'Rough '][c.r || 0] + (ATL[c.cid]?.n || SPN[c.cid] || 'Chart');
  E.chartMod = (c, i) => CHARTMOD[i];
  E.pickMods = (n, t = 16, not = []) => {
    const o = [];
    while (o.length < n) {
      const L = CHARTMODS.filter(M => M.lvl <= t && !o.includes(M.id) && !not.includes(M.id));
      if (!L.length) break;
      o.push(wpick(L, x => x.w).id);
    }
    return o;
  };
  E.rollChart = (c, r) => {
    const M = CHARTRULES.mods[r];
    c.m = r ? E.pickMods(ri(M[0], M[1]), c.t) : [];
    c.r = c.m.length > 1 ? 2 : c.m.length;
    return c;
  };
  const pays = h => GEAR.salt(topT(h)),
    rollCost = (E.rollCost = c => Math.max(4, Math.round(GEAR.salt(c.t) * PRICE.roll)));
  E.whyChart = (h, c) => (c.free || spec(c) ? 'This chart cannot be changed.' : h.dust < rollCost(c) ? `You are ${Math.ceil(rollCost(c) - h.dust)} salt short.` : '');
  E.canCraftChart = (h, c) => !E.whyChart(h, c);
  E.craftChart = (h, c) => {
    const why = E.whyChart(h, c);
    if (why) return { ok: false, spent: {}, why };
    const q = rollCost(c);
    h.dust -= q;
    c.s = (c.s || 0) + q;
    E.rollChart(c, 2);
    return { ok: true, spent: { salt: q }, why: '' };
  };
  // spends salt until the chart is Rough and carries nothing from the avoid list, or the salt runs out
  E.rollSafe = (h, c, avoid = h.avoid) => {
    const spent = {},
      bad = () => c.r < 2 || c.m.some(i => avoid.includes(i));
    let g = 0;
    if (CHARTMODS.filter(m => m.lvl <= c.t && !avoid.includes(m.id)).length < CHARTRULES.mods[2][1])
      return { ok: false, spent, why: 'Your avoid list is too long for any roll to pass.' };
    while (bad() && g++ < 200) {
      const r = E.craftChart(h, c);
      if (!r.ok) return { ok: false, spent, why: r.why };
      put(spent, r.spent);
    }
    return { ok: !bad(), spent, why: '' };
  };
  E.rollStack = (h, L, avoid = h.avoid) => {
    const spent = {};
    let n = 0,
      why = '';
    for (const c of L) {
      const r = E.rollSafe(h, c, avoid);
      put(spent, r.spent);
      if (r.ok) n++;
      else {
        why = r.why;
        if (/short/.test(why)) break;
      }
    }
    return { ok: n === L.length, n, spent, why };
  };
  E.freeRun = (h, id) => ({ id: 0, cid: id, t: ATL[id].tier, r: 0, m: [], free: 1 });
  // what keys open, and what each costs
  E.keyCharts = h => {
    const K = h.keys,
      n = SEALS.filter(g => K[g] > 0).length,
      L = [
        { cid: 'tide', t: ATL.tide.tier, key: 'seals', have: n, need: 3, ok: n > 2, why: n > 2 ? '' : 'You need a Seal from each of the three gates.' },
        {
          cid: 'harbour',
          t: HARBOURMASTER.tier,
          key: 'inv',
          have: K.inv,
          need: 1,
          ok: K.inv > 0,
          why: K.inv ? '' : h.invd ? 'You need an Invitation.' : `Win ${INVITE.need} places with two dangers or more, from tier ${ROUGH_T}, to be invited.`
        }
      ];
    return L.map(x => ({ id: 0, r: 0, m: [], ...x, n: E.chartName(x) }));
  };
  const keyCost = c => (c.free ? {} : c.cid === 'harbour' ? { inv: 1 } : c.cid === 'tide' ? { g0: 1, g1: 1, g2: 1 } : {}),
    keyName = (E.keyName = k => ({ g0: 'Seal of the First Gate', g1: 'Seal of the Second Gate', g2: 'Seal of the Third Gate', inv: 'Invitation' })[k]);
  // where charts come from: neighbours, favoured places, and anywhere you have opened, redrawn at the tier you are on
  E.dropChart = (h, map, t, o = {}) => {
    const S = map.sum || {},
      near = ATL[map.id]?.adj || [];
    t = Math.max(1, Math.min(16, t));
    let id = null;
    if (o.same && ATL[map.id] && !ATL[map.id].g) id = map.id;
    else if (map.tier >= 15 && t >= 15 && hit(T.gate)) id = pick(SEALS);
    if (!id) {
      const L = ATLAS.filter(n => !n.g && n.tier <= t && (isOpen(h, n.id) || near.includes(n.id)));
      id = L.length
        ? wpick(L, n => (h.fav.includes(n.id) ? 12 : 1) * (near.includes(n.id) ? 4 : n.id === map.id ? 0.5 : 1) * (h.done[n.id] ? 1 : 4) * (n.tier > t - 4 ? 3 : 1)).id
        : 'm' + (t - 1) * 3;
    }
    const c = mk(id, Math.max(t, ATL[id].tier));
    if (t > 2 && hit(12 + (S.chartroll || 0))) E.rollChart(c, hit(30) ? 2 : 1);
    return c;
  };

  // ================= Soundings =================
  E.sNodes = SOUNDINGS;
  E.sLinks = [];
  for (const n of E.sNodes) {
    n.t = n.type;
    n.adj = n.links;
    for (const k of n.links) if (n.id < k) E.sLinks.push([n.id, k]);
  }
  const plan = h => h.plans[h.plan],
    cost = L => L.reduce((a, k) => a + (SOUNDING[k]?.cost || 0), 0);
  E.sEarned = h => Object.keys(h.done).filter(k => ATL[k]).length + Math.floor(Object.keys(h.rough).length / 2);
  E.sPoints = h => E.sEarned(h) - cost(plan(h).nodes);
  const joined = L => {
    const set = new Set(L),
      seen = new Set(['s0']),
      q = ['s0'];
    while (q.length)
      for (const a of SOUNDING[q.pop()].links)
        if (set.has(a) && !seen.has(a)) {
          seen.add(a);
          q.push(a);
        }
    return seen;
  };
  function trim(h, p) {
    p.nodes = [...new Set(p.nodes)].filter(k => k !== 's0' && SOUNDING[k]);
    const s = joined(p.nodes);
    p.nodes = p.nodes.filter(k => s.has(k));
    while (cost(p.nodes) > E.sEarned(h)) {
      p.nodes.pop();
      const j = joined(p.nodes);
      p.nodes = p.nodes.filter(k => j.has(k));
    }
  }
  const on = (E.sHas = (h, k) => k === 's0' || plan(h).nodes.includes(k));
  E.sCan = (h, k) => !!SOUNDING[k] && !on(h, k) && E.sPoints(h) >= SOUNDING[k].cost && SOUNDING[k].links.some(a => on(h, a));
  E.sCanOff = (h, k) => k !== 's0' && on(h, k) && joined(plan(h).nodes.filter(x => x !== k)).size === plan(h).nodes.length;
  E.sToggle = (h, k) => {
    if (E.sCan(h, k)) {
      plan(h).nodes.push(k);
      return { ok: true, on: true };
    }
    if (E.sCanOff(h, k)) {
      plan(h).nodes = plan(h).nodes.filter(x => x !== k);
      return { ok: true, on: false };
    }
    return {
      ok: false,
      on: on(h, k),
      why: !SOUNDING[k]
        ? 'There is no such mark.'
        : on(h, k)
          ? 'Other marks connect through this one.'
          : E.sPoints(h) < SOUNDING[k].cost
            ? SAY.warn.nopts.replace('{n}', SOUNDING[k].cost - E.sPoints(h))
            : SAY.warn.path
    };
  };
  // the cheapest way out to a mark: the marks still to take, in order
  E.sPath = (h, k) => {
    if (!SOUNDING[k] || on(h, k)) return [];
    const d = {},
      from = {},
      open = new Set(['s0', ...plan(h).nodes]);
    for (const x of open) d[x] = 0;
    while (open.size) {
      const x = [...open].reduce((a, b) => (d[b] < d[a] ? b : a));
      open.delete(x);
      if (x === k) break;
      for (const a of SOUNDING[x].links) {
        const v = d[x] + SOUNDING[a].cost + 0.001;
        if (d[a] == null || v < d[a]) {
          d[a] = v;
          from[a] = x;
          open.add(a);
        }
      }
    }
    const out = [];
    let x = k;
    while (x != null && !on(h, x)) {
      out.unshift(x);
      x = from[x];
    }
    return out;
  };
  E.sTake = (h, k) => {
    const P = E.sPath(h, k);
    if (!P.length || cost(P) > E.sPoints(h)) return { ok: false, why: SAY.warn.nopts.replace('{n}', cost(P) - E.sPoints(h)) };
    plan(h).nodes.push(...P);
    return { ok: true, took: P };
  };
  E.sClear = h => {
    plan(h).nodes = [];
  };
  E.plan = (h, i) => {
    if (i != null && h.plans[i]) {
      h.plan = i;
      trim(h, plan(h));
    }
    return plan(h);
  };
  E.sSum = h => {
    const o = {};
    for (const k of plan(h).nodes) put(o, SOUNDING[k].fx);
    return o;
  };
  E.sSpent = h => {
    const o = {};
    for (const k of plan(h).nodes) o[SOUNDING[k].g] = (o[SOUNDING[k].g] || 0) + SOUNDING[k].cost;
    return o;
  };

  // ================= the first six maps: one new thing each =================
  // in this order: play a card, Guard, step first, who is lit, what is yours alone, shove or turn. Everything said is under 14 words (tests/lessons.js, which also plays each of them with every class)
  // odd: the last one of the second pack is NEW[class]. les: the one thing to do on this map, and it stays at the top of the fight until it has been done (first.js). One line for everybody, or one for each class under the name of its signature. or: the same for somebody whose deck cannot do it. packs and sets: how many and who. L, B: their life and their blows, as shares of what tier 1 has. bx: the boss's life. see: what it is there to teach. dot: what Dot says, and when: start, wake or boss. What is met by chance (red squares, a shell, an archer) she says once, when it is there (first.js)
  const FIRST = (E.FIRST = [
    {
      packs: 1,
      sets: [['husk', 'husk']],
      L: 0.9,
      B: 0.8,
      bx: 1,
      boss: 0,
      see: 'strike',
      les: ['Hit', 'Tap a card, then tap a monster twice'],
      dot: [
        ['start', '<b>Tap a pale square to walk.</b> They sleep until you come close.'],
        ['wake', '<b>Play a card on them.</b> You have {breath} breath a turn.'],
        ['boss', '<b>That is the boss.</b> Beat him and the map is won.']
      ]
    },
    {
      packs: 1,
      sets: [['husk', 'husk', 'husk']],
      L: 1.1,
      B: 1.15,
      bx: 1.2,
      boss: 11,
      see: 'guard',
      les: ['Guard', 'Let it take a whole blow'],
      dot: [['wake', '<b>{guard} gives you Guard.</b> Blows take it before your life.']]
    },
    {
      packs: 2,
      sets: [
        ['husk', 'archer', 'husk'],
        ['skitter', 'skitter', 'skitter', 'husk']
      ],
      L: 1.25,
      B: 1.35,
      bx: 0.9,
      boss: 4,
      see: 'walk',
      odd: 1,
      les: ['Step first', 'Walk your free square, then play a card'],
      dot: [['wake', '<b>Step first: one square is free.</b> After a card, steps cost breath.']]
    },
    {
      packs: 2,
      sets: [
        ['acolyte', 'husk', 'husk'],
        ['hound', 'husk', 'husk']
      ],
      L: 1.3,
      B: 1.5,
      bx: 0.95,
      boss: 0,
      see: 'lit',
      odd: 1,
      les: ['Who is lit', 'He will hit you. Make him miss'],
      dot: [['wake', '<b>Whoever is lit will hit you.</b> The dim ones will not, this turn.']]
    },
    {
      packs: 2,
      sets: [
        ['crab', 'hound', 'husk'],
        ['hound', 'hound', 'husk']
      ],
      L: 1.35,
      B: 1.55,
      bx: 1,
      boss: 2,
      see: 'sig',
      les: {
        reaver: 'Borrow a breath, then kill to wipe the mark',
        stalker: 'Hide a card, then play it from behind',
        pyre: 'Let one die burning next to another',
        storm: 'Stand a rod. End the turn without Thunder',
        binder: 'Raise one where a Tidehound fell'
      },
      or: { cls: 'storm', see: 'third', les: ['Thunder', 'Play three cards in one turn'], dot: [] },
      dot: []
    },
    {
      packs: 2,
      sets: [
        ['lamplighter', 'husk', 'husk'],
        ['crab', 'archer', 'husk']
      ],
      L: 1.4,
      B: 1.6,
      bx: 1,
      boss: 1,
      see: 'turn',
      odd: 1,
      les: ['Shove or turn', 'Shove, drag or lure one, or turn the boss'],
      dot: [
        ['wake', '<b>Put them where you want them.</b> Their blows hit each other too.'],
        ['boss', '<b>Shoves, drags and lights turn a boss.</b> The blow turns too.']
      ],
      or: {
        see: 'behind',
        les: ['From behind', 'Hit somebody in the back. Sleepers count'],
        dot: [['wake', '<b>From behind, every hit is double.</b> They turn when they act.']]
      }
    }
  ]);
  const NEW = (E.NEW = { reaver: 'acolyte', pyre: 'archer', storm: 'crab', stalker: 'acolyte', binder: 'crab' });
  // ================= from a chart to a map =================
  const hash = s => {
    let n = 7;
    for (const c of String(s)) n = (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0;
    return n;
  };
  E.strength = c => c.t + c.m.reduce((a, k) => a + (CHARTMOD[k]?.s || 0), 0);
  const worth_ = (E.worth = c => c.m.reduce((a, k) => a + (CHARTMOD[k]?.s || 0) * 2, 0)); // what its dangers pay, in half tiers
  // the kind of ground a chart lies on (SHORE.LANDS), by its number k, so that a chart always has the same. What a kind says of itself has to be true: there are no kegs and shallows on tier 1 and no oil before tier 3 (SHORE.plain). les: a first map, where the ground is plain
  const lands = (E.lands = t => SHORE.LANDK.filter(q => (t < 2 ? ['streets', 'yards'].includes(q) : t < 3 ? q !== 'wharf' : 1))),
    landOf = (t, k, les) => (les ? (FIRST.indexOf(les) % 2 ? 'streets' : 'yards') : (L => L[(k >>> 13) % L.length])(lands(t))),
    numOf = (h, c) => hash(c.free ? c.cid + h.st.maps : c.cid + c.id),
    lesOf = (h, c) => (!c.r && c.t < 3 && h.st.maps < FIRST.length && ATL[c.cid] && !ATL[c.cid].g ? FIRST[h.st.maps] : null);
  // the same for whoever only wants to name it: '' on a first map
  E.landName = (h, c) => (lesOf(h, c) ? '' : SHORE.LANDS[landOf(c.t, numOf(h, c))].n);
  // set: { chart, lures, course }. The map is what `new Run(h, map)` takes, and what settle() reads afterwards
  E.build = (h, set) => {
    const c = set.chart,
      n = ATL[c.cid],
      t = c.t,
      sum = E.sSum(h),
      lures = c.free || sum.nolure ? [] : [...new Set((set.lures || []).filter(l => has(LURE, l)))],
      fx = { ...sum };
    for (const l of lures) put(fx, LURE[l].fx);
    const M = c.m.filter(k => has(CHARTMOD, k)).map(k => CHARTMOD[k]),
      skip = new Set([...M].sort((a, b) => a.s - b.s || a.i - b.i).slice(0, sum.modskip || 0)),
      live = M.filter(m => !skip.has(m)),
      harder = fx.harder && !c.free ? 1 : 0,
      s = t + harder + live.reduce((a, m) => a + m.s, 0),
      mine = Math.round(GEAR.might(h) * 10) / 10,
      weak = mine - s >= 2.5,
      dn = worth_(c) * (1 + (fx.modpay || 0) / 100);
    const k = numOf(h, c),
      les = lesOf(h, c),
      b = les ? les.boss : c.cid === 'harbour' ? 9 : n.boss,
      B = BOSSES[b],
      g = n?.g || (c.cid === 'harbour' ? 2 : 0),
      early = !les && h.st.maps < FIRST.length ? 1 : 0, // a harder chart on one of the first maps: no captains, no side room, plain ground
      fork = !les && !early && t > 2 && (fx.forksure || k % 100 < T.fork + (fx.fork || 0)) ? 1 : 0;
    const m = {
      id: c.cid,
      n: E.chartName(c),
      place: n?.n || SPN[c.cid],
      ep: n ? EPI[n.i] : HARBOURMASTER.ep,
      tier: t,
      bio: n ? n.bio : HARBOURMASTER.bio,
      bossN: b,
      boss: B.art,
      bossName: B.n,
      g,
      s,
      weak: weak && !les ? 1 : 0,
      rival: !les && !weak && t >= 5 && (k >> 4) % 100 < (T.rival ?? 10) ? ['r_ferryman', 'r_widow', 'r_diver', 'r_twins', 'r_magistrate', 'r_boy'][(k >> 9) % 6] : null,
      early,
      packs: les ? les.packs : weak ? 1 + ((k >>> 8) % 2) : 2 + ((k >>> 8) % 100 < T.three ? 1 : 0),
      fork,
      land: landOf(t, k, les),
      danger: Object.fromEntries(live.map(m => [m.id, 1])),
      rules: { ...Object.fromEntries(live.filter(m => m.rule).map(m => [m.rule, 1])), ...(c.kp && RULES[c.kp]?.pw ? { [c.kp]: 1 } : {}) },
      aim: les || typeof AIMS === 'undefined' ? null : AIMS.of(c, k),
      spoil: !les && h.st.maps >= 2 ? h.cls : null,
      who: c.who && FOES[c.who] ? c.who : null,
      /* a mission's chart says who runs */ dng: c.m.slice(),
      dn,
      up: harder,
      odd: (1 + (fx.odd || 0) / 100) * (1 + 0.1 * dn),
      kin: B.u,
      pay: (c.free ? 0.5 : 1) * (1 + (fx.salt || 0) / 100),
      xp: c.free ? 0.7 : 1,
      free: c.free ? 1 : 0,
      rig: fx.rig ? 1 : 0,
      chestx: (fx.chest || 0) / 100,
      chestember: fx.chestember ? 1 : 0,
      stock: {
        bossi: (fx.bossi || 0) / 100,
        /* a chart as strong as you are, or stronger, is sure to have something to wear on it. Run.spoils sees to it that you come home with it */
        sure: fx.bosssure || les || (!c.free && s >= mine) ? 1 : 0,
        ember: 1 + (fx.embers || 0) / 100,
        fine: (fx.emberfine || 0) / 100,
        pair: (fx.emberpair || 0) / 100,
        nogear: fx.nogear ? 1 : 0,
        half: c.free ? 1 : 0
      },
      sum: fx,
      chart: { ...c, m: c.m.slice() },
      lures,
      course: set.course ?? null
    };
    if (harder) {
      m.L = SHORE.life(t + 1);
      m.B = SHORE.blow(t + 1);
    }
    if (les)
      Object.assign(m, {
        /* from the third map on one body in the second pack is somebody the class would rather not meet */
        sets: les.sets.map((k, i) => ({ n: '', t: 1, k: les.odd && i ? [...k.slice(0, -1), NEW[h.cls] || k[k.length - 1]] : k })),
        L: SHORE.life(t) * les.L,
        B: SHORE.blow(t) * les.B,
        bossx: les.bx,
        wave: 0,
        see: les.see,
        dot: les.dot,
        les: Array.isArray(les.les) ? les.les : [SIGS[h.cls].n, les.les[h.cls]],
        or: les.or && (!les.or.cls || les.or.cls === h.cls) ? les.or : null
      });
    if (typeof PEOPLE !== 'undefined') PEOPLE.mark(h, m, k); // who is in danger there: m.soul, or who is among the drowned: m.ghost
    return m;
  };
  // everything the harbour shows about a chart, read off the map it would be
  E.chartInfo = (h, c, lures = []) => {
    const map = E.build(h, { chart: c, lures }),
      S = map.stock,
      k = map.free ? 0.5 : 1,
      pc = p => Math.round(Math.min(1, Math.max(0, p)) * 100),
      P = GEAR.PAY,
      boss = S.sure ? 1 : ((map.tier <= 4 ? P.early : P.boss) + map.dn * 0.1 + S.bossi) * k,
      ember = (P.ember + map.dn * 0.15) * S.ember * k,
      L = letterOdds(h, map),
      warn = [];
    if (!c.free && c.m.some(i => h.avoid.includes(i))) warn.push(SAY.warn.avoid);
    if (map.tier > (h.maxTier || 1) + 2 && h.st.maps) warn.push(SAY.warn.deep.replace('{n}', map.tier - h.maxTier));
    return {
      map,
      aim: map.aim,
      tier: map.tier,
      s: map.s,
      danger: Math.min(5, Math.round(2 * (map.s - map.tier))),
      mods: c.m.filter(i => has(CHARTMOD, i)).map(i => ({ ...CHARTMOD[i], i, text: CHARTMOD[i].t, off: !map.danger[i], avoid: h.avoid.includes(i) })),
      packs: map.packs,
      fork: map.fork,
      /* on a first map nothing is said about the ground yet */
      land: map.land,
      landName: map.les ? '' : SHORE.LANDS[map.land].n,
      landText: map.les ? '' : SHORE.LANDS[map.land].d,
      boss: map.bossN,
      bossN: map.bossName,
      bio: map.bio,
      salt: Math.round(GEAR.salt(map.tier, map.dn) * map.pay),
      item: pc(boss),
      ember: pc(ember),
      named: pc(Math.min(1, boss * P.rare * 1.5 * map.odd)),
      rig: map.rig || (GEAR.rigPlaces(h.lvl) && (h.st.maps + 1) % P.rig === 0) ? 1 : 0,
      letters: L,
      warn,
      free: map.free,
      kin: (map.kin || []).map(n => Object.values(GEAR.NAMED).find(u => u.n === n)).filter(u => u && GEAR.forWhom(u, h.cls) && u.t <= map.tier + 1)
    };
  };
  E.why = '';
  // uses the chart and its lures up and gives the map, or null (EG.why says why)
  E.launch = (h, set) => {
    const c = set.chart;
    E.why = '';
    if (!c || !(ATL[c.cid] || SPN[c.cid])) return ((E.why = 'There is no such chart.'), null);
    if (!c.free) for (const k in keyCost(c)) if (!(h.keys[k] > 0)) return ((E.why = `You need the ${keyName(k)}.`), null);
    if (c.free && !(h.done[c.cid] || isOpen(h, c.cid))) return ((E.why = 'You have not opened this place.'), null);
    if (!c.free && !keyCost(c).g0 && !keyCost(c).inv && !h.charts.some(x => x.id === c.id)) return ((E.why = 'You no longer have that chart.'), null);
    const lures = c.free ? [] : [...new Set((set.lures || []).filter(l => h.lures[l] > 0))].slice(0, E.slots(h)),
      map = E.build(h, { ...set, lures });
    if (!c.free) {
      h.charts = h.charts.filter(x => x.id !== c.id);
      const k = keyCost(c);
      for (const i in k) h.keys[i] -= k[i];
      for (const l of map.lures) addN(h.lures, l, -1);
    }
    return map;
  };

  // ================= letters: one map in two that is won, one at a time =================
  const lettersOn = map => LETTERS.filter(l => l.src.includes(map.id) && l.min <= map.tier),
    strays = map => LETTERS.filter(l => l.min <= map.tier && !l.src.includes(map.id));
  const letterP = map => Math.min(1, (T.letter / 100) * (1 + (map.sum.letters || 0) / 100) * (map.free ? 0.5 : 1)),
    ownP = map => (lettersOn(map).length ? Math.min(1, (T.own + (map.sum.ownpost || 0)) / 100) : 0);
  const letterOdds = (h, map) => {
    const O = lettersOn(map),
      w = O.reduce((a, l) => a + l.w, 0),
      p = letterP(map) * ownP(map);
    return O.map(L => ({ L, have: h.letters[L.id] || 0, need: L.need, pct: Math.round(((p * L.w) / w) * 100) })).sort((a, b) => b.pct - a.pct);
  };

  // ================= after a map: engine.js settle() has done the character, this does the harbour =================
  E.settle = (h, C, res) => {
    const M = C.map,
      S = M.sum || {},
      note = s => res.notes.push(s);
    Object.assign(res, { charts: [], lures: {}, letters: {}, keys: {}, nearly: [] });
    if (res.won) {
      if (!M.aim) h.ledger.b[M.bossN] = (h.ledger.b[M.bossN] || 0) + 1;
      const got = c => {
        if (h.charts.length < CAPC) h.charts.push(c);
        else {
          const lo = loose(h).reduce((a, b) => (E.saltOf({ k: 'chart', c: b }, h) < E.saltOf({ k: 'chart', c: a }, h) ? b : a)),
            v = E.saltOf({ k: 'chart', c: lo }, h);
          h.charts[h.charts.indexOf(lo)] = c;
          h.dust += v;
          note(`You can hold no more charts. ${E.chartName(lo)} was sold for ${v} salt.`);
        }
        res.charts.push(c);
      };
      // a boss leaves one chart, usually a tier deeper. The first ones lead on along the arms of the sea chart
      const x = rng() * 100,
        up = x < T.up ? 1 : x < T.up + T.same ? 0 : -1,
        t = M.tier + up + (hit(S.chartup || 0) ? 1 : 0),
        ease = h.st.maps < 6 ? Math.min(t, 1 + Math.floor(h.st.maps / 3)) : t;
      if (S.chartsame && ATL[M.id] && !ATL[M.id].g) got(E.dropChart(h, M, M.tier + 1, { same: 1 }));
      else {
        if (!M.free || hit(50)) got(E.dropChart(h, M, ease));
        if (!M.free && hit(T.two * (1 + (S.charts || 0) / 100) + Math.min(0, S.charts || 0) / 4)) got(E.dropChart(h, M, ease));
      }
      if (rng() < letterP(M)) {
        const O = lettersOn(M),
          P = O.length && rng() < ownP(M) ? O : strays(M);
        if (P.length) {
          const l = wpick(P, l => l.w),
            n = hit(S.letterpair || 0) ? 2 : 1,
            was = h.letters[l.id] || 0;
          addN(h.letters, l.id, n);
          addN(h.ledger.n, 'letter', n);
          h.ledger.l[l.id] ??= 0;
          res.letters[l.id] = n;
          if (Math.floor((was + n) / l.need) > Math.floor(was / l.need))
            note(
              `You have every letter from ${the(l.n)}. Trade them in for ${l.rw.k === 'cur' || l.rw.k === 'lures' || l.rw.k === 'rig' ? 'what they are worth' : 'the item'}.`
            );
        }
      }
      if (h.st.maps > 3 && !M.free && hit(T.lure * (1 + (S.lures || 0) / 100))) {
        const l = anyLure().id;
        addN(h.lures, l);
        addN(h.ledger.n, 'lure');
        res.lures[l] = 1;
      }
      if (SEALS.includes(M.id) && (!M.free || hit(T.seal))) {
        h.keys[M.id]++;
        res.keys[M.id] = 1;
      }
      if (M.tier >= INVITE.minTier && h.invd && !M.free && hit(INVITE.pct)) {
        h.keys.inv++;
        res.keys.inv = 1;
      }
      if (M.dng?.length > 1 && M.tier >= ROUGH_T && ATL[M.id] && !ATL[M.id].g && !h.rough[M.id]) {
        h.rough[M.id] = 1;
        res.rough = 1;
        const n = Object.keys(h.rough).length;
        note(
          `${n === 1 ? 'Your first Rough mark, for winning' : 'A Rough mark, for winning'} ${the(ATL[M.id].n)} with two dangers or more. ${n % 2 ? 'One more gives a Soundings point.' : 'That makes two more: a Soundings point.'}`
        );
        if (!h.invd && n >= INVITE.need) {
          h.invd = 1;
          h.keys.inv++;
          res.keys.inv = (res.keys.inv || 0) + 1;
          note('You have an Invitation to the Harbourmaster.');
        }
      }
      if (M.chart?.sail && typeof DOWN !== 'undefined') {
        const s = DOWN.sailed(h, M);
        if (s) note(s);
      }
      if (res.first) note('A new place: a Soundings point.');
      if (M.id === 'tide' && res.first) note('You beat the Gravetide. The lamps under the marsh are still lit.');
      for (const p of h.plans) trim(h, p);
    }
    // nobody new runs out of paper: a chart lost in the first maps comes back
    if (!res.won && h.st.maps < FIRST.length && !M.free && M.chart?.id && !h.charts.some(c => c.id === M.chart.id)) h.charts.unshift({ ...M.chart });
    const e = { cid: M.id, n: M.n, t: M.tier, won: res.won ? 1 : 0, total: res.salt, turns: res.turns, course: M.course, at: h.st.maps, ...(M.left ? { left: 1 } : {}) };
    h.log.unshift(e);
    h.log.length = Math.min(40, h.log.length);
    const K = M.course != null ? h.courses[M.course] : null;
    if (K) {
      const s = (K.st ??= { runs: 0, won: 0, turns: 0 });
      s.runs++;
      s.won += e.won;
      s.turns += e.turns;
    }
    res.nearly = E.nearly(h).slice(0, 3);
    return res;
  };
  const anyLure = () => wpick(LURES, l => l.w);

  // ================= salt: what things are worth =================
  // what somebody gives you for it. x: { k, id, n } or { k: 'chart', c } or { k: 'item', it }
  E.saltOf = (x, h) => {
    if (!x || (x.k === 'chart' && (x.c || x).ms)) return 0;
    /* a mission's chart comes back when it is asked for, so nobody buys it */ if (x.k === 'item' || x.it) return GEAR.sell(x.it);
    const p = h ? pays(h) : 12,
      q =
        x.k === 'chart'
          ? GEAR.salt((x.c || x).t, E.worth(x.c || x)) * PRICE.chart
          : x.k === 'cur'
            ? p * PRICE.cur[x.id]
            : x.k === 'letter'
              ? p * PRICE.letter * (LETTER[x.id].w < 1 ? 4 : 1)
              : p * (PRICE[x.k] || 1);
    return Math.max(1, Math.round(q * PRICE.sell * (x.n || 1)));
  };
  const loose = h => {
    const L = h.charts.filter(c => !h.fav.includes(c.cid) && !c.ms);
    return L.length ? L : h.charts;
  };
  E.sell = (h, refs) => {
    let salt = 0,
      n = 0;
    for (const r of [].concat(refs)) {
      if (r.k === 'item') {
        const i = h.bag.findIndex(x => String(x.id) === String(r.id));
        if (i < 0 || h.bag[i].r === 4) continue;
        salt += GEAR.sell(h.bag[i]);
        h.bag.splice(i, 1);
        n++;
      } else if (r.k === 'chart') {
        const i = h.charts.findIndex(x => String(x.id) === String(r.id));
        if (i < 0 || h.charts[i].ms) continue;
        salt += E.saltOf({ k: 'chart', c: h.charts[i] }, h);
        h.charts.splice(i, 1);
        n++;
      } else {
        const o = { lure: h.lures, letter: h.letters, cur: h.cur }[r.k],
          q = Math.min(o?.[r.id] || 0, Math.max(1, Math.floor(r.n || 1)));
        if (!(q > 0)) continue;
        salt += E.saltOf({ k: r.k, id: r.id, n: q }, h);
        o[r.id] -= q;
        if (r.k !== 'cur' && !o[r.id]) delete o[r.id];
        n += q;
      }
    }
    h.dust += salt;
    return { ok: n > 0, salt, n, why: n ? '' : 'There is nothing to sell.' };
  };

  // ================= the Market =================
  const offerOK = (E.offerOK = o =>
    !!o &&
    typeof o === 'object' &&
    Number.isFinite(o.price) &&
    (o.k === 'item'
      ? !!o.it && typeof o.it === 'object' && !!GEAR.mendItem(o.it)
      : o.k === 'rig'
        ? has(RIGS, o.id)
        : o.k === 'chart'
          ? chartOK(o.c) && Array.isArray(o.c.m)
          : o.k === 'cur'
            ? has(CUR, o.id)
            : o.k === 'lure'
              ? has(LURE, o.id)
              : o.k === 'letter'
                ? !o.id || has(LETTER, o.id)
                : false));
  E.offerName = o =>
    o.k === 'item'
      ? GEAR.itemName(o.it)
      : o.k === 'rig'
        ? RIGS[o.id].n
        : o.k === 'chart'
          ? E.chartName(o.c) + ', tier ' + o.c.t
          : o.k === 'cur'
            ? CUR[o.id].n
            : o.k === 'lure'
              ? LURE[o.id].n
              : o.id
                ? 'A letter from ' + the(LETTER[o.id].n)
                : 'Pin a letter to see it here';
  const priceLetter = (h, o) => {
    o.id = h.pin;
    o.price = h.pin ? Math.round(pays(h) * PRICE.letter * (LETTER[h.pin].w < 1 ? 6 : 1)) : 0;
  };
  E.restockIn = h => (h.market ? Math.max(0, MARKET.restock - (h.st.maps - h.market.at)) : 0);
  E.market = h => {
    if (h.market && h.st.maps - h.market.at < MARKET.restock) {
      /* what he has found since may have made a line worth nothing to him: another one in its place */ for (const o of h.market.offers) if (o.k === 'item' && !o.sold && o.it && GEAR.idle(h, o.it)) GEAR.reline(h, o.it);
      return h.market.offers;
    }
    const t = topT(h),
      p = pays(h),
      out = [],
      price = q => Math.max(1, Math.round(p * q)),
      kinds = GEAR.wants(h);
    for (const s of MARKET.stalls)
      for (let i = 0; i < s.n; i++) {
        const o = { k: s.k, who: s.who, sold: 0 };
        if (s.k === 'item') {
          o.it = GEAR.found(h.cls, t, { ...GEAR.mine(h), kind: kinds[i % kinds.length] });
          o.price = price(PRICE.item);
        }
        if (s.k === 'rig') {
          if (!GEAR.rigPlaces(h.lvl)) continue;
          const L = GEAR.rigChoice(h).filter(k => !out.some(x => x.id === k));
          if (!L.length) continue;
          o.id = L[0];
          o.price = price(PRICE.rig);
        }
        if (s.k === 'chart') {
          o.c = E.dropChart(
            h,
            {
              id:
                h.fav[i] ||
                pick(
                  Object.keys(h.done)
                    .filter(k => ATL[k] && !ATL[k].g)
                    .concat('m0')
                ),
              tier: t
            },
            Math.max(1, t - i)
          );
          o.price = Math.max(1, Math.round(GEAR.salt(o.c.t, E.worth(o.c)) * PRICE.chart));
        }
        if (s.k === 'cur') {
          o.id = pick(Object.keys(CUR).filter(k => !out.some(x => x.k === 'cur' && x.id === k)));
          o.price = price(PRICE.cur[o.id]);
        }
        if (s.k === 'lure') {
          o.id = wpick(
            LURES.filter(l => !out.some(x => x.id === l.id)),
            l => l.w
          ).id;
          o.price = price(PRICE.lure);
        }
        if (s.k === 'letter') {
          o.pinned = 1;
          priceLetter(h, o);
        }
        out.push(o);
      }
    h.market = { at: h.st.maps, offers: out, say: pick(MARKET.say) };
    return out;
  };
  E.buy = (h, i) => {
    const o = E.market(h)[i],
      no = why => ({ ok: false, why });
    if (!o || o.sold) return no('That offer has gone.');
    if (o.k === 'letter' && !o.id) return no('Pin a letter first.');
    if (h.dust < o.price) return no(SAY.warn.nosalt.replace('{n}', Math.ceil(o.price - h.dust)));
    if (o.k === 'item' && h.bag.length >= BAG) return no(SAY.warn.bag);
    if (o.k === 'chart' && h.charts.length >= CAPC) return no(SAY.warn.full);
    h.dust -= o.price;
    o.sold = 1;
    let item = null;
    if (o.k === 'item') {
      item = o.it;
      item.nw = 1;
      h.bag.push(item);
      o.it = JSON.parse(JSON.stringify(item));
    }
    if (o.k === 'rig') h.rigbag[o.id] = (h.rigbag[o.id] || 0) + 1;
    if (o.k === 'chart') h.charts.push({ ...o.c, id: nextId() });
    if (o.k === 'cur') addN(h.cur, o.id);
    if (o.k === 'lure') addN(h.lures, o.id);
    if (o.k === 'letter') {
      addN(h.letters, o.id);
      h.ledger.l[o.id] ??= 0;
    }
    return { ok: true, why: '', item, offer: o };
  };

  // ================= letters handed in =================
  // What a set pays this character, and nothing else: the page says it with these words and handIn gives it from this list. A Named item made for another class is no use to him, so his class has one of its own for that set, always the same one.
  // -> { k, us (Named items it is drawn from), i (Kept), slot, lines (lines about cards he plays), id, n (how many), rigs, more (embers in place of rigs he has no use for), n (words), d (what it does) }
  const OWN = {},
    ownPay = cls => {
      if (OWN[cls]) return OWN[cls];
      const o = (OWN[cls] = {}),
        N = GEAR.NAMED,
        ok = u => GEAR.forWhom(N[u], cls),
        used = new Set(LETTERS.flatMap(l => l.rw.us || []).filter(ok));
      for (const l of LETTERS) {
        if (l.rw.k !== 'named') continue;
        const us = l.rw.us.filter(ok);
        if (us.length) {
          o[l.id] = us;
          continue;
        }
        const w = N[l.rw.us[0]],
          kd = n => GEAR.BASE[n.b][1],
          far = n => Math.abs(n.t - w.t) + (kd(n) === kd(w) ? 0 : 2) + (used.has(n.i) ? 50 : 0),
          b = Object.values(N)
            .filter(n => ok(n.i) && n.cls)
            .sort((a, b) => far(a) - far(b) || a.i - b.i)[0];
        used.add(b.i);
        o[l.id] = [b.i];
      }
      return o;
    };
  E.payFor = (cls, l) => (l.rw.k === 'named' ? ownPay(cls)[l.id] : null);
  E.pays = (h, l) => {
    const r = l.rw,
      k = r.k,
      c = r.n || 1,
      P = { k, id: r.id, count: c, d: '' },
      say = (n, d = '') => Object.assign(P, { n, d });
    if (k === 'named') {
      const own = GEAR.owned(h),
        us = E.payFor(h.cls, l),
        nw = us.filter(u => !own.has('u' + u));
      P.us = nw.length ? nw : us;
      const s = P.us.map(u => GEAR.NAMED[u].n);
      return say(s.length > 1 ? `One of ${s.slice(0, -1).join(', ')} or ${s[s.length - 1]}` : s[0]);
    }
    if (k === 'kept') {
      P.i = r.i;
      return say(rewardText(r));
    }
    if (k === 'found') {
      P.slot = r.slot;
      P.lines = GEAR.linePool(h.cls, 'rule').filter(q => h.deck.includes(GEAR.PATCH[q].card) && GEAR.helps(h, q));
      const s = `${/^(gloves|boots)$/.test(r.slot) ? 'Found' : 'A Found'} ${GEAR.SLOT[r.slot === 'ring' ? 'ring1' : r.slot]?.[0].toLowerCase() || r.slot}`;
      return say(P.lines.length ? `${s} that changes one of your cards` : s, 'Its amounts are the best a found item can have.');
    }
    if (k === 'rig') {
      const can = Object.keys(RIGS).filter(q => (h.rigbag[q] || 0) < 2 && h.deck.some(d => d && RIGS[q].ok(CARDS[d]))).length;
      P.rigs = Math.min(c, can);
      P.more = c - P.rigs;
      const L = [];
      if (P.rigs) L.push(P.rigs > 1 ? `${P.rigs} rigs that fit your cards` : 'A rig that fits your cards');
      if (P.more) L.push(P.more > 1 ? `${P.more} Rising Embers` : 'a Rising Ember');
      return say(L.join(' and ').replace(/^a /, 'A '), P.rigs ? 'A rig changes how one card lands.' : GEAR.EMBER.zenith.d);
    }
    if (k === 'cur') return say(rewardText(r), GEAR.EMBER[r.id].d);
    if (k === 'lures') return say(rewardText(r), `${c > 1 ? 'Lures, one for each map' : 'A lure, for one map'}. ${LURE[r.id].d}`);
    return say(rewardText(r), 'Together they open the Gravetide.');
  };
  E.letterOf = id => LETTER[id] || null;
  E.pin = (h, id) => {
    h.pin = h.pin === id || !LETTER[id] ? null : id;
    for (const o of h.market?.offers || []) if (o.pinned && !o.sold) priceLetter(h, o);
    return h.pin;
  };
  E.handIn = (h, id) => {
    const L = LETTER[id];
    if (!L) return { ok: false, why: 'No such letter.' };
    if ((h.letters[id] || 0) < L.need) return { ok: false, why: `${L.need - (h.letters[id] || 0)} more to go.` };
    const r = E.pays(h, L),
      t = topT(h),
      gear = ['named', 'found', 'kept'].includes(r.k),
      says = r.n;
    if (gear && h.bag.length >= BAG) return { ok: false, why: SAY.warn.bag };
    addN(h.letters, id, -L.need);
    addN(h.ledger.l, id);
    const W = { kind: r.k, n: r.count };
    let it = null;
    if (r.k === 'named') {
      it = GEAR.fit(h, GEAR.named(pick(r.us), t));
      addN(h.ledger.u, it.u);
      h.dry = 0;
    }
    if (r.k === 'kept') {
      it = GEAR.fit(h, GEAR.kept(r.i, t));
      addN(h.ledger.k, r.i);
    }
    if (r.k === 'found') {
      const deck = r.lines;
      it = GEAR.found(h.cls, Math.max(4, t), { ...GEAR.mine(h), kind: r.slot });
      it.roll = 1.12;
      if (deck.length) it.l = [...it.l.filter(k => !GEAR.PATCH[k]), pick(deck)];
    }
    if (r.k === 'cur') {
      addN(h.cur, r.id, r.count);
      W.cur = r.id;
    }
    if (r.k === 'lures') {
      addN(h.lures, r.id, r.count);
      W.lures = r.id;
    }
    if (r.k === 'rig') {
      W.rigs = GEAR.rigChoice(h).slice(0, r.rigs);
      for (const k of W.rigs) h.rigbag[k] = (h.rigbag[k] || 0) + 1;
      if (r.more) {
        addN(h.cur, 'zenith', r.more);
        W.more = r.more;
      }
    }
    if (r.k === 'key') {
      for (const k of SEALS) h.keys[k]++;
      W.key = 'seals';
    }
    if (it) {
      it.nw = 1;
      h.bag.push(it);
      W.item = it;
    }
    return { ok: true, why: '', reward: W, line: pick(SAY.letterIn), text: says };
  };

  // ================= saved setups =================
  E.saveCourse = (h, c) => {
    const x = {
      n: c.n || pick(COURSENAMES.filter(n => !h.courses.some(k => k.n === n)).concat('Setup')),
      cid: c.cid || c.chart?.cid,
      t: c.t ?? c.chart?.t,
      r: c.r ?? c.chart?.r ?? 0,
      free: c.free ?? c.chart?.free ?? 0,
      lures: (c.lures || []).filter(Boolean),
      avoid: (c.avoid || h.avoid).slice(),
      plan: c.plan ?? h.plan,
      st: { runs: 0, won: 0, turns: 0 }
    };
    if (!ATL[x.cid]) return { ok: false, why: 'Pick a chart first.' };
    if (c.i != null && h.courses[c.i]) {
      x.st = h.courses[c.i].st;
      h.courses[c.i] = x;
      return { ok: true, i: c.i };
    }
    if (h.courses.length >= 12) return { ok: false, why: 'You have 12 saved setups. Delete one first.' };
    h.courses.push(x);
    return { ok: true, i: h.courses.length - 1 };
  };
  E.dropCourse = (h, i) => {
    h.courses.splice(i, 1);
    for (const e of h.log)
      if (e.course === i) e.course = null;
      else if (e.course > i) e.course--;
  };
  E.courseStats = (h, i) => {
    const s = h.courses[i]?.st;
    return s?.runs ? { runs: s.runs, won: s.won, turns: Math.round(s.turns / s.runs) } : null;
  };
  // builds the setup again from what you own, rolling the chart if it was a rolled one. It does not set out
  E.runCourse = (h, i) => {
    const K = h.courses[i],
      missing = [];
    if (!K) return { ok: false, missing: [{ k: 'course', text: 'That setup has gone.' }], setup: null };
    const S = o => ({ chart: o, lures: K.lures.filter(l => h.lures[l] > 0), course: i });
    if (K.plan !== h.plan) E.plan(h, K.plan);
    for (const l of K.lures) if (!(h.lures[l] > 0)) missing.push({ k: 'lure', id: l, text: LURE[l].n });
    if (K.lures.length > E.slots(h)) missing.push({ k: 'slot', text: `Only ${E.slots(h)} lures can be set.` });
    if (K.free) return { ok: !missing.length, missing, setup: S(E.freeRun(h, K.cid)) };
    if (K.cid === 'tide') {
      const k = E.keyCharts(h)[0];
      if (!k.ok) missing.push({ k: 'key', text: k.why });
      return { ok: !missing.length, missing, setup: S(k) };
    }
    const fit = h.charts.filter(c => c.cid === K.cid && c.t === K.t),
      clean = c => c.r >= K.r && !c.m.some(m => K.avoid.includes(m)),
      c = fit.find(clean) || fit[0];
    if (!c) {
      missing.unshift({ k: 'chart', id: K.cid, t: K.t, text: `${ATL[K.cid].n}, tier ${K.t}` });
      return { ok: false, missing, setup: null };
    }
    const spent = {};
    if (!missing.length && K.r === 2 && !clean(c)) {
      const r = E.rollSafe(h, c, K.avoid);
      put(spent, r.spent);
      if (!r.ok) missing.push({ k: 'cur', text: r.why });
    }
    return { ok: !missing.length, missing, setup: S(c), spent };
  };

  // ================= the Collection, and what is nearly there =================
  E.ledger = h => {
    const L = h.ledger,
      it = o => ({ got: 0, count: 0, src: [], art: '', ...o }),
      boss = n => BOSSES.filter(b => b.u?.includes(n)).map(b => b.n),
      from = f => LETTERS.filter(f).map(l => `${l.need} letters from ${the(l.n)}`);
    return [
      {
        k: 'u',
        n: SAY.ledger.u,
        items: Object.values(GEAR.NAMED)
          .filter(u => GEAR.forWhom(u, h.cls) || L.u[u.i])
          .sort((a, b) => a.t - b.t || a.i - b.i)
          .map(u =>
            it({
              id: u.i,
              n: u.n,
              t: u.t,
              got: L.u[u.i] ? 1 : 0,
              count: L.u[u.i] || 0,
              src: [...boss(u.n), ...from(l => E.payFor(h.cls, l)?.includes(u.i)), `Any map from tier ${Math.max(1, u.t - 1)}`],
              art: 'item/u' + u.i
            })
          )
      },
      {
        k: 'k',
        n: SAY.ledger.k,
        items: GEAR.KEPT_.map((k, i) =>
          it({
            id: i,
            n: k.n,
            got: L.k[i] ? 1 : 0,
            count: L.k[i] || 0,
            src: [...from(l => l.rw.k === 'kept' && l.rw.i === i), `Any map from tier ${GEAR.PAY.keptT}, seldom`],
            art: 'item/k' + i
          })
        )
      },
      {
        k: 'l',
        n: SAY.ledger.l,
        items: LETTERS.map(l =>
          it({
            id: l.id,
            n: l.n,
            lost: l.lost,
            got: L.l[l.id] != null || h.letters[l.id] ? 1 : 0,
            count: L.l[l.id] || 0,
            have: h.letters[l.id] || 0,
            need: l.need,
            src: l.src.map(k => ATL[k]?.n || k),
            art: 'letter/' + l.id
          })
        )
      },
      {
        k: 'b',
        n: SAY.ledger.b,
        items: BOSSES.map((b, i) =>
          it({
            id: i,
            n: b.n,
            got: L.b[i] ? 1 : 0,
            count: L.b[i] || 0,
            src: i === 9 ? [HARBOURMASTER.place] : ATLAS.filter(n => n.boss === i).map(n => n.n),
            art: 'mon/' + b.art
          })
        )
      }
    ];
  };
  E.nearly = h => {
    const L = [],
      add = (n, have, need, art, go) => {
        if (need > 0) L.push({ n, have: Math.min(have, need), need, art, go, done: have >= need });
      },
      rough = Object.keys(h.rough).length,
      seals = SEALS.filter(g => h.keys[g] > 0).length;
    for (const k in h.letters) add(`Letters from ${the(LETTER[k].n).split(',')[0]}`, h.letters[k], LETTER[k].need, 'letter/' + k, 'letters');
    if (seals || SEALS.some(g => h.done[g])) add('The Gravetide: Seals', seals, 3, 'item/x_seal0', 'keys');
    if (!h.invd && rough) add("The Harbourmaster's Invitation: Rough marks", rough, INVITE.need, 'item/x_invite', 'chart');
    if (GEAR.rigPlaces(h.lvl)) add('The next rig', h.st.maps % GEAR.PAY.rig, GEAR.PAY.rig, '', 'chart');
    add('A Named item, at the latest', h.dry, GEAR.PAY.dry, '', 'chart');
    if (h.lvl < GEAR.CAP) add('Level ' + (h.lvl + 1), Math.floor(h.xp), xpNeed(h.lvl), '', 'hero');
    const c = T.slots.find(s => s > topT(h));
    if (c) add('Another lure: tier ' + c, topT(h), c, '', 'chart');
    return L.sort((a, b) => b.have / b.need - a.have / a.need).slice(0, 5);
  };
  return E;
})();
if (typeof module !== 'undefined') {
  globalThis.EG = EG;
  module.exports = { EG };
}
