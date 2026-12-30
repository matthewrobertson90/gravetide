'use strict';
// GRAVETIDE 10, since 14.0 the road: charts, the three gates, the Gravetide, Hob, the Harbourmaster, and only then a deeper landing. It alone says what is next. The open shore and the way down never ask for anything, so nothing out there is ever named by it as a step. The ladder also shows the two corners and the bell, because of their weight. No screen in here. Loaded after down.js. Why: studio/fourteen/ORDERS.md, part A
//   GOAL.rungs(h)  strongest first: { id, k (tier corner bell gate tide floor), S, n, who, st: beaten open sea (not yet), need (the tier to win first, 0 if none), say (what opens it), prize (in words, null once had), p, key }
//   GOAL.next(h, o)  { id, rung (the step on the road), S, chart, key, floor, train, short, why, say, btn, sub }. Always something that can be done now. train: the step itself is too much for him today, and chart is one he can win. o: { shore, rack } what the harbour shows already
//   GOAL.step(h)  the tier the road goes to next. GOAL.big(L)  of what the sea gives back, what deserves a page of its own. GOAL.back(L)  the same in words
if (typeof module !== 'undefined') Object.assign(globalThis, require('./down.js'), require('./engine.js'));
const GOAL = (() => {
  const X = {}, THE = new Set(['Wreck', 'Long Hide', 'Tar House', 'Eel Beds', 'Reed Gate', 'Kelp Racks', 'Flensing Yard', 'First Gate', 'Second Gate', 'Third Gate']), the = X.the = n => THE.has(n) ? 'the ' + n : String(n).replace(/^The /, 'the '), up = s => String(s).replace(/^./, c => c.toUpperCase()), and = X.and = L => L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1], win = t => `Win a tier ${t} chart`;
  const HOB = 12, foe = k => FOES[k]?.n || BOSS[k]?.n, bossOf = n => BOSSES[n.boss].n;
  X.best = h => h.st?.maps ? Math.min(16, OPEN.sea(h)) : 0;
  X.rungs = h => {
    const o = [], D = h.done || {}, best = X.best(h), left = m => m - (h.st?.maps || 0), maps = n => `Win ${n} more chart${n > 1 ? 's' : ''}`, put = q => o.push({ need: 0, say: '', prize: null, who: '', p: null, key: '', ...q }); // a shore opens after so many charts as well as by its tier
    for (let t = 1; t <= 16; t++) { const L = ATLAS.filter(n => n.tier === t && !n.g), b = L.find(n => D[n.id]) || L[t % 3], u = t > best ? OPEN.would(h, t) : []; put({ id: 't' + t, k: 'tier', S: t, n: `A tier ${t} chart`, who: L.map(n => n.n).join(', '), st: best >= t ? 'beaten' : 'open', bio: b.bio, pic: 'mon/' + BOSSES[b.boss].art, up: u }); }
    for (const p in OPEN.PLACES) { const P = OPEN.PLACES[p], on = OPEN.opens(h, p), all = OPEN.all(p); for (const k in all) { if (all[k][1] !== 3 && k !== 'N') continue; const need = OPEN.need(p, k), met = OPEN.met(h, p, k), dry = on && OPEN.dry(h, p, k), kd = k === 'N' ? 'bell' : 'corner'; put({ id: p + '.' + k, k: kd, p, key: k, S: all[k][2], n: all[k][0], who: kd === 'corner' ? foe(P.boss.id) : P.n, st: met ? 'beaten' : dry ? 'open' : 'sea', need: OPEN.sea(h) >= need ? 0 : need, say: dry || met ? '' : OPEN.sea(h) < need ? win(need) : maps(left(P.from)), prize: met ? null : OPEN.prize(p, k, h)?.n || null, bio: P.bio }); } }
    for (const g of ['g0', 'g1', 'g2', 'tide']) { const n = ATL[g], on = isOpen(h, g) || h.charts.some(c => c.cid === g); put({ id: g, k: g === 'tide' ? 'tide' : 'gate', key: g, S: n.tier, n: n.n, who: g === 'tide' ? 'The tide that took the town' : bossOf(n), st: D[g] ? 'beaten' : on ? 'open' : 'sea', say: D[g] || on ? '' : g === 'tide' ? 'Beat the three gates' : `Win ${ATL[n.adj[0]].n}, the last place on that arm`, prize: D[g] || g === 'tide' ? null : 'a Seal and a tree point', bio: n.bio, pic: 'mon/' + BOSSES[n.boss].art }); }
    put({ id: 'harbour', k: 'gate', key: 'harbour', S: HARBOURMASTER.tier, n: 'The Harbourmaster', who: HARBOURMASTER.d, st: h.ledger?.b?.[9] ? 'beaten' : h.keys.inv > 0 ? 'open' : 'sea', say: h.ledger?.b?.[9] || h.keys.inv > 0 ? '' : h.invd ? 'By Invitation. Bosses at tier 16 leave one now and then' : `By Invitation. Win ${INVITE.need} places with two dangers or more, from tier 6. You have ${Object.keys(h.rough || {}).length}`, bio: 5, pic: 'mon/b_harbour' });
    // the way down: Hob on his floor once the tide is beaten. A deeper landing only when nothing else in the game is left, so that the line never runs out
    {
      const dry = DOWN.opens(h), deep = DOWN.mark(h), told = deep >= HOB;
      if (D.tide || told) put({ id: 'f' + HOB, k: 'floor', S: DOWN.tier(HOB), n: 'Floor ' + HOB, floor: HOB, who: 'The way down', st: told ? 'beaten' : dry ? 'open' : 'sea', say: told || dry ? '' : maps(Math.max(1, left(10))), why: told ? '' : 'Somebody has to tell Hob.', bio: 8 });
      if (dry && told && D.tide && h.ledger?.b?.[9]) {
        const T = Math.max(DOWN.PRIZES.bell.at, (Math.floor(deep / DOWN.K.step) + 1) * DOWN.K.step);
        put({ id: 'f' + T, k: 'floor', S: DOWN.tier(T), n: 'Floor ' + T, floor: T, who: 'The way down', st: 'open', prize: 'bell bronze, and one of two Named items', bio: 8 });
      }
    }
    return o.sort((a, b) => b.S - a.S || (a.k === 'tier') - (b.k === 'tier') || (a.id < b.id ? 1 : -1));
  };
  // the chart to take for tier n: the lowest that will do, with the fewest dangers. Without one, the highest you hold, because the next tier comes from there
  X.chartFor = (h, n) => { const L = h.charts.filter(c => ATL[c.cid] && !ATL[c.cid].g), hi = L.filter(c => c.t >= n).sort((a, b) => a.t - b.t || a.m.length - b.m.length), lo = L.filter(c => c.t < n).sort((a, b) => b.t - a.t || a.m.length - b.m.length); return { c: hi[0] || lo[0] || null, up: !!hi[0] }; };
  // the tier the road goes to next: the one after his best. Whoever has grown far past that one need not walk every tier: Dot finds a chart nearer to his strength, three tiers on at most, or as far as it takes until it is no longer child's play. Not on the first maps, which teach
  const FAR = 1.5, LEAP = 3, FROM = 7, WEAK = 2.4;
  X.step = h => {
    const b = X.best(h), s = MIGHT.s(h);
    if (b >= 16) return 0;
    if ((h.st?.maps || 0) < FROM || s - (b + 1) < FAR) return b + 1;
    return Math.min(16, Math.floor(s), Math.max(b + LEAP, Math.ceil(s - FAR)));
  };
  // the chart that beat him last, if it was one that had a right to: a slip on something far beneath him changes nothing
  const lost = h => {
    const l = h.log?.[0];
    return l && !l.won && !(l.left && l.turns < 2) && l.t > MIGHT.s(h) - FAR ? l : null;
  };
  // the tier of a chart he can win: an even match, or the one below what has just beaten him. Never one that is child's play to him, however often he falls
  X.sure = h => { const l = lost(h), s = MIGHT.s(h); return Math.max(1, Math.min(16, Math.ceil(Math.round((s - WEAK) * 10) / 10)), Math.min(16, l ? Math.floor(s) : Math.round(s), (l?.t || 17) - 1)); };
  // past tier 16 the road runs along the arms of the sea chart to the three gates: the next place on the arm that is furthest along
  X.arm = h => {
    const D = h.done || {},
      L = [0, 1, 2]
        .filter(a => !D['g' + a] && !isOpen(h, 'g' + a) && !h.charts.some(c => c.cid === 'g' + a))
        .map(a => {
          const P = ATLAS.filter(n => n.arm === a && !n.g).sort((x, y) => y.tier - x.tier), i = P.findIndex(n => D[n.id]);
          return { g: 'g' + a, n: i < 0 ? P[P.length - 1] : P[i - 1], left: i < 0 ? P.length : i };
        });
    return L.sort((x, y) => x.left - y.left)[0] || null;
  };
  // of what the sea gives back, what deserves a page of its own: a shore that opens, a corner, the bell. (The first place of a shore only ever comes up with the whole shore)
  const FIRSTS = { 'marsh.A': 'the Long Marsh', 'ribs.J': 'the Ribs' };
  X.fresh = r => FIRSTS[r.p + '.' + r.k] || '';
  X.big = L => (L || []).filter(r => X.fresh(r) || r.k === 'Z' || r.k === 'N');
  // 'the sea goes back from the Long Hide and Black Pool'. The way down is never in it: it has a telling of its own (story.js, the card 'way')
  X.back = L => {
    const O = (L || []).filter(X.fresh), M = (L || []).filter(r => r.k !== 'stair' && !O.some(q => q.p === r.p)), N = [...O.map(X.fresh), ...M.slice(0, 2).map(r => the(r.n))];
    if (M.length > 2) N[N.length - 1] = `${M.length - 1} more places`;
    return N.length ? `the sea goes back from ${and(N)}` : '';
  };
  // what a win at tier t would open, if it is worth a word before he sets out: a whole shore, nothing less
  const opens = (h, t) => OPEN.would(h, t).filter(X.fresh);
  X.winSay = (h, t) => { const b = X.back(opens(h, t)); return b ? `Win this and ${b}.` : ''; };
  // does this chart move him on: is it higher than any he has won, and no higher than the road goes now. And why, in one line
  X.moves = (h, c) => { const b = X.best(h); return !!c && !!ATL[c.cid] && !ATL[c.cid].g && !c.free && b < 16 && c.t > b && c.t <= X.step(h); };
  X.moveSay = (h, c) => {
    if (!X.moves(h, c)) return '';
    const back = X.back(opens(h, c.t)), b = X.best(h);
    return `This one moves you on. ${b ? `Your best is tier ${b}` : 'It is your first'}: win tier ${c.t}${c.t < 16 ? h.charts.some(q => q.t > c.t && ATL[q.cid] && !ATL[q.cid].g) ? ', and the higher ones you hold come next' : ` and tier ${c.t + 1} charts turn up` : ' and there is no higher chart'}${back ? `, and ${back}` : ''}.`;
  };
  // he is never without the chart the road asks for, nor without one he can win: Dot finds what is missing. A chart costs nothing to have, so nothing is given away
  // (one so laden with dangers that it stands a tier higher does not count)
  const plain = (c, t) => c.t === t && !!ATL[c.cid] && !ATL[c.cid].g && EG.strength(c) < t + 1;
  X.ensure = h => {
    if (!(h.st?.maps >= 1)) return [];
    const got = [], b = X.best(h), add = c => { h.charts.unshift(c); got.push(c); }, need = [...new Set([b < 16 ? b + 1 : 0, X.step(h), X.sure(h)].filter(Boolean))];
    for (const t of need) {
      if (h.charts.some(c => plain(c, t))) continue;
      const L = ATLAS.filter(n => !n.g && n.tier <= t && isOpen(h, n.id)).sort((x, y) => !!h.done[x.id] - !!h.done[y.id] || y.tier - x.tier || (x.id < y.id ? -1 : 1));
      add(EG.mk((L[0] || ATL.m0).id, t));
    }
    const a = b >= 16 && X.arm(h);
    if (a && !h.charts.some(c => c.cid === a.n.id)) add(EG.mk(a.n.id, Math.max(a.n.tier, X.sure(h))));
    return got;
  };
  // the next step on the road, whether or not he is up to it yet: { r: its rung, S, ... what is said and done about it }
  const road = (h, R, o) => {
    const at = id => R.find(r => r.id === id), D = h.done || {}, n = X.step(h), own = id => h.charts.find(c => c.cid === id) || null;
    if (n) {
      const f = X.chartFor(h, n), c = f.c, S = c && f.up ? EG.strength(c) : n, k = MIGHT.word(h, S).k, back = X.back(opens(h, n)), jump = n > X.best(h) + 1;
      const why = [
        jump ? `You are far stronger than tier ${X.best(h) + 1}, so the road goes straight to this one.` : !c || !f.up ? 'Bosses leave charts, often a tier deeper.' : k < 2 ? `${ATL[c.cid].n} should be easy for you.${o.rack && !c.m.length ? ' A danger on the chart makes it harder, and it pays more.' : ''}` : k < 3 ? `${ATL[c.cid].n} is a fair match for you.` : `${ATL[c.cid].n} is hard, with the dangers on it.`,
        back ? `Win it and ${back}.` : ''
      ];
      return { r: at('t' + n), S: n, chart: c, key: c ? '' : ATLAS.filter(a => !a.g && h.done?.[a.id]).sort((a, b) => b.tier - a.tier)[0]?.id || '', short: win(n), why: why.filter(Boolean).join(' ') };
    }
    const g = ['g0', 'g1', 'g2'].find(g => !D[g] && at(g).st === 'open');
    if (g) return { r: at(g), S: at(g).S, chart: own(g), key: g, short: `Beat ${the(at(g).who)} at ${the(at(g).n)}`, why: 'All three gates open the Gravetide.' };
    const a = X.arm(h);
    if (a) {
      const c = own(a.n.id);
      return { r: at(a.g), S: c ? c.t : a.n.tier, chart: c, key: a.n.id, short: `Win ${the(a.n.n)}`, why: a.left > 1 ? `It lies on the way to ${the(ATL[a.g].n)}.` : `It opens ${the(ATL[a.g].n)}.` };
    }
    if (!D.tide) {
      const seals = EG.keyCharts(h)[0].ok, miss = ['g0', 'g1', 'g2'].find(g => !(h.keys[g] > 0));
      if (seals) return { r: at('tide'), S: at('tide').S, key: 'tide', short: 'Beat the Gravetide', why: 'You have its three Seals. It is under Keys on Set out.' };
      return { r: at('tide'), S: at(miss).S, chart: own(miss), key: miss, short: `Win the Seal of ${the(ATL[miss].n)}`, why: 'The Gravetide takes a Seal from each gate, and you have none from this one.' };
    }
    const hob = at('f' + HOB);
    if (hob.st === 'open') return { r: hob, S: hob.S, floor: HOB, short: `Go down to floor ${HOB}`, why: hob.why };
    const hm = at('harbour');
    if (hm.st === 'open') return { r: hm, S: hm.S, key: 'harbour', short: 'Call on the Harbourmaster', why: 'You have his Invitation. It is under Keys on Set out.' };
    if (hm.st === 'sea') {
      if (h.invd) { const f = X.chartFor(h, 16); return { r: hm, S: 16, chart: f.up ? f.c : null, key: '', short: win(16), why: 'Bosses there carry the Harbourmaster\u2019s Invitation now and then.' }; }
      const s = MIGHT.s(h), L = h.charts.filter(c => ATL[c.cid] && !ATL[c.cid].g && c.t >= EG.ROUGH_T && !h.rough?.[c.cid] && MIGHT.word(h, EG.strength(c)).k < 3).sort((a, b) => (b.m.length > 1) - (a.m.length > 1) || b.t - a.t), c = L[0] || null;
      return { r: hm, S: c ? c.t : Math.min(16, Math.floor(s)), chart: c, key: '', short: 'Earn the Harbourmaster\u2019s Invitation', why: `He asks for whoever wins ${INVITE.need} places with two dangers or more. You have ${Object.keys(h.rough || {}).length}.${c && c.m.length < 2 ? ` ${ATL[c.cid].n} counts once it has two dangers on it.` : ''}` };
    }
    const f = R.find(r => r.k === 'floor' && r.st === 'open');
    if (f) return { r: f, S: f.S, floor: f.floor, short: `See how far down it goes`, why: `You have beaten everything else there is. Floor ${f.floor} gives ${f.prize}.` };
    return { r: at('t16'), S: 16, chart: X.chartFor(h, 16).c, key: '', short: win(16), why: 'You have beaten everything there is. The dangers on a chart are how hard it gets from here.' };
  };
  // what else makes him stronger, for whoever is stuck: only what is open, and he chooses
  const also = (h, o) => {
    const L = [o.shore !== false && OPEN.opens(h) ? 'the open shore' : '', DOWN.opens(h) ? 'the way down' : ''].filter(Boolean);
    return L.length ? ` ${up(and(L))} ${L.length > 1 ? 'make' : 'makes'} you stronger as well.` : '';
  };
  X.next = (h, o = {}) => {
    const s = MIGHT.s(h), R = X.rungs(h), g = road(h, R, { ...o, rack: o.rack ?? (h.st?.maps || 0) >= 8 }), l = X.best(h) && lost(h), hard = X.best(h) > 0 && MIGHT.word(h, g.S).k > 2;
    // beaten, or the step is more than he can take: a chart he can win, and what he is getting ready for
    if (l || hard) {
      const t = X.sure(h), f = X.chartFor(h, t), L = h.charts.filter(c => ATL[c.cid] && !ATL[c.cid].g && c.t <= t).sort((a, b) => b.t - a.t || a.m.length - b.m.length), c = f.c?.t === t ? f.c : L[0] || f.c, T = g.r.k === 'tier' ? g.r.S : g.S, what = g.r.k === 'tier' ? `tier ${T}` : g.floor ? `floor ${g.floor}` : g.r.k === 'gate' || g.r.k === 'tide' ? the(g.r.n) : 'what comes next';
      // (the chart that beat him may be one he need not go back to)
      Object.assign(g, { train: 1, chart: c, key: c ? '' : g.key, floor: 0, short: `${win(c ? c.t : t)}${(c ? c.t : t) < T ? `, then ${l && (g.r.k === 'tier' ? l.t === T && !ATL[l.cid]?.g : l.cid === g.r.id) ? `${what} again` : what}` : ''}`, why: `${l ? `${l.t > 16 ? up(the(l.n)) : `Tier ${l.t}`} ${l.left ? 'is not won yet' : 'was too much last time'}.` : `${up(what)} is more than you can take at ${MIGHT.fmt(s)}.`}${also(h, o)}` });
    }
    g.rung = g.r;
    g.id = g.r.id;
    delete g.r;
    g.head = g.short + '.';
    g.say = `${g.head} ${g.why}`.trim();
    g.btn = g.chart ? 'Take the chart' : g.floor ? 'Go down' : 'Open the sea chart';
    g.sub = g.chart ? `tier ${g.chart.t}` : '';
    return g;
  };
  return X;
})();
if (typeof module !== 'undefined') { module.exports = { ...require('./down.js'), GOAL }; globalThis.GOAL = GOAL; }
