// ================= 11.0: somebody in danger, the person on the screen; and what a leader has on him =================
// people.js decides and has every word. battle.js (studio/fx/src/6_soul.js) draws them. This is what lies between: c.js, d.js, first.js and harbour.js each call one function of FOLK where they come past it.
// Two tasks of one kind, both about wanting something you can see: the person you may reach, the thing you may win.
const FOLK = (() => {
  const X = {},
    // what each of them holds on to, as people.js says it in words: pictures prop/soul_<place>_<f|m|0>.webp
    AT = { hetty: 'roof', joseph: 'cart', elsie: 'pew', walter: 'mast', bridie: 'post', miriam: 'cart', fergus: 'roof', nora: 'shop', gwen: 'boat', isaac: 'sill', maud: 'stair', percy: 'piano', cora: 'bus', luke: 'angel', edmund: 'hives', hugh: 'mast', phoebe: 'bed', sarah: 'tree', tobias: 'cask', ines: 'boat', george: 'post', rosa: 'box', samuel: 'mast', alice: 'books' },
    sex = p => (p.g === 'him' ? 'm' : 'f'),
    pic = p => `prop/soul_${AT[p.id]}_${sex(p)}`,
    short = n => (/^Dr /.test(n) ? n.replace(/ \S+/, '') : n.split(' ')[0]),
    has = () => typeof PEOPLE !== 'undefined';
  // harbour.js asks the list for somebody by name
  if (has()) for (const p of PEOPLE.list) PEOPLE.list[p.id] = p;

  // ---------- the fight ----------
  const of = s => {
    const p = s && has() && PEOPLE.by[s.id];
    return p ? { id: s.id, n: p.n, y: s.y, c: s.c, t: s.t, st: s.st, art: AT[s.id], sex: sex(p) } : null;
  };
  X.soul = C => of(C.S.soul);
  X.wear = u => (u.side === 'foe' && u.wears ? { ks: uArtList(u.wears), r: u.wears.r } : null);
  // the pictures this map will need, before they are needed
  X.scene = C => {
    const s = C.w.soul || C.S.soul,
      p = s && has() && PEOPLE.by[s.id];
    if (p) for (const k of [pic(p), `prop/soul_${AT[p.id]}_0`, 'prop/soul_up_' + sex(p), 'prop/soul_lamp', 'prop/soul_lamp_off']) ART.get(k);
    for (const P of C.w.packs) for (const m of P.mem) if (m.wears) for (const k of uArtList(m.wears)) ART.get(k);
  };
  // an event on its way to the picture
  X.ev = (e, R) => {
    if (e.t === 'loot' && e.what?.k === 'item') Object.assign(e, { ks: uArtList(e.what.it), r: e.what.it.r });
    if (e.t !== 'soul') return;
    const p = PEOPLE.by[e.id];
    Object.assign(e, { o: of({ ...R.S.soul, id: e.id, y: e.y, c: e.c }), say: p.call, line: e.st === 'safe' ? `${p.n} is up the rope` : `${p.n} went under` });
    if (e.st === 'lost')
      e.hush = () => {
        music('none');
        setTimeout(() => R === C && !R.over && music('map', { bio: R.map.look ?? R.map.bio ?? 0, boss: R.map.bossN ?? 0 }), 3200);
      };
  };
  // what the picture is told each time it is painted: the squares beside them, and the name of one you lost
  X.paint = (I, C) => {
    const S = C.S,
      s = S.soul;
    // the first prize anybody wears is pointed at, once a character, until the fight for it begins
    const w = S.quiet && typeof GUIDE !== 'undefined' && h && S.foes.find(e => e.wears && e.hp > 0 && FT.on(S, e.y, e.c)),
      d = w && GUIDE.st().d;
    if (w && (!d.prize || X.told === C)) {
      d.prize = 1;
      X.told = C;
      if (!FIGHT.A.sel && !GUIDE.up()) I.prize = { id: w.id, s: 'He wears what you will win. Tap it.' };
    }
    if (!has()) return;
    if (s?.st === 'wait' && !S.quiet) I.near = FT.box(S, s.y, s.c, 1).filter(([y, c]) => (y !== s.y || c !== s.c) && FT.on(S, y, c) && !FT.wall(S, y, c) && !FT.wet(S, y, c));
    const g = PEOPLE.ghost(S);
    if (g) I.tag = { id: g.e, n: g.n, say: S.foes.find(e => e.id === g.e)?.slp ? '' : g.say };
  };
  // under the board. In danger: who, how long, what to do
  X.line = C => {
    const s = has() && PEOPLE.say(C.S, C.S.quiet ? null : C.ahead());
    if (!s || (s.st !== 'wait' && s.st !== 'far')) return '';
    const p = PEOPLE.by[C.S.soul?.id];
    if (s.st === 'far') return `<p class="do g-soul"><b>${esc(s.t)}.</b> ${esc(s.sub)}</p>`;
    return `<p class="do g-soul${s.now ? ' now' : ''}"><i class="g-lps" aria-hidden="true">${[0, 1, 2].map(i => `<img src="assets/prop/soul_lamp${i < s.left ? '' : '_off'}.webp" alt="">`).join('')}</i>${/^Safe/.test(s.sub) ? `<b>${esc(p.n)}</b>: ${esc(s.sub.replace(/^S/, 's'))}` : s.left === 1 ? `<b>Last turn for ${esc(p.n)}.</b> Stand next to ${p.g}.` : `<b>${esc(p.n)}</b>, ${esc(p.where)}. Stand next to ${p.g}.`}</p>`;
  };
  // the square a finger is on: somebody clings to something there
  X.sq = q => {
    const s = C.S.soul;
    if (s?.st !== 'wait' || s.y !== q.y || s.c !== q.c) return '';
    const p = PEOPLE.by[s.id];
    return `<h3>${esc(p.n)}<small>${esc(p.job)}</small></h3><p class="do"><u>Stand on one of the lit squares next to ${p.g}</u>, or beat all of them first.</p>`;
  };
  X.walk = (N, t) => {
    if (C.S.soul?.st === 'wait' && N.soul?.st === 'safe') t.unshift(`Saves ${short(N.soul.n)}`);
  };
  // of a card's new text only the sentences that are not in the old one
  const news = (a, b) => {
    const A = a.match(/[^.]+\.?/g) || [],
      B = b.match(/[^.]+\.?/g) || [];
    return B.map((s, i) => (A.includes(s) ? '' : A.length === B.length ? uTdiff(A[i].trim(), s.trim()) : `<b class="up">${esc(s.trim())}</b>`))
      .filter(Boolean)
      .join(' ') || (g => (g ? `<b class="dn">without \u201c${esc(g)}\u201d</b>` : ''))(A.map(s => s.trim()).filter(s => !B.some(b => b.trim() === s)).join(' ').replace(/\.$/, ''));
  };
  // the details of a monster: what he has on him, its rule, and what it would change for you
  X.worn = e => {
    const p = has() && e.carry?.folk && PEOPLE.by[e.carry.folk],
      it = e.wears;
    let s = p ? `<p class="tx g-was">${esc(p.lost)}</p>` : '';
    if (it) {
      const c = uTchange(it),
        k = c.cards[0],
        a = c.amounts[0],
        rule = GEAR.lines(it, P0.K.s),
        chg = k ? `${esc(k.n)}${k.ca !== k.cb ? ` costs <b class="up">${k.cb}</b>, not ${k.ca}.` : ':'} ${news(k.a, k.b)}${c.cards.length > 1 ? ` <em>and ${c.cards.length - 1} more of your cards</em>` : ''}` : a ? `${a.n} ${a.a} to <b class="${a.b > a.a ? 'up' : 'dn'}">${a.b}</b>` : '';
      s += `<div class="g-worn r${it.r}"><span class="it r${it.r}">${itArt(it)}</span><span><b class="nmx">${esc(GEAR.itemName(it))}</b>${rule.length ? `<span>${esc(rule.slice(0, 2).join(' '))}</span>` : ''}${chg ? `<small>${chg}</small>` : ''}</span></div>`;
    }
    return s;
  };

  // the words under the board are c.js's; what is ours goes in where it belongs: a square with somebody on it, a monster with something on him, and who is in danger before the blows that are coming
  X.info = (s, R) => {
    const sl = FIGHT.A.sel,
      S = R.S;
    if (sl?.t === 'sq') return X.sq(sl) || s;
    if (sl?.t === 'foe') {
      const e = S.foes.find(e => e.id === sl.id),
        w = e && X.worn(e),
        i = s.search(/<ol class="g-loop"|<p class="tx"/);
      return w ? (i < 0 ? s + w : s.slice(0, i) + w + s.slice(i)) : s;
    }
    if (sl || S.w.open || R.ask || S.over || (S.aim && S.quiet)) return s;
    const l = X.line(R),
      i = s.search(/<p class="(do|due)"/);
    return !l || /<p class="do"><u>/.test(s) ? s : S.quiet && i >= 0 ? s.slice(0, i) + l : i < 0 ? s + l : s.slice(0, i) + l + s.slice(i);
  };

  // ---------- after the map ----------
  const KINDS = { hand: 'Comes along', cur: 'Ember', lure: 'Lure', letter: 'Letters', salt: 'Salt' };
  let later = 0; // put off until the next time something is owed: the window lights meanwhile
  X.due = () => !!h?.folkGift && !later;
  X.name = () => PEOPLE.gift(h)?.n || '';
  X.next = () => (h?.folkGift && has() ? { t: `${X.name()} has something for you`, go: () => ((later = 0), uOwed()) } : null);
  // one line where the map is told
  X.after = r => {
    const p = r.folk && PEOPLE.by[r.folk.id],
      q = r.rest && PEOPLE.by[r.rest];
    return (p ? `<p class="unt gf-un st-${r.folk.st}"><b>${esc(p.n)}</b> ${r.folk.st === 'safe' ? 'is safe in the harbour.' : 'went under.'}</p>` : '') + (q ? `<p class="unt gf-un"><b>${esc(q.n)}</b> can rest now.</p>` : '');
  };
  const face = o => {
    if (o.k === 'card') return uCpFace(o.id, 'gtake').replace(/data-v="[^"]*"/, `data-v="${o.i}"`);
    const it = o.it,
      am = it ? uTchange(it).amounts.map(a => `${a.n} ${a.a} to ${a.b}.`).join(' ') : '',
      art = it
        ? itArt(it)
        : o.k === 'hand'
          ? uPic('mon/c_' + HIRES[o.id].art, icon('hero'))
          : o.k === 'cur'
            ? uPic('item/cur_' + o.id, icon('gem'))
            : o.k === 'lure'
              ? uPic('lure/' + o.id, icon('fang'))
              : o.k === 'letter'
                ? uPic('letter/' + o.id, icon('cards'))
                : uPic('prop/chest_open', icon('gem'));
    return `<button class="kd bare cp2 gfo k-${o.k} r${it ? it.r : 0}" data-a="gtake" data-v="${o.i}" aria-label="${esc(`${o.n}. ${o.d}`)}"><span class="kart">${art}</span><span class="kdb"><small>${it ? U_KN[GEAR.kind(it)] : KINDS[o.k] || ''}</small><b class="kdn">${esc(o.n)}</b><span class="kdt">${esc(`${o.d} ${am}`.trim())}</span></span></button>`;
  };
  X.gift = () => {
    const g = PEOPLE.gift(h);
    if (!g) return;
    sheet(
      `<div class="cpk gfk"><header><span class="gfw" aria-hidden="true"><img src="assets/prop/soul_win_off.webp" alt=""><img class="on" src="assets/prop/soul_win.webp" alt=""></span><span class="gfh"><h2>${esc(g.n)}</h2><small>${esc(uCap1(g.job))}</small><q>${esc(g.say)}</q></span></header><p class="gfl">${esc(g.lead)}</p><div class="cpr n${g.opts.length}">${g.opts.map(face).join('')}</div></div><div class="foot gff"><button class="k-text" data-a="glater">Decide later</button></div>`,
      'full cpks gfks',
      1
    );
    setTimeout(() => sfx('a_chime', { v: 0.8 }), calm() ? 0 : 700);
  };
  const home = () => {
    shut();
    town('atlas');
    uOwed();
  };
  acts.glater = () => {
    later = 1;
    home();
  };
  acts.gtake = i => {
    const g = PEOPLE.gift(h),
      o = g?.opts[+i],
      r = o && PEOPLE.take(h, +i);
    if (!r) return;
    if (!r.ok) return toast(r.why);
    later = 0;
    changed();
    save(1);
    sfx('boon');
    buzz('place');
    if (r.k === 'card' && !r.in) return full(r.id);
    toast(r.k === 'card' ? `${o.n} is in your deck` : r.k === 'hand' ? `${o.n} comes with you` : `${o.n}: yours`);
    home();
  };
  // the deck is full: which card makes room (acts.cput of d.js does it)
  const full = k =>
    sheet(
      `<div class="cpk two2"><header><h2>${esc(CARDS[k].n)} is yours</h2><p class="dim">Your deck is full. Tap the card it should replace. ${uShutT('skills') ? 'It waits for you if you leave it out.' : 'You can change this in Skills whenever you like.'}</p></header><div class="cpr r4">${h.deck.map(d => uCpFace(d, 'cput', 1).replace('data-v=', `data-k="${k}" data-v=`)).join('')}</div></div><div class="foot"><button class="sp" data-a="cput">Leave my deck as it is</button></div>`,
      'full cpks',
      1
    );
  // everybody, in the Collection: { n, of, html }
  X.met = () => has() && Object.keys(h?.folk || {}).length > 0;
  X.book = () => {
    const A = PEOPLE.all(h),
      O = { safe: 0, lost: 1, rest: 2 },
      L = A.filter(p => p.st).sort((a, b) => O[a.st] - O[b.st]),
      left = A.length - L.length,
      T = { safe: 'Home', lost: 'Lost', rest: 'At rest' };
    return {
      n: A.filter(p => p.st === 'safe').length,
      of: A.length,
      body: `<div class="fkb">${L.map(p => `<article class="fk1 st-${p.st}"><span class="fkp">${uPic(pic(p), icon('hero'))}</span><span class="sp"><b>${esc(p.n)}</b><small>${esc(uCap1(p.job))}<i>${T[p.st]}</i></small><p>${esc(p.st === 'safe' ? p.thanks : p.st === 'lost' ? 'You may meet again, among the drowned.' : 'You met again among the drowned, and it is over.')}</p></span></article>`).join('')}</div>${left ? `<p class="dim cen fkl">${left === 1 ? 'One more is' : `${left} more are`} still out there somewhere.</p>` : ''}`
    };
  };
  return X;
})();
