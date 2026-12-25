'use strict';
// GRAVETIDE 2.0 - endgame content tables. Loads after data.js and before engine.js.
// May use names from data.js. Must not use names from engine.js.
// NOTE: data.js already owns the name RIVALS (barks), so the six named rivals are SALVORS here.
if (typeof UNIQ === 'undefined' && typeof require !== 'undefined') Object.assign(globalThis, require('./data.js'));

// ================= effect keys =================
// One vocabulary for lures (fx), chart modifiers (m and pay) and Soundings (fx). Add all sources together, then read.
// Percent values are plain numbers: 40 means 40%. Where a value is a rule, 1 means on.
const EFFECT = {
  // --- chance of a mechanic, in points added to MECH[k].base. 100 or more is certain, and the part over 100 is the chance of a second, then a third. Never more than 3
  rift: 'chance of a Rip', vault: 'chance of a Sealed Hold', rival: 'chance of a Rival', shrine: 'chance of a Shrine', bell: 'chance of a Drowned Bell', fog: 'chance of Fog',
  // --- payouts: percent more, additive with each other
  iiq: 'percent more of everything that falls: salt, embers, gems, charts, lures, letters, inks, and half as much on worn items', iir: 'percent more chance of the best tier on every line, and its square root on Named finds', gear: 'percent more leaders who wear something', uniq: 'percent more chance of a Named item',
  letters: 'percent more letters', charts: 'percent more charts, not counting the one a boss always drops', embers: 'percent more embers', lures: 'percent more lures', gems: 'percent more gems', glass: 'percent more Rip Glass', kept: 'percent more chance of a Kept, multiplying every source except letters',
  pack: 'percent more monsters in each ordinary wave', rares: 'percent more magic and rare monsters', boss: 'boss has this percent more life; from chart modifiers it also deals this percent more damage',
  // --- drops made better
  bossn: 'the boss chest shows this many more things', bossc: 'this many more embers a map, unless there is no boss', bossu: 'points added to the chance of a Named item', boss2: '1: you keep one more thing from the boss chest, and he leaves a second chart',
  bossagain: '1: when the boss dies it stands up once at 50% life, leaves what it carried a second time, and you keep one more thing from its chest',
  riftsize: 'percent more monsters in a Rip', riftq: 'percent more Rip Glass and jewels from a Rip', riftdmg: 'percent more damage dealt by Rip monsters', riftall: '1: every ordinary wave is a Rip wave as well: its size, its drops, its Glass. No separate Rip is added',
  vaultn: 'Sealed Holds carry this many more items', vaultc: 'Sealed Holds carry this many more embers', vaultx: 'the contents of each Sealed Hold are rolled and dropped this many times in all',
  rivalr: 'Rivals carry this many more items', rivalu: 'points added to the chance that a Rival wears one of his own Named items (base LOOT.rival)',
  shrinep: 'percent stronger Shrine blessings; one-point blessings give 12% more damage as well', shrineall: '1: every ordinary wave brings a Shrine',
  tolls: 'percent more tolls', bellcost: 'percent change to every Bell price', bellhold: 'how many more offers you may hold (base 1)', nobellre: '1: Bell offers cannot be rerolled', bellgift: '1: the first offer you take at each Bell costs no tolls',
  fogstep: 'Fog starts this many steps thick for rewards, while monsters start at none', fogmax: 'Fog can thicken this many more times (base 5)', fogsoft: 'points off the 8% by which each step strengthens monsters', fogall: '1: the whole map is in Fog from the first wave. It is not offered and cannot be refused, and one step is added each turn to the usual limit',
  ownpost: 'percent chance that a letter is drawn from this location\'s own list; otherwise it is drawn as usual', letterpair: 'percent chance that a letter drops as two of the same',
  chartup: 'percent chance that a dropped chart is one tier higher, up to 16', chartq: 'dropped charts have this much quality', chartrare: '1: dropped charts are already rare', chartfav: '1: every dropped chart is for a favoured location; with none marked, for this location', chartsame: '1: the boss always drops one chart of this location, one tier higher up to 16, and no other charts drop',
  emberfine: 'percent chance that a Flux Ember falls as one of the other three', emberpair: 'percent chance that an ember drops as two of the same',
  uniqpair: '1: each Named item that falls in a map falls with a second, different one', gempick: 'how many gems are offered at the end of a map in place of 3', gemkeep: 'how many of those you keep in place of 1',
  haste: 'Second Wind needs this many fewer kills', modpay: 'percent more payout from every chart modifier', modskip: 'this many dangers on each chart, lightest first, pay but have no danger',
  // --- rules that change the map
  nocap: '1: no boss wave. The map is won when the last ordinary wave falls. Its last kill drops the chart the boss would have dropped', lureslot: 'this many more lure slots', nolure: '1: lures cannot be set',
  nogear: '1: Found items do not drop from anything', onetrade: '1: only the mechanic with the most points in its Soundings group can appear (ties: the first in MECH order). It always appears, twice. Lures for other mechanics do nothing',
  // --- dangers (chart modifiers). The first fourteen are the old MAPMOD keys and mean what they did
  mhp: 'percent more monster life', mdmg: 'percent more monster damage', msp: 'monsters move this many more squares', r_fire: 'monster cinder resistance', r_cold: 'monster rime resistance', r_light: 'monster storm resistance', r_void: 'monster murk resistance', r_phys: 'monster iron resistance',
  p_res: 'added to all your resistances', p_draw: 'added to cards drawn each turn', p_heal: 'on: healing is halved', mburn: 'monster hits burn you for this percent of the hit, each turn for 2 turns', nofrz: '1: monsters cannot be frozen, and bosses cannot be chilled by freezing', nowd: '1: ward does not recharge',
  mtrait: 'magic and rare monsters have this many more traits', mregen: 'monsters and bosses restore this percent of maximum life at the start of their turn, stopped by a poison, burn or bleed', rise: 'percent chance that a plain monster gets up once where it fell, at half life, dropping nothing the second time', rush: 'turns taken off the 5 a wave waits before the next arrives, never below 2',
  tide: 'the tide starts to rise this many turns sooner (base: after turn 10 on one wave)', mcrit: 'percent less extra damage taken by monsters from critical hits', guards: 'this many rare monsters arrive with the boss', p_mana: 'added to your breath each turn, never below 1', p_flask: 'percent fewer flask charges gained', p_haste: 'Second Wind needs this many more kills', p_rope: 'added to your ropes for the map, never below 1',
};
// how each payout reads in the interface. {v} is the number
const PAYTEXT = {
  iiq: '{v}% more of everything', iir: '{v}% better finds', gear: '{v}% more worn items', uniq: '{v}% more chance of a Named item', letters: '{v}% more letters', charts: '{v}% more charts', embers: '{v}% more embers', lures: '{v}% more lures', gems: '{v}% more gems', glass: '{v}% more Rip Glass', kept: '{v}% more chance of a Kept', pack: '{v}% more monsters',
};

// ================= mechanics =================
// base: percent chance on a map of tier 2 or more with nothing added. own: what it is the best place to find
const MECH = {
  rift: { n: 'Rip', base: 18, lure: 'rip', own: ['jewels', 'Rip Glass'], d: 'Extra monsters, packed close together. It closes after 3 turns.', say: 'Fishing nets and chair legs are going round in the water.' },
  vault: { n: 'Sealed Hold', base: 16, lure: 'hold', own: ['embers', 'lures'], d: 'Kill the guards to open the hold.', say: "The lid is nailed down, with a ship's name chalked on it." },
  rival: { n: 'Rival', base: 10, lure: 'rival', own: ['the Named items they wear'], d: 'Somebody else after the same things. You can see what he is wearing.', say: 'There are fresh boot prints ahead of yours.' },
  shrine: { n: 'Shrine', base: 18, lure: 'shrine', own: ['speed', 'strength'], d: 'A blessing until the map ends.', say: 'Somebody has left a saucer of milk here.' },
  bell: { n: 'Drowned Bell', base: 12, lure: 'bell', own: ['a choice of six rewards'], d: 'Each kill earns tolls. When the map is clear, spend them at the Bell.', say: 'It rings each time something dies near it.' },
  fog: { n: 'Fog', base: 12, lure: 'fog', own: ['letters', 'drowned things'], d: 'You can walk in or go round. Each turn it thickens: monsters grow 8% stronger and the reward improves. Clear it within 5 turns to keep the reward.', say: 'There is a rowing boat tied up just inside it.' },
};
// Fog reward after each step. Bonuses replace the step before, and apply to everything the Fog wave drops
// The wave must be cleared before the step limit runs out; if it is not, the Fog lifts, its monsters stay and the step reward is lost (never with fogall)
const FOGSTEPS = [
  { n: 'Thin', letters: 50, add: 'nothing extra' }, { n: 'Light', letters: 100, letter: 1, add: '1 letter' }, { n: 'Thick', letters: 150, letter: 1, cor: 1, add: '1 letter and 1 drowned item' },
  { n: 'Heavy', letters: 220, letter: 2, cor: 1, add: '2 letters and 1 drowned item' }, { n: 'Dense', letters: 300, letter: 3, cor: 1, coru: 25, add: '3 letters, 1 drowned item and a 25% chance of a drowned Named item' },
  { n: 'Blind', letters: 380, letter: 4, cor: 2, coru: 40, add: '4 letters, 2 drowned items and a 40% chance of a drowned Named item' }, { n: 'White', letters: 460, letter: 5, cor: 2, coru: 60, add: '5 letters, 2 drowned items and a 60% chance of a drowned Named item' }, { n: 'Solid', letters: 550, letter: 6, cor: 2, coru: 100, add: '6 letters, 2 drowned items and a drowned Named item' },
]; // letter: sure letters. cor: sure corrupted rares. coru: percent chance of a corrupted unique
// Drowned Bell. A typical T10 map leaves about 110 tolls
const BELL = {
  toll: [1, 2, 6, 20], offers: 6, free: 1, reroll: 15, // tolls left by a plain, magic, rare or boss kill; offers shown; free rerolls; price of each one after
  // k: what is offered. w: weight. c: price in tolls. min: lowest map tier it appears on
  pool: [
    { k: 'cur', id: 'flux', n: 2, w: 12, c: 30 }, { k: 'cur', id: 'graft', n: 1, w: 9, c: 25 }, { k: 'cur', id: 'hollow', n: 1, w: 6, c: 30 }, { k: 'cur', id: 'zenith', n: 1, w: 6, c: 45 },
    { k: 'chart', n: 2, w: 10, c: 30, d: 'Two charts of favoured locations at this tier' }, { k: 'lure', g: 1, n: 2, w: 9, c: 35 }, { k: 'lure', g: 2, n: 1, w: 6, c: 60, min: 4 }, { k: 'lure', g: 3, n: 1, w: 2, c: 150, min: 8 },
    { k: 'letter', own: 1, n: 1, w: 12, c: 50, d: "A letter from this location's own list" }, { k: 'letter', pinned: 1, n: 1, w: 5, c: 80, d: 'The letter you have pinned' }, { k: 'gem', n: 1, w: 7, c: 40 }, { k: 'glass', n: 15, w: 6, c: 45, min: 4 },
    { k: 'unique', n: 1, w: 5, c: 110, d: 'A Named item you can see' }, { k: 'unique', cor: 1, n: 1, w: 2, c: 160, min: 8, d: 'A Named item, already drowned' }, { k: 'key', id: 'rip', n: 1, w: 1.5, c: 220, min: 8 }, { k: 'kept', n: 1, w: .01, c: 6000, min: 14, d: 'One of the Kept' },
  ],
  hold: 'Hold one offer and leave your unspent tolls as a deposit. It will be at the next Bell with that taken off the price.', // bellHold: deposit = tolls left; price carries over; the offer takes one of the six places
};

// ================= lures =================
const GRADE = [null, { n: 'Tin', c: '#a9b4b2', salt: 12 }, { n: 'Silver', c: '#dfe9ee', salt: 40 }, { n: 'Gold', c: '#e6c063', salt: 140 }];
// kind: [name, [tin name, silver name, gold name], [[rule, fx] x3], what it is made of (for the picture)]
const LUREKIND = {
  rip: ['Rip', ['Cork Float', 'Glass Float', 'Drowned Compass'], [['This map holds a Rip.', { rift: 100 }], ['This map holds a Rip with 60% more monsters.', { rift: 100, riftsize: 60 }], ['Every ordinary wave is a Rip.', { riftall: 1 }]], 'a net float wound in fishing line, with a hook through it'],
  hold: ['Sealed Hold', ['Bent Key', 'Clean Key', "Harbourmaster's Key"], [['This map holds a Sealed Hold.', { vault: 100 }], ['This map holds a Sealed Hold with 1 more item and 1 more ember.', { vault: 100, vaultn: 1, vaultc: 1 }], ['This map holds a Sealed Hold, and it opens three times.', { vault: 100, vaultx: 3 }]], 'a ship\'s locker key tied to a hook'],
  rival: ['Rival', ['Muddy Boot', 'Second Set of Footprints', 'Open Invitation'], [['This map holds a Rival.', { rival: 100 }], ['This map holds a Rival, with 25% more chance to wear one of his own Named items.', { rival: 100, rivalu: 25 }], ['This map holds three Rivals.', { rival: 300 }]], 'a small lead boot hung on a hook'],
  shrine: ['Shrine', ['Saucer of Milk', 'Folded Prayer', 'Whole Procession'], [['This map holds a Shrine.', { shrine: 100 }], ['This map holds two Shrines, and their blessings are 50% stronger.', { shrine: 200, shrinep: 50 }], ['Every ordinary wave brings a Shrine.', { shrineall: 1 }]], 'a little votive saint with a hook for a halo'],
  bell: ['Drowned Bell', ['Cat Bell', 'Shop Bell', 'Dinner Bell'], [['This map holds a Drowned Bell.', { bell: 100 }], ['This map holds a Drowned Bell, and you earn 50% more tolls.', { bell: 100, tolls: 50 }], ['This map holds a Drowned Bell, and the first offer you take costs nothing.', { bell: 100, bellgift: 1 }]], 'a small bell with a barbed hook for a clapper'],
  fog: ['Fog', ['Damp Wool', 'Wet Match', 'Blown Lamp'], [['This map holds Fog.', { fog: 100 }], ['This map holds Fog. Its rewards start 2 steps up.', { fog: 100, fogstep: 2 }], ['The whole map is in Fog, and it thickens every turn. You cannot go round it.', { fogall: 1 }]], 'a tuft of grey wool bound to a hook, beaded with water'],
  post: ['Letters', ['Dry Stamp', 'Sealing Wax', "Postman's Whistle"], [['60% more letters.', { letters: 60 }], ['120% more letters.', { letters: 120 }], ["100% more letters. Every letter is from this location's own list.", { letters: 100, ownpost: 100 }]], 'a corked bottle no longer than a thumb, rolled paper inside, on a hook'],
  chart: ['Charts', ['Pencil Stub', 'Brass Dividers', "Pilot's Pencil"], [['60% more charts.', { charts: 60 }], ['100% more charts, with a 30% chance to be one tier higher.', { charts: 100, chartup: 30 }], ['100% more charts. Every one is for a favoured location, and already rare.', { charts: 100, chartfav: 1, chartrare: 1 }]], 'a pair of chart dividers bent into a hook'],
  chandler: ['Embers', ['Candle End', 'Tar Lamp', 'Hot Coal'], [['50% more embers.', { embers: 50 }], ['80% more embers.', { embers: 80 }], ['50% more embers. None of them are Flux Embers.', { embers: 50, emberfine: 100 }]], 'a glowing coal held in a wire cage on a hook'],
  magpie: ['Named items', ['Bright Button', 'One Earring', 'Magpie Feather'], [['60% more chance of a Named item.', { uniq: 60 }], ['130% more chance of a Named item.', { uniq: 130 }], ['60% more chance of a Named item. Each one that falls brings a second, different one.', { uniq: 60, uniqpair: 1 }]], 'a pearl earring, a button and a black and white feather on one hook'],
  crown: ['Bosses', ['Dented Crown', "Captain's Hat Badge", "King's Crown"], [['The boss has 20% more life, and his chest shows 1 more thing.', { boss: 20, bossn: 1 }], ['The boss has 30% more life. His chest shows 2 more things, and is 15% more likely to hold a Named item.', { boss: 30, bossn: 2, bossu: 15 }], ['The boss gets up once, at half life. You keep one more thing from his chest.', { bossagain: 1 }]], 'a tiny crusted crown hung from a heavy hook'],
  gem: ['Gems', ['Sea Glass', 'Cut Glass', 'Eye of the Needle'], [['100% more gems.', { gems: 100 }], ['200% more gems.', { gems: 200 }], ['At the end of the map you are offered 6 gems, and you keep 2.', { gempick: 6, gemkeep: 2 }]], 'a sea-worn glass gem wired to a hook'],
};
// "3 Saucers of Milk": a count and a name, with the right word made plural. Names that cannot take a plural get "Damp Wool x3"
const MANY_NO = /(Wool|Wax|Glass|Dividers|Earring|Crown With a Head In It|Rust|Lead)$/, manyOf = (n, s) => n === 1 ? s : MANY_NO.test(s) ? `${s} x${n}` : `${n} ${s.replace(/^The /, '').replace(/^(.*?)( of .*)?$/, (_, a, b) => a + (/(s|x|ch|sh)$/.test(a) ? 'es' : 's') + (b || ''))}`;
const LUREORDER = Object.keys(LUREKIND);
const LURES = LUREORDER.flatMap(kind => [1, 2, 3].map(grade => { const K = LUREKIND[kind]; return { id: kind + grade, kind, grade, n: K[1][grade - 1], d: K[2][grade - 1][0], fx: K[2][grade - 1][1], salt: GRADE[grade].salt, w: [0, 100, 22, 4][grade], art: `${K[3]}, made in ${GRADE[grade].n.toLowerCase()}` }; }));
const LURE = Object.fromEntries(LURES.map(l => [l.id, l]));

// ================= chart modifiers =================
// c: weight class, 1 light, 2 middling, 3 heavy (shown as one, two or three notches). w: how often it is rolled.
// m: the danger. pay: what it is worth. The first 17 are MAPMOD in its old order.
const CHARTMODS = [
  ['Thick Blood', 'Monsters have 40% more life', { mhp: 40 }, { iiq: 10, gear: 25 }, 2, 10],
  ['Sharp Teeth', 'Monsters deal 30% more damage', { mdmg: 30 }, { iiq: 12, letters: 20 }, 2, 10],
  ['In a Hurry', 'Monsters move 1 more row each turn', { msp: 1 }, { iiq: 10, charts: 25 }, 2, 10],
  ['Fireproof', 'Monsters have +35% cinder resistance', { r_fire: 35 }, { iiq: 5, embers: 20 }, 1, 10],
  ['Used to the Cold', 'Monsters have +35% rime resistance', { r_cold: 35 }, { iiq: 5, gems: 40 }, 1, 10],
  ['Rubber Boots', 'Monsters have +35% storm resistance', { r_light: 35 }, { iiq: 5, charts: 20 }, 1, 10],
  ['Strong Stomach', 'Monsters have +35% murk resistance', { r_void: 35 }, { iiq: 5, letters: 20 }, 1, 10],
  ['Barnacled', 'Monsters have +35% iron resistance', { r_phys: 35 }, { iiq: 5, gear: 25 }, 1, 10],
  ['Thin Coat', 'Your resistances are lowered by 20%', { p_res: -20 }, { iiq: 12, iir: 25 }, 2, 10],
  ['Numb Fingers', 'You draw 1 fewer card each turn', { p_draw: -1 }, { iiq: 18, letters: 35 }, 3, 5],
  ['Open Wounds', 'Healing is halved', { p_heal: 50 }, { iiq: 10, embers: 25 }, 2, 10],
  ['Hot Hands', 'Monster hits burn you for 15% of the hit each turn, for 2 turns', { mburn: 15 }, { iiq: 8, embers: 25 }, 2, 10],
  ['Good Stock', '60% more magic and rare monsters', { rares: 60 }, { iiq: 6, uniq: 20 }, 2, 9],
  ['Full House', '25% more monsters in each pack', { pack: 25 }, { iiq: 6 }, 2, 9],
  ['Well Rested', 'The boss has 40% more life and deals 40% more damage', { boss: 40 }, { iiq: 6, uniq: 25, charts: 15 }, 2, 9],
  ['Always Moving', 'Monsters cannot be frozen', { nofrz: 1 }, { iiq: 5, gems: 40 }, 1, 9],
  ['Broken Line', 'Ward does not recharge', { nowd: 1 }, { iiq: 14, iir: 30 }, 3, 6],
  ['Many Talents', 'Magic and rare monsters have 1 more trait', { mtrait: 1 }, { iiq: 9, uniq: 25 }, 2, 9],
  ['Quick Healers', 'Monsters without a poison, burn or bleed restore 8% life each turn', { mregen: 8 }, { iiq: 8, letters: 25 }, 2, 9],
  ['Light Sleepers', 'Plain monsters have a 20% chance to get up once, at half life', { rise: 20 }, { iiq: 9, letters: 25 }, 2, 9],
  ['No Queue', 'The next pack hears a fight 2 turns sooner', { rush: 2 }, { iiq: 9, charts: 30 }, 2, 9],
  ['Early Tide', 'The water starts to rise 3 turns sooner', { tide: 3 }, { iiq: 5, lures: 30 }, 1, 10],
  ['Thick Hide', 'Monsters take 50% less extra damage from critical hits', { mcrit: 50 }, { iiq: 8, gear: 30 }, 2, 8],
  ['Bodyguards', 'Two rare monsters arrive with the boss', { guards: 2 }, { iiq: 8, uniq: 20 }, 2, 9],
  ['Short of Breath', 'You have 1 less breath each turn', { p_mana: -1 }, { iiq: 22, lures: 40, iir: 30 }, 3, 4],
  ['Leaky Flasks', 'You gain 60% fewer flask charges', { p_flask: 60 }, { iiq: 5, embers: 20 }, 1, 10],
  ['Dead Calm', 'Second Wind needs 2 more kills', { p_haste: 2 }, { iiq: 14, lures: 35 }, 3, 6],
  ['One Rope', 'You go out with one rope fewer: 1 from tier 5, not 2', { p_rope: -1 }, { iiq: 10, letters: 30, lures: 20 }, 2, 7],
].map(([n, t, m, pay, c, w], i) => ({ i, id: 'd' + i, n, t, m, pay, c, w }));
const CLASSN = [null, 'Light', 'Medium', 'Heavy'];
const CHARTRULES = {
  mods: { 1: [1, 2], 2: [4, 6], drowned: 8 }, // how many modifiers a magic, rare or eight-danger drowned chart has
  roll: t => 6 + 2 * Math.min(16, t), // salt to roll a chart's dangers, whatever is on it
  qualPay: 1, // each point of quality is 1% more of everything. Only the Soundings give any
  cor: [{ k: 'tier', w: 30, t: 'One tier deeper' }, { k: 'eight', w: 25, t: 'Eight dangers' }, { k: 'nobody', w: 8, t: 'Unknown location', d: 'The location is hidden until you set out. Every payout is 50% greater.', pay: 50 }, { k: 'none', w: 37, t: 'No change' }],
};
const EMBERNEW = {}; // charts need no embers of their own: rolling one costs salt
const CHARTCUR = { roll: 'Gives the chart 4 to 6 dangers, or rolls the ones it has again. Costs salt.', hollow: 'May move the chart one tier deeper, give it eight dangers or hide its location for a bigger reward. It may also do nothing. The chart can never be changed again.' };

// ================= salt (the money; the old dust field) =================
const SALT = {
  item: [1, 3, 10, 40], uniqDeep: 80, cor: 1.3, kept: 5000, // by rarity; a unique whose lowest item level is over 40; multiplier for a drowned item
  cur: { flux: 8, graft: 14, hollow: 16, zenith: 24 }, lure: [0, 12, 40, 140],
  chart: [2, 1, [1, 1.1, 1.2]], // (2 + 1 per tier) x by rarity. A drowned chart is worth 1.3 times as much
  gem: 12, glass: 1.5, key: { rip: 90, g0: 60, g1: 60, g2: 60, inv: 400 },
};
// ================= the Slack Market =================
const MARKET = {
  restock: 5, // maps, not hours
  mark: 4, spread: 1.6, // you buy at 4 times salt value; embers change hands at 1.6 (give 1.6 salt of embers for each 1 taken)
  stalls: [ // n: how many offers of this kind each restock
    { k: 'chart', n: 3, who: 'Rudd, charts', d: 'Charts near the highest tier you have cleared' }, { k: 'lure', g: 1, n: 3, who: 'Mrs Finn, bait', d: 'Tin lures' }, { k: 'rare', n: 1, who: 'The Lost Property Man', d: 'One Found item for one slot, made for your build', mark: 8 },
    { k: 'letter', pinned: 1, n: 1, who: 'The Night Postman', d: 'One of the letter you have pinned', mark: 6 }, { k: 'cur', n: 2, who: 'Wick, embers', d: 'A handful of one ember' },
  ],
  curn: { flux: 3, graft: 2, hollow: 1, zenith: 1 },
  upgrade: 3, ripkey: 60, // lures of one grade for one of the next; Rip Glass for a Rip Key
  noletter: 'kept', // the pinned letter for a Kept is sold, but at 150 times value
  say: ['No credit, sorry.', 'That came in this morning.', 'Weigh it yourself if you like.', 'Mind the step, it is wet.', 'I knew the man who owned that one.'],
};
// suggested drop rates per kill: plain, magic, rare, boss. Multiply by (1 + the payout / 100)
const DROPS = { letter: [.006, .03, .12, .6], chart: [.0008, .004, .02, 0], lure: [.002, .012, .06, .3], glass: [.12, .3, .8, 0], ownLetter: 60, keptAny: .00004, keptMin: 14 }; // a boss also always drops 1 chart (+1 tier 60% of the time). glass: Rip monsters only. ownLetter: usual percent from the location's own list. keptAny: per rare or boss kill at chart tier 14+
const UNDER = { n: 'Under the Rip', d: 'You have 12 turns to kill as many as you can. Every 25 kills opens another chest.', turns: 12, per: 25, tier: 16, key: 'rip', fee: 60, own: ['jewels', 'gold lures', 'Named items'], say: 'The sand is dry down here, and there are old footprints in it.' };
const SPRING = { hp: 250, dmg: 90, minKills: 1, seals: 3, // a gate or Tide boss with 250% more life and 90% more damage. Opened with 3 Seals, or any gold crown lure
  5: { n: 'Vael, Full of Kings', say: ['You again.', 'Nine kings, and I am still hungry.', 'Leave the bell where it is.'] }, 6: { n: 'Isolde, All the Way In', say: ['I can see the light from here.', 'You are standing in the doorway.', 'I can see the kitchen.'] },
  7: { n: 'The Furnace, Reread', say: ['I have read this book twice.', 'Somebody has torn a page out.', 'Give the page back to the clerk.'] }, 8: { n: 'The Gravetide at Spring', say: ['You came back.', 'Your room is just as you left it.', 'Go home, then. I will wait.'] } };

// ================= the Kept =================
// k: rarity 4. b: base index, so slot and icon work. m: ordinary stats [low, high]. f: the rule that rewrites a build. rules: exactly what the item sheet prints under m.
// src.boss: index in BOSSES (9 is the Harbourmaster), spring 1 means only the Spring Tide version. src.mech: 'under' is Under the Rip.
const B_ = n => BASES.findIndex(b => b.n === n), U_ = n => UNIQ.findIndex(u => u.n === n);
const KEPT = [
  // k_berth: monsters and bosses skip their whole action (move, strike, charge, summon) on odd-numbered turns of the map. Ailments, minions and the rising tide go on as usual. A boss still shows its move, and a charging blow keeps its charge
  { id: 'k0', slot: 'belt', n: "The Harbourmaster's Chain", b: B_('Chain Belt'), m: { life: [120, 180] }, f: 'k_berth', rules: ['Monsters and bosses act only on every second turn.'], fl: 'He wore it every working day for forty-one years.', src: { boss: 9, pct: 1.5 }, art: 'A heavy chain of office laid as a belt, links of sea-green brass and black iron, a padlock buckle stamped with a harbour gate, one thin red thread tied round a link.' },
  // k_coat: each time a pack wakes, gain 1 random fitting blessing you do not have. When the mid-map blessing is offered, take all three, with no choice
  { id: 'k1', slot: 'chest', n: "Everybody's Coat", b: B_('Leathers'), m: { inc_life: [12, 18] }, f: 'k_coat', rules: ['Each new pack gives you a random blessing until the map ends.', 'When you are offered three blessings, you take all three.'], fl: 'Mrs Askew sewed it from the coats nobody came back for.', src: { mech: 'under', pct: 1.5 }, art: 'A long salt-stiff overcoat sewn from the backs and sleeves of many other coats, every button different, a dozen cloakroom tickets pinned inside, red thread in all the seams.' },
  // k_bothasc: all five nodes of the ascendancy in ASC[cls] that h.asc.id is not. Does nothing until an ascendancy is taken
  { id: 'k2', slot: 'amulet', n: 'What the Rope Was Holding', b: B_('Pearl Amulet'), m: { life: [30, 50] }, f: 'k_bothasc', rules: ['You also have every upgrade on the path you did not choose.'], fl: 'Davy cut it from the rope he held on the quay.', src: { boss: 8, spring: 1, pct: 1 }, art: 'A frayed knot of wet rope worn on a cord, clenched round a pale stone the shape of a closed hand, one red thread running through the lay of the rope.' },
  // k_share: build the second skill with its own supports plus every main-skill support that supFits it. A support on both counts once
  { id: 'k3', slot: 'helm', n: 'The Unposted Letter', b: B_('Circlet'), m: { ward: [50, 80] }, f: 'k_share', rules: ["Your second skill also uses every one of your main skill's supports that fits it."], fl: 'The postmistress never sent it. Her grandson made it into a hat.', src: { boss: 7, spring: 1, pct: 1 }, art: 'A large folded paper hat made from one thick yellowed letter, waxed and salt-crusted, ink run in blue tears down the brim, sealed at the front with a red thread and a cracked seal.' },
  // k_twice: the first time each turn that you play each different card (by card id, rites included) its whole effect happens twice. Adds to echoes from elsewhere. The copy costs nothing and does not count as a card played
  { id: 'k4', slot: 'gloves', n: 'Hands That Let Go', b: B_('Wraps'), m: { inc_dmg: [40, 60] }, f: 'k_twice', rules: ['The first time you play each different card in a turn, rites included, it happens twice.'], fl: 'Nell Carrow wore these the night of the flood.', src: { mech: 'under', pct: 1.5 }, art: 'A pair of pale wet leather gloves lying open and palm up, the fingers slightly spread, rope burn across both palms, a red thread looped loosely from one to the other.' },
  // k_shoes: momNeed() is always 3, whatever else would raise or lower it, and does not grow within a turn
  { id: 'k5', slot: 'boots', n: 'Shoes by the Door', b: B_('Slippers'), m: { inc_life: [8, 12], cd_sw: [1, 1] }, f: 'k_shoes', rules: ['Second Wind always needs exactly 3 kills, however many times you get it in a turn.'], fl: 'The lodger left them by the door for safe keeping.', src: { boss: 9, pct: 1.5 }, art: 'A pair of plain, well-kept indoor shoes set neatly side by side, seawater standing in them to the brim, a small lamp reflected in the water, red thread for laces.' },
  // k_pair: whenever the main skill is played from hand, cast the second skill at the same cell for full damage. No cost, not a card played, and echoes of the main skill do not repeat it. Nothing happens if there is no second skill
  { id: 'k6', slot: 'ring', n: 'Two of a Kind', b: B_('Rime Ring'), m: { inc_dmg: [15, 25] }, f: 'k_pair', rules: ['Whenever you play your main skill, your second skill is cast at the same place. It costs nothing.'], fl: "Ansa's ring and Isolde's, grown together under water.", src: { boss: 6, spring: 1, pct: 1 }, art: 'Two thin gold bands cut from one coin and grown together side by side with white coral, half a worn face on each, bound by a single red thread.' },
  // k_bell: when a pack wakes in your own turn, gain D.mana breath and draw D.draw cards
  { id: 'k7', slot: 'off', n: 'The Harbour Bell', b: B_('Tide Focus'), m: { crit: [25, 45], cd_wave: [3, 3] }, f: 'k_bell', rules: ["When a pack wakes, gain a full turn's breath and draw a full turn's cards."], fl: "Cast from a broken piece of Hob Lantry's bell.", src: { boss: 5, spring: 1, pct: 1 }, art: 'A hand-sized bronze bell green with age and full to the lip with black water that does not spill, a frayed rope handle, a red thread tied where the clapper should be.' },
  // k_heart: all the notables of the district (SECT) its socket is in: 8 in a district, 3 in the quarters between. Notables already taken are not counted twice. Keystones are not included. Socket for j1 to j4 is the 1st to 4th socket node in h.tree order
  { id: 'k8', slot: 'jewel', n: "Somebody's Heart", b: B_('Red Jewel'), m: {}, f: 'k_heart', rules: ['You have every notable in the district where it is socketed.'], fl: 'It was in a button tin, still beating.', src: { boss: 8, spring: 1, pct: 1 }, art: 'A fist-sized heart of clouded sea glass, warm light beating faintly inside it, pearl veins over the surface, wrapped once around with red thread.' },
].map((k, i) => ({ i, r: 4, c: '#dffcff', ...k }));
const KEPTLINE = ['You have found one of the nine Kept.', 'There are only nine of these.', 'Keep this one somewhere safe.'];

// ================= letters =================
// need: how many make a set. src: node ids, or { mech } for letters found only in that mechanic. min: lowest chart tier. w: weight (10 common, 5 uncommon, 2 rare, .3 Kept).
// rw.k: uniq {u}; fam {us} one of these at random; cuniq {u} or {us}, already drowned; mod {slot, a} a rare with affix a at its best tier; cur {id, n}; lures {id, n}; gem {ty, n} a skill gem of that damage type, n ranks; key {id, n}, where id 'seals' is one of each gate's Seal; kept {i}
const R_ = {
  u: n => ({ k: 'uniq', u: U_(n) }), f: (...a) => ({ k: 'fam', us: a.map(U_) }), c: (...a) => ({ k: 'cuniq', us: a.map(U_) }), m: (slot, a) => ({ k: 'mod', slot, a }), e: (id, n) => ({ k: 'cur', id, n }), l: (id, n) => ({ k: 'lures', id, n }), g: (ty, n) => ({ k: 'gem', ty, n }), y: (id, n) => ({ k: 'key', id, n }), k: i => ({ k: 'kept', i }),
};
const or_ = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1] : a[0];
function rewardText(r) {
  const u = i => UNIQ[i].n;
  return { uniq: () => u(r.u), fam: () => 'One of ' + or_(r.us.map(u)), cuniq: () => (r.us.length > 1 ? 'One of ' : '') + or_(r.us.map(u)) + ', already drowned', mod: () => `${/^(gloves|boots)$/.test(r.slot) ? 'Found' : 'A Found'} ${{ off: 'off hand' }[r.slot] || r.slot} with the best tier of "${AFX[r.a].n}"`, cur: () => `${r.n} ${(CUR[r.id] || EMBERNEW[r.id]).n}s`, lures: () => `${r.n} ${GRADE[LURE[r.id].grade].n.toLowerCase()} ${LUREKIND[LURE[r.id].kind][0]} lures (${LURE[r.id].n})`, gem: () => `A ${TYPE_NAME[r.ty]} skill gem, worth ${r.n} ranks`, key: () => r.id === 'seals' ? 'One Seal from each of the three gates' : `${r.n} Rip Key${r.n > 1 ? 's' : ''}`, kept: () => KEPT[r.i].n }[r.k]();
}
const LETTERS = [
  // [writer, lost, need, source, min tier, weight, reward, text, picture]
  ['Mrs Lantry', 'a hot supper', 3, ['m0', 'm3'], 1, 10, R_.u('Home by Supper'), 'Hob has not come home for his supper. He is nine, in a brown coat. I have kept the plate warm.', 'A covered tin plate on a cold iron stove, seawater up to the stove door, one small fork laid ready.'],
  ['Peg Marrable, tar boiler', 'a box of matches', 3, ['m2', 'm4'], 1, 10, R_.u('One Match'), 'My mother gave me the box. There was one good match left in it, and I need it to light the boiler.', 'A swollen matchbox lying open on a tarred plank, thirty-nine burnt matches in a row and one gap.'],
  ['Josiah Grist, miller', 'a pair of waders', 4, ['m3', 'm12'], 1, 10, R_.u('Wake Runners'), "I left them by the wheel when the water came. They were my father's, and they still fit me.", 'Tall rubber waders standing upright by themselves beside a turning mill wheel, wet to the knee.'],
  ['Ned Fallow, smokehouse', 'a meat hook', 4, ['m4', 'm11'], 1, 10, R_.f('Flensing Hook', 'The Third Bell'), 'It hung by the door with a ham on it. You can keep the ham, but my grandfather made the hook.', 'An empty iron hook swinging from a smoke-black beam, a clean pale outline of a ham on the wall behind.'],
  ['Jem Slipper, eel seller', 'a bucket of eels', 4, ['m5', 'm1'], 1, 10, R_.u('Only a Scratch'), 'My brother put his hand in and it has not healed. The doctor says she needs to see one of the eels.', 'A dented bucket brimming with black eels on a market slab, a knife handle standing up among them.'],
  ['Bess Tarrant, landlady', 'the good brandy', 3, ['m6', 'm0'], 1, 10, R_.u('Room for More'), 'It is on the shelf behind the bar mirror. I was saving it for the day my sister came home.', 'A dusty brandy bottle on a shelf behind a cracked bar mirror, green water filling the reflected room.'],
  ['Abel Cross, sluice keeper', 'the sluice key', 5, ['m7', 'm1'], 3, 5, R_.l('hold3', 3), 'There is only one key, and I gave it to the last man out. I would like to know that he got clear.', 'A key as long as a forearm hanging on the wrong side of a barred sluice gate, water leaning on the bars.'],
  ['Hannah Twist, rope maker', 'forty fathoms of rope', 5, ['m8', 'm23'], 4, 5, R_.u('Threefold Knot'), 'My two sisters had the other end when the fog came down. I have not let go of mine.', 'A taut rope running from a wooden post straight out into flat fog, with nothing visible at the far end.'],
  ['Constance Bray, chapel', 'a pocket watch', 5, ['m9', 'm2'], 3, 5, R_.e('zenith', 3), 'The bell rang eleven at noon and I set my watch by it. I have never had the heart to put it right.', 'A brass pocket watch open on a pew, its hands at eleven, small bubbles caught under the glass.'],
  ['Morag Weir, kelp gatherer', 'a knitted shawl', 5, ['m10', 'm13'], 4, 5, R_.u('Hands of the Kelpmother'), 'It was on the line when the water came. I knitted it for my daughter, and she has a daughter now.', 'A washing line with one empty peg, two pennies on the post and a small crab sitting on them.'],
  ['Edith Coombe, wife', 'a wedding ring', 6, ['m11', 'm24'], 5, 5, R_.m('ring', 'life'), 'It slipped off in the washing up. He has been gone a year, and I have not emptied the basin.', 'A chipped enamel basin of grey dishwater on a kitchen table, a faint gold gleam far too deep inside it.'],
  ['Tamsin, mill girl', 'a sack of flour', 4, ['m12', 'm6'], 3, 10, R_.e('graft', 4), "It was a week's wages in flour. It got wet and set hard, and you can still see where the cat slept.", 'A burst flour sack hardened to white stone, a sleeping cat perfectly shaped in it, an empty saucer beside.'],
  ['Osric Dip, chandler', 'one tall candle', 5, ['m13', 'm18'], 4, 5, R_.u('The Unlit Lantern'), 'I sold it to Ansa Crewe the night the lamp went out. I never asked what she wanted it for.', 'A very tall unlit candle on a wet stone stair, three small coins stacked beside it.'],
  ['Verity Rue, apothecary', 'a brown medicine bottle', 5, ['m14', 'm5'], 5, 5, R_.f('Not Out', 'Mourning Tide'), 'One spoonful at night, and never two. The label has washed off, so please do not let anyone drink it.', 'A brown ribbed bottle with a blank wet label, a spoon stained black lying next to it.'],
  ['Amos Tully, orchard keeper', 'a pruning knife', 5, ['m15', 'm17'], 6, 5, R_.u('Murkwater Knife'), 'The pears are ready and I have nothing to cut them with. I had only just got it sharp.', 'A hooked pruning knife stuck in a pale tree trunk, one pear above it that is very nearly a face.'],
  ['Kit Dory, boatman', 'one oar', 5, ['m16', 'm29'], 6, 5, R_.u('Lone Oar'), 'I have the other one here. My boy was in the boat with this one, and he can only row in circles.', 'A single oar floating at the centre of a perfect ring of ripples on black water.'],
  ['Mr Pym, tailor', 'a coat with eleven pockets', 6, ['m17', 'm41'], 7, 5, R_.u('Coat of Several'), 'It was made for a gentleman who paid and never came to collect it. I would like to finish the hem.', 'A many-pocketed coat on a dressmaker\'s dummy, a different wet glove poking out of each of six pockets.'],
  ['Lil Harker, lamplighter', 'a lamplighter\'s pole', 5, ['m18', 'm22'], 6, 5, R_.g('light', 2), "I lit nineteen lamps the night of the flood. The twentieth is outside my mother's house.", 'A long brass-tipped pole leaning on a street lamp, a row of lit lamps descending under the sea.'],
  ['Big Colm, docker', 'a left glove', 6, ['m19', 'm7'], 9, 3, R_.u('Second Hand'), 'I still have the right one. My wife stitched the pair, and she is not here to make another.', 'One worn leather work glove on a rusted bollard, its fingers curled round fingers that are not there.'],
  ['Asa Thorne, whaler', 'a harpoon', 6, ['m20', 'm34'], 7, 5, R_.g('cold', 2), 'It was a clean throw. Then the line ran out, and it took the boat and four men with it.', 'A frosted harpoon standing in the spine of an enormous rib cage, its line cut clean through.'],
  ['The Curate at Salt Chapel', 'a collection plate', 8, ['m21', 'm39'], 11, 2, R_.m('amulet', 'ga'), 'There were four shillings in it and a button. The button was from a boy who had nothing else to give.', 'A silver collection plate under clear water on an altar, holding only one large bone button.'],
  ['Clemence Ware', 'a hand mirror', 6, ['m22', 'm37'], 7, 5, R_.u('The Looking Pool'), "It was my mother's. When she was ill she used it to watch the front door from her bed.", 'An oval hand mirror on wet stone reflecting an empty doorway and a dripping umbrella stand.'],
  ['Old Fitch, net mender', 'a mending needle', 6, ['m23', 'm9'], 8, 5, R_.u('Needle and Thread'), 'I had one stitch to go when they called us in. The boats cannot fish until the net is done.', 'A bone netting needle threaded with red twine, hanging from the edge of a huge torn net.'],
  ['Mrs Vane, four times widowed', 'a black veil', 6, ['m25', 'm42'], 8, 4, R_.u("Mourner's Veil"), 'I wore it for all four of them. There are more funerals this month, and nothing else is fit to wear.', 'A black lace veil snagged on a cliff fence, blown out to sea in the shape of a face.'],
  ['Silas Mould, undertaker', 'a brass coffin handle', 6, ['m26', 'm36'], 8, 4, R_.u('Pallbearer'), 'A coffin has four handles and I have three. The family has been waiting since Tuesday.', 'One tarnished brass coffin handle on a stone step, wet fingerprints still drying on it.'],
  ['The bellfounder', 'a tuning fork', 7, ['m27', 'm33'], 10, 3, R_.c('The Third Bell', 'Said Twice'), 'I knew the note was wrong when the boy rang it, and I ran to warn people. Please tell his mother I ran.', 'A steel tuning fork still blurred with ringing, standing in wet sand at the end of running footprints.'],
  ['Goodwife Ammer, toll-keeper', 'a tin cash box', 7, ['m28', 'm47', 'm32'], 12, 3, R_.y('seals', 1), 'I took a penny from everyone who crossed that morning. None came back, and I would like to return it.', 'A dented tin cash box on a causeway of bones, wet pennies trailing from it toward the water.'],
  ['The purser of the Merrial', 'a passenger list', 7, ['m29', 'm19', 'm45'], 9, 4, R_.l('chart3', 3), 'We sailed with two hundred and six and docked with two hundred and seven. I need to know who to write to.', 'A long damp passenger list pinned under a lamp, every line ticked, one extra tick with no name.'],
  ['Dolly Speck, bath attendant', 'a bath plug', 7, ['m30', 'm35'], 11, 3, R_.u('Emptied Vessel'), 'Somebody has gone off with it and the baths will not fill. Thursday is the day the fishermen come.', 'A rubber bath plug on a chain draped over the rim of a steaming stone bath, a towel folded beside it.'],
  ['Ivor Stead, well digger', 'a deep breath', 8, ['m31', 'm43'], 12, 2, R_.u('A Held Breath'), 'I took it at the top of the ladder. I have been down here longer than I planned, and I need it for the climb.', 'A stoppered glass jar on the rung of a ladder going down into a cistern, the inside fogged with breath.'],
  ['Mr Horace Lunn, organist', 'an ear trumpet', 7, ['m33', 'm38'], 13, 3, R_.u('Said Twice'), 'I have played for every funeral since the flood and heard none of it. Please look under the organ.', 'A brass ear trumpet on organ keys, a thread of seawater running out of the small end.'],
  ['Eli Frith, postman', 'a compass', 6, { mech: 'fog' }, 5, 4, R_.c('Handshake from Below', 'Eelskin Coat', 'Stillstep'), "It was my father's, and it brought me home through fog for twenty years. I am still out here.", 'A brass compass in a gloved palm in thick white fog, the needle bent up to point at the viewer.'],
  ['Winifred Oakes, swimmer', 'a striped bathing suit', 6, { mech: 'rift' }, 5, 4, R_.y('rip', 2), 'I only meant to go as far as the buoy. It has blue stripes, and my name is sewn in the collar.', 'A striped bathing suit laid out to dry on a rock, a red buoy sitting on the sand right beside it.'],
  ['Captain Drake Orrin', 'a duelling pistol', 6, { mech: 'rival' }, 5, 4, R_.l('rival3', 3), 'We agreed on ten paces, and he kept walking with his pistol. I would like to apologise to him.', 'One pistol of a pair in a velvet case, the other hollow empty, footprints leading away into the sea.'],
  // the nine that bring back a Kept
  ['The deputy harbourmaster', 'a brass whistle', 11, ['m32', 'm45', 'g0'], 14, .3, R_.k(0), 'Two blasts means every boat out. I only had the breath for one.', 'A brass whistle on a chain hanging before a harbour where every wave is standing perfectly still.'],
  ['Mrs Askew, cloakroom', 'ticket two hundred and seven', 10, ['m41', 'm42', 'm40'], 14, .3, R_.k(1), 'They left their coats with me and ran for the hill. One is still here, and I cannot close until it goes.', 'A numbered cloakroom ticket on an empty counter, one last coat on a long rail of bare hangers.'],
  ['Davy, last seen on the quay', 'the other end of a rope', 13, ['m47', 'm36', 'tide'], 15, .2, R_.k(2), 'There was a man on the end of it, and I pulled for an hour. I would like to know his name.', 'Two scraped hands holding a wet rope that runs down over a quay edge into still black water.'],
  ['The postmistress', 'a twopenny stamp', 11, ['m44', 'm34', 'g2'], 14, .3, R_.k(3), 'I was two pence short, so I never sent it. It is to my sister, and it says that I am sorry.', 'A single envelope alone in a wall of empty pigeonholes, its flap torn outward, no stamp in the corner.'],
  ['Nell Carrow, sister', 'a small red mitten', 10, ['m38', 'm46', 'm25'], 14, .3, R_.k(4), 'I had hold of her by both hands on the stairs. The mitten came off in mine, and now I have lost that too.', 'A child\'s wet red mitten on the last stair of a flooded stairwell, its wool thread trailing under the water.'],
  ['The lodger', 'a pair of indoor shoes', 9, ['m43', 'm40', 'm46'], 14, .3, R_.k(5), "I left my good shoes by the door and went out in boots to help. My landlady's boy may have them.", 'Two plain indoor shoes on a doormat pointing into the house, a line of wet prints behind them.'],
  ['A. C., at the light', 'the other ring', 12, ['m46', 'g1', 'm37'], 15, .2, R_.k(6), 'We had them cut from one coin. Hers went down with the boat, and I would know it anywhere.', 'A thin gold ring on a lighthouse windowsill, half a coin\'s face on it, the great lamp burning behind.'],
  ['The bellfounder\'s wife', 'one stroke of a bell', 12, ['m27', 'm39', 'g0'], 15, .25, R_.k(7), 'My husband cast that bell to ring once for every boat home. It still owes four hundred and nine.', 'A great bronze bell under the sea with tally marks scratched round its rim, a small frayed rope above.'],
  ['Unsigned', 'a button tin', 13, ['m44', 'm43', 'tide'], 15, .2, R_.k(8), 'It is in the tin with the buttons. Please do not open it in the cold.', 'A round button tin with its lid lifted by a warm red glow, buttons stirred into rings around it.'],
].map(([n, lost, need0, src, min, w, rw, t, art], i) => {
  const need = Math.max(2, Math.round(need0 * .65)); // since 5.0 letters are a third rarer, and so are the sets shorter
  const v = { uniq: () => UNIQ[rw.u].il > 40 ? SALT.uniqDeep : SALT.item[3], fam: () => SALT.item[3], cuniq: () => SALT.item[3] * SALT.cor, mod: () => 150, cur: () => SALT.cur[rw.id] * rw.n, lures: () => LURE[rw.id].salt * rw.n, gem: () => SALT.gem * 5, key: () => rw.id === 'seals' ? 180 : SALT.key[rw.id] * rw.n, kept: () => SALT.kept }[rw.k]();
  return { id: 'l' + i, i, n, lost, need, src, min, w, rw, rt: rewardText(rw), t, art, salt: Math.max(1, Math.round(v * .6 / need)) };
});
const LETTER = Object.fromEntries(LETTERS.map(l => [l.id, l]));
const lettersAt = id => LETTERS.filter(l => Array.isArray(l.src) && l.src.includes(id));

// ================= the six named rivals =================
// ty: monster art id. el: damage type. mods: two sure traits from MMOD, on top of any a rare rolls. hp, dmg: multipliers on the old Rival brute. sp, rng as in MON. n2: how many bodies (they share the drops of one). us: their own uniques
const us_ = (...a) => a.map(U_);
const SALVORS = [
  { id: 'r_ferryman', n: 'Coll Braddock', trade: 'Ferryman', el: 'phys', mods: ['stone', 'mend'], hp: 1.35, dmg: 1, sp: 1, us: us_('Lone Oar', 'Coin for the Eyes', "Gravedigger's Due", 'Slow River', 'Two Shores', 'Undertow Loop', 'Threefold Knot', 'Wake Runners', 'Bloodglass Plate'), say: 'Two pence to pass.', die: 'Keep the pennies.', d: 'He rowed people out to the sand that morning. Now he robs anyone who tries to cross.', art: 'A huge stooped ferryman in a dripping oilskin cape and wide hat, leaning on a broken oar twice his height, pennies sewn all over the cape, a dim lantern hung from the oar.' },
  { id: 'r_widow', n: 'Dorcas Vine', trade: 'Widow', el: 'void', mods: ['veil', 'burst'], hp: .95, dmg: 1.1, sp: 1, rng: 1, us: us_("Mourner's Veil", 'Mourning Tide', "Widow's Reel", 'What She Said', 'Only a Scratch', 'Not Out', 'Murkwater Knife', 'Needle and Thread', 'Compound Interest', 'The Sea Went Around'), say: 'You have a look of my third husband.', die: 'Bury me in the grey.', d: 'She has buried seven husbands and kept something from each of them.', art: 'A tall narrow woman in a soaked black mourning gown and long veil, seven wedding rings on one gloved hand, a hand reel of fishing line in the other, kelp for a train.' },
  { id: 'r_diver', n: 'Silas Oake', trade: 'Bell diver', el: 'cold', mods: ['stone', 'warded'], hp: 1.5, dmg: .9, sp: 1, us: us_('Emptied Vessel', 'A Held Breath', 'Handshake from Below', 'Hold Still', 'The Hollow Pearl', 'The Looking Pool', 'Sea Wall Seal', 'Drowned Sun', 'The Weeping Eel'), say: 'Go back up. There is no air for two.', die: 'Somebody open the window.', d: 'He was under the harbour with eleven men when the sea broke in. He has not come up since.', art: 'A massive diver in a riveted copper helmet green with age, warm light and small fish inside the faceplate, cut air hoses trailing, a chisel in one lead glove.' },
  { id: 'r_twins', n: 'The Misses Tarn', trade: 'Net menders', el: 'light', mods: ['swift', 'veil'], hp: .7, dmg: .8, sp: 2, n2: 2, us: us_('Said Twice', 'Second Hand', 'Band of the Second Tide', 'The Last Spark', "Gull's Eye", 'Uncounted Quiver', 'Hushblade', 'Stillstep', "Dead Man's Dice"), say: 'We saw it first.', die: 'Sister?', d: 'They share one lamp and one coat, and nobody has seen them apart.', art: 'Two thin identical sisters back to back inside one wide patched coat, four arms, each with a long bone net needle that sparks at the tip, hair joined in one wet plait.' },
  { id: 'r_magistrate', n: 'Magistrate Quill', trade: 'Magistrate', el: 'fire', mods: ['savage', 'warded'], hp: 1.15, dmg: 1.15, sp: 1, us: us_('Final Argument', 'Red Ledger', 'The Shut Door', "King's Bad Luck", 'The Splintered King', 'Pallbearer', 'Kindling Saint', 'The Unlit Lantern', 'Flensing Hook', 'One Match'), say: 'Court is in session.', die: 'I was only ever fair.', d: 'He still holds court on the sand, and fines everyone he meets.', art: 'A broad magistrate in rotted red robes and a wig of white coral, a smouldering warrant burning in one fist, an anchor-headed gavel over his shoulder, brass spectacles glowing orange.' },
  { id: 'r_boy', n: 'Wilf', trade: 'Errand boy', el: 'phys', mods: ['swift', 'split'], hp: .9, dmg: .95, sp: 2, us: us_('Home by Supper', 'Room for More', 'Warm Feet', 'Eelskin Coat', 'Coat of Several', 'Kennel Heart', "Choirmaster's Baton", 'The Third Bell', 'Hands of the Kelpmother', 'Crowd of One'), say: 'I was told to fetch a coat.', die: 'Tell them I nearly had it.', d: 'He was sent out for one thing, and he has been collecting ever since.', art: 'A scruffy drowned errand boy hidden under an enormous stack of parcels, coats and stolen helms tied on his back with string, only his bright eyes and bare feet showing, a small knife.' },
].map((r, i) => ({ i, ...r }));
const SALVOR = Object.fromEntries(SALVORS.map(r => [r.id, r]));

// ================= the Harbourmaster: push onto BOSSES as index 9, and merge HARBOURMOVES into MOVES =================
const HARBOURMOVES = {
  dues: { n: 'Harbour Dues', x: .9, per: 'hand', d: 'Strikes a cross where you stood, once for each card you leave unplayed, up to 5' }, // hits = cards in hand when you end the turn (count before the discard; cards kept or hidden count too), 0 to 5. idmg shows one strike
  moor: { n: 'Moor', x: 1.2, cards: -2, d: 'Strikes your column and the squares beside you, and you draw 2 fewer cards next turn' }, // next turn's draw is lowered by 2, never below 1
  berth: { n: 'Assign a Berth', rival: 1, d: 'Calls in a named rival' }, // spawns one random SALVORS entry at 60% of its usual life. It drops nothing. If one is already on the field, use guard instead
  closing: { n: 'Closing Time', x: 6, charge: 1, d: 'Charges for a turn, then lands everywhere except four squares. Get to them, or stagger him' }, // as blast, but heavier
};
const HARBOURMASTER = { n: 'The Harbourmaster', art: 'b_harbour', ty: 'phys', mv: ['dues', 'moor', 'summon', 'closing'], mv2: ['berth', 'dues', 'closing', 'moor', 'hush'], g: 2, tier: 22, d: 'He runs the harbour, and he will not close it', say: ['You are overdue.', 'I have you down as lost.', 'Then who will see to the gates?'], ep: 'He has signed in every tide for forty-one years, and has not been home since the flood.', place: "The Harbourmaster's Office", bio: 5, art_d: 'A towering harbourmaster grown into his own office: a brass-buttoned greatcoat barnacled to a high desk and chair he carries on his back, a chain of office thick as an anchor cable, a harbour gate for a breastplate, a lit signal lamp where his face should be, a great ledger open in one hand and a mooring hook in the other.' };
const INVITE = { need: 24, pct: 2, minTier: 16, n: 'Invitation', d: 'Opens the way to the Harbourmaster, once.', t: 'The Harbourmaster asks you to call at his office.' }; // first one: Rough marks on 24 locations. After that: percent chance from any boss at tier 16

// ================= Soundings =================
// type: start (free, always yours), small (1 point), notable (2), key (4). cost is on every node. Points: 1 for each first clear (52) and 1 for each Rough mark (48).
// g: group, one of SGROUPS. For One Trade, count points spent in groups that have a mech.
// Every group is drawn as the thing it is about. p: points on paper, y down. l: links. roles: s small, n notable, k key.
const SGROUPS = [
  // six inner figures, clockwise from the top
  { g: 'letters', n: 'Letters', d: 'More letters, and easier sets', fig: 'an envelope', p: [[-90, -50], [0, -56], [90, -50], [90, 52], [32, 52], [-32, 52], [-90, 52], [0, 8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [0, 7], [2, 7]], roles: 'snsssnsk',
    s: [['Stamps', { letters: 8 }], ['Stamps', { letters: 8 }], ['Stamps', { letters: 8 }], ['Known Address', { ownpost: 8 }], ['Known Address', { ownpost: 8 }]], nt: [['Second Delivery', { letterpair: 20 }], ['Local Post', { ownpost: 25, letters: 10 }]], k: ['Post Road', { letters: 200, nogear: 1 }, '200% more letters. Found items no longer drop.'] },
  { g: 'charts', n: 'Charts', d: 'More charts, and deeper ones', fig: 'a compass rose', p: [[0, -98], [34, -34], [98, 0], [34, 34], [0, 98], [-34, 34], [-98, 0], [-34, -34]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]], roles: 'ksnsnsss',
    s: [['Pencil Marks', { charts: 10 }], ['Pencil Marks', { charts: 10 }], ['Deeper Water', { chartup: 5 }], ['Pencil Marks', { charts: 10 }], ['Deeper Water', { chartup: 5 }]], nt: [['Local Knowledge', { chartup: 15 }], ['Well Folded', { chartq: 10 }]], k: ['Same Again', { chartsame: 1 }, 'The boss always drops a chart of this same location, one tier higher up to 16. No other charts drop.'] },
  { g: 'vault', mech: 'vault', n: 'Sealed Holds', d: 'More Sealed Holds, embers and lures', fig: 'a sea chest', p: [[-76, -18], [-42, -72], [42, -72], [76, -18], [76, 48], [0, 48], [-76, 48], [0, -12]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [5, 7]], roles: 'snssssnk',
    s: [['Hinges', { vault: 8 }], ['Hinges', { vault: 8 }], ['Good Bait', { lures: 10 }], ['Hinges', { vault: 8 }], ['Good Bait', { lures: 10 }]], nt: [['Old Locks', { vaultn: 1 }], ['Manifest', { vaultc: 1 }]], k: ['Deep Pockets', { lureslot: 1, charts: -40 }, 'You may set one more lure. 40% fewer charts drop.'] },
  { g: 'embers', n: 'Embers', d: 'More embers, and scarcer ones', fig: 'a flame', p: [[0, -96], [-36, -50], [40, -42], [-64, 8], [64, 14], [-38, 66], [38, 68], [0, 14]], l: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6], [5, 7], [6, 7]], roles: 'nsssnssn',
    s: [['Warm Ash', { embers: 8 }], ['Warm Ash', { embers: 8 }], ['Warm Ash', { embers: 8 }], ['Poker', { emberfine: 5 }], ['Poker', { emberfine: 5 }]], nt: [['Slow Burn', { emberfine: 20 }], ['Two at Once', { emberpair: 15 }], ['Banked Fire', { bossc: 1 }]] },
  { g: 'shrine', mech: 'shrine', n: 'Shrines', d: 'More Shrines, and stronger blessings', fig: 'an arch with a flame in it', p: [[-52, 86], [-62, 28], [-52, -30], [0, -72], [52, -30], [62, 28], [52, 86], [0, 8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 7]], roles: 'ssnssnsn',
    s: [['Candle Stub', { shrine: 10 }], ['Candle Stub', { shrine: 10 }], ['Kneeler', { shrinep: 10 }], ['Kneeler', { shrinep: 10 }], ['Candle Stub', { shrine: 10 }]], nt: [['Devotion', { shrinep: 40 }], ['Pilgrimage', { shrine: 60 }], ['Answered', { haste: 1 }]] },
  { g: 'packs', n: 'Packs', d: 'More monsters in each pack', fig: 'a fish', p: [[100, 0], [48, -40], [48, 40], [-14, -44], [-14, 44], [-60, 0], [-104, -44], [-104, 44]], l: [[0, 1], [1, 3], [3, 5], [5, 4], [4, 2], [2, 0], [5, 6], [5, 7], [6, 7]], roles: 'ksssnsns',
    s: [['Shoal', { pack: 4 }], ['Shoal', { pack: 4 }], ['Odd Ones', { rares: 10 }], ['Shoal', { pack: 4 }], ['Odd Ones', { rares: 10 }]], nt: [['Swollen Tide', { pack: 12 }], ['Marked Prey', { rares: 30 }]], k: ['Standing Room', { pack: 50, rush: 2 }, 'Packs hold 50% more monsters. The next pack hears a fight 2 turns sooner.'] },
  // six outer figures, clockwise from the upper right
  { g: 'fog', mech: 'fog', n: 'Fog', d: 'More Fog, and better rewards from it', fig: 'two waves of mist', p: [[-104, -26], [-52, -54], [0, -28], [52, -54], [104, -26], [-52, 30], [0, 58], [52, 30]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7]], roles: 'ssnsssnk',
    s: [['Wool', { fog: 8 }], ['Wool', { fog: 8 }], ['Damp Post', { letters: 6 }], ['Wool', { fog: 8 }], ['Wool', { fog: 8 }]], nt: [['Good Boots', { fogstep: 1 }], ['Borrowed Lantern', { fogsoft: 3 }]], k: ['Lost in the Fog', { fogmax: 3 }, 'Fog can thicken 8 times, not 5, and its rewards keep improving.'] },
  { g: 'rival', mech: 'rival', n: 'Rivals', d: 'More Rivals, with better loot', fig: 'a knife', p: [[0, -104], [0, -52], [0, 2], [-56, 2], [56, 2], [0, 54], [-40, 96], [40, 96]], l: [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5], [5, 6], [5, 7], [6, 7]], roles: 'ksssnssn',
    s: [['Footprints', { rival: 6 }], ['Footprints', { rival: 6 }], ['Loose Talk', { rivalu: 5 }], ['Footprints', { rival: 6 }], ['Loose Talk', { rivalu: 5 }]], nt: [['Well Dressed', { rivalr: 1 }], ['Trophies', { rivalu: 15 }]], k: ['One Trade', { onetrade: 1 }, 'Only the mechanic you have put the most points into can appear. It appears in every map, twice. Lures for the others do nothing.'] },
  { g: 'dangers', n: 'Dangers', d: 'More reward from chart dangers', fig: 'an anchor', p: [[0, -100], [0, -46], [-54, -46], [54, -46], [0, 18], [0, 78], [-74, 40], [74, 40]], l: [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [5, 6], [5, 7]], roles: 'kssssnsn',
    s: [['Ballast', { modpay: 4 }], ['Ballast', { modpay: 4 }], ['Ballast', { modpay: 4 }], ['Ballast', { modpay: 4 }], ['Ballast', { modpay: 4 }]], nt: [['Hard Money', { modpay: 15 }], ['Known Rocks', { modskip: 1 }]], k: ['Bare Hook', { nolure: 1, modpay: 70 }, 'You cannot set lures. Chart dangers pay 70% more.'] },
  { g: 'captains', n: 'Captains', d: 'Better loot from bosses', fig: 'a crown', p: [[-72, 58], [0, 58], [72, 58], [-92, -40], [0, -78], [92, -40], [-42, -4], [42, -4]], l: [[0, 1], [1, 2], [0, 3], [3, 6], [6, 4], [4, 7], [7, 5], [5, 2]], roles: 'ssssknsn',
    s: [['Buttons', { bossu: 3 }], ['Buttons', { bossu: 3 }], ['Red Thread', { kept: 10 }], ['Buttons', { bossu: 3 }], ['Red Thread', { kept: 10 }]], nt: [['Spoils', { bossn: 1 }], ['Twice Drowned', { boss: 30, boss2: 1 }]], k: ['No Captain', { nocap: 1, pack: 40 }, 'Maps have no boss, and packs hold 40% more monsters.'] },
  { g: 'rift', mech: 'rift', n: 'Rips', d: 'More Rips and Rip Glass', fig: 'a whirlpool', p: [[0, 0], [54, -14], [34, -70], [-28, -80], [-78, -34], [-74, 32], [-26, 78], [46, 78]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]], roles: 'ksnssnss',
    s: [['Loose Boards', { rift: 8 }], ['Loose Boards', { rift: 8 }], ['Splinters', { glass: 15 }], ['Loose Boards', { rift: 8 }], ['Splinters', { glass: 15 }]], nt: [['Flotsam', { riftq: 40 }], ['Do Not Swim', { riftsize: 40 }]], k: ['High Water', { glass: 100, riftdmg: 30 }, '100% more Rip Glass. Rip monsters deal 30% more damage.'] },
  { g: 'bell', mech: 'bell', n: 'Drowned Bells', d: 'More Bells, and cheaper offers', fig: 'a bell', p: [[0, -92], [-42, -56], [42, -56], [-54, 0], [54, 0], [-88, 54], [88, 54], [0, 62]], l: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 7]], roles: 'sssnnssk',
    s: [['Names', { bell: 8 }], ['Names', { bell: 8 }], ['Good Memory', { tolls: 10 }], ['Names', { bell: 8 }], ['Good Memory', { tolls: 10 }]], nt: [['Read Aloud Twice', { tolls: 30 }], ['Friendly Terms', { bellcost: -20 }]], k: ['Held Note', { bellhold: 2, nobellre: 1 }, 'You may hold 3 offers at the Bell, not 1. You cannot reroll.'] },
];
// one short exact line for each effect on a sounding or lure: {v} is the number
const FXTEXT = {
  rift: '+{v}% chance of a Rip', vault: '+{v}% chance of a Sealed Hold', rival: '+{v}% chance of a Rival', shrine: '+{v}% chance of a Shrine', bell: '+{v}% chance of a Drowned Bell', fog: '+{v}% chance of Fog',
  iiq: '{v}% more of everything', iir: '{v}% better finds', gear: '{v}% more worn items', uniq: '{v}% more chance of a Named item', letters: '{v}% more letters', charts: '{v}% more charts', embers: '{v}% more embers', lures: '{v}% more lures', glass: '{v}% more Rip Glass', kept: '{v}% more chance of a Kept', pack: '{v}% more monsters in each pack', rares: '{v}% more magic and rare monsters', boss: 'Bosses have {v}% more life',
  bossn: 'The boss chest shows {v} more things', bossc: 'Bosses drop {v} more embers', bossu: '+{v}% chance of a Named item on each map', boss2: 'You keep one more thing from the boss chest', riftsize: 'Rips hold {v}% more monsters', riftq: 'Rips hold {v}% more glass and jewels', vaultn: 'Sealed Holds carry {v} more items', vaultc: 'Sealed Holds carry {v} more embers',
  rivalr: 'Rivals carry {v} more items', rivalu: '+{v}% chance for Rivals to wear one of their own Named items', shrinep: 'Shrine blessings are {v}% stronger', tolls: '{v}% more tolls', bellcost: 'Bell offers cost {v}% less', fogstep: 'Fog rewards start {v} step up', fogsoft: 'Each step of Fog strengthens monsters by 5%, not 8%',
  ownpost: "+{v}% chance that a letter is from the location's own list", letterpair: 'Letters have a {v}% chance to come in pairs', chartup: '+{v}% chance for charts to drop one tier higher', chartq: 'Charts drop with {v}% quality', emberfine: 'Flux Embers have a {v}% chance to drop as another kind', emberpair: 'Embers have a {v}% chance to drop in pairs',
  haste: 'Second Wind needs {v} fewer kills', modpay: 'Chart dangers pay {v}% more', modskip: 'The lightest danger on each chart pays, but does nothing to you',
};
const fxText = fx => Object.keys(fx).map(k => { let s = (FXTEXT[k] || k).replace('{v}', Math.abs(fx[k])); if (fx[k] === 1) s = s.replace('more things', 'more thing').replace('more items', 'more item').replace('more embers', 'more ember').replace('fewer kills', 'fewer kill'); return s; }).join('. ') + '.';
const SOUNDINGS = (() => {
  const N = [], COST = { start: 0, small: 1, notable: 2, key: 4 }, by = {};
  const add = o => { o.links = []; o.cost = COST[o.type]; N.push(o); by[o.id] = o; return o; }, E = [];
  const link = (a, b) => { a.links.push(b.id); b.links.push(a.id); E.push([a, b]); }, rad = d => d * Math.PI / 180, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const start = add({ id: 's0', x: 0, y: 0, type: 'start', g: 'home', n: 'Start', fx: {}, d: 'You start here. It is free.' });
  const HOME = [['First Post', { letters: 5 }], ['Tide Table', { charts: 6 }], ['Tackle Box', { lures: 8 }], ['Warm Coat', { embers: 5 }], ['Good Eyes', { iir: 8 }], ['Strong Arms', { iiq: 3 }]];
  const ring = HOME.map(([n, fx], i) => { const a = rad(-90 + i * 60); return add({ id: 'h' + i, x: Math.round(Math.cos(a) * 96), y: Math.round(Math.sin(a) * 96), type: 'small', g: 'home', n, fx, d: fxText(fx) }); });
  ring.forEach((n, i) => { link(start, n); link(n, ring[(i + 1) % 6]); });
  const cl = SGROUPS.map((G, q) => {
    const outer = q > 5, a = rad(-90 + (q % 6) * 60 + (outer ? 30 : 0)), R0 = outer ? 575 : 292, cx = Math.cos(a) * R0, cy = Math.sin(a) * R0, c = { s: 0, n: 0 };
    G.x = Math.round(cx); G.y = Math.round(cy);
    const L = G.p.map(([x, y], i) => { const r = G.roles[i], src = r === 'k' ? G.k : r === 'n' ? G.nt[c.n++] : G.s[c.s++]; return add({ id: G.g + i, x: Math.round(cx + x), y: Math.round(cy + y), type: { s: 'small', n: 'notable', k: 'key' }[r], g: G.g, n: src[0], fx: src[1], d: src[2] || fxText(src[1]) }); });
    G.l.forEach(([i, j]) => link(L[i], L[j])); return L;
  });
  // six buoys on the outer rim, between the outer figures
  const BUOY = [['North Buoy', { iiq: 4 }], ['Fog Buoy', { letters: 6 }], ['Wreck Buoy', { uniq: 6 }], ['South Buoy', { iiq: 4 }], ['Glass Buoy', { lures: 8 }], ['Bell Buoy', { embers: 6 }]];
  const buoy = BUOY.map(([n, fx], i) => { const a = rad(-90 + i * 60); return add({ id: 'b' + i, x: Math.round(Math.cos(a) * 610), y: Math.round(Math.sin(a) * 610), type: 'small', g: 'rim', n, fx, d: fxText(fx) }); });
  // join figures by the shortest line that crosses nothing, passes near no other light, and never ends on a keystone
  const o3 = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)), cross = (a, b, c, d) => a !== c && a !== d && b !== c && b !== d && o3(a, b, c) !== o3(a, b, d) && o3(c, d, a) !== o3(c, d, b);
  const near = (p, a, b) => { const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (dist(a, b) ** 2 || 1))); return Math.hypot(p.x - a.x - t * (b.x - a.x), p.y - a.y - t * (b.y - a.y)); };
  const join = (A, B) => { const P = []; for (const a of A) for (const b of B) if (a.type !== 'key' && b.type !== 'key') P.push([dist(a, b), a, b]); P.sort((x, y) => x[0] - y[0]); for (const [, a, b] of P) if (!E.some(e => cross(a, b, e[0], e[1])) && !N.some(p => p !== a && p !== b && near(p, a, b) < 28)) { link(a, b); return; } };
  for (let i = 0; i < 6; i++) join([ring[i]], cl[i]);
  for (let i = 0; i < 6; i++) { join(cl[i], cl[6 + i]); join(cl[(i + 1) % 6], cl[6 + i]); }
  for (let i = 0; i < 6; i++) join(cl[i], cl[(i + 1) % 6]);
  for (let i = 0; i < 6; i++) { join([buoy[i]], cl[6 + i]); join([buoy[i]], cl[6 + (i + 5) % 6]); }
  return N;
})();
const SOUNDING = Object.fromEntries(SOUNDINGS.map(n => [n.id, n]));

// ================= words =================
const COURSENAMES = ['Kittiwake', 'Speedwell', 'Mary Ann', 'Sandpiper', 'Provider', 'Two Brothers', 'Lodestar', 'Marigold', 'Halcyon', 'Good Hope', 'Constance', 'Evening Star', 'Lapwing', 'Blackwater'];
const WORDS = {
  place: { chart: 'Harbour', slipway: 'Set out', locker: 'Gear', cardtable: 'Skills', treefloor: 'Tree', mirror: 'Character', office: 'Letters', market: 'Market', ledger: 'Collection', soundings: 'Soundings' },
  thing: { chart: 'chart', lure: 'lure', letter: 'letter', kept: 'Kept', salt: 'salt', glass: 'Rip Glass', key: 'Rip Key', seal: 'Seal', invite: 'Invitation', course: 'saved setup', haul: 'Haul', toll: 'toll', tier: 'Tier', quality: 'Quality', rough: 'Rough', favoured: 'Favoured', danger: 'Danger', drowned: 'Drowned' },
  btn: { launch: 'Set out', again: 'Run again', roll: 'Roll', safe: 'Roll until safe', stack: 'Roll the stack', bait: 'Set lures', clear: 'Remove lures', walk: 'Walk there', save: 'Save setup', hand: 'Trade in', pin: 'Pin', unpin: 'Unpin', sell: 'Sell', buy: 'Buy', change: 'Exchange', join: 'Trade 3 for 1', forge: 'Make a Rip Key', take: 'Take', reroll: 'Reroll', hold: 'Hold', leave: 'Leave', enter: 'Walk in', round: 'Go round', fav: 'Favour', avoid: 'Avoid', plan: 'Plan {n}', refund: 'Refund', open: 'Open', home: 'Home' },
  help: {
    chart: 'Each chart can be used once. Dangers make the map harder and pay you more.', tier: 'Higher tiers have stronger monsters and better drops.', free: 'You can always walk to a place you have opened, with no lures, at its lowest tier, for half the loot.',
    roll: 'Salt gives a chart dangers, or rolls the ones it has again.', safe: 'Spends salt until no danger on your avoid list is left.', avoid: 'Mark the dangers your build cannot handle.', drown: 'May improve the chart or do nothing. The chart can never be changed again.',
    lure: 'Lures add something to the next map and are used up. You cannot set two of the same kind.', slot4: 'A fourth lure slot opens when you beat the Gravetide.', join: 'Three lures of one kind and grade make one of the next grade.',
    letter: 'Trade a full set for the item it shows.', pct: 'Rough chance of at least one in a run, with the chart as it is now.', pin: 'A pinned letter can turn up at the Market and at the Bell. The Bell never has one for a Kept.', fav: 'Mark up to 3 locations. Their charts drop more often.',
    rough: 'Clear this location with a rare chart of tier 6 or more for a second Soundings point.', soundings: 'Points come from new locations and Rough marks. Refunds are free.', plan: 'Three plans. Changing between them is free.', cost: 'Small nodes cost 1 point, notables 2, keystones 4.',
    glass: '60 Rip Glass make a Rip Key.', seal: 'Three different Seals open the Gravetide.', spring: 'A Spring Tide boss is much stronger, and can drop things the usual one cannot.', kept: 'There are nine. Each one changes how a build works.', haul: 'What the map was worth in salt, less what you spent on it.',
    bell: 'Kills earn tolls. Unspent tolls are lost unless you hold an offer.', hold: BELL.hold, fog: 'Each turn inside, monsters grow 8% stronger and the reward improves. Clear it within 5 turns or you lose the reward.',
    course: 'A saved setup remembers the location, tier, rolls, lures and plan, and rebuilds it from what you own.', market: 'New stock after every 5 maps.', sell: 'An improved item sells for what it was worth when found, or 30% of what it is worth now if that is more.', graft: 'Three lines are laid out. Take one; the other two are gone.', chest: 'Take {n}. What you leave turns to salt.', named: 'Take one of these three. The other two are gone.', dry: 'A Named item within {n} maps, at the latest.',
  },
  empty: { charts: 'No charts yet. They drop on maps, and you can walk to any place you have opened.', lures: 'No lures yet. They drop on maps, and the Market sells them.', letters: 'No letters yet. They drop on maps.', courses: 'No saved setups yet.', kept: 'None found yet.', bell: 'You have no tolls to spend.', sets: 'No full sets yet.' },
  warn: { avoid: 'This chart has a danger on your avoid list.', res: 'Your resistances are low for this tier.', deep: 'This is {n} tiers above anything you have cleared.', nolure: 'Bare Hook: lures cannot be set.', last: 'This is your last chart at this tier.', trade: 'One Trade: this lure will do nothing.', nosalt: 'You are {n} salt short.', nopts: 'You need {n} more points.', path: 'It must connect to a node you hold.', full: 'You can hold 60 charts. Sell some first.' },
  end: { haul: 'Haul', best: 'Best find', cost: 'Spent', profit: 'Profit', loss: 'Loss', nearly: 'Close to done', first: 'New', left: '{n} to go', done: 'Ready to trade in', clean: 'Map complete.' },
  letterIn: ['Delivered. This came back for you.', 'Delivered. The clerk has your reward.', 'Delivered, with thanks from the sender.', 'Delivered. This was waiting for you.'],
  danger: ['None', 'Low', 'Some', 'High', 'Very high', 'Extreme'], // danger 0 to 5
  ledger: { u: 'Named items', k: 'The Kept', l: 'Letters', r: 'Rivals', b: 'Bosses' }, unseen: 'Not found yet', odds: 'About 1 in {n}', from: 'Found at', foundHere: 'Found here',
  ladder: [['Tier 1 to 5', 'Learn the basics'], ['Tier 6 to 10', 'Improve charts and add lures'], ['Tier 11 to 15', 'Save setups you like'], ['Tier 16', 'Replay for the best loot'], ['The Gates', 'Three bosses, each with a Seal'], ['The Gravetide', 'The final boss'], ['Spring Tide', 'Harder versions of the four bosses'], ["The Harbourmaster's Office", 'By invitation']],
};

if (typeof module !== 'undefined') module.exports = { manyOf, EFFECT, PAYTEXT, MECH, FOGSTEPS, BELL, GRADE, LUREKIND, LURES, LURE, CHARTMODS, CLASSN, CHARTRULES, EMBERNEW, CHARTCUR, SALT, MARKET, DROPS, UNDER, SPRING, KEPT, KEPTLINE, LETTERS, LETTER, lettersAt, rewardText, SALVORS, SALVOR, HARBOURMOVES, HARBOURMASTER, INVITE, SGROUPS, FXTEXT, fxText, SOUNDINGS, SOUNDING, COURSENAMES, WORDS };
