'use strict';
// GRAVETIDE 10: one outing. Holds the fight (S, plain data, fight.js), what lies on the shore, what has been picked up, Undo and the written-down fight.
// The screen only ever talks to this. Nothing here draws, and nothing outside fight.js changes S.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./build10.js'));
class Run {
  // M: { id, n, tier, bio, bossN (index in BOSSES) or boss (id in BOSS), packs, fork, danger: {id: 1}, rules: {id: 1} on you, up (tiers better the finds are), odd (how much likelier Named), seed, first,
  //      weak, L, B (monsters' life and blows), wave, sets (who comes), kin (what the boss is known for), dn (what the dangers are worth, not how many), pay (times the salt), xp, stock (more for GEAR.stock), chestx, chestember }
  constructor(h, M, snap) {
    this.h = h; this.map = M; this.dn = M.dn ?? Object.keys(M.danger || {}).length; this.K = GEAR.kit(h, { r: M.rules }); this.lvl0 = h.lvl; this.log = [];
    if (snap) { const { w, S, seed, opened, picked } = JSON.parse(JSON.stringify(snap)); this.w = w; this.seed = seed; this.opened = opened; this.picked = picked; this.S = { ...S, K: this.K, w, ev: [] }; for (const u of [this.S.me, ...this.S.pals, ...this.S.foes]) u.int ??= null; }
    else { this.seed = M.seed ?? Math.floor(GEAR.rng() * 2147483647); const R = { seed: this.seed }; this.w = SHORE.lay({ tier: M.tier, L: M.L, B: M.B, packs: M.packs ?? 2, boss: M.boss, weak: M.weak ?? GEAR.might(h, this.K) - M.tier >= 2.5, danger: M.danger, fork: M.fork, rival: M.rival, first: M.first, wave: M.wave, sets: M.sets, bossx: M.bossx }, R); GEAR.stock(h, this.w, { up: M.up, odd: M.odd, danger: this.dn, from: M.kin, ...M.stock }); this.opened = []; this.picked = []; this.S = FT.begin(this.K, this.w, R.seed, { hp: M.hp, fl: M.fl }); }
    this.past = []; this.n = 0; this._a = null;
  }
  get over() { return this.S.over; } get quiet() { return !!this.S.quiet; }
  // every act goes through here: remembers for Undo, forgets once a card has been seen, somebody woke or the turn is over
  act(f, keep = 1) { const S = this.S; if (S.over) return false; const was = FT.copy(S), n = S.ev.length, seen = S.seen, q = S.quiet; const ok = f(S); if (ok === false) { return false; } this.n++; this._a = null; const L = S.ev.slice(n); if (keep && !q && !S.quiet && S.seen === seen && !S.over && !L.some(e => e.t === 'wake' || e.t === 'turn')) this.past.push(was); else this.past = []; this.touch(); return true; }
  play(i, a) { return this.act(S => FT.play(S, i, a)); }
  step(y, c) { return this.act(S => FT.step(S, y, c)); }
  drink() { return this.act(S => FT.drink(S)); }
  end() { return this.act(S => { if (S.quiet) return false; FT.end(S); }, 0); }
  order(p, o) { return this.act(S => { if (S.order || S.quiet) return false; S.order = { pal: p, ...o }; S.ev.push({ t: 'order', id: p }); }); }
  keep(u) { this.S.keep = this.S.keep === u ? 0 : u; this._a = null; }
  get canUndo() { return this.past.length > 0 && !this.S.over; }
  undo() { if (!this.canUndo) return false; const ev = this.S.ev; this.S = this.past.pop(); this.S.ev = ev; ev.push({ t: 'undo' }); this._a = null; this.n++; return true; }
  // what ending the turn now would do. Worked out once for each state
  ahead() { return this._a ??= this.S.quiet || this.S.over ? null : FT.ahead(this.S); }
  look(i, a) { return FT.look(this.S, i, a); }
  // things that lie about: a chest is opened by standing on it once whoever guards it is gone
  touch() { const S = this.S; for (const t of this.w.things) if (!this.opened.includes(t.k + t.y + '_' + t.c) && S.me.y === t.y && S.me.c === t.c && (t.pk == null || !S.foes.some(e => e.pk === t.pk && e.hp > 0))) { this.opened.push(t.k + t.y + '_' + t.c); const n = Math.round(GEAR.salt(this.map.tier) * .5 * (1 + (this.map.chestx || 0))); S.got.push({ k: 'salt', n }); if (this.map.chestember) S.got.push({ k: 'ember', c: GEAR.rng() < .5 ? 'graft' : 'flux', n: 1 }); S.ev.push({ t: 'loot', what: { k: 'salt', n }, y: t.y, c: t.c, chest: 1 }); } }
  // for the save: plain data. The character is not written, only what he took with him is worked out again
  snap() { if (this.S.over) return null; const { K, w, ev, ...S } = this.S; return JSON.parse(JSON.stringify({ v: 10, map: this.map, w: this.w, S, seed: this.seed, opened: this.opened, picked: this.picked })); }
  // what he comes home with. Falling keeps what was picked up
  spoils() { const S = this.S, won = S.over === 'won', o = { won, items: [], embers: {}, salt: Math.round(GEAR.salt(this.map.tier, this.dn, this.h.lvl) * (this.map.pay ?? 1) * (won ? 1 : .4)), other: [], kills: S.kills, turns: S.turns + S.turn, hurt: S.hurt }; for (const g of S.got) { if (g.k === 'item') o.items.push(g.it); else if (g.k === 'ember') o.embers[g.c] = (o.embers[g.c] || 0) + g.n; else if (g.k === 'salt') o.salt += g.n; else o.other.push(g); } const all = this.w.packs.reduce((a, p) => a + p.mem.length, 0); o.xp = Math.round(GEAR.xpOf(this.map.tier, this.dn) * (this.map.xp ?? 1) * (won ? 1 : .4 * Math.min(1, S.kills / Math.max(1, all)))); return o; }
}
if (typeof module !== 'undefined') module.exports = { ...require('./build10.js'), Run };
