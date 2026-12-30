// ---------- Skills, Gear and the hired hand: who you are, as things you can pick up. No figure here is worked out by hand: everything comes from GEAR.kit and FT ----------
var vTree = () => {}; // tree.js draws it
const uSame = f => {
    const y = uScr().scrollTop;
    f();
    uScr().scrollTop = y;
  },
  uPl = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`,
  uNo = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || n,
  uJoinN = L => (L.length < 2 ? L[0] || '' : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`);
const uFacts = P => {
    const K = P || P0.K;
    return { life: Math.round(K.s.life), strike: Math.round(K.s.strike), guard: Math.round(K.s.guard), craft: Math.round(K.s.craft) };
  },
  U_AMS = ['life', 'strike', 'guard', 'craft'];
const uRx =
  (K = P0.K) =>
  (k, n) =>
    k ? (k === 'life' ? Math.round((n * K.s.life) / T10.life) : Math.max(1, Math.round((n * K.s[k]) / 10))) : n; // the figure a rule has for somebody with these amounts, for ruleText
const uRule = (k, K) => ruleText(k, uRx(K)),
  uHome = () => {
    save();
    town();
  };
// words with their figures in bold. was: the same words as they were a moment ago, so that a figure can climb to what it is now
const uBare2 = w => +w.replace(/[^\d]/g, ''),
  uIsN = w => /^\(?\d+[.,:;)]*$/.test(w);
function uTx(t, was) {
  const A = was == null ? null : was.split(' '),
    B = t.split(' '),
    same = A && A.length === B.length;
  return B.map((w, i) =>
    !uIsN(w)
      ? esc(w)
      : same && A[i] !== w && uIsN(A[i])
        ? `<b class="tk ${uBare2(w) > uBare2(A[i]) ? 'up' : 'dn'}" data-to="${uBare2(w)}" data-was="${uBare2(A[i])}">${uBare2(w)}</b>${esc(w.replace(/[\d(]/g, ''))}`
        : `<b>${esc(w)}</b>`
  ).join(' ');
}
const uTick = root => {
  const L = root?.querySelectorAll('[data-was]') || [];
  for (const e of L) uCount(e, +e.dataset.to, +e.dataset.was, 650, v => String(Math.round(v)));
  return L.length;
};
// two lines of words side by side: what goes is marked in the first, what comes in the second
function uDiff(a, b) {
  const A = a.split(' '),
    B = b.split(' '),
    n = A.length,
    m = B.length,
    T = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const x = [],
    y = [];
  let i = 0,
    j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) {
      x.push(esc(A[i++]));
      y.push(esc(B[j++]));
    } else if (j < m && (i >= n || T[i][j + 1] >= T[i + 1][j]) && !(i < n && uIsN(A[i]) && uIsN(B[j]))) y.push(`<b class="nw">${esc(B[j++])}</b>`);
    else if (i < n && j < m && uIsN(A[i]) && uIsN(B[j])) {
      const up = uBare2(B[j]) >= uBare2(A[i]);
      x.push(`<b>${esc(A[i++])}</b>`);
      y.push(`<b class="${up ? 'up' : 'dn'}">${esc(B[j++])}</b>`);
    } else x.push(`<i>${esc(A[i++])}</i>`);
  }
  return [x.join(' '), y.join(' ')];
}
const uDiff2 = (a, b, ca, cb) => {
  const [x, y] = uDiff(a, b),
    c = (v, w) => (ca === cb ? '' : `<em class="${w && cb > ca ? 'dn' : w ? 'up' : ''}">${v ? uPl(v, 'breath', 'breath') : 'No breath'}. </em>`);
  return `<div class="two"><p class="o"><small>Now</small>${c(ca)}${x}</p><p class="n"><small>Then</small>${c(cb, 1)}${y}</p></div>`;
};

// ================= SKILLS: your deck, laid out =================
const U_TY = { hit: 'Hits', guard: 'Guards', move: 'Moves', set: 'Sets up' };
// what a worn thing has done to a card: [{ it, d }]. The card's own name is left out of the sentence
const uCut = (d, id) => {
  const n = CARDS[id].n;
  return d.startsWith(n + ' ') ? d.slice(n.length + 1) : d.charAt(0).toLowerCase() + d.slice(1);
};
function uMarks(id, G = h.gear) {
  const o = [];
  for (const s in G) {
    const it = G[s];
    if (!it) continue;
    for (const l of it.l || []) if (GEAR.PATCH[l]?.card === id) o.push({ it, l, d: uCut(GEAR.lineText(l, P0?.K.s), id) });
    for (const u of GEAR.uOf(it)) {
      const N = GEAR.NAMED[u];
      if (N?.p?.[id]) o.push({ it, d: uCut(N.d, id) });
    }
  }
  if (G === h.gear) for (const q of P0?.K.wk || []) if (q.at && (WORKS[q.w]?.all || q.cd.includes(id))) o.push({ it: null, w: q.w, n: uWard(q.w).n, d: GEAR.worksText(q.w, q.at) });
  if (id === 'count' && P0?.K.r.keep) {
    const it = Object.values(G).find(i => i && GEAR.rulesOf(i).keep);
    o.push({ it, n: it ? '' : RULES.keep.n, d: 'hits everyone next to you.' });
  }
  return o;
}
// a line can be overruled by another: then it says so. Asked of the kit, with the line and without it
const uDead = (m, id, sl) => {
  if (!m.it || !m.l) return false;
  const s = sl || uTworn(m.it);
  if (!s) return false;
  const q = K => {
    const c = { ...K.cards[id] };
    if (c.aim === 'self') delete c.rng;
    delete c.tx;
    return JSON.stringify(c) + uCardSay(K, id);
  };
  return q(sl ? uKit(sl, m.it) : P0.K) === q(uKit(s, { ...m.it, l: m.it.l.filter(l => l !== m.l) }));
};
// the cards that are really dealt: those chosen, and what the game put in a place left empty
const uDeckIds = () => Object.keys(P0.K.cards),
  uCopies = id => P0.K.deck.filter(k => k === id).length,
  uRigsOn = id => (h.rigs[id] || []).slice(0, GEAR.rigPlaces(h.lvl));
const uRigUse = k => Object.keys(h.rigs).filter(c => (h.rigs[c] || []).includes(k)),
  uRigFree = k => (h.rigbag[k] || 0) - uRigUse(k).length;
const uSet = (id, rigs, x = {}) => GEAR.kit({ ...h, ...x, rigs: { ...h.rigs, [id]: rigs } }); // the kit as it would be with these rigs on that card
// everything a card says: its own words, then what each rig on it adds
const uSayAll = (K, id, L) =>
  [
    uCardSay(K, id),
    ...(L || [])
      .filter(k => k && RIGS[k].ok(CARDS[id]))
      .filter(k => !/^(rime|shove)$/.test(k))
      .map(k => RIGS[k].d)
  ].join(' ');
const uCost = c => `<span class="kco c${Math.min(c.cost, 3)}" aria-label="${uPl(c.cost, 'breath', 'breath')}">${c.cost}</span>`;
const uBrass = (k, cl = '') => `<span class="brz ${cl}" title="${RIGS[k].n}">${uPic(uRigArt(k), icon('gem'))}</span>`;
let U_SEEN = null; // what each card said the last time you looked at the deck
function uKard(id, i, was) {
  const c = P0.K.cards[id],
    own = h.deck.includes(id),
    A = uMarks(id),
    M = A.filter(m => !m.w),
    W = A.filter(m => m.w) /* the places that lift it: their signs beside its name */,
    R = uRigsOn(id).filter(Boolean),
    pl = GEAR.rigPlaces(h.lvl),
    t = uCardSay(P0.K, id);
  return `<button class="kd bare t-${c.ty} ${own ? '' : 'auto'}" data-a="cardo" data-v="${i}" data-id="${id}" data-g="card${i}" aria-label="${esc(`${c.n}, ${uPl(c.cost, 'breath', 'breath')}. ${t}${W.length ? ` ${uJoinN(W.map(m => m.n))} ${W.length > 1 ? 'work' : 'works'}.` : ''}`)}"><span class="kart">${uPic(uCardArt(id), icon('cards'))}</span>${uCost(c)}<span class="kdx">${own ? '&times;' + uCopies(id) : ''}</span><span class="kdb"><b class="kdn">${esc(c.n)}${W.map(m => uSign(m.w, 1)).join('')}</b><span class="kdt">${uTx(t, was)}</span>${M.length ? `<span class="kmk">${M.map(m => `<span>${m.it ? itArt(m.it) : icon('star')}<em>${esc(m.n || GEAR.itemName(m.it))}</em></span>`).join('')}</span>` : ''}${own ? '' : '<span class="kmk new"><em>New place. Tap to choose a card.</em></span>'}</span>${pl ? `<span class="krg n${pl}">${Array.from({ length: pl }, (_, j) => (R[j] ? uBrass(R[j]) : '<span class="brz e"></span>')).join('')}</span>` : ''}</button>`;
}
// ---------- what works together: read off the cards, stones and things you wear. Nothing is guessed ----------
const U_WK = {
    guard: 'Guard',
    might: 'Might',
    burn: 'Burn',
    poison: 'Poison',
    bleed: 'Bleed',
    chill: 'Chill',
    shock: 'Shock',
    exposed: 'Exposed',
    weak: 'Weakened',
    shove: 'Shoves',
    behind: 'From behind'
  },
  U_WRX = {
    guard: /Guard/,
    might: /Might/,
    burn: /[Bb]urn/,
    poison: /Poison/,
    bleed: /[Bb]leed/,
    chill: /Chill|[Ff]rozen/,
    shock: /Shock/,
    exposed: /Exposed/,
    weak: /Weaken/,
    shove: /shove|drag/,
    behind: /behind|its back/
  };
function uWorks(K = P0.K) {
  const W = {},
    put = (w, k, x) => {
      if (U_WK[w]) {
        const q = (W[w] ??= { a: [], b: [] })[k];
        if (!q.some(y => y.n === x.n)) q.push(x);
      }
    };
  for (const id in K.cards) {
    const c = K.cards[id],
      x = { n: c.n, id };
    for (const w in c.fx || {}) put(w, 'a', x);
    if (c.fire) put('burn', 'a', x);
    if (c.push || c.pull || c.brk) put('shove', 'a', x);
    if (c.guard || c.guardHit) put('guard', 'a', x);
    if (c.mightPer) put('might', 'a', x);
    if (c.face || c.blink) put('behind', 'a', x);
    if (c.backFx) put('bleed', 'a', x);
    for (const w of [c.dbl, c.need, c.by, c.guardPer?.k, c.guardOf, c.clear]) if (w) put(w, 'b', x);
    if (c.backX || c.drawIf === 'back' || c.backFx) put('behind', 'b', x);
    if (c.guard && K.r.loud) put('might', 'b', { n: RULES.loud.n || 'Heard for Miles', r: 'loud' });
  }
  for (const k in K.r) {
    const R = RULES[k];
    if (!R) continue;
    const nm = R.n || (/^w_/.test(k) ? null : { i_open: 'Ready', i_rage: 'Loud' }[k]),
      x = { n: nm || 'A line on your gear', r: k };
    if (R.f) {
      for (const w in U_WRX) if (U_WRX[w].test(R.d)) put(w, 'b', x);
      continue;
    }
    const [on, w] = R.on.split(':');
    if (w) put(w, 'b', x);
    if (R.if) put(R.if, 'b', x);
    if (R.per) put(R.per, 'b', x);
    if (on === 'shove' || on === 'bump') put('shove', 'b', x);
    if (on === 'guard' || on === 'block') put('guard', 'b', x);
    if (on === 'back' || on === 'behindwalk') put('behind', 'b', x);
    for (const [q] of R.do) put({ tmight: 'might' }[q] || q, 'a', x);
  }
  const o = [];
  for (const w in W) {
    const { a, b } = W[w],
      u = b.filter(x => !(a.length === 1 && a[0].n === x.n));
    if (u.length) o.push({ w, n: U_WK[w], a, b: u, miss: !a.length && !['behind', 'guard'].includes(w) });
  }
  return o.filter(q => q.a.length || q.miss).sort((p, q) => !!p.miss - !!q.miss || q.b.length + q.a.length - p.b.length - p.a.length);
}
const uWkSay = q =>
  q.miss
    ? `<b class="dn">${q.n}</b><span>${uJoinN(q.b.map(x => esc(x.n)))} ${q.b.length > 1 ? 'want' : 'wants'} it, and nothing you have leaves it.</span>`
    : `<b>${q.n}</b><span>From ${uJoinN(q.a.map(x => esc(x.n)))}. Used by ${uJoinN(q.b.map(x => esc(x.n)))}.</span>`;
// ---------- places that work again (WORKS in fight_data.js): the great stone, the stones beside it and the cards that go with it, as they are on the tree and in the hand ----------
const uLow = s => String(s).replace(/^./, c => c.toLowerCase()),
  uWard = w => WARDS.find(q => q.id === w) || CROSS.find(q => q.id === w), // a place of the tree, or a crossing between two
  uNode = (k, on) => `<img src="assets/ui/node_${k}${on ? '_on' : ''}.webp" alt="" draggable="false">`,
  uIsX = w => CROSS.some(q => q.id === w),
  uSign = (w, on) => `<i class="wsg ${on ? 'on' : ''} ${uIsX(w) ? 'x' : ''}">${uNode(uIsX(w) ? 'socket' : 'key', on)}<svg viewBox="0 0 64 64" aria-hidden="true">${UT.mark(w)}</svg></i>`;
// those worth telling of: what works, then what is nearest to it
const uPlaces = (K = P0.K) =>
  K.wk
    .filter(q => q.at || q.g || q.st > 1)
    .sort((a, b) => b.at - a.at || !!b.g - !!a.g || b.st + b.cd.length - a.st - a.cd.length);
// how far it is: what he has of what the next step asks for, a crossing with cards of both kinds. And which cards those are
const uPlaceHas = q => {
  const [st, cd] = q.need,
    i = Math.min(1, q.at),
    c = q.cd.map(k => esc(CARDS[k].n));
  if (q.at > 1) return `${c.length ? `Your cards for it: ${uJoinN(c)}.` : ''}`;
  return `${q.g ? '' : `Its ${q.cross ? '' : 'great '}stone is not yours. `}${i ? 'To work in full: ' : ''}${Math.min(q.st, st[i])} of ${st[i]} stones, ${Math.min(q.cd.length, cd[i])} of ${cd[i]} cards${q.cross && q.cd.length ? (q.both ? ', of both kinds' : `, but none that ${GEAR.asksFor(q)}`) : ''}.${c.length ? ` Your cards for it: ${uJoinN(c)}.` : ''}`;
};
const uPlaceDoes = q => GEAR.worksText(q.w, Math.max(1, q.at)) + (q.at === 1 ? ` In full, ${GEAR.worksText(q.w, 2, 1)}.` : '');
const uPlaceSay = q => {
  const [st, cd] = q.need,
    i = Math.min(1, q.at),
    a = Math.max(0, st[i] - q.st),
    n = Math.max(0, cd[i] - q.cd.length),
    b = Math.max(q.cross && !q.both ? 1 : 0, n),
    L = [q.g ? '' : q.cross ? 'its own stone' : 'its great stone', a ? uPl(a, 'more stone') : '', b ? `${uPl(b, 'more card')}${q.cross && !q.both && q.cd.length ? `${b > 1 ? ', one of them' : ''} for ${uLow(uWard([uWard(q.w).a, uWard(q.w).b].find(w => !q.kinds.includes(w))).n)}` : ''}` : ''].filter(Boolean),
    say = GEAR.worksText(q.w, Math.max(1, q.at));
  if (q.at > 1) return say;
  return q.at ? `${say} <span class="nx1">${uCap1(uJoinN(L))} to go, then ${GEAR.worksText(q.w, 2, 1)}.</span>` : `<span class="nx1">${uCap1(uJoinN(L))} to go.</span> ${say}`;
};
const uPlaceRow = q => {
  const [st, cd] = q.need,
    pip = (n, max, f) => Array.from({ length: Math.max(max, n) }, (_, i) => f(i, i < n)).join('');
  return `<div class="plc at${q.at}" role="group" aria-label="${esc(`${uWard(q.w).n}. ${q.st} of ${st[1]} stones, ${q.cd.length} of ${cd[1]} cards`)}"><button class="bare plg" data-a="toplace" data-v="${q.w}" aria-label="See it on the tree">${uSign(q.w, q.g)}</button><div class="plb"><h3>${uWard(q.w).n}${q.at ? `<em>${q.at > 1 ? 'works in full' : 'works again'}</em>` : ''}</h3><div class="pip"><span class="pst">${pip(q.st, st[1], (i, on) => `<i class="${i === st[0] ? 'gap' : ''}">${uNode('notable', on)}</i>`)}</span><span class="pcd">${pip(q.cd.length, cd[1], (i, on) => `<i class="${on ? 'on' : ''} ${i === cd[0] ? 'gap' : ''}">${on ? uPic(uCardArt(q.cd[i]), icon('cards')) : ''}</i>`)}</span></div><p>${uPlaceSay(q)}</p></div></div>`;
};
acts.toplace = w => {
  shut();
  town('tree');
  acts.node(UT.great(w));
};
// the first time a place works, and the first time it works in full, it is held up like a great stone. After that a line is enough: trying things out should not be stopped
let uWkWas = null;
function uWorksTell() {
  const now = Object.fromEntries(P0.K.wk.map(q => [q.w, q.at])),
    was = uWkWas?.h === h ? uWkWas.at : null;
  uWkWas = { h, at: now };
  if (!was || C) return;
  const up = P0.K.wk.filter(q => q.at > (was[q.w] || 0)),
    dn = Object.keys(was).filter(w => was[w] > (now[w] || 0));
  if (!up.length) return dn.length ? toast(`${uWard(dn[0]).n} ${now[dn[0]] ? 'no longer works in full' : 'has stopped'}`) : 0;
  const told = ((h.ui ??= {}).wk ??= {}),
    q = up[0],
    first = (told[q.w] || 0) < q.at,
    say = () => {
      if (C || uWkWas?.h !== h) return;
      if (uPrize.up() || UT.busy()) return setTimeout(say, 300);
      if (!first) return toast(`${uWard(q.w).n} ${q.at > 1 ? 'works in full' : 'works again'}`);
      uPrize.show({ r: 2, z: 4, cl: 'stn', art: uSign(q.w, 1), kind: q.at > 1 ? 'Works in full' : 'Works again', n: uWard(q.w).n, lines: [GEAR.worksText(q.w, q.at)], more: `Changes ${uJoinN((WORKS[q.w]?.all ? uDeckIds() : q.cd).slice(0, 4).map(k => CARDS[k].n))}` }, { go: 'Good', done: () => tab === 'skills' && !$('town').hidden && town() });
    };
  for (const x of up) told[x.w] = Math.max(told[x.w] || 0, x.at);
  setTimeout(say, 350);
}

// ---------- builds: kept to go back to, and a company to try one on. Nothing here costs anything ----------
let bdS = null; // { t: the tier to practise at, ask: which one is about to go }
const uBuildSay = b => {
    const K = (() => {
      const x = JSON.parse(JSON.stringify({ ...h, pending: null, log: [], builds: [b] }));
      const r = wearBuild(x, 0);
      return { K: GEAR.kit(x), r, m: Math.max(1, GEAR.might(x)) };
    })(),
      W = K.K.wk.filter(q => q.at);
    return { ...K, say: W.length ? uJoinN(W.map(q => uWard(q.w).n)) : 'No place works yet', sign: W.length ? W.slice(0, 2).map(q => uSign(q.w, 1)).join('') : uSign(uWard(GEAR.TREE[b.tree[0]].w).id, 0) };
  };
acts.bldk = () => {
  bdS = { t: Math.max(1, Math.min(16, h.maxTier, Math.round(P0.might))), ask: null };
  uBuilds();
};
function uBuilds() {
  const L = h.builds,
    on = L.findIndex((b, i) => wornBuild(h, i)),
    top = Math.min(16, h.maxTier),
    n = Object.keys(h.wins).length,
    all = [...WARDS, ...CROSS],
    wk = P0.K.wk.filter(q => q.at),
    fresh = wk.filter(q => !h.wins[q.w]),
    n0 = wk.length ? uWard(wk[0].w).n : 'Build';
  sheet(
    `<h2>Builds</h2><p class="dim">Keep the one you have, change anything you like, and put it back on when you want it. It costs nothing.</p>
  <div class="bls">${L.map((b, i) => {
    const q = uBuildSay(b);
    return `<div class="blr ${i === on ? 'cur' : ''}"><span class="bsg">${q.sign}</span><span class="sp"><b>${esc(b.n)}</b><small>${esc(q.say)}. Strength ${MIGHT.fmt(q.m)}${q.r.gone ? `. ${uPl(q.r.gone, 'thing')} gone` : ''}</small></span>${bdS.ask === i ? `<button data-a="bldrop" data-v="${i}">Forget it</button><button data-a="blask" data-v="">Keep it</button>` : `<button class="bare blx" data-a="blask" data-v="${i}" aria-label="Forget ${esc(b.n)}">&times;</button>${i === on ? '<em>On now</em>' : `<button data-a="blwear" data-v="${i}">Put it on</button>`}`}</div>`;
  }).join('')}${L.length < KEEPS && !L.some((b, i) => wornBuild(h, i, 1)) ? `<div class="blr new"><span class="bsg">${wk.length ? uSign(wk[0].w, 1) : uSign(uWard(GEAR.TREE[h.tree[0]].w).id, 0)}</span><span class="sp"><b>What you have on now</b><small>${wk.length ? uJoinN(wk.map(q => uWard(q.w).n)) : 'No place works yet'}. ${L.some(b => b.n === n0) ? `Not the one you kept as ${esc(n0)}. It will be called ${esc(uBuildN())}` : 'Not kept yet'}</small></span><button data-a="blkeep">Keep it</button></div>` : ''}</div>
  <section class="prc"><h3>Try it out</h3><p>One company, with you as you are now. Nothing is won and nothing is lost.</p><div class="row"><button class="bare prs" data-a="prt" data-v="-1" ${bdS.t <= 1 ? 'disabled' : ''} aria-label="A tier lower">&minus;</button><span class="prv">Tier <b class="k-num">${bdS.t}</b></span><button class="bare prs" data-a="prt" data-v="1" ${bdS.t >= top ? 'disabled' : ''} aria-label="A tier higher">+</button><button class="go sp" data-a="prgo">Practise</button></div></section>${(q => (q ? `<section class="prc"><h3>Your last fall</h3><p>${esc(q.n)}, tier ${q.t}.</p>${uTips(q.a, 'sm')}</section>` : ''))(HINTS.last(h))}
  <section class="fwn"><h3>Won with <b class="k-num">${n}</b> of ${all.length} places</h3><p>The first map you win with a place or a crossing working pays ${FIRSTWITH.graft} Graft Embers and a rig. Once for each.${fresh.length ? ` <b>${uCap1(uJoinN(fresh.map(q => uLow(uWard(q.w).n))))} ${fresh.length > 1 ? 'are' : 'is'} next.</b>` : ''}</p><div class="fws">${Object.keys(CLASSW).sort((a, b) => (b === h.cls) - (a === h.cls)).flatMap(c => [...CLASSW[c].map(uWard), ...CROSS.filter(x => x.cls === c)]).map(w => `<button class="bare ${h.wins[w.id] ? 'won' : ''} ${fresh.some(q => q.w === w.id) ? 'nxt' : ''}" data-a="toplace" data-v="${w.id}" aria-label="${esc(w.n)}${h.wins[w.id] ? ', won with' : ''}" title="${esc(w.n)}">${uSign(w.id, h.wins[w.id])}</button>`).join('')}</div></section>`,
    'wks1 blds'
  );
}
// the name what he wears now would be kept under: no two alike
const uBuildN = () => {
  const wk = P0.K.wk.filter(q => q.at)[0],
    n0 = wk ? uWard(wk.w).n : 'Build';
  let n = n0;
  for (let i = 2; h.builds.some(b => b.n === n); i++) n = `${n0} ${i}`;
  return n;
};
acts.blkeep = () => {
  const r = keepBuild(h, uBuildN());
  if (!r.ok) return toast(r.why);
  sfx('place');
  save();
  uSame(uBuilds);
};
acts.blask = i => {
  bdS.ask = i === '' ? null : +i;
  uSame(uBuilds);
};
acts.bldrop = i => {
  dropBuild(h, +i);
  bdS.ask = null;
  save();
  uSame(uBuilds);
};
acts.blwear = i => {
  const n = h.builds[+i]?.n,
    r = wearBuild(h, +i);
  if (!r.ok) return toast(r.why);
  sfx('equip');
  buzz('place');
  changed();
  save();
  town();
  uSame(uBuilds);
  toast(`${n} is on${r.gone ? `. ${uPl(r.gone, 'thing')} from it ${r.gone > 1 ? 'are' : 'is'} gone` : r.spare ? `. ${uPl(r.spare, 'point')} to spend` : ''}`);
};
acts.prt = d => {
  bdS.t = clamp(bdS.t + +d, 1, Math.min(16, h.maxTier));
  uSame(uBuilds);
};
acts.prgo = () => {
  if (h.pending) return toast('Finish the map you are on first');
  mapGo(practice(h, bdS.t));
};
// a practice company is over. Never settled: nothing of it reaches the character
function uPracticeEnd(run) {
  const won = run.over === 'won',
    S = run.S,
    life = Math.round((Math.max(0, S.me.hp) / S.me.max) * 100),
    t = run.map.tier;
  C = null;
  h.pending = null;
  save(1);
  music('town');
  if (typeof uCoachHide === 'function') uCoachHide();
  bdS = { t, ask: null };
  F?.stop?.();
  town('skills');
  sheet(
    `<h2>${won ? 'They are down' : run.map.left ? 'You stopped' : 'They had you'}</h2><p class="dim">Practice, tier ${t}. Nothing was lost.</p>${won || run.map.left ? '' : uTips(uTipsOf(run, 1).map(w => [w.s, w.go, w.t]))}<div class="prr"><span><b class="k-num">${S.turns + S.turn}</b>${S.turns + S.turn === 1 ? 'turn' : 'turns'}</span><span><b class="k-num">${S.kills}</b>beaten</span><span><b class="k-num">${life}%</b>life left</span></div><div class="row"><button data-a="bldk">Builds</button><button data-a="shut">Change something</button><button class="go sp" data-a="prgo">Again</button></div>`,
    'wks1 blds'
  );
}
// a page that goes on below the menu says so, until its end is in view
const U_MORE1 = `<div class="more1" aria-hidden="true" hidden>More below${U_CHEV}</div>`,
  uMoreCue = e => {
    const c = e?.parentElement.querySelector('.more1');
    if (!c) return;
    const f = () => {
      c.hidden = e.scrollHeight - e.clientHeight - e.scrollTop < 5;
    };
    e.addEventListener('scroll', f, { passive: true });
    new ResizeObserver((_, R) => {
      if (!e.isConnected) return R.disconnect();
      f();
    }).observe(e);
    f();
  };
function vSkills() {
  const spare = GEAR.cardsOf(h.cls, h.lvl, h).filter(k => !h.deck.includes(k)),
    pl = GEAR.places(h.lvl),
    ids = uDeckIds(),
    was = U_SEEN?.h === h ? U_SEEN.t : null,
    pr = GEAR.rigPlaces(h.lvl),
    box = Object.keys(h.rigbag).reduce((a, k) => a + Math.max(0, uRigFree(k)), 0),
    W = uWorks(),
    PL = uPlaces(),
    each = new Set(ids.map(uCopies)),
    say =
      each.size > 1
        ? 'The first two have three copies each, the others two.'
        : `${[...each][0] > 2 ? 'Three' : 'Two'} copies of each. ${ids.length < 5 ? 'With more kinds it is two.' : ''}`;
  scr(`<div class="skp"><header class="ph1"><div class="sp"><h2>Your deck</h2><p>${P0.K.deck.length} cards. ${spare.length && ids.length >= pl ? `You also know <b class="know1">${spare.length > 2 ? uPl(spare.length, 'other card') : uJoinN(spare.map(k => CARDS[k].n))}</b>. Tap a card to change it.` : say}</p></div>${W.length || PL.length ? `<button class="wkh" data-a="works" data-v="${W[0]?.w || ''}">Works together</button>` : ''}${h.lvl >= 5 ? '<button data-a="bldk" data-g="builds">Builds</button>' : ''}${pr ? `<button data-a="rigbox" data-g="rigbox">Rigs <b class="k-num ${uRigRoom() ? 'hot1' : ''}">${box}</b></button>` : ''}</header>
  <div class="kds">${ids
    .slice(0, pl)
    .map((id, i) => uKard(id, i, was?.[id]))
    .join('')}${[4, 9]
    .filter(l => l > h.lvl)
    .map((l, i) => `<div class="kd shut2" aria-label="Closed until level ${l}"><span>${['A fifth card', 'A sixth card'][l > 4 ? 1 : 0]}</span><b>Level ${l}</b></div>`)
    .join('')}</div>
  ${PL.length ? `<section class="plcs">${PL.slice(0, 2).map(uPlaceRow).join('')}</section>` : ''}
  ${
    W.length
      ? `<section class="wks"><h3>What works together</h3><div class="wkl">${W.map(q => `<div class="wk ${q.miss ? 'miss' : ''}">${uWkSay(q)}</div>`).join('')}</div><div class="wkc">${W.slice(
          0,
          5
        )
          .map(q => `<button class="bare" data-a="works" data-v="${q.w}">${q.n}</button>`)
          .join('')}</div></section>`
      : ''
  }</div>${U_MORE1}`);
  {
    const s = $('main').querySelector('.skp'),
      over = s.scrollHeight - s.clientHeight;
    if (innerWidth > 599 && over > 0 && over < 40) for (const c of ['sn1', 'sn2']) if (s.scrollHeight > s.clientHeight) s.classList.add(c);
  }
  uMoreCue($('main').querySelector('.skp'));
  if (uTick($('main'))) sfx('boon');
  U_SEEN = { h, t: Object.fromEntries(ids.map(id => [id, uCardSay(P0.K, id)])) };
}
acts.works = w =>
  sheet(
    `<h2>What works together</h2><p class="dim">Read off your cards, your stones and what you wear.</p>${uPlaces().map(uPlaceRow).join('')}<div class="wkl big">${uWorks()
      .map(q => `<div class="wk ${q.w === w ? 'cur' : ''} ${q.miss ? 'miss' : ''}">${uWkSay(q)}</div>`)
      .join('')}</div>`,
    'wks1'
  );

// ---------- one card: its rigs, or another card in its place ----------
let cS = null; // { i: place, t: 'rigs' | 'swap', p: rig place, k: the rig looked at, c: the card looked at }
acts.cardo = i => {
  const id = uDeckIds()[+i],
    free = Object.keys(h.rigbag).some(k => uRigFree(k) > 0 && uRigFits(id, k)),
    pl = GEAR.rigPlaces(h.lvl),
    L = uRigsOn(id);
  cS = {
    i: +i,
    t: h.deck.includes(id) && pl && (L.filter(Boolean).length ? 1 : free) ? 'rigs' : 'swap',
    p: Math.min(pl - 1, Math.max(0, L.filter(Boolean).length)),
    k: null,
    c: null
  };
  uCardSheet();
};
const uRigFits = (id, k) => RIGS[k].ok(CARDS[id]),
  uFit3 = L => L.filter(Boolean);
// the rigs a card would have with rig k in place p. null takes it out
const uWithRig = (id, p, k) => {
  const L = uFit3(uRigsOn(id)).filter(q => q !== k),
    at = Math.min(p, L.length);
  if (k == null) {
    const M = uFit3(uRigsOn(id));
    M.splice(p, 1);
    return M;
  }
  if (uFit3(uRigsOn(id)).includes(k)) return uFit3(uRigsOn(id));
  L.splice(at, p < L.length ? 1 : 0, k);
  return L.slice(0, GEAR.rigPlaces(h.lvl));
};
function uCardSheet(note) {
  const id = uDeckIds()[cS.i],
    c = P0.K.cards[id],
    L = uFit3(uRigsOn(id)),
    pl = GEAR.rigPlaces(h.lvl),
    M = uMarks(id),
    rigs = cS.t === 'rigs';
  if (!c) return shut();
  const wells = [0, 1, 2]
    .map(p =>
      p >= pl
        ? `<span class="rgw lk"><span class="brz e"></span><small>Level ${[5, 20, 34][p]}</small></span>`
        : `<button class="rgw bare ${rigs && cS.p === p ? 'cur' : ''}" data-a="crigp" data-v="${p}" aria-label="Rig place ${p + 1}${L[p] ? ', ' + RIGS[L[p]].n : ', empty'}">${L[p] ? uBrass(L[p]) : '<span class="brz e"><i>+</i></span>'}<small>${L[p] ? RIGS[L[p]].n : 'Empty'}</small></button>`
    )
    .slice(0, pl > 1 ? 3 : pl ? 2 : 1)
    .join('');
  sheet(
    `<div class="cxh">${uWikiB('card', id, c.n)}<div class="kd face1 t-${c.ty}"><span class="kart">${uPic(uCardArt(id), icon('cards'))}</span>${uCost(c)}</div><div class="cxt"><h2>${esc(c.n)}</h2><p class="cxk">${U_TY[c.ty] || ''}. ${c.cost ? uPl(c.cost, 'breath', 'breath') : 'Costs nothing'}. ${uPl(uCopies(id), 'copy', 'copies')}.</p><p class="cxw">${uKwN(uCardSay(P0.K, id))}</p>${L.map(k => `<p class="cxr">${uBrass(k, 'sm')}<span><b>${RIGS[k].n}.</b> ${RIGS[k].d}</span></p>`).join('')}${M.map(m => `<p class="cxr it2">${m.it ? `<span class="mk1">${itArt(m.it)}</span>` : `<span class="mk1">${icon('star')}</span>`}<span><b>${esc(m.n || GEAR.itemName(m.it))}:</b> ${esc(m.d)}${uDead(m, id) ? ' <i class="dn">Something else overrules this.</i>' : ''}</span></p>`).join('')}</div></div>
  ${pl ? `<div class="k-tabs cxtb"><button data-a="ctab" data-v="rigs" aria-pressed="${rigs}">Rigs</button><button data-a="ctab" data-v="swap" aria-pressed="${!rigs}">Another card</button></div>` : ''}${rigs ? uRigTab(id, wells, pl) : uSwapTab(id)}${uCardFoot(id, rigs, L)}`,
    'cdx'
  );
  if (note && uTick($('sheet'))) sfx('boon');
  if (note !== 1 && (cS.k || cS.c)) $('sheet').querySelector('.rwx.cur')?.scrollIntoView({ block: 'center' });
}
// what the thing you are looking at would do stands in its row. The button that does it stands at the foot, wherever the row is
const uCardFoot = (id, rigs, L) => {
  const k = rigs ? cS.k : cS.c,
    here = L[cS.p];
  if (!k) return '';
  if (!rigs)
    return `<div class="foot cft"><button class="go" data-a="cswap" data-v="${k}">Play ${esc(CARDS[k].n)}${h.deck.includes(id) ? `<small>Instead of ${esc(CARDS[id].n)}</small>` : ''}</button></div>`;
  const off = [here ? `${RIGS[here].n} comes out` : '', uRigFree(k) > 0 ? '' : `It comes off ${CARDS[uRigUse(k)[0]].n}`].filter(Boolean).join('. ');
  return `<div class="foot cft"><button class="go" data-a="rigin" data-v="${k}">Put in ${RIGS[k].n}${off ? `<small>${esc(off)}</small>` : ''}</button></div>`;
};
const uKwN = t => uKw(esc(t).replace(/(^|[\s(])(\d+)(?=[\s.,:;)]|$)/g, '$1<b>$2</b>'));
function uRigTab(id, wells, pl) {
  if (!pl) return `<p class="say0">Rigs open at level 5. A rig changes how one card lands: its reach, its shape or its order.</p>`;
  const on = uFit3(uRigsOn(id)),
    here = on[cS.p],
    own = Object.keys(RIGS).filter(k => h.rigbag[k] > 0),
    L = own.filter(k => uRigFits(id, k) && k !== here).sort((a, b) => (uRigFree(b) > 0) - (uRigFree(a) > 0)),
    not = own.filter(k => !uRigFits(id, k));
  const row = k => {
    const cur = cS.k === k,
      U = uRigUse(k),
      f = uRigFree(k) > 0,
      has = on.includes(k);
    let more = '';
    if (cur) {
      const R2 = uWithRig(id, cS.p, k),
        K2 = uSet(id, R2),
        a = uSayAll(P0.K, id, on),
        b = uSayAll(K2, id, R2);
      more = `<div class="rwm">${uDiff2(a, b, P0.K.cards[id].cost, K2.cards[id].cost)}${uWikiT('rig', k, `More about ${RIGS[k].n}`)}</div>`;
    }
    return `<div class="rwx ${cur ? 'cur' : ''} ${has ? 'dis' : ''}"><button class="bare" data-a="rigk" data-v="${k}" ${has ? 'disabled' : ''} aria-expanded="${cur}">${uBrass(k)}<span class="sp"><b>${RIGS[k].n}</b><span>${RIGS[k].d}</span></span><small>${has ? 'On this card' : f ? 'Free' : `On ${esc(CARDS[U[0]].n)}`}</small></button>${more}</div>`;
  };
  return `<div class="rgws">${wells}${here ? `<button data-a="rigout">Take out<small>${RIGS[here].n}</small></button>` : ''}</div>${L.length ? `<div class="rwl2">${L.map(row).join('')}</div>` : `<p class="say0">${own.length ? 'None of your other rigs fits this card.' : 'You have no rigs yet. After every third map you win you choose one.'}</p>`}${not.length ? `<p class="dim nofit">Will not fit this card: ${uJoinN(not.map(k => RIGS[k].n))}.</p>` : ''}`;
}
// what a card would say in this place. Rigs that fit come along with the place
const uSwapK = (id, to) => {
  const D = uDeckIds().slice(),
    i = D.indexOf(id);
  D[i] = to;
  const R = uFit3(uRigsOn(id)).filter(k => uRigFits(to, k)),
    q = { ...h.rigs };
  delete q[id];
  q[to] = R;
  return { D, R, q, K: GEAR.kit({ ...h, deck: D, rigs: q }) };
};
function uSwapTab(id) {
  const can = GEAR.cardsOf(h.cls, h.lvl, h),
    all = GEAR.cardsOf(h.cls, 99),
    D = uDeckIds(),
    row = k => {
      const open = can.includes(k),
        c = CARDS[k];
      if (!open)
        return `<div class="rwx lk"><div class="cw1"><span class="kd th t-${c.ty}"><span class="kart">${uPic(uCardArt(k), icon('cards'))}</span></span><span class="sp"><b>${esc(c.n)}</b><span>${esc(uCardSay({ ...P0.K, cards: { [k]: FT.make(k) } }, k))}</span></span><small>Level ${c.rung}</small></div></div>`;
      const S = uSwapK(id, k),
        x = S.K.cards[k],
        cur = cS.c === k,
        off = uFit3(uRigsOn(id)).filter(r => !S.R.includes(r));
      return `<div class="rwx ${cur ? 'cur' : ''}"><button class="bare" data-a="cpickc" data-v="${k}" aria-expanded="${cur}"><span class="kd th t-${c.ty}"><span class="kart">${uPic(uCardArt(k), icon('cards'))}</span>${uCost(x)}</span><span class="sp"><b>${esc(c.n)}</b><span>${uTx(uCardSay(S.K, k))}</span></span></button>${cur ? `<div class="rwm">${S.R.length || off.length ? `<p class="dim">${S.R.length ? `${uJoinN(S.R.map(r => RIGS[r].n))} ${S.R.length > 1 ? 'come' : 'comes'} along. ` : ''}${off.length ? `${uJoinN(off.map(r => RIGS[r].n))} ${off.length > 1 ? 'do' : 'does'} not fit and ${off.length > 1 ? 'go' : 'goes'} back in your box.` : ''}</p>` : ''}${uWikiT('card', k, `More about ${esc(c.n)}`)}</div>` : ''}</div>`;
    };
  const A = all.filter(k => !D.includes(k)),
    sec = (n, L) => (L.length ? `<h3>${n}</h3><div class="rwl2">${L.map(row).join('')}</div>` : ''),
    by = L => L.sort((a, b) => can.includes(b) - can.includes(a) || (CARDS[a].rung || 0) - (CARDS[b].rung || 0)),
    auto = !h.deck.includes(id);
  return `${auto ? `<div class="rwl2"><div class="rwx cur"><div class="rwm"><p>The game put this card here for now. Keep it, or choose another below.</p><button class="go" data-a="cswap" data-v="${id}">Keep ${esc(CARDS[id].n)}</button></div></div></div>` : ''}${sec(`${CLASSES[h.cls].n}'s own`, by(A.filter(k => CARDS[k].cls)))}${sec("Anybody's", by(A.filter(k => !CARDS[k].cls)))}`;
}
acts.ctab = t => {
  cS.t = t;
  cS.k = cS.c = null;
  uSame(() => uCardSheet(1));
};
acts.crigp = p => {
  cS.t = 'rigs';
  cS.p = Math.min(+p, uFit3(uRigsOn(uDeckIds()[cS.i])).length);
  cS.k = null;
  uSame(() => uCardSheet(1));
};
acts.rigk = k => {
  cS.k = cS.k === k ? null : k;
  uSame(() => uCardSheet());
};
acts.cpickc = k => {
  cS.c = cS.c === k ? null : k;
  uSame(() => uCardSheet());
};
const uPutRigs = (id, L) => {
  if (L.length) h.rigs[id] = L;
  else delete h.rigs[id];
};
acts.rigin = k => {
  const id = uDeckIds()[cS.i];
  if (!RIGS[k] || !(h.rigbag[k] > 0) || !uRigFits(id, k) || !GEAR.rigPlaces(h.lvl)) return;
  const R = uWithRig(id, cS.p, k);
  if (uRigFree(k) < 1 && !uRigsOn(id).includes(k)) {
    const o = uRigUse(k).find(c => c !== id);
    if (o)
      uPutRigs(
        o,
        h.rigs[o].filter(q => q !== k)
      );
  }
  uPutRigs(id, R);
  changed();
  sfx('equip');
  buzz('good');
  cS.k = null;
  cS.p = Math.min(R.length, GEAR.rigPlaces(h.lvl) - 1);
  save();
  uDeckTick(id);
};
acts.rigout = () => {
  const id = uDeckIds()[cS.i];
  uPutRigs(id, uWithRig(id, cS.p, null));
  changed();
  sfx('close');
  buzz('place');
  cS.k = null;
  save();
  uDeckTick(id);
};
// the sheet over the deck: the card's figure climbs in both
const uDeckTick = id => {
  const was = U_SEEN?.t[id];
  if (tab === 'skills') town();
  uSame(() => uCardSheet(1));
  const p = $('sheet').querySelector('.cxw'),
    t = uCardSay(P0.K, id);
  if (p && was != null && was !== t) {
    p.innerHTML = uTx(t, was);
    uTick(p);
    setTimeout(() => {
      if (p.isConnected) p.innerHTML = uKwN(t);
    }, 1500);
  }
  $('sheet').querySelector('.rgw.cur')?.classList.add('lnd');
};
acts.cswap = k => {
  const id = uDeckIds()[cS.i];
  if (!GEAR.cardsOf(h.cls, h.lvl, h).includes(k)) return;
  if (k !== id) {
    if (uDeckIds().includes(k)) return;
    const S = uSwapK(id, k);
    h.deck = S.D;
    h.rigs = Object.fromEntries(Object.entries(S.q).filter(([, L]) => L.length));
  } else h.deck = uDeckIds();
  changed();
  sfx('card');
  buzz('good');
  shut();
  uHome();
  $('main').querySelector(`[data-id="${k}"]`)?.classList.add('lnd');
};
// the box: every rig you own, where it is, and what it does
acts.rigbox = () => {
  const own = Object.keys(RIGS).filter(k => h.rigbag[k] > 0);
  sheet(
    `<h2>Your rigs</h2><p class="dim">A rig changes how one card lands. Moving one is free. ${GEAR.rigPlaces(h.lvl) < 2 ? 'Each card holds one.' : `Each card holds ${uNo(GEAR.rigPlaces(h.lvl)).toLowerCase()}.`}</p>${
      own.length
        ? `<div class="rwl2">${own
            .map(k => {
              const U = uRigUse(k),
                F = uDeckIds().filter(c => uRigFits(c, k));
              return `<div class="rwx"><div class="cw1">${uBrass(k)}<span class="sp"><b>${RIGS[k].n}${h.rigbag[k] > 1 ? `, ${h.rigbag[k]} of them` : ''}</b><span>${RIGS[k].d}</span><span class="fit">${F.map(c => `<button class="bare fc ${U.includes(c) ? 'on1' : ''}" data-a="rigto" data-v="${k}:${c}" aria-label="${U.includes(c) ? 'It is on' : 'Look at it on'} ${esc(CARDS[c].n)}">${uPic(uCardArt(c), '')}<em>${esc(CARDS[c].n)}</em></button>`).join('') || '<em class="dim">Fits none of the cards you play.</em>'}</span></span>${uWikiB('rig', k, RIGS[k].n)}</div></div>`;
            })
            .join('')}</div>`
        : '<p class="say0">You have no rigs yet. After every third map you win you choose one.</p>'
    }`,
    'cdx'
  );
};
acts.rigto = v => {
  const [k, c] = v.split(':'),
    i = uDeckIds().indexOf(c),
    L = uFit3(uRigsOn(c));
  if (i < 0) return;
  cS = { i, t: 'rigs', p: L.includes(k) ? L.indexOf(k) : Math.min(L.length, GEAR.rigPlaces(h.lvl) - 1), k: L.includes(k) ? null : k, c: null };
  uCardSheet();
};

// ================= GEAR =================
const U_SLOT = {
    weapon: 'sword',
    off: 'shield',
    helm: 'helm',
    chest: 'plate',
    gloves: 'glove',
    boots: 'boot',
    belt: 'belt',
    amulet: 'amulet',
    ring1: 'ring',
    ring2: 'ring',
    hweapon: 'sword',
    hcoat: 'plate',
    hcharm: 'amulet'
  },
  U_HSLOT = { hweapon: 'Weapon', hcoat: 'Coat', hcharm: 'Charm' },
  U_RN = ['', '', 'Found', 'Named', 'Kept'],
  U_ORD = [...Object.keys(GEAR.SLOT).map(GEAR.KIND), 'hweapon', 'hcoat', 'hcharm'];
const uSlotN = s => GEAR.SLOT[s]?.[0] || U_HSLOT[s] || 'Ring',
  uKindN = it => uSlotN(GEAR.kind(it) === 'ring' ? 'ring1' : GEAR.kind(it)),
  uBagOf = hh => h.bag.filter(i => !!i.h === !!hh).sort((a, b) => U_ORD.indexOf(GEAR.kind(a)) - U_ORD.indexOf(GEAR.kind(b)) || b.r - a.r || b.t - a.t);
// does it change a card you play, or would it? In words, not in amounts
const uCardy = it =>
  !it.h &&
  ((it.l || []).some(l => h.deck.includes(GEAR.PATCH[l]?.card)) ||
    GEAR.uOf(it)
      .flatMap(u => Object.keys(GEAR.NAMED[u].p || {}))
      .some(c => h.deck.includes(c)));
let gPage = 'you',
  gSell = null,
  gNew = new Set(),
  gLand = null,
  U_WAS = null; // gSell: a Set while several are being sold. gNew: what was new when this page was opened
const uCell = it =>
  `<button class="it r${it.r} ${gSell?.has(it.id) ? 'pick1' : ''}" data-a="${gSell ? 'gsel' : 'item'}" data-v="${it.id}" aria-label="${esc(`${GEAR.itemName(it)}, ${uKindN(it)}, tier ${it.t}${gNew.has(it.id) ? ', new' : ''}${uCardy(it) ? ', changes a card you play' : ''}`)}">${itArt(it)}${uTierTag(it)}${gNew.has(it.id) ? '<span class="nwd"></span>' : ''}${uCardy(it) ? '<span class="cdm"></span>' : ''}${it.cor ? '<span class="cr"></span>' : ''}</button>`;
const uSlotB = (s, G) => {
  const it = G[s];
  return it
    ? `<button class="it r${it.r} s-${s} ${gLand === s ? 'lnd' : ''}" data-a="item" data-v="${it.id}" data-s="${s}" aria-label="${esc(`${uSlotN(s)}: ${GEAR.itemName(it)}, tier ${it.t}`)}">${itArt(it)}${uTierTag(it)}</button>`
    : `<button class="it e s-${s} ${uBagOf(/^h(w|co|ch)/.test(s)).some(i => uTslots(i).includes(s)) ? 'has' : ''}" data-a="slot0" data-v="${s}" data-s="${s}" aria-label="${uSlotN(s)}, empty">${icon(U_SLOT[s], 'pic')}<small>${uSlotN(s)}</small></button>`;
};
const uAmts = (F, was) =>
  `<div class="amts">${U_AMS.map(k => `<button class="bare am-${k}" data-a="amt" data-v="${k}"><b class="k-num ${was && was[k] !== F[k] ? (F[k] > was[k] ? 'up' : 'dn') : ''}" ${was && was[k] !== F[k] ? `data-to="${F[k]}" data-was="${was[k]}"` : ''}>${F[k]}</b><span>${GEAR.AM[k].n}</span></button>`).join('')}</div>`;
const uHandOpen = () => (h.lvl >= 3 && (h.cls === 'binder' || !!h.hand || !uShutT('hand'))) || Object.keys(h.hgear).length > 0 || h.bag.some(i => i.h),
  uHandN = () => (h.cls === 'binder' ? 'Your dead' : h.hand ? HIRES[h.hand].n : 'Hired hand');
let gNewT = 0;
const uSeenBag = () => {
  for (const i of h.bag) if (i.nw && !!i.h === (gPage === 'hand')) gNew.add(i.id);
  clearTimeout(gNewT);
  gNewT = setTimeout(() => {
    if (tab !== 'gear' || !h) return;
    let n = 0;
    for (const i of h.bag)
      if (i.nw && gNew.has(i.id)) {
        delete i.nw;
        n++;
      }
    if (n) {
      save();
      uNav();
    }
  }, 1800);
};
function vGear() {
  if (seenTab !== 'gear') {
    gNew.clear();
    gSell = null;
    const nw = hh => h.bag.some(i => i.nw && !!i.h === hh);
    gPage = nw(false) || !(uHireDue() || nw(true)) ? 'you' : 'hand';
  } // the page that whatever called him here stands on
  if (!uHandOpen()) gPage = 'you';
  uSeenBag();
  const hand = gPage === 'hand',
    B = uBagOf(hand),
    F = uFacts(),
    was = U_WAS?.h === h ? U_WAS.f : null,
    nh = h.bag.some(i => i.h && i.nw) || uHireDue(),
    ny = h.bag.some(i => !i.h && i.nw && !gNew.has(i.id));
  const cur = Object.keys(CUR).filter(k => h.cur[k] > 0),
    bag = `<section class="gbag" aria-label="Bag">${hand && !h.hand && h.cls !== 'binder' && !B.length ? '' : `<header class="ph1"><h3 class="sp">Bag <span class="k-num">${B.length}</span></h3>${B.length ? (gSell ? '<button data-a="gsellx">Stop</button>' : '<button data-a="gsellm">Sell several</button>') : ''}</header>${B.length ? `<div class="gscr"><div class="bag nodrag" data-keep="bag${gPage}">${B.map(uCell).join('')}</div></div>` : `<p class="say0">${hand ? 'Nothing here for them yet. Their things are found with yours.' : 'Your bag is empty. Most maps you win have something for it.'}</p>`}`}
  ${gSell ? `<footer class="gft">${uSellFoot(B)}</footer>` : hand ? uPeople() : cur.length ? `<footer class="gft"><button class="bare ems" data-a="embers" aria-label="Your embers">${cur.map(k => `<span>${uCur(k)}<b class="k-num">${h.cur[k]}</b></span>`).join('')}<em>Embers</em></button></footer>` : ''}</section>`;
  scr(
    `<div class="gp ${hand ? 'hand' : 'you'}">${uHandOpen() ? `<div class="k-tabs gpt"><button data-a="gpage" data-v="you" aria-pressed="${!hand}">You${ny && hand ? '<i class="bdg dot" aria-label="something new"></i>' : ''}</button><button data-a="gpage" data-v="hand" data-g="hand" aria-pressed="${hand}">${uHandN()}${nh && (!hand || uHireDue()) ? `<i class="bdg dot" aria-label="${uHireDue() ? 'somebody can be hired' : 'something new'}"></i>` : ''}</button></div>` : ''}<div class="gpb">${
      hand
        ? uHandLeft()
        : `<section class="gwr" aria-label="Worn"><div class="doll">${Object.keys(GEAR.SLOT)
            .map(s => uSlotB(s, h.gear))
            .join(
              ''
            )}</div>${uAmts(F, was)}${!Object.values(h.gear).some(Boolean) && B.length ? '<p class="say0">Tap something in your bag to see what it would change, then wear it.</p>' : ''}</section>`
    }${bag}</div></div>`,
    1
  );
  if (uTick($('main').querySelector('.amts'))) sfx('boon', { v: 0.7 });
  gLand = null;
  U_WAS = { h, f: F };
  if (!gSell)
    for (const b of $('main').querySelectorAll('.bag .it')) {
      const it = uFindIt(b.dataset.v);
      if (it) uDrag(b, uGearDrag(it));
    }
}
acts.gpage = v => {
  gPage = v;
  gSell = null;
  sfx('tab');
  town();
};
// drag it onto a place: the places it fits light up, and what your amounts would be is said while you hold it there
function uGearDrag(it) {
  let tag = null,
    hot = null;
  const S = uTslots(it),
    at = () => [...$('main').querySelectorAll('.it[data-s]')];
  return {
    size: 84,
    ghost: () => {
      const g = document.createElement('div');
      g.className = `it r${it.r}`;
      g.innerHTML = itArt(it);
      return g;
    },
    start: g => {
      tag = document.createElement('span');
      tag.className = 'k-delta';
      tag.hidden = true;
      g.append(tag);
      for (const b of at()) b.classList.add(S.includes(b.dataset.s) ? 'can' : 'cant');
    },
    over: (x, y) => {
      const b = uNear(x, y, '.can[data-s]', 24),
        s = b?.dataset.s || null;
      if (s === hot) return;
      $('main').querySelector('.hot')?.classList.remove('hot');
      hot = s;
      tag.hidden = !s;
      if (!s) return;
      b.classList.add('hot');
      buzz('tap');
      const c = uTchange(it, s);
      tag.innerHTML = c.amounts.map(a => `${a.n} ${a.a} to <b class="${a.b > a.a ? 'up' : 'dn'}">${a.b}</b>`).join('<br>') || 'No amount changes';
    },
    drop: () => {
      if (!hot) return false;
      const s = hot;
      setTimeout(() => uDoWear(it, s));
      return true;
    },
    end: () => {
      for (const b of $('main').querySelectorAll('.can,.cant,.hot')) b.classList.remove('can', 'cant', 'hot');
    }
  };
}
function uDoWear(it, s) {
  s ??= uTchange(it).slot;
  uTwear(it, s);
  gNew.delete(it.id);
  gLand = s;
  gPage = it.h ? 'hand' : 'you';
  sfx('equip');
  buzz(it.r > 2 ? 'rare' : 'good');
  if (!$('ov').hidden) shut();
  if (tab === 'gear') uHome();
  else save();
}
// one of your four amounts: where it comes from
acts.amt = k => {
  const F = uFacts(),
    R = [['Everybody begins with', k === 'life' ? T10.life : 10]];
  if (k === 'life' && h.lvl > 1) R.push([`Level ${h.lvl}`, h.lvl - 1]);
  for (const s in h.gear)
    if (h.gear[s]) {
      const a = GEAR.amounts(h.gear[s])[k];
      if (a) R.push([GEAR.itemName(h.gear[s]), a]);
    }
  const n = h.tree.filter(i => GEAR.TREE[i].a === k).length;
  if (n) R.push([`${uPl(n, 'small stone')} on the tree`, n * GEAR.SMALL[k]]);
  const U = uDeckIds().filter(id => uCardSay({ ...P0.K, s: { ...P0.K.s, [k]: P0.K.s[k] * 3 } }, id) !== uCardSay(P0.K, id));
  sheet(
    `<h2>${GEAR.AM[k].n} ${F[k]}</h2><p>${{ life: `What you can lose before you fall. On a chart, ${Math.round(T10.mend * 100)}% of it comes back with each company you beat.`, strike: 'What your cards hit for. Might, and what a shove into something does, go by it too.', guard: 'How much Guard you gain, from cards and from stones.', craft: 'How much Burn, Poison and Bleed you leave.' }[k]}</p>${uWikiT('how', 'amounts', 'More about your four amounts')}${R.map(([a, b]) => `<div class="k-line"><span>${esc(a)}</span><b class="k-num">${b}</b></div>`).join('')}${U.length ? `<h3>Cards that go by it</h3><p>${uJoinN(U.map(id => esc(CARDS[id].n)))}.</p>` : k === 'life' ? '' : '<h3>Cards that go by it</h3><p>None of those you play.</p>'}`,
    'amx'
  );
};
acts.embers = () =>
  sheet(
    `<h2>Your embers</h2><p class="dim">Open something you own and choose Embers to use one.</p>${Object.keys(CUR)
      .map(
        k =>
          `<div class="emr">${uCur(k)}<span class="sp"><b>${CUR[k].n}</b><span>${GEAR.EMBER[k].d}</span></span><b class="k-num">${h.cur[k] || 0}</b>${uWikiB('ember', k, CUR[k].n)}</div>`
      )
      .join('')}`,
    'amx'
  );
// ---------- selling several at once ----------
const uPoor = B =>
    B.filter(
      i =>
        i.r < 3 &&
        !uCardy(i) &&
        !i.cor &&
        !inBuild(h, i).length &&
        uTslots(i).every(s => {
          const o = uTin(s);
          return o && o.t > i.t;
        })
    ),
  uSellFoot = B => {
    const L = B.filter(i => gSell.has(i.id)),
      p = uPoor(B),
      all = p.length && p.every(i => gSell.has(i.id));
    return `<div class="slf">${p.length && !all ? `<button data-a="gsellp">Mark ${p.length}<small>below what you wear</small></button>` : ''}<button class="go" data-a="gsellg" ${L.length ? '' : 'disabled'}>${L.length ? `Sell ${L.length}<small>for ${num(L.reduce((a, i) => a + GEAR.sell(i), 0))} salt</small>` : 'Tap what to sell'}</button></div>`;
  };
acts.gsellm = () => {
  gSell = new Set();
  town();
};
acts.gsellx = () => {
  gSell = null;
  town();
};
acts.gsel = id => {
  const it = uFindIt(id);
  if (!it) return;
  gSell.has(it.id) ? gSell.delete(it.id) : gSell.add(it.id);
  buzz('pick');
  town();
};
acts.gsellp = () => {
  for (const i of uPoor(uBagOf(gPage === 'hand'))) gSell.add(i.id);
  town();
};
const uSellIt = L => {
  let n = 0;
  for (const it of L) {
    const i = h.bag.indexOf(it);
    if (i < 0) continue;
    h.bag.splice(i, 1);
    n += GEAR.sell(it);
  }
  h.dust += n;
  changed();
  return n;
};
acts.gsellg = () => {
  const L = h.bag.filter(i => gSell?.has(i.id));
  if (!L.length) return;
  const go = () => {
    const n = uSellIt(L);
    gSell = null;
    sfx('dropc');
    buzz('good');
    uHome();
    toast(`Sold for ${num(n)} salt. You have ${num(h.dust)}.`);
  };
  if (!L.some(i => i.r > 2)) return go();
  acts.gsellgo = () => {
    delete acts.gsellgo;
    shut();
    go();
  };
  const N = L.filter(i => i.r > 2);
  sheet(
    `<h2>Sell ${esc(uJoinN(N.map(GEAR.itemName)))}?</h2><p>${N.length > 1 ? 'They have names. They' : 'It has a name. It'} may not come back for a long time.</p><button class="go wide" data-a="gsellgo">Sell ${L.length > 1 ? `all ${L.length}` : 'it'}</button><button class="wide" data-a="shut">Keep ${N.length > 1 ? 'them' : 'it'}</button>`,
    'amx'
  );
};

// ---------- one thing: what it is, and what it would change ----------
let iS = { id: null, s: null, e: null, sure: 0 }; // e: null | 'list' | the ember being looked at
acts.item = (id, b) => {
  const it = uFindIt(id);
  if (!it) return;
  delete it.nw;
  iS = { id: it.id, s: uTworn(it) || null, e: null, sure: 0 };
  uItem();
};
acts.slot0 = s => {
  const L = uBagOf(/^h(w|co|ch)/.test(s)).filter(i => uTslots(i).includes(s));
  sheet(
    `<h2>${uSlotN(s)}</h2>${L.length ? `<p class="dim">Nothing is worn here. These would fit.</p><div class="bag alt1">${L.map(uCell).join('')}</div>` : `<p class="say0">Nothing is worn here, and nothing in your bag fits. Win maps to find something.</p>`}`,
    'amx'
  );
};
// cards first whose words change, then those whose figures change most
const uCardOrder = L => {
  const w = c => {
    const k = s => s.replace(/\d+/g, '#'),
      N = s => (s.match(/\d+/g) || []).map(Number),
      A = N(c.a),
      B = N(c.b);
    let v = k(c.a) !== k(c.b) ? 50 : 0;
    if (c.ca !== c.cb) v += c.cb < c.ca ? 60 : -10;
    B.forEach((b, i) => {
      if (A[i]) v += (b - A[i]) / A[i];
    });
    return v;
  };
  return L.slice().sort((a, b) => w(b) - w(a));
};
function uChangeHtml(it, c) {
  // for uItem and nothing else: town.css has its own, smaller, for the Market and the end of a map
  const L = uCardOrder(c.cards),
    am = it.h ? ['life', 'strike', 'guard'] : U_AMS,
    val = (K, k) => Math.round(it.h ? (k === 'life' ? K.ps.life : K.ps[k]) : K.s[k]),
    D0 = GEAR.doubled(h).length,
    D1 = it.h ? D0 : GEAR.doubled({ ...h, gear: { ...h.gear, [c.slot]: it } }).length;
  const d = h.hand && it.h ? uHandFig(c.K0) : null,
    e = d && uHandFig(c.K1);
  return `<div class="ba n${am.length}">${am
    .map(k => {
      const a = val(c.K0, k),
        b = val(c.K1, k);
      return `<div class="${a === b ? 'same' : b > a ? 'up1' : 'dn1'}"><small>${it.h && k === 'strike' ? 'Strike' : GEAR.AM[k].n}</small><span><i>${a}</i>${a === b ? '' : `<svg viewBox="0 0 16 10" aria-label="to"><path d="M1 5h12M9 1l4.500 4L9 9" fill="none" stroke="currentColor" stroke-width="1.800"/></svg><b>${b}</b>`}</span></div>`;
    })
    .join('')}</div>${it.h ? '<p class="dim">These are your hired hand\'s amounts, not yours.</p>' : ''}
  ${
    it.h
      ? ''
      : (it.l || [])
          .filter(l => c.K1.cards[GEAR.PATCH[l]?.card] && uDead({ it, l }, GEAR.PATCH[l].card, c.slot))
          .map(l => `<p class="giv">Something else you have overrules its line about ${esc(CARDS[GEAR.PATCH[l].card].n)}, so it would do nothing.</p>`)
          .join('')
  }${d ? `<h3>What they do</h3>${uDiff2(uHandSay(h.hand, c.K0), uHandSay(h.hand, c.K1))}` : ''}${L.length ? `<h3>The cards it changes</h3><div class="chl">${L.map(q => `<div class="chc"><div class="chh"><span class="kd th t-${CARDS[q.id].ty}"><span class="kart">${uPic(uCardArt(q.id), icon('cards'))}</span></span><b>${esc(q.n)}</b></div>${uDiff2(q.a, q.b, q.ca, q.cb)}</div>`).join('')}</div>` : it.h ? '' : '<p class="dim nochg">None of the cards you play says anything different.</p>'}${c.lose.length ? `<div class="giv"><b>You give up</b>${c.lose.map(l => `<p>${uKw(esc(l))}</p>`).join('')}</div>` : ''}${D1 < D0 ? `<p class="giv"><b>${uPl(D0 - D1, 'point')} on the tree</b> you were given back would be spent again.</p>` : ''}`;
}
const uItemHead = it => {
    const A = GEAR.amounts(it),
      K = uTworn(it) ? P0.K : it.h ? P0.K : uTchange(it, iS.s || undefined).K1,
      L = GEAR.lines(it, K.s),
      R = GEAR.rulesOf(it),
      have = h.tree.map(i => GEAR.TREE[i].r).filter(r => r && R[r] && RULES[r].f && r !== 'stairs' && r !== 'vextra'); // the same test as GEAR.doubled
    return `<div class="ith">${uWikiB('item', it.id, GEAR.itemName(it))}<div class="ipc r${it.r}">${itArt(it)}</div><div class="sp"><h2>${esc(GEAR.itemName(it))}</h2><p class="cxk tgl">${uTierTag(it, 1)}<span>${U_RN[it.r]} ${uKindN(it).toLowerCase()}. ${uTierSay(it)}${it.h ? ' For your hired hand.' : ''}</span></p><div class="iam">${Object.keys(
      A
    )
      .map(k => `<span><b class="k-num" ${iS.was?.[k] && iS.was[k] !== A[k] ? `data-to="${A[k]}" data-was="${iS.was[k]}"` : ''}>${A[k]}</b> ${GEAR.AM[k].n}</span>`)
      .join('')}</div></div></div>
  ${L.length ? `<div class="iln">${L.map(l => `<p>${uKw(esc(l))}</p>`).join('')}</div>` : ''}${have.length ? `<p class="dbl">${have.length > 1 ? `You have these stones, ${uJoinN(have.map(r => RULES[r].n))}: their points are` : `You have this stone, ${RULES[have[0]].n}: its point is`} yours to spend again${uTworn(it) ? '' : ' while you wear this'}.</p>` : ''}${it.cor ? '<p class="dim">A Drowned Ember was used on this. It can never be changed again.</p>' : ''}`;
  },
  uEpi = it =>
    GEAR.uOf(it)
      .map(u => `<p class="ep1">${esc(GEAR.NAMED[u].say)}</p>`)
      .join('');
// a rule with the name of a stone is as good as the stone, and a thing that is part of a build he keeps says so before it is sold
const uIsStone = it => {
  const W = it.h ? [] : [...new Set(Object.keys(GEAR.rulesOf(it)).map(k => RULES[k].w).filter(Boolean))],
    B = inBuild(h, it);
  return (
    (W.length ? `<p class="ist">${W.map(w => uSign(w, uTworn(it) && P0.K.wk.some(q => q.w === w && q.at))).join('')}<span>Counts as ${Object.keys(GEAR.rulesOf(it)).filter(k => RULES[k].w).length > 1 ? 'stones' : 'a stone'} of ${uJoinN(W.map(w => uLow(uWard(w).n)))}.</span></p>` : '') +
    (B.length && !uTworn(it) ? `<p class="ist"><span>Part of a build you keep: <b>${esc(B[0].n)}</b>.</span></p>` : '')
  );
};
function uItem() {
  const it = uFindIt(iS.id);
  if (!it) return shut();
  const w = uTworn(it),
    S = uTslots(it);
  if (it.gr) {
    it.gr = [].concat(it.gr).filter(l => GEAR.PATCH[l]);
    if (!it.gr.length) delete it.gr;
  }
  if (it.gr) iS.e = 'graft';
  if (iS.e) return uBench(it);
  const c = w ? null : uTchange(it, iS.s || undefined),
    old = c?.old,
    can = Object.keys(CUR).some(k => GEAR.canEmber(h, k, it) && h.cur[k] > 0),
    more = uBagOf(it.h)
      .filter(x => x !== it && uTslots(x).some(s => S.includes(s)))
      .slice(0, 12);
  sheet(
    `${uItemHead(it)}${c ? `<div class="vs">${S.length > 1 ? `<div class="k-tabs">${S.map((s, i) => `<button data-a="islot" data-v="${s}" aria-pressed="${c.slot === s}">${i ? 'Right hand' : 'Left hand'}</button>`).join('')}</div>` : ''}${old ? `<button class="bare vsb" data-a="item" data-v="${old.id}"><span class="it r${old.r}">${itArt(old)}</span><span>Against what you wear: <b>${esc(GEAR.itemName(old))}</b> ${uTierTag(old, 1)}</span></button>` : `<p>You wear nothing here now.</p>`}</div>${uChangeHtml(it, c)}` : ''}${w && more.length ? `<h3>Others that fit here</h3><div class="bag alt1">${more.map(uCell).join('')}</div>` : ''}${uIsStone(it)}${uEpi(it)}
  <div class="foot ift">${w ? '<button data-a="takeoff">Take off</button>' : `<button data-a="sell1">${iS.sure ? 'Sell it for good?' : 'Sell'}<small>${num(GEAR.sell(it))} salt</small></button>`}${it.h || !Object.values(h.cur).some(n => n > 0) ? '' : `<button data-a="ibench" class="${can ? '' : 'dimb'}">Embers</button>`}${uMayBlend(it) ? `<button data-a="blend" class="${uBells() && DOWN.blendWith(h, it).length ? '' : 'dimb'}">Blend</button>` : ''}${w ? '' : `<button class="go" data-a="wear1">${it.h ? 'Give it to them' : 'Wear it'}</button>`}</div>`,
    'itx r' + it.r
  );
  if (uTick($('sheet'))) sfx('boon');
  iS.was = null;
}
acts.islot = s => {
  iS.s = s;
  uSame(uItem);
};
acts.wear1 = () => {
  const it = uFindIt(iS.id);
  if (it && !uTworn(it)) uDoWear(it, iS.s || undefined);
};
acts.takeoff = () => {
  const it = uFindIt(iS.id),
    s = it && uTworn(it);
  if (!s) return;
  delete (it.h ? h.hgear : h.gear)[s];
  h.bag.push(it);
  changed();
  sfx('close');
  shut();
  uHome();
};
acts.sell1 = () => {
  const it = uFindIt(iS.id);
  if (!it || uTworn(it)) return;
  if (!iS.sure) {
    iS.sure = 1;
    return uSame(uItem);
  }
  const n = uSellIt([it]);
  sfx('dropc');
  buzz('good');
  shut();
  uHome();
  toast(`Sold for ${num(n)} salt. You have ${num(h.dust)}.`);
};

// ---------- the bench: four embers, each saying exactly what it will do to this thing ----------
const uWhyNot = (k, it) =>
  it.h
    ? "Embers do nothing to a hired hand's things."
    : it.cor
      ? 'A Drowned Ember was used on this. It can never be changed again.'
      : k === 'zenith'
        ? 'It is already at the highest tier you have won.'
        : it.r > 2
          ? 'Only a Rising Ember works on something with a name.'
          : it.r < 2
            ? 'It works on found things only, and this is a plain one.'
            : 'It needs a find from tier 4 or above. This one is from tier ' + it.t + '.';
const uAmLine = A => uJoinN(Object.keys(A).map(k => `${A[k]} ${GEAR.AM[k].n}`));
function uEmSay(k, it) {
  // exactly what would happen
  const A = GEAR.amounts(it);
  if (k === 'zenith') {
    const B = GEAR.amounts({ ...it, t: it.t + 1 });
    return `Tier ${it.t} becomes tier ${it.t + 1}. ${
      uJoinN(
        Object.keys(B)
          .filter(q => A[q] !== B[q])
          .map(q => `${GEAR.AM[q].n} ${A[q]} becomes ${B[q]}`)
      ) || 'Its amounts stay as they are until a later tier'
    }.`;
  }
  if (k === 'flux') {
    const m = GEAR.baseOf(it)[3],
      best = Object.keys(m).map(q => `${GEAR.AM[q].n} up to ${GEAR.amt(q, m[q], it.t, 1.12)}, now ${GEAR.amt(q, m[q], it.t, it.roll)}`),
      x = it.x[0];
    return `Rolls again and keeps the better roll: ${uJoinN(best)}. ${x ? `Its extra ${GEAR.amt(x[0], x[1], it.t)} ${GEAR.AM[x[0]].n} is replaced only by a bigger share.` : 'It also gains a small extra amount of one of the four.'}`;
  }
  const has = it.l.filter(l => GEAR.PATCH[l]);
  if (k === 'graft')
    return has.length ? `Shows you three lines. The one you take replaces: ${GEAR.lineText(has[0], P0.K.s)}` : 'Shows you three lines about cards. You take one.';
  return `Adds a second line that changes a card you play. You do not choose which. After that it can never be changed again.`;
}
function uBench(it, note) {
  if (it.gr?.length)
    return sheet(
      `${uItemHead(it)}<h3>Take one of these three</h3>${
        it.l.some(l => GEAR.PATCH[l])
          ? `<p class="dim">It replaces: ${esc(
              GEAR.lineText(
                it.l.find(l => GEAR.PATCH[l]),
                P0.K.s
              )
            )}</p>`
          : ''
      }<div class="gr3">${it.gr
        .map(l => {
          const P = GEAR.PATCH[l],
            my = h.deck.includes(P.card),
            s = uTworn(it) || uTchange(it).slot,
            K1 = my && uKit(s, { ...it, l: [...it.l.filter(q => !GEAR.PATCH[q]), l] }),
            K0 = my && uKit(s, { ...it, l: it.l.filter(q => !GEAR.PATCH[q]) }),
            a = my && uCardSay(K0, P.card),
            b = my && uCardSay(K1, P.card),
            x = K0 && K0.cards[P.card].cost,
            y = K1 && K1.cards[P.card].cost;
          return `<button data-a="grtake" data-v="${l}" class="bare"><span class="kd th t-${CARDS[P.card].ty}"><span class="kart">${uPic(uCardArt(P.card), icon('cards'))}</span></span><span class="sp"><b>${esc(GEAR.lineText(l, P0.K.s))}</b>${my ? (a !== b || x !== y ? `<span>${esc(CARDS[P.card].n)} would say: ${x !== y ? `<b class="up">${y ? uPl(y, 'breath', 'breath') : 'No breath'}.</b> ` : ''}${uDiff(a, b)[1]}</span>` : '') : `<span class="dim">${CARDS[P.card].rung > h.lvl ? `${esc(CARDS[P.card].n)} opens at level ${CARDS[P.card].rung}.` : `You do not play ${esc(CARDS[P.card].n)}.`}</span>`}</span></button>`;
        })
        .join('')}</div><div class="foot ift"><button data-a="grkeep">Keep it as it was<small>The ember is spent</small></button></div>`,
      'itx r' + it.r
    );
  sheet(
    `${uItemHead(it)}${note ? `<p class="note1">${note}</p>` : ''}<h3>Embers</h3><div class="embs">${Object.keys(CUR)
      .map(k => {
        const ok = GEAR.canEmber(h, k, it),
          n = h.cur[k] || 0,
          sure = iS.sure === k;
        return `<div class="emb1 ${ok && n ? '' : 'no'}">${uCur(k)}<span class="sp"><b>${CUR[k].n}</b><small class="k-num">You have ${n}</small><span>${esc(ok ? uEmSay(k, it) : uWhyNot(k, it))}</span></span>${ok ? `<button data-a="emuse" data-v="${k}" ${ok && n ? '' : 'disabled'} class="${sure ? 'on' : ''}">${sure ? 'Tap again' : 'Use'}</button>` : ''}</div>`;
      })
      .join('')}</div><div class="foot ift"><button data-a="ibenchx">Back</button></div>`,
    'itx r' + it.r
  );
  if (uTick($('sheet'))) sfx('boon');
  iS.was = null;
}
acts.ibench = () => {
  iS.e = 'list';
  iS.sure = 0;
  uItem();
};
acts.ibenchx = () => {
  iS.e = null;
  iS.sure = 0;
  uItem();
};
const uForge = (it, note) => {
  sfx('craft');
  buzz('good');
  changed();
  save();
  if (tab === 'gear') town();
  uSame(() => uBench(it, note));
  $('sheet').querySelector('.ipc')?.classList.add('forge');
};
acts.emuse = k => {
  const it = uFindIt(iS.id);
  if (!it || !(h.cur[k] > 0) || !GEAR.canEmber(h, k, it)) {
    sfx('deny');
    return;
  }
  if (k === 'hollow' && iS.sure !== k) {
    iS.sure = k;
    return uSame(uItem);
  }
  iS.sure = 0;
  const A = GEAR.amounts(it),
    l0 = it.l.slice();
  if (k === 'graft') {
    const L = GEAR.graftPool(h, it);
    if (!L.length) return toast('There is no other line for it');
    h.cur.graft--;
    it.gr = L;
    iS.e = 'graft';
    sfx('craft');
    buzz('good');
    save();
    if (tab === 'gear') town();
    return uItem();
  }
  if (!GEAR.ember(h, k, it)) return;
  h.cur[k]--;
  iS.was = A;
  const B = GEAR.amounts(it),
    ch = [...new Set([...Object.keys(A), ...Object.keys(B)])].filter(q => A[q] !== B[q]).map(q => `${GEAR.AM[q].n} ${A[q] || 0} is now ${B[q] || 0}`);
  uForge(
    it,
    k === 'hollow'
      ? `New line: ${esc(
          GEAR.lineText(
            it.l.find(l => !l0.includes(l)),
            P0.K.s
          )
        )}`
      : ch.length
        ? ch.join('. ') + '.'
        : 'The old roll was the better one, so it stays.'
  );
};
acts.grtake = l => {
  const it = uFindIt(iS.id);
  if (!it?.gr?.includes(l)) return;
  delete it.gr;
  GEAR.ember(h, 'graft', it, l);
  iS.e = 'list';
  uForge(it, `Now: ${esc(GEAR.lineText(l, P0.K.s))}`);
};
acts.grkeep = () => {
  const it = uFindIt(iS.id);
  if (it) delete it.gr;
  iS.e = 'list';
  save();
  uItem();
};

// ================= THE HIRED HAND =================
const U_ASK = {
  bram: 'For somebody who stands in one place. They crowd him, not you.',
  nan: 'For somebody who throws them into rock and water.',
  kit: 'For somebody who brings them together.',
  ned: 'For somebody who needs one of them to miss its turn.',
  ada: 'For somebody with one big hit to land.',
  ives: 'For somebody troubled by whoever stands at the back.'
};
const uKitHand = k => GEAR.kit({ ...h, hand: k });
// life, blow, Guard and walk as a fight will have them: the same functions, on the same K
const uHandFig = (K, k = h.hand || (h.cls === 'binder' ? 'husk' : null)) => {
  const d = HIRES[k] || FT.DEAD[k];
  if (!d) return null;
  const S = { K },
    p = { k, oaths: K.hand?.oaths || [] };
  return {
    hp: Math.round((d.hp * K.ps.life) / 10),
    atk: FT.pst(S, p, 'atk'),
    guard: FT.pst(S, p, 'guard'),
    mv: FT.pst(S, p, 'mv'),
    push: FT.pst(S, p, 'push'),
    fx: FT.pfx(S, p)
  };
};
const uHandSay = (k, K) => {
  const F = uHandFig(K, k),
    d = HIRES[k],
    own = d.on || {},
    more = Object.keys(F.fx)
      .filter(w => !own[w])
      .map(w => (/^(burn|poison|bleed|chill|shock)$/.test(w) ? `${F.fx[w]} ${WORDS[w].n}` : WORDS[w].n));
  return `${d.d
    .replace('{atk}', F.atk)
    .replace('{guard}', F.guard)
    .replace(/\{(\w+)\}/g, (_, w) => F.fx[w] ?? '?')}${more.length ? ` Also leaves ${uJoinN(more)}.` : ''}${F.push > (d.push || 0) ? ` Shoves ${F.push}.` : ''}`;
};
const uOathSay = (k, K = P0.K) =>
  OATHS[k].d
    .replace('gain 5 Guard', `gain ${Math.round((5 * K.s.guard) / 10)} Guard`)
    .replace('Gains 2 Might', `Gains ${Math.round((2 * K.ps.strike) / 10)} Might`)
    .replace('takes 3 Poison', `takes ${Math.max(1, Math.round((3 * K.ps.strike) / 10))} Poison`);
const uOathsOn = () => (h.oaths[h.hand] || []).filter(k => OATHS[k]).slice(0, 2),
  uOathWell = i => {
    const k = uOathsOn()[i];
    return `<button class="oth bare ${k ? 'on1' : ''}" data-a="oaths" data-v="${i}" ${h.lvl < 4 ? 'disabled' : ''}><img src="assets/ui/node_notable${k ? '_on' : ''}.webp" alt="" draggable="false"><span class="sp"><b>${k ? OATHS[k].n : h.lvl < 4 ? 'A stone' : 'Choose a stone'}</b><span>${k ? uOathSay(k) : h.lvl < 4 ? 'Opens at level 4.' : 'A rule of their own. Two of them, free to change.'}</span></span></button>`;
  };
const uPeople = () => {
  const k = h.hand,
    d = HIRES[k],
    who = Object.keys(HIRES);
  return h.cls === 'binder'
    ? ''
    : `<h3 class="hh3">${d ? 'Others you can take instead' : 'Choose who comes'}</h3><div class="hrs">${who
        .filter(q => q !== k)
        .map(q => {
          const lk = h.lvl < HIRES[q].rung && !h.hired?.[q],
            pay = hirePay(h, q);
          return `<button class="bare hr1 ${lk ? 'lk' : ''}" data-a="hireo" data-v="${q}"><span class="hpc">${uPic('mon/c_' + HIRES[q].art, icon('hero'))}</span><b>${HIRES[q].n}</b><small>${lk ? `Level ${HIRES[q].rung}` : h.hired?.[q] ? 'Hired' : pay ? `${num(pay)} salt` : 'Free'}</small></button>`;
        })
        .join('')}</div>`;
};
function uHandLeft() {
  const bd = h.cls === 'binder',
    k = h.hand,
    d = HIRES[k],
    F = uHandFig(P0.K),
    G = `<div class="hgs">${Object.keys(U_HSLOT)
      .map(s => uSlotB(s, h.hgear))
      .join('')}</div>`,
    st = F
      ? `<div class="hst"><span><b class="k-num">${F.hp}</b>life</span><span><b class="k-num">${F.atk}</b>a blow</span>${F.guard ? `<span><b class="k-num">${F.guard}</b>Guard</span>` : ''}<span><b class="k-num">${F.mv > 8 ? 'any' : F.mv}</b>${F.mv === 1 ? 'step' : 'steps'}</span></div>`
      : '';
  const top = bd
    ? `<div class="hwho"><span class="hpic">${uPic('skill/raisehusk', icon('skull'))}</span><div class="htx"><h2>Your dead</h2><p>You hire nobody. What you put here goes to every one of the dead who gets up.</p>${st}</div></div>`
    : d
      ? `<div class="hwho wkr">${uWikiB('hand', k, d.n)}<span class="hpic">${uPic('mon/c_' + d.art, icon('hero'))}</span><div class="htx"><h2>${d.n}</h2><p class="cxk">${d.job}</p>${st}</div></div><p class="hsay">${uKwN(uHandSay(k, P0.K))}</p>`
      : `<div class="hwho none"><div class="htx"><h2>Nobody yet</h2><p>One person can come out with you. They stand on the shore, take blows and strike after you. ${Object.keys(h.hired || {}).length ? '' : 'The first costs nothing.'}</p></div></div>`;
  return `<section class="hnd">${top}${bd || d ? `${G}<div class="oths">${uOathWell(0)}${uOathWell(1)}</div>` : ''}</section>`;
}
acts.hireo = k => {
  const d = HIRES[k],
    K = uKitHand(k),
    F = uHandFig(K, k),
    why = hireOk(h, k),
    pay = hirePay(h, k),
    lk = h.lvl < d.rung && !h.hired?.[k];
  sheet(
    `<div class="hwho wkr">${uWikiB('hand', k, d.n)}<span class="hpic">${uPic('mon/c_' + d.art, icon('hero'))}</span><div class="htx"><h2>${d.n}</h2><p class="cxk">${d.job}</p><div class="hst"><span><b class="k-num">${F.hp}</b>life</span><span><b class="k-num">${F.atk}</b>a blow</span>${F.guard ? `<span><b class="k-num">${F.guard}</b>Guard</span>` : ''}<span><b class="k-num">${F.mv > 8 ? 'any' : F.mv}</b>steps</span></div></div></div><p>${uKwN(uHandSay(k, K))}</p><p class="ask">${U_ASK[k]}</p>${Object.keys(h.hgear).length ? '<p class="dim">They would use the gear you have for a hired hand.</p>' : ''}<button class="go wide" data-a="hirego" data-v="${k}" ${why ? 'disabled' : ''}>${lk ? `Level ${d.rung}` : h.hired?.[k] ? 'Take along' : pay ? `Hire for ${num(pay)} salt` : 'Hire, free'}</button><p class="dim cen">${why && !lk ? why : pay && !lk ? `You have ${num(h.dust)} salt. You pay once.` : lk ? '' : 'Changing who comes is free.'}</p>`,
    'hrx'
  );
};
acts.hirego = k => {
  const r = hire(h, k);
  if (!r.ok) {
    sfx('deny');
    return toast(r.why);
  }
  changed();
  BEATS.land(3);
  shut();
  gPage = 'hand';
  uHome();
  $('main').querySelector('.hwho')?.classList.add('lnd');
};
acts.oaths = () => {
  const on = uOathsOn(),
    bd = h.cls === 'binder';
  sheet(
    `<h2>${bd ? 'Stones for your dead' : `${esc(HIRES[h.hand].n)}'s stones`}</h2><p class="dim">Choose two. Changing them is free.</p><div class="rwl2">${Object.keys(
      OATHS
    )
      .sort((a, b) => OATHS[a].at - OATHS[b].at)
      .map(k => {
        const lk = OATHS[k].at > h.lvl,
          o = on.includes(k);
        return `<button class="bare oth ${o ? 'on1' : ''} ${lk ? 'lk' : ''}" data-a="oathset" data-v="${k}" ${lk ? 'disabled' : ''} aria-pressed="${o}"><img src="assets/ui/node_notable${o ? '_on' : ''}.webp" alt="" draggable="false"><span class="sp"><b>${OATHS[k].n}</b><span>${uOathSay(k)}</span></span>${lk ? `<small>Level ${OATHS[k].at}</small>` : ''}</button>`;
      })
      .join('')}</div>`,
    'hrx'
  );
};
acts.oathset = k => {
  if (!OATHS[k] || OATHS[k].at > h.lvl) return;
  let L = uOathsOn();
  if (L.includes(k)) L = L.filter(q => q !== k);
  else {
    if (L.length > 1) L.shift();
    L.push(k);
  }
  h.oaths[h.hand] = L;
  changed();
  sfx(L.includes(k) ? 'equip' : 'close');
  buzz('good');
  save();
  if (tab === 'gear') town();
  uSame(() => acts.oaths());
};
