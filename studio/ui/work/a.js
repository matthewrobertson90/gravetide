'use strict';
// GRAVETIDE - town screens, combat input, saving.
const $ = i => document.getElementById(i),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const KEY = 'gravetide.save.v' + SAVE_GEN,
  U_DIR = 'assets/ui/';
const U_DRW = ['gr', 'sk', 'it', 'hl'];
let HELD = null; // a trip on an open shore that waits while you are in town. The shores come back in a later stage: until then always null
let DB = { heroes: [], cur: 0, snd: true, spd: 1, at: 0, seen: 0 },
  h = null,
  tab = 'atlas',
  C = null,
  F = null,
  P0 = null,
  cache = new Map();

// hooks harbour.js fills in: the bell shop, the fog prompt, and running the same chart again
var uBell = null,
  uFog = null,
  uAgain = null,
  uStraight = null;

// ---------- saving: this browser first, then the account when the page is hosted on Claude ----------
let cloud = null,
  cloudT = 0;
const uAcc = () => (typeof ACC !== 'undefined' && ACC.user ? ACC : null),
  uKey = () => uAcc()?.key() || KEY; // each account has its own drawer in this browser. Every generation of the game has drawers of its own, so an old page left open cannot write into these
// Every character carries hid (its id for good), name, born and at (when it last changed), played (seconds) and log (its journal)
const uHid = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10),
  uTidy = (s, n = 16) =>
    [
      ...String(s ?? '')
        .normalize('NFC')
        .replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim()
    ]
      .slice(0, n)
      .join('')
      .trim();
const uStamp = x => {
  const ok = v => Number.isFinite(v) && v >= 0;
  if (typeof x.hid !== 'string' || !/^[\w-]{6,40}$/.test(x.hid)) x.hid = uHid();
  x.name = uTidy(x.name) || CLASSES[x.cls].n;
  if (!ok(x.at)) x.at = 0;
  if (!ok(x.born)) x.born = Date.now();
  if (!ok(x.played)) x.played = 0;
  if (!Array.isArray(x.log)) x.log = [];
  return x;
};
const uWas = new Map(),
  uBare = x => {
    const { at, played, last } = x;
    x.at = x.played = x.last = undefined;
    try {
      return JSON.stringify(x);
    } finally {
      x.at = at;
      x.played = played;
      if (last === undefined) delete x.last;
      else x.last = last;
    }
  },
  uBase = x => {
    for (const q of x ? [x] : DB.heroes) {
      try {
        if (typeof CHRON !== 'undefined') CHRON.open(q);
      } catch (e) {
        console.error(e);
      }
      uWas.set(uStamp(q).hid, uBare(q));
    }
  };
// The whole save as text. A character's own time moves only when something about it really changed, which is how two devices agree on the newest
function pack() {
  const now = Date.now(),
    ids = new Set(),
    L = DB.heroes.map(x => {
      uStamp(x);
      if (ids.has(x.hid)) x.hid = uHid();
      ids.add(x.hid);
      const s = uBare(x),
        w = uWas.get(x.hid);
      if (w === undefined ? !x.at : w !== s) x.at = Math.max(now, x.at + 1);
      uWas.set(x.hid, s);
      return `${s.slice(0, -1)},"at":${x.at},"played":${Math.round(x.played)}${x.last > 0 ? `,"last":${+x.last}` : ''}}`;
    }),
    { heroes, ...rest } = DB;
  return `{"heroes":[${L.join()}],${JSON.stringify(rest).slice(1)}`;
}
// What the drawer in use held when this page last read or wrote it. Anything else in there now was put there by another tab
let uHad = { k: '', s: null, ids: new Set() };
const uMark = (k, s) => {
    uHad = { k, s, ids: new Set(DB.heroes.map(x => x.hid)) };
  },
  uWrite = (k = uKey(), s = pack()) => {
    try {
      localStorage.setItem(k, s);
    } catch (e) {
      return false;
    }
    uMark(k, s);
    return true;
  };
// Two tabs, one drawer: take in what the other one made, changed or deleted before writing over it. The character in play here is never touched
function uJoin() {
  const k = uKey();
  let s = null;
  try {
    s = localStorage.getItem(k);
  } catch (e) {}
  if (!s || k !== uHad.k || s === uHad.s) return false;
  const d = uRead(k, true);
  if (!d) return false;
  const ids = new Set(d.heroes.map(x => x.hid)),
    cur = DB.heroes[DB.cur]?.hid,
    held = h && (C || !$('town').hidden) ? h : null;
  let n = 0;
  for (const x of d.heroes) {
    const i = DB.heroes.findIndex(y => y.hid === x.hid),
      o = DB.heroes[i];
    if (i < 0 ? !uHad.ids.has(x.hid) : o !== held && x.at > o.at) {
      if (i < 0) DB.heroes.push(x);
      else DB.heroes[i] = x;
      uBase(x);
      n++;
    }
  }
  const L = DB.heroes.filter(y => y === held || ids.has(y.hid) || !uHad.ids.has(y.hid));
  if (L.length < DB.heroes.length) {
    DB.heroes = L;
    n++;
  }
  DB.old = uOlds(DB.old, d.old);
  if (d.told > (DB.told || 0)) DB.told = d.told;
  DB.cur = Math.max(
    0,
    DB.heroes.findIndex(x => x.hid === cur)
  );
  if (h && !held) h = DB.heroes.find(x => x.hid === h.hid) || DB.heroes[DB.cur] || null;
  uMark(k, s);
  return n > 0;
}
function save(now) {
  DB.at = Date.now();
  pack();
  uJoin();
  const all = pack();
  try {
    localStorage.setItem(uKey(), all);
    uMark(uKey(), all);
    save.bad = 0;
  } catch (e) {
    if (!cloud && !save.bad) {
      save.bad = 1;
      toast('This browser cannot save your progress');
    }
  }
  if (cloud) {
    clearTimeout(cloudT);
    cloudT = setTimeout(
      async () => {
        if (cloud.busy) return save();
        cloud.busy = 1;
        try {
          await cloud.doc.set({ at: DB.at, s: pack() });
        } catch (e) {}
        cloud.busy = 0;
      },
      now ? 50 : 2500
    );
  }
  uAcc()?.saved(now);
}
// what a drawer holds, or null. A save that cannot be read is put aside rather than written over
function uRead(k, quiet) {
  let raw = null,
    d = null,
    n = 1;
  try {
    raw = localStorage.getItem(k);
  } catch (e) {}
  if (!raw) return null;
  try {
    const j = JSON.parse(raw);
    n = j.heroes.some(x => x?.gen === SAVE_GEN);
    d = mend(j);
  } catch (e) {}
  if (d && (d.heroes.length || !n)) return d;
  if (!quiet)
    try {
      localStorage.setItem(k + '.broken', raw);
    } catch (e) {}
  return null;
}
// ---------- characters from before the last reset ----------
// They are remembered, never loaded: who they were and how far they came. The old drawers and the old records online stay exactly as they were, and nothing here ever writes to them
const uHash = x => {
  let a = 5381,
    b = 52711;
  for (const c of JSON.stringify(x)) {
    const q = c.charCodeAt(0);
    a = Math.imul(a, 33) ^ q;
    b = (Math.imul(b, 31) + q) | 0;
  }
  return 'm' + (a >>> 0).toString(36).padStart(7, '0') + (b >>> 0).toString(36).padStart(7, '0');
}; // a save from before ids gets the same id wherever it is opened
// one line of the list, from a whole old character or from the few words the account keeps beside it: id, name, class, level, highest tier, deepest Fathom, beat the Gravetide, maps, last played
function uTomb(x, sum) {
  try {
    x = x && typeof x === 'object' && !Array.isArray(x) ? x : {};
    const s = sum && typeof sum === 'object' ? sum : {},
      num = (...L) => {
        for (const v of L) if (Number.isFinite(v) && v >= 0) return Math.floor(v);
        return 0;
      },
      done = x.done && typeof x.done === 'object' ? Object.keys(x.done).filter(k => x.done[k]) : [],
      cls = typeof x.cls === 'string' ? x.cls : typeof s.cls === 'string' ? s.cls : '';
    if (!cls) return null;
    const maps = Math.max(num(x.st?.maps, s.maps), done.length ? 1 : 0),
      tier = Math.max(0, ...done.map(k => (/^m\d+$/.test(k) ? Math.floor(+k.slice(1) / 3) + 1 : /^g\d$/.test(k) ? 16 : 0)), maps ? num(x.maxTier, s.tier) : 0);
    return {
      hid: typeof x.hid === 'string' && /^[\w-]{6,40}$/.test(x.hid) ? x.hid : uHash(x),
      n: uTidy(x.name || s.name),
      c: cls.slice(0, 20),
      l: clamp(num(x.lvl, s.lvl) || 1, 1, 100),
      t: Math.min(16, tier),
      d: Math.min(9999, num(x.depth)),
      g: done.includes('tide') ? 1 : 0,
      m: maps,
      w: num(x.last, x.at, x.born, s.born)
    };
  } catch (e) {
    return null;
  }
}
// lists of them put together: each once, the furthest first
function uOlds(...L) {
  const M = new Map(),
    num = v => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  for (const q of L.flatMap(a => (Array.isArray(a) ? a : []))) {
    if (!q || typeof q !== 'object' || typeof q.hid !== 'string' || typeof q.c !== 'string') continue;
    const x = { hid: q.hid.slice(0, 40), n: uTidy(q.n), c: q.c.slice(0, 20), l: num(q.l), t: num(q.t), d: num(q.d), g: q.g ? 1 : 0, m: num(q.m), w: num(q.w) },
      o = M.get(x.hid);
    if (!o || x.w > o.w || (x.w === o.w && x.l > o.l)) M.set(x.hid, x);
  }
  const twin = new Set();
  return [...M.values()]
    .sort((a, b) => b.l - a.l || b.d - a.d || b.t - a.t || (a.hid < b.hid ? -1 : 1))
    .filter(x => {
      const k = [x.n, x.c, x.l, x.m, x.d].join('|');
      return !twin.has(k) && twin.add(k);
    })
    .slice(0, 40);
}
// which lessons somebody has had belongs to the game they were taught in. Everything else among the settings comes along
const uUnlearn = o => {
  for (const k of ['seen', 'sigs', 'coach', 'gdone', 'gl', 'tw']) delete o[k];
  return o;
};
// the same drawer as an earlier generation left it, newest first: its settings, and its characters as a list. Reads only
function uPast(k = uKey()) {
  for (let g = SAVE_GEN - 1; g > 0; g--) {
    let raw = null;
    try {
      raw = localStorage.getItem(k.replace(KEY, 'gravetide.save.v' + g));
    } catch (e) {}
    if (!raw) continue;
    try {
      const d = mend(JSON.parse(raw));
      if (d) {
        uUnlearn(d);
        return Object.assign(d, { heroes: [], cur: 0, at: 0, seen: 0 });
      }
    } catch (e) {}
  }
  return null;
}
// the drawer to play from: this generation's, or a fresh one with the settings and the names of the one before
function uDrawer(k, more = {}) {
  const d = uRead(k) || uPast(k) || { heroes: [], cur: 0, snd: true, spd: 1, at: 0, seen: 0, ...more };
  let s = null;
  try {
    s = localStorage.getItem(k);
  } catch (e) {}
  uHad = { k, s, ids: new Set(d.heroes.map(x => x.hid)) };
  return d;
}
// leave a fight without losing what it has dropped so far
function uPark() {
  if (h) uPut2();
  HELD = null;
  if (C) {
    uDeepOff();
    C = null;
    F?.stop?.();
    $('fight').hidden = true;
    if (typeof uFightGone === 'function') uFightGone();
    try {
      uSkip();
    } catch (e) {}
  }
  if (!$('ov').hidden && $('ov').dataset.lock) shut();
}
// the account brought newer characters in under a running game
function uSwapped(hid) {
  const i = DB.heroes.findIndex(x => x.hid === hid),
    at = i < 0 ? DB.cur : i,
    x = DB.heroes[at] || null;
  if (C || (x && x === h)) {
    if (x === h) DB.cur = at;
    return;
  }
  if ($('town').hidden) {
    h = x;
    P0 = null;
    cache.clear();
    if ($('ov').hidden && typeof FRONT !== 'undefined') {
      if (FRONT.at() === 'title') FRONT.title();
      else if (FRONT.at() === 'salvors') acts.salvors();
    }
    return;
  }
  shut();
  if (i < 0) {
    boot2();
    toast('That character was deleted on another device');
  } else {
    uPlay(at);
    toast('Loaded your latest progress');
  }
}
// A save can be cut short, hand-edited or from another version. Anything the game no longer knows is dropped, everything else is kept, so one bad item never locks a player out
function mend(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.heroes)) return null;
  const N = (v, a, b, f) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : f);
  d.old = uOlds(
    d.old,
    d.heroes
      .filter(h => h && typeof h === 'object' && h.gen !== SAVE_GEN)
      .map(h => uTomb(h))
      .filter(Boolean)
  );
  if (!Number.isFinite(d.told)) delete d.told;
  const hids = new Set();
  d.heroes = d.heroes
    .filter(h => h && h.gen === SAVE_GEN && Object.hasOwn(CLASSES, h.cls))
    .map(h => {
      if (typeof h.hid !== 'string' || !/^[\w-]{6,40}$/.test(h.hid)) h.hid = uHash(h);
      while (hids.has(h.hid)) h.hid = (h.hid + 'x').slice(-40).padStart(6, 'x') + hids.size;
      hids.add(h.hid);
      h.at = N(h.at, 0, 1e15, N(d.at, 0, 1e15, 0));
      mendHero(h);
      uStamp(h);
      const u = h.ui && typeof h.ui === 'object' ? h.ui : {};
      h.ui = {};
      for (const k of U_DRW) h.ui[k] = u[k] ? 1 : 0;
      return h;
    });
  d.spd = [1, 2, 3].includes(d.spd) ? d.spd : 1;
  d.snd = d.snd !== false;
  d.at = N(d.at, 0, 1e15, 0);
  d.cur = N(d.cur, 0, Math.max(0, d.heroes.length - 1), 0) | 0;
  return d;
}
async function connect() {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const at = 'data/users/' + id + '/gravetide',
      doc = db.doc(at + SAVE_GEN),
      snap = await doc.get();
    if (snap.metadata?.fromCache && !snap.exists) return;
    cloud = { doc };
    if (snap.exists) {
      let d = null;
      try {
        d = mend(JSON.parse(snap.data().s));
      } catch (e) {}
      if (d && d.heroes.length && d.at > (DB.at || 0) + 1000 && !C) {
        DB = d;
        uBase();
        toast('Loaded your latest save');
        if ($('town').hidden) boot2();
        else {
          shut();
          uPlay(DB.cur);
        }
        return;
      }
    } else if (!DB.told)
      for (let g = SAVE_GEN - 1; g > 0; g--) {
        const was = await db.doc(at + (g < 5 ? '' : g)).get();
        if (!was.exists) {
          if (g < 5) break;
          continue;
        }
        let d = null;
        try {
          d = mend(JSON.parse(was.data().s));
        } catch (e) {}
        if (d) {
          uUnlearn(d);
          DB = { ...d, ...DB, heroes: DB.heroes, old: uOlds(DB.old, d.old), snd: d.snd, spd: d.spd };
          if (d.mus === false) DB.mus = false;
          if (typeof FRONT !== 'undefined' && FRONT.at() === 'title') FRONT.title();
        }
        break;
      } // the copy an earlier generation kept there: read, never written
    if (DB.heroes.length) save(1);
  } catch (e) {}
}

// ---------- helpers ----------
// A labelled drawer stays the way this character left it: gr the bag's tools, sk a card's figures, it an item's details, hl the progress after a map
const uOpen = k => !!h?.ui?.[k],
  U_CHEV =
    '<svg class="ic chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  uDrw = (k, name) => `<button class="k-text udrw" data-a="drw" data-v="${k}" aria-expanded="${uOpen(k)}">${name}${U_CHEV}</button>`;
const U_BUZZ = { tap: 6, pick: 12, place: [10, 30, 16], deny: [20, 40, 20], good: [14, 40, 22], rare: [18, 50, 18, 50, 40], kept: [30, 90, 30, 90, 30, 260, 120] };
const buzz = k => {
  if (DB.hap === false) return;
  try {
    navigator.vibrate?.(U_BUZZ[k] || 6);
  } catch (e) {}
};
const toast = s => {
  const t = $('toast');
  document.body.classList.remove('wsay');
  t.textContent = s;
  t.hidden = true;
  void t.offsetWidth;
  t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (t.hidden = true), 2400);
};
const acts = {};
acts.drw = k => {
  (h.ui ??= {})[k] = uOpen(k) ? 0 : 1;
  save();
  if (k === 'gr' || k === 'sk') return town();
  $('sheet').classList.toggle('more', uOpen(k));
  $('sheet').querySelector(`.udrw[data-v="${k}"]`)?.setAttribute('aria-expanded', uOpen(k));
};
document.addEventListener('click', e => {
  if (!e.target.closest('.kw,[data-a=kw],#kwt,[data-a=what],[data-a=tinfo]')) uUnkw();
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) {
    if (e.target.id === 'ov' && !$('ov').dataset.lock) shut();
    return;
  }
  wakeAudio();
  buzz('tap');
  if (b.dataset.a !== 'tab') sfx('ui');
  acts[b.dataset.a]?.(b.dataset.v, b);
});
document.addEventListener('pointerdown', wakeAudio);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!$('kwt').hidden) return uUnkw();
    if (!$('ov').hidden && !$('ov').dataset.lock) shut();
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('g.nd')) {
    e.preventDefault();
    acts[e.target.dataset.a]?.(e.target.dataset.v, e.target);
  }
  if (e.key === 'Tab' && !$('ov').hidden) {
    const L = [...$('sheet').querySelectorAll('button:not(:disabled),input:not(:disabled),textarea,summary')];
    if (!L.length) return;
    const a = document.activeElement,
      i = L.indexOf(a);
    if (i < 0 || (e.shiftKey ? i === 0 : i === L.length - 1)) {
      e.preventDefault();
      L[e.shiftKey ? L.length - 1 : 0].focus();
    }
  }
});
let backTo = null;
const uScr = () => $('sheet').querySelector(':scope>.icard') || $('sheet'); // what scrolls inside a sheet
// words that scroll up under the close button go behind a plain strip, so the two never sit on each other
$('sheet').addEventListener(
  'scroll',
  e => {
    if (e.target === uScr()) $('sheet').classList.toggle('scrd', e.target.scrollTop > 24);
  },
  { passive: true, capture: true }
);
function sheet(html, r = '', lock) {
  const s = $('sheet'),
    o = $('ov'),
    fresh = o.hidden;
  if (fresh) {
    backTo = document.activeElement;
    sfx('open');
  }
  s.className = r;
  $('wrap').className = /\bfull\b/.test(r) ? 'full' : '';
  s.innerHTML = (lock ? '' : '<div class="grab" aria-hidden="true"></div><button class="x" data-a="shut" aria-label="Close">&times;</button>') + html;
  o.hidden = false;
  o.className = fresh ? 'in' : 'swap';
  if (lock) o.dataset.lock = 1;
  else delete o.dataset.lock;
  s.scrollTop = 0;
  s.setAttribute('aria-label', s.querySelector('h1,h2')?.textContent || 'Details');
  s.focus({ preventScroll: true });
}
{
  let y0 = null,
    d = 0;
  const w = $('wrap'); // pull a sheet down to put it away
  $('sheet').addEventListener(
    'touchstart',
    e => {
      let top = 1;
      for (let q = e.target; q && q !== $('ov'); q = q.parentElement) if (q.scrollTop > 0) top = 0;
      /* a list inside the sheet that is not at its top scrolls, whatever it is called */ y0 =
        !$('ov').dataset.lock && top && uScr().scrollTop <= 0 && !e.target.closest('.nodrag') ? e.touches[0].clientY : null;
      d = 0;
    },
    { passive: true }
  );
  $('sheet').addEventListener(
    'touchmove',
    e => {
      if (y0 == null) return;
      d = e.touches[0].clientY - y0;
      if (d < 0) {
        y0 = null;
        w.style.transform = '';
        return;
      }
      if (d > 6 && e.cancelable) e.preventDefault();
      w.style.transform = `translateY(${Math.max(0, d - 6)}px)`;
      w.style.transition = 'none';
    },
    { passive: false }
  );
  const up = () => {
    if (y0 == null) return;
    y0 = null;
    w.style.transition = '';
    if (d > 96) {
      shut();
      setTimeout(() => (w.style.transform = ''), 20);
    } else w.style.transform = '';
  };
  $('sheet').addEventListener('touchend', up);
  $('sheet').addEventListener('touchcancel', up);
}
const shut = () => {
  const o = $('ov');
  if (o.hidden) return;
  if (!calm()) {
    const g = o.cloneNode(true);
    g.className = 'bye';
    g.querySelectorAll('[id]').forEach(x => x.id === 'wrap' || x.id === 'sheet' || x.removeAttribute('id'));
    g.setAttribute('aria-hidden', 'true');
    g.inert = true;
    document.body.append(g);
    const y = $('sheet').scrollTop;
    g.querySelector('#sheet').scrollTop = y;
    setTimeout(() => g.remove(), 165);
  }
  o.hidden = true;
  delete o.dataset.lock;
  sfx('close');
  backTo?.isConnected && backTo.focus?.({ preventScroll: true });
  backTo = null;
};
acts.shut = shut;
// strength: one number for you and everything you can go to (might.js). Said from the map on which you first choose where to go
const uMight = () => MIGHT.s(h),
  uMightOn = () => (h.st?.maps || 0) >= 3 && !uShutT('case'),
  uMw = (T, o = {}) => {
    if (!uMightOn()) return '';
    const w = MIGHT.word(h, T, o);
    return `<em class="mw ${w.cls}">${w.n}</em>`;
  };
// P0: what the character is right now. K is everything a fight would be given (GEAR.kit), might is the number. Call changed() whenever gear, cards, rigs, the tree or the hired hand change
const changed = () => {
  cache.clear();
  const K = GEAR.kit(h);
  P0 = { K, might: Math.max(1, Math.round(GEAR.might(h, K) * 10) / 10) };
  uWorksTell();
};

// ---------- what an item would change: shown in full and never as a score ----------
const uKit = (sl, it, x = h) => {
  const g = { ...x.gear, [sl]: it },
    H = { ...x.hgear, [sl]: it };
  if (!it) {
    delete g[sl];
    delete H[sl];
  }
  return GEAR.kit(/^h/.test(sl) && sl !== 'helm' ? { ...x, hgear: H } : { ...x, gear: g });
};
// where it could go. A ring goes where the other ring is worse
const uTslots = it => {
    const k = GEAR.kind(it);
    return k === 'ring' ? ['ring1', 'ring2'] : [k];
  },
  uTworn = it => Object.keys(h.gear).find(s => h.gear[s] === it) || Object.keys(h.hgear).find(s => h.hgear[s] === it) || null,
  uTin = sl => (/^h/.test(sl) && sl !== 'helm' ? h.hgear[sl] : h.gear[sl]);
const uCardSay = (K, id, g = 0) => FT.text({ K, me: { g, st: {} } }, K.cards[id]).replace(' (0)', '');
// { slot, old, amounts: [{ k, n, a, b }], cards: [{ id, n, a, b }], gain: [rule lines that come], lose: [that go] }. K0 and K1 are the kits before and after
function uTchange(it, sl) {
  sl ??= uTslots(it).sort((a, b) => {
    const v = s => {
      const o = uTin(s);
      return o ? o.t * 4 + o.r : -1;
    };
    return v(a) - v(b);
  })[0];
  const key = it.id + sl;
  if (cache.has(key)) return cache.get(key);
  const old = uTin(sl) || null,
    K0 = P0?.K || GEAR.kit(h),
    K1 = uKit(sl, it),
    hh = !!it.h,
    amounts = [],
    cards = [];
  for (const k of ['life', 'strike', 'guard', 'craft']) {
    const f = K => Math.round(hh ? (k === 'life' ? (h.hand && HIRES[h.hand] ? (HIRES[h.hand].hp * K.ps.life) / 10 : K.ps.life) : (K.ps[k] ?? 0)) : K.s[k]);
    if (hh && k === 'craft') continue;
    const a = f(K0),
      b = f(K1);
    if (a !== b) amounts.push({ k, n: GEAR.AM[k].n, a, b });
  }
  if (!hh)
    for (const id of h.deck.filter(Boolean))
      if (K0.cards[id] && K1.cards[id]) {
        const a = uCardSay(K0, id),
          b = uCardSay(K1, id),
          x = K0.cards[id].cost !== K1.cards[id].cost;
        if (a !== b || x) cards.push({ id, n: CARDS[id].n, a, b, ca: K0.cards[id].cost, cb: K1.cards[id].cost });
      }
  const said = (x, K) => (x ? GEAR.lines(x, K.s) : []),
    now = said(it, K1),
    was = said(old, K1),
    c = { slot: sl, old, amounts, cards, gain: now.filter(l => !was.includes(l)), lose: GEAR.loses(h, sl, it), K0, K1 };
  cache.set(key, c);
  return c;
}
// the parts of a card's text that are different, in bold: the figures first of all
const uTdiff = (a, b) => {
  const A = a.split(' '),
    B = b.split(' ');
  return A.length === B.length ? B.map((w, i) => (w === A[i] ? esc(w) : `<b class="up">${esc(w)}</b>`)).join(' ') : esc(b);
};
const uTwear = (it, sl) => {
  sl ??= uTchange(it).slot;
  const o = uTin(sl),
    H = /^h/.test(sl) && sl !== 'helm' ? h.hgear : h.gear,
    i = h.bag.indexOf(it);
  if (i >= 0) h.bag.splice(i, 1);
  delete it.nw;
  H[sl] = it;
  if (o && o !== it) h.bag.push(o);
  changed();
  return o || null;
};
const uFindIt = id =>
  h.bag.find(x => String(x.id) === String(id)) ||
  Object.values(h.gear).find(x => x && String(x.id) === String(id)) ||
  Object.values(h.hgear).find(x => x && String(x.id) === String(id));

// ---------- artwork: painted files when they exist, the drawn icons until then ----------
const uImg = p => `<img class="pic" src="${ART.src(uAl(p))}" alt="" draggable="false">`;
// Some things go by one name in the rules and another on disk. Everything that asks for a picture comes through here, so no name is asked for that has no file
const U_XK = { g0: 'x_seal0', g1: 'x_seal1', g2: 'x_seal2', inv: 'x_invite', harbour: 'x_invite' },
  U_NOFILE = /^(item\/b(\d|1[0-6])|chart\/case|ui\/(key_(rip|inv|g\d)|glass))$/;
const uAl = p => {
  let m;
  if (/^place\/(slipway|locker|cardtable|market|office|ledger|mirror)$/.test(p)) return innerWidth >= 900 && innerWidth > innerHeight * 1.05 ? p + '_w' : p;
  if ((m = /^(?:ui|item)\/key_(\w+)$/.exec(p))) return U_XK[m[1]] ? 'item/' + U_XK[m[1]] : p;
  return p;
};
{
  const g = ART.get.bind(ART),
    w = ART.want.bind(ART);
  ART.get = p => ((p = uAl(p)), U_NOFILE.test(p) ? null : g(p));
  ART.want = p => ((p = uAl(p)), U_NOFILE.test(p) ? Promise.resolve(null) : w(p));
}
const U_SET = new Set(),
  uWant = p =>
    ART.want(p).then(im => {
      U_SET.add(p);
      return im;
    });
function uPic(p, fb = '') {
  if (ART.get(p)) return uImg(p);
  if (U_SET.has(p)) return `<span class="pic pw">${fb}</span>`;
  uWant(p).then(im => {
    for (const x of document.querySelectorAll(`[data-p="${p}"]`))
      if (im) x.outerHTML = uImg(p);
      else {
        x.classList.remove('wait');
        x.innerHTML = fb;
        x.removeAttribute('data-p');
      }
  });
  return `<span class="pic pw wait" data-p="${p}"></span>`;
}
// the first file in the list that exists wins; a plainer one stands in while a better one loads
function uPicL(L, fb = '') {
  const want = L.find(p => !U_SET.has(p) || ART.get(p));
  if (!want) return `<span class="pic pw">${fb}</span>`;
  if (ART.get(want)) return uImg(want);
  const key = L.join(' '),
    up = () => {
      for (const x of document.querySelectorAll(`[data-l="${key}"]`)) x.outerHTML = uPicL(L, fb);
    };
  uWant(want).then(up);
  const now = L.find(p => ART.get(p));
  return now ? `<img class="pic" data-l="${key}" src="${ART.src(uAl(now))}" alt="" draggable="false">` : `<span class="pic pw wait" data-l="${key}"></span>`;
}
// ---------- loading: a real count of files, for the first screen and for each fight ----------
const uUi = s => s.split(' ').map(x => 'ui/' + x),
  U_BASE = [],
  U_TOWN = uUi('sig_pyre sig_storm sig_reaver sig_stalker sig_binder'),
  U_MED = uUi('med_0 med_1 med_2 med_3 med_4 med_5 gate_0 gate_1 gate_2 gate_3 gate_4 gate_5 med_tide'),
  U_FIGHT = uUi('liq_life liq_mana');
const uCardArt = id => 'skill/' + CARDS[id].art,
  uRigArt = k => 'sup/' + RIGS[k].ic,
  uHireArt = k => 'skill/cr_' + HIRES[k].art;
function uVeil(list, say, cap = 12000, ep = '') {
  const L = $('load'),
    bar = L.querySelector('i'),
    t = L.querySelector('p');
  t.innerHTML = esc(say) + (ep ? `<em>${esc(ep)}</em>` : '');
  bar.style.transform = 'scaleX(0)';
  L.hidden = false;
  L.classList.remove('bye');
  let n = 0,
    over;
  const set = () => {
    bar.style.transform = `scaleX(${n / list.length})`;
    L.querySelector('[role=progressbar]').setAttribute('aria-valuenow', Math.round((n / list.length) * 100));
  };
  return Promise.race([
    Promise.all(
      list.map(p =>
        uWant(p).then(() => {
          n++;
          set();
        })
      )
    ),
    new Promise(r => {
      over = setTimeout(r, cap);
    })
  ]).then(() => {
    clearTimeout(over);
    L.classList.add('bye');
    setTimeout(
      () => {
        if (L.classList.contains('bye')) L.hidden = true;
      },
      calm() ? 0 : 260
    );
  });
}
const uOutArt = M => {
  const K = P0.K,
    boss = M.boss && !M.aim ? 'mon/' + M.boss : 'mon/husk',
    who = new Set(M.sets ? M.sets.flatMap(q => q.k) : SHORE.SETS.filter(q => q.t <= M.tier && (M.tier < 7 || q.t >= Math.min(3, M.tier - 9))).flatMap(q => q.k));
  return [
    ...new Set([
      `bio/${M.look ?? M.bio}`,
      ...(M.open
        ? ['land_gear', 'land_skills', 'land_tree', 'chest', 'coffin'].map(k => 'prop/' + k)
        : M.aim
          ? { strip: ['deck', 'crate'], run: ['jetty'], hold: ['winch_0', 'bell'] }[M.aim].map(k => 'prop/' + k)
          : []),
      boss,
      boss + '_a',
      ...[...who].flatMap(k => ['mon/' + k, 'mon/' + k + '_a']),
      ...K.deck.map(uCardArt),
      ...(h.hand ? [uHireArt(h.hand)] : []),
      ...U_FIGHT,
      'item/flask_life',
      ...(typeof FXP === 'undefined' ? [] : FXP)
    ])
  ];
};
let uBgOn = 0;
// what the first map and the five tabs need comes first. Everything else waits until a map has been played, so a first visit stays light
async function uBackground() {
  const all = h?.st.maps > 0 ? 2 : 1;
  if (!h || uBgOn >= all) return;
  uBgOn = all;
  const own = [...h.bag, ...Object.values(h.gear)].filter(Boolean).map(i => uArtList(i)[0]);
  const L = [
    'place/slipway',
    'ui/portrait_' + h.cls,
    ...h.deck.filter(Boolean).map(uCardArt),
    ...own,
    ...U_FIGHT,
    ...['locker', 'cardtable', 'treefloor', 'mirror'].map(p => 'place/' + p),
    ...(all < 2
      ? []
      : [
          ...U_MED,
          ...GEAR.BASE.map(b => 'item/' + (b[2] === 'dagger' ? 'knife' : b[2])),
          ...Object.keys(CUR).map(k => 'item/cur_' + k),
          ...GEAR.cardsOf(h.cls, 50).map(uCardArt),
          ...Object.keys(RIGS).map(uRigArt),
          ...Object.keys(HIRES).map(uHireArt),
          ...Object.keys(FOES).flatMap(k => ['mon/' + k, 'mon/' + k + '_a'])
        ])
  ];
  for (const p of L) {
    if (uBgOn > all) return;
    if (!U_SET.has(p)) await uWant(p);
    while (C && !$('fight').hidden) await new Promise(r => setTimeout(r, 900));
  }
}
// small pictures: a card, a rig, a hired hand, an ember, an item
const uCardPic = (id, sz = '') => `<span class="gico ${sz}" style="--tc:${TC[CARDS[id].el || 'phys']}">${uPic(uCardArt(id), icon('cards'))}</span>`,
  uRigPic = (k, sz = '') => `<span class="gico sup ${sz}">${uPic(uRigArt(k), icon('gem'))}</span>`,
  uHirePic = (k, sz = '') => `<span class="gico ${sz}" style="--tc:#f3c677">${uPic(uHireArt(k), icon('hero'))}</span>`;
const uCur = k => `<span class="cp">${uPic('item/cur_' + k, `<span class="em" style="--k:${CUR[k].c}"></span>`)}</span>`;
// own art first, then the base, then the family picture
const uArtList = it => {
  const b = GEAR.baseOf(it)?.[2] || 'ring',
    L = ['item/' + (/^b\d+$/.test(b) ? b : { sword: 'sword', dagger: 'knife' }[b] || b)];
  if (it.kp != null) L.unshift('item/k' + it.kp);
  else if (it.u != null) L.unshift('item/u' + it.u);
  return L;
};
// what tier an item is: a cast tag, the same wherever an item is shown. Lit: as high as the highest tier won. Plain bronze: up to three under it. Iron: further behind. It says how old a thing is, never whether it is better
const uTierK = it => (it.t >= (h?.maxTier || 1) ? 'now' : it.t >= (h?.maxTier || 1) - 3 ? 'near' : 'old'),
  uTierTag = (it, long) => `<span class="ttg ${uTierK(it)}${long ? ' lg' : ''}">${long ? 'Tier ' : '<i>T</i>'}${it.t}</span>`,
  uTierSay = it => (m => (it.t > m ? 'Above any tier you have won.' : it.t === m ? 'As high as you have won.' : `Your highest won is ${m}.`))(h.maxTier || 1);
const itArt = it => uPicL(uArtList(it), icon(GEAR.baseOf(it)?.[2])) + (it.u2 != null ? `<span class="u2p">${uPic('item/u' + it.u2, '')}</span>` : '');
const uFace = cls => `<span class="face" style="--tc:${CLASSES[cls].col}">${uPic('ui/portrait_' + cls, icon('hero'))}</span>`;

// ---------- keyword help: tap an underlined word ----------
const U_KW = {
  ...Object.fromEntries(Object.entries(WORDS).map(([k, w]) => [k, [w.n, new RegExp('\\b' + w.n.replace(/(ed|en)$/, '(ed|en)?') + '\\b'), w.d]])),
  breath: ['Breath', /\bbreath\b/i, `What cards and steps cost. You have ${T10.breath}, and all of it comes back each turn.`],
  strike: ['Strike', /\bStrike\b/, 'What your cards hit for. Might and what a shove into something does go by it too.'],
  craft: ['Craft', /\bCraft\b/, 'How much Burn, Poison and Bleed you leave.'],
  behind: ['From behind', /\bfrom behind\b/i, 'A hit from behind does double. Whoever is asleep counts as turned away.'],
  power: ['Strength', /\bStrength\b/, 'How strong they are, on the same scale as the tier of a map. Each one more gives them more life and harder blows.'],
  din: [DIN.n, /\b[Tt]he Din\b/, `${DIN.hard} Louder: ${DIN.up} Quieter: ${DIN.down} When it is full, the Listener opens under your feet and takes whoever is still there after their turn, Guard or not. ${DIN.out}`],
  foot: ['Footing', /\b[Ff]ooting\b/, `Shake a captain, rival or boss in different ways and he goes down. Until then a turn takes only a share of his life, and the rest is held back until he falls.`],
  wave: ['More of them', /\bcome behind\b/, 'More of them than the company has by itself, shown a turn before they come.'],
  rig: ['Rig', /\brigs?\b/i, 'Changes how one card lands. It goes back in your box when you take it out.']
};
const uKw = s => {
  // up to three words a line, each explained when it is tapped. Nothing inside a tag is touched
  const L = [];
  for (const k in U_KW) {
    const m = s.match(U_KW[k][1]);
    if (m && !/<[^>]*$/.test(s.slice(0, m.index)) && !L.some(q => m.index < q.b && m.index + m[0].length > q.a))
      L.push({ k, a: m.index, b: m.index + m[0].length, t: m[0] });
  }
  L.sort((a, b) => a.a - b.a);
  let o = '',
    at = 0;
  for (const q of L.slice(0, 3)) {
    const p = s.slice(q.b).match(/^[.,;:)]*/)[0],
      w = `<button class="kw" data-a="kw" data-v="${q.k}">${q.t}</button>`;
    o += s.slice(at, q.a) + (p ? `<span style="white-space:nowrap">${w}${p}</span>` : w);
    at = q.b + p.length;
  }
  return o + s.slice(at);
};
const uUnkw = () => {
  $('kwt').hidden = true;
};
acts.kw = (k, el) => uTip(el, U_KW[k][0], `<p>${U_KW[k][2]}</p>`, 'word', k); // word.js

// ---------- numbers that climb ----------
function uCount(el, to, from = 0, ms = 700, f = num) {
  if (!el) return;
  if (calm() || from === to) {
    el.textContent = f(to);
    return;
  }
  const t0 = performance.now(),
    go = t => {
      if (!el.isConnected) return;
      const p = Math.min(1, (t - t0) / ms),
        e = 1 - Math.pow(1 - p, 3);
      el.textContent = f(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(go);
    };
  el.textContent = f(from);
  requestAnimationFrame(go);
}

// ---------- town shell: one room behind everything, a header and up to five tabs ----------
// one hand, one weight: an arch standing in the water, a shield, two cards, a branch, a person
const U_TAB = {
    atlas: '<path d="M6.5 15.5V9.6a5.5 5.5 0 0 1 11 0v5.900"/><path d="M2.500 19.500h19"/>',
    gear: '<path d="M12 3.200l7.300 2.500v5.600c0 4.500-2.900 7.800-7.300 9.500-4.400-1.700-7.300-5-7.300-9.500V5.700z"/>',
    skills:
      '<rect x="3.800" y="5.800" width="9.600" height="13.600" rx="1.800" transform="rotate(-8 8.600 12.600)"/><path d="M14.200 4.700l4.500.8a1.800 1.800 0 0 1 1.500 2.100l-1.800 10.200a1.800 1.800 0 0 1-2.100 1.500l-.6-.1"/>',
    tree: '<path d="M12 21v-8.500M12 16.500l-4.700-3.700M12 13.500l4.700-3.700"/><circle cx="12" cy="6.200" r="2.900"/><circle cx="5.300" cy="11.200" r="2.300"/><circle cx="18.700" cy="8.300" r="2.300"/>',
    hero: '<circle cx="12" cy="8" r="4.300"/><path d="M4.200 20.500c.7-4.200 3.700-6.300 7.800-6.300s7.100 2.100 7.800 6.300"/>'
  },
  uTab = k =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${U_TAB[k]}</svg>`;
let seenP = null,
  seenTab = '';
const uName = x => x.name || CLASSES[x.cls].n,
  U_MENU =
    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.2c3-1.4 5 1.2 8 0s5-1.4 8 0M4 12.4c3-1.4 5 1.2 8 0s5-1.4 8 0M4 17.6c3-1.4 5 1.2 8 0s5-1.4 8 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
// one line of text, made smaller until it fits: names are never cut off
const uShrink = (el, max, min) => {
  if (!el) return;
  let f = max;
  el.style.fontSize = f + 'px';
  while (f > min && el.scrollWidth > el.clientWidth + 0.5) el.style.fontSize = (f -= 0.5) + 'px';
};
const uPlace = { atlas: 'slipway', gear: 'locker', skills: 'cardtable', tree: 'treefloor', hero: 'mirror' };
// the chart tab only calls you when a full set of letters or a point can be used right now
const uDue = () => {
  let n = 0;
  try {
    if (!uShutT('sound')) n += EG.sNodes.some(q => EG.sCan(h, q.id)) ? 1 : 0;
    if (!uShutT('post')) n += LETTERS.filter(l => (h.letters[l.id] || 0) >= l.need).length;
  } catch (e) {}
  return n;
};
const uShutT = k => typeof GUIDE !== 'undefined' && GUIDE.shut(k);
// what the numbers on the tabs count. Each leads to the screen where it can be dealt with, and is gone once it has been: Gear what is new in the bag and better than what is worn, and somebody to hire, Skills empty card places and rigs that would go on a card you play
const uHandUp = (it, old) => !old || OPEN.good(it) > OPEN.good(old); // better for the hired hand than what he wears there: measured as the shore does it
const uHireDue = () => (h.cls !== 'binder' && !uShutT('hand') && h.lvl >= 3 && !h.hand && Object.keys(HIRES).some(k => !hireOk(h, k)) ? 1 : 0),
  // would it make him stronger, if he put it on: his own strength, or for the hired hand an empty place or better figures
  uTup = it => {
    const c = uTchange(it);
    if (c.up == null) c.up = it.h ? (h.hand || h.cls === 'binder') && uHandUp(it, c.old) : Math.round(GEAR.might({ ...h, gear: { ...h.gear, [c.slot]: it } }, c.K1) * 10) > Math.round((P0?.might || MIGHT.s(h)) * 10);
    return c.up;
  },
  // worth calling him for: that, or a Named or Kept thing, whose rule no number tells
  uTworth = it => it.r > 2 || uTup(it),
  uTnew = () => h.bag.filter(i => i.nw && uTworth(i)).length + uHireDue(),
  uRigRoom = () => {
    let n = 0;
    const pl = GEAR.rigPlaces(h.lvl);
    if (pl) {
      const used = {};
      for (const c in h.rigs) for (const k of h.rigs[c]) if (k) used[k] = (used[k] || 0) + 1;
      for (const k in h.rigbag)
        if (
          h.rigbag[k] > (used[k] || 0) &&
          h.deck.some(c => c && (h.rigs[c] || []).filter(Boolean).length < pl && !(h.rigs[c] || []).includes(k) && RIGS[k].ok(CARDS[c]))
        )
          n++;
    }
    return n;
  },
  uTroom = () => Math.max(0, Math.min(GEAR.places(h.lvl), GEAR.cardsOf(h.cls, h.lvl, h).length) - h.deck.filter(Boolean).length) + uRigRoom();
const uNav = () => {
  $('nav').innerHTML = [
    ['atlas', 'Harbour', uDue()],
    ['gear', 'Gear', uTnew()],
    ['skills', 'Skills', uTroom()],
    ['tree', 'Tree', treePoints(h)],
    ['hero', 'Character', 0]
  ]
    .map(
      ([k, n, c]) =>
        `<button data-a="tab" data-v="${k}" data-g="tab-${k}" aria-current="${tab === k}"><span class="tb">${uTab(k)}</span>${n}${c > 0 ? `<i class="bdg ${c > 99 || k === 'atlas' ? 'dot' : ''}" aria-label="${k === 'atlas' ? 'something is' : c} waiting">${c > 99 || k === 'atlas' ? '' : c}</i>` : ''}</button>`
    )
    .join('');
};
function town(t) {
  music('town');
  if (t) tab = t;
  $('fight').hidden = true;
  $('start').hidden = true;
  const T = $('town');
  T.hidden = false;
  F?.stop?.();
  if (!P0) changed();
  T.dataset.tab = tab;
  const pl = 'place/' + uPlace[tab],
    set = () => T.style.setProperty('--place', ART.get(pl) ? `url(assets/${uAl(pl)}.webp)` : 'none');
  set();
  if (!ART.get(pl)) uWant(pl).then(() => tab === T.dataset.tab && 'place/' + uPlace[tab] === pl && set());
  const life = Math.round(P0.K.s.life),
    same = seenP && seenP.h === h,
    was = same ? seenP : { might: P0.might, life },
    mv = (a, b) => (a > b ? 'bump' : a < b ? 'drop' : '');
  $('top').innerHTML =
    `<button class="bare" data-a="tab" data-v="hero" data-g="hero" aria-label="${esc(uName(h))}, open the character screen">${uFace(h.cls)}</button><div class="lv" data-g="level"><b class="nm">${esc(uName(h))}</b><div class="lx"><span class="lvl k-num">Level ${h.lvl}</span><div id="xp" class="k-track" role="img" aria-label="Level ${h.lvl}, ${Math.floor((h.xp / xpNeed(h.lvl)) * 100)}% to the next"><i style="width:${Math.min(100, (h.xp / xpNeed(h.lvl)) * 100)}%"></i></div></div></div><div id="pow" data-g="power"><div class="${mv(life, was.life)}"><strong>${life}</strong>Life</div>${uMightOn() ? `<button class="bare mgt ${mv(P0.might, was.might)}" data-a="ladder" aria-label="Strength ${MIGHT.fmt(P0.might)}. What it means, and what is within your reach"><strong>${MIGHT.fmt(P0.might)}</strong>Strength</button>` : ''}</div><button class="bare" id="menub" data-a="menu" data-g="menu" aria-label="Menu" aria-haspopup="dialog">${U_MENU}</button>`;
  uShrink($('top').querySelector('.nm'), 18, 13);
  if (was.might !== P0.might) uCount($('pow').querySelector('.mgt strong'), P0.might, was.might, 700, v => v.toFixed(1));
  seenP = { h, might: P0.might, life };
  uNav();
  const old = $('main').firstElementChild,
    keep = old?.dataset.k === tab ? [...old.querySelectorAll('[data-keep]')].map(e => [e.dataset.keep, e.scrollTop, e.scrollLeft]) : [],
    top = old?.dataset.k === tab ? old.scrollTop : 0;
  ({ atlas: vAtlas, gear: vGear, skills: vSkills, tree: vTree, hero: vHero })[tab]();
  const s = $('main').firstElementChild;
  if (s) {
    if (top) s.scrollTop = top;
    for (const [k, y, x] of keep) {
      const e = s.querySelector(`[data-keep="${k}"]`);
      if (e) {
        e.scrollTop = y;
        e.scrollLeft = x;
      }
    }
    if (seenTab !== tab) s.classList.add('in');
  }
  seenTab = tab;
  if (typeof GUIDE !== 'undefined') GUIDE.drawn();
  uShr.bar();
  if (uBgOn === 1 && h.st.maps > 0) uBackground();
}
acts.tab = t => {
  sfx('tab');
  if (!$('ov').hidden) shut();
  town(t);
}; // from anywhere: an open sheet goes first
const scr = (html, flat) => {
  $('main').innerHTML = `<div class="scr ${flat ? 'flat' : ''}" data-k="${tab}">${html}</div>`;
};

// ---------- picking things up: pull sideways or hold for a moment, so a list still scrolls ----------
function uDrag(el, o) {
  el.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    const x0 = e.clientX,
      y0 = e.clientY,
      mouse = e.pointerType === 'mouse';
    let g = null,
      on = 0,
      dead = 0,
      far = 0,
      x = x0,
      y = y0,
      vx = 0;
    const put = () => {
      if (g)
        g.style.transform = `translate3d(${x - g.w / 2}px,${y - g.hh / 2 - (mouse ? 0 : 34)}px,0) rotate(${clamp(vx * 0.9, -14, 14).toFixed(1)}deg) scale(${far ? 1.12 : 1.06})`;
    };
    const lift = () => {
      if (on || dead || HELD?.ro) return;
      on = 1;
      buzz('pick');
      sfx('card');
      const r = el.getBoundingClientRect();
      g = o.ghost ? o.ghost() : el.cloneNode(true);
      g.w = o.size || r.width;
      g.hh = o.size || r.height;
      g.classList.add('k-ghost');
      g.removeAttribute('data-a');
      g.setAttribute('aria-hidden', 'true');
      Object.assign(g.style, { width: g.w + 'px', height: g.hh + 'px' });
      document.body.append(g);
      el.classList.add('lifted');
      put();
      o.start?.(g);
    };
    const T = setTimeout(lift, mouse ? 260 : 200),
      H = setTimeout(() => {
        if (!far && !dead && o.hold) {
          stop(1);
          o.hold();
        }
      }, 560);
    const stop = eat => {
      if (dead) return;
      dead = 1;
      clearTimeout(T);
      clearTimeout(H);
      removeEventListener('pointermove', mv);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', no);
      el.removeEventListener('touchmove', tm);
      el.classList.remove('lifted');
      g?.remove();
      o.end?.();
      if (eat) {
        const k = v => {
          v.stopPropagation();
          v.preventDefault();
        };
        addEventListener('click', k, { capture: true, once: true });
        setTimeout(() => removeEventListener('click', k, true), 350);
      }
    };
    const mv = v => {
      if (v.pointerId !== e.pointerId) return;
      const dx = v.clientX - x0,
        dy = v.clientY - y0;
      vx = vx * 0.7 + (v.clientX - x) * 0.3;
      x = v.clientX;
      y = v.clientY;
      if (!on) {
        if (mouse ? Math.hypot(dx, dy) > 7 : Math.abs(dx) > 11 && Math.abs(dx) > Math.abs(dy) * 1.15) lift();
        else if (!mouse && Math.abs(dy) > 11) return stop();
        else return;
      }
      if (Math.hypot(dx, dy) > 9) far = 1;
      put();
      if (far) o.over?.(x, y - (mouse ? 0 : 34), g);
    };
    const up = v => {
      if (v.pointerId !== e.pointerId) return;
      if (on && far) {
        const ok = o.drop?.(x, y - (mouse ? 0 : 34));
        if (!ok && g && !calm()) {
          const k = g,
            r = el.getBoundingClientRect();
          g = null;
          k.animate([{}, { transform: `translate3d(${r.left}px,${r.top}px,0) scale(1)` }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () =>
            k.remove();
        }
        stop(1);
      } else stop();
    };
    const no = v => {
        if (v.pointerId === e.pointerId) stop();
      },
      tm = v => {
        if (on && v.cancelable) v.preventDefault();
      };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', no);
    el.addEventListener('touchmove', tm, { passive: false });
  });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
const uUnder = (x, y, sel) =>
  document
    .elementsFromPoint(x, y)
    .map(q => q.closest?.(sel))
    .find(Boolean) || null;
// a thumb is not a cursor: just missing still counts
const uNear = (x, y, sel, max = 34) => {
  const u = uUnder(x, y, sel);
  if (u) return u;
  let b = null,
    m = max;
  for (const e of document.querySelectorAll(sel)) {
    const r = e.getBoundingClientRect(),
      d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) + Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) * 0.01;
    if (d < m) {
      m = d;
      b = e;
    }
  }
  return b;
};

// ---------- pan and zoom for the atlas and tree ----------
const VB = {};
function panzoom(svg, key, start, on) {
  const v = VB[key] || (VB[key] = { ...start }),
    P = new Map();
  let moved = 0,
    vx = 0,
    vy = 0,
    lt = 0,
    raf = 0,
    dirty = 0;
  const now = () => {
      dirty = 0;
      const r = svg.getBoundingClientRect();
      v.h = (v.w * r.height) / Math.max(1, r.width);
      svg.setAttribute('viewBox', `${v.x - v.w / 2} ${v.y - v.h / 2} ${v.w} ${v.h}`);
      on?.(v, r);
    },
    set = () => {
      if (!dirty) dirty = requestAnimationFrame(now);
    };
  now();
  const lim = () => {
    v.x = clamp(v.x, -700, 700);
    v.y = clamp(v.y, -680, 680);
  };
  svg.onpointerdown = e => {
    cancelAnimationFrame(raf);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) moved = vx = vy = 0;
  };
  svg.onpointermove = e => {
    if (!P.has(e.pointerId)) return;
    const [px, py] = P.get(e.pointerId),
      k = v.w / svg.clientWidth,
      dx = e.clientX - px,
      dy = e.clientY - py;
    if (P.size === 1) {
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 7) {
        v.x -= dx * k;
        v.y -= dy * k;
        const t = performance.now(),
          q = Math.max(8, t - lt);
        vx = vx * 0.6 + (dx / q) * 0.4;
        vy = vy * 0.6 + (dy / q) * 0.4;
        lt = t;
      }
    } else {
      const o = [...P.entries()].find(([i]) => i !== e.pointerId)[1],
        d0 = Math.hypot(px - o[0], py - o[1]),
        d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
      v.w = clamp((v.w * d0) / Math.max(1, d1), 180, 1700);
      moved = 99;
    }
    P.set(e.pointerId, [e.clientX, e.clientY]);
    lim();
    set();
  };
  svg.onpointerup =
    svg.onpointercancel =
    svg.onpointerleave =
      e => {
        if (!P.delete(e.pointerId) || P.size || moved <= 7 || calm() || performance.now() - lt > 60) return;
        let t0 = performance.now();
        const glide = t => {
          const dt = Math.min(40, t - t0),
            k = v.w / Math.max(1, svg.clientWidth);
          t0 = t;
          v.x -= vx * dt * k;
          v.y -= vy * dt * k;
          vx *= Math.pow(0.995, dt);
          vy *= Math.pow(0.995, dt);
          lim();
          now();
          if (svg.isConnected && Math.hypot(vx, vy) > 0.02) raf = requestAnimationFrame(glide);
        };
        raf = requestAnimationFrame(glide);
      };
  svg.onwheel = e => {
    e.preventDefault();
    v.w = clamp(v.w * (e.deltaY > 0 ? 1.12 : 0.89), 180, 1700);
    set();
  };
  svg.addEventListener(
    'click',
    e => {
      if (moved > 7) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
  return { set: now, v };
}
const uChart = (p, R) => {
  const s = ART.get(p);
  if (!s)
    ART.want(p).then(im => {
      const g = document.querySelector(`[data-c="${p}"]`);
      if (im && g) g.innerHTML = `<image href="assets/${p}.webp" x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" preserveAspectRatio="xMidYMid slice"/>`;
    });
  return `<g data-c="${p}">${s ? `<image href="assets/${p}.webp" x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" preserveAspectRatio="xMidYMid slice"/>` : ''}</g>`;
};
const uWave = (a, b, k = 0.12) => {
  const mx = (a.x + b.x) / 2,
    my = (a.y + b.y) / 2,
    dx = b.x - a.x,
    dy = b.y - a.y,
    s = Math.round(a.x + b.y) & 1 ? 1 : -1;
  return `M${a.x | 0} ${a.y | 0}Q${(mx - dy * k * s) | 0} ${(my + dx * k * s) | 0} ${b.x | 0} ${b.y | 0}`;
};

// the harbour draws its own tab: harbour.js
let justDone = null;
var vAtlas = () => {};
