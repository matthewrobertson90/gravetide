'use strict';
// GRAVETIDE 10: who you are. Items, the tree, levels, what falls, what it costs, and the K that a fight is given. No screen.
// Four amounts: life, strike, guard, craft. Everything else a character has is a rule (RULES), a changed card (PATCH) or a rig (RIGS).
if (typeof module !== 'undefined') Object.assign(globalThis, require('./shore10.js'));
const GEAR = (() => {
  const X = {},
    G = T10.grow;
  const AM = (X.AM = {
    strike: { n: 'Strike', d: 'what your cards hit for' },
    guard: { n: 'Guard', d: 'how much Guard you gain' },
    craft: { n: 'Craft', d: 'your Burn, Poison and Bleed' },
    life: { n: 'Life', d: 'your life' }
  });
  // what one amount is worth on a piece of tier t: share w of everything somebody at that tier should have found. Life counts six times over
  const full = (X.full = t => 10 * (Math.pow(G, t - 1) - 1) + 2.2),
    amt = (X.amt = (k, w, t, roll = 1) => Math.max(1, Math.round(full(t) * w * (k === 'life' ? 6 : 1) * roll)));
  // slot: [name, main amounts with their shares]
  const SLOT = (X.SLOT = {
      weapon: ['Weapon'],
      off: ['Off hand'],
      helm: ['Helm'],
      chest: ['Coat'],
      gloves: ['Gloves'],
      boots: ['Boots'],
      belt: ['Belt'],
      amulet: ['Amulet'],
      ring1: ['Ring'],
      ring2: ['Ring']
    }),
    KIND = (X.KIND = s => (s.startsWith('ring') ? 'ring' : s));
  // the bases there are pictures of. [name, kind, picture, amounts]. Never taken out or put in another order
  const BASE = (X.BASE = [
    ['Grave Axe', 'weapon', 'axe', { strike: 0.45 }],
    ['Tidecutter', 'weapon', 'sword', { strike: 0.36, guard: 0.09 }],
    ['Longbow', 'weapon', 'bow', { strike: 0.45 }],
    ['Driftwood Wand', 'weapon', 'wand', { strike: 0.3, craft: 0.15 }],
    ['Drowned Staff', 'weapon', 'staff', { strike: 0.25, craft: 0.2 }],
    ['Bone Sceptre', 'weapon', 'sceptre', { strike: 0.35, life: 0.1 }],
    ['Rot Knife', 'weapon', 'dagger', { strike: 0.32, craft: 0.13 }],
    ['Kite Shield', 'off', 'shield', { guard: 0.35 }],
    ['Tide Focus', 'off', 'orb', { craft: 0.3 }],
    ['Quiver', 'off', 'quiver', { strike: 0.28 }],
    ['Grave Idol', 'off', 'idol', { life: 0.3 }],
    ['Iron Helm', 'helm', 'helm', { life: 0.2, guard: 0.12 }],
    ['Hood', 'helm', 'hood', { life: 0.2, craft: 0.12 }],
    ['Circlet', 'helm', 'crown', { life: 0.2, strike: 0.1 }],
    ['Plate', 'chest', 'plate', { life: 0.25, guard: 0.28 }],
    ['Leathers', 'chest', 'leather', { life: 0.4, guard: 0.1 }],
    ['Robe', 'chest', 'robe', { life: 0.3, craft: 0.18 }],
    ['Gauntlets', 'gloves', 'b17', { strike: 0.14, guard: 0.08 }],
    ['Wraps', 'gloves', 'b18', { craft: 0.2 }],
    ['Grips', 'gloves', 'b19', { strike: 0.2 }],
    ['Greaves', 'boots', 'b20', { guard: 0.2 }],
    ['Slippers', 'boots', 'b21', { life: 0.2 }],
    ['Treads', 'boots', 'b22', { strike: 0.1, life: 0.1 }],
    ['Chain Belt', 'belt', 'b23', { life: 0.15, guard: 0.1 }],
    ['Vial Sash', 'belt', 'b24', { life: 0.25 }],
    ['Coral Amulet', 'amulet', 'b25', { strike: 0.18 }],
    ['Pearl Amulet', 'amulet', 'b26', { guard: 0.2 }],
    ['Tooth Amulet', 'amulet', 'b27', { craft: 0.24 }],
    ['Cinder Ring', 'ring', 'b28', { craft: 0.16 }],
    ['Rime Ring', 'ring', 'b29', { guard: 0.14 }],
    ['Storm Ring', 'ring', 'b30', { strike: 0.14 }],
    ['Murk Ring', 'ring', 'b31', { life: 0.16 }]
  ]);
  // the hired hand's own: three pieces. They come from the shores
  const HBASE = (X.HBASE = [
    ['Boarding Axe', 'hweapon', 'axe', { strike: 0.55 }],
    ['Boat Pistol', 'hweapon', 'wand', { strike: 0.55 }],
    ['Oilskin', 'hcoat', 'leather', { life: 0.55 }],
    ['Cork Jacket', 'hcoat', 'plate', { life: 0.35, guard: 0.3 }],
    ['Lucky Bone', 'hcharm', 'b27', { strike: 0.15, life: 0.15 }],
    ['Button Ring', 'hcharm', 'b30', { guard: 0.3 }]
  ]);
  // lines a hired hand's piece can carry
  const HLINE = (X.HLINE = {
    hbleed: { d: 'What they hit also takes Bleed.', on: { bleed: 2 } },
    hburn: { d: 'What they hit also takes Burn.', on: { burn: 2 } },
    hchill: { d: 'What they hit takes 1 Chill.', on: { chill: 1 } },
    hshock: { d: 'What they hit takes 1 Shock.', on: { shock: 1 } },
    hweak: { d: 'What they hit is Weakened.', on: { weak: 1 } },
    hexp: { d: 'What they hit is Exposed until your next turn ends.', on: { exposed: 1 } },
    hboot: { d: 'They walk 1 square further.', mv: 1 },
    hpush: { d: 'They shove what they hit a square further.', push: 1 }
  });

  // ---------- lines on found items ----------
  // a word: what your first card each turn leaves, or what a fight begins with. a rule: a card that lands differently
  const word = (k, n, nm) => ({ kind: 'word', d: `Your first hit each turn also leaves {${n}${k}} ${WORDS[k].n}.`, w: [k, n], nm });
  const LINE = (X.LINE = {
    wbleed: word('bleed', 2, 'Barbed'),
    wburn: word('burn', 2, 'Warm'),
    wpoison: word('poison', 2, 'Rank'),
    wchill: word('chill', 1, 'Rimed'),
    wshock: word('shock', 1, 'Humming'),
    wweak: word('weak', 1, 'Heavy'),
    wexp: word('exposed', 1, 'Bright'),
    wopen: { kind: 'word', d: 'You begin a fight with {6guard} Guard.', r: 'i_open', nm: 'Ready' },
    wrage: { kind: 'word', d: 'You begin a fight with {1strike} Might.', r: 'i_rage', nm: 'Loud' },
    wtea: { kind: 'word', d: 'You heal {2life} when a company is beaten.', r: 'i_tea', nm: 'Kind' },
    wflask: { kind: 'word', d: 'Your flasks heal half as much again.', flask: 0.15, nm: 'Deep' }
  });
  Object.assign(RULES, { i_open: { on: 'fight', do: [['guard', 6]] }, i_rage: { on: 'fight', do: [['might', 1]] }, i_tea: { on: 'packdown', do: [['heal', 2]] } });
  // a card changed by a line. m works on the card before its rigs. x: worth it only with this
  const P = (card, d, m, nm) => ({ kind: 'rule', card, d, m, nm });
  const PATCH = (X.PATCH = {
    p_sweep1: P(
      'sweep',
      'Flensing Sweep hits everyone next to you, all the way round.',
      c => {
        c.aim = 'self';
        c.area = 'ring';
        c.rad = 1;
        c.tx = 'Hit everyone next to you for {v}. {bleed} Bleed.';
      },
      'Wide'
    ),
    p_sweep2: P(
      'sweep',
      'Flensing Sweep leaves twice the Bleed and hits less than half as hard.',
      c => {
        c.v = 4;
        c.fx.bleed = 6;
      },
      'Red'
    ),
    p_sweep3: P(
      'sweep',
      'Flensing Sweep also shoves a square.',
      c => {
        c.push = 1;
      },
      'Rough'
    ),
    p_stand1: P(
      'stand',
      'Stand Fast also shoves everyone next to you a square.',
      c => {
        c.area = 'ring';
        c.rad = 1;
        c.push = 1;
        c.tx = c.tx.replace('{g} Guard.', '{g} Guard. Shove everyone next to you {push}.');
      },
      'Broad'
    ),
    p_stand2: P(
      'stand',
      'Stand Fast gives {5guard} Guard less and draws a card.',
      c => {
        c.guard -= 5;
        c.draw = 1;
        c.tx = '{g} Guard. Draw a card.';
      },
      'Patient'
    ),
    p_stand3: P(
      'stand',
      'Stand Fast costs nothing and gives half.',
      c => {
        c.cost = 0;
        c.guard = 13;
      },
      'Easy'
    ),
    p_hook1: P(
      'hook',
      'What Boathook drags is Exposed for a turn.',
      c => {
        c.fx = { exposed: 1 };
        c.tx = 'First in a line of {len}: {v}, Exposed, and drag it to you.';
      },
      'Bright'
    ),
    p_hook2: P(
      'hook',
      'Boathook takes everybody in its line.',
      c => {
        c.stop = 0;
        c.tx = 'Everyone in a line of {len}: {v}, and drag them to you.';
      },
      'Long'
    ),
    p_hook3: P(
      'hook',
      'Boathook costs nothing while you have not walked this turn, and hits for half.',
      c => {
        c.cost = 0;
        c.sit = 1;
        c.v = 3;
      },
      'Light'
    ),
    p_count1: P(
      'count',
      'Keep the Count hits everyone next to you.',
      c => {
        c.aim = 'self';
        c.area = 'ring';
        c.rad = 1;
        c.tx = 'Hit everyone next to you for as much as your Guard ({v}). {kg}';
      },
      'Open'
    ),
    p_count2: P(
      'count',
      'Keep the Count also leaves {3bleed} Bleed.',
      c => {
        c.fx = { bleed: 3 };
      },
      'Inked'
    ),
    p_count3: P(
      'count',
      'Keep the Count reaches 3 squares.',
      c => {
        c.aim = 'foe';
        c.rng = 3;
        c.tx = 'Hit one within 3 for as much as your Guard ({v}). {kg}';
      },
      'Far'
    ),
    p_shoulder1: P(
      'shoulder',
      'Shoulder shoves 3 squares further.',
      c => {
        c.push += 3;
      },
      'Heaving'
    ),
    p_shoulder2: P(
      'shoulder',
      'Shoulder draws a card.',
      c => {
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Quick'
    ),
    p_shoulder3: P(
      'shoulder',
      'Shoulder costs nothing and does no damage.',
      c => {
        c.cost = 0;
        c.v = 0;
        c.tx = 'Shove one next to you {push}.';
      },
      'Idle'
    ),
    p_last1: P(
      'lastcall',
      'Last Call also leaves them Exposed.',
      c => {
        c.fx.exposed = 1;
        c.tx = 'Everyone within {rad} is Weakened and Exposed. {mp} Might for each, 3 of them at most.';
      },
      'Brazen'
    ),
    p_last2: P(
      'lastcall',
      'Last Call reaches 2 squares further and counts up to 5.',
      c => {
        c.rad += 2;
        c.mightMax = 5;
        c.tx = c.tx.replace('3 of', '5 of');
      },
      'Ringing'
    ),
    p_open1: P(
      'open',
      'Open the Book first leaves {4bleed} Bleed.',
      c => {
        c.fx = { bleed: 4 };
        c.tx = 'Hit one within {rng} for {v}. {bleed} Bleed, then double it, once a turn for each. A boss also takes it at once.';
      },
      'Fresh'
    ),
    p_open2: P(
      'open',
      'Open the Book takes in the squares either side.',
      c => {
        c.area = 'front1';
        c.tx = 'Hit 3 squares beside you for {v} and double their Bleed, once a turn for each.';
      },
      'Double'
    ),
    p_quake1: P(
      'quake',
      'Gravequake costs 1 and hits for half.',
      c => {
        c.cost = 1;
        c.v = 5;
      },
      'Restless'
    ),
    p_quake2: P(
      'quake',
      'Gravequake reaches a square further.',
      c => {
        c.rad = 2;
        c.tx = 'Hit everyone within 2 for {v} and shove them {push}.';
      },
      'Deep'
    ),
    p_quake3: P(
      'quake',
      'Gravequake shoves 2 further.',
      c => {
        c.push += 2;
      },
      'Shuddering'
    ),
    p_wall1: P(
      'seawall',
      'Sea Wall costs 1 and gives {32guard}.',
      c => {
        c.cost = 1;
        c.guard = 32;
      },
      'Low'
    ),
    p_wall2: P(
      'seawall',
      'Sea Wall also hits everyone next to you for {6strike}.',
      c => {
        c.area = 'ring';
        c.rad = 1;
        c.v = 6;
        c.tx = '{g} Guard. Hit everyone next to you for {v}.';
      },
      'Toothed'
    ),
    p_lob1: P(
      'lob',
      'Emberlob takes in the squares all round.',
      c => {
        c.rad = 1;
        c.v = 4;
        c.tx = 'Hit everyone round a square within {rng} for {v} and set it all on fire: {fire} Burn.';
      },
      'Bursting'
    ),
    p_lob2: P(
      'lob',
      'Emberlob draws a card.',
      c => {
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Quick'
    ),
    p_lob3: P(
      'lob',
      'Emberlob goes 2 squares further and also shoves a square.',
      c => {
        c.rng += 2;
        c.push = 1;
      },
      'Flung'
    ),
    p_shut1: P(
      'shutter',
      'Shutter the Lamp also Weakens everyone next to you.',
      c => {
        c.area = 'ring';
        c.rad = 1;
        c.fx = { weak: 1 };
        c.tx = '{g} Guard. Everyone next to you is Weakened.';
      },
      'Dim'
    ),
    p_shut2: P(
      'shutter',
      'Shutter the Lamp also sets fire to every square round you.',
      c => {
        c.area = 'ring';
        c.rad = 1;
        c.fire = 1;
        c.tx = '{g} Guard. Fire on every square round you: {fire} Burn.';
      },
      'Hot'
    ),
    p_false1: P(
      'false_',
      'What False Light draws is Exposed.',
      c => {
        c.fx = { exposed: 1 };
      },
      'Dazzling'
    ),
    p_false2: P(
      'false_',
      'False Light draws them a square further and costs nothing.',
      c => {
        c.cost = 0;
        c.lure = 3;
      },
      'Sweet'
    ),
    p_run1: P(
      'runfire',
      'Running Fire is three squares wide.',
      c => {
        c.area = 'wide';
        c.len = 3;
        c.tx = 'Hit 3 rows of {len} squares for {v} and set them on fire: {fire} Burn.';
      },
      'Broad'
    ),
    p_run2: P(
      'runfire',
      'Running Fire goes 3 squares further.',
      c => {
        c.len += 3;
      },
      'Long'
    ),
    p_boats1: P(
      'boats',
      'Burn the Boats costs 1.',
      c => {
        c.cost = 1;
      },
      'Eager'
    ),
    p_boats2: P(
      'boats',
      'Burn the Boats leaves the Burn where it is and takes it once.',
      c => {
        c.clear = 0;
        c.mul = 1;
        c.tx = 'Everyone burning takes their Burn at once. It stays.';
      },
      'Slow'
    ),
    p_slip1: P(
      'slip',
      'Leave It Lit goes 2 squares further.',
      c => {
        c.rng += 2;
      },
      'Running'
    ),
    p_smoke1: P(
      'smoke',
      'Wet Smoke also leaves 1 Chill.',
      c => {
        c.fx.chill = 1;
        c.tx = 'Everyone round a square: Weakened for 2 turns, 1 Chill. {g} Guard.';
      },
      'Damp'
    ),
    p_stoke1: P(
      'stoke',
      'Stoke costs nothing.',
      c => {
        c.cost = 0;
      },
      'Restless'
    ),
    p_stoke2: P(
      'stoke',
      'Stoke also takes one next to it.',
      c => {
        c.fork = 0;
        c.also = (c.also || 0) + 1;
        c.tx = 'Double the Burn on two within {rng}, once a turn for each. Draw a card.';
      },
      'Greedy'
    ),
    p_barrel1: P(
      'barrel',
      'Tar Barrel rolls on through everybody.',
      c => {
        c.stop = 0;
        c.tx = 'Everyone in a line of {len}: {v}, 2 Exposed, shoved {push}. Their Burn doubles, once a turn for each.';
      },
      'Heavy'
    ),
    p_barrel2: P(
      'barrel',
      'Tar Barrel costs nothing and does no damage.',
      c => {
        c.cost = 0;
        c.v = 0;
        c.tx = 'First in a line of {len}: 2 Exposed, shoved {push}. Its Burn doubles, once a turn for each.';
      },
      'Empty'
    ),
    p_leash1: P(
      'leash',
      'Stormleash leaves 2 Shock.',
      c => {
        c.fx = { shock: 2 };
      },
      'Forked'
    ),
    p_leash2: P(
      'leash',
      'Stormleash drags what it hits a square to you.',
      c => {
        c.pull = 1;
        c.tx += ' Drags it a square to you.';
      },
      'Tight'
    ),
    p_leash3: P(
      'leash',
      'Stormleash hits one more.',
      c => {
        c.also = (c.also || 0) + 1;
        c.tx = 'Hit two within {rng} for {v}. {shock} Shock.';
      },
      'Split'
    ),
    p_belt1: P(
      'belt',
      'Safety Belt draws a card.',
      c => {
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Buckled'
    ),
    p_belt2: P(
      'belt',
      `Safety Belt gives {20guard} Guard more as your third card, not {${CARDS.belt.third.guard}guard}.`,
      c => {
        c.third = { guard: 20 };
      },
      'Double'
    ),
    p_rail1: P(
      'rail',
      'Live Wire costs nothing and hits for half.',
      c => {
        c.cost = 0;
        c.v = 2;
      },
      'Thin'
    ),
    p_rail2: P(
      'rail',
      'Live Wire also shoves a square.',
      c => {
        c.push = 1;
      },
      'Kicking'
    ),
    p_tick1: P(
      'tick',
      'Quick Hands also gives {6guard} Guard.',
      c => {
        c.guard = 6;
        c.tx = 'Draw a card. {g} Guard. It counts towards Thunder.';
      },
      'Careful'
    ),
    p_rod1: P(
      'rod',
      'Plant a Rod reaches 3 squares further and gives {5guard} more Guard.',
      c => {
        c.rng += 3;
        c.guard += 5;
      },
      'Tall'
    ),
    p_clap1: P(
      'clap',
      'Thunderclap reaches a square further.',
      c => {
        c.rad = 2;
        c.tx = 'Hit everyone within 2 for {v} and shove them {push}.';
      },
      'Wide'
    ),
    p_clap2: P(
      'clap',
      'Thunderclap leaves 1 Shock.',
      c => {
        c.fx = { shock: 1 };
      },
      'Charged'
    ),
    p_climb1: P(
      'climb',
      'Up the Ladder draws a card.',
      c => {
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Nimble'
    ),
    p_cloud1: P(
      'cloud',
      'Thunderhead costs 1 and hits for half.',
      c => {
        c.cost = 1;
        c.v = 4;
      },
      'Low'
    ),
    p_cloud2: P(
      'cloud',
      'Thunderhead also Weakens.',
      c => {
        c.fx.weak = 1;
        c.tx += ' Weakened.';
      },
      'Black'
    ),
    p_earth1: P(
      'earth',
      'Earth It gives {6guard} more for each Shocked monster.',
      c => {
        c.guardPer = { k: 'shock', n: 12 };
      },
      'Deep'
    ),
    p_knives1: P(
      'knives',
      'Eel Knives hits one more.',
      c => {
        c.also = (c.also || 0) + 1;
        c.tx = 'Hit two within {rng} for {v}. {poison} Poison.';
      },
      'Paired'
    ),
    p_knives2: P(
      'knives',
      'Eel Knives turns them away from you.',
      c => {
        c.face = 1;
        c.tx += ' It turns its back on you.';
      },
      'Sly'
    ),
    p_knives3: P(
      'knives',
      'Eel Knives leaves twice the Poison and hits for half.',
      c => {
        c.v = 2;
        c.fx = { poison: 6 };
      },
      'Rank'
    ),
    p_slipby1: P(
      'slipby',
      'Slip By goes 2 squares further.',
      c => {
        c.rng += 2;
      },
      'Fleet'
    ),
    p_slipby2: P(
      'slipby',
      'Slip By also gives {6guard} Guard where you stop.',
      c => {
        c.guard = 6;
        c.tx += ' {g} Guard.';
      },
      'Wary'
    ),
    p_coat1: P(
      'coat',
      'Collar Up gives {9guard} Guard less and draws a card.',
      c => {
        if (c.draw) return;
        c.guard -= 9;
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Snug'
    ),
    p_coat2: P(
      'coat',
      'Collar Up gives {9guard} Guard less, and you may walk 2 squares for free after it.',
      c => {
        if (c.steps) return;
        c.guard -= 9;
        c.steps = 2;
        c.tx += ' 2 free squares to walk.';
      },
      'Light'
    ),
    p_gut1: P(
      'gut',
      'Gutting Knife also leaves {4bleed} Bleed.',
      c => {
        c.fx = { bleed: 4 };
      },
      'Barbed'
    ),
    p_gut2: P(
      'gut',
      'Gutting Knife costs nothing and hits for half.',
      c => {
        c.cost = 0;
        c.v = 4;
      },
      'Little'
    ),
    p_decoy1: P(
      'decoy',
      'Set a Decoy costs nothing.',
      c => {
        c.cost = 0;
      },
      'Cheap'
    ),
    p_decoy2: P(
      'decoy',
      'Your decoy has twice the life.',
      c => {
        c.decoy *= 2;
      },
      'Stout'
    ),
    p_murk1: P(
      'murk',
      'Murkbloom also leaves 1 Chill.',
      c => {
        c.fx.chill = 1;
        c.tx = 'Hit everyone round a square for {v}. {poison} Poison, 1 Chill.';
      },
      'Cold'
    ),
    p_murk2: P(
      'murk',
      'Murkbloom reaches a square further round.',
      c => {
        c.rad = 2;
        c.tx = 'Hit everyone within 2 of a square for {v}. {poison} Poison.';
      },
      'Creeping'
    ),
    p_behind1: P(
      'behind',
      'Round the Back costs nothing and gives half.',
      c => {
        c.cost = 0;
        c.guard = 4;
      },
      'Silent'
    ),
    p_behind2: P(
      'behind',
      'Round the Back gives {5guard} more Guard.',
      c => {
        c.guard += 5;
      },
      'Padded'
    ),
    p_call1: P(
      'callin',
      'Call It In leaves the Poison where it is, and takes it twice, not three times.',
      c => {
        c.clear = 0;
        c.mul = 2;
        c.tx = 'One within {rng} takes {mul} times its Poison at once. It stays.';
      },
      'Patient'
    ),
    p_call2: P(
      'callin',
      'Call It In takes one more.',
      c => {
        c.also = (c.also || 0) + 1;
      },
      'Double'
    ),
    p_lamp1: P(
      'lampout',
      'Lamp Out reaches 2 squares further.',
      c => {
        c.rad += 2;
      },
      'Dark'
    ),
    p_raise1: P(
      'raise',
      'Raise Husk costs nothing.',
      c => {
        c.cost = 0;
      },
      'Willing'
    ),
    p_toll1: P(
      'toll',
      'Toll the Bell also leaves it Exposed.',
      c => {
        c.fx = { exposed: 1 };
        c.tx = 'Hit one within {rng} for {v}, Exposed. Your dead go and strike it now, and walk a square further for it.';
      },
      'Clear'
    ),
    p_toll2: P(
      'toll',
      'Toll the Bell draws a card.',
      c => {
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Ringing'
    ),
    p_shroud1: P(
      'shroud',
      'Shroud also heals your dead.',
      c => {
        c.palHeal = 5;
        c.always = 1;
        c.tx += ' They heal {ph}.';
      },
      'Clean'
    ),
    p_shroud2: P(
      'shroud',
      'Shroud gives half as much again.',
      c => {
        c.guard = 27;
        c.palGuard = 24;
        c.tx = '{g} Guard for you, {pg} for each of your dead within 2 squares of you.';
      },
      'Heavy'
    ),
    p_kiss1: P(
      'kiss',
      'Drowned Kiss also leaves {4poison} Poison.',
      c => {
        c.fx = { poison: 4 };
      },
      'Bitter'
    ),
    p_kiss2: P(
      'kiss',
      'Drowned Kiss goes 3 squares further.',
      c => {
        c.len += 3;
      },
      'Long'
    ),
    p_hound1: P(
      'hound',
      'Pyrehound draws a card.',
      c => {
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Keen'
    ),
    p_bury1: P(
      'bury',
      'Burial at Sea leaves fire.',
      c => {
        c.fire = 1;
        c.tx += ' It leaves fire.';
      },
      'Smoking'
    ),
    p_bury2: P(
      'bury',
      'Burial at Sea draws 2 cards.',
      c => {
        c.draw = 2;
        c.tx += ' Draw 2 cards.';
      },
      'Generous'
    ),
    p_swap1: P(
      'swap',
      'Change Places also gives {8guard} Guard.',
      c => {
        c.guard = 8;
        c.tx += ' {g} Guard.';
      },
      'Kind'
    ),
    p_choir1: P(
      'choir',
      'Bone Choir costs 1.',
      c => {
        c.cost = 1;
      },
      'Small'
    ),
    p_grave1: P(
      'grave',
      'Open Grave drags them in a square.',
      c => {
        c.pull = 1;
        c.tx += ' Drags them in a square.';
      },
      'Hungry'
    ),
    p_wave: P(
      'wave',
      'Rimewave costs 1.',
      c => {
        c.cost = 1;
      },
      'Rolling'
    ),
    p_stars: P(
      'stars',
      'Wrong Stars hits 3 more.',
      c => {
        c.most += 3;
      },
      'Crowded'
    ),
    p_bottle: P(
      'bottle',
      'Bottled Storm leaves 3 Shock.',
      c => {
        c.fx = { shock: 3 };
      },
      'Brim'
    ),
    p_stride: P(
      'stride',
      'Long Stride goes 2 squares further.',
      c => {
        c.rng += 2;
      },
      'Striding'
    ),
    p_rime: P(
      'rime',
      'Rime Harpoon goes on through and hits everyone round its target.',
      c => {
        c.area = 'spot';
        c.rad = 1;
        c.tx = 'Hit one within {rng} and everyone round it for {v}. {chill} Chill.';
      },
      'Splitting'
    ),
    p_eye: P(
      'eye',
      'Evil Eye also draws a card.',
      c => {
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Knowing'
    ),
    p_turn: P(
      'turn',
      'Turncoat costs nothing.',
      c => {
        c.cost = 0;
      },
      'Sly'
    ),
    p_volley: P(
      'volley',
      'Split Volley hits 2 more.',
      c => {
        c.most += 2;
      },
      'Full'
    ),
    p_whistle: P(
      'whistle',
      'Whistle costs nothing.',
      c => {
        c.cost = 0;
      },
      'Shrill'
    ),
    p_ledge: P(
      'ledge',
      'Mind the Edge costs nothing.',
      c => {
        c.cost = 0;
      },
      'Steep'
    ),
    p_brace: P(
      'brace',
      'Put Your Back In also hits for {4strike}.',
      c => {
        c.v = 4;
        c.tx = 'Hit the 3 squares in front for {v}, shove them {push}. {g} Guard.';
      },
      'Stout'
    ),
    p_digin: P(
      'digin',
      'Dig In costs nothing.',
      c => {
        c.cost = 0;
      },
      'Rooted'
    ),
    // 15.0, the Wakekeeper
    p_handbell1: P('handbell', 'Hand Bell hits everyone next to you, all the way round.', c => { c.aim = 'self'; c.area = 'ring'; c.rad = 1; c.tx = c.tx.replace('the 3 squares in front', 'everyone next to you'); }, 'Wide'),
    p_handbell2: P('handbell', 'Hand Bell also sends your dead to strike one of those it hits.', c => { c.call = 1; c.tx += ' Your dead go and strike one of them now.'; }, 'Calling'),
    p_stitch1: P('stitch', 'Stitch It Up wins back all of it, not half.', c => { c.win = 1; c.tx = c.tx.replace('half of the life', 'all the life'); }, 'Neat'),
    p_stitch2: P('stitch', 'Stitch It Up also gives {10guard} Guard to each of your dead within 2 squares.', c => { c.palGuard = 10; c.palNear = 2; c.tx += ' {pg} Guard for each of your dead within 2 squares of you.'; }, 'Shared'),
    p_broth1: P('broth', 'Something Warm also gives your dead {1strike} Might.', c => { c.palMight = 1; c.tx += ' {pm} Might for each of them.'; }, 'Strong'),
    p_reckon1: P('reckon', 'Dead Reckoning counts your dead within 2 squares.', c => { c.throng = { ...c.throng, r: 2 }; c.tx = c.tx.replace('next to it', 'within 2 squares of it'); }, 'Far-sighted'),
    p_highwater1: P('highwater', 'High Water wins back a quarter of the life you lost since your last turn.', c => { c.win = 0.25; c.tx += ' Win back a quarter of the life you lost since your last turn.'; }, 'Ebbing')
  });
  // 15.0, the Wrecklight's new cards
  Object.assign(PATCH, {
    p_itwas1: P(
      'itwas',
      'It Was Him is heard by everyone within 2 squares of him, and they all strike him.',
      c => {
        c.crowd = 2;
        c.tx = c.tx.replace('everyone next to it strikes', 'everyone within 2 of it strikes');
      },
      'Loud'
    ),
    p_itwas2: P(
      'itwas',
      'It Was Him draws a card.',
      c => {
        c.draw = 1;
        c.tx += ' Draw a card.';
      },
      'Glib'
    ),
    p_keg1: P(
      'keg',
      'Whoever Mind the Keg catches also burns: {6burn} Burn.',
      c => {
        c.fx = { ...c.fx, burn: (c.fx?.burn || 0) + 6 };
        c.tx += ' It leaves {burn} Burn on them.';
      },
      'Tarred'
    ),
    p_keg2: P(
      'keg',
      'Mind the Keg does half as much again, and hurts you as well.',
      c => {
        c.rash = 1;
        c.keg *= 1.5;
        c.tx = c.tx.replace('every monster next to it', 'everyone next to it, you too');
      },
      'Rash'
    ),
    p_rocks1: P(
      'rocks',
      'Onto the Rocks lands on everyone within 2 squares of the light.',
      c => {
        c.gather = 2;
        c.tx = c.tx.replace('within 1 of it', 'within 2 of it');
      },
      'Broad'
    ),
    p_come1: P(
      'come',
      'Come and See gives up to 3 breath, not 2.',
      c => {
        c.breathMax = 3;
        c.tx = c.tx.replace('2 at most', '3 at most');
      },
      'Crowded'
    ),
    p_come2: P(
      'come',
      'Come and See leaves them Weakened.',
      c => {
        c.fx = { ...c.fx, weak: (c.fx?.weak || 0) + 1 };
        c.tx = c.tx.replace('{burn} Burn.', '{burn} Burn, and Weakened.');
      },
      'Blinding'
    ),
    p_quay1: P(
      'quay',
      'Up Goes the Quay leaves the fires burning.',
      c => {
        c.stays = 1;
        c.tx = c.tx.replace('Then the fires are out.', 'They burn on.');
      },
      'Slow'
    ),
    p_quay2: P(
      'quay',
      'Up Goes the Quay counts up to 5 fires for each of them, not 3.',
      c => {
        c.flare = 5;
      },
      'Long'
    )
  });
  // ---------- small changes, one or two a card: what is on things from tier 1 to 3, so that the first thing you find already changes a card. sm: small
  // They only ever add (c['guard'] and not c.guard =, see SETS_ in fight.js), so that they go with everything else that is worn. What the words of a card do not say, FT.text adds
  {
    const S = (card, id, end, nm, m) => (PATCH[`s_${card}_${id}`] = { ...P(card, `${CARDS[card].n} ${end}`, m, nm), sm: 1 }),
      ADJ = { bleed: 'Barbed', burn: 'Singed', poison: 'Tainted', chill: 'Cool', shock: 'Crackling', weak: 'Dull' },
      word = (c, k, n) => {
        const f = (c.fx ??= {});
        f[k] = (f[k] || 0) + n;
      },
      M = {
        first: card => S(card, 'first', 'costs nothing the first time you play it in a fight.', 'Ready', c => void (c.once0 = 1)),
        far: card => S(card, 'far', 'reaches a square further.', 'Reaching', c => void (c.rng += 1)),
        walk: card => S(card, 'far', 'goes a square further.', 'Striding', c => void (c.rng += 1)),
        long: card => S(card, 'long', `${/runfire|barrel|wave/.test(card) ? 'goes' : 'reaches'} a square further.`, 'Long', c => void (c.len += 1)),
        wide: card => S(card, 'wide', 'reaches a square further.', 'Wide', c => {
          c.rad += 1;
          c.tx = c.tx.replace('next to you', 'within {rad}');
        }),
        shove: card => S(card, 'shove', CARDS[card].push ? 'shoves a square further.' : 'also shoves a square.', 'Shoving', c => void (c.push = (c.push || 0) + 1)),
        body: card => S(card, 'body', 'takes one more body.', 'Greedy', c => {
          if (c.stop) c.stop += 1;
          if (c.most) c.most += 1;
        }),
        steps: card => S(card, 'steps', 'also gives a free square to walk.', 'Nimble', c => void (c.steps = (c.steps || 0) + 1)),
        guard: (card, n) => S(card, 'guard', `gives {${n}guard} ${CARDS[card].guard ? 'more ' : ''}Guard.`, 'Padded', c => void (c['guard'] = (c.guard || 0) + n)),
        leave: (card, k, n) => S(card, k, `leaves {${n}${k}} ${CARDS[card].fx?.[k] ? 'more ' : ''}${WORDS[k].n}.`, ADJ[k], c => word(c, k, n)),
        // a card that is only for you also reaches whoever stands next to you
        ring: (card, k, n) => S(card, k, `also leaves {${n}${k}} ${WORDS[k].n} on everyone next to you.`, ADJ[k], c => {
          if (!c.area) {
            c.area = 'ring';
            c.rad = 1;
            c.tx += ` Everyone next to you: {${k}} ${WORDS[k].n}.`;
          }
          word(c, k, n);
        })
      };
    for (const l of `sweep first|sweep guard 4|sweep leave bleed 2|stand first|stand ring bleed 2|hook long|hook leave bleed 2|hook body|count first|count leave bleed 2|count shove|shoulder shove|shoulder leave bleed 2
      lastcall wide|lastcall leave bleed 2|open far|open guard 4|quake leave bleed 2|quake guard 5|seawall ring bleed 3
      lob far|lob first|lob shove|shutter first|shutter ring burn 2|false_ far|false_ leave burn 2|runfire long|runfire shove|runfire first|boats guard 6|slip walk|smoke far|smoke leave burn 2|stoke far|stoke guard 4|barrel shove|barrel long
      leash far|leash shove|leash first|belt first|belt ring shock 1|rail long|rail first|rail leave bleed 2|tick guard 3|tick steps|rod far|rod guard 4|clap leave chill 1|clap guard 4|climb walk|climb guard 3|cloud far|cloud guard 5|earth guard 5
      knives far|knives leave poison 2|knives first|slipby walk|slipby guard 3|coat first|coat ring poison 2|gut leave poison 2|gut first|gut shove|decoy far|decoy first|murk far|murk guard 4|behind far|behind guard 4|callin far|callin guard 4|lampout wide|lampout guard 4
      drinks walk|drinks leave poison 2|duckgun long|duckgun first|eeltrap far|eeltrap leave poison 2|nosaw wide|nosaw guard 4|drop far|drop guard 4
      raise far|raise first|raise guard 5|toll first|toll leave bleed 2|toll shove|shroud first|shroud ring chill 1|kiss long|kiss leave poison 2|kiss first|hound far|hound guard 5|bury shove|bury leave burn 2|swap guard 4|choir guard 8|grave far|grave guard 4
      handbell first|handbell shove|stitch first|stitch ring chill 1|broth ring chill 1|reckon far|reckon first|highwater guard 4|highwater leave chill 1
      stride walk|stride guard 3|rime far|rime shove|eye far|eye leave bleed 2|bottle far|bottle guard 3|turn far|turn guard 4|volley body|volley leave bleed 2|let guard 5|brace shove|brace guard 4|digin steps|whistle guard 5|wave long|wave guard 5|stars body|stars guard 5|sweepup guard 4|ledge far|ledge shove
      itwas far|itwas leave burn 2|keg far|keg steps|rocks far|rocks shove|come guard 5|come steps|quay guard 5|quay leave burn 2
      longline first|longline long|haulin first|haulin guard 3|slipway first|slipway guard 4|breakwater first|breakwater guard 4|breakwater ring bleed 2|bloodmoney first|bloodmoney guard 4
      rooffrost wide|rooffrost guard 4|looseslate shove|looseslate leave bleed 2|icerope guard 3|icerope wide|icebreak far|icebreak guard 4|tapping far|tapping first`.split(/[|\n]/)) {
      const [card, k, a, n] = l.trim().split(' ');
      k === 'guard' ? M.guard(card, +a) : M[k](card, a, +n);
    }
  }
  // 15.0, the Tallyman's five
  Object.assign(PATCH, {
    p_longline1: P('longline', 'Set the Line is three squares wide and one shorter.', c => {
      c.area = 'wide';
      c.len -= 1;
      c.tx = 'Hit everyone in 3 rows of {len} squares for {v}. {bleed} Bleed.';
    }, 'Broad'),
    p_longline2: P('longline', 'Set the Line also drags them a square to you.', c => {
      c.pull = 1;
      c.tx += ' Drags them a square to you.';
    }, 'Taut'),
    p_haulin1: P('haulin', 'Haul In first leaves {3bleed} Bleed.', c => {
      c.fx = { bleed: 3 };
      c.tx = 'Hit everyone within {rad} for {v}. {bleed} Bleed. Then drag them {pull} squares to you.';
    }, 'Barbed'),
    p_haulin2: P('haulin', 'Haul In gives {3guard} Guard for each one it hits.', c => {
      c.guardHit = (c.guardHit || 0) + 3;
      c.sayHit = 1;
    }, 'Braced'),
    p_slipway1: P('slipway', 'Down the Slip leaves twice the Bleed and does no damage.', c => {
      c.v = 0;
      c.fx = { ...c.fx, bleed: 6 };
      c.tx = 'Leave {bleed} Bleed on one next to you. Then shove it until something is in the way.';
    }, 'Red'),
    p_slipway2: P('slipway', 'Down the Slip draws a card.', c => {
      c.draw = 1;
      c.tx += ' Draw a card.';
    }, 'Quick'),
    p_breakwater1: P('breakwater', 'Breakwater shoves them 2 squares further.', c => {
      c.brk += 2;
    }, 'Heaving'),
    p_bloodmoney1: P('bloodmoney', 'Blood Money counts everyone within 2 squares of you.', c => {
      c.ofR = 2;
    }, 'Reaching')
  });
  // 15.0, the Steeplejack's
  Object.assign(PATCH, {
    p_rooffrost1: P('rooffrost', 'Frost on the Roofs draws a card.', c => {
      c.draw = 1;
      c.tx += ' Draw a card.';
    }, 'Early'),
    p_looseslate1: P('looseslate', 'Loose Slate leaves 1 Shock.', c => {
      c.fx = { ...c.fx, shock: (c.fx?.shock || 0) + 1 };
    }, 'Live'),
    p_looseslate2: P('looseslate', 'Loose Slate reaches 3 squares.', c => {
      c.aim = 'foe';
      c.rng = 3;
      c.tx = 'Hit one within {rng} for {v}.';
    }, 'Thrown'),
    p_icerope1: P('icerope', 'Frozen Rope leaves 1 Shock as well.', c => {
      c.fx = { ...c.fx, shock: (c.fx?.shock || 0) + 1 };
    }, 'Live'),
    p_icebreak1: P('icebreak', 'Break the Ice also hits everyone next to its target.', c => {
      c.area = 'spot';
      c.rad = 1;
      c.tx = 'Hit one within {rng} and everyone round it for {v}, and each for as much again for each Chill on it. Then the Chill is gone.';
    }, 'Bursting'),
    p_icebreak2: P('icebreak', 'Break the Ice leaves 1 Chill behind.', c => {
      c.fx = { ...c.fx, chill: (c.fx?.chill || 0) + 1 };
    }, 'Black'),
    p_tapping1: P('tapping', 'Tap It Out lands once more.', c => {
      c.each++;
      c.tx = c.tx.replace('this one too', 'this one twice');
    }, 'Long')
  });
  // 15.0, the Smuggler's
  Object.assign(PATCH, {
    p_drinks1: P('drinks', 'Round of Drinks goes 2 squares further.', c => void (c.rng += 2), 'Rolling'),
    p_drinks2: P('drinks', 'Round of Drinks also turns their backs on you.', c => { c.face = 1; c.tx += ' They turn their backs on you.'; }, 'Merry'),
    p_duck1: P('duckgun', 'Duck Gun also leaves {3poison} Poison.', c => { c.fx = { ...c.fx, poison: (c.fx?.poison || 0) + 3 }; }, 'Tainted'),
    p_duck2: P('duckgun', 'Duck Gun takes one more in its line.', c => { if (c.stop) c.stop++; }, 'Double'),
    p_trap1: P('eeltrap', 'Eel Trap costs nothing.', c => { c.cost = 0; }, 'Cheap'),
    p_trap2: P('eeltrap', 'Whoever an Eel Trap catches is also Exposed for 2 turns.', c => { c.fx = { ...c.fx, exposed: 2 }; }, 'Baited'),
    p_nosaw1: P('nosaw', 'Nobody Saw reaches 2 squares further.', c => void (c.rad += 2), 'Quiet'),
    p_nosaw2: P('nosaw', 'Nobody Saw costs 1 less and hits a third less hard.', c => { c.cost = 1; c.v = 4; }, 'Quick'),
    p_drop1: P('drop', 'Every Last Drop costs 1 less.', c => { c.cost = 1; }, 'Thirsty'),
    p_drop2: P('drop', 'Every Last Drop takes one more.', c => { c.also = (c.also || 0) + 1; }, 'Double')
  });
  // ---------- Named items. [name, base, tier, rules, card changes, the line, whose]. The number is the picture and never changes ----------
  const NAMED = (X.NAMED = {}),
    N_ = (i, n, b, t, r, p, say, cls, d) => {
      NAMED[i] = { i, n, b: BASE.findIndex(x => x[0] === b), t, r, p, say, cls, d };
    };
  X.name = N_;
  X.forWhom = (n, cls) => !n.cls || n.cls.split(',').includes(cls);
  N_(3, 'Flensing Hook', 'Grave Axe', 1, { bshove: 2 }, 0, 'From the smokehouse. It still smells of ham.', 'reaver');
  N_(9, 'The Shut Door', 'Kite Shield', 1, { gheld: 1, iblock: 1 }, 0, 'It was the door of the harbour lock-up.');
  N_(15, 'The Unlit Lantern', 'Iron Helm', 1, { lastrope: 1 }, 0, "A watchman's helmet, with a bracket for a lamp.");
  N_(17, 'Home by Supper', 'Plate', 4, { vone: 1, vflask: 1 }, 0, 'Mrs Lantry kept it by the door for her husband.');
  N_(23, 'Wake Runners', 'Treads', 1, { stairs: 1 }, 0, "Josiah Grist's waders, cut down and resoled.");
  N_(25, 'Room for More', 'Vial Sash', 1, { vextra: 2 }, 0, 'Bess Tarrant wore it behind the bar.');
  N_(21, 'Red Ledger', 'Gauntlets', 3, { bguard: 1, bdraw: 1 }, 0, 'A moneylender wore these to collect his debts.', 'reaver');
  N_(
    2,
    "Widow's Reel",
    'Longbow',
    3,
    {},
    {
      volley: c => {
        c.most += 3;
        c.cost = 0;
      }
    },
    'Dorcas Vine strung it for her third husband.',
    0,
    'Split Volley costs nothing and hits 3 more.'
  );
  N_(13, 'What She Said', 'Circlet', 4, { cfirst: 1, ckill: 1 }, 0, 'Ansa Crewe wore it on her wedding day.');
  N_(
    64,
    'Tow Rope',
    'Chain Belt',
    4,
    { yface: 1, yguard: 1 },
    {
      hook: c => {
        c.stop = 0;
        c.tx = c.tx.replace('First in a line', 'Everyone in a line').replace('drag it', 'drag them');
      }
    },
    'It has pulled in two boats and a bishop.',
    'reaver',
    'Boathook takes everybody in its line.'
  );
  N_(63, 'The Harbour Wall', 'Kite Shield', 6, { keep: 1, gsharp: 1 }, 0, 'Somebody has kept a piece of it. Nobody has asked why.', 'reaver');
  N_(
    41,
    'Compound Interest',
    'Kite Shield',
    6,
    { blood: 1, bspread: 1 },
    {
      sweep: c => {
        c.cost = 0;
      }
    },
    'It is only a book, but it stops a knife.',
    'reaver',
    'Flensing Sweep costs nothing.'
  );
  N_(37, 'Lone Oar', 'Grave Axe', 6, { slam: 1, yring: 1 }, 0, 'There were two. The other one is still out there.');
  N_(48, 'Bloodglass Plate', 'Plate', 8, { spike: 1, mhurt: 1 }, 0, 'It cuts whoever hits it, and whoever wears it, and it is very beautiful.');
  N_(22, 'Second Hand', 'Grips', 8, { first: 1 }, 0, "Big Colm's work gloves, bought from a stall.");
  N_(
    7,
    'Two Shores',
    'Grave Axe',
    9,
    { yfar: 1, wbehind: 1 },
    {
      sweep: c => {
        c.area = 'horse';
        c.tx = c.tx.replace('3 squares in front', '5 squares in front and beside you');
      }
    },
    'Used to cut the last bridge when the water rose.',
    'reaver',
    'Flensing Sweep also hits the squares either side of you.'
  );
  N_(50, 'Final Argument', 'Gauntlets', 9, { gsharp: 1, loud: 1 }, 0, 'It ended most of them.');
  N_(29, 'Not Out', 'Coral Amulet', 10, { vclean: 1, gblock: 1 }, 0, 'Verity Rue wore it to mix the strong medicines.');
  N_(24, 'Stillstep', 'Slippers', 10, { bheld: 1, mheld: 1 }, 0, 'The night nurses wore these at the sick house.');
  N_(46, 'Emptied Vessel', 'Robe', 11, { keep2: 1, cempty: 1 }, 0, 'There was somebody in it.');
  N_(33, 'Slow River', 'Rime Ring', 11, { shatter: 1 }, 0, 'It has not got to the sea yet.');
  N_(30, 'Band of the Second Tide', 'Storm Ring', 12, { cthird: 1, cfour: 1 }, 0, 'Engraved with the times of both high tides.');
  N_(16, 'Coat of Several', 'Leathers', 12, { second: 1, hguard: 1 }, 0, 'Mr Pym the tailor cut it from six old coats.');
  N_(38, 'The Splintered King', 'Bone Sceptre', 13, { triple: 1, lown: 1 }, 0, 'Everybody wanted a piece of him.');
  N_(28, 'The Hollow Pearl', 'Pearl Amulet', 14, { fourth: 1 }, 0, 'Silas Oake brought it up on his last dive.');
  N_(
    55,
    'Sea Wall Seal',
    'Rime Ring',
    14,
    { gdraw: 1, gblock: 1 },
    {
      seawall: c => {
        c.cost = 1;
      }
    },
    'It was pressed into the wet mortar.',
    'reaver',
    'Sea Wall costs 1.'
  );
  N_(
    0,
    'One Match',
    'Drowned Staff',
    5,
    { khit: 1 },
    {
      lob: c => {
        c.cost = 2;
        c.fx = { ...c.fx, burn: 12 };
        c.tx += ' And {burn} Burn more on whoever it hits.';
      }
    },
    'Peg Marrable lit the tar boiler with it.',
    'pyre',
    'Emberlob costs 2 and leaves {12burn} more Burn.'
  );
  N_(
    1,
    'The Last Spark',
    'Driftwood Wand',
    4,
    { shit: 1, sguard: 1 },
    {
      leash: c => {
        c.also = (c.also || 0) + 1;
      }
    },
    'Cut from the lightning rod on the chapel roof.',
    'storm',
    'Stormleash hits one more.'
  );
  N_(4, 'Hushblade', 'Tidecutter', 5, { ghush: 1, wback: 1 }, 0, 'Issued to customs men for night work.', 'stalker');
  N_(
    5,
    "Choirmaster's Baton",
    'Bone Sceptre',
    5,
    { hmark: 1 },
    {
      toll: c => {
        c.cost = 0;
      }
    },
    'He conducted forty voices with it on Sundays.',
    'binder',
    'Toll the Bell costs nothing.'
  );
  N_(6, 'Only a Scratch', 'Rot Knife', 4, { pspread: 1, pweak: 1 }, 0, "Jem Slipper's brother gutted eels with it.", 'stalker');
  N_(
    8,
    'Drowned Sun',
    'Drowned Staff',
    13,
    { catch: 1, kguard: 1 },
    {
      stars: c => {
        c.cost = 1;
      }
    },
    'Carried aboard the Merrial. It is still warm.',
    'pyre',
    'Wrong Stars costs 1.'
  );
  N_(10, 'The Looking Pool', 'Tide Focus', 6, { cfirst: 1, czero: 1 }, 0, 'Clemence Ware did her hair in it every morning.', 'pyre,storm');
  N_(
    11,
    'Uncounted Quiver',
    'Quiver',
    9,
    { gfresh: 1 },
    {
      volley: c => {
        c.rep = (c.rep || 1) + 1;
      }
    },
    'Packed by a marsh hunter for a month away.',
    0,
    'Split Volley lands twice.'
  );
  N_(
    12,
    'Kennel Heart',
    'Grave Idol',
    6,
    { hbreath: 1 },
    {
      hound: c => {
        c.cost = 0;
      }
    },
    'It hung over the door of the harbour kennels.',
    'binder',
    'Pyrehound costs nothing.'
  );
  N_(14, "Mourner's Veil", 'Hood', 7, { bkill: 1, wkill: 1 }, 0, 'Mrs Vane wore it to four funerals.');
  N_(18, 'The Sea Went Around', 'Robe', 10, { dread: 1 }, 0, 'The bishop wore it to bless the new sea wall.');
  N_(
    19,
    'Said Twice',
    'Robe',
    14,
    { bfree: 1 },
    {
      boats: c => {
        c.rep = (c.rep || 1) + 1;
      },
      cloud: c => {
        c.rep = (c.rep || 1) + 1;
      }
    },
    "The bellfounder's robe, darned at both elbows.",
    'pyre,storm',
    'Burn the Boats and Thunderhead land twice.'
  );
  N_(20, 'Handshake from Below', 'Wraps', 4, { iblock: 1, ihit: 1 }, 0, 'Eli Frith wore them on the winter post round.');
  N_(26, 'Threefold Knot', 'Chain Belt', 11, { kfirst: 1, istart: 1, sstart: 1 }, 0, 'Hannah Twist and her sisters tied it together.');
  N_(27, "Gull's Eye", 'Tooth Amulet', 8, { arc: 1, sagain: 1 }, 0, 'A lookout wore it for twelve winters.', 'storm');
  N_(31, "Gravedigger's Due", 'Murk Ring', 3, { hkill: 1, venge: 1 }, 0, "Given to the sexton in place of a month's pay.", 'binder');
  N_(32, "King's Bad Luck", 'Cinder Ring', 7, { mhurt: 1, burnback: 1 }, 0, "It was on the king's hand when Vael ate him.");
  N_(34, 'A Held Breath', 'Pearl Amulet', 8, { save: 1, bheld: 1 }, 0, 'Ivor Stead carried it down the well for luck.');
  N_(35, 'Hold Still', 'Drowned Staff', 9, { nofree: 1, mheld: 1, gheld: 1 }, 0, "It was the harbour doctor's walking stick.");
  N_(
    36,
    'The Third Bell',
    'Grave Axe',
    10,
    { cthird: 1, mthird: 1 },
    {
      lastcall: c => {
        c.cost = 0;
      }
    },
    'Kept in the belfry to cut a jammed rope.',
    'reaver',
    'Last Call costs nothing.'
  );
  N_(39, 'Murkwater Knife', 'Rot Knife', 10, { brew: 1 }, 0, 'Amos Tully pruned his pear trees with it.', 'stalker');
  N_(40, 'Pallbearer', 'Kite Shield', 8, { yballast: 1, yface: 1 }, 0, "A coffin lid from Silas Mould's shop.");
  N_(
    42,
    'Kindling Saint',
    'Grave Idol',
    7,
    { burnback: 1, kdraw: 1 },
    {
      runfire: c => {
        c.len += 3;
      },
      hound: c => {
        c.rng += 3;
      }
    },
    'Carved for the chapel from a broken mast.',
    'pyre,binder',
    'Running Fire goes 3 squares further.'
  );
  N_(
    43,
    'The Weeping Eel',
    'Quiver',
    9,
    { shockback: 1, sbreath: 1 },
    {
      rail: c => {
        c.fx = { shock: 2 };
      }
    },
    'Eelskin, cured in salt for a whole winter.',
    'storm',
    'Live Wire leaves 2 Shock.'
  );
  N_(44, 'Coin for the Eyes', 'Circlet', 9, { lopen: 1, lexpose: 1 }, 0, 'Made from the pennies off a drowned man.');
  N_(45, "Dead Man's Dice", 'Hood', 12, { bfree: 1, first: 1 }, 0, 'There are two dice sewn into the lining.');
  N_(47, 'Eelskin Coat', 'Leathers', 8, { carry: 1, bshort: 1 }, 0, 'Greased so customs men would lose their grip.', 'stalker');
  N_(49, 'Hands of the Kelpmother', 'Wraps', 12, { fourdead: 1, second: 1 }, 0, 'Morag Weir knitted these for cutting kelp.', 'binder');
  N_(51, 'Warm Feet', 'Slippers', 5, { torch: 1, wguard: 1, stairs: 1 }, 0, 'The furnace men at the lock wore these.', 'pyre');
  N_(52, 'Mourning Tide', 'Pearl Amulet', 12, { fuse: 1, khit: 1 }, 0, 'There is a lock of grey hair behind the pearl.', 'pyre');
  N_(53, 'Needle and Thread', 'Tooth Amulet', 6, { pback: 1, bbehind: 1 }, 0, "Old Fitch's spare needle, on a cord.");
  N_(54, 'Undertow Loop', 'Rime Ring', 6, { yguard: 1, ishove: 1 }, 0, 'Found on a swimmer two miles out.');
  N_(56, 'Best Foot', 'Treads', 5, { gstep: 1, wside: 1 }, 0, 'One boot of a good pair. The other is still out there.');
  N_(57, 'Crowd of One', 'Coral Amulet', 11, { solo: 1, gblock: 1 }, 0, "From a fairground strongman's belt.", 'reaver,pyre,storm,stalker');
  N_(
    58,
    'The Tuning Fork',
    'Tide Focus',
    10,
    { sthird: 1, llong: 1 },
    {
      rod: c => {
        c.cost = 0;
      }
    },
    'The organ tuner struck it twice and listened once.',
    'storm',
    'Plant a Rod costs nothing.'
  );
  N_(59, 'The Late Bell', 'Coral Amulet', 9, { cempty: 1, mstart: 1 }, 0, 'It rang a full minute after the others, every Sunday.');
  N_(60, 'Struck Every Year', 'Drowned Staff', 13, { thunderall: 1 }, 0, 'It stood on the church roof for sixty summers.', 'storm');
  N_(61, 'The Wet Coat', 'Robe', 6, { sguard: 1, shockback: 1 }, 0, 'Jack Ladner never once hung it up to dry.', 'storm');
  N_(62, 'The Thirteenth Stroke', 'Wraps', 11, { thunder2: 1 }, 0, 'The clock struck thirteen, and the ringer let go.', 'storm');
  N_(65, 'Receipt', 'Coral Amulet', 5, { bheir: 1, bdraw: 1 }, 0, 'Signed, dated and wet through.', 'reaver');
  N_(
    66,
    'The Second Lamp',
    'Tide Focus',
    5,
    { lpull: 1, lown: 1 },
    {
      false_: c => {
        c.cost = 0;
      }
    },
    'One for the ship, and one for whoever came to help.',
    'pyre',
    'False Light costs nothing.'
  );
  N_(67, 'Tar Coat', 'Robe', 10, { fleet: 1, bspend: 1 }, 0, 'It took three men to get him out of it.', 'pyre');
  N_(
    68,
    'One Eel',
    'Quiver',
    7,
    { gfresh: 1 },
    {
      knives: c => {
        c.v *= 2;
        c.fx = { poison: 9 };
        c.cost = 2;
      }
    },
    'One good knife. She lost the other forty in a card game.',
    'stalker',
    'Eel Knives costs 2, hits twice as hard and leaves {9poison} Poison.'
  );
  N_(69, 'The Long Cellar', 'Vial Sash', 7, { flaskfull: 1 }, 0, 'It runs from the inn to the church, and nobody has ever said so.');
  N_(
    70,
    'Bill of Lading',
    'Coral Amulet',
    9,
    { cthird: 1 },
    {
      decoy: c => {
        c.decoy *= 3;
      }
    },
    'Two hundred barrels, signed for twice.',
    'stalker',
    'Your decoys have three times the life.'
  );
  N_(71, 'The Back Stairs', 'Treads', 10, { stairs: 1, pwalk: 1 }, 0, 'Soles of felt. The nuns at the harbour school never heard a thing.', 'stalker');
  N_(
    72,
    "Moth's Coat",
    'Leathers',
    11,
    { wbehind: 1, wside: 1 },
    {
      lampout: c => {
        c.cost = 0;
      }
    },
    'It was grey once. Lamps do not seem to notice it.',
    'stalker',
    'Lamp Out costs nothing.'
  );
  N_(
    73,
    "Sexton's Spade",
    'Bone Sceptre',
    9,
    { hpile: 1 },
    {
      bury: c => {
        c.rad++;
        c.v *= 1.5;
        c.tx = c.tx.replace('next to them', 'within 2 of them');
      }
    },
    'He dug with it for fifty years and never once got his boots dirty.',
    'binder',
    'Burial at Sea reaches a square further and hits half as hard again.'
  );
  N_(74, 'Sunday Best', 'Robe', 7, { mhired: 1, mstart: 1 }, 0, 'Laid out on the bed for a funeral that was put off.', 'binder');
  N_(
    75,
    "Ferryman's Coin",
    'Tooth Amulet',
    8,
    { venge: 1 },
    {
      swap: c => {
        c.guard = 12;
        c.tx += ' {g} Guard.';
      }
    },
    'Nobody has ever paid him with anything else.',
    'binder',
    'Change Places also gives {12guard} Guard.'
  );
  N_(76, 'The Parish Register', 'Grave Idol', 13, { fourdead: 1, hguard: 1 }, 0, 'Six hundred and twelve names. Mr Pellow left room for more.', 'binder');
  // 15.0, one of each class for a crossing: 77 Tallyman, 78 Wrecklight, 79 Steeplejack, 80 Smuggler, 81 Wakekeeper
  N_(
    78,
    "The Donkey's Lantern",
    'Tide Focus',
    8,
    { x_lamp_winch: 1, bspend: 1 },
    {
      rocks: c => {
        c.lure += 1;
      }
    },
    'It hung on a donkey, and the donkey walked the cliff path. From the sea it looked like a ship at anchor.',
    'pyre',
    'Onto the Rocks draws them a square further.'
  );
  N_(77, 'The Gutting Apron', 'Leathers', 8, { x_ledger_yard: 1, bshove: 1 }, 0, 'Stiff with salt. Peg Ansty wore it for thirty winters and said washing it would only upset it.', 'reaver');
  N_(79, 'The Night Operator', 'Circlet', 9, { x_spire_count: 1 }, { tapping: c => void (c.cost = 0) }, 'She worked the wire alone from ten until six, and answered every ship.', 'storm', 'Tap It Out costs nothing.');
  N_(80, 'Yellow Jack', 'Vial Sash', 9, { x_marsh_gate: 1 }, 0, 'The flag of a ship with fever aboard. Everybody keeps away from it, which is the use of it.', 'stalker');
  N_(81, 'The Barber\'s Basin', 'Iron Helm', 9, { x_bell_infirm: 1, vhurt: 1 }, 0, 'He bled people into it on weekdays and wore it home when it rained.', 'binder');
  // the nine Kept: what somebody plays a hundred maps for
  const KEPT_ = (X.KEPT_ = [
    { n: "The Harbourmaster's Chain", b: 23, r: { moor: 1, spike: 1, keep: 1 } },
    { n: "Everybody's Coat", b: 15, r: { second: 1, mhired: 1, hguard: 1 } },
    { n: 'What the Rope Was Holding', b: 25, r: { fourth: 1, save: 1 } },
    { n: 'The Unposted Letter', b: 13, r: { keep2: 1, ckill: 1, cfirst: 1 } },
    { n: 'Hands That Let Go', b: 19, r: { slam: 1, yfar: 1, ydraw: 1 } },
    { n: 'Shoes by the Door', b: 22, r: { stairs: 1, carry: 1, wback: 1 } },
    { n: 'Two of a Kind', b: 30, r: { first: 1, bfree: 1 } },
    { n: 'The Harbour Bell', b: 7, r: { loud: 1, mkill: 1, mstart: 1 } },
    { n: "Somebody's Heart", b: 31, r: { vone: 1, vkill: 2, lastrope: 1 } }
  ]);

  // ---------- an item ----------
  // { id, b (base), t (tier), r: 2 Found 3 Named 4 Kept, roll, x: [[amount, share]] (its extra amounts), l: [line ids], u or kp, h: 1 for a hired hand's }
  const rn = (X.rng = () => (typeof rng === 'function' ? rng() : Math.random())),
    ra = a => a[Math.floor(rn() * a.length)];
  let uid = 0;
  const nid = () => Date.now().toString(36) + (uid++).toString(36) + Math.floor(rn() * 1e6).toString(36);
  const forCls = (cls, id) => {
    const c = CARDS[PATCH[id].card];
    return !c.cls ? c.no !== cls : c.cls === cls;
  };
  // kind: 'word', 'rule' (a line that changes a card) or 'small' (one that changes it a little: tiers 1 to 3)
  X.linePool = (cls, kind, not = []) =>
    kind === 'word' ? Object.keys(LINE).filter(k => !not.includes(k)) : Object.keys(PATCH).filter(k => !not.includes(k) && forCls(cls, k) && !PATCH[k].sm === (kind !== 'small'));
  // who finds it: his deck, the cards he has open, and the lines he has already, which come again only when nothing else is left
  // too: things that are his soon (the other prize of the same map)
  X.mine = (h, too = []) => ({ who: h, deck: h.deck.filter(Boolean), own: X.cardsOf(h.cls, h.lvl, h), not: [...Object.values(h.gear), ...h.bag, ...too].flatMap(it => it?.l || []) });
  // does this line do anything for him now: is the card better in any way with it than it is with all he wears. A card that costs nothing cannot cost less. out: a thing whose own lines do not count (one that is being changed)
  const patchesOn = (h, card, out) => {
    const L = [];
    for (const s in h.gear) {
      const it = h.gear[s];
      if (!it) continue;
      if (it !== out) for (const k of it.l || []) if (PATCH[k]?.card === card) L.push(PATCH[k].m);
      for (const u of X.uOf(it)) if (NAMED[u].p?.[card]) L.push(NAMED[u].p[card]);
    }
    if (card === 'count' && (h.tree.some(i => TREE_[i].r === 'keep') || Object.values(h.gear).some(it => it && X.rulesOf(it).keep))) L.push(PATCH.p_count1.m);
    return L;
  };
  const more = (a, b) =>
    Object.keys({ ...a, ...b }).some(k => {
      const p = a[k],
        q = b[k];
      if (p === q || k === 'tx' || k === 'sit' || (k === 'once0' && !a.cost)) return false;
      if (k === 'cost') return q < p;
      if (k === 'stop' || k === 'clear') return true;
      if (typeof (q ?? p) === 'number') return (q || 0) > (p || 0);
      return typeof q === 'object' && typeof (p || {}) === 'object' ? more(p || {}, q) : true;
    });
  const helpsM = (h, card, m, out) => {
    const L = patchesOn(h, card, out),
      R = (h.rigs[card] || []).slice(0, X.rigPlaces(h.lvl));
    return more(FT.make(card, R, L), FT.make(card, R, [...L, m]));
  };
  X.helps = (h, k, out) => (PATCH[k] ? helpsM(h, PATCH[k].card, PATCH[k].m, out) : true);
  // the line on it that changes a card does nothing for him any more: he has come by something since that does the same
  X.idle = (h, it) => it.r === 2 && !it.h && it.l.some(k => PATCH[k] && !X.helps(h, k));
  // what he had with one thing in a place (sl) and has no more with the other (it): the lines that go, with the figures of before. Not one that something else he wears, or the new thing itself, does as well. Whether it does is asked of what a fight is given (kit), before and after
  X.loses = (h, sl, it) => {
    const hand = /^h/.test(sl) && sl !== 'helm',
      G = hand ? 'hgear' : 'gear',
      old = h[G]?.[sl];
    if (!old) return [];
    const g = { ...h[G] };
    it ? (g[sl] = it) : delete g[sl];
    const h1 = { ...h, [G]: g },
      K0 = X.kit(h),
      K1 = X.kit(h1),
      less = k => (RULES[k]?.on || k === 'vextra' ? (K1.r[k] || 0) < (K0.r[k] || 0) : !K1.r[k]), /* what happens counts as often as it is worn, what simply holds only once */
      o = [];
    for (const k of old.l || []) {
      const L = LINE[k];
      if (hand ? !(it?.l || []).includes(k) : L ? (L.r ? less(L.r) : L.w ? less('w_' + L.w[0]) : L.flask ? K1.flask < K0.flask : 1) : X.helps(h1, k)) o.push(lineText(k, K0.s));
    }
    if (hand) return o;
    const x = (k, n) => (k ? (k === 'life' ? Math.round((n * K0.s.life) / T10.life) : Math.round((n * K0.s[k]) / 10)) : n),
      R = X.rulesOf(old);
    for (const k in R) if (less(k)) o.push(ruleText(k, x));
    for (const u of X.uOf(old))
      if (NAMED[u].d && (!NAMED[u].p || Object.entries(NAMED[u].p).some(([c, m]) => helpsM(h1, c, m)))) o.push(fill(NAMED[u].d, K0.s));
    return o;
  };
  X.reline = (h, it) => {
    it.l = [...it.l.filter(k => !PATCH[k]), cardLine(h.cls, it.t < 4, X.mine(h))];
    return it;
  };
  // one line that changes a card: one he plays and one that does something for him now (o.who), so long as there is one. Never a card he has not got
  const cardLine = (X.cardLine = (cls, small, o = {}) => {
    const all = X.linePool(cls, small ? 'small' : 'rule').filter(k => !o.own || o.own.includes(PATCH[k].card) || o.deck?.includes(PATCH[k].card)),
      does = o.who ? all.filter(k => X.helps(o.who, k)) : all,
      my = o.deck ? does.filter(k => o.deck.includes(PATCH[k].card)) : [],
      new_ = L => (o.not ? L.filter(k => !o.not.includes(k)) : L);
    /* a line he has comes again only when there is no other left that does something for him */ return ra([new_(my), new_(does), my, does, new_(all), all].find(L => L.length));
  });
  // a thing with a name has its rules. If none of them is about a card of his, it gets a small line as well
  X.fit = (h, it, too) => {
    if (!it || it.h || it.r < 3 || it.l.some(k => PATCH[k])) return it;
    const o = X.mine(h, too);
    if (!X.uOf(it).some(u => Object.keys(NAMED[u].p || {}).some(c => o.own.includes(c)))) it.l.push(cardLine(h.cls, 1, o));
    return it;
  };
  X.found = (cls, t, o = {}) => {
    const h = o.h,
      B = h ? HBASE : BASE,
      kinds = [...new Set(B.map(b => b[1]))],
      k = o.kind || ra([...kinds, ...(h ? [] : ['ring'])]),
      b = B.indexOf(ra(B.filter(q => q[1] === k))),
      it = { id: nid(), b, t, r: 2, roll: 0.88 + rn() * 0.24, x: [], l: [] };
    if (h) {
      it.h = 1;
      if (t >= 2 && rn() < 0.5 + t * 0.03) it.l.push(ra(Object.keys(HLINE)));
      return it;
    }
    if (rn() < 0.75) it.x.push([ra(Object.keys(AM)), 0.07 + rn() * 0.05]);
    if (t >= 2 && rn() < 0.55) it.l.push(ra(X.linePool(cls, 'word')));
    it.l.push(cardLine(cls, t < 4, o));
    return it;
  };
  X.named = (i, t) => ({ id: nid(), b: NAMED[i].b, t: Math.max(t, NAMED[i].t), r: 3, roll: 1 + rn() * 0.1, x: [], l: [], u: i });
  X.kept = (i, t) => ({ id: nid(), b: KEPT_[i].b, t, r: 4, roll: 1.12, x: [], l: [], kp: i });
  const baseOf = (X.baseOf = it => (it.h ? HBASE : BASE)[it.b]);
  X.kind = it => baseOf(it)[1];
  X.amounts = it => {
    const o = {},
      m = baseOf(it)[3];
    for (const k in m) o[k] = (o[k] || 0) + amt(k, m[k], it.t, it.roll);
    for (const [k, w] of it.x || []) o[k] = (o[k] || 0) + amt(k, w, it.t);
    return o;
  };
  X.itemName = it =>
    it.kp != null
      ? KEPT_[it.kp].n
      : it.u != null
        ? X.uOf(it)
            .map(u => NAMED[u].n)
            .join(' and ')
        : [
            (it.l || [])
              .map(k => (PATCH[k] || LINE[k])?.nm)
              .filter(Boolean)
              .pop(),
            baseOf(it)[0]
          ]
            .filter(Boolean)
            .join(' ');
  // what a line says, with this character's figures. s: the amounts it would be worn with
  const fill = (X.fill = (d, s) =>
      d.replace(/\{(\d+)(\w+)\}/g, (_, n, w) => {
        const st = { bleed: 'craft', burn: 'craft', poison: 'craft', guard: 'guard', strike: 'strike', life: 'life' }[w];
        return st && s ? Math.max(1, Math.round(n * (st === 'life' ? s.life / T10.life : s[st] / 10))) : n;
      })),
    lineText = (X.lineText = (k, s) => {
      const L = LINE[k] || PATCH[k] || HLINE[k];
      return L ? fill(L.d, s) : '';
    });
  // a blend carries both: what both have counts once
  X.rulesOf = it => {
    if (it.kp != null) return KEPT_[it.kp].r;
    if (it.u == null) return {};
    const a = NAMED[it.u].r;
    if (it.u2 == null) return a;
    const o = { ...a },
      b = NAMED[it.u2].r;
    for (const k in b) o[k] = Math.max(o[k] || 0, b[k]);
    return o;
  };
  X.uOf = it => [it.u, it.u2].filter(u => u != null);
  X.canBlend = (a, b) => {
    const ok = it => it && it.u != null && it.u2 == null && it.kp == null && !it.h;
    return ok(a) && (!b || (ok(b) && a.u !== b.u && X.kind(a) === X.kind(b)));
  };
  X.blended = (a, b) => ({ ...a, u2: b.u, l: [...new Set([...(a.l || []), ...(b.l || [])])], t: Math.max(a.t, b.t), roll: Math.max(a.roll, b.roll) });
  X.lines = (it, s) => {
    const x = (k, n) => (k ? (k === 'life' ? Math.round((n * s.life) / T10.life) : Math.round((n * s[k]) / 10)) : n),
      o = (it.l || []).map(k => lineText(k, s));
    const R = X.rulesOf(it);
    for (const k in R) o.push(ruleText(k, x));
    for (const u of X.uOf(it)) if (NAMED[u].d) o.push(fill(NAMED[u].d, s));
    return o;
  };

  // ---------- the tree: five villages, one a class. Each has three places (a great stone, six stones and small ones between them, along streets) and three crossings between them ----------
  // node: { id, k: small | stone | great | start, x, y, adj, w (place), r (rule) or a (amount), or both on the small ones where a class begins }
  const TREE_ = (X.TREE = []);
  X.START = {};
  const SMALL = (X.SMALL = { strike: 1, guard: 1, craft: 1, life: 6 });
  (() => {
    const add = o => {
        o.id = TREE_.length;
        o.adj = [];
        TREE_.push(o);
        return o;
      },
      tie = (a, b) => {
        if (!a.adj.includes(b.id)) {
          a.adj.push(b.id);
          b.adj.push(a.id);
        }
      },
      W = Object.fromEntries(WARDS.map(w => [w.id, w]));
    // Every stone has kept its number and its rule since 10.0: they are made in the old order (makes), and since 15.0 they lie differently (places, crossings, roads). Why: studio/fifteen/DESIGN.md
    const IN = ['wall', 'kiln', 'spire', 'stairs', 'parish'],
      CLS = { wall: 'reaver', kiln: 'pyre', spire: 'storm', stairs: 'stalker', parish: 'binder' },
      OUT = ['ice', 'yard', 'bell', 'lamp', 'gate', 'count', 'winch', 'marsh', 'infirm', 'ledger'],
      ring = {},
      KS = ['strike', 'guard', 'craft', 'life'],
      J = [];
    const make = id => {
      const w = W[id],
        L = [];
      for (let i = 0; i < 12; i++) L.push(add({ k: i % 2 ? 'stone' : 'small', w: id, x: 0, y: 0, ...(i % 2 ? { r: w.r[1 + (i - 1) / 2] } : { a: i % 4 ? KS[(KS.indexOf(w.s) + 1 + i / 2) % 4] : w.s }) }));
      const g = add({ k: 'great', w: id, x: 0, y: 0, r: w.r[0] });
      ring[id] = { L, g, i: [3, 9].map(() => add({ k: 'small', w: id, x: 0, y: 0, a: w.s })) };
    };
    IN.forEach(make);
    OUT.forEach(make);
    const at = {};
    IN.forEach(id => {
      const s = (at[CLS[id]] = add({ k: 'start', w: id, cls: CLS[id], x: 0, y: 0 }));
      X.START[CLS[id]] = s.id;
      [0, 2, 10].forEach((n, i) => (ring[id].L[n].r = W[id].o[i])); // the first is the door: an amount and a rule
    });
    /* 15.0: the second and the third place of a class have doors too */ OUT.forEach(id => W[id].o.forEach((o, i) => (ring[id].L[[0, 2, 10][i]].r = o)));
    const road = (w, a) => add({ k: 'small', w, x: 0, y: 0, a, road: 1 }); // road: it lies on the way to somewhere, and belongs to no place
    IN.forEach((id, i) => [OUT[i * 2], OUT[i * 2 + 1], IN[(i + 1) % 5]].forEach(q => J.push(road(id, W[q].s))));
    OUT.forEach((id, i) => J.push(road(id, W[OUT[(i + 1) % 10]].s)));
    // ---------- where they lie. Five villages round an empty square, one a class: he begins in the middle of his, with a place on three sides of him, and between any two of them a crossing ----------
    // a place in the measure of its own street: [away from the start, to the side]. Two ways in from the door: past two stones, or the short one past a single stone. Nothing goes round in a ring
    // three kinds of street, so that no two places of a class look alike. All of them cost the same: the great stone is the fifth point one way, the sixth the other
    const STREET = [
        { AT: [[112, 8], [176, -62], [236, -126], [300, -196], [392, -214], [480, -168], [478, 14], [536, 88], [456, 166], [286, 184], [206, 92], [136, 158]], IN: [[262, -92], [276, 102]] },
        { AT: [[118, -10], [190, -78], [214, -160], [296, -206], [366, -262], [462, -236], [462, -70], [546, -26], [500, 96], [306, 176], [218, 70], [178, 150]], IN: [[288, -110], [342, 118]] },
        { AT: [[116, 4], [150, -92], [230, -142], [308, -184], [420, -150], [506, -92], [470, 44], [548, 110], [424, 226], [280, 198], [200, 116], [96, 142]], IN: [[322, -118], [272, 96]] }
      ],
      RV = 850,
      TURN = 0.2, // every village a little askew: it reads as a town, and nothing lies on anything
      ROADS = [[0, 1], [0, 10], [1, 2], [2, 3], [3, 4], [4, 5], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]],
      put = (n, o, u, [a, b]) => {
        n.x = Math.round(o.x + Math.cos(u) * a - Math.sin(u) * b);
        n.y = Math.round(o.y + Math.sin(u) * a + Math.cos(u) * b);
      },
      mid = (n, a, b, f = 0.5) => ((n.x = Math.round(a.x + (b.x - a.x) * f)), (n.y = Math.round(a.y + (b.y - a.y) * f))),
      way = (w, a) => J.shift() || road(w, a),
      out = [];
    Object.entries(CLASSW).forEach(([cls, P], v) => {
      const A = -Math.PI / 2 + (v * Math.PI * 2) / 5,
        S = at[cls],
        U = [A + Math.PI, A - Math.PI / 3, A + Math.PI / 3].map(u => u + TURN); // towards the square, and out on either side
      S.x = Math.round(Math.cos(A) * RV);
      S.y = Math.round(Math.sin(A) * RV);
      P.forEach((id, k) => {
        const { L, g, i: I } = ring[id];
        const D = STREET[(v + k) % 3];
        L.forEach((n, i) => put(n, S, U[k], D.AT[i]));
        I.forEach((n, i) => put(n, S, U[k], D.IN[i]));
        put(g, S, U[k], [350, 0]);
        W[id].x = g.x;
        W[id].y = g.y;
        W[id].cls = cls;
        tie(S, L[0]);
        for (const [a, b] of ROADS) tie(L[a], L[b]);
        tie(L[3], I[0]), tie(L[9], I[1]);
        tie(I[0], g), tie(I[1], g), tie(g, L[6]);
      });
      out.push(P.map(id => ring[id].L));
    });
    // a crossing lies between two places, one step past the third stone of the one and the ninth of the other
    Object.entries(CLASSW).forEach(([cls, P], v) => {
      const S = at[cls], A = -Math.PI / 2 + (v * Math.PI * 2) / 5;
      [[0, 1, A + TURN - (Math.PI * 2) / 3], [1, 2, A + TURN], [2, 0, A + TURN + (Math.PI * 2) / 3]].forEach(([a, b, u]) => {
        const c = CROSS.find(c => (c.a === P[a] && c.b === P[b]) || (c.b === P[a] && c.a === P[b]));
        if (!c) return;
        const near = [P[a], P[b]].map(p => [3, 9].map(i => ring[p].L[i])).map(L => (c.at = null, L)),
          x = add({ k: 'great', cross: c.id, w: c.a, x: 0, y: 0, r: c.r });
        put(x, S, u, [430, 0]);
        c.x = x.x;
        c.y = x.y;
        for (const [L, p] of [[near[0], P[a]], [near[1], P[b]]]) {
          const n = L.sort((p, q) => Math.hypot(p.x - x.x, p.y - x.y) - Math.hypot(q.x - x.x, q.y - x.y))[0],
            r = way(p, W[p].s);
          mid(r, n, x, 0.36);
          tie(n, r), tie(r, x);
        }
      });
    });
    // from village to village, and across the square
    const V = Object.values(CLASSW);
    V.forEach((P, v) => {
      const Q = V[(v + 1) % 5],
        L = P.flatMap(id => ring[id].L.filter(n => n.k === 'small')),
        M = Q.flatMap(id => ring[id].L.filter(n => n.k === 'small'));
      let b = null;
      for (const a of L) for (const c of M) if (W[a.w] !== W[P[0]] && W[c.w] !== W[Q[0]]) { const d = Math.hypot(a.x - c.x, a.y - c.y); if (!b || d < b[0]) b = [d, a, c]; }
      const r1 = way(b[1].w, W[b[1].w].s), r2 = way(b[2].w, W[b[2].w].s);
      mid(r1, b[1], b[2], 1 / 3), mid(r2, b[1], b[2], 2 / 3);
      tie(b[1], r1), tie(r1, r2), tie(r2, b[2]);
    });
    const sq = V.map((P, v) => {
      const A = -Math.PI / 2 + (v * Math.PI * 2) / 5, n = way(P[0], KS[v % 4]);
      n.x = Math.round(Math.cos(A) * 165);
      n.y = Math.round(Math.sin(A) * 165);
      tie(n, ring[P[0]].L.slice().sort((p, q) => Math.hypot(p.x - n.x, p.y - n.y) - Math.hypot(q.x - n.x, q.y - n.y))[0]);
      return n;
    });
    sq.forEach((n, i) => tie(n, sq[(i + 1) % 5]));
    for (const n of J.splice(0)) (n.x = n.y = 0), (n.off = 1); // none is left over today
  })();
  // a tree from before the stones lay as they do now: walked again to the same rules, the great ones first, as far as his points go. What is left over is free to spend
  // always the nearest of those that are left, so that as many as possible are kept, and of two ways the one over stones he had before
  // walked twice, by the stones he had and by the great ones alone: the one that keeps more great stones counts, or else more rules
  X.rewalk = old => {
    const L = [old, old.filter(i => TREE_[i]?.k === 'great')].map(q => walk(old, new Set(q))),
      v = t => t.reduce((a, i) => a + (old.includes(i) ? (TREE_[i].k === 'great' ? 1000 : TREE_[i].r ? 1 : 0) : 0), 0);
    return v(L[1]) > v(L[0]) ? L[1] : L[0];
  };
  const walk = (old, had) => {
    const T = new Set([old[0]]),
      n = old.length - 1,
      next = left => {
        const from = new Map([...T].map(i => [i, null])),
          sum = new Map([...T].map(i => [i, 0]));
        for (let q = [...T], k = 1; q.length && T.size - 1 + k <= n; k++) {
          const nx = new Map();
          for (const a of q)
            for (const b of TREE_[a].adj) {
              if (from.has(b) || TREE_[b].k === 'start') continue;
              const v = sum.get(a) + (had.has(b) ? 1 : 0);
              if (!nx.has(b) || v > nx.get(b)[0]) nx.set(b, [v, a]);
            }
          for (const [b, [v, a]] of nx) from.set(b, a), sum.set(b, v);
          q = [...nx.keys()];
          const hit = left.filter(i => nx.has(i)).sort((a, b) => sum.get(b) - sum.get(a))[0];
          if (hit == null) continue;
          const p = [];
          for (let c = hit; c != null && !T.has(c); c = from.get(c)) p.unshift(c);
          return p;
        }
        return null;
      },
      L = old.slice(1).filter(i => TREE_[i]?.r);
    for (const some of [L.filter(i => TREE_[i].k === 'great'), L.filter(i => TREE_[i].k !== 'great')])
      for (let p; (p = next(some.filter(i => !T.has(i)))); ) p.forEach(i => T.add(i));
    return [...T];
  };
  // does it hang together
  X.whole = t => {
    const T = new Set(t), s = new Set([t[0]]), q = [t[0]];
    while (q.length) for (const a of TREE_[q.pop()]?.adj || []) if (T.has(a) && !s.has(a)) s.add(a), q.push(a);
    return s.size === T.size;
  };
  // where another class begins is nobody else's to walk through
  X.canTake = (h, id) => !h.tree.includes(id) && TREE_[id].k !== 'start' && TREE_[id].adj.some(a => h.tree.includes(a)) && X.points(h) > 0;
  // a stone whose rule you also wear gives its point back while you wear it: two of the same rule do no more than one
  X.doubled = h => {
    const W = {};
    for (const s in h.gear) if (h.gear[s]) Object.assign(W, X.rulesOf(h.gear[s]));
    return h.tree.filter(id => {
      const r = TREE_[id].r;
      return r && RULES[r].f && r !== 'stairs' && r !== 'vextra' && W[r];
    });
  };
  X.points = h => h.lvl - 1 + (h.bonusPts || 0) + X.doubled(h).length - (h.tree.length - 1);
  // what has a name grows with you: it rises to the highest tier you have won
  X.rise = h => {
    for (const it of [...Object.values(h.gear), ...h.bag]) if (it && it.r > 2 && it.t < h.maxTier) it.t = h.maxTier;
  };
  // may it be given back: everything else must still hang together
  X.canDrop = (h, id) => {
    if (TREE_[id].k === 'start' || !h.tree.includes(id)) return false;
    const T = new Set(h.tree);
    T.delete(id);
    const q = [h.tree[0]],
      s = new Set(q);
    while (q.length)
      for (const a of TREE_[q.pop()].adj)
        if (T.has(a) && !s.has(a)) {
          s.add(a);
          q.push(a);
        }
    return s.size === T.size;
  };

  // ---------- a character ----------
  // what opens at which level: [fifth card, sixth card], rig places a card, and so on
  const OPENS = (X.OPENS = { 2: ['tree'], 3: ['hand'], 4: ['card5'], 5: ['rig1'], 9: ['card6'], 20: ['rig2'], 34: ['rig3'] });
  X.places = lvl => (lvl >= OPENS_[1] ? 6 : lvl >= OPENS_[0] ? 5 : 4);
  const OPENS_ = [4, 9];
  X.rigPlaces = lvl => (lvl >= 34 ? 3 : lvl >= 20 ? 2 : lvl >= 5 ? 1 : 0);
  // the cards somebody of this level has. h: and those he was given before their level (h.cards0)
  X.cardsOf = (cls, lvl, h) =>
    Object.values(CARDS)
      .filter(c => (!c.cls || c.cls === cls) && c.no !== cls && ((c.rung || 1) <= lvl || !!h?.cards0?.includes(c.id)))
      .map(c => c.id);
  const START_ = (X.STARTDECK = {
    reaver: ['sweep', 'stand', 'hook', 'count'],
    pyre: ['lob', 'shutter', 'false_', 'runfire'],
    storm: ['leash', 'belt', 'rail', 'tick'],
    stalker: ['knives', 'coat', 'gut', 'slipby'],
    binder: ['raise', 'shroud', 'toll', 'kiss']
  });
  // after the first map won, and after the second, one of two cards to keep (engine.js dealCards). The two never do the same job
  // nothing that opens at level 9 or later: those are what a class is built round, and two of them together beat every boss on the first maps
  X.PICKS = {
    reaver: [['longline', 'haulin'], ['turn', 'eye']], // make them bleed on their way to you, or drag them all in: the Counting House or the Breaker's Yard, from the second map on; let one hit another, or open a crowd to every blow
    pyre: [['itwas', 'rocks'], ['volley', 'eye']], // 15.0: the Lamp Room or the Winch: have his friends strike him, or draw them together for one great blow; three small hits, or one opening
    storm: [['bottle', 'rime'], ['volley', 'eye']], // a card for nothing that brings Shock (the Long Count), or cold from a distance (the Ice House). Loose Slate and Frost on the Roofs come to everybody with level 2; three small hits, or an opening
    stalker: [['drinks', 'duckgun'], ['rime', 'murk']], // in among them for the Marsh, or stay well away for the Gate; slow one down, or poison a crowd
    binder: [['handbell', 'stitch'], ['volley', 'rime']] // strike yourself, or win back what you lost: the Bell Loft or the Infirmary; three small hits, or one that slows. One of the second two always hits: without one he fell on maps 5 and 6
  };
  X.fresh = cls => ({
    cls,
    lvl: 1,
    xp: 0,
    tree: [X.START[cls]],
    bonusPts: 0,
    gear: {},
    bag: [],
    deck: [...START_[cls]],
    rigs: {},
    rigbag: {},
    hand: null,
    hgear: {},
    oaths: {},
    dust: 0,
    cur: { flux: 0, graft: 0, zenith: 0, hollow: 0 },
    maxTier: 1,
    dry: 0
  });
  // ---------- places that work again (WORKS in fight_data.js) ----------
  // one card, x times what it did: what it hits for, the Guard it gives, the Burn, Poison and Bleed it leaves, and what it gives those beside you
  // g: Guard grows less (WORKS.g), so that one card for one breath is about half a life and not all of it
  const lift = (c, x, g = x) => {
    const by = c.by && c.by !== 'guard';
    for (const k of ['v', 'palHeal', 'palMight', 'decoy', 'mightPer', 'keg']) if (c[k]) c[k] *= x;
    for (const k of ['guard', 'guardHit', 'palGuard']) if (c[k]) c[k] *= g;
    if (by) { c.mul = Math.max(1, Math.floor((c.mul || 1) * x)); /* what they leave is more already */ if (!c.tx.includes('{mul}')) c.tx = c.tx.replace('takes their', 'takes {mul} times their'); }
    if (c.third?.guard) c.third = { ...c.third, guard: c.third.guard * g };
    if (c.guardPer) c.guardPer = { ...c.guardPer, n: c.guardPer.n * g };
    for (const f of ['fx', 'backFx']) if (c[f]) { c[f] = { ...c[f] }; for (const k of ['burn', 'poison', 'bleed']) if (c[f][k]) c[f][k] *= x; }
    if (c.fire && !c.fx?.burn) { c.fx = { ...c.fx, burn: 3 * (x - 1) }; c.tx += ' {burn} Burn more on whoever it hits.'; }
  };
  // how far each place is: g has he its great stone, st how many of its others, cd which of his cards go with it, at: 0 not yet, 1 works again, 2 works in full. x: how much its cards do now
  // cross: a crossing (CROSS), which asks for stones and cards of both of its places. A card that goes with several takes the strongest whole, and each further one does WORKS.more on top
  const works = (X.works = (r, cards, s) => {
    let all = 0; // the Long Count, which lifts every card. Last, because it does less for one that another place has lifted
    const L = [], ids = Object.keys(cards), had = Object.fromEntries(ids.map(k => [k, { ...cards[k] }])), up = {},
      stones = w => WARDS.find(q => q.id === w).r;
    for (const w of [...WARDS, ...CROSS]) {
      const W = w.a ? { ok: c => WORKS[w.a].ok(c) || WORKS[w.b].ok(c), n: w.cn || WORKS.cn } : WORKS[w.id],
        st = w.a ? [...stones(w.a), ...stones(w.b)].filter(k => r[k]).length : w.r.filter((k, i) => i && r[k]).length,
        g = !!r[w.a ? w.r : w.r[0]];
      if (!g && (w.a || !st)) continue;
      const cd = ids.filter(k => W.ok(had[k])), n = W.n || WORKS.n,
        kinds = w.a ? [w.a, w.b].filter(q => cd.some(k => WORKS[q].ok(had[k]))) : [],
        both = !w.a || kinds.length > 1,
        at = !g || !both ? 0 : st >= WORKS.st[1] && cd.length >= n[1] ? 2 : st >= WORKS.st[0] && cd.length >= n[0] ? 1 : 0, x = at ? WORKS.x[at - 1] : 1;
      if (at) {
        if (W.life) s.life *= W.life[at - 1];
        if (W.thunder) L.th = W.thunder[at - 1];
        if (W.all) all = at;
        else for (const k of cd) (up[k] ??= []).push([x, (W.g || WORKS.g)[at - 1]]);
      }
      L.push({ w: w.id, ...(w.a ? { cross: 1, both, kinds } : {}), g, st, cd, at, x, need: [WORKS.st, n] });
    }
    for (const k in up) { const m = up[k].length - 1, top = i => Math.max(...up[k].map(q => q[i])); lift(cards[k], top(0) * WORKS.more ** m, top(1) * WORKS.moreG ** m); }
    if (all) for (const k of ids) count(cards[k], all, up[k]);
    /* whoever has a place that works stands longer, once, however many he has */ s.life *= WORKS.life[Math.max(0, ...L.map(q => q.at)) - 1] || 1;
    return L;
  });
  // the Long Count is about how many cards you play, so there it is every card that gains
  // 15.0: half as much again at once and twice as much in full (it was nothing, then half as much again): what lands twice only late in a turn came to much less than any other place gave
  const count = (c, at, had) => {
    lift(c, had ? WORKS.more ** (at - 1) : WORKS.all[at - 1], at > 1 ? WORKS.more : 1);
    if ((c.v || c.by || c.guard) && !c.swell) { c.swell = 1; c.tx += c.each ? ' As your third card or later in a turn, it lands once more.' : ' As your third card or later in a turn, it lands twice.'; }
  };
  const lifeT = i => `You have ${Math.round((WORKS.life[i] - 1) * 100)}% more life`;
  // what it does at the first step and the second, in words. more: only what the second adds
  X.worksText = (id, at, more) => {
    const X_ = CROSS.find(c => c.id === id), W = X_ ? { side: X_.side, c: `go with either of its two places`, ok: c => WORKS[X_.a].ok(c) || WORKS[X_.b].ok(c) } : WORKS[id], i = at - 1;
    if (W.all) return more ? `they do twice as much (Guard half as much again). ${lifeT(i)}` : `Every card that hits or gives Guard lands twice as your third or later in a turn${i ? ', and does twice as much (Guard half as much again)' : ', and does half as much again (Guard as before)'}. ${lifeT(i)}.`;
    const n = WORKS.x[i], x = `${{ 1.5: 'half as much again', 2: 'twice as much', 2.5: 'two and a half times as much', 3: 'three times as much', 3.5: 'three and a half times as much', 4: 'four times as much', 4.5: 'four and a half times as much' }[n] || n + ' times as much'}`, and = W.life ? `, and you have ${Math.round((W.life[i] - 1) * 100)}% more life on top` : W.side ? ', and so does whoever fights beside you' : W.thunder ? `, and Thunder strikes ${{ 1.5: 'half as hard again', 2: 'twice as hard' }[W.thunder[i]]}` : '';
    /* most of these places have a card with Guard on it, and that grows by WORKS.g */ const g = (W.g || WORKS.g)[i], gd = Object.values(CARDS).some(c => W.ok(c) && (c.guard || c.guardHit || c.palGuard)) ? ` (Guard ${{ 1.5: 'half as much again', 2: 'twice', 2.5: 'two and a half times', 3: 'three times', 3.5: 'three and a half times', 4: 'four times' }[g] || g + ' times'})` : '';
    return more ? `they do ${x}${gd}${and}. ${lifeT(i)}` : `Cards that ${W.c} do ${x}${gd}${and}. ${lifeT(i)}.`;
  };
  // which cards a place still asks for, as words after "cards that". A crossing with cards of one kind only asks for the other
  X.asksFor = (q, short) => {
    const c = CROSS.find(c => c.id === q.w);
    if (!c) return WORKS[q.w].c;
    const L = [c.a, c.b].filter(w => q.both || !(q.kinds || []).includes(w));
    /* short: by the names of its places */ if (short) return 'go with ' + (L.length ? L : [c.a, c.b]).map(w => WARDS.find(z => z.id === w).n.replace(/^The /, 'the ')).join(' or ');
    return (L.length ? L : [c.a, c.b]).map(w => WORKS[w].c).join(', or ');
  };
  // how far each place is that he has anything of, and each crossing whose two places he has begun, the nearest first. st: stones it still wants, its great one with them, cd: cards
  X.near = K => {
    const L = K.wk.slice(),
      cards = Object.keys(K.cards),
      at = w => K.wk.find(q => q.w === w);
    for (const c of CROSS) {
      if (at(c.id) || !at(c.a) || !at(c.b)) continue;
      const kinds = [c.a, c.b].filter(w => cards.some(k => WORKS[w].ok(K.cards[k])));
      L.push({ w: c.id, cross: 1, g: false, st: at(c.a).st + at(c.a).g + at(c.b).st + at(c.b).g, cd: cards.filter(k => WORKS[c.a].ok(K.cards[k]) || WORKS[c.b].ok(K.cards[k])), kinds, both: kinds.length > 1, at: 0, need: [WORKS.st, c.cn || WORKS.cn] });
    }
    return L.map(q => ({ q, st: (q.g ? 0 : 1) + Math.max(0, q.need[0][0] - q.st), cd: Math.max(q.cross && !q.both ? 1 : 0, q.need[1][0] - q.cd.length) })).sort((a, b) => a.st + a.cd - b.st - b.cd || a.st - b.st);
  };
  const NM = { reaver: 'Tallyman', pyre: 'Wrecklight', storm: 'Steeplejack', stalker: 'Smuggler', binder: 'Wakekeeper' };
  // h -> K: everything a fight needs to know about you, added up once
  X.kit = (h, o = {}) => {
    const s = { life: LIFE[h.cls] + (h.lvl - 1), strike: 10, guard: 10, craft: 10 },
      r = {},
      pt = {},
      ex = [];
    let flask = T10.flask;
    const add = k => {
      r[k] = (r[k] || 0) + 1;
    };
    for (const sl in h.gear) {
      const it = h.gear[sl];
      if (!it) continue;
      const A = X.amounts(it);
      for (const k in A) s[k] += A[k];
      for (const k of it.l || []) {
        const L = LINE[k];
        if (L) {
          if (L.r) add(L.r);
          if (L.w) ex.push(L.w);
          if (L.flask) flask += L.flask;
        } else if (PATCH[k]) (pt[PATCH[k].card] ??= []).push(PATCH[k].m);
      }
      const R = X.rulesOf(it);
      for (const k in R) r[k] = (r[k] || 0) + R[k];
      for (const u of X.uOf(it)) for (const c in NAMED[u].p || {}) (pt[c] ??= []).push(NAMED[u].p[c]);
    }
    for (const id of h.tree) {
      const n = TREE_[id];
      if (n.a) s[n.a] += SMALL[n.a];
      if (n.r) add(n.r);
    }
    for (const k in o.r || {}) r[k] = (r[k] || 0) + o.r[k];
    if (r.keep) (pt.count ??= []).push(PATCH.p_count1.m);
    const n = X.places(h.lvl),
      deck = [...new Set(h.deck.filter(Boolean))].slice(0, n),
      cards = {};
    for (const k of [...START_[h.cls], ...X.cardsOf(h.cls, h.lvl, h)]) if (deck.length < n && !deck.includes(k)) deck.push(k);
    for (const id of deck) cards[id] = FT.make(id, (h.rigs[id] || []).slice(0, X.rigPlaces(h.lvl)), pt[id] || []);
    const wk = works(r, cards, s);
    if (r.d_wet)
      for (const id in cards) {
        const c = cards[id];
        if (c.guard) {
          c.guard = Math.round(c.guard * 1.25);
          if (c.third?.guard) c.third = { ...c.third, guard: Math.round(c.third.guard * 1.25) };
        }
      }
    const each = deck.length <= 4 ? 3 : 2,
      list = deck.flatMap(k => Array(each).fill(k));
    if (deck.length === 5) list.push(deck[0], deck[1]);
    // the hired hand learns half of what you know. The rest is their own gear
    const ps = { strike: 10 + (s.strike - 10) * 0.5, guard: 10 + (s.guard - 10) * 0.5, life: 10 + (s.life / 6 - 10) * 0.5 },
      H = { k: h.cls === 'binder' ? null : h.hand, oaths: (h.oaths[h.hand] || []).slice(), on: {}, mv: 0, push: 0 };
    for (const sl in h.hgear || {}) {
      const it = h.hgear[sl];
      if (!it) continue;
      const A = X.amounts(it);
      ps.strike += A.strike || 0;
      ps.guard += A.guard || 0;
      ps.life += (A.life || 0) / 6;
      for (const k of it.l || []) {
        const L = HLINE[k];
        for (const w in L.on || {}) H.on[w] = (H.on[w] || 0) + L.on[w];
        H.mv += L.mv || 0;
        H.push += L.push || 0;
      }
    }
    /* 15.0: a crossing with the Parish lifts whoever fights beside you as well (side in CROSS). As with cards, the strongest whole and each further one WORKS.more on top */
    const sx = wk.filter(w => w.x > 1 && (WORKS[w.w] || CROSS.find(c => c.id === w.w)).side).map(w => w.x);
    if (sx.length) for (const k in ps) ps[k] *= Math.max(...sx) * WORKS.more ** (sx.length - 1);
    if (ex.length)
      for (const [k, q] of ex) {
        const id = 'w_' + k;
        RULES[id] ??= { on: 'hit', do: [[k, q, 'it']], lim: 1 };
        add(id);
      }
    return {
      cls: h.cls,
      n: NM[h.cls],
      s,
      ps,
      r,
      wk: [...wk],
      th: wk.th || 1, // how much harder Thunder strikes
      hooks: FT.hooks(r),
      cards,
      deck: list,
      breath: T10.breath + (r.solo ? 1 : 0),
      draw: T10.draw - (r.d_numb ? 1 : 0) + (r.nofree ? 1 : 0),
      flasks: T10.flasks + (r.vextra || 0),
      flask,
      hand: h.cls === 'binder' ? { ...H, k: null } : h.hand && !r.solo ? H : null
    };
  };
  // your strength, on the same scale as the tiers. Fitted to what bots win: studio/ten/tools/fit.js
  const FIT = (X.FIT = { a: 1, rule: 0.14, great: 0.45, rig: 0.1, line: 0.1, small: 0.05, base: 3.35, step: 1.215, works: [0, 2.4, 3.8], far: 0.85 }); // far: what a tier past T10.steep.from counts for. Fitted on 1100 fights so that the words of might.js are true for a careful player with a place and without one: easy 96 to 100% won, a fair match 71 to 80
  // the monsters grow faster from T10.steep on, and a tier there is worth more than one: the tier whose monsters are as strong as you are
  const onScale = n => {
    const Q = T10.steep, f = t => t + Math.log(1 + (Q.life - 1) * Math.min(1, Math.max(0, (t - Q.from) / (Q.to - Q.from)))) / Math.log(1.23);
    if (n <= Q.from) return n;
    let a = Q.from, b = n;
    for (let i = 0; i < 24; i++) f((a + b) / 2) > n ? (b = (a + b) / 2) : (a = (a + b) / 2);
    return Q.from + (a - Q.from) * FIT.far;
  };
  X.might = (h, K = X.kit(h)) => {
    const g = v => Math.log(Math.max(0.3, v / 10)) / Math.log(FIT.step),
      c = K.cls,
      off = c === 'reaver' ? 0.85 * g(K.s.strike) + 0.15 * g(K.s.craft) : 0.6 * g(K.s.strike) + 0.4 * g(K.s.craft),
      def = 0.5 * g((K.s.life - LIFE[c] + 57) / 6) + 0.5 * g(K.s.guard);
    let n = 0;
    for (const k in K.r) n += (RULES[k].great ? FIT.great : RULES[k].small ? FIT.small : FIT.rule) * (RULES[k].f ? 1 : Math.min(2, K.r[k]));
    for (const id in h.rigs) n += Math.min(X.rigPlaces(h.lvl), h.rigs[id].filter(Boolean).length) * FIT.rig;
    for (const sl in h.gear) for (const l of h.gear[sl]?.l || []) if (PATCH[l]) n += h.deck.includes(PATCH[l].card) ? (PATCH[l].sm ? FIT.small : FIT.line) : 0;
    /* a place that works, in tiers, as measured by builds.js. A second one counts for half: they share cards */ K.wk.map(q => FIT.works[q.at]).sort((a, b) => b - a).forEach((v, i) => (n += i ? v / 2 : v));
    return onScale(Math.max(0, FIT.base + FIT.a * (0.5 * off + 0.5 * def) + n));
  };

  // ---------- what a map pays. Set when you set out, by how dangerous it is, not by how many you kill ----------
  const PAY = (X.PAY = { purse: 0.1, boss: 0.45, early: 1, second: 0.34, rare: 0.035, dry: 18, kept: 0.004, keptT: 13, rig: 3, salt: 13.5, ember: 0.45, hand: 0.3 });
  X.need = l => Math.round(170 * (1 + Math.pow(l / 20, 2.4))); // a place far beneath you teaches you little: from two levels a tier on, a quarter less for each level over
  X.xpOf = (t, d = 0, lvl = 1) => Math.round(115 * (1 + 0.1 * d) * Math.pow(0.75, Math.max(0, lvl - 2 * (t + d * 0.7) - 1)));
  X.CAP = 50;
  // one item from tier t. odd: how much likelier a Named one is than usual
  X.drop = (h, t, odd = 1, must, from, too) => {
    const pool = Object.values(NAMED).filter(n => n.t <= t + 1 && (!n.cls || n.cls.split(',').includes(h.cls))),
      own = X.owned(h),
      p = PAY.rare * odd;
    if (t >= PAY.keptT && rn() < PAY.kept * odd) {
      const K = KEPT_.map((_, i) => i).filter(i => !own.has('k' + i));
      if (K.length) return X.fit(h, X.kept(ra(K), t), too);
    }
    if (pool.length && (must || rn() < p)) {
      const F = pool.filter(n => !own.has('u' + n.i)),
        O = from && rn() < 0.7 ? F.filter(n => from.includes(n.n)) : [];
      if (F.length) return X.fit(h, X.named(ra(O.length ? O : F).i, t), too);
    }
    const it = X.found(h.cls, t, X.mine(h, too));
    /* the first thing anybody finds changes a card he has, and by a lot */ if (!(h.st ? h.st.maps : h.maps) && t <= 2) {
      const L = X.linePool(h.cls, 'rule', (too || []).flatMap(q => q.l || [])).filter(k => h.deck.includes(PATCH[k].card) && X.helps(h, k));
      if (L.length) it.l = [...it.l.filter(k => !PATCH[k]), ra(L)];
    }
    return it;
  };
  X.owned = h => {
    const o = new Set();
    for (const it of [...Object.values(h.gear), ...h.bag])
      if (it) {
        if (it.u != null) o.add('u' + it.u);
        if (it.kp != null) o.add('k' + it.kp);
      }
    return o;
  };
  // before a map: what lies there. Two items at most: one on the boss, one on somebody on the way, and that one lies on the hard side if there is one
  // o: up (tiers better), odd, danger (how many, or what they are worth), bossi (added chance on the boss), sure (he certainly carries something), ember (times as likely), fine and pair (chances for an ember), nogear (nothing Found), from (what this boss is known for), half (a walk without a chart)
  X.stock = (h, w, o = {}) => {
    const t = w.tier + (o.up || 0),
      odd = o.odd || 1,
      d = o.danger || 0,
      must = !o.half && h.dry + 1 >= PAY.dry,
      boss = w.packs.find(P => P.boss),
      hard = w.packs.find(P => P.mem.some(m => FOES[m.k]?.rival)) || w.packs.find(P => P.opt),
      rest = w.packs.filter(P => !P.boss && !P.opt),
      k = o.half ? 0.5 : 1,
      put = (e, it) => {
        if (it && !(o.nogear && it.r === 2)) e.wears = it;
      };
    if (boss && (must || o.sure || rn() < ((w.tier <= 4 ? PAY.early : PAY.boss) + d * 0.1 + (o.bossi || 0)) * k)) put(boss.mem[0], X.drop(h, t, odd * 1.5, must, o.from));
    if (rest.length && (hard || rn() < PAY.second * k)) {
      const P = hard || ra(rest);
      put(P.mem[0], X.drop(h, hard ? t + 1 : t, odd, 0, 0, boss?.mem[0].wears ? [boss.mem[0].wears] : []));
    }
    // the leader of a pack wears it, where it can be seen and won on the way. A thing with a name stays on the boss, and what an aim pays stays where it is
    if (rest.length && !w.aim && boss?.mem[0].wears?.r === 2 && !w.packs.some(P => P !== boss && P.mem.some(m => m.wears))) {
      const P = ra(rest),
        e = P.mem.find(m => m.lead) || P.mem.reduce((a, b) => (FOES[b.k].hp * (1 + (b.r || 0)) > FOES[a.k].hp * (1 + (a.r || 0)) ? b : a));
      e.wears = boss.mem[0].wears;
      delete boss.mem[0].wears;
    }
    // a captain's purse. It doubles if he falls while at least half of his company stand (fight.js, drops)
    for (const P of w.packs) for (const m of P.mem) if (m.cap) m.purse = Math.max(1, Math.round(X.salt(w.tier, d) * PAY.purse * k));
    const Q = ra(rest.length ? rest : w.packs),
      e = Q.mem[Q.mem.length - 1];
    if (!e.wears && rn() < (PAY.ember + d * 0.15) * (o.ember || 1) * k) {
      let c = ra(t < 4 ? ['flux', 'flux', 'zenith'] : ['flux', 'flux', 'graft', 'graft', 'zenith', 'hollow']);
      if (c === 'flux' && rn() < (o.fine || 0)) c = ra(['graft', 'zenith', 'hollow']);
      e.carry = { k: 'ember', c, n: rn() < (o.pair || 0) ? 2 : 1 };
    }
    return w;
  };
  X.salt = (t, d = 0) => Math.round(PAY.salt * Math.pow(1.09, t - 1) * (1 + 0.12 * d));
  X.sell = it => Math.round((it.r > 2 ? 40 : 6) * Math.pow(1.09, it.t - 1));
  // an item out of a save: what the game does not know is dropped from it, what is wrong is put right. null: it is no item at all
  X.mendItem = it => {
    if (!it || typeof it !== 'object') return null;
    const num = (v, a, b, f) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : f),
      A = v => (Array.isArray(v) ? v : []);
    if ((it.u != null && !NAMED[it.u]) || (it.kp != null && !KEPT_[it.kp])) return null;
    const B = it.h ? HBASE : BASE;
    if (it.u != null) it.b = NAMED[it.u].b;
    if (it.kp != null) it.b = KEPT_[it.kp].b;
    if (it.u2 != null && (it.u == null || it.kp != null || it.u2 === it.u || !NAMED[it.u2] || BASE[NAMED[it.u2].b][1] !== BASE[it.b][1])) delete it.u2;
    if (!B[it.b]) return null;
    it.r = it.kp != null ? 4 : it.u != null ? 3 : 2;
    it.t = Math.round(num(it.t, 1, 20, 1));
    it.roll = num(it.roll, 0.8, 1.2, 1);
    it.id = it.id ?? nid();
    it.x = A(it.x)
      .filter(x => Array.isArray(x) && AM[x[0]] && Number.isFinite(x[1]))
      .slice(0, 2)
      .map(x => [x[0], num(x[1], 0, 0.15, 0.07)]);
    it.l = [...new Set(A(it.l))].filter(k => (it.h ? HLINE[k] : LINE[k] || PATCH[k])).slice(0, 4);
    return it;
  };
  // the kinds of thing this character is worst off for, worst first: what the Market brings
  X.wants = h => {
    const w = s => {
      const it = h.gear[s];
      return it ? it.t + (it.r > 2 ? 3 : 0) + rn() : rn();
    };
    return Object.keys(SLOT)
      .sort((a, b) => w(a) - w(b))
      .map(KIND);
  };
  // three rigs to choose from, never one that fits none of your cards
  X.rigChoice = h => {
    const L = Object.keys(RIGS).filter(k => (h.rigbag[k] || 0) < 2 && h.deck.some(c => c && RIGS[k].ok(CARDS[c]))),
      o = [];
    while (o.length < 3 && L.length) o.push(L.splice(Math.floor(rn() * L.length), 1)[0]);
    return o;
  };
  X.gain = (h, xp) => {
    h.xp += xp;
    let n = 0;
    while (h.lvl < X.CAP && h.xp >= X.need(h.lvl)) {
      h.xp -= X.need(h.lvl);
      h.lvl++;
      n++;
    }
    if (h.lvl >= X.CAP) h.xp = 0;
    return n;
  };
  // ---------- the four embers: one thing each ----------
  X.EMBER = {
    flux: { n: 'Flux Ember', d: 'Rolls the amounts of a found item again. The better roll stays.' },
    graft: { n: 'Graft Ember', d: 'Shows you three lines for a found item. You take one in place of the one it has.' },
    zenith: { n: 'Rising Ember', d: 'Raises an item by a tier, up to the highest you have won.' },
    hollow: { n: 'Drowned Ember', d: 'Gives a found item a second line that changes a card. It can never be changed again.' }
  };
  X.canEmber = (h, k, it) => it && !it.cor && !it.h && (k === 'zenith' ? it.t < Math.max(h.maxTier, 1) : it.r === 2 && ((k !== 'hollow' && k !== 'graft') || it.t >= 4));
  // three lines to choose from: cards he plays first, then others he has, and only what does something for him now
  const linesFor = (h, it, not) => {
    const own = X.cardsOf(h.cls, h.lvl, h),
      L = X.linePool(h.cls, 'rule', not),
      D_ = L.filter(k => X.helps(h, k, it));
    return [D_.filter(k => h.deck.includes(PATCH[k].card)), D_.filter(k => own.includes(PATCH[k].card)), D_, L];
  };
  X.graftPool = (h, it) => {
    const o = [];
    for (const P of linesFor(h, it, it.l.filter(k => PATCH[k]))) {
      const L = P.filter(k => !o.includes(k));
      while (o.length < 3 && L.length) o.push(L.splice(Math.floor(rn() * L.length), 1)[0]);
    }
    return o;
  };
  X.ember = (h, k, it, take) => {
    if (!X.canEmber(h, k, it)) return false;
    if (k === 'flux') {
      it.roll = Math.max(it.roll, 0.88 + rn() * 0.24);
      const n = [[ra(Object.keys(AM)), 0.08 + rn() * 0.05]];
      if (!it.x.length || n[0][1] > it.x[0][1]) it.x = n;
    }
    if (k === 'graft') {
      it.l = [...it.l.filter(q => !PATCH[q]), take];
    }
    if (k === 'zenith') it.t++;
    if (k === 'hollow') {
      it.l.push(ra(linesFor(h, null, it.l).find(L => L.length)));
      it.cor = 1;
    }
    return true;
  };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./shore10.js'), GEAR };
