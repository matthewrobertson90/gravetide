// ================= the way down (9.0): the street, choosing where to start and what bends, two doors, the rope, and how it ended. Rules: down.js. Why: studio/descent/DESIGN.md =================
// one picture carries all of it: the drowned street, dark, with as many of its lamps lit as you have been past. deepBack(n) paints it, n lamps lit; the last one may come on late
const U_LAMPS = { p: [[.127, .345, .387], [.719, .426, .234], [.351, .462, .165], [.609, .483, .125], [.417, .497, .099], [.563, .507, .08], [.451, .515, .065], [.537, .521, .054], [.472, .526, .045], [.521, .53, .038]], l: null };
const uTall = () => innerWidth / innerHeight < .8, uDeepLit = n => n <= 0 ? 0 : Math.min(10, Math.round(1.5 + 2.2 * Math.log2(1 + n)));
function uStreet(lit, o = {}) {
  const k = uTall() || !U_LAMPS.l ? 'p' : 'l', L = U_LAMPS[k], hole = L.slice(0, lit).map(([x, y, r]) => `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%,#000 0,#000 ${(r * 34).toFixed(1)}cqw,#0000 ${(r * 150).toFixed(1)}cqw)`).join(',') || 'linear-gradient(#0000,#0000)', next = L[lit] && o.next ? L[lit] : null;
  return `<div class="dst d${k}" aria-hidden="true"><i class="dk"></i><i class="lt" style="-webkit-mask-image:${hole};mask-image:${hole}"></i>${next ? `<i class="lt nx" style="--m:radial-gradient(circle at ${(next[0] * 100).toFixed(1)}% ${(next[1] * 100).toFixed(1)}%,#000 0,#000 ${(next[2] * 34).toFixed(1)}cqw,#0000 ${(next[2] * 150).toFixed(1)}cqw)"></i>` : ''}<b></b></div>`;
}
const uDeep = () => { let e = $('deep'); if (!e) { e = document.createElement('div'); e.id = 'deep'; document.body.append(e); } return e; }, uDeepOff = () => { const e = $('deep'); if (!e) return; e.classList.add('off'); setTimeout(() => e.remove(), calm() ? 0 : 340); };
const uPowCard = (id, i, on, say = 1) => { const p = DOWN.POW[id]; return `<button class="card bcard dpow ${on ? 'on' : ''}" data-a="dpow" data-v="${id}" aria-pressed="${!!on}" style="--i:${i};--tc:#f3b561"><span class="fr"></span><span class="art">${uPic(p.art, icon('star'))}</span><span class="nm" style="--fs:${uFit(p.n).toFixed(3)}">${p.n}</span><span class="tx">${p.d}</span></button>`; };
const uDWord = (n, C0) => { const w = DOWN.word(h, n, C0); return `<em class="mw ${w.cls}">${w.n}</em>`; };
// ---------- the gate ----------
let uDPick = [], uDFrom = 0;
function uGate(first) {
  const d = DOWN.state(h), L = DOWN.landings(h), deal = DOWN.deal(h), mark = DOWN.mark(h), nx = DOWN.nextPrize(h); if (!L.includes(uDFrom)) uDFrom = DOWN.from(h); uDPick = uDPick.filter(id => deal.includes(id)); const i = L.indexOf(uDFrom), need = Math.min(DOWN.K.first, deal.length), left = need - uDPick.length, at = DOWN.landings(h).length;
  const goal = nx ? Math.max(nx.at, uDFrom + DOWN.K.step) : 0, new1 = !d.runs;
  uDeep().className = 'gate' + ($('deep').classList.contains('gate') ? ' still' : ''); uDeep().innerHTML = `${uStreet(uDeepLit(mark || 1), { next: 1 })}<header><button class="bare dx" data-a="dclose" aria-label="Back to the harbour"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h1>The way down</h1><p>${mark ? `Your deepest is floor ${mark}.` : 'A street goes down under the marsh, with its lamps lit.'}${nx ? ` <b>${esc(nx.n)}</b> waits at floor ${goal}.` : ''}</p></header>
  <section class="dgt"><div class="dfr"><button class="k-step" data-a="dfrom" data-v="-1" ${i <= 0 ? 'disabled' : ''} aria-label="Start higher up">&minus;</button><div><b>Start at landing ${uDFrom}</b><small>First, floor ${uDFrom + 1}: ${uDWord(uDFrom + 1)}</small></div><button class="k-step" data-a="dfrom" data-v="1" ${i >= L.length - 1 ? 'disabled' : ''} aria-label="Start lower down">+</button></div>
  <h2>${left > 0 ? `Take ${left === 2 ? 'two' : left === 1 && need > 1 ? 'one more' : 'one'} with you` : 'These bend how you fight, all the way down'}</h2><div class="dps">${deal.map((id, j) => uPowCard(id, j, uDPick.includes(id))).join('')}</div>
  <button class="go" data-a="dgo" ${left > 0 ? 'disabled' : ''}>Go down<small>${left > 0 ? 'choose first' : 'one life. The rope is at every third floor'}</small></button></section>`; uDeepBind();
}
const uDeepBind = () => { const e = uDeep(); e.onclick = x => { const b = x.target.closest('[data-a]'); if (!b || b.disabled) return; x.stopPropagation(); wakeAudio(); acts[b.dataset.a]?.(b.dataset.v, b); }; };
acts.down = () => { if (!h || C && !C.over || !DOWN.opens(h)) return; shut(); uDFrom = 0; uDPick = []; sfx('a_whale'); uGate(); };
acts.dclose = () => { if (C) return; sfx('close'); uDeepOff(); };
acts.dfrom = v => { const L = DOWN.landings(h), i = L.indexOf(uDFrom) + +v; if (L[i]) { uDFrom = L[i]; sfx('tab'); uGate(); } };
acts.dpow = id => { const i = uDPick.indexOf(id), need = Math.min(DOWN.K.first, DOWN.deal(h).length); if (i >= 0) uDPick.splice(i, 1); else { if (uDPick.length >= need) uDPick.shift(); uDPick.push(id); } sfx(i >= 0 ? 'tab' : 'boon'); buzz('tap'); uGate(); };
acts.dgo = () => { const pw = uDPick.slice(), M = DOWN.start(h, uDFrom); save(1); sfx('enter'); buzz('good'); M.downTake = pw; mapGo(M, uDeepArt(M)); };
const uDeepArt = M => [...new Set(['bio/8', ...uFightArt(M).filter(p => !/^bio\/\d/.test(p))])];
// ---------- what has to be answered before the street goes on ----------
let uAskK = '';
function uAsk() {
  const A = C.ask, R = DOWN.run(C); if (!A) return; if (A.k === 'power') { for (const id of (C.map.downTake || A.L).slice(0, A.take)) DOWN.take(C, id); if (C.ask?.k === 'power') DOWN.take(C, C.ask.L.find(id => !C.ask.got.includes(id))); C.ev = C.ev.filter(e => e.t !== 'power'); return uAsk(); }
  const k = A.k + R.n + ':' + R.won; if (uAskK === k && $('deep')) return; uAskK = k; select(-1); $('fight').classList.add('asking'); A.k === 'door' ? uDoors(A, R) : uRope(A, R);
}
const uLifeB = () => `<div class="dlf"><span><i style="width:${(C.life / C.D.life * 100).toFixed(1)}%"></i><b class="k-num">${num(C.life)} life</b></span></div>`, uPowRow = L => L.length ? `<div class="dhas">${L.map(id => `<button class="bare" data-a="dread" data-v="${id}" aria-label="${DOWN.POW[id].n}: ${DOWN.POW[id].d}">${uPic(DOWN.POW[id].art, icon('star'))}</button>`).join('')}</div>` : '';
acts.dread = id => toast(`${DOWN.POW[id].n}. ${DOWN.POW[id].d}`);
const uGift = g => !g ? ['', '', ''] : g.k === 'power' ? [DOWN.POW[g.id].n, DOWN.POW[g.id].d, uPic(DOWN.POW[g.id].art, icon('star'))] : g.k === 'life' ? ['Rest', `Mends ${Math.round(DOWN.K.mend * 100)}% of your life`, uPic('item/flask_life', icon('life'))] : ['A second prize', 'One more at the next landing', uPic('ui/med_tide', icon('bag'))];
function uDoors(A, R) {
  const n = A.L[0].n, first = !DOWN.state(h).seen[n], kp = A.L[0].keeper, line = first ? kp && A.L.length < 2 && A.L[0].say || DOWN.line(n) : '', to = kp ? '' : (() => { let m = n; while (!DOWN.isLanding(m)) m++; return m; })(); sfx('a_creak');
  uDeep().className = 'doors'; uDeep().innerHTML = `${uStreet(uDeepLit(n), {})}<header><p class="k-lab">${kp ? 'The landing is behind him' : `Next landing: floor ${to}`}</p><h1>Floor ${n}</h1>${line ? `<p class="dl">${esc(line)}</p>` : ''}</header>
  <section class="dds n${A.L.length}">${A.L.map((q, i) => { if (q.keeper) { const B = BOSSES[q.boss]; return `<button class="ddr kp" data-a="ddoor" data-v="${i}" style="--i:${i}"><span class="dwho">${uPic('mon/' + B.art, '')}</span><b>${esc(B.n)}</b>${uDWord(n, C)}<span class="dgf"><small>He keeps the landing. Beat him and there is a rope</small></span></button>`; }
    const N = DOWN.names(q), [gn, gd, ga] = uGift(q.gift), lead = q.L[0][1] > 0; return `<button class="ddr" data-a="ddoor" data-v="${i}" style="--i:${i}"><span class="dwho">${N.slice(0, 3).map(x => uPic('mon/' + x.k, '')).join('')}</span><b>${lead ? `${esc(MON[q.L[0][0]].n)} and ${q.L.length - 1} more` : q.k === 'crowd' ? `A crowd of ${q.L.length}` : `${q.L.length} of them`}</b><em class="mw ${q.hard ? 'm3' : 'm1'}">${q.hard ? 'The harder door' : 'The easier door'}</em><span class="dgf">${ga}<span><strong>${esc(gn)}</strong><small>${esc(gd)}</small></span></span></button>`; }).join('')}</section>
  <footer>${uLifeB()}${uPowRow(R.pw)}<button class="k-text" data-a="dout">Give up</button></footer>`; uDeepBind();
}
acts.ddoor = v => { if (!C?.ask) return; const q = C.ask.L[+v]; if (!DOWN.enter(C, +v)) return; sfx('slam'); buzz('place'); uDeepOff(); uAskK = ''; $('fight').classList.remove('asking'); const M = C.map; music(q.keeper ? 'boss' : 'map', { bio: M.look, boss: M.boss }); V = { ...V, ...C.snap() }; uHtml($('fname'), `Floor ${q.n}<small>${q.keeper ? esc(BOSSES[q.boss].n) : `Landing at ${(() => { let m = q.n; while (!DOWN.isLanding(m)) m++; return m; })()}`}</small>`); F.pull(); hand(1); hud(); uSig(); uLit(); uCmd(); pend(); };
const uPz = z => { const p = DOWN.PRIZES[z.id]; return `<div class="dpz"><b>${p.n}</b><small>${p.d}</small></div>`; };
function uRope(A, R) {
  const h0 = h, bag = R.bag, more = R.ropes + 1, n = A.n, first = n > R.best, nx = n + DOWN.K.step; sfx('a_bell');
  uDeep().className = 'rope'; uDeep().innerHTML = `${uStreet(uDeepLit(n), {})}<header><p class="k-lab">${first ? 'Your deepest yet' : 'A landing'}</p><h1>Landing ${n}</h1><p class="dl">Dot\u2019s rope hangs here.</p></header><section class="dbg"><h2>${bag.length ? 'In your bag' : 'Nothing in your bag'}</h2>${bag.map(uPz).join('')}</section>
  <section class="dch"><button class="side" data-a="dup"><span>Go up</span><small>${bag.length ? `keep ${bag.length === 1 ? 'it' : `all ${bag.length}`}` : 'end the run'}</small></button><button class="go" data-a="dstay"><span>Go on down</span><small>${more} more at floor ${nx}. Fall, and you lose ${bag.length ? 'the bag' : 'it'}</small></button></section><footer>${uLifeB()}${uPowRow(R.pw)}</footer>`; uDeepBind();
}
acts.dup = () => { if (!DOWN.up(C)) return; uAskK = ''; sfx('a_chain'); $('fight').classList.remove('asking'); ended = true; C.ev = []; uDownEnd(); };
acts.dstay = () => { if (!DOWN.stay(C)) return; uAskK = ''; buzz('good'); C.ev = []; uAsk(); pend(); };
acts.dout = (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Give up: lose the bag'; return; } DOWN.giveUp(C); C.ev = []; ended = true; uAskK = ''; $('fight').classList.remove('asking'); uDownEnd(); };
// ---------- how it ended ----------
let uDEnd = null;
function uDownEnd() {
  const why = C.over === 'lost' && !C.quitDown ? uFellAt(uOverT) : '', r = DOWN.settle(h, C); uOverT = null; h.pending = null; C = null; HELD = null; F.stop(); uCoachHide(); $('fight').hidden = true; changed(); save(1); music(r.up ? 'win' : 'lose'); buzz(r.up ? 'rare' : 'deny'); town('atlas'); uDEnd = r;
  const l = r.left, near = !l ? '' : l.boss ? `${l.boss} had ${l.pc}% of his life left.` : l.n === 1 ? `Only ${l.one ? `the ${l.one}` : 'one'} was left, at ${l.pc}%.` : `${l.n} of them were still standing.`, nx = r.next, deal = r.deal; uDPick = []; uDFrom = r.from;
  uDeep().className = 'end ' + (r.up ? 'up' : 'lost'); uDeep().innerHTML = `${uStreet(uDeepLit(r.mark), {})}<header><p class="k-lab">${r.up ? 'Up by the rope' : 'You fell'}</p><h1>Floor ${r.n}</h1><p class="dl">${r.better ? `Your deepest yet${r.was ? `, past ${r.was}` : ''}.` : `Your deepest is ${r.mark}.`} ${near}</p></header>
  <section class="des">${r.up ? r.prizes.length ? `<h2>You brought up</h2>${r.prizes.map(uPz).join('')}` : '<p>Nothing in the bag this time.</p>' : `${why}${r.lost.length ? `<p class="dls">Lost with the bag: ${r.lost.map(z => DOWN.PRIZES[z.id].n).join(', ')}.</p>` : ''}`}${nx ? `<p class="dnx">Next: <b>${nx.n}</b>, at floor ${Math.max(nx.at, r.from + DOWN.K.step)}. ${nx.d}</p>` : ''}${r.up ? '' : `<h2>Next time you may take two of these</h2><div class="dps sm">${deal.map((id, j) => uPowCard(id, j, 0)).join('')}</div>`}</section>
  <section class="dch"><button class="side" data-a="dhome"><span>To the harbour</span></button><button class="go" data-a="dagain"><span>${r.up ? 'Go down again' : 'Go again'}</span><small>from landing ${uDFrom}</small></button></section>`; uDeepBind(); $('deep').querySelectorAll('.dps [data-a=dpow]').forEach(b => { b.dataset.a = 'dagainp'; });
}
acts.dagain = () => { uDFrom = uDEnd?.from || 0; uGate(); }; acts.dagainp = id => { uDFrom = uDEnd?.from || 0; uDPick = [id]; sfx('boon'); uGate(); }; acts.dhome = () => { uDeepOff(); town('atlas'); uOwed(); };
// ---------- in a room: which floor, and what bends ----------
function uDownHud() { $('fight').classList.toggle('deepf', !!C?.map?.down); let e = $('dpw'); if (!C?.map?.down || C.over) { e?.remove(); return; } if (!e) { e = document.createElement('div'); e.id = 'dpw'; $('fld').append(e); e.onclick = x => { const b = x.target.closest('[data-a]'); if (b) { x.stopPropagation(); acts[b.dataset.a](b.dataset.v, b); } }; } uHtml(e, uPowRow(DOWN.run(C)?.pw || [])); }
Object.assign(U_WIDE, { power: e => { uFlash(`<b>${esc(e.n)}</b> ${esc(DOWN.POW[e.id].d)}`, 3600); buzz('rare'); }, floor: () => uDownHud(), landing: () => { }, won1: e => { if (e.first) buzz('good'); } });
