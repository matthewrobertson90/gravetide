'use strict';
// GRAVETIDE - crew, commands and knacks: the part of a build that comes online. No DOM in here. Loaded after board.js.
// fire(what, about) is the only way a knack goes off. Everything that can set one off calls it, and every knack has a limit a turn, so a chain always ends.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));

const CREWB = (() => {
  const X = {}, P = Combat.prototype, gap = BOARD.gap, DIR = BOARD.DIR, on = BOARD.on, near = (C, y, c, not) => [...C.ents.values()].filter(e => e !== not && e.hp > 0 && gap(e, y, c) <= 1), free = (C, y, c) => on(y, c) && !C.grid[y][c];
  // your main card, as a strike by somebody else. A share of it, with whatever ailments it carries
  const part = (C, e, k) => { const M = C.K.main; if (M && e && e.hp > 0) C.hit(M, e, k * (M.minion ? 1.6 : 1)); };
  X.has = (C, id) => C.D.kn.find(k => k.id === id);

  // ================= knacks =================
  const DO = {
    rebound: (C, k, x) => part(C, x.e, k.a / 100),
    yard: (C, k, x) => { const [y, c] = C.pos(x.e); for (const e of near(C, y, c, x.e)) part(C, e, k.a / 100); },
    wire: (C, k, x) => { if (!x.e.shockT) return 0; const p = C.pos(x.e); for (const e of [...C.ents.values()].filter(e => e !== x.e && e.hp > 0).sort((a, b) => C.dist(a, ...p) - C.dist(b, ...p)).slice(0, 2)) { C.emit({ t: 'arc', ty: 'light', from: p, to: C.pos(e) }); part(C, e, k.a / 100); } },
    brittle: (C, k, x) => { if (!x.e.frz) return 0; const [y, c] = C.pos(x.e); x.e.frz = 0; C.emit({ t: 'thaw', id: x.e.id }); C.emit({ t: 'boom', y, c, rad: 1.5, ty: 'cold' }); for (const e of [x.e, ...near(C, y, c, x.e)]) part(C, e, k.a / 100); },
    trail: (C, k, x) => { const d = C.dotOf(x.e); if (!d || x.e.hp <= 0) return 0; C.hurt(x.e, d * k.a / 100 * C.theirs(x.e), 'dot', false, C.K.main); },
    pileon: (C, k, x) => { const m = C.units().find(m => gap(x.e, m.y, m.c) <= 1); if (!m || x.e.hp <= 0) return 0; X.strike(C, m, x.e, k.a / 100); },
    roll: (C, k, x) => { X.act(C, x.m); }, orders: (C, k, x) => { if (!C.units().length || !C.ents.size) return 0; X.everyone(C, 1); },
    surefeet: C => { if (C.ending) return 0; C.free++; }, nearmiss: (C, k) => { C.missN = (C.missN || 0) + k.a; }, crossed: C => { C.oweB = (C.oweB || 0) + 1; }, pincer: () => { },
    runstart: (C, k) => { C.run = k.a; }, empty: C => { C.drawN(2); }, deep: C => { C.drawN(1); X.everyone(C, 1); },
    third: (C, k, x) => { if (x.I.kind !== 'skill' || x.I.sk.shape === 'summon' || !C.ents.size) return 0; const b = C.best(x.I); if (!b) return 0; C.casting = 1; C.cast(x.I, b.y, b.c, k.a / 100); C.casting = 0; },
  };
  X.fire = (C, on_, x) => {
    if (C.over || C.sim0) return; for (const k of C.D.kn) { if (k.on !== on_ || (C.kc[k.id] || 0) >= k.lim) continue; C.kc[k.id] = (C.kc[k.id] || 0) + 1; const at = x.e ? C.pos(x.e) : x.m ? [x.m.y, x.m.c] : [C.me.y, C.me.c], i = C.ev.length; if (DO[k.id](C, k, x) === 0) { C.kc[k.id]--; continue; } C.chain = (C.chain || 0) + 1; C.ev.splice(i, 0, { t: 'knack', id: k.id, n: k.n, y: at[0], c: at[1], chain: C.chain }); C.gainMom(); if (C.over) return; }
  };
  // after a card has done its work: who joins in, what plays again
  X.played = (C, I, y, c) => {
    if (I.kind === 'skill' && I.sk.shape !== 'summon') { C.run = 0; for (const e of [...(C.lastHits || [])].filter(e => e.hp > 0)) X.fire(C, 'card', { e }); if (C.pinc) { C.pinc = 0; X.fire(C, 'pincer', {}); }
      const s = C.crew.find(m => m.id === 'echo' && !m.called); if (s && C.ents.size && !C.over) { s.called = 1; const m0 = C.me; C.body = m0; C.me = { y: s.y, c: s.c }; const b = C.best(I); if (b) { C.emit({ t: 'call', eid: s.eid }); C.casting = 1; C.from = s; C.cast(I, b.y, b.c, s.a / 100); C.from = null; C.casting = 0; } else s.called = 0; C.me = m0; C.body = null; } }
    if (C.played % 3 === 0) X.fire(C, 'third', { I }); if (!C.hand.length) X.fire(C, 'empty', {}); C.explosions(); IT.plan(C);
  };
  X.stepped = C => X.fire(C, 'step', {});
  // what standing in the right place is worth to a card
  const mine0 = IT.mine; IT.mine = (C, I, e) => {
    let m = mine0(C, I, e); if (C.missB) m *= 1 + C.missB / 100; if (I.minion || !e || !C.crew || !C.casting && !C.look) return m; if (C.run) m *= 1 + C.run / 100; for (const q of C.crew) if (q.id === 'lamp' && gap(e, q.y, q.c) <= 1) { m *= 1 + q.a / 100; break; }
    const k = X.has(C, 'pincer'); if (k && !e.boss) { const dy = Math.sign(e.y - C.me.y), dc = Math.sign(e.c - C.me.c), u = C.minAt(e.y + dy, e.c + dc); if (u) { m *= 1 + k.a / 100; if (C.casting) C.pinc = 1; } } return m;
  };

  // ================= crew =================
  X.canPlace = (C, I, y, c) => C.crew.length < CREWMAX && free(C, y, c) && (!!I.sk.any || [C.me, ...C.units()].some(m => Math.max(Math.abs(m.y - y), Math.abs(m.c - c)) === 1));
  X.places = (C, I) => { const o = []; if (C.crew.length < CREWMAX) for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (X.canPlace(C, I, y, c)) o.push([y, c]); return o; };
  // the square that suits them: the middle of things for those who push or hold, close but not under a blow for the rest
  X.bestPlace = (C, I) => {
    let b = null, bv = -1e9; const S = C.sqCount || (() => { const m = {}; for (const e of C.ents.values()) for (const [y, c] of BOARD.squares(C, e)) m[y * COLS + c] = (m[y * COLS + c] || 0) + 1; return m; })(); for (const [y, c] of X.places(C, I)) { const n = near(C, y, c).length, d = Math.min(9, ...[...C.ents.values()].map(e => gap(e, y, c))); let v = -d * .6 - (S[y * COLS + c] || 0) * (I.id === 'powder' ? -.8 : I.id === 'deckhand' ? .2 : 1.1) + rng() * .1; if (I.id === 'net' || I.id === 'diver') v += n * 2; else if (I.id === 'powder' || I.id === 'lamp') v += n * .9; else if (I.id === 'echo' || I.id === 'gunner') v += Math.min(3, d) * .8; else v += Math.min(1, n) * 1.2; if (v > bv) { bv = v; b = [y, c]; } } return b;
  };
  X.arrive = (C, I, card, y, c) => {
    const m = { crew: 1, id: I.id, eid: -10 - (C.eids = (C.eids || 0) + 1), y, c, hp: I.sk.blows, max: I.sk.blows, card, slot: card.s, pct: I.pct, a: I.a, new: 1, moved: 1, struck: 1 }; C.crew.push(m); C.grid[y][c] = m.eid; C.emit({ t: 'mup', eid: m.eid, id: 'c_' + m.id, y, c, crew: 1, hp: m.hp });
    if (I.id === 'bell') C.drawN(1); if (I.id === 'net') for (const e of near(C, y, c)) if (!e.boss) { e.frz = Math.max(e.frz, 1); e.held = 1; e.grip = 0; C.emit({ t: 'snare', id: e.id }); } if (I.id === 'diver') for (const e of near(C, y, c)) C.knock(e, BOARD.dirTo(y, c, e.y, e.c), 1); C.explosions(); X.fire(C, 'arrive', { m });
  };
  X.fall = (C, m) => {
    if (!C.crew.includes(m)) return; C.crew.splice(C.crew.indexOf(m), 1); C.grid[m.y][m.c] = 0; C.disc.push(m.card); C.emit({ t: 'mdown', eid: m.eid, gone: 1, crew: 1 }); if (m.id === 'powder') { C.emit({ t: 'boom', y: m.y, c: m.c, rad: 1.5, ty: 'fire' }); for (const e of near(C, m.y, m.c)) part(C, e, m.a / 100); C.explosions(); } X.fire(C, 'fall', { m });
  };
  // the Old Captain
  X.lead = (C, m) => { for (const q of C.crew) if (q.id === 'captain' && q !== m && Math.max(Math.abs(q.y - m.y), Math.abs(q.c - m.c)) <= 1) return 1 + q.a / 100; return 1; };
  X.reaches = (C, m, e) => { if (!e || e.hp <= 0) return false; const Q = m.crew ? CREW[m.id] : C.K[m.s]?.sk || {}, g = gap(e, m.y, m.c); if (Q.line) { for (const [vy, vx] of DIR) for (let s = 1; s < 8; s++) { const y = m.y + vy * s, c = m.c + vx * s; if (!on(y, c)) break; const w = C.grid[y][c]; if (w) { if (w === e.id) return true; break; } } return false; } return g <= (Q.mr || 1); };
  X.strike = (C, m, e, k = 1) => {
    if (!m.crew) { const I = C.K[m.s]; if (I) { C.emit({ t: 'proj', id: 'minion', ty: I.sk.ty, eid: m.eid, to: C.pos(e) }); C.hit(I, e, k * 1.4 * X.lead(C, m)); } } else { if (m.id === 'dog' && e.hp < e.max / 2) k *= 2; C.emit({ t: 'proj', id: 'minion', ty: C.K.main.sk.ty, eid: m.eid, to: C.pos(e) }); part(C, e, m.pct / 100 * k * X.lead(C, m)); if (m.id === 'gunner' && e.hp > 0) C.knock(e, BOARD.dirTo(m.y, m.c, e.y, e.c), 1); } C.beat(50); C.explosions();
  };
  X.range = (C, m) => { // where one of yours may walk
    const mv = m.crew ? CREW[m.id].mv : C.K[m.s]?.sk.msp || 2, o = [], seen = new Set([m.y * COLS + m.c]); let q = [[m.y, m.c]]; for (let s = 0; s < mv; s++) { const n = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + DIR[i][0], b = c + DIR[i][1]; if (!on(a, b) || seen.has(a * COLS + b) || C.grid[a][b] > 0) continue; seen.add(a * COLS + b); n.push([a, b]); if (!C.grid[a][b]) o.push([a, b]); } q = n; } return o;
  };
  const walk = (C, m, y, c) => { C.grid[m.y][m.c] = 0; m.y = y; m.c = c; C.grid[y][c] = m.eid; C.emit({ t: 'mmove', eid: m.eid, y, c }); };
  // a boss is coming up where he stands: he makes room, to the nearest free square out of its way
  X.aside = (C, m) => { let b = null, bd = 1e9; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) { const d = Math.hypot(y - m.y, c - m.c); if (!C.grid[y][c] && !(y < 2 && c > 1 && c < 4) && d < bd) { bd = d; b = [y, c]; } } if (b) walk(C, m, ...b); else X.fall(C, m); };
  // acting for himself: walk to where he can strike, and strike the weakest he reaches
  X.act = (C, m) => {
    if (!C.ents.size) return; const L = [...C.ents.values()].filter(e => e.hp > 0), tgt = () => L.filter(e => X.reaches(C, m, e)).sort((a, b) => a.hp - b.hp)[0]; let e = tgt(); if (!e && !m.moved) { let b = null, bv = 1e9; const y0 = m.y, c0 = m.c; C.grid[y0][c0] = 0; for (const [y, c] of X.range(C, m)) { m.y = y; m.c = c; const v = tgt() ? -10 : Math.min(...L.map(e => gap(e, y, c))); if (v + rng() * .1 < bv) { bv = v; b = [y, c]; } } m.y = y0; m.c = c0; C.grid[y0][c0] = m.eid; if (b && m.id !== 'echo') { walk(C, m, ...b); m.moved = 1; e = tgt(); } } if (e) X.strike(C, m, e);
  };
  X.everyone = (C, k) => { for (const m of C.units()) { const e = [...C.ents.values()].filter(e => X.reaches(C, m, e)).sort((a, b) => a.hp - b.hp)[0]; if (e) X.strike(C, m, e, k); } };
  X.actAll = C => { for (const m of [...C.crew]) if (!m.struck && C.crew.includes(m)) X.act(C, m); C.explosions(); };
  X.startTurn = C => { for (const m of C.units()) { m.moved = m.struck = m.new = m.called = 0; } C.kc = {}; C.chain = 0; C.run = 0; C.swung = C.swapped = 0; C.missB = Math.min(60, C.missN || 0); C.missN = 0; if (C.oweB) { C.carry = (C.carry || 0) + C.oweB; C.oweB = 0; } };

  // ================= what you may do with them, and with your own two hands =================
  P.unit = function (eid) { return this.units().find(m => m.eid === eid); };
  P.canSend = function (m) { return !!m && !m.moved && !this.over; }; P.canBid = function (m) { return !!m && !m.struck && !this.over; };
  P.send = function (eid, y, c) { const m = this.unit(eid); if (!this.canSend(m) || !X.range(this, m).some(p => p[0] === y && p[1] === c)) return false; this.back = null; walk(this, m, y, c); m.moved = 1; IT.plan(this); this.emit({ t: 'state', ...this.snap() }); return true; };
  P.bid = function (eid, id) { const m = this.unit(eid), e = this.ents.get(id); if (!this.canBid(m) || !X.reaches(this, m, e)) return false; this.back = null; IT.fresh(this); m.struck = 1; if (m.crew) X.strike(this, m, e); else this.actOn(m, e); IT.plan(this); this.after(); return true; };
  // one of the raised dead told whom to strike: he strikes as he would by himself, that one first
  P.actOn = function (m, e) { const p = this.point; this.point = e.id; this.actMin(m, 1, 1); this.point = p; };
  P.canSwing = function (e) { return !!e && !this.swung && !this.over && e.hp > 0 && gap(e, this.me.y, this.me.c) === 1; };
  P.swing = function (id) { const e = this.ents.get(id); if (this.offer || this.offerFog || !this.canSwing(e)) return false; this.swung = 1; this.back = null; IT.fresh(this); this.emit({ t: 'swing', id, ty: this.K.main.sk.ty }); part(this, e, .6); this.explosions(); this.beat(90); IT.plan(this); this.after(); return true; };
  // once a turn, put a card back and draw another
  P.swap = function (i) { const k = this.hand[i]; if (!k || this.swapped || k.cage || k.st || this.over || !(this.deck.length || this.disc.length)) return false; this.swapped = 1; this.back = null; this.hand.splice(i, 1); this.drawN(1); this.deck.splice(Math.floor(rng() * (this.deck.length + 1)), 0, k); IT.plan(this); this.emit({ t: 'state', ...this.snap() }); return true; };
  const act0 = P.minionAct; P.minionAct = function (f = 1) { if (this.ending && f === 1) { for (const m of this.standing()) if (!m.struck) this.actMin(m, 1, m.moved); return; } act0.call(this, f); };
  return X;
})();
if (typeof module !== 'undefined') module.exports = globalThis.CREWB = CREWB;
