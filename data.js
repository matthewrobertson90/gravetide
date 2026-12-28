'use strict';
// GRAVETIDE - names, places and words: classes, monsters, bosses, the chart's places and their story. No rules in here: a fight is made of fight_data.js, a character of build10.js.

// ---------- the five classes: name, colour, one line, and what is theirs alone. Their cards are in fight_data.js ----------
const CLASSES = {
  reaver: { n: 'Tallyman', sec: 6, col: '#e8505b', d: 'Stands his ground, throws monsters about, and collects what they owe.', sig: { n: 'Guard, Bleed and shoves', d: 'Guard is where you stand: half of it stays each turn, and none of it comes along when you walk. Bleed costs a monster for every square it moves, and you are the one who moves it.' } },
  pyre: { n: 'Wrecklight', sec: 0, col: '#ff7a45', d: 'Sets the ground on fire, then shows them a light on the far side of it.', sig: { n: 'Fire and false lights', d: 'Fire stays on the ground for two turns and Burn grows every turn. A light brings them through it.' } },
  storm: { n: 'Steeplejack', sec: 1, col: '#ffe066', d: 'Counts his cards. The third in a turn brings Thunder down.', sig: { n: 'Thunder', d: 'The third card you play in a turn brings Thunder down on every Shocked monster, and on all who stand next to one of your rods.' } },
  stalker: { n: 'Smuggler', sec: 7, col: '#9be36b', d: 'Gets behind them while they look at somebody else. Poison does the rest.', sig: { n: 'Behind their backs', d: 'From behind, every hit lands double. Decoys draw them off, and your cheap cards keep you moving.' } },
  binder: { n: 'Wakekeeper', sec: 4, col: '#c8b6ff', d: 'Hires nobody. Up to three of the dead get up and stand with you.', sig: { n: 'The dead', d: 'Up to three of your dead stand where they got up. You see what each will do before you end the turn, and you may give one of them an order. One who stands on a hatch when somebody is due stays on it, and can hold it for two turns.' } },
};
// what the parts of a fight are called when a colour stands for them
const TYPES = ['phys', 'fire', 'cold', 'light', 'void'], TYPE_NAME = { phys: 'Iron', fire: 'Cinder', cold: 'Rime', light: 'Storm', void: 'Murk' };
// who gets up when a Wakekeeper calls
const NAMES = ['Old Tam', 'Widow Pell', 'Small Agnes', 'The Purser', 'Cook', 'Jonah Smith', 'Left-Hand Jory', 'Mrs Tregear', 'The Curate', 'Deaf Marrow', 'Uncle Fen', 'Bosun', 'Tall Hester', 'Young Tam', 'Quiet Ruan', 'Mother Oar', 'Penny Loomis', 'The Lodger', 'Half-Day Dunn', 'Cousin Isaac', 'Gannet', 'The Piano Teacher', 'Wick', 'Saturday Ned', 'Ada Brine', 'Ferryman Coll', 'The Vet', 'Long Morwenna', 'Tib', 'Two-Coats', 'Robin Vance', 'Sexton Vane', 'Nan', 'Rose Harker', 'Pilchard', 'Constable Rudd', 'Barmaid Jess', 'Mr Askew', 'Martha Askew', 'Edwin Ware'];
const CUR = { flux: { n: 'Flux Ember', c: '#7fdcff' }, graft: { n: 'Graft Ember', c: '#9be36b' }, zenith: { n: 'Rising Ember', c: '#ff9ad5' }, hollow: { n: 'Drowned Ember', c: '#b57bff' } }; // what each does: GEAR.EMBER (build10.js)

// ---------- monsters: names and pictures. What they do is in FOES (fight_data.js) ----------
const MON = {
  husk: { n: 'Husk' }, hound: { n: 'Tidehound' }, skitter: { n: 'Skitter' },
  archer: { n: 'Drowned Archer' }, acolyte: { n: 'Drowned Deacon' }, brute: { n: 'Barnacle Brute' },
  wisp: { n: 'Lost Keeper' }, crab: { n: 'Shellback' }, bloater: { n: 'Bloater' },
  potter: { n: 'Potman', pl: 'Potmen', t: 2 }, eels: { n: 'Eel Knot', t: 2 }, stoker: { n: 'Stoker', t: 2 },
  lamplighter: { n: 'Lamplighter', t: 3 }, chorister: { n: 'Chorister', t: 3 }, bearer: { n: 'Pallbearer', t: 4 },
  netter: { n: 'Net Maker', t: 3 }, leech: { n: 'Sick Nurse', t: 4 }, whaler: { n: 'Harpooner', t: 4 },
  r_ferryman: { n: 'Coll Braddock', t: 99 }, r_widow: { n: 'Dorcas Vine', t: 99 }, r_diver: { n: 'Silas Oake', t: 99 }, r_twins: { n: 'The Misses Tarn', t: 99 }, r_magistrate: { n: 'Magistrate Quill', t: 99 }, r_boy: { n: 'Wilf', t: 99 },
  cart: { n: 'Bone Cart', t: 3 }, ray: { n: 'Glass Ray', t: 4 }, buoy: { n: 'Buoy Maid', t: 5 },
};
const MMOD = {
  swift: { n: 'Swift', c: '#9be36b' }, stone: { n: 'Stoneclad', c: '#9fb4c0' }, savage: { n: 'Savage', c: '#e8505b' }, split: { n: 'Splitting', c: '#c8b6ff' },
  mend: { n: 'Mending', c: '#7fd6a0' }, burst: { n: 'Bursting', c: '#ff7a45' }, veil: { n: 'Veiled', c: '#b57bff' }, warded: { n: 'Warded', c: '#7fdcff' },
};
// ---------- places ----------
const BIOMES = [
  { n: 'Saltmarsh', sky: ['#1d5a5c', '#7fb59b'], far: '#2c6f69', mid: '#174a4a', gnd: ['#2f5b4c', '#143430'], ty: 'cold', mon: ['husk', 'skitter', 'archer', 'crab'], more: ['potter', 'eels'] },
  { n: 'Cinder Coast', sky: ['#5a1f2a', '#e2764a'], far: '#7c2f33', mid: '#43181f', gnd: ['#63322a', '#2b1216'], ty: 'fire', mon: ['husk', 'hound', 'bloater', 'wisp'], more: ['stoker', 'lamplighter'] },
  { n: 'Sunken Nave', sky: ['#1c3566', '#6f9ec9'], far: '#294c80', mid: '#152a52', gnd: ['#2e4668', '#121f3a'], ty: 'light', mon: ['acolyte', 'husk', 'brute', 'wisp'], more: ['lamplighter', 'chorister', 'bearer'] },
  { n: 'Blightwood', sky: ['#3a2158', '#a4709f'], far: '#4d2f6e', mid: '#2a1740', gnd: ['#453255', '#1d1230'], ty: 'void', mon: ['skitter', 'bloater', 'hound', 'acolyte'], more: ['bearer', 'netter', 'leech'] },
  { n: 'Whalebone Flats', sky: ['#7b5b4a', '#ecd2a2'], far: '#a07f62', mid: '#5e4438', gnd: ['#8c7053', '#3d2c26'], ty: 'phys', mon: ['brute', 'crab', 'archer', 'hound'], more: ['whaler', 'cart'] },
  { n: 'Glass Reef', sky: ['#0f4a6b', '#7fe0dc'], far: '#1c6d86', mid: '#0c3750', gnd: ['#1f6474', '#0b2b3c'], ty: 'cold', mon: ['crab', 'skitter', 'wisp', 'archer'], more: ['eels', 'ray', 'buoy'] },
];
const MAPNAMES = ['Low Tide', 'Reedbank', 'Tar Pier', 'Broken Weir', 'Smokehouse', 'Eel Market', "Fisher's Rest", 'Black Sluice', 'Ropewalk', 'Bell Shoal', 'Kelp Vaults', 'Ashfall Cove', 'Drowned Mill', 'Candle Stair', 'Wormwood', 'Pale Orchard', 'Shipgrave', 'Coral Court', 'Lantern Row', 'Rust Harbour', 'Leviathan Rib', 'Salt Chapel', 'Mirror Pools', 'Hanging Nets', 'Cinder Lock', 'Widow Cliffs', 'The Undercroft', "Bellfounder's Yard", 'Bone Causeway', 'Rotting Fleet', 'Sulphur Steps', 'Deep Cistern', 'Moth Hall', 'Deaf Steeple', 'Whisper Trench', 'Red Shallows', "Sexton's Mere", 'Glass Garden', 'The Long Fall', 'Abbey of Tides', 'Furnace Reach', 'Silent Arcade', 'The Full Pews', 'Violet Mire', "Clerk's Drop", 'Sunless Bay', 'Last Lighthouse', 'Edge of the Map'];
// say: when he sees you, at half life, at the end. art is his picture and his id in BOSS (fight_data.js)
const BOSSES = [
  { n: 'Old Barnabas', art: 'b_crab', ty: 'phys', d: 'A crab that lives in a wrecked ship', say: ['Get off my deck.', 'Mind the paintwork.', 'Let somebody else have the shell.'] },
  { n: 'The Kilnwife', art: 'b_witch', ty: 'fire', d: "She baked the town's bread", say: ['Wipe your feet.', "You're letting the heat out.", "The bread's not done."] },
  { n: 'Saint Undertow', art: 'b_saint', ty: 'cold', d: 'Patron of the drowned chapel', say: ['Kneel.', 'I blessed your boats. All of them.', 'Let me lie down now.'] },
  { n: 'Mother Mildew', art: 'b_moth', ty: 'void', d: 'She nursed at the sick house', say: ['You look tired, love. Lie down.', "Don't pick at it.", 'Who will sit with them now?'] },
  { n: 'The Bellringer', art: 'b_brute', ty: 'light', d: 'He left a boy in the tower to watch the tide', say: ['I was only gone an hour.', 'The boy was up there.', 'Tell him he did it right.'] },
  { n: 'Vael, the Lamprey King', art: 'b_worm', ty: 'phys', d: 'Guardian of the first gate. Ate the king and kept the crown', g: 1, say: ['I ate the last king. The crown is mine.', 'I have room for you.', 'Take the rope, then.'] },
  { n: 'Isolde Without Shore', art: 'b_isolde', ty: 'cold', d: 'Guardian of the second gate. Still trying to get home', g: 1, say: ['Is the light on?', 'She said she would leave it on.', 'Oh. There it is.'] },
  { n: 'The Furnace Below', art: 'b_furnace', ty: 'fire', d: "Guardian of the third gate. It is burning the clerk's book", g: 1, say: ['Pellow, Arthur. Town clerk.', 'Next page. Next page.', 'This one will not burn.'] },
  { n: 'The Gravetide', art: 'b_tide', ty: 'void', d: 'The tide that took the town', g: 2, say: ['There you are.', 'You have been gone too long.', 'Go home, then.'] },
];
// what each of them was wearing when the sea took them, by name. A Named item from a boss is usually one of his own
[
  ['The Shut Door', 'Pallbearer', 'Flensing Hook', 'Room for More', 'Undertow Loop', 'Threefold Knot'],
  ['One Match', 'Warm Feet', 'Compound Interest', 'Red Ledger', 'The Unlit Lantern', 'Kindling Saint'],
  ['Handshake from Below', 'The Looking Pool', 'Slow River', 'What She Said', 'Hold Still', 'Stillstep'],
  ['Only a Scratch', 'Murkwater Knife', 'Hands of the Kelpmother', 'Mourning Tide', 'Kennel Heart', 'Not Out'],
  ['The Last Spark', 'The Third Bell', "Gull's Eye", 'Band of the Second Tide', 'The Weeping Eel', 'Sea Wall Seal'],
  ["King's Bad Luck", 'The Splintered King', 'Bloodglass Plate', 'Eelskin Coat', 'Needle and Thread', 'Home by Supper'],
  ['Lone Oar', "Mourner's Veil", "Widow's Reel", 'Emptied Vessel', 'Wake Runners', 'The Hollow Pearl'],
  ['Drowned Sun', 'The Sea Went Around', 'Crowd of One', 'Final Argument', "Choirmaster's Baton", "Dead Man's Dice"],
  ['Two Shores', 'Said Twice', 'A Held Breath', 'Second Hand', 'Coin for the Eyes', 'Uncounted Quiver'],
].forEach((L, i) => BOSSES[i].u = L);
// Saves and the Collection know a boss by its number. 9 is the Harbourmaster's
const HARBOURMASTER = { n: 'The Harbourmaster', art: 'b_harbour', ty: 'phys', u: ['Coat of Several', 'Said Twice', 'A Held Breath', 'The Hollow Pearl'], g: 2, tier: 22, d: 'He runs the harbour, and he will not close it', say: ['You are overdue.', 'I have you down as lost.', 'Then who will see to the gates?'], ep: 'He has signed in every tide for forty-one years, and has not been home since the flood.', place: "The Harbourmaster's Office", bio: 5 };
BOSSES[9] = HARBOURMASTER;
[
  { n: 'The Town Council', art: 'b_council', ty: 'light', t: 5, d: 'They paid Ansa Crewe to put out the light', say: ['The meeting is in session.', 'Let the minutes show we objected.', 'All those in favour?'], u: ['Red Ledger', 'Compound Interest', 'Sea Wall Seal', 'What She Said', 'Coin for the Eyes', 'Band of the Second Tide'] },
  { n: 'The Dredger', art: 'b_dredge', ty: 'phys', t: 4, d: 'It was hired to clear the harbour and never told to stop', say: ['Mind your feet.', 'There is more down there.', 'Switch it off, would you?'], u: ['Flensing Hook', 'Room for More', 'Threefold Knot', 'The Weeping Eel', 'Not Out', "Gravedigger's Due"] },
  { n: 'The Mill Wheel', art: 'b_wheel', ty: 'phys', t: 6, d: 'Josiah Grist ran the mill, and five men went in after him', side: 1, say: ['Stand clear of the wheel.', 'It will not stop. We tried.', 'Is it quiet now?'], u: ['Wake Runners', 'Slow River', 'Second Hand', 'Warm Feet', "Dead Man's Dice", 'Only a Scratch'] },
].forEach((B, i) => BOSSES[10 + i] = B);
// when you fall. There is one life to a map
const FALLS = ['Dot winds you in.', 'The map is lost. You keep what you picked up.', 'Dot has you. The map is lost.'];
// a Named thing's last owner: {n} is one of NAMES
const LASTS = ['Last held by {n}.', 'Found on {n}, near the old ferry steps.', '{n} won it at cards.', '{n} was buried with it.', 'Pawned by {n} the week before the flood.', 'The initials of {n} are scratched on the back.', '{n} had it on when the water came.', 'Washed up with {n} at the north end of the beach.', 'Lent to {n}, and never given back.', '{n} kept it under the bed for years.'];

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

if (typeof module !== 'undefined') module.exports = { CLASSES, TYPES, TYPE_NAME, NAMES, CUR, MON, MMOD, BIOMES, MAPNAMES, BOSSES, HARBOURMASTER, FALLS, LASTS, EPI, FATHOMS };
