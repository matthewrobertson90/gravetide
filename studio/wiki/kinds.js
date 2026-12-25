'use strict';
// GRAVETIDE encyclopaedia - every kind of page: its name, the group it stands in, what a list of it filters and sorts by, and how the list is drawn (tiles: a picture and a name, rows: a line of text each).
// facets: [key, label, order]. sorts: [key, label, 1 up or -1 down]; the game's own order always comes first.
const TIER = ['tier', 'Tier'], FAMS = ['Iron', 'Cinder', 'Rime', 'Storm', 'Murk'], CLS = ['cls', 'Class', ['Wrecklight', 'Steeplejack', 'Tallyman', 'Smuggler', 'Wakekeeper', 'Anybody']];
const K = {
  class: { one: 'Class', many: 'Classes', g: 'play', view: 'tall', d: 'Five ways to fight. Each has one rule nobody else has.' },
  asc: { one: 'Ascendancy', many: 'Ascendancies', g: 'play', view: 'rows', d: 'Two paths a class, chosen after your first win at tier 4.', facets: [CLS] },
  skill: { one: 'Skill', many: 'Skills', g: 'play', view: 'tiles', d: 'The cards that hit. You carry two.', facets: [CLS, ['fam', 'Family', FAMS], ['tag', 'Tag'], ['cost', 'Breath']] },
  rite: { one: 'Rite', many: 'Rites', g: 'play', view: 'tiles', d: 'A card that helps instead of hitting. You carry one.', facets: [CLS, ['cost', 'Breath']] },
  vow: { one: 'Vow', many: 'Vows', g: 'play', view: 'tiles', d: 'Always on, for one breath each turn.', facets: [CLS] },
  support: { one: 'Support', many: 'Supports', g: 'play', view: 'tiles', d: 'Gems that sit under a skill and change it.', facets: [['fits', 'Fits']], sorts: [['fit', 'Fits most skills', -1]] },
  knack: { one: 'Knack', many: 'Knacks', g: 'play', view: 'tiles', d: 'When this happens, do that. They set each other off.', facets: [['fam', 'Engine'], ['on', 'Set off by'], CLS] },
  crew: { one: 'Crew', many: 'Crew', g: 'play', view: 'tiles', d: 'Cards that put a person next to you.', facets: [CLS, ['cost', 'Breath']], sorts: [['pct', 'Hardest strike', -1], ['blows', 'Stands most blows', -1]] },
  rule: { one: 'Rule', many: 'Rules and statuses', g: 'play', view: 'rows', d: 'What every word in the game means, and everything that touches it.', facets: [['group', 'About', ['Statuses', 'Families and pay-offs', 'What makes a hit bigger', 'What keeps you alive', 'A turn in a fight', 'Your own people', 'Class rules', 'What monsters do to you', 'Loot', 'Growing', 'The sea']]] },
  payoff: { one: 'Pay-off', many: 'Pay-offs', g: 'play', view: 'rows', d: 'One family sets a monster up, the next pays it off.' },
  unique: { one: 'Named item', many: 'Named items', g: 'items', view: 'tiles', d: 'One rule that no Found item can have, and numbers that roll.', facets: [CLS, ['slot', 'Slot'], ['fam', 'Helps']], sorts: [['il', 'Lowest item level', 1], ['n', 'Name', 1]] },
  kept: { one: 'Kept', many: 'The nine Kept', g: 'items', view: 'tiles', d: 'There are nine. Each rewrites how a build works.', facets: [['slot', 'Slot']] },
  base: { one: 'Base item', many: 'Base items', g: 'items', view: 'tiles', d: 'What a thing is before its lines are rolled.', facets: [['slot', 'Slot']], sorts: [['wd', 'Weapon strength', -1]] },
  mod: { one: 'Modifier', many: 'Modifiers', g: 'items', view: 'rows', d: 'Every line a Found item can roll, in all its tiers.', facets: [['slot', 'Slot'], ['role', 'What it is for'], ['kind', 'Kind'], ['side', 'Side'], ['about', 'About'], CLS], sorts: [['w', 'Most common', -1], ['n', 'Name', 1]] },
  ink: { one: 'Ink', many: 'Inks', g: 'items', view: 'tiles', d: 'Set on one copy of a card. Four grades of each.', facets: [], sorts: [['w', 'Most common', -1]] },
  mark: { one: 'Mark', many: 'Marks', g: 'items', view: 'rows', d: 'Where the sea kept a thing decides what it can become.' },
  ember: { one: 'Ember', many: 'Embers', g: 'items', view: 'tiles', d: 'What you change items with.', sorts: [['w', 'Most common', -1]] },
  thing: { one: 'Thing', many: 'Keys, salt and glass', g: 'items', view: 'tiles', d: 'What else you bring home.' },
  stone: { one: 'Stone', many: 'Tree stones', g: 'tree', view: 'rows', d: 'Every stone on the passive tree.', facets: [['type', 'Size', ['Keystone', 'Notable', 'Jewel socket', 'Small']], ['sect', 'District'], ['about', 'About']], sorts: [['n', 'Name', 1]] },
  cluster: { one: 'Cluster', many: 'Clusters', g: 'tree', view: 'rows', d: 'A ring of stones round one or two notables.', facets: [['sect', 'District'], ['moor', 'Mooring']], sorts: [['n', 'Name', 1]] },
  district: { one: 'District', many: 'Districts', g: 'tree', view: 'rows', d: 'The parts of the drowned town the tree is drawn on.' },
  mooring: { one: 'Mooring', many: 'Moorings', g: 'tree', view: 'rows', d: 'Finish a cluster, tie up, choose one of four.' },
  monster: { one: 'Monster', many: 'Monsters', g: 'foes', view: 'tiles', d: 'Who sleeps on the shore, and how each one swings.', facets: [['bio', 'Lives in'], ['strike', 'Strikes'], ['t', 'First tier']], sorts: [['hp', 'Most life', -1], ['dmg', 'Hardest blow', -1]] },
  boss: { one: 'Boss', many: 'Bosses', g: 'foes', view: 'tall', d: 'Who waits at the far end.', facets: [['kind', 'Kind'], ['fam', 'Family', FAMS]] },
  move: { one: 'Boss move', many: 'Boss moves', g: 'foes', view: 'rows', d: 'Each marks its own shape before it lands.', facets: [['kind', 'Kind']], sorts: [['x', 'Hardest', -1]] },
  rival: { one: 'Rival', many: 'Rivals', g: 'foes', view: 'tall', d: 'Six people after the same things as you, wearing them.' },
  trait: { one: 'Trait', many: 'Monster traits', g: 'foes', view: 'rows', d: 'Fine monsters have one, rare ones two or more.' },
  formation: { one: 'Formation', many: 'Formations', g: 'foes', view: 'rows', d: 'About half of all packs stand in one of these.', facets: [['bio', 'Place'], ['t', 'First tier']] },
  biome: { one: 'Kind of shore', many: 'Kinds of shore', g: 'sea', view: 'tall', d: 'Six kinds of place, each with its own ground and its own people.' },
  place: { one: 'Place', many: 'Places', g: 'sea', view: 'rows', d: 'Every place on the sea chart, and what is worth going there for.', facets: [['bio', 'Kind of shore'], ['boss', 'Boss'], TIER], sorts: [['tier', 'Tier', 1], ['n', 'Name', 1]] },
  ground: { one: 'Ground', many: 'Ground', g: 'sea', view: 'rows', d: 'What lies on the squares, and what it does to whoever stands there.' },
  event: { one: 'Happening', many: 'Happenings', g: 'sea', view: 'rows', d: 'What a map can hold besides packs. Each is the best place to find something.' },
  aim: { one: 'Chart aim', many: 'Chart aims', g: 'sea', view: 'rows', d: 'About one chart in three asks for something other than the boss.' },
  danger: { one: 'Chart danger', many: 'Chart dangers', g: 'sea', view: 'rows', d: 'Each one makes the map harder and pays you for it.', facets: [['weight', 'Weight', ['Light', 'Medium', 'Heavy']], ['pays', 'Pays in']], sorts: [['w', 'Most common', -1]] },
  lure: { one: 'Lure', many: 'Lures', g: 'sea', view: 'tiles', d: 'Set on a chart, used up, and it adds something to the map.', facets: [['grade', 'Grade', ['Tin', 'Silver', 'Gold']], ['kind', 'Brings']] },
  letter: { one: 'Letter', many: 'Letters', g: 'sea', view: 'tiles', wide: 1, d: 'Hand in a full set and the thing its writer lost comes back.', facets: [['gives', 'Brings back'], ['bio', 'Found in']], sorts: [['min', 'Lowest tier', 1], ['need', 'Smallest set', 1], ['w', 'Rarest', 1]] },
  sounding: { one: 'Sounding', many: 'Soundings', g: 'sea', view: 'rows', d: 'Passives for your charts, not for you.', facets: [['type', 'Size', ['Keystone', 'Notable', 'Small']], ['group', 'About']] },
  blessing: { one: 'Blessing', many: 'Blessings', g: 'sea', view: 'tiles', d: 'Choose one of three, half way through a map.' },
  shrine: { one: 'Shrine', many: 'Shrines', g: 'sea', view: 'rows', d: 'A gift until the map ends.' },
  shore: { one: 'Open shore', many: 'Open shores', g: 'sea', view: 'tall', d: 'Lasting places that loop, with crowds to let a build loose on.' },
  mission: { one: 'Mission', many: 'Missions', g: 'sea', view: 'rows', d: 'Two or three steps that cross between the shore and a chart.' },
};
module.exports = K;
// how the contents are set out
Object.defineProperty(K, 'GROUPS', { enumerable: false, value: [
  ['play', 'Playing', 'What you do on your turn', ['class', 'asc', 'skill', 'support', 'rite', 'vow', 'knack', 'crew', 'rule', 'payoff']],
  ['items', 'Items', 'What you wear and what you do to it', ['unique', 'kept', 'base', 'mod', 'ink', 'ember', 'mark', 'thing']],
  ['tree', 'The passive tree', 'Where your points go', ['stone', 'cluster', 'district', 'mooring']],
  ['foes', 'Who you fight', 'How they swing and what they carry', ['monster', 'boss', 'move', 'rival', 'trait', 'formation']],
  ['sea', 'The sea', 'Where you go and what you bring', ['place', 'biome', 'ground', 'event', 'aim', 'danger', 'lure', 'letter', 'sounding', 'blessing', 'shrine', 'shore', 'mission']],
] });
// pictures only the guides and the contents use
Object.defineProperty(K, 'EXTRA', { enumerable: false, value: ['item/b20', 'item/b17', 'item/axe', 'mon/r_widow', 'mon/h_pyre'] });
// pictures that are also kept large: [folder, size]
Object.defineProperty(K, 'HEROES', { enumerable: false, value: [['mon/b_', 720], ['mon/r_', 560], ['mon/h_', 560], ['ui/portrait_', 512], ['bio/', 1100], ['harbour/seachart', 1400], ['ui/deep', 1100]] });
