'use strict';
// GRAVETIDE - how much a reward is made of: one ladder for everything a player is given, so that salt, a stone on the tree, a find and a level are the same experience at different sizes. Why: studio/feel/REWARD.md.
// Every reward goes through the same beats: the light GATHERS in its colour (before its name), it LANDS with weight, it says what it does, and it becomes YOURS by going to where it belongs.
//  1 small   salt, a small stone            under a second, never stops you: a light tick, a little higher each time
//  2 good    an ember, a chart, a letter     held up for a moment, goes by itself
//  3 fine    a find, a rig, a level          the board steps back, what it does for you, "Take it" (a stone of the tree stays on the tree)
//  4 great   Named, a great stone            two heartbeats of dark first, then everything stops for it
//  5 Kept    the few that are ever found     its own scene (uKept in d.js)
// Nothing smaller may borrow from what is greater: that is what keeps the great ones great.
const BEATS = (() => {
  const S = (n, o) => typeof sfx === 'function' && sfx(n, o),
    B = k => typeof buzz === 'function' && buzz(k),
    X = {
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
  // one small thing out of a row of them: each a little higher than the last, so that a handful is a run of notes
  X.tick = (i, n = 8, o = {}) => S('drop0', { v: 0.95, rate: 0.9 + 0.8 * Math.min(1, i / Math.max(1, n)), ...o });
  return X;
})();
if (typeof module !== 'undefined') module.exports = { BEATS };
