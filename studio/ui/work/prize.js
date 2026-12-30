// ================= what you are given, held up: one stage for a find, a Named thing, a rig, a level and a great stone. How much is made of each: worth.js. Styles: prize.css =================
const uPrize = (() => {
  const X = { auto: 0 };
  let cur = null;
  const hush = () => typeof GUIDE !== 'undefined' && GUIDE.up() && GUIDE.hush(); /* a tip never lies over it */
  X.hush = hush;
  const strong = (it, all) => {
    if (it.h || (!all && !uMightOn())) return null;
    const c = uTchange(it),
      a = P0.might,
      b = Math.max(1, Math.round(GEAR.might({ ...h, gear: { ...h.gear, [c.slot]: it } }, c.K1) * 10) / 10);
    return b > a ? [a, b] : null;
  };
  X.strong = strong;
  // everything the stage says about an item. The figures are those he would have with it on, the same as on every other screen
  X.item = it => {
    const c = uTchange(it),
      up = strong(it),
      L = GEAR.lines(it, c.K1.s),
      own = c.cards.map(q => q.n),
      F = GEAR.uOf(it).map(u => GEAR.NAMED[u].say)[0];
    return {
      r: it.r,
      z: it.r > 3 ? 5 : it.r > 2 ? 4 : 3,
      it,
      art: itArt(it),
      ks: uArtList(it),
      kind: uKindSay(it) + (!it.h && !c.old ? '. You have none on' : ''),
      n: GEAR.itemName(it),
      up,
      lines: L,
      lose: c.lose,
      am: c.amounts,
      more: own.length ? `Changes ${uAnd(own.length > 3 ? [...own.slice(0, 2), `${own.length - 2} more cards`] : own)}` : '',
      say: F || ''
    };
  };
  // a card he has chosen: held up as it goes into the deck
  X.card = (k, done) => X.show({ r: 2, z: 3, cl: 'crd', art: uPic(uCardArt(k), icon('cards')), kind: 'A new card', n: CARDS[k].n, lines: [uCardSay(P0.K.cards[k] ? P0.K : GEAR.kit({ ...h, deck: [k] }), k)] }, { auto: 1, done, to: () => document.querySelector('#nav [data-v=skills]') });
  // q: { r colour, z worth, art, kind, n, up: [a, b], lines, am, more, say, html }   o: { done, to() where it goes, go: 'Take it', alt: ['Keep it for later', f] }
  X.show = (q, o = {}) => {
    X.kill();
    hush();
    const done = () => o.done?.();
    if (X.auto || !q) return done();
    if (q.z === 5 && q.it) return (cur = { z: 5 }), uKept(q.it, () => ((cur = null), done()));
    const T = BEATS.T[q.z],
      still = calm(),
      sp = DB.spd > 2 ? 0.6 : DB.spd > 1 ? 0.8 : 1,
      e = document.createElement('div'),
      t = [],
      at = (f, s) => t.push(setTimeout(f, still ? 0 : s * 1000 * sp));
    e.id = 'prize';
    e.className = `z${q.z} r${q.r} ${still ? 'still' : ''} ${q.cl || ''}`;
    e.tabIndex = -1;
    e.setAttribute('role', 'dialog');
    e.setAttribute('aria-modal', 'true');
    e.setAttribute('aria-label', `${q.n}. ${q.kind || ''}`);
    e.style.setProperty('--pc', BEATS.HEX[q.r] || BEATS.HEX[2]);
    let i = 0;
    const li = s => `<div class="pzi" style="--i:${i++}">${s}</div>`,
      am = (q.am || []).map(a => `<span class="${a.b > a.a ? 'up' : 'dn'}">${a.n} <i>${a.a}</i> to <b>${a.b}</b></span>`).join('');
    const body = [
      ...(q.lines || []).map(l => li(`<p>${esc(l)}</p>`)),
      am ? li(`<p class="pzm">${am}</p>`) : '',
      q.lose?.length ? li(`<p class="pzx">You lose: ${esc(q.lose.join(' '))}</p>`) : '',
      q.more ? li(`<p class="pzd">${esc(q.more)}</p>`) : '',
      q.html ? li(q.html) : '',
      q.say ? li(`<p class="pzf">${esc(q.say)}</p>`) : ''
    ].join('');
    e.innerHTML = `<i class="pzv"></i><i class="pzg"></i><i class="pzr"></i><canvas aria-hidden="true"></canvas><div class="pzc"><span class="pza">${q.art}</span><div class="pzt"><small class="pzk">${q.it ? uTierTag(q.it, 1) + ' ' : ''}${esc((q.kind || '').replace(/, tier \d+/, ''))}</small><h2>${esc(q.n)}</h2>${q.up ? `<p class="pzs">Strength <i>${MIGHT.fmt(q.up[0])}</i> to <b>${MIGHT.fmt(q.up[1])}</b></p>` : ''}${body}</div></div><div class="pzb" ${o.auto ? 'hidden' : ''}>${o.alt ? `<button data-a="pzalt">${esc(o.alt[0])}</button>` : ''}<button class="go" data-a="pztake">${esc(o.go || 'Take it')}</button></div>`;
    document.body.append(e);
    fit(e);
    e.focus({ preventScroll: true });
    const me = (cur = { e, t, z: q.z, st: 0, o, done, still });
    // it lands: light, weight, and only now what it is
    me.land = () => {
      if (me.st) return;
      me.st = 1;
      e.classList.add('s2');
      BEATS.land(q.z);
      if (!still) sparks(e, q.z);
      const g = T.lines,
        n = i;
      at(() => e.classList.add('s3'), 0.22);
      at(() => q.up && !still && uCount(e.querySelector('.pzs b'), q.up[1], q.up[0], 620, MIGHT.fmt), 0.5);
      at(() => {
        e.classList.add('s4');
        me.st = 2;
        me.t0 = performance.now();
        if (o.auto) t.push(setTimeout(() => leave(), T.held * 1000 * sp));
        else e.querySelector('.go')?.focus({ preventScroll: true });
      }, 0.75 + g * n);
    };
    e.style.setProperty('--g', T.lines * sp + 's');
    requestAnimationFrame(() => e.classList.add('s1'));
    BEATS.gather(q.z);
    if (q.z > 3 && !still) {
      at(BEATS.beat, 0.35);
      at(BEATS.beat, 0.95);
    }
    at(me.land, T.gather);
    // a tap before the end brings the rest at once, and never takes it: whoever was tapping in a fight does not lose the moment
    e.onclick = x => {
      if (x.target.closest('[data-a]')) return;
      x.stopPropagation();
      if (o.auto && me.st > 1) return leave();
      X.rush();
    };
    e.onkeydown = x => {
      if (!['Enter', ' ', 'Escape'].includes(x.key)) return;
      if (x.target.closest?.('.wkb')) return;
      x.preventDefault();
      x.stopPropagation();
      if (me.st < 2) X.rush();
      else if (x.target.closest?.('[data-a=pzalt]')) acts.pzalt();
      else acts.pztake();
    };
  };
  // all of it is in view at once: the picture gives way, never the words
  const fit = e => {
    e.classList.add('meas');
    fits(e, e.querySelector('.pzt'));
    e.classList.remove('meas');
  };
  const fits = (e, w) => {
    for (const [s, y, c] of [[1, 34], [0.88, 31], [0.76, 28], [0.76, 27, 'long'], [0.64, 23, 'long'], [0.52, 19, 'long'], [0.46, 16, 'tiny']]) {
      e.classList.toggle('long', !!c);
      e.classList.toggle('tiny', c === 'tiny');
      e.style.setProperty('--fs', s);
      e.style.setProperty('--cy', y);
      if (w.scrollHeight <= w.clientHeight + 1) return;
    }
  };
  addEventListener('resize', () => cur?.e && fit(cur.e));
  X.rush = () => {
    const c = cur;
    if (!c?.e || c.st > 1) return;
    c.t.forEach(clearTimeout);
    if (!c.st) c.land();
    c.t.forEach(clearTimeout);
    c.e.classList.add('s3', 's4', 'fast');
    c.st = 2;
    c.t0 = performance.now();
    if (c.o.auto) c.t.push(setTimeout(() => leave(), 900));
  };
  X.up = () => !!cur;
  X.kill = () => {
    const c = cur;
    cur = null;
    if (!c) return;
    c.t?.forEach(clearTimeout);
    c.e?.remove();
    if (c.z === 5) $('keptm')?.remove();
  };
  // it goes to where it belongs, and that place answers
  const leave = f => {
    const c = cur;
    if (!c?.e || c.st < 2 || performance.now() - c.t0 < 260) return;
    cur = null;
    const a = c.e.querySelector('.pza'),
      to = c.o.to?.(),
      end = () => {
        BEATS.mine(c.z);
        if (to) {
          to.classList.remove('hit1');
          void to.offsetWidth;
          to.classList.add('hit1');
        }
        (f || c.done)();
        if (f) c.done();
      };
    c.e.inert = true;
    c.e.classList.add('off');
    const R = to?.getBoundingClientRect(),
      r = a.getBoundingClientRect();
    if (!c.still && R?.width && r.width) {
      const g = a.cloneNode(true);
      g.className = 'pza pzfly';
      Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      document.body.append(g);
      const dx = R.left + R.width / 2 - r.left - r.width / 2,
        dy = R.top + R.height / 2 - r.top - r.height / 2,
        s = Math.max(0.1, (R.width * 0.8) / r.width);
      g.animate([{ transform: 'none' }, { transform: 'scale(1.08)', offset: 0.22 }, { transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: 0.9 }], { duration: 460, easing: 'cubic-bezier(.45,0,.75,.4)', fill: 'both' });
      setTimeout(() => {
        g.remove();
        end();
      }, 460);
    } else setTimeout(end, c.still ? 0 : 160);
    setTimeout(() => c.e.remove(), c.still ? 0 : 260);
  };
  acts.pztake = () => leave();
  acts.pzalt = () => leave(cur?.o.alt?.[1]);
  // a burst when it lands, then a few embers rising for as long as it hangs there
  function sparks(e, z) {
    const cv = e.querySelector('canvas'),
      x = cv.getContext('2d'),
      d = Math.min(2, devicePixelRatio || 1),
      W = innerWidth,
      H = innerHeight,
      r = e.querySelector('.pza').getBoundingClientRect(),
      X0 = r.left + r.width / 2,
      Y0 = r.top + r.height / 2,
      col = getComputedStyle(e).getPropertyValue('--pc'),
      P = [],
      put = (k, v) => {
        const a = Math.random() * 6.283,
          s = v * (0.35 + Math.random() * 0.65);
        P.push({ x: X0 + Math.cos(a) * r.width * 0.2, y: Y0 + Math.sin(a) * r.height * 0.2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (k ? 0 : 60), l: k ? 1.6 + Math.random() * 1.6 : 0.6 + Math.random() * 0.8, t: 0, k, r: k ? 1.1 + Math.random() * 1.3 : 1.2 + Math.random() * 1.8 });
      };
    cv.width = W * d;
    cv.height = H * d;
    for (let i = 0; i < 18 + z * 14; i++) put(0, 260 + z * 110);
    let last = performance.now(),
      due = 0;
    const go = now => {
      if (!e.isConnected || e.classList.contains('off')) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      due += dt * (z > 3 ? 11 : 6);
      while (due > 1) {
        due--;
        put(1, 26);
      }
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, W, H);
      x.strokeStyle = x.fillStyle = col;
      x.lineCap = 'round';
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        p.t += dt;
        if (p.t > p.l) {
          P.splice(i, 1);
          continue;
        }
        const q = Math.pow(p.k ? 0.6 : 0.06, dt);
        p.vx *= q;
        p.vy = p.vy * q + (p.k ? -26 : 150) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        x.globalAlpha = (1 - p.t / p.l) * (p.k ? 0.55 * Math.min(1, p.t * 4) : 1);
        if (p.k) {
          x.beginPath();
          x.arc(p.x, p.y, p.r, 0, 7);
          x.fill();
        } else {
          x.lineWidth = p.r;
          x.beginPath();
          x.moveTo(p.x, p.y);
          x.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
          x.stroke();
        }
      }
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }
  return X;
})();

// ================= the pack: what this trip has given you so far, and your gear, cards and tree as they are now. It opens at any moment of a fight, which stands still behind it, and changes nothing =================
const uPack = (() => {
  const X = {};
  let page = 'found',
    saw = '',
    at = 0,
    N = -1;
  const things = R => [...(R.w.o?.hz || []), ...(R.way?.bag || []).map(z => ({ k: 'deep', z })), ...R.S.got.filter(g => g.k !== 'salt' && !g.hz)],
    salt = R => R.S.got.reduce((a, g) => a + (g.k === 'salt' ? g.n : 0), 0);
  X.things = things;
  X.salt = salt;
  // what a thing is to HIM: does it beat what he wears there, and whatever this trip has already given him for the same place? up, by how much (a to b, or null), and the few words the slim line has for it
  const wearer = () => (h.hand && HIRES[h.hand] ? HIRES[h.hand].n.split(' ')[0] : h.cls === 'binder' ? 'your dead' : ''),
    lower = s => s.replace(/^./, c => c.toLowerCase());
  X.rank = (R, w) => {
    if (w.k === 'rig') return { up: 1, tiny: 'A rig', say: w.r ? 'A rig for one of your cards' : 'You choose it at home' };
    if (w.k !== 'item') return { up: 0, say: w.k === 'ember' ? 'For your gear' : w.k === 'chart' && w.c ? `A chart, tier ${w.c.t}` : '' };
    const it = w.it,
      c = uTchange(it),
      L = (R?.S.got || []).slice(0, R ? R.S.got.indexOf(w) : 0).filter(g => g.k === 'item' && g.it.id !== it.id && uTchange(g.it).slot === c.slot),
      kind = U_KN[GEAR.kind(it)].replace(/ for your hired hand/, '');
    if (it.h) {
      const who = wearer(),
        up = !!who && OPEN.good(it) > Math.max(...[c.old, ...L.map(g => g.it)].map(q => (q ? OPEN.good(q) : 0)));
      return { up: +up, who, tiny: up ? `For ${who}` : 'No better', say: up ? `Better for ${who}` : `${kind}${who ? ` for ${who}` : ''}` };
    }
    const s = uPrize.strong(it, 1),
      m = s?.[1] || 0,
      up = it.r > 2 || (m > Math.max(0, ...L.map(g => uPrize.strong(g.it, 1)?.[1] || 0)) && !!m) || (!c.old && !L.length);
    return { up: +up, ab: s, tiny: s && up && uMightOn() ? `${MIGHT.fmt(s[0])} to ${MIGHT.fmt(s[1])}` : up ? 'Better' : 'No better', say: s && up && uMightOn() ? `Strength ${MIGHT.fmt(s[0])} to ${MIGHT.fmt(s[1])}` : !c.old && up ? `Your first ${lower(kind)}` : up ? 'Better than what you wear' : 'No better than yours' };
  };
  // ---------- the slim line: out of the pack, along the top, for what has just gone in. Several in a row stand in it together. It lies in the header, where nobody stands and nothing is written on the board; what it covers there comes back when it goes. A finger goes through it ----------
  let row = [],
    gone = 0;
  const put = E => {
    let e = E.f.querySelector('.g-got');
    if (!e) {
      e = document.createElement('div');
      e.className = 'g-got';
      e.setAttribute('role', 'status');
      E.f.append(e);
    }
    const best = row.reduce((a, b) => (b.v >= a.v ? b : a)),
      short = E.f.classList.contains('g-short'), /* a phone on its side has room for one picture and two or three words */
      most = short ? 1 : innerWidth < 480 ? 3 : 5,
      L = row.slice(-most),
      more = row.length - L.length; /* those there is no room for are a number */
    e.innerHTML = `<span class="gtx ${best.up ? 'up' : ''} r${best.r}">${short ? `<b>${esc(best.tiny || best.s)}</b>` : `<b>${esc(best.s)}</b><small><em>${esc(best.sub)}</em></small>`}</span><span class="gti">${more ? `<u>+${more}</u>` : ''}${L.map((q, i) => `<span class="it r${q.r} ${q.up ? 'up' : ''} ${q === row[row.length - 1] ? 'in' : ''}" style="z-index:${i}">${q.pic}</span>`).join('')}</span>`;
    e.classList.toggle('up', !!best.up);
    e.classList.remove('off');
    // from the pack to the left, as far as it needs. Only if there is no room does it cover what stands there
    const o = E.f.getBoundingClientRect(),
      k = E.pack.getBoundingClientRect(),
      m = E.menu.getBoundingClientRect(),
      top = E.f.querySelector('.g-top'),
      T = top.getBoundingClientRect(),
      room = k.left - m.right - 6,
      from = room < 190 ? T.left : m.right + 4;
    Object.assign(e.style, { top: T.top - o.top + 'px', height: T.height + 'px', right: o.right - k.left + 'px', maxWidth: Math.min(430, k.left - from) + 'px' });
    const x = o.left + e.offsetLeft; /* where it will lie: it is still sliding in */
    for (const q of [E.menu, E.name, E.cmd, E.way]) {
      const r = q.getBoundingClientRect(),
        in_ = q === E.name ? Math.max(r.left, ...[...q.children].map(c => c.getBoundingClientRect().right)) : q === E.cmd ? Math.max(r.left, ...[...q.children].map(c => c.getBoundingClientRect().right)) : r.right;
      q.classList.toggle('g-und', r.width > 0 && in_ > x + 2);
    }
    clearTimeout(gone);
    gone = setTimeout(X.hush, BEATS.LINE[row.some(q => q.up) ? 1 : 0] * 1000);
  };
  X.hush = () => {
    clearTimeout(gone);
    row = [];
    const e = document.querySelector('#fight .g-got');
    for (const q of document.querySelectorAll('#fight .g-und')) q.classList.remove('g-und');
    if (!e || e.classList.contains('off')) return;
    e.classList.add('off');
    setTimeout(() => e.classList.contains('off') && e.remove(), 260);
  };
  X.tell = (e, E) => {
    row.push({ s: e.s, sub: e.sub, tiny: e.tiny, r: e.what.k === 'item' ? e.what.it.r : e.r, up: e.up, v: (e.up ? 100 : 0) + (e.what.k === 'item' ? 10 + (e.what.it.h ? 0 : 5) : 0) + e.r, pic: e.what.k === 'item' ? itArt(e.what.it) : uPicL(e.ks, icon('gem')) });
    put(E);
  };
  // a level reached at a landing: said where everything else he has got is said. What it opened is held up at the end of the trip
  X.level = (R, from, E) => {
    const L = uGains(R.w.o?.tot?.opens).filter(uBigGain);
    row.push({ s: `Level ${h.lvl}`, sub: L.length ? 'You see what it opened when you are home' : 'You are stronger now', r: 2, up: 1, v: 999, pic: `<i class="glv">${h.lvl}</i>` });
    BEATS.pack(1);
    put(E);
  };
  // the button in the header of the fight: how many things there are in it. air: found, and not there yet
  X.badge = (R, b, air = 0) => {
    const n = things(R).length + (salt(R) ? 1 : 0),
      c = Math.max(0, things(R).length - air),
      seen = !!(h.st?.maps || n);
    b.hidden = !seen;
    if (N === c + '.' + b.dataset.k) return;
    b.dataset.k = 1;
    N = c + '.1';
    b.innerHTML = `${uSvg('M5 9.500h14l1 10.500H4zM8.500 9.500V7.500a3.500 3.500 0 0 1 7 0v2M4.600 14h5.400M14 14h5.400M10 12.500h4v3.500h-4z')}${c ? `<b>${c}</b>` : ''}`;
    b.setAttribute('aria-label', c ? `Your pack, ${c} found on this trip` : 'Your pack');
  };
  const told = g => (g.k === 'deep' ? { s: DOWN.PRIZES[g.z.id].n, sub: DOWN.PRIZES[g.z.id].d, r: 3, pic: uZPic(g.z.id) } : g.k === 'item' ? { s: GEAR.itemName(g.it), r: g.it.r, pic: itArt(g.it) + uTierTag(g.it) } : (q => ({ ...q, pic: uPicL(q.ks, icon('gem')) }))(FIGHT.lootT(g)));
  // what becomes of it. Only what is sure is said
  const fate = R => {
    const M = R.map;
    if (M.open) {
      const n = R.S.got.slice(R.w.o.bank).filter(g => g.k !== 'salt').length;
      return n ? `<b class="wrn">${n} ${n > 1 ? 'are' : 'is'} safe only once you reach a landing.</b> Fall before that and ${n > 1 ? 'they are' : 'it is'} lost.` : 'All of it is safe.';
    }
    if (M.down) return R.way.bag.length ? '<b class="wrn">Take it up by the rope at a landing and it is yours.</b> Fall, and the bag is lost.' : 'What you win at a landing goes in here.';
    const w = Math.round(GEAR.salt(M.tier, R.dn, h.lvl) * (M.pay ?? 1));
    return `It is yours whatever happens, even if you fall. Win this map for <b>${num(w)} more salt</b>, experience and a new chart.`;
  };
  const found = R => {
    const on_ = it => Object.values({ ...h.gear, ...h.hgear }).some(x => x && x.id === it.id),
      L = things(R)
        .map((g, i) => {
          const it = g.k === 'item' && g.it,
            s = it && !it.h && !on_(it) ? uPrize.strong(it, 1) : null,
            old = it && uTchange(it).old;
          /* v: how much better than what he wears. His own first, by strength, then what is better for whom he has hired */
          return { g, i, q: told(g), v: !it || on_(it) ? 0 : it.h ? (wearer() && uHandUp(it, old) ? 0.0001 * OPEN.good(it) : 0) : s ? s[1] - s[0] : old ? 0 : 0.01 };
        })
        .sort((a, b) => b.v - a.v || (b.g.k === 'item') - (a.g.k === 'item') || b.q.r - a.q.r || b.i - a.i),
      s = salt(R),
      c = L[at] || L[0];
    at = Math.max(0, L.indexOf(c));
    const it = c?.g.k === 'item' && c.g.it,
      on = it && Object.values({ ...h.gear, ...h.hgear }).some(x => x && x.id === it.id),
      up = it && !on && uPrize.strong(it);
    return `<div class="pkf"><header><h2>Found so far</h2><p class="pks"><b class="k-num">${num(s)}</b> salt</p><p class="pkw">${fate(R)}</p></header>${
      L.length
        ? `<div class="pkl">${L.map((x, i) => `${x.v && !i ? '<h3>Better than what is worn now</h3>' : !x.v && i && L[i - 1].v ? '<h3>Everything else</h3>' : ''}<button class="bare pki r${x.q.r}" data-a="pkat" data-v="${i}" aria-pressed="${i === at}"><span class="it r${x.q.r}">${x.q.pic}${x.g.n > 1 ? `<b class="n k-num">${x.g.n}</b>` : ''}</span><em>${esc(x.q.s)}</em></button>`).join('')}</div>
      <section class="pkd find"><header><span class="sp"><b class="nmx r${c.q.r}">${esc(c.q.s)}</b>${it ? `<small>${uKindH(it)}</small>${on ? '<small>You are wearing it</small>' : uTchange(it).old ? `<small>In place of ${esc(GEAR.itemName(uTchange(it).old))}</small>` : ''}` : ''}</span>${up ? `<p class="pzs">Strength <i>${MIGHT.fmt(up[0])}</i> to <b>${MIGHT.fmt(up[1])}</b></p>` : ''}</header>${on ? GEAR.lines(it, P0.K.s).map(l => `<p>${esc(l)}</p>`).join('') : it ? uChgHtml(uTchange(it), it) : `<p>${esc(c.q.sub || '')}</p>`}</section>`
        : `<div class="pk0">${uSvg('M5 9.500h14l1 10.500H4zM8.500 9.500V7.500a3.500 3.500 0 0 1 7 0v2')}<p>${s ? 'Only salt so far.' : 'Nothing yet.'} Chests, captains and the boss have the rest.</p></div>`
    }</div>`;
  };
  // the buttons of the town's own pages, made to tell and not to change
  const mute = s => s.replace(/data-a="(item|slot0|cardo)"/g, (_, k) => `data-a="pk${k}"`).replace(/data-g="[^"]*"/g, ''),
    withK = (R, f) => {
      const p = P0;
      P0 = { ...p, K: R.K };
      try {
        return f();
      } finally {
        P0 = p;
      }
    }; // the figures of this map, with whatever its dangers do to you
  const town = R => (R.map.open && R.quiet ? '<button data-a="pktown">Change things in town</button>' : '<p class="pkn">You can change this when you are home.</p>');
  const gear = R =>
    withK(R, () => {
      const H = Object.keys(h.hgear).some(s => h.hgear[s]),
        w = h.hand && HIRES[h.hand] ? HIRES[h.hand].n.split(' ')[0] : h.cls === 'binder' ? 'Your dead' : 'Your hired hand';
      return mute(
        `<div class="pkg"><div class="doll">${Object.keys(GEAR.SLOT)
          .map(s => uSlotB(s, h.gear))
          .join('')}</div><div class="pka">${uAmts(uFacts())}${H ? `<h3>${esc(w)}</h3><div class="pkh">${['hweapon', 'hcoat', 'hcharm'].map(s => uSlotB(s, h.hgear)).join('')}</div>` : ''}${town(R)}</div></div>`
      ).replace(/<button class="bare am-(\w+)" data-a="amt" data-v="\w+">([\s\S]*?)<\/button>/g, '<div class="am0 am-$1">$2</div>');
    });
  const skills = R => withK(R, () => mute(`<div class="skp"><div class="kds">${uDeckIds().map((id, i) => uKard(id, i)).join('')}</div>${town(R)}</div>`));
  // said once, when the first thing has gone in
  X.tip = () => {
    const L = PAGES().slice(1).map(p => ({ gear: 'what you wear', skills: 'your cards', tree: 'your tree' })[p[0]]);
    return `<b>It is in your pack</b>, at the top. Tap it at any time to see what you have found${L.length ? `, and ${uAnd(L)}` : ''}.`;
  };
  const PAGES = () => [['found', 'Found'], ...[['gear', 'Gear'], ['skills', 'Skills'], ['tree', 'Tree']].filter(([k]) => !uShutT(k))];
  const draw = () => {
    const R = C,
      e = $('pack');
    if (!e || !R) return X.shut();
    const L = PAGES();
    if (!L.some(p => p[0] === page)) page = 'found';
    e.dataset.p = page;
    e.innerHTML = `<header class="pkt"><div class="k-tabs">${L.map(([k, n]) => `<button data-a="pktab" data-v="${k}" aria-pressed="${k === page}">${n}</button>`).join('')}</div><button class="go" data-a="pkx">Back</button></header><div class="pkb"></div>`;
    const b = e.querySelector('.pkb');
    if (page === 'tree') UT.peek(b);
    else b.innerHTML = page === 'found' ? found(R) : page === 'gear' ? gear(R) : skills(R);
  };
  X.open = p => {
    if (!C || C.over || uPrize.up()) return;
    const now = things(C).length + '.' + C.seed;
    page = p || (now !== saw && things(C).length ? 'found' : page); /* something new is what he came for */
    saw = now;
    at = 0;
    if (!$('pack')) {
      const e = document.createElement('div');
      e.id = 'pack';
      e.tabIndex = -1;
      e.setAttribute('role', 'dialog');
      e.setAttribute('aria-modal', 'true');
      e.setAttribute('aria-label', 'Your pack');
      document.body.append(e);
      e.focus({ preventScroll: true });
    }
    uPrize.hush();
    if (F) F.nap = 1;
    sfx('open');
    draw();
  };
  X.shut = () => {
    const e = $('pack');
    if (F) F.nap = 0;
    if (!e) return;
    if (!$('ov').hidden) shut();
    UT.peek?.(null);
    e.remove();
  };
  X.up = () => !!$('pack');
  acts.pkx = () => {
    X.shut();
    sfx('close');
  };
  acts.pktab = k => {
    page = k;
    at = 0;
    sfx('tab');
    draw();
  };
  acts.pkat = i => {
    at = +i;
    sfx('tab');
    const y = document.querySelector('#pack .pkf')?.scrollTop || 0;
    draw();
    const e = document.querySelector('#pack .pkf');
    if (e) e.scrollTop = y;
  };
  acts.pktown = () => {
    const k = page;
    X.shut();
    uShr.town(k);
  };
  acts.pkitem = id => {
    const it = uFindIt(id);
    if (!it) return;
    iS = { id: it.id, s: uTworn(it), e: null, sure: 0 };
    withK(C, () => sheet(`${uItemHead(it)}${uEpi(it)}`, 'itx r' + it.r));
  };
  acts.pkslot0 = s => sheet(`<h2>${uSlotN(s)}</h2><p class="say0">Nothing is worn here.</p>`, 'amx');
  acts.pkcardo = i =>
    withK(C, () => {
      const id = uDeckIds()[+i],
        c = P0.K.cards[id],
        L = uRigsOn(id).filter(Boolean);
      sheet(
        `<div class="cxh">${uWikiB('card', id, c.n)}<div class="kd face1 t-${c.ty}"><span class="kart">${uPic(uCardArt(id), icon('cards'))}</span>${uCost(c)}</div><div class="cxt"><h2>${esc(c.n)}</h2><p class="cxk">${U_TY[c.ty] || ''}. ${c.cost ? uPl(c.cost, 'breath', 'breath') : 'Costs nothing'}. ${uPl(uCopies(id), 'copy', 'copies')}.</p><p class="cxw">${uKwN(uCardSay(P0.K, id))}</p>${L.map(k => `<p class="cxr">${uBrass(k, 'sm')}<span><b>${RIGS[k].n}.</b> ${RIGS[k].d}</span></p>`).join('')}${uMarks(id).map(m => `<p class="cxr it2">${m.it ? `<span class="mk1">${itArt(m.it)}</span>` : `<span class="mk1">${icon('star')}</span>`}<span><b>${esc(m.n || GEAR.itemName(m.it))}:</b> ${esc(m.d)}</span></p>`).join('')}</div></div>`,
        'cdx'
      );
    });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !X.up() || !$('ov').hidden) return;
    e.stopPropagation();
    acts.pkx();
  });
  return X;
})();
