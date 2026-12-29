'use strict';
// GRAVETIDE 13.0 - what Dot says after a fall: one thing about how the fight went and one about the build, no more. No screen in here. Loaded after might.js.
//   HINTS.of(h, run, { open, dry })   at most two { id, s: what she says, go: where it leads, t: the words on the button }, the most telling first of each kind. It is written into h.tip unless dry
//   HINTS.last(h)                      the same again, from the last fall: { n, t, a: [[s, go, t]] } or null
// What it knows of the fight is Run.rec (run10.js): she says nothing that was not seen. A direction or a question, never what to do and never which option is best.
// A new hint: a line in FIGHT or BUILD. id: { lvl 1: not on the first two falls. f(c): how telling it is, 0 (not at all) to about 1, may leave figures in c.v. go(c), t(c). s: three ways to say it or more }. Then a case in tests/hints13.js
// go: how:... word:... foe:... boss:... an entry of the encyclopaedia, or skills, gear, tree, tree:place, practise, out
if (typeof module !== 'undefined') Object.assign(globalThis, require('./might.js'));
const HINTS = (() => {
  const X = {},
    n_ = n => SAYS.num(n),
    Cap = s => s.replace(/^./, c => c.toUpperCase()),
    turns = n => (n === 1 ? 'one turn' : `${n_(n)} turns`),
    D = k => FOES[k] || BOSS[k],
    named = k => !!BOSS[k] || !!FOES[k]?.rival,
    // the Husks, or a boss by his name
    they = k => (named(k) ? D(k).n.replace(/^The /, 'the ') : 'the ' + D(k).n.replace(/man$/, 'men') + (/man$/.test(D(k).n) ? '' : 's')),
    share = (a, b) => (b > 0 ? a / b : 0),
    how = (t, k) => ({ go: () => 'how:' + k, t: () => t });
  // c: { h, S, K, R (the record), M, tier, over (tiers above him), v }
  const FIGHT = (X.FIGHT = {
    noguard: {
      ...how('How Guard works', 'square'),
      f: ({ R, K }) => (R.g || R.part || R.t < 2 || !R.hurt || !Object.values(K.cards).some(c => c.ty === 'guard') ? 0 : R.gh ? 0.92 : 0.6) /* there was one in his hand, or none ever came */,
      s: [() => 'You didn’t play a Guard card on the whole map. Was there a turn when one would have been worth it?', () => 'No Guard card was played this time. Which of those turns would you have liked one in?', () => 'All of it went into other cards, and none into Guard. What would one good Guard card have stopped?']
    },
    guard: {
      ...how('How Guard works', 'square'),
      f: ({ R }) => (R.gh < 2 ? 0 : 0.3 + 0.55 * share(R.gh, R.hurt)),
      s: [({ R }) => `In ${turns(R.gh)} that hurt you, a Guard card stayed in your hand. What did you spend the breath on instead?`, ({ R }) => `There was a Guard card in your hand in ${turns(R.gh)} that cost you dearly. Does End turn show you enough before you press it?`, ({ R }) => `${Cap(turns(R.gh))} hurt badly with a Guard card still in your hand. Hitting first isn’t the only way through a turn.`]
    },
    walk: {
      ...how('Reading the ground', 'marks'),
      f: ({ R }) => (R.ws < 2 ? 0 : 0.28 + 0.55 * share(R.ws, R.hurt)),
      s: [({ R }) => `In ${turns(R.ws)} there was a square close by that would have cost you half as much. The colour of the ground tells you where.`, ({ R }) => `${Cap(turns(R.ws))} would have hurt far less from another square. Do you look at the ground before you end the turn?`, ({ R }) => `A few steps would have saved you a lot in ${turns(R.ws)}. What were you holding that square for?`]
    },
    still: {
      ...how('The free square', 'free'),
      f: ({ R, K }) => (R.moved || R.part || R.t < 3 || !R.hurt || K.r.keep || K.r.gheld || K.r.mheld || K.r.bheld ? 0 : Math.min(0.88, 0.62 + 0.05 * R.t)),
      s: [() => 'You stood on the same square in every turn. One step a turn is free: where would you have gone?', () => 'You never moved once they were awake. Some of what hits you only reaches where you stood.', () => 'They always knew where to find you. What would a single step have changed?']
    },
    reach: {
      go: ({ v }) => (BOSS[v.k] ? 'boss:' : 'foe:') + v.k,
      t: ({ v }) => `About ${they(v.k)}`,
      f: c => {
        const { R } = c,
          [k, w] = Object.entries(R.who).sort((a, b) => b[1][0] - a[1][0])[0] || [];
        if (!k || w[1] < 3 || share(w[0], R.lost) < 0.35) return 0;
        c.v = { k, n: w[1] };
        return 0.3 + 0.5 * share(w[0], R.lost) + (R.sh ? 0 : 0.12);
      },
      s: [({ v }) => `${Cap(they(v.k))} reached you in ${turns(v.n)}. Is there anything in your deck that sends ${named(v.k) ? 'somebody' : 'them'} away?`, ({ v }) => `Most of it came from ${they(v.k)}. Where could you stand so that ${named(v.k) ? 'it takes longer to get to you' : 'fewer of them get to you'}?`, ({ v }) => `${Cap(they(v.k))} got to you in ${turns(v.n)}. What could have stood between you?`]
    },
    slam: {
      ...how('How slams work', 'slam'),
      f: ({ R }) => (R.sl < 2 || share(R.slam, R.lost) < 0.4 ? 0 : 0.3 + 0.55 * share(R.slam, R.lost)),
      s: [() => 'Most of it came from red ground. It’s aimed at the square, not at you, so who else could be standing there?', () => 'What hurt you most was marked on the ground first. Was there breath left to step off it?', () => 'Red squares did most of this. They land when you end the turn, and not before.']
    },
    pinch: {
      lvl: 1,
      ...how('Caught between two', 'pinch'),
      f: ({ R }) => (R.pn < 2 || share(R.pinch, R.lost) < 0.25 ? 0 : 0.4 + 0.5 * share(R.pinch, R.lost)),
      s: [({ R }) => `${Cap(n_(R.pn))} blows found you with one of them on either side. What could you have had at your back?`, () => 'They kept getting you between two of them, and that’s when they hit hardest. Is there a corner you could have used?', () => 'A lot of it came while you were caught between two. A rock at your back would have made that harder for them.']
    },
    sore: {
      lvl: 1,
      ...how('How to get it off you', 'sores'),
      f: c => {
        const [k, q] = Object.entries(c.R.sore).sort((a, b) => b[1][2] - a[1][2] || b[1][0] - a[1][0])[0];
        if (q[2] < 2 || share(q[0], c.R.lost) < 0.1) return 0;
        c.v = { k, n: q[2] };
        return Math.min(0.95, 0.42 + 0.04 * q[2] + 0.8 * share(q[0], c.R.lost));
      },
      s: [
        ({ v }) => ({ burn: `You burned for ${turns(v.n)} without taking a step. Every step takes half of it off.`, poison: `You were poisoned for ${turns(v.n)} and spent every breath. What if you’d kept one back?`, bleed: `You bled and kept moving, for ${turns(v.n)}. Was there a turn when you could have stood still?` })[v.k],
        ({ v }) => ({ burn: `Burn sat on you for ${turns(v.n)} while you stood still. Where could you have walked it off?`, poison: `Poison worked on you for ${turns(v.n)} with no breath left over. It weakens when you hold some back.`, bleed: `Every step costs you while you bleed, and you took them in ${turns(v.n)}. What was worth walking to?` })[v.k],
        ({ v }) => ({ burn: `${Cap(turns(v.n))} of Burn, standing in one place. Shallows would have put it out as well.`, poison: `${Cap(turns(v.n))} of Poison, and every breath was spent. Which card could have waited?`, bleed: `${Cap(turns(v.n))} of bleeding on the move. It closes when you hold your square.` })[v.k]
      ]
    },
    /* he fell in its mouth: that is the reason, whatever else there was, at the first fall too */ maw: {
      sure: 1,
      ...how('About the Din', 'din'),
      f: ({ R }) => (R.bit ? 0.99 : 0),
      s: [({ R }) => (R.bit > 1 ? 'You rang the last bell yourself and ended the turn in the Listener’s mouth. What could have waited until next turn?' : 'The Listener was open, and you ended the turn on its ground. What kept you there?'), ({ R }) => (R.bit > 1 ? 'The card that rang the last bell opened the Listener under your own feet. How many bells were ringing before it?' : 'The Listener takes whoever still stands there, Guard or not. How much breath was left to walk out?'), ({ R }) => `${R.bit > 1 ? 'You filled the bells and then stayed to hear the Listener.' : 'You stayed on the Listener’s ground.'} Every bell makes their blows harder too: what would have quieted one?`]
    },
    din: {
      lvl: 1,
      ...how('About the Din', 'din'),
      f: ({ R }) => (!R.found || R.bit ? 0 : Math.min(0.95, 0.5 + 0.1 * R.found + 0.5 * share(R.din, R.lost))),
      s: [({ R }) => `The Listener found you ${R.found > 1 ? n_(R.found) + ' times' : 'once'}. Do you keep an eye on the bells before the last card?`, () => 'You were still standing there when the Listener closed. How much breath do you like to have left when the last bell goes?', () => 'The Listener took a good piece of you. It takes them too: who else could have been standing there?']
    },
    foot: {
      lvl: 1,
      ...how('How footing works', 'footing'),
      f: c => {
        const e = c.S.foes.filter(e => e.hp > 0 && !e.slp && e.foot > 0 && e.held > 0).sort((a, b) => b.held - a.held)[0];
        if (!e || c.R.trip) return 0;
        c.v = { n: e.boss || D(e.k)?.rival ? they(e.k) : 'the captain', d: e.held };
        return 0.5 + 0.35 * Math.min(1, e.held / e.hp);
      },
      s: [({ v }) => `${Cap(v.n)} never went down, and ${v.d} of your damage was still held back. How many different ways did you try?`, ({ v }) => `You hit hard enough, but ${v.n} kept footing to the end. The same way twice only counts once.`, ({ v }) => `${v.d} damage was waiting for ${v.n} to go down. What else in your hand could have shaken that footing?`]
    },
    one: {
      lvl: 1,
      go: () => 'skills',
      t: () => 'Skills',
      f: c => {
        const L = Object.entries(c.R.c).sort((a, b) => b[1] - a[1]),
          n = L.reduce((a, q) => a + q[1], 0);
        /* on an open shore the deck may have changed since: what he no longer has is not spoken of */ if (c.R.part || n < 4 || !c.K.cards[L[0][0]] || Object.keys(c.K.cards).length < 3 || L[0][1] / n < 0.65) return 0;
        c.v = { c: c.K.cards[L[0][0]].n, a: L[0][1], n };
        return Math.min(0.94, 0.4 + 0.5 * (L[0][1] / n) + 0.01 * n);
      },
      s: [({ v }) => `${v.a} of the ${v.n} cards you played were ${v.c}. What are the others in your deck for?`, ({ v }) => `You leaned on ${v.c} nearly every time. Is there a card that would set it up?`, ({ v }) => `${v.c} did almost all the work. What happens when it’s the wrong card for the turn?`]
    },
    back: {
      lvl: 1,
      ...how('From behind', 'behind'),
      f: ({ R }) => (R.back || R.part || R.hits < 12 ? 0 : 0.36),
      s: [({ R }) => `You hit them ${R.hits} times, and never from behind. Which of them had their backs to you?`, () => 'Not one hit landed from behind this time. They only turn round when they act.', () => 'Every hit went in from the front or the side. Does anything in your deck get you round them?']
    },
    hand: {
      lvl: 1,
      ...how('Whoever fights beside you', 'hired'),
      f: ({ R }) => (!R.hand || R.hand.t > 3 || R.t < 6 ? 0 : 0.44),
      s: [({ R }) => `${HIRES[R.hand.k].n} fell ${R.hand.t < 2 ? 'in the first turn' : 'early in a fight'}, and you did the rest alone. Did you tell them where to stand?`, ({ R }) => `You lost ${HIRES[R.hand.k].n} early on. An order a turn costs nothing: what could you have asked for?`, ({ R }) => `${HIRES[R.hand.k].n} went down before the fight had really begun. Who could reach them there?`]
    },
    flask: {
      ...how('About flasks', 'flask'),
      f: ({ R, S }) => (S.fl < 1 || R.last > 0.65 ? 0 : 0.5 + 0.08 * Math.min(3, S.fl)),
      s: [({ S }) => `You still had ${S.fl === 1 ? 'a flask' : n_(S.fl) + ' flasks'} on you. When did you mean to drink?`, ({ S }) => `There ${S.fl === 1 ? 'was a flask' : 'were ' + n_(S.fl) + ' flasks'} left in your bag. They don’t cost breath.`, ({ S }) => `${Cap(S.fl === 1 ? 'one flask' : n_(S.fl) + ' flasks')} came back up unopened. How low do you let it get before you drink?`]
    },
    crowd: {
      lvl: 1,
      ...how('How they come', 'waves'),
      f: ({ R }) => (R.crowd < 4 ? 0 : 0.34 + 0.05 * Math.min(6, R.crowd)),
      s: [({ R }) => `${Cap(n_(R.crowd))} blows reached you in a single turn. Is there a place where only two of them could?`, ({ R }) => `At the worst of it ${n_(R.crowd)} blows landed in one turn. What brought so many to you at once?`, ({ R }) => `Nobody takes ${n_(R.crowd)} blows a turn for long. A gap between rocks does a lot of the work for you.`]
    },
    breath: {
      lvl: 1,
      ...how('What breath does', 'breath'),
      f: ({ R }) => (R.t < 4 || R.br / R.t < 1.5 ? 0 : 0.35),
      s: [({ R }) => `You ended your turns with about ${n_(Math.round(R.br / R.t))} breath left. What could it have bought you?`, () => 'A lot of breath was left over this time. Too few cards you wanted to play, or were you saving it?', () => 'You kept much of your breath back. It turns into a little Guard, but it could be a card or a step.']
    },
    late: {
      lvl: 1,
      ...how('When a fight goes on', 'closing'),
      f: ({ R }) => (R.long < T10.din.late ? 0 : 0.4),
      s: [({ R }) => `One of those fights went on for ${n_(R.long)} turns. What was missing to end it sooner?`, () => 'That was a long fight, and long ones get louder by themselves. Which of them held you up?', () => 'You held out well, but it took a long time. Is there enough in your deck that hurts them?']
    },
    sudden: {
      ...how('Reading the ground', 'marks'),
      f: ({ R }) => (R.t < 1 || R.last < 0.5 ? 0 : 0.22 + 0.25 * R.last),
      s: [({ R }) => `Your last turn began with ${Math.round(R.last * 100)}% of your life. What did End turn say when you pressed it?`, () => 'You had more than half your life left, and then one turn took all of it. What was different about that one?', () => 'It was one turn that did it, not a long fight. Who did you leave standing that you knew would hit hard?']
    },
    plain: {
      ...how('Reading the ground', 'marks'),
      f: () => 0.05,
      s: [() => 'End turn tells you what will get through before you press it. Was there a turn when that number surprised you?', () => 'Have a look at the last turn or two. Where did it start to go wrong?', () => 'That was close work. Which turn would you play differently?']
    }
  });
  const kinds = c => Object.values(c.K.cards);
  const BUILD = (X.BUILD = {
    points: {
      go: () => 'tree',
      t: () => 'The tree',
      f: ({ h, o }) => (o('tree') && treePoints(h) > 0 ? Math.min(0.95, 0.55 + 0.1 * treePoints(h)) : 0),
      s: [({ h }) => `You went out with ${uP(treePoints(h), 'tree point')} unspent. What would have helped you most just now?`, ({ h }) => `There ${treePoints(h) > 1 ? 'are' : 'is'} ${uP(treePoints(h), 'point')} waiting in the tree. What did you miss out there?`, ({ h }) => `The tree still owes you ${uP(treePoints(h), 'stone')}. Which place are you walking towards?`]
    },
    deckguard: {
      go: () => 'skills',
      t: () => 'Skills',
      f: c => (c.o('skills') && !kinds(c).some(k => k.guard || k.guardHit) ? 0.85 : 0),
      s: [() => 'There isn’t a card in your deck that gives Guard. What is meant to stop a blow when you can’t get away?', () => 'Your deck has nothing to hide behind. Is that how you like to play it?', () => 'Not one of your cards gives Guard. What else do you have for a bad turn?']
    },
    deckmove: {
      lvl: 1,
      go: () => 'skills',
      t: () => 'Skills',
      f: c => (c.o('skills') && !kinds(c).some(k => k.push || k.pull || k.lure || k.blink || k.swap || k.decoy || k.aim === 'step') ? 0.55 : 0),
      s: [() => 'Nothing in your deck moves you or them. Who decides where the fight happens?', () => 'Your cards hit and guard, but none of them moves anybody. Have you tried one that does?', () => 'They choose where to stand, and so far you let them. Is there a card you know that would change that?']
    },
    /* a place with nothing in it, and something for it in the bag */ empty: {
      go: () => 'gear',
      t: () => 'Gear',
      f: c => {
        if (!c.o('gear')) return 0;
        const L = Object.keys(GEAR.SLOT).filter(s => !c.h.gear[s] && c.h.bag.some(x => x && !x.h && GEAR.kind(x) === GEAR.KIND(s)));
        if (!L.length) return 0;
        /* two empty places for a ring and one ring is one */ const all = [...new Set(L.map(s => GEAR.KIND(s)))].reduce((a, k) => a + Math.min(L.filter(s => GEAR.KIND(s) === k).length, c.h.bag.filter(x => x && !x.h && GEAR.kind(x) === k).length), 0);
        const n = [...new Set(L.map(s => (s === 'off' ? 'off hand' : GEAR.SLOT[s][0].toLowerCase())))];
        c.v = { n: n[0], k: all };
        return Math.min(0.9, 0.78 + 0.04 * all);
      },
      s: [({ v }) => (v.k > 1 ? `${Cap(n_(v.k))} places on you are empty, and there are things for them in your bag. What would you put on?` : `You wear nothing in the place for your ${v.n}, and there is something for it in your bag. Would it do any harm?`), ({ v }) => `There is something in your bag for your ${v.n}, and that place is empty. What is it waiting for?`, ({ v }) => (v.k > 1 ? `You went out with ${n_(v.k)} places empty, and something for each in the bag. Which would have helped just now?` : `The place for your ${v.n} is empty. Have you looked through your bag lately?`)]
    },
    gear: {
      go: () => 'gear',
      t: () => 'Gear',
      f: c => {
        if (!c.o('gear')) return 0;
        const L = Object.keys(GEAR.SLOT).filter(s => c.h.gear[s]).map(s => ({ s, d: c.tier - c.h.gear[s].t })).sort((a, b) => b.d - a.d)[0];
        if (!L || L.d < 4) return 0;
        c.v = { n: L.s === 'off' ? 'off-hand piece' : GEAR.SLOT[L.s][0].toLowerCase(), t: c.h.gear[L.s].t, many: /s$/.test(GEAR.SLOT[L.s][0]) };
        return Math.min(0.74, 0.3 + 0.06 * L.d);
      },
      s: [({ v, tier }) => `Your ${v.n} ${v.many ? 'are' : 'is'} from tier ${v.t}, and this was tier ${tier}. Have you found anything since?`, ({ v }) => `Your ${v.n} ${v.many ? 'were' : 'was'} made for tier ${v.t}. What ${v.many ? 'do they' : 'does it'} still do for you?`, ({ v, tier }) => `This was tier ${tier}, and your ${v.n} ${v.many ? 'are' : 'is'} from tier ${v.t}. What are you keeping ${v.many ? 'them' : 'it'} for?`]
    },
    over: {
      lvl: 1,
      go: () => 'out',
      t: () => 'Other charts',
      f: c => (c.o('case') && !c.M.down && !c.M.open && c.over >= MIGHT.CUT[2] ? Math.min(0.8, 0.42 + 0.1 * c.over) : 0),
      s: [c => `This one stands at ${MIGHT.fmt(c.at)} and you at ${MIGHT.fmt(c.at - c.over)}. Is there a chart nearer to where you are?`, c => `You went a good way over your strength: ${MIGHT.fmt(c.at)} against your ${MIGHT.fmt(c.at - c.over)}. What would you bring along next time?`, c => `At ${MIGHT.fmt(c.at)} everything out there was stronger than you, at ${MIGHT.fmt(c.at - c.over)}. It will still be there later.`]
    },
    near: {
      lvl: 1,
      go: ({ v }) => (v.card ? 'skills' : 'tree:' + v.w),
      t: ({ v }) => (v.card ? 'Skills' : v.n),
      f: c => {
        if (!c.o('tree') || !c.o('skills') || c.K.wk?.some(q => q.at)) return 0;
        const L = (c.K.wk || []).map(q => ({ q, st: (q.g ? 0 : 1) + Math.max(0, q.need[0][0] - q.st), cd: Math.max(0, q.need[1][0] - q.cd.length) })).sort((a, b) => a.st + a.cd - b.st - b.cd)[0];
        if (!L || L.st + L.cd > 2) return 0;
        const W = WARDS.find(w => w.id === L.q.w);
        c.v = { w: W.id, n: W.n, card: !L.st, c: WORKS[W.id].c };
        return c.tier >= 6 ? 0.72 : 0.55;
      },
      s: [({ v }) => (v.card ? `${v.n} nearly works again. It wants more cards that ${v.c}. Do you know any?` : `${v.n} nearly works again. How far is it to the next stone there?`), ({ v }) => (v.card ? `You have the stones for ${v.n.replace(/^The /, 'the ')}, but few cards that ${v.c}. Is there one you have never tried?` : `You aren’t far from ${v.n.replace(/^The /, 'the ')}. What would your cards do if that place worked?`), ({ v }) => `${v.n} is close to working. What does it still ask for?`]
    },
    /* from tier 8 on this comes before all but a deck without Guard, at the first fall too: without a place he wins one map in three */ works: {
      go: () => 'tree',
      t: () => 'The tree',
      f: c => {
        if (c.tier < 7 || !c.o('tree') || c.K.wk?.some(q => q.at)) return 0;
        /* the nearest one by name: the fewest stones and cards still wanted */
        const L = (c.K.wk || []).map(q => ({ w: q.w, d: (q.g ? 0 : 1) + Math.max(0, q.need[0][0] - q.st) + Math.max(0, q.need[1][0] - q.cd.length) })).sort((a, b) => a.d - b.d)[0],
          W = WARDS.find(w => w.id === (L?.w || GEAR.TREE[c.h.tree[0]]?.w));
        c.v = { n: W ? W.n.replace(/^The /, 'the ') : 'the one you began in' };
        return c.tier >= 8 ? 0.85 : 0.75;
      },
      s: [({ v }) => `No place of your tree works yet, and from here on that tells. The nearest is ${v.n}. What does it still ask for?`, ({ v }) => `Your stones are spread over the tree. You are nearest to ${v.n}: do your cards suit it?`, ({ v }) => `With a place of the tree behind them your cards would do more than twice as much. Would ${v.n} be the one?`]
    },
    rigs: {
      lvl: 1,
      go: () => 'skills',
      t: () => 'Skills',
      f: c => {
        const pl = GEAR.rigPlaces(c.h.lvl),
          on = c.h.deck.filter(Boolean).reduce((a, k) => a + Math.min(pl, (c.h.rigs[k] || []).filter(Boolean).length), 0),
          box = Object.values(c.h.rigbag || {}).reduce((a, n) => a + n, 0) - Object.values(c.h.rigs).reduce((a, L) => a + L.filter(Boolean).length, 0),
          n = Math.min(box, pl * c.h.deck.filter(Boolean).length - on);
        if (!c.o('skills') || n < 1) return 0;
        c.v = { n };
        return 0.42 + 0.05 * Math.min(4, n);
      },
      s: [({ v }) => `${Cap(uP(v.n, 'rig'))} ${v.n > 1 ? 'are' : 'is'} lying in your box. Which of your cards could land differently?`, () => 'You have rigs that nobody is using. Is there a card you wish reached further, or did more?', () => 'Some of your cards could still take a rig. What do you want from them?']
    },
    onekind: {
      lvl: 1,
      go: () => 'skills',
      t: () => 'Skills',
      f: c => {
        const L = kinds(c),
          q = L.filter(k => k.ty === 'hit').length;
        return c.o('skills') && L.length > 3 && q / L.length > 0.7 ? 0.5 : 0;
      },
      s: [() => 'Nearly all your cards hit. What do you play in a turn when hitting isn’t enough?', () => 'Your deck is made for hitting. What sets the big one up?', () => 'It’s a deck full of blows. Is there room for one card that makes the others better?']
    },
    practise: {
      lvl: 1,
      go: () => 'practise',
      t: ({ h, tier }) => `Practise at tier ${Math.max(1, Math.min(16, h.maxTier, tier))}`,
      f: ({ h, o }) => (o('skills') && h.lvl >= 5 ? 0.25 : 0),
      s: [() => 'You can try a company or two without losing anything. Is there a card you never dared to take out?', () => 'If you want to change something, try it on one company first. Nothing is lost there.', () => 'Before you go back, is there anything about your deck you’d like to see at work?']
    }
  });
  const uP = (n, w) => `${n === 1 ? 'one' : n_(n)} ${w}${n === 1 ? '' : 's'}`;
  X.KEEP = 6; // how many she remembers having said
  const T_has = k => typeof k === 'string' && (Object.hasOwn(FIGHT, k) || Object.hasOwn(BUILD, k));
  // once he has gone where a hint led, he has looked and made up his mind: she does not speak of it again for so many falls
  X.REST = 5;
  X.followed = (h, go) => {
    const id = h.tip?.r?.a.find(p => p[1] === go)?.[3];
    if (T_has(id)) (h.tip.d ??= {})[id] = h.st.deaths || 0;
    return id || '';
  };
  X.mend = q => {
    const o = { l: [], r: null },
      str = (s, n) => typeof s === 'string' && s.length > 0 && s.length <= n;
    if (!q || typeof q !== 'object') return o;
    if (Array.isArray(q.l)) o.l = q.l.filter(p => Array.isArray(p) && (FIGHT[p[0]] || BUILD[p[0]]) && Number.isInteger(p[1]) && Number.isInteger(p[2])).slice(0, X.KEEP).map(p => p.slice(0, 3));
    if (q.d && typeof q.d === 'object') for (const k in q.d) if (T_has(k) && Number.isInteger(q.d[k])) (o.d ??= {})[k] = q.d[k];
    const r = q.r;
    if (r && typeof r === 'object' && str(r.n, 80) && Number.isFinite(r.t) && Array.isArray(r.a)) {
      const a = r.a.filter(p => Array.isArray(p) && str(p[0], 220) && str(p[1], 40) && str(p[2], 60)).slice(0, 2).map(p => p.slice(0, T_has(p[3]) ? 4 : 3));
      if (a.length) o.r = { n: r.n, t: r.t, a };
    }
    return o;
  };
  // every hint that has something to say, with how telling it is. For the tests as well
  X.weigh = (T, h, run, o = {}) => {
    const fall = (h.st.deaths || 0) + (o.after ? 0 : 1),
      at = run.map.down || run.map.open ? run.w.tier : (run.map.s ?? run.w.tier) /* the way down and a shore are not one strength */,
      c = { h, S: run.S, K: run.K, R: run.rec, M: run.map, tier: run.w.tier, at, over: at - MIGHT.s(h), o: o.open || (() => true), v: null },
      out = [];
    for (const id in T) {
      if (T[id].lvl && fall < 3) continue;
      const at0 = o.dry ? null : h.tip.d?.[id];
      if (at0 != null && fall - at0 <= X.REST && fall >= at0 && !T[id].sure) continue;
      c.v = null;
      let w = T[id].f(c);
      if (!(w > 0)) continue;
      const ago = h.tip.l.filter(p => p[0] === id).map(p => fall - p[2]);
      if (!o.dry && ago.length && !T[id].sure) w *= Math.min(...ago) <= 1 ? 0.5 : 0.75; /* not the same thing twice in a row, unless it is by far the plainest */
      out.push({ id, w, c: { ...c } });
    }
    return out.sort((a, b) => b.w - a.w);
  };
  X.of = (h, run, o = {}) => {
    if (run.over !== 'lost' && !run.S.away) return [];
    h.tip ??= X.mend();
    const fall = (h.st.deaths || 0) + 1,
      a = [];
    if (run.S.away) a.push({ id: 'away', s: ['He got to his boat. What could have stood in his way?', 'He got away this time. A shove, Chill or somebody in his way costs him a turn.', 'He was quicker. Is there anything in your deck that slows somebody down?'][fall % 3], go: 'aim:run', t: 'About the runner' });
    for (const T of o.dry ? [FIGHT] : [FIGHT, BUILD]) {
      if (a.length && T === FIGHT) continue;
      const q = X.weigh(T, h, run, o)[0];
      if (!q) continue;
      const Q = T[q.id],
        was = h.tip.l.find(p => p[0] === q.id),
        v = was ? (was[1] + 1) % Q.s.length : fall % Q.s.length;
      a.push({ id: q.id, v, s: Q.s[v](q.c), go: Q.go(q.c), t: Q.t(q.c) });
    }
    if (!o.dry && a.length) {
      h.tip.l = [...a.filter(q => q.v != null).map(q => [q.id, q.v, fall]), ...h.tip.l.filter(p => !a.some(q => q.id === p[0]))].slice(0, X.KEEP);
      h.tip.r = { n: String(run.map.n || (run.map.down ? 'The way down' : 'The shore')).slice(0, 80), t: run.w.tier, a: a.map(q => [q.s, q.go, q.t, ...(T_has(q.id) ? [q.id] : [])]) };
    }
    return a;
  };
  X.last = h => h.tip?.r || null;
  return X;
})();
if (typeof module !== 'undefined') module.exports = { ...require('./might.js'), HINTS };
