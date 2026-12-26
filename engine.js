'use strict';
// GRAVETIDE - rules engine. No DOM in here: combat mutates state and pushes events for the renderer.
// The endgame (charts, lures, letters, Soundings) lives in endgame.js. This file only calls it for maps launched from a chart: map.eg.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'), require('./tree_data.js'), require('./items_data.js'));
const eg = m => typeof EG !== 'undefined' && m && m.eg ? EG : null;

let R = Math.random;
const setRng = f => { R = f; }, rng = () => R();
const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wpick = (a, w) => { let t = 0; for (const x of a) t += w(x); t *= R(); for (const x of a) { t -= w(x); if (t <= 0) return x; } return a[a.length - 1]; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ROWS = 8, COLS = 7, ROCK = -2, DEEP = -3; // what C.grid holds besides a monster (above 0), you (-1) and your own (-10 and below)
// since 5.0 a map is a road with a pack at every stretch: 3 to 6 monsters with a leader, not a crowd. Each body carries SHARE times the experience a monster of the old crowds did
const SHARE = 4, packSize = t => 3 + (t > 3 ? .6 : 0) + (t > 7 ? .7 : 0) + (t > 12 ? .7 : 0);

// ================= stats =================
const newS = () => { const S = {}; for (const k in STAT) S[k] = k.startsWith('more_') ? 1 : 0; for (const k in KEPTF) S[k] = 0; return S; };
const addM = (S, m, x = 1) => { for (const k in m) { const v = m[k] * x; if (k.startsWith('more_')) S[k] *= Math.max(.05, 1 + v / 100); else if (k in S) S[k] += v; } return S; };
function fmt(k, v) {
  if (KEPTF[k]) return null; const t = STAT[k]; if (!t) return k;
  const r = Math.abs(v) < 10 && v % 1 ? Math.round(v * 10) / 10 : Math.round(v), sg = r < 0 ? '-' + -r : '+' + r;
  const one = Math.abs(r) === 1;
  let s = t.replace('{v}', sg).replace('{n}', r).replace('{m}', `${Math.abs(r)}% ${r < 0 ? 'less' : 'more'}`);
  if (k === 'cost' && !v) return null;
  if (!one) s = s.replace(/projectile$/, 'projectiles').replace(/chain$/, 'chains').replace(/card drawn/, 'cards drawn').replace(/copy in/, 'copies in').replace(/copy of your/, 'copies of your').replace(/unplayed card /, 'unplayed cards ').replace(/turn to/, 'turns to');
  else s = s.replace(/ (more|extra) (monsters|turns)\b/, (m, a, b) => ` ${a} ${b.slice(0, -1)}`).replace(/minions$/, 'minion').replace('fewer kills', 'fewer kill').replace('skills', 'skills');
  return s;
}
const lines = m => Object.entries(m).map(([k, v]) => fmt(k, v)).filter(Boolean);

function itemMods(it) {
  return IT.itemMods(it); // affixes, makes and marks live in items.js
}
const weaponDmg = it => { if (!it || !BASES[it.b].wd) return 0; let l = 0; for (const a of it.mods || []) if (AFX[a.a]?.k === 'wlocal') l += a.v; if (it.um?.wlocal) l += it.um.wlocal; return 9 * Math.pow(1.0322, it.il) * BASES[it.b].wd * IT.weaponF(it) * (1 + l / 100); };

// what a weapon is worth to spells and to the dead: they grow with it as well
const weaponPow = it => { if (!it) return 1; let l = it.um?.wlocal || 0; for (const a of it.mods || []) if (AFX[a.a]?.k === 'wlocal') l += a.v; return Math.pow(1.0322, it.il * .7) * IT.weaponF(it) * (1 + .6 * l / 100); };

const socketCount = h => h.tree.filter(i => TREE[i].t === 'socket').length;
// jewel sockets fill in the order you reached them; the heart takes the notables of that district which you do not hold already
const heartNodes = (h, slot) => { const k = h.tree.filter(i => TREE[i].t === 'socket')[+slot[1] - 1]; return k == null ? [] : TREE.filter(n => n.t === 'notable' && n.s === TREE[k].s && !h.tree.includes(n.id)).map(n => n.id); };
const treePoints = h => 2 + h.lvl + (h.bonusPts || 0) - (h.tree.length - 1);
const supSlots = (h, slot) => { const n = 2 + SUPL.filter(l => h.lvl >= l).length; return slot === 'main' ? n : Math.max(1, n - 1); };
// a class may bring in its rite or its crew later than level 1: CLASSES[x].on
const later = (h, k) => h.lvl < (CLASSES[h.cls].on?.[k] || 0);
const crewSlots = h => later(h, 'crew') ? 0 : CREWL.filter(l => h.lvl >= l).length, knackSlots = h => KNACKL.filter(l => h.lvl >= l).length;
const gemRank = n => n < 2 ? 0 : n < 4 ? 1 : n < 7 ? 2 : n < 11 ? 3 : n < 16 ? 4 : 5;
const gemLevel = (h, id) => 1 + Math.min(14, Math.floor(depthOf(h.lvl) / 5)) + gemRank(h.gems[id] || 0);

function collect(h, extra) {
  const S = newS();
  addM(S, { life: 62 + depthOf(h.lvl) * 7, critm: 50, expP: 14, evasion: 10 + depthOf(h.lvl) * 2, wardrate: 38, crit: 0 });
  addM(S, CLASSES[h.cls].m);
  for (const i of h.tree) addM(S, TREE[i].m); for (const m of TR.mods(h)) addM(S, m);
  const js = socketCount(h);
  for (const s in h.gear) {
    const it = h.gear[s]; if (!it) continue; if (s[0] === 'j' && +s[1] > js) continue; addM(S, itemMods(it));
    if (s[0] === 'j' && it.um?.k_heart) for (const i of heartNodes(h, s)) addM(S, TREE[i].m);
  }
  if (h.asc) for (const i of h.asc.nodes) addM(S, ASC[h.cls][h.asc.id].nodes[i][1]);
  if (S.k_bothasc && h.asc) for (const n of ASC[h.cls][1 - h.asc.id].nodes) addM(S, n[1]);
  if (h.skills.aura) { const a = AURAS[h.skills.aura], l = gemLevel(h, h.skills.aura) - 1; for (const k in a.m) addM(S, { [k]: a.m[k][0] + a.m[k][1] * l }); S.mana -= a.res; }
  for (const m of extra || []) addM(S, m);
  return TR.stats(S);
}
function derive(h, S, map) {
  const D = { S };
  D.life = Math.max(1, Math.round(S.life * (1 + S.inc_life / 100) * S.more_life));
  D.ward = Math.max(0, Math.round(S.ward * (1 + S.inc_ward / 100) * S.more_ward));
  D.armour = S.armour * (1 + S.inc_def / 100); D.evasion = S.f_noeva ? 0 : S.evasion * (1 + S.inc_def / 100);
  if (S.f_ci) { D.ward += Math.max(0, D.life - 1); D.life = 1; }
  D.mana = Math.max(2, 4 + S.mana); D.draw = clamp(5 + S.draw, 2, 9);
  const tier = map ? map.tier : h.maxTier || 1, pen = -Math.min(60, (tier - 1) * 4) + (map ? map.m.p_res || 0 : 0);
  D.res = {}; const mx = Math.min(90, 75 + S.res_max);
  for (const t of ['fire', 'cold', 'light', 'void']) D.res[t] = Math.min(mx, S['res_' + t] + pen + 20);
  D.cap = 2 + S.cap + (S.f_named ? (h.lvl >= 14) + (h.lvl >= 34) : 0); D.mom = Math.max(3, 6 - S.haste);
  if (S.f_wardspell) S.inc_spell += Math.min(200, D.ward / 6);
  if (S.f_armdmg) S.inc_attack += D.armour / 25;
  if (S.f_evacrit) S.crit += D.evasion / 20;
  D.wd = weaponDmg(h.gear.weapon) || 4 + h.lvl * .3; D.wp = weaponPow(h.gear.weapon);
  return D;
}

// one poison takes this share of the hit every turn it lasts. There is no limit to how many a monster can carry
const POIS = .2;
// ================= skill instances =================
const supFits = (sup, sk) => { const s = SUPPORTS[sup]; return !(s.no || []).some(t => sk.tags.includes(t)) && (!s.need || s.need.some(t => sk.tags.includes(t))) && (!s.ty || s.ty === sk.ty) && (!s.shapes || s.shapes.includes(sk.shape)) && (!s.shrink || (sk.rad || 0) > (sk.shape === 'front' ? 1 : 0)); };
function buildSkill(h, D, id, sups, slot, bonusLvl = 0) {
  const sk = SKILLS[id], S = Object.assign({}, D.S), minion = sk.tags.includes('minion');
  sups = (sups || []).filter(x => x && supFits(x, sk));
  for (const s of sups) { const l = gemLevel(h, s) - 1; const m = {}; for (const k in SUPPORTS[s].m) { const v = SUPPORTS[s].m[k]; m[k] = Math.abs(v) > 5 && v > 0 ? v * (1 + l * .025) : v; } addM(S, m); }
  if (sk.ail) for (const k in sk.ail) S[k] += sk.ail[k]; TR.skill(S);
  const lvl = gemLevel(h, id) + S.lvl_all + S['lvl_' + sk.ty] + (minion ? S.lvl_minion : 0) + bonusLvl;
  const I = { id, slot, sk, S, lvl, tags: sk.tags, sups, minion, attack: sk.tags.includes('attack'), kind: 'skill' };
  let base = I.attack ? D.wd * sk.mult * Math.pow(1.05, lvl - 1) : sk.base * Math.pow(1.05, lvl - 1) * D.wp;
  const flatLvl = 1; const parts = { phys: 0, fire: 0, cold: 0, light: 0, void: 0 };
  parts[sk.ty] += base;
  if (minion && S.f_minweapon) parts[sk.ty] += D.wd * .5;
  const eff = (sk.dot ? .4 : I.attack ? sk.mult : 1) * flatLvl * (minion ? .8 : 1);
  for (const t of TYPES) parts[t] += S['add_' + t] * eff;
  const tot = TYPES.reduce((a, t) => a + parts[t], 0);
  for (const t of ['fire', 'cold', 'light', 'void']) parts[t] += tot * S['gain_' + t] / 100;
  if (S.f_allvoid) { parts.void = TYPES.reduce((a, t) => a + parts[t], 0); for (const t of TYPES) if (t !== 'void') parts[t] = 0; }
  let inc = S.inc_dmg, more = S.more_dmg * (1 + (S['sp_' + id] || 0) / 100); if (S['sr_' + id]) I.sk = { ...sk, rng: sk.rng + S['sr_' + id] }; if (S.f_named && !minion && !I.attack) { inc += S.inc_minion; more *= S.more_minion * 1.3; } if (S.f_alone && slot === 'main') more *= 1.2; if (sk.shape === 'all') more *= Math.max(.5, 1 + .12 * S.rad);
  for (const t of sk.tags) if (('inc_' + t) in S && t !== 'dot' && !(minion && t === 'spell')) { inc += S['inc_' + t]; more *= S['more_' + t]; }
  I.raw = {};                       // before hit/dot split
  I.total = 0;
  for (const t of TYPES) { I.raw[t] = parts[t] * (1 + (inc + S['inc_' + t]) / 100) * more * S['more_' + t]; I.total += I.raw[t]; }
  I.dotMul = (1 + S.inc_dot / 100) * S.more_dot; I.ail = 1 + S.inc_ail / 100; I.dur = 3 + S.ailT;
  I.critC = S.f_nocrit ? 0 : clamp((5 + (sk.critb || 0) + S.critb) * (1 + S.crit / 100), 0, 100); if (S.f_lucky) I.critC = 100 - Math.pow(100 - I.critC, 2) / 100; I.critM = 1.5 + (S.critm - 50) / 100;
  I.cost = Math.max(0, sk.cost + S.cost); I.copies = (slot === 'main' ? minion ? 4 : 5 : slot === 'second' ? SKILLS[h.skills.main.id].tags.includes('minion') ? 4 : 3 : 1) + (slot === 'grant' ? 0 : S.copies) + (slot === 'second' ? S.cd_two : 0); if (S.f_alone && slot === 'second') I.copies = 0;
  I.rad = Math.max(sk.shape === 'front' ? 1 : 0, (sk.rad || 0) + (sk.tags.includes('area') && sk.shape !== 'all' ? S.rad : 0));
  I.proj = (sk.proj || 0) + (sk.tags.includes('proj') ? S.proj : 0); I.chain = (sk.chain || 0) + (sk.tags.includes('chain') || sk.tags.includes('proj') ? S.chain : 0);
  if (S.f_oneeel && sk.shape === 'proj') { const k = I.proj * .6; for (const t of TYPES) I.raw[t] *= k; I.total *= k; I.proj = 1; I.chain = 0; }
  if (sk.gainL) { const k = 1 + .15 * (I.proj + I.chain); for (const t of TYPES) I.raw[t] *= k; I.total *= k; I.proj = I.chain = 0; }
  I.echo = Math.min(3, S.echo); I.ramp = (sk.ramp || 0) + S.ramp; I.leech = (sk.leech || 0) + S.leech;
  return I;
}
function buildAll(h, extra, map) {
  const S = collect(h, extra), D = derive(h, S, map), K = {};
  for (const slot of ['main', 'second']) { const s = h.skills[slot]; if (s?.id) { const own = s.s.slice(0, supSlots(h, slot)); K[slot] = buildSkill(h, D, s.id, slot === 'second' && S.k_share ? [...new Set([...own, ...h.skills.main.s.slice(0, supSlots(h, 'main'))])] : own, slot, slot === 'second' ? S.cd_lvl2 : 0); D.cap += K[slot].S.cap - S.cap; } }
  for (const g in h.gear) { const it = h.gear[g]; if (it && it.u != null && UNIQ[it.u].grant) K.grant = buildSkill(h, D, UNIQ[it.u].grant, [], 'grant', 2); }
  const r = later(h, 'rite') ? null : h.skills.rite; if (r) { const q = RITES[r], l = gemLevel(h, r) - 1; K.rite = { id: r, kind: 'rite', slot: 'rite', sk: q, a: (q.a + q.up * l) * (1 + (S.cd_ritep + (S['rp_' + r] || 0)) / 100), cost: S.f_riteFree ? 0 : q.cost, copies: 2 + S.cd_rites }; }
  const from = KIT[h.cls].from || {}; for (const k of ['second', 'rite']) if (K[k] && h.lvl < (from[k] || 0)) K[k].copies = 0; /* what a new character's deck still leaves out, by level */ (h.skills.crew || []).slice(0, crewSlots(h)).forEach((id, i) => { const q = CREW[id]; if (!q) return; const l = gemLevel(h, id) - 1; K['c' + i] = { id, kind: 'crew', slot: 'c' + i, sk: q, cost: id === 'rod' && S.f_rodtwin ? 0 : q.cost, copies: h.lvl < (from['c' + i] || 0) ? 0 : 2, pct: q.pct * (1 + .05 * l) * (1 + (S['cp_' + id] || 0) / 100), a: q.a ? q.a * (1 + .05 * l) * (1 + (S['cp_' + id] || 0) / 100) : 0, tags: [] }; });
  D.kn = (h.skills.kn || []).slice(0, knackSlots(h)).filter(id => KNACKS[id]).map(id => ({ id, ...KNACKS[id], a: (KNACKS[id].a || 0) * (1 + .05 * (gemLevel(h, id) - 1)) * (1 + (S['kp_' + id] || 0) / 100) }));
  D.cap = clamp(D.cap, 1, 6); if (K.rite && [K.main, K.second].some(I => I?.id === 'bonechoir')) K.rite.copies += 2; D.K = K; TR.build(D); return D;
}

// rough numbers for the character sheet and item comparison
function estHit(I) { const c = I.critC / 100, crit = c * I.critM + (1 - c) * (I.S.f_critonly ? .6 : 1); return I.sk.dot ? I.total * I.dotMul * I.dur : I.total * crit * (I.S.f_frzcrit && !I.S.f_nocrit && I.critC < 100 ? 1 + Math.min(.6, I.S.freezeC / 100) * (I.critM - 1) * (1 - I.critC / 100) * .7 : 1); }
const HEAT = n => { let d = 1, t = 0; for (let i = 0; i < n; i++) { t += d; if (i < 3) d *= 1.25; } return t / n; }; // average heat of a burn over its life
function estAil(I, n = 1) { // n: how many times a turn it lands. Only the strongest burn and bleed count, so more casts add little
  const c = k => clamp(I.S[k] / 100, 0, 1), m = Math.max(1, n); let d = 0;
  d += (I.raw.fire + (I.S.f_coldburn ? I.raw.cold : 0)) * .2 * HEAT(I.dur) * c('burnC') * I.dur * (I.S.f_burnstack ? 1.6 / Math.max(1, m / 3) : .8 / m); d += (I.raw.phys + I.raw.void) * POIS * c('poisonC') * I.dur; d += I.raw.phys * .22 * c('bleedC') * I.dur * .8 / m;
  return d * I.dotMul * I.ail * (I.S.f_alldot ? 1 + 1 / I.dur : 1);
}
const RADN = [1, 3.2, 5, 9, 13, 18];
function estTargets(I) {
  const s = I.sk.shape;
  return s === 'blast' ? RADN[Math.min(5, I.rad)] * .72 : s === 'front' ? 3.6 * Math.min(4, I.rad) * .9 : s === 'random' ? (I.proj + I.chain * Math.ceil(I.proj / 3) * .6) * .8 * (1 + I.rad * .5) : s === 'proj' ? Math.min(I.proj * .85, 9) + Math.min(6, I.chain * Math.ceil(I.proj / 2) * .5) :
    s === 'chain' ? 1 + I.chain * .75 : s === 'all' ? 10 : s === 'row' ? 3.6 * (1 + I.rad * 1.4) : s === 'column' ? 2.6 * (1 + I.rad * 1.2 + Math.min(4, I.proj) * .5) + I.chain * .6 : s === 'sweep' ? 2.4 + I.rad * 2 : s === 'single' ? 1 + I.chain * .6 + (I.proj || 0) * .5 : 1;
}
// rough worth of rules the numbers above cannot see
const FLAGW = { f_oneeel: 1.05, f_bill: 1.12, f_stairs: 1.1, f_moth: 1.15, f_dark: 1.08, f_nape: 1.08, f_cloud: 1.1, f_allpass: 1.06, f_papers: 1.12, f_lightburn: 1.03, f_longcount: 1.05, f_thunderarc: 1.05, f_credit: 1.1, f_neck: 1.1, f_receipt: 1.08, f_settle: 1.06, f_kind: 1.07, f_shores: 1.15, f_wall: 1.06, f_tow: 1.05, f_hookfree: 1.06, f_interest: 1.12, f_stashpois: 1.05, f_firstname: 1.14, f_burial: 1.13, f_order: 1.2, f_inherit: 1.04, f_third: 1.2, f_last: 1.12, f_crowd: 1.12, f_stride: 1.08, f_bank: 1.06, f_crittick: 1.06, f_expburn: 1.04, f_riposte: 1.05, f_dodgemom: 1.05, k_coat: 1.3, k_twice: 1.45, k_shoes: 1.15, k_pair: 1.35, k_bell: 1.3 };
function power(h, extra) {
  IT.inkShare = (h.skills.main.ink || []).filter(Boolean).length / 5; const D = buildAll(h, extra), S = D.S; let single = 0, clear = 0;
  const one = (I, w) => {
    if (!I) return; const casts = Math.min(D.mana / Math.max(.5, I.cost), I.copies * .55); let d = (estHit(I) + estAil(I, casts)) * (1 + I.echo) * (1 + I.ramp * .01 * clamp(casts * .9 + .8, 1.5, 5)) * (1 + (I.S.pen || 0) * .008) * (1 + (I.S.hexhit || 0) * .008) * (1 + Math.min(50, I.S.shockC) * .003);
    if (I.sk.aftershock) d *= 1.5; if (I.S.f_overkill) d *= 1.06;
    let t = estTargets(I), sh = 1;
    if (I.minion) { d *= 1; t = I.sk.mhits; const n = D.cap; single += w * d * n * 1.35; clear += w * d * n * 1.35 * Math.sqrt(t) * 1.4 * (1 + S.expC / 100 * .8); return; }
    if (I.sk.shape === 'proj' || I.sk.shape === 'random') sh = 1 + (I.proj - 1) * .4; if (I.S.f_selfchain) sh += Math.min(8, I.chain * (I.sk.shape === 'proj' ? 2 : 1)) * .25;
    const plays = Math.min(D.mana / Math.max(.5, I.cost), I.copies * .55) * w; single += d * sh * plays; clear += d * Math.pow(t, .75) * plays * (1 + Math.min(60, I.S.expC) / 100 * .8) * (I.S.cull ? 1.08 : 1);
  };
  one(D.K.main, 1); one(D.K.second, .35); one(D.K.grant, .15);
  let fl = 1; if (S.f_lowlife) fl *= 1.15; if (S.f_fulllife) fl *= 1.15; if (S.f_firsttwice) fl *= 1.2; if (S.f_momx) fl *= 1.12; if (S.f_bossdmg) fl *= 1.12; const M0 = D.K.main; if (S.f_burnspread && M0?.S.burnC > 20 && M0.raw.fire) fl *= 1.1; if (S.f_poisonspread && (M0?.sk.dot || M0?.S.poisonC > 20)) fl *= 1.1; if (S.f_blood) fl *= 1.06; if (S.f_minstrike && D.K.main?.minion) fl *= 1.2;
  for (const k in FLAGW) if (S[k]) fl *= FLAGW[k]; fl *= (1 + S.lightN * .006) * (1 + S.lightP * .0003) * (1 + S.debtMax * .002) * (1 + S.bumpP * .0015 + S.shoveN * .04 + S.slateK * .006) * (1 + S.stashN * .1) * (1 + S.blind * .003) * (1 + S.hideT * .02); if (S.f_sac) fl *= D.K.main?.minion ? .4 : 1.12; if (S.f_crittick && S.f_nocrit) fl /= FLAGW.f_crittick;
  fl *= (1 + S.haste * .06) * (1 + (D.draw - 5) * .06);
  fl *= IT.worth(S, D) * TR.worth(S, D);
  const tier = h.maxTier || 1, md = monDmg(tier), red = armourRed(D.armour, md), res = (D.res.fire + D.res.cold + D.res.light + D.res.void) / 400;
  const ev = evaC(D.evasion, tier), phys = 1 - red, el = (1 - res) * (S.f_armourall ? 1 - red : 1), taken = (phys * .55 + el * .45) * (1 - ev) * (1 - Math.min(.6, S.block / 100)) * S.more_taken * (S.f_chill ? .82 : 1) * (D.K.main?.minion ? 1 - Math.min(.48, D.cap * .08) : 1);
  const tough = (D.life * (1 + S.regen * .02 + Math.min(20, (D.K.main?.leech || 0)) * .015 + (S.f_momheal ? .12 : 0) + (S.f_dotlife ? .1 : 0) + (S.f_overleech ? .12 : 0) + (S.f_nohit ? .1 : 0) + (S.k_berth ? 1 : 0) + S.slateP * .005) + D.ward * (1 + S.wardrate / 60 + (S.f_momheal ? .12 : 0) + (S.f_wardlife ? .12 : 0) + (S.f_minward && D.K.main?.minion ? .3 : 0)) + S.lok * 3 + IT.toughAdd(S, D)) / Math.max(.05, taken * IT.tough(S, D) * TR.tough(S));
  const raw = Math.sqrt(single * clear) * fl; return { single: single * fl, clear: clear * fl, raw, dmg: honest(h.cls, raw), tough, D };
}
// what the figure above really deals in a turn of a fight, fitted to 405 measured characters of tiers 3 to 16 (studio/balance/might.js, mightfit.py): half of them within 1.23 times, nine in ten within 1.66. Choices between things (items, stones) still use raw, whose order is the same
const HONEST = { pyre: 10.3, storm: 11.09, reaver: 10.44, stalker: 10.4, binder: 10.16 }, honest = (cls, raw) => { const x = Math.log(Math.max(1, raw)) - 11; return Math.exp((x < 20 ? .876 * x - .0218 * x * x : 0) + (HONEST[cls] ?? 10.4)); };
const ARMK = 3, armourRed = (a, d) => Math.min(.85, a / (a + ARMK * Math.max(1, d)));
const evaC = (e, tier) => Math.min(.5, e / (e + 95 * Math.pow(1.2, tier)));
const steps = (t, a) => { let v = 1, i = 1; for (const [to, g] of a) while (i < Math.min(t, to)) { v *= Math.pow(g, Math.min(1, t - i)); i++; } return v; };
// one ordinary monster's life and blow by tier, read from CURVE in items_data.js and joined by even growth
const onCurve = (V, t) => { const K = Object.keys(V).filter(k => +k).map(Number), z = K[K.length - 1]; if (t >= z) return V[z] * Math.pow(V.past, t - z); let i = 0; while (K[i + 1] < t) i++; return V[K[i]] * Math.pow(V[K[i + 1]] / V[K[i]], (t - K[i]) / (K[i + 1] - K[i])); };
const monLife = t => onCurve(CURVE.life, t);
const monDmg = t => onCurve(CURVE.dmg, t);
const monLvl = t => 2 + t * 4.3;
const xpNeed = l => Math.round(mapsFor(l) * mapXp(usualTier(l))); // the pace of levels is set in tree_data.js

// ================= items =================
let UID = Date.now() % 1e9; const nextId = () => ++UID;
const rollVal = (a, t) => IT.rollVal(a, t);
const kindOf = it => BASES[it.b].kind;
const rollMod = it => IT.rollMod(it);
function rollRare(it, x) { IT.rollRare(it, x); it.n = rareName(it); }
const rareName = it => pick(RN1) + ' ' + pick(RN2[kindOf(it)] || RN2.x);
const RN1 = ['Barnacle', 'Brine', 'Tallow', 'Gannet', 'Limpet', 'Widow', 'Fathom', 'Kelp', 'Orphan', 'Bilge', 'Lantern', 'Pilchard', 'Sexton', 'Drift', 'Shoal', 'Tar', 'Wick', 'Gull', 'Ballast', 'Marrow', 'Hemp', 'Flotsam', 'Magpie', 'Sunday'];
const RN2 = { weapon: ['Kiss', 'Verdict', 'Farewell', 'Hook', 'Splinter', 'Apology'], off: ['Door', 'Shutter', 'Promise', 'Bulkhead'], helm: ['Thought', 'Lid', 'Brow', 'Vigil'], chest: ['Hull', 'Coat', 'Rib', 'Sail'], gloves: ['Handshake', 'Grip', 'Claim', 'Fingers'], boots: ['Errand', 'Wade', 'Tread', 'Leaving'], belt: ['Hitch', 'Rope', 'Tether', 'Coil'], amulet: ['Keepsake', 'Locket', 'Token', 'Throat'], ring: ['Band', 'Loop', 'Promise', 'Knot'], jewel: ['Eye', 'Bead', 'Shard', 'Glint'], x: ['Salvage'] };
// who had a unique before you: always the same line for the same item
const lastLine = it => LASTS[it.id % LASTS.length].replace(/\{n\}/g, NAMES[Math.floor(it.id / 7) % NAMES.length]).replace(/([^.] )The (?=[A-Z])/g, '$1the ').replace(/^\w/, m => m.toUpperCase());
// r: 2 a Found item, 3 a Named one. o: {kind or b (which base), u (which Named), h (the hero it falls for), B (or the build it leans to), luck, n (this many lines)}
function makeItem(il, r, o = {}) {
  il = Math.max(1, Math.round(il));
  if (r === 3) {
    const ok = UNIQ.filter(u => u.il <= il && (!o.kind || BASES[u.b].kind === o.kind)); const u = o.u != null ? UNIQ[o.u] : ok.length ? wpick(ok, uniqW) : null;
    if (u) { const it = { id: ++UID, b: u.b, il, r: 3, u: u.i, n: u.n, um: {} }; for (const k in u.m) it.um[k] = Array.isArray(u.m[k]) ? Math.round(u.m[k][0] + R() * (u.m[k][1] - u.m[k][0])) : u.m[k]; return it; }
  }
  const yours = !!o.h, x = IT.forHero(o.h || null, { luck: Math.min(2, o.luck || 0), n: o.n }); if (o.B) x.B = o.B;
  let b = o.b != null ? BASES[o.b] : null;
  if (!b) { const kind = o.kind || wpick(['weapon', 'off', 'helm', 'chest', 'gloves', 'boots', 'belt', 'amulet', 'ring', 'jewel'], k => ({ weapon: 13, off: 9, amulet: 8, ring: 13, jewel: o.h && !socketCount(o.h) ? 0 : 9 }[k] ?? 10)), P = BASES.filter(b => b.kind === kind), Y = yours ? P.filter(b => IT.fitsBase(o.h, b)) : P; b = pick(Y.length ? Y : P); }
  const it = IT.birth({ id: ++UID, b: b.i, il, r: 2, mods: [], n: b.n }); rollRare(it, x);
  if (o.h && il >= LOOT.trade.il && R() < LOOT.trade.p) IT.tradeOn(it, o.h.cls); return it;
}
// o: {h: the hero, whose build an ember leans to, i: the line a Rising Ember raises}
const canCraft = (it, c, o) => IT.canCraft(it, c, o || {}), craft = (it, c, o) => IT.craft(it, c, o || {});

// ================= hero =================
// The generation of saves. A character made under a lower number belongs to a game that is gone: it is never loaded, only remembered (studio/front/RESET.md).
// To start everybody afresh again, raise this by one and rewrite the sheet in front.js (NEWS). Nothing else, and no database rule, has to change
const SAVE_GEN = 5;
function newHero(cls) {
  const C = CLASSES[cls], h = {
    v: 2, gen: SAVE_GEN, cls, lvl: 1, xp: 0, tree: [TREE_START[cls]], moor: {}, tv: TREE_V, asc: null, ascPts: 0, gear: {}, bag: [], gems: {}, skills: { main: { id: C.main, s: [C.sup[0], C.sup[1], null, null, null] }, second: { id: C.second, s: [C.sup[2], null, null, null] }, rite: C.rite, aura: null, crew: [KIT[cls].crew[0], null, null], kn: [null, null, null, null, null] },
    cur: { flux: 1, graft: 0, zenith: 0, hollow: 0 }, chest: null, named: null, named1: 0, dry: 0, dust: 0, done: {}, nodes: {}, atlas: [], keys: {}, maxTier: 1, depth: 0, bonusPts: 0, filt: 1, st: { kills: 0, maps: 0, best: 0, deaths: 0 }, at: 0
  };
  for (const g of [C.main, C.second, C.rite, C.aura, KIT[cls].crew[0], ...C.sup]) if (!Object.values(C.gift || {}).includes(g)) h.gems[g] = 1;
  const w = { pyre: 'Driftwood Wand', storm: 'Driftwood Wand', reaver: 'Grave Axe', stalker: 'Rot Knife', binder: 'Bone Sceptre' }[cls];
  const own = (b, n) => { const it = makeItem(2, 2, { b: BASES.findIndex(x => x.n === b), n }); it.n = b; delete it.make; return it; }; h.gear.weapon = own(w, 1); h.gear.chest = own({ reaver: 'Plate', stalker: 'Leathers' }[cls] || 'Robe', 1); h.gear.weapon.mods = [{ a: 'wl', t: 8, v: 36 }];
  IT.migrate(h); if (typeof EG !== 'undefined') EG.migrate(h); return h;
}
// everything one level opens for this character, as things with a picture and a name: k is what sort of thing, id its picture where it has one. The moments (moments.js) and the end of a map both read this and nothing else
function opensAt(h, lv) {
  const K = CLASSES[h.cls], on = K.on || {}, L = [{ k: 'point', n: 'A passive point', d: 'Spend it on the tree.' }], g = K.gift?.[lv], S = h.skills, had = g && h.gems[g] && !h.gifts?.includes(g);
  if (KIT[h.cls].from?.second === lv) L.unshift({ k: 'card', id: S.second.id, n: gemOf(S.second.id).n, d: 'Your second card joins your deck.' }); if (on.rite === lv) L.unshift({ k: 'rite', id: S.rite, n: gemOf(S.rite).n, d: 'Your rite joins your deck.' });
  if (Array.isArray(on.crate) && on.crate.includes(lv)) L.unshift({ k: 'sig', n: on.crate[0] === lv ? 'The crate' : 'A second crate', d: on.crate[0] === lv ? K.sig.d : 'Hide two cards at once.' });
  if (g && !had) { const G = gemOf(g), k = CREW[g] ? 'crew' : KNACKS[g] ? 'knack' : RITES[g] ? 'rite' : 'card'; L.unshift({ k, id: g, n: G.n, d: SKILLS[g] ? `A new card. Put it ${SKILLS[g].lays ? 'in your main place, or your second,' : 'in your second place'} on the Skills page when you like.` : k === 'rite' && S.rite !== g ? `You can take it in place of ${gemOf(S.rite).n} on the Skills page.` : k === 'crew' ? 'Joins your crew. In your deck from now on.' : k === 'rite' ? 'In your deck from now on.' : 'A knack. It goes off by itself.', use: SKILLS[g] || k === 'rite' && S.rite !== g ? 1 : 0 }); }
  if (K.learn?.[lv]) { const [a, ...b] = K.learn[lv].split('. '); L.unshift({ k: 'learn', id: null, n: a.replace(/ now$/, ''), d: b.join('. ') }); }
  const nc = l => l < (on.crew || 0) ? 0 : CREWL.filter(x => l >= x).length; if (nc(lv) > nc(lv - 1) && !CREW[g]) { const m = nc(lv - 1) ? null : S.crew?.[0]; L.splice(L.length - 1, 0, m ? { k: 'crew', id: m, n: gemOf(m).n, d: 'Your first crew. In your deck from now on.' } : { k: 'place', n: 'Room for one more crew', d: 'Choose who on the Skills page.', use: 1 }); }
  if (KNACKL.includes(lv) && !KNACKS[g]) L.splice(L.length - 1, 0, { k: 'place', n: 'Room for one more knack', d: 'Choose it on the Skills page.', use: 1 }); if (SUPL.includes(lv)) L.splice(L.length - 1, 0, { k: 'place', n: 'One more support socket', d: 'On your main card and your second.', use: 1 }); return L;
}
function gainXp(h, x) { h.xp += x; let up = 0; while (h.lvl < 100 && h.xp >= xpNeed(h.lvl)) { h.xp -= xpNeed(h.lvl); h.lvl++; up++; h.opened = [...(h.opened || []), ...opensAt(h, h.lvl).map(o => ({ ...o, lv: h.lvl }))]; const g = CLASSES[h.cls].gift?.[h.lvl]; if (g && !h.gems[g]) { h.gems[g] = 1; const k = h.skills.kn, i = k.indexOf(null); if (KNACKS[g] && i >= 0 && !k.includes(g)) k[i] = g; if (CREW[g]) { const c = h.skills.crew, j = c.indexOf(null); if (j >= 0 && !c.includes(g)) c[j] = g; } } } if (h.lvl >= 100) h.xp = 0; return up; }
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
  // the three newer bosses take one place a tier from their first one on, two from tier 9
  const first = { 10: 5, 11: 4, 12: 6 }; let k = 0; for (let t = 4; t <= 16; t++) for (let j = 0; j < (t < 9 ? 1 : 2); j++) { const ok = Object.keys(first).map(Number).filter(b => first[b] <= t); N[(t - 1) * 3 + (t * 2 + Math.floor(t / 3) + 2 + j) % 3].boss = ok[k++ % ok.length]; }
  return N;
})();
const DEEPBOSS = [0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 12]; // who waits at the bottom of each Fathom, in turn
const ATL = Object.fromEntries(ATLAS.map(n => [n.id, n]));
const isOpen = (h, id) => { const n = ATL[id]; if (id === 'tide') return ['g0', 'g1', 'g2'].every(g => h.done[g]); return n.tier === 1 || !!h.done[id] || n.adj.some(a => h.done[a] && ATL[a].tier <= n.tier); };
const atlasPts = h => Object.keys(h.done).length - h.atlas.reduce((a, k) => { const [c, i] = k.split('.'); return a + ATLASP[c].nodes[i][3]; }, 0);
const atlasSum = h => { const o = {}; for (const k of h.atlas) { const [c, i] = k.split('.'), m = ATLASP[c].nodes[i][2]; for (const q in m) o[q] = (o[q] || 0) + m[q]; } return o; };
function rollMapMods(n) { const ids = shuffle(MAPMOD.map((_, i) => i)); return ids.slice(0, n); }
function mapInfo(h, id, danger, modIds) {
  const n = id === 'abyss' ? { id, tier: 17 + h.depth, n: 'Fathom ' + (h.depth + 1), bio: h.depth % 6, boss: DEEPBOSS[h.depth % DEEPBOSS.length] } : ATL[id], m = {}; let q = 0;
  for (const i of modIds) { const M = MAPMOD[i]; for (const k in M[1]) m[k] = (m[k] || 0) + M[1][k]; q += M[2]; }
  return { id, ep: id === 'abyss' ? FATHOMS[h.depth % FATHOMS.length] : EPI[n.i], tier: n.tier, n: n.n, bio: n.bio, boss: n.boss, g: n.g || 0, m, danger, modIds, iiq: q, iir: q * 1.2 + danger * 15 };
}

// ================= combat =================
// no ordinary blow takes everything: past 45% of your whole life and ward, only a third of the rest counts (past 60% for a rare)
// the life an ordinary character of this tier has. What the world does to you is a share of this, not of your own
const usualLife = C => onCurve(CURVE.pool, C.map.tier) * .78;
// the biggest blows are softened, measured against the life somebody of that tier usually has, never against your own: life you carry beyond it is yours, and life you lack is missed
const softBlow = (C, d, e) => { const cap = (e?.graze ? HOLD.scrape : e?.boss ? HOLD.boss : e && e.r > 1 ? HOLD.rare : HOLD.soft) * onCurve(CURVE.pool, C.map.tier); return d > cap ? e?.graze ? cap : cap + (d - cap) / 3 : d; }; /* what catches you in passing never does more than that */
// a boss reels when a turn or two takes this share of his life: his next blow lands at half, and until then he takes 30% more. Not before he has acted once, and each time it takes more
const FARSIGHT = ['archer', 'acolyte', 'whaler', 'netter', 'potter', 'leech'];
// a blow that lands beside you still catches you: graze, its share. firm: how much harder your next card hits after a blow has landed on you, touched: after a graze
const HOLD = { soft: .4, rare: .55, boss: .8, scrape: .22, graze: .35, firm: 30, slip: 25, most: 75 }; /* scrape, graze: what the ground shaking round a big one's blow does, at most and as a share of it. firm: percent on the next card for a blow taken braced. slip: the same for every blow you stepped out of. most: all of it together */
const STAG = { turn: .3, past: .25, bar: .24, more: 1.45, blow: .5 };
const D0RES = { fire: 1, cold: 1, light: 1, void: 1 }; // blows a resistance would have softened
class Combat {
  constructor(h, map) {
    this.h = IT.migrate(h); this.lvl0 = h.lvl; this.xp0 = h.xp / xpNeed(h.lvl); this.map = map; this.ap = eg(map) ? map.eg.sum : atlasSum(h); this.temp = []; this.boons = []; this.ev = []; this.ents = new Map(); this.eid = 0;
    this.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0)); this.turn = 0; this.portals = Math.max(1, (map.tier > 4 ? 2 : 3) + (map.m.p_rope || 0)); this.loot = []; this.salt = 0; this.bossLoot = []; this.cur = {}; this.newGems = []; this.kills = 0; this.xp = 0; this.over = null; this.me = { y: ROWS - 2, c: 3 }; this.grid[ROWS - 2][3] = -1; this.ter = null; this.offerRoad = null; this.free = 1; this.air = []; this.back = null; this.buffs = { war: 0, dmg: 0, eva: 0, mom: 0 };
    this.mom = 0; this.momT = 0; this.played = 0; this.dotsMe = []; this.minions = []; this.crew = []; this.kc = {}; this.swung = 0; this.swapped = 0; this.barrier = 0; this.flasks = [{ id: 'life', c: 30, max: 30 }, { id: 'tonic', c: 40, max: 40 }]; this.killedThisTurn = 0;
    this.got = { charts: [], lures: {}, letters: {}, glass: 0, keys: {}, kept: [] }; this.tolls = 0; this.tolling = 0; this.fog = null; this.offerFog = null; this.held = 0; this.seen = new Set();
    // class signatures: the lit cell, cards counted towards thunder, life owed, hidden cards, names not yet given
    this.light = null; this.lit = 0; this.count = 0; this.debt = 0; this.stash = []; this.roll = shuffle(NAMES.slice()); this.look = null;
    this.rebuild(); this.life = this.D.life; this.ward = this.D.ward; this.lp = lootPlan(this.S, map, this.ap);
    this.planWaves(); this.deck = []; this.disc = []; this.hand = []; this.spent = []; this.makeDeck();
    if (!this.map.eg?.clock) WORLD.build(this); else this.nextWave(); this.startTurn();
  }
  rebuild() {
    const m = this.map.m, ex = [...this.temp]; if (m.p_draw) ex.push({ draw: m.p_draw }); if (m.p_mana) ex.push({ mana: m.p_mana }); if (m.p_haste) ex.push({ haste: -m.p_haste }); if (this.ap.haste) ex.push({ haste: this.ap.haste }); if (this.ap.iiq || this.ap.iir) ex.push({ iiq: this.ap.iiq || 0, iir: this.ap.iir || 0 });
    const old = this.D; this.D = buildAll(this.h, ex, this.map); this.K = this.D.K; this.S = this.D.S;
    if (old) { this.life = Math.min(this.D.life, this.life + Math.max(0, this.D.life - old.life)); }
  }
  // never offer a blessing the deck cannot use
  boonFits(m) { const M = this.K.main, L = [M, this.K.second].filter(I => I?.kind === 'skill' && I.copies), any = f => L.some(f), hits = I => !I.minion && !I.sk.dot; return m.cap ? any(I => I.minion) : m.proj ? any(I => !I.sk.gainL && !I.S.f_oneeel && ['proj', 'chain', 'random'].includes(I.sk.shape)) : m.rad ? any(I => I.sk.tags.includes('area') && !['all', 'summon', 'row', 'column'].includes(I.sk.shape)) : m.critb ? hits(M) && !M.S.f_nocrit : m.more_dot ? any(I => I.sk.dot || I.S.burnC > 20 || I.S.poisonC > 20 || I.S.bleedC > 20) : true; }
  makeDeck() { const d = []; for (const s in this.K) for (let i = 0; i < this.K[s].copies; i++) { const ink = this.h.skills[s]?.ink?.[i]; d.push(ink ? { s, u: ++this.eid, ink } : { s, u: ++this.eid }); } this.deck = shuffle(d); }
  addCopies() { }
  // ----- waves -----
  planWaves() {
    const t = this.map.tier, m = this.map.m, ap = this.ap, W = []; const n = 3 + (t > 5), size = () => Math.max(2, Math.round((packSize(t) + rng() * 1.2 - .1) * (1 + ((m.pack || 0) + (ap.pack || 0)) / 100)));
    for (let i = 0; i < n; i++) W.push({ k: 'pack', n: size() });
    const roll = c => R() * 100 < c, ins = w => W.splice(ri(1, W.length), 0, w), G = eg(this.map);
    if (this.map.open) { this.waves = [{ k: 'pack', n: 5 }]; this.wi = 0; this.queue = []; this.totalMon = 5; this.waveTurn = 0; return; } // who lies on an open shore is in open.js
    if (G) return G.planWaves(this, W, size, ins);
    if (t >= 2) {
      if (roll(18 + (ap.rift || 0))) ins({ k: 'rift', n: Math.round(size() * 1.3 * (1 + (ap.riftsize || 0) / 100)) }); if (ap.rift2 && roll(ap.rift2)) ins({ k: 'rift', n: Math.round(size() * 1.3 * (1 + (ap.riftsize || 0) / 100)) });
      if (roll(16 + (ap.vault || 0))) ins({ k: 'vault', n: Math.round(size() * .8) }); if (roll(10 + (ap.rival || 0))) ins({ k: 'rival', n: 2 });
      const sh = roll(18 + (ap.shrine || 0)); if (sh) W[ri(0, W.length - 1)].shrine = ri(0, SHRINES.length - 1); if (sh && ap.shrine2 && roll(ap.shrine2)) pick(W.filter(w => w.shrine == null)).shrine = ri(0, SHRINES.length - 1);
    }
    this.setWaves(W, 1);
  }
  setWaves(W, boss) {
    if (!this.map.gd) for (const w of W) if (w.k === 'pack' && !w.rift && !w.fog && !w.mk && R() < formShare) { const t = this.map.tier, L = FORMS.filter(f => t >= f.t + (f.bio.includes(this.map.bio) ? 0 : 2)); if (L.length) { w.form = wpick(L, f => (f.w || 1) * (f.bio.includes(this.map.bio) ? 3 : 1)); w.n = Math.round(w.n * (w.form.x || 1)); } }
    const b = W[Math.floor(W.length / 2)]; b.boon = 1; if (boss) W.push({ k: 'boss', n: 3 });
    this.waves = W; this.wi = -1; this.queue = []; this.totalMon = W.reduce((a, w) => a + w.n + (w.k === 'boss' || w.k === 'rival' ? 1 : 0), 0); this.waveTurn = 0;
  }
  nextWave() {
    if (this.wi >= this.waves.length - 1 || this.offerRoad || this.W) return false; if (this.waves[this.wi + 1].fork) { GROUND.offer(this, this.waves[this.wi + 1]); return true; } const w = this.waves[++this.wi], G = eg(this.map); this.waveTurn = 0; this.cleared = (this.cleared || 0) + 1; const B = BIOMES[this.map.bio];
    if (this.wi) GROUND.advance(this, w); else { GROUND.make(this, { calm: this.map.gd || this.map.tier < 2, bare: this.map.gd === 1, keep: [[this.me.y, this.me.c]] }); this.emit({ t: 'road', L: GROUND.view(this), first: 1, me: [this.me.y, this.me.c] }); }
    this.emit({ t: 'wave', k: w.k, i: this.wi, n: this.waves.length });
    if (w.shrine != null) this.shrineAt(w.shrine);
    if (w.boon && this.wi > 0) this.offerBoon(); else if (this.S.k_coat && this.wi > 0) this.bless();
    if (w.k === 'boss') this.spawnBoss(); this.openWave(w, 1); this.queue.push(...this.members(w));
    BOARD.pocket(this); this.fill(); IT.plan(this); return true;
  }
  shrineAt(i) { const s = SHRINES[i], f = 1 + (this.ap.shrinep || 0) / 100, m = {}; for (const k in s[1]) { if (Math.abs(s[1][k]) > 1) m[k] = s[1][k] * f; else { m[k] = s[1][k]; if (f > 1) m.more_dmg = 12; } } this.temp.push(m); this.emit({ t: 'shrine', n: s[0] }); this.rebuild();  }
  offerBoon() { this.offer = shuffle(BOONS.filter(b => this.boonFits(b[2]))).slice(0, 3); if (this.S.k_coat) { const O = this.offer; this.offer = null; for (const b of O) this.wearBoon(b); this.emit({ t: 'coat', n: O.map(b => b[0]).join(', ') }); } else this.emit({ t: 'boon' }); }
  // what else a pack brings when it is met: a rival, a bell, the Fog
  openWave(w, road) { const G = eg(this.map); if (!road && this.S.k_coat) this.bless(); if (!road && this.S.k_bell && !this.ending) { this.gainMana(this.D.mana); this.drawN(this.D.draw); this.emit({ t: 'keptbell', mana: this.mana }); } if (!road && w.shrine != null) this.shrineAt(w.shrine); if (w.k === 'rival') { if (w.who) G.spawnRival(this, w.who); else { this.add('brute', 2, { rival: 1 }); this.say('Rival', pick(RIVALS), 'rival'); } }
    if (w.k === 'bell') this.tolling = 1; if (w.fog) { this.offerFog = { step: 0, max: 5, n: w.fog }; this.emit({ t: 'fogoffer' }); } }
  // who is in a wave: [kind, rarity, the rest], not yet on the board
  members(w) {
    const G = eg(this.map), B = BIOMES[this.map.bio], out = [];
    // a new salvor's first three maps keep to the first nine
    const t = this.map.gd ? 1 : this.map.tier, here = monHere(this.map.bio, t), any = monAny(t), wt = k => MON[k].w, loose = () => R() < (t > 8 ? .7 : .8) ? wpick(here, wt) : wpick(any, wt), mem = w.form ? this.muster(w.form, here) : [], kinds = Array.from({ length: w.n }, (_, i) => mem[i] ? mem[i][0] : w.form?.fill ? pick(w.form.fill) : loose());
    // the newcomers are heavier than the first nine, so a place that has them takes a little life off everybody; a formation brings about as much life as a loose wave would
    const mean = L => L.reduce((a, k) => a + MON[k].hp * MON[k].w, 0) / L.reduce((a, k) => a + MON[k].w, 0), usual = (mean(B.mon) + mean(here)) / 2; let hpx = clamp(usual / mean(here), .8, 1); if (w.form && w.n) hpx = clamp(w.n / (w.form.x || 1) * usual / kinds.reduce((a, k) => a + MON[k].hp, 0), .7, 1.25);
    for (let i = 0; i < w.n; i++) { const ty = kinds[i], M = mem[i]; const f = 1 + ((this.map.m.rares || 0) + (this.ap.rares || 0)) / 100 + this.map.danger * .2; const x = R(); const lead = w.lead && !i ? 2 : 0; out.push([ty, Math.max(lead, M?.[3] || (x < .025 * f ? 2 : x < .13 * f ? 1 : 0)), { ...(w.prize && !i ? { prize: 1 } : {}), ...(w.ember ? { ember: 1 } : {}), rift: w.k === 'rift' || !!w.rift, fog: w.fog ? 1 : 0, vault: w.k === 'vault' && i === 0, ...(M ? { at: [M[1], M[2]] } : {}), ...(hpx !== 1 ? { hpx } : {}) }]); }
    if (w.carry) for (const c of w.carry) { const L = out, q = L.length ? pick(L) : null; if (q) (q[2].carry = q[2].carry || []).push(c); else G.give(this, c, { y: 0, c: 3 }); }
    return out;
  }
  // who stands where: rows of [kind, row, column, rarity]
  muster(F, here) {
    if (!F.guard) return F.m; const own = Object.keys(F.guard).filter(k => here.includes(k)), named = Object.keys(LEADERS), L = this.map.tier >= LEADT ? named : own.length ? own : ['brute'], who = pick(L);
    return [[who, F.m[0][1], F.m[0][2], 2], ...F.guard[who].map((k, i) => [k, ...F.at[i]])];
  }
  // no more than this stand on the board at once; the rest wait in the water
  roomFor() { const w = this.waves[this.wi]; return w?.form === undefined || !w.form?.m || w.form.m.length < 8 ? w?.k === 'rift' ? 8 : 7 : w.form.m.length; }
  fill() { let any = 0; while (this.queue.length && this.ents.size < this.roomFor()) { const [ty, r, o] = this.queue[0]; if (!this.add(ty, r, o, o.at)) break; this.queue.shift(); any++; } return any; }
  add(ty, r, o = {}, near) {
    let free = []; const maxR = o.rift || o.fog ? 3 : 2; for (let y = 0; y <= maxR; y++) for (let c = 0; c < COLS; c++) if (!this.grid[y][c]) free.push([y, c]);
    const clear = L => { const q = L.filter(p => Math.max(Math.abs(p[0] - this.me.y), Math.abs(p[1] - this.me.c)) > 1); return q.length ? q : L; }; free = clear(free);
    if (near) { free = []; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!this.grid[y][c]) free.push([y, c]); if (!o.risen && o.gen == null && !this.quietly) free = clear(free); free.sort((a, b) => Math.hypot(a[0] - near[0], a[1] - near[1]) - Math.hypot(b[0] - near[0], b[1] - near[1])); }
    if (!free.length) return null; const [y, c] = near ? free[0] : pick(free); const M = o.M || MON[ty], t = this.map.tier, m = this.map.m, mods = []; const nm = r === 1 ? 1 + (m.mtrait || 0) : r === 2 ? 2 + (this.map.danger > 1) + (t > 10) + (m.mtrait || 0) : 0; const pool = shuffle(Object.keys(MMOD).filter(k => !(k === 'stone' && (ty === 'crab' || t < 5) || k === 'mend' && t < 5))); for (const k of o.sure || []) { mods.push(k); pool.splice(pool.indexOf(k), 1); } for (let i = 0; i < nm; i++) mods.push(pool[i]);
    const hp = monLife(t) * M.hp * [1, 2.4, 5][r] * (1 + (m.mhp || 0) / 100) * (o.rival ? 1.9 : 1) * (o.hpx || 1) * (1 + this.map.danger * .12) * (.9 + R() * .2);
    const ent = { id: ++this.eid, ty, r, mods, y, c, w: 1, h: 1, hp, max: hp, dmg: monDmg(t) * M.dmg * [1, 1.3, 1.7][r] * (1 + (m.mdmg || 0) / 100) * (1 + this.map.danger * .06), sp: (M.sp || 1) + (mods.includes('swift') ? 1 : 0) + (m.msp || 0), rng: M.rng || 0, el: M.ty === 'elem' ? BIOMES[this.map.bio].ty : 'phys', res: this.baseRes(mods, M), burn: null, pois: [], bleed: null, shock: 0, shockT: 0, frz: 0, chill: 0, hex: 0, hexT: 0, veil: mods.includes('veil') ? 1 : 0, ...o }; delete ent.M; delete ent.sure; delete ent.at; delete ent.hpx; if (r === 2 && t >= LEADT && LEADERS[ty] && !o.risen && !this.led?.includes(ty)) { this.led = [...(this.led || []), ty]; ent.title = LEADERS[ty]; } if (o.rift && !this.map.eg?.clock) ent.left = 3; if (this.fog?.on && (this.fog.all || o.fog)) { const f = 1 + this.fog.grow * this.fog.turns / 100; ent.hp *= f; ent.max *= f; ent.dmg *= f; }
    if (o.wears) { if (['weapon', 'off'].includes(kindOf(o.wears))) ent.dmg *= LOOT.hits; else ent.hp = ent.max *= LOOT.holds; }
    if (ent.el === 'phys' && this.map.bio !== 4 && R() < .3) ent.el = BIOMES[this.map.bio].ty;
    if (ent.lead || FARSIGHT.includes(ty) || R() < .25) ent.eye = 1; this.ents.set(ent.id, ent); this.put(ent, 1); this.emit({ t: 'spawn', e: this.view(ent), ...(this.quietly ? { still: 1 } : {}) }); return ent;
  }
  baseRes(mods, M) { const m = this.map.m, r = {}; for (const t of TYPES) r[t] = (m['r_' + t] || 0) + (this.map.tier > 8 ? 8 : 0); const bt = BIOMES[this.map.bio].ty; r[bt] += 15; if (M.arm) r.phys += M.arm; if (mods.includes('stone')) r.phys += 40; if (mods.includes('warded')) for (const t of TYPES) if (t !== 'phys') r[t] += 30; return r; }
  spawnBoss() {
    const sp = this.map.eg?.spring ? SPRING[this.map.boss] : null, B = sp ? { ...BOSSES[this.map.boss], n: sp.n, say: sp.say } : BOSSES[this.map.boss], t = this.map.tier, m = this.map.m; for (const x of this.minions) if (!x.down && x.y < 2 && x.c > 1 && x.c < 5) this.fallMin(x); if (this.me.y < 2 && this.me.c > 1 && this.me.c < 5) { const q = []; for (let y = 2; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!this.grid[y][c]) q.push([y, c]); const [y, c] = q.sort((a, b) => Math.hypot(a[0] - this.me.y, a[1] - this.me.c) - Math.hypot(b[0] - this.me.y, b[1] - this.me.c))[0] || [ROWS - 1, 3]; this.emit({ t: 'step', y, c, path: [[y, c]], from: [this.me.y, this.me.c], haul: 1 }); BOARD.place(this, y, c); this.back = null; }
    for (const x of [...this.crew]) if (x.y < 2 && x.c > 1 && x.c < 5) CREWB.aside(this, x); this.air = this.air.filter(a => a[0] > 1 || a[1] < 2 || a[1] > 4); for (const e of [...this.ents.values()]) if (e.y < 2 && e.c > 1 && e.c < 5) { this.put(e, 0); this.ents.delete(e.id); this.emit({ t: 'gone', id: e.id }); }
    const hp = monLife(t) * (t > 9 ? 1.2 : t > 4 ? .9 : t > 2 ? .75 : .85) * (13 + t * .9) * (B.g === 2 ? 2.1 : B.g ? 1.6 : 1) * (1 + ((m.mhp || 0) + (m.boss || 0) + (this.ap.boss || 0)) / 100) * (1 + this.map.danger * .12) * (1 + (this.map.eg?.spring ? SPRING.hp : 0) / 100) * (this.again ? .5 : 1);
    const e = { id: ++this.eid, ty: B.art, boss: B, r: 3, mods: [], y: 0, c: 2, w: 3, h: 2, hp, max: hp, dmg: monDmg(t) * 1.7 * (1 + (this.map.eg?.spring ? SPRING.dmg : 0) / 100) * (1 + ((m.mdmg || 0) + (m.boss || 0)) / 100), sp: 0, rng: 1, el: B.ty, res: this.baseRes([], {}), burn: null, pois: [], bleed: null, shock: 0, shockT: 0, frz: 0, chill: 0, hex: 0, hexT: 0, veil: 0, mv: 0, stag: 0, guard: 0 };
    e.res[B.ty] += 20; if (B.side) { e.side = 0; for (const t of WHEEL.side[0]) e.res[t] += WHEEL.res; } this.ents.set(e.id, e); this.put(e, 1); this.boss = e; this.setIntent(e, 0); this.emit({ t: 'spawn', e: this.view(e), boss: 1, ...(this.quietly ? { still: 1 } : {}) }); if (B.side) this.emit({ t: 'wheel', id: e.id, side: 0, ty: WHEEL.side[0], at: 1 }); if (!this.quietly) this.say(B.n, B.say[this.again ? 1 : 0], 'in'); if (m.guards && !this.again) for (let i = 0; i < m.guards; i++) this.add(wpick(monHere(this.map.bio, this.map.gd ? 1 : t), k => MON[k].w), 2);
  }
  setIntent(e, i) { const k = (e.half ? e.boss.mv2 : e.boss.mv)[i % (e.half ? e.boss.mv2 : e.boss.mv).length]; e.mv = i; e.int = k; this.aimIntent(e); }
  // the number over a boss is each blow before your armour, resistances and barrier
  // how hard a boss move lands, as a multiple of its damage. The Dredger's bucket counts the front row
  moveX(e, M) { let n = 0; if (M.front) for (const x of this.ents.values()) if (x !== e && !x.boss && x.hp > 0 && BOARD.gap(x, this.me.y, this.me.c) < 3) n++; return (M.x || 0) + (M.front || 0) * n; }
  turnWheel(e) { if (!e.boss.side || e.hp <= 0) return; for (const t of WHEEL.side[e.side]) e.res[t] -= WHEEL.res; e.side = 1 - e.side; for (const t of WHEEL.side[e.side]) e.res[t] += WHEEL.res; this.emit({ t: 'wheel', id: e.id, side: e.side, ty: WHEEL.side[e.side] }); }
  aimIntent(e) { const M = MOVES[e.int]; if (M) e.idmg = Math.round(e.dmg * this.moveX(e, M) * (e.chill ? .7 : 1) * (1 + this.tideUp * .12)); }
  // the dead are never put back, and nobody clears a square that is somebody else's
  put(e, on) { if (on && !(e.hp > 0)) return; for (let y = 0; y < e.h; y++) for (let c = 0; c < e.w; c++) if (on || this.grid[e.y + y][e.c + c] === e.id) this.grid[e.y + y][e.c + c] = on ? e.id : 0; }
  view(e) { return { id: e.id, ty: e.ty, r: e.r, y: e.y, c: e.c, w: e.w, h: e.h, hp: e.hp, max: e.max, mods: e.mods, slp: e.slp || undefined, lead: e.lead, eye: e.eye || undefined, wears: e.wears ? e.wears.r : undefined, bears: e.bears, crowd: e.crowd, cld: e.cld || undefined, wrank: e.wears ? IT.rank(e.wears).k : undefined, slot: e.wears ? kindOf(e.wears) : undefined, wt: e.wtell || undefined, rift: e.rift, rival: e.rival, vault: e.vault, boss: !!e.boss, name: e.name, title: e.title, gen: e.gen, risen: e.risen, fog: e.fog, carry: e.carry?.length ? e.carry[0].k : undefined }; }
  emit(x) { this.ev.push(x); }
  // every roll that can turn a card or a blow the other way asks here, by name, so that fore.js can ask what happens at best and at worst: veil, crit, roll, ail, exp, dodge, block, blow
  luck() { return R(); }
  beat(ms) { this.emit({ t: 'beat', ms }); }
  at(y, c) { return y >= 0 && y < ROWS && c >= 0 && c < COLS && this.grid[y][c] ? this.ents.get(this.grid[y][c]) : null; }
  // how far you are from it, on your own feet: while the Caller repeats a card, `me` is where she stands
  near(e) { const m = this.body || this.me; return BOARD.gap(e, m.y, m.c); }
  pos(e) { return [e.y + (e.h - 1) / 2, e.c + (e.w - 1) / 2]; }
  dist(e, y, c) { const dy = Math.max(e.y - y, 0, y - (e.y + e.h - 1)), dc = Math.max(e.c - c, 0, c - (e.c + e.w - 1)); return Math.hypot(dy, dc); }

  // what a card reaches, who it hits and the best square for it: board.js
  // expected damage of one hit on e, for the preview and the autopilot
  // what it takes off at the very least: no critical hit, the lowest roll, no ailments
  least(I, e, mult) { if (I.sk.dot) return 0; const cr = I.critC >= 100 || e.frz && I.S.f_frzcrit && !I.S.f_nocrit; let d = 0; for (const t of TYPES) if (I.raw[t]) d += I.raw[t] * this.resF(e, t, I.S.pen) * (t === 'phys' && e.frz ? 1.4 : 1); d *= mult * this.dmgMult(I, e) * this.cardMul(this.hand.length === 1) * IT.peek(this, I, e) * (cr ? 1 + (I.critM - 1) * (1 - (this.map.m.mcrit || 0) / 100) : I.S.f_critonly ? .6 : 1) * .93; return IT.armoured(e, d) * (1 + I.echo); }
  sure(I, y, c) { const o = new Map(); if (this.shares()) return new Set(); this.eyeId = this.eye1(I, y, c); for (const [e, m] of this.targets(I, y, c)) if (e) o.set(e.id, (o.get(e.id) || 0) + this.least(I, e, m)); return new Set([...o].filter(([id, d]) => this.bossTakes(this.ents.get(id), d) >= this.ents.get(id).hp).map(x => x[0])); }
  expect(I, e, mult) {
    let d = 0; for (const t of TYPES) if (I.raw[t]) d += I.raw[t] * this.resF(e, t, I.S.pen) * (t === 'phys' && e.frz ? 1.4 : 1); d *= mult * this.dmgMult(I, e) * this.cardMul(this.hand.length === 1) * IT.peek(this, I, e); const n = 1 + I.echo + (this.S.f_firsttwice && !this.skillN ? 1 : 0) + (this.S.k_twice && !this.seen.has(I.id) ? 1 : 0);
    if (I.sk.dot) return d * I.dotMul * I.dur * .8 * n; const cr = e.frz && I.S.f_frzcrit && !I.S.f_nocrit ? 1 : I.critC / 100, co = I.S.f_critonly ? .6 : 1; if (!this.look && !this.casting && !I.minion) d *= IT.worn(this, I.id); return d * (cr * I.critM + (1 - cr) * co) * n * (I.sk.aftershock ? 1.5 : 1) + estAil(I) * mult * .5;
  }
  resF(e, t, pen) { return 1 - Math.max(-60, Math.min(75, e.res[t]) - (pen || 0)) / 100; }
  // what your side adds, and what the target's state adds. Damage over time keeps the first and reads the second each turn.
  // is he the one the card is aimed at? The first card on a pack and Last Call are for him alone. Crew and the dead only ever have one
  aimed(I, e) { if (I && I.minion || this.from) return true; const id = this.casting ? this.point : this.eyeId; return id == null || id === e.id; }
  mine(I, e) {
    const S = this.S; let m = 1 + (this.buffs.dmg + this.buffs.mom) / 100; if (I.ramp && !I.minion) m *= 1 + I.ramp * this.played / 100;
    if (e && (e.slp || e.fresh) && this.aimed(I, e)) m *= WORLD.K.asleep; if (e && this.callT === this.turn && (this.casting ? this.warK : this.buffs.war) && !this.aimed(I, e)) m /= this.casting ? this.warK : 1 + this.buffs.war / 100; if (S.f_lowlife && this.life < this.D.life / 2) m *= 1.6; if (S.f_fulllife && this.life >= this.D.life * .999) m *= 1.35; if (S.f_bossdmg && e.r > 1) m *= 1.4; if (S.f_crowd) m *= 1 + Math.min(40, this.live().length * 8) / 100; return m * (1 + this.debtMore() / 100) * IT.mine(this, I, e);
  }
  theirs(e) { let m = 1; if (e.shockT) m *= 1 + e.shock / 100; if (e.hexT) m *= 1 + e.hex / 100; if (e.guard) m *= .5; if (e.staggered) m *= 1.3; return m; }
  dmgMult(I, e) { return this.mine(I, e) * this.theirs(e); }
  // bonuses that belong to one card: Warhorn, every third card, the last card in hand
  cardMul(last) { const S = this.S; return (1 + this.buffs.war / 100) * (1 + (this.firm || 0) / 100) * (S.f_third && this.skillN % 3 === 2 ? 2 : 1) * (S.f_last && last ? 1.8 : 1) * (1 + this.hid(this.st || this.look?.st || 0)) * IT.cardMul(this); }
  eye1(I, y, c) { return (this.at(y, c) || this.targets(I, y, c)[0]?.[0] || {}).id; }
  preview(I, y, c) { this.eyeId = this.eye1(I, y, c); const o = new Map(); for (const [e, m] of this.targets(I, y, c)) { if (!e) continue; o.set(e.id, (o.get(e.id) || 0) + this.expect(I, e, m)); } return this.shares() ? this.shared(o) : o; }
  // is anybody here who takes damage meant for others
  shares() { for (const e of this.ents.values()) { const K = INTENT[e.ty]; if (K && (K.share || K.take)) return true; } return false; }
  shared(o) { const q = new Map(); for (const [id, d] of o) for (const [x, v] of IT.spread(this, this.ents.get(id), d)) q.set(x.id, (q.get(x.id) || 0) + v); return q; }

  // ----- playing cards -----
  costOf(card) { return card.st ? 0 : IT.cost(this, card, this.K[card.s].cost); }
  canPay(card) { if (card.cage) return false; const c = this.costOf(card); return this.mana >= c || (this.S.f_blood && (this.S.f_credit || this.life > this.D.life * .07 * (c - this.mana) + 1)); }
  play(i, y, c) {
    const card = this.hand[i]; if (!card || this.over || this.halt || !this.canPay(card)) return false; const I = IT.card(this, card), cost = this.costOf(card), k0 = this.kills; this.look = null;
    if (I.kind === 'skill' && I.sk.shape !== 'summon' && !I.sk.tar && (!this.ents.size || !(this.inReach(I, y, c) && this.targets(I, y, c).length))) return false; if (I.kind === 'crew' && !CREWB.canPlace(this, I, y, c)) return false; this.back = null;
    if (cost > this.mana) { const p = Math.ceil(this.D.life * (this.S.f_credit ? SLATE.credit / 100 : .07) * (cost - this.mana)); this.payLife(p); this.emit({ t: 'pay', v: p, life: this.life }); this.mana = 0; } else this.mana -= cost;
    this.casting = 0; IT.begin(this, card); this.hand.splice(i, 1); const st = card.st || 0; delete card.st; if (I.kind !== 'crew') (I.kind === 'rite' ? this.spent : this.disc).push(card); this.twin = this.S.k_twice && !this.seen.has(I.id) ? 1 : 0; this.seen.add(I.id); this.emit({ t: 'play', s: card.s, id: I.id, st, ...(card.ink ? { ink: card.ink } : {}) });
    if (I.kind === 'crew') CREWB.arrive(this, I, card, y, c); else if (I.kind === 'rite') { this.rite(I); if (this.twin) this.rite(I); IT.rited(this, I); } else { this.st = st; this.casting = 1; IT.cast(this, I, y, c); this.casting = this.st = 0; this.skillN++; this.twin = 0; if (this.S.k_pair && card.s === 'main' && this.K.second && this.ents.size && !this.over) { this.pair = 1; this.casting = 1; this.cast(this.K.second, y, c); this.casting = this.pair = 0; } } this.twin = 0;
    IT.finish(this, card, I); this.played++; this.tally(); if (!this.over) CREWB.played(this, I, y, c); this.emit({ t: 'sum', kills: this.kills - k0 }); this.after(); return true;
  }
  // how far you are towards the next level, counting what this map has given so far
  xpF() { const n = xpNeed(this.h.lvl); return this.h.lvl >= 100 ? 1 : Math.min(1, (this.h.xp + Math.max(0, this.xp - (this.xpPaid || 0))) / n); }
  // a level is gained on the shore, the moment it is earned: the sheet is worked out again, and life and ward are full. Not on the taught maps, where a level waits for the harbour, not in a copy played by fore.js, and in tests only when Combat.live is set
  levelUp() {
    const h = this.h, due = Math.floor(this.xp - (this.xpPaid || 0)); if (!Combat.live || this.fore || this.over || this.map.gd || h.lvl >= 100 || h.xp + due < xpNeed(h.lvl)) return; const from = h.lvl; this.xpPaid = (this.xpPaid || 0) + due; gainXp(h, due); const opens = h.opened || []; delete h.opened; this.opens = [...(this.opens || []), ...opens.map(o => ({ ...o, seen: 1 }))];
    this.rebuild(); this.life = this.D.life; this.ward = Math.max(this.ward, this.D.ward); this.emit({ t: 'level', from, to: h.lvl, opens, f: this.xpF(), ...this.snap() });
  }
  // two waves a turn at most: break both and the turn passes by itself, so no map falls in a single hand
  // something has to be chosen before anybody can act
  live() { const L = [...this.ents.values()].filter(e => e.hp > 0), A = L.filter(e => !e.slp); return A.length ? A : L; }
  get halt() { return !!(this.offer || this.offerFog || this.offerRoad); }
  after() {
    this.levelUp();
    if (this.W) { WORLD.after(this); this.emit({ t: 'state', ...this.snap() }); return; }
    if (this.fog?.on && !this.ents.size && !this.queue.length) eg(this.map).fogOut(this, 1);
    if (!this.over && !this.ents.size && !this.offerRoad) { if (this.queue.length) this.fill(); else if (this.wi >= this.waves.length - 1) this.win(); else if (this.cleared >= 1) return this.endTurn(); else this.nextWave(); } this.emit({ t: 'state', ...this.snap() });
  }
  snap() { return { life: this.life, ward: this.ward, mana: this.mana, bar: this.barrier, mom: this.mom, need: this.momNeed(), me: { ...this.me }, free: this.free, undo: !!this.back, swung: this.swung, swapped: this.swapped, crew: this.crew.map(m => ({ eid: m.eid, id: m.id, hp: m.hp, max: m.max })), run: this.run || 0, miss: this.missB || 0, air: this.air.map(a => a.slice()), min: this.minions.map(m => m.id), sig: this.sig(), fog: this.fog?.on ? { on: true, turns: this.fog.turns, step: this.fog.step } : null, tolls: this.tolls, clock: this.map.eg?.clock ? Math.max(0, this.map.eg.clock - this.turn + 1) : null }; }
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
  // who will walk to the light instead of you. The warning before you end the turn reads the same list
  toLight() {
    if (!this.light || this.tideUp) return []; // or one safe monster could be held for ever
    const { y, c } = this.light; return [...this.ents.values()].filter(e => !e.boss && !e.slp && !e.frz && e.hp > 0 && this.dist(e, y, c) <= BOARD.T.light).sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c) || b.y - a.y).slice(0, 3 + this.S.lightN);
  }
  lure() {
    const L = this.toLight(), { y, c } = this.light;
    for (const e of L) { e.lured = 1; e.moved = 0; for (let s = 0; s < e.sp + 1; s++) { const d0 = this.dist(e, y, c); let b = null, bd = d0; for (let a = -1; a <= 1; a++) for (let q = -1; q <= 1; q++) { const Y = e.y + a, X = e.c + q; if (Y < 0 || X < 0 || Y >= ROWS || X >= COLS || this.grid[Y][X]) continue; const d = Math.hypot(Y - y, X - c); if (d < bd - .01) { bd = d; b = [Y, X]; } } if (!b) break; this.put(e, 0); [e.y, e.c] = b; this.put(e, 1); e.moved = 1; this.emit({ t: 'move', id: e.id, y: e.y, c: e.c, lured: 1 }); } this.emit({ t: 'lured', id: e.id }); }
  }
  collapse() {
    const { y, c } = this.light, M = this.K.main; this.light = null; this.emit({ t: 'collapse', y, c }); if (!M || this.over) return; this.emit({ t: 'boom', y, c, rad: 1.5, ty: M.sk.ty });
    const p = .9 * (1 + this.S.lightP / 100); for (const e of this.around(y, c, 1.5)) { let d = 0; for (const t of TYPES) d += M.raw[t] * this.resF(e, t, M.S.pen); d *= p * this.mine(M, e); if (this.S.f_lightburn) this.setBurn(e, d * .25 * M.dotMul, M.dur, M); this.hurt(e, d * this.theirs(e), M.sk.ty, false, M); } this.explosions(); this.beat(120);
  }
  // ----- Thunder -----
  countNeed() { return this.S.f_longcount ? 4 : 3; }
  thunMul() { return .55 * (this.S.f_longcount ? 2 : 1); }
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
    const L = this.hand.filter(c => !c.cage && this.K[c.s].kind === 'skill' && !this.K[c.s].minion).sort((a, b) => (b.st || 0) - (a.st || 0) || this.K[b.s].cost - this.K[a.s].cost || (a.s === 'main' ? 0 : 1) - (b.s === 'main' ? 0 : 1)).slice(0, 1 + this.S.stashN);
    for (const c of L) { c.st = Math.min(3, (c.st || 0) + 1); this.hand.splice(this.hand.indexOf(c), 1); } this.stash = L; if (L.length) this.emit({ t: 'stash', cards: L.map(c => ({ u: c.u, st: c.st, s: c.s })) });
  }
  cast(I, y, c, mul = 1) {
    if (I.sk.shape === 'summon') return this.summon(I);
    const war = this.cardMul(!this.hand.length) * mul; this.warK = 1 + this.buffs.war / 100; this.buffs.war = 0; this.firm = 0; this.ticked = new Set(); let n = 1 + I.echo + (this.S.f_firsttwice && !this.skillN ? 1 : 0) + (this.twin || 0) + IT.echo(this, I);
    if (this.S.f_sac && this.minions.length && !this.pair) { this.dropMin(this.minions.splice(this.minions.reduce((b, m, i, a) => m.k < a[b].k ? i : b, 0), 1)[0]); n++; this.emit({ t: 'minions', min: this.minions.map(m => m.id) }); }
    for (let k = 0; k < n; k++) {
      if (!this.ents.size) break; this.emit({ t: 'cast', id: I.id, ty: I.sk.ty, shape: I.sk.shape, y, c, rad: I.rad, echo: k, cells: this.cells(I, y, c) }); this.beat(90); this.hitAt = [];
      this.volley(I, y, c, war); this.explosions(); GROUND.struck(this, I, this.cells(I, y, c), y, c);
      if (I.sk.aftershock && this.ents.size) { this.beat(160); this.emit({ t: 'cast', id: I.id, ty: I.sk.ty, shape: 'after', y, c, rad: I.rad, cells: this.cells(I, y, c) }); this.volley(I, y, c, war * .5); this.explosions(); }
      if (k < n - 1) { this.beat(180); if (!this.targets(I, y, c).some(x => x[0])) { const b = this.best(I); if (b) { y = b.y; c = b.c; } } }
    }
  }
  volley(I, y, c, mul) {
    const T = this.targets(I, y, c), s = I.sk.shape; let prev = null;
    for (let [e, m, via] of T) { if (via) { this.emit({ t: 'arc', ty: I.sk.ty, from: prev, to: via, rod: 1 }); prev = via; } // through a Rod
      if (!e) { const l = this.live(); if (!l.length) break; e = pick(l); }
      if (e.hp <= 0) { if (s === 'proj' || s === 'single') { const l = [...this.ents.values()].filter(x => x.hp > 0 && this.dist(x, y, c) <= BOARD.T.fan + .6); if (!l.length) break; e = l.sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c))[0]; } else continue; }
      const [ey, ec] = this.pos(e); (this.hitAt = this.hitAt || []).push([Math.round(ey), Math.round(ec)]); if (s === 'chain') this.emit({ t: 'arc', ty: I.sk.ty, from: prev, to: [ey, ec] }); else if (s === 'proj' || s === 'single' || s === 'random') this.emit({ t: 'proj', id: I.id, ty: I.sk.ty, from: m < 1 && prev ? prev : null, to: [ey, ec], sky: I.id === 'starfall' });
      this.hit(I, e, m * mul); if (s === 'random' && I.rad) for (const o of this.around(ey, ec, [0, 1.05, 1.5, 2.3, 3.2][Math.min(4, I.rad)])) if (o !== e) this.hit(I, o, m * mul * .35); prev = [ey, ec]; if (s === 'chain') this.beat(38); else if (s === 'random' || s === 'proj') this.beat(30);
    }
  }
  hit(I, e, mult) {
    if (e.hp <= 0) return; if (e.veil && this.luck('veil') < .3) { this.emit({ t: 'miss', id: e.id }); return; } const S = I.S; mult *= IT.strike(this, I, e);
    const my = mult * this.mine(I, e), hexed = () => { if (S.hexhit) { e.hex = Math.max(e.hexT ? e.hex : 0, S.hexhit); e.hexT = Math.max(e.hexT, 2); } };
    if (I.sk.dot) { let d = 0; for (const t of TYPES) d += I.raw[t] * this.resF(e, t, S.pen); d *= my * I.dotMul * (S.f_stashpois && this.st ? 1.5 : 1); e.pois.push({ d, n: I.dur, by: I }); this.emit({ t: 'ail', id: e.id, k: 'poison' }); this.forget(e); this.ailments(I, e, my, false); hexed(); if (S.f_alldot) this.hurt(e, d * this.theirs(e), 'void', false, I); return; }
    const crit = !S.f_nocrit && (this.luck('crit') * 100 < I.critC || !!(S.f_frzcrit && e.frz)); let d = 0; for (const t of TYPES) if (I.raw[t]) d += I.raw[t] * this.resF(e, t, S.pen) * (t === 'phys' && e.frz ? 1.4 : 1); // iron cracks ice
    const k = my * (crit ? 1 + (I.critM - 1) * (1 - (this.map.m.mcrit || 0) / 100) : S.f_critonly ? .6 : 1) * (this.fair && !crit && !S.f_nocrit ? 1 + I.critC / 100 * ((I.critM - 1) * (1 - (this.map.m.mcrit || 0) / 100)) : 1) * (.93 + this.luck('roll') * .14); const d0 = d * k * this.theirs(e); d = IT.armoured(e, d0);
    if (I.leech) this.leech(Math.min(d, e.hp) * I.leech / 100); if (I.minion && S.f_minward) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + this.D.ward * .02)); this.ailments(I, e, k, crit); hexed();
    if (S.f_thunder && this.casting) e.thun = (e.thun || 0) + Math.min(d0, e.hp); /* Thunder goes through Stoneclad */ const live = e.shockT && !this.arcing;
    this.hurt(e, d, I.sk.ty, crit, I); if (e.hp > 0) IT.parted(this, e);
    if (live) { const [y, c] = this.pos(e); let n = null, bd = 9; for (const x of this.ents.values()) if (x !== e && x.shockT && x.hp > 0) { const q = this.dist(x, y, c); if (q < bd) { bd = q; n = x; } } if (n) { this.emit({ t: 'arc', ty: 'light', from: [y, c], to: this.pos(n), thin: 1 }); this.hurt(n, d * .12, 'light', false, I, true); } } // wet things conduct
    if (crit && S.f_crittick && e.hp > 0 && this.ticked && !this.ticked.has(e)) { this.ticked.add(e); const t = this.dotOf(e); if (t) this.hurt(e, t * this.theirs(e), 'dot', false, I); }
    if (crit && S.f_critshock && !this.arcing) { this.arcing = 1; const [y, c] = this.pos(e); const n = [...this.ents.values()].filter(x => this.leaps(e, x)).sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c))[0]; if (n) { this.emit({ t: 'arc', ty: 'light', from: [y, c], to: this.pos(n) }); this.hurt(n, d * .5, 'light', false, I); } this.arcing = 0; }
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
    if (e.pois.length < 5 || !e.mods.length || e.boss) return; const had = e.had = e.mods; e.mods = []; if (had.includes('swift')) e.sp--; if (had.includes('stone')) e.res.phys -= 40; if (had.includes('warded')) for (const t of TYPES) if (t !== 'phys') e.res[t] -= 30; if (had.includes('veil')) e.veil = 0; this.emit({ t: 'forget', id: e.id, had });
  }
  ailments(I, e, k, crit) {
    const S = I.S, ch = x => this.luck('ail') * 100 < x, D = I.dotMul * I.ail; let tick = 0;
    const npb = this.map.m.nopb; const f = (I.raw.fire + (S.f_coldburn ? I.raw.cold : 0)) * k; if (f && ch(S.burnC)) { const d = f * .2 * D * this.resF(e, 'fire', 0); this.setBurn(e, d, I.dur, I); tick += d; }
    const p = (I.raw.phys + I.raw.void) * k; if (p && !npb && ch(S.poisonC)) { const d = p * POIS * D * this.resF(e, 'void', 0) * (S.f_stashpois && this.st ? 1.5 : 1); e.pois.push({ d, n: I.dur, by: I }); tick += d; this.emit({ t: 'ail', id: e.id, k: 'poison' }); this.forget(e); }
    if (I.raw.phys && !npb && ch(S.bleedC)) { const d = I.raw.phys * k * .22 * D; if (!e.bleed || d >= e.bleed.d) e.bleed = { d, n: I.dur, by: I }; else e.bleed.n = I.dur; tick += d; this.emit({ t: 'ail', id: e.id, k: 'bleed' }); }
    if ((I.raw.light && ch(S.shockC)) || (crit && S.f_critshock)) { e.shock = Math.max(e.shockT ? e.shock : 0, Math.min(80, 20 * I.ail * (S.f_shock2 ? 2 : 1))); e.shockT = 2 + S.ailT; IT.ailed(this, e, 'shock', I); this.emit({ t: 'ail', id: e.id, k: 'shock' }); }
    if (I.raw.cold && S.f_chill) { e.chill = 2; this.emit({ t: 'ail', id: e.id, k: 'chill' }); }
    if (I.raw.cold && ch(S.freezeC) && !this.map.m.nofrz) { if (e.boss) e.chill = 2; else e.frz = Math.max(e.frz, 1 + (I.ail > 1.6 ? 1 : 0)); IT.ailed(this, e, e.boss ? 'chill' : 'freeze', I); this.emit({ t: 'ail', id: e.id, k: e.boss ? 'chill' : 'freeze' }); }
    if (tick && S.f_alldot) (this.pend = this.pend || []).push([e, tick, I]);
  }
  // a boss cannot be emptied in one turn: past 30% of his life lost in a turn, only a quarter of the rest gets through
  bossTakes(e, d) { if (!e.boss || e.slp) return d; const lost = e.turnT === this.turn ? e.turnL || 0 : 0, room = Math.max(0, e.max * STAG.turn - lost); if (e.staggered) return d; /* his guard is broken: all of it gets through */ return d <= room ? d : room + (d - room) * STAG.past; }
  hurt(e, d, ty, crit, I, quiet) {
    if (e.hp <= 0) return; if (e.boss) { if (e.turnT !== this.turn) { e.turnT = this.turn; e.turnL = 0; } const d0 = d; d = this.bossTakes(e, d); e.turnL += d; if (d < d0 * .99 && !e.steel) { e.steel = 1; this.say('He steels himself', 'Past 30% of his life in one turn, only a quarter gets through.', 'big'); } } if (e.slp) WORLD.stirred(this, e); d = Math.max(1, d); if (!this.whole && !this.sharing) { const L = IT.spread(this, e, d); if (L.length > 1) { this.emit({ t: 'share', id: e.id, to: L.map(x => x[0].id), k: L.some(x => INTENT[x[0].ty]?.take) ? 'buoy' : 'choir' }); this.sharing = 1; for (const [x, v] of L) this.hurt(x, v, ty, crit && x === e, I, quiet || x !== e); this.sharing = 0; return; } }
    const cu = (I ? I.S : this.S).cull; if (cu && !e.boss && e.hp > d && (e.hp - d) / e.max < cu / 100) { d = e.hp; this.emit({ t: 'cull', id: e.id }); }
    if (e.floor) d = AIMS.cut(this, e, d); /* map.aim: no one turn takes the runner past his mark */ e.hp -= d; if (d > this.h.st.best) this.h.st.best = Math.round(d); this.emit({ t: 'hit', id: e.id, d, ty, crit, hp: Math.max(0, e.hp), q: quiet });
    if (e.boss) { e.stag += d / e.max; if (e.stag >= (e.bar || STAG.bar) && !e.staggered && !e.slp && (e.acted || e.half)) { e.staggered = 1; this.slateKill(e, 1); this.emit({ t: 'stagger', id: e.id }); } }
    if (e.boss && !e.said && e.hp > 0 && e.hp <= e.max / 2) { e.said = 1; this.say(e.boss.n, e.boss.say[1], 'half'); }
    if (this.pend) { const p = this.pend; this.pend = null; for (const [x, t, J] of p) if (x.hp > 0) this.hurt(x, t * this.theirs(x), 'dot', false, J, true); }
    if (e.hp <= 0) this.kill(e, I, -e.hp);
  }
  kill(e, I, over) {
    if (!this.ents.has(e.id)) return;
    e.hp = 0; this.put(e, 0); this.ents.delete(e.id); if (e.pk != null) { const m = this.W.packs[e.pk].mem.find(m => m.e === e); if (m) m.dead = 1; } if (e.boss) this.say(e.boss.n, e.boss.say[2], 'dead'); this.slateKill(e); const S = this.S, iS = I ? I.S : S; this.kills++; this.h.st.kills++; this.emit({ t: 'die', id: e.id, y: e.y, c: e.c, r: e.r, boss: !!e.boss });
    const lt = this.map.open ? OPEN.of(this, e) : this.map.tier, xp = (e.extra ? 0 : 1) /* map.aim: who comes after the last of them gives nothing */ * killXp(lt) * [1, 2.5, 7, 30][e.r] * (e.r < 3 && !e.risen && !e.gen ? SHARE : 1) * (1 + S.xp / 100) * xpFade(this.h.lvl, lt) * (this.map.open ? OPEN.worth(this, e) : this.map.down ? DOWN.K.xp : 1); this.xp += xp; if (xp || !this.map.open) this.emit({ t: 'xp', v: xp, id: e.id, y: e.y, c: e.c, f: this.xpF() });
    if (iS.lok) this.heal(iS.lok); if (S.wok) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + S.wok));
    this.gainMom(); CREWB.fire(this, 'kill', { e }); if (!this.killedThisTurn && S.f_killmana) this.gainMana(1); this.killedThisTurn++;
    const fg = (1 + S.flask / 100) * (1 - (this.map.m.p_flask || 0) / 100); for (const f of this.flasks) f.c = Math.min(f.max, f.c + [1, 3, 8, 20][e.r] * fg);
    this.drop(e); if (IT.gilt(this)) this.drop(e, 1); eg(this.map)?.onKill(this, e); this.bx = this.bx || [];
    const [y, c] = this.pos(e), boom = (pct, ty, r) => this.bx.push({ y, c, d: e.max * pct / 100, ty, r });
    const ex = (I && I.minion && S.f_minexp) || (e.bleed && S.f_bleedexp) || this.luck('exp') * 100 < iS.expC; if (ex) boom(iS.expP, I ? I.sk.ty : 'fire', 1.5);
    if (e.frz && S.f_shatter) boom(30, 'cold', 1.5);
    if (e.pois.length && (S.f_poisonspread || e.called)) { const d = e.pois.reduce((a, p) => a + p.d, 0) * (S.f_allpass ? 1 : .5), by = e.pois[e.pois.length - 1].by; for (const n of this.around(y, c, 1.5)) { n.pois.push({ d, n: 3, by }); this.emit({ t: 'ail', id: n.id, k: 'poison' }); } }
    if (S.f_overkill && over > 1 && I) { const n = [...this.ents.values()].filter(x => this.leaps(e, x)).sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c))[0]; if (n) this.hurt(n, over * .7, I.sk.ty, false, I, true); }
    IT.fell(this, e);
    if (e.mods.includes('burst') || MON[e.ty]?.burst) this.bx.push({ y, c, d: e.max * .5, ty: 'fire', r: 1.5 }); if (e.mods.includes('burst') || MON[e.ty]?.burst) if (this.near(e) <= 1) { this.emit({ t: 'boom', y, c, rad: 1.2, ty: 'void' }); this.takeHit(e.dmg * 1.3, 'fire', e); }
    if (e.mods.includes('split')) for (let i = 0; i < 2; i++) { const q = this.add('skitter', 0, this.map.eg ? { noloot: 1 } : {}, [e.y, e.c]); if (q) { q.hp = q.max = e.max * .15; } }
    if (!e.r && !e.boss && !e.risen && R() * 100 < (this.map.m.rise || 0)) { const q = this.add(e.ty, 0, { risen: 1, noloot: 1, mods: [] }, [e.y, e.c]); if (q) { q.hp = q.max = e.max / 2; q.dmg = e.dmg; } }
    if (e.boss && this.ap.bossagain && !this.again) { this.again = 1; this.waves.push({ k: 'boss', n: 0 }); this.totalMon++; }
    if (e.boss) this.queue = []; if (e.boss) { this.whole = 2; for (const x of [...this.ents.values()]) this.hurt(x, x.hp + 1, 'void', false, null, true); this.whole = 0; }
    GROUND.died(this, ...this.pos(e));
  }
  // Everybody's Coat: a blessing you do not have yet
  bless() { const L = BOONS.filter(b => !this.boons.includes(b[0]) && this.boonFits(b[2])); if (L.length) { this.wearBoon(pick(L)); this.emit({ t: 'coat', n: this.boons[this.boons.length - 1] }); } }
  wearBoon(b) { this.boons.push(b[0]); this.temp.push(b[2]); this.rebuild(); if (b[0] === 'Dry Land') this.life = this.D.life; }
  // what a blow on e may leap to: anybody awake, and the rest of his own pack. Never another pack that sleeps
  leaps(e, x) { return x !== e && x.hp > 0 && (!x.slp || x.pk != null && x.pk === e.pk); }
  around(y, c, r) { return [...this.ents.values()].filter(e => e.hp > 0 && this.dist(e, y, c) <= r); }
  explosions() { let g = 0; while (this.bx && this.bx.length && g++ < 30) { const L = this.bx; this.bx = []; this.beat(70); for (const b of L) { this.emit({ t: 'boom', y: b.y, c: b.c, rad: b.r, ty: b.ty }); GROUND.boomed(this, b); for (const e of this.around(b.y, b.c, b.r)) { const d = b.d * this.resF(e, b.ty, 0); if (this.S.f_expburn) this.setBurn(e, d * .25 * (1 + this.S.inc_dot / 100) * this.S.more_dot, 3 + this.S.ailT); this.hurt(e, d, b.ty, false, null, true); } } } if (g > 2) this.emit({ t: 'cascade', n: g }); }
  // each Momentum in a turn makes the next one a little harder to reach
  momNeed() { return this.S.k_shoes ? 3 : this.S.f_twind ? this.D.mom + 2 : this.D.mom + this.momT; }
  // mana earned after you end your turn (dots, minions, evading) waits for the next one
  gainMana(n) { if (this.ending) this.carry += n; else this.mana += n; }
  gainMom() { this.mom++; if (this.mom < this.momNeed()) return; this.mom = 0; this.momT++; this.gainMana(1); this.drawN(1 + this.S.cd_sw); const S = this.S; if (S.f_momx) this.buffs.mom += 8; if (S.f_momheal) { this.heal(this.D.life * .08); this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + this.D.ward * .08)); } this.emit({ t: 'mom', mana: this.mana }); }
  heal(v, leech, all) { if (this.map.m.p_heal) v *= .5; if (this.map.down) v *= all ? DOWN.K.flask : DOWN.K.heal; if (!v) return; if (this.rot) v *= .5; const over = this.life + v - this.D.life; this.life = Math.min(this.D.life, this.life + v); if (leech && this.S.f_wardlife) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + v)); if (leech && this.S.f_overleech && over > 0) this.barrier = Math.max(this.barrier, Math.min(this.D.life * .4, this.barrier + over)); }
  summon(I) {
    this.emit({ t: 'cast', id: I.id, ty: I.sk.ty, shape: 'summon', cells: [] }); const n = 1 + I.echo + (this.S.f_firsttwice && !this.skillN ? 1 : 0) + (this.twin || 0) + IT.echo(this, I), f = this.cardMul(!this.hand.length); let hit = 0;
    for (let k = 0; k < n; k++) if (this.minions.length < this.D.cap) { const m = this.enlist(I); this.minions.push(m); this.raise(m); } else { this.minionAct(.75 * f); hit = 1; } if (hit) this.buffs.war = 0;
    this.emit({ t: 'minions', min: this.minions.map(m => m.id) });
  }
  enlist(I) { const m = { s: I.slot, id: I.id, eid: -10 - (this.eids = (this.eids || 0) + 1), y: -1, c: -1, hp: 0, down: 0, n: this.roll[(this.called = (this.called || 0) + 1) % this.roll.length], k: 0 }; if (this.S.f_inherit && this.minions.length) m.k = Math.floor(Math.max(...this.minions.map(x => x.k)) / 2); return m; }
  credit(m, n) { if (!n || !this.S.f_named) return; m.k += n; const a = this.minions[0]; if (this.S.f_firstname && a !== m) a.k += n; this.emit({ t: 'named', i: this.minions.indexOf(m), n: m.n, k: m.k, more: Math.min(100, m.k * 4) }); }
  rite(I) {
    const a = I.a; this.emit({ t: 'cast', id: I.id, ty: 'rite', shape: 'rite', cells: [] });
    switch (I.id) {
      case 'warhorn': this.buffs.war += a; this.drawN(1); break; case 'hex': this.eye(a); break; /* cls_pyre.js */
      case 'slipstream': this.drawN(2); this.free++; this.buffs.eva += a; break; case 'bastion': this.barrier += (this.D.life + this.D.ward) * a / 100; break;
      case 'bloodletting': if (this.S.f_ci) this.ward = Math.max(0, this.ward - this.D.ward * .12); else if (this.S.f_credit) this.owe(this.D.life * .12); else this.life = Math.max(1, this.life - this.D.life * .12); this.mana += 2; this.buffs.dmg += a; break;
      case 'detonate': for (const e of [...this.ents.values()]) { let d = e.pois.reduce((s, p) => s + p.d * p.n, 0) + (e.burn ? e.burn.d * e.burn.n : 0) + (e.bleed ? e.bleed.d * e.bleed.n : 0); if (d > 0) this.hurt(e, d * a / 100 * this.theirs(e), 'void', false, e.pois[0]?.by || e.burn?.by || e.bleed?.by || null); } this.explosions(); break;
      case 'undertow': { const M = this.K.main, L = [...this.ents.values()].filter(e => BOARD.gap(e, this.me.y, this.me.c) <= 2).sort((p, q) => BOARD.gap(q, this.me.y, this.me.c) - BOARD.gap(p, this.me.y, this.me.c)); for (const e of L) this.hurt(e, M.total * a / 100 * this.dmgMult(M, e), 'cold', false, M); for (const e of L) if (e.hp > 0) IT.push(this, e); this.explosions(); break; }
    }
    if (this.S.f_minstrike) this.minionAct(.5);
  }
  drink(i) {
    const f = this.flasks[i]; if (this.over || this.halt) return false; const need = f.max / 2; if (f.c < need) return false; f.c -= need; this.back = null;
    if (i === 0) { if (this.S.f_ci) this.ward = Math.min(this.D.ward, this.ward + this.D.ward * .35 * (this.map.m.p_heal ? .5 : 1)); else this.heal(this.D.life * .45, 0, 1); this.emit({ t: 'heal' }); } else { this.mana += 2; this.drawN(2); this.emit({ t: 'heal', tonic: 1 }); } if (this.S.cd_tonic) this.drawN(this.S.cd_tonic); this.emit({ t: 'state', ...this.snap() }); return true;
  }
  drawN(n) { for (let i = 0; i < n; i++) { if (this.hand.length >= 10) return; if (!this.deck.length) { this.deck = shuffle(this.disc); this.disc = []; } if (!this.deck.length) return; this.hand.push(this.deck.pop()); } }
  // a played rite rests until your next turn, so free draws can never loop
  startTurn() { this.levelUp(); CREWB.startTurn(this); this.free = 1; this.back = null; this.wake(); if (this.boss?.hp > 0 && this.turn % 3 === 0) BOARD.pocket(this); this.disc.push(...this.spent); this.spent = []; this.turn++; this.ending = 0; this.momT = 0; this.skillN = 0; this.leeched = 0; this.cleared = 0; this.played = 0; this.killedThisTurn = 0; this.buffs.mom = 0; this.buffs.dmg = 0; this.buffs.eva = 0; this.mana = this.D.mana + (this.carry || 0) + IT.bank(this); this.carry = 0; this.light = null; this.lit = 0; this.rang = 0; this.seen = new Set(); this.hand.push(...this.stash); this.stash = []; IT.startTurn(this); this.drawN(Math.max(1, this.D.draw - (this.moored || 0) - (this.netted || 0))); this.moored = 0; IT.drawn(this); if (this.hushed) { this.mana = Math.max(1, this.mana - 1); this.hushed = 0; } if (this.boss && this.boss.hp > 0) this.aimIntent(this.boss); IT.plan(this); this.emit({ t: 'turn', n: this.turn, ...this.snap() }); }
  // linger too long on one wave and the tide starts to rise: +12% monster damage per turn past the tenth
  get tideUp() { const t = Math.max(0, this.waveTurn - 10 + (this.map.m.tide || 0)); return t + Math.pow(Math.max(0, t - 8), 1.7); }
  // true if it landed
  // the next card hits harder, by so many percent, for what you did while they struck. Never more than HOLD.most
  poise(v, why, o = {}) { const w = this.firm || 0; this.firm = Math.min(HOLD.most, w + v); this.emit({ t: why, v: this.firm - w, sum: this.firm, ...o }); }
  // a blow that was meant for you and landed where you no longer stand
  slip(e, d) { if (this.fell || this.over) return; const T = this.tale; if (T) { T.slip++; T.slipD += d; } this.poise(HOLD.slip, 'slip', { id: e.id, d: Math.round(d), n: T ? T.slip : 1 }); }
  // the name of whatever is hurting you now, in the words the screen will use
  culprit(ty) { const e = this.src, w = this.wetBy; this.wetBy = null; if (e) return e.name || e.title || (e.boss ? e.boss.n : (e.r > 1 ? 'Rare ' : '') + (MON[e.ty]?.n || 'Rival')); if (ty === 'debt') return 'Your debt'; if (w) return { water: 'The water', fire: 'The fire under you', vent: 'The vent under you', spore: 'The spores' }[w] || 'The ground under you'; return this.dotsMe.find(p => p.w)?.w ? 'The Mill Wheel' : this.dotsMe.length ? 'Burning' : 'The tide'; }
  takeHit(d, ty, e) {
    if (this.over) return false; d *= 1 + this.tideUp * .12; const D = this.D, S = this.S; const ev = Math.min(.6, evaC(D.evasion, this.map.tier) + this.buffs.eva / 100), sure = !!e?.sure || S.f_slate && this.callT === this.turn; // a blow that was wound up for a turn always lands
    if (!sure && this.luck('dodge') < ev) { this.emit({ t: 'dodge', id: e?.id }); if (this.tale) this.tale.ev++; if (S.f_dodgemom) this.gainMom(); return; }
    if (!sure && this.luck('block') * 100 < Math.min(40, S.block)) { this.emit({ t: 'block', id: e?.id }); if (this.tale) this.tale.bl++; const M = this.K.main; if (S.f_riposte && e && e.hp > 0 && this.ents.has(e.id) && M && !M.minion) { this.emit({ t: 'cast', id: M.id, ty: M.sk.ty, shape: 'riposte', y: e.y, c: e.c, rad: 0, cells: [[e.y, e.c]] }); this.hit(M, e, .6); this.explosions(); } return; }
    if (ty === 'phys' || S.f_armourall) d *= 1 - armourRed(D.armour, d); if (ty !== 'phys') d *= 1 - D.res[ty] / 100;
    d *= S.more_taken * IT.guard(this, e); if (this.map.m.mburn && ty !== 'dot') this.dotsMe.push({ d: d * this.map.m.mburn / 100, n: 2 });
    if (e && ty !== 'dot') d = softBlow(this, d, e); if (S.f_nohit) { this.dotsMe.push({ d: d / 3, n: 2 }); d /= 3; } this.src = e; this.lose(d, ty); this.src = null; if (e && !this.fell && !this.over) { if (!e.graze && !this.stood && (S.f_slate || this.ending && IT.braced(this))) { this.stood = 1; this.poise(HOLD.firm, 'firm'); } if (e.graze) this.scraped = 1; } return true;
  }
  // straight: it cannot be written on a slate
  lose(d, ty, straight) { const b = Math.min(this.barrier, d); this.barrier -= b; d -= b; let owed = 0; if (this.S.f_slate && d > 0 && ty !== 'debt' && !straight) { owed = this.toSlate(d); d -= owed; if (owed) this.owe(owed); } const w = Math.min(this.ward, d); this.ward -= w; d -= w; if (d > 0) this.wound = 1; this.life -= d; const by = this.culprit(ty); if (this.tale) { const q = this.tale.took.find(q => q.n === by); if (q) { q.d += d + w + b; q.k++; } else this.tale.took.push({ n: by, d: d + w + b, k: 1, gz: this.src?.graze ? 1 : 0, ...(ty in D0RES ? { el: ty } : {}) }); } this.emit({ t: 'ouch', d: d + w + b, ty, by, id: this.src?.id, gz: this.src?.graze ? 1 : 0, of: this.D.life + this.D.ward, ...(owed ? { owed: Math.round(owed) } : {}), br: this.ending && ty !== 'dot' && ty !== 'debt' ? IT.braced(this) : 0, life: Math.max(0, this.life), ward: this.ward, bar: this.barrier, big: d + w > (this.D.life + this.D.ward) * .2 }); if (this.life <= 0) this.die(); }
  die() {
    this.portals--; this.h.st.deaths++; if (this.portals <= 0) { this.life = 0; this.over = 'lost'; this.say('', pick(FALLS[2]), 'fall'); this.emit({ t: 'over', w: 0, tale: this.tale }); return; }
    this.life = this.D.life; this.ward = this.D.ward; this.barrier = this.D.life * .5; this.dotsMe = []; this.debt = 0; this.fell = 1; const line = pick(FALLS[this.portals > 1 ? 0 : 1]); this.emit({ t: 'portal', n: this.portals, line, tale: this.tale && { ...this.tale, took: this.tale.took.slice() }, ...this.snap() });
    for (const f of this.flasks) f.c = f.max;
  }
  // was there a free step left to a square where next to nothing would have landed? Written down before the blows fall, so that a fall can say so
  missed() { if (!(this.free > 0) || !this.canStep() || this.stepCost()) return 0; const now = IT.danger(this, this.me.y, this.me.c); if (now < this.D.life * .08) return 0; let b = now; for (const s of this.steps().values()) b = Math.min(b, IT.danger(this, s.y, s.c)); return b < now * .35 ? now - b : 0; }
  endTurn() {
    if (this.over || this.halt) return; this.firm = this.stood = 0; this.tale = { took: [], slip: 0, slipD: 0, ev: 0, bl: 0, br: IT.braced(this, 1), ...(this.fore || !this.ents.size ? {} : { step: this.missed() }) }; this.held = this.hand.length; if (this.S.f_stash) this.hide(); IT.endHand(this); if (!this.S.f_retain) { this.disc.push(...this.hand.filter(c => !c.cage)); this.hand = this.hand.filter(c => c.cage); } this.emit({ t: 'end' }); this.ending = 1; this.carry = 0; this.fell = 0; this.ticked = null;
    for (const p of this.dotsMe) { if (this.fell || this.over) break; this.lose(p.d * IT.dotf(this), 'dot'); p.n--; } if (this.over) return; this.dotsMe = this.dotsMe.filter(p => p.n > 0);
    if (this.S.f_slate && this.debt && this.dueIn() === 1 && !this.fell) { const v = this.debt; this.debt = 0; this.emit({ t: 'collect', v }); this.lose(v, 'debt'); if (this.over) return; }
    this.minionAct(1); CREWB.actAll(this); this.tickDots(); if (this.ents.size && this.S.k_berth && this.turn % 2) { this.emit({ t: 'berth' }); if (this.light) this.collapse(); } else if (this.ents.size) this.enemies();
    if (this.over) return; GROUND.endTurn(this); if (this.over) return; if (this.W) { WORLD.endTurn(this); if (this.over) return; } if (this.ents.size && !this.fell && IT.tide(this)) { this.lose(IT.tide(this), 'dot', 1); if (this.over) return; if (this.fell) BOARD.land(this); } if (this.map.eg) { EG.endTurn(this); if (this.over) return; }
    for (const e of this.ents.values()) { if (e.shockT && !--e.shockT) e.shock = 0; if (e.hexT && !--e.hexT) e.hex = 0; if (e.chill) e.chill--; }
    this.rot = this.rotNext; this.rotNext = 0; const S = this.S;
    this.barrier = 0; if (S.regen) this.heal(this.D.life * S.regen / 100); if (!this.map.m.nowd) this.ward = Math.max(this.ward, Math.min(this.D.ward, this.ward + this.D.ward * S.wardrate / 100));
    this.emit({ t: 'tale', ...this.tale, firm: this.firm || 0 }); this.tale = null;
    if (this.W) { WORLD.turnOver(this); if (this.over) return; return this.startTurn(); }
    this.waveTurn++; const rush = (this.map.m.rush || 0) + (this.ap.rush || 0); if (rush && this.waveTurn === 3 && this.ents.size && !this.boss) for (let i = 0; i < Math.min(3, rush); i++) this.add(wpick(monHere(this.map.bio, this.map.tier), k => MON[k].w), 0); if (this.queue.length) this.fill(); else if (this.fog?.on && !this.fog.all) { } else if (!this.ents.size && this.wi < this.waves.length - 1) this.nextWave(); else if (!this.ents.size && this.wi >= this.waves.length - 1) { this.win(); return; }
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
  // the monsters' turn is in board.js
  bossAct(e) {
    if (e.guard) e.guard = 0; const reel = e.staggered ? STAG.blow : 1; if (MOVES[e.int]?.x) e.acted = 1; /* a blow, not a breath */ if (e.staggered) { e.staggered = 0; e.stag = 0; e.bar = (e.bar || STAG.bar) * STAG.more; this.emit({ t: 'recover', id: e.id }); } e.stag = Math.max(0, e.stag - .08);
    let k = e.int; if (k === 'berth' && [...this.ents.values()].some(x => x.name)) k = 'guard'; const M = MOVES[k], ch = e.chill ? .7 : 1, d = e.dmg * this.moveX(e, M) * ch * reel; if (M.charge && !e.ready) { e.ready = 1; this.emit({ t: 'charge', id: e.id }); return; } e.ready = 0; e.sure = M.charge ? 1 : 0; let landed = false; BOARD.tell(this, e, M.x ? 1 : 0); this.emit({ t: 'atk', id: e.id, big: 1, k, sq: BOARD.squares(this, e) }); this.beat(180);
    if (M.x) landed = BOARD.bossStrike(this, e, d, M.per === 'hand' ? Math.min(5, this.held) : M.hits || 1); e.sure = 0; if (this.over || e.hp <= 0) return;
    if (k === 'summon') for (let i = 0; i < 3 + (this.map.tier > 8 ? 1 : 0); i++) this.add(pick(BIOMES[this.map.bio].mon), R() < .2 ? 1 : 0, this.map.eg ? { noloot: 1 } : {}); if (k === 'guard') e.guard = 1; const heals = this.tideUp ? 0 : 1; /* nobody mends once the tide is up, or a fight could stand still for ever */ if (heals && k === 'mend') e.hp = Math.min(e.max, e.hp + e.max * .08); if (heals && k === 'drain' && landed) e.hp = Math.min(e.max, e.hp + e.max * .04); if (heals && (k === 'mend' || k === 'drain' && landed)) this.emit({ t: 'mend', id: e.id, hp: e.hp }); if (k === 'hush' && landed) this.hushed = 1; if (M.cards && landed) this.moored = -M.cards; if (M.rival) EG.spawnRival(this, pick(SALVORS).id, { life: .6, noloot: 1 }); if (k === 'rot' && landed) this.rotNext = 1;
    if (k === 'levy' && landed) this.levied = 1; if (heals && k === 'motion' && this.ents.size > 3) { e.hp = Math.min(e.max, e.hp + e.max * .1); this.emit({ t: 'mend', id: e.id, hp: e.hp }); } if (k === 'grind' && landed && !this.fell) { const g = e.dmg * M.dot * ch; this.dotsMe.push({ d: g * (1 - armourRed(this.D.armour, g)) * this.S.more_taken, n: 3, w: 'The Mill Wheel is still grinding you' }); }
    if (k === 'drag') for (const x of [...this.ents.values()]) if (!x.boss && !x.frz && x.hp > 0) { const q = x.sp; x.sp = 2; x.sure0 = 1; BOARD.walk(this, x); x.sure0 = 0; x.sp = q; }
    this.turnWheel(e);
    if (!this.turnPhase(e)) this.setIntent(e, e.mv + 1);
  }
  // gate guardians and the Gravetide change their pattern once, at half life, and always show the next move first
  turnPhase(e) { if (!e.boss.mv2 || e.half || e.hp > e.max / 2) return false; e.half = 1; this.emit({ t: 'phase', id: e.id, n: e.boss.n }); this.setIntent(e, 0); return true; }
  // ----- loot -----
  // who has what, settled when the map is built, so that you can see it before you fight for it: worn by a leader, in a chest off the path, on the boss, or on one of a pack
  dress() {
    const W = this.W, P = this.lp, t = this.map.tier, ap = this.ap, some = n => Math.floor(n) + (R() < n % 1 ? 1 : 0), all = W.packs.flatMap(p => p.mem), lead = W.packs.filter(p => !p.bare).map(p => p.mem[0]).filter(Boolean); for (const m of all) { delete m.o.wears; delete m.o.wtell; } if (this.map.gd === 1) return;
    const load = (m, c) => { (m.o.loot = m.o.loot || []).push(c); }, any = () => R() < .5 && (W.boss || this.map.aim) ? null : pick(all.filter(m => !m.o.wears)) || null, put = c => { const m = any(); m ? load(m, c) : this.bossLoot.push(c); };
    // the hard side of a fork first, then the packs on the way, then those off it
    const L = shuffle(lead.slice()).sort((a, b) => (b.hard || 0) - (a.hard || 0)), n = Math.min(L.length, LOOT.wornMax, some(P.worn));
    for (const m of L.slice(0, n)) { const it = R() < P.named / 2 / Math.max(1, P.worn) ? makeUnique(dropLvl(t, 2), null, 0, this.h) : ap.nogear ? null : this.wanted(dropLvl(t, m.hard ? 2 : 1), m.hard); if (!it) continue; if (m.r < 1) m.r = 1; m.o.wears = it; m.o.wtell = IT.tell(this.h, it)?.t; if (m.o.carry && W.packs.length) { const c = m.o.carry; delete m.o.carry; const q = pick(all.filter(x => x !== m && !x.o.wears)); if (q) q.o.carry = [...(q.o.carry || []), ...c]; else this.bossLoot.push(...c); } }
    for (let i = some(P.ember); i > 0; i--) put({ k: 'cur' }); for (let i = some(P.gem); i > 0; i--) put({ k: 'gem' });
    for (const p of W.packs) { const m = p.mem[0]; if (!m) continue;
      if (p.w.k === 'vault') for (let i = ap.vaultx || 1; i > 0; i--) { for (let j = 1 + (ap.vaultn || 0); j > 0; j--) if (!ap.nogear) load(m, { k: 'item', it: this.find(dropLvl(t, 2)) }); for (let j = 1 + (ap.vaultc || 0); j > 0; j--) load(m, { k: 'cur' }); }
      if (p.w.rift || p.w.k === 'rift') { const f = 1 + (ap.riftq || 0) / 100, q = some(3 * f * (this.map.eg?.glass || 0)); if (q) load(m, { k: 'glass', n: q }); if (!ap.nogear && socketCount(this.h) && R() < .35 * f) load(m, { k: 'item', it: this.find(dropLvl(t, 2), { kind: 'jewel' }) }); } }
    W.things.filter(x => x.k === 'chest').forEach((x, i) => { if (!i && !ap.nogear) { x.it = this.wanted(dropLvl(t, 2)); x.slot = kindOf(x.it); x.wt = IT.tell(this.h, x.it)?.t; } });
  }
  // a Found item for this hero, with the mark of the place if it takes one
  find(il, o = {}, e) { const it = makeItem(il, 2, { h: this.h, luck: this.lp.luck, ...o }); if (this.map.eg) EG.markItem(this, it, e); return it; }
  // what a leader wears is better than what you have on, or a real choice against it: a few tries, then the best of them. fine: with a line at its best tier
  wanted(il, fine) { let b = null, bv = -1e9; const n = LOOT.seek, slots = new Set([...this.W.packs.flatMap(p => p.mem), ...this.W.things].map(m => m.o?.wears || m.it).filter(Boolean).map(kindOf)); for (let i = 0; i < n; i++) { const it = this.find(il); if (slots.has(kindOf(it)) && i < n - 2) continue; if (fine) bestMod(it); const k = IT.worthIt(this.h, it); if (k.why) return it; if (k.v > bv) { bv = k.v; b = it; } } return b || this.find(il); }
  // a chest off the path: one of them holds a piece you can name from outside, any other an ember
  openThing(x) { const at = { y: this.me.y, c: this.me.c }; if (x.it) this.give(x.it, at); else this.fall({ k: 'cur' }, at); }
  // twice: a Gilt card, which doubles the small things and never what a leader wears
  drop(e, twice) {
    if (e.noloot) return; const P = this.lp; this.salt += LOOT.salt[e.r] * (1 + LOOT.saltT * (this.map.open ? OPEN.of(this, e) : this.map.tier)) * P.salt * (this.map.open ? OPEN.worth(this, e) : 1);
    if (e.wears && !twice) this.give(e.wears, e); for (const c of (e.boss ? this.bossLoot : e.loot) || []) if (!twice || c.k !== 'item') this.fall(c, e);
  }
  fall(c, e) {
    if (c.k === 'item') return this.give(c.it, e); if (c.k === 'gem') return this.gem(e); if (c.k !== 'cur') return EG.give(this, c, e);
    let id = c.id || wpick(Object.keys(CUR), k => CUR[k].w); if (!c.id && id === 'flux' && R() * 100 < (this.ap.emberfine || 0)) id = wpick(Object.keys(CUR).filter(k => k !== 'flux'), k => CUR[k].w); const n = R() * 100 < (this.ap.emberpair || 0) ? 2 : 1; this.cur[id] = (this.cur[id] || 0) + n; this.emit({ t: 'drop', k: 'cur', id, n, y: e.y, c: e.c });
  }
  give(it, e) { this.loot.push(it); const T = IT.tell(this.h, it); this.emit({ t: 'drop', k: 'item', r: it.r, n: it.n, slot: kindOf(it), y: e.y, c: e.c, ...IT.found(this.h, it), rank: IT.rank(it).k, rn: IT.rank(it).n, up: T?.up ?? 0, tell: T?.t, more: T?.more, ...(it.r === 3 ? { line: lastLine(it) } : {}) }); if (it.r === 3 && this.ap.uniqpair && !it.twin) { let b, g = 0; do b = makeUnique(it.il, null, 0, this.h); while (b.u === it.u && g++ < 20); b.twin = 1; this.give(b, e); delete b.twin; } }
  gem(e) { const id = pick(gemPool(this.h)); this.newGems.push(id); this.emit({ t: 'drop', k: 'gem', id, y: e.y, c: e.c }); }
  takeBoon(i) { const b = this.offer[i]; this.offer = null; this.wearBoon(b); this.emit({ t: 'state', ...this.snap() }); }
  // ----- Fog -----
  wantFog() { return this.portals > 1 && (this.life + this.ward) > (this.D.life + this.D.ward) * .5; }
  takeFog(yes) { if (!this.offerFog) return; const o = this.offerFog; this.offerFog = null; if (yes) EG.fogIn(this, o); this.emit({ t: 'state', ...this.snap() }); }
  win() { if (this.over) return; eg(this.map)?.onWin(this); this.over = 'won'; this.emit({ t: 'over', w: 1 }); }
  // ----- autopilot -----
  autoStep() {
    if (this.over) return false; if (this.offerRoad) return this.takeRoad(this.life < this.D.life * .6 ? 0 : 1); if (this.offerFog) { this.takeFog(this.wantFog()); return true; } if (this.W && !this.offer && WORLD.auto(this)) return true; if (this.offer) { this.takeBoon(0); return true; } if (this.life < this.D.life * .5 && this.flasks[0].c >= this.flasks[0].max / 2) { this.drink(0); return true; }
    if (globalThis.HINTS?.[this.h.cls]?.(this)) return true; if (this.doTactic(BOARD.tactics(this))) return true; let b = null; this.hand.forEach((card, i) => {
      if (!this.canPay(card)) return; if (this.K[card.s].kind === 'crew') { const p = CREWB.bestPlace(this, this.K[card.s]); if (p && (!b || 1.6e9 > b.v)) b = { v: 1.6e9, i, y: p[0], c: p[1] }; return; } const I = IT.card(this, card), c = this.costOf(card); if (c > this.mana && (this.life < this.D.life * .55 || this.debt > this.D.life * .35)) return; this.look = card; let v = 0, p = { y: 0, c: 0 };
      if (I.kind === 'rite') { const n = this.ents.size, more = this.mana - c > 0; v = { warhorn: more ? 1.5 : 0, hex: more && n > 2 && ![...this.ents.values()].some(e => e.hexT) ? 2 : 0, slipstream: this.hand.length < 8 ? 3 : 0, bastion: this.life < this.D.life * .75 ? 1.2 : .1, bloodletting: this.life > this.D.life * .7 ? 2 : 0, detonate: [...this.ents.values()].some(e => e.pois.length > 1 || e.burn) ? .8 : 0, undertow: [...this.ents.values()].some(e => BOARD.gap(e, this.me.y, this.me.c) <= 2) ? .7 : 0 }[I.id] * 1e9; if (this.S.f_minstrike && this.minions.length) v += 1e9; }
      else if (I.minion) { v = (this.minions.length < this.D.cap ? 1.8e9 : I.total * I.sk.mhits * this.minions.length * .75 / Math.max(.5, c)); if (!this.ents.size && this.minions.length >= this.D.cap) v = 0; } else { const q = this.best(I); if (q) { p = q; v = q.v / Math.max(.5, c); } if (v && this.mana - c < 1 && IT.danger(this, this.me.y, this.me.c) > (this.life + this.ward) * .5) v *= .001; }
      if (v > 0 && (!b || v > b.v)) b = { v, i, y: p.y, c: p.c };
    }); this.look = null;
    if (b) return this.play(b.i, b.y, b.c); if (this.mana < 1 && this.flasks[1].c >= this.flasks[1].max / 2 && this.ents.size > 4) { this.drink(1); return true; } this.endTurn(); return true;
  }
}
// ---------- the plan of what one map holds. dress(), settle() and the odds on every screen read this and nothing else ----------
// worn: leaders who wear a piece. named: Named finds a map, half of them worn, half in the boss's chest. luck: added to the chance of the best tier. ember, gem: how many. salt: times. show, keep: the boss's chest
function lootPlan(S, map, ap) {
  const t = map.tier, x = k => 1 + (ap[k] || 0) / 100, half = map.eg?.free ? .5 : 1, more = 1 + (S.iiq + map.iiq) / 100, iir = Math.max(0, S.iir + map.iir), nocap = !!map.eg?.nocap;
  return { worn: LOOT.worn * half * (1 + ((ap.gear || 0) + map.iiq / 2) / 100), named: (LOOT.named(t) * x('uniq') * Math.sqrt(1 + iir / 100) + (nocap ? 0 : ((ap.bossu || 0) + (map.g ? 25 : 0)) / 100)) * half, luck: iir / 100, ember: (LOOT.ember(t) * x('embers') * (1 + (more - 1) / 2) + (nocap ? 0 : ap.bossc || 0)) * half, gem: LOOT.gem * x('gems') * more * half, salt: more * half, show: LOOT.chest.show + (ap.bossn || 0), keep: LOOT.chest.keep + (ap.boss2 ? 1 : 0) + (ap.bossagain ? 1 : 0) };
}
// one modifier raised to the best tier the item level allows: what bosses and named rivals wear
const bestMod = it => { const L = it.mods.filter(m => !AFX[m.a].tv && AFX[m.a].cls !== 'trade'); if (L.length && !IT.prized(it)) { const m = pick(L); m.t = TIER_L.findIndex((l, i) => i && it.il >= l); m.v = rollVal(m.a, m.t); if (AFX[m.a].k2) m.v2 = IT.rollVal(m.a, m.t, 1); } return it; };
const dropLvl = (tier, r) => Math.min(86, 1 + tier * 4.3 + (r > 1 ? 2 : 0));
// Named finds. from: the list of whoever has it. all: only from that list. With a hero, seven in ten come from his class's own list, the ones he has never found first; and whoever has it leans to his own shelf
const uniqW = u => u.il > 40 ? 6 : 10;
function uniqOdds(il, from, all, h) {
  const ok = u => !h || IT.fitsNamed(h, u); let own = (from || []).filter(i => UNIQ[i] && UNIQ[i].il <= il); if (own.some(i => ok(UNIQ[i]))) own = own.filter(i => ok(UNIQ[i])); else if (all && h) all = 0; if (all && own.length) return UNIQ.map(u => own.includes(u.i) ? 1 / own.length : 0);
  const w = (u, k) => u.il > il || !ok(u) ? 0 : uniqW(u) * (own.includes(u.i) ? 4 : 1) * (h && !h.ledger?.u?.[u.i] ? k : 1), A = UNIQ.map(u => h && u.cls?.includes(h.cls) ? w(u, 4) : 0), B = UNIQ.map(u => w(u, 1.5)), a = A.reduce((x, y) => x + y, 0), b = B.reduce((x, y) => x + y, 0), q = a ? LOOT.own : 0; return UNIQ.map((u, i) => (a ? q * A[i] / a : 0) + (b ? (1 - q) * B[i] / b : 0));
}
function makeUnique(il, from, all, h) { const P = uniqOdds(il, from, all, h); return makeItem(il, 3, { u: wpick(UNIQ, u => P[u.i]).i }); }
// the boss's chest: one piece for damage, one for staying alive, and an odd one, which is a Named find, a gold line, or a line at its very best
function bossChest(h, C) {
  const P = lootPlan(C.S, C.map, C.ap), il = dropLvl(C.map.tier, 3), n = LOOT.chest.of, at = { boss: C.boss?.boss || C.map.aim && BOSSES[C.map.boss] || undefined }, best = (kinds, by) => { let b = null, bv = -1e9; for (let i = 0; i < n; i++) { const it = C.find(il, { kind: pick(kinds), luck: P.luck }, at), v = IT.compare(h, it)?.[by] ?? -99; if (v > bv) { bv = v; b = it; } } return b; }, out = [], base = P.named / 2;
  h.dry = (h.dry || 0) + 1; if (C.loot.some(i => i.r === 3)) h.dry = 0; let N = Math.floor(base) + (R() < base % 1 ? 1 : 0); if (!N && h.dry >= LOOT.dry) N = 1; if (N) h.dry = 0;
  const odd = () => { const it = C.find(il, { luck: P.luck, kind: R() < LOOT.chest.trade && il >= LOOT.trade.il ? pick(['gloves', 'boots', 'off', 'amulet']) : undefined }, at); if (it.il >= LOOT.trade.il && ['gloves', 'boots', 'off', 'amulet'].includes(kindOf(it))) IT.tradeOn(it, h.cls); else bestMod(it); return it; }, Y = socketCount(h) ? ['jewel'] : [];
  if (C.map.aim) P.show = AIMS.show(C, P.show); for (let i = 0; i < P.show; i++) { const it = i === 0 ? best(['weapon', 'gloves', 'amulet', 'ring', 'off', ...Y], 'dmg') : i === 1 ? best(['helm', 'chest', 'gloves', 'boots', 'belt', 'off'], 'tough') : N-- > 0 ? makeUnique(il, at.boss?.u, 0, h) : odd(); if (it.r === 3 || !C.ap.nogear) out.push(it); }
  if (C.ap.nogear && N-- > 0) out.push(makeUnique(il, at.boss?.u, 0, h)); return { items: out, keep: P.keep };
}
// what a gem is good for. A gem of another class never turns up, and neither does a support, a rite or a vow that does nothing for the skills in use
const gemMine = (h, id) => { const o = Object.keys(GEMS.own).filter(c => GEMS.own[c].includes(id)); return !o.length || o.includes(h.cls); };
function gemFits(h, id) {
  if (!gemMine(h, id)) return false; if (SKILLS[id] || GEMS.own[h.cls].includes(id)) return true; const S = h.skills, K = [S.main.id, S.second.id].map(x => SKILLS[x]).filter(Boolean), M = K[0], ail = k => K.some(s => (s.ail?.[k] || 0) >= 30) || [...S.main.s, ...S.second.s].some(x => SUPPORTS[x]?.m[k] >= 30);
  if (SUPPORTS[id]) return ['main', 'second'].some(sl => SKILLS[S[sl]?.id] && supHelps(h, id, sl));
  if (CREW[id]) return true; if (AURAS[id]) return id === 'stormherald' || id === 'frostherald' || id === 'cinderherald' ? false : id !== 'packcall';
  if (id === 'detonate') return !!M.dot || ail('burnC') || ail('poisonC'); if (id === 'bloodletting') return !M.tags.includes('minion');
  if (id === 'wire') return ail('shockC'); if (id === 'brittle') return ail('freezeC') || K.some(s => s.ty === 'cold'); if (id === 'trail') return ail('burnC') || ail('poisonC') || ail('bleedC'); return true;
}
// does this support change what the skill in that place does? Measured, in an empty socket
const STILL = ['more_dmg'], supHelps = (h, id, sl) => { const s = h.skills[sl]; if (!supFits(id, SKILLS[s.id])) return false; const D = derive(h, collect(h)), a = buildSkill(h, D, s.id, [], sl), b = buildSkill(h, D, s.id, [id], sl), m = SUPPORTS[id].m, dot = I => I.sk.dot ? I.total * I.dotMul * I.dur : 0; if (m.more_dot || m.ailT) return !!a.sk.dot || ['burnC', 'poisonC', 'bleedC'].some(k => a.S[k] >= 30); if (m.critb || m.critm) return !a.sk.dot && !a.S.f_nocrit; if (m.rad) return b.rad !== a.rad; if (m.proj || m.chain) return b.proj !== a.proj || b.chain !== a.chain || b.total > a.total * 1.1; if (m.cost) return b.cost < a.cost && b.cost >= (sl === 'main' ? 1 : 0); if (m.leech && a.minion) return false; if (m.expC || m.cull || m.hexhit || m.copies || m.ramp || m.leech || m.echo || m.cap || m.pen) return true; return b.total + estAil(b) > (a.total + estAil(a)) * 1.02 || dot(b) > dot(a) * 1.02; };
const gemPool = h => { const L = [...Object.keys(SKILLS), ...Object.keys(SUPPORTS), ...Object.keys(SUPPORTS), ...Object.keys(RITES), ...Object.keys(AURAS), ...Object.keys(CREW), ...Object.keys(KNACKS), ...Object.keys(KNACKS)]; return h ? L.filter(id => gemFits(h, id)) : L; };
const gemOf = id => SKILLS[id] ? { k: 'skill', ...SKILLS[id] } : SUPPORTS[id] ? { k: 'support', ...SUPPORTS[id] } : RITES[id] ? { k: 'rite', ...RITES[id] } : CREW[id] ? { k: 'crew', ...CREW[id] } : KNACKS[id] ? { k: 'knack', ...KNACKS[id] } : { k: 'aura', ...AURAS[id] };
const gemArt = id => globalThis.ARTAS?.[id] || (SUPPORTS[id] ? 'sup/' : CREW[id] ? 'skill/cr_' : KNACKS[id] ? 'knack/' : 'skill/') + id;
// three gems to choose from, every one of use to this class and, if it is a support, to the skills in use
function gemChoice(h) {
  const out = new Set(), S = h.skills, maps = h.st?.maps || 0, P = gemPool(h), fresh = T => shuffle(P.filter(id => T[id] && !h.gems[id]));
  // the class's second main skill, and later its third, is one of the three until it is taken
  GEMS.mains[h.cls].forEach((id, i) => { if (SKILLS[id] && !h.gems[id] && maps >= GEMS.from[i] && out.size < 1) out.add(id); });
  // an open place with nobody to put in it: one of the three will fill it
  const spare = T => Object.keys(T).some(id => h.gems[id] && !(S.crew || []).includes(id) && !(S.kn || []).includes(id)), want = (T, L, n) => (L || []).slice(0, n).filter(Boolean).length < n && !spare(T); if (want(KNACKS, S.kn, knackSlots(h))) for (const id of [...new Set(fresh(KNACKS))].slice(0, 2 - out.size)) out.add(id); else if (want(CREW, S.crew, crewSlots(h))) for (const id of [...new Set(fresh(CREW))].slice(0, 2 - out.size)) out.add(id);
  // the rest: new ones first. A gem you own only comes again if it is in use, because then a second one makes it stronger
  const used = new Set([S.main.id, S.second.id, S.rite, S.aura, ...S.main.s, ...S.second.s, ...(S.crew || []), ...(S.kn || [])]), rest = shuffle(P.filter(id => !h.gems[id] || used.has(id) && R() < .3)); /* in the first maps a gem on offer always makes one of your cards better: the lesson says green means better, and it has to be true */ const helps = id => { if (!SUPPORTS[id]) return !SKILLS[id] || maps > 2; const p0 = power(h).dmg, n = h.gems[id] || 0; h.gems[id] = n + 1; let ok = 0; for (const k of ['main', 'second']) { const s = h.skills[k], m = supSlots(h, k); if (!ok && !s.s.slice(0, m).includes(id)) for (let i = 0; i < m && !ok; i++) { const w = s.s[i]; s.s[i] = id; try { ok = power(h).dmg > p0 * 1.02; } catch (e) { } s.s[i] = w; } } if (n) h.gems[id] = n; else delete h.gems[id]; return ok; };
  if (maps < 6) for (const id of rest) { if (out.size >= 3) break; if (helps(id)) out.add(id); } for (const id of [...rest, ...shuffle(P.slice())]) { if (out.size >= 3) break; out.add(id); } return shuffle([...out]);
}
// the first choice of a Named item: pieces for different builds of the class (FIRSTNAMED), never one that is only numbers
function firstNamed(h, il) { const L = [], own = u => h.ledger?.u?.[u.i], add = ns => { const P = ns.map(n => UNIQ.find(u => u.n === n)).filter(u => u && u.il <= il && !L.some(x => x.u === u.i)), Y = P.filter(u => !own(u)), u = (Y.length ? Y : P)[0]; if (u) L.push(makeItem(il, 3, { u: u.i })); }; for (const ns of FIRSTNAMED[h.cls]) add(ns); let g = 0; while (L.length < 3 && g++ < 60) { const it = makeUnique(il, null, 0, h); if (IT.ruled(UNIQ[it.u]) && !L.some(x => x.u === it.u)) L.push(it); } return L; }

// Auto may play a place up to the highest tier you have won there yourself. h.done[id] holds that tier; wins from before 6.1 left a 1, which counts as the place's own tier. Never a gate or the Gravetide. The Fathoms always
const autoTier = (h, id) => { const n = ATL[id]; return n && !n.g && h.done[id] ? Math.max(n.tier, +h.done[id] || 0) : 0; }, autoOk = (h, map) => !map.kp && map.tier <= autoTier(h, map.id);
// settle a finished map into the hero
function settle(h, C) {
  const won = C.over === 'won', G = eg(C.map), place = !!ATL[C.map.id], first = won && place && !C.map.eg?.nocap && !h.done[C.map.id], res = { won, first, kills: C.kills, turns: C.turn, items: C.loot, cur: C.cur, gems: C.newGems, up: 0, notes: [] };
  const home = C.over === 'home', lose = won || home ? 1 : .6; res.xp = Math.round(C.xp * lose * (won ? 1.15 : 1)); res.lv = { from: C.lvl0 ?? h.lvl, x0: C.xp0 ?? h.xp / xpNeed(h.lvl) }; gainXp(h, Math.max(0, res.xp - (C.xpPaid || 0))) /* what a level gained on the shore has already used is not paid twice, and is never taken back */; res.up = h.lvl - res.lv.from; Object.assign(res.lv, { to: h.lvl, x1: h.xp / xpNeed(h.lvl) }); res.opens = [...(C.opens || []), ...(h.opened || [])]; delete h.opened; for (const k in C.cur) h.cur[k] = (h.cur[k] || 0) + C.cur[k]; for (const g of C.newGems) h.gems[g] = (h.gems[g] || 0) + 1; res.melt = []; res.items = C.loot.filter(it => { const o = IT.gain(h, it); if (o !== it) { res.melt.push(o); res.notes.push(`Your second ${it.n} melted into the first. It keeps the better of each number.`); } return o === it; }); res.salt = Math.round(C.salt * lose); h.dust += res.salt;
  const sea0 = typeof OPEN !== 'undefined' ? OPEN.mark(h) : 0; if (won && typeof OPEN !== 'undefined') { const q = OPEN.chartWon(h, C.map); if (q) res.shore = q; }
  if (won) {
    h.st.maps++; if (C.map.id === 'abyss') { h.depth++; } else if (place && (!C.map.eg?.nocap || h.done[C.map.id])) { const id = C.map.id, was = autoTier(h, id); /* a run with no boss proves nothing new */ h.done[id] = Math.max(+h.done[id] || 0, C.map.eg?.nocap ? 1 : C.map.tier); if (was && autoTier(h, id) > was) res.notes.push(`Auto can now play ${ATL[id].n} up to tier ${autoTier(h, id)}.`); h.maxTier = Math.max(h.maxTier, Math.min(17, C.map.tier)); }
    const asc = [4, 8, 12, 16].filter(t => h.maxTier >= t || Object.keys(h.done).some(id => ATL[id].tier >= t)).length; if (asc > h.ascPts) { h.ascPts = asc; res.asc = h.asc ? 'point' : 'path'; } /* the moment at the end of the map says so: moments.js */ if (first && ATL[C.map.id].tier % 4 === 0) { h.bonusPts++; res.opens.push({ k: 'point', n: 'A bonus passive point', d: 'For the first map of this depth.' }); }
    if (first && ATL[C.map.id].g) { h.bonusPts++; res.notes.push('You earned a passive point for clearing a gate.'); } if (TR.page(h, C.map.tier)) { res.page = 1; res.notes.push(`You found a page of the street plan, ${h.pages} of ${PAGES.n}. It gives you a passive point.`); }
    if (first) res.notes.push('You earned a chart point. Spend it in Soundings, the chart passives.'); if (C.map.id === 'tide' && first) res.notes.push('You beat the Gravetide. The lamps under the marsh are still lit.');
    res.choice = gemChoice(h);
    if ((C.boss || C.map.aim && AIMS.chest(C)) && C.map.gd !== 1 && !C.map.eg?.nocap && !C.map.eg?.clock) {
      if (h.chest) while (h.chest) IT.takeChest(h, IT.bestOf(h, h.chest.items)); const Q = bossChest(h, C); if (Q.items.length) { h.chest = Q; res.chest = Q.items.slice(); res.chestKeep = Q.keep; }
      if (C.map.tier >= LOOT.first && !h.named1) { h.named1 = 1; h.dry = 0; const L = firstNamed(h, dropLvl(C.map.tier, 3)); h.named = L; res.named = L.slice(); }
    }
  }
  if (won && typeof OPEN !== 'undefined') res.rise = OPEN.won(h, C, sea0); /* the sea goes back: what rose on the shores */
  if (!C.map.open) h.nodes[C.map.id] = null; if (typeof EG !== 'undefined') EG.settle(h, C, res); return res;
}
const DUST = [1, 3, 10, 40, 3000];

Combat.live = typeof document !== 'undefined';
if (typeof module !== 'undefined') module.exports = { SAVE_GEN, softBlow, HOLD, usualLife, STAG, ROWS, COLS, ROCK, DEEP, liveRng: () => R, DEEPBOSS, Combat, autoTier, autoOk, newHero, power, buildAll, settle, makeItem, itemMods, canAlloc, canUnalloc, treePoints, supSlots, supFits, gemOf, gemArt, gemLevel, ATLAS, ATL, isOpen, mapInfo, rollMapMods, craft, canCraft, setRng, KIND, atlasPts, socketCount, lines, lastLine, fmt, xpNeed, opensAt, monLvl, kindOf, derive, gemRank, monLife, monDmg, lootPlan, bossChest, uniqOdds, estAil, estHit, dropLvl, makeUnique, heartNodes, atlasSum, addM, collect, DUST, gemPool, gemFits, gemChoice, firstNamed, bestMod, rollRare, rollMod, rollVal, socketCount, gainXp, clamp, nextId, rng, ri, pick, wpick, shuffle, ROWS, COLS, SHARE, SHARE, packSize, crewSlots, knackSlots, RN1, RN2, armourRed, evaC };
// items.js needs everything above, so it is the last thing node loads here; a page loads it with its own tag
if (typeof module !== 'undefined') { globalThis.IT = require('./items.js'); require('./board.js'); require('./crew.js'); globalThis.GROUND = require('./ground.js').GROUND; globalThis.WORLD = require('./world.js').WORLD; globalThis.AIMS = require('./aims.js').AIMS; for (const c of ['pyre', 'storm', 'reaver', 'stalker', 'binder']) require('./cls_' + c + '.js'); require('./fore.js'); }
