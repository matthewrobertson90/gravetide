'use strict';
// GRAVETIDE - the reaver class (Tallyman): what is its own in a fight. No DOM in here. Loaded after world.js. It may wrap Combat.prototype, CREWB, IT and WORLD; keep every wrap behind a test for the thing that turns it on.
// The loop: go into debt on purpose (Borrow a breath, stand in a blow, Last Call), hit harder for it, and wipe it by killing before it falls due, or Settle Up and pay part of it yourself. All of it is counted in marks, one mark a kill. The numbers are SLATE in data.js.
// Buttons (sig().acts, sigAct): borrow, once a turn; settle, from level 7
// EVENTS for the screen
//   fx paid  {y, c, r, pct, ids}     Paid in Full: the slate is clear. A ring of r squares round you, pct of your main card, ids it hit
//   fx call  {y, c, ids}             Last Call: these now come for you
//   fx follow {y, c}                 a kill with the Sweep: you may move again
//   fx hook  {y, c, id, to, path}    Boathook: from you to the body, dragged along path to the square `to`. boss: 1 when you are pulled instead
//   fx tow   {y, c, id}              Tow Rope: this one is dragged after you
//   fx grow  {d}                     Interest Only: what you owe has grown
//   slate {v, pct, due, d}, collect {v}, shove {id, y, c, far, free} and bump {id, by, y, c, twice} are as they were, with more in them
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
const REAVER = (() => {
  const X = {}, P = Combat.prototype, { DIR, on, gap } = BOARD, cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d)), is = C => !!C.S.f_slate, quiet = C => !!C.W && WORLD.quiet(C);
  const wrap = (name, f) => { const o = P[name]; P[name] = function (...a) { return f.call(this, (...b) => o.apply(this, b), ...a); }; };

  // ================= the slate =================
  P.slateShare = function () { return !is(this) ? 0 : this.callT === this.turn ? 1 : Math.min(.9, (SLATE.part + this.S.slateP) / 100); };
  // what of a blow of d goes on the slate. While you stand your ground after Last Call that is all of it, up to SLATE.blow marks a blow
  P.toSlate = function (d) { const v = d * this.slateShare(); return is(this) && this.callT === this.turn ? Math.min(v, X.mark(this) * SLATE.blow) : v; };
  P.pool = function () { return this.D.life + this.D.ward; };
  // turns until it is collected, 1 is the end of this one. The clock stands still while nobody is awake, and never runs on Interest Only
  P.dueIn = function () { return this.S.f_interest ? 99 : !this.debt ? SLATE.due : Math.max(quiet(this) ? 2 : 1, (this.dueT || 0) - this.turn + 1); };
  P.debtMore = function () { return is(this) ? Math.min(SLATE.cap + this.S.debtMax + (this.S.f_interest ? 30 : 0), this.debt / this.pool() * 100 * SLATE.more) : 0; };
  P.owe = function (v) {
    const was = this.debt; this.debt = Math.max(0, was + v); if (this.debt < 1) this.debt = 0; if (v > 0 && !was) { this.dueT = this.turn + SLATE.due - (this.ending ? 0 : 1); this.paidOff = 0; } if (v < 0) this.paidOff = (this.paidOff || 0) + was - this.debt;
    this.emit({ t: 'slate', v: this.debt, pct: this.debt / this.pool() * 100, due: this.dueIn(), d: v });
  };
  P.payLife = function (p) { this.creditN = (this.creditN || 0) + 1; if (this.S.f_credit && is(this)) this.owe(p); else this.life -= p; };
  X.mark = C => C.pool() * SLATE.kill / 100; X.clears = (C, e) => C.pool() * ((e && (e.r > 0 || e.boss) ? SLATE.lead : SLATE.kill) + C.S.slateK) / 100;
  // v comes off. The last of it is Paid in Full, struck as soon as the blow that did it is over
  X.wipe = (C, v) => { if (!is(C) || !C.debt) return; if (C.lentT === C.turn) v = Math.min(v, C.debt - C.lent); /* what you borrowed this turn stands until the next */ if (v <= 0) return; C.owe(-v); if (!C.debt && C.paidT !== C.turn) { C.paidT = C.turn; C.toPay = Math.min(SLATE.paid[2], SLATE.paid[0] + SLATE.paid[1] * C.paidOff / C.pool() * 100); } };
  P.slateKill = function (e, all) { X.wipe(this, all || e.boss ? this.debt : X.clears(this, e)); };
  // a way out against one big body: every SLATE.bite % of a leader's or a boss's life is worth a kill
  wrap('hurt', function (go, e, ...a) { if (!is(this) || !(e.r > 0 || e.boss)) return go(e, ...a); const h0 = e.hp, c0 = e.bitC || 0; go(e, ...a); const s = e.max * SLATE.bite / 100, d = h0 - e.hp - ((e.bitC || 0) - c0); /* what a blow within this one has counted already */ if (e.hp <= 0 || d <= 0) return; e.bitC = (e.bitC || 0) + d; const n = Math.floor(e.bitC / s + 1e-6) - (e.bitN || 0); if (n > 0) { e.bitN = (e.bitN || 0) + n; X.wipe(this, X.clears(this) * n); } });
  X.paid = C => {
    const k = C.toPay; C.toPay = 0; if (!k || C.over) return; const r = C.S.f_receipt ? 2 : 1, M = C.K.main, L = [...C.ents.values()].filter(e => e.hp > 0 && gap(e, C.me.y, C.me.c) <= r); C.emit({ t: 'fx', k: 'paid', y: C.me.y, c: C.me.c, r, pct: Math.round(k), ids: L.map(e => e.id) }); C.beat(140);
    for (const e of L) C.hurt(e, IT.armoured(e, BOARD.mainOn(C, e) * k / 100), M?.sk.ty || 'phys', false, M?.minion ? null : M); if (C.S.t_debtair) C.gainMana(1); if (C.S.f_receipt) C.drawN(2);
  };
  wrap('explosions', function (go) { go(); let g = 0; while (this.toPay && g++ < 3) { X.paid(this); go(); } });
  wrap('canPay', function (go, card) { if (!this.S.f_credit) return go(card); if (card.cage) return false; const s = this.costOf(card) - this.mana; if (s <= 0) return true; const p = this.D.life * SLATE.credit / 100 * s; return (this.creditN || 0) < SLATE.n * this.S.f_credit && (is(this) ? !this.S.f_interest || this.debt + p < this.pool() : this.life > p + 1); });
  wrap('leech', function (go, v) { if (!this.S.f_interest || !is(this)) go(v); });
  const full = C => { if (C.S.f_interest && is(C) && C.debt >= C.pool() && !C.over && !C.fell) C.die(); };
  wrap('lose', function (go, d, ty) { go(d, ty); full(this); });
  wrap('startTurn', function (go) { this.shoved = this.walked = this.creditN = this.kindN = 0; go(); if (this.debt && quiet(this)) this.dueT++; });
  wrap('endTurn', function (go) { const t = this.turn, r = go(); if (this.S.f_interest && is(this) && this.debt && !this.over && this.turn > t && !quiet(this)) { const d = this.debt * SLATE.grow / 100; this.owe(d); this.emit({ t: 'fx', k: 'grow', d }); full(this); if (this.fell && !this.over) { BOARD.land(this); IT.plan(this); } this.emit({ t: 'state', ...this.snap() }); } return r; });
  wrap('die', function (go) { go(); this.debt = this.toPay = 0; });

  // ----- your own hand on the slate -----
  const loans = C => C.S.f_credit ? SLATE.n * C.S.f_credit : 1, price = C => C.S.f_credit ? C.D.life * SLATE.credit / 100 : X.mark(C), tap = (C, w) => C.over || C.halt ? 'Not now' : quiet(C) ? 'Not while nobody is awake' : w;
  X.canBorrow = C => !is(C) ? 'Only a Tallyman keeps a slate' : tap(C, (C.creditN || 0) >= loans(C) ? 'You have borrowed all you can this turn' : C.S.f_interest && C.debt + price(C) >= C.pool() ? 'One more mark and you would fall' : '');
  X.settleCost = C => C.debt * (C.S.f_settle ? .5 : 1) * SLATE.settle[0] / 100;
  X.canSettle = C => !is(C) ? 'Only a Tallyman keeps a slate' : C.h.lvl < SLATE.settle[1] ? 'From level ' + SLATE.settle[1] : tap(C, C.paidT === C.turn ? 'Paid in Full once a turn' : C.debt < X.mark(C) * SLATE.settle[2] * .99 ? `Owe ${SLATE.settle[2]} marks first` : X.settleCost(C) >= C.life + C.ward + C.barrier ? 'You could not live through it' : '');
  const act0 = P.sigAct; P.sigAct = function (id, y, c) {
    if (id === 'borrow') { if (X.canBorrow(this)) return false; this.back = null; this.creditN = (this.creditN || 0) + 1; { const p = price(this); this.lent = (this.lentT === this.turn ? this.lent : 0) + p; this.lentT = this.turn; this.owe(p); } this.mana++; this.emit({ t: 'state', ...this.snap() }); return true; }
    if (id === 'settle') { if (X.canSettle(this)) return false; this.back = null; const v = X.settleCost(this); X.wipe(this, this.debt); this.lose(v, 'debt'); this.explosions(); if (!this.over) { IT.plan(this); this.after(); } return true; }
    return act0 ? act0.call(this, id, y, c) : false;
  };

  // ================= heavy hands =================
  P.bumpK = function () { return (this.S.f_heavy ? SLATE.bump / 100 : BOARD.T.bump) * (1 + this.S.bumpP / 100); };
  const c0 = P.shoveCost; P.shoveCost = function (e) { return this.S.f_heavy && !this.shoved || this.S.f_neck && !this.walked && (this.shoved || 0) < SLATE.neck[0] ? 0 : c0.call(this, e); };
  P.shoveFar = function () { return this.shoved ? 1 : (this.S.f_heavy ? 2 : 1) + this.S.shoveN; };
  // The Harbour Wall
  P.bumped = function (e, d, h, x) { if (this.S.f_kind && this.debt && (this.kindN || 0) < SLATE.kind) { this.kindN = (this.kindN || 0) + 1; X.wipe(this, X.clears(this)); } if (this.S.f_wall && !x && e.hp > 0) { this.beat(70); this.emit({ t: 'bump', id: e.id, y: e.y + DIR[d][0], c: e.c + DIR[d][1], twice: 1 }); this.hurt(e, h, this.K.main?.sk.ty || 'phys', false, null); } };
  // what a shove from `me` would do: where it ends, what it is pushed into, and what that takes off it
  X.view = (C, e, me = C.me, n = C.shoveFar(e)) => {
    const [vy, vx] = DIR[BOARD.dirTo(me.y, me.c, e.y, e.c)]; let y = e.y, c = e.c; for (let i = 0; i < n; i++) { const a = y + vy, b = c + vx, g = on(a, b) ? C.grid[a][b] : ROCK, x = C.at(a, b); if (g === 0 || g === e.id || g === -1 && (a !== me.y || b !== me.c)) { y = a; c = b; if (GROUND.is(C, a, b, 'ice') && n < 9) n++; continue; }
      if (g === DEEP) return { y, c, into: 'deep', dmg: Math.round(e.wet ? 0 : e.max * GROUND.G.drown[e.rival ? 2 : Math.min(2, e.r)] * (1 + (C.S.hazd || 0) / 100)) };
      const wall = on(a, b) ? g === ROCK : true, d = BOARD.bump(C, e, on(a, b) && g === ROCK) * (C.S.f_wall && !x && wall ? 2 : 1); return { y, c, into: x ? 'monster' : 'rock', id: x?.id, dmg: Math.round(d), ...(x ? { also: Math.round(BOARD.bump(C, x)) } : {}) }; }
    return { y, c, into: null, dmg: 0 };
  };
  P.shoveView = function (e) { return X.view(this, e); };
  // where you stand and where you have been: Up to the Neck and the Tow Rope
  wrap('step', function (go, y, c) { const q = quiet(this), was = { ...this.me }, w = this.walked || 0, tow = this.S.f_tow && !q && this.towT !== this.turn ? [...this.ents.values()].filter(e => e.hp > 0 && !e.boss && !e.slp && gap(e, was.y, was.c) === 1) : []; const r = go(y, c); if (!r || q || this.over) return r; this.walked = w + 1;
    const e = tow.filter(e => e.hp > 0 && gap(e, this.me.y, this.me.c) > 1).sort((a, b) => b.hp - a.hp)[0]; if (e) { this.towT = this.turn; this.back = null; this.emit({ t: 'fx', k: 'tow', y: this.me.y, c: this.me.c, id: e.id }); this.knock(e, BOARD.dirTo(e.y, e.c, this.me.y, this.me.c), Math.min(2, gap(e, this.me.y, this.me.c) - 1)); this.explosions(); IT.plan(this); this.after(); } return r; });
  wrap('unstep', function (go) { const r = go(); if (r) this.walked = Math.max(0, (this.walked || 0) - 1); return r; });
  const g0 = IT.guard; IT.guard = (C, ...a) => g0(C, ...a) * (C.S.f_neck && !C.walked ? 1 - SLATE.neck[1] / 100 : 1);

  // ================= Boathook =================
  // the first body in the line, the squares it is dragged over, and who stands beside them
  X.line = (C, I, y, c) => {
    const m = C.me, d = BOARD.dirTo(m.y, m.c, y, c), [vy, vx] = DIR[d], path = []; if (y === m.y && c === m.c) return { d, path, by: [] }; for (let s = 1; s <= C.reach(I); s++) { const a = m.y + vy * s, b = m.c + vx * s; if (!on(a, b) || C.grid[a][b] === ROCK) break; const e = C.at(a, b); if (e && e.hp > 0) { const over = e.boss ? [] : path.slice(); return { d, path: [...path, [a, b]], e, n: gap(e, m.y, m.c), by: [...C.ents.values()].filter(x => x !== e && x.hp > 0 && over.some(([p, q]) => gap(x, p, q) <= 1)) }; } path.push([a, b]); } return { d, path, by: [] };
  };
  wrap('cells', function (go, I, y, c) {
    if (I.sk.hook) return X.line(this, I, y, c).path; const o = go(I, y, c); if (I.sk.shape !== 'sweep') return o; const m = this.me, d = BOARD.dirTo(m.y, m.c, y, c), far = this.S.f_shores, back = this.S.t_behind; if (!far && !back) return o;
    const has = new Set(o.map(p => p[0] * COLS + p[1])); for (let a = 0; a < ROWS; a++) for (let b = 0; b < COLS; b++) if (!has.has(a * COLS + b)) { const q = cheb(a, b, m.y, m.c); if (!q || q > 2) continue; const t = Math.abs(d - BOARD.dirTo(m.y, m.c, a, b)) % 8, u = Math.min(t, 8 - t); if (far && q === 2 && u <= 1 || back && q === 1 && u >= 3) o.push([a, b]); } return o;
  });
  wrap('targets', function (go, I, y, c) {
    if (I.sk.hook) { const q = X.line(this, I, y, c); return q.e ? [[q.e, 1], ...q.by.map(e => [e, .5])] : []; } const T = go(I, y, c); if (I.sk.shape !== 'sweep' || !this.S.f_shores && !this.S.t_behind) return T;
    const m = this.me, d = BOARD.dirTo(m.y, m.c, y, c), w = 1 + I.rad; for (const x of T) { let k = 0; for (let a = x[0].y; a < x[0].y + x[0].h; a++) for (let b = x[0].c; b < x[0].c + x[0].w; b++) { const q = cheb(a, b, m.y, m.c), t = Math.abs(d - BOARD.dirTo(m.y, m.c, a, b)) % 8, u = Math.min(t, 8 - t); k = Math.max(k, q === 1 && u <= w || q === 2 && I.rad > 1 && u <= I.rad - 1 ? 1 : q === 2 && u <= 1 && this.S.f_shores ? .6 : q === 1 && u >= 3 ? (this.S.t_behind || 0) / 100 : 0); } x[1] *= k || 1; } return T;
  });
  wrap('volley', function (go, I, y, c, mul) {
    const q = I.sk.hook && X.line(this, I, y, c); if (q?.e) { const last = q.path[0]; this.emit({ t: 'fx', k: 'hook', y: this.me.y, c: this.me.c, id: q.e.id, path: q.path, to: q.e.boss ? null : last, boss: q.e.boss ? 1 : 0 }); } go(I, y, c, mul); if (!q?.e || q.e.hp <= 0 || this.over) return; this.beat(80);
    if (q.e.boss) this.haul(q.e, 3); else if (q.n > 1) this.knock(q.e, (q.d + 4) % 8, q.n - 1);
  });
  const k0 = IT.cost; IT.cost = (C, card, c) => C.S.f_hookfree && C.K[card.s].sk?.hook && !C.plays?.[C.K[card.s].id] ? 0 : k0(C, card, c);
  // Follow through
  wrap('kill', function (go, e, I, over) { const live = this.ents.has(e.id); go(e, I, over); if (live && I?.sk?.follow && this.casting && !this.ending && !this.over && this.folT !== this.turn) { this.folT = this.turn; this.free++; this.emit({ t: 'fx', k: 'follow', y: this.me.y, c: this.me.c }); } });
  // Last Call
  wrap('rite', function (go, I) { go(I); if (I.id !== 'warhorn') return; const L = [...this.ents.values()].filter(e => e.hp > 0 && !e.slp && !e.boss && gap(e, this.me.y, this.me.c) < 5); const n = L.length + (this.boss?.hp > 0 && !this.boss.slp ? 3 : 0); this.buffs.war += I.a * (Math.min(n, RITES.warhorn.most) - 1); if (!is(this)) this.barrier += this.D.life * RITES.warhorn.wall / 100; this.callT = this.turn; this.emit({ t: 'fx', k: 'call', y: this.me.y, c: this.me.c, ids: L.map(e => e.id) }); });

  // ================= what the screen may ask =================
  // per: life one ordinary kill clears. full: the next kill is Paid in Full. burst: what that would hit for, before resistances. shove: what the next one costs, and how far it goes
  wrap('sig', function (go) {
    const s = go(); if (s?.k !== 'slate') return s; const one = X.clears(this), M = this.K.main, done = this.paidOff + this.debt, pct = Math.min(SLATE.paid[2], SLATE.paid[0] + SLATE.paid[1] * (this.debt ? done : 0) / this.pool() * 100), due = this.dueIn(), fullN = this.debt > 0 && this.paidT !== this.turn, no = X.canBorrow(this), ns = X.canSettle(this), marks = Math.ceil(this.debt / one - .001), left = loans(this) - (this.creditN || 0);
    const when = this.S.f_interest ? 'never due' : quiet(this) ? 'the clock waits' : due === 1 ? 'due when this turn ends' : `due in ${due} turns`;
    return { ...s, per: one, marks, lead: X.clears(this, { r: 1 }), full: fullN && this.debt <= one ? 1 : 0, burst: Math.round((M ? M.total : 0) * pct / 100 * (1 + this.debtMore() / 100)), pct2: Math.round(pct), shove: { cost: this.shoveCost(), far: this.shoveFar() }, credit: this.S.f_credit ? left : null, still: this.S.f_neck ? (this.walked ? 0 : 1) : null, grows: this.S.f_interest ? 1 : 0,
      line: !this.debt ? 'Nothing owed' : `${marks} mark${marks > 1 ? 's' : ''}, +${Math.round(this.debtMore())}% damage, ${when}${fullN && this.debt <= one ? '. The next kill pays it in full' : ''}`,
      acts: [{ id: 'borrow', n: 'Borrow 1', s: '+1 mark', on: no ? 0 : 1, why: no }, ...(this.h.lvl >= SLATE.settle[1] ? [{ id: 'settle', n: 'Settle up', s: this.debt ? `-${Math.round(X.settleCost(this))} life` : '', on: ns ? 0 : 1, why: ns }] : [])] };
  });

  // ================= for the bots =================
  // the shove worth making from here, or from a square one free move away. Values are in ordinary monsters' lives
  const worthOf = (C, e, me, n) => { const v = X.view(C, e, me, n), ml = monLife(C.map.tier); if (!v.into) return 0; const got = (d, x) => Math.min(d, x.hp) / ml + (d >= x.hp ? .5 + x.r * .3 : 0); let s = got(v.dmg, e); if (v.also) s += got(v.also, C.ents.get(v.id)); return s; };
  X.botHint = (C, w, sq) => {
    const L = [...C.ents.values()].filter(e => e.hp > 0 && !e.boss && !e.slp && !e.fresh); if (!L.length || C.halt) return null; const cost = C.shoveCost(), ml = monLife(C.map.tier), from = me => { let b = null; for (const e of L) if (gap(e, me.y, me.c) === 1) { const v = worthOf(C, e, me); if (v > (b?.v || 0)) b = { v, e }; } return b; }, here = C.mana >= cost ? from(C.me) : null, need = cost ? 1.1 : .12;
    if (C.mana < cost) return null; if (!cost && C.free > 0 && sq.length && !C.S.f_neck) { const p = Math.max(1, C.life + C.ward), d0 = IT.danger(C, C.me.y, C.me.c) / p; let b = null, bv = (here?.v || 0) + .35; for (const s of sq) { const q = from(s); if (!q) continue; const v = q.v - Math.max(0, IT.danger(C, s.y, s.c) / p - d0) * w * .5; if (v > bv) { bv = v; b = s; } } if (b) return ['step', b.y, b.c]; }
    return here && here.v > need ? ['shove', here.e.id] : null;
  };
  // the slate: borrow when a card in the hand wants one more breath and there are bodies to pay with, settle when it strikes enough, or before it falls due
  X.call = (C, a) => { const n = [...C.ents.values()].filter(e => e.hp > 0 && !e.slp && !e.boss && gap(e, C.me.y, C.me.c) < 5).length + (C.boss?.hp > 0 && !C.boss.slp ? 3 : 0); return a * Math.min(n, RITES.warhorn.most); };
  X.slateHint = C => {
    if (!is(C) || quiet(C) || C.over || C.halt) return false; const L = [...C.ents.values()].filter(e => e.hp > 0 && !e.slp), up = L.filter(e => !e.boss).length, mk = X.mark(C), pool = C.life + C.ward, cards = C.hand.filter(k => C.K[k.s].kind === 'skill' && C.canHit(C.K[k.s]));
    if (!X.canSettle(C)) { const v = X.settleCost(C), k = C.toPay || Math.min(SLATE.paid[2], SLATE.paid[1] * (C.paidOff + C.debt) / C.pool() * 100), hit = L.filter(e => gap(e, C.me.y, C.me.c) <= (C.S.f_receipt ? 2 : 1)); const got = hit.reduce((a, e) => a + Math.min(1, BOARD.mainOn(C, e) * k / 100 / e.hp) * (1 + e.r), 0); if (v < pool * .5 && C.mana < 1 && (got > 1.2 || C.dueIn() === 1 && C.debt < 99 * mk && got > 0)) return C.sigAct('settle'); }
    if (!X.canBorrow(C) && cards.some(k => C.costOf(k) === C.mana + 1) && !cards.some(k => C.costOf(k) <= C.mana) && C.life > C.D.life * .35 && C.debt < mk * (C.boss ? 3 : Math.min(5, up + 1))) return C.sigAct('borrow'); return false;
  };
  (globalThis.HINTS = globalThis.HINTS || {}).reaver = X.slateHint;
  // ART: boathook, a long iron hook on a wet ash pole, rope at the end (skill/boathook, a copy of the harpoon stands in)
  // ART: warhorn is now Last Call: the same horn, blown at closing time. The Harbour Wall (shield), Tow Rope (belt), Receipt (amulet, a paper seal), sig_reaver: a slate with chalk marks
  return X;
})();
if (typeof module !== 'undefined') module.exports = globalThis.REAVER = REAVER;
