// ================= open shores on the screen (10.0): what stands under the board while nobody is awake, the plan, the way out and home. Rules: open.js. The fight itself is c.js =================
const uShr = (() => {
  const X = {}, q = (s, r = document) => r.querySelector(s), low = n => String(n).replace(/^The /, 'the '), up = s => String(s).replace(/^./, c => c.toUpperCase()), nt = e => `${e.n ? `<b>${esc(e.n)}.</b> ` : ''}${esc(e.s)}${/[.\u201d]$/.test(e.s) ? '' : '.'}`;
  const O = R => R.w.o, open = R => !!R.map.open, unsafe = R => R.S.got.slice(O(R).bank).filter(g => g.k !== 'salt').length;
  const COL = { amber: '#f3b561' }, seaOf = R => O(R).sea, sunkSay = (p, k) => (s => (s ? s + '.' : ''))(OPEN.shutSay(h, p, k));
  // ---------- what c.js asks for ----------
  X.note = L => L.slice(-2).map(e => `<b class="${e.way ? 'wrn g-nt' : 'ok'}">${nt(e)}</b>`).join(' '); X.callable = R => open(R) && !R.quiet ? OPEN.canCall(R) : null;
  // under the strip: what has just happened, what he would lose, and on the first trips the choice and how to walk. Nothing here sends him anywhere
  const safeSay = (R, n) => { const g = R.S.got.slice(O(R).bank).filter(g => g.k !== 'salt'), l = OPEN.nearLand(R); const one = n === 1 && !/[^s]s$/.test(OPEN.the1(g[0])); return `${n === 1 ? uCap1(OPEN.the1(g[0])) : `${n} things in your pack`} ${one ? 'is' : 'are'} yours for good at ${l ? `the next landing, ${uThe(l.n)}` : 'a landing'}. Fall before that and ${one ? 'it is' : 'they are'} lost.`; };
  X.say = (R, L, bare) => {
    const strip = bare ? '' : uHunt.strip(R),
      gone = uHunt.told(R),
      n = unsafe(R),
      new_ = (R.h.open.trips || 0) < 2 && !OPEN.hunt(R.h).w;
    /* what they have done to the hunt first, and then the rest in brief: two lines are all there is */
    if (gone) L = L.slice(-1).flatMap(e => (e.b == null ? [e] : e.b ? [{ n: e.n, s: e.b }] : []));
    if (gone || L.length) return `${strip}<p class="do">${[gone, ...L.slice(-2).map(nt)].filter(Boolean).join(' ')}</p>`;
    const t = n ? safeSay(R, n) : new_ && !O(R).fights ? `${uHunt.choice(OPEN.hunt(R.h))} Tap a square to walk.` : new_ ? 'A fight won gives back a little life, a landing all of it.' : '';
    return strip + (t ? `<p class="do">${t.trim()}</p>` : '');
  };
  const pw = n => `<button class="bare g-kwb" data-a="kw" data-v="power">Strength ${n}</button>`;
  // where he has said he is going, by tapping a row or the plan (w.o.to). Reached, beaten or gone it is nothing again, and nobody chooses the next for him
  const dest = (X.dest = R => {
    const o = O(R),
      t = o.to && spots(R).find(s => s.id === o.to || (o.to === 'hunt' && s.p?.kind === 6)),
      me = R.S.me,
      there = t && Math.max(Math.abs(t.y - me.y), Math.abs(t.c - me.c)) < (t.land || t.chest || t.bell || t.stair ? 2 : 1);
    if (o.to && (!t || there || t.used || (t.p && !t.p.mem.length) || !OPEN.dist(R.w, [me.y, me.c]).has(t.y * R.w.w + t.c))) o.to = null;
    return o.to ? { ...t, k: t.p ? 'pack' : t.land ? 'land' : 'way' } : null;
  });
  // who sleeps between you and there, worked out once for each state
  let AC = {}; const across = (R, y, c) => { if (AC.R !== R || AC.n !== R.n || AC.S !== R.S) AC = { R, n: R.n, S: R.S }; const k = y + ',' + c; return k in AC ? AC[k] : (AC[k] = R.quiet ? OPEN.across(R, y, c) : null); }, past = (R, y, c) => { const p = across(R, y, c); return p ? low(p.n) : ''; };
  // he set out for a place and somebody else woke: the picture says so under their name, and the words under the board on the first turn
  const walk = (R, y, c, n) => { const was = R.S.ev.length, aim = R.w.packs.find(p => p.y === y && p.c === c && p.mem.length)?.i, did = OPEN.walk(R, y, c, 1), e = R.S.ev.slice(was).find(e => e.t === 'wake'); if (did && e && n && !R.S.ev.slice(was).some(e => e.t === 'wake' && e.pk === aim)) { const p = R.w.packs[e.pk]; e.n ||= up(p.n); e.way = `In your way to ${low(n)}`; R.S.ev.push({ t: 'note', way: 1, n: up(p.n), s: `They stood in your way to ${low(n)}` }); } return did; };
  // who or what is on a square: whoever is there to be met before a place that has been emptied under him
  const spotAt = (R, y, c) => spots(R).filter(s => s.y === y && s.c === c).sort((a, b) => !!b.p?.mem.length - !!a.p?.mem.length)[0];
  const named = (R, y, c) => spotAt(R, y, c)?.n || OPEN.targets(R, 9).find(t => t.y === y && t.c === c)?.n;
  // the big button carries on to where he said. With nothing said it opens the plan: it never picks a place, and it is not lit
  X.end = (R, all) => {
    all ||= innerWidth > 480 && !$('fight').classList.contains('g-short'); // a narrow button has no room for who sleeps on the way: the rows and the plan say it
    const t = dest(R);
    if (!t) return OPEN.targets(R, 9).length ? ['', 'The plan', all ? 'Choose your way' : ''] : ['go', 'Go home', 'Nobody is left here for you now'];
    return ['go', t.k === 'land' ? 'To the landing' : 'Walk on', `${uCap1(uThe(t.n))}${t.p ? ` ${t.p.S}` : ''}${all && past(R, t.y, t.c) ? `, past ${past(R, t.y, t.c)}` : ''}`];
  };
  X.go = R => {
    const t = dest(R);
    if (t) return FIGHT.act(R => walk(R, t.y, t.c, t.n) || OPEN.call(R));
    if (!OPEN.targets(R, 9).length) return FIGHT.act(R => OPEN.home(R));
    X.press(R, 'plan');
  };
  X.marks = R => open(R) ? unsafe(R) ? `<button class="bare g-uns" data-g="pack">${unsafe(R)}<i> thing${unsafe(R) > 1 ? 's' : ''} lost if you fall</i><em> at risk</em></button>` : '' : R.way.pw.length > 1 && innerWidth < 900 ? `<button class="bare g-pw g-pwn" data-g="p:pows" aria-label="Your ${R.way.pw.length} powers">${uPic('skill/' + RULES[R.way.pw.at(-1)].art, '')}<b class="k-num">${R.way.pw.length}</b></button>` : R.way.pw.map(k => `<button class="bare g-pw" data-g="p:pow" data-v="${k}" aria-label="${esc(RULES[k].n)}">${uPic('skill/' + RULES[k].art, '')}</button>`).join('');
  X.floor = R => { if (open(R)) { const T = R.S.quiet ? 0 : Math.max(0, ...FT.awake(R.S).map(e => R.w.packs[e.pk]?.S || 0)); return R.S.quiet ? '' : `${T ? `${pw(T)}, t` : 'T'}urn ${R.S.turn}`; } return `${pw(R.map.tier)}${R.S.quiet ? '' : `, turn ${R.S.turn}`}`; };
  // names over what lies in view: the strength and the word over whoever sleeps, and what opens what is under water
  X.names = R => { const S = R.S, p = O(R).p, o = []; for (const q of R.w.packs) if (S.ps[q.i] === 1 && q.mem.length) { const m = q.mem.reduce((a, b) => b.y < a.y ? b : a); if (FT.on(S, m.y, m.c)) o.push({ y: m.y, c: m.c, s: [q.n, `${q.S}, ${MIGHT.word(R.h, q.S).n}`] }); } for (const t of R.w.things) if ((t.k === 'sunk' || t.k === 'stair_shut' || t.k === 'stair') && FT.on(S, t.y, t.c)) o.push({ y: t.y, c: t.c, s: t.k === 'stair' ? [t.n] : [t.n, sunkSay(p, t.id)] }); return o; };
  X.wet = (R, y, c) => { const t = R.w.things.find(t => (t.k === 'sunk' || t.k === 'stair_shut') && Math.abs(t.y - y) <= 1 && Math.abs(t.c - c) <= 1); if (!t) return ''; return `<b>${esc(t.n)}${t.S ? ` ${t.S}` : ''}.</b> ${sunkSay(O(R).p, t.id)}`; };
  // after everything has been played out
  X.rest = R => { if (open(R)) uHunt.rest(R, q('#fight .g-ask')); if (R.ask) setTimeout(() => uAsk(R), R.way.won && !$('deep') && !calm() ? 1100 : 0); };
  // ---------- the panel in place of the cards ----------
  X.panel = (R, el) => {
    const S = R.S, b = OPEN.bell(R), row = (k, n, s, cl = '') => `<button class="bare g-b g-row ${cl}" data-g="p:${k}"><b>${n}</b><small>${s}</small></button>`, L = [];
    if (b?.near) { if (b.take) L.push(row('take', 'Take what it holds', ['', 'some salt', 'salt and gear for your hired hand', 'its best'][b.n], 'on')); if (b.ring) L.push(row('ring', b.n ? 'Ring it again' : 'Ring the bell', `${b.come} or more come from every side`, b.take ? '' : 'on')); }
    { const a = OPEN.PLACES[O(R).p].at.stair; if (a && OPEN.dry(R.h, O(R).p, 'stair') && Math.abs(S.me.y - a[0]) <= 1 && Math.abs(S.me.c - a[1]) <= 2) L.push(row('down', 'Go down the street', 'You go home first, and keep everything', 'on')); }
    // straight to him is always the first of them. The others: the landing if he needs it, then places that draw somebody away
    const H = OPEN.hunt(R.h),
      all = OPEN.targets(R, 99),
      on = O(R).to,
      him = all.find(t => t.id === 'hunt'),
      did = t => (t.k === 'pack' && t.id !== 'hunt' ? OPEN.worth(R.h, O(R).p, R.w.packs.find(p => p.key === t.id)) : 0),
      // where he would only get by waking somebody else comes after what he can walk to, what does nothing for the hunt after what does, and where the hunted one himself lies across the way comes last
      stop = t => { const p = across(R, t.y, t.c); return !p ? 0 : p.kind === 6 ? 3 : 1; },
      rest = all.filter(t => t !== him).map(t => ({ ...t, a: stop(t), w: H.left ? +!did(t) : 0, l: +!(t.k === 'land' && t.v < 0) })).sort((a, b) => a.l - b.l || (a.a > 2) - (b.a > 2) || a.w - b.w || a.a - b.a || a.v - b.v),
      say = t => {
        const p = t.k === 'pack' && R.w.packs.find(p => (t.id === 'hunt' ? p.kind === 6 : p.key === t.id));
        if (!p) return esc(t.s);
        const w = MIGHT.word(R.h, t === him ? H.S : p.S),
          d = t === him ? (H.left ? `${H.left}\u00a0with\u00a0${uHunt.pro(H.it)[1]}` : 'Alone') : uHunt.draws(H, did(t));
        return `<em class="mw ${w.cls}">${w.n}</em>${d ? `. ${d}` : ''}`;
      },
      num = t => (t === him ? +MIGHT.fmt(H.S) : t.k === 'pack' ? R.w.packs.find(p => p.key === t.id).S : ''),
      put = t => { const q = past(R, t.y, t.c); L.push(row(`t:${t.y},${t.c}`, `${esc(up(t.n))} <i class="g-rs">${num(t)}</i>`, `${say(t)}${q ? `${/[a-z>]$/.test(say(t)) ? '.' : ''} <i class="g-past">Past ${esc(q)}</i>` : ''}`, `${t === him ? 'goal' : ''} ${on && on === t.id ? 'sel' : ''}`)); };
    if (him && L.length < 3) put(him);
    for (const t of rest) if (L.length < 3 && !(b?.near && t.k !== 'pack')) put(t);
    uHtml(el, `<button class="bare g-plan" data-g="p:plan" aria-label="Plan of ${esc(R.map.n)}"><canvas></canvas></button><div class="g-rows">${L.join('')}</div>`); paint(q('canvas', el), R, el.clientWidth > el.clientHeight * 1.2 ? (el.clientHeight - 8) / R.w.h : Math.min((el.clientWidth - 12) / R.w.w, el.clientHeight * .52 / R.w.h));
  };
  // the whole place from above: who sleeps where, lanterns, chests, you, and the window
  function paint(cv, R, s, pick, large) {
    s = Math.max(2.4, s); const S = R.S, w = R.w, d = Math.min(3, devicePixelRatio || 1), x = cv.getContext('2d'); cv.width = Math.round(w.w * s * d); cv.height = Math.round(w.h * s * d); cv.style.width = w.w * s + 'px'; cv.style.height = w.h * s + 'px'; cv._s = s; x.setTransform(d, 0, 0, d, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(uSeaMap(O(R).p, seaOf(R), seaOf(R), uGates(O(R).p, R.h)).cv, 0, 0, w.w * s, w.h * s);
    const lit = OPEN.state(R.h).lit[O(R).p], dot = (y, c, r, f, st, lw = 1.2) => { x.beginPath(); x.arc((c + .5) * s, (y + .5) * s, r, 0, 7); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } }; x.lineJoin = 'round';
    const k = Math.max(2.2, s * .42); for (const p of w.packs) if (p.kind !== 6 && p.mem.length && S.ps[p.i] < 2 && p.key !== 'bell' && (!large || p.kind === 4)) dot(p.y, p.c, p.kind === 3 ? k * 1.35 : k, p.kind === 3 ? '#5a1510' : p.kind === 4 ? '#b9a7ff' : WC[MIGHT.word(R.h, p.S).k], '#05090b', 1);
    for (const t of w.things) { if (t.k === 'chest' && !t.used) { x.fillStyle = COL.amber; x.fillRect((t.c + .5) * s - k * .8, (t.y + .5) * s - k * .6, k * 1.6, k * 1.2); } if (t.k === 'land') { const on = lit.includes(t.id), l = OPEN.lamp(R, t.id); dot(t.y, t.c, k * 2, on && l ? '#ff9a3640' : null); dot(t.y, t.c, k * .95, on ? l ? '#ffcf7a' : '#8a6a3c' : '#05090b', '#ffcf7a', 1.3); } } 
    { const H = OPEN.huntUp(R); if (H && !large) { const im = ART.get('mon/' + OPEN.hunt(R.h).it.who), r = Math.max(8, k * 3); dot(H.y, H.c, r, '#0c1a1d'); if (im) { const a = im.width / im.height, w = r * 3.1, X0 = (H.c + .5) * s, Y0 = (H.y + .5) * s; x.save(); x.beginPath(); x.arc(X0, Y0, r, 0, 7); x.clip(); x.drawImage(im, X0 - w * a / 2, Y0 - r * 1.05, w * a, w); x.restore(); } dot(H.y, H.c, r, null, COL.amber, 1.8); } } if (pick) dot(pick[0], pick[1], k * 2.6, null, '#fff', 1.6); x.lineWidth = 1; x.strokeStyle = '#eee3cd99'; x.strokeRect(S.col * s + .5, S.top * s + .5, FT.cols(S) * s - 1, S.w.rows * s - 1); dot(S.me.y, S.me.c, k * 1.1, '#fff', '#05090b', 1.5);
  }
  // ---------- the large plan: tap a place, read it, go there ----------
  const WC = ['#8f9a97', '#8fd3cb', '#eee3cd', '#f3b561', '#ff7d63'];
  let sel = null; const spots = R => { const P = OPEN.PLACES[O(R).p], w = R.w, o = [], lit = OPEN.state(R.h).lit[P.id]; for (const p of w.packs) if (p.key !== 'bell' && (p.kind < 4 || p.mem.length && R.S.ps[p.i] < 2)) o.push({ id: p.key, y: p.y, c: p.c, n: p.n, p }); for (const t of w.things) { if (t.k === 'land') o.push({ id: t.id, y: t.y, c: t.c, n: t.n, land: 1, lit: lit.includes(t.id) }); if (t.k === 'chest') o.push({ id: t.id, y: t.y, c: t.c, n: 'A chest', chest: 1, used: t.used }); } if (P.bell) { const [y, c] = P.at.N; o.push({ id: 'N', y: y + 1, c, n: 'The bell', bell: 1 }); } if (P.stair) o.push({ id: 'stair', y: P.at.stair[0], c: P.at.stair[1], n: 'The way down', stair: 1 }); return o; };
  function big(R, ask) {
    const o = O(R),
      P = OPEN.PLACES[o.p],
      H = OPEN.hunt(R.h),
      at = OPEN.huntAt(R.h, o.p),
      him = OPEN.huntUp(R),
      L = spots(R),
      v = L.find(s => s.id === (him && at === sel ? him.key : sel)),
      n = (k, a) => `${k - a} more fight${k - a === 1 ? '' : 's'}`,
      m = R.h.open.ms,
      two = (g, s) => `<button class="bare g-b g-big go" data-g="p:${g}">${s}</button>`,
      go = v && two(`t:${v.y},${v.c}`, 'Walk there');
    // nothing tapped yet: how he stands, both ways to go about it, and the mission as a thing to know, not to do
    let b = him ? `<button class="bare g-b g-big" data-g="p:t:${him.y},${him.c}">Straight for ${esc(uThe(him.n))}</button>` : '',
      t = `<h2>${esc(R.map.n)}</h2>${uHunt.whom(H, o.p)}<p class="g-tp">Tap a place to see who is there.</p>${m && OPEN.MISSIONS[m.id].p === o.p && OPEN.stepText(R.h) ? `<p class="g-ms"><small>${esc(OPEN.MISSIONS[m.id].n)}, for ${esc(OPEN.MISSIONS[m.id].who)}</small>${esc(OPEN.stepText(R.h))}</p>` : ''}`;
    if (v?.p?.kind === 6) {
      t = `<h2>${esc(uHunt.who(H.it))} ${+MIGHT.fmt(H.S)}</h2>${uHunt.whom(H, o.p)}`;
      b = go;
    } else if (v?.p) {
      const p = v.p,
        on = p.mem.length && R.S.ps[p.i] < 2,
        met = OPEN.met(R.h, o.p, p.key),
        z = !met && p.kind < 4 && OPEN.prize(o.p, p.key, R.h),
        d = on && !p.wade ? uHunt.draws(H, OPEN.worth(R.h, o.p, p), 1) : '',
        c = OPEN.canCall(R);
      t = `<h2>${esc(v.n)} ${p.S}</h2><p>${on ? `${uMw(p.S)}. ${p.kind === 3 ? `${esc(FOES[P.boss.id].n)} and ${uHunt.num(p.mem.length - 1)} guards` : `${uCap1(uHunt.num(p.mem.length))} asleep`}.${p.wade ? ' They will wade off when they see you.' : ''}` : `Empty. They are back after ${n(o.back[p.key] || 0, o.fights)}.`}</p>${d ? `<p class="g-dw">${esc(d)}</p>` : ''}${on && p.bears ? `<p>One of them carries ${{ item: p.mem.find(m => m.carry?.k === 'item')?.carry.it.h ? 'gear for your hired hand' : 'gear for you', ember: 'an ember', chart: 'a chart' }[p.bears]}.</p>` : ''}${z ? `<p>The first time, it gives ${esc(z.n)}.</p>` : ''}${on && met && !OPEN.pay(R.h, p.S) ? '<p>It pays nothing now. You are far past it.</p>' : ''}${met ? `<p>${esc(OPEN.line(o.p, p.key))}</p>` : ''}`;
      b = go + (c && c.p === p && R.quiet ? `<button class="bare g-b g-big" data-g="p:call">Call them<small>${c.n} come to you</small></button>` : '');
    }
    if (v?.land) {
      t = `<h2>${esc(v.n)}</h2><p>${v.lit ? (OPEN.lamp(R, v.id) ? 'Its lantern is lit. It mends you, fills your flasks, and what you carry is safe from there on.' : `Its lantern is lit again after ${n(o.lamp[v.id], o.fights)}. What you carry is safe from there on.`) : 'A lantern you have not reached yet. Reach it once, and you can travel to it.'}</p>`;
      b = v.lit ? two(`jump:${v.id}`, 'Travel there') : go;
    }
    if (v?.chest) {
      t = `<h2>A chest</h2><p>${v.used ? `Empty. The sea fills it again after ${n(o.back['c' + v.id] || 0, o.fights)}.` : 'Nobody has opened it yet.'}</p>`;
      b = v.used ? '' : go;
    }
    if (v?.bell) {
      const q = o.bell;
      t = `<h2>The bell</h2><p>${q.n ? 'What it holds is still there.' : q.back > o.fights ? `It can be rung again after ${n(q.back, o.fights)}.` : 'Ring it and they come from every side. Up to three times, and each time it holds more.'}</p>`;
      b = go;
    }
    if (v?.stair) {
      t = '<h2>The way down</h2><p>A street goes down under the mud, with its lamps lit.</p>';
      b = go;
    }
    // under water: what it is, and what brings it up
    {
      const k = v?.p ? v.p.key : v?.id;
      if (v && ((v.p && v.p.kind < 4) || v.bell || v.stair) && !OPEN.dry(R.h, o.p, k)) {
        t = `<h2>${esc(v.n)}${v.stair ? '' : ` ${OPEN.S(o.p, k)}`}</h2><p class="lso"><i></i>${sunkSay(o.p, k)}</p>`;
        b = '';
      }
    }
    if (v && /p:t:/.test(b) && past(R, v.y, v.c)) t += `<p class="g-past">You meet ${esc(past(R, v.y, v.c))} on the way there.</p>`;
    if (!R.quiet) b = '<p>You can travel when the fight is over.</p>';
    ask.innerHTML = `<div class="g-sheet g-plans"><div class="g-map"><canvas></canvas>${spotsBut(o.p, him ? at : '', v?.id)}${him ? uHunt.mark(o.p, `data-g="p:at:${at}"`, v?.p?.kind === 6) : ''}</div><div class="g-maptx">${t}<div class="g-mapb">${b}<button class="bare g-b g-big" data-g="close">Close</button></div></div></div>`;
    ask.hidden = false;
    const cv = q('canvas', ask),
      wide = innerWidth > 560;
    paint(cv, R, Math.min((wide ? Math.min(innerWidth, 900) * 0.5 : innerWidth - 70) / R.w.w, (innerHeight - (wide ? 90 : v ? 330 : 440)) / R.w.h), v && !v.p && !v.bell && [v.y, v.c], 1);
    cv.onclick = e => {
      const r = cv.getBoundingClientRect(),
        y = (e.clientY - r.top) / cv._s - 0.5,
        c = (e.clientX - r.left) / cv._s - 0.5,
        k = spots(R).map(s => [Math.hypot(s.y - y, s.c - c), s]).sort((a, b) => a[0] - b[0])[0];
      sel = k && k[0] < 4 ? k[1].id : null;
      sfx('ui');
      big(R, ask);
    };
  }
  // the numbers on a shore (ladder.js), without the one he is standing on: his face is there
  const spotsBut = (p, k, on) => uSpots(p, { tap: 1, on }).split('<button').filter(s => !k || !s.includes(`data-g="p:at:${k}"`)).join('<button');
  // ---------- buttons ----------
  X.press = (R, k, b) => {
    const ask = q('#fight .g-ask'), v = k.split(':'); if (v[0] === 'pows') { sfx('open'); ask.innerHTML = `<div class="g-sheet g-pws"><h2>Your powers</h2>${R.way.pw.map(k => `<p>${uPic('skill/' + RULES[k].art, '')}<span><b>${esc(RULES[k].n)}</b> ${esc(DOWN.say(k))}</span></p>`).join('')}<button class="bare g-b g-big go" data-g="close">Back</button></div>`; ask.hidden = false; return; } if (v[0] === 'pow') return toast(`${RULES[b.dataset.v].n}. ${DOWN.say(b.dataset.v)}`, 3600); if (v[0] === 'hunt') { sfx('open'); return uHunt.sheet(R, ask); } if (v[0] === 'hq') return uHunt.pick(R, +v[1], ask); if (v[0] === 'at') { sel = v[1]; sfx('ui'); return big(R, ask); } if (v[0] === 'down') { X.town('atlas'); return acts.down(); } if (v[0] === 'plan') { sel = null; sfx('open'); return big(R, ask); } ask.hidden = true;
    if (v[0] === 't') { const [y, c] = v[1].split(',').map(Number), t = spotAt(R, y, c) || OPEN.targets(R, 99).find(t => t.y === y && t.c === c); O(R).to = t?.p?.kind === 6 ? 'hunt' : t?.id ?? null; return FIGHT.act(R => walk(R, y, c, named(R, y, c))); } if (v[0] === 'jump') return FIGHT.act(R => OPEN.jump(R, v[1])); if (v[0] === 'call') return FIGHT.act(R => OPEN.call(R)); if (v[0] === 'ring') { sfx('a_bell'); return FIGHT.act(R => OPEN.ring(R)); } if (v[0] === 'take') return FIGHT.act(R => OPEN.takeBell(R));
    if (v[0] === 'home') return FIGHT.act(R => OPEN.home(R)); if (v[0] === 'town') return X.town(v[1]); if (v[0] === 'quit') { DOWN.giveUp(R); return FIGHT.over(0); }
  };
  // the menu button: where you may go from here, and what leaving costs
  X.menu = (R, ask) => {
    const n = unsafeN(R), b = (g, t, s = '', cl = '') => `<button class="bare g-b g-big ${cl}" data-g="${g}">${t}${s ? `<small>${s}</small>` : ''}</button>`; if (!open(R)) ask.innerHTML = `<div class="g-sheet"><h2>${esc(R.map.n)}</h2><p>${R.way.bag.length ? `Give up now and the bag is lost, with ${R.way.bag.length} in it.` : 'Your deepest floor stays yours whatever happens.'} You can also close the game. The fight waits as it is.</p>${b('close', 'Go on', '', 'go')}${b('p:quit', 'Give up')}</div>`;
    else ask.innerHTML = `<div class="g-sheet"><h2>${esc(R.map.n)}</h2><p>${R.quiet ? 'Look after your things in town and come back to this square, or go home for good. Going home keeps everything.' : `Leave a fight and the trip is over, the same as falling.${n ? ` You lose the ${n} ${n === 1 ? 'thing' : 'things'} you have not taken to a landing.` : ''}`}</p>${b('close', 'Go on', '', 'go')}${R.quiet ? b('p:plan', 'Plan') + b('p:town:gear', 'To town for a while', 'gear, skills, tree') + b('p:home', 'Go home', 'ends the trip') : b('leave', 'Leave the fight', 'ends the trip')}</div>`; ask.hidden = false;
  }; const unsafeN = R => open(R) ? unsafe(R) : 0;
  // to town and back: the trip is written down as it stands, and taken up again with whatever you wear then
  X.town = t => { if (!C || !C.quiet) return; OPEN.bank(C); pend(); C = null; FIGHT.away(); F?.stop?.(); $('fight').hidden = true; changed(); tab = t; town(t); save(1); };
  X.back = () => { if (!h?.pending) return; mapGo(h.pending.map, uOutArt(h.pending.map), h.pending); };
  // the line under the header in town, while a trip waits
  X.bar = () => { let b = $('uback'); const on = !!(h?.pending && !C), n = on && h.pending.map.open ? OPEN.PLACES[h.pending.map.open].n : 'the fight'; document.body.classList.toggle('upback', on); if (!b) { b = document.createElement('button'); b.id = 'uback'; b.className = 'bare'; b.dataset.a = 'uback'; $('town').append(b); } b.hidden = !on; if (on) b.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>Back to ${esc(low(n))}</b><small>To the square you left</small></span>`; };
  // something else is begun while a trip waits: he goes home first, and keeps everything
  X.homeFirst = () => { const p = h?.pending; if (!p?.map?.open) return; const R = new Run(h, p.map, p); if (!R.quiet) return; OPEN.home(R); settle(h, R); changed(); toast(`You are home from ${low(R.map.n)}`); };
  // ---------- set out: a chart, a shore, or the way down (harbour.js) ----------
  // the shore from above, one place chosen, everything about it said, and one button. to: where he means to go first
  X.shut = () => !h || !OPEN.opens(h) || uShutT('shore'); X.to = null;
  // nothing on the shore has been tapped, or he himself: then the screen is about whom you go after
  const hunting = () => {
      const p = OPEN.state(h).p;
      return (!OPEN.all(p)[X.to] && !(X.to === 'stair' && OPEN.PLACES[p].stair)) || X.to === OPEN.huntAt(h, p);
    },
    chosen = () => X.to;
  // one place, read: how strong, how that is for him, what it does for the hunt, and what is there the first time if there is anything
  const spotOut = (p, k) => {
    const P = OPEN.PLACES[p],
      [n, kd, S] = k === 'stair' ? ['The way down', 0, 0] : OPEN.all(p)[k],
      dry = OPEN.dry(h, p, k),
      met = OPEN.met(h, p, k),
      z = !met && OPEN.prize(p, k, h),
      y = S && OPEN.pay(h, S),
      H = OPEN.hunt(h),
      d = S && dry && k !== 'N' ? uHunt.draws(H, OPEN.worth(h, p, { key: k, kind: kd }), 1) : '';
    return `<button class="bare obk" data-a="shrat" data-v="hunt"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(uHunt.who(H.it))}</button>${uWikiB('spot', `${p}.${k}`, n)}<h2>${esc(n)}${S ? ` <em>${S}</em>` : ''}</h2>${kd === 3 ? `<p class="lwho">${esc(FOES[P.boss.id].n)}</p>` : ''}${S ? `<p class="osw">${uMw(S)}</p>` : ''}${dry ? '' : `<p class="lso"><i></i>${sunkSay(p, k)}</p>`}${d ? `<p class="odr">${esc(d)}</p>` : ''}${z ? `<p class="opz">The first time, it gives <b>${esc(z.n)}</b>.</p>` : ''}${met ? `<p class="oln">${esc(OPEN.line(p, k))}</p>${y === 1 ? '' : `<p>${y ? 'It pays a third of what it did.' : 'It pays nothing now. You are far past it.'}</p>`}` : k === 'stair' && dry ? '<p>A street goes down under the mud, with its lamps lit.</p>' : ''}`;
  };
  X.out = () => {
    const s = OPEN.state(h);
    if (!OPEN.opens(h, s.p)) s.p = 'marsh';
    const p = s.p,
      P = OPEN.PLACES[p],
      L = OPEN.list(h),
      hu = hunting(),
      k = chosen(),
      at = OPEN.huntAt(h, p);
    setTimeout(() => {
      const c = q('.osm canvas');
      if (!c) return;
      const a = OPEN.sea(h),
        M2 = uSeaMap(p, a, a, uGates(p));
      c.width = M2.W;
      c.height = M2.H;
      c.getContext('2d').drawImage(M2.cv, 0, 0);
      if (!M2.tex)
        setTimeout(() => {
          const c = q('.osm canvas');
          if (c && OPEN.state(h).p === p) c.getContext('2d').drawImage(uSeaMap(p, a, a, uGates(p)).cv, 0, 0);
        }, 900);
    }, 0);
    return `<div class="oslip">${L.length > 1 ? `<div class="wsh">${L.map(k => `<button class="n ${k === p ? 'on' : ''}" data-a="oshore" data-v="${k}">${esc(OPEN.PLACES[k].n)}</button>`).join('')}</div>` : `<h1>${esc(P.n)}</h1>`}<div class="osg ${hu ? 'hun' : ''}"><div class="osm" style="aspect-ratio:${P.w}/${P.h};--ar:${P.w / P.h}"><canvas></canvas>${spotsBut(p, at, hu ? null : k)}${uHunt.mark(p, 'data-a="shrat" data-v="hunt"', hu)}</div><div class="ost">${hu ? uHunt.out(p) : spotOut(p, k)}</div></div></div>`;
  };
  // the lit button under it
  X.button = () => {
    if (hunting()) return uHunt.button();
    const p = OPEN.state(h).p,
      k = chosen(),
      f = GOAL.chartFor(h, OPEN.need(p, k));
    if (OPEN.dry(h, p, k)) return `<button class="go hd2" data-a="${k === 'stair' ? 'down' : 'oset'}" data-v="${k}">${k === 'stair' ? 'Go down' : `Go to ${esc(uThe(OPEN.all(p)[k][0]))}`}</button>`;
    return f.c && OPEN.sea(h) < OPEN.need(p, k) ? `<button class="go hd2" data-a="lrch" data-v="${f.c.id}">Take ${esc(ATL[f.c.cid].n)}<small>tier ${f.c.t}</small></button>` : '<button class="go hd2" data-a="hbgo" data-v="sea">Open the sea chart</button>';
  };
  acts.shrat = k => { if (C) return; X.to = k; sfx('tab'); HB.open('slip'); }; acts.oshore = p => { OPEN.state(h).p = p; X.to = null; sfx('tab'); save(); HB.open('slip'); };
  acts.uback = () => X.back();
  acts.oset = () => X.set(); acts.ohunt = () => X.set(1); X.set = hu => { const k = hu ? null : chosen(), p = OPEN.state(h).p, w = h.pending; if (w?.map?.open === p) { w.w.o.to = k; X.to = null; return X.back(); } X.homeFirst(); const M = OPEN.go(h, p); M.to = k; X.to = null; save(1); sfx('slam'); buzz('rare'); mapGo(M); };
  return X;
})();
