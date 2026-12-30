// ================= the hunt on the screen: who has what, where he is, how hard he is with the people he has left, and the three others when it is won. Rules: open.js (OPEN.hunt). Set out and the plan are wide.js. Styles: further.css =================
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
  // ---------- the same few facts everywhere: who, where, how hard now, how many with him. Every figure is asked of OPEN.hunt ----------
  const PRO = { r_twins: ['they', 'them', 'their', 'are', 'have'], r_widow: ['she', 'her', 'her', 'is', 'has'] },
    pro = q => PRO[q.who] || ['he', 'him', 'his', 'is', 'has'],
    NUM = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
    num = n => NUM[n] ?? String(n),
    lower = s => String(s).replace(/^./, c => c.toLowerCase());
  X.num = num;
  X.pro = pro;
  X.who = who;
  // how he stands to you, as the end of a sentence: "she is hard for you", "he would kill you"
  const stands = (q, S) => {
    const w = MIGHT.word(h, S),
      [s, , , is] = pro(q);
    return `${s} ${w.k === 4 ? `<em class="mw ${w.cls}">would kill you</em>` : `${is} <em class="mw ${w.cls}">${lower(w.n)}</em> for you`}`;
  };
  X.place = (H, p) => {
    const k = OPEN.huntAt(h, p);
    return k ? uThe(OPEN.PLACES[p].spots[k][0]) : '';
  };
  // where he is, who is with him, and what that makes of him now and alone. Two short sentences
  X.truth = (H, p) => {
    const q = H.it,
      [s, , his, is] = pro(q),
      at = X.place(H, p),
      a = MIGHT.word(h, H.S),
      b = MIGHT.word(h, H.S0),
      em = w => `<em class="mw ${w.cls}">${lower(w.n)}</em>`,
      alone = !H.left || a.k === b.k ? '' : a.k === 4 ? `, and ${is} ${em(b)} alone` : `, ${em(b)} alone`;
    return `<b>${esc(who(q))}</b> ${is} ${H.left ? '' : 'alone '}${at ? `at ${esc(at)}` : 'out there'}${H.left ? ` with ${num(H.left)} of ${his} people` : ''}. ${cap(stands(q, H.S))} now${alone}.`;
  };
  // the one choice there is, said until he has won somebody's thing once
  X.choice = H => {
    const [, o, his] = pro(H.it);
    return H.w || !H.left ? '' : `Go straight for ${o}, or beat other places first to draw ${his} people off.`;
  };
  // himself and whoever is still with him, as small figures. Nothing marks where one stood: it is a crowd, and it gets thinner. off: those who are leaving just now, drawn once more on their way out
  let left_ = null,
    seen_ = null;
  X.crowd = (H, off = []) => {
    const L = [...(H.with || []).slice(0, H.left).map(k => [k, 0]), ...off.map(k => [k, 1])];
    return `<span class="hcr ${L.length > 5 ? 'many' : ''}" role="img" aria-label="${esc(who(H.it))}, with ${num(H.left)}"><b>${uPic(face(H.it))}</b>${L.map(([k, x], i) => `<i class="${x ? 'off' : ''}" style="--i:${i}">${uPic('mon/' + k)}</i>`).join('')}</span>`;
  };
  // what a place does for the hunt, never more than there are people left
  X.draws = (H, n, long) => {
    const k = Math.min(n, H.left);
    if (!H.left) return '';
    if (long) return k ? `Beat it, and ${num(k)} ${k > 1 ? 'leave' : 'leaves'} ${uThe(who(H.it))}.` : `It draws nobody away from ${uThe(who(H.it))}. It is far below you.`;
    return k ? `Draws ${num(k)} away` : 'Draws nobody away';
  };
  // the three of them. in a fight's window the same buttons speak to it (data-g) and not to the town (data-a)
  const three = (H, on) =>
      `<div class="hq3">${H.L.map((q, i) => `<button class="bare hq r${rar(q)} ${i === H.on ? 'on' : ''}" ${on ? `data-g="p:hq:${i}"` : `data-a="hq" data-v="${i}"`} aria-pressed="${i === H.on}"><span class="hqa"><span class="it r${rar(q)}">${art(q)}</span><span class="hqf">${uPic(face(q))}</span></span><span class="hqt"><small>${kind(q)}</small><b>${esc(name(q))}</b><small class="hqw">${esc(who(q))}</small></span></button>`).join('')}</div><p class="hqd r${rar(H.it)}">${does(H.it)}</p>`,
    whom = (H, p) => `<div class="hwh">${X.crowd(H)}<p class="hqh">${X.truth(H, p)}${(c => (c ? ` <span class="hqc">${c}</span>` : ''))(X.choice(H))}</p></div>`;
  X.whom = whom;
  // Set out: the right side of the shore, when no other place on it has been tapped
  X.out = p => {
    const H = OPEN.hunt(h);
    return `<div class="ohd2"><h2>What do you want to win?</h2></div><div class="ohw">${three(H)}</div>${whom(H, p)}`;
  };
  // the first sight of a shore: the three things themselves, and who has them
  X.first = () => `<div class="hf3">${OPEN.hunt(h).L.map(q => `<span><span class="hqa"><span class="it r${rar(q)}">${art(q)}</span><span class="hqf">${uPic(face(q))}</span></span><b>${esc(name(q))}</b></span>`).join('')}</div>`;
  const after = H => `Go after ${esc(uThe(who(H.it)))}`;
  X.button = () => `<button class="go hd2" data-a="ohunt">${after(OPEN.hunt(h))}</button>`;
  acts.hq = i => { if (OPEN.huntPick(h, +i)) { sfx('card'); save(); HB.open('slip'); } };
  // where he stands on the map of the shore, over the place he has taken
  X.mark = (p, a, on) => {
    const H = OPEN.hunt(h),
      k = OPEN.huntAt(h, p),
      P = OPEN.PLACES[p];
    if (!k) return '';
    const [y, c] = P.at[k];
    return `<button class="bare pbt hmk ${on ? 'on' : ''}" ${a} style="left:${(((c + 0.5) / P.w) * 100).toFixed(2)}%;top:${(((y + 0.5) / P.h) * 100).toFixed(2)}%" aria-label="${esc(who(H.it))}, strength ${H.S}"><span class="hqf">${uPic(face(H.it))}</span><b class="mw ${MIGHT.word(h, H.S).cls}">${+MIGHT.fmt(H.S)}</b></button>`;
  };
  // ---------- while he walks: one line that is always there. The thing, who has it, where, how hard now, and the figures ----------
  X.strip = R => {
    const H = OPEN.hunt(R.h),
      q = H.it,
      w = MIGHT.word(h, H.S),
      at = X.place(H, R.w.o.p);
    // whoever stood here the last time this was drawn and is missing now has gone
    if (seen_ && seen_.R === R && seen_.w === H.w && H.left < seen_.L.length) left_ = { R, n: R.n, who: seen_.L.slice(H.left), t: performance.now() };
    seen_ = { R, w: H.w, L: (H.with || []).slice() };
    const off = left_ && left_.R === R && left_.n === R.n && performance.now() - left_.t < 2200 ? left_.who : [];
    return `<button class="bare g-hunt" data-g="p:hunt"><span class="it r${rar(q)}">${art(q)}</span><span class="ght"><b>${esc(who(q))}</b><small><em class="mw ${w.cls}">${w.n}</em>${at ? `, at ${esc(at)}` : ''}</small></span>${X.crowd(H, off)}</button>`;
  };
  // the same over the board: to change your mind, and after a win. won: what was just won
  X.sheet = (R, ask, won) => {
    const H = OPEN.hunt(R.h);
    ask.innerHTML = `<div class="g-sheet g-hs"><div class="ohd2"><h2>${won ? 'Who is next?' : 'What do you want to win?'}</h2></div>${three(H, 1)}${whom(H, R.w.o.p)}<div class="g-hb">${won ? '<button class="bare g-b g-big" data-g="p:home">Go home</button>' : ''}<button class="bare g-b g-big go" data-g="close">Go on</button></div></div>`;
    ask.hidden = false; X.won = won;
  };
  X.pick = (R, i, ask) => { if (OPEN.huntPick(R.h, i, R)) { sfx('card'); FIGHT.paint(); } X.sheet(R, ask, X.won); };
  // the moment itself: the thing, alone, and put on here if it is something to wear. Only then the next three
  // is what was found (w) what he hunted for (q)
  X.same = (w, q) => !!q && w.k === q.k && (w.k === 'item' ? w.it.id === q.it.id : w.k === 'rig' ? w.r === q.r : w.c === q.c && w.n === q.n);
  X.prize = (R, ask, q) => {
    let keep = 0; const it = q.k === 'item' && R.h.bag.find(x => x.id === q.it.id), won = `${who(q)} ${pro(q)[3]} beaten`, to = () => document.querySelector('#fight .g-pack'),
      next = () => { if (it && !keep && R.quiet) { uTwear(it); R.kit(); FT.refit(R.S, R.K); FIGHT.hand(); } pend(); FIGHT.paint(); X.sheet(R, ask, 1); };
    const g = R.S.got.findLast(g => X.same(g, q)); if (g) g.sh = g.hz = 1; /* held up here: neither the pack nor the end of the trip has it a second time */
    (R.w.o.hz ??= []).push(it ? { k: 'item', it: { ...it } } : q.k === 'rig' ? { k: 'rig', r: q.r, n: 1 } : { k: 'ember', c: q.c, n: q.n });
    const p = q.k === 'item' ? uPrize.item(it || q.it) : q.k === 'rig' ? { r: 2, z: 3, art: art(q), n: name(q), lines: [RIGS[q.r].d] } : { r: 2, z: 3, art: art(q), n: name(q), lines: ['Embers change something you have found, for good. In Gear, touch what you wear, then Embers.'] };
    p.kind = p.kind ? `${won}. ${p.kind}` : won;
    uPrize.show(p, { to, done: next, ...(it ? { go: 'Wear it now', alt: ['Keep it for later', () => { keep = 1; }] } : {}) });
  };
  // ---------- what happens on the board: some of them leave him, he is met, he is beaten ----------
  let due = null;
  X.ev = e => {
    if (e.won) due = e.won;
    else if (e.gone) {
      const q = OPEN.hunt(h).it;
      sfx('drop1');
      if (!e.left) F?.big?.(`${cap(who(q))} ${pro(q)[3]} alone`, '#f3b561', '', 0);
    }
  };
  // said in the line under the board until he does something else
  X.told = R => {
    if (!left_ || left_.R !== R || left_.n !== R.n) return '';
    const H = OPEN.hunt(R.h),
      q = H.it,
      [, o] = pro(q),
      n = left_.who.length;
    return `<b class="ok">${cap(num(n))} ${n > 1 ? 'leave' : 'leaves'} ${esc(uThe(who(q)))}.</b> ${H.left ? `${cap(num(H.left))} ${H.left > 1 ? 'are' : 'is'} still with ${o}` : `Nobody is with ${o} any more`}, and ${stands(q, H.S)} now.`;
  };
  // he wakes: his name, and what he has on him
  X.met = (R, e) => {
    const H = OPEN.hunt(R.h);
    return H && R.w.packs[e.pk]?.kind === 6 ? `${cap(who(H.it))}, with ${OPEN.huntThing(H.it)}` : '';
  };
  X.rest = (R, ask) => {
    const d = due;
    due = null;
    if (!d || R.over) return;
    // it waits for whatever is open just then, or for a fight he has walked into, and is never dropped
    const show = () => {
      if (C !== R || R.over) return;
      if (!R.quiet || !ask.hidden || !$('ov').hidden || uPack.up() || uPrize.up()) return void setTimeout(show, 250);
      X.prize(R, ask, d);
    };
    setTimeout(show, calm() ? 200 : 700);
  };
  return X;
})();
