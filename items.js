'use strict';
// GRAVETIDE - items, crafting, appraisal, inks, monster intents and pay-offs. No DOM in here. Loaded after engine.js, which calls it.
// One rule: IT.pool() and the dice read the same table (entries), and IT.threat() and the monsters read the same intent.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));

const IT = (() => {
  const X = {}, r1 = v => Math.round(v * 10) / 10, sum = L => L.reduce((a, b) => a + b, 0), baseOf = it => BASES[it.b], sideCap = it => baseOf(it).kind === 'jewel' ? 2 : 3, isTop = m => m.t === 1 || !!AFX[m.a].tv && !Object.keys(AFX[m.a].tv).some(t => t < m.t);
  const T = X.T = { markW: 2.5, lift: [2, 6, 30, 160], worked: .3, salt: [10, 1] }; const STONE = 1.5; // Stoneclad: this share of its life, in percent, comes off every hit

  // ================= what is on an item =================
  const refV = {}; for (const a of AFFIX) for (const [k, v] of [[a.k, a.v], [a.k2, a.v2]]) if (k) refV[k] = Math.max(refV[k] || 0, Math.abs(v)); // the most one line gives, by stat
  const tvAt = (a, t) => a.tv[t] ?? a.tv[Object.keys(a.tv).map(Number).filter(x => x >= t)[0]] ?? a.tv[Math.max(...Object.keys(a.tv))];
  // a line about how you play is never tiny: its worst tier gives over half of its best
  const spread = (v, t, play) => { const [lo, hi] = play ? TIER_F[t].map(f => .45 + .55 * f) : TIER_F[t], s = v < 0 ? -1 : 1, q = x => Math.max(1, Math.abs(v) < 5 ? Math.round(x) : Math.round(x)); return [s * q(Math.abs(v) * lo), s * q(Math.abs(v) * hi)]; };
  const rangeOf = X.rangeOf = (a, t, two) => a.tv && !two ? [tvAt(a, t), tvAt(a, t)] : spread(two ? a.v2 : a.v, t, a.role === 'play');
  const rollIn = ([lo, hi]) => { if (lo === hi) return lo; const s = lo < 0 ? -1 : 1, a = Math.abs(lo), b = Math.abs(hi); return s * (a + Math.floor(rng() * (b - a + 1))); };
  const mkMod = (a, t) => { const A = AFX[a], m = { a, t, v: rollIn(rangeOf(A, t)) }; if (A.k2) m.v2 = rollIn(rangeOf(A, t, 1)); return m; };
  X.rollVal = (a, t, two) => rollIn(rangeOf(AFX[a], t, two));
  // items from before the eight tiers keep every number; only the tier is read again from the number
  const fix = X.fix = it => {
    if (!it || !it.mods) return it; if (it.tv !== 8) { for (const m of it.mods) { const a = AFX[m.a]; if (!a) continue; const f = Math.abs(m.v / a.v); if (a.tv) m.t = +(Object.keys(a.tv).filter(t => a.tv[t] <= m.v)[0] || Math.max(...Object.keys(a.tv))); else { m.t = 8; for (let t = 1; t < 9; t++) if (f >= TIER_F[t][0] - .012) { m.t = t; break; } } } it.tv = 8; }
    for (const m of it.mods) if (AFX[m.a]?.k2 && m.v2 == null) m.v2 = rangeOf(AFX[m.a], m.t, 1)[1]; if (it.salt != null && !it.mods[it.salt]) delete it.salt; return it;
  };
  X.itemMods = it => {
    const m = {}, add = (k, v) => { m[k] = (m[k] || 0) + v; }, b = baseOf(it), f = MAKES[it.make || 0].f; for (const k in b.imp) add(k, (b.imp[k][0] + b.imp[k][1] * it.il) * f);
    for (const x of it.mods || []) { const a = AFX[x.a]; if (!a) continue; add(a.k, x.v); if (a.k2) add(a.k2, x.v2 ?? rangeOf(a, x.t, 1)[1]); } for (const k in it.um || {}) add(k, it.um[k]); if (it.cor && it.cm) add(it.cm[0], it.cm[1]); delete m.wlocal; return m;
  };
  X.weaponF = it => MAKES[it.make || 0].f;

  // ================= the one table: which lines this item could gain, and how likely each is =================
  const tierW = (il, t) => { if (il < TIER_L[t]) return 0; let best = 8; for (let i = 1; i < 9; i++) if (il >= TIER_L[i]) { best = i; break; } return TIER_W[t - best] || 0; };
  const top0 = il => TIER_L.findIndex((l, i) => i && il >= l), craftTop = X.craftTop = il => Math.min(8, top0(il) + 1); // the best tier a level opens, and the best an ember can make
  const lean = (it, a) => { const w = BASEW[baseOf(it).n] || {}; let x = a.w * (a.mark != null ? T.markW : 1); for (const g of a.tags) x *= w[g] ?? 1; return x; };
  // who a roll is for. B: the build it leans to, craft: made by an ember, luck: share added to the chance of the best tier
  const forHero = X.forHero = (h, o) => ({ B: h ? heroBuild(h) : null, own: h ? h.cls : null, has: h ? inUse(h) : null, ...o });
  // what a character has in use: skills, rite, the crew and knacks that have a place
  const inUse = X.inUse = h => { const S = h.skills || {}; return [S.main?.id, S.second?.id, h.lvl >= (CLASSES[h.cls]?.on?.rite || 0) && S.rite, ...(S.crew || []).slice(0, crewSlots(h)), ...(S.kn || []).slice(0, knackSlots(h))].filter(Boolean); };
  // would this stat do anything at all for this character? One of his skills must carry the tag it speaks of
  const TAGGED = { inc_spell: 'spell', more_spell: 'spell', inc_attack: 'attack', more_attack: 'attack', inc_area: 'area', more_area: 'area', rad: 'area', inc_proj: 'proj', more_proj: 'proj', proj: 'proj', inc_minion: 'minion', more_minion: 'minion', lvl_minion: 'minion', cd_mins: 'minion', cap: 'minion' };
  const works = X.works = (x, k) => {
    if (x.has && !crewOn(x) && /^(crew|c_crew|dr_crew)/.test(k)) return false; if (!x.B) return true; const K = (x.has || []).map(id => SKILLS[id]).filter(Boolean), M = K[0]; if (M) { if (TAGGED[k] && !K.some(s => s.tags.includes(TAGGED[k]))) return false; if (k === 'chain' && !(M.tags.includes('chain') || M.tags.includes('proj') && !M.gainL)) return false; if (k === 'proj' && !K.some(s => s.proj)) return false; if (k === 'cd_big' && !(x.has || []).some(id => (SKILLS[id] || RITES[id] || CREW[id] || {}).cost > 1)) return false; if (/^crit|^pen$/.test(k) && (M.dot || M.tags.includes('minion'))) return false; if (/^cd_(echo1|third|last|first|same)$/.test(k) && M.tags.includes('minion')) return false; }
    return want(x.B, k) > 1;
  };
  const crewOn = x => (x.has || []).some(id => CREW[id]) || x.own === 'binder';
  // may this line fall for this character? Never a line of another class, or one about something he does not use, or one that does nothing for him
  const allowed = (x, a) => !(a.own && a.own !== x.own) && !(a.on && !(x.has || []).includes(a.g)) && (a.own || a.on || works(x, a.k) && (!a.k2 || works(x, a.k2)));
  const suits = (B, a) => { if (!B || a.own) return 1; const q = Math.max(want(B, a.k), a.k2 ? want(B, a.k2) : 0); return q >= 7 ? LOOT.lean[0] : q <= 3 ? LOOT.lean[1] : 1; };
  const memo = new Map(); // the full list for a base, level, marks and build: nothing else on the item changes it
  const table = (it, x = {}) => {
    const lk = Math.round((x.luck || 0) * 20) / 20, k = [it.b, top0(it.il), (it.marks || []).join('.'), x.B?.id || '', x.own || '', (x.has || []).join('.'), x.craft ? 1 : 0, lk].join('|'); let L = memo.get(k); if (L) return L; L = []; const best = top0(it.il), W = t => tierW(it.il, t) * (t === best ? 1 + lk : 1), lo = x.craft ? craftTop(it.il) : 1; let ts = 0; for (let t = 1; t < 9; t++) ts += W(t);
    for (const a of AFFIX) { if (a.cls === 'trade' || !allowed(x, a) || !a.kinds.includes(baseOf(it).kind) || a.mark != null && !(it.marks || []).includes(a.mark)) continue; const w = lean(it, a) * suits(x.B, a);
      // whole numbers have no tiers in between: a level opens each, and the two best that are open can fall
      if (a.tv) { const O = Object.keys(a.tv).map(Number).filter(t => t >= lo && it.il >= TIER_L[t]).slice(0, 2); O.forEach((t, i) => L.push({ a, t, w: w * (O.length < 2 ? 1 : i ? .7 : .3) })); continue; }
      for (let t = lo; t < 9; t++) { const p = W(t); if (p) L.push({ a, t, w: w * p / ts }); } } memo.set(k, L); if (memo.size > 900) memo.delete(memo.keys().next().value); return L;
  };
  // entries still open to this item, given what it already carries
  // The first line is always one about how you play, and there are only so many of each kind (LOOT.caps), so that no item is a column of numbers
  const isPlay = m => AFX[m.a]?.role === 'play', holds = a => (a.role === 'res') + /^res_/.test(a.k2 || '');
  const open = (it, L, A) => { const cap = sideCap(it), n = { p: 0, s: 0 }, q = { play: 0, num: 0, res: 0, wep: 0, body: 0, hyb: 0 }, fam = new Set(), wp = baseOf(it).kind === 'weapon' ? 1 : 0; for (const m of it.mods) { const a = AFX[m.a]; n[a.ps]++; fam.add(a.fam); q[a.role] += a.role === 'res' ? holds(a) : 1; if (a.cls === 'hyb') q.hyb++; } const C = LOOT.caps, free = L.filter(e => { const a = A ? e : e.a; return n[a.ps] < cap && !fam.has(a.fam); }); let o = q.play ? free.filter(e => { const a = A ? e : e.a; return q[a.role] + (a.role === 'res' ? holds(a) : 1) <= C[a.role] + (a.role === 'num' ? wp : 0) && !(a.cls === 'hyb' && q.hyb); }) : free.filter(e => (A ? e : e.a).role === 'play'); return o.length ? o : free; };
  const entries = (it, x) => open(it, table(it, x));
  const roll = L => { let x = rng() * L.reduce((a, e) => a + e.w, 0); for (const e of L) if ((x -= e.w) <= 0) return e; return L[L.length - 1]; };
  X.rollMod = (it, x) => { const L = entries(it, x); if (!L.length) return false; const e = roll(L); it.mods.push(mkMod(e.a.id, e.t)); it.tv = 8; return true; };
  const countW = it => baseOf(it).kind === 'jewel' ? [[2, 40], [3, 60]] : LOOT.lines.find(l => it.il < l[0])[1], maxLines = X.maxLines = it => countW(it).at(-1)[0];
  const isTrade = m => AFX[m.a]?.cls === 'trade', heldMods = it => (it.mods || []).filter((m, i) => i === it.salt || isTrade(m));
  // a fresh set of lines. A salted line and a trade line stay. x.n: this many lines
  X.rollRare = (it, x = {}) => { const keep = heldMods(it); it.mods = keep.slice(); it.r = 2; it.tv = 8; const n = x.n || wpick(countW(it), c => c[1])[0]; while (it.mods.length < n && X.rollMod(it, x)); };
  // Found, Prized, Named or Kept, with its colour. Prized: one of its lines is as good as its level allows, or is a gold one
  const bestLine = X.bestLine = (it, m) => isTrade(m) || !AFX[m.a]?.tv && it.il >= TIER_L[7] && m.t <= top0(it.il);
  X.prized = it => it?.r === 2 && (it.mods || []).some(m => AFX[m.a] && bestLine(it, m)); X.rank = it => RANKS[it.r > 2 ? it.r - 1 : X.prized(it) ? 1 : 0];
  // a gold line. own: whose. Only for the slots that take one, and only one an item
  X.tradeOn = (it, own) => { const L = AFFIX.filter(a => a.cls === 'trade' && (!own || a.own === own) && a.kinds.includes(baseOf(it).kind)); if (it.r !== 2 || it.il < LOOT.trade.il || !L.length || it.mods.some(isTrade)) return false; const a = pick(L), t = a.tv ? 8 : wpick([1, 2, 3, 4, 5, 6, 7, 8], t => tierW(it.il, t)), m = mkMod(a.id, t), S = it.mods.map((m, i) => i).filter(i => AFX[it.mods[i].a].ps === a.ps); if (S.length >= sideCap(it)) it.mods.splice(pick(S), 1); else if (it.mods.length >= maxLines(it)) it.mods.pop(); /* no more than two lines about how you play, this one counted */ while (it.mods.filter(isPlay).length > 1) it.mods.splice(it.mods.findIndex(isPlay), 1); it.mods.unshift(m); return true; };
  // what a new find is made like, before its lines are rolled
  X.birth = it => { if (it.r > 2) return it; it.tv = 8; if (baseOf(it).kind !== 'jewel') { const i = MAKES.indexOf(wpick(MAKES, m => m.w)); if (i) it.make = i; } return it; };
  // a mark opens a pool. A find gives up one line, if it can, for a line from the wider table
  X.mark = (it, m, x) => { if (it.r > 2 || !MARKS[m] || baseOf(it).kind === 'jewel') return it; it.marks = it.marks || []; if (it.marks.includes(m)) return it; it.marks.push(m); if (it.r > 0 && it.mods.length) { const L = it.mods.map((x, i) => i).filter(i => it.mods[i].t > 1 && !isTrade(it.mods[i])); if (L.length) { const i = pick(L), old = it.mods[i]; it.mods.splice(i, 1); if (!X.rollMod(it, x)) it.mods.splice(i, 0, old); } } return it; };

  // ================= the bench =================
  const better = (it, m) => { const a = AFX[m.a]; if (a.cls === 'trade') return 0; for (let t = m.t - 1; t >= craftTop(it.il); t--) if (!a.tv || a.tv[t] != null) return t; return 0; };
  const raisable = X.raisable = it => (it.mods || []).map((m, i) => i).filter(i => better(it, it.mods[i])), loose = it => it.mods.map((m, i) => i).filter(i => i !== it.salt && !isTrade(it.mods[i]));
  const craftFor = (h, o) => forHero(h, { craft: 1, ...o }), ranges = it => Object.values(UNIQ[it.u].m).some(v => Array.isArray(v) && v[0] !== v[1]);
  // o: {h: whose build it leans to, i: the line a Rising Ember raises}
  X.canCraft = (it, c, o = {}) => {
    if (!it || it.cor || it.gr || it.r > 3 || it.r < 2) return false; fix(it);
    switch (c) { case 'flux': return it.r === 3 ? ranges(it) : loose(it).length > 0; case 'graft': return it.r === 2 && it.mods.length < maxLines(it) && entries(it, craftFor(o.h)).length > 0; case 'zenith': return it.r === 2 && (o.i != null ? !!it.mods[o.i] && better(it, it.mods[o.i]) > 0 : raisable(it).length > 0); case 'hollow': return true; } return false;
  };
  // the Cold Chisel of the way down: line i of a Found item is cut and another kind of line takes its place, once an item. From the embers' own table, so a find can still beat it
  const cutTo = (it, i, h) => { const c = JSON.parse(JSON.stringify(it)); c.mods.splice(i, 1); const f = AFX[it.mods[i].a].fam; return entries(c, craftFor(h)).filter(e => e.a.fam !== f); };
  X.whyChisel = (it, i, h) => !it ? 'Choose an item.' : it.r > 3 ? 'A Kept item cannot be changed.' : it.r !== 2 ? 'Only a line of a Found item can be cut.' : it.cor ? 'A Drowned Ember was used on this. It cannot be changed again.' : it.gr ? 'Finish the graft on it first.' : it.chis ? 'This item has been cut once already.' : i == null ? '' : !it.mods?.[i] || !AFX[it.mods[i].a] ? 'That line cannot be cut.' : cutTo(it, i, h).length ? '' : 'Nothing else could take its place.';
  X.chisel = (it, i, h) => { if (X.whyChisel(it, i, h) || i == null) return false; it.sv ??= X.salt(it); const e = roll(cutTo(it, i, h)); it.mods.splice(i, 1, mkMod(e.a.id, e.t)); it.chis = 1; if (it.salt === i) delete it.salt; return true; };
  // the Keel Nail: the item is as strong as the floor the nail came from, never past the best tier you have won
  X.nailTo = (h, n) => dropLvl(Math.min(16, n, EG.topTier(h)), 2); X.whyNail = (it, h, n) => !it ? 'Choose an item.' : it.r > 3 ? 'A Kept item cannot be changed.' : it.r < 2 ? 'Only Found and Named items are worth a nail.' : it.cor ? 'A Drowned Ember was used on this. It cannot be changed again.' : it.gr ? 'Finish the graft on it first.' : it.il >= X.nailTo(h, n) ? 'It is already as strong as this nail can make it.' : '';
  X.nail = (it, h, n) => { if (X.whyNail(it, h, n)) return false; if (it.r < 3) it.sv ??= X.salt(it); it.il = X.nailTo(h, n); return true; };
  // Flux rolls again, Graft lays three lines out (item.gr) for takeLine to choose from, Rising raises line o.i (or the lowest), Drowned is the gamble
  X.craft = (it, c, o = {}) => {
    if (!X.canCraft(it, c, o)) return null; const x = craftFor(o.h); let out = 'ok'; if (it.r < 3) it.sv ??= X.salt(it); const lock = it.salt != null ? it.mods[it.salt] : null;
    if (c === 'flux') { if (it.r === 3) { const u = UNIQ[it.u]; for (const k in u.m) if (Array.isArray(u.m[k])) it.um[k] = rollIn(u.m[k]); } else { X.rollRare(it, x); it.n = rareName(it); delete it.salt; } }
    if (c === 'graft') { const L = entries(it, x), got = []; for (let i = 0; i < 3; i++) { const P = L.filter(e => !got.some(g => AFX[g.a].fam === e.a.fam)); if (!P.length) break; const e = roll(P); got.push(mkMod(e.a.id, e.t)); } it.gr = got; out = 'choose'; }
    if (c === 'zenith') { const i = o.i ?? raisable(it).reduce((a, b) => it.mods[b].t > it.mods[a].t ? b : a), m = it.mods[i]; Object.assign(m, mkMod(m.a, better(it, m))); }
    if (c === 'hollow') { it.cor = 1; const q = rng(); out = 'nothing'; if (q < .45) { it.cm = pick(CORRUPT).slice(); out = 'gained'; } else if (q < .65) { if (it.r === 3) { for (const k in it.um) if (Array.isArray(UNIQ[it.u].m[k])) it.um[k] = Math.round(it.um[k] * (1.1 + rng() * .25)); } else { X.rollRare(it, forHero(o.h)); if (lock) it.salt = it.mods.indexOf(lock); } out = 'changed'; } }
    return out;
  };
  // the line you take after a Graft. The other two are gone
  X.takeLine = (it, i) => { const m = it?.gr?.[i]; if (!m) return null; it.mods.push(m); delete it.gr; return m; };
  const rareName = it => pick(RN1) + ' ' + pick(RN2[kindOf(it)] || RN2.x);
  // the one thing salt does to an item: line i stays when the next Flux Ember is used
  X.quote = (h, it, act, i) => {
    const no = why => ({ ok: false, cost: 0, why }); if (act !== 'salt' || !it) return no('That cannot be done.'); if (it.cor) return no('A Drowned Ember was used on this. It cannot be changed again.'); if (it.r !== 2) return no('Only the lines of a Found item can be salted.'); fix(it);
    const cost = Math.round(T.salt[0] + T.salt[1] * it.il), short = h.dust >= cost ? '' : `You are ${cost - Math.floor(h.dust)} salt short.`; if (i == null) return { ok: !short, cost, why: short }; const m = it.mods[+i]; if (!m) return no('Pick a line first.'); if (isTrade(m)) return no('A gold line stays anyway.'); if (+i === it.salt) return no('That line is salted already.'); return { ok: !short, cost, why: short };
  };
  X.bench = (h, it, act, i) => { if (act === 'salt' && i == null) return { ok: false, cost: 0, why: 'Pick a line first.' }; const q = X.quote(h, it, act, i); if (!q.ok) return q; h.dust -= q.cost; it.sv ??= X.salt(it); it.salt = +i; return { ...q, note: 'The next Flux Ember will leave this line alone.' }; };
  // the chance of each line after a full reroll. The dice are thrown a few thousand times on a copy, with dice of their own, so the same item always shows the same odds and the rules above are never written down twice
  function rerollOdds(it, x, N = 6000) {
    const A = new Map(); for (const e of table(it, x)) A.set(e.a, (A.get(e.a) || 0) + e.w); const L = [...A.keys()], F = {}; for (const a of L) F[a.id] = { w: A.get(a), p: 0 }; let q = 0x9e3779b9 ^ it.b * 7919 ^ it.il; const R = () => { q = q + 0x6D2B79F5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, cw = countW(it), cs = cw.reduce((a, c) => a + c[1], 0), seen = new Map(), keep = heldMods(it);
    for (let i = 0; i < N; i++) { let c = R() * cs, n = 0; for (const [k, w] of cw) { n = k; if ((c -= w) <= 0) break; } const o = { b: it.b, il: it.il, mods: keep.slice() }; let key = ''; while (o.mods.length < n) { let P = seen.get(key); if (!P) { const l = open(o, L, 1); P = { l, s: l.reduce((a, e) => a + A.get(e), 0) }; if (key.split('.').length < 3) seen.set(key, P); } if (!P.l.length) break; let r = R() * P.s, a = P.l[P.l.length - 1]; for (const e of P.l) if ((r -= A.get(e)) <= 0) { a = e; break; } o.mods.push({ a: a.id }); key += '.' + a.id; F[a.id].p += 1 / N; } } return F;
  }
  const oddsMemo = new Map();
  X.pool = (h, it, ember, i) => {
    if (!it) return []; fix(it); if (!X.canCraft(it, ember, { h, i })) return []; const x = craftFor(h), row = (e, p) => ({ a: e.a.id, text: poolText(e.a, e.t), n: tierName(e.a, e.t), tier: e.t, pct: r2(p * 100), kind: kindOfA(e.a), top: isTop({ a: e.a.id, t: e.t }), mark: e.a.mark });
    if (ember === 'graft') { const L = entries(it, x), s = L.reduce((a, e) => a + e.w, 0); return L.map(e => row(e, e.w / s)).sort((a, b) => b.pct - a.pct); } // the chance of each to be the first of the three
    if (ember === 'flux' && it.r === 3) return Object.keys(UNIQ[it.u].m).filter(k => Array.isArray(UNIQ[it.u].m[k])).map(k => ({ text: `${fmt(k, UNIQ[it.u].m[k][0])} to ${fmt(k, UNIQ[it.u].m[k][1])}`, tier: 0, pct: 100, kind: 'uniq' }));
    if (ember === 'flux') { const key = [it.b, it.il, it.marks || [], x.B?.id, x.own, x.has, heldMods(it).map(m => m.a)].join('|'); let L = oddsMemo.get(key); if (!L) { const F = rerollOdds(it, x); L = table(it, x).filter(e => F[e.a.id].p).map(e => row(e, F[e.a.id].p * e.w / F[e.a.id].w)).sort((a, b) => b.pct - a.pct); oddsMemo.set(key, L); if (oddsMemo.size > 40) oddsMemo.delete(oddsMemo.keys().next().value); } return L; }
    if (ember === 'zenith') return (i != null ? [+i] : raisable(it)).map(i => { const m = it.mods[i], t = better(it, m); return { a: m.a, mi: i, text: poolText(AFX[m.a], t), n: tierName(AFX[m.a], t), tier: t, pct: 100, kind: kindOfA(AFX[m.a]), top: isTop({ ...m, t }), was: text(m) }; });
    if (ember === 'hollow') return [...CORRUPT.map(([k, v]) => ({ text: 'Gains ' + fmt(k, v), tier: 0, pct: r2(45 / CORRUPT.length), kind: 'corr' })), { text: it.r === 3 ? 'Every number that can vary rises by 10% or more' : 'Every line changes, except a gold one or a salted one', tier: 0, pct: 20, kind: 'corr' }, { text: 'No change', tier: 0, pct: 35, kind: 'corr' }]; return [];
  };
  const r2 = v => v >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 1000) / 1000;

  // ================= words =================
  const kindOfA = a => a.cls === 'trade' ? 'trade' : a.mark != null ? 'mark' : a.k.startsWith('cd_') ? 'card' : a.ps === 'p' ? 'pre' : 'suf', tierName = X.tierName = (a, t) => a.cls === 'trade' ? cap1(a.n) : `${a.n}${a.tv && Object.keys(a.tv).length === 1 ? '' : ', ' + TIER_N[t]}`.replace(/^o/, 'O');
  const cap1 = s => s[0].toUpperCase() + s.slice(1), low = s => s.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
  const text = X.text = m => { const a = AFX[m.a]; return fmt(a.k, m.v) + (a.k2 ? ', ' + low(fmt(a.k2, m.v2 ?? rangeOf(a, m.t, 1)[1])) : ''); };
  const span = (k, [lo, hi]) => lo === hi ? fmt(k, lo) : fmt(k, hi).replace(String(Math.abs(hi)), `${Math.abs(lo)} to ${Math.abs(hi)}`), poolText = (a, t) => span(a.k, rangeOf(a, t)) + (a.k2 ? ', ' + low(span(a.k2, rangeOf(a, t, 1))) : '');
  // every line of an item. mi: its place in item.mods, which is what bench('raise') takes
  X.lines = it => {
    const o = []; if (!it) return o; fix(it); const b = baseOf(it), f = MAKES[it.make || 0]; for (const k in b.imp) { const l = fmt(k, (b.imp[k][0] + b.imp[k][1] * it.il) * f.f); if (l) o.push({ text: l, kind: 'imp', make: it.make || 0, range: it.make ? `${f.n}: ${Math.round((f.f - 1) * 100)}% better than plain` : '' }); }
    (it.mods || []).forEach((m, mi) => { const a = AFX[m.a]; if (!a) return; const R = rangeOf(a, m.t), one = (R0, v) => R0[0] === R0[1] ? 1 : clamp((Math.abs(v) - Math.abs(R0[0])) / Math.abs(R0[1] - R0[0]), 0, 1), q = a.k2 ? (one(R, m.v) + one(rangeOf(a, m.t, 1), m.v2)) / 2 : one(R, m.v), tv = a.tv ? Object.keys(a.tv).map(Number) : null, lo = rangeOf(a, tv ? Math.max(...tv) : 8)[0], hi = rangeOf(a, 1)[1]; o.push({ text: text(m), tier: m.t, q, range: R[0] === R[1] ? tv && tv.length > 1 ? `${lo} to ${hi} across tiers` : 'always' : `${Math.abs(R[0])} to ${Math.abs(R[1])}`, full: lo === hi ? '' : `${Math.abs(lo)} to ${Math.abs(hi)}`, kind: kindOfA(a), side: a.ps, salted: mi === it.salt, fam: tierName(a, m.t), top: isTop(m), mark: a.mark, mi }); });
    const u = it.r === 3 ? UNIQ[it.u] : it.r === 4 && typeof KEPT !== 'undefined' ? KEPT[it.kp] : null; for (const k in it.um || {}) { const l = fmt(k, it.um[k]); if (!l) continue; const R = u?.m[k]; o.push({ text: l, kind: 'uniq', ...(Array.isArray(R) && R[0] !== R[1] ? { q: clamp((it.um[k] - R[0]) / (R[1] - R[0]), 0, 1), range: `${R[0]} to ${R[1]}` } : {}) }); }
    if (it.cor && it.cm) o.push({ text: fmt(it.cm[0], it.cm[1]), kind: 'corr' }); return o;
  };
  X.makeName = it => it.make ? MAKES[it.make].n : ''; X.markNames = it => (it.marks || []).map(m => MARKS[m].n);

  // ================= appraisal =================
  // what a build wants from a line, out of 10 for the best line there is. Anything not named here is worth `any`
  const DEF = { life: 8, inc_life: 7, ward: 6, inc_ward: 4.5, armour: 3, evasion: 4.5, inc_def: 3, res_fire: 5, res_cold: 5, res_light: 5, res_void: 4.5, res_max: 6, regen: 3.5, lok: 3, block: 4.5, leech: 5, more_life: 9, more_ward: 6, more_taken: 9, wardrate: 5, wok: 3, dr_full: 4, dr_far: 4, dr_big: 4.5, dr_dot: 2.5, dr_kill: 4, g_rite: 3, g_idle: 3, haste: 5, mana: 9, draw: 10, flask: 7, iiq: 4, iir: 4, lvl_all: 13, more_dmg: 9, inc_dmg: 7, cap: .3, cull: 5, expC: 4, cd_cut: 5, cd_third: 5.5, cd_back: 4, cd_cull: 8, cd_open: 2, cd_wave: 7, cd_rdraw: 8, cd_sw: 8, cd_bank: 3, cd_keep: 8, cd_tonic: 8, cd_out: 3, cd_heldw: 2, cd_frz: 2, cd_two: 1, cd_lvl2: 6.5, cd_rites: 3, cd_echor: 6, cd_echo1: 7, cd_echo2: 5, copies: 5, gen: 4.5, dr_crew: 4.5, hazd: 4, bumpP: 5, crewP: 4.5, crewB: 5, shoveN: 6, slateK: 6, f_hookfree: 7, slateP: 5, debtMax: 6, lightP: 6, lightN: 6, fireT: 6, f_lightburn: 6, t_burnsq: 7, thunP: 9, earthP: 5, rodP: 6, cloudP: 6, clapP: 6, blind: 7, lineG: 6, toll: 8, blows: 7, raised: 6, slpM: 5, restP: 5 };
  const COND = { c_full: 6, c_front: 6, c_far: 6, c_rite: 6, c_boss: 6.5, c_fresh: 6, c_hurt: 6, c_crowd: 6, c_kill: 6.5, c_hand: 5, c_empty: 5, c_high: 5.5, c_low: 5, c_lone: 4.5, c_wound: 5, c_sw: 5.5, c_wind: 4, cd_last: 6, cd_first: 6, cd_big: 5, cd_free: 4, cd_after: 5, cd_alt: 6, cd_fifth: 5, cd_inkp: 6, cd_plain: 5, cd_same: 6, cd_diff: 6, cd_pay: 5, cd_ritep: 5, cd_throw: 4, c_slp: 6, c_wet: 6, c_crew: 6, c_wall: 6, c_still: 5.5 };
  const spell = (ty, ail) => ({ wlocal: 15, inc_spell: 9, more_spell: 9, ['inc_' + ty]: 8, ['more_' + ty]: 9.5, ['add_' + ty]: 7, ['gain_' + ty]: 8, ['lvl_' + ty]: 15, inc_area: 6, rad: 9, crit: 4, critm: 4.5, critb: 8, pen: 7, [ail]: 5, ['c_' + ({ burnC: 'burn', freezeC: 'frz', shockC: 'shock', poisonC: 'pois', bleedC: 'bleed' }[ail])]: 7, inc_ail: 5 }), swing = (ty, ail) => ({ ...spell(ty, ail), inc_spell: 0, more_spell: 0, ['lvl_' + ty]: 9, wlocal: 18, inc_attack: 8, add_phys: 7, inc_area: ty === 'phys' ? 5 : 1 });
  const BUILDS = [
    { id: 'fire', n: 'Cinder spells', m: { ...spell('fire', 'burnC'), inc_dot: 6, inc_ail: 7, expC: 5, expP: 4, ailT: 4 }, ok: s => s.ty === 'fire' && !s.tags.includes('minion') }, { id: 'cold', n: 'Rime spells', m: { ...spell('cold', 'freezeC'), freezeC: 8, cd_frz: 6 }, ok: s => s.ty === 'cold' && !s.tags.includes('minion') }, { id: 'light', n: 'Storm spells', m: { ...spell('light', 'shockC'), chain: 9, thunP: 9 }, ok: s => s.ty === 'light' && s.tags.includes('spell') }, { id: 'void', n: 'Murk spells', m: { ...spell('void', 'poisonC'), inc_dot: 6 }, ok: s => s.ty === 'void' && s.tags.includes('spell') && !s.dot },
    { id: 'phys', n: 'Iron melee', m: { ...swing('phys', 'bleedC'), rad: 9, cull: 6, bumpP: 8, slateK: 7, shoveN: 7, f_hookfree: 8 }, ok: s => s.ty === 'phys' && s.tags.includes('attack') && !s.tags.includes('proj') }, { id: 'bow', n: 'Bows and throwing', m: { ...swing('phys', 'bleedC'), inc_proj: 8, proj: 10, chain: 8, rad: 0, inc_area: 0, crit: 7 }, ok: s => s.ty === 'phys' && s.tags.includes('proj') }, { id: 'rail', n: 'Storm attacks', m: { ...swing('light', 'shockC'), inc_proj: 7, crit: 7.5, critm: 7, add_light: 7 }, ok: s => s.ty === 'light' && s.tags.includes('attack') },
    { id: 'pois', n: 'Poison', m: { inc_dot: 9.5, more_dot: 10, inc_void: 7, more_void: 8, poisonC: 7, inc_ail: 7, ailT: 7, lvl_void: 12, wlocal: 13, inc_proj: 5, proj: 8, gain_void: 7, add_void: 6, c_pois: 8, inc_spell: 4, rad: 5, inc_area: 3 }, ok: s => s.ty === 'void' }, { id: 'minion', n: 'Minions', m: { wlocal: 14, inc_minion: 10, more_minion: 10, toll: 10, blows: 7, cap: 10, lvl_minion: 15, lvl_phys: 9, cd_mins: 5, crit: 3, inc_phys: 5, inc_cold: 3, inc_fire: 3, cd_last: 1, cd_first: 1, cd_same: 0, cd_echo1: 0 }, ok: s => s.tags.includes('minion') },
    { id: 'crit', n: 'Single big hits', m: { crit: 9.5, critm: 9.5, critb: 10, pen: 8, wlocal: 12, inc_spell: 6, add_phys: 5, add_cold: 5, add_light: 5, add_fire: 5, more_dmg: 10, c_boss: 8, c_lone: 7, c_fresh: 7.5 }, ok: s => s.shape === 'single' || s.shape === 'column' }, { id: 'find', n: 'Finding more loot', m: { iiq: 10, iir: 10, haste: 8, c_kill: 6 }, ok: () => false },
  ];
  X.BUILDS = BUILDS; const want = (B, k) => B.m[k] ?? DEF[k] ?? COND[k] ?? (/^(kp|cp|rp)_/.test(k) ? 6 : /^s[pr]_/.test(k) ? 8 : 0), lineV = (B, k, v) => want(B, k) * Math.min(1.3, Math.abs(v) / (refV[k] || Math.abs(v) || 1));
  // a line counts for a little more than its number, because a great one leaves room for the rest
  const modV = (B, m) => { const a = AFX[m.a]; if (a.cls === 'trade') return 15; return Math.pow(lineV(B, a.k, m.v) + (a.k2 ? lineV(B, a.k2, m.v2) : 0), 1.25); };
  const scoreFor = (B, it) => { let s = 0; for (const m of it.mods || []) if (AFX[m.a]) s += modV(B, m); const b = baseOf(it); for (const k in b.imp) s += want(B, k) * .25 * MAKES[it.make || 0].f; if (it.salt != null) { const m = it.mods[it.salt]; if (m) s += modV(B, m) * .15; } return s; }; // what the sea added is left out: it is luck, and it would let rubbish be sold as treasure
  X.score = it => { let b = 0; for (const B of BUILDS) b = Math.max(b, scoreFor(B, it)); return b; };
  const QP = [0, .1, .25, .5, .7, .85, .93, .97, .985, .993, .997, .999, .9997];
  // where a score stands among rare finds of the same base and depth, from ITREF
  const pctOf = (it, s) => { const R = typeof ITREF !== 'undefined' && ITREF[it.b]?.[top0(it.il) - 1]; if (!R) return .5; s *= 10; if (s <= R[0]) return 0; for (let i = 1; i < R.length; i++) if (s < R[i]) return QP[i - 1] + (QP[i] - QP[i - 1]) * (s - R[i - 1]) / Math.max(1e-9, R[i] - R[i - 1]); const d = Math.max(1, R[12] - R[10]); return 1 - .0003 * Math.exp(-(s - R[12]) / d * 2.3); };
  const GRADE = X.GRADE = ['Poor', 'Fair', 'Good Find', 'Great Find', 'Once in a Tide'], CUTS = [.5, .85, .98, .998], gradeOf = p => CUTS.filter(c => p >= c).length;
  // salt by standing: about 1 in the middle, 200 at one in a hundred, 2500 at the very top; less for shallow pieces
  const priceAt = (p, il) => Math.max(1, Math.min(2600, Math.pow(.5 / Math.max(3e-4, 1 - p), 1.33)) * Math.pow(Math.min(1, il / 70), 1.5));
  const baseWorth = it => (it.make || 0) + (it.marks?.length || 0) * 1.6 + (it.il >= TIER_L[1] ? 1 : 0), baseP = it => { const w = baseWorth(it); return w >= 5 ? .999 : w >= 4 ? .99 : w >= 3 ? .96 : w >= 2.4 ? .88 : w >= 2 ? .8 : w >= 1 ? .55 : .2; };
  const uniP = it => { const u = (it.r === 4 && typeof KEPT !== 'undefined' ? KEPT[it.kp] : UNIQ[it.u])?.m || {}, L = Object.keys(u).filter(k => Array.isArray(u[k]) && u[k][0] !== u[k][1]).map(k => clamp((it.um[k] - u[k][0]) / (u[k][1] - u[k][0]), 0, 1)); const n = L.length; if (!n) return .5; const s = sum(L); let p = 0, f = 1; for (let i = 0; i <= Math.floor(s); i++) { if (i) f *= i; let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); p += (i % 2 ? -1 : 1) * c * Math.pow(s - i, n); } let nf = 1; for (let i = 2; i <= n; i++) nf *= i; return clamp(p / nf, 0, 1); }; // chance that a sum of n even rolls falls below this one
  const standing = it => it.r >= 3 ? uniP(it) : it.r === 0 ? baseP(it) : Math.max(pctOf(it, X.score(it)), baseP(it) * .55);
  X.salt = it => { if (!it) return 0; if (it.k === 'ink') return INKSALT[(INKS[it.id]?.g || 1) - 1] * (it.n || 1); if (it.r === 3) { fix(it); return Math.round((UNIQ[it.u]?.il > 40 ? 90 : 45) * (1 + 2 * Math.pow(uniP(it), 4))); } if (it.r === 4) return 5000; fix(it); const v = Math.round(2 + it.il * .08 + priceAt(standing(it), it.il)); return Number.isFinite(it.sv) ? Math.max(1, Math.min(v, it.sv), Math.round(v * T.worked)) : v; }; // sv: what a piece was worth before anyone worked on it
  const heroBuild = h => h?.skills?.main && SKILLS[h.skills.main.id] ? BUILDS.find(b => b.ok(SKILLS[h.skills.main.id])) : null;
  X.appraise = (h, it) => {
    fix(it); const p = standing(it), g = it.r === 4 ? 4 : it.r === 3 ? Math.max(2, gradeOf(p)) : gradeOf(p), S = BUILDS.map(B => [B, scoreFor(B, it)]).sort((a, b) => b[1] - a[1]), L = X.lines(it), hb = heroBuild(h), top = S[0][1], mineS = hb ? scoreFor(hb, it) : 0, B = S[0][0];
    const best = (it.mods || []).map((m, i) => [L.findIndex(l => l.mi === i), modV(B, m)]).filter(x => x[0] >= 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]), who = S.filter(x => x[1] > top * .85).slice(0, 3).map(x => x[0].n), mine = !!hb && it.r > 0 && mineS >= top * .85 && (it.r > 2 || p >= .5);
    if (it.r === 0) who.length = 0; if (it.r === 0 && baseWorth(it) >= 2) who.push('Crafting'); if (mine) who.unshift(`Your ${CLASSES[h.cls].n}`); return { grade: g, name: GRADE[g], p, pct: r2(Math.max(.03, (1 - p) * 100)), salt: typeof EG !== 'undefined' ? EG.saltOf(it) : X.salt(it), best: best.length ? best : L.length ? [L.findIndex(l => l.kind === 'uniq') >= 0 ? L.findIndex(l => l.kind === 'uniq') : 0] : [], who, mine };
  };
  // what a drop says about itself as it lands
  X.found = (h, it) => { fix(it); const p = standing(it), g = it.r === 4 ? 4 : it.r === 3 ? Math.max(2, gradeOf(p)) : gradeOf(p), o = { grade: g, pct: r2(Math.max(.03, (1 - p) * 100)) }; if (g > 1 || it.r > 2) { const a = X.appraise(h, it), l = X.lines(it)[a.best[0]]; o.best = l ? l.text : ''; o.mine = a.mine; } return o; };
  // samples drops and prints the reference table: node items.js ref
  X.makeRef = (n = 6000) => BASES.map(b => TIER_L.slice(1).map((l, i) => { const S = []; const fit = BUILDS.filter(B => B.id !== 'find' && B.id !== 'crit' && fitB(B, b)); for (let j = 0; j < n; j++) { const it = makeItem(l, 2, { b: b.i, B: rng() < LOOT.off || !fit.length ? null : pick(fit) }); if (l >= LOOT.trade.il && rng() < LOOT.trade.p) X.tradeOn(it); if (l >= 48 && rng() < .14) X.mark(it, ri(0, 5)); S.push(X.score(it)); } S.sort((a, b) => a - b); return QP.map(p => Math.round(10 * S[Math.min(n - 1, Math.floor(p * n))])); }));

  // ================= charts speak the same language =================
  // c.mt[i] = [tier, roll within the tier 0-1] for each danger i on the chart; c.salt = the danger nothing can change. A deeper line is worse to meet and pays more.
  // endgame.js calls chartRoll after it changes c.m, and reads chartMod wherever it reads CHARTMODS[i].m or .pay. A chart without c.mt is worth exactly what the table says
  const CPAY = [0, 1.5, 1.32, 1.16, 1.02, .9, .8, .7, .62];
  X.chartRoll = (c, fresh) => { const il = dropLvl(Math.min(16, c.t), 1), old = c.mt || {}, mt = {}; if (c.salt != null && !c.m.includes(c.salt)) delete c.salt; for (const i of c.m) mt[i] = old[i] && (!fresh || i === c.salt) ? old[i] : [wpick([1, 2, 3, 4, 5, 6, 7, 8], t => tierW(il, t)), Math.round(rng() * 100) / 100]; c.mt = mt; return c; };
  X.chartSalt = c => { if (c.salt == null && c.m.length && c.r === 2 && rng() * 100 < ITDROP.salt * 2) c.salt = pick(c.m); return c; }; // for a chart as it drops
  X.chartMod = (c, i) => { const M = CHARTMODS[i], r = c.mt?.[i], pf = r ? CPAY[r[0]] * (.96 + .08 * r[1]) : 1, df = 1 + (pf - 1) * .6, m = {}, pay = {}; let t = M.t; for (const k in M.m) { const v = M.m[k]; m[k] = Math.abs(v) < 5 ? v : Math.round(v * df); } const v0 = Object.values(M.m).find(v => Math.abs(v) > 5); if (v0) t = t.replace(new RegExp(`\\b${Math.abs(v0)}%`, 'g'), Math.abs(Math.round(v0 * df)) + '%'); for (const k in M.pay) pay[k] = Math.round(M.pay[k] * pf); return { i, m, pay, text: t, n: M.n, tier: r ? r[0] : null, q: r ? r[1] : null, salted: c.salt === i, fam: r ? `${M.n}, ${TIER_N[r[0]]}` : M.n }; };

  // ================= the hero =================
  const ready = X.migrate = h => { if (!h) return h; TR.migrate(h); { const S = h.skills; if (S && KIT[h.cls]) { const old = !Array.isArray(S.crew); if (old) { S.crew = [null, null, null]; S.kn = [null, null, null, null, null]; const K = KIT[h.cls]; K.crew.slice(0, crewSlots(h)).forEach((g, i) => { S.crew[i] = g; h.gems[g] = h.gems[g] || 1; }); K.kn.slice(0, knackSlots(h)).forEach((g, i) => { S.kn[i] = g; h.gems[g] = h.gems[g] || 1; }); } if (!Array.isArray(S.kn)) S.kn = []; for (const [k, T, n] of [['crew', CREW, 3], ['kn', KNACKS, 5]]) S[k] = Array.from({ length: n }, (_, i) => T[S[k][i]] && S[k].indexOf(S[k][i]) === i ? S[k][i] : null); } } /* characters from before 4.0 get the crew and knacks their level has earned */ if (!h.inks || typeof h.inks !== 'object') h.inks = {}; if (!h.tinct || typeof h.tinct !== 'object') h.tinct = {}; for (const [s, n] of [['main', 5], ['second', 3]]) { const k = h.skills?.[s]; if (k) { if (!Array.isArray(k.ink)) k.ink = []; k.ink = Array.from({ length: n }, (_, i) => INKS[k.ink[i]] ? k.ink[i] : null); } } if (h.itv !== 1) { for (const it of [...(h.bag || []), ...Object.values(h.gear || {}), ...(h.pending?.loot || [])]) fix(it); h.itv = 1; } return h; };
  X.liftCost = id => INKS[id] ? T.lift[INKS[id].g - 1] : 0;
  // does this ink do anything on this skill
  const HITS = ['drowner', 'slackrope', 'lead', 'spill', 'hook', 'secondname', 'coal', 'hoar', 'copper', 'rust', 'bog', 'chalk']; X.inkFits = (id, skill) => { const k = INKS[id], s = SKILLS[skill]; return !!k && !!s && !(s.tags.includes('minion') && HITS.includes(k.kind)) && !(k.kind === 'spill' && ['all', 'summon'].includes(s.shape)); };
  X.setInk = (h, slot, i, id) => {
    ready(h); const K = h.skills[slot], no = why => ({ ok: false, why }); if (!K || !(i >= 0 && i < K.ink.length)) return no('There is no such card.'); const old = K.ink[i]; if (id === old) return { ok: true, cost: 0 }; if (id && !INKS[id]) return no('That ink is not in the game any more.'); if (id && !(h.inks[id] > 0)) return no('You have none of that ink.'); if (id && !X.inkFits(id, K.id)) return no('That ink does nothing on this skill.');
    const cost = old ? X.liftCost(old) : 0; if (h.dust < cost) return no(`Lifting the old ink takes ${cost} salt.`); h.dust -= cost; if (old) h.inks[old] = (h.inks[old] || 0) + 1; if (id && !--h.inks[id]) delete h.inks[id]; K.ink[i] = id || null; return { ok: true, cost };
  };
  X.inkLines = id => INKS[id] ? [INKS[id].d] : [];

  // ================= a hand being played =================
  const inkOf = card => card?.ink ? INKS[card.ink] : null, CARD_C = { cd_last: x => x.last, cd_first: x => x.first, cd_big: x => x.cost >= 2, cd_free: x => x.cost === 0, cd_after: x => x.card.s === 'second' && x.mainN > 0, cd_alt: x => !!x.prev && x.prev !== x.I.id, cd_fifth: x => x.idx >= 4, cd_inkp: x => !!x.card.ink, cd_plain: x => !x.card.ink };
  const TARG = {
    c_full: C => C.D.ward > 0 && C.ward >= C.D.ward * .999, c_front: (C, e) => !!e && BOARD.gap(e, C.me.y, C.me.c) < 2, c_far: (C, e) => !!e && BOARD.gap(e, C.me.y, C.me.c) > 2, c_rite: C => !!C.rited, c_frz: (C, e) => !!e && (e.frz > 0 || e.chill > 0), c_burn: (C, e) => !!e?.burn, c_pois: (C, e) => !!e?.pois.length, c_shock: (C, e) => e?.shockT > 0, c_bleed: (C, e) => !!e?.bleed,
    c_low: C => C.life < C.D.life / 2, c_high: C => C.life >= C.D.life * .999, c_boss: (C, e) => e?.r > 1, c_fresh: (C, e) => !!e && e.hp >= e.max * .999, c_hurt: (C, e) => !!e && e.hp < e.max / 2, c_lone: (C, e) => !!e && C.around(...C.pos(e), 1.5 + (e.w - 1) / 2).length <= 1, c_crowd: C => C.live().length > 3, c_empty: (C, e, x) => (x ? x.left : C.mana) < 1, c_hand: (C, e, x) => (x ? x.held : C.hand.length) > 3, c_wind: (C, e) => !!e && (!!e.ready || !!e.tel && !!(INTENT[e.ty] || {}).heavy), c_slp: (C, e) => !!e?.slp, c_wet: (C, e) => !!e && !!GROUND.at(C, ...C.pos(e)), c_crew: (C, e) => !!e && C.units().some(m => BOARD.gap(e, m.y, m.c) <= 1), c_wall: (C, e) => { if (!e) return false; const [y, c] = C.pos(e); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!BOARD.on(y + a, c + b) || BOARD.solid(C.grid[y + a][c + b])) return true; return false; }, c_still: C => !C.walked, c_kill: C => C.killedThisTurn > 0, c_wound: C => !!C.wounded, c_sw: C => C.momT > 0,
  };
  const KEYS_T = Object.keys(TARG), KEYS_C = Object.keys(CARD_C);
  // everything about the card in play, or the one being looked at, that its bonuses ask about
  const about = X.about = (C, card) => { const I = X.card(C, card), cost = C.costOf(card); return { card, I, cost, first: !C.played, idx: C.played, prev: C.prev || null, last: C.hand.length === 1 || !C.hand.includes(card) && !C.hand.length, held: C.hand.includes(card) ? C.hand.length - 1 : C.hand.length, left: Math.max(0, C.mana - cost), nth: C.plays?.[I.id] || 0, kinds: Object.keys(C.plays || {}).filter(k => k !== I.id).length, inkN: C.inkN || 0, mainN: C.mainN || 0 }; };
  const ctx = (C, I) => C.casting ? C.now && I.slot === C.now.card.s ? C.now : null : C.look ? C.lookAt && C.lookAt.card === C.look && C.lookAt.at === C.ev.length ? C.lookAt : (C.lookAt = Object.assign(about(C, C.look), { at: C.ev.length })) : null;
  X.cost = (C, card, c) => { const k = inkOf(card)?.kind, I = C.K[card.s]; if (k === 'lead' || k === 'ballast') c++; if (k === 'skim') c--; c = TR.cost(C, card, c); if (C.levy && !C.played) c++; if (C.S.cd_third && C.plays?.[I.id] === 2 || C.S.f_tfour && C.played === 3) return 0; if (C.S.f_tfour && C.played === 3) return 0; if (C.S.cd_cut && !C.played) c -= C.S.cd_cut; return Math.max(card.s === 'main' && !card.st || card.s === 'second' && !card.st && SKILLS[I.id]?.cost > 0 ? 1 : 0, c); /* the main skill is never free, except as contraband or by a rule that says free */ };
  // the card as its ink makes it
  const FAMINK = { coal: ['fire', 'burnC', 60], hoar: ['cold', 'freezeC', 20], copper: ['light', 'shockC', 45], rust: ['phys', 'bleedC', 60], bog: ['void', 'poisonC', 25] }, cache = new WeakMap();
  X.card = (C, card) => {
    const I = C.K[card.s], k = inkOf(card); if (!k || I.kind !== 'skill') return I; let m = cache.get(I); if (!m) cache.set(I, m = {}); if (m[k.id]) return m[k.id]; const J = m[k.id] = { ...I, S: { ...I.S }, raw: { ...I.raw }, ink: k, src: I.id + ':' + k.kind }, F = FAMINK[k.kind];
    if (F) { J.raw[F[0]] += I.total * k.v / 100; J.total += I.total * k.v / 100; J.S[F[1]] += F[2]; J.fam = F[0]; } if (k.kind === 'chalk') J.S.hexhit = Math.max(J.S.hexhit, k.v); if (k.kind === 'spill') { if (I.sk.tags.includes('area') && I.sk.shape !== 'all') J.rad++; else if (I.sk.shape === 'chain') J.chain += 2; else J.proj += 2; } return J;
  };
  const inkMul = (C, x) => { const k = x && inkOf(x.card); if (!k) return 1; const v = k.v / 100; switch (k.kind) { case 'tideline': return x.last ? 1 + v : 1; case 'lantern': return x.first ? 1 + v : 1; case 'slackrope': case 'spill': case 'hook': return v; case 'ballast': case 'passing': return 1 + v; case 'skim': case 'wick': return 1 - v; case 'saltstain': return 1 + v * x.inkN; case 'shelf': return 1 + v * Math.min(3, x.card.shelf || 0); case 'chorus': return 1 + v * x.nth; case 'oddone': return x.prev && x.prev !== x.I.id ? 1 + v : 1; } return 1; };
  X.worn = (C, id) => C.rep?.id === id ? Math.max(REPEAT.floor / 100, Math.pow(1 - REPEAT.cut / 100, C.rep.n)) : 1; X.fresh = C => { C.rep = null; };
  X.cardMul = C => { const x = C.casting ? C.now : C.look ? ctx(C, C.K[C.look.s]) : null; return inkMul(C, x) * (x?.I?.kind === 'skill' ? X.worn(C, x.I.id) : 1); };
  X.mine = (C, I, e) => { const S = C.S, x = I.minion && !C.casting ? null : ctx(C, I); let p = 0; for (const k of KEYS_T) if (I.S[k] && TARG[k](C, e, x)) p += I.S[k]; if (x) { for (const k of KEYS_C) if (S[k] && CARD_C[k](x)) p += S[k]; p += S.cd_same * x.nth + S.cd_diff * x.kinds; } return (1 + p / 100) * TR.mine(C, I, e, x); };
  const HAS = { frz: e => e.frz > 0 && e.frzBy, pois: e => e.pois.length && (e.pois.some(p => p.by && (p.by.src || p.by.id)) ? e.pois : 0), burn: e => e.burn?.by && (e.burn.by.src || e.burn.by.id), bleed: e => e.bleed?.by && (e.bleed.by.src || e.bleed.by.id), shock: e => e.shockT > 0 && e.shockBy };
  // the pay-off this card would get from this monster now: {n, m} or null
  const payoff = X.payoff = (C, I, e) => { if (!e || e.paidT === C.turn) return null; const me = I.src || I.id; for (const ty of I.fam && I.fam !== I.sk.ty ? [I.sk.ty, I.fam] : [I.sk.ty]) { const P = PAYOFF[ty], by = HAS[P.on](e); if (by && (Array.isArray(by) ? by.some(p => p.by && (p.by.src || p.by.id) !== me) : by !== me)) return { n: P.n, m: P.m * (1 + C.S.cd_pay / 100), ty }; } return null; };
  const shut = (C, e) => { if (e.ty !== 'crab' || e.frz || !C.me) return 1; const a = Math.abs((e.face ?? 4) - BOARD.dirTo(e.y, e.c, C.me.y, C.me.c)); return Math.min(a, 8 - a) < 2 ? 1 - INTENT.crab.shell / 100 : 1; }; // the Shellback's shell covers the side it faces
  // the Glass Ray remembers which cards have hit it this turn. One playing of a card is one lesson, however often it strikes
  const known = X.known = (C, e) => e.learn && e.learnT === C.turn ? e.learn : null, dulled = (C, I, e) => { if (!INTENT[e.ty]?.learn) return 1; const k = known(C, e)?.[I.id]; return k != null && k !== C.played ? 1 - INTENT.ray.learn / 100 : 1; };
  const learns = (C, I, e) => { const m = dulled(C, I, e), k = known(C, e) || {}; if (k[I.id] == null) { e.learn = { ...k, [I.id]: C.played }; e.learnT = C.turn; C.emit({ t: 'learn', id: e.id, s: I.id, n: Object.keys(e.learn).length }); } else if (m < 1 && e.dullP !== C.played) { e.dullP = C.played; C.emit({ t: 'dull', id: e.id }); } return m; };
  // for the preview: the average over the hits this card will land
  X.peek = (C, I, e) => { const P = !I.minion && payoff(C, I, e); let m = P ? P.m : 1; if (!I.minion) m *= shut(C, e); return m * dulled(C, I, e); };
  // called once for every hit as it lands
  X.strike = (C, I, e) => { let m = 1; const s = shut(C, e); if (s < 1 && !I.minion) { m *= s; if (e.shellT !== C.turn) { e.shellT = C.turn; C.emit({ t: 'shell', id: e.id }); } } if (INTENT[e.ty]?.learn) m *= learns(C, I, e); const x = C.casting && C.now; if (x) { let q = x.paid.get(e); if (q === undefined) { const P = payoff(C, I, e); q = P ? P.m : 1; x.paid.set(e, q); if (P) { e.paidT = C.turn; x.comboN = P.n; x.combo = Math.max(x.combo || 0, P.m); x.comboC = (x.comboC || 0) + 1; } } m *= q; x.hits.add(e); } TR.struck(C, I, e); return m; };
  X.armoured = (e, d) => e.mods.includes('stone') ? Math.max(d * .25, d - e.max * STONE / 100) : d;
  X.ailed = (C, e, k, I) => { const s = I.src || I.id; if (k === 'freeze') { if (C.casting && C.now) C.now.frz.add(e); e.frzBy = s; e.grip = 0; } if (k === 'shock') e.shockBy = s; };
  X.begin = (C, card) => { C.now = Object.assign(about(C, card), { paid: new Map(), hits: new Set(), frz: new Set(), kills0: C.kills }); C.now.I = X.card(C, card); C.lookAt = null; return C.now.I; };
  X.echo = (C, I) => { if (!C.casting || C.pair || !C.now || C.now.sub || !C.now.echoes) return 0; C.now.echoes = 0; const p = I.slot === 'main' ? C.S.cd_echo1 : I.slot === 'second' ? C.S.cd_echo2 : 0; return p && rng() * 100 < p ? 1 : 0; };
  const shift = (C, x) => { const g = e => BOARD.gap(e, C.me.y, C.me.c); for (const e of [...x.hits].sort((a, b) => g(b) - g(a))) if (e.hp > 0 && !e.boss) X.push(C, e); C.explosions(); };
  // casts the card with everything its ink adds
  X.cast = (C, I, y, c) => {
    const x = C.now, k = inkOf(x.card), war = C.buffs.war; x.echoes = 1; if (!I.minion) C.point = (C.at(y, c) || C.targets(I, y, c)[0]?.[0] || {}).id; C.cast(I, y, c); if (I.sk.push && !C.over) shift(C, x); if (!k || I.minion || C.over) return;
    if (k.kind === 'lead' && C.ents.size) { C.buffs.war = war; C.cast(I, y, c, k.v / 100); } if (k.kind === 'secondname' && C.K.second && !C.K.second.minion && C.ents.size) { x.sub = 1; C.now = { ...x, card: { s: 'second' }, I: C.K.second, paid: new Map() }; C.cast(C.K.second, y, c, k.v / 100); C.now = x; x.sub = 0; }
    if (k.kind === 'hook') shift(C, x);
  };
  // ----- damage that goes somewhere else: a Buoy Maid takes half of what is aimed at her neighbours, Choristers split what one of them takes. Returns [who, how much] for the rules and the preview alike -----
  X.spread = (C, e, d) => {
    let L = [[e, d]]; if (!e.boss && INTENT[e.ty]?.take) return L; let B = null, G = null; for (const x of C.ents.values()) if (x.hp > 0 && !x.boss) { const K = INTENT[x.ty]; if (K?.take && !B && x !== e && C.dist(e, x.y, x.c) <= K.r) B = x; if (K?.share && x.ty === e.ty) (G = G || []).push(x); }
    if (B) { const k = INTENT.buoy.take / 100; L = [[e, d * (1 - k)], [B, d * k]]; } if (G && G.length > 1) { const q = L.shift()[1] / G.length; L = [...G.map(x => [x, q]), ...L]; } return L;
  };
  // ----- what happens when one of the newcomers falls -----
  X.boom = (C, e) => e.dmg * INTENT.stoker.x[Math.min(2, e.heat || 0)] * (e.chill ? .7 : 1);
  X.fell = (C, e) => {
    const K = INTENT[e.ty] || {}; if (e.boss || C.whole === 2) return; // when a boss falls the rest just go under
    if (K.heat) { const [y, c] = C.pos(e); (C.bx = C.bx || []).push({ y, c, d: e.max * K.boom / 100, ty: 'fire', r: K.r }); if (C.near(e) <= 1) { C.takeHit(X.boom(C, e) * (e.blew ? .9 + C.luck('blow') * .2 : 1), 'fire', e); if (e.mods.includes('savage') && !C.fell && !C.over) C.takeHit(X.boom(C, e) * .6, 'fire', e); } }
    if (K.light) for (const x of C.ents.values()) if (x.lamp === e.id) { x.lamp = 0; x.dmg /= 1 + K.light / 100; x.el = x.el0; C.emit({ t: 'unlit', id: x.id }); }
    if (K.cage) { if (C.pots) C.pots = C.pots.filter(p => p !== e.id); for (const k of [...C.hand, ...C.deck, ...C.disc]) if (k.cage && k.cageBy === e.id) { k.cage = 0; C.emit({ t: 'uncage', u: k.u }); } }
    if (K.raise) { const l = C.last; if (l) { C.last = null; const q = C.add(l.ty, l.r, { risen: 1, noloot: 1 }, [l.y, l.c]); if (q) { Object.assign(q, { mods: l.mods, max: l.max, hp: l.max * K.raise / 100, dmg: l.dmg, el: l.el, res: { ...l.res }, sp: l.sp, veil: l.mods.includes('veil') ? 1 : 0, gen: l.gen, title: l.title }); X.redraw(C, q); C.emit({ t: 'rise', id: q.id, by: e.id }); } } }
    else if (!e.risen && !e.name && !e.rival) { C.last = { ty: e.ty, r: e.r, mods: e.mods, y: e.y, c: e.c, max: e.max, dmg: e.dmg, el: e.el, res: e.res, sp: e.sp, gen: e.gen, title: e.title }; }
  };
  X.redraw = (C, q) => { for (let i = C.ev.length - 1; i >= 0; i--) if (C.ev[i].t === 'spawn' && C.ev[i].e.id === q.id) { C.ev[i].e = C.view(q); break; } };
  // an Eel Knot that lives through a hit comes apart
  X.parted = (C, e) => {
    const K = INTENT[e.ty]; if (!K?.split || e.hp <= 0 || (e.gen || 0) >= K.times) return; const q = C.add(e.ty, 0, { noloot: 1, gen: (e.gen || 0) + 1 }, [e.y, e.c]); if (!q) return; e.gen = q.gen; e.hp = e.max = e.hp * K.split; e.dmg *= K.dmg;
    Object.assign(q, { hp: e.hp, max: e.max, dmg: e.dmg, el: e.el, res: { ...e.res }, mods: e.mods.slice(), sp: e.sp, veil: e.veil, lamp: e.lamp, el0: e.el0, frz: e.frz, frzBy: e.frzBy, chill: e.chill }); C.emit({ t: 'part', id: e.id, hp: e.hp, max: e.max, gen: e.gen }); X.redraw(C, q);
  };
  // how much a monster is worth killing first, for the autopilot and the suggested square. k: this would kill it
  X.care = (C, e, k) => { const K = INTENT[e.ty] || {}; if (K.heat) return k && BOARD.gap(e, C.me.y, C.me.c) <= 1 && X.boom(C, e) > C.life * .3 ? .4 : 1.15; if (K.split && !k && (e.gen || 0) < K.times) return .8; if (K.raise) return C.last ? .85 : 1.2; if (K.take) return 1.15; if (K.heavy && e.tel && k) return 1.4; return K.mend || K.light || K.cage || K.net || K.grip && e.grip ? 1.35 : 1; };
  X.rited = (C, I) => {
    const S = C.S, n = C.rited = (C.rited || 0) + 1; if (S.cd_echor && rng() * 100 < S.cd_echor) { C.emit({ t: 'again', id: I.id }); C.rite(I); } if (S.cd_rdraw && n === 1) C.drawN(S.cd_rdraw); if (S.g_rite) C.ward = Math.max(C.ward, Math.min(C.D.ward, C.ward + S.g_rite)); if (S.cd_mins && C.minions.length && C.ents.size) C.minionAct(S.cd_mins / 100);
  };
  X.finish = (C, card, I) => { C.lastHits = C.now?.hits; if (I.kind === 'skill') C.stride = 0;
    const S = C.S, x = C.now, k = I.kind === 'skill' ? inkOf(card) : null, kills = C.kills - x.kills0; C.now = null; card.shelf = 0; C.plays = C.plays || {}; C.plays[I.id] = (C.plays[I.id] || 0) + 1; C.prev = I.id; C.rep = I.kind !== 'skill' ? null : C.rep?.id === I.id ? { id: I.id, n: C.rep.n + 1 } : { id: I.id, n: 1 }; if (card.s === 'main') C.mainN = (C.mainN || 0) + 1; if (card.ink) C.inkN = (C.inkN || 0) + 1; if (C.over) return;
    if (x.combo) C.gainMom(); if (x.combo) C.emit({ t: 'combo', n: x.comboN, mul: r1(x.combo), c: x.comboC }); if (I.kind === 'skill') { if (S.cd_frz && x.frz.size > 1) C.drawN(S.cd_frz); if (kills > 1) { if (S.cd_cull && !C.culled) { C.culled = 1; C.drawN(S.cd_cull); } if (S.cd_back && !C.backed) { C.backed = 1; C.gainMana(S.cd_back); } } }
    TR.finish(C); if (S.cd_out && !C.hand.length) C.barrier += (C.D.life + C.D.ward) * S.cd_out / 100;
    if (k) { if (k.kind === 'wick' && card.wt !== C.turn) { card.wt = C.turn; C.drawN(1); } if (k.kind === 'lamprey' && kills) C.heal(C.D.life * k.v / 100); if (k.kind === 'gasp' && kills >= k.v) C.gainMana(1); if (k.kind === 'mortar') C.barrier += (C.D.life + C.D.ward) * k.v / 100; if (k.kind === 'passing') { C.played++; C.skillN++; C.tally(); } if (k.kind === 'slackrope' && kills && card.rt !== C.turn && C.hand.length < 10) { const i = C.disc.indexOf(card); if (i >= 0) { card.rt = C.turn; C.disc.splice(i, 1); C.hand.push(card); C.emit({ t: 'back', u: card.u }); } } }
    X.plan(C);
  };
  // Gilt: the chance of a second set of drops, so on average exactly what it says
  X.gilt = C => { const k = C.casting && C.now ? inkOf(C.now.card) : null; return k?.kind === 'gilt' && rng() * 100 < k.v; };
  // ----- the ends of a turn -----
  X.bank = C => Math.min((C.S.f_bank ? 3 : 0) + (C.S.cd_bank || 0), Math.max(0, C.mana || 0));
  X.startTurn = C => { C.stride = 0; C.plays = {}; C.prev = C.rep = null; C.mainN = C.inkN = C.rited = C.culled = C.backed = C.emptied = 0; C.lookAt = C.now = null; C.levy = C.levied || 0; C.levied = 0; C.wounded = C.wound; C.wound = 0; if (C.keep) { C.hand.push(...C.keep); C.keep = null; } const S = C.S; if (C.turn === 1 && S.cd_open) C.mana += S.cd_open; if (S.cd_wave && C.waveSeen !== C.wi) C.drawN(S.cd_wave); C.waveSeen = C.wi; };
  // after the draw: pots thrown last turn come down on the hand. A caged card stays in the hand, and cannot be played, until its time is up or the Potman is dead
  X.drawn = C => {
    for (const k of C.hand) if (k.cage && !--k.cage) C.emit({ t: 'uncage', u: k.u }); if (C.netted) { C.emit({ t: 'net', n: C.netted, on: 1 }); C.netted = 0; }
    for (const id of C.pots || []) { const L = C.hand.filter(k => !k.cage && !k.st); if (!L.length || !C.ents.has(id)) continue; const k = pick(L); k.cage = INTENT.potter.cage; k.cageBy = id; C.emit({ t: 'cage', u: k.u, id, n: k.cage }); } C.pots = null;
  };
  X.caged = C => C.hand.filter(k => k.cage).length;
  X.endHand = C => {
    const S = C.S, n = C.held; C.brace = C.mana; if (S.g_idle && C.mana > 0) C.barrier += (C.D.life + C.D.ward) * S.g_idle / 100 * Math.floor(C.mana); if (S.cd_heldw && n) C.ward = Math.max(C.ward, Math.min(C.D.ward, C.ward + S.cd_heldw * n));
    for (const c of C.hand.filter(c => c.ink)) { const k = INKS[c.ink]; if (k.kind === 'shelf') c.shelf = Math.min(3, (c.shelf || 0) + 1); if (k.kind === 'drowner' && !c.cage && C.ents.size && !(C.W && WORLD.quiet(C)) && !C.over && C.hand.includes(c)) { const I = X.card(C, c), b = C.best(I); if (!b) continue; C.hand.splice(C.hand.indexOf(c), 1); C.disc.push(c); C.emit({ t: 'play', s: c.s, id: I.id, st: 0, ink: c.ink, auto: 1 }); X.begin(C, c); C.casting = 1; C.cast(I, b.y, b.c, k.v / 100); C.casting = 0; C.now = null; } }
    if (S.cd_throw && n && C.K.main && !C.K.main.minion) for (let i = 0; i < n && !C.over; i++) { const L = [...C.ents.values()].filter(e => e.hp > 0 && !e.slp); if (!L.length) break; const e = pick(L); /* it wakes nobody */ C.emit({ t: 'proj', id: 'throw', ty: C.K.main.sk.ty, from: null, to: C.pos(e) }); C.hit(C.K.main, e, S.cd_throw / 100); } if (S.cd_throw && n) C.explosions();
    if (S.cd_keep && !S.f_retain && C.hand.length) { C.keep = C.hand.filter(c => !c.cage).sort((a, b) => C.K[b.s].cost - C.K[a.s].cost).slice(0, S.cd_keep); C.hand = C.hand.filter(c => !C.keep.includes(c)); }
  };
  X.braced = (C, pre) => Math.round(BRACE[clamp(Math.floor((C.ending ? C.brace : pre && C.mana) || 0), 0, BRACE.length - 1)]); // pre: what ending the turn now would give
  X.guard = (C, e, crush, pre) => { const S = C.S; let m = TR.guard(C) * (1 - X.braced(C, pre) / 100); if (S.dr_full && TARG.c_full(C)) m *= 1 - S.dr_full / 100; if (S.dr_far && e && BOARD.gap(e, C.me.y, C.me.c) > 1) m *= 1 - S.dr_far / 100; if (S.dr_big && e && (e.boss || crush || e.crush)) m *= 1 - S.dr_big / 100; if (S.dr_kill && C.killedThisTurn > 1) m *= 1 - S.dr_kill / 100; if (S.dr_crew && C.units().some(q => Math.max(Math.abs(q.y - C.me.y), Math.abs(q.c - C.me.c)) <= 1)) m *= 1 - S.dr_crew / 100; return Math.max(.1, m); };
  X.dotf = C => 1 - Math.min(.9, (C.S.dr_dot || 0) / 100);

  // what a monster means to do, where its blow lands and what the turn will cost you: board.js

  // ================= what the numbers on a sheet cannot see =================
  // rough share of the time each condition holds, for power() and for comparing two pieces
  const UP = { c_front: .45, c_far: .35, c_rite: .5, c_boss: .35, c_fresh: .4, c_hurt: .4, c_lone: .25, c_crowd: .35, c_kill: .6, c_low: .15, c_high: .5, c_empty: .3, c_hand: .3, c_wind: .12, c_wound: .5, c_sw: .3, cd_last: .22, cd_first: .25, cd_big: .3, cd_free: .12, cd_after: .15, cd_alt: .45, cd_fifth: .15, cd_same: .9, cd_diff: .8, cd_pay: .08, c_slp: .2, c_wet: .25, c_crew: .4, c_wall: .35, c_still: .35 };
  const FLAT = { cd_cut: .05, cd_third: .045, cd_two: -.04, flask: .0012, cd_rites: .02, cd_frz: .02, cd_cull: .05, cd_back: .03, cd_echor: .002, cd_echo1: .005, cd_echo2: .002, cd_rdraw: .045, cd_wave: .035, cd_open: .005, cd_tonic: .035, cd_sw: .11, cd_keep: .045, cd_bank: .01, cd_ritep: .0012, cd_throw: .0025, cd_lvl2: .02, cd_mins: .0008, hazd: .0006, crewP: .001, crewB: .03 };
  X.worth = (S, D) => { const M = D.K.main, I = M?.S || S, a = k => Math.min(.85, (I[k] || 0) / 100); let p = 0, f = 1; for (const k in UP) if (S[k]) p += S[k] * UP[k]; if (S.c_full && D.ward > 5) p += S.c_full * .45; p += S.c_burn * a('burnC') * .7 + S.c_pois * (M?.sk.dot ? .8 : a('poisonC') * .8) + S.c_shock * a('shockC') * .7 + S.c_bleed * a('bleedC') * .7 + S.c_frz * a('freezeC'); const n = X.inkShare || 0; p += S.cd_inkp * n + S.cd_plain * (1 - n); for (const k in FLAT) if (S[k]) f *= 1 + S[k] * FLAT[k]; if (M?.minion) f *= (1 + S.toll * .0025) * (1 + (S.raised || 0) * .001) * (1 + (S.slpM || 0) * .0012) * (1 + (S.restP || 0) * .0005) * (1 + S.blows * .06); for (const q of NAMEDL) if (S[q.k] && (q.on === 'kn' ? D.kn?.some(k => k.id === q.g) : q.on !== 'sk' && Object.values(D.K).some(I => I.id === q.g))) f *= 1 + S[q.k] * .0014; if (M && S['sr_' + M.id]) f *= 1.05; return (1 + p / 100) * f; };
  X.tough = (S, D) => { let m = 1; m *= 1 - S.dr_full * .005; m *= 1 - S.dr_far * .0035; m *= 1 - S.dr_big * .004; m *= 1 - S.dr_dot * .0004; m *= 1 - S.dr_kill * .004; m *= 1 - S.dr_crew * .004; return Math.max(.4, m); }; X.toughAdd = (S, D) => S.g_rite * .5 + S.cd_heldw * 1 + (D.life + D.ward) * (S.cd_out * .003 + S.g_idle * .004);
  // the hand you play, in real numbers: what one hit of each card does to a monster with no resistance, and what the same card has done to it after its burns, bleeds and poison have run their course
  X.practice = (h, D = buildAll(h)) => { const hit = I => { const c = I.S.f_critonly ? .6 : 1; return I.sk.dot ? I.total * I.dotMul * I.dur : I.total * (I.critC / 100 * I.critM + (1 - I.critC / 100) * c); }; return ['main', 'second'].filter(s => D.K[s]).map(s => { const I = D.K[s], v = hit(I); return { slot: s, id: I.id, n: I.sk.n, hit: Math.round(v), over: Math.round(v + (I.minion ? 0 : estAil(I))), cost: I.cost, crit: Math.round(I.critC) }; }); };
  // which weapons and off hands a build can use. Anything else fits everybody
  const HANDS = { phys: ['axe', 'sword', 'shield'], bow: ['bow', 'knife', 'quiver'], rail: ['bow', 'knife', 'quiver'], pois: ['knife', 'bow', 'quiver'], minion: ['sceptre', 'idol'] }, fitB = (B, b) => !['weapon', 'off'].includes(b.kind) || (HANDS[B.id] || ['wand', 'staff', 'orb']).includes(b.ic);
  X.fitsBase = (h, b) => { const B = h?.id && h.m ? h : heroBuild(h); return !B || fitB(B, b) || B.id === 'pois' && SKILLS[h.skills?.main?.id]?.tags.includes('spell') && ['wand', 'staff', 'orb'].includes(b.ic); };
  // a Named item with a rule, not only numbers
  X.ruled = u => Object.keys(u.m).some(k => /^f_|^(blows|chain|proj|mana|draw|copies|echo|haste|stashN|hideT|lightN|cap)$/.test(k) && u.m[k] > 0);
  // a Named item this character can do something with: his kind of weapon, not another class's own, and no line that is dead for him
  X.fitsNamed = (h, u) => { if (u.cls && !u.cls.includes(h.cls)) return false; if (u.cls) return true; const x = forHero(h); return X.fitsBase(h, BASES[u.b]) && Object.keys(u.m).every(k => !/^(inc_|lvl_|gain_|freezeC|burnC|shockC|poisonC|bleedC|crit|expC)/.test(k) || /^inc_(dmg|life|ward|def)/.test(k) || works(x, k)); };
  // is a find worth a look? why: 'up' (better), 'side' (gives up a little to gain a lot), or '' for neither. v: how much better, as in compare
  X.worthIt = (h, it) => { const c = X.compare(h, it); if (!c) return { v: -9, why: '' }; const pro = Math.max(c.dmg, c.tough); return { v: c.v, slot: c.slot, why: c.v > .015 ? 'up' : c.v > -.05 && pro >= 8 ? 'side' : '' }; };
  // what changes if you put it on: {slot, v (over .01 is better), cards:[{n, from, to, over:[from, to]}], husk:[cards to kill an ordinary monster of your tier, before and after], life:[from, to], ward:[from, to], dmg:%, tough:%}
  X.compare = (h, it, slot) => {
    const k = kindOf(it), S = slot ? [slot] : Object.keys(SLOTS).filter(s => (KIND[s] || s) === k && !(s[0] === 'j' && +s[1] > socketCount(h))); if (!S.length) return null; const p0 = power(h), a = X.practice(h, p0.D), life = monLife(h.maxTier || 1), need = c => c ? Math.max(1, Math.ceil(life / Math.max(1, c.over))) : 0; let best = null;
    for (const s of S) { const old = h.gear[s]; h.gear[s] = it; try { const p = power(h), v = Math.log(p.raw / p0.raw) + .8 * Math.log(p.tough / p0.tough); if (!best || v > best.v) { const b = X.practice(h, p.D); best = { v, slot: s, cards: b.map((c, i) => ({ n: c.n, slot: c.slot, from: a[i]?.hit ?? 0, to: c.hit, over: [a[i]?.over ?? 0, c.over] })), husk: [need(a[0]), need(b[0])], life: [p0.D.life, p.D.life], ward: [p0.D.ward, p.D.ward], dmg: Math.round((p.dmg / p0.dmg - 1) * 100), tough: Math.round((p.tough / p0.tough - 1) * 100) }; } } finally { if (old) h.gear[s] = old; else delete h.gear[s]; } } best.up = best.v > .01; return best;
  };
  // the one thing a card says about a find: the biggest change it makes, in the numbers you play with. {t, more, up: percent better or worse, v}
  const short = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'm' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n)), WORDN = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
  X.tell = (h, it) => {
    const c = X.compare(h, it); if (!c) return null; const M = c.cards[0], burn = M && M.over[1] > M.to * 1.15, f = M ? burn ? M.over : [M.from, M.to] : [0, 0], pool = [c.life[0] + c.ward[0], c.life[1] + c.ward[1]], o = { v: c.v, up: Math.round((Math.exp(c.v) - 1) * 100), slot: c.slot, more: '' };
    // it never names a loss for something that is better, or a gain for something that is worse
    const way = o.up >= 1 ? 1 : o.up <= -1 ? -1 : 0, ok = d => !way || d * way > 0, kf = f[1] / Math.max(1, f[0]) - 1, kp = pool[1] / Math.max(1, pool[0]) - 1, dm = ok(c.dmg) ? Math.abs(c.dmg) : 0, tg = ok(c.tough) ? Math.abs(c.tough) : 0, sk = M && SKILLS[h.skills[M.slot]?.id];
    if (M && Math.abs(kf) > .02 && ok(kf) && dm >= tg * .5) { o.t = `${M.n} ${short(f[0])} to ${short(f[1])}${burn ? `, ${{ fire: 'burn', void: 'poison', phys: 'bleed' }[sk?.ty] || 'ailments'} counted` : ''}`; const [a, b] = c.husk; if (b < a && b < 7) o.more = `Kills an ordinary monster in ${WORDN[b]}${a < 7 ? ', not ' + WORDN[a] : ''}`; }
    else if (Math.abs(kp) > .02 && ok(kp) && Math.abs(kp) * 100 > tg * .4 && tg) o.t = `Life and ward ${short(pool[0])} to ${short(pool[1])}`; else if (dm || tg) o.t = dm >= tg ? `${dm}% ${c.dmg < 0 ? 'less' : 'more'} damage` : `${tg}% ${c.tough < 0 ? 'less' : 'more'} toughness`; else o.t = 'No change for this build'; if (way > 0 && !o.more) { const other = / damage$/.test(o.t) || M && o.t.startsWith(M.n) ? [tg, 'tougher'] : [dm, 'more damage']; if (other[0] >= 4) o.more = `And ${other[0]}% ${other[1]}`; } return o;
  };

  // ================= taking things home =================
  // everything you are given goes through here. A second copy of a Named or Kept item melts into the first: the higher item level, and the better of each number. Returns the item you now own; it.melt counts the copies in it
  X.gain = (h, it) => {
    if (it.r > 2 && !it.cor) { const same = x => x && x.r === it.r && (it.r === 3 ? x.u === it.u : x.kp === it.kp), o = Object.values(h.gear).find(same) || h.bag.find(same); if (o && o !== it) { o.il = Math.max(o.il, it.il); for (const k in it.um) { const a = o.um[k], b = it.um[k]; if (a == null || (k === 'more_taken' ? b < a : b > a)) o.um[k] = b; } o.melt = (o.melt || 0) + 1; return o; } }
    h.bag.push(it); return it;
  };
  // the boss's chest waits on the hero (h.chest = {items, keep}) until it is emptied, so a closed page loses nothing. Take one by its place; what you leave turns to salt
  X.takeChest = (h, i) => { const L = h.chest, it = L?.items[i]; if (!it) return null; L.items[i] = null; if (--L.keep < 1 || !L.items.some(Boolean)) { for (const x of L.items) if (x) h.dust += X.salt(x); h.chest = null; } return X.gain(h, it); };
  // three Named items, one to keep: h.named = [items]
  X.takeNamed = (h, i) => { const it = h.named?.[i]; if (!it) return null; h.named = null; return X.gain(h, it); };
  X.bestOf = (h, L) => L.reduce((b, it, i) => { if (!it) return b; const v = X.compare(h, it)?.v ?? -9; return b < 0 || v > b[1] ? [i, v] : b; }, -1)[0] ?? -1;
  return X;
})();
if (typeof module !== 'undefined') { module.exports = globalThis.IT = IT; if (require.main === module && process.argv[2] === 'ref') { const fs = require('fs'), p = __dirname + '/items_data.js', REFS = JSON.stringify(IT.makeRef(+process.argv[3] || 6000)); let s = fs.readFileSync(p, 'utf8').replace(/\n?\/\/ REF.*\nconst ITREF = .*\n/, '\n'); const at = s.indexOf("\nif (typeof module !== 'undefined') module.exports"); s = s.slice(0, at) + '\n// REF: how rare finds score, by base and by the best tier their level allows. Made by: node items.js ref\nconst ITREF = ' + REFS + ';\n' + s.slice(at + 1).replace(/INKSALT \}/, 'INKSALT, ITREF }'); fs.writeFileSync(p, s); console.log('ITREF written'); } }
