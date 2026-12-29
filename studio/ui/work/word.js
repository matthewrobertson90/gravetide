// ================= what a thing is, said where it is touched: a small card beside the finger. The nine words, lures, Rough marks, and whatever lies in the spoils of a map =================
// uTip(el, title, html, kind, id) puts the card by el, with a way to that entry of the encyclopaedia. acts.what(k): U_TELL below, asked for by name from any screen
const uTip = (el, title, html, kind, id) => { const t = $('kwt'), r = el.getBoundingClientRect(); t.innerHTML = `<b>${title}</b>${html}${kind ? uWikiT(kind, id) : ''}`; t.hidden = false; const w = t.offsetWidth, hh = t.offsetHeight; t.style.left = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12) + 'px'; t.style.top = clamp(r.top - hh - 8 > 8 ? r.top - hh - 8 : r.bottom + 8, 8, Math.max(8, innerHeight - hh - 8)) + 'px'; };
const uLureHow = () => uShutT('hooks') ? 'You can set lures once they have opened in the harbour.' : 'Set it on Set out, under Prepare.', uLurePay = () => Math.max(1, Math.round(GEAR.salt(EG.topTier(h)) * PRICE.lure));
const U_TELL = {
  lure: () => ['A lure', `<p>It adds one thing to one map: more letters, a chest, a sure find.</p><p>${uLureHow()} It needs a chart. It is used up when you go, whether you win or fall.</p><p>About one won map in five leaves a lure.${uShutT('market') ? '' : ` The Market sells them for about ${uLurePay()} salt.`}</p>`],
  rough: () => { const n = Object.keys(h.rough || {}).length; return ['A Rough mark', `<p>Win a place at tier ${EG.ROUGH_T} or higher with two dangers or more on its chart. It is marked for good, once for each place.</p><p>Every two marks give a Soundings point. With ${INVITE.need} you are sent an Invitation to the Harbourmaster. You have ${n}.</p><p>Rolling dangers costs salt. They make the map harder, and it pays more.</p>`]; },
};
acts.what = (k, el) => { const q = U_TELL[k]?.(); if (q) uTip(el, ...q, 'word', k); };
const uWhat = (k, label) => `<button class="k-text whb" data-a="what" data-v="${k}">${label}</button>`;
// the small things a map left: what each is, what it does, and where it is used
const U_LOOT = {
  chart: (k, n) => [n, '<p>It opens this place once. Choose it on Set out.</p>'],
  cur: k => [CUR[k].n, `<p>${esc(GEAR.EMBER[k].d)}</p><p>Open an item in Gear to use it.</p>`],
  rig: k => [RIGS[k].n, `<p>${esc(RIGS[k].d)}</p><p>You put it on a card in Skills.</p>`],
  letter: k => { const L = LETTER[k], n = h.letters[k] || 0; return [`From ${esc(L.n)}`, `<p>${L.need} of these can be traded for: ${esc(EG.pays(h, L).n)}.</p><p>You have ${n}.</p>`]; },
  lure: k => [LURE[k].n, `<p>A lure. ${esc(LURE[k].d)}</p><p>${uLureHow()} It works on one map with a chart, and is used up whether you win or fall.</p>`],
  key: k => [EG.keyName(k), k === 'inv' ? '<p>It opens the Harbourmaster\'s office, once. It is under Keys on Set out.</p>' : '<p>One Seal from each of the three gates opens the Gravetide. They are under Keys on Set out.</p>'],
};
acts.tinfo = (v, el) => { const q = U_LOOT[el.dataset.k]?.(el.dataset.key, v); q ? uTip(el, ...q, { cur: 'ember' }[el.dataset.k] || el.dataset.k, el.dataset.key) : toast(v); };

// ================= the encyclopaedia, opened at one entry over whatever is on the screen =================
// uWiki(kind, id): kind is word card rig item foe boss rival danger place letter lure ember stone hand and so on (any kind in studio/wiki), id what the rules call it. For 'item' it may be the item itself or its id in the bag. Without an id: the list of that kind. Without either: the contents.
// It lies over the game in a frame of its own, from the same folder, so nothing under it is touched: a fight waits, a sheet stays open, a list keeps its place. Close, Escape and the browser's Back put it away.
// uWikiB(kind, id, name) is the small book beside a thing, uWikiT(kind, id, words) the same as words. Never a second meaning for a tap that already does something
const U_BOOK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg>';
const uWikiB = (kind, id, name = '') => `<button class="bare wkb" data-a="wiki" data-v="${kind}:${esc(id ?? '')}" aria-label="Read about ${esc(name || 'this')}">${U_BOOK}</button>`, uWikiT = (kind, id, words = 'Read more') => `<button class="k-text whb" data-a="wiki" data-v="${kind}:${esc(id ?? '')}">${words}</button>`;
const uSlug = s => String(s).toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, '-');
function uWikiAt(kind, id) { // the address in the book
  if (!kind) return 'home'; const none = id == null || id === '';
  if (kind === 'item') { const it = typeof id === 'object' && id ? id : h && uFindIt(id); if (!it) return 'items'; return it.h ? 'hbase/' + it.b : it.kp != null ? 'kept/' + it.kp : it.u != null ? 'named/' + it.u : 'base/' + it.b; }
  if (none) return kind + '/'; if (kind === 'word') { const k = { breath: 'how/breath', strike: 'how/amounts', craft: 'how/amounts', life: 'how/amounts', behind: 'how/behind', din: 'how/din', foot: 'how/footing', wave: 'how/waves', free: 'how/free', rush: 'how/rush', light: 'how/light', marks: 'how/marks', turn: 'how/turn', power: 'shores', prize: 'how/prize', rig: 'rig/', lure: 'lure/', rough: 'chart/rough' }[id]; if (k) return k; }
  if (kind === 'foe' && PROPS[id] || kind === 'ground') return 'how/' + id; if (kind === 'pack') return 'pack/' + uSlug(id);
  if (kind === 'foe' && FOES[id]?.rival) return 'rival/' + id; if ((kind === 'foe' || kind === 'boss') && FOES[id]?.rival) return 'rival/' + id; if (kind === 'boss' || kind === 'foe' && BOSS[id]) return 'boss/' + (BOSSES[id]?.art || id); if (kind === 'place' && id === 'harbour') return 'boss/b_harbour'; if (kind === 'spot') { const [p, k] = String(id).split('.'), q = OPEN.all(p)?.[k]; return k === 'stair' ? 'down' : q ? `spot/${p}-${uSlug(q[0])}` : 'shore/' + p; } if (kind === 'key') return 'charts'; return `${kind}/${id}`;
}
const uWikiUp = () => { const b = $('book'); return !!b && !b.hidden; };
function uWiki(kind, id) {
  const at = uWikiAt(kind, id), s = h && P0?.K?.s, fig = s ? { s: Math.round(s.strike), g: Math.round(s.guard), c: Math.round(s.craft), l: Math.round(s.life) } : null; let b = $('book'); if (!uWikiUp()) uWiki.back = document.activeElement; if (!$('kwt').hidden && !document.activeElement?.closest?.('#kwt')) uUnkw(); buzz('tap');
  if (!b) { b = document.createElement('div'); b.id = 'book'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Encyclopaedia'); b.innerHTML = '<p>Opening the encyclopaedia.</p><button class="k-x" aria-label="Close the encyclopaedia">&times;</button>'; b.querySelector('button').onclick = e => { e.stopPropagation(); uWikiShut(); }; document.body.append(b); }
  b.hidden = false; b.querySelector('button').focus({ preventScroll: true }); let f = b.querySelector('iframe'); const W = f?.contentWindow; if (W?.WIKI) return W.WIKI.go(at, fig);
  f?.remove(); f = document.createElement('iframe'); f.title = 'Encyclopaedia'; f.src = `wiki/index.html?in=1${fig ? `&s=${fig.s}&g=${fig.g}&c=${fig.c}&l=${fig.l}` : ''}#${at}`; const p = b.querySelector('p'); p.textContent = 'Opening the encyclopaedia.'; f.onload = () => { if (!f.contentWindow?.WIKI) p.textContent = 'The encyclopaedia could not be opened. Close it and try again.', f.remove(); else f.classList.add('on'); }; b.append(f);
}
function uWikiShut() { const b = $('book'); if (!uWikiUp()) return; b.hidden = true; sfx('close'); const e = uWiki.back; uWiki.back = null; if (e?.isConnected) e.focus?.({ preventScroll: true }); else window.focus(); }
acts.wiki = v => { const [, k, id] = /^([^:]*):?(.*)$/s.exec(v || ''); uWiki(k || undefined, id); };
// while it is open no key reaches the game under it
addEventListener('keydown', e => { if (!uWikiUp()) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); uWikiShut(); } }, true);
