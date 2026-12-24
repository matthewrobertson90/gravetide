'use strict';
// GRAVETIDE - content tables. Everything a designer would tune lives here.

// ---------- stats: key -> label. {v} is the signed value ----------
const STAT = {
  inc_dmg: '{v}% damage', inc_fire: '{v}% cinder damage', inc_cold: '{v}% rime damage', inc_light: '{v}% storm damage',
  inc_phys: '{v}% iron damage', inc_void: '{v}% murk damage', inc_attack: '{v}% attack damage', inc_spell: '{v}% spell damage',
  inc_proj: '{v}% projectile damage', inc_area: '{v}% area damage', inc_minion: '{v}% minion damage', inc_dot: '{v}% damage over time',
  more_dmg: '{m} damage', more_fire: '{m} cinder damage', more_cold: '{m} rime damage', more_light: '{m} storm damage',
  more_phys: '{m} iron damage', more_void: '{m} murk damage', more_attack: '{m} attack damage', more_spell: '{m} spell damage',
  more_proj: '{m} projectile damage', more_area: '{m} area damage', more_minion: '{m} minion damage', more_dot: '{m} damage over time',
  more_life: '{m} maximum life', more_ward: '{m} maximum ward', more_taken: '{m} damage taken',
  add_phys: 'Adds {n} iron damage', add_fire: 'Adds {n} cinder damage', add_cold: 'Adds {n} rime damage',
  add_light: 'Adds {n} storm damage', add_void: 'Adds {n} murk damage',
  gain_fire: 'Gain {n}% of damage as extra cinder', gain_cold: 'Gain {n}% of damage as extra rime',
  gain_light: 'Gain {n}% of damage as extra storm', gain_void: 'Gain {n}% of damage as extra murk',
  crit: '{v}% critical chance', critb: '{v}% base critical chance', critm: '{v}% critical multiplier', pen: 'Hits penetrate {n}% resistance',
  life: '{v} maximum life', inc_life: '{v}% maximum life', ward: '{v} maximum ward', inc_ward: '{v}% maximum ward',
  wardrate: '{v}% ward recharge each turn', armour: '{v} armour', evasion: '{v} evasion', inc_def: '{v}% armour and evasion', block: '{v}% chance to block',
  res_fire: '{v}% cinder resistance', res_cold: '{v}% rime resistance', res_light: '{v}% storm resistance', res_void: '{v}% murk resistance', res_max: '{v}% to maximum resistances',
  leech: 'Leech {n}% of damage as life, up to 20% of your life each turn', lok: 'Heal {n} life on kill', wok: 'Gain {n} ward on kill', regen: 'Regenerate {n}% life each turn',
  mana: '{v} breath each turn', draw: '{v} card drawn each turn', cap: '{v} maximum minions', haste: 'Second Wind needs {n} fewer kills',
  burnC: '{v}% chance to burn', freezeC: '{v}% chance to freeze, or chill a boss', shockC: '{v}% chance to shock', poisonC: '{v}% chance to poison', bleedC: '{v}% chance to bleed',
  inc_ail: '{v}% ailment effect', ailT: '{v} turn to ailment duration',
  proj: '{v} projectile', chain: '{v} chain', rad: '{v} area radius', echo: '{v} echo of this card', copies: '{v} copy in your deck', cost: '{v} breath cost',
  cull: 'Execute enemies below {n}% life, except bosses', expC: '{n}% chance for kills to explode', expP: 'Explosions deal {v}% of victim life',
  hexhit: 'Enemies hit take {n}% more damage for 2 turns', ramp: '{n}% more damage per card played this turn',
  lvl_all: '{v} to level of all skills', lvl_fire: '{v} to level of cinder skills', lvl_cold: '{v} to level of rime skills', lvl_light: '{v} to level of storm skills',
  lvl_phys: '{v} to level of iron skills', lvl_void: '{v} to level of murk skills', lvl_minion: '{v} to level of minion skills',
  flask: '{v}% flask charges gained', iiq: '{v}% item quantity', iir: '{v}% item rarity', xp: '{v}% experience', wlocal: '{v}% weapon damage',
  // build-warping rules
  f_burnspread: 'Burning enemies that die spread their burn to neighbours',
  f_poisonspread: 'Poisoned enemies that die spread half their poison to neighbours',
  f_shatter: 'Frozen enemies shatter when killed, dealing 30% of their life as rime around them',
  f_firsttwice: 'The first skill card you play each turn echoes once',
  f_retain: 'You keep unplayed cards between turns',
  f_blood: 'If you are short of breath, you can pay 7% life for each breath you are missing',
  f_overkill: '70% of overkill damage strikes the nearest enemy',
  f_nocrit: 'You never deal critical hits', f_critonly: 'Non-critical hits deal 40% less damage',
  f_shock2: 'Shock effect is doubled', f_critshock: 'Critical hits always shock and arc to 1 more enemy',
  f_armourall: 'Armour applies to every damage type', f_noeva: 'You cannot evade',
  f_lowlife: '60% more damage while below half life', f_fulllife: '35% more damage while at full life',
  f_minstrike: 'Your minions attack for half damage whenever you play a rite', f_minexp: 'Minion kills always explode',
  f_wardspell: '1% spell damage per 6 maximum ward, up to 200%', f_armdmg: '1% attack damage per 25 armour', f_evacrit: '1% critical chance per 20 evasion',
  f_riteFree: 'Rites cost no breath', f_killmana: 'The first kill each turn grants 1 breath', f_bossdmg: '40% more damage against bosses and rares',
  f_coldburn: 'Your rime damage also burns', f_alldot: 'Ailments tick once immediately when you inflict them', f_momx: 'Second Wind also grants 8% more damage for the rest of the turn',
  f_nohit: 'Damage taken is spread over 3 turns', f_wardlife: 'Leech also restores ward', f_bleedexp: 'Bleeding enemies always explode when killed',
  f_frzcrit: 'Your hits on frozen enemies always crit', f_lucky: 'Critical chance is rolled twice', f_crittick: 'The first critical hit a card lands on an enemy makes its damage over time tick at once',
  f_burnstack: 'Burns add together, up to 4 times', f_dotlife: 'Damage over time you inflict restores 1% life per enemy each turn, up to 10%', f_expburn: 'Explosions burn everything they hit',
  f_allvoid: 'All your damage becomes murk', f_chill: 'Your rime hits chill. Chilled enemies deal 30% less damage for 2 turns', f_selfchain: 'Chains can return to enemies they already struck, for 30% damage',
  f_sac: 'Your other skill cards consume a minion to echo once', f_minweapon: 'Minions add half your weapon damage to their strikes', f_minward: 'Each minion strike restores 2% of your ward',
  f_momheal: 'Second Wind restores 8% of your life and ward', f_dodgemom: 'Evading a hit counts as a kill for Second Wind', f_riposte: 'When you block, your main skill strikes the attacker for 60% damage',
  f_overleech: 'Leech beyond full life becomes a barrier, up to 40% of your life', f_ci: 'Your maximum life is 1. The rest becomes ward, and life flasks restore ward',
  f_bank: 'Up to 3 unspent breath carries over to your next turn', f_third: 'Every third skill card you play each turn deals double damage', f_last: 'The last card in your hand deals 80% more damage',
  f_alone: 'Your second skill leaves your deck. Your main skill deals 20% more damage', f_crowd: '4% more damage for each enemy on the field, up to 40%',
  // class signatures: each f_ rule belongs to one class, the rest are its ascendancy upgrades
  f_light: "The first skill card you play each turn leaves a False Light where it lands. The 3 nearest monsters walk to it instead of attacking, then it explodes for 90% of your main skill's damage around it. Once the tide starts to rise, monsters ignore it",
  lightN: 'Your False Light draws {n} more monsters', lightP: '{v}% False Light damage', f_lightburn: 'Your False Light always burns what it hits',
  f_thunder: 'Every third card you play calls thunder. It hits each enemy again for 55% of the damage your cards have done to it since the last thunder',
  f_longcount: 'Thunder comes on every fourth card instead, and hits twice as hard', f_thunderarc: 'Thunder also strikes the enemy nearest each one it hits, for half',
  f_slate: 'Half of all damage to your life is held as debt instead. Each kill clears debt worth 5% of your life. At the end of every third turn you lose life equal to the debt that is left. You deal 1% more damage for each 1% of your life you owe, up to 40%',
  slateP: '{n}% more of the damage to your life is held as debt', f_credit: 'Life you pay to play a card is added to your debt instead', debtMax: 'The most damage you can gain from debt is {n}% higher',
  f_stash: 'When your turn ends, the costliest skill card left in your hand is hidden as Contraband. Next turn it is back in your hand, free to play. It deals 40% more damage for each turn it was hidden, up to 120%',
  stashN: 'Hide {n} more card as Contraband', f_stashpois: 'Contraband inflicts double poison',
  f_named: 'Each of your dead strikes 4% harder for every kill it makes, until the map ends, up to 100%. They go first for whatever your last card hit',
  f_firstname: 'The first of your dead also counts every kill the others make', f_inherit: 'New dead arrive with half the kills of your best',
};
// the Nine Kept: one enormous rule each. Not in STAT, because the item sheet prints KEPT[i].rules instead
const KEPTF = {
  k_berth: 'Monsters and bosses act only on every second turn', k_coat: 'Each new wave gives you a random blessing until the map ends. When you are offered three blessings, you take all three', k_bothasc: 'You also have every node of the ascendancy you did not choose',
  k_share: "Your second skill also uses every one of your main skill's supports that fits it", k_twice: 'The first time you play each different card in a turn, rites included, it happens twice', k_shoes: 'Second Wind always needs exactly 3 kills, however many times you get it in a turn',
  k_pair: 'Whenever you play your main skill, your second skill is cast at the same place. It costs nothing', k_bell: "The first time you clear a wave each turn, gain a full turn's breath and draw a full turn's cards", k_heart: 'You have every notable in the district where it is socketed',
};
const TYPES = ['phys', 'fire', 'cold', 'light', 'void'];
const TYPE_NAME = { phys: 'Iron', fire: 'Cinder', cold: 'Rime', light: 'Storm', void: 'Murk' };
// what each family is, and the one thing only it does
const FAMILY = {
  phys: { n: 'Iron', d: 'Anchors, hooks and chain.', r: 'A bleed deals 50% more damage when the monster moves.' },
  fire: { n: 'Cinder', d: 'Fire that burns under water.', r: 'A burn grows 25% hotter each turn, up to about double.' },
  cold: { n: 'Rime', d: 'Ice and freezing water.', r: 'Frozen monsters are brittle. Iron damage hits them 40% harder.' },
  light: { n: 'Storm', d: 'Lightning.', r: 'Shocked monsters conduct. 12% of each hit runs on to the nearest other shocked monster.' },
  void: { n: 'Murk', d: 'Poison from the sea bed.', r: 'A magic or rare monster with 5 poisons on it loses its traits.' },
};

// ---------- skills ----------
// shape: blast proj chain column row sweep all single random summon
const SKILLS = {
  emberlob: { n: 'Emberlob', ty: 'fire', tags: ['spell', 'area'], shape: 'blast', rng: 3, rad: 1, cost: 1, base: 32, ail: { burnC: 60 }, ic: 'flame', d: 'Throws a coal up to 3 squares. It hits the square and the ones beside it.' },
  cindernova: { n: 'Burn the Boats', ty: 'fire', tags: ['spell', 'area'], shape: 'front', rad: 2, cost: 2, base: 39, ail: { burnC: 50 }, ic: 'nova', d: 'Burns everything within 2 squares of you.' },
  starfall: { n: 'Wrong Stars', ty: 'fire', tags: ['spell', 'area', 'proj'], shape: 'random', proj: 6, cost: 2, base: 18, ail: { burnC: 25 }, ic: 'meteor', d: 'Six burning stars hit random enemies. Extra area radius makes each one splash.' },
  stormleash: { n: 'Stormleash', ty: 'light', tags: ['spell', 'chain'], shape: 'chain', rng: 3, chain: 4, cost: 1, base: 22, ail: { shockC: 30 }, ic: 'bolt', d: 'Lightning that strikes up to 3 squares away, then jumps between monsters standing close together.' },
  thunderhead: { n: 'Thunderhead', ty: 'light', tags: ['spell', 'area'], shape: 'all', cost: 3, base: 48, ail: { shockC: 50 }, ic: 'cloud', d: 'Lightning hits every enemy. Extra area radius adds 12% damage instead.' },
  rimewave: { n: 'Rimewave', ty: 'cold', tags: ['spell', 'area'], shape: 'row', rng: 3, push: 1, cost: 1, base: 15.5, ail: { freezeC: 20 }, ic: 'wave', d: 'A freezing wave hits one whole row within 3 squares and pushes it back a square.' },
  glacierspike: { n: 'Rime Harpoon', ty: 'cold', tags: ['spell', 'proj'], shape: 'single', rng: 4, push: 1, cost: 1, base: 19, ail: { freezeC: 35 }, critb: 8, ic: 'spike', d: 'A heavy ice harpoon hits one enemy up to 4 squares away and pushes it back a square.' },
  plaguebloom: { n: 'Murkbloom', ty: 'void', tags: ['spell', 'area', 'dot'], shape: 'blast', rng: 3, rad: 2, cost: 1, base: 8.7, dot: 1, ic: 'spore', d: 'Poisons everything near a square up to 3 away, for 3 turns. Stacks, and can carry any ailment.' },
  soulrend: { n: 'Drowned Kiss', ty: 'void', tags: ['spell', 'proj'], shape: 'column', cost: 1, base: 33, leech: 3, ic: 'rend', d: 'Runs in a straight line from you, through everything, and heals you for part of the damage.' },
  reapersarc: { n: 'Flensing Sweep', ty: 'phys', tags: ['attack', 'area'], shape: 'sweep', cost: 1, mult: 2.5, ail: { bleedC: 25 }, ic: 'scythe', d: 'Sweeps the three squares in front of you, whichever way you turn.' },
  gravequake: { n: 'Gravequake', ty: 'phys', tags: ['attack', 'area'], shape: 'blast', rng: 1, rad: 2, cost: 2, mult: 2, aftershock: 1, ic: 'quake', d: 'Slams the ground beside you, then hits again for half damage.' },
  bonecyclone: { n: 'Bone Maelstrom', ty: 'phys', tags: ['attack', 'area'], shape: 'front', rad: 1, cost: 1, mult: 1.3, ramp: 15, ic: 'cyclone', d: 'Hits everything next to you. Deals 15% more damage for each card you have played this turn.' },
  splitvolley: { n: 'Split Volley', ty: 'phys', tags: ['attack', 'proj'], shape: 'proj', rng: 4, proj: 4, cost: 1, mult: .66, ic: 'arrows', d: 'Fires four arrows at a monster up to 4 squares away and those near it.' },
  venomfang: { n: 'Eel Knives', ty: 'void', tags: ['attack', 'proj'], shape: 'proj', rng: 3, proj: 3, cost: 1, mult: .57, ail: { poisonC: 100 }, ic: 'fang', d: 'Throws three knives up to 3 squares away. They always poison.' },
  railshot: { n: 'Bottled Storm', ty: 'light', tags: ['attack', 'proj'], shape: 'column', cost: 1, mult: 1.35, critb: 6, ail: { shockC: 20 }, ic: 'rail', d: 'A bolt of lightning runs in a straight line from you, through everything.' },
  raisehusk: { n: 'Raise Husk', ty: 'phys', tags: ['spell', 'minion'], shape: 'summon', cost: 1, base: 10, mhits: 2, ic: 'skull', d: 'Raises a drowned sailor beside you. He walks up and strikes twice every turn, and blows can land on him instead of you. At your limit, all your dead strike at once for 75% damage.' },
  bonechoir: { n: 'Bone Choir', ty: 'cold', tags: ['spell', 'minion'], shape: 'summon', cost: 2, base: 5.4, mhits: 4, mr: 3, ail: { freezeC: 12 }, ic: 'choir', d: 'Raises a singer who strikes four times every turn, up to 3 squares away. At your limit, all your dead strike at once.' },
  pyrehound: { n: 'Pyrehound', ty: 'fire', tags: ['spell', 'minion'], shape: 'summon', cost: 2, base: 14, mhits: 2, msp: 3, ail: { burnC: 60 }, ic: 'hound', d: 'Raises a burning hound that runs 3 squares and bites twice every turn. At your limit, all your dead strike at once.' },
};
const RITES = {
  warhorn: { n: 'Foghorn', cost: 1, ic: 'horn', d: 'Your next damaging card deals {a}% more damage. Draw 1 card.', a: 60, up: 5 },
  hex: { n: 'Evil Eye', cost: 1, ic: 'eye', d: 'Every enemy takes {a}% more damage for 3 turns.', a: 30, up: 3 },
  slipstream: { n: 'Slipstream', cost: 0, ic: 'wind', d: 'Draw 2, move once more for free and gain {a}% evade chance until next turn.', a: 25, up: 1 },
  bastion: { n: 'Sea Wall', cost: 1, ic: 'shield', d: 'Gain a barrier worth {a}% of your life and ward until your next turn.', a: 60, up: 5 },
  bloodletting: { n: 'Bloodletting', cost: 0, ic: 'drop', d: 'Lose 12% life. Gain 2 breath and {a}% more damage this turn.', a: 15, up: 2 },
  detonate: { n: 'Detonate', cost: 1, ic: 'burst', d: 'Every damage over time effect deals {a}% of its remaining damage at once.', a: 80, up: 8 },
  undertow: { n: 'Undertow', cost: 1, ic: 'tide', d: 'Deal {a}% of your main card to everything within 2 squares and push it back a square.', a: 70, up: 8 },
};
const AURAS = {
  cinderherald: { n: 'Vow of Cinders', res: 1, ic: 'flame', d: 'Adds cinder damage, and kills can explode.', m: { expC: [22, 2], gain_fire: [12, 1.2] } },
  stormherald: { n: 'Vow of Storms', res: 1, ic: 'bolt', d: 'Adds storm damage, shock and critical hits.', m: { gain_light: [14, 1.5], shockC: [20, 1], crit: [30, 4] } },
  frostherald: { n: 'Vow of Rime', res: 1, ic: 'spike', d: 'Adds rime damage, and frozen enemies shatter.', m: { f_shatter: [1, 0], freezeC: [12, 1], gain_cold: [10, 1] } },
  malice: { n: 'Vow of Malice', res: 1, ic: 'eye', d: 'Adds murk damage and damage over time.', m: { gain_void: [16, 1.5], inc_dot: [20, 3] } },
  ironskin: { n: 'Vow of Iron', res: 1, ic: 'shield', d: 'Adds armour, and you take less damage.', m: { armour: [60, 28], more_taken: [-10, -.4] } },
  tidewall: { n: 'Vow of Salt', res: 1, ic: 'tide', d: 'Adds ward, and more of it returns each turn.', m: { ward: [22, 11], wardrate: [20, 1] } },
  zeal: { n: 'Vow of Lanterns', res: 1, ic: 'wind', d: 'Draws an extra card each turn.', m: { draw: [1, 0], inc_dmg: [10, 3] } },
  packcall: { n: 'Vow of Company', res: 1, ic: 'hound', d: 'Adds a minion, and all of them hit harder.', m: { more_minion: [12, 1.5], cap: [1, 0] } },
};
// supports: need = tags that must be present (any of); no = tags excluded
const SUPPORTS = {
  forking: { n: 'Forking', need: ['proj', 'chain'], m: { chain: 2, more_dmg: -4 }, ic: 'fork' },
  multishot: { n: 'Double Handful', need: ['proj'], m: { proj: 2, more_dmg: -10 }, ic: 'arrows' },
  widen: { n: 'Spread Net', need: ['area'], shapes: ['blast', 'front', 'row', 'sweep', 'random'], m: { rad: 1, more_dmg: -4 }, ic: 'nova' },
  focus: { n: 'The Narrows', need: ['area'], shrink: 1, m: { rad: -1, more_dmg: 45 }, ic: 'eye' },
  echoing: { n: 'Echoing', need: ['spell', 'attack'], no: ['minion'], m: { echo: 1, more_dmg: -32 }, ic: 'echo' },
  kindle: { n: 'Kindle', m: { gain_fire: 24, burnC: 40 }, ic: 'flame' },
  rimebind: { n: 'Rimebind', m: { gain_cold: 22, freezeC: 14 }, ic: 'spike' },
  overcharge: { n: 'Live Wire', m: { gain_light: 24, shockC: 35 }, ic: 'bolt' },
  envenom: { n: 'Envenom', m: { poisonC: 65, gain_void: 16 }, ic: 'fang' },
  lacerate: { n: 'Gutting', need: ['attack'], ty: 'phys', m: { bleedC: 60, more_phys: 12 }, ic: 'scythe' },
  slowdeath: { n: 'Slow Leak', m: { more_dot: 24, ailT: 1 }, ic: 'spore' },
  headsman: { n: 'Headsman', m: { cull: 15, more_dmg: 14 }, ic: 'axe' },
  vampiric: { n: 'Lamprey', m: { leech: 5, more_dmg: 12 }, ic: 'drop' },
  keen: { n: 'Whetted', no: ['minion', 'dot'], m: { critb: 7, crit: 40 }, ic: 'fang' },
  cruelty: { n: 'Cruelty', no: ['minion', 'dot'], m: { critm: 60, more_dmg: 8 }, ic: 'burst' },
  thrift: { n: 'Shallow Breath', m: { cost: -1, more_dmg: -12 }, ic: 'coin' },
  ascendant: { n: 'Old Hand', m: { lvl_all: 3 }, ic: 'star' },
  brutality: { n: 'Dead Weight', need: ['attack', 'minion'], ty: 'phys', m: { more_phys: 42 }, ic: 'quake' },
  multiplicity: { n: 'Stowaways', m: { copies: 2, more_dmg: 14 }, ic: 'cards' },
  frailty: { n: 'Weak Hull', m: { hexhit: 16, more_dmg: 10 }, ic: 'skull' },
  volatile: { n: 'Dry Powder', m: { expC: 30, more_dmg: 12 }, ic: 'burst' },
  frenzy: { n: 'Rising Swell', no: ['minion'], m: { ramp: 6 }, ic: 'cyclone' },
  horde: { n: 'Full Crew', need: ['minion'], m: { cap: 2, lok: 4 }, ic: 'choir' },
  savagery: { n: 'Bad Company', need: ['minion'], m: { more_minion: 30 }, ic: 'hound' },
  piercing: { n: 'Bodkin', m: { pen: 16, more_dmg: 10 }, ic: 'rail' },
  arcane: { n: 'Old Words', need: ['spell'], no: ['minion'], m: { more_spell: 34 }, ic: 'wave' },
};

// ---------- classes: five trades. sig is the one rule no other class has ----------
// ---------- crew: people you put on the board. pct: a strike, as a share of one hit of your main card. blows: how many they stand. mv: squares a move. a: the number in the text, which grows with their level ----------
const CREWL = [1, 6, 14], CREWMAX = 4, CREW = {
  deckhand: { n: 'Deckhand', cost: 1, blows: 3, mv: 2, pct: 45, ic: 'shield', d: 'Stands in the way. Monsters next to him go for him instead of you.' },
  bell: { n: 'Bell Boy', cost: 1, blows: 2, mv: 2, pct: 35, ic: 'horn', d: 'When he arrives, draw a card.' },
  dog: { n: "Ship's Dog", cost: 1, blows: 2, mv: 4, pct: 50, ic: 'hound', d: 'Runs 4 squares. Bites twice as hard when the monster is below half life.' },
  powder: { n: 'Powder Boy', cost: 1, blows: 1, mv: 2, pct: 35, a: 150, ic: 'burst', d: 'When he falls, his keg goes off and every monster within a square takes {a}% of your main card.' },
  lamp: { n: 'Lamp Girl', cost: 1, blows: 2, mv: 2, pct: 25, a: 30, ic: 'flame', d: 'Your cards deal {a}% more damage to monsters next to her.' },
  gunner: { n: 'Gunner', cost: 2, blows: 2, mv: 1, pct: 85, line: 1, ic: 'spike', d: 'Fires in a straight line at any distance, and pushes what she hits back a square.' },
  net: { n: 'Netmender', cost: 2, blows: 2, mv: 2, pct: 35, ic: 'wave', d: 'When he arrives, every monster within a square of him is held fast and misses its next turn.' },
  diver: { n: 'Diver', cost: 2, blows: 3, mv: 1, pct: 60, any: 1, ic: 'tide', d: 'Comes up on any free square. When he arrives, he pushes everything next to him away.' },
  captain: { n: 'Old Captain', cost: 2, blows: 2, mv: 2, pct: 40, a: 50, ic: 'horn', d: 'Everyone on your side standing next to him strikes {a}% harder.' },
  echo: { n: 'The Caller', cost: 3, blows: 2, mv: 2, pct: 25, a: 35, ic: 'choir', d: 'Once a turn, when you play a skill, she calls it again from where she stands, for {a}% damage.' },
};
// ---------- knacks: one rule each. on: what sets it off. lim: times a turn. a: the number in the text ----------
const KNACKL = [3, 8, 15, 24, 34], KNACKS = {
  rebound: { n: 'Rebound', on: 'push', lim: 3, a: 40, f: 'Shove', ic: 'tide', d: 'A monster you push takes {a}% of your main card.' },
  yard: { n: 'Wrecking Yard', on: 'bump', lim: 2, a: 55, f: 'Shove', ic: 'quake', d: 'When a monster is pushed into something, everything next to it takes {a}% of your main card.' },
  wire: { n: 'Live Wire', on: 'push', lim: 2, a: 75, f: 'Shove', ic: 'bolt', d: 'Push a shocked monster and lightning leaps to the two nearest for {a}% of your main card.' },
  brittle: { n: 'Brittle', on: 'push', lim: 2, a: 120, f: 'Shove', ic: 'spike', d: 'Push a frozen monster and it breaks, hitting it and everything next to it for {a}% of your main card.' },
  trail: { n: 'Blood Trail', on: 'push', lim: 3, a: 100, f: 'Shove', ic: 'drop', d: 'Push a bleeding, burning or poisoned monster and it takes {a}% of a turn of it at once.' },
  pileon: { n: 'Pile On', on: 'card', lim: 3, a: 60, f: 'Crew', ic: 'skull', d: 'When your card hits a monster next to somebody on your side, they strike it too, at {a}%.' },
  roll: { n: 'Roll Call', on: 'arrive', lim: 2, f: 'Crew', ic: 'horn', d: 'Crew strike as soon as they arrive.' },
  orders: { n: 'Last Orders', on: 'fall', lim: 2, f: 'Crew', ic: 'choir', d: 'When somebody on your side falls, everybody else strikes at once.' },
  pincer: { n: 'Pincer', on: 'pincer', lim: 2, a: 40, f: 'Crew', ic: 'scythe', d: 'Your cards deal {a}% more to a monster with you on one side of it and one of yours on the other.' },
  surefeet: { n: 'Sure Feet', on: 'kill', lim: 2, f: 'Footwork', ic: 'wind', d: 'After a kill you may move again for free.' },
  runstart: { n: 'Running Start', on: 'step', lim: 2, a: 35, f: 'Footwork', ic: 'wind', d: 'After you move, your next skill card deals {a}% more damage.' },
  nearmiss: { n: 'Near Miss', on: 'miss', lim: 4, a: 9, f: 'Footwork', ic: 'eye', d: 'Each blow that lands where you are no longer standing gives you {a}% more damage next turn.' },
  crossed: { n: 'Crossed Lines', on: 'own', lim: 2, f: 'Footwork', ic: 'arrows', d: 'When a monster hits one of its own, you have 1 more breath next turn.' },
  third: { n: 'Third Time', on: 'third', lim: 2, a: 50, f: 'Cards', ic: 'nova', d: 'Every third card you play in a turn, if it is a skill, plays again for {a}% damage.' },
  empty: { n: 'Empty Hand', on: 'empty', lim: 1, f: 'Cards', ic: 'drop', d: 'When you play the last card in your hand, draw 2.' },
  deep: { n: 'Deep Breath', on: 'air', lim: 2, f: 'Cards', ic: 'wave', d: 'An air pocket also draws you a card, and everybody on your side strikes.' },
};
// which knacks set each other off, for the skills screen
const KNW = { rebound: ['yard', 'trail', 'wire'], yard: ['rebound', 'crossed', 'surefeet'], wire: ['rebound', 'third', 'yard'], brittle: ['rebound', 'yard', 'surefeet'], trail: ['rebound', 'yard', 'surefeet'], pileon: ['roll', 'pincer', 'orders'], roll: ['pileon', 'orders', 'empty'], orders: ['roll', 'deep', 'pileon'], pincer: ['surefeet', 'pileon', 'runstart'], surefeet: ['runstart', 'pincer', 'deep'], runstart: ['surefeet', 'nearmiss', 'third'], nearmiss: ['surefeet', 'crossed', 'third'], crossed: ['nearmiss', 'yard', 'third'], third: ['empty', 'crossed', 'surefeet'], empty: ['third', 'deep', 'roll'], deep: ['surefeet', 'orders', 'empty'] };
// what each class starts from, in order: the first of each is there from the start, the rest are what a veteran is given
const KIT = { pyre: { crew: ['lamp', 'powder', 'net'], kn: ['pileon', 'yard', 'rebound', 'surefeet', 'third'] }, storm: { crew: ['bell', 'echo', 'gunner'], kn: ['third', 'wire', 'rebound', 'empty', 'pincer'] }, reaver: { crew: ['deckhand', 'diver', 'captain'], kn: ['rebound', 'trail', 'surefeet', 'yard', 'crossed'] }, stalker: { crew: ['dog', 'gunner', 'echo'], kn: ['runstart', 'nearmiss', 'trail', 'pincer', 'empty'] }, binder: { crew: ['captain', 'powder', 'deckhand'], kn: ['orders', 'pileon', 'pincer', 'roll', 'deep'] } };
const CLASSES = {
  pyre: { n: 'Wrecklight', sec: 0, d: 'Lights fires and draws monsters into them.', sig: { n: 'False Light', k: 'f_light', d: 'Your first skill card each turn leaves a light. Monsters walk to it instead of you, then it explodes.' }, main: 'emberlob', second: 'cindernova', rite: 'hex', aura: 'cinderherald', sup: ['kindle', 'widen', 'arcane'], m: { inc_fire: 20, burnC: 10, life: 15, f_light: 1 }, col: '#ff7a45' },
  storm: { n: 'Steeplejack', sec: 1, d: 'Hits fast, then hits everything again on the third card.', sig: { n: 'Thunder', k: 'f_thunder', d: 'Every third card you play hits each enemy again for part of the damage your cards have done.' }, main: 'stormleash', second: 'thunderhead', rite: 'slipstream', aura: 'stormherald', sup: ['forking', 'overcharge', 'keen'], m: { inc_light: 20, crit: 30, f_thunder: 1 }, col: '#ffe066' },
  reaver: { n: 'Tallyman', sec: 6, d: 'Takes hits now, pays for them later.', sig: { n: 'Debt', k: 'f_slate', d: 'Half the damage to your life is held as debt. Kills clear it. Every third turn you pay the rest.' }, main: 'reapersarc', second: 'gravequake', rite: 'warhorn', aura: 'ironskin', sup: ['lacerate', 'vampiric', 'brutality'], m: { inc_phys: 20, add_phys: 16, life: 20, leech: 1, f_slate: 1 }, col: '#e8505b' },
  stalker: { n: 'Smuggler', sec: 7, d: 'Poisons from a distance and saves the best card for later.', sig: { n: 'Contraband', k: 'f_stash', d: 'The costliest skill card you do not play is hidden. Next turn it comes back free and hits harder.' }, main: 'venomfang', second: 'railshot', rite: 'slipstream', aura: 'malice', sup: ['multishot', 'envenom', 'forking'], m: { inc_proj: 20, evasion: 30, f_stash: 1 }, col: '#9be36b' },
  binder: { n: 'Wakekeeper', sec: 4, d: 'Raises the dead and lets them do the fighting.', sig: { n: 'The Named', k: 'f_named', d: 'Your dead have names, and hit harder the more they kill. They go first for what your last card hit.' }, main: 'raisehusk', second: 'soulrend', rite: 'hex', aura: 'packcall', sup: ['savagery', 'horde', 'frailty'], m: { inc_minion: 20, cap: 1, f_named: 1 }, col: '#c8b6ff' },
};
const ASC = {
  pyre: [
    { n: 'Ashmother', d: 'Fire spreads from one monster to the next.', nodes: [['Kindred Flame', { f_burnspread: 1 }], ['White Heat', { more_fire: 25 }], ['Crowded Rocks', { lightN: 3, expC: 25 }], ['Slow to Go Out', { ailT: 1, more_dot: 25 }], ['Fed by Wrecks', { burnC: 40, lok: 12, f_lightburn: 1 }]] },
    { n: 'False Dawn', d: 'Bigger blasts, and a much stronger False Light.', nodes: [['Wider Dark', { rad: 1 }], ['Two Suns', { f_firsttwice: 1 }], ['Wrong Colours', { gain_light: 20, gain_cold: 20 }], ['Early Morning', { mana: 1 }], ['Full Lamp', { more_spell: 22, lvl_all: 1, lightP: 100 }]] }],
  storm: [
    { n: 'Weathervane', d: 'Lightning that jumps further and shocks harder.', nodes: [['Split Sky', { chain: 2 }], ['Direct Strike', { f_critshock: 1 }], ['Copper Coat', { ward: 60, wardrate: 20, f_momheal: 1 }], ['High Air', { mana: 1 }], ['Rolling Thunder', { f_shock2: 1, f_thunderarc: 1 }]] },
    { n: 'Long Count', d: 'Slower thunder that hits twice as hard.', nodes: [['One', { draw: 1 }], ['Two', { critb: 6, crit: 60 }], ['Three', { critm: 60 }], ['Four', { haste: 1, f_longcount: 1 }], ['Strike', { f_firsttwice: 1 }]] }],
  reaver: [
    { n: 'Breakwater', d: 'Heavy armour, and more damage at low life.', nodes: [['Firm Footing', { more_attack: 25 }], ['Stone Face', { f_armourall: 1, armour: 150 }], ['Good Rhythm', { f_momx: 1, haste: 1 }], ['Wide Shoulders', { rad: 1 }], ['Up to the Neck', { f_lowlife: 1, slateP: 20 }]] },
    { n: 'Bad Debt', d: 'Bleeding, leech and a bigger debt.', nodes: [['Interest', { bleedC: 50, more_dot: 20 }], ['Called In', { f_bleedexp: 1 }], ['Daylight Robbery', { leech: 4, inc_life: 20 }], ['On Credit', { f_blood: 1, f_credit: 1 }], ['Final Notice', { cull: 12, more_phys: 15, debtMax: 30 }]] }],
  stalker: [
    { n: 'Eelmonger', d: 'Stronger poison that spreads.', nodes: [['Strong Stock', { more_dot: 30 }], ['Goes Round the Village', { f_poisonspread: 1 }], ['Fast Acting', { f_alldot: 1 }], ['Slips the Hand', { evasion: 150, res_void: 20, f_dodgemom: 1 }], ['Bad Batch', { poisonC: 40, proj: 1, f_stashpois: 1 }]] },
    { n: 'Moonless', d: 'More knives, more chains and quicker turns.', nodes: [['Fistfuls', { proj: 2 }], ['Round Corners', { chain: 2 }], ['Following Wind', { haste: 1, draw: 1 }], ['One Good Eye', { critb: 5, critm: 40 }], ['False Bottom', { f_overkill: 1, more_proj: 15, stashN: 1 }]] }],
  binder: [
    { n: 'Full Parish', d: 'More of the dead, and they hit harder.', nodes: [['Extra Pews', { cap: 2 }], ['Say the Word', { f_minstrike: 1 }], ['Burial at Sea', { f_minexp: 1 }], ['Long Vigil', { more_life: 25, regen: 3 }], ['Family Resemblance', { more_minion: 18, f_inherit: 1 }]] },
    { n: 'Registrar', d: 'Higher skill levels, ward and free rites.', nodes: [['Good Handwriting', { lvl_all: 2 }], ['Black Ink', { gain_void: 25 }], ['Read Aloud', { f_riteFree: 1 }], ['Signed and Sealed', { ward: 80, more_ward: 20 }], ['First Entry', { cap: 1, more_taken: -15, f_firstname: 1 }]] }],
};
// who gets up. The dead take these in turn, shuffled for each map
const NAMES = ['Old Tam', 'Widow Pell', 'Small Agnes', 'The Purser', 'Cook', 'Jonah Smith', 'Left-Hand Jory', 'Mrs Tregear', 'The Curate', 'Deaf Marrow', 'Uncle Fen', 'Bosun', 'Tall Hester', 'Young Tam', 'Quiet Ruan', 'Mother Oar', 'Penny Loomis', 'The Lodger', 'Half-Day Dunn', 'Cousin Isaac', 'Gannet', 'The Piano Teacher', 'Wick', 'Saturday Ned', 'Ada Brine', 'Ferryman Coll', 'The Vet', 'Long Morwenna', 'Tib', 'Two-Coats', 'Robin Vance', 'Sexton Vane', 'Nan', 'Rose Harker', 'Pilchard', 'Constable Rudd', 'Barmaid Jess', 'Mr Askew', 'Martha Askew', 'Edwin Ware'];

// ---------- the passive tree (SECT, TREE) lives in tree_data.js ----------

// ---------- items ----------
const SLOTS = { weapon: 'Weapon', off: 'Off hand', helm: 'Helm', chest: 'Chest', gloves: 'Gloves', boots: 'Boots', belt: 'Belt', amulet: 'Amulet', ring1: 'Ring', ring2: 'Ring', j1: 'Jewel', j2: 'Jewel', j3: 'Jewel', j4: 'Jewel' };
const KIND = { ring1: 'ring', ring2: 'ring', j1: 'jewel', j2: 'jewel', j3: 'jewel', j4: 'jewel' };
// base: [name, kind, implicit {k:[value at ilvl 0, per ilvl]}, weapon dmg factor, icon]
const BASES = [
  ['Grave Axe', 'weapon', { inc_attack: [10, .2] }, 1.25, 'axe'], ['Tidecutter', 'weapon', { crit: [20, .4] }, 1, 'sword'], ['Longbow', 'weapon', { inc_proj: [12, .3] }, 1.1, 'bow'],
  ['Driftwood Wand', 'weapon', { inc_spell: [14, .95] }, .55, 'wand'], ['Drowned Staff', 'weapon', { inc_spell: [20, 1.25] }, .6, 'staff'], ['Bone Sceptre', 'weapon', { inc_minion: [16, .6] }, .6, 'sceptre'], ['Rot Knife', 'weapon', { inc_dot: [14, .5] }, .85, 'knife'],
  ['Kite Shield', 'off', { armour: [20, 4], block: [8, .06] }, 0, 'shield'], ['Tide Focus', 'off', { ward: [10, 1.6] }, 0, 'orb'], ['Quiver', 'off', { add_phys: [1, .14], inc_proj: [5, .2] }, 0, 'quiver'], ['Grave Idol', 'off', { inc_minion: [10, .4] }, 0, 'idol'],
  ['Iron Helm', 'helm', { armour: [12, 2.6] }, 0, 'helm'], ['Hood', 'helm', { evasion: [12, 2.4] }, 0, 'hood'], ['Circlet', 'helm', { ward: [6, 1] }, 0, 'crown'],
  ['Plate', 'chest', { armour: [28, 5.5] }, 0, 'plate'], ['Leathers', 'chest', { evasion: [28, 5] }, 0, 'leather'], ['Robe', 'chest', { ward: [14, 2.2] }, 0, 'robe'],
  ['Gauntlets', 'gloves', { armour: [9, 1.8] }, 0, 'glove'], ['Wraps', 'gloves', { ward: [5, .75] }, 0, 'glove'], ['Grips', 'gloves', { evasion: [9, 1.7] }, 0, 'glove'],
  ['Greaves', 'boots', { armour: [9, 1.8] }, 0, 'boot'], ['Slippers', 'boots', { ward: [5, .75] }, 0, 'boot'], ['Treads', 'boots', { evasion: [9, 1.7] }, 0, 'boot'],
  ['Chain Belt', 'belt', { life: [10, .5] }, 0, 'belt'], ['Vial Sash', 'belt', { flask: [20, .3] }, 0, 'belt'],
  ['Coral Amulet', 'amulet', { inc_dmg: [8, .22] }, 0, 'amulet'], ['Pearl Amulet', 'amulet', { inc_ward: [10, .3] }, 0, 'amulet'], ['Tooth Amulet', 'amulet', { crit: [14, .4] }, 0, 'amulet'],
  ['Cinder Ring', 'ring', { res_fire: [12, .2] }, 0, 'ring'], ['Rime Ring', 'ring', { res_cold: [12, .2] }, 0, 'ring'], ['Storm Ring', 'ring', { res_light: [12, .2] }, 0, 'ring'], ['Murk Ring', 'ring', { res_void: [8, .14] }, 0, 'ring'],
  ['Red Jewel', 'jewel', {}, 0, 'gem'], ['Blue Jewel', 'jewel', {}, 0, 'gem'], ['Green Jewel', 'jewel', {}, 0, 'gem'],
].map(([n, kind, imp, wd, ic], i) => ({ i, n, kind, imp, wd, ic }));
const A = 'helm chest gloves boots belt amulet ring', J = ' jewel';
// affix: [id, p|s, kinds, key, value at best tier, weight, affix name]
const AFFIX = [
  ['life', 'p', A + ' off', 'life', 95, 14, 'Hale'], ['ilife', 'p', 'chest belt' + J, 'inc_life', 14, 5, 'Vital'], ['ward', 'p', 'helm chest gloves boots off ring amulet', 'ward', 75, 9, 'Warded'], ['iward', 'p', 'helm chest off amulet' + J, 'inc_ward', 42, 6, 'Glimmering'],
  ['arm', 'p', 'helm chest gloves boots off belt', 'armour', 260, 7, 'Plated'], ['eva', 'p', 'helm chest gloves boots', 'evasion', 230, 7, 'Fleet'], ['idef', 'p', 'chest helm off' + J, 'inc_def', 50, 4, 'Tempered'],
  ['aphy', 'p', 'gloves ring amulet weapon off', 'add_phys', 22, 6, 'Jagged'], ['afir', 'p', 'gloves ring amulet weapon', 'add_fire', 28, 6, 'Smouldering'], ['acol', 'p', 'gloves ring amulet weapon', 'add_cold', 26, 6, 'Frosted'], ['alig', 'p', 'gloves ring amulet weapon', 'add_light', 29, 6, 'Humming'], ['avoi', 'p', 'gloves ring weapon', 'add_void', 23, 4, 'Murky'],
  ['wl', 'p', 'weapon', 'wlocal', 130, 11, 'Vicious'], ['isp', 'p', 'weapon off amulet' + J, 'inc_spell', 80, 9, 'Tidewise'], ['iatk', 'p', 'gloves amulet off' + J, 'inc_attack', 55, 7, "Wrecker's"], ['imin', 'p', 'weapon off helm amulet ring' + J, 'inc_minion', 70, 8, "Shepherd's"],
  ['ifir', 'p', 'weapon off ring amulet' + J, 'inc_fire', 50, 5, 'Searing'], ['icol', 'p', 'weapon off ring amulet' + J, 'inc_cold', 50, 5, 'Bitter'], ['ilig', 'p', 'weapon off ring amulet' + J, 'inc_light', 50, 5, 'Crackling'], ['ivoi', 'p', 'weapon off ring amulet' + J, 'inc_void', 50, 5, 'Rotten'], ['iphy', 'p', 'weapon off ring amulet belt' + J, 'inc_phys', 50, 5, 'Heavy'],
  ['ipro', 'p', 'weapon off gloves' + J, 'inc_proj', 48, 5, 'Feathered'], ['iare', 'p', 'weapon helm boots' + J, 'inc_area', 48, 5, 'Sweeping'],
  ['rf', 's', A + ' off', 'res_fire', 46, 9, 'of the Kiln'], ['rc', 's', A + ' off', 'res_cold', 46, 9, 'of the Seal'], ['rl', 's', A + ' off', 'res_light', 46, 9, 'of the Eel'], ['rv', 's', A + ' off', 'res_void', 34, 6, 'of the Lantern'],
  ['cc', 's', 'weapon gloves amulet off ring' + J, 'crit', 60, 7, 'of the Gull'], ['cm', 's', 'weapon gloves amulet' + J, 'critm', 45, 6, 'of Ruin'], ['lee', 's', 'gloves ring amulet weapon', 'leech', 4, 5, 'of the Lamprey'], ['lok', 's', 'gloves belt ring weapon', 'lok', 22, 5, 'of the Feast'], ['reg', 's', 'chest belt amulet ring', 'regen', 4, 4, 'of Mending'],
  ['bu', 's', 'weapon gloves' + J, 'burnC', 45, 4, 'of Kindling'], ['fr', 's', 'weapon gloves' + J, 'freezeC', 18, 4, 'of Stillness'], ['sh', 's', 'weapon gloves' + J, 'shockC', 40, 4, 'of Sparks'], ['po', 's', 'weapon gloves' + J, 'poisonC', 45, 4, 'of Eels'], ['bl', 's', 'weapon gloves' + J, 'bleedC', 45, 4, 'of Wounds'],
  ['dot', 's', 'weapon off amulet gloves' + J, 'inc_dot', 60, 6, 'of Rot'], ['ail', 's', 'weapon amulet ring' + J, 'inc_ail', 45, 4, 'of Complaint'], ['pen', 's', 'weapon amulet ring', 'pen', 18, 4, 'of the Bodkin'],
  ['fl', 's', 'belt' + J, 'flask', 60, 4, 'of the Cellar'], ['iq', 's', 'boots amulet ring helm', 'iiq', 22, 3, 'of Salvage'], ['ir', 's', 'boots amulet ring helm gloves', 'iir', 50, 4, 'of Fortune'],
  ['ga', 's', 'weapon amulet', 'lvl_all', 2, 2, 'of Long Practice'], ['gf', 's', 'weapon off', 'lvl_fire', 3, 2, 'of the Headland'], ['gc', 's', 'weapon off', 'lvl_cold', 3, 2, 'of the Icehouse'], ['gl', 's', 'weapon off', 'lvl_light', 3, 2, 'of the Steeple'], ['gv', 's', 'weapon off', 'lvl_void', 3, 2, 'of the Bilge'], ['gp', 's', 'weapon off', 'lvl_phys', 3, 2, 'of the Shambles'], ['gm', 's', 'weapon off helm', 'lvl_minion', 3, 2, 'of the Churchyard'],
  ['ex', 's', 'chest gloves', 'expC', 20, 2, 'of Dry Powder'], ['bk', 's', 'off chest', 'block', 14, 3, 'of the Gate'],
].map(([id, ps, kinds, k, v, w, n]) => ({ id, ps, kinds: kinds.split(' '), k, v, w, n }));
const AFX = Object.fromEntries(AFFIX.map(a => [a.id, a]));
const TIER_F = [0, [.85, 1], [.7, .85], [.55, .7], [.4, .55], [.27, .4], [.14, .27]], TIER_L = [0, 70, 55, 40, 25, 12, 1];

// uniques: [name, base index by name, min ilvl, mods {k:[lo,hi]}, flavour, granted skill]
const UNIQ = [
  ['One Match', 'Drowned Staff', 1, { inc_fire: [40, 70], burnC: [30, 50], f_burnspread: 1 }, 'Peg Marrable lit the tar boiler with it.'],
  ['The Last Spark', 'Driftwood Wand', 12, { inc_light: [30, 60], chain: 2, more_dmg: [-8, -4], crit: [30, 60] }, 'Cut from the lightning rod on the chapel roof.'],
  ["Widow's Reel", 'Longbow', 1, { proj: 2, wlocal: [40, 90], more_proj: [-12, -6] }, 'Dorcas Vine strung it for her third husband.'],
  ['Flensing Hook', 'Grave Axe', 1, { wlocal: [60, 120], f_bleedexp: 1, bleedC: [30, 50] }, 'From the smokehouse. It still smells of ham.'],
  ['Hushblade', 'Tidecutter', 20, { wlocal: [80, 140], f_critonly: 1, critb: 8, critm: [40, 70] }, 'Issued to customs men for night work.'],
  ["Choirmaster's Baton", 'Bone Sceptre', 1, { inc_minion: [50, 90], cap: 2, lvl_minion: 1 }, 'He conducted forty voices with it on Sundays.'],
  ['Only a Scratch', 'Rot Knife', 12, { wlocal: [50, 90], f_poisonspread: 1, poisonC: [40, 60], more_dot: [10, 20] }, "Jem Slipper's brother gutted eels with it."],
  ['Two Shores', 'Grave Axe', 45, { wlocal: [120, 170], rad: 1, f_overkill: 1, inc_area: [40, 60] }, 'Used to cut the last bridge when the water rose.'],
  ['Drowned Sun', 'Drowned Staff', 50, { inc_spell: [80, 130], lvl_all: 2, gain_fire: [15, 25], f_coldburn: 1 }, 'Carried aboard the Merrial. It is still warm.', 'starfall'],
  ['The Shut Door', 'Kite Shield', 1, { armour: [120, 260], block: [12, 18], f_armdmg: 1 }, 'It was the door of the harbour lock-up.'],
  ['The Looking Pool', 'Tide Focus', 20, { ward: [50, 90], f_wardspell: 1, wardrate: [15, 25] }, 'Clemence Ware did her hair in it every morning.'],
  ['Uncounted Quiver', 'Quiver', 30, { proj: 1, f_firsttwice: 1, inc_proj: [30, 50] }, 'Packed by a marsh hunter for a month away.'],
  ['Kennel Heart', 'Grave Idol', 25, { f_minexp: 1, inc_minion: [40, 70], lok: [6, 12] }, 'It hung over the door of the harbour kennels.'],
  ['What She Said', 'Circlet', 12, { ward: [30, 60], draw: 1, res_void: [-30, -20] }, 'Ansa Crewe wore it on her wedding day.'],
  ["Mourner's Veil", 'Hood', 25, { evasion: [80, 180], f_killmana: 1, f_evacrit: 1 }, 'Mrs Vane wore it to four funerals.'],
  ['The Unlit Lantern', 'Iron Helm', 1, { life: [30, 60], f_lowlife: 1, res_void: [20, 30] }, "A watchman's helmet, with a bracket for a lamp."],
  ['Coat of Several', 'Leathers', 30, { inc_life: [12, 20], mana: 1, poisonC: [20, 40], evasion: [100, 200] }, 'Mr Pym the tailor cut it from six old coats.'],
  ['Home by Supper', 'Plate', 1, { inc_life: [10, 18], armour: [80, 220], f_fulllife: 1 }, 'Mrs Lantry kept it by the door for her husband.'],
  ['The Sea Went Around', 'Robe', 35, { ward: [80, 140], expC: [30, 45], inc_area: [20, 40] }, 'The bishop wore it to bless the new sea wall.'],
  ['Said Twice', 'Robe', 55, { echo: 1, more_dmg: [-22, -14], ward: [60, 100] }, "The bellfounder's robe, darned at both elbows."],
  ['Handshake from Below', 'Wraps', 12, { freezeC: [12, 20], f_shatter: 1, inc_cold: [25, 45] }, 'Eli Frith wore them on the winter post round.'],
  ['Red Ledger', 'Gauntlets', 12, { f_blood: 1, leech: [3, 5], life: [30, 60] }, 'A moneylender wore these to collect his debts.'],
  ['Second Hand', 'Grips', 40, { copies: 1, inc_dmg: [50, 80], crit: [25, 45], cd_same: [15, 25] }, "Big Colm's work gloves, bought from a stall."],
  ['Wake Runners', 'Treads', 1, { haste: 1, evasion: [40, 120], iiq: [8, 14] }, "Josiah Grist's waders, cut down and resoled."],
  ['Stillstep', 'Slippers', 30, { f_retain: 1, ward: [30, 60], inc_spell: [15, 30] }, 'The night nurses wore these at the sick house.'],
  ['Room for More', 'Vial Sash', 1, { flask: [60, 100], lok: [8, 16], life: [30, 60] }, 'Bess Tarrant wore it behind the bar.'],
  ['Threefold Knot', 'Chain Belt', 35, { gain_fire: [8, 14], gain_cold: [8, 14], gain_light: [8, 14], life: [30, 60] }, 'Hannah Twist and her sisters tied it together.'],
  ["Gull's Eye", 'Tooth Amulet', 25, { f_critshock: 1, crit: [60, 100], critm: [25, 45] }, 'A lookout wore it for twelve winters.'],
  ['The Hollow Pearl', 'Pearl Amulet', 40, { lvl_all: 2, f_riteFree: 1, more_life: [-15, -8] }, 'Silas Oake brought it up on his last dive.'],
  ['Not Out', 'Coral Amulet', 30, { f_alldot: 1, more_dot: [15, 28], ailT: 1 }, 'Verity Rue wore it to mix the strong medicines.'],
  ['Band of the Second Tide', 'Storm Ring', 25, { f_momx: 1, haste: 1, inc_dmg: [15, 30] }, 'Engraved with the times of both high tides.'],
  ["Gravedigger's Due", 'Murk Ring', 1, { iiq: [15, 25], iir: [40, 80], life: [10, 40] }, "Given to the sexton in place of a month's pay."],
  ["King's Bad Luck", 'Cinder Ring', 45, { f_bossdmg: 1, res_fire: [20, 30], pen: [8, 14] }, "It was on the king's hand when Vael ate him."],
  ['Slow River', 'Rime Ring', 35, { f_nohit: 1, regen: [2, 4], life: [60, 100] }, 'Coll Braddock took it as a fare.'],
  ['A Held Breath', 'Blue Jewel', 50, { mana: 1, cd_keep: 1, inc_dmg: [25, 45] }, 'Ivor Stead carried it down the well for luck.'],
  ['Hold Still', 'Drowned Staff', 25, { inc_cold: [50, 90], freezeC: [10, 16], f_frzcrit: 1, critm: [20, 40], lvl_cold: 2 }, "It was the harbour doctor's walking stick."],
  ['The Third Bell', 'Grave Axe', 30, { wlocal: [80, 130], f_third: 1, crit: [20, 40] }, 'Kept in the belfry to cut a jammed rope.'],
  ['Lone Oar', 'Drowned Staff', 12, { inc_spell: [40, 70], f_alone: 1, copies: 1 }, 'Kit Dory burned his initials into the handle.'],
  ['The Splintered King', 'Bone Sceptre', 40, { inc_minion: [40, 70], f_minweapon: 1, wlocal: [160, 250] }, 'Mended with wire after the throne room flooded.'],
  ['Murkwater Knife', 'Rot Knife', 25, { wlocal: [120, 170], f_allvoid: 1, poisonC: [30, 50], inc_void: [60, 100], more_dot: [20, 35] }, 'Amos Tully pruned his pear trees with it.'],
  ['Pallbearer', 'Kite Shield', 25, { armour: [100, 220], block: [16, 24], f_riposte: 1, life: [20, 50] }, "A coffin lid from Silas Mould's shop."],
  ['Compound Interest', 'Tide Focus', 20, { f_burnstack: 1, burnC: [30, 50], inc_dot: [20, 40], ward: [20, 45] }, 'It sat on the front desk at the harbour bank.'],
  ['Kindling Saint', 'Grave Idol', 35, { f_sac: 1, cap: 1, inc_spell: [30, 50], inc_attack: [30, 50] }, 'Carved for the chapel from a broken mast.'],
  ['The Weeping Eel', 'Quiver', 20, { chain: 1, f_selfchain: 1, inc_light: [25, 45] }, 'Eelskin, cured in salt for a whole winter.'],
  ['Coin for the Eyes', 'Circlet', 30, { f_bank: 1, ward: [25, 50], inc_dmg: [40, 60] }, 'Made from the pennies off a drowned man.'],
  ["Dead Man's Dice", 'Hood', 30, { f_lucky: 1, evasion: [60, 140], critm: [10, 25] }, 'There are two dice sewn into the lining.'],
  ['Emptied Vessel', 'Robe', 45, { f_ci: 1, inc_ward: [30, 55], ward: [40, 80] }, 'Silas Oake wore it under his diving suit.'],
  ['Eelskin Coat', 'Leathers', 20, { evasion: [120, 260], f_dodgemom: 1, life: [30, 60] }, 'Greased so customs men would lose their grip.'],
  ['Bloodglass Plate', 'Plate', 40, { f_overleech: 1, leech: [5, 8], armour: [120, 280], inc_life: [16, 24] }, 'Blown at the glassworks from red sand.'],
  ['Hands of the Kelpmother', 'Wraps', 20, { f_minward: 1, ward: [25, 50], inc_minion: [25, 45] }, 'Morag Weir knitted these for cutting kelp.'],
  ['Final Argument', 'Gauntlets', 25, { f_last: 1, inc_dmg: [20, 35], life: [25, 50] }, 'Magistrate Quill wore them to pass sentence.'],
  ['Warm Feet', 'Greaves', 30, { f_expburn: 1, expC: [15, 25], life: [30, 55] }, 'The furnace men at the lock wore these.'],
  ['Mourning Tide', 'Pearl Amulet', 30, { f_dotlife: 1, inc_dot: [50, 80], life: [30, 60] }, 'There is a lock of grey hair behind the pearl.'],
  ['Needle and Thread', 'Tooth Amulet', 35, { f_crittick: 1, critb: 4, inc_dot: [20, 40] }, "Old Fitch's spare needle, on a cord."],
  ['Undertow Loop', 'Rime Ring', 20, { f_chill: 1, inc_cold: [15, 30], ward: [20, 40] }, 'Found on a swimmer two miles out.'],
  ['Sea Wall Seal', 'Storm Ring', 30, { f_wardlife: 1, leech: [3, 6], ward: [60, 100] }, 'Worn by the engineer who built the sea wall.'],
  ['Crowd of One', 'Red Jewel', 35, { f_crowd: 1, inc_area: [10, 25] }, "From a fairground strongman's belt."],
].map(([n, b, il, m, fl, grant], i) => ({ i, n, b: BASES.findIndex(x => x.n === b), il, m, fl, grant }));

// ---------- embers (crafting currency) ----------
const CUR = {
  kindle: { n: 'Kindling Ember', c: '#efe4cc', d: 'Turns a plain or magic item into a rare one.', w: 22 },
  flux: { n: 'Flux Ember', c: '#7fdcff', d: 'Rerolls every modifier on a rare item.', w: 30 },
  graft: { n: 'Graft Ember', c: '#9be36b', d: 'Adds one modifier to a rare item that has room.', w: 9 },
  sever: { n: 'Sever Ember', c: '#e8505b', d: 'Removes one random modifier.', w: 10 },
  radiant: { n: 'Radiant Ember', c: '#ffe066', d: 'Rerolls the numbers without changing the modifiers.', w: 9 },
  zenith: { n: 'Rising Ember', c: '#ff9ad5', d: 'Raises the lowest modifier by one tier.', w: 4 },
  hollow: { n: 'Drowned Ember', c: '#b57bff', d: 'May add a powerful extra modifier, change the item completely, or do nothing. The item can never be crafted again.', w: 7 },
  chart: { n: 'Chart Ember', c: '#ff7a45', d: 'Rerolls the dangers on a chart.', w: 14 },
};
const CORRUPT = [['lvl_all', 1], ['mana', 1], ['draw', 1], ['more_dmg', 10], ['res_max', 3], ['proj', 1], ['rad', 1], ['chain', 1], ['expC', 15], ['cap', 1], ['inc_life', 12], ['critb', 3], ['haste', 1]];

// ---------- monsters ----------
const MON = {
  husk: { n: 'Husk', hp: 1, dmg: 1, sp: 2, w: 10 }, hound: { n: 'Tidehound', hp: .7, dmg: .9, sp: 3, w: 7 }, skitter: { n: 'Skitter', hp: .45, dmg: .6, sp: 3, w: 9 },
  archer: { n: 'Drowned Archer', hp: .7, dmg: .65, rng: 1, w: 5, ty: 'phys' }, acolyte: { n: 'Drowned Deacon', hp: .8, dmg: .7, rng: 1, w: 4, ty: 'elem' }, brute: { n: 'Barnacle Brute', hp: 3, dmg: 2.1, w: 3 },
  wisp: { n: 'Lost Keeper', hp: .6, dmg: .8, rng: 1, w: 4, ty: 'elem' }, crab: { n: 'Shellback', hp: 1.7, dmg: 1.2, arm: 35, w: 4 }, bloater: { n: 'Bloater', hp: 1.2, dmg: .8, burst: 1.3, w: 4 },
  // the second nine and three: t is the first tier each one is met at home. pl: more than one of them. Their rules are in INTENT (items_data.js) and items.js
  potter: { n: 'Potman', pl: 'Potmen', hp: 1.5, dmg: .85, w: 4, t: 2 }, eels: { n: 'Eel Knot', hp: 1.3, dmg: 1, sp: 2, w: 4, t: 2 }, stoker: { n: 'Stoker', hp: 1.7, dmg: 1, w: 3, t: 2 },
  lamplighter: { n: 'Lamplighter', hp: .8, dmg: .8, w: 3, t: 3 }, chorister: { n: 'Chorister', hp: .9, dmg: .85, sp: 2, w: 6, t: 3, ty: 'elem' }, bearer: { n: 'Pallbearer', hp: 2.4, dmg: 1.3, sp: 1, w: 3, t: 4 },
  netter: { n: 'Net Maker', hp: 1, dmg: .8, w: 3, t: 3 }, leech: { n: 'Sick Nurse', hp: 1.6, dmg: 1, sp: 2, w: 4, t: 4 }, whaler: { n: 'Harpooner', hp: 1.1, dmg: .65, w: 3, t: 4 },
  cart: { n: 'Bone Cart', hp: 1.6, dmg: 1.9, w: 3, t: 3 }, ray: { n: 'Glass Ray', hp: 1.7, dmg: 1.05, sp: 2, w: 5, t: 4 }, buoy: { n: 'Buoy Maid', hp: 2.6, dmg: 1.1, w: 3, t: 5 },
};
const MMOD = {
  swift: { n: 'Swift', c: '#9be36b' }, stone: { n: 'Stoneclad', c: '#9fb4c0' }, savage: { n: 'Savage', c: '#e8505b' }, split: { n: 'Splitting', c: '#c8b6ff' },
  mend: { n: 'Mending', c: '#7fd6a0' }, burst: { n: 'Bursting', c: '#ff7a45' }, veil: { n: 'Veiled', c: '#b57bff' }, warded: { n: 'Warded', c: '#7fdcff' },
};
const BIOMES = [
  { n: 'Saltmarsh', sky: ['#1d5a5c', '#7fb59b'], far: '#2c6f69', mid: '#174a4a', gnd: ['#2f5b4c', '#143430'], ty: 'cold', mon: ['husk', 'skitter', 'archer', 'crab'], more: ['potter', 'eels'] },
  { n: 'Cinder Coast', sky: ['#5a1f2a', '#e2764a'], far: '#7c2f33', mid: '#43181f', gnd: ['#63322a', '#2b1216'], ty: 'fire', mon: ['husk', 'hound', 'bloater', 'wisp'], more: ['stoker', 'lamplighter'] },
  { n: 'Sunken Nave', sky: ['#1c3566', '#6f9ec9'], far: '#294c80', mid: '#152a52', gnd: ['#2e4668', '#121f3a'], ty: 'light', mon: ['acolyte', 'husk', 'brute', 'wisp'], more: ['lamplighter', 'chorister', 'bearer'] },
  { n: 'Blightwood', sky: ['#3a2158', '#a4709f'], far: '#4d2f6e', mid: '#2a1740', gnd: ['#453255', '#1d1230'], ty: 'void', mon: ['skitter', 'bloater', 'hound', 'acolyte'], more: ['bearer', 'netter', 'leech'] },
  { n: 'Whalebone Flats', sky: ['#7b5b4a', '#ecd2a2'], far: '#a07f62', mid: '#5e4438', gnd: ['#8c7053', '#3d2c26'], ty: 'phys', mon: ['brute', 'crab', 'archer', 'hound'], more: ['whaler', 'cart'] },
  { n: 'Glass Reef', sky: ['#0f4a6b', '#7fe0dc'], far: '#1c6d86', mid: '#0c3750', gnd: ['#1f6474', '#0b2b3c'], ty: 'cold', mon: ['crab', 'skitter', 'wisp', 'archer'], more: ['eels', 'ray', 'buoy'] },
];
// who can turn up at a tier: the place's own, joined by each newcomer from its first tier, and one tier later by anybody from anywhere
const monHere = (bio, t) => BIOMES[bio].mon.concat(BIOMES[bio].more.filter(k => MON[k].t <= t)), monAny = t => Object.keys(MON).filter(k => (MON[k].t || 0) < t);
// ---------- formations: about half of the ordinary waves (formShare). Each row is [who, row, column]; row 0 is the far edge. When a wave is smaller than its formation the last rows are left out, when it is bigger loose monsters fill in.
// t: first tier. bio: where it belongs; two tiers after its first it is met everywhere. x: how many more bodies than a loose wave. fill: only these kinds join it. '*' is a rare leader
const formShare = .5, FORMS = [
  { n: 'Shield Wall', t: 2, bio: [0, 4, 5], m: [['crab', 2, 1], ['crab', 2, 2], ['crab', 2, 3], ['archer', 0, 1], ['archer', 0, 3], ['crab', 2, 4]] },
  { n: 'Choir Practice', t: 3, bio: [2], m: [['chorister', 1, 1], ['chorister', 1, 2], ['chorister', 1, 3], ['acolyte', 0, 2], ['chorister', 1, 4], ['chorister', 1, 0]] },
  { n: 'Funeral', t: 4, bio: [2, 3], m: [['bearer', 0, 2], ['husk', 2, 2], ['husk', 2, 3], ['husk', 1, 2], ['husk', 1, 3]] },
  { n: 'Powder Store', t: 2, bio: [1], m: [['stoker', 1, 2], ['husk', 2, 2], ['husk', 1, 1], ['husk', 1, 3], ['husk', 0, 2], ['hound', 0, 1], ['hound', 0, 3], ['husk', 2, 1], ['husk', 2, 3]] },
  { n: 'Night Round', t: 3, bio: [1, 2], m: [['lamplighter', 0, 2], ['brute', 1, 2], ['hound', 2, 1], ['hound', 2, 3], ['hound', 1, 4]] },
  { n: 'The Pack', t: 2, bio: [1, 3, 4], fill: ['hound'], m: [['hound', 1, 1], ['hound', 1, 2], ['hound', 1, 3], ['hound', 1, 4], ['hound', 0, 1], ['hound', 0, 2], ['hound', 0, 3], ['hound', 0, 4]] },
  { n: 'Swarm', t: 2, bio: [0, 3, 5], x: 1.4, fill: ['skitter'], m: [['skitter', 1, 0], ['skitter', 1, 1], ['skitter', 1, 2], ['skitter', 1, 3], ['skitter', 1, 4], ['skitter', 1, 5], ['skitter', 0, 1], ['skitter', 0, 2], ['skitter', 0, 3], ['skitter', 0, 4]] },
  { n: 'Rock Pool', t: 5, bio: [5], m: [['buoy', 1, 2], ['crab', 2, 2], ['skitter', 1, 1], ['skitter', 1, 3], ['skitter', 0, 2], ['skitter', 2, 1], ['skitter', 2, 3], ['skitter', 0, 1], ['skitter', 0, 3]] },
  { n: 'Runaway', t: 3, bio: [4], m: [['cart', 0, 1], ['cart', 0, 4], ['husk', 2, 1], ['husk', 2, 4], ['husk', 1, 1], ['husk', 1, 4]] },
  { n: 'Sick Ward', t: 4, bio: [3], m: [['leech', 1, 1], ['leech', 1, 4], ['wisp', 0, 2], ['bloater', 2, 2], ['bloater', 2, 3]] },
  { n: 'Market Day', t: 3, bio: [0, 3], m: [['potter', 1, 1], ['netter', 1, 4], ['husk', 2, 1], ['husk', 2, 2], ['husk', 2, 3], ['husk', 2, 4], ['husk', 0, 2], ['husk', 0, 3]] },
  { n: 'Whale Hunt', t: 4, bio: [4], m: [['whaler', 0, 0], ['whaler', 0, 5], ['brute', 1, 2], ['brute', 1, 3]] },
  { n: 'Glass House', t: 4, bio: [5], m: [['ray', 1, 1], ['ray', 1, 4], ['wisp', 0, 2], ['ray', 2, 2]] },
  { n: 'Low Water', t: 2, bio: [0, 5], m: [['eels', 1, 0], ['eels', 1, 5], ['eels', 1, 2], ['eels', 0, 3]] },
  { n: 'Firing Line', t: 4, bio: [0, 4, 5], fill: ['archer', 'husk'], m: [['archer', 0, 1], ['archer', 0, 2], ['archer', 0, 3], ['archer', 0, 4], ['archer', 0, 0]] },
  { n: 'Procession', t: 5, bio: [2, 3], w: .6, m: [['*', 1, 2]], guard: { brute: ['hound', 'hound', 'hound', 'hound'], crab: ['archer', 'archer', 'crab', 'crab'], acolyte: ['chorister', 'chorister', 'chorister', 'husk'], potter: ['crab', 'crab', 'husk', 'husk'], whaler: ['hound', 'hound', 'crab', 'crab'] }, at: [[2, 1], [2, 3], [0, 1], [0, 3]] },
];
// from tier 9 two of the newcomers are somebody: who leads a Procession, or any rare one of their kind
const LEADERS = { potter: 'Sam Cobbold', whaler: 'Meg Harkaway' }, LEADT = 9;
const MAPNAMES = ['Low Tide', 'Reedbank', 'Tar Pier', 'Broken Weir', 'Smokehouse', 'Eel Market', "Fisher's Rest", 'Black Sluice', 'Ropewalk', 'Bell Shoal', 'Kelp Vaults', 'Ashfall Cove', 'Drowned Mill', 'Candle Stair', 'Wormwood', 'Pale Orchard', 'Shipgrave', 'Coral Court', 'Lantern Row', 'Rust Harbour', 'Leviathan Rib', 'Salt Chapel', 'Mirror Pools', 'Hanging Nets', 'Cinder Lock', 'Widow Cliffs', 'The Undercroft', "Bellfounder's Yard", 'Bone Causeway', 'Rotting Fleet', 'Sulphur Steps', 'Deep Cistern', 'Moth Hall', 'Deaf Steeple', 'Whisper Trench', 'Red Shallows', "Sexton's Mere", 'Glass Garden', 'The Long Fall', 'Abbey of Tides', 'Furnace Reach', 'Silent Arcade', 'The Full Pews', 'Violet Mire', "Clerk's Drop", 'Sunless Bay', 'Last Lighthouse', 'Edge of the Map'];
// say: at entry, at half life, at death
const BOSSES = [
  { n: 'Old Barnabas', art: 'b_crab', ty: 'phys', mv: ['slam', 'guard', 'slam', 'summon'], d: 'A crab that lives in a wrecked ship', say: ['Get off my deck.', 'Mind the paintwork.', 'Let somebody else have the shell.'] },
  { n: 'The Kilnwife', art: 'b_witch', ty: 'fire', mv: ['volley', 'summon', 'blast', 'mend'], d: "She baked the town's bread", say: ['Wipe your feet.', "You're letting the heat out.", "The bread's not done."] },
  { n: 'Saint Undertow', art: 'b_saint', ty: 'cold', mv: ['volley', 'hush', 'slam', 'summon'], d: 'Patron of the drowned chapel', say: ['Kneel.', 'I blessed your boats. All of them.', 'Let me lie down now.'] },
  { n: 'Mother Mildew', art: 'b_moth', ty: 'void', mv: ['summon', 'volley', 'rot', 'mend'], d: 'She nursed at the sick house', say: ['You look tired, love. Lie down.', "Don't pick at it.", 'Who will sit with them now?'] },
  { n: 'The Bellringer', art: 'b_brute', ty: 'light', mv: ['blast', 'slam', 'guard', 'volley'], d: 'He left a boy in the tower to watch the tide', say: ['I was only gone an hour.', 'The boy was up there.', 'Tell him he did it right.'] },
  { n: 'Vael, the Lamprey King', art: 'b_worm', ty: 'phys', mv: ['drain', 'slam', 'summon', 'blast'], mv2: ['drain', 'blast', 'volley'], d: 'Guardian of the first gate. Ate the king and kept the crown', g: 1, say: ['I ate the last king. The crown is mine.', 'I have room for you.', 'Take the rope, then.'] },
  { n: 'Isolde Without Shore', art: 'b_isolde', ty: 'cold', mv: ['hush', 'blast', 'volley', 'guard'], mv2: ['hush', 'volley', 'blast'], d: 'Guardian of the second gate. Still trying to get home', g: 1, say: ['Is the light on?', 'She said she would leave it on.', 'Oh. There it is.'] },
  { n: 'The Furnace Below', art: 'b_furnace', ty: 'fire', mv: ['blast', 'rot', 'slam', 'summon'], mv2: ['rot', 'blast', 'volley'], d: "Guardian of the third gate. It is burning the clerk's book", g: 1, say: ['Pellow, Arthur. Town clerk.', 'Next page. Next page.', 'This one will not burn.'] },
  { n: 'The Gravetide', art: 'b_tide', ty: 'void', mv: ['summon', 'slam', 'hush', 'blast', 'rot', 'drain'], mv2: ['blast', 'summon', 'volley', 'hush', 'slam', 'drain'], d: 'The tide that took the town', g: 2, say: ['There you are.', 'You have been gone too long.', 'Go home, then.'] },
];
// what each boss was wearing when the sea took it: most of the uniques it drops come from its own list
[
  ['The Shut Door', 'Pallbearer', 'Flensing Hook', 'Room for More', 'Undertow Loop', 'Threefold Knot'], ['One Match', 'Warm Feet', 'Compound Interest', 'Red Ledger', 'The Unlit Lantern', 'Kindling Saint'], ['Handshake from Below', 'The Looking Pool', 'Slow River', 'What She Said', 'Hold Still', 'Stillstep'],
  ['Only a Scratch', 'Murkwater Knife', 'Hands of the Kelpmother', 'Mourning Tide', 'Kennel Heart', 'Not Out'], ['The Last Spark', 'The Third Bell', "Gull's Eye", 'Band of the Second Tide', 'The Weeping Eel', 'Sea Wall Seal'], ["King's Bad Luck", 'The Splintered King', 'Bloodglass Plate', 'Eelskin Coat', 'Needle and Thread', 'Home by Supper'],
  ['Lone Oar', "Mourner's Veil", "Widow's Reel", 'Emptied Vessel', 'Wake Runners', 'The Hollow Pearl'], ['Drowned Sun', 'The Sea Went Around', 'Crowd of One', 'Final Argument', "Choirmaster's Baton", "Dead Man's Dice"], ['Two Shores', 'Said Twice', 'A Held Breath', 'Second Hand', 'Coin for the Eyes', 'Uncounted Quiver'],
].forEach((L, i) => BOSSES[i].u = L.map(n => UNIQ.findIndex(u => u.n === n)));
// Saves, Kept and the Collection know a boss by its number and 9 is the Harbourmaster's (endgame.js puts him there), so newcomers start at 10. t: first tier
[
  { n: 'The Town Council', art: 'b_council', ty: 'light', mv: ['levy', 'summon', 'motion', 'slam'], t: 5, d: 'They paid Ansa Crewe to put out the light', say: ['The meeting is in session.', 'Let the minutes show we objected.', 'All those in favour?'], u: ['Red Ledger', 'Compound Interest', 'Sea Wall Seal', 'What She Said', 'Coin for the Eyes', 'Band of the Second Tide'] },
  { n: 'The Dredger', art: 'b_dredge', ty: 'phys', mv: ['summon', 'drag', 'bucket', 'slam'], t: 4, d: 'It was hired to clear the harbour and never told to stop', say: ['Mind your feet.', 'There is more down there.', 'Switch it off, would you?'], u: ['Flensing Hook', 'Room for More', 'Threefold Knot', 'The Weeping Eel', 'Not Out', "Gravedigger's Due"] },
  { n: 'The Mill Wheel', art: 'b_wheel', ty: 'phys', mv: ['grind', 'slam', 'summon', 'volley'], t: 6, d: 'Josiah Grist ran the mill, and five men went in after him', side: 1, say: ['Stand clear of the wheel.', 'It will not stop. We tried.', 'Is it quiet now?'], u: ['Wake Runners', 'Slow River', 'Second Hand', 'Warm Feet', "Dead Man's Dice", 'Only a Scratch'] },
].forEach((B, i) => { B.u = B.u.map(n => UNIQ.findIndex(u => u.n === n)); BOSSES[10 + i] = B; });
// the Mill Wheel's two faces: what each one resists, by WHEEL.res points. It turns after every move
const WHEEL = { res: 45, side: [['fire', 'light'], ['cold', 'void']] };
const RIVALS = ["That's my salvage.", 'I saw it first.', 'I just need the coat.', 'Drop the bag and go home.'];
// when you fall: [two ropes left, one rope left, none]
const FALLS = [['Dot has you. Get your breath back.', 'The winch holds. You are on your feet again.', 'Dot winds you in.'], ['This is your last rope.', 'One rope left. Fall again and you lose the map.', 'Dot has you, and she has one rope left.'], ['That was the last rope. The map is lost.', 'No ropes left. The map is lost.', 'The map is lost. You keep what you found.']];
// a unique's last owner: {n} is one of NAMES
const LASTS = ['Last held by {n}.', 'Found on {n}, near the old ferry steps.', '{n} won it at cards.', '{n} was buried with it.', 'Pawned by {n} the week before the flood.', 'The initials of {n} are scratched on the back.', '{n} had it on when the water came.', 'Washed up with {n} at the north end of the beach.', 'Lent to {n}, and never given back.', '{n} kept it under the bed for years.'];
const MOVES = {
  slam: { n: 'Slam', x: 2.6, d: 'A heavy blow on three squares by three, where you stood' }, volley: { n: 'Volley', x: .9, hits: 3, d: 'Three strikes along your row and your column' }, blast: { n: 'Seventh Wave', x: 4.6, charge: 1, d: 'Charges for a turn, then floods everything except two columns. It cannot be evaded or blocked. Get to the dry ground, or stagger it' },
  summon: { n: 'Call the dead', d: 'Summons a pack' }, guard: { n: 'Batten Down', d: 'Takes half damage during your next turn' }, mend: { n: 'Mend', d: 'Restores 8% life' }, hush: { n: 'Hush', x: .9, d: 'Strikes everything within two squares of it, and steals 1 breath next turn' },
  rot: { n: 'Rot', x: .8, d: 'Strikes every other square, and halves healing next turn' }, drain: { n: 'Drain', x: 1.8, d: 'Strikes three columns, and heals' },
  levy: { n: 'Levy', x: 1.4, d: 'Strikes a cross where you stood. The first card you play next turn costs 1 more breath' }, motion: { n: 'Motion Carried', d: 'Heals 10% life if three or more other monsters are standing. Clear them first' },
  drag: { n: 'Drag', x: .8, d: 'Strikes two rows, and pulls every monster closer to you' }, bucket: { n: 'Bucket', x: 1.5, front: .35, d: 'A heavy blow on three columns, and heavier for each monster within two squares of you' }, grind: { n: 'Grind', x: .7, dot: .45, d: 'Strikes everything within two squares of it, and keeps grinding you for 3 turns' },
};
// ---------- atlas ----------
const MAPMOD = [
  ['Monsters have 40% more life', { mhp: 40 }, 14], ['Monsters deal 30% more damage', { mdmg: 30 }, 16], ['Monsters move faster', { msp: 1 }, 14], ['Monsters resist cinder', { r_fire: 35 }, 10], ['Monsters resist rime', { r_cold: 35 }, 10], ['Monsters resist storm', { r_light: 35 }, 10], ['Monsters resist murk', { r_void: 35 }, 10], ['Monsters have armour', { r_phys: 35 }, 10],
  ['Your resistances are lowered by 20%', { p_res: -20 }, 16], ['You draw 1 fewer card', { p_draw: -1 }, 20], ['Healing is halved', { p_heal: 50 }, 14], ['Monster hits also burn you', { mburn: 15 }, 12], ['More rare monsters', { rares: 60 }, 18], ['Larger packs', { pack: 25 }, 20], ['The boss is empowered', { boss: 40 }, 15], ['Monsters cannot be frozen', { nofrz: 1 }, 10], ['Ward does not recharge', { nowd: 1 }, 16],
];
const ATLASP = [
  { n: 'Rips', d: 'Currents that bring in extra monsters', nodes: [['Thin Places', 'Maps have +25% chance to hold a Rip', { rift: 25 }, 1], ['Do Not Swim', 'Rips hold 50% more monsters', { riftsize: 50 }, 2], ['Flotsam', 'Rip monsters drop 40% more', { riftq: 40 }, 2], ['Strong Current', 'Rips are certain, and there is a 40% chance of two', { rift: 75, rift2: 40 }, 3]] },
  { n: 'Sealed Holds', d: 'Guarded loot', nodes: [['Old Locks', '+25% chance of a Sealed Hold', { vault: 25 }, 1], ['Deep Pockets', 'Sealed Holds carry 2 more items', { vaultn: 2 }, 2], ['Better Things', 'Sealed Hold items are rarer', { vaultr: 150 }, 2], ['Manifest', 'Sealed Holds always carry embers, +35% chance', { vault: 35, vaultc: 5 }, 3]] },
  { n: 'Rivals', d: 'Armed rivals with good gear', nodes: [['Not Alone', '+20% chance of a Rival', { rival: 20 }, 1], ['Well Dressed', 'Rivals drop an extra rare', { rivalr: 1 }, 2], ['Trophies', 'Rivals have +25% chance to drop a unique', { rivalu: 25 }, 2], ['Word Gets Round', '+40% chance of a Rival', { rival: 40 }, 3]] },
  { n: 'Shrines', d: 'Blessings for the map', nodes: [['Wayside', '+30% chance of a Shrine', { shrine: 30 }, 1], ['Devotion', 'Shrine effects are 50% stronger. Those that give breath or cards add 12% more damage', { shrinep: 50 }, 2], ['Answered', 'Second Wind needs 1 fewer kill', { haste: 1 }, 2], ['Pilgrimage', 'Shrines are certain, and there are two', { shrine: 70, shrine2: 100 }, 3]] },
  { n: 'Hunting', d: 'Bigger packs, more loot', nodes: [['Swollen Tide', '12% larger packs', { pack: 12 }, 1], ['Marked Prey', '30% more magic and rare monsters', { rares: 30 }, 2], ['Good Knives', '15% item quantity', { iiq: 15 }, 2], ['Spring Tide', '15% larger packs, 25% item rarity', { pack: 15, iir: 25 }, 3]] },
  { n: 'Bosses', d: 'Better loot from bosses', nodes: [['Spoils', 'Bosses drop 1 more rare', { bossn: 1 }, 1], ['Ember Hoard', 'Bosses drop 3 more embers', { bossc: 3 }, 2], ['Pick of the Wreck', 'Bosses have +12% chance to drop a unique', { bossu: 12 }, 2], ['Twice Drowned', 'Bosses have 25% more life and drop twice', { boss: 25, boss2: 1 }, 3]] },
];
// [name, text, modifiers, id of the painting to show]
const BOONS = [
  ['Whetstone', '30% more damage', { more_dmg: 30 }, 'reapersarc'], ['Dry Land', 'Heal fully, 20% more life', { more_life: 20 }, 'bastion'], ['Open Hand', 'Draw 1 more card each turn', { draw: 1 }, 'slipstream'], ['Big Lungs', '1 more breath each turn', { mana: 1 }, 'undertow'],
  ['Powder Keg', '35% chance for kills to explode', { expC: 35 }, 'detonate'], ['Finders Keepers', '40% more items, 60% rarer', { iiq: 40, iir: 60 }, 'hex'], ['Fair Wind', 'Second Wind needs 2 fewer kills', { haste: 2 }, 'zeal'], ['Skin of Oak', '25% less damage taken', { more_taken: -25 }, 'ironskin'],
  ['Fanned Out', '1 more projectile and chain', { proj: 1, chain: 1 }, 'splitvolley'], ['Broad Strokes', '1 more area radius', { rad: 1 }, 'cindernova'], ['Bad Blood', '40% more damage over time', { more_dot: 40 }, 'plaguebloom'], ['Extra Hands', '2 more minions', { cap: 2, more_minion: 15 }, 'raisehusk'], ["Crow's Nest", '+8% base critical chance', { critb: 8 }, 'glacierspike'],
];
const SHRINES = [['Shrine of Grudges', { more_dmg: 25 }], ['Shrine of Breath', { mana: 1 }], ['Shrine of Echoes', { draw: 1 }], ['Shrine of Keels', { more_taken: -25 }], ['Shrine of Powder', { expC: 25 }], ['Shrine of Flotsam', { iiq: 40 }]];


// ---------- one sentence for each place on the chart, in ATLAS order. Three arms, three people, each told in order ----------
const EPI = (() => {
  const hob = ['The sea went out one morning further than anyone had seen, and the whole town walked down to look.', 'The bellringer went to look too, and left Hob Lantry in the tower to watch the water. Hob was nine.', 'If it came back he was to ring the bell, and keep ringing until everyone was off the sand.', 'By noon half the town was a mile out, picking up fish and old anchors.',
    'The miller waved up at him. Hob waved back, and when he looked out again there was a white line on the horizon.', 'He had never been trusted with the bell before, and he took a whole minute to be sure.', 'Then he rang. The rope was as thick as his wrist, and he had to jump to pull it down.', 'He rang eleven strokes. Forty people on the sand took it for the hour and set their watches.',
    'His mother knew it was the wrong time for a bell. She left his supper on the stove and ran for the tower.', 'The bellfounder heard it too, and ran down the beach telling people to go home.', 'A hundred and nine people came up these steps because Hob kept ringing.', 'The water got into the tower while he was still on the rope. He climbed to the next landing and rang from there.',
    'His mother reached the door with the sea at her waist, and shouted up to him to stop and climb.', 'He could not hear her over the bell.', 'The people on the hill heard it go quiet a little after three.', 'They have hung a new bell on the hill, and nobody has asked to be the one to ring it.'];
  const ansa = ['Ansa Crewe kept the light for thirty years and was thanked twice.', 'Her wife, Isolde, fished the far banks in a small boat and steered home by it.', 'One winter the town council offered Ansa a year of wages to put it out for a single night.', 'A ship was due with silver aboard. Without the light it would miss the channel and strike the rocks.',
    'It is a hundred and twelve steps to the lamp. She stopped twice on the way up, and then she put it out.', 'The ship struck a little after two in the morning, with nineteen men aboard.', 'The council had the silver ashore by dawn and buried the crew that afternoon.', 'One of the men on the beach told Ansa there had been a second boat, a small one.',
    'Isolde had caught well, and was coming home a day early.', 'Ansa carried the money back to the town hall and left it on the step.', 'Then she lit the lamp, and she has not let it go out since.', 'On still nights she rowed out to the rocks and called for Isolde until her voice went.',
    'After the flood the drowned began to walk ashore. She went down to look at every face.', 'When the oil store flooded she burned the furniture, then the handrail, then her own boat.', 'The sailors from the silver ship came up the beach too. She gave them blankets and told them what she had done.', 'The lamp is still lit. There are two chairs at the window, and she has only ever sat in one.'];
  const pellow = ['Mr Pellow was the town clerk. He wrote down every boat that came in, and who was on it.', 'After the flood he opened a new book and wrote down everyone who was missing.', 'There were six hundred and twelve names. He knocked on every door on the hill to get the spellings right.', 'When the drowned began to come in on the tide, he went down to the beach with the book and a lamp.',
    'Most could not tell him who they were, so he looked for a ring, a letter or a laundry mark.', 'When he had a name he went to tell the family, and he stayed for as long as they wanted him to.', 'By the end of the first winter he had crossed out two hundred and forty.', 'The council asked him to stop. It upset people, they said, and there was no money for ink.',
    'He bought the ink himself.', 'His son was in the book, on the second page: Thomas Pellow, nineteen, deckhand.', 'He never said who he was looking for. The woman who sold him ink had seen the page, and kept it to herself.', 'By the sixth year there were eleven names left, and he was walking further out each night to find them.',
    'He found ten.', 'He had his good coat mended, left a lamp lit in the office, and took the book with him.', 'His boots were found here, side by side above the tide line, with his spectacles in the left one.', 'Nobody has found the book. The woman who sold him ink has started another, and his name is the first in it.'];
  const E = []; for (let t = 0; t < 16; t++) E.push(hob[t], ansa[t], pellow[t]);
  return [...E, "Hob's bell still rings at low tide. Vael has the rope now, and Mrs Lantry would like it back.", 'Isolde has been trying to get home since that night. She can see the light, but she cannot find the door.', 'The book went into the furnace with him. Every page has burned except the second.', 'You were on the sand that morning as well. You drowned with the others, and the sea has come to fetch you back.'];
})();
const FATHOMS = ['There is a street down here, with the lamps still on their brackets.', 'Somebody has left a coat here, folded.', 'There are stairs, cut by hand, with a rope for a rail.', 'You can still hear the bell, from above.', 'The mud has been raked into straight lines.', 'There is a row of doors, each with a number and a boot scraper.', 'Eleven chairs are set out round a table.', 'Somebody has chalked the depth on the wall, and the date.'];

if (typeof module !== 'undefined') module.exports = { CREW, CREWL, CREWMAX, KNACKS, KNACKL, KNW, KIT, STAT, KEPTF, TYPES, TYPE_NAME, FAMILY, NAMES, RIVALS, FALLS, LASTS, EPI, FATHOMS, SKILLS, RITES, AURAS, SUPPORTS, CLASSES, ASC, SLOTS, KIND, BASES, AFFIX, AFX, TIER_F, TIER_L, UNIQ, CUR, CORRUPT, MON, MMOD, BIOMES, monHere, monAny, FORMS, formShare, LEADERS, LEADT, WHEEL, MAPNAMES, BOSSES, MOVES, MAPMOD, ATLASP, BOONS, SHRINES };
