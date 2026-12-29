'use strict';
// GRAVETIDE - the story told outside the fights: a card from Dot when something has happened, and what you know so far. Every word and its reason: studio/descent/STORY.md. No DOM in here. The way down is read from down.js when it is loaded.
// Nothing here is ever in the way: one card at most a visit to the harbour, any of them can be closed unread, and all of it is kept on the Character screen.
// h.tale = { told: { id: 1 } }: which cards have been shown. What has happened is read from the character, never stored twice
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
const STORY = (() => {
  const X = {}, sea = h => h.sea || 0, dn = h => typeof DOWN !== 'undefined' && DOWN.opens(h), won = (h, id) => !!h.done?.[id];
  const COAT = { pyre: 'a lamp, a map of where the silver ship struck', storm: 'a new lightning rod for the bell tower', reaver: 'a slate with eleven men\u2019s wages on it', stalker: 'a crate with a false bottom', binder: 'nineteen candles, for the sailors nobody sat with' };
  // 'way' waits for DOWN.opens, and is the only place where the game says that the way down has opened.
  // in the order they are told. on: has it happened. say: Dot, or what is seen (see). know: the line that stays
  X.CARDS = [
    { id: 'way', on: h => dn(h), big: 1, n: 'The way down', see: 'The reeds have parted below the Sluice. A street goes down under the mud, with its lamps lit. Far below, somebody lights another one.', say: 'Those hold one night\u2019s oil, and they\u2019ve burned for eleven years. My rope will reach, if you want to look.', know: 'A street goes down under the marsh. Somebody down there is lighting the lamps.' },
    { id: 't8', on: h => sea(h) >= 8, n: 'The charts', say: 'That chart is in Mr Pellow\u2019s writing. They all are. He was town clerk, and he drew one for every place he meant to look for people. I sold him the ink. When he didn\u2019t come back I bought the winch. Mrs Askew still has one coat on her rail, ticket 207, and nobody has asked for it.', know: 'The charts are Mr Pellow\u2019s. Dot sold him the ink. Coat 207 has not been collected.' },
    { id: 't12', on: h => sea(h) >= 12, n: 'Ticket 207', say: h => `I should have told you this sooner. You came up the beach last spring, out of the water, on your own. You couldn\u2019t tell me your name, so I let you pick one. You had ${COAT[h.cls]} and a cloakroom ticket, number 207. It\u2019s a good coat. I have it here when you want it.`, know: 'You drowned that morning with the rest, and came out of the sea last spring. Coat 207 is yours.' },
    { id: 't16', on: h => sea(h) >= 16, n: 'The silver', say: 'I found out where the silver went. The council spent it digging for coal under the harbour. Silas Oake\u2019s men broke through the bottom the night the whales came in, and the sea ran down the hole. When the hole was full, it came back.', know: 'The council\u2019s silver paid for the stairs. The sea ran down them, then came back.' },
    { id: 'g0', on: h => won(h, 'g0'), n: 'The bell rope', say: 'This is the bell rope. It has knots tied low down, where a boy could reach. I took it round to Mrs Lantry. She asked me who is lighting the lamps, then.', know: 'Hob\u2019s mother has the bell rope.' },
    { id: 'g1', on: h => won(h, 'g1'), n: 'The light', say: 'I took Ansa her oil this morning and the lamp was out. There were two of them at the window, so I left the can on the step.', know: 'Isolde is home, and the light is out.' },
    { id: 'g2', on: h => won(h, 'g2'), n: 'The second page', say: 'The second page. Thomas is crossed out, so he did find him. Underneath he has written: one more, no name, ticket 207. He could have come home then. He went on looking for you.', know: 'Mr Pellow found Thomas, then went on looking for you.' },
    { id: 'tide', on: h => won(h, 'tide'), n: 'Off the sand', say: 'It\u2019s going out, and it\u2019s only a tide. You were on the sand that morning, and now you\u2019re off it. I\u2019ve crossed you out in my book, as Mr Pellow did when he found someone. The lamps are still lit. I think it\u2019s Hob Lantry. He was told to keep on until everyone was in. Go and tell him.', know: 'You are off the sand. Hob does not know.' },
    { id: 'hob', on: h => won(h, 'tide') && dn(h) && DOWN.mark(h) >= 12, big: 1, n: 'The last lamp', see: 'A boy is standing on the box, trimming the wick. He asks if you are the last one. You say yes. He asks again, to be sure. Then he climbs down, hands you the taper, and goes up the stairs two at a time.', say: 'He was home by supper.', know: 'Hob lit the lamps. He is home.' },
  ];
  X.state = h => { if (!h.tale || typeof h.tale !== 'object') h.tale = { told: {} }; if (!h.tale.told || typeof h.tale.told !== 'object') h.tale.told = {}; return h.tale; };
  X.mend = h => { if (h.tale != null) X.state(h); };
  // the next card owed. A character who comes to it late has everything written down and hears only the latest, and the way down if he has not seen it
  X.next = h => { const t = X.state(h).told, L = X.CARDS.filter(c => !t[c.id] && c.on(h)); if (!L.length) return null; const c = L.find(c => c.id === 'way') || L[L.length - 1]; return { ...c, say: typeof c.say === 'function' ? c.say(h) : c.say, skip: L.filter(q => q !== c && q.id !== 'way').map(q => q.id) }; };
  X.told = (h, c) => { const t = X.state(h).told; t[c.id] = 1; if (c.id !== 'way') for (const id of c.skip || []) t[id] = 1; };
  // the question that is open now, and what would answer it
  X.ask = h => sea(h) < 8 ? ['Who lights the lamps under the water?', 'Win a tier 8 chart.'] : sea(h) < 12 ? ['Whose coat is number 207?', 'Win a tier 12 chart.'] : sea(h) < 16 ? ['Why did the sea go out?', 'Win a tier 16 chart.'] : !won(h, 'tide') ? ['What does it want?', 'Beat the three gates, then the Gravetide.'] : dn(h) && !X.CARDS.find(c => c.id === 'hob').on(h) ? ['Who is going to tell Hob?', 'He is on floor 12, or below.'] : null;
  X.known = h => { const o = X.CARDS.filter(c => c.on(h)).map(c => c.know); if (Object.keys(h.open?.met || {}).length || sea(h) > 0) o.unshift('Each time you put somebody to rest, the water drops.'); o.unshift('The sea came in eleven years ago. The street lamps under it are still lit.'); return o.reverse(); };
  return X;
})();
if (typeof module !== 'undefined') module.exports = { STORY };
