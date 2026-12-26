'use strict';
// GRAVETIDE 10: the way down. A drowned street under the marsh that has no end: one room a floor, everybody in it awake, one life, powers that bend the rules, and a rope at every third floor. No screen in here. Loaded after open.js.
// A run is one Run with map.down whose board changes (FT.enter). What the run knows is R.way, plain, so that it is written down with the fight: { n floor, pw powers, bag, ropes, won, door, ask }.
// ask is the question to be answered before anything goes on: { k: 'door', L } two doors, or { k: 'rope', n, got } a landing.
//   h.down  { v, deep, had {prize: 1}, prz [{ id, n, pw }], deal [powers], runs, falls, seen {floor: 1}, keeps {floor: 1} }   what a character keeps
if (typeof module !== 'undefined') Object.assign(globalThis, require('./endgame.js'), require('./might.js'), require('./open.js'), require('./engine.js'));
const DOWN = (() => {
  // toll: the share of your life the cold takes at every door. rest, mend: what a landing and a Rest door give back. tier(n): how strong floor n is. mob: weight of a company, hard: how much more behind the harder door. key: a keeper's life
  // most: powers at once; one more takes the place of the first
  const X = {}, K = X.K = { most: 5, step: 3, deal: 4, first: 2, toll: .1, rest: .1, mend: .25, tier: n => n < 4 ? 2 + n * 2 : 8 + (n - 3) * 1.5 + (n - 3) ** 2 * .1, mob: n => 5 + n * .22, hard: 1.3, key: .52, xp: .35 };
  X.isKeeper = n => n > 0 && n % K.step === 0; X.isLanding = n => n % K.step === 0; X.tier = n => Math.max(1, Math.round(K.tier(n)));
  X.FLOORS = ['There is a street down here, with the lamps still on their brackets.', 'There is a row of doors, each with a number and a boot scraper.', 'There is a wooden box under every lamp, for somebody short to stand on.', 'The bakery is open, and there is bread in the window.', 'The mud has been raked into straight lines.', 'You can still hear the bell, from above.', 'Somebody has chalked the depth on the wall, and the date, five years ago.', 'The clerk\u2019s chalk again: \u201cLamps lit further down. Somebody is minding them.\u201d', 'There are stairs, cut by hand, with a rope for a rail.', 'Eleven men have cut their initials here. The last is T. P.', 'A council notice: double wages below this step, paid in silver.', 'The bottom step is broken through, and there is no floor under it.', 'The street starts again. These houses came down with the water.', 'The tables are laid for the evening of the flood.', 'Eleven chairs are set out round a table. Ten have been pushed in.', 'Somebody has left a coat here, folded, on the eleventh chair. It is newly mended.', 'Two cups on the step, side by side, both empty.', 'The clerk\u2019s chalk: \u201cFound T. One more to find, so I am going on.\u201d', 'A small brown coat on a nail, hung up out of the wet.', 'The twentieth lamp, outside old Mrs Harker\u2019s. Her daughter never reached it. It is lit.', 'Chalk marks, low on the wall, one for each person. One is not crossed off.', 'A box is being dragged along the floor below.', 'The lamp here is still warm from somebody\u2019s hand.', 'A boy is standing on the box, trimming the wick. \u201cThere\u2019s still one out,\u201d he says.'];
  X.MORE = ['The lamp here is out, so you light it.', 'A table laid for six, with the chairs pulled out.', 'Somebody is scrubbing a doorstep further down. You can hear the brush.', 'A shop with its blind up and the till open.', 'A row of boots by a door, cleaned and left to dry.', 'A schoolroom. The date on the board is the day of the flood.', 'A candle in a window, and the bed turned down.', 'More steps, and they have been swept.'];
  // two lines a floor for the first twelve, the later one first, so that whoever gets to the twelfth finds the boy. '' once both have been read
  X.line = (h, n) => { const s = X.state(h).seen[n] || 0; return s > 1 || n > 12 && s ? '' : n > 12 ? X.MORE[(n * 5) % X.MORE.length] : X.FLOORS[n * 2 - 1 - s]; };
  // who keeps each third floor: bosses the player knows, in the order of the story, the Bellringer last before the boy on floor 12, and after the last they come round again
  const KEEP = X.KEEP = [['b_witch', 'She bakes for the whole street every morning, and nobody comes.'], ['b_moth', 'She has kept the sick house open. All the beds are empty.'], ['b_dredge', 'It was hired to clear the harbour, and has dug its way down here.'], ['b_brute', 'He came down to look for the boy. He has been one floor behind him ever since.'], ['b_council', 'They are meeting to decide what caused the flood.'], ['b_wheel', 'It came down with the water, and the miller with it.'], ['b_saint', 'He blessed the stairs on the day they were opened.'], ['b_crab', 'He has found a bigger ship.']];
  X.keeperOf = n => { const i = n / K.step - 1, k = KEEP[i % KEEP.length]; return { boss: k[0], say: i < KEEP.length ? k[1] : '' }; };
  const rn = () => GEAR.rng(), ra = L => L[Math.floor(rn() * L.length)], mix = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rn() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }, clampD = (v, a, b) => Math.max(a, Math.min(b, v));

  // ================= powers: RULES with pw (fight_data.js) =================
  X.POW = Object.fromEntries(Object.keys(RULES).filter(k => RULES[k].pw).map(k => [k, RULES[k]])); X.say = k => ruleText(k, (s, n) => s && typeof P0 !== 'undefined' && P0?.K ? FT.sc({ K: P0.K }, s, n) : n);
  // is there anything for it to bend
  const own = h => h.cls === 'binder' || !!h.hand; X.fit = (h, id) => !!X.POW[id] && (id !== 'p_crew' || own(h)) && (id !== 'p_twice' || h.deck.some(k => CARDS[k].fx || CARDS[k].fire));
  const pool = (h, not = []) => mix(Object.keys(X.POW).filter(k => !not.includes(k) && X.fit(h, k)));

  // ================= prizes =================
  X.PRIZES = {
    keep: { n: 'Keepsake', at: 3, d: 'Takes one power from this run and gives it to one chart.' }, nail: { n: 'Keel Nail', at: 6, d: 'Raises an item past the highest tier you have won. The deeper it was found, the higher.' }, pen: { n: 'Pilot\u2019s Pen', at: 6, d: 'Strikes out one danger on a chart and writes in another you choose.' },
    sail: { n: 'Second Sailing', at: 9, d: 'Win the chart it is on, and the chart comes back to you once.' }, chisel: { n: 'Cold Chisel', at: 9, d: 'Changes the card line of a found item for one you choose.' },
  };
  const PR = Object.keys(X.PRIZES); X.nextPrize = h => { const id = PR.find(k => !X.state(h).had[k]); return id ? { id, ...X.PRIZES[id] } : null; };
  // what the landing on floor n pays: the first never had that is no deeper than this floor, else one you know
  const prizeAt = (h, n, bag) => { const d = X.state(h), has = k => d.had[k] || bag.some(b => b.id === k), id = PR.find(k => !has(k) && X.PRIZES[k].at <= n), L = PR.filter(has); return { id: id || (L.length ? ra(L) : 'keep'), n, ...(id ? { first: 1 } : {}) }; };

  // ================= what is remembered =================
  const fresh = () => ({ v: 10, deep: 0, had: {}, prz: [], deal: null, runs: 0, falls: 0, seen: {}, keeps: {} }), Ob = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, num = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.floor(v))) : a;
  X.state = h => { if (!h.down || h.down.v !== 10) h.down = fresh(); return h.down; };
  X.mend = h => { if (h.down == null) return; const d = Ob(h.down); if (d.v !== 10) { h.down = null; return; } const keys = o => Object.fromEntries(Object.keys(Ob(o)).filter(k => +k > 0 && +k < 1000).map(k => [k, o[k] > 1 ? 2 : 1])), had = Ob(d.had); h.down = { v: 10, deep: num(d.deep, 0, 999), had: Object.fromEntries(PR.filter(k => had[k]).map(k => [k, 1])), prz: (Array.isArray(d.prz) ? d.prz : []).filter(z => z && Object.hasOwn(X.PRIZES, z.id) && Number.isFinite(z.n)).slice(0, 60).map(z => ({ id: z.id, n: num(z.n, 1, 999), ...(z.id === 'keep' ? { pw: (Array.isArray(z.pw) ? z.pw : []).filter(p => Object.hasOwn(X.POW, p)) } : {}) })), deal: Array.isArray(d.deal) && d.deal.every(p => Object.hasOwn(X.POW, p)) ? [...new Set(d.deal)].slice(0, K.deal) : null, runs: num(d.runs, 0, 1e9), falls: num(d.falls, 0, 1e9), seen: keys(d.seen), keeps: keys(d.keeps) }; for (const z of h.down.prz) if (z.id === 'keep' && !z.pw.length) z.pw = ['p_pair']; };
  X.mark = h => h.down?.deep || 0; X.opens = h => OPEN.opens(h) && OPEN.dry(h, 'marsh', 'stair') || X.mark(h) > 0;
  // landings the rope still reaches: those you have stood on, except the deepest
  X.landings = h => { const o = [0]; for (let n = K.step; n <= X.mark(h) - K.step; n += K.step) o.push(n); return o; };
  X.from = h => X.landings(h).filter(n => MIGHT.word(h, X.tier(n + 1)).k <= 1).pop() || 0;
  // the powers dealt for the next run stay until a floor is won, so that nobody goes in and out for better ones
  X.deal = h => { const d = X.state(h); if (d.deal?.filter(k => X.fit(h, k)).length >= K.first) return d.deal = d.deal.filter(k => X.fit(h, k)); return d.deal = pool(h).slice(0, K.deal); };

  // ================= a run =================
  X.map = () => ({ id: 'down', down: 1, n: 'The way down', place: 'The way down', ep: '', tier: 1, s: 1, bio: 2, look: 8, bossN: null, boss: null, danger: {}, dn: 0, rules: {}, up: 0, odd: 1 });
  // from: the landing. take: two of the powers dealt
  X.start = (h, from, take) => { const d = X.state(h), L = X.landings(h), D = X.deal(h); d.runs++; return { ...X.map(), from: L.includes(from) ? from : 0, take: [...new Set((take || []).filter(k => D.includes(k)))].concat(D.filter(k => !(take || []).includes(k))).slice(0, K.first) }; };
  X.is = R => !!R?.map?.down;
  const ROOMS = `.......,.#...#.,.......,.......,...#...,.......,.......,....... ..~.~..,.......,#.....#,.......,.......,#.....#,.......,....... .......,~~...~~,.......,...#...,.......,.......,.......,....... #.....#,.......,.......,...~...,...~...,.......,#.....#,....... .......,.......,.#...#.,.......,.......,.#...#.,.......,....... ....~~.,.......,.......,.#.....,.....#.,.......,.......,.~~.... .......,.~...~.,.......,..#.#..,.......,.......,.......,....... ...#...,.......,~.....~,.......,.......,~.....~,.......,.......`.split(' ').map(r => r.split(',')), KROOM = '.......,.......,#.....#,.......,.......,.......,.#...#.,.......'.split(',');
  const room = (h, n, T, mem, more = {}) => { const t = X.tier(n), flip = rn() < .5; return { h: 8, w: 7, rows: 8, fixed: 1, g: T.map(r => (flip ? [...r].reverse() : [...r]).map(ch => ch === '#' ? 1 : ch === '~' ? 2 : 0)), packs: [{ i: 0, mem, waves: [], y0: 0, y1: 2, ...more }], things: [], top: 0, me: [6, 3], gate: -1, tier: t, weak: 0, d: {}, L: SHORE.life(t), B: SHORE.blow(t), aim: { k: 'down' } }; };
  const HALL = Array(8).fill('.......');
  X.build = R => { const M = R.map; R.way = { n: M.from, from: M.from, pw: M.take.slice(), bag: [], ropes: 0, won: 0, more: 0, best: X.mark(R.h), door: null, ask: null }; R.kit(); const w = room(R.h, M.from + 1, HALL, []); w.packs = []; R.way.ask = { k: 'door', L: doors(R, 1) }; return w; };
  // a boss down here is not the end of anything: whoever he called goes with him
  FT.MODE.down = { boss(S, u) { for (const e of FT.awake(S)) if (e !== u && e.hp > 0) { e.hp = 0; FT.tell(S, { t: 'flee', id: e.id }); } S.waves = []; S.clear = 1; return 1; } };
  // two doors, never the same gift. What waits behind each is on it: the better the gift, the worse the company
  const company = (n, hard) => { const t = X.tier(n), L = SHORE.band(rn, t, K.mob(n) * (hard ? K.hard : 1), { not: ['buoy'] }).map(k => ({ k })); if (hard) { L[0].r = 1; L[0].tr = ra(Object.keys(TRAITS)); } return L; };
  const doors = (R, start) => {
    const h = R.h, W = R.way, n = W.n + 1, life = start ? 1 : R.S.me.hp / R.S.me.max; if (X.isKeeper(n)) { const A = X.keeperOf(n), first = !X.state(h).keeps[n], one = { n, boss: A.boss, say: first ? A.say : '' }; if (first) return [one]; return [one, { n, boss: ra(KEEP.filter(k => k[0] !== A.boss))[0], say: '' }]; }
    const have = pool(h, W.pw), pow = () => { const id = have.shift(); return id ? { k: 'power', id } : { k: 'prize' }; }, a = pow(), b = life < .6 ? { k: 'life' } : rn() < .4 && !W.more ? { k: 'prize' } : life < .9 || rn() < .5 ? { k: 'life' } : pow(), same = a.k === b.k, i = rn() < .5 ? 1 : 0, L = [a, b].map((g, j) => { const hard = same ? j === 0 : g.k !== 'life'; return { n, gift: g, hard: hard ? 1 : 0, L: company(n, hard) }; }); return i ? L.reverse() : L;
  };
  X.toll = R => Math.round(R.S.me.max * K.toll);
  // through door i: the cold, then the room
  X.enter = (R, i) => {
    const W = R.way, q = W.ask?.k === 'door' && W.ask.L[i]; if (!q) return false; const S = R.S, h = R.h, n = q.n, rnd = [[0, 3], [1, 2], [1, 4], [0, 1], [0, 5], [2, 3], [2, 1], [2, 5], [1, 0], [1, 6]]; W.ask = null; W.door = q; W.n = n; S.me.hp = Math.max(1, S.me.hp - X.toll(R)); R.map.tier = R.map.s = X.tier(n); R.map.n = `Floor ${n}`; let w;
    if (q.boss) w = room(h, n, KROOM, [{ k: q.boss, y: 0, c: 2 + Math.floor(rn() * 2), r: 0, x: K.key }], { boss: 1 }); else { w = room(h, n, ra(ROOMS), []); const at = rnd.filter(([y, c]) => !w.g[y][c]); w.packs[0].mem = q.L.slice(0, at.length).map((m, j) => ({ r: 0, ...m, y: at[j][0], c: at[j][1] })); }
    R.w = w; R.past = []; R._a = null; R.n++; S.over = null; FT.enter(S, w); { const s = X.state(h).seen; s[n] = Math.min(2, (s[n] || 0) + 1); } return true;
  };
  // everybody in the room is down
  X.after = R => { const S = R.S, W = R.way; if (S.over || W.ask || !S.quiet || !W.door) return; const h = R.h, d = X.state(h), n = W.n, q = W.door, first = n > X.mark(h), t = R.map.tier; W.door = null; W.won++; d.deal = null; d.deep = Math.max(d.deep, n); if (q.boss) d.keeps[n] = 1; W.xp = (W.xp || 0) + GEAR.xpOf(t, 0) * K.xp; const g = q.gift, m = S.me; if (g?.k === 'power') { if (W.pw.length >= K.most) W.pw.shift(); W.pw.push(g.id); R.kit(); } if (g?.k === 'life') m.hp = Math.min(m.max, m.hp + Math.round(m.max * K.mend)); if (g?.k === 'prize') W.more++; S.ev.push({ t: 'floor', n, first, gift: g || null, keeper: q.boss || null });
    if (!X.isLanding(n)) { W.ask = { k: 'door', L: doors(R) }; return; } m.hp = Math.min(m.max, m.hp + Math.round(m.max * K.rest)); S.fl = Math.min(R.K.flasks, S.fl + 1); for (const p of S.pals) p.hp = p.max; if (R.K.hand?.k && !S.pals.some(p => p.id === 'p0')) FT.hands(S, 1); W.ropes++; const got = []; for (let i = 0; i < W.ropes + W.more; i++) { const z = prizeAt(h, n, W.bag); W.bag.push(z); got.push(z); } W.more = 0; W.ask = { k: 'rope', n, got, first }; };
  // at a landing: on down, or up by the rope with the bag
  X.stay = R => { if (R.ask?.k !== 'rope') return false; R.way.ask = { k: 'door', L: doors(R) }; return true; }; X.up = R => { if (R.ask?.k !== 'rope') return false; R.way.ask = null; R.S.over = 'up'; return true; }; X.giveUp = R => { if (R.S.over) return; R.way.ask = null; R.way.quit = 1; R.S.over = 'lost'; };
  X.names = q => { const c = {}; for (const m of q.L) c[m.k] = (c[m.k] || 0) + 1; return Object.entries(c).map(([k, n]) => ({ k, n, s: n > 1 ? `${n} ${FOES[k].n.replace(/ch$/, 'che').replace(/man$/, 'men').replace(/x$/, 'xe')}${/man$/.test(FOES[k].n) ? '' : 's'}` : FOES[k].n })); };
  // how a fall stood: who was left, and how near it was
  X.left = R => { const L = FT.awake(R.S), b = L.find(e => e.boss); return b ? { boss: BOSS[b.k].n, pc: Math.max(1, Math.round(b.hp / b.max * 100)) } : { n: L.length, pc: Math.round(L.reduce((a, e) => a + e.hp, 0) / Math.max(1, L.reduce((a, e) => a + e.max, 0)) * 100), one: L.length === 1 ? FOES[L[0].k].n : '' }; };
  // home again: up with the bag, or hauled up without it. The mark stays, and so does what you learned
  X.settle = (h, R) => {
    const d = X.state(h), W = R.way, S = R.S, up = S.over === 'up', o = { up, quit: !!W.quit, n: W.n, from: W.from, won: W.won, turns: S.turns + S.turn, kills: S.kills, pw: W.pw.slice(), mark: X.mark(h), better: X.mark(h) > W.best, was: W.best, prizes: [], lost: [], news: [] }, l0 = h.lvl, x0 = h.xp / GEAR.need(h.lvl); if (!S.over) S.over = 'lost'; gainXp(h, W.xp || 0); o.lv = { from: l0, x0, to: h.lvl, x1: h.xp / GEAR.need(h.lvl) }; o.opens = h.opened || []; delete h.opened; h.st.kills += S.kills; h.st.turns += o.turns;
    if (up) for (const b of W.bag) { const z = { id: b.id, n: b.n, ...(b.id === 'keep' ? { pw: W.pw.slice() } : {}) }; d.prz.push(z); o.prizes.push(z); if (!d.had[b.id]) { d.had[b.id] = 1; o.news.push(b.id); } } else { o.lost = W.bag.slice(); d.falls++; o.left = X.left(R); } h.last = Date.now(); h.pending = null; o.deal = X.deal(h); o.next = X.nextPrize(h); return o;
  };

  // ================= using a prize =================
  X.onChart = id => id === 'keep' || id === 'pen' || id === 'sail'; const card = it => it.l.findIndex(k => GEAR.PATCH[k]);
  X.nailT = (h, z) => Math.min(20, 8 + z.n, Math.max(1, h.maxTier || 1) + 4);
  X.whyNot = (h, z, t) => { if (!z || !X.PRIZES[z.id]) return 'You do not have that.'; if (!t) return 'There is nothing to use it on.'; if (z.id === 'nail') return t.t >= X.nailT(h, z) ? 'It is as strong as that already.' : ''; if (z.id === 'chisel') return t.h || t.r !== 2 ? 'Only a found item of your own.' : card(t) < 0 ? 'It has no line that changes a card.' : ''; if (t.free || EG.isSpecial(t)) return 'This run takes nothing with it.'; if (z.id === 'keep') return t.kp ? 'It has a Keepsake already.' : ''; if (z.id === 'sail') return t.sail ? 'It is already marked to come back.' : ''; return t.m.length ? '' : 'Roll its dangers first.'; };
  X.penCan = c => CHARTMODS.filter(M => !c.m.includes(M.id) && M.lvl <= Math.max(c.t, 1)); X.chiselCan = (h, t) => GEAR.linePool(h.cls, 'rule', t.l.filter(k => GEAR.PATCH[k])).filter(k => GEAR.PATCH[k]);
  // o: { pw } which power, { out, to } which danger goes and which comes, { to } which line
  X.use = (h, z, t, o = {}) => { const L = X.state(h).prz, i = L.indexOf(z); if (i < 0 || X.whyNot(h, z, t)) return false; if (z.id === 'keep') { if (!z.pw.includes(o.pw)) return false; t.kp = o.pw; } else if (z.id === 'sail') t.sail = 1; else if (z.id === 'pen') { if (!t.m.includes(o.out) || !X.penCan(t).some(M => M.id === o.to)) return false; t.m[t.m.indexOf(o.out)] = o.to; } else if (z.id === 'nail') t.t = X.nailT(h, z); else { if (!X.chiselCan(h, t).includes(o.to)) return false; t.l[card(t)] = o.to; } L.splice(i, 1); return true; };
  // Second Sailing: the chart that was won comes back once (endgame.js settle)
  X.sailed = (h, M) => { const c = M.chart; if (!c?.sail || M.free) return null; const b = { ...c, id: nextId() }; delete b.sail; delete b.s; delete b.kp; h.charts.push(b); return `${EG.chartName(b)}, tier ${b.t}, is back in your charts.`; };

  // for the bots: the door with the better gift for the life he has, on while his life allows
  X.auto = (R, o = {}) => { const A = R.ask, l = R.S.me.hp / R.S.me.max; if (!A) return false; if (A.k === 'rope') return o.up && o.up(R) ? X.up(R) : X.stay(R); const v = q => (q.gift?.k === 'power' ? 2 : q.gift?.k === 'life' ? (1 - l) * 6 : 1) - (q.hard ? 1.5 - l : 0); return X.enter(R, A.L.length > 1 && v(A.L[1]) > v(A.L[0]) ? 1 : 0); };
  return X;
})();
if (typeof module !== 'undefined') { module.exports = { ...require('./might.js'), OPEN, DOWN }; globalThis.DOWN = DOWN; }
