'use strict';
// GRAVETIDE, combat prototype: "the board". Rules only, no screen. Nothing here is loaded by the live game.
// The state S is plain data: copy(S) is the whole trick behind the figures on screen (play it on a copy, compare), Undo, and the bots.
// Nothing is rolled once a card is in your hand: only the order of the deck is luck.
const BR = (() => {
  const W = 7, H = 6, DIR = [[-1, 0], [0, 1], [1, 0], [0, -1]], RULE = { breath: 3, stood: 0, draw: 4, back: 2, exposed: 1.5, weak: .7, front: .3, bump: 4, deep: 14, freeze: 3, heal: 10, keepGuard: .5, gk: 1, life: 1.15, blow: 1.38 };
  const key = (y, c) => y * W + c, on = (y, c) => y >= 0 && c >= 0 && y < H && c < W, copy = S => { const ev = S.ev; S.ev = null; const o = JSON.parse(JSON.stringify(S)); S.ev = ev; return o; };
  const rnd = S => { S.seed = S.seed + 0x6D2B79F5 | 0; let t = Math.imul(S.seed ^ S.seed >>> 15, 1 | S.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const emit = (S, e) => { if (S.ev) S.ev.push(e); };

  // ---------- statuses: nine words, and each means the same on you as on a monster ----------
  const WORDS = {
    guard: { n: 'Guard', good: 1, d: 'Takes damage before life does. Half of it stays each turn, and all of it is lost if you leave the square.' },
    might: { n: 'Might', good: 1, d: 'Every hit does this much more, for the rest of the fight.' },
    burn: { n: 'Burn', d: 'Takes this much damage each turn, then grows by 1. Chill puts it out.' },
    poison: { n: 'Poison', d: 'Takes this much damage each turn, then falls by 1. It stacks without limit.' },
    bleed: { n: 'Bleed', d: 'Takes this much damage for every square moved, by choice or not. Falls by 1 each turn.' },
    chill: { n: 'Chill', d: 'Moves this many squares less. At 3 it freezes and misses its turn. Falls by 1 each turn.' },
    shock: { n: 'Shock', d: 'The next card to hit it jumps to this many monsters nearby, for the same damage.' },
    exposed: { n: 'Exposed', d: 'Takes half as much again from every hit. Falls by 1 each turn.' },
    weak: { n: 'Weakened', d: 'Hits 30% softer. Falls by 1 each turn.' },
  };

  // ---------- monsters ----------
  // Two kinds of blow, and the whole fight hangs on the difference:
  //   a STRIKE (go: 1) is aimed at somebody. It walks up and hits them this turn if it can reach. You cannot simply step off it: block the way, break the line, slow it, shove it, weaken it, kill it, or take it on your Guard.
  //   a SLAM is aimed at the ground. Its squares are red, and whoever is standing there is hit, monsters too.
  // k its shape, d damage, n turns until it lands, fx what it leaves on you
  const FOES = {
    husk: { n: 'Husk', art: 'husk', hp: 17, mv: 2, blow: { k: 'jab', d: 9, go: 1 }, d: 'Walks up to 2 squares and strikes whoever is nearest.' },
    hound: { n: 'Tidehound', art: 'hound', hp: 13, mv: 3, blow: { k: 'lunge', d: 6, go: 1, fx: { bleed: 2 } }, d: 'Fast. Springs two squares in a line and leaves you bleeding, so running costs you.' },
    skitter: { n: 'Skitter', art: 'skitter', hp: 6, mv: 3, small: 1, blow: { k: 'jab', d: 4, go: 1 }, d: 'Weak alone. They come in numbers.' },
    whaler: { n: 'Harpooner', art: 'whaler', hp: 20, mv: 1, blow: { k: 'shot', d: 7, go: 1, pull: 2 }, d: 'His harpoon drags you 2 squares to him, and your Guard is lost. Break the line, or put somebody in it.' },
    archer: { n: 'Drowned Archer', art: 'archer', hp: 14, mv: 1, blow: { k: 'shot', d: 9, go: 1 }, d: 'Moves a square and shoots in a straight line, any distance. A rock or a body in the way stops it.' },
    crab: { n: 'Shellback', art: 'crab', hp: 20, mv: 1, shell: 1, blow: { k: 'jab', d: 10, go: 1 }, d: 'Its shell takes 70% off everything from the front. Get to its side, or behind it.' },
    lamp: { n: 'Lamplighter', art: 'lamplighter', hp: 13, mv: 1, blow: { k: 'light', might: 3 }, alt: { k: 'drop', d: 4 }, d: 'Gives another monster 3 Might every second turn. Kill him early.' },
    brute: { n: 'Barnacle Brute', art: 'brute', hp: 40, mv: 1, big: 1, blow: { k: 'arc', d: 24, n: 2 }, d: 'Takes two turns to swing. He turns to follow you until the last one, then it is fixed. Get behind him, or be ready for it.' },
    deacon: { n: 'Drowned Deacon', art: 'acolyte', hp: 14, mv: 1, blow: { k: 'cross', d: 7, fx: { exposed: 2 } }, d: 'Curses a cross of squares from anywhere. It leaves you Exposed.' },
    netter: { n: 'Net Maker', art: 'netter', hp: 16, mv: 1, blow: { k: 'net', d: 5, fx: { chill: 2 } }, d: 'Throws a net over three squares by three. If it lands, your free step is gone next turn.' },
    barnabas: { n: 'Old Barnabas', art: 'b_crab', hp: 165, mv: 2, s: 2, boss: 1, d: 'A crab that lives in a wrecked ship. Too heavy to shove or drag. Each time round he gains 3 Might.', loop: [{ k: 'claw', d: 16, go: 1 }, { k: 'slam', d: 26, n: 2 }, { k: 'shell', guard: 14, call: 2 }, { k: 'broad', d: 22, n: 2, run: 1, fx: { exposed: 2 } }] },
  };
  // ---------- where you fight: shuffled every time, always open enough to walk ----------
  // a wave comes in at the far edge; its squares are shown a turn ahead
  const LAYS = {
    pack: { n: ['The slipway', 'Low Tide', 'Reedbank', 'Tar Pier'], bio: [0, 1, 3], sets: [['husk', 'husk', 'hound'], ['archer', 'husk', 'husk'], ['hound', 'hound', 'husk'], ['crab', 'husk', 'hound']] },
    mix: { n: ['The ropewalk', 'Eel Market', 'Bell Shoal'], bio: [5, 0, 3], sets: [['crab', 'archer', 'lamp', 'husk'], ['whaler', 'hound', 'hound', 'lamp'], ['netter', 'husk', 'husk', 'archer'], ['deacon', 'crab', 'hound', 'husk']], waves: [[4, 'husk', 'hound']] },
    crowd: { n: ['Broken Weir', 'Smokehouse', "Fisher's Rest"], bio: [1, 5, 0], sets: [['skitter', 'skitter', 'skitter', 'skitter', 'skitter', 'deacon'], ['skitter', 'skitter', 'skitter', 'skitter', 'skitter', 'husk'], ['skitter', 'skitter', 'skitter', 'skitter', 'lamp', 'husk']], waves: [[2, 'skitter', 'skitter', 'skitter'], [3, 'skitter', 'skitter', 'husk']] },
    heavy: { n: ['Black Sluice', 'Drowned Mill'], bio: [3, 1], sets: [['brute', 'archer', 'hound'], ['brute', 'deacon', 'husk'], ['brute', 'whaler', 'husk']], waves: [[3, 'husk', 'hound']] },
    boss: { n: ['Old Barnabas'], bio: [1], sets: [['barnabas']] },
  };
  const FRESH = ['pack', 'crowd', 'mix', 'heavy', 'boss'], DONE = ['crowd', 'mix', 'crowd', 'heavy', 'boss'];

  // ---------- the people you can hire ----------
  const MERCS = {
    bram: { n: 'Bram Tolley', job: 'Deckhand. Holds a gap.', art: 'c_deckhand', hp: 30, mv: 2, atk: 4, reach: 'near', guard: 5, d: 'Walks up to whatever is nearest you, hits it for 4 and takes 5 Guard. Monsters next to him go for him instead of you.' },
    nan: { n: 'Nan Quill', job: 'Harpoon gunner. Moves them about.', art: 'c_gunner', hp: 22, mv: 2, atk: 5, reach: 'line', guard: 0, push: 1, d: 'Fires in a straight line at any distance for 5, and pushes what she hits back a square. She keeps off red squares.' },
  };
  const GEAR = {
    axe: { n: 'Boarding axe', slot: 'Weapon', ic: 'axe', for: 'bram', m: { atk: 3, on: { bleed: 2 } }, d: '3 more damage, and leaves 2 Bleed.' },
    mop: { n: 'Tar mop', slot: 'Weapon', ic: 'staff', for: 'bram', m: { on: { exposed: 1, weak: 1 } }, d: 'Leaves what he hits Weakened, and Exposed until your next turn ends.' },
    flare: { n: 'Flare pistol', slot: 'Weapon', ic: 'wand', for: 'nan', m: { on: { burn: 3 }, fire: 1 }, d: 'Leaves 3 Burn, and fire on the square.' },
    barb: { n: 'Barbed line', slot: 'Weapon', ic: 'bow', for: 'nan', m: { push: -3, on: { bleed: 2 } }, d: 'Leaves 2 Bleed, and drags them 2 squares towards her instead of pushing.' },
    door: { n: 'Cabin door', slot: 'Coat', ic: 'shield', m: { guard: 5 }, d: 'Takes 5 more Guard each turn.' },
    oil: { n: 'Shared oilskin', slot: 'Coat', ic: 'robe', m: { share: 5 }, d: 'You gain 5 Guard at the end of your turn while they stand next to you.' },
    storm: { n: 'Storm bottle', slot: 'Charm', ic: 'orb', m: { on: { shock: 2 } }, d: 'What they hit takes 2 Shock.' },
    ice: { n: 'Rime locket', slot: 'Charm', ic: 'amulet', m: { on: { chill: 1 } }, d: 'What they hit takes 1 Chill.' },
    boots: { n: "Runner's boots", slot: 'Charm', ic: 'boot', m: { mv: 2, atk: 1 }, d: 'Walks 2 squares further and hits for 1 more.' },
  };

  // ---------- stones: each changes a rule, none is a bigger number ----------
  const STONES = {
    keep: { n: 'Rooted', ic: 'surefeet', for: 'reaver', d: 'Your Guard does not halve while you hold your square.' },
    spike: { n: 'Hooks Outward', ic: 'rebound', for: 'reaver', d: 'Whatever your Guard blocks, the one who struck takes too.' },
    all: { n: 'Open Account', ic: 'yard', for: 'reaver', d: 'Keep the Count hits everything next to you.' },
    slam: { n: 'Wrecking Yard', ic: 'pileon', d: 'Anything shoved into something takes 10, not 4.' },
    blood: { n: 'Long Ledger', ic: 'trail', for: 'reaver', d: 'Bleed on monsters no longer falls.' },
    drag: { n: 'Two on the Line', ic: 'pincer', for: 'reaver', d: 'Boathook takes everybody in its line.' },
    fuse: { n: 'Slow Fuse', ic: 'deep', for: 'pyre', d: 'Burn does no harm, but grows by 4 a turn, and burners hit 30% softer. The turn it reaches their life, they go up.' },
    catch: { n: 'Dry Coats', ic: 'crossed', for: 'pyre', d: 'At the end of their turn, Burn spreads to every monster standing next to it.' },
    finish: { n: 'The Whole Fleet', ic: 'yard', for: 'pyre', d: 'Burn the Boats also hits everybody next to each fire for half.' },
    torch: { n: 'Walking Torch', ic: 'runstart', for: 'pyre', d: 'You leave fire on every square you walk out of.' },
    triple: { n: 'Crossed Lines', ic: 'crossed', d: 'Monsters who hit each other do three times the damage.' },
    breath: { n: 'Second Wind', ic: 'third', d: 'Each kill on your turn gives back 1 breath, 3 at most.' },
    hand: { n: 'Fresh Hand', ic: 'empty', d: 'Each kill on your turn draws a card, 3 at most.' },
    order: { n: 'On Your Word', ic: 'orders', d: 'When you play a Guard card, your hired hand strikes at once if anybody is in reach.' },
    twice: { n: 'Paid Double', ic: 'roll', d: 'Your hired hand strikes twice.' },
    share: { n: 'Shoulder to Shoulder', ic: 'pileon', d: 'Your hired hand gets the same Guard from your Guard cards.' },
    carry: { n: 'Take It With You', ic: 'surefeet', d: 'Your Guard comes with you when you walk.' },
  };
  const FOIL = { wall: 'whaler', second: 'netter' };
  const BUILDS = {
    wall: { n: 'The Wall', cls: 'reaver', merc: 'bram', hp: 74, gear: ['axe', 'oil'], stones: ['keep', 'spike', 'all', 'breath'], deck: ['stand', 'stand', 'stand', 'seawall', 'seawall', 'count', 'count', 'count', 'sweep', 'sweep', 'hook', 'lastcall', 'shoulder'], d: 'Stand where it is worst. What they break on your Guard comes back at them, and Keep the Count sweeps the rest away.' },
    fuse: { n: 'The Slow Fuse', cls: 'pyre', merc: 'nan', hp: 62, gear: ['flare', 'boots'], stones: ['fuse', 'catch', 'finish', 'hand'], deck: ['lob', 'lob', 'runfire', 'runfire', 'shutter', 'shutter', 'shutter', 'false_', 'false_', 'boats', 'stoke', 'smoke', 'slip'], d: 'Fire does nothing at first. It grows, it spreads to whoever stands close, and the turn it reaches their life they go up.' },
    second: { n: 'The Second', cls: 'reaver', merc: 'bram', hp: 66, gear: ['axe', 'door', 'boots'], stones: ['order', 'twice', 'share', 'hand'], deck: ['stand', 'stand', 'stand', 'seawall', 'shoulder', 'shoulder', 'lastcall', 'hook', 'hook', 'eye', 'eye', 'stride'], d: 'You hold the shield. Every Guard card you play is an order, and Bram does the killing.' },
    puppet: { n: 'The Puppeteer', cls: 'pyre', merc: 'nan', hp: 62, gear: ['barb', 'ice'], stones: ['triple', 'slam', 'hand', 'carry'], deck: ['turn', 'turn', 'turn', 'false_', 'false_', 'barrel', 'barrel', 'smoke', 'shutter', 'shutter', 'shutter', 'eye', 'slip'], d: 'You hardly touch them. They hit each other, and they hit three times as hard.' },
  };
  const has = (S, k) => S.r && S.r[k];

  // ---------- small geometry ----------
  const cellsOf = u => u.s === 2 ? [[u.y, u.c], [u.y, u.c + 1], [u.y + 1, u.c], [u.y + 1, u.c + 1]] : [[u.y, u.c]], mid = u => [u.y + (u.s - 1) / 2, u.c + (u.s - 1) / 2];
  const all = S => [S.me, ...(S.merc && S.merc.hp > 0 ? [S.merc] : []), ...S.foes].filter(u => u.hp > 0), foes = S => S.foes.filter(e => e.hp > 0);
  const at = (S, y, c) => all(S).find(u => cellsOf(u).some(p => p[0] === y && p[1] === c)), wall = (S, y, c) => !on(y, c) || S.rock.includes(key(y, c)), wet = (S, y, c) => S.deep.includes(key(y, c));
  const gap = (a, b) => { let m = 99; for (const p of cellsOf(a)) for (const q of cellsOf(b)) m = Math.min(m, Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]))); return m; }, gapTo = (u, y, c) => gap(u, { y, c, s: 1 });
  // where somebody stands seen from the way u faces: 1 in front, -1 behind, 0 to the side
  const side = (u, y, c) => { const [my, mc] = mid(u), a = y - my, b = c - mc, d = a * u.f[0] + b * u.f[1], w = Math.abs(a * u.f[1] - b * u.f[0]); return d > 0 && w <= d ? 1 : d < 0 && w <= -d ? -1 : 0; };
  const fits = (S, u, y, c) => cellsOf({ y, c, s: u.s }).every(([a, b]) => !wall(S, a, b) && !wet(S, a, b) && (!at(S, a, b) || at(S, a, b).id === u.id || u.id === 'me' && at(S, a, b).id === 'merc')); // you may change places with your hired hand
  // squares u can walk to in n steps, with the way there. Never slantwise
  const walks = (S, u, n) => { const seen = { [key(u.y, u.c)]: { y: u.y, c: u.c, n: 0, path: [] } }; let q = [seen[key(u.y, u.c)]]; for (let s = 1; s <= n; s++) { const nx = []; for (const p of q) for (const [a, b] of DIR) { const y = p.y + a, c = p.c + b, k = key(y, c); if (!on(y, c) || seen[k] || !fits(S, u, y, c)) continue; seen[k] = { y, c, n: s, path: [...p.path, [y, c]] }; nx.push(seen[k]); } q = nx; } return seen; };

  // ---------- who gets hurt, and how much ----------
  const amount = (S, src, t, d, from) => { let v = d + (src.st.might || 0); if (src.st.weak || src.side === 'foe' && src.st.burn && S.r && S.r.fuse) v *= RULE.weak; if (t.st.exposed) v *= RULE.exposed; let sd = 0; if (from && t.side === 'foe') { sd = side(t, ...from); if (sd < 0) v *= RULE.back; else if (sd > 0 && t.shell) v *= RULE.front; else sd = 0; } return [Math.max(0, Math.round(v)), sd]; };
  // the fight is over when nobody is left or on the way. The last of them, badly hurt, runs
  const won = S => { if (S.over || S.waves.length) return; const L = foes(S); if (!L.length) S.over = 'won'; else if (L.length === 1 && !L[0].big && !L[0].boss && L[0].hp <= Math.max(6, L[0].max * .4) && S.kills > 1) { emit(S, { t: 'flee', id: L[0].id }); S.over = 'won'; } };
  const lose = (S, u, v, why) => {
    if (u.hp <= 0) return; const g = why === 'hit' || why === 'bump' ? Math.min(u.g, v) : 0; u.g -= g; const l = v - g; u.hp = Math.max(0, u.hp - l); if (u === S.me && l) { S.hurt = (S.hurt || 0) + l; }
    if (u.hp <= 0) { emit(S, { t: 'die', id: u.id, why }); if (u.side === 'foe') { S.kills++; if (S.mine && !S.over) { if (has(S, 'breath') && (S.gotB || 0) < 3) { S.gotB = (S.gotB || 0) + 1; S.breath++; emit(S, { t: 'gain', k: 'breath' }); } if (has(S, 'hand') && (S.gotC || 0) < 3) { S.gotC = (S.gotC || 0) + 1; S.owe = (S.owe || 0) + 1; } } } if (u === S.me) S.over = 'lost'; else if (u.boss) S.over = 'won'; else won(S); } return l;
  };
  const strike = (S, src, t, d, o = {}) => {
    if (!t || t.hp <= 0 || S.over) return; let [v, sd] = amount(S, src, t, d, o.from); if (src.side === 'foe' && t.side === 'foe' && has(S, 'triple')) v *= 3;  const g = Math.min(t.g, v); emit(S, { t: 'hit', id: t.id, by: src.id, d: v, g, back: sd < 0, shell: sd > 0, ty: o.ty }); lose(S, t, v, 'hit'); if (t === S.me) S.by = src.n; if (t === S.me && g && src.side === 'foe' && src.hp > 0 && has(S, 'spike') && !S.over) { emit(S, { t: 'tick', id: src.id, k: 'spike', d: g }); lose(S, src, g, 'spike'); }
    for (const k in o.fx || {}) give(S, t, k, o.fx[k]);
    if (t.st.shock && o.card && !S.over) { const n = t.st.shock; delete t.st.shock; for (const e of foes(S).filter(e => e !== t && gap(e, t) <= 2).sort((a, b) => gap(a, t) - gap(b, t)).slice(0, n)) { emit(S, { t: 'jump', a: t.id, b: e.id }); emit(S, { t: 'hit', id: e.id, by: src.id, d: v, g: Math.min(e.g, v), ty: 'light' }); lose(S, e, v, 'hit'); } }
  };
  const give = (S, u, k, n) => { if (u.hp <= 0 || !n) return; if (k === 'guard' && S.mine) n = Math.round(n * RULE.gk); if (k === 'guard') { u.g += n; return emit(S, { t: 'guard', id: u.id, n }); } if (k === 'chill' && u.st.burn) { delete u.st.burn; } if (k === 'chill' && u.boss) n = Math.min(n, 2 - (u.st.chill || 0)); if (n <= 0) return; u.st[k] = (u.st[k] || 0) + n; emit(S, { t: 'st', id: u.id, k, n }); };
  const burnsHere = (S, u) => { if (u.side === 'foe' && cellsOf(u).some(p => S.fire[key(...p)])) catches(S, u); }, catches = (S, u) => give(S, u, 'burn', u.st.burn ? 1 : 2); // fire on the ground: 2 Burn, or 1 more if it already burns
  // one square further: guard is lost, a bleeder bleeds, fire catches
  const shift = (S, u, y, c, how) => { const y0 = u.y, c0 = u.c; if (u === S.me) { S.moved = 1; const m = S.merc; if (m && m.hp > 0 && m.y === y && m.c === c) { m.y = y0; m.c = c0; emit(S, { t: 'move', id: 'merc', y: y0, c: c0, how: 'swap' }); } } u.y = y; u.c = c; emit(S, { t: 'move', id: u.id, y, c, how }); if (u.g && !(u === S.me && has(S, 'carry') && (how === 'walk' || how === 'blink'))) { u.g = 0; emit(S, { t: 'drop', id: u.id }); } if (u === S.me && has(S, 'torch') && how === 'walk') light(S, [[y0, c0]]); if (u.st.bleed) { const v = u.st.bleed; emit(S, { t: 'tick', id: u.id, k: 'bleed', d: v }); lose(S, u, v, 'bleed'); } if (u.hp > 0) burnsHere(S, u); };
  const push = (S, u, [a, b], n) => { for (let i = 0; i < n && u.hp > 0 && !S.over; i++) { if (u.s === 2) return emit(S, { t: 'stuck', id: u.id }); const y = u.y + a, c = u.c + b, w = on(y, c) && at(S, y, c);
    if (on(y, c) && wet(S, y, c) && !w) { if (!u.big && u.side === 'foe') { emit(S, { t: 'drown', id: u.id, y, c }); u.y = y; u.c = c; return lose(S, u, 999, 'deep'); } emit(S, { t: 'tick', id: u.id, k: 'deep', d: RULE.deep }); return lose(S, u, RULE.deep, 'deep'); }
    if (wall(S, y, c) || w) { emit(S, { t: 'bump', id: u.id, y: u.y + a / 2, c: u.c + b / 2, d: has(S, 'slam') ? 10 : RULE.bump }); const B_ = has(S, 'slam') ? 10 : RULE.bump; lose(S, u, B_, 'bump'); if (w && w.side === 'foe' && !S.over) { emit(S, { t: 'tick', id: w.id, k: 'bump', d: B_ }); lose(S, w, B_, 'bump'); } return; } shift(S, u, y, c, 'push'); } };
  const drag = (S, u, to, n) => { for (let i = 0; i < n && u.hp > 0 && gapTo(u, to.y, to.c) > 1; i++) { if (u.s === 2) return; const a = Math.sign(to.y - u.y), b = Math.sign(to.c - u.c), y = u.y + a, c = u.c + (a ? 0 : b); if (at(S, y, c) || wall(S, y, c)) return; if (wet(S, y, c)) return push(S, u, [a, a ? 0 : b], 1); shift(S, u, y, c, 'drag'); } };
  const line = (S, y, c, [a, b], n, stop) => { const o = []; for (let i = 1; i <= n; i++) { const p = [y + a * i, c + b * i]; if (wall(S, ...p)) break; o.push(p); if (stop && at(S, ...p)) break; } return o; };
  const front = (y, c, [a, b]) => a ? [[y + a, c - 1], [y + a, c], [y + a, c + 1]] : [[y - 1, c + b], [y, c + b], [y + 1, c + b]];
  const box = (y, c, r) => { const o = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (on(y + a, c + b)) o.push([y + a, c + b]); return o; };
  const bodies = (S, L, not) => [...new Set(L.map(p => at(S, ...p)).filter(u => u && u !== not))];

  // ---------- cards ----------
  // aim: self | dir (one of four ways) | near (somebody next to you) | far:n (a square) | foe:n (a monster) | step:n
  const hitAll = (S, L, d, o) => { const t = bodies(S, L).filter(u => u.side === 'foe'); for (const e of t) strike(S, S.me, e, d, { card: 1, from: [S.me.y, S.me.c], ...o }); return t; }, light = (S, L, n = 2) => { for (const p of L) if (on(...p) && !wall(S, ...p) && !wet(S, ...p)) { S.fire[key(...p)] = Math.max(S.fire[key(...p)] || 0, n); const u = at(S, ...p); if (u && u.side === 'foe') { S.lit = S.lit || {}; if (!S.lit[u.id]) { S.lit[u.id] = 1; catches(S, u); } } } S.lit = null; emit(S, { t: 'fire' }); };
  const CARDS = {
    // the Tallyman
    sweep: { n: 'Flensing Sweep', s: '3 squares in front: 6, and 3 Bleed.', cost: 1, ty: 'hit', art: 'reapersarc', aim: 'dir', cells: (S, y, c, d) => front(S.me.y, S.me.c, d), d: 'Hit three squares in front for 6 and leave 3 Bleed.', v: 6, go: (S, y, c, d) => { emit(S, { t: 'swing', id: 'me', dir: d }); hitAll(S, front(S.me.y, S.me.c, d), 6, { fx: { bleed: 3 }, ty: 'phys' }); } },
    hook: { n: 'Boathook', s: 'First in a line: 4, and drag it to you.', cost: 1, ty: 'hit', art: 'boathook', aim: 'dir', len: 5, cells: (S, y, c, d) => line(S, S.me.y, S.me.c, d, 5, 1), d: 'Hit the first body in a line for 4 and drag it to you.', v: 4, go: (S, y, c, d) => { if (has(S, 'drag')) { const L = line(S, S.me.y, S.me.c, d, 5), T = bodies(S, L).filter(u => u.side === 'foe'), q = L[L.length - 1]; emit(S, { t: 'shot', by: 'me', y: q[0], c: q[1], ty: 'phys' }); for (const u of T) { strike(S, S.me, u, 4, { card: 1, from: [S.me.y, S.me.c], ty: 'phys' }); if (u.hp > 0 && !S.over) drag(S, u, S.me, 5); } return; } const L = line(S, S.me.y, S.me.c, d, 5, 1), p = L[L.length - 1], u = p && at(S, ...p); emit(S, { t: 'shot', by: 'me', y: p ? p[0] : S.me.y, c: p ? p[1] : S.me.c, ty: 'phys' }); if (u && u.side === 'foe') { strike(S, S.me, u, 4, { card: 1, from: [S.me.y, S.me.c], ty: 'phys' }); if (u.hp > 0) drag(S, u, S.me, 5); } } },
    stand: { n: 'Stand Fast', s: '11 Guard.', cost: 1, ty: 'guard', art: 'ironskin', aim: 'self', d: 'Gain 11 Guard.', v: 11, go: S => give(S, S.me, 'guard', 11) },
    shoulder: { n: 'Shoulder', s: 'Next to you: 3, and shove 2 squares.', cost: 1, ty: 'move', art: 'undertow', aim: 'near', d: 'Hit one next to you for 3 and shove it 2 squares.', v: 3, go: (S, y, c) => { const e = at(S, y, c); emit(S, { t: 'swing', id: 'me', at: [y, c] }); const dir = way(S.me, e); strike(S, S.me, e, 3, { card: 1, from: [S.me.y, S.me.c], ty: 'phys' }); push(S, e, dir, 2); } },
    count: { n: 'Keep the Count', s: 'Next to you: as much as your Guard.', cost: 1, ty: 'hit', art: 'bloodletting', aim: 'near', d: 'Hit one next to you for as much as your Guard. You keep the Guard.', v: S => S.me.g, go: (S, y, c) => { emit(S, { t: 'swing', id: 'me', at: [y, c] }); const g = S.me.g; for (const e of has(S, 'all') ? foes(S).filter(e => gap(e, S.me) <= 1) : [at(S, y, c)]) strike(S, S.me, e, g, { card: 1, from: [S.me.y, S.me.c], ty: 'phys' }); } },
    lastcall: { n: 'Last Call', s: 'Weaken all within 2. 1 Might each, 3 at most.', cost: 1, ty: 'set', art: 'warhorn', aim: 'self', d: 'Every monster within 2 squares is Weakened. Gain 1 Might for each, 3 at most.', cells: S => box(S.me.y, S.me.c, 2), go: S => { const L = foes(S).filter(e => gap(e, S.me) <= 2); emit(S, { t: 'ring', id: 'me', r: 2 }); for (const e of L) give(S, e, 'weak', 1); give(S, S.me, 'might', Math.min(3, L.length)); } },
    stride: { n: 'Long Stride', s: 'Move up to 2. Draw a card.', cost: 0, ty: 'move', art: 'slipstream', aim: 'step:2', d: 'Move up to 2 squares. Draw a card.', go: (S, y, c) => { stroll(S, S.me, y, c, 2); draw(S, 1); } },
    quake: { n: 'Gravequake', s: 'All next to you: 9, and shove.', cost: 2, ty: 'hit', art: 'gravequake', aim: 'self', cells: S => box(S.me.y, S.me.c, 1), d: 'Hit everything next to you for 9 and shove it a square.', v: 9, go: S => { emit(S, { t: 'boom', y: S.me.y, c: S.me.c, r: 1, ty: 'phys' }); const L = hitAll(S, box(S.me.y, S.me.c, 1), 9, { ty: 'phys' }); for (const e of L) if (e.hp > 0) push(S, e, way(S.me, e), 1); } },
    open: { n: 'Open the Book', s: 'Next to you: 4, and double its Bleed.', cost: 1, ty: 'set', art: 'bonecyclone', aim: 'near', d: 'Hit one next to you for 4 and double its Bleed.', v: 4, go: (S, y, c) => { const e = at(S, y, c); emit(S, { t: 'swing', id: 'me', at: [y, c] }); strike(S, S.me, e, 4, { card: 1, from: [S.me.y, S.me.c], ty: 'phys' }); give(S, e, 'bleed', e.st.bleed || 0); } },
    root: { n: 'Dig In', s: '4 Guard each turn you hold your square.', cost: 1, ty: 'set', art: 'zeal', aim: 'self', once: 1, d: 'For this fight, gain 4 Guard at the start of each turn if you held your square.', go: S => { S.pw.root = (S.pw.root || 0) + 4; emit(S, { t: 'ring', id: 'me', r: 1 }); } },
    seawall: { n: 'Sea Wall', s: '25 Guard.', cost: 2, ty: 'guard', art: 'bastion', aim: 'self', d: 'Gain 25 Guard.', v: 25, go: S => give(S, S.me, 'guard', 25) },
    // the Wrecklight
    lob: { n: 'Emberlob', s: 'A square within 3: 5, and leave fire.', cost: 1, ty: 'hit', art: 'emberlob', aim: 'far:3', d: 'Hit a square up to 3 away for 5 and leave fire on it.', v: 5, cells: (S, y, c) => [[y, c]], go: (S, y, c) => { emit(S, { t: 'lob', by: 'me', y, c, ty: 'fire' }); hitAll(S, [[y, c]], 5, { ty: 'fire' }); light(S, [[y, c]]); } },
    runfire: { n: 'Running Fire', s: '4 squares in a line: 3, and leave fire.', cost: 1, ty: 'hit', art: 'fuse', aim: 'dir', len: 4, cells: (S, y, c, d) => line(S, S.me.y, S.me.c, d, 4), d: 'Hit 4 squares in a line for 3 and set them on fire.', v: 3, go: (S, y, c, d) => { const L = line(S, S.me.y, S.me.c, d, 4); emit(S, { t: 'run', L }); hitAll(S, L, 3, { ty: 'fire' }); light(S, L); } },
    shutter: { n: 'Shutter the Lamp', s: '10 Guard.', cost: 1, ty: 'guard', art: 'cinderherald', aim: 'self', d: 'Gain 10 Guard.', v: 10, go: S => give(S, S.me, 'guard', 10) },
    false_: { n: 'False Light', s: 'Monsters near it walk 2 squares to it.', cost: 1, ty: 'move', art: 'packcall', aim: 'far:4', d: 'Every monster within 3 of the square walks up to 2 squares towards it. Blows aimed ahead move with them.', cells: (S, y, c) => box(y, c, 3), go: (S, y, c) => { emit(S, { t: 'lamp', y, c }); for (const e of foes(S).filter(e => gapTo(e, y, c) <= 3 && e.s !== 2).sort((a, b) => gapTo(a, y, c) - gapTo(b, y, c))) for (let i = 0; i < 2 && e.hp > 0 && !S.over; i++) { const g0 = Math.abs(e.y - y) + Math.abs(e.c - c); let b = null, bv = g0; for (const [a, d] of DIR) { const v = Math.abs(e.y + a - y) + Math.abs(e.c + d - c); if (v < bv && fits(S, e, e.y + a, e.c + d)) { bv = v; b = [a, d]; } } if (!b) break; e.f = b; shift(S, e, e.y + b[0], e.c + b[1], 'lured'); } } },
    boats: { n: 'Burn the Boats', s: 'All burning: twice their Burn, at once.', cost: 2, ty: 'hit', art: 'cindernova', aim: 'self', d: 'Everything burning takes its Burn twice over at once. Then the Burn goes out.', cells: S => foes(S).filter(e => e.st.burn).flatMap(cellsOf), go: S => { for (const e of foes(S)) if (e.st.burn && !S.over) { const v = e.st.burn * 2, by = has(S, 'finish') ? foes(S).filter(x => x !== e && gap(x, e) <= 1) : []; delete e.st.burn; emit(S, { t: 'boom', y: mid(e)[0], c: mid(e)[1], r: 0, ty: 'fire' }); emit(S, { t: 'tick', id: e.id, k: 'burn', d: v }); lose(S, e, v, 'burn'); for (const x of by) if (x.hp > 0 && !S.over) { emit(S, { t: 'tick', id: x.id, k: 'burn', d: Math.round(v / 2) }); lose(S, x, Math.round(v / 2), 'burn'); } } } },
    smoke: { n: 'Wet Smoke', s: 'Weaken a group. 4 Guard.', cost: 1, ty: 'guard', art: 'thunderhead', aim: 'far:3', d: 'Weaken everything within a square of the target for 2 turns. Gain 4 Guard.', cells: (S, y, c) => box(y, c, 1), go: (S, y, c) => { emit(S, { t: 'boom', y, c, r: 1, ty: 'smoke' }); for (const e of bodies(S, box(y, c, 1))) if (e.side === 'foe') give(S, e, 'weak', 2); give(S, S.me, 'guard', 4); } },
    slip: { n: 'Leave It Lit', s: 'Move up to 2. Leave fire behind.', cost: 0, ty: 'move', art: 'slipstream', aim: 'step:2', d: 'Move up to 2 squares and leave fire where you stood.', go: (S, y, c) => { const p = [S.me.y, S.me.c]; stroll(S, S.me, y, c, 2); light(S, [p]); } },
    stoke: { n: 'Stoke', s: 'Double its Burn. Draw a card.', cost: 1, ty: 'set', art: 'detonate', aim: 'foe:4', d: "Double a monster's Burn. Draw a card.", ok: (S, e) => e.st.burn, go: (S, y, c) => { const e = at(S, y, c); give(S, e, 'burn', e.st.burn || 0); draw(S, 1); } },
    warm: { n: 'Warm Hands', s: '3 Guard a turn for each one burning.', cost: 1, ty: 'set', art: 'zeal', aim: 'self', once: 1, d: 'For this fight, gain 3 Guard at the end of your turn for each burning monster.', go: S => { S.pw.warm = (S.pw.warm || 0) + 3; emit(S, { t: 'ring', id: 'me', r: 1 }); } },
    barrel: { n: 'Tar Barrel', s: 'First in a line: 4, 2 Exposed, shove 2.', cost: 1, ty: 'move', art: 'tar', aim: 'dir', len: 5, cells: (S, y, c, d) => line(S, S.me.y, S.me.c, d, 5, 1), d: 'Rolls into the first body in a line: 4 damage, 2 Exposed, and shoves it 2 squares.', v: 4, go: (S, y, c, d) => { const L = line(S, S.me.y, S.me.c, d, 5, 1), p = L[L.length - 1], u = p && at(S, ...p); emit(S, { t: 'shot', by: 'me', y: p ? p[0] : S.me.y, c: p ? p[1] : S.me.c, ty: 'tar' }); if (u && u.side === 'foe') { strike(S, S.me, u, 4, { card: 1, from: [S.me.y, S.me.c], fx: { exposed: 2 }, ty: 'phys' }); push(S, u, d, 2); } } },
    // found by anybody
    rime: { n: 'Rime Harpoon', s: 'Within 4: 5, and 2 Chill.', cost: 1, ty: 'hit', art: 'glacierspike', aim: 'foe:4', d: 'Hit a monster up to 4 away for 5 and leave 2 Chill.', v: 5, go: (S, y, c) => { emit(S, { t: 'shot', by: 'me', y, c, ty: 'cold' }); strike(S, S.me, at(S, y, c), 5, { card: 1, from: [S.me.y, S.me.c], fx: { chill: 2 }, ty: 'cold' }); } },
    bottle: { n: 'Bottled Storm', s: 'Within 4: 2 Shock.', cost: 0, ty: 'set', art: 'railshot', aim: 'foe:4', d: 'Leave 2 Shock on a monster up to 4 away.', go: (S, y, c) => { emit(S, { t: 'shot', by: 'me', y, c, ty: 'light' }); give(S, at(S, y, c), 'shock', 2); } },
    murk: { n: 'Murkbloom', s: 'A group: 4 Poison each.', cost: 1, ty: 'hit', art: 'plaguebloom', aim: 'far:3', d: 'Leave 4 Poison on everything within a square of the target.', cells: (S, y, c) => box(y, c, 1), go: (S, y, c) => { emit(S, { t: 'boom', y, c, r: 1, ty: 'void' }); for (const e of bodies(S, box(y, c, 1))) if (e.side === 'foe') give(S, e, 'poison', 4); } },
    callin: { n: 'Call It In', s: 'All its Poison at once.', cost: 1, ty: 'hit', art: 'callin', aim: 'foe:4', d: 'A monster takes all the damage its Poison has left, at once.', ok: (S, e) => e.st.poison, go: (S, y, c) => { const e = at(S, y, c), p = e.st.poison || 0, v = p * (p + 1) / 2; delete e.st.poison; emit(S, { t: 'boom', y, c, r: 0, ty: 'void' }); emit(S, { t: 'tick', id: e.id, k: 'poison', d: v }); lose(S, e, v, 'poison'); } },
    turn: { n: 'Turncoat', s: 'It strikes another monster this turn.', cost: 1, ty: 'move', art: 'malice', aim: 'foe:4', d: 'A monster up to 4 away goes for the nearest other monster this turn, not for you. A boss, or one alone, is Weakened and Exposed for 2 turns instead.', ok: (S, e) => !e.fool, go: (S, y, c) => { const e = at(S, y, c); if (e.boss || foes(S).length < 2 || !e.int || !e.int.go) { give(S, e, 'weak', 2); return give(S, e, 'exposed', 2); } e.fool = 1; emit(S, { t: 'ring', id: e.id, r: 1 }); } },
    eye: { n: 'Evil Eye', s: 'Exposed for 3 turns.', cost: 1, ty: 'set', art: 'hex', aim: 'foe:5', d: 'A monster is Exposed for 3 turns.', go: (S, y, c) => { emit(S, { t: 'ring', id: at(S, y, c).id, r: 1 }); give(S, at(S, y, c), 'exposed', 3); } },
    behind: { n: 'Round the Back', s: 'Come up behind one. Draw a card.', cost: 1, ty: 'move', art: 'roundback', aim: 'foe:4', d: 'Come up behind a monster up to 4 away. Draw a card.', ok: (S, e) => !!backOf(S, e), go: (S, y, c) => { const p = backOf(S, at(S, y, c)); if (p) shift(S, S.me, ...p, 'blink'); draw(S, 1); } },
  };
  for (const k in CARDS) CARDS[k].id = k;
  const backOf = (S, e) => { const [a, b] = e.f, L = e.s === 2 ? cellsOf(e).map(p => [p[0] - a, p[1] - b]).filter(p => !cellsOf(e).some(q => q[0] === p[0] && q[1] === p[1])) : [[e.y - a, e.c - b]]; return L.find(p => on(...p) && fits(S, S.me, ...p)); };
  const way = (a, e) => { const [y, c] = mid(e), dy = y - a.y, dc = c - a.c; return Math.abs(dy) >= Math.abs(dc) ? [Math.sign(dy), 0] : [0, Math.sign(dc)]; };
  const CLASSES = {
    reaver: { n: 'Tallyman', art: 'h_reaver', hp: 58, d: 'Holds his ground, hooks them in and bleeds them as they move.', deck: ['sweep', 'sweep', 'sweep', 'hook', 'hook', 'stand', 'stand', 'stand', 'shoulder', 'count', 'lastcall', 'stride'], pool: ['quake', 'open', 'root', 'seawall'] },
    pyre: { n: 'Wrecklight', art: 'h_pyre', hp: 48, d: 'Lights the ground, lures them through it, and lets the fire grow.', deck: ['lob', 'lob', 'lob', 'runfire', 'runfire', 'shutter', 'shutter', 'shutter', 'false_', 'boats', 'smoke', 'slip'], pool: ['stoke', 'warm', 'barrel', 'boats'] },
  }, ANY = ['rime', 'bottle', 'murk', 'callin', 'eye', 'behind', 'turn'];

  // ---------- what can be done with a card, as a list of aims: the square tapped, and the squares it touches ----------
  const cost = (S, k) => CARDS[k.id].cost;
  const aims = (S, k) => {
    const K = CARDS[k.id], [m, n] = K.aim.split(':'), me = S.me, o = []; if (cost(S, k) > S.breath) return o;
    if (m === 'self') return [{ y: me.y, c: me.c, self: 1, cells: K.cells ? K.cells(S) : [[me.y, me.c]] }];
    if (m === 'dir') { for (const d of DIR) { const L = K.cells(S, 0, 0, d).filter(p => on(...p)); if (L.length && (!wall(S, me.y + d[0], me.c + d[1]) || K.id === 'sweep')) for (const p of L) o.push({ y: p[0], c: p[1], dir: d, cells: L }); } return o; }
    if (m === 'step') { for (const p of Object.values(walks(S, me, +n))) if (p.n) o.push({ y: p.y, c: p.c, cells: [[p.y, p.c]], step: 1 }); return o; }
    if (m === 'far') { for (let y = 0; y < H; y++) for (let c = 0; c < W; c++) if (gapTo(me, y, c) <= +n && !wall(S, y, c) && !(y === me.y && c === me.c)) o.push({ y, c, cells: K.cells(S, y, c) }); return o; }
    for (const e of foes(S)) if (gap(e, me) <= (m === 'near' ? 1 : +n) && (!K.ok || K.ok(S, e))) for (const p of cellsOf(e)) o.push({ y: p[0], c: p[1], cells: cellsOf(e) }); return o;
  };
  // two ways can share a square (the corner of a sweep): the one that does more is meant
  const aimAt = (S, i, y, c) => { const L = aims(S, S.hand[i]).filter(a => a.y === y && a.c === c); if (L.length < 2) return L[0]; const v = a => { const r = look(S, i, a); return r.reduce((s, x) => s + (x.side === 'foe' ? x.d : 0), 0); }; return L.sort((a, b) => v(b) - v(a))[0]; };
  const guardUp = (S, n) => { if (has(S, 'share') && S.merc && S.merc.hp > 0 && n > 0) give(S, S.merc, 'guard', n); if (has(S, 'order') && !S.over) mercHit(S); };
  const play = (S, i, a) => { const k = S.hand[i], K = CARDS[k.id]; if (S.over || !a || cost(S, k) > S.breath) return false; S.breath -= cost(S, k); S.hand.splice(i, 1); S.spent[K.ty] = (S.spent[K.ty] || 0) + Math.max(.5, cost(S, k)); emit(S, { t: 'card', id: k.id }); if (!K.once) S.disc.push(k); if (S.keep === k.u) S.keep = 0; const h = S.hand.length; S.mine = 1; const g0 = S.me.g; K.go(S, a.y, a.c, a.dir); if (K.ty === 'guard' && !S.over) guardUp(S, S.me.g - g0); S.mine = 0; if (S.owe && !S.over) { const n = S.owe; S.owe = 0; draw(S, n); } return true; };
  // the same card on a copy: who loses what
  const look = (S, i, a) => { const N = copy(S); N.ev = null; play(N, i, a); return diff(S, N); };
  const diff = (S, N) => { const o = []; for (const u of [S.me, S.merc, ...S.foes]) { if (!u || u.hp <= 0) continue; const v = u.id === 'me' ? N.me : u.id === 'merc' ? N.merc : N.foes.find(e => e.id === u.id); const d = u.hp - Math.max(0, v ? v.hp : 0), st = {}; if (v) for (const k in WORDS) { const n = k === 'guard' ? v.g - u.g : (v.st[k] || 0) - (u.st[k] || 0); if (n) st[k] = n; } if (d || Object.keys(st).length || v && (v.y !== u.y || v.c !== u.c)) o.push({ id: u.id, side: u.side, d, dead: !v || v.hp <= 0, st, y: v?.y, c: v?.c }); } return o; };

  // ---------- your own feet ----------
  const stroll = (S, u, y, c, n) => { const p = walks(S, u, n)[key(y, c)]; if (!p) return false; for (const q of p.path) { if (u.hp <= 0 || S.over) break; shift(S, u, ...q, 'walk'); } return true; };
  const steps = S => { const o = {}; for (const [k, p] of Object.entries(walks(S, S.me, S.free + S.breath))) if (p.n) o[k] = { ...p, cost: Math.max(0, p.n - S.free) }; return o; };
  const step = (S, y, c) => { const p = steps(S)[key(y, c)]; if (!p || S.over) return false; S.free = Math.max(0, S.free - p.n); S.breath -= p.cost; S.spent.move = (S.spent.move || 0) + p.cost; S.walked += p.n; stroll(S, S.me, y, c, p.n); return true; };
  const draw = (S, n) => { for (let i = 0; i < n && S.hand.length < 8; i++) { if (!S.draw.length) { S.draw = mix(S, S.disc); S.disc = []; } if (!S.draw.length) return; const k = S.draw.pop(); S.hand.push(k); emit(S, { t: 'draw', u: k.u }); } S.drew = (S.drew || 0) + n; };

  // ---------- what a blow covers ----------
  const blowCells = (S, e) => {
    const b = e.int; if (!b) return []; const [a, d] = e.f, K = b.k; if (e.s === 2 && (K === 'claw' || K === 'broad')) { const L = cellsOf(e).map(p => [p[0] + a * 2, p[1] + d * 2]).filter(p => !cellsOf(e).some(q => q[0] === p[0] && q[1] === p[1])), o = []; const own = cellsOf(e).filter(p => !cellsOf(e).some(q => q[0] === p[0] + a && q[1] === p[1] + d)); for (const p of own) for (let i = 1; i <= (K === 'claw' ? 2 : 7); i++) { const q = [p[0] + a * i, p[1] + d * i]; if (wall(S, ...q)) break; o.push(q); } return o; }
    if (K === 'jab') return line(S, e.y, e.c, e.f, 1); if (K === 'lunge') return line(S, e.y, e.c, e.f, 2); if (K === 'arc') return front(e.y, e.c, e.f).filter(p => !wall(S, ...p)); if (K === 'shot') return line(S, e.y, e.c, e.f, 7, 1);
    if (!b.at) return []; const [y, c] = b.at; if (K === 'cross') return [[y, c], ...DIR.map(([p, q]) => [y + p, c + q])].filter(p => !wall(S, ...p)); if (K === 'net' || K === 'slam') return box(y, c, 1).filter(p => !wall(S, ...p)); if (K === 'drop') return [[y, c]]; return [];
  };
  // every threatened square: what lands there, and when
  const soften = S => { const N = copy(S); mercAct(N); return N; }; // the field once the hired hand has acted, for figures that must agree with End turn
  const danger = S => { const o = {}; for (const e of foes(S)) { if (!e.int || !e.int.d || e.int.go || froze(e)) continue; for (const p of blowCells(S, e)) { const k = key(...p), q = o[k] = o[k] || { d: 0, soon: 0, by: [] }; const t = at(S, ...p); if (e.int.n > 1) { const w = e.st.weak || 0, x = S.me.st.exposed || 0; e.st.weak = Math.max(0, w - 1); S.me.st.exposed = Math.max(0, x - 1); q.soon += amount(S, e, S.me, e.int.d)[0]; e.st.weak = w; S.me.st.exposed = x; if (!w) delete e.st.weak; if (!x) delete S.me.st.exposed; /* what is on them now has worn off by then */ } else q.d += amount(S, e, t && t.side === 'us' ? t : S.me, e.int.d)[0]; q.by.push(e.id); } } return o; }, froze = e => (e.st.chill || 0) >= RULE.freeze;

  // ---------- monsters ----------
  const prey = (S, e) => { if (e.fool) { const L = foes(S).filter(x => x !== e).sort((a, b) => gap(e, a) - gap(e, b)); if (L.length) return L[0]; } const L = [S.me]; if (S.merc && S.merc.hp > 0) { if (S.merc.k === 'bram' && gap(e, S.merc) <= 1) return S.merc; L.push(S.merc); } return L.sort((a, b) => gap(e, a) + (a.id === 'me' ? -1.5 : 0) - gap(e, b) - (b.id === 'me' ? -1.5 : 0))[0]; };
  const flood = (S, t) => { const o = {}, q = cellsOf(t).map(p => { o[key(...p)] = 0; return p; }); while (q.length) { const [y, c] = q.shift(); for (const [a, b] of DIR) { const p = [y + a, c + b], k = key(...p); if (wall(S, ...p) || wet(S, ...p) || k in o) continue; o[k] = o[key(y, c)] + 1; q.push(p); } } return o; };
  const reaim = (S, e) => { const t = prey(S, e), AB = ['cross', 'net', 'slam', 'drop']; if (AB.includes(e.int.k)) e.int.at = [t.y, t.c]; else e.f = way({ y: mid(e)[0], c: mid(e)[1] }, { ...t, s: 1 }); if (!e.f[0] && !e.f[1]) e.f = [1, 0]; };
  const GROUND = ['cross', 'net', 'slam', 'drop'], FREE = [...GROUND, 'light', 'shell'];
  // what it means to do next
  const next = (S, e) => { const D = FOES[e.k], b = D.loop ? D.loop[e.turn % D.loop.length] : D.alt && e.turn % 2 ? D.alt : D.blow; if (D.loop && e.turn && e.turn % D.loop.length === 0) give(S, e, 'might', 3); e.turn++; e.int = { n: 1, ...b }; if (b.d) e.int.d = Math.max(1, Math.round(b.d * S.md)); emit(S, { t: 'plan', id: e.id }); };
  const aimed = (S, e) => { if (e.hp > 0 && GROUND.includes(e.int.k)) { const t = prey(S, e); e.int.at = [t.y, t.c]; } };
  // walks to the best square for that and turns the right way
  const approach = (S, e) => {
    const b = e.int, t = prey(S, e), mv = Math.max(0, e.mv - (e.st.chill || 0)), R = Object.values(walks(S, e, mv)), F = flood(S, t), y0 = e.y, c0 = e.c, f0 = e.f, abs = FREE.includes(b.k); let best = null;
    for (const p of R) { e.y = p.y; e.c = p.c; for (const f of abs ? [way({ y: mid(e)[0], c: mid(e)[1] }, { ...t, s: 1 })] : DIR) { e.f = f[0] || f[1] ? f : [1, 0]; let v = p.n * .3 + p.path.filter(q => S.fire[key(...q)]).length * 1.5 + (e.st.bleed || 0) * p.n * .1; const g = gap(e, t);
      if (abs) v += e.boss ? 0 : Math.abs(g - 3) * 1.2; else { const L = blowCells(S, e), hit = L.some(q => q[0] === t.y && q[1] === t.c); v += hit ? -20 : (F[key(p.y, p.c)] ?? 30) * 1.1 + (side(e, t.y, t.c) > 0 ? -.5 : 0); if (hit) v += bodies(S, L, e).filter(u => u.side === 'foe' && u !== t).length * 3; if (b.k === 'shot') v += g < 2 ? 2 : 0; } if (!best || v < best.v - 1e-9) best = { v, p, f: e.f }; } }
    e.y = y0; e.c = c0; e.f = f0; for (const q of best.p.path) { if (e.hp <= 0 || S.over) return; e.f = [q[0] - e.y, q[1] - e.c]; shift(S, e, ...q, 'walk'); } if (e.hp > 0) { e.f = best.f; emit(S, { t: 'turnto', id: e.id }); }
  };
  const land = (S, e) => {
    const b = e.int; if (!b) return; if (b.k === 'light') { const t = foes(S).filter(x => x !== e).sort((a, q) => (a.st.might || 0) - (q.st.might || 0) || q.max - a.max)[0]; if (t) { emit(S, { t: 'beam', a: e.id, b: t.id }); give(S, t, 'might', b.might); } return; }
    if (b.k === 'shell') { give(S, e, 'guard', b.guard); const spots = [[1, 0], [1, 6], [0, 1], [0, 5], [2, 0], [2, 6]]; let n = b.call; for (const [y, c] of spots) { if (!n || foes(S).length > 3) break; if (at(S, y, c) || wall(S, y, c) || wet(S, y, c)) continue; const h = foe(S, 'husk', y, c); h.hp = h.max = Math.round(10 * S.mh); S.foes.push(h); emit(S, { t: 'spawn', id: h.id }); next(S, h); h.new = 1; n--; } return; }
    const L = blowCells(S, e); if (b.go && !bodies(S, L, e).some(u => u.side === 'us' || e.fool)) { S.kept = (S.kept || 0) + 1; return emit(S, { t: 'short', id: e.id }); } emit(S, { t: 'blow', id: e.id, k: b.k, L, d: b.d }); let any = 0; for (const u of bodies(S, L, e)) { if (S.over) return; const own = u.side === 'foe'; strike(S, e, u, b.d, { fx: own ? null : b.fx, ty: 'phys', foe: 1 }); if (own) S.own++; any = 1; if (b.pull && u.hp > 0 && u.side === 'us' && !S.over) { const g0 = [u.y, u.c]; drag(S, u, e, b.pull); } } if (!any) { emit(S, { t: 'miss', id: e.id }); S.missed++; } if (b.run) for (let i = 0; i < 5 && e.hp > 0 && !S.over && fits(S, e, e.y + e.f[0], e.c + e.f[1]); i++) shift(S, e, e.y + e.f[0], e.c + e.f[1], 'walk');
  };
  const foe = (S, k, y, c) => { const D0 = FOES[k], D = { ...D0, hp: Math.max(1, Math.round(D0.hp * S.mh)) }; return { id: 'e' + ++S.eid, side: 'foe', k, n: D.n, art: D.art, y, c, s: D.s || 1, hp: D.hp, max: D.hp, g: 0, st: {}, f: [1, 0], mv: D.mv, big: D.big, boss: D.boss, shell: D.shell, turn: 0, int: null }; };

  // ---------- the mercenary: acts by herself when you end the turn, and shows it first. One order a turn ----------
  const mstat = (S, k) => (MERCS[S.merc.k][k] || 0) + S.merc.gear.reduce((a, g) => a + (GEAR[g].m[k] || 0), 0), mfx = S => { const o = {}; for (const g of S.merc.gear) for (const k in GEAR[g].m.on || {}) o[k] = (o[k] || 0) + GEAR[g].m.on[k]; return o; };
  const mercPlan = S => {
    const m = S.merc; if (!m || m.hp <= 0 || S.over || !foes(S).length) return null; const near = MERCS[m.k].reach === 'near', D = danger(S), want = S.order?.id && foes(S).find(e => e.id === S.order.id), y0 = m.y, c0 = m.c; let best = null, R = Object.values(walks(S, m, Math.max(0, mstat(S, 'mv') - (m.st.chill || 0)))); if (S.order && !S.order.id) R = R.filter(p => p.y === S.order.y && p.c === S.order.c); if (!R.length) R = [{ y: m.y, c: m.c, n: 0, path: [] }];
    const T = want || foes(S).sort((a, b) => gap(a, S.me) - gap(b, S.me) || a.hp - b.hp)[0]; for (const p of R) { m.y = p.y; m.c = p.c; const reach = near ? foes(S).filter(e => gap(e, m) <= 1) : DIR.map(d => { const L = line(S, p.y, p.c, d, 7, 1), q = L[L.length - 1], u = q && at(S, ...q); return u && u.side === 'foe' ? u : null; }).filter(Boolean); let t = null, tv = -9; for (const e of reach) { const v = (e === want ? 50 : 0) + (e.hp + e.g <= mstat(S, 'atk') ? 4 : 0) + (e === T ? 2 : 0) + (side(e, p.y, p.c) < 0 ? 1.5 : side(e, p.y, p.c) > 0 && e.shell ? -3 : 0); if (v > tv) { tv = v; t = e; } }
      const red = D[key(p.y, p.c)]?.d || 0, v = (t ? 10 + tv : 0) - p.n * .25 - (near ? red * .12 : red * 1.2) - gap(T, m) * (near ? .8 : .1) - (near ? 0 : t && gap(t, m) < 2 ? 2 : 0); if (!best || v > best.v + 1e-9) best = { v, y: p.y, c: p.c, path: p.path, id: t?.id || null }; } m.y = y0; m.c = c0; return best;
  };
  // a strike from where they stand, at the best one in reach
  const mercHit = S => { const m = S.merc; if (!m || m.hp <= 0 || S.over) return; const near = MERCS[m.k].reach === 'near', L = near ? foes(S).filter(e => gap(e, m) <= 1) : DIR.map(d => { const l = line(S, m.y, m.c, d, 7, 1), q = l[l.length - 1], u = q && at(S, ...q); return u && u.side === 'foe' ? u : null; }).filter(Boolean); const t = L.sort((a, b) => a.hp - b.hp)[0]; if (t) mercBlow(S, t); };
  const mercBlow = (S, t) => { const m = S.merc, from = [m.y, m.c], dir = way(m, t), near = MERCS[m.k].reach === 'near'; m.f = dir; emit(S, near ? { t: 'swing', id: 'merc', at: [t.y, t.c] } : { t: 'shot', by: 'merc', y: mid(t)[0], c: mid(t)[1], ty: 'phys' }); strike(S, m, t, mstat(S, 'atk'), { from, fx: mfx(S), card: 1, ty: 'phys' }); if (m.gear.some(g => GEAR[g].m.fire)) light(S, [[t.y, t.c]]); const n = mstat(S, 'push'); if (t.hp > 0 && n && !S.over) n > 0 ? push(S, t, dir, n) : drag(S, t, m, -n); };
  const mercAct = S => {
    const m = S.merc, p = mercPlan(S); if (!p) return; for (const q of p.path) { if (m.hp <= 0) return; shift(S, m, ...q, 'walk'); } const t = S.foes.find(e => e.id === p.id && e.hp > 0); if (t) mercBlow(S, t);
    if (has(S, 'twice') && !S.over) mercHit(S); if (S.over) return; give(S, m, 'guard', mstat(S, 'guard')); const sh = mstat(S, 'share'); if (sh && gap(m, S.me) <= 1) give(S, S.me, 'guard', sh);
  };

  // ---------- turns ----------
  const fade = (u, L) => { for (const k of L) if (u.st[k]) { u.st[k]--; if (u.st[k] <= 0) delete u.st[k]; } }, tick = (S, u) => { for (const k of ['burn', 'poison']) if (u.st[k] && u.hp > 0 && !S.over) { const v = u.st[k]; if (k === 'burn' && u.side === 'foe' && has(S, 'fuse')) { u.st.burn += 4; if (u.st.burn >= u.hp) { emit(S, { t: 'boom', y: mid(u)[0], c: mid(u)[1], r: 0, ty: 'fire' }); emit(S, { t: 'tick', id: u.id, k: 'burn', d: u.hp }); lose(S, u, u.hp, 'burn'); } continue; } emit(S, { t: 'tick', id: u.id, k, d: v }); lose(S, u, v, k); u.st[k] += k === 'burn' ? 1 : -1; if (u.st[k] <= 0) delete u.st[k]; } };
  const start = S => { S.turn++; S.breath = RULE.breath + (S.up ? 1 : 0) + (S.held ? RULE.stood : 0); S.free = Math.max(0, 1 - (S.me.st.chill || 0)); S.order = null; S.moved = 0; S.walked = 0; for (const u of [S.me, S.merc]) if (u && u.hp > 0) { if (!(u === S.me && has(S, 'keep') && S.held)) u.g = Math.floor(u.g * RULE.keepGuard); fade(u, ['chill']); } if (S.held && S.pw.root) give(S, S.me, 'guard', S.pw.root); S.gotB = S.gotC = S.owe = 0; draw(S, RULE.draw + (S.up ? 1 : 0)); S.drew = 0; emit(S, { t: 'turn', n: S.turn }); };
  // those on their way: named by turn, and the squares they will come up on are settled a turn before
  const arrive = S => { if (!foes(S).length && S.waves.length) S.waves[0].t = Math.min(S.waves[0].t, S.turn); for (const w of S.waves.filter(w => w.t <= S.turn)) for (const x of w.L) { let p = !at(S, ...x.p) ? x.p : null; if (!p) for (const q of box(...x.p, 2)) if (!p && !at(S, ...q) && !wall(S, ...q) && !wet(S, ...q)) p = q; if (!p) continue; const e = foe(S, x.k, ...p); S.foes.push(e); next(S, e); const t = prey(S, e); e.f = way({ y: e.y, c: e.c }, { ...t, s: 1 }); if (!e.f[0] && !e.f[1]) e.f = [1, 0]; aimed(S, e); emit(S, { t: 'spawn', id: e.id }); } S.waves = S.waves.filter(w => w.t > S.turn); };
  const coming = S => S.waves.filter(w => w.t <= S.turn + 0 || w.t === S.turn).flatMap(w => w.L);
  const end = S => {
    if (S.over) return; const kept = S.hand.find(k => k.u === S.keep) || S.hand.slice().sort((a, b) => cost(S, b) - cost(S, a))[0]; S.disc.push(...S.hand.filter(k => k !== kept)); S.hand = kept ? [kept] : []; S.keep = 0; S.left += S.breath;
    if (S.pw.warm) give(S, S.me, 'guard', S.pw.warm * foes(S).filter(e => e.st.burn).length); mercAct(S); if (S.over) return done(S); S.held = !S.moved; S.holds += S.held ? 1 : 0; emit(S, { t: 'theirs' });
    for (const e of [...S.foes]) { if (e.hp <= 0 || S.over) continue; if (e.new) { e.new = 0; continue; } e.g = Math.floor(e.g * RULE.keepGuard); if (froze(e)) { emit(S, { t: 'frozen', id: e.id }); delete e.st.chill; if (e.int?.n > 1) e.int.n = 2; } else if (e.int && e.int.n > 1) { e.int.n--; reaim(S, e); emit(S, { t: 'wind', id: e.id }); } else if (e.int?.go) { approach(S, e); if (S.over) break; if (e.hp > 0) land(S, e); if (S.over) break; if (e.hp > 0) { next(S, e); if (!e.int.go) reaim(S, e); } } else { land(S, e); if (S.over) break; if (e.hp > 0) { next(S, e); if (!e.int.go) { approach(S, e); if (e.hp > 0) reaim(S, e); } } } if (S.over) break; if (e.hp > 0) { burnsHere(S, e); tick(S, e); fade(e, has(S, 'blood') ? ['chill', 'exposed', 'weak'] : ['bleed', 'chill', 'exposed', 'weak']); e.fool = 0; } }
    if (S.over) return done(S); for (const u of [S.me, S.merc]) if (u && u.hp > 0) { tick(S, u); fade(u, ['bleed', 'exposed', 'weak']); } if (has(S, 'catch')) { const L = foes(S).filter(e => e.st.burn).map(e => [e, e.st.burn]); for (const [e, n] of L) for (const x of foes(S)) if (x !== e && gap(x, e) <= 1 && (x.st.burn || 0) < n) { give(S, x, 'burn', n - (x.st.burn || 0)); } } arrive(S); if (S.turn >= 8 && !foes(S).some(e => e.boss)) { emit(S, { t: 'tide' }); for (const e of foes(S)) give(S, e, 'might', 1); } for (const k in S.fire) if (--S.fire[k] <= 0) delete S.fire[k]; emit(S, { t: 'fire' }); if (S.over) return done(S); start(S);
  }, done = S => emit(S, { t: 'over', how: S.over });
  // what ending the turn now would do, on a copy
  const ahead = S => { const N = copy(S); N.ev = []; end(N); let mine = 1; const hits = []; for (const e of N.ev) { if (e.t === 'theirs') mine = 0; if (e.t === 'hit' && !mine) hits.push({ by: e.by, id: e.id, d: e.d, g: e.g }); if (e.t === 'draw' || e.t === 'turn') break; } return { hits, foes: N.foes, all: diff(S, N), me: S.me.hp - Math.max(0, N.me.hp), dead: N.me.hp <= 0, merc: S.merc && S.merc.hp > 0 ? S.merc.hp - Math.max(0, N.merc.hp) : 0, won: N.over === 'won' }; };

  // ---------- a run: three fights and a boss, with something found after each ----------
  const run = (cls, merc, seed, hard) => ({ v: 2, cls, merc, seed, hard: hard ? 1 : 0, at: 0, hp: CLASSES[cls].hp, max: CLASSES[cls].hp, deck: [...CLASSES[cls].deck], gear: [], stones: [], fights: FRESH, stats: [] });
  // somebody who has everything already: one fight on old ground, then deep water
  const runBuild = (id, seed, hard) => { const b = BUILDS[id]; return { v: 2, build: id, cls: b.cls, merc: b.merc, seed, hard: hard ? 1 : 0, at: 0, hp: b.hp, max: b.hp, deck: [...b.deck], gear: [...b.gear], stones: [...b.stones], fights: DONE, stats: [] }; };
  // how strong the monsters are here: life, blows
  const water = R => { const h = R.hard ? [1.25, 1.3] : [1, 1]; const [a, b] = R.build ? R.at ? [1.9, 1.5] : [.8, .75] : [[.9, .85], [1, 1], [1.1, 1.05], [1.15, 1.1], [1.1, 1.05]][R.at]; return [a * h[0] * RULE.life, b * h[1] * RULE.blow]; };
  const place = (R, S, type) => {
    const L = LAYS[type], pick = a => a[Math.floor(rnd(S) * a.length)]; for (let go = 0; go < 60; go++) { S.rock = []; S.deep = []; const nr = type === 'crowd' ? 1 + Math.floor(rnd(S) * 2) : 2 + Math.floor(rnd(S) * 3), nd = type === 'boss' ? 2 : Math.floor(rnd(S) * 4), me = [type === 'boss' ? 4 : 3 + Math.floor(rnd(S) * 2), 2 + Math.floor(rnd(S) * 3)]; while (S.rock.length < nr) { const k = key(1 + Math.floor(rnd(S) * 4), Math.floor(rnd(S) * W)); if (!S.rock.includes(k)) S.rock.push(k); } for (let i = 0, y = Math.floor(rnd(S) * 5), c = rnd(S) < .5 ? 0 : W - 1; i < nd; i++) { const k = key(Math.min(H - 1, y + i), c); if (!S.rock.includes(k) && !S.deep.includes(k)) S.deep.push(k); }
      const mc = me[1] + (rnd(S) < .5 ? -1 : 1), merc = [Math.min(H - 1, me[0] + 1), Math.max(0, Math.min(W - 1, mc))], bad = p => wall(S, ...p) || wet(S, ...p); if (bad(me) || bad(merc)) continue; if (type === 'boss' && [0, 1, 2].some(y => [2, 3, 4].some(c => bad([y, c])))) continue; S.me.y = me[0]; S.me.c = me[1]; S.merc.y = merc[0]; S.merc.c = merc[1]; const F = flood(S, { y: me[0], c: me[1], s: 1 }); let free = 0; for (let y = 0; y < H; y++) for (let c = 0; c < W; c++) if (!bad([y, c])) free++; if (Object.keys(F).length < free) continue; break; }
    const edge = () => mix(S, [...Array(W).keys()].flatMap(c => [[0, c], [1, c]]).filter(p => !wall(S, ...p) && !wet(S, ...p) && !at(S, ...p) && Math.abs(p[0] - S.me.y) + Math.abs(p[1] - S.me.c) > 2)); S.foes = []; for (const k of pick(L.sets)) { if (k === 'barnabas') { S.foes.push(foe(S, k, 0, 2)); continue; } const E = edge(), E2 = E.filter(p => !S.foes.some(f => f.c === p[1])); S.foes.push(foe(S, k, ...(E2[0] || E[0] || [0, 0]))); }
    S.waves = (L.waves || []).map(([t, ...ks]) => { const E = edge(); return { t, L: ks.map((k, i) => ({ k, p: E[i] || [0, i] })) }; }); S.name = pick(L.n); S.bio = pick(L.bio); S.type = type;
  };
  const begin = (R, seed) => { const M = MERCS[R.merc], w = water(R), S = { hard: R.hard || 0, mh: w[0], md: w[1], r: Object.fromEntries((R.stones || []).map(k => [k, 1])), seed: (seed ?? R.seed) + R.at * 977 | 0, eid: 0, at: R.at, turn: 0, over: null, ev: null, kills: 0, own: 0, missed: 0, left: 0, holds: 0, spent: {}, pw: {}, order: null, keep: 0, fire: {}, waves: [], foes: [], rock: [], deep: [], draw: [], disc: [], hand: [], breath: 0, free: 1, walked: 0, held: 0 };
    S.me = { id: 'me', side: 'us', k: R.cls, n: CLASSES[R.cls].n, art: CLASSES[R.cls].art, y: 4, c: 3, s: 1, hp: R.hp, max: R.max, g: 0, st: {}, f: [-1, 0] }; S.merc = { id: 'merc', side: 'us', k: R.merc, n: M.n, art: M.art, y: 5, c: 2, s: 1, hp: M.hp, max: M.hp, g: 0, st: {}, f: [-1, 0], gear: [...R.gear] };
    if (R.build) S.up = 1; if (R.build) S.merc.hp = S.merc.max = Math.round(M.hp * 1.6); place(R, S, R.fights[R.at]); if (FOIL[R.build] && (S.type === 'mix' || S.type === 'heavy') && !S.foes.some(e => e.k === FOIL[R.build])) { const o = S.foes.findIndex(e => !e.big); if (o >= 0) S.foes[o] = foe(S, FOIL[R.build], S.foes[o].y, S.foes[o].c); } let u = 0; S.draw = mix(S, R.deck.map(id => ({ id, u: ++u }))); for (const e of S.foes) { next(S, e); const t = prey(S, e); e.f = way({ y: mid(e)[0], c: mid(e)[1] }, { ...t, s: 1 }); aimed(S, e); } S.ev = []; start(S); return S; };
  // after a fight: always a stone, and by turns a card or something for the hired hand
  const finds = R => { const S = { seed: R.seed * 31 + R.at * 71 | 0 }, own = k => R.deck.filter(c => c === k).length, a = mix(S, CLASSES[R.cls].pool.filter(c => own(c) < 2)), b = mix(S, ANY.filter(c => own(c) < 2 && (c !== 'callin' || own('murk')))), st = mix(S, Object.keys(STONES).filter(k => !R.stones.includes(k) && (!STONES[k].for || STONES[k].for === R.cls))), mine = st.filter(k => STONES[k].for), any = st.filter(k => !STONES[k].for), odd = R.at % 2;     return { stones: [mine[0], any[0], mine[1] || any[1]].filter(Boolean), cards: odd ? [] : [a[0], b[0], a[1] || b[1]].filter(Boolean), gear: odd ? mix(S, Object.keys(GEAR).filter(g => !R.gear.includes(g) && !R.gear.some(o => GEAR[o].slot === GEAR[g].slot) && (!GEAR[g].for || GEAR[g].for === R.merc))).slice(0, 2) : [] }; };
  const after = (R, S) => { R.hp = Math.min(R.max, S.me.hp + RULE.heal); R.stats.push({ n: S.name, turns: S.turn, hurt: S.hurt || 0, spent: S.spent, holds: S.holds, own: S.own, kills: S.kills }); R.at++; };
  return { W, H, DIR, RULE, WORDS, FOES, MERCS, GEAR, STONES, BUILDS, LAYS, has, coming, runBuild, prey, CARDS, CLASSES, ANY, key, on, copy, cellsOf, mid, all, foes, at, wall, wet, gap, side, walks, steps, step, aims, aimAt, play, look, diff, cost, blowCells, danger, froze, mercPlan, mstat, end, ahead, soften, run, begin, finds, after };
})();
if (typeof module !== 'undefined') module.exports = BR;
