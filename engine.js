'use strict';
// GRAVETIDE - the small engine: luck, the generation of saves, a new character, the sea chart, what a level opens, and what a finished map leaves behind.
// A fight is fight.js and run10.js. Who you are is build10.js. Charts, letters, the market and Soundings are endgame.js. No DOM in here.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'), require('./run10.js'));

// ---------- luck ----------
let R = Math.random;
const setRng = f => { R = f; }, rng = () => R();
const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wpick = (a, w) => { let t = 0; for (const x of a) t += w(x); t *= R(); for (const x of a) { t -= w(x); if (t <= 0) return x; } return a[a.length - 1]; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
if (typeof module !== 'undefined') globalThis.rng = rng; // build10.js asks for it by name
const ROWS = 8, COLS = 7, ROCK = -2, DEEP = -3; // the window on the shore, and two old names the field still draws by
let UID = Date.now() % 1e9; const nextId = () => ++UID;
for (const k in CUR) CUR[k].d = GEAR.EMBER[k].d;

// ================= a character =================
// The generation of saves. A character made under a lower number belongs to a game that is gone: it is never loaded, only remembered (studio/front/RESET.md).
// To start everybody afresh again, raise this by one and rewrite the sheet in front.js (NEWS). Nothing else, and no database rule, has to change
const SAVE_GEN = 10;
// the build half is GEAR.fresh. The world half: done {place: highest tier won there}, st what has been counted, hired who works for you, pick three rigs to choose from, pending a fight that waits (Run.snap)
const newHero = cls => { const h = { v: 10, gen: SAVE_GEN, ...GEAR.fresh(cls), hired: {}, pick: null, picks: 0, pending: null, done: {}, st: { kills: 0, maps: 0, deaths: 0, turns: 0 }, at: 0 }; if (typeof EG !== 'undefined') EG.migrate(h); return h; };
const xpNeed = l => GEAR.need(l), treePoints = h => GEAR.points(h);
// ---------- hiring. The first is free, the others want salt. Whoever is hired stays hired ----------
const hirePay = (h, id) => h.hired?.[id] ? 0 : !Object.keys(h.hired || {}).length ? 0 : HIREPAY[HIRES[id].rung] || 0;
const hireOk = (h, id) => h.cls === 'binder' ? 'The dead stand with you. You hire nobody.' : !HIRES[id] ? 'There is nobody of that name.' : h.lvl < HIRES[id].rung ? `At level ${HIRES[id].rung}.` : h.dust < hirePay(h, id) ? `You are ${hirePay(h, id) - h.dust} salt short.` : '';
function hire(h, id) { const why = id == null ? '' : hireOk(h, id); if (why) return { ok: false, why }; if (id != null) { h.dust -= hirePay(h, id); (h.hired ??= {})[id] = 1; } h.hand = id ?? null; return { ok: true, why: '' }; }
// a rig from the three. Two of a kind at most (GEAR.rigChoice)
function takeRig(h, k) { if (!h.pick?.includes(k)) return false; h.rigbag[k] = (h.rigbag[k] || 0) + 1; h.pick = null; h.picks = (h.picks || 0) + 1; return true; }

// everything one level opens for this character, as things with a picture and a name: k is what sort of thing, id its picture where it has one. The moments (moments.js) and the end of a map both read this and nothing else
function opensAt(h, lv) {
  const O = GEAR.OPENS[lv] || [], L = [], solo = h.cls === 'binder', had = l => GEAR.cardsOf(h.cls, l), was = new Set(had(lv - 1));
  for (const id of had(lv)) if (!was.has(id)) L.push({ k: 'card', id, n: CARDS[id].n, d: 'A new card. Put it in your deck on the Skills page.', use: 1 });
  if (O.includes('card5') || O.includes('card6')) L.push({ k: 'place', n: O.includes('card5') ? 'A fifth card' : 'A sixth card', d: O.includes('card5') ? 'Your deck holds five kinds now.' : 'Your deck holds six kinds now, two of each.', use: 1 });
  for (const r of ['rig1', 'rig2', 'rig3']) if (O.includes(r)) L.push({ k: 'rig', n: { rig1: 'Rigs', rig2: 'A second rig on each card', rig3: 'A third rig on each card' }[r], d: r === 'rig1' ? 'A rig changes how one card lands. After every third map you win you choose one.' : 'One more place on every card.', use: 1 });
  if (!solo) for (const id in HIRES) if (HIRES[id].rung === lv) L.push({ k: 'hand', id, n: HIRES[id].n, d: HIRES[id].job + (Object.keys(h.hired || {}).length ? ' Can be hired now.' : ' Would come out with you.'), use: 1 });
  if (!solo) { const o = Object.keys(OATHS).filter(k => OATHS[k].at === lv); if (o.length) L.push({ k: 'oath', n: o.length > 1 ? 'New stones for your hired hand' : 'A new stone for your hired hand', d: o.map(k => OATHS[k].n).join(', ') + '.', use: 1 }); }
  if (O.includes('tree')) L.push({ k: 'tree', n: 'The tree', d: 'Every level gives you a point to spend there.', use: 1 }); L.push({ k: 'point', n: 'A tree point', d: 'And 1 more life.' }); return L;
}
function gainXp(h, x) { const from = h.lvl, up = GEAR.gain(h, Math.max(0, Math.round(x))); for (let l = from + 1; l <= h.lvl; l++) h.opened = [...(h.opened || []), ...opensAt(h, l).map(o => ({ ...o, lv: l }))]; return up; }
const lastLine = it => { let n = 0; for (const c of String(it.id)) n = n * 31 + c.charCodeAt(0) >>> 0; return LASTS[n % LASTS.length].replace(/\{n\}/g, NAMES[Math.floor(n / 7) % NAMES.length]).replace(/([^.] )The (?=[A-Z])/g, '$1the ').replace(/^\w/, m => m.toUpperCase()); };

// ================= the sea chart =================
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
const ATL = Object.fromEntries(ATLAS.map(n => [n.id, n]));
const isOpen = (h, id) => { const n = ATL[id]; if (id === 'tide') return ['g0', 'g1', 'g2'].every(g => h.done[g]); return n.tier === 1 || !!h.done[id] || n.adj.some(a => h.done[a] && ATL[a].tier <= n.tier); };

// ================= what a finished map leaves =================
const BAG = 48; // what is carried and not worn. Past it the oldest Found things of the lowest tier are sold
// h: the character. C: a Run that is over, or one that was left (C.over null counts as lost). Everything it brought home goes into h, and res says what it was
function settle(h, C) {
  const M = C.map, o = C.spoils(), won = o.won, place = !!ATL[M.id], first = won && place && !h.done[M.id], res = { won, first, kills: o.kills, turns: o.turns, hurt: o.hurt, items: o.items, cur: o.embers, other: o.other, notes: [], sold: 0 };
  res.xp = o.xp; res.lv = { from: h.lvl, x0: h.xp / xpNeed(h.lvl) }; gainXp(h, o.xp); res.up = h.lvl - res.lv.from; Object.assign(res.lv, { to: h.lvl, x1: h.xp / xpNeed(h.lvl) }); res.opens = h.opened || []; delete h.opened;
  for (const k in o.embers) h.cur[k] = (h.cur[k] || 0) + o.embers[k]; res.salt = o.salt; h.dust += o.salt; h.dry++;
  for (const it of o.items) { it.nw = 1; h.bag.push(it); if (it.r > 2) h.dry = 0; if (it.u != null) h.ledger.u[it.u] = (h.ledger.u[it.u] || 0) + 1; if (it.kp != null) h.ledger.k[it.kp] = (h.ledger.k[it.kp] || 0) + 1; }
  while (h.bag.length > BAG) { const L = h.bag.filter(x => x.r < 3 && !x.lock && !o.items.includes(x)); if (!L.length) break; const x = L.reduce((a, b) => b.t < a.t ? b : a); h.bag.splice(h.bag.indexOf(x), 1); h.dust += GEAR.sell(x); res.sold++; } if (res.sold) res.notes.push(`Your bag was full. ${res.sold === 1 ? 'One old item was' : res.sold + ' old items were'} sold.`);
  h.st.kills += o.kills; h.st.turns = (h.st.turns || 0) + o.turns; if (won) h.st.maps++; else h.st.deaths++;
  if (won) {
    if (place) { h.done[M.id] = Math.max(+h.done[M.id] || 0, M.tier); h.maxTier = Math.max(h.maxTier, Math.min(17, M.tier)); if (first && ATL[M.id].tier % 4 === 0 || first && ATL[M.id].g) { h.bonusPts = (h.bonusPts || 0) + 1; res.opens.push({ k: 'point', n: 'A bonus tree point', d: ATL[M.id].g ? 'For beating a gate.' : 'For the first map of this depth.' }); } }
    // a rig to choose: after every third map from the level that opens them, when they open, and when a lure asked for it
    if (GEAR.rigPlaces(h.lvl) && (h.st.maps % GEAR.PAY.rig === 0 || M.rig || !h.picks && !h.pick)) { const L = GEAR.rigChoice(h); if (L.length) h.pick = L; } res.choice = h.pick;
  }
  h.last = Date.now(); h.pending = null; if (typeof EG !== 'undefined') EG.settle(h, C, res); return res;
}

if (typeof module !== 'undefined') { module.exports = { SAVE_GEN, BAG, ROWS, COLS, ROCK, DEEP, setRng, liveRng: () => R, rng, ri, pick, clamp, wpick, shuffle, nextId, newHero, xpNeed, treePoints, hire, hireOk, hirePay, takeRig, opensAt, gainXp, lastLine, ATLAS, ATL, isOpen, settle }; Object.assign(globalThis, module.exports); }
