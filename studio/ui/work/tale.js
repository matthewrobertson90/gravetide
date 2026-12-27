// ================= the story (story.js): a card from Dot in the harbour, never two on one visit, and the page that keeps it =================
let uTold1 = 0;
// asked whenever the harbour has settled. Everything that waits for the player goes first
function uTaleNew() {
  if (uTold1 || !h || tab !== 'atlas' || $('town').hidden || !$('ov').hidden || $('deep') || !$('start').hidden || h.news || h.chest || h.named || h.pick?.length || h.cardPick || FOLK.due() || h.ascDue || !$('load').hidden || HELD || h.rose || h.pending || $('seab') || HB.S?.going || HB.S?.at === 'home') return; const c = STORY.next(h); if (!c) return;
  uTold1 = 1; STORY.told(h, c); save(1); if (c.id === 'way') { sfx('a_whale'); return uSight(c); } if (c.id === 'hob') { sfx('a_chime'); return uSight(c); }
  sfx('open'); buzz('good'); sheet(`<div class="dotc"><img src="assets/ui/dot.webp" alt="Dot"><div><h2>${esc(c.n)}</h2><p>${esc(c.say)}</p></div></div><div class="foot"><button class="go sp" data-a="shut">Go on</button></div>`, 'cloth');
}
// ---------- what has just opened: one card a visit, in the order they open. What it is, why he wants it now, and one button that goes there. The ids are first.js TELL ----------
let uOpen1 = -1;
const U_OPENS = {
  case: () => ({ n: 'Choosing a chart', art: 'item/x_invite', s: `A chart opens one place, once, and the tier on it says how strong the place is. A higher tier is harder and pays better. The one marked <b>Moves you on</b> is the next step: win it and tier ${Math.min(16, GOAL.best(h) + 2)} charts begin to turn up.`, b: 'See your charts', go: () => acts.hbcase() }),
  hand: () => ({ n: 'Somebody to come along', art: uHireArt('bram'), s: 'One hired hand walks out with you. You give the orders and choose what they wear. The first asks for nothing.', b: 'See who is free', go: () => { town('gear'); acts.gpage('hand'); } }),
  sea: () => ({ n: 'The sea chart', art: 'item/x_glass', s: 'Every place there is, which of them you have won, and how far the sea has gone back. The places past those you have won are open to you.', b: 'Open the sea chart', go: () => HB.open('sea') }),
  ledger: () => ({ n: 'Your collection', art: 'item/x_pen', s: 'Every boss you have beaten and every Named and Kept thing you have found, with outlines for the rest. You can also save a whole setup now, under Prepare.', b: 'Open it', go: () => HB.open('ledger') }),
  post: () => ({ n: 'Letters', art: 'letter/l0', s: 'Monsters carry letters that never arrived. Bring one writer\u2019s whole set back and you get the very thing the page names, so it is how you hunt for one item.', b: 'Read the letters', go: () => HB.open('post') }),
  rack: () => ({ n: 'Dangers', art: 'item/x_pen', s: 'For salt you can roll dangers onto a chart. Each one changes how you have to fight and raises what the map pays. Roll one when a map has begun to feel easy.', b: 'Prepare a chart', go: () => { HB.open('slip'); HB.prep(1); } }),
  shore: () => ({ n: 'The Long Marsh', art: 'prop/lantern', s: 'A chart gives you whatever it gives. On this shore you choose. Three people out there have something for you: say which you want, beat a few places, and whoever has it comes out to fight you for it.', b: 'See what they have', go: () => acts.hbway(1) }),
  market: () => ({ n: 'The Market', art: 'item/x_salt', s: `It sells gear for the places you are worst dressed, charts, embers and rigs. You have ${num(h.dust)} salt, and this is what salt is for. The stalls change every ${MARKET.restock} maps.`, b: 'Go to the Market', go: () => HB.open('market') }),
  ember: () => ({ n: 'Embers', art: 'item/cur_flux', s: 'An ember changes one thing you have found, and is used up. You have picked up your first. In Gear, touch what you wear, then Embers: each says what it would do before you use it.', b: 'Open Gear', go: () => town('gear') }),
  hooks: () => ({ n: 'Lures', art: 'lure/chandler2', s: 'A lure adds one thing to your next map, such as a chest or more letters, and is used up there. Set one before you go out.', b: 'Set a lure', go: () => { HB.open('slip'); HB.prep(1); } }),
  sound: () => ({ n: 'Soundings', art: 'item/x_glass', s: 'Every new place you win gives a point. Spend them here to decide what your charts leave behind: more letters, more embers or better finds.', b: 'Spend your points', go: () => HB.open('sound') }),
};
function uOpenNew() {
  if (!h || uOpen1 === h.st.maps || tab !== 'atlas' || $('town').hidden || !$('ov').hidden || $('deep') || !$('start').hidden || h.news || h.chest || h.named || h.pick?.length || h.cardPick || FOLK.due() || !$('load').hidden || HELD || h.rose || h.pending || $('seab') || HB.S?.going || HB.S?.at !== 'slip' || HB.S.dr || HB.S.prep) return false; // only on Set out, with nothing begun
  const k = GUIDE.due(); if (!k) return false; uOpen1 = h.st.maps; GUIDE.heard(k); const o = U_OPENS[k](); acts.opgo = () => { shut(); o.go(); };
  sfx('unlock'); buzz('good'); sheet(`<div class="opn">${uPic(o.art, '')}<div><p class="k-lab">New in the harbour</p><h2>${esc(o.n)}</h2><p>${o.s}</p></div></div><div class="foot"><button data-a="shut">Later</button><button class="go sp" data-a="opgo">${esc(o.b)}</button></div>`, 'cloth'); return true;
}
// the first sight of it: four lamps, a pause, and a fifth comes on lower down
function uSight(c) {
  const hob = c.id === 'hob'; uDeep().className = 'sight'; uDeep().innerHTML = `${uStreet(hob ? 9 : 4, { next: 1 })}<header><h1>${esc(c.n)}</h1></header><section class="dsg"><p>${esc(c.see)}</p><p class="dq"><img src="assets/ui/dot_s.webp" alt="Dot"><span>${esc(c.say)}</span></p><div class="dch"><button class="side" data-a="dhome"><span>${hob ? 'Go on' : 'Later'}</span></button>${hob ? '' : '<button class="go" data-a="down"><span>Go and look</span></button>'}</div></section>`; uDeepBind(); setTimeout(() => $('deep')?.classList.contains('sight') && sfx('a_bell'), calm() ? 0 : 1700);
}
// What you know so far: on the Character screen, newest first, with the one question that is open
function uKnown() { const q = STORY.ask(h), L = STORY.known(h); return `<section class="hsc known"><h3>What you know so far</h3>${q ? `<p class="kq"><b>${esc(q[0])}</b><small>${esc(q[1])}</small></p>` : ''}${L.slice(0, 10).map(s => `<p class="kl">${esc(s)}</p>`).join('')}</section>`; }
