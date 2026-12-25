'use strict';
// GRAVETIDE - town screens, combat input, saving.
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const BAG = 72, KEY = 'gravetide.save.v' + SAVE_GEN, U_DIR = 'assets/ui/';
const U_DRW = ['gr', 'sk', 'it', 'hl'];
let HELD = null; // a fight, or a trip on an open shore, that waits while you are in town: wide.js
let DB = { heroes: [], cur: 0, snd: true, spd: 1, at: 0, seen: 0 }, h = null, tab = 'atlas', C = null, F = null, P0 = null, cache = new Map(), auto = false;

// hooks harbour.js fills in: the bell shop, the fog prompt, and running the same chart again
var uBell = null, uFog = null, uAgain = null;

// ---------- saving: this browser first, then the account when the page is hosted on Claude ----------
let cloud = null, cloudT = 0;
const uAcc = () => typeof ACC !== 'undefined' && ACC.user ? ACC : null, uKey = () => uAcc()?.key() || KEY; // each account has its own drawer in this browser. Every generation of the game has drawers of its own, so an old page left open cannot write into these
// Every character carries hid (its id for good), name, born and at (when it last changed), played (seconds) and log (its journal)
const uHid = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10), uTidy = (s, n = 16) => [...String(s ?? '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, n).join('').trim();
const uStamp = x => { const ok = v => Number.isFinite(v) && v >= 0; if (typeof x.hid !== 'string' || !/^[\w-]{6,40}$/.test(x.hid)) x.hid = uHid(); x.name = uTidy(x.name) || CLASSES[x.cls].n; if (!ok(x.at)) x.at = 0; if (!ok(x.born)) x.born = Date.now(); if (!ok(x.played)) x.played = 0; if (!Array.isArray(x.log)) x.log = []; return x; };
const uWas = new Map(), uBare = x => { const { at, played, last } = x; x.at = x.played = x.last = undefined; try { return JSON.stringify(x); } finally { x.at = at; x.played = played; if (last === undefined) delete x.last; else x.last = last; } }, uBase = x => { for (const q of x ? [x] : DB.heroes) { try { if (typeof CHRON !== 'undefined') CHRON.open(q); } catch (e) { console.error(e); } uWas.set(uStamp(q).hid, uBare(q)); } };
// The whole save as text. A character's own time moves only when something about it really changed, which is how two devices agree on the newest
function pack() {
  const now = Date.now(), ids = new Set(), L = DB.heroes.map(x => { uStamp(x); if (ids.has(x.hid)) x.hid = uHid(); ids.add(x.hid); const s = uBare(x), w = uWas.get(x.hid); if (w === undefined ? !x.at : w !== s) x.at = Math.max(now, x.at + 1); uWas.set(x.hid, s); return `${s.slice(0, -1)},"at":${x.at},"played":${Math.round(x.played)}${x.last > 0 ? `,"last":${+x.last}` : ''}}`; }), { heroes, ...rest } = DB; return `{"heroes":[${L.join()}],${JSON.stringify(rest).slice(1)}`;
}
// What the drawer in use held when this page last read or wrote it. Anything else in there now was put there by another tab
let uHad = { k: '', s: null, ids: new Set() }; const uMark = (k, s) => { uHad = { k, s, ids: new Set(DB.heroes.map(x => x.hid)) }; }, uWrite = (k = uKey(), s = pack()) => { try { localStorage.setItem(k, s); } catch (e) { return false; } uMark(k, s); return true; };
// Two tabs, one drawer: take in what the other one made, changed or deleted before writing over it. The character in play here is never touched
function uJoin() {
  const k = uKey(); let s = null; try { s = localStorage.getItem(k); } catch (e) { } if (!s || k !== uHad.k || s === uHad.s) return false; const d = uRead(k, true); if (!d) return false;
  const ids = new Set(d.heroes.map(x => x.hid)), cur = DB.heroes[DB.cur]?.hid, held = h && (C || !$('town').hidden) ? h : null; let n = 0;
  for (const x of d.heroes) { const i = DB.heroes.findIndex(y => y.hid === x.hid), o = DB.heroes[i]; if (i < 0 ? !uHad.ids.has(x.hid) : o !== held && x.at > o.at) { if (i < 0) DB.heroes.push(x); else DB.heroes[i] = x; uBase(x); n++; } }
  const L = DB.heroes.filter(y => y === held || ids.has(y.hid) || !uHad.ids.has(y.hid)); if (L.length < DB.heroes.length) { DB.heroes = L; n++; }
  DB.old = uOlds(DB.old, d.old); if (d.told > (DB.told || 0)) DB.told = d.told; DB.cur = Math.max(0, DB.heroes.findIndex(x => x.hid === cur)); if (h && !held) h = DB.heroes.find(x => x.hid === h.hid) || DB.heroes[DB.cur] || null; uMark(k, s); return n > 0;
}
function save(now) {
  DB.at = Date.now(); pack(); uJoin(); const all = pack(); try { localStorage.setItem(uKey(), all); uMark(uKey(), all); save.bad = 0; } catch (e) { if (!cloud && !save.bad) { save.bad = 1; toast('This browser cannot save your progress'); } }
  if (cloud) { clearTimeout(cloudT); cloudT = setTimeout(async () => { if (cloud.busy) return save(); cloud.busy = 1; try { await cloud.doc.set({ at: DB.at, s: pack() }); } catch (e) { } cloud.busy = 0; }, now ? 50 : 2500); } uAcc()?.saved(now);
}
// what a drawer holds, or null. A save that cannot be read is put aside rather than written over
function uRead(k, quiet) { let raw = null, d = null, n = 1; try { raw = localStorage.getItem(k); } catch (e) { } if (!raw) return null; try { const j = JSON.parse(raw); n = j.heroes.some(x => x?.gen === SAVE_GEN); d = mend(j); } catch (e) { } if (d && (d.heroes.length || !n)) return d; if (!quiet) try { localStorage.setItem(k + '.broken', raw); } catch (e) { } return null; }
// ---------- characters from before the last reset ----------
// They are remembered, never loaded: who they were and how far they came. The old drawers and the old records online stay exactly as they were, and nothing here ever writes to them
const uHash = x => { let a = 5381, b = 52711; for (const c of JSON.stringify(x)) { const q = c.charCodeAt(0); a = Math.imul(a, 33) ^ q; b = Math.imul(b, 31) + q | 0; } return 'm' + (a >>> 0).toString(36).padStart(7, '0') + (b >>> 0).toString(36).padStart(7, '0'); }; // a save from before ids gets the same id wherever it is opened
// one line of the list, from a whole old character or from the few words the account keeps beside it: id, name, class, level, highest tier, deepest Fathom, beat the Gravetide, maps, last played
function uTomb(x, sum) {
  try {
    x = x && typeof x === 'object' && !Array.isArray(x) ? x : {}; const s = sum && typeof sum === 'object' ? sum : {}, num = (...L) => { for (const v of L) if (Number.isFinite(v) && v >= 0) return Math.floor(v); return 0; }, done = x.done && typeof x.done === 'object' ? Object.keys(x.done).filter(k => x.done[k]) : [], cls = typeof x.cls === 'string' ? x.cls : typeof s.cls === 'string' ? s.cls : ''; if (!cls) return null;
    const maps = Math.max(num(x.st?.maps, s.maps), done.length ? 1 : 0), tier = Math.max(0, ...done.map(k => /^m\d+$/.test(k) ? Math.floor(+k.slice(1) / 3) + 1 : /^g\d$/.test(k) ? 16 : 0), maps ? num(x.maxTier, s.tier) : 0);
    return { hid: typeof x.hid === 'string' && /^[\w-]{6,40}$/.test(x.hid) ? x.hid : uHash(x), n: uTidy(x.name || s.name), c: cls.slice(0, 20), l: clamp(num(x.lvl, s.lvl) || 1, 1, 100), t: Math.min(16, tier), d: Math.min(9999, num(x.depth)), g: done.includes('tide') ? 1 : 0, m: maps, w: num(x.last, x.at, x.born, s.born) };
  } catch (e) { return null; }
}
// lists of them put together: each once, the furthest first
function uOlds(...L) {
  const M = new Map(), num = v => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0; for (const q of L.flatMap(a => Array.isArray(a) ? a : [])) { if (!q || typeof q !== 'object' || typeof q.hid !== 'string' || typeof q.c !== 'string') continue; const x = { hid: q.hid.slice(0, 40), n: uTidy(q.n), c: q.c.slice(0, 20), l: num(q.l), t: num(q.t), d: num(q.d), g: q.g ? 1 : 0, m: num(q.m), w: num(q.w) }, o = M.get(x.hid); if (!o || x.w > o.w || x.w === o.w && x.l > o.l) M.set(x.hid, x); }
  const twin = new Set(); return [...M.values()].sort((a, b) => b.l - a.l || b.d - a.d || b.t - a.t || (a.hid < b.hid ? -1 : 1)).filter(x => { const k = [x.n, x.c, x.l, x.m, x.d].join('|'); return !twin.has(k) && twin.add(k); }).slice(0, 40);
}
// which lessons somebody has had belongs to the game they were taught in. Everything else among the settings comes along
const uUnlearn = o => { for (const k of ['seen', 'sigs', 'coach', 'gdone', 'gl', 'tw']) delete o[k]; return o; };
// the same drawer as an earlier generation left it, newest first: its settings, and its characters as a list. Reads only
function uPast(k = uKey()) {
  for (let g = SAVE_GEN - 1; g > 0; g--) { let raw = null; try { raw = localStorage.getItem(k.replace(KEY, 'gravetide.save.v' + g)); } catch (e) { } if (!raw) continue; try { const d = mend(JSON.parse(raw)); if (d) { uUnlearn(d); return Object.assign(d, { heroes: [], cur: 0, at: 0, seen: 0 }); } } catch (e) { } } return null;
}
// the drawer to play from: this generation's, or a fresh one with the settings and the names of the one before
function uDrawer(k, more = {}) { const d = uRead(k) || uPast(k) || { heroes: [], cur: 0, snd: true, spd: 1, at: 0, seen: 0, ...more }; let s = null; try { s = localStorage.getItem(k); } catch (e) { } uHad = { k, s, ids: new Set(d.heroes.map(x => x.hid)) }; return d; }
// leave a fight without losing what it has dropped so far
function uPark() { if (h) uPut2(); HELD = null; if (C) { C = null; auto = false; F?.stop(); $('fight').hidden = true; $('boons').hidden = true; $('tolln')?.remove(); uCoachHide(); try { uSkip(); } catch (e) { } } if (!$('ov').hidden && $('ov').dataset.lock) shut(); }
// the account brought newer characters in under a running game
function uSwapped(hid) { const i = DB.heroes.findIndex(x => x.hid === hid), at = i < 0 ? DB.cur : i, x = DB.heroes[at] || null; if (C || x && x === h) { if (x === h) DB.cur = at; return; } if ($('town').hidden) { h = x; P0 = null; cache.clear(); if ($('ov').hidden && typeof FRONT !== 'undefined') { if (FRONT.at() === 'title') FRONT.title(); else if (FRONT.at() === 'salvors') acts.salvors(); } return; } shut(); if (i < 0) { boot2(); toast('That character was deleted on another device'); } else { uPlay(at); toast('Loaded your latest progress'); } }
// A save can be cut short, hand-edited or from another version. Anything the game no longer knows is dropped, everything else is kept, so one bad item never locks a player out
function mend(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.heroes)) return null; const N = (v, a, b, f) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : f, O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, A = v => Array.isArray(v) ? v : [], known = id => typeof id === 'string' && !!(Object.hasOwn(SKILLS, id) || Object.hasOwn(SUPPORTS, id) || Object.hasOwn(RITES, id) || Object.hasOwn(AURAS, id) || Object.hasOwn(CREW, id) || Object.hasOwn(KNACKS, id));
  const item = i => { if (!i || typeof i !== 'object' || !BASES[i.b] || !Number.isFinite(i.il)) return null; if (!UNIQ[i.u]) { if (i.r === 3) return null; delete i.u; } i.il = N(i.il, 1, 100, 1); if (i.sv != null && !Number.isFinite(i.sv)) delete i.sv; i.r = N(i.r, 0, 4, 0) | 0; if (i.r === 4 && !Number.isFinite(i.kp)) return null; i.id = i.id ?? Math.random(); if (i.r < 3 || i.mods) i.mods = A(i.mods).filter(m => m && Object.hasOwn(AFX, m.a) && Number.isFinite(m.v)).map(m => ({ ...m, v: N(m.v, -999, 999, 0), t: N(m.t, 1, 8, 8) | 0, ...(m.v2 === undefined ? {} : { v2: N(m.v2, -999, 999, 0) }) })); if (i.make && !MAKES[i.make]) delete i.make; if (i.marks) i.marks = A(i.marks).filter(m => MARKS[m]); if (i.um) for (const k in i.um) if (!Number.isFinite(i.um[k]) || Math.abs(i.um[k]) > 9999) delete i.um[k]; if (i.cm && !(Array.isArray(i.cm) && Number.isFinite(i.cm[1]))) delete i.cm; i.n = String(i.n || BASES[i.b].n); return i; };
  d.old = uOlds(d.old, d.heroes.filter(h => h && typeof h === 'object' && h.gen !== SAVE_GEN).map(h => uTomb(h)).filter(Boolean)); if (!Number.isFinite(d.told)) delete d.told;
  const hids = new Set(); d.heroes = d.heroes.filter(h => h && h.gen === SAVE_GEN && Object.hasOwn(CLASSES, h.cls)).map(h => {
    if (typeof h.hid !== 'string' || !/^[\w-]{6,40}$/.test(h.hid)) h.hid = uHash(h); while (hids.has(h.hid)) h.hid = (h.hid + 'x').slice(-40).padStart(6, 'x') + hids.size; hids.add(h.hid);
    h.at = N(h.at, 0, 1e15, N(d.at, 0, 1e15, 0)); h.born = N(h.born, 0, 1e15, 0); h.played = N(h.played, 0, 1e10, 0); h.log = A(h.log).filter(e => e && (typeof e === 'object' || typeof e === 'string') && JSON.stringify(e).length < 600).slice(-300); uStamp(h);
    const f = newHero(h.cls); for (const k in f) if (h[k] === undefined || h[k] === null && f[k] !== null) h[k] = f[k]; for (const k in f) if (typeof f[k] === 'number' && k !== 'at') h[k] = N(h[k], 0, 1e12, f[k]); h.lvl = N(h.lvl, 1, 100, 1) | 0;
    for (const k of ['gear', 'gems', 'cur', 'done', 'nodes', 'keys', 'st']) h[k] = O(h[k]); for (const k in f.cur) h.cur[k] = N(h.cur[k], 0, 1e9, 0); for (const k in f.st) h.st[k] = N(h.st[k], 0, 1e15, 0); for (const g in h.gems) if (!known(g)) delete h.gems[g]; else h.gems[g] = N(h.gems[g], 1, 1e6, 1); for (const k in h.done) if (!ATL[k] && !/^(abyss|rip|harbour|under)$/.test(k)) delete h.done[k];
    for (const k in h.nodes) { const s = h.nodes[k]; if (!s || !Array.isArray(s.m) || s.m.some(i => !MAPMOD[i]) || s.x && (!Array.isArray(s.x) || s.x.some(i => !MAPMOD[i]))) delete h.nodes[k]; }
    h.pick = A(h.pick).filter(known); if (!h.pick.length) h.pick = null; { const u = O(h.ui); h.ui = {}; for (const k of U_DRW) h.ui[k] = u[k] ? 1 : 0; } if (h.skSeen) { const q = O(h.skSeen); h.skSeen = {}; for (const k of ['main', 'second', 'sup2', 'rite', 'crew', 'kn']) h.skSeen[k] = N(q[k], 0, 9, 0); } h.bag = A(h.bag).map(item).filter(Boolean); for (const s in h.gear) if (!SLOTS[s] || !(h.gear[s] = item(h.gear[s]))) delete h.gear[s];
    h.tree = [...new Set(A(h.tree).filter(i => Number.isInteger(i) && TREE[i]))]; if (!h.tree.length) h.tree = f.tree; h.atlas = A(h.atlas).filter(k => { const [c, i] = String(k).split('.'); return ATLASP[c]?.nodes[i]; });
    if (h.asc) { const a = ASC[h.cls][h.asc.id]; if (!a) h.asc = null; else h.asc.nodes = A(h.asc.nodes).filter(i => a.nodes[i]); }
    const S = h.skills = O(h.skills); for (const k of ['main', 'second']) { const s = S[k] = O(S[k]); if (!Object.hasOwn(SKILLS, s.id)) s.id = f.skills[k].id; s.s = A(s.s).map(g => Object.hasOwn(SUPPORTS, g) ? g : null); while (s.s.length < f.skills[k].s.length) s.s.push(null); s.ink = A(s.ink); } if (S.main.id === S.second.id) S.second.id = [f.skills.second.id, f.skills.main.id].find(x => x !== S.main.id); if (!RITES[S.rite]) S.rite = f.skills.rite; if (!AURAS[S.aura]) S.aura = null; for (const g of [S.main.id, S.second.id, S.rite]) h.gems[g] = h.gems[g] || 1; if (typeof IT !== 'undefined') IT.migrate(h); for (const g of [...S.crew, ...S.kn]) if (g) h.gems[g] = h.gems[g] || 1;
    if (h.pending) { const p = h.pending = O(h.pending); p.loot = A(p.loot).map(item).filter(Boolean); p.cur = O(p.cur); for (const k in p.cur) if (!CUR[k] || !Number.isFinite(p.cur[k])) delete p.cur[k]; p.gems = A(p.gems).filter(known); p.xp = N(p.xp, 0, 1e12, 0); } if (typeof EG !== 'undefined') try { EG.migrate?.(h); EG.mend?.(h); if (typeof OPEN !== 'undefined') (OPEN.mend(h), DOWN.mend(h), STORY.mend(h)); } catch (e) { console.error(e); delete h.open; } return h;
  });
  d.spd = [1, 2, 3].includes(d.spd) ? d.spd : 1; d.snd = d.snd !== false; d.at = N(d.at, 0, 1e15, 0); d.cur = N(d.cur, 0, Math.max(0, d.heroes.length - 1), 0) | 0; return d;
}
async function connect() {
  try {
    if (!window.claude?.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    const at = 'data/users/' + id + '/gravetide', doc = db.doc(at + SAVE_GEN), snap = await doc.get(); if (snap.metadata?.fromCache && !snap.exists) return; cloud = { doc };
    if (snap.exists) { let d = null; try { d = mend(JSON.parse(snap.data().s)); } catch (e) { } if (d && d.heroes.length && d.at > (DB.at || 0) + 1000 && !C) { DB = d; uBase(); toast('Loaded your latest save'); if ($('town').hidden) boot2(); else { shut(); uPlay(DB.cur); } return; } }
    else if (!DB.told) for (let g = SAVE_GEN - 1; g > 0; g--) { const was = await db.doc(at + (g < 5 ? '' : g)).get(); if (!was.exists) { if (g < 5) break; continue; } let d = null; try { d = mend(JSON.parse(was.data().s)); } catch (e) { } if (d) { uUnlearn(d); DB = { ...d, ...DB, heroes: DB.heroes, old: uOlds(DB.old, d.old), snd: d.snd, spd: d.spd }; if (d.mus === false) DB.mus = false; if (typeof FRONT !== 'undefined' && FRONT.at() === 'title') FRONT.title(); } break; } // the copy an earlier generation kept there: read, never written
    if (DB.heroes.length) save(1);
  } catch (e) { }
}

// ---------- helpers ----------
// A labelled drawer stays the way this character left it: gr the bag's tools, sk a card's figures, it an item's details, hl the progress after a map
const uOpen = k => !!h?.ui?.[k], U_CHEV = '<svg class="ic chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', uDrw = (k, name) => `<button class="k-text udrw" data-a="drw" data-v="${k}" aria-expanded="${uOpen(k)}">${name}${U_CHEV}</button>`;
const U_BUZZ = { tap: 6, pick: 12, place: [10, 30, 16], deny: [20, 40, 20], good: [14, 40, 22], rare: [18, 50, 18, 50, 40], kept: [30, 90, 30, 90, 30, 260, 120] };
const buzz = k => { if (DB.hap === false) return; try { navigator.vibrate?.(U_BUZZ[k] || 6); } catch (e) { } };
const toast = s => { const t = $('toast'); document.body.classList.remove('wsay'); t.textContent = s; t.hidden = true; void t.offsetWidth; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2400); };
const acts = {};
acts.drw = k => { (h.ui ??= {})[k] = uOpen(k) ? 0 : 1; save(); if (k === 'gr' || k === 'sk') return town(); $('sheet').classList.toggle('more', uOpen(k)); $('sheet').querySelector(`.udrw[data-v="${k}"]`)?.setAttribute('aria-expanded', uOpen(k)); };
document.addEventListener('click', e => { if (!e.target.closest('.kw')) uUnkw(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) { if (e.target.id === 'ov' && !$('ov').dataset.lock) shut(); return; } wakeAudio(); buzz('tap'); if (b.dataset.a !== 'tab') sfx('ui'); if (HELD?.ro && !U_READ.has(b.dataset.a)) { sfx('deny'); return toast('You can change this when the fight is over'); } acts[b.dataset.a]?.(b.dataset.v, b); });
document.addEventListener('pointerdown', wakeAudio);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('kwt').hidden) return uUnkw(); if (!$('ov').hidden && !$('ov').dataset.lock) shut(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('g.nd')) { e.preventDefault(); acts[e.target.dataset.a]?.(e.target.dataset.v, e.target); }
  if (e.key === 'Tab' && !$('ov').hidden) { const L = [...$('sheet').querySelectorAll('button:not(:disabled),input:not(:disabled),textarea,summary')]; if (!L.length) return; const a = document.activeElement, i = L.indexOf(a); if (i < 0 || (e.shiftKey ? i === 0 : i === L.length - 1)) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } }
});
let backTo = null;
const uScr = () => $('sheet').querySelector(':scope>.icard') || $('sheet'); // what scrolls inside a sheet
// words that scroll up under the close button go behind a plain strip, so the two never sit on each other
$('sheet').addEventListener('scroll', e => { if (e.target === uScr()) $('sheet').classList.toggle('scrd', e.target.scrollTop > 24); }, { passive: true, capture: true });
function sheet(html, r = '', lock) {
  const s = $('sheet'), o = $('ov'), fresh = o.hidden; if (fresh) { backTo = document.activeElement; sfx('open'); } s.className = r; $('wrap').className = /\bfull\b/.test(r) ? 'full' : ''; s.innerHTML = (lock ? '' : '<div class="grab" aria-hidden="true"></div><button class="x" data-a="shut" aria-label="Close">&times;</button>') + html;
  o.hidden = false; o.className = fresh ? 'in' : 'swap'; if (lock) o.dataset.lock = 1; else delete o.dataset.lock; s.scrollTop = 0; s.setAttribute('aria-label', s.querySelector('h1,h2')?.textContent || 'Details'); s.focus({ preventScroll: true });
}
{ let y0 = null, d = 0; const w = $('wrap'); // pull a sheet down to put it away
  $('sheet').addEventListener('touchstart', e => { y0 = !$('ov').dataset.lock && uScr().scrollTop <= 0 && !e.target.closest('.nodrag') ? e.touches[0].clientY : null; d = 0; }, { passive: true });
  $('sheet').addEventListener('touchmove', e => { if (y0 == null) return; d = e.touches[0].clientY - y0; if (d < 0) { y0 = null; w.style.transform = ''; return; } if (d > 6 && e.cancelable) e.preventDefault(); w.style.transform = `translateY(${Math.max(0, d - 6)}px)`; w.style.transition = 'none'; }, { passive: false });
  const up = () => { if (y0 == null) return; y0 = null; w.style.transition = ''; if (d > 96) { shut(); setTimeout(() => w.style.transform = '', 20); } else w.style.transform = ''; }; $('sheet').addEventListener('touchend', up); $('sheet').addEventListener('touchcancel', up); }
const shut = () => { const o = $('ov'); if (o.hidden) return; if (!calm()) { const g = o.cloneNode(true); g.className = 'bye'; g.querySelectorAll('[id]').forEach(x => x.id === 'wrap' || x.id === 'sheet' || x.removeAttribute('id')); g.setAttribute('aria-hidden', 'true'); g.inert = true; document.body.append(g); const y = $('sheet').scrollTop; g.querySelector('#sheet').scrollTop = y; setTimeout(() => g.remove(), 165); } o.hidden = true; delete o.dataset.lock; sfx('close'); backTo?.isConnected && backTo.focus?.({ preventScroll: true }); backTo = null; }; acts.shut = shut;
const uApp0 = new Map(), uApp = it => { if (typeof IT === 'undefined' || !IT.appraise || !it) return null; if (uApp0.has(it)) return uApp0.get(it); let a = null; try { a = IT.appraise(h, it); } catch (e) { console.error(e); } uApp0.set(it, a); return a; }; // what an item is really worth, by its own percentile
// strength: one number for you and everything you can go to (might.js). Said from the map on which you first choose where to go
const uMight = () => MIGHT.s(h), uMightOn = () => typeof MIGHT !== 'undefined' && !(typeof GUIDE !== 'undefined' && GUIDE.shut?.('chart')) && (h.st?.maps || 0) >= 3, uMw = (T, o = {}) => { if (!uMightOn()) return ''; const w = MIGHT.word(h, T, o); return `<em class="mw ${w.cls}">${w.n}</em>`; };
const changed = () => { uApp0.clear(); cache.clear(); P0 = power(h); };
const pct = (a, b) => (a / Math.max(1e-9, b) - 1) * 100, dl = v => `<b class="${v > .4 ? 'up' : v < -.4 ? 'dn' : ''}">${v > 0 ? '+' : ''}${Math.abs(v) >= 1000 ? num(v) : v.toFixed(Math.abs(v) < 10 ? 1 : 0)}%</b>`;
const worth = (d, t) => Math.log(1 + Math.max(-.95, d / 100)) + .8 * Math.log(1 + Math.max(-.95, t / 100));
function whatIf(fn, undo) { fn(); const p = power(h); undo(); return { d: pct(p.dmg, P0.dmg), t: pct(p.tough, P0.tough) }; }
const slotsFor = it => Object.keys(SLOTS).filter(s => (KIND[s] || s) === kindOf(it) && !(s[0] === 'j' && +s[1] > socketCount(h)));
function cmp(it) { if (cache.has(it.id)) return cache.get(it.id); let b = null; for (const s of slotsFor(it)) { const o = h.gear[s]; if (o === it) continue; const r = whatIf(() => h.gear[s] = it, () => o ? h.gear[s] = o : delete h.gear[s]); r.s = s; r.w = worth(r.d, r.t); if (!b || r.w > b.w) b = r; } cache.set(it.id, b); return b; }

// ---------- artwork: painted files when they exist, the drawn icons until then ----------
const uImg = p => `<img class="pic" src="${ART.src(uAl(p))}" alt="" draggable="false">`;
// Some things go by one name in the rules and another on disk. Everything that asks for a picture comes through here, so no name is asked for that has no file
const U_XK = { rip: 'x_ripkey', g0: 'x_seal0', g1: 'x_seal1', g2: 'x_seal2', inv: 'x_invite', harbour: 'x_invite' }, U_NOFILE = /^(item\/(b(\d|1[0-6])|x_fathom)|chart\/case|ui\/(key_(rip|inv|g\d)|glass))$/;
const uHsl = c => { const v = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255), a = Math.max(...v), b = Math.min(...v), d = a - b, l = (a + b) / 2; let u = 0; if (d) u = a === v[0] ? (v[1] - v[2]) / d % 6 : a === v[1] ? (v[2] - v[0]) / d + 2 : (v[0] - v[1]) / d + 4; return [(u * 60 + 360) % 360, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
// an ink takes the painted bottle nearest its own colour, and is then turned the rest of the way
const U_POT = [12, 205, 42, 35, 255], uPotOf = c => { const [u, s, l] = uHsl(c); if (s < .3 || l > .86) return [l > .7 ? 5 : 3, 0]; let b = 0, m = 999; for (const i of [0, 1, 2, 4]) { const d = (u - U_POT[i] + 540) % 360 - 180; if (Math.abs(d) < Math.abs(m)) { m = d; b = i; } } return [b, Math.round(m)]; };
const uInkC = id => { const q = typeof INKS === 'undefined' ? null : Array.isArray(INKS) ? INKS.find(x => x && x.id === id) || INKS.find(x => x && x.kind === id) : INKS[id] || Object.values(INKS).find(x => x.kind === id); return /^#[0-9a-f]{6}$/i.test(q?.c) ? q.c : '#3fb6d8'; }, uInkTurn = id => { const d = uPotOf(uInkC(id))[1]; return Math.abs(d) > 5 ? `filter:hue-rotate(${d}deg)` : ''; };
const uAl = p => { let m; if (m = /^place\/(slipway|locker|cardtable|market|office|ledger|mirror)$/.exec(p)) return innerWidth >= 900 && innerWidth > innerHeight * 1.05 ? p + '_w' : p; if (m = /^(?:item\/ink_|ink\/)(\w+)$/.exec(p)) return 'lure/ink_' + uPotOf(uInkC(m[1]))[0]; if (m = /^ui\/key_(\w+)$/.exec(p)) return U_XK[m[1]] ? 'item/' + U_XK[m[1]] : p; if (m = /^item\/key_(\w+)$/.exec(p)) return U_XK[m[1]] ? 'item/' + U_XK[m[1]] : p; return p === 'item/glass' || p === 'ui/glass' ? 'item/x_glass' : p; };
{ const g = ART.get.bind(ART), w = ART.want.bind(ART); ART.get = p => (p = uAl(p), U_NOFILE.test(p) ? null : g(p)); ART.want = p => (p = uAl(p), U_NOFILE.test(p) ? Promise.resolve(null) : w(p)); }
const U_SET = new Set(), uWant = p => ART.want(p).then(im => { U_SET.add(p); return im; });
function uPic(p, fb = '') {
  if (ART.get(p)) return uImg(p); if (U_SET.has(p)) return `<span class="pic pw">${fb}</span>`;
  uWant(p).then(im => { for (const x of document.querySelectorAll(`[data-p="${p}"]`)) if (im) x.outerHTML = uImg(p); else { x.classList.remove('wait'); x.innerHTML = fb; x.removeAttribute('data-p'); } }); return `<span class="pic pw wait" data-p="${p}"></span>`;
}
// the first file in the list that exists wins; a plainer one stands in while a better one loads
function uPicL(L, fb = '') {
  const want = L.find(p => !U_SET.has(p) || ART.get(p)); if (!want) return `<span class="pic pw">${fb}</span>`; if (ART.get(want)) return uImg(want); const key = L.join(' '), up = () => { for (const x of document.querySelectorAll(`[data-l="${key}"]`)) x.outerHTML = uPicL(L, fb); }; uWant(want).then(up);
  const now = L.find(p => ART.get(p)); return now ? `<img class="pic" data-l="${key}" src="${ART.src(uAl(now))}" alt="" draggable="false">` : `<span class="pic pw wait" data-l="${key}"></span>`;
}
// ---------- loading: a real count of files, for the first screen and for each fight ----------
const uUi = s => s.split(' ').map(x => 'ui/' + x), U_BASE = [], U_TOWN = uUi('sig_pyre sig_storm sig_reaver sig_stalker sig_binder'), U_MED = uUi('med_0 med_1 med_2 med_3 med_4 med_5 gate_0 gate_1 gate_2 gate_3 gate_4 gate_5 med_tide'), U_FIGHT = uUi('liq_life liq_mana');
const uArtOf = gemArt, uAdded = g => CREW[g] ? ' joins your crew' : KNACKS[g] ? ' added to your knacks' : ' added to your gems';
function uVeil(list, say, cap = 12000, ep = '') {
  const L = $('load'), bar = L.querySelector('i'), t = L.querySelector('p'); t.innerHTML = esc(say) + (ep ? `<em>${esc(ep)}</em>` : ''); bar.style.transform = 'scaleX(0)'; L.hidden = false; L.classList.remove('bye'); let n = 0, over; const set = () => { bar.style.transform = `scaleX(${n / list.length})`; L.querySelector('[role=progressbar]').setAttribute('aria-valuenow', Math.round(n / list.length * 100)); };
  return Promise.race([Promise.all(list.map(p => uWant(p).then(() => { n++; set(); }))), new Promise(r => { over = setTimeout(r, cap); })]).then(() => { clearTimeout(over); L.classList.add('bye'); setTimeout(() => { if (L.classList.contains('bye')) L.hidden = true; }, calm() ? 0 : 260); });
}
const uFightArt = M => { const K = P0.D.K, boss = 'mon/' + BOSSES[M.boss].art; return [...new Set([`bio/${M.bio}`, boss, boss + '_a', ...monHere(M.bio, M.tier || 1).flatMap(k => ['mon/' + k, 'mon/' + k + '_a']), ...Object.values(K).map(I => gemArt(I.id)), ...U_FIGHT, 'item/flask_life', 'item/flask_tonic', ...(typeof FXP === 'undefined' ? [] : FXP)])]; };
let uBgOn = 0;
// what the first map and the five tabs need comes first. Everything else waits until a map has been played, so a first visit stays light
async function uBackground() {
  const all = h?.st.maps > 0 ? 2 : 1; if (!h || uBgOn >= all) return; uBgOn = all; const own = [...h.bag, ...Object.values(h.gear)].filter(Boolean).map(i => uAl(uArtList(i).find(p => !U_NOFILE.test(p))));
  const L = ['place/slipway', 'ui/portrait_' + h.cls, ...Object.values(h.skills).flatMap(s => typeof s === 'string' ? [s] : [s?.id, ...(s?.s || [])]).filter(g => typeof g === 'string').map(uArtOf), ...own, ...U_FIGHT, ...['locker', 'cardtable', 'treefloor', 'mirror'].map(p => 'place/' + p), ...uUi('node_small node_small_on node_notable node_notable_on node_key node_key_on node_socket'), ...(all < 2 ? [] : [...uUi('m_paper node_socket_on'), ...U_MED, ...new Set(BASES.map(b => 'item/' + (b.i > 16 ? 'b' + b.i : b.ic))), ...Object.keys(CUR).map(k => 'item/cur_' + k), ...Object.keys({ ...SUPPORTS, ...SKILLS, ...RITES, ...AURAS, ...CREW, ...KNACKS }).map(uArtOf), ...Object.keys(MON).flatMap(k => ['mon/' + k, 'mon/' + k + '_a'])])];
  for (const p of L) { if (uBgOn > all) return; if (!U_SET.has(p)) await uWant(p); while (C && !$('fight').hidden) await new Promise(r => setTimeout(r, 900)); }
}
const gem = (id, sz = '') => { const g = gemOf(id), c = g.k === 'support' ? '#5fe0b7' : g.k === 'aura' ? '#ffb27a' : g.k === 'crew' || g.k === 'knack' ? '#f3c677' : g.k === 'rite' ? '#5fe0b7' : TC[g.ty]; return g.k === 'support' ? `<span class="gico sup ${sz}">${uPic('sup/' + id, icon(g.ic))}</span>` : `<span class="gico ${sz}" style="--tc:${c}">${uPic(gemArt(id), icon(g.ic))}</span>`; };
const uCur = k => `<span class="cp">${uPic('item/cur_' + k, `<span class="em" style="--k:${CUR[k].c}"></span>`)}</span>`;
// own art first, then the base, then the family picture
const uArtList = it => { const b = BASES[it.b], L = b ? ['item/b' + it.b, 'item/' + b.ic] : ['item/ring']; if (it.r === 4) L.unshift('item/k' + (it.kp ?? it.k ?? it.u)); else if (it.u != null) L.unshift('item/u' + it.u); return L; };
const itArt = it => uPicL(uArtList(it), icon(BASES[it.b]?.ic || 'star'));
const uFace = cls => `<span class="face" style="--tc:${CLASSES[cls].col}">${uPic('ui/portrait_' + cls, icon(SKILLS[CLASSES[cls].main].ic))}</span>`;
const gemDesc = id => { const g = gemOf(id), l = gemLevel(h, id) - 1; if (g.k === 'support') return lines(Object.fromEntries(Object.entries(g.m).map(([k, v]) => [k, Math.abs(v) > 5 && v > 0 ? v * (1 + l * .025) : v]))).join(', '); if (g.k === 'aura') return g.d + ' ' + lines(Object.fromEntries(Object.entries(g.m).map(([k, v]) => [k, v[0] + v[1] * l]))).join(', ') + '. Reserves 1 breath.'; if (g.k === 'rite') return g.d.replace('{a}', Math.round(g.a + g.up * l)); if (g.k === 'crew' || g.k === 'knack') return g.d.replace('{a}', Math.round((g.a || 0) * (1 + .05 * l))); return g.d; };

// ---------- keyword help: tap an underlined word ----------
const U_KW = {
  brace: ['Brace', /\bbrac(e|es|ing)\b/i, `Breath left when you end your turn cuts every hit until your next turn: ${BRACE[1]}% for 1 breath, ${BRACE[2]}% for 2, ${BRACE[3]}% for 3. The number over your life already counts it.`],
  burn: ['Burn', /\bburn(s|ing)?\b/i, 'Cinder damage each turn, worth 20% of the cinder hit, and 25% hotter every turn it is left. A stronger burn replaces a weaker one.'], freeze: ['Freeze', /\b(freeze|frozen)\b/i, 'A frozen monster loses its turn, and iron damage hits it 40% harder. Bosses are chilled instead.'],
  shock: ['Shock', /\bshock\b/i, 'Shocked enemies take 20% more damage for 2 turns, and 12% of each hit on one runs on to the nearest other shocked enemy. Ailment effect raises the 20%.'], poison: ['Poison', /\bpoison(ed|s)?\b/i, 'Murk damage each turn, worth 12% of the iron and murk hit. It stacks up to 30 times. At 5, a magic or rare monster loses its traits.'],
  bleed: ['Bleed', /\bbleed(ing)?\b/i, 'Iron damage each turn, worth 22% of the iron hit, and half as much again when the target moves.'], ail: ['Ailments', /\bailments?\b/i, 'Burn, freeze, shock, poison and bleed. Most last 3 turns.'],
  ward: ['Ward', /\bward\b/i, 'The blue over your life. It takes damage first and part of it returns every turn.'], armour: ['Armour', /\barmour\b/i, 'Cuts iron damage. It works best against many small hits.'], evade: ['Evasion', /\b(evasion|evade)\b/i, 'A chance to avoid a hit completely.'], block: ['Block', /\bblock\b/i, 'A chance to stop a hit. It is capped at 60%.'],
  leech: ['Leech', /\bleech(ed)?\b/i, 'Heals you for part of the hit damage you deal.'], mom: ['Second Wind', /\bSecond Wind\b/, 'Every few kills gives 1 breath and a card. Each one in a turn takes one more kill than the last.'], echo: ['Echo', /\becho(es)?\b/i, 'The card strikes again for free.'],
  cull: ['Execute', /\bexecute\b/i, 'Enemies below this much life die at once. Bosses are immune.'], expl: ['Explode', /\bexplo(de|sions)\b/i, 'The body bursts and damages everything beside it, which can set off the next one.'], crit: ['Critical hits', /\bcritical\b/i, 'Critical hits start at 150% damage. Chance and multiplier both raise them.'],
  chain: ['Chain', /\bchains?\b/i, 'After striking, it leaps to another enemy.'], pen: ['Penetration', /\bpenetrate\b/i, 'Ignores this much of the target\'s resistance.'], rift: ['Rip', /\brips?\b/i, 'Brings in extra monsters, and extra loot with them.'], vault: ['Sealed Hold', /\bsealed holds?\b/i, 'Extra loot behind a guard. Kill the guard to open it.'], cap: ['Minion limit', /\bmaximum minions?\b/i, 'How many minions you can have at once. Casting at the limit makes all of them strike instead.'], tag: ['Drowned Ember', /\bDrowned Ember was used\b/i, 'The ember changed this item for good. It can never be crafted again.'], ...Object.fromEntries(TYPES.map(t => ['fam_' + t, [FAMILY[t].n, new RegExp('\\b' + FAMILY[t].n + '\\b(?= damage| resistance| skills|$)', 'i'), FAMILY[t].d + ' ' + FAMILY[t].r]])), toll: ['The Toll', /\b[Tt]he Toll\b|\bToll\b/, CLASSES.binder.sig.d], named: ['The Named', /\b[Tt]he Named\b/, 'Your raised dead have names. Each kill makes that one strike 4% harder, up to 100%.'], slate: ['The Slate', /\bthe slate\b|\bslate\b/i, CLASSES.reaver.sig.d], thun: ['Thunder', /\bThunder\b/, CLASSES.storm.sig.d], crate: ['The crate', /\bcrate\b/i, CLASSES.stalker.sig.d], flight: ['False Light', /\bFalse Light\b/, CLASSES.pyre.sig.d],
  bodies: ['Bodies', /\bbod(y|ies)\b/i, 'What a monster you kill leaves behind. Raise the dead on it and he strikes the way that monster did.'], blind: ['From behind', /\bfrom behind\b/i, 'He does not look your way: he faces somewhere else, or he is asleep.'], stagger: ['Stagger', /\bstagger(ed|s)?\b/i, 'Fills as you hurt a boss. When it is full he takes 30% more and his next blow lands at half. Each time it takes more.'], breath: ['Breath', /\bbreath\b/i, 'What cards cost. You get it all back each turn.'],
};
const uKw = s => { // up to three words a line, each explained when it is tapped. Nothing inside a tag is touched
  const L = []; for (const k in U_KW) { const m = s.match(U_KW[k][1]); if (m && !/<[^>]*$/.test(s.slice(0, m.index)) && !L.some(q => m.index < q.b && m.index + m[0].length > q.a)) L.push({ k, a: m.index, b: m.index + m[0].length, t: m[0] }); } L.sort((a, b) => a.a - b.a); let o = '', at = 0;
  for (const q of L.slice(0, 3)) { const p = s.slice(q.b).match(/^[.,;:)]*/)[0], w = `<button class="kw" data-a="kw" data-v="${q.k}">${q.t}</button>`; o += s.slice(at, q.a) + (p ? `<span style="white-space:nowrap">${w}${p}</span>` : w); at = q.b + p.length; } return o + s.slice(at);
};
const uUnkw = () => { $('kwt').hidden = true; };
acts.kw = (k, el) => { const t = $('kwt'), r = el.getBoundingClientRect(); t.innerHTML = `<b>${U_KW[k][0]}</b>${U_KW[k][2]}`; t.hidden = false; const w = t.offsetWidth, hh = t.offsetHeight; t.style.left = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12) + 'px'; t.style.top = (r.top - hh - 8 > 8 ? r.top - hh - 8 : r.bottom + 8) + 'px'; };

// ---------- numbers that climb ----------
function uCount(el, to, from = 0, ms = 700, f = num) { if (!el) return; if (calm() || from === to) { el.textContent = f(to); return; } const t0 = performance.now(), go = t => { if (!el.isConnected) return; const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = f(from + (to - from) * e); if (p < 1) requestAnimationFrame(go); }; el.textContent = f(from); requestAnimationFrame(go); }

// ---------- what a change did to the build: Damage and Toughness, before, after and the difference, always in this one place over the header ----------
// a and b are figures ({ dmg, tough }), b where they end. The difference is always read from a, so a run of changes adds up in front of you. o: face (show who it lands on), arm (stand ready with the old figures), ms, keep
let uPowHold = 0, uPowOff = 0; const uFigs = (a, b) => num(a) === num(b) && Math.abs(b / a - 1) > .002 ? [a, b].map(v => v < 1e3 ? v.toFixed(1) : v < 1e6 ? Math.round(v).toLocaleString('en') : (v / 1e6).toFixed(3) + 'm') : [num(a), num(b)], uPcT = v => `${v > 0 ? '+' : '\u2212'}${Math.abs(v) < 9.95 ? Math.abs(v).toFixed(1).replace(/\.0$/, '') : num(Math.abs(v))}%`;
function uPowShow(a, b, o = {}) {
  let e = $('powm'); if (e && (e.classList.contains('off') || !e._v)) { e.remove(); e = null; } const from = e ? e._v : { dmg: a.dmg, tough: a.tough }, K = [['dmg', 'Damage'], ['tough', 'Toughness']];
  if (!e) { e = document.createElement('div'); e.id = 'powm'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = (o.face ? uFace(h.cls) : '') + K.map(([, n]) => `<div class="pm"><span>${n}</span><b class="k-num"></b><em></em></div>`).join(''); document.body.append(e); document.body.classList.add('powon'); } e._v = from;
  K.forEach(([k], i) => { const c = e.querySelectorAll('.pm')[i], t = c.querySelector('b'), d = c.querySelector('em'), v = pct(b[k], a[k]), big = Math.abs(v) >= .1, go = Math.abs(b[k] / from[k] - 1) > .0005; c.className = `pm ${!big ? 'same' : v > 0 ? 'up' : 'dn'}`; d.textContent = big && !o.arm ? uPcT(v) : ''; const st = e['_' + k] = (e['_' + k] || 0) + 1, f0 = from[k];
    if (!go || calm() || o.arm) { t.textContent = num(b[k]); e._v[k] = b[k]; return; } const t0 = performance.now(), ms = o.ms || 620, run = now => { if (!e.isConnected || e['_' + k] !== st) return; const p = clamp((now - t0) / ms, 0, 1), q = 1 - Math.pow(1 - p, 3); e._v[k] = f0 + (b[k] - f0) * q; t.textContent = num(e._v[k]); if (p < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
    c.animate([{ transform: 'none' }, { transform: `scale(${v > 0 ? 1.13 : .95})`, offset: .3 }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.3,1)' }); });
  clearTimeout(uPowOff); uPowOff = setTimeout(uPowHide, o.arm ? 3000 : (o.ms || 620) + (o.keep || 1900)); return e;
}
function uPowHide() { clearTimeout(uPowOff); const e = $('powm'); if (!e) return; document.body.classList.remove('powon'); e.classList.add('off'); setTimeout(() => e.remove(), calm() ? 0 : 240); }
// the whole of it in one line: Damage 2.2k to 3.1k, +41%
const uPowSay = (a, b) => [['dmg', 'Damage'], ['tough', 'Toughness']].map(([k, n]) => [n, a[k], b[k], pct(b[k], a[k])]).filter(x => Math.abs(x[3]) >= .1).map(([n, x, y, v]) => `${n} ${uFigs(x, y).join(' to ')}, ${uPcT(v)}`).join('\n');

// ---------- town shell: one room behind everything, a header and up to five tabs ----------
// one hand, one weight: an arch standing in the water, a shield, two cards, a branch, a person
const U_TAB = { atlas: '<path d="M6.5 15.5V9.6a5.5 5.5 0 0 1 11 0v5.900"/><path d="M2.500 19.500h19"/>', gear: '<path d="M12 3.200l7.300 2.500v5.600c0 4.500-2.900 7.800-7.300 9.500-4.400-1.700-7.300-5-7.300-9.500V5.700z"/>', skills: '<rect x="3.800" y="5.800" width="9.600" height="13.600" rx="1.800" transform="rotate(-8 8.600 12.600)"/><path d="M14.200 4.700l4.500.8a1.800 1.800 0 0 1 1.500 2.100l-1.800 10.200a1.800 1.800 0 0 1-2.100 1.500l-.6-.1"/>', tree: '<path d="M12 21v-8.500M12 16.500l-4.700-3.700M12 13.500l4.700-3.700"/><circle cx="12" cy="6.200" r="2.900"/><circle cx="5.300" cy="11.200" r="2.300"/><circle cx="18.700" cy="8.300" r="2.300"/>', hero: '<circle cx="12" cy="8" r="4.300"/><path d="M4.200 20.500c.7-4.200 3.700-6.300 7.800-6.300s7.100 2.100 7.800 6.300"/>' }, uTab = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${U_TAB[k]}</svg>`;
let seenP = null, seenTab = '';
const uName = x => x.name || CLASSES[x.cls].n, U_MENU = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.2c3-1.4 5 1.2 8 0s5-1.4 8 0M4 12.4c3-1.4 5 1.2 8 0s5-1.4 8 0M4 17.6c3-1.4 5 1.2 8 0s5-1.4 8 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
// one line of text, made smaller until it fits: names are never cut off
const uShrink = (el, max, min) => { if (!el) return; let f = max; el.style.fontSize = f + 'px'; while (f > min && el.scrollWidth > el.clientWidth + .5) el.style.fontSize = (f -= .5) + 'px'; };
const uPlace = { atlas: 'slipway', gear: 'locker', skills: 'cardtable', tree: 'treefloor', hero: 'mirror' };
// the chart tab only calls you when a full set of letters or a point can be used right now
const uDue = () => { let n = 0; try { if (typeof EG !== 'undefined') { n += Math.max(0, EG.sPoints?.(h)?.free ?? EG.sPoints?.(h) ?? 0) || 0; if (typeof LETTERS !== 'undefined') n += LETTERS.filter(l => (h.letters?.[l.id] || 0) >= l.need).length; } else n = atlasPts(h); } catch (e) { } return n; };
function town(t) {
  h.skSeen ??= uSeen0(h); music('town'); if (t) tab = t; $('fight').hidden = true; $('start').hidden = true; const T = $('town'); T.hidden = false; F?.stop(); if (!P0) changed(); T.dataset.tab = tab; const pl = 'place/' + uPlace[tab], set = () => T.style.setProperty('--place', ART.get(pl) ? `url(assets/${uAl(pl)}.webp)` : 'none'); set(); if (!ART.get(pl)) uWant(pl).then(() => tab === T.dataset.tab && 'place/' + uPlace[tab] === pl && set());
  const same = seenP && seenP.h === h, was = same ? seenP : { dmg: P0.dmg, tough: P0.tough }, st = (n, a, b) => `<div class="${a > b * 1.004 ? 'bump' : a < b * .996 ? 'drop' : ''}"><strong>${num(a)}</strong>${n}</div>`;
  $('top').innerHTML = `<button class="bare" data-a="tab" data-v="hero" data-g="hero" aria-label="${esc(uName(h))}, open the character screen">${uFace(h.cls)}</button><div class="lv" data-g="level"><b class="nm">${esc(uName(h))}</b><div class="lx"><span class="lvl k-num">Level ${h.lvl}</span><div id="xp" class="k-track" role="img" aria-label="Level ${h.lvl}, ${Math.floor(h.xp / xpNeed(h.lvl) * 100)}% to the next"><i style="width:${Math.min(100, h.xp / xpNeed(h.lvl) * 100)}%"></i></div></div></div><div id="pow" data-g="power">${uMightOn() ? `<button class="bare mgt" data-a="ladder" aria-label="Strength ${MIGHT.fmt(uMight())}. What it means, and what is within your reach"><strong>${MIGHT.fmt(uMight())}</strong>Strength</button>` : ''}${st('Damage', P0.dmg, was.dmg)}${st('Toughness', P0.tough, was.tough)}</div><button class="bare" id="menub" data-a="menu" data-g="menu" aria-label="Menu" aria-haspopup="dialog">${U_MENU}</button>`; uShrink($('top').querySelector('.nm'), 18, 13);
  const S = $('pow').querySelectorAll('div>strong'); if (was.dmg !== P0.dmg) uCount(S[0], P0.dmg, was.dmg); if (was.tough !== P0.tough) uCount(S[1], P0.tough, was.tough); if (same && !uPowHold && tab === seenTab && tab !== 'atlas' && Math.max(Math.abs(pct(P0.dmg, was.dmg)), Math.abs(pct(P0.tough, was.tough))) >= .1) uPowShow(was, P0); seenP = { h, dmg: P0.dmg, tough: P0.tough };
  const ups = uUps(), ap = uDue(), tp = treePoints(h), as = h.ascPts - (h.asc?.nodes.length || 0);
  $('nav').innerHTML = [['atlas', 'Harbour', ap], ['gear', 'Gear', ups], ['skills', 'Skills', (h.newG || 0) + uNewN()], ['tree', 'Tree', tp], ['hero', 'Character', as]].map(([k, n, c]) => `<button data-a="tab" data-v="${k}" data-g="tab-${k}" aria-current="${tab === k}"><span class="tb">${uTab(k)}</span>${n}${c > 0 ? `<i class="bdg ${c > 99 || k === 'atlas' ? 'dot' : ''}" aria-label="${k === 'atlas' ? 'something is' : c} waiting">${c > 99 || k === 'atlas' ? '' : c}</i>` : ''}</button>`).join('');
  const old = $('main').firstElementChild, keep = old?.dataset.k === tab ? [...old.querySelectorAll('[data-keep]')].map(e => [e.dataset.keep, e.scrollTop, e.scrollLeft]) : [], top = old?.dataset.k === tab ? old.scrollTop : 0; ({ atlas: vAtlas, gear: vGear, skills: vSkills, tree: vTree, hero: vHero })[tab](); const s = $('main').firstElementChild; if (s) { if (top) s.scrollTop = top; for (const [k, y, x] of keep) { const e = s.querySelector(`[data-keep="${k}"]`); if (e) { e.scrollTop = y; e.scrollLeft = x; } } if (seenTab !== tab) s.classList.add('in'); } seenTab = tab; uBackBar(); if (uBgOn === 1 && h.st.maps > 0) uBackground();
}
acts.tab = t => { sfx('tab'); if (t === 'skills') h.newG = 0; town(t); };
const scr = (html, flat) => { $('main').innerHTML = `<div class="scr ${flat ? 'flat' : ''}" data-k="${tab}">${html}</div>`; };

// ---------- picking things up: pull sideways or hold for a moment, so a list still scrolls ----------
function uDrag(el, o) {
  el.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return; const x0 = e.clientX, y0 = e.clientY, mouse = e.pointerType === 'mouse'; let g = null, on = 0, dead = 0, far = 0, x = x0, y = y0, vx = 0;
    const put = () => { if (g) g.style.transform = `translate3d(${x - g.w / 2}px,${y - g.hh / 2 - (mouse ? 0 : 34)}px,0) rotate(${clamp(vx * .9, -14, 14).toFixed(1)}deg) scale(${far ? 1.12 : 1.06})`; };
    const lift = () => { if (on || dead || HELD?.ro) return; on = 1; buzz('pick'); sfx('card'); const r = el.getBoundingClientRect(); g = o.ghost ? o.ghost() : el.cloneNode(true); g.w = o.size || r.width; g.hh = o.size || r.height; g.classList.add('k-ghost'); g.removeAttribute('data-a'); g.setAttribute('aria-hidden', 'true'); Object.assign(g.style, { width: g.w + 'px', height: g.hh + 'px' }); document.body.append(g); el.classList.add('lifted'); put(); o.start?.(g); };
    const T = setTimeout(lift, mouse ? 260 : 200), H = setTimeout(() => { if (!far && !dead && o.hold) { stop(1); o.hold(); } }, 560);
    const stop = eat => { if (dead) return; dead = 1; clearTimeout(T); clearTimeout(H); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', no); el.removeEventListener('touchmove', tm); el.classList.remove('lifted'); g?.remove(); o.end?.(); if (eat) { const k = v => { v.stopPropagation(); v.preventDefault(); }; addEventListener('click', k, { capture: true, once: true }); setTimeout(() => removeEventListener('click', k, true), 350); } };
    const mv = v => { if (v.pointerId !== e.pointerId) return; const dx = v.clientX - x0, dy = v.clientY - y0; vx = vx * .7 + (v.clientX - x) * .3; x = v.clientX; y = v.clientY; if (!on) { if (mouse ? Math.hypot(dx, dy) > 7 : Math.abs(dx) > 11 && Math.abs(dx) > Math.abs(dy) * 1.15) lift(); else if (!mouse && Math.abs(dy) > 11) return stop(); else return; } if (Math.hypot(dx, dy) > 9) far = 1; put(); if (far) o.over?.(x, y - (mouse ? 0 : 34), g); };
    const up = v => { if (v.pointerId !== e.pointerId) return; if (on && far) { const ok = o.drop?.(x, y - (mouse ? 0 : 34)); if (!ok && g && !calm()) { const k = g, r = el.getBoundingClientRect(); g = null; k.animate([{}, { transform: `translate3d(${r.left}px,${r.top}px,0) scale(1)` }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => k.remove(); } stop(1); } else stop(); };
    const no = v => { if (v.pointerId === e.pointerId) stop(); }, tm = v => { if (on && v.cancelable) v.preventDefault(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', no); el.addEventListener('touchmove', tm, { passive: false });
  });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
const uUnder = (x, y, sel) => document.elementsFromPoint(x, y).map(q => q.closest?.(sel)).find(Boolean) || null;
// a thumb is not a cursor: just missing still counts
const uNear = (x, y, sel, max = 34) => { const u = uUnder(x, y, sel); if (u) return u; let b = null, m = max; for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) + Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) * .01; if (d < m) { m = d; b = e; } } return b; };

// ---------- pan and zoom for the atlas and tree ----------
const VB = {};
function panzoom(svg, key, start, on) {
  const v = VB[key] || (VB[key] = { ...start }), P = new Map(); let moved = 0, vx = 0, vy = 0, lt = 0, raf = 0, dirty = 0;
  const now = () => { dirty = 0; const r = svg.getBoundingClientRect(); v.h = v.w * r.height / Math.max(1, r.width); svg.setAttribute('viewBox', `${v.x - v.w / 2} ${v.y - v.h / 2} ${v.w} ${v.h}`); on?.(v, r); }, set = () => { if (!dirty) dirty = requestAnimationFrame(now); }; now();
  const lim = () => { v.x = clamp(v.x, -700, 700); v.y = clamp(v.y, -680, 680); };
  svg.onpointerdown = e => { cancelAnimationFrame(raf); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = vx = vy = 0; };
  svg.onpointermove = e => { if (!P.has(e.pointerId)) return; const [px, py] = P.get(e.pointerId), k = v.w / svg.clientWidth, dx = e.clientX - px, dy = e.clientY - py; if (P.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved > 7) { v.x -= dx * k; v.y -= dy * k; const t = performance.now(), q = Math.max(8, t - lt); vx = vx * .6 + dx / q * .4; vy = vy * .6 + dy / q * .4; lt = t; } } else { const o = [...P.entries()].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(px - o[0], py - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]); v.w = clamp(v.w * d0 / Math.max(1, d1), 180, 1700); moved = 99; } P.set(e.pointerId, [e.clientX, e.clientY]); lim(); set(); };
  svg.onpointerup = svg.onpointercancel = svg.onpointerleave = e => { if (!P.delete(e.pointerId) || P.size || moved <= 7 || calm() || performance.now() - lt > 60) return; let t0 = performance.now(); const glide = t => { const dt = Math.min(40, t - t0), k = v.w / Math.max(1, svg.clientWidth); t0 = t; v.x -= vx * dt * k; v.y -= vy * dt * k; vx *= Math.pow(.995, dt); vy *= Math.pow(.995, dt); lim(); now(); if (svg.isConnected && Math.hypot(vx, vy) > .02) raf = requestAnimationFrame(glide); }; raf = requestAnimationFrame(glide); };
  svg.onwheel = e => { e.preventDefault(); v.w = clamp(v.w * (e.deltaY > 0 ? 1.12 : .89), 180, 1700); set(); }; svg.addEventListener('click', e => { if (moved > 7) { e.stopPropagation(); e.preventDefault(); } }, true); return { set: now, v };
}
const uChart = (p, R) => { const s = ART.get(p); if (!s) ART.want(p).then(im => { const g = document.querySelector(`[data-c="${p}"]`); if (im && g) g.innerHTML = `<image href="assets/${p}.webp" x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" preserveAspectRatio="xMidYMid slice"/>`; }); return `<g data-c="${p}">${s ? `<image href="assets/${p}.webp" x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" preserveAspectRatio="xMidYMid slice"/>` : ''}</g>`; };
const uWave = (a, b, k = .12) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, s = (Math.round(a.x + b.y) & 1) ? 1 : -1; return `M${a.x | 0} ${a.y | 0}Q${mx - dy * k * s | 0} ${my + dx * k * s | 0} ${b.x | 0} ${b.y | 0}`; };

// ---------- atlas ----------
let justDone = null;
function uLabels(L, boxes) { // each label tries four sides and is left out if every one collides
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], out = [];
  for (const l of L) { const w = l.s.length * 5.7 + 14, hh = 17, r = l.r; for (const [x, y, must] of [[l.x, l.y + r + 13], [l.x, l.y - r - 11], [l.x + r + w / 2 + 4, l.y], [l.x - r - w / 2 - 4, l.y]]) { const b = [x - w / 2, y - hh / 2, x + w / 2, y + hh / 2]; if (boxes.some(q => hit(b, q))) continue; boxes.push(b); out.push(`<rect x="${b[0] | 0}" y="${b[1] | 0}" width="${w | 0}" height="${hh}" rx="8" fill="#04171bdd" stroke="${l.c}" stroke-opacity=".6"/><text x="${x | 0}" y="${y + 4 | 0}" style="font-size:12.5px;fill:${l.c}">${l.s}</text>`); break; } }
  return `<g pointer-events="none">${out.join('')}</g>`;
}
function vAtlas() {
  const op = ATLAS.filter(n => isOpen(h, n.id) && !h.done[n.id]).sort((a, b) => b.tier - a.tier), nx = op.find(n => n.id !== h.failed) || op[0], ap = atlasPts(h);
  const L = [[], [], []]; for (const n of ATLAS) for (const a of n.adj) if (n.id < a) { const m = ATL[a], d = uWave(n, m), on = h.done[n.id] && h.done[a], half = h.done[n.id] || h.done[a], fresh = justDone && (n.id === justDone || a === justDone); L[0].push(`<path class="ln b" d="${d}"/>`); if (on) { L[1].push(`<path class="ln on" d="${d}"/><path class="ln hl" d="${d}"/>`); } else { L[1].push(`<path class="ln o" d="${d}" ${half ? 'style="stroke:#e8b765;stroke-opacity:.75"' : ''}/>`); if (half) L[2].push(`<path class="ln flow" d="${h.done[n.id] ? d : uWave(m, n, -.12)}"/>`); } if (fresh && half) { const l = Math.hypot(m.x - n.x, m.y - n.y) * 1.08 | 0; L[2].push(`<path class="ln new" style="--l:${l}" d="${n.id === justDone ? d : uWave(m, n, -.12)}"/>`); } }
  const R = n => n.g === 2 ? 50 : n.g ? 37 : 23, boxes = ATLAS.map(n => { const r = n.g === 2 ? 40 : n.g ? 27 : 22; return [n.x - r, n.y - r, n.x + r, n.y + r + 4]; });
  const nodes = ATLAS.map(n => { const o = isOpen(h, n.id), d = h.done[n.id], r = R(n), x = n.x | 0, y = n.y | 0, s = n.g === 2 ? 'med_tide' : (n.g ? 'gate_' : 'med_') + n.bio, b = n.g === 2 ? 33 : n.g ? 25 : 17; return `<g class="nd" data-a="map" data-v="${n.id}" role="button" tabindex="${o ? 0 : -1}" aria-label="${n.n}, tier ${n.tier}${d ? ', cleared' : o ? ', open' : ', locked'}"><circle class="hit" cx="${x}" cy="${y}" r="${Math.max(24, r)}" fill="transparent"/>${d ? `<circle cx="${x}" cy="${y}" r="${b + 7}" fill="#ffcf82" opacity=".20"/>` : ''}${o && !d ? `<circle class="beac" cx="${x}" cy="${y}" r="${b + 6}"/>` : ''}<image href="${U_DIR + s}.webp" x="${x - r * 1.09}" y="${y - r * 1.09}" width="${r * 2.18}" height="${r * 2.18}"/>${o ? '' : `<circle cx="${x}" cy="${y}" r="${b + 6.5}" fill="#04161a" opacity=".66"/>`}${n.id === justDone ? `<circle class="pulse" cx="${x}" cy="${y}" r="${b}"/>` : ''}</g>`; }).join('');
  const plaq = `<g pointer-events="none">${ATLAS.map(n => { const o = isOpen(h, n.id), d = h.done[n.id], x = n.x | 0, y = n.y | 0, b = n.g ? 25 : 17; return `${n.g === 2 ? '' : `<circle cx="${x}" cy="${y + b + 2}" r="8.6" fill="${d ? '#6b4312' : o ? '#7a1d14' : '#0a2428'}" stroke="${d ? '#ffd9a0' : o ? '#ffb09f' : '#4d6f69'}" stroke-width="1.4"/><text x="${x}" y="${y + b + 6.4}" style="font-size:12.5px;font-weight:800;${o ? '' : 'fill:#8fb0a6'}">${n.tier}</text>`}`; }).join('')}</g>`;
  const lab = uLabels([...(nx ? [nx] : []), ...ATLAS.filter(n => n.g), ...op.filter(n => n !== nx)].filter((n, i, a) => a.indexOf(n) === i).map(n => ({ x: n.x, y: n.y + (n.g === 2 ? 0 : 3), r: n.g === 2 ? 48 : n.g ? 34 : 25, s: n.n, c: n.g ? '#e3c8ff' : n === nx ? '#ffd9a0' : '#f1e6cf' })), boxes);
  scr(`<svg class="map" id="asvg" role="group" aria-label="Chart of maps"><g opacity=".7">${uChart('bio/atlas', 1150)}</g>${L[0].join('')}${L[1].join('')}${L[2].join('')}${nodes}${plaq}${lab}</svg><div class="vig"></div><div class="hud"><span class="chip">${Object.keys(h.done).length} of ${ATLAS.length} maps</span><span class="sp"></span><button data-a="atlaspass" class="${ap > 0 ? 'on' : ''}">${ap > 0 ? ap + ' chart point' + (ap > 1 ? 's' : '') : 'Chart passives'}</button></div><div class="over"><div class="dock">${nx ? `<button class="go" data-a="map" data-v="${nx.id}"><b>${nx.n}</b><small>Next map, tier ${nx.tier}</small></button>` : ''}${h.done.tide ? `<button class="${nx ? '' : 'go'}" data-a="map" data-v="abyss"><b>The Fathoms</b><small>Fathom ${h.depth + 1}</small></button>` : ''}</div></div>`, 1);
  const f = (justDone && ATL[justDone]) || nx || ATLAS[45]; if (!VB.atlas || VB.atlas.hero !== h) VB.atlas = null; panzoom($('asvg'), 'atlas', { x: f.x * .8, y: f.y * .8 + 30, w: Math.min(620, innerWidth * .9), hero: h }); justDone = null;
}
function nodeState(id) { const t = id === 'abyss' ? 17 + h.depth : ATL[id].tier; let s = h.nodes[id]; if (!s || s.t !== t) { s = h.nodes[id] = { t, m: rollMapMods(t < 4 ? 0 : t < 9 ? 1 : t < 14 ? 2 : 3), d: 0, roll: 0 }; } return s; }
const dangerMods = s => [0, 1, 2, 4][s.d];
acts.map = id => {
  if (id !== 'abyss' && !isOpen(h, id)) { sfx('deny'); return toast(id === 'tide' ? 'Clear all three gates first' : 'Clear a map next to it first'); } const s = nodeState(id); if (!s.x) s.x = rollMapMods(MAPMOD.length).filter(i => !s.m.includes(i)).slice(0, 4);
  const mods = [...s.m, ...s.x.slice(0, dangerMods(s))], M = mapInfo(h, id, s.d, mods), B = BOSSES[M.boss], b = BIOMES[M.bio], ap = atlasSum(h); acts._m = { id, M, art: uFightArt(M) }; acts._m.art.forEach(uWant);
  sheet(`<div class="mhead">${uPic('bio/' + M.bio)}<div class="mb">${uPic('mon/' + B.art)}</div><div class="mt"><h2>${M.n}</h2><span>Tier ${M.tier} ${b.n}</span></div></div><p class="ep1">${M.ep}</p><p class="bossl"><b>${B.n}</b> <span class="dim">is the boss. ${B.d}. Monsters favour ${TYPE_NAME[b.ty].toLowerCase()} damage and resist it.</span></p>
  <h3>Danger</h3><div class="seg">${['Calm', 'Choppy', 'Rough', 'Drowning'].map((n, i) => `<button data-a="dgr" data-v="${i}" class="${s.d === i ? 'on' : ''}" aria-pressed="${s.d === i}">${n}</button>`).join('')}</div>
  ${mods.length ? mods.map(i => `<div class="md"><span>${uKw(MAPMOD[i][0])}</span><small class="up">+${MAPMOD[i][2]}% loot</small></div>`).join('') : '<p class="dim">No dangers on this map.</p>'}
  <div class="cmp four"><div><b>+${Math.round(M.iiq)}%</b>quantity</div><div><b>+${Math.round(M.iir)}%</b>rarity</div><div><b>${Math.min(100, 18 + (ap.rift || 0))}%</b>${uKw('rip')}</div><div><b>${Math.min(100, 16 + (ap.vault || 0))}%</b>${uKw('sealed hold')}</div></div>
  <div class="row"><button class="go sp big" data-a="enter">Enter map</button>${mods.length ? `<button class="big" data-a="reroll" ${h.cur.chart ? '' : 'disabled'}>Reroll dangers<br><small>${h.cur.chart || 0} Chart Ember${h.cur.chart === 1 ? '' : 's'}</small></button>` : ''}</div>`);
};
acts.dgr = v => { nodeState(acts._m.id).d = +v; acts.map(acts._m.id); };
acts.reroll = () => { h.cur.chart--; const s = nodeState(acts._m.id); s.m = rollMapMods(s.m.length); s.x = null; sfx('craft'); save(); acts.map(acts._m.id); };
acts.atlaspass = () => { const ap = atlasPts(h); sheet(`<h2>Soundings</h2><p class="k-lab">Chart passives</p><p class="dim">Each new map you clear gives a point. ${ap} to spend. Steps in a path unlock in order.</p>${ATLASP.map((p, c) => `<div class="hd"><h3>${p.n}</h3><span class="dim">${p.d}</span></div><div class="asc">${p.nodes.map((n, i) => { const k = c + '.' + i, on = h.atlas.includes(k), can = !on && (i === 0 || h.atlas.includes(c + '.' + (i - 1))) && ap >= n[3]; return `<button data-a="aph" data-v="${k}" class="${on ? 'on' : ''}" ${on || can ? '' : 'disabled'}><b>${n[0]}</b><br><span class="dim">${n[1]}</span>${on ? '' : `<br>${n[3]} point${n[3] > 1 ? 's' : ''}`}</button>`; }).join('')}</div>`).join('')}<p></p><button data-a="apr">Refund all chart points</button>`); };
acts.aph = k => { if (h.atlas.includes(k)) return; h.atlas.push(k); sfx('craft'); save(); vAtlas(); const y = $('sheet').scrollTop; acts.atlaspass(); $('sheet').scrollTop = y; }; acts.apr = () => { h.atlas = []; save(); vAtlas(); acts.atlaspass(); };

