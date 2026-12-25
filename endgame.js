'use strict';
// GRAVETIDE - the endgame: charts, lures, letters, Soundings, the Market, the Ledger. No DOM in here.
// One rule runs through the file: EG.build() turns a chart and its lures into a map, and both the odds you are shown (chartInfo) and the
// drops you get (planWaves, onKill, and lootPlan in engine.js) read that same map. Nothing prints a number that the dice do not use.
// Special charts, made by EG.keyCharts(h): {cid:'rip'|'tide'|'harbour'|'abyss'|'g0'..'g2', t, r, m, q, sp:1 for Spring Tide}. Launch them like any other.
if (typeof module !== 'undefined') { Object.assign(globalThis, require('./data.js')); try { Object.assign(globalThis, require('./endgame_data.js')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } Object.assign(globalThis, require('./engine.js')); }

const EG = (() => {
  const E = {}, D = typeof LURES !== 'undefined' ? { LURES, LURE, CHARTMODS, CHARTRULES, SALT, MARKET, DROPS, UNDER, SPRING, KEPT, LETTERS, LETTER, SALVORS, SALVOR, SOUNDINGS, SOUNDING, SGROUPS, MECH, FOGSTEPS, BELL, INVITE, WORDS } : null;
  E.ready = !!D; if (D) {
    if (!BOSSES[9]) { BOSSES[9] = { ...HARBOURMASTER }; Object.assign(MOVES, HARBOURMOVES); BOSSES[9].u = ['Hushblade', 'Coat of Several', "Gravedigger's Due", 'Said Twice', 'A Held Breath', 'The Hollow Pearl'].map(n => UNIQ.findIndex(u => u.n === n)); }
    for (const M of CHARTMODS.slice(MAPMOD.length)) MAPMOD.push([M.t, M.m, M.pay.iiq || 0]); // so a chart modifier has the same number in both tables
  }
  const CAPC = 24, ROUGH_T = 6, KINDN = ['rift', 'vault', 'rival', 'shrine', 'bell', 'fog'];
  const poisson = l => { let k = 0, p = Math.exp(-l), s = p; const u = rng(); while (u > s && k < 60) { k++; p *= l / k; s += p; } return k; }, some = l => 1 - Math.exp(-l), hit = p => rng() * 100 < p, pc = p => Math.round(Math.min(1, Math.max(0, p)) * 10000) / 100;
  const addN = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; if (o[k] <= 0) delete o[k]; }, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), cap = s => s[0].toUpperCase() + s.slice(1);
  const put = (o, fx, x = 1) => { for (const k in fx) o[k] = (o[k] || 0) + fx[k] * x; return o; };

  // ================= tuning: every rate that is not in endgame_data.js =================
  const T = E.T = {
    // focused maps a full set should take, by the letter's weight. FOCUS is how much a letter course multiplies a plain map
    aim: { from: 7, p: .34 }, // what a chart asks of you (aims.js): from this many maps won, on this share of the charts that drop
    run: [[10, 15], [5, 21], [4, 22], [3, 24], [2, 26], [.3, 430], [.25, 455], [.2, 490]], focus: 12, near: .4, young: .3, stray: .35, mech: 1.6,
    chart: .8, lure: .25, vaultLure: 45, glass: 1, toll: .75, chartUp: 62, chartSame: 55, keptAny: 8, sure: 2, ink: .22, bossInk: 6, mark: 14, markT: 11, seal: { free: 34 }, gate: 6, deep: { iiq: 25, iir: 16, uniq: 20, letters: 10, kept: 6 },
    chest: { jewels: 1, lure: 12, uni: 18, cur: 1, full: 4, wave: 10 }, fogGrow: 8, fogMax: 5, slots: [1, 6, 11],
  };
  const runOf = w => (T.run.find(r => w >= r[0]) || T.run[T.run.length - 1])[1];

  // Inks and tinctures belong to items_data.js / items.js. Until those are loaded nothing here offers or drops any.
  // INKS and TINCTS (or TINCTURES): {id:{n,grade 1-4 or g,w,bio,salt}} or an array of the same
  const table = t => Array.isArray(t) ? t : t && typeof t === 'object' ? Object.keys(t).map(id => ({ id, ...t[id] })) : [], inks = () => table(typeof INKS !== 'undefined' ? INKS : null), tincts = () => table(typeof TINCTS !== 'undefined' ? TINCTS : typeof TINCTURES !== 'undefined' ? TINCTURES : null), gradeOf = x => x.grade ?? x.g ?? 1;
  const inkRow = id => inks().find(x => String(x.id) === String(id)), tinRow = id => tincts().find(x => String(x.id) === String(id)), INKV = [6, 18, 90, 650, 650], TINV = 14;
  E.anyInk = (tier, min = 0) => { const L = inks().filter(x => gradeOf(x) >= min && (x.min || 0) <= tier); return L.length ? wpick(L, x => x.w || 40 / 4 ** gradeOf(x)).id : null; };
  // a place gives the tincture of its own family more often than any other
  E.anyTinct = bio => { const ty = BIOMES[bio]?.ty, L = tincts(); return L.length ? wpick(L, x => (x.w || 10) * (x.bio === bio || x.ty === ty || x.id === ty || x.fam === ty ? 5 : 1)).id : null; };
  E.extraName = (k, id) => { const r = k === 'ink' ? inkRow(id) : tinRow(id); return r?.full || r?.n || id; };

  // ================= the hero's endgame fields =================
  const S0 = () => ({ charts: [], fav: [], lures: {}, letters: {}, keys: { rip: 0, g0: 0, g1: 0, g2: 0, inv: 0 }, glass: 0, plans: [1, 2, 3].map(i => ({ n: 'Plan ' + i, nodes: [] })), plan: 0, rough: {}, ledger: { u: {}, k: {}, r: {}, b: {}, l: {}, n: {} }, courses: [], avoid: [], market: null, log: [], held: [], late: {}, pin: null, invd: 0, inks: {}, tinct: {} });
  const mk = (cid, t, r = 0, m = [], q = 0, cor = 0) => ({ id: nextId(), cid, t, r, m, q, cor });
  const starter = h => { h.charts.push(mk('m0', 1), mk('m1', 1), mk('m2', 1)); return h; };
  // Old saves are told apart by v, because a loader may already have filled the new fields with a beginner's
  E.migrate = h => {
    TR.migrate(h); if (!Array.isArray(h.charts)) h.charts = []; if (h.v === 2 && h.eg === 2) return h; const old = h.v !== 2, N = S0(); for (const k in N) if (old && k !== 'keys' || h[k] == null) h[k] = N[k]; h.keys = { ...N.keys, ...(old ? {} : h.keys) };
    h.v = 2; h.eg = 2; h.cur = h.cur || {}; if (!old || !D) return h.charts.length ? h : starter(h);
    h.atlas = []; const done = Object.keys(h.done || {}).filter(k => ATL[k]), top = Math.max(1, ...done.map(k => ATL[k].tier)), T0 = Math.min(16, top); if (!done.length) return starter(h);
    const L = done.filter(k => !ATL[k].g).sort((a, b) => ATL[b].tier - ATL[a].tier).slice(0, 8), n = Math.min(12, 3 + Math.ceil(done.length / 4)); for (let i = 0; i < n; i++) { const id = L[i % L.length]; h.charts.push(mk(id, Math.max(ATL[id].tier, T0 - i % 3))); }
    for (const g of ['g0', 'g1', 'g2']) if (h.done[g]) h.keys[g] = 1; if (h.done.tide) addN(h.lures, 'crown3');
    const kinds = ['post', 'rip', 'hold', 'chart', 'magpie', 'bell']; for (let i = 0; i < Math.min(6, 1 + Math.floor(done.length / 8)); i++) addN(h.lures, kinds[i] + (T0 >= 12 ? 2 : 1));
    for (const k of done.slice(-12)) { const x = LETTERS.find(l => l.w >= 1 && Array.isArray(l.src) && l.src.includes(k)); if (x) h.letters[x.id] = Math.min(x.need - 1, (h.letters[x.id] || 0) + (T0 > 10 ? 2 : 1)); }
    h.glass = Math.min(45, done.length); for (const it of [...(h.bag || []), ...Object.values(h.gear || {})]) if (it?.r === 3) addN(h.ledger.u, it.u); return h;
  };
  const chartOK = c => c && typeof c === 'object' && (ATL[c.cid] || c.cid === 'abyss');
  // drop anything a damaged save holds that the game does not know. Call after the old loader has done its own part
  E.mend = h => {
    E.migrate(h); if (!D) return h; const Ob = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, Ar = v => Array.isArray(v) ? v : [], num = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a, N = S0();
    h.charts = Ar(h.charts).filter(chartOK).map(c => ({ ...c, id: c.id ?? nextId(), t: num(c.t, 1, 300) | 0, r: num(c.r, 0, 2) | 0, m: Ar(c.m).filter(i => CHARTMODS[i]), q: num(c.q, 0, 20), cor: c.cor ? 1 : 0 })).slice(0, CAPC); for (const c of h.charts) { if ('aim' in c && !(AIMS.ok(c.aim) && AIMS.fits(c))) delete c.aim; if ('who' in c && !(c.aim === 'run' && SALVOR[c.who])) delete c.who; if (c.mt && !(typeof c.mt === 'object' && c.m.every(i => Array.isArray(c.mt[i]) && c.mt[i][0] >= 1 && c.mt[i][0] <= 8 && Number.isFinite(c.mt[i][1])))) delete c.mt; if (c.salt != null && !c.m.includes(c.salt)) delete c.salt; }
    for (const [k, ok] of [['lures', LURE], ['letters', LETTER]]) { h[k] = Ob(h[k]); for (const i in h[k]) if (!has(ok, i) || !(h[k][i] >= 1)) delete h[k][i]; else h[k][i] = Math.floor(h[k][i]); }
    for (const [k, f] of [['inks', inkRow], ['tinct', tinRow]]) { h[k] = Ob(h[k]); for (const i in h[k]) if (!(h[k][i] >= 1) || (k === 'inks' ? inks() : tincts()).length && !f(i)) delete h[k][i]; }
    h.keys = Object.assign(N.keys, Ob(h.keys)); for (const k in h.keys) h.keys[k] = num(h.keys[k], 0, 9999) | 0; h.glass = num(h.glass, 0, 1e6); h.fav = Ar(h.fav).filter(k => ATL[k] && !ATL[k].g).slice(0, 3); h.avoid = Ar(h.avoid).filter(i => CHARTMODS[i]); h.rough = Ob(h.rough); for (const k in h.rough) if (!ATL[k]) delete h.rough[k]; h.late = Ob(h.late); h.ledger = Object.assign(N.ledger, Ob(h.ledger)); for (const k in N.ledger) h.ledger[k] = Ob(h.ledger[k]); h.log = Ar(h.log).filter(Boolean); h.courses = Ar(h.courses).filter(c => c && c.cid && Array.isArray(c.lures)); h.plan = num(h.plan, 0, 2) | 0; if (!LETTER[h.pin]) h.pin = null;
    h.plans = [0, 1, 2].map(i => { const p = Ob(Ar(h.plans)[i]); return { n: String(p.n || 'Plan ' + (i + 1)), nodes: Ar(p.nodes).filter(x => SOUNDING[x]) }; }); for (const p of h.plans) trim(h, p); h.held = Ar(h.held).filter(offerOK); if (h.market && !(Array.isArray(h.market.offers) && h.market.offers.every(offerOK))) h.market = null;
    h.cur = Ob(h.cur); for (const k in CUR) h.cur[k] = Math.floor(num(h.cur[k], 0, 1e6)); for (const k in h.cur) if (!CUR[k]) delete h.cur[k]; h.dry = num(h.dry, 0, 99) | 0; if (!Array.isArray(h.chest?.items) || !h.chest.items.some(Boolean) || !(h.chest.keep >= 1)) h.chest = null; if (!Array.isArray(h.named) || !h.named.length) h.named = null;
    for (const it of [...h.bag, ...Object.values(h.gear)]) if (it && it.kp != null && KEPT[it.kp]) { it.r = 4; it.um = Object.assign({ [KEPT[it.kp].f]: 1 }, it.um); } return h;
  };
  const topT = h => Math.max(1, ...Object.keys(h.done).filter(k => ATL[k]).map(k => Math.min(16, ATL[k].tier)), Math.min(16, h.maxTier || 1)); E.topTier = topT; // the deepest tier beaten, whether the place starts there or the chart was made deeper
  E.slots = (h, sum) => { sum = sum || E.sSum(h); return sum.nolure ? 0 : T.slots.filter(t => topT(h) >= t || t === 1).length + (h.done.tide ? 1 : 0) + (sum.lureslot || 0); };

  // ================= charts =================
  E.CAPC = CAPC; E.GLASS = D ? MARKET.ripkey : 60;
  const SPN = { rip: 'Under the Rip', harbour: "The Harbourmaster's Office" }, spec = c => !ATL[c.cid] || !!c.sp || c.cid === 'tide'; E.isSpecial = spec;
  E.chartName = c => (c.sp ? 'Spring Tide, ' : c.u ? 'Unknown location, ' : c.cor ? 'Drowned ' : ['', 'Choppy ', 'Rough '][c.r || 0]) + (ATL[c.cid]?.n || (c.cid === 'abyss' ? 'Fathom ' + (c.t - 16) : SPN[c.cid]) || 'Chart');
  // a chart that asks for something else has no boss, so nothing about one can be a danger on it
  const NOBOSS = c => c.aim ? CHARTMODS.filter(M => M.m.boss || M.m.guards).map(M => M.i) : [];
  E.pickMods = (n, not = []) => { const o = [...not], out = []; while (out.length < n) { const L = CHARTMODS.filter(M => !o.includes(M.i)); if (!L.length) break; const i = wpick(L, x => x.w).i; o.push(i); out.push(i); } return out; };
  // each danger has its own tier and roll in c.mt, and one may be salted (c.salt), which no ember can move. items.js holds the maths; without it a danger is worth what the table says
  const tiers = (c, fresh) => typeof IT !== 'undefined' && IT.chartRoll ? IT.chartRoll(c, fresh) : c, modOf = (c, i) => typeof IT !== 'undefined' && IT.chartMod ? IT.chartMod(c, i) : { ...CHARTMODS[i], text: CHARTMODS[i].t, tier: null, q: null, salted: c.salt === i, fam: CHARTMODS[i].n }; E.chartMod = modOf;
  E.rollChart = (c, r) => { const keep = r && c.salt != null && c.m.includes(c.salt) ? [c.salt] : [], M = CHARTRULES.mods[r]; c.r = r; c.m = r ? [...keep, ...E.pickMods(ri(M[0], M[1]) - keep.length, [...keep, ...NOBOSS(c)])] : []; return tiers(c, 1); };
  // charts are rolled with salt. A Drowned Ember is the one gamble that works on them
  const CC = { roll: 1, hollow: 1 }, rollCost = E.rollCost = c => CHARTRULES.roll(c.t);
  E.CHART_CUR = Object.keys(CC);
  const canC = (h, c, k) => !CC[k] ? 'That does nothing to a chart.' : c.free || spec(c) && c.cid !== 'abyss' ? 'This chart cannot be changed.' : c.cor ? 'A Drowned Ember was used on this chart. It cannot be changed again.' : k === 'roll' ? (h.dust >= rollCost(c) ? '' : `You are ${Math.ceil(rollCost(c) - h.dust)} salt short.`) : h.cur[k] > 0 ? '' : `You have no ${CUR[k].n}s.`;
  E.whyChart = canC; E.canCraftChart = (h, c, k) => !canC(h, c, k);
  E.craftChart = (h, c, k) => {
    const why = canC(h, c, k); if (why) return { ok: false, spent: {}, why }; let note = '';
    if (k === 'roll') { const q = rollCost(c); h.dust -= q; c.s = (c.s || 0) + q; E.rollChart(c, 2); return { ok: true, spent: { salt: q }, why: '', note }; }
    h.cur[k]--; c.s = (c.s || 0) + SALT.cur[k]; c.cor = 1; const o = wpick(CHARTRULES.cor, x => x.w); note = o.t; if (o.k === 'tier') c.t++; if (o.k === 'eight') { c.r = 2; c.m = [...c.m, ...E.pickMods(CHARTRULES.mods.drowned - c.m.length, [...c.m, ...NOBOSS(c)])]; tiers(c); } if (o.k === 'nobody') c.u = 1;
    return { ok: true, spent: { [k]: 1 }, why: '', note };
  };
  // Spends salt until the chart is Rough and carries nothing from the avoid list, or the salt runs out
  E.rollSafe = (h, c, avoid = h.avoid) => {
    const spent = {}, bad = () => c.r < 2 || c.m.some(i => avoid.includes(i)); let g = 0;
    if (c.cor || c.free) return { ok: !bad(), spent, why: bad() ? canC(h, c, 'roll') : '' }; if (CHARTMODS.length - avoid.length < CHARTRULES.mods[2][1]) return { ok: false, spent, why: 'Your avoid list is too long for any roll to pass.' };
    if (avoid.includes(c.salt)) return { ok: false, spent, why: 'A danger you avoid is salted on this chart, so it cannot be removed.' };
    while (bad() && g++ < 500) { const r = E.craftChart(h, c, 'roll'); if (!r.ok) return { ok: false, spent, why: r.why }; put(spent, r.spent); }
    return { ok: !bad(), spent, why: '' };
  };
  E.rollStack = (h, L, avoid = h.avoid) => { const spent = {}; let n = 0, why = ''; for (const c of L) { const r = E.rollSafe(h, c, avoid); put(spent, r.spent); if (r.ok) n++; else { why = r.why; if (/short/.test(why)) break; } } return { ok: n === L.length, n, spent, why }; };
  E.freeRun = (h, id) => ({ id: 0, cid: id, t: ATL[id].tier, r: 0, m: [], q: 0, cor: 0, free: 1 });
  // the runs that keys open, and what each costs. pay: 'crown' (a gold crown lure) or 'seals' for a Spring Tide
  E.keyCharts = h => {
    const K = h.keys, S3 = ['g0', 'g1', 'g2'], L = [], sealed = Math.min(...S3.map(g => K[g]));
    L.push({ cid: 'rip', t: UNDER.tier, key: 'rip', have: K.rip, need: 1, ok: K.rip > 0, why: K.rip ? '' : 'You need a Rip Key.' }); L.push({ cid: 'tide', t: 19, key: 'seals', have: S3.filter(g => K[g]).length, need: 3, ok: sealed > 0, why: sealed ? '' : 'You need a Seal from each of the three gates.' });
    if (h.st.maps) for (const g of [...S3, 'tide']) if (h.done[g]) { const crown = h.lures.crown3 > 0; L.push({ cid: g, sp: 1, t: ATL[g].tier, key: 'spring', have: S3.filter(g => K[g]).length, need: 3, pay: crown ? 'crown' : 'seals', ok: crown || sealed > 0, why: crown || sealed ? '' : 'You need three different Seals, or a gold crown lure.' }); }
    L.push({ cid: 'harbour', t: HARBOURMASTER.tier, key: 'inv', have: K.inv, need: 1, ok: K.inv > 0, why: K.inv ? '' : h.invd ? 'You need an Invitation.' : `Clear ${INVITE.need} locations Rough to be invited.` }); if (h.done.tide) L.push({ cid: 'abyss', t: 17 + h.depth, key: '', have: 1, need: 1, ok: true, why: '' });
    return L.map(x => ({ id: 0, r: 0, m: [], q: 0, cor: 0, ...x, n: E.chartName(x) }));
  };
  const keyCost = (h, c) => c.cid === 'rip' ? { rip: 1 } : c.cid === 'harbour' ? { inv: 1 } : c.sp ? (h.lures.crown3 > 0 && c.pay !== 'seals' ? { crown3: 1 } : { g0: 1, g1: 1, g2: 1 }) : c.cid === 'tide' && !c.free ? { g0: 1, g1: 1, g2: 1 } : {};

  // ----- where charts come from: neighbours, favoured places, and anywhere you have opened, redrawn at the tier you are on -----
  const spotW = (h, map) => { const near = ATL[map.id]?.adj || []; return n => (h.fav.includes(n.id) ? 12 : 1) * (near.includes(n.id) ? 4 : n.id === map.id ? 3 : 1) * (h.done[n.id] ? 1 : 4) * (n.tier > map.tier - 5 ? 2 : 1); };
  E.dropChart = (h, map, t, o = {}) => {
    const S = map.eg?.sum || {}, chart = mk('m0', t = Math.max(1, Math.min(16, t))), near = ATL[map.id]?.adj || []; let id = null; if (o.same) id = map.id; else if (S.chartfav) id = h.fav.length ? pick(h.fav) : ATL[map.id] && !ATL[map.id].g ? map.id : null; else if (map.tier >= 15 && t >= 15 && hit(T.gate)) id = pick(['g0', 'g1', 'g2']);
    if (!id) { const L = ATLAS.filter(n => !n.g && n.tier <= t && (isOpen(h, n.id) || near.includes(n.id))); id = L.length ? wpick(L, spotW(h, map)).id : 'm' + (t - 1) * 3; } chart.cid = id; chart.t = Math.max(t, ATL[id].tier); chart.q = Math.min(20, S.chartq || 0); { const a = o.aim !== undefined ? o.aim : h.st.maps >= T.aim.from && rng() < T.aim.p ? pick(AIMS.IDS) : null; if (a && AIMS.fits(chart)) chart.aim = a; } if (S.chartrare) E.rollChart(chart, 2); else if (hit(5)) E.rollChart(chart, 2); else if (hit(14)) E.rollChart(chart, 1); if (typeof IT !== 'undefined' && IT.chartSalt) IT.chartSalt(chart); return chart;
  };

  // a chart that asks for one thing, for a mission. at: the place, or nothing for one near there
  E.aimChart = (h, cid, t, aim, who) => { const c = { ...mk(cid, Math.max(t, ATL[cid].tier, 2)), aim: AIMS.ok(aim) ? aim : undefined }; if (!c.aim || !AIMS.fits(c)) delete c.aim; if (c.aim === 'run' && SALVOR[who]) c.who = who; return c; };

  // ================= Soundings =================
  E.sNodes = D ? SOUNDINGS : []; E.sLinks = []; for (const n of E.sNodes) { n.t = n.type; n.adj = n.links; for (const k of n.links) if (n.id < k) E.sLinks.push([n.id, k]); }
  const plan = h => h.plans[h.plan], cost = L => L.reduce((a, k) => a + (SOUNDING[k]?.cost || 0), 0);
  E.sEarned = h => Object.keys(h.done).filter(k => ATL[k]).length + Object.keys(h.rough).length; E.sPoints = h => E.sEarned(h) - cost(plan(h).nodes);
  const joined = L => { const set = new Set(L), seen = new Set(['s0']), q = ['s0']; while (q.length) for (const a of SOUNDING[q.pop()].links) if (set.has(a) && !seen.has(a)) { seen.add(a); q.push(a); } return seen; };
  function trim(h, p) { p.nodes = [...new Set(p.nodes)].filter(k => k !== 's0' && SOUNDING[k]); const s = joined(p.nodes); p.nodes = p.nodes.filter(k => s.has(k)); while (cost(p.nodes) > E.sEarned(h)) { p.nodes.pop(); const j = joined(p.nodes); p.nodes = p.nodes.filter(k => j.has(k)); } }
  const on = (h, k) => k === 's0' || plan(h).nodes.includes(k); E.sHas = on;
  E.sCan = (h, k) => !!SOUNDING[k] && !on(h, k) && E.sPoints(h) >= SOUNDING[k].cost && SOUNDING[k].links.some(a => on(h, a));
  E.sCanOff = (h, k) => k !== 's0' && on(h, k) && joined(plan(h).nodes.filter(x => x !== k)).size === plan(h).nodes.length;
  E.sToggle = (h, k) => { if (E.sCan(h, k)) { plan(h).nodes.push(k); return { ok: true, on: true }; } if (E.sCanOff(h, k)) { plan(h).nodes = plan(h).nodes.filter(x => x !== k); return { ok: true, on: false }; } return { ok: false, on: on(h, k), why: !SOUNDING[k] ? 'That node does not exist.' : on(h, k) ? 'Other nodes connect through this one.' : E.sPoints(h) < SOUNDING[k].cost ? WORDS.warn.nopts.replace('{n}', SOUNDING[k].cost - E.sPoints(h)) : WORDS.warn.path }; };
  // cheapest way out to a mark: the marks still to take, in order
  E.sPath = (h, k) => { if (!SOUNDING[k] || on(h, k)) return []; const d = {}, from = {}, open = new Set(['s0', ...plan(h).nodes]); for (const x of open) d[x] = 0; while (open.size) { const x = [...open].reduce((a, b) => d[b] < d[a] ? b : a); open.delete(x); if (x === k) break; for (const a of SOUNDING[x].links) { const v = d[x] + SOUNDING[a].cost + .001; if (d[a] == null || v < d[a]) { d[a] = v; from[a] = x; open.add(a); } } } const out = []; let x = k; while (x != null && !on(h, x)) { out.unshift(x); x = from[x]; } return out; };
  E.sTake = (h, k) => { const P = E.sPath(h, k); if (!P.length || cost(P) > E.sPoints(h)) return { ok: false, why: WORDS.warn.nopts.replace('{n}', cost(P) - E.sPoints(h)) }; plan(h).nodes.push(...P); return { ok: true, took: P }; };
  E.sClear = h => { plan(h).nodes = []; }; E.plan = (h, i) => { if (i != null && h.plans[i]) { h.plan = i; trim(h, plan(h)); } return plan(h); };
  E.sSum = h => { const o = {}; if (D) for (const k of plan(h).nodes) put(o, SOUNDING[k].fx); return o; };
  E.sSpent = h => { const o = {}; for (const k of plan(h).nodes) o[SOUNDING[k].g] = (o[SOUNDING[k].g] || 0) + SOUNDING[k].cost; return o; };
  const tradeOf = h => { const s = E.sSpent(h); return KINDN.reduce((a, k) => (s[k] || 0) > (s[a] || 0) ? k : a, KINDN[0]); }; E.trade = h => E.sSum(h).onetrade ? tradeOf(h) : null;

  // ================= from a chart to a map =================
  // Everything that decides what a map holds is worked out here, once. chartInfo prints it, planWaves and onKill roll it.
  const waveN = t => 3 + (t > 5), sizeN = t => 8 + Math.min(6, t * .45) + .5, usable = (id, sum, trade) => { const l = LURE[id]; return !!l && !sum.nolure && !(trade && MECH[lureMech(l)] && lureMech(l) !== trade); };
  const lureMech = l => ({ rip: 'rift', hold: 'vault', rival: 'rival', shrine: 'shrine', bell: 'bell', fog: 'fog' }[l.kind]);
  const split = p => { const n = Math.min(3, Math.floor(p / 100)); return { sure: n, rest: n >= 3 ? 0 : p / 100 - n, mean: Math.min(3, p / 100) }; }, noneOf = (P, l) => Math.exp(-l * P.sure) * (1 - P.rest + P.rest * Math.exp(-l));
  E.build = (h, set) => {
    const c = set.chart, n = ATL[c.cid], arena = c.cid === 'rip', deep = c.cid === 'abyss', t = c.t, sum = E.sSum(h), trade = sum.onetrade ? tradeOf(h) : null, lures = c.free || arena ? [] : [...new Set((set.lures || []).filter(Boolean))].filter(id => usable(id, sum, trade)), fx = { ...sum }, m = {};
    for (const id of lures) put(fx, LURE[id].fx); if (deep) put(fx, T.deep, t - 16); /* every Fathom down pays more, by T.deep for each */ const M = c.m.filter(i => CHARTMODS[i]).map(i => ({ ...CHARTMODS[i], ...modOf(c, i) })), skip = new Set([...M].sort((a, b) => a.c - b.c || a.i - b.i).slice(0, sum.modskip || 0)), pay = 1 + (sum.modpay || 0) / 100; for (const x of M) { put(fx, x.pay, pay); if (!skip.has(x)) put(m, x.m); }
    fx.iiq = (fx.iiq || 0) + c.q * (D ? CHARTRULES.qualPay : 1) + (c.u ? 50 : 0); const half = c.free ? .5 : 1, aim = AIMS.ok(c.aim) && AIMS.fits(c) ? c.aim : null, nocap = !!sum.nocap && !aim && !n?.g && !!(n || deep) && !c.sp, dd = Math.max(0, t - 17), boss = deep ? DEEPBOSS[dd % DEEPBOSS.length] : c.cid === 'harbour' ? 9 : arena ? 0 : n.boss, bio = deep ? dd % 6 : c.cid === 'harbour' ? 5 : arena ? 0 : n.bio;
    const mech = {}; for (const k of KINDN) { const p = arena ? 0 : trade ? (k === trade ? 200 : 0) : Math.max(0, (t >= 2 ? MECH[k].base : 0) + (fx[k] || 0)); mech[k] = { p, ...split(p) }; } if (fx.fogall) mech.fog = { p: 100, sure: 0, rest: 0, mean: 0, all: 1 }; if (fx.riftall) mech.rift = { p: 100, sure: 0, rest: 0, mean: 0, all: 1 }; if (fx.shrineall) mech.shrine = { p: 100, sure: 0, rest: 0, mean: 0, all: 1 };
    // how many monsters to expect, in groups that drop alike
    const sz = sizeN(t) * (1 + ((m.pack || 0) + (fx.pack || 0)) / 100), rs = 1.3 * (1 + (fx.riftsize || 0) / 100), wn = waveN(t), groups = (wn, sz, last) => arena ? [] : [{ n: wn * sz * (fx.riftall ? rs : 1), rift: fx.riftall ? 1 : 0 }, { n: mech.rift.mean * sz * rs, rift: 1 }, { n: mech.vault.mean * sz * .8 + mech.rival.mean * 4 + (mech.bell.mean + mech.fog.mean) * sz + (nocap ? 0 : last) }], many = G => G.reduce((a, g) => a + g.n, 0), N = many(groups(wn, sz, 5)), G = groups(wn, (packSize(t) + .5) * (1 + ((m.pack || 0) + (fx.pack || 0)) / 100), 3); // N sets what a whole map pays and is still counted as it was before 4.0. G is who really turns up since then: one wave fewer and CROWD of the bodies, each dropping SHARE times as much
    const rf = 1 + ((m.rares || 0) + (fx.rares || 0)) / 100, p2 = .025 * rf, p1 = .13 * rf - p2, rate = L => N * ((1 - p1 - p2) * L[0] + p1 * L[1] + p2 * L[2]), x = k => 1 + (fx[k] || 0) / 100, iq = x('iiq') * half, mf = arena ? 0 : (.7 + .3 * N / 75) * (t < 6 ? 1 + (6 - t) * T.young : 1);
    // letters: from this place's own list, from the mechanics on the map, and strays from anywhere the tier allows
    const ml = x('letters') * iq * mf, lt = [], own = [], pool = LETTERS.filter(l => Array.isArray(l.src) && l.min <= t), W = pool.reduce((a, l) => a + l.w, 0), op = Math.min(1, (fx.ownpost || 0) / 100);
    for (const l of LETTERS) { const base = l.need / runOf(l.w) / T.focus * ml; if (l.src.mech) { const P = mech[l.src.mech]; if (l.min <= t && P && (P.mean || P.all)) lt.push({ L: l, l: base * T.mech, on: l.src.mech }); } else if (l.min <= t && l.src.includes(c.cid) && !arena) { own.push(l); lt.push({ L: l, l: base * (1 + T.near * (fx.ownpost || 0) / 100), on: 'own' }); } }
    const stray = pool.length ? T.stray * ml * (1 - op) : 0;
    const K = (D ? KEPT : []).map(k => { const s = k.src, here = arena ? s.mech === 'under' : s.boss === boss && !nocap && !!s.spring === !!c.sp; if (!here) return null; const p = s.pct / 100 * x('kept'), need = Math.ceil(T.sure / (s.pct / 100)); return { i: k.i, p, late: !arena && (h.late[k.i] || 0) >= need - 1 }; }).filter(Boolean);
    const cst = []; if (!c.free && c.id) cst.push({ k: 'chart', n: E.chartName(c), v: E.saltOf({ ...c, k: 'chart' }) }); if (c.s) cst.push({ k: 'cur', n: 'Spent on the chart', v: c.s }); for (const id of lures) cst.push({ k: 'lure', id, n: LURE[id].n, v: LURE[id].salt }); if (!c.free) { const kc = keyCost(h, c); for (const k in kc) cst.push({ k: 'key', id: k, n: keyName(k), v: k === 'crown3' ? LURE.crown3.salt : SALT.key[k] }); }
    const first = Array.isArray(set.first) ? set.first : firsts(h, own, pool);
    const eg = { chart: c, lures, course: set.course ?? null, sum: { ...fx, iiq: 0, iir: 0, lureslot: 0 }, mech, free: !!c.free, spring: !!c.sp, nocap, clock: arena ? UNDER.turns : 0, trade, skip: [...skip].map(s => s.i), cost: cst, lt, stray, pool: W, K, any: t >= DROPS.keptMin && !c.free ? DROPS.keptAny * T.keptAny * x('kept') : 0, charts: arena || fx.chartsame ? 0 : rate(DROPS.chart) * T.chart * x('charts') * iq, lureL: arena ? 0 : (rate(DROPS.lure) + (nocap ? 0 : DROPS.lure[3] * (fx.boss2 ? 2 : 1) * (fx.bossagain ? 2 : 1))) * T.lure * x('lures') * iq, ink: arena || t < 2 || !inks().length ? 0 : T.ink * mf * iq, vaultLure: T.vaultLure * x('lures') * iq, glass: x('glass') * iq * T.glass, G, N: many(G), p1, p2, first };
    const N0 = c.sp ? SPRING[boss]?.n : null; return { id: c.cid, ep: deep ? FATHOMS[dd % FATHOMS.length] : c.cid === 'harbour' ? HARBOURMASTER.ep : arena ? UNDER.say : EPI[n.i], tier: t, n: E.chartName(c), place: n?.n, bossN: N0 || BOSSES[boss].n, bio, boss, g: n?.g || 0, m, danger: 0, modIds: c.m.slice(), iiq: fx.iiq, iir: fx.iir || 0, eg, ...(aim ? { aim, ...(aim === 'run' ? { who: AIMS.whoOf(c) } : {}) } : {}) };
  };
  // a new salvor finds a letter by the second map and a lure by the third, whatever the dice say
  function firsts(h, own, pool) { const out = []; if (h.st.maps >= 1 && !h.ledger.n.letter) { const l = own.find(l => l.w >= 1) || pool.find(l => l.w >= 5); if (l) out.push({ k: 'letter', id: l.id }); } if (h.st.maps >= 2 && !h.ledger.n.lure) out.push({ k: 'lure', id: 'post1' }); return out; }
  const keyName = k => ({ rip: 'Rip Key', g0: 'Seal of the First Gate', g1: 'Seal of the Second Gate', g2: 'Seal of the Third Gate', inv: 'Invitation', crown3: LURE.crown3.n }[k]); E.keyName = keyName;

  // chance of at least one of a letter in a run
  const letterP = (map, L) => { const e = map.eg; if (e.first.some(f => f.id === L.id)) return 1; let q = L.src.mech || L.min > map.tier ? 1 : Math.exp(-e.stray * L.w / e.pool); for (const x of e.lt) if (x.L === L) q *= x.on === 'own' || e.mech[x.on].all ? Math.exp(-x.l) : noneOf(e.mech[x.on], x.l); return 1 - q; };
  E.letterP = letterP;
  // expected number of each Named item in a run, from the same plan the map is dressed with
  E.uniqL = (h, map) => {
    const e = map.eg, P = lootPlan(collect(h), map, e.sum), il = dropLvl(map.tier, 2), out = new Float64Array(UNIQ.length), add = (l, from, all) => { if (l > 0) uniqOdds(il, from, all, h).forEach((p, i) => out[i] += p * l); }, pair = e.sum.uniqpair ? 2 : 1;
    if (e.clock) { add(e.mech.rift.mean ? 0 : T.chest.uni / 100, null); return out; } add(P.named / 2 * pair, null); if (!e.nocap) add(P.named / 2, BOSSES[map.boss].u);
    if (e.mech.rival.mean) for (const s of SALVORS) add(e.mech.rival.mean / SALVORS.length * Math.min(1, (LOOT.rival + (e.sum.rivalu || 0)) / 100) * pair, s.us, 1); return out;
  };
  const PAY = ['iiq', 'iir', 'pack', 'letters', 'embers', 'charts', 'lures', 'gear', 'uniq', 'gems', 'glass', 'kept'];
  E.chartInfo = (h, c, lures = [], opt = {}) => {
    const map = E.build(h, { chart: c, lures }), e = map.eg, sum = e.sum, half = c.free ? -50 : 0, st = {}; for (const k of PAY) st[k] = Math.round(k === 'iiq' ? map.iiq : k === 'iir' ? map.iir : k === 'pack' ? (map.m.pack || 0) + (sum.pack || 0) : sum[k] || 0); const pay = 1 + (E.sSum(h).modpay || 0) / 100;
    const mods = c.m.map(i => { const M = modOf(c, i); return { i, n: M.n, c: CHARTMODS[i].c, text: M.text, tier: M.tier, q: M.q, salted: M.salted, fam: M.fam, off: e.skip.includes(i), avoid: h.avoid.includes(i), pay: Object.keys(M.pay).map(k => PAYTEXT[k].replace('{v}', Math.round(M.pay[k] * pay))) }; });
    const mech = KINDN.filter(k => e.mech[k].p > 0).map(k => ({ k, n: MECH[k].n, pct: Math.min(100, Math.round(e.mech[k].p)), more: Math.max(0, Math.round(e.mech[k].p - 100)), all: !!e.mech[k].all }));
    const letters = [...new Set([...e.lt.map(x => x.L), ...e.first.filter(f => f.k === 'letter').map(f => LETTER[f.id])])].map(L => ({ L, have: h.letters[L.id] || 0, need: L.need, pct: pc(letterP(map, L)), on: L.src.mech || 'own' })).sort((a, b) => b.pct - a.pct);
    const U = e.clock ? [] : E.uniqL(h, map), uniques = [...U].map((l, u) => ({ u, n: UNIQ[u].n, pct: pc(some(l)), own: !e.nocap && BOSSES[map.boss].u.includes(u) })).filter(x => x.pct >= .05).sort((a, b) => b.own - a.own || b.pct - a.pct).slice(0, opt.all ? 99 : 12);
    const times = (sum.boss2 ? 2 : 1) * (sum.bossagain ? 2 : 1), kept = e.K.map(k => ({ k: k.i, n: KEPT[k.i].n, pct: k.late ? 100 : pc(1 - (1 - k.p) ** (e.clock ? 1 : times)), late: { have: h.late[k.i] || 0, need: Math.ceil(T.sure / (KEPT[k.i].src.pct / 100)) } }));
    const lvl = c.m.reduce((a, i) => a + CHARTMODS[i].c, 0), deeper = c.t - topT(h), warn = [], over = c.sp ? 2 : c.cid === 'harbour' ? 2 : 0; if (mods.some(m => m.avoid)) warn.push(WORDS.warn.avoid); const DD = opt.fast ? null : derive(h, collect(h), map); if (DD && Math.min(...Object.values(DD.res)) < 20 && c.t > 5) warn.push(WORDS.warn.res); if (deeper > 1 && c.cid !== 'abyss') warn.push(WORDS.warn.deep.replace('{n}', deeper));
    if (E.sSum(h).nolure && lures.some(Boolean)) warn.push(WORDS.warn.nolure); else if (lures.filter(Boolean).some(l => !e.lures.includes(l)) && e.trade) warn.push(WORDS.warn.trade); if (e.nocap && !h.done[c.cid]) warn.push('No boss here, so this run will not count as clearing it.'); if (c.free) warn.push(WORDS.help.free); if (c.id && h.charts.filter(x => x.t >= c.t).length === 1) warn.push(WORDS.warn.last);
    return { n: E.chartName(c), tier: c.t, bio: map.bio, boss: map.boss, bossN: map.bossN, ep: map.ep, nocap: e.nocap, mods, stats: st, half, mech, letters, uniques, anyUnique: pc(some([...U].reduce((a, b) => a + b, 0))), kept, aim: map.aim, who: map.who, packs: e.clock ? 0 : waveN(c.t) + (c.t > 1 ? 1 : 0), worn: e.clock ? 0 : lootPlan(collect(h), map, sum).worn, charts: Math.round((e.charts + (e.clock ? 0 : e.nocap ? 1 : times * (sum.chartsame ? 1 / (sum.boss2 ? 2 : 1) : 1))) * 100) / 100, lures: Math.round(e.lureL * 100) / 100, monsters: Math.round(e.N), cost: e.cost, saltIn: Math.round(e.cost.reduce((a, x) => a + x.v, 0)), danger: clamp(Math.round(lvl / 3.4 + Math.max(0, deeper) + over), 0, 5), warn, slots: E.slots(h), map };
  };
  // Checks the setup, uses it up, and hands back a map for new Combat(h, map). E.why says what was wrong when it returns null
  E.why = '';
  E.check = (h, set) => {
    const c = set?.chart; if (!c) return 'Pick a chart first.'; if (c.free) return isOpen(h, c.cid) && c.cid !== 'tide' ? '' : 'You have not opened that place yet.'; const L = (set.lures || []).filter(Boolean); if (!c.id) { const k = E.keyCharts(h).find(k => k.cid === c.cid && !!k.sp === !!c.sp); if (!k || !k.ok) return k?.why || 'You do not have that chart.'; } else if (!h.charts.some(x => x.id === c.id)) return 'You do not have that chart.';
    if (c.cid === 'rip') return ''; if (L.length && !E.slots(h)) return WORDS.warn.nolure; if (L.length > E.slots(h)) return `You can set ${E.slots(h)} lure${E.slots(h) > 1 ? 's' : ''}.`; if (new Set(L.map(l => LURE[l]?.kind)).size < L.length) return 'You cannot set two lures of the same kind.'; const needs = {}; for (const l of L) addN(needs, l); if (c.sp && h.lures.crown3 > 0 && c.pay !== 'seals') addN(needs, 'crown3'); for (const l in needs) if (!((h.lures[l] || 0) >= needs[l])) return `You have no ${LURE[l]?.n || 'such lure'}${needs[l] > 1 ? ' to spare' : ''}.`; return '';
  };
  E.launch = (h, set) => {
    E.migrate(h); E.why = E.check(h, set); if (E.why) return null; let c = set.chart; if (!c.free && c.id) c = h.charts.find(x => x.id === c.id); const map = E.build(h, { ...set, chart: { ...c, m: c.m.slice() } });
    if (!c.free) { if (c.id) h.charts = h.charts.filter(x => x.id !== c.id); const k = keyCost(h, c); for (const i in k) if (i === 'crown3') addN(h.lures, i, -1); else h.keys[i] -= k[i]; if (c.cid !== 'rip') for (const l of new Set((set.lures || []).filter(Boolean))) addN(h.lures, l, -1); } return map;
  };

  // ================= inside a map: called by the Combat class =================
  const countOf = P => P.sure + (P.rest && rng() < P.rest ? 1 : 0);
  E.planWaves = (C, W, size, ins) => {
    const e = C.map.eg, S = e.sum, t = C.map.tier, rsz = () => Math.round(size() * 1.3 * (1 + (S.riftsize || 0) / 100)); C.riftT = 0; C.chests = 0; C.ringing = 0;
    if (e.clock) { W.length = 0; for (let i = 0; i < 40; i++) W.push({ k: 'rift', n: T.chest.wave + ri(-1, 1) }); C.setWaves(W, 0); for (const w of W) delete w.boon; W[2].boon = 1; return; }
    const cnt = {}; for (const k of KINDN) cnt[k] = countOf(e.mech[k]); if (S.riftall) for (const w of W) { w.rift = 1; w.n = rsz(); }
    const plain = W.slice(), add = []; for (let i = 0; i < cnt.rift; i++) add.push({ k: 'rift', n: rsz() }); for (let i = 0; i < cnt.vault; i++) add.push({ k: 'vault', n: Math.round(size() * .8) }); const who = shuffle(SALVORS.map(s => s.id)); for (let i = 0; i < cnt.rival; i++) add.push({ k: 'rival', n: 4, who: who[i] }); for (let i = 0; i < cnt.fog; i++) add.push({ k: 'fog', n: size(), fog: 1 }); for (const w of add) ins(w); if (cnt.bell) { C.tolling = 1; W.splice(1, 0, { k: 'bell', n: size() }); for (let i = 1; i < cnt.bell; i++) W.splice(2, 0, { k: 'bell', n: size() }); } C.ringing = cnt.bell; if (C.map.aim) AIMS.waves(C, W, size);
    if (S.shrineall) for (const w of plain) w.shrine = ri(0, SHRINES.length - 1); else for (const w of shuffle(plain.slice()).slice(0, cnt.shrine)) w.shrine = ri(0, SHRINES.length - 1);
    if (S.fogall) C.fog = { on: true, all: 1, turns: 0, step: 0, max: T.fogMax + (S.fogmax || 0), grow: Math.max(1, T.fogGrow - (S.fogsoft || 0)) };
    // what the monsters are carrying, chosen now so that it does not depend on how you fight
    const give = (c, k) => { const L = W.filter(w => !k || (k === 'rift' ? w.k === 'rift' || w.rift : w.k === k)), w = L.length ? wpick(L, x => x.n) : pick(W); (w.carry = w.carry || []).push(c); }, letter = id => ({ k: 'letter', id, n: hit(S.letterpair || 0) ? 2 : 1 });
    for (const x of e.lt) { const n = x.on === 'own' || e.mech[x.on].all ? 1 : cnt[x.on]; for (let j = 0; j < n; j++) for (let i = poisson(x.l); i > 0; i--) give(letter(x.L.id), x.on === 'own' ? 0 : x.on); } const pool = LETTERS.filter(l => Array.isArray(l.src) && l.min <= t); for (let i = poisson(e.stray); i > 0 && pool.length; i--) give(letter(wpick(pool, l => l.w).id));
    for (const f of e.first) give({ ...f, n: 1 }); for (let i = poisson(e.charts); i > 0; i--) give({ k: 'chart' }); for (let i = poisson(e.lureL); i > 0; i--) give({ k: 'lure', id: anyLure() }); for (let i = poisson(e.ink); i > 0; i--) give({ k: 'ink', id: E.anyInk(t) }); C.setWaves(W, !e.nocap && !C.map.aim); if (cnt.fog) for (const w of W) if (w.fog && w.boon) { delete w.boon; (W.find(x => x !== W[0] && !x.fog && x.k !== 'boss') || W[0]).boon = 1; }
  };
  const anyLure = g => { const L = LURES.filter(l => !g || l.grade === g); return wpick(L, l => g ? 1 : l.w).id; };
  E.anyLure = anyLure;
  // hand one thing to the player and say so
  E.give = (C, c, e) => {
    const G = C.got, at = { y: e?.y ?? 0, c: e?.c ?? 2 }, out = o => C.emit({ t: 'drop', ...o, ...at });
    if (c.k === 'letter') { addN(G.letters, c.id, c.n || 1); const L = LETTER[c.id]; out({ k: 'letter', id: c.id, n: c.n || 1, name: L.n, have: (C.h.letters[c.id] || 0) + G.letters[c.id], need: L.need }); }
    if (c.k === 'lure') { addN(G.lures, c.id, c.n || 1); out({ k: 'lure', id: c.id, n: c.n || 1, name: LURE[c.id].n, grade: LURE[c.id].grade }); }
    if (c.k === 'chart') { const x = c.chart || E.dropChart(C.h, C.map, C.map.tier + (rng() < .25 ? -1 : 0) + (hit(C.map.eg.sum.chartup || 0) ? 1 : 0)); if (!C.map.open && G.charts.length >= 2) { C.salt += E.saltOf(x); return; } /* two new ones a map: the rest come as salt */ G.charts.push(x); out({ k: 'chart', id: x.cid, tier: x.t, r: x.r, name: E.chartName(x) }); }
    if (c.k === 'ink' || c.k === 'tinct') { if (c.id == null) return; const o = c.k === 'ink' ? (G.inks = G.inks || {}) : (G.tinct = G.tinct || {}); addN(o, c.id, c.n || 1); out({ k: c.k, id: c.id, n: c.n || 1, name: E.extraName(c.k, c.id), grade: c.k === 'ink' ? gradeOf(inkRow(c.id)) : 1 }); }
    if (c.k === 'glass') { G.glass += c.n; out({ k: 'glass', n: c.n }); } if (c.k === 'key') { addN(G.keys, c.id, c.n || 1); out({ k: 'key', id: c.id, n: c.n || 1, name: keyName(c.id) }); }
    if (c.k === 'kept') { const it = E.makeKept(c.i, C.map.tier); G.kept.push(c.i); C.loot.push(it); out({ k: 'kept', i: c.i, r: 4, name: it.n, line: pick(KEPTLINE) }); }
  };
  E.makeKept = (i, tier = 16) => { const K = KEPT[i], um = {}; for (const k in K.m) um[k] = Math.round(K.m[k][0] + rng() * (K.m[k][1] - K.m[k][0])); um[K.f] = 1; return { id: nextId(), b: K.b, il: dropLvl(tier, 2), r: 4, kp: i, n: K.n, um }; };
  E.spawnRival = (C, id, o = {}) => {
    const s = SALVOR[id] || pick(SALVORS); let first = null; for (let i = 0; i < (s.n2 || 1); i++) { const x = C.add(s.id, 2, { rival: 1, name: s.n, us: s.us, sure: s.mods, M: { hp: 2 * s.hp * (o.life || 1), dmg: 1.7 * s.dmg, sp: s.sp, rng: s.rng || 0 }, ...(i || o.noloot ? { noloot: 1 } : {}) }); if (!x) continue; x.el = s.el; first = first || x; } if (first && !o.noloot) { const S = C.map.eg?.sum || {}, il = dropLvl(C.map.tier, 2), h = C.h; first.wears = hit(LOOT.rival + (S.rivalu || 0)) ? makeUnique(il, s.us, 1, h) : S.nogear ? null : bestMod(C.find(il)); if (first.wears) first.wtell = IT.tell(h, first.wears)?.t; for (let i = S.rivalr || 0; i > 0; i--) if (!S.nogear) (first.loot = first.loot || []).push({ k: 'item', it: bestMod(C.find(il)) }); IT.redraw(C, first); }
    if (first) C.say(s.n, s.say, 'rival'); return first;
  };
  // From tier 11 an item may carry the mark of the place that kept it: the six biomes 0-5, a gate guardian 6, the Gravetide or the Harbourmaster 7. Two marks are rare
  E.markItem = (C, it, e) => { if (it.r > 2 || C.map.tier < T.markT || C.map.eg.free) return it; const mark = m => { if (typeof IT !== 'undefined' && IT.mark) IT.mark(it, m, IT.forHero(C.h)); else { it.marks = it.marks || []; if (!it.marks.includes(m)) it.marks.push(m); } }; if (hit(T.mark)) { mark(C.map.bio); if (hit(T.mark / 2) && e?.boss?.g) mark(e.boss.g > 1 ? 7 : 6); } else if (e?.boss?.g && hit(T.mark * 2)) mark(e.boss.g > 1 ? 7 : 6); return it; };
  E.onKill = (C, e) => {
    const g = C.map.eg, h = C.h, S = g.sum; if (e.carry) for (const c of e.carry) E.give(C, c, e); if (e.noloot && !e.rival) return;
    if (C.tolling) { const n = BELL.toll[e.r]; C.tollX = (C.tollX || 0) + n * T.toll * (1 + (S.tolls || 0) / 100) * (g.free ? .5 : 1); const v = Math.floor(C.tollX); C.tollX -= v; if (v) { C.tolls += v; C.emit({ t: 'toll', n: v, sum: C.tolls }); } }
    if (g.clock) { C.under = (C.under || 0) + 1; if (C.under % UNDER.per === 0) E.chest(C, e); return; }
    if (e.vault) for (let i = S.vaultx || 1; i > 0; i--) for (let q = g.vaultLure; q > 0; q -= 100) if (hit(q)) E.give(C, { k: 'lure', id: anyLure() }, e);
    if (e.rival && e.name && !e.noloot) { C.beat1 = [...(C.beat1 || []), e.ty]; C.say(e.name, SALVOR[e.ty].die, 'dead'); }
    if (g.any && e.r > 1 && rng() < g.any) E.give(C, { k: 'kept', i: ri(0, KEPT.length - 1) }, e);
    if (e.boss) {
      if (hit(T.bossInk) && !g.free) E.give(C, { k: 'ink', id: E.anyInk(C.map.tier, 2) }, e); for (let n = S.boss2 && !S.chartsame ? 2 : 1; n > 0 && !e.nochart; n--) E.bossChart(C, e); for (let n = S.boss2 ? 2 : 1; n > 0; n--) { if (e.boss.g && C.map.id[0] === 'g' && !g.spring && (!g.free || !h.done[C.map.id] || hit(T.seal.free))) E.give(C, { k: 'key', id: C.map.id }, e); if (C.map.tier >= INVITE.minTier && h.invd && !g.free && hit(INVITE.pct)) E.give(C, { k: 'key', id: 'inv' }, e); }
      for (const k of g.K) { let won = 0; for (let n = S.boss2 ? 2 : 1; n > 0; n--) if (rng() < (k.late && !won && !(C.again) ? 1 : k.p)) { E.give(C, { k: 'kept', i: k.i }, e); won = 1; } h.late[k.i] = won ? 0 : (h.late[k.i] || 0) + 1; if (won) k.late = false; }
    }
  };
  // a boss always leaves one chart, usually a tier deeper
  E.bossChart = (C, e) => { const g = C.map.eg, S = g.sum, t = Math.min(16, C.map.tier); if (S.chartsame && ATL[C.map.id] && !ATL[C.map.id].g) return E.give(C, { k: 'chart', chart: E.dropChart(C.h, C.map, t + 1, { same: 1 }) }, e); const x = rng() * 100, d = x < T.chartUp ? 1 : x < T.chartUp + (100 - T.chartUp) / 2 ? 0 : -1; E.give(C, { k: 'chart', chart: E.dropChart(C.h, C.map, t + d + (hit(S.chartup || 0) ? 1 : 0)) }, e); };
  E.chest = (C, e) => { const X = T.chest, il = dropLvl(C.map.tier, 2); C.chests++; C.emit({ t: 'chest', n: C.chests }); if (C.chests % 3 === 0) E.give(C, { k: 'ink', id: E.anyInk(C.map.tier, 2) }, e); for (let i = 0; i < X.jewels; i++) C.give(C.find(il, { kind: 'jewel' }), e); if (hit(X.lure)) E.give(C, { k: 'lure', id: anyLure(3) }, e); if (hit(X.uni)) C.give(makeUnique(il, null, 0, C.h), e); for (let i = 0; i < X.cur; i++) C.fall({ k: 'cur' }, e); };
  E.endTurn = C => {
    const g = C.map.eg; for (const e of [...C.ents.values()]) if (e.left && !e.slp && !--e.left) { const m = e.pk != null && C.W?.packs[e.pk].mem.find(m => m.e === e); if (m) m.dead = 1; C.put(e, 0); C.ents.delete(e.id); C.emit({ t: 'gone', id: e.id }); } if (C.waves[C.wi].k === 'rift' && C.waveTurn >= 2 && !g.clock) C.queue = C.queue.filter(q => !q[2].rift);
    if (g.clock && C.turn >= g.clock) { C.timeup = 1; return C.win(); }
    const F = C.fog; if (F?.on) { if (!F.all && !C.live().some(e => e.fog && !e.slp) && !C.queue.length && !C.W?.comers.length) return E.fogOut(C, 1); if (F.turns < F.max - 1) { F.turns++; F.step = F.turns; const f = (1 + F.grow * F.turns / 100) / (1 + F.grow * (F.turns - 1) / 100); for (const e of C.ents.values()) if (F.all || e.fog) { e.hp *= f; e.max *= f; e.dmg *= f; if (e.boss) C.aimIntent(e); } C.emit({ t: 'fog', step: E.fogStep(C), turns: F.turns }); } else if (!F.all) E.fogOut(C, 0); }
  };
  // ----- Fog. The reward steps up by one each turn inside; a lure or a mark can start it further up -----
  E.fogStep = C => Math.min(FOGSTEPS.length, Math.min(C.fog.max, C.fog.turns + 1) + (C.map.eg.sum.fogstep || 0));
  E.fogIn = (C, o) => { const S = C.map.eg.sum; C.fog = { on: true, turns: 0, step: 0, max: T.fogMax + (S.fogmax || 0), grow: Math.max(1, T.fogGrow - (S.fogsoft || 0)) }; C.emit({ t: 'fog', step: E.fogStep(C), turns: 0 }); };
  E.fogOut = (C, clear) => {
    if (!C.fog?.on || C.fog.all && !clear) return; const step = E.fogStep(C), F = FOGSTEPS[step - 1], at = { y: 0, c: 2 }, il = dropLvl(C.map.tier, 2); C.fog.on = false; C.emit({ t: 'fog', step, out: clear ? 1 : 0, n: F.n }); if (!clear) { C.fog.lost = 1; return; } if (C.map.eg.free && rng() < .5) return;
    const g = C.map.eg, share = 1 / Math.max(4, C.waves.length - 1), bonus = (g.stray + g.lt.reduce((a, x) => a + (x.on === 'own' ? x.l : 0), 0)) * share * F.letters / 100; for (let i = (F.letter || 0) + poisson(bonus); i > 0; i--) E.give(C, { k: 'letter', id: E.fogLetter(C) }, at); const drown = r => { const it = r === 3 ? makeUnique(il, null, 0, C.h) : bestMod(C.find(il)); it.cor = 1; it.cm = pick(CORRUPT).slice(); C.give(it, at); }; if (!C.map.eg.sum.nogear) for (let i = F.cor || 0; i > 0; i--) drown(2); if (hit(F.coru || 0)) drown(3); if (step > 2) C.fall({ k: 'cur' }, at); if (step > 3) E.give(C, { k: 'ink', id: E.anyInk(C.map.tier, 1) }, at);
  };
  // the sure letters out of the Fog lean towards this place, but never towards its Kept
  E.fogLetter = C => { const t = C.map.tier, own = l => l.src.mech === 'fog' || Array.isArray(l.src) && l.src.includes(C.map.id), all = LETTERS.filter(l => l.min <= t && (l.src.mech === 'fog' || Array.isArray(l.src))), o = all.filter(l => own(l) && l.w >= 1); return wpick((C.map.eg.sum.ownpost || 0) >= 100 && o.length ? o : all, l => l.w * (own(l) && l.w >= 1 ? 3 : 1)).id; };
  E.onWin = C => { const g = C.map.eg; if (C.fog?.all) E.fogOut(C, 1); if (g.clock) for (const k of g.K) if (rng() < k.p * Math.min(1, C.chests / T.chest.full)) E.give(C, { k: 'kept', i: k.i }); if (g.nocap) E.bossChart(C, { y: 0, c: 2 }); };

  // ================= salt =================
  const SV = D ? SALT : { item: [1, 3, 10, 40], cur: {}, lure: [], chart: [2, 1, [1, 1, 1]], key: {} };
  let h0 = null; // the hero whose eyes a price is seen through. The salt itself must not depend on it
  E.saltOf = x => {
    if (x == null) return 0; if (x.k === 'cur') return (SV.cur[x.id] || 3) * (x.n || 1); if (x.k === 'lure') return LURE[x.id].salt * (x.n || 1); if (x.k === 'letter') return LETTER[x.id].salt * (x.n || 1); if (x.k === 'glass') return SV.glass * (x.n || 1); if (x.k === 'key') return SV.key[x.id] * (x.n || 1); if (x.k === 'gem') return SV.gem * (x.n || 1); if ((x.k === 'ink' || x.k === 'tinct') && typeof IT !== 'undefined' && IT.salt) { const v = IT.salt({ k: x.k, id: x.id }); if (Number.isFinite(v)) return v * (x.n || 1); } if (x.k === 'ink') { const r = inkRow(x.id); return (r?.salt || INKV[r ? gradeOf(r) : 0]) * (x.n || 1); } if (x.k === 'tinct') return (tinRow(x.id)?.salt || TINV) * (x.n || 1);
    if (x.cid) return Math.round((SV.chart[0] + SV.chart[1] * Math.min(x.t, 30)) * SV.chart[2][x.r || 0] * (x.cor ? 1.3 : 1) * (x.u ? 2 : 1)); if (x.r === 4) return SV.kept; if (typeof IT !== 'undefined' && x.r <= 3) { const y = x.cor ? { ...x, cor: 0, cm: null } : x, v = IT.salt ? IT.salt(y) : IT.appraise?.(h0, y)?.salt; if (Number.isFinite(v)) return Math.max(1, Math.round(v * (x.cor ? SV.cor : 1))); }
    return Math.round((x.r === 3 && x.u != null && UNIQ[x.u].il > 40 ? SV.uniqDeep : SV.item[x.r]) * (x.cor ? SV.cor : 1)) + (x.r === 2 ? (x.mods || []).filter(m => m.t === 1).length * 15 : 0);
  };

  // ================= after a map =================
  E.settle = (h, C, res) => {
    E.migrate(h); h0 = h; Object.assign(res, { charts: [], lures: {}, letters: {}, glass: 0, keys: {}, kept: [], inks: {}, tinct: {}, bell: null, nearly: [], haul: { total: 0, cost: 0, profit: 0, best: null, lines: [] } }); if (!D) return res; const g = C.map.eg, G = C.got, L = h.ledger, V = [], line = (k, n, v, x) => { if (v) V.push({ k, n, v: Math.round(v), ...x }); }, note = s => res.notes.push(s), c = g?.chart;
    for (const it of C.loot) { if (it.r === 3) addN(L.u, it.u); if (it.r === 4) { addN(L.k, it.kp); res.kept.push(it); } } for (const s of C.beat1 || []) addN(L.r, s); if (res.won && !g?.nocap && !g?.clock && !C.map.aim) addN(L.b, g?.spring ? 's' + C.map.boss : C.map.boss);
    line('salt', 'Salt', res.salt, { c: res.salt }); for (const it of C.loot) if (it.r >= 3) line(it.r === 4 ? 'kept' : 'unique', it.n, E.saltOf(it), { it }); const low = C.loot.filter(i => i.r < 3); if (low.length) line('gear', low.length === 1 ? 'One item' : low.length + ' items', low.reduce((a, i) => a + E.saltOf(i), 0), { it: low.reduce((a, b) => E.saltOf(b) > E.saltOf(a) ? b : a) });
    for (const k in C.cur) line('cur', C.cur[k] > 1 ? `${C.cur[k]} ${CUR[k].n}s` : CUR[k].n, E.saltOf({ k: 'cur', id: k, n: C.cur[k] }), { id: k, c: C.cur[k] }); if (C.newGems.length) line('gem', C.newGems.length > 1 ? C.newGems.length + ' gems' : gemOf(C.newGems[0]).n, SALT.gem * C.newGems.length, { id: C.newGems[0] });
    res.charts = G.charts; for (const x of G.charts) { line('chart', E.chartName(x), E.saltOf(x), { id: x.cid, t: x.t }); if (h.charts.length < CAPC) h.charts.push(x); else { const lo = loose(h).reduce((a, b) => E.saltOf(b) < E.saltOf(a) ? b : a), out = E.saltOf(lo) < E.saltOf(x) ? lo : x; if (out === lo) h.charts[h.charts.indexOf(lo)] = x; h.dust += E.saltOf(out); note(`You can hold no more charts. ${E.chartName(out)} was sold for ${E.saltOf(out)} salt.`); } }
    res.lures = G.lures; for (const k in G.lures) { addN(h.lures, k, G.lures[k]); addN(L.n, 'lure', G.lures[k]); line('lure', manyOf(G.lures[k], LURE[k].n), E.saltOf({ k: 'lure', id: k, n: G.lures[k] }), { id: k, c: G.lures[k] }); }
    res.letters = G.letters; for (const k in G.letters) { const was = Math.floor((h.letters[k] || 0) / LETTER[k].need); addN(h.letters, k, G.letters[k]); addN(L.n, 'letter', G.letters[k]); L.l[k] = L.l[k] || 0; line('letter', (G.letters[k] > 1 ? G.letters[k] + ' letters from ' : 'A letter from ') + LETTER[k].n.replace(/^The /, 'the '), E.saltOf({ k: 'letter', id: k, n: G.letters[k] }), { id: k, c: G.letters[k] }); if (Math.floor(h.letters[k] / LETTER[k].need) > was) note(`You have every letter from ${LETTER[k].n.replace(/^The /, 'the ')}. Trade them in for the item.`); }
    for (const [f, k] of [['inks', 'ink'], ['tinct', 'tinct']]) { res[f] = G[f] || {}; for (const id in res[f]) { addN(h[f], id, res[f][id]); line(k, (k === 'tinct' ? manyOf(res[f][id], E.extraName(k, id)) : E.extraName(k, id) + (res[f][id] > 1 ? ' x' + res[f][id] : '')), E.saltOf({ k, id, n: res[f][id] }), { id, c: res[f][id] }); } }
    if (G.glass) { h.glass += G.glass; res.glass = G.glass; line('glass', G.glass + ' Rip Glass', E.saltOf({ k: 'glass', n: G.glass }), { c: G.glass }); } res.keys = G.keys; for (const k in G.keys) { h.keys[k] = (h.keys[k] || 0) + G.keys[k]; line('key', (G.keys[k] > 1 ? G.keys[k] + ' ' : '') + keyName(k), E.saltOf({ k: 'key', id: k, n: G.keys[k] }), { id: k, c: G.keys[k] }); }
    if (!res.won || g?.sum.gempick == null) { } else { const n = g.sum.gempick, out = new Set(res.choice || []); let i = 0; while (out.size < n && i++ < 200) for (const x of gemChoice(h)) if (out.size < n) out.add(x); res.choice = [...out]; res.keep = g.sum.gemkeep || 1; } if (res.won) line('gem', 'Your choice of gem', SALT.gem * (res.keep || 1), {});
    if (res.won && c && c.r === 2 && c.t >= ROUGH_T && ATL[c.cid] && !ATL[c.cid].g && !g.nocap && !h.rough[c.cid]) { h.rough[c.cid] = 1; res.rough = 1; note('Rough mark earned, and a Soundings point with it.'); if (!h.invd && Object.keys(h.rough).length >= INVITE.need) { h.invd = 1; h.keys.inv++; res.keys = { ...res.keys, inv: (res.keys.inv || 0) + 1 }; note('You have an Invitation to the Harbourmaster.'); } }
    if (res.first) { const i = res.notes.findIndex(n => /chart point/.test(n)); if (i >= 0) res.notes[i] = 'You earned a Soundings point, for chart passives.'; } if (res.won) for (const p of h.plans) trim(h, p);
    const total = V.reduce((a, x) => a + x.v, 0), cost = g ? Math.round(g.cost.reduce((a, x) => a + x.v, 0)) : 0; V.sort((a, b) => b.v - a.v); res.haul = { total, cost, profit: total - cost, best: V[0] || null, lines: V, spent: g?.cost || [] };
    if (g && !C.map.open) { const e = { cid: C.map.id, n: C.map.n, t: C.map.tier, won: res.won ? 1 : 0, total, cost, profit: total - cost, turns: C.turn, best: V[0] ? { n: V[0].n, v: V[0].v } : null, course: g.course, at: h.st.maps }; h.log.unshift(e); h.log.length = Math.min(40, h.log.length); const K = g.course != null ? h.courses[g.course] : null; if (K) { const s = K.st = K.st || { runs: 0, won: 0, profit: 0, turns: 0, best: null }; s.runs++; s.won += e.won; s.profit += e.profit; s.turns += e.turns; if (e.best && (!s.best || e.best.v > s.best.v)) s.best = e.best; } }
    if (res.won && C.ringing) res.bell = E.bellOpen(h, C); res.nearly = E.nearly(h).slice(0, 3); return res;
  };

  // ================= the Drowned Bell: spend tolls on what you choose =================
  // an offer: {k, id|u|i|t, n, name, d, price, sold, held}. Held offers wait in h.held with what you have paid already taken off
  const offerOK = o => !!o && typeof o === 'object' && typeof o.k === 'string' && Number.isFinite(o.price) && (o.k !== 'lure' || !!LURE[o.id]) && (o.k !== 'letter' || !!LETTER[o.id] || o.pinned) && (o.k !== 'unique' || !!UNIQ[o.u]) && (o.k !== 'kept' || !!KEPT[o.i]) && (o.k !== 'cur' || !!CUR[o.id]) && (o.k !== 'ink' || !!inkRow(o.id)) && (o.k !== 'tinct' || !!tinRow(o.id)) && (o.k !== 'chart' || !o.c || chartOK(o.c)); E.offerOK = offerOK;
  const nameOf = o => o.k === 'cur' ? `${o.n} ${CUR[o.id].n}${o.n > 1 ? 's' : ''}` : o.k === 'chart' ? (o.c ? E.chartName(o.c) + ', tier ' + o.c.t : `${o.n} charts, tier ${o.t}`) : o.k === 'lure' ? manyOf(o.n || 1, LURE[o.id].n) : o.k === 'letter' ? 'A letter from ' + LETTER[o.id].n.replace(/^The /, 'the ') : o.k === 'gem' ? gemOf(o.id).n : o.k === 'ink' || o.k === 'tinct' ? (o.n > 1 && o.k === 'tinct' ? manyOf(o.n, E.extraName(o.k, o.id)) : E.extraName(o.k, o.id) + (o.n > 1 ? ' x' + o.n : '')) : o.k === 'glass' ? o.n + ' Rip Glass' : o.k === 'unique' ? UNIQ[o.u].n + (o.cor ? ', drowned' : '') : o.k === 'key' ? keyName(o.id) : o.k === 'kept' ? KEPT[o.i].n : o.k === 'rare' ? `${/^(gloves|boots)$/.test(o.slot) ? 'Found' : 'A Found'} ${(SLOTS[o.slot] || SLOTS[o.slot + '1'] || o.slot).toLowerCase()}` : '';
  E.offerName = nameOf;
  const artOf = o => o.k === 'cur' ? 'item/cur_' + o.id : o.k === 'chart' ? 'chart/' + (o.c && ATL[o.c.cid] ? ATL[o.c.cid].bio : 0) : o.k === 'lure' ? 'lure/' + o.id : o.k === 'letter' ? 'letter/' + o.id : o.k === 'unique' ? 'item/u' + o.u : o.k === 'kept' ? 'item/k' + o.i : o.k === 'gem' ? gemArt(o.id) : o.k === 'ink' || o.k === 'tinct' ? o.k + '/' + o.id : o.k === 'glass' ? 'ui/glass' : o.k === 'key' ? 'ui/key_' + o.id : ''; E.artOf = artOf;
  const BELLX = () => [...(inks().length ? [{ k: 'ink', g: 0, n: 1, w: 8, c: 40 }, { k: 'ink', g: 2, n: 1, w: 2.5, c: 130, min: 8 }] : []), ...(tincts().length ? [{ k: 'tinct', n: 2, w: 8, c: 40, min: 4 }] : [])];
  function bellOffers(h, ctx, n, not = []) {
    const cid = ctx.id, t = ctx.tier, own = LETTERS.filter(l => Array.isArray(l.src) && l.src.includes(cid) && l.w >= 1 && l.min <= t), il = dropLvl(t, 2), Us = UNIQ.filter(u => u.il <= il), seen = new Set(not.map(o => nameOf(o))), out = []; let g = 0;
    while (out.length < n && g++ < 300) {
      const P = wpick([...BELL.pool, ...BELLX()].filter(p => (p.min || 0) <= t && !(p.own && !own.length) && !(p.pinned && !(LETTER[h.pin]?.w >= 1))), p => p.w), o = { k: P.k, n: P.n, price: P.c, d: P.d || '' };
      if (P.k === 'cur' || P.k === 'key') o.id = P.id; if (P.k === 'lure') o.id = anyLure(P.g); if (P.k === 'chart') o.t = Math.min(16, t); if (P.k === 'letter') { o.id = P.pinned ? h.pin : pick(own).id; } if (P.k === 'gem') o.id = pick(gemPool(h)); if (P.k === 'ink') o.id = E.anyInk(t, P.g) ?? E.anyInk(99); if (P.k === 'tinct') o.id = E.anyTinct(ctx.bio); if (P.k === 'unique') { const Q = uniqOdds(il, null, 0, h); o.u = wpick(Us, u => Q[u.i]).i; if (P.cor) o.cor = 1; } if (P.k === 'kept') o.i = ri(0, KEPT.length - 1);
      o.price = Math.max(1, Math.round(o.price * (1 + (ctx.cost || 0) / 100))); o.name = nameOf(o); o.art = artOf(o); if (seen.has(o.name)) continue; seen.add(o.name); out.push(o);
    } return out;
  }
  E.bellOpen = (h, C) => { const S = C.map.eg.sum, ctx = { id: C.map.id, bio: C.map.bio, tier: C.map.tier, cost: S.bellcost || 0 }, held = h.held.map(o => ({ ...o, held: 1, src: o, name: nameOf(o), art: artOf(o) })); return { tolls: C.tolls, ctx, offers: [...held, ...bellOffers(h, ctx, Math.max(0, BELL.offers - held.length), held)], free: S.nobellre ? 0 : 1 + (S.bellre || 0), reroll: S.nobellre ? null : BELL.reroll, gift: S.bellgift ? 1 : 0, holds: 1 + (S.bellhold || 0), mine: 0, took: [] }; };
  // give what an offer promises. Shared by the Bell and the Market
  function take(h, o, tier) {
    const il = dropLvl(tier, 2), addU = it => { it = IT.gain(h, it); if (it.r === 3) addN(h.ledger.u, it.u); if (it.r === 4) addN(h.ledger.k, it.kp); return it; }; let item = null, charts = null;
    if (o.k === 'cur') addN(h.cur, o.id, o.n); if (o.k === 'lure') { addN(h.lures, o.id, o.n); addN(h.ledger.n, 'lure', o.n); } if (o.k === 'letter') { addN(h.letters, o.id, o.n || 1); addN(h.ledger.n, 'letter'); } if (o.k === 'gem') h.gems[o.id] = (h.gems[o.id] || 0) + (o.n || 1); if (o.k === 'glass') h.glass += o.n; if (o.k === 'ink') addN(h.inks, o.id, o.n || 1); if (o.k === 'tinct') addN(h.tinct, o.id, o.n || 1); if (o.k === 'key') h.keys[o.id] += o.n || 1;
    if (o.k === 'chart') { charts = o.c ? [o.c] : Array.from({ length: o.n }, () => E.dropChart(h, { id: h.fav.length ? pick(h.fav) : 'm0', tier: o.t, eg: { sum: h.fav.length ? { chartfav: 1 } : {} } }, o.t)); h.charts.push(...charts); } if (o.k === 'unique') { item = addU(makeItem(Math.max(il, UNIQ[o.u].il), 3, { u: o.u })); if (o.cor) { item.cor = 1; item.cm = pick(CORRUPT).slice(); } } if (o.k === 'kept') item = addU(E.makeKept(o.i, tier)); if (o.k === 'rare') item = addU(makeItem(il, 2, { kind: o.slot, h }));
    return { ok: true, why: '', item, charts, offer: o };
  }
  // charts that a full case may sell: never a favoured place, a salted line, or one a Course is waiting for
  const loose = h => { const L = h.charts.filter(c => !c.sail && !c.kp && !(h.fav || []).includes(c.cid) && c.salt == null && c.salted == null && !(h.courses || []).some(k => k && (k.cid || k.setup?.cid) === c.cid)); return L.length ? L : h.charts; };
  const room = (h, o) => (['unique', 'kept', 'rare'].includes(o.k) && h.bag.filter(x => !x.sec).length >= 72 ? 'Your bag is full.' : o.k === 'chart' && h.charts.length + (o.c ? 1 : o.n) > CAPC ? WORDS.warn.full : '');
  E.bellBuy = (h, res, i) => { const b = res.bell, o = b?.offers[i]; if (!o || o.sold) return { ok: false, why: 'That offer has gone.' }; const price = b.gift ? 0 : o.price; if (b.tolls < price) return { ok: false, why: `You are ${price - b.tolls} tolls short.` }; const w = room(h, o); if (w) return { ok: false, why: w }; b.tolls -= price; b.gift = 0; o.sold = 1; if (o.src) h.held = h.held.filter(x => x !== o.src); b.took.push(o.name); return take(h, o, b.ctx.tier); };
  E.bellReroll = (h, res) => { const b = res.bell; if (!b || b.reroll == null) return { ok: false, why: 'These offers cannot be rerolled.' }; if (b.free > 0) b.free--; else if (b.tolls >= b.reroll) b.tolls -= b.reroll; else return { ok: false, why: `You are ${b.reroll - b.tolls} tolls short.` }; const held = b.offers.filter(o => o.held && !o.sold); b.offers = [...held, ...bellOffers(h, b.ctx, BELL.offers - held.length, held)]; return { ok: true, why: '' }; };
  // Holding leaves every toll you have left with the offer. That much is paid, and it will be at the next Bell
  E.bellHold = (h, res, i) => { const b = res.bell, o = b?.offers[i]; if (!o || o.sold) return { ok: false, why: 'That offer has gone.' }; if (b.mine >= b.holds) return { ok: false, why: b.holds > 1 ? `You can hold ${b.holds} offers.` : 'You can hold one offer.' }; const paid = Math.min(b.tolls, o.price); b.tolls -= paid; const { sold, held, art, name, src, ...keep } = o; if (src) h.held = h.held.filter(x => x !== src); while (h.held.length >= b.holds) h.held.shift(); b.mine++; h.held.push({ ...keep, full: o.full || o.price, price: o.price - paid }); o.sold = 1; o.keep = 1; return { ok: true, why: '', paid, left: o.price - paid }; };

  // ================= the Dead Letter Office =================
  E.letterOf = id => LETTER[id] || null;
  E.handIn = (h, id) => {
    const L = LETTER[id]; if (!L) return { ok: false, why: 'No such letter.' }; if ((h.letters[id] || 0) < L.need) return { ok: false, why: `${L.need - (h.letters[id] || 0)} more to go.` }; const r = L.rw, il = Math.max(dropLvl(topT(h), 2), 12); if (['uniq', 'fam', 'cuniq', 'mod', 'kept'].includes(r.k) && h.bag.filter(x => !x.sec).length >= 72) return { ok: false, why: 'Your bag is full.' };
    addN(h.letters, id, -L.need); addN(h.ledger.l, id); let it = null, W = { kind: r.k, n: r.n || 1 };
    if (r.k === 'uniq' || r.k === 'fam' || r.k === 'cuniq') { const u = r.u ?? pick(r.us); it = makeItem(Math.max(il, UNIQ[u].il), 3, { u }); if (r.k === 'cuniq') { it.cor = 1; it.cm = pick(CORRUPT).slice(); } } if (r.k === 'mod') it = E.rareWith(Math.max(il, TIER_L[1]), r.slot, r.a, h); if (r.k === 'kept') it = E.makeKept(r.i, topT(h));
    if (r.k === 'cur') { addN(h.cur, r.id, r.n); W.cur = r.id; } if (r.k === 'lures') { addN(h.lures, r.id, r.n); W.lures = r.id; } if (r.k === 'ink' || r.k === 'tinct') { const id = r.id ?? (r.k === 'ink' ? E.anyInk(topT(h), r.g || 0) : E.anyTinct(ri(0, 5))); if (id != null) addN(r.k === 'ink' ? h.inks : h.tinct, id, r.n || 1); W[r.k] = id; } if (r.k === 'key') { for (const k of r.id === 'seals' ? ['g0', 'g1', 'g2'] : [r.id]) h.keys[k] += r.n; W.key = r.id; } if (r.k === 'gem') { const g = pick(Object.keys(SKILLS).filter(k => SKILLS[k].ty === r.ty)), at = [0, 2, 4, 7, 11, 16]; h.gems[g] = Math.max((h.gems[g] || 0) + 1, at[Math.min(5, gemRank(h.gems[g] || 0) + r.n)]); W.gem = g; }
    if (it) { it = IT.gain(h, it); if (it.r === 3) addN(h.ledger.u, it.u); if (it.r === 4) addN(h.ledger.k, it.kp); W.item = it; } return { ok: true, why: '', reward: W, line: pick(WORDS.letterIn), text: L.rt };
  };
  // a rare that surely carries one modifier at its best tier
  E.rareWith = (il, slot, a, h) => { const A0 = AFX[a], kind = KIND[slot] || slot, it = makeItem(il, 2, { kind, h }), same = it.mods.filter(m => AFX[m.a].ps === A0.ps), at = it.mods.find(m => m.a === a), m = { a, t: 1, v: rollVal(a, 1) }; if (at) Object.assign(at, m); else if (same.length >= (kind === 'jewel' ? 2 : 3) || it.mods.length >= IT.maxLines(it)) it.mods[it.mods.indexOf(same[0] || it.mods[0])] = m; else it.mods.push(m); return it; };
  E.pin = (h, id) => { h.pin = h.pin === id || !LETTER[id] ? null : id; if (h.market) for (const o of h.market.offers) if (o.pinned && !o.sold) priceLetter(h, o); return h.pin; };
  E.makeRipKey = h => { if (h.glass < E.GLASS) return { ok: false, why: `${Math.ceil(E.GLASS - h.glass)} more Rip Glass to go.` }; h.glass -= E.GLASS; h.keys.rip++; return { ok: true, why: '' }; };
  E.upgradeLure = (h, id) => { const l = LURE[id]; if (!l || l.grade > 2) return { ok: false, why: 'Gold is the best grade.' }; if ((h.lures[id] || 0) < MARKET.upgrade) return { ok: false, why: `You need ${MARKET.upgrade} of them.` }; addN(h.lures, id, -MARKET.upgrade); const to = l.kind + (l.grade + 1); addN(h.lures, to); return { ok: true, why: '', id: to }; };

  // ================= the Slack Market =================
  const priceLetter = (h, o) => { const L = LETTER[h.pin]; o.id = L ? L.id : null; o.price = L ? Math.round(L.salt * (L.rw.k === MARKET.noletter ? 150 : o.mark)) : 0; o.name = L ? nameOf(o) : 'Pin a letter to see it here'; o.art = L ? artOf(o) : ''; };
  E.restockIn = h => h.market ? Math.max(0, MARKET.restock - (h.st.maps - h.market.at)) : 0;
  E.market = h => {
    E.migrate(h); if (h.market && h.st.maps - h.market.at < MARKET.restock) return h.market.offers; const T0 = topT(h), out = [];
    for (const s of MARKET.stalls) for (let i = 0; i < s.n; i++) { const o = { k: s.k, who: s.who, d: s.d, n: 1, mark: s.mark || MARKET.mark, sold: 0 }; if (s.k === 'chart') o.c = E.dropChart(h, { id: h.fav[i] || pick(Object.keys(h.done).filter(k => ATL[k] && !ATL[k].g).concat('m0')), tier: T0, eg: null }, Math.max(1, T0 - i)); if (s.k === 'lure') o.id = anyLure(s.g); if (s.k === 'rare') o.slot = pick(['weapon', 'off', 'helm', 'chest', 'gloves', 'boots', 'belt', 'amulet', 'ring', 'jewel']); if (s.k === 'cur') { o.id = pick(Object.keys(MARKET.curn).filter(k => !out.some(x => x.id === k))); o.n = MARKET.curn[o.id]; } if (s.pinned) { o.pinned = 1; priceLetter(h, o); } else { o.price = Math.max(1, Math.round((o.k === 'rare' ? SALT.item[2] : E.saltOf(o.c || o)) * o.mark)); o.name = nameOf(o); o.art = artOf(o); } out.push(o); }
    h.market = { at: h.st.maps, offers: out, say: pick(MARKET.say) }; return out;
  };
  E.buy = (h, i, slot) => { const o = E.market(h)[i]; if (!o || o.sold) return { ok: false, why: 'That offer has gone.' }; if (o.k === 'letter' && !o.id) return { ok: false, why: 'Pin a letter first.' }; if (h.dust < o.price) return { ok: false, why: WORDS.warn.nosalt.replace('{n}', Math.ceil(o.price - h.dust)) }; const w = room(h, o); if (w) return { ok: false, why: w }; if (o.k === 'rare' && slot) { o.slot = KIND[slot] || slot; o.name = nameOf(o); } h.dust -= o.price; o.sold = 1; return take(h, o, topT(h)); };
  // what n of one ember costs in another: {give, ok, why}
  E.rate = (h, from, to, n = 1) => { const give = Math.ceil(n * SALT.cur[to] * MARKET.spread / SALT.cur[from] - 1e-9); return { give, n, ok: from !== to && (h.cur[from] || 0) >= give, why: from === to ? 'Those are the same.' : (h.cur[from] || 0) >= give ? '' : `That takes ${give} ${CUR[from].n}s.` }; };
  E.exchange = (h, from, to, n = 1) => { n = Math.max(1, Math.floor(n)); if (!SALT.cur[from] || !SALT.cur[to]) return { ok: false, why: 'Those cannot be exchanged.' }; const r = E.rate(h, from, to, n); if (!r.ok) return r; h.cur[from] -= r.give; h.cur[to] = (h.cur[to] || 0) + n; return r; };
  // refs: [{k:'item',id} | {k:'chart',id} | {k:'lure'|'letter'|'cur'|'key',id,n} | {k:'glass',n}]
  E.sell = (h, refs) => { h0 = h;
    let salt = 0, n = 0, why = ''; for (const r of [].concat(refs)) {
      if (r.k === 'item') { const i = h.bag.findIndex(x => String(x.id) === String(r.id)); if (i < 0) continue; if (h.bag[i].r === 4) { why = 'A Kept item cannot be sold.'; continue; } salt += E.saltOf(h.bag[i]); h.bag.splice(i, 1); n++; } else if (r.k === 'chart') { const i = h.charts.findIndex(x => String(x.id) === String(r.id)); if (i < 0) continue; salt += E.saltOf(h.charts[i]); h.charts.splice(i, 1); n++; }
      else { const o = r.k === 'glass' ? h : { lure: h.lures, letter: h.letters, cur: h.cur, key: h.keys, ink: h.inks, tinct: h.tinct }[r.k], id = r.k === 'glass' ? 'glass' : r.id, q = Math.min(o?.[id] || 0, Math.max(1, Math.floor(r.n || 1))); if (!(q > 0)) continue; salt += E.saltOf({ k: r.k, id: r.id, n: q }); o[id] -= q; if (['lure', 'letter', 'ink', 'tinct'].includes(r.k) && !o[id]) delete o[id]; n += q; }
    } salt = Math.round(salt); h.dust += salt; return { ok: n > 0, salt, n, why: n ? why : why || 'There is nothing to sell.' };
  };

  // ================= Courses =================
  E.saveCourse = (h, c) => { const x = { n: c.n || pick(COURSENAMES.filter(n => !h.courses.some(k => k.n === n)).concat('Setup')), cid: c.cid || c.chart?.cid, t: c.t ?? c.chart?.t, r: c.r ?? c.chart?.r ?? 0, q: c.q ?? c.chart?.q ?? 0, sp: c.sp ?? c.chart?.sp ?? 0, free: c.free ?? c.chart?.free ?? 0, lures: (c.lures || []).filter(Boolean), avoid: (c.avoid || h.avoid).slice(), plan: c.plan ?? h.plan, st: { runs: 0, won: 0, profit: 0, turns: 0, best: null } }; if (!x.cid) return { ok: false, why: 'Pick a chart first.' }; if (c.i != null && h.courses[c.i]) { x.st = h.courses[c.i].st; h.courses[c.i] = x; return { ok: true, i: c.i }; } if (h.courses.length >= 12) return { ok: false, why: 'You have 12 saved setups. Delete one first.' }; h.courses.push(x); return { ok: true, i: h.courses.length - 1 }; };
  E.dropCourse = (h, i) => { h.courses.splice(i, 1); for (const e of h.log) if (e.course === i) e.course = null; else if (e.course > i) e.course--; };
  E.courseStats = (h, i) => { const s = h.courses[i]?.st; return s && s.runs ? { runs: s.runs, won: s.won, profit: Math.round(s.profit / s.runs), turns: Math.round(s.turns / s.runs), best: s.best } : null; };
  // Builds the setup again from what you own, rolling the chart if the course is a rolled one. It does not launch
  E.runCourse = (h, i) => {
    const K = h.courses[i], missing = []; if (!K) return { ok: false, missing: [{ k: 'course', text: 'That setup has gone.' }], setup: null }; const S = o => ({ chart: o, lures: K.lures.filter(l => h.lures[l] > 0), course: i }); if (K.plan !== h.plan) E.plan(h, K.plan);
    const lack = {}; for (const l of K.lures) if (!(h.lures[l] > 0)) lack[l] = 1; for (const l in lack) missing.push({ k: 'lure', id: l, n: 1, text: LURE[l].n }); if (K.lures.length > E.slots(h)) missing.push({ k: 'slot', text: `Only ${E.slots(h)} lures can be set.` });
    if (K.free) return { ok: !missing.length, missing, setup: S(E.freeRun(h, K.cid)) }; if (K.sp || spec(K)) { const k = E.keyCharts(h).find(x => x.cid === K.cid && !!x.sp === !!K.sp); if (!k || !k.ok) missing.push({ k: 'key', text: k?.why || 'You cannot go there yet.' }); return { ok: !missing.length, missing, setup: k ? S(k) : null }; }
    const fit = h.charts.filter(c => c.cid === K.cid && c.t === K.t), clean = c => c.r >= K.r && !c.m.some(m => K.avoid.includes(m)), c = fit.find(c => clean(c) && !c.aim) || fit.find(clean) || fit.find(c => !c.cor); if (!c) { missing.unshift({ k: 'chart', id: K.cid, t: K.t, text: `${ATL[K.cid].n}, tier ${K.t}` }); return { ok: false, missing, setup: null }; }
    const spent = {}; if (!missing.length && !c.cor) { while (c.q < K.q && E.canCraftChart(h, c, 'tallow')) put(spent, E.craftChart(h, c, 'tallow').spent); if (K.r === 2 && !clean(c)) { const r = E.rollSafe(h, c, K.avoid); put(spent, r.spent); if (!r.ok) missing.push({ k: 'cur', text: r.why }); } } return { ok: !missing.length, missing, setup: S(c), spent };
  };

  // ================= the Ledger, and what is nearly there =================
  const placeN = k => ATL[k]?.n || k, src = L => L.src.mech ? [MECH[L.src.mech].n] : L.src.map(placeN);
  E.ledger = h => {
    const t = topT(h), best = {}, by = {}; for (const b of BOSSES.keys()) { const n = ATLAS.filter(n => n.boss === b && isOpen(h, n.id)).sort((a, c) => c.tier - a.tier)[0]; if (n) { const c = { id: -1, cid: n.id, t: Math.max(n.tier, n.g ? n.tier : t), r: 0, m: [], q: 0, cor: 0 }, map = E.build(h, { chart: c, lures: [], first: [] }); by[b] = [n, map, E.uniqL(h, map)]; } } for (const u of UNIQ) for (const b in by) { const p = by[b][2][u.i]; if (!best[u.i] || p > best[u.i][0]) best[u.i] = [p, by[b][0]]; }
    const it = (o) => ({ got: 0, count: 0, src: [], pct: 0, art: '', ...o }), Lg = h.ledger;
    return [
      { k: 'u', n: WORDS.ledger.u, items: UNIQ.map(u => it({ id: u.i, n: u.n, got: Lg.u[u.i] ? 1 : 0, count: Lg.u[u.i] || 0, src: (L => L.length ? L : ['Any leader, and any boss\'s chest'])([...BOSSES.filter(b => b.u.includes(u.i)).map(b => b.n), ...SALVORS.filter(s => s.us.includes(u.i)).map(s => s.n), ...LETTERS.filter(l => l.rw.u === u.i || l.rw.us?.includes(u.i)).map(l => l.need + ' letters from ' + l.n.replace(/^The /, 'the '))]), pct: best[u.i] ? pc(some(best[u.i][0])) : 0, at: best[u.i]?.[1].id, art: 'item/u' + u.i })) },
      { k: 'k', n: WORDS.ledger.k, items: KEPT.map(k => it({ id: k.i, n: k.n, got: Lg.k[k.i] ? 1 : 0, count: Lg.k[k.i] || 0, src: [k.src.mech ? UNDER.n : (k.src.spring ? SPRING[k.src.boss].n : BOSSES[k.src.boss].n), ...LETTERS.filter(l => l.rw.k === 'kept' && l.rw.i === k.i).map(l => l.need + ' letters from ' + l.n.replace(/^The /, 'the '))], pct: k.src.pct, late: { have: h.late[k.i] || 0, need: Math.ceil(T.sure / (k.src.pct / 100)) }, art: 'item/k' + k.i })) },
      { k: 'l', n: WORDS.ledger.l, items: LETTERS.map(l => { const m = Array.isArray(l.src) ? l.src.filter(k => ATL[k] && isOpen(h, k)).map(k => letterP(E.build(h, { chart: { id: -1, cid: k, t: Math.max(l.min, ATL[k].tier, ATL[k].g ? 0 : t), r: 0, m: [], q: 0, cor: 0 }, lures: [], first: [] }), l)) : [letterP(E.build(h, { chart: { id: -1, cid: 'm0', t: Math.max(t, l.min), r: 0, m: [], q: 0, cor: 0 }, lures: [], first: [] }), l)]; return it({ id: l.id, n: l.n, lost: l.lost, got: Lg.l[l.id] != null || h.letters[l.id] ? 1 : 0, count: Lg.l[l.id] || 0, have: h.letters[l.id] || 0, need: l.need, src: src(l), pct: m.length ? pc(Math.max(...m)) : 0, art: 'letter/' + l.id }); }) },
      { k: 'r', n: WORDS.ledger.r, items: SALVORS.map(s => it({ id: s.id, n: s.n, got: Lg.r[s.id] ? 1 : 0, count: Lg.r[s.id] || 0, src: [MECH.rival.n], pct: Math.round(MECH.rival.base / SALVORS.length * 100) / 100, art: 'mon/' + s.id })) },
      { k: 'b', n: WORDS.ledger.b, items: [...BOSSES.map((b, i) => it({ id: i, n: b.n, got: Lg.b[i] ? 1 : 0, count: Lg.b[i] || 0, src: i === 9 ? [HARBOURMASTER.place] : ATLAS.filter(n => n.boss === i).map(n => n.n), pct: 100, art: 'mon/' + b.art })), ...[5, 6, 7, 8].map(i => it({ id: 's' + i, n: SPRING[i].n, got: Lg.b['s' + i] ? 1 : 0, count: Lg.b['s' + i] || 0, src: ['Spring Tide'], pct: 100, art: 'mon/' + BOSSES[i].art }))] },
    ];
  };
  E.nearly = h => {
    if (!D) return []; const L = [], add = (n, have, need, art, go) => { if (need > 0) L.push({ n, have: Math.min(have, need), need, art, go, done: have >= need }); }, S = ['g0', 'g1', 'g2'], rough = Object.keys(h.rough).length;
    for (const k in h.letters) { const l = LETTER[k]; if (l) add(`Letters from ${l.n.replace(/^The /, 'the ').split(',')[0]}`, h.letters[k], l.need, 'letter/' + k, 'letters'); } if (h.glass) add('Rip Key', Math.floor(h.glass), E.GLASS, 'ui/glass', 'market'); const seals = S.filter(g => h.keys[g] > 0).length; if (seals || S.some(g => h.done[g])) add('The Gravetide: Seals', seals, 3, 'ui/seal', 'keys');
    if (!h.invd && rough) add("The Harbourmaster's Invitation: Rough marks", rough, INVITE.need, 'ui/key_inv', 'chart'); if (h.held.length) for (const o of h.held) add('Held at the Bell: ' + nameOf(o), (o.full || o.price) - o.price, o.full || o.price, artOf(o), 'bell'); const need = xpNeed(h.lvl); if (h.lvl < 100) add('Level ' + (h.lvl + 1), Math.floor(h.xp), need, '', 'hero');
    for (const k of KEPT) { const n = h.late[k.i] || 0; if (n > 9) add('Guaranteed soon: ' + k.n, n, Math.ceil(T.sure / (k.src.pct / 100)), 'item/k' + k.i, 'ledger'); } if (topT(h) < 16 && !h.done.tide) { const c = Math.max(...T.slots.filter(s => s > topT(h)), 0) && T.slots.find(s => s > topT(h)); if (c) add('Another lure slot: tier ' + c, topT(h), c, '', 'chart'); }
    return L.sort((a, b) => b.have / b.need - a.have / a.need).slice(0, 5);
  };
  return E;
})();
if (typeof module !== 'undefined') { globalThis.EG = EG; module.exports = EG; }
if (typeof module !== 'undefined') globalThis.OPEN = require('./open.js').OPEN; // open shores, after everything they are made of
