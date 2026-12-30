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
// ---------- Skills, Gear and the hired hand: who you are, as things you can pick up. No figure here is worked out by hand: everything comes from GEAR.kit and FT ----------
var vTree = () => {}; // tree.js draws it
const uSame = f => {
    const y = uScr().scrollTop;
    f();
    uScr().scrollTop = y;
  },
  uPl = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`,
  uNo = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || n,
  uJoinN = L => (L.length < 2 ? L[0] || '' : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`);
const uFacts = P => {
    const K = P || P0.K;
    return { life: Math.round(K.s.life), strike: Math.round(K.s.strike), guard: Math.round(K.s.guard), craft: Math.round(K.s.craft) };
  },
  U_AMS = ['life', 'strike', 'guard', 'craft'];
const uRx =
  (K = P0.K) =>
  (k, n) =>
    k ? (k === 'life' ? Math.round((n * K.s.life) / T10.life) : Math.max(1, Math.round((n * K.s[k]) / 10))) : n; // the figure a rule has for somebody with these amounts, for ruleText
const uRule = (k, K) => ruleText(k, uRx(K)),
  uHome = () => {
    save();
    town();
  };
// words with their figures in bold. was: the same words as they were a moment ago, so that a figure can climb to what it is now
const uBare2 = w => +w.replace(/[^\d]/g, ''),
  uIsN = w => /^\(?\d+[.,:;)]*$/.test(w);
function uTx(t, was) {
  const A = was == null ? null : was.split(' '),
    B = t.split(' '),
    same = A && A.length === B.length;
  return B.map((w, i) =>
    !uIsN(w)
      ? esc(w)
      : same && A[i] !== w && uIsN(A[i])
        ? `<b class="tk ${uBare2(w) > uBare2(A[i]) ? 'up' : 'dn'}" data-to="${uBare2(w)}" data-was="${uBare2(A[i])}">${uBare2(w)}</b>${esc(w.replace(/[\d(]/g, ''))}`
        : `<b>${esc(w)}</b>`
  ).join(' ');
}
const uTick = root => {
  const L = root?.querySelectorAll('[data-was]') || [];
  for (const e of L) uCount(e, +e.dataset.to, +e.dataset.was, 650, v => String(Math.round(v)));
  return L.length;
};
// two lines of words side by side: what goes is marked in the first, what comes in the second
function uDiff(a, b) {
  const A = a.split(' '),
    B = b.split(' '),
    n = A.length,
    m = B.length,
    T = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const x = [],
    y = [];
  let i = 0,
    j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) {
      x.push(esc(A[i++]));
      y.push(esc(B[j++]));
    } else if (j < m && (i >= n || T[i][j + 1] >= T[i + 1][j]) && !(i < n && uIsN(A[i]) && uIsN(B[j]))) y.push(`<b class="nw">${esc(B[j++])}</b>`);
    else if (i < n && j < m && uIsN(A[i]) && uIsN(B[j])) {
      const up = uBare2(B[j]) >= uBare2(A[i]);
      x.push(`<b>${esc(A[i++])}</b>`);
      y.push(`<b class="${up ? 'up' : 'dn'}">${esc(B[j++])}</b>`);
    } else x.push(`<i>${esc(A[i++])}</i>`);
  }
  return [x.join(' '), y.join(' ')];
}
const uDiff2 = (a, b, ca, cb) => {
  const [x, y] = uDiff(a, b),
    c = (v, w) => (ca === cb ? '' : `<em class="${w && cb > ca ? 'dn' : w ? 'up' : ''}">${v ? uPl(v, 'breath', 'breath') : 'No breath'}. </em>`);
  return `<div class="two"><p class="o"><small>Now</small>${c(ca)}${x}</p><p class="n"><small>Then</small>${c(cb, 1)}${y}</p></div>`;
};

// ================= SKILLS: your deck, laid out =================
const U_TY = { hit: 'Hits', guard: 'Guards', move: 'Moves', set: 'Sets up' };
// what a worn thing has done to a card: [{ it, d }]. The card's own name is left out of the sentence
const uCut = (d, id) => {
  const n = CARDS[id].n;
  return d.startsWith(n + ' ') ? d.slice(n.length + 1) : d.charAt(0).toLowerCase() + d.slice(1);
};
function uMarks(id, G = h.gear) {
  const o = [];
  for (const s in G) {
    const it = G[s];
    if (!it) continue;
    for (const l of it.l || []) if (GEAR.PATCH[l]?.card === id) o.push({ it, l, d: uCut(GEAR.lineText(l, P0?.K.s), id) });
    for (const u of GEAR.uOf(it)) {
      const N = GEAR.NAMED[u];
      if (N?.p?.[id]) o.push({ it, d: uCut(N.d, id) });
    }
  }
  if (G === h.gear) for (const q of P0?.K.wk || []) if (q.at && (WORKS[q.w]?.all || q.cd.includes(id))) o.push({ it: null, w: q.w, n: uWard(q.w).n, d: GEAR.worksText(q.w, q.at) });
  if (id === 'count' && P0?.K.r.keep) {
    const it = Object.values(G).find(i => i && GEAR.rulesOf(i).keep);
    o.push({ it, n: it ? '' : RULES.keep.n, d: 'hits everyone next to you.' });
  }
  return o;
}
// a line can be overruled by another: then it says so. Asked of the kit, with the line and without it
const uDead = (m, id, sl) => {
  if (!m.it || !m.l) return false;
  const s = sl || uTworn(m.it);
  if (!s) return false;
  const q = K => {
    const c = { ...K.cards[id] };
    if (c.aim === 'self') delete c.rng;
    delete c.tx;
    return JSON.stringify(c) + uCardSay(K, id);
  };
  return q(sl ? uKit(sl, m.it) : P0.K) === q(uKit(s, { ...m.it, l: m.it.l.filter(l => l !== m.l) }));
};
// the cards that are really dealt: those chosen, and what the game put in a place left empty
const uDeckIds = () => Object.keys(P0.K.cards),
  uCopies = id => P0.K.deck.filter(k => k === id).length,
  uRigsOn = id => (h.rigs[id] || []).slice(0, GEAR.rigPlaces(h.lvl));
const uRigUse = k => Object.keys(h.rigs).filter(c => (h.rigs[c] || []).includes(k)),
  uRigFree = k => (h.rigbag[k] || 0) - uRigUse(k).length;
const uSet = (id, rigs, x = {}) => GEAR.kit({ ...h, ...x, rigs: { ...h.rigs, [id]: rigs } }); // the kit as it would be with these rigs on that card
// everything a card says: its own words, then what each rig on it adds
const uSayAll = (K, id, L) =>
  [
    uCardSay(K, id),
    ...(L || [])
      .filter(k => k && RIGS[k].ok(CARDS[id]))
      .filter(k => !/^(rime|shove)$/.test(k))
      .map(k => RIGS[k].d)
  ].join(' ');
const uCost = c => `<span class="kco c${Math.min(c.cost, 3)}" aria-label="${uPl(c.cost, 'breath', 'breath')}">${c.cost}</span>`;
const uBrass = (k, cl = '') => `<span class="brz ${cl}" title="${RIGS[k].n}">${uPic(uRigArt(k), icon('gem'))}</span>`;
let U_SEEN = null; // what each card said the last time you looked at the deck
function uKard(id, i, was) {
  const c = P0.K.cards[id],
    own = h.deck.includes(id),
    A = uMarks(id),
    M = A.filter(m => !m.w),
    W = A.filter(m => m.w) /* the places that lift it: their signs beside its name */,
    R = uRigsOn(id).filter(Boolean),
    pl = GEAR.rigPlaces(h.lvl),
    t = uCardSay(P0.K, id);
  return `<button class="kd bare t-${c.ty} ${own ? '' : 'auto'}" data-a="cardo" data-v="${i}" data-id="${id}" data-g="card${i}" aria-label="${esc(`${c.n}, ${uPl(c.cost, 'breath', 'breath')}. ${t}${W.length ? ` ${uJoinN(W.map(m => m.n))} ${W.length > 1 ? 'work' : 'works'}.` : ''}`)}"><span class="kart">${uPic(uCardArt(id), icon('cards'))}</span>${uCost(c)}<span class="kdx">${own ? '&times;' + uCopies(id) : ''}</span><span class="kdb"><b class="kdn">${esc(c.n)}${W.map(m => uSign(m.w, 1)).join('')}</b><span class="kdt">${uTx(t, was)}</span>${M.length ? `<span class="kmk">${M.map(m => `<span>${m.it ? itArt(m.it) : icon('star')}<em>${esc(m.n || GEAR.itemName(m.it))}</em></span>`).join('')}</span>` : ''}${own ? '' : '<span class="kmk new"><em>New place. Tap to choose a card.</em></span>'}</span>${pl ? `<span class="krg n${pl}">${Array.from({ length: pl }, (_, j) => (R[j] ? uBrass(R[j]) : '<span class="brz e"></span>')).join('')}</span>` : ''}</button>`;
}
// ---------- what works together: read off the cards, stones and things you wear. Nothing is guessed ----------
const U_WK = {
    guard: 'Guard',
    might: 'Might',
    burn: 'Burn',
    poison: 'Poison',
    bleed: 'Bleed',
    chill: 'Chill',
    shock: 'Shock',
    exposed: 'Exposed',
    weak: 'Weakened',
    shove: 'Shoves',
    behind: 'From behind'
  },
  U_WRX = {
    guard: /Guard/,
    might: /Might/,
    burn: /[Bb]urn/,
    poison: /Poison/,
    bleed: /[Bb]leed/,
    chill: /Chill|[Ff]rozen/,
    shock: /Shock/,
    exposed: /Exposed/,
    weak: /Weaken/,
    shove: /shove|drag/,
    behind: /behind|its back/
  };
function uWorks(K = P0.K) {
  const W = {},
    put = (w, k, x) => {
      if (U_WK[w]) {
        const q = (W[w] ??= { a: [], b: [] })[k];
        if (!q.some(y => y.n === x.n)) q.push(x);
      }
    };
  for (const id in K.cards) {
    const c = K.cards[id],
      x = { n: c.n, id };
    for (const w in c.fx || {}) put(w, 'a', x);
    if (c.fire) put('burn', 'a', x);
    if (c.push || c.pull || c.brk) put('shove', 'a', x);
    if (c.guard || c.guardHit) put('guard', 'a', x);
    if (c.mightPer) put('might', 'a', x);
    if (c.face || c.blink) put('behind', 'a', x);
    if (c.backFx) put('bleed', 'a', x);
    for (const w of [c.dbl, c.need, c.by, c.guardPer?.k, c.guardOf, c.clear]) if (w) put(w, 'b', x);
    if (c.backX || c.drawIf === 'back' || c.backFx) put('behind', 'b', x);
    if (c.guard && K.r.loud) put('might', 'b', { n: RULES.loud.n || 'Heard for Miles', r: 'loud' });
  }
  for (const k in K.r) {
    const R = RULES[k];
    if (!R) continue;
    const nm = R.n || (/^w_/.test(k) ? null : { i_open: 'Ready', i_rage: 'Loud' }[k]),
      x = { n: nm || 'A line on your gear', r: k };
    if (R.f) {
      for (const w in U_WRX) if (U_WRX[w].test(R.d)) put(w, 'b', x);
      continue;
    }
    const [on, w] = R.on.split(':');
    if (w) put(w, 'b', x);
    if (R.if) put(R.if, 'b', x);
    if (R.per) put(R.per, 'b', x);
    if (on === 'shove' || on === 'bump') put('shove', 'b', x);
    if (on === 'guard' || on === 'block') put('guard', 'b', x);
    if (on === 'back' || on === 'behindwalk') put('behind', 'b', x);
    for (const [q] of R.do) put({ tmight: 'might' }[q] || q, 'a', x);
  }
  const o = [];
  for (const w in W) {
    const { a, b } = W[w],
      u = b.filter(x => !(a.length === 1 && a[0].n === x.n));
    if (u.length) o.push({ w, n: U_WK[w], a, b: u, miss: !a.length && !['behind', 'guard'].includes(w) });
  }
  return o.filter(q => q.a.length || q.miss).sort((p, q) => !!p.miss - !!q.miss || q.b.length + q.a.length - p.b.length - p.a.length);
}
const uWkSay = q =>
  q.miss
    ? `<b class="dn">${q.n}</b><span>${uJoinN(q.b.map(x => esc(x.n)))} ${q.b.length > 1 ? 'want' : 'wants'} it, and nothing you have leaves it.</span>`
    : `<b>${q.n}</b><span>From ${uJoinN(q.a.map(x => esc(x.n)))}. Used by ${uJoinN(q.b.map(x => esc(x.n)))}.</span>`;
// ---------- places that work again (WORKS in fight_data.js): the great stone, the stones beside it and the cards that go with it, as they are on the tree and in the hand ----------
const uLow = s => String(s).replace(/^./, c => c.toLowerCase()),
  uWard = w => WARDS.find(q => q.id === w) || CROSS.find(q => q.id === w), // a place of the tree, or a crossing between two
  uNode = (k, on) => `<img src="assets/ui/node_${k}${on ? '_on' : ''}.webp" alt="" draggable="false">`,
  uIsX = w => CROSS.some(q => q.id === w),
  uSign = (w, on) => `<i class="wsg ${on ? 'on' : ''} ${uIsX(w) ? 'x' : ''}">${uNode(uIsX(w) ? 'socket' : 'key', on)}<svg viewBox="0 0 64 64" aria-hidden="true">${UT.mark(w)}</svg></i>`;
// those worth telling of: what works, then what is nearest to it
const uPlaces = (K = P0.K) =>
  K.wk
    .filter(q => q.at || q.g || q.st > 1)
    .sort((a, b) => b.at - a.at || !!b.g - !!a.g || b.st + b.cd.length - a.st - a.cd.length);
// how far it is: what he has of what the next step asks for, a crossing with cards of both kinds. And which cards those are
const uPlaceHas = q => {
  const [st, cd] = q.need,
    i = Math.min(1, q.at),
    c = q.cd.map(k => esc(CARDS[k].n));
  if (q.at > 1) return `${c.length ? `Your cards for it: ${uJoinN(c)}.` : ''}`;
  return `${q.g ? '' : `Its ${q.cross ? '' : 'great '}stone is not yours. `}${i ? 'To work in full: ' : ''}${Math.min(q.st, st[i])} of ${st[i]} stones, ${Math.min(q.cd.length, cd[i])} of ${cd[i]} cards${q.cross && q.cd.length ? (q.both ? ', of both kinds' : `, but none that ${GEAR.asksFor(q)}`) : ''}.${c.length ? ` Your cards for it: ${uJoinN(c)}.` : ''}`;
};
const uPlaceDoes = q => GEAR.worksText(q.w, Math.max(1, q.at)) + (q.at === 1 ? ` In full, ${GEAR.worksText(q.w, 2, 1)}.` : '');
const uPlaceSay = q => {
  const [st, cd] = q.need,
    i = Math.min(1, q.at),
    a = Math.max(0, st[i] - q.st),
    n = Math.max(0, cd[i] - q.cd.length),
    b = Math.max(q.cross && !q.both ? 1 : 0, n),
    L = [q.g ? '' : q.cross ? 'its own stone' : 'its great stone', a ? uPl(a, 'more stone') : '', b ? `${uPl(b, 'more card')}${q.cross && !q.both && q.cd.length ? `${b > 1 ? ', one of them' : ''} for ${uLow(uWard([uWard(q.w).a, uWard(q.w).b].find(w => !q.kinds.includes(w))).n)}` : ''}` : ''].filter(Boolean),
    say = GEAR.worksText(q.w, Math.max(1, q.at));
  if (q.at > 1) return say;
  return q.at ? `${say} <span class="nx1">${uCap1(uJoinN(L))} to go, then ${GEAR.worksText(q.w, 2, 1)}.</span>` : `<span class="nx1">${uCap1(uJoinN(L))} to go.</span> ${say}`;
};
const uPlaceRow = q => {
  const [st, cd] = q.need,
    pip = (n, max, f) => Array.from({ length: Math.max(max, n) }, (_, i) => f(i, i < n)).join('');
  return `<div class="plc at${q.at}" role="group" aria-label="${esc(`${uWard(q.w).n}. ${q.st} of ${st[1]} stones, ${q.cd.length} of ${cd[1]} cards`)}"><button class="bare plg" data-a="toplace" data-v="${q.w}" aria-label="See it on the tree">${uSign(q.w, q.g)}</button><div class="plb"><h3>${uWard(q.w).n}${q.at ? `<em>${q.at > 1 ? 'works in full' : 'works again'}</em>` : ''}</h3><div class="pip"><span class="pst">${pip(q.st, st[1], (i, on) => `<i class="${i === st[0] ? 'gap' : ''}">${uNode('notable', on)}</i>`)}</span><span class="pcd">${pip(q.cd.length, cd[1], (i, on) => `<i class="${on ? 'on' : ''} ${i === cd[0] ? 'gap' : ''}">${on ? uPic(uCardArt(q.cd[i]), icon('cards')) : ''}</i>`)}</span></div><p>${uPlaceSay(q)}</p></div></div>`;
};
acts.toplace = w => {
  shut();
  town('tree');
  acts.node(UT.great(w));
};
// the first time a place works, and the first time it works in full, it is held up like a great stone. After that a line is enough: trying things out should not be stopped
let uWkWas = null;
function uWorksTell() {
  const now = Object.fromEntries(P0.K.wk.map(q => [q.w, q.at])),
    was = uWkWas?.h === h ? uWkWas.at : null;
  uWkWas = { h, at: now };
  if (!was || C) return;
  const up = P0.K.wk.filter(q => q.at > (was[q.w] || 0)),
    dn = Object.keys(was).filter(w => was[w] > (now[w] || 0));
  if (!up.length) return dn.length ? toast(`${uWard(dn[0]).n} ${now[dn[0]] ? 'no longer works in full' : 'has stopped'}`) : 0;
  const told = ((h.ui ??= {}).wk ??= {}),
    q = up[0],
    first = (told[q.w] || 0) < q.at,
    say = () => {
      if (C || uWkWas?.h !== h) return;
      if (uPrize.up() || UT.busy()) return setTimeout(say, 300);
      if (!first) return toast(`${uWard(q.w).n} ${q.at > 1 ? 'works in full' : 'works again'}`);
      uPrize.show({ r: 2, z: 4, cl: 'stn', art: uSign(q.w, 1), kind: q.at > 1 ? 'Works in full' : 'It works', n: uWard(q.w).n, lines: [GEAR.worksText(q.w, q.at)], more: `Changes ${uJoinN((WORKS[q.w]?.all ? uDeckIds() : q.cd).slice(0, 4).map(k => CARDS[k].n))}` }, { go: 'Good', done: () => tab === 'skills' && !$('town').hidden && town() });
    };
  for (const x of up) told[x.w] = Math.max(told[x.w] || 0, x.at);
  setTimeout(say, 350);
}

// ---------- builds: kept to go back to, and a company to try one on. Nothing here costs anything ----------
let bdS = null; // { t: the tier to practise at, ask: which one is about to go }
const uBuildSay = b => {
    const K = (() => {
      const x = JSON.parse(JSON.stringify({ ...h, pending: null, log: [], builds: [b] }));
      const r = wearBuild(x, 0);
      return { K: GEAR.kit(x), r, m: Math.max(1, GEAR.might(x)) };
    })(),
      W = K.K.wk.filter(q => q.at);
    return { ...K, say: W.length ? uJoinN(W.map(q => uWard(q.w).n)) : 'No place works yet', sign: W.length ? W.slice(0, 2).map(q => uSign(q.w, 1)).join('') : uSign(uWard(GEAR.TREE[b.tree[0]].w).id, 0) };
  };
acts.bldk = () => {
  bdS = { t: Math.max(1, Math.min(16, h.maxTier, Math.round(P0.might))), ask: null };
  uBuilds();
};
function uBuilds() {
  const L = h.builds,
    on = L.findIndex((b, i) => wornBuild(h, i)),
    top = Math.min(16, h.maxTier),
    n = Object.keys(h.wins).length,
    all = [...WARDS, ...CROSS],
    wk = P0.K.wk.filter(q => q.at),
    fresh = wk.filter(q => !h.wins[q.w]),
    n0 = wk.length ? uWard(wk[0].w).n : 'Build';
  sheet(
    `<h2>Builds</h2><p class="dim">Keep the one you have, change anything you like, and put it back on when you want it. It costs nothing.</p>
  <div class="bls">${L.map((b, i) => {
    const q = uBuildSay(b);
    return `<div class="blr ${i === on ? 'cur' : ''}"><span class="bsg">${q.sign}</span><span class="sp"><b>${esc(b.n)}</b><small>${esc(q.say)}. Strength ${MIGHT.fmt(q.m)}${q.r.gone ? `. ${uPl(q.r.gone, 'thing')} gone` : ''}</small></span>${bdS.ask === i ? `<button data-a="bldrop" data-v="${i}">Forget it</button><button data-a="blask" data-v="">Keep it</button>` : `<button class="bare blx" data-a="blask" data-v="${i}" aria-label="Forget ${esc(b.n)}">&times;</button>${i === on ? '<em>On now</em>' : `<button data-a="blwear" data-v="${i}">Put it on</button>`}`}</div>`;
  }).join('')}${L.length < KEEPS && !L.some((b, i) => wornBuild(h, i, 1)) ? `<div class="blr new"><span class="bsg">${wk.length ? uSign(wk[0].w, 1) : uSign(uWard(GEAR.TREE[h.tree[0]].w).id, 0)}</span><span class="sp"><b>What you have on now</b><small>${wk.length ? uJoinN(wk.map(q => uWard(q.w).n)) : 'No place works yet'}. ${L.some(b => b.n === n0) ? `Not the one you kept as ${esc(n0)}. It will be called ${esc(uBuildN())}` : 'Not kept yet'}</small></span><button data-a="blkeep">Keep it</button></div>` : ''}</div>
  <section class="prc"><h3>Try it out</h3><p>One company, with you as you are now. Nothing is won and nothing is lost.</p><div class="row"><button class="bare prs" data-a="prt" data-v="-1" ${bdS.t <= 1 ? 'disabled' : ''} aria-label="A tier lower">&minus;</button><span class="prv">Tier <b class="k-num">${bdS.t}</b></span><button class="bare prs" data-a="prt" data-v="1" ${bdS.t >= top ? 'disabled' : ''} aria-label="A tier higher">+</button><button class="go sp" data-a="prgo">Practise</button></div></section>${(q => (q ? `<section class="prc"><h3>Your last fall</h3><p>${esc(q.n)}, tier ${q.t}.</p>${uTips(q.a, 'sm')}</section>` : ''))(HINTS.last(h))}
  <section class="fwn"><h3>Won with <b class="k-num">${n}</b> of ${all.length} places</h3><p>The first map you win with a place or a crossing working pays ${FIRSTWITH.graft} Graft Embers and a rig. Once for each.${fresh.length ? ` <b>${uCap1(uJoinN(fresh.map(q => uLow(uWard(q.w).n))))} ${fresh.length > 1 ? 'are' : 'is'} next.</b>` : ''}</p><div class="fws">${Object.keys(CLASSW).sort((a, b) => (b === h.cls) - (a === h.cls)).flatMap(c => [...CLASSW[c].map(uWard), ...CROSS.filter(x => x.cls === c)]).map(w => `<button class="bare ${h.wins[w.id] ? 'won' : ''} ${fresh.some(q => q.w === w.id) ? 'nxt' : ''}" data-a="toplace" data-v="${w.id}" aria-label="${esc(w.n)}${h.wins[w.id] ? ', won with' : ''}" title="${esc(w.n)}">${uSign(w.id, h.wins[w.id])}</button>`).join('')}</div></section>`,
    'wks1 blds'
  );
}
// the name what he wears now would be kept under: no two alike
const uBuildN = () => {
  const wk = P0.K.wk.filter(q => q.at)[0],
    n0 = wk ? uWard(wk.w).n : 'Build';
  let n = n0;
  for (let i = 2; h.builds.some(b => b.n === n); i++) n = `${n0} ${i}`;
  return n;
};
acts.blkeep = () => {
  const r = keepBuild(h, uBuildN());
  if (!r.ok) return toast(r.why);
  sfx('place');
  save();
  uSame(uBuilds);
};
acts.blask = i => {
  bdS.ask = i === '' ? null : +i;
  uSame(uBuilds);
};
acts.bldrop = i => {
  dropBuild(h, +i);
  bdS.ask = null;
  save();
  uSame(uBuilds);
};
acts.blwear = i => {
  const n = h.builds[+i]?.n,
    r = wearBuild(h, +i);
  if (!r.ok) return toast(r.why);
  sfx('equip');
  buzz('place');
  changed();
  save();
  town();
  uSame(uBuilds);
  toast(`${n} is on${r.gone ? `. ${uPl(r.gone, 'thing')} from it ${r.gone > 1 ? 'are' : 'is'} gone` : r.spare ? `. ${uPl(r.spare, 'point')} to spend` : ''}`);
};
acts.prt = d => {
  bdS.t = clamp(bdS.t + +d, 1, Math.min(16, h.maxTier));
  uSame(uBuilds);
};
acts.prgo = () => {
  if (h.pending) return toast('Finish the map you are on first');
  mapGo(practice(h, bdS.t));
};
// a practice company is over. Never settled: nothing of it reaches the character
function uPracticeEnd(run) {
  const won = run.over === 'won',
    S = run.S,
    life = Math.round((Math.max(0, S.me.hp) / S.me.max) * 100),
    t = run.map.tier;
  C = null;
  h.pending = null;
  save(1);
  music('town');
  if (typeof uCoachHide === 'function') uCoachHide();
  bdS = { t, ask: null };
  F?.stop?.();
  town('skills');
  sheet(
    `<h2>${won ? 'They are down' : run.map.left ? 'You stopped' : 'They had you'}</h2><p class="dim">Practice, tier ${t}. Nothing was lost.</p>${won || run.map.left ? '' : uTips(uTipsOf(run, 1).map(w => [w.s, w.go, w.t]))}<div class="prr"><span><b class="k-num">${S.turns + S.turn}</b>${S.turns + S.turn === 1 ? 'turn' : 'turns'}</span><span><b class="k-num">${S.kills}</b>beaten</span><span><b class="k-num">${life}%</b>life left</span></div><div class="row"><button data-a="bldk">Builds</button><button data-a="shut">Change something</button><button class="go sp" data-a="prgo">Again</button></div>`,
    'wks1 blds'
  );
}
// a page that goes on below the menu says so, until its end is in view
const U_MORE1 = `<div class="more1" aria-hidden="true" hidden>More below${U_CHEV}</div>`,
  uMoreCue = e => {
    const c = e?.parentElement.querySelector('.more1');
    if (!c) return;
    const f = () => {
      c.hidden = e.scrollHeight - e.clientHeight - e.scrollTop < 5;
    };
    e.addEventListener('scroll', f, { passive: true });
    new ResizeObserver((_, R) => {
      if (!e.isConnected) return R.disconnect();
      f();
    }).observe(e);
    f();
  };
function vSkills() {
  const spare = GEAR.cardsOf(h.cls, h.lvl, h).filter(k => !h.deck.includes(k)),
    pl = GEAR.places(h.lvl),
    ids = uDeckIds(),
    was = U_SEEN?.h === h ? U_SEEN.t : null,
    pr = GEAR.rigPlaces(h.lvl),
    box = Object.keys(h.rigbag).reduce((a, k) => a + Math.max(0, uRigFree(k)), 0),
    W = uWorks(),
    PL = uPlaces(),
    each = new Set(ids.map(uCopies)),
    say =
      each.size > 1
        ? 'The first two have three copies each, the others two.'
        : `${[...each][0] > 2 ? 'Three' : 'Two'} copies of each. ${ids.length < 5 ? 'With more kinds it is two.' : ''}`;
  scr(`<div class="skp"><header class="ph1"><div class="sp"><h2>Your deck</h2><p>${P0.K.deck.length} cards. ${spare.length && ids.length >= pl ? `You also know <b class="know1">${spare.length > 2 ? uPl(spare.length, 'other card') : uJoinN(spare.map(k => CARDS[k].n))}</b>. Tap a card to change it.` : say}</p></div>${W.length || PL.length ? `<button class="wkh" data-a="works" data-v="${W[0]?.w || ''}">Works together</button>` : ''}${h.lvl >= 5 ? '<button data-a="bldk" data-g="builds">Builds</button>' : ''}${pr ? `<button data-a="rigbox" data-g="rigbox">Rigs <b class="k-num ${uRigRoom() ? 'hot1' : ''}">${box}</b></button>` : ''}</header>
  <div class="kds">${ids
    .slice(0, pl)
    .map((id, i) => uKard(id, i, was?.[id]))
    .join('')}${[4, 9]
    .filter(l => l > h.lvl)
    .map((l, i) => `<div class="kd shut2" aria-label="Closed until level ${l}"><span>${['A fifth card', 'A sixth card'][l > 4 ? 1 : 0]}</span><b>Level ${l}</b></div>`)
    .join('')}</div>
  ${PL.length ? `<section class="plcs">${PL.slice(0, 2).map(uPlaceRow).join('')}</section>` : ''}
  ${
    W.length
      ? `<section class="wks"><h3>What works together</h3><div class="wkl">${W.map(q => `<div class="wk ${q.miss ? 'miss' : ''}">${uWkSay(q)}</div>`).join('')}</div><div class="wkc">${W.slice(
          0,
          5
        )
          .map(q => `<button class="bare" data-a="works" data-v="${q.w}">${q.n}</button>`)
          .join('')}</div></section>`
      : ''
  }</div>${U_MORE1}`);
  {
    const s = $('main').querySelector('.skp'),
      over = s.scrollHeight - s.clientHeight;
    if (innerWidth > 599 && over > 0 && over < 40) for (const c of ['sn1', 'sn2']) if (s.scrollHeight > s.clientHeight) s.classList.add(c);
  }
  uMoreCue($('main').querySelector('.skp'));
  if (uTick($('main'))) sfx('boon');
  U_SEEN = { h, t: Object.fromEntries(ids.map(id => [id, uCardSay(P0.K, id)])) };
}
acts.works = w =>
  sheet(
    `<h2>What works together</h2><p class="dim">Read off your cards, your stones and what you wear.</p>${uPlaces().map(uPlaceRow).join('')}<div class="wkl big">${uWorks()
      .map(q => `<div class="wk ${q.w === w ? 'cur' : ''} ${q.miss ? 'miss' : ''}">${uWkSay(q)}</div>`)
      .join('')}</div>`,
    'wks1'
  );

// ---------- one card: its rigs, or another card in its place ----------
let cS = null; // { i: place, t: 'rigs' | 'swap', p: rig place, k: the rig looked at, c: the card looked at }
acts.cardo = i => {
  const id = uDeckIds()[+i],
    free = Object.keys(h.rigbag).some(k => uRigFree(k) > 0 && uRigFits(id, k)),
    pl = GEAR.rigPlaces(h.lvl),
    L = uRigsOn(id);
  cS = {
    i: +i,
    t: h.deck.includes(id) && pl && (L.filter(Boolean).length ? 1 : free) ? 'rigs' : 'swap',
    p: Math.min(pl - 1, Math.max(0, L.filter(Boolean).length)),
    k: null,
    c: null
  };
  uCardSheet();
};
const uRigFits = (id, k) => RIGS[k].ok(CARDS[id]),
  uFit3 = L => L.filter(Boolean);
// the rigs a card would have with rig k in place p. null takes it out
const uWithRig = (id, p, k) => {
  const L = uFit3(uRigsOn(id)).filter(q => q !== k),
    at = Math.min(p, L.length);
  if (k == null) {
    const M = uFit3(uRigsOn(id));
    M.splice(p, 1);
    return M;
  }
  if (uFit3(uRigsOn(id)).includes(k)) return uFit3(uRigsOn(id));
  L.splice(at, p < L.length ? 1 : 0, k);
  return L.slice(0, GEAR.rigPlaces(h.lvl));
};
function uCardSheet(note) {
  const id = uDeckIds()[cS.i],
    c = P0.K.cards[id],
    L = uFit3(uRigsOn(id)),
    pl = GEAR.rigPlaces(h.lvl),
    M = uMarks(id),
    rigs = cS.t === 'rigs';
  if (!c) return shut();
  const wells = [0, 1, 2]
    .map(p =>
      p >= pl
        ? `<span class="rgw lk"><span class="brz e"></span><small>Level ${[5, 20, 34][p]}</small></span>`
        : `<button class="rgw bare ${rigs && cS.p === p ? 'cur' : ''}" data-a="crigp" data-v="${p}" aria-label="Rig place ${p + 1}${L[p] ? ', ' + RIGS[L[p]].n : ', empty'}">${L[p] ? uBrass(L[p]) : '<span class="brz e"><i>+</i></span>'}<small>${L[p] ? RIGS[L[p]].n : 'Empty'}</small></button>`
    )
    .slice(0, pl > 1 ? 3 : pl ? 2 : 1)
    .join('');
  sheet(
    `<div class="cxh">${uWikiB('card', id, c.n)}<div class="kd face1 t-${c.ty}"><span class="kart">${uPic(uCardArt(id), icon('cards'))}</span>${uCost(c)}</div><div class="cxt"><h2>${esc(c.n)}</h2><p class="cxk">${U_TY[c.ty] || ''}. ${c.cost ? uPl(c.cost, 'breath', 'breath') : 'Costs nothing'}. ${uPl(uCopies(id), 'copy', 'copies')}.</p><p class="cxw">${uKwN(uCardSay(P0.K, id))}</p>${L.map(k => `<p class="cxr">${uBrass(k, 'sm')}<span><b>${RIGS[k].n}.</b> ${RIGS[k].d}</span></p>`).join('')}${M.map(m => `<p class="cxr it2">${m.it ? `<span class="mk1">${itArt(m.it)}</span>` : `<span class="mk1">${icon('star')}</span>`}<span><b>${esc(m.n || GEAR.itemName(m.it))}:</b> ${esc(m.d)}${uDead(m, id) ? ' <i class="dn">Something else overrules this.</i>' : ''}</span></p>`).join('')}</div></div>
  ${pl ? `<div class="k-tabs cxtb"><button data-a="ctab" data-v="rigs" aria-pressed="${rigs}">Rigs</button><button data-a="ctab" data-v="swap" aria-pressed="${!rigs}">Another card</button></div>` : ''}${rigs ? uRigTab(id, wells, pl) : uSwapTab(id)}${uCardFoot(id, rigs, L)}`,
    'cdx'
  );
  if (note && uTick($('sheet'))) sfx('boon');
  if (note !== 1 && (cS.k || cS.c)) $('sheet').querySelector('.rwx.cur')?.scrollIntoView({ block: 'center' });
}
// what the thing you are looking at would do stands in its row. The button that does it stands at the foot, wherever the row is
const uCardFoot = (id, rigs, L) => {
  const k = rigs ? cS.k : cS.c,
    here = L[cS.p];
  if (!k) return '';
  if (!rigs)
    return `<div class="foot cft"><button class="go" data-a="cswap" data-v="${k}">Play ${esc(CARDS[k].n)}${h.deck.includes(id) ? `<small>Instead of ${esc(CARDS[id].n)}</small>` : ''}</button></div>`;
  const off = [here ? `${RIGS[here].n} comes out` : '', uRigFree(k) > 0 ? '' : `It comes off ${CARDS[uRigUse(k)[0]].n}`].filter(Boolean).join('. ');
  return `<div class="foot cft"><button class="go" data-a="rigin" data-v="${k}">Put in ${RIGS[k].n}${off ? `<small>${esc(off)}</small>` : ''}</button></div>`;
};
const uKwN = t => uKw(esc(t).replace(/(^|[\s(])(\d+)(?=[\s.,:;)]|$)/g, '$1<b>$2</b>'));
function uRigTab(id, wells, pl) {
  if (!pl) return `<p class="say0">Rigs open at level 5. A rig changes how one card lands: its reach, its shape or its order.</p>`;
  const on = uFit3(uRigsOn(id)),
    here = on[cS.p],
    own = Object.keys(RIGS).filter(k => h.rigbag[k] > 0),
    L = own.filter(k => uRigFits(id, k) && k !== here).sort((a, b) => (uRigFree(b) > 0) - (uRigFree(a) > 0)),
    not = own.filter(k => !uRigFits(id, k));
  const row = k => {
    const cur = cS.k === k,
      U = uRigUse(k),
      f = uRigFree(k) > 0,
      has = on.includes(k);
    let more = '';
    if (cur) {
      const R2 = uWithRig(id, cS.p, k),
        K2 = uSet(id, R2),
        a = uSayAll(P0.K, id, on),
        b = uSayAll(K2, id, R2);
      more = `<div class="rwm">${uDiff2(a, b, P0.K.cards[id].cost, K2.cards[id].cost)}${uWikiT('rig', k, `More about ${RIGS[k].n}`)}</div>`;
    }
    return `<div class="rwx ${cur ? 'cur' : ''} ${has ? 'dis' : ''}"><button class="bare" data-a="rigk" data-v="${k}" ${has ? 'disabled' : ''} aria-expanded="${cur}">${uBrass(k)}<span class="sp"><b>${RIGS[k].n}</b><span>${RIGS[k].d}</span></span><small>${has ? 'On this card' : f ? 'Free' : `On ${esc(CARDS[U[0]].n)}`}</small></button>${more}</div>`;
  };
  return `<div class="rgws">${wells}${here ? `<button data-a="rigout">Take out<small>${RIGS[here].n}</small></button>` : ''}</div>${L.length ? `<div class="rwl2">${L.map(row).join('')}</div>` : `<p class="say0">${own.length ? 'None of your other rigs fits this card.' : 'You have no rigs yet. After every third map you win you choose one.'}</p>`}${not.length ? `<p class="dim nofit">Will not fit this card: ${uJoinN(not.map(k => RIGS[k].n))}.</p>` : ''}`;
}
// what a card would say in this place. Rigs that fit come along with the place
const uSwapK = (id, to) => {
  const D = uDeckIds().slice(),
    i = D.indexOf(id);
  D[i] = to;
  const R = uFit3(uRigsOn(id)).filter(k => uRigFits(to, k)),
    q = { ...h.rigs };
  delete q[id];
  q[to] = R;
  return { D, R, q, K: GEAR.kit({ ...h, deck: D, rigs: q }) };
};
function uSwapTab(id) {
  const can = GEAR.cardsOf(h.cls, h.lvl, h),
    all = GEAR.cardsOf(h.cls, 99),
    D = uDeckIds(),
    row = k => {
      const open = can.includes(k),
        c = CARDS[k];
      if (!open)
        return `<div class="rwx lk"><div class="cw1"><span class="kd th t-${c.ty}"><span class="kart">${uPic(uCardArt(k), icon('cards'))}</span></span><span class="sp"><b>${esc(c.n)}</b><span>${esc(uCardSay({ ...P0.K, cards: { [k]: FT.make(k) } }, k))}</span></span><small>Level ${c.rung}</small></div></div>`;
      const S = uSwapK(id, k),
        x = S.K.cards[k],
        cur = cS.c === k,
        off = uFit3(uRigsOn(id)).filter(r => !S.R.includes(r));
      return `<div class="rwx ${cur ? 'cur' : ''}"><button class="bare" data-a="cpickc" data-v="${k}" aria-expanded="${cur}"><span class="kd th t-${c.ty}"><span class="kart">${uPic(uCardArt(k), icon('cards'))}</span>${uCost(x)}</span><span class="sp"><b>${esc(c.n)}</b><span>${uTx(uCardSay(S.K, k))}</span></span></button>${cur ? `<div class="rwm">${S.R.length || off.length ? `<p class="dim">${S.R.length ? `${uJoinN(S.R.map(r => RIGS[r].n))} ${S.R.length > 1 ? 'come' : 'comes'} along. ` : ''}${off.length ? `${uJoinN(off.map(r => RIGS[r].n))} ${off.length > 1 ? 'do' : 'does'} not fit and ${off.length > 1 ? 'go' : 'goes'} back in your box.` : ''}</p>` : ''}${uWikiT('card', k, `More about ${esc(c.n)}`)}</div>` : ''}</div>`;
    };
  const A = all.filter(k => !D.includes(k)),
    sec = (n, L) => (L.length ? `<h3>${n}</h3><div class="rwl2">${L.map(row).join('')}</div>` : ''),
    by = L => L.sort((a, b) => can.includes(b) - can.includes(a) || (CARDS[a].rung || 0) - (CARDS[b].rung || 0)),
    auto = !h.deck.includes(id);
  return `${auto ? `<div class="rwl2"><div class="rwx cur"><div class="rwm"><p>The game put this card here for now. Keep it, or choose another below.</p><button class="go" data-a="cswap" data-v="${id}">Keep ${esc(CARDS[id].n)}</button></div></div></div>` : ''}${sec(`${CLASSES[h.cls].n}'s own`, by(A.filter(k => CARDS[k].cls)))}${sec("Anybody's", by(A.filter(k => !CARDS[k].cls)))}`;
}
acts.ctab = t => {
  cS.t = t;
  cS.k = cS.c = null;
  uSame(() => uCardSheet(1));
};
acts.crigp = p => {
  cS.t = 'rigs';
  cS.p = Math.min(+p, uFit3(uRigsOn(uDeckIds()[cS.i])).length);
  cS.k = null;
  uSame(() => uCardSheet(1));
};
acts.rigk = k => {
  cS.k = cS.k === k ? null : k;
  uSame(() => uCardSheet());
};
acts.cpickc = k => {
  cS.c = cS.c === k ? null : k;
  uSame(() => uCardSheet());
};
const uPutRigs = (id, L) => {
  if (L.length) h.rigs[id] = L;
  else delete h.rigs[id];
};
acts.rigin = k => {
  const id = uDeckIds()[cS.i];
  if (!RIGS[k] || !(h.rigbag[k] > 0) || !uRigFits(id, k) || !GEAR.rigPlaces(h.lvl)) return;
  const R = uWithRig(id, cS.p, k);
  if (uRigFree(k) < 1 && !uRigsOn(id).includes(k)) {
    const o = uRigUse(k).find(c => c !== id);
    if (o)
      uPutRigs(
        o,
        h.rigs[o].filter(q => q !== k)
      );
  }
  uPutRigs(id, R);
  changed();
  sfx('equip');
  buzz('good');
  cS.k = null;
  cS.p = Math.min(R.length, GEAR.rigPlaces(h.lvl) - 1);
  save();
  uDeckTick(id);
};
acts.rigout = () => {
  const id = uDeckIds()[cS.i];
  uPutRigs(id, uWithRig(id, cS.p, null));
  changed();
  sfx('close');
  buzz('place');
  cS.k = null;
  save();
  uDeckTick(id);
};
// the sheet over the deck: the card's figure climbs in both
const uDeckTick = id => {
  const was = U_SEEN?.t[id];
  if (tab === 'skills') town();
  uSame(() => uCardSheet(1));
  const p = $('sheet').querySelector('.cxw'),
    t = uCardSay(P0.K, id);
  if (p && was != null && was !== t) {
    p.innerHTML = uTx(t, was);
    uTick(p);
    setTimeout(() => {
      if (p.isConnected) p.innerHTML = uKwN(t);
    }, 1500);
  }
  $('sheet').querySelector('.rgw.cur')?.classList.add('lnd');
};
acts.cswap = k => {
  const id = uDeckIds()[cS.i];
  if (!GEAR.cardsOf(h.cls, h.lvl, h).includes(k)) return;
  if (k !== id) {
    if (uDeckIds().includes(k)) return;
    const S = uSwapK(id, k);
    h.deck = S.D;
    h.rigs = Object.fromEntries(Object.entries(S.q).filter(([, L]) => L.length));
  } else h.deck = uDeckIds();
  changed();
  sfx('card');
  buzz('good');
  shut();
  uHome();
  $('main').querySelector(`[data-id="${k}"]`)?.classList.add('lnd');
};
// the box: every rig you own, where it is, and what it does
acts.rigbox = () => {
  const own = Object.keys(RIGS).filter(k => h.rigbag[k] > 0);
  sheet(
    `<h2>Your rigs</h2><p class="dim">A rig changes how one card lands. Moving one is free. ${GEAR.rigPlaces(h.lvl) < 2 ? 'Each card holds one.' : `Each card holds ${uNo(GEAR.rigPlaces(h.lvl)).toLowerCase()}.`}</p>${
      own.length
        ? `<div class="rwl2">${own
            .map(k => {
              const U = uRigUse(k),
                F = uDeckIds().filter(c => uRigFits(c, k));
              return `<div class="rwx"><div class="cw1">${uBrass(k)}<span class="sp"><b>${RIGS[k].n}${h.rigbag[k] > 1 ? `, ${h.rigbag[k]} of them` : ''}</b><span>${RIGS[k].d}</span><span class="fit">${F.map(c => `<button class="bare fc ${U.includes(c) ? 'on1' : ''}" data-a="rigto" data-v="${k}:${c}" aria-label="${U.includes(c) ? 'It is on' : 'Look at it on'} ${esc(CARDS[c].n)}">${uPic(uCardArt(c), '')}<em>${esc(CARDS[c].n)}</em></button>`).join('') || '<em class="dim">Fits none of the cards you play.</em>'}</span></span>${uWikiB('rig', k, RIGS[k].n)}</div></div>`;
            })
            .join('')}</div>`
        : '<p class="say0">You have no rigs yet. After every third map you win you choose one.</p>'
    }`,
    'cdx'
  );
};
acts.rigto = v => {
  const [k, c] = v.split(':'),
    i = uDeckIds().indexOf(c),
    L = uFit3(uRigsOn(c));
  if (i < 0) return;
  cS = { i, t: 'rigs', p: L.includes(k) ? L.indexOf(k) : Math.min(L.length, GEAR.rigPlaces(h.lvl) - 1), k: L.includes(k) ? null : k, c: null };
  uCardSheet();
};

// ================= GEAR =================
const U_SLOT = {
    weapon: 'sword',
    off: 'shield',
    helm: 'helm',
    chest: 'plate',
    gloves: 'glove',
    boots: 'boot',
    belt: 'belt',
    amulet: 'amulet',
    ring1: 'ring',
    ring2: 'ring',
    hweapon: 'sword',
    hcoat: 'plate',
    hcharm: 'amulet'
  },
  U_HSLOT = { hweapon: 'Weapon', hcoat: 'Coat', hcharm: 'Charm' },
  U_RN = ['', '', 'Found', 'Named', 'Kept'],
  U_ORD = [...Object.keys(GEAR.SLOT).map(GEAR.KIND), 'hweapon', 'hcoat', 'hcharm'];
const uSlotN = s => GEAR.SLOT[s]?.[0] || U_HSLOT[s] || 'Ring',
  uKindN = it => uSlotN(GEAR.kind(it) === 'ring' ? 'ring1' : GEAR.kind(it)),
  uBagOf = hh => h.bag.filter(i => !!i.h === !!hh).sort((a, b) => U_ORD.indexOf(GEAR.kind(a)) - U_ORD.indexOf(GEAR.kind(b)) || b.r - a.r || b.t - a.t);
// does it change a card you play, or would it? In words, not in amounts
const uCardy = it =>
  !it.h &&
  ((it.l || []).some(l => h.deck.includes(GEAR.PATCH[l]?.card)) ||
    GEAR.uOf(it)
      .flatMap(u => Object.keys(GEAR.NAMED[u].p || {}))
      .some(c => h.deck.includes(c)));
let gPage = 'you',
  gSell = null,
  gNew = new Set(),
  gLand = null,
  U_WAS = null; // gSell: a Set while several are being sold. gNew: what was new when this page was opened
const uCell = it =>
  `<button class="it r${it.r} ${gSell?.has(it.id) ? 'pick1' : ''}" data-a="${gSell ? 'gsel' : 'item'}" data-v="${it.id}" aria-label="${esc(`${GEAR.itemName(it)}, ${uKindN(it)}, tier ${it.t}${gNew.has(it.id) ? ', new' : ''}${uCardy(it) ? ', changes a card you play' : ''}`)}">${itArt(it)}${uTierTag(it)}${gNew.has(it.id) ? '<span class="nwd"></span>' : ''}${uCardy(it) ? '<span class="cdm"></span>' : ''}${it.cor ? '<span class="cr"></span>' : ''}</button>`;
const uSlotB = (s, G) => {
  const it = G[s];
  return it
    ? `<button class="it r${it.r} s-${s} ${gLand === s ? 'lnd' : ''}" data-a="item" data-v="${it.id}" data-s="${s}" aria-label="${esc(`${uSlotN(s)}: ${GEAR.itemName(it)}, tier ${it.t}`)}">${itArt(it)}${uTierTag(it)}</button>`
    : `<button class="it e s-${s} ${uBagOf(/^h(w|co|ch)/.test(s)).some(i => uTslots(i).includes(s)) ? 'has' : ''}" data-a="slot0" data-v="${s}" data-s="${s}" aria-label="${uSlotN(s)}, empty">${icon(U_SLOT[s], 'pic')}<small>${uSlotN(s)}</small></button>`;
};
const uAmts = (F, was) =>
  `<div class="amts">${U_AMS.map(k => `<button class="bare am-${k}" data-a="amt" data-v="${k}"><b class="k-num ${was && was[k] !== F[k] ? (F[k] > was[k] ? 'up' : 'dn') : ''}" ${was && was[k] !== F[k] ? `data-to="${F[k]}" data-was="${was[k]}"` : ''}>${F[k]}</b><span>${GEAR.AM[k].n}</span></button>`).join('')}</div>`;
const uHandOpen = () => (h.lvl >= 3 && (h.cls === 'binder' || !!h.hand || !uShutT('hand'))) || Object.keys(h.hgear).length > 0 || h.bag.some(i => i.h),
  uHandN = () => (h.cls === 'binder' ? 'Your dead' : h.hand ? HIRES[h.hand].n : 'Hired hand');
let gNewT = 0;
const uSeenBag = () => {
  for (const i of h.bag) if (i.nw && !!i.h === (gPage === 'hand')) gNew.add(i.id);
  clearTimeout(gNewT);
  gNewT = setTimeout(() => {
    if (tab !== 'gear' || !h) return;
    let n = 0;
    for (const i of h.bag)
      if (i.nw && gNew.has(i.id)) {
        delete i.nw;
        n++;
      }
    if (n) {
      save();
      uNav();
    }
  }, 1800);
};
function vGear() {
  if (seenTab !== 'gear') {
    gNew.clear();
    gSell = null;
    const nw = hh => h.bag.some(i => i.nw && !!i.h === hh);
    gPage = nw(false) || !(uHireDue() || nw(true)) ? 'you' : 'hand';
  } // the page that whatever called him here stands on
  if (!uHandOpen()) gPage = 'you';
  uSeenBag();
  const hand = gPage === 'hand',
    B = uBagOf(hand),
    F = uFacts(),
    was = U_WAS?.h === h ? U_WAS.f : null,
    nh = h.bag.some(i => i.h && i.nw) || uHireDue(),
    ny = h.bag.some(i => !i.h && i.nw && !gNew.has(i.id));
  const cur = Object.keys(CUR).filter(k => h.cur[k] > 0),
    bag = `<section class="gbag" aria-label="Bag">${hand && !h.hand && h.cls !== 'binder' && !B.length ? '' : `<header class="ph1"><h3 class="sp">Bag <span class="k-num">${B.length}</span></h3>${B.length ? (gSell ? '<button data-a="gsellx">Stop</button>' : '<button data-a="gsellm">Sell several</button>') : ''}</header>${B.length ? `<div class="gscr"><div class="bag nodrag" data-keep="bag${gPage}">${B.map(uCell).join('')}</div></div>` : `<p class="say0">${hand ? 'Nothing here for them yet. Their things are found with yours.' : 'Your bag is empty. Most maps you win have something for it.'}</p>`}`}
  ${gSell ? `<footer class="gft">${uSellFoot(B)}</footer>` : hand ? uPeople() : cur.length ? `<footer class="gft"><button class="bare ems" data-a="embers" aria-label="Your embers">${cur.map(k => `<span>${uCur(k)}<b class="k-num">${h.cur[k]}</b></span>`).join('')}<em>Embers</em></button></footer>` : ''}</section>`;
  scr(
    `<div class="gp ${hand ? 'hand' : 'you'}">${uHandOpen() ? `<div class="k-tabs gpt"><button data-a="gpage" data-v="you" aria-pressed="${!hand}">You${ny && hand ? '<i class="bdg dot" aria-label="something new"></i>' : ''}</button><button data-a="gpage" data-v="hand" data-g="hand" aria-pressed="${hand}">${uHandN()}${nh && (!hand || uHireDue()) ? `<i class="bdg dot" aria-label="${uHireDue() ? 'somebody can be hired' : 'something new'}"></i>` : ''}</button></div>` : ''}<div class="gpb">${
      hand
        ? uHandLeft()
        : `<section class="gwr" aria-label="Worn"><div class="doll">${Object.keys(GEAR.SLOT)
            .map(s => uSlotB(s, h.gear))
            .join(
              ''
            )}</div>${uAmts(F, was)}${!Object.values(h.gear).some(Boolean) && B.length ? '<p class="say0">Tap something in your bag to see what it would change, then wear it.</p>' : ''}</section>`
    }${bag}</div></div>`,
    1
  );
  if (uTick($('main').querySelector('.amts'))) sfx('boon', { v: 0.7 });
  gLand = null;
  U_WAS = { h, f: F };
  if (!gSell)
    for (const b of $('main').querySelectorAll('.bag .it')) {
      const it = uFindIt(b.dataset.v);
      if (it) uDrag(b, uGearDrag(it));
    }
}
acts.gpage = v => {
  gPage = v;
  gSell = null;
  sfx('tab');
  town();
};
// drag it onto a place: the places it fits light up, and what your amounts would be is said while you hold it there
function uGearDrag(it) {
  let tag = null,
    hot = null;
  const S = uTslots(it),
    at = () => [...$('main').querySelectorAll('.it[data-s]')];
  return {
    size: 84,
    ghost: () => {
      const g = document.createElement('div');
      g.className = `it r${it.r}`;
      g.innerHTML = itArt(it);
      return g;
    },
    start: g => {
      tag = document.createElement('span');
      tag.className = 'k-delta';
      tag.hidden = true;
      g.append(tag);
      for (const b of at()) b.classList.add(S.includes(b.dataset.s) ? 'can' : 'cant');
    },
    over: (x, y) => {
      const b = uNear(x, y, '.can[data-s]', 24),
        s = b?.dataset.s || null;
      if (s === hot) return;
      $('main').querySelector('.hot')?.classList.remove('hot');
      hot = s;
      tag.hidden = !s;
      if (!s) return;
      b.classList.add('hot');
      buzz('tap');
      const c = uTchange(it, s);
      tag.innerHTML = c.amounts.map(a => `${a.n} ${a.a} to <b class="${a.b > a.a ? 'up' : 'dn'}">${a.b}</b>`).join('<br>') || 'No amount changes';
    },
    drop: () => {
      if (!hot) return false;
      const s = hot;
      setTimeout(() => uDoWear(it, s));
      return true;
    },
    end: () => {
      for (const b of $('main').querySelectorAll('.can,.cant,.hot')) b.classList.remove('can', 'cant', 'hot');
    }
  };
}
function uDoWear(it, s) {
  s ??= uTchange(it).slot;
  uTwear(it, s);
  gNew.delete(it.id);
  gLand = s;
  gPage = it.h ? 'hand' : 'you';
  sfx('equip');
  buzz(it.r > 2 ? 'rare' : 'good');
  if (!$('ov').hidden) shut();
  if (tab === 'gear') uHome();
  else save();
}
// one of your four amounts: where it comes from
acts.amt = k => {
  const F = uFacts(),
    R = [['Everybody begins with', k === 'life' ? T10.life : 10]];
  if (k === 'life' && h.lvl > 1) R.push([`Level ${h.lvl}`, h.lvl - 1]);
  for (const s in h.gear)
    if (h.gear[s]) {
      const a = GEAR.amounts(h.gear[s])[k];
      if (a) R.push([GEAR.itemName(h.gear[s]), a]);
    }
  const n = h.tree.filter(i => GEAR.TREE[i].a === k).length;
  if (n) R.push([`${uPl(n, 'small stone')} on the tree`, n * GEAR.SMALL[k]]);
  const U = uDeckIds().filter(id => uCardSay({ ...P0.K, s: { ...P0.K.s, [k]: P0.K.s[k] * 3 } }, id) !== uCardSay(P0.K, id));
  sheet(
    `<h2>${GEAR.AM[k].n} ${F[k]}</h2><p>${{ life: `What you can lose before you fall. On a chart, ${Math.round(T10.mend * 100)}% of it comes back with each company you beat.`, strike: 'What your cards hit for. Might, and what a shove into something does, go by it too.', guard: 'How much Guard you gain, from cards and from stones.', craft: 'How much Burn, Poison and Bleed you leave.' }[k]}</p>${uWikiT('how', 'amounts', 'More about your four amounts')}${R.map(([a, b]) => `<div class="k-line"><span>${esc(a)}</span><b class="k-num">${b}</b></div>`).join('')}${U.length ? `<h3>Cards that go by it</h3><p>${uJoinN(U.map(id => esc(CARDS[id].n)))}.</p>` : k === 'life' ? '' : '<h3>Cards that go by it</h3><p>None of those you play.</p>'}`,
    'amx'
  );
};
acts.embers = () =>
  sheet(
    `<h2>Your embers</h2><p class="dim">Open something you own and choose Embers to use one.</p>${Object.keys(CUR)
      .map(
        k =>
          `<div class="emr">${uCur(k)}<span class="sp"><b>${CUR[k].n}</b><span>${GEAR.EMBER[k].d}</span></span><b class="k-num">${h.cur[k] || 0}</b>${uWikiB('ember', k, CUR[k].n)}</div>`
      )
      .join('')}`,
    'amx'
  );
// ---------- selling several at once ----------
const uPoor = B =>
    B.filter(
      i =>
        i.r < 3 &&
        !uCardy(i) &&
        !i.cor &&
        !inBuild(h, i).length &&
        uTslots(i).every(s => {
          const o = uTin(s);
          return o && o.t > i.t;
        })
    ),
  uSellFoot = B => {
    const L = B.filter(i => gSell.has(i.id)),
      p = uPoor(B),
      all = p.length && p.every(i => gSell.has(i.id));
    return `<div class="slf">${p.length && !all ? `<button data-a="gsellp">Mark ${p.length}<small>below what you wear</small></button>` : ''}<button class="go" data-a="gsellg" ${L.length ? '' : 'disabled'}>${L.length ? `Sell ${L.length}<small>for ${num(L.reduce((a, i) => a + GEAR.sell(i), 0))} salt</small>` : 'Tap what to sell'}</button></div>`;
  };
acts.gsellm = () => {
  gSell = new Set();
  town();
};
acts.gsellx = () => {
  gSell = null;
  town();
};
acts.gsel = id => {
  const it = uFindIt(id);
  if (!it) return;
  gSell.has(it.id) ? gSell.delete(it.id) : gSell.add(it.id);
  buzz('pick');
  town();
};
acts.gsellp = () => {
  for (const i of uPoor(uBagOf(gPage === 'hand'))) gSell.add(i.id);
  town();
};
const uSellIt = L => {
  let n = 0;
  for (const it of L) {
    const i = h.bag.indexOf(it);
    if (i < 0) continue;
    h.bag.splice(i, 1);
    n += GEAR.sell(it);
  }
  h.dust += n;
  changed();
  return n;
};
acts.gsellg = () => {
  const L = h.bag.filter(i => gSell?.has(i.id));
  if (!L.length) return;
  const go = () => {
    const n = uSellIt(L);
    gSell = null;
    sfx('dropc');
    buzz('good');
    uHome();
    toast(`Sold for ${num(n)} salt. You have ${num(h.dust)}.`);
  };
  if (!L.some(i => i.r > 2)) return go();
  acts.gsellgo = () => {
    delete acts.gsellgo;
    shut();
    go();
  };
  const N = L.filter(i => i.r > 2);
  sheet(
    `<h2>Sell ${esc(uJoinN(N.map(GEAR.itemName)))}?</h2><p>${N.length > 1 ? 'They have names. They' : 'It has a name. It'} may not come back for a long time.</p><button class="go wide" data-a="gsellgo">Sell ${L.length > 1 ? `all ${L.length}` : 'it'}</button><button class="wide" data-a="shut">Keep ${N.length > 1 ? 'them' : 'it'}</button>`,
    'amx'
  );
};

// ---------- one thing: what it is, and what it would change ----------
let iS = { id: null, s: null, e: null, sure: 0 }; // e: null | 'list' | the ember being looked at
acts.item = (id, b) => {
  const it = uFindIt(id);
  if (!it) return;
  delete it.nw;
  iS = { id: it.id, s: uTworn(it) || null, e: null, sure: 0 };
  uItem();
};
acts.slot0 = s => {
  const L = uBagOf(/^h(w|co|ch)/.test(s)).filter(i => uTslots(i).includes(s));
  sheet(
    `<h2>${uSlotN(s)}</h2>${L.length ? `<p class="dim">Nothing is worn here. These would fit.</p><div class="bag alt1">${L.map(uCell).join('')}</div>` : `<p class="say0">Nothing is worn here, and nothing in your bag fits. Win maps to find something.</p>`}`,
    'amx'
  );
};
// cards first whose words change, then those whose figures change most
const uCardOrder = L => {
  const w = c => {
    const k = s => s.replace(/\d+/g, '#'),
      N = s => (s.match(/\d+/g) || []).map(Number),
      A = N(c.a),
      B = N(c.b);
    let v = k(c.a) !== k(c.b) ? 50 : 0;
    if (c.ca !== c.cb) v += c.cb < c.ca ? 60 : -10;
    B.forEach((b, i) => {
      if (A[i]) v += (b - A[i]) / A[i];
    });
    return v;
  };
  return L.slice().sort((a, b) => w(b) - w(a));
};
function uChangeHtml(it, c) {
  // for uItem and nothing else: town.css has its own, smaller, for the Market and the end of a map
  const L = uCardOrder(c.cards),
    am = it.h ? ['life', 'strike', 'guard'] : U_AMS,
    val = (K, k) => Math.round(it.h ? (k === 'life' ? K.ps.life : K.ps[k]) : K.s[k]),
    D0 = GEAR.doubled(h).length,
    D1 = it.h ? D0 : GEAR.doubled({ ...h, gear: { ...h.gear, [c.slot]: it } }).length;
  const d = h.hand && it.h ? uHandFig(c.K0) : null,
    e = d && uHandFig(c.K1);
  return `<div class="ba n${am.length}">${am
    .map(k => {
      const a = val(c.K0, k),
        b = val(c.K1, k);
      return `<div class="${a === b ? 'same' : b > a ? 'up1' : 'dn1'}"><small>${it.h && k === 'strike' ? 'Strike' : GEAR.AM[k].n}</small><span><i>${a}</i>${a === b ? '' : `<svg viewBox="0 0 16 10" aria-label="to"><path d="M1 5h12M9 1l4.500 4L9 9" fill="none" stroke="currentColor" stroke-width="1.800"/></svg><b>${b}</b>`}</span></div>`;
    })
    .join('')}</div>${it.h ? '<p class="dim">These are your hired hand\'s amounts, not yours.</p>' : ''}
  ${
    it.h
      ? ''
      : (it.l || [])
          .filter(l => c.K1.cards[GEAR.PATCH[l]?.card] && uDead({ it, l }, GEAR.PATCH[l].card, c.slot))
          .map(l => `<p class="giv">Something else you have overrules its line about ${esc(CARDS[GEAR.PATCH[l].card].n)}, so it would do nothing.</p>`)
          .join('')
  }${d ? `<h3>What they do</h3>${uDiff2(uHandSay(h.hand, c.K0), uHandSay(h.hand, c.K1))}` : ''}${L.length ? `<h3>The cards it changes</h3><div class="chl">${L.map(q => `<div class="chc"><div class="chh"><span class="kd th t-${CARDS[q.id].ty}"><span class="kart">${uPic(uCardArt(q.id), icon('cards'))}</span></span><b>${esc(q.n)}</b></div>${uDiff2(q.a, q.b, q.ca, q.cb)}</div>`).join('')}</div>` : it.h ? '' : '<p class="dim nochg">None of the cards you play says anything different.</p>'}${c.lose.length ? `<div class="giv"><b>You give up</b>${c.lose.map(l => `<p>${uKw(esc(l))}</p>`).join('')}</div>` : ''}${D1 < D0 ? `<p class="giv"><b>${uPl(D0 - D1, 'point')} on the tree</b> you were given back would be spent again.</p>` : ''}`;
}
const uItemHead = it => {
    const A = GEAR.amounts(it),
      K = uTworn(it) ? P0.K : it.h ? P0.K : uTchange(it, iS.s || undefined).K1,
      L = GEAR.lines(it, K.s),
      R = GEAR.rulesOf(it),
      have = h.tree.map(i => GEAR.TREE[i].r).filter(r => r && R[r] && RULES[r].f && r !== 'stairs' && r !== 'vextra'); // the same test as GEAR.doubled
    return `<div class="ith">${uWikiB('item', it.id, GEAR.itemName(it))}<div class="ipc r${it.r}">${itArt(it)}</div><div class="sp"><h2>${esc(GEAR.itemName(it))}</h2><p class="cxk tgl">${uTierTag(it, 1)}<span>${U_RN[it.r]} ${uKindN(it).toLowerCase()}. ${uTierSay(it)}${it.h ? ' For your hired hand.' : ''}</span></p><div class="iam">${Object.keys(
      A
    )
      .map(k => `<span><b class="k-num" ${iS.was?.[k] && iS.was[k] !== A[k] ? `data-to="${A[k]}" data-was="${iS.was[k]}"` : ''}>${A[k]}</b> ${GEAR.AM[k].n}</span>`)
      .join('')}</div></div></div>
  ${L.length ? `<div class="iln">${L.map(l => `<p>${uKw(esc(l))}</p>`).join('')}</div>` : ''}${have.length ? `<p class="dbl">${have.length > 1 ? `You have these stones, ${uJoinN(have.map(r => RULES[r].n))}: their points are` : `You have this stone, ${RULES[have[0]].n}: its point is`} yours to spend again${uTworn(it) ? '' : ' while you wear this'}.</p>` : ''}${it.cor ? '<p class="dim">A Drowned Ember was used on this. It can never be changed again.</p>' : ''}`;
  },
  uEpi = it =>
    GEAR.uOf(it)
      .map(u => `<p class="ep1">${esc(GEAR.NAMED[u].say)}</p>`)
      .join('');
// a rule with the name of a stone is as good as the stone, and a thing that is part of a build he keeps says so before it is sold
const uIsStone = it => {
  const W = it.h ? [] : [...new Set(Object.keys(GEAR.rulesOf(it)).map(k => RULES[k].w).filter(Boolean))],
    B = inBuild(h, it);
  return (
    (W.length ? `<p class="ist">${W.map(w => uSign(w, uTworn(it) && P0.K.wk.some(q => q.w === w && q.at))).join('')}<span>Counts as ${Object.keys(GEAR.rulesOf(it)).filter(k => RULES[k].w).length > 1 ? 'stones' : 'a stone'} of ${uJoinN(W.map(w => uLow(uWard(w).n)))}.</span></p>` : '') +
    (B.length && !uTworn(it) ? `<p class="ist"><span>Part of a build you keep: <b>${esc(B[0].n)}</b>.</span></p>` : '')
  );
};
function uItem() {
  const it = uFindIt(iS.id);
  if (!it) return shut();
  const w = uTworn(it),
    S = uTslots(it);
  if (it.gr) {
    it.gr = [].concat(it.gr).filter(l => GEAR.PATCH[l]);
    if (!it.gr.length) delete it.gr;
  }
  if (it.gr) iS.e = 'graft';
  if (iS.e) return uBench(it);
  const c = w ? null : uTchange(it, iS.s || undefined),
    old = c?.old,
    can = Object.keys(CUR).some(k => GEAR.canEmber(h, k, it) && h.cur[k] > 0),
    more = uBagOf(it.h)
      .filter(x => x !== it && uTslots(x).some(s => S.includes(s)))
      .slice(0, 12);
  sheet(
    `${uItemHead(it)}${c ? `<div class="vs">${S.length > 1 ? `<div class="k-tabs">${S.map((s, i) => `<button data-a="islot" data-v="${s}" aria-pressed="${c.slot === s}">${i ? 'Right hand' : 'Left hand'}</button>`).join('')}</div>` : ''}${old ? `<button class="bare vsb" data-a="item" data-v="${old.id}"><span class="it r${old.r}">${itArt(old)}</span><span>Against what you wear: <b>${esc(GEAR.itemName(old))}</b> ${uTierTag(old, 1)}</span></button>` : `<p>You wear nothing here now.</p>`}</div>${uChangeHtml(it, c)}` : ''}${w && more.length ? `<h3>Others that fit here</h3><div class="bag alt1">${more.map(uCell).join('')}</div>` : ''}${uIsStone(it)}${uEpi(it)}
  <div class="foot ift">${w ? '<button data-a="takeoff">Take off</button>' : `<button data-a="sell1">${iS.sure ? 'Sell it for good?' : 'Sell'}<small>${num(GEAR.sell(it))} salt</small></button>`}${it.h || !Object.values(h.cur).some(n => n > 0) ? '' : `<button data-a="ibench" class="${can ? '' : 'dimb'}">Embers</button>`}${uMayBlend(it) ? `<button data-a="blend" class="${uBells() && DOWN.blendWith(h, it).length ? '' : 'dimb'}">Blend</button>` : ''}${w ? '' : `<button class="go" data-a="wear1">${it.h ? 'Give it to them' : 'Wear it'}</button>`}</div>`,
    'itx r' + it.r
  );
  if (uTick($('sheet'))) sfx('boon');
  iS.was = null;
}
acts.islot = s => {
  iS.s = s;
  uSame(uItem);
};
acts.wear1 = () => {
  const it = uFindIt(iS.id);
  if (it && !uTworn(it)) uDoWear(it, iS.s || undefined);
};
acts.takeoff = () => {
  const it = uFindIt(iS.id),
    s = it && uTworn(it);
  if (!s) return;
  delete (it.h ? h.hgear : h.gear)[s];
  h.bag.push(it);
  changed();
  sfx('close');
  shut();
  uHome();
};
acts.sell1 = () => {
  const it = uFindIt(iS.id);
  if (!it || uTworn(it)) return;
  if (!iS.sure) {
    iS.sure = 1;
    return uSame(uItem);
  }
  const n = uSellIt([it]);
  sfx('dropc');
  buzz('good');
  shut();
  uHome();
  toast(`Sold for ${num(n)} salt. You have ${num(h.dust)}.`);
};

// ---------- the bench: four embers, each saying exactly what it will do to this thing ----------
const uWhyNot = (k, it) =>
  it.h
    ? "Embers do nothing to a hired hand's things."
    : it.cor
      ? 'A Drowned Ember was used on this. It can never be changed again.'
      : k === 'zenith'
        ? 'It is already at the highest tier you have won.'
        : it.r > 2
          ? 'Only a Rising Ember works on something with a name.'
          : it.r < 2
            ? 'It works on found things only, and this is a plain one.'
            : 'It needs a find from tier 4 or above. This one is from tier ' + it.t + '.';
const uAmLine = A => uJoinN(Object.keys(A).map(k => `${A[k]} ${GEAR.AM[k].n}`));
function uEmSay(k, it) {
  // exactly what would happen
  const A = GEAR.amounts(it);
  if (k === 'zenith') {
    const B = GEAR.amounts({ ...it, t: it.t + 1 });
    return `Tier ${it.t} becomes tier ${it.t + 1}. ${
      uJoinN(
        Object.keys(B)
          .filter(q => A[q] !== B[q])
          .map(q => `${GEAR.AM[q].n} ${A[q]} becomes ${B[q]}`)
      ) || 'Its amounts stay as they are until a later tier'
    }.`;
  }
  if (k === 'flux') {
    const m = GEAR.baseOf(it)[3],
      best = Object.keys(m).map(q => `${GEAR.AM[q].n} up to ${GEAR.amt(q, m[q], it.t, 1.12)}, now ${GEAR.amt(q, m[q], it.t, it.roll)}`),
      x = it.x[0];
    return `Rolls again and keeps the better roll: ${uJoinN(best)}. ${x ? `Its extra ${GEAR.amt(x[0], x[1], it.t)} ${GEAR.AM[x[0]].n} is replaced only by a bigger share.` : 'It also gains a small extra amount of one of the four.'}`;
  }
  const has = it.l.filter(l => GEAR.PATCH[l]);
  if (k === 'graft')
    return has.length ? `Shows you three lines. The one you take replaces: ${GEAR.lineText(has[0], P0.K.s)}` : 'Shows you three lines about cards. You take one.';
  return `Adds a second line that changes a card you play. You do not choose which. After that it can never be changed again.`;
}
function uBench(it, note) {
  if (it.gr?.length)
    return sheet(
      `${uItemHead(it)}<h3>Take one of these three</h3>${
        it.l.some(l => GEAR.PATCH[l])
          ? `<p class="dim">It replaces: ${esc(
              GEAR.lineText(
                it.l.find(l => GEAR.PATCH[l]),
                P0.K.s
              )
            )}</p>`
          : ''
      }<div class="gr3">${it.gr
        .map(l => {
          const P = GEAR.PATCH[l],
            my = h.deck.includes(P.card),
            s = uTworn(it) || uTchange(it).slot,
            K1 = my && uKit(s, { ...it, l: [...it.l.filter(q => !GEAR.PATCH[q]), l] }),
            K0 = my && uKit(s, { ...it, l: it.l.filter(q => !GEAR.PATCH[q]) }),
            a = my && uCardSay(K0, P.card),
            b = my && uCardSay(K1, P.card),
            x = K0 && K0.cards[P.card].cost,
            y = K1 && K1.cards[P.card].cost;
          return `<button data-a="grtake" data-v="${l}" class="bare"><span class="kd th t-${CARDS[P.card].ty}"><span class="kart">${uPic(uCardArt(P.card), icon('cards'))}</span></span><span class="sp"><b>${esc(GEAR.lineText(l, P0.K.s))}</b>${my ? (a !== b || x !== y ? `<span>${esc(CARDS[P.card].n)} would say: ${x !== y ? `<b class="up">${y ? uPl(y, 'breath', 'breath') : 'No breath'}.</b> ` : ''}${uDiff(a, b)[1]}</span>` : '') : `<span class="dim">${CARDS[P.card].rung > h.lvl ? `${esc(CARDS[P.card].n)} opens at level ${CARDS[P.card].rung}.` : `You do not play ${esc(CARDS[P.card].n)}.`}</span>`}</span></button>`;
        })
        .join('')}</div><div class="foot ift"><button data-a="grkeep">Keep it as it was<small>The ember is spent</small></button></div>`,
      'itx r' + it.r
    );
  sheet(
    `${uItemHead(it)}${note ? `<p class="note1">${note}</p>` : ''}<h3>Embers</h3><div class="embs">${Object.keys(CUR)
      .map(k => {
        const ok = GEAR.canEmber(h, k, it),
          n = h.cur[k] || 0,
          sure = iS.sure === k;
        return `<div class="emb1 ${ok && n ? '' : 'no'}">${uCur(k)}<span class="sp"><b>${CUR[k].n}</b><small class="k-num">You have ${n}</small><span>${esc(ok ? uEmSay(k, it) : uWhyNot(k, it))}</span></span>${ok ? `<button data-a="emuse" data-v="${k}" ${ok && n ? '' : 'disabled'} class="${sure ? 'on' : ''}">${sure ? 'Tap again' : 'Use'}</button>` : ''}</div>`;
      })
      .join('')}</div><div class="foot ift"><button data-a="ibenchx">Back</button></div>`,
    'itx r' + it.r
  );
  if (uTick($('sheet'))) sfx('boon');
  iS.was = null;
}
acts.ibench = () => {
  iS.e = 'list';
  iS.sure = 0;
  uItem();
};
acts.ibenchx = () => {
  iS.e = null;
  iS.sure = 0;
  uItem();
};
const uForge = (it, note) => {
  sfx('craft');
  buzz('good');
  changed();
  save();
  if (tab === 'gear') town();
  uSame(() => uBench(it, note));
  $('sheet').querySelector('.ipc')?.classList.add('forge');
};
acts.emuse = k => {
  const it = uFindIt(iS.id);
  if (!it || !(h.cur[k] > 0) || !GEAR.canEmber(h, k, it)) {
    sfx('deny');
    return;
  }
  if (k === 'hollow' && iS.sure !== k) {
    iS.sure = k;
    return uSame(uItem);
  }
  iS.sure = 0;
  const A = GEAR.amounts(it),
    l0 = it.l.slice();
  if (k === 'graft') {
    const L = GEAR.graftPool(h, it);
    if (!L.length) return toast('There is no other line for it');
    h.cur.graft--;
    it.gr = L;
    iS.e = 'graft';
    sfx('craft');
    buzz('good');
    save();
    if (tab === 'gear') town();
    return uItem();
  }
  if (!GEAR.ember(h, k, it)) return;
  h.cur[k]--;
  iS.was = A;
  const B = GEAR.amounts(it),
    ch = [...new Set([...Object.keys(A), ...Object.keys(B)])].filter(q => A[q] !== B[q]).map(q => `${GEAR.AM[q].n} ${A[q] || 0} is now ${B[q] || 0}`);
  uForge(
    it,
    k === 'hollow'
      ? `New line: ${esc(
          GEAR.lineText(
            it.l.find(l => !l0.includes(l)),
            P0.K.s
          )
        )}`
      : ch.length
        ? ch.join('. ') + '.'
        : 'The old roll was the better one, so it stays.'
  );
};
acts.grtake = l => {
  const it = uFindIt(iS.id);
  if (!it?.gr?.includes(l)) return;
  delete it.gr;
  GEAR.ember(h, 'graft', it, l);
  iS.e = 'list';
  uForge(it, `Now: ${esc(GEAR.lineText(l, P0.K.s))}`);
};
acts.grkeep = () => {
  const it = uFindIt(iS.id);
  if (it) delete it.gr;
  iS.e = 'list';
  save();
  uItem();
};

// ================= THE HIRED HAND =================
const U_ASK = {
  bram: 'For somebody who stands in one place. They crowd him, not you.',
  nan: 'For somebody who throws them into rock and water.',
  kit: 'For somebody who brings them together.',
  ned: 'For somebody who needs one of them to miss its turn.',
  ada: 'For somebody with one big hit to land.',
  ives: 'For somebody troubled by whoever stands at the back.'
};
const uKitHand = k => GEAR.kit({ ...h, hand: k });
// life, blow, Guard and walk as a fight will have them: the same functions, on the same K
const uHandFig = (K, k = h.hand || (h.cls === 'binder' ? 'husk' : null)) => {
  const d = HIRES[k] || FT.DEAD[k];
  if (!d) return null;
  const S = { K },
    p = { k, oaths: K.hand?.oaths || [] };
  return {
    hp: Math.round((d.hp * K.ps.life) / 10),
    atk: FT.pst(S, p, 'atk'),
    guard: FT.pst(S, p, 'guard'),
    mv: FT.pst(S, p, 'mv'),
    push: FT.pst(S, p, 'push'),
    fx: FT.pfx(S, p)
  };
};
const uHandSay = (k, K) => {
  const F = uHandFig(K, k),
    d = HIRES[k],
    own = d.on || {},
    more = Object.keys(F.fx)
      .filter(w => !own[w])
      .map(w => (/^(burn|poison|bleed|chill|shock)$/.test(w) ? `${F.fx[w]} ${WORDS[w].n}` : WORDS[w].n));
  return `${d.d
    .replace('{atk}', F.atk)
    .replace('{guard}', F.guard)
    .replace(/\{(\w+)\}/g, (_, w) => F.fx[w] ?? '?')}${more.length ? ` Also leaves ${uJoinN(more)}.` : ''}${F.push > (d.push || 0) ? ` Shoves ${F.push}.` : ''}`;
};
const uOathSay = (k, K = P0.K) =>
  OATHS[k].d
    .replace('gain 5 Guard', `gain ${Math.round((5 * K.s.guard) / 10)} Guard`)
    .replace('Gains 2 Might', `Gains ${Math.round((2 * K.ps.strike) / 10)} Might`)
    .replace('takes 3 Poison', `takes ${Math.max(1, Math.round((3 * K.ps.strike) / 10))} Poison`);
const uOathsOn = () => (h.oaths[h.hand] || []).filter(k => OATHS[k]).slice(0, 2),
  uOathWell = i => {
    const k = uOathsOn()[i];
    return `<button class="oth bare ${k ? 'on1' : ''}" data-a="oaths" data-v="${i}" ${h.lvl < 4 ? 'disabled' : ''}><img src="assets/ui/node_notable${k ? '_on' : ''}.webp" alt="" draggable="false"><span class="sp"><b>${k ? OATHS[k].n : h.lvl < 4 ? 'A stone' : 'Choose a stone'}</b><span>${k ? uOathSay(k) : h.lvl < 4 ? 'Opens at level 4.' : 'A rule of their own. Two of them, free to change.'}</span></span></button>`;
  };
const uPeople = () => {
  const k = h.hand,
    d = HIRES[k],
    who = Object.keys(HIRES);
  return h.cls === 'binder'
    ? ''
    : `<h3 class="hh3">${d ? 'Others you can take instead' : 'Choose who comes'}</h3><div class="hrs">${who
        .filter(q => q !== k)
        .map(q => {
          const lk = h.lvl < HIRES[q].rung && !h.hired?.[q],
            pay = hirePay(h, q);
          return `<button class="bare hr1 ${lk ? 'lk' : ''}" data-a="hireo" data-v="${q}"><span class="hpc">${uPic('mon/c_' + HIRES[q].art, icon('hero'))}</span><b>${HIRES[q].n}</b><small>${lk ? `Level ${HIRES[q].rung}` : h.hired?.[q] ? 'Hired' : pay ? `${num(pay)} salt` : 'Free'}</small></button>`;
        })
        .join('')}</div>`;
};
function uHandLeft() {
  const bd = h.cls === 'binder',
    k = h.hand,
    d = HIRES[k],
    F = uHandFig(P0.K),
    G = `<div class="hgs">${Object.keys(U_HSLOT)
      .map(s => uSlotB(s, h.hgear))
      .join('')}</div>`,
    st = F
      ? `<div class="hst"><span><b class="k-num">${F.hp}</b>life</span><span><b class="k-num">${F.atk}</b>a blow</span>${F.guard ? `<span><b class="k-num">${F.guard}</b>Guard</span>` : ''}<span><b class="k-num">${F.mv > 8 ? 'any' : F.mv}</b>${F.mv === 1 ? 'step' : 'steps'}</span></div>`
      : '';
  const top = bd
    ? `<div class="hwho"><span class="hpic">${uPic('skill/raisehusk', icon('skull'))}</span><div class="htx"><h2>Your dead</h2><p>You hire nobody. What you put here goes to every one of the dead who gets up.</p>${st}</div></div>`
    : d
      ? `<div class="hwho wkr">${uWikiB('hand', k, d.n)}<span class="hpic">${uPic('mon/c_' + d.art, icon('hero'))}</span><div class="htx"><h2>${d.n}</h2><p class="cxk">${d.job}</p>${st}</div></div><p class="hsay">${uKwN(uHandSay(k, P0.K))}</p>`
      : `<div class="hwho none"><div class="htx"><h2>Nobody yet</h2><p>One person can come out with you. They stand on the shore, take blows and strike after you. ${Object.keys(h.hired || {}).length ? '' : 'The first costs nothing.'}</p></div></div>`;
  return `<section class="hnd">${top}${bd || d ? `${G}<div class="oths">${uOathWell(0)}${uOathWell(1)}</div>` : ''}</section>`;
}
acts.hireo = k => {
  const d = HIRES[k],
    K = uKitHand(k),
    F = uHandFig(K, k),
    why = hireOk(h, k),
    pay = hirePay(h, k),
    lk = h.lvl < d.rung && !h.hired?.[k];
  sheet(
    `<div class="hwho wkr">${uWikiB('hand', k, d.n)}<span class="hpic">${uPic('mon/c_' + d.art, icon('hero'))}</span><div class="htx"><h2>${d.n}</h2><p class="cxk">${d.job}</p><div class="hst"><span><b class="k-num">${F.hp}</b>life</span><span><b class="k-num">${F.atk}</b>a blow</span>${F.guard ? `<span><b class="k-num">${F.guard}</b>Guard</span>` : ''}<span><b class="k-num">${F.mv > 8 ? 'any' : F.mv}</b>steps</span></div></div></div><p>${uKwN(uHandSay(k, K))}</p><p class="ask">${U_ASK[k]}</p>${Object.keys(h.hgear).length ? '<p class="dim">They would use the gear you have for a hired hand.</p>' : ''}<button class="go wide" data-a="hirego" data-v="${k}" ${why ? 'disabled' : ''}>${lk ? `Level ${d.rung}` : h.hired?.[k] ? 'Take along' : pay ? `Hire for ${num(pay)} salt` : 'Hire, free'}</button><p class="dim cen">${why && !lk ? why : pay && !lk ? `You have ${num(h.dust)} salt. You pay once.` : lk ? '' : 'Changing who comes is free.'}</p>`,
    'hrx'
  );
};
acts.hirego = k => {
  const r = hire(h, k);
  if (!r.ok) {
    sfx('deny');
    return toast(r.why);
  }
  changed();
  BEATS.land(3);
  shut();
  gPage = 'hand';
  uHome();
  $('main').querySelector('.hwho')?.classList.add('lnd');
};
acts.oaths = () => {
  const on = uOathsOn(),
    bd = h.cls === 'binder';
  sheet(
    `<h2>${bd ? 'Stones for your dead' : `${esc(HIRES[h.hand].n)}'s stones`}</h2><p class="dim">Choose two. Changing them is free.</p><div class="rwl2">${Object.keys(
      OATHS
    )
      .sort((a, b) => OATHS[a].at - OATHS[b].at)
      .map(k => {
        const lk = OATHS[k].at > h.lvl,
          o = on.includes(k);
        return `<button class="bare oth ${o ? 'on1' : ''} ${lk ? 'lk' : ''}" data-a="oathset" data-v="${k}" ${lk ? 'disabled' : ''} aria-pressed="${o}"><img src="assets/ui/node_notable${o ? '_on' : ''}.webp" alt="" draggable="false"><span class="sp"><b>${OATHS[k].n}</b><span>${uOathSay(k)}</span></span>${lk ? `<small>Level ${OATHS[k].at}</small>` : ''}</button>`;
      })
      .join('')}</div>`,
    'hrx'
  );
};
acts.oathset = k => {
  if (!OATHS[k] || OATHS[k].at > h.lvl) return;
  let L = uOathsOn();
  if (L.includes(k)) L = L.filter(q => q !== k);
  else {
    if (L.length > 1) L.shift();
    L.push(k);
  }
  h.oaths[h.hand] = L;
  changed();
  sfx(L.includes(k) ? 'equip' : 'close');
  buzz('good');
  save();
  if (tab === 'gear') town();
  uSame(() => acts.oaths());
};
// ================= the fight, on the screen (10.0) =================
// Run (run10.js) decides, FT (fight.js) gives every figure, Field (battle.js) draws the place. This file turns one into the other and listens to the finger.
// One rule for touch everywhere: the first touch shows, the second on the same thing does it. Nothing changes place because of a tap.
// A tap that does nothing says why where the finger is (word). One that comes while they are still moving is kept and done after (later, flush), or dropped with a word. It never turns into a walk.
// End turn ends a turn and walks on where nobody wakes. Whatever wakes somebody is a button of its own, in another place (data-g="on").
// Others call fight(M, snap). When it is over and the last blow has been seen, this calls finish(C). pend() is called after every turn and when a pack is down.
const uHtml = (el, s) => {
    if (el._h !== s) {
      el._h = s;
      el.innerHTML = s;
    }
  },
  uCap = s => s[0].toUpperCase() + s.slice(1),
  uSvg = p =>
    `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" d="${p}"/></svg>`;
// what the life and breath glasses hold: a liquid that sloshes, and pale on top of it what is about to go
class UOrb {
  constructor(el, tex, hi, deep) {
    this.el = el;
    this.cv = el.querySelector('canvas');
    this.x = this.cv.getContext('2d');
    this.tex = 'ui/' + tex;
    this.hi = hi;
    this.deep = deep;
    this.lv = this.to = 1;
    this.sl = 0;
    this.th = 0;
    this.t = Math.random() * 9;
  }
  draw(dt) {
    const N = 132,
      x = this.x,
      R = N / 2;
    if (this.cv.width !== N * 2) this.cv.width = this.cv.height = N * 2;
    x.setTransform(2, 0, 0, 2, 0, 0);
    const d = this.to - this.lv;
    if (calm()) this.lv = this.to;
    else {
      this.lv += d * Math.min(1, dt * 7);
      this.sl = Math.min(9, this.sl * Math.pow(0.25, dt) + Math.abs(d) * dt * 60);
      this.t += dt;
    }
    const t = this.t,
      im = ART.get(this.tex),
      y0 = N * (1 - this.lv * 0.94 - 0.03),
      A = 1.6 + this.sl;
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.fillStyle = '#04080a';
    x.fillRect(0, 0, N, N);
    if (this.lv > 0.004) {
      const wy = (q, k, p) => y0 + Math.sin(q * 0.055 + t * k + p) * A + Math.sin(q * 0.11 - t * k * 1.4) * A * 0.45,
        body = (k, p, up) => {
          x.beginPath();
          x.moveTo(0, N);
          for (let q = 0; q <= N; q += 6) x.lineTo(q, wy(q, k, p) + up);
          x.lineTo(N, N);
          x.closePath();
        };
      x.save();
      body(2.3, 0, 0);
      x.clip();
      x.fillStyle = this.deep;
      x.fillRect(0, 0, N, N);
      if (im) {
        const S = 200,
          o = (t * 9) % S,
          u = (t * 5) % S;
        for (let i = -1; i < 1; i++) for (let j = -1; j < 1; j++) x.drawImage(im, i * S + o, j * S + u, S + 1, S + 1);
      }
      const g = x.createLinearGradient(0, y0, 0, N);
      g.addColorStop(0, 'rgba(255,240,220,.12)');
      g.addColorStop(0.16, 'rgba(255,240,220,0)');
      g.addColorStop(1, 'rgba(0,2,4,.78)');
      x.fillStyle = g;
      x.fillRect(0, y0 - 12, N, N);
      x.restore();
      x.strokeStyle = this.hi;
      x.lineWidth = 1.3;
      x.globalAlpha = 0.7;
      x.beginPath();
      for (let q = 0; q <= N; q += 6) x[q ? 'lineTo' : 'moveTo'](q, wy(q, 2.3, 0));
      x.stroke();
      x.globalAlpha = 1;
    }
    if (this.th > 0.001) {
      const yb = N * (1 - Math.max(0, this.lv - this.th) * 0.94 - 0.03),
        dead = this.th >= this.lv - 0.001,
        k = 0.5 + 0.5 * Math.sin(t * (dead ? 9 : 4.5));
      x.fillStyle = `rgba(14,2,6,${0.55 + 0.16 * k})`;
      x.fillRect(0, y0, N, Math.max(3, yb - y0));
      x.strokeStyle = dead ? '#ff5a4a' : '#ffb48c';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(3, yb);
      x.lineTo(N - 3, yb);
      x.stroke();
    }
    const s = x.createRadialGradient(R * 0.8, R * 0.62, R * 0.1, R, R, R);
    s.addColorStop(0, 'rgba(255,255,255,.05)');
    s.addColorStop(0.62, 'rgba(0,0,0,.08)');
    s.addColorStop(1, 'rgba(0,0,0,.72)');
    x.fillStyle = s;
    x.fillRect(0, 0, N, N);
  }
}
const FIGHT = (() => {
  const A = { sel: null, hov: null, busy: false, ended: false, buf: null },
    q = (s, r = document) => r.querySelector(s),
    gid = i => document.getElementById(i),
    pl = (n, s) => (n === 1 ? s : s.endsWith('s') ? s + 'es' : s + 's'),
    first = n => {
      const w = n.split(' ');
      return w[0] === 'The' ? n : /^(Old|Widow|Small)$/.test(w[0]) ? w[1] || n : w[0];
    },
    clamp_ = (v, a, b) => Math.max(a, Math.min(b, v)),
    esc_ = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  let E = null,
    OL = null,
    OM = null,
    S = null,
    slots = [],
    sent = {},
    drag = null,
    orbT = 0,
    warm = 0,
    endT = 0;
  const nm = u => (!u ? 'Somebody' : u.id === 'me' ? 'You' : u.side === 'us' ? (u.thing ? u.n : first(u.n)) : u.nm || FT.D(u).n),
    // what ending the turn would do. Never a loss below nothing: a company beaten gives some life back, and that is gain
    fit_ = P => {
      if (P && P.me < 0) {
        P.gain = -P.me;
        P.me = 0;
      }
      return P;
    },
    now_ = () => fit_(C.ahead()),
    ahead_ = N => fit_(FT.ahead(N)),
    // an order that is looked at and not given yet: how things would stand with it (N), and what ending the turn would cost then (P)
    ordered = () => {
      const p = A.sel?.t === 'pal' && A.hov && !S.quiet && !S.order && byId(A.sel.id),
        O = p && orderAt(p, ...A.hov);
      if (!O) return null;
      const key = C.n + '.' + p.id + '.' + JSON.stringify(O);
      if (A.ord?.key === key && A.ord.S === S) return A.ord;
      const N = FT.copy(S);
      N.ev = [];
      N.order = { pal: p.id, ...O };
      return (A.ord = { key, S, N, P: ahead_(N) });
    },
    thenT = (P, a) =>
      a.dead
        ? `${costsT(P, a).replace('if you then end the turn, you', 'Then you').replace(/<\/b>$/, '.</b>')} `
        : a.me
          ? `<b class="${a.me < P.me ? 'ok' : 'red'}">Then you lose ${a.me}${a.me === P.me || P.dead ? '' : `, not ${P.me || 'nothing'}`}.</b> `
          : P.me || P.dead
            ? '<b class="ok">Then you lose nothing.</b> '
            : 'Then you lose nothing. ',
    named = u => !!(u.nm || u.boss || u.run || FT.D(u)?.rival),
    DBS = () => (typeof DB !== 'undefined' && DB) || { spd: 1 },
    say = (n, o) => {
      try {
        sfx(n, o);
      } catch (e) {}
    },
    hap = k => {
      try {
        buzz(k);
      } catch (e) {}
    },
    W_ = k => `<b class="w w-${k}">${WORDS[k].n}</b>`;
  // he, she, it or they: one table for bosses, rivals, hired hands and those monsters that are somebody. Any other is it, unless it is somebody you once failed to reach (people.js)
  const PRO = { b_witch: 'she', b_moth: 'she', b_isolde: 'she', r_widow: 'she', nan: 'she', ada: 'she', leech: 'she', buoy: 'she', archer: 'he', acolyte: 'he', whaler: 'he', brute: 'he', wisp: 'he', stoker: 'he', lamplighter: 'he', potter: 'he', b_tide: 'it', b_wheel: 'it', b_council: 'they', r_twins: 'they' },
    PROW = { he: ['he', 'him', 'his'], she: ['she', 'her', 'her'], it: ['it', 'it', 'its'], they: ['they', 'them', 'their'] },
    pro = u => {
      const f = u.carry?.folk && typeof PEOPLE !== 'undefined' && PEOPLE.by[u.carry.folk],
        [he, him, his] = PROW[f ? (f.g === 'him' ? 'he' : 'she') : PRO[u.k] || (u.boss || u.run || FT.D(u)?.rival || HIRES[u.k] ? 'he' : 'it')],
        many = he === 'they';
      return { he, him, his, He: uCap(he), s: many ? '' : 's', has: many ? 'have' : 'has', is: many ? 'are' : 'is' };
    };
  const words = t =>
    esc_(t)
      .replace(/\b(Guard|Might|Burn|Poison|Bleed|Chill|Shock|Exposed|Weakened|Weaken)\b/g, '<b class="w">$1</b>')
      .replace(/(\d+)/g, '<b>$1</b>');
  // under the board each of those words is a button that says what it means (uTip in word.js)
  const kwB = (k, t = WORDS[k].n) => `<button class="bare g-kwb w-${k}" data-a="kw" data-v="${k}">${t}</button>`,
    told = t => words(t).replace(/<b class="w">(\w+)<\/b>/g, (m, n) => (k => (k ? kwB(k, n) : m))(n === 'Weaken' ? 'weak' : Object.keys(WORDS).find(k => WORDS[k].n === n)));
  // the eye at the top: half shut, simple; open, detailed
  const EYE = ['M2 11.500h20c-4.500 7.500-15.500 7.500-20 0zM8.700 11.500a3.300 3.300 0 0 0 6.600 0', 'M2 12c4.500-7 15.500-7 20 0-4.500 7-15.500 7-20 0zM12 8.700a3.300 3.300 0 1 1-.01 0z'].map(uSvg);
  const IC10 = { undo: 'M9 7H4V2M4.500 7a8.500 8.500 0 1 1-1 7', menu: 'M4 6h16M4 12h16M4 18h16', pin: 'M8 3h8l-1 7 3 4H6l3-4zM12 14v7' };
  // ---------- the parts of the screen. Made once, in here, so that nothing else depends on how they lie ----------
  function build() {
    if (E) return;
    const f = gid('fight');
    let cv = gid('cv');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'cv';
    }
    f.innerHTML = `<div class="g-scene"></div><header class="g-top"><button class="bare g-b g-menu" data-g="menu" aria-label="Menu">${uSvg(IC10.menu)}</button><div class="g-name"><b></b><span></span></div><div class="g-cmd"></div><div class="g-way" aria-hidden="true"></div><button class="bare g-b g-pack" data-g="pack" hidden></button><button class="bare g-b g-eye" data-g="fig" hidden></button><button class="bare g-b g-spd" data-g="speed" aria-label="Speed"></button></header>
<div id="fld" class="g-board"></div><div class="g-info" role="status" aria-live="polite"></div><div class="g-dob"></div><div class="g-hand" aria-label="Your hand"></div><div class="g-place" hidden></div>
<footer class="g-foot"><div class="g-orb g-life" role="img"><canvas></canvas><b></b><em></em></div><button class="bare g-b g-fl" data-g="drink"></button><button class="bare g-b g-undo" data-g="undo" aria-label="Undo">${uSvg(IC10.undo)}<small>Undo</small></button><button class="bare g-b g-end" data-g="end"></button><div class="g-orb g-breath" role="img"><canvas></canvas><b></b><em></em></div></footer><div class="g-word" role="status" hidden></div><div class="g-ask" hidden></div>`;
    q('.g-scene', f).append(cv);
    E = { f, cv, fld: gid('fld') };
    for (const k of ['name', 'cmd', 'place', 'way', 'spd', 'info', 'dob', 'hand', 'life', 'fl', 'undo', 'end', 'breath', 'ask', 'foot', 'menu', 'word', 'pack', 'eye']) E[k] = q('.g-' + k, f);
    OL = new UOrb(E.life, 'liq_life', '#ff9d86', '#5a0f12');
    OM = new UOrb(E.breath, 'liq_mana', '#a9f0e6', '#0c3a40');
    f.addEventListener('click', e => {
      const b = e.target.closest('[data-g]');
      if (!b) return;
      A.pt = e.detail ? [e.clientX, e.clientY] : midOf(b);
      finger(b.dataset.g, b);
      A.pt = null;
    });
    // a dark button lets the finger through (fight.css), so that it can say why it is dark
    f.addEventListener('pointerdown', e => {
      if (e.button > 0 || !E.ask.hidden || !C || S.over) return;
      const b = [...f.querySelectorAll('.g-b:disabled')].find(b => {
        const r = b.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (!b) return;
      if (A.busy) F.hurry();
      word(dull(b), [e.clientX, e.clientY]);
    });
    E.fld.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      e.preventDefault();
      touch(e.clientX, e.clientY);
    });
    E.fld.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' && !drag) hover(e.clientX, e.clientY);
    });
    E.hand.addEventListener('pointerdown', grab);
    // a mouse opens a short card by resting on it
    for (const t of ['pointerover', 'pointerleave'])
      E.hand.addEventListener(t, e => {
        const u = t === 'pointerover' ? +e.target.closest('.g-card:not(.gone)')?.dataset.u || 0 : 0;
        if (e.pointerType !== 'mouse' || A.over === u) return;
        A.over = u;
        if (!drag && !A.busy && C) hand();
      });
    addEventListener('pointermove', pull);
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    addEventListener('keydown', keys);
    new ResizeObserver(() => {
      if (!f.hidden && C) {
        shape();
        F?.size();
        hand(1);
      }
    }).observe(f);
  }
  // three ways to lie: tall (a phone, a tablet upright), side (nearly square: cards beside the board), wide. A phone on its side is wide too, and short
  const shape = () => {
    const r = E.f.getBoundingClientRect(),
      k = r.width / Math.max(1, r.height),
      low = r.height < 480 && k > 1.6,
      m = (r.width >= 1000 && k > 1.15) || low ? 'wide' : k > 0.82 ? 'side' : 'tall';
    E.f.classList.toggle('g-short', low);
    for (const c of ['wide', 'side', 'tall']) E.f.classList.toggle('g-' + c, c === m);
    A.mode = m;
  };
  // ---------- what the field is told ----------
  const artOf = u =>
    u.id === 'me' ? 'h_' + S.K.cls : u.side === 'foe' ? u.k : u.k === 'rod' || u.k === 'decoy' ? 'c_' + u.k : u.dead ? 'm_' + u.k : 'c_' + HIRES[u.k].art;
  const poseOf = u => {
    const b = u.int;
    return !b || u.slp || u.side !== 'foe' ? null : FT.froze(u) ? null : b.k === 'shell' ? 'shell' : b.k === 'shot' ? 'aim' : !b.go && b.d ? 'wind' : null;
  };
  const folk_ = (f, ...a) => (typeof FOLK === 'undefined' ? null : FOLK[f](...a)); // somebody in danger, and what a leader wears: folk.js
  // companies (12.0): the order a captain has given, while he lies asleep already; what his purse is worth; the name of a company
  const orderOf = u => (u.cap ? S.cmds?.find(o => o.id === u.id)?.k || S.w.packs[u.pk]?.order || '' : ''),
    /* a boss's room and the wreck, the runner and the winch have only a key in place of a name; an older saved fight still carries it */ coOf = L => (n => (n && !/^(boss|strip|run|hold)$/.test(n) && L.every(e => e.pk === L[0].pk) ? n : ''))(L.length && S.w.packs[L[0].pk]?.name),
    purseT = e => (e.purse ? `${uCap(pro(e).he)} carr${pro(e).s ? 'ies' : 'y'} ${e.purse} salt, and ${Math.round(e.purse * T10.purse)} while at least half of the company stands.` : '');
  const unitOf = u => ({
    id: u.id,
    ty: artOf(u),
    n: nm(u),
    wear: folk_('wear', u),
    y: u.y,
    c: u.c,
    s: u.s,
    hp: Math.max(0, u.hp),
    max: u.max,
    g: u.g,
    foot: u.foot || 0,
    foot0: u.foot != null ? (u.foot || 0) + (u.ways || []).length : 0,
    st: { ...u.st },
    f: u.f,
    r: u.r || 0,
    slp: u.slp ? 1 : 0,
    boss: u.boss ? 1 : 0,
    ally: u.side === 'us' ? 1 : 0,
    me: u.id === 'me' ? 1 : 0,
    thing: u.thing || u.prop ? 1 : 0,
    prop: u.prop ? 1 : 0,
    fuse: u.lit ? 1 : 0,
    cap: u.cap ? ORDERS[orderOf(u)]?.ic || '' : null,
    tag: u.cap ? 'Captain' : u.run ? 'Runner' : '',
    chg: u.boss && u.int?.n === 1 && !u.int.go && u.int.d ? 1 : 0,
    tr: u.tr === 'warded' && u.wd ? '' : u.tr || '',
    pose: poseOf(u)
  });
  // a map without a boss: how what it asks for stands (aims.js), once its place is reached. P: what is being looked at, or the turn as it is
  const aimOn = () => !!S.aim && AIMS.ok(S.aim.k) && (!!S.ps[0] || Math.min(...(S.aim.at || [S.aim]).map(p => p.y)) >= S.top),
    goalOf = () => (aimOn() ? { ...S.aim, of: AIMS.look(S)?.of ?? 1, left: AIMS.look(S)?.left } : null),
    aimT_ = P => {
      const q = AIMS.look(S, P);
      if (!q) return null;
      q.tag = q.k === 'run' ? (q.st === 'last' ? 'Last turn' : q.left ? `${q.left} turns` : '') : q.k === 'hold' ? { on: 'Turns', jam: 'Blocked', off: 'Stand next to it' }[q.st] : q.near || q.st === 'on' ? '' : 'Stand here';
      return q;
    },
    jamT = q => uList_([...new Set((q?.ids || []).map(byId).filter(Boolean).map(nm))]),
    uList_ = L => (L.length > 2 ? `${L.slice(0, 2).join(', ')} and others` : L.join(' and ')),
    aimSay = P => AIMS.say(S, P, jamT(AIMS.look(S, P)));
  const unitsOf = () => [S.me, ...S.pals, ...S.foes].filter(u => u.hp > 0 && (S.w.open ? FT.on(S, u.y, u.c) : u.y >= S.top - 2 && u.y < S.top + S.w.rows)).map(unitOf),
    view = () => ({ units: unitsOf(), top: S.top, left: S.col, fire: { ...S.fire }, traps: (S.traps || []).map(q => q.k), soul: folk_('soul', C), aim: goalOf() }),
    byId = id => (id === 'me' ? S.me : S.pals.find(p => p.id === id) || S.foes.find(e => e.id === id));
  // the rules' events as they are, with what the field cannot know from them alone
  // what the picture is told about a thing won: its name, what it does for you, its pictures, its worth (r) and how great the moment is (z, 6_take.js)
  const lootT = w => {
    if (w.k === 'salt') return { s: 'Salt', n: w.n, z: 1, ks: ['item/x_salt'] };
    if (w.k === 'item') {
      const L = GEAR.lines(w.it, S.K.s),
        r = w.it.r;
      return { s: GEAR.itemName(w.it), sub: (r > 2 && L[1]) || L[0] || '', r, z: r > 2 ? 4 : r > 1 ? 3 : 2, ks: typeof uArtList === 'function' ? uArtList(w.it) : [] };
    }
    if (w.k === 'ember') return { s: `${w.n > 1 ? w.n + ' x ' : ''}${GEAR.EMBER[w.c]?.n || 'An ember'}`, sub: 'For your gear, at Home', r: 2, z: 2, ks: ['item/cur_' + w.c] };
    if (w.k === 'rig' && !w.r) return { s: 'A rig', sub: 'You choose it, one of three, when you are home', r: 2, z: 2, ks: ['item/cur_radiant'] };
    if (w.k === 'rig' && w.r) return { s: RIGS[w.r].n, sub: RIGS[w.r].d, r: 2, z: 3, ks: ['sup/' + RIGS[w.r].ic] };
    if (w.k === 'chart' && w.c) return { s: EG.chartName(w.c), sub: `A chart, tier ${w.c.t}`, r: Math.min(2, w.c.r || 0), z: 2, ks: ['item/cur_chart'] };
    return { s: uCap(String(w.n && isNaN(w.n) ? w.n : w.k)), sub: w.k === 'chart' ? 'A new map to set out for' : '', r: 1, z: 2, ks: ['item/cur_' + (w.k === 'chart' ? 'chart' : 'radiant')] };
  };
  // what is made of a thing won (worth.js). Held up: Named, Kept and the first find of a character's life, which teaches what a find is. Everything else goes into the pack while the fight goes on, and is told in the slim line (prize.js)
  const weigh = (e, won) => {
    const w = e.what;
    Object.assign(e, lootT(w));
    if (w.k === 'salt' || typeof uPack === 'undefined') return;
    const same = uHunt.same(w, won); /* what he hunted for: it is held up by itself in a moment (hunt.js) */
    const q = uPack.rank(C, w);
    e.stage = !same && w.k === 'item' && (w.it.r > 2 || once_('find', h.st?.maps > 2)) ? 1 : 0;
    e.pack = !e.stage;
    e.quiet = same;
    e.up = same || q.up;
    e.z = e.stage ? (w.it.r > 2 ? 4 : 3) : e.up ? 3 : 2;
    e.sub = q.say || '';
    e.tiny = q.tiny;
    A.air++;
  };
  function drain() {
    S = C.S;
    let L = S.ev.splice(0);
    if (L.some(e => e.t === 'die' && e.id?.[0] === 'e')) A.fell = 1;
    {
      const l = typeof FIRST !== 'undefined' && FIRST.saw(C, L);
      if (l) A.did = l;
    }
    const rm = L.findLastIndex(e => e.t === 'room');
    /* another room: the picture begins again, and what came before it has been seen */ if (rm >= 0) {
      L = L.slice(rm + 1).filter(e => e.t === 'plan' || e.t === 'wake');
      scene();
      slots = [];
    }
    const won = L.find(e => e.t === 'hunt' && e.won)?.won;
    {
      /* the life a beaten company gives back: the last there is before it is quiet */ const q = S.w.mend ? L.findIndex(e => e.t === 'quiet') : -1,
        m = q < 0 ? null : L.slice(0, q).findLast(e => e.t === 'heal' && e.id === 'me');
      if (m && (m.n === Math.round(S.me.max * S.w.mend) || S.me.hp >= S.me.max)) m.mend = 1;
    }
    for (const e of L) {
      folk_('ev', e, C);
      if (e.t === 'spawn') {
        const u = byId(e.id);
        if (u) {
          e.u = unitOf(u);
          if (e.how !== 'split' && e.how !== 'rise') e.u.hp = u.max;
        }
      } else if (e.t === 'pack') e.units = S.foes.filter(x => x.pk === e.i && (!S.w.open || FT.on(S, x.y, x.c))).map(unitOf);
      else if (e.t === 'scroll' && S.w.open) e.units = S.foes.filter(x => x.slp && x.hp > 0 && FT.on(S, x.y, x.c)).map(unitOf);
      else if (e.t === 'things') e.L = thingsOf();
      else if (e.t === 'note') notes.push(e);
      else if (e.t === 'first') notes.push({ n: e.prize ? `${uCap(e.n)}, the first time` : uCap(e.n), s: `${e.prize ? uCap(e.prize) + '. ' : ''}${e.line.replace(/\.$/, '')}`, b: e.prize ? uCap(e.prize) : '' });
      else if (e.t === 'wake' && S.w.open && uHunt.met(C, e)) Object.assign(e, { n: uHunt.met(C, e) }, ORDERS[e.order] ? { on: ORDERS[e.order].n, os: orderText(e.order, S), ic: ORDERS[e.order].ic } : {});
      else if (e.t === 'wake' && (ORDERS[e.order] || e.way)) Object.assign(e, ORDERS[e.order] ? { on: ORDERS[e.order].n, os: orderText(e.order, S), ic: ORDERS[e.order].ic } : {});
      else if (e.t === 'wake' && e.pk === 0 && S.aim && AIMS.ok(S.aim.k)) Object.assign(e, (q => ({ n: q.n, on: q.how, os: q.do, ic: 'blade' }))(AIMS.INFO[S.aim.k]));
      else if (e.t === 'broke') e.on = ORDERS[e.k].n;
      else if (e.t === 'act' || e.t === 'told') Object.assign(e, { on: ORDERS[e.k].n, os: orderText(e.k, S), ic: ORDERS[e.k].ic });
      else if (e.t === 'turnto') e.f = byId(e.id)?.f;
      else if (e.t === 'loot') weigh(e, won);
      else if (e.t === 'floor' && e.gift?.k === 'power') e.ks = ['skill/' + RULES[e.gift.id].art];
    }
    uSig.drained(L);
    F.show({});
    A.busy = true;
    A.hov = null;
    F.send([...L, { t: 'rest', w: view() }]);
    E.f.classList.add('g-busy');
    uHtml(E.info, '');
    hud();
  }
  // ---------- everything worked out ahead, put over the field ----------
  const placed = b => ['cross', 'net', 'slam', 'drop', 'pot'].includes(b.k),
    // how things will stand when he strikes: what Burn, smoke and the rest leave on him and on you before that, as the rules played it. So a square, a sign and the total say one figure
    asHe = e => {
      const P = now_(),
        L = P?.N.ev || [];
      if (!e?.id || !L.length) return [S, e, S.me];
      const i = L.findIndex(x => x.t === 'turn' || (x.t === 'hit' && x.by === e.id) || (x.t === 'blow' && x.id === e.id) || (x.t === 'die' && x.id === e.id)),
        q = { ...e, st: { ...e.st } },
        m = { ...S.me, st: { ...S.me.st } };
      for (const x of i < 0 ? [] : L.slice(0, i)) {
        const u = x.id === e.id ? q : x.id === 'me' ? m : null;
        if (u && x.t === 'st') u.st[x.k] = (u.st[x.k] || 0) + x.n;
        else if (u && x.t === 'out') delete u.st.burn;
      }
      return [S, q, m];
    },
    amt = (e, d) => FT.amount(...asHe(e), d)[0],
    signK = b => ({ shot: 'bow', light: 'help', howl: 'help', mend: 'mend', call: 'call', shell: 'shell', pull: 'pull' })[b.k] || (b.go ? 'blade' : 'slam');
  // Every blow has an owner you can see: a sign over whoever makes it (what he does, for how much, what comes with it) and a thread from him to whom it finds.
  // The figures are the blows as the rules played them, so those that find you add up to what your own square says.
  const VERB = {
      jab: 'Strikes',
      lunge: 'Springs',
      arc: 'Swings',
      shot: 'Shoots',
      claw: 'Claws',
      roll: 'Rolls',
      burst: 'Bursts',
      cross: 'Curses',
      net: 'Nets',
      slam: 'Slams',
      drop: 'Drops',
      pot: 'Pots',
      ring: 'All round',
      outer: 'Far ground',
      rows: 'Rows',
      cols: 'Columns',
      oars: 'Oars',
      comb: 'Blades',
      broad: 'Charges',
      pull: 'Drags',
      light: 'Gives Might',
      howl: 'Might to all',
      mend: 'Heals',
      shell: 'Guards',
      call: 'Calls'
    },
    EVERY = ['ring', 'outer', 'rows', 'cols', 'oars', 'comb', 'broad'];
  const withIt = (e, b) =>
    [
      ...Object.entries(b.fx || {}).map(([k, n]) => `${n} ${WORDS[k].n}`),
      b.k !== 'pull' && b.pull ? `drags you ${b.pull}` : '',
      b.cage ? `${b.cage} card${b.cage > 1 ? 's' : ''} less` : '',
      FT.D(e).latch ? 'heals by it' : ''
    ]
      .filter(Boolean)
      .join(', ');
  // the one word a blow leaves on you that is worth a mark beside its figure
  const leaves = (e, b) => Object.keys(b.fx || {})[0] || (b.k !== 'pull' && b.pull ? 'pull' : b.cage ? 'cage' : FT.D(e).latch ? 'latch' : '');
  function signs(P, I, B = S) {
    const amt = (e, d) => {
      const q = B === S ? e : B.foes.find(x => x.id === e.id) || e;
      return B === S ? FT.amount(...asHe(e), d)[0] : FT.amount(B, q, B.me, d)[0];
    }; // while a card is looked at, B is how things would stand after it: Burn or Weakened it adds counts already
    const o = new Map();
    I.links = [];
    if (!P) return o;
    const own = new Map();
    for (const x of P.N.ev)
      if (x.t === 'turn') break;
      else if (x.t === 'hit' && x.id !== x.by && x.id[0] === 'e' && x.by?.[0] === 'e') own.set(x.by, x.id);
    for (const e of FT.awake(S)) {
      const b = e.int;
      const fell = P.fell.includes(e.id);
      if (!b || ((FT.froze(e) || FT.calm(S)) && fell)) {
        if (fell) o.set(e.id, { k: 'skull', v: 'Dies', good: 1, m: 1 });
        continue;
      }
      if (FT.froze(e)) {
        o.set(e.id, { k: 'ice', v: 'Frozen', good: 1 });
        continue;
      }
      if (FT.calm(S)) {
        o.set(e.id, { k: 'wind', v: 'Waits', good: 1 });
        continue;
      }
      const k = signK(b),
        v = VERB[b.k] || 'Hits',
        L = P.hits.filter(h => h.by === e.id),
        mine = L.filter(h => h.id === 'me'),
        pal = !mine.length && L[0],
        x = withIt(e, b),
        late = b.d && !b.go && b.n > 1;
      // what stands over him: his figure if he hits you or yours, one mark if he does something else that matters, and nothing at all if he does not. v and x are only read when he is touched
      if (mine.length) {
        const n = mine.reduce((a, h) => a + h.d, 0);
        /* what Guard stops whole leaves nothing: a sore then has a hollow mark, any other word none */ const w = leaves(e, b),
          kept = !mine.some(h => h.d > h.g);
        o.set(e.id, { k, v, n, x: fell && b.k !== 'burst' ? 'then dies' : x, w: WORDS[w] && kept && !SORE[w] ? '' : w, kept: kept ? 1 : 0, to: 'me', sk: fell });
        I.links.push({ a: e.id, b: 'me', c: 'me', w: P.N.ev.some(x => x.t === 'move' && x.id === e.id && x.how === 'walk') });
      } else if (pal) {
        const p = byId(pal.id) || P.N?.pals?.find(p => p.id === pal.id) || { id: pal.id, side: 'us', n: 'Your hand' };
        /* a hand a tried card would call is not on the ground yet */ o.set(e.id, {
          k,
          v: `${v} ${nm(p)}`,
          n: L.filter(h => h.id === pal.id).reduce((a, h) => a + h.d, 0),
          to: 'pal',
          at: pal.id,
          sk: fell
        });
        I.links.push({ a: e.id, b: pal.id, c: 'pal' });
      } else if (fell && b.k !== 'burst') o.set(e.id, { k: 'skull', v: diesT(e, P)?.first ? 'Dies first' : 'Dies', good: 1, m: 1 });
      else if (own.has(e.id)) {
        o.set(e.id, { k, v: 'Hits his own', good: 1 });
        I.links.push({ a: e.id, b: own.get(e.id), c: 'own' });
      } else if (late) {
        o.set(e.id, { k: 'wind', v: `${v} ${amt(e, b.d)}`, x: `in ${b.n} turns`, tn: b.n, late: 1, m: 1 });
        if (placed(b)) {
          const t = FT.prey(S, e);
          I.links.push({ a: e.id, b: t.id, c: 'late' });
        }
      } else if (b.go) o.set(e.id, { k, v: 'Can\u2019t reach', idle: 1, m: 1 });
      else if (b.d) {
        o.set(e.id, { k, v: `${v} ${amt(e, b.d)}`, x, idle: 1, m: 1 });
        if (!EVERY.includes(b.k) && b.k !== 'pull') {
          const c = FT.blowCells(S, e),
            q = c.length && (e.int.at || c[Math.floor(c.length / 2)]);
          if (q) I.links.push({ a: e.id, at: q, c: 'off' });
        }
      } else {
        const fx =
          b.k === 'light' || b.k === 'howl'
            ? `+${b.might}`
            : b.k === 'mend'
              ? `${b.heal}`
              : b.call
                ? `${b.call[1]} ${pl(b.call[1], FOES[b.call[0]].n)}`
                : b.guard
                  ? `${b.guard}`
                  : '';
        o.set(e.id, { k: b.call ? 'call' : k, v: `${b.call ? 'Calls' : v} ${fx}`.trim(), x: b.n > 1 ? `in ${b.n} turns` : '', help: 1, m: 1 });
      }
    }
    // a keg that goes off when the turn ends says so, and whom it takes with it
    for (const e of S.foes)
      if (e.prop && e.hp > 0 && P.fell.includes(e.id)) {
        const n = P.hits.filter(h => h.by === e.id && h.id === 'me').reduce((a, h) => a + h.d, 0);
        o.set(e.id, { k: 'burn', v: 'Goes off', m: 1, ...(n ? { n, to: 'me', w: 'burn' } : { off: 1 }) });
        if (n) I.links.push({ a: e.id, b: 'me', c: 'me' });
      }
    // a rod, a decoy or one of yours who will not be there after it
    if (P.N.over !== 'won') for (const p of S.pals) if (p.hp > 0 && P.fell.includes(p.id)) o.set(p.id, { k: 'skull', v: p.thing ? 'Breaks' : 'Falls', to: 'pal', m: 1, warn: !p.thing && !p.dead });
    I.mine = mineOf(P);
    return o;
  }
  // those who hit you as things stand (P) and would not after what is looked at (Q, with o its signs): what they would have done, struck out
  const missing = (P, Q, o, I) => {
    if (!P || !Q) return;
    const by = R => new Set(R.hits.filter(h => h.id === 'me' && h.by[0] === 'e').map(h => h.by)),
      now = by(P),
      then = by(Q);
    for (const id of now)
      if (!then.has(id) && byId(id) && !/^(skull|ice)$/.test(o.get(id)?.k)) o.set(id, { k: 'blade', v: 'Misses', n: P.hits.filter(h => h.id === 'me' && h.by === id).reduce((a, h) => a + h.d, 0), miss: 1, m: 1 }), I.links.push({ a: id, b: 'me', c: 'cut' }); /* his line lies cut */
  };
  // the way each of them walks before he strikes, in the turn as it was played
  const tracks = (P, ids) => {
    const o = new Map();
    let on = 0;
    for (const x of P?.N.ev || []) {
      if (x.t === 'turn') break;
      if (x.t === 'theirs') on = 1;
      if (!on || x.t !== 'move' || x.how !== 'walk' || !ids.includes(x.id)) continue;
      const e = byId(x.id);
      if (e) (o.get(x.id) || o.set(x.id, [[e.y, e.c]]).get(x.id)).push([x.y, x.c]);
    }
    return [...o.values()];
  };
  // he falls when the turn ends: of what, and before his blow or after it
  const diesT = (e, P = now_()) => {
    const L = P?.N.ev || [],
      i = P?.fell.includes(e.id) ? L.findIndex(x => x.t === 'die' && x.id === e.id) : -1;
    if (i < 0) return null;
    const b = L.findIndex(x => x.t === 'blow' && x.id === e.id),
      w = L.slice(0, i).findLast(x => x.id === e.id && (x.t === 'tick' || x.t === 'hit')),
      p = pro(e);
    return { first: FT.diesBefore ? FT.diesBefore(S, e.id, P) : b < 0 || b > i, s: `${b >= 0 && b < i ? `Strike${p.s}, then fall${p.s}` : `Fall${p.s} before ${p.he} strike${p.s}`}${w?.t === 'tick' && WORDS[w.k] ? `: ${WORDS[w.k].n} kills ${p.him}` : ''}.` };
  };
  const mineOf = (P, g0 = S.me.g) => {
    const L = P.hits.filter(h => h.id === 'me');
    return { hit: L.reduce((a, h) => a + h.d, 0), g: L.reduce((a, h) => a + h.g, 0), g0, lose: P.me, dead: P.dead, sore: P.dead || P.won ? {} : FT.leaves(P.N, P.N.ev) };
  };
  // caught between: whoever strikes you with a friend straight across from him, as they will stand when he does. The rules played it (P), here it is only read again. B: how things stand before that turn
  const pins = (P, B = S) => {
    const o = [];
    if (!P || S.quiet) return o;
    const M = new Map(B.foes.map(e => [e.id, { ...e }])),
      m = { ...B.me };
    for (const x of P.N.ev) {
      if (x.t === 'turn') break;
      const u = x.id === 'me' ? m : M.get(x.id);
      if (x.t === 'move' && u) [u.y, u.c] = [x.y, x.c];
      else if (x.t === 'die') M.delete(x.id);
      else if (x.t === 'hit' && x.id === 'me' && !x.burst && M.has(x.by)) {
        const e = M.get(x.by),
          q = FT.pinch({ ...B, me: m, foes: [...M.values()] }, e, m);
        if (!q || o.some(p => p.ids.includes(e.id) && p.ids.includes(q.id))) continue;
        const a = FT.cellsOf(e).find(p => FT.cellsOf(q).some(r => r[0] === 2 * m.y - p[0] && r[1] === 2 * m.c - p[1]));
        if (a) o.push({ ids: [e.id, q.id], at: [a, [2 * m.y - a[0], 2 * m.c - a[1]]] });
      }
    }
    return o;
  };
  // the one you hired falls when the turn ends: who, and of what. P: the turn as it was played
  const handsIn = P => (!P || P.N.over === 'won' ? [] : S.pals.filter(p => p.hp > 0 && !p.thing && !p.dead && P.fell.includes(p.id))),
    handT = P =>
      handsIn(P)
        .map(p => {
          const L = [...new Set(P.hits.filter(x => x.id === p.id && x.d > 0).map(x => byId(x.by)).filter(Boolean))],
            of = L.map(e => (e.prop ? 'a keg' : (named(e) ? nm(e).replace(/^The /, 'the ') : 'the ' + nm(e)) + (e.int?.d && !e.int.go && VERB[e.int.k] ? ` (${VERB[e.int.k].toLowerCase()})` : '')));
          return `<b class="red">${esc_(nm(p))} falls if you end the turn${of.length ? `, to ${esc_(of.slice(0, 2).join(' and '))}` : ''}.</b> `;
        })
        .join('');
  const pinT = p => `Caught between ${p.ids.map(i => nm(byId(i) || now_()?.N.foes.find(e => e.id === i))).join(' and ')}: a blow with a friend across from it hits half as hard again.`;
  // ---------- the ground answers: every square you may step to, and what you would lose there if you then ended the turn (FT.stand, played on a copy). Worked out a few at a time between pictures, and kept for as long as nothing changes. Why it looks as it does: studio/twelve/READING.md ----------
  // { L: [{ y, c, cost, own, k: safe | hurt | fall, n }], done, ok: it may be shown }
  const groundOf = (B, key, after) => {
    const kept = (A.grs ??= []).find(g => g.key === key && g.C === C);
    if (kept) return kept;
    const L = [{ y: B.me.y, c: B.me.c, cost: 0, own: 1 }, ...Object.values(FT.steps(B)).filter(p => !FT.at(B, p.y, p.c)?.thing).map(p => ({ y: p.y, c: p.c, cost: p.cost }))],
      g = { key, C, B, L, after, i: 0, t: performance.now(), done: 0, ok: 0 };
    A.grs.unshift(g);
    A.grs.length = Math.min(A.grs.length, 12);
    groundGo(g, 22);
    return g;
  };
  const groundGo = (g, ms) => {
    const t = performance.now();
    while (g.i < g.L.length && performance.now() - t < ms) {
      const q = g.L[g.i++],
        x = FT.stand(g.B, q.y, q.c);
      q.k = !x ? '' : x.dead ? 'fall' : x.me > 0 ? 'hurt' : 'safe';
      q.n = Math.max(0, x?.me || 0);
      q.sore = x?.sore ? Object.keys(x.sore) : [];
      if (!q.cost && !q.own) {
        // no breath, but the way there costs life: he bleeds, or it burns
        const N = FT.copy(g.B);
        FT.step(N, q.y, q.c);
        q.w = Math.max(0, g.B.me.hp - Math.max(0, N.me.hp));
      }
    }
    if (g.i >= g.L.length) g.done = g.ok = 1;
  };
  // the rest of it, a few milliseconds a picture. If a slow phone takes longer, the ground is shown by who can reach it (FT.threat) until the figures are there
  let grT = 0;
  const groundOn = () => {
    grT = 0;
    const g = A.I?.ground;
    if (!g || g.done || g.C !== C || A.ended) return;
    if (!A.busy) {
      groundGo(g, 7);
      if (!g.ok && performance.now() - g.t > 140) {
        const T = FT.threat(g.B);
        for (const q of g.L) if (!q.k) q.k = (x => (x?.strike.length || x?.slam.length ? 'hurt' : 'safe'))(T[FT.key(S, q.y, q.c)]);
        g.ok = 1;
        F.ground_();
      }
      if (g.done) {
        F.ground_();
        if (typeof FIRST !== 'undefined' && !C.P) FIRST.tick(C); /* what she says of the ground had to wait until it was known */
      }
    }
    if (!g.done) grT = requestAnimationFrame(groundOn);
  };
  const figs = () => DBS().fig ?? (typeof h === 'undefined' || (h?.st?.maps ?? 9) >= 6); /* detailed or simple: the eye at the top. Simple on the first six maps until it is touched */
  // red squares, and in each patch of them one square to put the figure on: an empty one near you if there is one
  function reds() {
    const gone_ = (now_()?.fell || []).filter(id => S.foes.find(e => e.id === id)?.int?.k !== 'burst'),
      D = FT.danger({ ...S, foes: S.foes.filter(e => !gone_.includes(e.id)).map(e => (e.hp > 0 && !e.slp && e.int?.d && !e.int.go ? asHe(e)[1] : e)) }),
      o = [],
      seen = new Set();
    for (const k in D) {
      const y = Math.floor(k / S.w.w),
        c = k % S.w.w;
      if (y >= S.top && y < S.top + S.w.rows) o.push({ y, c, d: D[k].d, soon: D[k].soon, tn: Math.max(2, Math.min(...D[k].by.map(i => byId(i)?.int?.n || 0).filter(n => n > 1), 9) % 9) /* in how many turns: a Stoker takes three */ });
    }
    /* your own square says what was played */ const mine = o.find(p => p.y === S.me.y && p.c === S.me.c && p.d),
      sl = (now_()?.hits || []).filter(h => h.id === 'me' && (e => e?.int?.d && !e.int.go)(byId(h.by))).reduce((a, h) => a + h.d, 0);
    if (mine && sl && mine.d !== sl) {
      const was = mine.d;
      for (const p of o) if (p.d === was) p.d = sl;
    }
    for (const p of o) {
      if (seen.has(p)) continue;
      const G = [p];
      seen.add(p);
      for (let i = 0; i < G.length; i++)
        for (const r of o)
          if (!seen.has(r) && r.d === G[i].d && r.soon === G[i].soon && Math.abs(r.y - G[i].y) + Math.abs(r.c - G[i].c) === 1) {
            seen.add(r);
            G.push(r);
          }
      const v = r =>
        (FT.at(S, r.y, r.c) ? 50 : 0) +
        (r.y + 1 < S.top + S.w.rows && FT.at(S, r.y + 1, r.c) ? 20 : 0) +
        Math.abs(r.y - S.me.y) +
        Math.abs(r.c - S.me.c) +
        (r.y === S.me.y + 1 && Math.abs(r.c - S.me.c) < 2 ? (r.c === S.me.c ? 60 : 25) : 0);
      const b = G.sort((a, b) => v(a) - v(b))[0];
      for (const r of G) r.of = b; /* the square its figure would stand on */
      const u = FT.at(S, b.y, b.c);
      /* a body on the square below stands before the ground of this one too */ if (u !== S.me) b.n = u ? 2 : (b.up = b.y + 1 < S.top + S.w.rows && FT.at(S, b.y + 1, b.c) ? 1 : 0) ? 2 : 1;
    }
    return o;
  }
  // a card of the hand that would hit harder from behind, and can be paid for
  const hitsFrom = j => {
    const c = FT.card(S, S.hand[j]);
    return !!(c.v || c.by) && c.aim !== 'pal' && FT.cost(S, S.hand[j]) <= S.breath;
  };
  // the squares behind somebody. A boss's two far corners count as well, and they are the ones you can get to: all four are marked
  const backs = e => {
    const [a, b] = e.f;
    if (e.s === 2) return FT.box(S, e.y, e.c, 2).filter(([y, c]) => FT.gap(e, { y, c, s: 1 }) === 1 && FT.side(e, y, c) < 0 && !FT.wall(S, y, c));
    return FT.cellsOf(e)
      .map(p => [p[0] - a, p[1] - b])
      .filter(p => !FT.cellsOf(e).some(r => r[0] === p[0] && r[1] === p[1]) && FT.on(S, ...p) && !FT.wall(S, ...p));
  };
  const planOf = (p, O) => {
    const N = O ? { ...S, order: { pal: p.id, ...O } } : S,
      r = FT.palPlan(N, p);
    if (!r) return null;
    const t = r.id && S.foes.find(e => e.id === r.id);
    return { path: [[p.y, p.c], ...(r.path || [])], at: t ? FT.mid(t) : null, id: r.id, y: r.y, c: r.c };
  };
  const cardI = u => S.hand.findIndex(k => k.u === u),
    selI = () => (A.sel?.t === 'card' ? cardI(A.sel.u) : -1),
    same = (a, b) => a && b && (a.dir ? b.dir && a.dir[0] === b.dir[0] && a.dir[1] === b.dir[1] : a.id ? a.id === b.id : a.y === b.y && a.c === b.c);
  const pvOf = (L, B) => {
    const o = new Map();
    for (const x of L) o.set(x.id, { ...(b => ({ x: b?.n || 0, xw: b?.w || '' }))(x.x || B?.get(x.id)), d: x.d, dead: x.dead && x.id !== 'me', foot: x.foot, st: x.st, y: x.y, c: x.c, g: x.side === 'us' && x.st.guard > 0 ? x.st.guard : 0 });
    return o;
  };
  // the card in your hand on a copy: who loses what, and what ending the turn would cost after it
  const lookAt = (i, a) => {
    const N = FT.copy(S);
    N.ev = [];
    FT.play(N, i, a);
    return { L: FT.diff(S, N), N, then: N.over || N.quiet ? null : ahead_(N.seen === S.seen ? N : { ...N, hand: N.hand.filter(k => S.hand.some(o => o.u === k.u)) }), back: backsOf(N, i) };
  };
  // whom a card already played on N has hit from behind, and how many times over that counts
  const backsOf = (N, i) => {
    const n = backX(i),
      c = S.hand[i] && FT.card(S, S.hand[i]),
      o = new Map();
    for (const x of N.ev) {
      if (x.t !== 'hit' || x.by !== 'me' || !x.back || o.has(x.id)) continue;
      const e = byId(x.id);
      if (!e) continue;
      /* it may count as from behind though he faces you now: then the reason is said */ const w = e.slp ? 'asleep' : x.ty === 'light' && FT.has(S, 'arc') && !c?.fresh && N.ev.some(q => q.t === 'jump' && q.b === x.id) ? 'jump' : FT.side(e, S.me.y, S.me.c) < 0 ? 'behind' : c?.fresh && e.hp === e.max ? 'unhurt' : N.me.y !== S.me.y || N.me.c !== S.me.c ? 'round' : 'turned';
      o.set(x.id, { w, n: w === 'jump' ? 2 : w === 'asleep' && FT.has(S, 'ghush') ? 3 : n });
    }
    return o;
  };
  const BACKT = { asleep: 'asleep, so it counts as from behind', jump: 'the jump hits twice as hard', behind: 'from behind', unhurt: 'unhurt, so this card counts as from behind', round: 'you come up behind', turned: 'turned away first, so from behind' };
  // how much a blow from behind counts with this card (fight.js: amount)
  const backX = i => {
    const c = S.hand[i] && FT.card(S, S.hand[i]);
    return S.w.d?.hide ? 3 : c?.backX || (FT.has(S, 'wbehind') ? 2.5 : T10.back);
  };
  // by how much he falls: all that gets through, less the life he has by then
  const fallBy = (P, hp = S.me.hp) => Math.max(1, P.hits.filter(h => h.id === 'me').reduce((a, h) => a + h.d - h.g, 0) - hp),
    the_ = e => (named(e) ? nm(e).replace(/^The /, 'the ') : 'the ' + nm(e)),
    strikes = P => [...new Set(P.hits.filter(h => h.id === 'me' && h.d > 0 && h.by?.[0] === 'e' && !h.burst).map(h => h.by))],
    who_ = (id, P) => byId(id) || P?.N?.foes.find(e => e.id === id),
    // why it is worse after it: whoever reaches you now and did not before, or else the reason that has grown the most
    worse = (now, a) => {
      const was = strikes(now),
        L = strikes(a).filter(id => !was.includes(id)).map(id => who_(id, a)).filter(Boolean);
      if (L.length) return `: ${L.length > 2 ? `${L.length} more of them` : L.map(e => esc_(the_(e))).join(' and ')} ${L.length > 1 ? 'reach' : 'reaches'} you now`;
      const A0 = new Map(FT.madeOf(onMe(now))),
        g = FT.madeOf(onMe(a)).filter(([k]) => k !== 'own').map(([k, n]) => [k, n - (A0.get(k) || 0)]).sort((p, q) => q[1] - p[1])[0];
      return g && g[1] > 0 ? `: ${g[1]} more from ${FROM[g[0]]}` : '';
    },
    // whose blow it is that takes the last of him
    killer = (P, hp = S.me.hp) => {
      let n = hp;
      for (const h of P.hits) if (h.id === 'me' && (n -= h.d - h.g) <= 0) {
        const e = who_(h.by, P);
        return h.by === 'din' ? 'the Listener' : e ? (e.prop ? 'the keg' : the_(e)) : WORDS[h.by] ? WORDS[h.by].n : '';
      }
      return '';
    };
  // hp: the life he has by then, if what is looked at takes some
  const costsT = (now, a, hp) => {
    if (a.dead) {
      const n = fallBy(a, hp),
        m = now.dead ? fallBy(now) : 0,
        k = killer(a, hp),
        why = !now.dead || n > m ? worse(now, a) : '';
      return `<b class="red">if you then end the turn, you ${now.dead && n <= m ? 'still ' : ''}fall by ${n}${now.dead && n !== m ? `, not ${m}` : ''}${why || (k ? `: ${esc_(k)} strikes last` : '')}</b>`;
    }
    return a.me === now.me
      ? `End turn still costs ${now.me ? `<b>${now.me}</b>` : 'nothing'}`
      : `End turn then costs <b class="${a.me < now.me ? 'ok' : 'red'}">${a.me || 'nothing'}</b>, not ${now.me || 'nothing'}${a.me > now.me ? worse(now, a) : ''}`;
  };
  const thenWalk = q => {
    if (S.quiet || !FT.steps(S)[FT.key(S, q.y, q.c)]) return null;
    const N = FT.copy(S);
    N.ev = [];
    FT.step(N, q.y, q.c);
    A.there = N;
    return N.over || N.quiet ? null : ahead_(N);
  };
  function paint() {
    if (A.busy || !C || !F) return;
    const P = now_(),
      I = { red: S.quiet ? [] : reds(), waves: [], hats: [], can: [], walk: [], pals: [], lit: new Set(), me: [S.me.y, S.me.c], two: [], rise: !S.quiet && S.rise ? { ...S.rise, L: FT.riseCells(S) } : null, din: FT.loud(S) && !S.over ? { n: S.din || 0, of: FT.dinFull(S) } : null },
      sl = A.sel,
      i = selI();
    const PV = i >= 0 ? null : sl?.t === 'sq' ? thenWalk(sl) : null;
    I.sign = signs(PV || P, I);
    if (sl?.t === 'sq' && !PV) I.sign = signs(P, I);
    if (PV) {
      // you, there: only the threads of those who would find you there, their ways to you, and who no longer does
      I.links = I.links.filter(l => l.c === 'me').map(l => ({ a: l.a, at: [sl.y, sl.c], c: 'me' }));
      I.tracks = tracks(PV, I.links.map(l => l.a));
      missing(P, PV, I.sign, I);
      I.ghost = { y: sl.y, c: sl.c };
    }
    const OR = ordered();
    if (OR) {
      I.sign = signs(OR.P, I);
      missing(P, OR.P, I.sign, I);
    }
    const key = (y, c) => y * S.w.w + c;
    A.note = null;
    folk_('paint', I, C);
    if (aimOn()) I.aimT = aimT_(PV || OR?.P || P);
    {
      /* whose order is being read: a line from the captain to each of his */ const u = sl?.id && byId(sl.id),
        c = sl?.t === 'cmd' ? u : sl?.t === 'foe' && u && !u.prop ? (u.cap ? u : S.foes.find(e => e.cap && e.pk === u.pk && e.hp > 0)) : null;
      if (c && c.hp > 0) I.co = { cap: c.id, ids: sl.t === 'foe' && !u.cap ? [u.id] : S.foes.filter(e => e.pk === c.pk && !e.prop && e.hp > 0 && e.y >= S.top).map(e => e.id) };
    }
    for (const w of S.waves) if (w.L && w.t <= S.turn + 1) for (const p of w.L) {
          const hat = !p.side && (S.w.hatch || []).some(q => q[0] === p.p[0] && q[1] === p.p[1]);
          I.waves.push({ y: p.p[0], c: p.p[1], now: 1, hat });
          if (hat && !I.hats.some(q => q.y === p.p[0] && q.c === p.p[1])) I.hats.push({ y: p.p[0], c: p.p[1], now: 1, n: p.held || 0, of: T10.lid, us: FT.at(S, ...p.p)?.side === 'us' });
        }
    if (i >= 0) {
      const L = FT.aims(S, i),
        c = FT.card(S, S.hand[i]),
        hit = c.v || c.by || c.fx || c.lure;
      A.aims = L;
      if (L[0]?.self) {
        const r = lookAt(i, L[0]);
        A.pre = { a: L[0], ...r };
        I.pv = pvOf(r.L, r.back);
        if (L[0].cells.length > 1) I.aim = L[0].cells;
        else I.aim = [[S.me.y, S.me.c]];
        I.good = !hit;
        I.lit.add(key(S.me.y, S.me.c));
      } else {
        const seen = {};
        for (const a of L) {
          const k = key(a.y, a.c),
            t = a.cells.some(p => FT.at(S, ...p)?.side === 'foe');
          seen[k] = { y: a.y, c: a.c, hit: hit ? t || seen[k]?.hit : 1, kind: hit ? 'hit' : 'go' };
          I.lit.add(k);
        }
        I.can = Object.values(seen);
        if (!hit) for (const p of I.can) p.hit = 0;
        if (!hit && c.aim !== 'far') for (const p of I.can) p.hit = 0;
        if (A.hov) {
          const a = FT.aimAt(S, i, ...A.hov);
          if (a) {
            const r = lookAt(i, a);
            A.pre = { a, ...r };
            I.pv = pvOf(r.L, r.back);
            I.aim = a.cells.length ? a.cells : [[a.y, a.c]];
            I.good = !hit;
            // what it sets on fire, all of a slick at once, and how far a keg reaches that it sets off
            I.burn = Object.keys(r.N.fire).filter(k => !S.fire[k]).map(k => [Math.floor(k / S.w.w), k % S.w.w]);
            I.blast = r.N.ev.filter(e => e.t === 'boom').flatMap(e => FT.box(S, e.y, e.c, e.r || 1));
            I.can = I.can.filter(p => p.hit);
            if (c.blink || c.aim === 'step') I.pv.delete('none');
          } else A.pre = null;
        } else {
          A.pre = null;
          /* nothing pointed at yet: over everybody, the most this card could do to him */ const best = new Map(),
            done = new Set();
          for (const a of L) {
            const k = a.dir ? 'd' + a.dir : a.id || key(a.y, a.c);
            if (done.has(k) || done.size > 24 || !a.cells.some(p => FT.at(S, ...p)?.side === 'foe')) continue;
            done.add(k);
            const N = FT.copy(S);
            N.ev = [];
            FT.play(N, i, a);
            const B = backsOf(N, i);
            for (const x of FT.diff(S, N)) if (x.side === 'foe' && (x.d > 0 || x.dead) && (!best.has(x.id) || best.get(x.id).d < x.d)) best.set(x.id, { ...x, x: B.get(x.id) });
          }
          I.pv = pvOf([...best.values()].map(x => ({ ...x, y: null })));
        }
      }
      if (c.v || c.by) I.twoN = backX(i);
      if ((c.v || c.by) && !A.pre) for (const e of S.foes) if (e.hp > 0 && !e.slp && !e.prop) I.two.push(...backs(e).filter(p => !FT.at(S, ...p) || FT.at(S, ...p) === S.me).map(p => [...p, e.boss && !FT.at(S, ...p) && !I.lit.has(key(...p)) ? 1 : 0]));
      if (i >= 0 && !L[0]?.self) I.red = I.red.map(r => ({ ...r, n: r.d || !r.n ? 0 : r.n === 2 ? 2 : 3 })); /* one that lands later still says when */
    } else if (sl?.t === 'sq') {
      const p = FT.steps(S)[FT.key(S, sl.y, sl.c)],
        ch = chestAt(sl.y, sl.c, 1);
      A.walk = A.short = null;
      if (!p && ch) I.say = { y: sl.y, c: sl.c, s: ch };
      if (p) {
        I.path = [[S.me.y, S.me.c], ...FT.route(S, sl.y, sl.c, p).path];
        const T = S.quiet && trial(sl.y, sl.c),
          w = T ? T.up : (k => S.foes.filter(e => e.hp > 0 && e.slp && String(e.pk) in k))(FT.wakesAt(S, sl.y, sl.c)),
          t = [];
        if (!S.quiet) t.push(p.cost ? `${p.cost} breath` : 'Free');
        if (!S.quiet && p.cost && p.n > p.path?.length) t.push(`the shallows count ${p.n - p.path.length} of it`);
        if (S.me.g && !S.quiet && !FT.has(S, 'carry') && !S.carry && !(FT.has(S, 'keep') && !S.paces && p.path?.length === 1)) t.push(`leaves ${S.me.g} Guard behind`);
        A.short = T && w.length && (T.N.me.y !== sl.y || T.N.me.c !== sl.c) ? 'They wake before you get there' : '';
        if (w.length) t.push(`wakes ${packT(w)}${A.short ? ' before you get there' : ''}`);
        if (!S.quiet) {
          const N = FT.copy(S);
          FT.step(N, sl.y, sl.c);
          if (N.me.hp < S.me.hp && !N.over) t[0] += `, lose ${S.me.hp - N.me.hp} on the way`;
          folk_('walk', N, t);
          if (N.over) t.push('you fall');
          else if (!N.quiet) {
            const a = ahead_(N),
              lost = S.me.hp - N.me.hp;
            A.walk = { ...a, me: Math.max(0, a.me + lost - (a.gain || 0)) };
            if (pins(a, N).length) t.push('caught between two');
            const m = A.walk.me;
I.end = `Here: ${a.dead ? 'you fall' : m ? `lose ${m}` : 'nothing'}. Stay: ${P.dead ? 'you fall' : P.me ? `lose ${P.me}` : 'nothing'}`;
            I.fallen = a.dead;
          }
        }
        if (ch) t.unshift(ch);
        I.say = {
          y: sl.y,
          c: sl.c,
          s: I.end ? [I.end, ...(t.length > 3 ? [t.slice(0, 2).join(', '), t.slice(2).join(', ')] : [t.join(', ')])] : t.length > 2 ? [t.slice(0, 2).join(', '), t.slice(2).join(', ')] : t.join(', ') || 'Walk here',
          end: !!I.end,
          bad: w.length > 0 || t.includes('you fall') || I.fallen
        };
      }
    } else if (sl?.t === 'cmd') I.look = sl.id;
    else if (sl?.t === 'foe') {
      I.look = sl.id;
      const e = byId(sl.id);
      if (e?.prop) I.blast = FT.box(S, e.y, e.c, 1);
      const R = e && !e.slp && !e.prop && FT.reach(S, e);
      if (R) {
        if (R.cells.length) I.reach = { cells: R.cells, now: R.now };
        if (R.path.length > 1) I.tracks = [R.path];
        I.links = I.links.filter(l => l.a === sl.id);
      }
      if (e) I.two = e.slp || e.prop ? [] : backs(e).map(p => [...p, e.boss && !FT.at(S, ...p) ? 1 : 0]);
      I.twoN = Math.max(T10.back, ...S.hand.map((k, j) => (hitsFrom(j) ? backX(j) : 0)));
    }
    // a boss's back is marked as soon as a card in your hand would gain from it
    if (!S.quiet && (i < 0 || (I.twoN && !I.two.length)) && sl?.t !== 'foe') {
      const n = i < 0 && !(typeof FIRST !== 'undefined' && FIRST.behind(C)) ? 0 : Math.max(0, ...S.hand.map((k, j) => (hitsFrom(j) ? backX(j) : 0))); /* once you know how, only while a card that hits is in your hand */
      if (n) {
        I.twoN = n;
        for (const e of FT.awake(S)) if (e.boss) I.two.push(...backs(e).filter(p => !FT.at(S, ...p) || FT.at(S, ...p) === S.me).map(p => [...p, FT.at(S, ...p) ? 0 : 1]));
      }
    }
    // squares you could walk to: a finger there means the square, not the big body that leans over it
    I.ok = i < 0 && sl?.t !== 'pal' ? new Set(Object.values(FT.steps(S)).map(p => key(p.y, p.c))) : new Set();
    if (sl?.t === 'sq') I.at = key(sl.y, sl.c);
    if (sl?.t === 'pal' && !S.quiet) {
      const p = byId(sl.id),
        O = FT.orderOk(S, p);
      I.look = sl.id;
      if (O && !S.order) {
        for (const [y, c] of O.at) {
          I.lit.add(key(y, c));
          if (y !== p.y || c !== p.c) I.walk.push({ y, c, cost: 1 });
        }
      }
    }
    if (!S.quiet && (i < 0 || !A.pre))
      for (const p of S.pals) {
        if (p.hp <= 0 || p.thing) continue;
        const r = planOf(p, sl?.t === 'pal' && sl.id === p.id && A.hov ? orderAt(p, ...A.hov) : null);
        if (r && (r.path.length > 1 || r.at)) I.pals.push(r);
      }
    if (S.quiet) {
      const w = [];
      for (let y = S.top; y < S.top + S.w.rows; y++)
        for (let c = S.col; c < S.col + FT.cols(S); c++) if (!FT.wall(S, y, c) && !FT.wet(S, y, c) && Object.keys(FT.wakesAt(S, y, c)).length) w.push([y, c]);
      I.wake = w;
      /* what the button would do is shown before it is pressed: he walks to where they wake */ const go = !sl && !S.w.open && nextWalk();
      if (go?.wake) I.path = [[S.me.y, S.me.c], ...FT.route(S, go.y, go.c, FT.steps(S)[FT.key(S, go.y, go.c)]).path];
      if (S.w.open && !sl) I.names = uShr.names(C);
    }
    if (i >= 0 && !S.rise && A.pre?.N.rise && !A.pre.N.quiet) I.blast = [...(I.blast || []), ...FT.riseCells(A.pre.N)]; /* where it would open */
    if (i >= 0 && A.pre?.then) {
      const keep = I.links;
      I.sign = signs(A.pre.then, I, A.aims?.[0]?.self || !A.pre.N?.foes ? S : A.pre.N);
      if (I.aimT) I.aimT = aimT_(A.pre.then);
      if (!I.links) I.links = keep;
      missing(P, A.pre.then, I.sign, I);
    }
    if (i >= 0 && A.pre?.then) I.mine = { ...mineOf(A.pre.then, A.pre.N.me.g), then: 1 };
    else if (sl?.t === 'sq') I.mine = null;
    else if (OR) I.mine = { ...I.mine, then: 1 };
    {
      const Q = i >= 0 ? A.pre?.then : sl?.t === 'sq' ? null : OR ? OR.P : P,
        q = Q && !Q.dead && !Q.won && Q.N.me,
        f = i >= 0 ? A.pre?.N.me : S.me;
      if (q && f && (q.y !== f.y || q.c !== f.c))
        I.go = [
          [f.y, f.c],
          [q.y, q.c]
        ];
    }
    I.pin = (i >= 0 ? (A.pre?.then ? pins(A.pre.then, A.pre.N) : A.pre ? [] : pins(P)) : sl?.t === 'sq' ? [] : OR ? pins(OR.P, OR.N) : pins(P)).map(p => p.at);
    if (movesOn()) {
      I.pals = [];
      if (!sl) I.links = [];
    } else if (!sl) I.links = I.links.filter(l => !l.w); /* at rest a thread is worth something only to whoever strikes from where he stands: it can be broken */
    // simple: only those who hit you or yours, whoever no longer would, and all that will hurt later: every slam with its hatching and its count, whoever winds one up, a keg that goes off. What is touched is told in full either way
    if (!figs()) {
      for (const [id, q] of I.sign) if (!q.to && !q.miss && !q.late && !q.off && id !== I.look) I.sign.delete(id);
    } else if (!sl) /* detailed, at rest: whoever only cannot reach you has no sign either (13.0). His field shows when he is touched */ for (const [id, q] of I.sign) if (q.idle && id !== I.look) I.sign.delete(id);
    /* blows on one of yours: only while he or whoever strikes him is touched. Otherwise the one word over him if he falls of them. A chain at rest: only from a blow that gets through to you */ for (const [id, q] of I.sign) if (q.to === 'pal' && q.at && id !== I.look && q.at !== I.look) q.sk ? I.sign.set(id, { k: 'skull', v: 'Dies', good: 1, m: 1 }) : I.sign.delete(id);
    if (!sl) I.links = I.links.filter(l => l.c !== 'me' || !I.sign.get(l.a)?.kept);
    I.plain = !figs() && !movesOn();
    // the ground: as it is, or as it would be after the card you hold over somebody
    if (!S.quiet && !S.over && !C.ask) {
      if (i >= 0) {
        const N = A.pre?.then && A.pre.N;
        if (N) I.ground = groundOf(N.seen === S.seen ? N : { ...N, hand: N.hand.filter(k => S.hand.some(o => o.u === k.u)) }, C.n + '.' + A.sel.u + '.' + JSON.stringify([A.pre.a.y, A.pre.a.c, A.pre.a.id, A.pre.a.dir]), 1);
      } else {
        I.ground = OR ? groundOf(OR.N, OR.key, 1) : groundOf(S, C.n + '');
        I.faint = sl?.t === 'foe' || sl?.t === 'pal';
        I.figs = !I.faint && (figs() || movesOn());
        I.free = movesOn(); /* Move: every square to the point, and glass beads for the breath it costs to step there */
        const on = new Set(I.ground.L.map(q => key(q.y, q.c))),
          said = new Set(I.red.filter(r => on.has(key(r.y, r.c))).map(r => r.of));
        /* the squares say what they cost already: a slam then has no figure of its own, one that comes later only says when */ for (const r of I.red) if (said.has(r) && (I.figs || r.d)) r.n = r.d ? 0 : r.up ? 2 : 3;
      }
    }
    if (I.mine && !I.mine.then && !I.mine.lose && !I.mine.dead) I.mine = null; /* nothing gets through: End turn says it, and the bright line round your square */
    if (I.mine?.then && !I.mine.hit && !I.mine.lose && !I.mine.dead && !P?.me && !P?.dead) I.mine = null; /* that nothing comes is said of how things stand, never of something only looked at */
    // whoever would turn before he acts shows it before you walk behind him
    if (sl?.t === 'sq' && !S.quiet && FT.turnsTo)
      I.turns = FT.awake(S)
        .map(e => ({ id: e.id, now: e.f, ...FT.turnsTo(S, e, sl.y, sl.c) }))
        .filter(t => t.f && (t.f[0] !== t.now[0] || t.f[1] !== t.now[1]) && turnNear(byId(t.id), sl));
    else if (i >= 0 && A.pre)
      I.turns = A.pre.L.filter(x => x.turned).map(x => ({ id: x.id, now: byId(x.id).f, f: x.turned }));
    wayBack(I, sl, i);
    uSig.show(I, C, A);
    A.I = I;
    F.show(I);
    if (I.ground && !I.ground.done && !grT) grT = requestAnimationFrame(groundOn);
    info();
    hud();
    if (typeof GUIDE !== 'undefined' && GUIDE.up()) requestAnimationFrame(() => GUIDE.move?.()); /* the plates have to be laid first */
  }
  // how to get behind a boss, one thing at a time: the square, then the card and where to aim it, then the hit. Only until he has done it once (first.js: behind)
  function wayBack(I, sl, i) {
    A.way = null;
    if (S.quiet || S.over || movesOn() || (sl && i < 0) || typeof FIRST === 'undefined' || !FIRST.behind(C)) return;
    const k = S.turn + '.' + S.hand.map(q => q.u + (q.hid ? 'h' : '')).join() + '.' + S.breath + '.' + S.free + '.' + S.me.y + '.' + S.me.c + '.' + S.foes.map(e => e.y + ',' + e.c + ',' + e.f + ',' + (e.slp ? 1 : 0) + ',' + e.hp).join();
    if (A.wayK !== k) {
      A.wayK = k;
      A.wayW = FT.wayBehind(S);
    }
    const w = A.wayW,
      u = i >= 0 ? S.hand[i].u : 0;
    if (!w) return;
    if (w.step) {
      if (u) return;
      I.path = [[S.me.y, S.me.c], ...FT.route(S, ...w.step, FT.steps(S)[FT.key(S, ...w.step)]).path];
      I.say = { y: w.step[0], c: w.step[1], s: w.u ? ['Step here first,', `then ${w.n}`] : ['Step here,', 'behind it'] };
    } else if (w.u) {
      if (u && u !== w.u) return;
      A.way = u ? null : w.u;
      if (!A.hov) I.say = w.self ? { y: S.me.y, c: S.me.c, s: `Now ${w.n}` } : { y: w.at[0], c: w.at[1], s: u ? 'Here' : `Now ${w.n}` };
    } else if (!u) {
      A.way = w.hu;
      I.say = { y: S.me.y, c: S.me.c, s: ['Behind it:', 'your next hit counts more'] };
    }
  }
  // Move: the ground with its figures, whatever the switch in the menu says, and nothing else over it
  const movesOn = () => kindOn() === 'move' && A.ways && (!A.sel || A.sel.t === 'sq');
  // only for a boss, or for one you would stand next to: anybody else's turn changes nothing for you
  const turnNear = (e, q) => e.boss || FT.cellsOf(e).some(p => Math.abs(p[0] - q.y) + Math.abs(p[1] - q.c) <= 1);
  const orderAt = (p, y, c) => {
    const u = FT.at(S, y, c),
      O = FT.orderOk(S, p);
    if (!O) return null;
    if (u && u.side === 'foe') return O.ids.includes(u.id) ? { id: u.id } : null;
    return O.at.some(q => q[0] === y && q[1] === c) ? { y, c } : null;
  };
  // the walk itself on a copy: somebody may wake on the way there, or lie further up than can be seen yet
  const trial = (y, c) => {
    const N = FT.copy(S);
    FT.step(N, y, c);
    return { N, up: N.quiet || N.over ? [] : FT.awake(N).filter(e => !S.foes.some(x => x.id === e.id && !x.slp)) };
  };
  // a chest on the shore says what it is, and who has to fall before it opens. few: in a word, where the finger is
  const chestAt = (y, c, few) => {
    const t = C.w.things.find(t => t.k === 'chest' && t.y === y && t.c === c && !t.used && !C.opened.includes(t.k + t.y + '_' + t.c));
    if (!t) return '';
    const L = t.pk == null ? [] : S.foes.filter(e => e.pk === t.pk && e.hp > 0),
      n = L.length ? packT(L) : '';
    return few ? (n ? 'A chest' : 'A chest: stand here to open it') : `${n ? `${uCap(n)} guard${L.length > 1 ? '' : 's'} it. Beat ${L.length > 1 ? 'them' : pro(L[0]).him}, then stand` : 'Stand'} on it to open it. There is salt in it.`;
  };
  const packT = L => {
    const B = L.find(e => e.boss),
      co = coOf(L);
    if (B) return nm(B) + (L.length > 1 ? `, ${L.length - 1} with ${pro(B).him}` : '');
    if (co) return co;
    const o = {},
      N = L.filter(named).map(nm); /* a name takes no article and is not counted */
    for (const e of L) if (!named(e)) o[FT.D(e).n] = (o[FT.D(e).n] || 0) + 1;
    return [...N, ...Object.entries(o).map(([n, k]) => (k > 1 ? `${k} ${pl(k, n)}` : `${/^[AEIOU]/.test(n) ? 'an' : 'a'} ${n}`))].join(', ').replace(/, ([^,]*)$/, ' and $1');
  };
  // ---------- the words under the board ----------
  const reach = {
      jab: 'one next to {him}',
      lunge: 'two squares in a line',
      arc: 'the 3 squares in front of {him}',
      shot: 'the first in {his} line',
      claw: 'two squares deep in front of {him}'
    },
    WHERE = {
      cross: 'the red cross',
      net: 'the 3 by 3 net',
      slam: '3 by 3 squares',
      drop: 'the red square',
      pot: 'the red square',
      burst: 'everyone next to {him}, and dies',
      ring: 'everyone next to {him}',
      outer: 'everywhere but next to {him}',
      rows: 'every second row',
      cols: 'every second column',
      oars: 'every row but the two {he} sit{s} in',
      comb: 'every column but the gap between the blades',
      broad: '{his} two columns, to the end',
      roll: '{his} whole line'
    };
  // a wider slam is a diamond (int.r: how far it goes from its middle)
  const whereT = b => (b.k === 'slam' && b.r > 1 ? `the red diamond, ${b.r} squares out from its middle` : WHERE[b.k]);
  const nextT = e => ((p, t) => t && t.replace(/\{(he|him|his|He|s)\}/g, (_, k) => p[k]))(pro(e), nextT_(e));
  function nextT_(e) {
    const b = e.int;
    if (!b) return '';
    if (FT.froze(e)) return 'Frozen. Misses its next turn.';
    if (e.run) {
      const w = AIMS.way(S),
        hh = now_()?.hits.find(h => h.by === e.id);
      return w
        ? `${w.n < 2 ? 'Gone when you end the turn' : `Away in ${w.n} turns`}. ${hh ? `You are in {his} way: {he} strike{s} ${hh.id === 'me' ? 'you' : 'your hand'} for ${hh.d}.` : 'Walks a square a turn. Stand in {his} way and {he} must stop.'}`
        : '';
    }
    if (FT.calm(S)) return 'Stands still this turn. Next turn {he} hit{s} twice as hard.';
    const P = now_(),
      h = P?.hits.find(h => h.by === e.id),
      when = b.n > 1 ? `In ${b.n} turns` : 'Next',
      fx = b.fx
        ? Object.entries(b.fx)
            .map(([k, n]) => ` Leaves ${n} ${WORDS[k].n}.`)
            .join('')
        : '';
    if (b.k === 'light') return `${when} {he} give{s} another ${b.might} Might.`;
    if (b.k === 'howl') return `${when}, all of them gain ${b.might} Might.`;
    if (b.k === 'mend') return `${when} heals ${b.heal} life.`;
    if (b.k === 'shell') return `${when} ${b.guard} Guard${b.call ? `, and calls ${b.call[1]} ${pl(b.call[1], FOES[b.call[0]].n)}` : ''}.`;
    if (b.call) return `${when} calls ${b.call[1]} ${pl(b.call[1], FOES[b.call[0]].n)}.`;
    if (b.k === 'pull') return `${when} drags ${b.all ? 'everybody' : 'you all'} ${b.pull} squares closer${b.d ? `, for ${amt(e, b.d)}` : ''}.`;
    if (b.go)
      return h
        ? `Strikes ${h.id === 'me' ? 'you' : first(nm(byId(h.id) || { n: 'your hand', side: 'us' }))} for ${h.d}.${fx}`
        : `Strikes for ${amt(e, b.d)}, ${reach[b.k] || 'in reach'}. Out of reach now.${fx}`;
    if (b.n > 1 && placed(b)) return `In ${b.n} turns, ${amt(e, b.d)} to ${whereT(b)}. {He} follow{s} you until the last turn, then the squares are fixed.`;
    return `${when}, ${amt(e, b.d)} to ${whereT(b) || 'the red squares'}.${b.cage ? ` You draw ${b.cage} less.` : ''}${fx}`;
  }
  // what he does because of the others: the order he is under, or has given, how few of them are left, and who stands across from him
  // half of them are down: what he orders when this turn is over
  const soonT = o => (o?.then ? `<p class="do"><b class="wrn">Half of them are down. Next turn his order is ${ORDERS[o.then].n}:</b> ${orderText(o.then, S)} <u>${ORDERS[o.then].ask}</u></p>` : '');
  const coT = e => {
    const k = e.slp ? S.w.packs[e.pk]?.order : S.cmds?.find(o => o.pk === e.pk)?.k,
      o = [];
    if (e.cap && ORDERS[k]) o.push(`<b class="wrn">Captain. ${ORDERS[k].n}:</b> ${ORDERS[k].s.replace(/^./, c => c.toLowerCase())} <u>${ORDERS[k].ask}</u>${(o => (o?.then ? ` <b class="wrn">Next turn: ${ORDERS[o.then].n}.</b>` : ''))(S.cmds?.find(o => o.id === e.id))}`);
    else if (ORDERS[k]) o.push((c => `<b class="wrn">${ORDERS[k].n}${c ? `, ordered by the captain (${esc_(nm(c))})` : ''}.</b> ${orderText(k, S)}`)(S.foes.find(x => x.cap && x.pk === e.pk && x.hp > 0)));
    if (!S.quiet && !e.slp && S.cmds?.some(o => o.pk === e.pk && o.k === 'pile')) {
      const L = [...new Set((now_()?.hits || []).filter(h => h.id === 'me' && h.by[0] === 'e').map(h => h.by))],
        i = L.indexOf(e.id);
      if (i >= 0 && L.length > 1) o.push(`<b>Strikes ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][i] || 'last'} of ${L.length}.</b>`);
    }
    const p = !S.quiet && !e.slp && pins(now_()).find(p => p.ids.includes(e.id));
    if (p && !FT.madeOf(onMe(now_()).filter(h => h.by === e.id)).some(q => q[0] === 'pinch')) o.push(`<b class="red">${pinT(p)}</b>`); /* the line of what his blow is made of says it already */
    if (!e.slp && !e.boss && !e.run && !e.cap && FT.closing(S)) o.push('<b>Close in.</b> Few of them are left: they walk a square further and do not keep away from you.');
    return o.length ? `<p class="tx g-co">${o.join(' ')}</p>` : '';
  };
  // who is under a hatch, when he comes, and what comes of it if somebody of yours stands there
  const underT = (y, c) => {
    const W = S.waves.flatMap(w => (w.L || []).filter(x => x.p[0] === y && x.p[1] === c).map(x => ({ k: x.k, side: 'foe', held: x.held || 0, in: w.t - S.turn })));
    if (S.quiet || !W.length || !(S.w.hatch || []).some(q => q[0] === y && q[1] === c)) return '';
    const n = Math.min(...W.map(x => x.in)),
      L = W.filter(x => x.in === n),
      many = L.length > 1,
      q = many ? PROW.they : PROW[pro(L[0]).he],
      left = T10.lid - Math.max(...L.map(x => x.held)),
      who = uCap(packT(L)),
      u = FT.at(S, y, c);
    if (n > 1) return `<p class="do"><b class="wrn">${who} ${many ? 'come' : 'comes'} up here in ${n} turns.</b></p>`;
    if (u?.side !== 'us') return `<p class="do"><b class="wrn">${who} ${many ? 'come' : 'comes'} up here when you end the turn.</b></p>`;
    const d = (now_()?.hits || []).filter(h => h.by === 'lid' && h.id === u.id).reduce((a, h) => a + h.d, 0);
    return `<p class="do"><b class="wrn">${who} ${many ? 'are' : 'is'} held down here.</b> ${left > 1 ? (u.thing ? '' : `${uCap(q[0])} drown${many ? '' : 's'} if you hold ${q[1]} ${left} turns running.`) : `${uCap(q[0])} drown${many ? '' : 's'} when you end the turn.`}${u.thing ? ` ${u.n === 'Rod' ? 'The rod' : `The ${u.n.toLowerCase()}`} breaks when you end the turn${left > 1 ? `, and ${q[0]} come${many ? '' : 's'} up the turn after if nobody stands there` : ''}.` : d ? ` The blows from below: <b class="red">${d}</b>.` : ''}</p>`;
  };
  // what a square does by itself
  const groundT = (y, c) => {
    const k = FT.oil(S, y, c) ? 'oil' : FT.shallow(S, y, c) ? 'shallow' : (S.w.hatch || []).some(q => q[0] === y && q[1] === c) ? 'hatch' : '';
    // what the light, the dark and the heaps on it mean
    const q = !S.quiet && !S.over && A.sel?.t === 'sq' && A.I?.ground?.L.find(q => q.y === y && q.c === c),
      heap = { burn: ['Coals', 'you Burn'], poison: ['Spores', 'you are Poisoned'], bleed: ['Hooks', 'you Bleed'] },
      li = !q || !q.k ? '' : q.k === 'safe' ? 'Lit ground: nothing gets through to you here.' : `Dark ground: they reach you here.${(q.sore || []).filter(s => heap[s]).map(s => ` ${heap[s][0]}: end the turn here and ${heap[s][1]}.`).join('')}`;
    return `${li ? `<p class="tx">${li}</p>` : ''}${k ? `${k === 'hatch' ? underT(y, c) : ''}<p class="tx"><b>${GROUND[k].n}.</b> ${GROUND[k].d}</p>` : ''}`;
  };
  const loopT = e => {
    const L = FT.loop(e);
    if (!L) return '';
    return `<ol class="g-loop">${L.map((b, i) => {
      const d = b.d ? (i || !e.int?.d ? amt(e, Math.max(1, Math.round(b.d * S.B))) : amt(e, e.int.d)) : 0,
        n =
          {
            claw: 'Claws',
            slam: 'Slam',
            shell: 'Shell',
            broad: 'Charge',
            call: 'Calls',
            outer: 'Far ground',
            howl: 'Might',
            pull: 'Drags',
            ring: 'All round',
            rows: 'Rows',
            cols: 'Columns',
            oars: 'Oars',
            comb: 'Blades',
            mend: 'Heals',
            pot: 'Pot'
          }[b.k] || b.k;
      return `<li${i ? '' : ' class="on"'}><b>${n}${d ? ' ' + d : ''}</b>${(n => (n > 1 ? `<small>${n} turns</small>` : ''))(i || !e.int ? (b.n || 1) - (e.boss && b.n > 1 && e.hp <= e.max / 2 && S.w.tier >= 5 ? 1 : 0) : e.int.n)}</li>`;
    }).join('')}</ol>`;
  };
  // what is on you, and what takes it off: said for as long as it is on you, because there is always an answer (13.0)
  const soreT = () => {
    const L = Object.keys(SORE).filter(k => S.me.st[k] > 0);
    /* two or three at once: each in two words, or they do not fit */ if (L.length > 1) return L.map(k => `${kwB(k, `${SORE[k].n} ${S.me.st[k]}`)}: ${SORE[k].way.toLowerCase()}. `).join('');
    return L.map(k => `<span class="g-sore w-${k}">${kwB(k, `${SORE[k].n} ${S.me.st[k]}`)} ${{ burn: 'Each square you walk halves it.', bleed: S.moved ? 'It takes that for each square you move.' : 'Hold your square this turn and it closes.', poison: 'Each breath you keep halves it.' }[k]}</span> `)
      .join('');
  };
  // the louder it is, the harder they hit: how much of what lands on you is the Din's. Only while somebody will hit you
  const loudT = P => (S.din && FT.loud(S) && P.hits.some(h => h.id === 'me' && h.d > 0 && /^e/.test(h.by || '')) ? `<b class="wrn">Din ${S.din}:</b> +<b>${Math.round(T10.din.blow * S.din * S.me.max)}</b> to each blow on you. ` : '');
  // the Listener shuts at the end of the turn that is looked at (P: FT.ahead). Whom it finds, where they will stand by then, and what it takes from you: played by the rules, so it is what will happen. out: said of a turn that is only tried
  const mawL = P => {
      const m = P?.maw;
      if (!m) return null;
      const U = m.gone.map(id => byId(id) || P.N.foes.find(e => e.id === id)).filter(Boolean),
        H = m.hurt.map(q => ({ ...q, u: byId(q.id) || P.N.foes.find(e => e.id === q.id) })).filter(q => q.u);
      return { n: U.length + H.length, U, H, me: m.me };
    },
    mawT = (P, tried) => {
      const m = mawL(P);
      if (!m) return '';
      const who = m.U.length ? packT(m.U) : '',
        of = m.H.map(q => `<b>${q.d}</b> of ${/^[A-Z]/.test(nm(q.u)) && named(q.u) ? esc_(nm(q.u)) + '\u2019s' : 'the ' + esc_(nm(q.u)) + '\u2019s'} life`),
        them = m.n ? `<b class="ok">The Listener takes ${m.n === 1 ? 'one' : m.n} of them</b>: ${[who && esc_(who), ...of].filter(Boolean).join(' and ')}.` : 'The Listener takes none of them.';
      /* what it costs you is what counts: that it takes nobody else is only said when there is nothing else to say */ return `${m.n || !m.me ? them + ' ' : ''}${m.me ? `<b class="red">${tried ? 'There you lose' : 'Stay and you lose'} ${m.me} life, Guard or not.</b>` : P.dead ? '' : `<b class="ok">It misses you.</b>`} `;
    },
    // how to get out of it on foot, as things stand this moment
    outT = () => {
      const o = FT.wayOut(S);
      if (!o) return '';
      const br = `${o.cost}${o.free > 0 ? ' more' : ''} breath`;
      return o.no ? '<b class="red">There is no way out on foot.</b> ' : o.ok ? `<b class="ok">${o.cost ? `${o.free > 0 ? `The first ${o.free > 1 ? o.free + ' squares cost' : 'square costs'} nothing. ` : ''}Out from here: ${br}.` : 'The way out costs no breath.'}</b> ` : `<b class="red">On foot you cannot get out: it takes ${br}, and you have ${S.breath}.</b> `;
    },
    // the same in three or four words, for the button
    mawS = (P, slim) => (m => (!m || (slim && !m.n) ? '' : `${slim ? '' : 'it '}takes ${m.n || 'none'}, `))(mawL(P)),
    slim_ = () => (A.mode === 'tall' && E.f.clientWidth < 480) || E.f.classList.contains('g-short'); // room for three words on End turn
  // what a card rings: each bell with its reason
  const rangT = N => {
    const q = FT.rang(S, N);
    if (!q.n && !q.up) return '';
    const w = [q.card ? `your ${SAYS.nth(N.nc)} card` : '', q.kills ? (q.kills > 1 ? `${q.kills} deaths` : 'a death') : ''].filter(Boolean).join(' and ');
    /* there are no more bells than hang there: three deaths can ring the last two */ const all = !q.up && (N.din || 0) >= FT.dinFull(S) && q.kills + q.card > q.n;
    return q.up ? `<b class="red">Rings the last bell: the Listener opens under you</b>` : `<b class="wrn">Rings ${all ? (q.n > 1 ? `the last ${q.n} bells` : 'the last bell') : q.n > 1 ? q.n + ' bells' : 'a bell'}</b>${w ? ` (${w})` : ''}`;
  };
  // his footing: how much of it is left, what has shaken it already and what still would
  const footT = e => {
    if (e.boss && e.fell && !(e.foot > 0)) return `<p class="tx g-ft"><b class="ok">Down.</b> One turn may take all of {his} life. {He} find{s} {his} footing again in ${Math.max(1, T10.footBack + 1 - (S.turn - e.fell))} ${pl(Math.max(1, T10.footBack + 1 - (S.turn - e.fell)), 'turn')}.</p>`;
    if (!(e.foot > 0)) return '';
    const W = e.ways || [];
    return `<p class="do g-ft"><b class="wrn">Footing ${e.foot}:</b> shake {him} in ${e.foot > 1 ? `${NUMW[e.foot]} ${W.length ? 'more' : 'different'} ways` : 'one more way'}, and {he} go{es} down.</p><p class="g-ways2">${Object.keys(FOOT).map(k => `<button class="bare ${W.includes(k) ? 'on' : ''}" data-g="shake" data-v="${k}">${FOOT[k].n}</button>`).join('')}</p>`;
  };
  // the rest of it, behind More
  const footMore_ = e => {
    if (!(e.foot > 0)) return '';
    return `<p class="tx g-ft">Until {he} go{es} down no turn takes more than <b>${FT.footCap(e)}</b> life from {him}. Down, {he} miss{es} a turn, Exposed, and what was held back lands${e.held > 0 ? `: <b class="ok">${e.held}</b> so far` : ''}.</p>`;
  };
  const NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
  const he_ = (e, t) => t.replace(/\{(he|him|his|He|es|s)\}/g, (_, k) => (k === 'es' ? (pro(e).s ? 'es' : '') : pro(e)[k])),
    footed = e => he_(e, footT(e)),
    footMore = e => he_(e, footMore_(e)),
    coMore = e => (k => (ORDERS[k] ? `<p class="tx"><b>${ORDERS[k].n}.</b> ${orderText(k, S)} ${purseT(e)}</p>` : ''))(e.slp ? S.w.packs[e.pk]?.order : S.cmds?.find(o => o.pk === e.pk)?.k);
  const chips = u =>
    Object.keys(u.st)
      .filter(k => u.st[k] > 0)
      .map(k => `<button class="bare g-chip w-${k}" data-a="kw" data-v="${k}">${WORDS[k].n} ${u.st[k]}</button>`)
      .join('') + (u.g ? `<i class="g-chip w-guard">Guard ${u.g}</i>` : '');
  const capt = s => s.replace(/^((?:<[^>]*>)*)([a-z])/, (_, t, c) => t + c.toUpperCase()); // a sentence begins with a capital, inside its tag too
  // the companies something would wake, as the rules played it, and who they are if they can be seen
  const wokenBy = (ev, turn) => {
      const L = turn ? ev.slice(0, (ev.findIndex(e => e.t === 'turn') + 1 || ev.length + 1) - 1) : ev;
      return L.filter(e => e.t === 'wake' && S.ps[e.pk] !== 2).map(e => e.pk);
    },
    sleepT = P => P.map(k => (L => (L.length ? packT(L) : 'somebody further up'))(S.foes.filter(e => e.hp > 0 && e.slp && e.pk === k && FT.on(S, e.y, e.c)))).join(' and ');
  // yours who die by what is looked at itself (N: how it stands after it), and by what. Not one that is given up for it on purpose
  const diesNow = N => {
    const ev = N.ev || [],
      by = id => {
        const h = ev.slice(0, ev.findIndex(e => e.t === 'die' && e.id === id)).findLast(e => e.id === id && (e.t === 'hit' || e.t === 'tick')),
          e = h && byId(h.by);
        return h?.t === 'tick' && WORDS[h.k] ? `, to ${WORDS[h.k].n}` : h?.by === 'din' ? ', to the Listener' : e?.prop ? ', to the keg' : h?.burst && e ? `, as ${named(e) ? '' : 'the '}${esc_(nm(e))} bursts` : '';
      },
      L = S.pals.filter(p => p.hp > 0 && !p.thing && !(N.pals.find(q => q.id === p.id)?.hp > 0) && ev.some(e => e.t === 'die' && e.id === p.id));
    return [N.over === 'lost' ? `<b class="red">You fall by this${by('me')}</b>` : '', ...L.map(p => `<b class="red">${esc_(nm(p))} falls at once${by(p.id)}</b>`)].filter(Boolean).join('. ');
  };
  function seen() {
    // what the thing you point at would do, in words
    const o = [],
      r = A.pre;
    if (!r) return '';
    /* first of all: who of yours it kills there and then, before any turn is ended */ o.push(diesNow(r.N));
    const L = r.L.filter(x => x.side === 'foe' && (x.d || x.dead) && !byId(x.id)?.prop),
      kg = S.foes.filter(e => e.prop && e.hp > 0),
      off = kg.filter(e => r.L.some(x => x.id === e.id && x.dead)).length,
      lit = kg.filter(e => !e.lit && r.N.foes.some(x => x.id === e.id && x.hp > 0 && x.lit)).length,
      K = L.filter(x => x.dead).length;
    if (L.length === 1) {
      const u = byId(L[0].id);
      const n = r.back.get(u.id);
      o.push(`${nm(u)} ${L[0].dead ? '<b class="ok">dies</b>' : `lose${pro(u).s} <b>${L[0].d}</b>`}${n ? `, <b class="ok">\u00d7${n.n}: ${BACKT[n.w]}</b>` : ''}`);
    } else if (!L.length) {
      const T = r.L.filter(x => x.side === 'foe' && Object.keys(x.st).length),
        W = {};
      for (const x of T) for (const k in x.st) if (x.st[k] > 0) W[k] = (W[k] || 0) + x.st[k];
      const n = Object.keys(W)
        .map(k => `<b>+${W[k]}</b> ${kwB(k)}`)
        .join(', ');
      if (n) o.push(T.length === 1 ? `${nm(byId(T[0].id))}: ${n}` : `${T.length} of them: ${n} in all`);
    } else if (L.length) o.push(`${L.length} lose <b>${L.reduce((a, x) => a + x.d, 0)}</b>${K ? `, <b class="ok">${K} ${K > 1 ? 'die' : 'dies'}</b>` : ''}`);
    /* hit, and yet he loses nothing or not all of it: his ward, or a leader who has lost all he can lose in one turn */
    for (const e of FT.awake(S)) {
      const v = r.N.foes.find(q => q.id === e.id);
      if (!v) continue;
      const more = (v.held || 0) - (e.held || 0);
      if (more > 0 && v.foot > 0) o.push(`<b class="wrn">${more} of it ${more > 1 ? 'are' : 'is'} held back: ${esc_(nm(e))} has lost all ${pro(e).he} can this turn</b>`);
      else if (e.tr === 'warded' && !e.wd && v.wd && v.hp === e.hp) o.push(`<b class="wrn">${esc_(nm(e))} is Warded: the first hit each turn does ${pro(e).him} no harm</b>`);
    }
    {
      /* it could have hit one more: why not */ const m = FT.missed(S, selI(), r.a),
        u = m && byId(m.id);
      if (u) o.push(`only one: ${named(u) ? '' : 'the '}${esc_(nm(u))} ${m.why === 'asleep' ? 'is asleep' : `is ${m.n} squares from you, and this reaches ${m.of}`}`);
    }
    if (off) o.push(`<b class="wrn">${off > 1 ? `${off} kegs go` : 'The keg goes'} off</b>`);
    if (lit) o.push(`<b class="wrn">${lit > 1 ? `${lit} kegs burn, and go` : 'The keg burns, and goes'} off after their turn</b>`);
    const wk = wokenBy(r.N.ev),
      wk2 = r.then ? wokenBy(r.then.N.ev, 1).filter(k => !wk.includes(k)) : [];
    if (wk.length) o.push(`<b class="wrn">wakes ${sleepT(wk)}</b>`);
    if (wk2.length) o.push(`<b class="wrn">wakes ${sleepT(wk2)} when you end the turn</b>`);
    const me = r.L.find(x => x.id === 'me');
    if (me?.st.guard > 0) o.push(`<b>+${me.st.guard}</b> Guard`);
    /* a hit that ends the fight clears your Guard as well: nothing is lost by it, so nothing is said */ if (me?.st.guard < 0 && !r.N.quiet) o.push(`your Guard goes from <b>${S.me.g}</b> to <b class="red">${r.N.me.g}</b>`);
    if (me?.d > 0) o.push(`<b class="red">you lose ${me.d}</b>`);
    for (const x of r.L)
      if (x.foot != null) o.push(x.foot > 0 ? `<b class="ok">shakes ${named(byId(x.id)) ? esc_(nm(byId(x.id))) : 'the ' + esc_(nm(byId(x.id)))}</b>, footing ${x.foot}` : `<b class="ok">${esc_(nm(byId(x.id)))} goes down</b>`);
    o.push(rangT(r.N));
    for (const x of r.L) {
      /* a boss turned, or what he was about to do undone, as the rules have it */ const t = FT.turnSay?.(S, x);
      if (t) o.push(`<b class="ok">${t}</b>`);
    }
    if (r.N.over === 'won') o.push(`<b class="ok">that wins the ${C.map.practice ? 'fight' : 'map'}</b>`);
    const now = now_(),
      c = FT.card(S, S.hand[selI()] || {}) || {},
      went = r.N.me.y !== S.me.y || r.N.me.c !== S.me.c;
    if (c.fool) {
      /* whom he strikes, as the rules played it */ const id = r.L.find(x => x.side === 'foe')?.id || r.a.id,
        T = (r.then?.N.ev || []).slice(0, (r.then?.N.ev || []).findIndex(e => e.t === 'turn') + 1 || undefined).filter(e => e.t === 'hit' && e.by === id && e.id[0] === 'e');
      if (T.length) o.push(`${nm(byId(id))} strikes ${T.map(e => `${/^[A-Z]/.test(nm(byId(e.id))) && named(byId(e.id)) ? '' : 'the '}${nm(byId(e.id))} for <b>${e.d}</b>`).join(' and ')}`);
      else if (r.N.foes.find(e => e.id === id)?.fool) o.push(`${nm(byId(id))} finds no friend to strike`);
    }
    if (c.blink && r.a?.id) o.unshift(`You stand behind ${named(byId(r.a.id)) ? '' : 'the '}${nm(byId(r.a.id))}`);
    if (r.then && now && (r.then.dead || r.then.me !== now.me || went)) o.push(costsT(now, r.then, r.N.me.hp));
    if (r.then?.maw && !(now?.maw && now.maw.me === r.then.maw.me && now.maw.gone.length + now.maw.hurt.length === r.then.maw.gone.length + r.then.maw.hurt.length)) o.push(mawT(r.then, 1).trim().replace(/\.(<\/b>)?$/, '$1'));
    /* the order that bears on it, by name: One for One */ {
      const g = L.some(x => x.dead) && r.L.find(x => x.side === 'foe' && !x.dead && x.st.might > 0),
        c1 = g && (S.cmds || []).find(q => q.k === 'grudge' && q.pk === byId(g.id)?.pk);
      if (c1) o.push(`<b class="wrn">${ORDERS.grudge.n}: the rest gain ${g.st.might} Might</b>`);
    }
    if (r.then) {
      const f = handsIn(r.then);
      for (const p of f) o.push(`<b class="red">${esc_(nm(p))} falls if you then end the turn</b>`);
      for (const p of handsIn(now)) if (!f.includes(p) && (r.N.pals.find(q => q.id === p.id)?.hp > 0)) o.push(`<b class="ok">${esc_(nm(p))} no longer falls</b>`);
    }
    if (r.N.quiet && !S.quiet && r.N.over !== 'won') o.push('<b class="ok">that wins the fight</b>');
    const
      born = r.N.pals.find(p => p.hp > 0 && !S.pals.some(q => q.id === p.id));
    if (born && r.then) {
      /* who would go for what is put there, as the rules played it */ const W = [...new Set(r.then.hits.filter(x => x.id === born.id).map(x => x.by))].map(id => byId(id)).filter(Boolean);
      if (W.length) o.push(`${W.length > 2 ? `${W.length} of them` : W.map(nm).join(' and ')} ${W.length > 1 ? 'strike' : 'strikes'} it`);
      else if (r.then.hits.some(x => x.id === born.id && x.by === 'lid')) o.push('It holds the hatch down this turn, then breaks');
      else if (c.decoy) o.push('Nobody strikes it this turn');
    }
    /* an eel trap: who steps into it, as the rules played it */ if (c.trap && r.then) {
      const e = r.then.N.ev.find(x => x.t === 'snap' && r.a && x.y === r.a.y && x.c === r.a.c), u = e && byId(e.id);
      o.push(u ? `<b class="ok">${esc_(nm(u))} steps into it</b>` : 'Nobody steps into it this turn');
    }
    const come = r.N.over || r.N.quiet || FT.awake(r.N).length || !FT.awake(S).length ? 0 : first1(r.N.waves);
    if (come) o.push(`<b class="wrn">That is all of them, and the rest come now: ${come} more when you end the turn</b>`);
    if (!o.filter(Boolean).length && r.a?.cells) {
      const w = r.a.cells.map(p => FT.at(S, ...p)).filter(u => u?.side === 'foe');
      if (w.length) {
        const u = w.find(u => u.tr === 'warded' && !u.wd);
        if (u) o.push(`${uCap(pro(u).his)} ward turns the first hit each turn`);
      }
      else if (c.v || c.by) o.push('Nobody stands there');
      else if (c.fx) o.push('Nobody there for it');
    }
    /* only when nothing at all is different after it, where you stand included */ if (!o.filter(Boolean).length && !r.L.length && !r.N.over && JSON.stringify([r.N.fire, r.N.pw, r.N.pals.length, r.N.free, r.N.seen]) === JSON.stringify([S.fire, S.pw, S.pals.length, S.free, S.seen])) o.push('It does nothing here');
    return o.filter(Boolean).map(capt).join('. ') + (o.some(Boolean) ? '. ' : '') + uSig.seen(r, FT.card(S, S.hand[selI()] || {}));
  }
  // when nobody is left the next of them do not wait for their turn
  const due = (w, i, none) => w.t <= S.turn + 1 || (none && !i),
    first1 = W => W.filter((w, i) => due(w, i, 1)).reduce((a, w) => a + (w.L || w.ks || []).length, 0);
  const book = (k, id, n) => (typeof uWikiB === 'function' ? uWikiB(k, id, n) : ''); // that entry of the encyclopaedia; the fight waits under it
  const hitsOn = p => {
    const P = now_(),
      W = [...new Set(P.hits.filter(x => x.id === p.id).map(x => x.by))].map(byId).filter(Boolean);
    return W.length ? `${W.map(nm).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${W.length > 1 ? 'strike' : 'strikes'} it when you end the turn${P.fell.includes(p.id) ? ', and it breaks' : ''}.` : P.hits.some(x => x.id === p.id && x.by === 'lid') ? '' : P.fell.includes(p.id) ? 'It breaks when you end the turn.' : 'Nobody strikes it this turn.';
  };
  // what is behind "More" on a sheet, and only while that sheet is open. key: whose
  const moreB = (key, t, html) => (!t && !html ? '' : `<button class="bare g-b g-ways" data-g="ways" data-v="${key}" aria-expanded="${A.more === key}">${A.more === key ? 'Less' : 'More'}</button>${A.more === key ? `${t ? `<p class="tx">${t}</p>` : ''}${html || ''}` : ''}`),
    // bells, then what comes when all of them are rung
    dinPic = () => `<p class="g-dpic" aria-hidden="true">${Array.from({ length: FT.dinFull(S) }, (_, i) => `<i${S.rise || i < (S.din || 0) ? ' class="x"' : ''}></i>`).join('')}<s></s><em></em></p>`;
  // what the blows on you are made of, in one line. H: hits of ahead(). short: the largest thing besides his own strength, in two or three words, if it is worth a word
  const MADE = { might: 'Might', weak: 'Weakened', exposed: 'you are Exposed', pinch: 'caught between two', corner: 'one of the last of them', din: 'the bells', pile: 'striking in turn', lead: ORDERS.lead.n, all: ORDERS.all.n, swell: 'the Long Swell', else: 'the rest' },
    FROM = { ...MADE, exposed: 'Exposed', pinch: 'two sides', corner: 'the last of them', lead: ORDERS.lead.n },
    madeT = (e, H) => {
      const L = FT.madeOf(H),
        n = L.reduce((a, q) => a + q[1], 0);
      return L.length < 2 ? '' : `<p class="do g-made"><b>${n}</b>: ${L.map(([k, v]) => `${k === 'own' ? `${pro(e).his} own blow` : MADE[k]} <b>${v < 0 ? '\u2212' : ''}${Math.abs(v)}</b>`).join(', ')}.</p>`;
    },
    madeS = H => {
      const L = FT.madeOf(H),
        n = L.reduce((a, q) => a + q[1], 0),
        b = L.slice(1).find(q => q[1] > 0);
      return b && b[1] >= n * 0.25 ? b : null;
    },
    onMe = P => (P?.hits || []).filter(h => h.id === 'me');
  function info() {
    const sl = A.sel,
      i = selI();
    let s = '';
    if (sl?.t === 'sig') s = uSig.info(C);
    else if (sl?.t === 'din') s = `<h3>${DIN.n}<small>${S.din || 0} of ${FT.dinFull(S)}</small></h3>${dinPic()}${S.rise ? `<p class="do"><b>The Listener is open. Leave the marked ground, and let them follow you in.</b></p><p class="do">${mawT(now_())}</p><p class="do">${outT()}</p>` : `<p class="do"><b>${DIN.hard}</b></p><p class="do"><b class="wrn">Louder:</b> a death, or a card after your ${SAYS.nth(T10.din.from)} in a turn.</p><p class="do"><b class="ok">Quieter:</b> a turn in which you keep breath, or hold your square.</p>`}${moreB('din', `${S.rise ? DIN.hard + ' ' : ''}<b class="wrn">Louder:</b> ${DIN.up} <b class="ok">Quieter:</b> ${DIN.down} ${DIN.d} ${S.rise ? '' : DIN.out}`)}`;
    else if (sl?.t === 'cmd') {
      const e = byId(sl.id);
      s = `<h3>${ORDERS[sl.k].n}${e ? `<small>${esc_(nm(e))}\u2019s order</small>` : ''}</h3><p class="do"><b>${ORDERS[sl.k].s}</b> <u>${ORDERS[sl.k].ask}</u></p><p class="tx">${orderText(sl.k, S)}</p>${soonT(S.cmds?.find(o => o.id === sl.id))}<p class="tx">${(o => (o && !o.was && (o.then || S.w.packs[o.pk]?.act) ? (o.then ? '' : 'When half of them are down he changes it. ') : 'It holds while the captain stands. '))(S.cmds?.find(o => o.id === sl.id))}When he falls, all of them are Weakened. ${e ? purseT(e) : ''}</p>`;
    }
    else if (sl?.t === 'aim' && S.aim && AIMS.ok(S.aim.k)) {
      const q = AIMS.INFO[S.aim.k],
        a = aimSay(S.quiet ? null : now_());
      s = `<h3>${q.n}<small>${S.aim.k === 'run' && a.n ? `${a.n} left` : a.n}</small></h3><p class="do"><b>${q.do}</b> <u>${S.aim.k === 'run' ? '' : a.s + '.'}</u></p><p class="tx">${q.d.replace(/^No boss\. /, '')} ${{ hold: 'Your hired hand counts as one of you. Frozen monsters do not count.', strip: '', run: 'Shove him back, chill him, or block the way with your hired hand.' }[S.aim.k]}</p>`;
    }
    else if (!sl && kindOn()) {
      const k = kindOn();
      s = `${optRow()}<p class="do"><u>${{ move: `Figures are life lost if you end the turn there. Beads are breath${optNow()?.o.move?.free ? '. No bead: free' : ''}${FT.whyStep?.(S) ? `.</u> <u class="ys">${FT.whyStep(S)}` : ''}`, hit: 'Each card says what you would then lose. Tap one', hold: 'Each card says what you would then lose. Tap one', shove: 'Each card says what you would then lose. Tap one', hand: '' }[k]}</u></p>`;
    } else if (i >= 0) {
      const c = FT.card(S, S.hand[i]),
        L = A.aims,
        no = why(i)?.[1] || '';
      s = `${book('card', c.id || S.hand[i].id, c.n)}<h3>${c.n}</h3>${A.pre && !L[0]?.self ? '' : `<p class="tx">${told(FT.text(S, c))}</p>`}<p class="do">${no ? `<b class="red">${no}</b>` : A.pre ? `${L[0]?.self && reachT(i) ? `<b class="red">${reachT(i)}</b> ` : ''}${seen()}${L[0]?.self ? '' : '<u>Tap there again to do it</u>, or the card to put it back'}` : `${c.draw && !(c.cost > 0) && S.used.includes('+' + c.id) ? `<b class="wrn">${uSig.noDraw(S, c, S)}.</b> ` : ''}${FT.rings(S) ? `<b class="wrn">Your ${SAYS.nth(S.nc + 1)} card this turn rings a bell${(S.din || 0) + 1 >= FT.dinFull(S) ? ', the last one' : ''}.</b> ` : ''}${reachT(i) ? `<b class="red">${reachT(i)}</b> You can still play it: tap a lit square` : '<u>Tap a lit square</u>'}${A.I?.two?.length ? `. \u00d7${A.I.twoN} is behind somebody: hits from there do ${A.I.twoN === 2 ? 'twice' : A.I.twoN + ' times'} as much` : ''}`}</p>${!no && L[0]?.self ? '<button class="bare g-b g-do" data-g="play">Play it</button>' : ''}`;
    } else if (sl?.t === 'flask') {
      const n = Math.min(S.me.max - S.me.hp, Math.round(S.me.max * (S.K.flask || T10.flask))),
        L = Object.keys(SORE).filter(k => S.me.st[k] > 0).map(k => SORE[k].n),
        off = L.length ? `akes ${L.join(', ').replace(/, (?=[^,]*$)/, ' and ')} off you` : '';
      s = `<h3>Flask</h3><p class="do">${n || !off ? `Heals <b class="ok">${n}</b> life${off && ` and t${off}`}` : `T${off}`}. You carry ${S.fl}, for the whole ${C.map.practice ? 'fight' : 'map'}.</p><button class="bare g-b g-do" data-g="drink2">Drink</button>`;
    } else if (sl?.t === 'foe') {
      const e = byId(sl.id),
        d = FT.D(e);
      if (e.prop) s = `<h3>${GROUND[e.k].n}</h3><p class="do">${e.lit ? '<b class="wrn">It burns, and goes off after their turn.</b> ' : ''}${GROUND[e.k].d}</p>`;
      else s = `${book(e.boss ? 'boss' : 'foe', e.k, nm(e))}<h3>${esc_(nm(e))}<small>${e.hp} of ${e.max}</small></h3>${chips(e) ? `<p class="ch">${chips(e)}</p>` : ''}<p class="do"><b>${e.slp ? 'Asleep. The first blow counts as from behind.' : nextT(e)}</b>${!S.quiet && diesT(e) ? ` <b class="ok">${diesT(e).s}</b>` : ''}</p>${madeT(e, onMe(S.quiet ? null : now_()).filter(h => h.by === e.id))}${footed(e)}${coT(e)}${uSig.of(e)}${loopT(e)}${(t => (e.boss || e.cap || e.foot > 0 ? moreB(e.id, '', t) : t))(`${footMore(e)}${e.cap ? coMore(e) : ''}<p class="tx">${e.tr ? `<b>${TRAITS[e.tr].n}.</b> ${TRAITS[e.tr].d} ` : ''}${d.d.replace(/up to \d+ squares/, `up to ${e.mv} squares`)}${e.boss ? (/Too heavy to move/.test(d.d) ? ' Once a turn,' : ' Too heavy to move: once a turn,') + ' a shove runs into ' + pro(e).him + ' instead.' : ''}</p>${e.boss ? `<p class="tx"><b>True of every boss.</b> ${BOSSWAYS.map(words).join('<br>')}</p>` : ''}`)}`;
    } else if (sl?.t === 'pal') {
      const p = byId(sl.id),
        r = !S.quiet && planOf(p, A.hov && orderAt(p, ...A.hov)),
        t = r?.id && byId(r.id),
        H = HIRES[p.k];
      s = `<h3>${esc_(nm(p))}<small>${p.hp} of ${p.max}</small></h3>${chips(p) ? `<p class="ch">${chips(p)}</p>` : ''}<p class="do">${S.quiet ? (H ? H.job : 'Fights beside you.') : p.thing ? hitsOn(p) : `${(o => (o ? thenT(now_(), o.P) + handT(o.P) : handT(now_())))(ordered())}${r ? `${r.path.length > 1 ? `Walks ${r.path.length - 1}` : 'Stays'}${t ? ` and hits ${nm(t)}` : ''} when you end the turn.${(o => (o?.id && r.id !== o.id ? ` ${nm(byId(o.id))} is too far to hit this turn.` : ''))(A.hov && orderAt(p, ...A.hov))} ` : ''}<u>${S.order ? 'Your order for this turn is given' : A.hov && orderAt(p, ...A.hov) ? 'Tap again to give the order' : 'Tap a square or a monster to order it'}</u>`}</p>${underT(p.y, p.c)}${uSig.of(p)}${swapAt(p) ? `<button class="bare g-b g-do" data-g="swap">Change places<small>${swapAt(p).cost ? swapAt(p).cost + ' breath' : 'your free square'}</small></button>` : ''}`;
    } else if (sl?.t === 'me')
      s = `<h3>You<small>${S.me.hp} of ${S.me.max}</small></h3>${chips(S.me) ? `<p class="ch">${chips(S.me)}</p>` : ''}<p class="tx">${
        S.me.g
          ? 'Guard takes damage before life does. A blow it stops whole leaves nothing on you. Leave this square and it stays behind.'
          : Object.keys(S.me.st)
              .filter(k => !SORE[k])
              .map(k => `<b>${WORDS[k].n}.</b> ${WORDS[k].d}`)
              .join(' ') || (Object.keys(SORE).some(k => S.me.st[k]) ? '' : 'Tap a square to see the way there.')
      }</p>${Object.keys(SORE).filter(k => S.me.st[k]).map(k => `<p class="tx"><b class="w w-${k}">${SORE[k].n} ${S.me.st[k]}.</b> ${SORE[k].d}</p>`).join('')}${pins(now_()).map(p => `<p class="tx"><b class="red">${pinT(p)}</b></p>`).join('')}${groundT(S.me.y, S.me.c)}`;
    else if (sl?.t === 'sq') {
      const p = FT.steps(S)[FT.key(S, sl.y, sl.c)];
      const ch = chestAt(sl.y, sl.c);
      s = `${ch ? `<h3>A chest</h3><p class="tx">${ch}</p>` : ''}<p class="do">${p ? `${A.there && !S.quiet ? (t => (t ? t + '. ' : ''))(diesNow(A.there)) : ''}${!S.quiet && A.walk ? capt(costsT(now_(), A.walk, A.there?.me.hp)) + '. ' + (A.there?.rise && !S.rise ? rangT(A.there) + '. ' : '') + mawT(A.walk, 1) + handT(A.walk) : ''}${A.short ? `<b class="wrn">${A.short}.</b> ` : ''}<u>Tap again to walk there</u>${!S.quiet && p.cost && FT.whyStep?.(S) ? `. ${FT.whyStep(S)}` : ''}` : FT.wall(S, sl.y, sl.c) ? 'This is in the way. Nobody walks or shoots through it.' : FT.wet(S, sl.y, sl.c) ? (S.w.open && uShr.wet(C, sl.y, sl.c)) || 'Deep water. Anyone small shoved in drowns.' : `Too far for the breath you have.${S.quiet || !FT.whyStep?.(S) ? '' : ` ${FT.whyStep(S)}`}`}</p>${groundT(sl.y, sl.c)}`;
    } else if (S.quiet && S.w.open) s = onBtn() + uShr.say(C, notes, !!onNext());
    else if (C.ask) s = '';
    else if (S.quiet && aimOn()) s = `${onBtn()}<p class="do"><b>${AIMS.INFO[S.aim.k].do}</b></p>`;
    else if (S.quiet) {
      const n = S.foes.some(e => e.hp > 0 && e.slp && FT.on(S, e.y, e.c));
      s = `${onBtn()}<p class="do">${typeof GUIDE !== 'undefined' && GUIDE.up() || A.I?.prize ? '' : n ? 'Tap a square to walk. Dashed squares wake them.' : onNext() ? '' : 'Nobody awake. Walk on up the shore.'}</p>`;
    } else {
      const P0 = now_(),
        up = FT.awake(S),
        pn = pins(P0)[0],
        w = I_waves() + (S.waves.length && up.length && !P0.won && up.every(e => P0.fell.includes(e.id)) ? ' All of these fall, so the rest come now.' : ''),
        n = S.hand.filter((k, i) => FT.aims(S, i).length).length;
      const a = S.aim && (S.aim.k === 'run' || S.top === 0 || S.aim.n) && (x => (S.aim.k === 'run' && !x?.n ? null : x))(aimSay(now_())),
        cl = S.w.open && uShr.callable(C);
      const three = uSig.more(S) ? '<b class="ok">One more kill this turn gives 1 breath and a card.</b> ' : '';
      /* what his order means, in the turn it is first heard */ for (const q of S.cmds || []) (A.told_ ??= {})[q.id + q.k] ??= S.fights + '.' + S.turn;
      const orderT_ = (S.cmds || []).filter(q => q.then && byId(q.id)?.hp > 0).map(q => `<b class="wrn">Half of them are down. Next turn, ${ORDERS[q.then].n}:</b> ${ORDERS[q.then].s.replace(/^./, c => c.toLowerCase())} `).join('') || (S.cmds || []).filter(q => A.told_[q.id + q.k] === S.fights + '.' + S.turn && byId(q.id)?.hp > 0).map(q => `<b class="wrn">${ORDERS[q.k].n}:</b> ${ORDERS[q.k].s.replace(/^./, c => c.toLowerCase())} `).join('');
      const goes = A.I?.go,
        deep = S.aim?.k === 'down' && typeof DOWN !== 'undefined' && DOWN.drift(S);
      const wk = wokenBy(P0.N.ev, 1);
      const act_ =
          (cl
            ? `<button class="bare g-b g-do" data-g="call"><b>Call ${esc_(cl.p.n.replace(/^The /, 'the '))}</b><small>${cl.n} more${cl.pay ? ', and pay +50%' : ''}</small></button>`
            : ''),
        ln = s => (s ? `<span class="ln">${s.trim()}</span> ` : ''), /* a sentence is one piece: when there is no room it goes whole */
        top = [S.rise ? outT() + mawT(P0) : FT.loud(S) && now_()?.N.rise ? '<b class="wrn">End the turn now, and the Listener opens under you next turn.</b> ' : '', soreT(), S.rise ? '' : orderT_ || uSig.owes(S) + loudT(P0) + extraT(P0) /* one thing at a time: there is room for two or three lines */, handT(P0), three, pn ? `<b class="red">Caught between ${pn.ids.map(i => nm(byId(i))).join(' and ')}.</b> ` : '', notes.length && S.w.open ? uShr.note(notes) + ' ' : '', A.dry?.n === C.n ? `<b class="wrn">${A.dry.s}.</b> ` : '', wk.length ? `<b class="wrn">Ending the turn wakes ${sleepT(wk)}.</b> ` : '', a ? `<b class="${a.ok ? 'ok' : 'wrn'}">${{ strip: 'Crates', run: 'He is away in', hold: 'Winch' }[S.aim.k]} ${AIMS.canLeave(S) ? S.aim.n : a.n}${S.aim.k === 'run' ? '' : `. ${a.s}`}.</b> ` : '', w ? `<b class="wrn">${w}</b> ` : '', goes ? `<b class="wrn">${deep ? 'The undertow carries you' : 'You are moved'} to the marked square${S.me.g ? ', and half of your Guard is lost' : ''}.</b> ` : ''].map(ln).join('');
      s = `${optRow()}${act_}${top ? `<p class="do">${top}</p>` : ''}${dueT() || (top ? '' : `<p class="do">Nothing hits you if you end the turn now.</p>`)}`;
    }
    s = folk_('info', s, C) ?? s;
    if (sl && S.quiet && !s.includes('data-g="on"')) s = (onBtn().match(/^<button.*?<\/button>/) || [''])[0] + s; /* the way on stays, whatever is looked at before a fight */
    /* what says yes stands in one place, whether the words are under the board or have gone over its far edge: in the corner beside the cards, never with them */
    const yes = A.mode === 'wide' ? null : /<button class="bare g-b g-do" data-g="(?:play|drink2|swap)">.*?<\/button>/.exec(s);
    uHtml(E.dob, yes ? yes[0] : '');
    uHtml(E.info, yes ? s.replace(yes[0], '') : s);
    E.info.classList.remove('over', 'hi', 't1', 't2', 't3', 't4');
    const yw = yes ? E.dob.firstElementChild.offsetWidth : 0;
    E.info.classList.toggle('dbr', yw > 0 && yw < 150);
    E.info.classList.toggle('dbb', yw >= 150);
    /* never cut in the middle of a sentence: smaller first, then without what your square and End turn say as well */ if (!sl && (A.mode !== 'wide' || E.f.classList.contains('g-short'))) for (const k of ['t1', 't2', 't3', 't4']) if (E.info.scrollHeight > E.info.clientHeight + 1) E.info.classList.add(k);
    /* still too much: whole sentences go, the last first (what stands first cannot wait), so that no line is ever cut in half */ if (!sl && E.info.classList.contains('t4')) for (const d = [...E.info.querySelectorAll('.ln')]; d.length > 1 && E.info.scrollHeight > E.info.clientHeight + 1; ) (d.pop().remove(), (E.info._h = null));
    if (sl && E.info.scrollHeight > E.info.clientHeight + 1)
      E.info.classList.add('over'); /* what does not fit rises over the near edge of the board while it is asked for */
    if (sl && F?.geo && E.info.classList.contains('over') && A.mode !== 'wide') {
      const u = sl.id && byId(sl.id),
        o = E.cv.getBoundingClientRect(),
        r = E.info.getBoundingClientRect(),
        far = E.fld.getBoundingClientRect().top + r.height,
        hid = ([y, c, z = 1], w) => {
          const p = F.at(y, c),
            a = p.y + o.top - p.s * (0.6 + 0.9 * z),
            b = p.y + o.top + p.s * 0.45;
          return [w * Math.max(0, b - Math.max(a, r.top)), w * Math.max(0, Math.min(b, far) - a)];
        },
        L = [hid([S.me.y, S.me.c], 1), hid(u ? [u.y + u.s - 1, u.c, u.s] : sl.y != null ? [sl.y, sl.c, 0.2] : [S.me.y, S.me.c], 2)];
      if (L[0][0] + L[1][0] > L[0][1] + L[1][1] + 8) E.info.classList.add('hi');
    }
  }
  // ---------- what you could do, kind by kind, always in the same order. A kind does not say how it would end: a cold player with "lose 0" on a button stopped thinking and looked for it.
  // Touch a kind and every way of doing it says so for itself: each square you could walk to, each card of that kind, what End turn would then cost. All of them, none of them marked ----------
  const KIND = { hit: 'Hit', hold: 'Guard', move: 'Move', shove: 'Shove', hand: 'Order' },
    uShow = k => typeof FIRST === 'undefined' || FIRST.offers(C)[k],
    kindsOf = c =>
      [
        c.v || c.by || c.fool || (c.fx && c.ty !== 'guard') ? 'hit' : c.guard ? 'hold' : '',
        c.push || c.pull || c.lure ? 'shove' : '',
        c.aim === 'step' || c.blink || c.swap ? 'move' : ''
      ].filter(Boolean);
  const after1 = N =>
    N.over === 'lost'
      ? { dead: 1, me: S.me.hp }
      : N.over || N.quiet
        ? { won: 1, me: Math.max(0, S.me.hp - N.me.hp) }
        : (a => ({ me: Math.max(0, S.me.hp - N.me.hp + a.me - (a.gain || 0)), dead: a.dead, won: a.won }))(ahead_(N));
  function options() {
    // how many ways there are of each kind, the least they ask, and why there are none
    const o = {},
      no = {};
    const put = (k, n) => {
      const q = (o[k] ??= { n: 0, cost: 9 });
      q.n++;
      q.cost = Math.min(q.cost, n);
    };
    S.hand.forEach((h_, i) => {
      const K = kindsOf(FT.card(S, h_)),
        L = FT.aims(S, i);
      for (const k of K) L.length ? put(k, FT.cost(S, h_)) : (no[k] ??= why(i)?.[0]);
    });
    const T = Object.values(FT.steps(S));
    /* your own feet: the cost is what the rules ask for the nearest square, whatever a card that moves you would cost */ if (T.length) o.move = { n: T.length, cost: Math.min(...T.map(p => p.cost)), sq: 1, free: T.filter(p => !p.cost).length, more: T.some(p => p.cost > T[0].cost || p.cost < T[0].cost) };
    const P = S.pals.filter(p => p.hp > 0 && !p.thing);
    if (P.length) {
      if (P.some(p => FT.orderOk(S, p))) o.hand = { n: P.length, cost: 0 };
      else no.hand = S.order ? 'Given' : 'Not now';
    }
    return { o, no, pal: P.length > 0 };
  }
  // the ways of one kind, each with what it would cost. A card that can be aimed says the least and the most
  function ways(k) {
    const w = { card: new Map() };
    if (k === 'move') {
      S.hand.forEach((h_, i) => {
        if (kindsOf(FT.card(S, h_)).includes(k) && FT.aims(S, i).length) w.card.set(h_.u, 'moves you');
      });
      return w;
    }
    if (k !== 'hand')
      S.hand.forEach((h_, i) => {
        if (!kindsOf(FT.card(S, h_)).includes(k)) return;
        const L = FT.aims(S, i),
          seen = new Set(),
          R = [];
        for (const a of L) {
          const id = a.self ? 's' : a.dir ? 'd' + a.dir : a.id || a.y + '.' + a.c;
          if (seen.has(id) || R.length > 20 || (!a.self && k !== 'move' && !a.cells.some(p => FT.at(S, ...p)?.side === 'foe'))) continue;
          seen.add(id);
          const N = FT.copy(S);
          if (FT.play(N, i, a) !== false) R.push(after1(N));
        }
        if (R.length) {
          const v = R.map(x => (x.dead ? 1e6 : x.me)),
            a = Math.min(...v),
            b = Math.max(...v),
            t = x => (x >= 1e6 ? 'you fall' : x);
          w.card.set(h_.u, a === b ? (a >= 1e6 ? 'you fall' : `then lose ${a}`) : `then lose ${t(a)} to ${b >= 1e6 ? 'all' : b}`);
        }
      });
    return w;
  }
  const optNow = () => (S.quiet ? null : A.ops && A.ops.S === S && A.ops.n === C.n ? A.ops : (A.ops = { S, n: C.n, ...options() })),
    kindOn = () => (A.kind && A.kindN === C.n && !S.quiet ? A.kind : '');
  function optRow() {
    if (S.quiet || C.ask) return '';
    const O = optNow(),
      on = kindOn(),
      Q = Object.keys(KIND).filter(k => uShow(k) && (k !== 'hand' || O.pal));
    const lv = AIMS.canLeave(S) ? `<button class="bare g-b g-op g-lv" data-g="aimgo"><b>Leave</b><small>${S.aim.n} crates</small></button>` : ''; // the wreck has given enough: going is one of the things you can do
    return Q.length || lv
      ? `<div class="g-opts">${Q.map(k => {
          const x = O.o[k];
          return `<button class="bare g-b g-op${on === k ? ' on' : ''}" data-g="opt" data-v="${k}" aria-pressed="${on === k}"${x ? '' : ' disabled'}><b>${KIND[k]}${x && !(x.sq && !x.cost) ? `<i>${x.cost ? x.cost + (x.more ? '+' : '') : 'free'}</i>` : ''}</b><small>${x ? (x.sq ? (x.free ? (x.free < x.n ? `${x.free} of ${x.n} free` : `${x.n} free`) : `${x.n} ${pl(x.n, 'square')}`) : k === 'hand' ? 'once a turn' : `${x.n} ${pl(x.n, 'card')}`) : O.no[k] || (k === 'move' ? 'No step left' : 'No card')}</small></button>`;
        }).join('')}${lv}</div>`
      : '';
  }
  function pressOpt(k) {
    if (!optNow()?.o[k]) return;
    const on = kindOn() === k;
    A.pre = A.hov = A.sure = null;
    A.sel = null;
    A.kind = on ? null : k;
    A.kindN = C.n;
    A.ways = on ? null : ways(k);
    if (!on && k === 'hand') {
      const p = S.pals.find(p => p.hp > 0 && !p.thing && FT.orderOk(S, p));
      if (p) A.sel = { t: 'pal', id: p.id };
    }
    say('ui');
    hap('tap');
    paint();
    hand();
  }
  // why a card is dark: a word for the card, a sentence for under the board
  const why = i => {
    if (FT.aims(S, i).length) return null;
    const k = S.hand[i],
      c = FT.card(S, k),
      n = FT.cost(S, k),
      up = FT.awake(S).length;
    if (k.hid && n > S.breath) return [`Needs ${n}`, `Needs ${n} breath, or somebody in reach with his back to you.`];
    if (n > S.breath) return [`Needs ${n}`, `Needs ${n} breath. You have ${S.breath}.`];
    if (FT.has(S, 'd_once') && S.used.includes(c.id)) return ['Once a turn', 'On this map you cannot play the same card twice in a turn.'];
    if (S.quiet) return ['', S.foes.some(e => e.hp > 0 && e.slp) && (c.v || c.by || c.fx) && !c.fool && !c.empty && c.aim !== 'step' ? nearT(c) || 'Nobody in reach.' : 'Nobody is awake. It is for a fight.'];
    if (c.redraw) return ['No other card', 'There is no other card in your hand to put back.'];
    if (FT.whyNot(S, i)) return ['Next turn', FT.whyNot(S, i)];
    if (c.aim === 'pal') return S.K.cls === 'binder' ? ['Raise one first', 'None of your dead is standing. Raise one first.'] : ['None of yours', 'Nobody of yours is standing.'];
    if (c.aim === 'step') return ['No way there', 'There is no free square to come to.'];
    if (c.raise && S.raised) {
      const L = [...S.graves.map(g => [Math.floor(g / S.w.w), g % S.w.w]), ...(S.w.hatch || [])];
      if (!L.length) return ['No one fell', 'Nobody has fallen here yet.'];
      return L.some(q => FT.gap(S.me, { y: q[0], c: q[1], s: 1 }) <= c.rng) ? ['Stood on', 'Somebody stands where the dead would get up. Move them off it.'] : ['Too far', S.w.hatch?.length ? 'Nobody has fallen within reach, and no hatch is.' : 'Nobody has fallen within reach.'];
    }
    if (c.empty) return ['No room', 'There is no free square for it.'];
    if (!up) return ['No one awake', 'Nobody is awake.'];
    const near = FT.awake(S).filter(e => FT.gap(e, S.me) <= (c.aim === 'near' ? 1 : c.rng || 0));
    if (c.pot && !FT.awake(S).some(e => e.st.poison)) return ['No Poison', 'Nobody has Poison.'];
    if (c.need && !near.some(e => e.st[c.need])) return FT.awake(S).some(e => e.st[c.need]) ? ['Too far', `Whoever has ${WORDS[c.need].n} is out of reach.`] : [`No ${WORDS[c.need].n}`, `Nobody has ${WORDS[c.need].n}.`];
    if (c.blink && near.length) return ['No room behind', near.length > 1 ? 'No free square behind anybody in reach.' : `There is no free square behind ${named(near[0]) ? '' : 'the '}${nm(near[0])}.`];
    return c.aim === 'dir' ? ['No one in line', 'Nobody stands in line with you.'] : ['Too far', nearT(c) || 'Nobody in reach from here.'];
  };
  // how far off the nearest of them is, and how far the card goes
  const nearT = c => {
      const e = S.foes.filter(e => e.hp > 0 && !e.prop && (S.quiet || !e.slp) && FT.on(S, e.y, e.c)).sort((a, b) => FT.gap(a, S.me) - FT.gap(b, S.me))[0],
        R = c.aim === 'near' || c.aim === 'self' ? 1 : c.aim === 'dir' ? c.len || 1 : (c.rng || 1) + (c.area === 'spot' ? c.rad || 0 : 0),
        g = e && FT.gap(e, S.me),
        sq = n => `${n} ${pl(n, 'square')}`;
      if (!e) return '';
      const who = `${named(e) ? '' : 'the '}${nm(e)}`;
      return g > R ? `Nobody in reach. The nearest, ${who}, is ${sq(g)} away, and this reaches ${R}.` : c.aim === 'dir' ? `Nobody in line with you. The nearest, ${who}, is ${sq(g)} away.` : '';
    },
    // a card that is there to hit, with squares to aim at and nobody on any of them
    reachT = i => {
      const c = FT.card(S, S.hand[i]);
      return (c.v || c.by || c.fx || c.push || c.pull) && c.aim !== 'pal' && c.aim !== 'step' && !c.empty && !FT.aims(S, i).some(a => a.cells.some(p => FT.at(S, ...p)?.side === 'foe')) ? nearT(c) || 'Nobody in reach.' : '';
    };
  // where what you will lose comes from, blow by blow, as the rules played it
  const dueT = () => {
    const P = now_(),
      L = (P?.hits || []).filter(h => h.id === 'me' && h.d > 0);
    if (!L.length) return '';
    const g = L.reduce((a, h) => a + h.g, 0),
      nm_ = h => {
        const e = byId(h.by);
        return e?.prop ? GROUND[e.k].n : WORDS[h.by] ? WORDS[h.by].n : h.by === 'debt' ? 'The slate' : h.by === 'lid' ? 'Under the hatch' : h.by === 'din' ? DIN.who.replace(/^t/, 'T') : e ? (h.burst ? `${nm(e)} bursting` : nm(e)) : 'A blow';
      };
    return `<p class="due">${L.slice(0, 6)
      .map(h => `${nm_(h)} <b>${h.d}</b>`)
      .join(', ')}${L.length > 6 ? ' and more' : ''}.${g ? `<span class="gd"> Guard takes ${g}${g > S.me.g ? ` (${S.me.g} now, ${g - S.me.g} more at End turn)` : ''}.${!P.me && !P.dead && S.me.g && !FT.has(S, 'carry') && !S.carry && !FT.has(S, 'keep') ? ' It holds on this square only.' : ''}</span>` : ''}</p>`;
  };
  // the largest thing in them that is said nowhere else under the board: the bells and who stands across have a line of their own
  const extraT = P => {
    const q = madeS(onMe(P));
return q && !['din', 'pinch'].includes(q[0]) ? `<b class="wrn">${q[1]} of what hits you comes from ${FROM[q[0]]}${q[0] === 'corner' ? ' hitting harder' : ''}.</b> ` : '';
  };
  const swapAt = p => !S.quiet && !p.thing && p.hp > 0 && FT.steps(S)[FT.key(S, p.y, p.c)];
  // who is on his way, as the rules count them (FT.due): who comes now, who is held down, who has to wait for room, and who comes after
  const I_waves = () => {
    const D = FT.due(S),
      none = !FT.awake(S).length,
      o = [];
    if (D.now) o.push(`${none ? 'The rest come now: ' : ''}${D.now} more ${none ? '' : D.now > 1 ? 'arrive ' : 'arrives '}when you end the turn.`);
    if (D.held) o.push(`${D.held} held down.`);
    if (D.wait > 0 && !D.now) o.push(`${D.wait} more ${D.wait > 1 ? 'wait' : 'waits'} until there is room.`);
    if (!D.now && D.next) o.push(`${D.next.n} more ${D.next.n > 1 ? 'arrive' : 'arrives'} in ${D.next.in} turns.`);
    return o.join(' ');
  };
  // ---------- life, breath and the buttons ----------
  // the Din, on the button that ends the turn: how loud it is, and how loud it would be after what you hold (hollow, it would be added; struck out, it would fade)
  const dinT = () => {
    if (!S || !FT.loud(S) || S.over) return '';
    const f = FT.dinFull(S),
      n = A.busy && F?.dinN != null ? F.dinN : S.din || 0,
      up = A.busy && F?.g ? F.ls?.m === 'lie' : !!S.rise, // while it is played out: as the board shows it
      q = A.busy || S.quiet ? null : selI() >= 0 ? A.pre?.N : null,
      to = up ? 0 : q ? q.din || 0 : n,
      end = A.busy || S.quiet || q || up ? null : now_()?.N.din;
    // a bell that has just been rung swings once
    if (n > (A.din0 ?? n)) A.dinA = { from: A.din0, t: performance.now() };
    A.din0 = n;
    const was = A.dinA && performance.now() - A.dinA.t < 900 ? A.dinA.from : n;
    const call = !up && q?.rise, // what you hold would fill it: it would open there and then
      mid = Math.ceil(f / 2);
    // they hang in two halves with room for the words between them. The more are rung the hotter all of them are: so much harder are you hit
    return `<i class="g-din${up ? ' up' : n >= f - 1 ? ' loud' : ''}${call ? ' call' : ''}" style="--n:${f};--h:${up ? 1 : f > 1 ? (Math.max(0, n - 1) / (f - 1)).toFixed(2) : 0}" data-g="din" role="img" aria-label="${up ? 'The Listener is coming up' : `The Din, ${n} of ${f}`}"><b>${up ? 'It comes' : 'Din'}</b>${Array.from({ length: f }, (_, i) => `<u class="${up ? 'x' : i < n ? (end != null && i >= end ? 'x off' : i >= was ? 'x new' : 'x') : i < to || call ? 'add' : ''}${i === mid ? ' mid' : ''}" style="--i:${i}"></u>`).join('')}</i>`;
  };
  // a wreck gives nothing up unless he stands on it: said on the button that ends the turn, or two turns go by beside it
  const offT = (P, slim, as) => (!as && S.aim?.k === 'strip' && S.ps[0] === 2 && AIMS.look(S, P)?.st === 'off' ? '. Not on the wreck' : '');
  function endText() {
    if (A.busy) return ['', 'Wait', ''];
    if (S.over || C.ask) return ['', '', ''];
    if (S.quiet) return onNext() ? ['', 'All quiet', ''] : S.w.open ? uShr.end(C) : nextWalk() ? ['go', 'Walk on', ''] : ['', 'Nowhere to go', ''];
    if (A.sure?.n === C.n) return ['dead sure', risk(), 'End turn anyway?'];
    const P = now_(),
      as = selI() >= 0 && A.pre || (A.sel?.t === 'sq' && A.I?.path) || ordered() ? 'now: ' : '' /* something else is being looked at: this button still speaks of how things stand */,
      fell = S.pals.filter(p => p.hp > 0 && !p.thing && P.fell.includes(p.id)).map(nm),
      f = fell.length ? `${fell.join(' and ')} ${fell.length > 1 ? 'fall' : 'falls'}` : '';
    /* what you hold would open the Listener: then this button speaks of that */ {
      const q = !S.rise && (selI() >= 0 ? A.pre : A.sel?.t === 'sq' && A.there?.rise ? { N: A.there, then: A.walk } : null);
      if (q?.N?.rise && q.then) return ['', 'End turn', q.then.dead ? 'then: you fall' : (s => `${s ? '' : 'then: '}${mawS(q.then, s)}${q.then.me ? (s ? (q.then.maw?.gone.length + q.then.maw?.hurt.length ? '-' : 'lose ') : 'you lose ') + q.then.me : s ? 'not you' : 'and you lose nothing'}`)(slim_()), q.then.dead || q.then.me ? 'red' : 'ok'];
    }
    if (P.N.away) return ['dead', 'End turn', 'He gets away'];
    if (P.dead) {
      const all = P.hits.filter(x => x.id === 'me').reduce((a, x) => a + x.d - x.g, 0);
      return ['dead', 'End turn', all > S.me.hp ? `You fall, by ${all - S.me.hp}` : 'You fall'];
    }
    if (P.won)
      return [
        P.me > S.me.hp * 0.15 ? '' : 'go',
        'End turn',
        (P.N.over === 'won' && !C.map.practice ? 'Wins the map' : S.w.fixed ? 'Clears the floor' : 'Wins the fight') +
          (P.N.fled > S.fled ? ', the rest leave' : '') +
          (P.me ? `, lose ${P.me}` : P.gain ? `, gain ${P.gain}` : '') +
          (f && P.N.over !== 'won' ? `. ${f}` : ''),
        P.me > S.me.hp * 0.15 || (f && P.N.over !== 'won') ? 'red' : 'ok'
      ];
    const slim = slim_(),
      N = P.N.aim,
      last = S.aim?.k === 'strip' && S.aim.n < S.aim.need && N?.n >= S.aim.need; /* the crate that is enough */
    if (last && !as) return ['', 'End turn', `${slim ? 'Last crate' : 'Last crate: then leave and win, or stay'}${P.me ? `. Lose ${P.me}` : ''}${f ? `. ${f}` : ''}`, P.me || f ? 'red' : 'ok'];
    /* lit only when nothing useful is left: no card, and no step while something would still find you */ const out = !S.hand.some((k, i) => FT.aims(S, i).length) && !(P.me > 0 && Object.keys(FT.steps(S)).length);
    return [out ? 'go' : '', 'End turn', as + (!slim && !as && S.aim && AIMS.ok(S.aim.k) && AIMS.look(S, P)?.st === 'on' ? (S.aim.k === 'hold' ? 'winch turns, ' : 'crate comes up, ') : '') + (P.maw && !as ? mawS(P, slim) : '') + (P.me > 0 ? `${slim && !as && mawS(P, 1) ? '-' : 'lose '}${P.me}${(k => (k.length && !(slim && P.maw) ? `, ${k.map(q => WORDS[q].n).join(' and ')}` : slim || as || f || P.maw ? '' : (q => (q ? `, ${q[1]} from ${FROM[q[0]]}` : ''))(madeS(onMe(P)))))(Object.keys(FT.leaves(P.N, P.N.ev)))}` : as ? 'nothing' : P.maw ? 'not you' : slim ? 'lose nothing' : 'nothing gets through') + offT(P, slim, as) + (f ? `. ${f}` : ''), P.me > 0 || f || offT(P, slim, as) ? 'red' : 'ok'];
  }
  // what ending the turn would cost for good: you, or the one you hired. One of the raised dead does not count
  const risk = () => {
    const P = now_(),
      p = P && S.pals.find(p => p.hp > 0 && !p.thing && !p.dead && P.fell.includes(p.id));
    return !P || P.N.over === 'won' ? '' : P.N.away ? 'He gets away' : P.dead ? 'You fall' : p ? `${nm(p)} falls` : '';
  };
  // the next thing to do while nobody is awake, if it wakes somebody or ends the trip: a button of its own, never where End turn is
  // on an open shore: the furthest square on the way there that wakes nobody. Walked on a copy first: somebody may lie by the way, or further on than can be seen
  const farOn = t => {
      const T = FT.steps(S);
      return OPEN.way(C, t.y, t.c)
        .path.slice(0, 13)
        .reverse()
        .find(q => T[FT.key(S, ...q)] && !Object.keys(FT.wakesAt(S, ...q)).length && !trial(...q).up.length);
    },
    walkOn = R => {
      const t = uShr.dest(R); // only to where he said he is going
      let q,
        did = false;
      for (let g = 0; g < 12 && t && S.quiet && !R.ask && (q = farOn(t)) && R.step(...q); g++) did = true;
      return did;
    };
  const onNext = () => {
      if (!S.quiet || S.over || C.ask) return null;
      if (!S.w.open) return (w => (w?.wake ? { t: 'Wake them', s: w.wake, go: 1 } : null))(nextWalk()); // whom you can see by name, whoever lies further up not yet
      if (A.on?.n === C.n && A.on.C === C) return A.on.v;
      const t = uShr.dest(C),
        none = !t && !OPEN.targets(C, 9).length,
        [, a, b] = uShr.end(C, 1);
      return (A.on = { n: C.n, C, v: none ? { t: a, s: b } : !t || farOn(t) ? null : { t: t.k === 'pack' ? 'Wake them' : 'Go on', s: b } }).v;
    },
    onBtn = () => (w => (w ? `<button class="bare g-b g-do g-on" data-g="on">${w.t}</button><p class="do"><b>${esc_(w.s)}.</b>${w.go ? ' You walk the marked way, and they wake.' : ''}</p>` : ''))(onNext());
  // what you would lose stands in the line along the top: in few words if there is no room for all of them, then instead of the name of the shore, and at the narrowest the count on the pack alone says it
  function fitTop() {
    const u = E.way.querySelector('.g-uns'),
      f = E.f.classList;
    f.remove('g-un1', 'g-un2', 'g-un3');
    if (!u) return;
    for (const k of ['g-un1', 'g-un2', 'g-un3']) {
      const b = E.name.firstElementChild,
        o = E.cmd.querySelector('.g-ord b');
      if (u.offsetWidth <= E.way.clientWidth && !(o?.scrollWidth > o?.clientWidth + 1) && b.scrollWidth <= b.clientWidth + 1 && E.name.scrollWidth <= E.name.clientWidth + 1) return;
      f.add(k);
    }
  }
  function hud() {
    if (!E || !S) return;
    const v = A.busy && F?.hero ? { hp: F.hero.hp, g: F.hero.g } : S.me,
      P = A.busy || S.quiet || S.over ? null : now_(),
      m = S.me.max,
      mb = FT.maxBreath(S),
      [cl, a, b, bc] = endText();
    OL.to = Math.max(0, v.hp / m);
    OL.th = P ? P.me / m : 0;
    uHtml(E.life.children[1], `${Math.max(0, v.hp)}<small>of ${m}</small>`);
    uHtml(E.life.children[2], P?.me ? `-${P.me}` : P?.gain ? `<u>+${P.gain}</u>` : '');
    E.life.setAttribute('aria-label', `Life ${v.hp} of ${m}`);
    E.life.classList.toggle('dead', !!P?.dead);
    OM.to = Math.min(1, S.breath / Math.max(3, mb));
    uHtml(E.breath.children[1], `${S.breath}<small>breath</small>`);
    uHtml(E.breath.children[2], S.breath && !S.quiet && !A.busy && !uSig.more(S) ? `unspent: ${FT.sc(S, 'guard', T10.rest * S.breath)} Guard` : uSig.more(S) && !A.busy ? `<u>one more${uSig.beads(S)}</u>` : '');
    E.breath.setAttribute('aria-label', `Breath ${S.breath}`);
    E.end.className = 'bare g-b g-end ' + cl;
    E.end.disabled = !a || A.busy || a === 'Nowhere to go' || a === 'All quiet';
    uHtml(E.end, `${dinT()}<span>${a}</span>${b ? `<small class="${bc || ''}">${b}</small>` : ''}`);
    E.end.classList.toggle('long', b.length > 22);
    E.undo.disabled = A.busy || !C.canUndo;
    E.fl.disabled = A.busy || S.fl < 1 || !!S.drank || !FT.thirst(S) || !!S.over;
    uHtml(E.fl, `<img src="assets/item/flask_life.webp" alt=""><b>${S.fl}</b>`);
    E.fl.setAttribute('aria-label', `Drink a flask, ${S.fl} left`);
    uHtml(
      E.way,
      S.w.open || S.w.fixed
        ? uShr.marks(C)
        : C.w.packs
            .map((p, i) => `<i class="${p.boss ? 'b ' : ''}${S.ps[i] === 2 && !S.foes.some(e => e.pk === i && e.hp > 0) ? 'x' : S.ps[i] === 2 ? 'on' : ''}"></i>`)
            .join('') +
            (C.map.chart?.kp
              ? `<button class="bare g-pw" data-g="p:pow" data-v="${C.map.chart.kp}" aria-label="${esc_(RULES[C.map.chart.kp].n)}">${uPic('skill/' + RULES[C.map.chart.kp].art, '')}</button>`
              : '')
    );
    const les = !A.busy && !S.quiet && typeof FIRST !== 'undefined' && FIRST.lesson(C);
    E.f.classList.toggle('g-les', !!les);
    uHtml(
      E.name,
      les
        ? `<b>${les.n}</b><span>${les.t}</span>`
        : `<b>${esc_(C.map.n || 'The shore')}</b><span>${S.w.fixed || S.w.open ? uShr.floor(C) : S.quiet ? `Tier ${C.map.tier}${S.aim && AIMS.ok(S.aim.k) && !aimOn() ? `, ${AIMS.INFO[S.aim.k].n.replace(/^./, c => c.toLowerCase())}` : ''}` : `Turn ${S.turn}`}</span>`
    );
    if (!A.busy) A.cmds = S.quiet || S.over ? [] : (S.cmds || []).map(o => ({ ...o }));
    if (!E.cmd.querySelector('.broken') || !A.busy)
      uHtml(
        E.cmd,
        (A.cmds || [])
          .slice(0, 2)
          .map(o => `<button class="bare g-b g-ord${A.sel?.t === 'cmd' && A.sel.id === o.id ? ' on' : ''}${o.then ? ' soon' : ''}" data-g="cmd" data-v="${o.id}" aria-label="${ORDERS[o.k].n}, the captain's order${o.then ? `. Next turn: ${ORDERS[o.then].n}` : ''}">${(u => (u ? `<img class="fc" src="assets/mon/${u.k}.webp" alt="">` : ''))(byId(o.id))}<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${F?.signOf(ORDERS[o.then || o.k].ic) || ''}"/></svg><b>${o.then ? '<i>Next: </i>' : ''}${ORDERS[o.then || o.k].n}</b></button>`)
          .join('')
      );
    const aq = aimOn() && (!S.over || A.busy) ? (A.busy ? A.aq : (A.aq = aimT_(S.quiet ? null : now_()))) : null;
    if (aq && !A.cmds?.length) {
      const n = A.busy ? (A.cnt ?? aq.n) : aq.n,
        I = AIMS.INFO[aq.k];
      uHtml(
        E.cmd,
        `<button class="bare g-b g-ord g-aim s-${aq.st}${A.sel?.t === 'aim' ? ' on' : ''}" data-g="aimq" aria-label="${I.n}: ${aq.k === 'run' ? `${aq.left} turns left` : `${n} of ${aq.of}`}"><img src="assets/prop/${{ hold: 'winch_0', strip: 'crate', run: 'jetty' }[aq.k]}.webp" alt=""><b>${I.n}</b><i class="nn">${{ hold: 'Winch', strip: 'Wreck', run: 'Runner' }[aq.k]}</i>${aq.k === 'run' ? `<em>${aq.left || ''}<small> turn${aq.left === 1 ? '' : 's'}</small></em>` : `<span class="gp${aq.of > 5 ? ' many' : ''}">${Array.from({ length: aq.of }, (_, i) => `<u class="${i < n ? 'x' : i === n && aq.st === 'on' ? 'nx' : ''}"></u>`).join('')}</span>`}</button>`
      );
    }
    E.f.classList.toggle('g-ords', !!A.cmds?.length || !!aq);
    E.eye.hidden = !!S.quiet || !!S.over;
    uHtml(E.eye, EYE[figs() ? 1 : 0]);
    E.eye.setAttribute('aria-label', figs() ? 'The board is detailed. Show less' : 'The board is simple. Show all');
    uHtml(E.spd, `${DBS().spd || 1}x`);
    if (typeof uPack !== 'undefined') uPack.badge(C, E.pack, A.air);
    fitTop();
    uSig.hud(C, A);
  }
  function orbs(now) {
    orbT = requestAnimationFrame(orbs);
    const dt = Math.min(0.05, (now - (A.t || now)) / 1000);
    A.t = now;
    if ((A.k = !A.k)) return;
    OL.draw(dt * 2);
    OM.draw(dt * 2);
  }
  // ---------- the hand. A card keeps its place until the turn ends; one that is played leaves its gap ----------
  function hand(force) {
    if (!E || !S || A.ended) return;
    {
      const o = S.w.open && S.quiet && !A.busy && !A.cards && !S.hand.some((k, i) => FT.aims(S, i).length);
      E.place.hidden = !o;
      E.hand.hidden = !!o;
      if (o) uShr.panel(C, E.place);
    }
    const us = S.hand.map(k => k.u),
      H = E.hand,
      key = S.turns + '.' + S.fights + '.' + S.turn + '.' + S.quiet;
    if (slots.key !== key) {
      slots = us.slice();
      slots.key = key;
    }
    for (let j = 0; j < slots.length; j++) if (slots[j] && !us.includes(slots[j])) slots[j] = 0;
    for (const u of us)
      if (!slots.includes(u)) {
        const g = slots.indexOf(0);
        g < 0 ? slots.push(u) : (slots[g] = u);
      }
    const old = {};
    for (const el of H.children) if (!el.classList.contains('gone')) old[el.dataset.u] = el;
    const r = { w: H.clientWidth, h: H.clientHeight },
      n = slots.length,
      M = A.mode;
    let w, hh, at;
    if (M === 'tall' && r.w < 520) {
      const k = n > 6 ? 4 : 3;
      w = (r.w - 8) / k - 5;
      hh = (r.h - 6) / 2 - 5;
      at = j => [6 + (j % k) * (w + 5), 5 + Math.floor(j / k) * (hh + 6)];
    } else if (M === 'tall') {
      w = Math.min(r.h * 0.72, r.w / Math.max(4, Math.min(n, 5)) - 5, 176);
      hh = Math.min(r.h - 8, w * 1.62);
      const g = Math.min(w + 7, (r.w - w - 4) / Math.max(1, n - 1));
      at = j => [r.w / 2 + (j - (n - 1) / 2) * g - w / 2, (r.h - hh) / 2];
    } else if (M === 'side') {
      w = r.w - 4;
      const k = Math.max(4, n);
      hh = Math.min(136, (r.h - 4) / Math.min(k, 7) - 5);
      const g = Math.min(hh + 6, (r.h - hh - 2) / Math.max(1, n - 1));
      at = j => [2, j * g];
    } else {
      w = Math.min(176, (r.w - 10) / 2);
      const rows = Math.ceil(Math.max(4, n) / 2);
      hh = Math.min(w * 1.34, (r.h - 4) / rows - 8);
      at = j => [r.w / 2 + (j % 2 ? 4 : -w - 4), (r.h - rows * (hh + 8)) / 2 + Math.floor(j / 2) * (hh + 8)];
    }
    // no room for every word: the name, the cost and the figures, and the one you touch opens (sig.js)
    const few = uSig.few(M, n, w, hh);
    if (few && M === 'tall' && r.w >= 520) {
      w = Math.min(w, (r.w - 10) / n - 6);
      at = j => [r.w / 2 + (j - n / 2) * (w + 6) + 3, (r.h - hh) / 2];
    }
    H.classList.toggle('flat', M === 'tall' && r.w < 520);
    H.style.setProperty('--fz', (M === 'side' ? 13.5 : clamp_(w / 11, 12, 15)).toFixed(1) + 'px');
    H.style.setProperty('--w', w + 'px');
    H.style.setProperty('--h', hh + 'px');
    const long = k => A.tight?.get(k.u) === `${w}.${hh}.${FT.text(S, FT.card(S, k))}`,
      all = S.hand.some(long); /* all of them say it in full, or all in short: never the same card two ways in one hand */
    const keepU = uSig.kept(S);
    S.hand.forEach((k, i) => {
      const c = FT.card(S, k),
        cost = uSig.price(S, k, i),
        why_ = uSig.costWhy(S, k, c, cost),
        L = FT.aims(S, i),
        up = A.sel?.t === 'card' && A.sel.u === k.u,
        j = slots.indexOf(k.u),
        [x, y] = at(j);
      let el = old[k.u];
      const born = !el;
      if (born) {
        el = document.createElement('button');
        el.className = 'bare g-card';
        el.dataset.u = k.u;
        el.style.transform = `translate(${r.w / 2}px,${r.h + 60}px) scale(.7)`;
        el.style.opacity = 0;
        H.append(el);
        uSig.born(k.u, el, w, hh);
      }
      delete old[k.u];
      const rigs = (h.rigs?.[k.id] || []).filter(Boolean).length;
      const full = FT.text(S, c),
        tight = few || all,
        open = tight && (up || A.over === k.u) && !drag?.on,
        lines = tight && !open;
      uHtml(
        el,
        `<span class="art" style="background-image:url(assets/skill/${c.art}.webp)"></span><span class="fr"></span><span class="bd"><b class="nm">${c.n}</b>${why_ ? `<em class="wh${cost > c.cost ? ' up' : ''}">${why_[lines || M === 'side' ? 1 : 0]}</em>` : ''}<span class="${lines ? 'fg' : 'tx'}">${lines ? uSig.figures(S, c) : words(full)}</span>${L.length || S.quiet ? '' : `<span class="wy">${why(i)[0]}</span>`}</span><span class="co${cost > c.cost ? ' more' : cost < c.cost ? ' less' : ''}">${cost}</span>${rigs ? `<span class="rg">${'<i></i>'.repeat(rigs)}</span>` : ''}${kindOn() && !A.sel && A.ways?.card.has(k.u) ? `<span class="wy pr">${A.ways.card.get(k.u)}</span>` : ''}${FT.rings(S) && L.length ? `<i class="bl${(S.din || 0) + T10.din.card >= FT.dinFull(S) ? ' last' : ''}" aria-hidden="true"></i>` : ''}${uSig.cuff(k)}${uSig.pin(S, k, keepU.has(k.u))}`
      );
      el.full = `${w}.${hh}.${full}`;
      const O = open ? uSig.open(M, r, x, y, w, hh, k.hid) : null;
      for (const [p, v] of [['--w', O?.w], ['--h', O?.h]]) v ? el.style.setProperty(p, v + 'px') : el.style.removeProperty(p);
      el.classList.toggle('few', lines);
      el.classList.toggle('slim', lines && hh < 54);
      el.classList.toggle('open', open);
      el.classList.toggle('hid', !!k.hid);
      el.classList.toggle('pick', uSig.picking());
      el.classList.toggle('no', !L.length);
      el.classList.toggle('up', up);
      el.classList.toggle('way', !!(kindOn() && !A.sel && A.ways?.card.has(k.u)));
      el.classList.toggle('teach', !up && L.length > 0 && !S.quiet && (A.way ? A.way === k.u : typeof FIRST !== 'undefined' && FIRST.about(C, c.ty)));
      el.classList.toggle('t-' + c.ty, true);
      el.setAttribute('aria-label', `${c.n}, ${cost} breath. ${FT.text(S, c)}${FT.rings(S) && L.length ? ' Rings a bell.' : ''}`);
      el.style.zIndex = open || up ? 30 : j + 1;
      const [dx, dy, s] = O ? [O.x - x, O.y - y, 1] : k.hid && !up ? (M === 'side' ? [-10, 0, 1] : [0, -5, 1]) : up ? (M === 'tall' ? [0, r.w < 520 ? 0 : -Math.min(22, y + 14), 1.04] : [M === 'side' ? -12 : 0, 0, 1.04]) : [0, 0, 1],
        go = () => {
          el.style.transform = `translate(${x + dx}px,${y + dy}px) scale(${s})`;
          el.style.opacity = 1;
        };
      if (born && !calm()) {
        el.getBoundingClientRect();
        el.style.transitionDelay = i * 35 + 'ms';
        go();
        setTimeout(() => {
          el.style.transitionDelay = '';
        }, 400);
      } else if (drag?.on && drag.u === k.u) {
      } else go();
    });
    for (const u in old) gone(old[u], 0);
    fit();
  }
  // words that do not fit are set a little smaller, never below 11.5
  const fit = () => {
    let more = 0;
    for (const el of E.hand.children) {
      const b = el.querySelector('.bd'),
        k = E.hand.style.cssText + el.style.width + el._h;
      if (!b || el.fk === k || el.classList.contains('gone')) continue;
      el.fk = k;
      b.style.fontSize = '';
      b.classList.remove('low');
      // short cards: a figure that has no room is left out whole, never cut
      const T = [...b.querySelectorAll('.fg i')],
        fg = b.querySelector('.fg');
      for (const t of T) t.hidden = false;
      while (T.length > 1 && (b.scrollHeight > b.clientHeight + 1 || fg.scrollHeight > fg.clientHeight + 1)) T.pop().hidden = true;
      const shrink = () => {
        b.style.fontSize = '';
        let z = parseFloat(getComputedStyle(b).fontSize);
        while (b.scrollHeight > b.clientHeight + 1 && z > 11.5) {
          z = Math.max(11.5, z - 0.5);
          b.style.fontSize = z + 'px';
        }
        return b.scrollHeight <= b.clientHeight + 1;
      };
      if (shrink() || el.classList.contains('few')) continue;
      b.classList.add('low');
      if (shrink()) continue;
      if (el.classList.contains('open')) {
        // the one you hold grows until all of it can be read
        const h0 = parseFloat(el.style.getPropertyValue('--h')),
          h1 = Math.min(E.hand.clientHeight - 2, h0 + b.scrollHeight - b.clientHeight + 2),
          m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(el.style.transform);
        el.style.setProperty('--h', h1 + 'px');
        if (m) el.style.transform = `translate(${m[1]}px,${Math.max(1, Math.min(+m[2] - (h1 - h0) / 2, E.hand.clientHeight - h1 - 1))}px) scale(1)`;
      } else more = (A.tight ??= new Map()).set(+el.dataset.u, el.full); // still too long: it says its figures instead
    }
    if (more && !fit.on) {
      fit.on = 1;
      hand();
      fit.on = 0;
    }
  };
  const gone = (el, played) => {
    if (!el || el.classList.contains('gone')) return;
    el.classList.add('gone');
    const r = el.getBoundingClientRect(),
      f = E.fld.getBoundingClientRect();
    el.style.transition = 'transform .26s ease-in,opacity .26s ease-in';
    const m = el.style.transform;
    el.style.transform = played
      ? `translate(${f.left + f.width / 2 - r.width / 2 - E.hand.getBoundingClientRect().left}px,${f.top + f.height * 0.55 - E.hand.getBoundingClientRect().top - r.height / 2}px) scale(.35)`
      : m + ' translateY(70px) scale(.8)';
    el.style.opacity = 0;
    setTimeout(() => el.remove(), calm() ? 0 : 280);
  };
  // ---------- doing it ----------
  // something a place offers: call, travel, walk there, leave with the wreck. f gives false when it could not be done
  function act(f, answer) {
    if (A.busy || S.over || (C.ask && !answer)) return false;
    notes = [];
    if (f(C) === false) {
      say('deny');
      return false;
    }
    S = C.S;
    hap('place');
    after0();
    return true;
  }
  const after0 = () => {
    A.sel = A.hov = A.pre = null;
    drain();
  };
  const after = () => {
    notes = [];
    A.sel = A.hov = A.pre = null;
    uHtml(E.dob, ''); /* a button for what is done already */
    drain();
  };
  function playCard(u, a) {
    const i = cardI(u);
    if (i < 0 || !a) return false;
    const el = E.hand.querySelector(`[data-u="${u}"]`);
    A.was = slots.map((s, j) => s || A.was?.[j] || 0);
    uSig.before(S, FT.card(S, S.hand[i]), el);
    if (!C.play(i, a)) {
      say('deny');
      return false;
    }
    S = C.S;
    say('play');
    hap('pick');
    gone(el, 1);
    A.dry = (s => s && { n: C.n, s })(uSig.after(S));
    after();
    return true;
  }
  function walkTo(y, c) {
    if (!C.step(y, c)) {
      say('deny');
      return false;
    }
    S = C.S;
    after();
    return true;
  }
  function giveOrder(id, o) {
    if (!C.order(id, o)) {
      say('deny');
      return false;
    }
    say('ui');
    after();
    return true;
  }
  function endTurn() {
    if (S.quiet || A.busy || S.over || performance.now() - (A.free || 0) < 260) return false;
    /* a tap meant for Wait does not end the next turn */ const was = S.hand.map(k => k.u),
      P0_ = now_();
    A.held = { hp: S.me.hp, hit: P0_ ? P0_.hits.filter(h => h.id === 'me' && h.g >= h.d).reduce((a, h) => a + h.d, 0) : 0, n: P0_ ? P0_.hits.filter(h => h.id === 'me').length : 0 };
    if (!C.end()) return false;
    S = C.S;
    hap('pick');
    say('turn');
    for (const u of was) if (cardI(u) < 0) gone(E.hand.querySelector(`[data-u="${u}"]`), 0);
    A.turned = 1;
    after();
    return true;
  }
  // the next square up the shore that wakes nobody; if there is none, the nearest that does
  function nextWalk() {
    if (A.nw?.n === C.n && A.nw.C === C) return A.nw.p;
    const near = (a, b) => a.y - b.y || Math.abs(a.c - S.me.c) - Math.abs(b.c - S.me.c),
      T = Object.values(FT.steps(S)),
      wk = p => Object.keys(FT.wakesAt(S, p.y, p.c)).length;
    let p = null;
    for (const q of T.filter(q => q.y < S.me.y && !wk(q))
      .sort(near)
      .slice(0, 14)) {
      const r = trial(q.y, q.c);
      if (!r.up.length) {
        p = q;
        break;
      }
    }
    // where they wake is where the fight begins: of the nearest squares that wake them, the one where they can do him least
    if (!p) {
      let n = 0,
        seen = 0;
      for (const q of T.filter(q => wk(q) || q.y < S.me.y)
        /* straight on before to the side */ .sort((a, b) => a.n - b.n || near(a, b))
        .slice(0, 60)) {
        if (p && (q.n > n + 2 || seen > 7)) break;
        const r = trial(q.y, q.c);
        if (!r.up.length) continue;
        if (r.N.me.y !== q.y || r.N.me.c !== q.c) if (p) continue; // they wake before he gets there
        const lose = r.N.over ? 1e9 : FT.ahead(r.N).me;
        seen++;
        if (p && lose >= p.lose) continue;
        const L = r.up.filter(e => (u => u && FT.on(S, u.y, u.c))(byId(e.id)));
        if (!p) n = q.n;
        p = { ...q, lose, wake: L.length ? uCap(packT(L)) + (coOf(L) ? `, ${L.length} of them` : '') : 'Somebody lies further up, out of sight' };
        if (!lose) break;
      }
    }
    A.nw = { n: C.n, C, p };
    return p;
  }
  // ---------- a word where the finger is ----------
  const MOVING = 'They are still moving',
    midOf = b => {
      const r = b.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };
  let wordT = 0;
  function word(t, at, ok) {
    if (!t || !E) return;
    const o = E.f.getBoundingClientRect(),
      [x, y] = at || A.pt || [o.left + o.width / 2, o.top + o.height / 2],
      w = E.word;
    w.hidden = false;
    w.textContent = t;
    const k = w.offsetWidth / 2 + 6,
      up = y - o.top > 78;
    w.style.left = clamp_(x - o.left, k, o.width - k) + 'px';
    w.style.top = y - o.top + (up ? -58 : 26) + 'px';
    w.classList.remove('in');
    void w.offsetWidth;
    w.classList.add('in');
    A.word = t;
    ok ? say('ui') : say('deny', { v: 0.6 });
    clearTimeout(wordT);
    wordT = setTimeout(() => (w.hidden = true), ok ? 1000 : 1500);
  }
  const cellPt = (y, c) => {
    const r = E.cv.getBoundingClientRect(),
      p = F.at(y, c);
    return A.pt || [p.x + r.left, p.y + r.top];
  };
  // why a button is dark
  const dull = b => {
    const k = b.dataset.g;
    if (A.busy) return MOVING;
    if (k === 'undo') return 'Nothing to undo';
    if (k === 'drink') return S.fl < 1 ? 'None left' : S.drank ? 'Once a turn' : 'Life is full';
    if (k === 'opt') return optNow()?.no[b.dataset.v] || (b.dataset.v === 'move' ? 'No step left' : 'No card');
    return k === 'end' ? (S.quiet ? (onNext() ? 'Nobody is awake' : 'Nowhere to go') : 'Not now') : '';
  };
  // why the card you hold cannot be played at a square
  const noCard = (i, y, c, u) => {
    const k = S.hand[i],
      d = FT.card(S, k),
      m = S.me,
      foe = u?.side === 'foe',
      far = Math.max(Math.abs(y - m.y), Math.abs(c - m.c));
    if (FT.cost(S, k) > S.breath) return k.hid && foe && FT.costOf(S, k, { y, c, id: u.id, cells: FT.cellsOf(u) }) ? `${nm(u)} faces you: it costs ${FT.cost(S, k)}` : 'No breath';
    if (FT.has(S, 'd_once') && S.used.includes(d.id)) return 'Once a turn';
    if (S.quiet && !(d.v || d.by || d.fx)) return 'Nobody is awake';
    if (d.aim === 'self') return FT.aims(S, i).length ? 'Tap yourself' : why(i)?.[0] || 'Not now';
    if (!u && FT.wall(S, y, c)) return 'Rock in the way';
    if (u === m) return 'Not on yourself';
    if (d.aim === 'pal') return u?.pal ? 'Not from here' : 'Nobody of yours';
    if (d.aim === 'step' || d.empty) {
      if (u) return 'Somebody is there';
      if (FT.wet(S, y, c)) return 'Deep water';
      return far > d.rng ? 'Too far' : d.raise ? 'Nobody fell there' : d.aim === 'step' && FT.walks(S, m, 40)[FT.key(S, y, c)] ? 'Too far to walk' : 'No way there';
    }
    if (d.aim === 'far') return far > d.rng ? 'Too far' : 'Nobody there';
    if (d.aim === 'dir') {
      if (y !== m.y && c !== m.c) return 'Not in line';
      for (let n = 1, a = Math.sign(y - m.y), b = Math.sign(c - m.c); n < far; n++) {
        if (FT.wall(S, m.y + a * n, m.c + b * n)) return 'Rock in the way';
        if (d.stop && FT.at(S, m.y + a * n, m.c + b * n)) return 'Somebody is in the way';
      }
      return far > (d.len || 1) ? 'Too far' : 'Nobody there';
    }
    if (!u) return 'Nobody there';
    if (!foe) return 'Not your own';
    if (d.need && !u.st[d.need]) return `No ${WORDS[d.need].n} on it`;
    return FT.gap(u, m) > (d.aim === 'near' ? 1 : d.rng) ? 'Too far' : d.blink ? 'No room behind' : 'Not from here';
  };
  // why you cannot walk to a square
  const noStep = (y, c) =>
    FT.wall(S, y, c)
      ? 'Rock in the way'
      : FT.wet(S, y, c)
        ? 'Deep water'
        : S.quiet || !FT.walks(S, S.me, 40)[FT.key(S, y, c)]
          ? 'No way there'
          : S.breath + S.free < 1
            ? 'No breath'
            : 'Too far';
  // a real finger, mouse or key on a button. One meant for what stood there a moment ago does nothing: hammering End turn ends one turn, and never walks, wakes or ends the next
  function finger(k, b) {
    if ((k === 'end' || k === 'on') && !A.busy && performance.now() - (A.free || 0) < 500) return word(MOVING);
    if (A.busy && !/^(close|leave|menu|speed|pack|fig)$/.test(k)) word(MOVING);
    press(k, b);
  }
  function press(k, b) {
    if (k === 'close') {
      E.ask.hidden = true;
      return;
    }
    if (k === 'leave') {
      leave();
      return;
    }
    if (k === 'fig') {
      DBS().fig = !figs();
      try {
        save();
      } catch (e) {}
      if (!A.busy) {
        paint();
        hud();
      } else hud();
      word(figs() ? 'Detailed' : 'Simple', midOf(E.eye), 1);
      return;
    }
    if (k === 'din') {
      if (A.busy) return;
      A.sel = A.sel?.t === 'din' ? null : { t: 'din' };
      A.hov = null;
      paint();
      hud();
      return;
    }
    if (k === 'menu') return menu();
    if (k === 'pack') return typeof uPack !== 'undefined' && !S.over && uPack.open();
    if (k === 'speed') {
      const d = DBS();
      d.spd = d.spd >= 3 ? 1 : (d.spd || 1) + 1;
      if (F) F.speed = d.spd;
      try {
        save();
      } catch (e) {}
      return hud();
    }
    if (A.busy) {
      F.hurry();
      if (k !== 'end') return;
      return;
    }
    if (!C || S.over) return;
    if (k === 'opt') return pressOpt(b.dataset.v);
    if (k === 'cmd') {
      const o = S.cmds?.find(o => o.id === b.dataset.v);
      if (!o) return;
      A.sel = A.sel?.t === 'cmd' && A.sel.id === o.id ? null : { t: 'cmd', id: o.id, k: o.k };
      A.hov = A.pre = A.kind = null;
      say('ui');
      paint();
      return hand();
    }
    if (k === 'aimq') {
      A.sel = A.sel?.t === 'aim' ? null : { t: 'aim' };
      A.hov = A.pre = A.kind = null;
      say('ui');
      paint();
      return hand();
    }
    if (k === 'shake') return word(FOOT[b.dataset.v].d, midOf(b), 1);
    if (k === 'ways') {
      A.more = A.more === b.dataset.v ? null : b.dataset.v;
      return info();
    }
    if (k === 'aimgo') return act(R => R.act(x => AIMS.leave(x)));
    if (k === 'call') return act(R => OPEN.call(R));
    if (/^p:/.test(k)) return uShr.press(C, k.slice(2), b);
    if (k === 'on' || (k === 'end' && S.quiet)) {
      if (!S.quiet) return;
      if (k === 'end' && onNext()) return word(dull(b || E.end), midOf(E.end));
      if (S.w.open) return k === 'on' || !uShr.dest(C) ? uShr.go(C) : act(walkOn); /* End turn's place walks only as far as wakes nobody */
      const w = nextWalk();
      if (w) walkTo(w.y, w.c);
    } else if (k === 'end') {
      if (risk() && A.sure?.n !== C.n) {
        A.sure = { n: C.n, t: performance.now() };
        if (now_()?.dead) dot('stop');
        say('charge', { v: 0.6, rate: 0.7 });
        hap('tap');
        return hud();
      }
      if (A.sure && performance.now() - A.sure.t < 400) return; /* the second half of a double tap is not an answer */
      endTurn();
    } else if (k === 'undo') {
      if (C.undo()) {
        S = C.S;
        const us = S.hand.map(k => k.u);
        /* a card taken back goes to the gap it left */ if (A.was)
          for (const u of us)
            if (!slots.includes(u)) {
              const j = A.was.indexOf(u);
              if (j >= 0 && !slots[j]) slots[j] = u;
            }
        after();
        F.hurry();
      }
    } else if (k === 'play') {
      const i = selI(),
        L = i >= 0 ? FT.aims(S, i) : [];
      if (L[0]?.self) playCard(A.sel.u, L[0]);
    } else if (k === 'swap') {
      const p = byId(A.sel?.id);
      if (p && swapAt(p)) walkTo(p.y, p.c);
    } else if (k === 'drink') {
      A.sel = A.sel?.t === 'flask' ? null : { t: 'flask' };
      A.hov = A.pre = null;
      say('ui');
      paint();
      hand();
    } else if (k === 'drink2') {
      if (C.drink()) {
        S = C.S;
        after();
      }
    }
  }
  // what leaving costs is said before it is done. It counts as falling: what was picked up is kept, the map is not
  function menu() {
    if (C.P) return uShr.menu(C, E.ask);
    if (C.map.practice) {
      E.ask.innerHTML = `<div class="g-sheet"><h2>Practice</h2><p>Nothing is won here and nothing is lost. Stop whenever you like, and try again with something else.</p><button class="bare g-b g-big go" data-g="close">Go on</button><button class="bare g-b g-big" data-g="leave">Stop practising</button></div>`;
      E.ask.hidden = false;
      return;
    }
    const got = S.got.length;
    E.ask.innerHTML = `<div class="g-sheet"><h2>${esc_(C.map.n || 'This map')}</h2><p>${S.aim ? AIMS.INFO[S.aim.k].d + '</p><p>' : ''}Leave now and the map is lost, the same as falling. You keep ${got ? `the ${got} ${pl(got, 'thing')} you picked up` : 'whatever you picked up'}, and get less than half of its salt and experience.</p><button class="bare g-b g-big go" data-g="close">Go on</button><button class="bare g-b g-big" data-g="leave">Leave the map</button></div>`;
    E.ask.hidden = false;
  }
  // how many things Back would let go of first: a place each in the browser's history (front.js: depth)
  const held = () => (E && !E.f.hidden && C && !A.ended ? (E.ask.hidden ? 0 : 1) + (!A.busy && (A.sel || kindOn() || A.sure?.n === C.n) ? 1 : 0) : 0);
  // Back on the phone, one thing at a time: the question goes, then what you hold or have half chosen. False: there is nothing to let go of (front.js)
  function back() {
    if (!E || E.f.hidden || !C || A.ended) return false;
    if (!E.ask.hidden) {
      E.ask.hidden = true;
      return true;
    }
    if (A.busy || !(A.sel || kindOn() || A.sure?.n === C.n)) return false;
    drag = null;
    A.sel = A.hov = A.pre = A.kind = A.sure = null;
    say('ui');
    paint();
    hand();
    return true;
  }
  function leave() {
    E.ask.hidden = true;
    if (!C || A.ended) return;
    hushDot();
    C.map.left = 1;
    C.S.over = 'lost';
    over(0);
  }
  function over(ms = 700) {
    if (A.ended) return;
    A.ended = true;
    clearTimeout(endT);
    endT = setTimeout(() => {
      cancelAnimationFrame(orbT);
      orbT = 0;
      F.stop();
      if (typeof finish === 'function') finish(C);
    }, ms);
  }
  // ---------- the finger ----------
  const cellAt = (x, y) => {
    const r = E.cv.getBoundingClientRect();
    return F.pickAt(x - r.left, y - r.top);
  };
  function touch(x, y) {
    if (!C || A.ended) return;
    if (gid('kwt') && !gid('kwt').hidden) return uUnkw(); /* a word that was being read is put away first */
    A.pt = [x, y];
    touch_(x, y);
    A.pt = null;
  }
  function touch_(x, y) {
    if (A.busy) {
      F.hurry();
      return later(x, y);
    }
    if (S.over) return;
    const p = cellAt(x, y);
    if (!p) {
      if (selI() >= 0) return word('Nothing there');
      if (A.sel) {
        A.sel = A.hov = null;
        paint();
        hand();
      }
      return;
    }
    tap(...p);
  }
  // a tap while they are still moving: what it was on, as it was seen, and the card that was touched just before it
  function later(x, y, n = 1) {
    const p = cellAt(x, y),
      v = p && [...F.V.values()].find(v => !v.dead && !v.leave && p[0] >= v.y && p[0] < v.y + v.h && p[1] >= v.c && p[1] < v.c + v.w),
      L = A.late,
      u = L?.u || 0;
    if (S.over || C.ask) return;
    if (!p || (!v && !u)) return word(MOVING);
    const again = L?.at && (v ? L.id === v.id : !L.id && L.at[0] === p[0] && L.at[1] === p[1]);
    A.late = { u, at: p, id: v?.id || '', n: again ? L.n + n : n, pt: [x, y] };
  }
  // the board is free: the last tap is done if it still means what it meant
  function flush() {
    const L = A.late;
    A.late = null;
    if (!L || A.busy || A.ended || S.over || C.ask) return;
    A.pt = L.pt;
    A.shut = 0;
    if (L.u && cardI(L.u) < 0) word('That card is gone');
    else {
      if (L.u && selI() < 0) tapCard(L.u);
      if (L.at) {
        const t = L.id && byId(L.id),
          [y, c] = t && !FT.cellsOf(t).some(p => p[0] === L.at[0] && p[1] === L.at[1]) ? [t.y, t.c] : L.at;
        if (L.id && (!t || t.hp <= 0)) word('Already gone');
        else {
          tap(y, c);
          if (L.n > 1 && L.u && !A.busy && A.hov && A.sel?.u === L.u) tap(y, c);
        }
      }
    }
    A.pt = null;
  }
  function tap(y, c) {
    if (A.busy || S.over) return;
    A.sure = null;
    const u = FT.at(S, y, c),
      i = selI();
    if (i < 0 && performance.now() - (A.shut || 0) < 320) return word(MOVING, cellPt(y, c)); /* a tap meant for somebody who has just died is not a walk */
    if (i >= 0) {
      const L = FT.aims(S, i);
      if (L[0]?.self) {
        if (u === S.me) return playCard(A.sel.u, L[0]);
      } else {
        const a = FT.aimAt(S, i, y, c);
        if (a) {
          if (A.hov && !A.soft && same(a, FT.aimAt(S, i, ...A.hov))) return playCard(A.sel.u, a);
          A.hov = [y, c];
          A.soft = 0;
          say('ui');
          hap('tap');
          return paint();
        }
      }
      if (A.hov && !A.soft && !u && !S.quiet && !L[0]?.self && FT.steps(S)[FT.key(S, y, c)]) {
        /* its blow has been looked at, and this square is out of its reach: a walk is meant */ A.sel = { t: 'sq', y, c };
        A.hov = A.pre = null;
        word('Card put back', cellPt(y, c));
        say('ui');
        paint();
        return hand();
      }
      return word(noCard(i, y, c, u), cellPt(y, c)); /* the card stays in your hand, and chosen */
    }
    if (A.sel?.t === 'pal' && !S.quiet && !S.order) {
      const p = byId(A.sel.id),
        o = p && p !== u && orderAt(p, y, c);
      if (!o && !u && FT.orderOk(S, p)) return word(FT.wall(S, y, c) ? 'Rock in the way' : FT.wet(S, y, c) ? 'Deep water' : FT.walks(S, p, 40)[FT.key(S, y, c)] ? 'Too far' : 'No way there', cellPt(y, c));
      if (o) {
        if (A.hov && !A.soft && JSON.stringify(orderAt(p, ...A.hov)) === JSON.stringify(o)) return giveOrder(p.id, o);
        A.hov = [y, c];
        A.soft = 0;
        say('ui');
        return paint();
      }
    }
    if (A.sel?.t === 'pal' && u?.side === 'foe') {
      /* he is picked up, and what you touch cannot be his order: why not */ const p = byId(A.sel.id);
      if (p && !p.thing) word(S.quiet ? 'No orders before a fight' : S.order ? 'One order a turn: it is given' : u.slp ? 'Asleep: he leaves it alone' : 'Not him', cellPt(y, c));
    }
    const was = A.sel;
    A.hov = null;
    A.pre = null;
    if (u) {
      const t = u === S.me ? 'me' : u.side === 'us' ? 'pal' : 'foe';
      A.sel = was?.t === t && (t === 'me' || was.id === u.id) ? null : { t, id: u.id };
    } else if (was?.t === 'sq' && was.y === y && was.c === c) {
      if (FT.steps(S)[FT.key(S, y, c)]) return walkTo(y, c);
      word(noStep(y, c), cellPt(y, c));
    } else {
      A.sel = { t: 'sq', y, c };
      if (!FT.steps(S)[FT.key(S, y, c)]) word(noStep(y, c), cellPt(y, c));
    }
    say('ui');
    paint();
    hand();
  }
  // a mouse shows by hovering; the first click then still only shows
  function hover(x, y) {
    if (A.busy || !C || S.over || (selI() < 0 && A.sel?.t !== 'pal')) return;
    if (A.hov && !A.soft) return;
    const p = cellAt(x, y),
      k = p && p.join();
    if (k === A.hk) return;
    A.hk = k;
    const i = selI(),
      ok = p && (i >= 0 ? FT.aimAt(S, i, ...p) : orderAt(byId(A.sel.id), ...p));
    A.hov = ok ? p : null;
    A.soft = ok ? 1 : 0;
    paint();
  }
  function tapCard(u) {
    if (A.busy) {
      F.hurry();
      if (!S.over) A.late = A.late?.u === u && !A.late.at ? null : { u, pt: A.pt };
      return;
    }
    const i = cardI(u);
    if (i < 0 || S.over || uSig.pick(u)) return;
    A.sure = null;
    if (A.sel?.t === 'card' && A.sel.u === u) {
      A.sel = A.hov = A.pre = null;
    } else {
      A.sel = { t: 'card', u };
      A.hov = A.pre = null;
      A.hk = '';
      say('card');
      hap('tap');
    }
    paint();
    hand();
  }
  const grab = e => {
    const k = e.target.closest('.kp'),
      el = e.target.closest('.g-card');
    if (!el || !C || e.button > 0) return;
    if (k) {
      e.preventDefault();
      if (A.busy) return word(MOVING, [e.clientX, e.clientY]);
      C.keep(+k.dataset.k);
      say('ui');
      hand();
      hud();
      uSig.pinned(S, +k.dataset.k, el);
      drag = null;
      return;
    }
    drag = { u: +el.dataset.u, el, x: e.clientX, y: e.clientY, id: e.pointerId, on: 0 };
  };
  const pull = e => {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.hypot(dx, dy) < 12 || A.busy || cardI(d.u) < 0) return;
      d.on = 1;
      d.m = d.el.style.transform;
      A.sel = { t: 'card', u: d.u };
      A.hov = null;
      paint();
      hand();
      d.el.classList.add('drag');
    }
    const H = E.hand.getBoundingClientRect(),
      r = d.el.offsetWidth,
      p = cellAt(e.clientX, e.clientY),
      i = selI(),
      a = p && i >= 0 && FT.aimAt(S, i, ...p);
    uSig.drag(e, 1);
    d.el.style.transform = `translate(${e.clientX - H.left - r / 2}px,${e.clientY - H.top + 26}px) scale(.62)`;
    const k = a ? p.join() : '';
    if (k !== d.k) {
      d.k = k;
      A.hov = a ? p : null;
      paint();
    }
  };
  const drop = e => {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    drag = null;
    d.el.classList.remove('drag');
    if (!d.on) {
      if (e.type !== 'pointerup') return;
      A.pt = [e.clientX, e.clientY];
      tapCard(d.u);
      if (A.busy && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 30 && A.late?.u === d.u) later(e.clientX, e.clientY, 2); /* dragged while they were still moving */
      A.pt = null;
      return;
    }
    if (uSig.drop(d.u, e)) return;
    const i = selI(),
      L = i >= 0 ? FT.aims(S, i) : [],
      p = cellAt(e.clientX, e.clientY),
      a = e.type === 'pointerup' && p && (L[0]?.self ? L[0] : FT.aimAt(S, i, ...p));
    if (a) return playCard(d.u, a);
    A.hov = null;
    if (p && i >= 0 && e.type === 'pointerup') word(L[0]?.self ? 'Tap yourself' : noCard(i, ...p, FT.at(S, ...p)), [e.clientX, e.clientY]);
    else A.sel = null; /* let go off the board: put back */
    paint();
    hand();
  };
  const keys = e => {
    if (!E || E.f.hidden || !C || A.ended || e.ctrlKey || e.metaKey) return;
    if (typeof uPack !== 'undefined' && (uPack.up() || uPrize.up())) return;
    if (e.key === 'Escape') {
      if (back()) e.preventDefault();
      return;
    }
    if (!E.ask.hidden) return;
    if (e.key >= '1' && e.key <= '9') {
      const u = slots[+e.key - 1];
      if (u) tapCard(u);
    } else if (/^[eEwWuUpPvV]$/.test(e.key) && !e.repeat) {
      const k = { e: 'end', w: 'on', u: 'undo', p: 'pack', v: 'fig' }[e.key.toLowerCase()],
        b = E.f.querySelector(`[data-g="${k}"]`);
      if (!b || b.hidden) return;
      A.pt = midOf(b);
      b.disabled ? word(dull(b)) : finger(k, b);
      A.pt = null;
    }
  };
  // ---------- played out: put everything right and let the finger back in ----------
  // Dot, over the rope: her lines are in voice.js, each with its moment. She is heard, and what she says is written where her tips are. Without sound it is only written, at the same measure: once a map, never two close together
  const dot = id => {
    const q = typeof DOT_LINES !== 'undefined' && DOT_LINES[id],
      G = typeof GUIDE !== 'undefined' && h ? GUIDE : null;
    if (!q || typeof dotSays !== 'function') return false;
    const on = typeof SND === 'undefined' || SND,
      D = A.dot || (A.dot = { said: {}, t: -1e9 }),
      T = performance.now();
    if (on ? !dotSays(id) : D.said[id] || (T - D.t < 18000 && !q.p)) return false;
    D.said[id] = 1;
    D.t = T;
    if (G && !G.st().off && !E.f.hidden) G.dot(q.t, 2400 + q.t.length * 48, 1);
    return true;
  };
  // said once in a character's life
  const once_ = (k, was) => {
    if (typeof GUIDE === 'undefined' || !h) return false;
    const d = GUIDE.st().d;
    if (d['dot_' + k]) return false;
    d['dot_' + k] = 1;
    return !was;
  };
  const hushDot = () => {
    if (typeof dotSays === 'function') dotSays.hush();
  };
  const bossV = cue => {
    if (typeof bossVoice === 'function') bossVoice(C.map.boss, cue);
  };
  // the moments that are events: what Dot says, and a boss's own instrument
  function spoken(e) {
    const v = e.id && F.V.get(e.id);
    if (e.t === 'rush') {
      if (typeof scoreLift === 'function') scoreLift();
      hap('good');
      dot('rush');
    } else if (e.t === 'soul') dot({ wait: 'soul', safe: 'saved', lost: 'drowned' }[e.st]);
    else if (e.t === 'wake') {
      if (once_('wake', h.st?.maps > 0)) dot('wake');
      if (e.boss) {
        bossV('wake');
        const R = C;
        setTimeout(() => C === R && !A.ended && !S.over && dot(typeof FIRST !== 'undefined' ? FIRST.bossLine(C) : 'boss'), 2600);
      }
    } else if (e.t === 'wind' && v?.boss) bossV('wind');
    else if (e.t === 'loot' && e.what?.k === 'item' && e.what.it?.r === 3) dot('named');
    else if (e.t === 'die' && v?.boss) {
      if (once_('first', h.st?.maps > 6)) dot('first');
      else dot('down');
    } else if ((e.t === 'hit' || e.t === 'tick') && v) {
      if (v.boss && v.hp > 0 && v.hp < v.max / 2 && !A.half) {
        A.half = 1;
        bossV('half');
        dot('half');
      }
      if (v.me && e.t === 'hit' && e.d > 0 && e.g >= e.d && e.d >= v.max / 3) dot('held');
    }
  }
  // what the score follows, after every act and every turn
  function moods(P) {
    if (typeof mood !== 'function') return;
    const up = !S.quiet && !S.over;
    mood({ awake: up, danger: !up || !P ? 0 : P.dead ? 1 : clamp_(P.me / Math.max(1, S.me.hp), 0, 1), half: up && FT.awake(S).some(e => e.boss && e.hp < e.max / 2) });
  }
  // what the ear is told once a turn has been played: how near it is, that Guard took all of it, and that this turn would be the last
  function heard() {
    const P = S.quiet || S.over ? null : now_();
    moods(P);
    const low = S.me.hp < S.me.max / 3;
    if (low && !A.low && !S.quiet) dot('low');
    A.low = low;
    if (A.turned && !S.quiet && S.waves.some(w => w.L && w.t <= S.turn + 1)) dot('wave');
    const up = FT.awake(S),
      b = up.find(e => e.boss);
    try {
      intensity(S.quiet ? 0.1 : 0.15 + up.length * 0.05 + (1 - S.me.hp / S.me.max) * 0.35 + (b ? 0.15 + 0.25 * (1 - b.hp / b.max) : 0) + (P?.dead ? 0.2 : 0));
    } catch (e) {}
    const w = A.held;
    A.held = null;
    if (A.turned && w && w.hit > 0 && S.me.hp >= w.hp && !S.over) {
      say('ward', { v: 1.1 });
      say('a_chime', { v: 0.9, w: 0.12 });
      hap('good');
    }
    if (A.turned && P?.dead) say('charge', { v: 0.8, rate: 0.7 });
    if (A.turned && S.aim?.deep?.includes('drift') && !S.quiet) say('tide_down', { v: 0.5 });
    if (A.turned && S.me.hp < S.me.max * 0.25 && (w?.hp ?? 0) >= S.me.max * 0.25) say('a_bell', { v: 0.9, rate: 0.6 });
  }
  // something worth stopping for: held up over the screen until it is taken, then it goes into the pack (prize.js)
  function given(e, off) {
    const w = e.what,
      R = C;
    w.sh = 1; /* seen here, so the end of the map does not hold it up a second time */
    uPrize.show(uPrize.item(w.it), {
      to: () => E.pack,
      done: () => {
        if (C !== R) return;
        off();
        landed();
      }
    });
  }
  // the pack answers whenever something goes into it, more for what is better than his own. e: what came flying (6_take.js), told beside the pack
  const landed = e => {
    if (typeof uPack === 'undefined' || !C) return;
    if (e && !e.pack) return; /* salt goes to him */
    A.air = Math.max(0, A.air - 1);
    uPack.badge(C, E.pack, A.air);
    E.pack.classList.remove('hit1', 'hit2');
    void E.pack.offsetWidth;
    E.pack.classList.add(e && !e.up ? 'hit1' : 'hit2');
    if (e && !e.quiet) uPack.tell(e, E);
  };
  // where the pack is, for whatever flies to it: in the measure of the picture
  const sack = () => {
    const r = E.pack.getBoundingClientRect(),
      o = E.cv.getBoundingClientRect();
    return r.width ? { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top } : null;
  };
  function onEv(e) {
    uSig.ev(e);
    try {
      spoken(e);
    } catch (x) {
      console.error(x);
    }
    if (e.t === 'rest') {
      A.busy = false;
      if (A.turned || A.lull) A.free = performance.now();
      A.sure = null;
      if (A.fell) {
        A.shut = performance.now();
        A.fell = 0;
      }
      E.f.classList.remove('g-busy');
      A.cnt = null;
      S = C.S;
      if (S.over) {
        A.sel = A.hov = A.pre = null;
        uHtml(E.dob, ''); /* nothing more to say yes to */
        hud();
        moods();
        if (S.over === 'lost') dot(h.st?.deaths > 0 ? 'again' : 'fall');
        else if (S.over === 'home') dot('back');
        else if (S.soul?.st === 'safe') dot('stove');
        else dot(S.aim?.k === 'strip' && FT.awake(S).length ? 'leave' : 'clear');
        return over(S.over === 'won' ? 1100 : S.over === 'home' ? 0 : 900);
      }
      if (h.lvl > A.lvl && typeof uPack !== 'undefined') uPack.level(C, A.lvl, E); /* at a landing: told in the slim line, and what it opened at the end of the trip */
      A.lvl = h.lvl;
      A.sel = A.hov = null;
      paint();
      hand();
      heard();
      uSig.rest(C);
      if (A.did && !S.over) {
        const l = A.did;
        A.did = null;
        F.big(l.n, '#f3b561', 'You have it');
        say('unlock', { v: 0.8 });
        hap('good');
      }
      if (A.turned || A.lull || C.P) {
        A.turned = A.lull = 0;
        if (typeof pend === 'function') pend();
      }
      if (typeof uPack !== 'undefined' && S.quiet && !A.did && typeof FIRST !== 'undefined' && S.got.some(g => g.k === 'item')) FIRST.once('pack', uPack.tip());
      if (C.P) uShr.rest(C);
      if (typeof FIRST !== 'undefined' && !C.P)
        try {
          FIRST.tick(C);
        } catch (x) {
          console.error(x);
        }
      flush();
    } else if (e.t === 'floor') {
      F.big(e.keeper ? `${BOSS[e.keeper].n} is beaten` : `Floor ${e.n} is quiet`, '#f3b561', e.gift?.k === 'power' ? `${RULES[e.gift.id].n} is yours` : '');
      say(e.keeper ? 'unlock' : 'a_bell');
      hap('good');
    } else if (e.t === 'first') {
      /* only where somebody held something: a crowd beaten is a line under the board */ if (!e.prize) return;
      F.big(`${uCap(e.n)} beaten`, '#f3b561');
      say('drop3');
      hap('rare');
    } else if (e.t === 'hunt') uHunt.ev(e);
    else if (e.t === 'quiet') A.lull = 1;
    else if (e.t === 'counted') {
      A.cnt = e.n;
      hud();
      E.cmd.firstElementChild?.classList.add('hit1');
      hap('good');
    }
    else if (e.t === 'wake' && e.order && !e.boss) {
      A.cmds = [...(A.cmds || []).filter(o => o.pk !== e.pk), { k: e.order, id: e.cap, pk: e.pk }];
      hud();
      E.cmd.lastElementChild?.classList.add('new');
    } else if (e.t === 'told' || e.t === 'act') {
      A.cmds = (A.cmds || []).map(o => (o.id !== e.id ? o : e.t === 'told' ? { ...o, then: e.k } : { k: e.k, id: o.id, pk: o.pk, was: o.k }));
      hud();
      if (e.t === 'act') E.cmd.querySelector(`[data-v="${e.id}"]`)?.classList.add('new');
      hap('good');
    } else if (e.t === 'broke') {
      // his plate gives way, and is gone a moment later
      const b = E.cmd.querySelector(`[data-v="${e.id}"]`);
      A.cmds = (A.cmds || []).filter(o => o.id !== e.id);
      if (b && !calm()) {
        b.classList.add('broken');
        setTimeout(() => hud(), 900);
      } else hud();
      hap('good');
    } else if (/^(din|rising|risen)$/.test(e.t)) {
      hud();
      if (e.t !== 'din') hap(e.t === 'risen' ? 'rare' : 'good');
    } else if (e.t === 'gain' || e.t === 'draw') {
      if (e.t === 'draw') say('draw', { v: 0.7 });
    } else if (/^(hit|tick|guard|drop|heal|move|st)$/.test(e.t) && e.id === 'me') {
      hud();
      const bells = e.t === 'hit' && e.by !== 'din' && E.end.querySelector('.g-din'); // a blow on you: what is rung shakes with it
      if (bells) {
        bells.classList.remove('struck');
        void bells.offsetWidth;
        bells.classList.add('struck');
      }
      if (e.t === 'hit' && e.d > e.g) {
        E.life.classList.remove('jolt');
        void E.life.offsetWidth;
        E.life.classList.add('jolt');
      }
    } else if (e.t === 'wake' && e.boss) say('boss', { id: C.map.boss });
  }
  function start(M, snap) {
    build();
    clearTimeout(endT);
    if (gid('deep')?.classList.contains('sight')) {
      gid('deep').remove();
      try {
        delete STORY.state(h).told.way;
        uTold1 = 0;
      } catch (e) {}
    }
    /* a card of the story that came up as he left is told when he is back */ try {
      music('map', { bio: M.look ?? M.bio ?? 0, boss: M.bossN ?? 0 });
      say('enter');
    } catch (e) {}
    C = new Run(h, M, snap);
    S = C.S;
    notes = [];
    Object.assign(A, { sel: null, hov: null, pre: null, busy: false, ended: false, turned: 0, lull: 0, late: null, sure: null, kind: null, grs: [], half: 0, low: S.me.hp < S.me.max / 3, dot: null, told_: null, lvl: h.lvl, air: 0 });
    slots = [];
    E.hand.innerHTML = '';
    E.ask.hidden = true;
    for (const k of ['town', 'start']) if (gid(k)) gid(k).hidden = true;
    E.f.hidden = false;
    shape();
    if (!F || F.cv !== E.cv) F = new Field(E.cv, onEv);
    F.on = onEv;
    F.give = typeof uPrize === 'undefined' ? null : given;
    F.got = landed;
    F.sack = typeof uPack === 'undefined' ? null : sack;
    F.box = E.fld;
    F.speed = DBS().spd || 1;
    S.ev.length = 0;
    scene();
    if (!orbT) orbT = requestAnimationFrame(orbs);
    hand();
    paint();
    moods(S.quiet ? null : now_());
    if (!snap) {
      if (M.down) dot('deep');
      else if (!C.P && !h.st?.maps && !h.st?.deaths && once_('hello')) dot('hello');
    }
    if (C.P) uShr.rest(C);
  }
  let notes = [];
  const thingsOf = () =>
    C.w.things
      .filter(t => !(t.k === 'chest' && t.used) && !(t.k === 'crate' && S.aim?.k === 'strip')) /* the wreck is an open hold (6_aim.js) */
      .map(t => ({ ...t, k: t.k === 'land' ? `land_${t.art}${OPEN.lamp(C, t.id) ? '' : '_off'}` : t.k, open: C.opened.includes(t.k + t.y + '_' + t.c) }));
  // the place itself is given to the field: at the start, and again for every room of the way down
  function scene() {
    const M = C.map;
    A.air = 0; /* found, and still on its way to the pack */
    if (typeof uPack !== 'undefined') uPack.hush();
    const pre = new Set(C.w.packs.flatMap(p => [...p.mem.map(m => m.k), ...(p.waves || []).flatMap(w => w.ks.map(k => k.k || k))]));
    for (const k of [...pre]) for (const b of BOSS[k]?.loop || []) if (b.call) pre.add(b.call[0]);
    folk_('scene', C);
    F.start({ ...view(), goal: S.aim && AIMS.ok(S.aim.k) ? { k: S.aim.k, y: S.aim.y, c: S.aim.c, at: S.aim.at } : null, hatch: C.w.hatch || [], bio: M.bio ?? 0, look: M.look, cls: S.K.cls, boss: M.bossN, h: C.w.h, g: C.w.g, w: C.w.w, things: thingsOf(), pre: [...pre] });
  }
  // put away from outside (another character, the title): nothing of it may go on running
  const away = () => {
    if (gid('kwt')) gid('kwt').hidden = true;
    if (typeof uPack !== 'undefined') {
      uPack.shut();
      uPrize.kill();
    }
    hushDot();
    A.ended = true;
    A.sel = A.late = drag = null;
    clearTimeout(endT);
    cancelAnimationFrame(orbT);
    orbT = 0;
  };
  return {
    start,
    back,
    held,
    away,
    unitOf,
    A,
    act,
    tap,
    tapCard,
    playCard,
    walkTo,
    endTurn,
    giveOrder,
    press,
    lootT,
    paint,
    hand,
    nextWalk,
    onNext,
    figs,
    risk,
    view,
    costsT,
    endText,
    over,
    get S() {
      return S;
    }
  };
})();
// C and F are the globals of the shell (a.js)
function fight(M, snap) {
  FIGHT.start(M, snap);
}
function uFightGone() {
  FIGHT.away();
}
// ================= 11.0: the signature of a class (the seal beside your breath), the rush, and what a card in a full hand still says =================
// The rules are SIGX and FT.sig in fight.js, the words SIGS and TAKES in fight_data.js. c.js calls this at a few places and nowhere else: hud, show, info, seen, card, ev, rest.
// No figure is worked out here: each is FT's, or an event of the rules played on a copy.
const uSig = (() => {
  const X = {},
    q = (s, r = document) => r.querySelector(s),
    A = () => FIGHT.A,
    say = (n, o) => {
      try {
        sfx(n, o);
      } catch (e) {}
    },
    hap = k => {
      try {
        buzz(k);
      } catch (e) {}
    },
    nm = u => (u.side === 'us' ? u.n : u.nm || FT.D(u).n).replace(/^The /, 'the '),
    lc = s => s[0].toLowerCase() + s.slice(1),
    turns = n => `${n} ${n > 1 ? 'turns' : 'turn'}`,
    // the sign on the glass of each seal, one line in a 24 box like every other sign of the screen
    SIGN = {
      hide: 'M8.5 13.500 6.800 5.400l7.800-2.200 2.800 10.300M3.500 13.500h17l-1.700 7H5.200zM9 17h6',
      take: 'M7 19v-9.500a5 5 0 0 1 10 0V19M3.500 19.500h17M12 8v6M9.700 10.200h4.600',
      pass: 'M8.500 20.500c-3 0-5-2-5-4.800 0-4.200 4-5.200 3.700-10.700 3.500 2.300 6.300 6 6.300 10.700 0 2.800-2 4.800-5 4.800zM15.500 7.500c3 1.800 5 4.700 5 8.200 0 2.600-1.500 4.300-3.500 4.700',
      store: 'M7 3v17.500M4 20.500h6M4.800 6.500h4.400M18 3l-5.500 8.500h5L14.500 20'
    };
  let el = null,
    key = '',
    marks = [],
    wipe = null,
    late = 0,
    hold = 0,
    held = 0,
    from = 0;

  // ---------- the seal ----------
  function make() {
    const b = q('#fight .g-breath');
    if (!b) return null;
    el = document.createElement('button');
    el.className = 'bare g-sig';
    el.innerHTML = '<i class="gl"></i><span></span><canvas></canvas><b></b><em></em>';
    b.before(el);
    let down = 0;
    const long = () => {
      held = 1;
      tell(1);
    };
    const off = () => {
      clearTimeout(hold);
      hold = 0;
    };
    el.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      held = 0;
      down = e.timeStamp;
      off();
      hold = setTimeout(long, 420);
    });
    /* a slow machine may lift the finger before the clock has struck */ el.addEventListener('pointerup', e => {
      if (hold && !held && e.timeStamp - down > 420) long();
    });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(k, off);
    el.addEventListener('animationend', e => e.target === el && e.animationName === 'ghot' && el.classList.remove('hot', 'paid'));
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('click', e => {
      e.stopPropagation();
      if (!held) X.use();
      held = 0;
    });
    return el;
  }
  // under the board: what it is, how it stands, why it cannot be used now
  const tell = on => {
    const a = A();
    if (a.busy || !C || C.S.over) return;
    a.sel = !on && a.sel?.t === 'sig' ? null : { t: 'sig' };
    a.hov = a.pre = a.kind = null;
    say('ui');
    hap('tap');
    FIGHT.paint();
    FIGHT.hand();
  };
  // one tap: borrow, or choose the card to hide. Where there is nothing to use it tells
  X.use = () => {
    const a = A();
    if (!C || C.S.over) return;
    if (a.busy) {
      late = 1;
      F.hurry();
      return;
    }
    const s = FT.sig(C.S);
    if (!s?.can) return tell(0);
    if (s.k === 'borrow') return FIGHT.act(R => R.borrow());
    if (a.sel?.pick) a.sel = null;
    else a.sel = { t: 'sig', pick: 1 };
    a.hov = a.pre = a.kind = null;
    say('card');
    hap('tap');
    FIGHT.paint();
    FIGHT.hand();
  };
  X.picking = () => !!A().sel?.pick;
  X.pick = u => {
    if (!X.picking() || A().busy) return false;
    const i = C.S.hand.findIndex(k => k.u === u);
    if (i >= 0) FIGHT.act(R => R.hide(i));
    return true;
  };
  // a card carried to the seal
  const over = e => {
    const r = el?.getBoundingClientRect();
    return r && r.width && e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14;
  };
  X.drag = (e, on) => {
    if (C?.S.K.cls !== 'stalker' || !el) return;
    const can = on && FT.sig(C.S).can;
    el.classList.toggle('want', !!can);
    el.classList.toggle('over', !!(can && over(e)));
  };
  X.drop = (u, e) => {
    X.drag(e, 0);
    if (e.type !== 'pointerup' || C?.S.K.cls !== 'stalker' || !over(e) || !FT.sig(C.S).can) return false;
    const i = C.S.hand.findIndex(k => k.u === u);
    return i >= 0 && FIGHT.act(R => R.hide(i));
  };
  // chalk: a figure with its dust, rubbed out by a stroke of the hand when a kill has paid for it
  const NOISE = Array.from({ length: 260 }, (_, i) => [((i * 0.6180339) % 1) * 1.1 - 0.05, ((i * 0.7548776) % 1) * 1.1 - 0.05, 0.35 + ((i * 0.5698402) % 1)]);
  function chalk(L, w = 0) {
    const cv = el.querySelector('canvas'),
      N = cv.clientWidth;
    if (!N) return;
    const d = Math.min(3, devicePixelRatio || 1),
      x = cv.getContext('2d');
    if (cv.width !== Math.round(N * d)) cv.width = cv.height = Math.round(N * d);
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, N, N);
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    const n = L.length,
      put = (s, X_, z, col, a = 1, tilt = 0) => {
        x.save();
        x.translate(X_, N / 2 + z * 0.36);
        x.rotate(tilt);
        x.globalAlpha = a;
        x.font = `700 ${z}px "Gravetide Display",serif`;
        x.fillStyle = col;
        x.fillText(s, 0, 0);
        x.restore();
      };
    if (!n && !w) put('+1', N * 0.47, N * 0.62, '#dff5ee', el.classList.contains('can') ? 0.95 : 0.3, -0.05);
    const z = N * [0, 0.72, 0.58, 0.5][Math.min(3, n)] || 0,
      at = i => N * [0, [0.5], [0.3, 0.7], [0.2, 0.5, 0.8]][Math.min(3, n)][i];
    L.forEach((t, i) => {
      if (t === 1) {
        x.shadowColor = '#ff3a1e';
        x.shadowBlur = N * 0.2;
        put(t, at(i), z, '#ff7a5c', 1, 0.03);
        x.shadowBlur = 0;
        put(t, at(i), z, '#ffd9cc', 0.85, 0.03);
      } else put(t, at(i), z, '#e9e6da', 0.95, i % 2 ? 0.05 : -0.05);
    });
    /* the grain of the stone shows through */ x.globalCompositeOperation = 'destination-out';
    for (const [a, b, r] of NOISE) {
      x.globalAlpha = 0.55;
      x.beginPath();
      x.arc(a * N, b * N, r * N * 0.013, 0, 7);
      x.fill();
    }
    if (w > 0) {
      const p = i => [N * (0.08 + 0.84 * i), N * (0.5 + 0.2 * Math.sin(i * 9.4))];
      x.globalAlpha = 1;
      x.lineWidth = N * 0.42;
      x.lineCap = 'round';
      x.beginPath();
      for (let i = 0; i <= w; i += 0.05) x[i ? 'lineTo' : 'moveTo'](...p(i));
      x.stroke();
      x.globalCompositeOperation = 'source-over';
      x.strokeStyle = '#e9e6da';
      for (let j = 0; j < 7; j++) {
        x.globalAlpha = 0.1 + 0.03 * j;
        x.lineWidth = N * 0.02;
        x.beginPath();
        for (let i = 0; i <= w; i += 0.05) {
          const [a, b] = p(i);
          x[i ? 'lineTo' : 'moveTo'](a, b + (j - 3) * N * 0.06);
        }
        x.stroke();
      }
    }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
  // the marks as the eye has them: events change them one by one while the field plays, and at rest they are what the rules say
  function rub(L) {
    const was = marks;
    marks = L;
    cancelAnimationFrame(wipe);
    if (calm()) return chalk(L);
    const t0 = performance.now(),
      f = t => {
        const p = (t - t0) / 420;
        if (p >= 1.5) return chalk(marks);
        chalk(was, Math.max(0.02, Math.min(1, p)));
        wipe = requestAnimationFrame(f);
      };
    wipe = requestAnimationFrame(f);
    el.classList.remove('paid');
    void el.offsetWidth;
    el.classList.add('paid');
  }
  X.hud = (C, a) => {
    if (!el?.isConnected && !make()) return;
    const S = C.S,
      s = FT.sig(S);
    el.hidden = !s;
    if (!s) return;
    if (F) F.sgs = S.K.cls === 'storm' ? { store: S.store || 0, more: a.busy ? 0 : s.more } : null;
    /* the lamps of Thunder answer at once, everything else when the board is still */ if (a.busy && s.k !== 'store') return;
    const pick = !!a.sel?.pick,
      hid = s.k === 'hide' && S.hand.find(k => k.hid),
      k = JSON.stringify([s, pick, hid?.id, S.quiet, el.clientWidth, a.sel?.t === 'sig']);
    if (k === key) return;
    key = k;
    const last = s.k === 'borrow' && s.val.includes(1),
      lit = s.can || (s.k === 'store' && s.next) || ((s.k === 'take' || s.k === 'pass') && s.val > 0);
    el.className = `bare g-sig k-${s.k}${lit ? ' lit' : ''}${s.can ? ' can' : ''}${pick ? ' pick' : ''}${last ? ' last' : ''}${a.sel?.t === 'sig' ? ' sel' : ''}${hid ? ' hid' : ''}${s.struck ? ' struck' : ''}${s.k === 'store' && el.classList.contains('hot') ? ' hot' : ''}`;
    const [gl, sp, , b, em] = el.children;
    uHtml(sp, s.k === 'borrow' ? '' : hid ? `<img src="assets/skill/${FT.card(S, hid).art}.webp" alt="">` : uSvg(SIGN[s.k]));
    uHtml(b, s.k === 'store' ? [0, 1, 2].map(i => `<i class="${i < s.nc ? 'on' : ''}"></i>`).join('') : (s.k === 'take' || s.k === 'pass') && s.val ? String(s.val) : '');
    /* what the rods hold */ uHtml(gl, s.k === 'store' && s.val + s.more ? `<u class="${s.more ? 'to' : ''}">+${s.val + s.more}</u>` : '');
    uHtml(em, s.k === 'store' ? (s.struck ? 'struck' : s.next ? 'next card' : '') : s.k === 'borrow' && s.val.length ? `-${s.cost}${last ? ' now' : ''}` : pick ? 'which?' : hid ? 'hidden' : '');
    el.setAttribute('aria-label', `${s.k === 'store' ? 'Thunder' : s.n}. ${state(S, s)}`);
    if (s.k === 'borrow') {
      cancelAnimationFrame(wipe);
      marks = s.val.slice();
      chalk(marks);
    }
  };
  // said without being asked: just after you have borrowed, and in the last turn before it is due
  X.owes = S => {
    const s = S.K.cls === 'reaver' && FT.sig(S);
    if (!s || !s.val.length || !(S.lent || s.val.includes(1))) return '';
    const n = Math.min(...s.val);
    return `<b class="wrn">On the Slate:</b> ${n > 1 ? `kill somebody within ${turns(n)}` : 'kill somebody this turn'}, or lose ${s.cost} life. `;
  };
  // how it stands, in a sentence
  function state(S, s) {
    if (s.k === 'borrow')
      return s.val.length
        ? `${s.val.length > 1 ? 'Open marks' : 'One open mark'}: ${s.val.map(n => (n > 1 ? turns(n) : 'the last turn')).join(', ')}. ${s.val.includes(1) ? `Kill somebody this turn, or it costs ${s.cost} life.` : `Kill somebody and it is paid. Too late, and it costs ${s.cost} life.`}`
        : s.can
          ? 'No open marks. Tap it for 1 breath now.'
          : 'No open marks.';
    if (s.k === 'hide') {
      const k = S.hand.find(k => k.hid);
      return k ? `${FT.card(S, k).n} is up your sleeve.` : s.can ? 'Tap it, then the card to hide.' : '';
    }
    if (s.k === 'take') return s.val ? `${s.val} lie here with something to keep. Aim Raise at one to read it.` : 'Nobody lies here with something to keep yet.';
    if (s.k === 'pass') return s.val ? `${s.val} of those who burn ${s.val > 1 ? 'have' : 'has'} somebody beside them to pass it to.` : 'Nobody who burns stands beside another now.';
    const T_ = S.quiet ? '' : s.struck ? 'Thunder has struck this turn. ' : s.next ? 'Your next card brings Thunder. ' : `${s.nc ? 'One card' : 'No card'} played: ${s.nc ? 'the second after it' : 'the third'} this turn brings Thunder. `;
    if (!s.rod) return T_.trim();
    return `${T_}In your rods: ${s.val} stored${s.more ? `, ${s.more} more when you end the turn` : ''}. ${s.val >= T10.store ? 'Full.' : s.up ? '' : 'You need a rod standing.'}`;
  }
  X.info = C => {
    const S = C.S,
      s = FT.sig(S);
    if (X.picking()) return `<h3>${s.n}</h3><p class="do"><u>Tap the card to hide</u></p><p class="tx">It stays in your hand until you play it, and costs nothing if everyone it hits has their back to you.</p>`;
    if (s.k === 'store') return `<h3>Thunder</h3><p class="do">${state(S, s)}</p><p class="tx">It hits everyone with Shock${s.rod ? ` and everyone next to a rod. <b>${s.n}.</b> ${s.d}` : '. With a rod on the shore you can store it too.'}</p>`;
    return `<h3>${s.n}</h3><p class="do">${state(S, s)}${!s.can && s.why && !S.quiet ? ` <b class="wrn">${s.why}</b>` : ''}</p><p class="tx">${s.d}</p>`;
  };

  // ---------- on the ground: who keeps what, whom the fire goes to, where stored Thunder strikes, from where a hidden card is free ----------
  X.show = (I, C, a) => {
    const S = C.S,
      o = {},
      k = a.sel?.t === 'card' && S.hand.find(k => k.u === a.sel.u),
      c = k && FT.card(S, k),
      i = k ? S.hand.indexOf(k) : -1,
      cls = S.K.cls,
      w = S.w.w;
    if (cls === 'binder' && !S.quiet) {
      const hot = c?.raise ? new Set(FT.aims(S, i).map(p => FT.key(S, p.y, p.c))) : null;
      o.graves = S.graves
        .map(g => ({ g, y: Math.floor(g / w), c: g % w }))
        .filter(p => FT.on(S, p.y, p.c))
        .map(p => ({ y: p.y, c: p.c, t: FT.takesAt(S, p.y, p.c)?.n || '', hot: !!hot?.has(p.g) }));
      if (hot && !a.hov) I.names = [...(I.names || []), ...o.graves.filter(p => p.t && p.hot && !FT.at(S, p.y, p.c)).map(p => ({ y: p.y, c: p.c, s: p.t }))];
    }
    if (cls === 'pyre' && !S.quiet) {
      const id = a.sel?.t === 'foe' && a.sel.id,
        e = id && S.foes.find(e => e.id === id),
        t = e && FT.passTo(S, e);
      o.pass = t ? [{ a: e.id, b: t.id }] : (i >= 0 && a.pre?.N.ev ? a.pre.N.ev : []).filter(e => e.t === 'pass').map(e => ({ a: e.a, b: e.b }));
    }
    if (cls === 'storm' && !S.quiet) {
      // with a rod in hand the line it would make, never the one that stands now
      const N = i >= 0 && a.pre?.N && !a.pre.N.quiet && !a.pre.N.over ? a.pre.N : null;
      if (k && FT.card(S, k).rod) o.arc = N ? FT.arcCells(N) : [];
      else if (S.store > 0 && S.nc === (FT.has(S, 'thunder2') ? 1 : 2)) o.arc = FT.arcCells(N || S);
    }
    const z = S.hand.find(k => k.hid);
    if (z) {
      const n = q(`#fight .g-card[data-u="${z.u}"]:not(.gone) .co`),
        j = S.hand.indexOf(z),
        p = z === k && a.hov ? FT.aimAt(S, j, ...a.hov) : null,
        v = p ? FT.costOf(S, z, p) : X.price(S, z, j);
      if (z === k)
        o.free = FT.aims(S, j)
          .filter(p => !p.self && FT.cost(S, k) > 0 && FT.costOf(S, k, p) === 0)
          .map(p => [p.y, p.c]);
      if (n) {
        n.textContent = v;
        n.classList.toggle('less', v < FT.card(S, z).cost);
      }
    }
    I.sig = o;
  };
  // what a hidden card says while it is pointed at nobody: nothing, if every way of playing it would be from behind
  X.price = (S, k, i) => {
    const n = FT.cost(S, k);
    if (!k.hid || !n) return n;
    const L = FT.aims(S, i);
    return L.length && L.every(p => FT.costOf(S, k, p) === 0) ? 0 : n;
  };
  // what somebody you look at keeps, or would pass on
  X.of = u => {
    const S = C.S;
    if (u.side === 'us') return u.trait && TAKES[u.trait] ? `<p class="tx"><b>${TAKES[u.trait].n}.</b> ${FT.traitText(S, u.trait)}</p>` : '';
    const t = !S.quiet && FT.passTo(S, u);
    return t ? `<p class="do"><b class="w-burn g-kw">${C.ahead()?.fell.includes(u.id) ? 'It falls when you end the turn, and its' : 'If it falls now, its'} ${u.st.burn} Burn goes to ${/^the /.test(nm(t)) || t.nm ? nm(t) : 'the ' + nm(t)}.</b></p>` : '';
  };
  // what the card you point with would do besides, after the words c.js has for it
  X.seen = (r, c) => {
    const S = C.S,
      N = r.N,
      o = [],
      K = r.L.filter(x => x.side === 'foe' && x.dead).length;
    if (c?.raise) {
      const T = FT.takesAt(S, r.a.y, r.a.c),
        g = S.graves.includes(FT.key(S, r.a.y, r.a.c));
      if (T) o.push(`<b class="ok">${T.n}</b>, from ${/^[AEIOU]/.test(T.who) ? 'an' : 'a'} ${T.who}: ${lc(T.d).replace(/\.$/, '')}`);
      else if (g) o.push('This one keeps nothing: a plain Husk');
    }
    for (const e of (N.ev || []).filter(e => e.t === 'pass')) {
      const t = S.foes.find(x => x.id === e.b);
      if (t) o.push(`<b class="w-burn g-kw">${e.n} Burn</b> goes to ${t.nm || 'the ' + nm(t).replace(/^the /, '')}`);
    }
    if (N.rushed && !S.rushed && S.mine !== 1) o.push(`<b class="ok">${K > 1 && S.tk < 2 ? 'Three' : 'The third'} this turn: 1 breath and a card</b>`);
    if (c?.rod && !N.over && !N.quiet && N.pals.filter(p => p.hp > 0 && p.k === 'rod').length > 1) o.push('Stored Thunder would strike the marked squares');
    const no = c?.draw && !N.over && !N.quiet && N.seen === S.seen ? X.noDraw(N, c, S) : '';
    if (no) o.push(`<b class="wrn">${no}</b>`);
    return o.length ? o.join('. ') + '. ' : '';
  };

  // ---------- why a card costs what it costs, and why it drew nothing ----------
  // [in full, in a word]
  X.costWhy = (S, k, c, n) => {
    if (S.quiet) return null;
    if (n > c.cost) return ['1 more, you walked', 'you walked'];
    if (n === c.cost) return null;
    if (k.u === S.nil) return ['Free, it came back', 'came back'];
    if (n === 0 && FT.has(S, 'first') && S.turn <= 1 && !S.nc && !S.firstDone) return ['Free, first in the fight', 'first card'];
    if (n === 0 && FT.has(S, 'bfree') && S.turn % 4 === 0 && !S.nc) return ['Free, every fourth turn', 'fourth turn'];
    if (c.once0 && !(S.fr || []).includes(c.id)) return ['Free, first in the fight', 'first time'];
    return c.early && !S.nc ? ['1 less as your first card', 'first card'] : null;
  };
  // N: how things stand after the card. S0: before it
  X.noDraw = (N, c, S0) => {
    const m = N.me;
    if (!(c.cost > 0) && S0.used.includes('+' + c.id)) return 'No card: it has drawn one this turn';
    if (c.drawIf) {
      const L = FT.awake(N).filter(e => FT.gap(e, m) <= 1);
      if (!L.length) return 'No card: nobody is next to you';
      if (c.drawIf === 'back' && L.every(e => FT.side(e, m.y, m.c) > 0)) return 'No card: they are facing you';
    }
    if (N.hand.length >= 8) return 'No card: your hand is full';
    return N.draw.length + N.disc.length ? '' : 'No card: none left to draw';
  };
  let was = null;
  X.before = (S, c, e) => {
    const r = e?.getBoundingClientRect();
    was = c?.draw ? { c, S0: { used: S.used.slice() }, x: r ? r.left + r.width / 2 : 0, y: r ? r.top + r.height / 2 : 0 } : null;
  };
  X.after = S => {
    const w = was;
    was = null;
    if (!w || S.over || S.quiet || S.ev.some(e => e.t === 'draw' && !e.back)) return;
    const t = X.noDraw(S, w.c, w.S0);
    if (t) X.note(t, w.x, w.y);
    return t;
  };
  // a line where the eye is: in the gap a card has left, at the pin just pressed
  X.note = (t, x, y) => {
    const f = q('#fight'),
      R = f.getBoundingClientRect(),
      n = document.createElement('div');
    q('.g-nod', f)?.remove();
    n.className = 'g-nod';
    n.setAttribute('role', 'status');
    n.textContent = t;
    f.append(n);
    const w = n.offsetWidth / 2 + 6;
    n.style.left = Math.max(w, Math.min(R.width - w, x - R.left)) + 'px';
    n.style.top = Math.max(20, Math.min(R.height - 24, y - R.top)) + 'px';
    setTimeout(() => n.remove(), 2300);
  };

  // ---------- a card that has no room for its words: the name, the cost, and its figures ----------
  const FIG = {
      blade: 'M56 3l5 5-33 33 6 6-5 5-8-8-11 12-6-6 12-11-8-8 5-5 6 6z',
      shell: 'M32 3l25 8v18c0 16-10 26-25 32C17 55 7 45 7 29V11z'
    },
    ico = k => `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="${FIG[k]}"/></svg>`;
  X.figures = (S, c) => {
    const Ks = ['v', 'g', 'pg', 'pm', 'ph', 'mp', 'keg', 'pay', 'rl', 'ra', 'decoy', 'fire', ...Object.keys(c.fx || {})],
      V = FT.text(S, { ...c, tx: Ks.map(k => `{${k}}`).join('~') + '~ Guard Draw draw Shove shove' }).split('~'),
      v = Object.fromEntries(Ks.map((k, i) => [k, V[i]])),
      o = [],
      t = (s, cl = '') => o.push(`<i${cl ? ` class="${cl}"` : ''}>${s}</i>`);
    if (c.v || c.by === 'guard') t(ico('blade') + v.v + (c.rep > 1 ? ` x${c.rep}` : ''), 'hit');
    else if (c.by) t(`${ico('blade')}${c.mul > 1 ? c.mul + 'x ' : ''}${c.pot ? 'all ' : ''}${WORDS[c.by].n}`, 'hit w-' + c.by);
    if (c.guard) t(ico('shell') + v.g, 'w-guard');
    for (const k in c.fx || {}) if (c.fx[k]) t(k === 'weak' || k === 'exposed' ? WORDS[k].n : `${v[k]} ${WORDS[k].n}`, 'w-' + k);
    if (c.each) t('a card played');
    if (c.per) t(`more for ${WORDS[c.per].n}`, 'w-' + c.per);
    if (c.fire) t(`${v.fire} Burn`, 'w-burn');
    if (c.dbl) t(`2x ${WORDS[c.dbl].n}`, 'w-' + c.dbl);
    if (c.raise) t(`Raise ${v.rl}`);
    if (c.decoy) t(`Decoy ${v.decoy}`);
    if (c.rod) t('Rod');
    if (c.guardOf) t(`+ ${WORDS[c.guardOf].n}`, 'w-' + c.guardOf);
    if (c.trap) t('Trap');
    if (c.farX) t(`${c.farX}x from ${T10.far}`);
    if (c.area === 'backs') t('Backs, unhurt');
    if (c.push) t(c.push > 8 ? 'Shove away' : `Shove ${c.push}`);
    if (c.brk) t('Shove back');
    if (c.pull) t('Drag');
    if (c.lure) t(`Lure ${c.lure}`);
    if (c.keg) t(`${ico('blade')}${v.keg} Keg`, 'hit');
    if (c.crowd) t('Friends too');
    if (c.flare) t('a fire');
    if (c.breathPer) t('Breath each', 'br');
    if (c.aim === 'step') t(`Walk ${c.rng}`);
    if (c.blink) t('Get behind');
    if (c.swap) t('Swap');
    if (c.steps) t(`${c.steps} free`);
    if (c.palGuard) t(`${ico('shell')}${v.pg} yours`, 'w-guard');
    if (c.palMight) t(`${v.pm} Might`, 'w-might');
    if (c.mightPer) t(`${v.mp} Might each`, 'w-might');
    if (c.palHeal) t(`Mend ${v.ph}`);
    if (c.pay) t(`Lose ${v.pay}`);
    if (c.win) t(c.win < 1 ? 'Win life back' : 'Win it all back');
    if (c.throng) t('More with yours');
    if (c.low) t('2x under half');
    if (c.draw) t(c.draw > 1 ? `${c.draw} cards` : 'Card');
    if (c.breath) t(`${c.breath} breath`, 'br');
    return o.join('') || `<i class="say">${FT.text(S, c).split('. ')[0].replace(/\.$/, '')}</i>`;
  };
  // is there room for the words? M: how the screen lies
  X.few = (M, n, w, hh) => n > 5 || (M === 'side' ? hh < 84 : M === 'wide' ? hh < 150 : false);
  // the one you touch opens to its full words, over its neighbours: nothing else moves
  X.open = (M, r, x, y, w, hh, hid) => {
    const W = M === 'side' ? r.w - 4 : Math.min(r.w - 8, Math.max(w, M === 'tall' && r.w < 520 ? 176 : 172)),
      H_ = M === 'side' ? Math.min(136, r.h) : M === 'tall' && r.w < 520 ? Math.min(r.h - 2, 148) : Math.min(r.h - (hid ? 24 : 6), M === 'tall' ? 262 : 232);
    return { w: W, h: H_, x: clamp(x + w / 2 - W / 2, 3, Math.max(3, r.w - W - 3)), y: clamp(y + hh / 2 - H_ / 2, 1, Math.max(1, r.h - H_ - (hid ? 12 : 1))) };
  };
  // whoever stays when the turn ends, the same way round as end() in fight.js has it
  X.kept = S => {
    const stay = S.hand.filter(k => k.hid || FT.card(S, k).stay),
      L = S.hand.filter(k => !stay.includes(k)).sort((a, b) => (b.u === S.keep) - (a.u === S.keep) || FT.card(S, b).cost - FT.card(S, a).cost);
    return new Set([...L.slice(0, FT.has(S, 'keep2') ? 3 : 1), ...stay].map(k => k.u));
  };
  X.pin = (S, k, on) => (S.quiet || k.hid ? '' : `<span class="kp${on ? ' on' : ''}" data-k="${k.u}">${on ? '<i></i><em>Kept</em>' : uSvg('M9 3.500h6l-.8 6 3.300 3.500h-11l3.300-3.500zM12 13v7.500')}</span>`);
  X.pinned = (S, u, b) => {
    const r = b.getBoundingClientRect(),
      on = X.kept(S).has(u);
    X.note(on ? 'Stays in your hand next turn' : 'Goes when the turn ends', r.left + r.width / 2, r.top + r.height + 14);
  };
  X.cuff = k => (k.hid ? '<span class="cf"><b>Free from behind</b></span>' : '');

  // ---------- three in one turn ----------
  X.more = S => S.tk === T10.rush - 1 && !S.rushed && !S.quiet && FT.awake(S).length > 0;
  X.beads = S => (X.more(S) ? '<s><i></i><i></i><i class="o"></i></s>' : '');
  // the card a rush gives comes from where you stand, not from the deck
  X.drained = L => {
    const i = L.findIndex(e => e.t === 'rush');
    from = i < 0 ? 0 : L.slice(i).find(e => e.t === 'draw' && !e.back)?.u || 0;
  };
  X.born = (u, e, w, h_) => {
    if (u !== from || calm() || !F?.hero) return;
    from = 0;
    const p = F.meAt(),
      s = q('#fight .g-scene').getBoundingClientRect(),
      r = e.parentElement.getBoundingClientRect();
    e.style.transform = `translate(${(p.x + s.left - r.left - w / 2).toFixed(1)}px,${(p.y + s.top - r.top - h_).toFixed(1)}px) scale(.3) rotate(-14deg)`;
    e.classList.add('gift');
    setTimeout(() => e.classList.remove('gift'), 1300);
  };
  const jolt = (e, c) => {
    if (!e) return;
    e.classList.remove(c);
    void e.offsetWidth;
    e.classList.add(c);
  };
  X.ev = e => {
    if (!el) return;
    if (e.t === 'mark') {
      marks = [...marks, 3];
      chalk(marks);
      jolt(el, 'hot');
      jolt(q('#fight .g-breath'), 'flare');
    } else if (e.t === 'paid') {
      rub(e.n ? marks.slice(-e.n) : []);
      if (!marks.length) uHtml(el.lastElementChild, '');
      key = '';
    }
    else if (e.t === 'due') {
      marks = marks.filter(n => n > 1);
      jolt(el, 'bad');
    } else if (e.t === 'thunder' || e.t === 'store' || e.t === 'hide' || e.t === 'arc') jolt(el, 'hot');
    else if (e.t === 'rush') {
      jolt(q('#fight .g-breath'), 'flare');
      hap('rare');
      try {
        if (typeof dotSays === 'function') dotSays('rush');
      } catch (x) {}
    }
  };
  // each is explained once, when it first matters. One line, by Dot
  const ONCE = {
    borrow: ['sg_borrow', (S, s) => s.can && S.breath === 0 && S.hand.some(k => FT.cost(S, k) === 1), '<b>Out of breath? Tap the slate.</b> You get 1 now. A kill within three turns pays for it.'],
    hide: ['sg_hide', (S, s) => s.can && S.turn >= 2 && FT.awake(S).some(e => FT.gap(e, S.me) <= 2), '<b>Tap the sleeve and hide a card.</b> It costs nothing if everyone it hits has their back to you.'],
    take: ['sg_take', (S, s) => s.val > 0 && S.hand.some(k => FT.card(S, k).raise), '<b>That one can keep what it was good at.</b> Aim Raise at the lit grave to read it.'],
    pass: ['sg_pass', (S, s) => s.val > 0, '<b>Two side by side, and one of them burns.</b> If it falls, its fire goes to the other.'],
    store: ['sg_store', S => S.store > 0, '<b>Your rods hold what you did not use.</b> Your next Thunder strikes between them too.']
  };
  X.rest = C => {
    const S = C.S,
      s = FT.sig(S);
    if (late) {
      late = 0;
      if (!S.over && s?.can) return setTimeout(X.use, 0);
    }
    if (!s || S.quiet || S.over || typeof FIRST === 'undefined') return;
    const [id, f, t] = ONCE[s.k];
    if (f(S, s)) FIRST.once(id, t);
  };
  return X;
})();
// ---------- the moments: a Named thing, and a thing the sea had Kept ----------
// Named things, finds, levels and great stones: prize.js. A Kept thing has this scene of its own
function uKept(it, done) {
  // everything stops. A red thread rises out of the dark with the item on the end of it
  $('keptm')?.remove();
  const K = GEAR.KEPT_[it.kp],
    o = document.createElement('div');
  o.id = 'keptm';
  o.className = 'r4';
  o.tabIndex = -1;
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', K.n + ', Kept');
  const say = KEPTLINE[(it.kp || 0) % KEPTLINE.length];
  o.innerHTML = `<div class="deep"></div><div class="rays"></div><svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path pathLength="1" d="M56 201C30 184 78 168 60 146S40 112 50 88"/></svg><span class="big3">${itArt(it)}</span><div class="kt"><p class="k1">${say}</p><h1>${esc(K.n)}</h1>${GEAR.lines(
    it,
    uTchange(it).K1.s
  )
    .map(r => `<p class="kr">${esc(r)}</p>`)
    .join('')}<p class="k2"></p></div><div class="k3"><button class="go">Take it</button></div>`;
  document.body.append(o);
  o.focus({ preventScroll: true });
  const T = [],
    at = (ms, f) => T.push(setTimeout(f, calm() ? 0 : ms));
  let ok = 0,
    over = 0;
  try {
    intensity(0);
  } catch (e) {}
  const end = () => {
    if (!ok || over) return;
    over = 1;
    T.forEach(clearTimeout);
    sfx('equip');
    buzz('place');
    o.classList.add('off');
    setTimeout(() => o.remove(), 420);
    done?.();
  };
  at(60, () => o.classList.add('s1'));
  at(900, () => {
    sfx('step', { x: 0.5 });
    buzz('tap');
  });
  at(1500, () => {
    sfx('step', { x: 0.5 });
    buzz('tap');
    o.classList.add('s2');
  });
  at(2900, () => {
    sfx('drop3');
    sfx('level');
    buzz('kept');
    o.classList.add('s3');
  });
  at(3900, () => o.classList.add('s4'));
  at(4300, () => {
    ok = 1;
  });
  at(4700, () => o.classList.add('s5'));
  o.querySelector('.go').onclick = end;
  o.onkeydown = e => {
    if (['Enter', ' ', 'Escape'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      end();
    }
  };
}

// ---------- out on the map and back ----------
// M: what EG.launch gave. snap: a fight written down earlier (h.pending), taken up where it stood
function mapGo(M, art = uOutArt(M), snap = null) {
  const go = () => {
    shut();
    fight(M, snap);
  };
  if (art.every(p => U_SET.has(p))) return go();
  uVeil(art, (snap ? 'Back to ' : 'Going out to ') + M.n, 15000, M.ep).then(go);
}
acts.leave = () => {
  shut();
  if (C && !C.over) {
    C.map.left = 1;
    C.S.over = 'lost';
    if (typeof FIGHT !== 'undefined') FIGHT.over(0);
    else finish();
  }
};
// ---------- a fight that is still on, written down after every turn ----------
function pend() {
  if (h && C && !C.over && !C.map.practice && typeof C.snap === 'function') {
    h.pending = C.snap();
    save(1);
  }
}
let uEnded = null;
function uPut2() {
  if (!h) return;
  if (C && C.over) {
    if (uEnded !== C) finish();
  } else if (C) pend();
  else save(1);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) uPut2();
});
addEventListener('pagehide', uPut2);

// ---------- end of a map: what you did, what fell, one at a time, best last. Then a rig if one is due, then home ----------
let revealT = [];
const U_KN = {
    weapon: 'Weapon',
    off: 'Off hand',
    helm: 'Helm',
    chest: 'Coat',
    gloves: 'Gloves',
    boots: 'Boots',
    belt: 'Belt',
    amulet: 'Amulet',
    ring: 'Ring',
    hweapon: 'Weapon for your hired hand',
    hcoat: 'Coat for your hired hand',
    hcharm: 'Charm for your hired hand'
  },
  U_RAR = { 2: 'Found', 3: 'Named', 4: 'Kept' },
  uKindSay = it => `${U_RAR[it.r]} ${U_KN[GEAR.kind(it)].toLowerCase()}, tier ${it.t}`,
  uKindH = it => `${uTierTag(it, 1)} ${U_RAR[it.r]} ${U_KN[GEAR.kind(it)].toLowerCase()}`; /* the same with the tag, for the eye */
// what it would change, in full: the amounts, then every card whose text is different, then the rules it brings. c: uTchange()
const uChgHtml = (c, it) => {
  const am = c.amounts.map(a => `<span class="am ${a.b > a.a ? 'up' : 'dn'}"><em>${a.n}</em> ${a.a} <i>to</i> <b>${a.b}</b></span>`).join(''),
    cards = c.cards
      .map(
        k =>
          `<div class="cc">${uCardPic(k.id)}<span><b>${esc(k.n)}</b>${k.ca !== k.cb ? `<small class="${k.cb < k.ca ? 'up' : 'dn'}">Costs ${k.cb}, not ${k.ca}</small>` : ''}<s>${esc(k.a)}</s><span>${uTdiff(k.a, k.b)}</span></span></div>`
      )
      .join(''),
    more = c.cards.length > 2;
  return `<div class="chg">${am ? `<p class="ams">${am}</p>` : ''}${c.gain.map(l => `<p class="gn">${esc(l)}</p>`).join('')}${c.lose.map(l => `<p class="ls">You lose: ${esc(l)}</p>`).join('')}${it && !it.h ? (it.l || []).filter(l => c.K1.cards[GEAR.PATCH[l]?.card] && !c.cards.some(k => k.id === GEAR.PATCH[l].card) && uDead({ it, l }, GEAR.PATCH[l].card, c.slot)).map(l => `<p class="ls">Its line about ${esc(CARDS[GEAR.PATCH[l].card].n)} does nothing: you have that already.</p>`).join('') : ''}${cards ? (more ? `<details class="ccs"><summary>${c.cards.length} of your cards change</summary>${cards}</details>` : cards) : ''}${am || cards || c.gain.length ? '' : '<p class="dim">It changes nothing you use now.</p>'}</div>`;
};
// one find: the picture, its name and what it would change. What to do with it stands at the foot of the sheet (uFdo), so it is never below the fold. st: wear, keep or sell. Keep is what happens if nothing is touched
function uFind(it) {
  const F_ = acts._fs[it.id],
    st = F_.st,
    own = it.h && !h.hand;
  return `<article class="find r${it.r} ${st}" data-id="${it.id}"><header><span class="it r${it.r}">${itArt(it)}</span><span class="sp"><b class="nmx">${esc(GEAR.itemName(it))}</b><small>${uKindH(it)}</small>${F_.c.old ? `<small>${st === 'wear' ? 'Took the place of' : 'In place of'} ${esc(GEAR.itemName(F_.c.old))}</small>` : own ? '<small>You have nobody to give it to yet.</small>' : st === 'wear' ? '' : `<small class="emp">${uEmptySay(it, F_.c.slot)}</small>`}</span>${uWikiB('item', it.id, GEAR.itemName(it))}</header>${uChgHtml(F_.c, it)}</article>`;
}
// nothing is there now: said, because a place with nothing in it is the best reason to put something on
const uEmptySay = (it, sl) => {
  const k = GEAR.kind(it);
  return k === 'ring' ? (uTin('ring1') || uTin('ring2') ? 'Your second ring place is empty' : 'Both of your ring places are empty') : it.h ? 'They have none yet' : k === 'off' ? 'Your off hand is empty' : `You ${k === 'weapon' ? 'carry' : 'wear'} no ${U_KN[k].toLowerCase()} yet`;
};
const uFdo = it => {
  const st = acts._fs[it.id].st,
    b = (k, t) => `<button data-a="fdo" data-v="${k}" data-id="${it.id}" aria-pressed="${st === k}" class="${st === k ? 'on' : ''}">${t}</button>`;
  return `<div class="fdo" role="group" aria-label="What to do with ${esc(GEAR.itemName(it))}">${b('wear', st === 'wear' ? (it.h ? 'Given' : 'Worn') : it.h ? 'Give it' : 'Wear')}${b('keep', 'Keep')}${it.r > 3 ? '' : b('sell', `Sell <small>${GEAR.sell(it)} salt</small>`)}</div>`;
};
// more than one thing to decide: they stand in a row, and one of them at a time is open below. fi: the item's number in the list, or 'rig'
const U_FST = { wear: 'Wear', keep: 'Keep', sell: 'Sell' },
  uFstRow = (R, fi, pickN) =>
    `<div class="fst" role="tablist" aria-label="What you found">${R.map((it, i) => {
      const F_ = acts._fs[it.id],
        w = F_.st === 'wear' ? (it.h ? 'Given' : 'Worn') : U_FST[F_.st];
      return `<button class="bare fs1 is-${F_.st}" role="tab" data-a="fst" data-v="${i}" aria-selected="${fi === i}" aria-label="${esc(GEAR.itemName(it))}, ${w}${F_.seen ? '' : ', not looked at yet'}"><span class="it r${it.r}">${itArt(it)}${uTierTag(it)}${F_.seen || fi === i ? '' : '<span class="nwd"></span>'}</span><em>${w}</em></button>`;
    }).join(
      ''
    )}${pickN ? `<button class="bare fs1 rg" role="tab" data-a="fst" data-v="rig" aria-selected="${fi === 'rig'}" aria-label="A rig to choose"><span class="it">${uPic('sup/piercing', icon('gem'))}${fi === 'rig' ? '' : '<span class="nwd"></span>'}</span><em>A rig</em></button>` : ''}</div>`;
acts.fst = v => {
  uSkip();
  acts._go?.();
  acts._fi = v === 'rig' ? v : +v;
  sfx('tab');
  acts._end();
  const e = $('sheet').querySelector('.hw'),
    p = e?.querySelector('.fsr');
  if (p) e.scrollTop = innerHeight < 521 ? 0 : Math.max(0, p.offsetTop - 14);
};
// one of the finds is put on, and what the others would change is measured against what you wear now
const uFsee = () => {
    for (const id in acts._fs) if (acts._fs[id].st !== 'wear') acts._fs[id].c = uTchange(uFindIt(id));
  },
  uFwear = it => {
    const all = acts._fs,
      q = all[it.id];
    for (const id in all) if (all[id] !== q && all[id].st === 'wear' && all[id].c.slot === q.c.slot) all[id].st = 'keep';
    q.st = 'wear';
    uTwear(it, q.c.slot);
    uFsee();
  };
acts.fdo = (k, el) => {
  uSkip();
  acts._go?.();
  const it = uFindIt(el.dataset.id),
    q = it && acts._fs[it.id];
  if (!q || q.st === k) return;
  const was = q.st,
    all = acts._fs;
  if (was === 'wear') {
    const o = q.c.old;
    if (o && h.bag.includes(o)) uTwear(o, q.c.slot);
    else {
      const H = it.h ? h.hgear : h.gear;
      delete H[q.c.slot];
      h.bag.push(it);
      changed();
    }
  }
  q.st = k;
  if (k === 'wear') {
    uFwear(it);
    sfx('equip');
    buzz('place');
  } else sfx(k === 'sell' ? 'got' : 'card');
  uFsee();
  save();
  uTownBehind();
  uSameEnd(acts._end);
};
const uFindsDone = () => {
  let n = 0;
  for (const id in acts._fs || {}) {
    const it = uFindIt(id);
    if (it && acts._fs[id].seen) delete it.nw; // he has read it and decided: nothing asks him to look again
    if (it && acts._fs[id].st === 'sell' && h.bag.includes(it)) {
      h.bag.splice(h.bag.indexOf(it), 1);
      n += GEAR.sell(it);
    }
  }
  h.dust += n;
  acts._fs = {};
  if (n) {
    changed();
    toast(`Sold for ${n} salt`);
  }
  save();
};
// everything that is not an item, in one strip
const uPile = r => {
  const T = [];
  for (const c of r.charts || [])
    T.push({
      k: 'chart',
      key: '',
      art: ['chart/' + (ATL[c.cid]?.bio ?? 0), 'bio/' + (ATL[c.cid]?.bio ?? 0)],
      n: `${EG.chartName(c)}, tier ${c.t}`,
      c: 1,
      r: Math.min(2, c.r),
      b: c.t
    });
  for (const k of new Set(r.rigs || [])) T.push({ k: 'rig', key: k, art: ['sup/' + RIGS[k].ic], n: RIGS[k].n, c: r.rigs.filter(x => x === k).length, r: 2 });
  for (const k in r.cur) T.push({ k: 'cur', key: k, art: ['item/cur_' + k], n: CUR[k].n, c: r.cur[k], r: k === 'flux' ? 1 : 2 });
  for (const k in r.letters)
    T.push({ k: 'letter', id: k, key: k, art: ['letter/' + k], n: 'A letter from ' + LETTER[k].n.replace(/^The /, 'the '), c: r.letters[k], r: LETTER[k].w < 1 ? 3 : 2 });
  for (const k in r.lures) T.push({ k: 'lure', key: k, art: ['lure/' + k], n: LURE[k].n, c: r.lures[k], r: 1 });
  for (const k in r.keys) T.push({ k: 'key', key: k, art: ['item/' + (U_XK[k] || 'x_invite')], n: EG.keyName(k), c: r.keys[k], r: 3 });
  return T.sort((a, b) => b.r - a.r);
};
const uTile = t =>
  `<button class="it r${t.r} th-${t.k} tl" data-a="tinfo" data-k="${t.k}" data-key="${t.key}" data-v="${esc(t.n)}" data-id="${t.id || ''}" aria-label="${esc(t.n)}${t.c > 1 ? ', ' + t.c : ''}">${uPicL(t.art, '')}${t.c > 1 ? `<b class="n k-num">${t.c}</b>` : t.b ? `<b class="n k-num">${t.b}</b>` : ''}</button>`;
// everything you bring home, laid out: the small things in a quick run of notes, the finds right after them from least to best, and the best one held up. It fills the page the result stands on. Nothing is decided here
// what is what. big: his own finds, and what is better for whom he has hired, best first. low: gear for the hired hand that is no better, with the small things. stage: what is held up, in this order: Named and Kept that were not held up on the way, or else the one find that does most for him, if there is one. seen: ids of what was held up already
const uLayPlan = (R, seen) => {
  const W = new Map(
      R.map(it => {
        const s = it.h ? null : uPrize.strong(it, 1),
          c = uTchange(it),
          who = !!(h.hand && HIRES[h.hand]) || h.cls === 'binder',
          up = it.h ? who && uHandUp(it, c.old) : !!s || !c.old;
        return [it, { up, v: (it.r > 2 ? 1000 * it.r : 0) + (it.h ? (up ? 0.001 * it.t : 0) : s ? 10 + s[1] - s[0] : c.old ? 1 : 9) }];
      })
    ),
    v = it => W.get(it).v,
    sort = L => L.sort((a, b) => v(b) - v(a) || b.r - a.r || b.t - a.t),
    big = sort(R.filter(it => it.r > 2 || !it.h || W.get(it).up)),
    low = R.filter(it => !big.includes(it)),
    great = big.filter(it => it.r > 2 && !seen.has(it.id)),
    best = big.find(it => it.r < 3 && !it.h && W.get(it).up && !seen.has(it.id));
  return { big, low, stage: great.length ? great.reverse() : best ? [best] : [], up: it => W.get(it).up };
};
const uLayHtml = (P, T, salt) => {
  const fig = (it, i) =>
      `<figure class="hl1 r${it.r} ${P.up(it) || it.r > 2 ? '' : 'hlo'} ${i ? '' : it.r > 2 || P.stage.includes(it) ? 'hbs' : ''}" data-i="${i}" data-id="${it.id}" style="--pc:${BEATS.HEX[it.r]}"><span class="hla">${itArt(it)}</span><figcaption><b>${esc(GEAR.itemName(it))}</b><small>${uKindH(it)}</small></figcaption></figure>`,
    tile = (r, k, pic, n, c = 0) => `<span class="hl2 r${r} th-${k}" style="--pc:${BEATS.HEX[r]}"><span class="hla">${pic}${c > 1 ? `<b class="k-num">${c}</b>` : ''}</span><small>${esc(n)}</small></span>`,
    S = [
      salt ? `<span class="hl2 slt r2" data-n="${salt}" style="--pc:${BEATS.HEX[2]}"><span class="hla">${uPic('item/x_salt')}</span><small><b class="k-num">${num(salt)}</b> salt</small></span>` : '',
      ...T.map(t => tile(t.r, t.k, uPicL(t.art, ''), t.n.replace(/^A letter from (the )?/, 'Letter, ').split(',').slice(0, 2).join(','), t.c)),
      ...P.low.map(it => tile(1, 'low', itArt(it), GEAR.itemName(it)))
    ];
  return `<section class="hbrt n${Math.min(5, P.big.length)}" aria-label="What you brought home">${P.big.length ? `<div class="hli">${P.big.map(fig).join('')}</div>` : ''}${S.some(Boolean) ? `<div class="hls">${S.join('')}</div>` : ''}</section>`;
};
// However much it is, it takes about as long: each row has its time (BEATS.LAY), and the more there is the closer it comes. A tap puts down all of it, and what is held up is held up then
let uLaid = null; // { hurry }: while it is being laid
function uLayOut(P, seen, done) {
  revealT.forEach(clearTimeout);
  revealT = [];
  const later = (f, s) => revealT.push(setTimeout(f, calm() ? 0 : s * 1000)),
    S = $('sheet'),
    K = BEATS.LAY,
    small = [...S.querySelectorAll('.hl2')],
    at = it => S.querySelector(`.hl1[data-id="${it.id}"]`),
    rest = P.big.filter(it => !P.stage.includes(it)).reverse(),
    end = () => {
      uLaid = null;
      later(done, 0.2);
    };
  // one after another on the stage. What is worn there is worn: he need not say it again on the next page
  const stage = i => {
    const it = P.stage[i],
      b = it && at(it);
    if (!b) return end();
    seen.add(it.id);
    const put = !it.h && it.r < 4 && !uShutT('gear') && uPrize.strong(it, 1) && acts._fs[it.id],
      on = () => {
        if (!put || acts._fs[it.id].st === 'wear') return;
        uFwear(it);
        save();
      };
    let keep = 0;
    uPrize.show(uPrize.item(it), {
      to: () => b.querySelector('.hla'),
      ...(put ? { go: 'Wear it now', alt: ['Keep it for later', () => { keep = 1; }] } : {}),
      done: () => {
        if (!keep) on();
        b.classList.remove('due');
        b.classList.add('sh', 'fast');
        later(() => stage(i + 1), 0.3);
      }
    });
  };
  const lay = b => b.classList.add('sh');
  let t = 0.2,
    step = Math.min(K.small, K.smalls / Math.max(1, small.length));
  small.forEach((b, i) => {
    later(() => {
      lay(b);
      if (b.dataset.n) uCount(b.querySelector('b'), +b.dataset.n, 0, 420);
      BEATS.tick(i, small.length, { x: 0.2 + (0.6 * (i % 6)) / 5 });
      buzz('tap');
    }, t);
    t += b.dataset.n ? 0.3 : step;
  });
  t += small.length ? 0.15 : 0;
  step = Math.min(K.find, K.finds / Math.max(1, rest.length));
  // the place of what is held up is lit before it is there
  if (P.stage.length) later(() => P.stage.forEach(it => at(it)?.classList.add('due')), t);
  rest.forEach((it, i) => {
    const up = P.up(it);
    later(() => {
      const b = at(it);
      if (!b) return;
      lay(b);
      it.r > 2 ? BEATS.land(3) : (BEATS.tick(i + 2, rest.length + 2), up && BEATS.land(2));
    }, t);
    t += step;
  });
  if (P.stage.length) t += 0.25;
  later(() => stage(0), t);
  uLaid = {
    hurry() {
      if (uPrize.up()) return;
      revealT.forEach(clearTimeout);
      revealT = [];
      for (const b of [...small, ...rest.map(at)]) b?.classList.add('sh', 'fast');
      BEATS.land(2);
      for (const it of P.stage) if (!at(it)?.classList.contains('sh')) at(it)?.classList.add('due'); // tapped before their places were lit
      const i = P.stage.findIndex(it => !at(it)?.classList.contains('sh'));
      i < 0 ? end() : later(() => stage(i), 0.15);
    }
  };
}
// letters go to their sets: the bar of each fills to where it is now
function uSetsFill() {
  const L = [...$('sheet').querySelectorAll('.set[data-n]')];
  L.forEach((row, i) =>
    setTimeout(
      () => {
        if (!row.isConnected) return;
        const full = row.classList.contains('full');
        row.querySelector('.k-track i').style.width = row.dataset.to + '%';
        row.querySelector('.k-num').textContent = row.dataset.n;
        row.classList.add('hit');
        full ? BEATS.land(3) : BEATS.tick(i, L.length);
      },
      calm() ? 0 : 450 + i * 200
    )
  );
}
const uSkip = () => {
  revealT.forEach(clearTimeout);
  revealT = [];
  uLaid = null;
  if (typeof uGrw !== 'undefined') uGrw?.kill();
  uPrize.kill();
};
// ---------- the tideline: it rises over the screen on the way out (harbour.js) and drains off it on the way home ----------
// Words that stand in it are cut like the wordmark: dry above the line, and below it a stack of thin slices that lean and sway. Everything moves by transform, and each copy of the words is moved back by as much as its frame moves, so the words stand still while the line goes through them.
function uTide(cls, y0, txt, at, fs, deep) {
  const el = document.createElement('div'),
    H = innerHeight,
    bh = Math.max(2, Math.round(fs * 0.034)),
    N = 16,
    u = i => ((i * bh) / fs) * 19,
    w = `style="left:${at.x}px;width:${at.w}px;font-size:${fs}px;top:`,
    say = `${esc(txt)}</p>`;
  el.className = 'lau ' + cls;
  el.innerHTML = `<i class="sk"></i><div class="up"><p ${w}${at.y}px">${say}</div><div class="wt" aria-hidden="true"><i class="bd"></i><i class="dp" style="opacity:${deep}"></i><i class="ra"></i><i class="ra b"></i><i class="ra c"></i><i class="mo"></i><i class="gl"></i><i class="wv w2"></i><i class="wv w1"></i><i class="ln"></i>${Array.from({ length: N }, (_, i) => `<b style="top:${i * bh + 1}px;height:${bh - (i === 8 || i === 12 ? bh * 0.5 : 0)}px;--s:${(fs * (0.03 + 0.012 * u(i) + 0.05 * Math.sin(u(i) * 1.15))).toFixed(1)}px;--a:${(fs * (0.012 + 0.005 * u(i))).toFixed(1)}px;--i:${u(i).toFixed(2)};color:${i < 4 ? '#a9ded6' : i < 10 ? '#78cfc4' : '#569f99'};opacity:${(1 - u(i) * 0.055).toFixed(2)}"><p ${w}${at.y - i * bh - 1}px">${say}</b>`).join('')}</div>`;
  document.body.append(el);
  const up = el.querySelector('.up'),
    wt = el.querySelector('.wt'),
    T = [[up, y => y - H], [up.firstChild, y => H - y], [wt, y => y], ...[...wt.querySelectorAll('p')].map(p => [p, y => -y])],
    put = (y, z, ms, easing) => {
      for (const [e, f] of T) e.animate([{ transform: `translateY(${f(y)}px)` }, { transform: `translateY(${f(z)}px)` }], { duration: ms, easing, fill: 'both' });
    };
  put(y0, y0, 0);
  const op = (q, a, b, duration, delay = 0) => {
    const e = q ? el.querySelector(q) : el;
    return e?.animate([{ opacity: a ?? getComputedStyle(e).opacity }, { opacity: b }], { duration, delay, fill: 'both', easing: 'ease-out' });
  };
  return {
    el,
    op,
    go(z, ms, ease) {
      const y = new DOMMatrix(getComputedStyle(wt).transform).m42;
      put(y, z, ms, ease);
    }
  };
}
// the way home: the fight goes under, then the line falls and what you brought back is standing there dry
function uDrain() {
  const s = $('sheet'),
    t = s.querySelector('.hw h1'),
    f = $('fight');
  if (document.hidden || $('ov').hidden || !/\b(uhaul|grw)\b/.test(s.className) || !t || document.querySelector('.lau')) return;
  $('ov').className = 'swap';
  sfx('tide_down');
  const r = t.getBoundingClientRect(),
    H = innerHeight,
    T = uTide('home', -14, t.textContent, { x: r.x, y: r.y, w: r.width }, parseFloat(getComputedStyle(t).fontSize), 1),
    still = calm();
  let gone = 0;
  if (!C) {
    f.hidden = false;
    f.classList.add('sunk');
  }
  t.style.visibility = 'hidden';
  const dry = () => {
      t.style.visibility = '';
      T.el.querySelector('.up').style.visibility = 'hidden';
    },
    off = () => {
      if (!f.classList.contains('sunk')) return;
      f.classList.remove('sunk');
      if (!C) f.hidden = true;
    },
    end = ms => {
      if (gone) return;
      gone = 1;
      off();
      if (still) {
        dry();
        T.op('', null, 0, ms).onfinish = () => T.el.remove();
        return;
      }
      T.go(H + 40, ms, 'cubic-bezier(.36,.16,.62,.94)');
      setTimeout(() => {
        dry();
        T.el.remove();
      }, ms);
    };
  T.op('', 0, 1, 200);
  setTimeout(off, 210);
  setTimeout(() => end(still ? 260 : 1000), 215);
  T.el.onclick = () => {
    if (!gone) return end(still ? 160 : 420);
    if (!still) {
      T.go(H + 40, 220, 'ease-out');
      setTimeout(() => {
        dry();
        T.el.remove();
      }, 220);
    }
  };
}
// ---------- what Dot says after a fall (hints.js): two things at most, and by each the way to where one could do something about it ----------
const uTipsOf = (run, dry) => HINTS.of(h, run, { dry, open: k => !uShutT(k) }),
  uTips = (L, cl = '') => (L.length ? `<section class="tips ${cl}" aria-label="What Dot says"><img src="assets/ui/dot_s.webp" alt="Dot"><div>${L.map(([s, go, t]) => `<p><span>${esc(s)}</span><button class="k-text" data-a="tipgo" data-v="${esc(go)}">${esc(t)}</button></p>`).join('')}</div></section>` : '');
acts.tipgo = v => {
  const [, k, id] = /^(\w+):?(.*)$/.exec(v || '') || [];
  if (HINTS.followed(h, v)) save();
  /* a page of the encyclopaedia lies over whatever is there. Anything else is a place in town */
  if (id && k !== 'tree') return uWiki(k, id);
  if ($('deep')) uDeepOff();
  if ($('sheet').classList.contains('uhaul')) takeGem();
  shut();
  if (k === 'tree' && id) return acts.toplace(id);
  if (k === 'practise') {
    const t = h.tip?.r?.t || 1;
    town('skills');
    acts.bldk();
    bdS.t = clamp(t, 1, Math.min(16, h.maxTier));
    return uSame(uBuilds);
  }
  town(k === 'out' ? 'atlas' : k);
};
// a rig to choose: three that fit the cards you play
const uRigBtn = (k, a) => {
  const on = h.deck.filter(c => c && RIGS[k].ok(CARDS[c]));
  return `<div class="pkr"><button data-a="rgsel" data-v="${k}" data-k="${a}" aria-pressed="${uRgOn === k}" class="${uRgOn === k ? 'on' : ''}">${uRigPic(k)}<b>${RIGS[k].n}</b><span>${esc(RIGS[k].d)}</span><small>For ${esc(
    on
      .slice(0, 3)
      .map(c => CARDS[c].n)
      .join(', ')
  )}${on.length > 3 ? ` and ${on.length - 3} more` : ''}</small></button>${uWikiB('rig', k, RIGS[k].n)}</div>`;
};
let uJust = null; // the rig taken on this screen
let uRgOn = null; // the one touched, not taken yet: one tap shows, the button takes, because it cannot be changed afterwards
const uRgTake = a => `<button class="go sp" data-a="${a}" ${uRgOn && h.pick?.includes(uRgOn) ? `data-v="${uRgOn}">Take ${esc(RIGS[uRgOn].n)}` : 'disabled>Choose one'}</button>`;
acts.rgsel = (k, el) => {
  uSkip();
  uRgOn = k;
  sfx('tab');
  buzz('tap');
  const s = $('sheet');
  for (const b of s.querySelectorAll('[data-a=rgsel]')) (b.classList.toggle('on', b.dataset.v === k), b.setAttribute('aria-pressed', b.dataset.v === k));
  const t = s.querySelector('.rgtk');
  if (t) t.innerHTML = uRgTake(el.dataset.k);
};
// C is over, or was left. Everything goes into the character first, then it is shown
function finish(run = C) {
  if (!run || uEnded === run) return;
  if (run.map.down) {
    uEnded = run;
    HB.S.under = 1;
    uDownEnd(run);
    HB.S.under = 0;
    return;
  }
  if (run.map.practice) {
    uEnded = run;
    uPracticeEnd(run);
    return;
  }
  const M = run.map,
    left = !run.over || !!M.left,
    why = left ? [] : uTipsOf(run),
    ex = !left && run.over === 'won' && run.S.aim?.k === 'strip' ? run.S.aim.n - run.S.aim.need : 0, // crates past what the map asked, and what they paid (AIMS.pay)
    best0 = P0?.might;
  uEnded = run;
  // how near it was, before the map is put away
  const fell = !left && run.over !== 'won' && !run.S.away && !M.open ? Run.left(run) : null,
    by = run.S.by;
  const r = settle(h, run);
  h.failed = r.won || M.open ? null : M.id;
  music(r.won ? 'win' : 'lose');
  buzz(r.won ? 'good' : 'deny');
  changed();
  C = null;
  uJust = null;
  if (typeof uCoachHide === 'function') uCoachHide();
  if (r.opens.length) h.news = { from: r.lv.from, to: h.lvl, opens: r.opens };
  else delete h.news;
  const T = uPile(r),
    held = new Set([...run.S.got.filter(g => g.sh), ...(run.w.o?.hz || [])].filter(g => g.it).map(g => g.it.id)),
    plan = uLayPlan(r.items, held),
    /* the page where he decides has them in the same order, best first */ R = [...plan.big, ...plan.low];
  acts._r = { M, r };
  acts._fi = null;
  acts._fs = Object.fromEntries(R.map(it => [it.id, { st: 'keep', c: uTchange(it) }]));
  save(1);
  const lure1 = (k => (k && h.ledger.n.lure === 1 ? k : null))(Object.keys(r.lures || {})[0]);
  let first = 1,
    keepA = r.won && !M.open && typeof FRONT !== 'undefined' && FRONT.mayKeep();
  const bigs = uGains(r.opens).filter(uBigGain),
    top = n =>
      `<header><p class="k-lab">${M.open ? (r.won ? 'Home again' : left ? 'You left the fight' : 'You fell') : r.won ? 'Map cleared' : run.S.away ? 'He got away' : left ? 'You left the map' : 'You fell'}</p><h1>${esc(M.n)}</h1><p class="hf"><span>${r.turns} turn${r.turns === 1 ? '' : 's'}</span><span>${r.kills} beaten</span><span class="t-salt"><b class="k-num" id="ht">${num(n)}</b> salt</span></p>${fell ? `<p class="felt">${esc(uLeftT(fell, by))}</p>${uLeftB(fell)}` : ''}`;
  // the first page: the result, the bar filling, a level held up when there is one (moments.js), and then everything he brings home laid out under it. One button, and only then what to do with it
  acts._first = () => {
    const V = r.lv;
    sheet(
      `<div class="hw g1 ${r.won ? '' : 'lost'}" style="--bio:url(assets/bio/${M.bio}.webp)">${top(calm() ? r.salt : 0)}${uXpRow(V.from, clamp(V.x0, 0, 1))}</header>${bigs.length ? `<section class="grow" hidden aria-label="What opened">${bigs.map((o, i) => `<div class="opw" data-lv="${o.lv ?? 0}" style="--i:${i}">${uOpenedHtml(o)}</div>`).join('')}</section>` : ''}</div><div class="foot endr"><p class="hint" id="hnh">Tap to skip</p><button class="go sp" data-a="mnext" id="hnx" hidden>Next</button></div>`,
      `full uhaul grw ${r.won ? '' : 'lost'}`,
      1
    );
    if (!calm()) setTimeout(() => uCount($('ht'), r.salt), 700);
    // the map itself is the first thing he is given: its name lands as the water leaves it
    if (r.won && !M.open) setTimeout(() => $('sheet').classList.contains('grw') && ($('sheet').querySelector('.hw')?.classList.add('won1'), BEATS.land(3)), calm() ? 0 : 620);
    let laid = !(T.length + R.length + r.salt);
    const fit = () => {
        const S = $('sheet').querySelector('.hw');
        if (!S?.querySelector('.hbrt')) return;
        // all of it in view at once, on any screen
        for (const [k, c] of [[1], [0.85], [0.7], [0.7, 'c1'], [0.56, 'c1'], [0.42, 'c1'], [0.56, 'c1 c2'], [0.42, 'c1 c2']]) {
          S.style.setProperty('--hk', k);
          S.querySelector('.hbrt').className = S.querySelector('.hbrt').className.replace(/ c[12]/g, '') + (c ? ' ' + c : '');
          if (S.scrollHeight <= S.clientHeight + 1) break;
        }
      },
      next = () => {
        $('hnh')?.remove();
        const b = $('hnx');
        if (b) b.hidden = false;
        fit();
      },
      lay = () => {
        laid = true;
        const S = $('sheet').querySelector('.hw');
        if (!S) return;
        S.querySelector('.grow')?.remove();
        S.insertAdjacentHTML('beforeend', uLayHtml(plan, h.pick?.length && !uJust ? [{ k: 'rig', key: '', art: ['item/cur_radiant'], n: 'A rig to choose', c: 1, r: 2 }, ...T] : T, r.salt));
        if (!$('hnh')) $('hnx').insertAdjacentHTML('beforebegin', '<p class="hint" id="hnh">Tap to skip</p>');
        $('hnx').hidden = true;
        fit();
        uLayOut(plan, held, next);
      };
    // to the page where he decides, from wherever this one stands
    acts._go = () => $('sheet').classList.contains('grw') && acts._end();
    acts._loot = () => (laid ? acts._end() : lay());
    // a tap on the page puts everything down at once
    acts._hurry = () => {
      if (uGrw) return uGrw.skip();
      if (laid) uLaid?.hurry();
    };
    uGrow(r, cut => {
      if (!$('sheet').classList.contains('grw')) return;
      if (cut && bigs.length) {
        $('sheet').querySelector('.grow').hidden = false;
        return next();
      }
      acts.mnext();
    });
  };
  acts._end = () => {
    acts._loot = acts._go = null;
    const mv = first && !calm(),
      pickN = !!h.pick?.length && !uJust,
      post = !uShutT('post'),
      sets = post ? Object.keys(r.letters).map(id => ({ id, L: LETTER[id], have: h.letters[id] || 0, n: r.letters[id] })) : [],
      g = (GOAL.ensure(h), uGoal(h)) /* the harbour would find him the same chart a moment later, and then say another step */,
      trk = (n, a, b, art, cl = '', x = '') =>
        `<div class="set ${cl}" ${x}>${art}<span class="sp"><span class="sr"><b>${esc(n)}</b><em class="k-num">${a}</em></span><span class="k-track"><i style="width:${b}%"></i></span></span></div>`,
      /* a shore, a corner or the bell has a page of its own in the harbour (uRise), the way down its own sight: this is for the rest */ back = GOAL.big(r.rise).length ? '' : GOAL.back(r.rise),
      next = r.won || M.open || left || h.cardPick || h.tryC?.due ? null : uStraight?.(g), // straight back into a fight, and which
      rose = back ? `<p class="unt sea"><b>${esc(uCap1(back))}.</b></p>` : '',
      notes = r.notes.filter(n => !(/letter from/.test(n) && !post) && !(/Soundings/.test(n) && uShutT('sound'))),
      near = EG.nearly(h)
        .filter(n => !(n.go === 'letters' && (!post || sets.some(q => n.art === 'letter/' + q.id))))
        .slice(0, 3),
      small = uGains(r.opens).filter(o => !uBigGain(o));
    let fi = acts._fi;
    if (fi === 'rig' ? !pickN : !R[fi]) fi = R.length ? 0 : pickN ? 'rig' : null;
    acts._fi = fi;
    const it = R[fi],
      rows = R.length + (pickN ? 1 : 0) > 1;
    if (it) acts._fs[it.id].seen = 1;
    if (keepA && !pickN && !DB._kept) {
      DB._kept = 1;
      save();
    }
    sheet(
      `<div class="hw once ${r.won ? '' : 'lost'} st1" style="--bio:url(assets/bio/${M.bio}.webp)">${top(r.salt)}${uXpRow(h.lvl, clamp(h.xp / xpNeed(h.lvl), 0, 1))}${ex > 0 ? `<p class="exc"><b>${uPl(ex, 'crate')} more than asked:</b> ${Math.round(AIMS.K.strip.pay * ex * 100)}% more salt${ex > 1 ? `, ${uPl(Math.floor(ex / 2), CUR.graft.n)}` : ''}.</p>` : ''}${r.won ? '' : `<p class="keep">${M.open ? 'You keep what you took to a landing, and all of the experience.' : 'You keep what you picked up, and part of the salt and experience.'}</p>`}</header>${uTips(why.map(w => [w.s, w.go, w.t]))}
    ${T.length || rows ? `<div class="fsr">${rows ? uFstRow(R, fi, pickN) : ''}${T.length ? `<div class="spoils"><div class="bag">${T.map(t => uTile(t)).join('')}</div></div>` : ''}</div>` : ''}
    <div class="fnds">${it ? uFind(it) : R.length || pickN || T.length ? '' : '<p class="dim cen">Nothing to wear this time.</p>'}${fi === 'rig' ? `<section class="find"><header class="rgh"><span class="sp"><b>Choose a rig</b><small>It changes how one card lands. ${uShutT('skills') ? '' : 'You put it on in Skills.'}</small></span></header><div class="pick rigs">${h.pick.map(k => uRigBtn(k, 'gp')).join('')}</div></section>` : ''}</div>
    <div class="aft">${uJust ? `<div class="took">${uRigPic(uJust)}<div><b>${RIGS[uJust].n}</b><span class="dim">Waits for you in Skills</span></div></div>` : ''}${
      small.length
        ? `<section class="gsm" aria-label="To spend">${small
            .map(o => {
              const k = uOpGo(o);
              return uOpenedHtml(o, 'x', !pickN && k && !uShutT(k) ? k : '');
            })
            .join('')}</section>`
        : ''
    }${keepA && !pickN ? `<button class="bare k-line swr keepl" data-a="keepgo"><span>Keep ${esc(uName(h))} on every device<small>Saved in this browser only. An account is free.</small></span><i class="uarw" aria-hidden="true"></i></button>` : ''}${rose}${FOLK.after(r)}${notes.map(n => `<p class="unt">${esc(n)}</p>`).join('')}${lure1 ? `<p class="unt">${esc(`Your first lure: ${LURE[lure1].n}. ${LURE[lure1].d} ${uLureHow()}`)}</p>${uWhat('lure', 'What is a lure?')}` : ''}${r.rough ? uWhat('rough', 'What is a Rough mark?') : ''}${
      sets.length
        ? `<section class="sets">${sets
            .map(s => {
              const n = s.L.need,
                full = s.have >= n,
                t = v => Math.min(100, (v / n) * 100);
              return trk(
                `Letters from ${s.L.n.replace(/^The /, 'the ').split(',')[0]}`,
                !mv && full ? 'Ready' : `${Math.min(n, mv ? Math.max(0, s.have - s.n) : s.have)} of ${n}`,
                t(mv ? s.have - s.n : s.have),
                uPicL(['letter/' + s.id], ''),
                full ? 'full' : '',
                `data-id="${s.id}" data-to="${t(s.have)}" data-n="${full ? 'Ready' : `${s.have} of ${n}`}"`
              );
            })
            .join('')}</section>`
        : ''
    }${pickN || !uMightOn() || !g ? '' : `<p class="nxg"><small>Next</small>${esc(g.say)}</p>`}${pickN || !uMightOn() ? '' : `<div class="hlw">${uDrw('hl', 'Progress')}<section class="near">${near.map(n => trk(n.n, n.done && n.go === 'letters' ? 'Ready' : `${num(n.have)} of ${num(n.need)}`, Math.min(100, (n.have / n.need) * 100), n.art ? uPicL([n.art], '') : '')).join('')}</section></div>`}</div></div>
    <div class="foot endr">${it ? uFdo(it) : ''}${pickN ? (fi === 'rig' ? `<span class="rgtk">${uRgTake('gp')}</span>` : '<button class="go sp" data-a="fst" data-v="rig">Choose a rig</button>') : `${(r.won && r.first) || (h.st.maps < 3 && r.won) ? '' : `<button class="k-text" data-a="${next ? 'straight' : 'again'}"${next ? ` aria-label="${esc(`${next.say}: ${next.n}`)}"` : ''}>${next ? next.say : M.open ? 'Go out again' : r.won ? 'Run it again' : 'Try again'}</button>`}<button class="go sp" data-a="done">${h.cardPick ? 'Choose a card' : 'To the harbour'}</button>`}</div>`,
      `full uhaul ${r.won ? '' : 'lost'} ${uOpen('hl') ? 'more' : ''}`,
      1
    );
    if (first) {
      first = 0;
      if (mv) uSetsFill();
    }
  };
  F?.stop?.();
  if (r.won && !M.open) justDone = M.id;
  const keep = justDone;
  HB.S.under = 1; // the harbour is only drawn beneath the page: nothing arrives there yet
  town('atlas');
  HB.S.under = 0;
  justDone = keep;
  acts._first();
  queueMicrotask(uDrain); // after whoever called this has finished, because leaving for the title closes the haul again
}
// how near a fall was, in a sentence or two (Run.left), and what a boss had left as a bar
const uLeftT = (l, by) => {
    if (!l) return '';
    const some = (n, one, many) => (n === 1 ? one : `${SAYS.num(n)} ${many}`),
      low = s => s.replace(/^The /, 'the '),
      /* a monster of a kind is one of many, whoever has a name of his own is not */ kind = n => Object.values(FOES).some(f => !f.rival && f.n === n),
      one = l.one && (kind(l.one) ? 'the ' + l.one : low(l.one)),
      late = l.late ? `, and ${l.late} more ${l.late === 1 ? 'was' : 'were'} on the way` : '',
      same = l.boss && l.boss === by,
      who = !by || same ? '' : by === PROPS.keg.n ? 'A powder keg went off last.' : `${kind(by) ? (/^[AEIOU]/.test(by) ? 'An ' : 'A ') : ''}${by} struck last.`,
      how =
        l.k === 'strip' ? (l.aim >= l.of ? `${l.aim} crates were up, and ${l.of} were enough.` : `${l.aim} of ${l.of} crates were up.`)
        : l.k === 'hold' ? `The winch had turned ${l.aim} of ${l.of} times.`
        : l.boss ? (same ? `${l.boss} struck last, and had ${l.pc}% life left.` : `${l.boss} had ${l.pc}% life left.`)
        : one ? (late ? `${uCap1(one)} had ${l.pc}% life left${late}.` : `Only ${one} was left, with ${l.pc}% life.`)
        : l.n ? `${l.n} of them were still standing${late}.`
        : '',
      ahead = [l.more ? some(l.more, 'one more company', 'more companies') : '', l.end && low(l.end)].filter(Boolean).join(' and ');
    return [who, how, ahead && `Still ahead: ${ahead}.`].filter(Boolean).join(' ');
  },
  uLeftB = l => (l?.boss ? `<div class="felb" role="img" aria-label="${esc(l.boss)}, ${l.pc}% life left"><i style="width:${l.pc}%"></i></div>` : '');
// draws the same sheet again without losing its place
const uSameEnd = f => {
  const y = $('sheet').querySelector('.hw')?.scrollTop || 0,
    o = [...$('sheet').querySelectorAll('.find')].filter(e => e.querySelector('details[open]')).map(e => e.dataset.id);
  f();
  const e = $('sheet').querySelector('.hw');
  if (e) e.scrollTop = y;
  for (const id of o) $('sheet').querySelector(`.find[data-id="${id}"] details`)?.setAttribute('open', '');
};
$('sheet').addEventListener('click', e => {
  if ($('sheet').classList.contains('grw') && !e.target.closest('[data-a]')) acts._hurry?.();
});
acts.gp = k => {
  uSkip();
  acts._go?.();
  if (!takeRig(h, k)) return;
  uJust = k;
  uRgOn = null;
  BEATS.land(3);
  acts._fi = null;
  changed();
  save();
  uSameEnd(acts._end);
};
const uTownBehind = () => {
  const k = justDone;
  town();
  justDone = k;
}; // redraws the harbour under the haul
const takeGem = () => {
  uSkip();
  uFindsDone();
  delete h.news;
  save();
};
// the page was closed before a rig was chosen, so the choice waits
acts.gpick = k => {
  if (!takeRig(h, k)) return;
  uRgOn = null;
  sfx('boon');
  changed();
  save();
  shut();
  town();
  toast(RIGS[k].n + ' is in Skills');
};
// what the last map still owes you: a level that was not read, a rig
const uOwed = () => {
  if (h && h.news && !$('load').hidden) return setTimeout(uOwed, 300);
  if (h?.news) {
    const n = h.news;
    delete h.news;
    save();
    if (n.opens?.length && !$('town').hidden) return uLevelMoment({ from: n.from, to: clamp(n.to | 0, 1, GEAR.CAP), opens: n.opens }, uOwed);
  }
  if (h?.pick?.length && $('ov').hidden && !$('town').hidden)
    sheet(
      `<h2>Choose a rig</h2><p class="dim">From your last map. It changes how one card lands.</p><div class="pick rigs">${h.pick.map(k => uRigBtn(k, 'gpick')).join('')}</div><div class="foot"><span class="rgtk">${uRgTake('gpick')}</span></div>`,
      'cloth',
      1
    );
  else if (h?.tryC?.due && $('ov').hidden && !$('town').hidden) uTryAsk();
  else if (h?.cardPick && $('ov').hidden && !$('town').hidden) uCardPick();
  else if (FOLK.due() && uRoseDue()) FOLK.wait(); // the sea has the word on this visit. What they give stands on the Next line, and their window is lit
  else if (FOLK.due() && $('ov').hidden && !$('town').hidden) FOLK.gift(); // from somebody you brought home (folk.js)
};
// ---------- after the first map won and after the second: two cards, one to keep (engine.js dealCards). It waits in the save, so it is asked again until it is answered ----------
const uCpFace = (k, a, small) => {
  const x = GEAR.kit({ ...h, deck: [k], cards0: [...(h.cards0 || []), k] }),
    c = x.cards[k],
    t = uCardSay(x, k);
  return `<button class="kd bare t-${c.ty} ${small ? 'cp4' : 'cp2'}" data-a="${a}" data-v="${k}" aria-label="${esc(`${c.n}, ${uPl(c.cost, 'breath', 'breath')}. ${t}`)}"><span class="kart">${uPic(uCardArt(k), icon('cards'))}</span>${uCost(c)}<span class="kdb">${small ? '' : `<small>${U_TY[c.ty] || ''}</small>`}<b class="kdn">${esc(c.n)}</b><span class="kdt">${small ? '' : uTx(t)}</span></span></button>`;
};
function uCardPick() {
  sheet(
    `<div class="cpk"><header><h2>Choose a card</h2><p class="dim">It is yours to keep.${h.cp ? '' : ' After your next win you choose again.'}</p></header><div class="cpr">${h.cardPick.map(k => uCpFace(k, 'ctake')).join('')}</div></div>`,
    'full cpks',
    1
  );
}
acts.ctake = k => {
  const o = takeCard(h, k);
  if (!o) return;
  changed();
  save(1);
  if (o.in) {
    shut();
    town();
    toast(`${CARDS[k].n} is in your deck`);
    sfx('equip');
    return uOwed();
  }
  uCardFull(k);
};
// the deck is full: which card makes room
const uIsGuard = k => CARDS[k]?.ty === 'guard';
// Which makes room is his choice: at first the one least of what he wears and has taken goes with (lines on his things, rigs, places of the tree, other cards of the same place), among equals the same sort, then the last, and never his only Guard card. What goes out and what comes in is written out below, and after the next map he says which of the two stays (engine.js: tryCard, sayTry)
let uTryOut = null;
const uTryFirst = k => {
    const G = h.deck.filter(uIsGuard),
      L = h.deck.filter(d => uIsGuard(k) || G.length > 1 || !uIsGuard(d));
    const tied = d => Object.values(h.gear).filter(it => it && (it.l?.some(x => GEAR.PATCH[x]?.card === d) || GEAR.uOf(it).some(u => GEAR.NAMED[u]?.p?.[d]))).length + (h.rigs?.[d]?.length || 0) + (P0?.K.wk || []).filter(q => q.at && q.cd.includes(d)).length +
        [...h.deck, k].filter(x => x && x !== d && CLASSW[h.cls].some(w => WORKS[w].ok(FT.make(x)) && WORKS[w].ok(FT.make(d)))).length,
      few = Math.min(...L.map(tied)),
      F = L.filter(d => tied(d) === few);
    return F.findLast(d => CARDS[d].ty === CARDS[k].ty) || F.at(-1) || h.deck.at(-1);
  },
  uTryRow = (k, w) => {
    const x = GEAR.kit({ ...h, deck: [k], cards0: [...(h.cards0 || []), k] });
    return `<p><small>${w}</small><b>${esc(CARDS[k].n)}</b><span>${uTx(uCardSay(x, k))}</span></p>`;
  };
function uCardFull(k, out = uTryFirst(k)) {
  uTryOut = out;
  const none = !uIsGuard(k) && uIsGuard(out) && h.deck.filter(uIsGuard).length < 2;
  sheet(
    `<div class="cpk two2 try"><header><h2>${esc(CARDS[k].n)} is yours</h2><p class="dim">Try it on your next map. One card makes room, and after the map you choose which of the two stays.</p></header><div class="cpr r4">${h.deck.map(d => uCpFace(d, 'cout', 1).replace('data-v=', `aria-pressed="${d === out}" data-k="${k}" data-v=`)).join('')}</div><div class="cpt">${uTryRow(k, 'Comes in')}${uTryRow(out, 'Makes room')}${none ? '<p class="cwn">Your deck would have no Guard card.</p>' : ''}</div></div><div class="foot"><button class="sp" data-a="cput">Leave my deck as it is</button><button class="go sp" data-a="cput" data-k="${k}">Try it</button></div>`,
    'full cpks',
    1
  );
}
acts.cout = (out, el) => {
  sfx('ui');
  uCardFull(el.dataset.k, out);
  for (const e of document.querySelectorAll('.cpk.try .cp4')) e.style.animation = 'none';
};
acts.cput = (_, el) => {
  const k = el?.dataset?.k;
  if (k && tryCard(h, k, uTryOut)) {
    changed();
    save(1);
    BEATS.mine(2);
    toast(CARDS[k].n + ' comes along on your next map');
  }
  shut();
  town();
  uOwed();
};
// that map is over: which of the two stays
function uTryAsk() {
  const { k, out, n } = h.tryC;
  sheet(
    `<div class="cpk"><header><h2>Which one stays?</h2><p class="dim">${n ? `You played ${esc(CARDS[k].n)} ${n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'}.` : `You did not play ${esc(CARDS[k].n)} this time.`} Tap the card you want in your deck. ${uShutT('skills') ? 'The other one is still yours.' : 'The other one waits in Skills.'}</p></header><div class="cpr">${[k, out].map(q => uCpFace(q, 'ctry')).join('')}</div></div>`,
    'full cpks',
    1
  );
}
acts.ctry = k => {
  if (!sayTry(h, k)) return;
  changed();
  save(1);
  sfx('place');
  toast(CARDS[k].n + ' stays in your deck');
  shut();
  town();
  uOwed();
};
acts.done = () => {
  takeGem();
  shut();
  town('atlas');
  uOwed();
};
acts.again = () => {
  takeGem();
  shut();
  town('atlas');
  if (acts._r?.M.open) return HB.open('slip');
  if (typeof uAgain === 'function') uAgain(acts._r);
};
// from the page after a fall straight into the next fight: the chart its button names (uStraight, harbour.js)
acts.straight = () => {
  takeGem();
  shut();
  town('atlas');
  uStraight.go?.();
};
acts.nextm = () => {
  takeGem();
  shut();
  town('atlas');
};

// ---------- boot ----------
// Straight to a character and into the harbour: the way in for Continue and for a tap on a save slot. While the account is still being asked for newer progress it waits, for a few seconds at most
function uPlay(i = DB.cur) {
  const x = DB.heroes[i];
  if (!x) return boot2();
  if (uAcc()?.state === 'syncing' && !uPlay.w) {
    uPlay.w = 1;
    toast('Checking for newer progress');
    return Promise.race([ACC.ready, new Promise(r => setTimeout(r, 6000))]).then(() => {
      const j = DB.heroes.findIndex(q => q.hid === x.hid);
      uPlay(j < 0 ? DB.heroes.length : j);
      uPlay.w = 0;
    });
  }
  DB.cur = i;
  h = x;
  P0 = null;
  cache.clear();
  uBgOn = 0;
  $('start').hidden = true;
  changed();
  town('atlas');
  uBackground();
  // a fight that was on when the page was closed goes on where it stood
  if (h.pending) {
    let R0 = null;
    try {
      R0 = new Run(h, h.pending.map, h.pending);
      if (R0.over) R0 = null;
    } catch (e) {
      console.error(e);
    }
    if (R0) return mapGo(R0.map, uOutArt(R0.map), h.pending);
    h.pending = null;
    save();
  }
  uOwed();
}
function boot2() {
  SND = DB.snd !== false;
  MUS = DB.mus !== false;
  h = DB.heroes[DB.cur] || DB.heroes[(DB.cur = 0)] || null;
  P0 = null;
  cache.clear();
  $('town').hidden = true;
  $('start').hidden = true;
  if (!h) return startScreen();
  uPlay(DB.cur);
}
let rsT = 0,
  rsW = innerWidth,
  rsH = innerHeight;
addEventListener('resize', () => {
  clearTimeout(rsT);
  rsT = setTimeout(() => {
    if (innerWidth === rsW && Math.abs(innerHeight - rsH) < 90) return;
    rsW = innerWidth;
    rsH = innerHeight;
    if (C && !$('fight').hidden) return;
    if (!$('town').hidden && (tab === 'atlas' || tab === 'tree')) town();
  }, 120);
});
DB = uDrawer(uKey());
uBase();
// back at a tab that was left on its own: if another tab played on meanwhile, show what it left. Accounts do this through the server
document.addEventListener('visibilitychange', () => {
  if (document.hidden || C || uAcc()) return;
  if (uJoin() && $('town').hidden && typeof FRONT !== 'undefined') {
    if (FRONT.at() === 'title') FRONT.title();
    else if (FRONT.at() === 'salvors') acts.salvors();
  }
});
const uSendOff = () => {
  if (h) uAcc()?.push('hide');
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) uSendOff();
});
addEventListener('pagehide', uSendOff);
const uBoot = () => {
  try {
    uBase();
    boot2();
  } catch (e) {
    console.error(e);
    try {
      localStorage.setItem(uKey() + '.broken', localStorage.getItem(uKey()));
    } catch (x) {}
    DB = { heroes: [], cur: 0, snd: true, spd: 1, at: 0, seen: 0 };
    h = null;
    startScreen();
  }
  if (typeof tick === 'function') requestAnimationFrame(tick);
  if (typeof ACC !== 'undefined') ACC.start?.();
  {
    const c = h ? h.cls : null,
      first = [...(c ? [...U_TOWN, 'place/slipway', 'ui/portrait_' + c] : [...Object.keys(CLASSES).flatMap(k => ['ui/portrait_' + k, 'ui/sig_' + k])])];
    Promise.all([uVeil(first, 'Loading'), document.fonts?.ready]).then(() => {
      connect();
      setTimeout(uBackground, 300);
    });
  }
};
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', uBoot) : uBoot();
// ================= what you are given, held up: one stage for a find, a Named thing, a rig, a level and a great stone. How much is made of each: worth.js. Styles: prize.css =================
const uPrize = (() => {
  const X = { auto: 0 };
  let cur = null;
  const hush = () => typeof GUIDE !== 'undefined' && GUIDE.up() && GUIDE.hush(); /* a tip never lies over it */
  X.hush = hush;
  const strong = (it, all) => {
    if (it.h || (!all && !uMightOn())) return null;
    const c = uTchange(it),
      a = P0.might,
      b = Math.max(1, Math.round(GEAR.might({ ...h, gear: { ...h.gear, [c.slot]: it } }, c.K1) * 10) / 10);
    return b > a ? [a, b] : null;
  };
  X.strong = strong;
  // everything the stage says about an item. The figures are those he would have with it on, the same as on every other screen
  X.item = it => {
    const c = uTchange(it),
      up = strong(it),
      L = GEAR.lines(it, c.K1.s),
      own = c.cards.map(q => q.n),
      F = GEAR.uOf(it).map(u => GEAR.NAMED[u].say)[0];
    return {
      r: it.r,
      z: it.r > 3 ? 5 : it.r > 2 ? 4 : 3,
      it,
      art: itArt(it),
      ks: uArtList(it),
      kind: uKindSay(it) + (!it.h && !c.old ? '. You have none on' : ''),
      n: GEAR.itemName(it),
      up,
      lines: L,
      lose: c.lose,
      am: c.amounts,
      more: own.length ? `Changes ${uAnd(own.length > 3 ? [...own.slice(0, 2), `${own.length - 2} more cards`] : own)}` : '',
      say: F || ''
    };
  };
  // q: { r colour, z worth, art, kind, n, up: [a, b], lines, am, more, say, html }   o: { done, to() where it goes, go: 'Take it', alt: ['Keep it for later', f] }
  X.show = (q, o = {}) => {
    X.kill();
    hush();
    const done = () => o.done?.();
    if (X.auto || !q) return done();
    if (q.z === 5 && q.it) return (cur = { z: 5 }), uKept(q.it, () => ((cur = null), done()));
    const T = BEATS.T[q.z],
      still = calm(),
      sp = DB.spd > 2 ? 0.6 : DB.spd > 1 ? 0.8 : 1,
      e = document.createElement('div'),
      t = [],
      at = (f, s) => t.push(setTimeout(f, still ? 0 : s * 1000 * sp));
    e.id = 'prize';
    e.className = `z${q.z} r${q.r} ${still ? 'still' : ''} ${q.cl || ''}`;
    e.tabIndex = -1;
    e.setAttribute('role', 'dialog');
    e.setAttribute('aria-modal', 'true');
    e.setAttribute('aria-label', `${q.n}. ${q.kind || ''}`);
    e.style.setProperty('--pc', BEATS.HEX[q.r] || BEATS.HEX[2]);
    let i = 0;
    const li = s => `<div class="pzi" style="--i:${i++}">${s}</div>`,
      am = (q.am || []).map(a => `<span class="${a.b > a.a ? 'up' : 'dn'}">${a.n} <i>${a.a}</i> to <b>${a.b}</b></span>`).join('');
    const body = [
      ...(q.lines || []).map(l => li(`<p>${esc(l)}</p>`)),
      am ? li(`<p class="pzm">${am}</p>`) : '',
      q.lose?.length ? li(`<p class="pzx">You lose: ${esc(q.lose.join(' '))}</p>`) : '',
      q.more ? li(`<p class="pzd">${esc(q.more)}</p>`) : '',
      q.html ? li(q.html) : '',
      q.say ? li(`<p class="pzf">${esc(q.say)}</p>`) : ''
    ].join('');
    e.innerHTML = `<i class="pzv"></i><i class="pzg"></i><i class="pzr"></i><canvas aria-hidden="true"></canvas><div class="pzc"><span class="pza">${q.art}</span><div class="pzt"><small class="pzk">${q.it ? uTierTag(q.it, 1) + ' ' : ''}${esc((q.kind || '').replace(/, tier \d+/, ''))}</small><h2>${esc(q.n)}</h2>${q.up ? `<p class="pzs">Strength <i>${MIGHT.fmt(q.up[0])}</i> to <b>${MIGHT.fmt(q.up[1])}</b></p>` : ''}${body}</div></div><div class="pzb" ${o.auto ? 'hidden' : ''}>${o.alt ? `<button data-a="pzalt">${esc(o.alt[0])}</button>` : ''}<button class="go" data-a="pztake">${esc(o.go || 'Take it')}</button></div>`;
    document.body.append(e);
    fit(e);
    e.focus({ preventScroll: true });
    const me = (cur = { e, t, z: q.z, st: 0, o, done, still });
    // it lands: light, weight, and only now what it is
    me.land = () => {
      if (me.st) return;
      me.st = 1;
      e.classList.add('s2');
      BEATS.land(q.z);
      if (!still) sparks(e, q.z);
      const g = T.lines,
        n = i;
      at(() => e.classList.add('s3'), 0.22);
      at(() => q.up && !still && uCount(e.querySelector('.pzs b'), q.up[1], q.up[0], 620, MIGHT.fmt), 0.5);
      at(() => {
        e.classList.add('s4');
        me.st = 2;
        me.t0 = performance.now();
        if (o.auto) t.push(setTimeout(() => leave(), T.held * 1000 * sp));
        else e.querySelector('.go')?.focus({ preventScroll: true });
      }, 0.75 + g * n);
    };
    e.style.setProperty('--g', T.lines * sp + 's');
    requestAnimationFrame(() => e.classList.add('s1'));
    BEATS.gather(q.z);
    if (q.z > 3 && !still) {
      at(BEATS.beat, 0.35);
      at(BEATS.beat, 0.95);
    }
    at(me.land, T.gather);
    // a tap before the end brings the rest at once, and never takes it: whoever was tapping in a fight does not lose the moment
    e.onclick = x => {
      if (x.target.closest('[data-a]')) return;
      x.stopPropagation();
      if (o.auto && me.st > 1) return leave();
      X.rush();
    };
    e.onkeydown = x => {
      if (!['Enter', ' ', 'Escape'].includes(x.key)) return;
      if (x.target.closest?.('.wkb')) return;
      x.preventDefault();
      x.stopPropagation();
      if (me.st < 2) X.rush();
      else if (x.target.closest?.('[data-a=pzalt]')) acts.pzalt();
      else acts.pztake();
    };
  };
  // all of it is in view at once: the picture gives way, never the words
  const fit = e => {
    e.classList.add('meas');
    fits(e, e.querySelector('.pzt'));
    e.classList.remove('meas');
  };
  const fits = (e, w) => {
    for (const [s, y, c] of [[1, 34], [0.88, 31], [0.76, 28], [0.76, 27, 'long'], [0.64, 23, 'long'], [0.52, 19, 'long'], [0.46, 16, 'tiny']]) {
      e.classList.toggle('long', !!c);
      e.classList.toggle('tiny', c === 'tiny');
      e.style.setProperty('--fs', s);
      e.style.setProperty('--cy', y);
      if (w.scrollHeight <= w.clientHeight + 1) return;
    }
  };
  addEventListener('resize', () => cur?.e && fit(cur.e));
  X.rush = () => {
    const c = cur;
    if (!c?.e || c.st > 1) return;
    c.t.forEach(clearTimeout);
    if (!c.st) c.land();
    c.t.forEach(clearTimeout);
    c.e.classList.add('s3', 's4', 'fast');
    c.st = 2;
    c.t0 = performance.now();
    if (c.o.auto) c.t.push(setTimeout(() => leave(), 900));
  };
  X.up = () => !!cur;
  X.kill = () => {
    const c = cur;
    cur = null;
    if (!c) return;
    c.t?.forEach(clearTimeout);
    c.e?.remove();
    if (c.z === 5) $('keptm')?.remove();
  };
  // it goes to where it belongs, and that place answers
  const leave = f => {
    const c = cur;
    if (!c?.e || c.st < 2 || performance.now() - c.t0 < 260) return;
    cur = null;
    const a = c.e.querySelector('.pza'),
      to = c.o.to?.(),
      end = () => {
        BEATS.mine(c.z);
        if (to) {
          to.classList.remove('hit1');
          void to.offsetWidth;
          to.classList.add('hit1');
        }
        (f || c.done)();
        if (f) c.done();
      };
    c.e.inert = true;
    c.e.classList.add('off');
    const R = to?.getBoundingClientRect(),
      r = a.getBoundingClientRect();
    if (!c.still && R?.width && r.width) {
      const g = a.cloneNode(true);
      g.className = 'pza pzfly';
      Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      document.body.append(g);
      const dx = R.left + R.width / 2 - r.left - r.width / 2,
        dy = R.top + R.height / 2 - r.top - r.height / 2,
        s = Math.max(0.1, (R.width * 0.8) / r.width);
      g.animate([{ transform: 'none' }, { transform: 'scale(1.08)', offset: 0.22 }, { transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: 0.9 }], { duration: 460, easing: 'cubic-bezier(.45,0,.75,.4)', fill: 'both' });
      setTimeout(() => {
        g.remove();
        end();
      }, 460);
    } else setTimeout(end, c.still ? 0 : 160);
    setTimeout(() => c.e.remove(), c.still ? 0 : 260);
  };
  acts.pztake = () => leave();
  acts.pzalt = () => leave(cur?.o.alt?.[1]);
  // a burst when it lands, then a few embers rising for as long as it hangs there
  function sparks(e, z) {
    const cv = e.querySelector('canvas'),
      x = cv.getContext('2d'),
      d = Math.min(2, devicePixelRatio || 1),
      W = innerWidth,
      H = innerHeight,
      r = e.querySelector('.pza').getBoundingClientRect(),
      X0 = r.left + r.width / 2,
      Y0 = r.top + r.height / 2,
      col = getComputedStyle(e).getPropertyValue('--pc'),
      P = [],
      put = (k, v) => {
        const a = Math.random() * 6.283,
          s = v * (0.35 + Math.random() * 0.65);
        P.push({ x: X0 + Math.cos(a) * r.width * 0.2, y: Y0 + Math.sin(a) * r.height * 0.2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (k ? 0 : 60), l: k ? 1.6 + Math.random() * 1.6 : 0.6 + Math.random() * 0.8, t: 0, k, r: k ? 1.1 + Math.random() * 1.3 : 1.2 + Math.random() * 1.8 });
      };
    cv.width = W * d;
    cv.height = H * d;
    for (let i = 0; i < 18 + z * 14; i++) put(0, 260 + z * 110);
    let last = performance.now(),
      due = 0;
    const go = now => {
      if (!e.isConnected || e.classList.contains('off')) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      due += dt * (z > 3 ? 11 : 6);
      while (due > 1) {
        due--;
        put(1, 26);
      }
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, W, H);
      x.strokeStyle = x.fillStyle = col;
      x.lineCap = 'round';
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        p.t += dt;
        if (p.t > p.l) {
          P.splice(i, 1);
          continue;
        }
        const q = Math.pow(p.k ? 0.6 : 0.06, dt);
        p.vx *= q;
        p.vy = p.vy * q + (p.k ? -26 : 150) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        x.globalAlpha = (1 - p.t / p.l) * (p.k ? 0.55 * Math.min(1, p.t * 4) : 1);
        if (p.k) {
          x.beginPath();
          x.arc(p.x, p.y, p.r, 0, 7);
          x.fill();
        } else {
          x.lineWidth = p.r;
          x.beginPath();
          x.moveTo(p.x, p.y);
          x.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
          x.stroke();
        }
      }
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }
  return X;
})();

// ================= the pack: what this trip has given you so far, and your gear, cards and tree as they are now. It opens at any moment of a fight, which stands still behind it, and changes nothing =================
const uPack = (() => {
  const X = {};
  let page = 'found',
    saw = '',
    at = 0,
    N = -1;
  const things = R => [...(R.w.o?.hz || []), ...(R.way?.bag || []).map(z => ({ k: 'deep', z })), ...R.S.got.filter(g => g.k !== 'salt' && !g.hz)],
    salt = R => R.S.got.reduce((a, g) => a + (g.k === 'salt' ? g.n : 0), 0);
  X.things = things;
  X.salt = salt;
  // what a thing is to HIM: does it beat what he wears there, and whatever this trip has already given him for the same place? up, by how much (a to b, or null), and the few words the slim line has for it
  const wearer = () => (h.hand && HIRES[h.hand] ? HIRES[h.hand].n.split(' ')[0] : h.cls === 'binder' ? 'your dead' : ''),
    lower = s => s.replace(/^./, c => c.toLowerCase());
  X.rank = (R, w) => {
    if (w.k === 'rig') return { up: 1, tiny: 'A rig', say: w.r ? 'A rig for one of your cards' : 'You choose it at home' };
    if (w.k !== 'item') return { up: 0, say: w.k === 'ember' ? 'For your gear' : w.k === 'chart' && w.c ? `A chart, tier ${w.c.t}` : '' };
    const it = w.it,
      c = uTchange(it),
      L = (R?.S.got || []).slice(0, R ? R.S.got.indexOf(w) : 0).filter(g => g.k === 'item' && g.it.id !== it.id && uTchange(g.it).slot === c.slot),
      kind = U_KN[GEAR.kind(it)].replace(/ for your hired hand/, '');
    if (it.h) {
      const who = wearer(),
        up = !!who && OPEN.good(it) > Math.max(...[c.old, ...L.map(g => g.it)].map(q => (q ? OPEN.good(q) : 0)));
      return { up: +up, who, tiny: up ? `For ${who}` : 'No better', say: up ? `Better for ${who}` : `${kind}${who ? ` for ${who}` : ''}` };
    }
    const s = uPrize.strong(it, 1),
      m = s?.[1] || 0,
      up = it.r > 2 || (m > Math.max(0, ...L.map(g => uPrize.strong(g.it, 1)?.[1] || 0)) && !!m) || (!c.old && !L.length);
    return { up: +up, ab: s, tiny: s && up && uMightOn() ? `${MIGHT.fmt(s[0])} to ${MIGHT.fmt(s[1])}` : up ? 'Better' : 'No better', say: s && up && uMightOn() ? `Strength ${MIGHT.fmt(s[0])} to ${MIGHT.fmt(s[1])}` : !c.old && up ? `Your first ${lower(kind)}` : up ? 'Better than what you wear' : 'No better than yours' };
  };
  // ---------- the slim line: out of the pack, along the top, for what has just gone in. Several in a row stand in it together. It lies in the header, where nobody stands and nothing is written on the board; what it covers there comes back when it goes. A finger goes through it ----------
  let row = [],
    gone = 0;
  const put = E => {
    let e = E.f.querySelector('.g-got');
    if (!e) {
      e = document.createElement('div');
      e.className = 'g-got';
      e.setAttribute('role', 'status');
      E.f.append(e);
    }
    const best = row.reduce((a, b) => (b.v >= a.v ? b : a)),
      short = E.f.classList.contains('g-short'), /* a phone on its side has room for one picture and two or three words */
      most = short ? 1 : innerWidth < 480 ? 3 : 5,
      L = row.slice(-most),
      more = row.length - L.length; /* those there is no room for are a number */
    e.innerHTML = `<span class="gtx ${best.up ? 'up' : ''} r${best.r}">${short ? `<b>${esc(best.tiny || best.s)}</b>` : `<b>${esc(best.s)}</b><small><em>${esc(best.sub)}</em></small>`}</span><span class="gti">${more ? `<u>+${more}</u>` : ''}${L.map((q, i) => `<span class="it r${q.r} ${q.up ? 'up' : ''} ${q === row[row.length - 1] ? 'in' : ''}" style="z-index:${i}">${q.pic}</span>`).join('')}</span>`;
    e.classList.toggle('up', !!best.up);
    e.classList.remove('off');
    // from the pack to the left, as far as it needs. Only if there is no room does it cover what stands there
    const o = E.f.getBoundingClientRect(),
      k = E.pack.getBoundingClientRect(),
      m = E.menu.getBoundingClientRect(),
      top = E.f.querySelector('.g-top'),
      T = top.getBoundingClientRect(),
      room = k.left - m.right - 6,
      from = room < 190 ? T.left : m.right + 4;
    Object.assign(e.style, { top: T.top - o.top + 'px', height: T.height + 'px', right: o.right - k.left + 'px', maxWidth: Math.min(430, k.left - from) + 'px' });
    const x = o.left + e.offsetLeft; /* where it will lie: it is still sliding in */
    for (const q of [E.menu, E.name, E.cmd, E.way]) {
      const r = q.getBoundingClientRect(),
        in_ = q === E.name ? Math.max(r.left, ...[...q.children].map(c => c.getBoundingClientRect().right)) : q === E.cmd ? Math.max(r.left, ...[...q.children].map(c => c.getBoundingClientRect().right)) : r.right;
      q.classList.toggle('g-und', r.width > 0 && in_ > x + 2);
    }
    clearTimeout(gone);
    gone = setTimeout(X.hush, BEATS.LINE[row.some(q => q.up) ? 1 : 0] * 1000);
  };
  X.hush = () => {
    clearTimeout(gone);
    row = [];
    const e = document.querySelector('#fight .g-got');
    for (const q of document.querySelectorAll('#fight .g-und')) q.classList.remove('g-und');
    if (!e || e.classList.contains('off')) return;
    e.classList.add('off');
    setTimeout(() => e.classList.contains('off') && e.remove(), 260);
  };
  X.tell = (e, E) => {
    row.push({ s: e.s, sub: e.sub, tiny: e.tiny, r: e.what.k === 'item' ? e.what.it.r : e.r, up: e.up, v: (e.up ? 100 : 0) + (e.what.k === 'item' ? 10 + (e.what.it.h ? 0 : 5) : 0) + e.r, pic: e.what.k === 'item' ? itArt(e.what.it) : uPicL(e.ks, icon('gem')) });
    put(E);
  };
  // a level reached at a landing: said where everything else he has got is said. What it opened is held up at the end of the trip
  X.level = (R, from, E) => {
    const L = uGains(R.w.o?.tot?.opens).filter(uBigGain);
    row.push({ s: `Level ${h.lvl}`, sub: L.length ? 'You see what it opened when you are home' : 'You are stronger now', r: 2, up: 1, v: 999, pic: `<i class="glv">${h.lvl}</i>` });
    BEATS.pack(1);
    put(E);
  };
  // the button in the header of the fight: how many things there are in it. air: found, and not there yet
  X.badge = (R, b, air = 0) => {
    const n = things(R).length + (salt(R) ? 1 : 0),
      c = Math.max(0, things(R).length - air),
      seen = !!(h.st?.maps || n);
    b.hidden = !seen;
    if (N === c + '.' + b.dataset.k) return;
    b.dataset.k = 1;
    N = c + '.1';
    b.innerHTML = `${uSvg('M5 9.500h14l1 10.500H4zM8.500 9.500V7.500a3.500 3.500 0 0 1 7 0v2M4.600 14h5.400M14 14h5.400M10 12.500h4v3.500h-4z')}${c ? `<b>${c}</b>` : ''}`;
    b.setAttribute('aria-label', c ? `Your pack, ${c} found on this trip` : 'Your pack');
  };
  const told = g => (g.k === 'deep' ? { s: DOWN.PRIZES[g.z.id].n, sub: DOWN.PRIZES[g.z.id].d, r: 3, pic: uZPic(g.z.id) } : g.k === 'item' ? { s: GEAR.itemName(g.it), r: g.it.r, pic: itArt(g.it) + uTierTag(g.it) } : (q => ({ ...q, pic: uPicL(q.ks, icon('gem')) }))(FIGHT.lootT(g)));
  // what becomes of it. Only what is sure is said
  const fate = R => {
    const M = R.map;
    if (M.open) {
      const n = R.S.got.slice(R.w.o.bank).filter(g => g.k !== 'salt').length;
      return n ? `<b class="wrn">${n} ${n > 1 ? 'are' : 'is'} safe only once you reach a landing.</b> Fall before that and ${n > 1 ? 'they are' : 'it is'} lost.` : 'All of it is safe.';
    }
    if (M.down) return R.way.bag.length ? '<b class="wrn">Take it up by the rope at a landing and it is yours.</b> Fall, and the bag is lost.' : 'What you win at a landing goes in here.';
    const w = Math.round(GEAR.salt(M.tier, R.dn, h.lvl) * (M.pay ?? 1));
    return `It is yours whatever happens, even if you fall. Win this map for <b>${num(w)} more salt</b>, experience and a new chart.`;
  };
  const found = R => {
    const on_ = it => Object.values({ ...h.gear, ...h.hgear }).some(x => x && x.id === it.id),
      L = things(R)
        .map((g, i) => {
          const it = g.k === 'item' && g.it,
            s = it && !it.h && !on_(it) ? uPrize.strong(it, 1) : null,
            old = it && uTchange(it).old;
          /* v: how much better than what he wears. His own first, by strength, then what is better for whom he has hired */
          return { g, i, q: told(g), v: !it || on_(it) ? 0 : it.h ? (wearer() && uHandUp(it, old) ? 0.0001 * OPEN.good(it) : 0) : s ? s[1] - s[0] : old ? 0 : 0.01 };
        })
        .sort((a, b) => b.v - a.v || (b.g.k === 'item') - (a.g.k === 'item') || b.q.r - a.q.r || b.i - a.i),
      s = salt(R),
      c = L[at] || L[0];
    at = Math.max(0, L.indexOf(c));
    const it = c?.g.k === 'item' && c.g.it,
      on = it && Object.values({ ...h.gear, ...h.hgear }).some(x => x && x.id === it.id),
      up = it && !on && uPrize.strong(it);
    return `<div class="pkf"><header><h2>Found so far</h2><p class="pks"><b class="k-num">${num(s)}</b> salt</p><p class="pkw">${fate(R)}</p></header>${
      L.length
        ? `<div class="pkl">${L.map((x, i) => `${x.v && !i ? '<h3>Better than what is worn now</h3>' : !x.v && i && L[i - 1].v ? '<h3>Everything else</h3>' : ''}<button class="bare pki r${x.q.r}" data-a="pkat" data-v="${i}" aria-pressed="${i === at}"><span class="it r${x.q.r}">${x.q.pic}${x.g.n > 1 ? `<b class="n k-num">${x.g.n}</b>` : ''}</span><em>${esc(x.q.s)}</em></button>`).join('')}</div>
      <section class="pkd find"><header><span class="sp"><b class="nmx r${c.q.r}">${esc(c.q.s)}</b>${it ? `<small>${uKindH(it)}</small>${on ? '<small>You are wearing it</small>' : uTchange(it).old ? `<small>In place of ${esc(GEAR.itemName(uTchange(it).old))}</small>` : ''}` : ''}</span>${up ? `<p class="pzs">Strength <i>${MIGHT.fmt(up[0])}</i> to <b>${MIGHT.fmt(up[1])}</b></p>` : ''}</header>${on ? GEAR.lines(it, P0.K.s).map(l => `<p>${esc(l)}</p>`).join('') : it ? uChgHtml(uTchange(it), it) : `<p>${esc(c.q.sub || '')}</p>`}</section>`
        : `<div class="pk0">${uSvg('M5 9.500h14l1 10.500H4zM8.500 9.500V7.500a3.500 3.500 0 0 1 7 0v2')}<p>${s ? 'Only salt so far.' : 'Nothing yet.'} Chests, captains and the boss have the rest.</p></div>`
    }</div>`;
  };
  // the buttons of the town's own pages, made to tell and not to change
  const mute = s => s.replace(/data-a="(item|slot0|cardo)"/g, (_, k) => `data-a="pk${k}"`).replace(/data-g="[^"]*"/g, ''),
    withK = (R, f) => {
      const p = P0;
      P0 = { ...p, K: R.K };
      try {
        return f();
      } finally {
        P0 = p;
      }
    }; // the figures of this map, with whatever its dangers do to you
  const town = R => (R.map.open && R.quiet ? '<button data-a="pktown">Change things in town</button>' : '<p class="pkn">You can change this when you are home.</p>');
  const gear = R =>
    withK(R, () => {
      const H = Object.keys(h.hgear).some(s => h.hgear[s]),
        w = h.hand && HIRES[h.hand] ? HIRES[h.hand].n.split(' ')[0] : h.cls === 'binder' ? 'Your dead' : 'Your hired hand';
      return mute(
        `<div class="pkg"><div class="doll">${Object.keys(GEAR.SLOT)
          .map(s => uSlotB(s, h.gear))
          .join('')}</div><div class="pka">${uAmts(uFacts())}${H ? `<h3>${esc(w)}</h3><div class="pkh">${['hweapon', 'hcoat', 'hcharm'].map(s => uSlotB(s, h.hgear)).join('')}</div>` : ''}${town(R)}</div></div>`
      ).replace(/<button class="bare am-(\w+)" data-a="amt" data-v="\w+">([\s\S]*?)<\/button>/g, '<div class="am0 am-$1">$2</div>');
    });
  const skills = R => withK(R, () => mute(`<div class="skp"><div class="kds">${uDeckIds().map((id, i) => uKard(id, i)).join('')}</div>${town(R)}</div>`));
  // said once, when the first thing has gone in
  X.tip = () => {
    const L = PAGES().slice(1).map(p => ({ gear: 'what you wear', skills: 'your cards', tree: 'your tree' })[p[0]]);
    return `<b>It is in your pack</b>, at the top. Tap it at any time to see what you have found${L.length ? `, and ${uAnd(L)}` : ''}.`;
  };
  const PAGES = () => [['found', 'Found'], ...[['gear', 'Gear'], ['skills', 'Skills'], ['tree', 'Tree']].filter(([k]) => !uShutT(k))];
  const draw = () => {
    const R = C,
      e = $('pack');
    if (!e || !R) return X.shut();
    const L = PAGES();
    if (!L.some(p => p[0] === page)) page = 'found';
    e.dataset.p = page;
    e.innerHTML = `<header class="pkt"><div class="k-tabs">${L.map(([k, n]) => `<button data-a="pktab" data-v="${k}" aria-pressed="${k === page}">${n}</button>`).join('')}</div><button class="go" data-a="pkx">Back</button></header><div class="pkb"></div>`;
    const b = e.querySelector('.pkb');
    if (page === 'tree') UT.peek(b);
    else b.innerHTML = page === 'found' ? found(R) : page === 'gear' ? gear(R) : skills(R);
  };
  X.open = p => {
    if (!C || C.over || uPrize.up()) return;
    const now = things(C).length + '.' + C.seed;
    page = p || (now !== saw && things(C).length ? 'found' : page); /* something new is what he came for */
    saw = now;
    at = 0;
    if (!$('pack')) {
      const e = document.createElement('div');
      e.id = 'pack';
      e.tabIndex = -1;
      e.setAttribute('role', 'dialog');
      e.setAttribute('aria-modal', 'true');
      e.setAttribute('aria-label', 'Your pack');
      document.body.append(e);
      e.focus({ preventScroll: true });
    }
    uPrize.hush();
    if (F) F.nap = 1;
    sfx('open');
    draw();
  };
  X.shut = () => {
    const e = $('pack');
    if (F) F.nap = 0;
    if (!e) return;
    if (!$('ov').hidden) shut();
    UT.peek?.(null);
    e.remove();
  };
  X.up = () => !!$('pack');
  acts.pkx = () => {
    X.shut();
    sfx('close');
  };
  acts.pktab = k => {
    page = k;
    at = 0;
    sfx('tab');
    draw();
  };
  acts.pkat = i => {
    at = +i;
    sfx('tab');
    const y = document.querySelector('#pack .pkf')?.scrollTop || 0;
    draw();
    const e = document.querySelector('#pack .pkf');
    if (e) e.scrollTop = y;
  };
  acts.pktown = () => {
    const k = page;
    X.shut();
    uShr.town(k);
  };
  acts.pkitem = id => {
    const it = uFindIt(id);
    if (!it) return;
    iS = { id: it.id, s: uTworn(it), e: null, sure: 0 };
    withK(C, () => sheet(`${uItemHead(it)}${uEpi(it)}`, 'itx r' + it.r));
  };
  acts.pkslot0 = s => sheet(`<h2>${uSlotN(s)}</h2><p class="say0">Nothing is worn here.</p>`, 'amx');
  acts.pkcardo = i =>
    withK(C, () => {
      const id = uDeckIds()[+i],
        c = P0.K.cards[id],
        L = uRigsOn(id).filter(Boolean);
      sheet(
        `<div class="cxh">${uWikiB('card', id, c.n)}<div class="kd face1 t-${c.ty}"><span class="kart">${uPic(uCardArt(id), icon('cards'))}</span>${uCost(c)}</div><div class="cxt"><h2>${esc(c.n)}</h2><p class="cxk">${U_TY[c.ty] || ''}. ${c.cost ? uPl(c.cost, 'breath', 'breath') : 'Costs nothing'}. ${uPl(uCopies(id), 'copy', 'copies')}.</p><p class="cxw">${uKwN(uCardSay(P0.K, id))}</p>${L.map(k => `<p class="cxr">${uBrass(k, 'sm')}<span><b>${RIGS[k].n}.</b> ${RIGS[k].d}</span></p>`).join('')}${uMarks(id).map(m => `<p class="cxr it2">${m.it ? `<span class="mk1">${itArt(m.it)}</span>` : `<span class="mk1">${icon('star')}</span>`}<span><b>${esc(m.n || GEAR.itemName(m.it))}:</b> ${esc(m.d)}</span></p>`).join('')}</div></div>`,
        'cdx'
      );
    });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !X.up() || !$('ov').hidden) return;
    e.stopPropagation();
    acts.pkx();
  });
  return X;
})();
// ================= 11.0: somebody in danger, the person on the screen; and what a leader has on him =================
// people.js decides and has every word. battle.js (studio/fx/src/6_soul.js) draws them. This is what lies between: c.js, d.js, first.js and harbour.js each call one function of FOLK where they come past it.
// Two tasks of one kind, both about wanting something you can see: the person you may reach, the thing you may win.
const FOLK = (() => {
  const X = {},
    // what each of them holds on to, as people.js says it in words: pictures prop/soul_<place>_<f|m|0>.webp
    AT = { hetty: 'roof', joseph: 'cart', elsie: 'pew', walter: 'mast', bridie: 'post', miriam: 'cart', fergus: 'roof', nora: 'shop', gwen: 'boat', isaac: 'sill', maud: 'stair', percy: 'piano', cora: 'bus', luke: 'angel', edmund: 'hives', hugh: 'mast', phoebe: 'bed', sarah: 'tree', tobias: 'cask', ines: 'boat', george: 'post', rosa: 'box', samuel: 'mast', alice: 'books' },
    sex = p => (p.g === 'him' ? 'm' : 'f'),
    pic = p => `prop/soul_${AT[p.id]}_${sex(p)}`,
    short = n => (/^Dr /.test(n) ? n.replace(/ \S+/, '') : n.split(' ')[0]),
    has = () => typeof PEOPLE !== 'undefined';
  // harbour.js asks the list for somebody by name
  if (has()) for (const p of PEOPLE.list) PEOPLE.list[p.id] = p;

  // ---------- the fight ----------
  const of = s => {
    const p = s && has() && PEOPLE.by[s.id];
    return p ? { id: s.id, n: p.n, y: s.y, c: s.c, t: s.t, st: s.st, art: AT[s.id], sex: sex(p) } : null;
  };
  X.soul = C => of(C.S.soul);
  X.wear = u => (u.side === 'foe' && u.wears ? { ks: uArtList(u.wears), r: u.wears.r } : null);
  // the pictures this map will need, before they are needed
  X.scene = C => {
    const s = C.w.soul || C.S.soul,
      p = s && has() && PEOPLE.by[s.id];
    if (p) for (const k of [pic(p), `prop/soul_${AT[p.id]}_0`, 'prop/soul_up_' + sex(p), 'prop/soul_lamp', 'prop/soul_lamp_off']) ART.get(k);
    for (const P of C.w.packs) for (const m of P.mem) if (m.wears) for (const k of uArtList(m.wears)) ART.get(k);
  };
  // an event on its way to the picture
  X.ev = (e, R) => {
    if (e.t !== 'soul') return;
    const p = PEOPLE.by[e.id];
    Object.assign(e, { o: of({ ...R.S.soul, id: e.id, y: e.y, c: e.c }), say: p.call, line: e.st === 'safe' ? `${p.n} is up the rope` : `${p.n} went under` });
    if (e.st === 'lost')
      e.hush = () => {
        music('none');
        setTimeout(() => R === C && !R.over && music('map', { bio: R.map.look ?? R.map.bio ?? 0, boss: R.map.bossN ?? 0 }), 3200);
      };
  };
  // what the picture is told each time it is painted: the squares beside them, and the name of one you lost
  X.paint = (I, C) => {
    const S = C.S,
      s = S.soul;
    // the first prize anybody wears is pointed at, once a character, until the fight for it begins
    const w = S.quiet && typeof GUIDE !== 'undefined' && h && S.foes.find(e => e.wears && e.hp > 0 && FT.on(S, e.y, e.c)),
      d = w && GUIDE.st().d;
    if (w && (!d.prize || X.told === C)) {
      d.prize = 1;
      X.told = C;
      if (!FIGHT.A.sel && !GUIDE.up()) I.prize = { id: w.id, s: 'This one has what you will win. Tap it.' };
    }
    if (!has()) return;
    if (s?.st === 'wait' && !S.quiet) I.near = FT.box(S, s.y, s.c, 1).filter(([y, c]) => (y !== s.y || c !== s.c) && FT.on(S, y, c) && !FT.wall(S, y, c) && !FT.wet(S, y, c));
    const g = PEOPLE.ghost(S);
    if (g) I.tag = { id: g.e, n: g.n, say: S.foes.find(e => e.id === g.e)?.slp ? '' : g.say };
  };
  // under the board. In danger: who, how long, what to do
  X.line = C => {
    const s = has() && PEOPLE.say(C.S, C.S.quiet ? null : C.ahead());
    if (!s || (s.st !== 'wait' && s.st !== 'far')) return '';
    const p = PEOPLE.by[C.S.soul?.id];
    if (s.st === 'far') return `<p class="do g-soul"><b>${esc(s.t)}.</b> ${esc(s.sub)}</p>`;
    return `<p class="do g-soul${s.now ? ' now' : ''}"><i class="g-lps" aria-hidden="true">${[0, 1, 2].map(i => `<img src="assets/prop/soul_lamp${i < s.left ? '' : '_off'}.webp" alt="">`).join('')}</i>${/^Safe/.test(s.sub) ? `<b>${esc(p.n)}</b>: ${esc(s.sub.replace(/^S/, 's'))}` : s.left === 1 ? `<b>Last turn for ${esc(p.n)}.</b> Stand next to ${p.g}.` : `<b>${esc(p.n)}</b><span class="wh">, ${esc(p.where)}</span>. Stand next to ${p.g}.`}</p>`;
  };
  // the square a finger is on: somebody clings to something there
  X.sq = q => {
    const s = C.S.soul;
    if (s?.st !== 'wait' || s.y !== q.y || s.c !== q.c) return '';
    const p = PEOPLE.by[s.id];
    return `<h3>${esc(p.n)}<small>${esc(p.job)}</small></h3><p class="do"><u>Stand on one of the lit squares next to ${p.g}</u>, or beat all of them first.</p>`;
  };
  X.walk = (N, t) => {
    if (C.S.soul?.st === 'wait' && N.soul?.st === 'safe') t.unshift(`Saves ${short(N.soul.n)}`);
  };
  // of a card's new text only the sentences that are not in the old one
  const news = (a, b) => {
    const A = a.match(/[^.]+\.?/g) || [],
      B = b.match(/[^.]+\.?/g) || [];
    return B.map((s, i) => (A.includes(s) ? '' : A.length === B.length ? uTdiff(A[i].trim(), s.trim()) : `<b class="up">${esc(s.trim())}</b>`))
      .filter(Boolean)
      .join(' ') || (g => (g ? `<b class="dn">without \u201c${esc(g)}\u201d</b>` : ''))(A.map(s => s.trim()).filter(s => !B.some(b => b.trim() === s)).join(' ').replace(/\.$/, ''));
  };
  // the details of a monster: what he has on him, its rule, and what it would change for you
  X.worn = e => {
    const p = has() && e.carry?.folk && PEOPLE.by[e.carry.folk],
      it = e.wears;
    let s = p ? `<p class="tx g-was">${esc(p.lost)}</p>` : '';
    if (it) {
      const c = uTchange(it),
        k = c.cards[0],
        a = c.amounts[0],
        rule = GEAR.lines(it, c.K1.s),
        chg = k ? `${esc(k.n)}${k.ca !== k.cb ? ` costs <b class="up">${k.cb}</b>, not ${k.ca}.` : ':'} ${news(k.a, k.b)}${c.cards.length > 1 ? ` <em>and ${c.cards.length - 1} more of your cards</em>` : ''}` : a ? `${a.n} ${a.a} to <b class="${a.b > a.a ? 'up' : 'dn'}">${a.b}</b>` : '';
      s += `<div class="g-worn r${it.r}"><span class="it r${it.r}">${itArt(it)}</span><span><b class="nmx">${esc(GEAR.itemName(it))}</b>${rule.length ? `<span>${esc(rule.slice(0, 2).join(' '))}</span>` : ''}${chg ? `<small>${chg}</small>` : ''}</span></div>`;
    }
    return s;
  };

  // the words under the board are c.js's; what is ours goes in where it belongs: a square with somebody on it, a monster with something on him, and who is in danger before the blows that are coming
  X.info = (s, R) => {
    const sl = FIGHT.A.sel,
      S = R.S;
    if (sl?.t === 'sq') return X.sq(sl) || s;
    if (sl?.t === 'foe') {
      const e = S.foes.find(e => e.id === sl.id),
        w = e && X.worn(e),
        i = s.search(/<ol class="g-loop"|<p class="tx"|<button class="bare g-b g-ways"/);
      return w ? (i < 0 ? s + w : s.slice(0, i) + w + s.slice(i)) : s;
    }
    if (sl || S.w.open || R.ask || S.over || (S.aim && S.quiet)) return s;
    const l = X.line(R),
      i = s.search(/<p class="(do|due)"/);
    return !l || /<p class="do"><u>/.test(s) ? s : S.quiet && i >= 0 ? s.slice(0, i) + l : i < 0 ? s + l : s.slice(0, i) + l + s.slice(i);
  };

  // ---------- after the map ----------
  const KINDS = { hand: 'Comes along', cur: 'Ember', lure: 'Lure', letter: 'Letters', salt: 'Salt' };
  let later = 0; // put off until the next time something is owed: the window lights meanwhile
  X.due = () => !!h?.folkGift && !later;
  X.wait = () => (later = 1);
  X.name = () => PEOPLE.gift(h)?.n || '';
  X.next = () => (h?.folkGift && has() ? { t: `${X.name()} has something for you`, go: () => { later = 0; if ($('ov').hidden) X.gift(); } } : null);
  // one line where the map is told
  X.after = r => {
    const p = r.folk && PEOPLE.by[r.folk.id],
      q = r.rest && PEOPLE.by[r.rest];
    return (p ? `<p class="unt gf-un st-${r.folk.st}"><b>${esc(p.n)}</b> ${r.folk.st === 'safe' ? 'is safe in the harbour.' : 'went under.'}</p>` : '') + (q ? `<p class="unt gf-un"><b>${esc(q.n)}</b> can rest now.</p>` : '');
  };
  const face = o => {
    if (o.k === 'card') return uCpFace(o.id, 'gtake').replace(/data-v="[^"]*"/, `data-v="${o.i}"`);
    const it = o.it,
      am = it ? uTchange(it).amounts.map(a => `${a.n} ${a.a} to ${a.b}.`).join(' ') : '',
      art = it
        ? itArt(it)
        : o.k === 'hand'
          ? uPic('mon/c_' + HIRES[o.id].art, icon('hero'))
          : o.k === 'cur'
            ? uPic('item/cur_' + o.id, icon('gem'))
            : o.k === 'lure'
              ? uPic('lure/' + o.id, icon('fang'))
              : o.k === 'letter'
                ? uPic('letter/' + o.id, icon('cards'))
                : uPic('prop/chest_open', icon('gem'));
    return `<button class="kd bare cp2 gfo k-${o.k} r${it ? it.r : 0}" data-a="gtake" data-v="${o.i}" aria-label="${esc(`${o.n}. ${o.d}`)}"><span class="kart">${art}</span><span class="kdb"><small>${it ? U_KN[GEAR.kind(it)] : KINDS[o.k] || ''}</small><b class="kdn">${esc(o.n)}</b><span class="kdt">${esc(`${o.d} ${am}`.trim())}</span></span></button>`;
  };
  X.gift = () => {
    const g = PEOPLE.gift(h);
    if (!g) return;
    sheet(
      `<div class="cpk gfk"><header><span class="gfw" aria-hidden="true"><img src="assets/prop/soul_win_off.webp" alt=""><img class="on" src="assets/prop/soul_win.webp" alt=""></span><span class="gfh"><h2>${esc(g.n)}</h2><small>${esc(uCap1(g.job))}</small><q>${esc(g.say)}</q></span></header><p class="gfl">${esc(g.lead)}</p><div class="cpr n${g.opts.length}">${g.opts.map(face).join('')}</div></div><div class="foot gff"><button class="k-text" data-a="glater">Decide later</button></div>`,
      'full cpks gfks',
      1
    );
    setTimeout(() => sfx('a_chime', { v: 0.8 }), calm() ? 0 : 700);
  };
  const home = () => {
    shut();
    town('atlas');
    uOwed();
  };
  acts.glater = () => {
    later = 1;
    home();
  };
  acts.gtake = i => {
    const g = PEOPLE.gift(h),
      o = g?.opts[+i],
      r = o && PEOPLE.take(h, +i);
    if (!r) return;
    if (!r.ok) return toast(r.why);
    later = 0;
    changed();
    save(1);
    if (r.k === 'card') {
      if (r.in) home();
      if (!r.in) return uCardFull(r.id);
      sfx('equip');
      return toast(`${CARDS[r.id].n} is in your deck`);
    }
    BEATS.land(3);
    toast(r.k === 'hand' ? `${o.n} comes with you` : `${o.n}: yours`);
    home();
  };
  // everybody, in the Collection: { n, of, html }
  X.met = () => has() && Object.keys(h?.folk || {}).length > 0;
  X.book = () => {
    const A = PEOPLE.all(h),
      O = { safe: 0, lost: 1, rest: 2 },
      L = A.filter(p => p.st).sort((a, b) => O[a.st] - O[b.st]),
      left = A.length - L.length,
      T = { safe: 'Home', lost: 'Lost', rest: 'At rest' };
    return {
      n: A.filter(p => p.st === 'safe').length,
      of: A.length,
      body: `<div class="fkb">${L.map(p => `<article class="fk1 st-${p.st}"><span class="fkp">${uPic(pic(p), icon('hero'))}</span><span class="sp"><b>${esc(p.n)}</b><small>${esc(uCap1(p.job))}<i>${T[p.st]}</i></small><p>${esc(p.st === 'safe' ? p.thanks : p.st === 'lost' ? 'You may meet again, among the drowned.' : 'You met again among the drowned, and it is over.')}</p></span></article>`).join('')}</div>${left ? `<p class="dim cen fkl">${left === 1 ? 'One more is' : `${left} more are`} still out there somewhere.</p>` : ''}`
    };
  };
  return X;
})();
// ================= one ladder and one next goal on the screen, a shore seen from above, and the sea going back. What there is and what is next: goal.js. Rules: open.js. Why: studio/descent/DESIGN.md. Styles: further.css =================
const uCap1 = s => String(s || '').replace(/^./, c => c.toUpperCase()), uThe = GOAL.the, uAnd = GOAL.and;
// what stands in each place: a prop where it has one, or whoever is known to live there
const U_LAR = { marsh: { A: 'mon/crab', B: 'mon/eels', C: 'prop/winch', D: 'mon/archer', E: 'mon/potter', F: 'prop/wreck', G: 'mon/wisp', H: 'prop/keg', I: 'mon/lamplighter', J: 'mon/hound', K: 'mon/leech', Z: 'mon/r_ferryman', stair: 'prop/stair' }, ribs: { J: 'prop/crate', I: 'prop/jetty', F: 'prop/ribs', H: 'mon/whaler', G: 'mon/stoker', D: 'mon/brute', N: 'prop/ribbell', E: 'mon/buoy', C: 'mon/cart', B: 'mon/skitter', A: 'mon/ray', Z: 'mon/r_diver' } };
const uRungPic = r => r.pic || (r.p ? U_LAR[r.p]?.[r.key] : 'prop/stair') || 'prop/lantern', uShutSay = r => r.st !== 'sea' ? '' : r.p || r.k === 'floor' ? `Under water. ${r.say}.` : r.say + '.';

// ---------- the next goal: the line at the top of the town, Set out, the end of a map, the Character screen and the ladder all ask this ----------
let uGoalM = null;
function uGoal(H = h) {
  if (!H || !H.st) return null;
  const o = { shore: !uShutT('shore'), rack: !uShutT('rack') }, mk = JSON.stringify([MIGHT.s(H), H.sea, H.charts.map(c => c.id + '.' + c.t + '.' + c.m.length), H.open?.met, H.done, H.down?.deep, H.st.maps, H.keys, H.invd, H.rough, H.ledger?.b?.[9], H.log?.[0]?.at, H.log?.[0]?.t, H.log?.[0]?.won, H.log?.length, H.st.deaths, o]);
  if (uGoalM?.mk === mk && uGoalM.H === H) return uGoalM.g;
  const g = GOAL.next(H, o);
  if (g) g.go = () => uGoalGo(g);
  uGoalM = { mk, H, g };
  return g;
}
// does it: the chart is laid on Set out, the way down opens at its gate, or the sea chart opens on the place
const uLay = c => { h.hb = { ...h.hb, way: 0 }; Object.assign(HB.S, { h, sel: null, dr: null, crs: null }); HB.put(c); save(); HB.open('slip'); };
function uGoalGo(g) {
  if (!$('ov').hidden) shut();
  if (g.floor) return acts.down();
  // it lies on Set out already: the button that goes there is what he is looking for
  if (g.chart && !h.hb?.way && HB.S.at === 'slip' && tab === 'atlas' && !$('town').hidden && HB.cur?.() === g.chart) { sfx('tab'); return void document.querySelector('#hhl .hd2')?.animate([{ filter: 'none' }, { filter: 'brightness(1.5)' }, { filter: 'none' }], { duration: 620 }); }
  if (g.chart) return uLay(g.chart);
  HB.S.sel = ATL[g.key] ? g.key : null;
  HB.S.dr = null;
  HB.open('sea');
  if (g.key === 'tide' || g.key === 'harbour') acts.hbkeys?.();
}
// to a place on a shore. Not at once: Set out shows it, with everything about it, and one button goes there
function uGoOut(p, k) { if (!OPEN.opens(h, p)) return; if (!$('ov').hidden) shut(); if (k === 'stair') return acts.down(); OPEN.state(h).p = p; uShr.to = k; h.hb = { ...h.hb, way: 1 }; save(); sfx('tab'); HB.open('slip'); }
acts.ugoal = () => uGoal()?.go();
const uAskL = () => { const q = STORY.ask(h); return q ? `<small class="ask">${esc(q[0])}</small>` : ''; };

// ---------- the ladder ----------
let uLrOpen = null; const uRungOf = id => GOAL.rungs(h).find(r => r.id === id), uPzSay = r => r.prize ? r.p || r.k === 'floor' ? `First time: ${r.prize}` : uCap1(r.prize) : r.k === 'tier' ? uCap1(GOAL.back(r.up.filter(GOAL.fresh))) : r.why || '';
function uRungHtml(r, g) {
  const nx = g?.id === r.id, big = r.k !== 'tier', on = uLrOpen === r.id, far = !nx && r.st === 'sea' && MIGHT.word(h, r.S).k > 3, so = uShutSay(r), pz = uPzSay(r);
  return `<div class="lrg ${r.st} ${r.k === 'tier' ? 'place' : r.k === 'bell' ? 'corner' : r.k === 'floor' ? 'place flr' : r.k} ${nx ? 'next' : ''} ${far ? 'far' : ''} ${on ? 'on' : ''}" data-id="${r.id}" style="--b:url(assets/bio/${r.bio}.webp);--x:${(r.S * 37 + r.id.charCodeAt(r.id.length - 1) * 23) % 101}%;--z:${120 + r.id.charCodeAt(r.id.length - 1) * 17 % 70}%;--y:${24 + r.S * 7 % 9}%"><button class="bare lrb" data-a="lrung" data-v="${r.id}" aria-expanded="${on}"><span class="lno ${big ? 'w' : ''}"><b>${r.S}</b></span><span class="ltx"><b class="lnm">${esc(r.n)}</b>${r.k !== 'tier' ? `<span class="lwho">${esc(r.who)}</span>` : ''}${r.st === 'beaten' ? '<span class="lpz bt">Beaten</span>' : `<span class="lwd">${uMw(r.S)}</span>${pz ? `<span class="lpz">${esc(pz)}</span>` : ''}`}${so ? `<span class="lso"><i></i>${esc(so)}</span>` : ''}</span></button><span class="lpc" aria-hidden="true">${uPicL([uRungPic(r)], '')}</span>${on ? uRungMore(r) : ''}</div>`;
}
// a rung that was tapped says what is known of it, and takes you there if it can
function uRungMore(r) {
  const met = r.st === 'beaten', L = r.p ? met && r.k === 'corner' ? OPEN.LINES.won[r.p] : r.st !== 'sea' ? OPEN.line(r.p, r.key) : '' : r.k === 'tier' ? r.who + '.' : '', y = r.p && met ? OPEN.pay(h, r.S) : 1, pay = r.p && met ? y === 1 ? 'It still pays in full.' : y ? 'It still pays a third.' : 'It pays nothing now. You are far past it.' : '', f = r.st === 'sea' && r.need ? GOAL.chartFor(h, r.need) : r.k === 'tier' ? GOAL.chartFor(h, r.S) : null, own = h.charts.find(c => c.cid === r.id), c = own || (f?.up ? f.c : null);
  return `<div class="lmo">${L ? `<p class="lln">${esc(L)}</p>` : ''}${(q => q ? uWikiT(...q) : '')(r.k === 'corner' ? ['foe', OPEN.PLACES[r.p].boss.id, `About ${esc(r.who)}`] : r.p ? ['spot', r.p + '.' + r.key, 'About this place'] : r.k === 'floor' ? ['down', '', 'About the way down'] : ATL[r.id] ? ['boss', ATL[r.id].boss, 'About the boss'] : r.id === 'harbour' ? ['boss', 9, 'About him'] : 0)}${pay ? `<p>${pay}</p>` : ''}${r.st === 'open' && r.k === 'floor' ? '<button data-a="lrgo" data-v="marsh.stair">Go down</button>' : r.p && r.st !== 'sea' ? `<button data-a="lrgo" data-v="${r.id}">Go there</button>` : c ? `<button data-a="lrch" data-v="${c.id}">Take ${esc(ATL[c.cid].n)}, tier ${c.t}</button>` : r.k === 'tier' || ATL[r.id] ? `<button data-a="lrsea" data-v="${r.id}">Open the sea chart</button>` : ''}</div>`;
}
acts.lrung = id => { const was = uLrOpen, g = uGoal(); uLrOpen = was === id ? null : id; sfx('card'); for (const k of [was, uLrOpen]) { const e = k && $('sheet').querySelector(`.lrg[data-id="${k}"]`); if (e) e.outerHTML = uRungHtml(uRungOf(k), g); } const e = uLrOpen && $('sheet').querySelector(`.lrg[data-id="${uLrOpen}"]`); e?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); };
acts.lrgo = id => { const [p, k] = id.split('.'); uGoOut(p, k); }; acts.lrch = id => { const c = h.charts.find(c => String(c.id) === id); if (c) { shut(); uLay(c); } }; acts.lrsea = k => { shut(); HB.S.sel = ATL[k] ? k : null; HB.open('sea'); };
acts.ladder = v => {
  if (!uMightOn()) return; const g = uGoal(), s = uMight(), R = GOAL.rungs(h); uLrOpen = R.some(r => r.id === v) ? v : null; let put = 0; const you = `<div class="lyou" id="lyou"><img src="assets/prop/lantern.webp" alt=""><b>You are ${MIGHT.fmt(s)}</b><small>Gear, rigs, cards and the tree raise it</small></div>`, L = R.map(r => (!put && r.S <= s ? (put = 1, you) : '') + uRungHtml(r, g)).join('');
  sheet(`<div class="ldr"><header class="lhd"><div class="sp">${g ? `<small>Next</small><h2>${esc(g.head)}</h2><p>${esc(g.why)}</p>${uAskL()}` : '<h2>The ladder</h2>'}</div>${g ? `<button class="go" data-a="ugoal"><span>${esc(g.btn)}</span>${g.sub ? `<small>${g.sub}</small>` : ''}</button>` : ''}</header><div class="lls" data-keep="ldr"><div class="lin"><div class="ltop" aria-hidden="true"></div>${L}${put ? '' : you}</div></div></div>`, 'full uladder', 0); $('sheet').setAttribute('aria-label', 'The ladder: what you have beaten, what is next and what is far beyond');
  const S = $('sheet').querySelector('.lls'), e = uLrOpen && S.querySelector(`[data-id="${uLrOpen}"]`), y = S.querySelector('#lyou'); S.scrollTop = e ? e.offsetTop - S.clientHeight * .4 : y.offsetTop - S.clientHeight * .66;
};
// for Set out: the last beaten, the next, and the gate a long way up
function uThree() { const g = uGoal(); if (!g || !uMightOn() || uShutT('case')) return ''; const s = uMight(), R = GOAL.rungs(h), b = R.filter(r => r.st === 'beaten' && r.id !== g.id)[0], f = R.filter(r => r.st !== 'beaten' && ['gate', 'tide'].includes(r.k) && r.S > Math.max(s, g.S) + 1).pop() || null, one = (r, cl, say) => r ? `<span class="l3 ${cl}"><span class="lno"><b>${r.S}</b></span><span class="sp"><b>${esc(r.k === 'corner' ? r.who : r.n.replace(/^A tier (\d+) chart$/, 'Tier $1'))}</b><small>${say}</small></span></span>` : ''; return `<button class="n lthree" data-a="ladder" aria-label="The ladder: what is beaten, what is next, what lies beyond">${one(b, 'bt', 'Beaten')}${one(g.rung, 'nx', 'Next')}${one(f, 'fr', uMw(f?.S || 1))}<span class="ch" aria-hidden="true">&rsaquo;</span></button>`; }

// ---------- a shore seen from above: sand, and water that lies as high as the tide you have beaten ----------
// one height for every square: open sea 0, still drowned .18, about to rise .5, dry 1. The picture is that height against the level of the water, so the waterline is a real shoreline and can move
const U_SEA = new Map(), uNz = (x, y) => { const f = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b; };
function uSeaMap(p, from, to = from, gate = {}) {
  const tex = ART.get('bio/g' + OPEN.PLACES[p].bio), k = [p, from, to, gate.x || 0, gate.y || 0, tex ? 1 : 0].join(); if (U_SEA.has(k)) return U_SEA.get(k); if (U_SEA.size > 12) U_SEA.delete(U_SEA.keys().next().value); if (!tex) uWant('bio/g' + OPEN.PLACES[p].bio);
  const P = OPEN.PLACES[p], z = 8, W = P.w * z, H = P.h * z, cell = [], dry = (y, c) => { const t = P.rows[y]?.[c]; if (t == null || t === '~') return 0; if (t === '#') return 1; const d = (t === 'x' || t === 'y') && !gate[t] ? 99 : P.deep[y]?.[c] ?? 99; return d <= from ? 1 : d <= to ? .5 : .18; };
  for (let y = 0; y < P.h; y++) { cell[y] = []; for (let c = 0; c < P.w; c++) { let v = dry(y, c); if (P.rows[y][c] === '#') { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(q => P.rows[y + q[0]]?.[c + q[1]] === '#' ? 1 : dry(y + q[0], c + q[1])).filter(q => q < 1 && q > 0); if (n.length) v = Math.min(...n) + .1; } if (v === .5) { let m = 9; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (Math.hypot(a, b) < m && dry(y + a, c + b) === 1 && P.rows[y + a][c + b] !== '#') m = Math.hypot(a, b); v = .64 - m * .024; } cell[y][c] = v; } }
  const F = new Float32Array(W * H), T = new Uint8Array(W * H); let td = null; if (tex) try { const t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d', { willReadFrequently: true }); for (let a = 0; a < H; a += 190) for (let b = 0; b < W; b += 190) x.drawImage(tex, b, a, 190, 190); td = x.getImageData(0, 0, W, H).data; } catch (e) { }
  const at = (y, c) => cell[y]?.[c] ?? 0; for (let y = 0; y < H; y++) for (let c = 0; c < W; c++) { const u = c / z - .5, v = y / z - .5, i = Math.floor(v), j = Math.floor(u), a = u - j, b = v - i, i0 = y * W + c; F[i0] = (at(i, j) * (1 - a) + at(i, j + 1) * a) * (1 - b) + (at(i + 1, j) * (1 - a) + at(i + 1, j + 1) * a) * b + (uNz(c / 7, y / 7) - .5) * .16 + (uNz(c / 2.6, y / 2.6) - .5) * .05; T[i0] = td ? (td[i0 * 4] * .4 + td[i0 * 4 + 1] * .4 + td[i0 * 4 + 2] * .2) : 90 + uNz(c / 3, y / 3) * 90; }
  const warm = p === 'ribs', A = warm ? [34, 32, 28] : [22, 32, 34], B = warm ? [150, 134, 104] : [112, 130, 122], im = new ImageData(W, H), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const o = { cv, W, H, z, tex: !!tex, draw(t = 1) { const w = from === to ? .36 : .74 - .38 * t, D = im.data; for (let i = 0; i < F.length; i++) { const f = F[i], q = f - w, n = i * 4; let r, g, b; if (q > 0) { const l = Math.min(1, T[i] / 190), up = F[i] - (F[i + W + 1] ?? F[i]), k = Math.max(.1, Math.min(1, l * .72 + up * 2.6 + .12)) * (q < .14 ? .55 + q * 3.2 : 1); r = A[0] + (B[0] - A[0]) * k; g = A[1] + (B[1] - A[1]) * k; b = A[2] + (B[2] - A[2]) * k; if (q < .035) { r += 74; g += 92; b += 88; } } else { const k = Math.max(0, Math.min(1, f * 2.4)), s = q > -.05 ? (1 + q / .05) * 26 : 0; r = 4 + 10 * k + s; g = 10 + 34 * k + s * 1.4; b = 14 + 38 * k + s * 1.4; } D[n] = r; D[n + 1] = g; D[n + 2] = b; D[n + 3] = 255; } x.putImageData(im, 0, 0); return cv; } };
  o.draw(1); U_SEA.set(k, o); return o;
}
// what is written on it: a number in the colour of its word, a lamp under the water with what opens it, and where the way down stands. rise: what has just come up. on: the one that was tapped
function uSpots(p, o = {}) {
  const P = OPEN.PLACES[p], g = uGoal(), pc = (y, c) => `left:${((c + .5) / P.w * 100).toFixed(2)}%;top:${((y + .5) / P.h * 100).toFixed(2)}%`, up = new Set((o.rise || []).map(r => r.k)), all = { ...OPEN.all(p), ...(P.stair ? { stair: ['The way down', 0, 0] } : {}) };
  return Object.entries(all).map(([k, [n, , S]]) => { const [y, c] = k === 'stair' ? [P.stair[0] + .5, P.stair[1] + 1] : P.at[k], dry = OPEN.dry(h, p, k), met = OPEN.met(h, p, k), nx = g && !o.rise && g.p === p && g.key === k; return `<button class="bare pbt" data-g="p:at:${k}" ${o.tap ? `data-a="shrat" data-v="${k}"` : 'tabindex="-1"'} style="${pc(y, c)}"><span class="pmk ${k === 'stair' ? 'st' : ''} ${dry ? '' : 'sea'} ${met ? 'met' : ''} ${nx ? 'nx' : ''} ${up.has(k) ? 'up' : ''} ${o.on === k ? 'on' : ''} ${y < 5 ? 'tp' : ''}"><i></i>${S ? `<b class="mw ${met ? 'm0' : MIGHT.word(h, S).cls}">${S}</b>` : ''}<span>${esc(n)}</span></span></button>`; }).join('');
}
const uSeaAt = (H, p) => OPEN.opens(H, p) ? OPEN.sea(H) : -1, uGates = (p, H = h) => H.open?.gate?.[p] || {};

// ---------- the sea goes back. A page only for what deserves one: a shore that opens, a corner, the bell (GOAL.big). Everything else is one line at the end of the map (d.js), and the way down has a sight of its own (tale.js) ----------
let uRiseT = 0, uRiseGo = null, uRiseSkip = null;
function uRise(was, ids) {
  h.seaTold = 1;
  const L = GOAL.big(ids.map(OPEN.rung).filter(Boolean)), r = L.find(GOAL.fresh) || L.sort((a, b) => a.S - b.S)[0];
  if (!r) return;
  const p = r.p, P = OPEN.PLACES[p], isF = !!GOAL.fresh(r), are = /s$/.test(P.n) ? 'are' : 'is', now = OPEN.sea(h), you = MIGHT.fmt(uMight()), pz = !isF && !OPEN.met(h, p, r.k) && OPEN.prize(p, r.k, h);
  const far = !isF && MIGHT.word(h, r.S).k > 3; // it can wait: nobody is sent to his death by the lit button
  uRiseGo = isF ? { p, k: 'hunt' } : r;
  const head = isF ? `${esc(P.n)} ${are} open` : r.k === 'N' ? 'The bell is out of the water' : `${esc(r.n)} is out of the water`,
    sub = isF ? (p === 'marsh' ? 'The sea has gone back and left a shore you can walk.' : 'A second shore, with stronger people on it.') : `On ${esc(uThe(P.n))}, since you beat tier ${now}.`,
    say = p === 'marsh'
      ? ['<b>Three people out there each have something you want.</b> Choose one of them.', 'They keep company. <b>Every place you beat draws some of their people away.</b> Do that first, or go straight for the one you chose.']
      : ['The people you are after walk here too, and whoever you have drawn away stays away.'],
    who = r.k === 'N' ? 'Ring it and they come from every side. The longer you stay, the more it holds.' : `${esc(FOES[P.boss.id].n)} ${esc(P.boss.line)}.`;
  sheet(`<div class="rse rs1 ${isF ? 'nsh' : ''}"><div class="rhd"><h2>${head}</h2><p>${sub}</p></div>
    <div class="rmp"><figure data-p="${p}" style="aspect-ratio:${P.w}/${P.h};--ar:${P.w / P.h}"><canvas></canvas>${uSpots(p, { rise: isF ? [] : [r] })}</figure></div>
    <div class="rtx">${isF ? `<ul class="rrw rwy" style="--i:0">${say.map(t => `<li>${t}</li>`).join('')}<li>A number is how strong a place is. <b>You are ${you}.</b> It takes no chart, and you go home when you like.</li></ul><div class="rrw rbg rhn" style="--i:1">${uHunt.first()}</div>` : `<div class="rrw rbg" style="--i:1"><span class="lno"><b>${r.S}</b></span><div class="sp"><b class="lnm">${esc(uCap1(r.n))}</b><p>${who}</p><p>${uMw(r.S)}${pz ? `. Prize: <b>${esc(pz.n)}</b>` : ''}</p>${far ? '<p>It can wait until you are stronger.</p>' : ''}</div></div>`}</div></div><div class="foot">${far ? '<button class="go sp" data-a="riseno">Go on</button>' : `<button data-a="riseno">Later</button><button class="go sp" data-a="risego">${isF ? 'Choose a prize' : 'Take me there'}</button>`}</div>`, 'full urise', 1);
  const E = $('sheet').querySelector('.rse'), f = E.querySelector('figure'), m = uSeaMap(p, isF ? -1 : was, now, uGates(p)), cv = f.firstElementChild;
  cv.width = m.W;
  cv.height = m.H;
  const x = cv.getContext('2d'), paint = t => x.drawImage(m.draw(t), 0, 0), end = () => { cancelAnimationFrame(uRiseT); uRiseT = 0; paint(1); E.classList.add('dn', 'lit'); $('sheet').classList.add('dn'); };
  uRiseSkip = end;
  if (calm()) return end();
  paint(0);
  sfx('tide_down');
  buzz('good');
  const t0 = performance.now();
  let bell = 0;
  const run = t => {
    if (!E.isConnected) return;
    const k = (t - t0 - 500) / 1900;
    paint(Math.max(0, Math.min(1, k < 0 ? 0 : k * k * (3 - 2 * k))));
    if (k > .62 && !bell) { bell = 1; sfx('a_bell'); E.classList.add('lit'); }
    if (k >= 1.25) return end();
    uRiseT = requestAnimationFrame(run);
  };
  uRiseT = requestAnimationFrame(run);
}
$('sheet').addEventListener('click', e => { if (uRiseT && $('sheet').classList.contains('urise')) { e.stopPropagation(); e.preventDefault(); uRiseSkip?.(); } }, true);
acts.riseno = () => { shut(); town(); }; acts.risego = () => { const r = uRiseGo; shut(); uGoOut(r.p, r.k); };
// asked whenever the harbour has settled, before the story has its turn. What deserves a page waits on the character until it has been seen, the first shore until the harbour shows it at all; what does not is let go at once
// is there a page about the sea that he has not seen, and may see on this visit
const uRoseDue = () => !!h?.rose && !uShutT('shore') && uOpen1 !== h.st.maps && GOAL.big(h.rose.L.map(OPEN.rung).filter(Boolean)).length > 0;
function uRoseShow() {
  const q = h?.rose;
  if (!q || C) return false;
  const L = GOAL.big(q.L.map(OPEN.rung).filter(Boolean));
  if (!L.length) { h.rose = null; save(); return false; }
  if (uShutT('shore') || tab !== 'atlas' || $('town').hidden || !$('ov').hidden || !$('load').hidden || $('deep') || h.news || h.pick?.length || h.cardPick || FOLK.due() || HB.S?.going) return false;
  // one page a visit: a second one (a corner on the day a shore opens) comes after the next map
  if (uOpen1 === h.st.maps) return false;
  const r = L.find(GOAL.fresh) || L[0], id = r.p + '.' + r.k, rest = L.filter(x => x !== r && !(GOAL.fresh(r) && x.p === r.p)).map(x => x.p + '.' + x.k);
  h.rose = rest.length ? { was: q.was, L: rest } : null;
  uOpen1 = h.st.maps;
  save(1);
  uRise(q.was, [id]);
  return true;
}
// ================= the story (story.js): a card from Dot in the harbour, never two on one visit, and the page that keeps it =================
let uTold1 = 0;
// asked whenever the harbour has settled. Everything that waits for the player goes first
function uTaleNew() {
  if (uTold1 || uOpen1 === h?.st.maps || !h || tab !== 'atlas' || $('town').hidden || !$('ov').hidden || $('deep') || !$('start').hidden || h.news || h.chest || h.named || h.pick?.length || h.cardPick || FOLK.due() || h.ascDue || !$('load').hidden || HELD || h.rose || h.pending || $('seab') || HB.S?.going || HB.S?.at === 'home') return; const c = STORY.next(h); if (!c) return;
  uTold1 = 1; STORY.told(h, c); save(1); if (c.id === 'way') { sfx('a_whale'); return uSight(c); } if (c.id === 'hob') { sfx('a_chime'); return uSight(c); }
  sfx('open'); buzz('good'); sheet(`<div class="dotc"><img src="assets/ui/dot.webp" alt="Dot"><div><h2>${esc(c.n)}</h2><p>${esc(c.say)}</p></div></div><div class="foot"><button class="go sp" data-a="shut">Go on</button></div>`, 'cloth');
}
// ---------- what has just opened: a card for the parts that ask him to decide something, in the order they open. What it is, why he wants it now, and one button that goes there. The ids are first.js TELL
// uOpen1: the maps he had won when something last spoke up by itself, a card here or the sea going back (ladder.js). There is one such thing a visit, and the story waits for the next
let uOpen1 = -1;
const U_OPENS = {
  case: () => ({ n: 'Choosing a chart', art: 'item/x_invite', s: `A chart opens one place, once, and the tier on it says how strong the place is. A higher tier is harder and pays better. The one marked <b>Moves you on</b> is the next step: win it and tier ${Math.min(16, GOAL.best(h) + 2)} charts begin to turn up.`, b: 'See your charts', go: () => acts.hbcase() }),
  hand: () => ({ n: 'Somebody to come along', art: uHireArt('bram'), s: 'One hired hand walks out with you. You give the orders and choose what they wear. The first asks for nothing.', b: 'See who is free', go: () => { town('gear'); acts.gpage('hand'); } }),
  rack: () => ({ n: 'Dangers', art: 'item/x_pen', s: 'For salt you can roll dangers onto a chart. Each one changes how you have to fight and raises what the map pays. Roll one when a map has begun to feel easy.', b: 'Prepare a chart', go: () => { HB.open('slip'); HB.prep(1); } }),
  market: () => ({ n: 'The Market', art: 'item/x_salt', s: `It sells gear for the places you are worst dressed, charts, embers and rigs. You have ${num(h.dust)} salt, and this is what salt is for. The stalls change every ${MARKET.restock} maps.`, b: 'Go to the Market', go: () => HB.open('market') }),
  ember: () => ({ n: 'Embers', art: 'item/cur_flux', s: 'An ember changes one thing you have found, and is used up. You have picked up your first. In Gear, touch what you wear, then Embers: each says what it would do before you use it.', b: 'Open Gear', go: () => town('gear') }),
  sound: () => ({ n: 'Soundings', art: 'item/x_glass', s: 'Every new place you win gives a point. Spend them here to decide what your charts leave behind: more letters, more embers or better finds.', b: 'Spend your points', go: () => HB.open('sound') }),
};
function uOpenNew() {
  if (!h || uOpen1 === h.st.maps || tab !== 'atlas' || $('town').hidden || !$('ov').hidden || $('deep') || !$('start').hidden || h.news || h.chest || h.named || h.pick?.length || h.cardPick || FOLK.due() || !$('load').hidden || HELD || h.rose || h.pending || $('seab') || HB.S?.going || HB.S?.at !== 'slip' || HB.S.dr || HB.S.prep) return false; // only on Set out, with nothing begun
  if (STORY.next(h)?.id === 'way') return false; // that visit belongs to the way down
  const k = GUIDE.due(); if (!k) return false; uOpen1 = h.st.maps; GUIDE.heard(k); const o = U_OPENS[k](); acts.opgo = () => { shut(); o.go(); };
  sfx('unlock'); buzz('good'); sheet(`<div class="opn">${uPic(o.art, '')}<div><p class="k-lab">New in the harbour</p><h2>${esc(o.n)}</h2><p>${o.s}</p></div></div><div class="foot"><button data-a="shut">Later</button><button class="go sp" data-a="opgo">${esc(o.b)}</button></div>`, 'cloth'); return true;
}
// the first sight of it: four lamps, a pause, and a fifth comes on lower down
function uSight(c) {
  const hob = c.id === 'hob'; uDeep().className = 'sight'; uDeep().innerHTML = `${uStreet(hob ? 9 : 4, { next: 1 })}<header><h1>${esc(c.n)}</h1></header><section class="dsg"><p>${esc(c.see)}</p><p class="dq"><img src="assets/ui/dot_s.webp" alt="Dot"><span>${esc(c.say)}</span></p><div class="dch"><button class="side" data-a="dhome"><span>${hob ? 'Go on' : 'Later'}</span></button>${hob ? '' : '<button class="go" data-a="down"><span>Go and look</span></button>'}</div></section>`; uDeepBind(); setTimeout(() => $('deep')?.classList.contains('sight') && sfx('a_bell'), calm() ? 0 : 1700);
}
// What you know so far: on the Character screen, newest first, with the one question that is open
function uKnown() { const q = STORY.ask(h), L = STORY.known(h); return `<section class="hsc known"><h3>What you know so far</h3>${q ? `<p class="kq"><b>${esc(q[0])}</b><small>${esc(q[1])}</small></p>` : ''}${L.slice(0, 10).map(s => `<p class="kl">${esc(s)}</p>`).join('')}</section>`; }
// ================= the hunt on the screen: who has what, where he is, how hard he is with the people he has left, and the three others when it is won. Rules: open.js (OPEN.hunt). Set out and the plan are wide.js. Styles: further.css =================
const uHunt = (() => {
  const X = {},
    face = q => `mon/${q.who}`,
    art = q => (q.k === 'item' ? itArt(q.it) : q.k === 'rig' ? uPic(uRigArt(q.r), icon('gem')) : uPic('item/cur_' + q.c)),
    rar = q => (q.k === 'item' ? q.it.r : 2),
    cap = s => String(s).replace(/^./, c => c.toUpperCase()),
    name = q => (q.k === 'item' ? GEAR.itemName(q.it) : q.k === 'rig' ? RIGS[q.r].n : `${q.n} ${GEAR.EMBER[q.c].n}s`),
    who = q => FOES[q.who].n;
  X.name = name;
  // what it is, in a word or two: where it is worn, or what kind of thing
  const kind = q => (q.k === 'item' ? GEAR.SLOT[GEAR.kind(q.it) === 'ring' ? 'ring1' : GEAR.kind(q.it)][0] + (uTslots(q.it).some(s => !uTin(s)) ? ', empty now' : '') : q.k === 'rig' ? 'Rig' : 'Embers');
  // what it would do for him, with his own cards and figures
  const does = q => {
    if (q.k === 'rig') {
      const L = h.deck.filter(c => c && RIGS[q.r].ok(CARDS[c])).map(c => CARDS[c].n);
      return `${esc(RIGS[q.r].d)} <em>Fits ${esc(uAnd(L.length > 3 ? [...L.slice(0, 2), `${L.length - 2} more`] : L))}.</em>`;
    }
    if (q.k === 'ember') return 'Embers change something you have found, for good. In Gear, touch what you wear, then Embers.';
    const c = uTchange(q.it),
      S = c.K1.s,
      L = GEAR.lines(q.it, S),
      am = c.amounts.map(a => `${a.n} ${a.a} to <b class="${a.b > a.a ? 'up' : 'dn'}">${a.b}</b>`).join(', '),
      own = (q.it.l || []).filter(k => GEAR.PATCH[k]).pop(),
      say = q.it.r > 2 ? L.slice(0, 2).join(' ') : own ? GEAR.lineText(own, S) : L[L.length - 1] || '',
      m0 = P0.might,
      m1 = Math.max(1, Math.round(GEAR.might({ ...h, gear: { ...h.gear, [c.slot]: q.it } }, c.K1) * 10) / 10);
    return `${m1 > m0 ? `<b class="hqs">Strength ${MIGHT.fmt(m0)} to ${MIGHT.fmt(m1)}.</b> ` : ''}${esc(say)}${am ? ` <em>${am}.</em>` : ''}`;
  };
  // ---------- the same few facts everywhere: who, where, how hard now, how many with him. Every figure is asked of OPEN.hunt ----------
  const PRO = { r_twins: ['they', 'them', 'their', 'are', 'have'], r_widow: ['she', 'her', 'her', 'is', 'has'] },
    pro = q => PRO[q.who] || ['he', 'him', 'his', 'is', 'has'],
    NUM = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
    num = n => NUM[n] ?? String(n),
    lower = s => String(s).replace(/^./, c => c.toLowerCase());
  X.num = num;
  X.pro = pro;
  X.who = who;
  // how he stands to you, as the end of a sentence: "she is hard for you", "he would kill you"
  const stands = (q, S) => {
    const w = MIGHT.word(h, S),
      [s, , , is] = pro(q);
    return `${s} ${w.k === 4 ? `<em class="mw ${w.cls}">would kill you</em>` : `${is} <em class="mw ${w.cls}">${lower(w.n)}</em> for you`}`;
  };
  X.place = (H, p) => {
    const k = OPEN.huntAt(h, p);
    return k ? uThe(OPEN.PLACES[p].spots[k][0]) : '';
  };
  // where he is, who is with him, and what that makes of him now and alone. Two short sentences
  X.truth = (H, p) => {
    const q = H.it,
      [s, , his, is] = pro(q),
      at = X.place(H, p),
      a = MIGHT.word(h, H.S),
      b = MIGHT.word(h, H.S0),
      em = w => `<em class="mw ${w.cls}">${lower(w.n)}</em>`,
      alone = !H.left || a.k === b.k ? '' : a.k === 4 ? `, and ${is} ${em(b)} alone` : `, ${em(b)} alone`;
    return `<b>${esc(who(q))}</b> ${is} ${H.left ? '' : 'alone '}${at ? `at ${esc(at)}` : 'out there'}${H.left ? ` with ${num(H.left)} of ${his} people` : ''}. ${cap(stands(q, H.S))} now${alone}.`;
  };
  // the one choice there is, said until he has won somebody's thing once
  X.choice = H => {
    const [, o, his] = pro(H.it);
    return H.w || !H.left ? '' : `Go straight for ${o}, or beat other places first to draw ${his} people off.`;
  };
  // himself and whoever is still with him, as small figures. Nothing marks where one stood: it is a crowd, and it gets thinner. off: those who are leaving just now, drawn once more on their way out
  let left_ = null,
    seen_ = null;
  X.crowd = (H, off = []) => {
    const L = [...(H.with || []).slice(0, H.left).map(k => [k, 0]), ...off.map(k => [k, 1])];
    return `<span class="hcr ${L.length > 5 ? 'many' : ''}" role="img" aria-label="${esc(who(H.it))}, with ${num(H.left)}"><b>${uPic(face(H.it))}</b>${L.map(([k, x], i) => `<i class="${x ? 'off' : ''}" style="--i:${i}">${uPic('mon/' + k)}</i>`).join('')}</span>`;
  };
  // what a place does for the hunt, never more than there are people left
  X.draws = (H, n, long) => {
    const k = Math.min(n, H.left);
    if (!H.left) return '';
    if (long) return k ? `Beat it, and ${num(k)} ${k > 1 ? 'leave' : 'leaves'} ${uThe(who(H.it))}.` : `It draws nobody away from ${uThe(who(H.it))}. It is far below you.`;
    return k ? `Draws ${num(k)} away` : 'Draws nobody away';
  };
  // the three of them. in a fight's window the same buttons speak to it (data-g) and not to the town (data-a)
  const three = (H, on) =>
      `<div class="hq3">${H.L.map((q, i) => `<button class="bare hq r${rar(q)} ${i === H.on ? 'on' : ''}" ${on ? `data-g="p:hq:${i}"` : `data-a="hq" data-v="${i}"`} aria-pressed="${i === H.on}"><span class="hqa"><span class="it r${rar(q)}">${art(q)}</span><span class="hqf">${uPic(face(q))}</span></span><span class="hqt"><small>${kind(q)}</small><b>${esc(name(q))}</b><small class="hqw">${esc(who(q))}</small></span></button>`).join('')}</div><p class="hqd r${rar(H.it)}">${does(H.it)}</p>`,
    whom = (H, p) => `<div class="hwh">${X.crowd(H)}<p class="hqh">${X.truth(H, p)}${(c => (c ? ` <span class="hqc">${c}</span>` : ''))(X.choice(H))}</p></div>`;
  X.whom = whom;
  // Set out: the right side of the shore, when no other place on it has been tapped
  X.out = p => {
    const H = OPEN.hunt(h);
    return `<div class="ohd2"><h2>What do you want to win?</h2></div><div class="ohw">${three(H)}</div>${whom(H, p)}`;
  };
  // the first sight of a shore: the three things themselves, and who has them
  X.first = () => `<div class="hf3">${OPEN.hunt(h).L.map(q => `<span><span class="hqa"><span class="it r${rar(q)}">${art(q)}</span><span class="hqf">${uPic(face(q))}</span></span><b>${esc(name(q))}</b></span>`).join('')}</div>`;
  const after = H => `Go after ${esc(uThe(who(H.it)))}`;
  X.button = () => `<button class="go hd2" data-a="ohunt">${after(OPEN.hunt(h))}</button>`;
  acts.hq = i => { if (OPEN.huntPick(h, +i)) { sfx('card'); save(); HB.open('slip'); } };
  // where he stands on the map of the shore, over the place he has taken
  X.mark = (p, a, on) => {
    const H = OPEN.hunt(h),
      k = OPEN.huntAt(h, p),
      P = OPEN.PLACES[p];
    if (!k) return '';
    const [y, c] = P.at[k];
    return `<button class="bare pbt hmk ${on ? 'on' : ''}" ${a} style="left:${(((c + 0.5) / P.w) * 100).toFixed(2)}%;top:${(((y + 0.5) / P.h) * 100).toFixed(2)}%" aria-label="${esc(who(H.it))}, strength ${H.S}"><span class="hqf">${uPic(face(H.it))}</span><b class="mw ${MIGHT.word(h, H.S).cls}">${+MIGHT.fmt(H.S)}</b></button>`;
  };
  // ---------- while he walks: one line that is always there. The thing, who has it, where, how hard now, and the figures ----------
  X.strip = R => {
    const H = OPEN.hunt(R.h),
      q = H.it,
      w = MIGHT.word(h, H.S),
      at = X.place(H, R.w.o.p);
    // whoever stood here the last time this was drawn and is missing now has gone
    if (seen_ && seen_.R === R && seen_.w === H.w && H.left < seen_.L.length) left_ = { R, n: R.n, who: seen_.L.slice(H.left), t: performance.now() };
    seen_ = { R, w: H.w, L: (H.with || []).slice() };
    const off = left_ && left_.R === R && left_.n === R.n && performance.now() - left_.t < 2200 ? left_.who : [];
    return `<button class="bare g-hunt" data-g="p:hunt"><span class="it r${rar(q)}">${art(q)}</span><span class="ght"><b>${esc(who(q))}</b><small><em class="mw ${w.cls}">${w.n}</em>${at ? `, at ${esc(at)}` : ''}</small></span>${X.crowd(H, off)}</button>`;
  };
  // the same over the board: to change your mind, and after a win. won: what was just won
  X.sheet = (R, ask, won) => {
    const H = OPEN.hunt(R.h);
    ask.innerHTML = `<div class="g-sheet g-hs"><div class="ohd2"><h2>${won ? 'Who is next?' : 'What do you want to win?'}</h2></div>${three(H, 1)}${whom(H, R.w.o.p)}<div class="g-hb">${won ? '<button class="bare g-b g-big" data-g="p:home">Go home</button>' : ''}<button class="bare g-b g-big go" data-g="close">Go on</button></div></div>`;
    ask.hidden = false; X.won = won;
  };
  X.pick = (R, i, ask) => { if (OPEN.huntPick(R.h, i, R)) { sfx('card'); FIGHT.paint(); } X.sheet(R, ask, X.won); };
  // the moment itself: the thing, alone, and put on here if it is something to wear. Only then the next three
  // is what was found (w) what he hunted for (q)
  X.same = (w, q) => !!q && w.k === q.k && (w.k === 'item' ? w.it.id === q.it.id : w.k === 'rig' ? w.r === q.r : w.c === q.c && w.n === q.n);
  X.prize = (R, ask, q) => {
    let keep = 0; const it = q.k === 'item' && R.h.bag.find(x => x.id === q.it.id), won = `${who(q)} ${pro(q)[3]} beaten`, to = () => document.querySelector('#fight .g-pack'),
      next = () => { if (it && !keep && R.quiet) { uTwear(it); R.kit(); FT.refit(R.S, R.K); FIGHT.hand(); } pend(); FIGHT.paint(); X.sheet(R, ask, 1); };
    const g = R.S.got.findLast(g => X.same(g, q)); if (g) g.sh = g.hz = 1; /* held up here: neither the pack nor the end of the trip has it a second time */
    (R.w.o.hz ??= []).push(it ? { k: 'item', it: { ...it } } : q.k === 'rig' ? { k: 'rig', r: q.r, n: 1 } : { k: 'ember', c: q.c, n: q.n });
    const p = q.k === 'item' ? uPrize.item(it || q.it) : q.k === 'rig' ? { r: 2, z: 3, art: art(q), n: name(q), lines: [RIGS[q.r].d] } : { r: 2, z: 3, art: art(q), n: name(q), lines: ['Embers change something you have found, for good. In Gear, touch what you wear, then Embers.'] };
    p.kind = p.kind ? `${won}. ${p.kind}` : won;
    uPrize.show(p, { to, done: next, ...(it ? { go: 'Wear it now', alt: ['Keep it for later', () => { keep = 1; }] } : {}) });
  };
  // ---------- what happens on the board: some of them leave him, he is met, he is beaten ----------
  let due = null;
  X.ev = e => {
    if (e.won) due = e.won;
    else if (e.gone) {
      const q = OPEN.hunt(h).it;
      sfx('drop1');
      if (!e.left) F?.big?.(`${cap(who(q))} ${pro(q)[3]} alone`, '#f3b561', '', 0);
    }
  };
  // said in the line under the board until he does something else
  X.told = R => {
    if (!left_ || left_.R !== R || left_.n !== R.n) return '';
    const H = OPEN.hunt(R.h),
      q = H.it,
      [, o] = pro(q),
      n = left_.who.length;
    return `<b class="ok">${cap(num(n))} ${n > 1 ? 'leave' : 'leaves'} ${esc(uThe(who(q)))}.</b> ${H.left ? `${cap(num(H.left))} ${H.left > 1 ? 'are' : 'is'} still with ${o}` : `Nobody is with ${o} any more`}, and ${stands(q, H.S)} now.`;
  };
  // he wakes: his name, and what he has on him
  X.met = (R, e) => {
    const H = OPEN.hunt(R.h);
    return H && R.w.packs[e.pk]?.kind === 6 ? `${cap(who(H.it))}, with ${OPEN.huntThing(H.it)}` : '';
  };
  X.rest = (R, ask) => {
    const d = due;
    due = null;
    if (!d || R.over) return;
    // it waits for whatever is open just then, or for a fight he has walked into, and is never dropped
    const show = () => {
      if (C !== R || R.over) return;
      if (!R.quiet || !ask.hidden || !$('ov').hidden || uPack.up() || uPrize.up()) return void setTimeout(show, 250);
      X.prize(R, ask, d);
    };
    setTimeout(show, calm() ? 200 : 700);
  };
  return X;
})();
// ================= open shores on the screen (10.0): what stands under the board while nobody is awake, the plan, the way out and home. Rules: open.js. The fight itself is c.js =================
const uShr = (() => {
  const X = {}, q = (s, r = document) => r.querySelector(s), low = n => String(n).replace(/^The /, 'the '), up = s => String(s).replace(/^./, c => c.toUpperCase()), nt = e => `${e.n ? `<b>${esc(e.n)}.</b> ` : ''}${esc(e.s)}${/[.\u201d]$/.test(e.s) ? '' : '.'}`;
  const O = R => R.w.o, open = R => !!R.map.open, unsafe = R => R.S.got.slice(O(R).bank).filter(g => g.k !== 'salt').length;
  const COL = { amber: '#f3b561' }, seaOf = R => O(R).sea, sunkSay = (p, k) => (s => (s ? s + '.' : ''))(OPEN.shutSay(h, p, k));
  // ---------- what c.js asks for ----------
  X.note = L => L.slice(-2).map(e => `<b class="${e.way ? 'wrn g-nt' : 'ok'}">${nt(e)}</b>`).join(' '); X.callable = R => open(R) && !R.quiet ? OPEN.canCall(R) : null;
  // under the strip: what has just happened, what he would lose, and on the first trips the choice and how to walk. Nothing here sends him anywhere
  const safeSay = (R, n) => { const g = R.S.got.slice(O(R).bank).filter(g => g.k !== 'salt'), l = OPEN.nearLand(R); const one = n === 1 && !/[^s]s$/.test(OPEN.the1(g[0])); return `${n === 1 ? uCap1(OPEN.the1(g[0])) : `${n} things in your pack`} ${one ? 'is' : 'are'} yours for good at ${l ? `the next landing, ${uThe(l.n)}` : 'a landing'}. Fall before that and ${one ? 'it is' : 'they are'} lost.`; };
  X.say = (R, L, bare) => {
    const strip = bare ? '' : uHunt.strip(R),
      gone = uHunt.told(R),
      n = unsafe(R),
      new_ = (R.h.open.trips || 0) < 2 && !OPEN.hunt(R.h).w;
    /* what they have done to the hunt first, and then the rest in brief: two lines are all there is */
    if (gone) L = L.slice(-1).flatMap(e => (e.b == null ? [e] : e.b ? [{ n: e.n, s: e.b }] : []));
    if (gone || L.length) return `${strip}<p class="do">${[gone, ...L.slice(-2).map(nt)].filter(Boolean).join(' ')}</p>`;
    const t = n ? safeSay(R, n) : new_ && !O(R).fights ? `${uHunt.choice(OPEN.hunt(R.h))} Tap a square to walk.` : new_ ? 'A fight won gives back a little life, a landing all of it.' : '';
    return strip + (t ? `<p class="do">${t.trim()}</p>` : '');
  };
  const pw = n => `<button class="bare g-kwb" data-a="kw" data-v="power">Strength ${n}</button>`;
  // where he has said he is going, by tapping a row or the plan (w.o.to). Reached, beaten or gone it is nothing again, and nobody chooses the next for him
  const dest = (X.dest = R => {
    const o = O(R),
      t = o.to && spots(R).find(s => s.id === o.to || (o.to === 'hunt' && s.p?.kind === 6)),
      me = R.S.me,
      there = t && Math.max(Math.abs(t.y - me.y), Math.abs(t.c - me.c)) < (t.land || t.chest || t.bell || t.stair ? 2 : 1);
    if (o.to && (!t || there || t.used || (t.p && !t.p.mem.length) || !OPEN.dist(R.w, [me.y, me.c]).has(t.y * R.w.w + t.c))) o.to = null;
    return o.to ? { ...t, k: t.p ? 'pack' : t.land ? 'land' : 'way' } : null;
  });
  // who sleeps between you and there, worked out once for each state
  let AC = {}; const across = (R, y, c) => { if (AC.R !== R || AC.n !== R.n || AC.S !== R.S) AC = { R, n: R.n, S: R.S }; const k = y + ',' + c; return k in AC ? AC[k] : (AC[k] = R.quiet ? OPEN.across(R, y, c) : null); }, past = (R, y, c) => { const p = across(R, y, c); return p ? low(p.n) : ''; };
  // he set out for a place and somebody else woke: the picture says so under their name, and the words under the board on the first turn
  const walk = (R, y, c, n) => { const was = R.S.ev.length, aim = R.w.packs.find(p => p.y === y && p.c === c && p.mem.length)?.i, did = OPEN.walk(R, y, c, 1), e = R.S.ev.slice(was).find(e => e.t === 'wake'); if (did && e && n && !R.S.ev.slice(was).some(e => e.t === 'wake' && e.pk === aim)) { const p = R.w.packs[e.pk]; e.n ||= up(p.n); e.way = `In your way to ${low(n)}`; R.S.ev.push({ t: 'note', way: 1, n: up(p.n), s: `They stood in your way to ${low(n)}` }); } return did; };
  // who or what is on a square: whoever is there to be met before a place that has been emptied under him
  const spotAt = (R, y, c) => spots(R).filter(s => s.y === y && s.c === c).sort((a, b) => !!b.p?.mem.length - !!a.p?.mem.length)[0];
  const named = (R, y, c) => spotAt(R, y, c)?.n || OPEN.targets(R, 9).find(t => t.y === y && t.c === c)?.n;
  // the big button carries on to where he said. With nothing said it opens the plan: it never picks a place, and it is not lit
  X.end = (R, all) => {
    all ||= innerWidth > 480 && !$('fight').classList.contains('g-short'); // a narrow button has no room for who sleeps on the way: the rows and the plan say it
    const t = dest(R);
    if (!t) return OPEN.targets(R, 9).length ? ['', 'The plan', all ? 'Choose your way' : ''] : ['go', 'Go home', 'Nobody is left here for you now'];
    return ['go', t.k === 'land' ? 'To the landing' : 'Walk on', `${uCap1(uThe(t.n))}${t.p ? ` ${t.p.S}` : ''}${all && past(R, t.y, t.c) ? `, past ${past(R, t.y, t.c)}` : ''}`];
  };
  X.go = R => {
    const t = dest(R);
    if (t) return FIGHT.act(R => walk(R, t.y, t.c, t.n) || OPEN.call(R));
    if (!OPEN.targets(R, 9).length) return FIGHT.act(R => OPEN.home(R));
    X.press(R, 'plan');
  };
  X.marks = R => open(R) ? unsafe(R) ? `<button class="bare g-uns" data-g="pack">${unsafe(R)}<i> thing${unsafe(R) > 1 ? 's' : ''} lost if you fall</i><em> at risk</em></button>` : '' : R.way.pw.length > 1 && innerWidth < 900 ? `<button class="bare g-pw g-pwn" data-g="p:pows" aria-label="Your ${R.way.pw.length} powers">${uPic('skill/' + RULES[R.way.pw.at(-1)].art, '')}<b class="k-num">${R.way.pw.length}</b></button>` : R.way.pw.map(k => `<button class="bare g-pw" data-g="p:pow" data-v="${k}" aria-label="${esc(RULES[k].n)}">${uPic('skill/' + RULES[k].art, '')}</button>`).join('');
  X.floor = R => { if (open(R)) { const T = R.S.quiet ? 0 : Math.max(0, ...FT.awake(R.S).map(e => R.w.packs[e.pk]?.S || 0)); return R.S.quiet ? '' : `${T ? `${pw(T)}, t` : 'T'}urn ${R.S.turn}`; } return `${pw(R.map.tier)}${R.S.quiet ? '' : `, turn ${R.S.turn}`}`; };
  // names over what lies in view: the strength and the word over whoever sleeps, and what opens what is under water
  X.names = R => { const S = R.S, p = O(R).p, o = []; for (const q of R.w.packs) if (S.ps[q.i] === 1 && q.mem.length) { const m = q.mem.reduce((a, b) => b.y < a.y ? b : a); if (FT.on(S, m.y, m.c)) o.push({ y: m.y, c: m.c, s: [q.n, `${q.S}, ${MIGHT.word(R.h, q.S).n}`] }); } for (const t of R.w.things) if ((t.k === 'sunk' || t.k === 'stair_shut' || t.k === 'stair') && FT.on(S, t.y, t.c)) o.push({ y: t.y, c: t.c, s: t.k === 'stair' ? [t.n] : [t.n, sunkSay(p, t.id)] }); return o; };
  X.wet = (R, y, c) => { const t = R.w.things.find(t => (t.k === 'sunk' || t.k === 'stair_shut') && Math.abs(t.y - y) <= 1 && Math.abs(t.c - c) <= 1); if (!t) return ''; return `<b>${esc(t.n)}${t.S ? ` ${t.S}` : ''}.</b> ${sunkSay(O(R).p, t.id)}`; };
  // after everything has been played out
  X.rest = R => { if (open(R)) uHunt.rest(R, q('#fight .g-ask')); if (R.ask) setTimeout(() => uAsk(R), R.way.won && !$('deep') && !calm() ? 1100 : 0); };
  // ---------- the panel in place of the cards ----------
  X.panel = (R, el) => {
    const S = R.S, b = OPEN.bell(R), row = (k, n, s, cl = '') => `<button class="bare g-b g-row ${cl}" data-g="p:${k}"><b>${n}</b><small>${s}</small></button>`, L = [];
    if (b?.near) { if (b.take) L.push(row('take', 'Take what it holds', ['', 'some salt', 'salt and gear for your hired hand', 'its best'][b.n], 'on')); if (b.ring) L.push(row('ring', b.n ? 'Ring it again' : 'Ring the bell', `${b.come} or more come from every side`, b.take ? '' : 'on')); }
    { const a = OPEN.PLACES[O(R).p].at.stair; if (a && OPEN.dry(R.h, O(R).p, 'stair') && Math.abs(S.me.y - a[0]) <= 1 && Math.abs(S.me.c - a[1]) <= 2) L.push(row('down', 'Go down the street', 'You go home first, and keep everything', 'on')); }
    // straight to him is always the first of them. The others: the landing if he needs it, then places that draw somebody away
    const H = OPEN.hunt(R.h),
      all = OPEN.targets(R, 99),
      on = O(R).to,
      him = all.find(t => t.id === 'hunt'),
      did = t => (t.k === 'pack' && t.id !== 'hunt' ? OPEN.worth(R.h, O(R).p, R.w.packs.find(p => p.key === t.id)) : 0),
      // where he would only get by waking somebody else comes after what he can walk to, what does nothing for the hunt after what does, and where the hunted one himself lies across the way comes last
      stop = t => { const p = across(R, t.y, t.c); return !p ? 0 : p.kind === 6 ? 3 : 1; },
      rest = all.filter(t => t !== him).map(t => ({ ...t, a: stop(t), w: H.left ? +!did(t) : 0, l: +!(t.k === 'land' && t.v < 0) })).sort((a, b) => a.l - b.l || (a.a > 2) - (b.a > 2) || a.w - b.w || a.a - b.a || a.v - b.v),
      say = t => {
        const p = t.k === 'pack' && R.w.packs.find(p => (t.id === 'hunt' ? p.kind === 6 : p.key === t.id));
        if (!p) return esc(t.s);
        const w = MIGHT.word(R.h, t === him ? H.S : p.S),
          d = t === him ? (H.left ? `${H.left}\u00a0with\u00a0${uHunt.pro(H.it)[1]}` : 'Alone') : uHunt.draws(H, did(t));
        return `<em class="mw ${w.cls}">${w.n}</em>${d ? `. ${d}` : ''}`;
      },
      num = t => (t === him ? +MIGHT.fmt(H.S) : t.k === 'pack' ? R.w.packs.find(p => p.key === t.id).S : ''),
      put = t => { const q = past(R, t.y, t.c); L.push(row(`t:${t.y},${t.c}`, `${esc(up(t.n))} <i class="g-rs">${num(t)}</i>`, `${say(t)}${q ? `${/[a-z>]$/.test(say(t)) ? '.' : ''} <i class="g-past">Past ${esc(q)}</i>` : ''}`, `${t === him ? 'goal' : ''} ${on && on === t.id ? 'sel' : ''}`)); };
    if (him && L.length < 3) put(him);
    for (const t of rest) if (L.length < 3 && !(b?.near && t.k !== 'pack')) put(t);
    uHtml(el, `<button class="bare g-plan" data-g="p:plan" aria-label="Plan of ${esc(R.map.n)}"><canvas></canvas></button><div class="g-rows">${L.join('')}</div>`); paint(q('canvas', el), R, el.clientWidth > el.clientHeight * 1.2 ? (el.clientHeight - 8) / R.w.h : Math.min((el.clientWidth - 12) / R.w.w, el.clientHeight * .52 / R.w.h));
  };
  // the whole place from above: who sleeps where, lanterns, chests, you, and the window
  function paint(cv, R, s, pick, large) {
    s = Math.max(2.4, s); const S = R.S, w = R.w, d = Math.min(3, devicePixelRatio || 1), x = cv.getContext('2d'); cv.width = Math.round(w.w * s * d); cv.height = Math.round(w.h * s * d); cv.style.width = w.w * s + 'px'; cv.style.height = w.h * s + 'px'; cv._s = s; x.setTransform(d, 0, 0, d, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(uSeaMap(O(R).p, seaOf(R), seaOf(R), uGates(O(R).p, R.h)).cv, 0, 0, w.w * s, w.h * s);
    const lit = OPEN.state(R.h).lit[O(R).p], dot = (y, c, r, f, st, lw = 1.2) => { x.beginPath(); x.arc((c + .5) * s, (y + .5) * s, r, 0, 7); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } }; x.lineJoin = 'round';
    const k = Math.max(2.2, s * .42); for (const p of w.packs) if (p.kind !== 6 && p.mem.length && S.ps[p.i] < 2 && p.key !== 'bell' && (!large || p.kind === 4)) dot(p.y, p.c, p.kind === 3 ? k * 1.35 : k, p.kind === 3 ? '#5a1510' : p.kind === 4 ? '#b9a7ff' : WC[MIGHT.word(R.h, p.S).k], '#05090b', 1);
    for (const t of w.things) { if (t.k === 'chest' && !t.used) { x.fillStyle = COL.amber; x.fillRect((t.c + .5) * s - k * .8, (t.y + .5) * s - k * .6, k * 1.6, k * 1.2); } if (t.k === 'land') { const on = lit.includes(t.id), l = OPEN.lamp(R, t.id); dot(t.y, t.c, k * 2, on && l ? '#ff9a3640' : null); dot(t.y, t.c, k * .95, on ? l ? '#ffcf7a' : '#8a6a3c' : '#05090b', '#ffcf7a', 1.3); } } 
    { const H = OPEN.huntUp(R); if (H && !large) { const im = ART.get('mon/' + OPEN.hunt(R.h).it.who), r = Math.max(8, k * 3); dot(H.y, H.c, r, '#0c1a1d'); if (im) { const a = im.width / im.height, w = r * 3.1, X0 = (H.c + .5) * s, Y0 = (H.y + .5) * s; x.save(); x.beginPath(); x.arc(X0, Y0, r, 0, 7); x.clip(); x.drawImage(im, X0 - w * a / 2, Y0 - r * 1.05, w * a, w); x.restore(); } dot(H.y, H.c, r, null, COL.amber, 1.8); } } if (pick) dot(pick[0], pick[1], k * 2.6, null, '#fff', 1.6); x.lineWidth = 1; x.strokeStyle = '#eee3cd99'; x.strokeRect(S.col * s + .5, S.top * s + .5, FT.cols(S) * s - 1, S.w.rows * s - 1); dot(S.me.y, S.me.c, k * 1.1, '#fff', '#05090b', 1.5);
  }
  // ---------- the large plan: tap a place, read it, go there ----------
  const WC = ['#8f9a97', '#8fd3cb', '#eee3cd', '#f3b561', '#ff7d63'];
  let sel = null; const spots = R => { const P = OPEN.PLACES[O(R).p], w = R.w, o = [], lit = OPEN.state(R.h).lit[P.id]; for (const p of w.packs) if (p.key !== 'bell' && (p.kind < 4 || p.mem.length && R.S.ps[p.i] < 2)) o.push({ id: p.key, y: p.y, c: p.c, n: p.n, p }); for (const t of w.things) { if (t.k === 'land') o.push({ id: t.id, y: t.y, c: t.c, n: t.n, land: 1, lit: lit.includes(t.id) }); if (t.k === 'chest') o.push({ id: t.id, y: t.y, c: t.c, n: 'A chest', chest: 1, used: t.used }); } if (P.bell) { const [y, c] = P.at.N; o.push({ id: 'N', y: y + 1, c, n: 'The bell', bell: 1 }); } if (P.stair) o.push({ id: 'stair', y: P.at.stair[0], c: P.at.stair[1], n: 'The way down', stair: 1 }); return o; };
  function big(R, ask) {
    const o = O(R),
      P = OPEN.PLACES[o.p],
      H = OPEN.hunt(R.h),
      at = OPEN.huntAt(R.h, o.p),
      him = OPEN.huntUp(R),
      L = spots(R),
      v = L.find(s => s.id === (him && at === sel ? him.key : sel)),
      n = (k, a) => `${k - a} more fight${k - a === 1 ? '' : 's'}`,
      m = R.h.open.ms,
      two = (g, s) => `<button class="bare g-b g-big go" data-g="p:${g}">${s}</button>`,
      go = v && two(`t:${v.y},${v.c}`, 'Walk there');
    // nothing tapped yet: how he stands, both ways to go about it, and the mission as a thing to know, not to do
    let b = him ? `<button class="bare g-b g-big" data-g="p:t:${him.y},${him.c}">Straight for ${esc(uThe(him.n))}</button>` : '',
      t = `<h2>${esc(R.map.n)}</h2>${uHunt.whom(H, o.p)}<p class="g-tp">Tap a place to see who is there.</p>${m && OPEN.MISSIONS[m.id].p === o.p && OPEN.stepText(R.h) ? `<p class="g-ms"><small>${esc(OPEN.MISSIONS[m.id].n)}, for ${esc(OPEN.MISSIONS[m.id].who)}</small>${esc(OPEN.stepText(R.h))}</p>` : ''}`;
    if (v?.p?.kind === 6) {
      t = `<h2>${esc(uHunt.who(H.it))} ${+MIGHT.fmt(H.S)}</h2>${uHunt.whom(H, o.p)}`;
      b = go;
    } else if (v?.p) {
      const p = v.p,
        on = p.mem.length && R.S.ps[p.i] < 2,
        met = OPEN.met(R.h, o.p, p.key),
        z = !met && p.kind < 4 && OPEN.prize(o.p, p.key, R.h),
        d = on && !p.wade ? uHunt.draws(H, OPEN.worth(R.h, o.p, p), 1) : '',
        c = OPEN.canCall(R);
      t = `<h2>${esc(v.n)} ${p.S}</h2><p>${on ? `${uMw(p.S)}. ${p.kind === 3 ? `${esc(FOES[P.boss.id].n)} and ${uHunt.num(p.mem.length - 1)} guards` : `${uCap1(uHunt.num(p.mem.length))} asleep`}.${p.wade ? ' They will wade off when they see you.' : ''}` : `Empty. They are back after ${n(o.back[p.key] || 0, o.fights)}.`}</p>${d ? `<p class="g-dw">${esc(d)}</p>` : ''}${on && p.bears ? `<p>One of them carries ${{ item: p.mem.find(m => m.carry?.k === 'item')?.carry.it.h ? 'gear for your hired hand' : 'gear for you', ember: 'an ember', chart: 'a chart' }[p.bears]}.</p>` : ''}${z ? `<p>The first time, it gives ${esc(z.n)}.</p>` : ''}${on && met && !OPEN.pay(R.h, p.S) ? '<p>It pays nothing now. You are far past it.</p>' : ''}${met ? `<p>${esc(OPEN.line(o.p, p.key))}</p>` : ''}`;
      b = go + (c && c.p === p && R.quiet ? `<button class="bare g-b g-big" data-g="p:call">Call them<small>${c.n} come to you</small></button>` : '');
    }
    if (v?.land) {
      t = `<h2>${esc(v.n)}</h2><p>${v.lit ? (OPEN.lamp(R, v.id) ? 'Its lantern is lit. It mends you, fills your flasks, and what you carry is safe from there on.' : `Its lantern is lit again after ${n(o.lamp[v.id], o.fights)}. What you carry is safe from there on.`) : 'A lantern you have not reached yet. Reach it once, and you can travel to it.'}</p>`;
      b = v.lit ? two(`jump:${v.id}`, 'Travel there') : go;
    }
    if (v?.chest) {
      t = `<h2>A chest</h2><p>${v.used ? `Empty. The sea fills it again after ${n(o.back['c' + v.id] || 0, o.fights)}.` : 'Nobody has opened it yet.'}</p>`;
      b = v.used ? '' : go;
    }
    if (v?.bell) {
      const q = o.bell;
      t = `<h2>The bell</h2><p>${q.n ? 'What it holds is still there.' : q.back > o.fights ? `It can be rung again after ${n(q.back, o.fights)}.` : 'Ring it and they come from every side. Up to three times, and each time it holds more.'}</p>`;
      b = go;
    }
    if (v?.stair) {
      t = '<h2>The way down</h2><p>A street goes down under the mud, with its lamps lit.</p>';
      b = go;
    }
    // under water: what it is, and what brings it up
    {
      const k = v?.p ? v.p.key : v?.id;
      if (v && ((v.p && v.p.kind < 4) || v.bell || v.stair) && !OPEN.dry(R.h, o.p, k)) {
        t = `<h2>${esc(v.n)}${v.stair ? '' : ` ${OPEN.S(o.p, k)}`}</h2><p class="lso"><i></i>${sunkSay(o.p, k)}</p>`;
        b = '';
      }
    }
    if (v && /p:t:/.test(b) && past(R, v.y, v.c)) t += `<p class="g-past">You meet ${esc(past(R, v.y, v.c))} on the way there.</p>`;
    if (!R.quiet) b = '<p>You can travel when the fight is over.</p>';
    ask.innerHTML = `<div class="g-sheet g-plans"><div class="g-map"><canvas></canvas>${spotsBut(o.p, him ? at : '', v?.id)}${him ? uHunt.mark(o.p, `data-g="p:at:${at}"`, v?.p?.kind === 6) : ''}</div><div class="g-maptx">${t}<div class="g-mapb">${b}<button class="bare g-b g-big" data-g="close">Close</button></div></div></div>`;
    ask.hidden = false;
    const cv = q('canvas', ask),
      wide = innerWidth > 560;
    paint(cv, R, Math.min((wide ? Math.min(innerWidth, 900) * 0.5 : innerWidth - 70) / R.w.w, (innerHeight - (wide ? 90 : v ? 330 : 440)) / R.w.h), v && !v.p && !v.bell && [v.y, v.c], 1);
    cv.onclick = e => {
      const r = cv.getBoundingClientRect(),
        y = (e.clientY - r.top) / cv._s - 0.5,
        c = (e.clientX - r.left) / cv._s - 0.5,
        k = spots(R).map(s => [Math.hypot(s.y - y, s.c - c), s]).sort((a, b) => a[0] - b[0])[0];
      sel = k && k[0] < 4 ? k[1].id : null;
      sfx('ui');
      big(R, ask);
    };
  }
  // the numbers on a shore (ladder.js), without the one he is standing on: his face is there
  const spotsBut = (p, k, on) => uSpots(p, { tap: 1, on }).split('<button').filter(s => !k || !s.includes(`data-g="p:at:${k}"`)).join('<button');
  // ---------- buttons ----------
  X.press = (R, k, b) => {
    const ask = q('#fight .g-ask'), v = k.split(':'); if (v[0] === 'pows') { sfx('open'); ask.innerHTML = `<div class="g-sheet g-pws"><h2>Your powers</h2>${R.way.pw.map(k => `<p>${uPic('skill/' + RULES[k].art, '')}<span><b>${esc(RULES[k].n)}</b> ${esc(DOWN.say(k))}</span></p>`).join('')}<button class="bare g-b g-big go" data-g="close">Back</button></div>`; ask.hidden = false; return; } if (v[0] === 'pow') return toast(`${RULES[b.dataset.v].n}. ${DOWN.say(b.dataset.v)}`, 3600); if (v[0] === 'hunt') { sfx('open'); return uHunt.sheet(R, ask); } if (v[0] === 'hq') return uHunt.pick(R, +v[1], ask); if (v[0] === 'at') { sel = v[1]; sfx('ui'); return big(R, ask); } if (v[0] === 'down') { X.town('atlas'); return acts.down(); } if (v[0] === 'plan') { sel = null; sfx('open'); return big(R, ask); } ask.hidden = true;
    if (v[0] === 't') { const [y, c] = v[1].split(',').map(Number), t = spotAt(R, y, c) || OPEN.targets(R, 99).find(t => t.y === y && t.c === c); O(R).to = t?.p?.kind === 6 ? 'hunt' : t?.id ?? null; return FIGHT.act(R => walk(R, y, c, named(R, y, c))); } if (v[0] === 'jump') return FIGHT.act(R => OPEN.jump(R, v[1])); if (v[0] === 'call') return FIGHT.act(R => OPEN.call(R)); if (v[0] === 'ring') { sfx('a_bell'); return FIGHT.act(R => OPEN.ring(R)); } if (v[0] === 'take') return FIGHT.act(R => OPEN.takeBell(R));
    if (v[0] === 'home') return FIGHT.act(R => OPEN.home(R)); if (v[0] === 'town') return X.town(v[1]); if (v[0] === 'quit') { DOWN.giveUp(R); return FIGHT.over(0); }
  };
  // the menu button: where you may go from here, and what leaving costs
  X.menu = (R, ask) => {
    const n = unsafeN(R), b = (g, t, s = '', cl = '') => `<button class="bare g-b g-big ${cl}" data-g="${g}">${t}${s ? `<small>${s}</small>` : ''}</button>`; if (!open(R)) ask.innerHTML = `<div class="g-sheet"><h2>${esc(R.map.n)}</h2><p>${R.way.bag.length ? `Give up now and the bag is lost, with ${R.way.bag.length} in it.` : 'Your deepest floor stays yours whatever happens.'} You can also close the game. The fight waits as it is.</p>${b('close', 'Go on', '', 'go')}${b('p:quit', 'Give up')}</div>`;
    else ask.innerHTML = `<div class="g-sheet"><h2>${esc(R.map.n)}</h2><p>${R.quiet ? 'Look after your things in town and come back to this square, or go home for good. Going home keeps everything.' : `Leave a fight and the trip is over, the same as falling.${n ? ` You lose the ${n} ${n === 1 ? 'thing' : 'things'} you have not taken to a landing.` : ''}`}</p>${b('close', 'Go on', '', 'go')}${R.quiet ? b('p:plan', 'Plan') + b('p:town:gear', 'To town for a while', 'gear, skills, tree') + b('p:home', 'Go home', 'ends the trip') : b('leave', 'Leave the fight', 'ends the trip')}</div>`; ask.hidden = false;
  }; const unsafeN = R => open(R) ? unsafe(R) : 0;
  // to town and back: the trip is written down as it stands, and taken up again with whatever you wear then
  X.town = t => { if (!C || !C.quiet) return; OPEN.bank(C); pend(); C = null; FIGHT.away(); F?.stop?.(); $('fight').hidden = true; changed(); tab = t; town(t); save(1); };
  X.back = () => { if (!h?.pending) return; mapGo(h.pending.map, uOutArt(h.pending.map), h.pending); };
  // the line under the header in town, while a trip waits
  X.bar = () => { let b = $('uback'); const on = !!(h?.pending && !C), n = on && h.pending.map.open ? OPEN.PLACES[h.pending.map.open].n : 'the fight'; document.body.classList.toggle('upback', on); if (!b) { b = document.createElement('button'); b.id = 'uback'; b.className = 'bare'; b.dataset.a = 'uback'; $('town').append(b); } b.hidden = !on; if (on) b.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>Back to ${esc(low(n))}</b><small>To the square you left</small></span>`; };
  // something else is begun while a trip waits: he goes home first, and keeps everything
  X.homeFirst = () => { const p = h?.pending; if (!p?.map?.open) return; const R = new Run(h, p.map, p); if (!R.quiet) return; OPEN.home(R); settle(h, R); changed(); toast(`You are home from ${low(R.map.n)}`); };
  // ---------- set out: a chart, a shore, or the way down (harbour.js) ----------
  // the shore from above, one place chosen, everything about it said, and one button. to: where he means to go first
  X.shut = () => !h || !OPEN.opens(h) || uShutT('shore'); X.to = null;
  // nothing on the shore has been tapped, or he himself: then the screen is about whom you go after
  const hunting = () => {
      const p = OPEN.state(h).p;
      return (!OPEN.all(p)[X.to] && !(X.to === 'stair' && OPEN.PLACES[p].stair)) || X.to === OPEN.huntAt(h, p);
    },
    chosen = () => X.to;
  // one place, read: how strong, how that is for him, what it does for the hunt, and what is there the first time if there is anything
  const spotOut = (p, k) => {
    const P = OPEN.PLACES[p],
      [n, kd, S] = k === 'stair' ? ['The way down', 0, 0] : OPEN.all(p)[k],
      dry = OPEN.dry(h, p, k),
      met = OPEN.met(h, p, k),
      z = !met && OPEN.prize(p, k, h),
      y = S && OPEN.pay(h, S),
      H = OPEN.hunt(h),
      d = S && dry && k !== 'N' ? uHunt.draws(H, OPEN.worth(h, p, { key: k, kind: kd }), 1) : '';
    return `<button class="bare obk" data-a="shrat" data-v="hunt"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(uHunt.who(H.it))}</button>${uWikiB('spot', `${p}.${k}`, n)}<h2>${esc(n)}${S ? ` <em>${S}</em>` : ''}</h2>${kd === 3 ? `<p class="lwho">${esc(FOES[P.boss.id].n)}</p>` : ''}${S ? `<p class="osw">${uMw(S)}</p>` : ''}${dry ? '' : `<p class="lso"><i></i>${sunkSay(p, k)}</p>`}${d ? `<p class="odr">${esc(d)}</p>` : ''}${z ? `<p class="opz">The first time, it gives <b>${esc(z.n)}</b>.</p>` : ''}${met ? `<p class="oln">${esc(OPEN.line(p, k))}</p>${y === 1 ? '' : `<p>${y ? 'It pays a third of what it did.' : 'It pays nothing now. You are far past it.'}</p>`}` : k === 'stair' && dry ? '<p>A street goes down under the mud, with its lamps lit.</p>' : ''}`;
  };
  X.out = () => {
    const s = OPEN.state(h);
    if (!OPEN.opens(h, s.p)) s.p = 'marsh';
    const p = s.p,
      P = OPEN.PLACES[p],
      L = OPEN.list(h),
      hu = hunting(),
      k = chosen(),
      at = OPEN.huntAt(h, p);
    setTimeout(() => {
      const c = q('.osm canvas');
      if (!c) return;
      const a = OPEN.sea(h),
        M2 = uSeaMap(p, a, a, uGates(p));
      c.width = M2.W;
      c.height = M2.H;
      c.getContext('2d').drawImage(M2.cv, 0, 0);
      if (!M2.tex)
        setTimeout(() => {
          const c = q('.osm canvas');
          if (c && OPEN.state(h).p === p) c.getContext('2d').drawImage(uSeaMap(p, a, a, uGates(p)).cv, 0, 0);
        }, 900);
    }, 0);
    return `<div class="oslip">${L.length > 1 ? `<div class="wsh">${L.map(k => `<button class="n ${k === p ? 'on' : ''}" data-a="oshore" data-v="${k}">${esc(OPEN.PLACES[k].n)}</button>`).join('')}</div>` : `<h1>${esc(P.n)}</h1>`}<div class="osg ${hu ? 'hun' : ''}"><div class="osm" style="aspect-ratio:${P.w}/${P.h};--ar:${P.w / P.h}"><canvas></canvas>${spotsBut(p, at, hu ? null : k)}${uHunt.mark(p, 'data-a="shrat" data-v="hunt"', hu)}</div><div class="ost">${hu ? uHunt.out(p) : spotOut(p, k)}</div></div></div>`;
  };
  // the lit button under it
  X.button = () => {
    if (hunting()) return uHunt.button();
    const p = OPEN.state(h).p,
      k = chosen(),
      f = GOAL.chartFor(h, OPEN.need(p, k));
    if (OPEN.dry(h, p, k)) return `<button class="go hd2" data-a="${k === 'stair' ? 'down' : 'oset'}" data-v="${k}">${k === 'stair' ? 'Go down' : `Go to ${esc(uThe(OPEN.all(p)[k][0]))}`}</button>`;
    return f.c && OPEN.sea(h) < OPEN.need(p, k) ? `<button class="go hd2" data-a="lrch" data-v="${f.c.id}">Take ${esc(ATL[f.c.cid].n)}<small>tier ${f.c.t}</small></button>` : '<button class="go hd2" data-a="hbgo" data-v="sea">Open the sea chart</button>';
  };
  acts.shrat = k => { if (C) return; X.to = k; sfx('tab'); HB.open('slip'); }; acts.oshore = p => { OPEN.state(h).p = p; X.to = null; sfx('tab'); save(); HB.open('slip'); };
  acts.uback = () => X.back();
  acts.oset = () => X.set(); acts.ohunt = () => X.set(1); X.set = hu => { const k = hu ? null : chosen(), p = OPEN.state(h).p, w = h.pending; if (w?.map?.open === p) { w.w.o.to = k; X.to = null; return X.back(); } X.homeFirst(); const M = OPEN.go(h, p); M.to = k; X.to = null; save(1); sfx('slam'); buzz('rare'); mapGo(M); };
  return X;
})();
// ================= the way down (10.0): the street, choosing where to start and what bends, two doors, the rope, and how it ended. Rules: down.js. Why: studio/descent/DESIGN.md =================
// one picture carries all of it: the drowned street, dark, with as many of its lamps lit as you have been past. deepBack(n) paints it, n lamps lit; the last one may come on late
const U_LAMPS = { p: [[.127, .345, .387], [.719, .426, .234], [.351, .462, .165], [.609, .483, .125], [.417, .497, .099], [.563, .507, .08], [.451, .515, .065], [.537, .521, .054], [.472, .526, .045], [.521, .529, .038], [.485, .532, .032], [.511, .535, .028]], l: [[.421, .294, .169], [.678, .429, .103], [.518, .49, .073], [.631, .525, .056], [.547, .548, .044], [.611, .565, .036], [.562, .578, .029], [.6, .588, .024], [.571, .596, .021], [.593, .602, .017], [.577, .607, .015], [.588, .611, .013]] };
const uTall = () => innerWidth / innerHeight < .8, uDeepLit = n => n <= 0 ? 0 : Math.min(11, Math.max(1, Math.round(n * .92)));
function uStreet(lit, o = {}) {
  const k = uTall() || !U_LAMPS.l ? 'p' : 'l', L = U_LAMPS[k], hole = L.slice(0, lit).map(([x, y, r]) => `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%,#000 0,#000 ${(r * 34).toFixed(1)}cqw,#0000 ${(r * 88).toFixed(1)}cqw)`).join(',') || 'linear-gradient(#0000,#0000)', next = L[lit] && o.next ? L[lit] : null;
  return `<div class="dst d${k}" aria-hidden="true"><i class="dk"></i><i class="lt" style="-webkit-mask-image:${hole};mask-image:${hole}"></i>${next ? `<i class="lt nx" style="--m:radial-gradient(circle at ${(next[0] * 100).toFixed(1)}% ${(next[1] * 100).toFixed(1)}%,#000 0,#000 ${(next[2] * 34).toFixed(1)}cqw,#0000 ${(next[2] * 88).toFixed(1)}cqw)"></i>` : ''}<b></b></div>`;
}
const uDeep = () => { let e = $('deep'); if (!e) { e = document.createElement('div'); e.id = 'deep'; document.body.append(e); } return e; }, uDeepOff = () => { const e = $('deep'); if (!e) return; if ($('kwt')) $('kwt').hidden = true; e.classList.add('off'); setTimeout(() => e.remove(), calm() ? 0 : 340); };
const uDPic = k => uPic('skill/' + RULES[k].art, ''), uPowCard = (id, i, on) => `<button class="dplt ${on ? 'on' : ''}" data-a="dpow" data-v="${id}" aria-pressed="${!!on}" style="--i:${i}">${uDPic(id)}<span><b>${esc(RULES[id].n)}</b><small>${esc(DOWN.say(id))}</small></span></button>`;
const uDWord = n => { const w = MIGHT.word(h, DOWN.tier(n)); return `<span class="dst1">Strength ${DOWN.tier(n)}</span> <em class="mw ${w.cls}">${w.n}</em>`; }, uDZ = { keep: 'item/x_fathom', nail: 'item/x_nail', pen: 'item/x_pen', sail: 'item/x_sail', bell: 'item/x_bell', named: 'item/u13', chisel: 'item/x_chisel' }, uZPic = id => uPic(uDZ[id], ''), uBackI = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// ---------- the gate ----------
let uDPick = [], uDFrom = 0;
// everything that hangs by the ropes, in one quiet row: lit once he has brought one up. What it is comes at a tap. Nothing here says what to fetch next
const uDPrizes = () => {
  const had = DOWN.state(h).had;
  return `<div class="dpr" role="group" aria-label="What hangs by the ropes">${Object.keys(DOWN.PRIZES).map(id => `<button class="bare ${had[id] ? 'had' : ''}" data-a="dprize" data-v="${id}" aria-label="${esc(DOWN.PRIZES[id].n)}${had[id] ? '' : ', not found yet'}">${uZPic(id)}</button>`).join('')}</div>`;
};
acts.dprize = (id, b) => {
  const p = DOWN.PRIZES[id];
  uTip(b, esc(p.n), `<p>${esc(p.d)}</p><p>${p.deep ? `Every rope from floor ${p.at} down gives one.` : `Hangs by the ropes from floor ${p.at} down. A rope gives what you have never had first.`}</p>`, 'prize', id);
};
function uGate() {
  const d = DOWN.state(h),
    L = DOWN.landings(h),
    dealt = d.deal,
    deal = DOWN.deal(h),
    mark = DOWN.mark(h);
  if (deal !== dealt) save(1); // or a reload would deal again
  if (!L.includes(uDFrom)) uDFrom = DOWN.from(h);
  uDPick = uDPick.filter(id => deal.includes(id));
  const i = L.indexOf(uDFrom),
    need = Math.min(DOWN.K.first, deal.length),
    left = need - uDPick.length,
    step = (v, off, say, sign) => (L.length > 1 ? `<button class="k-step" data-a="dfrom" data-v="${v}" ${off ? 'disabled' : ''} aria-label="${say}">${sign}</button>` : ''),
    say = mark ? `<p class="drc">Your deepest: <b>floor ${mark}</b></p>` : `<p>How far down can you get in one life? At every third floor a rope hangs. Go up with what you have won, or stake it and go on.</p>`,
    links = `${d.prz.length ? `<button class="dpzb k-text" data-a="dprz">Use what you brought up (${d.prz.length})</button>` : ''}${d.builds.length > 1 ? '<button class="dpzb k-text" data-a="dbuilds">Your builds down here</button>' : ''}`;
  uDeep().className = 'gate' + ($('deep').classList.contains('gate') ? ' still' : '');
  uDeep().innerHTML = `${uStreet(uDeepLit(mark || 1), { next: 1 })}<header><button class="bare dx" data-a="dclose" aria-label="Back to the harbour">${uBackI}</button><h1>The way down</h1>${say}</header><div class="dlk">${uDPrizes()}${links}</div>
  <section class="dgt"><div class="dfr">${step(-1, i <= 0, 'Start higher up', '&minus;')}<div><b>${uDFrom ? `Start at landing ${uDFrom}` : 'Start at the top'}</b><small>Floor ${uDFrom + 1} first: ${uDWord(uDFrom + 1)}</small></div>${step(1, i >= L.length - 1, 'Start lower down', '+')}</div>
  ${uDeepsHtml(uDFrom + 1) || (uDFrom + DOWN.K.step >= DOWN.K.fair ? uDeepsHtml(DOWN.K.fair + 1) : '')}
  <h2>${left > 0 ? `Take ${left === 2 ? 'two' : need > 1 ? 'one more' : 'one'} with you` : 'These bend how you fight, all the way down'}</h2><div class="dps">${deal.map((id, j) => uPowCard(id, j, uDPick.includes(id))).join('')}</div>
  <button class="go" data-a="dgo" ${left > 0 ? 'disabled' : ''}>Go down<small>${left > 0 ? 'choose first' : 'One life. The cold takes a tenth of it at every door'}</small></button></section>`;
  uDeepBind();
}
const uDeepBind = () => { const e = uDeep(); e.onclick = x => { const b = x.target.closest('[data-a]'); if (!b || b.disabled) return; x.stopPropagation(); wakeAudio(); acts[b.dataset.a]?.(b.dataset.v, b); }; };
acts.down = () => { if (!h || C && !C.over || !DOWN.opens(h)) return; shut(); { const c = !$('deep') && STORY.next(h); if (c?.id === 'way') { STORY.told(h, c); save(1); sfx('a_whale'); return uSight(c); } } uDFrom = -1; uDPick = []; sfx('a_whale'); uGate(); };
acts.dbuilds = () => { uDeepOff(); acts.builds(); }; acts.dprz = () => { uDeepOff(); acts.prizes(); }; acts.dclose = () => { if (C) return; sfx('close'); uDeepOff(); };
acts.dfrom = v => { const L = DOWN.landings(h), i = L.indexOf(uDFrom) + +v; if (L[i] != null) { uDFrom = L[i]; sfx('tab'); uGate(); } };
acts.dpow = id => { const i = uDPick.indexOf(id), need = Math.min(DOWN.K.first, DOWN.deal(h).length); if (i >= 0) uDPick.splice(i, 1); else { if (uDPick.length >= need) uDPick.shift(); uDPick.push(id); } sfx(i >= 0 ? 'tab' : 'boon'); buzz('tap'); uGate(); };
acts.dgo = () => { if (!P0) changed(); uShr.homeFirst(); const M = DOWN.start(h, uDFrom, uDPick.slice()); save(1); sfx('enter'); buzz('good'); mapGo(M, uOutArt(M)); };
// ---------- what has to be answered before the street goes on. Asked by c.js when everything has been played out ----------
let uAskT = 0; const uEarly = () => Date.now() - uAskT < 600; // a tap left over from the fight chooses nothing
function uAsk(R) { const A = R.ask; if (!A || C !== R || $('deep')?.matches('.doors:not(.off),.rope:not(.off)')) return; $('deep')?.remove(); uAskT = Date.now(); A.k === 'door' ? uDoors(R, A) : uRope(R, A); }
const uLifeB = (R, toll) => { const m = R.S.me, t = toll ? Math.min(DOWN.toll(R), m.hp - 1) : 0, w = v => (v / m.max * 100).toFixed(1); return `<div class="dlf"><span><i style="width:${w(m.hp - t)}%"></i>${t > 0 ? `<u style="left:${w(m.hp - t)}%;width:${w(t)}%"></u>` : ''}<b class="k-num">${m.hp} life${t > 0 ? `<small>${toll > 1 ? 'the next door' : 'the cold'} takes ${t}</small>` : ''}</b></span></div>`; }, uPowRow = L => L.length ? `<div class="dhas">${L.map(id => `<button class="bare" data-a="dread" data-v="${id}" aria-label="${esc(RULES[id].n)}">${uDPic(id)}</button>`).join('')}</div>` : '';
acts.dread = (id, b) => uTip(b, esc(RULES[id].n), `<p>${esc(DOWN.say(id))}</p>`, 'power', id);
const uGift = (R, g) => !g ? ['', '', ''] : g.k === 'power' ? [RULES[g.id].n, DOWN.say(g.id) + (R.way.pw.length >= DOWN.K.most ? ` It takes the place of ${RULES[R.way.pw[0]].n}.` : ''), uDPic(g.id)] : g.k === 'life' ? ['Rest', `Gives back ${Math.round(R.S.me.max * DOWN.K.mend)} life`, uPic('item/flask_life', '')] : ['A second prize', 'One more by the next rope', uPic('item/x_nail', '')];
// who is behind a door: the captain, those with him, those who come later, and what he has told them (down.js company). Doors from before 12.0 have neither name nor order
const uDFace = (x, cls = '') => `<i class="${cls}">${uPic('mon/' + x.k, '')}${x.n > 1 ? `<u class="k-num">${x.n}</u>` : ''}</i>`;
const uDN = L => esc(uAnd(L.map(x => (x.n > 1 ? x.s : '1 ' + x.s).replace(/^(\d+) /, '$1\u00a0')))), uDCo = q => { const W = DOWN.company(q); return `<span class="dwh2">${W.cap ? uDFace({ k: W.cap.k }, 'cp') : ''}${W.now.map(x => uDFace(x)).join('')}${W.late.length ? `<em></em>${W.late.map(x => uDFace(x, 'lt8')).join('')}` : ''}</span><span class="dco"><span>${W.cap ? `<b>${esc(W.cap.n)}</b>, captain${W.now.length ? `, with ${uDN(W.now)}` : ''}` : uDN(W.now)}.</span>${W.late.length ? `<span><b>Later:</b> ${uDN(W.late)}.</span>` : ''}${W.tr ? `<span><b>${W.cap ? `Captain is ${esc(W.tr.n)}` : `${esc(W.tr.n)} ${esc(W.tr.who)}`}:</b> ${esc(W.tr.d)}</span>` : ''}</span>${W.order ? `<span class="dor"><b>${esc(W.order.n)}</b> ${esc(W.order.d)}</span>` : ''}`; };
// what waits on this floor below 16: names in one line, all of it at a tap. The landing above has said it in full
const uDChips = n => { const L = DOWN.deeps(h, n); return L.length ? `<button class="bare ddw" data-a="dtip" data-v="${n}"><b>${L.length > 1 ? `${L.length} dangers` : 'A danger'}</b> ${L.map(k => esc(DOWN.DEEPS[k].n)).join(', ')}</button>` : ''; };
acts.dtip = (n, b) => uTip(b, 'On this floor', uDeepsList(DOWN.deeps(h, +n)));
function uDoors(R, A) {
  const n = A.L[0].n, kp = A.L[0].boss, line = kp && A.L[0].say || DOWN.line(h, n), same = A.L.every(x => x.hard === A.L[0].hard); let to = n; while (!DOWN.isLanding(to)) to++; sfx('a_creak');
  uDeep().className = 'doors'; uDeep().innerHTML = `${uStreet(uDeepLit(n), {})}<header><p class="k-lab">${kp ? 'The rope is behind this door' : `Next rope: floor ${to}`}</p><h1>Floor ${n}</h1><p class="dl">${uDWord(n)}</p>${line ? `<p class="dl ds">${esc(line)}</p>` : ''}</header>${uDChips(n)}
  <section class="dds n${A.L.length}">${A.L.map((q, i) => { if (q.boss) return `<button class="ddr kp" data-a="ddoor" data-v="${i}" style="--i:${i}"><span class="dwho">${uPic('mon/' + q.boss, '')}</span><b>${esc(BOSS[q.boss].n)}</b><span class="dgf"><small>${esc(BOSS[q.boss].d)} Win, and you are at the rope.</small></span></button>`;
    const [gn, gd, ga] = uGift(R, q.gift); return `<button class="ddr co" data-a="ddoor" data-v="${i}" style="--i:${i}">${q.name ? `<b>${esc(q.name)}</b>` : ''}${same ? '' : `<em class="mw ${q.hard ? 'm3' : 'm1'}">${q.hard ? 'The harder door' : 'The easier door'}</em>`}${uDCo(q)}<span class="dgf">${ga}<span><small>Win, and you get</small><strong>${esc(gn)}</strong><small>${esc(gd)}</small></span></span></button>`; }).join('')}</section>
  <footer>${uLifeB(R, 1)}${uPowRow(R.way.pw)}<button class="k-text" data-a="dout">Give up</button></footer>`; uDeepBind();
}
acts.ddoor = v => { if (!C?.ask || uEarly()) return; const q = C.ask.L[+v], R = C; uDeepOff(); sfx('slam'); buzz('place'); FIGHT.act(() => DOWN.enter(R, +v), 1); music(q.boss ? 'boss' : 'map', { bio: 8, boss: 0 }); pend(); };
// the same prize twice is one with a number. Up to two kinds say what they are for; more of them lie side by side and say it at a tap. fresh: what hung by this rope
const uDKinds = L => {
  const M = new Map();
  for (const z of L) M.set(z.id, (M.get(z.id) || 0) + 1);
  return [...M];
};
const uDPz = ([id, n], new_, i) => {
  const p = DOWN.PRIZES[id];
  return `<div class="dpz ${new_ ? 'nw' : ''}" style="--i:${i}">${uZPic(id)}<span><b>${p.n}${n > 1 ? `<em>${n}</em>` : ''}</b><small>${esc(p.d)}</small></span>${uWikiB('prize', id, p.n)}</div>`;
};
const uDTile = ([id, n], new_, i) => `<button class="bare dpt ${new_ ? 'nw' : ''}" data-a="dwhat" data-v="${id}" style="--i:${i}">${uZPic(id)}${n > 1 ? `<em>${n}</em>` : ''}<b>${DOWN.PRIZES[id].n}</b></button>`;
const uDPzs = (L, fresh = []) => {
  const K = uDKinds(L),
    few = K.length < 3,
    N = new Set(fresh.map(z => z.id));
  return `<div class="dbl ${few ? '' : 'tl'}">${K.map((q, i) => (few ? uDPz : uDTile)(q, N.has(q[0]), i)).join('')}</div>`;
};
acts.dwhat = (id, b) => uTip(b, esc(DOWN.PRIZES[id].n), `<p>${esc(DOWN.PRIZES[id].d)}</p>`, 'prize', id);
// what the next rope is certain to give, by name, and how many of those he knows besides
const uDOffer = o => {
  const L = o.sure.map(id => DOWN.PRIZES[id].n);
  return `<small class="dof">${o.k} more at floor ${o.n}${L.length ? `: <b>${esc(uAnd(o.more ? [...L, `${o.more} other${o.more > 1 ? 's' : ''}`] : L))}</b>` : ''}</small>`;
};
function uRope(R, A) {
  const W = R.way,
    bag = W.bag,
    o = DOWN.offer(R),
    all = bag.length === 1 ? 'it' : `all ${bag.length}`;
  sfx('a_bell');
  buzz('rare');
  uDeep().className = 'rope';
  uDeep().innerHTML = `${uStreet(uDeepLit(A.n), {})}<img class="drp" src="assets/prop/rope.webp" alt="" draggable="false"><header><p class="k-lab">${A.first ? 'Your deepest yet' : `Your deepest: floor ${DOWN.mark(h)}`}</p><h1>Landing ${A.n}</h1><p class="dl">Dot\u2019s rope hangs here. You rest, and one flask is filled.</p></header><section class="dbg"><h2>In your bag</h2>${uDPzs(bag, A.got)}${U_MORE1}</section>${uDeepsHtml(A.n + 1, `Below here, to floor ${o.n}`)}${uDChips(A.n + 1)}
  <section class="dch"><button class="side" data-a="dup"><span>Go up</span><small>Take ${all} home. The run ends here</small></button><button class="side stk" data-a="dstay"><span>Stake it and go on</span>${uDOffer(o)}<small>Floor ${A.n + 1}: ${uDWord(A.n + 1)}</small><small class="dls">Fall, and the bag is lost</small></button></section><footer>${uLifeB(R, 2)}${uPowRow(W.pw)}</footer>`;
  uDeepBind();
  uMoreCue($('deep').querySelector('.dbl'));
}
acts.dup = () => {
  if (uEarly() || !DOWN.up(C)) return;
  sfx('a_chain');
  FIGHT.over(0);
};
// he goes on: the rope is drawn up without him, then the doors. What he chose is written down at once
acts.dstay = () => {
  if (uEarly() || !DOWN.stay(C)) return;
  const R = C,
    e = $('deep');
  buzz('good');
  sfx('a_chain');
  pend();
  const on = () => {
    if (C !== R || $('deep') !== e) return;
    e.remove();
    uAsk(R);
  };
  if (calm()) return on();
  e.classList.add('gone');
  e.onclick = null;
  setTimeout(on, 760);
};
acts.dout = (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = C.way.bag.length ? 'Give up: lose the bag' : 'Tap again to give up'; return; } DOWN.giveUp(C); FIGHT.over(0); };
// ---------- how it ended ----------
let uDEnd = null;
function uDownEnd(R) {
  const why = R.way.quit ? '' : uTips(uTipsOf(R).map(w => [w.s, w.go, w.t])), r = DOWN.settle(h, R); if (r.opens.length) h.news = { from: r.lv.from, to: h.lvl, opens: r.opens }; C = null; F.stop(); $('fight').hidden = true; changed(); save(1); music(r.up ? 'win' : 'lose'); buzz(r.up ? 'rare' : 'deny'); town('atlas'); uDEnd = r;
  const
    // how far, and against what: his own record, or that of this build if he has taken more than one down
    mark = r.better ? `<b>Your deepest yet: floor ${r.mark}.</b>${r.was ? ` It was ${r.was}.` : ''}` : r.mine && DOWN.state(h).builds.length > 1 ? `Floor ${r.mine} is the deepest for this build, ${esc(r.build)}.` : r.mark ? `Your deepest is floor ${r.mark}.` : '';
  uDPick = [];
  uDFrom = DOWN.from(h);
  uDeep().className = 'end ' + (r.up ? 'up' : 'lost');
  uDeep().innerHTML = `${uStreet(uDeepLit(r.mark), {})}<header><p class="k-lab">${r.up ? 'Up by the rope from' : r.quit ? 'You gave up on' : 'You fell on'}</p><h1>Floor ${Math.max(1, r.n)}</h1><p class="dl">${mark}</p></header>
  <section class="des">${r.up ? `<h2>You brought up</h2>${uDPzs(r.prizes)}${U_MORE1}${r.prizes.every(z => z.id === 'bell') ? '' : `<button class="k-text" data-a="dprz">Use ${r.prizes.length > 1 ? 'them' : 'it'} now</button>`}` : `${r.quit ? '' : `<p class="dby">${esc(uLeftT(r.left, R.S.by))}</p>${uLeftB(r.left)}`}${why}${r.lost.length ? `<div class="dlo"><span>Lost with the bag</span>${uDKinds(r.lost).map(([id, n]) => `<i title="${esc(DOWN.PRIZES[id].n)}">${uZPic(id)}${n > 1 ? `<em>${n}</em>` : ''}</i>`).join('')}</div>` : ''}`}</section>
  <section class="dch"><button class="side" data-a="dhome"><span>To the harbour</span></button><button class="go" data-a="dagain"><span>Go down again</span></button></section>`;
  uDeepBind();
  uMoreCue($('deep').querySelector('.dbl'));
  // a level reached down there is told here, once the page has been seen
  if (r.lv?.to > r.lv?.from) setTimeout(() => { if (!$('deep')?.classList.contains('end') || uPrize.up()) return; delete h.news; save(); uLevelMoment({ from: r.lv.from, to: r.lv.to, opens: r.opens }); }, calm() ? 0 : 1400);
}
acts.dagain = () => { delete h.news; uGate(); }; acts.dhome = () => { uDeepOff(); town('atlas'); uOwed(); };
// ---------- what came up with you: one prize, one thing to use it on, and what it will do said before the tap ----------
let uZ = null, uZT = null, uZO = {}; const uWornI = it => [...Object.values(h.gear), ...Object.values(h.hgear)].includes(it), uZAll = z => DOWN.onChart(z.id) ? h.charts : [...Object.values(h.gear), ...Object.values(h.hgear), ...h.bag].filter(Boolean);
acts.prizes = () => { uZ = uZT = null; uZO = {}; uPrizes(); };
function uPrizes() {
  const L = DOWN.state(h).prz; if (!uZ) return sheet(`<h2>From the way down</h2>${L.length ? `<p class="dim">Each works once.</p>${L.map((z, i) => z.id !== 'nail' && z.id !== 'named' && L.findIndex(q => q.id === z.id) < i ? '' : `<button class="k-line opj zl" data-a="zpick" data-v="${i}">${uZPic(z.id)}<span>${DOWN.PRIZES[z.id].n}${z.id === 'nail' ? `, to tier ${DOWN.nailT(h, z)}` : (n => n > 1 ? `, ${n}` : '')(L.filter(q => q.id === z.id).length)}<small>${esc(DOWN.PRIZES[z.id].d)}</small></span><em>Use</em></button>`).join('')}` : '<p>Nothing yet. What you bring up by the rope is kept here until you use it.</p>'}${DOWN.state(h).bell ? `<p class="bbz">${uBellI()}<b class="k-num">${DOWN.state(h).bell}</b> bell bronze. Open a Named item in Gear and choose Blend.</p>` : ''}`, 'cloth');
  const z = uZ, on = DOWN.onChart(z.id), P = DOWN.PRIZES[z.id]; if (z.id === 'named') return sheet(uNamedPick(z), 'cloth'); if (!uZT) { const ok = uZAll(z).filter(t => !DOWN.whyNot(h, z, t)).sort((a, b) => on ? b.t - a.t : uWornI(b) - uWornI(a) || b.r - a.r || b.t - a.t).slice(0, 24); return sheet(`<h2>${P.n}</h2><p>${esc(P.d)}</p>${ok.map(t => on ? `<button class="k-line opj" data-a="ztake" data-v="${t.id}"><span>${esc(EG.chartName(t))}<small>Tier ${t.t}${t.m.length ? `, ${t.m.length} danger${t.m.length > 1 ? 's' : ''}` : ''}</small></span><em>Choose</em></button>` : `<button class="k-line opj zl" data-a="ztake" data-v="${t.id}">${itArt(t)}<span><b>${esc(GEAR.itemName(t))}</b><small>Tier ${t.t}, ${uWornI(t) ? 'worn' : 'in your bag'}</small></span><em>Choose</em></button>`).join('') || `<p class="dim">${on ? z.id === 'pen' ? 'None of your charts has a danger on it. Roll some under Prepare first.' : 'You have no chart to put it on.' : 'Nothing you wear or carry can take it.'}</p>`}<div class="foot"><button data-a="prizes">Back</button></div>`, 'cloth'); }
  const t = uZT, opt = (k, v, n, d, pic = '') => `<button class="k-line opj ${pic ? 'zl' : ''} ${uZO[k] === v ? 'on' : ''}" data-a="zopt" data-k="${k}" data-v="${v}">${pic}<span>${esc(n)}<small>${esc(d)}</small></span></button>`; let body = '', ready = true;
  if (z.id === 'keep') { body = `<p>Which power goes with ${esc(EG.chartName(t))}, tier ${t.t}?</p>${z.pw.map(p => opt('pw', p, RULES[p].n, DOWN.say(p), uDPic(p))).join('')}`; ready = !!uZO.pw; } if (z.id === 'sail') body = `<p>Win ${esc(EG.chartName(t))}, tier ${t.t}, and it comes back to you, once. Lures do not.</p>`;
  if (z.id === 'pen') { body = `<h3>Strike out</h3>${t.m.map(i => opt('out', i, CHARTMOD[i].n || '', CHARTMOD[i].t)).join('')}<h3>Write in</h3>${DOWN.penCan(t).map(M => opt('to', M.id, M.n || '', M.t)).join('')}`; ready = uZO.out != null && uZO.to != null; }
  if (z.id === 'nail') { const c = { ...JSON.parse(JSON.stringify(t)), t: DOWN.nailT(h, z) }, a = GEAR.lines(t, P0.K.s), b = GEAR.lines(c, P0.K.s), A = GEAR.amounts(t), B = GEAR.amounts(c), N = { strike: 'Strike', guard: 'Guard', craft: 'Craft', life: 'Life' }; body = `<p>${esc(GEAR.itemName(t))} goes from tier ${t.t} to <b>tier ${c.t}</b>.</p>${Object.keys(B).map(k => `<p class="dim">${N[k] || k} ${Math.round(A[k] || 0)} <b>to ${Math.round(B[k])}</b></p>`).join('')}`; }
  if (z.id === 'chisel') { const was = t.l.find(k => GEAR.PATCH[k]); body = `<p>Now: ${esc(GEAR.lineText(was, P0.K.s))}</p><h3>In its place</h3>${DOWN.chiselCan(h, t).sort((a, b) => h.deck.includes(GEAR.PATCH[b].card) - h.deck.includes(GEAR.PATCH[a].card)).map(k => opt('to', k, GEAR.lineText(k, P0.K.s), h.deck.includes(GEAR.PATCH[k].card) ? 'A card in your deck' : 'Not in your deck now')).join('')}`; ready = !!uZO.to; }
  sheet(`<h2>${P.n}</h2>${body}<div class="foot"><button data-a="zback">Back</button><button class="go sp" data-a="zdo" ${ready ? '' : 'disabled'}>${{ keep: 'Put it on this chart', sail: 'Mark this chart', pen: 'Write it in', nail: 'Raise it', chisel: 'Cut this line' }[z.id]}</button></div>`, 'cloth');
}
acts.zpick = i => { uZ = DOWN.state(h).prz[+i]; uZT = null; uZO = {}; if (uZ) uPrizes(); }; acts.ztake = id => { uZT = uZAll(uZ).find(t => String(t.id) === id); if (uZ.id === 'keep' && uZ.pw.length === 1) uZO.pw = uZ.pw[0]; uPrizes(); }; acts.zback = () => { uZT = null; uZO = {}; uPrizes(); };
acts.zopt = (v, b) => { uZO[b.dataset.k] = v; sfx('tab'); const y = $('sheet').scrollTop; uPrizes(); $('sheet').scrollTop = y; };
acts.zdo = () => { const z = uZ, t = uZT; if (!DOWN.use(h, z, t, uZO)) return toast('That cannot be done'); sfx('craft'); buzz('rare'); changed(); save(1); const say = { keep: () => `${RULES[t.kp].n} goes with ${EG.chartName(t)}`, sail: () => `Win ${EG.chartName(t)} and it comes back`, pen: () => 'Written in', nail: () => `${GEAR.itemName(t)} is tier ${t.t} now`, chisel: () => GEAR.PATCH[uZO.to].d.replace(/\.$/, '') }[z.id](); uZ = uZT = null; uZO = {}; shut(); town(tab); toast(say, 3200); };
// ================= the endgame on the screen (10.0): what waits below floor 16, whose record it is, choosing a Named item brought up, and two Named items made into one. Rules: down.js, build10.js. Why: studio/ten/ENDGAME.md =================
// ---------- what waits on a floor. The same for this character every time, so that he can go home and come back ready for it ----------
const uDeepsN = n => DOWN.isLanding(n) ? n : n + DOWN.K.step - n % DOWN.K.step, uDeepsList = L => L.length ? `<div class="dgl">${L.map(k => `<p><b>${esc(DOWN.DEEPS[k].n)}</b> ${esc(DOWN.DEEPS[k].t)}.</p>`).join('')}</div>` : '';
const uDeepsHtml = (n, head) => { const L = DOWN.deeps(h, n), to = uDeepsN(n); return L.length ? `<div class="ddn"><h2>${head || `Floors ${to - 2 > DOWN.K.fair ? to - 2 : DOWN.K.fair + 1} to ${to}`}</h2>${uDeepsList(L)}</div>` : ''; };
// ---------- the deepest floor of each build ----------
const uBuildsHtml = () => { const L = DOWN.state(h).builds, me = DOWN.build_(h).k; return L.length ? L.map(b => `<div class="blr ${b.k === me ? 'on' : ''}"><span><b>${esc(b.n)}</b><small>${b.w.length ? esc(b.w.join(', ')) : 'Nothing with a name worn'}</small></span><em class="k-num">Floor ${b.f}</em></div>`).join('') : '<p class="dim">No floor cleared yet.</p>'; };
acts.builds = () => sheet(`<h2>Your builds, and how deep they went</h2><p class="dim">A build is named after the great stones on your tree. Change them and you begin another.</p>${uBuildsHtml()}<div class="foot"><button data-a="shut">Close</button></div>`, 'cloth');
// ---------- one of two Named items, chosen at home ----------
const uNamedPick = z => { const T = z.L.map(i => GEAR.named(i, Math.max(1, h.maxTier || 1))); for (const t of T) t.roll = 1; return `<h2>Choose one of these</h2><p class="dim">The other one is lost.</p>${T.map((t, j) => { const w = Object.values(h.gear).some(g => g && GEAR.uOf(g).includes(t.u)); return `<div class="bnd"><div class="bnh"><span class="ipc r3">${itArt(t)}</span><span><b>${esc(GEAR.itemName(t))}</b><small>${esc(GEAR.SLOT[GEAR.kind(t)]?.[0] || 'Ring')}, tier ${t.t}${w ? '. You wear one' : ''}</small></span></div>${GEAR.lines(t, P0.K.s).map(l => `<p>${uKw(esc(l))}</p>`).join('')}<button class="k-line" data-a="ntake" data-v="${z.L[j]}"><span>Take this one</span></button></div>`; }).join('')}<div class="foot"><button data-a="prizes">Later</button></div>`; };
acts.ntake = u => { const z = uZ; if (!z || z.id !== 'named') return; const y = DOWN.whyNot(h, z, 1); if (y) return toast(y); if (!DOWN.use(h, z, 1, { u: +u })) return toast('That cannot be done'); uZ = null; const it = h.bag[0]; save(1); town('gear'); shut(); uPrize.show(uPrize.item(it), { done: () => acts.item(it.id) }); };
// ---------- two into one ----------
let bS = { a: null, b: null, swap: 0, sure: 0 }; const uBellI = () => uPic('item/x_bell', ''), uBells = () => DOWN.state(h).bell, uMayBlend = it => GEAR.canBlend(it) && (uBells() > 0 || DOWN.mark(h) >= DOWN.K.fair);
acts.blend = id => { bS = { a: id || iS.id, b: null, swap: 0, sure: 0 }; uBlend(); }; acts.blpick = id => { bS.b = id; bS.swap = bS.sure = 0; uBlend(); }; acts.blswap = () => { bS.swap ^= 1; bS.sure = 0; sfx('tab'); uBlend(); }; acts.blback = () => { if (bS.b) { bS.b = null; return uBlend(); } iS = { id: bS.a, s: null, e: null, sure: 0 }; uItem(); };
function uBlend() {
  const a0 = uFindIt(bS.a); if (!a0) return shut(); const n = uBells(), L = DOWN.blendWith(h, a0);
  if (!bS.b) return sheet(`<h2>Blend ${esc(GEAR.itemName(a0))}</h2><p>Bell bronze makes one item out of two Named ones of the same kind. It keeps the rules of both, and what both of them have counts once. The second item is used up for good, and a blend can never be blended again.</p><p class="bbz">${uBellI()}<b class="k-num">${n}</b> bell bronze${n ? '' : `. A landing gives it from floor ${DOWN.PRIZES.bell.at} of the way down`}</p>${L.length ? `<h3>With which?</h3>${L.map(b => `<button class="k-line opj zl" data-a="blpick" data-v="${b.id}">${itArt(b)}<span><b>${esc(GEAR.itemName(b))}</b><small>${uTworn(b) ? 'Worn. ' : ''}${GEAR.lines(b, P0.K.s).map(esc).join(' ')}</small></span></button>`).join('')}` : `<p class="dim">You have no other Named ${esc((GEAR.SLOT[GEAR.kind(a0)]?.[0] || 'ring').toLowerCase())} that is not blended already.</p>`}<div class="foot"><button data-a="blback">Back</button></div>`, 'itx r3');
  const b0 = uFindIt(bS.b); if (!b0) { bS.b = null; return uBlend(); } const [a, b] = bS.swap ? [b0, a0] : [a0, b0], N = GEAR.blended(a, b), A = GEAR.amounts(a), Z = GEAR.amounts(N), same = Object.keys(GEAR.rulesOf(a)).filter(k => GEAR.rulesOf(b)[k]), sl = uTworn(a) || uTworn(b) || GEAR.kind(a).replace(/^ring$/, 'ring1'), g = { ...h.gear }; for (const k in g) if (g[k] === a || g[k] === b) g[k] = null; const K0 = P0.K, K1 = GEAR.kit({ ...h, gear: { ...g, [sl]: N } }), C_ = h.deck.filter(Boolean).filter(c => uCardSay(K0, c) !== uCardSay(K1, c) || K0.cards[c].cost !== K1.cards[c].cost);
  sheet(`<div class="blp"><span class="ipc r3">${itArt(a)}</span><i>and</i><span class="ipc r3">${itArt(b)}</span></div><h2>${esc(GEAR.itemName(N))}</h2><p class="cxk">Named, tier ${N.t}. ${Object.keys(Z).map(k => `${GEAR.AM[k].n} ${Z[k]}${A[k] !== Z[k] ? ` (was ${A[k] || 0})` : ''}`).join(', ')}</p>
  <p class="giv"><b>${esc(GEAR.itemName(b))} is used up for good.</b> It takes 1 of your ${n} bell bronze. This cannot be undone.</p>
  <div class="iln">${GEAR.lines(N, K1.s).map(l => `<p>${uKw(esc(l))}</p>`).join('')}</div>${same.length ? `<p class="dim">Both have ${uJoinN(same.map(k => RULES[k].n))}. It counts once.</p>` : ''}${C_.length ? `<h3>${sl && !uTworn(a) && !uTworn(b) ? 'Worn, it would change' : 'The cards it changes'}</h3>${C_.map(c => `<p><b>${esc(CARDS[c].n)}.</b> ${uDiff(uCardSay(K0, c), uCardSay(K1, c))[1]}</p>`).join('')}` : ''}
  <button class="k-text" data-a="blswap">Use the shape and amounts of ${esc(GEAR.itemName(b))}</button><div class="foot ift"><button data-a="blback">Back</button><button class="go" data-a="bldo" ${n ? '' : 'disabled'}>${n ? bS.sure ? 'Yes, make them one' : 'Make them one' : 'You need bell bronze'}</button></div>`, 'itx r3');
}
acts.bldo = () => { const a0 = uFindIt(bS.a), b0 = uFindIt(bS.b); if (!a0 || !b0) return; if (!bS.sure) { bS.sure = 1; return uBlend(); } const [a, b] = bS.swap ? [b0, a0] : [a0, b0], sl = uTworn(b); if (!DOWN.blend(h, a, b)) return toast('That cannot be done'); /* one of them was worn: the blend is worn in its place */ if (sl && !uTworn(a)) { const i = h.bag.indexOf(a); if (i >= 0) { h.bag.splice(i, 1); h.gear[sl] = a; } } changed(); save(1); if (tab === 'gear') town(); sfx('craft'); shut(); uPrize.show({ ...uPrize.item(a), kind: 'Two made into one' }, { done: () => { iS = { id: a.id, s: null, e: null, sure: 0 }; uItem(); } }); };
// ================= what a thing is, said where it is touched: a small card beside the finger. The nine words, lures, Rough marks, and whatever lies in the spoils of a map =================
// uTip(el, title, html, kind, id) puts the card by el, with a way to that entry of the encyclopaedia. acts.what(k): U_TELL below, asked for by name from any screen
const uTip = (el, title, html, kind, id) => { const t = $('kwt'), r = el.getBoundingClientRect(); t.innerHTML = `<b>${title}</b>${html}${kind ? uWikiT(kind, id) : ''}`; t.hidden = false; const w = t.offsetWidth, hh = t.offsetHeight; t.style.left = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12) + 'px'; t.style.top = clamp(r.top - hh - 8 > 8 ? r.top - hh - 8 : r.bottom + 8, 8, Math.max(8, innerHeight - hh - 8)) + 'px'; };
const uLureHow = () => uShutT('hooks') ? 'You can set lures once they have opened in the harbour.' : 'Set it on Set out, under Prepare.', uLurePay = () => Math.max(1, Math.round(GEAR.salt(EG.topTier(h)) * PRICE.lure));
const U_TELL = {
  lure: () => ['A lure', `<p>It adds one thing to one map: more letters, a chest, a sure find.</p><p>${uLureHow()} It needs a chart. It is used up when you go, whether you win or fall.</p><p>About one won map in five leaves a lure.${uShutT('market') ? '' : ` The Market sells them for about ${uLurePay()} salt.`}</p>`],
  rough: () => { const n = Object.keys(h.rough || {}).length; return ['A Rough mark', `<p>Win a place at tier ${EG.ROUGH_T} or higher with two dangers or more on its chart. It is marked for good, once for each place.</p><p>Every two marks give a Soundings point. With ${INVITE.need} you are sent an Invitation to the Harbourmaster. You have ${n}.</p><p>Rolling dangers costs salt. They make the map harder, and it pays more.</p>`]; },
};
acts.what = (k, el) => { const q = U_TELL[k]?.(); if (q) uTip(el, ...q, 'word', k); };
const uWhat = (k, label) => `<button class="k-text whb" data-a="what" data-v="${k}">${label}</button>`;
// the small things a map left: what each is, what it does, and where it is used
const U_LOOT = {
  chart: (k, n) => [n, '<p>It opens this place once. Choose it on Set out.</p>'],
  cur: k => [CUR[k].n, `<p>${esc(GEAR.EMBER[k].d)}</p><p>Open an item in Gear to use it.</p>`],
  rig: k => [RIGS[k].n, `<p>${esc(RIGS[k].d)}</p><p>You put it on a card in Skills.</p>`],
  letter: k => { const L = LETTER[k], n = h.letters[k] || 0; return [`From ${esc(L.n)}`, `<p>${L.need} of these can be traded for: ${esc(EG.pays(h, L).n)}.</p><p>You have ${n}.</p>`]; },
  lure: k => [LURE[k].n, `<p>A lure. ${esc(LURE[k].d)}</p><p>${uLureHow()} It works on one map with a chart, and is used up whether you win or fall.</p>`],
  key: k => [EG.keyName(k), k === 'inv' ? '<p>It opens the Harbourmaster\'s office, once. It is under Keys on Set out.</p>' : '<p>One Seal from each of the three gates opens the Gravetide. They are under Keys on Set out.</p>'],
};
acts.tinfo = (v, el) => { const q = U_LOOT[el.dataset.k]?.(el.dataset.key, v); q ? uTip(el, ...q, { cur: 'ember' }[el.dataset.k] || el.dataset.k, el.dataset.key) : toast(v); };

// ================= the encyclopaedia, opened at one entry over whatever is on the screen =================
// uWiki(kind, id): kind is word card rig item foe boss rival danger place letter lure ember stone hand and so on (any kind in studio/wiki), id what the rules call it. For 'item' it may be the item itself or its id in the bag. Without an id: the list of that kind. Without either: the contents.
// It lies over the game in a frame of its own, from the same folder, so nothing under it is touched: a fight waits, a sheet stays open, a list keeps its place. Close, Escape and the browser's Back put it away.
// uWikiB(kind, id, name) is the small book beside a thing, uWikiT(kind, id, words) the same as words. Never a second meaning for a tap that already does something
const U_BOOK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg>';
const uWikiB = (kind, id, name = '') => `<button class="bare wkb" data-a="wiki" data-v="${kind}:${esc(id ?? '')}" aria-label="Read about ${esc(name || 'this')}">${U_BOOK}</button>`, uWikiT = (kind, id, words = 'Read more') => `<button class="k-text whb" data-a="wiki" data-v="${kind}:${esc(id ?? '')}">${words}</button>`;
const uSlug = s => String(s).toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, '-');
function uWikiAt(kind, id) { // the address in the book
  if (!kind) return 'home'; const none = id == null || id === '';
  if (kind === 'item') { const it = typeof id === 'object' && id ? id : h && uFindIt(id); if (!it) return 'items'; return it.h ? 'hbase/' + it.b : it.kp != null ? 'kept/' + it.kp : it.u != null ? 'named/' + it.u : 'base/' + it.b; }
  if (none) return kind + '/'; if (kind === 'word') { const k = { breath: 'how/breath', strike: 'how/amounts', craft: 'how/amounts', life: 'how/amounts', behind: 'how/behind', din: 'how/din', foot: 'how/footing', wave: 'how/waves', free: 'how/free', rush: 'how/rush', light: 'how/light', marks: 'how/marks', turn: 'how/turn', power: 'shores', prize: 'how/prize', rig: 'rig/', lure: 'lure/', rough: 'chart/rough' }[id]; if (k) return k; }
  if (kind === 'foe' && PROPS[id] || kind === 'ground') return 'how/' + id; if (kind === 'pack') return 'pack/' + uSlug(id);
  if (kind === 'foe' && FOES[id]?.rival) return 'rival/' + id; if ((kind === 'foe' || kind === 'boss') && FOES[id]?.rival) return 'rival/' + id; if (kind === 'boss' || kind === 'foe' && BOSS[id]) return 'boss/' + (BOSSES[id]?.art || id); if (kind === 'place' && id === 'harbour') return 'boss/b_harbour'; if (kind === 'spot') { const [p, k] = String(id).split('.'), q = OPEN.all(p)?.[k]; return k === 'stair' ? 'down' : q ? `spot/${p}-${uSlug(q[0])}` : 'shore/' + p; } if (kind === 'key') return 'charts'; return `${kind}/${id}`;
}
const uWikiUp = () => { const b = $('book'); return !!b && !b.hidden; };
function uWiki(kind, id) {
  const at = uWikiAt(kind, id), s = h && P0?.K?.s, fig = s ? { s: Math.round(s.strike), g: Math.round(s.guard), c: Math.round(s.craft), l: Math.round(s.life) } : null; let b = $('book'); if (!uWikiUp()) uWiki.back = document.activeElement; if (!$('kwt').hidden && !document.activeElement?.closest?.('#kwt')) uUnkw(); buzz('tap');
  if (!b) { b = document.createElement('div'); b.id = 'book'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Encyclopaedia'); b.innerHTML = '<p>Opening the encyclopaedia.</p><button class="k-x" aria-label="Close the encyclopaedia">&times;</button>'; b.querySelector('button').onclick = e => { e.stopPropagation(); uWikiShut(); }; document.body.append(b); }
  b.hidden = false; b.querySelector('button').focus({ preventScroll: true }); let f = b.querySelector('iframe'); const W = f?.contentWindow; if (W?.WIKI) return W.WIKI.go(at, fig);
  f?.remove(); f = document.createElement('iframe'); f.title = 'Encyclopaedia'; f.src = `wiki/index.html?in=1${fig ? `&s=${fig.s}&g=${fig.g}&c=${fig.c}&l=${fig.l}` : ''}#${at}`; const p = b.querySelector('p'); p.textContent = 'Opening the encyclopaedia.'; f.onload = () => { if (!f.contentWindow?.WIKI) p.textContent = 'The encyclopaedia could not be opened. Close it and try again.', f.remove(); else f.classList.add('on'); }; b.append(f);
}
function uWikiShut() { const b = $('book'); if (!uWikiUp()) return; b.hidden = true; sfx('close'); const e = uWiki.back; uWiki.back = null; if (e?.isConnected) e.focus?.({ preventScroll: true }); else window.focus(); }
acts.wiki = v => { const [, k, id] = /^([^:]*):?(.*)$/s.exec(v || ''); uWiki(k || undefined, id); };
// while it is open no key reaches the game under it
addEventListener('keydown', e => { if (!uWikiUp()) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); uWikiShut(); } }, true);
