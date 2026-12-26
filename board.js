'use strict';
// GRAVETIDE - the board. Where everybody stands, what a card can reach, where a blow lands, how monsters walk and aim. No DOM in here.
// The rules in plain words are in studio/fight/DESIGN.md. Loaded after items.js. It gives Combat its geometry and IT its plan(), threat() and pushes.
// The one promise: B.squares() says where a blow will land, and the screen, the warning on your life and the blow itself all ask it.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));

const BOARD = (() => {
  const B = {}, DIR = B.DIR = [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]]; // clockwise from the far edge
  const T = B.T = { step: 2, shove: 1, shoves: 2, bump: .4, rock: 1.6, ff: .75, stand: 2, down: 2, jump: 1.5, fan: 1.5, near: 1.5, light: 3.2, turnsAt: [2, 3], from: 9, lean: 1.45 };
  // turnsAt: how many ordinary monsters swing at you in one turn, below tier `from` and at or above it. lean: how much harder each of them hits for that. Fewer blows, each worth getting out of the way of; whoever waited goes first next time
  // step: squares in a move. shove: breath it costs. bump: share of your main card each takes when one is pushed into another, rock: times that when it is rock. ff: how hard a blow lands on its own side, in Husks. stand, down: blows your dead take, and turns they lie
  const on = B.on = (y, c) => y >= 0 && c >= 0 && y < ROWS && c < COLS, cheb = (y, c, a, b) => Math.max(Math.abs(y - a), Math.abs(c - b)), key = (y, c) => y * COLS + c;
  const dirTo = B.dirTo = (y, c, a, b) => ((Math.round(Math.atan2(b - c, y - a) / (Math.PI / 4)) % 8) + 8) % 8, turn = (a, b) => { const d = Math.abs(a - b) % 8; return Math.min(d, 8 - d); };
  const inLine = (y, c, a, b) => y === a || c === b || Math.abs(y - a) === Math.abs(c - b);
  // the distance in squares from a square to a body, however big; 1 is touching, corners too
  const gap = B.gap = (e, y, c) => Math.max(e.y - y, 0, y - (e.y + e.h - 1), e.c - c, c - (e.c + e.w - 1));
  const P = Combat.prototype, ST = e => INTENT[e.ty]?.st || (e.rng ? 'shot' : e.rival ? 'arc' : 'jab');

  // ================= what a card reaches =================
  const BLAST = [0, 1.05, 1.5, 2.3, 3.2, 4.3, 9], RING = [1.5, 1.5, 2.3, 3.2, 4.3, 9];
  P.reach = function (I) { return (I.sk.rng || 0) + (this.stride ? 2 : 0); }; // Best Foot adds two
  // may this card be aimed at this square
  P.inReach = function (I, y, c) {
    const s = I.sk.shape, m = this.me, r = this.reach(I); if (['front', 'all', 'random', 'summon'].includes(s)) return true; if (s === 'column' || s === 'sweep') return y !== m.y || c !== m.c; if (s === 'row') return Math.abs(y - m.y) <= r;
    if (s === 'blast') return cheb(y, c, m.y, m.c) <= r; const e = this.at(y, c); return e ? gap(e, m.y, m.c) <= r : cheb(y, c, m.y, m.c) <= r;
  };
  P.cells = function (I, y, c) {
    const s = I.sk.shape, o = [], m = this.me, d = s === 'column' || s === 'sweep' ? dirTo(m.y, m.c, y, c) : 0; for (let a = 0; a < ROWS; a++) for (let b = 0; b < COLS; b++) {
      let ok = false; if (s === 'blast') ok = Math.hypot(a - y, b - c) <= BLAST[Math.min(6, I.rad)]; else if (s === 'column') ok = this.lineMul(I, d, a, b) > 0; else if (s === 'row') ok = Math.abs(a - y) <= I.rad; else if (s === 'all') ok = true;
      else if (s === 'front') { const q = Math.hypot(a - m.y, b - m.c); ok = q > 0 && q <= RING[Math.min(5, I.rad)]; }
      else if (s === 'sweep') { const q = cheb(a, b, m.y, m.c), t = q ? turn(d, dirTo(m.y, m.c, a, b)) : 9; ok = q === 1 && t <= 1 + I.rad || q === 2 && I.rad > 1 && t <= I.rad - 1; } else ok = a === y && b === c;
      if (ok) o.push([a, b]);
    } return o;
  };
  // a line runs from you to the edge. A wide one takes the lines beside it, and extra projectiles fly down the next ones out for 60%
  P.lineMul = function (I, d, a, b) {
    const [vy, vx] = DIR[d], y = a - this.me.y, x = b - this.me.c, s = vy ? y / vy : x / vx; if (s < 1) return 0; if (Number.isInteger(s)) for (let k = 1; k <= s; k++) { const py = a - vy * (s - k), px = b - vx * (s - k); if (on(py, px) && this.grid[py][px] === ROCK) return 0; } const o = vx === 0 ? x : vy === 0 ? y : x - s * vx, q = Math.abs(o) - I.rad; if (q <= 0) return 1; return q * 2 - (o > 0 ? 1 : 0) <= I.proj ? .6 : 0;
  };
  // list of [monster, multiplier]
  P.targets = function (I, y, c) {
    const s = I.sk.shape, m = this.me, all = [...this.ents.values()].filter(e => e.hp > 0); if (!all.length) return []; const near = (y, c, not, r = 99) => all.filter(e => !(not && not.has(e)) && this.dist(e, y, c) <= r).sort((a, b) => this.dist(a, y, c) - this.dist(b, y, c));
    if (['blast', 'column', 'row', 'sweep', 'all', 'front'].includes(s)) {
      const set = new Set(), out = [], d = s === 'column' ? dirTo(m.y, m.c, y, c) : 0; for (const [a, b] of this.cells(I, y, c)) { const e = this.at(a, b), k = e && e.hp > 0 ? s === 'column' ? this.lineMul(I, d, a, b) : 1 : 0; if (!k) continue; if (!set.has(e)) { set.add(e); out.push([e, k]); } else { const q = out.find(q => q[0] === e); q[1] = Math.max(q[1], k); } }
      if (out.length && I.tags.includes('proj') && I.chain) { const [ly, lc] = this.pos(out[out.length - 1][0]); for (const e of near(ly, lc, set, T.fan).slice(0, I.chain)) out.push([e, .8]); }
      const [oy, oc] = s === 'blast' ? [y, c] : [m.y, m.c]; return out.sort((a, b) => this.dist(a[0], oy, oc) - this.dist(b[0], oy, oc));
    }
    if (s === 'all') { const L = this.live(); return L.map(e => [e, 1]).sort((a, b) => this.dist(a[0], m.y, m.c) - this.dist(b[0], m.y, m.c)); }
    if (s === 'random') { const out = []; for (let i = 0; i < I.proj; i++) out.push([null, 1]); for (let i = 0; i < I.chain * Math.ceil(I.proj / 3); i++) out.push([null, .6]); return out; }
    const first = near(y, c).find(e => gap(e, m.y, m.c) <= this.reach(I)); if (!first || this.dist(first, y, c) > 1.5) return [];
    if (s === 'chain') { const out = [], set = new Set(); let e = first, k = 1; for (let i = 0; i <= I.chain && e; i++) { out.push([e, k]); set.add(e); const [ey, ec] = this.pos(e); k *= .97; const f = e; e = near(ey, ec, set, T.jump)[0]; if (!e && I.S.f_selfchain) { e = near(ey, ec, null, T.jump).find(x => x !== f) || f; k = Math.min(k, .3); } } return out; }
    const [fy, fc] = this.pos(first), ord = [first, ...near(fy, fc, new Set([first]), T.fan)], n = s === 'single' ? 1 + I.proj : I.proj, out = []; for (let i = 0; i < n; i++) out.push([ord[i % ord.length], i < ord.length ? 1 : .4]);
    const ex = Math.min(ord.length - Math.min(n, ord.length), I.chain * Math.ceil(Math.max(1, n) / 2)); for (let i = 0; i < ex; i++) out.push([ord[n + i], .75]); if (I.S.f_selfchain) for (let i = Math.max(0, ex); i < Math.min(12, I.chain * Math.ceil(Math.max(1, n) / 2)); i++) out.push([ord[i % ord.length], .3]); return out;
  };
  // every square worth trying a card on from where you stand
  const spots = (C, I) => {
    const s = I.sk.shape, m = C.me, o = []; if (['all', 'front', 'random', 'summon'].includes(s)) return [[m.y, m.c]]; if (s === 'column' || s === 'sweep') { for (const [a, b] of DIR) if (on(m.y + a, m.c + b)) o.push([m.y + a, m.c + b]); return o; }
    if (s === 'row') { for (let y = 0; y < ROWS; y++) if (Math.abs(y - m.y) <= C.reach(I)) o.push([y, m.c]); return o; }
    for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (C.inReach(I, y, c) && (s === 'blast' || C.at(y, c) || s === 'chain' && C.minAt(y, c)?.id === 'rod')) o.push([y, c]); return o;
  };
  P.canHit = function (I) { return !this.ents.size ? false : ['all', 'random', 'summon'].includes(I.sk.shape) ? true : spots(this, I).some(([y, c]) => this.targets(I, y, c).length); };
  P.best = function (I) {
    let b = null; const s = I.sk.shape; if (s === 'summon') return { y: this.me.y, c: this.me.c, v: 0 }; if (!this.ents.size) return null;
    if (s === 'random') { const l = [...this.ents.values()], d = l.reduce((a, e) => a + Math.min(e.hp, this.expect(I, e, 1)), 0) / l.length * I.proj; return { y: this.me.y, c: this.me.c, v: d }; }
    const memo = new Map(), shr = this.shares(), base = e => { let v = memo.get(e); if (v == null) memo.set(e, v = this.expect(I, e, 1)); return v; }, L = monLife(this.map.tier);
    for (const [y, c] of spots(this, I)) { let v = 0; let o = new Map(); for (const [e, m] of this.targets(I, y, c)) o.set(e.id, (o.get(e.id) || 0) + base(e) * m); if (shr) o = this.shared(o); for (const [id, d] of o) { const e = this.ents.get(id); if (!e) continue; const k = d >= e.hp; v += (Math.min(e.hp, d) * (1 + (e.tel && B.hits(this, e) ? .15 : 0)) + (k ? L * (.4 + e.r * .3) : 0)) * IT.care(this, e, k); } if (v > 0 && (!b || v > b.v)) b = { y, c, v }; }
    return b;
  };

  // ================= you, on your feet =================
  const SOLID = g => g === ROCK || g === DEEP; B.solid = SOLID;
  const FREE = (C, y, c) => on(y, c) && !C.grid[y][c];
  // while the Caller plays a card (C.body) it is you who are moved, not he
  B.place = (C, y, c) => { if (C.body) { const b = C.body; if (C.grid[b.y]?.[b.c] === -1) C.grid[b.y][b.c] = 0; b.y = y; b.c = c; C.grid[y][c] = -1; return; } if (C.me && C.grid[C.me.y]?.[C.me.c] === -1) C.grid[C.me.y][C.me.c] = 0; C.me = { y, c }; C.grid[y][c] = -1; };
  // the squares one move can end on, each with the way there. Your own dead let you through, monsters do not
  P.steps = function () { if (this.W && WORLD.quiet(this)) return WORLD.steps(this);
    const m = this.me, o = new Map(), seen = new Set([key(m.y, m.c)]); let q = [[m.y, m.c, []]]; if (this.grabbed()) return o;
    for (let s = 0; s < T.step; s++) { const n = []; for (const [y, c, p] of q) for (let i = 0; i < 8; i += 2) { const a = y + DIR[i][0], b = c + DIR[i][1]; if (!on(a, b) || seen.has(key(a, b)) || this.grid[a][b] > 0 || SOLID(this.grid[a][b])) continue; seen.add(key(a, b)); const w = [...p, [a, b]]; if (!GROUND.sticky(this, a, b)) n.push([a, b, w]); if (!this.grid[a][b]) o.set(key(a, b), { y: a, c: b, path: w }); } q = n; } return o;
  };
  // a Sick Nurse who has hold of you: not a step until she is dead, frozen or shoved off
  P.grabbed = function () { for (const e of this.ents.values()) if (e.grip && e.hp > 0 && !e.frz && gap(e, this.me.y, this.me.c) === 1) return e; return null; };
  P.stepCost = function () { return this.free > 0 || this.W && WORLD.quiet(this) ? 0 : 1; };
  P.canStep = function () { return !this.over && !this.grabbed() && this.mana >= this.stepCost(); };
  P.step = function (y, c) {
    if (this.over || this.halt || !this.canStep()) return false; const s = this.steps().get(key(y, c)); if (!s) return false; const was = { ...this.me, free: this.free, mana: this.mana, run: this.run, kr: this.kc.runstart, mom: this.mom, chain: this.chain }, m0 = this.momT; if (this.free > 0) this.free--; else if (!(this.W && WORLD.quiet(this))) this.mana--; this.emit({ t: 'step', y, c, path: s.path, from: [was.y, was.c] }); const sw = this.minAt(y, c); B.place(this, y, c); was.stride = this.stride; if (this.S.f_stride && s.path?.length > 1) this.stride = 1; if (sw) { sw.y = was.y; sw.c = was.c; this.grid[was.y][was.c] = sw.eid; this.emit({ t: 'mmove', eid: sw.eid, y: sw.y, c: sw.c }); } this.back = this.W && WORLD.quiet(this) ? null : was; CREWB.stepped(this); if (this.W) WORLD.stepped(this); if (this.momT !== m0) this.back = null; /* it drew a card: too late */ this.breathe(); IT.plan(this); this.emit({ t: 'state', ...this.snap() }); return true;
  };
  P.unstep = function () { const b = this.back; if (!b || this.over) return false; this.emit({ t: 'step', y: b.y, c: b.c, path: [[b.y, b.c]], from: [this.me.y, this.me.c], back: 1 }); B.place(this, b.y, b.c); this.stride = b.stride; this.free = b.free; this.mana = b.mana; this.run = b.run || 0; this.kc.runstart = b.kr || 0; this.mom = b.mom; this.chain = b.chain || 0; this.back = null; IT.plan(this); this.emit({ t: 'state', ...this.snap() }); return true; };
  // air pockets
  P.breathe = function () { const i = this.air.findIndex(a => a[0] === this.me.y && a[1] === this.me.c); if (i < 0) return; const [y, c] = this.air.splice(i, 1)[0]; this.back = null; this.gainMana(1); this.emit({ t: 'air', y, c, on: 0, mana: this.mana }); CREWB.fire(this, 'air', {}); };
  B.pocket = C => { if (C.air.length > 1) return; const L = []; for (let y = 1; y < ROWS - 1; y++) for (let c = 0; c < COLS; c++) if (!C.grid[y][c] && cheb(y, c, C.me.y, C.me.c) > 1 && !C.air.some(a => a[0] === y && a[1] === c) && !C.ter?.[y]?.[c] && !(C.boss?.hp > 0 && y < 2)) L.push([y, c]); if (!L.length) return; const a = pick(L); C.air.push(a); C.emit({ t: 'air', y: a[0], c: a[1], on: 1 }); };
  // ----- pushing -----
  P.canShove = function (e) { return !!e && !e.boss && !(e.shovT === this.turn && e.shovN >= T.shoves) && e.hp > 0 && !this.over && this.mana >= this.shoveCost(e) && gap(e, this.me.y, this.me.c) === 1; };
  P.shoveCost = function () { return T.shove; }; P.shoveFar = function () { return 1; }; // the Tallyman has his own, in cls_reaver.js
  // what a bump takes: a share of one card of yours on that monster, as things stand, without luck. The same number is shown and dealt
  B.mainOn = (C, e) => { const M = C.K.main; if (!M || !e) return 0; let d = 0; for (const t of TYPES) if (M.raw[t]) d += M.raw[t] * C.resF(e, t, M.S.pen); const s = M.sk.shape; return d * C.dmgMult(M, e) / (e.slp || e.fresh ? WORLD.K.asleep : 1) /* the ambush belongs to a card */ * (M.sk.dot ? M.dotMul * M.dur * .8 : 1 + M.critC / 100 * (M.critM - 1)) * (M.minion ? 1.6 : s === 'proj' || s === 'random' ? 1 + .4 * (M.proj - 1) : 1); };
  P.bumpK = function () { return T.bump; };
  B.bump = (C, e, rock) => IT.armoured(e, B.mainOn(C, e) * C.bumpK() * (rock ? T.rock : 1));
  P.shove = function (id) { const e = this.ents.get(id); if (this.halt || !this.canShove(e)) return false; const cost = this.shoveCost(e), far = this.shoveFar(e); this.mana -= cost; if (e.shovT !== this.turn) { e.shovT = this.turn; e.shovN = 0; } e.shovN++; this.back = null; IT.fresh(this); this.shoves = (this.shoves || 0) + 1; this.shoved = (this.shoved || 0) + 1; this.emit({ t: 'shove', id, y: e.y, c: e.c, far, free: cost ? 0 : 1 }); this.knock(e, dirTo(this.me.y, this.me.c, e.y, e.c), far); this.explosions(); IT.plan(this); this.after(); return true; };
  // n squares along d. Pushed into somebody, or off the edge of the walk, it stops and is hurt, and so is whoever it hit
  P.knock = function (e, d, n = 1) {
    if (!e || e.boss || e.hp <= 0) return; for (let i = 0; i < n; i++) { const y = e.y + DIR[d][0], c = e.c + DIR[d][1]; if (FREE(this, y, c)) { this.put(e, 0); e.y = y; e.c = c; this.put(e, 1); this.emit({ t: 'move', id: e.id, y, c, push: 1 }); if (GROUND.is(this, y, c, 'spore')) { GROUND.burst(this, y, c); if (e.hp <= 0) return; } if (GROUND.is(this, y, c, 'ice') && n < 9) n++; continue; } if (GROUND.pushedInto(this, e, y, c)) { if (e.hp <= 0) return; break; } const x = this.at(y, c), M = this.K.main, rock = on(y, c) && this.grid[y][c] === ROCK, h = B.bump(this, e, rock), hx = x ? B.bump(this, x) : 0; this.emit({ t: 'bump', id: e.id, by: x?.id, y, c }); this.gainMom(); this.hurt(e, h, M?.sk.ty || 'phys', false, null); if (x && x.hp > 0) this.hurt(x, hx, M?.sk.ty || 'phys', false, null); this.bumped?.(e, d, h, x); CREWB.fire(this, 'bump', { e }); break; } IT.pushed(this, e); CREWB.fire(this, 'push', { e });
  };
  // dragged towards a square, by a harpoon
  P.haul = function (e, n) { for (let i = 0; i < n; i++) { const m = this.me; if (gap(e, m.y, m.c) <= 1) return; const [a, b] = DIR[dirTo(m.y, m.c, e.y, e.c)], y = m.y + a, c = m.c + b; if (!FREE(this, y, c)) return; this.emit({ t: 'step', y, c, path: [[y, c]], from: [m.y, m.c], haul: 1 }); B.place(this, y, c); this.breathe(); } };
  // back on your feet after a fall: the free square where least is coming, near the edge
  B.safest = (C, L) => { let b = null, v = 1e99; for (const [y, c] of L) { const d = IT.danger(C, y, c) - y * .001; if (d < v) { v = d; b = [y, c]; } } return b; };
  B.land = C => { const L = []; for (let y = ROWS - 2; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!C.grid[y][c] || C.grid[y][c] === -1) L.push([y, c]); const p = B.safest(C, L); if (p && (p[0] !== C.me.y || p[1] !== C.me.c)) { C.emit({ t: 'step', y: p[0], c: p[1], path: [p], from: [C.me.y, C.me.c], rope: 1 }); B.place(C, ...p); } C.back = null; };

  // ================= your dead, on theirs =================
  const near0 = (C, y, c, L) => L.sort((a, b) => Math.hypot(a[0] - y, a[1] - c) - Math.hypot(b[0] - y, b[1] - c) || a[0] - b[0])[0], open = C => { const o = []; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!C.grid[y][c]) o.push([y, c]); return o; };
  P.standing = function () { return this.minions.filter(m => !m.down); };
  P.units = function () { return [...this.minions.filter(m => !m.down), ...this.crew]; };
  P.minAt = function (y, c) { const g = on(y, c) ? this.grid[y][c] : 0; return g < -1 ? this.minions.find(m => m.eid === g) || this.crew.find(m => m.eid === g) : null; };
  P.raise = function (m) { const p = near0(this, this.me.y - .6, this.me.c, open(this)); if (!p) { m.down = 1; return false; } m.y = p[0]; m.c = p[1]; m.hp = T.stand; m.down = 0; this.grid[m.y][m.c] = m.eid; this.emit({ t: 'mup', eid: m.eid, id: m.id, y: m.y, c: m.c, n: m.n }); return true; };
  P.fallMin = function (m) { this.grid[m.y][m.c] = 0; m.down = T.down; this.emit({ t: 'mdown', eid: m.eid, n: m.n }); CREWB.fire(this, 'fall', { m }); };
  P.dropMin = function (m) { if (!m.down) this.grid[m.y][m.c] = 0; this.emit({ t: 'mdown', eid: m.eid, gone: 1 }); };
  P.hitMin = function (m, big) { if (m.down) return; m.hp -= big ? 2 : 1; this.emit({ t: 'mhit', eid: m.eid, hp: m.hp }); if (m.hp <= 0) m.crew ? CREWB.fall(this, m) : this.fallMin(m); };
  // each walks up to two squares to the nearest monster, or the one you pointed at, and strikes what it can reach
  P.minionAct = function (f = 1) {
    for (const m of this.standing()) this.actMin(m, f);
  };
  P.actMin = function (m, f = 1, stay) {
    {
      const I = this.K[m.s]; if (!I || !I.minion || !this.ents.size) return; const r = I.sk.mr || 1, k0 = this.kills, reachable = () => [...this.ents.values()].filter(e => e.hp > 0 && (!e.slp || stay) && gap(e, m.y, m.c) <= r), Q = this.S.f_named && this.ents.get(this.point);
      const goal = Q && Q.hp > 0 ? Q : [...this.ents.values()].filter(e => e.hp > 0 && !e.slp).sort((a, b) => gap(a, m.y, m.c) - gap(b, m.y, m.c) || a.hp - b.hp)[0]; if (!goal) return;
      if (!stay && gap(goal, m.y, m.c) > r) { let q = [[m.y, m.c]], b = [m.y, m.c], bd = gap(goal, m.y, m.c) * 10 + Math.hypot(goal.y - m.y, goal.c - m.c); const seen = new Set([key(m.y, m.c)]); for (let s = 0; s < (I.sk.msp || 2); s++) { const n = []; for (const [y, c] of q) for (const [vy, vx] of DIR) { const a = y + vy, z = c + vx; if (!FREE(this, a, z) || seen.has(key(a, z)) || this.W && [...this.ents.values()].some(e => e.slp && gap(e, a, z) <= 1)) continue; seen.add(key(a, z)); n.push([a, z]); const d = gap(goal, a, z) * 10 + Math.hypot(goal.y - a, goal.c - z); if (d < bd) { bd = d; b = [a, z]; } } q = n; } if (b[0] !== m.y || b[1] !== m.c) { this.grid[m.y][m.c] = 0; [m.y, m.c] = b; this.grid[m.y][m.c] = m.eid; this.emit({ t: 'mmove', eid: m.eid, y: m.y, c: m.c }); } }
      const L = reachable().sort((a, b) => (b === Q) - (a === Q) || a.hp - b.hp), i = this.minions.indexOf(m), nm = (this.S.f_named ? 1 + Math.min(100, m.k * 4) / 100 : 1) * CREWB.lead(this, m); if (L.length) for (let j = 0; j < I.sk.mhits; j++) { const e = L[j % L.length]; if (e.hp <= 0) continue; this.emit({ t: 'proj', id: 'minion', ty: I.sk.ty, min: i, eid: m.eid, to: this.pos(e) }); this.hit(I, e, f * nm * (j < L.length ? 1 : .6)); } this.beat(60); this.explosions(); this.credit(m, this.kills - k0);
    }
  };
  // those who fell get up beside you
  P.wake = function () { for (const m of this.minions) if (m.down && --m.down <= 0) this.raise(m); };

  // ================= where a blow lands =================
  // who is on a square, if you stood at `me` instead of where you are
  const who = (C, y, c, me) => { if (me) { if (y === me.y && c === me.c) return 'me'; if (C.grid[y][c] === -1) return null; } const g = C.grid[y][c]; return !g ? null : g === -1 ? 'me' : g < 0 ? C.minAt(y, c) : C.ents.get(g) || null; };
  const crushes = (C, x) => x === 'me' || x && x.eid || x && !x.boss && x.r < 2 && x.hp <= monLife(C.map.tier) * INTENT.cart.crush;
  B.squares = (C, e, me) => {
    const t = e.tel; if (!t) return []; const o = []; if (t.at) return t.at; const y0 = e.y, c0 = e.c, [vy, vx] = DIR[t.d || 0], add = (y, c) => { if (on(y, c)) o.push([y, c]); };
    if (t.k === 'shot' || t.k === 'hook' || t.k === 'roll') { for (let s = 1; s < 8; s++) { const y = y0 + vy * s, c = c0 + vx * s; if (!on(y, c) || C.grid[y][c] === ROCK) break; const w = who(C, y, c, me); if (t.k === 'roll') { if (w && !crushes(C, w)) break; o.push([y, c]); continue; } o.push([y, c]); if (w) break; } return o; }
    if (t.k === 'jab') add(y0 + vy, c0 + vx); else if (t.k === 'lunge') { add(y0 + vy, c0 + vx); add(y0 + vy * 2, c0 + vx * 2); } else if (t.k === 'arc') for (const i of [7, 0, 1]) { const [a, b] = DIR[(t.d + i) % 8]; add(y0 + a, c0 + b); } else if (t.k === 'around' || t.k === 'boom') for (const [a, b] of DIR) add(y0 + a, c0 + b); return o;
  };
  // beside a red square, and not on one
  // only the big ones shake the ground round their blow: a boss, a rival or a rare. B.shake is that ground, square by square, and the screen paints it amber
  const SHAKES = e => e.boss || e.r > 1; B.shake = (C, e) => { if (C.map.gd === 1 || !SHAKES(e) || !e.tel || e.tel.k === 'boom' || e.tel.k === 'roll') return []; const L = B.squares(C, e), o = []; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (!L.some(p => p[0] === y && p[1] === c) && L.some(p => cheb(p[0], p[1], y, c) <= 1) && gap(e, y, c) > 0) o.push([y, c]); return o; };
  B.grazes = (C, e, me) => { if (C.map.gd === 1 || !SHAKES(e)) return false; /* the first map teaches one thing: step off and it misses */ const m = me || C.me, L = B.squares(C, e, me); return L.length && !L.some(([y, c]) => y === m.y && c === m.c) && L.some(([y, c]) => cheb(y, c, m.y, m.c) <= 1); };
  const graze = (C, e, d) => { e.graze = 1; const r = C.takeHit(d * HOLD.graze, e.el, e); e.graze = 0; return r; };
  B.hits = (C, e, me) => { const m = me || C.me; return B.squares(C, e, me).some(([y, c]) => y === m.y && c === m.c); };
  const CROSS = (y, c) => [[y, c], [y - 1, c], [y + 1, c], [y, c - 1], [y, c + 1]].filter(p => on(...p)), BOX = (y, c, r = 1) => { const o = []; for (let a = y - r; a <= y + r; a++) for (let b = c - r; b <= c + r; b++) if (on(a, b)) o.push([a, b]); return o; }, ALL = f => { const o = []; for (let y = 0; y < ROWS; y++) for (let c = 0; c < COLS; c++) if (f(y, c)) o.push([y, c]); return o; };
  // could it strike t from y, c? Returns the way it would face, or null
  const aimFrom = (C, e, st, y, c, t) => {
    const g = cheb(y, c, t.y, t.c); if (!g) return null; const d = dirTo(y, c, t.y, t.c); switch (st) {
      case 'around': case 'jab': case 'arc': return g === 1 ? d : null; case 'lunge': return g <= 2 && inLine(y, c, t.y, t.c) ? d : null;
      case 'shot': case 'hook': { if (!inLine(y, c, t.y, t.c)) return null; const [vy, vx] = DIR[d]; for (let s = 1; s < g; s++) { const w = C.grid[y + vy * s][c + vx * s]; if (w && w !== e.id) return null; } return d; }
      case 'roll': { if (y !== t.y && c !== t.c) return null; const [vy, vx] = DIR[d]; for (let s = 1; s < g; s++) if (C.grid[y + vy * s][c + vx * s] === ROCK) return null; return d; } default: return d;
    }
  };
  const FAR = { shot: 3, hook: 3, cross: 3, square: 3, drop: 3 }, AIMAT = { cross: CROSS, square: BOX, drop: (y, c) => [[y, c]] };
  // whom it goes for: you, unless one of your dead is clearly closer
  // some are after you and nobody else: whoever leads, those who shoot or cast, and one in four of the rest. A Deckhand beside them or a Decoy still turns their heads
  const L0 = (C, e) => C.units().some(m => m.id === 'deckhand' && gap(e, m.y, m.c) === 1 || m.id === 'decoy' && gap(e, m.y, m.c) <= 3);
  const marks = (C, e) => { if (C.callT === C.turn && cheb(e.y, e.c, C.me.y, C.me.c) < 5) return [{ y: C.me.y, c: C.me.c, d: 0, me: 1 }]; /* Last Call */ if (e.eye && !L0(C, e)) return [{ y: C.me.y, c: C.me.c, d: 0, me: 1 }]; const L = [{ y: C.me.y, c: C.me.c, d: cheb(e.y, e.c, C.me.y, C.me.c), me: 1 }]; for (const m of C.units()) if (m.id !== 'rod' || STORM.turns(C, m, e)) L.push({ y: m.y, c: m.c, d: cheb(e.y, e.c, m.y, m.c) + (m.id === 'deckhand' && gap(e, m.y, m.c) === 1 || m.id === 'decoy' && gap(e, m.y, m.c) <= 3 ? -9 : 1) }); return L.sort((a, b) => a.d - b.d); };
  const worst = B.worst = (C, e) => { let b = null, bf = .999; for (const x of C.ents.values()) if (x !== e && x.hp > 0 && !x.boss && x.hp / x.max < bf) { bf = x.hp / x.max; b = x; } return b; };
  const brightest = B.brightest = (C, e) => { let b = null; for (const x of C.ents.values()) if (x !== e && x.hp > 0 && !x.boss && !x.lamp && x.ty !== e.ty && (!b || x.dmg > b.dmg)) b = x; return b; };
  const helping = (C, e) => { const K = INTENT[e.ty] || {}; return K.mend && !C.tideUp && worst(C, e) || K.light && brightest(C, e) || null; };
  // choose the next blow. Sets e.tel, or null when it has nothing to swing at
  B.ready = (C, e) => {
    if (e.boss) return B.aimBoss(C, e); const K = INTENT[e.ty] || {}, st = ST(e); e.tel = null; if (e.slp) return; { const t = marks(C, e)[0]; e.face = dirTo(e.y, e.c, t.y, t.c); } if (e.frz || e.hp <= 0) return; if (K.heat) { if ((e.heat || 0) >= K.heat - 1) e.tel = { k: 'boom' }; return; } if (e.rest || helping(C, e)) return;
    for (const t of marks(C, e)) { const d = aimFrom(C, e, st, e.y, e.c, t); if (d == null) continue; e.tel = AIMAT[st] ? { k: st, at: AIMAT[st](t.y, t.c) } : { k: st, d }; e.face = d; e.atMe = !!t.me; return; }
  };
  // a boss marks its squares when it settles on a move, and a move that charges keeps them
  const BOSSAT = {
    slam: (C, e, m) => BOX(m.y, m.c), volley: (C, e, m) => ALL((y, c) => y === m.y || c === m.c), hush: (C, e) => ALL((y, c) => { const g = gap(e, y, c); return g > 0 && g < 3; }), grind: (C, e) => ALL((y, c) => { const g = gap(e, y, c); return g > 0 && g < 3; }), rot: (C, e, m) => ALL((y, c) => (y + c) % 2 === (m.y + m.c) % 2),
    drain: (C, e, m) => ALL((y, c) => Math.abs(c - m.c) < 2), bucket: (C, e, m) => ALL((y, c) => Math.abs(c - m.c) < 2), drag: (C, e, m) => { const a = m.y >= ROWS - 1 ? -1 : 1; return ALL((y, c) => y === m.y || y === m.y + a); }, levy: (C, e, m) => CROSS(m.y, m.c), moor: (C, e, m) => ALL((y, c) => c === m.c || Math.abs(y - m.y) + Math.abs(c - m.c) < 2), dues: (C, e, m) => CROSS(m.y, m.c),
    blast: (C, e, m) => { const s = pick(Array.from({ length: COLS - 1 }, (_, i) => i).filter(s => Math.min(Math.abs(m.c - s), Math.abs(m.c - s - 1)) < 4)); /* never further than two free moves */ return ALL((y, c) => c !== s && c !== s + 1); }, closing: (C, e, m) => { const L = []; for (let s = 0; s < COLS - 1; s++) for (let r = 2; r < ROWS - 1; r++) if (Math.min(Math.abs(m.c - s), Math.abs(m.c - s - 1)) + Math.min(Math.abs(m.y - r), Math.abs(m.y - r - 1)) < 4 && [[r, s], [r + 1, s], [r, s + 1], [r + 1, s + 1]].filter(p => !SOLID(C.grid[p[0]][p[1]])).length > 1) L.push([s, r]); const [s, r] = pick(L); return ALL((y, c) => !((c === s || c === s + 1) && (y === r || y === r + 1))); },
  };
  B.aimBoss = (C, e) => { const M = MOVES[e.int]; if (!M?.x) { e.tel = null; return; } if (M.charge && e.tel?.m === e.int) return; e.tel = { k: 'boss', m: e.int, at: (BOSSAT[e.int] || BOSSAT.slam)(C, e, C.me).filter(([y, c]) => gap(e, y, c) > 0) }; e.atMe = e.tel.at.some(([y, c]) => y === C.me.y && c === C.me.c); };

  // ================= a monster's turn =================
  // just before a blow: whose it is, where, and what it means for you. me: it lands on you, gz: it shakes you, slip: it was meant for you and you are gone
  const meant = (C, e) => { const u = 1 + C.tideUp * .12; if (e.boss) { const M = MOVES[e.int]; return (M.per === 'hand' ? Math.min(5, C.held || 0) : M.hits || 1) * through(C, e.dmg * C.moveX(e, M) * (e.chill ? .7 : 1) * u * (e.staggered ? STAG.blow : 1), e.el, e, 0, 1); } return through(C, B.blow(C, e) * u, e.tel?.k === 'boom' ? 'fire' : e.el, e, heavy(e), 1) * (e.mods.includes('savage') ? 1.6 : 1); };
  B.tell = (C, e, x = 1) => { const sq = x ? B.squares(C, e) : [], me = sq.some(([y, c]) => y === C.me.y && c === C.me.c), gz = !me && x && B.grazes(C, e); C.emit({ t: 'tell', id: e.id, sq, me: me ? 1 : 0, gz: gz ? 1 : 0, slip: x && e.atMe && !me ? 1 : 0, big: e.boss || heavy(e) ? 1 : 0 }); };
  B.bossStrike = (C, e, d, n) => { const sq = B.squares(C, e), near = B.grazes(C, e), away = e.atMe && !sq.some(([y, c]) => y === C.me.y && c === C.me.c), worth = away ? meant(C, e) : 0; let landed = false; e.tel = null; for (let i = 0; i < n && !C.fell && !C.over && e.hp > 0; i++) { for (const [y, c] of sq) { const w = who(C, y, c); if (!w || w === e) continue; if (w === 'me') { if (C.takeHit(d, e.el, e)) landed = true; if (C.fell || C.over) break; } else if (w.eid) { if (!i) C.hitMin(w, 1); } else if (!i) onOwn(C, e, w, MOVES[e.int]?.x || 1); } C.beat(90); } if (away) C.slip(e, worth); if (near && !C.fell && !C.over && e.hp > 0) graze(C, e, d); C.explosions(); return landed; };
  // how many steps every square is from t, walking round rock and deep water. Kept while nothing solid moves
  const way = (C, t) => { const k = t.y * COLS + t.c, W = C.wayM && C.wayT === C.turn && C.wayG === C.grid ? C.wayM : (C.wayT = C.turn, C.wayG = C.grid, C.wayM = new Map()); let D = W.get(k); if (D) return D; D = new Array(ROWS * COLS).fill(30); D[k] = 0; let q = [[t.y, t.c]]; while (q.length) { const n = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + DIR[i][0], b = c + DIR[i][1]; if (!on(a, b) || D[a * COLS + b] < 30 || SOLID(C.grid[a][b])) continue; D[a * COLS + b] = D[y * COLS + c] + 1; n.push([a, b]); } q = n; } W.set(k, D); return D; };
  // it walks to the best square it can get to: one it can strike from if there is one, near or far as suits it
  B.walk = (C, e) => {
    const K = INTENT[e.ty] || {}, st = ST(e), far = FAR[st] || 0, sp = e.sp + (C.tideUp > 2 ? 1 : 0), T0 = marks(C, e), shy = K.mend || K.light, fly = K.fly; if (sp < 1 || e.grip && C.grabbed() === e) return; C.put(e, 0); const seen = new Map([[key(e.y, e.c), 0]]), L = [[e.y, e.c, 0]]; let q = [[e.y, e.c]];
    for (let s = 1; s <= sp; s++) { const n = []; for (const [y, c] of q) for (let i = 0; i < 8; i += 2) { const a = y + DIR[i][0], b = c + DIR[i][1]; if (!on(a, b) || seen.has(key(a, b))) continue; const full = C.grid[a][b]; if (full && !(fly && (full > 0 || full === DEEP)) && !(full > 0 && C.ents.get(full)?.slp) /* it steps over those who sleep */) continue; seen.set(key(a, b), s); if (fly || !GROUND.sticky(C, a, b)) n.push([a, b]); if (!full) L.push([a, b, s]); } q = n; }
    let best = null, bv = -1e9; for (const [y, c, s] of L) { let v = -s * .3 + (e.sure0 ? 0 : rng() * .8) /* where a boss drags him is no accident: it has been foretold */ - (GROUND.is(C, y, c, 'fire') ? 30 : 0), hit = 0; const g = cheb(y, c, C.me.y, C.me.c); if (K.heat) v -= g * 4; else { for (const t of T0) if (aimFrom(C, e, st, y, c, t) != null) { hit = t.me ? 100 : 80; break; } if (shy) hit = 0; v += hit; if (far || shy) v -= Math.max(0, 3 - g) * 5 + Math.max(0, g - 4) * 2; if (!hit && !shy) { const t = T0[0]; v -= st === 'roll' || st === 'shot' || st === 'hook' ? Math.min(Math.abs(t.y - y), Math.abs(t.c - c), Math.abs(Math.abs(t.y - y) - Math.abs(t.c - c))) * 4 : way(C, t)[y * COLS + c] * 4; if (far) v -= Math.min(12, way(C, t)[y * COLS + c]) * .6; } } if (v > bv) { bv = v; best = [y, c]; } }
    const mv = best && (best[0] !== e.y || best[1] !== e.c); if (mv) [e.y, e.c] = best; C.put(e, 1); if (mv) { e.moved = 1; C.emit({ t: 'move', id: e.id, y: e.y, c: e.c }); }
  };
  // who has to wait for his turn. A boss, a rival, whoever goes off, rolls or has hold of you asks nobody. On the taught maps everybody does as he was told
  const taken = (C, e) => !e.boss && !e.rival && !e.name && !C.map.gd && C.map.tier > 1 && !heavy(e) && e.tel?.k !== 'boom';
  B.queue = C => { if (C.map.gd || C.map.tier < 2) return; const n = (C.map.tier < T.from ? T.turnsAt[0] : T.turnsAt[1]) + (C.map.open ? OPEN.swings(C) : C.map.down ? DOWN.K.swings(C.map.tier) : 0), L = [...C.ents.values()].filter(e => e.hp > 0 && e.tel && e.atMe && taken(C, e) && !(e.grip > 0)).sort((a, b) => (b.held0 || 0) - (a.held0 || 0) || b.r - a.r || b.dmg - a.dmg || a.id - b.id); L.forEach((e, i) => { if (i < n) { e.held0 = 0; return; } e.held0 = (e.held0 || 0) + 1; e.tel = null; e.atMe = 0; e.waits = C.turn; }); };
  // how hard it is about to hit, before your defences
  B.blow = (C, e) => {
    const K = INTENT[e.ty] || {}, ch = e.chill ? .7 : 1; if (K.heat) return IT.boom(C, e); let d = e.dmg * (K.x || 1) * ch * (taken(C, e) ? T.lean : 1) * (e.rift ? 1 + (C.ap?.riftdmg || 0) / 100 : 1); if (K.swarm) { let n = -1; for (const x of C.ents.values()) if (x.ty === e.ty && x.hp > 0) n++; d *= 1 + Math.min(K.max, K.swarm * Math.max(0, n)) / 100; } if (K.hand) d *= 1 + K.hand * (C.ending ? C.held : C.hand.length); if (K.grip) d *= 1 + K.grip / 100 * (e.grip || 0); return d;
  };
  const heavy = e => { const K = INTENT[e.ty] || {}; return !!(K.heavy || K.roll || K.heat); };
  // what it does to one of its own
  const onOwn = (C, e, x, k) => { C.emit({ t: 'ff', id: x.id, by: e.id }); C.gainMom(); CREWB.fire(C, 'own', { e, x }); C.hurt(x, monLife(C.map.tier) * T.ff * Math.min(3, e.dmg / monDmg(C.map.tier)) * k, e.el, false, null); };
  B.strike = (C, e) => {
    const K = INTENT[e.ty] || {}, k = e.tel.k, sq = B.squares(C, e), near = B.grazes(C, e), d = B.blow(C, e), big = heavy(e), worth = meant(C, e); B.tell(C, e); if (k === 'boom') { e.blew = e.sure = e.crush = 1; C.emit({ t: 'atk', id: e.id, k: 'blow', big: 1, sq }); C.kill(e, null, 0); C.explosions(); return; }
    C.emit({ t: 'atk', id: e.id, k: big ? 'crush' : k, big: big ? 1 : undefined, sq, rng: FAR[k] ? 1 : undefined, me: sq.some(([y, c]) => y === C.me.y && c === C.me.c) ? 1 : undefined }); e.sure = big; let landed = 0;
    if (k === 'roll') { const away = e.atMe && !sq.some(([y, c]) => y === C.me.y && c === C.me.c); B.roll(C, e, sq, d); if (away) C.slip(e, worth); return; } for (const [y, c] of sq) { if (C.over || C.fell) break; const w = who(C, y, c); if (!w) continue; if (w === 'me') { e.crush = big; if (C.takeHit(d * (.9 + C.luck('blow') * .2), e.el, e)) landed = 1; if (e.mods.includes('savage') && !C.fell && !C.over) C.takeHit(d * .6 * (.9 + C.luck('blow') * .2), e.el, e); e.crush = 0; } else if (w.eid) C.hitMin(w, big); else if (w !== e) onOwn(C, e, w, K.x || 1); }
    if (near && !C.over && !C.fell && e.hp > 0) graze(C, e, d);
    if (!sq.some(([y, c]) => y === C.me.y && c === C.me.c) && e.atMe) { C.slip(e, worth); CREWB.fire(C, 'miss', { e }); }
    e.sure = 0; C.explosions(); C.beat(big ? 160 : 55); if (C.over || C.fell || e.hp <= 0) return; if (K.rest) e.rest = 1;
    if (landed) { if (K.net) C.netted = K.net; if (K.cage && IT.caged(C) + (C.pots?.length || 0) < K.max) C.pots = [...(C.pots || []), e.id]; if (K.hook) { C.emit({ t: 'hook', id: e.id }); C.haul(e, K.hook); } if (K.grip) { e.grip = Math.min(K.max, (e.grip || 0) + 1); C.emit({ t: 'latch', id: e.id, n: e.grip }); if (!C.tideUp && e.hp < e.max) { e.hp = Math.min(e.max, e.hp + e.max * .15); C.emit({ t: 'mend', id: e.id, hp: e.hp }); } } } else if (K.grip) e.grip = 0;
  };
  B.roll = (C, e, sq, d) => {
    let hit = 0, end = null; for (const [y, c] of sq) { if (e.hp <= 0) break; const w = who(C, y, c); if (w === 'me') { hit = 1; end = end || [y, c]; break; } if (w?.eid) C.hitMin(w, 1); else if (w && w !== e) { C.emit({ t: 'crush', id: w.id, by: e.id }); C.whole = 1; C.hurt(w, w.hp + 1, 'phys', false, null, true); C.whole = 0; } if (e.hp > 0 && !C.grid[y][c]) { C.put(e, 0); e.y = y; e.c = c; C.put(e, 1); C.emit({ t: 'move', id: e.id, y, c, roll: 1 }); } } C.beat(120); C.explosions(); if (hit && e.hp > 0) { e.crush = 1; C.takeHit(d * (.9 + C.luck('blow') * .2), e.el, e); e.crush = e.sure = 0; if (e.hp > 0) C.kill(e, null, 0); C.explosions(); } e.sure = 0;
  };
  // carts first, then the nearest, and last those who light things or go off, so that what was shown is what happens
  const order = (C, L) => { const w = e => { const K = INTENT[e.ty]; return !K ? 0 : K.roll ? -1 : K.light || K.heat ? 1 : 0; }; return L.sort((a, b) => w(a) - w(b) || gap(a, C.me.y, C.me.c) - gap(b, C.me.y, C.me.c)); };
  P.enemies = function () {
    this.beat(120); if (this.light) this.lure(); const L = order(this, [...this.ents.values()].filter(e => !e.slp)), up = () => !this.fell && !this.over;
    for (const e of L) {
      if (!up()) break; if (e.hp <= 0) continue; const heal = p => { if (!this.tideUp && e.hp < e.max) { e.hp = Math.min(e.max, e.hp + e.max * p); this.emit({ t: 'mend', id: e.id, hp: e.hp }); } }; if (this.map.m.mregen && !e.pois.length && !e.burn && !e.bleed) heal(this.map.m.mregen / 100); if (e.boss) { this.bossAct(e); continue; } e.moved = 0; if (e.lured) { e.tel = null; continue; } if (e.mods.includes('mend')) heal(.12);
      if (e.frz) { e.frz--; e.tel = null; e.stuck = 1; if (!e.frz) this.emit({ t: 'thaw', id: e.id }); continue; } const K = INTENT[e.ty] || {}; if (e.rest) { e.rest = 0; continue; } if (e.tel) { B.strike(this, e); continue; }
      if (K.heat) { e.heat = (e.heat || 0) + 1; this.emit({ t: 'heat', id: e.id, n: e.heat }); continue; }
      const w = helping(this, e); if (w && K.mend) { w.hp = Math.min(w.max, w.hp + w.max * K.mend / 100); this.emit({ t: 'mend', id: w.id, hp: w.hp, by: e.id }); } else if (w && K.light) { w.lamp = e.id; w.el0 = w.el; w.el = 'fire'; w.dmg *= 1 + K.light / 100; this.emit({ t: 'lit', id: w.id, by: e.id }); }
    }
    if (this.light) this.collapse(); if (this.over) return; if (this.fell) B.land(this); this.beat(90);
    for (const e of order(this, [...this.ents.values()])) { if (e.hp <= 0 || e.boss || e.slp) continue; if (e.lured || e.stuck) { e.lured = e.stuck = 0; continue; } B.walk(this, e); } for (const e of this.ents.values()) { e.waits = 0; B.ready(this, e); } B.queue(this);
  };

  // ================= saying what is coming =================
  const SAY = { jab: 'strikes the square in front of it', lunge: 'springs two squares in a line', around: 'bites every square round it', arc: 'strikes the three squares in front of it', shot: 'shoots along the red line', hook: 'throws his harpoon along the red line', cross: 'marks the ground where you stood', square: 'casts at the ground where you stood', drop: 'throws at the square where you stood', roll: 'rolls down the red squares', boom: 'explodes' };
  const KIND_ = { jab: 'hit', lunge: 'hit', around: 'swarm', arc: 'hit', shot: 'shoot', hook: 'hook', cross: 'hex', square: 'net', drop: 'shoot', roll: 'roll', boom: 'blow' };
  IT.plan = C => {
    { let any = 0; for (const e of C.ents.values()) if (e.tel === undefined) { B.ready(C, e); any = 1; } if (any) B.queue(C); } const lit = C.toLight?.() || [], u = 1 + C.tideUp * .12; for (const e of C.ents.values()) {
      const K = INTENT[e.ty] || {}, sv = e.mods.includes('savage') ? 1.6 : 1; if (e.boss) { C.aimIntent(e); e.sq = B.squares(C, e); continue; } let q; if (e.slp) q = { k: 'none', n: 'is asleep. Come within two squares, or hurt one of them, and they all wake', dmg: 0, off: 1 }; else if (lit.includes(e)) q = { k: 'walk', n: 'walks to your light', dmg: 0, off: 1 }; else if (e.frz) q = { k: 'none', n: 'is frozen solid', dmg: 0, off: 1 };
      else if (e.tel) { const h = B.hits(C, e), d = Math.round(B.blow(C, e) * sv * u); q = { k: K.cage ? 'pot' : K.net ? 'net' : K.heavy ? 'crush' : K.grip ? 'latch' : e.ty === 'crab' ? 'block' : KIND_[e.tel.k], n: SAY[e.tel.k], dmg: h ? d : 0, full: d, sq: B.squares(C, e) }; } else if (K.heat) q = { k: 'stoke', n: `gets hotter. He explodes in ${K.heat - (e.heat || 0)} turns`, dmg: 0, heat: e.heat || 0 };
      else if (e.rest) q = { k: 'none', n: 'gets his breath back', dmg: 0 }; else if (e.waits) q = { k: 'none', n: 'waits for his turn. He goes first next time', dmg: 0 }; else { const w = helping(C, e); q = w ? K.mend ? { k: 'mend', n: 'heals the most hurt', dmg: 0, on: w.id } : { k: 'light', n: 'lights the strongest', dmg: 0, on: w.id } : { k: e.ty === 'crab' ? 'block' : 'walk', n: 'comes closer', dmg: 0 }; }
      q.q = K.q; e.intent = q; e.sq = q.off ? [] : q.sq || [];
    }
  };
  // stay too long over one wave and the water itself comes in: from the fourth turn of the rising tide, a growing share of your life at the end of every turn, wherever you stand
  IT.tide = C => C.tideUp > 3 ? usualLife(C) * Math.min(.5, .04 * (C.tideUp - 3)) : 0;
  const evaOf = C => C.S.f_slate && C.callT === C.turn ? 0 : evaC(C.D.evasion, C.map.tier) + C.buffs.eva / 100;
  const through = (C, d, ty, e, crush, pre = 1) => { const D = C.D, S = C.S; if (ty === 'phys' || S.f_armourall) d *= 1 - armourRed(D.armour, d); if (ty !== 'phys') d *= 1 - D.res[ty] / 100; d *= S.more_taken * IT.guard(C, e, crush, pre); if (e) d = softBlow(C, d, e); return d * (S.f_nohit ? 1 / 3 : 1); };
  const grazed = (C, d, ty, e, pre) => { e.graze = 1; const v = through(C, d * HOLD.graze, ty, e, 0, pre); e.graze = 0; return v; };
  // what one monster's next blow would cost you standing at `me`, after everything that is certain. 0 if it lands somewhere else
  const costs = (C, e, me, pre = 1) => { const u = 1 + C.tideUp * .12; if (e.boss) { const M = MOVES[e.int]; if (!M?.x || M.charge && !e.ready) return 0; const h = B.hits(C, e, me), g = !h && B.grazes(C, e, me); if (!h && !g) return 0; const bd = e.dmg * C.moveX(e, M) * (e.chill ? .7 : 1) * u * (e.staggered ? STAG.blow : 1); if (g) return grazed(C, bd, e.el, e, pre); return (M.per === 'hand' ? Math.min(5, C.hand.length) : M.hits || 1) * through(C, bd, e.el, e, 0, pre); } if (e.frz || !e.tel) return 0; if (!B.hits(C, e, me)) return e.tel.k !== 'boom' && e.tel.k !== 'roll' && B.grazes(C, e, me) ? grazed(C, B.blow(C, e) * u, e.el, e, pre) : 0; const d = B.blow(C, e) * u, ty = e.tel.k === 'boom' ? 'fire' : e.el, h = heavy(e); return through(C, d, ty, e, h, pre) + (e.mods.includes('savage') ? through(C, d * .6, ty, e, h, pre) : 0); };
  // those a cart is about to flatten: carts roll first, so what they crush never strikes. A Stoker goes off all the same
  const doomed = (C, me, lit) => { const o = new Set(); for (const e of C.ents.values()) if (e.tel?.k === 'roll' && !e.frz && !lit.includes(e)) for (const [y, c] of B.squares(C, e, me)) { const w = who(C, y, c, me); if (w === 'me') break; if (w && !w.eid && w !== e && !INTENT[w.ty]?.heat) o.add(w); } return o; };
  // all of it, on any square, before bracing: breath not yet spent would make every square look safe
  IT.danger = (C, y, c) => { let d = 0; if (C.S.k_berth && C.turn % 2) return 0; const lit = C.lit0 || C.toLight?.() || [], me = { y, c }, flat = doomed(C, me, lit); for (const e of C.ents.values()) if (!lit.includes(e) && !flat.has(e)) d += costs(C, e, me, 0); return d + GROUND.danger(C, y, c); };
  // what ending the turn now would cost you, line by line. Luck (evading, blocking) is left out and told apart
  const DOES = { hit: ['hits you', 'hit you'], block: ['hits you', 'hit you'], swarm: ['bites', 'bite'], shoot: ['shoots you', 'shoot you'], crush: ['brings the anchor down on you', 'bring anchors down on you'], pot: ['throws a crab pot', 'throw crab pots'], net: ['casts her net', 'cast their nets'], hook: ['throws a harpoon', 'throw harpoons'], latch: ['feeds on you', 'feed on you'], blow: ['explodes', 'explode'], roll: ['rolls into you', 'roll into you'], hex: ['preaches at you', 'preach at you'] };
  IT.threat = C => {
    const S = C.S, types = {}, G = {}; let dmg = 0; const add = (d, ty, k, one, many) => { if (!(d > 0)) return; dmg += d; types[ty] = (types[ty] || 0) + d; const g = G[k] = G[k] || { n: 0, dmg: 0, one, many }; g.n++; g.dmg += d; }, lit = C.lit0 || C.toLight?.() || [], flat = doomed(C, C.me, lit);
    if (!(S.k_berth && C.turn % 2)) for (const e of C.only ? [C.only] : C.ents.values()) { if (lit.includes(e) || flat.has(e)) continue; const d = costs(C, e); if (!d) continue; if (e.boss) { const M = MOVES[e.int]; add(d, e.el, 'boss', `${e.boss.n}: ${M.n}`, `${e.boss.n}: ${M.n}`); continue; } const v = DOES[e.intent?.k] || DOES.hit, nm = e.name || e.title || MON[e.ty]?.n || 'Rival'; add(d, e.el, nm + e.intent?.k, `${nm} ${v[0]}`, `${MON[e.ty]?.pl || nm.replace(/y$/, 'ie') + 's'} ${v[1]}`); }
    if (!C.only) add(IT.tide(C), 'dot', 'tide', 'The tide is coming in', 'The tide is coming in'); if (!C.only) add(GROUND.danger(C, C.me.y, C.me.c), 'dot', 'ground', 'The ground under you', 'The ground under you'); if (!C.only) for (const p of C.dotsMe) add(p.d * IT.dotf(C), 'dot', p.w || 'dot', p.w || 'You are still burning', p.w || 'You are still burning'); if (S.f_slate && C.debt && C.dueIn() === 1) add(C.debt, 'debt', 'debt', 'Your debt is due', 'Your debt is due');
    const L = Object.values(G).sort((a, b) => b.dmg - a.dmg).map(g => ({ text: g.n > 1 && !/burning|collects|grinding/.test(g.one) && !g.many.includes(': ') ? `${g.n} ${g.many}` : g.n > 1 ? g.many : g.one, dmg: Math.round(g.dmg) })), due = types.debt || 0, open = Math.max(0, dmg - due - C.barrier), owed = C.toSlate(Math.max(0, open - (C.only ? 0 : IT.tide(C)))) /* the tide takes no credit */, past = Math.max(0, open - owed + due - C.ward);
    return { dmg: Math.round(dmg), types, lines: L, owed: Math.round(owed), life: Math.round(past), dead: past >= C.life, miss: Math.round((1 - (1 - Math.min(.6, evaOf(C))) * (1 - Math.min(40, S.block) / 100)) * 100) };
  };
  IT.push = (C, e) => C.knock(e, dirTo(C.me.y, C.me.c, e.y, e.c), 1);
  IT.pushed = (C, e) => { e.grip = 0; };

  // ================= playing by itself =================
  // the worth of standing somewhere: what your cards could do from there, less what is coming down on it
  const worthAt = (C, y, c, w) => {
    const m0 = C.me, g = C.grid, was = g[y][c]; let v = 0; g[m0.y][m0.c] = 0; C.me = { y, c }; g[y][c] = -1; const seen = {}; let mana = C.mana + (C.air.some(a => a[0] === y && a[1] === c) ? 1 : 0); const L = []; for (const k of C.hand) { const I = C.K[k.s]; if (I.kind !== 'skill' || k.cage) continue; const cost = C.costOf(k); let q = seen[k.s]; if (q === undefined) { const b = I.minion ? { v: 0 } : C.best(I); q = seen[k.s] = b ? b.v : 0; } L.push([q / Math.max(.5, cost), q, cost]); } L.sort((a, b) => b[0] - a[0]); let f = 1; for (const [, q, cost] of L) if (cost <= mana) { mana -= cost; v += q * f; f *= .8; } g[y][c] = was; C.me = m0; g[m0.y][m0.c] = -1; return v / monLife(C.map.tier) - w * IT.danger(C, y, c) / Math.max(1, C.life + C.ward) + (mana > 0 ? .02 * mana : 0);
  };
  // act: 'step' or 'shove' when that is better than playing a card, null when it is not. w: how much it minds being hit
  B.tactics = (C, w = 6) => {
    if (C.over || C.halt || !C.ents.size) return null; if (C.W && WORLD.quiet(C)) { if (C.qT !== C.turn) { C.qT = C.turn; C.qN = 0; } if (C.qN++ > 3) return null; } /* the window moves with you, so two squares can each look better from the other for ever */ const cards = C.hand.some(k => C.canPay(k) && (C.K[k.s].kind === 'rite' || C.K[k.s].kind === 'skill' && C.canHit(C.K[k.s]))), pool = Math.max(1, C.life + C.ward), can = C.canStep(), here = IT.danger(C, C.me.y, C.me.c), sq = can ? [...C.steps().values()] : []; if (C.S.f_heavy) { const t = REAVER.botHint(C, w, sq); if (t) return t; }
    if (!C.swung) { const L = [...C.ents.values()].filter(e => C.canSwing(e)).sort((a, b) => a.hp - b.hp); if (L.length) return ['swing', L[0].id]; }
    const quiet = () => { let b = null, bv = here / pool; for (const s of sq) { const v = IT.danger(C, s.y, s.c) / pool; if (v < bv - .02) { bv = v; b = s; } } return b; };
    if (C.free > 0 && can) { // attack from here and then step out, or step first
      if (!C.played || !cards) { const out = Math.min(here, ...sq.map(s => IT.danger(C, s.y, s.c))) / pool; let b = null, bv = cards ? worthAt(C, C.me.y, C.me.c, 0) - w * out : -w * here / pool; for (const s of sq) { const v = worthAt(C, s.y, s.c, w) + (C.air.some(a => a[0] === s.y && a[1] === s.c) ? .25 : 0) - (cards ? 0 : .01 * Math.abs(s.y - C.me.y)); if (v > bv + .15) { bv = v; b = s; } } if (b) return ['step', b.y, b.c]; if (!cards) { const q = quiet(); if (q) return ['step', q.y, q.c]; } } return null;
    }
    if (!cards && can && C.mana >= 1 && here > pool * .12) { const q = quiet(); if (q && IT.danger(C, q.y, q.c) < here * .6) return ['step', q.y, q.c]; }
    if (!cards && C.mana >= 1 && here > pool * .08) { let b = null, bv = here * .85; for (const e of C.ents.values()) if (C.canShove(e) && e.tel && !e.tel.at && B.hits(C, e)) { const v = here - costs(C, e, null, 0); if (v < bv) { bv = v; b = e; } } if (b) return ['shove', b.id]; } return null;
  };
  P.doTactic = function (t) { return !t ? false : t[0] === 'step' ? this.step(t[1], t[2]) : t[0] === 'swing' ? this.swing(t[1]) : this.shove(t[1]); };
  return B;
})();
if (typeof module !== 'undefined') module.exports = globalThis.BOARD = BOARD;
