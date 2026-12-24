'use strict';
// GRAVETIDE - the street plan of the drowned town: the passive tree, its moorings, its keystone rules and how fast points arrive.
// Loaded right after data.js. Everything is laid out by code, so a cluster can be rewritten without moving a single stone by hand.
if (typeof module !== 'undefined' && typeof STAT === 'undefined') Object.assign(globalThis, require('./data.js'));

const TREE_V = 3; // raise this when stones move or change number: every saved tree is then refunded once, with a note

// ---------- keystone rules that only the tree has ----------
const TREE_RULES = {
  f_interest: 'Tallymen only. Your slate never falls due. What you owe grows by 10% each turn of a fight and can add up to 120% damage, you cannot leech, and you fall when you owe all your life and ward',
  f_tpowder: 'Every kill explodes. Explosions deal 40% less',
  f_neverout: 'Your fire on the ground burns until Burn the Boats uses it. You have no False Light',
  f_walkfire: 'Your fire cannot hurt you, and you deal 30% more damage while you stand in it. Your ward does not return by itself',
  f_tone: 'Only one of your dead can stand. He strikes 60% harder for each other place you give up, and 70% of overkill damage strikes the nearest enemy. Raise a body and he goes there, whole again, and keeps the ways the last two bodies struck',
  f_tnofrz: 'You cannot freeze or chill by chance. Your rime damage is 1% higher for each 1% chance to freeze you would have had, up to 60%, and this multiplies with the rest',
  f_tfew: 'If you play three cards or fewer in a turn, take 35% less damage until your next turn',
  f_tfour: 'The fourth card you play each turn costs nothing and deals 60% more damage. The first costs 1 more breath',
  f_ttar: '35% more damage to monsters that are both burning and poisoned, 10% less to the rest',
  f_tcold: 'Your dead strike frozen or chilled monsters for 70% more damage. Any monster one of your dead strikes with a rime hit is chilled',
  f_trite: 'Every rite happens twice. Rites cost 1 more breath',
  f_tbreath: '15% more damage for each breath you still have after paying for the card, up to 75%',
  f_tempty: 'The first time your hand is empty each turn, draw 3 cards',
  f_tink: 'Inked cards deal 30% more damage. Cards with no ink deal 30% less',
  f_papers: 'Cards do not wake a pack until the third one you play in a turn',
  f_twind: 'Second Wind no longer needs more kills each time in a turn, but always needs 2 more kills',
};
Object.assign(STAT, TREE_RULES);

// ---------- the districts. p: place in the window, clockwise from the top. 0 to 7 are the eight districts, 8 to 15 the quarters between them, 16 the middle ----------
const SECT = [
  { n: 'Headland', c: '#ff7a45', p: 0, d: 'Cinder, powder and spells that spread' }, { n: 'Steeple', c: '#ffe066', p: 7, d: 'Storm, chains and critical hits' }, { n: 'Icehouse', c: '#7fdcff', p: 3, d: 'Rime, freezing and ward' }, { n: 'Bilge', c: '#b57bff', p: 1, d: 'Murk, poison and damage over time' },
  { n: 'Churchyard', c: '#c8b6ff', p: 2, d: 'Minions, and more of them' }, { n: 'Hull', c: '#9fb4c0', p: 4, d: 'Life, armour and blocking' }, { n: 'Shambles', c: '#e8505b', p: 5, d: 'Iron, bleeding and leech' }, { n: 'Alleys', c: '#9be36b', p: 6, d: 'Projectiles, evasion and speed' },
  { n: 'Tar Yard', c: '#e07a8f', p: .5, d: 'Cinder and murk together' }, { n: "Paupers' Row", c: '#be98ff', p: 1.5, d: 'Poison and minions' }, { n: 'Cold Chapel', c: '#a3c8ff', p: 2.5, d: 'Rime and minions' }, { n: 'Saltworks', c: '#8fd0e0', p: 3.5, d: 'Ward and armour together' },
  { n: 'Ropewalk', c: '#c98a8c', p: 4.5, d: 'Life and attack damage' }, { n: "Knacker's Lane", c: '#cfa05e', p: 5.5, d: 'Iron, projectiles and critical hits' }, { n: 'The Leads', c: '#d4e268', p: 6.5, d: 'Storm, evasion and critical hits' }, { n: 'Signal Hill', c: '#ffb056', p: 7.5, d: 'Cinder and storm together' },
  { n: 'The Quay', c: '#f1dcae', p: 0, d: 'How you play your hand' },
];

// ---------- moorings: finish a cluster, tie up there, choose one of four. Each line can be tied once ----------
const MOOR = {
  cinder: { n: 'Cinder Mooring', o: [['Keep It Lit', { more_fire: 14 }], ['Spare Matches', { burnC: 40, inc_ail: 25 }], ['Through the Door', { pen: 12, inc_fire: 15 }], ['Carry the Embers', { gain_fire: 13 }]] },
  murk: { n: 'Murk Mooring', o: [['Deep Water', { more_void: 14 }], ['Long Soak', { more_dot: 13 }], ['Do Not Drink', { poisonC: 40, inc_ail: 25 }], ['Black Water', { gain_void: 13 }]] },
  dead: { n: 'Mourners\' Mooring', o: [['One More Chair', { blows: 1 }], ['Louder Together', { more_minion: 14 }], ['They Stand in Front', { more_taken: -8 }], ['Somebody Remembered', { lvl_minion: 2 }]] },
  rime: { n: 'Rime Mooring', o: [['Hard Winter', { more_cold: 14 }], ['Hold Still', { freezeC: 16 }], ['Easy to Break', { c_frz: 34 }], ['Frost on Everything', { gain_cold: 13 }]] },
  storm: { n: 'Storm Mooring', o: [['Bad Forecast', { more_light: 14 }], ['Wet Boots', { shockC: 35, c_shock: 12 }], ['Jumping Spark', { chain: 1 }], ['Static', { gain_light: 13 }]] },
  hull: { n: 'Hull Mooring', o: [['Bigger Than the Door', { more_life: 13 }], ['Second Helping', { regen: 3, lok: 8 }], ['Weathered', { res_fire: 18, res_cold: 18, res_light: 18, res_void: 18 }], ['Sleep It Off', { dr_dot: 50, dr_big: 18 }]] },
  salt: { n: 'Salt Mooring', o: [['Pour It Thick', { more_ward: 15 }], ['Again Before Dark', { wardrate: 22 }], ['Behind the Line', { c_full: 26 }], ['A Pinch for Each', { wok: 14, cd_heldw: 10 }]] },
  plate: { n: 'Iron Mooring', o: [['Belts and Rivets', { inc_def: 40 }], ['Shut Gate', { block: 9 }], ['Steady Nerves', { dr_big: 28 }], ['Bolted Down', { more_taken: -7 }]] },
  knife: { n: 'Butchers\' Mooring', o: [['Heavy Blade', { more_attack: 13 }], ['Good Edge', { more_phys: 13 }], ['Open Cuts', { c_bleed: 26, bleedC: 15 }], ['Clean Plate', { leech: 2.5 }]] },
  throw: { n: 'Throwers\' Mooring', o: [['Two at a Time', { proj: 1 }], ['Off the Wall', { chain: 1 }], ['Straight Through', { more_proj: 13 }], ['Eye In', { critb: 3, crit: 20 }]] },
  slip: { n: 'Runners\' Mooring', o: [['Light Feet', { evasion: 220, inc_def: 20 }], ['Low Wall, Loose Tile', { dr_far: 24 }], ['Next Street Over', { c_kill: 22 }], ['Head Start', { c_fresh: 30 }]] },
  cards: { n: 'Card Players\' Mooring', o: [['One Extra', { draw: 1 }], ['Save the Good One', { cd_last: 48 }], ['Start as You Mean To', { cd_first: 44 }], ['Never the Same Twice', { cd_diff: 13 }]] },
  breath: { n: 'Divers\' Mooring', o: [['Big Breath', { mana: 1 }], ['First Boat Out', { cd_open: 3, c_fresh: 12 }], ['Lungs Empty', { c_empty: 40 }], ['Come Up Easy', { haste: 1 }]] },
  rites: { n: 'Vestry Mooring', o: [['Read It Slowly', { cd_ritep: 40 }], ['Page Turned Down', { cd_rdraw: 1 }], ['After the Amen', { c_rite: 30 }], ['Words for the Weather', { g_rite: 45 }]] },
};

const [TREE, TREE_CL, TREE_E, TREE_START] = (() => {
  const N = [], CL = [], ED = [], by = {};
  // ---- what each district holds. Six clusters: [name, shape, small stones in turn, notables, mooring]; then two keystones ----
  // order: beside the high street (right, left with a socket behind it), further up (right with the second keystone behind it, left), at the far end (right, left)
  const D = {
    0: { s: [{ t_burnsq: 5, inc_fire: 11 }, { lightP: 12, inc_spell: 10 }, { c_burn: 3, inc_fire: 6, life: 14 }], C: [
      ['Kindling', 'R6', [{ inc_fire: 14 }, { t_burnsq: 6, inc_fire: 8 }], [['Good Kindling', { t_burnsq: 25, inc_fire: 38, burnC: 14 }]], 'cinder'],
      ['Beacon', 'L6', [{ lightP: 14, inc_area: 9 }, { inc_fire: 10, life: 14 }], [['Seen for Miles', { lightN: 1, lightP: 50, inc_area: 34, life: 35 }]]],
      ['Driftwood', 'R8', [{ inc_spell: 11 }, { inc_fire: 12 }], [['Wet Wood Burns Too', { more_fire: 11, pen: 7 }]], 'cinder'],
      ['Powder Store', 'S8', [{ expC: 4, inc_area: 8 }, { inc_fire: 12 }], [['Caught Alight', { expC: 18, expP: 6, inc_area: 20 }]]],
      ['Slow Fire', 'B8', [{ inc_dot: 12 }, { burnC: 8, inc_dot: 8 }], [['Banked for the Night', { ailT: 1, inc_ail: -30 }], ['Left Burning', { c_burn: 14, inc_dot: 10 }]], 'cinder'],
      ['Hearth', 'H7', [{ res_fire: 9, life: 14 }, { inc_fire: 12 }], [['Warm to the Bone', { more_fire: 9, res_fire: 20, inc_life: 7 }], ['Stand Closer', { c_front: 26, inc_fire: 25 }]], 'hull']],
      K: [['Never Goes Out', { f_neverout: 1 }], ['Walk Through It', { f_walkfire: 1 }]] },
    1: { s: [{ thunP: 4, inc_light: 10 }, { crit: 18, shockC: 5 }, { earthP: 10, inc_spell: 10 }], C: [
      ['Copper Roof', 'L6', [{ inc_light: 12 }, { shockC: 7, inc_light: 7 }], [['Struck Twice', { thunP: 18, shockC: 20, inc_light: 30 }]], 'storm'],
      ['Ladders', 'R6', [{ inc_spell: 11 }, { inc_light: 8, evasion: 25 }], [['Loose Cable', { chain: 1, cloudP: 20, inc_light: 28 }]]],
      ['Lightning Rods', 'R8', [{ crit: 20 }, { inc_light: 12 }], [['Hair on End', { crit: 85, critm: 22 }]], 'storm'],
      ['Stopped Clock', 'S8', [{ inc_spell: 11 }, { crit: 14 }], [['Head for Heights', { critb: 4, critm: 26 }]]],
      ['Wet Slate', 'B8', [{ inc_light: 12 }, { shockC: 7, inc_ail: 6 }], [['Running Water', { c_shock: 24, inc_ail: 25 }], ['Long Way to Earth', { pen: 10, inc_light: 25 }]], 'storm'],
      ['Belfry', 'Y7', [{ inc_spell: 11 }, { cd_ritep: 5, inc_spell: 6 }], [['Heard Two Parishes Off', { more_spell: 10, inc_spell: 22 }], ['Ring Until Somebody Comes', { cd_echo1: 14, inc_spell: 15 }]]]],
      K: [['Wait for It', { f_hold: 1 }], ['Quick Count', { f_quick: 1 }]] },
    2: { s: [{ inc_cold: 12 }, { inc_ward: 11 }, { ward: 14, inc_spell: 6 }], C: [
      ['Sawdust', 'R6', [{ inc_cold: 12 }, { freezeC: 4, inc_cold: 9 }], [['Packed in Salt', { inc_cold: 45, freezeC: 12, more_cold: 12 }]], 'rime'],
      ['The Line', 'L6', [{ inc_ward: 11 }, { ward: 16, inc_ward: 5 }], [['Still Water', { inc_ward: 30, f_momheal: 1, ward: 25 }]]],
      ['Hard Frost', 'R8', [{ inc_cold: 12 }, { inc_spell: 11 }], [['Cold Snap', { more_cold: 13, inc_spell: 28 }]], 'rime'],
      ['Cellar', 'R6', [{ ward: 24 }, { wardrate: 3, inc_ward: 8 }], [['Down Where It Keeps', { more_ward: 18, wardrate: 12 }]], 'salt'],
      ['Black Ice', 'B8', [{ inc_cold: 12 }, { freezeC: 4, inc_ail: 6 }], [['Brittle', { f_frzcrit: 1, more_cold: 11 }], ['Nobody Moves', { c_frz: 42, freezeC: 12 }]], 'rime'],
      ['Clear Glass', 'H7', [{ inc_ward: 11 }, { ward: 14, res_void: 5 }], [['Not a Crack in It', { c_full: 24, inc_ward: 18 }], ['Thick Pane', { dr_full: 14, inc_ward: 25 }]], 'salt']],
      K: [['Thin Ice', { more_ward: 55, more_life: -45, f_wardspell: 1 }], ['Cold Enough', { f_tnofrz: 1, more_cold: 10 }]] },
    3: { s: [{ inc_void: 12 }, { inc_dot: 12 }, { poisonC: 8, inc_ail: 6 }], C: [
      ['Bilge Pump', 'L6', [{ inc_void: 12 }, { poisonC: 8, inc_void: 6 }], [['Bad Water', { inc_void: 30, res_void: 14, more_void: 8 }]], 'murk'],
      ['Silt', 'R6', [{ inc_dot: 12 }, { life: 14, res_void: 6 }], [['Festering', { inc_dot: 34, poisonC: 18 }]]],
      ['Mould', 'R8', [{ inc_ail: 9 }, { inc_dot: 12 }], [['Black Mould', { more_dot: 12, inc_ail: 18 }]], 'murk'],
      ['Leeches', 'S8', [{ inc_void: 10, lok: 2 }, { inc_dot: 12 }], [['Long Goodbye', { ailT: 1, f_dotlife: 1 }]]],
      ['Stillwater', 'B8', [{ inc_void: 12 }, { poisonC: 8, inc_dot: 7 }], [['Head Under', { c_pois: 24, inc_void: 22 }], ['Five Drops', { poisonC: 30, more_void: 10 }]], 'murk'],
      ['Sump', 'Y7', [{ inc_dot: 12 }, { inc_life: 4, res_void: 6 }], [['What the Pump Missed', { c_hurt: 24, inc_dot: 28 }], ['Thick Enough to Stand On', { more_dot: 8, inc_life: 10, dr_dot: 40 }]]]],
      K: [['No Hurry', { more_dot: 50, more_dmg: -25, f_nocrit: 1 }], ['All One Water', { f_allvoid: 1, inc_void: 60, more_void: 35, poisonC: 30 }]] },
    4: { s: [{ toll: 6, inc_minion: 10 }, { life: 18, inc_minion: 9 }, { slpM: 6, inc_minion: 10 }], C: [
      ['Headstones', 'R6', [{ inc_minion: 10 }, { raised: 6, life: 10 }], [['Bone Tithe', { raised: 35, inc_minion: 32, lok: 5 }]], 'dead'],
      ['Lychgate', 'L6', [{ toll: 5, inc_minion: 6 }, { life: 14, inc_minion: 5 }], [['Room for One More', { toll: 32, blows: 1, inc_minion: 18 }]]],
      ['Procession', 'R8', [{ inc_minion: 10 }, { toll: 5, life: 8 }], [['In Step', { more_minion: 12, slpM: 15 }]], 'dead'],
      ['Candle Row', 'S8', [{ inc_minion: 10, ward: 8 }, { inc_minion: 14 }], [['Old Friends', { f_minward: 1, ward: 45, inc_minion: 22 }]]],
      ['Family Plot', 'B8', [{ inc_minion: 14 }, { lok: 3, inc_minion: 8 }], [['Same Again Sunday', { restP: 50, raised: 25, inc_minion: 15 }], ['Old Lessons', { lvl_minion: 1, inc_minion: 10 }]], 'dead'],
      ['Bell Rope', 'H7', [{ inc_minion: 14 }, { cd_ritep: 5, inc_minion: 8 }], [['Answer When Called', { cd_mins: 34, inc_minion: 34 }], ['Take the Weight', { more_taken: -8, inc_life: 12 }]], 'hull']],
      K: [['Let Them Do It', { f_order: 1, more_minion: 10, more_spell: -45, more_attack: -45 }], ['Only Child', { f_tone: 1 }]] },
    5: { s: [{ inc_life: 5, life: 14 }, { armour: 60, inc_def: 6 }, { inc_life: 7 }], C: [
      ['Ribs', 'L6', [{ inc_life: 7 }, { inc_life: 5, life: 14 }], [['Thick Skin', { inc_life: 22, regen: 1.2, life: 30 }]], 'hull'],
      ['Caulking', 'R6', [{ armour: 60, inc_def: 6 }, { inc_def: 9, life: 7 }], [['Double Planking', { armour: 170, block: 8, inc_def: 15 }]]],
      ['Bulkheads', 'R8', [{ armour: 60, life: 9 }, { block: 2, inc_def: 6 }], [['Hit the Harbour Wall', { block: 8, f_riposte: 1, inc_def: 18 }]], 'plate'],
      ['Ballast Hold', 'R6', [{ inc_life: 4, res_fire: 6, res_cold: 6 }, { inc_life: 4, res_light: 6, res_void: 6 }], [['Ballast', { inc_life: 20, res_max: 2, res_void: 12 }]], 'hull'],
      ['Crew Quarters', 'B8', [{ inc_life: 7 }, { regen: .4, life: 12 }], [['Soup Every Night', { regen: 3, lok: 9, inc_life: 14 }], ['Somebody Has to Stay', { more_life: 19 }]], 'hull'],
      ['Keel', 'H7', [{ armour: 60, inc_def: 6 }, { inc_life: 7 }], [['Breathe Out First', { dr_big: 22, armour: 140 }], ['Used to Worse', { more_taken: -11, res_max: 1, armour: 60 }]], 'plate']],
      K: [['Does Not Float', { f_armourall: 1, f_armdmg: 1, f_noeva: 1, armour: 600, inc_def: 100 }], ['Batten Down', { f_tfew: 1 }]] },
    6: { s: [{ bumpP: 7, inc_phys: 10 }, { debtMax: 3, inc_attack: 10 }, { bleedC: 7, inc_phys: 5, life: 14 }], C: [
      ['Whetstone', 'R6', [{ inc_phys: 12 }, { inc_attack: 11 }], [['Cleaver Work', { more_phys: 8, cull: 5 }]], 'knife'],
      ['Market Stalls', 'L6', [{ inc_attack: 11 }, { life: 12, lok: 2 }], [['Market Day', { slateK: 4, inc_attack: 32, lok: 8, bumpP: 20 }]]],
      ['Hooks', 'R8', [{ bleedC: 8, inc_phys: 7 }, { inc_phys: 12 }], [['Deep Cuts', { bleedC: 22, c_bleed: 12, inc_phys: 12 }]], 'knife'],
      ['Drains', 'S8', [{ inc_attack: 11 }, { life: 12, inc_phys: 7 }], [['Thirst', { leech: 2, f_overleech: 1, inc_attack: 26 }]]],
      ['Block and Tackle', 'B8', [{ inc_attack: 11 }, { inc_area: 11 }], [['Follow Through', { inc_area: 22, more_attack: 6 }], ['Put Your Back Into It', { cd_big: 26, inc_attack: 26 }]], 'knife'],
      ['Cutting Floor', 'Y7', [{ inc_phys: 12 }, { crit: 14 }], [['Between the Ribs', { pen: 9, more_attack: 8 }], ['Finish What You Started', { c_hurt: 26, inc_phys: 22 }]]]],
      K: [['Pay the Butcher', { f_blood: 1, more_dmg: -12, more_life: -15 }], ['Interest Only', { f_interest: 1 }]] },
    7: { s: [{ blind: 5, inc_proj: 11 }, { evasion: 40, life: 14 }, { c_slp: 6, inc_dmg: 9 }], C: [
      ['Loose Cobbles', 'L6', [{ inc_proj: 12 }, { inc_dmg: 8 }], [['Good Arm', { t_hidden: 15, inc_proj: 34, crit: 14 }]], 'throw'],
      ['Back Doors', 'R6', [{ evasion: 40, inc_def: 6 }, { inc_def: 9, life: 7 }], [['Knows the Way Out', { evasion: 160, f_dodgemom: 1, blind: 25, inc_dmg: 22, life: 25 }]]],
      ['Washing Lines', 'R8', [{ inc_proj: 12 }, { inc_attack: 11 }], [['One in the Sleeve', { proj: 1, inc_proj: 10 }]], 'throw'],
      ['Short Cuts', 'R6', [{ inc_dmg: 8 }, { evasion: 30, inc_dmg: 4 }], [['Easy Breathing', { haste: 1, inc_dmg: 14 }]], 'slip'],
      ['Dark Corners', 'B8', [{ inc_proj: 12 }, { inc_dmg: 8 }], [['From Behind', { c_fresh: 28, inc_dmg: 15 }], ['From the Far End', { c_far: 28, inc_proj: 16 }]], 'throw'],
      ['Quick Exit', 'H7', [{ evasion: 40, inc_def: 6 }, { inc_dmg: 8 }], [['Already Gone', { dr_kill: 14, evasion: 150 }], ['Left Hand, Right Hand', { cd_alt: 24, inc_dmg: 15 }]], 'slip']],
      K: [['Throw Everything', { proj: 2, chain: 1, more_proj: -12 }], ['False Papers', { f_papers: 1, draw: -1 }]] },
  };
  // the quarters between: a, b are the districts either side. Two clusters on the road out, one keystone at the end of it
  const Q = [
    { a: 0, b: 3, s: [{ burnC: 6, poisonC: 6, inc_dot: 6 }, { inc_dot: 12 }], C: [['Pitch Pots', 'R6', [{ inc_dot: 12 }, { burnC: 6, poisonC: 6, inc_ail: 5 }], [['Everything Sticks', { burnC: 14, poisonC: 14, inc_ail: 10, inc_dot: 12 }]], 'murk'], ['Tar Barrels', 'B8', [{ inc_dot: 12 }, { inc_fire: 7, inc_void: 7 }], [['Boil It Down', { more_dot: 9, gain_fire: 9 }], ['Smoke on the Water', { gain_void: 10, c_burn: 16 }]], 'cinder']], K: ['Tar and Match', { f_ttar: 1 }] },
    { a: 3, b: 4, s: [{ inc_minion: 9, inc_dot: 6 }, { life: 14, res_void: 6 }], C: [['Shallow Graves', 'R6', [{ inc_minion: 13 }, { poisonC: 7, inc_dot: 7 }], [['Unmarked', { inc_minion: 28, inc_dot: 26, poisonC: 12 }]], 'dead'], ['Sick House', 'B8', [{ inc_minion: 13 }, { inc_dot: 12 }], [['Catching', { poisonC: 22, more_minion: 7, more_dot: 7 }], ['Shared Bed', { more_minion: 12, res_void: 15 }]], 'murk']], K: ['Held Under', { ailT: 3, more_dot: -34 }] },
    { a: 4, b: 2, s: [{ inc_minion: 9, inc_cold: 6 }, { inc_minion: 8, ward: 10 }], C: [['Cold Pews', 'R6', [{ inc_minion: 13 }, { freezeC: 4, inc_cold: 9 }], [['Blue Fingers', { inc_minion: 36, freezeC: 12, inc_cold: 24, more_minion: 5 }]], 'rime'], ['Chancel', 'B8', [{ inc_minion: 13 }, { inc_ward: 11 }], [['Kneel Carefully', { c_frz: 30, more_minion: 11 }], ['The Choir Keeps Its Coats On', { inc_ward: 24, inc_minion: 38 }]], 'dead']], K: ['Cold Hands', { f_tcold: 1, freezeC: 10 }] },
    { a: 2, b: 5, s: [{ ward: 12, armour: 28 }, { inc_ward: 7, inc_life: 3 }], C: [['Salt Pans', 'R8', [{ inc_ward: 8, inc_def: 5 }, { ward: 14, armour: 25 }], [['Salt the Planks', { armour: 130, ward: 45, inc_def: 12, inc_ward: 14 }]], 'salt'], ['Brine Sheds', 'B8', [{ inc_ward: 11 }, { armour: 60, life: 9 }], [['Nothing Gets In', { block: 8, dr_full: 9, inc_ward: 12 }], ['Crusted Over', { inc_ward: 24, inc_def: 30, res_max: 1 }]], 'plate']], K: ['Nobody Aboard', { f_ci: 1, more_ward: -12 }] },
    { a: 5, b: 6, s: [{ inc_life: 4, inc_attack: 6 }, { armour: 30, inc_phys: 6 }], C: [['Capstan', 'R6', [{ inc_life: 4, inc_attack: 6 }, { inc_attack: 11 }], [['Haul Away', { inc_life: 12, inc_attack: 30, regen: .8 }]], 'hull'], ['Rope Store', 'B8', [{ inc_attack: 11 }, { inc_life: 7 }], [['Rope Burn', { bleedC: 20, c_wound: 26, life: 25 }], ['Shoulder to It', { more_attack: 7, armour: 150, inc_life: 6 }]], 'knife']], K: ['Pay It Off Slowly', { f_nohit: 1, regen: 2 }] },
    { a: 6, b: 7, s: [{ inc_phys: 7, inc_proj: 6 }, { crit: 14 }], C: [['Knife Grinders', 'R8', [{ crit: 20 }, { inc_phys: 12 }], [['Quick With a Knife', { crit: 65, inc_phys: 26, more_attack: 8 }]], 'throw'], ['Glue Works', 'B8', [{ critm: 7 }, { inc_attack: 11 }], [['Under the Arm', { critm: 40, c_bleed: 24 }], ['Handful of Nails', { inc_proj: 28, add_phys: 13, more_proj: 5 }]], 'knife']], K: ['Call It Again', { f_lucky: 1, critm: -10 }] },
    { a: 7, b: 1, s: [{ crit: 14 }, { evasion: 28, inc_light: 6 }], C: [['Chimney Pots', 'R6', [{ crit: 20 }, { inc_light: 12 }], [['Rod in Each Hand', { crit: 60, inc_light: 28, more_light: 6 }]], 'throw'], ['Weathercocks', 'B8', [{ critm: 7 }, { evasion: 30, inc_dmg: 5 }], [['Point at the Tall One', { critb: 3, critm: 30 }], ['Hop the Gap', { chain: 1, evasion: 90 }]], 'storm']], K: ['Round and Round', { f_selfchain: 1, more_dmg: -24 }] },
    { a: 1, b: 0, s: [{ inc_spell: 11 }, { burnC: 5, shockC: 5, inc_dmg: 5 }], C: [['Lamp Oil', 'R6', [{ inc_spell: 11 }, { inc_area: 11 }], [['Red Sky, Yellow Sky', { gain_light: 7, gain_fire: 7, inc_spell: 14 }]], 'storm'], ['Flag Locker', 'B8', [{ inc_spell: 11 }, { inc_dmg: 8 }], [['Semaphore', { cd_alt: 22, inc_spell: 20 }], ['Light Both Ends', { inc_area: 26, more_spell: 8 }]], 'cinder']], K: ['Strange Weather', { cd_pay: 90, inc_ail: 30, more_dmg: -6 }] },
  ];
  // the middle: eight small rooms about how you play a hand, and four keystones round the well
  const MID = [
    ['Ink Room', 'R8', [{ cd_inkp: 5 }, { inc_dmg: 11 }], [['Indelible', { cd_inkp: 26, inc_dmg: 14 }]], 'cards'],
    ['Vestry', 'R6', [{ cd_ritep: 6, inc_dmg: 4 }, { inc_dmg: 11 }], [['Loud Amen', { cd_ritep: 30, c_rite: 22 }]], 'rites'],
    ['Taproom', 'R6', [{ flask: 8, life: 9 }, { inc_life: 4, inc_dmg: 4 }], [['One for the Road', { flask: 30, cd_tonic: 1, inc_life: 18 }]], 'hull'],
    ['Diving Bell', 'R6', [{ inc_dmg: 11 }, { life: 24 }], [['Bottom of the Lungs', { cd_bank: 2, c_empty: 24, inc_dmg: 12 }]], 'breath'],
    ['Card Table', 'B8', [{ inc_dmg: 11 }, { cd_first: 6 }], [['Saved for Last', { cd_last: 42, inc_dmg: 16 }], ['Strong Opening', { cd_first: 38, inc_dmg: 16 }]], 'cards'],
    ["Lookout's Chair", 'R6', [{ c_kill: 5 }, { inc_dmg: 11 }], [['Following Sea', { c_sw: 18, haste: 1 }]], 'breath'],
    ['Coat Hooks', 'R6', [{ c_hand: 6 }, { life: 9, inc_dmg: 4 }], [['Something in Every Pocket', { c_hand: 26, cd_keep: 1, inc_dmg: 14 }]], 'slip'],
    ['Piano', 'B8', [{ inc_dmg: 11 }, { cd_diff: 2, inc_dmg: 3 }], [['Something for Everybody', { cd_diff: 12, inc_dmg: 12 }], ['That One Again', { cd_same: 10, inc_dmg: 12 }]], 'rites'],
  ];
  const MIDK = [['Wet Ink', { f_tink: 1 }], ['Say It Twice', { f_trite: 1 }], ['Hold Your Breath', { f_tbreath: 1, cd_bank: 2, mana: -1 }], ['Empty Pockets', { f_tempty: 1, draw: -1 }]];
  const ROAD = [{ c_wall: 5, inc_dmg: 7 }, { life: 14, inc_life: 3 }, { res_fire: 6, res_cold: 6, crewP: 8 }, { res_light: 6, res_void: 6, life: 7 }];

  // ---- the shapes a cluster can take. [x, y, notable?], entrance first and at the bottom; L: links; F: the way out at the far side; o: centre of the ring, if it is one ----
  const ring = (n, R, nt) => ({ p: Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [-Math.sin(a) * R, Math.cos(a) * R, nt.includes(i) ? 1 : 0]; }), L: Array.from({ length: n }, (_, i) => [i, (i + 1) % n]), F: n / 2, R, m: 1 });
  const SH = {
    R6: ring(6, 53, [3]), R8: ring(8, 63, [4]), B8: ring(8, 65, [3, 5]),
    L6: { p: [[0, 60, 0], [-37, 28, 0], [37, 28, 0], [-41, -14, 0], [41, -14, 0], [0, -54, 1]], L: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5]], F: 5, m: 1 },
    H7: { p: [[0, 62, 0], [-45, 43, 0], [45, 43, 0], [-62, -2, 0], [62, -2, 0], [-41, -48, 1], [41, -48, 1]], L: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6]], F: 6, R: 62, m: 1 },
    Y7: { p: [[0, 60, 0], [0, 24, 0], [-37, 2, 0], [37, 2, 0], [-50, -42, 1], [50, -42, 1], [0, -18, 0]], L: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [1, 6]], F: 5 },
    S8: { p: [[0, 66, 0], [-46, 47, 0], [-66, 2, 0], [-47, -45, 0], [0, -64, 0], [46, -44, 0], [58, 2, 0], [8, 2, 1]], L: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]], F: 4 },
  };
  // ---- geometry ----
  const R1 = 440, sw = r => r > R1 ? (r - R1) * .0135 : (r - R1) * .05, at = (r, d) => { const a = (d + sw(r)) * Math.PI / 180; return [Math.sin(a) * r, -Math.cos(a) * r]; };
  const add = (s, t, n, m, [x, y], o) => { const q = { id: N.length, s, k: N.length, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, adj: [], t, n, m, ...o }; N.push(q); return q.id; };
  const link = (a, b, c) => { if (N[a].adj.includes(b)) return; N[a].adj.push(b); N[b].adj.push(a); const A = N[a], B = N[b], ra = Math.hypot(A.x, A.y), rb = Math.hypot(B.x, B.y); ED.push(c ? { a, b, cx: c[0], cy: c[1], r: c[2] } : Math.abs(ra - rb) < 1 && ra > 60 ? { a, b, cx: 0, cy: 0, r: (ra + rb) / 2 } : { a, b }); };
  // sets a cluster down with its entrance turned towards a stone already laid
  const lay = (s, [n, shape, pool, nots, moor], [cx, cy], from, exitTo) => {
    const G = SH[shape], f = N[from], a = Math.atan2(f.y - cy, f.x - cx) - Math.PI / 2, c = Math.cos(a), q = Math.sin(a), id = CL.length, ids = [], flip = exitTo && ((exitTo[0] - cx) * c + (exitTo[1] - cy) * q) < 0 ? -1 : 1; let k = 0, j = 0;
    for (const [x0, y, nt] of G.p) { const x = x0 * flip, P = [cx + x * c - y * q, cy + x * q + y * c]; ids.push(nt ? add(s, 'notable', nots[k][0], nots[k++][1], P, { cl: id }) : add(s, 'small', n, pool[j++ % pool.length], P, { cl: id })); }
    for (const [u, v] of G.L) link(ids[u], ids[v], G.R && Math.abs(Math.hypot(...G.p[u].slice(0, 2)) - G.R) < 1.5 && Math.abs(Math.hypot(...G.p[v].slice(0, 2)) - G.R) < 1.5 ? [cx, cy, G.R] : null);
    link(from, ids[0]); CL.push({ id, s, n, x: cx, y: cy, r: 74, ids, moor: moor && G.m ? moor : null }); return { id, ids, F: ids[G.F], E: ids[0] };
  };
  const side = (r, off, A) => at(r, A + off / r * 180 / Math.PI); // off to the side of the high street by this much
  // ---- the ring road, and the well in the middle ----
  const byP = p => SECT.findIndex((S, i) => i < 8 && S.p === p), G0 = [], RR = [], START = {}, own = Object.fromEntries(Object.entries(CLASSES).map(([k, c]) => [c.sec, k]));
  for (let j = 1; j < 33; j++) { const i = j % 32, p = i / 4, s = byP(Math.floor(p)); if (i % 4 === 0) { const c = own[s]; G0[p] = RR[i] = add(s, 'small', SECT[s].n + ' Gate', D[s].s[0], at(R1, p * 45), c ? { start: c } : { gate: 1 }); if (c) START[c] = N.length - 1; } else RR[i] = add(16, 'small', 'Ring Road', ROAD[(i + (i >> 2)) % 4], at(R1, p * 45)); } // the first gate is laid last, so no start has the number it had on the old plan
  for (let i = 0; i < 32; i++) link(RR[i], RR[(i + 1) % 32]);
  const well = []; for (let i = 0; i < 16; i++) well.push(add(16, 'small', 'Well Steps', ROAD[(i * 3 + (i >> 1)) % 4], at(172, i * 22.5)));
  for (let i = 0; i < 16; i++) link(well[i], well[(i + 1) % 16]);
  MID.forEach((C, i) => { const A = 22.5 + 45 * i, st = add(16, 'small', C[0], C[2][0], at(389, A)); link(RR[i * 4 + 2], st); const c = lay(16, C, at(286, A), st); link(c.F, well[i * 2 + 1]); });
  MIDK.forEach(([n, m], i) => { const A = i * 90, st = add(16, 'small', 'Well Steps', { inc_dmg: 5, life: 8 }, at(128, A)); link(well[i * 4], st); link(st, add(16, 'key', n, m, at(74, A))); });
  // ---- eight districts and the quarters between ----
  const HI = [], X1 = [], X2 = [], spine = [505, 598, 708, 820, 932, 1018];
  for (let p = 0; p < 8; p++) {
    const s = byP(p), A = p * 45, d = D[s], S = [G0[p]]; spine.forEach((r, i) => { S.push(add(s, 'small', SECT[s].n + ' High Street', d.s[i % 3], at(r, A))); link(S[i], S[i + 1]); }); HI.push(S);
    const [Ar, Al, Br, Bl, Cr, Cl] = d.C; lay(s, Ar, side(600, 112, A), S[2]); const al = lay(s, Al, side(600, -112, A), S[2]); const sk = add(s, 'socket', 'Jewel socket', {}, side(704, -205, A)); link(al.F, sk);
    lay(s, Bl, side(822, -124, A), S[4]);
    // first arc, out to the quarter on the right
    const arc = [1, 2, 3].map(i => add(s, 'small', SECT[s].n + ' Terrace', d.s[(i + 1) % 3], at(708, A + 22.5 * i / 4))); link(S[3], arc[0]); link(arc[0], arc[1]); link(arc[1], arc[2]); X1.push(arc);
    const br = lay(s, Br, side(822, 122, A), arc[1]), k2 = side(968, 232, A), b1 = add(s, 'small', d.C[2][0], d.s[0], side(906, 160, A)); link(br.F, b1); const b2 = add(s, 'small', d.C[2][0], d.s[1], side(938, 188, A)); link(b1, b2); link(b2, add(s, 'key', d.K[1][0], d.K[1][1], k2));
    // the far end: two large clusters, and the district's own keystone reached round the outside of either
    const top = at(1252, A), cr = lay(s, Cr, side(1098, 132, A), S[6], top), cl = lay(s, Cl, side(1098, -132, A), S[6], top), key = add(s, 'key', d.K[0][0], d.K[0][1], top);
    for (const [c, q] of [[cr, 1], [cl, -1]]) { const u = add(s, 'small', SECT[s].n + ' Sea Wall', d.s[q > 0 ? 0 : 1], side(1216, 128 * q, A)), v = add(s, 'small', SECT[s].n + ' Sea Wall', d.s[2], side(1248, 68 * q, A)); let b = null, bd = 1e9; for (const i of c.ids) if (N[i].t !== 'x') { const e = Math.hypot(N[i].x - N[u].x, N[i].y - N[u].y); if (e < bd) { bd = e; b = i; } } link(b, u); link(u, v); link(v, key); }
  }
  for (let p = 0; p < 8; p++) {
    const q = Q[p], s = 8 + p, M = p * 45 + 22.5, r = [523, 612, 708].map((r, i) => add(s, 'small', SECT[s].n, i === 1 ? D[q.b].s[0] : i ? q.s[0] : D[q.a].s[0], at(r, M))); link(RR[p * 4 + 2], r[0]); link(r[0], r[1]); link(r[1], r[2]); link(X1[p][2], r[2]);
    const c1 = lay(s, q.C[0], at(821, M), r[2]), x = add(s, 'small', SECT[s].n, q.s[1], at(932, M)), y = add(s, 'small', SECT[s].n, q.s[0], at(1012, M)); link(c1.F, x); link(x, y);
    // second arc, in from the next district round
    const s2 = byP((p + 1) % 8), arc = [1, 2, 3].map(i => add(s2, 'small', SECT[s2].n + ' Terrace', D[s2].s[(i + 2) % 3], at(932, M + 22.5 * i / 4))); link(x, arc[0]); link(arc[0], arc[1]); link(arc[1], arc[2]); link(arc[2], HI[(p + 1) % 8][5]);
    if (p % 2) { const j = add(s, 'socket', 'Jewel socket', {}, side(1014, 80, M)); link(y, j); }
    const c2 = lay(s, q.C[1], at(1112, M), y), z = add(s, 'small', SECT[s].n, q.s[1], at(1212, M)); link(c2.F, z); link(z, add(s, 'key', q.K[0], q.K[1], at(1274, M)));
  }
  return [N, CL, ED, START];
})();

// ---------- how fast a salvor grows ----------
// Level is what the player sees. depthOf is how far down that level has taken them, on the scale monsters and gems are written in: it rises fast to about level 43, then slowly, so the long road to 100 is mostly points
const depthOf = l => l <= 43 ? 1 + (l - 1) * 1.75 : 74.5 + (l - 43) * .45;
const lvlOf = d => d <= 74.5 ? 1 + (d - 1) / 1.75 : 43 + (d - 74.5) / .45; // the other way round
const SUPL = [6, 14, 24]; // the levels that open the third, fourth and fifth support socket
// experience: what an ordinary kill is worth by tier, and how many maps at the usual depth each level should take
const killXp = t => 2 * Math.pow(1.075, Math.min(t, 60));
const usualTier = l => Math.max(1, Math.min(16, (depthOf(l) - 2) / 4.3));
const mapsFor = l => l < 2 ? .4 : l < 4 ? .62 : l < 30 ? .72 + l * .012 : l < 60 ? 1.15 + (l - 30) * .062 : l < 80 ? 3.1 + (l - 60) * .11 : l < 90 ? 5.6 + (l - 80) * .6 : 13 + (l - 90) * 3;
const mapXp = t => killXp(t) * (72 + 6.2 * Math.min(t, 16));
const xpFade = (l, t) => Math.max(.15, 1 - Math.max(0, usualTier(l) - Math.min(t, 16) - 3) * .14); // shallow water teaches an old hand little
const PAGES = { n: 6, min: 6, pct: 5, sure: 25 }; // loose pages of the street plan: percent chance after a won map of this tier or deeper, and how many such maps make one certain

// ---------- what the engine asks of the tree. Every keystone rule above is applied here ----------
const TR = {
  start: cls => TREE_START[cls],
  // moorings that hold: the whole cluster is taken. h.moor is { cluster id: choice }
  held(h) { const M = h.moor, o = []; if (!M) return o; let T = null; for (const c in M) { const C = TREE_CL[c]; if (!C?.moor || !MOOR[C.moor].o[M[c]]) continue; T = T || new Set(h.tree); if (C.ids.every(i => T.has(i))) o.push([+c, C.moor, M[c]]); } return o; },
  mods: h => TR.held(h).map(([, f, i]) => MOOR[f].o[i][1]),
  full: (h, c) => TREE_CL[c].ids.every(i => h.tree.includes(i)),
  // choices left at this mooring: a line tied somewhere else is gone from here
  taken: (h, c) => { const f = TREE_CL[c].moor; return TR.held(h).filter(([k, g]) => g === f && k !== +c).map(x => x[2]); },
  tie(h, c, i) { const C = TREE_CL[c]; if (!C?.moor || !TR.full(h, c) || !MOOR[C.moor].o[i] || TR.taken(h, c).includes(i)) return false; h.moor = h.moor || {}; h.moor[c] = i; return true; },
  // moorings waiting for a choice
  open: h => TREE_CL.filter(C => C.moor && h.moor?.[C.id] == null && TR.full(h, C.id)),
  // drop choices whose cluster has been broken up
  tidy(h) { const ok = new Set(TR.held(h).map(x => x[0])); for (const c in h.moor || {}) if (!ok.has(+c)) delete h.moor[c]; },
  // a tree from before the stones moved is handed back whole, once
  migrate(h) {
    if (h.tv !== TREE_V || !Array.isArray(h.tree) || h.tree.length && h.tree[0] !== TREE_START[h.cls]) { const had = (h.tree || []).length > 1; // an old save may have been given today's number by mend(), so the start is checked as well
      h.tree = [TREE_START[h.cls]]; h.moor = {}; h.plansT = []; h.tv = TREE_V; if (had) h.treeNote = 1; }
    if (!h.tree.length) h.tree = [TREE_START[h.cls]];
    if (h.tree.length > 1) { const S = new Set(h.tree), seen = new Set([h.tree[0]]), q = [h.tree[0]]; while (q.length) for (const a of TREE[q.pop()].adj) if (S.has(a) && !seen.has(a)) { seen.add(a); q.push(a); } if (seen.size < h.tree.length) h.tree = h.tree.filter(i => seen.has(i)); }
    if (!h.moor || typeof h.moor !== 'object') h.moor = {}; if (!Array.isArray(h.plansT)) h.plansT = []; return h;
  },
  stats(S) { if (S.f_tpowder) { S.expC = Math.max(100, S.expC); S.expP *= .6; } if (S.f_trite) S.cd_echor = 100; return S; },
  skill(S) { if (S.f_tnofrz) { S.more_cold *= 1 + Math.min(60, Math.max(0, S.freezeC)) / 100; S.freezeC = 0; } },
  build(D) { const S = D.S; if (S.f_tone) { if (D.K.main?.minion) S.f_overkill = 1; const f = 1 + .6 * Math.max(0, D.cap - 1); D.cap = Math.min(1, D.cap); for (const k in D.K) { const I = D.K[k]; if (I?.minion) { for (const t of TYPES) I.raw[t] *= f; I.total *= f; } } } },
  cost(C, card, c) { const S = C.S; if (S.f_trite && card.s === 'rite' && !S.f_riteFree) c++; if (S.f_tfour) { if (C.played === 3) return 0; if (!C.played) c++; } return c; },
  // x: what the card in play knows about itself, or null for minions and other strikes that come from no card
  mine(C, I, e, x) {
    const S = C.S; let m = 1; if (S.f_ttar) m *= e?.burn && e.pois.length ? 1.35 : .9; if (S.f_tcold && I.minion && e && (e.frz > 0 || e.chill > 0)) m *= 1.7;
    if (x) { if (S.f_tbreath) m *= 1 + Math.min(75, 15 * Math.max(0, Math.floor(x.left))) / 100; if (S.f_tink) m *= x.card.ink ? 1.3 : .7; if (S.f_tfour && x.idx === 3) m *= 1.6; } return m;
  },
  guard: C => C.S.f_tfew && C.played <= 3 ? .65 : 1,
  struck(C, I, e) { if (C.S.f_tcold && I.minion && I.raw.cold > 0 && !e.chill) { e.chill = 2; C.emit({ t: 'ail', id: e.id, k: 'chill' }); } },
  finish(C) { if (C.S.f_tempty && !C.hand.length && !C.emptied && !C.over) { C.emptied = 1; C.drawN(3); } },
  // rough worth of the rules above, for power() and for every preview built on it
  worth(S, D) {
    const M = D.K.main, a = k => Math.min(1, Math.max(0, M?.S[k] || 0) / 100); let f = 1; if (S.f_ttar) f *= 0.9 + .45 * (M?.raw?.fire > 0 ? a('burnC') : 0) * (M?.sk.dot ? 1 : a('poisonC')); if (S.f_tcold && M?.minion) f *= 1 + .7 * Math.min(.8, a('freezeC') + (M.raw.cold > 0 ? .5 : 0)); if (S.f_tbreath) f *= 1 + Math.min(.75, .15 * Math.max(0, D.mana - (M?.cost || 1)) * .5); if (S.f_tink) { const n = typeof IT !== 'undefined' && IT.inkShare || 0; f *= .7 + .6 * n; }
    if (S.f_tfour) f *= 1.16; if (S.f_trite) f *= 1.05; if (S.f_tempty) f *= 1 + .06 * Math.min(4, Math.max(1, 9 - D.draw)); if (S.f_twind) f *= 1.03; return f;
  },
  tough: S => S.f_tfew ? .8 : 1,
  // after a won map: a page of the street plan turns up, by luck or by patience
  page(h, tier) { if (tier < PAGES.min || (h.pages || 0) >= PAGES.n) return false; h.pageAt = (h.pageAt || 0) + 1; if (h.pageAt < PAGES.sure && rng() * 100 >= PAGES.pct) return false; h.pageAt = 0; h.pages = (h.pages || 0) + 1; h.bonusPts++; return true; },
};
if (typeof module !== 'undefined') module.exports = { TREE_V, TREE_RULES, SECT, MOOR, TREE, TREE_CL, TREE_E, TREE_START, TR, depthOf, lvlOf, SUPL, killXp, usualTier, mapsFor, mapXp, xpFade, PAGES };
