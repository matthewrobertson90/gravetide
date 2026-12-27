// ================= the hunt on the screen: who has what, whom you go after, how far it is, and the three others when it is won. Rules: open.js (OPEN.hunt). Set out and the plan are wide.js. Styles: further.css =================
const uHunt = (() => {
  const X = {},
    face = q => `mon/${q.who}`,
    art = q => (q.k === 'item' ? itArt(q.it) : q.k === 'rig' ? uPic(uRigArt(q.r), icon('gem')) : uPic('item/cur_' + q.c)),
    rar = q => (q.k === 'item' ? q.it.r : 2),
    cap = s => String(s).replace(/^./, c => c.toUpperCase()),
    name = q => (q.k === 'item' ? GEAR.itemName(q.it) : q.k === 'rig' ? RIGS[q.r].n : `${q.n} ${GEAR.EMBER[q.c].n}s`),
    who = q => FOES[q.who].n;
  X.name = name;
  // what it is, in a word or two: where it is worn, or what kind of thing
  const kind = q => (q.k === 'item' ? GEAR.SLOT[GEAR.kind(q.it) === 'ring' ? 'ring1' : GEAR.kind(q.it)][0] + (uTslots(q.it).some(s => !uTin(s)) ? ', empty now' : '') : q.k === 'rig' ? 'Rig' : 'Embers');
  // what it would do for him, with his own cards and figures
  const does = q => {
    if (q.k === 'rig') {
      const L = h.deck.filter(c => c && RIGS[q.r].ok(CARDS[c])).map(c => CARDS[c].n);
      return `${esc(RIGS[q.r].d)} <em>Fits ${esc(uAnd(L.length > 3 ? [...L.slice(0, 2), `${L.length - 2} more`] : L))}.</em>`;
    }
    if (q.k === 'ember') return 'Embers change something you have found, for good. In Gear, touch what you wear, then Embers.';
    const c = uTchange(q.it),
      S = c.K1.s,
      L = GEAR.lines(q.it, S),
      am = c.amounts.map(a => `${a.n} ${a.a} to <b class="${a.b > a.a ? 'up' : 'dn'}">${a.b}</b>`).join(', '),
      own = (q.it.l || []).filter(k => GEAR.PATCH[k]).pop(),
      say = q.it.r > 2 ? L.slice(0, 2).join(' ') : own ? GEAR.lineText(own, S) : L[L.length - 1] || '',
      m0 = P0.might,
      m1 = Math.max(1, Math.round(GEAR.might({ ...h, gear: { ...h.gear, [c.slot]: q.it } }, c.K1) * 10) / 10);
    return `${m1 > m0 ? `<b class="hqs">Strength ${MIGHT.fmt(m0)} to ${MIGHT.fmt(m1)}.</b> ` : ''}${esc(say)}${am ? ` <em>${am}.</em>` : ''}`;
  };
  const pips = H => `<span class="hpp" role="img" aria-label="${H.n} of ${H.need}">${Array.from({ length: H.need }, (_, i) => `<i class="${i < H.n ? 'on' : ''}"></i>`).join('')}</span>`;
  X.pips = pips;
  const till = H => (H.big ? 'This time all three have a Named item.' : H.till === 1 ? 'Win this one, and next time all three have a Named item.' : `After ${H.till} hunts, all three have a Named item.`);
  X.how = H => {
    const q = H.it, left = H.need - H.n;
    return H.out ? `<b>${esc(who(q))} ${q.who === 'r_twins' ? 'are' : 'is'} out on the shore.</b> Win, and it is yours.` : `<b>Beat ${left}${H.n ? ' more' : ''} place${left > 1 ? 's' : ''}</b> and ${OPEN.huntHas(q, 'comes').replace(/^./, c => c.toLowerCase())} out to fight you for it.${q.k === 'item' && q.it.t > OPEN.sea(h) ? ` <span class="hqx">It is tier ${q.it.t}, a tier above your best chart.</span>` : ''}`;
  };
  // the three of them. in a fight's window the same buttons speak to it (data-g) and not to the town (data-a)
  const three = (H, on) =>
    `<div class="hq3 ${H.out ? 'out' : ''}">${H.L.map((q, i) => `<button class="bare hq r${rar(q)} ${i === H.on ? 'on' : ''}" ${on ? `data-g="p:hq:${i}"` : `data-a="hq" data-v="${i}"`} aria-pressed="${i === H.on}" ${H.out && i !== H.on ? 'disabled' : ''}><span class="hqa"><span class="it r${rar(q)}">${art(q)}</span><span class="hqf">${uPic(face(q))}</span></span><span class="hqt"><small>${kind(q)}</small><b>${esc(name(q))}</b><small class="hqw">${esc(who(q))}</small></span></button>`).join('')}</div><p class="hqd r${rar(H.it)}">${does(H.it)}</p>`;
  // Set out: the right side of the shore, when no place on it has been tapped
  X.out = (p, also) => {
    const H = OPEN.hunt(h);
    return `<div class="ohd2"><h2>${H.out ? `${esc(who(H.it))} ${H.it.who === 'r_twins' ? 'are' : 'is'} waiting` : 'What do you want to win?'}</h2>${pips(H)}</div><p class="hqh">${X.how(H)}</p><div class="ohw">${three(H)}<p class="hqb">${till(H)}</p>${also || ''}</div>`;
  };
  // the first sight of a shore: the three things themselves
  X.first = () => `<div class="hf3">${OPEN.hunt(h).L.map(q => `<span><span class="it r${rar(q)}">${art(q)}</span><b>${esc(name(q))}</b></span>`).join('')}</div>`;
  X.button = () => { const H = OPEN.hunt(h); return `<button class="go hd2" data-a="ohunt">Go after ${esc(uThe(who(H.it)))}</button>`; };
  acts.hq = i => { if (OPEN.huntPick(h, +i)) { sfx('card'); save(); HB.open('slip'); } };
  // ---------- while he walks: one line that is always there, with the thing itself ----------
  X.strip = R => {
    const H = OPEN.hunt(R.h), q = H.it, p = OPEN.huntUp(R);
    return `<button class="bare g-hunt ${p ? 'out' : ''}" data-g="p:hunt"><span class="it r${rar(q)}">${art(q)}</span><span class="ght"><b>${p ? `${esc(who(q))} ${q.who === 'r_twins' ? 'are' : 'is'} at ${esc(uThe(OPEN.PLACES[R.w.o.p].spots[p.at][0]))}` : esc(name(q))}</b><small>${p ? `Win, and it is yours: ${esc(name(q))}` : `${esc(who(q))} ${q.who === 'r_twins' ? 'have' : 'has'} it. ${H.need - H.n} to go`}</small></span>${p ? `<span class="hqf">${uPic(face(q))}</span>` : pips(H)}</button>`;
  };
  // the same three over the board: to change your mind, and after a win. won: what was just won
  X.sheet = (R, ask, won) => {
    const H = OPEN.hunt(R.h);
    ask.innerHTML = `<div class="g-sheet g-hs"><div class="ohd2"><h2>${won ? 'Who is next?' : H.out ? `${esc(who(H.it))} ${H.it.who === 'r_twins' ? 'are' : 'is'} waiting` : 'What do you want to win?'}</h2>${won ? '' : pips(H)}</div><p class="hqh">${X.how(H)}</p>${three(H, 1)}<p class="hqb">${till(H)}</p><div class="g-hb">${won ? '<button class="bare g-b g-big" data-g="p:home">Go home</button>' : ''}<button class="bare g-b g-big go" data-g="close">Go on</button></div></div>`;
    ask.hidden = false; X.won = won;
  };
  X.pick = (R, i, ask) => { if (OPEN.huntPick(R.h, i)) { sfx('card'); FIGHT.paint(); } X.sheet(R, ask, X.won); };
  // the moment itself: the thing, alone, and put on here if it is something to wear. Only then the next three
  X.prize = (R, ask, q) => {
    let keep = 0; const it = q.k === 'item' && R.h.bag.find(x => x.id === q.it.id), won = `${who(q)} ${q.who === 'r_twins' ? 'are' : 'is'} beaten`, to = () => document.querySelector('#fight .g-pack'),
      next = () => { if (it && !keep && R.quiet) { uTwear(it); R.kit(); FT.refit(R.S, R.K); FIGHT.hand(); } pend(); FIGHT.paint(); X.sheet(R, ask, 1); };
    (R.w.o.hz ??= []).push(it ? { k: 'item', it: { ...it } } : q.k === 'rig' ? { k: 'rig', r: q.r, n: 1 } : { k: 'ember', c: q.c, n: q.n });
    const p = it ? uPrize.item(it) : q.k === 'rig' ? { r: 2, z: 3, art: art(q), n: name(q), lines: [RIGS[q.r].d] } : { r: 2, z: 3, art: art(q), n: name(q), lines: ['Embers change something you have found, for good. In Gear, touch what you wear, then Embers.'] };
    p.kind = p.kind ? `${won}. ${p.kind}` : won;
    uPrize.show(p, { to, done: next, ...(it ? { go: 'Wear it now', alt: ['Keep it for later', () => { keep = 1; }] } : {}) });
  };
  // what the picture is told: he comes out, and it is won
  let due = null;
  X.ev = e => { due = e.out ? 'out' : e.won || due; if (!e.out && !e.won) sfx('drop1'); };
  X.rest = (R, ask) => {
    const d = due; due = null; if (!d || R.over) return;
    if (d === 'out') { const q = OPEN.hunt(R.h).it; F?.big?.(`${who(q)} ${q.who === 'r_twins' ? 'are' : 'is'} out`, '#f3b561', cap(OPEN.huntThing(q))); sfx('a_bell'); buzz('rare'); }
    else setTimeout(() => { if (C === R && R.quiet && !R.over && ask.hidden) { X.prize(R, ask, d); } }, calm() ? 200 : 700);
  };
  return X;
})();
