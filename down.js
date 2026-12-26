'use strict';
// GRAVETIDE - the way down: a drowned street that goes on for ever, one room a floor, one life, powers that bend the rules, and a rope at every third landing. Why: studio/descent/DESIGN.md. No DOM in here. Loaded after open.js, might.js and snap.js.
// A run is ONE fight (Combat) whose room changes: C.map.down is set, C.W.dn is what the run knows (plain, so that snap.js writes it down), C.ask is the question the player has to answer before anything can go on: { k: 'power' | 'door' | 'rope', ... }.
// h.down is what the character keeps: the deepest floor, prizes had and in hand, the powers dealt for the next run, and the run itself while it lasts (h.down.snap).
if (typeof module !== 'undefined') Object.assign(globalThis, require('./open.js'), require('./might.js'), require('./snap.js'), require('./engine.js'));
const DOWN = (() => {
  const X = {}, P = Combat.prototype, solid = g => g === ROCK || g === DEEP;
  const K = X.K = { step: 3, deal: 4, first: 2, most: 5, mend: .3, rest: .15, toll: .1, xp: .6, lift: n => -.5 + Math.max(0, n - 10) * .7, bite: n => 3.5 + Math.max(0, n - 10) * .8, mob: .6, keep: { less: 1, hp: n => Math.min(8, 3 + n * .4) }, more: { hp: 1, n: 1 }, near: 2, swings: n => 1 + (n > 7) + (n > 13), lead: 4, heal: 0, flask: .5, reach: 2 };
  // toll: the share of your life every floor down takes, whatever you dodge: it is why a run ends, why Rest is worth a door, and why going up is a question
  // lead: the most life a leader has, in lives of an ordinary one of that floor (a rare leader with five times the life, who mends, was a stalemate for a cold player)
  // heal: how much of any healing on your sheet works down here: none, or the cold would mean nothing. Doors and landings mend, and a flask by this share of what it does above. reach: landings below your best chart where the rope will still go
  // swings: how many more of them strike in a turn than on a chart. step: floors from one landing to the next. deal, first: powers dealt before a run, and how many of them you take. most: powers at once. mend: the share of your life a door gives, rest: the same at a landing. xp: experience, as a share of a chart's. lift, bite: tiers added to the life and to the blows of who lives on a floor (mob: how hard one of a crowd hits), so that its number means what the words say with one life, and a room takes four or five turns (studio/descent/tools/floors.js). keep: a keeper is a boss of so many tiers less; his life is so many lives of an ordinary one of his floor, whoever he is (as bosses go on charts, the Council had three times the Dredger's, and a cold player's cards did not move their bar)

  // ================= the floors =================
  X.isLanding = n => n >= 1 && (n - 1) % K.step === 0; X.isKeeper = n => n > 1 && X.isLanding(n); X.landings = h => { const o = [], top = Math.max(Math.min(16, (h.sea ?? h.maxTier ?? 1) + K.reach), X.stood(h)); for (let n = 1; n <= top; n += K.step) o.push(n); return o; };
  // who keeps each third floor, the first time you come: bosses the player knows, in the order of the story. After Old Barnabas they come round again
  const KEEP = X.KEEP = [[1, 'She bakes for the whole street every morning, and nobody comes.'], [3, 'She has kept the sick house open. All the beds are empty.'], [11, 'It was hired to clear the harbour, and has dug its way down here.'], [10, 'They are meeting to decide what caused the flood.'], [12, 'It came down with the water, and the miller with it.'], [2, 'He blessed the stairs on the day they were opened.'], [4, 'He came down to look for the boy. He has been one floor behind him ever since.'], [0, 'He has found a bigger ship.']];
  const kn = n => (n - 1) / K.step - 1; X.keeperOf = n => { const i = kn(n); return { boss: KEEP[i % KEEP.length][0], say: i < KEEP.length ? KEEP[i][1] : '' }; };
  // one line a landing or room, the first time you stand on it (STORY.md E)
  X.FLOORS = ['There is a street down here, with the lamps still on their brackets.', 'There is a row of doors, each with a number and a boot scraper.', 'There is a wooden box under every lamp, for somebody short to stand on.', 'The bakery is open, and there is bread in the window.', 'The mud has been raked into straight lines.', 'You can still hear the bell, from above.', 'Somebody has chalked the depth on the wall, and the date, five years ago.', 'The clerk\u2019s chalk again: \u201cLamps lit further down. Somebody is minding them.\u201d', 'There are stairs, cut by hand, with a rope for a rail.', 'Eleven men have cut their initials here. The last is T. P.', 'A council notice: double wages below this step, paid in silver.', 'The bottom step is broken through, and there is no floor under it.', 'The street starts again. These houses came down with the water.', 'The tables are laid for the evening of the flood.', 'Eleven chairs are set out round a table. Ten have been pushed in.', 'Somebody has left a coat here, folded, on the eleventh chair. It is newly mended.', 'Two cups on the step, side by side, both empty.', 'The clerk\u2019s chalk: \u201cFound T. One more to find, so I am going on.\u201d', 'A small brown coat on a nail, hung up out of the wet.', 'The twentieth lamp, outside old Mrs Harker\u2019s. Her daughter never reached it. It is lit.', 'Chalk marks, low on the wall, one for each person. One is not crossed off.', 'A box is being dragged along the floor below.', 'The lamp here is still warm from somebody\u2019s hand.', 'A boy is standing on the box, trimming the wick. \u201cThere\u2019s still one out,\u201d he says.'];
  X.MORE = ['The lamp here is out, so you light it.', 'A table laid for six, with the chairs pulled out.', 'Somebody is scrubbing a doorstep further down. You can hear the brush.', 'A shop with its blind up and the till open.', 'A row of boots by a door, cleaned and left to dry.', 'A schoolroom. The date on the board is the day of the flood.', 'A candle in a window, and the bed turned down.', 'More steps, and they have been swept.'];
  X.line = n => X.FLOORS[n - 1] || X.MORE[(n * 5) % X.MORE.length];

  // ================= powers =================
  // rules, never plain numbers. m: what it lays on your sheet, fits: is there anything for it to bend (and has the build not got it already)
  const skill = (D, k) => D.K[k]?.kind === 'skill' && D.K[k].copies > 0;
  const POW = X.POW = {
    pair: { n: 'Both Hands', d: 'Your main card also casts your second skill, free.', art: 'skill/reapersarc', m: { k_pair: 1 }, fits: D => skill(D, 'main') && skill(D, 'second') && !D.S.k_pair },
    twice: { n: 'Twice Told', d: 'The first of each different skill you play in a turn happens twice.', art: 'skill/thunderclap', m: { k_twice: 1 }, fits: D => !D.S.k_twice },
    hands: { n: 'Full Hands', d: 'Draw 2 more, 1 less breath. Cards you do not play fly at enemies.', art: 'skill/splitvolley', m: { draw: 2, mana: -1, cd_throw: 60 }, fits: D => skill(D, 'main') && !D.K.main.minion && D.mana > 3 },
    knock: { n: 'Knock Back', d: 'Whatever your cards hit is thrown back two squares.', art: 'skill/tidewall', m: { d_knock: 2 }, fits: D => [D.K.main, D.K.second].some(I => I && !I.minion && I.kind === 'skill') && !Object.values(D.K).some(I => I.minion && I.copies) },
    run: { n: 'Hit and Run', d: 'Every skill card you play gives you a free move.', art: 'skill/slipstream', m: { d_run: 1 }, fits: () => true },
    back: { n: 'Comes Back', d: 'Once a turn, a skill card that kills outright comes back to your hand, free.', art: 'skill/boathook', m: { d_back: 1 }, fits: D => skill(D, 'main') && !D.K.main.minion },
    crew: { n: 'All Hands', d: 'Crew cost no breath, and strike the moment they arrive.', art: 'skill/cr_captain', m: { d_crew: 1 }, fits: D => Object.values(D.K).filter(I => I.kind === 'crew' && I.copies).length > 1 },
    bell: { n: 'Loud Bell', d: 'Every floor opens with double breath and twice the cards.', art: 'skill/cr_bell', m: { d_bell: 1 }, fits: () => true, here: 1 },
    swell: { n: 'Long Swell', d: 'Enemies strike only every second turn, but twice as hard.', art: 'skill/undertow', m: { k_berth: 1, more_taken: 100 }, fits: D => !D.S.k_berth },
  };
  X.fit = (h, D, id) => { try { return !!POW[id].fits(D); } catch (e) { return false; } };
  const pool = (h, D, not = []) => shuffle(Object.keys(POW).filter(id => !not.includes(id) && X.fit(h, D, id)));

  // ================= prizes =================
  X.PRIZES = {
    keep: { n: 'Keepsake', at: 4, d: 'Takes one power from this run and gives it to one chart.' },
    nail: { n: 'Keel Nail', at: 7, d: 'Raises an item you love to the strength of the floor it came from.' },
    pen: { n: 'Pilot\u2019s Pen', at: 10, d: 'Strikes out one danger on a chart and writes in another you choose.' },
    sail: { n: 'Second Sailing', at: 13, d: 'Win the chart it is on, and the chart comes back to you.' },
    chisel: { n: 'Cold Chisel', at: 16, d: 'Cuts one line you choose out of a Found item. Another takes its place.' },
  };
  const PR = Object.keys(X.PRIZES);
  // the next prize you have never had, and the landing where it waits: what the ladder and the way down name
  X.nextPrize = h => { const d = X.state(h), id = PR.find(k => !d.had[k]); return id ? { id, ...X.PRIZES[id] } : null; };
  // what the landing on floor n pays: the lowest never had and no deeper than this floor, else one you know
  X.prizeAt = (h, n, bag = []) => { const d = X.state(h), id = PR.find(k => !d.had[k] && !bag.some(b => b.id === k) && X.PRIZES[k].at <= n); if (id) return { id, first: 1, n }; if (n < Math.min(16, h.sea || h.maxTier || 1) - K.near) return null; const L = PR.filter(k => d.had[k] || bag.some(b => b.id === k)); return L.length ? { id: pick(L), n } : null; };

  // ================= what is remembered =================
  const fresh = () => ({ v: 1, deep: 0, had: {}, prz: [], runs: 0, falls: 0, deal: null, seen: {}, keeps: {}, last: null, snap: null });
  X.state = h => { if (!h.down || typeof h.down !== 'object' || h.down.v !== 1) h.down = fresh(); return h.down; };
  X.mend = h => { if (h.down == null) return; if (typeof h.down !== 'object' || h.down.v !== 1) { h.down = fresh(); return; } const d = h.down, F = fresh(), obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}; for (const k in F) if (d[k] === undefined) d[k] = F[k]; d.deep = Number.isFinite(d.deep) ? Math.max(0, Math.min(999, Math.floor(d.deep))) : 0; d.had = obj(d.had); d.seen = obj(d.seen); d.keeps = obj(d.keeps); d.prz = (Array.isArray(d.prz) ? d.prz : []).filter(q => q && X.PRIZES[q.id] && Number.isFinite(q.n)).slice(0, 60); if (d.deal && !(Array.isArray(d.deal) && d.deal.every(id => POW[id]))) d.deal = null; if (d.snap && typeof d.snap !== 'object') d.snap = null; };
  // the deepest floor beaten. A Fathom of before 9.0 is sixteen floors further down
  X.mark = h => Math.max(h.down?.deep || 0, h.depth > 0 ? 16 + h.depth : 0);
  // the deepest landing you have stood on
  X.stood = h => { const m = X.mark(h); return m < 1 ? 1 : 1 + Math.floor((m - 1) / K.step) * K.step; };
  X.opens = h => (h?.sea ?? 0) >= 4 || X.mark(h) > 0;
  // where a run begins if you do not say: the deepest landing whose first floor is no worse than a fair match
  X.from = h => X.landings(h).filter(n => X.word(h, n + 1).k <= (X.state(h).runs ? 2 : 1)).pop() || 1; // the first run of all begins a little easier
  // the word for a floor: what you wear, and the powers you have on top of it, which is what carries a run beyond your own number
  X.word = (h, n, C) => MIGHT.word(h, n, { risen: (X.isKeeper(n) ? 1.2 : 0) - (1 + .7 * (C ? dn(C).pw.length : K.first)) }); // a keeper ends about four times as many runs as another floor
  // the powers dealt for the next run. They stay until a floor is won, so nobody goes in and out for better ones
  X.deal = h => { const d = X.state(h); const D = buildAll(h); if (d.deal && d.deal.filter(id => X.fit(h, D, id)).length >= K.first) return d.deal = d.deal.filter(id => X.fit(h, D, id)); return d.deal = pool(h, D).slice(0, K.deal); };

  // ================= a run =================
  X.map = (h, n) => { const node = ATLAS.filter(q => !q.g).sort((a, b) => Math.abs(a.tier - n) - Math.abs(b.tier - n))[0], M = EG.build(h, { chart: { id: 0, cid: node.id, t: Math.min(16, Math.max(1, n)), r: 0, m: [], q: 0, cor: 0 }, lures: [], first: [] }); for (const k in M.eg.mech) M.eg.mech[k] = { p: 0, sure: 0, rest: 0, mean: 0, all: 0 }; Object.assign(M, { id: 'down', down: 1, n: 'The way down', place: 'The way down', bossN: '', ep: '', aim: undefined, look: 8, tier: n }); Object.assign(M.eg, { nocap: 1, free: false, K: [], lt: [], any: 0, cost: [], glass: 0, sum: {} }); return M; };
  X.start = (h, from) => {
    const d = X.state(h), L = X.landings(h); from = L.includes(from) ? from : X.from(h); d.runs++; const M = X.map(h, from + 1); M.downFrom = from; M.downDeal = X.deal(h).slice(); return M;
  };
  X.is = C => !!C?.map?.down; const dn = X.run = C => C?.W?.dn || null;
  const ROOMS = [`
    .......  .#...#.  .......  .......  ..g.g..  .......  .......  .......`, `
    ..~.~..  .......  #.....#  .......  ...g...  #..g..#  .......  .......`, `
    .......  ~~...~~  .......  ...#...  .g...g.  .......  .......  .......`, `
    #.....#  .......  .g...g.  ...~...  ...~...  .......  #.....#  .......`, `
    .......  .......  .#.v.#.  .......  .......  .#.g.#.  .......  .......`, `
    ....~~.  .......  ..g....  .#.....  .....#.  ....g..  .......  .~~....`, `
    .......  .~...~.  .......  ..#.#..  .......  g.....g  .......  .......`, `
    ...#...  .......  ~.....~  ..v.g..  .......  ~.....~  .......  ...#...`].map(t => t.trim().split(/\s+/));
  const KROOM = `.......  .......  #.....#  .......  .g...g.  .......  .#...#.  .......`.split(/\s+/), HALL = `.......  .......  .......  .......  .......  .......  .......  .......`.split(/\s+/);
  const GV = [['pool', 'pool'], ['oil', 'vent'], ['pool', 'pool'], ['spore', 'spore'], ['oil', 'oil'], ['ice', 'pool']];
  // lays an empty room and puts you at its near end. Your people come with you
  const lay = (C, T) => { const W = C.W, gv = GV[C.map.bio] || GV[0], flip = rng() < .5; W.g = T.map(r => (flip ? [...r].reverse() : [...r]).map(ch => ch === '#' ? ROCK : ch === '~' ? DEEP : ch === 'g' ? { k: gv[0] } : ch === 'v' ? { k: gv[1], ...(gv[1] === 'vent' ? { n: 2 } : {}) } : null)); W.things = []; W.packs = []; W.comers = []; W.stir = new Set(); W.flood = 0; W.sea = 0; for (const e of [...C.ents.values()]) { C.ents.delete(e.id); C.emit({ t: 'gone', id: e.id, off: 1 }); } C.boss = null; C.air = []; C.light = null; C.grid[C.me.y][C.me.c] = 0; for (const m of C.units()) { m.y = -9; m.c = -9; } C.me = { y: ROWS - 2, c: 3 }; W.first = W.begun ? 0 : 1; W.leap = 1; W.begun = 1; WORLD.frame(C, 0, 0); W.first = 0; W.leap = 0; };
  X.build = C => { C.W = { fmt: 'shore', things: [], packs: [], comers: [], stir: new Set(), fight: 0, flood: 0, boss: null, seen: new Set(), h: ROWS, w: COLS, oy: 0, ox: 0, g: [], dn: { n: C.map.downFrom, from: C.map.downFrom, at: 'rope', pw: [], bag: [], ropes: 0, doors: null, won: 0, turns: 0, best: X.mark(C.h) } }; C.portals = 1; C.waves = [{ k: 'pack', n: 5 }]; C.wi = 0; C.lp = { ...C.lp, salt: 0 }; lay(C, HALL); C.ask = { k: 'power', L: C.map.downDeal, take: K.first, got: [] }; };
  // the company behind a door: who, how many, and what kind of trouble
  const company = (C, n, hard) => {
    const bio = ri(0, 5), here = monHere(bio, n), wt = k => MON[k].w, small = here.filter(k => MON[k].hp <= 1.3), big = here.filter(k => MON[k].hp >= 1.4 && k !== 'crab') /* a Shellback who leads takes six dull turns: four cold players of four named it */, kinds = ['pack', 'crowd', 'led']; let k = pick(kinds); if (hard) k = pick(['led', 'led', 'crowd']); let L = [];
    if (k === 'crowd') { const a = wpick(small.length ? small : here, wt), b = wpick(small.filter(x => x !== a).length ? small.filter(x => x !== a) : here, wt), m = 8 + (hard ? 2 : 0) + (n > 9 ? 1 : 0); for (let i = 0; i < m; i++) L.push([i % 3 === 2 ? b : a, 0, .42]); }
    else if (k === 'led') { const a = wpick(big.length ? big : here, wt); L = [[a, hard ? 2 : 1, Math.min(1, K.lead / (MON[a].hp * (hard ? 5 : 2.4)))], ...Array.from({ length: 4 }, () => [wpick(small.length ? small : here, wt), 0, 1])]; }
    else L = Array.from({ length: 6 }, () => [wpick(here, wt), 0, .95]); return { bio, k, L, hard: hard ? 1 : 0 };
  };
  // two doors, never the same gift. What waits behind them is on the door
  const doors = C => {
    const R = dn(C), n = R.n + 1, D = C.D, keeper = X.isKeeper(n), life = C.life / D.life; let G = []; const have = pool(C.h, D, R.pw), pow = () => { const id = have.shift(); return id ? { k: 'power', id } : null; }, bagged = R.bagMore ? null : { k: 'prize' };
    if (keeper) { const first = !X.state(C.h).keeps[n], A = X.keeperOf(n), other = KEEP[(kn(n) + 1 + ri(0, KEEP.length - 2)) % KEEP.length][0]; const one = { n, keeper: 1, boss: A.boss, say: first ? A.say : '', gift: null }; return first ? [one] : [one, { n, keeper: 1, boss: other === A.boss ? KEEP[(kn(n) + 1) % KEEP.length][0] : other, say: '', gift: null }]; }
    const L = [pow()]; if (life < .7) L.push({ k: 'life' }); else { const q = [pow(), life < .85 && { k: 'life' }, bagged].filter(Boolean); if (!q.length) q.push({ k: 'life' }); L.push(q[ri(0, q.length - 1)]); } G = L.filter(Boolean); while (G.length < 2) G.push(G[0]?.k === 'life' ? bagged || { k: 'life' } : { k: 'life' });
    const hard = ri(0, 1), o = G.slice(0, 2).map((g, i) => ({ n, gift: g, ...company(C, n, g.k === 'prize' || g.k === 'power' && G[1 - i].k === 'life' || G.every(x => x.k === 'power') && i === hard ? 1 : 0) })); return rng() < .5 ? o : o.reverse();
  };
  X.names = q => { const c = {}; for (const [k] of q.L) c[k] = (c[k] || 0) + 1; return Object.entries(c).map(([k, n]) => ({ k, n, s: n > 1 ? `${n} ${MON[k].pl || MON[k].n + 's'}` : MON[k].n })); };
  const nextDoors = C => { const R = dn(C); R.doors = doors(C); C.ask = { k: 'door', L: R.doors }; };
  const wearPow = (C, id) => { const R = dn(C); if (R.pw.length >= K.most) { const old = R.pw.shift(), i = C.temp.findIndex(m => m.pw === old); if (i >= 0) C.temp.splice(i, 1); } R.pw.push(id); C.temp.push({ ...POW[id].m, pw: id }); C.rebuild(); C.emit({ t: 'power', id, n: POW[id].n }); };
  // the answers
  X.take = (C, id) => { const A = C.ask; if (A?.k !== 'power' || !A.L.includes(id) || A.got.includes(id)) return false; A.got.push(id); wearPow(C, id); if (A.got.length >= Math.min(A.take, A.L.length)) nextDoors(C); return true; };
  X.enter = (C, i) => { const A = C.ask, q = A?.k === 'door' && A.L[i]; if (!q) return false; const R = dn(C); C.ask = null; C.life = Math.max(1, C.life - X.toll(C)); R.door = q; R.n = q.n; R.at = 'room'; room(C, q); return true; };
  X.toll = C => Math.round(C.D.life * K.toll);
  X.stay = C => { const A = C.ask; if (A?.k !== 'rope') return false; nextDoors(C); return true; }; // go on down
  X.up = C => { if (C.ask?.k !== 'rope') return false; C.ask = null; C.over = 'up'; C.emit({ t: 'over', w: 1, up: 1 }); return true; };

  // ================= a floor =================
  function room(C, q) {
    const R = dn(C), W = C.W, n = q.n; C.map.tier = n; C.map.bio = q.keeper ? BOSSES[q.boss].bio ?? n % 6 : q.bio; C.map.boss = q.keeper ? q.boss : C.map.boss; C.rebuild(); R.t0 = C.turn; lay(C, q.keeper ? KROOM : pick(ROOMS)); W.boss = null; W.bossUp = 0; W.met = 0; C.again = 0; C.waves = [{ k: q.keeper ? 'boss' : 'pack', n: q.keeper ? 1 : q.L.length }]; C.wi = 0; W.fight = 1; C.waveTurn = 0;
    if (q.keeper) { W.boss = C.waves[0]; W.bossUp = 1; W.met = 1; const t = Math.max(1, n - K.keep.less); C.map.tier = t; C.spawnBoss(); C.map.tier = n; const b = C.boss; b.hp = b.max = K.keep.hp(n) * monLife(lifted(n)); b.dmg *= blow(n, t); b.noloot = 1; b.keeper = n; shown(C, b); BOARD.aimBoss?.(C, b); }
    else { const f = life(n), g = blow(n), at = seats(C, q.L.length), p = { i: 0, w: C.waves[0], st: 'up', opt: 0, watch: 0, y: 1, c: 3, mem: [] }; W.packs = [p]; q.L.forEach(([ty, r, hpx], j) => { C.quietly = 0; const e = C.add(ty, r, { noloot: 1, hpx: hpx * f, ...(j ? {} : { lead: 1 }), ...(hpx < .6 ? { crowd: 1 } : {}) }, at[j]); if (!e) return; e.mods = e.mods.filter(k => k !== 'mend' && k !== 'stone'); e.dmg *= g * (hpx < .6 ? K.mob : 1); e.pk = 0; e.slp = 0; e.fresh = 0; p.mem.push({ ty, r, o: { noloot: 1 }, wy: e.y, wc: e.c, e }); shown(C, e); }); }
    if (C.S.k_berth && C.turn % 2 === 0) C.turn++; if (C.S.d_bell) { C.gainMana(C.D.mana); C.drawN(C.D.draw); C.emit({ t: 'keptbell', mana: C.mana }); } BOARD.pocket(C); C.emit({ t: 'floor', n, keeper: q.keeper ? q.boss : undefined, say: X.state(C.h).seen[n] ? '' : X.line(n) }); X.state(C.h).seen[n] = 1;
    const ids = [...C.ents.keys()]; C.emit({ t: 'wake', ids, how: 'near', k: q.keeper ? 'boss' : 'pack' }); if (!q.keeper) WORLD.rush(C, ids); IT.plan(C); C.emit({ t: 'state', ...C.snap() });
  }
  // the field was told of him before his life was set: tell it what he really has, or his bar lies
  const shown = (C, e) => { const v = C.ev.findLast(x => x.t === 'spawn' && x.e.id === e.id); if (v) v.e = C.view(e); };
  const lifted = n => Math.max(.5, n + K.lift(n)), life = (n, t = n) => t === n ? monLife(lifted(n)) / monLife(n) : monLife(Math.max(.5, t + K.lift(n))) / monLife(t), blow = (n, t = n) => monDmg(Math.max(.5, t + K.bite(n))) / monDmg(t);
  // the far four rows, loosely spread, nobody nearer than three squares
  const seats = (C, n) => { const L = []; for (let y = 0; y < 4; y++) for (let c = 0; c < COLS; c++) if (!C.grid[y][c]) L.push([y, c, rng() + (y > 2 ? .5 : 0)]); return L.sort((a, b) => a[2] - b[2]).slice(0, n).map(q => [q[0], q[1]]); };
  // everybody on this floor is down
  X.cleared = C => {
    const R = dn(C), h = C.h, d = X.state(h), n = R.n, q = R.door || {}; if (C.over) return; C.W.fight = 0; C.W.met = 0; C.W.boss = null; C.boss = null; C.dotsMe = []; R.won++; R.turns = C.turn; d.deal = null; const was = X.mark(h), first = n > was; d.deep = Math.max(d.deep, n); if (n > 16) h.depth = Math.max(h.depth || 0, n - 16);
    C.emit({ t: 'lull' }); if (q.keeper) { d.keeps[n] = 1; } const g = q.gift; if (g?.k === 'power') wearPow(C, g.id); if (g?.k === 'life') { C.life = Math.min(C.D.life, C.life + C.D.life * K.mend); C.ward = C.D.ward; } if (g?.k === 'prize') R.bagMore = (R.bagMore || 0) + 1;
    if (X.isLanding(n)) { C.life = Math.min(C.D.life, C.life + C.D.life * K.rest); C.ward = C.D.ward; for (const f of C.flasks) f.c = Math.min(f.max, f.c + f.max / 2); R.ropes++; const got = []; for (let i = 0; i < R.ropes + (R.bagMore || 0); i++) { const z = X.prizeAt(h, n, R.bag); if (z) { R.bag.push(z); got.push(z); } } R.bagMore = 0; C.ask = { k: 'rope', n, got, next: X.landings.next?.(n) }; C.emit({ t: 'landing', n, got, first }); } else nextDoors(C); C.emit({ t: 'won1', n, first, gift: g }); return true;
  };
  // how a fall stood: who was left, and how near it was
  X.left = C => { const b = C.boss?.hp > 0 ? C.boss : null, L = [...C.ents.values()].filter(e => e.hp > 0); return b ? { boss: b.boss.n, pc: Math.max(1, Math.round(b.hp / b.max * 100)) } : { n: L.length, pc: Math.round(L.reduce((a, e) => a + e.hp, 0) / Math.max(1, L.reduce((a, e) => a + e.max, 0)) * 100), one: L.length === 1 ? L[0].title || L[0].name || MON[L[0].ty]?.n : undefined }; };
  // home again: up by the rope with the bag, or hauled up without it. The mark stays, and so does what you learned
  X.settle = (h, C) => {
    const d = X.state(h), R = dn(C), up = C.over === 'up', o = { up, n: R.n, from: R.from, won: R.won, turns: C.turn, kills: C.kills, bag: R.bag, pw: R.pw.slice(), mark: X.mark(h), better: X.mark(h) > R.best, was: R.best, prizes: [], lost: [] }; const x0 = h.lvl; gainXp(h, Math.max(0, C.xp - (C.xpPaid || 0))); o.up2 = h.lvl - x0; h.st.kills += C.kills;
    if (up) for (const b of R.bag) { const z = { id: b.id, n: b.n, ...(b.id === 'keep' ? { pw: R.pw.filter(p => !POW[p].here) } : {}) }; if (z.id === 'keep' && !z.pw.length) z.pw = Object.keys(POW).filter(p => !POW[p].here).slice(0, 1); d.prz.push(z); o.prizes.push(z); if (!d.had[b.id]) { d.had[b.id] = 1; o.news = [...(o.news || []), b.id]; } } else { o.lost = R.bag.slice(); d.falls++; o.left = X.left(C); }
    d.last = { up: up ? 1 : 0, n: R.n, from: R.from, left: o.left, bag: R.bag.length }; d.snap = null; o.deal = X.deal(h); o.next = X.nextPrize(h); return o;
  };
  X.giveUp = C => { if (C.over) return; C.portals = 0; C.life = 0; C.ask = null; C.over = 'lost'; C.quitDown = 1; C.emit({ t: 'over', w: 0 }); };

  // ================= the hooks =================
  { const g0 = Object.getOwnPropertyDescriptor(P, 'halt').get; Object.defineProperty(P, 'halt', { get() { return g0.call(this) || !!this.ask; }, configurable: true }); }
  const wrap = (O, k, f) => { const f0 = O[k]; O[k] = (...a) => a[0]?.map?.down ? f(f0, ...a) : f0(...a); };
  wrap(WORLD, 'build', (f, C) => X.build(C)); wrap(WORLD, 'rises', () => 0); wrap(WORLD, 'tide', () => { }); wrap(WORLD, 'loud', () => false); wrap(WORLD, 'follow', () => { }); wrap(WORLD, 'sight', () => { });
  wrap(WORLD, 'clear', (f, C) => X.cleared(C));
  wrap(WORLD, 'after', (f, C) => { const W = C.W; if (C.over || C.ask) return; if (W.met && C.boss && C.boss.hp <= 0) { for (const e of [...C.ents.values()]) if (!e.boss && e.hp > 0) { C.whole = 2; C.hurt(e, e.hp + 1, 'void', false, null, true); C.whole = 0; } } if (W.fight && !WORLD.awake(C)) { X.cleared(C); if (!C.ending) { C.disc.push(...C.hand.filter(c => !c.cage && !c.st)); C.hand = C.hand.filter(c => c.cage || c.st); C.carry = 0; C.startTurn(); } } });
  { const b0 = WORLD.awake; WORLD.awake = C => { if (!C.map.down) return b0(C); for (const e of C.ents.values()) if (e.hp > 0) return true; return false; }; }
  // the powers' own rules. They work on a chart too, for the Keepsake
  { const f0 = IT.finish; IT.finish = (C, card, I) => { const k0 = C.now?.kills0; f0(C, card, I); if (C.over || I.kind !== 'skill') return; if (C.S.d_run) C.free = (C.free || 0) + 1; if (C.S.d_back && k0 != null && C.kills > k0 && C.backT !== C.turn && C.hand.length < 10) { const i = C.disc.indexOf(card); if (i >= 0) { C.backT = C.turn; C.disc.splice(i, 1); card.fr = C.turn; C.hand.push(card); C.emit({ t: 'back', u: card.u }); } } };
    const c0 = IT.cost; IT.cost = (C, card, c) => card.fr != null && card.fr === C.turn || C.S.d_crew && C.K[card.s]?.kind === 'crew' ? 0 : c0(C, card, c);
    const k0 = IT.cast; IT.cast = (C, I, y, c) => { const n = C.now; k0(C, I, y, c); if (!C.S.d_knock || I.minion || C.over || !n) return; const L = [...(n.hits || [])].filter(e => e.hp > 0 && !e.boss && !e.slp && C.ents.has(e.id)).sort((a, b) => BOARD.gap(b, C.me.y, C.me.c) - BOARD.gap(a, C.me.y, C.me.c)); for (const e of L) if (e.hp > 0) C.knock(e, BOARD.dirTo(C.me.y, C.me.c, e.y, e.c), C.S.d_knock); if (L.length) C.explosions(); };
    const a0 = CREWB.arrive; CREWB.arrive = (C, I, card, y, c) => { a0(C, I, card, y, c); if (!C.S.d_crew || C.over) return; const m = C.crew.find(m => m.card === card); if (m && m.hp > 0) { m.moved = 0; m.new = 0; CREWB.act(C, m); m.moved = 1; m.struck = 1; } }; }
  // a Keepsake laid on a chart
  { const b0 = EG.build; EG.build = (h, set) => { const M = b0(h, set), p = set?.chart?.kp; if (p && POW[p] && !POW[p].here) M.kp = p; return M; }; const r0 = P.rebuild; P.rebuild = function () { if (this.map.kp && !this.kpOn) { this.kpOn = 1; this.temp.push({ ...POW[this.map.kp].m, pw: this.map.kp }); } return r0.call(this); }; }
  // Second Sailing: a chart that was won comes back once, before anything else is put in the case
  { const s0 = EG.settle; EG.settle = (h, C, res) => { const c = C.map.eg?.chart; if (res.won && c?.sail) { const b = { ...c, id: nextId() }; delete b.sail; delete b.s; delete b.kp; h.charts.push(b); (res.notes = res.notes || []).push(`${EG.chartName(b)}, tier ${b.t}, is back in your charts.`); } return s0(h, C, res); }; }

  // ================= using a prize =================
  // on what can prize i be used: charts for the Keepsake, the Pen and Second Sailing, worn or carried items for the Nail and the Chisel. '' or the reason why not
  X.onChart = id => id === 'keep' || id === 'pen' || id === 'sail';
  X.whyNot = (h, z, t) => { if (!z || !X.PRIZES[z.id]) return 'You do not have that.'; if (!X.onChart(z.id)) return z.id === 'nail' ? IT.whyNail(t, h, z.n) : IT.whyChisel(t, null, h); if (!t || t.free || EG.isSpecial(t)) return 'This run takes nothing with it.'; if (z.id === 'keep') return t.kp ? 'It has a Keepsake already.' : ''; if (z.id === 'sail') return t.sail ? 'It is already marked to come back.' : ''; return t.cor ? 'This chart is drowned. It cannot be changed.' : t.m.length ? '' : 'Roll its dangers first.'; };
  const spend = (h, z) => { const L = X.state(h).prz, i = L.indexOf(z); if (i >= 0) L.splice(i, 1); };
  X.penCan = c => CHARTMODS.filter(M => M && !c.m.includes(M.i) && !(c.aim && (M.m.boss || M.m.guards)));
  // o: { pw } which power, { out, to } which danger goes and which comes, { i } which line is cut
  X.use = (h, z, t, o = {}) => {
    if (!X.state(h).prz.includes(z) || X.whyNot(h, z, t)) return false; let ok = true;
    if (z.id === 'keep') { if (!z.pw.includes(o.pw)) return false; t.kp = o.pw; } else if (z.id === 'sail') t.sail = 1; else if (z.id === 'pen') { if (!t.m.includes(o.out) || !X.penCan(t).some(M => M.i === o.to)) return false; t.m[t.m.indexOf(o.out)] = o.to; if (t.mt) delete t.mt[o.out]; t.salt = o.to; IT.chartRoll(t); } else if (z.id === 'nail') ok = IT.nail(t, h, z.n); else ok = IT.chisel(t, o.i, h); if (ok) spend(h, z); return ok;
  };
  // ================= on the ladder =================
  // one rung for every floor where something you have never had is waiting, and when there is nothing left, for your next landing
  { const r0 = OPEN.rungs; OPEN.rungs = h => { const L = r0(h), i = L.findIndex(r => r.k === 'down'); if (i < 0 || L[i].st === 'sea' || !X.opens(h)) return L; const [d] = L.splice(i, 1), m = X.mark(h), H0 = h.down?.had || {}, o = PR.filter(id => !H0[id]).map((id, j) => ({ ...d, key: 'f' + X.PRIZES[id].at, S: X.PRIZES[id].at, n: `Floor ${X.PRIZES[id].at}`, mark: m, first: !j, st: 'open', prize: { k: 'down', n: 'a ' + X.PRIZES[id].n } })); if (!o.length) { const n = X.stood(h) + K.step; o.push({ ...d, key: 'f' + n, S: n, n: `Floor ${n}`, mark: m, first: 1, st: 'open', prize: null, pays: 'More of what comes up by the rope' }); } return [...L, ...o].sort((a, b) => b.S - a.S); }; }
  // for the bots: takes the first two powers, the door with the better gift, and goes on while his life allows
  X.auto = (C, o = {}) => { const A = C.ask; if (!A) return false; if (A.k === 'power') return X.take(C, A.L.find(id => !A.got.includes(id))); if (A.k === 'rope') return o.up && o.up(C) ? X.up(C) : X.stay(C); const v = q => (q.gift?.k === 'power' ? 2 : q.gift?.k === 'life' ? (1 - C.life / C.D.life) * 6 : 1) - (q.hard ? 1 : 0); return X.enter(C, A.L.length > 1 && v(A.L[1]) > v(A.L[0]) ? 1 : 0); };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./snap.js'), ...require('./might.js'), DOWN };
