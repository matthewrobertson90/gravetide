// ================= moments.js: a level, and something that opened =================
// Loaded after ui.js. Everything here ends by itself or at a tap, keeps nothing on the screen that is not saved on the hero first, and has a still version.
// uOpenedHtml(o, size)      the one card for "something opened". o is a row of opensAt() (engine.js); size 's' is the small one, 'x' a line of it
// uLevelMoment(e, done)     e: {from, to, opens, fight}. Laid over whatever is there
// h.news {from, to, opens}  a level whose cards have not been read yet, so that a closed page still shows them
const uClassName = x => CLASSES[x.cls].n;
const uShutBy = k => document.body.classList.contains('gh-' + k);
// ---------- letters cast in bronze (studio/art/bronze/kit.py K4) ----------
const U_BR = 'assets/ui/bronze/', uCast = n => `<span class="mcn" role="img" aria-label="${n}">${[...String(n)].map(d => `<img src="${U_BR}d${d}.webp" alt="" draggable="false">`).join('')}</span>`;
const uFetch = L => { for (const s of L) { const i = new Image(); i.src = s; (uFetch.k ??= []).push(i); } };
setTimeout(() => uFetch([...'0123456789'].map(d => U_BR + 'd' + d + '.webp')), 2500);

// ---------- one card for everything that opens ----------
const U_OPK = { card: 'New card', rig: 'Rigs', hand: 'For hire', oath: 'Hired hand', place: 'More room', tree: 'The tree', point: 'Tree', chart: 'Sea chart' }, U_OPGO = { point: 'tree', tree: 'tree', chart: 'sound' };
const uOpGo = o => U_OPGO[o.k] || (o.use ? 'skills' : ''), uBigGain = o => !['point', 'chart', 'oath'].includes(o.k);
function uOpenedPic(o) {
  if (o.k === 'point' || o.k === 'tree') return `<img class="pic" src="${U_BR}n1.webp" alt="">`; if (o.k === 'chart') return `<img class="pic" src="${U_BR}j1.webp" alt="">`;
  if (o.k === 'card') return uPic(uCardArt(o.id), icon('cards')); if (o.k === 'hand') return uPic(uHireArt(o.id), icon('hero')); if (o.k === 'rig') return uPic('sup/piercing', icon('gem')); if (o.k === 'oath') return uPic(uHireArt(h.hand || 'bram'), ''); return `<img class="pic" src="${U_DIR}sig_${h?.cls || 'reaver'}.webp" alt="">`;
}
function uOpenedHtml(o, size = '', go = '') {
  if (size === 'x') { const t = go ? 'button' : 'div'; return `<${t} class="opd xs o-${o.k} ${go ? 'bare' : ''}" ${go ? `data-a="mogo" data-v="${go}"` : ''}><span class="opp ${o.id ? 'sq' : ''}">${uOpenedPic(o)}</span><span class="opt"><b>${esc(o.n)}</b><span>${esc(o.x || (o.use && !uShutBy('skills') ? 'In Skills' : o.d))}</span></span></${t}>`; }
  const first = s => String(s || '').match(/^.*?[.!](?= |$)/)?.[0] || s || '', d = !size ? o.d || '' : o.k === 'card' ? (uShutBy('skills') ? 'You can put it in your deck soon.' : 'Put it in your deck in Skills.') : first(o.d), t = go ? 'button' : 'div', sh = o.k === 'hand' ? 'rd' : o.id || o.k === 'rig' ? 'sq' : 'free';
  return `<${t} class="opd ${size ? 'sm' : ''} o-${o.k} ${go ? 'bare' : ''}" ${go ? `data-a="mogo" data-v="${go}"` : ''}><span class="opp ${sh} ${o.k === 'place' ? 'vac' : ''}">${uOpenedPic(o)}</span><span class="opt">${U_OPK[o.k] === o.n ? '' : `<em>${esc(U_OPK[o.k] || CLASSES[h.cls].n)}</em>`}<b>${esc(o.n)}</b>${d ? `<span>${esc(d)}</span>` : ''}</span></${t}>`;
}
// many levels at once say the same thing once: points are added up, and what the harbour has not opened yet is not mentioned
function uGains(L) {
  const out = [], seen = new Map(); let n = 0; for (const o of Array.isArray(L) ? L : []) { if (!o || !o.n) continue; if (o.k === 'point') { n++; continue; } if (o.k === 'chart' && uShutBy('rack') || o.k === 'hand' && uShutBy('hand') || o.k === 'oath' && uShutBy('hand')) continue; const k = [o.k, o.id, o.n].join(); if (seen.has(k)) continue; seen.set(k, 1); out.push(o); }
  if (n && !uShutBy('tree')) { const have = treePoints(h); out.push({ k: 'point', n: n > 1 ? `${n} tree points` : 'A tree point', d: have > n ? `You have ${have} to spend on the tree.` : `Spend ${n > 1 ? 'them' : 'it'} on the tree.`, x: have > n ? `${have} to spend` : 'For the tree' }); } return out;
}
// ---------- a level ----------
// Whatever is on the way out goes at once and says it is done, so that nobody waits for a moment that was covered up
const uUniOff = () => { const u = $('uni'); if (!u) return; if (u._end) u._end(1); else u.remove(); };
function uLevelMoment(e, done) {
  const { from, to, fight } = e || {}; if (!Number.isFinite(to)) return done?.(); uUniOff();
  const G = uGains(e.opens), big = G.filter(uBigGain), pts = G.find(o => o.k === 'point'), show = big.slice(0, fight && innerHeight < 560 ? 1 : 3), more = big.length - show.length, still = calm(), ms = (big.length ? 2600 : fight ? 1600 : 1700) + (still ? 400 : 0), o = document.createElement('div'), T = []; let over = 0;
  o.id = 'uni'; o.className = `lvm ${fight ? 'lv-f' : 'lv-t'} ${still ? 'still' : ''} ${big.length ? 'has' : ''}`; o.setAttribute('role', 'status'); o.style.setProperty('--ms', ms + 'ms');
  o.innerHTML = `<i class="lvd"></i><i class="lvg"></i><i class="lvw"></i><i class="lvw b"></i><div class="lvc"><span class="lvt">Level</span><span class="lvf">${uCast(to)}<span class="lvh" aria-hidden="true">${uCast(to)}</span></span><span class="lvs">${[to - (from ?? to) > 1 ? `Up from level ${from}` : '', pts ? pts.n : ''].filter(Boolean).map(s => `<span>${s}</span>`).join('')}</span>${show.length ? `<div class="ops">${show.map((g, i) => `<div class="opw" style="--i:${i}">${uOpenedHtml(g, 's')}</div>`).join('')}${more > 0 ? `<span class="lvm1">and ${more} more</span>` : ''}</div>` : ''}</div>`;
  const end = now => { if (over) return; over = 1; T.forEach(clearTimeout); removeEventListener('keydown', key, true); if (now === 1 || still) o.remove(); else { o.classList.add('off'); setTimeout(() => o.remove(), 200); } try { done?.(); } catch (e) { console.error(e); } }, key = k => { if (['Enter', ' ', 'Escape'].includes(k.key)) { k.preventDefault(); k.stopPropagation(); end(); } };
  o._end = end; o._kill = () => { over = 1; T.forEach(clearTimeout); removeEventListener('keydown', key, true); o.remove(); }; document.body.append(o); sfx('level'); buzz('rare'); big.forEach((g, i) => i < 3 && T.push(setTimeout(() => sfx('got'), 560 + i * 150)));
  T.push(setTimeout(end, ms), setTimeout(() => { o.onclick = ev => { ev.stopPropagation(); end(); }; addEventListener('keydown', key, true); }, 260)); return o;
}

// ---------- the end of a map, first beat: what you did, and how far it took you ----------
const uXpRow = (lv, x) => `<div class="hxp"><span class="hxl">${uCast(lv)}</span><span class="hxb"><span class="k-track" role="img" aria-label="Level ${lv}, ${Math.floor(x * 100)}% of the way to the next"><i style="transform:scaleX(${lv >= GEAR.CAP ? 1 : x})"></i></span><span class="hxn"><em>${lv >= GEAR.CAP ? 'Highest level' : `${Math.floor(x * 100)}% of the way to ${lv + 1}`}</em></span></span></div>`;
let uGrw = null; // {skip}: the bar is still filling
// Fills the bar level by level. A level that was not shown in the fight stops it for its moment, and what it opened lands under it
function uGrow(r, done) {
  const S = $('sheet'), row = S.querySelector('.hxp'), V = r.lv, L0 = uGains(r.opens).filter(uBigGain); let gone = 0, A = null, t = 0; if (!row || !V) return done();
  const cl = x => Math.max(0, Math.min(1, x || 0)), shown = new Set((r.opens || []).filter(o => o.seen).map(o => o.lv)), fresh = []; for (let l = V.from + 1; l <= V.to; l++) if (!shown.has(l)) fresh.push(l); const one = fresh.length > 3, still = calm(), box = S.querySelector('.grow');
  const paint = (lv, x) => { if (row.isConnected) row.outerHTML = uXpRow(lv, x); }, land = lv => { for (const e of box?.querySelectorAll('.opw:not(.sh)') || []) if (+e.dataset.lv <= lv) e.classList.add('sh'); }, last = () => { const q = S.querySelector('.hxp'); if (q) q.outerHTML = uXpRow(V.to, cl(V.x1)); land(1e3); };
  const fin = () => { if (gone) return; gone = 1; clearTimeout(t); A?.cancel(); uGrw = null; last(); done(); }; uGrw = { skip: () => { $('uni')?._kill?.(); fin(); }, kill: () => { gone = 1; clearTimeout(t); A?.cancel(); uGrw = null; } };
  const moment = (lv, from, opens, next) => uLevelMoment({ from, to: lv, opens }, () => { if (!gone) next(); });
  const step = l => {
    if (gone) return; const q = S.querySelector('.hxp'), bar = q?.querySelector('i'); if (!bar) return fin(); const a = l === V.from ? cl(V.x0) : 0, b = l === V.to ? cl(V.x1) : 1, ms = still ? 0 : one ? 170 : Math.max(240, 700 * (b - a)), on = () => { if (gone) return; bar.style.transform = `scaleX(${b})`; if (l === V.to) return t = setTimeout(fin, still ? 0 : 160);
      const n = l + 1, go = () => { land(n); step(n); }, set = () => { const z = S.querySelector('.hxp'); if (z) { z.outerHTML = uXpRow(n, 0); S.querySelector('.hxp').classList.add('hit'); } }; if (one ? n < V.to : shown.has(n)) { set(); return go(); } moment(n, one ? V.from : l, (r.opens || []).filter(o => one ? !o.seen : o.lv === n), go); set(); };
    if (!ms) return on(); uCount(q.querySelector('.hxn em'), b * 100, a * 100, ms, v => `${Math.min(99, Math.floor(v))}% of the way to ${l + 1}`); A = bar.animate([{ transform: `scaleX(${a})` }, { transform: `scaleX(${b})` }], { duration: ms, easing: l === V.to ? 'cubic-bezier(.2,.7,.3,1)' : 'linear', fill: 'both' }); A.onfinish = on;
  }; t = setTimeout(() => step(V.from), still ? 0 : 860);
}
acts.mnext = () => { delete h.news; save(); acts._loot?.(); };
// a gain you can act on takes you there, once nothing on the map is still waiting
acts.mogo = v => { uGrw?.kill(); try { takeGem(); } catch (e) { } shut(); if (v === 'sound' && typeof HB !== 'undefined' && HB.open) { town('atlas'); return HB.open('sound'); } town(v); };
