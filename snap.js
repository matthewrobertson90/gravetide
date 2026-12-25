'use strict';
// GRAVETIDE - a fight written down exactly as it stands, and read back. So closing the page is neither a way out nor a loss: SNAP.of(C) is plain data for the save, SNAP.back(h, s) is the same fight again. No DOM in here. Loaded after open.js.
// What belongs to the hero or can be worked out again (sheet, skills) is not written, only named. Everything is walked in one order, so that what two places share is shared again afterwards.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./open.js'), require('./engine.js'));
const SNAP = (() => {
  const X = {}, V = 1, names = C => [['h', C.h], ['D', C.D], ['S', C.S], ['K', C.K], ['o', C.h.open], ['P', C.W?.P]].filter(q => q[1] && typeof q[1] === 'object');
  X.of = C => {
    if (!C || C.over) return null; const own = new Map(names(C).map(([k, v]) => [v, k])), at = new Map(); let n = 0;
    const go = v => {
      if (v === undefined) return { $u: 1 }; if (typeof v === 'number' && !Number.isFinite(v)) return { $n: String(v) }; if (typeof v === 'function') return { $u: 1 }; if (v === null || typeof v !== 'object') return v;
      if (own.has(v)) return { $k: own.get(v) }; if (at.has(v)) return { $r: at.get(v) }; if (v instanceof WeakMap || v instanceof WeakSet) return { $w: v instanceof WeakMap ? 1 : 2 }; at.set(v, n++);
      if (Array.isArray(v)) return v.map(go); if (v instanceof Map) return { $m: [...v].map(([a, b]) => [go(a), go(b)]) }; if (v instanceof Set) return { $s: [...v].map(go) };
      const o = {}; for (const k of Object.keys(v)) if (!(v === C && (k === 'ev' || k === 'tm'))) o[k] = go(v[k]); return o;
    }; const c = go(C); return { v: V, g: SAVE_GEN, c };
  };
  X.back = (h, s) => {
    if (!s || s.v !== V || s.g !== SAVE_GEN) return null;
    try {
      const at = [], C = Object.create(Combat.prototype); let first = 1; const P = OPEN.PLACES[h.open?.p], K = { h, o: h.open, P }, late = [];
      const go = v => {
        if (v === null || typeof v !== 'object') return v; if (v.$u) return undefined; if (v.$n) return Number(v.$n); if (v.$w) return v.$w === 1 ? new WeakMap() : new WeakSet(); if ('$r' in v) return at[v.$r]; if (v.$k) return v.$k in K ? K[v.$k] : null;
        if (Array.isArray(v)) { const o = []; at.push(o); for (const x of v) o.push(go(x)); return o; } if (v.$m) { const o = new Map(); at.push(o); for (const [a, b] of v.$m) { const k = go(a); o.set(k, go(b)); } return o; } if (v.$s) { const o = new Set(); at.push(o); for (const x of v.$s) o.add(go(x)); return o; }
        const o = first ? C : {}; first = 0; at.push(o); for (const k of Object.keys(v)) o[k] = go(v[k]); return o;
      }; go(s.c); C.ev = []; C.tm = null; const life = C.life, ward = C.ward; C.D = null; C.rebuild(); C.life = Math.min(life, C.D.life); C.ward = ward; if (C.W && !C.W.P && C.map.open) C.W.P = P; if (!C.grid || !C.W || !(C.ents instanceof Map)) return null; return C;
    } catch (e) { X.why = e; return null; }
  };
  // what the screen has to be told to draw a fight that was read back: the ground, everybody on it, and whose turn it is
  X.show = C => { const W = C.W; C.ev = []; C.emit({ t: 'road', scroll: 1, first: 1, dy: 0, dx: 0, L: WORLD.view(C), me: [C.me.y, C.me.c], units: [], ents: [] }); for (const e of C.ents.values()) if (e.hp > 0) C.emit({ t: 'spawn', e: C.view(e), still: 1, ...(e.boss ? { boss: 1 } : {}) }); for (const m of C.minions) if (!m.down) C.emit({ t: 'mup', eid: m.eid, id: m.id, y: m.y, c: m.c, n: m.n, as: m.as, hp: m.hp, max: m.max, king: m.king, rare: m.rare }); for (const m of C.crew) C.emit({ t: 'mup', eid: m.eid, id: 'c_' + m.id, y: m.y, c: m.c, crew: 1, hp: m.hp, max: m.max }); if (W.flood) C.emit({ t: 'flood', n: W.flood, L: WORLD.view(C) }); C.emit({ t: 'state', ...C.snap() }); return C; };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./open.js'), SNAP };
