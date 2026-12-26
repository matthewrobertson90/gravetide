'use strict';
// GRAVETIDE - looking ahead. What a card, a strike, a shove, an order or the end of the turn will really do, asked of the rules themselves. No DOM in here. Loaded last of the rules, after the classes.
// It never works a number out a second time: it plays the thing on a copy of the fight, once with the worst luck, once with the best, once with fair luck and a few times at random, and reads what happened. So whatever a class, an item or a monster adds is in the answer by itself.
//   FORE.card(C, i, y, c)      the card at place i, played at y, c
//   FORE.swing(C, id), FORE.shove(C, id), FORE.bid(C, eid, id), FORE.act(C, name, y, c)   your weapon, a shove, an order to one of yours, your class's own button
//     each answers null (not allowed) or { hit: Map id -> damage with fair luck, least: the same with the worst, dies: Set (dead whatever the luck), may: Set (dead with luck),
//       later: Map id -> { d, n, dies } poison, burn and bleed still to come and over how many turns, veil: Set (a veil may eat the hit), shell: Set (his shell is in the way),
//       me: { dmg, lines, dead } what it does to you while it happens, wakes: [pack or 'boss'], then: what ending the turn right after would cost you (only when it wakes somebody) }
//   FORE.threat(C)             like IT.threat, for the screen: everything that can land on you when you end the turn now. red: squares somebody will burst over
//   FORE.square(C, y, c)       the same figure if you walked there first, bracing with the breath you have left
//   FORE.why(C, i, id)         [[words, factor]] the three things that make the number what it is
// The bots keep IT.threat, C.preview and C.sure: rougher, and a hundred times quicker.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
const FORE = (() => {
  const X = {}, P = Combat.prototype, live = C => [...C.ents.values()].filter(e => e.hp > 0), getR = () => typeof liveRng === 'function' ? liveRng() : R;

  // ================= a copy of the fight =================
  // skills, items, the map and the character's sheet are never changed by a turn, so the copy shares them
  const dup = C => {
    const op = C.h.open && C.map.open ? structuredClone({ ...C.h.open, snap: null }) : C.h.open; /* what a mission has come to is told on the copy only */
    const seen = new Map([[C.h.open || {}, op], [C.D, C.D], [C.S, C.S], [C.K, C.K], [C.map, C.map], [C.lp, C.lp], [C.h, { ...C.h, st: { ...C.h.st }, open: op }], [C.ev, []], [C.loot, []], [C.bossLoot, []], [C.newGems, []], [C.tm, null]]);
    const go = v => {
      if (v === null || typeof v !== 'object') return v; const s = seen.get(v); if (s !== undefined) return s; if (Array.isArray(v)) { const o = new Array(v.length); seen.set(v, o); for (let i = 0; i < v.length; i++) o[i] = go(v[i]); return o; }
      if (v instanceof Map) { const o = new Map(); seen.set(v, o); for (const [k, x] of v) o.set(go(k), go(x)); return o; } if (v instanceof Set) { const o = new Set(); seen.set(v, o); for (const x of v) o.add(go(x)); return o; } if (v instanceof WeakMap || v instanceof WeakSet) return v;
      if (v.sk || v.um || v.il && v.b != null || v.art && v.mv && v.say) return v; const o = Object.create(Object.getPrototypeOf(v)); seen.set(v, o); for (const k of Object.keys(v)) o[k] = go(v[k]); return o;
    }; return go(C);
  };
  const lcg = q => () => (q = (q * 16807) % 2147483647) / 2147483647, FOR_ME = { dodge: 1, block: 1, blow: 1 }, L0 = { veil: 0, crit: .9999, roll: 0, ail: .9999, exp: .9999 }, L1 = { veil: 1, crit: 0, roll: 1, ail: 0, exp: 0 }, L2 = { veil: 1, crit: .9999, roll: .5, ail: .5, exp: .5 };
  const LOW = { r: () => () => .9999, k: L0 }, HIGH = { r: () => () => 0, k: L1 }, FAIR = { r: () => lcg(77), k: L2, fair: 1 }, any = n => ({ r: () => lcg(n * 7919 + 11) });

  // ================= who did it =================
  const BLOW = { hit: ['hits you', 'hit you'], block: ['hits you', 'hit you'], swarm: ['bites', 'bite'], shoot: ['shoots you', 'shoot you'], crush: ['swings his anchor at you', 'swing anchors at you'], pot: ['throws a crab pot', 'throw crab pots'], net: ['casts her net', 'cast their nets'], hook: ['throws a harpoon', 'throw harpoons'], latch: ['feeds on you', 'feed on you'], blow: ['explodes', 'explode'], roll: ['rolls into you', 'roll into you'], hex: ['preaches at you', 'preach at you'] };
  const from = (s, e, ty, was) => {
    if (e?.boss) return { k: 'e' + e.id, g: 'boss' + (e.graze || ''), one: e.graze ? `${e.boss.n} catches you in passing` : `${e.boss.n}: ${MOVES[e.int]?.n || 'strikes'}`, gz: e.graze ? 1 : 0 };
    if (e) { const burst = e.hp <= 0 && !INTENT[e.ty]?.heat, v = burst ? ['bursts', 'burst'] : INTENT[e.ty]?.heat ? BLOW.blow : e.graze ? ['catches you in passing', 'catch you in passing'] : BLOW[e.intent?.k] || BLOW.hit, n = e.name || e.title || MON[e.ty]?.n || 'Rival'; return { k: 'e' + e.id + (burst ? 'b' : ''), g: (e.name || '') + e.ty + v[0], one: `${n} ${v[0]}`, many: `${MON[e.ty]?.pl || n.replace(/y$/, 'ie') + 's'} ${v[1]}`, burst: burst || INTENT[e.ty]?.heat ? 1 : 0, gz: e.graze ? 1 : 0 }; }
    if (ty === 'debt') return { k: 'debt', g: 'debt', one: 'Your debt is due' }; if (was === 'water') return { k: 'water', g: 'water', one: 'The water' }; if (was) return { k: 'ground', g: 'ground', one: { fire: 'The fire under you', vent: 'The vent under you', spore: 'The spores' }[was] || 'The ground under you' };
    if (s.dotsMe?.length && !s.acted0) { const w = s.dotsMe.find(p => p.w)?.w; return { k: 'dot', g: 'dot', one: w || 'You are still burning' }; } return { k: 'tide', g: 'tide', one: 'The tide is coming in' };
  };
  // play f on a copy with this luck. The copy writes down what hurt you, and never ends: falling is noted and the turn is played on, so everything that was meant for you is counted
  const run = (C, how, f) => {
    const s = dup(C), r = how.r(), R0 = getR(); s.fore = 1; s.fair = how.fair ? 1 : 0; s.luck = k => FOR_ME[k] ?? (how.k ? how.k[k] : r()); s.took = new Map(); s.ups = new Set(); for (const e of s.ents.values()) { e.noloot = 1; e.carry = null; }
    s.drop = s.give = s.fall = () => { }; s.find = () => null; s.win = function () { if (!this.over) this.over = 'won'; }; s.die = function () { this.fallen = 1; }; s.minionAct = function (f) { this.acted0 = 1; return P.minionAct.call(this, f); };
    s.takeHit = function (d, ty, e) { const p = this.src; this.src = e; try { return P.takeHit.call(this, d, ty, e); } finally { this.src = p; } };
    s.lose = function (d, ty) { const w = from(this, this.src, ty, this.wetBy); this.wetBy = null; const n = this.ev.length; P.lose.call(this, d, ty); const o = this.ev.slice(n).find(x => x.t === 'ouch'), v = o ? o.d + (o.owed || 0) : d; if (!(v > 0)) return; const q = this.took.get(w.k); if (q) q.d += v; else this.took.set(w.k, { ...w, d: v, at: this.src ? [this.src.y, this.src.c] : null }); };
    setRng(r); try { if (f(s) === false) return null; } finally { setRng(R0); } return s;
  };
  // the most each of them does to you in any of these, put together. Same kind, one line
  const sum = L => { const m = new Map(); for (const s of L) if (s) for (const [k, q] of s.took) if (!m.has(k) || m.get(k).d < q.d) m.set(k, q); const G = {}; let dmg = 0, due = 0; for (const q of m.values()) { dmg += q.d; if (q.k === 'debt') due = q.d; const g = G[q.g] = G[q.g] || { ...q, n: 0, d: 0 }; g.n++; g.d += q.d; } return { dmg, due, all: m, lines: Object.values(G).sort((a, b) => b.d - a.d).map(g => ({ text: g.n > 1 && g.many ? `${g.n} ${g.many}` : g.one, dmg: Math.round(g.d), burst: g.burst, gz: g.gz })) }; };
  const net = (C, dmg, due = 0) => { const open = Math.max(0, dmg - due - C.barrier), owed = C.toSlate(open), past = Math.max(0, open - owed + due - C.ward); return { owed: Math.round(owed), life: Math.round(past), dead: past >= C.life }; };

  // ================= remembered while nothing changes =================
  const key = C => { let s = `${C.turn}|${C.played}|${C.mana}|${C.life | 0}|${C.ward | 0}|${C.barrier | 0}|${C.debt | 0}|${C.me.y}${C.me.c}|${C.free}|${C.swung}|${C.shoves || 0}|${C.count}|${C.momT}${C.mom}|${C.over || ''}|${C.W ? C.W.oy + '.' + C.W.ox + '.' + C.W.flood + '.' + C.W.comers.length : ''}|${C.light ? C.light.y + '.' + C.light.c : ''}|${C.stash.length}|`; for (const k of C.hand) s += k.u + (k.st || '') + (k.cage || '') + ','; for (const e of C.ents.values()) s += `|${e.id}.${e.hp | 0}.${e.y}${e.c}${e.slp ? 'z' : ''}${e.frz || ''}${e.pois.length}${e.burn ? e.burn.d | 0 : ''}${e.hexT || ''}${e.shockT || ''}`; for (const m of C.units()) s += `/${m.eid}.${m.hp}.${m.y}${m.c}${m.struck || 0}${m.moved || 0}`; return s; };
  let mem = { C: null, k: '', m: new Map() }; const keep = (C, k, f) => { const s = key(C); if (mem.C !== C || mem.k !== s) mem = { C, k: s, m: new Map() }; if (mem.m.has(k)) return mem.m.get(k); const v = f(); if (mem.m.size > 400) mem.m.clear(); mem.m.set(k, v); return v; };

  // ================= doing something =================
  const dots = (C, e) => { let d = 0, n = 0; for (const p of e.pois) { d += p.d * p.n; n = Math.max(n, p.n); } if (e.bleed) { d += e.bleed.d * e.bleed.n; n = Math.max(n, e.bleed.n); } if (e.burn) { let v = e.burn.d; for (let i = 0; i < e.burn.n; i++) { d += v; if ((e.burn.h || 0) + i < 3) v *= 1.25; } n = Math.max(n, e.burn.n); } return { d: d * C.theirs(e), n }; };
  const tally = s => { const m = new Map(); for (const x of s.ev) if (x.t === 'hit') m.set(x.id, (m.get(x.id) || 0) + x.d); return m; }, dead = s => new Set(s.ev.filter(x => x.t === 'die').map(x => x.id)), eaten = s => s.ev.filter(x => x.t === 'miss').map(x => x.id);
  const roused = (C, s) => { const o = []; if (!C.W) return o; C.W.packs.forEach((p, i) => { const q = s.W.packs[i]; if (p.st === 'sleep' && q.st !== 'sleep' && q.mem.some(m => !m.dead)) o.push(i); }); if (C.boss?.slp && s.W.met && s.boss?.hp > 0) o.push('boss'); return o; };
  const look = (C, f) => {
    if (C.over || C.halt) return null; const low = run(C, LOW, f); if (!low) return null; const high = run(C, HIGH, f), fair = run(C, FAIR, f), all = [low, high, fair].filter(Boolean), D = dead(low), n0 = C.ents; if (D.size) for (let i = 1; i < 4 && D.size; i++) { const s = run(C, any(i), f); if (s) all.push(s); }
    const Ds = all.map(dead), dies = new Set([...D].filter(id => n0.has(id) && Ds.every(q => q.has(id)))), may = new Set(Ds.flatMap(q => [...q]).filter(id => n0.has(id) && !dies.has(id))), hit = tally(fair || low), least = tally(low), later = new Map(), veil = new Set(eaten(low).filter(id => n0.has(id))), wakes = [...new Set(all.flatMap(s => roused(C, s)))];
    for (const id of [...hit.keys()]) if (!n0.has(id)) hit.delete(id); for (const id of may) if (!hit.has(id) && high) hit.set(id, 0); for (const e of (fair || low).ents.values()) { const a = n0.get(e.id); if (!a) continue; const q = dots(fair || low, e), d = q.d - dots(C, a).d; if (d > 1) later.set(e.id, { d, n: q.n, dies: q.d >= e.hp }); }
    const me = sum(all), o = { hit, least, dies, may, later, veil, wakes, shell: new Set(all[0].ev.filter(x => x.t === 'shell').map(x => x.id)), me: { dmg: Math.round(me.dmg), lines: me.lines, ...net(C, me.dmg, me.due) } }; o.red = [...me.all.values()].filter(q => q.burst && q.at).map(q => q.at);
    if (wakes.length) { const L = all.slice(0, 3); for (const s of L) s.took = new Map(); for (const s of L) if (!s.over) { const R0 = getR(); setRng(lcg(5)); try { s.endTurn(); } finally { setRng(R0); } } const t = sum(L); o.then = { dmg: Math.round(t.dmg), lines: t.lines, ...net(C, t.dmg, t.due) }; } return o;
  };
  X.card = (C, i, y, c) => C.hand[i] && !C.hand[i].cage ? keep(C, `c${C.hand[i].u}.${y}.${c}`, () => { const v = look(C, s => { if (!s.canPay(s.hand[i])) s.mana = Math.max(s.mana, s.costOf(s.hand[i])); return s.play(i, y, c); }); if (v && C.K[C.hand[i].s].sk?.shape === 'random' && live(C).length > 1) { for (const id of v.dies) v.may.add(id); v.dies.clear(); } return v; }) : null; // a card you cannot pay for yet still says what it would do
  X.swing = (C, id) => keep(C, 'w' + id, () => look(C, s => s.swing(id))); X.shove = (C, id) => keep(C, 's' + id, () => look(C, s => s.shove(id))); X.bid = (C, eid, id) => keep(C, `b${eid}.${id}`, () => look(C, s => s.bid(eid, id))); X.act = (C, a, y, c) => keep(C, `a${a}.${y}.${c}`, () => C.sigAct ? look(C, s => !!s.sigAct(a, y, c)) : null);

  // ================= ending the turn =================
  // bodies between you and somebody who shoots: when anything at all may bring one down first, the arrow is counted as well
  const behind = (C, L) => {
    const o = [], me = C.me; for (const e of C.ents.values()) { if (!['shot', 'hook', 'roll'].includes(e.tel?.k) || e.slp || e.frz || BOARD.hits(C, e)) continue; const [vy, vx] = BOARD.DIR[e.tel.d || 0], B = []; let there = 0; for (let k = 1; k < 9; k++) { const y = e.y + vy * k, c = e.c + vx * k; if (!BOARD.on(y, c) || C.grid[y][c] === ROCK) break; if (y === me.y && c === me.c) { there = 1; break; } const g = C.grid[y][c]; if (g > 0 && g !== e.id || g <= -10) B.push(g); } if (!there || !B.length) continue;
      const weak = g => L.some(s => { if (g < 0) return !s.units().some(m => m.eid === g) || s.ev.some(x => (x.t === 'mhit' || x.t === 'mmove') && x.eid === g); const a = C.ents.get(g), b = s.ents.get(g); return !b || b.hp < a.hp * .4 || s.ev.some(x => x.t === 'move' && x.id === g && x.push); }); if (B.every(weak)) o.push([e.id, B]); } return o;
  };
  const clear = (s, B) => { for (const g of B) { const e = g > 0 ? s.ents.get(g) : null; if (e) { s.put(e, 0); s.ents.delete(g); } else if (g < 0) { const m = s.units().find(m => m.eid === g); if (!m) continue; s.grid[m.y][m.c] = 0; s.minions = s.minions.filter(x => x !== m); s.crew = s.crew.filter(x => x !== m); } } };
  const ends = (C, H, pre) => { const f = s => { if (pre && pre(s) === false) return false; s.own = [...s.took.values()].reduce((a, q) => a + q.d, 0); s.took = new Map(); s.endTurn(); }, L = H.map(h => run(C, h, f)).filter(Boolean); if (!L.length) return null; const t = sum(L); const B = pre ? [] : behind(C, L); for (const [id, G] of B) { const s = run(C, HIGH, s => { clear(s, G); s.endTurn(); }), q = s?.took.get('e' + id); if (q && !t.all.has('e' + id)) { t.dmg += q.d; t.lines.push({ text: q.one + ', if what stands between you falls first', dmg: Math.round(q.d) }); } } t.L = L; return t; };
  X.threat = C => keep(C, 'end', () => { const a = IT.threat(C); if (C.over || C.halt) return a; let t = null; try { t = ends(C, [LOW, HIGH, any(1), any(2)]); } catch (e) { if (typeof process !== 'undefined' && process.env.FORE) throw e; } if (!t) return a; const red = [...new Set(t.L.flatMap(s => [...s.took.values()].filter(q => q.burst && q.at).map(q => q.at.join())))].map(k => k.split(',').map(Number)); return { dmg: Math.round(t.dmg), types: a.types, lines: t.lines, by: t.all, miss: a.miss, red, ...net(C, t.dmg, t.due) }; });
  // what ending the turn would cost if f were done first. k names it, so it is worked out once: FORE.after(C, 's12', s => s.shove(12))
  X.after = (C, k, f) => keep(C, 'z' + k, () => { const t = ends(C, [LOW, HIGH], f); if (t) t.dmg += Math.max(...t.L.map(s => s.own || 0)); /* and what doing it costs you there and then: somebody who bursts */ return t ? { dmg: Math.round(t.dmg), dead: net(C, t.dmg, t.due).dead } : null; });
  X.square = (C, y, c) => keep(C, `q${y}.${c}`, () => { const t = ends(C, [LOW, HIGH], s => { if (!s.step(y, c)) return false; }); return t ? Math.round(t.dmg) : Math.round(IT.danger(C, y, c)); }); X.has = (C, y, c) => mem.C === C && mem.k === key(C) && mem.m.has(`q${y}.${c}`);

  // ================= why the number is what it is =================
  const TIMES = ['', '', 'second', 'third', 'fourth', 'fifth'], near1 = (e, m) => BOARD.gap(e, m.y, m.c) <= 1;
  X.why = (C, i, id, y, c) => keep(C, `y${C.hand[i]?.u}.${id}.${y}.${c}`, () => {
    if (!C.hand[i] || C.K[C.hand[i].s].kind !== 'skill' || C.K[C.hand[i].s].minion || !C.ents.has(id)) return []; const s = dup(C), k = s.hand[i], e = s.ents.get(id), S0 = s.S, D0 = s.D, o = [], add = (n, f) => { if (Number.isFinite(f) && f > 0 && Math.abs(f - 1) > .045) o.push([n, f]); };
    const val = () => { s.look = k; s.lookAt = null; const J = IT.card(s, k); return s.expect(J, e, 1) - (J.sk.dot ? 0 : estAil(J) * .5); }, base = val(), without = (n, set) => { const u = set(); if (!u) return; const v = val(); u(); if (v > 0) add(n, base / v); }, put = (o, k, v) => { const w = o[k]; if (w === v || w == null) return null; o[k] = v; return () => { o[k] = w; }; }, flag = (n, f) => S0[f] && without(n, () => { s.S = { ...S0, [f]: 0 }; return () => { s.S = S0; }; }), kn = (n, id) => D0.kn.some(q => q.id === id) && without(n, () => { s.D = { ...D0, kn: D0.kn.filter(q => q.id !== id) }; return () => { s.D = D0; }; });
    const I = IT.card(s, k), T = y == null ? null : C.targets(I, y, c).filter(t => t[0]?.id === id).reduce((a, t) => a + t[1], 0); if (T) add(T < 1 ? 'not the first it hits' : 'hits more than once', T); if (e.slp || e.fresh) add('first card', WORLD.K.asleep); kn(e.slp ? 'does not see you' : 'from behind', 'blind'); kn('caught between you', 'pincer');
    if (e.hexT) without('marked', () => put(e, 'hexT', 0)); if (e.shockT) without('shocked', () => put(e, 'shockT', 0)); if (e.staggered) without('staggered', () => put(e, 'staggered', 0)); if (e.guard) without('his guard', () => put(e, 'guard', 0)); const w = IT.worn(s, I.id); if (w < 1) add(`${TIMES[Math.min(5, (C.rep?.n || 1) + 1)]} time running`, w);
    if (e.ty === 'crab' && !e.frz) { const a = Math.abs((e.face ?? 4) - BOARD.dirTo(e.y, e.c, C.me.y, C.me.c)) % 8; if (Math.min(a, 8 - a) < 2) add('his shell', 1 - INTENT.crab.shell / 100); } const pay = IT.payoff(s, I, e); if (pay) add(pay.n, pay.m); if (k.st) without('hidden', () => put(k, 'st', 0)); if (k.ink) without('its ink', () => put(k, 'ink', null));
    if (s.buffs.war) without(RITES.warhorn?.n || 'war', () => put(s.buffs, 'war', 0)); if (s.firm) without('stood firm', () => put(s, 'firm', 0)); if (s.buffs.dmg) without('this turn', () => put(s.buffs, 'dmg', 0)); if (s.buffs.mom) without('Second Wind', () => put(s.buffs, 'mom', 0)); if (s.run) without(KNACKS.runstart?.n || 'moved', () => put(s, 'run', 0)); if (s.missB) without(KNACKS.nearmiss?.n || 'near miss', () => put(s, 'missB', 0)); if (s.debt) without('what you owe', () => put(s, 'debt', 0));
    if (s.crew.some(m => m.id === 'lamp' && near1(e, m))) without(CREW.lamp.n, () => put(s, 'crew', [])); flag('third card', 'f_third'); flag('last card', 'f_last'); flag('low life', 'f_lowlife'); flag('full life', 'f_fulllife'); if (I.sk.ty) { const r = s.resF(e, I.sk.ty, I.S.pen); if (I.raw[I.sk.ty] >= I.total * .6) add(r < 1 ? `resists ${TYPE_NAME?.[I.sk.ty]?.toLowerCase() || I.sk.ty}` : `weak to ${TYPE_NAME?.[I.sk.ty]?.toLowerCase() || I.sk.ty}`, r); } { const d = base * (T || 1), a = IT.armoured(e, d); if (a < d) add('Stoneclad', a / d); }
    return o.sort((a, b) => Math.abs(Math.log(b[1])) - Math.abs(Math.log(a[1]))).slice(0, 3);
  });
  X.whyText = L => L.map(([n, f]) => `${n} \u00d7${f >= 9.95 ? Math.round(f) : f < .995 ? f.toFixed(2).replace(/0$/, '') : f.toFixed(1)}`).join(', ');
  X.dup = dup; X.key = key; return X;
})();
if (typeof module !== 'undefined') module.exports = globalThis.FORE = FORE;
