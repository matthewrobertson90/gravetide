// ================= what a thing is, said where it is touched: a small card beside the finger. The nine words, lures, Rough marks, and whatever lies in the spoils of a map =================
// uTip(el, title, html) puts the card by el. acts.what(k): U_TELL below, asked for by name from any screen
const uTip = (el, title, html) => { const t = $('kwt'), r = el.getBoundingClientRect(); t.innerHTML = `<b>${title}</b>${html}`; t.hidden = false; const w = t.offsetWidth, hh = t.offsetHeight; t.style.left = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12) + 'px'; t.style.top = clamp(r.top - hh - 8 > 8 ? r.top - hh - 8 : r.bottom + 8, 8, Math.max(8, innerHeight - hh - 8)) + 'px'; };
const uLureHow = () => uShutT('hooks') ? `You can set lures ${(n => n > 1 ? `in ${n} more maps` : 'after the next map')(Math.max(1, 8 - h.st.maps))}.` : 'Set it on Set out, under Prepare.', uLurePay = () => Math.max(1, Math.round(GEAR.salt(EG.topTier(h)) * PRICE.lure));
const U_TELL = {
  lure: () => ['A lure', `<p>It adds one thing to one map: more letters, a chest, a sure find.</p><p>${uLureHow()} It needs a chart. It is used up when you go, whether you win or fall.</p><p>About one won map in five leaves a lure.${uShutT('market') ? '' : ` The Market sells them for about ${uLurePay()} salt.`}</p>`],
  rough: () => { const n = Object.keys(h.rough || {}).length; return ['A Rough mark', `<p>Win a place at tier ${EG.ROUGH_T} or higher with two dangers or more on its chart. It is marked for good, once for each place.</p><p>Every two marks give a Soundings point. With ${INVITE.need} you are sent an Invitation to the Harbourmaster. You have ${n}.</p><p>Rolling dangers costs salt. They make the map harder, and it pays more.</p>`]; },
};
acts.what = (k, el) => { const q = U_TELL[k]?.(); if (q) uTip(el, ...q); };
const uWhat = (k, label) => `<button class="k-text whb" data-a="what" data-v="${k}">${label}</button>`;
// the small things a map left: what each is, what it does, and where it is used
const U_LOOT = {
  chart: (k, n) => [n, '<p>It opens this place once. Choose it on Set out.</p>'],
  cur: k => [CUR[k].n, `<p>${esc(GEAR.EMBER[k].d)}</p><p>Open an item in Gear to use it.</p>`],
  letter: k => { const L = LETTER[k], n = h.letters[k] || 0; return [`From ${esc(L.n)}`, `<p>${L.need} of these can be traded for: ${esc(EG.pays(h, L).n)}.</p><p>You have ${n}.</p>`]; },
  lure: k => [LURE[k].n, `<p>A lure. ${esc(LURE[k].d)}</p><p>${uLureHow()} It works on one map with a chart, and is used up whether you win or fall.</p>`],
  key: k => [EG.keyName(k), k === 'inv' ? '<p>It opens the Harbourmaster\'s office, once. It is under Keys on Set out.</p>' : '<p>One Seal from each of the three gates opens the Gravetide. They are under Keys on Set out.</p>'],
};
acts.tinfo = (v, el) => { const q = U_LOOT[el.dataset.k]?.(el.dataset.key, v); q ? uTip(el, ...q) : toast(v); };
