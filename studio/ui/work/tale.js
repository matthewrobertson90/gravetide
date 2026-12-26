// ================= the story (story.js): a card from Dot in the harbour, never two on one visit, and the page that keeps it =================
let uTold1 = 0;
// asked whenever the harbour has settled. Everything that waits for the player goes first
function uTaleNew() {
  if (uTold1 || !h || tab !== 'atlas' || $('town').hidden || !$('ov').hidden || $('deep') || !$('start').hidden || h.news || h.chest || h.named || h.pick?.length || h.ascDue || !$('load').hidden || HELD || h.rose || h.pending || $('seab') || HB.S?.going) return; const c = STORY.next(h); if (!c) return;
  uTold1 = 1; STORY.told(h, c); save(1); if (c.id === 'way') { sfx('a_whale'); return uSight(c); } if (c.id === 'hob') { sfx('a_chime'); return uSight(c); }
  sfx('open'); buzz('good'); sheet(`<div class="dotc"><img src="assets/ui/dot.webp" alt="Dot"><div><h2>${esc(c.n)}</h2><p>${esc(c.say)}</p></div></div><div class="foot"><button class="go sp" data-a="shut">Go on</button></div>`, 'cloth');
}
// the first sight of it: four lamps, a pause, and a fifth comes on lower down
function uSight(c) {
  const hob = c.id === 'hob'; uDeep().className = 'sight'; uDeep().innerHTML = `${uStreet(hob ? 9 : 4, { next: 1 })}<header><h1>${esc(c.n)}</h1></header><section class="dsg"><p>${esc(c.see)}</p><p class="dq"><img src="assets/ui/dot_s.webp" alt="Dot"><span>${esc(c.say)}</span></p><div class="dch"><button class="side" data-a="dhome"><span>${hob ? 'Go on' : 'Later'}</span></button>${hob ? '' : '<button class="go" data-a="down"><span>Go and look</span></button>'}</div></section>`; uDeepBind(); setTimeout(() => $('deep')?.classList.contains('sight') && sfx('a_bell'), calm() ? 0 : 1700);
}
// What you know so far: on the Character screen, newest first, with the one question that is open
function uKnown() { const q = STORY.ask(h), L = STORY.known(h); return `<section class="hsc known"><h3>What you know so far</h3>${q ? `<p class="kq"><b>${esc(q[0])}</b><small>${esc(q[1])}</small></p>` : ''}${L.slice(0, 10).map(s => `<p class="kl">${esc(s)}</p>`).join('')}</section>`; }
