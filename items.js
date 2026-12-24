'use strict';
// GRAVETIDE - items, crafting, appraisal, inks, monster intents and pay-offs. No DOM in here. Loaded after engine.js, which calls it.
// One rule: IT.pool() and the dice read the same table (entries), and IT.threat() and the monsters read the same intent.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));

const IT = (() => {
  const X = {}, r1 = v => Math.round(v * 10) / 10, sum = L => L.reduce((a, b) => a + b, 0), baseOf = it => BASES[it.b], sideCap = it => baseOf(it).kind === 'jewel' ? 2 : 3, isTop = m => m.t === 1 || !!AFX[m.a].tv && !Object.keys(AFX[m.a].tv).some(t => t < m.t);
  const T = X.T = { raise: { 7: 6, 6: 10, 5: 18, 4: 36, 3: 90 }, hold: 160, markW: 2.5, stone: 1.5, lift: [2, 6, 30, 160], worked: .3 };

  // ================= what is on an item =================
  const refV = {}; for (const a of AFFIX) for (const [k, v] of [[a.k, a.v], [a.k2, a.v2]]) if (k) refV[k] = Math.max(refV[k] || 0, Math.abs(v)); // the most one line gives, by stat
  const tvAt = (a, t) => a.tv[t] ?? a.tv[Object.keys(a.tv).map(Number).filter(x => x >= t)[0]] ?? a.tv[Math.max(...Object.keys(a.tv))];
  const spread = (v, t) => { const [lo, hi] = TIER_F[t], s = v < 0 ? -1 : 1, q = x => Math.max(1, Math.abs(v) < 5 ? Math.round(x) : Math.round(x)); return [s * q(Math.abs(v) * lo), s * q(Math.abs(v) * hi)]; };
  const rangeOf = X.rangeOf = (a, t, two) => a.tv && !two ? [tvAt(a, t), tvAt(a, t)] : spread(two ? a.v2 : a.v, t);
  const rollIn = ([lo, hi]) => { if (lo === hi) return lo; const s = lo < 0 ? -1 : 1, a = Math.abs(lo), b = Math.abs(hi); return s * (a + Math.floor(rng() * (b - a + 1))); };
  const mkMod = (a, t) => { const A = AFX[a], m = { a, t, v: rollIn(rangeOf(A, t)) }; if (A.k2) m.v2 = rollIn(rangeOf(A, t, 1)); return m; };
  X.rollVal = (a, t) => rollIn(rangeOf(AFX[a], t));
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
  const tierSum = il => { let s = 0; for (let t = 1; t < 9; t++) s += tierW(il, t); return s; };
  const lean = (it, a) => { const w = BASEW[baseOf(it).n] || {}; let x = a.w * (a.mark != null ? T.markW : 1); for (const g of a.tags) x *= w[g] ?? 1; return x; };
  const memo = new Map(); // the full list for a base, level and marks: nothing on the item changes it
  const table = it => { const k = it.b + '|' + TIER_L.findIndex((l, i) => i && it.il >= l) + '|' + (it.marks || []).join(); let L = memo.get(k); if (L) return L; L = []; const ts = tierSum(it.il); for (const a of AFFIX) { if (!a.kinds.includes(baseOf(it).kind) || a.mark != null && !(it.marks || []).includes(a.mark)) continue; const w = lean(it, a); for (let t = 1; t < 9; t++) if (!a.tv || a.tv[t] != null) { const p = tierW(it.il, t); if (p) L.push({ a, t, w: w * p / ts }); } } memo.set(k, L); if (memo.size > 600) memo.delete(memo.keys().next().value); return L; };
  // entries still open to this item, given what it already carries
  const entries = (it, grp) => { const cap = it.r === 2 ? sideCap(it) : 1, n = { p: 0, s: 0 }, fam = new Set(); for (const m of it.mods) { n[AFX[m.a].ps]++; fam.add(AFX[m.a].fam); } return table(it).filter(e => n[e.a.ps] < cap && !fam.has(e.a.fam) && (!grp || e.a.tn === grp)); };
  const roll = L => { let x = rng() * L.reduce((a, e) => a + e.w, 0); for (const e of L) if ((x -= e.w) <= 0) return e; return L[L.length - 1]; };
  X.rollMod = (it, grp) => { const L = entries(it, grp); if (!L.length) return false; const e = roll(L); it.mods.push(mkMod(e.a.id, e.t)); it.tv = 8; return true; };
  const countW = it => baseOf(it).kind === 'jewel' ? [[3, 50], [4, 50]] : [[4, 55], [5, 32], [6, 13]];
  const heldMods = it => (it.mods || []).filter((m, i) => i === it.salt || it.hold && AFX[m.a].ps === it.hold);
  // a fresh set of lines. A salted line, and a held side, stay
  X.rollRare = it => { const lock = it.salt != null ? it.mods[it.salt] : null, keep = heldMods(it); it.mods = keep.slice(); it.r = 2; it.tv = 8; const n = wpick(countW(it), x => x[1])[0]; while (it.mods.length < n && X.rollMod(it)); if (lock) it.salt = it.mods.indexOf(lock); };
  // what a new find is made like, before its lines are rolled
  X.birth = it => { if (it.r > 2) return it; it.tv = 8; if (baseOf(it).kind !== 'jewel') { const i = MAKES.indexOf(wpick(MAKES, m => m.w)); if (i) it.make = i; } return it; };
  X.grown = it => { if (it.r === 2 && it.il >= ITDROP.saltLvl && rng() * 100 < ITDROP.salt) it.salt = ri(0, it.mods.length - 1); return it; };
  // a mark opens a pool. A magic or rare find gives up one line, if it can, for a line from the wider table
  X.mark = (it, m) => { if (it.r > 2 || !MARKS[m] || baseOf(it).kind === 'jewel') return it; it.marks = it.marks || []; if (it.marks.includes(m)) return it; it.marks.push(m); if (it.r > 0 && it.mods.length) { const L = it.mods.map((x, i) => i).filter(i => i !== it.salt && it.mods[i].t > 1); if (L.length) { const i = pick(L), old = it.mods[i], lock = it.salt != null ? it.mods[it.salt] : null; it.mods.splice(i, 1); if (!X.rollMod(it)) it.mods.splice(i, 0, old); if (lock) it.salt = it.mods.indexOf(lock); } } return it; };

  // ================= the bench =================
  const lowest = it => { let b = -1; it.mods.forEach((m, i) => { if (i !== it.salt && !(it.hold && AFX[m.a].ps === it.hold) && better(it, m) && (b < 0 || m.t > it.mods[b].t)) b = i; }); return b; };
  const better = (it, m) => { const a = AFX[m.a]; for (let t = m.t - 1; t > 0; t--) if (it.il >= TIER_L[t] && (!a.tv || a.tv[t] != null)) return t; return 0; };
  const loose = it => it.mods.map((m, i) => i).filter(i => i !== it.salt && !(it.hold && AFX[it.mods[i].a].ps === it.hold));
  X.canCraft = (it, c, tin) => {
    if (!it || it.cor || it.r > 3) return false; fix(it); const cap = sideCap(it) * 2;
    switch (c) { case 'kindle': return it.r < 2; case 'flux': return it.r === 2; case 'graft': return it.r === 2 && it.mods.length < cap && entries(it, tin && TINCTURES[tin]?.g).length > 0; case 'sever': return it.r > 0 && it.r < 3 && loose(it).length > 0; case 'radiant': return it.r === 3 ? Object.values(UNIQ[it.u].m).some(Array.isArray) : it.r > 0 && loose(it).length > 0; case 'zenith': return it.r > 0 && it.r < 3 && lowest(it) >= 0; case 'hollow': return true; } return false;
  };
  X.craft = (it, c, tin) => {
    if (!X.canCraft(it, c, tin)) return null; if (it.r < 3) it.sv ??= X.salt(it); const lock = it.salt != null ? it.mods[it.salt] : null, relock = () => { if (lock) it.salt = it.mods.indexOf(lock); }; let out = 'ok';
    if (c === 'kindle' || c === 'flux') { X.rollRare(it); it.n = rareName(it); } if (c === 'graft') X.rollMod(it, tin && TINCTURES[tin]?.g); if (c === 'sever') { it.mods.splice(pick(loose(it)), 1); relock(); }
    if (c === 'radiant') { if (it.r === 3) { const u = UNIQ[it.u]; for (const k in u.m) if (Array.isArray(u.m[k])) it.um[k] = rollIn(u.m[k]); } else for (const i of loose(it)) Object.assign(it.mods[i], mkMod(it.mods[i].a, it.mods[i].t)); }
    if (c === 'zenith') { const m = it.mods[lowest(it)]; Object.assign(m, mkMod(m.a, better(it, m))); }
    if (c === 'hollow') { it.cor = 1; const x = rng(); out = 'nothing'; if (x < .45) { it.cm = pick(CORRUPT).slice(); out = 'gained'; } else if (x < .65) { if (it.r === 3) { for (const k in it.um) if (Array.isArray(UNIQ[it.u].m[k])) it.um[k] = Math.round(it.um[k] * (1.1 + rng() * .25)); } else X.rollRare(it); out = 'changed'; } }
    delete it.hold; return out;
  };
  const rareName = it => pick(RN1) + ' ' + pick(RN2[kindOf(it)] || RN2.x);
  // the UI has already spent the ember; this spends the tincture with it
  X.graft = (h, it, tin) => { ready(h); if (!(h.tinct[tin] > 0) || !X.canCraft(it, 'graft', tin)) return null; h.tinct[tin]--; if (!h.tinct[tin]) delete h.tinct[tin]; return X.craft(it, 'graft', tin); };
  const ACT = { raise: 1, hold: 1, holdp: 1, holds: 1 };
  X.quote = (h, it, act, arg) => {
    if (act === 'holdp' || act === 'holds') { arg = act[4]; act = 'hold'; } const no = why => ({ ok: false, cost: 0, why }); if (!ACT[act] || !it) return no('That cannot be done.'); if (it.cor) return no('A Drowned Ember was used on this. It cannot be changed again.'); if (it.r < 1 || it.r > 2) return no('The bench only takes magic and rare items.'); fix(it);
    const lvl = Math.max(.15, it.il / 70); if (act === 'hold') { if (it.r !== 2) return no('Only rare items can have a side held.'); if (it.hold) return no('One side is already held.'); if (arg !== 'p' && arg !== 's') return no('Choose prefixes or suffixes.'); if (!it.mods.some(m => AFX[m.a].ps === arg)) return no('There is nothing on that side to hold.'); const cost = Math.round(T.hold * lvl); return { ok: h.dust >= cost, cost, why: h.dust >= cost ? '' : `You are ${cost - Math.floor(h.dust)} salt short.` }; }
    const costOf = i => { const m = it.mods[i], t = m && better(it, m); return !m || i === it.salt || !t || !T.raise[t] ? 0 : Math.max(2, Math.round(T.raise[t] * lvl * (AFX[m.a].tv ? 2 : 1))); }; if (arg == null) { const L = it.mods.map((m, i) => costOf(i)).filter(Boolean); if (!L.length) return no('Nothing here can be raised. The bench stops at the third tier.'); const cost = Math.min(...L); return { ok: h.dust >= cost, cost, from: 1, why: h.dust >= cost ? '' : `You are ${cost - Math.floor(h.dust)} salt short.` }; }
    const i = +arg, m = it.mods[i], cost = costOf(i); if (!m) return no('Pick a modifier first.'); if (i === it.salt) return no('That modifier is salted. It cannot be changed.'); if (!cost) return no(better(it, m) ? 'The bench stops at the third tier. A Rising Ember goes further.' : it.il < TIER_L[Math.max(1, m.t - 1)] ? 'The item level is too low for the next tier.' : 'That modifier is at its best tier.'); return { ok: h.dust >= cost, cost, to: better(it, m), why: h.dust >= cost ? '' : `You are ${cost - Math.floor(h.dust)} salt short.` };
  };
  X.bench = (h, it, act, arg) => { if (act === 'raise' && arg == null) return { ok: false, cost: 0, why: 'Pick a modifier first.' }; const q = X.quote(h, it, act, arg); if (!q.ok) return q; h.dust -= q.cost; it.sv ??= X.salt(it); if (act === 'raise') { const m = it.mods[+arg]; Object.assign(m, mkMod(m.a, q.to)); return { ...q, note: text(m) + '.' }; } it.hold = act === 'hold' ? arg : act[4]; return { ...q, note: `The next ember will not change any ${it.hold === 'p' ? 'prefix' : 'suffix'}.` }; };
  // chance that each family ends up on the item after a full reroll. Drawing without putting back is the same as waiting for the first of many clocks, so it can be summed exactly
  function rerollOdds(it) {
    const keep = heldMods(it), base = { p: 0, s: 0 }, fams = new Set(), cap = sideCap(it); for (const m of keep) { base[AFX[m.a].ps]++; fams.add(AFX[m.a].fam); } const F = {}; for (const e of table(it)) if (!fams.has(e.a.fam)) { const f = F[e.a.fam] = F[e.a.fam] || { ps: e.a.ps, w: 0, p: 0 }; f.w += e.w; } const L = Object.values(F), W = L.reduce((a, f) => a + f.w, 0); for (const f of L) f.w /= W;
    const conv = (d, p) => { if (d.length < 2) return; for (let i = d.length - 1; i > 0; i--) d[i] = (i === d.length - 1 ? d[i] : d[i] * (1 - p)) + d[i - 1] * p; d[0] *= 1 - p; }, room = { p: cap - base.p, s: cap - base.s }, N = 160, tot = 9, cw = countW(it), cs = cw.reduce((a, c) => a + c[1], 0);
    // time runs as u in 0..1 with t = tot * u^2, fine near the start where most is decided
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, t = tot * 40 * u * u * u, dt = tot * 40 * 3 * u * u / N, D = { p: Array(room.p + 1).fill(0), s: Array(room.s + 1).fill(0) }; D.p[0] = D.s[0] = 1; for (const f of L) conv(D[f.ps], 1 - Math.exp(-f.w * t)); // the last cell means "full"
      for (const f of L) { const o = f.ps === 'p' ? 's' : 'p', q = 1 - Math.exp(-f.w * t); if (!room[f.ps]) continue; const own = Array(room[f.ps] + 1).fill(0); own[0] = 1; for (const g of L) if (g !== f && g.ps === f.ps) conv(own, 1 - Math.exp(-g.w * t)); let ok = 0; for (const [n, w] of cw) { const left = n - keep.length; for (let a = 0; a < room[f.ps]; a++) for (let b = 0; b <= room[o]; b++) if (a + b < left) ok += own[a] * D[o][b] * w / cs; } f.p += f.w * (1 - q) * ok * dt; } }
    return { F, W };
  }
  const oddsMemo = new Map();
  X.pool = (h, it, ember, tin) => {
    if (!it) return []; fix(it); if (!X.canCraft(it, ember, tin)) return []; const row = (e, p) => ({ a: e.a.id, text: poolText(e.a, e.t), n: tierName(e.a, e.t), tier: e.t, pct: r2(p * 100), kind: kindOfA(e.a), top: isTop({ a: e.a.id, t: e.t }), mark: e.a.mark });
    if (ember === 'graft') { const L = entries(it, tin && TINCTURES[tin]?.g), s = L.reduce((a, e) => a + e.w, 0); return L.map(e => row(e, e.w / s)).sort((a, b) => b.pct - a.pct); }
    if (ember === 'kindle' || ember === 'flux') { const key = it.b + '|' + it.il + '|' + (it.marks || []) + '|' + heldMods(it).map(m => m.a); let L = oddsMemo.get(key); if (!L) { const { F, W } = rerollOdds(it); L = table(it).filter(e => F[e.a.fam]).map(e => row(e, F[e.a.fam].p * (e.w / W) / F[e.a.fam].w)).sort((a, b) => b.pct - a.pct); oddsMemo.set(key, L); if (oddsMemo.size > 40) oddsMemo.delete(oddsMemo.keys().next().value); } return L; }
    const one = (m, p, s) => ({ a: m.a, text: s || text(m), n: tierName(AFX[m.a], m.t), tier: m.t, pct: r2(p * 100), kind: kindOfA(AFX[m.a]), top: isTop(m) });
    if (ember === 'sever') { const L = loose(it); return L.map(i => ({ ...one(it.mods[i], 1 / L.length), lose: 1 })); } if (ember === 'zenith') { const m = it.mods[lowest(it)], t = better(it, m); return [{ ...one({ ...m, t }, 1, poolText(AFX[m.a], t)), was: text(m) }]; }
    if (ember === 'radiant') return it.r === 3 ? Object.keys(UNIQ[it.u].m).filter(k => Array.isArray(UNIQ[it.u].m[k])).map(k => ({ text: `${fmt(k, UNIQ[it.u].m[k][0])} to ${fmt(k, UNIQ[it.u].m[k][1])}`, tier: 0, pct: 100, kind: 'uniq' })) : loose(it).map(i => one(it.mods[i], 1, poolText(AFX[it.mods[i].a], it.mods[i].t)));
    if (ember === 'hollow') return [...CORRUPT.map(([k, v]) => ({ text: 'Gains ' + fmt(k, v), tier: 0, pct: r2(45 / CORRUPT.length), kind: 'corr' })), { text: it.r === 3 ? 'Every number that can vary rises by 10% or more' : it.salt != null ? 'Every modifier changes except the salted one' : 'Every modifier changes', tier: 0, pct: 20, kind: 'corr' }, { text: 'No change', tier: 0, pct: 35, kind: 'corr' }]; return [];
  };
  const r2 = v => v >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 1000) / 1000;

  // ================= words =================
  const kindOfA = a => a.mark != null ? 'mark' : a.k.startsWith('cd_') ? 'card' : a.ps === 'p' ? 'pre' : 'suf', tierName = X.tierName = (a, t) => `${a.n}${a.tv && Object.keys(a.tv).length === 1 ? '' : ', ' + TIER_N[t]}`.replace(/^o/, 'O');
  const low = s => s.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
  const text = X.text = m => { const a = AFX[m.a]; return fmt(a.k, m.v) + (a.k2 ? ', ' + low(fmt(a.k2, m.v2 ?? rangeOf(a, m.t, 1)[1])) : ''); };
  const span = (k, [lo, hi]) => lo === hi ? fmt(k, lo) : fmt(k, hi).replace(String(Math.abs(hi)), `${Math.abs(lo)} to ${Math.abs(hi)}`), poolText = (a, t) => span(a.k, rangeOf(a, t)) + (a.k2 ? ', ' + low(span(a.k2, rangeOf(a, t, 1))) : '');
  // every line of an item. mi: its place in item.mods, which is what bench('raise') takes
  X.lines = it => {
    const o = []; if (!it) return o; fix(it); const b = baseOf(it), f = MAKES[it.make || 0]; for (const k in b.imp) { const l = fmt(k, (b.imp[k][0] + b.imp[k][1] * it.il) * f.f); if (l) o.push({ text: l, kind: 'imp', make: it.make || 0, range: it.make ? `${f.n}: ${Math.round((f.f - 1) * 100)}% better than plain` : '' }); }
    (it.mods || []).forEach((m, mi) => { const a = AFX[m.a]; if (!a) return; const R = rangeOf(a, m.t), one = (R0, v) => R0[0] === R0[1] ? 1 : clamp((Math.abs(v) - Math.abs(R0[0])) / Math.abs(R0[1] - R0[0]), 0, 1), q = a.k2 ? (one(R, m.v) + one(rangeOf(a, m.t, 1), m.v2)) / 2 : one(R, m.v), tv = a.tv ? Object.keys(a.tv).map(Number) : null, lo = rangeOf(a, tv ? Math.max(...tv) : 8)[0], hi = rangeOf(a, 1)[1]; o.push({ text: text(m), tier: m.t, q, range: R[0] === R[1] ? tv && tv.length > 1 ? `${lo} to ${hi} across tiers` : 'always' : `${Math.abs(R[0])} to ${Math.abs(R[1])}`, full: lo === hi ? '' : `${Math.abs(lo)} to ${Math.abs(hi)}`, kind: kindOfA(a), side: a.ps, salted: mi === it.salt, held: it.hold === a.ps, fam: tierName(a, m.t), top: isTop(m), mark: a.mark, mi }); });
    const u = it.r === 3 ? UNIQ[it.u] : it.r === 4 && typeof KEPT !== 'undefined' ? KEPT[it.kp] : null; for (const k in it.um || {}) { const l = fmt(k, it.um[k]); if (!l) continue; const R = u?.m[k]; o.push({ text: l, kind: 'uniq', ...(Array.isArray(R) && R[0] !== R[1] ? { q: clamp((it.um[k] - R[0]) / (R[1] - R[0]), 0, 1), range: `${R[0]} to ${R[1]}` } : {}) }); }
    if (it.cor && it.cm) o.push({ text: fmt(it.cm[0], it.cm[1]), kind: 'corr' }); return o;
  };
  X.makeName = it => it.make ? MAKES[it.make].n : ''; X.markNames = it => (it.marks || []).map(m => MARKS[m].n);

  // ================= appraisal =================
  // what a build wants from a line, out of 10 for the best line there is. Anything not named here is worth `any`
  const DEF = { life: 8, inc_life: 7, ward: 6, inc_ward: 4.5, armour: 3, evasion: 4.5, inc_def: 3, res_fire: 5, res_cold: 5, res_light: 5, res_void: 4.5, res_max: 6, regen: 3.5, lok: 3, block: 4.5, leech: 5, more_life: 9, more_ward: 6, more_taken: 9, wardrate: 5, wok: 3, dr_full: 4, dr_far: 4, dr_big: 4.5, dr_dot: 2.5, dr_kill: 4, g_rite: 3, g_idle: 3, haste: 5, mana: 9, draw: 10, flask: 7, iiq: 4, iir: 4, lvl_all: 13, more_dmg: 9, inc_dmg: 7, cap: .3, cd_cut: 5, cd_third: 5.5, cd_back: 4, cd_cull: 8, cd_open: 2, cd_wave: 7, cd_rdraw: 8, cd_sw: 8, cd_bank: 3, cd_keep: 8, cd_tonic: 8, cd_out: 3, cd_heldw: 2, cd_frz: 2, cd_two: 1, cd_lvl2: 6.5, cd_rites: 3, cd_echor: 6, cd_echo1: 7, cd_echo2: 5, copies: 5, gen: 4.5 };
  const COND = { c_full: 6, c_front: 6, c_far: 6, c_rite: 6, c_boss: 6.5, c_fresh: 6, c_hurt: 6, c_crowd: 6, c_kill: 6.5, c_hand: 5, c_empty: 5, c_high: 5.5, c_low: 5, c_lone: 4.5, c_wound: 5, c_sw: 5.5, c_wind: 4, cd_last: 6, cd_first: 6, cd_big: 5, cd_free: 4, cd_after: 5, cd_alt: 6, cd_fifth: 5, cd_inkp: 6, cd_plain: 5, cd_same: 6, cd_diff: 6, cd_pay: 5, cd_ritep: 5, cd_throw: 4 };
  const spell = (ty, ail) => ({ inc_spell: 9, more_spell: 9, ['inc_' + ty]: 8, ['more_' + ty]: 9.5, ['add_' + ty]: 7, ['gain_' + ty]: 8, ['lvl_' + ty]: 15, inc_area: 6, rad: 9, crit: 4, critm: 4.5, critb: 8, pen: 7, [ail]: 5, ['c_' + ({ burnC: 'burn', freezeC: 'frz', shockC: 'shock', poisonC: 'pois', bleedC: 'bleed' }[ail])]: 7, inc_ail: 5 }), swing = (ty, ail) => ({ ...spell(ty, ail), inc_spell: 0, more_spell: 0, ['lvl_' + ty]: 9, wlocal: 18, inc_attack: 8, add_phys: 7, inc_area: ty === 'phys' ? 5 : 1 });
  const BUILDS = [
    { id: 'fire', n: 'Cinder spells', m: { ...spell('fire', 'burnC'), inc_dot: 6, inc_ail: 7, expC: 5, expP: 4, ailT: 4 }, ok: s => s.ty === 'fire' && !s.tags.includes('minion') }, { id: 'cold', n: 'Rime spells', m: { ...spell('cold', 'freezeC'), freezeC: 8, cd_frz: 6 }, ok: s => s.ty === 'cold' && !s.tags.includes('minion') }, { id: 'light', n: 'Storm spells', m: { ...spell('light', 'shockC'), chain: 9 }, ok: s => s.ty === 'light' && s.tags.includes('spell') }, { id: 'void', n: 'Murk spells', m: { ...spell('void', 'poisonC'), inc_dot: 6 }, ok: s => s.ty === 'void' && s.tags.includes('spell') && !s.dot },
    { id: 'phys', n: 'Iron melee', m: { ...swing('phys', 'bleedC'), rad: 9, cull: 6 }, ok: s => s.ty === 'phys' && s.tags.includes('attack') && !s.tags.includes('proj') }, { id: 'bow', n: 'Bows and throwing', m: { ...swing('phys', 'bleedC'), inc_proj: 8, proj: 10, chain: 8, rad: 0, inc_area: 0, crit: 7 }, ok: s => s.ty === 'phys' && s.tags.includes('proj') }, { id: 'rail', n: 'Storm attacks', m: { ...swing('light', 'shockC'), inc_proj: 7, crit: 7.5, critm: 7, add_light: 7 }, ok: s => s.ty === 'light' && s.tags.includes('attack') },
    { id: 'pois', n: 'Poison', m: { inc_dot: 9.5, more_dot: 10, inc_void: 7, more_void: 8, poisonC: 7, inc_ail: 7, ailT: 7, lvl_void: 12, wlocal: 13, inc_proj: 5, proj: 8, gain_void: 7, add_void: 6, c_pois: 8, inc_spell: 4, rad: 5, inc_area: 3 }, ok: s => s.ty === 'void' }, { id: 'minion', n: 'Minions', m: { inc_minion: 10, more_minion: 10, cap: 10, lvl_minion: 15, lvl_phys: 9, cd_mins: 5, crit: 3, inc_phys: 5, inc_cold: 3, inc_fire: 3, cd_last: 1, cd_first: 1, cd_same: 0, cd_echo1: 2 }, ok: s => s.tags.includes('minion') },
    { id: 'crit', n: 'Single big hits', m: { crit: 9.5, critm: 9.5, critb: 10, pen: 8, wlocal: 12, inc_spell: 6, add_phys: 5, add_cold: 5, add_light: 5, add_fire: 5, more_dmg: 10, c_boss: 8, c_lone: 7, c_fresh: 7.5 }, ok: s => s.shape === 'single' || s.shape === 'column' }, { id: 'find', n: 'Finding more loot', m: { iiq: 10, iir: 10, haste: 8, c_kill: 6 }, ok: () => false },
  ];
  X.BUILDS = BUILDS; const want = (B, k) => B.m[k] ?? DEF[k] ?? COND[k] ?? 0, lineV = (B, k, v) => want(B, k) * Math.min(1.3, Math.abs(v) / (refV[k] || Math.abs(v) || 1));
  // a line counts for a little more than its number, because a great one leaves room for the rest
  const modV = (B, m) => { const a = AFX[m.a]; return Math.pow(lineV(B, a.k, m.v) + (a.k2 ? lineV(B, a.k2, m.v2) : 0), 1.25); };
  const scoreFor = (B, it) => { let s = 0; for (const m of it.mods || []) if (AFX[m.a]) s += modV(B, m); const b = baseOf(it); for (const k in b.imp) s += want(B, k) * .25 * MAKES[it.make || 0].f; if (it.salt != null) { const m = it.mods[it.salt]; if (m) s += modV(B, m) * .15; } return s; }; // what the sea added is left out: it is luck, and it would let rubbish be sold as treasure
  X.score = it => { let b = 0; for (const B of BUILDS) b = Math.max(b, scoreFor(B, it)); return b; };
  const QP = [0, .1, .25, .5, .7, .85, .93, .97, .985, .993, .997, .999, .9997], top0 = il => TIER_L.findIndex((l, i) => i && il >= l);
  // where a score stands among rare finds of the same base and depth, from ITREF
  const pctOf = (it, s) => { const R = typeof ITREF !== 'undefined' && ITREF[it.b]?.[top0(it.il) - 1]; if (!R) return .5; s *= 10; if (s <= R[0]) return 0; for (let i = 1; i < R.length; i++) if (s < R[i]) return QP[i - 1] + (QP[i] - QP[i - 1]) * (s - R[i - 1]) / Math.max(1e-9, R[i] - R[i - 1]); const d = Math.max(1, R[12] - R[10]); return 1 - .0003 * Math.exp(-(s - R[12]) / d * 2.3); };
  const GRADE = X.GRADE = ['Poor', 'Fair', 'Good Find', 'Great Find', 'Once in a Tide'], CUTS = [.5, .85, .98, .998], gradeOf = p => CUTS.filter(c => p >= c).length;
  // salt by standing: about 1 in the middle, 200 at one in a hundred, 2500 at the very top; less for shallow pieces
  const priceAt = (p, il) => Math.max(1, Math.min(2600, Math.pow(.5 / Math.max(3e-4, 1 - p), 1.33)) * Math.pow(Math.min(1, il / 70), 1.5));
  const baseWorth = it => (it.make || 0) + (it.marks?.length || 0) * 1.6 + (it.il >= TIER_L[1] ? 1 : 0), baseP = it => { const w = baseWorth(it); return w >= 5 ? .999 : w >= 4 ? .99 : w >= 3 ? .96 : w >= 2.4 ? .88 : w >= 2 ? .8 : w >= 1 ? .55 : .2; };
  const uniP = it => { const u = (it.r === 4 && typeof KEPT !== 'undefined' ? KEPT[it.kp] : UNIQ[it.u])?.m || {}, L = Object.keys(u).filter(k => Array.isArray(u[k]) && u[k][0] !== u[k][1]).map(k => clamp((it.um[k] - u[k][0]) / (u[k][1] - u[k][0]), 0, 1)); const n = L.length; if (!n) return .5; const s = sum(L); let p = 0, f = 1; for (let i = 0; i <= Math.floor(s); i++) { if (i) f *= i; let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); p += (i % 2 ? -1 : 1) * c * Math.pow(s - i, n); } let nf = 1; for (let i = 2; i <= n; i++) nf *= i; return clamp(p / nf, 0, 1); }; // chance that a sum of n even rolls falls below this one
  const standing = it => it.r >= 3 ? uniP(it) : it.r === 0 ? baseP(it) : Math.max(pctOf(it, X.score(it)), baseP(it) * (it.r === 1 ? .9 : .55));
  X.salt = it => { if (!it) return 0; if (it.k === 'ink') return INKSALT[(INKS[it.id]?.g || 1) - 1] * (it.n || 1); if (it.k === 'tinct') return (TINCTURES[it.id]?.salt || 0) * (it.n || 1); if (it.r === 3) { fix(it); return Math.round((UNIQ[it.u]?.il > 40 ? 90 : 45) * (1 + 2 * Math.pow(uniP(it), 4))); } if (it.r === 4) return 5000; fix(it); const v = Math.round(it.r === 0 ? priceAt(baseP(it), it.il) * .35 + .65 : priceAt(standing(it), it.il)); return Number.isFinite(it.sv) ? Math.max(1, Math.min(v, it.sv), Math.round(v * T.worked)) : v; }; // sv: what a piece was worth before anyone worked on it
  const heroBuild = h => h?.skills?.main && SKILLS[h.skills.main.id] ? BUILDS.find(b => b.ok(SKILLS[h.skills.main.id])) : null;
  X.appraise = (h, it) => {
    fix(it); const p = standing(it), g = it.r === 4 ? 4 : it.r === 3 ? Math.max(2, gradeOf(p)) : gradeOf(p), S = BUILDS.map(B => [B, scoreFor(B, it)]).sort((a, b) => b[1] - a[1]), L = X.lines(it), hb = heroBuild(h), top = S[0][1], mineS = hb ? scoreFor(hb, it) : 0, B = S[0][0];
    const best = (it.mods || []).map((m, i) => [L.findIndex(l => l.mi === i), modV(B, m)]).filter(x => x[0] >= 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]), who = S.filter(x => x[1] > top * .85).slice(0, 3).map(x => x[0].n), mine = !!hb && it.r > 0 && mineS >= top * .85 && (it.r > 2 || p >= .5);
    if (it.r === 0) who.length = 0; if (it.r === 0 && baseWorth(it) >= 2) who.push('Crafting'); if (mine) who.unshift(`Your ${CLASSES[h.cls].n}`); return { grade: g, name: GRADE[g], p, pct: r2(Math.max(.03, (1 - p) * 100)), salt: typeof EG !== 'undefined' ? EG.saltOf(it) : X.salt(it), best: best.length ? best : L.length ? [L.findIndex(l => l.kind === 'uniq') >= 0 ? L.findIndex(l => l.kind === 'uniq') : 0] : [], who, mine };
  };
  // what a drop says about itself as it lands
  X.found = (h, it) => { fix(it); const p = standing(it), g = it.r === 4 ? 4 : it.r === 3 ? Math.max(2, gradeOf(p)) : gradeOf(p), o = { grade: g, pct: r2(Math.max(.03, (1 - p) * 100)) }; if (g > 1 || it.r > 2) { const a = X.appraise(h, it), l = X.lines(it)[a.best[0]]; o.best = l ? l.text : ''; o.mine = a.mine; } return o; };
  // samples drops and prints the reference table: node items.js ref
  X.makeRef = (n = 6000) => BASES.map(b => TIER_L.slice(1).map((l, i) => { const S = []; for (let j = 0; j < n; j++) { const it = makeItem(l, 2, { b: b.i }); if (l >= 48 && rng() < .14) X.mark(it, ri(0, 5)); S.push(X.score(it)); } S.sort((a, b) => a - b); return QP.map(p => Math.round(10 * S[Math.min(n - 1, Math.floor(p * n))])); }));

  // ================= charts speak the same language =================
  // c.mt[i] = [tier, roll within the tier 0-1] for each danger i on the chart; c.salt = the danger nothing can change. A deeper line is worse to meet and pays more.
  // endgame.js calls chartRoll after it changes c.m, and reads chartMod wherever it reads CHARTMODS[i].m or .pay. A chart without c.mt is worth exactly what the table says
  const CPAY = [0, 1.5, 1.32, 1.16, 1.02, .9, .8, .7, .62];
  X.chartRoll = (c, fresh) => { const il = dropLvl(Math.min(16, c.t), 1), old = c.mt || {}, mt = {}; if (c.salt != null && !c.m.includes(c.salt)) delete c.salt; for (const i of c.m) mt[i] = old[i] && (!fresh || i === c.salt) ? old[i] : [wpick([1, 2, 3, 4, 5, 6, 7, 8], t => tierW(il, t)), Math.round(rng() * 100) / 100]; c.mt = mt; return c; };
  X.chartSalt = c => { if (c.salt == null && c.m.length && c.r === 2 && rng() * 100 < ITDROP.salt * 2) c.salt = pick(c.m); return c; }; // for a chart as it drops
  X.chartMod = (c, i) => { const M = CHARTMODS[i], r = c.mt?.[i], pf = r ? CPAY[r[0]] * (.96 + .08 * r[1]) : 1, df = 1 + (pf - 1) * .6, m = {}, pay = {}; let t = M.t; for (const k in M.m) { const v = M.m[k]; m[k] = Math.abs(v) < 5 ? v : Math.round(v * df); } const v0 = Object.values(M.m).find(v => Math.abs(v) > 5); if (v0) t = t.replace(new RegExp(`\\b${Math.abs(v0)}%`, 'g'), Math.abs(Math.round(v0 * df)) + '%'); for (const k in M.pay) pay[k] = Math.round(M.pay[k] * pf); return { i, m, pay, text: t, n: M.n, tier: r ? r[0] : null, q: r ? r[1] : null, salted: c.salt === i, fam: r ? `${M.n}, ${TIER_N[r[0]]}` : M.n }; };

  // ================= the hero =================
  const ready = X.migrate = h => { if (!h) return h; TR.migrate(h); if (!h.inks || typeof h.inks !== 'object') h.inks = {}; if (!h.tinct || typeof h.tinct !== 'object') h.tinct = {}; for (const [s, n] of [['main', 5], ['second', 3]]) { const k = h.skills?.[s]; if (k) { if (!Array.isArray(k.ink)) k.ink = []; k.ink = Array.from({ length: n }, (_, i) => INKS[k.ink[i]] ? k.ink[i] : null); } } if (h.itv !== 1) { for (const it of [...(h.bag || []), ...Object.values(h.gear || {}), ...(h.pending?.loot || [])]) fix(it); h.itv = 1; } return h; };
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
    c_full: C => C.D.ward > 0 && C.ward >= C.D.ward * .999, c_front: (C, e) => !!e && e.y + e.h - 1 === ROWS - 1, c_far: (C, e) => !!e && e.y < 2, c_rite: C => !!C.rited, c_frz: (C, e) => !!e && (e.frz > 0 || e.chill > 0), c_burn: (C, e) => !!e?.burn, c_pois: (C, e) => !!e?.pois.length, c_shock: (C, e) => e?.shockT > 0, c_bleed: (C, e) => !!e?.bleed,
    c_low: C => C.life < C.D.life / 2, c_high: C => C.life >= C.D.life * .999, c_boss: (C, e) => e?.r > 1, c_fresh: (C, e) => !!e && e.hp >= e.max * .999, c_hurt: (C, e) => !!e && e.hp < e.max / 2, c_lone: (C, e) => !!e && C.around(...C.pos(e), 1.5 + (e.w - 1) / 2).length <= 1, c_crowd: C => C.ents.size > 5, c_empty: (C, e, x) => (x ? x.left : C.mana) < 1, c_hand: (C, e, x) => (x ? x.held : C.hand.length) > 3, c_wind: (C, e) => !!e && (!!e.wind || !!e.ready), c_kill: C => C.killedThisTurn > 0, c_wound: C => !!C.wounded, c_sw: C => C.momT > 0,
  };
  const KEYS_T = Object.keys(TARG), KEYS_C = Object.keys(CARD_C);
  // everything about the card in play, or the one being looked at, that its bonuses ask about
  const about = X.about = (C, card) => { const I = X.card(C, card), cost = C.costOf(card); return { card, I, cost, first: !C.played, idx: C.played, prev: C.prev || null, last: C.hand.length === 1 || !C.hand.includes(card) && !C.hand.length, held: C.hand.includes(card) ? C.hand.length - 1 : C.hand.length, left: Math.max(0, C.mana - cost), nth: C.plays?.[I.id] || 0, kinds: Object.keys(C.plays || {}).filter(k => k !== I.id).length, inkN: C.inkN || 0, mainN: C.mainN || 0 }; };
  const ctx = (C, I) => C.casting ? C.now && I.slot === C.now.card.s ? C.now : null : C.look ? C.lookAt && C.lookAt.card === C.look && C.lookAt.at === C.ev.length ? C.lookAt : (C.lookAt = Object.assign(about(C, C.look), { at: C.ev.length })) : null;
  X.cost = (C, card, c) => { const k = inkOf(card)?.kind, I = C.K[card.s]; if (k === 'lead' || k === 'ballast') c++; if (k === 'skim') c--; c = TR.cost(C, card, c); if (C.levy && !C.played) c++; if (C.S.cd_third && C.plays?.[I.id] === 2) return 0; if (C.S.cd_cut && !C.played) c -= C.S.cd_cut; return Math.max(0, c); };
  // the card as its ink makes it
  const FAMINK = { coal: ['fire', 'burnC', 60], hoar: ['cold', 'freezeC', 20], copper: ['light', 'shockC', 45], rust: ['phys', 'bleedC', 60], bog: ['void', 'poisonC', 25] }, cache = new WeakMap();
  X.card = (C, card) => {
    const I = C.K[card.s], k = inkOf(card); if (!k || I.kind !== 'skill') return I; let m = cache.get(I); if (!m) cache.set(I, m = {}); if (m[k.id]) return m[k.id]; const J = m[k.id] = { ...I, S: { ...I.S }, raw: { ...I.raw }, ink: k, src: I.id + ':' + k.kind }, F = FAMINK[k.kind];
    if (F) { J.raw[F[0]] += I.total * k.v / 100; J.total += I.total * k.v / 100; J.S[F[1]] += F[2]; J.fam = F[0]; } if (k.kind === 'chalk') J.S.hexhit = Math.max(J.S.hexhit, k.v); if (k.kind === 'spill') { if (I.sk.tags.includes('area') && I.sk.shape !== 'all') J.rad++; else if (I.sk.shape === 'chain') J.chain += 2; else J.proj += 2; } return J;
  };
  const inkMul = (C, x) => { const k = x && inkOf(x.card); if (!k) return 1; const v = k.v / 100; switch (k.kind) { case 'tideline': return x.last ? 1 + v : 1; case 'lantern': return x.first ? 1 + v : 1; case 'slackrope': case 'spill': case 'hook': return v; case 'ballast': case 'passing': return 1 + v; case 'skim': case 'wick': return 1 - v; case 'saltstain': return 1 + v * x.inkN; case 'shelf': return 1 + v * Math.min(3, x.card.shelf || 0); case 'chorus': return 1 + v * x.nth; case 'oddone': return x.prev && x.prev !== x.I.id ? 1 + v : 1; } return 1; };
  X.cardMul = C => { const x = C.casting ? C.now : C.look ? ctx(C, C.K[C.look.s]) : null; return inkMul(C, x); };
  X.mine = (C, I, e) => { const S = C.S, x = I.minion && !C.casting ? null : ctx(C, I); let p = 0; for (const k of KEYS_T) if (I.S[k] && TARG[k](C, e, x)) p += I.S[k]; if (x) { for (const k of KEYS_C) if (S[k] && CARD_C[k](x)) p += S[k]; p += S.cd_same * x.nth + S.cd_diff * x.kinds; } return (1 + p / 100) * TR.mine(C, I, e, x); };
  const HAS = { frz: e => e.frz > 0 && e.frzBy, pois: e => e.pois.length && (e.pois.some(p => p.by && (p.by.src || p.by.id)) ? e.pois : 0), burn: e => e.burn?.by && (e.burn.by.src || e.burn.by.id), bleed: e => e.bleed?.by && (e.bleed.by.src || e.bleed.by.id), shock: e => e.shockT > 0 && e.shockBy };
  // the pay-off this card would get from this monster now: {n, m} or null
  const payoff = X.payoff = (C, I, e) => { if (!e || e.paidT === C.turn) return null; const me = I.src || I.id; for (const ty of I.fam && I.fam !== I.sk.ty ? [I.sk.ty, I.fam] : [I.sk.ty]) { const P = PAYOFF[ty], by = HAS[P.on](e); if (by && (Array.isArray(by) ? by.some(p => p.by && (p.by.src || p.by.id) !== me) : by !== me)) return { n: P.n, m: P.m * (1 + C.S.cd_pay / 100), ty }; } return null; };
  const shut = (C, e) => e.ty === 'crab' && e.shellT !== C.turn && !e.frz ? 1 - INTENT.crab.shell / 100 : 1;
  // the Glass Ray remembers which cards have hit it this turn. One playing of a card is one lesson, however often it strikes
  const known = X.known = (C, e) => e.learn && e.learnT === C.turn ? e.learn : null, dulled = (C, I, e) => { if (!INTENT[e.ty]?.learn) return 1; const k = known(C, e)?.[I.id]; return k != null && k !== C.played ? 1 - INTENT.ray.learn / 100 : 1; };
  const learns = (C, I, e) => { const m = dulled(C, I, e), k = known(C, e) || {}; if (k[I.id] == null) { e.learn = { ...k, [I.id]: C.played }; e.learnT = C.turn; C.emit({ t: 'learn', id: e.id, s: I.id, n: Object.keys(e.learn).length }); } else if (m < 1 && e.dullP !== C.played) { e.dullP = C.played; C.emit({ t: 'dull', id: e.id }); } return m; };
  // for the preview: the average over the hits this card will land
  X.peek = (C, I, e) => { const P = !I.minion && payoff(C, I, e); let m = P ? P.m : 1; const s = shut(C, e); if (s < 1) { const n = 1 + I.echo + (I.sk.shape === 'proj' && C.ents.size < I.proj ? 1 : 0); m *= (s + n - 1) / n; } return m * dulled(C, I, e); };
  // called once for every hit as it lands
  X.strike = (C, I, e) => { let m = 1; const s = shut(C, e); if (e.ty === 'crab' && e.shellT !== C.turn) { e.shellT = C.turn; if (s < 1) { m *= s; C.emit({ t: 'shell', id: e.id }); } } if (INTENT[e.ty]?.learn) m *= learns(C, I, e); const x = C.casting && C.now; if (x) { let q = x.paid.get(e); if (q === undefined) { const P = payoff(C, I, e); q = P ? P.m : 1; x.paid.set(e, q); if (P) { e.paidT = C.turn; x.comboN = P.n; x.combo = Math.max(x.combo || 0, P.m); x.comboC = (x.comboC || 0) + 1; } } m *= q; x.hits.add(e); } TR.struck(C, I, e); return m; };
  X.armoured = (e, d) => e.mods.includes('stone') ? Math.max(d * .25, d - e.max * T.stone / 100) : d;
  X.ailed = (C, e, k, I) => { const s = I.src || I.id; if (k === 'freeze') { if (C.casting && C.now) C.now.frz.add(e); e.frzBy = s; e.wind = e.aim = e.grip = 0; } if (k === 'shock') e.shockBy = s; };
  X.begin = (C, card) => { C.now = Object.assign(about(C, card), { paid: new Map(), hits: new Set(), frz: new Set(), kills0: C.kills }); C.now.I = X.card(C, card); C.lookAt = null; return C.now.I; };
  X.echo = (C, I) => { if (!C.casting || C.pair || !C.now || C.now.sub || !C.now.echoes) return 0; C.now.echoes = 0; const p = I.slot === 'main' ? C.S.cd_echo1 : I.slot === 'second' ? C.S.cd_echo2 : 0; return p && rng() * 100 < p ? 1 : 0; };
  // casts the card with everything its ink adds
  X.cast = (C, I, y, c) => {
    const x = C.now, k = inkOf(x.card), war = C.buffs.war; x.echoes = 1; if (!I.minion) C.point = (C.at(y, c) || C.targets(I, y, c)[0]?.[0] || {}).id; C.cast(I, y, c); if (!k || I.minion || C.over) return;
    if (k.kind === 'lead' && C.ents.size) { C.buffs.war = war; C.cast(I, y, c, k.v / 100); } if (k.kind === 'secondname' && C.K.second && !C.K.second.minion && C.ents.size) { x.sub = 1; C.now = { ...x, card: { s: 'second' }, I: C.K.second, paid: new Map() }; C.cast(C.K.second, y, c, k.v / 100); C.now = x; x.sub = 0; }
    if (k.kind === 'hook') for (const e of x.hits) if (e.hp > 0) X.push(C, e);
  };
  X.push = (C, e) => { if (e.boss) return; if (e.y > 0 && !C.grid[e.y - 1][e.c]) { C.put(e, 0); e.y--; C.put(e, 1); C.emit({ t: 'move', id: e.id, y: e.y, c: e.c }); X.pushed(C, e); } };
  X.pushed = (C, e) => { e.wind = e.aim = e.grip = 0; if (e.hook) { e.hook = 0; C.emit({ t: 'unhook', id: e.id }); } };
  // ----- damage that goes somewhere else: a Buoy Maid takes half of what is aimed at her neighbours, Choristers split what one of them takes. Returns [who, how much] for the rules and the preview alike -----
  X.spread = (C, e, d) => {
    let L = [[e, d]]; if (!e.boss && INTENT[e.ty]?.take) return L; let B = null, G = null; for (const x of C.ents.values()) if (x.hp > 0 && !x.boss) { const K = INTENT[x.ty]; if (K?.take && !B && x !== e && C.dist(e, x.y, x.c) <= K.r) B = x; if (K?.share && x.ty === e.ty) (G = G || []).push(x); }
    if (B) { const k = INTENT.buoy.take / 100; L = [[e, d * (1 - k)], [B, d * k]]; } if (G && G.length > 1) { const q = L.shift()[1] / G.length; L = [...G.map(x => [x, q]), ...L]; } return L;
  };
  // ----- what happens when one of the newcomers falls -----
  X.boom = (C, e) => e.dmg * INTENT.stoker.x[Math.min(2, e.heat || 0)] * (e.chill ? .7 : 1);
  X.fell = (C, e) => {
    const K = INTENT[e.ty] || {}; if (e.boss || C.whole === 2) return; // when a boss falls the rest just go under
    if (K.heat) { const [y, c] = C.pos(e); (C.bx = C.bx || []).push({ y, c, d: e.max * K.boom / 100, ty: 'fire', r: K.r }); if (e.y >= ROWS - 2) { C.takeHit(X.boom(C, e) * (e.blew ? .9 + rng() * .2 : 1), 'fire', e); if (e.mods.includes('savage') && !C.fell && !C.over) C.takeHit(X.boom(C, e) * .6, 'fire', e); } }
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
  X.care = (C, e, k) => { const K = INTENT[e.ty] || {}; if (K.heat) return k && e.y >= ROWS - 2 && X.boom(C, e) > C.life * .3 ? .5 : 1.15; if (K.split && !k && (e.gen || 0) < K.times) return .8; if (K.raise) return C.last ? .85 : 1.2; if (K.take) return 1.15; if (K.wind && e.wind && k) return 1.5; return K.mend || K.light || K.cage || K.net || K.hook || K.grip && e.grip ? 1.35 : 1; };
  X.rited = (C, I) => {
    const S = C.S, n = C.rited = (C.rited || 0) + 1; if (S.cd_echor && rng() * 100 < S.cd_echor) { C.emit({ t: 'again', id: I.id }); C.rite(I); } if (S.cd_rdraw && n === 1) C.drawN(S.cd_rdraw); if (S.g_rite) C.ward = Math.max(C.ward, Math.min(C.D.ward, C.ward + S.g_rite)); if (S.cd_mins && C.minions.length && C.ents.size) C.minionAct(S.cd_mins / 100);
  };
  X.finish = (C, card, I) => {
    const S = C.S, x = C.now, k = I.kind === 'skill' ? inkOf(card) : null, kills = C.kills - x.kills0; C.now = null; card.shelf = 0; C.plays = C.plays || {}; C.plays[I.id] = (C.plays[I.id] || 0) + 1; C.prev = I.id; if (card.s === 'main') C.mainN = (C.mainN || 0) + 1; if (card.ink) C.inkN = (C.inkN || 0) + 1; if (C.over) return;
    if (x.combo) C.emit({ t: 'combo', n: x.comboN, mul: r1(x.combo), c: x.comboC }); if (I.kind === 'skill') { if (S.cd_frz && x.frz.size > 2) C.drawN(S.cd_frz); if (kills > 2) { if (S.cd_cull && !C.culled) { C.culled = 1; C.drawN(S.cd_cull); } if (S.cd_back && !C.backed) { C.backed = 1; C.gainMana(S.cd_back); } } }
    TR.finish(C); if (S.cd_out && !C.hand.length) C.barrier += (C.D.life + C.D.ward) * S.cd_out / 100;
    if (k) { if (k.kind === 'wick' && card.wt !== C.turn) { card.wt = C.turn; C.drawN(1); } if (k.kind === 'lamprey' && kills) C.heal(C.D.life * k.v / 100); if (k.kind === 'gasp' && kills >= k.v) C.gainMana(1); if (k.kind === 'mortar') C.barrier += (C.D.life + C.D.ward) * k.v / 100; if (k.kind === 'passing') { C.played++; C.skillN++; C.tally(); } if (k.kind === 'slackrope' && kills && card.rt !== C.turn && C.hand.length < 10) { const i = C.disc.indexOf(card); if (i >= 0) { card.rt = C.turn; C.disc.splice(i, 1); C.hand.push(card); C.emit({ t: 'back', u: card.u }); } } }
    X.plan(C);
  };
  // Gilt: the chance of a second set of drops, so on average exactly what it says
  X.gilt = C => { const k = C.casting && C.now ? inkOf(C.now.card) : null; return k?.kind === 'gilt' && rng() * 100 < k.v; };
  // ----- the ends of a turn -----
  X.bank = C => Math.min((C.S.f_bank ? 3 : 0) + (C.S.cd_bank || 0), Math.max(0, C.mana || 0));
  X.startTurn = C => { C.plays = {}; C.prev = null; C.mainN = C.inkN = C.rited = C.culled = C.backed = C.emptied = 0; C.lookAt = C.now = null; for (const e of C.ents.values()) if (e.hook === 1) { e.hook = 2; C.emit({ t: 'hook', id: e.id }); } C.levy = C.levied || 0; C.levied = 0; C.wounded = C.wound; C.wound = 0; if (C.keep) { C.hand.push(...C.keep); C.keep = null; } const S = C.S; if (C.turn === 1 && S.cd_open) C.mana += S.cd_open; if (S.cd_wave && C.waveSeen !== C.wi) C.drawN(S.cd_wave); C.waveSeen = C.wi; };
  // after the draw: pots thrown last turn come down on the hand. A caged card stays in the hand, and cannot be played, until its time is up or the Potman is dead
  X.drawn = C => {
    for (const k of C.hand) if (k.cage && !--k.cage) C.emit({ t: 'uncage', u: k.u }); if (C.netted) { C.emit({ t: 'net', n: C.netted, on: 1 }); C.netted = 0; }
    for (const id of C.pots || []) { const L = C.hand.filter(k => !k.cage && !k.st); if (!L.length || !C.ents.has(id)) continue; const k = pick(L); k.cage = INTENT.potter.cage; k.cageBy = id; C.emit({ t: 'cage', u: k.u, id, n: k.cage }); } C.pots = null;
  };
  X.caged = C => C.hand.filter(k => k.cage).length;
  X.endHand = C => {
    const S = C.S, n = C.held; C.brace = C.mana; if (S.g_idle && C.mana > 0) C.barrier += (C.D.life + C.D.ward) * S.g_idle / 100 * Math.floor(C.mana); if (S.cd_heldw && n) C.ward = Math.max(C.ward, Math.min(C.D.ward, C.ward + S.cd_heldw * n));
    for (const c of C.hand.filter(c => c.ink)) { const k = INKS[c.ink]; if (k.kind === 'shelf') c.shelf = Math.min(3, (c.shelf || 0) + 1); if (k.kind === 'drowner' && !c.cage && C.ents.size && !C.over && C.hand.includes(c)) { const I = X.card(C, c), b = C.best(I); if (!b) continue; C.hand.splice(C.hand.indexOf(c), 1); C.disc.push(c); C.emit({ t: 'play', s: c.s, id: I.id, st: 0, ink: c.ink, auto: 1 }); X.begin(C, c); C.casting = 1; C.cast(I, b.y, b.c, k.v / 100); C.casting = 0; C.now = null; } }
    if (S.cd_throw && n && C.K.main && !C.K.main.minion) for (let i = 0; i < n && C.ents.size && !C.over; i++) { const e = pick([...C.ents.values()]); C.emit({ t: 'proj', id: 'throw', ty: C.K.main.sk.ty, from: null, to: C.pos(e) }); C.hit(C.K.main, e, S.cd_throw / 100); } if (S.cd_throw && n) C.explosions();
    if (S.cd_keep && !S.f_retain && C.hand.length) { C.keep = C.hand.filter(c => !c.cage).sort((a, b) => C.K[b.s].cost - C.K[a.s].cost).slice(0, S.cd_keep); C.hand = C.hand.filter(c => !C.keep.includes(c)); }
  };
  X.hooked = C => { for (const e of C.ents.values()) if (e.hook > 1 && e.hp > 0) return true; return false; };
  X.braced = (C, pre) => Math.round(BRACE[clamp(Math.floor((C.ending ? C.brace : pre && C.mana) || 0), 0, BRACE.length - 1)] / (X.hooked(C) ? 2 : 1)); // pre: what ending the turn now would give
  X.guard = (C, e, crush, pre) => { const S = C.S; let m = TR.guard(C) * (1 - X.braced(C, pre) / 100); if (S.dr_full && TARG.c_full(C)) m *= 1 - S.dr_full / 100; if (S.dr_far && e && e.y + e.h - 1 < ROWS - 1) m *= 1 - S.dr_far / 100; if (S.dr_big && e && (e.boss || crush || e.crush)) m *= 1 - S.dr_big / 100; if (S.dr_kill && C.killedThisTurn > 2) m *= 1 - S.dr_kill / 100; return Math.max(.1, m); };
  X.dotf = C => 1 - Math.min(.9, (C.S.dr_dot || 0) / 100);

  // ================= what an ordinary monster means to do =================
  const plainHit = e => (e.rift ? 1 + (e.riftdmg || 0) / 100 : 1) * (e.y === ROWS - 1 ? 1 : .8) * (e.chill ? .7 : 1);
  const twin = e => e.mods.includes('savage') ? 1.6 : 1;
  // decides once a turn, then keeps the numbers fresh as the field changes
  function intend(C, e) {
    const K = INTENT[e.ty] || {}, near = e.y >= ROWS - 1 || e.sp > 1 && ROWS - 1 - e.y <= e.sp; if (e.frz) return { k: 'none', n: 'is frozen solid', dmg: 0 };
    const soft = e.chill ? .7 : 1, hits = e.y >= ROWS - 1 || near;
    if (K.cage || K.net) return e.wind ? K.net ? { k: 'net', n: 'casts her net. You draw 2 fewer next turn', dmg: e.dmg * K.x * soft } : { k: 'pot', n: 'throws a crab pot and cages a card', dmg: e.dmg * K.x * soft } : { k: 'wait', n: K.net ? 'gathers her net' : 'lifts a crab pot', dmg: 0, next: e.dmg * K.x };
    if (K.heat) { const h = e.heat || 0; if (h < K.heat - 1) return { k: 'stoke', n: `gets hotter. He explodes in ${K.heat - h} turns`, dmg: 0, heat: h }; return { k: 'blow', n: 'explodes', dmg: e.y >= ROWS - 2 ? X.boom(C, e) : 0, heat: h }; }
    if (K.light) { const w = brightest(C, e); return w ? { k: 'light', n: 'lights the strongest', dmg: 0, on: w.id } : { k: 'shoot', n: 'throws his flame', dmg: e.dmg * .8 * soft }; }
    if (K.hook) return e.hook ? { k: 'shoot', n: 'hauls on the rope', dmg: e.dmg * K.x2 * soft } : { k: 'hook', n: 'throws his harpoon', dmg: e.dmg * K.x * soft };
    if (K.roll) { if (!e.wind) return { k: 'wait', n: 'is about to roll', dmg: 0, next: e.y + K.roll >= ROWS - 1 ? e.dmg * K.x : 0, path: X.path(C, e).cells }; const p = X.path(C, e); return { k: 'roll', n: p.end === ROWS - 1 ? 'rolls into you' : 'rolls three rows', dmg: p.end === ROWS - 1 ? e.dmg * K.x * soft : 0, path: p.cells }; }
    if (K.grip && hits) return { k: 'latch', n: e.grip ? 'feeds on you' : 'latches on', dmg: e.dmg * (1 + K.grip / 100 * (e.grip || 0)) * soft, grip: e.grip || 0 };
    if (K.aim) return e.aim ? { k: 'shoot', n: 'shoots', dmg: e.dmg * K.x * (e.chill ? .7 : 1) } : { k: 'wait', n: 'takes aim', dmg: 0, next: e.dmg * K.x };
    if (K.wind) return e.wind ? { k: 'crush', n: 'brings the anchor down', dmg: e.dmg * K.x * (e.chill ? .7 : 1) } : e.y >= K.from ? { k: 'wait', n: 'winds up', dmg: 0, next: e.dmg * K.x } : { k: 'walk', n: 'walks closer', dmg: 0 };
    if (K.hand && e.y > 0) return { k: 'hex', n: 'preaches', dmg: e.dmg * .8 * (1 + K.hand * C.hand.length) * (e.chill ? .7 : 1), per: C.hand.length };
    if (K.mend) { const w = !C.tideUp && worst(C, e); if (w) return { k: 'mend', n: 'heals the most hurt', dmg: 0, on: w.id }; return e.y > 0 ? { k: 'shoot', n: 'throws its lamp', dmg: e.dmg * .8 * (e.chill ? .7 : 1) } : { k: 'walk', n: 'drifts closer', dmg: 0 }; }
    if (e.rng) return e.y > 1 ? { k: 'shoot', n: 'shoots', dmg: e.dmg * plainHit(e) } : { k: 'walk', n: 'walks closer, and may shoot', dmg: 0 };
    if (!near) return { k: e.ty === 'crab' ? 'block' : 'walk', n: e.ty === 'crab' ? 'walks closer behind its shell' : 'walks closer', dmg: 0 }; const d = e.dmg * (e.chill ? .7 : 1); if (K.swarm) return { k: 'swarm', n: 'bites', dmg: d * (1 + swarm(C, e)) }; return { k: e.ty === 'crab' ? 'block' : 'hit', n: 'hits you', dmg: d };
  }
  const brightest = (C, e) => { let b = null; for (const x of C.ents.values()) if (x !== e && x.hp > 0 && !x.boss && !x.lamp && x.ty !== e.ty && (!b || x.dmg > b.dmg)) b = x; return b; };
  // where a Bone Cart will go: the squares it crosses, whom it crushes and the row it ends on
  X.path = (C, e) => { const K = INTENT.cart, force = monLife(C.map.tier) * K.crush, cells = [], out = []; let y = e.y; for (let s = 0; s < K.roll && y < ROWS - 1; s++) { const x = C.at(y + 1, e.c); if (x) { if (x.boss || x.r > 1 || x.hp > force) break; out.push(x); } cells.push([++y, e.c]); } return { end: y, cells, out }; };
  const swarm = (C, e) => { let n = -1; for (const x of C.ents.values()) if (x.ty === e.ty && x.hp > 0) n++; return Math.min(INTENT.skitter.max, INTENT.skitter.swarm * Math.max(0, n)) / 100; }, worst = (C, e) => { let b = null, bf = .999; for (const x of C.ents.values()) if (x !== e && x.hp > 0 && !x.boss && x.hp / x.max < bf) { bf = x.hp / x.max; b = x; } return b; };
  X.plan = C => { const lit = C.toLight?.() || []; for (const e of C.ents.values()) if (e.boss) C.aimIntent(e); else { const q = lit.includes(e) ? { k: 'walk', n: 'walks to your light', dmg: 0 } : intend(C, e); q.dmg = Math.round(q.dmg * twin(e) * (1 + C.tideUp * .12)); if (q.next) q.next = Math.round(q.next * twin(e)); q.q = INTENT[e.ty]?.q; e.intent = q; } };
  const blow = (C, e, d, k) => { C.emit({ t: 'atk', id: e.id, rng: e.y < ROWS - 1, k, big: k === 'crush' ? 1 : undefined }); C.takeHit(d * (.9 + rng() * .2), e.el, e); if (e.mods.includes('savage') && !C.fell) C.takeHit(d * .6 * (.9 + rng() * .2), e.el, e); C.beat(k === 'crush' ? 160 : 55); };
  const step = (C, e) => { if (e.hp <= 0 || e.y >= ROWS - 1) return false; let c = e.c; if (C.grid[e.y + 1][c]) { const alt = [c - 1, c + 1].filter(x => x >= 0 && x < COLS && !C.grid[e.y + 1][x]); if (!alt.length || rng() < .35) return false; c = pick(alt); } C.put(e, 0); e.y++; e.c = c; C.put(e, 1); e.moved = 1; C.emit({ t: 'move', id: e.id, y: e.y, c: e.c }); return true; };
  // a monster's turn, for the kinds that do more than walk up and hit. Returns false to let the engine move it
  // carts first, then the front row back, and last those who light things or go off, so that what was shown is what happens
  X.order = L => { const w = e => { const K = INTENT[e.ty]; return !K ? 0 : K.roll && e.wind ? -1 : K.light || K.heat ? 1 : 0; }; return L.sort((a, b) => w(a) - w(b) || b.y - a.y); };
  const newcomer = (C, e, K) => {
    const ch = e.chill ? .7 : 1, sure = (d, k) => { e.sure = 1; blow(C, e, d, k); e.sure = 0; }, ready = () => { e.wind = 1; C.emit({ t: 'charge', id: e.id }); };
    if (K.cage || K.net) { if (e.wind) { e.wind = 0; sure(e.dmg * K.x * ch, K.net ? 'net' : 'pot'); if (C.over || C.fell) return true; if (K.net) C.netted = K.net; else if (X.caged(C) + (C.pots?.length || 0) < K.max) C.pots = [...(C.pots || []), e.id]; } else { if (e.y < 2) step(C, e); ready(); } return true; }
    if (K.heat) { const h = e.heat || 0; if (h < K.heat - 1) { e.heat = h + 1; C.emit({ t: 'heat', id: e.id, n: e.heat }); for (let s = 0; s < e.sp; s++) step(C, e); } else { e.blew = e.sure = 1; C.emit({ t: 'atk', id: e.id, k: 'blow', big: 1 }); C.kill(e, null, 0); C.explosions(); } return true; }
    if (K.light) { const w = brightest(C, e); if (w) { w.lamp = e.id; w.el0 = w.el; w.el = 'fire'; w.dmg *= 1 + K.light / 100; C.emit({ t: 'lit', id: w.id, by: e.id }); if (e.y < 2) step(C, e); } else { blow(C, e, e.dmg * .8 * ch, 'shoot'); if (!C.over && e.y < 2) step(C, e); } return true; }
    if (K.hook) { if (e.hook) blow(C, e, e.dmg * K.x2 * ch, 'shoot'); else { blow(C, e, e.dmg * K.x * ch, 'hook'); if (!C.over && !C.fell) e.hook = 1; } return true; }
    if (K.roll) {
      if (!e.wind) { ready(); return true; } e.wind = 0; const p = X.path(C, e); for (const x of p.out) { C.emit({ t: 'crush', id: x.id, by: e.id }); C.whole = 1; C.hurt(x, x.hp + 1, 'phys', false, null, true); C.whole = 0; } C.explosions(); if (e.hp <= 0 || C.over || C.fell) return true;
      let y = e.y; while (y < p.end && !C.grid[y + 1][e.c]) y++; if (y > e.y) { C.put(e, 0); e.y = y; C.put(e, 1); e.moved = 1; C.emit({ t: 'move', id: e.id, y, c: e.c, roll: 1 }); C.beat(120); } if (p.end === ROWS - 1) { e.crush = 1; sure(e.dmg * K.x * ch, 'crush'); e.crush = 0; if (e.hp > 0) C.kill(e, null, 0); C.explosions(); } return true;
    }
    for (let s = 0; s < e.sp; s++) if (!step(C, e)) break; if (e.y < ROWS - 1 || e.moved && e.sp < 2) return true;
    const pool = C.life + C.ward + C.barrier; blow(C, e, e.dmg * (1 + K.grip / 100 * (e.grip || 0)) * ch, 'latch'); if (C.over || C.fell || e.hp <= 0) return true; const took = Math.max(0, pool - C.life - C.ward - C.barrier) / (C.D.life + C.D.ward); e.grip = Math.min(K.max, (e.grip || 0) + 1); C.emit({ t: 'latch', id: e.id, n: e.grip }); if (took > 0 && e.hp < e.max && !C.tideUp) { e.hp = Math.min(e.max, e.hp + e.max * Math.min(1, took)); C.emit({ t: 'mend', id: e.id, hp: e.hp }); } return true;
  };
  X.act = (C, e) => {
    const K = INTENT[e.ty]; e.moved = 0; if (K && (K.cage || K.net || K.heat || K.light || K.hook || K.roll || K.grip)) return newcomer(C, e, K); if (!K || !(K.aim || K.wind || K.hand || K.mend)) return false; const q = intend(C, { ...e }), ch = e.chill ? .7 : 1;
    if (K.aim) { if (e.aim) { e.aim = 0; e.sure = 1; blow(C, e, e.dmg * K.x * ch, 'shoot'); e.sure = 0; } else { if (e.y < 2) step(C, e); e.aim = 1; C.emit({ t: 'charge', id: e.id }); } return true; }
    if (K.wind) { if (e.wind) { e.wind = 0; e.crush = e.sure = 1; blow(C, e, e.dmg * K.x * ch, 'crush'); e.crush = e.sure = 0; } else if (e.y >= K.from) { e.wind = 1; C.emit({ t: 'charge', id: e.id }); } else for (let s = 0; s < e.sp; s++) step(C, e); return true; }
    if (K.hand) { if (e.y > 0) blow(C, e, e.dmg * .8 * (1 + K.hand * C.held) * ch, 'hex'); if (!C.over && e.y < 2) step(C, e); return true; }
    if (q.k === 'mend') { const w = C.ents.get(q.on); if (w) { w.hp = Math.min(w.max, w.hp + w.max * K.mend / 100); C.emit({ t: 'mend', id: w.id, hp: w.hp, by: e.id }); } if (e.y < 2) step(C, e); } else { if (e.y > 0) blow(C, e, e.dmg * .8 * ch, 'shoot'); if (!C.over && e.y < 2) step(C, e); } return true;
  };
  X.swarm = (C, e) => INTENT[e.ty]?.swarm ? 1 + swarm(C, e) : 1;
  // what ends the turn now would cost you, after armour, resistances and everything else that is certain. Luck (evading, blocking) is left out and told apart
  X.threat = C => {
    const D = C.D, S = C.S, types = {}, G = {}; let dmg = 0; const through = (d, ty, e, crush) => { if (ty === 'phys' || S.f_armourall) d *= 1 - armourRed(D.armour, d); if (ty !== 'phys') d *= 1 - D.res[ty] / 100; return d * S.more_taken * (1 - Math.min(.48, C.minions.length * .08)) * X.guard(C, e, crush, 1) * (S.f_nohit ? 1 / 3 : 1); }, add = (d, ty, key, one, many) => { if (!(d > 0)) return; dmg += d; types[ty] = (types[ty] || 0) + d; const g = G[key] = G[key] || { n: 0, dmg: 0, one, many }; g.n++; g.dmg += d; };
    const lit = C.lit0 || C.toLight?.() || [], under = new Set(); if (!C.only) for (const e of C.ents.values()) if (INTENT[e.ty]?.roll && e.wind && !e.frz && !lit.includes(e)) for (const x of X.path(C, e).out) under.add(x); if (!(S.k_berth && C.turn % 2)) for (const e of C.only ? [C.only] : C.ents.values()) { if (lit.includes(e) || under.has(e)) continue;
      if (e.boss) { if (e.staggered) continue; const M = MOVES[e.int]; if (!M?.x || M.charge && !e.ready) continue; const n = M.per === 'hand' ? Math.min(5, C.hand.length) : M.hits || 1, d = through(e.dmg * C.moveX(e, M) * (e.chill ? .7 : 1) * (1 + C.tideUp * .12), e.el, e); for (let i = 0; i < n; i++) add(d, e.el, 'boss', `${e.boss.n}: ${M.n}`, `${e.boss.n}: ${M.n}, ${n} blows`); continue; }
      const q = intend(C, e); if (!q.dmg) continue; const u = 1 + C.tideUp * .12, nm = e.name || e.title || MON[e.ty]?.n || 'Rival', v = { hit: ['hits you', 'hit you'], block: ['hits you', 'hit you'], swarm: ['bites', 'bite'], shoot: ['shoots', 'shoot'], crush: ['brings the anchor down', 'bring anchors down'], pot: ['throws a crab pot', 'throw crab pots'], net: ['casts her net', 'cast their nets'], hook: ['throws a harpoon', 'throw harpoons'], latch: ['feeds on you', 'feed on you'], blow: ['explodes', 'explode'], roll: ['rolls into you', 'roll into you'], hex: [`preaches to the ${C.hand.length} cards you hold`, `preach to the ${C.hand.length} cards you hold`] }[q.k] || ['hits you', 'hit you']; let d = through(q.dmg * u, q.k === 'blow' ? 'fire' : e.el, e, q.k === 'crush' || q.k === 'roll'); if (e.mods.includes('savage')) d += through(q.dmg * .6 * u, q.k === 'blow' ? 'fire' : e.el, e, q.k === 'crush' || q.k === 'roll'); add(d, e.el, nm + q.k, `${nm} ${v[0]}`, `${MON[e.ty]?.pl || nm.replace(/y$/, 'ie') + 's'} ${v[1]}`);
    }
    if (!C.only) for (const p of C.dotsMe) add(p.d * X.dotf(C), 'dot', p.w || 'dot', p.w || 'You are still burning', p.w || 'You are still burning'); if (S.f_slate && C.debt && C.dueIn() === 1) add(C.debt, 'debt', 'debt', 'Your debt is due', 'Your debt is due');
    const L = Object.values(G).sort((a, b) => b.dmg - a.dmg).map(g => ({ text: g.n > 1 && !/burning|collects|grinding/.test(g.one) && !g.many.includes(': ') ? `${g.n} ${g.many}` : g.n > 1 ? g.many : g.one, dmg: Math.round(g.dmg) })); const past = Math.max(0, dmg - C.ward - C.barrier), owed = S.f_slate ? Math.min(past, dmg - (types.debt || 0)) * Math.min(.9, .5 + S.slateP / 100) : 0; return { dmg: Math.round(dmg), types, lines: L, owed: Math.round(owed), life: Math.round(past - owed), dead: past - owed >= C.life, miss: Math.round((1 - (1 - Math.min(.85, evaOf(C))) * (1 - Math.min(60, S.block) / 100)) * 100) };
  };
  const evaOf = C => evaC(C.D.evasion, C.map.tier) + C.buffs.eva / 100;

  // ================= what the numbers on a sheet cannot see =================
  // rough share of the time each condition holds, for power() and for comparing two pieces
  const UP = { c_front: .45, c_far: .35, c_rite: .5, c_boss: .35, c_fresh: .4, c_hurt: .4, c_lone: .25, c_crowd: .5, c_kill: .6, c_low: .15, c_high: .5, c_empty: .3, c_hand: .3, c_wind: .12, c_wound: .5, c_sw: .3, cd_last: .22, cd_first: .25, cd_big: .3, cd_free: .12, cd_after: .15, cd_alt: .45, cd_fifth: .15, cd_same: .9, cd_diff: .8, cd_pay: .08 };
  const FLAT = { cd_cut: .05, cd_third: .045, cd_two: -.04, flask: .0012, cd_rites: .02, cd_frz: .02, cd_cull: .05, cd_back: .03, cd_echor: .002, cd_echo1: .005, cd_echo2: .002, cd_rdraw: .045, cd_wave: .035, cd_open: .005, cd_tonic: .035, cd_sw: .11, cd_keep: .045, cd_bank: .01, cd_ritep: .0012, cd_throw: .0025, cd_lvl2: .02, cd_mins: .0008 };
  X.worth = (S, D) => { const M = D.K.main, I = M?.S || S, a = k => Math.min(.85, (I[k] || 0) / 100); let p = 0, f = 1; for (const k in UP) if (S[k]) p += S[k] * UP[k]; if (S.c_full && D.ward > 5) p += S.c_full * .45; p += S.c_burn * a('burnC') * .7 + S.c_pois * (M?.sk.dot ? .8 : a('poisonC') * .8) + S.c_shock * a('shockC') * .7 + S.c_bleed * a('bleedC') * .7 + S.c_frz * a('freezeC'); const n = X.inkShare || 0; p += S.cd_inkp * n + S.cd_plain * (1 - n); for (const k in FLAT) if (S[k]) f *= 1 + S[k] * FLAT[k]; return (1 + p / 100) * f; };
  X.tough = (S, D) => { let m = 1; m *= 1 - S.dr_full * .005; m *= 1 - S.dr_far * .0035; m *= 1 - S.dr_big * .004; m *= 1 - S.dr_dot * .0004; m *= 1 - S.dr_kill * .004; return Math.max(.4, m); }; X.toughAdd = (S, D) => S.g_rite * .5 + S.cd_heldw * 1 + (D.life + D.ward) * (S.cd_out * .003 + S.g_idle * .004);
  // the hand you play, in real numbers: what one hit of each card does to a monster with no resistance
  X.practice = h => { const D = buildAll(h), hit = I => { const c = I.S.f_critonly ? .6 : 1; return I.sk.dot ? I.total * I.dotMul * I.dur : I.total * (I.critC / 100 * I.critM + (1 - I.critC / 100) * c); }; return ['main', 'second'].filter(s => D.K[s]).map(s => { const I = D.K[s]; return { slot: s, id: I.id, n: I.sk.n, hit: Math.round(hit(I)), cost: I.cost, crit: Math.round(I.critC) }; }); };
  // what changes if you put it on: {slot, cards:[{n, from, to}], life:[from, to], ward:[from, to], dmg:%, tough:%}
  X.compare = (h, it, slot) => { const k = kindOf(it), S = slot ? [slot] : Object.keys(SLOTS).filter(s => (KIND[s] || s) === k && !(s[0] === 'j' && +s[1] > socketCount(h))); if (!S.length) return null; const p0 = power(h), a = X.practice(h); let best = null; for (const s of S) { const old = h.gear[s]; h.gear[s] = it; try { const p = power(h), v = Math.log(p.dmg / p0.dmg) + .8 * Math.log(p.tough / p0.tough); if (!best || v > best.v) best = { v, slot: s, cards: X.practice(h).map((c, i) => ({ n: c.n, slot: c.slot, from: a[i]?.hit ?? 0, to: c.hit })), life: [p0.D.life, p.D.life], ward: [p0.D.ward, p.D.ward], dmg: Math.round((p.dmg / p0.dmg - 1) * 100), tough: Math.round((p.tough / p0.tough - 1) * 100) }; } finally { if (old) h.gear[s] = old; else delete h.gear[s]; } } best.up = best.v > .01; return best; };
  return X;
})();
if (typeof module !== 'undefined') { module.exports = globalThis.IT = IT; if (require.main === module && process.argv[2] === 'ref') { const fs = require('fs'), p = __dirname + '/items_data.js'; let s = fs.readFileSync(p, 'utf8').replace(/\n?\/\/ REF.*\nconst ITREF = .*\n/, '\n'); const at = s.indexOf("\nif (typeof module !== 'undefined') module.exports"); s = s.slice(0, at) + '\n// REF: how rare finds score, by base and by the best tier their level allows. Made by: node items.js ref\nconst ITREF = ' + JSON.stringify(IT.makeRef(+process.argv[3] || 6000)) + ';\n' + s.slice(at + 1).replace(/INKSALT \}/, 'INKSALT, ITREF }'); fs.writeFileSync(p, s); console.log('ITREF written'); } }
