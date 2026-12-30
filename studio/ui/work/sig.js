// ================= 11.0: the signature of a class (the seal beside your breath), the rush, and what a card in a full hand still says =================
// The rules are SIGX and FT.sig in fight.js, the words SIGS and TAKES in fight_data.js. c.js calls this at a few places and nowhere else: hud, show, info, seen, card, ev, rest.
// No figure is worked out here: each is FT's, or an event of the rules played on a copy.
const uSig = (() => {
  const X = {},
    q = (s, r = document) => r.querySelector(s),
    A = () => FIGHT.A,
    say = (n, o) => {
      try {
        sfx(n, o);
      } catch (e) {}
    },
    hap = k => {
      try {
        buzz(k);
      } catch (e) {}
    },
    nm = u => (u.side === 'us' ? u.n : u.nm || FT.D(u).n).replace(/^The /, 'the '),
    lc = s => s[0].toLowerCase() + s.slice(1),
    turns = n => `${n} ${n > 1 ? 'turns' : 'turn'}`,
    // the sign on the glass of each seal, one line in a 24 box like every other sign of the screen
    SIGN = {
      hide: 'M8.5 13.500 6.800 5.400l7.800-2.200 2.800 10.300M3.500 13.500h17l-1.700 7H5.200zM9 17h6',
      take: 'M7 19v-9.500a5 5 0 0 1 10 0V19M3.500 19.500h17M12 8v6M9.700 10.200h4.600',
      pass: 'M8.500 20.500c-3 0-5-2-5-4.800 0-4.200 4-5.200 3.700-10.700 3.500 2.300 6.300 6 6.300 10.700 0 2.800-2 4.800-5 4.800zM15.500 7.500c3 1.800 5 4.700 5 8.200 0 2.600-1.500 4.300-3.500 4.700',
      store: 'M7 3v17.500M4 20.500h6M4.800 6.500h4.400M18 3l-5.500 8.500h5L14.500 20'
    };
  let el = null,
    key = '',
    marks = [],
    wipe = null,
    late = 0,
    hold = 0,
    held = 0,
    from = 0;

  // ---------- the seal ----------
  function make() {
    const b = q('#fight .g-breath');
    if (!b) return null;
    el = document.createElement('button');
    el.className = 'bare g-sig';
    el.innerHTML = '<i class="gl"></i><span></span><canvas></canvas><b></b><em></em>';
    b.before(el);
    let down = 0;
    const long = () => {
      held = 1;
      tell(1);
    };
    const off = () => {
      clearTimeout(hold);
      hold = 0;
    };
    el.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      held = 0;
      down = e.timeStamp;
      off();
      hold = setTimeout(long, 420);
    });
    /* a slow machine may lift the finger before the clock has struck */ el.addEventListener('pointerup', e => {
      if (hold && !held && e.timeStamp - down > 420) long();
    });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(k, off);
    el.addEventListener('animationend', e => e.target === el && e.animationName === 'ghot' && el.classList.remove('hot', 'paid'));
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('click', e => {
      e.stopPropagation();
      if (!held) X.use();
      held = 0;
    });
    return el;
  }
  // under the board: what it is, how it stands, why it cannot be used now
  const tell = on => {
    const a = A();
    if (a.busy || !C || C.S.over) return;
    a.sel = !on && a.sel?.t === 'sig' ? null : { t: 'sig' };
    a.hov = a.pre = a.kind = null;
    say('ui');
    hap('tap');
    FIGHT.paint();
    FIGHT.hand();
  };
  // one tap: borrow, or choose the card to hide. Where there is nothing to use it tells
  X.use = () => {
    const a = A();
    if (!C || C.S.over) return;
    if (a.busy) {
      late = 1;
      F.hurry();
      return;
    }
    const s = FT.sig(C.S);
    if (!s?.can) return tell(0);
    if (s.k === 'borrow') return FIGHT.act(R => R.borrow());
    if (a.sel?.pick) a.sel = null;
    else a.sel = { t: 'sig', pick: 1 };
    a.hov = a.pre = a.kind = null;
    say('card');
    hap('tap');
    FIGHT.paint();
    FIGHT.hand();
  };
  X.picking = () => !!A().sel?.pick;
  X.pick = u => {
    if (!X.picking() || A().busy) return false;
    const i = C.S.hand.findIndex(k => k.u === u);
    if (i >= 0) FIGHT.act(R => R.hide(i));
    return true;
  };
  // a card carried to the seal
  const over = e => {
    const r = el?.getBoundingClientRect();
    return r && r.width && e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14;
  };
  X.drag = (e, on) => {
    if (C?.S.K.cls !== 'stalker' || !el) return;
    const can = on && FT.sig(C.S).can;
    el.classList.toggle('want', !!can);
    el.classList.toggle('over', !!(can && over(e)));
  };
  X.drop = (u, e) => {
    X.drag(e, 0);
    if (e.type !== 'pointerup' || C?.S.K.cls !== 'stalker' || !over(e) || !FT.sig(C.S).can) return false;
    const i = C.S.hand.findIndex(k => k.u === u);
    return i >= 0 && FIGHT.act(R => R.hide(i));
  };
  // chalk: a figure with its dust, rubbed out by a stroke of the hand when a kill has paid for it
  const NOISE = Array.from({ length: 260 }, (_, i) => [((i * 0.6180339) % 1) * 1.1 - 0.05, ((i * 0.7548776) % 1) * 1.1 - 0.05, 0.35 + ((i * 0.5698402) % 1)]);
  function chalk(L, w = 0) {
    const cv = el.querySelector('canvas'),
      N = cv.clientWidth;
    if (!N) return;
    const d = Math.min(3, devicePixelRatio || 1),
      x = cv.getContext('2d');
    if (cv.width !== Math.round(N * d)) cv.width = cv.height = Math.round(N * d);
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, N, N);
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    const n = L.length,
      put = (s, X_, z, col, a = 1, tilt = 0) => {
        x.save();
        x.translate(X_, N / 2 + z * 0.36);
        x.rotate(tilt);
        x.globalAlpha = a;
        x.font = `700 ${z}px "Gravetide Display",serif`;
        x.fillStyle = col;
        x.fillText(s, 0, 0);
        x.restore();
      };
    if (!n && !w) put('+1', N * 0.47, N * 0.62, '#dff5ee', el.classList.contains('can') ? 0.95 : 0.3, -0.05);
    const z = N * [0, 0.72, 0.58, 0.5][Math.min(3, n)] || 0,
      at = i => N * [0, [0.5], [0.3, 0.7], [0.2, 0.5, 0.8]][Math.min(3, n)][i];
    L.forEach((t, i) => {
      if (t === 1) {
        x.shadowColor = '#ff3a1e';
        x.shadowBlur = N * 0.2;
        put(t, at(i), z, '#ff7a5c', 1, 0.03);
        x.shadowBlur = 0;
        put(t, at(i), z, '#ffd9cc', 0.85, 0.03);
      } else put(t, at(i), z, '#e9e6da', 0.95, i % 2 ? 0.05 : -0.05);
    });
    /* the grain of the stone shows through */ x.globalCompositeOperation = 'destination-out';
    for (const [a, b, r] of NOISE) {
      x.globalAlpha = 0.55;
      x.beginPath();
      x.arc(a * N, b * N, r * N * 0.013, 0, 7);
      x.fill();
    }
    if (w > 0) {
      const p = i => [N * (0.08 + 0.84 * i), N * (0.5 + 0.2 * Math.sin(i * 9.4))];
      x.globalAlpha = 1;
      x.lineWidth = N * 0.42;
      x.lineCap = 'round';
      x.beginPath();
      for (let i = 0; i <= w; i += 0.05) x[i ? 'lineTo' : 'moveTo'](...p(i));
      x.stroke();
      x.globalCompositeOperation = 'source-over';
      x.strokeStyle = '#e9e6da';
      for (let j = 0; j < 7; j++) {
        x.globalAlpha = 0.1 + 0.03 * j;
        x.lineWidth = N * 0.02;
        x.beginPath();
        for (let i = 0; i <= w; i += 0.05) {
          const [a, b] = p(i);
          x[i ? 'lineTo' : 'moveTo'](a, b + (j - 3) * N * 0.06);
        }
        x.stroke();
      }
    }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
  // the marks as the eye has them: events change them one by one while the field plays, and at rest they are what the rules say
  function rub(L) {
    const was = marks;
    marks = L;
    cancelAnimationFrame(wipe);
    if (calm()) return chalk(L);
    const t0 = performance.now(),
      f = t => {
        const p = (t - t0) / 420;
        if (p >= 1.5) return chalk(marks);
        chalk(was, Math.max(0.02, Math.min(1, p)));
        wipe = requestAnimationFrame(f);
      };
    wipe = requestAnimationFrame(f);
    el.classList.remove('paid');
    void el.offsetWidth;
    el.classList.add('paid');
  }
  X.hud = (C, a) => {
    if (!el?.isConnected && !make()) return;
    const S = C.S,
      s = FT.sig(S);
    el.hidden = !s;
    if (!s) return;
    if (F) F.sgs = S.K.cls === 'storm' ? { store: S.store || 0, more: a.busy ? 0 : s.more } : null;
    /* the lamps of Thunder answer at once, everything else when the board is still */ if (a.busy && s.k !== 'store') return;
    const pick = !!a.sel?.pick,
      hid = s.k === 'hide' && S.hand.find(k => k.hid),
      k = JSON.stringify([s, pick, hid?.id, S.quiet, el.clientWidth, a.sel?.t === 'sig']);
    if (k === key) return;
    key = k;
    const last = s.k === 'borrow' && s.val.includes(1),
      lit = s.can || (s.k === 'store' && s.next) || ((s.k === 'take' || s.k === 'pass') && s.val > 0);
    el.className = `bare g-sig k-${s.k}${lit ? ' lit' : ''}${s.can ? ' can' : ''}${pick ? ' pick' : ''}${last ? ' last' : ''}${a.sel?.t === 'sig' ? ' sel' : ''}${hid ? ' hid' : ''}${s.struck ? ' struck' : ''}${s.k === 'store' && el.classList.contains('hot') ? ' hot' : ''}`;
    const [gl, sp, , b, em] = el.children;
    uHtml(sp, s.k === 'borrow' ? '' : hid ? `<img src="assets/skill/${FT.card(S, hid).art}.webp" alt="">` : uSvg(SIGN[s.k]));
    uHtml(b, s.k === 'store' ? [0, 1, 2].map(i => `<i class="${i < s.nc ? 'on' : ''}"></i>`).join('') : (s.k === 'take' || s.k === 'pass') && s.val ? String(s.val) : '');
    /* what the rods hold */ uHtml(gl, s.k === 'store' && s.val + s.more ? `<u class="${s.more ? 'to' : ''}">+${s.val + s.more}</u>` : '');
    uHtml(em, s.k === 'store' ? (s.struck ? 'struck' : s.next ? 'next card' : '') : s.k === 'borrow' && s.val.length ? `-${s.cost}${last ? ' now' : ''}` : pick ? 'which?' : hid ? 'hidden' : '');
    el.setAttribute('aria-label', `${s.k === 'store' ? 'Thunder' : s.n}. ${state(S, s)}`);
    if (s.k === 'borrow') {
      cancelAnimationFrame(wipe);
      marks = s.val.slice();
      chalk(marks);
    }
  };
  // said without being asked: just after you have borrowed, and in the last turn before it is due
  X.owes = S => {
    const s = S.K.cls === 'reaver' && FT.sig(S);
    if (!s || !s.val.length || !(S.lent || s.val.includes(1))) return '';
    const n = Math.min(...s.val);
    return `<b class="wrn">On the Slate:</b> ${n > 1 ? `kill somebody within ${turns(n)}` : 'kill somebody this turn'}, or lose ${s.cost} life. `;
  };
  // how it stands, in a sentence
  function state(S, s) {
    if (s.k === 'borrow')
      return s.val.length
        ? `${s.val.length > 1 ? 'Open marks' : 'One open mark'}: ${s.val.map(n => (n > 1 ? turns(n) : 'the last turn')).join(', ')}. ${s.val.includes(1) ? `Kill somebody this turn, or it costs ${s.cost} life.` : `Kill somebody and it is paid. Too late, and it costs ${s.cost} life.`}`
        : s.can
          ? 'No open marks. Tap it for 1 breath now.'
          : 'No open marks.';
    if (s.k === 'hide') {
      const k = S.hand.find(k => k.hid);
      return k ? `${FT.card(S, k).n} is up your sleeve.` : s.can ? 'Tap it, then the card to hide.' : '';
    }
    if (s.k === 'take') return s.val ? `${s.val} lie here with something to keep. Aim Raise at one to read it.` : 'Nobody lies here with something to keep yet.';
    if (s.k === 'pass') return s.val ? `${s.val} of those who burn ${s.val > 1 ? 'have' : 'has'} somebody beside them to pass it to.` : 'Nobody who burns stands beside another now.';
    const T_ = S.quiet ? '' : s.struck ? 'Thunder has struck this turn. ' : s.next ? 'Your next card brings Thunder. ' : `${s.nc ? 'One card' : 'No card'} played: ${s.nc ? 'the second after it' : 'the third'} this turn brings Thunder. `;
    if (!s.rod) return T_.trim();
    return `${T_}In your rods: ${s.val} stored${s.more ? `, ${s.more} more when you end the turn` : ''}. ${s.val >= T10.store ? 'Full.' : s.up ? '' : 'You need a rod standing.'}`;
  }
  X.info = C => {
    const S = C.S,
      s = FT.sig(S);
    if (X.picking()) return `<h3>${s.n}</h3><p class="do"><u>Tap the card to hide</u></p><p class="tx">It stays in your hand until you play it, and costs nothing if everyone it hits has their back to you.</p>`;
    if (s.k === 'store') return `<h3>Thunder</h3><p class="do">${state(S, s)}</p><p class="tx">It hits everyone with Shock${s.rod ? ` and everyone next to a rod. <b>${s.n}.</b> ${s.d}` : '. With a rod on the shore you can store it too.'}</p>`;
    return `<h3>${s.n}</h3><p class="do">${state(S, s)}${!s.can && s.why && !S.quiet ? ` <b class="wrn">${s.why}</b>` : ''}</p><p class="tx">${s.d}</p>`;
  };

  // ---------- on the ground: who keeps what, whom the fire goes to, where stored Thunder strikes, from where a hidden card is free ----------
  X.show = (I, C, a) => {
    const S = C.S,
      o = {},
      k = a.sel?.t === 'card' && S.hand.find(k => k.u === a.sel.u),
      c = k && FT.card(S, k),
      i = k ? S.hand.indexOf(k) : -1,
      cls = S.K.cls,
      w = S.w.w;
    if (cls === 'binder' && !S.quiet) {
      const hot = c?.raise ? new Set(FT.aims(S, i).map(p => FT.key(S, p.y, p.c))) : null;
      o.graves = S.graves
        .map(g => ({ g, y: Math.floor(g / w), c: g % w }))
        .filter(p => FT.on(S, p.y, p.c))
        .map(p => ({ y: p.y, c: p.c, t: FT.takesAt(S, p.y, p.c)?.n || '', hot: !!hot?.has(p.g) }));
      if (hot && !a.hov) I.names = [...(I.names || []), ...o.graves.filter(p => p.t && p.hot && !FT.at(S, p.y, p.c)).map(p => ({ y: p.y, c: p.c, s: p.t }))];
    }
    if (cls === 'pyre' && !S.quiet) {
      const id = a.sel?.t === 'foe' && a.sel.id,
        e = id && S.foes.find(e => e.id === id),
        t = e && FT.passTo(S, e);
      o.pass = t ? [{ a: e.id, b: t.id }] : (i >= 0 && a.pre?.N.ev ? a.pre.N.ev : []).filter(e => e.t === 'pass').map(e => ({ a: e.a, b: e.b }));
    }
    if (cls === 'storm' && !S.quiet) {
      // with a rod in hand the line it would make, never the one that stands now
      const N = i >= 0 && a.pre?.N && !a.pre.N.quiet && !a.pre.N.over ? a.pre.N : null;
      if (k && FT.card(S, k).rod) o.arc = N ? FT.arcCells(N) : [];
      else if (S.store > 0 && S.nc === (FT.has(S, 'thunder2') ? 1 : 2)) o.arc = FT.arcCells(N || S);
    }
    const z = S.hand.find(k => k.hid);
    if (z) {
      const n = q(`#fight .g-card[data-u="${z.u}"]:not(.gone) .co`),
        j = S.hand.indexOf(z),
        p = z === k && a.hov ? FT.aimAt(S, j, ...a.hov) : null,
        v = p ? FT.costOf(S, z, p) : X.price(S, z, j);
      if (z === k)
        o.free = FT.aims(S, j)
          .filter(p => !p.self && FT.cost(S, k) > 0 && FT.costOf(S, k, p) === 0)
          .map(p => [p.y, p.c]);
      if (n) {
        n.textContent = v;
        n.classList.toggle('less', v < FT.card(S, z).cost);
      }
    }
    I.sig = o;
  };
  // what a hidden card says while it is pointed at nobody: nothing, if every way of playing it would be from behind
  X.price = (S, k, i) => {
    const n = FT.cost(S, k);
    if (!k.hid || !n) return n;
    const L = FT.aims(S, i);
    return L.length && L.every(p => FT.costOf(S, k, p) === 0) ? 0 : n;
  };
  // what somebody you look at keeps, or would pass on
  X.of = u => {
    const S = C.S;
    if (u.side === 'us') return u.trait && TAKES[u.trait] ? `<p class="tx"><b>${TAKES[u.trait].n}.</b> ${FT.traitText(S, u.trait)}</p>` : '';
    const t = !S.quiet && FT.passTo(S, u);
    return t ? `<p class="do"><b class="w-burn g-kw">${C.ahead()?.fell.includes(u.id) ? 'It falls when you end the turn, and its' : 'If it falls now, its'} ${u.st.burn} Burn goes to ${/^the /.test(nm(t)) || t.nm ? nm(t) : 'the ' + nm(t)}.</b></p>` : '';
  };
  // what the card you point with would do besides, after the words c.js has for it
  X.seen = (r, c) => {
    const S = C.S,
      N = r.N,
      o = [],
      K = r.L.filter(x => x.side === 'foe' && x.dead).length;
    if (c?.raise) {
      const T = FT.takesAt(S, r.a.y, r.a.c),
        g = S.graves.includes(FT.key(S, r.a.y, r.a.c));
      if (T) o.push(`<b class="ok">${T.n}</b>, from ${/^[AEIOU]/.test(T.who) ? 'an' : 'a'} ${T.who}: ${lc(T.d).replace(/\.$/, '')}`);
      else if (g) o.push('This one keeps nothing: a plain Husk');
    }
    for (const e of (N.ev || []).filter(e => e.t === 'pass')) {
      const t = S.foes.find(x => x.id === e.b);
      if (t) o.push(`<b class="w-burn g-kw">${e.n} Burn</b> goes to ${t.nm || 'the ' + nm(t).replace(/^the /, '')}`);
    }
    if (N.rushed && !S.rushed && S.mine !== 1) o.push(`<b class="ok">${K > 1 && S.tk < 2 ? 'Three' : 'The third'} this turn: 1 breath and a card</b>`);
    if (c?.rod && !N.over && !N.quiet && N.pals.filter(p => p.hp > 0 && p.k === 'rod').length > 1) o.push('Stored Thunder would strike the marked squares');
    const no = c?.draw && !N.over && !N.quiet && N.seen === S.seen ? X.noDraw(N, c, S) : '';
    if (no) o.push(`<b class="wrn">${no}</b>`);
    return o.length ? o.join('. ') + '. ' : '';
  };

  // ---------- why a card costs what it costs, and why it drew nothing ----------
  // [in full, in a word]
  X.costWhy = (S, k, c, n) => {
    if (S.quiet) return null;
    if (n > c.cost) return ['1 more, you walked', 'you walked'];
    if (n === c.cost) return null;
    if (k.u === S.nil) return ['Free, it came back', 'came back'];
    if (n === 0 && FT.has(S, 'first') && S.turn <= 1 && !S.nc && !S.firstDone) return ['Free, first in the fight', 'first card'];
    if (n === 0 && FT.has(S, 'bfree') && S.turn % 4 === 0 && !S.nc) return ['Free, every fourth turn', 'fourth turn'];
    if (c.once0 && !(S.fr || []).includes(c.id)) return ['Free, first in the fight', 'first time'];
    return c.early && !S.nc ? ['1 less as your first card', 'first card'] : null;
  };
  // N: how things stand after the card. S0: before it
  X.noDraw = (N, c, S0) => {
    const m = N.me;
    if (!(c.cost > 0) && S0.used.includes('+' + c.id)) return 'No card: it has drawn one this turn';
    if (c.drawIf) {
      const L = FT.awake(N).filter(e => FT.gap(e, m) <= 1);
      if (!L.length) return 'No card: nobody is next to you';
      if (c.drawIf === 'back' && L.every(e => FT.side(e, m.y, m.c) > 0)) return 'No card: they are facing you';
    }
    if (N.hand.length >= 8) return 'No card: your hand is full';
    return N.draw.length + N.disc.length ? '' : 'No card: none left to draw';
  };
  let was = null;
  X.before = (S, c, e) => {
    const r = e?.getBoundingClientRect();
    was = c?.draw ? { c, S0: { used: S.used.slice() }, x: r ? r.left + r.width / 2 : 0, y: r ? r.top + r.height / 2 : 0 } : null;
  };
  X.after = S => {
    const w = was;
    was = null;
    if (!w || S.over || S.quiet || S.ev.some(e => e.t === 'draw' && !e.back)) return;
    const t = X.noDraw(S, w.c, w.S0);
    if (t) X.note(t, w.x, w.y);
    return t;
  };
  // a line where the eye is: in the gap a card has left, at the pin just pressed
  X.note = (t, x, y) => {
    const f = q('#fight'),
      R = f.getBoundingClientRect(),
      n = document.createElement('div');
    q('.g-nod', f)?.remove();
    n.className = 'g-nod';
    n.setAttribute('role', 'status');
    n.textContent = t;
    f.append(n);
    const w = n.offsetWidth / 2 + 6;
    n.style.left = Math.max(w, Math.min(R.width - w, x - R.left)) + 'px';
    n.style.top = Math.max(20, Math.min(R.height - 24, y - R.top)) + 'px';
    setTimeout(() => n.remove(), 2300);
  };

  // ---------- a card that has no room for its words: the name, the cost, and its figures ----------
  const FIG = {
      blade: 'M56 3l5 5-33 33 6 6-5 5-8-8-11 12-6-6 12-11-8-8 5-5 6 6z',
      shell: 'M32 3l25 8v18c0 16-10 26-25 32C17 55 7 45 7 29V11z'
    },
    ico = k => `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="${FIG[k]}"/></svg>`;
  X.figures = (S, c) => {
    const Ks = ['v', 'g', 'pg', 'pm', 'ph', 'mp', 'keg', 'pay', 'rl', 'ra', 'decoy', 'fire', ...Object.keys(c.fx || {})],
      V = FT.text(S, { ...c, tx: Ks.map(k => `{${k}}`).join('~') + '~ Guard Draw draw Shove shove' }).split('~'),
      v = Object.fromEntries(Ks.map((k, i) => [k, V[i]])),
      o = [],
      t = (s, cl = '') => o.push(`<i${cl ? ` class="${cl}"` : ''}>${s}</i>`);
    if (c.v || c.by === 'guard') t(ico('blade') + v.v + (c.rep > 1 ? ` x${c.rep}` : ''), 'hit');
    else if (c.by) t(`${ico('blade')}${c.mul > 1 ? c.mul + 'x ' : ''}${c.pot ? 'all ' : ''}${WORDS[c.by].n}`, 'hit w-' + c.by);
    if (c.guard) t(ico('shell') + v.g, 'w-guard');
    for (const k in c.fx || {}) if (c.fx[k]) t(k === 'weak' || k === 'exposed' ? WORDS[k].n : `${v[k]} ${WORDS[k].n}`, 'w-' + k);
    if (c.each) t('a card played');
    if (c.per) t(`more for ${WORDS[c.per].n}`, 'w-' + c.per);
    if (c.fire) t(`${v.fire} Burn`, 'w-burn');
    if (c.dbl) t(`2x ${WORDS[c.dbl].n}`, 'w-' + c.dbl);
    if (c.raise) t(`Raise ${v.rl}`);
    if (c.decoy) t(`Decoy ${v.decoy}`);
    if (c.rod) t('Rod');
    if (c.guardOf) t(`+ ${WORDS[c.guardOf].n}`, 'w-' + c.guardOf);
    if (c.trap) t('Trap');
    if (c.farX) t(`${c.farX}x from ${T10.far}`);
    if (c.area === 'backs') t('Backs, unhurt');
    if (c.push) t(c.push > 8 ? 'Shove away' : `Shove ${c.push}`);
    if (c.brk) t('Shove back');
    if (c.pull) t('Drag');
    if (c.lure) t(`Lure ${c.lure}`);
    if (c.keg) t(`${ico('blade')}${v.keg} Keg`, 'hit');
    if (c.crowd) t('Friends too');
    if (c.flare) t('a fire');
    if (c.breathPer) t('Breath each', 'br');
    if (c.aim === 'step') t(`Walk ${c.rng}`);
    if (c.blink) t('Get behind');
    if (c.swap) t('Swap');
    if (c.steps) t(`${c.steps} free`);
    if (c.palGuard) t(`${ico('shell')}${v.pg} yours`, 'w-guard');
    if (c.palMight) t(`${v.pm} Might`, 'w-might');
    if (c.mightPer) t(`${v.mp} Might each`, 'w-might');
    if (c.palHeal) t(`Mend ${v.ph}`);
    if (c.pay) t(`Lose ${v.pay}`);
    if (c.win) t(c.win < 1 ? 'Win life back' : 'Win it all back');
    if (c.throng) t('More with yours');
    if (c.low) t('2x under half');
    if (c.draw) t(c.draw > 1 ? `${c.draw} cards` : 'Card');
    if (c.breath) t(`${c.breath} breath`, 'br');
    return o.join('') || `<i class="say">${FT.text(S, c).split('. ')[0].replace(/\.$/, '')}</i>`;
  };
  // is there room for the words? M: how the screen lies
  X.few = (M, n, w, hh) => n > 5 || (M === 'side' ? hh < 84 : M === 'wide' ? hh < 150 : false);
  // the one you touch opens to its full words, over its neighbours: nothing else moves
  X.open = (M, r, x, y, w, hh, hid) => {
    const W = M === 'side' ? r.w - 4 : Math.min(r.w - 8, Math.max(w, M === 'tall' && r.w < 520 ? 176 : 172)),
      H_ = M === 'side' ? Math.min(136, r.h) : M === 'tall' && r.w < 520 ? Math.min(r.h - 2, 148) : Math.min(r.h - (hid ? 24 : 6), M === 'tall' ? 262 : 232);
    return { w: W, h: H_, x: clamp(x + w / 2 - W / 2, 3, Math.max(3, r.w - W - 3)), y: clamp(y + hh / 2 - H_ / 2, 1, Math.max(1, r.h - H_ - (hid ? 12 : 1))) };
  };
  // whoever stays when the turn ends, the same way round as end() in fight.js has it
  X.kept = S => {
    const stay = S.hand.filter(k => k.hid || FT.card(S, k).stay),
      L = S.hand.filter(k => !stay.includes(k)).sort((a, b) => (b.u === S.keep) - (a.u === S.keep) || FT.card(S, b).cost - FT.card(S, a).cost);
    return new Set([...L.slice(0, FT.has(S, 'keep2') ? 3 : 1), ...stay].map(k => k.u));
  };
  X.pin = (S, k, on) => (S.quiet || k.hid ? '' : `<span class="kp${on ? ' on' : ''}" data-k="${k.u}">${on ? '<i></i><em>Kept</em>' : uSvg('M9 3.500h6l-.8 6 3.300 3.500h-11l3.300-3.500zM12 13v7.500')}</span>`);
  X.pinned = (S, u, b) => {
    const r = b.getBoundingClientRect(),
      on = X.kept(S).has(u);
    X.note(on ? 'Stays in your hand next turn' : 'Goes when the turn ends', r.left + r.width / 2, r.top + r.height + 14);
  };
  X.cuff = k => (k.hid ? '<span class="cf"><b>Free from behind</b></span>' : '');

  // ---------- three in one turn ----------
  X.more = S => S.tk === T10.rush - 1 && !S.rushed && !S.quiet && FT.awake(S).length > 0;
  X.beads = S => (X.more(S) ? '<s><i></i><i></i><i class="o"></i></s>' : '');
  // the card a rush gives comes from where you stand, not from the deck
  X.drained = L => {
    const i = L.findIndex(e => e.t === 'rush');
    from = i < 0 ? 0 : L.slice(i).find(e => e.t === 'draw' && !e.back)?.u || 0;
  };
  X.born = (u, e, w, h_) => {
    if (u !== from || calm() || !F?.hero) return;
    from = 0;
    const p = F.meAt(),
      s = q('#fight .g-scene').getBoundingClientRect(),
      r = e.parentElement.getBoundingClientRect();
    e.style.transform = `translate(${(p.x + s.left - r.left - w / 2).toFixed(1)}px,${(p.y + s.top - r.top - h_).toFixed(1)}px) scale(.3) rotate(-14deg)`;
    e.classList.add('gift');
    setTimeout(() => e.classList.remove('gift'), 1300);
  };
  const jolt = (e, c) => {
    if (!e) return;
    e.classList.remove(c);
    void e.offsetWidth;
    e.classList.add(c);
  };
  X.ev = e => {
    if (!el) return;
    if (e.t === 'mark') {
      marks = [...marks, 3];
      chalk(marks);
      jolt(el, 'hot');
      jolt(q('#fight .g-breath'), 'flare');
    } else if (e.t === 'paid') {
      rub(e.n ? marks.slice(-e.n) : []);
      if (!marks.length) uHtml(el.lastElementChild, '');
      key = '';
    }
    else if (e.t === 'due') {
      marks = marks.filter(n => n > 1);
      jolt(el, 'bad');
    } else if (e.t === 'thunder' || e.t === 'store' || e.t === 'hide' || e.t === 'arc') jolt(el, 'hot');
    else if (e.t === 'rush') {
      jolt(q('#fight .g-breath'), 'flare');
      hap('rare');
      try {
        if (typeof dotSays === 'function') dotSays('rush');
      } catch (x) {}
    }
  };
  // each is explained once, when it first matters. One line, by Dot
  const ONCE = {
    borrow: ['sg_borrow', (S, s) => s.can && S.breath === 0 && S.hand.some(k => FT.cost(S, k) === 1), '<b>Out of breath? Tap the slate.</b> You get 1 now. A kill within three turns pays for it.'],
    hide: ['sg_hide', (S, s) => s.can && S.turn >= 2 && FT.awake(S).some(e => FT.gap(e, S.me) <= 2), '<b>Tap the sleeve and hide a card.</b> It costs nothing if everyone it hits has their back to you.'],
    take: ['sg_take', (S, s) => s.val > 0 && S.hand.some(k => FT.card(S, k).raise), '<b>That one can keep what it was good at.</b> Aim Raise at the lit grave to read it.'],
    pass: ['sg_pass', (S, s) => s.val > 0, '<b>Two side by side, and one of them burns.</b> If it falls, its fire goes to the other.'],
    store: ['sg_store', S => S.store > 0, '<b>Your rods hold what you did not use.</b> Your next Thunder strikes between them too.']
  };
  X.rest = C => {
    const S = C.S,
      s = FT.sig(S);
    if (late) {
      late = 0;
      if (!S.over && s?.can) return setTimeout(X.use, 0);
    }
    if (!s || S.quiet || S.over || typeof FIRST === 'undefined') return;
    const [id, f, t] = ONCE[s.k];
    if (f(S, s)) FIRST.once(id, t);
  };
  return X;
})();
