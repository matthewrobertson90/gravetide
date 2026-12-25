// ================= moments.js: a level, something that opened, and the ascendancy =================
// Loaded after ui.js. Everything here ends by itself or at a tap, keeps nothing on the screen that is not saved on the hero first, and has a still version.
// uOpenedHtml(o, size)      the one card for "something opened". o is a row of opensAt() (engine.js); size 's' is the small one, 'x' a line of it
// uLevelMoment(e, done)     e: {from, to, opens, fight}. Laid over whatever is there
// uPathScreen({back, home}) the ascendancy: compare, choose, become, spend. Waits on the hero as h.ascDue
// uClassName(x)             the ascendancy's name once there is one, the class name until then
// h.news {from, to, opens}  a level whose cards have not been read yet, so that a closed page still shows them
const uClassName = x => x?.asc && ASC[x.cls]?.[x.asc.id]?.n || CLASSES[x.cls].n;
const uShutBy = k => document.body.classList.contains('gh-' + k);
// ---------- letters cast in bronze (studio/art/bronze/kit.py K4) ----------
const U_BR = 'assets/ui/bronze/', uCast = n => `<span class="mcn" role="img" aria-label="${n}">${[...String(n)].map(d => `<img src="${U_BR}d${d}.webp" alt="" draggable="false">`).join('')}</span>`, uCastP = (cls, i) => `<img class="mcp" src="${U_BR}w_${cls}${i}.webp" alt="${esc(ASC[cls][i].n)}" draggable="false">`;
const uFetch = L => { for (const s of L) { const i = new Image(); i.src = s; (uFetch.k ??= []).push(i); } };
setTimeout(() => uFetch([...'0123456789'].map(d => U_BR + 'd' + d + '.webp')), 2500);

// ---------- one card for everything that opens ----------
const U_OPK = { card: 'New card', rite: 'New rite', crew: 'New crew', knack: 'New knack', place: 'More room', point: 'Tree', chart: 'Sea chart', page: 'Street plan' }, U_OPGO = { point: 'tree', chart: 'sound' };
const uOpGo = o => U_OPGO[o.k] || (o.use ? 'skills' : ''), uBigGain = o => !['point', 'chart', 'page'].includes(o.k);
function uOpenedPic(o) {
  const c = h?.cls || 'pyre'; if (o.k === 'point') return `<img class="pic" src="${U_BR}n1.webp" alt="">`; if (o.k === 'chart') return `<img class="pic" src="${U_BR}j1.webp" alt="">`; if (o.k === 'page') return uPic('harbour/page', '');
  if (o.id) return uPic(gemArt(o.id), icon(gemOf(o.id).ic)); if (o.k === 'place') return uPic(/crew/.test(o.n) ? 'skill/cr_captain' : /knack/.test(o.n) ? 'knack/empty' : 'sup/focus', ''); return `<img class="pic" src="${U_DIR}sig_${c}.webp" alt="">`;
}
function uOpenedHtml(o, size = '', go = '') {
  if (size === 'x') { const t = go ? 'button' : 'div'; return `<${t} class="opd xs o-${o.k} ${go ? 'bare' : ''}" ${go ? `data-a="mogo" data-v="${go}"` : ''}><span class="opp ${o.id ? 'sq' : ''}">${uOpenedPic(o)}</span><span class="opt"><b>${esc(o.n.replace(/^Room for one/, 'One').replace(/^One more support/, 'Support').replace(/^An? (.)/, (_, c) => c.toUpperCase()))}</b><span>${esc(o.x || (o.use ? 'In Skills' : o.d))}</span></span></${t}>`; }
  const first = s => String(s || '').match(/^.*?[.!](?= |$)/)?.[0] || s || '', d = !size ? o.d || '' : first(o.d) === 'A new card.' ? 'Put it in on the Skills page.' : first(o.d), t = go ? 'button' : 'div', sh = o.k === 'crew' || /crew/.test(o.n) && o.k === 'place' ? 'rd' : o.id || o.k === 'place' && /knack/.test(o.n) ? 'sq' : 'free';
  return `<${t} class="opd ${size ? 'sm' : ''} o-${o.k} ${go ? 'bare' : ''}" ${go ? `data-a="mogo" data-v="${go}"` : ''}><span class="opp ${sh} ${o.k === 'place' ? 'vac' : ''}">${uOpenedPic(o)}</span><span class="opt"><em>${esc(U_OPK[o.k] || CLASSES[h.cls].n)}</em><b>${esc(o.n)}</b>${d ? `<span>${esc(d)}</span>` : ''}</span></${t}>`;
}
// many levels at once say the same thing once: points are added up, and what the harbour has not opened yet is not mentioned
function uGains(L) {
  const out = [], seen = new Map(); let n = 0; for (const o of Array.isArray(L) ? L : []) { if (!o || !o.n) continue; if (o.k === 'point') { n++; continue; } if (o.k === 'chart' && uShutBy('rack')) continue; const k = [o.k, o.id, o.n].join(); if (seen.has(k)) continue; seen.set(k, 1); out.push(o); }
  if (n && !uShutBy('tree')) { const have = treePoints(h); out.push({ k: 'point', n: n > 1 ? `${n} passive points` : 'A passive point', d: have > n ? `You have ${have} to spend on the tree.` : `Spend ${n > 1 ? 'them' : 'it'} on the tree.`, x: have > n ? `${have} to spend` : 'For the tree' }); } return out;
}
// what the rules say in a sentence, as a thing. Returns null for a line that is not a gain
const uNoteGain = s => /chart point|Soundings point, for/.test(s) ? { k: 'chart', n: 'A chart point', d: 'Spend it in Soundings, the chart passives.', x: 'For Soundings' } : /Rough mark/.test(s) ? { k: 'chart', n: 'A rough mark', d: 'It gives a point for Soundings.', x: 'A Soundings point' } : /point for clearing a gate/.test(s) ? { k: 'point', n: 'A passive point', d: 'For clearing a gate.' } : /page of the street plan/.test(s) ? { k: 'page', n: 'A page of the street plan', d: `You have ${h.pages} of ${PAGES.n}. It gives a passive point.`, x: `${h.pages} of ${PAGES.n}` } : /lamps under the marsh/.test(s) ? { k: 'learn', n: 'The Gravetide is beaten', d: 'The lamps under the marsh are still lit.' } : null;

// ---------- a level ----------
// Whatever is on the way out goes at once and says it is done, so that nobody waits for a moment that was covered up
const uUniOff = () => { const u = $('uni'); if (!u) return; if (u._end) u._end(1); else u.remove(); };
function uLevelMoment(e, done) {
  const { from, to, fight } = e || {}; if (!Number.isFinite(to)) return done?.(); uUniOff();
  const G = uGains(e.opens), big = G.filter(uBigGain), pts = G.find(o => o.k === 'point'), show = big.slice(0, fight && innerHeight < 560 ? 1 : 3), more = big.length - show.length, still = calm(), ms = (big.length ? 2600 : fight ? 1600 : 1700) + (still ? 400 : 0), o = document.createElement('div'), T = []; let over = 0;
  o.id = 'uni'; o.className = `lvm ${fight ? 'lv-f' : 'lv-t'} ${still ? 'still' : ''} ${big.length ? 'has' : ''}`; o.setAttribute('role', 'status'); o.style.setProperty('--ms', ms + 'ms');
  o.innerHTML = `<i class="lvd"></i><i class="lvg"></i><i class="lvw"></i><i class="lvw b"></i><div class="lvc"><span class="lvt">Level</span><span class="lvf">${uCast(to)}<span class="lvh" aria-hidden="true">${uCast(to)}</span></span><span class="lvs">${[fight ? 'Life restored' : to - (from ?? to) > 1 ? `Up from level ${from}` : '', pts ? pts.n : ''].filter(Boolean).map(s => `<span>${s}</span>`).join('')}</span>${show.length ? `<div class="ops">${show.map((g, i) => `<div class="opw" style="--i:${i}">${uOpenedHtml(g, 's')}</div>`).join('')}${more > 0 ? `<span class="lvm1">and ${more} more</span>` : ''}</div>` : ''}</div>`;
  const end = now => { if (over) return; over = 1; T.forEach(clearTimeout); removeEventListener('keydown', key, true); if (now === 1 || still) o.remove(); else { o.classList.add('off'); setTimeout(() => o.remove(), 200); } try { done?.(); } catch (e) { console.error(e); } }, key = k => { if (['Enter', ' ', 'Escape'].includes(k.key)) { k.preventDefault(); k.stopPropagation(); end(); } };
  o._end = end; o._kill = () => { over = 1; T.forEach(clearTimeout); removeEventListener('keydown', key, true); o.remove(); }; document.body.append(o); sfx('level'); buzz('rare'); big.forEach((g, i) => i < 3 && T.push(setTimeout(() => sfx('got'), 560 + i * 150)));
  T.push(setTimeout(end, ms), setTimeout(() => { o.onclick = ev => { ev.stopPropagation(); end(); }; addEventListener('keydown', key, true); }, 260)); return o;
}

// ---------- the end of a map, first beat: what you did, and how far it took you ----------
const uXpRow = (lv, x) => `<div class="hxp"><span class="hxl">${uCast(lv)}</span><span class="hxb"><span class="k-track" role="img" aria-label="Level ${lv}, ${Math.floor(x * 100)}% of the way to the next"><i style="transform:scaleX(${lv >= 100 ? 1 : x})"></i></span><span class="hxn"><em>${lv >= 100 ? 'Highest level' : `${Math.floor(x * 100)}% of the way to ${lv + 1}`}</em></span></span></div>`;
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
/* the biggest news first: a new ascendancy point is spent before anything is unpacked */ acts.mnext = () => { delete h.news; save(); const go = () => { delete h.ascDue; save(); acts._loot?.(); }; if (uAscDue() && acts._loot) return uPathScreen({ back: go }); acts._loot?.(); };
// a gain you can act on takes you there, once nothing on the map is still waiting
acts.mogo = v => { uGrw?.kill(); try { takeGem(); } catch (e) { } shut(); if (v === 'sound' && typeof HB !== 'undefined' && HB.open) { town('atlas'); return HB.open('sound'); } town(v); };

// ================= the ascendancy =================
// c: its light. art: the picture that stands behind you. play: how it changes what you do. nodes: a picture for each of the five
const U_PATH = {
  pyre: [{ c: '#ff7433', art: 'skill/cindernova', play: 'You light one, and the fire goes through the whole crowd.', p: ['skill/pyrehound', 'skill/emberlob', 'skill/cr_lamp', 'skill/fuse', 'skill/detonate'] }, { c: '#ffd98a', art: 'skill/zeal', play: 'You call them to your light, then set it off yourself.', p: ['skill/starfall', 'item/u44', 'skill/thunderclap', 'item/u66', 'prop/lantern'] }],
  storm: [{ c: '#ffc23d', art: 'skill/stormleash', play: 'Your lightning leaps through a crowd, and shock makes every hit count.', p: ['skill/thunderhead', 'skill/stormherald', 'skill/cr_rod', 'skill/slipstream', 'item/u27'] }, { c: '#93aef0', art: 'skill/thunderhead', play: 'You build up to one Thunder that ends the fight.', p: ['item/u59', 'item/u62', 'skill/thunderclap', 'item/u58', 'skill/stormherald'] }],
  reaver: [{ c: '#b9d2dc', art: 'skill/bastion', play: 'You hold your ground, take less, and throw them into each other.', p: ['item/u63', 'skill/boathook', 'skill/ironskin', 'skill/warhorn', 'item/u71'] }, { c: '#f04a4a', art: 'skill/bloodletting', play: 'You owe more, hit far harder, and pay it back with kills.', p: ['item/u65', 'knack/third', 'skill/detonate', 'skill/bloodletting', 'skill/reapersarc'] }],
  stalker: [{ c: '#a6e052', art: 'skill/plaguebloom', play: 'You poison one, it spreads, and your clouds hold the ground.', p: ['item/u25', 'skill/callin', 'prop/spore', 'item/u43', 'skill/venomfang'] }, { c: '#a9b8ee', art: 'skill/splitvolley', play: 'You hide more, strike sleepers from behind, and nobody else wakes.', p: ['ui/sig_stalker', 'item/u45', 'skill/slipstream', 'item/u10', 'item/u68'] }],
  binder: [{ c: '#8fe0a8', art: 'skill/raisehusk', play: 'You raise a crowd, and those who fall blow up among them.', p: ['item/u40', 'skill/bonechoir', 'skill/warhorn', 'item/u15', 'item/u5'] }, { c: '#b994ff', art: 'skill/soulrend', play: 'You make one of your dead great, and call him in with your own cards.', p: ['item/u76', 'skill/cr_echo', 'skill/malice', 'item/u65', 'item/x_invite'] }]
};
const uAscLeft = (x = h) => Math.max(0, (x?.ascPts || 0) - (x?.asc?.nodes.length || 0)), uAscCan = (x = h) => uAscLeft(x) > 0 && (x.asc?.nodes.length || 0) < 5, uAscDue = (x = h) => !!x?.ascDue && uAscCan(x), uAscTiers = [4, 8, 12, 16], uSrc = p => ART.src(uAl(p));
let uPth = null; // {step: 'choose' | 'cast' | 'spend', i: path looked at, n: upgrade looked at, back, home, did, t}
// before and after for one upgrade, worked out on the hero himself and put back at once
function uAscGain(i) { const N = h.asc?.nodes; if (!N || N.includes(i)) return null; let q = null; try { N.push(i); q = power(h); } catch (e) { } finally { const k = N.lastIndexOf(i); if (k >= 0) N.splice(k, 1); } if (!q || !P0?.dmg) return null; return { dmg: q.dmg, tough: q.tough, d: Math.round((q.dmg / P0.dmg - 1) * 100), t: Math.round((q.tough / Math.max(1, P0.tough) - 1) * 100) }; }
const uAscRow = (i, j, st, a = '') => { const n = ASC[h.cls][i].nodes[j], tag = a ? 'button' : 'div'; return `<${tag} class="asn ${a ? 'bare' : ''} ${st}" ${a ? `data-a="${a}" data-v="${j}" aria-pressed="${/\b(ow|pk)\b/.test(st)}"` : ''}><span class="asq">${uPic(U_PATH[h.cls][i].p[j], '')}</span><span class="ast"><b>${esc(n[0])}</b>${lines(n[1]).map(l => `<span>${esc(l)}</span>`).join('')}</span><i class="asb"></i></${tag}>`; };
function uPathScreen(o = {}) {
  const x = h; if (!x || !ASC[x.cls]) return o.back?.(); if (uPth) clearTimeout(uPth.t); uFetch([0, 1].flatMap(i => [`${U_BR}w_${x.cls}${i}.webp`, uSrc(U_PATH[x.cls][i].art)]));
  uPth = { step: x.asc && !o.change && uAscCan(x) ? 'spend' : 'choose', i: o.i ?? x.asc?.id ?? 0, n: null, back: o.back || (() => { shut(); town(); }), home: o.home, look: !(x.ascPts > 0), fresh: 1 }; sfx(uPth.look ? 'step' : 'vault'); if (!uPth.look) buzz('place'); uPathDraw();
}
function uPathDraw() {
  const P = uPth; if (!P) return; const A = ASC[h.cls], U = U_PATH[h.cls], i = P.i, a = A[i], u = U[i], own = h.asc?.id === i, first = !h.asc?.nodes.length, y = $('sheet').querySelector('.asc1')?.scrollTop || 0, nx = uAscTiers[h.ascPts], left = uAscLeft();
  const stage = `<div class="ass">${[0, 1].map(k => `<div class="asa ${k === i ? 'on' : ''}" style="--pc:${U[k].c}"><img src="${uSrc(U[k].art)}" alt="" draggable="false"></div>`).join('')}<img class="asp" src="${U_DIR}portrait_${h.cls}.webp" alt="" draggable="false"><i class="asl"></i>${P.step === 'choose' ? [0, 1].map(k => `<button class="bare asw ${k ? 'wr' : 'wl'} ${k === i ? 'cur' : ''}" style="--pc:${U[k].c}" data-a="ascsee" data-v="${k}" aria-pressed="${k === i}"><span><img src="${uSrc(U[k].art)}" alt="" draggable="false"></span><b>${esc(A[k].n)}</b></button>`).join('') : ''}</div>`;
  const name = `<div class="ash"><span class="asv">Ascendancy</span><h1 aria-label="${esc(a.n)}">${uCastP(h.cls, i)}</h1>`;
  if (P.step === 'cast') {
    sheet(`<div class="asc1 cast ${calm() ? 'still' : ''}" style="--pc:${u.c}"><i class="lvw"></i><i class="lvw b"></i>${stage}${name}<p class="asy">${esc(uName(h) === CLASSES[h.cls].n ? CLASSES[h.cls].n : uName(h))}, the ${esc(a.n)}</p></div></div>`, 'full ascn', 1); sfx('drop3'); buzz('kept'); P.t = setTimeout(uPathOn, calm() ? 2400 : 3400); return;
  }
  if (P.step === 'choose') {
    const foot = P.look ? `<p class="hint">Clear a tier ${nx || 4} map to choose.</p>` : own ? `<button class="go sp" data-a="ascx">Keep ${esc(a.n)}</button>` : `<button class="go sp" data-a="ascgo">Choose ${esc(a.n)}</button><p class="asf">You can change it later. It costs nothing.</p>`;
    sheet(`<button class="k-x asx" data-a="ascx" aria-label="${P.look ? 'Close' : 'Decide later'}">&times;</button><div class="asc1 choose ${P.fresh ? 'fsh' : ''}" style="--pc:${u.c}">${stage}<div class="asr">${name}<p class="asy">${esc(u.play)}</p></div><h3>Each ascendancy point takes one of these five</h3><div class="ask">${a.nodes.map((n, j) => uAscRow(i, j, own && h.asc.nodes.includes(j) ? 'ow' : '')).join('')}</div></div></div><div class="foot">${foot}</div>`, 'full ascn', 1);
  } else {
    const G = P.did != null ? null : P.n != null ? uAscGain(P.n) : null, f = (n, v, w, p) => p ? `<span class="${p > 0 ? 'up' : 'dn'}">${n} <b class="k-num">${num(v)}</b> to <b class="k-num">${num(w)}</b></span>` : '', gain = G && (G.d || G.t) ? `<p class="asg">${f('Damage', P0.dmg, G.dmg, G.d)}${f('Toughness', P0.tough, G.tough, G.t)}</p>` : P.n != null && P.did == null ? '<p class="asg"><span>Damage and Toughness stay the same. Your cards work differently.</span></p>' : '', more = uAscCan(), say = P.did != null && !more ? `${a.nodes[P.did][0]} is yours.` : first ? 'Choose your first upgrade.' : left > 1 ? `Choose an upgrade. You have ${left} points.` : 'Choose an upgrade.';
    const foot = P.did != null && !more ? `<button class="go sp" data-a="aschome">${P.home ? 'To the harbour' : 'Done'}</button>` : P.n != null ? `${gain}<button class="go sp" data-a="asctake">Take ${esc(a.nodes[P.n][0])}</button>` : '<p class="hint">Tap one to look at it</p>';
    sheet(`<button class="k-x asx" data-a="ascx" aria-label="Decide later">&times;</button><div class="asc1 spend ${P.fresh ? 'fsh' : ''}" style="--pc:${u.c}">${stage}<div class="asr">${name}<p class="asy">${say}</p></div><div class="ask">${a.nodes.map((n, j) => { const o = h.asc.nodes.includes(j); return uAscRow(i, j, `${o ? 'ow' : ''} ${P.did === j ? 'jst' : ''} ${P.n === j && !o ? 'pk' : ''}`, o || !more ? '' : 'ascpick'); }).join('')}</div></div></div><div class="foot">${foot}</div>`, 'full ascn', 1);
  }
  const s = $('sheet').querySelector('.asc1'); if (!P.fresh) s.scrollTop = y; P.fresh = 0; if (P.step === 'choose' && matchMedia('(pointer:coarse)').matches) { let x0 = null, y0 = 0; s.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }; s.ontouchend = e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) acts.ascsee(1 - uPth.i); }; }
}
// the transformation is over, by itself or at a tap: the point is spent at once
function uPathOn() { const P = uPth; if (!P || P.step !== 'cast') return; clearTimeout(P.t); if ($('ov').hidden || !$('sheet').classList.contains('ascn')) { uPth = null; return; } if (!uAscCan()) return acts.aschome(); P.step = 'spend'; P.fresh = 1; uPathDraw(); }
$('sheet').addEventListener('click', e => { if (uPth?.step === 'cast' && $('sheet').classList.contains('ascn')) uPathOn(); });
acts.toasc = () => { const R = acts._r, haul = $('sheet').classList.contains('uhaul') && !$('ov').hidden; uPathScreen(haul && R ? { back: acts._end, home: () => (h.gd && !h.gd.off && h.gd.s < 5 && acts.gdon ? acts.gdon : acts.done)() } : {}); };
acts.ascopen = v => uPathScreen({ i: +v, change: 1 });
acts.ascsee = v => { if (!uPth || uPth.step !== 'choose' || uPth.i === +v) return; uPth.i = +v; sfx('card'); buzz('pick'); uPathDraw(); };
acts.ascgo = () => { const P = uPth; if (!P || P.look || P.step !== 'choose') return; h.asc = { id: P.i, nodes: [] }; h.ascDue = 1; changed(); save(); P.step = 'cast'; P.n = P.did = null; uPathDraw(); };
acts.ascpick = v => { const P = uPth; if (!P) return; P.n = P.n === +v ? null : +v; P.did = null; sfx('card'); buzz('pick'); uPathDraw(); };
acts.asctake = () => { const P = uPth; if (!P || P.n == null || !uAscCan() || h.asc.nodes.includes(P.n)) return; h.asc.nodes.push(P.n); P.did = P.n; P.n = null; if (!uAscCan()) delete h.ascDue; changed(); save(); sfx('craft'); sfx('unlock'); buzz('good'); uPathDraw(); $('sheet').querySelector('.asn.jst')?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); };
const uPathEnd = k => { const P = uPth; if (!P) return; clearTimeout(P.t); uPth = null; delete h.ascDue; changed(); save(); if (k && P.home) return P.home(); uTownBehind(); P.back(); };
acts.ascx = () => uPathEnd(0); acts.aschome = () => uPathEnd(1);
acts.ascw = () => { delete h.ascDue; save(); acts._end(); };
// opens by itself a moment after the last thing on the map is settled. A tap on the haul means you are still reading, so it waits for its button
let uAscT = 0; const uAscSoon = ms => { clearTimeout(uAscT); uAscT = setTimeout(() => { if (uAscDue() && !$('uni') && !$('keptm') && !document.hidden && $('sheet').classList.contains('uhaul') && !$('ov').hidden && $('sheet').querySelector('[data-a=toasc]')) acts.toasc(); }, ms); };
$('sheet').addEventListener('pointerdown', () => clearTimeout(uAscT), true); $('sheet').addEventListener('wheel', () => clearTimeout(uAscT), { passive: true, capture: true });

// ---------- its place on the Character page (front.js, Class) ----------
function uAscSection() {
  const A = ASC[h.cls], U = U_PATH[h.cls], left = uAscLeft(), n = h.asc?.nodes.length || 0, nx = uAscTiers[h.ascPts], top = Math.min(nx || 16, Math.max(0, h.maxTier || 0, ...Object.keys(h.done).map(k => ATL[k]?.tier || 0))), pips = `<span class="asps" role="img" aria-label="${n} of 4 ascendancy points spent">${[0, 1, 2, 3].map(i => `<img src="${U_BR}${i < h.ascPts ? 'a1' : 'a0'}.webp" alt="" class="${i < n ? '' : i < h.ascPts ? 'nx' : ''}">`).join('')}</span>`;
  const far = nx ? `<div class="asfar"><span class="fhd"><b>Clear a tier ${nx} map</b><span class="k-num">${top ? `Highest so far: ${top}` : 'None cleared yet'}</span></span><span class="k-track"><i style="width:${top / nx * 100}%"></i></span><small>${h.ascPts ? 'It gives you another ascendancy point.' : 'Then you choose one of these two.'}</small></div>` : '';
  if (!h.asc) return `<section class="hsc ascs1"><div class="fhd"><h2>Ascendancy</h2>${pips}</div>${h.ascPts ? '<p>It is time to choose what kind of ' + esc(CLASSES[h.cls].n) + ' you are.</p><button class="go wide" data-a="toasc">Choose your ascendancy</button>' : far}<div class="aspv">${A.map((a, i) => `<button class="bare" data-a="ascopen" data-v="${i}" style="--pc:${U[i].c}"><img class="art" src="${uSrc(U[i].art)}" alt="" draggable="false"><span>${uCastP(h.cls, i)}<em>${esc(U[i].play)}</em></span></button>`).join('')}</div></section>`;
  const i = h.asc.id, a = A[i]; return `<section class="hsc ascs1 own" style="--pc:${U[i].c}"><div class="asban"><img class="art" src="${uSrc(U[i].art)}" alt="" draggable="false"><span><span class="asv">Ascendancy</span>${uCastP(h.cls, i)}<em>${esc(U[i].play)}</em></span></div>${left > 0 && n < 5 ? `<button class="go wide" data-a="toasc">Spend ${left > 1 ? left + ' ascendancy points' : 'your ascendancy point'}</button>` : far}<div class="fhd asuh"><h3>Upgrades</h3>${pips}</div><div class="ask">${a.nodes.map((_, j) => { const o = h.asc.nodes.includes(j); return uAscRow(i, j, o ? 'ow' : left > 0 ? '' : 'nyt', o || left > 0 ? 'ascn' : ''); }).join('')}</div><p class="dim sm">Tap an upgrade you own to take its point back. It costs nothing.</p><button class="wide" data-a="ascopen" data-v="${1 - i}">Change ascendancy</button></section>`;
}
