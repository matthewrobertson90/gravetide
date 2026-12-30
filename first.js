'use strict';
// GRAVETIDE - the first maps: how it began, what the harbour shows and when, Dot's lines, and the one line that says what is next.
// What each of the first six maps holds is EG.FIRST (endgame.js).
// The state is h.gd: { v: 10, off: everything open and no lines, r: { part: 1 } what has been shown, d: { line: 1 } what Dot has said }
var GUIDE = (() => {
  const q = (s, r = document) => r.querySelector(s),
    qa = (s, r = document) => [...r.querySelectorAll(s)],
    maps = () => h.st.maps;
  const st = (x = h) => {
    if (!x.gd || x.gd.v !== 10) x.gd = { v: 10, r: {}, d: {} };
    const g = x.gd;
    if (!g.r || typeof g.r !== 'object') g.r = {};
    if (!g.d || typeof g.d !== 'object') g.d = {};
    return g;
  };
  // What opens, in this order, and never more than one part for each map won: [part, maps won at least, what else it waits for]. Names as the styles know them: case is choosing a chart, rack is dangers, hooks is lures, ember is what is done with embers.
  // Nothing opens on the win that opens a new kind of outing (g.out remembers it): that visit belongs to the outing alone.
  // A rig opens with level 5 and cannot wait, so it takes that map's turn. If nothing is ready a map opens nothing. g.at is the maps won when the last part opened. tests: studio/ten/tools/opens.js
  const has = () => Object.values(h.cur || {}).some(n => n > 0),
    QUEUE = [
      ['rig', 1, () => h.lvl >= 5],
      ['gear', 1],
      ['tree', 2, () => h.lvl >= 2],
      ['skills', 3, () => h.lvl >= 3 || h.cards0?.length > 0],
      ['case', 3],
      ['hand', 4, () => h.lvl >= 3 && h.cls !== 'binder'],
      ['shore', 7, () => OPEN.opens(h)],
      ['market', 6],
      ['rack', 8],
      ['sea', 9],
      ['post', 11],
      ['ember', 12, has],
      ['hooks', 13],
      ['sound', 15],
      ['hero', 16],
      ['ledger', 17]
    ],
    // what comes along with a part and is not new by itself
    WITH = { slate: 'case', inks: 'ember', courses: 'ledger' },
    PARTS = [...QUEUE.map(q => q[0]), ...Object.keys(WITH)],
    // up to 10.0 these opened by themselves, up to four at once. A character from then keeps all he had
    OLD = {
      gear: () => maps() >= 1,
      tree: () => h.lvl >= 2,
      skills: () => h.lvl >= 3 || h.cards0?.length > 0,
      hand: () => h.lvl >= 3,
      rig: () => h.lvl >= 5,
      case: () => maps() >= 3,
      sea: () => maps() >= 3,
      slate: () => maps() >= 4,
      hero: () => maps() >= 4,
      market: () => maps() >= 5,
      post: () => maps() >= 6,
      inks: () => maps() >= 6,
      ember: () => maps() >= 6 || (maps() > 1 && has()),
      shore: () => OPEN.opens(h),
      rack: () => maps() >= 8,
      hooks: () => maps() >= 9,
      sound: () => maps() >= 10,
      ledger: () => maps() >= 11,
      courses: () => maps() >= 12
    },
    // a new kind of outing has just opened and has not been told: the way down, or the second shore. (The first shore is a part of its own, above)
    outing = () => (DOWN.opens(h) && !h.tale?.told?.way ? 'way' : (h.rose?.L || []).includes('ribs.J') ? 'ribs' : ''),
    // opens what is due for this character, and gives the parts that are new
    due1 = g => {
      if (g.off) return [];
      if (g.at == null) {
        const L = maps() ? Object.keys(OLD).filter(k => !g.r[k] && OLD[k]()) : [];
        for (const k of L) g.r[k] = 1;
        g.at = maps();
        if (maps() && (g.t || maps() <= 12)) for (const k of ['hand', 'sea', 'ledger']) if (g.r[k]) (g.t ??= {})[k] = 1;
        return L;
      }
      if (g.at >= maps()) return [];
      const o = outing();
      if (o && !g.out?.[o]) {
        (g.out ??= {})[o] = 1;
        g.at = maps();
        return [];
      }
      const q = QUEUE.find(([k, n, f]) => !g.r[k] && maps() >= n && (!f || f()));
      if (!q) return [];
      g.at = maps();
      const L = [q[0], ...Object.keys(WITH).filter(k => WITH[k] === q[0])];
      for (const k of L) g.r[k] = 1;
      return L;
    },
    NAME = {
      gear: 'Gear',
      tree: 'The tree',
      skills: 'Skills',
      sea: 'The sea chart',
      post: 'Letters',
      rack: 'Dangers',
      market: 'The Market',
      hand: 'For hire',
      shore: 'The Long Marsh',
      ember: 'Embers',
      hooks: 'Lures',
      sound: 'Soundings',
      ledger: 'Your collection'
    };
  const WHERE = {
    hand: '.gpt [data-v=hand]',
    shore: '.wsw [data-v="1"]',
    gear: '#nav [data-v=gear]',
    skills: '#nav [data-v=skills]',
    tree: '#nav [data-v=tree]',
    hero: '#nav [data-v=hero]',
    case: '.hooks .side[data-a=hbcase]',
    post: '.flags [data-v=post]',
    sea: '.flags [data-v=sea]',
    market: '.flags [data-v=market]',
    ledger: '.flags [data-v=ledger]'
  };
  const shut = k => {
    if (!h || !PARTS.includes(k)) return false;
    const g = st();
    if (g.off || g.r[k]) return false;
    return g.at == null && OLD[k] ? !OLD[k]() : true;
  };
  let sung = 0;
  const pop = new Set();
  // opens what is due, and lets each new thing arrive where the eye can follow it. The classes sit on the town and on the body, because sheets live outside the town
  function reveal() {
    const g = st(),
      was = g.at,
      fresh = due1(g);
    const cl = (k, v) => {
      for (const e of [$('town'), document.body]) e.classList.toggle(k, v);
    };
    for (const k of PARTS) cl('gh-' + k, shut(k));
    cl('gh-flags', ['sea', 'post', 'market', 'ledger'].every(shut));
    cl('gh-quiet', !g.off && maps() < 4);
    if (fresh.length || g.at !== was) {
      save();
      if (maps()) for (const k of fresh) pop.add(k);
    }
    for (const k of pop)
      for (const e of qa(WHERE[k] || 'x'))
        if (e.offsetWidth) {
          e.classList.add('gnew');
          setTimeout(() => pop.delete(k), 1800);
          if (!sung) {
            sung = 1;
            sfx('unlock');
            setTimeout(() => (sung = 0), 900);
          }
        }
  }
  // ---------- what is next: one line, always there, always a way to do it ----------
  function next() {
    const to = k => () => {
        if (!$('town').hidden && tab === k) seenTab = '';
        town(k);
      },
      hb = k => () => {
        HB.S.sel = null;
        HB.S.dr = null;
        HB.open(k);
      },
      nw = h.bag.filter(i => i.nw && uTworth(i)),
      tp = treePoints(h),
      room = uTroom(),
      full = !shut('post') && LETTERS.find(l => (h.letters[l.id] || 0) >= l.need);
    if (h.pick?.length) return { t: 'Choose a rig', go: () => uOwed() };
    if (h.tryC?.due) return { t: 'Choose which card stays', go: () => uOwed() };
    if (h.cardPick) return { t: 'Choose a card', go: () => uOwed() };
    if (h.folkGift) return FOLK.next();
    // a find is only worth the line if it would make him stronger, or is Named or Kept. The rest lies in the bag and calls nobody
    if (nw.length && !shut('gear')) return { t: nw.some(uTup) ? (nw.length > 1 ? `${nw.length} finds in your bag are worth a look` : 'A better find is in your bag') : `Look at ${GEAR.itemName(nw[0])}`, go: to('gear') };
    if (h.lvl >= 3 && !h.hand && uHireDue() && !shut('hand')) return { t: 'Hire somebody to come along', go: to('gear') };
    /* from before 15.0: his stones were walked again (engine.js), and he is told on the tree */ if (h.tnew && !shut('tree')) return { t: 'The tree lies differently now', go: to('tree') };
    if (tp > 0 && !shut('tree')) return { t: `Spend ${tp} point${tp > 1 ? 's' : ''} on the tree`, go: to('tree') };
    if (room > 0 && !shut('skills')) return { t: 'There is room in Skills', go: to('skills') };
    if (full) return { t: 'Trade in a set of letters', go: hb('post') };
    if (maps() < 3) {
      const c = HB.cur?.();
      return { t: c ? `Set out for ${ATL[c.cid]?.n || 'the shore'}` : 'Set out', go: hb('slip'), pull: 1 };
    }
    const g = uGoal();
    return g ? { t: g.short, go: g.go } : { t: 'Set out', go: hb('slip'), pull: 1 };
  }
  const bar = document.createElement('button');
  bar.id = 'gnext';
  bar.className = 'bare';
  bar.dataset.a = 'gnext';
  let was = '';
  acts.gnext = () => {
    if (!$('ov').hidden) return;
    const n = next();
    /* where you can set out already, Next sets out */ if (n.pull && !$('town').hidden && tab === 'atlas' && qa('#main [data-a=hbhaul]').some(b => b.offsetWidth && !b.disabled)) return acts.hbhaul();
    n.go();
    if (n.pull) q('#hhl .hd2')?.animate([{ filter: 'none' }, { filter: 'brightness(1.35)' }, { filter: 'none' }], { duration: 520 });
  };
  function line() {
    if ($('town').hidden || !h) return;
    if (!bar.isConnected) {
      $('top').after(bar);
      was = '';
    }
    const n = next();
    bar.hidden = maps() < 1;
    if (n.t === was) return;
    bar.innerHTML = `<span class="gd-l">Next</span><b>${esc(n.t)}</b><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    bar.setAttribute('aria-label', 'Next: ' + n.t);
    if (was) {
      bar.classList.remove('gnu');
      void bar.offsetWidth;
      bar.classList.add('gnu');
    }
    was = n.t;
  }
  // called by town() once a tab is drawn
  let told = 0;
  const drawn = () => {
    try {
      reveal();
      line();
    } catch (e) {
      console.error(e);
    }
    clearTimeout(told);
    told = setTimeout(() => {
      if (uRoseShow() || uOpenNew()) return;
      told = setTimeout(() => uTaleNew(), 700);
    }, 400);
  };

  // ---------- Dot's card: salt, one or two short sentences, and Dot. It goes by itself or at Got it ----------
  // the parts of the harbour that get a card of their own when they open (tale.js): those that ask him to decide something. To be told: open, and never told to this character. A character who already had them when this came hears nothing.
  // The sea chart, letters, lures and the collection come quietly: their button lights up once, and each page says itself what it is for. The open shore has the sea going back (ladder.js uRise), the way down its own sight (tale.js uSight): one telling each
  const TELL = ['case', 'hand', 'market', 'ember', 'rack', 'sound'],
    isOpen_ = k => !shut(k) && (k !== 'ember' || has()) && (k !== 'hand' || !!uHireDue()),
    due = () => {
      const g = st();
      if (g.off || maps() < 1) return null;
      g.t ??= maps() > 12 ? Object.fromEntries(TELL.filter(isOpen_).map(k => [k, 1])) : {};
      return TELL.find(k => !g.t[k] && isOpen_(k)) || null;
    },
    heard = k => {
      (st().t ??= {})[k] = 1;
      save();
    };
  const box = document.createElement('div');
  box.id = 'gd';
  box.hidden = true;
  box.setAttribute('aria-live', 'polite');
  box.innerHTML =
    '<div class="gd-gc no" role="status"><img class="gd-gk" src="assets/ui/dot_s.webp" alt="Dot"><p></p><div class="gd-gb"><button class="bare" data-a="gdstop">Turn tips off</button><button class="bare" data-a="gdok">Got it</button></div></div>';
  document.body.append(box);
  let T = 0,
    own = 0; // what is written there is what she is saying aloud: a tip waits until it is gone
  const hush = () => {
    own = 0;
    clearTimeout(T);
    box.hidden = true;
  };
  const place = (c, I) => {
    const H = c.offsetHeight,
      b = q('#fight .g-board')?.getBoundingClientRect(),
      r = c.getBoundingClientRect(),
      o = q('#cv')?.getBoundingClientRect(),
      R = [];
    /* on a wide screen the words stand in a column of their own, with room over them */ if (!b || !o || I.right <= b.left + 4) return { y: Math.max(50, I.bottom - q('#fight .g-info').scrollHeight - H - 8), x: null, bad: 0 };
    if (F?.hero && F.geo) {
      const m = F.meAt();
      R.push([m.x - m.S * 0.4, m.y - m.S, m.x + m.S * 0.4, m.y + m.S * 0.3, 3]);
      for (const x of F.sl?.L || []) R.push([x.x0, x.y0, x.x1, x.y1, x.mine ? 12 : 9]);
      for (const v of F.V.values()) {
        if (v.dead || v.me) continue;
        const p = F.foot(v);
        R.push([p.x - p.s * 0.4, p.y - p.s * 0.9, p.x + p.s * 0.4, p.y + p.s * 0.35, v.slk > 0.5 ? 1 : 2]);
      }
    }
    /* what is being read about somebody may have risen over the edge of the board */ const V = q('#fight .g-info.over')?.getBoundingClientRect();
    if (V && V.height > I.height - 4) R.push([V.left - o.left, V.top - o.top, V.right - o.left, V.bottom - o.top, 9]);
    let best = null;
    const W = r.width || c.offsetWidth,
      L0 = Math.max(10, b.left + 4),
      L1 = Math.max(L0, b.right - W - 4),
      mid = Math.min(L1, Math.max(L0, I.left + (I.width - W) / 2));
    for (let y = I.top - H - 6; y >= Math.max(46, b.top - 40); y -= 12)
      for (const x of [mid, L0, L1]) {
        let s = (I.top - H - y) * 0.6 + (x === mid ? 0 : 12),
          bad = 0;
        for (const [x0, y0, x1, y1, k] of R) {
          const l = Math.max(0, Math.min(x1 + o.left, x + W) - Math.max(x0 + o.left, x)) * Math.max(0, Math.min(y1 + o.top, y + H) - Math.max(y0 + o.top, y));
          s += l * k * 0.1;
          if (k > 4) bad += l;
        }
        if (!best || s < best.s) best = { s, x, y, bad };
      }
    return best || { x: mid, y: I.top - H - 6, bad: 0 };
  };
  // somebody has been touched, or things stand elsewhere: she moves out of the way, and if there is no such place she is not seen until there is
  const move = () => {
    const f = $('fight'),
      I = q('#fight .g-info')?.getBoundingClientRect();
    if (box.hidden || own || !I || !f || f.hidden) return;
    const c = q('.gd-gc', box),
      p = place(c, I);
    if (p.x != null) c.style.left = p.x + 'px';
    c.style.top = p.y + 'px';
    box.style.visibility = p.bad > 260 && FIGHT.A.sel ? 'hidden' : '';
  };
  function dot(t, ms, still) {
    const c = q('.gd-gc', box),
      I = q('#fight .g-info')?.getBoundingClientRect(),
      fight = I && !$('fight').hidden;
    q('p', c).innerHTML = t;
    q('[data-a=gdstop]', c).hidden = maps() > 3;
    box.hidden = false;
    box.style.visibility = '';
    const at = fight ? place(c, I) : { x: null, y: innerHeight - c.offsetHeight - 90 };
    c.style.left = (at.x ?? Math.max(10, fight ? I.left + (I.width - c.offsetWidth) / 2 : (innerWidth - c.offsetWidth) / 2)) + 'px';
    c.style.top = at.y + 'px';
    /* in a fight never over the words under the board, over you or over what would hit you: just above the strip, or as far up as it must */ c.classList.remove('in');
    void c.offsetWidth;
    c.classList.add('in');
    own = still;
    /* the plates may still be finding their places */ if (fight) for (const n of [120, 500]) setTimeout(move, n);
    /* one thing at a time: what else is pointed at waits until she has gone */ if (fight && !still && FIGHT.A.I?.prize && !FIGHT.A.busy) FIGHT.paint();
    if (!still) sfx('dot');
    clearTimeout(T);
    T = setTimeout(said, ms || 5200 + t.length * 45);
  }
  // a finger already on its way to her words when they go must not press what lay under them
  const ghost = r => {
    if (!r.width) return;
    const e = document.createElement('i');
    e.className = 'gd-gh';
    Object.assign(e.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.append(e);
    setTimeout(() => e.remove(), 500);
  };
  // she has gone: what waited for her to finish may be said now
  const said = () => {
    if (!box.hidden) ghost(q('.gd-gc', box).getBoundingClientRect());
    hush();
    if (C && !C.S?.over && !$('fight').hidden && !FIGHT.A.busy) FIGHT.paint();
  };
  acts.gdok = said;
  box.addEventListener('click', e => {
    if (e.target.closest('.gd-gc') && !e.target.closest('button')) said();
  });
  acts.gdstop = () => {
    hush();
    skip();
    toast('Tips are off. You can turn them back on in Settings');
  };
  const skip = (x = h) => {
    st(x).off = 1;
    save();
    if (x === h && !$('town').hidden) town();
  };
  // which lesson this map has for him: its own, or the other one (M.or) if nothing in his deck can do it. null: none he could do
  const ABLE = {
      sig: S => S.K.cls !== 'storm' ? S.K.cls !== 'binder' || some(S, c => c.raise) : some(S, c => c.rod),
      turn: S => some(S, c => c.push || c.pull || c.lure)
    },
    some = (S, f) => Object.values(S.K.cards).some(f),
    task = C => {
      const M = C?.map;
      return !M?.les ? null : !ABLE[M.see] || ABLE[M.see](C.S) ? M : M.or || null;
    };
  // what Dot says once a character, when it is there for the first time: [name, from how many maps won, when, words]. Each under 14 words
  const seen = (S, y, c) => FT.on(S, y, c),
    // is there ground of this kind in view, or no further than n squares from him
    ground = (S, f, n = 99) => {
      const m = S.me;
      for (let y = Math.max(0, m.y - Math.min(n, T10.rows)); y <= m.y + Math.min(n, T10.rows); y++) for (let c = Math.max(S.col, m.c - n); c <= Math.min(S.col + FT.cols(S) - 1, m.c + n); c++) if (seen(S, y, c) && f(S, y, c)) return true;
      return false;
    };
  // the ground as it is shown (I.ground in c.js), once all of it is known and nothing else is being looked at: k safe, hurt or fall. own: your square
  const laid = S => {
      const G = typeof FIGHT !== 'undefined' && !FIGHT.A.sel && FIGHT.A.I?.ground;
      return G && G.done && !G.after && G.key === String(C?.n) ? G.L : [];
    },
    onSq = (S, k) => laid(S).some(q => q.k === k),
    mySq = S => laid(S).find(q => q.own)?.k;
  const real = S => S.pals.some(p => p.hp > 0 && !p.thing),
    // of what comes off you with an answer: said when it is on you, once for each of the three
    sore = (k, t, f) => ['sore_' + k, 0, S => S.me.st[k] > 0 && (!f || f(S)), () => t, 1],
    // the first in the list that is there is said, so what cannot wait stands first
    MET = [
      // 13.0. The Listener gives you this one turn, and what is on you counts at the end of it
      ['listen', 0, S => !!S.rise, () => '<b>The Listener is under you.</b> Get out: Guard does not stop it.', 1],
      /* the first bell that is ever rung, before anything else that waits: after four of them it is too late */
      ['bell', 0, S => FT.loud(S) && S.din > 0 && !S.rise, () => `<b>That was a bell.</b> Deaths ring it, and cards after your ${SAYS.nth(T10.din.from)}.`, 1],
      ['eye', 6, S => S.turn <= 2 && FIGHT.figs() && !FIGHT.A.sel && [...(FIGHT.A.I?.sign?.values() || [])].filter(q => q.to || q.m).length >= 6, () => '<b>Too much to read?</b> The eye at the top shows less.', 1],
      /* the second time it opens: what it is good for */ ['lure', 0, S => !!S.rise, () => '<b>It takes them too.</b> Get out, and let them follow you in.', 1],
      sore('burn', '<b>You are burning.</b> Each square you walk halves it. Shallows put it out.'),
      sore('bleed', '<b>You are bleeding.</b> Hold your square this turn and it closes.', S => !S.moved),
      sore('poison', '<b>You are poisoned.</b> Each breath you keep this turn halves it.'),
      // one bell short of it, then the first bell of all: the nearer danger stands first
      ['din3', 0, S => FT.loud(S) && !S.rise && S.din >= FT.dinFull(S) - 1 && S.din > 1, () => `<b>One more bell and the Listener opens.</b> Keeping breath quiets one bell.`, 1],
      // your signature, the first time it can be used once that lesson has come. Also for whoever began before there were any
      [
        'sig',
        4,
        S => {
          const g = FT.sig(S);
          return g && (g.can || (g.k !== 'borrow' && g.k !== 'hide' && (g.k === 'store' ? g.more : g.val) > 0));
        },
        () => `<b>${SIGS[h.cls].n}.</b> ${MINE[h.cls]}`,
        1
      ],
      ['red', 2, S => Object.keys(FT.danger(S)).length, () => '<b>Red squares are hit when you end the turn.</b> Monsters on them too.'],
      ['shot', 2, S => FT.awake(S).some(e => e.k === 'archer'), () => '<b>An archer shoots in a straight line.</b> Put a rock or body between.'],
      ['shell', 2, S => FT.awake(S).some(e => e.k === 'crab'), () => '<b>A Shellback hardly feels blows from the front.</b> Get behind it.'],
      // the ground, one thing at a time, each when it is first there to be seen and matters
      ['skull', 0, S => onSq(S, 'fall'), () => '<b>A skull on the ground:</b> end your turn there and you fall.', 1],
      ['hold1', 0, S => S.me.g > 0 && mySq(S) === 'safe' && onSq(S, 'hurt'), () => '<b>Guard keeps this square safe.</b> Step onto red and it stays behind.', 1],
      ['opts', 0, S => onSq(S, 'safe') && onSq(S, 'hurt'), () => '<b>Lit ground is safe.</b> End your turn in the dark: it costs life.', 1],
      ['falls', 1, S => !!FIGHT.A.I?.sign && [...FIGHT.A.I.sign].some(([id, q]) => q.k === 'skull' && q.good && /^e/.test(id)), () => '<b>Dies, over his head:</b> he falls when you end the turn.', 1],
      ['hand', 4, real, () => (h.cls === 'binder' ? '<b>Your dead act after you.</b>' : '<b>Your hired hand acts after you.</b>') + ' Tap them to give an order.'],
      // 12.0: companies and the ground they stand on. Nobody was told of these on the first maps, so everybody hears them, however far along
      ['act', 0, S => (S.cmds || []).some(o => o.then), () => '<b>Half are down.</b> Beat the captain this turn, or his order changes.', 1],
      ['cap', 6, S => (S.cmds || []).some(o => S.foes.some(e => e.id === o.id && e.hp > 0 && seen(S, e.y, e.c))), () => '<b>The one with the pennant leads them.</b> His order ends when he falls.', 1],
      ['foot', 2, S => FT.awake(S).some(e => e.foot > 0 && seen(S, e.y, e.c)), () => '<b>Captains and bosses have footing.</b> Tap one to see what shakes it.', 1],
      ['held', 0, S => S.foes.some(e => e.hp > 0 && e.held > 0), () => '<b>Footing held part of that back.</b> It lands once the footing is gone.', 1],
      ['hatch', 6, S => S.waves.some(w => w.L?.some(x => (S.w.hatch || []).some(q => q[0] === x.p[0] && q[1] === x.p[1]))), () => '<b>Somebody is coming up there.</b> Standing on the hatch stops him, but hurts.', 1],
      ['pinch', 6, S => FT.awake(S).some(e => FT.pinch(S, e, S.me)), () => '<b>You are caught between two.</b> Both hit half as hard again. Step out.', 1],
      ['keg', 6, S => S.foes.some(k => k.prop && k.k === 'keg' && k.hp > 0 && seen(S, k.y, k.c) && FT.awake(S).some(e => FT.gap(e, k) <= 1)), () => '<b>A powder keg.</b> Hit it, and everyone next to it is hurt.', 1],
      ['oil', 6, S => ground(S, FT.oil), () => '<b>That is oil.</b> Fire on one square runs through all of it.', 1],
      ['shallow', 6, S => ground(S, FT.shallow, 2), () => '<b>Those are shallows.</b> A step out of them counts as two.', 1],
      ['seep', 0, S => FT.awake(S).some(e => e.st.poison && (P => P.length && FT.awake(S).some(x => x !== e && x.st.poison && P.some(([y, c]) => FT.gap(x, { y, c, s: 1 }) <= 1)))(FT.shores(S, e))), () => '<b>Poison runs through shallows.</b> Every monster in or by that water has it.', 1],
      ['wade', 0, S => FT.awake(S).some(e => e.st.bleed && e.s !== 2 && FT.shallow(S, e.y, e.c)), () => '<b>One of them is bleeding in the shallows.</b> Shoved out, it bleeds twice.', 1]
    ],
    MINE = {
      reaver: 'One more breath now. Kill somebody and it costs nothing.',
      stalker: 'Hide a card. Played from behind, it costs nothing.',
      pyre: 'If it dies burning, the one beside it catches fire.',
      storm: 'Cards that bring no Thunder are kept for next time.',
      binder: 'What gets up there keeps what that monster did best.'
    };
  // called by the fight screen after every act; looks at the fight and says at most one thing a turn, each once a character. First what this map has to say (dot: [when, what]), then what is there by chance
  let on = null,
    spoke = '';
  function tick(C) {
    if (!C || !h || st().off) return;
    if (on !== C) {
      on = C;
      spoke = '';
      if (!own) hush();
    }
    const S = C.S,
      g = st(),
      turn = S.fights + '.' + S.turn,
      T = task(C),
      now = k => (k === 'start' ? S.quiet && S.turns + S.turn === 0 : k === 'boss' ? S.foes.some(e => e.boss && !e.slp && e.hp > 0) : k === 'wake' ? !S.quiet : false);
    if (S.over || (typeof FIGHT !== 'undefined' && FIGHT.A?.busy)) return; /* never before the picture has shown it */
    if (!S.quiet && ((S.rise && !g.d.listen) || (!S.rise && !g.d.bell && FT.loud(S) && S.din > 0))) hush(); /* these cannot wait for the next turn: they take the place of whatever else was said */
    else if (!box.hidden || spoke === turn) return;
    const say = (id, t) => {
      g.d[id] = 1;
      spoke = turn;
      dot(t);
    };
    for (const [k, t] of T?.dot || []) {
      const id = T.see + '_' + k;
      if (!g.d[id] && now(k))
        return say(id, t.replace('{breath}', T10.breath).replace('{guard}', (CARDS[h.deck.find(c => c && CARDS[c]?.guard && CARDS[c].ty === 'guard')] || { n: 'A Guard card' }).n));
    }
    if (!S.quiet) for (const [id, n, f, t, late] of MET) if (!g.d[id] && maps() >= n && (late || C.map.les) && f(S)) return say(id, t());
  }

  // the one thing to do on this map. It stands where the name of the place stands until it has been done, the cards it is about glow, and what the hand can do is offered a little more on each map
  const HAVE = ['strike', 'guard', 'walk', 'lit', 'sig', 'turn'],
    lesson = C => {
      const T = h && !st().off && task(C);
      return T && !st().d['did_' + T.see] ? { n: T.les[0], t: T.les[1], k: T.see } : null;
    };
  const offers = C => {
      const i = C?.map.les && !st().off ? HAVE.indexOf(C.map.see) : 9,
        n = i < 0 ? 9 : i; /* a map that was begun before 11.0 */
      return { hit: n > 0, hold: n > 0, move: n > 1, sig: n > 3, hand: n > 3, shove: n > 4 };
    },
    about = (C, ty) => {
      const l = lesson(C);
      return !!l && ({ strike: 'hit', behind: 'hit', guard: 'guard', turn: 'move' }[l.k] || '') === ty;
    };
  // what has just happened (the events of the rules, before the field plays them; S as it is now): was that it?
  const DID = {
    strike: e => e.t === 'hit' && e.by === 'me',
    guard: e => e.t === 'hit' && e.id === 'me' && e.d > 0 && e.g >= e.d,
    walk: (e, S) => e.t === 'card' && e.n === 1 && S.walked > 0,
    lit: e => e.t === 'short' || e.t === 'miss' || (e.t === 'hit' && e.id?.[0] === 'e' && e.by?.[0] === 'e' && e.id !== e.by),
    sig: (e, S) => (({ reaver: 'paid', pyre: 'pass', storm: 'store' })[S.K.cls] || 0) === e.t || (e.t === 'card' && !!e.hid) || (e.t === 'spawn' && !!e.trait),
    third: e => e.t === 'card' && e.n >= 3,
    turn: e => e.t === 'bump' || e.t === 'drown' || (e.t === 'turnto' && e.how === 'turned') || (e.t === 'move' && e.id?.[0] === 'e' && ['push', 'drag', 'lured'].includes(e.how)),
    behind: e => e.t === 'hit' && e.id?.[0] === 'e' && e.by?.[0] !== 'e' && e.back,
    // of 10.0, for a map that was begun then
    slam: e => DID.lit(e),
    hand: e => e.t === 'order'
  };
  const once = (id, t) => {
    if (!h || st().off || st().d[id] || !box.hidden || maps() > 25 || C?.map.down) return; /* whoever has come this far has seen it */
    st().d[id] = 1;
    dot(t);
  };
  // getting behind a boss: from the map that teaches turning on, until it has been done once, on three maps with a boss at most
  let backOn = null;
  const behind = C => {
    if (!C || !h || st().off || maps() < 5) return false;
    const d = st().d;
    if (d.did_back) return false;
    if (backOn !== C) {
      if ((d.back_n || 0) >= 3) return false;
      if (!C.S.foes.some(e => e.boss && e.hp > 0 && !e.slp)) return false;
      d.back_n = (d.back_n || 0) + 1;
      backOn = C;
    }
    return true;
  };
  // which of her lines about a boss is true for this deck
  const bossLine = C => {
    if (!behind(C)) return 'boss';
    const has = f => some(C.S, f);
    return has(c => c.push && c.aim !== 'pal') ? 'bossshove' : has(c => c.blink || c.face) ? 'bossslip' : has(c => c.lure) ? 'bosslamp' : has(c => c.decoy) ? 'bossdecoy' : 'boss';
  };
  const saw = (C, L) => {
    if (h && !st().d.did_back && L.some(e => e.t === 'hit' && e.by === 'me' && e.back && C.S.foes.some(x => x.id === e.id && x.s === 2))) st().d.did_back = 1;
    const l = lesson(C);
    if (!l || !DID[l.k] || !L.some(e => DID[l.k](e, C.S))) return null;
    st().d['did_' + l.k] = 1;
    return l;
  };

  setInterval(() => {
    try {
      if (C && !$('fight').hidden && !C.over && $('ov').hidden) tick(C);
      else if (!box.hidden && $('fight').hidden) hush();
    } catch (e) {
      console.error(e);
    }
  }, 450); // the fight screen may also call it itself

  // ---------- the opening ----------
  const OPENING = [
    ['bio/sea_p', 'Eleven years ago the sea came in over this town and stayed.', 'gfar'],
    ['bio/down_p', 'At low tide you can walk out. Down there the street lamps are still lit.', 'gin'],
    [null, 'Nobody knows who lights them.', 'gwho'],
    [null, '<b>I\u2019m Dot.</b> You\u2019re on my rope. Go down and I\u2019ll pull you in.', 'gdot']
  ];
  function opening(x, then) {
    q('#gopen')?.remove();
    const o = document.createElement('div');
    o.id = 'gopen';
    o.tabIndex = -1;
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-label', 'How it began');
    o.innerHTML = `<div class="gd-p a" style="background-image:url(assets/bio/sea_p.webp)"></div><div class="gd-p b" style="background-image:url(assets/bio/down_p.webp)"></div><i class="gd-w"></i><div class="gd-p c"><img src="assets/ui/portrait_${x.cls}.webp" alt=""></div><div class="gd-p d"><img src="assets/ui/dot.webp" alt=""></div><div class="gd-t" aria-live="polite"></div><div class="gd-f"><button class="bare" data-a="gdnext">Skip</button><i class="gd-d" aria-hidden="true">${OPENING.map(() => '<b></b>').join('')}</i><button class="go" data-a="gdgo">Continue</button></div>`;
    document.body.append(o);
    o.focus({ preventScroll: true });
    let i = -1,
      t0 = -1e3,
      over = 0; // each of them stays until he goes on: nobody misses one by looking away
    const t = q('.gd-t', o),
      end = () => {
        if (over) return;
        over = 1;
        o.classList.add('off');
        setTimeout(() => o.remove(), calm() ? 0 : 420);
        then();
      },
      go = () => {
        if (performance.now() - t0 < 350) return; /* a double tap is one tap */
        t0 = performance.now();
        i++;
        if (i >= OPENING.length) return end();
        o.dataset.i = i;
        o.className = OPENING[i][2];
        t.innerHTML = `<p>${OPENING[i][1]}</p>`;
        sfx(['a_whale', 'a_bell', 'a_creak', 'step'][i], { v: 1.6 });
        [...o.querySelectorAll('.gd-d b')].forEach((b, j) => b.classList.toggle('on', j <= i));
        const b = q('.go', o);
        b.textContent = i < OPENING.length - 1 ? 'Continue' : 'Go down';
        b.focus({ preventScroll: true });
      };
    acts.gdnext = end;
    acts.gdgo = go;
    o.onkeydown = e => {
      if (['Enter', ' ', 'ArrowRight'].includes(e.key) && !e.target.closest('button')) {
        e.preventDefault();
        go();
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        end();
      }
    };
    go();
    return o;
  }
  // called once by the sign-on screen, with the new character saved and current: how it began, once a browser, then straight out on the first map
  globalThis.guideStart = x => {
    st(x).at = 0;
    const been = DB.gdone;
    DB.gdone = 1;
    DB.seen = 1;
    save();
    for (const k of ['town', 'fight', 'start']) $(k).hidden = true;
    changed();
    const c = x.charts.find(c => c.cid === 'm0') || x.charts[0],
      art = c ? uOutArt(EG.build(x, { chart: c, lures: [] })) : [];
    art.forEach(uWant);
    uWant('bio/sea_p');
    const go = () => {
      const M = c && EG.launch(x, { chart: c, lures: [] });
      if (!M) return town('atlas');
      x.hb = { l: [], last: c.cid, set: { cid: c.cid, t: c.t, r: 0, free: 0 }, crs: null, c: null };
      save();
      mapGo(M, art);
    };
    been ? go() : opening(x, go);
    return true;
  };
  globalThis.guideReplay = () => {
    for (const x of DB.heroes) {
      const g = st(x);
      delete g.off;
      g.d = {};
      for (const k of PARTS) g.r[k] = 1;
    }
    save();
  };
  return { due, heard, due1, QUEUE, MET, MINE, DID, task, once, behind, bossLine, lesson, offers, about, saw, st, shut, shown: k => !shut(k), drawn, reveal, next, tick, dot, move, up: () => !box.hidden, hush, skip, NAME };
})();
const FIRST = {
  once: (id, t) => GUIDE.once(id, t),
  tick: C => GUIDE.tick(C),
  lesson: C => GUIDE.lesson(C),
  offers: C => GUIDE.offers(C),
  about: (C, ty) => GUIDE.about(C, ty),
  saw: (C, L) => GUIDE.saw(C, L),
  behind: C => GUIDE.behind(C),
  bossLine: C => GUIDE.bossLine(C)
};
