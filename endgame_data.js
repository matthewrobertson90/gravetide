'use strict';
// GRAVETIDE - what the harbour deals in: lures, dangers, letters, Soundings, prices and its words. Loads after build10.js (it asks GEAR which Named items there are) and before endgame.js.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'), require('./run10.js'), require('./engine.js'));

// ================= lures. One is used up on the next map. fx: see FXTEXT ==================
const LURES = [
  ['post', 'Dry Stamp', 'Twice as many letters.', { letters: 100 }], ['chart', 'Pencil Stub', 'Twice as many charts.', { charts: 100 }], ['chandler', 'Candle End', 'An ember is twice as likely.', { embers: 100 }],
  ['magpie', 'Bright Button', 'A Named item is three times as likely.', { odd: 200 }], ['crown', 'Dented Crown', 'There is sure to be something to wear.', { bosssure: 1 }],
  ['hold', 'Bent Key', 'The way forks, and a chest stands on the hard side.', { forksure: 1 }], ['gem', 'Sea Glass', 'You choose a rig when you win.', { rig: 1 }],
].map(([kind, n, d, fx], i) => ({ i, id: kind + '1', kind, n, d, fx, w: kind === 'magpie' || kind === 'crown' ? 6 : 10 }));
const LURE = Object.fromEntries(LURES.map(l => [l.id, l]));
// "3 Dry Stamps"
const MANY_NO = /(Wool|Wax|Glass|Dividers|Earring|Rust|Lead)$/, manyOf = (n, s) => n === 1 ? s : MANY_NO.test(s) ? `${s} x${n}` : `${n} ${s.replace(/^The /, '').replace(/^(.*?)( of .*)?$/, (_, a, b) => a + (/(s|x|ch|sh)$/.test(a) ? 'es' : 's') + (b || ''))}`;

// ================= dangers on a chart. Eight for now: each changes how you fight ==================
// s: how many tiers harder it makes the map, measured with a careful bot (studio/ten/tools/dangers.js). w: how often it is rolled. lvl: from which tier. rule: a rule on you (RULES). Without one it is read by name in fight.js or shore10.js
// each also pays, by how much harder it is: 12% more salt for every half tier, a better chance that the boss carries something and that an ember lies there, and Named items a tenth likelier
const CHARTMODS = [
  { id: 'strong', n: 'Worked Up', t: 'They wake with Might', s: .5, w: 10, lvl: 1 },
  { id: 'early', n: 'Good Ears', t: `The Din is full at ${T10.din.soon}, not at ${T10.din.full}, and it is heard on every tier`, s: .5, w: 10, lvl: 1 },
  { id: 'numb', n: 'Numb Fingers', t: 'You draw a card less each turn, and begin each fight with a little Guard', s: .25, w: 8, lvl: 1, rule: 'd_numb' },
  { id: 'second', n: 'No Queue', t: 'More of them come behind every company', s: .5, w: 8, lvl: 3 },
  { id: 'wet', n: 'Wet Ground', t: 'No Guard stays overnight. Guard cards give a quarter more', s: .25, w: 8, lvl: 1, rule: 'd_wet' },
  { id: 'light', n: 'Light Sleepers', t: 'They are awake as soon as you see them', s: .25, w: 10, lvl: 1 },
  { id: 'quick', n: 'In a Hurry', t: 'They walk a square further', s: .75, w: 10, lvl: 1 },
  { id: 'gas', n: 'Bad Gas', t: 'Everyone but the boss bursts when they fall, and hurts you most', s: .5, w: 7, lvl: 3 },
  { id: 'hide', n: 'Thick Hide', t: 'From the front you hit a third softer. From behind, three times as hard, not twice', s: .25, w: 8, lvl: 3 },
  { id: 'guards', n: 'Bodyguards', t: 'The captain of a company takes half while somebody stands next to him', s: .25, w: 8, lvl: 3 },
  { id: 'mend', n: 'Quick Healers', t: 'Whoever you leave alone for a turn heals a quarter of his life', s: .25, w: 8, lvl: 4 },
  { id: 'crust', n: 'Barnacled', t: 'They begin a fight with Guard. It is gone when they walk or are moved', s: .25, w: 8, lvl: 2 },
  { id: 'cuts', n: 'Open Wounds', t: 'Whatever gets through your Guard also leaves Bleed', s: .75, w: 8, lvl: 4 },
  { id: 'hot', n: 'Hot Hands', t: 'Their blows leave the square burning for a turn', s: .5, w: 8, lvl: 5 },
  { id: 'thin', n: 'Thin Coat', t: 'You begin every fight Exposed for 2 turns', s: .5, w: 8, lvl: 3, rule: 'd_thin' },
  { id: 'boots', n: 'Rubber Boots', t: 'Nobody can be shoved or dragged more than one square', s: .25, w: 7, lvl: 4 },
  { id: 'still', n: 'Dead Calm', t: 'No square is free, not even before your first card. The first turn of a fight you have 1 breath more', s: .5, w: 7, lvl: 5, rule: 'd_still' },
  { id: 'proof', n: 'Strong Stomach', t: 'Burn, Poison and Bleed on them fall by half each turn', s: .25, w: 6, lvl: 5 },
  { id: 'once', n: 'Butterfingers', t: 'You cannot play the same card twice in a turn', s: .25, w: 7, lvl: 6, rule: 'd_once' },
  { id: 'full', n: 'Full House', t: 'One more in every company', s: .25, w: 8, lvl: 4 },
].map((m, i) => ({ i, ...m })), CHARTMOD = Object.fromEntries(CHARTMODS.map(m => [m.id, m]));
const CHARTRULES = { mods: { 1: [1, 1], 2: [2, 3] }, pay: 12 }; // how many dangers a Choppy and a Rough chart have; percent more salt for each half tier

// ================= salt: what things cost, in maps' pay at the highest tier you have won (GEAR.salt) ==================
const PRICE = { item: 5, rig: 4, chart: 1.2, lure: 1.5, letter: 2.5, cur: { flux: 1.5, graft: 3, zenith: 4, hollow: 4 }, roll: .5, sell: .25 };
// to hire somebody, by the level they ask for. The first is free
const HIREPAY = { 3: 40, 8: 120, 14: 260 };
const MARKET = { restock: 5, stalls: [{ k: 'item', n: 2, who: 'The Lost Property Man' }, { k: 'rig', n: 2, who: 'Marsh, rigging' }, { k: 'chart', n: 2, who: 'Rudd, charts' }, { k: 'cur', n: 2, who: 'Wick, embers' }, { k: 'lure', n: 2, who: 'Mrs Finn, bait' }, { k: 'letter', n: 1, who: 'The Night Postman' }],
  say: ['No credit, sorry.', 'That came in this morning.', 'Weigh it yourself if you like.', 'Mind the step, it is wet.', 'I knew the man who owned that one.'] };
const INVITE = { need: 12, pct: 3, minTier: 16, n: 'Invitation', d: 'Opens the way to the Harbourmaster, once.', t: 'The Harbourmaster asks you to call at his office.' }; // the first after Rough marks on so many places, then percent from any boss at tier 16
const KEPTLINE = ['You have found one of the nine Kept.', 'There are only nine of these.', 'Keep this one somewhere safe.'];

// ================= letters ==================
// need: how many make a set. src: the places that have them. min: lowest tier. w: how common (10 common, .3 for the nine that bring back a Kept)
// rw.k: named {us: numbers in GEAR.NAMED, one of them}; found {slot}; cur {id, n}; lures {id, n}; rig {n}; key {id}: 'seals' is one of each gate's; kept {i}. A Named item the game does not have yet is paid in rigs until it does
const N_OF = n => Object.values(GEAR.NAMED).find(u => u.n === n)?.i, R_ = { f: (...a) => { const us = a.map(N_OF).filter(i => i != null); return us.length ? { k: 'named', us } : { k: 'rig', n: 2 }; }, u: n => R_.f(n), m: slot => ({ k: 'found', slot }), e: (id, n) => ({ k: 'cur', id, n }), l: (id, n) => ({ k: 'lures', id, n }), g: n => ({ k: 'rig', n }), y: id => ({ k: 'key', id }), k: i => ({ k: 'kept', i }) };
const rewardText = r => ({ named: () => r.us.length > 1 ? `One of ${r.us.map(u => GEAR.NAMED[u].n).join(' or ')}` : GEAR.NAMED[r.us[0]].n, found: () => `${/^(gloves|boots)$/.test(r.slot) ? 'Found' : 'A Found'} ${GEAR.SLOT[r.slot]?.[0].toLowerCase() || r.slot} that changes one of your cards`, cur: () => `${r.n} ${CUR[r.id].n}${r.n > 1 ? 's' : ''}`, lures: () => manyOf(r.n, LURE[r.id].n), rig: () => `${r.n} rigs that fit your cards`, key: () => 'One Seal from each gate', kept: () => `${GEAR.KEPT_[r.i].n}, one of the Kept` }[r.k]());
const LETTERS = [
  // [writer, lost, need, places, min tier, weight, reward, text]
  // [writer, lost, need, source, min tier, weight, reward, text, picture]
  ['Mrs Lantry', 'a hot supper', 3, ['m0', 'm3'], 1, 10, R_.u('Home by Supper'), 'Hob has not come home for his supper. He is nine, in a brown coat. I have kept the plate warm.'],
  ['Peg Marrable, tar boiler', 'a box of matches', 3, ['m2', 'm4'], 1, 10, R_.u('One Match'), 'My mother gave me the box. There was one good match left in it, and I need it to light the boiler.'],
  ['Josiah Grist, miller', 'a pair of waders', 4, ['m3', 'm12'], 1, 10, R_.u('Wake Runners'), "I left them by the wheel when the water came. They were my father's, and they still fit me."],
  ['Ned Fallow, smokehouse', 'a meat hook', 4, ['m4', 'm11'], 1, 10, R_.f('Flensing Hook', 'The Third Bell'), 'It hung by the door with a ham on it. You can keep the ham, but my grandfather made the hook.'],
  ['Jem Slipper, eel seller', 'a bucket of eels', 4, ['m5', 'm1'], 1, 10, R_.u('Only a Scratch'), 'My brother put his hand in and it has not healed. The doctor says she needs to see one of the eels.'],
  ['Bess Tarrant, landlady', 'the good brandy', 3, ['m6', 'm0'], 1, 10, R_.u('Room for More'), 'It is on the shelf behind the bar mirror. I was saving it for the day my sister came home.'],
  ['Abel Cross, sluice keeper', 'the sluice key', 5, ['m7', 'm1'], 3, 5, R_.l('hold1', 3), 'There is only one key, and I gave it to the last man out. I would like to know that he got clear.'],
  ['Hannah Twist, rope maker', 'forty fathoms of rope', 5, ['m8', 'm23'], 4, 5, R_.u('Threefold Knot'), 'My two sisters had the other end when the fog came down. I have not let go of mine.'],
  ['Constance Bray, chapel', 'a pocket watch', 5, ['m9', 'm2'], 3, 5, R_.e('zenith', 3), 'The bell rang eleven at noon and I set my watch by it. I have never had the heart to put it right.'],
  ['Morag Weir, kelp gatherer', 'a knitted shawl', 5, ['m10', 'm13'], 4, 5, R_.u('Hands of the Kelpmother'), 'It was on the line when the water came. I knitted it for my daughter, and she has a daughter now.'],
  ['Edith Coombe, wife', 'a wedding ring', 6, ['m11', 'm24'], 5, 5, R_.m('ring'), 'It slipped off in the washing up. He has been gone a year, and I have not emptied the basin.'],
  ['Tamsin, mill girl', 'a sack of flour', 4, ['m12', 'm6'], 3, 10, R_.e('graft', 4), "It was a week's wages in flour. It got wet and set hard, and you can still see where the cat slept."],
  ['Osric Dip, chandler', 'one tall candle', 5, ['m13', 'm18'], 4, 5, R_.u('The Unlit Lantern'), 'I sold it to Ansa Crewe the night the lamp went out. I never asked what she wanted it for.'],
  ['Verity Rue, apothecary', 'a brown medicine bottle', 5, ['m14', 'm5'], 5, 5, R_.f('Not Out', 'Mourning Tide'), 'One spoonful at night, and never two. The label has washed off, so please do not let anyone drink it.'],
  ['Amos Tully, orchard keeper', 'a pruning knife', 5, ['m15', 'm17'], 6, 5, R_.u('Murkwater Knife'), 'The pears are ready and I have nothing to cut them with. I had only just got it sharp.'],
  ['Kit Dory, boatman', 'one oar', 5, ['m16', 'm29'], 6, 5, R_.u('Lone Oar'), 'I have the other one here. My boy was in the boat with this one, and he can only row in circles.'],
  ['Mr Pym, tailor', 'a coat with eleven pockets', 6, ['m17', 'm41'], 7, 5, R_.u('Coat of Several'), 'It was made for a gentleman who paid and never came to collect it. I would like to finish the hem.'],
  ['Lil Harker, lamplighter', 'a lamplighter\'s pole', 5, ['m18', 'm22'], 6, 5, R_.g(2), "I lit nineteen lamps the night of the flood. The twentieth is outside my mother's house."],
  ['Big Colm, docker', 'a left glove', 6, ['m19', 'm7'], 9, 3, R_.u('Second Hand'), 'I still have the right one. My wife stitched the pair, and she is not here to make another.'],
  ['Asa Thorne, whaler', 'a harpoon', 6, ['m20', 'm34'], 7, 5, R_.g(2), 'It was a clean throw. Then the line ran out, and it took the boat and four men with it.'],
  ['The Curate at Salt Chapel', 'a collection plate', 8, ['m21', 'm39'], 11, 2, R_.m('amulet'), 'There were four shillings in it and a button. The button was from a boy who had nothing else to give.'],
  ['Clemence Ware', 'a hand mirror', 6, ['m22', 'm37'], 7, 5, R_.u('The Looking Pool'), "It was my mother's. When she was ill she used it to watch the front door from her bed."],
  ['Old Fitch, net mender', 'a mending needle', 6, ['m23', 'm9'], 8, 5, R_.u('Needle and Thread'), 'I had one stitch to go when they called us in. The boats cannot fish until the net is done.'],
  ['Mrs Vane, four times widowed', 'a black veil', 6, ['m25', 'm42'], 8, 4, R_.u("Mourner's Veil"), 'I wore it for all four of them. There are more funerals this month, and nothing else is fit to wear.'],
  ['Silas Mould, undertaker', 'a brass coffin handle', 6, ['m26', 'm36'], 8, 4, R_.u('Pallbearer'), 'A coffin has four handles and I have three. The family has been waiting since Tuesday.'],
  ['The bellfounder', 'a tuning fork', 7, ['m27', 'm33'], 10, 3, R_.f('The Third Bell', 'Said Twice'), 'I knew the note was wrong when the boy rang it, and I ran to warn people. Please tell his mother I ran.'],
  ['Goodwife Ammer, toll-keeper', 'a tin cash box', 7, ['m28', 'm47', 'm32'], 12, 3, R_.y('seals', 1), 'I took a penny from everyone who crossed that morning. None came back, and I would like to return it.'],
  ['The purser of the Merrial', 'a passenger list', 7, ['m29', 'm19', 'm45'], 9, 4, R_.l('chart1', 3), 'We sailed with two hundred and six and docked with two hundred and seven. I need to know who to write to.'],
  ['Dolly Speck, bath attendant', 'a bath plug', 7, ['m30', 'm35'], 11, 3, R_.u('Emptied Vessel'), 'Somebody has gone off with it and the baths will not fill. Thursday is the day the fishermen come.'],
  ['Ivor Stead, well digger', 'a deep breath', 8, ['m31', 'm43'], 12, 2, R_.u('A Held Breath'), 'I took it at the top of the ladder. I have been down here longer than I planned, and I need it for the climb.'],
  ['Mr Horace Lunn, organist', 'an ear trumpet', 7, ['m33', 'm38'], 13, 3, R_.u('Said Twice'), 'I have played for every funeral since the flood and heard none of it. Please look under the organ.'],
  ['Eli Frith, postman', 'a compass', 6, ['m32', 'm40'], 5, 4, R_.f('Handshake from Below', 'Eelskin Coat', 'Stillstep'), "It was my father's, and it brought me home through fog for twenty years. I am still out here."],
  ['Winifred Oakes, swimmer', 'a striped bathing suit', 6, ['m26', 'm5'], 5, 4, R_.l('magpie1', 3), 'I only meant to go as far as the buoy. It has blue stripes, and my name is sewn in the collar.'],
  ['Captain Drake Orrin', 'a duelling pistol', 6, ['m28', 'm19'], 5, 4, R_.l('crown1', 3), 'We agreed on ten paces, and he kept walking with his pistol. I would like to apologise to him.'],
  // the nine that bring back a Kept
  ['The deputy harbourmaster', 'a brass whistle', 11, ['m32', 'm45', 'g0'], 14, .3, R_.k(0), 'Two blasts means every boat out. I only had the breath for one.'],
  ['Mrs Askew, cloakroom', 'ticket two hundred and seven', 10, ['m41', 'm42', 'm40'], 14, .3, R_.k(1), 'They left their coats with me and ran for the hill. One is still here, and I cannot close until it goes.'],
  ['Davy, last seen on the quay', 'the other end of a rope', 13, ['m47', 'm36', 'tide'], 15, .2, R_.k(2), 'There was a man on the end of it, and I pulled for an hour. I would like to know his name.'],
  ['The postmistress', 'a twopenny stamp', 11, ['m44', 'm34', 'g2'], 14, .3, R_.k(3), 'I was two pence short, so I never sent it. It is to my sister, and it says that I am sorry.'],
  ['Nell Carrow, sister', 'a small red mitten', 10, ['m38', 'm46', 'm25'], 14, .3, R_.k(4), 'I had hold of her by both hands on the stairs. The mitten came off in mine, and now I have lost that too.'],
  ['The lodger', 'a pair of indoor shoes', 9, ['m43', 'm40', 'm46'], 14, .3, R_.k(5), "I left my good shoes by the door and went out in boots to help. My landlady's boy may have them."],
  ['A. C., at the light', 'the other ring', 12, ['m46', 'g1', 'm37'], 15, .2, R_.k(6), 'We had them cut from one coin. Hers went down with the boat, and I would know it anywhere.'],
  ['The bellfounder\'s wife', 'one stroke of a bell', 12, ['m27', 'm39', 'g0'], 15, .25, R_.k(7), 'My husband cast that bell to ring once for every boat home. It still owes four hundred and nine.'],
  ['Unsigned', 'a button tin', 13, ['m44', 'm43', 'tide'], 15, .2, R_.k(8), 'It is in the tin with the buttons. Please do not open it in the cold.'],
].map(([n, lost, need, src, min, w, rw, t], i) => ({ id: 'l' + i, i, n, lost, need: Math.max(2, Math.round(need * .65)), src, min, w, rw, rt: rewardText(rw), t }));
const LETTER = Object.fromEntries(LETTERS.map(l => [l.id, l])), lettersAt = id => LETTERS.filter(l => l.src.includes(id));

// ================= Soundings: where and how you farm ==================
// type: start (free), small (1 point), notable (2), key (4). Points: 1 for each new place, 1 for every second Rough mark
const FXTEXT = {
  letters: '{v}% more letters', letterpair: 'Letters have a {v}% chance to come in pairs', ownpost: "+{v}% chance that a letter is one of the place's own", charts: '{v}% more charts', chartup: '+{v}% chance for a chart to be a tier higher', chartroll: '{v}% of charts come with dangers already on them', embers: 'Embers are {v}% likelier', emberfine: 'Flux Embers have a {v}% chance to be another kind', emberpair: 'Embers have a {v}% chance to come in pairs',
  fork: '+{v}% chance that the way forks', chest: 'Chests hold {v}% more salt', chestember: 'Chests also hold an ember', bossi: '+{v}% chance of something to wear', odd: 'Named items are {v}% likelier', salt: '{v}% more salt', lures: '{v}% more lures', modpay: 'Dangers pay {v}% more', modskip: 'The lightest danger on each chart pays, but does nothing to you',
}, fxText = fx => Object.keys(fx).map(k => (FXTEXT[k] || k).replace('{v}', Math.abs(fx[k]))).join('. ') + '.';
// each figure is drawn as the thing it is about. p: points on paper. l: links. roles: s small, n notable, k key
const SGROUPS = [
  { g: 'letters', n: 'Letters', d: 'More letters, and easier sets', fig: 'an envelope', p: [[-90, -50], [0, -56], [90, -50], [90, 52], [32, 52], [-32, 52], [-90, 52], [0, 8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [0, 7], [2, 7]], roles: 'snsssnsk',
    s: [['Stamps', { letters: 8 }], ['Stamps', { letters: 8 }], ['Stamps', { letters: 8 }], ['Known Address', { ownpost: 8 }], ['Known Address', { ownpost: 8 }]], nt: [['Second Delivery', { letterpair: 20 }], ['Local Post', { ownpost: 25, letters: 10 }]], k: ['Post Road', { letters: 150, nogear: 1 }, '150% more letters. Found items no longer drop.'] },
  { g: 'charts', n: 'Charts', d: 'More charts, and deeper ones', fig: 'a compass rose', p: [[0, -98], [34, -34], [98, 0], [34, 34], [0, 98], [-34, 34], [-98, 0], [-34, -34]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]], roles: 'ksnsnsss',
    s: [['Pencil Marks', { charts: 10 }], ['Pencil Marks', { charts: 10 }], ['Deeper Water', { chartup: 5 }], ['Pencil Marks', { charts: 10 }], ['Deeper Water', { chartup: 5 }]], nt: [['Local Knowledge', { chartup: 15 }], ['Rough Weather', { chartroll: 25 }]], k: ['Same Again', { chartsame: 1 }, 'You always bring back a chart of the same place, one tier higher up to 16, and no others.'] },
  { g: 'vault', n: 'Hard Sides', d: 'The way forks more often, and the chests hold more', fig: 'a sea chest', p: [[-76, -18], [-42, -72], [42, -72], [76, -18], [76, 48], [0, 48], [-76, 48], [0, -12]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [5, 7]], roles: 'snssssnk',
    s: [['Hinges', { fork: 6 }], ['Hinges', { fork: 6 }], ['Oiled Lock', { chest: 20 }], ['Hinges', { fork: 6 }], ['Oiled Lock', { chest: 20 }]], nt: [['Old Paths', { fork: 20 }], ['Manifest', { chestember: 1 }]], k: ['Deep Pockets', { lureslot: 1, charts: -40 }, 'You may set one more lure. 40% fewer charts.'] },
  { g: 'embers', n: 'Embers', d: 'More embers, and scarcer ones', fig: 'a flame', p: [[0, -96], [-36, -50], [40, -42], [-64, 8], [64, 14], [-38, 66], [38, 68], [0, 14]], l: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6], [5, 7], [6, 7]], roles: 'nsssnssn',
    s: [['Warm Ash', { embers: 8 }], ['Warm Ash', { embers: 8 }], ['Warm Ash', { embers: 8 }], ['Poker', { emberfine: 5 }], ['Poker', { emberfine: 5 }]], nt: [['Slow Burn', { emberfine: 20 }], ['Two at Once', { emberpair: 15 }], ['Banked Fire', { embers: 30 }]] },
  { g: 'dangers', n: 'Dangers', d: 'More pay for the dangers on a chart', fig: 'an anchor', p: [[0, -100], [0, -46], [-54, -46], [54, -46], [0, 18], [0, 78], [-74, 40], [74, 40]], l: [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [5, 6], [5, 7]], roles: 'kssssnsn',
    s: [['Ballast', { modpay: 5 }], ['Ballast', { modpay: 5 }], ['Ballast', { modpay: 5 }], ['Ballast', { modpay: 5 }], ['Ballast', { modpay: 5 }]], nt: [['Hard Money', { modpay: 20 }], ['Known Rocks', { modskip: 1 }]], k: ['Bare Hook', { nolure: 1, modpay: 70 }, 'You cannot set lures. Dangers pay 70% more.'] },
  { g: 'captains', n: 'Captains', d: 'Better things from bosses', fig: 'a crown', p: [[-72, 58], [0, 58], [72, 58], [-92, -40], [0, -78], [92, -40], [-42, -4], [42, -4]], l: [[0, 1], [1, 2], [0, 3], [3, 6], [6, 4], [4, 7], [7, 5], [5, 2]], roles: 'ssssknsn',
    s: [['Buttons', { bossi: 3 }], ['Buttons', { bossi: 3 }], ['Red Thread', { odd: 10 }], ['Buttons', { bossi: 3 }], ['Red Thread', { odd: 10 }]], nt: [['Spoils', { bossi: 10 }], ['Good Eyes', { odd: 30 }]], k: ['Full Dress', { harder: 1 }, 'Every map is a tier harder, and what you find there is a tier better.'] },
];
const SOUNDINGS = (() => {
  const N = [], COST = { start: 0, small: 1, notable: 2, key: 4 }, E = [];
  const add = o => { o.links = []; o.cost = COST[o.type]; N.push(o); return o; }, link = (a, b) => { a.links.push(b.id); b.links.push(a.id); E.push([a, b]); }, rad = d => d * Math.PI / 180, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const start = add({ id: 's0', x: 0, y: 0, type: 'start', g: 'home', n: 'Start', fx: {}, d: 'You start here. It is free.' });
  const HOME = [['First Post', { letters: 5 }], ['Tide Table', { charts: 6 }], ['Tackle Box', { lures: 15 }], ['Warm Coat', { embers: 5 }], ['Strong Arms', { salt: 5 }], ['Good Eyes', { odd: 8 }]];
  const ring = HOME.map(([n, fx], i) => { const a = rad(-90 + i * 60); return add({ id: 'h' + i, x: Math.round(Math.cos(a) * 96), y: Math.round(Math.sin(a) * 96), type: 'small', g: 'home', n, fx, d: fxText(fx) }); }); ring.forEach((n, i) => { link(start, n); link(n, ring[(i + 1) % 6]); });
  const cl = SGROUPS.map((G, q) => { const a = rad(-90 + q * 60), cx = Math.cos(a) * 292, cy = Math.sin(a) * 292, c = { s: 0, n: 0 }; G.x = Math.round(cx); G.y = Math.round(cy); const L = G.p.map(([x, y], i) => { const r = G.roles[i], src = r === 'k' ? G.k : r === 'n' ? G.nt[c.n++] : G.s[c.s++]; return add({ id: G.g + i, x: Math.round(cx + x), y: Math.round(cy + y), type: { s: 'small', n: 'notable', k: 'key' }[r], g: G.g, n: src[0], fx: src[1], d: src[2] || fxText(src[1]) }); }); G.l.forEach(([i, j]) => link(L[i], L[j])); return L; });
  // figures are joined by the shortest line that crosses nothing, passes near no other light, and never ends on a keystone
  const o3 = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)), cross = (a, b, c, d) => a !== c && a !== d && b !== c && b !== d && o3(a, b, c) !== o3(a, b, d) && o3(c, d, a) !== o3(c, d, b), near = (p, a, b) => { const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (dist(a, b) ** 2 || 1))); return Math.hypot(p.x - a.x - t * (b.x - a.x), p.y - a.y - t * (b.y - a.y)); };
  const join = (A, B) => { const P = []; for (const a of A) for (const b of B) if (a.type !== 'key' && b.type !== 'key') P.push([dist(a, b), a, b]); P.sort((x, y) => x[0] - y[0]); for (const [, a, b] of P) if (!E.some(e => cross(a, b, e[0], e[1])) && !N.some(p => p !== a && p !== b && near(p, a, b) < 28)) { link(a, b); return; } };
  for (let i = 0; i < 6; i++) join([ring[i]], cl[i]); for (let i = 0; i < 6; i++) join(cl[i], cl[(i + 1) % 6]); return N;
})();
const SOUNDING = Object.fromEntries(SOUNDINGS.map(n => [n.id, n]));

// ================= words ==================
const COURSENAMES = ['Kittiwake', 'Speedwell', 'Mary Ann', 'Sandpiper', 'Provider', 'Two Brothers', 'Lodestar', 'Marigold', 'Halcyon', 'Good Hope', 'Constance', 'Evening Star', 'Lapwing', 'Blackwater'];
const SAY = {
  help: { free: 'You can always walk to a place you have opened, at its lowest tier, for half the pay.', roll: 'Salt gives a chart dangers, or rolls the ones it has again.', letter: 'Trade a full set for the thing it shows.', pin: 'The Market sells one of the letter you pin.', fav: 'Mark up to 3 places. Their charts drop more often.', rough: 'Win here with 2 dangers or more, from tier 6. Every second Rough mark is a Soundings point.', soundings: 'Points come from new places and Rough marks. Refunds are free.', market: 'New stock after every 5 maps.' },
  empty: { charts: 'No charts yet. Bosses leave them, and you can walk to any place you have opened.', lures: 'No lures yet. They drop on maps, and the Market sells them.', letters: 'No letters yet. They drop on maps.', courses: 'No saved setups yet.', kept: 'None found yet.' },
  warn: { avoid: 'This chart has a danger on your avoid list.', deep: 'This is {n} tiers above anything you have won.', nolure: 'Bare Hook: lures cannot be set.', nosalt: 'You are {n} salt short.', nopts: 'You need {n} more points.', path: 'It must connect to a mark you hold.', full: 'You can hold 24 charts. Sell some first.', bag: 'Your bag is full.' },
  letterIn: ['Delivered. This came back for you.', 'Delivered. The clerk has your reward.', 'Delivered, with thanks from the sender.', 'Delivered. This was waiting for you.'],
  ledger: { u: 'Named items', k: 'The Kept', l: 'Letters', b: 'Bosses' },
};

if (typeof module !== 'undefined') module.exports = { LURES, LURE, manyOf, CHARTMODS, CHARTMOD, CHARTRULES, PRICE, HIREPAY, MARKET, INVITE, KEPTLINE, rewardText, LETTERS, LETTER, lettersAt, FXTEXT, fxText, SGROUPS, SOUNDINGS, SOUNDING, COURSENAMES, SAY };
