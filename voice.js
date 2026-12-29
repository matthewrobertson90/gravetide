'use strict';
// GRAVETIDE - what Dot says aloud. `t` is spoken word for word, `when` is the moment it belongs to, `p` 1: worth waiting a few seconds for if she is already speaking.
// dotSays(id) plays assets/voice/dot/ID.mp3 where there is one, otherwise the small sound she has always made. Each line at most once an outing, never over herself.
// The recordings are made by studio/art/audio/dot.py from this file; change a line here, run it again.
const DOT_LINES = {
  hello: { t: 'Dot here, on the winch. I have your rope. Off you go.', when: 'the first map, as it opens' },
  wake: { t: 'They have seen you. Take your step first, then hit them.', when: 'the first pack that ever wakes' },
  soul: { t: 'Somebody is stuck out there. Get next to them and I will pull them up.', when: 'a person in danger comes into view', p: 1 },
  saved: { t: 'Got them. They are on the rope. You carry on.', when: 'a person is reached in time', p: 1 },
  stove: { t: 'They are sat by the stove with a blanket on. That was well done.', when: 'the end of a map on which somebody was saved' },
  drowned: { t: 'They went under. I am sorry. Finish up and come home.', when: 'a person is not reached in time', p: 1 },
  rush: { t: 'Three in one go. Take the extra breath and use it.', when: 'a rush' },
  held: { t: 'You took all of that on your guard. Nicely held.', when: 'Guard stops a blow that would have taken a third of your life' },
  wave: { t: 'More coming in behind. Make some room while you can.', when: 'the next wave is a turn away' },
  low: { t: 'You are hurt. Guard now, and drink something if you have it.', when: 'life falls under a third', p: 1 },
  stop: { t: 'Do not stand there. Move first.', when: 'End turn would be the end of you, and you touch it', p: 1 },
  boss: { t: 'That is a big one. See what it means to do, and stand somewhere else.', when: 'a boss wakes, once its name has been read' },
  bossshove: { t: 'A big one. Step to its corner, then shove it. It will show you its back.', when: 'the same, until you have hit a boss from behind, if your deck can shove' },
  bosslamp: { t: 'A big one. Step to its corner, and throw your light past the other side. It will look away.', when: 'the same, if your deck has a light to throw' },
  bossdecoy: { t: 'A big one. Step to its corner, and set your decoy on the other side. It will look away.', when: 'the same, if your deck has a decoy' },
  bossslip: { t: 'A big one. You have a card that gets you behind it. Save your best hit for that.', when: 'the same, if a card brings you behind it or turns it round' },
  half: { t: 'Halfway there. Do not hurry the rest of it.', when: 'a boss falls under half its life' },
  down: { t: 'It is down. Take your time and pick up what it was wearing.', when: 'a boss is beaten', p: 1 },
  first: { t: 'That is the first of the big ones. I will put it up on the board.', when: 'the first boss a character ever beats, instead of "down"', p: 1 },
  named: { t: 'That has somebody\'s name on it. Hang on to it.', when: 'a Named item is picked up' },
  fall: { t: 'I have you. Let go of everything, and I will wind you in.', when: 'the first fall of a character', p: 1 },
  again: { t: 'Up you come. We will get you dry and look at your gear.', when: 'any later fall', p: 1 },
  clear: { t: 'That is the last of them. Come up when you are ready.', when: 'a map is won' },
  leave: { t: 'That will do. Hold on tight, I am bringing you up.', when: 'he leaves the wreck with some of them still standing' },
  deep: { t: 'It is a long way down from here. I will keep the rope tight.', when: 'the way down into the deep is taken' },
  back: { t: 'There you are. I have never had that much rope out.', when: 'back from the deep, on your own feet', p: 1 },
  home: { t: 'You are back. Your coat is where you left it.', when: 'the harbour, after two days or more away' },
};
const dotSays = (() => {
  const DIR = 'assets/voice/dot/', REST = 14, raw = {};
  let have = null, haveP = null, said = new Set(), on = null, until = 0, next = null, timer = 0, cur = null, warm = 0;
  const outing = () => { try { return typeof C !== 'undefined' && C || null; } catch (e) { return null; } };
  // which lines are recorded, and the mark that makes a browser fetch a new recording
  const list = () => haveP || (haveP = fetch(DIR + 'lines.json').then(r => r.ok ? r.json() : {}).catch(() => ({})).then(j => have = j.lines || {}));
  const get = id => raw[id] || (raw[id] = fetch(DIR + id + '.mp3?h=' + have[id][0]).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).catch(e => { delete raw[id]; throw e; }));
  const now = () => performance.now() / 1000;
  function drip() { until = Math.max(until, now() + .6); sfx('dot'); }
  function speak(id) {
    const L = have && have[id], me = {}; cur = me; said.add(id);
    if (!L) { drip(); return; }
    until = now() + L[1] + .35; // held from now on, whatever the line does
    get(id).then(b => AU.speak(b.slice(0), L[1], () => cur === me && SND)).then(k => { if (cur !== me) return; if (k) until = now() + L[1] + .35; else if (SND) drip(); }).catch(() => { if (cur === me && SND) drip(); });
  }
  // true: it is being said, or will be in a moment. The words are DOT_LINES[id].t, for whoever wants to show them
  function says(id) {
    try {
      const q = DOT_LINES[id], c = outing(); if (!q) return false; if (c && c !== on) { on = c; said = new Set(); next = null; clearTimeout(timer); } // a new map: everything may be said again
      if (!SND || said.has(id) || !AU.live()) return false; if (!have) list();
      const t = now(); if (t < until) { if (!q.p || next && DOT_LINES[next.id].p) return false; next = { id, by: until + 1 }; clearTimeout(timer); timer = setTimeout(() => { const n = next; next = null; if (n && now() < n.by && SND) says(n.id); }, (until - t) * 1000 + 60); return true; }
      if (!q.p && t < until + REST && until) return false; // she shuts up in between
      if (!have) { said.add(id); const me = cur = {}; until = t + 6; list().then(() => { if (cur !== me) return; until = 0; if (SND) speak(id); }); } else speak(id);
      if (!warm && !(navigator.connection && navigator.connection.saveData)) { warm = 1; setTimeout(() => list().then(() => Object.keys(have).reduce((p, k) => p.then(() => get(k)).catch(() => { }), Promise.resolve())), 6000); } // the rest, quietly, one at a time
      return true;
    } catch (e) { return false; }
  }
  if (typeof document !== 'undefined') addEventListener('load', () => setTimeout(list, 2500), { once: true });
  says.hush = () => { cur = null; next = null; clearTimeout(timer); until = Math.min(until, now()); try { AU.hushVoice(); } catch (e) { } };
  says.fresh = () => { said = new Set(); on = outing(); until = 0; };
  says.busy = () => now() < until;
  return says;
})();
if (typeof module !== 'undefined') module.exports = { DOT_LINES };
