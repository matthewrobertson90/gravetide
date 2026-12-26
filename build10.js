'use strict';
// GRAVETIDE 10: who you are. Items, the tree, levels, what falls, what it costs, and the K that a fight is given. No screen.
// Four amounts: life, strike, guard, craft. Everything else a character has is a rule (RULES), a changed card (PATCH) or a rig (RIGS).
if (typeof module !== 'undefined') Object.assign(globalThis, require('./shore10.js'));
const GEAR = (() => {
  const X = {}, G = T10.grow;
  const AM = X.AM = { strike: { n: 'Strike', d: 'what your cards hit for' }, guard: { n: 'Guard', d: 'how much Guard you gain' }, craft: { n: 'Craft', d: 'your Burn, Poison and Bleed' }, life: { n: 'Life', d: 'your life' } };
  // what one amount is worth on a piece of tier t: share w of everything somebody at that tier should have found. Life counts six times over
  const full = X.full = t => 10 * (Math.pow(G, t - 1) - 1) + 2.2, amt = X.amt = (k, w, t, roll = 1) => Math.max(1, Math.round(full(t) * w * (k === 'life' ? 6 : 1) * roll));
  // slot: [name, main amounts with their shares]
  const SLOT = X.SLOT = { weapon: ['Weapon'], off: ['Off hand'], helm: ['Helm'], chest: ['Coat'], gloves: ['Gloves'], boots: ['Boots'], belt: ['Belt'], amulet: ['Amulet'], ring1: ['Ring'], ring2: ['Ring'] }, KIND = X.KIND = s => s.startsWith('ring') ? 'ring' : s;
  // the bases there are pictures of. [name, kind, picture, amounts]. Never taken out or put in another order
  const BASE = X.BASE = [
    ['Grave Axe', 'weapon', 'axe', { strike: .45 }], ['Tidecutter', 'weapon', 'sword', { strike: .36, guard: .09 }], ['Longbow', 'weapon', 'bow', { strike: .45 }], ['Driftwood Wand', 'weapon', 'wand', { strike: .3, craft: .15 }], ['Drowned Staff', 'weapon', 'staff', { strike: .25, craft: .2 }], ['Bone Sceptre', 'weapon', 'sceptre', { strike: .35, life: .1 }], ['Rot Knife', 'weapon', 'dagger', { strike: .32, craft: .13 }],
    ['Kite Shield', 'off', 'shield', { guard: .35 }], ['Tide Focus', 'off', 'orb', { craft: .3 }], ['Quiver', 'off', 'quiver', { strike: .28 }], ['Grave Idol', 'off', 'idol', { life: .3 }],
    ['Iron Helm', 'helm', 'helm', { life: .2, guard: .12 }], ['Hood', 'helm', 'hood', { life: .2, craft: .12 }], ['Circlet', 'helm', 'crown', { life: .2, strike: .1 }],
    ['Plate', 'chest', 'plate', { life: .25, guard: .28 }], ['Leathers', 'chest', 'leather', { life: .4, guard: .1 }], ['Robe', 'chest', 'robe', { life: .3, craft: .18 }],
    ['Gauntlets', 'gloves', 'b17', { strike: .14, guard: .08 }], ['Wraps', 'gloves', 'b18', { craft: .2 }], ['Grips', 'gloves', 'b19', { strike: .2 }],
    ['Greaves', 'boots', 'b20', { guard: .2 }], ['Slippers', 'boots', 'b21', { life: .2 }], ['Treads', 'boots', 'b22', { strike: .1, life: .1 }],
    ['Chain Belt', 'belt', 'b23', { life: .15, guard: .1 }], ['Vial Sash', 'belt', 'b24', { life: .25 }],
    ['Coral Amulet', 'amulet', 'b25', { strike: .18 }], ['Pearl Amulet', 'amulet', 'b26', { guard: .2 }], ['Tooth Amulet', 'amulet', 'b27', { craft: .24 }],
    ['Cinder Ring', 'ring', 'b28', { craft: .16 }], ['Rime Ring', 'ring', 'b29', { guard: .14 }], ['Storm Ring', 'ring', 'b30', { strike: .14 }], ['Murk Ring', 'ring', 'b31', { life: .16 }],
  ];
  // the hired hand's own: three pieces. They come from the shores
  const HBASE = X.HBASE = [['Boarding Axe', 'hweapon', 'axe', { strike: .55 }], ['Boat Pistol', 'hweapon', 'wand', { strike: .55 }], ['Oilskin', 'hcoat', 'leather', { life: .55 }], ['Cork Jacket', 'hcoat', 'plate', { life: .35, guard: .3 }], ['Lucky Bone', 'hcharm', 'b27', { strike: .15, life: .15 }], ['Button Ring', 'hcharm', 'b30', { guard: .3 }]];
  // lines a hired hand's piece can carry
  const HLINE = X.HLINE = { hbleed: { d: 'What they hit takes 2 Bleed.', on: { bleed: 2 } }, hburn: { d: 'What they hit takes 2 Burn.', on: { burn: 2 } }, hchill: { d: 'What they hit takes 1 Chill.', on: { chill: 1 } }, hshock: { d: 'What they hit takes 1 Shock.', on: { shock: 1 } }, hweak: { d: 'What they hit is Weakened.', on: { weak: 1 } }, hexp: { d: 'What they hit is Exposed until your next turn ends.', on: { exposed: 1 } }, hboot: { d: 'They walk 1 square further.', mv: 1 }, hpush: { d: 'They shove what they hit a square further.', push: 1 } };

  // ---------- lines on found items ----------
  // a word: what your first card each turn leaves, or what a fight begins with. a rule: a card that lands differently
  const word = (k, n, nm) => ({ kind: 'word', d: `Your first hit each turn also leaves {${n}${k}} ${WORDS[k].n}.`, w: [k, n], nm });
  const LINE = X.LINE = {
    wbleed: word('bleed', 2, 'Barbed'), wburn: word('burn', 2, 'Warm'), wpoison: word('poison', 2, 'Rank'), wchill: word('chill', 1, 'Rimed'), wshock: word('shock', 1, 'Humming'), wweak: word('weak', 1, 'Heavy'), wexp: word('exposed', 1, 'Bright'),
    wopen: { kind: 'word', d: 'You begin a fight with {6guard} Guard.', r: 'i_open', nm: 'Ready' }, wrage: { kind: 'word', d: 'You begin a fight with {1strike} Might.', r: 'i_rage', nm: 'Loud' }, wtea: { kind: 'word', d: 'You heal {2life} when a pack is beaten.', r: 'i_tea', nm: 'Kind' }, wflask: { kind: 'word', d: 'Your flasks heal half as much again.', flask: .15, nm: 'Deep' },
  };
  Object.assign(RULES, { i_open: { on: 'fight', do: [['guard', 6]] }, i_rage: { on: 'fight', do: [['might', 1]] }, i_tea: { on: 'packdown', do: [['heal', 2]] } });
  // a card changed by a line. m works on the card before its rigs. x: worth it only with this
  const P = (card, d, m, nm) => ({ kind: 'rule', card, d, m, nm });
  const PATCH = X.PATCH = {
    p_sweep1: P('sweep', 'Flensing Sweep hits everyone next to you, all the way round.', c => { c.aim = 'self'; c.area = 'ring'; c.rad = 1; c.tx = 'Hit everyone next to you for {v}. {bleed} Bleed.'; }, 'Wide'), p_sweep2: P('sweep', 'Flensing Sweep leaves twice the Bleed and hits for half.', c => { c.v = 4; c.fx.bleed = 6; }, 'Red'), p_sweep3: P('sweep', 'Flensing Sweep also shoves a square.', c => { c.push = 1; }, 'Rough'),
    p_stand1: P('stand', 'Stand Fast also shoves everyone next to you a square.', c => { c.area = 'ring'; c.rad = 1; c.push = 1; c.tx = '{g} Guard. Shove everyone next to you {push}.'; }, 'Broad'), p_stand2: P('stand', 'Stand Fast gives 3 Guard less and draws a card.', c => { c.guard -= 3; c.draw = 1; c.tx = '{g} Guard. Draw a card.'; }, 'Patient'), p_stand3: P('stand', 'Stand Fast costs nothing and gives half.', c => { c.cost = 0; c.guard = 5; }, 'Easy'),
    p_hook1: P('hook', 'What Boathook drags is Exposed for a turn.', c => { c.fx = { exposed: 1 }; c.tx = 'First in a line of {len}: {v}, Exposed, and drag it to you.'; }, 'Bright'), p_hook2: P('hook', 'Boathook takes everybody in its line.', c => { c.stop = 0; c.tx = 'Everyone in a line of {len}: {v}, and drag them to you.'; }, 'Long'), p_hook3: P('hook', 'Boathook costs nothing and hits for half.', c => { c.cost = 0; c.v = 2; }, 'Light'),
    p_count1: P('count', 'Keep the Count hits everyone next to you.', c => { c.aim = 'self'; c.area = 'ring'; c.rad = 1; c.tx = 'Hit everyone next to you for as much as your Guard ({v}). You keep the Guard.'; }, 'Open'), p_count2: P('count', 'Keep the Count also leaves 3 Bleed.', c => { c.fx = { bleed: 3 }; }, 'Inked'), p_count3: P('count', 'Keep the Count reaches 3 squares.', c => { c.aim = 'foe'; c.rng = 3; c.tx = 'Hit one within 3 for as much as your Guard ({v}). You keep the Guard.'; }, 'Far'),
    p_shoulder1: P('shoulder', 'Shoulder shoves 3 squares further.', c => { c.push += 3; }, 'Heaving'), p_shoulder2: P('shoulder', 'Shoulder draws a card.', c => { c.draw = 1; c.tx += ' Draw a card.'; }, 'Quick'), p_shoulder3: P('shoulder', 'Shoulder costs nothing and does no damage.', c => { c.cost = 0; c.v = 0; c.tx = 'Shove one next to you {push}.'; }, 'Idle'),
    p_last1: P('lastcall', 'Last Call also leaves them Exposed.', c => { c.fx.exposed = 1; c.tx = 'Everyone within {rad} is Weakened and Exposed. {mp} Might for each, 3 of them at most.'; }, 'Brazen'), p_last2: P('lastcall', 'Last Call reaches 2 squares further and counts up to 5.', c => { c.rad += 2; c.mightMax = 5; c.tx = c.tx.replace('3 of', '5 of'); }, 'Ringing'),
    p_open1: P('open', 'Open the Book first leaves 4 Bleed.', c => { c.fx = { bleed: 4 }; c.tx = 'Hit one next to you for {v}. {bleed} Bleed, then double it.'; }, 'Fresh'), p_open2: P('open', 'Open the Book takes in the squares either side.', c => { c.area = 'front1'; c.tx = 'Hit 3 squares beside you for {v} and double their Bleed.'; }, 'Double'),
    p_quake1: P('quake', 'Gravequake costs 1 and hits for half.', c => { c.cost = 1; c.v = 5; }, 'Restless'), p_quake2: P('quake', 'Gravequake reaches a square further.', c => { c.rad = 2; c.tx = 'Hit everyone within 2 for {v} and shove them {push}.'; }, 'Deep'), p_quake3: P('quake', 'Gravequake shoves 2 further.', c => { c.push += 2; }, 'Shuddering'),
    p_wall1: P('seawall', 'Sea Wall costs 1 and gives 13.', c => { c.cost = 1; c.guard = 13; }, 'Low'), p_wall2: P('seawall', 'Sea Wall also hits everyone next to you for 6.', c => { c.area = 'ring'; c.rad = 1; c.v = 6; c.tx = '{g} Guard. Hit everyone next to you for {v}.'; }, 'Toothed'),
    p_stride: P('stride', 'Long Stride goes 2 squares further.', c => { c.rng += 2; }, 'Striding'), p_rime: P('rime', 'Rime Harpoon goes on through and hits everyone round its target.', c => { c.area = 'spot'; c.rad = 1; c.tx = 'Hit one within {rng} and everyone round it for {v}. {chill} Chill.'; }, 'Splitting'), p_eye: P('eye', 'Evil Eye also draws a card.', c => { c.draw = 1; c.tx += ' Draw a card.'; }, 'Knowing'), p_turn: P('turn', 'Turncoat costs nothing.', c => { c.cost = 0; }, 'Sly'), p_volley: P('volley', 'Split Volley hits 2 more.', c => { c.most += 2; }, 'Full'), p_whistle: P('whistle', 'Whistle costs nothing.', c => { c.cost = 0; }, 'Shrill'), p_ledge: P('ledge', 'Mind the Edge costs nothing.', c => { c.cost = 0; }, 'Steep'), p_brace: P('brace', 'Put Your Back In also hits for 4.', c => { c.v = 4; c.tx = 'Hit the 3 squares in front for {v}, shove them {push}. {g} Guard.'; }, 'Stout'), p_digin: P('digin', 'Dig In costs nothing.', c => { c.cost = 0; }, 'Rooted'),
  };
  // ---------- Named items. [name, base, tier, rules, card changes, the line, whose]. The number is the picture and never changes ----------
  const NAMED = X.NAMED = {}, N_ = (i, n, b, t, r, p, say, cls, d) => { NAMED[i] = { i, n, b: BASE.findIndex(x => x[0] === b), t, r, p, say, cls, d }; };
  X.name = N_;
  N_(3, 'Flensing Hook', 'Grave Axe', 1, { bshove: 2 }, 0, 'From the smokehouse. It still smells of ham.', 'reaver');
  N_(9, 'The Shut Door', 'Kite Shield', 1, { gheld: 1, iblock: 1 }, 0, 'It was the door of the harbour lock-up.');
  N_(15, 'The Unlit Lantern', 'Iron Helm', 1, { lastrope: 1 }, 0, "A watchman's helmet, with a bracket for a lamp.");
  N_(17, 'Home by Supper', 'Plate', 1, { vone: 1, vflask: 1 }, 0, 'Mrs Lantry kept it by the door for her husband.');
  N_(23, 'Wake Runners', 'Treads', 1, { stairs: 1 }, 0, "Josiah Grist's waders, cut down and resoled.");
  N_(25, 'Room for More', 'Vial Sash', 1, { vextra: 2 }, 0, 'Bess Tarrant wore it behind the bar.');
  N_(21, 'Red Ledger', 'Gauntlets', 3, { bguard: 1, bdraw: 1 }, 0, 'A moneylender wore these to collect his debts.', 'reaver');
  N_(2, "Widow's Reel", 'Longbow', 3, {}, { volley: c => { c.most += 3; c.cost = 0; } }, 'Dorcas Vine strung it for her third husband.', 0, 'Split Volley costs nothing and hits 3 more.');
  N_(13, 'What She Said', 'Circlet', 4, { cfirst: 1, ckill: 1 }, 0, 'Ansa Crewe wore it on her wedding day.');
  N_(64, 'Tow Rope', 'Chain Belt', 4, { yface: 1, yguard: 1 }, { hook: c => { c.stop = 0; } }, 'It has pulled in two boats and a bishop.', 'reaver', 'Boathook takes everybody in its line.');
  N_(63, 'The Harbour Wall', 'Kite Shield', 6, { keep: 1, gsharp: 1 }, 0, 'Somebody has kept a piece of it. Nobody has asked why.', 'reaver');
  N_(41, 'Compound Interest', 'Kite Shield', 6, { blood: 1, bspread: 1 }, 0, 'It is only a book, but it stops a knife.', 'reaver');
  N_(37, 'Lone Oar', 'Grave Axe', 6, { slam: 1, yring: 1 }, 0, 'There were two. The other one is still out there.');
  N_(48, 'Bloodglass Plate', 'Plate', 8, { spike: 1, mhurt: 1 }, 0, 'It cuts whoever hits it, and whoever wears it, and it is very beautiful.');
  N_(22, 'Second Hand', 'Grips', 8, { first: 1 }, 0, "Big Colm's work gloves, bought from a stall.");
  N_(7, 'Two Shores', 'Grave Axe', 9, { yfar: 1, wbehind: 1 }, { sweep: c => { c.area = 'horse'; } }, 'Used to cut the last bridge when the water rose.', 'reaver', 'Flensing Sweep also hits the squares either side of you.');
  N_(50, 'Final Argument', 'Gauntlets', 9, { gsharp: 1, loud: 1 }, 0, 'It ended most of them.');
  N_(29, 'Not Out', 'Coral Amulet', 10, { vclean: 1, gblock: 1 }, 0, 'Verity Rue wore it to mix the strong medicines.');
  N_(24, 'Stillstep', 'Slippers', 10, { bheld: 1, mheld: 1 }, 0, 'The night nurses wore these at the sick house.');
  N_(46, 'Emptied Vessel', 'Robe', 11, { keep2: 1, cempty: 1 }, 0, 'There was somebody in it.');
  N_(33, 'Slow River', 'Rime Ring', 11, { shatter: 1 }, 0, 'It has not got to the sea yet.');
  N_(30, 'Band of the Second Tide', 'Storm Ring', 12, { cthird: 1, cfour: 1 }, 0, 'Engraved with the times of both high tides.');
  N_(16, 'Coat of Several', 'Leathers', 12, { second: 1, hguard: 1 }, 0, 'Mr Pym the tailor cut it from six old coats.');
  N_(38, 'The Splintered King', 'Bone Sceptre', 13, { triple: 1, lown: 1 }, 0, 'Everybody wanted a piece of him.');
  N_(28, 'The Hollow Pearl', 'Pearl Amulet', 14, { fourth: 1 }, 0, 'Silas Oake brought it up on his last dive.');
  N_(55, 'Sea Wall Seal', 'Rime Ring', 14, { gdraw: 1, gblock: 1 }, { seawall: c => { c.cost = 1; } }, 'It was pressed into the wet mortar.', 'reaver', 'Sea Wall costs 1.');
  // the nine Kept: what somebody plays a hundred maps for
  const KEPT_ = X.KEPT_ = [
    { n: "The Harbourmaster's Chain", b: 23, r: { spike: 1, keep: 1, gblock: 1 } }, { n: "Everybody's Coat", b: 15, r: { second: 1, mhired: 1, hguard: 1 } }, { n: 'What the Rope Was Holding', b: 25, r: { fourth: 1, save: 1 } }, { n: 'The Unposted Letter', b: 13, r: { keep2: 1, ckill: 1, cfirst: 1 } }, { n: 'Hands That Let Go', b: 19, r: { slam: 1, yfar: 1, ydraw: 1 } },
    { n: 'Shoes by the Door', b: 22, r: { stairs: 1, carry: 1, wback: 1 } }, { n: 'Two of a Kind', b: 30, r: { first: 1, bfree: 1 } }, { n: 'The Harbour Bell', b: 7, r: { loud: 1, mkill: 1, mstart: 1 } }, { n: "Somebody's Heart", b: 31, r: { vone: 1, vkill: 2, lastrope: 1 } }];

  // ---------- an item ----------
  // { id, b (base), t (tier), r: 2 Found 3 Named 4 Kept, roll, x: [[amount, share]] (its extra amounts), l: [line ids], u or kp, h: 1 for a hired hand's }
  const rn = X.rng = () => typeof rng === 'function' ? rng() : Math.random(), ra = a => a[Math.floor(rn() * a.length)]; let uid = 0; const nid = () => Date.now().toString(36) + (uid++).toString(36) + Math.floor(rn() * 1e6).toString(36);
  const forCls = (cls, id) => { const c = CARDS[PATCH[id].card]; return !c.cls ? c.no !== cls : c.cls === cls; };
  X.linePool = (cls, kind, not = []) => kind === 'word' ? Object.keys(LINE).filter(k => !not.includes(k)) : Object.keys(PATCH).filter(k => !not.includes(k) && forCls(cls, k));
  X.found = (cls, t, o = {}) => { const h = o.h, B = h ? HBASE : BASE, kinds = [...new Set(B.map(b => b[1]))], k = o.kind || ra([...kinds, ...(h ? [] : ['ring'])]), b = B.indexOf(ra(B.filter(q => q[1] === k))), it = { id: nid(), b, t, r: 2, roll: .88 + rn() * .24, x: [], l: [] }; if (h) { it.h = 1; if (t >= 2 && rn() < .5 + t * .03) it.l.push(ra(Object.keys(HLINE))); return it; }
    if (rn() < .75) it.x.push([ra(Object.keys(AM)), .07 + rn() * .05]); if (t >= 2 && rn() < .55) it.l.push(ra(X.linePool(cls, 'word'))); if (t >= 4) it.l.push(ra(X.linePool(cls, 'rule'))); return it; };
  X.named = (i, t) => ({ id: nid(), b: NAMED[i].b, t: Math.max(t, NAMED[i].t), r: 3, roll: 1 + rn() * .1, x: [], l: [], u: i }); X.kept = (i, t) => ({ id: nid(), b: KEPT_[i].b, t, r: 4, roll: 1.12, x: [], l: [], kp: i });
  const baseOf = X.baseOf = it => (it.h ? HBASE : BASE)[it.b]; X.kind = it => baseOf(it)[1];
  X.amounts = it => { const o = {}, m = baseOf(it)[3]; for (const k in m) o[k] = (o[k] || 0) + amt(k, m[k], it.t, it.roll); for (const [k, w] of it.x || []) o[k] = (o[k] || 0) + amt(k, w, it.t); return o; };
  X.itemName = it => it.kp != null ? KEPT_[it.kp].n : it.u != null ? NAMED[it.u].n : [(it.l || []).map(k => (PATCH[k] || LINE[k])?.nm).filter(Boolean).pop(), baseOf(it)[0]].filter(Boolean).join(' ');
  // what a line says, with this character's figures. s: the amounts it would be worn with
  const lineText = X.lineText = (k, s) => { const L = LINE[k] || PATCH[k] || HLINE[k]; return L ? L.d.replace(/\{(\d+)(\w+)\}/g, (_, n, w) => { const st = { bleed: 'craft', burn: 'craft', poison: 'craft', guard: 'guard', strike: 'strike', life: 'life' }[w]; return st && s ? Math.max(1, Math.round(n * (st === 'life' ? s.life / T10.life : s[st] / 10))) : n; }) : ''; };
  X.rulesOf = it => it.kp != null ? KEPT_[it.kp].r : it.u != null ? NAMED[it.u].r : {};
  X.lines = (it, s) => { const x = (k, n) => k ? k === 'life' ? Math.round(n * s.life / T10.life) : Math.round(n * s[k] / 10) : n, o = (it.l || []).map(k => lineText(k, s)); const R = X.rulesOf(it); for (const k in R) o.push(ruleText(k, x)); if (it.u != null && NAMED[it.u].d) o.push(NAMED[it.u].d); return o; };

  // ---------- the tree: 15 places, one great stone in the middle of each, six stones and six small ones round it ----------
  // node: { id, k: small | stone | great | start, x, y, adj, w (place), r (rule) or a (amount) }
  const TREE_ = X.TREE = []; X.START = {};
  const SMALL = X.SMALL = { strike: 1, guard: 1, craft: 1, life: 6 };
  (() => {
    const add = o => { o.id = TREE_.length; o.adj = []; TREE_.push(o); return o; }, tie = (a, b) => { if (!a.adj.includes(b.id)) { a.adj.push(b.id); b.adj.push(a.id); } }, W = Object.fromEntries(WARDS.map(w => [w.id, w]));
    const IN = ['wall', 'kiln', 'spire', 'stairs', 'parish'], CLS = { wall: 'reaver', kiln: 'pyre', spire: 'storm', stairs: 'stalker', parish: 'binder' }, OUT = ['ice', 'yard', 'bell', 'lamp', 'gate', 'count', 'winch', 'marsh', 'infirm', 'ledger'], ring = {}, KS = ['strike', 'guard', 'craft', 'life'];
    const lay = (id, cx, cy, a0) => { const w = W[id], L = []; w.x = cx; w.y = cy; for (let i = 0; i < 12; i++) { const a = a0 + i * Math.PI / 6, st = i % 2; L.push(add({ k: st ? 'stone' : 'small', w: id, x: Math.round(cx + Math.cos(a) * 150), y: Math.round(cy + Math.sin(a) * 150), ...(st ? { r: w.r[1 + (i - 1) / 2] } : { a: i % 4 ? KS[(KS.indexOf(w.s) + 1 + i / 2) % 4] : w.s }) })); } L.forEach((n, i) => tie(n, L[(i + 1) % 12])); const g = add({ k: 'great', w: id, x: cx, y: cy, r: w.r[0] }); for (const i of [3, 9]) { const n = L[i], s = add({ k: 'small', w: id, x: Math.round((n.x + cx) / 2), y: Math.round((n.y + cy) / 2), a: w.s }); tie(n, s); tie(s, g); } ring[id] = L; };
    IN.forEach((id, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; lay(id, Math.round(Math.cos(a) * 470), Math.round(Math.sin(a) * 470), a + Math.PI); }); OUT.forEach((id, i) => { const a = -Math.PI / 2 + (i - .5) * Math.PI * 2 / 10; lay(id, Math.round(Math.cos(a) * 1010), Math.round(Math.sin(a) * 1010), a + Math.PI); });
    IN.forEach((id, i) => { const s = add({ k: 'start', w: id, cls: CLS[id], x: Math.round(W[id].x * .42), y: Math.round(W[id].y * .42) }); X.START[CLS[id]] = s.id; tie(s, ring[id][0]); });
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), near2 = (A, B) => { let m = null; for (const a of A) for (const b of B) if (a.k === 'small' && b.k === 'small' && (!m || dist(a, b) < m[0])) m = [dist(a, b), a, b]; return m; };
    const join = (p, q) => { const m = near2(ring[p], ring[q]), n = add({ k: 'small', w: p, x: Math.round((m[1].x + m[2].x) / 2), y: Math.round((m[1].y + m[2].y) / 2), a: W[q].s }); tie(m[1], n); tie(n, m[2]); };
    IN.forEach((id, i) => { join(id, OUT[i * 2]); join(id, OUT[i * 2 + 1]); join(id, IN[(i + 1) % 5]); }); OUT.forEach((id, i) => join(id, OUT[(i + 1) % 10]));
  })();
  X.canTake = (h, id) => !h.tree.includes(id) && TREE_[id].adj.some(a => h.tree.includes(a)) && X.points(h) > 0; 
  // a stone whose rule you also wear gives its point back while you wear it: two of the same rule do no more than one
  X.doubled = h => { const W = {}; for (const s in h.gear) if (h.gear[s]) Object.assign(W, X.rulesOf(h.gear[s])); return h.tree.filter(id => { const r = TREE_[id].r; return r && RULES[r].f && r !== 'stairs' && r !== 'vextra' && W[r]; }); };
  X.points = h => h.lvl - 1 + (h.bonusPts || 0) + X.doubled(h).length - (h.tree.length - 1);
  // what has a name grows with you: it rises to the highest tier you have won
  X.rise = h => { for (const it of [...Object.values(h.gear), ...h.bag]) if (it && it.r > 2 && it.t < h.maxTier) it.t = h.maxTier; };
  // may it be given back: everything else must still hang together
  X.canDrop = (h, id) => { if (TREE_[id].k === 'start' || !h.tree.includes(id)) return false; const T = new Set(h.tree); T.delete(id); const q = [h.tree[0]], s = new Set(q); while (q.length) for (const a of TREE_[q.pop()].adj) if (T.has(a) && !s.has(a)) { s.add(a); q.push(a); } return s.size === T.size; };

  // ---------- a character ----------
  // what opens at which level: [fifth card, sixth card], rig places a card, and so on
  const OPENS = X.OPENS = { 2: ['tree'], 3: ['hand'], 4: ['card5'], 5: ['rig1'], 9: ['card6'], 20: ['rig2'], 34: ['rig3'] };
  X.places = lvl => lvl >= OPENS_[1] ? 6 : lvl >= OPENS_[0] ? 5 : 4; const OPENS_ = [4, 9]; X.rigPlaces = lvl => lvl >= 34 ? 3 : lvl >= 20 ? 2 : lvl >= 5 ? 1 : 0;
  X.cardsOf = (cls, lvl) => Object.values(CARDS).filter(c => (!c.cls || c.cls === cls) && c.no !== cls && (c.rung || 1) <= lvl).map(c => c.id);
  const START_ = X.STARTDECK = { reaver: ['sweep', 'stand', 'hook', 'count'], pyre: ['lob', 'shutter', 'false_', 'runfire'], storm: ['leash', 'belt', 'rail', 'tick'], stalker: ['knives', 'coat', 'gut', 'slipby'], binder: ['raise', 'shroud', 'toll', 'kiss'] };
  X.fresh = cls => ({ cls, lvl: 1, xp: 0, tree: [X.START[cls]], bonusPts: 0, gear: {}, bag: [], deck: [...START_[cls]], rigs: {}, rigbag: {}, hand: null, hgear: {}, oaths: {}, dust: 0, cur: { flux: 0, graft: 0, zenith: 0, hollow: 0 }, maxTier: 1, dry: 0 });
  const NM = { reaver: 'Tallyman', pyre: 'Wrecklight', storm: 'Steeplejack', stalker: 'Smuggler', binder: 'Wakekeeper' };
  // h -> K: everything a fight needs to know about you, added up once
  X.kit = (h, o = {}) => {
    const s = { life: LIFE[h.cls] + (h.lvl - 1), strike: 10, guard: 10, craft: 10 }, r = {}, pt = {}, ex = []; let flask = T10.flask; const add = k => { r[k] = (r[k] || 0) + 1; };
    for (const sl in h.gear) { const it = h.gear[sl]; if (!it) continue; const A = X.amounts(it); for (const k in A) s[k] += A[k]; for (const k of it.l || []) { const L = LINE[k]; if (L) { if (L.r) add(L.r); if (L.w) ex.push(L.w); if (L.flask) flask += L.flask; } else if (PATCH[k]) (pt[PATCH[k].card] ??= []).push(PATCH[k].m); } const R = X.rulesOf(it); for (const k in R) r[k] = (r[k] || 0) + R[k]; if (it.u != null && NAMED[it.u].p) for (const c in NAMED[it.u].p) (pt[c] ??= []).push(NAMED[it.u].p[c]); }
    for (const id of h.tree) { const n = TREE_[id]; if (n.a) s[n.a] += SMALL[n.a]; if (n.r) add(n.r); } for (const k in o.r || {}) r[k] = (r[k] || 0) + o.r[k];
    if (r.keep) (pt.count ??= []).push(PATCH.p_count1.m); const n = X.places(h.lvl), deck = [...new Set(h.deck.filter(Boolean))].slice(0, n), cards = {}; for (const k of [...START_[h.cls], ...X.cardsOf(h.cls, h.lvl)]) if (deck.length < n && !deck.includes(k)) deck.push(k); for (const id of deck) cards[id] = FT.make(id, (h.rigs[id] || []).slice(0, X.rigPlaces(h.lvl)), pt[id] || []); if (r.d_wet) for (const id in cards) { const c = cards[id]; if (c.guard) { c.guard = Math.round(c.guard * 1.25); if (c.third?.guard) c.third = { ...c.third, guard: Math.round(c.third.guard * 1.25) }; } } const each = deck.length <= 4 ? 3 : 2, list = deck.flatMap(k => Array(each).fill(k)); if (deck.length === 5) list.push(deck[0], deck[1]);
    // the hired hand learns half of what you know. The rest is their own gear
    const ps = { strike: 10 + (s.strike - 10) * .5, guard: 10 + (s.guard - 10) * .5, life: 10 + (s.life / 6 - 10) * .5 }, H = { k: h.cls === 'binder' ? null : h.hand, oaths: (h.oaths[h.hand] || []).slice(), on: {}, mv: 0, push: 0 }; for (const sl in h.hgear || {}) { const it = h.hgear[sl]; if (!it) continue; const A = X.amounts(it); ps.strike += A.strike || 0; ps.guard += A.guard || 0; ps.life += (A.life || 0) / 6; for (const k of it.l || []) { const L = HLINE[k]; for (const w in L.on || {}) H.on[w] = (H.on[w] || 0) + L.on[w]; H.mv += L.mv || 0; H.push += L.push || 0; } }
    if (ex.length) for (const [k, q] of ex) { const id = 'w_' + k; RULES[id] ??= { on: 'hit', do: [[k, q, 'it']], lim: 1 }; add(id); }
    return { cls: h.cls, n: NM[h.cls], s, ps, r, hooks: FT.hooks(r), cards, deck: list, breath: T10.breath, draw: T10.draw - (r.d_numb ? 1 : 0), flasks: T10.flasks + (r.vextra || 0), flask, hand: h.cls === 'binder' ? { ...H, k: null } : h.hand ? H : null };
  };
  // your strength, on the same scale as the tiers. Fitted to what bots win: studio/ten/tools/fit.js
  const FIT = X.FIT = { a: 1, rule: .14, great: .45, rig: .1, line: .1, base: 3.2 };
  X.might = (h, K = X.kit(h)) => { const g = v => Math.log(Math.max(.3, v / 10)) / Math.log((T10.growL + T10.growB) / 2), c = K.cls, off = c === 'reaver' ? .85 * g(K.s.strike) + .15 * g(K.s.craft) : .6 * g(K.s.strike) + .4 * g(K.s.craft), def = .5 * g(K.s.life / 6) + .5 * g(K.s.guard); let n = 0; for (const k in K.r) n += (RULES[k].great ? FIT.great : FIT.rule) * (RULES[k].f ? 1 : Math.min(2, K.r[k])); for (const id in h.rigs) n += Math.min(X.rigPlaces(h.lvl), h.rigs[id].filter(Boolean).length) * FIT.rig; for (const sl in h.gear) for (const l of h.gear[sl]?.l || []) if (PATCH[l]) n += h.deck.includes(PATCH[l].card) ? FIT.line : 0; return Math.max(0, FIT.base + FIT.a * (.5 * off + .5 * def) + n); };

  // ---------- what a map pays. Set when you set out, by how dangerous it is, not by how many you kill ----------
  const PAY = X.PAY = { boss: .45, early: .85, second: .2, rare: .035, dry: 18, kept: .004, keptT: 13, rig: 3, salt: 12, ember: .45, hand: .3 };
  X.need = l => Math.round(170 * (1 + Math.pow(l / 20, 2.4))); // a place far beneath you teaches you little: from two levels a tier on, a quarter less for each level over
  X.xpOf = (t, d = 0, lvl = 1) => Math.round(100 * (1 + .1 * d) * Math.pow(.75, Math.max(0, lvl - 2 * (t + d * .7) - 1))); X.CAP = 50;
  // one item from tier t. odd: how much likelier a Named one is than usual
  X.drop = (h, t, odd = 1, must, from) => { const pool = Object.values(NAMED).filter(n => n.t <= t + 1 && (!n.cls || n.cls === h.cls)), own = X.owned(h), p = PAY.rare * odd; if (t >= PAY.keptT && rn() < PAY.kept * odd) { const K = KEPT_.map((_, i) => i).filter(i => !own.has('k' + i)); if (K.length) return X.kept(ra(K), t); } if (pool.length && (must || rn() < p)) { const F = pool.filter(n => !own.has('u' + n.i)), O = from && rn() < .7 ? F.filter(n => from.includes(n.n)) : []; if (F.length) return X.named(ra(O.length ? O : F).i, t); } const it = X.found(h.cls, t); /* the first thing anybody finds changes a card he has */ if (!(h.st ? h.st.maps : h.maps) && t <= 2 && !it.l.length) { const L = X.linePool(h.cls, 'rule').filter(k => h.deck.includes(PATCH[k].card)); if (L.length) it.l.push(ra(L)); } return it; };
  X.owned = h => { const o = new Set(); for (const it of [...Object.values(h.gear), ...h.bag]) if (it) { if (it.u != null) o.add('u' + it.u); if (it.kp != null) o.add('k' + it.kp); } return o; };
  // before a map: what lies there. Two items at most: one on the boss, one on somebody on the way, and that one lies on the hard side if there is one
  // o: up (tiers better), odd, danger (how many, or what they are worth), bossi (added chance on the boss), sure (he certainly carries something), ember (times as likely), fine and pair (chances for an ember), nogear (nothing Found), from (what this boss is known for), half (a walk without a chart)
  X.stock = (h, w, o = {}) => {
    const t = w.tier + (o.up || 0), odd = o.odd || 1, d = o.danger || 0, must = !o.half && h.dry + 1 >= PAY.dry, boss = w.packs.find(P => P.boss), hard = w.packs.find(P => P.opt), rest = w.packs.filter(P => !P.boss && !P.opt), k = o.half ? .5 : 1, put = (e, it) => { if (it && !(o.nogear && it.r === 2)) e.carry = { k: 'item', it }; };
    if (boss && (must || o.sure || rn() < ((w.tier <= 4 ? PAY.early : PAY.boss) + d * .1 + (o.bossi || 0)) * k)) put(boss.mem[0], X.drop(h, t, odd * 1.5, must, o.from));
    if (rest.length && (hard || rn() < PAY.second * k)) { const P = hard || ra(rest); put(P.mem[0], X.drop(h, hard ? t + 1 : t, odd)); }
    const Q = ra(rest.length ? rest : w.packs), e = Q.mem[Q.mem.length - 1]; if (!e.carry && rn() < (PAY.ember + d * .15) * (o.ember || 1) * k) { let c = ra(['flux', 'flux', 'graft', 'graft', 'zenith', 'hollow']); if (c === 'flux' && rn() < (o.fine || 0)) c = ra(['graft', 'zenith', 'hollow']); e.carry = { k: 'ember', c, n: rn() < (o.pair || 0) ? 2 : 1 }; }
    return w;
  };
  X.salt = (t, d = 0) => Math.round(PAY.salt * Math.pow(1.09, t - 1) * (1 + .12 * d));
  X.sell = it => Math.round((it.r > 2 ? 40 : 6) * Math.pow(1.09, it.t - 1));
  // an item out of a save: what the game does not know is dropped from it, what is wrong is put right. null: it is no item at all
  X.mendItem = it => { if (!it || typeof it !== 'object') return null; const num = (v, a, b, f) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : f, A = v => Array.isArray(v) ? v : []; if (it.u != null && !NAMED[it.u] || it.kp != null && !KEPT_[it.kp]) return null; const B = it.h ? HBASE : BASE; if (it.u != null) it.b = NAMED[it.u].b; if (it.kp != null) it.b = KEPT_[it.kp].b; if (!B[it.b]) return null; it.r = it.kp != null ? 4 : it.u != null ? 3 : 2; it.t = Math.round(num(it.t, 1, 20, 1)); it.roll = num(it.roll, .8, 1.2, 1); it.id = it.id ?? nid(); it.x = A(it.x).filter(x => Array.isArray(x) && AM[x[0]] && Number.isFinite(x[1])).slice(0, 2).map(x => [x[0], num(x[1], 0, .15, .07)]); it.l = it.r > 2 ? [] : [...new Set(A(it.l))].filter(k => it.h ? HLINE[k] : LINE[k] || PATCH[k]).slice(0, 4); return it; };
  // the kinds of thing this character is worst off for, worst first: what the Market brings
  X.wants = h => { const w = s => { const it = h.gear[s]; return it ? it.t + (it.r > 2 ? 3 : 0) + rn() : rn(); }; return Object.keys(SLOT).sort((a, b) => w(a) - w(b)).map(KIND); };
  // three rigs to choose from, never one that fits none of your cards
  X.rigChoice = h => { const L = Object.keys(RIGS).filter(k => (h.rigbag[k] || 0) < 2 && h.deck.some(c => c && RIGS[k].ok(CARDS[c]))), o = []; while (o.length < 3 && L.length) o.push(L.splice(Math.floor(rn() * L.length), 1)[0]); return o; };
  X.gain = (h, xp) => { h.xp += xp; let n = 0; while (h.lvl < X.CAP && h.xp >= X.need(h.lvl)) { h.xp -= X.need(h.lvl); h.lvl++; n++; } if (h.lvl >= X.CAP) h.xp = 0; return n; };
  // ---------- the four embers: one thing each ----------
  X.EMBER = { flux: { n: 'Flux Ember', d: 'Rolls the amounts of a found item again. The better roll stays.' }, graft: { n: 'Graft Ember', d: 'Shows you three lines for a found item. You take one in place of the one it has.' }, zenith: { n: 'Rising Ember', d: 'Raises an item by a tier, up to the highest you have won.' }, hollow: { n: 'Drowned Ember', d: 'Gives a found item a second line that changes a card. It can never be changed again.' } };
  X.canEmber = (h, k, it) => it && !it.cor && !it.h && (k === 'zenith' ? it.t < Math.max(h.maxTier, 1) : it.r === 2 && (k !== 'hollow' && k !== 'graft' || it.t >= 4));
  X.graftPool = (h, it) => { const has = it.l.filter(k => PATCH[k]), L = X.linePool(h.cls, 'rule', has), D_ = L.filter(k => h.deck.includes(PATCH[k].card)), o = []; if (D_.length) o.push(ra(D_)); while (o.length < 3 && L.length > o.length) { const k = ra(L); if (!o.includes(k)) o.push(k); } return o; };
  X.ember = (h, k, it, take) => { if (!X.canEmber(h, k, it)) return false; if (k === 'flux') { it.roll = Math.max(it.roll, .88 + rn() * .24); const n = [[ra(Object.keys(AM)), .08 + rn() * .05]]; if (!it.x.length || n[0][1] > it.x[0][1]) it.x = n; } if (k === 'graft') { it.l = [...it.l.filter(q => !PATCH[q]), take]; } if (k === 'zenith') it.t++; if (k === 'hollow') { const L = X.linePool(h.cls, 'rule', it.l), D_ = L.filter(q => h.deck.includes(PATCH[q].card)); it.l.push(ra(D_.length ? D_ : L)); it.cor = 1; } return true; };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./shore10.js'), GEAR };
