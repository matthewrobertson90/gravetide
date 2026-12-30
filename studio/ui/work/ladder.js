// ================= one ladder and one next goal on the screen, a shore seen from above, and the sea going back. What there is and what is next: goal.js. Rules: open.js. Why: studio/descent/DESIGN.md. Styles: further.css =================
const uCap1 = s => String(s || '').replace(/^./, c => c.toUpperCase()), uThe = GOAL.the, uAnd = GOAL.and;
// what stands in each place: a prop where it has one, or whoever is known to live there
const U_LAR = { marsh: { A: 'mon/crab', B: 'mon/eels', C: 'prop/winch', D: 'mon/archer', E: 'mon/potter', F: 'prop/wreck', G: 'mon/wisp', H: 'prop/keg', I: 'mon/lamplighter', J: 'mon/hound', K: 'mon/leech', Z: 'mon/r_ferryman', stair: 'prop/stair' }, ribs: { J: 'prop/crate', I: 'prop/jetty', F: 'prop/ribs', H: 'mon/whaler', G: 'mon/stoker', D: 'mon/brute', N: 'prop/ribbell', E: 'mon/buoy', C: 'mon/cart', B: 'mon/skitter', A: 'mon/ray', Z: 'mon/r_diver' } };
const uRungPic = r => r.pic || (r.p ? U_LAR[r.p]?.[r.key] : 'prop/stair') || 'prop/lantern', uShutSay = r => r.st !== 'sea' ? '' : r.p || r.k === 'floor' ? `Under water. ${r.say}.` : r.say + '.';

// ---------- the next goal: the line at the top of the town, Set out, the end of a map, the Character screen and the ladder all ask this ----------
let uGoalM = null;
function uGoal(H = h) {
  if (!H || !H.st) return null;
  const o = { shore: !uShutT('shore'), rack: !uShutT('rack') }, mk = JSON.stringify([MIGHT.s(H), H.sea, H.charts.map(c => c.id + '.' + c.t + '.' + c.m.length), H.open?.met, H.done, H.down?.deep, H.st.maps, H.keys, H.invd, H.rough, H.ledger?.b?.[9], H.log?.[0]?.at, H.log?.[0]?.t, H.log?.[0]?.won, H.log?.length, H.st.deaths, o]);
  if (uGoalM?.mk === mk && uGoalM.H === H) return uGoalM.g;
  const g = GOAL.next(H, o);
  if (g) g.go = () => uGoalGo(g);
  uGoalM = { mk, H, g };
  return g;
}
// does it: the chart is laid on Set out, the way down opens at its gate, or the sea chart opens on the place
const uLay = c => { h.hb = { ...h.hb, way: 0 }; Object.assign(HB.S, { h, sel: null, dr: null, crs: null }); HB.put(c); save(); HB.open('slip'); };
function uGoalGo(g) {
  if (!$('ov').hidden) shut();
  if (g.floor) return acts.down();
  // it lies on Set out already: the button that goes there is what he is looking for
  if (g.chart && !h.hb?.way && HB.S.at === 'slip' && tab === 'atlas' && !$('town').hidden && HB.cur?.() === g.chart) { sfx('tab'); return void document.querySelector('#hhl .hd2')?.animate([{ filter: 'none' }, { filter: 'brightness(1.5)' }, { filter: 'none' }], { duration: 620 }); }
  if (g.chart) return uLay(g.chart);
  HB.S.sel = ATL[g.key] ? g.key : null;
  HB.S.dr = null;
  HB.open('sea');
  if (g.key === 'tide' || g.key === 'harbour') acts.hbkeys?.();
}
// to a place on a shore. Not at once: Set out shows it, with everything about it, and one button goes there
function uGoOut(p, k) { if (!OPEN.opens(h, p)) return; if (!$('ov').hidden) shut(); if (k === 'stair') return acts.down(); OPEN.state(h).p = p; uShr.to = k; h.hb = { ...h.hb, way: 1 }; save(); sfx('tab'); HB.open('slip'); }
acts.ugoal = () => uGoal()?.go();
const uAskL = () => { const q = STORY.ask(h); return q ? `<small class="ask">${esc(q[0])}</small>` : ''; };

// ---------- the ladder ----------
let uLrOpen = null; const uRungOf = id => GOAL.rungs(h).find(r => r.id === id), uPzSay = r => r.prize ? r.p || r.k === 'floor' ? `First time: ${r.prize}` : uCap1(r.prize) : r.k === 'tier' ? uCap1(GOAL.back(r.up.filter(GOAL.fresh))) : r.why || '';
function uRungHtml(r, g) {
  const nx = g?.id === r.id, big = r.k !== 'tier', on = uLrOpen === r.id, far = !nx && r.st === 'sea' && MIGHT.word(h, r.S).k > 3, so = uShutSay(r), pz = uPzSay(r);
  return `<div class="lrg ${r.st} ${r.k === 'tier' ? 'place' : r.k === 'bell' ? 'corner' : r.k === 'floor' ? 'place flr' : r.k} ${nx ? 'next' : ''} ${far ? 'far' : ''} ${on ? 'on' : ''}" data-id="${r.id}" style="--b:url(assets/bio/${r.bio}.webp);--x:${(r.S * 37 + r.id.charCodeAt(r.id.length - 1) * 23) % 101}%;--z:${120 + r.id.charCodeAt(r.id.length - 1) * 17 % 70}%;--y:${24 + r.S * 7 % 9}%"><button class="bare lrb" data-a="lrung" data-v="${r.id}" aria-expanded="${on}"><span class="lno ${big ? 'w' : ''}"><b>${r.S}</b></span><span class="ltx"><b class="lnm">${esc(r.n)}</b>${r.k !== 'tier' ? `<span class="lwho">${esc(r.who)}</span>` : ''}${r.st === 'beaten' ? '<span class="lpz bt">Beaten</span>' : `<span class="lwd">${uMw(r.S)}</span>${pz ? `<span class="lpz">${esc(pz)}</span>` : ''}`}${so ? `<span class="lso"><i></i>${esc(so)}</span>` : ''}</span></button><span class="lpc" aria-hidden="true">${uPicL([uRungPic(r)], '')}</span>${on ? uRungMore(r) : ''}</div>`;
}
// a rung that was tapped says what is known of it, and takes you there if it can
function uRungMore(r) {
  const met = r.st === 'beaten', L = r.p ? met && r.k === 'corner' ? OPEN.LINES.won[r.p] : r.st !== 'sea' ? OPEN.line(r.p, r.key) : '' : r.k === 'tier' ? r.who + '.' : '', y = r.p && met ? OPEN.pay(h, r.S) : 1, pay = r.p && met ? y === 1 ? 'It still pays in full.' : y ? 'It still pays a third.' : 'It pays nothing now. You are far past it.' : '', f = r.st === 'sea' && r.need ? GOAL.chartFor(h, r.need) : r.k === 'tier' ? GOAL.chartFor(h, r.S) : null, own = h.charts.find(c => c.cid === r.id), c = own || (f?.up ? f.c : null);
  return `<div class="lmo">${L ? `<p class="lln">${esc(L)}</p>` : ''}${(q => q ? uWikiT(...q) : '')(r.k === 'corner' ? ['foe', OPEN.PLACES[r.p].boss.id, `About ${esc(r.who)}`] : r.p ? ['spot', r.p + '.' + r.key, 'About this place'] : r.k === 'floor' ? ['down', '', 'About the way down'] : ATL[r.id] ? ['boss', ATL[r.id].boss, 'About the boss'] : r.id === 'harbour' ? ['boss', 9, 'About him'] : 0)}${pay ? `<p>${pay}</p>` : ''}${r.st === 'open' && r.k === 'floor' ? '<button data-a="lrgo" data-v="marsh.stair">Go down</button>' : r.p && r.st !== 'sea' ? `<button data-a="lrgo" data-v="${r.id}">Go there</button>` : c ? `<button data-a="lrch" data-v="${c.id}">Take ${esc(ATL[c.cid].n)}, tier ${c.t}</button>` : r.k === 'tier' || ATL[r.id] ? `<button data-a="lrsea" data-v="${r.id}">Open the sea chart</button>` : ''}</div>`;
}
acts.lrung = id => { const was = uLrOpen, g = uGoal(); uLrOpen = was === id ? null : id; sfx('card'); for (const k of [was, uLrOpen]) { const e = k && $('sheet').querySelector(`.lrg[data-id="${k}"]`); if (e) e.outerHTML = uRungHtml(uRungOf(k), g); } const e = uLrOpen && $('sheet').querySelector(`.lrg[data-id="${uLrOpen}"]`); e?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); };
acts.lrgo = id => { const [p, k] = id.split('.'); uGoOut(p, k); }; acts.lrch = id => { const c = h.charts.find(c => String(c.id) === id); if (c) { shut(); uLay(c); } }; acts.lrsea = k => { shut(); HB.S.sel = ATL[k] ? k : null; HB.open('sea'); };
acts.ladder = v => {
  if (!uMightOn()) return; const g = uGoal(), s = uMight(), R = GOAL.rungs(h); uLrOpen = R.some(r => r.id === v) ? v : null; let put = 0; const you = `<div class="lyou" id="lyou"><img src="assets/prop/lantern.webp" alt=""><b>You are ${MIGHT.fmt(s)}</b><small>Gear, rigs, cards and the tree raise it</small></div>`, L = R.map(r => (!put && r.S <= s ? (put = 1, you) : '') + uRungHtml(r, g)).join('');
  sheet(`<div class="ldr"><header class="lhd"><div class="sp">${g ? `<small>Next</small><h2>${esc(g.head)}</h2><p>${esc(g.why)}</p>${uAskL()}` : '<h2>The ladder</h2>'}</div>${g ? `<button class="go" data-a="ugoal"><span>${esc(g.btn)}</span>${g.sub ? `<small>${g.sub}</small>` : ''}</button>` : ''}</header><div class="lls" data-keep="ldr"><div class="lin"><div class="ltop" aria-hidden="true"></div>${L}${put ? '' : you}</div></div></div>`, 'full uladder', 0); $('sheet').setAttribute('aria-label', 'The ladder: what you have beaten, what is next and what is far beyond');
  const S = $('sheet').querySelector('.lls'), e = uLrOpen && S.querySelector(`[data-id="${uLrOpen}"]`), y = S.querySelector('#lyou'); S.scrollTop = e ? e.offsetTop - S.clientHeight * .4 : y.offsetTop - S.clientHeight * .66;
};
// for Set out: the last beaten, the next, and the gate a long way up
function uThree() { const g = uGoal(); if (!g || !uMightOn() || uShutT('case')) return ''; const s = uMight(), R = GOAL.rungs(h), b = R.filter(r => r.st === 'beaten' && r.id !== g.id)[0], f = R.filter(r => r.st !== 'beaten' && ['gate', 'tide'].includes(r.k) && r.S > Math.max(s, g.S) + 1).pop() || null, one = (r, cl, say) => r ? `<span class="l3 ${cl}"><span class="lno"><b>${r.S}</b></span><span class="sp"><b>${esc(r.k === 'corner' ? r.who : r.n.replace(/^A tier (\d+) chart$/, 'Tier $1'))}</b><small>${say}</small></span></span>` : ''; return `<button class="n lthree" data-a="ladder" aria-label="The ladder: what is beaten, what is next, what lies beyond">${one(b, 'bt', 'Beaten')}${one(g.rung, 'nx', 'Next')}${one(f, 'fr', uMw(f?.S || 1))}<span class="ch" aria-hidden="true">&rsaquo;</span></button>`; }

// ---------- a shore seen from above: sand, and water that lies as high as the tide you have beaten ----------
// one height for every square: open sea 0, still drowned .18, about to rise .5, dry 1. The picture is that height against the level of the water, so the waterline is a real shoreline and can move
const U_SEA = new Map(), uNz = (x, y) => { const f = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b; };
function uSeaMap(p, from, to = from, gate = {}) {
  const tex = ART.get('bio/g' + OPEN.PLACES[p].bio), k = [p, from, to, gate.x || 0, gate.y || 0, tex ? 1 : 0].join(); if (U_SEA.has(k)) return U_SEA.get(k); if (U_SEA.size > 12) U_SEA.delete(U_SEA.keys().next().value); if (!tex) uWant('bio/g' + OPEN.PLACES[p].bio);
  const P = OPEN.PLACES[p], z = 8, W = P.w * z, H = P.h * z, cell = [], dry = (y, c) => { const t = P.rows[y]?.[c]; if (t == null || t === '~') return 0; if (t === '#') return 1; const d = (t === 'x' || t === 'y') && !gate[t] ? 99 : P.deep[y]?.[c] ?? 99; return d <= from ? 1 : d <= to ? .5 : .18; };
  for (let y = 0; y < P.h; y++) { cell[y] = []; for (let c = 0; c < P.w; c++) { let v = dry(y, c); if (P.rows[y][c] === '#') { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(q => P.rows[y + q[0]]?.[c + q[1]] === '#' ? 1 : dry(y + q[0], c + q[1])).filter(q => q < 1 && q > 0); if (n.length) v = Math.min(...n) + .1; } if (v === .5) { let m = 9; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (Math.hypot(a, b) < m && dry(y + a, c + b) === 1 && P.rows[y + a][c + b] !== '#') m = Math.hypot(a, b); v = .64 - m * .024; } cell[y][c] = v; } }
  const F = new Float32Array(W * H), T = new Uint8Array(W * H); let td = null; if (tex) try { const t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d', { willReadFrequently: true }); for (let a = 0; a < H; a += 190) for (let b = 0; b < W; b += 190) x.drawImage(tex, b, a, 190, 190); td = x.getImageData(0, 0, W, H).data; } catch (e) { }
  const at = (y, c) => cell[y]?.[c] ?? 0; for (let y = 0; y < H; y++) for (let c = 0; c < W; c++) { const u = c / z - .5, v = y / z - .5, i = Math.floor(v), j = Math.floor(u), a = u - j, b = v - i, i0 = y * W + c; F[i0] = (at(i, j) * (1 - a) + at(i, j + 1) * a) * (1 - b) + (at(i + 1, j) * (1 - a) + at(i + 1, j + 1) * a) * b + (uNz(c / 7, y / 7) - .5) * .16 + (uNz(c / 2.6, y / 2.6) - .5) * .05; T[i0] = td ? (td[i0 * 4] * .4 + td[i0 * 4 + 1] * .4 + td[i0 * 4 + 2] * .2) : 90 + uNz(c / 3, y / 3) * 90; }
  const warm = p === 'ribs', A = warm ? [34, 32, 28] : [22, 32, 34], B = warm ? [150, 134, 104] : [112, 130, 122], im = new ImageData(W, H), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const o = { cv, W, H, z, tex: !!tex, draw(t = 1) { const w = from === to ? .36 : .74 - .38 * t, D = im.data; for (let i = 0; i < F.length; i++) { const f = F[i], q = f - w, n = i * 4; let r, g, b; if (q > 0) { const l = Math.min(1, T[i] / 190), up = F[i] - (F[i + W + 1] ?? F[i]), k = Math.max(.1, Math.min(1, l * .72 + up * 2.6 + .12)) * (q < .14 ? .55 + q * 3.2 : 1); r = A[0] + (B[0] - A[0]) * k; g = A[1] + (B[1] - A[1]) * k; b = A[2] + (B[2] - A[2]) * k; if (q < .035) { r += 74; g += 92; b += 88; } } else { const k = Math.max(0, Math.min(1, f * 2.4)), s = q > -.05 ? (1 + q / .05) * 26 : 0; r = 4 + 10 * k + s; g = 10 + 34 * k + s * 1.4; b = 14 + 38 * k + s * 1.4; } D[n] = r; D[n + 1] = g; D[n + 2] = b; D[n + 3] = 255; } x.putImageData(im, 0, 0); return cv; } };
  o.draw(1); U_SEA.set(k, o); return o;
}
// what is written on it: a number in the colour of its word, a lamp under the water with what opens it, and where the way down stands. rise: what has just come up. on: the one that was tapped
function uSpots(p, o = {}) {
  const P = OPEN.PLACES[p], g = uGoal(), pc = (y, c) => `left:${((c + .5) / P.w * 100).toFixed(2)}%;top:${((y + .5) / P.h * 100).toFixed(2)}%`, up = new Set((o.rise || []).map(r => r.k)), all = { ...OPEN.all(p), ...(P.stair ? { stair: ['The way down', 0, 0] } : {}) };
  return Object.entries(all).map(([k, [n, , S]]) => { const [y, c] = k === 'stair' ? [P.stair[0] + .5, P.stair[1] + 1] : P.at[k], dry = OPEN.dry(h, p, k), met = OPEN.met(h, p, k), nx = g && !o.rise && g.p === p && g.key === k; return `<button class="bare pbt" data-g="p:at:${k}" ${o.tap ? `data-a="shrat" data-v="${k}"` : 'tabindex="-1"'} style="${pc(y, c)}"><span class="pmk ${k === 'stair' ? 'st' : ''} ${dry ? '' : 'sea'} ${met ? 'met' : ''} ${nx ? 'nx' : ''} ${up.has(k) ? 'up' : ''} ${o.on === k ? 'on' : ''} ${y < 5 ? 'tp' : ''}"><i></i>${S ? `<b class="mw ${met ? 'm0' : MIGHT.word(h, S).cls}">${S}</b>` : ''}<span>${esc(n)}</span></span></button>`; }).join('');
}
const uSeaAt = (H, p) => OPEN.opens(H, p) ? OPEN.sea(H) : -1, uGates = (p, H = h) => H.open?.gate?.[p] || {};

// ---------- the sea goes back. A page only for what deserves one: a shore that opens, a corner, the bell (GOAL.big). Everything else is one line at the end of the map (d.js), and the way down has a sight of its own (tale.js) ----------
let uRiseT = 0, uRiseGo = null, uRiseSkip = null;
function uRise(was, ids) {
  h.seaTold = 1;
  const L = GOAL.big(ids.map(OPEN.rung).filter(Boolean)), r = L.find(GOAL.fresh) || L.sort((a, b) => a.S - b.S)[0];
  if (!r) return;
  const p = r.p, P = OPEN.PLACES[p], isF = !!GOAL.fresh(r), are = /s$/.test(P.n) ? 'are' : 'is', now = OPEN.sea(h), you = MIGHT.fmt(uMight()), pz = !isF && !OPEN.met(h, p, r.k) && OPEN.prize(p, r.k, h);
  const far = !isF && MIGHT.word(h, r.S).k > 3; // it can wait: nobody is sent to his death by the lit button
  uRiseGo = isF ? { p, k: 'hunt' } : r;
  const head = isF ? `${esc(P.n)} ${are} open` : r.k === 'N' ? 'The bell is out of the water' : `${esc(r.n)} is out of the water`,
    sub = isF ? (p === 'marsh' ? 'The sea has gone back and left a shore you can walk.' : 'A second shore, with stronger people on it.') : `On ${esc(uThe(P.n))}, since you beat tier ${now}.`,
    say = p === 'marsh'
      ? ['<b>Three people out there each have something you want.</b> Choose one of them.', 'They keep company. <b>Every place you beat draws some of their people away.</b> Do that first, or go straight for the one you chose.']
      : ['The people you are after walk here too, and whoever you have drawn away stays away.'],
    who = r.k === 'N' ? 'Ring it and they come from every side. The longer you stay, the more it holds.' : `${esc(FOES[P.boss.id].n)} ${esc(P.boss.line)}.`;
  sheet(`<div class="rse rs1 ${isF ? 'nsh' : ''}"><div class="rhd"><h2>${head}</h2><p>${sub}</p></div>
    <div class="rmp"><figure data-p="${p}" style="aspect-ratio:${P.w}/${P.h};--ar:${P.w / P.h}"><canvas></canvas>${uSpots(p, { rise: isF ? [] : [r] })}</figure></div>
    <div class="rtx">${isF ? `<ul class="rrw rwy" style="--i:0">${say.map(t => `<li>${t}</li>`).join('')}<li>A number is how strong a place is. <b>You are ${you}.</b> It takes no chart, and you go home when you like.</li></ul><div class="rrw rbg rhn" style="--i:1">${uHunt.first()}</div>` : `<div class="rrw rbg" style="--i:1"><span class="lno"><b>${r.S}</b></span><div class="sp"><b class="lnm">${esc(uCap1(r.n))}</b><p>${who}</p><p>${uMw(r.S)}${pz ? `. Prize: <b>${esc(pz.n)}</b>` : ''}</p>${far ? '<p>It can wait until you are stronger.</p>' : ''}</div></div>`}</div></div><div class="foot">${far ? '<button class="go sp" data-a="riseno">Go on</button>' : `<button data-a="riseno">Later</button><button class="go sp" data-a="risego">${isF ? 'Choose a prize' : 'Take me there'}</button>`}</div>`, 'full urise', 1);
  const E = $('sheet').querySelector('.rse'), f = E.querySelector('figure'), m = uSeaMap(p, isF ? -1 : was, now, uGates(p)), cv = f.firstElementChild;
  cv.width = m.W;
  cv.height = m.H;
  const x = cv.getContext('2d'), paint = t => x.drawImage(m.draw(t), 0, 0), end = () => { cancelAnimationFrame(uRiseT); uRiseT = 0; paint(1); E.classList.add('dn', 'lit'); $('sheet').classList.add('dn'); };
  uRiseSkip = end;
  if (calm()) return end();
  paint(0);
  sfx('tide_down');
  buzz('good');
  const t0 = performance.now();
  let bell = 0;
  const run = t => {
    if (!E.isConnected) return;
    const k = (t - t0 - 500) / 1900;
    paint(Math.max(0, Math.min(1, k < 0 ? 0 : k * k * (3 - 2 * k))));
    if (k > .62 && !bell) { bell = 1; sfx('a_bell'); E.classList.add('lit'); }
    if (k >= 1.25) return end();
    uRiseT = requestAnimationFrame(run);
  };
  uRiseT = requestAnimationFrame(run);
}
$('sheet').addEventListener('click', e => { if (uRiseT && $('sheet').classList.contains('urise')) { e.stopPropagation(); e.preventDefault(); uRiseSkip?.(); } }, true);
acts.riseno = () => { shut(); town(); }; acts.risego = () => { const r = uRiseGo; shut(); uGoOut(r.p, r.k); };
// asked whenever the harbour has settled, before the story has its turn. What deserves a page waits on the character until it has been seen, the first shore until the harbour shows it at all; what does not is let go at once
// is there a page about the sea that he has not seen, and may see on this visit
const uRoseDue = () => !!h?.rose && !uShutT('shore') && uOpen1 !== h.st.maps && GOAL.big(h.rose.L.map(OPEN.rung).filter(Boolean)).length > 0;
function uRoseShow() {
  const q = h?.rose;
  if (!q || C) return false;
  const L = GOAL.big(q.L.map(OPEN.rung).filter(Boolean));
  if (!L.length) { h.rose = null; save(); return false; }
  if (uShutT('shore') || tab !== 'atlas' || $('town').hidden || !$('ov').hidden || !$('load').hidden || $('deep') || h.news || h.pick?.length || h.cardPick || FOLK.due() || HB.S?.going) return false;
  // one page a visit: a second one (a corner on the day a shore opens) comes after the next map
  if (uOpen1 === h.st.maps) return false;
  const r = L.find(GOAL.fresh) || L[0], id = r.p + '.' + r.k, rest = L.filter(x => x !== r && !(GOAL.fresh(r) && x.p === r.p)).map(x => x.p + '.' + x.k);
  h.rose = rest.length ? { was: q.was, L: rest } : null;
  uOpen1 = h.st.maps;
  save(1);
  uRise(q.was, [id]);
  return true;
}
