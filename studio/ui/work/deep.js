// ================= the way down (10.0): the street, choosing where to start and what bends, two doors, the rope, and how it ended. Rules: down.js. Why: studio/descent/DESIGN.md =================
// one picture carries all of it: the drowned street, dark, with as many of its lamps lit as you have been past. deepBack(n) paints it, n lamps lit; the last one may come on late
const U_LAMPS = { p: [[.127, .345, .387], [.719, .426, .234], [.351, .462, .165], [.609, .483, .125], [.417, .497, .099], [.563, .507, .08], [.451, .515, .065], [.537, .521, .054], [.472, .526, .045], [.521, .529, .038], [.485, .532, .032], [.511, .535, .028]], l: [[.421, .294, .169], [.678, .429, .103], [.518, .49, .073], [.631, .525, .056], [.547, .548, .044], [.611, .565, .036], [.562, .578, .029], [.6, .588, .024], [.571, .596, .021], [.593, .602, .017], [.577, .607, .015], [.588, .611, .013]] };
const uTall = () => innerWidth / innerHeight < .8, uDeepLit = n => n <= 0 ? 0 : Math.min(11, Math.max(1, Math.round(n * .92)));
function uStreet(lit, o = {}) {
  const k = uTall() || !U_LAMPS.l ? 'p' : 'l', L = U_LAMPS[k], hole = L.slice(0, lit).map(([x, y, r]) => `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%,#000 0,#000 ${(r * 34).toFixed(1)}cqw,#0000 ${(r * 88).toFixed(1)}cqw)`).join(',') || 'linear-gradient(#0000,#0000)', next = L[lit] && o.next ? L[lit] : null;
  return `<div class="dst d${k}" aria-hidden="true"><i class="dk"></i><i class="lt" style="-webkit-mask-image:${hole};mask-image:${hole}"></i>${next ? `<i class="lt nx" style="--m:radial-gradient(circle at ${(next[0] * 100).toFixed(1)}% ${(next[1] * 100).toFixed(1)}%,#000 0,#000 ${(next[2] * 34).toFixed(1)}cqw,#0000 ${(next[2] * 88).toFixed(1)}cqw)"></i>` : ''}<b></b></div>`;
}
const uDeep = () => { let e = $('deep'); if (!e) { e = document.createElement('div'); e.id = 'deep'; document.body.append(e); } return e; }, uDeepOff = () => { const e = $('deep'); if (!e) return; e.classList.add('off'); setTimeout(() => e.remove(), calm() ? 0 : 340); };
const uDPic = k => uPic('skill/' + RULES[k].art, ''), uPowCard = (id, i, on) => `<button class="dplt ${on ? 'on' : ''}" data-a="dpow" data-v="${id}" aria-pressed="${!!on}" style="--i:${i}">${uDPic(id)}<span><b>${esc(RULES[id].n)}</b><small>${esc(DOWN.say(id))}</small></span></button>`;
const uDWord = n => { const w = MIGHT.word(h, DOWN.tier(n)); return `<span class="dst1">Strength ${DOWN.tier(n)}</span> <em class="mw ${w.cls}">${w.n}</em>`; }, uDZ = { keep: 'item/x_fathom', nail: 'item/x_nail', pen: 'item/x_pen', sail: 'item/x_sail', bell: 'item/x_bell', named: 'item/u13', chisel: 'item/x_chisel' }, uZPic = id => uPic(uDZ[id], ''), uBackI = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// ---------- the gate ----------
let uDPick = [], uDFrom = 0;
// everything that hangs by the ropes, in one quiet row: lit once he has brought one up. What it is comes at a tap. Nothing here says what to fetch next
const uDPrizes = () => {
  const had = DOWN.state(h).had;
  return `<div class="dpr" role="group" aria-label="What hangs by the ropes">${Object.keys(DOWN.PRIZES).map(id => `<button class="bare ${had[id] ? 'had' : ''}" data-a="dprize" data-v="${id}" aria-label="${esc(DOWN.PRIZES[id].n)}${had[id] ? '' : ', not found yet'}">${uZPic(id)}</button>`).join('')}</div>`;
};
acts.dprize = (id, b) => {
  const p = DOWN.PRIZES[id];
  uTip(b, esc(p.n), `<p>${esc(p.d)}</p><p>${p.deep ? `Every rope from floor ${p.at} down gives one.` : `Hangs by the ropes from floor ${p.at} down. A rope gives what you have never had first.`}</p>`, 'prize', id);
};
function uGate() {
  const d = DOWN.state(h),
    L = DOWN.landings(h),
    dealt = d.deal,
    deal = DOWN.deal(h),
    mark = DOWN.mark(h);
  if (deal !== dealt) save(1); // or a reload would deal again
  if (!L.includes(uDFrom)) uDFrom = DOWN.from(h);
  uDPick = uDPick.filter(id => deal.includes(id));
  const i = L.indexOf(uDFrom),
    need = Math.min(DOWN.K.first, deal.length),
    left = need - uDPick.length,
    step = (v, off, say, sign) => (L.length > 1 ? `<button class="k-step" data-a="dfrom" data-v="${v}" ${off ? 'disabled' : ''} aria-label="${say}">${sign}</button>` : ''),
    say = mark ? `<p class="drc">Your deepest: <b>floor ${mark}</b></p>` : `<p>How far down can you get in one life? At every third floor a rope hangs. Go up with what you have won, or stake it and go on.</p>`,
    links = `${d.prz.length ? `<button class="dpzb k-text" data-a="dprz">Use what you brought up (${d.prz.length})</button>` : ''}${d.builds.length > 1 ? '<button class="dpzb k-text" data-a="dbuilds">Your builds down here</button>' : ''}`;
  uDeep().className = 'gate' + ($('deep').classList.contains('gate') ? ' still' : '');
  uDeep().innerHTML = `${uStreet(uDeepLit(mark || 1), { next: 1 })}<header><button class="bare dx" data-a="dclose" aria-label="Back to the harbour">${uBackI}</button><h1>The way down</h1>${say}</header><div class="dlk">${uDPrizes()}${links}</div>
  <section class="dgt"><div class="dfr">${step(-1, i <= 0, 'Start higher up', '&minus;')}<div><b>${uDFrom ? `Start at landing ${uDFrom}` : 'Start at the top'}</b><small>Floor ${uDFrom + 1} first: ${uDWord(uDFrom + 1)}</small></div>${step(1, i >= L.length - 1, 'Start lower down', '+')}</div>
  ${uDeepsHtml(uDFrom + 1) || (uDFrom + DOWN.K.step >= DOWN.K.fair ? uDeepsHtml(DOWN.K.fair + 1) : '')}
  <h2>${left > 0 ? `Take ${left === 2 ? 'two' : need > 1 ? 'one more' : 'one'} with you` : 'These bend how you fight, all the way down'}</h2><div class="dps">${deal.map((id, j) => uPowCard(id, j, uDPick.includes(id))).join('')}</div>
  <button class="go" data-a="dgo" ${left > 0 ? 'disabled' : ''}>Go down<small>${left > 0 ? 'choose first' : 'One life. The cold takes a tenth of it at every door'}</small></button></section>`;
  uDeepBind();
}
const uDeepBind = () => { const e = uDeep(); e.onclick = x => { const b = x.target.closest('[data-a]'); if (!b || b.disabled) return; x.stopPropagation(); wakeAudio(); acts[b.dataset.a]?.(b.dataset.v, b); }; };
acts.down = () => { if (!h || C && !C.over || !DOWN.opens(h)) return; shut(); { const c = !$('deep') && STORY.next(h); if (c?.id === 'way') { STORY.told(h, c); save(1); sfx('a_whale'); return uSight(c); } } uDFrom = -1; uDPick = []; sfx('a_whale'); uGate(); };
acts.dbuilds = () => { uDeepOff(); acts.builds(); }; acts.dprz = () => { uDeepOff(); acts.prizes(); }; acts.dclose = () => { if (C) return; sfx('close'); uDeepOff(); };
acts.dfrom = v => { const L = DOWN.landings(h), i = L.indexOf(uDFrom) + +v; if (L[i] != null) { uDFrom = L[i]; sfx('tab'); uGate(); } };
acts.dpow = id => { const i = uDPick.indexOf(id), need = Math.min(DOWN.K.first, DOWN.deal(h).length); if (i >= 0) uDPick.splice(i, 1); else { if (uDPick.length >= need) uDPick.shift(); uDPick.push(id); } sfx(i >= 0 ? 'tab' : 'boon'); buzz('tap'); uGate(); };
acts.dgo = () => { if (!P0) changed(); uShr.homeFirst(); const M = DOWN.start(h, uDFrom, uDPick.slice()); save(1); sfx('enter'); buzz('good'); mapGo(M, uOutArt(M)); };
// ---------- what has to be answered before the street goes on. Asked by c.js when everything has been played out ----------
let uAskT = 0; const uEarly = () => Date.now() - uAskT < 600; // a tap left over from the fight chooses nothing
function uAsk(R) { const A = R.ask; if (!A || C !== R || $('deep')?.matches('.doors:not(.off),.rope:not(.off)')) return; $('deep')?.remove(); uAskT = Date.now(); A.k === 'door' ? uDoors(R, A) : uRope(R, A); }
const uLifeB = (R, toll) => { const m = R.S.me, t = toll ? Math.min(DOWN.toll(R), m.hp - 1) : 0, w = v => (v / m.max * 100).toFixed(1); return `<div class="dlf"><span><i style="width:${w(m.hp - t)}%"></i>${t > 0 ? `<u style="left:${w(m.hp - t)}%;width:${w(t)}%"></u>` : ''}<b class="k-num">${m.hp} life${t > 0 ? `<small>${toll > 1 ? 'the next door' : 'the cold'} takes ${t}</small>` : ''}</b></span></div>`; }, uPowRow = L => L.length ? `<div class="dhas">${L.map(id => `<button class="bare" data-a="dread" data-v="${id}" aria-label="${esc(RULES[id].n)}">${uDPic(id)}</button>`).join('')}</div>` : '';
acts.dread = (id, b) => uTip(b, esc(RULES[id].n), `<p>${esc(DOWN.say(id))}</p>`, 'power', id);
const uGift = (R, g) => !g ? ['', '', ''] : g.k === 'power' ? [RULES[g.id].n, DOWN.say(g.id) + (R.way.pw.length >= DOWN.K.most ? ` It takes the place of ${RULES[R.way.pw[0]].n}.` : ''), uDPic(g.id)] : g.k === 'life' ? ['Rest', `Gives back ${Math.round(R.S.me.max * DOWN.K.mend)} life`, uPic('item/flask_life', '')] : ['A second prize', 'One more by the next rope', uPic('item/x_nail', '')];
// who is behind a door: the captain, those with him, those who come later, and what he has told them (down.js company). Doors from before 12.0 have neither name nor order
const uDFace = (x, cls = '') => `<i class="${cls}">${uPic('mon/' + x.k, '')}${x.n > 1 ? `<u class="k-num">${x.n}</u>` : ''}</i>`;
const uDN = L => esc(uAnd(L.map(x => (x.n > 1 ? x.s : '1 ' + x.s).replace(/^(\d+) /, '$1\u00a0')))), uDCo = q => { const W = DOWN.company(q); return `<span class="dwh2">${W.cap ? uDFace({ k: W.cap.k }, 'cp') : ''}${W.now.map(x => uDFace(x)).join('')}${W.late.length ? `<em></em>${W.late.map(x => uDFace(x, 'lt8')).join('')}` : ''}</span><span class="dco"><span>${W.cap ? `<b>${esc(W.cap.n)}</b>, captain${W.now.length ? `, with ${uDN(W.now)}` : ''}` : uDN(W.now)}.</span>${W.late.length ? `<span><b>Later:</b> ${uDN(W.late)}.</span>` : ''}${W.tr ? `<span><b>${W.cap ? `Captain is ${esc(W.tr.n)}` : `${esc(W.tr.n)} ${esc(W.tr.who)}`}:</b> ${esc(W.tr.d)}</span>` : ''}</span>${W.order ? `<span class="dor"><b>${esc(W.order.n)}</b> ${esc(W.order.d)}</span>` : ''}`; };
// what waits on this floor below 16: names in one line, all of it at a tap. The landing above has said it in full
const uDChips = n => { const L = DOWN.deeps(h, n); return L.length ? `<button class="bare ddw" data-a="dtip" data-v="${n}"><b>${L.length > 1 ? `${L.length} dangers` : 'A danger'}</b> ${L.map(k => esc(DOWN.DEEPS[k].n)).join(', ')}</button>` : ''; };
acts.dtip = (n, b) => uTip(b, 'On this floor', uDeepsList(DOWN.deeps(h, +n)));
function uDoors(R, A) {
  const n = A.L[0].n, kp = A.L[0].boss, line = kp && A.L[0].say || DOWN.line(h, n), same = A.L.every(x => x.hard === A.L[0].hard); let to = n; while (!DOWN.isLanding(to)) to++; sfx('a_creak');
  uDeep().className = 'doors'; uDeep().innerHTML = `${uStreet(uDeepLit(n), {})}<header><p class="k-lab">${kp ? 'The rope is behind this door' : `Next rope: floor ${to}`}</p><h1>Floor ${n}</h1><p class="dl">${uDWord(n)}</p>${line ? `<p class="dl ds">${esc(line)}</p>` : ''}</header>${uDChips(n)}
  <section class="dds n${A.L.length}">${A.L.map((q, i) => { if (q.boss) return `<button class="ddr kp" data-a="ddoor" data-v="${i}" style="--i:${i}"><span class="dwho">${uPic('mon/' + q.boss, '')}</span><b>${esc(BOSS[q.boss].n)}</b><span class="dgf"><small>${esc(BOSS[q.boss].d)} Win, and you are at the rope.</small></span></button>`;
    const [gn, gd, ga] = uGift(R, q.gift); return `<button class="ddr co" data-a="ddoor" data-v="${i}" style="--i:${i}">${q.name ? `<b>${esc(q.name)}</b>` : ''}${same ? '' : `<em class="mw ${q.hard ? 'm3' : 'm1'}">${q.hard ? 'The harder door' : 'The easier door'}</em>`}${uDCo(q)}<span class="dgf">${ga}<span><small>Win, and you get</small><strong>${esc(gn)}</strong><small>${esc(gd)}</small></span></span></button>`; }).join('')}</section>
  <footer>${uLifeB(R, 1)}${uPowRow(R.way.pw)}<button class="k-text" data-a="dout">Give up</button></footer>`; uDeepBind();
}
acts.ddoor = v => { if (!C?.ask || uEarly()) return; const q = C.ask.L[+v], R = C; uDeepOff(); sfx('slam'); buzz('place'); FIGHT.act(() => DOWN.enter(R, +v), 1); music(q.boss ? 'boss' : 'map', { bio: 8, boss: 0 }); pend(); };
// the same prize twice is one with a number. Up to two kinds say what they are for; more of them lie side by side and say it at a tap. fresh: what hung by this rope
const uDKinds = L => {
  const M = new Map();
  for (const z of L) M.set(z.id, (M.get(z.id) || 0) + 1);
  return [...M];
};
const uDPz = ([id, n], new_, i) => {
  const p = DOWN.PRIZES[id];
  return `<div class="dpz ${new_ ? 'nw' : ''}" style="--i:${i}">${uZPic(id)}<span><b>${p.n}${n > 1 ? `<em>${n}</em>` : ''}</b><small>${esc(p.d)}</small></span>${uWikiB('prize', id, p.n)}</div>`;
};
const uDTile = ([id, n], new_, i) => `<button class="bare dpt ${new_ ? 'nw' : ''}" data-a="dwhat" data-v="${id}" style="--i:${i}">${uZPic(id)}${n > 1 ? `<em>${n}</em>` : ''}<b>${DOWN.PRIZES[id].n}</b></button>`;
const uDPzs = (L, fresh = []) => {
  const K = uDKinds(L),
    few = K.length < 3,
    N = new Set(fresh.map(z => z.id));
  return `<div class="dbl ${few ? '' : 'tl'}">${K.map((q, i) => (few ? uDPz : uDTile)(q, N.has(q[0]), i)).join('')}</div>`;
};
acts.dwhat = (id, b) => uTip(b, esc(DOWN.PRIZES[id].n), `<p>${esc(DOWN.PRIZES[id].d)}</p>`, 'prize', id);
// what the next rope is certain to give, by name, and how many of those he knows besides
const uDOffer = o => {
  const L = o.sure.map(id => DOWN.PRIZES[id].n);
  return `<small class="dof">${o.k} more at floor ${o.n}${L.length ? `: <b>${esc(uAnd(o.more ? [...L, `${o.more} other${o.more > 1 ? 's' : ''}`] : L))}</b>` : ''}</small>`;
};
function uRope(R, A) {
  const W = R.way,
    bag = W.bag,
    o = DOWN.offer(R),
    all = bag.length === 1 ? 'it' : `all ${bag.length}`;
  sfx('a_bell');
  buzz('rare');
  uDeep().className = 'rope';
  uDeep().innerHTML = `${uStreet(uDeepLit(A.n), {})}<img class="drp" src="assets/prop/rope.webp" alt="" draggable="false"><header><p class="k-lab">${A.first ? 'Your deepest yet' : `Your deepest: floor ${DOWN.mark(h)}`}</p><h1>Landing ${A.n}</h1><p class="dl">Dot\u2019s rope hangs here. You rest, and one flask is filled.</p></header><section class="dbg"><h2>In your bag</h2>${uDPzs(bag, A.got)}${U_MORE1}</section>${uDeepsHtml(A.n + 1, `Below here, to floor ${o.n}`)}${uDChips(A.n + 1)}
  <section class="dch"><button class="side" data-a="dup"><span>Go up</span><small>Take ${all} home. The run ends here</small></button><button class="side stk" data-a="dstay"><span>Stake it and go on</span>${uDOffer(o)}<small>Floor ${A.n + 1}: ${uDWord(A.n + 1)}</small><small class="dls">Fall, and the bag is lost</small></button></section><footer>${uLifeB(R, 2)}${uPowRow(W.pw)}</footer>`;
  uDeepBind();
  uMoreCue($('deep').querySelector('.dbl'));
}
acts.dup = () => {
  if (uEarly() || !DOWN.up(C)) return;
  sfx('a_chain');
  FIGHT.over(0);
};
// he goes on: the rope is drawn up without him, then the doors. What he chose is written down at once
acts.dstay = () => {
  if (uEarly() || !DOWN.stay(C)) return;
  const R = C,
    e = $('deep');
  buzz('good');
  sfx('a_chain');
  pend();
  const on = () => {
    if (C !== R || $('deep') !== e) return;
    e.remove();
    uAsk(R);
  };
  if (calm()) return on();
  e.classList.add('gone');
  e.onclick = null;
  setTimeout(on, 760);
};
acts.dout = (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = C.way.bag.length ? 'Give up: lose the bag' : 'Tap again to give up'; return; } DOWN.giveUp(C); FIGHT.over(0); };
// ---------- how it ended ----------
let uDEnd = null;
function uDownEnd(R) {
  const why = R.way.quit ? '' : uTips(uTipsOf(R).map(w => [w.s, w.go, w.t])), r = DOWN.settle(h, R); if (r.opens.length) h.news = { from: r.lv.from, to: h.lvl, opens: r.opens }; C = null; F.stop(); $('fight').hidden = true; changed(); save(1); music(r.up ? 'win' : 'lose'); buzz(r.up ? 'rare' : 'deny'); town('atlas'); uDEnd = r;
  const l = r.left,
    near = !l || r.quit ? '' : l.boss ? `${l.boss} had ${l.pc}% life left.` : l.n === 1 ? `Only ${l.one ? `the ${l.one}` : 'one'} was left, at ${l.pc}%.` : l.n ? `${l.n} of them were still standing.` : '',
    // how far, and against what: his own record, or that of this build if he has taken more than one down
    mark = r.better ? `<b>Your deepest yet: floor ${r.mark}.</b>${r.was ? ` It was ${r.was}.` : ''}` : r.mine && DOWN.state(h).builds.length > 1 ? `Floor ${r.mine} is the deepest for this build, ${esc(r.build)}.` : r.mark ? `Your deepest is floor ${r.mark}.` : '';
  uDPick = [];
  uDFrom = DOWN.from(h);
  uDeep().className = 'end ' + (r.up ? 'up' : 'lost');
  uDeep().innerHTML = `${uStreet(uDeepLit(r.mark), {})}<header><p class="k-lab">${r.up ? 'Up by the rope from' : r.quit ? 'You gave up on' : 'You fell on'}</p><h1>Floor ${Math.max(1, r.n)}</h1><p class="dl">${mark}</p></header>
  <section class="des">${r.up ? `<h2>You brought up</h2>${uDPzs(r.prizes)}${U_MORE1}${r.prizes.every(z => z.id === 'bell') ? '' : `<button class="k-text" data-a="dprz">Use ${r.prizes.length > 1 ? 'them' : 'it'} now</button>`}` : `${r.quit ? '' : `<p class="dby">${esc([R.S.by && `${R.S.by} struck last.`, near].filter(Boolean).join(' '))}</p>`}${why}${r.lost.length ? `<div class="dlo"><span>Lost with the bag</span>${uDKinds(r.lost).map(([id, n]) => `<i title="${esc(DOWN.PRIZES[id].n)}">${uZPic(id)}${n > 1 ? `<em>${n}</em>` : ''}</i>`).join('')}</div>` : ''}`}</section>
  <section class="dch"><button class="side" data-a="dhome"><span>To the harbour</span></button><button class="go" data-a="dagain"><span>Go down again</span></button></section>`;
  uDeepBind();
  uMoreCue($('deep').querySelector('.dbl'));
  // a level reached down there is told here, once the page has been seen
  if (r.lv?.to > r.lv?.from) setTimeout(() => { if (!$('deep')?.classList.contains('end') || uPrize.up()) return; delete h.news; save(); uLevelMoment({ from: r.lv.from, to: r.lv.to, opens: r.opens }); }, calm() ? 0 : 1400);
}
acts.dagain = () => { delete h.news; uGate(); }; acts.dhome = () => { uDeepOff(); town('atlas'); uOwed(); };
// ---------- what came up with you: one prize, one thing to use it on, and what it will do said before the tap ----------
let uZ = null, uZT = null, uZO = {}; const uWornI = it => [...Object.values(h.gear), ...Object.values(h.hgear)].includes(it), uZAll = z => DOWN.onChart(z.id) ? h.charts : [...Object.values(h.gear), ...Object.values(h.hgear), ...h.bag].filter(Boolean);
acts.prizes = () => { uZ = uZT = null; uZO = {}; uPrizes(); };
function uPrizes() {
  const L = DOWN.state(h).prz; if (!uZ) return sheet(`<h2>From the way down</h2>${L.length ? `<p class="dim">Each works once.</p>${L.map((z, i) => z.id !== 'nail' && z.id !== 'named' && L.findIndex(q => q.id === z.id) < i ? '' : `<button class="k-line opj zl" data-a="zpick" data-v="${i}">${uZPic(z.id)}<span>${DOWN.PRIZES[z.id].n}${z.id === 'nail' ? `, to tier ${DOWN.nailT(h, z)}` : (n => n > 1 ? `, ${n}` : '')(L.filter(q => q.id === z.id).length)}<small>${esc(DOWN.PRIZES[z.id].d)}</small></span><em>Use</em></button>`).join('')}` : '<p>Nothing yet. What you bring up by the rope is kept here until you use it.</p>'}${DOWN.state(h).bell ? `<p class="bbz">${uBellI()}<b class="k-num">${DOWN.state(h).bell}</b> bell bronze. Open a Named item in Gear and choose Blend.</p>` : ''}`, 'cloth');
  const z = uZ, on = DOWN.onChart(z.id), P = DOWN.PRIZES[z.id]; if (z.id === 'named') return sheet(uNamedPick(z), 'cloth'); if (!uZT) { const ok = uZAll(z).filter(t => !DOWN.whyNot(h, z, t)).sort((a, b) => on ? b.t - a.t : uWornI(b) - uWornI(a) || b.r - a.r || b.t - a.t).slice(0, 24); return sheet(`<h2>${P.n}</h2><p>${esc(P.d)}</p>${ok.map(t => on ? `<button class="k-line opj" data-a="ztake" data-v="${t.id}"><span>${esc(EG.chartName(t))}<small>Tier ${t.t}${t.m.length ? `, ${t.m.length} danger${t.m.length > 1 ? 's' : ''}` : ''}</small></span><em>Choose</em></button>` : `<button class="k-line opj zl" data-a="ztake" data-v="${t.id}">${itArt(t)}<span><b>${esc(GEAR.itemName(t))}</b><small>Tier ${t.t}, ${uWornI(t) ? 'worn' : 'in your bag'}</small></span><em>Choose</em></button>`).join('') || `<p class="dim">${on ? z.id === 'pen' ? 'None of your charts has a danger on it. Roll some under Prepare first.' : 'You have no chart to put it on.' : 'Nothing you wear or carry can take it.'}</p>`}<div class="foot"><button data-a="prizes">Back</button></div>`, 'cloth'); }
  const t = uZT, opt = (k, v, n, d, pic = '') => `<button class="k-line opj ${pic ? 'zl' : ''} ${uZO[k] === v ? 'on' : ''}" data-a="zopt" data-k="${k}" data-v="${v}">${pic}<span>${esc(n)}<small>${esc(d)}</small></span></button>`; let body = '', ready = true;
  if (z.id === 'keep') { body = `<p>Which power goes with ${esc(EG.chartName(t))}, tier ${t.t}?</p>${z.pw.map(p => opt('pw', p, RULES[p].n, DOWN.say(p), uDPic(p))).join('')}`; ready = !!uZO.pw; } if (z.id === 'sail') body = `<p>Win ${esc(EG.chartName(t))}, tier ${t.t}, and it comes back to you, once. Lures do not.</p>`;
  if (z.id === 'pen') { body = `<h3>Strike out</h3>${t.m.map(i => opt('out', i, CHARTMOD[i].n || '', CHARTMOD[i].t)).join('')}<h3>Write in</h3>${DOWN.penCan(t).map(M => opt('to', M.id, M.n || '', M.t)).join('')}`; ready = uZO.out != null && uZO.to != null; }
  if (z.id === 'nail') { const c = { ...JSON.parse(JSON.stringify(t)), t: DOWN.nailT(h, z) }, a = GEAR.lines(t, P0.K.s), b = GEAR.lines(c, P0.K.s), A = GEAR.amounts(t), B = GEAR.amounts(c), N = { strike: 'Strike', guard: 'Guard', craft: 'Craft', life: 'Life' }; body = `<p>${esc(GEAR.itemName(t))} goes from tier ${t.t} to <b>tier ${c.t}</b>.</p>${Object.keys(B).map(k => `<p class="dim">${N[k] || k} ${Math.round(A[k] || 0)} <b>to ${Math.round(B[k])}</b></p>`).join('')}`; }
  if (z.id === 'chisel') { const was = t.l.find(k => GEAR.PATCH[k]); body = `<p>Now: ${esc(GEAR.lineText(was, P0.K.s))}</p><h3>In its place</h3>${DOWN.chiselCan(h, t).sort((a, b) => h.deck.includes(GEAR.PATCH[b].card) - h.deck.includes(GEAR.PATCH[a].card)).map(k => opt('to', k, GEAR.lineText(k, P0.K.s), h.deck.includes(GEAR.PATCH[k].card) ? 'A card in your deck' : 'Not in your deck now')).join('')}`; ready = !!uZO.to; }
  sheet(`<h2>${P.n}</h2>${body}<div class="foot"><button data-a="zback">Back</button><button class="go sp" data-a="zdo" ${ready ? '' : 'disabled'}>${{ keep: 'Put it on this chart', sail: 'Mark this chart', pen: 'Write it in', nail: 'Raise it', chisel: 'Cut this line' }[z.id]}</button></div>`, 'cloth');
}
acts.zpick = i => { uZ = DOWN.state(h).prz[+i]; uZT = null; uZO = {}; if (uZ) uPrizes(); }; acts.ztake = id => { uZT = uZAll(uZ).find(t => String(t.id) === id); if (uZ.id === 'keep' && uZ.pw.length === 1) uZO.pw = uZ.pw[0]; uPrizes(); }; acts.zback = () => { uZT = null; uZO = {}; uPrizes(); };
acts.zopt = (v, b) => { uZO[b.dataset.k] = v; sfx('tab'); const y = $('sheet').scrollTop; uPrizes(); $('sheet').scrollTop = y; };
acts.zdo = () => { const z = uZ, t = uZT; if (!DOWN.use(h, z, t, uZO)) return toast('That cannot be done'); sfx('craft'); buzz('rare'); changed(); save(1); const say = { keep: () => `${RULES[t.kp].n} goes with ${EG.chartName(t)}`, sail: () => `Win ${EG.chartName(t)} and it comes back`, pen: () => 'Written in', nail: () => `${GEAR.itemName(t)} is tier ${t.t} now`, chisel: () => GEAR.PATCH[uZO.to].d.replace(/\.$/, '') }[z.id](); uZ = uZT = null; uZO = {}; shut(); town(tab); toast(say, 3200); };
