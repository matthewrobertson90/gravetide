// ---------- the moments: a Named thing, and a thing the sea had Kept ----------
// Named things, finds, levels and great stones: prize.js. A Kept thing has this scene of its own
function uKept(it, done) {
  // everything stops. A red thread rises out of the dark with the item on the end of it
  $('keptm')?.remove();
  const K = GEAR.KEPT_[it.kp],
    o = document.createElement('div');
  o.id = 'keptm';
  o.className = 'r4';
  o.tabIndex = -1;
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', K.n + ', Kept');
  const say = KEPTLINE[(it.kp || 0) % KEPTLINE.length];
  o.innerHTML = `<div class="deep"></div><div class="rays"></div><svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path pathLength="1" d="M56 201C30 184 78 168 60 146S40 112 50 88"/></svg><span class="big3">${itArt(it)}</span><div class="kt"><p class="k1">${say}</p><h1>${esc(K.n)}</h1>${GEAR.lines(
    it,
    uTchange(it).K1.s
  )
    .map(r => `<p class="kr">${esc(r)}</p>`)
    .join('')}<p class="k2"></p></div><div class="k3"><button class="go">Take it</button></div>`;
  document.body.append(o);
  o.focus({ preventScroll: true });
  const T = [],
    at = (ms, f) => T.push(setTimeout(f, calm() ? 0 : ms));
  let ok = 0,
    over = 0;
  try {
    intensity(0);
  } catch (e) {}
  const end = () => {
    if (!ok || over) return;
    over = 1;
    T.forEach(clearTimeout);
    sfx('equip');
    buzz('place');
    o.classList.add('off');
    setTimeout(() => o.remove(), 420);
    done?.();
  };
  at(60, () => o.classList.add('s1'));
  at(900, () => {
    sfx('step', { x: 0.5 });
    buzz('tap');
  });
  at(1500, () => {
    sfx('step', { x: 0.5 });
    buzz('tap');
    o.classList.add('s2');
  });
  at(2900, () => {
    sfx('drop3');
    sfx('level');
    buzz('kept');
    o.classList.add('s3');
  });
  at(3900, () => o.classList.add('s4'));
  at(4300, () => {
    ok = 1;
  });
  at(4700, () => o.classList.add('s5'));
  o.querySelector('.go').onclick = end;
  o.onkeydown = e => {
    if (['Enter', ' ', 'Escape'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      end();
    }
  };
}

// ---------- out on the map and back ----------
// M: what EG.launch gave. snap: a fight written down earlier (h.pending), taken up where it stood
function mapGo(M, art = uOutArt(M), snap = null) {
  const go = () => {
    shut();
    fight(M, snap);
  };
  if (art.every(p => U_SET.has(p))) return go();
  uVeil(art, (snap ? 'Back to ' : 'Going out to ') + M.n, 15000, M.ep).then(go);
}
acts.leave = () => {
  shut();
  if (C && !C.over) {
    C.map.left = 1;
    C.S.over = 'lost';
    if (typeof FIGHT !== 'undefined') FIGHT.over(0);
    else finish();
  }
};
// ---------- a fight that is still on, written down after every turn ----------
function pend() {
  if (h && C && !C.over && !C.map.practice && typeof C.snap === 'function') {
    h.pending = C.snap();
    save(1);
  }
}
let uEnded = null;
function uPut2() {
  if (!h) return;
  if (C && C.over) {
    if (uEnded !== C) finish();
  } else if (C) pend();
  else save(1);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) uPut2();
});
addEventListener('pagehide', uPut2);

// ---------- end of a map: what you did, what fell, one at a time, best last. Then a rig if one is due, then home ----------
let revealT = [];
const U_KN = {
    weapon: 'Weapon',
    off: 'Off hand',
    helm: 'Helm',
    chest: 'Coat',
    gloves: 'Gloves',
    boots: 'Boots',
    belt: 'Belt',
    amulet: 'Amulet',
    ring: 'Ring',
    hweapon: 'Weapon for your hired hand',
    hcoat: 'Coat for your hired hand',
    hcharm: 'Charm for your hired hand'
  },
  U_RAR = { 2: 'Found', 3: 'Named', 4: 'Kept' },
  uKindSay = it => `${U_RAR[it.r]} ${U_KN[GEAR.kind(it)].toLowerCase()}, tier ${it.t}`,
  uKindH = it => `${uTierTag(it, 1)} ${U_RAR[it.r]} ${U_KN[GEAR.kind(it)].toLowerCase()}`; /* the same with the tag, for the eye */
// what it would change, in full: the amounts, then every card whose text is different, then the rules it brings. c: uTchange()
const uChgHtml = (c, it) => {
  const am = c.amounts.map(a => `<span class="am ${a.b > a.a ? 'up' : 'dn'}"><em>${a.n}</em> ${a.a} <i>to</i> <b>${a.b}</b></span>`).join(''),
    cards = c.cards
      .map(
        k =>
          `<div class="cc">${uCardPic(k.id)}<span><b>${esc(k.n)}</b>${k.ca !== k.cb ? `<small class="${k.cb < k.ca ? 'up' : 'dn'}">Costs ${k.cb}, not ${k.ca}</small>` : ''}<s>${esc(k.a)}</s><span>${uTdiff(k.a, k.b)}</span></span></div>`
      )
      .join(''),
    more = c.cards.length > 2;
  return `<div class="chg">${am ? `<p class="ams">${am}</p>` : ''}${c.gain.map(l => `<p class="gn">${esc(l)}</p>`).join('')}${c.lose.map(l => `<p class="ls">You lose: ${esc(l)}</p>`).join('')}${it && !it.h ? (it.l || []).filter(l => c.K1.cards[GEAR.PATCH[l]?.card] && !c.cards.some(k => k.id === GEAR.PATCH[l].card) && uDead({ it, l }, GEAR.PATCH[l].card, c.slot)).map(l => `<p class="ls">Its line about ${esc(CARDS[GEAR.PATCH[l].card].n)} does nothing: you have that already.</p>`).join('') : ''}${cards ? (more ? `<details class="ccs"><summary>${c.cards.length} of your cards change</summary>${cards}</details>` : cards) : ''}${am || cards || c.gain.length ? '' : '<p class="dim">It changes nothing you use now.</p>'}</div>`;
};
// one find: the picture, its name and what it would change. What to do with it stands at the foot of the sheet (uFdo), so it is never below the fold. st: wear, keep or sell. Keep is what happens if nothing is touched
function uFind(it) {
  const F_ = acts._fs[it.id],
    st = F_.st,
    own = it.h && !h.hand;
  return `<article class="find r${it.r} ${st}" data-id="${it.id}"><header><span class="it r${it.r}">${itArt(it)}</span><span class="sp"><b class="nmx">${esc(GEAR.itemName(it))}</b><small>${uKindH(it)}</small>${F_.c.old ? `<small>${st === 'wear' ? 'Took the place of' : 'In place of'} ${esc(GEAR.itemName(F_.c.old))}</small>` : own ? '<small>You have nobody to give it to yet.</small>' : st === 'wear' ? '' : `<small class="emp">${uEmptySay(it, F_.c.slot)}</small>`}</span>${uWikiB('item', it.id, GEAR.itemName(it))}</header>${uChgHtml(F_.c, it)}</article>`;
}
// nothing is there now: said, because a place with nothing in it is the best reason to put something on
const uEmptySay = (it, sl) => {
  const k = GEAR.kind(it);
  return k === 'ring' ? (uTin('ring1') || uTin('ring2') ? 'Your second ring place is empty' : 'Both of your ring places are empty') : it.h ? 'They have none yet' : k === 'off' ? 'Your off hand is empty' : `You ${k === 'weapon' ? 'carry' : 'wear'} no ${U_KN[k].toLowerCase()} yet`;
};
const uFdo = it => {
  const st = acts._fs[it.id].st,
    b = (k, t) => `<button data-a="fdo" data-v="${k}" data-id="${it.id}" aria-pressed="${st === k}" class="${st === k ? 'on' : ''}">${t}</button>`;
  return `<div class="fdo" role="group" aria-label="What to do with ${esc(GEAR.itemName(it))}">${b('wear', st === 'wear' ? (it.h ? 'Given' : 'Worn') : it.h ? 'Give it' : 'Wear')}${b('keep', 'Keep')}${it.r > 3 ? '' : b('sell', `Sell <small>${GEAR.sell(it)} salt</small>`)}</div>`;
};
// more than one thing to decide: they stand in a row, and one of them at a time is open below. fi: the item's number in the list, or 'rig'
const U_FST = { wear: 'Wear', keep: 'Keep', sell: 'Sell' },
  uFstRow = (R, fi, pickN) =>
    `<div class="fst" role="tablist" aria-label="What you found">${R.map((it, i) => {
      const F_ = acts._fs[it.id],
        w = F_.st === 'wear' ? (it.h ? 'Given' : 'Worn') : U_FST[F_.st];
      return `<button class="bare fs1 is-${F_.st}" role="tab" data-a="fst" data-v="${i}" aria-selected="${fi === i}" aria-label="${esc(GEAR.itemName(it))}, ${w}${F_.seen ? '' : ', not looked at yet'}"><span class="it r${it.r}">${itArt(it)}${uTierTag(it)}${F_.seen || fi === i ? '' : '<span class="nwd"></span>'}</span><em>${w}</em></button>`;
    }).join(
      ''
    )}${pickN ? `<button class="bare fs1 rg" role="tab" data-a="fst" data-v="rig" aria-selected="${fi === 'rig'}" aria-label="A rig to choose"><span class="it">${uPic('sup/piercing', icon('gem'))}${fi === 'rig' ? '' : '<span class="nwd"></span>'}</span><em>A rig</em></button>` : ''}</div>`;
acts.fst = v => {
  uSkip();
  acts._go?.();
  acts._fi = v === 'rig' ? v : +v;
  sfx('tab');
  acts._end();
  const e = $('sheet').querySelector('.hw'),
    p = e?.querySelector('.fsr');
  if (p) e.scrollTop = innerHeight < 521 ? 0 : Math.max(0, p.offsetTop - 14);
};
// one of the finds is put on, and what the others would change is measured against what you wear now
const uFsee = () => {
    for (const id in acts._fs) if (acts._fs[id].st !== 'wear') acts._fs[id].c = uTchange(uFindIt(id));
  },
  uFwear = it => {
    const all = acts._fs,
      q = all[it.id];
    for (const id in all) if (all[id] !== q && all[id].st === 'wear' && all[id].c.slot === q.c.slot) all[id].st = 'keep';
    q.st = 'wear';
    uTwear(it, q.c.slot);
    uFsee();
  };
acts.fdo = (k, el) => {
  uSkip();
  acts._go?.();
  const it = uFindIt(el.dataset.id),
    q = it && acts._fs[it.id];
  if (!q || q.st === k) return;
  const was = q.st,
    all = acts._fs;
  if (was === 'wear') {
    const o = q.c.old;
    if (o && h.bag.includes(o)) uTwear(o, q.c.slot);
    else {
      const H = it.h ? h.hgear : h.gear;
      delete H[q.c.slot];
      h.bag.push(it);
      changed();
    }
  }
  q.st = k;
  if (k === 'wear') {
    uFwear(it);
    sfx('equip');
    buzz('place');
  } else sfx(k === 'sell' ? 'got' : 'card');
  uFsee();
  save();
  uTownBehind();
  uSameEnd(acts._end);
};
const uFindsDone = () => {
  let n = 0;
  for (const id in acts._fs || {}) {
    const it = uFindIt(id);
    if (it && acts._fs[id].seen) delete it.nw; // he has read it and decided: nothing asks him to look again
    if (it && acts._fs[id].st === 'sell' && h.bag.includes(it)) {
      h.bag.splice(h.bag.indexOf(it), 1);
      n += GEAR.sell(it);
    }
  }
  h.dust += n;
  acts._fs = {};
  if (n) {
    changed();
    toast(`Sold for ${n} salt`);
  }
  save();
};
// everything that is not an item, in one strip
const uPile = r => {
  const T = [];
  for (const c of r.charts || [])
    T.push({
      k: 'chart',
      key: '',
      art: ['chart/' + (ATL[c.cid]?.bio ?? 0), 'bio/' + (ATL[c.cid]?.bio ?? 0)],
      n: `${EG.chartName(c)}, tier ${c.t}`,
      c: 1,
      r: Math.min(2, c.r),
      b: c.t
    });
  for (const k of new Set(r.rigs || [])) T.push({ k: 'rig', key: k, art: ['sup/' + RIGS[k].ic], n: RIGS[k].n, c: r.rigs.filter(x => x === k).length, r: 2 });
  for (const k in r.cur) T.push({ k: 'cur', key: k, art: ['item/cur_' + k], n: CUR[k].n, c: r.cur[k], r: k === 'flux' ? 1 : 2 });
  for (const k in r.letters)
    T.push({ k: 'letter', id: k, key: k, art: ['letter/' + k], n: 'A letter from ' + LETTER[k].n.replace(/^The /, 'the '), c: r.letters[k], r: LETTER[k].w < 1 ? 3 : 2 });
  for (const k in r.lures) T.push({ k: 'lure', key: k, art: ['lure/' + k], n: LURE[k].n, c: r.lures[k], r: 1 });
  for (const k in r.keys) T.push({ k: 'key', key: k, art: ['item/' + (U_XK[k] || 'x_invite')], n: EG.keyName(k), c: r.keys[k], r: 3 });
  return T.sort((a, b) => b.r - a.r);
};
const uTile = t =>
  `<button class="it r${t.r} th-${t.k} tl" data-a="tinfo" data-k="${t.k}" data-key="${t.key}" data-v="${esc(t.n)}" data-id="${t.id || ''}" aria-label="${esc(t.n)}${t.c > 1 ? ', ' + t.c : ''}">${uPicL(t.art, '')}${t.c > 1 ? `<b class="n k-num">${t.c}</b>` : t.b ? `<b class="n k-num">${t.b}</b>` : ''}</button>`;
// everything you bring home, laid out: the small things in a quick run of notes, the finds right after them from least to best, and the best one held up. It fills the page the result stands on. Nothing is decided here
// what is what. big: his own finds, and what is better for whom he has hired, best first. low: gear for the hired hand that is no better, with the small things. stage: what is held up, in this order: Named and Kept that were not held up on the way, or else the one find that does most for him, if there is one. seen: ids of what was held up already
const uLayPlan = (R, seen) => {
  const W = new Map(
      R.map(it => {
        const s = it.h ? null : uPrize.strong(it, 1),
          c = uTchange(it),
          who = !!(h.hand && HIRES[h.hand]) || h.cls === 'binder',
          up = it.h ? who && uHandUp(it, c.old) : !!s || !c.old;
        return [it, { up, v: (it.r > 2 ? 1000 * it.r : 0) + (it.h ? (up ? 0.001 * it.t : 0) : s ? 10 + s[1] - s[0] : c.old ? 1 : 9) }];
      })
    ),
    v = it => W.get(it).v,
    sort = L => L.sort((a, b) => v(b) - v(a) || b.r - a.r || b.t - a.t),
    big = sort(R.filter(it => it.r > 2 || !it.h || W.get(it).up)),
    low = R.filter(it => !big.includes(it)),
    great = big.filter(it => it.r > 2 && !seen.has(it.id)),
    best = big.find(it => it.r < 3 && !it.h && W.get(it).up && !seen.has(it.id));
  return { big, low, stage: great.length ? great.reverse() : best ? [best] : [], up: it => W.get(it).up };
};
const uLayHtml = (P, T, salt) => {
  const fig = (it, i) =>
      `<figure class="hl1 r${it.r} ${P.up(it) || it.r > 2 ? '' : 'hlo'} ${i ? '' : it.r > 2 || P.stage.includes(it) ? 'hbs' : ''}" data-i="${i}" data-id="${it.id}" style="--pc:${BEATS.HEX[it.r]}"><span class="hla">${itArt(it)}</span><figcaption><b>${esc(GEAR.itemName(it))}</b><small>${uKindH(it)}</small></figcaption></figure>`,
    tile = (r, k, pic, n, c = 0) => `<span class="hl2 r${r} th-${k}" style="--pc:${BEATS.HEX[r]}"><span class="hla">${pic}${c > 1 ? `<b class="k-num">${c}</b>` : ''}</span><small>${esc(n)}</small></span>`,
    S = [
      salt ? `<span class="hl2 slt r2" data-n="${salt}" style="--pc:${BEATS.HEX[2]}"><span class="hla">${uPic('item/x_salt')}</span><small><b class="k-num">${num(salt)}</b> salt</small></span>` : '',
      ...T.map(t => tile(t.r, t.k, uPicL(t.art, ''), t.n.replace(/^A letter from (the )?/, 'Letter, ').split(',').slice(0, 2).join(','), t.c)),
      ...P.low.map(it => tile(1, 'low', itArt(it), GEAR.itemName(it)))
    ];
  return `<section class="hbrt n${Math.min(5, P.big.length)}" aria-label="What you brought home">${P.big.length ? `<div class="hli">${P.big.map(fig).join('')}</div>` : ''}${S.some(Boolean) ? `<div class="hls">${S.join('')}</div>` : ''}</section>`;
};
// However much it is, it takes about as long: each row has its time (BEATS.LAY), and the more there is the closer it comes. A tap puts down all of it, and what is held up is held up then
let uLaid = null; // { hurry }: while it is being laid
function uLayOut(P, seen, done) {
  revealT.forEach(clearTimeout);
  revealT = [];
  const later = (f, s) => revealT.push(setTimeout(f, calm() ? 0 : s * 1000)),
    S = $('sheet'),
    K = BEATS.LAY,
    small = [...S.querySelectorAll('.hl2')],
    at = it => S.querySelector(`.hl1[data-id="${it.id}"]`),
    rest = P.big.filter(it => !P.stage.includes(it)).reverse(),
    end = () => {
      uLaid = null;
      later(done, 0.2);
    };
  // one after another on the stage. What is worn there is worn: he need not say it again on the next page
  const stage = i => {
    const it = P.stage[i],
      b = it && at(it);
    if (!b) return end();
    seen.add(it.id);
    const put = !it.h && it.r < 4 && !uShutT('gear') && uPrize.strong(it, 1) && acts._fs[it.id],
      on = () => {
        if (!put || acts._fs[it.id].st === 'wear') return;
        uFwear(it);
        save();
      };
    let keep = 0;
    uPrize.show(uPrize.item(it), {
      to: () => b.querySelector('.hla'),
      ...(put ? { go: 'Wear it now', alt: ['Keep it for later', () => { keep = 1; }] } : {}),
      done: () => {
        if (!keep) on();
        b.classList.remove('due');
        b.classList.add('sh', 'fast');
        later(() => stage(i + 1), 0.3);
      }
    });
  };
  const lay = b => b.classList.add('sh');
  let t = 0.2,
    step = Math.min(K.small, K.smalls / Math.max(1, small.length));
  small.forEach((b, i) => {
    later(() => {
      lay(b);
      if (b.dataset.n) uCount(b.querySelector('b'), +b.dataset.n, 0, 420);
      BEATS.tick(i, small.length, { x: 0.2 + (0.6 * (i % 6)) / 5 });
      buzz('tap');
    }, t);
    t += b.dataset.n ? 0.3 : step;
  });
  t += small.length ? 0.15 : 0;
  step = Math.min(K.find, K.finds / Math.max(1, rest.length));
  // the place of what is held up is lit before it is there
  if (P.stage.length) later(() => P.stage.forEach(it => at(it)?.classList.add('due')), t);
  rest.forEach((it, i) => {
    const up = P.up(it);
    later(() => {
      const b = at(it);
      if (!b) return;
      lay(b);
      it.r > 2 ? BEATS.land(3) : (BEATS.tick(i + 2, rest.length + 2), up && BEATS.land(2));
    }, t);
    t += step;
  });
  if (P.stage.length) t += 0.25;
  later(() => stage(0), t);
  uLaid = {
    hurry() {
      if (uPrize.up()) return;
      revealT.forEach(clearTimeout);
      revealT = [];
      for (const b of [...small, ...rest.map(at)]) b?.classList.add('sh', 'fast');
      BEATS.land(2);
      for (const it of P.stage) if (!at(it)?.classList.contains('sh')) at(it)?.classList.add('due'); // tapped before their places were lit
      const i = P.stage.findIndex(it => !at(it)?.classList.contains('sh'));
      i < 0 ? end() : later(() => stage(i), 0.15);
    }
  };
}
// letters go to their sets: the bar of each fills to where it is now
function uSetsFill() {
  const L = [...$('sheet').querySelectorAll('.set[data-n]')];
  L.forEach((row, i) =>
    setTimeout(
      () => {
        if (!row.isConnected) return;
        const full = row.classList.contains('full');
        row.querySelector('.k-track i').style.width = row.dataset.to + '%';
        row.querySelector('.k-num').textContent = row.dataset.n;
        row.classList.add('hit');
        full ? BEATS.land(3) : BEATS.tick(i, L.length);
      },
      calm() ? 0 : 450 + i * 200
    )
  );
}
const uSkip = () => {
  revealT.forEach(clearTimeout);
  revealT = [];
  uLaid = null;
  if (typeof uGrw !== 'undefined') uGrw?.kill();
  uPrize.kill();
};
// ---------- the tideline: it rises over the screen on the way out (harbour.js) and drains off it on the way home ----------
// Words that stand in it are cut like the wordmark: dry above the line, and below it a stack of thin slices that lean and sway. Everything moves by transform, and each copy of the words is moved back by as much as its frame moves, so the words stand still while the line goes through them.
function uTide(cls, y0, txt, at, fs, deep) {
  const el = document.createElement('div'),
    H = innerHeight,
    bh = Math.max(2, Math.round(fs * 0.034)),
    N = 16,
    u = i => ((i * bh) / fs) * 19,
    w = `style="left:${at.x}px;width:${at.w}px;font-size:${fs}px;top:`,
    say = `${esc(txt)}</p>`;
  el.className = 'lau ' + cls;
  el.innerHTML = `<i class="sk"></i><div class="up"><p ${w}${at.y}px">${say}</div><div class="wt" aria-hidden="true"><i class="bd"></i><i class="dp" style="opacity:${deep}"></i><i class="ra"></i><i class="ra b"></i><i class="ra c"></i><i class="mo"></i><i class="gl"></i><i class="wv w2"></i><i class="wv w1"></i><i class="ln"></i>${Array.from({ length: N }, (_, i) => `<b style="top:${i * bh + 1}px;height:${bh - (i === 8 || i === 12 ? bh * 0.5 : 0)}px;--s:${(fs * (0.03 + 0.012 * u(i) + 0.05 * Math.sin(u(i) * 1.15))).toFixed(1)}px;--a:${(fs * (0.012 + 0.005 * u(i))).toFixed(1)}px;--i:${u(i).toFixed(2)};color:${i < 4 ? '#a9ded6' : i < 10 ? '#78cfc4' : '#569f99'};opacity:${(1 - u(i) * 0.055).toFixed(2)}"><p ${w}${at.y - i * bh - 1}px">${say}</b>`).join('')}</div>`;
  document.body.append(el);
  const up = el.querySelector('.up'),
    wt = el.querySelector('.wt'),
    T = [[up, y => y - H], [up.firstChild, y => H - y], [wt, y => y], ...[...wt.querySelectorAll('p')].map(p => [p, y => -y])],
    put = (y, z, ms, easing) => {
      for (const [e, f] of T) e.animate([{ transform: `translateY(${f(y)}px)` }, { transform: `translateY(${f(z)}px)` }], { duration: ms, easing, fill: 'both' });
    };
  put(y0, y0, 0);
  const op = (q, a, b, duration, delay = 0) => {
    const e = q ? el.querySelector(q) : el;
    return e?.animate([{ opacity: a ?? getComputedStyle(e).opacity }, { opacity: b }], { duration, delay, fill: 'both', easing: 'ease-out' });
  };
  return {
    el,
    op,
    go(z, ms, ease) {
      const y = new DOMMatrix(getComputedStyle(wt).transform).m42;
      put(y, z, ms, ease);
    }
  };
}
// the way home: the fight goes under, then the line falls and what you brought back is standing there dry
function uDrain() {
  const s = $('sheet'),
    t = s.querySelector('.hw h1'),
    f = $('fight');
  if (document.hidden || $('ov').hidden || !/\b(uhaul|grw)\b/.test(s.className) || !t || document.querySelector('.lau')) return;
  $('ov').className = 'swap';
  sfx('tide_down');
  const r = t.getBoundingClientRect(),
    H = innerHeight,
    T = uTide('home', -14, t.textContent, { x: r.x, y: r.y, w: r.width }, parseFloat(getComputedStyle(t).fontSize), 1),
    still = calm();
  let gone = 0;
  if (!C) {
    f.hidden = false;
    f.classList.add('sunk');
  }
  t.style.visibility = 'hidden';
  const dry = () => {
      t.style.visibility = '';
      T.el.querySelector('.up').style.visibility = 'hidden';
    },
    off = () => {
      if (!f.classList.contains('sunk')) return;
      f.classList.remove('sunk');
      if (!C) f.hidden = true;
    },
    end = ms => {
      if (gone) return;
      gone = 1;
      off();
      if (still) {
        dry();
        T.op('', null, 0, ms).onfinish = () => T.el.remove();
        return;
      }
      T.go(H + 40, ms, 'cubic-bezier(.36,.16,.62,.94)');
      setTimeout(() => {
        dry();
        T.el.remove();
      }, ms);
    };
  T.op('', 0, 1, 200);
  setTimeout(off, 210);
  setTimeout(() => end(still ? 260 : 1000), 215);
  T.el.onclick = () => {
    if (!gone) return end(still ? 160 : 420);
    if (!still) {
      T.go(H + 40, 220, 'ease-out');
      setTimeout(() => {
        dry();
        T.el.remove();
      }, 220);
    }
  };
}
// ---------- what Dot says after a fall (hints.js): two things at most, and by each the way to where one could do something about it ----------
const uTipsOf = (run, dry) => HINTS.of(h, run, { dry, open: k => !uShutT(k) }),
  uTips = (L, cl = '') => (L.length ? `<section class="tips ${cl}" aria-label="What Dot says"><img src="assets/ui/dot_s.webp" alt="Dot"><div>${L.map(([s, go, t]) => `<p><span>${esc(s)}</span><button class="k-text" data-a="tipgo" data-v="${esc(go)}">${esc(t)}</button></p>`).join('')}</div></section>` : '');
acts.tipgo = v => {
  const [, k, id] = /^(\w+):?(.*)$/.exec(v || '') || [];
  if (HINTS.followed(h, v)) save();
  /* a page of the encyclopaedia lies over whatever is there. Anything else is a place in town */
  if (id && k !== 'tree') return uWiki(k, id);
  if ($('deep')) uDeepOff();
  if ($('sheet').classList.contains('uhaul')) takeGem();
  shut();
  if (k === 'tree' && id) return acts.toplace(id);
  if (k === 'practise') {
    const t = h.tip?.r?.t || 1;
    town('skills');
    acts.bldk();
    bdS.t = clamp(t, 1, Math.min(16, h.maxTier));
    return uSame(uBuilds);
  }
  town(k === 'out' ? 'atlas' : k);
};
// a rig to choose: three that fit the cards you play
const uRigBtn = (k, a) => {
  const on = h.deck.filter(c => c && RIGS[k].ok(CARDS[c]));
  return `<div class="pkr"><button data-a="rgsel" data-v="${k}" data-k="${a}" aria-pressed="${uRgOn === k}" class="${uRgOn === k ? 'on' : ''}">${uRigPic(k)}<b>${RIGS[k].n}</b><span>${esc(RIGS[k].d)}</span><small>For ${esc(
    on
      .slice(0, 3)
      .map(c => CARDS[c].n)
      .join(', ')
  )}${on.length > 3 ? ` and ${on.length - 3} more` : ''}</small></button>${uWikiB('rig', k, RIGS[k].n)}</div>`;
};
let uJust = null; // the rig taken on this screen
let uRgOn = null; // the one touched, not taken yet: one tap shows, the button takes, because it cannot be changed afterwards
const uRgTake = a => `<button class="go sp" data-a="${a}" ${uRgOn && h.pick?.includes(uRgOn) ? `data-v="${uRgOn}">Take ${esc(RIGS[uRgOn].n)}` : 'disabled>Choose one'}</button>`;
acts.rgsel = (k, el) => {
  uSkip();
  uRgOn = k;
  sfx('tab');
  buzz('tap');
  const s = $('sheet');
  for (const b of s.querySelectorAll('[data-a=rgsel]')) (b.classList.toggle('on', b.dataset.v === k), b.setAttribute('aria-pressed', b.dataset.v === k));
  const t = s.querySelector('.rgtk');
  if (t) t.innerHTML = uRgTake(el.dataset.k);
};
// C is over, or was left. Everything goes into the character first, then it is shown
function finish(run = C) {
  if (!run || uEnded === run) return;
  if (run.map.down) {
    uEnded = run;
    HB.S.under = 1;
    uDownEnd(run);
    HB.S.under = 0;
    return;
  }
  if (run.map.practice) {
    uEnded = run;
    uPracticeEnd(run);
    return;
  }
  const M = run.map,
    left = !run.over || !!M.left,
    why = left ? [] : uTipsOf(run),
    ex = !left && run.over === 'won' && run.S.aim?.k === 'strip' ? run.S.aim.n - run.S.aim.need : 0, // crates past what the map asked, and what they paid (AIMS.pay)
    best0 = P0?.might;
  uEnded = run;
  // how near it was, before the map is put away
  const fell = !left && run.over !== 'won' && !run.S.away && !M.open ? Run.left(run) : null,
    by = run.S.by;
  const r = settle(h, run);
  h.failed = r.won || M.open ? null : M.id;
  music(r.won ? 'win' : 'lose');
  buzz(r.won ? 'good' : 'deny');
  changed();
  C = null;
  uJust = null;
  if (typeof uCoachHide === 'function') uCoachHide();
  if (r.opens.length) h.news = { from: r.lv.from, to: h.lvl, opens: r.opens };
  else delete h.news;
  const T = uPile(r),
    held = new Set([...run.S.got.filter(g => g.sh), ...(run.w.o?.hz || [])].filter(g => g.it).map(g => g.it.id)),
    plan = uLayPlan(r.items, held),
    /* the page where he decides has them in the same order, best first */ R = [...plan.big, ...plan.low];
  acts._r = { M, r };
  acts._fi = null;
  acts._fs = Object.fromEntries(R.map(it => [it.id, { st: 'keep', c: uTchange(it) }]));
  save(1);
  const lure1 = (k => (k && h.ledger.n.lure === 1 ? k : null))(Object.keys(r.lures || {})[0]);
  let first = 1,
    keepA = r.won && !M.open && typeof FRONT !== 'undefined' && FRONT.mayKeep();
  const bigs = uGains(r.opens).filter(uBigGain),
    top = n =>
      `<header><p class="k-lab">${M.open ? (r.won ? 'Home again' : left ? 'You left the fight' : 'You fell') : r.won ? 'Map cleared' : run.S.away ? 'He got away' : left ? 'You left the map' : 'You fell'}</p><h1>${esc(M.n)}</h1><p class="hf"><span>${r.turns} turn${r.turns === 1 ? '' : 's'}</span><span>${r.kills} beaten</span><span class="t-salt"><b class="k-num" id="ht">${num(n)}</b> salt</span></p>${fell ? `<p class="felt">${esc(uLeftT(fell, by))}</p>${uLeftB(fell)}` : ''}`;
  // the first page: the result, the bar filling, a level held up when there is one (moments.js), and then everything he brings home laid out under it. One button, and only then what to do with it
  acts._first = () => {
    const V = r.lv;
    sheet(
      `<div class="hw g1 ${r.won ? '' : 'lost'}" style="--bio:url(assets/bio/${M.bio}.webp)">${top(calm() ? r.salt : 0)}${uXpRow(V.from, clamp(V.x0, 0, 1))}</header>${bigs.length ? `<section class="grow" hidden aria-label="What opened">${bigs.map((o, i) => `<div class="opw" data-lv="${o.lv ?? 0}" style="--i:${i}">${uOpenedHtml(o)}</div>`).join('')}</section>` : ''}</div><div class="foot endr"><p class="hint" id="hnh">Tap to skip</p><button class="go sp" data-a="mnext" id="hnx" hidden>Next</button></div>`,
      `full uhaul grw ${r.won ? '' : 'lost'}`,
      1
    );
    if (!calm()) setTimeout(() => uCount($('ht'), r.salt), 700);
    // the map itself is the first thing he is given: its name lands as the water leaves it
    if (r.won && !M.open) setTimeout(() => $('sheet').classList.contains('grw') && ($('sheet').querySelector('.hw')?.classList.add('won1'), BEATS.land(3)), calm() ? 0 : 620);
    let laid = !(T.length + R.length + r.salt);
    const fit = () => {
        const S = $('sheet').querySelector('.hw');
        if (!S?.querySelector('.hbrt')) return;
        // all of it in view at once, on any screen
        for (const [k, c] of [[1], [0.85], [0.7], [0.7, 'c1'], [0.56, 'c1'], [0.42, 'c1'], [0.56, 'c1 c2'], [0.42, 'c1 c2']]) {
          S.style.setProperty('--hk', k);
          S.querySelector('.hbrt').className = S.querySelector('.hbrt').className.replace(/ c[12]/g, '') + (c ? ' ' + c : '');
          if (S.scrollHeight <= S.clientHeight + 1) break;
        }
      },
      next = () => {
        $('hnh')?.remove();
        const b = $('hnx');
        if (b) b.hidden = false;
        fit();
      },
      lay = () => {
        laid = true;
        const S = $('sheet').querySelector('.hw');
        if (!S) return;
        S.querySelector('.grow')?.remove();
        S.insertAdjacentHTML('beforeend', uLayHtml(plan, h.pick?.length && !uJust ? [{ k: 'rig', key: '', art: ['item/cur_radiant'], n: 'A rig to choose', c: 1, r: 2 }, ...T] : T, r.salt));
        if (!$('hnh')) $('hnx').insertAdjacentHTML('beforebegin', '<p class="hint" id="hnh">Tap to skip</p>');
        $('hnx').hidden = true;
        fit();
        uLayOut(plan, held, next);
      };
    // to the page where he decides, from wherever this one stands
    acts._go = () => $('sheet').classList.contains('grw') && acts._end();
    acts._loot = () => (laid ? acts._end() : lay());
    // a tap on the page puts everything down at once
    acts._hurry = () => {
      if (uGrw) return uGrw.skip();
      if (laid) uLaid?.hurry();
    };
    uGrow(r, cut => {
      if (!$('sheet').classList.contains('grw')) return;
      if (cut && bigs.length) {
        $('sheet').querySelector('.grow').hidden = false;
        return next();
      }
      acts.mnext();
    });
  };
  acts._end = () => {
    acts._loot = acts._go = null;
    const mv = first && !calm(),
      pickN = !!h.pick?.length && !uJust,
      post = !uShutT('post'),
      sets = post ? Object.keys(r.letters).map(id => ({ id, L: LETTER[id], have: h.letters[id] || 0, n: r.letters[id] })) : [],
      g = (GOAL.ensure(h), uGoal(h)) /* the harbour would find him the same chart a moment later, and then say another step */,
      trk = (n, a, b, art, cl = '', x = '') =>
        `<div class="set ${cl}" ${x}>${art}<span class="sp"><span class="sr"><b>${esc(n)}</b><em class="k-num">${a}</em></span><span class="k-track"><i style="width:${b}%"></i></span></span></div>`,
      /* a shore, a corner or the bell has a page of its own in the harbour (uRise), the way down its own sight: this is for the rest */ back = GOAL.big(r.rise).length ? '' : GOAL.back(r.rise),
      next = r.won || M.open || left || h.cardPick || h.tryC?.due ? null : uStraight?.(g), // straight back into a fight, and which
      rose = back ? `<p class="unt sea"><b>${esc(uCap1(back))}.</b></p>` : '',
      notes = r.notes.filter(n => !(/letter from/.test(n) && !post) && !(/Soundings/.test(n) && uShutT('sound'))),
      near = EG.nearly(h)
        .filter(n => !(n.go === 'letters' && (!post || sets.some(q => n.art === 'letter/' + q.id))))
        .slice(0, 3),
      small = uGains(r.opens).filter(o => !uBigGain(o));
    let fi = acts._fi;
    if (fi === 'rig' ? !pickN : !R[fi]) fi = R.length ? 0 : pickN ? 'rig' : null;
    acts._fi = fi;
    const it = R[fi],
      rows = R.length + (pickN ? 1 : 0) > 1;
    if (it) acts._fs[it.id].seen = 1;
    if (keepA && !pickN && !DB._kept) {
      DB._kept = 1;
      save();
    }
    sheet(
      `<div class="hw once ${r.won ? '' : 'lost'} st1" style="--bio:url(assets/bio/${M.bio}.webp)">${top(r.salt)}${uXpRow(h.lvl, clamp(h.xp / xpNeed(h.lvl), 0, 1))}${ex > 0 ? `<p class="exc"><b>${uPl(ex, 'crate')} more than asked:</b> ${Math.round(AIMS.K.strip.pay * ex * 100)}% more salt${ex > 1 ? `, ${uPl(Math.floor(ex / 2), CUR.graft.n)}` : ''}.</p>` : ''}${r.won ? '' : `<p class="keep">${M.open ? 'You keep what you took to a landing, and all of the experience.' : 'You keep what you picked up, and part of the salt and experience.'}</p>`}</header>${uTips(why.map(w => [w.s, w.go, w.t]))}
    ${T.length || rows ? `<div class="fsr">${rows ? uFstRow(R, fi, pickN) : ''}${T.length ? `<div class="spoils"><div class="bag">${T.map(t => uTile(t)).join('')}</div></div>` : ''}</div>` : ''}
    <div class="fnds">${it ? uFind(it) : R.length || pickN || T.length ? '' : '<p class="dim cen">Nothing to wear this time.</p>'}${fi === 'rig' ? `<section class="find"><header class="rgh"><span class="sp"><b>Choose a rig</b><small>It changes how one card lands. ${uShutT('skills') ? '' : 'You put it on in Skills.'}</small></span></header><div class="pick rigs">${h.pick.map(k => uRigBtn(k, 'gp')).join('')}</div></section>` : ''}</div>
    <div class="aft">${uJust ? `<div class="took">${uRigPic(uJust)}<div><b>${RIGS[uJust].n}</b><span class="dim">Waits for you in Skills</span></div></div>` : ''}${
      small.length
        ? `<section class="gsm" aria-label="To spend">${small
            .map(o => {
              const k = uOpGo(o);
              return uOpenedHtml(o, 'x', !pickN && k && !uShutT(k) ? k : '');
            })
            .join('')}</section>`
        : ''
    }${keepA && !pickN ? `<button class="bare k-line swr keepl" data-a="keepgo"><span>Keep ${esc(uName(h))} on every device<small>Saved in this browser only. An account is free.</small></span><i class="uarw" aria-hidden="true"></i></button>` : ''}${rose}${FOLK.after(r)}${notes.map(n => `<p class="unt">${esc(n)}</p>`).join('')}${lure1 ? `<p class="unt">${esc(`Your first lure: ${LURE[lure1].n}. ${LURE[lure1].d} ${uLureHow()}`)}</p>${uWhat('lure', 'What is a lure?')}` : ''}${r.rough ? uWhat('rough', 'What is a Rough mark?') : ''}${
      sets.length
        ? `<section class="sets">${sets
            .map(s => {
              const n = s.L.need,
                full = s.have >= n,
                t = v => Math.min(100, (v / n) * 100);
              return trk(
                `Letters from ${s.L.n.replace(/^The /, 'the ').split(',')[0]}`,
                !mv && full ? 'Ready' : `${Math.min(n, mv ? Math.max(0, s.have - s.n) : s.have)} of ${n}`,
                t(mv ? s.have - s.n : s.have),
                uPicL(['letter/' + s.id], ''),
                full ? 'full' : '',
                `data-id="${s.id}" data-to="${t(s.have)}" data-n="${full ? 'Ready' : `${s.have} of ${n}`}"`
              );
            })
            .join('')}</section>`
        : ''
    }${pickN || !uMightOn() || !g ? '' : `<p class="nxg"><small>Next</small>${esc(g.say)}</p>`}${pickN || !uMightOn() ? '' : `<div class="hlw">${uDrw('hl', 'Progress')}<section class="near">${near.map(n => trk(n.n, n.done && n.go === 'letters' ? 'Ready' : `${num(n.have)} of ${num(n.need)}`, Math.min(100, (n.have / n.need) * 100), n.art ? uPicL([n.art], '') : '')).join('')}</section></div>`}</div></div>
    <div class="foot endr">${it ? uFdo(it) : ''}${pickN ? (fi === 'rig' ? `<span class="rgtk">${uRgTake('gp')}</span>` : '<button class="go sp" data-a="fst" data-v="rig">Choose a rig</button>') : `${(r.won && r.first) || (h.st.maps < 3 && r.won) ? '' : `<button class="k-text" data-a="${next ? 'straight' : 'again'}"${next ? ` aria-label="${esc(`${next.say}: ${next.n}`)}"` : ''}>${next ? next.say : M.open ? 'Go out again' : r.won ? 'Run it again' : 'Try again'}</button>`}<button class="go sp" data-a="done">${h.cardPick ? 'Choose a card' : 'To the harbour'}</button>`}</div>`,
      `full uhaul ${r.won ? '' : 'lost'} ${uOpen('hl') ? 'more' : ''}`,
      1
    );
    if (first) {
      first = 0;
      if (mv) uSetsFill();
    }
  };
  F?.stop?.();
  if (r.won && !M.open) justDone = M.id;
  const keep = justDone;
  HB.S.under = 1; // the harbour is only drawn beneath the page: nothing arrives there yet
  town('atlas');
  HB.S.under = 0;
  justDone = keep;
  acts._first();
  queueMicrotask(uDrain); // after whoever called this has finished, because leaving for the title closes the haul again
}
// how near a fall was, in a sentence or two (Run.left), and what a boss had left as a bar
const uLeftT = (l, by) => {
    if (!l) return '';
    const some = (n, one, many) => (n === 1 ? one : `${SAYS.num(n)} ${many}`),
      low = s => s.replace(/^The /, 'the '),
      /* a monster of a kind is one of many, whoever has a name of his own is not */ kind = n => Object.values(FOES).some(f => !f.rival && f.n === n),
      one = l.one && (kind(l.one) ? 'the ' + l.one : low(l.one)),
      late = l.late ? `, and ${l.late} more ${l.late === 1 ? 'was' : 'were'} on the way` : '',
      same = l.boss && l.boss === by,
      who = !by || same ? '' : by === PROPS.keg.n ? 'A powder keg went off last.' : `${kind(by) ? (/^[AEIOU]/.test(by) ? 'An ' : 'A ') : ''}${by} struck last.`,
      how =
        l.k === 'strip' ? (l.aim >= l.of ? `${l.aim} crates were up, and ${l.of} were enough.` : `${l.aim} of ${l.of} crates were up.`)
        : l.k === 'hold' ? `The winch had turned ${l.aim} of ${l.of} times.`
        : l.boss ? (same ? `${l.boss} struck last, and had ${l.pc}% life left.` : `${l.boss} had ${l.pc}% life left.`)
        : one ? (late ? `${uCap1(one)} had ${l.pc}% life left${late}.` : `Only ${one} was left, with ${l.pc}% life.`)
        : l.n ? `${l.n} of them were still standing${late}.`
        : '',
      ahead = [l.more ? some(l.more, 'one more company', 'more companies') : '', l.end && low(l.end)].filter(Boolean).join(' and ');
    return [who, how, ahead && `Still ahead: ${ahead}.`].filter(Boolean).join(' ');
  },
  uLeftB = l => (l?.boss ? `<div class="felb" role="img" aria-label="${esc(l.boss)}, ${l.pc}% life left"><i style="width:${l.pc}%"></i></div>` : '');
// draws the same sheet again without losing its place
const uSameEnd = f => {
  const y = $('sheet').querySelector('.hw')?.scrollTop || 0,
    o = [...$('sheet').querySelectorAll('.find')].filter(e => e.querySelector('details[open]')).map(e => e.dataset.id);
  f();
  const e = $('sheet').querySelector('.hw');
  if (e) e.scrollTop = y;
  for (const id of o) $('sheet').querySelector(`.find[data-id="${id}"] details`)?.setAttribute('open', '');
};
$('sheet').addEventListener('click', e => {
  if ($('sheet').classList.contains('grw') && !e.target.closest('[data-a]')) acts._hurry?.();
});
acts.gp = k => {
  uSkip();
  acts._go?.();
  if (!takeRig(h, k)) return;
  uJust = k;
  uRgOn = null;
  BEATS.land(3);
  acts._fi = null;
  changed();
  save();
  uSameEnd(acts._end);
};
const uTownBehind = () => {
  const k = justDone;
  town();
  justDone = k;
}; // redraws the harbour under the haul
const takeGem = () => {
  uSkip();
  uFindsDone();
  delete h.news;
  save();
};
// the page was closed before a rig was chosen, so the choice waits
acts.gpick = k => {
  if (!takeRig(h, k)) return;
  uRgOn = null;
  sfx('boon');
  changed();
  save();
  shut();
  town();
  toast(RIGS[k].n + ' is in Skills');
};
// what the last map still owes you: a level that was not read, a rig
const uOwed = () => {
  if (h && h.news && !$('load').hidden) return setTimeout(uOwed, 300);
  if (h?.news) {
    const n = h.news;
    delete h.news;
    save();
    if (n.opens?.length && !$('town').hidden) return uLevelMoment({ from: n.from, to: clamp(n.to | 0, 1, GEAR.CAP), opens: n.opens }, uOwed);
  }
  if (h?.pick?.length && $('ov').hidden && !$('town').hidden)
    sheet(
      `<h2>Choose a rig</h2><p class="dim">From your last map. It changes how one card lands.</p><div class="pick rigs">${h.pick.map(k => uRigBtn(k, 'gpick')).join('')}</div><div class="foot"><span class="rgtk">${uRgTake('gpick')}</span></div>`,
      'cloth',
      1
    );
  else if (h?.tryC?.due && $('ov').hidden && !$('town').hidden) uTryAsk();
  else if (h?.cardPick && $('ov').hidden && !$('town').hidden) uCardPick();
  else if (FOLK.due() && uRoseDue()) FOLK.wait(); // the sea has the word on this visit. What they give stands on the Next line, and their window is lit
  else if (FOLK.due() && $('ov').hidden && !$('town').hidden) FOLK.gift(); // from somebody you brought home (folk.js)
};
// ---------- after the first map won and after the second: two cards, one to keep (engine.js dealCards). It waits in the save, so it is asked again until it is answered ----------
const uCpFace = (k, a, small) => {
  const x = GEAR.kit({ ...h, deck: [k], cards0: [...(h.cards0 || []), k] }),
    c = x.cards[k],
    t = uCardSay(x, k);
  return `<button class="kd bare t-${c.ty} ${small ? 'cp4' : 'cp2'}" data-a="${a}" data-v="${k}" aria-label="${esc(`${c.n}, ${uPl(c.cost, 'breath', 'breath')}. ${t}`)}"><span class="kart">${uPic(uCardArt(k), icon('cards'))}</span>${uCost(c)}<span class="kdb">${small ? '' : `<small>${U_TY[c.ty] || ''}</small>`}<b class="kdn">${esc(c.n)}</b><span class="kdt">${small ? '' : uTx(t)}</span></span></button>`;
};
function uCardPick() {
  sheet(
    `<div class="cpk"><header><h2>Choose a card</h2><p class="dim">It is yours to keep.${h.cp ? '' : ' After your next win you choose again.'}</p></header><div class="cpr">${h.cardPick.map(k => uCpFace(k, 'ctake')).join('')}</div></div>`,
    'full cpks',
    1
  );
}
acts.ctake = k => {
  const o = takeCard(h, k);
  if (!o) return;
  changed();
  save(1);
  if (o.in) {
    shut();
    town();
    toast(`${CARDS[k].n} is in your deck`);
    sfx('equip');
    return uOwed();
  }
  uCardFull(k);
};
// the deck is full: which card makes room
const uIsGuard = k => CARDS[k]?.ty === 'guard';
// Which makes room is his choice: at first the one least of what he wears and has taken goes with (lines on his things, rigs, places of the tree, other cards of the same place), among equals the same sort, then the last, and never his only Guard card. What goes out and what comes in is written out below, and after the next map he says which of the two stays (engine.js: tryCard, sayTry)
let uTryOut = null;
const uTryFirst = k => {
    const G = h.deck.filter(uIsGuard),
      L = h.deck.filter(d => uIsGuard(k) || G.length > 1 || !uIsGuard(d));
    const tied = d => Object.values(h.gear).filter(it => it && (it.l?.some(x => GEAR.PATCH[x]?.card === d) || GEAR.uOf(it).some(u => GEAR.NAMED[u]?.p?.[d]))).length + (h.rigs?.[d]?.length || 0) + (P0?.K.wk || []).filter(q => q.at && q.cd.includes(d)).length +
        [...h.deck, k].filter(x => x && x !== d && CLASSW[h.cls].some(w => WORKS[w].ok(FT.make(x)) && WORKS[w].ok(FT.make(d)))).length,
      few = Math.min(...L.map(tied)),
      F = L.filter(d => tied(d) === few);
    return F.findLast(d => CARDS[d].ty === CARDS[k].ty) || F.at(-1) || h.deck.at(-1);
  },
  uTryRow = (k, w) => {
    const x = GEAR.kit({ ...h, deck: [k], cards0: [...(h.cards0 || []), k] });
    return `<p><small>${w}</small><b>${esc(CARDS[k].n)}</b><span>${uTx(uCardSay(x, k))}</span></p>`;
  };
function uCardFull(k, out = uTryFirst(k)) {
  uTryOut = out;
  const none = !uIsGuard(k) && uIsGuard(out) && h.deck.filter(uIsGuard).length < 2;
  sheet(
    `<div class="cpk two2 try"><header><h2>${esc(CARDS[k].n)} is yours</h2><p class="dim">Try it on your next map. One card makes room, and after the map you choose which of the two stays.</p></header><div class="cpr r4">${h.deck.map(d => uCpFace(d, 'cout', 1).replace('data-v=', `aria-pressed="${d === out}" data-k="${k}" data-v=`)).join('')}</div><div class="cpt">${uTryRow(k, 'Comes in')}${uTryRow(out, 'Makes room')}${none ? '<p class="cwn">Your deck would have no Guard card.</p>' : ''}</div></div><div class="foot"><button class="sp" data-a="cput">Leave my deck as it is</button><button class="go sp" data-a="cput" data-k="${k}">Try it</button></div>`,
    'full cpks',
    1
  );
}
acts.cout = (out, el) => {
  sfx('ui');
  uCardFull(el.dataset.k, out);
  for (const e of document.querySelectorAll('.cpk.try .cp4')) e.style.animation = 'none';
};
acts.cput = (_, el) => {
  const k = el?.dataset?.k;
  if (k && tryCard(h, k, uTryOut)) {
    changed();
    save(1);
    BEATS.mine(2);
    toast(CARDS[k].n + ' comes along on your next map');
  }
  shut();
  town();
  uOwed();
};
// that map is over: which of the two stays
function uTryAsk() {
  const { k, out, n } = h.tryC;
  sheet(
    `<div class="cpk"><header><h2>Which one stays?</h2><p class="dim">${n ? `You played ${esc(CARDS[k].n)} ${n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'}.` : `You did not play ${esc(CARDS[k].n)} this time.`} Tap the card you want in your deck. ${uShutT('skills') ? 'The other one is still yours.' : 'The other one waits in Skills.'}</p></header><div class="cpr">${[k, out].map(q => uCpFace(q, 'ctry')).join('')}</div></div>`,
    'full cpks',
    1
  );
}
acts.ctry = k => {
  if (!sayTry(h, k)) return;
  changed();
  save(1);
  sfx('place');
  toast(CARDS[k].n + ' stays in your deck');
  shut();
  town();
  uOwed();
};
acts.done = () => {
  takeGem();
  shut();
  town('atlas');
  uOwed();
};
acts.again = () => {
  takeGem();
  shut();
  town('atlas');
  if (acts._r?.M.open) return HB.open('slip');
  if (typeof uAgain === 'function') uAgain(acts._r);
};
// from the page after a fall straight into the next fight: the chart its button names (uStraight, harbour.js)
acts.straight = () => {
  takeGem();
  shut();
  town('atlas');
  uStraight.go?.();
};
acts.nextm = () => {
  takeGem();
  shut();
  town('atlas');
};

// ---------- boot ----------
// Straight to a character and into the harbour: the way in for Continue and for a tap on a save slot. While the account is still being asked for newer progress it waits, for a few seconds at most
function uPlay(i = DB.cur) {
  const x = DB.heroes[i];
  if (!x) return boot2();
  if (uAcc()?.state === 'syncing' && !uPlay.w) {
    uPlay.w = 1;
    toast('Checking for newer progress');
    return Promise.race([ACC.ready, new Promise(r => setTimeout(r, 6000))]).then(() => {
      const j = DB.heroes.findIndex(q => q.hid === x.hid);
      uPlay(j < 0 ? DB.heroes.length : j);
      uPlay.w = 0;
    });
  }
  DB.cur = i;
  h = x;
  P0 = null;
  cache.clear();
  uBgOn = 0;
  $('start').hidden = true;
  changed();
  town('atlas');
  uBackground();
  // a fight that was on when the page was closed goes on where it stood
  if (h.pending) {
    let R0 = null;
    try {
      R0 = new Run(h, h.pending.map, h.pending);
      if (R0.over) R0 = null;
    } catch (e) {
      console.error(e);
    }
    if (R0) return mapGo(R0.map, uOutArt(R0.map), h.pending);
    h.pending = null;
    save();
  }
  uOwed();
}
function boot2() {
  SND = DB.snd !== false;
  MUS = DB.mus !== false;
  h = DB.heroes[DB.cur] || DB.heroes[(DB.cur = 0)] || null;
  P0 = null;
  cache.clear();
  $('town').hidden = true;
  $('start').hidden = true;
  if (!h) return startScreen();
  uPlay(DB.cur);
}
let rsT = 0,
  rsW = innerWidth,
  rsH = innerHeight;
addEventListener('resize', () => {
  clearTimeout(rsT);
  rsT = setTimeout(() => {
    if (innerWidth === rsW && Math.abs(innerHeight - rsH) < 90) return;
    rsW = innerWidth;
    rsH = innerHeight;
    if (C && !$('fight').hidden) return;
    if (!$('town').hidden && (tab === 'atlas' || tab === 'tree')) town();
  }, 120);
});
DB = uDrawer(uKey());
uBase();
// back at a tab that was left on its own: if another tab played on meanwhile, show what it left. Accounts do this through the server
document.addEventListener('visibilitychange', () => {
  if (document.hidden || C || uAcc()) return;
  if (uJoin() && $('town').hidden && typeof FRONT !== 'undefined') {
    if (FRONT.at() === 'title') FRONT.title();
    else if (FRONT.at() === 'salvors') acts.salvors();
  }
});
const uSendOff = () => {
  if (h) uAcc()?.push('hide');
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) uSendOff();
});
addEventListener('pagehide', uSendOff);
const uBoot = () => {
  try {
    uBase();
    boot2();
  } catch (e) {
    console.error(e);
    try {
      localStorage.setItem(uKey() + '.broken', localStorage.getItem(uKey()));
    } catch (x) {}
    DB = { heroes: [], cur: 0, snd: true, spd: 1, at: 0, seen: 0 };
    h = null;
    startScreen();
  }
  if (typeof tick === 'function') requestAnimationFrame(tick);
  if (typeof ACC !== 'undefined') ACC.start?.();
  {
    const c = h ? h.cls : null,
      first = [...(c ? [...U_TOWN, 'place/slipway', 'ui/portrait_' + c] : [...Object.keys(CLASSES).flatMap(k => ['ui/portrait_' + k, 'ui/sig_' + k])])];
    Promise.all([uVeil(first, 'Loading'), document.fonts?.ready]).then(() => {
      connect();
      setTimeout(uBackground, 300);
    });
  }
};
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', uBoot) : uBoot();
