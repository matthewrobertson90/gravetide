'use strict';
// GRAVETIDE - rules engine. No DOM in here: combat mutates state and pushes events for the renderer.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));

let R = Math.random;
const setRng = f => { R = f; };
const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wpick = (a, w) => { let t = 0; for (const x of a) t += w(x); t *= R(); for (const x of a) { t -= w(x); if (t <= 0) return x; } return a[a.length - 1]; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ROWS = 5, COLS = 6;

// ================= stats =================
const newS = () => { const S = {}; for (const k in STAT) S[k] = k.startsWith('more_') ? 1 : 0; return S; };
const addM = (S, m, x = 1) => { for (const k in m) { const v = m[k] * x; if (k.startsWith('more_')) S[k] *= Math.max(.05, 1 + v / 100); else if (k in S) S[k] += v; } return S; };
function fmt(k, v) {
  const t = STAT[k]; if (!t) return k;
  const r = Math.abs(v) < 10 && v % 1 ? Math.round(v * 10) / 10 : Math.round(v), sg = r < 0 ? '-' + -r : '+' + r;
  const one = Math.abs(r) === 1;
  let s = t.replace('{v}', sg).replace('{n}', r).replace('{m}', `${Math.abs(r)}% ${r < 0 ? 'less' : 'more'}`);
  if (k === 'cost' && !v) return null;
  if (!one) s = s.replace(/projectile$/, 'projectiles').replace(/chain$/, 'chains').replace(/card drawn/, 'cards drawn').replace(/copy in/, 'copies in').replace(/turn to/, 'turns to');
  else s = s.replace(/minions$/, 'minion').replace('fewer kills', 'fewer kill').replace('skills', 'skills');
  return s;
}
const lines = m => Object.entries(m).map(([k, v]) => fmt(k, v)).filter(Boolean);

function itemMods(it) {
  const m = {}; const add = (k, v) => { m[k] = (m[k] || 0) + v; };
  const b = BASES[it.b];
  for (const k in b.imp) add(k, b.imp[k][0] + b.imp[k][1] * it.il);
  for (const a of it.mods || []) add(AFX[a.a].k, a.v);
  for (const k in it.um || {}) add(k, it.um[k]);
  if (it.cor && it.cm) add(it.cm[0], it.cm[1]);
  delete m.wlocal; return m;
}
const weaponDmg = it => { if (!it || !BASES[it.b].wd) return 0; let l = 0; for (const a of it.mods || []) if (a.a === 'wl') l += a.v; if (it.um?.wlocal) l += it.um.wlocal; return 9 * Math.pow(1.0322, it.il) * BASES[it.b].wd * (1 + l / 100); };

const socketCount = h => h.tree.filter(i => TREE[i].t === 'socket').length;
const treePoints = h => 2 + h.lvl + (h.bonusPts || 0) - (h.tree.length - 1);
const supSlots = (h, slot) => { const n = 2 + (h.lvl >= 10) + (h.lvl >= 25) + (h.lvl >= 42); return slot === 'main' ? n : Math.max(1, n - 1); };
const gemRank = n => n < 2 ? 0 : n < 4 ? 1 : n < 7 ? 2 : n < 11 ? 3 : n < 16 ? 4 : 5;
const gemLevel = (h, id) => 1 + Math.min(14, Math.floor(h.lvl / 5)) + gemRank(h.gems[id] || 0);

function collect(h, extra) {
  const S = newS();
  addM(S, { life: 62 + h.lvl * 7, critm: 50, expP: 14, evasion: 10 + h.lvl * 2, wardrate: 38, crit: 0 });
  addM(S, CLASSES[h.cls].m);
  for (const i of h.tree) addM(S, TREE[i].m);
  const js = socketCount(h);
  for (const s in h.gear) { const it = h.gear[s]; if (!it) continue; if (s[0] === 'j' && +s[1] > js) continue; addM(S, itemMods(it)); }
  if (h.asc) for (const i of h.asc.nodes) addM(S, ASC[h.cls][h.asc.id].nodes[i][1]);
  if (h.skills.aura) { const a = AURAS[h.skills.aura], l = gemLevel(h, h.skills.aura) - 1; for (const k in a.m) addM(S, { [k]: a.m[k][0] + a.m[k][1] * l }); S.mana -= a.res; }
  for (const m of extra || []) addM(S, m);
  return S;
}
function derive(h, S, map) {
  const D = { S };
  D.life = Math.max(1, Math.round(S.life * (1 + S.inc_life / 100) * S.more_life));
  D.ward = Math.max(0, Math.round(S.ward * (1 + S.inc_ward / 100) * S.more_ward));
  D.armour = S.armour * (1 + S.inc_def / 100); D.evasion = S.f_noeva ? 0 : S.evasion * (1 + S.inc_def / 100);
  if (S.f_ci) { D.ward += Math.max(0, D.life - 1); D.life = 1; }
  D.mana = Math.max(2, 4 + S.mana); D.draw = clamp(5 + S.draw, 2, 9);
  const tier = map ? map.tier : h.maxTier || 1, pen = -Math.min(60, (tier - 1) * 4) + (map ? map.m.p_res || 0 : 0);
  D.res = {}; const mx = 75 + S.res_max;
  for (const t of ['fire', 'cold', 'light', 'void']) D.res[t] = Math.min(mx, S['res_' + t] + pen + 20);
  D.cap = 2 + S.cap; D.mom = Math.max(3, 6 - S.haste);
  if (S.f_wardspell) S.inc_spell += D.ward / 6;
  if (S.f_armdmg) S.inc_attack += D.armour / 25;
  if (S.f_evacrit) S.crit += D.evasion / 20;
  D.wd = weaponDmg(h.gear.weapon) || 4 + h.lvl * .3;
  return D;
}

// ================= skill instances =================
const supFits = (sup, sk) => { const s = SUPPORTS[sup]; return !(s.no || []).some(t => sk.tags.includes(t)) && (!s.need || s.need.some(t => sk.tags.includes(t))) && (!s.ty || s.ty === sk.ty) && (!s.shapes || s.shapes.includes(sk.shape)) && (!s.shrink || (sk.rad || 0) > (sk.shape === 'front' ? 1 : 0)); };
function buildSkill(h, D, id, sups, slot, bonusLvl = 0) {
  const sk = SKILLS[id], S = Object.assign({}, D.S), minion = sk.tags.includes('minion');
  sups = (sups || []).filter(x => x && supFits(x, sk));
  for (const s of sups) { const l = gemLevel(h, s) - 1; const m = {}; for (const k in SUPPORTS[s].m) { const v = SUPPORTS[s].m[k]; m[k] = Math.abs(v) > 5 && v > 0 ? v * (1 + l * .025) : v; } addM(S, m); }
  if (sk.ail) for (const k in sk.ail) S[k] += sk.ail[k];
  const lvl = gemLevel(h, id) + S.lvl_all + S['lvl_' + sk.ty] + (minion ? S.lvl_minion : 0) + bonusLvl;
  const I = { id, slot, sk, S, lvl, tags: sk.tags, sups, minion, attack: sk.tags.includes('attack'), kind: 'skill' };
  let base = I.attack ? D.wd * sk.mult * Math.pow(1.05, lvl - 1) : sk.base * Math.pow(1.139, lvl - 1);
  const flatLvl = 1; const parts = { phys: 0, fire: 0, cold: 0, light: 0, void: 0 };
  parts[sk.ty] += base;
  if (minion && S.f_minweapon) parts[sk.ty] += D.wd * .5;
  const eff = (sk.dot ? .4 : I.attack ? sk.mult : 1) * flatLvl * (minion ? .8 : 1);
  for (const t of TYPES) parts[t] += S['add_' + t] * eff;
  const tot = TYPES.reduce((a, t) => a + parts[t], 0);
  for (const t of ['fire', 'cold', 'light', 'void']) parts[t] += tot * S['gain_' + t] / 100;
  if (S.f_allvoid) { parts.void = TYPES.reduce((a, t) => a + parts[t], 0); for (const t of TYPES) if (t !== 'void') parts[t] = 0; }
  let inc = S.inc_dmg, more = S.more_dmg; if (S.f_alone && slot === 'main') more *= 1.4; if (sk.shape === 'all') more *= Math.max(.5, 1 + .12 * S.rad);
  for (const t of sk.tags) if (('inc_' + t) in S && t !== 'dot' && !(minion && t === 'spell')) { inc += S['inc_' + t]; more *= S['more_' + t]; }
  I.raw = {};                       // before hit/dot split
  I.total = 0;
  for (const t of TYPES) { I.raw[t] = parts[t] * (1 + (inc + S['inc_' + t]) / 100) * more * S['more_' + t]; I.total += I.raw[t]; }
  I.dotMul = (1 + S.inc_dot / 100) * S.more_dot; I.ail = 1 + S.inc_ail / 100; I.dur = 3 + S.ailT;
  I.critC = S.f_nocrit ? 0 : clamp((5 + (sk.critb || 0) + S.critb) * (1 + S.crit / 100), 0, 100); if (S.f_lucky) I.critC = 100 - Math.pow(100 - I.critC, 2) / 100; I.critM = 1.5 + (S.critm - 50) / 100;
  I.cost = Math.max(0, sk.cost + S.cost); I.copies = (slot === 'main' ? 5 : slot === 'second' ? 3 : 1) + (slot === 'grant' ? 0 : S.copies); if (S.f_alone && slot === 'second') I.copies = 0;
  I.rad = Math.max(sk.shape === 'front' ? 1 : 0, (sk.rad || 0) + (sk.tags.includes('area') && sk.shape !== 'all' ? S.rad : 0));
  I.proj = (sk.proj || 0) + (sk.tags.includes('proj') ? S.proj : 0); I.chain = (sk.chain || 0) + (sk.tags.includes('chain') || sk.tags.includes('proj') ? S.chain : 0);
  I.echo = Math.min(3, S.echo); I.ramp = (sk.ramp || 0) + S.ramp; I.leech = (sk.leech || 0) + S.leech;
  return I;
}
function buildAll(h, extra, map) {
  const S = collect(h, extra), D = derive(h, S, map), K = {};
  for (const slot of ['main', 'second']) { const s = h.skills[slot]; if (s?.id) { K[slot] = buildSkill(h, D, s.id, s.s.slice(0, supSlots(h, slot)), slot); D.cap += K[slot].S.cap - S.cap; } }
  for (const g in h.gear) { const it = h.gear[g]; if (it && it.u != null && UNIQ[it.u].grant) K.grant = buildSkill(h, D, UNIQ[it.u].grant, [], 'grant', 2); }
  const r = h.skills.rite; if (r) { const q = RITES[r], l = gemLevel(h, r) - 1; K.rite = { id: r, kind: 'rite', slot: 'rite', sk: q, a: q.a + q.up * l, cost: S.f_riteFree ? 0 : q.cost, copies: 2 }; }
  D.K = K; return D;
}

// rough numbers for the character sheet and item comparison
function estHit(I) { const crit = 1 + I.critC / 100 * (I.critM - 1); const co = I.S.f_critonly ? (I.critC / 100 + (1 - I.critC / 100) * .6) : 1; return I.sk.dot ? I.total * I.dotMul * I.dur : I.total * crit * co * (I.S.f_frzcrit && !I.S.f_nocrit && I.critC < 100 ? 1 + Math.min(.6, I.S.freezeC / 100) * (I.critM - 1) * (1 - I.critC / 100) * .7 : 1); }
const HEAT = n => { let d = 1, t = 0; for (let i = 0; i < n; i++) { t += d; if (i < 3) d *= 1.25; } return t / n; }; // average heat of a burn over its life
function estAil(I) {
  const c = k => Math.min(1, I.S[k] / 100); let d = 0;
  d += (I.raw.fire + (I.S.f_coldburn ? I.raw.cold : 0)) * .2 * HEAT(I.dur) * c('burnC') * I.dur * (I.S.f_burnstack ? 1.6 : .8); d += (I.raw.phys + I.raw.void) * .12 * c('poisonC') * I.dur; d += I.raw.phys * .22 * c('bleedC') * I.dur * .8;
  return d * I.dotMul * I.ail * (I.S.f_alldot ? 1 + 1 / I.dur : 1);
}
const RADN = [1, 3.2, 5, 9, 13, 18];
function estTargets(I) {
  const s = I.sk.shape;
  return s === 'blast' ? RADN[Math.min(5, I.rad)] * .72 : s === 'front' ? 3.6 * Math.min(4, I.rad) * .9 : s === 'random' ? (I.proj + I.chain * Math.ceil(I.proj / 3) * .6) * .8 * (1 + I.rad * .5) : s === 'proj' ? Math.min(I.proj * .85, 9) + Math.min(6, I.chain * Math.ceil(I.proj / 2) * .5) :
    s === 'chain' ? 1 + I.chain * .75 : s === 'all' ? 10 : s === 'row' ? 3.6 * (1 + I.rad * 1.4) : s === 'column' ? 2.6 * (1 + I.rad * 1.2 + Math.min(4, I.proj) * .5) + I.chain * .6 : s === 'sweep' ? 2.4 + I.rad * 2 : s === 'single' ? 1 + I.chain * .6 + (I.proj || 0) * .5 : 1;
}
// rough worth of rules the numbers above cannot see
const FLAGW = { f_lightburn: 1.03, f_longcount: 1.05, f_thunderarc: 1.05, f_credit: 1.05, f_stashpois: 1.05, f_firstname: 1.06, f_inherit: 1.04, f_third: 1.2, f_last: 1.12, f_crowd: 1.18, f_bank: 1.06, f_crittick: 1.06, f_expburn: 1.04, f_riposte: 1.05, f_dodgemom: 1.05 };
function power(h, extra) {
  const D = buildAll(h, extra), S = D.S; let single = 0, clear = 0;
  const one = (I, w) => {
    if (!I) return; let d = (estHit(I) + estAil(I)) * (1 + I.echo) * (1 + I.ramp * .015) * (1 + (I.S.pen || 0) * .008) * (1 + (I.S.hexhit || 0) * .008) * (1 + Math.min(50, I.S.shockC) * .003);
    if (I.sk.aftershock) d *= 1.5; if (I.S.f_overkill) d *= 1.06;
    let t = estTargets(I), sh = 1;
    if (I.minion) { d *= 1; t = I.sk.mhits; const n = D.cap; single += w * d * n * 1.35; clear += w * d * n * 1.35 * Math.sqrt(t) * 1.4 * (1 + S.expC / 100 * .8); return; }
    if (I.sk.shape === 'proj' || I.sk.shape === 'random') sh = 1 + (I.proj - 1) * .4; if (I.S.f_selfchain) sh += Math.min(8, I.chain * (I.sk.shape === 'proj' ? 2 : 1)) * .4;
    const plays = Math.min(D.mana / Math.max(.5, I.cost), I.copies * .55) * w; single += d * sh * plays; clear += d * Math.pow(t, .75) * plays * (1 + Math.min(60, I.S.expC) / 100 * .8) * (I.S.cull ? 1.08 : 1);
  };
  one(D.K.main, 1); one(D.K.second, .35); one(D.K.grant, .15);
  let fl = 1; if (S.f_lowlife) fl *= 1.15; if (S.f_fulllife) fl *= 1.15; if (S.f_firsttwice) fl *= 1.2; if (S.f_momx) fl *= 1.12; if (S.f_bossdmg) fl *= 1.12; const M0 = D.K.main; if (S.f_burnspread && M0?.S.burnC > 20 && M0.raw.fire) fl *= 1.1; if (S.f_poisonspread && (M0?.sk.dot || M0?.S.poisonC > 20)) fl *= 1.1; if (S.f_blood) fl *= 1.06; if (S.f_minstrike && D.K.main?.minion) fl *= 1.2;
  for (const k in FLAGW) if (S[k]) fl *= FLAGW[k]; fl *= (1 + S.lightN * .006) * (1 + S.lightP * .0003) * (1 + S.debtMax * .002) * (1 + S.stashN * .1); if (S.f_sac && !D.K.main?.minion) fl *= 1.12; if (S.f_crittick && S.f_nocrit) fl /= FLAGW.f_crittick;
  fl *= (1 + S.haste * .06) * (1 + (D.draw - 5) * .06);
  const tier = h.maxTier || 1, md = monDmg(tier), red = armourRed(D.armour, md), res = (D.res.fire + D.res.cold + D.res.light + D.res.void) / 400;
  const ev = evaC(D.evasion, tier), phys = 1 - red, el = (1 - res) * (S.f_armourall ? 1 - red : 1), taken = (phys * .55 + el * .45) * (1 - ev) * (1 - Math.min(.6, S.block / 100)) * S.more_taken * (S.f_chill ? .82 : 1) * (D.K.main?.minion ? 1 - Math.min(.3, D.cap * .03) : 1);
  const tough = (D.life * (1 + S.regen * .02 + Math.min(20, (D.K.main?.leech || 0)) * .015 + (S.f_momheal ? .12 : 0) + (S.f_dotlife ? .1 : 0) + (S.f_overleech ? .12 : 0) + (S.f_nohit ? .1 : 0) + S.slateP * .005) + D.ward * (1 + S.wardrate / 60 + (S.f_momheal ? .12 : 0) + (S.f_wardlife ? .12 : 0) + (S.f_minward && D.K.main?.minion ? .3 : 0)) + S.lok * 3) / Math.max(.05, taken);
  return { single: single * fl, clear: clear * fl, dmg: Math.sqrt(single * clear) * fl, tough, D };
}
const armourRed = (a, d) => Math.min(.85, a / (a + 13 * Math.max(1, d)));
const evaC = (e, tier) => Math.min(.72, e / (e + 95 * Math.pow(1.2, tier)));
const steps = (t, a) => { let v = 1, i = 1; for (const [to, g] of a) while (i < Math.min(t, to)) { v *= Math.pow(g, Math.min(1, t - i)); i++; } return v; };
const monLife = t => 25 * steps(t, [[10, 1.62], [16, 1.505], [999, 1.23]]);
const monDmg = t => 10 * steps(t, [[6, 1.61], [11, 1.22], [16, 1.14], [999, 1.11]]);
const monLvl = t => 2 + t * 4.3;
const xpNeed = l => Math.round(62 * Math.pow(1.118, l));

// ================= items =================
let UID = Date.now() % 1e9;
const rollTier = il => { const ok = []; for (let t = 1; t <= 6; t++) if (il >= TIER_L[t]) ok.push(t); return wpick(ok, t => [0, 5, 10, 18, 26, 30, 32][t]); };
const rollVal = (a, t) => { const [lo, hi] = TIER_F[t]; const v = AFX[a].v * (lo + R() * (hi - lo)); return AFX[a].v <= 5 ? Math.max(1, Math.round(v)) : Math.max(1, Math.round(v)); };
const kindOf = it => BASES[it.b].kind;
function rollMod(it) {
  const k = kindOf(it), has = it.mods.map(m => m.a), cap = it.r === 2 ? (k === 'jewel' ? 2 : 3) : 1, np = it.mods.filter(m => AFX[m.a].ps === 'p').length, ns = it.mods.length - np;
  const ok = AFFIX.filter(a => a.kinds.includes(k) && !has.includes(a.id) && (a.ps === 'p' ? np < cap : ns < cap) && !(a.v <= 5 && a.id[0] === 'g' && a.id.length === 2 && it.il < 20));
  if (!ok.length) return false; const a = wpick(ok, x => x.w), t = rollTier(it.il); it.mods.push({ a: a.id, t, v: rollVal(a.id, t) }); return true;
}
function rollRare(it) { it.mods = []; it.r = 2; const n = kindOf(it) === 'jewel' ? ri(3, 4) : wpick([4, 5, 6], x => [0, 0, 0, 0, 55, 32, 13][x]); for (let i = 0; i < n; i++) rollMod(it); it.n = pick(RN1) + ' ' + pick(RN2[kindOf(it)] || RN2.x); }
const RN1 = ['Barnacle', 'Brine', 'Tallow', 'Gannet', 'Limpet', 'Widow', 'Fathom', 'Kelp', 'Orphan', 'Bilge', 'Lantern', 'Pilchard', 'Sexton', 'Drift', 'Shoal', 'Tar', 'Wick', 'Gull', 'Ballast', 'Marrow', 'Hemp', 'Flotsam', 'Magpie', 'Sunday'];
const RN2 = { weapon: ['Kiss', 'Verdict', 'Farewell', 'Hook', 'Splinter', 'Apology'], off: ['Door', 'Shutter', 'Promise', 'Bulkhead'], helm: ['Thought', 'Lid', 'Brow', 'Vigil'], chest: ['Hull', 'Coat', 'Rib', 'Sail'], gloves: ['Handshake', 'Grip', 'Claim', 'Fingers'], boots: ['Errand', 'Wade', 'Tread', 'Leaving'], belt: ['Hitch', 'Rope', 'Tether', 'Coil'], amulet: ['Keepsake', 'Locket', 'Token', 'Throat'], ring: ['Band', 'Loop', 'Promise', 'Knot'], jewel: ['Eye', 'Bead', 'Shard', 'Glint'], x: ['Salvage'] };
// who had a unique before you: always the same line for the same item
const lastLine = it => LASTS[it.id % LASTS.length].replace(/\{n\}/g, NAMES[Math.floor(it.id / 7) % NAMES.length]).replace(/([^.] )The (?=[A-Z])/g, '$1the ').replace(/^\w/, m => m.toUpperCase());
function makeItem(il, r, o = {}) {
  il = Math.max(1, Math.round(il));
  if (r === 3) {
    const ok = UNIQ.filter(u => u.il <= il && (!o.kind || BASES[u.b].kind === o.kind)); const u = o.u != null ? UNIQ[o.u] : ok.length ? wpick(ok, x => x.il > 40 ? 6 : 10) : null;
    if (u) { const it = { id: ++UID, b: u.b, il, r: 3, u: u.i, n: u.n, um: {} }; for (const k in u.m) it.um[k] = Array.isArray(u.m[k]) ? Math.round(u.m[k][0] + R() * (u.m[k][1] - u.m[k][0])) : u.m[k]; return it; } r = 2;
  }
  let b = o.b != null ? BASES[o.b] : null;
  if (!b) { const kind = o.kind || wpick(['weapon', 'off', 'helm', 'chest', 'gloves', 'boots', 'belt', 'amulet', 'ring', 'jewel'], k => ({ weapon: 13, off: 9, amulet: 8, ring: 13, jewel: 9 }[k] || 10)); b = pick(BASES.filter(x => x.kind === kind)); }
  const it = { id: ++UID, b: b.i, il, r, mods: [], n: b.n };
  if (r === 1) { rollMod(it); if (R() < .6) rollMod(it); const p = it.mods.find(m => AFX[m.a].ps === 'p'), s = it.mods.find(m => AFX[m.a].ps === 's'); it.n = `${p ? AFX[p.a].n + ' ' : ''}${b.n}${s ? ' ' + AFX[s.a].n : ''}`; }
  if (r === 2) rollRare(it); return it;
}
const canCraft = (it, c) => {
  if (it.cor) return false; const n = (it.mods || []).length, cap = kindOf(it) === 'jewel' ? 4 : 6;
  return { kindle: it.r < 2, flux: it.r === 2, graft: it.r === 2 && n < cap, sever: it.r > 0 && it.r < 3 && n > 0, radiant: it.r > 0, zenith: it.r > 0 && it.r < 3 && it.mods.some(m => m.t > 1), hollow: true, chart: false }[c];
};
function craft(it, c) {
  if (!canCraft(it, c)) return null;
  if (c === 'kindle' || c === 'flux') rollRare(it); if (c === 'graft') rollMod(it); if (c === 'sever') it.mods.splice(ri(0, it.mods.length - 1), 1);
  if (c === 'radiant') { if (it.r === 3) { const u = UNIQ[it.u]; for (const k in u.m) if (Array.isArray(u.m[k])) it.um[k] = Math.round(u.m[k][0] + R() * (u.m[k][1] - u.m[k][0])); } else for (const m of it.mods) m.v = rollVal(m.a, m.t); }
  if (c === 'zenith') { const m = it.mods.reduce((a, b) => b.t > a.t ? b : a); m.t--; m.v = rollVal(m.a, m.t); }
  if (c === 'hollow') {
    it.cor = 1; const x = R();
    if (x < .45) { it.cm = pick(CORRUPT).slice(); return 'gained'; }
    if (x < .65) { if (it.r === 3) { for (const k in it.um) if (Array.isArray(UNIQ[it.u].m[k])) it.um[k] = Math.round(it.um[k] * (1.1 + R() * .25)); } else { const n = it.n; rollRare(it); } return 'changed'; }
    return 'nothing';
  }
  return 'ok';
}

// ================= hero =================
function newHero(cls) {
  const C = CLASSES[cls], h = {
    v: 1, cls, lvl: 1, xp: 0, tree: [C.sec * 20], asc: null, ascPts: 0, gear: {}, bag: [], gems: {}, skills: { main: { id: C.main, s: [C.sup[0], C.sup[1], null, null, null] }, second: { id: C.second, s: [C.sup[2], null, null, null] }, rite: C.rite, aura: null },
    cur: { kindle: 3, flux: 2, graft: 0, sever: 0, radiant: 0, zenith: 0, hollow: 0, chart: 1 }, dust: 0, done: {}, nodes: {}, atlas: [], keys: {}, maxTier: 1, depth: 0, bonusPts: 0, filt: 1, st: { kills: 0, maps: 0, best: 0, deaths: 0 }, at: 0
  };
  for (const g of [C.main, C.second, C.rite, C.aura, ...C.sup]) h.gems[g] = 1;
  const w = { pyre: 'Driftwood Wand', storm: 'Driftwood Wand', reaver: 'Grave Axe', stalker: 'Rot Knife', binder: 'Bone Sceptre' }[cls];
  h.gear.weapon = makeItem(2, 1, { b: BASES.findIndex(b => b.n === w) }); h.gear.chest = makeItem(2, 0, { b: BASES.findIndex(b => b.n === ({ reaver: 'Plate', stalker: 'Leathers' }[cls] || 'Robe')) });
  return h;
}
function gainXp(h, x) { h.xp += x; let up = 0; while (h.lvl < 100 && h.xp >= xpNeed(h.lvl)) { h.xp -= xpNeed(h.lvl); h.lvl++; up++; } if (h.lvl >= 100) h.xp = 0; return up; }
const canAlloc = (h, i) => !h.tree.includes(i) && treePoints(h) > 0 && TREE[i].adj.some(a => h.tree.includes(a));
function canUnalloc(h, i) { if (i === h.tree[0] || !h.tree.includes(i)) return false; const set = new Set(h.tree); set.delete(i); const seen = new Set([h.tree[0]]), q = [h.tree[0]]; while (q.length) for (const a of TREE[q.pop()].adj) if (set.has(a) && !seen.has(a)) { seen.add(a); q.push(a); } return seen.size === set.size; }

// ================= atlas =================
// 48 maps on three arms, tiers 1-16; three gate guardians; then the Gravetide; then the Abyss.
const ATLAS = (() => {
  const N = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let t = 1; t <= 16; t++) for (let a = 0; a < 3; a++) { const ang = (-90 + a * 120 + (t - 1) * 13.5 + (rnd() - .5) * 13) * Math.PI / 180, r = 62 + t * 33 + (rnd() - .5) * 12; const i = N.length; N.push({ id: 'm' + i, i, tier: t, arm: a, n: MAPNAMES[i], bio: (a * 2 + Math.floor((t - 1) / 2) + a) % 6, boss: (i * 2 + a) % 5, x: Math.cos(ang) * r, y: Math.sin(ang) * r, adj: [] }); }
  const L = (a, b) => { a.adj.push(b.id); b.adj.push(a.id); };
  for (const n of N) { const nx = N.find(m => m.tier === n.tier + 1 && m.arm === n.arm); if (nx) L(n, nx); }
  for (let a = 0; a < 3; a++) { const p = N.find(m => m.tier === 16 && m.arm === a), k = 1.13; const g = { id: 'g' + a, i: 48 + a, tier: 17, arm: a, n: ['First Gate', 'Second Gate', 'Third Gate'][a], bio: [4, 5, 1][a], boss: 5 + a, x: p.x * k, y: p.y * k, adj: [], g: 1 }; N.push(g); L(p, g); }
  N.push({ id: 'tide', i: 51, tier: 19, n: 'The Gravetide', bio: 3, boss: 8, x: 0, y: 0, adj: [], g: 2 });
  return N;
})();
const ATL = Object.fromEntries(ATLAS.map(n => [n.id, n]));
const isOpen = (h, id) => { const n = ATL[id]; if (id === 'tide') return ['g0', 'g1', 'g2'].every(g => h.done[g]); return n.tier === 1 || !!h.done[id] || n.adj.some(a => h.done[a] && ATL[a].tier <= n.tier); };
const atlasPts = h => Object.keys(h.done).length - h.atlas.reduce((a, k) => { const [c, i] = k.split('.'); return a + ATLASP[c].nodes[i][3]; }, 0);
const atlasSum = h => { const o = {}; for (const k of h.atlas) { const [c, i] = k.split('.'), m = ATLASP[c].nodes[i][2]; for (const q in m) o[q] = (o[q] || 0) + m[q]; } return o; };
function rollMapMods(n) { const ids = shuffle(MAPMOD.map((_, i) => i)); return ids.slice(0, n); }
function mapInfo(h, id, danger, modIds) {
  const n = id === 'abyss' ? { id, tier: 17 + h.depth, n: 'Fathom ' + (h.depth + 1), bio: h.depth % 6, boss: h.depth % 8 } : ATL[id], m = {}; let q = 0;
  for (const i of modIds) { const M = MAPMOD[i]; for (const k in M[1]) m[k] = (m[k] || 0) + M[1][k]; q += M[2]; }
  return { id, ep: id === 'abyss' ? FATHOMS[h.depth % FATHOMS.length] : EPI[n.i], tier: n.tier, n: n.n, bio: n.bio, boss: n.boss, g: n.g || 0, m, danger, modIds, iiq: q, iir: q * 1.2 + danger * 15 };
}

// ================= combat =================
class Combat {
  constructor(h, map) {
    this.h = h; this.map = map; this.ap = atlasSum(h); this.temp = []; this.boons = []; this.ev = []; this.ents = new Map(); this.eid = 0;
    this.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0)); this.turn = 0; this.portals = 3; this.loot = []; this.cur = {}; this.newGems = []; this.kills = 0; this.xp = 0; this.over = null; this.buffs = { war: 0, dmg: 0, eva: 0, mom: 0 };
    this.mom = 0; this.momT = 0; this.played = 0; this.dotsMe = []; this.minions = []; this.barrier = 0; this.flasks = [{ id: 'life', c: 30, max: 30 }, { id: 'tonic', c: 40, max: 40 }]; this.killedThisTurn = 0;
    // class signatures: the lit cell, cards counted towards thunder, life owed, hidden cards, names not yet given
    this.light = null; this.lit = 0; this.count = 0; this.debt = 0; this.stash = []; this.roll = shuffle(NAMES.slice()); this.look = null;
    this.rebuild(); this.life = this.D.life; this.ward = this.D.ward;
    this.planWaves(); this.deck = []; this.disc = []; this.hand = []; this.spent = []; this.makeDeck();
    this.nextWave(); this.startTurn();
  }
  rebuild() {
    const m = this.map.m, ex = [...this.temp]; if (m.p_draw) ex.push({ draw: m.p_draw }); if (this.ap.haste) ex.push({ haste: this.ap.haste }); if (this.ap.iiq || this.ap.iir) ex.push({ iiq: this.ap.iiq || 0, iir: this.ap.iir || 0 });
    const old = this.D; this.D = buildAll(this.h, ex, this.map); this.K = this.D.K; this.S = this.D.S;
    if (old) { this.life = Math.min(this.D.life, this.life + Math.max(0, this.D.life - old.life)); }
  }
  // never offer a kindness the deck cannot use
  boonFits(m) { const L = Object.values(this.K).filter(I => I.kind === 'skill'), any = f => L.some(f); return m.cap ? any(I => I.minion) : m.proj ? any(I => ['proj', 'chain', 'random'].includes(I.sk.shape)) : m.more_dot ? any(I => I.sk.dot || I.S && (I.S.burnC > 20 || I.S.poisonC > 20 || I.S.bleedC > 20)) : true; }
  makeDeck() { const d = []; for (const s in this.K) for (let i = 0; i < this.K[s].copies; i++) d.push({ s, u: ++this.eid }); this.deck = shuffle(d); }
  addCopies() { }
  // ----- waves -----
  planWaves() {
    const t = this.map.tier, m = this.map.m, ap = this.ap, W = []; const n = 3 + (t > 4) + (t > 11), size = () => Math.round((8 + Math.min(6, t * .45) + ri(-1, 2)) * (1 + ((m.pack || 0) + (ap.pack || 0)) / 100));
    for (let i = 0; i < n; i++) W.push({ k: 'pack', n: size() });
    const roll = c => R() * 100 < c, ins = w => W.splice(ri(1, W.length), 0, w);
    if (t >= 2) {
      if (roll(18 + (ap.rift || 0))) ins({ k: 'rift', n: Math.round(size() * 1.3 * (1 + (ap.riftsize || 0) / 100)) }); if (ap.rift2 && roll(ap.rift2)) ins({ k: 'rift', n: Math.round(size() * 1.3 * (1 + (ap.riftsize || 0) / 100)) });
      if (roll(16 + (ap.vault || 0))) ins({ k: 'vault', n: Math.round(size() * .8) }); if (roll(10 + (ap.rival || 0))) ins({ k: 'rival', n: 4 });
      const sh = roll(18 + (ap.shrine || 0)); if (sh) W[ri(0, W.length - 1)].shrine = ri(0, SHRINES.length - 1); if (sh && ap.shrine2 && roll(ap.shrine2)) pick(W.filter(w => w.shrine == null)).shrine = ri(0, SHRINES.length - 1);
    }
    W[Math.floor(W.length / 2)].boon = 1; W.push({ k: 'boss', n: 5 });
    this.waves = W; this.wi = -1; this.queue = []; this.totalMon = W.reduce((a, w) => a + w.n + (w.k === 'boss' || w.k === 'rival' ? 1 : 0), 0); this.waveTurn = 0;
  }
  nextWave() {
    if (this.wi >= this.waves.length - 1) return false; const w = this.waves[++this.wi]; this.waveTurn = 0; this.cleared = (this.cleared || 0) + 1; const B = BIOMES[this.map.bio];
    this.emit({ t: 'wave', k: w.k, i: this.wi, n: this.waves.length });
    if (w.shrine != null) { const s = SHRINES[w.shrine], f = 1 + (this.ap.shrinep || 0) / 100, m = {}; for (const k in s[1]) { if (Math.abs(s[1][k]) > 1) m[k] = s[1][k] * f; else { m[k] = s[1][k]; if (f > 1) m.more_dmg = 12; } } this.temp.push(m); this.emit({ t: 'shrine', n: s[0] }); this.rebuild(); }
    if (w.boon && this.wi > 0) { this.offer = shuffle(BOONS.filter(b => this.boonFits(b[2]))).slice(0, 3); this.emit({ t: 'boon' }); }
    if (w.k === 'boss') this.spawnBoss(); if (w.k === 'rival') { this.add('brute', 2, { rival: 1 }); this.say('Rival salvor', pick(RIVALS), 'rival'); }
    for (let i = 0; i < w.n; i++) { const ty = R() < .8 ? wpick(B.mon, k => MON[k].w) : wpick(Object.keys(MON), k => MON[k].w); const f = 1 + ((this.map.m.rares || 0) + (this.ap.rares || 0)) / 100 + this.map.danger * .2; const x = R(); this.queue.push([ty, x < .025 * f ? 2 : x < .13 * f ? 1 : 0, { rift: w.k === 'rift', vault: w.k === 'vault' && i === 0 }]); }
    this.fill(); return true;
  }
  fill() { let any = 0; while (this.queue.length) { const [ty, r, o] = this.queue[0]; if (!this.add(ty, r, o)) break; this.queue.shift(); any++; } return any; }
  add(ty, r, o = {}, near) {
    let free = []; const maxR = o.rift ? 3 : 2; for (let y = 0; y <= maxR; y++) for (let c = 0; c < COLS; c++) if (!this.grid[y][c]) free.push([y, c]);
    if (near) { free = []; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!this.grid[y][c]) free.push([y, c]); free.sort((a, b) => Math.hypot(a[0] - near[0], a[1] - near[1]) - Math.hypot(b[0] - near[0], b[1] - near[1])); }
    if (!free.length) return null; const [y, c] = near ? free[0] : pick(free), M = MON[ty], t = this.map.tier, m = this.map.m, mods = []; const nm = r === 1 ? 1 : r === 2 ? 2 + (this.map.danger > 1) + (t > 10) : 0; const pool = shuffle(Object.keys(MMOD)); for (let i = 0; i < nm; i++) mods.push(pool[i]);
    const hp = monLife(t) * M.hp * [1, 2.4, 6][r] * (1 + (m.mhp || 0) / 100) * (o.rival ? 1.9 : 1) * (1 + this.map.danger * .12) * (.9 + R() * .2);
    const ent = { id: ++this.eid, ty, r, mods, y, c, w: 1, h: 1, hp, max: hp, dmg: monDmg(t) * M.dmg * [1, 1.3, 1.7][r] * (1 + (m.mdmg || 0) / 100) * (1 + this.map.danger * .06), sp: (M.sp || 1) + (mods.includes('swift') ? 1 : 0) + (m.msp || 0), rng: M.rng || 0, el: M.ty === 'elem' ? BIOMES[this.map.bio].ty : 'phys', res: this.baseRes(mods, M), burn: null, pois: [], bleed: null, shock: 0, shockT: 0, frz: 0, chill: 0, hex: 0, hexT: 0, veil: mods.includes('veil') ? 1 : 0, ...o };
    if (ent.el === 'phys' && this.map.bio !== 4 && R() < .3) ent.el = BIOMES[this.map.bio].ty;
    this.ents.set(ent.id, ent); this.put(ent, 1); this.emit({ t: 'spawn', e: this.view(ent) }); return ent;
  }
  baseRes(mods, M) { const m = this.map.m, r = {}; for (const t of TYPES) r[t] = (m['r_' + t] || 0) + (this.map.tier > 8 ? 8 : 0); const bt = BIOMES[this.map.bio].ty; r[bt] += 15; if (M.arm) r.phys += M.arm; if (mods.includes('stone')) r.phys += 40; if (mods.includes('warded')) for (const t of TYPES) if (t !== 'phys') r[t] += 30; return r; }
  spawnBoss() {
    const B = BOSSES[this.map.boss], t = this.map.tier, m = this.map.m; for (const e of [...this.ents.values()]) if (e.y < 2 && e.c > 1 && e.c < 4) { this.put(e, 0); this.ents.delete(e.id); this.emit({ t: 'gone', id: e.id }); }
    const hp = monLife(t) * (13 + t * .9) * (B.g === 2 ? 2.1 : B.g ? 1.6 : 1) * (1 + ((m.mhp || 0) + (m.boss || 0) + (this.ap.boss || 0)) / 100) * (1 + this.map.danger * .12);
    const e = { id: ++this.eid, ty: B.art, boss: B, r: 3, mods: [], y: 0, c: 2, w: 2, h: 2, hp, max: hp, dmg: monDmg(t) * 1.7 * (1 + ((m.mdmg || 0) + (m.boss || 0)) / 100), sp: 0, rng: 1, el: B.ty, res: this.baseRes([], {}), burn: null, pois: [], bleed: null, shock: 0, shockT: 0, frz: 0, chill: 0, hex: 0, hexT: 0, veil: 0, mv: 0, stag: 0, guard: 0 };
    e.res[B.ty] += 20; this.ents.set(e.id, e); this.put(e, 1); this.boss = e; this.setIntent(e, 0); this.emit({ t: 'spawn', e: this.view(e), boss: 1 }); this.say(B.n, B.say[0], 'in');
  }
  setIntent(e, i) { const k = (e.half ? e.boss.mv2 : e.boss.mv)[i % (e.half ? e.boss.mv2 : e.boss.mv).length]; e.mv = i; e.int = k; this.aimIntent(e); }
  // the number over a boss is each blow before your armour, resistances and barrier
  aimIntent(e) { const M = MOVES[e.int]; if (M) e.idmg = Math.round(e.dmg * (M.x || 0) * (e.chill ? .7 : 1) * (1 + this.tideUp * .12)); }
  put(e, on) { for (let y = 0; y < e.h; y++) for (let c = 0; c < e.w; c++) this.grid[e.y + y][e.c + c] = on ? e.id : 0; }
  view(e) { return { id: e.id, ty: e.ty, r: e.r, y: e.y, c: e.c, w: e.w, h: e.h, hp: e.hp, max: e.max, mods: e.mods, rift: e.rift, rival: e.rival, vault: e.vault, boss: !!e.boss }; }
  emit(x) { this.ev.push(x); }
  beat(ms) { this.emit({ t: 'beat', ms }); }
  at(y, c) { return y >= 0 && y < ROWS && c >= 0 && c < COLS && this.grid[y][c] ? this.ents.get(this.grid[y][c]) : null; }
  pos(e) { return [e.y + (e.h - 1) / 2, e.c + (e.w - 1) / 2]; }
  dist(e, y, c) { const dy = Math.max(e.y - y, 0, y - (e.y + e.h - 1)), dc = Math.max(e.c - c, 0, c - (e.c + e.w - 1)); return Math.hypot(dy, dc); }

  // ----- targeting: list of [entity, multiplier] -----
  cells(I, y, c) {
    const s = I.sk.shape, o = []; for (let a = 0; a < ROWS; a++) for (let b = 0; b < COLS; b++) {
      const d = Math.hypot(a - y, b - c); let ok = false;
      if (s === 'blast') ok = d <= [0, 1.05, 1.5, 2.3, 3.2, 4.3, 9][Math.min(6, I.rad)]; else if (s === 'column') ok = this.colMul(I, b - c) > 0; else if (s === 'row') ok = Math.abs(a - y) <= I.rad; else if (s === 'sweep') ok = Math.abs(b - c) <= 1 + (I.rad > 1) && (a === y || (I.rad > 0 && a === y - 1)); else if (s === 'all') ok = true; else if (s === 'front') { const f = this.frontRows(I.rad); ok = f.includes(a); } else ok = a === y && b === c;
      if (ok) o.push([a, b]);
    } return o;
  }
  // extra projectiles on a column skill fly down the next columns out, for 60%
  colMul(I, dc) { const a = Math.abs(dc) - I.rad; if (a <= 0) return 1; return a * 2 - (dc > 0 ? 1 : 0) <= I.proj ? .6 : 0; }
  frontRows(n) { const r = []; for (let a = ROWS - 1; a >= 0 && r.length < n; a--) if (this.grid[a].some(x => x)) r.push(a); return r; }
  targets(I, y, c) {
    const s = I.sk.shape, all = [...this.ents.values()].filter(e => e.hp > 0); if (!all.length) return [];
    const near = (y, c, not) => all.filter(e => !not || !not.has(e)).sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c));
    if (['blast', 'column', 'row', 'sweep', 'all', 'front'].includes(s)) {
      const set = new Set(), out = []; for (const [a, b] of this.cells(I, y, c)) { const e = this.at(a, b); if (e && e.hp > 0 && !set.has(e)) { set.add(e); out.push([e, s === 'column' ? this.colMul(I, b - c) : 1]); } }
      if (I.tags.includes('proj') && I.chain) { const l = out[out.length - 1]?.[0] || near(y, c)[0]; const [ly, lc] = this.pos(l); for (const e of near(ly, lc, set).slice(0, I.chain)) out.push([e, .8]); }
      return out.sort((a, b) => this.dist(a[0], y, c) - this.dist(b[0], y, c));
    }
    if (s === 'chain') { const out = [], set = new Set(); let e = near(y, c)[0], m = 1; for (let i = 0; i <= I.chain && e; i++) { out.push([e, m]); set.add(e); const [ey, ec] = this.pos(e); m *= .97; const f = e; e = near(ey, ec, set).find(x => this.dist(x, ey, ec) <= 3.6); if (!e && I.S.f_selfchain) { e = near(ey, ec).find(x => x !== f && this.dist(x, ey, ec) <= 3.6) || f; m = Math.min(m, .5); } } return out; }
    if (s === 'random') { const out = []; for (let i = 0; i < I.proj; i++) out.push([null, 1]); for (let i = 0; i < I.chain * Math.ceil(I.proj / 3); i++) out.push([null, .6]); return out; }
    const ord = near(y, c), n = s === 'single' ? 1 + I.proj : I.proj, out = []; for (let i = 0; i < n; i++) out.push([ord[i % ord.length], i < ord.length ? 1 : .4]);
    const ex = Math.min(ord.length - Math.min(n, ord.length), I.chain * Math.ceil(Math.max(1, n) / 2)); for (let i = 0; i < ex; i++) out.push([ord[n + i], .75]); if (I.S.f_selfchain) for (let i = Math.max(0, ex); i < Math.min(12, I.chain * Math.ceil(Math.max(1, n) / 2)); i++) out.push([ord[i % ord.length], .5]); return out;
  }
  // expected damage of one hit on e, for the preview and the autopilot
  expect(I, e, mult) {
    let d = 0; for (const t of TYPES) if (I.raw[t]) d += I.raw[t] * this.resF(e, t, I.S.pen) * (t === 'phys' && e.frz ? 1.4 : 1); d *= mult * this.dmgMult(I, e) * this.cardMul(this.hand.length === 1); const n = 1 + I.echo + (this.S.f_firsttwice && !this.skillN ? 1 : 0);
    if (I.sk.dot) return d * I.dotMul * I.dur * .8 * n; const cr = e.frz && I.S.f_frzcrit && !I.S.f_nocrit ? 1 : I.critC / 100, co = I.S.f_critonly ? .6 : 1; return d * (cr * I.critM + (1 - cr) * co) * n * (I.sk.aftershock ? 1.5 : 1) + estAil(I) * mult * .5;
  }
  resF(e, t, pen) { return 1 - Math.max(-60, Math.min(80, e.res[t]) - (pen || 0)) / 100; }
  // what your side adds, and what the target's state adds. Damage over time keeps the first and reads the second each turn.
  mine(I, e) {
    const S = this.S; let m = 1 + (this.buffs.dmg + this.buffs.mom) / 100; if (I.ramp && !I.minion) m *= 1 + I.ramp * this.played / 100;
    if (S.f_lowlife && this.life < this.D.life / 2) m *= 1.6; if (S.f_fulllife && this.life >= this.D.life * .999) m *= 1.35; if (S.f_bossdmg && e.r > 1) m *= 1.4; if (S.f_crowd) m *= 1 + Math.min(40, this.ents.size * 4) / 100; return m * (1 + this.debtMore() / 100);
  }
  theirs(e) { let m = 1; if (e.shockT) m *= 1 + e.shock / 100; if (e.hexT) m *= 1 + e.hex / 100; if (e.guard) m *= .5; if (e.staggered) m *= 1.3; return m; }
  dmgMult(I, e) { return this.mine(I, e) * this.theirs(e); }
  // bonuses that belong to one card: Warhorn, every third card, the last card in hand
  cardMul(last) { const S = this.S; return (1 + this.buffs.war / 100) * (S.f_third && this.skillN % 3 === 2 ? 2 : 1) * (S.f_last && last ? 1.8 : 1) * (1 + .4 * (this.st || this.look?.st || 0)); }
  preview(I, y, c) { const o = new Map(); for (const [e, m] of this.targets(I, y, c)) { if (!e) continue; o.set(e.id, (o.get(e.id) || 0) + this.expect(I, e, m)); } return o; }
  best(I) {
    let b = null; const s = I.sk.shape; if (s === 'summon') return { y: 0, c: 0, v: 0 }; if (!this.ents.size) return null;
    const ys = ['all', 'front', 'random', 'column'].includes(s) ? [0] : [...Array(ROWS).keys()], cs = ['all', 'front', 'random', 'row'].includes(s) ? [0] : [...Array(COLS).keys()];
    if (s === 'random') { const l = [...this.ents.values()], d = l.reduce((a, e) => a + Math.min(e.hp, this.expect(I, e, 1)), 0) / l.length * I.proj; return { y: 2, c: 2, v: d }; }
    for (const y of ys) for (const c of cs) { let v = 0; if (!['blast', 'column', 'row'].includes(s) && ys.length > 1 && !this.at(y, c)) continue; for (const [id, d] of this.preview(I, y, c)) { const e = this.ents.get(id), k = d >= e.hp; v += Math.min(e.hp, d) * (1 + e.y * .05) + (k ? monLife(this.map.tier) * (.4 + e.r * .3) : 0); } if (v > 0 && (!b || v > b.v)) b = { y, c, v }; }
    return b;
  }

  // ----- playing cards -----
  costOf(card) { return card.st ? 0 : this.K[card.s].cost; }
  canPay(card) { const c = this.costOf(card); return this.mana >= c || (this.S.f_blood && (this.S.f_credit || this.life > this.D.life * .07 * (c - this.mana) + 1)); }
  play(i, y, c) {
    const card = this.hand[i]; if (!card || this.over || this.offer || !this.canPay(card)) return false; const I = this.K[card.s], cost = this.costOf(card); this.look = null;
    if (I.kind === 'skill' && I.sk.shape !== 'summon' && !this.ents.size) return false;
    if (cost > this.mana) { const p = Math.ceil(this.D.life * .07 * (cost - this.mana)); this.payLife(p); this.emit({ t: 'pay', v: p, life: this.life }); this.mana = 0; } else this.mana -= cost;
    this.hand.splice(i, 1); const st = card.st || 0; delete card.st; (I.kind === 'rite' ? this.spent : this.disc).push(card); this.emit({ t: 'play', s: card.s, id: I.id, st });
    if (I.kind === 'rite') this.rite(I); else { if (this.S.f_light && !this.lit && I.sk.shape !== 'summon') this.lightUp(I, y, c); this.st = st; this.casting = 1; this.cast(I, y, c); this.casting = this.st = 0; this.skillN++; }
    this.played++; this.tally(); this.after(); return true;
  }
  // two waves a turn at most: break both and the turn passes by itself, so no map falls in a single hand
  after() {
    if (!this.over && !this.ents.size) { if (this.queue.length) this.fill(); else if (this.wi >= this.waves.length - 1) this.win(); else if (this.cleared >= 1) return this.endTurn(); else this.nextWave(); } this.emit({ t: 'state', ...this.snap() });
  }
  snap() { return { life: this.life, ward: this.ward, mana: this.mana, bar: this.barrier, mom: this.mom, need: this.momNeed(), min: this.minions.map(m => m.id), sig: this.sig() }; }
  // the class signature as the interface should draw it, or null
  sig() {
    const S = this.S; if (S.f_light) return { k: 'light', on: !!this.light, ready: !this.lit, y: this.light?.y, c: this.light?.c, n: 3 + S.lightN };
    if (S.f_thunder) return { k: 'thunder', n: this.count, need: this.countNeed(), owed: [...this.ents.values()].filter(e => e.thun).map(e => ({ id: e.id, d: e.thun * this.thunMul() })) };
    if (S.f_slate) return { k: 'slate', v: this.debt, pct: this.debt / this.pool() * 100, due: this.dueIn(), more: this.debtMore() };
    if (S.f_stash) return { k: 'stash', cards: this.hand.filter(c => c.st).map(c => ({ u: c.u, st: c.st, more: c.st * 40 })) };
    if (S.f_named) return { k: 'named', names: this.minions.map(m => ({ n: m.n, k: m.k, more: Math.min(100, m.k * 4) })) }; return null;
  }
  say(who, line, k) { this.emit({ t: 'say', who, line, k }); }
  // ----- False Light -----
  lightUp(I, y, c) { if (I.sk.shape !== 'blast') { const e = this.targets(I, y, c)[0]?.[0] || this.at(y, c) || [...this.ents.values()][0]; if (e) [y, c] = this.pos(e).map(Math.round); } this.lit = 1; this.light = { y: clamp(y, 0, ROWS - 1), c: clamp(c, 0, COLS - 1) }; this.emit({ t: 'light', y: this.light.y, c: this.light.c }); }
  lure() {
    const { y, c } = this.light, L = [...this.ents.values()].filter(e => !e.boss && !e.frz && e.hp > 0).sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c) || b.y - a.y).slice(0, 3 + this.S.lightN);
    for (const e of L) { e.lured = 1; e.moved = 0; for (let s = 0; s < e.sp + 1; s++) { const d0 = this.dist(e, y, c); let b = null, bd = d0; for (let a = -1; a <= 1; a++) for (let q = -1; q <= 1; q++) { const Y = e.y + a, X = e.c + q; if (Y < 0 || X < 0 || Y >= ROWS || X >= COLS || this.grid[Y][X]) continue; const d = Math.hypot(Y - y, X - c); if (d < bd - .01) { bd = d; b = [Y, X]; } } if (!b) break; this.put(e, 0); [e.y, e.c] = b; this.put(e, 1); e.moved = 1; this.emit({ t: 'move', id: e.id, y: e.y, c: e.c, lured: 1 }); } this.emit({ t: 'lured', id: e.id }); }
  }
  collapse() {
    const { y, c } = this.light, M = this.K.main; this.light = null; this.emit({ t: 'collapse', y, c }); if (!M || this.over) return; this.emit({ t: 'boom', y, c, rad: 1.5, ty: M.sk.ty });
    const p = .6 * (1 + this.S.lightP / 100); for (const e of this.around(y, c, 1.5)) { let d = 0; for (const t of TYPES) d += M.raw[t] * this.resF(e, t, M.S.pen); d *= p * this.mine(M, e); if (this.S.f_lightburn) this.setBurn(e, d * .25 * M.dotMul, M.dur, M); this.hurt(e, d * this.theirs(e), M.sk.ty, false, M); } this.explosions(); this.beat(120);
  }
  // ----- Thunder -----
  countNeed() { return this.S.f_longcount ? 4 : 3; }
  thunMul() { return .4 * (this.S.f_longcount ? 2 : 1); }
  tally() { if (!this.S.f_thunder) return; this.count++; if (this.count < this.countNeed()) return this.emit({ t: 'count', n: this.count, need: this.countNeed() }); this.count = 0; this.thunder(); }
  thunder() {
    const L = [...this.ents.values()].filter(e => e.thun && e.hp > 0), k = this.thunMul(), I = this.K.main; this.emit({ t: 'thunder', n: L.length }); this.beat(120);
    for (const e of L) { const d = e.thun * k, p = this.pos(e); e.thun = 0; if (e.hp <= 0) continue; this.emit({ t: 'arc', ty: 'light', from: null, to: p, thunder: 1 }); this.hurt(e, d, 'light', false, I); if (this.S.f_thunderarc) { const n = [...this.ents.values()].filter(x => x !== e && x.hp > 0).sort((a, b) => this.dist(a, ...p) - this.dist(b, ...p))[0]; if (n) { this.emit({ t: 'arc', ty: 'light', from: p, to: this.pos(n) }); this.hurt(n, d / 2, 'light', false, I); } } } this.explosions();
  }
  // ----- The Slate -----
  pool() { return this.D.life + (this.S.f_ci ? this.D.ward : 0); }
  dueIn() { return 3 - (this.turn - 1) % 3; }
  debtMore() { return this.S.f_slate ? Math.min(40 + this.S.debtMax, this.debt / this.pool() * 100) : 0; }
  owe(v) { this.debt = Math.max(0, this.debt + v); this.emit({ t: 'slate', v: this.debt, pct: this.debt / this.pool() * 100, due: this.dueIn(), d: v }); }
  payLife(p) { if (this.S.f_credit) this.owe(p); else this.life -= p; }
  // ----- Contraband -----
  hide() {
    const L = this.hand.filter(c => this.K[c.s].kind === 'skill' && !this.K[c.s].minion).sort((a, b) => (b.st || 0) - (a.st || 0) || this.K[b.s].cost - this.K[a.s].cost || (a.s === 'main' ? 0 : 1) - (b.s === 'main' ? 0 : 1)).slice(0, 1 + this.S.stashN);
    for (const c of L) { c.st = Math.min(3, (c.st || 0) + 1); this.hand.splice(this.hand.indexOf(c), 1); } this.stash = L; if (L.length) this.emit({ t: 'stash', cards: L.map(c => ({ u: c.u, st: c.st, s: c.s })) });
  }
  cast(I, y, c) {
    if (I.sk.shape === 'summon') return this.summon(I);
    const war = this.cardMul(!this.hand.length); this.buffs.war = 0; this.ticked = new Set(); let n = 1 + I.echo + (this.S.f_firsttwice && !this.skillN ? 1 : 0);
    if (this.S.f_sac && this.minions.length) { this.minions.splice(this.minions.reduce((b, m, i, a) => m.k < a[b].k ? i : b, 0), 1); n++; this.emit({ t: 'minions', min: this.minions.map(m => m.id) }); }
    for (let k = 0; k < n; k++) {
      if (!this.ents.size) break; this.emit({ t: 'cast', id: I.id, ty: I.sk.ty, shape: I.sk.shape, y, c, rad: I.rad, echo: k, cells: this.cells(I, y, c) }); this.beat(90);
      this.volley(I, y, c, war); this.explosions();
      if (I.sk.aftershock && this.ents.size) { this.beat(160); this.emit({ t: 'cast', id: I.id, ty: I.sk.ty, shape: 'after', y, c, rad: I.rad, cells: this.cells(I, y, c) }); this.volley(I, y, c, war * .5); this.explosions(); }
      if (k < n - 1) { this.beat(180); if (!this.targets(I, y, c).some(x => x[0])) { const b = this.best(I); if (b) { y = b.y; c = b.c; } } }
    }
  }
  volley(I, y, c, mul) {
    const T = this.targets(I, y, c), s = I.sk.shape; let prev = null;
    for (let [e, m] of T) {
      if (!e) { const l = [...this.ents.values()].filter(x => x.hp > 0); if (!l.length) break; e = pick(l); }
      if (e.hp <= 0) { if (s === 'proj' || s === 'single') { const l = [...this.ents.values()].filter(x => x.hp > 0); if (!l.length) break; e = l.sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c))[0]; } else continue; }
      const [ey, ec] = this.pos(e); if (s === 'chain') this.emit({ t: 'arc', ty: I.sk.ty, from: prev, to: [ey, ec] }); else if (s === 'proj' || s === 'single' || s === 'random') this.emit({ t: 'proj', id: I.id, ty: I.sk.ty, from: m < 1 && prev ? prev : null, to: [ey, ec], sky: I.id === 'starfall' });
      this.hit(I, e, m * mul); if (s === 'random' && I.rad) for (const o of this.around(ey, ec, [0, 1.05, 1.5, 2.3, 3.2][Math.min(4, I.rad)])) if (o !== e) this.hit(I, o, m * mul * .35); prev = [ey, ec]; if (s === 'chain') this.beat(38); else if (s === 'random' || s === 'proj') this.beat(30);
    }
  }
  hit(I, e, mult) {
    if (e.hp <= 0) return; if (e.veil && R() < .3) { this.emit({ t: 'miss', id: e.id }); return; } const S = I.S;
    const my = mult * this.mine(I, e), hexed = () => { if (S.hexhit) { e.hex = Math.max(e.hexT ? e.hex : 0, S.hexhit); e.hexT = Math.max(e.hexT, 2); } };
    if (I.sk.dot) { let d = 0; for (const t of TYPES) d += I.raw[t] * this.resF(e, t, S.pen); d *= my * I.dotMul * (S.f_stashpois && this.st ? 2 : 1); e.pois.push({ d, n: I.dur, by: I }); if (e.pois.length > 30) e.pois.shift(); this.emit({ t: 'ail', id: e.id, k: 'poison' }); this.forget(e); this.ailments(I, e, my, false); hexed(); if (S.f_alldot) this.hurt(e, d * this.theirs(e), 'void', false, I); return; }
    const crit = !S.f_nocrit && (R() * 100 < I.critC || !!(S.f_frzcrit && e.frz)); let d = 0; for (const t of TYPES) if (I.raw[t]) d += I.raw[t] * this.resF(e, t, S.pen) * (t === 'phys' && e.frz ? 1.4 : 1); // iron cracks ice
    const k = my * (crit ? I.critM : S.f_critonly ? .6 : 1) * (.93 + R() * .14); d *= k * this.theirs(e);
    if (I.leech) this.leech(Math.min(d, e.hp) * I.leech / 100); if (I.minion && S.f_minward) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + this.D.ward * .02)); this.ailments(I, e, k, crit); hexed();
    if (S.f_thunder && this.casting) e.thun = (e.thun || 0) + Math.min(d, e.hp); const live = e.shockT && !this.arcing;
    this.hurt(e, d, I.sk.ty, crit, I);
    if (live) { const [y, c] = this.pos(e); let n = null, bd = 9; for (const x of this.ents.values()) if (x !== e && x.shockT && x.hp > 0) { const q = this.dist(x, y, c); if (q < bd) { bd = q; n = x; } } if (n) { this.emit({ t: 'arc', ty: 'light', from: [y, c], to: this.pos(n), thin: 1 }); this.hurt(n, d * .12, 'light', false, I, true); } } // wet things conduct
    if (crit && S.f_crittick && e.hp > 0 && this.ticked && !this.ticked.has(e)) { this.ticked.add(e); const t = this.dotOf(e); if (t) this.hurt(e, t * this.theirs(e), 'dot', false, I); }
    if (crit && S.f_critshock && !this.arcing) { this.arcing = 1; const [y, c] = this.pos(e); const n = [...this.ents.values()].filter(x => x !== e && x.hp > 0).sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c))[0]; if (n) { this.emit({ t: 'arc', ty: 'light', from: [y, c], to: this.pos(n) }); this.hurt(n, d * .5, 'light', false, I); } this.arcing = 0; }
  }
  dotOf(e) { return e.pois.reduce((a, p) => a + p.d, 0) + (e.burn ? e.burn.d : 0) + (e.bleed ? e.bleed.d : 0); }
  // life leeched is capped at a fifth of your life each turn, so big numbers alone never make you safe
  leech(v) { const g = Math.min(v, this.D.life * .2 - this.leeched); if (g > 0) { this.leeched += g; this.heal(g, true); } }
  setBurn(e, d, n, by) {
    const S = by ? by.S : this.S; if (S.f_burnstack && e.burn && e.burn.k < 4) e.burn = { d: e.burn.d + d, n, by, k: e.burn.k + 1, h: e.burn.h || 0 }; else if (!e.burn || d >= e.burn.d) e.burn = { d, n, by, k: 1 }; else e.burn.n = Math.max(e.burn.n, n);
    this.emit({ t: 'ail', id: e.id, k: 'burn' });
  }
  // five poisons and it no longer knows what it was: every trait goes, and what each trait gave
  forget(e) {
    if (e.pois.length < 5 || !e.mods.length || e.boss) return; const had = e.mods; e.mods = []; if (had.includes('swift')) e.sp--; if (had.includes('stone')) e.res.phys -= 40; if (had.includes('warded')) for (const t of TYPES) if (t !== 'phys') e.res[t] -= 30; if (had.includes('veil')) e.veil = 0; this.emit({ t: 'forget', id: e.id, had });
  }
  ailments(I, e, k, crit) {
    const S = I.S, ch = x => R() * 100 < x, D = I.dotMul * I.ail; let tick = 0;
    const f = (I.raw.fire + (S.f_coldburn ? I.raw.cold : 0)) * k; if (f && ch(S.burnC)) { const d = f * .2 * D * this.resF(e, 'fire', 0); this.setBurn(e, d, I.dur, I); tick += d; }
    const p = (I.raw.phys + I.raw.void) * k; if (p && ch(S.poisonC)) { const d = p * .12 * D * this.resF(e, 'void', 0) * (S.f_stashpois && this.st ? 2 : 1); e.pois.push({ d, n: I.dur, by: I }); if (e.pois.length > 30) e.pois.shift(); tick += d; this.emit({ t: 'ail', id: e.id, k: 'poison' }); this.forget(e); }
    if (I.raw.phys && ch(S.bleedC)) { const d = I.raw.phys * k * .22 * D; if (!e.bleed || d >= e.bleed.d) e.bleed = { d, n: I.dur, by: I }; else e.bleed.n = I.dur; tick += d; this.emit({ t: 'ail', id: e.id, k: 'bleed' }); }
    if ((I.raw.light && ch(S.shockC)) || (crit && S.f_critshock)) { e.shock = Math.max(e.shockT ? e.shock : 0, Math.min(80, 20 * I.ail * (S.f_shock2 ? 2 : 1))); e.shockT = 2 + S.ailT; this.emit({ t: 'ail', id: e.id, k: 'shock' }); }
    if (I.raw.cold && S.f_chill) { e.chill = 2; this.emit({ t: 'ail', id: e.id, k: 'chill' }); }
    if (I.raw.cold && ch(S.freezeC) && !this.map.m.nofrz) { if (e.boss) e.chill = 2; else e.frz = Math.max(e.frz, 1 + (I.ail > 1.6 ? 1 : 0)); this.emit({ t: 'ail', id: e.id, k: e.boss ? 'chill' : 'freeze' }); }
    if (tick && S.f_alldot) (this.pend = this.pend || []).push([e, tick, I]);
  }
  hurt(e, d, ty, crit, I, quiet) {
    if (e.hp <= 0) return; d = Math.max(1, d); const cu = (I ? I.S : this.S).cull; if (cu && !e.boss && e.hp > d && (e.hp - d) / e.max < cu / 100) { d = e.hp; this.emit({ t: 'cull', id: e.id }); }
    e.hp -= d; if (d > this.h.st.best) this.h.st.best = Math.round(d); this.emit({ t: 'hit', id: e.id, d, ty, crit, hp: Math.max(0, e.hp), q: quiet });
    if (e.boss) { e.stag += d / e.max; if (e.stag >= .22 && !e.staggered) { e.staggered = 1; e.int = 'stagger'; if (this.S.f_slate && this.debt) this.owe(-this.debt); this.emit({ t: 'stagger', id: e.id }); } }
    if (e.boss && !e.said && e.hp > 0 && e.hp <= e.max / 2) { e.said = 1; this.say(e.boss.n, e.boss.say[1], 'half'); }
    if (this.pend) { const p = this.pend; this.pend = null; for (const [x, t, J] of p) if (x.hp > 0) this.hurt(x, t * this.theirs(x), 'dot', false, J, true); }
    if (e.hp <= 0) this.kill(e, I, -e.hp);
  }
  kill(e, I, over) {
    if (!this.ents.has(e.id)) return;
    e.hp = 0; this.put(e, 0); this.ents.delete(e.id); if (e.boss) this.say(e.boss.n, e.boss.say[2], 'dead'); if (this.S.f_slate && this.debt) this.owe(-this.pool() * .05); const S = this.S, iS = I ? I.S : S; this.kills++; this.h.st.kills++; this.emit({ t: 'die', id: e.id, y: e.y, c: e.c, r: e.r, boss: !!e.boss });
    const xp = 2.1 * Math.pow(1.118, monLvl(this.map.tier)) * [1, 2.5, 7, 30][e.r] * (1 + S.xp / 100) * (this.h.lvl > monLvl(this.map.tier) + 10 ? Math.max(.15, 1 - (this.h.lvl - monLvl(this.map.tier) - 10) * .09) : 1); this.xp += xp;
    if (iS.lok) this.heal(iS.lok); if (S.wok) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + S.wok));
    this.gainMom(); if (!this.killedThisTurn && S.f_killmana) this.gainMana(1); this.killedThisTurn++;
    const fg = 1 + S.flask / 100; for (const f of this.flasks) f.c = Math.min(f.max, f.c + [1, 3, 8, 20][e.r] * fg);
    this.drop(e); this.bx = this.bx || [];
    const [y, c] = this.pos(e), boom = (pct, ty, r) => this.bx.push({ y, c, d: e.max * pct / 100, ty, r });
    const ex = (I && I.minion && S.f_minexp) || (e.bleed && S.f_bleedexp) || R() * 100 < iS.expC; if (ex) boom(iS.expP, I ? I.sk.ty : 'fire', 1.5);
    if (e.frz && S.f_shatter) boom(30, 'cold', 1.5);
    if (e.burn && S.f_burnspread) for (const n of this.around(y, c, 1.5)) if (!n.burn || n.burn.d < e.burn.d) { n.burn = { ...e.burn, n: 3 }; this.emit({ t: 'ail', id: n.id, k: 'burn' }); }
    if (e.pois.length && S.f_poisonspread) { const d = e.pois.reduce((a, p) => a + p.d, 0) / 2, by = e.pois[e.pois.length - 1].by; for (const n of this.around(y, c, 1.5)) { n.pois.push({ d, n: 3, by }); if (n.pois.length > 30) n.pois.shift(); this.emit({ t: 'ail', id: n.id, k: 'poison' }); } }
    if (S.f_overkill && over > 1 && I) { const n = [...this.ents.values()].filter(x => x.hp > 0).sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c))[0]; if (n) this.hurt(n, over * .7, I.sk.ty, false, I, true); }
    if (e.mods.includes('burst') || MON[e.ty]?.burst) if (e.y >= ROWS - 2) { this.emit({ t: 'boom', y, c, rad: 1.2, ty: 'void' }); this.takeHit(e.dmg * 1.3, 'fire', e); }
    if (e.mods.includes('split')) for (let i = 0; i < 2; i++) { const q = this.add('skitter', 0, {}, [e.y, e.c]); if (q) { q.hp = q.max = e.max * .15; } }
    if (e.boss) this.queue = []; if (e.boss) for (const x of [...this.ents.values()]) { this.hurt(x, x.hp + 1, 'void', false, null, true); }
  }
  around(y, c, r) { return [...this.ents.values()].filter(e => e.hp > 0 && this.dist(e, y, c) <= r); }
  explosions() { let g = 0; while (this.bx && this.bx.length && g++ < 30) { const L = this.bx; this.bx = []; this.beat(70); for (const b of L) { this.emit({ t: 'boom', y: b.y, c: b.c, rad: b.r, ty: b.ty }); for (const e of this.around(b.y, b.c, b.r)) { const d = b.d * this.resF(e, b.ty, 0); if (this.S.f_expburn) this.setBurn(e, d * .25 * (1 + this.S.inc_dot / 100) * this.S.more_dot, 3 + this.S.ailT); this.hurt(e, d, b.ty, false, null, true); } } } if (g > 2) this.emit({ t: 'cascade', n: g }); }
  // each Momentum in a turn makes the next one a little harder to reach
  momNeed() { return this.D.mom + this.momT; }
  // mana earned after you end your turn (dots, minions, evading) waits for the next one
  gainMana(n) { if (this.ending) this.carry += n; else this.mana += n; }
  gainMom() { this.mom++; if (this.mom < this.momNeed()) return; this.mom = 0; this.momT++; this.gainMana(1); this.drawN(1); const S = this.S; if (S.f_momx) this.buffs.mom += 8; if (S.f_momheal) { this.heal(this.D.life * .08); this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + this.D.ward * .08)); } this.emit({ t: 'mom', mana: this.mana }); }
  heal(v, leech) { if (this.map.m.p_heal) v *= .5; if (this.rot) v *= .5; const over = this.life + v - this.D.life; this.life = Math.min(this.D.life, this.life + v); if (leech && this.S.f_wardlife) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + v)); if (leech && this.S.f_overleech && over > 0) this.barrier = Math.max(this.barrier, Math.min(this.D.life * .4, this.barrier + over)); }
  summon(I) {
    this.emit({ t: 'cast', id: I.id, ty: I.sk.ty, shape: 'summon', cells: [] }); const n = 1 + I.echo + (this.S.f_firsttwice && !this.skillN ? 1 : 0), f = this.cardMul(!this.hand.length); let hit = 0;
    for (let k = 0; k < n; k++) if (this.minions.length < this.D.cap) this.minions.push(this.enlist(I)); else { this.minionAct(.75 * f); hit = 1; } if (hit) this.buffs.war = 0;
    this.emit({ t: 'minions', min: this.minions.map(m => m.id) });
  }
  enlist(I) { const m = { s: I.slot, id: I.id, n: this.roll[(this.called = (this.called || 0) + 1) % this.roll.length], k: 0 }; if (this.S.f_inherit && this.minions.length) m.k = Math.floor(Math.max(...this.minions.map(x => x.k)) / 2); return m; }
  credit(m, n) { if (!n || !this.S.f_named) return; m.k += n; const a = this.minions[0]; if (this.S.f_firstname && a !== m) a.k += n; this.emit({ t: 'named', i: this.minions.indexOf(m), n: m.n, k: m.k, more: Math.min(100, m.k * 4) }); }
  minionAct(f = 1) {
    this.minions.forEach((m, i) => { const I = this.K[m.s]; if (!I || !I.minion || !this.ents.size) return; const k0 = this.kills; let L = [...this.ents.values()].sort((a, b) => b.y + b.h - a.y - a.h || a.hp - b.hp).slice(0, Math.max(I.sk.mhits, 5)); L = shuffle(L).slice(0, I.sk.mhits); for (const e of L) { this.emit({ t: 'proj', id: 'minion', ty: I.sk.ty, min: i, to: this.pos(e) }); this.hit(I, e, f * (this.S.f_named ? 1 + Math.min(100, m.k * 4) / 100 : 1)); } this.beat(60); this.explosions(); this.credit(m, this.kills - k0); });
  }
  rite(I) {
    const a = I.a; this.emit({ t: 'cast', id: I.id, ty: 'rite', shape: 'rite', cells: [] });
    switch (I.id) {
      case 'warhorn': this.buffs.war += a; this.drawN(1); break; case 'hex': for (const e of this.ents.values()) { e.hex = Math.max(e.hexT ? e.hex : 0, a); e.hexT = 3; this.emit({ t: 'ail', id: e.id, k: 'hex' }); } break;
      case 'slipstream': this.drawN(2); this.buffs.eva += a; break; case 'bastion': this.barrier += (this.D.life + this.D.ward) * a / 100; break;
      case 'bloodletting': if (this.S.f_ci) this.ward = Math.max(0, this.ward - this.D.ward * .12); else if (this.S.f_credit) this.owe(this.D.life * .12); else this.life = Math.max(1, this.life - this.D.life * .12); this.mana += 2; this.buffs.dmg += a; break;
      case 'detonate': for (const e of [...this.ents.values()]) { let d = e.pois.reduce((s, p) => s + p.d * p.n, 0) + (e.burn ? e.burn.d * e.burn.n : 0) + (e.bleed ? e.bleed.d * e.bleed.n : 0); if (d > 0) this.hurt(e, d * a / 100 * this.theirs(e), 'void', false, e.pois[0]?.by || e.burn?.by || e.bleed?.by || null); } this.explosions(); break;
      case 'undertow': { const M = this.K.main; const L = [...this.ents.values()].filter(e => !e.boss).sort((p, q) => p.y - q.y); for (const e of L) if (e.y > 0 && !this.grid[e.y - 1][e.c]) { this.put(e, 0); e.y--; this.put(e, 1); this.emit({ t: 'move', id: e.id, y: e.y, c: e.c }); } const fr = this.frontRows(1)[0]; for (const e of [...this.ents.values()]) if (e.y + e.h - 1 === fr) this.hurt(e, M.total * a / 100 * this.dmgMult(M, e), 'cold', false, M); this.explosions(); break; }
    }
    if (this.S.f_minstrike) this.minionAct(.5);
  }
  drink(i) {
    const f = this.flasks[i]; if (this.over || this.offer) return false; const need = f.max / 2; if (f.c < need) return false; f.c -= need;
    if (i === 0) { if (this.S.f_ci) this.ward = Math.min(this.D.ward, this.ward + this.D.ward * .35 * (this.map.m.p_heal ? .5 : 1)); else this.heal(this.D.life * .45); this.emit({ t: 'heal' }); } else { this.mana += 2; this.drawN(2); this.emit({ t: 'heal', tonic: 1 }); } this.emit({ t: 'state', ...this.snap() }); return true;
  }
  drawN(n) { for (let i = 0; i < n; i++) { if (this.hand.length >= 10) return; if (!this.deck.length) { this.deck = shuffle(this.disc); this.disc = []; } if (!this.deck.length) return; this.hand.push(this.deck.pop()); } }
  // a played rite rests until your next turn, so free draws can never loop
  startTurn() { this.disc.push(...this.spent); this.spent = []; this.turn++; this.ending = 0; this.momT = 0; this.skillN = 0; this.leeched = 0; this.cleared = 0; this.played = 0; this.killedThisTurn = 0; this.buffs.mom = 0; this.buffs.dmg = 0; this.buffs.eva = 0; this.mana = this.D.mana + (this.carry || 0) + (this.S.f_bank ? Math.min(3, this.mana || 0) : 0); this.carry = 0; this.light = null; this.lit = 0; this.hand.push(...this.stash); this.stash = []; this.drawN(this.D.draw); if (this.hushed) { this.mana = Math.max(1, this.mana - 1); this.hushed = 0; } if (this.boss && this.boss.hp > 0) this.aimIntent(this.boss); this.emit({ t: 'turn', n: this.turn, ...this.snap() }); }
  // linger too long on one wave and the tide starts to rise: +12% monster damage per turn past the tenth
  get tideUp() { const t = Math.max(0, this.waveTurn - 10); return t + Math.pow(Math.max(0, t - 8), 1.7); }
  takeHit(d, ty, e) {
    if (this.over) return; d *= 1 + this.tideUp * .12; const D = this.D, S = this.S; const ev = Math.min(.85, evaC(D.evasion, this.map.tier) + this.buffs.eva / 100);
    if (R() < ev) { this.emit({ t: 'dodge' }); if (S.f_dodgemom) this.gainMom(); return; }
    if (R() * 100 < Math.min(60, S.block)) { this.emit({ t: 'block' }); const M = this.K.main; if (S.f_riposte && e && e.hp > 0 && this.ents.has(e.id) && M && !M.minion) { this.emit({ t: 'cast', id: M.id, ty: M.sk.ty, shape: 'riposte', y: e.y, c: e.c, rad: 0, cells: [[e.y, e.c]] }); this.hit(M, e, .6); this.explosions(); } return; }
    if (ty === 'phys' || S.f_armourall) d *= 1 - armourRed(D.armour, d); if (ty !== 'phys') d *= 1 - D.res[ty] / 100;
    d *= S.more_taken * (1 - Math.min(.3, this.minions.length * .03)); if (this.map.m.mburn && ty !== 'dot') this.dotsMe.push({ d: d * this.map.m.mburn / 100, n: 2 });
    if (S.f_nohit) { this.dotsMe.push({ d: d / 3, n: 2 }); d /= 3; } this.lose(d, ty);
  }
  lose(d, ty) { const b = Math.min(this.barrier, d); this.barrier -= b; d -= b; const w = Math.min(this.ward, d); this.ward -= w; d -= w; if (this.S.f_slate && d > 0 && ty !== 'debt') { const o = d * Math.min(.9, .5 + this.S.slateP / 100); d -= o; this.owe(o); } this.life -= d; this.emit({ t: 'ouch', d: d + w + b, ty, life: Math.max(0, this.life), ward: this.ward, bar: this.barrier, big: d + w > (this.D.life + this.D.ward) * .2 }); if (this.life <= 0) this.die(); }
  die() {
    this.portals--; this.h.st.deaths++; if (this.portals <= 0) { this.life = 0; this.over = 'lost'; this.say('', pick(FALLS[2]), 'fall'); this.emit({ t: 'over', w: 0 }); return; }
    this.life = this.D.life; this.ward = this.D.ward; this.barrier = this.D.life * .5; this.dotsMe = []; this.debt = 0; this.fell = 1; const line = pick(FALLS[this.portals > 1 ? 0 : 1]); this.emit({ t: 'portal', n: this.portals, line, ...this.snap() });
    for (const f of this.flasks) f.c = f.max;
  }
  endTurn() {
    if (this.over || this.offer) return; if (this.S.f_stash) this.hide(); if (!this.S.f_retain) { this.disc.push(...this.hand); this.hand = []; } this.emit({ t: 'end' }); this.ending = 1; this.carry = 0; this.fell = 0; this.ticked = null;
    for (const p of this.dotsMe) { if (this.fell || this.over) break; this.lose(p.d, 'dot'); p.n--; } if (this.over) return; this.dotsMe = this.dotsMe.filter(p => p.n > 0);
    if (this.S.f_slate && this.debt && this.dueIn() === 1 && !this.fell) { const v = this.debt; this.debt = 0; this.emit({ t: 'collect', v }); this.lose(v, 'debt'); if (this.over) return; }
    this.minionAct(1); this.tickDots(); if (this.ents.size) this.enemies();
    if (this.over) return;
    for (const e of this.ents.values()) { if (e.shockT && !--e.shockT) e.shock = 0; if (e.hexT && !--e.hexT) e.hex = 0; if (e.chill) e.chill--; }
    this.rot = this.rotNext; this.rotNext = 0; const S = this.S;
    this.barrier = 0; if (S.regen) this.heal(this.D.life * S.regen / 100); if (!this.map.m.nowd) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + this.D.ward * S.wardrate / 100));
    this.waveTurn++; if (this.queue.length) this.fill(); else if (this.wi < this.waves.length - 2 ? (this.ents.size <= 3 || this.waveTurn >= 4) : (!this.ents.size && this.wi < this.waves.length - 1)) this.nextWave(); else if (!this.ents.size && this.wi >= this.waves.length - 1) { this.win(); return; }
    this.startTurn();
  }
  tickDots() {
    let any = 0, fed = 0; for (const e of [...this.ents.values()]) {
      if (e.hp <= 0) continue; const T = [...e.pois]; if (e.burn) T.push(e.burn); if (e.bleed) T.push(e.bleed); if (!T.length) continue; let d = 0, top = null, b = 0; const th = this.theirs(e);
      for (const p of T) { const v = p.d * (p === e.bleed && e.moved ? 1.5 : 1); d += v; if (v >= b) { b = v; top = p.by; } if (p.by?.sk.dot && p.by.leech) this.leech(Math.min(v * th, e.hp) * p.by.leech / 100); p.n--; if (p === e.burn && (p.h || 0) < 3) { p.h = (p.h || 0) + 1; p.d *= 1.25; } }
      any = 1; fed++; this.hurt(e, d * th, 'dot', false, top, false); if (e.hp <= 0) continue;
      e.pois = e.pois.filter(p => p.n > 0); if (e.burn && e.burn.n <= 0) e.burn = null; if (e.bleed && e.bleed.n <= 0) e.bleed = null;
    }
    if (fed && this.S.f_dotlife) this.heal(this.D.life * Math.min(10, fed) / 100); if (any) { this.explosions(); this.beat(200); }
  }
  enemies() {
    this.beat(120); if (this.light) this.lure(); const L = [...this.ents.values()].sort((a, b) => b.y - a.y);
    for (const e of L) {
      if (this.fell || this.over) break; if (e.hp <= 0) continue; if (e.boss) { this.bossAct(e); continue; } if (e.lured) { e.lured = 0; continue; } if (e.mods.includes('mend') && !this.tideUp && e.hp < e.max) { e.hp = Math.min(e.max, e.hp + e.max * .12); this.emit({ t: 'mend', id: e.id, hp: e.hp }); } if (e.frz) { e.frz--; if (!e.frz) this.emit({ t: 'thaw', id: e.id }); continue; }
      let acted = false; e.moved = 0; for (let s = 0; s < e.sp; s++) { if (e.y >= ROWS - 1) break; if (e.rng && e.y >= 2) break; let c = e.c; if (this.grid[e.y + 1][c]) { const alt = [c - 1, c + 1].filter(x => x >= 0 && x < COLS && !this.grid[e.y + 1][x]); if (!alt.length || (s === 0 && R() < .35)) break; c = pick(alt); } this.put(e, 0); e.y++; e.c = c; this.put(e, 1); e.moved = 1; this.emit({ t: 'move', id: e.id, y: e.y, c: e.c }); }
      if (e.y === ROWS - 1 && (!e.moved || e.sp > 1) || (e.rng && !e.moved) || (e.rng && R() < .45)) { const d = e.dmg * (e.y === ROWS - 1 ? 1 : .8) * (e.chill ? .7 : 1) * (.9 + R() * .2); this.emit({ t: 'atk', id: e.id, rng: e.y < ROWS - 1 }); this.takeHit(d, e.el, e); if (e.mods.includes('savage')) this.takeHit(d * .6, e.el, e); this.beat(55); }
    }
    if (this.light) this.collapse();
  }
  bossAct(e) {
    if (e.guard) e.guard = 0; if (e.staggered) { e.staggered = 0; e.stag = 0; e.ready = 0; this.emit({ t: 'recover', id: e.id }); if (!this.turnPhase(e)) this.setIntent(e, e.mv + 1); return; } e.stag = Math.max(0, e.stag - .08);
    const k = e.int, M = MOVES[k], ch = e.chill ? .7 : 1, d = e.dmg * (M.x || 0) * ch; if (M.charge && !e.ready) { e.ready = 1; this.emit({ t: 'charge', id: e.id }); return; } e.ready = 0; this.emit({ t: 'atk', id: e.id, big: 1, k }); this.beat(180);
    if (M.x) for (let i = 0; i < (M.hits || 1) && !this.fell && !this.over && e.hp > 0; i++) { this.takeHit(d, e.el, e); this.beat(90); } if (this.over || e.hp <= 0) return;
    if (k === 'summon') for (let i = 0; i < 3 + (this.map.tier > 8 ? 1 : 0); i++) this.add(pick(BIOMES[this.map.bio].mon), R() < .2 ? 1 : 0); if (k === 'guard') e.guard = 1; if (k === 'mend') e.hp = Math.min(e.max, e.hp + e.max * .08); if (k === 'drain') e.hp = Math.min(e.max, e.hp + e.max * .04); if (k === 'mend' || k === 'drain') this.emit({ t: 'mend', id: e.id, hp: e.hp }); if (k === 'hush') this.hushed = 1; if (k === 'rot') this.rotNext = 1;
    if (!this.turnPhase(e)) this.setIntent(e, e.mv + 1);
  }
  // gate guardians and the Gravetide change their pattern once, at half life, and always show the next move first
  turnPhase(e) { if (!e.boss.mv2 || e.half || e.hp > e.max / 2) return false; e.half = 1; this.emit({ t: 'phase', id: e.id, n: e.boss.n }); this.setIntent(e, 0); return true; }
  // ----- loot -----
  drop(e) {
    const S = this.S, map = this.map, il = Math.min(86, 1 + map.tier * 4.3 + (e.r > 1 ? 2 : 0)), q = (1 + (S.iiq + map.iiq) / 100) * (e.rift ? 1.15 * (1 + (this.ap.riftq || 0) / 100) : 1), rr = 1 + (S.iir + map.iir) / 100;
    const one = (minR = 0, uc = 0) => { const x = R(); let r = x < (.004 + uc) * Math.sqrt(rr) ? 3 : x < .11 * rr ? 2 : x < .45 * rr ? 1 : 0; r = Math.max(r, minR); this.give(makeItem(il, r), e); }, cur = () => { const id = wpick(Object.keys(CUR), k => CUR[k].w); this.cur[id] = (this.cur[id] || 0) + 1; this.emit({ t: 'drop', k: 'cur', id, y: e.y, c: e.c }); };
    const cnt = [.13, .5, 1.7, 2][e.r] * q; for (let i = 0; i < Math.floor(cnt) + (R() < cnt % 1); i++) one(); if (R() < [.05, .16, .55, 1][e.r] * q) cur();
    if (R() < [.004, .02, .12, .3][e.r] * q) this.gem(e);
    if (e.boss) { const n = (this.ap.boss2 ? 2 : 1); for (let k = 0; k < n; k++) { for (let i = 0; i < 2 + (this.ap.bossn || 0); i++) one(2, .06); for (let i = 0; i < 2 + (this.ap.bossc || 0); i++) cur(); if (R() * 100 < (6 + (this.ap.bossu || 0) + (e.boss.g ? 45 : 0) + map.danger * 3)) one(3); } }
    if (e.rival) { for (let i = 0; i < 2 + (this.ap.rivalr || 0); i++) one(2, .04); if (R() * 100 < 8 + (this.ap.rivalu || 0)) one(3); }
    if (e.vault) { for (let i = 0; i < 3 + (this.ap.vaultn || 0); i++) one(1 + (R() < .45 + (this.ap.vaultr || 0) / 300), .02); for (let i = 0; i < 1 + (this.ap.vaultc || 0); i++) cur(); }
  }
  give(it, e) { this.loot.push(it); this.emit({ t: 'drop', k: 'item', r: it.r, n: it.n, y: e.y, c: e.c, ...(it.r === 3 ? { line: lastLine(it) } : {}) }); }
  gem(e) { const id = pick(gemPool()); this.newGems.push(id); this.emit({ t: 'drop', k: 'gem', id, y: e.y, c: e.c }); }
  takeBoon(i) { const b = this.offer[i]; this.offer = null; this.boons.push(b[0]); this.temp.push(b[2]); this.rebuild(); if (b[0] === 'Dry Land') this.life = this.D.life; this.emit({ t: 'state', ...this.snap() }); }
  win() { if (this.over) return; this.over = 'won'; this.emit({ t: 'over', w: 1 }); }
  // ----- autopilot -----
  autoStep() {
    if (this.over) return false; if (this.offer) { this.takeBoon(0); return true; } if (this.life < this.D.life * .5 && this.flasks[0].c >= this.flasks[0].max / 2) { this.drink(0); return true; }
    let b = null; this.hand.forEach((card, i) => {
      if (!this.canPay(card)) return; const I = this.K[card.s], c = this.costOf(card); if (c > this.mana && (this.life < this.D.life * .55 || this.debt > this.D.life * .35)) return; this.look = card; let v = 0, p = { y: 0, c: 0 };
      if (I.kind === 'rite') { const n = this.ents.size, more = this.mana - c > 0; v = { warhorn: more ? 1.5 : 0, hex: more && n > 2 && ![...this.ents.values()].some(e => e.hexT) ? 2 : 0, slipstream: this.hand.length < 8 ? 3 : 0, bastion: this.life < this.D.life * .75 ? 1.2 : .1, bloodletting: this.life > this.D.life * .7 ? 2 : 0, detonate: [...this.ents.values()].some(e => e.pois.length > 1 || e.burn) ? .8 : 0, undertow: .7 }[I.id] * 1e9; if (this.S.f_minstrike && this.minions.length) v += 1e9; }
      else if (I.minion) { v = (this.minions.length < this.D.cap ? 1.8e9 : I.total * I.sk.mhits * this.minions.length * .75 / Math.max(.5, c)); if (!this.ents.size && this.minions.length >= this.D.cap) v = 0; } else { const q = this.best(I); if (q) { p = q; v = q.v / Math.max(.5, c); } }
      if (v > 0 && (!b || v > b.v)) b = { v, i, y: p.y, c: p.c };
    }); this.look = null;
    if (b) return this.play(b.i, b.y, b.c); if (this.mana < 1 && this.flasks[1].c >= this.flasks[1].max / 2 && this.ents.size > 4) { this.drink(1); return true; } this.endTurn(); return true;
  }
}
const gemPool = () => [...Object.keys(SKILLS), ...Object.keys(SUPPORTS), ...Object.keys(SUPPORTS), ...Object.keys(RITES), ...Object.keys(AURAS)];
const gemOf = id => SKILLS[id] ? { k: 'skill', ...SKILLS[id] } : SUPPORTS[id] ? { k: 'support', ...SUPPORTS[id] } : RITES[id] ? { k: 'rite', ...RITES[id] } : { k: 'aura', ...AURAS[id] };
// three gems to choose from, leaning towards what the build can use
function gemChoice(h) { const main = SKILLS[h.skills.main.id], out = new Set(); let g = 0; while (out.size < 3 && g++ < 200) { const id = pick(gemPool()), fits = SUPPORTS[id] ? supFits(id, main) : true; if (!fits && R() < .75) continue; if (!h.gems[id] || R() < .5) out.add(id); } return [...out]; }

// settle a finished map into the hero
function settle(h, C) {
  const won = C.over === 'won', first = won && C.map.id !== 'abyss' && !h.done[C.map.id], res = { won, first, kills: C.kills, turns: C.turn, items: C.loot, cur: C.cur, gems: C.newGems, up: 0, notes: [] };
  const lose = won ? 1 : .6; res.xp = Math.round(C.xp * lose * (won ? 1.15 : 1)); res.up = gainXp(h, res.xp); for (const k in C.cur) h.cur[k] = (h.cur[k] || 0) + C.cur[k]; for (const g of C.newGems) h.gems[g] = (h.gems[g] || 0) + 1; h.bag.push(...C.loot);
  if (won) {
    h.st.maps++; if (C.map.id === 'abyss') { h.depth++; } else { h.done[C.map.id] = 1; h.maxTier = Math.max(h.maxTier, Math.min(17, C.map.tier + (first ? 0 : 0))); }
    const asc = [4, 8, 12, 16].filter(t => Object.keys(h.done).some(id => ATL[id].tier >= t)).length; if (asc > h.ascPts) { h.ascPts = asc; res.notes.push('You earned an ascendancy point.'); } if (first && ATL[C.map.id].tier % 4 === 0) { h.bonusPts++; res.notes.push('You earned a bonus passive point.'); }
    if (first) res.notes.push('You earned a chart point. Spend it in Soundings.'); if (C.map.id === 'tide' && first) res.notes.push('The Gravetide has turned. The Fathoms are open.');
    res.choice = gemChoice(h);
  }
  h.nodes[C.map.id] = null; return res;
}
const DUST = [1, 3, 10, 40];

if (typeof module !== 'undefined') module.exports = { Combat, newHero, power, buildAll, settle, makeItem, itemMods, canAlloc, canUnalloc, treePoints, supSlots, supFits, gemOf, gemLevel, ATLAS, ATL, isOpen, mapInfo, rollMapMods, craft, canCraft, setRng, KIND, atlasPts, socketCount, lines, lastLine, fmt, xpNeed, monLvl, kindOf };
