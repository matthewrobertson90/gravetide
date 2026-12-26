'use strict';
// GRAVETIDE encyclopaedia: turns to a page, finds things, and keeps the figures at the strength you ask for. What stands on the pages is in book.js.
(() => {
  const $ = i => document.getElementById(i), V = $('view'), Q = $('q'), HI = $('hits'), esc = FIG.esc, B = new Map(BOOK.map(b => [b[0], { id: b[0], k: b[0].split('/')[0], n: b[1], s: b[2], p: b[3], x: b[4], m: b[5], at: b[6], h: b[7] }]));
  FIG.names(NAMES); document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(SIGNS).map(([k, d]) => `<symbol id="g-${k}" viewBox="0 0 64 64"><path d="${d}"/></symbol>`).join('')}</svg>`);
  const pic = p => p[0] === '@' ? `<span class="pt${p[1] === '@' ? ' k' : ''}"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#g-${p.replace(/@/g, '')}"/></svg></span>` : `<span class="pw"><img src="../assets/${p}.webp" alt="" loading="lazy"></span>`;
  const kind = e => KINDS[e.k] || (e.k === 'spot' ? KINDS.shore : null), entry = e => `<a class="tile m-${e.m}" href="#${e.id}">${pic(e.p)}<span><b>${esc(e.n)}</b><i>${esc(e.s)}</i></span></a>`;

  // ---------- how strong: the address may bring it (?s=34&g=20&c=18&l=300 or ?t=8), so that the game can show its own character's figures ----------
  const U = new URLSearchParams(location.search), clamp = (v, a, b) => Math.max(a, Math.min(b, v)); let S = FIG.at(clamp(Math.round(+U.get('t')) || 1, 1, 16)), mine = 0;
  for (const [k, a] of [['s', 'strike'], ['g', 'guard'], ['c', 'craft'], ['l', 'life']]) if (+U.get(k) > 0) { S[a] = Math.round(+U.get(k)); mine = 1; }
  const isBase = () => S.t === 1 && S.strike === 10 && S.guard === 10 && S.craft === 10 && S.life == null;
  const figures = (r = V) => { const self = V.dataset.id; for (const e of r.querySelectorAll('[data-q]')) { const t = FIG.say(e.dataset.q, S); if (e.dataset.t !== t) { e.innerHTML = FIG.link(t, self); e.dataset.t = t; } } };
  const strength = () => { for (const d of V.querySelectorAll('.str')) { d.innerHTML = `<details${mine || S.t > 1 ? ' open' : ''}><summary><span>Figures for Strike <b>${S.strike}</b>, Guard <b>${S.guard}</b>, Craft <b>${S.craft}</b></span></summary><label class="rng"><span>As strong as tier <b>${S.t}</b></span><input type="range" min="1" max="16" value="${S.t}" data-r="t"></label><div class="own">${[['strike', 'Strike'], ['guard', 'Guard'], ['craft', 'Craft']].map(([k, n]) => `<label>${n}<input type="number" inputmode="numeric" min="1" max="999" value="${S[k]}" data-r="${k}"></label>`).join('')}</div><p>The slider gives what somebody has whose things have kept up. Or type your own amounts from the Gear screen.</p></details>`; } };
  V.addEventListener('input', e => { const k = e.target.dataset?.r; if (!k) return; if (k === 't') { S = FIG.at(+e.target.value); mine = 0; } else { S = { ...S, [k]: clamp(Math.round(+e.target.value) || 1, 1, 999) }; mine = 1; } const d = e.target.closest('.str'); for (const i of d.querySelectorAll('input')) if (i !== e.target) i.value = S[i.dataset.r]; const b = d.querySelectorAll('summary b'); b[0].textContent = S.strike; b[1].textContent = S.guard; b[2].textContent = S.craft; d.querySelector('.rng b').textContent = S.t; figures(); });

  // ---------- the contents ----------
  const count = k => BOOK.filter(b => b[0].startsWith(k + '/') && !b[6]).length, home = () => `<div class="hero"><h1>Encyclopaedia</h1><p>Every card, stone, item, monster and place, with the figures the game uses. Search at the top finds any of them.</p></div>` + GROUPS.map(([n, L]) => `<section><h2>${n}</h2><div class="tiles big">${L.filter(k => KINDS[k].n).map(k => entry({ id: KINDS[k].list, m: 0, p: KINDS[k].p, n: KINDS[k].n, s: KINDS[k].d })).join('')}</div></section>`).join('');
  $('side').innerHTML = GROUPS.map(([n, L]) => `<h4>${n}</h4>` + L.map(k => `<a href="#${KINDS[k].list}" data-l="${KINDS[k].list}">${KINDS[k].n}</a>`).join('')).join('');

  // ---------- turning to a page ----------
  const spots = {}; let last = null, going = 0; history.scrollRestoration = 'manual';
  // neighbours in the same list, for the two ways on at the foot of a page
  const beside = e => { const L = BOOK.filter(b => b[0].split('/')[0] === e.k && b[0].includes('/') && !b[6]), i = L.findIndex(b => b[0] === e.id); return i < 0 || L.length < 2 ? '' : `<nav class="next" aria-label="Next to this one">${[L[i - 1], L[i + 1]].map((b, j) => b ? `<a href="#${b[0]}" class="${j ? 'fw' : 'bk'}"><i>${j ? 'Next' : 'Before'}</i>${esc(b[1])}</a>` : '<span></span>').join('')}</nav>`; };
  function show() {
    if (last != null) spots[last] = scrollY; let id = decodeURIComponent(location.hash.slice(1)) || 'home', anchor = null, e = B.get(id); if (e?.at) { anchor = 'at-' + id; e = B.get(e.at); } last = location.hash; if (document.activeElement !== Q) { Q.value = ''; $('qx').hidden = true; } hide();
    if (id === 'home') { V.innerHTML = home(); document.title = 'Gravetide encyclopaedia'; V.dataset.id = ''; } else if (!e) { V.innerHTML = `<div class="top"><div><h1>Not in the book</h1></div></div><p>There is no page at this address. Search at the top, or go to the <a href="#home">contents</a>.</p>`; document.title = 'Gravetide encyclopaedia'; V.dataset.id = ''; }
    else {
      const K = kind(e), up = K && K.list !== e.id ? B.get(K.list) : null; V.dataset.id = e.id; document.title = e.n + ' · Gravetide encyclopaedia';
      V.innerHTML = `<p class="crumb"><a href="#home">Contents</a>${up ? `<a href="#${up.id}">${esc(up.n)}</a>` : ''}</p><div class="top m-${e.m}${/class="(big|gc|item)/.test(e.h) ? ' solo' : ''}">${pic(e.p)}<div><h1>${esc(e.n)}</h1><p class="sub">${esc(e.s)}</p></div></div>${e.h}${beside(e)}`; strength(); if (!isBase()) figures(); filters();
      if ((id === 'tree' || id === 'sea')) V.querySelector('.map')?.addEventListener('click', near);
    }
    const lit = e ? kind(e)?.list || e.id : ''; for (const a of $('side').querySelectorAll('a')) a.toggleAttribute('aria-current', a.dataset.l === lit);
    const a = anchor && document.getElementById(anchor); if (a) { a.classList.add('lit'); a.scrollIntoView({ block: 'center' }); } else scrollTo(0, going ? 0 : spots[location.hash] || 0); going = 0;
  }
  addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a) return; if (a.id === 'skip') { e.preventDefault(); V.focus(); return; } going = 1; if (a.getAttribute('href') === location.hash) { hide(); scrollTo(0, 0); going = 0; } }); addEventListener('hashchange', show);
  // the sea chart: the place nearest to the finger, so that small lights are easy to hit
  function near(e) { const m = e.currentTarget; if (m.dataset.map !== 'sea') return; e.preventDefault(); e.stopPropagation(); let b = null, d = 1e9; for (const a of m.querySelectorAll('.pl')) { const r = a.getBoundingClientRect(), q = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY); if (q < d) { d = q; b = a; } } for (const a of m.querySelectorAll('.pl.on')) a.classList.remove('on'); b.classList.add('on'); m.nextElementSibling.innerHTML = `<a class="tile" href="${b.getAttribute('href')}">${pic(B.get(b.getAttribute('href').slice(1)).p)}<span><b>${esc(b.dataset.n)}</b><i>${esc(b.dataset.s)}</i></span></a>`; }
  function filters() {
    const F = [...V.querySelectorAll('.chips')]; if (!F.length) return; const on = {}, run = () => { for (const r of V.querySelectorAll('.row')) if (F.some(f => r.dataset[f.dataset.f] != null)) r.hidden = F.some(f => { const k = f.dataset.f, v = on[k]; return v && r.dataset[k] != null && !r.dataset[k].split(' ').includes(v); }); };
    for (const f of F) f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; on[f.dataset.f] = b.dataset.v; for (const x of f.children) x.setAttribute('aria-pressed', x === b); run(); });
  }

  // ---------- finding ----------
  const fold = s => s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f'’]/g, ''), IX = BOOK.map(b => { const e = B.get(b[0]); return { e, n: fold(e.n), s: fold(e.s + ' ' + (kind(e)?.one || '')), x: fold(e.x) }; }), WT = { word: 4, card: 3, list: 3, foe: 2, boss: 2, named: 2, stone: 1, line: -3, sounding: -2, spot: -1, hline: -2 };
  const find = q => { const W = fold(q).split(/\s+/).filter(Boolean), all = W.join(' '), o = []; if (!all) return o; for (const i of IX) { let v = 0; if (i.n === all) v = 100; else if (i.n.startsWith(all)) v = 70; else if (i.n.includes(' ' + all)) v = 55; else if (i.n.includes(all)) v = 40; else if (W.every(w => i.n.includes(w) || i.s.includes(w))) v = 30; else if (all.length > 2 && W.every(w => i.n.includes(w) || i.s.includes(w) || i.x.includes(w))) v = 12; if (v) o.push([v + (B.has(i.e.id) && !i.e.id.includes('/') ? 3 : WT[i.e.k] || 0), i.e]); } return o.sort((a, b) => b[0] - a[0] || a[1].n.length - b[1].n.length).slice(0, 60).map(x => x[1]); };
  let sel = 0; const hide = () => { HI.hidden = true; Q.setAttribute('aria-expanded', 'false'); document.body.classList.remove('sk'); }, draw = () => { const q = Q.value.trim(); $('qx').hidden = !q; if (!q) return hide(); const L = find(q); sel = 0; HI.innerHTML = L.length ? L.map((e, i) => `<a class="tile m-${e.m}" role="option" id="hit${i}" aria-selected="${!i}" href="#${e.id}">${pic(e.p)}<span><b>${esc(e.n)}</b><i>${esc(e.s)}</i></span><em>${esc(kind(e)?.one || 'List')}</em></a>`).join('') : `<p>Nothing by that name. Try one word of it.</p>`; HI.hidden = false; HI.scrollTop = 0; Q.setAttribute('aria-expanded', 'true'); document.body.classList.add('sk'); };
  Q.addEventListener('input', draw); Q.addEventListener('focus', () => Q.value && draw()); $('qx').onclick = () => { Q.value = ''; draw(); Q.focus(); };
  const mark = d => { const L = HI.querySelectorAll('.tile'); if (!L.length) return; L[sel].setAttribute('aria-selected', 'false'); sel = clamp(sel + d, 0, L.length - 1); L[sel].setAttribute('aria-selected', 'true'); L[sel].scrollIntoView({ block: 'nearest' }); Q.setAttribute('aria-activedescendant', 'hit' + sel); };
  Q.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark(e.key === 'ArrowDown' ? 1 : -1); } if (e.key === 'Enter') { HI.querySelectorAll('.tile')[sel]?.click(); Q.blur(); } if (e.key === 'Escape') { hide(); Q.blur(); } });
  HI.addEventListener('click', e => { if (e.target.closest('a')) { Q.value = ''; $('qx').hidden = true; hide(); } }); addEventListener('keydown', e => { if (e.key === '/' && !/INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); Q.focus(); } });
  addEventListener('pointerdown', e => { if (!HI.hidden && !e.target.closest('#hits,.find')) hide(); });
  show();
})();
