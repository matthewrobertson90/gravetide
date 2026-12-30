'use strict';
// GRAVETIDE 10: everything a fight is made of, as plain data. The rules that read it are in fight.js. No screen, no save.
// Numbers are written for somebody with Strike 10, Guard 10 and Craft 10 (level 1, bare hands). What is shown and dealt is n * stat / 10, rounded.
// Strike: what your cards hit for, Might, and what a shove into something does. Guard: how much Guard you gain. Craft: Burn, Poison and Bleed.
const T10 = { grow: 1.125, growL: 1.225, growB: 1.24, hump: { 2: 1.2, 3: 1.15, 4: 1.03, 5: .9, 6: .86, 7: .72, 8: .81, 9: .94, 10: .92, 11: .95, 12: .98 }, humpL: { 6: .96, 7: .9, 8: .94 }, big: [8, 13], lifeAt1: .66, lifeAt5: 2.02, steep: { from: 6, to: 13, life: 1.6, blow: 1.6 }, blowAt1: 1.2, blowAt5: 2.17, breath: 3, draw: 4, free: 1, rest: 2, back: 2, exposed: 1.5, weak: .7, shell: .3, bump: 4, deep: 14, freeze: 3, keepGuard: .5, wake: 3, most: 8, close: 3, mend: .12, rows: 10, cols: 9, pinch: 1.5, ranks: .67, grudge: 2, shields: 4, more: 3, moreMax: 4, act: 6, lead: 1.5, leadR: 2, all: 1.5, allMe: 1.25, pile: .25, pileMax: 3, sore: .03, soreMax: .15, foot: { cap: 2, capTo: 7, more: 3, rival: 3, boss: 4 }, footCap: 1 / 3, footBoss: 1 / 4, footBack: 1, corner: 1.5, chase: 2, din: { full: 4, soon: 3, kill: 1, card: 1, from: 3, breath: 1, hush: 1, held: 1, rest: .5, blow: .02, me: .25, foe: 1, lead: .2, r: 2, cut: 3, tier: 5, late: 9, lateBy: 2 }, bossBx: .8, bossL: 2.7, lid: 2, lidHit: 6, purse: 2, rush: 3, spread: 2, pass: 3, flask: .3, flasks: 2, life: 60, thunder: 5, store: 2, debt: .12, paid: .04, dry: 3, late: 12, last: 25, draws: 3, lone: .5, jumps: 2, later: .5, bite: .5, embers: .25, slams: 3, watch: 2, bossLow: 1.1, bossFlat: 5, bossTo: 9, spoil: [1 / 2, 1 / 3], spoilTo: 5 };
// the mouth of the Listener. slip: squares you may walk for nothing once it opens, so that the way out does not hang on breath you no longer have. Why, with figures: studio/thirteen/BALANCE.md 7
T10.maw = { slip: 1 };
// from how many squares away the Duck Gun and the Quarantine Dock count as far (15.0)
T10.far = 3;
// what each begins with: those who stand in front have more of it
const LIFE = { reaver: 98, pyre: 64, storm: 58, stalker: 56, binder: 40 };

// one signature a class: k what it is, n its name, d what it does. The rules are SIGX in fight.js
const SIGS = {
  reaver: { k: 'borrow', n: 'On the Slate', d: 'Take 1 breath now, once a turn, and leave a mark. Your next kill wipes it and heals you {h}. A mark still open at the end of the third turn costs you {x} life, through Guard, but never your last.' },
  stalker: { k: 'hide', n: 'Up Your Sleeve', d: 'Once a fight, hide a card. It stays in your hand until you play it, and costs nothing if everyone it hits has their back to you.' },
  pyre: { k: 'pass', n: 'Pass It On', d: 'When a burning monster dies, its Burn goes to the nearest one within 3 squares, unless Burn the Boats has used it up.' },
  storm: { k: 'store', n: 'Charged Rods', d: 'Cards played since your last Thunder stay in your rods when the turn ends, 2 at most, and the next Thunder strikes the squares between the rods once for each.' },
  binder: { k: 'take', n: 'As They Were', d: 'Whoever you raise where a monster fell keeps what that monster was good at.' },
};
// what a signature says with its figures: for somebody with so much life, or as a share of it when nobody in particular is meant
const sigText = (cls, life) => SIGS[cls].d.replace(/\{(x|h)\}( life)?/g, (_, k, w) => { const v = k === 'x' ? T10.debt : T10.paid || 0; return life ? Math.max(1, Math.round(life * v)) + (w || '') : Math.round(v * 100) + '% of your life'; });
// what the raised keep of the monster they were (p.trait = its kind). Kinds that are not here give a plain Husk. mv, atk (times), reach and on change the pal itself (def in fight.js), the rest is read by name
// what a captain (cap) has told his company (12.0). While he stands it holds for everybody of his pack. d: one sentence, ask: how to answer it. The rules are in fight.js (under)
// s: what it does in one short line, d: to the point, ask: what to do about it
const ORDERS = {
  ranks: { n: 'Close Ranks', s: 'Side by side, they take a third less from you.', ic: 'shell', d: 'Whoever stands next to another of them takes a third less from your hits.', ask: 'Shove them apart, or beat the captain first.' },
  grudge: { n: 'One for One', s: 'Each who falls makes the rest hit harder.', ic: 'skull', d: 'Each of them who falls gives all the others {m} Might.', ask: 'Beat them all at once, or the captain first.' },
  shields: { n: 'Shields Up', s: 'Whoever stands still gains Guard each turn.', ic: 'shell', d: 'All but the captain gain {g} Guard after their turn. It is gone once they walk or are moved.', ask: 'Shove or drag them, or do not wait.' },
  quick: { n: 'On the Double', s: 'They walk one square further.', ic: 'foot', d: 'Each of them walks a square further.', ask: 'Stand where only one can reach you.' },
  more: { n: 'More to Come', s: 'He calls two more every third turn.', ic: 'call', d: 'Every third turn he calls two more.', ask: 'Beat the captain, or stand on the hatches.' },
  pile: { n: 'Pile In', s: 'Each blow that lands makes the next one harder.', ic: 'blade', d: 'Each blow that lands on you makes the next one that turn a quarter harder.', ask: 'Stand where few of them can reach you.' },
  // act: 1 a second order (14.1). When half of his company are down he gives it in place of the first, said a turn ahead. Which of the two is fixed for each company (a in COMPANY, shore10.js)
  lead: { n: 'Follow Me', act: 1, s: 'The captain comes for you himself.', ic: 'foot', d: 'He comes for you himself, and walks a square further. He and whoever is within {r} squares of him hit {l}.', ask: 'Beat him as he comes, or shove the others away from him.' },
  all: { n: 'All at Once', act: 1, s: 'They hit harder, and so do you.', ic: 'skull', d: 'Each of them hits {a}, and you hit them {b}.', ask: 'Finish them quickly, and keep Guard for the blows.' },
};
const orderText = (k, S) => ORDERS[k].d.replace('{m}', S ? Math.max(1, Math.round(T10.grudge * S.B)) : 'some').replace('{g}', S ? Math.max(1, Math.round(T10.shields * S.L)) : 'some').replace('{l}', SAYS.more(T10.lead)).replace('{r}', T10.leadR).replace('{a}', SAYS.more(T10.all)).replace('{b}', SAYS.more(T10.allMe));
// what the ground does, to you and to them. g: its number in w.g
const GROUND = {
  oil: { n: 'Oil', g: 3, d: 'Fire on one square of it runs through all of it, and burns whoever stands there. Fire from your own cards burns you only if you walk into it.' },
  shallow: { n: 'Shallows', g: 4, d: 'A step out of it counts as two, for Bleed too. No fire takes on it, and it puts out Burn on you. Poison runs through it: every monster in or next to the same water has as much as the one who has most. You do not catch it.' },
  hatch: { n: 'Hatch', d: 'Those who come later come up here. End your turn on it, or have one of yours do it, and he stays down, but his blows hurt whoever stands there. Two turns in a row, and he drowns. A rod or a decoy holds him once, then breaks.' },
  keg: { n: 'Powder keg', d: 'Goes off when anything hits it, and hurts everyone next to it, you too. It can be shoved and dragged.' },
};
// what stands about and belongs to nobody. In S.foes with prop: 1, never awake, never counted
// how a figure of T10 is said: SAYS.part(1 / 4) 'a quarter', SAYS.more(1.5) 'half as hard again', SAYS.nth(3) 'third', SAYS.num(3) 'three'. Texts about the rules of 13.0 are made with it, so that a new figure needs no new text
const SAYS = {
  num: n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n),
  nth: n => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n] || n + 'th',
  part: v => ({ .2: 'a fifth', .25: 'a quarter', .33: 'a third', .5: 'half', .67: 'two thirds', .75: 'three quarters' })[Math.round(v * 100) / 100] || Math.round(v * 100) + '%',
  more: x => ({ 1.25: 'a quarter harder', 1.5: 'half as hard again', 2: 'twice as hard' })[x] || Math.round((x - 1) * 100) + '% harder',
};
// 13.0. A leader has footing until he has been shaken in so many different ways: then he goes down. Until then nobody takes more than a share of his life from him in one turn. What is held back is kept (e.held) and lands when he goes down. The rules: footing in fight.js
// The words for it, everywhere: he has FOOTING, a way SHAKES him, he GOES DOWN, he is DOWN, a boss finds his footing again
const FOOT = {
  back: { n: 'From behind', d: 'Hit him from behind.' },
  move: { n: 'Moved', d: 'Shove, drag or lure him. A boss does not move: turn him.' },
  word: { n: 'Ailing', d: 'Leave Burn, Poison, Bleed, Chill, Shock, Exposed or Weakened on him.' },
  third: { n: 'Third card', d: 'Hit him with your third card of a turn, or a later one.' },
  hand: { n: 'By one of yours', d: 'Let your hired hand or one of your dead hit him.' },
  block: { n: 'Blocked', d: 'Stop a blow of his whole with your Guard.' },
  ground: { n: 'Mishap', d: 'Have him hurt by a keg, a burst, the Listener or one of his own, or shove him into something. A boss does not mind the shove.' },
};
// what is on you, and what takes it off you (13.0). Each asks for something else: to walk, to stand, to keep a breath
const SORE = {
  burn: { n: 'Burn', way: 'Walk', d: 'Takes this much life at the end of each turn, through Guard, and stays. Each square you walk halves it, and shallows put it out.' },
  bleed: { n: 'Bleed', way: 'Hold your square', d: 'Takes this much life for each square you move, twice for a step out of shallows. Hold your square for a turn and it closes.' },
  poison: { n: 'Poison', way: 'Keep breath', d: 'Takes this much life at the end of each turn, through Guard, then falls by a quarter. Each breath you keep halves it first.' },
};
// 13.0. The Din: what you do is heard below. hush: the most that kept breath quiets in a turn. What fills it, what quiets it, and what comes up. The rules: hear, rise and breaks in fight.js. Words here, figures in T10.din
const DIN = {
  n: 'The Din', who: 'the Listener',
  up: `${T10.din.kill} for each of them who dies, ${T10.din.card} for each card after your ${SAYS.nth(T10.din.from)} in a turn. From turn ${T10.din.late} of a fight, ${T10.din.lateBy} a turn by itself.`,
  down: `${T10.din.hush} for a turn in which you keep breath, however much, and ${T10.din.held} for one in which you hold your square. ${SAYS.part(T10.din.rest).replace(/^./, c => c.toUpperCase())} of it goes when a company is beaten.`,
  hard: `Each bell adds ${Math.round(T10.din.blow * 100)}% of your life to every blow on you.`,
  d: `When it is full, the Listener opens under your feet at once. After their turn it swallows whoever still stands there. Monsters are gone. Captains, rivals and bosses lose ${SAYS.part(T10.din.lead)} of their life, you and yours ${SAYS.part(T10.din.me)}, Guard or not. Then the Din is empty.`,
  out: `As it opens, the first ${T10.maw.slip > 1 ? T10.maw.slip + ' squares' : 'square'} you walk ${T10.maw.slip > 1 ? 'cost' : 'costs'} nothing.`,
};
const PROPS = { keg: { n: 'Powder keg', hp: 1, mv: 0, pop: 17, blow: { k: 'shell' }, d: 'Goes off when anything hits it.' } };
// what the raised keep of the monster they were
const TAKES = {
  crab: { n: 'Shell', shell: 1, d: 'Its shell takes 70% off every blow from the front.' },
  bloater: { n: 'Burst', pop: 12, d: 'Goes off when it falls: {pop} to every monster next to it.' },
  stoker: { n: 'Burst', pop: 20, d: 'Goes off when it falls: {pop} to every monster next to it.' },
  hound: { n: 'Long Legs', mv: 2, d: 'Walks 2 squares further.' },
  archer: { n: 'Bow', reach: 'line', d: 'Shoots in a straight line at any distance.' },
  whaler: { n: 'Harpoon', reach: 'line', d: 'Shoots in a straight line at any distance.' },
  skitter: { n: 'A Pair', two: 1, d: 'Two get up, with half the life each.' },
  brute: { n: 'Heavy Hand', atk: 2, mv: -1, d: 'Hits twice as hard, but walks 1 square less.' },
  acolyte: { n: 'Curse', on: { exposed: 2 }, d: 'What it hits is Exposed for 2 of your turns.' },
  leech: { n: 'Thirst', latch: 1, d: 'Heals by as much as it hurts.' },
  bearer: { n: 'Not Yet', again: 1, d: 'The first time it falls, it gets up again with half its life.' },
};

const WORDS = {
  guard: { n: 'Guard', good: 1, d: 'Takes damage before life does. A blow it stops whole leaves nothing on you. Half of it stays each turn. All of it goes when you leave the square, half of it when somebody drags or shoves you off it. Whoever fights for you takes theirs along.' },
  might: { n: 'Might', good: 1, d: 'Every hit does this much more, until the fight is over.' },
  burn: { n: 'Burn', d: `On monsters: works after they have struck, takes this much, then grows by a quarter, 1 at least. Chill puts it out. On you: ${SORE.burn.d.replace('Takes', 'takes')}` },
  poison: { n: 'Poison', d: `On monsters: works after they have struck, through Guard, takes this much, then falls by a quarter, 1 at least. It adds up, and runs through shallows to every monster in or next to the same water. On you: ${SORE.poison.d.replace('Takes', 'takes')}` },
  bleed: { n: 'Bleed', d: `On monsters: takes this much for every square moved, by choice or not. A boss takes it once for every blow he strikes as well. Falls by a quarter each turn, 1 at least. A step out of shallows counts as two. On you: ${SORE.bleed.d.replace('Takes', 'takes')}` },
  chill: { n: 'Chill', d: 'Moves this many squares less. At 3 it freezes and misses its turn. Falls by 1 each turn.' },
  shock: { n: 'Shock', d: 'The next card to hit it jumps to this many others within 2 squares, for the same damage. A card jumps to nobody twice, and from its third jump on it does half, except to a boss or captain, or to whoever stands in shallows or next to a rod. With nobody near, it strikes the same one again for half.' },
  exposed: { n: 'Exposed', d: 'Takes half as much again from every hit. Falls by 1 each turn.' },
  weak: { n: 'Weakened', d: 'Hits 30% softer. Falls by 1 each turn.' },
};

// ---------- cards ----------
// aim: dir (four ways), near (one next to you), self, far (a square within rng), foe (a monster within rng), step (walk up to rng)
// area: front (3 squares), line (len; stop: how many bodies it takes), ring (all within rad of you), spot (rad round the square), one
// v: hits for. by: hits for something else instead. fx: words left. push, pull, guard, might, draw, breath, heal: as they say. look: which of the old pictures of a blow it uses
// tx: the text, with {v} {g} {bleed} and so on filled in from what it will really do. rung: the level that opens it
const CARDS = {
  // the Tallyman: Guard, Bleed, shoves, holding ground
  sweep: { n: 'Flensing Sweep', cls: 'reaver', cost: 1, ty: 'hit', art: 'reapersarc', aim: 'dir', area: 'front', v: 10, guard: 6, fx: { bleed: 3 }, tx: 'Hit the 3 squares in front for {v}. {bleed} Bleed. {g} Guard.' },
  stand: { n: 'Stand Fast', cls: 'reaver', cost: 1, ty: 'guard', art: 'ironskin', look: 'bastion', aim: 'self', guard: 30, fast: 1, tx: '{g} Guard. Until your next turn nobody catches you between two.' },
  hook: { n: 'Boathook', cls: 'reaver', cost: 1, ty: 'move', art: 'boathook', aim: 'dir', area: 'line', len: 5, stop: 1, v: 8, pull: 5, tx: 'First in a line of {len}: {v}, and drag it to you.' },
  count: { n: 'Keep the Count', cls: 'reaver', cost: 1, ty: 'hit', art: 'bloodletting', look: 'reapersarc', aim: 'near', area: 'one', by: 'guard', tx: 'Hit one next to you for as much as your Guard ({v}). {kg}' },
  shoulder: { n: 'Shoulder', cls: 'reaver', cost: 1, ty: 'move', art: 'undertow', look: 'undertow', aim: 'near', area: 'one', v: 7, push: 2, tx: 'Hit one next to you for {v} and shove it {push}.' },
  lastcall: { n: 'Last Call', cls: 'reaver', cost: 0, ty: 'set', art: 'warhorn', look: 'warhorn', aim: 'self', area: 'ring', rad: 2, fx: { weak: 1 }, mightPer: 1, mightMax: 3, rung: 6, tx: 'Everyone within {rad} is Weakened. You gain {mp} Might for each, 3 at most.' },
  open: { n: 'Open the Book', cls: 'reaver', cost: 1, ty: 'set', art: 'bonecyclone', look: 'reapersarc', aim: 'foe', rng: 2, area: 'one', v: 4, dbl: 'bleed', cash: 1, rung: 9, tx: 'Hit one within {rng} for {v} and double its Bleed, once a turn for each. A boss or a captain also takes its Bleed at once.' },
  quake: { n: 'Gravequake', cls: 'reaver', cost: 2, ty: 'hit', art: 'gravequake', aim: 'self', area: 'ring', rad: 1, v: 12, push: 1, guard: 8, rung: 12, tx: 'Hit everyone next to you for {v} and shove them {push}.' },
  seawall: { n: 'Sea Wall', cls: 'reaver', cost: 2, ty: 'guard', art: 'bastion', look: 'bastion', aim: 'self', guard: 55, rung: 16, tx: '{g} Guard.' },
  // 15.0: Bleed and shoves from the second map on, and what they are for later
  longline: { n: 'Set the Line', cls: 'reaver', cost: 1, ty: 'hit', art: 'longline', look: 'bloodletting', aim: 'dir', area: 'line', len: 4, v: 3, fx: { bleed: 4 }, rung: 5, tx: 'Hit everyone in a line of {len} for {v}. {bleed} Bleed.' },
  haulin: { n: 'Haul In', cls: 'reaver', cost: 1, ty: 'move', art: 'haulin', look: 'undertow', aim: 'self', area: 'ring', rad: 3, v: 2, pull: 2, rung: 5, tx: 'Hit everyone within {rad} for {v} and drag them {pull} squares to you.' },
  slipway: { n: 'Down the Slip', cls: 'reaver', cost: 1, ty: 'move', art: 'slipway', look: 'undertow', aim: 'near', area: 'one', v: 3, fx: { bleed: 3 }, push: 9, rung: 7, tx: 'Hit one next to you for {v}. {bleed} Bleed. Then shove it until something is in the way.' }, // push 9: as far as it goes, and every square of it bleeds
  breakwater: { n: 'Breakwater', cls: 'reaver', cost: 1, ty: 'guard', art: 'breakwater', look: 'bastion', aim: 'self', guard: 17, brk: 2, rung: 8, tx: '{g} Guard. Until your next turn, whoever strikes you from next to you is shoved {brk}.' }, // brk: how far (S.brk, land)
  bloodmoney: { n: 'Blood Money', cls: 'reaver', cost: 1, ty: 'guard', art: 'bloodmoney', look: 'bastion', aim: 'self', guard: 10, guardOf: 'bleed', ofR: 1, rung: 11, tx: '{g} Guard, and as much more as those {near} have Bleed, {cap} in all at most.' }, // guardOf, ofR: which word is counted, and how far away
  // the Wrecklight: fire on the ground, lures, Burn
  lob: { n: 'Emberlob', cls: 'pyre', cost: 1, ty: 'hit', el: 'fire', art: 'emberlob', aim: 'far', rng: 3, area: 'spot', rad: 0, v: 4, fire: 1, tx: 'Hit a square within {rng} for {v} and set it on fire: {fire} Burn.' },
  shutter: { n: 'Shutter the Lamp', cls: 'pyre', cost: 1, ty: 'guard', art: 'cinderherald', look: 'bastion', aim: 'self', guard: 29, tx: '{g} Guard.' },
  false_: { n: 'False Light', cls: 'pyre', cost: 1, ty: 'move', art: 'packcall', look: 'hex', aim: 'far', rng: 4, area: 'spot', rad: 3, lure: 2, tx: 'Everyone within 3 of the light walks {lure} squares to it. A boss turns to it.' },
  runfire: { n: 'Running Fire', cls: 'pyre', cost: 1, ty: 'hit', el: 'fire', art: 'fuse', look: 'fuse', aim: 'dir', area: 'line', len: 4, v: 3, fire: 1, tx: 'Hit {len} squares in a line for {v} and set them on fire: {fire} Burn.' },
  boats: { n: 'Burn the Boats', cls: 'pyre', cost: 2, ty: 'hit', el: 'fire', art: 'cindernova', aim: 'self', area: 'burning', by: 'burn', mul: 2, clear: 'burn', rung: 3, tx: 'Everyone burning takes {mul} times their Burn at once. Then it goes out.' },
  slip: { n: 'Leave It Lit', cls: 'pyre', cost: 0, ty: 'move', art: 'slipstream', aim: 'step', rng: 2, trail: 1, draw: 1, rung: 6, tx: 'Walk up to {rng} and leave fire behind you. Draw a card.' },
  smoke: { n: 'Wet Smoke', cls: 'pyre', cost: 1, ty: 'guard', art: 'thunderhead', look: 'plaguebloom', aim: 'far', rng: 3, area: 'spot', rad: 1, fx: { weak: 2 }, guard: 14, rung: 9, tx: 'Weaken everyone round a square for 2 turns. {g} Guard.' },
  stoke: { n: 'Stoke', cls: 'pyre', cost: 1, ty: 'set', el: 'fire', art: 'detonate', look: 'detonate', aim: 'foe', rng: 4, area: 'one', need: 'burn', dbl: 'burn', draw: 1, rung: 12, tx: 'Double the Burn on one within {rng}, once a turn for each monster. Draw a card.' },
  barrel: { n: 'Tar Barrel', cls: 'pyre', cost: 1, ty: 'move', art: 'tar', look: 'tar', aim: 'dir', area: 'line', len: 5, stop: 1, v: 4, fx: { exposed: 2 }, push: 2, dbl: 'burn', rung: 16, tx: 'First in a line of {len}: {v}, 2 Exposed, shoved {push}. Its Burn doubles, once a turn for each.' },
  // 15.0: the Lamp Room and the Winch have cards of their own. crowd: its friends strike it too. keg: a lit one is put down. gather: whoever it lures comes first, then it lands within so many squares. breathPer: breath for each who ends next to you. flare: fires on the ground go up, that many at most for each monster
  itwas: { n: 'It Was Him', cls: 'pyre', cost: 1, ty: 'hit', art: 'itwas', look: 'hex', aim: 'foe', rng: 4, area: 'one', v: 4, fx: { exposed: 1 }, crowd: 1, rung: 5, tx: 'Hit one within {rng} for {v} and leave it Exposed. Then everyone next to it strikes it for {v} too.' },
  keg: { n: 'Mind the Keg', cls: 'pyre', cost: 2, ty: 'set', el: 'fire', art: 'keg', look: 'detonate', aim: 'far', rng: 3, area: 'spot', rad: 1, empty: 1, keg: 22, rung: 7, tx: 'Stand a lit keg within {rng}. After their turn, or when anything hits it: {keg} to every monster next to it.' },
  rocks: { n: 'Onto the Rocks', cls: 'pyre', cost: 2, ty: 'hit', art: 'rocks', look: 'gravequake', aim: 'far', rng: 4, area: 'spot', rad: 3, lure: 2, gather: 1, v: 11, rung: 5, tx: 'Everyone within {rad} of a square walks {lure} to it. Then hit whoever is within 1 of it for {v}. A boss turns to it.' },
  come: { n: 'Come and See', cls: 'pyre', cost: 1, ty: 'move', el: 'fire', art: 'come', look: 'pyrehound', aim: 'self', area: 'ring', rad: 4, lure: 2, gather: 4, fx: { burn: 2 }, breathPer: 1, breathMax: 2, rung: 8, tx: 'Everyone within {rad} walks {lure} to you. {burn} Burn. 1 breath for each who ends next to you, 2 at most.' },
  quay: { n: 'Up Goes the Quay', cls: 'pyre', cost: 2, ty: 'hit', el: 'fire', art: 'quay', look: 'cindernova', aim: 'self', area: 'fires', flare: 3, v: 7, rung: 10, tx: 'Every fire on the ground goes up: {v} to whoever stands in it or next to it, for each fire, {flare} at most. Then the fires are out.' },
  // the Steeplejack: Shock, lines, rods. The third card in a turn brings Thunder
  leash: { n: 'Stormleash', cls: 'storm', cost: 1, ty: 'hit', el: 'light', art: 'stormleash', aim: 'foe', rng: 3, area: 'one', v: 5, fx: { shock: 1 }, tx: 'Hit one within {rng} for {v}. {shock} Shock.' },
  belt: { n: 'Safety Belt', cls: 'storm', cost: 1, ty: 'guard', art: 'tidewall', look: 'bastion', aim: 'self', guard: 15, third: { guard: 9 }, tx: '{g} Guard, {g3} as your third card or later.' },
  rail: { n: 'Live Wire', cls: 'storm', cost: 1, ty: 'hit', el: 'light', art: 'railshot', aim: 'dir', area: 'line', len: 5, v: 4, fx: { shock: 1 }, third: { back: 1 }, tx: 'Hit everyone in a line of {len} for {v}. {shock} Shock. As your third card or later, behind you too.' },
  tick: { n: 'Quick Hands', cls: 'storm', cost: 0, ty: 'set', art: 'zeal', look: 'slipstream', aim: 'self', draw: 1, exh: 0, tx: 'Draw a card. It counts towards Thunder.' },
  rod: { n: 'Plant a Rod', cls: 'storm', cost: 1, ty: 'set', art: 'cr_rod', look: 'hex', aim: 'far', rng: 3, area: 'spot', rad: 0, empty: 1, rod: 1, guard: 4, rung: 3, tx: 'Stand a rod within {rng}. Thunder also hits all next to it. {g} Guard. Two rods at most.' },
  clap: { n: 'Thunderclap', cls: 'storm', cost: 1, ty: 'move', el: 'light', art: 'thunderclap', look: 'thunderclap', aim: 'self', area: 'ring', rad: 1, v: 5, push: 1, third: { push: 1 }, rung: 6, tx: 'Hit everyone next to you for {v} and shove them {push}, one more as your third card or later.' },
  climb: { n: 'Up the Ladder', cls: 'storm', cost: 0, ty: 'move', art: 'slipstream', aim: 'step', rng: 2, rung: 9, tx: 'Walk up to {rng}. It counts towards Thunder.' },
  cloud: { n: 'Thunderhead', cls: 'storm', cost: 2, ty: 'hit', el: 'light', art: 'thunderhead', aim: 'far', rng: 3, area: 'spot', rad: 1, v: 7, fx: { shock: 1 }, guard: 10, rung: 12, tx: 'Hit everyone round a square for {v}. {shock} Shock. {g} Guard.' },
  earth: { n: 'Earth It', cls: 'storm', cost: 1, ty: 'guard', art: 'stormherald', look: 'bastion', aim: 'self', guard: 12, guardPer: { k: 'shock', n: 6 }, rung: 16, tx: '{g} Guard, and {gp} for each Shocked monster.' },
  // 15.0. For the Long Count and the Ice House. per: hits for as much again for each of this word on them. use: and then the word is gone. each: lands once for each card played this turn
  rooffrost: { n: 'Frost on the Roofs', cls: 'storm', cost: 1, ty: 'guard', el: 'cold', art: 'rooffrost', look: 'warhorn', aim: 'self', area: 'ring', rad: 1, fx: { chill: 1 }, guard: 13, rung: 2, tx: '{g} Guard. Everyone next to you: {chill} Chill.' },
  looseslate: { n: 'Loose Slate', cls: 'storm', cost: 0, ty: 'hit', art: 'looseslate', look: 'splitvolley', aim: 'near', area: 'one', v: 4, rung: 2, tx: 'Hit one next to you for {v}.' },
  icerope: { n: 'Frozen Rope', cls: 'storm', cost: 0, ty: 'move', el: 'cold', art: 'icerope', look: 'warhorn', aim: 'step', rng: 1, area: 'ring', rad: 1, fx: { chill: 1 }, rung: 8, tx: 'Walk a square. Everyone next to you then: {chill} Chill.' },
  icebreak: { n: 'Break the Ice', cls: 'storm', cost: 1, ty: 'hit', el: 'cold', art: 'icebreak', look: 'glacierspike', aim: 'foe', rng: 2, area: 'one', v: 8, per: 'chill', use: 1, rung: 6, tx: 'Hit one within {rng} for {v}, and as much again for each Chill on it. Then its Chill is gone.' },
  tapping: { n: 'Tap It Out', cls: 'storm', cost: 1, ty: 'hit', el: 'light', art: 'tapping', look: 'stormleash', aim: 'foe', rng: 3, area: 'one', v: 3, each: 1, fx: { shock: 1 }, rung: 10, tx: 'Hit one within {rng} for {v}, once for each card you have played this turn, this one too. {shock} Shock each time.' },
  // the Smuggler: Poison, decoys, getting behind
  knives: { n: 'Eel Knives', cls: 'stalker', cost: 1, ty: 'hit', el: 'void', art: 'venomfang', aim: 'foe', rng: 3, area: 'one', v: 4, fx: { poison: 3 }, tx: 'Hit one within {rng} for {v}. {poison} Poison.' },
  slipby: { n: 'Slip By', cls: 'stalker', cost: 0, ty: 'move', art: 'slipstream', aim: 'step', rng: 2, draw: 1, drawIf: 'back', tx: 'Walk up to {rng}. Draw a card if you end beside somebody who is not facing you.' },
  coat: { n: 'Collar Up', cls: 'stalker', cost: 1, ty: 'guard', art: 'frostherald', look: 'bastion', aim: 'self', guard: 24, carry: 1, tx: '{g} Guard. It comes with you if you walk this turn.' },
  gut: { n: 'Gutting Knife', cls: 'stalker', cost: 1, ty: 'hit', art: 'bonecyclone', look: 'venomfang', aim: 'near', area: 'one', v: 9, backX: 3, tx: 'Hit one next to you for {v}. From behind, three times as much, not twice.' },
  decoy: { n: 'Set a Decoy', cls: 'stalker', cost: 1, ty: 'move', art: 'cr_decoy', look: 'hex', aim: 'far', rng: 3, area: 'spot', rad: 0, empty: 1, decoy: 6, rung: 3, tx: 'Stand a decoy within {rng}. It has {decoy} life. Everyone within 3 of it goes for it. A boss turns to it.' },
  murk: { n: 'Murkbloom', cls: 'stalker', cost: 1, ty: 'hit', el: 'void', art: 'plaguebloom', aim: 'far', rng: 3, area: 'spot', rad: 1, v: 3, fx: { poison: 4 }, rung: 6, tx: 'Hit everyone round a square for {v}. {poison} Poison.' },
  behind: { n: 'Round the Back', cls: 'stalker', cost: 1, ty: 'move', art: 'roundback', look: 'slipstream', aim: 'foe', rng: 4, blink: 1, draw: 1, guard: 7, rung: 9, tx: 'Come up behind one within {rng}. {g} Guard. Draw a card.' },
  callin: { n: 'Call It In', cls: 'stalker', cost: 1, ty: 'hit', el: 'void', art: 'callin', look: 'detonate', aim: 'foe', rng: 4, area: 'one', need: 'poison', by: 'poison', mul: 3, clear: 'poison', rung: 12, tx: 'One within {rng} takes {mul} times its Poison at once. Then it is gone.' },
  lampout: { n: 'Lamp Out', cls: 'stalker', cost: 1, ty: 'guard', art: 'malice', look: 'warhorn', aim: 'self', area: 'ring', rad: 2, face: 1, guard: 14, rung: 16, tx: 'Everyone within {rad} turns their back on you. {g} Guard.' },
  // 15.0: one for the Marsh, one for the Gate, a trap, and two that do more the better the rest of the build is
  drinks: { n: 'Round of Drinks', cls: 'stalker', cost: 1, ty: 'move', el: 'void', art: 'drinks', look: 'plaguebloom', aim: 'step', rng: 2, area: 'ring', rad: 1, fx: { poison: 5 }, rung: 5, tx: 'Walk up to {rng}. Then everyone next to you: {poison} Poison.' },
  duckgun: { n: 'Duck Gun', cls: 'stalker', cost: 1, ty: 'hit', art: 'duckgun', look: 'splitvolley', aim: 'dir', area: 'line', len: 6, stop: 1, v: 7, farX: 3, rung: 5, tx: 'First in a line of {len}: hit for {v}. From ' + T10.far + ' squares away or more, three times as much.' },
  eeltrap: { n: 'Eel Trap', cls: 'stalker', cost: 1, ty: 'set', el: 'void', art: 'eeltrap', look: 'hex', aim: 'far', rng: 4, area: 'spot', rad: 0, empty: 1, trap: 1, fx: { poison: 5 }, guard: 10, rung: 6, tx: 'Set a trap within {rng}, two at most. Whoever steps into it, and everyone next to it, is held for this turn with {poison} Poison. {g} Guard.' },
  nosaw: { n: 'Nobody Saw', cls: 'stalker', cost: 2, ty: 'hit', art: 'nosaw', look: 'splitvolley', aim: 'self', area: 'backs', rad: 4, v: 6, rung: 10, tx: 'Hit everyone within {rad} who is unhurt or has their back to you for {v}.' },
  drop: { n: 'Every Last Drop', cls: 'stalker', cost: 2, ty: 'hit', el: 'void', art: 'drop', look: 'detonate', aim: 'foe', rng: 5, area: 'one', by: 'poison', pot: 1, rung: 13, tx: 'Hit one within {rng} for {mulx} all the Poison there is, on everybody{sum}.' },
  // the Wakekeeper: up to three named dead
  raise: { n: 'Raise Husk', cls: 'binder', cost: 1, ty: 'set', art: 'raisehusk', look: 'raisehusk', aim: 'far', rng: 3, area: 'spot', rad: 0, empty: 1, raise: 'husk', tx: 'One of the dead gets up within {rng}, where somebody fell or out of a hatch. The first in a fight may get up anywhere: {rl} life, hits for {ra}. If three stand, the weakest is healed.' },
  toll: { n: 'Toll the Bell', cls: 'binder', cost: 1, ty: 'hit', art: 'bonechoir', look: 'warhorn', aim: 'foe', rng: 5, area: 'one', v: 3, call: 1, tx: 'Hit one within {rng} for {v}. Your dead go and strike it now, and walk a square further for it.' },
  shroud: { n: 'Shroud', cls: 'binder', cost: 1, ty: 'guard', art: 'ironskin', look: 'bastion', aim: 'self', guard: 17, palGuard: 14, palNear: 2, tx: '{g} Guard for you, {pg} for each of your dead within 2 squares of you.' },
  kiss: { n: 'Drowned Kiss', cls: 'binder', cost: 1, ty: 'hit', el: 'void', art: 'soulrend', aim: 'dir', area: 'line', len: 4, v: 7, palHeal: 6, tx: 'Hit everyone in a line of {len} for {v}. Your dead heal {ph}.' },
  hound: { n: 'Pyrehound', cls: 'binder', cost: 1, ty: 'set', el: 'fire', art: 'pyrehound', look: 'pyrehound', aim: 'far', rng: 3, area: 'spot', rad: 0, empty: 1, raise: 'hound', rung: 3, tx: 'A burning hound gets up within {rng}, where somebody fell, out of a hatch or, the first in a fight, anywhere: {rl} life, bites for {ra} and leaves Burn.' },
  bury: { n: 'Burial at Sea', cls: 'binder', cost: 1, ty: 'hit', art: 'cindernova', look: 'gravequake', aim: 'pal', rng: 9, area: 'spot', rad: 1, v: 16, push: 1, bury: 1, rung: 6, tx: 'One of your dead goes off: {v} to everyone next to them, shoved {push}. Not in the turn they get up.' },
  swap: { n: 'Change Places', cls: 'binder', cost: 0, ty: 'move', art: 'slipstream', aim: 'pal', rng: 9, swap: 1, draw: 1, rung: 9, tx: 'Change places with one of your dead. Draw a card.' },
  choir: { n: 'Bone Choir', cls: 'binder', cost: 2, ty: 'set', art: 'bonechoir', look: 'bonechoir', aim: 'self', palMight: 4, rung: 12, tx: 'Your dead gain {pm} Might.' },
  grave: { n: 'Open Grave', cls: 'binder', cost: 1, ty: 'move', art: 'gravequake', look: 'gravequake', aim: 'far', rng: 3, area: 'spot', rad: 1, v: 3, fx: { chill: 1, weak: 1 }, rung: 16, pit: 1, tx: 'Everyone round a square: {v}, 1 Chill, Weakened. One of your dead can get up in the middle.' },
  // 15.0. win: that share of the life you lost since your last turn comes back. throng: so much more for each of your dead within so many squares of it. low: times as hard under half of your life
  handbell: { n: 'Hand Bell', cls: 'binder', cost: 1, ty: 'hit', art: 'handbell', look: 'reapersarc', aim: 'dir', area: 'front', v: 6, mightPer: 1, mightMax: 3, rung: 5, tx: 'Hit the 3 squares in front for {v}. You gain {mp} Might for each, 3 at most.' },
  stitch: { n: 'Stitch It Up', cls: 'binder', cost: 1, ty: 'guard', art: 'stitch', look: 'bastion', aim: 'self', guard: 13, win: .5, rung: 5, tx: '{g} Guard. Win back half of the life you lost since your last turn.' },
  broth: { n: 'Something Warm', cls: 'binder', cost: 0, ty: 'guard', art: 'broth', look: 'bloodletting', aim: 'self', pay: 6, palHeal: 5, palGuard: 7, always: 1, rung: 6, tx: 'Lose {pay} life. Your dead heal {ph} and gain {pg} Guard, wherever they stand.' },
  reckon: { n: 'Dead Reckoning', cls: 'binder', cost: 1, ty: 'hit', art: 'reckon', look: 'soulrend', aim: 'foe', rng: 3, area: 'one', v: 7, throng: { n: .5, r: 1 }, rung: 9, tx: 'Hit one within {rng} for {v}, and half as much again for each of your dead next to it.' },
  highwater: { n: 'High Water', cls: 'binder', cost: 1, ty: 'guard', art: 'highwater', look: 'undertow', aim: 'self', area: 'ring', rad: 1, v: 5, low: 2, guard: 12, rung: 12, tx: 'Hit everyone next to you for {v}, twice as hard if you have less than half your life. {g} Guard.' },
  // anybody's
  stride: { n: 'Long Stride', cost: 0, ty: 'move', art: 'slipstream', aim: 'step', rng: 2, draw: 1, drawIf: 'near', rung: 4, tx: 'Walk up to {rng}. Draw a card if you end next to a monster.' },
  rime: { n: 'Rime Harpoon', cost: 1, ty: 'hit', el: 'cold', art: 'glacierspike', aim: 'foe', rng: 4, area: 'one', v: 5, fx: { chill: 1 }, rung: 5, tx: 'Hit one within {rng} for {v}. {chill} Chill.' },
  eye: { n: 'Evil Eye', cost: 1, ty: 'set', art: 'hex', look: 'hex', aim: 'foe', rng: 5, area: 'spot', rad: 1, fx: { exposed: 2 }, rung: 5, tx: 'One within {rng} and everyone next to it are Exposed for 2 turns.' },
  bottle: { n: 'Bottled Storm', cost: 0, ty: 'set', el: 'light', art: 'stormherald', look: 'stormleash', aim: 'foe', rng: 4, area: 'one', fx: { shock: 2 }, rung: 7, tx: 'One within {rng}: {shock} Shock.' },
  turn: { n: 'Turncoat', cost: 1, ty: 'move', art: 'malice', look: 'hex', aim: 'foe', rng: 4, area: 'one', fool: 1, rung: 8, tx: 'One within {rng} strikes a friend within 2 squares of it this turn. A boss, or one whose blow reaches no friend, is Weakened and Exposed instead.' },
  volley: { n: 'Split Volley', cost: 1, ty: 'hit', art: 'splitvolley', aim: 'self', area: 'nearest', most: 3, rad: 4, v: 4, rung: 8, tx: 'Hit the {most} nearest within {rad} for {v}.' },
  let: { n: 'Bloodletting', cost: 0, ty: 'set', art: 'bloodletting', look: 'bloodletting', aim: 'self', pay: 5, breath: 2, exh: 1, rung: 10, tx: 'Lose {pay} life. 2 breath. Once a fight.' },
  brace: { n: 'Put Your Back In', cost: 1, ty: 'guard', art: 'tidewall', look: 'undertow', aim: 'dir', area: 'front', push: 1, guard: 16, rung: 10, tx: 'Shove the 3 squares in front {push}. {g} Guard.' },
  digin: { n: 'Dig In', cost: 1, ty: 'set', art: 'zeal', look: 'bastion', aim: 'self', pw: 'dig', exh: 1, rung: 11, tx: 'For this fight: {pw} Guard at the start of each turn if you held your square.' },
  whistle: { n: 'Whistle', cost: 1, ty: 'set', art: 'warhorn', look: 'warhorn', aim: 'self', order: 1, draw: 1, rung: 7, no: 'binder', tx: 'Your hired hand strikes now, if anybody is in reach. Draw a card.' },
  wave: { n: 'Rimewave', cost: 2, ty: 'move', el: 'cold', art: 'rimewave', aim: 'dir', area: 'wide', len: 3, v: 4, fx: { chill: 1 }, push: 1, rung: 13, tx: 'A wave 3 wide and {len} deep: {v}, 1 Chill, shoved {push}.' },
  stars: { n: 'Wrong Stars', cost: 2, ty: 'hit', el: 'fire', art: 'starfall', aim: 'self', area: 'nearest', most: 6, rad: 9, v: 4, fx: { burn: 2 }, rung: 15, tx: 'Hit the {most} nearest, anywhere, for {v}. {burn} Burn.' },
  sweepup: { n: 'Second Look', cost: 0, ty: 'set', art: 'soulrend', look: 'slipstream', aim: 'self', redraw: 1, exh: 1, rung: 14, tx: 'Put your hand back and draw as many. Once a fight.' },
  ledge: { n: 'Mind the Edge', cost: 1, ty: 'move', art: 'undertow', look: 'undertow', aim: 'foe', rng: 3, area: 'one', push: 3, guard: 6, rung: 9, tx: 'Shove one within {rng} back {push}. In deep water, anybody small and ordinary drowns. {g} Guard.' },
};
for (const k in CARDS) CARDS[k].id = k;

// ---------- rigs: how one card lands. One place a card, then two, then three. ok: which cards can take it ----------
const RIGS = {
  long: { n: 'Long Handle', ic: 'piercing', d: 'Reaches 2 squares further.', ok: c => c.rng && c.aim !== 'step' && c.aim !== 'pal' || c.len, m: c => { if (c.rng) c.rng += 2; if (c.len) c.len += 2; } },
  wide: { n: 'Spread Net', ic: 'widen', d: 'Takes in one square more all round.', ok: c => ['ring', 'spot'].includes(c.area) && !c.empty && c.rad < 3 || c.area === 'front' || c.area === 'one' && c.aim === 'near', m: c => { if (c.area === 'front') { c.area = 'horse'; c.tx = c.tx.replace('3 squares in front', '5 squares in front and beside you'); } else if (c.area === 'one') { c.area = 'front1'; c.tx = c.tx.replace(/one next to you/, 'three side by side').replace('shove it', 'shove them'); } else { c.rad++; c.tx = c.tx.replace('next to you', 'within {rad}').replace('round a square', 'within {rad} of a square'); } } },
  two: { n: 'Double Handful', ic: 'multishot', d: 'Takes one more body.', ok: c => c.stop || c.most || c.area === 'one' && c.aim === 'foe', m: c => { if (c.stop) { c.stop++; c.tx = c.tx.replace('First in a line', 'First two in a line').replace('drag it', 'drag them'); } else if (c.most) c.most++; else { c.also = (c.also || 0) + 1; c.tx = c.tx.replace(/\b(Hit one|One) within/, (m, w) => w === 'One' ? 'Two within' : 'Hit two within'); } } },
  through: { n: 'Bodkin', ic: 'forking', d: 'Goes through everybody in its line.', ok: c => c.stop, m: c => { c.stop = 0; c.tx = c.tx.replace('First in a line', 'Everyone in a line').replace('drag it', 'drag them'); } },
  narrow: { n: 'The Narrows', ic: 'focus', d: 'Takes only one body, twice as hard.', ok: c => c.v && c.area !== 'one' && !c.stop, m: c => { c.only = 1; c.v *= 2; c.tx += ' Only one is hit.'; } },
  shove: { n: 'Weather Board', ic: 'arcane', d: 'Shoves what it hits a square.', ok: c => (c.v || c.by) && !c.pull && (c.push || 0) < 9, m: c => { c.push = (c.push || 0) + 1; } },
  tow: { n: 'Tow Line', ic: 'horde', d: 'Drags what it hits a square towards you.', ok: c => (c.v || c.by) && !c.push && !c.pull && c.aim !== 'near', m: c => { c.pull = 1; } },
  face: { n: 'Tap on the Shoulder', ic: 'frailty', d: 'What it hits turns its back on you.', ok: c => !c.keg && !c.trap && (c.v || c.by || c.fx), m: c => { c.face = 1; } },
  echo: { n: 'Echoing', ic: 'echoing', d: 'Lands again at the start of your next turn, on the same ones, for half.', ok: c => c.v && !c.flare, m: c => { c.late = .5; } },
  swell: { n: 'Rising Swell', ic: 'frenzy', d: 'As your third card or later in a turn, it lands twice.', ok: c => !c.each && (c.v || c.by || c.guard), m: c => { c.swell = 1; } },
  early: { n: 'Shallow Breath', ic: 'thrift', d: 'As your first card in a turn, it costs 1 less.', ok: c => c.cost > 1, m: c => { c.early = 1; } },
  slow: { n: 'Dead Weight', ic: 'brutality', d: 'Costs 1 more and lands twice.', ok: c => !c.each && (c.v || c.by || c.guard) && c.cost < 3, m: c => { c.cost++; c.rep = (c.rep || 1) + 1; } },
  hand: { n: 'Bad Company', ic: 'savagery', d: 'Your hired hand strikes what it hits, if they can reach.', ok: c => !c.keg && !c.trap && (c.v || c.by || c.fx), m: c => { c.follow = 1; } },
  back: { n: 'Comes Back', ic: 'multiplicity', d: 'If it kills, it comes back to your hand. Once a turn.', ok: c => c.v || c.by, m: c => { c.ret = 1; } },
  hold: { n: 'Old Hand', ic: 'ascendant', d: 'Stays in your hand until you play it, without using your keep.', ok: () => 1, m: c => { c.stay = 1; } },
  walk: { n: 'Sure Feet', ic: 'thrift', d: 'After it, you may walk a square for free.', ok: c => c.aim !== 'step', m: c => { c.walk = 1; } },
  fork: { n: 'Copper Wire', ic: 'overcharge', d: 'Jumps to one more next to the first, for half.', ok: c => c.v && (c.area === 'one' || c.stop), m: c => { c.fork = 1; } },
  lit: { n: 'Kindle', ic: 'kindle', d: 'Leaves fire on the squares it hits.', ok: c => c.v && !c.fire && !c.flare, m: c => { c.fire = 1; } },
  gut: { n: 'Gutting', ic: 'lacerate', d: 'From behind, it also leaves 5 Bleed.', ok: c => c.v || c.by, m: c => { c.backFx = { bleed: 5 }; } },
  rime: { n: 'Rimebind', ic: 'rimebind', d: 'Leaves 1 Chill.', ok: c => c.v || c.by, m: c => { c.fx = { ...c.fx, chill: (c.fx?.chill || 0) + 1 }; } },
  wall: { n: 'Lamprey', ic: 'vampiric', d: 'You gain 3 Guard for each one it hits.', ok: c => !c.keg && !c.trap && (c.v || c.by || c.fx), m: c => { c.guardHit = (c.guardHit || 0) + 3; } },
  first: { n: 'Whetted', ic: 'keen', d: 'Against somebody unhurt, counts as from behind.', ok: c => c.v || c.by, m: c => { c.fresh = 1; } },
};
for (const k in RIGS) RIGS[k].id = k;

// ---------- monsters: two kinds of blow ----------
// go: a STRIKE. Aimed at somebody: it walks up and hits if it can reach. Without go: a SLAM on the ground. Its squares are red and whoever stands there is hit, monsters too
// n: turns until it lands. q: the one question it asks you. w: what it counts for when a pack is made up. t: the first tier it is met. small: 0.5 of a body
const FOES = {
  husk: { n: 'Husk', hp: 11, mv: 2, w: 1, blow: { k: 'jab', d: 12, go: 1 }, q: 'Take it, block it, or be somewhere else?', d: 'Walks up to 2 squares and strikes whoever is nearest.' },
  hound: { n: 'Tidehound', hp: 8, mv: 3, w: 1, blow: { k: 'lunge', d: 9, go: 1, fx: { bleed: 2 } }, q: 'Do you still run when running costs you?', d: 'Springs two squares in a line and leaves Bleed.' },
  skitter: { n: 'Skitter', hp: 4, mv: 3, w: .4, small: 1, blow: { k: 'jab', d: 5, go: 1 }, q: 'Which way do they all have to come?', d: 'Weak alone. They come in numbers.' },
  archer: { n: 'Drowned Archer', hp: 9, mv: 1, w: 1, blow: { k: 'shot', d: 12, go: 1 }, q: 'Whom can you put in the way?', d: 'Shoots in a straight line at any distance. A rock or a body in the way stops it. After 3 turns without a shot he comes looking, through deep water if need be.' },
  crab: { n: 'Shellback', hp: 12, mv: 2, w: 1.2, shell: 1, blow: { k: 'jab', d: 13, go: 1 }, q: 'How do you get behind it?', d: 'Its shell takes 70% off everything from the front.' },
  acolyte: { n: 'Drowned Deacon', hp: 9, mv: 1, w: 1, blow: { k: 'cross', d: 10, fx: { exposed: 2 } }, q: 'Can his friends stand where you did?', d: 'Curses a cross of squares from anywhere. It leaves you Exposed.' },
  lamplighter: { n: 'Lamplighter', hp: 8, mv: 1, w: 1, t: 2, blow: { k: 'light', might: 3 }, alt: { k: 'drop', d: 6, fx: { burn: 2 } }, q: 'Cut the source, or the strongest?', d: 'Gives another monster Might every second turn. On the others he drops burning oil on your square.' },
  whaler: { n: 'Harpooner', hp: 12, mv: 1, w: 1.3, t: 3, blow: { k: 'shot', d: 9, go: 1, pull: 2 }, q: 'Where do you want to be dragged from?', d: 'His harpoon drags you 2 squares to him, and half of your Guard is lost. After 3 turns without a shot he comes looking, through deep water if need be.' },
  brute: { n: 'Barnacle Brute', hp: 26, mv: 2, w: 2.2, t: 3, big: 1, blow: { k: 'arc', d: 31, n: 2 }, q: 'Whose head will it land on in two turns?', d: 'Takes two turns to swing. He turns to follow you until the last one.' },
  netter: { n: 'Net Maker', hp: 10, mv: 1, w: 1, t: 3, blow: { k: 'net', d: 8, fx: { chill: 2 } }, q: 'What if your free square is gone next turn?', d: 'Throws a net over three squares by three. It leaves you Chilled.' },
  bloater: { n: 'Bloater', hp: 9, mv: 2, w: 1, t: 2, pop: 12, blow: { k: 'burst', d: 12, n: 2 }, q: 'Where should it be when it goes?', d: 'Goes off when it dies or is ready, and hits everyone next to it.' },
  wisp: { n: 'Lost Keeper', hp: 7, mv: 2, w: 1, t: 2, blow: { k: 'mend', heal: 5 }, alt: { k: 'shot', d: 8, go: 1 }, q: 'Who should be standing next to him?', d: 'Every second turn he heals whoever is nearest to him.' },
  potter: { n: 'Potman', hp: 12, mv: 1, w: 1.2, t: 3, blow: { k: 'pot', d: 9, cage: 1, n: 2 }, q: 'Whom would you rather see in the pot?', d: 'Throws a crab pot that lands in two turns. You draw a card less if it catches you. A monster it catches misses a turn.' },
  eels: { n: 'Eel Knot', hp: 11, mv: 2, w: 1.2, t: 3, split: 1, blow: { k: 'jab', d: 10, go: 1 }, q: 'One big hit, or two small problems?', d: 'A hit that does not kill it splits it in two.' },
  stoker: { n: 'Stoker', hp: 14, mv: 1, w: 1.4, t: 4, pop: 23, blow: { k: 'burst', d: 23, n: 3 }, popFx: { burn: 3 }, q: 'Kill him now, or shove him into them?', d: 'Goes off in three turns, or when he dies, and leaves Burn.' },
  chorister: { n: 'Chorister', hp: 8, mv: 2, w: .8, t: 4, choir: 1, blow: { k: 'jab', d: 9, go: 1 }, q: 'Can you hit them all at once?', d: 'What one takes is shared between all of them.' },
  bearer: { n: 'Pallbearer', hp: 21, mv: 2, w: 1.8, t: 5, raise: 1, blow: { k: 'jab', d: 16, go: 1 }, q: 'Who has to die first?', d: 'While it stands, the first to die gets up again.' },
  leech: { n: 'Sick Nurse', hp: 14, mv: 2, w: 1.5, t: 5, latch: 3, blow: { k: 'jab', d: 9, go: 1, fx: { poison: 2 } }, q: 'How long will you let her?', d: 'Each time she hurts you she heals, hits harder and leaves Poison.' },
  cart: { n: 'Bone Cart', hp: 16, mv: 0, w: 1.4, t: 4, blow: { k: 'roll', d: 29, n: 2 }, q: 'Who is standing in its road?', d: 'Waits a turn, then rolls to the far end and crushes whoever is in the way.' },
  ray: { n: 'Glass Ray', hp: 15, mv: 2, w: 1.4, t: 5, learn: 1, blow: { k: 'lunge', d: 12, go: 1 }, q: 'What else can you do?', d: 'A card that has hit it before does 70% less to it.' },
  buoy: { n: 'Buoy Maid', hp: 21, mv: 0, w: 1.6, t: 5, cover: 1, blow: { k: 'light', might: 2 }, q: 'Her first, or move the others away from her?', d: 'Takes half of what is meant for those next to her.' },
  // the six rivals: they want what you want. Never more than one a map, and always carrying something
  r_ferryman: { n: 'Coll Braddock', rival: 1, big: 1, hp: 44, mv: 1, w: 3, t: 5, q: 'How far will you let him pull you?', d: 'Hauls you in with his boathook, then swings his oar.', loop: [{ k: 'shot', d: 6, go: 1, pull: 3 }, { k: 'arc', d: 24, n: 1 }] },
  r_widow: { n: 'Dorcas Vine', rival: 1, hp: 34, mv: 2, w: 3, t: 5, q: 'Can you be quick about it?', d: 'Each of her gifts leaves Poison. She is in no hurry.', loop: [{ k: 'shot', d: 6, go: 1, fx: { poison: 4 } }, { k: 'net', d: 5, fx: { poison: 3, weak: 1 } }] },
  r_diver: { n: 'Silas Oake', rival: 1, big: 1, hp: 40, mv: 2, w: 3, t: 5, shell: 1, q: 'Who is behind whom?', d: 'His diving dress takes 70% off everything from the front. He holds his breath, then comes up hard.', loop: [{ k: 'jab', d: 14, go: 1 }, { k: 'shell', guard: 12 }, { k: 'slam', d: 20, n: 1 }] },
  r_twins: { n: 'The Misses Tarn', rival: 1, split: 1, hp: 40, mv: 3, w: 3, t: 5, q: 'What if there were two of her?', d: 'Hurt one and there are two.', loop: [{ k: 'jab', d: 12, go: 1 }, { k: 'lunge', d: 10, go: 1, fx: { bleed: 2 } }] },
  r_magistrate: { n: 'Magistrate Quill', rival: 1, hp: 36, mv: 1, w: 3, t: 5, q: 'Do you interrupt him?', d: 'Reads the charge, then passes sentence on you. The second is much worse if you are still Exposed.', loop: [{ k: 'cross', d: 5, fx: { exposed: 3 } }, { k: 'howl', might: 2 }, { k: 'shot', d: 18, go: 1 }] },
  r_boy: { n: 'Wilf', rival: 1, hp: 26, mv: 4, w: 3, t: 5, q: 'Is he worth chasing?', d: 'Throws what he finds, and keeps away from you. Drive him into a corner.', loop: [{ k: 'pot', d: 8, cage: 1, n: 1 }, { k: 'drop', d: 13 }] },
};
// ---------- bosses: a loop of shown steps, with a turn in the middle (at half life the loop changes) ----------
// a shove, a drag or a light turns him a quarter, once a turn, and what he winds up goes with him (swing in fight.js). cut: what comes to nothing if he is turned while he does it. crash: a charge that hits nobody leaves him Exposed. cool: no Might beside deep water. room: what lies in his room for certain. house: from tier 5 on, by: who sleeps beside him, up: who comes up through the hatches t turns after they wake (SHORE.PAR.file: life and blows of the rank and file)
// k: claw (strike, 2 deep), slam (r: two squares each way from you, corners cut), broad (runs his two columns), ring (all next to him), outer (everywhere but next to him), rows, cols (every second one), pull, shell, call, howl (Might for all), mend
const BOSS = {
  b_crab: { n: 'Old Barnabas', hp: 95, mv: 2, house: { by: ['crab', 'crab'], up: ['skitter', 'skitter'] }, q: 'Which way should he be facing when he runs?', d: 'A crab that lives in a wrecked ship. Too heavy to move, but a shove turns him, and his slam and his charge go where he looks. Each time round he gains Might.', loop: [{ k: 'claw', d: 21, go: 1 }, { k: 'slam', r: 2, d: 31, n: 2 }, { k: 'shell', guard: 8, call: ['husk', 2] }, { k: 'broad', d: 26, n: 2, fx: { exposed: 2 } }] },
  b_brute: { n: 'The Bellringer', hp: 94, mv: 1, cut: ['call'], house: { by: ['hound', 'hound'], up: ['hound'] }, q: 'Do you stop his call, or use the time?', d: 'He rings, and somebody comes. Turn him while he rings and nobody does. Stand close when the bell sounds: only the far ground shakes.', loop: [{ k: 'call', call: ['hound', 1] }, { k: 'outer', d: 25, n: 2 }, { k: 'claw', d: 21, go: 1 }, { k: 'howl', might: 2 }] },
  b_saint: { n: 'Saint Undertow', hp: 95, mv: 2, room: { rock: 2 }, house: { by: ['acolyte', 'husk'], up: ['husk'] }, q: 'What will you hold on to when the tide goes out?', d: 'The tide goes out and takes you with it, unless a rock is in the way. Then it comes back in rows. Turn him and the rows change places.', loop: [{ k: 'pull', d: 10, pull: 4 }, { k: 'ring', d: 30 }, { k: 'rows', d: 22, n: 2, fx: { chill: 1 } }, { k: 'claw', d: 16, go: 1 }] },
  b_dredge: { n: 'The Dredger', hp: 102, mv: 1, house: { by: ['husk', 'husk'], up: ['husk', 'husk'] }, q: 'Who else can go in the bucket?', d: 'His chain drags everybody closer. His bucket hits all next to him, and what it does is shared out between them. Turn him and his columns change places.', loop: [{ k: 'call', call: ['skitter', 4] }, { k: 'pull', d: 9, pull: 3, all: 1 }, { k: 'ring', d: 40, n: 2, share: 1 }, { k: 'cols', d: 24, n: 1 }] },
  b_witch: { n: 'The Kilnwife', hp: 92, mv: 1, house: { by: ['husk', 'husk'], up: ['stoker'] }, q: 'Where should her Stoker be when he goes off?', d: 'Bakes the ground, and every loaf leaves fire. Turn her and the loaf comes down where she looks. Her Stoker hurts her too if he goes off beside her.', loop: [{ k: 'slam', r: 2, d: 18, fire: 1, fx: { burn: 3 } }, { k: 'cols', d: 18, n: 2, fx: { burn: 2 } }, { k: 'call', call: ['stoker', 1] }, { k: 'mend', heal: 8 }] },
  b_moth: { n: 'Mother Mildew', hp: 92, mv: 2, house: { by: ['leech', 'husk'], up: ['husk'] }, q: 'How long can you let it add up?', d: 'Nothing she does hurts much today. Her Bloaters hurt her as well if they go off beside her.', loop: [{ k: 'outer', d: 5, fx: { poison: 4 } }, { k: 'claw', d: 11, go: 1, fx: { poison: 4 } }, { k: 'call', call: ['bloater', 2] }, { k: 'ring', d: 22, n: 2 }] },
  b_worm: { n: 'Vael, the Lamprey King', hp: 88, mv: 3, latch: 4, crash: 1, house: { by: ['eels', 'eels'], up: ['skitter', 'skitter'] }, q: 'Where will he be looking when he charges?', d: 'What he bites out of you heals him and makes him stronger. A charge that hits nobody leaves him Exposed.', loop: [{ k: 'claw', d: 16, go: 1 }, { k: 'claw', d: 18, go: 1 }, { k: 'broad', d: 26, n: 2 }, { k: 'shell', guard: 7 }] },
  b_isolde: { n: 'Isolde Without Shore', hp: 88, mv: 2, house: { by: ['archer', 'husk'], up: ['husk'] }, q: 'Dare you stand level with her?', d: 'She rows. Only the rows she sits in stay dry, and from there her own hand reaches you. Turn her while she rows and it is her columns that stay dry.', loop: [{ k: 'oars', d: 12 }, { k: 'rows', d: 13, odd: 1 }, { k: 'pull', d: 7, pull: 4 }, { k: 'claw', d: 19, go: 1, fx: { chill: 2 } }] },
  b_furnace: { n: 'The Furnace Below', hp: 106, mv: 1, heat: 2, cool: 1, room: { deep: 2 }, house: { by: ['husk', 'husk'], up: ['stoker', 'husk'] }, q: 'Can you keep him by the water?', d: 'Everything he does burns, and he gains Might every turn. Beside deep water he gains none.', loop: [{ k: 'ring', d: 21, fx: { burn: 3 } }, { k: 'slam', r: 2, d: 25, n: 1, fire: 1, fx: { burn: 3 } }, { k: 'claw', d: 19, go: 1 }, { k: 'cols', d: 18, n: 1, fx: { burn: 2 } }] },
  b_tide: { n: 'The Gravetide', hp: 108, mv: 2, house: { by: ['husk', 'hound'], up: ['husk', 'hound'] }, q: 'Everything you have learned, in what order?', d: 'It comes in, it goes out, and it remembers everybody. Turn it and its rows change places, and its charge runs the other way, over its own Pallbearer if he is there.', loop: [{ k: 'rows', d: 25, n: 1 }, { k: 'pull', d: 11, pull: 4 }, { k: 'ring', d: 30 }, { k: 'call', call: ['bearer', 1] }, { k: 'broad', d: 34, n: 2, fx: { exposed: 2 } }] },
  b_harbour: { n: 'The Harbourmaster', hp: 120, mv: 2, cut: ['call', 'howl'], house: { by: ['husk', 'archer'], up: ['husk'] }, q: 'What is he counting?', d: 'He keeps the book. Every third turn he collects. Turn him while he counts and he gives no Might, or while he calls and nobody comes.', loop: [{ k: 'claw', d: 20, go: 1, fx: { bleed: 3 } }, { k: 'cols', d: 22, n: 1 }, { k: 'outer', d: 30, n: 2 }, { k: 'call', call: ['whaler', 2] }, { k: 'howl', might: 3 }] },
  b_council: { n: 'The Town Council', hp: 90, mv: 2, cut: ['howl'], house: { by: ['chorister', 'chorister', 'chorister'], up: ['husk', 'husk'] }, q: 'Which motion do you let pass?', d: 'They vote. Money first, then you. Turn them while they vote money and the motion falls. Their pot and their slam come down where they look.', loop: [{ k: 'howl', might: 3 }, { k: 'claw', d: 22, go: 1 }, { k: 'pot', d: 18, cage: 2 }, { k: 'call', call: ['chorister', 3] }, { k: 'slam', r: 2, d: 32, n: 1 }] },
  b_wheel: { n: 'The Mill Wheel', hp: 86, mv: 0, house: { by: ['husk', 'husk'], up: ['husk', 'husk'] }, q: 'Can you walk in step with it?', d: 'It cannot walk. It turns, and the gap between its blades moves a column each turn, to the edge and back. Shove it and the gap moves one more.', loop: [{ k: 'comb', d: 13 }, { k: 'comb', d: 13 }, { k: 'comb', d: 13 }, { k: 'pull', d: 8, pull: 5 }, { k: 'ring', d: 24 }] },
};
// true of every boss, for the page about him: the first of a rival as well
const BOSSWAYS = ['More than three squares away from you he walks a square further, and comes closer while he winds up.', 'Hit from behind, he turns to face you once all of that card has landed. Once a turn.', `Burn, Poison or Bleed takes ${Math.round(T10.bite * 100)}% of his full life at most at one time.`, 'The first time he is under half of his life, he shakes off half of his Burn, Poison and Bleed.',
  `He has footing: until ${SAYS.num(T10.foot.boss)} different ways have shaken him, no turn takes more than ${SAYS.part(T10.footBoss)} of his full life. Then he goes down, and all that was held back lands. He misses a turn and is Exposed. You have ${SAYS.num(T10.footBack)} more ${T10.footBack === 1 ? 'turn' : 'turns'} before he finds his footing again, and each time it takes one more way.`,
  'From tier 5 he no longer waits once he is under half of his life: what takes two turns lands in one.'];
// what a rare or fine one carries: one trait each, and what they wear drops
const TRAITS = {
  swift: { n: 'Swift', d: 'Walks a square further.' }, stone: { n: 'Stoneclad', d: 'Gains Guard every turn.' }, savage: { n: 'Savage', d: 'Gains Might every turn.' },
  burst: { n: 'Bursting', d: 'Goes off when it falls, and hits everyone next to it.' }, mend: { n: 'Mending', d: 'Heals a little every turn.' }, warded: { n: 'Warded', d: 'The first hit each turn does it no harm.' },
};

// ---------- the hired hand ----------
// reach: near, line, area (throws at a square within 4), back (comes up behind). job: what is his alone
const HIRES = {
  bram: { n: 'Bram Tolley', job: 'Deckhand. Holds a gap.', art: 'deckhand', hp: 32, mv: 2, atk: 4, reach: 'near', guard: 6, taunt: 1, d: 'Hits for {atk} and takes {guard} Guard. Monsters next to him go for him instead of you.', rung: 3 },
  nan: { n: 'Nan Quill', job: 'Harpoon gunner. Moves them about.', art: 'gunner', hp: 24, mv: 2, atk: 5, reach: 'line', guard: 0, push: 1, ask: 1, d: 'Fires in a straight line at any distance for {atk}. Whoever you order her to hit is shoved a square as well. She keeps off red squares.', rung: 3 },
  kit: { n: 'Kit Marlow', job: 'Powder boy. Wants them in a crowd.', art: 'powder', hp: 20, mv: 2, atk: 4, reach: 'area', guard: 0, on: { burn: 2 }, d: 'Throws a keg at the thickest of them: {atk} to everyone round it, and {burn} Burn. On one alone he wastes half, and nothing burns.', rung: 8 },
  ned: { n: 'Ned Pardoe', job: 'Netmender. Buys you a turn.', art: 'net', hp: 26, mv: 2, atk: 2, reach: 'line', guard: 2, on: { chill: 2 }, d: 'Nets the first in a line for {atk} and leaves 2 Chill. One more, and it freezes.', rung: 8 },
  ada: { n: 'Ada Finch', job: 'Lamp girl. Shows you where to hit.', art: 'lamp', hp: 22, mv: 3, atk: 2, reach: 'near', guard: 3, on: { exposed: 1 }, cower: 1, d: 'Holds her lamp to one of them: {atk}, and Exposed until your next turn ends. Nobody goes for her first.', rung: 14 },
  ives: { n: 'Tom Ives', job: 'Diver. Comes up behind the furthest.', art: 'diver', hp: 28, mv: 9, atk: 5, reach: 'back', guard: 0, d: 'Comes up behind the one furthest from you and hits for {atk}, twice that from behind.', rung: 14 },
};
// two of these each, chosen in their own tab. for: only that hand
const OATHS = {
  twice: { n: 'Paid Double', d: 'Strikes twice.', at: 14 }, share: { n: 'Shoulder to Shoulder', d: 'Gets half the Guard your Guard cards give you.', at: 4 }, word: { n: 'On Your Word', d: 'When you play a Guard card, strikes at once if anybody is in reach.', at: 8 },
  oil: { n: 'Shared Oilskin', d: 'You gain 5 Guard at the end of your turn while they stand next to you.', at: 4 }, mark: { n: 'Good Eye', d: 'What they hit is Exposed until your next turn ends. With Ada Finch, a turn longer.', at: 8 }, last: { n: 'Never Heard to Complain', d: 'Once a fight, a blow that would drop them leaves them on 1.', at: 4 },
  grudge: { n: 'Long Memory', d: 'Gains 2 Might each time a blow meant for you hits them.', at: 8 }, bucket: { n: 'Bucket of Eels', d: 'What they hit also takes 3 Poison.', at: 14 },
};

// ---------- rules. One table for stones, item lines, named items, dangers and powers below: S.r[id] = how many times over ----------
// Two forms. f: read by name in fight.js, d says it. Or on: what sets it off, do: what happens, lim: times a turn, if: only when.
// on: kill hit back guard walk held start fight shove bump word:x third empty hurt block short mstrike mfall wordkill behindwalk
// do: [what, how much, to whom]. Whom: it (the one it happened to), near (all next to you), by (all awake within T10.spread of it, 12.0: they stand further apart than they did), all, far (a random... never: the furthest), me
const RULES = {
  // the Wall: Guard
  keep: { f: 1, d: 'Your first square in a turn costs no Guard. Walk no further and Guard up to your full life stays whole. Keep the Count spends none of it, and hits everyone next to you.' },
  spike: { f: 1, d: 'Whoever a card of yours hit this turn takes half of what your Guard blocks of their blow. With Rooted, all of it.' },
  gsharp: { on: 'guard', do: [['hit', 2, 'near']], lim: 3 },
  gfirst: { on: 'fight', do: [['guard', 8]] },
  gblock: { on: 'block', do: [['might', 1], ['guard', 3]], lim: 2 },
  gheld: { on: 'held', do: [['guard', 8]] },
  gdraw: { on: 'guard', if: 'third', do: [['draw', 1]], lim: 1, also: 'A blow your Guard stops whole also takes Burn, Poison and Bleed off you.' },
  // the Ledger: Bleed
  blood: { f: 1, d: 'Bleed on monsters no longer falls.' },
  bdraw: { on: 'wordkill:bleed', do: [['draw', 1], ['breath', 1]], lim: 2 },
  bbehind: { on: 'back', do: [['bleed', 3, 'it']], lim: 3 },
  bspread: { on: 'kill', if: 'bleed', do: [['bleed', 4, 'by']], lim: 3 },
  bguard: { on: 'word:bleed', do: [['guard', 2]], lim: 4 },
  bshove: { on: 'shove', do: [['bleed', 2, 'it']], lim: 4 },
  bcut: { f: 1, d: 'Bleeding monsters also take their Bleed when they strike.' },
  bheir: { f: 1, d: 'When a bleeding monster dies, its Bleed goes to the nearest one left.' },
  // the Yard: shoves
  slam: { f: 1, d: 'Anything shoved into something takes 10, not 4. A boss takes it up to 3 times a turn, not once.' },
  ydraw: { on: 'bump', do: [['draw', 1]], lim: 1 },
  yring: { on: 'bump', do: [['hit', 6, 'by']], lim: 3 },
  yguard: { on: 'shove', do: [['guard', 5]], lim: 3 },
  yballast: { f: 1, d: 'What you shove into something also takes your Guard.' },
  yfar: { f: 1, d: 'Everything you shove goes a square further.' },
  yface: { f: 1, d: 'What you shove or drag ends with its back to you. Whoever stands so within 3 squares when you end your turn is Weakened.' },
  // the Kiln: Burn
  fuse: { f: 1, d: 'Burn on monsters does no harm but doubles each turn, and burners hit 30% softer. When it reaches their life, they go up and set fire to every square round them. A boss goes up when it reaches half of his full life. He loses that much, and a quarter of the fire is left. What his footing holds back lands when he goes down.' },
  catch: { f: 1, d: 'At the end of their turn, Burn spreads to every monster within 2 squares of it.' },
  torch: { f: 1, d: 'You leave fire on every square you walk out of. Fire on the ground does not burn you.' },
  kdraw: { on: 'wordkill:burn', do: [['draw', 1], ['breath', 1]], lim: 2 },
  kguard: { on: 'start', per: 'burn', do: [['guard', 3]] },
  kfirst: { on: 'fight', do: [['burn', 3, 'all']] },
  khit: { on: 'hit', if: 'burn', do: [['burn', 1, 'it']], lim: 4 },
  // the Lamp: turning them on each other
  triple: { f: 1, d: 'Monsters who hit each other do three times the damage.' },
  lexpose: { on: 'short', do: [['exposed', 1, 'it']], lim: 3 },
  lweak: { on: 'fight', do: [['weak', 2, 'all']] },
  lown: { on: 'own', do: [['nbreath', 1]], lim: 1 },
  lopen: { f: 1, d: 'When a red square goes off and misses you, you have a quarter of its damage as Guard next turn.' },
  lpull: { on: 'word:exposed', do: [['hit', 3, 'it']], lim: 3 },
  llong: { f: 1, d: 'Exposed and Weakened on monsters last a turn longer.' },
  // the Spire: Shock
  arc: { f: 1, d: 'Shock jumps to anybody, however far. It goes first to a boss, or to whoever stands in shallows or next to a rod, and lands on them from behind, then to a captain. With nobody to jump to, it strikes the same one again in full.' },
  sthird: { on: 'third', do: [['shock', 1, 'rods']], lim: 1 },
  sguard: { on: 'jump', do: [['guard', 3]], lim: 4 },
  skill: { on: 'kill', if: 'shock', do: [['shock', 1, 'by']], lim: 3 },
  sbreath: { on: 'jump', do: [['breath', 1]], lim: 1 },
  shit: { on: 'word:shock', do: [['hit', 2, 'it']], lim: 4 },
  sstart: { on: 'fight', do: [['shock', 2, 'lead']] },
  // the Long Count: cards
  keep2: { f: 1, d: 'You keep 3 cards at the end of a turn, not 1.' },
  cthird: { on: 'third', do: [['breath', 1]], lim: 1 },
  cempty: { on: 'empty', do: [['draw', 2]], lim: 1 },
  cfour: { on: 'third', do: [['hit', 3, 'near']], lim: 1 },
  ckill: { on: 'kill', do: [['draw', 1]], lim: 3 },
  cfirst: { on: 'fight', do: [['draw', 2]] },
  czero: { f: 1, d: 'Cards that cost nothing also give 3 Guard.' },
  // the Marsh: Poison
  brew: { f: 1, d: 'Poison on monsters no longer falls.' },
  pspread: { on: 'kill', if: 'poison', do: [['poison', 3, 'all']], lim: 3 },
  pweak: { on: 'word:poison', do: [['weak', 1, 'it']], lim: 3 },
  pdraw: { on: 'wordkill:poison', do: [['draw', 1], ['breath', 1]], lim: 2 },
  pback: { on: 'back', do: [['poison', 5, 'it']], lim: 3 },
  pguard: { on: 'start', per: 'poison', do: [['guard', 2]] },
  pwalk: { on: 'behindwalk', do: [['poison', 2, 'it']], lim: 3 },
  // the Back Stairs: walking and backs
  stairs: { f: 1, d: 'You have 2 free squares a turn, not 1, and playing a card does not end them. Walking does not make you bleed.' },
  carry: { f: 1, d: 'Half your Guard comes with you when you walk.' },
  wback: { on: 'back', do: [['breath', 1], ['guard', 6]], lim: 1 },
  wguard: { on: 'walk', do: [['guard', 4]], lim: 3 },
  wkill: { on: 'kill', do: [['step', 1]], lim: 2 },
  wbehind: { f: 1, d: 'From behind, you hit for two and a half times, not twice. Whoever has his back to you within 3 squares when you end your turn is Weakened.' },
  wside: { f: 1, d: 'From the side, you hit half as hard again.' },
  // the Parish: whoever fights beside you
  second: { f: 1, d: 'Whoever fights beside you strikes twice.' },
  hguard: { on: 'mstrike', do: [['guard', 3]], lim: 3 },
  hmark: { on: 'mstrike', do: [['exposed', 1, 'it']], lim: 2 },
  hkill: { on: 'kill', do: [['mheal', 5]], lim: 3 },
  hword: { on: 'guard', do: [['mstrike', 1]], lim: 1 },
  hpile: { f: 1, d: 'You hit half as hard again when somebody of yours stands next to your target, and twice as hard when they stand straight across it from you.' },
  hbreath: { on: 'mkill', do: [['nbreath', 1]], lim: 1 },
  // the Ice House: Chill
  shatter: { f: 1, d: 'Frozen monsters take double from every hit, and stay frozen a turn longer.' },
  iguard: { on: 'word:chill', do: [['guard', 2]], lim: 4 },
  ihit: { on: 'word:chill', do: [['hit', 2, 'it']], lim: 4 },
  ikill: { on: 'kill', if: 'chill', do: [['chill', 1, 'by']], lim: 3 },
  istart: { on: 'fight', do: [['chill', 1, 'all']] },
  ishove: { on: 'shove', do: [['chill', 1, 'it']], lim: 2 },
  iblock: { on: 'block', do: [['chill', 1, 'it']], lim: 2 },
  // the Bell: Might
  loud: { f: 1, d: 'Your Might also adds to every Guard card.' },
  mkill: { on: 'kill', do: [['might', 1]], lim: 3 },
  mheld: { on: 'held', do: [['might', 1]] },
  mhurt: { on: 'hurt', do: [['might', 2]], lim: 2 },
  mstart: { on: 'fight', do: [['might', 2]] },
  mthird: { on: 'third', do: [['tmight', 3]], lim: 1 },
  mhired: { f: 1, d: 'Your Might is theirs too, whoever fights beside you.' },
  // the Gate: how a fight begins
  first: { f: 1, d: 'Your first card in a fight costs nothing and lands twice.' },
  ghush: { f: 1, d: 'Sleepers take three times from a hit, not twice, and companies wake a square later.' },
  gexp: { on: 'fight', do: [['exposed', 1, 'all']] },
  gbreath: { on: 'fight', do: [['breath', 1]] },
  gfresh: { f: 1, d: 'You hit monsters who are unhurt for 3 more.' },
  gstep: { on: 'fight', do: [['step', 2]] },
  ghunt: { on: 'wakes', do: [['hit', 4, 'all']], lim: 1 },
  // the Infirmary: life
  lastrope: { f: 1, d: 'Below half your life you draw a card more and have 1 more breath.' },
  vkill: { on: 'packdown', do: [['heal', 3]], lim: 1 },
  vflask: { f: 1, d: 'A flask also gives you 15 Guard and draws a card.' },
  vclean: { f: 1, d: 'Chill, Exposed and Weakened on you fall twice as fast. Burn on you goes out once it has burned you.' },
  vone: { f: 1, d: 'Once a map, a blow that would drop you leaves you on 1.' },
  vextra: { f: 1, d: 'You carry one more flask.' },
  vhurt: { on: 'hurt', do: [['guard', 5]], lim: 1 },
  // the Winch: breath
  fourth: { f: 1, d: 'You have 4 breath. You draw 3 cards, not 4.' },
  save: { f: 1, d: 'Breath you do not spend is kept for next turn, 1 at most.' },
  bkill: { on: 'kill', do: [['breath', 1]], lim: 3 },
  bheld: { f: 1, d: 'Hold your square for two turns running and have 1 more breath.' },
  bshort: { on: 'short', do: [['nbreath', 1]], lim: 1 },
  bspend: { f: 1, d: 'Cards that cost 2 give 5 Guard.' },
  bfree: { f: 1, d: 'Every fourth turn of a fight, your first card costs nothing.' },
  // only on things with a name
  fleet: { f: 1, d: 'Burn the Boats also takes half as much from everyone next to each fire.' }, fourdead: { f: 1, d: 'Four of the dead can stand with you, not three.' }, thunder2: { f: 1, d: 'Thunder comes with your second card as well as your third.' }, thunderall: { f: 1, d: 'Thunder hits everyone awake.' },
  solo: { f: 1, d: 'Nobody fights beside you. You have 1 more breath.' }, nofree: { f: 1, d: 'You have no free square. You draw a card more.' }, venge: { on: 'mfall', do: [['might', 2], ['draw', 1]], lim: 1 }, moor: { f: 1, d: 'Nobody can drag or shove you.' }, sagain: { on: 'jump', do: [['shock', 1, 'it']], lim: 1 }, dread: { f: 1, d: 'Whoever stands next to you hits 30% softer.' }, burnback: { on: 'hurt', do: [['burn', 4, 'it']], lim: 3 }, chillback: { on: 'hurt', do: [['chill', 1, 'it']], lim: 3 }, shockback: { on: 'block', do: [['shock', 1, 'it']], lim: 3 }, poisonback: { on: 'hurt', do: [['poison', 4, 'it']], lim: 3 }, flaskfull: { on: 'packdown', do: [['flask', 1]], lim: 1 },
};
// names for the ones that stand in the tree: 15 places, three for each class (CLASSW), the first rule is that of the great stone
const WARDS = [
  { id: 'wall', n: 'The Sea Wall', c: '#c9a66b', r: ['keep', 'spike', 'gsharp', 'gfirst', 'gblock', 'gdraw', 'gheld'], nm: ['Rooted', 'Hooks Outward', 'Elbows', 'Up Before Them', 'Is That All', 'Third Coat', 'Settled'], s: 'guard' },
  { id: 'ledger', n: 'The Counting House', c: '#b5504a', r: ['blood', 'bdraw', 'bbehind', 'bspread', 'bguard', 'bshove', 'bheir'], nm: ['Long Ledger', 'Paid in Full', 'Red Between the Shoulders', 'Runs in the Family', 'Wet Ink', 'Rough Handling', 'Last Entry'], s: 'craft' },
  { id: 'yard', n: 'The Breaker’s Yard', c: '#a08a6a', r: ['slam', 'ydraw', 'yring', 'yguard', 'yballast', 'yfar', 'yface'], nm: ['Wrecking Yard', 'Note the Sound', 'Splinters', 'Lean In', 'Ballast', 'Good Shoulders', 'Spun Round'], s: 'strike' },
  { id: 'kiln', n: 'The Kiln', c: '#e2764a', r: ['fuse', 'catch', 'torch', 'kdraw', 'kguard', 'kfirst', 'khit'], nm: ['Slow Fuse', 'Dry Coats', 'Walking Torch', 'Read by Firelight', 'Warm Hands', 'Smell of Smoke', 'Bellows'], s: 'craft' },
  { id: 'lamp', n: 'The Lamp Room', c: '#e8c46a', r: ['triple', 'lexpose', 'lweak', 'lown', 'lopen', 'lpull', 'llong'], nm: ['Crossed Lines', 'Overreached', 'Bad First Impression', 'Mind Your Friends', 'Open Door', 'Held to the Light', 'It Lingers'], s: 'strike' },
  { id: 'spire', n: 'The Spire', c: '#8fc7e8', r: ['arc', 'sthird', 'sguard', 'skill', 'sbreath', 'shit', 'sstart'], nm: ['Any Tall Thing', 'Weather Turning', 'Earthed', 'Down the Line', 'Second Flash', 'Static', 'Heavy Air'], s: 'strike' },
  { id: 'count', n: 'The Long Count', c: '#b9b2a0', r: ['keep2', 'cthird', 'cempty', 'cfour', 'ckill', 'cfirst', 'czero'], nm: ['Full Pockets', 'Third Time', 'Empty Hand', 'And Again', 'Fresh Hand', 'Come Prepared', 'Small Change'], s: 'life' },
  { id: 'marsh', n: 'The Marsh', c: '#86a86a', r: ['brew', 'pspread', 'pweak', 'pdraw', 'pback', 'pguard', 'pwalk'], nm: ['Strong Stock', 'Goes Round the Village', 'Queasy', 'Funeral Cakes', 'Under the Ribs', 'Bad Air', 'In Passing'], s: 'craft' },
  { id: 'stairs', n: 'The Back Stairs', c: '#8a86a8', r: ['stairs', 'carry', 'wback', 'wguard', 'wkill', 'wbehind', 'wside'], nm: ['Knows the House', 'Take It With You', 'Nobody Looks Up', 'Light Feet', 'Moving On', 'Blind Side', 'Out of the Corner'], s: 'strike' },
  { id: 'parish', n: 'The Parish', c: '#c8b6a0', r: ['second', 'hguard', 'hmark', 'hkill', 'hword', 'hpile', 'hbreath'], nm: ['Two Shifts', 'Cover Me', 'Point Him Out', 'Hot Soup', 'Last Orders', 'Pile On', 'Good Company'], s: 'life' },
  { id: 'ice', n: 'The Ice House', c: '#9fd6d8', r: ['shatter', 'iguard', 'ihit', 'ikill', 'istart', 'ishove', 'iblock'], nm: ['Brittle', 'Rime on the Sleeve', 'Cold Snap', 'Catching Cold', 'Hard Frost', 'Slippery', 'Cold Iron'], s: 'guard' },
  { id: 'bell', n: 'The Bell Loft', c: '#d8a24a', r: ['loud', 'mkill', 'mheld', 'mhurt', 'mstart', 'mthird', 'mhired'], nm: ['Heard for Miles', 'One for Each', 'Deep Breath', 'Now I Am Angry', 'Rung In', 'On the Third Stroke', 'Everybody Together'], s: 'strike' },
  { id: 'gate', n: 'The Gate', c: '#b08d57', r: ['first', 'ghush', 'gexp', 'gbreath', 'gfresh', 'gstep', 'ghunt'], nm: ['Knock Once', 'Soft Boots', 'Caught Napping', 'Running Start', 'First Blood', 'Off the Mark', 'Rude Awakening'], s: 'strike' },
  { id: 'infirm', n: 'The Infirmary', c: '#d9a0a0', r: ['lastrope', 'vkill', 'vflask', 'vclean', 'vone', 'vextra', 'vhurt'], nm: ['Last Rope', 'Tea After', 'Strong Medicine', 'Salt and Vinegar', 'Not Today', 'Deep Pockets', 'Flinch'], s: 'life' },
  { id: 'winch', n: 'The Winch', c: '#9a8f7a', r: ['fourth', 'save', 'bkill', 'bheld', 'bshort', 'bspend', 'bfree'], nm: ['Fourth Breath', 'Hold It', 'Second Wind', 'Planted', 'Wasted Effort', 'Heavy Lifting', 'Count of Four'], s: 'guard' },
];
// way: what playing for it is like, in a few words. Told where he first chooses between three (tree.js) and in the encyclopaedia
{
  const WAY = { wall: 'Hold your square behind Guard', ledger: 'Make them bleed and keep them bleeding', yard: 'Throw them into things and each other', kiln: 'Set one alight and let it spread', lamp: 'Get them to hit each other', winch: 'Save your breath for the big cards', spire: 'Let Shock jump from one to the next', count: 'Many cheap cards in one turn', ice: 'Freeze them, then hit them while they stand still', stairs: 'Keep walking and strike from behind', marsh: 'Poison them and stay out of reach', gate: 'Win the fight in its first turn', parish: 'Let others do your fighting', bell: 'Build up Might and do the hitting yourself', infirm: 'Take what they give and outlast them' };
  for (const w of WARDS) w.way = WAY[w.id];
}
WARDS.forEach(w => w.r.forEach((k, i) => { RULES[k].n = w.nm[i]; RULES[k].w = w.id; if (!i) RULES[k].great = 1; }));
// 15.0: the three places each class begins between, and what stands where two of them meet: a great stone with a rule that makes the one kind of card feed the other. It works as a place does (works, build10.js), with stones and cards of both.
// n: its name, s: the archetype in a few words, side: whoever fights beside you gains as the cards do, r: its rule in RULES (cross: its id). cn: how many cards for the first step and the second, if not WORKS.cn
const CLASSW = { reaver: ['wall', 'ledger', 'yard'], pyre: ['kiln', 'lamp', 'winch'], storm: ['spire', 'count', 'ice'], stalker: ['stairs', 'marsh', 'gate'], binder: ['parish', 'bell', 'infirm'] };
const CROSS = [
  { id: 'x_wall_ledger', cls: 'reaver', a: 'wall', b: 'ledger', n: 'The Customs Quay', s: 'Bleed that pays for your Guard', r: 'x_wall_ledger' },
  { id: 'x_ledger_yard', cls: 'reaver', a: 'ledger', b: 'yard', n: 'The Gutting Shed', s: 'one bleeds, then all of them', r: 'x_ledger_yard' },
  { id: 'x_yard_wall', cls: 'reaver', a: 'yard', b: 'wall', n: 'The Lock Gates', s: 'Guard that shoves', r: 'x_yard_wall' },
  { id: 'x_kiln_lamp', cls: 'pyre', a: 'kiln', b: 'lamp', n: 'The Chandlery', s: 'set one alight, and he turns on his friends', r: 'x_kiln_lamp' },
  { id: 'x_lamp_winch', cls: 'pyre', a: 'lamp', b: 'winch', n: 'Wreckers’ Slip', s: 'draw them in, then the heavy blow', r: 'x_lamp_winch' },
  { id: 'x_winch_kiln', cls: 'pyre', a: 'winch', b: 'kiln', n: 'The Boiler House', s: 'heavy cards that hit for the Burn as well', r: 'x_winch_kiln' },
  { id: 'x_spire_count', cls: 'storm', a: 'spire', b: 'count', n: 'The Telegraph Office', s: 'small cards charge the next hit', r: 'x_spire_count' },
  { id: 'x_count_ice', cls: 'storm', a: 'count', b: 'ice', n: 'The Skating Pond', s: 'Chill that makes cards free', r: 'x_count_ice' },
  { id: 'x_ice_spire', cls: 'storm', a: 'ice', b: 'spire', n: 'The Fish Market', s: 'one spark through all the ice', r: 'x_ice_spire' },
  { id: 'x_stairs_marsh', cls: 'stalker', a: 'stairs', b: 'marsh', n: 'The Eel Steps', s: 'Poison turns their backs', r: 'x_stairs_marsh' },
  { id: 'x_marsh_gate', cls: 'stalker', a: 'marsh', b: 'gate', n: 'The Quarantine Dock', s: 'Poison them, then keep away', r: 'x_marsh_gate' },
  { id: 'x_gate_stairs', cls: 'stalker', a: 'gate', b: 'stairs', n: 'The Blind Alley', s: 'one in the back, then the next', r: 'x_gate_stairs' },
  { id: 'x_parish_bell', cls: 'binder', a: 'parish', b: 'bell', n: 'The Lychgate', s: 'your Might sends the dead', r: 'x_parish_bell', side: 1 },
  { id: 'x_bell_infirm', cls: 'binder', a: 'bell', b: 'infirm', n: 'The Barber Surgeon', s: 'blood lent to a blow', r: 'x_bell_infirm' },
  { id: 'x_infirm_parish', cls: 'binder', a: 'infirm', b: 'parish', n: 'The Dead House', s: 'the dead strike with their Guard', r: 'x_infirm_parish', side: 1 },
];
RULES.x_wall_ledger = { f: 1, d: 'A bleeding monster that strikes you takes its Bleed first, and the life that costs it you have as Guard.' }; // duty (fight.js)
RULES.x_ledger_yard = { f: 1, d: 'When you shove somebody into something, everyone next to them bleeds as much as they do.' }; // spill (fight.js)
RULES.x_yard_wall = { f: 1, d: 'Every Guard card you play also shoves everyone next to you a square.' };
RULES.x_kiln_lamp = { f: 1, d: 'When you end your turn, whoever has most Burn strikes a friend in reach, not you. A burning monster who strikes a friend leaves half his Burn on that one, once a turn.' };
RULES.x_lamp_winch = { f: 1, d: 'Cards that cost 2 or more hit twice as hard whoever another card lured, turned, Weakened or Exposed this turn.' };
RULES.x_winch_kiln = { f: 1, d: 'When a card that costs 2 or more hits a burning monster, it hits for as much as its Burn on top. The Burn stays.' };
RULES.x_spire_count = { f: 1, d: 'Each card that costs nothing adds 1 Shock to your next card that hits this turn, 3 at most.' };
RULES.x_count_ice = { f: 1, d: 'Chill somebody who is Chilled already, and your next card that asks for breath this turn is free. Twice a turn.' };
RULES.x_ice_spire = { f: 1, d: 'Shock on a Chilled monster jumps to everyone who is Chilled, however far, and always in full. With nobody to jump to, it strikes the same one again in full.' };
RULES.x_stairs_marsh = { f: 1, d: 'Whoever you leave Poison on in your turn turns their back on you. Twice a turn.' };
RULES.x_marsh_gate = { f: 1, d: 'When your card hits a poisoned monster ' + T10.far + ' squares away or more, it takes twice its Poison at once, and keeps it.' };
RULES.x_gate_stairs = { f: 1, d: 'When a card of yours kills from behind, your next card this turn costs nothing and lands twice. Once a turn.' };
RULES.x_parish_bell = { f: 1, d: 'When you gain Might on your turn, whoever fights beside you strikes at once if anybody is in reach. Twice a turn.' }; // rung (fight.js)
RULES.x_bell_infirm = { f: 1, d: 'Your first card that hits each turn takes a tenth of your life, never your last, and hits twice as hard. A Guard card after it in the same turn gives it back, and so does the end of the fight.' }; // lend (fight.js)
RULES.x_infirm_parish = { f: 1, d: 'Whoever fights beside you puts a third of their Guard into each blow: it hits for that much more, and that Guard is spent.' }; // amount, palBlow (fight.js)
for (const c of CROSS) Object.assign(RULES[c.r], { n: c.n, cross: c.id, w: c.a, great: 1 });
// where each class begins, the three small stones nearest to its start also hold a small rule, so that a first point is never only an amount. o: the rules, the first of them at the door. Small rules count for less in GEAR.might
const DOOR = {
  wall: { o_hooks: ['Bared Hooks', 'guard', 'bleed', 1, 'near'], o_follow: ['Follow Through', 'shove', 'step', 1], o_rail: ['Cut on the Rail', 'block', 'bleed', 2, 'it'] },
  ledger: { o_open: ['Opening Balance', 'fight', 'bleed', 1, 'all'], o_late: ['Late Fees', 'held', 'bleed', 1, 'near'], o_round: ['Rounded Up', 'wordkill:bleed', 'guard', 4] },
  yard: { o_off: ['Off Balance', 'shove', 'weak', 1, 'it'], o_brick: ['Loose Bricks', 'bump', 'guard', 4], o_glass: ['Broken Glass', 'bump', 'bleed', 2, 'it'] },
  kiln: { o_warm: ['Warm Side', 'word:burn', 'guard', 3], o_singe: ['Singed Sleeves', 'short', 'burn', 2, 'it'], o_quick: ['Out of the Smoke', 'kill', 'step', 1] },
  lamp: { o_dazzle: ['Dazzled', 'short', 'weak', 1, 'it'], o_quarrel: ['Not My Quarrel', 'own', 'guard', 4], o_spots: ['Seeing Spots', 'word:weak', 'hit', 2, 'it'] },
  winch: { o_plant: ['Set Your Feet', 'held', 'guard', 4], o_clear: ['Stand Clear', 'heavy', 'step', 1], o_rivet: ['Loose Rivets', 'heavy', 'hit', 2, 'near'] },
  spire: { o_land: ['Safe Landing', 'third', 'guard', 3], o_feet: ['Quick Feet', 'kill', 'step', 1], o_daze: ['Ringing Ears', 'jump', 'weak', 1, 'it'] },
  count: { o_breather: ['Catch Your Breath', 'third', 'step', 1], o_crumbs: ['Crumbs in the Pocket', 'empty', 'guard', 5], o_knuckles: ['Cracked Knuckles', 'kill', 'guard', 3] },
  ice: { o_cough: ['Cold Breath', 'word:chill', 'weak', 1, 'it'], o_frosted: ['Frosted Coat', 'guard', 'chill', 1, 'near'], o_black: ['Black Ice', 'kill', 'chill', 1, 'by'] },
  stairs: { o_gone: ['Gone Again', 'back', 'step', 1], o_dose: ['Careful Dose', 'word:poison', 'guard', 2], o_look: ['Look Over There', 'kill', 'exposed', 1, 'by'] },
  marsh: { o_reeds: ['Into the Reeds', 'word:poison', 'step', 1], o_air: ['Sour Air', 'kill', 'poison', 2, 'by'], o_food: ['Off His Food', 'hurt', 'poison', 3, 'it'] },
  gate: { o_latch: ['Off the Latch', 'fight', 'draw', 1], o_less: ['One Less at the Door', 'kill', 'guard', 3], o_key: ['Through the Keyhole', 'short', 'exposed', 1, 'it'] },
  parish: { o_cold: ['Cold Hands', 'mstrike', 'weak', 1, 'it'], o_blanket: ['Shared Blanket', 'guard', 'mheal', 3], o_after: ['Stand Behind Me', 'mfall', 'guard', 4] },
  bell: { o_rope: ['Hand on the Rope', 'hit', 'tmight', 1], o_swing: ['Back Swing', 'third', 'guard', 4], o_sill: ['Stone Sill', 'block', 'might', 1] },
  infirm: { o_basin: ['Clean Basin', 'guard', 'win', 3], o_salts: ['Smelling Salts', 'hurt', 'step', 1], o_draught: ['Bitter Draught', 'hurt', 'weak', 1, 'it'] },
};
for (const w of WARDS) { w.o = Object.keys(DOOR[w.id] || {}); for (const k of w.o) { const [n, on, ...a] = DOOR[w.id][k]; RULES[k] = { on, do: [a], lim: /^(fight|held)$/.test(on) ? 0 : 1 /* those come once anyway */, n, w: w.id, small: 1 }; } }

// ---------- a place that works again. Its great stone, some of its other stones and some cards that go with it: then those cards do more, twice over ----------
// A rule on a Named or Kept thing is as good as the stone it is named after. c: which cards go with it, ok: the same asked of a card as he has it, with its rigs and lines on (so a rig can make a card belong).
// n: how many such cards, for the first step and the second (else WORKS.n). m, k and d: what it does where it is not simply more of the same. The kit does all of it (build10.js, works), so every figure on a card has it in
const WORKS = {
  st: [2, 5], n: [3, 4], cn: [4, 5], x: [2.5, 4.5], g: [2, 3], more: 1.5, moreG: 1.25, all: [1.5, 2], life: [1.25, 1.5], // more: what a second place does to a card that goes with both. all: what the Long Count does to every card (15.0)
  wall: { c: 'give Guard', n: [4, 5], ok: c => c.guard || c.guardHit || c.by === 'guard' },
  ledger: { c: 'leave or use Bleed', n: [2, 3], ok: c => c.fx?.bleed || c.backFx?.bleed || c.dbl === 'bleed' || c.by === 'bleed' || c.guardOf === 'bleed' },
  yard: { c: 'shove or drag', ok: c => c.push || c.pull || c.brk },
  kiln: { c: 'leave or use Burn', ok: c => c.fire || c.trail || c.flare || c.fx?.burn || [c.dbl, c.by, c.need].includes('burn') },
  lamp: { c: 'lure, turn, Weaken or Expose', ok: c => c.lure || c.fool || c.decoy || c.face || c.fx?.exposed || c.fx?.weak },
  spire: { thunder: [1.5, 2], c: 'leave or use Shock', ok: c => c.fx?.shock || c.rod || c.guardPer?.k === 'shock' },
  count: { c: 'cost nothing, draw a card or count your cards', ok: c => !c.cost || c.draw || c.each, all: 1 },
  marsh: { c: 'leave or use Poison', n: [2, 3], ok: c => c.fx?.poison || c.by === 'poison' || c.need === 'poison' },
  stairs: { c: 'walk, or hit harder from behind', n: [4, 5], ok: c => c.aim === 'step' || c.blink || c.swap || c.carry || c.steps || c.walk || c.face || c.backX || c.backFx || c.area === 'backs' },
  parish: { c: 'call on whoever fights beside you', n: [5, 6], ok: c => c.raise || c.call || c.palGuard || c.palHeal || c.palMight || c.bury || c.swap || c.order || c.follow || c.throng, side: 1 },
  ice: { c: 'leave or use Chill', n: [2, 3], ok: c => c.fx?.chill || c.per === 'chill' },
  bell: { c: 'hit', n: [4, 5], ok: c => c.v || c.by },
  gate: { c: 'reach 4 squares or more', ok: c => c.aim !== 'step' && c.aim !== 'pal' && (c.rng >= 4 || c.len >= 4 || c.rad >= 4) },
  infirm: { c: 'are Guard cards', n: [2, 3], ok: c => c.ty === 'guard', life: [1.2, 1.45] },
  winch: { c: 'cost 2 or more', n: [2, 3], ok: c => c.cost > 1 },
};

// dangers on a chart that are rules on you (CHARTMODS, endgame_data.js). The others are read by name where they work: dng(S, id)
Object.assign(RULES, { d_thin: { f: 1, d: 'You begin every fight Exposed for 2 turns.' }, d_still: { on: 'fight', do: [['breath', 1]] }, d_once: { f: 1, d: 'You cannot play the same card twice in a turn.' }, d_numb: { on: 'fight', do: [['guard', 5]] }, d_wet: { f: 1, d: 'No Guard stays overnight.' } });
// the nine powers of the way down (down.js), and the Keepsake that brings one to a chart. art: a picture of a card
Object.assign(RULES, {
  p_pair: { f: 1, pw: 1, n: 'Both Hands', art: 'reapersarc', d: 'Your first card each turn is played twice.' },
  p_twice: { f: 1, pw: 1, n: 'Twice Told', art: 'thunderclap', d: 'Every word you leave on monsters counts double.' },
  p_hands: { f: 1, pw: 1, n: 'Full Hands', art: 'splitvolley', d: 'You draw 2 more cards. When you end your turn, each card still in your hand hits the nearest for 3.' },
  p_knock: { f: 1, pw: 1, n: 'Knock Back', art: 'tidewall', d: 'Everything your cards hit is shoved 2 squares.' },
  p_run: { f: 1, pw: 1, n: 'Hit and Run', art: 'slipstream', d: 'Every card that hits gives you a free square.' },
  p_back: { f: 1, pw: 1, n: 'Comes Back', art: 'boathook', d: 'A card that kills comes back to your hand and costs nothing. Twice a turn.' },
  p_crew: { f: 1, pw: 1, n: 'All Hands', art: 'cr_captain', d: 'Whoever fights beside you strikes after every card you play.' },
  p_bell: { on: 'fight', pw: 1, n: 'Loud Bell', art: 'cr_bell', do: [['breath', 3], ['draw', 4]] },
  p_swell: { f: 1, pw: 1, n: 'Long Swell', art: 'undertow', d: 'Monsters act only on every other turn of a fight, but hit twice as hard.' },
});
// what a rule says, worked out from what it does so that it cannot be wrong. x(k, n): the figure for this character
const ruleText = (k, x = (s, n) => n) => {
  const R = RULES[k]; if (!R) return ''; if (R.f) return R.d.replace(/\b(3|4|5|10|15)\b(?= Guard| more\.|, not)|(?<=takes )10|(?<=nearest for )3/g, m => x(/Guard/.test(R.d) ? 'guard' : 'strike', +m)); const [on, w] = R.on.split(':'), W = WORDS;
  const C = R.if && W[R.if] ? { hit: `When you hit ${{ burn: 'a burning', bleed: 'a bleeding' }[R.if] || 'a ' + W[R.if].n + 'ed'} monster`, kill: `When you kill ${{ burn: 'a burning', bleed: 'a bleeding', poison: 'a poisoned', shock: 'a Shocked', chill: 'a Chilled' }[R.if]} monster` }[on] : 0;
  const on_ = C || { kill: 'Each kill on your turn', hit: 'When your card hits', back: 'When you hit from behind', guard: 'When you play a Guard card', walk: 'For each square you walk', held: 'At the start of a turn, if you held your square', start: R.per ? `At the start of your turn, for each monster with ${W[R.per].n}` : R.if === 'alone' ? 'At the start of your turn, if nobody is next to you' : 'At the start of your turn', fight: 'When a fight begins', shove: 'When you shove or drag somebody', bump: 'When you shove somebody into something or into deep water', word: `When you leave ${W[w]?.n} on somebody`, third: 'With your third card in a turn', heavy: 'When you play a card that costs 2 or more', empty: 'When your hand is empty', hurt: 'When a monster hurts you', block: 'When your Guard stops a whole blow', short: 'When a strike falls short of you', mstrike: 'When whoever fights beside you hits', mkill: 'When whoever fights beside you kills', wordkill: `When ${W[w]?.n} kills`, own: 'When a monster hits one of its own', jump: 'When Shock jumps', mfall: 'When one of yours falls', behindwalk: 'When you walk past somebody’s back', wakes: 'When a company wakes', packdown: 'When a company is beaten' }[on];
  const who = { it: 'them', by: `everyone within ${T10.spread} of them`, near: 'everyone next to you', all: 'everyone awake', rods: 'everyone next to you or to a rod', lead: 'the boss or captain, or else on whoever has most life' };
  const L = R.do.map(([a, n, t]) => { const q = x({ guard: 'guard', mguard: 'guard', hit: 'strike', might: 'strike', tmight: 'strike', heal: 'life', win: 'life', mheal: 'life', burn: 'craft', poison: 'craft', bleed: 'craft' }[a] || '', n); return { breath: `${q} breath`, nbreath: `${q} breath next turn`, draw: q > 1 ? `draw ${q} cards` : 'draw a card', guard: `${q} Guard`, might: `${q} Might`, tmight: `${q} Might until your next turn`, heal: `heal ${q}`, win: `win back ${q} of the life you lost since your last turn`, flask: 'a flask fills again', mheal: `they heal ${q}`, step: `${q} free ${q > 1 ? 'squares' : 'square'} to walk`, hit: `${q} damage to ${who[t]}`, mstrike: 'they strike at once if anybody is in reach' }[a] || (W[a] ? `${q} ${W[a].n} on ${who[t]}` : a); });
  if (R.if === 'third') return 'If a Guard card is your third card in a turn, ' + L.join(' and ') + '.' + (R.also ? ' ' + R.also : ''); return `${on_}: ${L.join(' and ')}.` + (R.lim ? ` ${R.lim === 1 ? 'Once' : R.lim === 2 ? 'Twice' : R.lim + ' times'} a turn.` : '');
};
if (typeof module !== 'undefined') module.exports = { T10, CROSS, CLASSW, WORKS, ORDERS, orderText, GROUND, PROPS, SAYS, FOOT, DIN, SORE, SIGS, sigText, TAKES, LIFE, WORDS, CARDS, RIGS, FOES, BOSS, BOSSWAYS, TRAITS, HIRES, OATHS, RULES, WARDS, ruleText };
