// ================= the fight, on the screen (10.0) =================
// Run (run10.js) decides, FT (fight.js) gives every figure, Field (battle.js) draws the place. This file turns one into the other and listens to the finger.
// One rule for touch everywhere: the first touch shows, the second on the same thing does it. Nothing changes place because of a tap.
// A tap that does nothing says why where the finger is (word). One that comes while they are still moving is kept and done after (later, flush), or dropped with a word. It never turns into a walk.
// End turn ends a turn and walks on where nobody wakes. Whatever wakes somebody is a button of its own, in another place (data-g="on").
// Others call fight(M, snap). When it is over and the last blow has been seen, this calls finish(C). pend() is called after every turn and when a pack is down.
const uHtml = (el, s) => {
    if (el._h !== s) {
      el._h = s;
      el.innerHTML = s;
    }
  },
  uCap = s => s[0].toUpperCase() + s.slice(1),
  uSvg = p =>
    `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" d="${p}"/></svg>`;
// what the life and breath glasses hold: a liquid that sloshes, and pale on top of it what is about to go
class UOrb {
  constructor(el, tex, hi, deep) {
    this.el = el;
    this.cv = el.querySelector('canvas');
    this.x = this.cv.getContext('2d');
    this.tex = 'ui/' + tex;
    this.hi = hi;
    this.deep = deep;
    this.lv = this.to = 1;
    this.sl = 0;
    this.th = 0;
    this.t = Math.random() * 9;
  }
  draw(dt) {
    const N = 132,
      x = this.x,
      R = N / 2;
    if (this.cv.width !== N * 2) this.cv.width = this.cv.height = N * 2;
    x.setTransform(2, 0, 0, 2, 0, 0);
    const d = this.to - this.lv;
    if (calm()) this.lv = this.to;
    else {
      this.lv += d * Math.min(1, dt * 7);
      this.sl = Math.min(9, this.sl * Math.pow(0.25, dt) + Math.abs(d) * dt * 60);
      this.t += dt;
    }
    const t = this.t,
      im = ART.get(this.tex),
      y0 = N * (1 - this.lv * 0.94 - 0.03),
      A = 1.6 + this.sl;
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.fillStyle = '#04080a';
    x.fillRect(0, 0, N, N);
    if (this.lv > 0.004) {
      const wy = (q, k, p) => y0 + Math.sin(q * 0.055 + t * k + p) * A + Math.sin(q * 0.11 - t * k * 1.4) * A * 0.45,
        body = (k, p, up) => {
          x.beginPath();
          x.moveTo(0, N);
          for (let q = 0; q <= N; q += 6) x.lineTo(q, wy(q, k, p) + up);
          x.lineTo(N, N);
          x.closePath();
        };
      x.save();
      body(2.3, 0, 0);
      x.clip();
      x.fillStyle = this.deep;
      x.fillRect(0, 0, N, N);
      if (im) {
        const S = 200,
          o = (t * 9) % S,
          u = (t * 5) % S;
        for (let i = -1; i < 1; i++) for (let j = -1; j < 1; j++) x.drawImage(im, i * S + o, j * S + u, S + 1, S + 1);
      }
      const g = x.createLinearGradient(0, y0, 0, N);
      g.addColorStop(0, 'rgba(255,240,220,.12)');
      g.addColorStop(0.16, 'rgba(255,240,220,0)');
      g.addColorStop(1, 'rgba(0,2,4,.78)');
      x.fillStyle = g;
      x.fillRect(0, y0 - 12, N, N);
      x.restore();
      x.strokeStyle = this.hi;
      x.lineWidth = 1.3;
      x.globalAlpha = 0.7;
      x.beginPath();
      for (let q = 0; q <= N; q += 6) x[q ? 'lineTo' : 'moveTo'](q, wy(q, 2.3, 0));
      x.stroke();
      x.globalAlpha = 1;
    }
    if (this.th > 0.001) {
      const yb = N * (1 - Math.max(0, this.lv - this.th) * 0.94 - 0.03),
        dead = this.th >= this.lv - 0.001,
        k = 0.5 + 0.5 * Math.sin(t * (dead ? 9 : 4.5));
      x.fillStyle = `rgba(14,2,6,${0.55 + 0.16 * k})`;
      x.fillRect(0, y0, N, Math.max(3, yb - y0));
      x.strokeStyle = dead ? '#ff5a4a' : '#ffb48c';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(3, yb);
      x.lineTo(N - 3, yb);
      x.stroke();
    }
    const s = x.createRadialGradient(R * 0.8, R * 0.62, R * 0.1, R, R, R);
    s.addColorStop(0, 'rgba(255,255,255,.05)');
    s.addColorStop(0.62, 'rgba(0,0,0,.08)');
    s.addColorStop(1, 'rgba(0,0,0,.72)');
    x.fillStyle = s;
    x.fillRect(0, 0, N, N);
  }
}
const FIGHT = (() => {
  const A = { sel: null, hov: null, busy: false, ended: false, buf: null },
    q = (s, r = document) => r.querySelector(s),
    gid = i => document.getElementById(i),
    pl = (n, s) => (n === 1 ? s : s.endsWith('s') ? s + 'es' : s + 's'),
    first = n => {
      const w = n.split(' ');
      return w[0] === 'The' ? n : /^(Old|Widow|Small)$/.test(w[0]) ? w[1] || n : w[0];
    },
    clamp_ = (v, a, b) => Math.max(a, Math.min(b, v)),
    esc_ = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  let E = null,
    OL = null,
    OM = null,
    S = null,
    slots = [],
    sent = {},
    drag = null,
    orbT = 0,
    warm = 0,
    endT = 0;
  const nm = u => (!u ? 'Somebody' : u.id === 'me' ? 'You' : u.side === 'us' ? (u.thing ? u.n : first(u.n)) : u.nm || FT.D(u).n),
    // what ending the turn would do. Never a loss below nothing: a company beaten gives some life back, and that is gain
    fit_ = P => {
      if (P && P.me < 0) {
        P.gain = -P.me;
        P.me = 0;
      }
      return P;
    },
    now_ = () => fit_(C.ahead()),
    ahead_ = N => fit_(FT.ahead(N)),
    // an order that is looked at and not given yet: how things would stand with it (N), and what ending the turn would cost then (P)
    ordered = () => {
      const p = A.sel?.t === 'pal' && A.hov && !S.quiet && !S.order && byId(A.sel.id),
        O = p && orderAt(p, ...A.hov);
      if (!O) return null;
      const key = C.n + '.' + p.id + '.' + JSON.stringify(O);
      if (A.ord?.key === key && A.ord.S === S) return A.ord;
      const N = FT.copy(S);
      N.ev = [];
      N.order = { pal: p.id, ...O };
      return (A.ord = { key, S, N, P: ahead_(N) });
    },
    thenT = (P, a) =>
      a.dead
        ? `${costsT(P, a).replace('if you then end the turn, you', 'Then you').replace(/<\/b>$/, '.</b>')} `
        : a.me
          ? `<b class="${a.me < P.me ? 'ok' : 'red'}">Then you lose ${a.me}${a.me === P.me || P.dead ? '' : `, not ${P.me || 'nothing'}`}.</b> `
          : P.me || P.dead
            ? '<b class="ok">Then you lose nothing.</b> '
            : 'Then you lose nothing. ',
    named = u => !!(u.nm || u.boss || u.run || FT.D(u)?.rival),
    DBS = () => (typeof DB !== 'undefined' && DB) || { spd: 1 },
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
    W_ = k => `<b class="w w-${k}">${WORDS[k].n}</b>`;
  // he, she, it or they: one table for bosses, rivals, hired hands and those monsters that are somebody. Any other is it, unless it is somebody you once failed to reach (people.js)
  const PRO = { b_witch: 'she', b_moth: 'she', b_isolde: 'she', r_widow: 'she', nan: 'she', ada: 'she', leech: 'she', buoy: 'she', archer: 'he', acolyte: 'he', whaler: 'he', brute: 'he', wisp: 'he', stoker: 'he', lamplighter: 'he', potter: 'he', b_tide: 'it', b_wheel: 'it', b_council: 'they', r_twins: 'they' },
    PROW = { he: ['he', 'him', 'his'], she: ['she', 'her', 'her'], it: ['it', 'it', 'its'], they: ['they', 'them', 'their'] },
    pro = u => {
      const f = u.carry?.folk && typeof PEOPLE !== 'undefined' && PEOPLE.by[u.carry.folk],
        [he, him, his] = PROW[f ? (f.g === 'him' ? 'he' : 'she') : PRO[u.k] || (u.boss || u.run || FT.D(u)?.rival || HIRES[u.k] ? 'he' : 'it')],
        many = he === 'they';
      return { he, him, his, He: uCap(he), s: many ? '' : 's', has: many ? 'have' : 'has', is: many ? 'are' : 'is' };
    };
  const words = t =>
    esc_(t)
      .replace(/\b(Guard|Might|Burn|Poison|Bleed|Chill|Shock|Exposed|Weakened|Weaken)\b/g, '<b class="w">$1</b>')
      .replace(/(\d+)/g, '<b>$1</b>');
  // under the board each of those words is a button that says what it means (uTip in word.js)
  const kwB = (k, t = WORDS[k].n) => `<button class="bare g-kwb w-${k}" data-a="kw" data-v="${k}">${t}</button>`,
    told = t => words(t).replace(/<b class="w">(\w+)<\/b>/g, (m, n) => (k => (k ? kwB(k, n) : m))(n === 'Weaken' ? 'weak' : Object.keys(WORDS).find(k => WORDS[k].n === n)));
  // the eye at the top: half shut, simple; open, detailed
  const EYE = ['M2 11.500h20c-4.500 7.500-15.500 7.500-20 0zM8.700 11.500a3.300 3.300 0 0 0 6.600 0', 'M2 12c4.500-7 15.500-7 20 0-4.500 7-15.500 7-20 0zM12 8.700a3.300 3.300 0 1 1-.01 0z'].map(uSvg);
  const IC10 = { undo: 'M9 7H4V2M4.500 7a8.500 8.500 0 1 1-1 7', menu: 'M4 6h16M4 12h16M4 18h16', pin: 'M8 3h8l-1 7 3 4H6l3-4zM12 14v7' };
  // ---------- the parts of the screen. Made once, in here, so that nothing else depends on how they lie ----------
  function build() {
    if (E) return;
    const f = gid('fight');
    let cv = gid('cv');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'cv';
    }
    f.innerHTML = `<div class="g-scene"></div><header class="g-top"><button class="bare g-b g-menu" data-g="menu" aria-label="Menu">${uSvg(IC10.menu)}</button><div class="g-name"><b></b><span></span></div><div class="g-cmd"></div><div class="g-way" aria-hidden="true"></div><button class="bare g-b g-pack" data-g="pack" hidden></button><button class="bare g-b g-eye" data-g="fig" hidden></button><button class="bare g-b g-spd" data-g="speed" aria-label="Speed"></button></header>
<div id="fld" class="g-board"></div><div class="g-info" role="status" aria-live="polite"></div><div class="g-dob"></div><div class="g-hand" aria-label="Your hand"></div><div class="g-place" hidden></div>
<footer class="g-foot"><div class="g-orb g-life" role="img"><canvas></canvas><b></b><em></em></div><button class="bare g-b g-fl" data-g="drink"></button><button class="bare g-b g-undo" data-g="undo" aria-label="Undo">${uSvg(IC10.undo)}<small>Undo</small></button><button class="bare g-b g-end" data-g="end"></button><div class="g-orb g-breath" role="img"><canvas></canvas><b></b><em></em></div></footer><div class="g-word" role="status" hidden></div><div class="g-ask" hidden></div>`;
    q('.g-scene', f).append(cv);
    E = { f, cv, fld: gid('fld') };
    for (const k of ['name', 'cmd', 'place', 'way', 'spd', 'info', 'dob', 'hand', 'life', 'fl', 'undo', 'end', 'breath', 'ask', 'foot', 'menu', 'word', 'pack', 'eye']) E[k] = q('.g-' + k, f);
    OL = new UOrb(E.life, 'liq_life', '#ff9d86', '#5a0f12');
    OM = new UOrb(E.breath, 'liq_mana', '#a9f0e6', '#0c3a40');
    f.addEventListener('click', e => {
      const b = e.target.closest('[data-g]');
      if (!b) return;
      A.pt = e.detail ? [e.clientX, e.clientY] : midOf(b);
      finger(b.dataset.g, b);
      A.pt = null;
    });
    // a dark button lets the finger through (fight.css), so that it can say why it is dark
    f.addEventListener('pointerdown', e => {
      if (e.button > 0 || !E.ask.hidden || !C || S.over) return;
      const b = [...f.querySelectorAll('.g-b:disabled')].find(b => {
        const r = b.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (!b) return;
      if (A.busy) F.hurry();
      word(dull(b), [e.clientX, e.clientY]);
    });
    E.fld.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      e.preventDefault();
      touch(e.clientX, e.clientY);
    });
    E.fld.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' && !drag) hover(e.clientX, e.clientY);
    });
    E.hand.addEventListener('pointerdown', grab);
    // a mouse opens a short card by resting on it
    for (const t of ['pointerover', 'pointerleave'])
      E.hand.addEventListener(t, e => {
        const u = t === 'pointerover' ? +e.target.closest('.g-card:not(.gone)')?.dataset.u || 0 : 0;
        if (e.pointerType !== 'mouse' || A.over === u) return;
        A.over = u;
        if (!drag && !A.busy && C) hand();
      });
    addEventListener('pointermove', pull);
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    addEventListener('keydown', keys);
    new ResizeObserver(() => {
      if (!f.hidden && C) {
        shape();
        F?.size();
        hand(1);
      }
    }).observe(f);
  }
  // three ways to lie: tall (a phone, a tablet upright), side (nearly square: cards beside the board), wide. A phone on its side is wide too, and short
  const shape = () => {
    const r = E.f.getBoundingClientRect(),
      k = r.width / Math.max(1, r.height),
      low = r.height < 480 && k > 1.6,
      m = (r.width >= 1000 && k > 1.15) || low ? 'wide' : k > 0.82 ? 'side' : 'tall';
    E.f.classList.toggle('g-short', low);
    for (const c of ['wide', 'side', 'tall']) E.f.classList.toggle('g-' + c, c === m);
    A.mode = m;
  };
  // ---------- what the field is told ----------
  const artOf = u =>
    u.id === 'me' ? 'h_' + S.K.cls : u.side === 'foe' ? u.k : u.k === 'rod' || u.k === 'decoy' ? 'c_' + u.k : u.dead ? 'm_' + u.k : 'c_' + HIRES[u.k].art;
  const poseOf = u => {
    const b = u.int;
    return !b || u.slp || u.side !== 'foe' ? null : FT.froze(u) ? null : b.k === 'shell' ? 'shell' : b.k === 'shot' ? 'aim' : !b.go && b.d ? 'wind' : null;
  };
  const folk_ = (f, ...a) => (typeof FOLK === 'undefined' ? null : FOLK[f](...a)); // somebody in danger, and what a leader wears: folk.js
  // companies (12.0): the order a captain has given, while he lies asleep already; what his purse is worth; the name of a company
  const orderOf = u => (u.cap ? S.cmds?.find(o => o.id === u.id)?.k || S.w.packs[u.pk]?.order || '' : ''),
    /* a boss's room and the wreck, the runner and the winch have only a key in place of a name; an older saved fight still carries it */ coOf = L => (n => (n && !/^(boss|strip|run|hold)$/.test(n) && L.every(e => e.pk === L[0].pk) ? n : ''))(L.length && S.w.packs[L[0].pk]?.name),
    purseT = e => (e.purse ? `${uCap(pro(e).he)} carr${pro(e).s ? 'ies' : 'y'} ${e.purse} salt, and ${Math.round(e.purse * T10.purse)} while at least half of the company stands.` : '');
  const unitOf = u => ({
    id: u.id,
    ty: artOf(u),
    n: nm(u),
    wear: folk_('wear', u),
    y: u.y,
    c: u.c,
    s: u.s,
    hp: Math.max(0, u.hp),
    max: u.max,
    g: u.g,
    foot: u.foot || 0,
    foot0: u.foot != null ? (u.foot || 0) + (u.ways || []).length : 0,
    st: { ...u.st },
    f: u.f,
    r: u.r || 0,
    slp: u.slp ? 1 : 0,
    boss: u.boss ? 1 : 0,
    ally: u.side === 'us' ? 1 : 0,
    me: u.id === 'me' ? 1 : 0,
    thing: u.thing || u.prop ? 1 : 0,
    prop: u.prop ? 1 : 0,
    fuse: u.lit ? 1 : 0,
    cap: u.cap ? ORDERS[orderOf(u)]?.ic || '' : null,
    tag: u.cap ? 'Captain' : u.run ? 'Runner' : '',
    chg: u.boss && u.int?.n === 1 && !u.int.go && u.int.d ? 1 : 0,
    tr: u.tr === 'warded' && u.wd ? '' : u.tr || '',
    pose: poseOf(u)
  });
  // a map without a boss: how what it asks for stands (aims.js), once its place is reached. P: what is being looked at, or the turn as it is
  const aimOn = () => !!S.aim && AIMS.ok(S.aim.k) && (!!S.ps[0] || Math.min(...(S.aim.at || [S.aim]).map(p => p.y)) >= S.top),
    goalOf = () => (aimOn() ? { ...S.aim, of: AIMS.look(S)?.of ?? 1, left: AIMS.look(S)?.left } : null),
    aimT_ = P => {
      const q = AIMS.look(S, P);
      if (!q) return null;
      q.tag = q.k === 'run' ? (q.st === 'last' ? 'Last turn' : q.left ? `${q.left} turns` : '') : q.k === 'hold' ? { on: 'Turns', jam: 'Blocked', off: 'Stand next to it' }[q.st] : q.near || q.st === 'on' ? '' : 'Stand here';
      return q;
    },
    jamT = q => uList_([...new Set((q?.ids || []).map(byId).filter(Boolean).map(nm))]),
    uList_ = L => (L.length > 2 ? `${L.slice(0, 2).join(', ')} and others` : L.join(' and ')),
    aimSay = P => AIMS.say(S, P, jamT(AIMS.look(S, P)));
  const unitsOf = () => [S.me, ...S.pals, ...S.foes].filter(u => u.hp > 0 && (S.w.open ? FT.on(S, u.y, u.c) : u.y >= S.top - 2 && u.y < S.top + S.w.rows)).map(unitOf),
    view = () => ({ units: unitsOf(), top: S.top, left: S.col, fire: { ...S.fire }, traps: (S.traps || []).map(q => q.k), soul: folk_('soul', C), aim: goalOf() }),
    byId = id => (id === 'me' ? S.me : S.pals.find(p => p.id === id) || S.foes.find(e => e.id === id));
  // the rules' events as they are, with what the field cannot know from them alone
  // what the picture is told about a thing won: its name, what it does for you, its pictures, its worth (r) and how great the moment is (z, 6_take.js)
  const lootT = w => {
    if (w.k === 'salt') return { s: 'Salt', n: w.n, z: 1, ks: ['item/x_salt'] };
    if (w.k === 'item') {
      const L = GEAR.lines(w.it, S.K.s),
        r = w.it.r;
      return { s: GEAR.itemName(w.it), sub: (r > 2 && L[1]) || L[0] || '', r, z: r > 2 ? 4 : r > 1 ? 3 : 2, ks: typeof uArtList === 'function' ? uArtList(w.it) : [] };
    }
    if (w.k === 'ember') return { s: `${w.n > 1 ? w.n + ' x ' : ''}${GEAR.EMBER[w.c]?.n || 'An ember'}`, sub: 'For your gear, at Home', r: 2, z: 2, ks: ['item/cur_' + w.c] };
    if (w.k === 'rig' && !w.r) return { s: 'A rig', sub: 'You choose it, one of three, when you are home', r: 2, z: 2, ks: ['item/cur_radiant'] };
    if (w.k === 'rig' && w.r) return { s: RIGS[w.r].n, sub: RIGS[w.r].d, r: 2, z: 3, ks: ['sup/' + RIGS[w.r].ic] };
    if (w.k === 'chart' && w.c) return { s: EG.chartName(w.c), sub: `A chart, tier ${w.c.t}`, r: Math.min(2, w.c.r || 0), z: 2, ks: ['item/cur_chart'] };
    return { s: uCap(String(w.n && isNaN(w.n) ? w.n : w.k)), sub: w.k === 'chart' ? 'A new map to set out for' : '', r: 1, z: 2, ks: ['item/cur_' + (w.k === 'chart' ? 'chart' : 'radiant')] };
  };
  // what is made of a thing won (worth.js). Held up: Named, Kept and the first find of a character's life, which teaches what a find is. Everything else goes into the pack while the fight goes on, and is told in the slim line (prize.js)
  const weigh = (e, won) => {
    const w = e.what;
    Object.assign(e, lootT(w));
    if (w.k === 'salt' || typeof uPack === 'undefined') return;
    const same = uHunt.same(w, won); /* what he hunted for: it is held up by itself in a moment (hunt.js) */
    const q = uPack.rank(C, w);
    e.stage = !same && w.k === 'item' && (w.it.r > 2 || once_('find', h.st?.maps > 2)) ? 1 : 0;
    e.pack = !e.stage;
    e.quiet = same;
    e.up = same || q.up;
    e.z = e.stage ? (w.it.r > 2 ? 4 : 3) : e.up ? 3 : 2;
    e.sub = q.say || '';
    e.tiny = q.tiny;
    A.air++;
  };
  function drain() {
    S = C.S;
    let L = S.ev.splice(0);
    if (L.some(e => e.t === 'die' && e.id?.[0] === 'e')) A.fell = 1;
    {
      const l = typeof FIRST !== 'undefined' && FIRST.saw(C, L);
      if (l) A.did = l;
    }
    const rm = L.findLastIndex(e => e.t === 'room');
    /* another room: the picture begins again, and what came before it has been seen */ if (rm >= 0) {
      L = L.slice(rm + 1).filter(e => e.t === 'plan' || e.t === 'wake');
      scene();
      slots = [];
    }
    const won = L.find(e => e.t === 'hunt' && e.won)?.won;
    {
      /* the life a beaten company gives back: the last there is before it is quiet */ const q = S.w.mend ? L.findIndex(e => e.t === 'quiet') : -1,
        m = q < 0 ? null : L.slice(0, q).findLast(e => e.t === 'heal' && e.id === 'me');
      if (m && (m.n === Math.round(S.me.max * S.w.mend) || S.me.hp >= S.me.max)) m.mend = 1;
    }
    for (const e of L) {
      folk_('ev', e, C);
      if (e.t === 'spawn') {
        const u = byId(e.id);
        if (u) {
          e.u = unitOf(u);
          if (e.how !== 'split' && e.how !== 'rise') e.u.hp = u.max;
        }
      } else if (e.t === 'pack') e.units = S.foes.filter(x => x.pk === e.i && (!S.w.open || FT.on(S, x.y, x.c))).map(unitOf);
      else if (e.t === 'scroll' && S.w.open) e.units = S.foes.filter(x => x.slp && x.hp > 0 && FT.on(S, x.y, x.c)).map(unitOf);
      else if (e.t === 'things') e.L = thingsOf();
      else if (e.t === 'note') notes.push(e);
      else if (e.t === 'first') notes.push({ n: e.prize ? `${uCap(e.n)}, the first time` : uCap(e.n), s: `${e.prize ? uCap(e.prize) + '. ' : ''}${e.line.replace(/\.$/, '')}`, b: e.prize ? uCap(e.prize) : '' });
      else if (e.t === 'wake' && S.w.open && uHunt.met(C, e)) Object.assign(e, { n: uHunt.met(C, e) }, ORDERS[e.order] ? { on: ORDERS[e.order].n, os: orderText(e.order, S), ic: ORDERS[e.order].ic } : {});
      else if (e.t === 'wake' && (ORDERS[e.order] || e.way)) Object.assign(e, ORDERS[e.order] ? { on: ORDERS[e.order].n, os: orderText(e.order, S), ic: ORDERS[e.order].ic } : {});
      else if (e.t === 'wake' && e.pk === 0 && S.aim && AIMS.ok(S.aim.k)) Object.assign(e, (q => ({ n: q.n, on: q.how, os: q.do, ic: 'blade' }))(AIMS.INFO[S.aim.k]));
      else if (e.t === 'broke') e.on = ORDERS[e.k].n;
      else if (e.t === 'act' || e.t === 'told') Object.assign(e, { on: ORDERS[e.k].n, os: orderText(e.k, S), ic: ORDERS[e.k].ic });
      else if (e.t === 'turnto') e.f = byId(e.id)?.f;
      else if (e.t === 'loot') weigh(e, won);
      else if (e.t === 'floor' && e.gift?.k === 'power') e.ks = ['skill/' + RULES[e.gift.id].art];
    }
    uSig.drained(L);
    F.show({});
    A.busy = true;
    A.hov = null;
    F.send([...L, { t: 'rest', w: view() }]);
    E.f.classList.add('g-busy');
    uHtml(E.info, '');
    hud();
  }
  // ---------- everything worked out ahead, put over the field ----------
  const placed = b => ['cross', 'net', 'slam', 'drop', 'pot'].includes(b.k),
    // how things will stand when he strikes: what Burn, smoke and the rest leave on him and on you before that, as the rules played it. So a square, a sign and the total say one figure
    asHe = e => {
      const P = now_(),
        L = P?.N.ev || [];
      if (!e?.id || !L.length) return [S, e, S.me];
      const i = L.findIndex(x => x.t === 'turn' || (x.t === 'hit' && x.by === e.id) || (x.t === 'blow' && x.id === e.id) || (x.t === 'die' && x.id === e.id)),
        q = { ...e, st: { ...e.st } },
        m = { ...S.me, st: { ...S.me.st } };
      for (const x of i < 0 ? [] : L.slice(0, i)) {
        const u = x.id === e.id ? q : x.id === 'me' ? m : null;
        if (u && x.t === 'st') u.st[x.k] = (u.st[x.k] || 0) + x.n;
        else if (u && x.t === 'out') delete u.st.burn;
      }
      return [S, q, m];
    },
    amt = (e, d) => FT.amount(...asHe(e), d)[0],
    signK = b => ({ shot: 'bow', light: 'help', howl: 'help', mend: 'mend', call: 'call', shell: 'shell', pull: 'pull' })[b.k] || (b.go ? 'blade' : 'slam');
  // Every blow has an owner you can see: a sign over whoever makes it (what he does, for how much, what comes with it) and a thread from him to whom it finds.
  // The figures are the blows as the rules played them, so those that find you add up to what your own square says.
  const VERB = {
      jab: 'Strikes',
      lunge: 'Springs',
      arc: 'Swings',
      shot: 'Shoots',
      claw: 'Claws',
      roll: 'Rolls',
      burst: 'Bursts',
      cross: 'Curses',
      net: 'Nets',
      slam: 'Slams',
      drop: 'Drops',
      pot: 'Pots',
      ring: 'All round',
      outer: 'Far ground',
      rows: 'Rows',
      cols: 'Columns',
      oars: 'Oars',
      comb: 'Blades',
      broad: 'Charges',
      pull: 'Drags',
      light: 'Gives Might',
      howl: 'Might to all',
      mend: 'Heals',
      shell: 'Guards',
      call: 'Calls'
    },
    EVERY = ['ring', 'outer', 'rows', 'cols', 'oars', 'comb', 'broad'];
  const withIt = (e, b) =>
    [
      ...Object.entries(b.fx || {}).map(([k, n]) => `${n} ${WORDS[k].n}`),
      b.k !== 'pull' && b.pull ? `drags you ${b.pull}` : '',
      b.cage ? `${b.cage} card${b.cage > 1 ? 's' : ''} less` : '',
      FT.D(e).latch ? 'heals by it' : ''
    ]
      .filter(Boolean)
      .join(', ');
  // the one word a blow leaves on you that is worth a mark beside its figure
  const leaves = (e, b) => Object.keys(b.fx || {})[0] || (b.k !== 'pull' && b.pull ? 'pull' : b.cage ? 'cage' : FT.D(e).latch ? 'latch' : '');
  function signs(P, I, B = S) {
    const amt = (e, d) => {
      const q = B === S ? e : B.foes.find(x => x.id === e.id) || e;
      return B === S ? FT.amount(...asHe(e), d)[0] : FT.amount(B, q, B.me, d)[0];
    }; // while a card is looked at, B is how things would stand after it: Burn or Weakened it adds counts already
    const o = new Map();
    I.links = [];
    if (!P) return o;
    const own = new Map();
    for (const x of P.N.ev)
      if (x.t === 'turn') break;
      else if (x.t === 'hit' && x.id !== x.by && x.id[0] === 'e' && x.by?.[0] === 'e') own.set(x.by, x.id);
    for (const e of FT.awake(S)) {
      const b = e.int;
      const fell = P.fell.includes(e.id);
      if (!b || ((FT.froze(e) || FT.calm(S)) && fell)) {
        if (fell) o.set(e.id, { k: 'skull', v: 'Dies', good: 1, m: 1 });
        continue;
      }
      if (FT.froze(e)) {
        o.set(e.id, { k: 'ice', v: 'Frozen', good: 1 });
        continue;
      }
      if (FT.calm(S)) {
        o.set(e.id, { k: 'wind', v: 'Waits', good: 1 });
        continue;
      }
      const k = signK(b),
        v = VERB[b.k] || 'Hits',
        L = P.hits.filter(h => h.by === e.id),
        mine = L.filter(h => h.id === 'me'),
        pal = !mine.length && L[0],
        x = withIt(e, b),
        late = b.d && !b.go && b.n > 1;
      // what stands over him: his figure if he hits you or yours, one mark if he does something else that matters, and nothing at all if he does not. v and x are only read when he is touched
      if (mine.length) {
        const n = mine.reduce((a, h) => a + h.d, 0);
        /* what Guard stops whole leaves nothing: a sore then has a hollow mark, any other word none */ const w = leaves(e, b),
          kept = !mine.some(h => h.d > h.g);
        o.set(e.id, { k, v, n, x: fell && b.k !== 'burst' ? 'then dies' : x, w: WORDS[w] && kept && !SORE[w] ? '' : w, kept: kept ? 1 : 0, to: 'me', sk: fell });
        I.links.push({ a: e.id, b: 'me', c: 'me', w: P.N.ev.some(x => x.t === 'move' && x.id === e.id && x.how === 'walk') });
      } else if (pal) {
        const p = byId(pal.id) || P.N?.pals?.find(p => p.id === pal.id) || { id: pal.id, side: 'us', n: 'Your hand' };
        /* a hand a tried card would call is not on the ground yet */ o.set(e.id, {
          k,
          v: `${v} ${nm(p)}`,
          n: L.filter(h => h.id === pal.id).reduce((a, h) => a + h.d, 0),
          to: 'pal',
          at: pal.id,
          sk: fell
        });
        I.links.push({ a: e.id, b: pal.id, c: 'pal' });
      } else if (fell && b.k !== 'burst') o.set(e.id, { k: 'skull', v: diesT(e, P)?.first ? 'Dies first' : 'Dies', good: 1, m: 1 });
      else if (own.has(e.id)) {
        o.set(e.id, { k, v: 'Hits his own', good: 1 });
        I.links.push({ a: e.id, b: own.get(e.id), c: 'own' });
      } else if (late) {
        o.set(e.id, { k: 'wind', v: `${v} ${amt(e, b.d)}`, x: `in ${b.n} turns`, tn: b.n, late: 1, m: 1 });
        if (placed(b)) {
          const t = FT.prey(S, e);
          I.links.push({ a: e.id, b: t.id, c: 'late' });
        }
      } else if (b.go) o.set(e.id, { k, v: 'Can\u2019t reach', idle: 1, m: 1 });
      else if (b.d) {
        o.set(e.id, { k, v: `${v} ${amt(e, b.d)}`, x, idle: 1, m: 1 });
        if (!EVERY.includes(b.k) && b.k !== 'pull') {
          const c = FT.blowCells(S, e),
            q = c.length && (e.int.at || c[Math.floor(c.length / 2)]);
          if (q) I.links.push({ a: e.id, at: q, c: 'off' });
        }
      } else {
        const fx =
          b.k === 'light' || b.k === 'howl'
            ? `+${b.might}`
            : b.k === 'mend'
              ? `${b.heal}`
              : b.call
                ? `${b.call[1]} ${pl(b.call[1], FOES[b.call[0]].n)}`
                : b.guard
                  ? `${b.guard}`
                  : '';
        o.set(e.id, { k: b.call ? 'call' : k, v: `${b.call ? 'Calls' : v} ${fx}`.trim(), x: b.n > 1 ? `in ${b.n} turns` : '', help: 1, m: 1 });
      }
    }
    // a keg that goes off when the turn ends says so, and whom it takes with it
    for (const e of S.foes)
      if (e.prop && e.hp > 0 && P.fell.includes(e.id)) {
        const n = P.hits.filter(h => h.by === e.id && h.id === 'me').reduce((a, h) => a + h.d, 0);
        o.set(e.id, { k: 'burn', v: 'Goes off', m: 1, ...(n ? { n, to: 'me', w: 'burn' } : { off: 1 }) });
        if (n) I.links.push({ a: e.id, b: 'me', c: 'me' });
      }
    // a rod, a decoy or one of yours who will not be there after it
    if (P.N.over !== 'won') for (const p of S.pals) if (p.hp > 0 && P.fell.includes(p.id)) o.set(p.id, { k: 'skull', v: p.thing ? 'Breaks' : 'Falls', to: 'pal', m: 1, warn: !p.thing && !p.dead });
    I.mine = mineOf(P);
    return o;
  }
  // those who hit you as things stand (P) and would not after what is looked at (Q, with o its signs): what they would have done, struck out
  const missing = (P, Q, o, I) => {
    if (!P || !Q) return;
    const by = R => new Set(R.hits.filter(h => h.id === 'me' && h.by[0] === 'e').map(h => h.by)),
      now = by(P),
      then = by(Q);
    for (const id of now)
      if (!then.has(id) && byId(id) && !/^(skull|ice)$/.test(o.get(id)?.k)) o.set(id, { k: 'blade', v: 'Misses', n: P.hits.filter(h => h.id === 'me' && h.by === id).reduce((a, h) => a + h.d, 0), miss: 1, m: 1 }), I.links.push({ a: id, b: 'me', c: 'cut' }); /* his line lies cut */
  };
  // the way each of them walks before he strikes, in the turn as it was played
  const tracks = (P, ids) => {
    const o = new Map();
    let on = 0;
    for (const x of P?.N.ev || []) {
      if (x.t === 'turn') break;
      if (x.t === 'theirs') on = 1;
      if (!on || x.t !== 'move' || x.how !== 'walk' || !ids.includes(x.id)) continue;
      const e = byId(x.id);
      if (e) (o.get(x.id) || o.set(x.id, [[e.y, e.c]]).get(x.id)).push([x.y, x.c]);
    }
    return [...o.values()];
  };
  // he falls when the turn ends: of what, and before his blow or after it
  const diesT = (e, P = now_()) => {
    const L = P?.N.ev || [],
      i = P?.fell.includes(e.id) ? L.findIndex(x => x.t === 'die' && x.id === e.id) : -1;
    if (i < 0) return null;
    const b = L.findIndex(x => x.t === 'blow' && x.id === e.id),
      w = L.slice(0, i).findLast(x => x.id === e.id && (x.t === 'tick' || x.t === 'hit')),
      p = pro(e);
    return { first: FT.diesBefore ? FT.diesBefore(S, e.id, P) : b < 0 || b > i, s: `${b >= 0 && b < i ? `Strike${p.s}, then fall${p.s}` : `Fall${p.s} before ${p.he} strike${p.s}`}${w?.t === 'tick' && WORDS[w.k] ? `: ${WORDS[w.k].n} kills ${p.him}` : ''}.` };
  };
  const mineOf = (P, g0 = S.me.g) => {
    const L = P.hits.filter(h => h.id === 'me');
    return { hit: L.reduce((a, h) => a + h.d, 0), g: L.reduce((a, h) => a + h.g, 0), g0, lose: P.me, dead: P.dead, sore: P.dead || P.won ? {} : FT.leaves(P.N, P.N.ev) };
  };
  // caught between: whoever strikes you with a friend straight across from him, as they will stand when he does. The rules played it (P), here it is only read again. B: how things stand before that turn
  const pins = (P, B = S) => {
    const o = [];
    if (!P || S.quiet) return o;
    const M = new Map(B.foes.map(e => [e.id, { ...e }])),
      m = { ...B.me };
    for (const x of P.N.ev) {
      if (x.t === 'turn') break;
      const u = x.id === 'me' ? m : M.get(x.id);
      if (x.t === 'move' && u) [u.y, u.c] = [x.y, x.c];
      else if (x.t === 'die') M.delete(x.id);
      else if (x.t === 'hit' && x.id === 'me' && !x.burst && M.has(x.by)) {
        const e = M.get(x.by),
          q = FT.pinch({ ...B, me: m, foes: [...M.values()] }, e, m);
        if (!q || o.some(p => p.ids.includes(e.id) && p.ids.includes(q.id))) continue;
        const a = FT.cellsOf(e).find(p => FT.cellsOf(q).some(r => r[0] === 2 * m.y - p[0] && r[1] === 2 * m.c - p[1]));
        if (a) o.push({ ids: [e.id, q.id], at: [a, [2 * m.y - a[0], 2 * m.c - a[1]]] });
      }
    }
    return o;
  };
  // the one you hired falls when the turn ends: who, and of what. P: the turn as it was played
  const handsIn = P => (!P || P.N.over === 'won' ? [] : S.pals.filter(p => p.hp > 0 && !p.thing && !p.dead && P.fell.includes(p.id))),
    handT = P =>
      handsIn(P)
        .map(p => {
          const L = [...new Set(P.hits.filter(x => x.id === p.id && x.d > 0).map(x => byId(x.by)).filter(Boolean))],
            of = L.map(e => (e.prop ? 'a keg' : (named(e) ? nm(e).replace(/^The /, 'the ') : 'the ' + nm(e)) + (e.int?.d && !e.int.go && VERB[e.int.k] ? ` (${VERB[e.int.k].toLowerCase()})` : '')));
          return `<b class="red">${esc_(nm(p))} falls if you end the turn${of.length ? `, to ${esc_(of.slice(0, 2).join(' and '))}` : ''}.</b> `;
        })
        .join('');
  const pinT = p => `Caught between ${p.ids.map(i => nm(byId(i) || now_()?.N.foes.find(e => e.id === i))).join(' and ')}: a blow with a friend across from it hits half as hard again.`;
  // ---------- the ground answers: every square you may step to, and what you would lose there if you then ended the turn (FT.stand, played on a copy). Worked out a few at a time between pictures, and kept for as long as nothing changes. Why it looks as it does: studio/twelve/READING.md ----------
  // { L: [{ y, c, cost, own, k: safe | hurt | fall, n }], done, ok: it may be shown }
  const groundOf = (B, key, after) => {
    const kept = (A.grs ??= []).find(g => g.key === key && g.C === C);
    if (kept) return kept;
    const L = [{ y: B.me.y, c: B.me.c, cost: 0, own: 1 }, ...Object.values(FT.steps(B)).filter(p => !FT.at(B, p.y, p.c)?.thing).map(p => ({ y: p.y, c: p.c, cost: p.cost }))],
      g = { key, C, B, L, after, i: 0, t: performance.now(), done: 0, ok: 0 };
    A.grs.unshift(g);
    A.grs.length = Math.min(A.grs.length, 12);
    groundGo(g, 22);
    return g;
  };
  const groundGo = (g, ms) => {
    const t = performance.now();
    while (g.i < g.L.length && performance.now() - t < ms) {
      const q = g.L[g.i++],
        x = FT.stand(g.B, q.y, q.c);
      q.k = !x ? '' : x.dead ? 'fall' : x.me > 0 ? 'hurt' : 'safe';
      q.n = Math.max(0, x?.me || 0);
      q.sore = x?.sore ? Object.keys(x.sore) : [];
      if (!q.cost && !q.own) {
        // no breath, but the way there costs life: he bleeds, or it burns
        const N = FT.copy(g.B);
        FT.step(N, q.y, q.c);
        q.w = Math.max(0, g.B.me.hp - Math.max(0, N.me.hp));
      }
    }
    if (g.i >= g.L.length) g.done = g.ok = 1;
  };
  // the rest of it, a few milliseconds a picture. If a slow phone takes longer, the ground is shown by who can reach it (FT.threat) until the figures are there
  let grT = 0;
  const groundOn = () => {
    grT = 0;
    const g = A.I?.ground;
    if (!g || g.done || g.C !== C || A.ended) return;
    if (!A.busy) {
      groundGo(g, 7);
      if (!g.ok && performance.now() - g.t > 140) {
        const T = FT.threat(g.B);
        for (const q of g.L) if (!q.k) q.k = (x => (x?.strike.length || x?.slam.length ? 'hurt' : 'safe'))(T[FT.key(S, q.y, q.c)]);
        g.ok = 1;
        F.ground_();
      }
      if (g.done) {
        F.ground_();
        if (typeof FIRST !== 'undefined' && !C.P) FIRST.tick(C); /* what she says of the ground had to wait until it was known */
      }
    }
    if (!g.done) grT = requestAnimationFrame(groundOn);
  };
  const figs = () => DBS().fig ?? (typeof h === 'undefined' || (h?.st?.maps ?? 9) >= 6); /* detailed or simple: the eye at the top. Simple on the first six maps until it is touched */
  // red squares, and in each patch of them one square to put the figure on: an empty one near you if there is one
  function reds() {
    const gone_ = (now_()?.fell || []).filter(id => S.foes.find(e => e.id === id)?.int?.k !== 'burst'),
      D = FT.danger({ ...S, foes: S.foes.filter(e => !gone_.includes(e.id)).map(e => (e.hp > 0 && !e.slp && e.int?.d && !e.int.go ? asHe(e)[1] : e)) }),
      o = [],
      seen = new Set();
    for (const k in D) {
      const y = Math.floor(k / S.w.w),
        c = k % S.w.w;
      if (y >= S.top && y < S.top + S.w.rows) o.push({ y, c, d: D[k].d, soon: D[k].soon, tn: Math.max(2, Math.min(...D[k].by.map(i => byId(i)?.int?.n || 0).filter(n => n > 1), 9) % 9) /* in how many turns: a Stoker takes three */ });
    }
    /* your own square says what was played */ const mine = o.find(p => p.y === S.me.y && p.c === S.me.c && p.d),
      sl = (now_()?.hits || []).filter(h => h.id === 'me' && (e => e?.int?.d && !e.int.go)(byId(h.by))).reduce((a, h) => a + h.d, 0);
    if (mine && sl && mine.d !== sl) {
      const was = mine.d;
      for (const p of o) if (p.d === was) p.d = sl;
    }
    for (const p of o) {
      if (seen.has(p)) continue;
      const G = [p];
      seen.add(p);
      for (let i = 0; i < G.length; i++)
        for (const r of o)
          if (!seen.has(r) && r.d === G[i].d && r.soon === G[i].soon && Math.abs(r.y - G[i].y) + Math.abs(r.c - G[i].c) === 1) {
            seen.add(r);
            G.push(r);
          }
      const v = r =>
        (FT.at(S, r.y, r.c) ? 50 : 0) +
        (r.y + 1 < S.top + S.w.rows && FT.at(S, r.y + 1, r.c) ? 20 : 0) +
        Math.abs(r.y - S.me.y) +
        Math.abs(r.c - S.me.c) +
        (r.y === S.me.y + 1 && Math.abs(r.c - S.me.c) < 2 ? (r.c === S.me.c ? 60 : 25) : 0);
      const b = G.sort((a, b) => v(a) - v(b))[0];
      for (const r of G) r.of = b; /* the square its figure would stand on */
      const u = FT.at(S, b.y, b.c);
      /* a body on the square below stands before the ground of this one too */ if (u !== S.me) b.n = u ? 2 : (b.up = b.y + 1 < S.top + S.w.rows && FT.at(S, b.y + 1, b.c) ? 1 : 0) ? 2 : 1;
    }
    return o;
  }
  // a card of the hand that would hit harder from behind, and can be paid for
  const hitsFrom = j => {
    const c = FT.card(S, S.hand[j]);
    return !!(c.v || c.by) && c.aim !== 'pal' && FT.cost(S, S.hand[j]) <= S.breath;
  };
  // the squares behind somebody. A boss's two far corners count as well, and they are the ones you can get to: all four are marked
  const backs = e => {
    const [a, b] = e.f;
    if (e.s === 2) return FT.box(S, e.y, e.c, 2).filter(([y, c]) => FT.gap(e, { y, c, s: 1 }) === 1 && FT.side(e, y, c) < 0 && !FT.wall(S, y, c));
    return FT.cellsOf(e)
      .map(p => [p[0] - a, p[1] - b])
      .filter(p => !FT.cellsOf(e).some(r => r[0] === p[0] && r[1] === p[1]) && FT.on(S, ...p) && !FT.wall(S, ...p));
  };
  const planOf = (p, O) => {
    const N = O ? { ...S, order: { pal: p.id, ...O } } : S,
      r = FT.palPlan(N, p);
    if (!r) return null;
    const t = r.id && S.foes.find(e => e.id === r.id);
    return { path: [[p.y, p.c], ...(r.path || [])], at: t ? FT.mid(t) : null, id: r.id, y: r.y, c: r.c };
  };
  const cardI = u => S.hand.findIndex(k => k.u === u),
    selI = () => (A.sel?.t === 'card' ? cardI(A.sel.u) : -1),
    same = (a, b) => a && b && (a.dir ? b.dir && a.dir[0] === b.dir[0] && a.dir[1] === b.dir[1] : a.id ? a.id === b.id : a.y === b.y && a.c === b.c);
  const pvOf = (L, B) => {
    const o = new Map();
    for (const x of L) o.set(x.id, { ...(b => ({ x: b?.n || 0, xw: b?.w || '' }))(x.x || B?.get(x.id)), d: x.d, dead: x.dead && x.id !== 'me', foot: x.foot, st: x.st, y: x.y, c: x.c, g: x.side === 'us' && x.st.guard > 0 ? x.st.guard : 0 });
    return o;
  };
  // the card in your hand on a copy: who loses what, and what ending the turn would cost after it
  const lookAt = (i, a) => {
    const N = FT.copy(S);
    N.ev = [];
    FT.play(N, i, a);
    return { L: FT.diff(S, N), N, then: N.over || N.quiet ? null : ahead_(N.seen === S.seen ? N : { ...N, hand: N.hand.filter(k => S.hand.some(o => o.u === k.u)) }), back: backsOf(N, i) };
  };
  // whom a card already played on N has hit from behind, and how many times over that counts
  const backsOf = (N, i) => {
    const n = backX(i),
      c = S.hand[i] && FT.card(S, S.hand[i]),
      o = new Map();
    for (const x of N.ev) {
      if (x.t !== 'hit' || x.by !== 'me' || !x.back || o.has(x.id)) continue;
      const e = byId(x.id);
      if (!e) continue;
      /* it may count as from behind though he faces you now: then the reason is said */ const w = e.slp ? 'asleep' : x.ty === 'light' && FT.has(S, 'arc') && !c?.fresh && N.ev.some(q => q.t === 'jump' && q.b === x.id) ? 'jump' : FT.side(e, S.me.y, S.me.c) < 0 ? 'behind' : c?.fresh && e.hp === e.max ? 'unhurt' : N.me.y !== S.me.y || N.me.c !== S.me.c ? 'round' : 'turned';
      o.set(x.id, { w, n: w === 'jump' ? 2 : w === 'asleep' && FT.has(S, 'ghush') ? 3 : n });
    }
    return o;
  };
  const BACKT = { asleep: 'asleep, so it counts as from behind', jump: 'the jump hits twice as hard', behind: 'from behind', unhurt: 'unhurt, so this card counts as from behind', round: 'you come up behind', turned: 'turned away first, so from behind' };
  // how much a blow from behind counts with this card (fight.js: amount)
  const backX = i => {
    const c = S.hand[i] && FT.card(S, S.hand[i]);
    return S.w.d?.hide ? 3 : c?.backX || (FT.has(S, 'wbehind') ? 2.5 : T10.back);
  };
  // by how much he falls: all that gets through, less the life he has by then
  const fallBy = (P, hp = S.me.hp) => Math.max(1, P.hits.filter(h => h.id === 'me').reduce((a, h) => a + h.d - h.g, 0) - hp),
    the_ = e => (named(e) ? nm(e).replace(/^The /, 'the ') : 'the ' + nm(e)),
    strikes = P => [...new Set(P.hits.filter(h => h.id === 'me' && h.d > 0 && h.by?.[0] === 'e' && !h.burst).map(h => h.by))],
    who_ = (id, P) => byId(id) || P?.N?.foes.find(e => e.id === id),
    // why it is worse after it: whoever reaches you now and did not before, or else the reason that has grown the most
    worse = (now, a) => {
      const was = strikes(now),
        L = strikes(a).filter(id => !was.includes(id)).map(id => who_(id, a)).filter(Boolean);
      if (L.length) return `: ${L.length > 2 ? `${L.length} more of them` : L.map(e => esc_(the_(e))).join(' and ')} ${L.length > 1 ? 'reach' : 'reaches'} you now`;
      const A0 = new Map(FT.madeOf(onMe(now))),
        g = FT.madeOf(onMe(a)).filter(([k]) => k !== 'own').map(([k, n]) => [k, n - (A0.get(k) || 0)]).sort((p, q) => q[1] - p[1])[0];
      return g && g[1] > 0 ? `: ${g[1]} more from ${FROM[g[0]]}` : '';
    },
    // whose blow it is that takes the last of him
    killer = (P, hp = S.me.hp) => {
      let n = hp;
      for (const h of P.hits) if (h.id === 'me' && (n -= h.d - h.g) <= 0) {
        const e = who_(h.by, P);
        return h.by === 'din' ? 'the Listener' : e ? (e.prop ? 'the keg' : the_(e)) : WORDS[h.by] ? WORDS[h.by].n : '';
      }
      return '';
    };
  // hp: the life he has by then, if what is looked at takes some
  const costsT = (now, a, hp) => {
    if (a.dead) {
      const n = fallBy(a, hp),
        m = now.dead ? fallBy(now) : 0,
        k = killer(a, hp),
        why = !now.dead || n > m ? worse(now, a) : '';
      return `<b class="red">if you then end the turn, you ${now.dead && n <= m ? 'still ' : ''}fall by ${n}${now.dead && n !== m ? `, not ${m}` : ''}${why || (k ? `: ${esc_(k)} strikes last` : '')}</b>`;
    }
    return a.me === now.me
      ? `End turn still costs ${now.me ? `<b>${now.me}</b>` : 'nothing'}`
      : `End turn then costs <b class="${a.me < now.me ? 'ok' : 'red'}">${a.me || 'nothing'}</b>, not ${now.me || 'nothing'}${a.me > now.me ? worse(now, a) : ''}`;
  };
  const thenWalk = q => {
    if (S.quiet || !FT.steps(S)[FT.key(S, q.y, q.c)]) return null;
    const N = FT.copy(S);
    N.ev = [];
    FT.step(N, q.y, q.c);
    A.there = N;
    return N.over || N.quiet ? null : ahead_(N);
  };
  function paint() {
    if (A.busy || !C || !F) return;
    const P = now_(),
      I = { red: S.quiet ? [] : reds(), waves: [], hats: [], can: [], walk: [], pals: [], lit: new Set(), me: [S.me.y, S.me.c], two: [], rise: !S.quiet && S.rise ? { ...S.rise, L: FT.riseCells(S) } : null, din: FT.loud(S) && !S.over ? { n: S.din || 0, of: FT.dinFull(S) } : null },
      sl = A.sel,
      i = selI();
    const PV = i >= 0 ? null : sl?.t === 'sq' ? thenWalk(sl) : null;
    I.sign = signs(PV || P, I);
    if (sl?.t === 'sq' && !PV) I.sign = signs(P, I);
    if (PV) {
      // you, there: only the threads of those who would find you there, their ways to you, and who no longer does
      I.links = I.links.filter(l => l.c === 'me').map(l => ({ a: l.a, at: [sl.y, sl.c], c: 'me' }));
      I.tracks = tracks(PV, I.links.map(l => l.a));
      missing(P, PV, I.sign, I);
      I.ghost = { y: sl.y, c: sl.c };
    }
    const OR = ordered();
    if (OR) {
      I.sign = signs(OR.P, I);
      missing(P, OR.P, I.sign, I);
    }
    const key = (y, c) => y * S.w.w + c;
    A.note = null;
    folk_('paint', I, C);
    if (aimOn()) I.aimT = aimT_(PV || OR?.P || P);
    {
      /* whose order is being read: a line from the captain to each of his */ const u = sl?.id && byId(sl.id),
        c = sl?.t === 'cmd' ? u : sl?.t === 'foe' && u && !u.prop ? (u.cap ? u : S.foes.find(e => e.cap && e.pk === u.pk && e.hp > 0)) : null;
      if (c && c.hp > 0) I.co = { cap: c.id, ids: sl.t === 'foe' && !u.cap ? [u.id] : S.foes.filter(e => e.pk === c.pk && !e.prop && e.hp > 0 && e.y >= S.top).map(e => e.id) };
    }
    for (const w of S.waves) if (w.L && w.t <= S.turn + 1) for (const p of w.L) {
          const hat = !p.side && (S.w.hatch || []).some(q => q[0] === p.p[0] && q[1] === p.p[1]);
          I.waves.push({ y: p.p[0], c: p.p[1], now: 1, hat });
          if (hat && !I.hats.some(q => q.y === p.p[0] && q.c === p.p[1])) I.hats.push({ y: p.p[0], c: p.p[1], now: 1, n: p.held || 0, of: T10.lid, us: FT.at(S, ...p.p)?.side === 'us' });
        }
    if (i >= 0) {
      const L = FT.aims(S, i),
        c = FT.card(S, S.hand[i]),
        hit = c.v || c.by || c.fx || c.lure;
      A.aims = L;
      if (L[0]?.self) {
        const r = lookAt(i, L[0]);
        A.pre = { a: L[0], ...r };
        I.pv = pvOf(r.L, r.back);
        if (L[0].cells.length > 1) I.aim = L[0].cells;
        else I.aim = [[S.me.y, S.me.c]];
        I.good = !hit;
        I.lit.add(key(S.me.y, S.me.c));
      } else {
        const seen = {};
        for (const a of L) {
          const k = key(a.y, a.c),
            t = a.cells.some(p => FT.at(S, ...p)?.side === 'foe');
          seen[k] = { y: a.y, c: a.c, hit: hit ? t || seen[k]?.hit : 1, kind: hit ? 'hit' : 'go' };
          I.lit.add(k);
        }
        I.can = Object.values(seen);
        if (!hit) for (const p of I.can) p.hit = 0;
        if (!hit && c.aim !== 'far') for (const p of I.can) p.hit = 0;
        if (A.hov) {
          const a = FT.aimAt(S, i, ...A.hov);
          if (a) {
            const r = lookAt(i, a);
            A.pre = { a, ...r };
            I.pv = pvOf(r.L, r.back);
            I.aim = a.cells.length ? a.cells : [[a.y, a.c]];
            I.good = !hit;
            // what it sets on fire, all of a slick at once, and how far a keg reaches that it sets off
            I.burn = Object.keys(r.N.fire).filter(k => !S.fire[k]).map(k => [Math.floor(k / S.w.w), k % S.w.w]);
            I.blast = r.N.ev.filter(e => e.t === 'boom').flatMap(e => FT.box(S, e.y, e.c, e.r || 1));
            I.can = I.can.filter(p => p.hit);
            if (c.blink || c.aim === 'step') I.pv.delete('none');
          } else A.pre = null;
        } else {
          A.pre = null;
          /* nothing pointed at yet: over everybody, the most this card could do to him */ const best = new Map(),
            done = new Set();
          for (const a of L) {
            const k = a.dir ? 'd' + a.dir : a.id || key(a.y, a.c);
            if (done.has(k) || done.size > 24 || !a.cells.some(p => FT.at(S, ...p)?.side === 'foe')) continue;
            done.add(k);
            const N = FT.copy(S);
            N.ev = [];
            FT.play(N, i, a);
            const B = backsOf(N, i);
            for (const x of FT.diff(S, N)) if (x.side === 'foe' && (x.d > 0 || x.dead) && (!best.has(x.id) || best.get(x.id).d < x.d)) best.set(x.id, { ...x, x: B.get(x.id) });
          }
          I.pv = pvOf([...best.values()].map(x => ({ ...x, y: null })));
        }
      }
      if (c.v || c.by) I.twoN = backX(i);
      if ((c.v || c.by) && !A.pre) for (const e of S.foes) if (e.hp > 0 && !e.slp && !e.prop) I.two.push(...backs(e).filter(p => !FT.at(S, ...p) || FT.at(S, ...p) === S.me).map(p => [...p, e.boss && !FT.at(S, ...p) && !I.lit.has(key(...p)) ? 1 : 0]));
      if (i >= 0 && !L[0]?.self) I.red = I.red.map(r => ({ ...r, n: r.d || !r.n ? 0 : r.n === 2 ? 2 : 3 })); /* one that lands later still says when */
    } else if (sl?.t === 'sq') {
      const p = FT.steps(S)[FT.key(S, sl.y, sl.c)],
        ch = chestAt(sl.y, sl.c, 1);
      A.walk = A.short = null;
      if (!p && ch) I.say = { y: sl.y, c: sl.c, s: ch };
      if (p) {
        I.path = [[S.me.y, S.me.c], ...FT.route(S, sl.y, sl.c, p).path];
        const T = S.quiet && trial(sl.y, sl.c),
          w = T ? T.up : (k => S.foes.filter(e => e.hp > 0 && e.slp && String(e.pk) in k))(FT.wakesAt(S, sl.y, sl.c)),
          t = [];
        if (!S.quiet) t.push(p.cost ? `${p.cost} breath` : 'Free');
        if (!S.quiet && p.cost && p.n > p.path?.length) t.push(`the shallows count ${p.n - p.path.length} of it`);
        if (S.me.g && !S.quiet && !FT.has(S, 'carry') && !S.carry && !(FT.has(S, 'keep') && !S.paces && p.path?.length === 1)) t.push(`leaves ${S.me.g} Guard behind`);
        A.short = T && w.length && (T.N.me.y !== sl.y || T.N.me.c !== sl.c) ? 'They wake before you get there' : '';
        if (w.length) t.push(`wakes ${packT(w)}${A.short ? ' before you get there' : ''}`);
        if (!S.quiet) {
          const N = FT.copy(S);
          FT.step(N, sl.y, sl.c);
          if (N.me.hp < S.me.hp && !N.over) t[0] += `, lose ${S.me.hp - N.me.hp} on the way`;
          folk_('walk', N, t);
          if (N.over) t.push('you fall');
          else if (!N.quiet) {
            const a = ahead_(N),
              lost = S.me.hp - N.me.hp;
            A.walk = { ...a, me: Math.max(0, a.me + lost - (a.gain || 0)) };
            if (pins(a, N).length) t.push('caught between two');
            const m = A.walk.me;
I.end = `Here: ${a.dead ? 'you fall' : m ? `lose ${m}` : 'nothing'}. Stay: ${P.dead ? 'you fall' : P.me ? `lose ${P.me}` : 'nothing'}`;
            I.fallen = a.dead;
          }
        }
        if (ch) t.unshift(ch);
        I.say = {
          y: sl.y,
          c: sl.c,
          s: I.end ? [I.end, ...(t.length > 3 ? [t.slice(0, 2).join(', '), t.slice(2).join(', ')] : [t.join(', ')])] : t.length > 2 ? [t.slice(0, 2).join(', '), t.slice(2).join(', ')] : t.join(', ') || 'Walk here',
          end: !!I.end,
          bad: w.length > 0 || t.includes('you fall') || I.fallen
        };
      }
    } else if (sl?.t === 'cmd') I.look = sl.id;
    else if (sl?.t === 'foe') {
      I.look = sl.id;
      const e = byId(sl.id);
      if (e?.prop) I.blast = FT.box(S, e.y, e.c, 1);
      const R = e && !e.slp && !e.prop && FT.reach(S, e);
      if (R) {
        if (R.cells.length) I.reach = { cells: R.cells, now: R.now };
        if (R.path.length > 1) I.tracks = [R.path];
        I.links = I.links.filter(l => l.a === sl.id);
      }
      if (e) I.two = e.slp || e.prop ? [] : backs(e).map(p => [...p, e.boss && !FT.at(S, ...p) ? 1 : 0]);
      I.twoN = Math.max(T10.back, ...S.hand.map((k, j) => (hitsFrom(j) ? backX(j) : 0)));
    }
    // a boss's back is marked as soon as a card in your hand would gain from it
    if (!S.quiet && (i < 0 || (I.twoN && !I.two.length)) && sl?.t !== 'foe') {
      const n = i < 0 && !(typeof FIRST !== 'undefined' && FIRST.behind(C)) ? 0 : Math.max(0, ...S.hand.map((k, j) => (hitsFrom(j) ? backX(j) : 0))); /* once you know how, only while a card that hits is in your hand */
      if (n) {
        I.twoN = n;
        for (const e of FT.awake(S)) if (e.boss) I.two.push(...backs(e).filter(p => !FT.at(S, ...p) || FT.at(S, ...p) === S.me).map(p => [...p, FT.at(S, ...p) ? 0 : 1]));
      }
    }
    // squares you could walk to: a finger there means the square, not the big body that leans over it
    I.ok = i < 0 && sl?.t !== 'pal' ? new Set(Object.values(FT.steps(S)).map(p => key(p.y, p.c))) : new Set();
    if (sl?.t === 'sq') I.at = key(sl.y, sl.c);
    if (sl?.t === 'pal' && !S.quiet) {
      const p = byId(sl.id),
        O = FT.orderOk(S, p);
      I.look = sl.id;
      if (O && !S.order) {
        for (const [y, c] of O.at) {
          I.lit.add(key(y, c));
          if (y !== p.y || c !== p.c) I.walk.push({ y, c, cost: 1 });
        }
      }
    }
    if (!S.quiet && (i < 0 || !A.pre))
      for (const p of S.pals) {
        if (p.hp <= 0 || p.thing) continue;
        const r = planOf(p, sl?.t === 'pal' && sl.id === p.id && A.hov ? orderAt(p, ...A.hov) : null);
        if (r && (r.path.length > 1 || r.at)) I.pals.push(r);
      }
    if (S.quiet) {
      const w = [];
      for (let y = S.top; y < S.top + S.w.rows; y++)
        for (let c = S.col; c < S.col + FT.cols(S); c++) if (!FT.wall(S, y, c) && !FT.wet(S, y, c) && Object.keys(FT.wakesAt(S, y, c)).length) w.push([y, c]);
      I.wake = w;
      /* what the button would do is shown before it is pressed: he walks to where they wake */ const go = !sl && !S.w.open && nextWalk();
      if (go?.wake) I.path = [[S.me.y, S.me.c], ...FT.route(S, go.y, go.c, FT.steps(S)[FT.key(S, go.y, go.c)]).path];
      if (S.w.open && !sl) I.names = uShr.names(C);
    }
    if (i >= 0 && !S.rise && A.pre?.N.rise && !A.pre.N.quiet) I.blast = [...(I.blast || []), ...FT.riseCells(A.pre.N)]; /* where it would open */
    if (i >= 0 && A.pre?.then) {
      const keep = I.links;
      I.sign = signs(A.pre.then, I, A.aims?.[0]?.self || !A.pre.N?.foes ? S : A.pre.N);
      if (I.aimT) I.aimT = aimT_(A.pre.then);
      if (!I.links) I.links = keep;
      missing(P, A.pre.then, I.sign, I);
    }
    if (i >= 0 && A.pre?.then) I.mine = { ...mineOf(A.pre.then, A.pre.N.me.g), then: 1 };
    else if (sl?.t === 'sq') I.mine = null;
    else if (OR) I.mine = { ...I.mine, then: 1 };
    {
      const Q = i >= 0 ? A.pre?.then : sl?.t === 'sq' ? null : OR ? OR.P : P,
        q = Q && !Q.dead && !Q.won && Q.N.me,
        f = i >= 0 ? A.pre?.N.me : S.me;
      if (q && f && (q.y !== f.y || q.c !== f.c))
        I.go = [
          [f.y, f.c],
          [q.y, q.c]
        ];
    }
    I.pin = (i >= 0 ? (A.pre?.then ? pins(A.pre.then, A.pre.N) : A.pre ? [] : pins(P)) : sl?.t === 'sq' ? [] : OR ? pins(OR.P, OR.N) : pins(P)).map(p => p.at);
    if (movesOn()) {
      I.pals = [];
      if (!sl) I.links = [];
    } else if (!sl) I.links = I.links.filter(l => !l.w); /* at rest a thread is worth something only to whoever strikes from where he stands: it can be broken */
    // simple: only those who hit you or yours, whoever no longer would, and all that will hurt later: every slam with its hatching and its count, whoever winds one up, a keg that goes off. What is touched is told in full either way
    if (!figs()) {
      for (const [id, q] of I.sign) if (!q.to && !q.miss && !q.late && !q.off && id !== I.look) I.sign.delete(id);
    } else if (!sl) /* detailed, at rest: whoever only cannot reach you has no sign either (13.0). His field shows when he is touched */ for (const [id, q] of I.sign) if (q.idle && id !== I.look) I.sign.delete(id);
    /* blows on one of yours: only while he or whoever strikes him is touched. Otherwise the one word over him if he falls of them. A chain at rest: only from a blow that gets through to you */ for (const [id, q] of I.sign) if (q.to === 'pal' && q.at && id !== I.look && q.at !== I.look) q.sk ? I.sign.set(id, { k: 'skull', v: 'Dies', good: 1, m: 1 }) : I.sign.delete(id);
    if (!sl) I.links = I.links.filter(l => l.c !== 'me' || !I.sign.get(l.a)?.kept);
    I.plain = !figs() && !movesOn();
    // the ground: as it is, or as it would be after the card you hold over somebody
    if (!S.quiet && !S.over && !C.ask) {
      if (i >= 0) {
        const N = A.pre?.then && A.pre.N;
        if (N) I.ground = groundOf(N.seen === S.seen ? N : { ...N, hand: N.hand.filter(k => S.hand.some(o => o.u === k.u)) }, C.n + '.' + A.sel.u + '.' + JSON.stringify([A.pre.a.y, A.pre.a.c, A.pre.a.id, A.pre.a.dir]), 1);
      } else {
        I.ground = OR ? groundOf(OR.N, OR.key, 1) : groundOf(S, C.n + '');
        I.faint = sl?.t === 'foe' || sl?.t === 'pal';
        I.figs = !I.faint && (figs() || movesOn());
        I.free = movesOn(); /* Move: every square to the point, and glass beads for the breath it costs to step there */
        const on = new Set(I.ground.L.map(q => key(q.y, q.c))),
          said = new Set(I.red.filter(r => on.has(key(r.y, r.c))).map(r => r.of));
        /* the squares say what they cost already: a slam then has no figure of its own, one that comes later only says when */ for (const r of I.red) if (said.has(r) && (I.figs || r.d)) r.n = r.d ? 0 : r.up ? 2 : 3;
      }
    }
    if (I.mine && !I.mine.then && !I.mine.lose && !I.mine.dead) I.mine = null; /* nothing gets through: End turn says it, and the bright line round your square */
    if (I.mine?.then && !I.mine.hit && !I.mine.lose && !I.mine.dead && !P?.me && !P?.dead) I.mine = null; /* that nothing comes is said of how things stand, never of something only looked at */
    // whoever would turn before he acts shows it before you walk behind him
    if (sl?.t === 'sq' && !S.quiet && FT.turnsTo)
      I.turns = FT.awake(S)
        .map(e => ({ id: e.id, now: e.f, ...FT.turnsTo(S, e, sl.y, sl.c) }))
        .filter(t => t.f && (t.f[0] !== t.now[0] || t.f[1] !== t.now[1]) && turnNear(byId(t.id), sl));
    else if (i >= 0 && A.pre)
      I.turns = A.pre.L.filter(x => x.turned).map(x => ({ id: x.id, now: byId(x.id).f, f: x.turned }));
    wayBack(I, sl, i);
    uSig.show(I, C, A);
    A.I = I;
    F.show(I);
    if (I.ground && !I.ground.done && !grT) grT = requestAnimationFrame(groundOn);
    info();
    hud();
    if (typeof GUIDE !== 'undefined' && GUIDE.up()) requestAnimationFrame(() => GUIDE.move?.()); /* the plates have to be laid first */
  }
  // how to get behind a boss, one thing at a time: the square, then the card and where to aim it, then the hit. Only until he has done it once (first.js: behind)
  function wayBack(I, sl, i) {
    A.way = null;
    if (S.quiet || S.over || movesOn() || (sl && i < 0) || typeof FIRST === 'undefined' || !FIRST.behind(C)) return;
    const k = S.turn + '.' + S.hand.map(q => q.u + (q.hid ? 'h' : '')).join() + '.' + S.breath + '.' + S.free + '.' + S.me.y + '.' + S.me.c + '.' + S.foes.map(e => e.y + ',' + e.c + ',' + e.f + ',' + (e.slp ? 1 : 0) + ',' + e.hp).join();
    if (A.wayK !== k) {
      A.wayK = k;
      A.wayW = FT.wayBehind(S);
    }
    const w = A.wayW,
      u = i >= 0 ? S.hand[i].u : 0;
    if (!w) return;
    if (w.step) {
      if (u) return;
      I.path = [[S.me.y, S.me.c], ...FT.route(S, ...w.step, FT.steps(S)[FT.key(S, ...w.step)]).path];
      I.say = { y: w.step[0], c: w.step[1], s: w.u ? ['Step here first,', `then ${w.n}`] : ['Step here,', 'behind it'] };
    } else if (w.u) {
      if (u && u !== w.u) return;
      A.way = u ? null : w.u;
      if (!A.hov) I.say = w.self ? { y: S.me.y, c: S.me.c, s: `Now ${w.n}` } : { y: w.at[0], c: w.at[1], s: u ? 'Here' : `Now ${w.n}` };
    } else if (!u) {
      A.way = w.hu;
      I.say = { y: S.me.y, c: S.me.c, s: ['Behind it:', 'your next hit counts more'] };
    }
  }
  // Move: the ground with its figures, whatever the switch in the menu says, and nothing else over it
  const movesOn = () => kindOn() === 'move' && A.ways && (!A.sel || A.sel.t === 'sq');
  // only for a boss, or for one you would stand next to: anybody else's turn changes nothing for you
  const turnNear = (e, q) => e.boss || FT.cellsOf(e).some(p => Math.abs(p[0] - q.y) + Math.abs(p[1] - q.c) <= 1);
  const orderAt = (p, y, c) => {
    const u = FT.at(S, y, c),
      O = FT.orderOk(S, p);
    if (!O) return null;
    if (u && u.side === 'foe') return O.ids.includes(u.id) ? { id: u.id } : null;
    return O.at.some(q => q[0] === y && q[1] === c) ? { y, c } : null;
  };
  // the walk itself on a copy: somebody may wake on the way there, or lie further up than can be seen yet
  const trial = (y, c) => {
    const N = FT.copy(S);
    FT.step(N, y, c);
    return { N, up: N.quiet || N.over ? [] : FT.awake(N).filter(e => !S.foes.some(x => x.id === e.id && !x.slp)) };
  };
  // a chest on the shore says what it is, and who has to fall before it opens. few: in a word, where the finger is
  const chestAt = (y, c, few) => {
    const t = C.w.things.find(t => t.k === 'chest' && t.y === y && t.c === c && !t.used && !C.opened.includes(t.k + t.y + '_' + t.c));
    if (!t) return '';
    const L = t.pk == null ? [] : S.foes.filter(e => e.pk === t.pk && e.hp > 0),
      n = L.length ? packT(L) : '';
    return few ? (n ? 'A chest' : 'A chest: stand here to open it') : `${n ? `${uCap(n)} guard${L.length > 1 ? '' : 's'} it. Beat ${L.length > 1 ? 'them' : pro(L[0]).him}, then stand` : 'Stand'} on it to open it. There is salt in it.`;
  };
  const packT = L => {
    const B = L.find(e => e.boss),
      co = coOf(L);
    if (B) return nm(B) + (L.length > 1 ? `, ${L.length - 1} with ${pro(B).him}` : '');
    if (co) return co;
    const o = {},
      N = L.filter(named).map(nm); /* a name takes no article and is not counted */
    for (const e of L) if (!named(e)) o[FT.D(e).n] = (o[FT.D(e).n] || 0) + 1;
    return [...N, ...Object.entries(o).map(([n, k]) => (k > 1 ? `${k} ${pl(k, n)}` : `${/^[AEIOU]/.test(n) ? 'an' : 'a'} ${n}`))].join(', ').replace(/, ([^,]*)$/, ' and $1');
  };
  // ---------- the words under the board ----------
  const reach = {
      jab: 'one next to {him}',
      lunge: 'two squares in a line',
      arc: 'the 3 squares in front of {him}',
      shot: 'the first in {his} line',
      claw: 'two squares deep in front of {him}'
    },
    WHERE = {
      cross: 'the red cross',
      net: 'the 3 by 3 net',
      slam: '3 by 3 squares',
      drop: 'the red square',
      pot: 'the red square',
      burst: 'everyone next to {him}, and dies',
      ring: 'everyone next to {him}',
      outer: 'everywhere but next to {him}',
      rows: 'every second row',
      cols: 'every second column',
      oars: 'every row but the two {he} sit{s} in',
      comb: 'every column but the gap between the blades',
      broad: '{his} two columns, to the end',
      roll: '{his} whole line'
    };
  // a wider slam is a diamond (int.r: how far it goes from its middle)
  const whereT = b => (b.k === 'slam' && b.r > 1 ? `the red diamond, ${b.r} squares out from its middle` : WHERE[b.k]);
  const nextT = e => ((p, t) => t && t.replace(/\{(he|him|his|He|s)\}/g, (_, k) => p[k]))(pro(e), nextT_(e));
  function nextT_(e) {
    const b = e.int;
    if (!b) return '';
    if (FT.froze(e)) return 'Frozen. Misses its next turn.';
    if (e.run) {
      const w = AIMS.way(S),
        hh = now_()?.hits.find(h => h.by === e.id);
      return w
        ? `${w.n < 2 ? 'Gone when you end the turn' : `Away in ${w.n} turns`}. ${hh ? `You are in {his} way: {he} strike{s} ${hh.id === 'me' ? 'you' : 'your hand'} for ${hh.d}.` : 'Walks a square a turn. Stand in {his} way and {he} must stop.'}`
        : '';
    }
    if (FT.calm(S)) return 'Stands still this turn. Next turn {he} hit{s} twice as hard.';
    const P = now_(),
      h = P?.hits.find(h => h.by === e.id),
      when = b.n > 1 ? `In ${b.n} turns` : 'Next',
      fx = b.fx
        ? Object.entries(b.fx)
            .map(([k, n]) => ` Leaves ${n} ${WORDS[k].n}.`)
            .join('')
        : '';
    if (b.k === 'light') return `${when} {he} give{s} another ${b.might} Might.`;
    if (b.k === 'howl') return `${when}, all of them gain ${b.might} Might.`;
    if (b.k === 'mend') return `${when} heals ${b.heal} life.`;
    if (b.k === 'shell') return `${when} ${b.guard} Guard${b.call ? `, and calls ${b.call[1]} ${pl(b.call[1], FOES[b.call[0]].n)}` : ''}.`;
    if (b.call) return `${when} calls ${b.call[1]} ${pl(b.call[1], FOES[b.call[0]].n)}.`;
    if (b.k === 'pull') return `${when} drags ${b.all ? 'everybody' : 'you all'} ${b.pull} squares closer${b.d ? `, for ${amt(e, b.d)}` : ''}.`;
    if (b.go)
      return h
        ? `Strikes ${h.id === 'me' ? 'you' : first(nm(byId(h.id) || { n: 'your hand', side: 'us' }))} for ${h.d}.${fx}`
        : `Strikes for ${amt(e, b.d)}, ${reach[b.k] || 'in reach'}. Out of reach now.${fx}`;
    if (b.n > 1 && placed(b)) return `In ${b.n} turns, ${amt(e, b.d)} to ${whereT(b)}. {He} follow{s} you until the last turn, then the squares are fixed.`;
    return `${when}, ${amt(e, b.d)} to ${whereT(b) || 'the red squares'}.${b.cage ? ` You draw ${b.cage} less.` : ''}${fx}`;
  }
  // what he does because of the others: the order he is under, or has given, how few of them are left, and who stands across from him
  // half of them are down: what he orders when this turn is over
  const soonT = o => (o?.then ? `<p class="do"><b class="wrn">Half of them are down. Next turn his order is ${ORDERS[o.then].n}:</b> ${orderText(o.then, S)} <u>${ORDERS[o.then].ask}</u></p>` : '');
  const coT = e => {
    const k = e.slp ? S.w.packs[e.pk]?.order : S.cmds?.find(o => o.pk === e.pk)?.k,
      o = [];
    if (e.cap && ORDERS[k]) o.push(`<b class="wrn">Captain. ${ORDERS[k].n}:</b> ${ORDERS[k].s.replace(/^./, c => c.toLowerCase())} <u>${ORDERS[k].ask}</u>${(o => (o?.then ? ` <b class="wrn">Next turn: ${ORDERS[o.then].n}.</b>` : ''))(S.cmds?.find(o => o.id === e.id))}`);
    else if (ORDERS[k]) o.push((c => `<b class="wrn">${ORDERS[k].n}${c ? `, ordered by the captain (${esc_(nm(c))})` : ''}.</b> ${orderText(k, S)}`)(S.foes.find(x => x.cap && x.pk === e.pk && x.hp > 0)));
    if (!S.quiet && !e.slp && S.cmds?.some(o => o.pk === e.pk && o.k === 'pile')) {
      const L = [...new Set((now_()?.hits || []).filter(h => h.id === 'me' && h.by[0] === 'e').map(h => h.by))],
        i = L.indexOf(e.id);
      if (i >= 0 && L.length > 1) o.push(`<b>Strikes ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][i] || 'last'} of ${L.length}.</b>`);
    }
    const p = !S.quiet && !e.slp && pins(now_()).find(p => p.ids.includes(e.id));
    if (p && !FT.madeOf(onMe(now_()).filter(h => h.by === e.id)).some(q => q[0] === 'pinch')) o.push(`<b class="red">${pinT(p)}</b>`); /* the line of what his blow is made of says it already */
    if (!e.slp && !e.boss && !e.run && !e.cap && FT.closing(S)) o.push('<b>Close in.</b> Few of them are left: they walk a square further and do not keep away from you.');
    return o.length ? `<p class="tx g-co">${o.join(' ')}</p>` : '';
  };
  // who is under a hatch, when he comes, and what comes of it if somebody of yours stands there
  const underT = (y, c) => {
    const W = S.waves.flatMap(w => (w.L || []).filter(x => x.p[0] === y && x.p[1] === c).map(x => ({ k: x.k, side: 'foe', held: x.held || 0, in: w.t - S.turn })));
    if (S.quiet || !W.length || !(S.w.hatch || []).some(q => q[0] === y && q[1] === c)) return '';
    const n = Math.min(...W.map(x => x.in)),
      L = W.filter(x => x.in === n),
      many = L.length > 1,
      q = many ? PROW.they : PROW[pro(L[0]).he],
      left = T10.lid - Math.max(...L.map(x => x.held)),
      who = uCap(packT(L)),
      u = FT.at(S, y, c);
    if (n > 1) return `<p class="do"><b class="wrn">${who} ${many ? 'come' : 'comes'} up here in ${n} turns.</b></p>`;
    if (u?.side !== 'us') return `<p class="do"><b class="wrn">${who} ${many ? 'come' : 'comes'} up here when you end the turn.</b></p>`;
    const d = (now_()?.hits || []).filter(h => h.by === 'lid' && h.id === u.id).reduce((a, h) => a + h.d, 0);
    return `<p class="do"><b class="wrn">${who} ${many ? 'are' : 'is'} held down here.</b> ${left > 1 ? (u.thing ? '' : `${uCap(q[0])} drown${many ? '' : 's'} if you hold ${q[1]} ${left} turns running.`) : `${uCap(q[0])} drown${many ? '' : 's'} when you end the turn.`}${u.thing ? ` ${u.n === 'Rod' ? 'The rod' : `The ${u.n.toLowerCase()}`} breaks when you end the turn${left > 1 ? `, and ${q[0]} come${many ? '' : 's'} up the turn after if nobody stands there` : ''}.` : d ? ` The blows from below: <b class="red">${d}</b>.` : ''}</p>`;
  };
  // what a square does by itself
  const groundT = (y, c) => {
    const k = FT.oil(S, y, c) ? 'oil' : FT.shallow(S, y, c) ? 'shallow' : (S.w.hatch || []).some(q => q[0] === y && q[1] === c) ? 'hatch' : '';
    // what the light, the dark and the heaps on it mean
    const q = !S.quiet && !S.over && A.sel?.t === 'sq' && A.I?.ground?.L.find(q => q.y === y && q.c === c),
      heap = { burn: ['Coals', 'you Burn'], poison: ['Spores', 'you are Poisoned'], bleed: ['Hooks', 'you Bleed'] },
      li = !q || !q.k ? '' : q.k === 'safe' ? 'Lit ground: nothing gets through to you here.' : `Dark ground: they reach you here.${(q.sore || []).filter(s => heap[s]).map(s => ` ${heap[s][0]}: end the turn here and ${heap[s][1]}.`).join('')}`;
    return `${li ? `<p class="tx">${li}</p>` : ''}${k ? `${k === 'hatch' ? underT(y, c) : ''}<p class="tx"><b>${GROUND[k].n}.</b> ${GROUND[k].d}</p>` : ''}`;
  };
  const loopT = e => {
    const L = FT.loop(e);
    if (!L) return '';
    return `<ol class="g-loop">${L.map((b, i) => {
      const d = b.d ? (i || !e.int?.d ? amt(e, Math.max(1, Math.round(b.d * S.B))) : amt(e, e.int.d)) : 0,
        n =
          {
            claw: 'Claws',
            slam: 'Slam',
            shell: 'Shell',
            broad: 'Charge',
            call: 'Calls',
            outer: 'Far ground',
            howl: 'Might',
            pull: 'Drags',
            ring: 'All round',
            rows: 'Rows',
            cols: 'Columns',
            oars: 'Oars',
            comb: 'Blades',
            mend: 'Heals',
            pot: 'Pot'
          }[b.k] || b.k;
      return `<li${i ? '' : ' class="on"'}><b>${n}${d ? ' ' + d : ''}</b>${(n => (n > 1 ? `<small>${n} turns</small>` : ''))(i || !e.int ? (b.n || 1) - (e.boss && b.n > 1 && e.hp <= e.max / 2 && S.w.tier >= 5 ? 1 : 0) : e.int.n)}</li>`;
    }).join('')}</ol>`;
  };
  // what is on you, and what takes it off: said for as long as it is on you, because there is always an answer (13.0)
  const soreT = () => {
    const L = Object.keys(SORE).filter(k => S.me.st[k] > 0);
    /* two or three at once: each in two words, or they do not fit */ if (L.length > 1) return L.map(k => `${kwB(k, `${SORE[k].n} ${S.me.st[k]}`)}: ${SORE[k].way.toLowerCase()}. `).join('');
    return L.map(k => `<span class="g-sore w-${k}">${kwB(k, `${SORE[k].n} ${S.me.st[k]}`)} ${{ burn: 'Each square you walk halves it.', bleed: S.moved ? 'It takes that for each square you move.' : 'Hold your square this turn and it closes.', poison: 'Each breath you keep halves it.' }[k]}</span> `)
      .join('');
  };
  // the louder it is, the harder they hit: how much of what lands on you is the Din's. Only while somebody will hit you
  const loudT = P => (S.din && FT.loud(S) && P.hits.some(h => h.id === 'me' && h.d > 0 && /^e/.test(h.by || '')) ? `<b class="wrn">Din ${S.din}:</b> +<b>${Math.round(T10.din.blow * S.din * S.me.max)}</b> to each blow on you. ` : '');
  // the Listener shuts at the end of the turn that is looked at (P: FT.ahead). Whom it finds, where they will stand by then, and what it takes from you: played by the rules, so it is what will happen. out: said of a turn that is only tried
  const mawL = P => {
      const m = P?.maw;
      if (!m) return null;
      const U = m.gone.map(id => byId(id) || P.N.foes.find(e => e.id === id)).filter(Boolean),
        H = m.hurt.map(q => ({ ...q, u: byId(q.id) || P.N.foes.find(e => e.id === q.id) })).filter(q => q.u);
      return { n: U.length + H.length, U, H, me: m.me };
    },
    mawT = (P, tried) => {
      const m = mawL(P);
      if (!m) return '';
      const who = m.U.length ? packT(m.U) : '',
        of = m.H.map(q => `<b>${q.d}</b> of ${/^[A-Z]/.test(nm(q.u)) && named(q.u) ? esc_(nm(q.u)) + '\u2019s' : 'the ' + esc_(nm(q.u)) + '\u2019s'} life`),
        them = m.n ? `<b class="ok">The Listener takes ${m.n === 1 ? 'one' : m.n} of them</b>: ${[who && esc_(who), ...of].filter(Boolean).join(' and ')}.` : 'The Listener takes none of them.';
      /* what it costs you is what counts: that it takes nobody else is only said when there is nothing else to say */ return `${m.n || !m.me ? them + ' ' : ''}${m.me ? `<b class="red">${tried ? 'There you lose' : 'Stay and you lose'} ${m.me} life, Guard or not.</b>` : P.dead ? '' : `<b class="ok">It misses you.</b>`} `;
    },
    // how to get out of it on foot, as things stand this moment
    outT = () => {
      const o = FT.wayOut(S);
      if (!o) return '';
      const br = `${o.cost}${o.free > 0 ? ' more' : ''} breath`;
      return o.no ? '<b class="red">There is no way out on foot.</b> ' : o.ok ? `<b class="ok">${o.cost ? `${o.free > 0 ? `The first ${o.free > 1 ? o.free + ' squares cost' : 'square costs'} nothing. ` : ''}Out from here: ${br}.` : 'The way out costs no breath.'}</b> ` : `<b class="red">On foot you cannot get out: it takes ${br}, and you have ${S.breath}.</b> `;
    },
    // the same in three or four words, for the button
    mawS = (P, slim) => (m => (!m || (slim && !m.n) ? '' : `${slim ? '' : 'it '}takes ${m.n || 'none'}, `))(mawL(P)),
    slim_ = () => (A.mode === 'tall' && E.f.clientWidth < 480) || E.f.classList.contains('g-short'); // room for three words on End turn
  // what a card rings: each bell with its reason
  const rangT = N => {
    const q = FT.rang(S, N);
    if (!q.n && !q.up) return '';
    const w = [q.card ? `your ${SAYS.nth(N.nc)} card` : '', q.kills ? (q.kills > 1 ? `${q.kills} deaths` : 'a death') : ''].filter(Boolean).join(' and ');
    /* there are no more bells than hang there: three deaths can ring the last two */ const all = !q.up && (N.din || 0) >= FT.dinFull(S) && q.kills + q.card > q.n;
    return q.up ? `<b class="red">Rings the last bell: the Listener opens under you</b>` : `<b class="wrn">Rings ${all ? (q.n > 1 ? `the last ${q.n} bells` : 'the last bell') : q.n > 1 ? q.n + ' bells' : 'a bell'}</b>${w ? ` (${w})` : ''}`;
  };
  // his footing: how much of it is left, what has shaken it already and what still would
  const footT = e => {
    if (e.boss && e.fell && !(e.foot > 0)) return `<p class="tx g-ft"><b class="ok">Down.</b> One turn may take all of {his} life. {He} find{s} {his} footing again in ${Math.max(1, T10.footBack + 1 - (S.turn - e.fell))} ${pl(Math.max(1, T10.footBack + 1 - (S.turn - e.fell)), 'turn')}.</p>`;
    if (!(e.foot > 0)) return '';
    const W = e.ways || [];
    return `<p class="do g-ft"><b class="wrn">Footing ${e.foot}:</b> shake {him} in ${e.foot > 1 ? `${NUMW[e.foot]} ${W.length ? 'more' : 'different'} ways` : 'one more way'}, and {he} go{es} down.</p><p class="g-ways2">${Object.keys(FOOT).map(k => `<button class="bare ${W.includes(k) ? 'on' : ''}" data-g="shake" data-v="${k}">${FOOT[k].n}</button>`).join('')}</p>`;
  };
  // the rest of it, behind More
  const footMore_ = e => {
    if (!(e.foot > 0)) return '';
    return `<p class="tx g-ft">Until {he} go{es} down no turn takes more than <b>${FT.footCap(e)}</b> life from {him}. Down, {he} miss{es} a turn, Exposed, and what was held back lands${e.held > 0 ? `: <b class="ok">${e.held}</b> so far` : ''}.</p>`;
  };
  const NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
  const he_ = (e, t) => t.replace(/\{(he|him|his|He|es|s)\}/g, (_, k) => (k === 'es' ? (pro(e).s ? 'es' : '') : pro(e)[k])),
    footed = e => he_(e, footT(e)),
    footMore = e => he_(e, footMore_(e)),
    coMore = e => (k => (ORDERS[k] ? `<p class="tx"><b>${ORDERS[k].n}.</b> ${orderText(k, S)} ${purseT(e)}</p>` : ''))(e.slp ? S.w.packs[e.pk]?.order : S.cmds?.find(o => o.pk === e.pk)?.k);
  const chips = u =>
    Object.keys(u.st)
      .filter(k => u.st[k] > 0)
      .map(k => `<button class="bare g-chip w-${k}" data-a="kw" data-v="${k}">${WORDS[k].n} ${u.st[k]}</button>`)
      .join('') + (u.g ? `<i class="g-chip w-guard">Guard ${u.g}</i>` : '');
  const capt = s => s.replace(/^((?:<[^>]*>)*)([a-z])/, (_, t, c) => t + c.toUpperCase()); // a sentence begins with a capital, inside its tag too
  // the companies something would wake, as the rules played it, and who they are if they can be seen
  const wokenBy = (ev, turn) => {
      const L = turn ? ev.slice(0, (ev.findIndex(e => e.t === 'turn') + 1 || ev.length + 1) - 1) : ev;
      return L.filter(e => e.t === 'wake' && S.ps[e.pk] !== 2).map(e => e.pk);
    },
    sleepT = P => P.map(k => (L => (L.length ? packT(L) : 'somebody further up'))(S.foes.filter(e => e.hp > 0 && e.slp && e.pk === k && FT.on(S, e.y, e.c)))).join(' and ');
  // yours who die by what is looked at itself (N: how it stands after it), and by what. Not one that is given up for it on purpose
  const diesNow = N => {
    const ev = N.ev || [],
      by = id => {
        const h = ev.slice(0, ev.findIndex(e => e.t === 'die' && e.id === id)).findLast(e => e.id === id && (e.t === 'hit' || e.t === 'tick')),
          e = h && byId(h.by);
        return h?.t === 'tick' && WORDS[h.k] ? `, to ${WORDS[h.k].n}` : h?.by === 'din' ? ', to the Listener' : e?.prop ? ', to the keg' : h?.burst && e ? `, as ${named(e) ? '' : 'the '}${esc_(nm(e))} bursts` : '';
      },
      L = S.pals.filter(p => p.hp > 0 && !p.thing && !(N.pals.find(q => q.id === p.id)?.hp > 0) && ev.some(e => e.t === 'die' && e.id === p.id));
    return [N.over === 'lost' ? `<b class="red">You fall by this${by('me')}</b>` : '', ...L.map(p => `<b class="red">${esc_(nm(p))} falls at once${by(p.id)}</b>`)].filter(Boolean).join('. ');
  };
  function seen() {
    // what the thing you point at would do, in words
    const o = [],
      r = A.pre;
    if (!r) return '';
    /* first of all: who of yours it kills there and then, before any turn is ended */ o.push(diesNow(r.N));
    const L = r.L.filter(x => x.side === 'foe' && (x.d || x.dead) && !byId(x.id)?.prop),
      kg = S.foes.filter(e => e.prop && e.hp > 0),
      off = kg.filter(e => r.L.some(x => x.id === e.id && x.dead)).length,
      lit = kg.filter(e => !e.lit && r.N.foes.some(x => x.id === e.id && x.hp > 0 && x.lit)).length,
      K = L.filter(x => x.dead).length;
    if (L.length === 1) {
      const u = byId(L[0].id);
      const n = r.back.get(u.id);
      o.push(`${nm(u)} ${L[0].dead ? '<b class="ok">dies</b>' : `lose${pro(u).s} <b>${L[0].d}</b>`}${n ? `, <b class="ok">\u00d7${n.n}: ${BACKT[n.w]}</b>` : ''}`);
    } else if (!L.length) {
      const T = r.L.filter(x => x.side === 'foe' && Object.keys(x.st).length),
        W = {};
      for (const x of T) for (const k in x.st) if (x.st[k] > 0) W[k] = (W[k] || 0) + x.st[k];
      const n = Object.keys(W)
        .map(k => `<b>+${W[k]}</b> ${kwB(k)}`)
        .join(', ');
      if (n) o.push(T.length === 1 ? `${nm(byId(T[0].id))}: ${n}` : `${T.length} of them: ${n} in all`);
    } else if (L.length) o.push(`${L.length} lose <b>${L.reduce((a, x) => a + x.d, 0)}</b>${K ? `, <b class="ok">${K} ${K > 1 ? 'die' : 'dies'}</b>` : ''}`);
    /* hit, and yet he loses nothing or not all of it: his ward, or a leader who has lost all he can lose in one turn */
    for (const e of FT.awake(S)) {
      const v = r.N.foes.find(q => q.id === e.id);
      if (!v) continue;
      const more = (v.held || 0) - (e.held || 0);
      if (more > 0 && v.foot > 0) o.push(`<b class="wrn">${more} of it ${more > 1 ? 'are' : 'is'} held back: ${esc_(nm(e))} has lost all ${pro(e).he} can this turn</b>`);
      else if (e.tr === 'warded' && !e.wd && v.wd && v.hp === e.hp) o.push(`<b class="wrn">${esc_(nm(e))} is Warded: the first hit each turn does ${pro(e).him} no harm</b>`);
    }
    {
      /* it could have hit one more: why not */ const m = FT.missed(S, selI(), r.a),
        u = m && byId(m.id);
      if (u) o.push(`only one: ${named(u) ? '' : 'the '}${esc_(nm(u))} ${m.why === 'asleep' ? 'is asleep' : `is ${m.n} squares from you, and this reaches ${m.of}`}`);
    }
    if (off) o.push(`<b class="wrn">${off > 1 ? `${off} kegs go` : 'The keg goes'} off</b>`);
    if (lit) o.push(`<b class="wrn">${lit > 1 ? `${lit} kegs burn, and go` : 'The keg burns, and goes'} off after their turn</b>`);
    const wk = wokenBy(r.N.ev),
      wk2 = r.then ? wokenBy(r.then.N.ev, 1).filter(k => !wk.includes(k)) : [];
    if (wk.length) o.push(`<b class="wrn">wakes ${sleepT(wk)}</b>`);
    if (wk2.length) o.push(`<b class="wrn">wakes ${sleepT(wk2)} when you end the turn</b>`);
    const me = r.L.find(x => x.id === 'me');
    if (me?.st.guard > 0) o.push(`<b>+${me.st.guard}</b> Guard`);
    /* a hit that ends the fight clears your Guard as well: nothing is lost by it, so nothing is said */ if (me?.st.guard < 0 && !r.N.quiet) o.push(`your Guard goes from <b>${S.me.g}</b> to <b class="red">${r.N.me.g}</b>`);
    if (me?.d > 0) o.push(`<b class="red">you lose ${me.d}</b>`);
    for (const x of r.L)
      if (x.foot != null) o.push(x.foot > 0 ? `<b class="ok">shakes ${named(byId(x.id)) ? esc_(nm(byId(x.id))) : 'the ' + esc_(nm(byId(x.id)))}</b>, footing ${x.foot}` : `<b class="ok">${esc_(nm(byId(x.id)))} goes down</b>`);
    o.push(rangT(r.N));
    for (const x of r.L) {
      /* a boss turned, or what he was about to do undone, as the rules have it */ const t = FT.turnSay?.(S, x);
      if (t) o.push(`<b class="ok">${t}</b>`);
    }
    if (r.N.over === 'won') o.push(`<b class="ok">that wins the ${C.map.practice ? 'fight' : 'map'}</b>`);
    const now = now_(),
      c = FT.card(S, S.hand[selI()] || {}) || {},
      went = r.N.me.y !== S.me.y || r.N.me.c !== S.me.c;
    if (c.fool) {
      /* whom he strikes, as the rules played it */ const id = r.L.find(x => x.side === 'foe')?.id || r.a.id,
        T = (r.then?.N.ev || []).slice(0, (r.then?.N.ev || []).findIndex(e => e.t === 'turn') + 1 || undefined).filter(e => e.t === 'hit' && e.by === id && e.id[0] === 'e');
      if (T.length) o.push(`${nm(byId(id))} strikes ${T.map(e => `${/^[A-Z]/.test(nm(byId(e.id))) && named(byId(e.id)) ? '' : 'the '}${nm(byId(e.id))} for <b>${e.d}</b>`).join(' and ')}`);
      else if (r.N.foes.find(e => e.id === id)?.fool) o.push(`${nm(byId(id))} finds no friend to strike`);
    }
    if (c.blink && r.a?.id) o.unshift(`You stand behind ${named(byId(r.a.id)) ? '' : 'the '}${nm(byId(r.a.id))}`);
    if (r.then && now && (r.then.dead || r.then.me !== now.me || went)) o.push(costsT(now, r.then, r.N.me.hp));
    if (r.then?.maw && !(now?.maw && now.maw.me === r.then.maw.me && now.maw.gone.length + now.maw.hurt.length === r.then.maw.gone.length + r.then.maw.hurt.length)) o.push(mawT(r.then, 1).trim().replace(/\.(<\/b>)?$/, '$1'));
    /* the order that bears on it, by name: One for One */ {
      const g = L.some(x => x.dead) && r.L.find(x => x.side === 'foe' && !x.dead && x.st.might > 0),
        c1 = g && (S.cmds || []).find(q => q.k === 'grudge' && q.pk === byId(g.id)?.pk);
      if (c1) o.push(`<b class="wrn">${ORDERS.grudge.n}: the rest gain ${g.st.might} Might</b>`);
    }
    if (r.then) {
      const f = handsIn(r.then);
      for (const p of f) o.push(`<b class="red">${esc_(nm(p))} falls if you then end the turn</b>`);
      for (const p of handsIn(now)) if (!f.includes(p) && (r.N.pals.find(q => q.id === p.id)?.hp > 0)) o.push(`<b class="ok">${esc_(nm(p))} no longer falls</b>`);
    }
    if (r.N.quiet && !S.quiet && r.N.over !== 'won') o.push('<b class="ok">that wins the fight</b>');
    const
      born = r.N.pals.find(p => p.hp > 0 && !S.pals.some(q => q.id === p.id));
    if (born && r.then) {
      /* who would go for what is put there, as the rules played it */ const W = [...new Set(r.then.hits.filter(x => x.id === born.id).map(x => x.by))].map(id => byId(id)).filter(Boolean);
      if (W.length) o.push(`${W.length > 2 ? `${W.length} of them` : W.map(nm).join(' and ')} ${W.length > 1 ? 'strike' : 'strikes'} it`);
      else if (r.then.hits.some(x => x.id === born.id && x.by === 'lid')) o.push('It holds the hatch down this turn, then breaks');
      else if (c.decoy) o.push('Nobody strikes it this turn');
    }
    /* an eel trap: who steps into it, as the rules played it */ if (c.trap && r.then) {
      const e = r.then.N.ev.find(x => x.t === 'snap' && r.a && x.y === r.a.y && x.c === r.a.c), u = e && byId(e.id);
      o.push(u ? `<b class="ok">${esc_(nm(u))} steps into it</b>` : 'Nobody steps into it this turn');
    }
    const come = r.N.over || r.N.quiet || FT.awake(r.N).length || !FT.awake(S).length ? 0 : first1(r.N.waves);
    if (come) o.push(`<b class="wrn">That is all of them, and the rest come now: ${come} more when you end the turn</b>`);
    if (!o.filter(Boolean).length && r.a?.cells) {
      const w = r.a.cells.map(p => FT.at(S, ...p)).filter(u => u?.side === 'foe');
      if (w.length) {
        const u = w.find(u => u.tr === 'warded' && !u.wd);
        if (u) o.push(`${uCap(pro(u).his)} ward turns the first hit each turn`);
      }
      else if (c.v || c.by) o.push('Nobody stands there');
      else if (c.fx) o.push('Nobody there for it');
    }
    /* only when nothing at all is different after it, where you stand included */ if (!o.filter(Boolean).length && !r.L.length && !r.N.over && JSON.stringify([r.N.fire, r.N.pw, r.N.pals.length, r.N.free, r.N.seen]) === JSON.stringify([S.fire, S.pw, S.pals.length, S.free, S.seen])) o.push('It does nothing here');
    return o.filter(Boolean).map(capt).join('. ') + (o.some(Boolean) ? '. ' : '') + uSig.seen(r, FT.card(S, S.hand[selI()] || {}));
  }
  // when nobody is left the next of them do not wait for their turn
  const due = (w, i, none) => w.t <= S.turn + 1 || (none && !i),
    first1 = W => W.filter((w, i) => due(w, i, 1)).reduce((a, w) => a + (w.L || w.ks || []).length, 0);
  const book = (k, id, n) => (typeof uWikiB === 'function' ? uWikiB(k, id, n) : ''); // that entry of the encyclopaedia; the fight waits under it
  const hitsOn = p => {
    const P = now_(),
      W = [...new Set(P.hits.filter(x => x.id === p.id).map(x => x.by))].map(byId).filter(Boolean);
    return W.length ? `${W.map(nm).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${W.length > 1 ? 'strike' : 'strikes'} it when you end the turn${P.fell.includes(p.id) ? ', and it breaks' : ''}.` : P.hits.some(x => x.id === p.id && x.by === 'lid') ? '' : P.fell.includes(p.id) ? 'It breaks when you end the turn.' : 'Nobody strikes it this turn.';
  };
  // what is behind "More" on a sheet, and only while that sheet is open. key: whose
  const moreB = (key, t, html) => (!t && !html ? '' : `<button class="bare g-b g-ways" data-g="ways" data-v="${key}" aria-expanded="${A.more === key}">${A.more === key ? 'Less' : 'More'}</button>${A.more === key ? `${t ? `<p class="tx">${t}</p>` : ''}${html || ''}` : ''}`),
    // bells, then what comes when all of them are rung
    dinPic = () => `<p class="g-dpic" aria-hidden="true">${Array.from({ length: FT.dinFull(S) }, (_, i) => `<i${S.rise || i < (S.din || 0) ? ' class="x"' : ''}></i>`).join('')}<s></s><em></em></p>`;
  // what the blows on you are made of, in one line. H: hits of ahead(). short: the largest thing besides his own strength, in two or three words, if it is worth a word
  const MADE = { might: 'Might', weak: 'Weakened', exposed: 'you are Exposed', pinch: 'caught between two', corner: 'one of the last of them', din: 'the bells', pile: 'striking in turn', lead: ORDERS.lead.n, all: ORDERS.all.n, swell: 'the Long Swell', else: 'the rest' },
    FROM = { ...MADE, exposed: 'Exposed', pinch: 'two sides', corner: 'the last of them', lead: ORDERS.lead.n },
    madeT = (e, H) => {
      const L = FT.madeOf(H),
        n = L.reduce((a, q) => a + q[1], 0);
      return L.length < 2 ? '' : `<p class="do g-made"><b>${n}</b>: ${L.map(([k, v]) => `${k === 'own' ? `${pro(e).his} own blow` : MADE[k]} <b>${v < 0 ? '\u2212' : ''}${Math.abs(v)}</b>`).join(', ')}.</p>`;
    },
    madeS = H => {
      const L = FT.madeOf(H),
        n = L.reduce((a, q) => a + q[1], 0),
        b = L.slice(1).find(q => q[1] > 0);
      return b && b[1] >= n * 0.25 ? b : null;
    },
    onMe = P => (P?.hits || []).filter(h => h.id === 'me');
  function info() {
    const sl = A.sel,
      i = selI();
    let s = '';
    if (sl?.t === 'sig') s = uSig.info(C);
    else if (sl?.t === 'din') s = `<h3>${DIN.n}<small>${S.din || 0} of ${FT.dinFull(S)}</small></h3>${dinPic()}${S.rise ? `<p class="do"><b>The Listener is open. Leave the marked ground, and let them follow you in.</b></p><p class="do">${mawT(now_())}</p><p class="do">${outT()}</p>` : `<p class="do"><b>${DIN.hard}</b></p><p class="do"><b class="wrn">Louder:</b> a death, or a card after your ${SAYS.nth(T10.din.from)} in a turn.</p><p class="do"><b class="ok">Quieter:</b> a turn in which you keep breath, or hold your square.</p>`}${moreB('din', `${S.rise ? DIN.hard + ' ' : ''}<b class="wrn">Louder:</b> ${DIN.up} <b class="ok">Quieter:</b> ${DIN.down} ${DIN.d} ${S.rise ? '' : DIN.out}`)}`;
    else if (sl?.t === 'cmd') {
      const e = byId(sl.id);
      s = `<h3>${ORDERS[sl.k].n}${e ? `<small>${esc_(nm(e))}\u2019s order</small>` : ''}</h3><p class="do"><b>${ORDERS[sl.k].s}</b> <u>${ORDERS[sl.k].ask}</u></p><p class="tx">${orderText(sl.k, S)}</p>${soonT(S.cmds?.find(o => o.id === sl.id))}<p class="tx">${(o => (o && !o.was && (o.then || S.w.packs[o.pk]?.act) ? (o.then ? '' : 'When half of them are down he changes it. ') : 'It holds while the captain stands. '))(S.cmds?.find(o => o.id === sl.id))}When he falls, all of them are Weakened. ${e ? purseT(e) : ''}</p>`;
    }
    else if (sl?.t === 'aim' && S.aim && AIMS.ok(S.aim.k)) {
      const q = AIMS.INFO[S.aim.k],
        a = aimSay(S.quiet ? null : now_());
      s = `<h3>${q.n}<small>${S.aim.k === 'run' && a.n ? `${a.n} left` : a.n}</small></h3><p class="do"><b>${q.do}</b> <u>${S.aim.k === 'run' ? '' : a.s + '.'}</u></p><p class="tx">${q.d.replace(/^No boss\. /, '')} ${{ hold: 'Your hired hand counts as one of you. Frozen monsters do not count.', strip: '', run: 'Shove him back, chill him, or block the way with your hired hand.' }[S.aim.k]}</p>`;
    }
    else if (!sl && kindOn()) {
      const k = kindOn();
      s = `${optRow()}<p class="do"><u>${{ move: `Figures are life lost if you end the turn there. Beads are breath${optNow()?.o.move?.free ? '. No bead: free' : ''}${FT.whyStep?.(S) ? `.</u> <u class="ys">${FT.whyStep(S)}` : ''}`, hit: 'Each card says what you would then lose. Tap one', hold: 'Each card says what you would then lose. Tap one', shove: 'Each card says what you would then lose. Tap one', hand: '' }[k]}</u></p>`;
    } else if (i >= 0) {
      const c = FT.card(S, S.hand[i]),
        L = A.aims,
        no = why(i)?.[1] || '';
      s = `${book('card', c.id || S.hand[i].id, c.n)}<h3>${c.n}</h3>${A.pre && !L[0]?.self ? '' : `<p class="tx">${told(FT.text(S, c))}</p>`}<p class="do">${no ? `<b class="red">${no}</b>` : A.pre ? `${L[0]?.self && reachT(i) ? `<b class="red">${reachT(i)}</b> ` : ''}${seen()}${L[0]?.self ? '' : '<u>Tap there again to do it</u>, or the card to put it back'}` : `${c.draw && !(c.cost > 0) && S.used.includes('+' + c.id) ? `<b class="wrn">${uSig.noDraw(S, c, S)}.</b> ` : ''}${FT.rings(S) ? `<b class="wrn">Your ${SAYS.nth(S.nc + 1)} card this turn rings a bell${(S.din || 0) + 1 >= FT.dinFull(S) ? ', the last one' : ''}.</b> ` : ''}${reachT(i) ? `<b class="red">${reachT(i)}</b> You can still play it: tap a lit square` : '<u>Tap a lit square</u>'}${A.I?.two?.length ? `. \u00d7${A.I.twoN} is behind somebody: hits from there do ${A.I.twoN === 2 ? 'twice' : A.I.twoN + ' times'} as much` : ''}`}</p>${!no && L[0]?.self ? '<button class="bare g-b g-do" data-g="play">Play it</button>' : ''}`;
    } else if (sl?.t === 'flask') {
      const n = Math.min(S.me.max - S.me.hp, Math.round(S.me.max * (S.K.flask || T10.flask))),
        L = Object.keys(SORE).filter(k => S.me.st[k] > 0).map(k => SORE[k].n),
        off = L.length ? `akes ${L.join(', ').replace(/, (?=[^,]*$)/, ' and ')} off you` : '';
      s = `<h3>Flask</h3><p class="do">${n || !off ? `Heals <b class="ok">${n}</b> life${off && ` and t${off}`}` : `T${off}`}. You carry ${S.fl}, for the whole ${C.map.practice ? 'fight' : 'map'}.</p><button class="bare g-b g-do" data-g="drink2">Drink</button>`;
    } else if (sl?.t === 'foe') {
      const e = byId(sl.id),
        d = FT.D(e);
      if (e.prop) s = `<h3>${GROUND[e.k].n}</h3><p class="do">${e.lit ? '<b class="wrn">It burns, and goes off after their turn.</b> ' : ''}${GROUND[e.k].d}</p>`;
      else s = `${book(e.boss ? 'boss' : 'foe', e.k, nm(e))}<h3>${esc_(nm(e))}<small>${e.hp} of ${e.max}</small></h3>${chips(e) ? `<p class="ch">${chips(e)}</p>` : ''}<p class="do"><b>${e.slp ? 'Asleep. The first blow counts as from behind.' : nextT(e)}</b>${!S.quiet && diesT(e) ? ` <b class="ok">${diesT(e).s}</b>` : ''}</p>${madeT(e, onMe(S.quiet ? null : now_()).filter(h => h.by === e.id))}${footed(e)}${coT(e)}${uSig.of(e)}${loopT(e)}${(t => (e.boss || e.cap || e.foot > 0 ? moreB(e.id, '', t) : t))(`${footMore(e)}${e.cap ? coMore(e) : ''}<p class="tx">${e.tr ? `<b>${TRAITS[e.tr].n}.</b> ${TRAITS[e.tr].d} ` : ''}${d.d.replace(/up to \d+ squares/, `up to ${e.mv} squares`)}${e.boss ? (/Too heavy to move/.test(d.d) ? ' Once a turn,' : ' Too heavy to move: once a turn,') + ' a shove runs into ' + pro(e).him + ' instead.' : ''}</p>${e.boss ? `<p class="tx"><b>True of every boss.</b> ${BOSSWAYS.map(words).join('<br>')}</p>` : ''}`)}`;
    } else if (sl?.t === 'pal') {
      const p = byId(sl.id),
        r = !S.quiet && planOf(p, A.hov && orderAt(p, ...A.hov)),
        t = r?.id && byId(r.id),
        H = HIRES[p.k];
      s = `<h3>${esc_(nm(p))}<small>${p.hp} of ${p.max}</small></h3>${chips(p) ? `<p class="ch">${chips(p)}</p>` : ''}<p class="do">${S.quiet ? (H ? H.job : 'Fights beside you.') : p.thing ? hitsOn(p) : `${(o => (o ? thenT(now_(), o.P) + handT(o.P) : handT(now_())))(ordered())}${r ? `${r.path.length > 1 ? `Walks ${r.path.length - 1}` : 'Stays'}${t ? ` and hits ${nm(t)}` : ''} when you end the turn.${(o => (o?.id && r.id !== o.id ? ` ${nm(byId(o.id))} is too far to hit this turn.` : ''))(A.hov && orderAt(p, ...A.hov))} ` : ''}<u>${S.order ? 'Your order for this turn is given' : A.hov && orderAt(p, ...A.hov) ? 'Tap again to give the order' : 'Tap a square or a monster to order it'}</u>`}</p>${underT(p.y, p.c)}${uSig.of(p)}${swapAt(p) ? `<button class="bare g-b g-do" data-g="swap">Change places<small>${swapAt(p).cost ? swapAt(p).cost + ' breath' : 'your free square'}</small></button>` : ''}`;
    } else if (sl?.t === 'me')
      s = `<h3>You<small>${S.me.hp} of ${S.me.max}</small></h3>${chips(S.me) ? `<p class="ch">${chips(S.me)}</p>` : ''}<p class="tx">${
        S.me.g
          ? 'Guard takes damage before life does. A blow it stops whole leaves nothing on you. Leave this square and it stays behind.'
          : Object.keys(S.me.st)
              .filter(k => !SORE[k])
              .map(k => `<b>${WORDS[k].n}.</b> ${WORDS[k].d}`)
              .join(' ') || (Object.keys(SORE).some(k => S.me.st[k]) ? '' : 'Tap a square to see the way there.')
      }</p>${Object.keys(SORE).filter(k => S.me.st[k]).map(k => `<p class="tx"><b class="w w-${k}">${SORE[k].n} ${S.me.st[k]}.</b> ${SORE[k].d}</p>`).join('')}${pins(now_()).map(p => `<p class="tx"><b class="red">${pinT(p)}</b></p>`).join('')}${groundT(S.me.y, S.me.c)}`;
    else if (sl?.t === 'sq') {
      const p = FT.steps(S)[FT.key(S, sl.y, sl.c)];
      const ch = chestAt(sl.y, sl.c);
      s = `${ch ? `<h3>A chest</h3><p class="tx">${ch}</p>` : ''}<p class="do">${p ? `${A.there && !S.quiet ? (t => (t ? t + '. ' : ''))(diesNow(A.there)) : ''}${!S.quiet && A.walk ? capt(costsT(now_(), A.walk, A.there?.me.hp)) + '. ' + (A.there?.rise && !S.rise ? rangT(A.there) + '. ' : '') + mawT(A.walk, 1) + handT(A.walk) : ''}${A.short ? `<b class="wrn">${A.short}.</b> ` : ''}<u>Tap again to walk there</u>${!S.quiet && p.cost && FT.whyStep?.(S) ? `. ${FT.whyStep(S)}` : ''}` : FT.wall(S, sl.y, sl.c) ? 'This is in the way. Nobody walks or shoots through it.' : FT.wet(S, sl.y, sl.c) ? (S.w.open && uShr.wet(C, sl.y, sl.c)) || 'Deep water. Anyone small shoved in drowns.' : `Too far for the breath you have.${S.quiet || !FT.whyStep?.(S) ? '' : ` ${FT.whyStep(S)}`}`}</p>${groundT(sl.y, sl.c)}`;
    } else if (S.quiet && S.w.open) s = onBtn() + uShr.say(C, notes, !!onNext());
    else if (C.ask) s = '';
    else if (S.quiet && aimOn()) s = `${onBtn()}<p class="do"><b>${AIMS.INFO[S.aim.k].do}</b></p>`;
    else if (S.quiet) {
      const n = S.foes.some(e => e.hp > 0 && e.slp && FT.on(S, e.y, e.c));
      s = `${onBtn()}<p class="do">${typeof GUIDE !== 'undefined' && GUIDE.up() || A.I?.prize ? '' : n ? 'Tap a square to walk. Dashed squares wake them.' : onNext() ? '' : 'Nobody awake. Walk on up the shore.'}</p>`;
    } else {
      const P0 = now_(),
        up = FT.awake(S),
        pn = pins(P0)[0],
        w = I_waves() + (S.waves.length && up.length && !P0.won && up.every(e => P0.fell.includes(e.id)) ? ' All of these fall, so the rest come now.' : ''),
        n = S.hand.filter((k, i) => FT.aims(S, i).length).length;
      const a = S.aim && (S.aim.k === 'run' || S.top === 0 || S.aim.n) && (x => (S.aim.k === 'run' && !x?.n ? null : x))(aimSay(now_())),
        cl = S.w.open && uShr.callable(C);
      const three = uSig.more(S) ? '<b class="ok">One more kill this turn gives 1 breath and a card.</b> ' : '';
      /* what his order means, in the turn it is first heard */ for (const q of S.cmds || []) (A.told_ ??= {})[q.id + q.k] ??= S.fights + '.' + S.turn;
      const orderT_ = (S.cmds || []).filter(q => q.then && byId(q.id)?.hp > 0).map(q => `<b class="wrn">Half of them are down. Next turn, ${ORDERS[q.then].n}:</b> ${ORDERS[q.then].s.replace(/^./, c => c.toLowerCase())} `).join('') || (S.cmds || []).filter(q => A.told_[q.id + q.k] === S.fights + '.' + S.turn && byId(q.id)?.hp > 0).map(q => `<b class="wrn">${ORDERS[q.k].n}:</b> ${ORDERS[q.k].s.replace(/^./, c => c.toLowerCase())} `).join('');
      const goes = A.I?.go,
        deep = S.aim?.k === 'down' && typeof DOWN !== 'undefined' && DOWN.drift(S);
      const wk = wokenBy(P0.N.ev, 1);
      const act_ =
          (cl
            ? `<button class="bare g-b g-do" data-g="call"><b>Call ${esc_(cl.p.n.replace(/^The /, 'the '))}</b><small>${cl.n} more${cl.pay ? ', and pay +50%' : ''}</small></button>`
            : ''),
        ln = s => (s ? `<span class="ln">${s.trim()}</span> ` : ''), /* a sentence is one piece: when there is no room it goes whole */
        top = [S.rise ? outT() + mawT(P0) : FT.loud(S) && now_()?.N.rise ? '<b class="wrn">End the turn now, and the Listener opens under you next turn.</b> ' : '', soreT(), S.rise ? '' : orderT_ || uSig.owes(S) + loudT(P0) + extraT(P0) /* one thing at a time: there is room for two or three lines */, handT(P0), three, pn ? `<b class="red">Caught between ${pn.ids.map(i => nm(byId(i))).join(' and ')}.</b> ` : '', notes.length && S.w.open ? uShr.note(notes) + ' ' : '', A.dry?.n === C.n ? `<b class="wrn">${A.dry.s}.</b> ` : '', wk.length ? `<b class="wrn">Ending the turn wakes ${sleepT(wk)}.</b> ` : '', a ? `<b class="${a.ok ? 'ok' : 'wrn'}">${{ strip: 'Crates', run: 'He is away in', hold: 'Winch' }[S.aim.k]} ${AIMS.canLeave(S) ? S.aim.n : a.n}${S.aim.k === 'run' ? '' : `. ${a.s}`}.</b> ` : '', w ? `<b class="wrn">${w}</b> ` : '', goes ? `<b class="wrn">${deep ? 'The undertow carries you' : 'You are moved'} to the marked square${S.me.g ? ', and half of your Guard is lost' : ''}.</b> ` : ''].map(ln).join('');
      s = `${optRow()}${act_}${top ? `<p class="do">${top}</p>` : ''}${dueT() || (top ? '' : `<p class="do">Nothing hits you if you end the turn now.</p>`)}`;
    }
    s = folk_('info', s, C) ?? s;
    if (sl && S.quiet && !s.includes('data-g="on"')) s = (onBtn().match(/^<button.*?<\/button>/) || [''])[0] + s; /* the way on stays, whatever is looked at before a fight */
    /* what says yes stands in one place, whether the words are under the board or have gone over its far edge: in the corner beside the cards, never with them */
    const yes = A.mode === 'wide' ? null : /<button class="bare g-b g-do" data-g="(?:play|drink2|swap)">.*?<\/button>/.exec(s);
    uHtml(E.dob, yes ? yes[0] : '');
    uHtml(E.info, yes ? s.replace(yes[0], '') : s);
    E.info.classList.remove('over', 'hi', 't1', 't2', 't3', 't4');
    const yw = yes ? E.dob.firstElementChild.offsetWidth : 0;
    E.info.classList.toggle('dbr', yw > 0 && yw < 150);
    E.info.classList.toggle('dbb', yw >= 150);
    /* never cut in the middle of a sentence: smaller first, then without what your square and End turn say as well */ if (!sl && (A.mode !== 'wide' || E.f.classList.contains('g-short'))) for (const k of ['t1', 't2', 't3', 't4']) if (E.info.scrollHeight > E.info.clientHeight + 1) E.info.classList.add(k);
    /* still too much: whole sentences go, the last first (what stands first cannot wait), so that no line is ever cut in half */ if (!sl && E.info.classList.contains('t4')) for (const d = [...E.info.querySelectorAll('.ln')]; d.length > 1 && E.info.scrollHeight > E.info.clientHeight + 1; ) (d.pop().remove(), (E.info._h = null));
    if (sl && E.info.scrollHeight > E.info.clientHeight + 1)
      E.info.classList.add('over'); /* what does not fit rises over the near edge of the board while it is asked for */
    if (sl && F?.geo && E.info.classList.contains('over') && A.mode !== 'wide') {
      const u = sl.id && byId(sl.id),
        o = E.cv.getBoundingClientRect(),
        r = E.info.getBoundingClientRect(),
        far = E.fld.getBoundingClientRect().top + r.height,
        hid = ([y, c, z = 1], w) => {
          const p = F.at(y, c),
            a = p.y + o.top - p.s * (0.6 + 0.9 * z),
            b = p.y + o.top + p.s * 0.45;
          return [w * Math.max(0, b - Math.max(a, r.top)), w * Math.max(0, Math.min(b, far) - a)];
        },
        L = [hid([S.me.y, S.me.c], 1), hid(u ? [u.y + u.s - 1, u.c, u.s] : sl.y != null ? [sl.y, sl.c, 0.2] : [S.me.y, S.me.c], 2)];
      if (L[0][0] + L[1][0] > L[0][1] + L[1][1] + 8) E.info.classList.add('hi');
    }
  }
  // ---------- what you could do, kind by kind, always in the same order. A kind does not say how it would end: a cold player with "lose 0" on a button stopped thinking and looked for it.
  // Touch a kind and every way of doing it says so for itself: each square you could walk to, each card of that kind, what End turn would then cost. All of them, none of them marked ----------
  const KIND = { hit: 'Hit', hold: 'Guard', move: 'Move', shove: 'Shove', hand: 'Order' },
    uShow = k => typeof FIRST === 'undefined' || FIRST.offers(C)[k],
    kindsOf = c =>
      [
        c.v || c.by || c.fool || (c.fx && c.ty !== 'guard') ? 'hit' : c.guard ? 'hold' : '',
        c.push || c.pull || c.lure ? 'shove' : '',
        c.aim === 'step' || c.blink || c.swap ? 'move' : ''
      ].filter(Boolean);
  const after1 = N =>
    N.over === 'lost'
      ? { dead: 1, me: S.me.hp }
      : N.over || N.quiet
        ? { won: 1, me: Math.max(0, S.me.hp - N.me.hp) }
        : (a => ({ me: Math.max(0, S.me.hp - N.me.hp + a.me - (a.gain || 0)), dead: a.dead, won: a.won }))(ahead_(N));
  function options() {
    // how many ways there are of each kind, the least they ask, and why there are none
    const o = {},
      no = {};
    const put = (k, n) => {
      const q = (o[k] ??= { n: 0, cost: 9 });
      q.n++;
      q.cost = Math.min(q.cost, n);
    };
    S.hand.forEach((h_, i) => {
      const K = kindsOf(FT.card(S, h_)),
        L = FT.aims(S, i);
      for (const k of K) L.length ? put(k, FT.cost(S, h_)) : (no[k] ??= why(i)?.[0]);
    });
    const T = Object.values(FT.steps(S));
    /* your own feet: the cost is what the rules ask for the nearest square, whatever a card that moves you would cost */ if (T.length) o.move = { n: T.length, cost: Math.min(...T.map(p => p.cost)), sq: 1, free: T.filter(p => !p.cost).length, more: T.some(p => p.cost > T[0].cost || p.cost < T[0].cost) };
    const P = S.pals.filter(p => p.hp > 0 && !p.thing);
    if (P.length) {
      if (P.some(p => FT.orderOk(S, p))) o.hand = { n: P.length, cost: 0 };
      else no.hand = S.order ? 'Given' : 'Not now';
    }
    return { o, no, pal: P.length > 0 };
  }
  // the ways of one kind, each with what it would cost. A card that can be aimed says the least and the most
  function ways(k) {
    const w = { card: new Map() };
    if (k === 'move') {
      S.hand.forEach((h_, i) => {
        if (kindsOf(FT.card(S, h_)).includes(k) && FT.aims(S, i).length) w.card.set(h_.u, 'moves you');
      });
      return w;
    }
    if (k !== 'hand')
      S.hand.forEach((h_, i) => {
        if (!kindsOf(FT.card(S, h_)).includes(k)) return;
        const L = FT.aims(S, i),
          seen = new Set(),
          R = [];
        for (const a of L) {
          const id = a.self ? 's' : a.dir ? 'd' + a.dir : a.id || a.y + '.' + a.c;
          if (seen.has(id) || R.length > 20 || (!a.self && k !== 'move' && !a.cells.some(p => FT.at(S, ...p)?.side === 'foe'))) continue;
          seen.add(id);
          const N = FT.copy(S);
          if (FT.play(N, i, a) !== false) R.push(after1(N));
        }
        if (R.length) {
          const v = R.map(x => (x.dead ? 1e6 : x.me)),
            a = Math.min(...v),
            b = Math.max(...v),
            t = x => (x >= 1e6 ? 'you fall' : x);
          w.card.set(h_.u, a === b ? (a >= 1e6 ? 'you fall' : `then lose ${a}`) : `then lose ${t(a)} to ${b >= 1e6 ? 'all' : b}`);
        }
      });
    return w;
  }
  const optNow = () => (S.quiet ? null : A.ops && A.ops.S === S && A.ops.n === C.n ? A.ops : (A.ops = { S, n: C.n, ...options() })),
    kindOn = () => (A.kind && A.kindN === C.n && !S.quiet ? A.kind : '');
  function optRow() {
    if (S.quiet || C.ask) return '';
    const O = optNow(),
      on = kindOn(),
      Q = Object.keys(KIND).filter(k => uShow(k) && (k !== 'hand' || O.pal));
    const lv = AIMS.canLeave(S) ? `<button class="bare g-b g-op g-lv" data-g="aimgo"><b>Leave</b><small>${S.aim.n} crates</small></button>` : ''; // the wreck has given enough: going is one of the things you can do
    return Q.length || lv
      ? `<div class="g-opts">${Q.map(k => {
          const x = O.o[k];
          return `<button class="bare g-b g-op${on === k ? ' on' : ''}" data-g="opt" data-v="${k}" aria-pressed="${on === k}"${x ? '' : ' disabled'}><b>${KIND[k]}${x && !(x.sq && !x.cost) ? `<i>${x.cost ? x.cost + (x.more ? '+' : '') : 'free'}</i>` : ''}</b><small>${x ? (x.sq ? (x.free ? (x.free < x.n ? `${x.free} of ${x.n} free` : `${x.n} free`) : `${x.n} ${pl(x.n, 'square')}`) : k === 'hand' ? 'once a turn' : `${x.n} ${pl(x.n, 'card')}`) : O.no[k] || (k === 'move' ? 'No step left' : 'No card')}</small></button>`;
        }).join('')}${lv}</div>`
      : '';
  }
  function pressOpt(k) {
    if (!optNow()?.o[k]) return;
    const on = kindOn() === k;
    A.pre = A.hov = A.sure = null;
    A.sel = null;
    A.kind = on ? null : k;
    A.kindN = C.n;
    A.ways = on ? null : ways(k);
    if (!on && k === 'hand') {
      const p = S.pals.find(p => p.hp > 0 && !p.thing && FT.orderOk(S, p));
      if (p) A.sel = { t: 'pal', id: p.id };
    }
    say('ui');
    hap('tap');
    paint();
    hand();
  }
  // why a card is dark: a word for the card, a sentence for under the board
  const why = i => {
    if (FT.aims(S, i).length) return null;
    const k = S.hand[i],
      c = FT.card(S, k),
      n = FT.cost(S, k),
      up = FT.awake(S).length;
    if (k.hid && n > S.breath) return [`Needs ${n}`, `Needs ${n} breath, or somebody in reach with his back to you.`];
    if (n > S.breath) return [`Needs ${n}`, `Needs ${n} breath. You have ${S.breath}.`];
    if (FT.has(S, 'd_once') && S.used.includes(c.id)) return ['Once a turn', 'On this map you cannot play the same card twice in a turn.'];
    if (S.quiet) return ['', S.foes.some(e => e.hp > 0 && e.slp) && (c.v || c.by || c.fx) && !c.fool && !c.empty && c.aim !== 'step' ? nearT(c) || 'Nobody in reach.' : 'Nobody is awake. It is for a fight.'];
    if (c.redraw) return ['No other card', 'There is no other card in your hand to put back.'];
    if (FT.whyNot(S, i)) return ['Next turn', FT.whyNot(S, i)];
    if (c.aim === 'pal') return S.K.cls === 'binder' ? ['Raise one first', 'None of your dead is standing. Raise one first.'] : ['None of yours', 'Nobody of yours is standing.'];
    if (c.aim === 'step') return ['No way there', 'There is no free square to come to.'];
    if (c.raise && S.raised) {
      const L = [...S.graves.map(g => [Math.floor(g / S.w.w), g % S.w.w]), ...(S.w.hatch || [])];
      if (!L.length) return ['No one fell', 'Nobody has fallen here yet.'];
      return L.some(q => FT.gap(S.me, { y: q[0], c: q[1], s: 1 }) <= c.rng) ? ['Stood on', 'Somebody stands where the dead would get up. Move them off it.'] : ['Too far', S.w.hatch?.length ? 'Nobody has fallen within reach, and no hatch is.' : 'Nobody has fallen within reach.'];
    }
    if (c.empty) return ['No room', 'There is no free square for it.'];
    if (!up) return ['No one awake', 'Nobody is awake.'];
    const near = FT.awake(S).filter(e => FT.gap(e, S.me) <= (c.aim === 'near' ? 1 : c.rng || 0));
    if (c.pot && !FT.awake(S).some(e => e.st.poison)) return ['No Poison', 'Nobody has Poison.'];
    if (c.need && !near.some(e => e.st[c.need])) return FT.awake(S).some(e => e.st[c.need]) ? ['Too far', `Whoever has ${WORDS[c.need].n} is out of reach.`] : [`No ${WORDS[c.need].n}`, `Nobody has ${WORDS[c.need].n}.`];
    if (c.blink && near.length) return ['No room behind', near.length > 1 ? 'No free square behind anybody in reach.' : `There is no free square behind ${named(near[0]) ? '' : 'the '}${nm(near[0])}.`];
    return c.aim === 'dir' ? ['No one in line', 'Nobody stands in line with you.'] : ['Too far', nearT(c) || 'Nobody in reach from here.'];
  };
  // how far off the nearest of them is, and how far the card goes
  const nearT = c => {
      const e = S.foes.filter(e => e.hp > 0 && !e.prop && (S.quiet || !e.slp) && FT.on(S, e.y, e.c)).sort((a, b) => FT.gap(a, S.me) - FT.gap(b, S.me))[0],
        R = c.aim === 'near' || c.aim === 'self' ? 1 : c.aim === 'dir' ? c.len || 1 : (c.rng || 1) + (c.area === 'spot' ? c.rad || 0 : 0),
        g = e && FT.gap(e, S.me),
        sq = n => `${n} ${pl(n, 'square')}`;
      if (!e) return '';
      const who = `${named(e) ? '' : 'the '}${nm(e)}`;
      return g > R ? `Nobody in reach. The nearest, ${who}, is ${sq(g)} away, and this reaches ${R}.` : c.aim === 'dir' ? `Nobody in line with you. The nearest, ${who}, is ${sq(g)} away.` : '';
    },
    // a card that is there to hit, with squares to aim at and nobody on any of them
    reachT = i => {
      const c = FT.card(S, S.hand[i]);
      return (c.v || c.by || c.fx || c.push || c.pull) && c.aim !== 'pal' && c.aim !== 'step' && !c.empty && !FT.aims(S, i).some(a => a.cells.some(p => FT.at(S, ...p)?.side === 'foe')) ? nearT(c) || 'Nobody in reach.' : '';
    };
  // where what you will lose comes from, blow by blow, as the rules played it
  const dueT = () => {
    const P = now_(),
      L = (P?.hits || []).filter(h => h.id === 'me' && h.d > 0);
    if (!L.length) return '';
    const g = L.reduce((a, h) => a + h.g, 0),
      nm_ = h => {
        const e = byId(h.by);
        return e?.prop ? GROUND[e.k].n : WORDS[h.by] ? WORDS[h.by].n : h.by === 'debt' ? 'The slate' : h.by === 'lid' ? 'Under the hatch' : h.by === 'din' ? DIN.who.replace(/^t/, 'T') : e ? (h.burst ? `${nm(e)} bursting` : nm(e)) : 'A blow';
      };
    return `<p class="due">${L.slice(0, 6)
      .map(h => `${nm_(h)} <b>${h.d}</b>`)
      .join(', ')}${L.length > 6 ? ' and more' : ''}.${g ? `<span class="gd"> Guard takes ${g}${g > S.me.g ? ` (${S.me.g} now, ${g - S.me.g} more at End turn)` : ''}.${!P.me && !P.dead && S.me.g && !FT.has(S, 'carry') && !S.carry && !FT.has(S, 'keep') ? ' It holds on this square only.' : ''}</span>` : ''}</p>`;
  };
  // the largest thing in them that is said nowhere else under the board: the bells and who stands across have a line of their own
  const extraT = P => {
    const q = madeS(onMe(P));
return q && !['din', 'pinch'].includes(q[0]) ? `<b class="wrn">${q[1]} of what hits you comes from ${FROM[q[0]]}${q[0] === 'corner' ? ' hitting harder' : ''}.</b> ` : '';
  };
  const swapAt = p => !S.quiet && !p.thing && p.hp > 0 && FT.steps(S)[FT.key(S, p.y, p.c)];
  // who is on his way, as the rules count them (FT.due): who comes now, who is held down, who has to wait for room, and who comes after
  const I_waves = () => {
    const D = FT.due(S),
      none = !FT.awake(S).length,
      o = [];
    if (D.now) o.push(`${none ? 'The rest come now: ' : ''}${D.now} more ${none ? '' : D.now > 1 ? 'arrive ' : 'arrives '}when you end the turn.`);
    if (D.held) o.push(`${D.held} held down.`);
    if (D.wait > 0 && !D.now) o.push(`${D.wait} more ${D.wait > 1 ? 'wait' : 'waits'} until there is room.`);
    if (!D.now && D.next) o.push(`${D.next.n} more ${D.next.n > 1 ? 'arrive' : 'arrives'} in ${D.next.in} turns.`);
    return o.join(' ');
  };
  // ---------- life, breath and the buttons ----------
  // the Din, on the button that ends the turn: how loud it is, and how loud it would be after what you hold (hollow, it would be added; struck out, it would fade)
  const dinT = () => {
    if (!S || !FT.loud(S) || S.over) return '';
    const f = FT.dinFull(S),
      n = A.busy && F?.dinN != null ? F.dinN : S.din || 0,
      up = A.busy && F?.g ? F.ls?.m === 'lie' : !!S.rise, // while it is played out: as the board shows it
      q = A.busy || S.quiet ? null : selI() >= 0 ? A.pre?.N : null,
      to = up ? 0 : q ? q.din || 0 : n,
      end = A.busy || S.quiet || q || up ? null : now_()?.N.din;
    // a bell that has just been rung swings once
    if (n > (A.din0 ?? n)) A.dinA = { from: A.din0, t: performance.now() };
    A.din0 = n;
    const was = A.dinA && performance.now() - A.dinA.t < 900 ? A.dinA.from : n;
    const call = !up && q?.rise, // what you hold would fill it: it would open there and then
      mid = Math.ceil(f / 2);
    // they hang in two halves with room for the words between them. The more are rung the hotter all of them are: so much harder are you hit
    return `<i class="g-din${up ? ' up' : n >= f - 1 ? ' loud' : ''}${call ? ' call' : ''}" style="--n:${f};--h:${up ? 1 : f > 1 ? (Math.max(0, n - 1) / (f - 1)).toFixed(2) : 0}" data-g="din" role="img" aria-label="${up ? 'The Listener is coming up' : `The Din, ${n} of ${f}`}"><b>${up ? 'It comes' : 'Din'}</b>${Array.from({ length: f }, (_, i) => `<u class="${up ? 'x' : i < n ? (end != null && i >= end ? 'x off' : i >= was ? 'x new' : 'x') : i < to || call ? 'add' : ''}${i === mid ? ' mid' : ''}" style="--i:${i}"></u>`).join('')}</i>`;
  };
  // a wreck gives nothing up unless he stands on it: said on the button that ends the turn, or two turns go by beside it
  const offT = (P, slim, as) => (!as && S.aim?.k === 'strip' && S.ps[0] === 2 && AIMS.look(S, P)?.st === 'off' ? '. Not on the wreck' : '');
  function endText() {
    if (A.busy) return ['', 'Wait', ''];
    if (S.over || C.ask) return ['', '', ''];
    if (S.quiet) return onNext() ? ['', 'All quiet', ''] : S.w.open ? uShr.end(C) : nextWalk() ? ['go', 'Walk on', ''] : ['', 'Nowhere to go', ''];
    if (A.sure?.n === C.n) return ['dead sure', risk(), 'End turn anyway?'];
    const P = now_(),
      as = selI() >= 0 && A.pre || (A.sel?.t === 'sq' && A.I?.path) || ordered() ? 'now: ' : '' /* something else is being looked at: this button still speaks of how things stand */,
      fell = S.pals.filter(p => p.hp > 0 && !p.thing && P.fell.includes(p.id)).map(nm),
      f = fell.length ? `${fell.join(' and ')} ${fell.length > 1 ? 'fall' : 'falls'}` : '';
    /* what you hold would open the Listener: then this button speaks of that */ {
      const q = !S.rise && (selI() >= 0 ? A.pre : A.sel?.t === 'sq' && A.there?.rise ? { N: A.there, then: A.walk } : null);
      if (q?.N?.rise && q.then) return ['', 'End turn', q.then.dead ? 'then: you fall' : (s => `${s ? '' : 'then: '}${mawS(q.then, s)}${q.then.me ? (s ? (q.then.maw?.gone.length + q.then.maw?.hurt.length ? '-' : 'lose ') : 'you lose ') + q.then.me : s ? 'not you' : 'and you lose nothing'}`)(slim_()), q.then.dead || q.then.me ? 'red' : 'ok'];
    }
    if (P.N.away) return ['dead', 'End turn', 'He gets away'];
    if (P.dead) {
      const all = P.hits.filter(x => x.id === 'me').reduce((a, x) => a + x.d - x.g, 0);
      return ['dead', 'End turn', all > S.me.hp ? `You fall, by ${all - S.me.hp}` : 'You fall'];
    }
    if (P.won)
      return [
        P.me > S.me.hp * 0.15 ? '' : 'go',
        'End turn',
        (P.N.over === 'won' && !C.map.practice ? 'Wins the map' : S.w.fixed ? 'Clears the floor' : 'Wins the fight') +
          (P.N.fled > S.fled ? ', the rest leave' : '') +
          (P.me ? `, lose ${P.me}` : P.gain ? `, gain ${P.gain}` : '') +
          (f && P.N.over !== 'won' ? `. ${f}` : ''),
        P.me > S.me.hp * 0.15 || (f && P.N.over !== 'won') ? 'red' : 'ok'
      ];
    const slim = slim_(),
      N = P.N.aim,
      last = S.aim?.k === 'strip' && S.aim.n < S.aim.need && N?.n >= S.aim.need; /* the crate that is enough */
    if (last && !as) return ['', 'End turn', `${slim ? 'Last crate' : 'Last crate: then leave and win, or stay'}${P.me ? `. Lose ${P.me}` : ''}${f ? `. ${f}` : ''}`, P.me || f ? 'red' : 'ok'];
    /* lit only when nothing useful is left: no card, and no step while something would still find you */ const out = !S.hand.some((k, i) => FT.aims(S, i).length) && !(P.me > 0 && Object.keys(FT.steps(S)).length);
    return [out ? 'go' : '', 'End turn', as + (!slim && !as && S.aim && AIMS.ok(S.aim.k) && AIMS.look(S, P)?.st === 'on' ? (S.aim.k === 'hold' ? 'winch turns, ' : 'crate comes up, ') : '') + (P.maw && !as ? mawS(P, slim) : '') + (P.me > 0 ? `${slim && !as && mawS(P, 1) ? '-' : 'lose '}${P.me}${(k => (k.length && !(slim && P.maw) ? `, ${k.map(q => WORDS[q].n).join(' and ')}` : slim || as || f || P.maw ? '' : (q => (q ? `, ${q[1]} from ${FROM[q[0]]}` : ''))(madeS(onMe(P)))))(Object.keys(FT.leaves(P.N, P.N.ev)))}` : as ? 'nothing' : P.maw ? 'not you' : slim ? 'lose nothing' : 'nothing gets through') + offT(P, slim, as) + (f ? `. ${f}` : ''), P.me > 0 || f || offT(P, slim, as) ? 'red' : 'ok'];
  }
  // what ending the turn would cost for good: you, or the one you hired. One of the raised dead does not count
  const risk = () => {
    const P = now_(),
      p = P && S.pals.find(p => p.hp > 0 && !p.thing && !p.dead && P.fell.includes(p.id));
    return !P || P.N.over === 'won' ? '' : P.N.away ? 'He gets away' : P.dead ? 'You fall' : p ? `${nm(p)} falls` : '';
  };
  // the next thing to do while nobody is awake, if it wakes somebody or ends the trip: a button of its own, never where End turn is
  // on an open shore: the furthest square on the way there that wakes nobody. Walked on a copy first: somebody may lie by the way, or further on than can be seen
  const farOn = t => {
      const T = FT.steps(S);
      return OPEN.way(C, t.y, t.c)
        .path.slice(0, 13)
        .reverse()
        .find(q => T[FT.key(S, ...q)] && !Object.keys(FT.wakesAt(S, ...q)).length && !trial(...q).up.length);
    },
    walkOn = R => {
      const t = uShr.dest(R); // only to where he said he is going
      let q,
        did = false;
      for (let g = 0; g < 12 && t && S.quiet && !R.ask && (q = farOn(t)) && R.step(...q); g++) did = true;
      return did;
    };
  const onNext = () => {
      if (!S.quiet || S.over || C.ask) return null;
      if (!S.w.open) return (w => (w?.wake ? { t: 'Wake them', s: w.wake, go: 1 } : null))(nextWalk()); // whom you can see by name, whoever lies further up not yet
      if (A.on?.n === C.n && A.on.C === C) return A.on.v;
      const t = uShr.dest(C),
        none = !t && !OPEN.targets(C, 9).length,
        [, a, b] = uShr.end(C, 1);
      return (A.on = { n: C.n, C, v: none ? { t: a, s: b } : !t || farOn(t) ? null : { t: t.k === 'pack' ? 'Wake them' : 'Go on', s: b } }).v;
    },
    onBtn = () => (w => (w ? `<button class="bare g-b g-do g-on" data-g="on">${w.t}</button><p class="do"><b>${esc_(w.s)}.</b>${w.go ? ' You walk the marked way, and they wake.' : ''}</p>` : ''))(onNext());
  // what you would lose stands in the line along the top: in few words if there is no room for all of them, then instead of the name of the shore, and at the narrowest the count on the pack alone says it
  function fitTop() {
    const u = E.way.querySelector('.g-uns'),
      f = E.f.classList;
    f.remove('g-un1', 'g-un2', 'g-un3');
    if (!u) return;
    for (const k of ['g-un1', 'g-un2', 'g-un3']) {
      const b = E.name.firstElementChild,
        o = E.cmd.querySelector('.g-ord b');
      if (u.offsetWidth <= E.way.clientWidth && !(o?.scrollWidth > o?.clientWidth + 1) && b.scrollWidth <= b.clientWidth + 1 && E.name.scrollWidth <= E.name.clientWidth + 1) return;
      f.add(k);
    }
  }
  function hud() {
    if (!E || !S) return;
    const v = A.busy && F?.hero ? { hp: F.hero.hp, g: F.hero.g } : S.me,
      P = A.busy || S.quiet || S.over ? null : now_(),
      m = S.me.max,
      mb = FT.maxBreath(S),
      [cl, a, b, bc] = endText();
    OL.to = Math.max(0, v.hp / m);
    OL.th = P ? P.me / m : 0;
    uHtml(E.life.children[1], `${Math.max(0, v.hp)}<small>of ${m}</small>`);
    uHtml(E.life.children[2], P?.me ? `-${P.me}` : P?.gain ? `<u>+${P.gain}</u>` : '');
    E.life.setAttribute('aria-label', `Life ${v.hp} of ${m}`);
    E.life.classList.toggle('dead', !!P?.dead);
    OM.to = Math.min(1, S.breath / Math.max(3, mb));
    uHtml(E.breath.children[1], `${S.breath}<small>breath</small>`);
    uHtml(E.breath.children[2], S.breath && !S.quiet && !A.busy && !uSig.more(S) ? `unspent: ${FT.sc(S, 'guard', T10.rest * S.breath)} Guard` : uSig.more(S) && !A.busy ? `<u>one more${uSig.beads(S)}</u>` : '');
    E.breath.setAttribute('aria-label', `Breath ${S.breath}`);
    E.end.className = 'bare g-b g-end ' + cl;
    E.end.disabled = !a || A.busy || a === 'Nowhere to go' || a === 'All quiet';
    uHtml(E.end, `${dinT()}<span>${a}</span>${b ? `<small class="${bc || ''}">${b}</small>` : ''}`);
    E.end.classList.toggle('long', b.length > 22);
    E.undo.disabled = A.busy || !C.canUndo;
    E.fl.disabled = A.busy || S.fl < 1 || !!S.drank || !FT.thirst(S) || !!S.over;
    uHtml(E.fl, `<img src="assets/item/flask_life.webp" alt=""><b>${S.fl}</b>`);
    E.fl.setAttribute('aria-label', `Drink a flask, ${S.fl} left`);
    uHtml(
      E.way,
      S.w.open || S.w.fixed
        ? uShr.marks(C)
        : C.w.packs
            .map((p, i) => `<i class="${p.boss ? 'b ' : ''}${S.ps[i] === 2 && !S.foes.some(e => e.pk === i && e.hp > 0) ? 'x' : S.ps[i] === 2 ? 'on' : ''}"></i>`)
            .join('') +
            (C.map.chart?.kp
              ? `<button class="bare g-pw" data-g="p:pow" data-v="${C.map.chart.kp}" aria-label="${esc_(RULES[C.map.chart.kp].n)}">${uPic('skill/' + RULES[C.map.chart.kp].art, '')}</button>`
              : '')
    );
    const les = !A.busy && !S.quiet && typeof FIRST !== 'undefined' && FIRST.lesson(C);
    E.f.classList.toggle('g-les', !!les);
    uHtml(
      E.name,
      les
        ? `<b>${les.n}</b><span>${les.t}</span>`
        : `<b>${esc_(C.map.n || 'The shore')}</b><span>${S.w.fixed || S.w.open ? uShr.floor(C) : S.quiet ? `Tier ${C.map.tier}${S.aim && AIMS.ok(S.aim.k) && !aimOn() ? `, ${AIMS.INFO[S.aim.k].n.replace(/^./, c => c.toLowerCase())}` : ''}` : `Turn ${S.turn}`}</span>`
    );
    if (!A.busy) A.cmds = S.quiet || S.over ? [] : (S.cmds || []).map(o => ({ ...o }));
    if (!E.cmd.querySelector('.broken') || !A.busy)
      uHtml(
        E.cmd,
        (A.cmds || [])
          .slice(0, 2)
          .map(o => `<button class="bare g-b g-ord${A.sel?.t === 'cmd' && A.sel.id === o.id ? ' on' : ''}${o.then ? ' soon' : ''}" data-g="cmd" data-v="${o.id}" aria-label="${ORDERS[o.k].n}, the captain's order${o.then ? `. Next turn: ${ORDERS[o.then].n}` : ''}">${(u => (u ? `<img class="fc" src="assets/mon/${u.k}.webp" alt="">` : ''))(byId(o.id))}<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${F?.signOf(ORDERS[o.then || o.k].ic) || ''}"/></svg><b>${o.then ? '<i>Next: </i>' : ''}${ORDERS[o.then || o.k].n}</b></button>`)
          .join('')
      );
    const aq = aimOn() && (!S.over || A.busy) ? (A.busy ? A.aq : (A.aq = aimT_(S.quiet ? null : now_()))) : null;
    if (aq && !A.cmds?.length) {
      const n = A.busy ? (A.cnt ?? aq.n) : aq.n,
        I = AIMS.INFO[aq.k];
      uHtml(
        E.cmd,
        `<button class="bare g-b g-ord g-aim s-${aq.st}${A.sel?.t === 'aim' ? ' on' : ''}" data-g="aimq" aria-label="${I.n}: ${aq.k === 'run' ? `${aq.left} turns left` : `${n} of ${aq.of}`}"><img src="assets/prop/${{ hold: 'winch_0', strip: 'crate', run: 'jetty' }[aq.k]}.webp" alt=""><b>${I.n}</b><i class="nn">${{ hold: 'Winch', strip: 'Wreck', run: 'Runner' }[aq.k]}</i>${aq.k === 'run' ? `<em>${aq.left || ''}<small> turn${aq.left === 1 ? '' : 's'}</small></em>` : `<span class="gp${aq.of > 5 ? ' many' : ''}">${Array.from({ length: aq.of }, (_, i) => `<u class="${i < n ? 'x' : i === n && aq.st === 'on' ? 'nx' : ''}"></u>`).join('')}</span>`}</button>`
      );
    }
    E.f.classList.toggle('g-ords', !!A.cmds?.length || !!aq);
    E.eye.hidden = !!S.quiet || !!S.over;
    uHtml(E.eye, EYE[figs() ? 1 : 0]);
    E.eye.setAttribute('aria-label', figs() ? 'The board is detailed. Show less' : 'The board is simple. Show all');
    uHtml(E.spd, `${DBS().spd || 1}x`);
    if (typeof uPack !== 'undefined') uPack.badge(C, E.pack, A.air);
    fitTop();
    uSig.hud(C, A);
  }
  function orbs(now) {
    orbT = requestAnimationFrame(orbs);
    const dt = Math.min(0.05, (now - (A.t || now)) / 1000);
    A.t = now;
    if ((A.k = !A.k)) return;
    OL.draw(dt * 2);
    OM.draw(dt * 2);
  }
  // ---------- the hand. A card keeps its place until the turn ends; one that is played leaves its gap ----------
  function hand(force) {
    if (!E || !S || A.ended) return;
    {
      const o = S.w.open && S.quiet && !A.busy && !A.cards && !S.hand.some((k, i) => FT.aims(S, i).length);
      E.place.hidden = !o;
      E.hand.hidden = !!o;
      if (o) uShr.panel(C, E.place);
    }
    const us = S.hand.map(k => k.u),
      H = E.hand,
      key = S.turns + '.' + S.fights + '.' + S.turn + '.' + S.quiet;
    if (slots.key !== key) {
      slots = us.slice();
      slots.key = key;
    }
    for (let j = 0; j < slots.length; j++) if (slots[j] && !us.includes(slots[j])) slots[j] = 0;
    for (const u of us)
      if (!slots.includes(u)) {
        const g = slots.indexOf(0);
        g < 0 ? slots.push(u) : (slots[g] = u);
      }
    const old = {};
    for (const el of H.children) if (!el.classList.contains('gone')) old[el.dataset.u] = el;
    const r = { w: H.clientWidth, h: H.clientHeight },
      n = slots.length,
      M = A.mode;
    let w, hh, at;
    if (M === 'tall' && r.w < 520) {
      const k = n > 6 ? 4 : 3;
      w = (r.w - 8) / k - 5;
      hh = (r.h - 6) / 2 - 5;
      at = j => [6 + (j % k) * (w + 5), 5 + Math.floor(j / k) * (hh + 6)];
    } else if (M === 'tall') {
      w = Math.min(r.h * 0.72, r.w / Math.max(4, Math.min(n, 5)) - 5, 176);
      hh = Math.min(r.h - 8, w * 1.62);
      const g = Math.min(w + 7, (r.w - w - 4) / Math.max(1, n - 1));
      at = j => [r.w / 2 + (j - (n - 1) / 2) * g - w / 2, (r.h - hh) / 2];
    } else if (M === 'side') {
      w = r.w - 4;
      const k = Math.max(4, n);
      hh = Math.min(136, (r.h - 4) / Math.min(k, 7) - 5);
      const g = Math.min(hh + 6, (r.h - hh - 2) / Math.max(1, n - 1));
      at = j => [2, j * g];
    } else {
      w = Math.min(176, (r.w - 10) / 2);
      const rows = Math.ceil(Math.max(4, n) / 2);
      hh = Math.min(w * 1.34, (r.h - 4) / rows - 8);
      at = j => [r.w / 2 + (j % 2 ? 4 : -w - 4), (r.h - rows * (hh + 8)) / 2 + Math.floor(j / 2) * (hh + 8)];
    }
    // no room for every word: the name, the cost and the figures, and the one you touch opens (sig.js)
    const few = uSig.few(M, n, w, hh);
    if (few && M === 'tall' && r.w >= 520) {
      w = Math.min(w, (r.w - 10) / n - 6);
      at = j => [r.w / 2 + (j - n / 2) * (w + 6) + 3, (r.h - hh) / 2];
    }
    H.classList.toggle('flat', M === 'tall' && r.w < 520);
    H.style.setProperty('--fz', (M === 'side' ? 13.5 : clamp_(w / 11, 12, 15)).toFixed(1) + 'px');
    H.style.setProperty('--w', w + 'px');
    H.style.setProperty('--h', hh + 'px');
    const long = k => A.tight?.get(k.u) === `${w}.${hh}.${FT.text(S, FT.card(S, k))}`,
      all = S.hand.some(long); /* all of them say it in full, or all in short: never the same card two ways in one hand */
    const keepU = uSig.kept(S);
    S.hand.forEach((k, i) => {
      const c = FT.card(S, k),
        cost = uSig.price(S, k, i),
        why_ = uSig.costWhy(S, k, c, cost),
        L = FT.aims(S, i),
        up = A.sel?.t === 'card' && A.sel.u === k.u,
        j = slots.indexOf(k.u),
        [x, y] = at(j);
      let el = old[k.u];
      const born = !el;
      if (born) {
        el = document.createElement('button');
        el.className = 'bare g-card';
        el.dataset.u = k.u;
        el.style.transform = `translate(${r.w / 2}px,${r.h + 60}px) scale(.7)`;
        el.style.opacity = 0;
        H.append(el);
        uSig.born(k.u, el, w, hh);
      }
      delete old[k.u];
      const rigs = (h.rigs?.[k.id] || []).filter(Boolean).length;
      const full = FT.text(S, c),
        tight = few || all,
        open = tight && (up || A.over === k.u) && !drag?.on,
        lines = tight && !open;
      uHtml(
        el,
        `<span class="art" style="background-image:url(assets/skill/${c.art}.webp)"></span><span class="fr"></span><span class="bd"><b class="nm">${c.n}</b>${why_ ? `<em class="wh${cost > c.cost ? ' up' : ''}">${why_[lines || M === 'side' ? 1 : 0]}</em>` : ''}<span class="${lines ? 'fg' : 'tx'}">${lines ? uSig.figures(S, c) : words(full)}</span>${L.length || S.quiet ? '' : `<span class="wy">${why(i)[0]}</span>`}</span><span class="co${cost > c.cost ? ' more' : cost < c.cost ? ' less' : ''}">${cost}</span>${rigs ? `<span class="rg">${'<i></i>'.repeat(rigs)}</span>` : ''}${kindOn() && !A.sel && A.ways?.card.has(k.u) ? `<span class="wy pr">${A.ways.card.get(k.u)}</span>` : ''}${FT.rings(S) && L.length ? `<i class="bl${(S.din || 0) + T10.din.card >= FT.dinFull(S) ? ' last' : ''}" aria-hidden="true"></i>` : ''}${uSig.cuff(k)}${uSig.pin(S, k, keepU.has(k.u))}`
      );
      el.full = `${w}.${hh}.${full}`;
      const O = open ? uSig.open(M, r, x, y, w, hh, k.hid) : null;
      for (const [p, v] of [['--w', O?.w], ['--h', O?.h]]) v ? el.style.setProperty(p, v + 'px') : el.style.removeProperty(p);
      el.classList.toggle('few', lines);
      el.classList.toggle('slim', lines && hh < 54);
      el.classList.toggle('open', open);
      el.classList.toggle('hid', !!k.hid);
      el.classList.toggle('pick', uSig.picking());
      el.classList.toggle('no', !L.length);
      el.classList.toggle('up', up);
      el.classList.toggle('way', !!(kindOn() && !A.sel && A.ways?.card.has(k.u)));
      el.classList.toggle('teach', !up && L.length > 0 && !S.quiet && (A.way ? A.way === k.u : typeof FIRST !== 'undefined' && FIRST.about(C, c.ty)));
      el.classList.toggle('t-' + c.ty, true);
      el.setAttribute('aria-label', `${c.n}, ${cost} breath. ${FT.text(S, c)}${FT.rings(S) && L.length ? ' Rings a bell.' : ''}`);
      el.style.zIndex = open || up ? 30 : j + 1;
      const [dx, dy, s] = O ? [O.x - x, O.y - y, 1] : k.hid && !up ? (M === 'side' ? [-10, 0, 1] : [0, -5, 1]) : up ? (M === 'tall' ? [0, r.w < 520 ? 0 : -Math.min(22, y + 14), 1.04] : [M === 'side' ? -12 : 0, 0, 1.04]) : [0, 0, 1],
        go = () => {
          el.style.transform = `translate(${x + dx}px,${y + dy}px) scale(${s})`;
          el.style.opacity = 1;
        };
      if (born && !calm()) {
        el.getBoundingClientRect();
        el.style.transitionDelay = i * 35 + 'ms';
        go();
        setTimeout(() => {
          el.style.transitionDelay = '';
        }, 400);
      } else if (drag?.on && drag.u === k.u) {
      } else go();
    });
    for (const u in old) gone(old[u], 0);
    fit();
  }
  // words that do not fit are set a little smaller, never below 11.5
  const fit = () => {
    let more = 0;
    for (const el of E.hand.children) {
      const b = el.querySelector('.bd'),
        k = E.hand.style.cssText + el.style.width + el._h;
      if (!b || el.fk === k || el.classList.contains('gone')) continue;
      el.fk = k;
      b.style.fontSize = '';
      b.classList.remove('low');
      // short cards: a figure that has no room is left out whole, never cut
      const T = [...b.querySelectorAll('.fg i')],
        fg = b.querySelector('.fg');
      for (const t of T) t.hidden = false;
      while (T.length > 1 && (b.scrollHeight > b.clientHeight + 1 || fg.scrollHeight > fg.clientHeight + 1)) T.pop().hidden = true;
      const shrink = () => {
        b.style.fontSize = '';
        let z = parseFloat(getComputedStyle(b).fontSize);
        while (b.scrollHeight > b.clientHeight + 1 && z > 11.5) {
          z = Math.max(11.5, z - 0.5);
          b.style.fontSize = z + 'px';
        }
        return b.scrollHeight <= b.clientHeight + 1;
      };
      if (shrink() || el.classList.contains('few')) continue;
      b.classList.add('low');
      if (shrink()) continue;
      if (el.classList.contains('open')) {
        // the one you hold grows until all of it can be read
        const h0 = parseFloat(el.style.getPropertyValue('--h')),
          h1 = Math.min(E.hand.clientHeight - 2, h0 + b.scrollHeight - b.clientHeight + 2),
          m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(el.style.transform);
        el.style.setProperty('--h', h1 + 'px');
        if (m) el.style.transform = `translate(${m[1]}px,${Math.max(1, Math.min(+m[2] - (h1 - h0) / 2, E.hand.clientHeight - h1 - 1))}px) scale(1)`;
      } else more = (A.tight ??= new Map()).set(+el.dataset.u, el.full); // still too long: it says its figures instead
    }
    if (more && !fit.on) {
      fit.on = 1;
      hand();
      fit.on = 0;
    }
  };
  const gone = (el, played) => {
    if (!el || el.classList.contains('gone')) return;
    el.classList.add('gone');
    const r = el.getBoundingClientRect(),
      f = E.fld.getBoundingClientRect();
    el.style.transition = 'transform .26s ease-in,opacity .26s ease-in';
    const m = el.style.transform;
    el.style.transform = played
      ? `translate(${f.left + f.width / 2 - r.width / 2 - E.hand.getBoundingClientRect().left}px,${f.top + f.height * 0.55 - E.hand.getBoundingClientRect().top - r.height / 2}px) scale(.35)`
      : m + ' translateY(70px) scale(.8)';
    el.style.opacity = 0;
    setTimeout(() => el.remove(), calm() ? 0 : 280);
  };
  // ---------- doing it ----------
  // something a place offers: call, travel, walk there, leave with the wreck. f gives false when it could not be done
  function act(f, answer) {
    if (A.busy || S.over || (C.ask && !answer)) return false;
    notes = [];
    if (f(C) === false) {
      say('deny');
      return false;
    }
    S = C.S;
    hap('place');
    after0();
    return true;
  }
  const after0 = () => {
    A.sel = A.hov = A.pre = null;
    drain();
  };
  const after = () => {
    notes = [];
    A.sel = A.hov = A.pre = null;
    uHtml(E.dob, ''); /* a button for what is done already */
    drain();
  };
  function playCard(u, a) {
    const i = cardI(u);
    if (i < 0 || !a) return false;
    const el = E.hand.querySelector(`[data-u="${u}"]`);
    A.was = slots.map((s, j) => s || A.was?.[j] || 0);
    uSig.before(S, FT.card(S, S.hand[i]), el);
    if (!C.play(i, a)) {
      say('deny');
      return false;
    }
    S = C.S;
    say('play');
    hap('pick');
    gone(el, 1);
    A.dry = (s => s && { n: C.n, s })(uSig.after(S));
    after();
    return true;
  }
  function walkTo(y, c) {
    if (!C.step(y, c)) {
      say('deny');
      return false;
    }
    S = C.S;
    after();
    return true;
  }
  function giveOrder(id, o) {
    if (!C.order(id, o)) {
      say('deny');
      return false;
    }
    say('ui');
    after();
    return true;
  }
  function endTurn() {
    if (S.quiet || A.busy || S.over || performance.now() - (A.free || 0) < 260) return false;
    /* a tap meant for Wait does not end the next turn */ const was = S.hand.map(k => k.u),
      P0_ = now_();
    A.held = { hp: S.me.hp, hit: P0_ ? P0_.hits.filter(h => h.id === 'me' && h.g >= h.d).reduce((a, h) => a + h.d, 0) : 0, n: P0_ ? P0_.hits.filter(h => h.id === 'me').length : 0 };
    if (!C.end()) return false;
    S = C.S;
    hap('pick');
    say('turn');
    for (const u of was) if (cardI(u) < 0) gone(E.hand.querySelector(`[data-u="${u}"]`), 0);
    A.turned = 1;
    after();
    return true;
  }
  // the next square up the shore that wakes nobody; if there is none, the nearest that does
  function nextWalk() {
    if (A.nw?.n === C.n && A.nw.C === C) return A.nw.p;
    const near = (a, b) => a.y - b.y || Math.abs(a.c - S.me.c) - Math.abs(b.c - S.me.c),
      T = Object.values(FT.steps(S)),
      wk = p => Object.keys(FT.wakesAt(S, p.y, p.c)).length;
    let p = null;
    for (const q of T.filter(q => q.y < S.me.y && !wk(q))
      .sort(near)
      .slice(0, 14)) {
      const r = trial(q.y, q.c);
      if (!r.up.length) {
        p = q;
        break;
      }
    }
    // where they wake is where the fight begins: of the nearest squares that wake them, the one where they can do him least
    if (!p) {
      let n = 0,
        seen = 0;
      for (const q of T.filter(q => wk(q) || q.y < S.me.y)
        /* straight on before to the side */ .sort((a, b) => a.n - b.n || near(a, b))
        .slice(0, 60)) {
        if (p && (q.n > n + 2 || seen > 7)) break;
        const r = trial(q.y, q.c);
        if (!r.up.length) continue;
        if (r.N.me.y !== q.y || r.N.me.c !== q.c) if (p) continue; // they wake before he gets there
        const lose = r.N.over ? 1e9 : FT.ahead(r.N).me;
        seen++;
        if (p && lose >= p.lose) continue;
        const L = r.up.filter(e => (u => u && FT.on(S, u.y, u.c))(byId(e.id)));
        if (!p) n = q.n;
        p = { ...q, lose, wake: L.length ? uCap(packT(L)) + (coOf(L) ? `, ${L.length} of them` : '') : 'Somebody lies further up, out of sight' };
        if (!lose) break;
      }
    }
    A.nw = { n: C.n, C, p };
    return p;
  }
  // ---------- a word where the finger is ----------
  const MOVING = 'They are still moving',
    midOf = b => {
      const r = b.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };
  let wordT = 0;
  function word(t, at, ok) {
    if (!t || !E) return;
    const o = E.f.getBoundingClientRect(),
      [x, y] = at || A.pt || [o.left + o.width / 2, o.top + o.height / 2],
      w = E.word;
    w.hidden = false;
    w.textContent = t;
    const k = w.offsetWidth / 2 + 6,
      up = y - o.top > 78;
    w.style.left = clamp_(x - o.left, k, o.width - k) + 'px';
    w.style.top = y - o.top + (up ? -58 : 26) + 'px';
    w.classList.remove('in');
    void w.offsetWidth;
    w.classList.add('in');
    A.word = t;
    ok ? say('ui') : say('deny', { v: 0.6 });
    clearTimeout(wordT);
    wordT = setTimeout(() => (w.hidden = true), ok ? 1000 : 1500);
  }
  const cellPt = (y, c) => {
    const r = E.cv.getBoundingClientRect(),
      p = F.at(y, c);
    return A.pt || [p.x + r.left, p.y + r.top];
  };
  // why a button is dark
  const dull = b => {
    const k = b.dataset.g;
    if (A.busy) return MOVING;
    if (k === 'undo') return 'Nothing to undo';
    if (k === 'drink') return S.fl < 1 ? 'None left' : S.drank ? 'Once a turn' : 'Life is full';
    if (k === 'opt') return optNow()?.no[b.dataset.v] || (b.dataset.v === 'move' ? 'No step left' : 'No card');
    return k === 'end' ? (S.quiet ? (onNext() ? 'Nobody is awake' : 'Nowhere to go') : 'Not now') : '';
  };
  // why the card you hold cannot be played at a square
  const noCard = (i, y, c, u) => {
    const k = S.hand[i],
      d = FT.card(S, k),
      m = S.me,
      foe = u?.side === 'foe',
      far = Math.max(Math.abs(y - m.y), Math.abs(c - m.c));
    if (FT.cost(S, k) > S.breath) return k.hid && foe && FT.costOf(S, k, { y, c, id: u.id, cells: FT.cellsOf(u) }) ? `${nm(u)} faces you: it costs ${FT.cost(S, k)}` : 'No breath';
    if (FT.has(S, 'd_once') && S.used.includes(d.id)) return 'Once a turn';
    if (S.quiet && !(d.v || d.by || d.fx)) return 'Nobody is awake';
    if (d.aim === 'self') return FT.aims(S, i).length ? 'Tap yourself' : why(i)?.[0] || 'Not now';
    if (!u && FT.wall(S, y, c)) return 'Rock in the way';
    if (u === m) return 'Not on yourself';
    if (d.aim === 'pal') return u?.pal ? 'Not from here' : 'Nobody of yours';
    if (d.aim === 'step' || d.empty) {
      if (u) return 'Somebody is there';
      if (FT.wet(S, y, c)) return 'Deep water';
      return far > d.rng ? 'Too far' : d.raise ? 'Nobody fell there' : d.aim === 'step' && FT.walks(S, m, 40)[FT.key(S, y, c)] ? 'Too far to walk' : 'No way there';
    }
    if (d.aim === 'far') return far > d.rng ? 'Too far' : 'Nobody there';
    if (d.aim === 'dir') {
      if (y !== m.y && c !== m.c) return 'Not in line';
      for (let n = 1, a = Math.sign(y - m.y), b = Math.sign(c - m.c); n < far; n++) {
        if (FT.wall(S, m.y + a * n, m.c + b * n)) return 'Rock in the way';
        if (d.stop && FT.at(S, m.y + a * n, m.c + b * n)) return 'Somebody is in the way';
      }
      return far > (d.len || 1) ? 'Too far' : 'Nobody there';
    }
    if (!u) return 'Nobody there';
    if (!foe) return 'Not your own';
    if (d.need && !u.st[d.need]) return `No ${WORDS[d.need].n} on it`;
    return FT.gap(u, m) > (d.aim === 'near' ? 1 : d.rng) ? 'Too far' : d.blink ? 'No room behind' : 'Not from here';
  };
  // why you cannot walk to a square
  const noStep = (y, c) =>
    FT.wall(S, y, c)
      ? 'Rock in the way'
      : FT.wet(S, y, c)
        ? 'Deep water'
        : S.quiet || !FT.walks(S, S.me, 40)[FT.key(S, y, c)]
          ? 'No way there'
          : S.breath + S.free < 1
            ? 'No breath'
            : 'Too far';
  // a real finger, mouse or key on a button. One meant for what stood there a moment ago does nothing: hammering End turn ends one turn, and never walks, wakes or ends the next
  function finger(k, b) {
    if ((k === 'end' || k === 'on') && !A.busy && performance.now() - (A.free || 0) < 500) return word(MOVING);
    if (A.busy && !/^(close|leave|menu|speed|pack|fig)$/.test(k)) word(MOVING);
    press(k, b);
  }
  function press(k, b) {
    if (k === 'close') {
      E.ask.hidden = true;
      return;
    }
    if (k === 'leave') {
      leave();
      return;
    }
    if (k === 'fig') {
      DBS().fig = !figs();
      try {
        save();
      } catch (e) {}
      if (!A.busy) {
        paint();
        hud();
      } else hud();
      word(figs() ? 'Detailed' : 'Simple', midOf(E.eye), 1);
      return;
    }
    if (k === 'din') {
      if (A.busy) return;
      A.sel = A.sel?.t === 'din' ? null : { t: 'din' };
      A.hov = null;
      paint();
      hud();
      return;
    }
    if (k === 'menu') return menu();
    if (k === 'pack') return typeof uPack !== 'undefined' && !S.over && uPack.open();
    if (k === 'speed') {
      const d = DBS();
      d.spd = d.spd >= 3 ? 1 : (d.spd || 1) + 1;
      if (F) F.speed = d.spd;
      try {
        save();
      } catch (e) {}
      return hud();
    }
    if (A.busy) {
      F.hurry();
      if (k !== 'end') return;
      return;
    }
    if (!C || S.over) return;
    if (k === 'opt') return pressOpt(b.dataset.v);
    if (k === 'cmd') {
      const o = S.cmds?.find(o => o.id === b.dataset.v);
      if (!o) return;
      A.sel = A.sel?.t === 'cmd' && A.sel.id === o.id ? null : { t: 'cmd', id: o.id, k: o.k };
      A.hov = A.pre = A.kind = null;
      say('ui');
      paint();
      return hand();
    }
    if (k === 'aimq') {
      A.sel = A.sel?.t === 'aim' ? null : { t: 'aim' };
      A.hov = A.pre = A.kind = null;
      say('ui');
      paint();
      return hand();
    }
    if (k === 'shake') return word(FOOT[b.dataset.v].d, midOf(b), 1);
    if (k === 'ways') {
      A.more = A.more === b.dataset.v ? null : b.dataset.v;
      return info();
    }
    if (k === 'aimgo') return act(R => R.act(x => AIMS.leave(x)));
    if (k === 'call') return act(R => OPEN.call(R));
    if (/^p:/.test(k)) return uShr.press(C, k.slice(2), b);
    if (k === 'on' || (k === 'end' && S.quiet)) {
      if (!S.quiet) return;
      if (k === 'end' && onNext()) return word(dull(b || E.end), midOf(E.end));
      if (S.w.open) return k === 'on' || !uShr.dest(C) ? uShr.go(C) : act(walkOn); /* End turn's place walks only as far as wakes nobody */
      const w = nextWalk();
      if (w) walkTo(w.y, w.c);
    } else if (k === 'end') {
      if (risk() && A.sure?.n !== C.n) {
        A.sure = { n: C.n, t: performance.now() };
        if (now_()?.dead) dot('stop');
        say('charge', { v: 0.6, rate: 0.7 });
        hap('tap');
        return hud();
      }
      if (A.sure && performance.now() - A.sure.t < 400) return; /* the second half of a double tap is not an answer */
      endTurn();
    } else if (k === 'undo') {
      if (C.undo()) {
        S = C.S;
        const us = S.hand.map(k => k.u);
        /* a card taken back goes to the gap it left */ if (A.was)
          for (const u of us)
            if (!slots.includes(u)) {
              const j = A.was.indexOf(u);
              if (j >= 0 && !slots[j]) slots[j] = u;
            }
        after();
        F.hurry();
      }
    } else if (k === 'play') {
      const i = selI(),
        L = i >= 0 ? FT.aims(S, i) : [];
      if (L[0]?.self) playCard(A.sel.u, L[0]);
    } else if (k === 'swap') {
      const p = byId(A.sel?.id);
      if (p && swapAt(p)) walkTo(p.y, p.c);
    } else if (k === 'drink') {
      A.sel = A.sel?.t === 'flask' ? null : { t: 'flask' };
      A.hov = A.pre = null;
      say('ui');
      paint();
      hand();
    } else if (k === 'drink2') {
      if (C.drink()) {
        S = C.S;
        after();
      }
    }
  }
  // what leaving costs is said before it is done. It counts as falling: what was picked up is kept, the map is not
  function menu() {
    if (C.P) return uShr.menu(C, E.ask);
    if (C.map.practice) {
      E.ask.innerHTML = `<div class="g-sheet"><h2>Practice</h2><p>Nothing is won here and nothing is lost. Stop whenever you like, and try again with something else.</p><button class="bare g-b g-big go" data-g="close">Go on</button><button class="bare g-b g-big" data-g="leave">Stop practising</button></div>`;
      E.ask.hidden = false;
      return;
    }
    const got = S.got.length;
    E.ask.innerHTML = `<div class="g-sheet"><h2>${esc_(C.map.n || 'This map')}</h2><p>${S.aim ? AIMS.INFO[S.aim.k].d + '</p><p>' : ''}Leave now and the map is lost, the same as falling. You keep ${got ? `the ${got} ${pl(got, 'thing')} you picked up` : 'whatever you picked up'}, and get less than half of its salt and experience.</p><button class="bare g-b g-big go" data-g="close">Go on</button><button class="bare g-b g-big" data-g="leave">Leave the map</button></div>`;
    E.ask.hidden = false;
  }
  // how many things Back would let go of first: a place each in the browser's history (front.js: depth)
  const held = () => (E && !E.f.hidden && C && !A.ended ? (E.ask.hidden ? 0 : 1) + (!A.busy && (A.sel || kindOn() || A.sure?.n === C.n) ? 1 : 0) : 0);
  // Back on the phone, one thing at a time: the question goes, then what you hold or have half chosen. False: there is nothing to let go of (front.js)
  function back() {
    if (!E || E.f.hidden || !C || A.ended) return false;
    if (!E.ask.hidden) {
      E.ask.hidden = true;
      return true;
    }
    if (A.busy || !(A.sel || kindOn() || A.sure?.n === C.n)) return false;
    drag = null;
    A.sel = A.hov = A.pre = A.kind = A.sure = null;
    say('ui');
    paint();
    hand();
    return true;
  }
  function leave() {
    E.ask.hidden = true;
    if (!C || A.ended) return;
    hushDot();
    C.map.left = 1;
    C.S.over = 'lost';
    over(0);
  }
  function over(ms = 700) {
    if (A.ended) return;
    A.ended = true;
    clearTimeout(endT);
    endT = setTimeout(() => {
      cancelAnimationFrame(orbT);
      orbT = 0;
      F.stop();
      if (typeof finish === 'function') finish(C);
    }, ms);
  }
  // ---------- the finger ----------
  const cellAt = (x, y) => {
    const r = E.cv.getBoundingClientRect();
    return F.pickAt(x - r.left, y - r.top);
  };
  function touch(x, y) {
    if (!C || A.ended) return;
    if (gid('kwt') && !gid('kwt').hidden) return uUnkw(); /* a word that was being read is put away first */
    A.pt = [x, y];
    touch_(x, y);
    A.pt = null;
  }
  function touch_(x, y) {
    if (A.busy) {
      F.hurry();
      return later(x, y);
    }
    if (S.over) return;
    const p = cellAt(x, y);
    if (!p) {
      if (selI() >= 0) return word('Nothing there');
      if (A.sel) {
        A.sel = A.hov = null;
        paint();
        hand();
      }
      return;
    }
    tap(...p);
  }
  // a tap while they are still moving: what it was on, as it was seen, and the card that was touched just before it
  function later(x, y, n = 1) {
    const p = cellAt(x, y),
      v = p && [...F.V.values()].find(v => !v.dead && !v.leave && p[0] >= v.y && p[0] < v.y + v.h && p[1] >= v.c && p[1] < v.c + v.w),
      L = A.late,
      u = L?.u || 0;
    if (S.over || C.ask) return;
    if (!p || (!v && !u)) return word(MOVING);
    const again = L?.at && (v ? L.id === v.id : !L.id && L.at[0] === p[0] && L.at[1] === p[1]);
    A.late = { u, at: p, id: v?.id || '', n: again ? L.n + n : n, pt: [x, y] };
  }
  // the board is free: the last tap is done if it still means what it meant
  function flush() {
    const L = A.late;
    A.late = null;
    if (!L || A.busy || A.ended || S.over || C.ask) return;
    A.pt = L.pt;
    A.shut = 0;
    if (L.u && cardI(L.u) < 0) word('That card is gone');
    else {
      if (L.u && selI() < 0) tapCard(L.u);
      if (L.at) {
        const t = L.id && byId(L.id),
          [y, c] = t && !FT.cellsOf(t).some(p => p[0] === L.at[0] && p[1] === L.at[1]) ? [t.y, t.c] : L.at;
        if (L.id && (!t || t.hp <= 0)) word('Already gone');
        else {
          tap(y, c);
          if (L.n > 1 && L.u && !A.busy && A.hov && A.sel?.u === L.u) tap(y, c);
        }
      }
    }
    A.pt = null;
  }
  function tap(y, c) {
    if (A.busy || S.over) return;
    A.sure = null;
    const u = FT.at(S, y, c),
      i = selI();
    if (i < 0 && performance.now() - (A.shut || 0) < 320) return word(MOVING, cellPt(y, c)); /* a tap meant for somebody who has just died is not a walk */
    if (i >= 0) {
      const L = FT.aims(S, i);
      if (L[0]?.self) {
        if (u === S.me) return playCard(A.sel.u, L[0]);
      } else {
        const a = FT.aimAt(S, i, y, c);
        if (a) {
          if (A.hov && !A.soft && same(a, FT.aimAt(S, i, ...A.hov))) return playCard(A.sel.u, a);
          A.hov = [y, c];
          A.soft = 0;
          say('ui');
          hap('tap');
          return paint();
        }
      }
      if (A.hov && !A.soft && !u && !S.quiet && !L[0]?.self && FT.steps(S)[FT.key(S, y, c)]) {
        /* its blow has been looked at, and this square is out of its reach: a walk is meant */ A.sel = { t: 'sq', y, c };
        A.hov = A.pre = null;
        word('Card put back', cellPt(y, c));
        say('ui');
        paint();
        return hand();
      }
      return word(noCard(i, y, c, u), cellPt(y, c)); /* the card stays in your hand, and chosen */
    }
    if (A.sel?.t === 'pal' && !S.quiet && !S.order) {
      const p = byId(A.sel.id),
        o = p && p !== u && orderAt(p, y, c);
      if (!o && !u && FT.orderOk(S, p)) return word(FT.wall(S, y, c) ? 'Rock in the way' : FT.wet(S, y, c) ? 'Deep water' : FT.walks(S, p, 40)[FT.key(S, y, c)] ? 'Too far' : 'No way there', cellPt(y, c));
      if (o) {
        if (A.hov && !A.soft && JSON.stringify(orderAt(p, ...A.hov)) === JSON.stringify(o)) return giveOrder(p.id, o);
        A.hov = [y, c];
        A.soft = 0;
        say('ui');
        return paint();
      }
    }
    if (A.sel?.t === 'pal' && u?.side === 'foe') {
      /* he is picked up, and what you touch cannot be his order: why not */ const p = byId(A.sel.id);
      if (p && !p.thing) word(S.quiet ? 'No orders before a fight' : S.order ? 'One order a turn: it is given' : u.slp ? 'Asleep: he leaves it alone' : 'Not him', cellPt(y, c));
    }
    const was = A.sel;
    A.hov = null;
    A.pre = null;
    if (u) {
      const t = u === S.me ? 'me' : u.side === 'us' ? 'pal' : 'foe';
      A.sel = was?.t === t && (t === 'me' || was.id === u.id) ? null : { t, id: u.id };
    } else if (was?.t === 'sq' && was.y === y && was.c === c) {
      if (FT.steps(S)[FT.key(S, y, c)]) return walkTo(y, c);
      word(noStep(y, c), cellPt(y, c));
    } else {
      A.sel = { t: 'sq', y, c };
      if (!FT.steps(S)[FT.key(S, y, c)]) word(noStep(y, c), cellPt(y, c));
    }
    say('ui');
    paint();
    hand();
  }
  // a mouse shows by hovering; the first click then still only shows
  function hover(x, y) {
    if (A.busy || !C || S.over || (selI() < 0 && A.sel?.t !== 'pal')) return;
    if (A.hov && !A.soft) return;
    const p = cellAt(x, y),
      k = p && p.join();
    if (k === A.hk) return;
    A.hk = k;
    const i = selI(),
      ok = p && (i >= 0 ? FT.aimAt(S, i, ...p) : orderAt(byId(A.sel.id), ...p));
    A.hov = ok ? p : null;
    A.soft = ok ? 1 : 0;
    paint();
  }
  function tapCard(u) {
    if (A.busy) {
      F.hurry();
      if (!S.over) A.late = A.late?.u === u && !A.late.at ? null : { u, pt: A.pt };
      return;
    }
    const i = cardI(u);
    if (i < 0 || S.over || uSig.pick(u)) return;
    A.sure = null;
    if (A.sel?.t === 'card' && A.sel.u === u) {
      A.sel = A.hov = A.pre = null;
    } else {
      A.sel = { t: 'card', u };
      A.hov = A.pre = null;
      A.hk = '';
      say('card');
      hap('tap');
    }
    paint();
    hand();
  }
  const grab = e => {
    const k = e.target.closest('.kp'),
      el = e.target.closest('.g-card');
    if (!el || !C || e.button > 0) return;
    if (k) {
      e.preventDefault();
      if (A.busy) return word(MOVING, [e.clientX, e.clientY]);
      C.keep(+k.dataset.k);
      say('ui');
      hand();
      hud();
      uSig.pinned(S, +k.dataset.k, el);
      drag = null;
      return;
    }
    drag = { u: +el.dataset.u, el, x: e.clientX, y: e.clientY, id: e.pointerId, on: 0 };
  };
  const pull = e => {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.hypot(dx, dy) < 12 || A.busy || cardI(d.u) < 0) return;
      d.on = 1;
      d.m = d.el.style.transform;
      A.sel = { t: 'card', u: d.u };
      A.hov = null;
      paint();
      hand();
      d.el.classList.add('drag');
    }
    const H = E.hand.getBoundingClientRect(),
      r = d.el.offsetWidth,
      p = cellAt(e.clientX, e.clientY),
      i = selI(),
      a = p && i >= 0 && FT.aimAt(S, i, ...p);
    uSig.drag(e, 1);
    d.el.style.transform = `translate(${e.clientX - H.left - r / 2}px,${e.clientY - H.top + 26}px) scale(.62)`;
    const k = a ? p.join() : '';
    if (k !== d.k) {
      d.k = k;
      A.hov = a ? p : null;
      paint();
    }
  };
  const drop = e => {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    drag = null;
    d.el.classList.remove('drag');
    if (!d.on) {
      if (e.type !== 'pointerup') return;
      A.pt = [e.clientX, e.clientY];
      tapCard(d.u);
      if (A.busy && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 30 && A.late?.u === d.u) later(e.clientX, e.clientY, 2); /* dragged while they were still moving */
      A.pt = null;
      return;
    }
    if (uSig.drop(d.u, e)) return;
    const i = selI(),
      L = i >= 0 ? FT.aims(S, i) : [],
      p = cellAt(e.clientX, e.clientY),
      a = e.type === 'pointerup' && p && (L[0]?.self ? L[0] : FT.aimAt(S, i, ...p));
    if (a) return playCard(d.u, a);
    A.hov = null;
    if (p && i >= 0 && e.type === 'pointerup') word(L[0]?.self ? 'Tap yourself' : noCard(i, ...p, FT.at(S, ...p)), [e.clientX, e.clientY]);
    else A.sel = null; /* let go off the board: put back */
    paint();
    hand();
  };
  const keys = e => {
    if (!E || E.f.hidden || !C || A.ended || e.ctrlKey || e.metaKey) return;
    if (typeof uPack !== 'undefined' && (uPack.up() || uPrize.up())) return;
    if (e.key === 'Escape') {
      if (back()) e.preventDefault();
      return;
    }
    if (!E.ask.hidden) return;
    if (e.key >= '1' && e.key <= '9') {
      const u = slots[+e.key - 1];
      if (u) tapCard(u);
    } else if (/^[eEwWuUpPvV]$/.test(e.key) && !e.repeat) {
      const k = { e: 'end', w: 'on', u: 'undo', p: 'pack', v: 'fig' }[e.key.toLowerCase()],
        b = E.f.querySelector(`[data-g="${k}"]`);
      if (!b || b.hidden) return;
      A.pt = midOf(b);
      b.disabled ? word(dull(b)) : finger(k, b);
      A.pt = null;
    }
  };
  // ---------- played out: put everything right and let the finger back in ----------
  // Dot, over the rope: her lines are in voice.js, each with its moment. She is heard, and what she says is written where her tips are. Without sound it is only written, at the same measure: once a map, never two close together
  const dot = id => {
    const q = typeof DOT_LINES !== 'undefined' && DOT_LINES[id],
      G = typeof GUIDE !== 'undefined' && h ? GUIDE : null;
    if (!q || typeof dotSays !== 'function') return false;
    const on = typeof SND === 'undefined' || SND,
      D = A.dot || (A.dot = { said: {}, t: -1e9 }),
      T = performance.now();
    if (on ? !dotSays(id) : D.said[id] || (T - D.t < 18000 && !q.p)) return false;
    D.said[id] = 1;
    D.t = T;
    if (G && !G.st().off && !E.f.hidden) G.dot(q.t, 2400 + q.t.length * 48, 1);
    return true;
  };
  // said once in a character's life
  const once_ = (k, was) => {
    if (typeof GUIDE === 'undefined' || !h) return false;
    const d = GUIDE.st().d;
    if (d['dot_' + k]) return false;
    d['dot_' + k] = 1;
    return !was;
  };
  const hushDot = () => {
    if (typeof dotSays === 'function') dotSays.hush();
  };
  const bossV = cue => {
    if (typeof bossVoice === 'function') bossVoice(C.map.boss, cue);
  };
  // the moments that are events: what Dot says, and a boss's own instrument
  function spoken(e) {
    const v = e.id && F.V.get(e.id);
    if (e.t === 'rush') {
      if (typeof scoreLift === 'function') scoreLift();
      hap('good');
      dot('rush');
    } else if (e.t === 'soul') dot({ wait: 'soul', safe: 'saved', lost: 'drowned' }[e.st]);
    else if (e.t === 'wake') {
      if (once_('wake', h.st?.maps > 0)) dot('wake');
      if (e.boss) {
        bossV('wake');
        const R = C;
        setTimeout(() => C === R && !A.ended && !S.over && dot(typeof FIRST !== 'undefined' ? FIRST.bossLine(C) : 'boss'), 2600);
      }
    } else if (e.t === 'wind' && v?.boss) bossV('wind');
    else if (e.t === 'loot' && e.what?.k === 'item' && e.what.it?.r === 3) dot('named');
    else if (e.t === 'die' && v?.boss) {
      if (once_('first', h.st?.maps > 6)) dot('first');
      else dot('down');
    } else if ((e.t === 'hit' || e.t === 'tick') && v) {
      if (v.boss && v.hp > 0 && v.hp < v.max / 2 && !A.half) {
        A.half = 1;
        bossV('half');
        dot('half');
      }
      if (v.me && e.t === 'hit' && e.d > 0 && e.g >= e.d && e.d >= v.max / 3) dot('held');
    }
  }
  // what the score follows, after every act and every turn
  function moods(P) {
    if (typeof mood !== 'function') return;
    const up = !S.quiet && !S.over;
    mood({ awake: up, danger: !up || !P ? 0 : P.dead ? 1 : clamp_(P.me / Math.max(1, S.me.hp), 0, 1), half: up && FT.awake(S).some(e => e.boss && e.hp < e.max / 2) });
  }
  // what the ear is told once a turn has been played: how near it is, that Guard took all of it, and that this turn would be the last
  function heard() {
    const P = S.quiet || S.over ? null : now_();
    moods(P);
    const low = S.me.hp < S.me.max / 3;
    if (low && !A.low && !S.quiet) dot('low');
    A.low = low;
    if (A.turned && !S.quiet && S.waves.some(w => w.L && w.t <= S.turn + 1)) dot('wave');
    const up = FT.awake(S),
      b = up.find(e => e.boss);
    try {
      intensity(S.quiet ? 0.1 : 0.15 + up.length * 0.05 + (1 - S.me.hp / S.me.max) * 0.35 + (b ? 0.15 + 0.25 * (1 - b.hp / b.max) : 0) + (P?.dead ? 0.2 : 0));
    } catch (e) {}
    const w = A.held;
    A.held = null;
    if (A.turned && w && w.hit > 0 && S.me.hp >= w.hp && !S.over) {
      say('ward', { v: 1.1 });
      say('a_chime', { v: 0.9, w: 0.12 });
      hap('good');
    }
    if (A.turned && P?.dead) say('charge', { v: 0.8, rate: 0.7 });
    if (A.turned && S.aim?.deep?.includes('drift') && !S.quiet) say('tide_down', { v: 0.5 });
    if (A.turned && S.me.hp < S.me.max * 0.25 && (w?.hp ?? 0) >= S.me.max * 0.25) say('a_bell', { v: 0.9, rate: 0.6 });
  }
  // something worth stopping for: held up over the screen until it is taken, then it goes into the pack (prize.js)
  function given(e, off) {
    const w = e.what,
      R = C;
    w.sh = 1; /* seen here, so the end of the map does not hold it up a second time */
    uPrize.show(uPrize.item(w.it), {
      to: () => E.pack,
      done: () => {
        if (C !== R) return;
        off();
        landed();
      }
    });
  }
  // the pack answers whenever something goes into it, more for what is better than his own. e: what came flying (6_take.js), told beside the pack
  const landed = e => {
    if (typeof uPack === 'undefined' || !C) return;
    if (e && !e.pack) return; /* salt goes to him */
    A.air = Math.max(0, A.air - 1);
    uPack.badge(C, E.pack, A.air);
    E.pack.classList.remove('hit1', 'hit2');
    void E.pack.offsetWidth;
    E.pack.classList.add(e && !e.up ? 'hit1' : 'hit2');
    if (e && !e.quiet) uPack.tell(e, E);
  };
  // where the pack is, for whatever flies to it: in the measure of the picture
  const sack = () => {
    const r = E.pack.getBoundingClientRect(),
      o = E.cv.getBoundingClientRect();
    return r.width ? { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top } : null;
  };
  function onEv(e) {
    uSig.ev(e);
    try {
      spoken(e);
    } catch (x) {
      console.error(x);
    }
    if (e.t === 'rest') {
      A.busy = false;
      if (A.turned || A.lull) A.free = performance.now();
      A.sure = null;
      if (A.fell) {
        A.shut = performance.now();
        A.fell = 0;
      }
      E.f.classList.remove('g-busy');
      A.cnt = null;
      S = C.S;
      if (S.over) {
        A.sel = A.hov = A.pre = null;
        uHtml(E.dob, ''); /* nothing more to say yes to */
        hud();
        moods();
        if (S.over === 'lost') dot(h.st?.deaths > 0 ? 'again' : 'fall');
        else if (S.over === 'home') dot('back');
        else if (S.soul?.st === 'safe') dot('stove');
        else dot(S.aim?.k === 'strip' && FT.awake(S).length ? 'leave' : 'clear');
        return over(S.over === 'won' ? 1100 : S.over === 'home' ? 0 : 900);
      }
      if (h.lvl > A.lvl && typeof uPack !== 'undefined') uPack.level(C, A.lvl, E); /* at a landing: told in the slim line, and what it opened at the end of the trip */
      A.lvl = h.lvl;
      A.sel = A.hov = null;
      paint();
      hand();
      heard();
      uSig.rest(C);
      if (A.did && !S.over) {
        const l = A.did;
        A.did = null;
        F.big(l.n, '#f3b561', 'You have it');
        say('unlock', { v: 0.8 });
        hap('good');
      }
      if (A.turned || A.lull || C.P) {
        A.turned = A.lull = 0;
        if (typeof pend === 'function') pend();
      }
      if (typeof uPack !== 'undefined' && S.quiet && !A.did && typeof FIRST !== 'undefined' && S.got.some(g => g.k === 'item')) FIRST.once('pack', uPack.tip());
      if (C.P) uShr.rest(C);
      if (typeof FIRST !== 'undefined' && !C.P)
        try {
          FIRST.tick(C);
        } catch (x) {
          console.error(x);
        }
      flush();
    } else if (e.t === 'floor') {
      F.big(e.keeper ? `${BOSS[e.keeper].n} is beaten` : `Floor ${e.n} is quiet`, '#f3b561', e.gift?.k === 'power' ? `${RULES[e.gift.id].n} is yours` : '');
      say(e.keeper ? 'unlock' : 'a_bell');
      hap('good');
    } else if (e.t === 'first') {
      /* only where somebody held something: a crowd beaten is a line under the board */ if (!e.prize) return;
      F.big(`${uCap(e.n)} beaten`, '#f3b561');
      say('drop3');
      hap('rare');
    } else if (e.t === 'hunt') uHunt.ev(e);
    else if (e.t === 'quiet') A.lull = 1;
    else if (e.t === 'counted') {
      A.cnt = e.n;
      hud();
      E.cmd.firstElementChild?.classList.add('hit1');
      hap('good');
    }
    else if (e.t === 'wake' && e.order && !e.boss) {
      A.cmds = [...(A.cmds || []).filter(o => o.pk !== e.pk), { k: e.order, id: e.cap, pk: e.pk }];
      hud();
      E.cmd.lastElementChild?.classList.add('new');
    } else if (e.t === 'told' || e.t === 'act') {
      A.cmds = (A.cmds || []).map(o => (o.id !== e.id ? o : e.t === 'told' ? { ...o, then: e.k } : { k: e.k, id: o.id, pk: o.pk, was: o.k }));
      hud();
      if (e.t === 'act') E.cmd.querySelector(`[data-v="${e.id}"]`)?.classList.add('new');
      hap('good');
    } else if (e.t === 'broke') {
      // his plate gives way, and is gone a moment later
      const b = E.cmd.querySelector(`[data-v="${e.id}"]`);
      A.cmds = (A.cmds || []).filter(o => o.id !== e.id);
      if (b && !calm()) {
        b.classList.add('broken');
        setTimeout(() => hud(), 900);
      } else hud();
      hap('good');
    } else if (/^(din|rising|risen)$/.test(e.t)) {
      hud();
      if (e.t !== 'din') hap(e.t === 'risen' ? 'rare' : 'good');
    } else if (e.t === 'gain' || e.t === 'draw') {
      if (e.t === 'draw') say('draw', { v: 0.7 });
    } else if (/^(hit|tick|guard|drop|heal|move|st)$/.test(e.t) && e.id === 'me') {
      hud();
      const bells = e.t === 'hit' && e.by !== 'din' && E.end.querySelector('.g-din'); // a blow on you: what is rung shakes with it
      if (bells) {
        bells.classList.remove('struck');
        void bells.offsetWidth;
        bells.classList.add('struck');
      }
      if (e.t === 'hit' && e.d > e.g) {
        E.life.classList.remove('jolt');
        void E.life.offsetWidth;
        E.life.classList.add('jolt');
      }
    } else if (e.t === 'wake' && e.boss) say('boss', { id: C.map.boss });
  }
  function start(M, snap) {
    build();
    clearTimeout(endT);
    if (gid('deep')?.classList.contains('sight')) {
      gid('deep').remove();
      try {
        delete STORY.state(h).told.way;
        uTold1 = 0;
      } catch (e) {}
    }
    /* a card of the story that came up as he left is told when he is back */ try {
      music('map', { bio: M.look ?? M.bio ?? 0, boss: M.bossN ?? 0 });
      say('enter');
    } catch (e) {}
    C = new Run(h, M, snap);
    S = C.S;
    notes = [];
    Object.assign(A, { sel: null, hov: null, pre: null, busy: false, ended: false, turned: 0, lull: 0, late: null, sure: null, kind: null, grs: [], half: 0, low: S.me.hp < S.me.max / 3, dot: null, told_: null, lvl: h.lvl, air: 0 });
    slots = [];
    E.hand.innerHTML = '';
    E.ask.hidden = true;
    for (const k of ['town', 'start']) if (gid(k)) gid(k).hidden = true;
    E.f.hidden = false;
    shape();
    if (!F || F.cv !== E.cv) F = new Field(E.cv, onEv);
    F.on = onEv;
    F.give = typeof uPrize === 'undefined' ? null : given;
    F.got = landed;
    F.sack = typeof uPack === 'undefined' ? null : sack;
    F.box = E.fld;
    F.speed = DBS().spd || 1;
    S.ev.length = 0;
    scene();
    if (!orbT) orbT = requestAnimationFrame(orbs);
    hand();
    paint();
    moods(S.quiet ? null : now_());
    if (!snap) {
      if (M.down) dot('deep');
      else if (!C.P && !h.st?.maps && !h.st?.deaths && once_('hello')) dot('hello');
    }
    if (C.P) uShr.rest(C);
  }
  let notes = [];
  const thingsOf = () =>
    C.w.things
      .filter(t => !(t.k === 'chest' && t.used) && !(t.k === 'crate' && S.aim?.k === 'strip')) /* the wreck is an open hold (6_aim.js) */
      .map(t => ({ ...t, k: t.k === 'land' ? `land_${t.art}${OPEN.lamp(C, t.id) ? '' : '_off'}` : t.k, open: C.opened.includes(t.k + t.y + '_' + t.c) }));
  // the place itself is given to the field: at the start, and again for every room of the way down
  function scene() {
    const M = C.map;
    A.air = 0; /* found, and still on its way to the pack */
    if (typeof uPack !== 'undefined') uPack.hush();
    const pre = new Set(C.w.packs.flatMap(p => [...p.mem.map(m => m.k), ...(p.waves || []).flatMap(w => w.ks.map(k => k.k || k))]));
    for (const k of [...pre]) for (const b of BOSS[k]?.loop || []) if (b.call) pre.add(b.call[0]);
    folk_('scene', C);
    F.start({ ...view(), goal: S.aim && AIMS.ok(S.aim.k) ? { k: S.aim.k, y: S.aim.y, c: S.aim.c, at: S.aim.at } : null, hatch: C.w.hatch || [], bio: M.bio ?? 0, look: M.look, cls: S.K.cls, boss: M.bossN, h: C.w.h, g: C.w.g, w: C.w.w, things: thingsOf(), pre: [...pre] });
  }
  // put away from outside (another character, the title): nothing of it may go on running
  const away = () => {
    if (gid('kwt')) gid('kwt').hidden = true;
    if (typeof uPack !== 'undefined') {
      uPack.shut();
      uPrize.kill();
    }
    hushDot();
    A.ended = true;
    A.sel = A.late = drag = null;
    clearTimeout(endT);
    cancelAnimationFrame(orbT);
    orbT = 0;
  };
  return {
    start,
    back,
    held,
    away,
    unitOf,
    A,
    act,
    tap,
    tapCard,
    playCard,
    walkTo,
    endTurn,
    giveOrder,
    press,
    lootT,
    paint,
    hand,
    nextWalk,
    onNext,
    figs,
    risk,
    view,
    costsT,
    endText,
    over,
    get S() {
      return S;
    }
  };
})();
// C and F are the globals of the shell (a.js)
function fight(M, snap) {
  FIGHT.start(M, snap);
}
function uFightGone() {
  FIGHT.away();
}
