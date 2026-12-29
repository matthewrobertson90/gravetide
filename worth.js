'use strict';
// GRAVETIDE - how much a reward is made of: one ladder for everything a player is given, so that salt, a stone on the tree, a find and a level are the same experience at different sizes. Why: studio/feel/REWARD.md.
// While he plays nothing stops him but what is great: the rest is a light that leaves the body, a sound and an answer of the pack. The moment for the rest is the end of the outing (uLayOut in d.js), once, with the best of it held up.
//  1 small   salt, a small stone                    a light tick, a little higher each time
//  2 plain   an ember, a chart, a letter, and       a small pale light into the pack, a slim line. Nobody waits for it
//            gear that is no better than what he wears
//  3 better  gear that beats what he wears, a rig   a warm light that hangs a moment longer, a bell, the pack flares, the line says by how much. Nobody waits for this either
//            and the very first find, a level,      these are held up on the stage (prize.js): the light GATHERS in its colour (before its name), it LANDS with weight,
//            the best of an outing                  it says what it does, and it becomes YOURS by going to where it belongs
//  4 great   Named, a great stone                   the stage, two heartbeats of dark first, wherever he is
//  5 Kept    the few that are ever found            its own scene (uKept in d.js)
// Nothing smaller may borrow from what is greater: that is what keeps the great ones great. No dark, no shake and no button below the stage.
const BEATS = (() => {
  const S = (n, o) => typeof sfx === 'function' && sfx(n, o),
    B = k => typeof buzz === 'function' && buzz(k),
    X = {
      // seconds from one to the next when several leave at once; what the turn waits so that it is seen to leave the body, plain and better; how long the slim line stays, plain and better
      RUN: 0.14,
      SEE: [0.09, 0.2],
      LINE: [2.2, 3.4],
      // the end of an outing, seconds: from one small thing to the next and from one find to the next at most, and what each row may take in all, however many there are
      LAY: { small: 0.1, smalls: 0.7, find: 0.2, finds: 0.8 },
      // seconds. gather: light before the thing. held: how long it hangs when nobody has to answer it. lines: between one line and the next
      T: { 1: { gather: 0, held: 0 }, 2: { gather: 0.3, held: 1.3 }, 3: { gather: 0.75, held: 1.9, lines: 0.17 }, 4: { gather: 1.55, held: 2.6, lines: 0.26 }, 5: { gather: 1.55, held: 2.6, lines: 0.26 } },
      // the colour of the light, by the metal a thing is set in: iron, pewter, brass, copper, pearl
      HEX: ['#d9cfb8', '#c6dbe6', '#ffc454', '#ff8d42', '#c9faff']
    };
  X.gather = (z, o = {}) => {
    if (z < 3) return;
    S('charge', { ...o, v: z > 3 ? 0.75 : 0.45, rate: z > 3 ? 0.7 : 0.95 });
  };
  X.beat = () => {
    S('step', { v: 1.5, rate: 0.6 });
    B('tap');
  };
  X.land = (z, o = {}) => {
    S(['drop0', 'drop0', 'dropg', 'drop2', 'drop3', 'drop3'][z], { ...o, v: z < 3 ? 1 : 1.2 });
    if (z > 2) S('slam', { v: 0.25 + z * 0.09, rate: 1.35 - z * 0.08 });
    B(['tap', 'tap', 'pick', 'good', 'rare', 'kept'][z]);
  };
  X.mine = (z, o = {}) => {
    S('equip', { ...o, v: 0.7 + z * 0.12 });
    if (z > 1) S('got', { ...o, v: 1.1 });
    B(z > 2 ? 'place' : 'tap');
  };
  // out of the body, and into the pack. up: it is better than what he wears. i: the how manyth of a run, so that five in a row climb like notes
  X.leave = (up, o = {}) => S('drop1', { ...o, v: up ? 1.25 : 0.95 });
  X.pack = (up, i = 0, o = {}) => {
    S('equip', { ...o, v: up ? 0.8 : 0.5 });
    X.tick(i, 5, o);
    if (up) {
      S('dropg', { ...o, v: 0.9 });
      S('a_chime', { ...o, v: 0.55, w: 0.05 });
    }
    B(up ? 'good' : 'tap');
  };
  // one small thing out of a row of them: each a little higher than the last, so that a handful is a run of notes
  X.tick = (i, n = 8, o = {}) => S('drop0', { v: 0.95, rate: 0.9 + 0.8 * Math.min(1, i / Math.max(1, n)), ...o });
  return X;
})();
if (typeof module !== 'undefined') module.exports = { BEATS };
