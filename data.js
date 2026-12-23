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
  f_blood: 'Cards you cannot afford may be paid with 7% life per missing breath',
  f_overkill: '70% of overkill damage strikes the nearest enemy',
  f_nocrit: 'You never deal critical hits', f_critonly: 'Non-critical hits deal 40% less damage',
  f_shock2: 'Shock effect is doubled', f_critshock: 'Critical hits always shock and arc to 1 more enemy',
  f_armourall: 'Armour applies to every damage type', f_noeva: 'You cannot evade',
  f_lowlife: '60% more damage while below half life', f_fulllife: '35% more damage while at full life',
  f_minstrike: 'Your minions attack for half damage whenever you play a rite', f_minexp: 'Minion kills always explode',
  f_wardspell: '1% spell damage per 6 maximum ward', f_armdmg: '1% attack damage per 25 armour', f_evacrit: '1% critical chance per 20 evasion',
  f_riteFree: 'Rites cost no breath', f_killmana: 'The first kill each turn grants 1 breath', f_bossdmg: '40% more damage against bosses and rares',
  f_coldburn: 'Your rime damage also burns', f_alldot: 'Ailments tick once immediately when you inflict them', f_momx: 'Second Wind also grants 8% more damage for the rest of the turn',
  f_nohit: 'Damage taken is spread over 3 turns', f_wardlife: 'Leech also restores ward', f_bleedexp: 'Bleeding enemies always explode when killed',
  f_frzcrit: 'Your hits on frozen enemies always crit', f_lucky: 'Critical chance is rolled twice', f_crittick: 'The first critical hit a card lands on an enemy makes its damage over time tick at once',
  f_burnstack: 'Burns add together, up to 4 times', f_dotlife: 'Damage over time you inflict restores 1% life per enemy each turn, up to 10%', f_expburn: 'Explosions burn everything they hit',
  f_allvoid: 'All your damage becomes murk', f_chill: 'Your rime hits chill. Chilled enemies deal 30% less damage for 2 turns', f_selfchain: 'Chains can return to enemies they already struck, for half damage',
  f_sac: 'Your other skill cards consume a minion to echo once', f_minweapon: 'Minions add half your weapon damage to their strikes', f_minward: 'Each minion strike restores 2% of your ward',
  f_momheal: 'Second Wind restores 8% of your life and ward', f_dodgemom: 'Evading a blow counts as a kill for Second Wind', f_riposte: 'When you block, your main skill strikes the attacker for 60% damage',
  f_overleech: 'Leech beyond full life becomes a barrier, up to 40% of your life', f_ci: 'Your maximum life is 1. The rest becomes ward, and life flasks restore ward',
  f_bank: 'Up to 3 unspent breath carries over to your next turn', f_third: 'Every third skill card you play each turn deals double damage', f_last: 'The last card in your hand deals 80% more damage',
  f_alone: 'Your second skill leaves your deck. Your main skill deals 40% more damage', f_crowd: '4% more damage for each enemy on the field, up to 40%',
  // class signatures: each f_ rule belongs to one class, the rest are its ascendancy upgrades
  f_light: "The first skill card you play each turn lights a False Light where it lands. The 3 nearest monsters walk to it instead of attacking, then it collapses for 60% of your main skill's damage around it",
  lightN: 'Your False Light draws {n} more monsters', lightP: '{v}% False Light damage', f_lightburn: 'Your False Light always burns what it hits',
  f_thunder: 'Every third card you play brings thunder. It strikes each enemy for 40% of the damage your card hits have dealt it since the last thunder',
  f_longcount: 'Thunder waits for a fourth card and strikes twice as hard', f_thunderarc: 'Thunder also strikes the enemy nearest each one it hits, for half',
  f_slate: 'Half of every wound to your life goes on the slate instead. Each kill strikes off 5% of your life. At the end of every third turn the sea collects what is left. You deal 1% more damage for each 1% of your life you owe, up to 40%',
  slateP: '{n}% more of each wound goes on the slate', f_credit: 'Life you pay to play a card goes on the slate instead', debtMax: 'What you owe can add {n}% more damage above its usual limit',
  f_stash: 'When your turn ends, the costliest skill card left in your hand is hidden as Contraband. Next turn it is back in your hand, free to play. It deals 40% more damage for each turn it was hidden, up to 120%',
  stashN: 'Hide {n} more card as Contraband', f_stashpois: 'Contraband inflicts double poison',
  f_named: 'Your dead have names. Each kill one of them makes adds 4% to its strikes until the map ends, up to 100%',
  f_firstname: 'The first of your dead also counts every kill the others make', f_inherit: 'New dead arrive with half the kills of your best',
};
const TYPES = ['phys', 'fire', 'cold', 'light', 'void'];
const TYPE_NAME = { phys: 'Iron', fire: 'Cinder', cold: 'Rime', light: 'Storm', void: 'Murk' };
// what each family is, and the one thing only it does
const FAMILY = {
  phys: { n: 'Iron', d: 'Anchors, hooks and chain. The honest one.', r: 'A bleed is half as bad again when the monster moves.' },
  fire: { n: 'Cinder', d: 'The fire the sea could not put out.', r: 'A burn grows 25% hotter each turn, up to about double.' },
  cold: { n: 'Rime', d: 'Water that has decided to stay.', r: 'Frozen monsters are brittle. Iron damage hits them 40% harder.' },
  light: { n: 'Storm', d: 'Weather that drowned and is still angry.', r: 'Shocked monsters conduct. 12% of each hit runs on to the nearest other shocked monster.' },
  void: { n: 'Murk', d: 'The water at the bottom. It forgets things.', r: 'A magic or rare monster carrying 5 poisons forgets its traits.' },
};

// ---------- skills ----------
// shape: blast proj chain column row sweep all single random summon
const SKILLS = {
  emberlob: { n: 'Emberlob', ty: 'fire', tags: ['spell', 'area'], shape: 'blast', rad: 1, cost: 1, base: 32, ail: { burnC: 60 }, ic: 'flame', d: 'Lob a coal that bursts on the target and its neighbours.' },
  cindernova: { n: 'Burn the Boats', ty: 'fire', tags: ['spell', 'area'], shape: 'front', rad: 2, cost: 2, base: 39, ail: { burnC: 50 }, ic: 'nova', d: 'Set light to the shore. Fire scours the two rows nearest you.' },
  starfall: { n: 'Wrong Stars', ty: 'fire', tags: ['spell', 'area', 'proj'], shape: 'random', proj: 6, cost: 2, base: 15, ail: { burnC: 25 }, ic: 'meteor', d: 'Six stars that were never on the chart strike random enemies. Extra area radius makes each one splash.' },
  stormleash: { n: 'Stormleash', ty: 'light', tags: ['spell', 'chain'], shape: 'chain', chain: 4, cost: 1, base: 20, ail: { shockC: 30 }, ic: 'bolt', d: 'Lightning on a short lead. It leaps between enemies, never striking one twice.' },
  thunderhead: { n: 'Thunderhead', ty: 'light', tags: ['spell', 'area'], shape: 'all', cost: 3, base: 28, ail: { shockC: 50 }, ic: 'cloud', d: 'The sky opens. Every enemy is struck. Extra area radius adds 12% damage instead.' },
  rimewave: { n: 'Rimewave', ty: 'cold', tags: ['spell', 'area'], shape: 'row', cost: 1, base: 13, ail: { freezeC: 20 }, ic: 'wave', d: 'A freezing breaker rolls across one whole row.' },
  glacierspike: { n: 'Rime Harpoon', ty: 'cold', tags: ['spell', 'proj'], shape: 'single', cost: 1, base: 22, ail: { freezeC: 35 }, critb: 8, ic: 'spike', d: 'One enormous harpoon of ice for one enemy.' },
  plaguebloom: { n: 'Murkbloom', ty: 'void', tags: ['spell', 'area', 'dot'], shape: 'blast', rad: 2, cost: 1, base: 8.7, dot: 1, ic: 'spore', d: 'It flowers in the lungs. Poisons everything nearby for 3 turns. Stacks, and can carry any ailment.' },
  soulrend: { n: 'Drowned Kiss', ty: 'void', tags: ['spell', 'proj'], shape: 'column', cost: 1, base: 29, leech: 3, ic: 'rend', d: 'Something passes down a column, mouth open, and brings you back what it took.' },
  reapersarc: { n: 'Flensing Sweep', ty: 'phys', tags: ['attack', 'area'], shape: 'sweep', cost: 1, mult: 1.75, ail: { bleedC: 25 }, ic: 'scythe', d: 'Sweep three enemies side by side.' },
  gravequake: { n: 'Gravequake', ty: 'phys', tags: ['attack', 'area'], shape: 'blast', rad: 2, cost: 2, mult: 2, aftershock: 1, ic: 'quake', d: 'Slam the ground, then an aftershock hits again for half.' },
  bonecyclone: { n: 'Bone Maelstrom', ty: 'phys', tags: ['attack', 'area'], shape: 'front', rad: 1, cost: 1, mult: 1.2, ramp: 15, ic: 'cyclone', d: 'Drag the nearest enemy row through a whirlpool of bone. Hits 15% harder per card played this turn.' },
  splitvolley: { n: 'Split Volley', ty: 'phys', tags: ['attack', 'proj'], shape: 'proj', proj: 4, cost: 1, mult: .85, ic: 'arrows', d: 'Four arrows fan out from the target.' },
  venomfang: { n: 'Eel Knives', ty: 'void', tags: ['attack', 'proj'], shape: 'proj', proj: 3, cost: 1, mult: .82, ail: { poisonC: 100 }, ic: 'fang', d: 'Three knives kept in a bucket of eels. Always poisons.' },
  railshot: { n: 'Bottled Storm', ty: 'light', tags: ['attack', 'proj'], shape: 'column', cost: 1, mult: 1.9, critb: 6, ail: { shockC: 20 }, ic: 'rail', d: 'Uncork it and point it away from you. Punches through a whole column.' },
  raisehusk: { n: 'Raise Husk', ty: 'phys', tags: ['spell', 'minion'], shape: 'summon', cost: 1, base: 10.8, mhits: 1, ic: 'skull', d: 'Raise a drowned hand that strikes every turn. At your limit, all your dead strike at once for 75% damage instead. Each minion soaks 3% of blows aimed at you.' },
  bonechoir: { n: 'Bone Choir', ty: 'cold', tags: ['spell', 'minion'], shape: 'summon', cost: 2, base: 5.5, mhits: 4, ail: { freezeC: 12 }, ic: 'choir', d: 'Raise a singer whose hymn strikes four enemies every turn. At your limit, all your dead strike at once.' },
  pyrehound: { n: 'Pyrehound', ty: 'fire', tags: ['spell', 'minion'], shape: 'summon', cost: 2, base: 11.2, mhits: 2, ail: { burnC: 60 }, ic: 'hound', d: 'Raise a burning hound that bites two enemies every turn. At your limit, all your dead strike at once.' },
};
const RITES = {
  warhorn: { n: 'Foghorn', cost: 1, ic: 'horn', d: 'Your next damaging card deals {a}% more damage. Draw 1 card.', a: 60, up: 5 },
  hex: { n: 'Evil Eye', cost: 1, ic: 'eye', d: 'Every enemy takes {a}% more damage for 3 turns.', a: 30, up: 3 },
  slipstream: { n: 'Slipstream', cost: 0, ic: 'wind', d: 'Draw 2 and gain {a}% evade chance until next turn.', a: 25, up: 2 },
  bastion: { n: 'Sea Wall', cost: 1, ic: 'shield', d: 'Gain a barrier worth {a}% of your life and ward until your next turn.', a: 28, up: 3 },
  bloodletting: { n: 'Bloodletting', cost: 0, ic: 'drop', d: 'Lose 12% life. Gain 2 breath and {a}% more damage this turn.', a: 15, up: 2 },
  detonate: { n: 'Detonate', cost: 1, ic: 'burst', d: 'Every damage over time effect deals {a}% of its remaining damage at once.', a: 80, up: 8 },
  undertow: { n: 'Undertow', cost: 1, ic: 'tide', d: 'Push enemies back one row, then deal {a}% of your main card to the nearest row.', a: 40, up: 5 },
};
const AURAS = {
  cinderherald: { n: 'Vow of Cinders', res: 1, ic: 'flame', d: 'Never let it go out. Kills have a chance to explode.', m: { expC: [22, 2], gain_fire: [12, 1.2] } },
  stormherald: { n: 'Vow of Storms', res: 1, ic: 'bolt', d: 'Stand where the weather can see you.', m: { gain_light: [14, 1.5], shockC: [20, 1], crit: [30, 4] } },
  frostherald: { n: 'Vow of Rime', res: 1, ic: 'spike', d: 'Break what stops moving.', m: { f_shatter: [1, 0], freezeC: [12, 1], gain_cold: [10, 1] } },
  malice: { n: 'Vow of Malice', res: 1, ic: 'eye', d: 'Wish them ill, every day, on waking.', m: { gain_void: [16, 1.5], inc_dot: [20, 3] } },
  ironskin: { n: 'Vow of Iron', res: 1, ic: 'shield', d: 'Let the barnacles have you.', m: { armour: [60, 28], more_taken: [-10, -.4] } },
  tidewall: { n: 'Vow of Salt', res: 1, ic: 'tide', d: 'Redraw the line before it dries.', m: { ward: [22, 11], wardrate: [20, 1] } },
  zeal: { n: 'Vow of Lanterns', res: 1, ic: 'wind', d: 'Leave one burning in every window.', m: { draw: [1, 0], inc_dmg: [10, 3] } },
  packcall: { n: 'Vow of Company', res: 1, ic: 'hound', d: 'Nobody goes home alone.', m: { more_minion: [12, 1.5], cap: [1, 0] } },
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
  frenzy: { n: 'Rising Swell', no: ['minion'], m: { ramp: 9 }, ic: 'cyclone' },
  horde: { n: 'Full Crew', need: ['minion'], m: { cap: 2, lok: 4 }, ic: 'choir' },
  savagery: { n: 'Bad Company', need: ['minion'], m: { more_minion: 30 }, ic: 'hound' },
  piercing: { n: 'Bodkin', m: { pen: 16, more_dmg: 10 }, ic: 'rail' },
  arcane: { n: 'Old Words', need: ['spell'], no: ['minion'], m: { more_spell: 34 }, ic: 'wave' },
};

// ---------- classes: five trades. sig is the one rule no other class has ----------
const CLASSES = {
  pyre: { n: 'Wrecklight', sec: 0, d: 'Lights a harbour that is not there. The dead come in to it.', sig: { n: 'False Light', k: 'f_light', d: 'Your first skill card each turn lights one. Monsters walk to it instead of you, then it blows.' }, main: 'emberlob', second: 'cindernova', rite: 'hex', aura: 'cinderherald', sup: ['kindle', 'widen', 'arcane'], m: { inc_fire: 20, burnC: 10, life: 15, f_light: 1 }, col: '#ff7a45' },
  storm: { n: 'Steeplejack', sec: 1, d: 'Climbs what the lightning wants. Strike, then count to three.', sig: { n: 'Thunder', k: 'f_thunder', d: 'Every third card you play, thunder repeats part of the damage you have done.' }, main: 'stormleash', second: 'thunderhead', rite: 'slipstream', aura: 'stormherald', sup: ['forking', 'overcharge', 'keen'], m: { inc_light: 20, crit: 30, f_thunder: 1 }, col: '#ffe066' },
  reaver: { n: 'Tallyman', sec: 6, d: "Owes the sea one death. Pays with other people's.", sig: { n: 'The Slate', k: 'f_slate', d: 'Half of every wound is owed, not paid. Kills wipe it off. Every third turn the sea collects.' }, main: 'reapersarc', second: 'gravequake', rite: 'warhorn', aura: 'ironskin', sup: ['lacerate', 'vampiric', 'brutality'], m: { inc_phys: 20, life: 20, leech: 1, f_slate: 1 }, col: '#e8505b' },
  stalker: { n: 'Smuggler', sec: 7, d: 'Nothing to declare. The best card is under the floor.', sig: { n: 'Contraband', k: 'f_stash', d: 'The best skill card you do not play is hidden. It comes back free, and hits harder.' }, main: 'venomfang', second: 'railshot', rite: 'slipstream', aura: 'malice', sup: ['multishot', 'envenom', 'forking'], m: { inc_proj: 20, evasion: 30, f_stash: 1 }, col: '#9be36b' },
  binder: { n: 'Wakekeeper', sec: 4, d: 'Remembers their names. That is why they get up.', sig: { n: 'The Named', k: 'f_named', d: 'Your dead have names. The more one kills, the harder it strikes.' }, main: 'raisehusk', second: 'soulrend', rite: 'hex', aura: 'packcall', sup: ['savagery', 'horde', 'frailty'], m: { inc_minion: 20, cap: 1, f_named: 1 }, col: '#c8b6ff' },
};
const ASC = {
  pyre: [
    { n: 'Ashmother', d: 'One goes up, they all go up.', nodes: [['Kindred Flame', { f_burnspread: 1 }], ['White Heat', { more_fire: 25 }], ['Crowded Rocks', { lightN: 3, expC: 25 }], ['Never Quite Out', { ailT: 1, more_dot: 25 }], ['Fed by Wrecks', { burnC: 40, lok: 12, f_lightburn: 1 }]] },
    { n: 'False Dawn', d: 'The birds started singing. That was the mistake.', nodes: [['Wider Dark', { rad: 1 }], ['Two Suns', { f_firsttwice: 1 }], ['Wrong Colours', { gain_light: 20, gain_cold: 20 }], ['Early Morning', { mana: 1 }], ['Noon at Midnight', { more_spell: 22, lvl_all: 1, lightP: 100 }]] }],
  storm: [
    { n: 'Weathervane', d: 'It points at whoever is next.', nodes: [['Split Sky', { chain: 2 }], ['It Found You', { f_critshock: 1 }], ['Copper Coat', { ward: 60, wardrate: 20, f_momheal: 1 }], ['High Air', { mana: 1 }], ['Rolling Thunder', { f_shock2: 1, f_thunderarc: 1 }]] },
    { n: 'Long Count', d: 'The longer the wait, the closer it was.', nodes: [['One', { draw: 1 }], ['Two', { critb: 6, crit: 60 }], ['Three', { critm: 60 }], ['Four', { haste: 1, f_longcount: 1 }], ['There It Is', { f_firsttwice: 1 }]] }],
  reaver: [
    { n: 'Breakwater', d: 'Up to the neck, and not moving.', nodes: [['Stand Here', { more_attack: 25 }], ['Let It Come', { f_armourall: 1, armour: 150 }], ['Good Rhythm', { f_momx: 1, haste: 1 }], ['Wide Shoulders', { rad: 1 }], ['Up to the Neck', { f_lowlife: 1, slateP: 20 }]] },
    { n: 'Bad Debt', d: 'Never intended to pay.', nodes: [['Interest', { bleedC: 50, more_dot: 20 }], ['Called In', { f_bleedexp: 1 }], ['Daylight Robbery', { leech: 4, inc_life: 20 }], ['On Credit', { f_blood: 1, f_credit: 1 }], ['Sue Me', { cull: 12, more_phys: 15, debtMax: 30 }]] }],
  stalker: [
    { n: 'Eelmonger', d: 'Fresh this morning. Do not touch that one.', nodes: [['Strong Stock', { more_dot: 30 }], ['Goes Round the Village', { f_poisonspread: 1 }], ['Fast Acting', { f_alldot: 1 }], ['Slips the Hand', { evasion: 150, res_void: 20, f_dodgemom: 1 }], ['Bad Batch', { poisonC: 40, proj: 1, f_stashpois: 1 }]] },
    { n: 'Moonless', d: 'Works nights. Particular about which.', nodes: [['Fistfuls', { proj: 2 }], ['Round Corners', { chain: 2 }], ['Following Wind', { haste: 1, draw: 1 }], ['One Good Eye', { critb: 5, critm: 40 }], ['False Bottom', { f_overkill: 1, more_proj: 15, stashN: 1 }]] }],
  binder: [
    { n: 'Full Parish', d: 'Standing room only.', nodes: [['Extra Pews', { cap: 2 }], ['Say the Word', { f_minstrike: 1 }], ['Burial at Sea', { f_minexp: 1 }], ['Long Vigil', { more_life: 25, regen: 3 }], ['Family Resemblance', { more_minion: 18, f_inherit: 1 }]] },
    { n: 'Registrar', d: 'Name, trade, condition.', nodes: [['Good Handwriting', { lvl_all: 2 }], ['Black Ink', { gain_void: 25 }], ['Read Aloud', { f_riteFree: 1 }], ['Signed and Sealed', { ward: 80, more_ward: 20 }], ['First Entry', { cap: 1, more_taken: -15, f_firstname: 1 }]] }],
};
// who gets up. The dead take these in turn, shuffled for each map
const NAMES = ['Old Tam', 'Widow Pell', 'Small Agnes', 'The Purser', 'Cook', 'Nobody Smith', 'Left-Hand Jory', 'Mrs Tregear', 'The Curate', 'Deaf Marrow', 'Uncle Fen', 'Bosun', 'Tall Hester', 'The Other Tam', 'Quiet Ruan', 'Mother Oar', 'Penny Loomis', 'The Lodger', 'Half-Day Dunn', 'Cousin Isaac', 'Gannet', 'The Piano Teacher', 'Wick', 'Saturday Ned', 'Ada Brine', 'Ferryman Coll', 'The Vet', 'Long Morwenna', 'Tib', 'Two-Coats', 'The Best Man', 'Sexton Vane', 'Nan', 'The Understudy', 'Pilchard', 'Constable Rudd', 'Barmaid Jess', 'Late Mr Askew', 'Early Mr Askew', 'Somebody\'s Dad'];

// ---------- passive tree: 8 sectors, 20 nodes each ----------
// s: small-node pool; n: four notables; k: keystone
const SECT = [ // eight districts of the drowned town
  { n: 'Headland', c: '#ff7a45', s: [{ inc_fire: 10 }, { inc_area: 9 }, { burnC: 7, inc_dot: 6 }], nt: [['Good Kindling', { inc_fire: 25, burnC: 15 }], ['Seen for Miles', { inc_area: 22, expC: 6 }], ['Warm to the Bone', { more_fire: 10, res_fire: 15 }], ['It Caught', { expC: 12, expP: 5 }]], k: ['The Whole Headland', { f_burnspread: 1, more_dot: 30, more_dmg: -10 }] },
  { n: 'Steeple', c: '#ffe066', s: [{ inc_light: 10 }, { crit: 14 }, { inc_spell: 9 }], nt: [['Hair on End', { crit: 35, critm: 12 }], ['Loose Cable', { chain: 1, inc_light: 10 }], ['Struck Twice', { more_light: 10, shockC: 15 }], ['Head for Heights', { critb: 3, critm: 20 }]], k: ['Act of God', { f_critonly: 1, f_shock2: 1, critm: 50 }] },
  { n: 'Icehouse', c: '#7fdcff', s: [{ inc_cold: 10 }, { inc_ward: 9 }, { ward: 10, inc_spell: 5 }], nt: [['Packed in Salt', { inc_cold: 25, freezeC: 6 }], ['Still Water', { inc_ward: 25, f_momheal: 1 }], ['Brittle', { more_cold: 8, f_frzcrit: 1 }], ['Cold Logic', { ward: 45, inc_spell: 15 }]], k: ['Thin Ice', { more_ward: 90, more_life: -45, f_wardspell: 1 }] },
  { n: 'Bilge', c: '#b57bff', s: [{ inc_void: 10 }, { inc_dot: 10 }, { poisonC: 7, inc_ail: 6 }], nt: [['Festering', { inc_dot: 25, poisonC: 12 }], ['Bad Water', { inc_void: 25, res_void: 12 }], ['It Gets Everywhere', { more_dot: 12, inc_ail: 15 }], ['Long Goodbye', { ailT: 1, f_dotlife: 1 }]], k: ['No Hurry', { more_dot: 50, more_dmg: -30, f_nocrit: 1 }] },
  { n: 'Churchyard', c: '#c8b6ff', s: [{ inc_minion: 12 }, { inc_minion: 8, life: 8 }, { lok: 2, inc_minion: 7 }], nt: [['Bone Tithe', { inc_minion: 28, lok: 4 }], ['Room for One More', { cap: 1 }], ['No Manners', { more_minion: 12 }], ['Old Friends', { cap: 1, f_minward: 1, ward: 20 }]], k: ['Let Them Do It', { cap: 1, more_minion: 20, f_minstrike: 1, more_attack: -50 }] },
  { n: 'Hull', c: '#9fb4c0', s: [{ inc_life: 4, life: 6 }, { armour: 22, inc_def: 6 }, { inc_life: 5 }], nt: [['Thick Skin', { inc_life: 12, regen: 1 }], ['Double Planking', { armour: 90, block: 6 }], ['Ballast', { inc_life: 14, res_max: 2 }], ['Hit the Harbour Wall', { block: 10, f_riposte: 1, inc_def: 15 }]], k: ['Does Not Float', { f_armourall: 1, f_armdmg: 1, f_noeva: 1 }] },
  { n: 'Shambles', c: '#e8505b', s: [{ inc_phys: 10 }, { inc_attack: 9 }, { bleedC: 7, inc_dot: 6 }], nt: [['Market Day', { inc_attack: 25, lok: 5 }], ['Deep Cuts', { bleedC: 20, inc_phys: 15 }], ['Thirst', { leech: 2, f_overleech: 1 }], ['Cleaver Work', { more_phys: 12, cull: 5 }]], k: ['Pay the Butcher', { f_blood: 1, leech: 2, more_dmg: 12, more_life: -15 }] },
  { n: 'Alleys', c: '#9be36b', s: [{ inc_proj: 10 }, { evasion: 20, inc_def: 6 }, { inc_dmg: 7 }], nt: [['Good Arm', { inc_proj: 22, crit: 15 }], ['Knows the Way Out', { evasion: 80, f_dodgemom: 1 }], ['One in the Sleeve', { proj: 1 }], ['Easy Breathing', { haste: 1 }]], k: ['Throw Everything', { proj: 2, chain: 1, more_proj: -20 }] },
];
const TREE = (() => {
  const N = [], id = (s, k) => s * 20 + k, tpl = [
    [110, 0], [158, 0], [200, -10], [243, -14], [286, -9], [200, 10], [243, 14], [286, 9], [228, 0], [318, 0],
    [362, -7], [408, -11], [452, -7], [362, 7], [408, 11], [452, 7], [486, 0], [540, 0], [112, 22.5], [408, 22.5]];
  const E = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7], [1, 8], [8, 9], [4, 9], [7, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [12, 16], [15, 16], [16, 17], [0, 18], [14, 19]];
  const kinds = { 4: 0, 7: 1, 12: 2, 15: 3 };
  SECT.forEach((S, s) => tpl.forEach(([r, o], k) => {
    const a = (s * 45 + o - 90) * Math.PI / 180, nx = SECT[(s + 1) % 8];
    const nd = { id: id(s, k), s, k, x: Math.cos(a) * r, y: Math.sin(a) * r, adj: [], t: 'small' };
    if (k in kinds) { nd.t = 'notable';[nd.n, nd.m] = S.nt[kinds[k]]; }
    else if (k === 17) { nd.t = 'key';[nd.n, nd.m] = S.k; }
    else if (k === 8 && s % 2 === 0) { nd.t = 'socket'; nd.n = 'Jewel socket'; nd.m = {}; }
    else if (k === 18) { nd.n = 'Footbridge'; nd.m = { inc_dmg: 5, life: 8 }; }
    else if (k === 19) { nd.n = 'Harbour wall'; nd.m = Object.assign({}, S.s[0]); const o2 = Object.keys(nx.s[0])[0]; nd.m[o2] = (nd.m[o2] || 0) + 8; }
    else { nd.n = S.n; nd.m = S.s[[0, 0, 0, 0, 0, 1, 1, 0, 2, 0, 0, 2, 0, 1, 1, 0, 0][k] || 0]; }
    N.push(nd);
  }));
  const link = (a, b) => { N[a].adj.push(b); N[b].adj.push(a); };
  for (let s = 0; s < 8; s++) { E.forEach(([a, b]) => link(id(s, a), id(s, b))); link(id(s, 18), id((s + 1) % 8, 0)); link(id(s, 19), id((s + 1) % 8, 11)); }
  return N;
})();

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
  ['One Match', 'Drowned Staff', 1, { inc_fire: [40, 70], burnC: [30, 50], f_burnspread: 1 }, 'She never lit a second.'],
  ['The Last Spark', 'Driftwood Wand', 12, { inc_light: [30, 60], chain: 2, more_dmg: [-8, -4], crit: [30, 60] }, 'It has not decided where to stop.'],
  ["Widow's Reel", 'Longbow', 1, { proj: 2, wlocal: [40, 90], more_proj: [-12, -6] }, 'One string, many endings.'],
  ['Flensing Hook', 'Grave Axe', 1, { wlocal: [60, 120], f_bleedexp: 1, bleedC: [30, 50] }, 'Pull, do not push.'],
  ['Hushblade', 'Tidecutter', 20, { wlocal: [80, 140], f_critonly: 1, critb: 8, critm: [40, 70] }, 'The second cut is the one you hear.'],
  ["Choirmaster's Baton", 'Bone Sceptre', 1, { inc_minion: [50, 90], cap: 2, lvl_minion: 1 }, 'All together now.'],
  ['Only a Scratch', 'Rot Knife', 12, { wlocal: [50, 90], f_poisonspread: 1, poisonC: [40, 60], more_dot: [10, 20] }, 'It was Tuesday. By Friday it was everyone.'],
  ['Two Shores', 'Grave Axe', 45, { wlocal: [120, 170], rad: 1, f_overkill: 1, inc_area: [40, 60] }, 'There used to be one.'],
  ['Drowned Sun', 'Drowned Staff', 50, { inc_spell: [80, 130], lvl_all: 2, gain_fire: [15, 25], f_coldburn: 1 }, 'Still burning, far below.', 'starfall'],
  ['The Shut Door', 'Kite Shield', 1, { armour: [120, 260], block: [12, 18], f_armdmg: 1 }, 'Nobody came through. Nobody.'],
  ['The Looking Pool', 'Tide Focus', 20, { ward: [50, 90], f_wardspell: 1, wardrate: [15, 25] }, 'Look long enough and it blinks.'],
  ['Uncounted Quiver', 'Quiver', 30, { proj: 1, f_firsttwice: 1, inc_proj: [30, 50] }, 'He counted them once. Only once.'],
  ['Kennel Heart', 'Grave Idol', 25, { f_minexp: 1, inc_minion: [40, 70], lok: [6, 12] }, 'They still come when it beats.'],
  ['What She Said', 'Circlet', 12, { ward: [30, 60], draw: 1, res_void: [-30, -20] }, 'The salt remembers every word.'],
  ["Mourner's Veil", 'Hood', 25, { evasion: [80, 180], f_killmana: 1, f_evacrit: 1 }, 'Only the living need faces.'],
  ['The Unlit Lantern', 'Iron Helm', 1, { life: [30, 60], f_lowlife: 1, res_void: [20, 30] }, 'Brighter the darker it gets.'],
  ['Coat of Several', 'Leathers', 30, { inc_life: [12, 20], mana: 1, poisonC: [20, 40], evasion: [100, 200] }, 'None of them volunteered.'],
  ['Home by Supper', 'Plate', 1, { inc_life: [10, 18], armour: [80, 220], f_fulllife: 1 }, 'Come back whole or do not come back.'],
  ['The Sea Went Around', 'Robe', 35, { ward: [80, 140], expC: [30, 45], inc_area: [20, 40] }, 'It has not apologised.'],
  ['Said Twice', 'Robe', 55, { echo: 1, more_dmg: [-22, -14], ward: [60, 100] }, 'Said twice.'],
  ['Handshake from Below', 'Wraps', 12, { freezeC: [12, 20], f_shatter: 1, inc_cold: [25, 45] }, 'Cold hands. Firm grip.'],
  ['Red Ledger', 'Gauntlets', 12, { f_blood: 1, leech: [3, 5], life: [30, 60] }, 'Every debt is written down.'],
  ['Second Hand', 'Grips', 40, { copies: 1, inc_dmg: [25, 45], crit: [25, 45] }, 'You did not see it.'],
  ['Wake Runners', 'Treads', 1, { haste: 1, evasion: [40, 120], iiq: [8, 14] }, 'The wave is behind you. Probably.'],
  ['Stillstep', 'Slippers', 30, { f_retain: 1, ward: [30, 60], inc_spell: [15, 30] }, 'Patience is also a weapon.'],
  ['Room for More', 'Vial Sash', 1, { flask: [60, 100], lok: [8, 16], life: [30, 60] }, 'There was always room.'],
  ['Threefold Knot', 'Chain Belt', 35, { gain_fire: [8, 14], gain_cold: [8, 14], gain_light: [8, 14], life: [30, 60] }, 'Tied by three sisters, never undone.'],
  ["Gull's Eye", 'Tooth Amulet', 25, { f_critshock: 1, crit: [40, 70], critm: [15, 30] }, 'It saw the lightning first and said nothing.'],
  ['The Hollow Pearl', 'Pearl Amulet', 40, { lvl_all: 2, f_riteFree: 1, more_life: [-15, -8] }, 'Something used to live in there.'],
  ['Not Out', 'Coral Amulet', 30, { f_alldot: 1, more_dot: [15, 28], ailT: 1 }, 'Not ever.'],
  ['Band of the Second Tide', 'Storm Ring', 25, { f_momx: 1, haste: 1, inc_dmg: [15, 30] }, 'The first wave is only a warning.'],
  ["Gravedigger's Due", 'Murk Ring', 1, { iiq: [15, 25], iir: [40, 80], life: [10, 40] }, 'Paid in advance.'],
  ["King's Bad Luck", 'Cinder Ring', 45, { f_bossdmg: 1, res_fire: [20, 30], pen: [8, 14] }, 'Kings are only men who have not met you.'],
  ['Slow River', 'Rime Ring', 35, { f_nohit: 1, regen: [2, 4], life: [30, 50] }, 'It will all catch up. Not today.'],
  ['A Held Breath', 'Blue Jewel', 50, { mana: 1, inc_dmg: [10, 25] }, 'Somebody is still holding it.'],
  ['Hold Still', 'Drowned Staff', 25, { inc_cold: [50, 90], freezeC: [10, 16], f_frzcrit: 1, critm: [20, 40], lvl_cold: 2 }, 'This will not take long. It will take forever.'],
  ['The Third Bell', 'Grave Axe', 30, { wlocal: [80, 130], f_third: 1, crit: [20, 40] }, 'The first two are for warning.'],
  ['Lone Oar', 'Drowned Staff', 12, { inc_spell: [40, 70], f_alone: 1, copies: 1 }, 'It goes in circles, but it goes.'],
  ['The Splintered King', 'Bone Sceptre', 40, { inc_minion: [40, 70], f_minweapon: 1, wlocal: [160, 250] }, 'His court fights as he did.'],
  ['Murkwater Knife', 'Rot Knife', 25, { wlocal: [70, 120], f_allvoid: 1, poisonC: [30, 50], inc_void: [20, 40] }, 'It forgets every other colour.'],
  ['Pallbearer', 'Kite Shield', 25, { armour: [100, 220], block: [16, 24], f_riposte: 1, life: [20, 50] }, 'Four corners, and he holds them all.'],
  ['Compound Interest', 'Tide Focus', 20, { f_burnstack: 1, burnC: [30, 50], inc_dot: [20, 40], ward: [20, 45] }, 'It keeps adding up.'],
  ['Kindling Saint', 'Grave Idol', 35, { f_sac: 1, cap: 1, inc_spell: [30, 50], inc_attack: [30, 50] }, 'They were always kindling.'],
  ['The Weeping Eel', 'Quiver', 20, { chain: 1, f_selfchain: 1, inc_light: [25, 45] }, 'It bites whatever it is wrapped around.'],
  ['Coin for the Eyes', 'Circlet', 30, { f_bank: 1, ward: [25, 50], inc_dmg: [15, 30] }, 'Pay later. Pay double.'],
  ["Dead Man's Dice", 'Hood', 30, { f_lucky: 1, evasion: [60, 140], critm: [10, 25] }, 'Two throws. Always two throws.'],
  ['Emptied Vessel', 'Robe', 45, { f_ci: 1, inc_ward: [30, 55], ward: [40, 80] }, 'Nothing left in it to drown.'],
  ['Eelskin Coat', 'Leathers', 20, { evasion: [120, 260], f_dodgemom: 1, life: [30, 60] }, 'Miss me and I am faster.'],
  ['Bloodglass Plate', 'Plate', 40, { f_overleech: 1, leech: [2, 4], armour: [120, 280], inc_life: [8, 14] }, 'What spills over, hardens.'],
  ['Hands of the Kelpmother', 'Wraps', 20, { f_minward: 1, ward: [25, 50], inc_minion: [25, 45] }, 'She carries them. They carry her.'],
  ['Final Argument', 'Gauntlets', 25, { f_last: 1, inc_dmg: [20, 35], life: [25, 50] }, 'There was nothing left to say.'],
  ['Warm Feet', 'Greaves', 30, { f_expburn: 1, expC: [15, 25], life: [30, 55] }, 'Every step is somebody.'],
  ['Mourning Tide', 'Pearl Amulet', 30, { f_dotlife: 1, inc_dot: [30, 50], life: [30, 60] }, 'Grief is slow, and it feeds you.'],
  ['Needle and Thread', 'Tooth Amulet', 35, { f_crittick: 1, critb: 4, inc_dot: [20, 40] }, 'Reopen. Close. Reopen.'],
  ['Undertow Loop', 'Rime Ring', 20, { f_chill: 1, inc_cold: [15, 30], ward: [20, 40] }, 'The cold takes their hands first.'],
  ['Sea Wall Seal', 'Storm Ring', 30, { f_wardlife: 1, leech: [1, 3], ward: [25, 50] }, 'Blood and salt water look alike at night.'],
  ['Crowd of One', 'Red Jewel', 35, { f_crowd: 1, inc_area: [10, 25] }, 'Come closer. All of you.'],
].map(([n, b, il, m, fl, grant], i) => ({ i, n, b: BASES.findIndex(x => x.n === b), il, m, fl, grant }));

// ---------- embers (crafting currency) ----------
const CUR = {
  kindle: { n: 'Kindling Ember', c: '#efe4cc', d: 'Turns a plain or magic item into a rare one.', w: 22 },
  flux: { n: 'Flux Ember', c: '#7fdcff', d: 'Rerolls every modifier on a rare item.', w: 30 },
  graft: { n: 'Graft Ember', c: '#9be36b', d: 'Adds one modifier to a rare item that has room.', w: 9 },
  sever: { n: 'Sever Ember', c: '#e8505b', d: 'Removes one random modifier.', w: 10 },
  radiant: { n: 'Radiant Ember', c: '#ffe066', d: 'Rerolls the numbers without changing the modifiers.', w: 9 },
  zenith: { n: 'Rising Ember', c: '#ff9ad5', d: 'Raises the lowest modifier by one tier.', w: 4 },
  hollow: { n: 'Drowned Ember', c: '#b57bff', d: 'Gives the item back to the sea for one night. It may return with a powerful extra modifier, return changed completely, or return the same. It can never be crafted again.', w: 7 },
  chart: { n: 'Chart Ember', c: '#ff7a45', d: 'Rerolls the dangers on a map.', w: 14 },
};
const CORRUPT = [['lvl_all', 1], ['mana', 1], ['draw', 1], ['more_dmg', 10], ['res_max', 3], ['proj', 1], ['rad', 1], ['chain', 1], ['expC', 15], ['cap', 1], ['inc_life', 12], ['critb', 3], ['haste', 1]];

// ---------- monsters ----------
const MON = {
  husk: { n: 'Husk', hp: 1, dmg: 1, w: 10 }, hound: { n: 'Tidehound', hp: .7, dmg: .9, sp: 2, w: 7 }, skitter: { n: 'Skitter', hp: .45, dmg: .6, sp: 2, w: 9 },
  archer: { n: 'Drowned Archer', hp: .7, dmg: .65, rng: 1, w: 5, ty: 'phys' }, acolyte: { n: 'Drowned Deacon', hp: .8, dmg: .7, rng: 1, w: 4, ty: 'elem' }, brute: { n: 'Barnacle Brute', hp: 3, dmg: 2.1, w: 3 },
  wisp: { n: 'Lost Keeper', hp: .6, dmg: .8, rng: 1, w: 4, ty: 'elem' }, crab: { n: 'Shellback', hp: 1.7, dmg: 1.2, arm: 35, w: 4 }, bloater: { n: 'Bloater', hp: 1.2, dmg: .8, burst: 1.3, w: 4 },
};
const MMOD = {
  swift: { n: 'Swift', c: '#9be36b' }, stone: { n: 'Stoneclad', c: '#9fb4c0' }, savage: { n: 'Savage', c: '#e8505b' }, split: { n: 'Splitting', c: '#c8b6ff' },
  mend: { n: 'Mending', c: '#7fd6a0' }, burst: { n: 'Bursting', c: '#ff7a45' }, veil: { n: 'Veiled', c: '#b57bff' }, warded: { n: 'Warded', c: '#7fdcff' },
};
const BIOMES = [
  { n: 'Saltmarsh', sky: ['#1d5a5c', '#7fb59b'], far: '#2c6f69', mid: '#174a4a', gnd: ['#2f5b4c', '#143430'], ty: 'cold', mon: ['husk', 'skitter', 'archer', 'crab'] },
  { n: 'Cinder Coast', sky: ['#5a1f2a', '#e2764a'], far: '#7c2f33', mid: '#43181f', gnd: ['#63322a', '#2b1216'], ty: 'fire', mon: ['husk', 'hound', 'bloater', 'wisp'] },
  { n: 'Sunken Nave', sky: ['#1c3566', '#6f9ec9'], far: '#294c80', mid: '#152a52', gnd: ['#2e4668', '#121f3a'], ty: 'light', mon: ['acolyte', 'husk', 'brute', 'wisp'] },
  { n: 'Blightwood', sky: ['#3a2158', '#a4709f'], far: '#4d2f6e', mid: '#2a1740', gnd: ['#453255', '#1d1230'], ty: 'void', mon: ['skitter', 'bloater', 'hound', 'acolyte'] },
  { n: 'Whalebone Flats', sky: ['#7b5b4a', '#ecd2a2'], far: '#a07f62', mid: '#5e4438', gnd: ['#8c7053', '#3d2c26'], ty: 'phys', mon: ['brute', 'crab', 'archer', 'hound'] },
  { n: 'Glass Reef', sky: ['#0f4a6b', '#7fe0dc'], far: '#1c6d86', mid: '#0c3750', gnd: ['#1f6474', '#0b2b3c'], ty: 'cold', mon: ['crab', 'skitter', 'wisp', 'archer'] },
];
const MAPNAMES = ['Low Tide', 'Reedbank', 'Tar Pier', 'Broken Weir', 'Smokehouse', 'Eel Market', "Fisher's Rest", 'Black Sluice', 'Ropewalk', 'Bell Shoal', 'Kelp Vaults', 'Ashfall Cove', 'Drowned Mill', 'Candle Stair', 'Wormwood', 'Pale Orchard', 'Shipgrave', 'Coral Court', 'Lantern Row', 'Rust Harbour', 'Leviathan Rib', 'Salt Chapel', 'Mirror Pools', 'Hanging Nets', 'Cinder Lock', 'Widow Cliffs', 'The Undercroft', "Bellfounder's Yard", 'Bone Causeway', 'Rotting Fleet', 'Sulphur Steps', 'Deep Cistern', 'Moth Hall', 'Deaf Steeple', 'Whisper Trench', 'Red Shallows', "Sexton's Mere", 'Glass Garden', 'The Long Fall', 'Abbey of Tides', 'Furnace Reach', 'Silent Arcade', 'The Full Pews', 'Violet Mire', "Clerk's Drop", 'Sunless Bay', 'Last Lighthouse', 'Edge of the Map'];
// say: at entry, at half life, at death
const BOSSES = [
  { n: 'Old Barnabas', art: 'b_crab', ty: 'phys', mv: ['slam', 'guard', 'slam', 'summon'], d: 'Shell of a thousand wrecks', say: ['Room for one more aboard.', 'Mind the paintwork.', 'Somebody else can have the shell.'] },
  { n: 'The Kilnwife', art: 'b_witch', ty: 'fire', mv: ['volley', 'summon', 'blast', 'mend'], d: 'Bakes with bones', say: ['Wipe your feet. Then take them off.', "You're letting the heat out.", "Leave me in. I'm not done."] },
  { n: 'Saint Undertow', art: 'b_saint', ty: 'cold', mv: ['volley', 'hush', 'slam', 'summon'], d: 'Pray quietly', say: ['Kneel. The water will do the rest.', 'I have been prayed to by better.', 'At last. Nobody asking.'] },
  { n: 'Mother Mildew', art: 'b_moth', ty: 'void', mv: ['summon', 'volley', 'rot', 'mend'], d: 'Everything returns to her', say: ['You look tired, love. Lie down anywhere.', "Don't pick at it.", 'Put me somewhere damp.'] },
  { n: 'The Bellringer', art: 'b_brute', ty: 'light', mv: ['blast', 'slam', 'guard', 'volley'], d: 'You will hear it once', say: ['That was the first bell.', 'That was the second.', "Who will tell them it's noon?"] },
  { n: 'Vael, the Lamprey King', art: 'b_worm', ty: 'phys', mv: ['drain', 'slam', 'summon', 'blast'], mv2: ['drain', 'blast', 'volley'], d: 'Guardian of the first gate. Ate the king, kept the crown', g: 1, say: ['I swallowed a king once. The title came with him.', 'There is room. There is always room.', 'Take the rope, then. Ring it for me.'] },
  { n: 'Isolde Without Shore', art: 'b_saint', ty: 'cold', mv: ['hush', 'blast', 'volley', 'guard'], mv2: ['hush', 'volley', 'blast'], d: 'Guardian of the second gate. Still on her way home', g: 1, say: ['Is the light on?', 'She said she would leave it on.', 'Oh. There it is.'] },
  { n: 'The Furnace Below', art: 'b_brute', ty: 'fire', mv: ['blast', 'rot', 'slam', 'summon'], mv2: ['rot', 'blast', 'volley'], d: 'Guardian of the third gate. It reads as it eats', g: 1, say: ['Pellow, Arthur. Clerk. Burned well.', 'Next page. Next page.', 'And the last line is blank.'] },
  { n: 'The Gravetide', art: 'b_tide', ty: 'void', mv: ['summon', 'slam', 'hush', 'blast', 'rot', 'drain'], mv2: ['blast', 'summon', 'volley', 'hush', 'slam', 'drain'], d: 'It has been coming in since before there were shores', g: 2, say: ['There you are.', 'Everyone has been so worried.', "Go on, then. I'll keep your place."] },
];
const RIVALS = ["That's my salvage.", 'I saw it first. I saw you first, too.', 'Nothing personal. I just need the coat.', 'You went out on three ropes. I cut mine.'];
// when you fall: [two ropes left, one rope left, none]
const FALLS = [['Somebody hauls you in. They do not say who.', 'You come up coughing. It lets you go again.', 'The rope goes tight. That is one.'], ['The last rope. You never did ask who is holding it.', 'One rope left, and it is wet at both ends.', 'It nearly kept you that time. It seemed pleased.'], ['It has you. It is being very gentle.', 'No rope. The water makes up a bed.', 'Kept.']];
// a unique's last owner: {n} is one of NAMES
const LASTS = ['Last held by {n}, who let go.', 'Last held by {n}, who was told to.', 'It was in the other hand of {n}.', '{n} was buried with it. Twice.', '{n} says you can have it.', 'The initials are not those of {n}, who had it on.', 'Taken from {n}, who had taken it from someone.', 'It was the only dry thing on {n}.', '{n} was going to give it back.', 'Reported missing by {n}. So was {n}.'];
const MOVES = {
  slam: { n: 'Slam', x: 2.6, d: 'A heavy blow' }, volley: { n: 'Volley', x: .9, hits: 3, d: 'Three strikes' }, blast: { n: 'Seventh Wave', x: 4.6, charge: 1, d: 'Charges for a turn, then lands. Stagger it or brace' },
  summon: { n: 'Call the dead', d: 'Summons a pack' }, guard: { n: 'Batten Down', d: 'Takes half damage during your next turn' }, mend: { n: 'Mend', d: 'Restores 8% life' }, hush: { n: 'Hush', x: .9, d: 'Strikes and steals 1 breath next turn' },
  rot: { n: 'Rot', x: .8, d: 'Strikes and halves healing next turn' }, drain: { n: 'Drain', x: 1.8, d: 'Strikes and heals' },
};
// ---------- atlas ----------
const MAPMOD = [
  ['Monsters have 40% more life', { mhp: 40 }, 14], ['Monsters deal 30% more damage', { mdmg: 30 }, 16], ['Monsters move faster', { msp: 1 }, 14], ['Monsters resist cinder', { r_fire: 35 }, 10], ['Monsters resist rime', { r_cold: 35 }, 10], ['Monsters resist storm', { r_light: 35 }, 10], ['Monsters resist murk', { r_void: 35 }, 10], ['Monsters have armour', { r_phys: 35 }, 10],
  ['Your resistances are lowered by 20%', { p_res: -20 }, 16], ['You draw 1 fewer card', { p_draw: -1 }, 20], ['Healing is halved', { p_heal: 50 }, 14], ['Monster hits also burn you', { mburn: 15 }, 12], ['More rare monsters', { rares: 60 }, 18], ['Larger packs', { pack: 25 }, 20], ['The boss is empowered', { boss: 40 }, 15], ['Monsters cannot be frozen', { nofrz: 1 }, 10], ['Ward does not recharge', { nowd: 1 }, 16],
];
const ATLASP = [
  { n: 'Rips', d: 'Currents that bring extra monsters in with them', nodes: [['Thin Places', 'Maps have +25% chance to hold a Rip', { rift: 25 }, 1], ['Do Not Swim', 'Rips hold 50% more monsters', { riftsize: 50 }, 2], ['Flotsam', 'Rip monsters drop 40% more', { riftq: 40 }, 2], ['Strong Current', 'Rips are certain, and there is a 40% chance of two', { rift: 75, rift2: 40 }, 3]] },
  { n: 'Sealed Holds', d: 'Guarded salvage', nodes: [['Old Locks', '+25% chance of a Sealed Hold', { vault: 25 }, 1], ['Deep Pockets', 'Sealed Holds carry 2 more items', { vaultn: 2 }, 2], ['Better Things', 'Sealed Hold items are rarer', { vaultr: 150 }, 2], ['Manifest', 'Sealed Holds always carry embers, +35% chance', { vault: 35, vaultc: 5 }, 3]] },
  { n: 'Rivals', d: 'Other salvors, armed', nodes: [['Not Alone', '+20% chance of a Rival', { rival: 20 }, 1], ['Well Dressed', 'Rivals drop an extra rare', { rivalr: 1 }, 2], ['Trophies', 'Rivals have +25% chance to drop a unique', { rivalu: 25 }, 2], ['Word Gets Round', '+40% chance of a Rival', { rival: 40 }, 3]] },
  { n: 'Shrines', d: 'Blessings for the map', nodes: [['Wayside', '+30% chance of a Shrine', { shrine: 30 }, 1], ['Devotion', 'Shrine effects are 50% stronger. Those that give breath or cards add 12% more damage', { shrinep: 50 }, 2], ['Answered', 'Second Wind needs 1 fewer kill', { haste: 1 }, 2], ['Pilgrimage', 'Shrines are certain, and there are two', { shrine: 70, shrine2: 100 }, 3]] },
  { n: 'Hunting', d: 'Denser, richer packs', nodes: [['Swollen Tide', '12% larger packs', { pack: 12 }, 1], ['Marked Prey', '30% more magic and rare monsters', { rares: 30 }, 2], ['Good Knives', '15% item quantity', { iiq: 15 }, 2], ['Spring Tide', '15% larger packs, 25% item rarity', { pack: 15, iir: 25 }, 3]] },
  { n: 'Bosses', d: 'Bigger prey', nodes: [['Spoils', 'Bosses drop 1 more rare', { bossn: 1 }, 1], ['Ember Hoard', 'Bosses drop 3 more embers', { bossc: 3 }, 2], ['Pick of the Wreck', 'Bosses have +12% chance to drop a unique', { bossu: 12 }, 2], ['Twice Drowned', 'Bosses have 25% more life and drop twice', { boss: 25, boss2: 1 }, 3]] },
];
// [name, text, modifiers, id of the painting to show]
const BOONS = [
  ['Whetstone', '30% more damage', { more_dmg: 30 }, 'reapersarc'], ['Dry Land', 'Heal fully, 20% more life', { more_life: 20 }, 'bastion'], ['Open Hand', 'Draw 1 more card each turn', { draw: 1 }, 'slipstream'], ['Big Lungs', '1 more breath', { mana: 1 }, 'undertow'],
  ['Powder Keg', '35% chance for kills to explode', { expC: 35 }, 'detonate'], ['Finders Keepers', '40% item quantity, 60% rarity', { iiq: 40, iir: 60 }, 'hex'], ['Fair Wind', 'Second Wind needs 2 fewer kills', { haste: 2 }, 'zeal'], ['Skin of Oak', '25% less damage taken', { more_taken: -25 }, 'ironskin'],
  ['Fanned Out', '1 more projectile and chain', { proj: 1, chain: 1 }, 'splitvolley'], ['Broad Strokes', '1 more area radius', { rad: 1 }, 'cindernova'], ['Bad Blood', '40% more damage over time', { more_dot: 40 }, 'plaguebloom'], ['Extra Hands', '2 more minions', { cap: 2, more_minion: 15 }, 'raisehusk'], ["Crow's Nest", '8% base critical chance', { critb: 8 }, 'glacierspike'],
];
const SHRINES = [['Shrine of Grudges', { more_dmg: 25 }], ['Shrine of Breath', { mana: 1 }], ['Shrine of Echoes', { draw: 1 }], ['Shrine of Keels', { more_taken: -25 }], ['Shrine of Powder', { expC: 25 }], ['Shrine of Flotsam', { iiq: 40 }]];


// ---------- one sentence for each place on the chart, in ATLAS order. Three arms, three people, one night ----------
const EPI = (() => {
  const hob = ['The sea went out one morning, further than anyone had seen, and the whole town walked down to look.', 'Hob Lantry was nine, and had been told to ring the bell if it came back.', 'He had never been trusted with anything before.', 'At noon the water was a white line a long way off, and Hob thought it was pretty.',
    'The miller waved up at him to ring for lunch.', 'He did not, because the bell was only for the sea.', 'By the time he was sure, the rope was wet and his hands were small.', 'He rang it eleven times, and the chapel took it for eleven o\'clock.',
    'Forty people set their watches.', 'The bellfounder knew the note was wrong, and ran, and got as far as here.', 'Hob went on ringing after the water reached the second landing.', 'He rang until the bell was full.',
    'Something took the rope from him then, quite gently, and went on ringing.', 'It is a good bell for calling people in.', 'Every one of them came.', 'If you hear it stop, that is him, listening for you.'];
  const ansa = ['Ansa Crewe kept the light for thirty years and was thanked twice.', 'Her wife, Isolde, fished the far banks and steered home by it.', 'The town council offered Ansa a fair price to put it out for one night.', 'A ship was expected, with a great deal of silver and no friends.',
    'It is a hundred and twelve steps up, and she had time to think on every one.', 'The ship came onto the rocks exactly where the council had hoped.', 'They had the silver ashore by dawn and the crew buried by lunch.', 'Nobody mentioned the second boat.',
    'It was small, and coming home early, and knew the way by heart.', 'Ansa lit the lamp again and has not let it go out since.', 'She asked the sea for Isolde back, and she asked it badly.', 'Give me everything you have taken, she said.',
    'The sea is very old, and takes people at their word.', 'It has been bringing things back to her ever since.', 'She looks at every face that comes up the beach.', 'The lamp is lit, the stairs are wet, and the chair is still warm.'];
  const pellow = ['Mr Pellow was the town clerk, and wrote down everything that came in by sea.', 'After the flood he carried on, because nobody had told him to stop.', 'He wrote down the drowned as they came back: name, trade, condition.', 'Condition was mostly the same.',
    'By winter he had eleven thousand and six names, and the parish had held eleven thousand and seven.', 'He checked it twice, being that sort of man.', 'One person had gone into the water and not been brought back.', 'He could find the house, the bed, and the coat on its hook, but not the name.',
    'The sea had lost somebody, and it was embarrassed.', 'It began to come further inland at night, the way you go back through a room.', 'It tried the drawers.', 'It tried the next town.',
    'Mr Pellow left the last line blank and walked out to ask who it was looking for.', 'It described you very well.', 'He wrote this in the margin in case you came: do not go under, it will be so pleased.', 'The page ends here, and so does the pencil.'];
  const E = []; for (let t = 0; t < 16; t++) E.push(hob[t], ansa[t], pellow[t]);
  return [...E, 'Vael has the bell rope now, and has never once asked what it is for.', 'Isolde has been at the door this whole time, and nobody taught the drowned to knock.', 'They burned the ledger to keep it from the sea, and the fire followed it down and is still reading.', 'It never wanted the town; it was only looking for you, and it has left your side of the bed exactly as it was.'];
})();
const FATHOMS = ['It goes down further than it did yesterday.', 'Somebody has left a coat here, folded.', 'There are stairs. There should not be stairs.', 'You can still hear the bell, but from above.', 'The mud has been swept.', 'Your name is on the door, spelled correctly.', 'Something down here is humming the tune you hum.', 'The lamp was lit for you. It has been lit for some time.'];

if (typeof module !== 'undefined') module.exports = { STAT, TYPES, TYPE_NAME, FAMILY, NAMES, RIVALS, FALLS, LASTS, EPI, FATHOMS, SKILLS, RITES, AURAS, SUPPORTS, CLASSES, ASC, SECT, TREE, SLOTS, KIND, BASES, AFFIX, AFX, TIER_F, TIER_L, UNIQ, CUR, CORRUPT, MON, MMOD, BIOMES, MAPNAMES, BOSSES, MOVES, MAPMOD, ATLASP, BOONS, SHRINES };
