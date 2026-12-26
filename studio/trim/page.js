'use strict';
// GRAVETIDE, trimmed - the page round the fight: choose a class, a depth, a map and a set of rules, play it, and see how it went. Loaded last, over the whole of the game's own interface.
// The game's functions declared with `function` are replaced or wrapped here by name; what is `const` over there is left alone. Nothing is saved but the last choice, the sound and speed settings, and the last result of each map.
const TPAGE = (() => {
  const X = {}, NAME = { false: 'Today\u2019s rules', true: 'Trimmed rules' }, CL = { reaver: 'Close in. Shoves, borrows, pays with kills.', pyre: 'From afar. Fire on the ground, and a light that baits.' };
  const SAY = ['In a fight every step costs 1 breath, and dodging a blow no longer makes your next card stronger.', 'Your deck holds two copies of a card at most, and two more of your class\u2019s own skills fill the gaps.', 'You draw four cards a turn, not five.'];
  X.SAY = SAY; const S = X.sel = Object.assign({ cls: 'reaver', t: 9, map: 0, on: true }, TRIM_BOX.get('last')); if (!TRIM_HEROES[S.cls]) S.cls = 'reaver'; if (!TRIM_MAPS[S.t]) S.t = 9; S.map = S.map ? 1 : 0; S.on = !!S.on;
  const best = TRIM_BOX.get('best') || {}, key = (s = S, on = s.on) => [s.cls, s.t, s.map, on ? 1 : 0].join(), copy = o => JSON.parse(JSON.stringify(o)), node = (s = S) => ATL[TRIM_MAPS[s.t][s.map]];

  // ----- the page never saves a character, never goes to the harbour, never asks for a file that is not here -----
  save = () => TRIM_BOX.put('set', { spd: DB.spd, snd: DB.snd, mus: DB.mus, fx: DB.fx, tm: DB.tm }); pend = () => { }; connect = async () => { }; uBackground = async () => { }; town = () => X.choose(); startScreen = () => X.choose(); uLvl = () => { }; Combat.live = false; // a level is worth nothing on a page that keeps nothing

  // ----- choosing -----
  const el = $('start'), btn = (k, v, on, html, cl = '') => `<button class="${cl}${on ? ' on' : ''}" data-t="${k}.${v}" aria-pressed="${!!on}">${html}</button>`, dk = {};
  X.deck = (s = S) => { const k = [s.cls, s.t, s.on].join(); if (dk[k]) return dk[k]; const was = TRIM.on; TRIM.set(s.on); try { const C = new Combat(copy(TRIM_HEROES[s.cls][s.t]), TRIM.map(mapInfo(TRIM_HEROES[s.cls][s.t], node(s).id, 0, []))); return dk[k] = { L: Object.values(C.K).filter(I => I.copies).map(I => [I.copies, I.sk.n]), draw: C.D.draw }; } finally { TRIM.set(was); } };
  X.choose = () => {
    if (S.on) TRIM_BOX.put('told', 1); C = null; h = null; uCoachHide(); $('town').hidden = $('fight').hidden = true; if (!$('ov').hidden) shut(); el.hidden = false; el.className = 'tp'; const d = X.deck();
    el.innerHTML = `<div class="tpw"><header><h1>Gravetide</h1><p>Today, trimmed. Play the same map under both sets of rules.</p></header>
<section class="tpc" aria-label="Class">${Object.keys(CL).map(c => btn('cls', c, S.cls === c, `<span class="tpf"><img src="assets/ui/portrait_${c}.webp" alt=""></span><span><b>${CLASSES[c].n}</b><small>${CL[c]}</small></span>`, 'tpk')).join('')}</section>
<section class="tpr" aria-label="Depth">${Object.keys(TRIM_MAPS).map(t => btn('t', t, S.t === +t, `<b>Tier ${t}</b><small>Level ${TRIM_HEROES[S.cls][t].lvl}</small>`)).join('')}</section>
<section class="tpr" aria-label="Map">${TRIM_MAPS[S.t].map((id, i) => btn('map', i, S.map === i, `<b>${esc(ATL[id].n)}</b><small>${esc(BOSSES[ATL[id].boss].n)}</small>`)).join('')}</section>
<section class="tpr tpu" aria-label="Rules">${[false, true].map(v => btn('on', v ? 1 : 0, S.on === v, `<b>${NAME[v]}</b><small>${v ? 'Three cheap changes' : 'The game as it is'}</small>`)).join('')}</section>
<div class="tpx">${S.on ? `<ol>${SAY.map(s => `<li>${s}</li>`).join('')}</ol>` : '<p>One free step a turn. Each blow you step out of makes your next card hit 25% harder. Five copies of your main card, and five cards a turn.</p>'}<p class="tpd"><b>Your deck, ${d.L.reduce((a, x) => a + x[0], 0)} cards:</b> ${d.L.map(x => `${x[0]} ${esc(x[1])}`).join(', ')}. You draw ${d.draw}, and more if your gear says so.</p></div>
<button class="go" data-t="go.1">Set out</button></div>`; if (typeof music === 'function') music('title');
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; wakeAudio(); const [k, v] = b.dataset.t.split('.'); sfx('ui'); if (k === 'go') return X.go(); if (k === 'cls') S.cls = v; if (k === 't') S.t = +v; if (k === 'map') S.map = +v; if (k === 'on') S.on = v === '1'; X.choose(); el.querySelector(`[data-t="${b.dataset.t}"]`)?.focus({ preventScroll: true }); });

  // ----- a map -----
  // the shore is laid out from the same numbers under both sets of rules, so that it is the same map with the same people on it
  let seed = 0; const lcg = q => () => (q = (q * 16807) % 2147483647) / 2147483647, b0 = WORLD.build; WORLD.build = C => { if (seed) setRng(lcg(seed * 7 + 3)); return b0(C); };
  let going = 0; X.go = () => {
    if (going) return; going = 1; TRIM_BOX.put('last', S); TRIM.set(S.on); h = copy(TRIM_HEROES[S.cls][S.t]); IT.migrate(h); EG.migrate(h); h.gd = { v: 1, w: 4, s: 99, d: {}, r: {}, off: 1 }; h.st = { ...h.st, maps: 50 }; uStamp(h); DB.heroes = [h]; DB.cur = 0; changed(); /* works out what the character is worth; without it a tap on a leader fails, see NOTES.md */
    const M = TRIM.map(mapInfo(h, node().id, 0, [])); if (!$('ov').hidden) shut(); uVeil(uFightArt(M), 'Going out to ' + M.n, 15000, M.ep).then(() => { going = 0; el.hidden = true; seed = S.t * 1009 + S.map * 77 + (S.cls === 'pyre' ? 5 : 2); setRng(lcg(seed)); try { fight(M); } finally { seed = 0; setRng(Math.random); } X.tally = C.trimT = { lost: 0, by: {}, plays: {}, steps: 0 }; $('fight').classList.toggle('trim', S.on); });
  };
  // what it cost you and what did it, written down as it happens. A copy the game plays ahead on (fore) writes nothing
  { const P = Combat.prototype, wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { return this.fore || !this.trimT ? o.apply(this, a) : f.call(this, () => o.apply(this, a), a); }; };
    wrap('lose', function (go) { const l0 = this.life + this.ward, n = this.ev.length, r = this.portals; go(); const o = this.ev.slice(n).find(e => e.t === 'ouch'), d = o ? o.d : Math.max(0, l0 - this.life - this.ward); if (d > 0) { this.trimT.lost += d; const k = o?.by || 'Other'; this.trimT.by[k] = (this.trimT.by[k] || 0) + d; } });
    wrap('play', function (go, a) { const k = this.hand[a[0]], n = k && this.K[k.s].sk.n, r = go(); if (r && n) this.trimT.plays[n] = (this.trimT.plays[n] || 0) + 1; return r; });
    wrap('step', function (go) { const q = WORLD.quiet(this), r = go(); if (r && !q) this.trimT.steps++; return r; }); wrap('unstep', function (go) { const r = go(); if (r) this.trimT.steps--; return r; }); }

  // ----- how it went. Never the harbour -----
  finish = () => {
    const c = C, T = c.trimT || { by: {}, plays: {}, lost: 0 }, won = c.over === 'won', left = quit; quit = 0; music(won ? 'win' : 'lose'); buzz(won ? 'good' : 'deny'); const full = (c.map.tier > 4 ? 2 : 3), falls = Math.max(0, full - Math.max(0, c.portals)), by = Object.entries(T.by).sort((a, b) => b[1] - a[1]).slice(0, 3), pl = Object.entries(T.plays).sort((a, b) => b[1] - a[1]), n = pl.reduce((a, x) => a + x[1], 0), res = { won, left: !!left, turns: c.turn, lost: Math.round(T.lost), falls, steps: T.steps };
    if (!left) { best[key()] = res; TRIM_BOX.put('best', best); } const o = best[key(S, !S.on)], row = (a, b) => `<div class="k-line"><span>${a}</span><b class="k-num">${b}</b></div>`, pool = c.D.life + c.D.ward; C = null; X.last = res; $('tolln')?.remove(); uCoachHide();
    sheet(`<header class="tps"><p class="k-lab">${esc(c.map.n)}, tier ${c.map.tier}. ${NAME[S.on]}</p><h1>${left ? 'You left the map' : won ? 'Map cleared' : 'You fell'}</h1></header>
${row('Turns', c.turn)}${row(`Life lost in all (you carry ${num(pool)})`, num(T.lost))}${row('Falls', `${falls} of ${full}`)}${row('Steps in a fight', T.steps || 0)}
${by.length ? `<h3>${won || left ? 'What hurt you most' : 'What beat you'}</h3>${by.map(([k, v]) => row(esc(k), num(v))).join('')}` : ''}
${n ? `<h3>What you played</h3><p class="dim">${pl.map(([k, v]) => `${esc(k)} ${v}`).join(', ')}.</p>` : ''}
${o ? `<p class="tpo">Under ${NAME[!S.on].toLowerCase()}, last time: ${o.won ? 'cleared' : 'fell'} in ${o.turns} turn${o.turns === 1 ? '' : 's'}, ${num(o.lost)} life lost, ${o.falls} fall${o.falls === 1 ? '' : 's'}.</p>` : ''}
<div class="foot tpb"><button class="go" data-a="tagain">Same again</button><button data-a="tother">Same map, other rules</button><button data-a="tnew">Choose again</button></div>`, 'cloth tpend', 1);
  };
  acts.tagain = () => X.go(); acts.tother = () => { S.on = !S.on; X.go(); }; acts.tnew = () => X.choose();
  $('fmenu').innerHTML = '<span>Leave</span>'; $('fmenu').onclick = () => { if (C && !C.over) sheet(`<h2>Leave this map?</h2><p>It ends here, and nothing is kept.</p>${S.on ? `<h3>The trimmed rules</h3><ol class="tpol">${SAY.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}<div class="foot"><button class="sp" data-a="leave">Leave</button><button class="go sp" data-a="shut">Keep fighting</button></div>`, 'cloth'); };

  // ----- words and lights that the trimmed rules make untrue -----
  // with no free step the game lights no squares until you ask. They stay lit, since stepping is still what you do most
  const lit0 = uLit; uLit = () => { lit0(); if (TRIM.on && F && C && !F.lit && !aimS && sel < 0 && !pickU && !C.over && !C.ending && !C.offer && !uQuiet() && C.free < 1 && C.canStep()) { F.dgr = 1; F.lit = [...C.steps().values()].map(uSqT); } };
  const uSqT = s => [s.y, s.c, armed === s.y + ',' + s.c ? 1.6 : 1, FORE.has(C, s.y, s.c) ? FORE.square(C, s.y, s.c) : 0, uWakes(s.y, s.c).length ? 1 : 0];
  const FIX = [['You have moved this turn. Moving again costs 1 breath.', 'A step costs 1 breath while anybody is awake.'], ['You have moved, and have no breath to move again.', 'A step costs 1 breath, and you have none left.'], ['You have moved this turn', 'A step costs 1 breath'], ['Tap a lit square to move again for 1 breath.', 'Tap a lit square to go there.'],
    ['Getting off every red square costs nothing on your first move.', 'Stepping off red costs 1 breath, so keep one back for it.'], ['You stood on red. One move a turn is free: step off, or shove them away.', 'You stood on red. Keep 1 breath back to step off, or shove them away.'], ['Breath pays for cards.', 'Breath pays for cards and for steps.'], ['Kill with it and you may move again, once a turn.', 'Kill with it and your next step is free, once a turn.'], ['you may move again for free', 'your next step is free'], ['move once more for free', 'take one step for free'], ['One of the lit squares', 'One of the lit squares']];
  const mend = r => { if (!TRIM.on) return; const w = document.createTreeWalker(r, 4); for (let n; n = w.nextNode();) for (const [a, b] of FIX) if (n.nodeValue.includes(a)) n.nodeValue = n.nodeValue.replace(a, b); }, eye = new MutationObserver(L => { for (const r of new Set(L.map(l => l.target.nodeType === 1 ? l.target : l.target.parentNode))) if (r?.isConnected) mend(r); });
  for (const id of ['tip', 'sheet', 'cmd', 'fight', 'kwt']) if ($(id)) eye.observe($(id), { childList: true, subtree: id !== 'fight' });
  // the chooser says the rules. Whoever comes to them by "Same map, other rules" without having read them there is told on the shore, once
  const f0 = fight; fight = M => { f0(M); $('trimn')?.remove(); if (!TRIM.on || TRIM_BOX.get('told')) return; const n = document.createElement('div'); n.id = 'trimn'; n.setAttribute('role', 'dialog'); n.innerHTML = `<h2>Trimmed rules</h2><ol>${SAY.map(s => `<li>${s}</li>`).join('')}</ol><button class="go">Go on</button>`; $('fight').append(n); n.querySelector('button').onclick = () => { TRIM_BOX.put('told', 1); n.remove(); sfx('ui'); }; };

  boot2 = () => { Object.assign(DB, TRIM_BOX.get('set') || {}); DB.gdone = 1; SND = DB.snd !== false; MUS = DB.mus !== false; if (!(DB.spd >= 1 && DB.spd <= 3)) DB.spd = 1; X.choose(); };
  return X;
})();
