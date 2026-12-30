'use strict';
// GRAVETIDE - the harbour: setting out, the sea chart, letters, Soundings, the market, the collection, saved setups.
// Rules live in endgame.js (EG) and words in endgame_data.js. This file only draws them and passes on what the player does.
const HB = (() => {
  const S = { at: 'slip', prep: 0, ch: null, l: [], sel: null, dr: null, arm: null, bulk: null, cf: 'all', lf: 'have', mk: 'stall', lg: 'k', sn: null, q: '' };
  const ok = () => typeof EG !== 'undefined' && typeof EG.chartInfo === 'function' && typeof EG.migrate === 'function';
  const q = (s, r = document) => r.querySelector(s),
    qa = (s, r = document) => [...r.querySelectorAll(s)],
    bz = k => {
      try {
        typeof buzz === 'function'
          ? buzz(k)
          : !calm() &&
            navigator.vibrate?.(
              { tap: 6, pick: 12, place: [10, 30, 16], deny: [20, 40, 20], good: [14, 40, 22], rare: [20, 60, 40], kept: [40, 120, 80, 120, 160] }[k] || 8
            );
      } catch (e) {}
    };
  const rm = n => new Promise(r => setTimeout(r, calm() ? 0 : n)),
    pcs = p =>
      p == null
        ? ''
        : p >= 99.5
          ? '100%'
          : p >= 9.95
            ? Math.round(p) + '%'
            : p >= 0.1
              ? p.toFixed(1).replace(/\.0$/, '') + '%'
              : p > 0
                ? '1 in ' + num(Math.round(100 / p))
                : '0%',
    cap = s => s.charAt(0).toUpperCase() + s.slice(1),
    pl = (n, a, b) => n + ' ' + (n === 1 ? a : b || a + 's');

  // ---------- small icons, all drawn on a 24 grid ----------
  const IC = {
    all: 'M8 3h8l-2 4c4 2 6 6 6 9 0 4-3 5-8 5s-8-1-8-5c0-3 2-7 6-9z',
    iir: 'M12 2l2.6 6.6L21 9.3l-5 4.4 1.6 7L12 17l-5.6 3.7 1.6-7-5-4.4 6.4-.7z',
    letters: 'M2 5h20v14H2zM4 7.2V17h16V7.2l-8 6z',
    charts: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 5.2v12l1.4.5v-12zM15 7v12l-1.4-.4',
    embers: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.5-7 2 1 2.500 3 2.500 4C12.500 9 13 5 12 2z',
    lures:
      'M13 2a2 2 0 0 1 2 2.200c0 .8-.6 1.500-1.200 1.700V15a3.500 3.500 0 1 1-7 0v-1.500L4 15l1-6 5 3.500-1.500.7V15a1.700 1.700 0 1 0 3.400 0V5.900A2 2 0 0 1 13 2z',
    gear: 'M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z',
    gems: 'M7 3h10l5 6-10 12L2 9zM7.500 5L5 8h4l1.500-3zM12 5l-2 3h4zM15 8h4l-2.500-3H14z',
    uniq: 'M3 8l5 4 4-8 4 8 5-4-2 11H5z',
    pack: 'M2 12c4-6 11-7 15-1l5-4v10l-5-4c-4 6-11 5-15-1zM7 10.500a1.300 1.300 0 1 0 .01 0z',
    glass: 'M12 2l6 8-4 12H9L5 10zM12 5l-3 5 2.500 8z',
    kept: 'M12 2c3 3 6 3 8 3 0 9-3 14-8 17C7 19 4 14 4 5c2 0 5 0 8-3zM12 7a3 3 0 0 0-1.300 5.700L10 17h4l-.7-4.300A3 3 0 0 0 12 7z',
    rift: 'M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6 4 4 0 1 1 0 8 2 2 0 0 1 0-4V7a5 5 0 1 0 5 5h4a9 9 0 0 0-9-9z',
    vault: 'M3 9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v1h-7V9h-4v1H3zM3 12h7v3h4v-3h7v8H3z',
    rival: 'M4 3l9 9-2 2 3 3-2 2-3-3-4 4-2-2 4-4-3-3 2-2 1 1zM20 3l-6 6-1.500-1.500z',
    shrine: 'M12 2c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6zM8 13h8l1 9H7z',
    bell: 'M12 2a2 2 0 0 1 2 2c3 1 4 4 4 8 0 3 1 4 3 5v1H3v-1c2-1 3-2 3-5 0-4 1-7 4-8a2 2 0 0 1 2-2zM9.500 19.500h5a2.500 2.500 0 0 1-5 0z',
    fog: 'M4 7c3-3 6 2 9 0s5-2 7 0v2.500c-3-2-5 0-7 1s-6-2-9 .5zM3 13c3-3 6 2 9 0s6-2 9 0v2.500c-3-2-6 0-9 1s-6-2-9 .5zM5 19c3-2 5 1 8 0s4-1 6 0v2c-3-1-5 0-7 .5s-5-1-7 0z',
    slip: 'M11 2v11H4L11 2zm2 3l7 8h-7zM2 15h20l-3 6H5z',
    sea: 'M12 1l2 9 9 2-9 2-2 9-2-9-9-2 9-2zM18 4l-1.500 3.500L20 6zM6 4l1.500 3.500L4 6zM18 20l-1.500-3.500L20 18zM6 20l1.500-3.500L4 18z',
    market: 'M12 3v2l7 2 3 7a4 4 0 0 1-7 0l2.300-5.500L13 7.300V19h4v2H7v-2h4V7.300L6.700 8.500 9 14a4 4 0 0 1-7 0l3-7 6-2V3z',
    ledger: 'M4 3h7c1 0 1 1 1 1s0-1 1-1h7v16h-7c-1 0-1 1-1 1s0-1-1-1H4zM6 6v1.500h4V6zM6 9.500V11h4V9.500zM14 6v1.500h4V6zM14 9.500V11h4V9.500zM14 13v1.500h4V13z',
    pin: 'M14 2l8 8-2 1-1-.5-4 4 .5 4L14 20l-4.500-4.500L3 22l-1-1 6.500-6.500L4 10l1.500-1.500 4 .5 4-4L13 4z',
    star: 'M12 2l2.600 6.600L21 9.300l-5 4.400 1.600 7L12 17l-5.600 3.700 1.600-7-5-4.400 6.400-.7z',
    find: 'M10 2a8 8 0 1 0 5 14.300l5.300 5.300 1.400-1.400-5.300-5.300A8 8 0 0 0 10 2zm0 2.200a5.800 5.800 0 1 1 0 11.600 5.800 5.800 0 0 1 0-11.600z',
    warn: 'M12 2l11 19H1zM11 9v6h2V9zM11 17v2h2v-2z',
    key: 'M7 7a5 5 0 1 1 4.800 6.500L10 15v2H8v2H6v3H2v-4l5.200-5.200A5 5 0 0 1 7 7zm6-2a2 2 0 1 0 .01 0z',
    salt: 'M9 2h6v3l3 4v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9l3-4zM8 12v7h8v-7l-4 2z',
    skull: 'M12 2a8 8 0 0 0-8 8c0 3 1 5 3 6v4h10v-4c2-1 3-3 3-6a8 8 0 0 0-8-8zM8.500 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM11 15h2l.5 2h-3z',
    course:
      'M5 3a3 3 0 0 1 3 3c0 2-3 6-3 6S2 8 2 6a3 3 0 0 1 3-3zM19 11a3 3 0 0 1 3 3c0 2-3 6-3 6s-3-4-3-6a3 3 0 0 1 3-3zM5 14c0 6 4 7 7 5s0-9 4-11h4V6h-4c-6 2-3 9-5.500 11S7 18 7 14z',
    ink: 'M10 1h4v4l1 1v4l5 8c2 4-1 5-3 5H7c-2 0-5-1-3-5l5-8V6l1-1z'
  };
  const I = (k, c = '') => `<svg class="hi ${c}" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${IC[k] || IC.all}"/></svg>`;

  // ---------- pictures: the best file that exists, then the next, then something drawn ----------
  const key = L => L.join('|').replace(/"/g, '');
  function pic(L, fb = '') {
    L = L.filter(Boolean);
    for (const p of L) {
      if (ART.get(p)) return `<img class="pic" src="assets/${uAl(p)}.webp" alt="" draggable="false">`;
      if (U_SET.has(p)) continue;
      uWant(p).then(() => {
        for (const x of qa(`[data-hp="${key(L)}"]`)) x.outerHTML = pic(L, x._fb ?? x.dataset.fb ?? '');
      });
      const now = L.find(k => ART.get(k));
      if (now) return `<img class="pic" src="assets/${uAl(now)}.webp" alt="" draggable="false" data-hp="${key(L)}" data-fb="${fb.replace(/"/g, '&quot;')}">`;
      return `<span class="pic wait" data-hp="${key(L)}" data-fb="${fb.replace(/"/g, '&quot;')}">${/vial|lart|0 0 32 32/.test(fb) ? fb : ''}</span>`;
    }
    return `<span class="pic">${fb}</span>`;
  }
  const em = k => `<span class="cp">${pic(['item/cur_' + k], `<span class="hem" style="--k:${CUR[k]?.c || '#ffd58a'}"></span>`)}</span>`;
  const lureOf = id => (typeof LURE !== 'undefined' && LURE[id]) || EG.L?.[id] || { id, n: id, d: '' },
    lk = L => L.kind,
    LI = { hold: 'vault', post: 'letters', chart: 'charts', chandler: 'embers', magpie: 'uniq', crown: 'skull', gem: 'gems' };
  const lureArt = id => {
    const L = lureOf(id);
    return `<span class="fi">${pic(['lure/' + id], `<span class="lart" style="--gc:#a9b4b2"><span class="d">${I(LI[lk(L)])}</span></span>`)}</span>`;
  };
  const bPic = b => 'item/' + (b[2] === 'dagger' ? 'knife' : b[2]),
    uPicOf = u => pic(['item/u' + u.i, bPic(GEAR.BASE[u.b])], ''),
    KP = () => GEAR.KEPT_,
    kPic = k => pic(['item/k' + KP().indexOf(k)], ''),
    named = i => GEAR.NAMED[i];
  const LT = () => (EG.LT?.length ? EG.LT : typeof LETTERS !== 'undefined' ? LETTERS : []),
    letOf = id => (typeof LETTER !== 'undefined' && LETTER[id]) || EG.letterOf?.(id) || LT().find(l => l.id === id),
    have = id => h.letters?.[id] || 0,
    rwText = L => EG.pays(h, L).n,
    lo1 = s => s.replace(/^(A |An |(?:One|The) (?![A-Z]))/, m => m.toLowerCase()),
    letPic = L => pic(['letter/' + L.id], `<span class="k-disp" style="opacity:.5">${esc(L.n[0])}</span>`),
    srcs = L => (Array.isArray(L.src) ? L.src : L.src?.nodes || []);
  const envArt = L =>
    `<span class="fi"><span class="pic" style="position:relative;background:url(assets/harbour/envelope.webp) center/contain no-repeat"><span style="position:absolute;right:9%;top:15%;width:46%;height:60%;overflow:hidden;box-shadow:0 0 0 1.5px #f2e7cc,0 0 0 2px #2a211566,1px 2px 2px #0006">${pic(['letter/' + L.id], '')}</span></span></span>`;
  const rwPic = L => {
    const r = EG.pays(h, L),
      k = r.k;
    if (k === 'kept') return kPic(KP()[r.i]);
    if (k === 'cur') return em(r.id);
    if (k === 'lures') return lureArt(r.id);
    if (k === 'named') return uPicOf(named(r.us[0]));
    if (k === 'key') return pic(['item/x_seal0']);
    if (k === 'rig') return r.rigs ? pic(['sup/piercing']) : em('zenith');
    const b = GEAR.BASE.find(b => b[1] === r.slot);
    return b ? pic([bPic(b)]) : I('all');
  };
  const nodeOf = c => ATL[c.cid],
    bioOf = c => nodeOf(c)?.bio ?? c.bio ?? 0,
    medOf = n => 'ui/' + (n.g === 2 ? 'med_tide' : (n.g ? 'gate_' : 'med_') + n.bio),
    chPic = c => pic(['chart/' + bioOf(c), 'bio/' + bioOf(c)]),
    rk = c => (c.r > 1 ? 's2' : c.r ? 's1' : 'p');
  const nm = c => {
      try {
        return EG.chartName(c).replace(/^(Rough|Choppy|Drowned) The /, '$1 the ');
      } catch (e) {
        return nodeOf(c)?.n || 'Chart';
      }
    },
    place = c => nodeOf(c)?.n || nm(c);
  const bossPic = b => (BOSSES[b] ? pic(['mon/' + BOSSES[b].art]) : '');
  const CMOD = () => CHARTMODS,
    dOf = i => CHARTMOD[i];
  const salt = v => `<span class="salt">${I('salt')}${num(v || 0)}</span>`,
    saltOf = x => {
      try {
        return EG.saltOf(x.cid ? { k: 'chart', c: x } : x, h) || 0;
      } catch (e) {
        return 0;
      }
    };
  const top = () => EG.topTier(h),
    slots = () => (EG.slots ? EG.slots(h) : 1);

  // the kind of ground, by name, and its one line. Nothing on a first map
  const landSay = D => (D.landText ? `<b>${esc(D.landName)}.</b> ${esc(D.landText)}` : '');
  // the shape of the shore in words: how many companies, whether the way forks, who waits at the end. brief: one line for the first screen
  const shoreSay = (c, D, brief) => {
    const n = D.packs,
      B = D.bossN;
    if (brief)
      return `${n === 1 ? 'One company' : n + ' companies'}${D.fork ? ', a side room with a chest' : ''}, then ${D.aim ? `<b class="aimn">${AIMS.INFO[D.aim].n.toLowerCase()}</b>` : esc(B)}`;
    return `${cap(['', 'one company lies', 'two companies lie', 'three companies lie'][n])} between you and ${D.aim ? `<b>${{ strip: 'the wreck', run: 'the runner', hold: 'the winch' }[D.aim]}</b>` : `<b>${esc(B)}</b>`}.${D.fork ? ' There is a side room with a chest: harder company, better finds.' : ''} ${D.aim ? AIMS.INFO[D.aim].d : BOSS[D.map.boss]?.d || ''}`;
  };
  // what this boss is known for: Named things that could be his
  const shelf = D => {
    if (D.aim) return '';
    const L = (D.kin || []).slice(0, 4);
    return L.length
      ? `<h3 class="sec">What this boss is known for</h3><div class="shf">${L.map(u => `<button class="n" data-a="hbuq" data-v="${u.i}" aria-label="${esc(u.n)}"><span class="k-well r3">${uPicOf(u)}</span><b>${esc(u.n)}</b><small>${h.ledger.u[u.i] ? 'Found' : `Tier ${u.t}`}</small></button>`).join('')}</div>`
      : '';
  };

  // ---------- the chart, its lures, and what they add up to ----------
  const keyCh = () => {
      try {
        return EG.keyCharts ? EG.keyCharts(h) : [];
      } catch (e) {
        return [];
      }
    },
    find = id => h.charts.find(c => c.id === id) || (S.free && S.free.id === id ? S.free : null) || keyCh().find(c => c.id === id);
  const cur = () => (S.ch && (S.chO && (S.chO.free || S.chO.key) ? S.chO : find(S.ch))) || null;
  function put(c, lay = 1) {
    S.chO = c && (c.free || !h.charts.includes(c)) ? { ...c, key: c.free ? 0 : 1 } : null;
    S.ch = c ? c.id || 'free' : null;
    if (c?.free) {
      S.l = [];
    }
    h.hb = { ...(h.hb || {}), c: S.chO ? null : S.ch };
    S.laid = lay;
  }
  // the next chart worth running: the course you are on, what the road asks for (goal.js), a place you have not cleared, then the deepest you can handle
  function suggest() {
    const L = h.charts.filter(c => !ATL[c.cid].g || h.maxTier > 15),
      s = MIGHT.s(h);
    if (!L.length) return h.charts[0] || null;
    const c0 = h.hb?.c && L.find(c => c.id === h.hb.c);
    if (c0) return c0;
    const g = typeof uGoal === 'function' && uGoal(h)?.chart;
    if (g && L.includes(g)) return g;
    const mv = L.filter(c => GOAL.moves(h, c) && MIGHT.word(h, EG.strength(c)).k <= 2).sort((a, b) => a.m.length - b.m.length)[0];
    if (mv) return mv;
    const sc = c => {
      const d = EG.strength(c) - s;
      return (h.done[c.cid] ? 0 : 6) + (h.fav.includes(c.cid) ? 4 : 0) + (d < 1.25 ? c.t * 5 : 40 - d * 30);
    };
    return L.slice().sort((a, b) => sc(b) - sc(a))[0];
  }
  const fixL = () => {
    const n = slots(),
      used = {},
      kinds = {};
    S.l = S.l.slice(0, n);
    for (let i = 0; i < n; i++) {
      const id = S.l[i];
      if (!id) {
        S.l[i] = null;
        continue;
      }
      const k = lk(lureOf(id));
      used[id] = (used[id] || 0) + 1;
      if (kinds[k] || used[id] > (h.lures[id] || 0)) S.l[i] = null;
      else kinds[k] = 1;
    }
  };
  const lures = () => S.l.filter(Boolean);
  const info = (c, l = lures()) => EG.chartInfo(h, c, c.free ? [] : l);
  function arrive() {
    // called when a map ends or the tab opens: a sensible chart is already chosen
    if (S.h !== h) {
      Object.assign(S, { h, ch: null, chO: null, l: (h.hb?.l || []).slice(), sel: null, sn: null, prep: !!h.hb?.pr });
    }
    if (GOAL.ensure(h).length) save();
    if (!cur()) {
      const c = suggest();
      put(c, 0);
    }
    fixL();
  }

  // ---------- frame ----------
  // a point only calls you when it can be spent on something you can reach
  const canS = () => {
    if (uShutT('sound')) return false;
    try {
      const p = pts();
      return p > 0 && EG.sNodes.some(n => EG.sCan(h, n.id));
    } catch (e) {
      return false;
    }
  };
  const FL = [
    ['slip', 'Set out'],
    ['sea', 'Sea chart'],
    ['post', 'Letters'],
    ['market', 'Market'],
    ['ledger', 'Collection']
  ];
  const full = () => LT().filter(l => have(l.id) >= l.need).length,
    pts = () => {
      try {
        return EG.sPoints(h);
      } catch (e) {
        return 0;
      }
    };
  const flags = () =>
    `<nav class="flags ${folk().length ? 'hm' : ''}" aria-label="Harbour">${[...FL, ...(folk().length ? [['home', 'Home']] : [])].map(([k, n]) => {
      const b = k === 'post' ? full() : k === 'sea' && canS() && S.at !== 'sound' ? -1 : 0,
        on = S.at === k || (k === 'sea' && S.at === 'sound');
      return `<button class="n" data-a="hbgo" data-v="${k}" aria-current="${on}"><span>${n}${b ? `<i class="bdg ${b < 0 ? 'dot' : ''}" aria-label="${b < 0 ? 'points to spend' : b + ' ready to trade'}">${b < 0 ? '' : b}</i>` : ''}</span></button>`;
    }).join('')}</nav>`;
  // every screen but the first opens the same way: what it is, and what it is for
  const head = (t, s, x = '') => `<div class="head2"><div class="sp"><h2>${t}</h2><p>${s}</p></div>${x}</div>`;
  const V = {},
    root = () => q('#hb'),
    draw = () => {
      const r = root();
      if (!r) return show();
      r.className = 'hb at-' + S.at;
      V[S.at](r);
      uNav();
      if (typeof GUIDE !== 'undefined') GUIDE.drawn();
    },
    show = () => {
      arrive();
      // somebody was brought home on that map: their window is lit before anything else, once whatever lies over the harbour has gone
      if (S.at === 'slip' && isNew() && $('ov').hidden && !S.under && !S.going) S.at = 'home';
      scr(`<div class="hb" id="hb"></div>`, 1);
      draw();
    };
  const go = k => {
    S.at = k;
    S.dr = null;
    S.arm = null;
    draw();
  };
  acts.hbgo = k => {
    sfx('tab');
    go(k);
  };
  const placeBg = n => {
    const p = 'place/' + n;
    if (!ART.get(p) && !U_SET.has(p))
      uWant(p).then(im => {
        if (im) for (const x of qa('.pz[data-pl="' + n + '"]')) x.style.setProperty('--place', `url(assets/${uAl(p)}.webp)`);
      });
    return `<div class="pz" data-pl="${n}" style="--place:${ART.get(p) ? `url(assets/${uAl(p)}.webp)` : 'none'}"></div>`;
  };
  // letters are not mentioned anywhere until they have opened
  const noPost = () => uShutT('post');

  // ================= HOME: a lit window for everybody who was brought back (people.js) =================
  // h.folk { id: 'safe' | 'lost' }, h.folkNew the one whose window has not been lit yet. The picture is assets/place/harbour_p|l: dark, and beside it only what the windows add (_lit), of which each window shows its own piece.
  // HOME_W: where the 24 windows are, made with the pictures by studio/art/home/home.py: middle x and y, width, height, and y of the reflection, all as shares of the picture, and 1 for the houses on the quay, whose windows the water mirrors
  const HOME_W = { p: [[0.2434, 0.5626, 0.0403, 0.0363, 0.7205, 1], [0.3375, 0.3957, 0.0307, 0.0302, 0.8631, 0], [0.3673, 0.2684, 0.0218, 0.0215, 0.9584, 0], [0.3599, 0.4968, 0.0353, 0.0348, 0.7857, 1], [0.806, 0.5013, 0.0338, 0.0333, 0.7806, 1], [0.2507, 0.3296, 0.0238, 0.0234, 0.9107, 0], [0.1736, 0.4959, 0.0356, 0.0351, 0.7872, 1], [0.627, 0.4986, 0.0347, 0.0342, 0.7835, 1], [0.5738, 0.3972, 0.0294, 0.0289, 0.8613, 0], [0.4196, 0.2684, 0.0218, 0.0215, 0.9584, 0], [0.4443, 0.4968, 0.0353, 0.0348, 0.7857, 1], [0.1818, 0.3956, 0.0281, 0.0277, 0.8628, 0], [0.4336, 0.3275, 0.0242, 0.0239, 0.9135, 0], [0.2589, 0.4959, 0.0356, 0.0351, 0.7872, 1], [0.7913, 0.5646, 0.0382, 0.0344, 0.7174, 1], [0.7288, 0.3983, 0.0303, 0.0298, 0.8605, 0], [0.6481, 0.2651, 0.0224, 0.022, 0.9619, 0], [0.6119, 0.5635, 0.0392, 0.0354, 0.7186, 1], [0.2641, 0.3957, 0.0307, 0.0302, 0.8631, 0], [0.5674, 0.3197, 0.0261, 0.0257, 0.9204, 0], [0.429, 0.5629, 0.0399, 0.036, 0.7196, 1], [0.7252, 0.5013, 0.0338, 0.0333, 0.7806, 1], [0.8012, 0.3983, 0.0303, 0.0298, 0.8605, 0], [0.544, 0.4986, 0.0347, 0.0342, 0.7835, 1]], l: [[0.2773, 0.5993, 0.0205, 0.0533, 0.8293, 1], [0.4718, 0.5041, 0.0179, 0.0507, 0.9256, 1], [0.7049, 0.5119, 0.017, 0.0483, 0.9182, 1], [0.4328, 0.1709, 0.0111, 0.0314, 1.1775, 0], [0.3779, 0.5028, 0.0181, 0.0512, 0.9278, 1], [0.6475, 0.603, 0.0194, 0.0502, 0.8259, 1], [0.3737, 0.2602, 0.012, 0.0341, 1.1079, 0], [0.2852, 0.5014, 0.0181, 0.0515, 0.9272, 1], [0.5567, 0.6014, 0.0199, 0.0516, 0.8277, 1], [0.4177, 0.3567, 0.0155, 0.0441, 1.0385, 0], [0.4593, 0.1709, 0.0111, 0.0314, 1.1775, 0], [0.464, 0.6005, 0.0202, 0.0525, 0.8292, 1], [0.6141, 0.5107, 0.0171, 0.0486, 0.9182, 1], [0.4664, 0.2571, 0.0123, 0.0348, 1.1121, 0], [0.37, 0.6002, 0.0204, 0.053, 0.8305, 1], [0.5374, 0.3589, 0.0149, 0.0422, 1.0359, 0], [0.575, 0.1661, 0.0113, 0.0321, 1.1826, 0], [0.429, 0.5041, 0.0179, 0.0507, 0.9256, 1], [0.655, 0.5107, 0.0171, 0.0486, 0.9182, 1], [0.5341, 0.2458, 0.0132, 0.0376, 1.1221, 0], [0.3347, 0.5028, 0.0181, 0.0512, 0.9278, 1], [0.5643, 0.5067, 0.0176, 0.0499, 0.9224, 1], [0.6159, 0.3605, 0.0153, 0.0435, 1.0348, 0], [0.5223, 0.5067, 0.0176, 0.0499, 0.9224, 1]] },
    who = id => (typeof PEOPLE !== 'undefined' && PEOPLE.list?.[id]) || null,
    folk = () => (typeof PEOPLE !== 'undefined' && h?.folk ? Object.keys(PEOPLE.list || {}).filter(id => h.folk[id] === 'safe') : []),
    isNew = () => !FOLK.due() && folk().includes(h?.folkNew?.at(-1)), // what they give is chosen first
    // everybody has a window of their own for good: their place in the list of all people. Past the 24th they share a house
    homeOf = id => Object.keys(PEOPLE.list).indexOf(id) % 24;
  let homeSel = null;
  V.home = r => {
    const L = folk(),
      fresh = isNew() ? h.folkNew.at(-1) : null,
      by = new Map(L.map(id => [homeOf(id), id]));
    if (!L.length) return go('slip');
    if (fresh) {
      by.set(homeOf(fresh), fresh);
      homeSel = fresh;
      PEOPLE.seen(h);
      save();
    }
    if (!L.includes(homeSel)) homeSel = null;
    const m = $('main'),
      k = m.clientWidth < m.clientHeight ? 'p' : 'l',
      [W, H] = k === 'p' ? [1000, 1600] : [1800, 1000],
      pc = v => (v * 100).toFixed(3) + '%',
      // one piece of the lit picture, in an oval round x, y
      bit = (x, y, rx, ry, cl, i) =>
        `<i class="hml ${cl}" style="left:${pc(x - rx)};top:${pc(y - ry)};width:${pc(rx * 2)};height:${pc(ry * 2)};background-size:${pc(1 / (2 * rx))} ${pc(1 / (2 * ry))};background-position:${pc((x - rx) / (1 - 2 * rx))} ${pc((y - ry) / (1 - 2 * ry))};--t:${3.1 + ((i * 7) % 11) * 0.37}s;--d:-${(i * 1.7) % 5}s"></i>`,
      lit = [...by].map(([i, id]) => {
        const [x, y, w, ht, ry, front] = HOME_W[k][i],
          p = who(id),
          cl = (id === fresh ? 'new ' : '') + (id === homeSel ? 'on' : '');
        return `<span class="hmw ${cl}" data-id="${esc(id)}">${bit(x, y, w * 1.18, ht * 1.2, '', i)}${front ? bit(x, ry, w * 0.9, Math.min(ht * 2, (1 - ry) * 0.98), 'rf', i) : ''}<button class="n bare hmb" data-a="hbhome" data-v="${esc(id)}" style="left:${pc(x)};top:${pc(y)};width:${pc(w * 1.3)};height:${pc(ht * 1.25)}" aria-label="${esc(p.n)}, ${esc(p.job)}"></button></span>`;
      });
    r.innerHTML = `<div class="hmv ${k}" style="--ar:${W / H}"><div class="hmp"><div class="hmi" style="background-image:url(assets/place/harbour_${k}.webp);--lit:url(assets/place/harbour_${k}_lit.webp)">${lit.join('')}</div></div></div>${flags()}<div class="hmt"><h1>${homeN()}</h1></div><div class="hmf"><div class="hmc" id="hmc" aria-live="polite">${homeSay(homeSel)}</div><button class="go" data-a="hbgo" data-v="slip">Set out</button></div>`;
    q('.hmi', r).onclick = e => {
      if (e.target.closest('button')) return;
      let b = null,
        d0 = 64;
      for (const x of qa('.hmb', r)) {
        const c = x.getBoundingClientRect(),
          d = Math.hypot(e.clientX - c.left - c.width / 2, e.clientY - c.top - c.height / 2);
        if (d < d0) {
          d0 = d;
          b = x;
        }
      }
      if (b) acts.hbhome(b.dataset.v);
    };
    if (fresh) {
      setTimeout(() => S.at === 'home' && sfx('a_chime'), calm() ? 0 : 900);
      bz('good');
    }
  };
  const homeN = () => (folk().length === 1 ? 'One window lit' : `${folk().length} windows lit`);
  const homeSay = id => {
    const p = id && who(id);
    return p ? `<b>${esc(p.n)}</b><small>${esc(p.job)}</small><p>${esc(p.thanks)}</p>` : `<b>${homeN()}</b><p class="dim">${folk().length === 1 ? 'Somebody you brought back lives there. Tap it' : 'Somebody you brought back lives behind each. Tap one'} to see who.</p>`;
  };
  acts.hbhome = id => {
    if (!who(id)) return;
    homeSel = id;
    sfx('pick');
    for (const e of qa('.hmw')) e.classList.toggle('on', e.dataset.id === id);
    const c = q('#hmc');
    if (!c) return;
    c.innerHTML = homeSay(id);
    if (!calm()) c.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 220 });
  };
  addEventListener('resize', () => {
    const v = S.at === 'home' && tab === 'atlas' && !$('town').hidden && q('.hmv');
    if (v && v.classList.contains('p') !== $('main').clientWidth < $('main').clientHeight) draw();
  });

  // ================= SET OUT: where next? =================
  // the place, one line about what it pays, and one button. Everything that changes the chart is behind Prepare
  // two ways out: a chart, or the open shore. One lit button either way
  const ways = () => {
    const o = !uShr.shut(),
      d = DOWN.opens(h);
    return o || d
      ? `<nav class="wsw" aria-label="Where to"><button class="n ${h.hb?.way && o ? '' : 'on'}" data-a="hbway" data-v="0">Charts</button>${o ? `<button class="n ${h.hb?.way ? 'on' : ''}" data-a="hbway" data-v="1">Open shore${h.open?.trips || GUIDE.st().d.shore ? '' : '<i class="bdg dot" aria-label="new"></i>'}</button>` : ''}${d ? '<button class="n" data-a="down">The way down</button>' : ''}</nav>`
      : '';
  };
  acts.hbway = v => {
    (h.hb ??= {}).way = +v;
    sfx('tab');
    save();
    S.dr = null;
    draw();
  };
  V.slip = r => {
    arrive();
    if (h.hb?.way && !uShr.shut()) {
      GUIDE.st().d.shore = 1; // looked at once, and the dot on Open shore is gone
      const P = OPEN.place(h);
      r.innerHTML = `<div class="scene" id="hsc" aria-hidden="true"><div class="pic1" style="background-image:url(assets/bio/${P.bio}.webp)"></div></div><div class="slip">${flags()}${ways()}<div class="flow">${uShr.out()}<div class="haul">${uShr.button()}</div></div></div><div id="hdr"></div>`;
      return;
    }
    r.innerHTML = `<div class="scene" id="hsc" aria-hidden="true"></div><div class="slip">${flags()}${ways()}<div class="flow"><div class="hero" id="hcr"></div><button class="n rwd" id="hsl" data-a="hbodds"></button><div class="hooks" id="hhk"></div><div class="haul" id="hhl"></div></div></div><div id="hdr"></div>`;
    paintSlip(S.laid ? 'lay' : '');
    // a finger still on its way to what stood there a moment ago (a stall of the Market) does not send him out
    { const q = r.querySelector('.haul'); q.style.pointerEvents = 'none'; setTimeout(() => (q.style.pointerEvents = ''), 400); }
    S.laid = 0;
    drawer();
  };
  let last = null; // the numbers last shown, so a change can be seen changing
  function paintSlip(fx) {
    chartFace(fx);
    slate();
    hooks();
    haul();
  }
  const DOT = ' <i class="sep">&middot;</i> ',
    wordOf = (c, D) => uMw(D.s),
    subOf = (c, D) => [`Tier ${D.tier}`, BIOMES[D.bio]?.n].filter(Boolean).map(esc).join(DOT);

  // the painting changes only when the place does, so rolling a chart does not make it blink
  function scene(c, D) {
    const el = q('#hsc');
    if (!el) return;
    const k = c ? [c.cid, D.bio, D.boss, D.aim].join() : 'none';
    if (el.dataset.k === k) return;
    el.dataset.k = k;
    if (!c) return void (el.innerHTML = '<div class="pic1" style="background-image:url(assets/bio/title.webp)"></div>');
    el.innerHTML = `<div class="pic1" style="background-image:url(assets/bio/${clamp(D.bio | 0, 0, 7)}.webp)"></div><div class="who ${D.aim ? 'aim' : ''}">${D.aim ? pic(['prop/' + AIMS.INFO[D.aim].art]) : bossPic(D.boss)}</div>`;
  }
  function chartFace(fx = '', fake) {
    const el = q('#hcr'),
      c = cur();
    if (!el) return;
    if (!c) {
      scene(null);
      el.innerHTML = `<div class="ht"><h1>No charts</h1><p>Open the sea chart and pick a place you have opened. You can go without a chart, and new ones drop there.</p><button data-a="hbgo" data-v="sea">Open the sea chart</button></div>`;
      return;
    }
    const D = (S.D = info(c));
    scene(c, D);
    const av = m => h.avoid.includes(m.i),
      M = fake ? fake.map(i => ({ i, text: dOf(i).t })) : D.mods.slice().sort((a, b) => av(b) - av(a) || b.s - a.s),
      n = c.key ? runName(c) : place(c),
      w = D.warn[0],
      li = (m, i) => `<li style="--i:${i}" class="${av(m) ? 'av' : ''} ${m.off ? 'off' : ''}">${esc(m.text)}</li>`,
      say = c.key ? runSay(c) : c.free ? 'No chart: no lures, its lowest tier, half the pay.' : D.map.ep || '';
    el.innerHTML = `<button class="n ht ${fx}" data-a="hbchart" aria-label="${esc(n)}, tier ${D.tier}${D.mods.length ? `, ${pl(D.mods.length, 'danger')}` : ''}. Open for detail"><h1 style="--n:${Math.max(9, n.length)}">${esc(n)}</h1><span class="su">${subOf(c, D)}</span>${wordOf(c, D) ? `<span class="mwl">${wordOf(c, D)}</span>` : ''}${S.prep ? '' : `<span class="shp">${shoreSay(c, D, 1)}</span>${landSay(D) ? `<span class="lnd">${landSay(D)}</span>` : ''}`}${w ? `<span class="wn">${esc(w)}</span>` : ''}${c.key || (c.free && c.t <= OPEN.sea(h)) ? '' : (s => (s ? `<span class="wbk">${esc(s)}</span>` : ''))(GOAL.moveSay(h, c) || GOAL.winSay(h, D.tier))}${M.length ? `<ul class="dl">${M.map(li).join('')}</ul>` : say ? `<span class="ep">${esc(say)}</span>` : ''}</button>${S.prep || h.st.maps < 3 ? '' : uThree()}`;
  }
  // what it pays, in one line
  function slate() {
    const el = q('#hsl'),
      c = cur();
    if (!el) return;
    el.hidden = !c;
    if (!c) {
      last = null;
      return;
    }
    const D = S.D || info(c),
      was = last,
      now = {},
      chg = (k, v) => {
        now[k] = v;
        return was && was[k] !== v ? 'chg' : '';
      },
      lt = noPost()
        ? []
        : D.letters
            .filter(x => x.have < x.need)
            .slice(0, 1)
            .map(x => `<span class="plt">${envArt(x.L)}</span>`),
      un = D.kin
        .slice()
        .sort((a, b) => !!h.ledger.u[a.i] - !!h.ledger.u[b.i])
        .map(u => `<span class="fi">${uPicOf(u)}</span>`);
    el.setAttribute('aria-label', 'What it pays. Open the full list');
    el.innerHTML = `<span class="sp"><small>Pays</small><span class="rwl"><span><b class="${chg('salt', D.salt)}">${D.salt}</b> salt, <b class="${chg('item', D.item)}">${D.item}%</b> something ${{ strip: 'in the wreck', run: 'on him', hold: 'for the winch' }[D.aim] || 'worth wearing'}${D.rig ? ', <b>a rig</b>' : ''}</span></span></span><span class="fnd">${[...lt, ...un].slice(0, 3).join('')}</span><span class="ch" aria-hidden="true">&rsaquo;</span>`;
    last = now;
  }
  // two quiet buttons, and what is behind the second one
  function hooks() {
    const el = q('#hhk');
    if (!el) return;
    const n = lures().length,
      on = S.prep;
    root()?.classList.toggle('pre', !!on);
    el.innerHTML = `${on ? `<div class="prep" id="hpr"><section class="rack" id="hrk"></section>${lureRow()}<div class="pf"><button class="side" data-a="hbcourses">Saved setups</button>${keysSeen() ? `<button class="ktag" data-a="hbkeys">Keys${keysReady() ? `<i class="bdg">${keysReady()}</i>` : ''}</button>` : ''}</div></div>` : ''}<div class="pair"><button class="side" data-a="hbcase">Change chart (${h.charts.length})</button><button class="side ${on ? 'on' : ''}" data-a="hbprep" aria-expanded="${!!on}">Prepare${!on && n ? `<small>${pl(n, 'lure')} set</small>` : ''}</button></div>`;
    if (on) rack();
  }
  const prep = o => {
    S.prep = !!o;
    S.arm = null;
    if (S.at === 'slip' && root() && !$('town').hidden) {
      chartFace();
      hooks();
      const f = q('.flow'),
        p = q('#hpr');
      if (p && f.clientHeight < 560) f.scrollTop = p.offsetTop - 8;
    }
  };
  acts.hbprep = () => {
    prep(!S.prep);
    (h.hb = h.hb || {}).pr = S.prep ? 1 : 0;
    save();
    sfx(S.prep ? 'open' : 'close');
    if (S.prep && !calm()) q('#hpr')?.classList.add('k-in');
  };
  const lureRow = () => {
    const n = slots(),
      c = cur(),
      off = !c || c.free;
    return `<section class="lrs"><div class="lrh"><h3>Lures <span>each adds one thing to this map, then is gone</span></h3>${uWhat('lure', 'What is a lure?')}</div><div class="cws">${Array.from(
      { length: Math.min(4, Math.max(n, Math.min(3, n + 1))) },
      (_, i) => {
        const id = S.l[i];
        return i >= n
          ? `<span class="cw"><button class="cup lk" data-a="hblock">${I('key')}<span>${n < 2 ? 'Tier 6' : 'Tier 11'}</span></button></span>`
          : `<span class="cw"><button class="cup ${id ? 'hung' : ''}" data-i="${i}" data-a="hblure" data-v="${i}" ${off ? 'disabled' : ''} aria-label="${id ? esc(lureOf(id).n) + ', set. Tap to change' : 'Add a lure'}">${id ? lureArt(id) : '<b>+</b>'}<span>${id ? esc(lureOf(id).n) : 'Add a lure'}</span></button></span>`;
      }
    ).join('')}</div></section>`;
  };
  // from tier 6 a chart with two dangers can leave a mark on the sea chart: said where the dangers are rolled
  const roughSay = c =>
    c.t < EG.ROUGH_T || !ATL[c.cid] || ATL[c.cid].g || uShutT('sound')
      ? ''
      : `<div class="rgl"><p>${h.rough[c.cid] ? 'This place has its Rough mark.' : c.m.length > 1 ? 'Win it like this and the place gets a Rough mark.' : 'Win it with two dangers and the place gets a Rough mark.'}</p>${uWhat('rough', 'What is that?')}</div>`;
  function rack() {
    const el = q('#hrk'),
      c = cur();
    if (!el) return;
    if (!c || c.free || c.key) {
      el.innerHTML = `<h3>Dangers</h3><p class="dim h2">${!c || c.free ? 'There is nothing to roll without a chart.' : 'This one cannot be changed.'}</p>`;
      return;
    }
    const cst = EG.rollCost(c),
      no = h.dust < cst;
    el.innerHTML = `<h3>Dangers <span>the harder, the more salt and finds</span></h3><div class="ems"><button class="safe" data-a="hbsafe" ${no ? 'disabled' : ''}>${pic(['item/x_salt'], '')}<span class="sp"><b>${h.avoid.length ? 'Roll until safe' : c.r ? 'Roll again' : 'Roll dangers'}</b><small>${no ? `Needs ${num(cst)} salt` : `${num(cst)} of your ${num(h.dust)} salt${h.avoid.length ? ' a roll' : ''}`}</small></span></button></div>${roughSay(c)}`;
  }
  function haul() {
    const el = q('#hhl');
    if (el) el.innerHTML = `<button class="go hd2" data-a="hbhaul" ${cur() ? '' : 'disabled'}>Set out</button>`;
  }
  // rolling: the ember is thrown at the chart, the old lines lift, the new ones arrive one by one
  let busyRoll = 0;
  async function toss() {
    if (calm()) return;
    const a = q('.safe .pic') || q('.safe'),
      b = q('#hcr');
    if (!a || !b) return;
    const r = a.getBoundingClientRect(),
      t = b.getBoundingClientRect(),
      g = document.createElement('span');
    g.innerHTML = `<span class="cp">${pic(['item/x_salt'], '')}</span>`;
    g.style.cssText = `position:fixed;left:${r.left + r.width / 2 - 20}px;top:${r.top}px;width:40px;height:40px;z-index:99;pointer-events:none`;
    g.firstElementChild.style.cssText = 'width:40px;height:40px;display:block';
    document.body.append(g);
    const dx = t.left + t.width * (0.35 + Math.random() * 0.3) - r.left - r.width / 2,
      dy = t.top + t.height * 0.6 - r.top;
    await g
      .animate(
        [
          { transform: 'none' },
          { transform: `translate(${dx * 0.5}px,${dy * 0.75 - 40}px) scale(1.5) rotate(120deg)`, offset: 0.55 },
          { transform: `translate(${dx}px,${dy}px) scale(.5) rotate(260deg)`, opacity: 0.8 }
        ],
        { duration: 230, easing: 'cubic-bezier(.4,0,.9,.6)' }
      )
      .finished.catch(() => {});
    g.remove();
  }
  const flash = k => {
    const s = q('#hsc');
    if (!s || calm()) return;
    s.classList.remove('wash');
    void s.offsetWidth;
    s.style.setProperty('--wc', CUR[k]?.c || '#ffd58a');
    s.classList.add('wash');
  };
  const spentTx = s => (s?.salt ? s.salt + ' salt' : '');
  acts.hbsafe = async () => {
    const c = cur();
    if (!c || busyRoll) return;
    busyRoll = 1;
    const clean = c.r === 2 && !c.m.some(i => h.avoid.includes(i));
    let r;
    if (clean || !h.avoid.length) {
      const a = EG.craftChart(h, c);
      if (!a.ok) r = a;
      else {
        r = EG.rollSafe(h, c, h.avoid);
        r.spent = { salt: (r.spent.salt || 0) + a.spent.salt };
      }
    } else r = EG.rollSafe(h, c, h.avoid);
    const n = Math.round((r.spent?.salt || 0) / EG.rollCost(c));
    if (!n) {
      busyRoll = 0;
      sfx('deny');
      bz('deny');
      toast((r.why || 'Nothing to roll').replace(/\.$/, ''));
      return rack();
    }
    save();
    await toss();
    // every discarded roll flashes past, so the cost is seen as well as counted
    if (!calm())
      for (let i = 0; i < Math.min(5, n - 1); i++) {
        chartFace('', EG.pickMods(2 + ((Math.random() * 2) | 0), c.t));
        flash('flux');
        sfx('step', { x: 0.4 + i * 0.04 });
        await rm(88);
      }
    sfx('craft');
    bz(r.ok ? 'good' : 'deny');
    chartFace('roll');
    flash('flux');
    slate();
    rack();
    busyRoll = 0;
    toast(r.ok ? `Used ${spentTx(r.spent)}` : (r.why || '').replace(/\.$/, ''));
  };
  acts.hbhaul = () => launch();
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('town').hidden && $('ov').hidden && S.dr && tab === 'atlas') {
      S.dr = null;
      drawer();
    }
  });
  // the line rises over the screen, and you are under it
  async function launch() {
    if (S.going) return;
    const c = cur();
    if (!c) return;
    uShr.homeFirst();
    const L = c.free ? [] : lures();
    let M;
    const inf = S.D;
    try {
      M = EG.launch(h, { chart: c, lures: L, course: c.free ? null : (S.crs ?? null) });
    } catch (e) {
      console.error(e);
      M = null;
    }
    if (!M) {
      sfx('deny');
      return toast((EG.why || 'This chart will not open. Try another').replace(/\.$/, ''));
    }
    S.going = 1;
    h.hb = {
      pr: h.hb?.pr,
      lm: h.hb?.lm,
      l: S.l.slice(),
      last: c.cid,
      set: { cid: c.cid, t: c.t, r: c.r, key: S.chO?.key ? 1 : 0, free: c.free || 0 },
      crs: S.crs ?? null,
      c: null
    };
    S.ch = null;
    S.chO = null;
    h.failed = null;
    save();
    sfx('slam');
    bz('rare');
    const art = uOutArt(M);
    art.forEach(uWant);
    // the name stands where the line comes to rest, and the line cuts it. The water waits there only while pictures are still coming, then goes over your head
    root()?.classList.add('going');
    const still = calm(),
      n = M.n || inf?.n || '',
      W = innerWidth,
      H = innerHeight,
      y = Math.round(H * 0.4),
      wd = Math.min(W - 40, 980),
      fs = Math.round(Math.max(34, Math.min(W < 760 ? 60 : 96, H * 0.16, (wd / Math.max(...n.split(' ').map(x => x.length), n.length * 0.56)) * 1.45))),
      T = uTide(still ? 'out still' : 'out', still ? y : H + 40, n, { x: (W - wd) / 2, y: 0, w: wd }, fs, 0),
      w = T.el;
    const ps = w.querySelectorAll('p'),
      top = y - ps[0].offsetHeight + fs * 0.36;
    ps.forEach(p => {
      p.style.top = parseFloat(p.style.top) + top + 'px';
    });
    const e = document.createElement('small');
    e.textContent = M.ep || '';
    e.style.top = y + fs * 0.75 + 22 + 'px';
    w.append(e);
    let ready = art.every(p => U_SET.has(p)),
      read = 0,
      gone = 0;
    const end = () => {
      if (gone || !ready || !read) return;
      gone = 1;
      if (still) return under();
      T.op('small', null, 0, 160);
      T.op('.dp', 0, 1, 260);
      T.op('.wv.w1', null, 1, 110);
      T.op('.ln', null, 0, 160);
      T.go(-70, 310, 'cubic-bezier(.55,0,.8,.55)');
      setTimeout(under, 300);
    };
    const under = () => {
      S.going = 0;
      mapGo(M, []);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          T.op('', 1, 0, still ? 220 : 380).onfinish = () => w.remove();
        })
      );
      setTimeout(() => w.remove(), 1500);
      w.style.pointerEvents = 'none';
    };
    w.onclick = () => {
      read = 1;
      end();
    };
    setTimeout(() => {
      read = 1;
      end();
    }, 940);
    if (!ready)
      Promise.race([Promise.all(art.map(uWant)), new Promise(r => setTimeout(r, 15000))]).then(() => {
        ready = 1;
        end();
      });
    if (still) {
      T.op('', 0, 1, 200);
      T.op('.wv.w1', 0, 0, 0);
      T.op('.wv.w2', 0, 0, 0);
      T.op('.ln', 1, 1, 0);
      return;
    }
    sfx('tide_up');
    T.go(y, 660, 'cubic-bezier(.3,.1,.12,1)');
    T.op('.sk', 0, 1, 420);
    T.op('.up', 0, 1, 300, 60);
    T.op('small', 0, 1, 320, 330);
    T.op('.wv.w1', 1, 0, 420, 460);
    T.op('.wv.w2', 0.4, 0, 420, 400);
    T.op('.ln', 0, 1, 360, 460);
  }

  // ---------- drawers ----------
  function drawer() {
    const el = q('#hdr');
    if (!el) return;
    el.innerHTML = S.dr ? DR[S.dr]() : '';
    if (S.dr) q('.dr', el)?.setAttribute('role', 'group');
  }
  acts.hbclose = () => {
    S.dr = null;
    S.bulk = null;
    S.sel = S.at === 'sea' ? null : S.sel;
    sfx('close');
    if (S.at === 'slip') drawer();
    else if (S.at === 'sea') seaSel(null);
  };
  const the0 = s => s.replace(/^The /, 'the ');
  const xb = '<button class="k-x" data-a="hbclose" aria-label="Close">&times;</button>',
    DR = {},
    dr = (t, s, body, foot = '', x = '') =>
      `<div class="shade" data-a="hbclose"></div><div class="dr"><div class="dh"><div class="sp"><h2>${t}</h2><p>${s}</p></div>${x}${xb}</div>${body}${foot ? `<div class="bar2">${foot}</div>` : ''}</div>`;
  const reDr = () => {
    const y = q('.dr .floor')?.scrollTop,
      x = q('.dr .chips')?.scrollLeft;
    drawer();
    const d = q('.dr');
    if (d) d.style.animation = 'none';
    if (q('.dr .floor')) q('.dr .floor').scrollTop = y || 0;
    if (q('.dr .chips')) q('.dr .chips').scrollLeft = x || 0;
  };
  acts.hblock = () => toast(slots() < 2 ? 'Win a tier 6 chart to set two lures at once' : 'Win a tier 11 chart to set three lures at once');
  acts.hblure = i => {
    S.li = +i;
    S.dr = 'lure';
    sfx('open');
    drawer();
  };
  const keep = () => {
      h.hb = { ...(h.hb || {}), l: S.l.slice() };
    },
    reL = () => {
      keep();
      chartFace();
      slate();
      hooks();
    };
  const ownL = () =>
    Object.keys(h.lures)
      .filter(k => h.lures[k] > 0)
      .map(lureOf)
      .sort((a, b) => a.i - b.i);
  DR.lure = () => {
    const L = ownL();
    return dr(
      'Lures',
      L.length
        ? `Set one and it works on this map. It is used up when you go, whether you win or fall. ${lures().length} of ${slots()} set.`
        : `You have none. About one won map in five leaves a lure, and the Market sells them for about ${uLurePay()} salt.`,
      `<div class="floor lus">${L.map(l => {
        const on = S.l.includes(l.id);
        return `<button class="lu ${on ? 'on' : ''}" data-a="hbset" data-v="${l.id}" aria-pressed="${on}">${lureArt(l.id)}<span class="sp"><b>${esc(l.n)}</b><small>${esc(l.d)}</small></span><span class="k-num">${on ? 'Set' : 'x' + h.lures[l.id]}</span></button>`;
      }).join('')}</div>`,
      uWhat('lure', 'What is a lure?')
    );
  };
  acts.hbset = id => {
    const c = cur();
    if (!c || c.free) return toast('Lures need a chart');
    const at = S.l.indexOf(id);
    if (at >= 0) {
      S.l[at] = null;
      S.li = at;
      sfx('close');
      reL();
      return reDr();
    }
    // two of one kind never work together, so the new one takes the old one's place
    const n = slots(),
      kind = S.l.findIndex(x => x && lk(lureOf(x)) === lk(lureOf(id))),
      free = S.l.slice(0, n).findIndex(x => !x),
      i = kind >= 0 ? kind : S.li >= 0 && S.li < n && !S.l[S.li] ? S.li : free >= 0 ? free : (S.li ?? 0);
    S.l[i] = id;
    S.li = i;
    sfx('equip');
    bz('place');
    reL();
    if (lures().length >= n) {
      S.dr = null;
      drawer();
    } else reDr();
  };

  // ---------- your charts ----------
  const sk = c => [c.cid, c.t, c.r ? c.id : EG.landName(h, c)].join(), // two of the same place on different ground are not the same chart
    stacks = L => {
      const m = new Map();
      for (const c of L) {
        const k = sk(c);
        (m.get(k) || m.set(k, []).get(k)).push(c);
      }
      return [...m.values()].sort((a, b) => b[0].t - a[0].t || b[0].r - a[0].r || place(a[0]).localeCompare(place(b[0])) || sk(a[0]).localeCompare(sk(b[0])));
    };
  const CF = {
    all: ['All', () => 1],
    fresh: ['New places', c => ATL[c.cid] && !h.done[c.cid]],
    fav: ['Favourites', c => h.fav.includes(c.cid)],
    rolled: ['With dangers', c => c.r > 0],
    plain: ['Plain', c => !c.r],
    post: ['For my letters', c => !noPost() && LT().some(l => srcs(l).includes(c.cid) && have(l.id) > 0 && have(l.id) < l.need)]
  };
  const stBtn = (G, a, v, sel = '') => {
    const c = G[0],
      nw = !h.done[c.cid];
    return `<button class="n st r${c.r} ${sel} ${GOAL.moves(h, c) ? 'mv' : ''}" data-a="${a}" data-v="${v}" data-c="${c.id}" aria-label="${esc(place(c))}, tier ${c.t}${G.length > 1 ? ', ' + G.length + ' of them' : ''}"><span class="im">${chPic(c)}</span><span class="tw ${rk(c)}">${c.t}</span>${G.length > 1 ? `<span class="ct">x${G.length}</span>` : ''}<b>${h.fav.includes(c.cid) ? I('pin') : ''}${esc(place(c))}</b><small>${uMw(EG.strength(c)) || (nw ? '' : 'Plain')}</small><small>${[c.r ? pl(c.m.length, 'danger') : '', nw ? '<em>New</em>' : ''].filter(Boolean).join(' ')}</small>${EG.landName(h, c) ? `<small class="lnd">${EG.landName(h, c)}</small>` : ''}${GOAL.moves(h, c) ? '<small class="mvs">Moves you on</small>' : ''}</button>`;
  };
  DR.case = () => {
    const L = h.charts.filter(CF[S.cf][1]),
      G = (S.G = stacks(L)),
      B = S.bulk,
      picked = B ? G.filter(g => B.has(sk(g[0]))).flat() : [],
      sv = picked.reduce((a, c) => a + saltOf(c), 0),
      nf = Object.entries(CF)
        .map(([k, [n, f]]) => [k, n, h.charts.filter(f).length])
        .filter(x => x[0] === 'all' || (x[2] && x[2] < h.charts.length));
    return dr(
      'Charts',
      B ? `${picked.length} selected.` : `Each opens one place, once. You have ${h.charts.length} of ${EG.CAPC}.`,
      `${nf.length > 1 && h.charts.length > 6 ? `<div class="chips">${nf.map(([k, n, c]) => `<button data-a="hbcf" data-v="${k}" class="${S.cf === k ? 'on' : ''}" aria-pressed="${S.cf === k}">${n} ${c}</button>`).join('')}</div>` : ''}<div class="floor">${G.length ? `<div class="stk">${G.map((g, i) => stBtn(g, 'hbtake', i, B?.has(sk(g[0])) ? 'sel' : '')).join('')}</div>` : '<p class="none">No charts here.</p>'}</div>`,
      B
        ? `<button data-a="hbsellc" ${picked.length ? '' : 'disabled'}>Sell<small>${num(sv)} salt</small></button><button data-a="hbrollst" ${picked.length ? '' : 'disabled'}>Roll until safe<small>uses salt</small></button>`
        : '',
      h.charts.length > 3 ? `<button class="k-text" data-a="hbbulk">${B ? 'Cancel' : 'Select'}</button>` : ''
    );
  };
  acts.hbcase = () => {
    S.dr = 'case';
    S.bulk = null;
    if (!h.charts.some(CF[S.cf][1])) S.cf = 'all';
    sfx('open');
    if (S.at !== 'slip') {
      S.at = 'slip';
      draw();
    } else drawer();
  };
  acts.hbcf = k => {
    S.cf = k;
    reDr();
  };
  acts.hbbulk = () => {
    S.bulk = S.bulk ? null : new Set();
    reDr();
  };
  const lay = c => {
    S.crs = null;
    put(c);
    S.dr = null;
    sfx('play');
    bz('place');
    if (S.at === 'slip') {
      fixL();
      drawer();
      S.D = null;
      paintSlip('lay');
    } else go('slip');
  };
  acts.hbtake = i => {
    const g = S.G[i];
    if (!g) return;
    if (S.bulk) {
      const k = sk(g[0]);
      S.bulk.has(k) ? S.bulk.delete(k) : S.bulk.add(k);
      sfx('card');
      return reDr();
    }
    lay(g[0]);
  };
  acts.hbkey = i => {
    const c = keyCh()[i];
    if (!c) return;
    if (!c.ok) {
      sfx('deny');
      return toast(c.why.replace(/\.$/, ''));
    }
    lay(c);
  };
  acts.hbrollst = () => {
    const L = S.G.filter(g => S.bulk.has(sk(g[0]))).flat(),
      r = EG.rollStack(h, L, h.avoid);
    S.bulk = new Set();
    save();
    sfx('craft');
    bz('good');
    S.D = null;
    paintSlip();
    reDr();
    toast(`${r.n} of ${L.length} safe. Used ${spentTx(r.spent) || 'nothing'}${r.why ? '. ' + r.why.replace(/\.$/, '') : ''}`);
  };
  acts.hbsellc = () => {
    const L = S.G.filter(g => S.bulk.has(sk(g[0]))).flat();
    sellRefs(L.map(c => ({ k: 'chart', id: c.id })));
    S.bulk = new Set();
    if (!cur()) put(suggest(), 0);
    S.D = null;
    paintSlip();
    reDr();
  };
  const sellRefs = refs => {
    const b = h.dust;
    try {
      EG.sell(h, refs);
    } catch (e) {
      console.error(e);
    }
    const got = h.dust - b;
    save();
    sfx(got > 0 ? 'got' : 'deny');
    toast(got > 0 ? `Sold for ${num(got)} salt` : 'Nothing was sold');
    return got;
  };

  // ---------- full detail of the chart: every danger, what it pays, and the avoid list ----------
  const AV = 'Mark the dangers your build cannot handle. Roll until safe keeps rolling until none are left.',
    noEmb = () => document.body.classList.contains('gh-rack');
  acts.hbchart = () => {
    const c = cur();
    if (!c) return;
    const D = S.D || info(c),
      L = D.mods;
    sheet(
      `<h2>${esc(c.key ? runName(c) : place(c))}</h2><p class="dim">${subOf(c, D)}${uMightOn() ? `. Strength ${D.s % 1 ? D.s.toFixed(2).replace(/0$/, '') : D.s}: ${wordOf(c, D)}` : ''}</p>${c.key ? `<p style="margin-top:8px">${esc(runSay(c))}</p><div class="hkh" style="margin-top:10px">${needs(c)}</div>` : ''}<p class="shr1">${shoreSay(c, D)}</p>${landSay(D) ? `<p class="shr1">${landSay(D)}</p>` : ''}<div class="wkl2">${c.cid === 'harbour' ? '' : uWikiT('place', c.cid, `About ${esc(the0(place(c)))}`)}${D.aim ? uWikiT('aim', D.aim, `About ${AIMS.INFO[D.aim].n.toLowerCase()}`) : uWikiT('boss', D.boss, `About ${esc(the0(D.bossN))}`)}${D.mods.length ? uWikiT('danger', '', 'About dangers') : ''}</div>${shelf(D)}${c.key ? '' : `<h3 class="sec">Dangers</h3>${L.length ? L.map(m => avRow(m.i, m.text, m)).join('') : `<p class="dim">None on this chart.${noEmb() ? '' : ' Roll some on under Prepare: it gets harder, and pays more.'}</p>`}${noEmb() ? '' : `<h3 class="sec">Avoid list</h3><p class="dim h2">${AV}</p><button style="margin-top:10px;width:100%" data-a="hbavoid">Choose what to avoid (${h.avoid.length})</button>`}`}`
    );
  };
  const payT = i =>
    `${dOf(i).n}. ${{ 0.25: 'A quarter of a tier', 0.5: 'Half a tier', 0.75: 'Three quarters of a tier', 1: 'A tier' }[dOf(i).s] || dOf(i).s + ' tiers'} harder, ${Math.round(dOf(i).s * 2 * CHARTRULES.pay)}% more salt`;
  const avRow = (i, t, m) => {
    const on = h.avoid.includes(i);
    return `<button class="n k-line avr ${on ? 'on' : ''}" data-a="hbav" data-v="${i}" aria-pressed="${on}"><span class="sp"><b>${esc(t)}</b><span class="dim h2">${payT(i)}</span></span><span class="tk">${on ? 'Avoiding' : 'Avoid'}</span></button>`;
  };
  acts.hbavoid = () =>
    sheet(
      `<h2>Avoid list</h2><p class="dim">${AV}</p>${CMOD()
        .map(m => avRow(m.id, m.t))
        .join('')}`
    );
  acts.hbav = i => {
    const k = h.avoid.indexOf(i);
    k >= 0 ? h.avoid.splice(k, 1) : h.avoid.push(i);
    save();
    sfx('card');
    const y = $('sheet').scrollTop,
      b = q(`#sheet [data-a="hbav"][data-v="${i}"]`),
      m = S.D?.mods.find(m => m.i === i),
      all = q('#sheet h2')?.textContent === 'Avoid list';
    if (b) b.outerHTML = avRow(i, !all && m ? m.text : dOf(i).t, all ? 0 : m);
    $('sheet').scrollTop = y;
    if (S.at === 'slip') {
      chartFace();
      rack();
    }
  };

  // ---------- full odds ----------
  const odRow = (art, n, d, p, a = '', v = '') =>
      `<button class="n rw" ${a ? `data-a="${a}" data-v="${v}"` : 'tabindex="-1"'}>${art}<span class="sp"><b>${n}</b>${d}</span><span class="nn">${p}</span></button>`,
    fi = x => `<span class="fi">${x}</span>`;
  acts.hbodds = () => {
    const c = cur();
    if (!c) return;
    const D = S.D || info(c),
      row = (n, v, d) => `<div class="k-line"><span>${n}${d ? `<small>${d}</small>` : ''}</span><b class="k-num">${v}</b></div>`,
      sec = (t, b) => (b ? `<h3 class="sec">${t}</h3>${b}` : '');
    sheet(`<h2>What it pays</h2><p class="dim">${esc(place(c))} at tier ${D.tier}, if you win.</p>${D.warn.map(w => `<p class="dn">${esc(w)}</p>`).join('')}${row('Salt', D.salt, D.mods.length ? `${pl(D.mods.length, 'danger')} counted in` : '')}${row('Something to wear', D.item + '%', D.aim ? '' : 'You see who has it on')}${row('And it is a Named thing', D.named + '%', `One comes within ${Math.max(1, GEAR.PAY.dry - h.dry)} maps at the latest`)}${D.fork ? row('Something on the hard side', 'Sure', 'And a chest with salt') : ''}${uShutT('inks') ? '' : row('An ember', D.ember + '%')}${D.rig ? row('A rig to choose', 'Sure', 'After every third map you win') : ''}${D.free ? '' : row('A chart', 'Sure', 'Often a tier deeper')}
    ${noPost() ? '' : sec('Letters', D.letters.map(x => odRow(fi(rwPic(x.L)), esc(cap(rwText(x.L))), `${Math.min(x.have, x.need)} of ${x.need} letters from ${esc(lo1(x.L.n).replace(/^The /, 'the '))}`, pcs(x.pct), 'hbread', x.L.id)).join(''))}${shelf(D)}`);
  };

  // ================= SAVED SETUPS =================
  const spark = L => {
    const m = Math.max(1, ...L.map(x => Math.abs(x))),
      n = Math.max(L.length, 8),
      w = 300 / n,
      neg = L.some(x => x < 0),
      z = neg ? 36 : 50;
    return `<svg class="pf" viewBox="0 0 300 54" preserveAspectRatio="none" role="img" aria-label="Salt over the last ${L.length} runs">${L.map((x, i) => {
      const hh = Math.max(2, (Math.abs(x) / m) * (x < 0 ? 16 : z - 4));
      return `<rect x="${i * w + 1.5}" y="${x < 0 ? z : z - hh}" width="${w - 3}" height="${hh}" rx="1.5" fill="${x < 0 ? '#ff9b8f' : i === L.length - 1 ? '#f3c677' : '#4d676c'}"/>`;
    }).join('')}<path d="M0 ${z}H300" stroke="#f4ecdc" stroke-opacity=".25" vector-effect="non-scaling-stroke"/></svg>`;
  };
  const hist = i => (h.log || []).filter(x => x.course === i).reverse(),
    avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  DR.course = () => {
    const c = cur();
    return dr(
      'Saved setups',
      'Chart, dangers, lures and Soundings, built again in one tap from what you own.',
      `<div class="floor">${
        h.courses
          .map((c, i) => {
            const P = hist(i).map(x => (x.won ? x.total : 0)),
              st = EG.courseStats?.(h, i),
              runs = st?.runs || 0;
            return `<div class="crs k-in" style="--i:${i}"><div class="row" style="flex-wrap:nowrap"><div class="sp"><h3>${esc(c.n || 'Setup ' + (i + 1))}</h3><span class="dim h2">Tier ${c.t} ${esc(ATL[c.cid]?.n || '')}${c.r === 2 ? ', with dangers' : ''}</span></div><div class="ls">${(c.lures || c.l || []).filter(Boolean).map(lureArt).join('')}</div></div>${P.length ? spark(P.slice(-20)) : ''}${runs ? `<div class="nm9"><div><b>${runs}</b>${runs === 1 ? 'run' : 'runs'}</div><div><b>${st.won}</b>won</div><div><b>${st.turns}</b>turns</div></div>` : ''}<div class="row"><button class="sp" data-a="hbrun" data-v="${i}">Use this setup</button><button class="k-text" data-a="hbdelc" data-v="${i}">Delete</button></div></div>`;
          })
          .join('') || '<p class="none">None saved yet. Choose a chart, prepare it, then save it here.</p>'
      }</div>`,
      c && !c.free ? '<button data-a="hbsavec">Save this setup</button>' : ''
    );
  };
  acts.hbcourses = () => {
    S.dr = 'course';
    sfx('open');
    drawer();
  };
  acts.hbsavec = () => {
    const c = cur();
    if (!c) return;
    const nmz = typeof COURSENAMES !== 'undefined' ? COURSENAMES : [],
      n = nmz.find(x => !h.courses.some(k => k.n === x)) || 'Setup ' + (h.courses.length + 1);
    const o = EG.saveCourse(h, { n, cid: c.cid, t: c.t, r: c.r, free: 0, lures: lures(), avoid: h.avoid.slice(), plan: h.plan });
    if (!o.ok) {
      sfx('deny');
      return toast(o.why);
    }
    S.crs = o.i;
    save();
    sfx('equip');
    bz('good');
    toast(`Saved as ${n}`);
    reDr();
  };
  acts.hbdelc = i => {
    EG.dropCourse(h, +i);
    const dn = c => (c == null || c === +i ? null : c > +i ? c - 1 : c);
    S.crs = dn(S.crs);
    if (h.hb) h.hb.crs = dn(h.hb.crs);
    save();
    sfx('close');
    reDr();
  };
  function runCourse(i) {
    let r;
    try {
      r = EG.runCourse(h, +i);
    } catch (e) {
      console.error(e);
      r = { ok: false, missing: ['a chart'] };
    }
    const st = r.setup || {};
    if (st.chart) {
      S.crs = +i;
      put(st.chart);
      S.l = (st.lures || []).slice();
      fixL();
      save();
    }
    const miss = (r.missing || []).map(x => x.text || x),
      sp = spentTx(r.spent);
    if (miss.length) toast('Missing ' + miss.join(', ').replace(/\.$/, ''));
    else if (sp) toast('Used ' + sp);
    return !!st.chart;
  }
  acts.hbrun = i => {
    const g = runCourse(i);
    if (!g) {
      sfx('deny');
      return;
    }
    sfx('play');
    bz('place');
    S.dr = null;
    S.D = null;
    last = null;
    if (S.at !== 'slip') return go('slip');
    drawer();
    paintSlip('lay');
  };

  // ================= a table you can push around: the sea chart and Soundings =================
  // One canvas draws the whole table. While it moves it only copies a picture made earlier; when it settles, the part in view is drawn again, sharp.
  // The buttons lying over it are invisible: they are there for fingers, the keyboard and screen readers
  class World {
    constructor(view, world, st, o) {
      Object.assign(this, { view, world, st, o, P: new Map(), moved: 0, vx: 0, vy: 0, lt: 0, raf: 0, dirty: 1 });
      this.cv = document.createElement('canvas');
      this.cv.className = 'wcv';
      view.insertBefore(this.cv, world);
      this.x = this.cv.getContext('2d', { alpha: false });
      const v = view;
      v.addEventListener('pointerdown', e => this.down(e));
      v.addEventListener('pointermove', e => this.move(e));
      for (const t of ['pointerup', 'pointercancel', 'pointerleave']) v.addEventListener(t, e => this.up(e));
      v.addEventListener(
        'click',
        e => {
          if (this.moved > 8) {
            e.stopPropagation();
            e.preventDefault();
          }
        },
        true
      );
      v.addEventListener(
        'wheel',
        e => {
          e.preventDefault();
          const r = v.getBoundingClientRect();
          this.zoom(e.deltaY > 0 ? 0.88 : 1.14, e.clientX - r.left, e.clientY - r.top);
        },
        { passive: false }
      );
      this.size();
      this.apply(1);
      new ResizeObserver((_, R) => {
        if (!view.isConnected) return R.disconnect();
        if (view.clientWidth === this.w && view.clientHeight === this.h) return;
        this.size();
        this.apply(1);
      }).observe(view);
    }
    size() {
      this.w = this.view.clientWidth;
      this.h = this.view.clientHeight;
      this.d = Math.min(2.5, window.devicePixelRatio || 1);
      this.cv.width = Math.round(this.w * this.d);
      this.cv.height = Math.round(this.h * this.d);
    }
    apply(sharp) {
      const s = this.st,
        o = this.o;
      s.z = clamp(s.z, o.min, o.max);
      const lx = o.edge ? Math.min(o.lim, Math.max(0, o.edge - this.w / 2 / s.z)) : o.lim,
        ly = o.edge ? Math.min(o.lim, Math.max(0, o.edge - (this.h - (o.pad || 0)) / 2 / s.z)) : o.lim;
      s.x = clamp(s.x, -lx, lx);
      s.y = clamp(s.y, -ly, ly);
      this.tx = this.w / 2 - s.x * s.z;
      this.ty = (this.h - (o.pad || 0)) / 2 - s.y * s.z;
      this.world.style.transform = `translate3d(${this.tx.toFixed(1)}px,${this.ty.toFixed(1)}px,0) scale(${s.z.toFixed(4)})`;
      if (this.k !== s.z) {
        this.k = s.z;
        this.world.style.setProperty('--k', (1 / s.z).toFixed(4));
      }
      clearTimeout(this.mt);
      if (sharp) {
        if (this.moving) {
          this.moving = 0;
          this.world.classList.remove('mv');
        }
        return this.frame(1);
      }
      if (!this.moving) {
        this.moving = 1;
        this.world.classList.add('mv');
      }
      if (!this.rq)
        this.rq = requestAnimationFrame(() => {
          this.rq = 0;
          this.frame(0);
        });
      this.mt = setTimeout(() => this.rest(), 130);
    }
    rest() {
      if (!this.view.isConnected) return;
      if (this.P.size) {
        this.mt = setTimeout(() => this.rest(), 130);
        return;
      }
      this.moving = 0;
      this.world.classList.remove('mv');
      this.frame(1);
    }
    fresh() {
      this.dirty = 1;
      if (this.fq || !this.view.isConnected) return;
      this.fq = requestAnimationFrame(() => {
        this.fq = 0;
        if (this.view.isConnected && !this.moving) this.frame(1);
      });
    }
    bake() {
      const Q = this.o.Q,
        k = Math.min(1.2, 2000 / (2 * Q)),
        c = this.bmp || document.createElement('canvas'),
        x = c.getContext('2d');
      c.width = c.height = Math.round(2 * Q * k);
      x.setTransform(k, 0, 0, k, Q * k, Q * k);
      this.o.paint(x, k);
      this.bmp = c;
      this.dirty = 0;
    }
    frame(sharp) {
      const x = this.x,
        d = this.d,
        z = this.st.z,
        o = this.o;
      clearTimeout(this.bt);
      if (!sharp && this.dirty) this.bake();
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.fillStyle = o.bg || '#0a1417';
      x.fillRect(0, 0, this.cv.width, this.cv.height);
      x.setTransform(z * d, 0, 0, z * d, this.tx * d, this.ty * d);
      if (sharp) {
        x.imageSmoothingQuality = 'high';
        o.paint(x, z * d);
      } else x.drawImage(this.bmp, -o.Q, -o.Q, 2 * o.Q, 2 * o.Q);
      x.setTransform(1, 0, 0, 1, 0, 0);
      o.tags(
        x,
        z,
        (c, X, Y, ax, ay) => {
          const px = (this.tx + X * z) * d,
            py = (this.ty + Y * z) * d;
          if (px > -140 * d && py > -70 * d && px < this.cv.width + 140 * d && py < this.cv.height + 70 * d)
            x.drawImage(c, Math.round(px - c.width * ax), Math.round(py - c.height * ay));
        },
        d
      );
      if (sharp && this.dirty)
        this.bt = setTimeout(() => {
          if (this.dirty && !this.moving && this.view.isConnected) this.bake();
        }, 120);
    }
    zoom(f, px, py) {
      const s = this.st,
        w = this.w,
        hh = this.h - (this.o.pad || 0),
        z0 = s.z;
      s.z = clamp(s.z * f, this.o.min, this.o.max);
      const k = 1 / z0 - 1 / s.z;
      s.x += (px - w / 2) * k;
      s.y += (py - hh / 2) * k;
      this.apply();
    }
    down(e) {
      cancelAnimationFrame(this.raf);
      this.P.set(e.pointerId, [e.clientX, e.clientY]);
      if (this.P.size === 1) this.moved = this.vx = this.vy = 0;
    }
    move(e) {
      const p = this.P.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p[0],
        dy = e.clientY - p[1],
        s = this.st;
      if (this.P.size === 1) {
        this.moved += Math.abs(dx) + Math.abs(dy);
        this.P.set(e.pointerId, [e.clientX, e.clientY]);
        if (this.moved <= 8) return;
        s.x -= dx / s.z;
        s.y -= dy / s.z;
        const t = performance.now(),
          d = Math.max(8, t - this.lt);
        this.vx = this.vx * 0.6 + (dx / d) * 0.4;
        this.vy = this.vy * 0.6 + (dy / d) * 0.4;
        this.lt = t;
        this.apply();
        return;
      }
      const o = [...this.P].find(([i]) => i !== e.pointerId)[1],
        d0 = Math.hypot(p[0] - o[0], p[1] - o[1]),
        d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]),
        r = this.view.getBoundingClientRect();
      this.moved = 99;
      this.P.set(e.pointerId, [e.clientX, e.clientY]);
      this.zoom(d1 / Math.max(1, d0), (e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top);
    }
    up(e) {
      if (!this.P.delete(e.pointerId) || this.P.size || this.moved <= 8 || calm() || performance.now() - this.lt > 60) return;
      let t0 = performance.now();
      const g = t => {
        const d = Math.min(40, t - t0),
          s = this.st;
        t0 = t;
        s.x -= (this.vx * d) / s.z;
        s.y -= (this.vy * d) / s.z;
        this.vx *= Math.pow(0.995, d);
        this.vy *= Math.pow(0.995, d);
        this.apply();
        if (this.view.isConnected && Math.hypot(this.vx, this.vy) > 0.02) this.raf = requestAnimationFrame(g);
      };
      this.raf = requestAnimationFrame(g);
    }
    to(x, y, z, ms = 420) {
      const s = this.st,
        a = { ...s },
        b = { x, y, z: z || s.z };
      cancelAnimationFrame(this.raf);
      if (calm() || !ms) {
        Object.assign(s, b);
        return this.apply(1);
      }
      const t0 = performance.now(),
        g = t => {
          const p = Math.min(1, (t - t0) / ms),
            e = 1 - Math.pow(1 - p, 3);
          for (const k of ['x', 'y', 'z']) s[k] = a[k] + (b[k] - a[k]) * e;
          this.apply();
          if (p < 1 && this.view.isConnected) this.raf = requestAnimationFrame(g);
        };
      this.raf = requestAnimationFrame(g);
    }
  }
  const giW = new Set(),
    gi = p => {
      const m = ART.get(p);
      if (!m && !giW.has(p)) {
        giW.add(p);
        ART.want(p).then(x => {
          if (x) Wd?.fresh();
        });
      }
      return m;
    };
  // things drawn once and kept: a medallion with its shadow, a glow, a painted word
  const KC = new Map(),
    kc = (k, w, hh, f) => {
      let c = KC.get(k);
      if (!c) {
        c = document.createElement('canvas');
        c.width = Math.max(1, Math.ceil(w));
        c.height = Math.max(1, Math.ceil(hh));
        f(c.getContext('2d'), c);
        KC.set(k, c);
      }
      return c;
    };
  document.fonts?.ready.then(() => {
    for (const k of [...KC.keys()]) if (k[0] === 't') KC.delete(k);
    Wd?.fresh();
  });
  const sprite = (p, dim) => {
    const m = gi(p);
    return (
      m &&
      kc('m' + p + (dim ? 1 : 0), 192, 192, x => {
        x.imageSmoothingQuality = 'high';
        const s = Math.min(150 / m.width, 150 / m.height),
          w = m.width * s,
          hh = m.height * s;
        x.drawImage(m, 96 - w / 2, 96 - hh / 2, w, hh);
        if (dim) {
          x.globalCompositeOperation = 'source-atop';
          x.fillStyle = 'rgba(6,20,23,.74)';
          x.fillRect(0, 0, 192, 192);
        }
        const c = document.createElement('canvas');
        c.width = c.height = 192;
        c.getContext('2d').drawImage(x.canvas, 0, 0);
        x.globalCompositeOperation = 'source-over';
        x.clearRect(0, 0, 192, 192);
        x.shadowColor = 'rgba(0,0,0,.65)';
        x.shadowBlur = 13;
        x.shadowOffsetX = 5;
        x.shadowOffsetY = 10;
        x.drawImage(c, 0, 0);
        x.shadowColor = 'transparent';
        x.drawImage(c, 0, 0);
      })
    );
  };
  const glowC = c =>
    kc('g' + c, 128, 128, x => {
      const g = x.createRadialGradient(64, 64, 8, 64, 64, 64);
      g.addColorStop(0, c);
      g.addColorStop(1, c.slice(0, 7) + '00');
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    });
  const SANS = '"Gravetide Text",sans-serif',
    DISP = '"Gravetide Display",serif',
    word = (s, font, fill, d) => {
      const m = kc('tm', 2, 2, () => {}).getContext('2d');
      m.font = font;
      const w = m.measureText(s).width,
        z = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1]);
      return kc(['t', s, font, fill, d].join('|'), (w + 14) * d, (z * 1.5 + 6) * d, x => {
        x.scale(d, d);
        x.font = font;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.lineJoin = 'round';
        x.strokeStyle = '#021013';
        x.globalAlpha = 0.55;
        x.lineWidth = 5;
        x.strokeText(s, w / 2 + 7, z * 0.75 + 3);
        x.globalAlpha = 1;
        x.lineWidth = 2.4;
        x.strokeText(s, w / 2 + 7, z * 0.75 + 3);
        x.fillStyle = fill;
        x.fillText(s, w / 2 + 7, z * 0.75 + 3);
      });
    };
  const pill = (s, bg, ring, fg, d) => {
    const m = kc('tm', 2, 2, () => {}).getContext('2d');
    m.font = '800 13px ' + SANS;
    const w = Math.max(22, m.measureText(s).width + 11);
    return kc(['tp', s, bg, d].join('|'), (w + 6) * d, 25 * d, x => {
      x.scale(d, d);
      x.beginPath();
      x.roundRect(3, 3, w, 19, 9.5);
      x.shadowColor = '#000';
      x.shadowBlur = 3 * d;
      x.shadowOffsetY = d;
      x.fillStyle = bg;
      x.fill();
      x.shadowColor = 'transparent';
      x.lineWidth = 1.5;
      x.strokeStyle = ring;
      x.stroke();
      x.font = '800 13px ' + SANS;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = fg;
      x.fillText(s, w / 2 + 3, 13.2);
    });
  };
  const ropeP = (x, p) => {
    x.lineCap = 'round';
    x.strokeStyle = 'rgba(240,165,82,.16)';
    x.lineWidth = 13;
    x.stroke(p);
    x.strokeStyle = 'rgba(240,165,82,.34)';
    x.lineWidth = 6;
    x.stroke(p);
    x.strokeStyle = '#ffe3b5';
    x.lineWidth = 2.2;
    x.stroke(p);
  };
  const sheetP = (x, p, Q) => {
    const m = gi(p);
    if (m) x.drawImage(m, -Q, -Q, 2 * Q, 2 * Q);
  };
  let Wd = null;
  const VS = {};

  // ================= what three Seals or an Invitation open =================
  const DKEY = { g0: 'x_seal0', g1: 'x_seal1', g2: 'x_seal2', inv: 'x_invite', harbour: 'x_invite' },
    keyImg = k => {
      gi('item/' + DKEY[k]);
      return 'item/' + DKEY[k];
    },
    keyArt = k => pic(['item/' + DKEY[k]], I('key', 'pic'));
  const keysReady = () => keyCh().filter(c => c.ok).length,
    keysSeen = () => Object.values(h.keys).some(Boolean) || h.invd || h.done.tide || ['g0', 'g1', 'g2'].some(g => h.done[g]);
  const runName = c => ({ harbour: "The Harbourmaster's Office", tide: 'The Gravetide' })[c.cid] || nm(c),
    runSay = c =>
      c.cid === 'harbour' ? 'One fight, against the Harbourmaster. An Invitation opens it once.' : 'The last boss. It takes one Seal from each of the three gates.';
  const hold = (k, n) => `<span class="hkho ${n > 0 ? 'on' : ''}" title="${EG.keyName ? EG.keyName(k) : k}">${keyArt(k)}${n > 1 ? `<b>${n}</b>` : ''}</span>`,
    trk = (a, b, s, k = 'var(--lamp)') =>
      `<span class="ktr"><span class="k-track" style="--k:${k}"><i style="width:${Math.min(100, (a / b) * 100)}%"></i></span><span>${s}</span></span>`;
  // what you hold, and what is still wanted
  const needs = c => {
    const K = h.keys;
    if (c.cid === 'harbour') {
      const n = Object.keys(h.rough).length;
      return (
        hold('inv', K.inv) +
        (K.inv
          ? `<span class="ktx">${pl(K.inv, 'invitation')} in hand</span>`
          : h.invd
            ? '<span class="ktx">Tier 16 bosses sometimes carry another</span>'
            : trk(n, INVITE.need, `${n} of ${INVITE.need} Rough marks`))
      );
    }
    const S3 = ['g0', 'g1', 'g2'],
      miss = S3.filter(g => !(K[g] > 0));
    return (
      S3.map(g => hold(g, K[g])).join('') +
      `<span class="ktx">${!miss.length ? 'All three Seals in hand' : miss.length === 3 ? 'Each gate boss leaves one' : `Still needed: ${miss.map(g => ATL[g].n).join(', ')}`}</span>`
    );
  };
  const runFig = c => bossPic(c.cid === 'harbour' ? 9 : ATL[c.cid].boss),
    keyBtn = (c, i) => (c.ok ? `<button class="on" data-a="hbkey" data-v="${i}">Choose this</button>` : '');
  const keyCard = (c, i, k) =>
    `<div class="hkr ${c.ok ? 'ok' : ''}" style="--i:${k}"><span class="hkf">${runFig(c)}</span><div class="hkb"><h3>${esc(runName(c))}</h3><p>${runSay(c)}</p><div class="hkh">${needs(c)}</div>${keyBtn(c, i)}${c.cid === 'harbour' && !c.ok && !h.invd ? uWhat('rough', 'What is a Rough mark?') : ''}</div></div>`;
  DR.keys = () =>
    dr(
      'Keys',
      'Each is one fight at the end of everything.',
      `<div class="floor hkrs">${keyCh()
        .map((c, i) => keyCard(c, i, i))
        .join('')}</div>`
    );
  acts.hbkeys = () => {
    S.dr = 'keys';
    S.sel = null;
    sfx('open');
    if (S.at !== 'slip') {
      S.at = 'slip';
      draw();
    } else drawer();
  };

  function keySel(id, el) {
    const L = keyCh(),
      i = L.findIndex(c => c.cid === id),
      c = L[i];
    if (!c) return;
    el.innerHTML = `<div class="dr keyd" id="locd"><button class="k-x" data-a="hbclose" aria-label="Close">&times;</button>${keyCard(c, i, 0)}</div>`;
    Wd.o.pad = Math.max(0, q('#locd').offsetHeight - 40);
    Wd.dirty = 1;
    Wd.to(SPOT[id].x, SPOT[id].y, Math.max(Wd.st.z, 0.8));
  }
  // on a gate's own page: its Seal
  const gateRow = id => {
    const n = ATL[id];
    return !n.g
      ? ''
      : `<div class="gsp">${n.g === 1 ? `<span class="hkho ${h.keys[id] ? 'on' : ''}">${keyArt(id)}</span><span class="sp">${h.keys[id] ? `<b>You have ${pl(h.keys[id], 'Seal')} from here.</b>` : 'The boss here leaves a <b>Seal</b>.'} One from each gate opens the Gravetide.</span>` : `<span class="sp">${needs(keyCh()[0])}</span>`}</div>`;
  };

  // ================= THE SEA CHART =================
  const R0 = 860,
    sizeOf = n => (n.g === 2 ? 112 : n.g ? 84 : 52),
    wave = (a, b, k = 0.12) => {
      const mx = (a.x + b.x) / 2,
        my = (a.y + b.y) / 2,
        dx = b.x - a.x,
        dy = b.y - a.y,
        s = Math.round(a.x + b.y) & 1 ? 1 : -1;
      return `M${a.x | 0} ${a.y | 0}Q${(mx - dy * k * s) | 0} ${(my + dx * k * s) | 0} ${b.x | 0} ${b.y | 0}`;
    };
  const MK = {
    rough:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500" fill="#5a3b10"/><circle cx="12" cy="12" r="9.500" fill="#d9a94f"/><circle cx="12" cy="12" r="9.500" fill="none" stroke="#fff0c4" stroke-width="1.200"/><path d="M5.500 10q3.200-4 6.500 0t6.500 0M5.500 15q3.200-4 6.500 0t6.500 0" stroke="#4a2c08" stroke-width="2.400" fill="none" stroke-linecap="round"/></svg>',
    done: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#8a6420"/><circle cx="12" cy="12" r="10" fill="none" stroke="#ffe3a0" stroke-width="1.300"/><path d="M7 12.500l3.500 3.500L17.500 8" stroke="#fff3cf" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fav: '<svg viewBox="0 0 24 24"><path d="M5 22V3" stroke="#3a2412" stroke-width="2.600" stroke-linecap="round"/><path d="M5 3l15 4.500L5 13z" fill="#e8543f" stroke="#ffd0b8" stroke-width="1"/></svg>',
    post: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="1.500" fill="#f2e7cc" stroke="#6b5230" stroke-width="1.200"/><path d="M2.500 6l9.500 7.500L21.500 6" fill="none" stroke="#6b5230" stroke-width="1.500"/><circle cx="12" cy="13" r="3" fill="#b8261c"/></svg>',
    rival:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#14262a" stroke="#cfe0da" stroke-width="1.200"/><path d="M7 17L17 6l1 3-8 9z" fill="#eef6f2"/><path d="M6 14l4 4" stroke="#d9a94f" stroke-width="2.600" stroke-linecap="round"/></svg>',
    ch: '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#e3cf9b" stroke="#5a4020" stroke-width="1.300"/><path d="M9 4v14M15 6v14" stroke="#5a4020" stroke-width="1"/></svg>'
  };
  const MKI = {},
    mkI = k => {
      if (!MKI[k]) {
        const m = (MKI[k] = new Image());
        m.onload = () => {
          m.ok = 1;
          for (const q of [...KC.keys()]) if (q.startsWith('tk')) KC.delete(q);
          Wd?.fresh();
        };
        m.src = 'data:image/svg+xml,' + encodeURIComponent(MK[k].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="63" height="63" '));
      }
      return MKI[k];
    },
    marks = (L, d) =>
      kc('tk' + L.join() + d, (L.length * 17 + 8) * d, 26 * d, x => {
        x.scale(d, d);
        x.shadowColor = '#000c';
        x.shadowBlur = 2 * d;
        x.shadowOffsetX = d;
        x.shadowOffsetY = 2 * d;
        L.forEach((k, i) => {
          const m = mkI(k);
          if (m.ok) x.drawImage(m, 2 + i * 17, 2, 21, 21);
        });
      });
  const seen = () => h.seenR || {},
    lettersAtN = id => LT().filter(l => srcs(l).includes(id)),
    wants = id => lettersAtN(id).some(l => h.pin === l.id || (have(l.id) < l.need && have(l.id) * 2 >= l.need));
  function fog(cv, grow = 1) {
    const N = 440,
      x = cv.getContext('2d'),
      k = N / (2 * R0),
      f = ART.get('harbour/fog');
    cv.width = cv.height = N;
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(4,9,12,.5)';
    x.fillRect(0, 0, N, N);
    if (f) {
      x.globalAlpha = 0.12;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.drawImage(f, i * 220, j * 220, 221, 221);
      x.globalAlpha = 0.08;
      x.drawImage(f, -90, -60, 640, 640);
      x.globalAlpha = 1;
    }
    x.globalCompositeOperation = 'destination-out';
    const hole = (n, r, a) => {
      const X = (n.x + R0) * k,
        Y = (n.y + R0) * k,
        g = x.createRadialGradient(X, Y, 0, X, Y, r * k);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(0.5, `rgba(0,0,0,${a * 0.92})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(X - r * k, Y - r * k, 2 * r * k, 2 * r * k);
    };
    for (const n of ATLAS) {
      const nw = n.id === justDone ? grow : 1;
      if (h.done[n.id]) hole(n, 60 + 125 * nw, 1);
      else if (isOpen(h, n.id)) hole(n, 70 + 35 * (justDone && n.adj.includes(justDone) ? grow : 1), 0.95);
      else if (n.g) hole(n, 60, 0.45);
    }
  }
  // the runs that a key opens lie on the chart as the keys themselves
  const SPOT = { harbour: { x: 655, y: 330, s: 100 } },
    spotOn = () => h.keys.inv > 0 || h.invd || Object.keys(h.rough).length > 0;
  V.sea = r => {
    const done = Object.keys(h.done).filter(k => ATL[k]).length,
      best = ATLAS.filter(n => isOpen(h, n.id) && !h.done[n.id]).sort((a, b) => b.tier - a.tier)[0],
      jd = justDone,
      E0 = [[], [], []],
      nw = [];
    const K = Object.fromEntries(keyCh().map(c => [c.cid, c]));
    for (const n of ATLAS)
      for (const a of n.adj)
        if (n.id < a && ATL[a]) {
          const m = ATL[a],
            d = wave(n, m),
            on = h.done[n.id] && h.done[a],
            half = h.done[n.id] || h.done[a];
          E0[on ? 2 : half ? 1 : 0].push(new Path2D(d));
          if (jd && half && (n.id === jd || a === jd))
            nw.push(`<path class="ln new" style="--l:${(Math.hypot(m.x - n.x, m.y - n.y) * 1.08) | 0}" d="${n.id === jd ? d : wave(m, n, -0.12)}"/>`);
        }
    const N = ATLAS.map(n => {
      const o = isOpen(h, n.id),
        d = h.done[n.id];
      return {
        n,
        id: n.id,
        x: n.x,
        y: n.y,
        o,
        d,
        s: sizeOf(n),
        im: medOf(n),
        t: n.g === 2 ? 'Last' : String(n.tier),
        nm: o || n.g ? n.n : '',
        big: n.g || n === best,
        mk: [h.rough?.[n.id] ? 'rough' : '', h.fav.includes(n.id) ? 'fav' : '', o && wants(n.id) ? 'post' : '', seen()[n.id] ? 'rival' : ''].filter(Boolean)
      };
    });
    for (const k in SPOT)
      if (K[k] && spotOn(k))
        N.push({
          id: k,
          ...SPOT[k],
          o: K[k].ok,
          d: K[k].ok,
          key: 1,
          im: keyImg(k),
          t: K[k].ok ? 'Ready' : `${Object.keys(h.rough).length} of ${INVITE.need}`,
          nm: "The Harbourmaster's Office",
          big: 1,
          mk: []
        });
    const at = (n, sz) => n.s * (S.sel === n.id ? 1.28 : 1) * (sz || 1),
      fc = document.createElement('canvas');
    r.innerHTML = `<div class="table" id="tbl"><div class="world" id="wrl">${nw.length ? `<svg style="left:0;top:0" width="1" height="1" fill="none">${nw.join('')}</svg>` : ''}${N.map(n => `<button class="n loc ${n.o ? (n.d ? 'done' : 'open') : 'un'} ${n.n && n.n === best ? 'best' : ''}" data-a="map" data-v="${n.id}" id="lc-${n.id}" style="left:${n.x | 0}px;top:${n.y | 0}px;--s:${n.s}px" tabindex="${n.o || n.key ? 0 : -1}" aria-label="${n.nm || n.n?.n}, ${n.key ? n.t : 'tier ' + n.n.tier}${n.key ? '' : n.d ? ', cleared' : n.o ? ', open' : ', not reached'}${n.mk.includes('rough') ? ', rough' : ''}"></button>`).join('')}</div></div>${flags()}${head('Sea chart', 'Tap a place to see what it holds.', `<span class="cnt2"><b>${done}</b> of ${ATLAS.length}</span>`)}<div class="low"><button data-a="hbgo" data-v="sound" class="snd">Soundings${canS() ? `<i class="bdg">${pts()}</i>` : ''}</button>${keysSeen() ? `<button data-a="hbkeys">Keys${keysReady() ? `<i class="bdg">${keysReady()}</i>` : ''}</button>` : ''}</div><div id="hdr"></div>`;
    const f = (S.sel && (ATL[S.sel] || SPOT[S.sel])) || (jd && ATL[jd]) || best || ATL.tide;
    if (!VS.sea || VS.sea.h !== h) VS.sea = { x: f.x * 0.86, y: f.y * 0.86, z: innerWidth < 700 ? 0.92 : 1.05, h };
    const paint = x => {
        sheetP(x, 'harbour/seachart', R0);
        x.drawImage(fc, -R0 + 6, -R0 + 6, 2 * R0 - 12, 2 * R0 - 12);
        x.lineCap = 'round';
        x.strokeStyle = 'rgba(226,236,236,.16)';
        x.lineWidth = 1.2;
        x.setLineDash([]);
        for (const p of E0[0]) x.stroke(p);
        x.strokeStyle = 'rgba(242,237,226,.62)';
        x.lineWidth = 1.5;
        x.setLineDash([]);
        for (const p of E0[1]) x.stroke(p);
        x.setLineDash([]);
        for (const p of E0[2]) ropeP(x, p);
        for (const n of N) {
          const s = at(n),
            m = sprite(n.im, !n.o) || sprite('ui/med_' + (n.n?.bio ?? 0), !n.o),
            q = s * 1.28;
          if (n.o && (n.key || S.sel === n.id)) x.drawImage(glowC('#ffcf8a88'), n.x - s, n.y - s, 2 * s, 2 * s);
          if (m) x.drawImage(m, n.x - q / 2, n.y - q / 2, q, q);
        }
      },
      tags = (x, z, put2, d) => {
        for (const n of N) {
          const s = at(n),
            me = S.sel === n.id,
            on = me || ((n.big || z > 1.2) && !S.sel);
          if (n.mk.length) put2(marks(n.mk, d), n.x, n.y - s / 2 + 9 / z, 0.5, 1);
          put2(
            pill(n.t, n.o ? (n.d && !n.key ? '#0b1215' : '#efe7d6') : '#080d10', '#0000', n.o ? (n.d && !n.key ? '#f2ede2' : '#0a1114') : '#74807f', d),
            n.x,
            n.y + s / 2 - 9 / z,
            0.5,
            0
          );
          if (on && n.nm) put2(word(n.nm, '700 15px ' + SANS, n.o ? '#f4ecdc' : '#b9c3c0', d), n.x, n.y + s / 2 + 11 / z, 0.5, 0);
        }
      };
    fog(fc, jd ? 0 : 1);
    Wd = new World(q('#tbl'), q('#wrl'), VS.sea, {
      min: Math.max(0.3, innerWidth / 2 / R0),
      /* on a wide screen the paper reaches both sides */ max: 2.2,
      lim: 800,
      edge: R0 - 4,
      Q: R0 + 40,
      paint,
      tags
    });
    const W0 = Wd;
    ART.want('harbour/fog').then(() => {
      if (Wd !== W0) return;
      if (!jd || calm()) {
        fog(fc);
        justDone = null;
        return W0.fresh();
      }
      const t0 = performance.now(),
        g = t => {
          const p = Math.min(1, (t - t0) / 1300);
          justDone = jd;
          fog(fc, 1 - Math.pow(1 - p, 3));
          W0.fresh();
          if (p < 1 && Wd === W0 && W0.view.isConnected) requestAnimationFrame(g);
          else justDone = null;
        };
      requestAnimationFrame(g);
    });
    if (S.sel) seaSel(S.sel);
  };
  function seaSel(id) {
    S.sel = id;
    qa('.loc.sel').forEach(x => x.classList.remove('sel'));
    const el = q('#hdr');
    if (!el) return;
    if (!id) {
      if (Wd) {
        Wd.o.pad = 0;
        Wd.dirty = 1;
        Wd.apply(1);
      }
      el.innerHTML = '';
      return;
    }
    if (!ATL[id]) return keySel(id, el);
    const n = ATL[id],
      o = isOpen(h, id),
      d = h.done[id];
    q('#lc-' + id)?.classList.add('sel');
    const all = h.charts.filter(c => c.cid === id).sort((a, b) => b.t - a.t || b.r - a.r),
      G = stacks(all),
      c0 = all[0] || EG.freeRun(h, id),
      D = o ? info(c0, []) : null,
      LL = lettersAtN(id),
      pin = h.pin;
    const lt = noPost()
        ? ''
        : LL.slice(0, 2)
            .map(L => {
              const x = D?.letters?.find(y => (y.L?.id || y.L) === L.id);
              return `<div class="plt">${odRow(fi(rwPic(L)), esc(cap(rwText(L))), `Letters from ${esc(lo1(L.n).replace(/^The /, 'the '))}`, `${Math.min(have(L.id), L.need)}/${L.need}<small>${x ? pcs(x.pct) + ' a run' : L.min > c0.t ? 'from tier ' + L.min : ''}</small>`, 'hbread', L.id)}</div>`;
            })
            .join(''),
      open = !!h.hb?.lm;
    const more = `${D ? shelf(D) + (D.aim ? '' : uWikiT('boss', D.boss, `About ${esc(the0(D.bossN))}`)) : ''}${n.g ? '' : `<div class="tgl"><button class="${h.fav.includes(id) ? 'on' : ''}" data-a="hbfav" data-v="${id}">${h.fav.includes(id) ? 'Favourite' : 'Make favourite'}<small>its charts drop more often</small></button><button data-a="what" data-v="rough" class="${h.rough?.[id] ? 'on' : ''}">${h.rough?.[id] ? 'Rough mark earned' : 'No Rough mark yet'}<small>what is that?</small></button></div>`}`;
    const act = !o
      ? ''
      : all.length
        ? `<button class="go" data-a="hbuse" data-v="${id}">Use the tier ${all[0].t} chart</button><button class="k-text" data-a="hbwalk" data-v="${id}">Go without a chart, for half the pay</button>`
        : n.g
          ? `<button class="go" data-a="hbuse" data-v="${id}">Choose this place</button>`
          : `<button class="go" data-a="hbwalk" data-v="${id}">Go without a chart</button><p class="dim h2" style="text-align:center;margin-top:8px">You have no chart for it, so it pays half.</p>`;
    el.innerHTML = `<div class="dr locd" id="locd"><div class="dh"><span class="md">${pic([medOf(n)])}</span><div class="sp"><h2>${n.n}</h2><p>${[n.g === 2 ? '' : `Tier ${n.tier}`, BIOMES[n.bio].n, o ? '' : BOSSES[n.boss]?.n].filter(Boolean).join(DOT)} ${n.g ? uMw(n.tier) : o ? wordOf(c0, D) : uMw(n.tier)}</p></div>${uWikiB('place', id, n.n)}${xb}</div><div class="in">${o ? `${EPI[n.i] ? `<p class="ep">${EPI[n.i]}</p>` : ''}<p class="shr1">${shoreSay(c0, D, 1)}</p>${landSay(D) ? `<p class="shr1 lnd">${landSay(D)}</p>` : ''}${lt}` : `<p style="margin:2px 0 8px">${id === 'tide' ? 'Opens when you have cleared all three gates.' : 'Clear a place next to it first.'}</p>`}${gateRow(id)}${o ? `<button class="n mor" data-a="hbmore" aria-expanded="${open}">More about this place<span aria-hidden="true">&rsaquo;</span></button>${open ? `<div class="mob">${more}</div>` : ''}` : ''}</div>${act ? `<div class="act">${act}</div>` : ''}</div>`;
    const dh = q('#locd').offsetHeight;
    if (Wd) {
      Wd.o.pad = Math.max(0, dh - 40);
      Wd.dirty = 1;
      Wd.to(n.x, n.y - 14, Math.max(Wd.st.z, 0.8));
    }
  }
  acts.hbmore = () => {
    const b = (h.hb = h.hb || {});
    b.lm = b.lm ? 0 : 1;
    save();
    sfx(b.lm ? 'open' : 'close');
    if (S.sel) seaSel(S.sel);
    const d = q('#locd');
    if (d) d.style.animation = 'none';
  };
  acts.hbfav = id => {
    const i = h.fav.indexOf(id);
    if (i >= 0) h.fav.splice(i, 1);
    else {
      if (h.fav.length >= 3) {
        h.fav.shift();
        toast('You can have three. The oldest was removed');
      }
      h.fav.push(id);
      bz('place');
    }
    save();
    sfx('equip');
    const s = S.sel;
    draw();
    if (s && !q('#locd')) seaSel(s);
    const d = q('#locd');
    if (d) d.style.animation = 'none';
  };
  acts.hbuse = id => {
    const L = h.charts.filter(c => c.cid === id).sort((a, b) => b.t - a.t || b.r - a.r),
      k = keyCh().find(c => c.cid === id && c.ok);
    if (!L[0] && !k && id === 'tide') {
      sfx('deny');
      return toast('It takes a Seal from each of the three gates');
    }
    const c = L[0] || k || EG.freeRun(h, id);
    S.crs = null;
    put(c);
    sfx('play');
    go('slip');
  };
  acts.hbwalk = id => {
    S.crs = null;
    put(EG.freeRun(h, id));
    sfx('play');
    go('slip');
  };

  // ================= LETTERS =================
  const LF = {
      have: ['Started', l => have(l.id) > 0],
      near: ['In reach', l => srcs(l).some(k => isOpen(h, k))],
      kept: ['For Kept items', l => l.rw?.k === 'kept'],
      all: ['All', () => 1]
    },
    rot = (i, a = 1.6) => (((i * 37) % 11) / 5 - 1) * a;
  const pips = (n, of) =>
    `<span class="pp ${n >= of ? 'full' : ''}" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const setBtn = (L, i) => {
    const n = have(L.id),
      f = n >= L.need,
      w = cap(rwText(L));
    return `<button class="set ${f ? 'full' : ''} ${f && !i ? 'best' : ''} k-in" style="--i:${Math.min(i, 9)}" data-a="hbread" data-v="${L.id}" aria-label="${esc(w)}, ${Math.min(n, L.need)} of ${L.need} letters from ${esc(L.n)}">${fi(rwPic(L))}<span class="sp"><b>${esc(w)}</b><small>Letters from ${esc(lo1(L.n).replace(/^The /, 'the '))}</small>${pips(n, L.need)}</span><span class="hv">${f ? 'Trade' : `${n}<small>/${L.need}</small>`}</span>${h.pin === L.id ? `<span class="pinn">${I('pin')}</span>` : ''}</button>`;
  };
  V.post = r => {
    if (S.lf === 'have' && !LT().some(LF.have[1])) S.lf = 'near';
    const L = LT()
      .filter(LF[S.lf][1])
      .sort((a, b) => (have(b.id) >= b.need) - (have(a.id) >= a.need) || have(b.id) / b.need - have(a.id) / a.need || a.min - b.min);
    r.innerHTML = `${placeBg('office')}<div class="office">${flags()}${head('Letters', 'Collect a set, then trade it for the item shown.')}<div class="tabs2"><div class="k-tabs">${Object.entries(
      LF
    )
      .map(([k, [n]]) => `<button data-a="hblf" data-v="${k}" aria-pressed="${S.lf === k}">${n}</button>`)
      .join(
        ''
      )}</div></div><div class="desk"><div class="sets">${L.map(setBtn).join('')}</div>${L.length ? '' : '<p class="none">Nothing here yet. Letters drop on maps.</p>'}</div></div>`;
  };
  acts.hblf = k => {
    S.lf = k;
    draw();
  };
  const over = (html, cls = '') => {
      q('.hbx')?.remove();
      const o = document.createElement('div');
      o.className = 'hbx ' + cls;
      o.setAttribute('role', 'dialog');
      o.setAttribute('aria-modal', 'true');
      o.tabIndex = -1;
      o.innerHTML = html;
      document.body.append(o);
      o.focus({ preventScroll: true });
      return o;
    },
    unover = () => {
      const o = q('.hbx');
      if (!o) return;
      if (calm()) return o.remove();
      o.style.pointerEvents = 'none';
      o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170 }).onfinish = () => o.remove();
    };
  document.addEventListener(
    'keydown',
    e => {
      const o = q('.hbx');
      if (!o) return;
      if (e.key === 'Escape' && !o.dataset.lock) {
        e.stopPropagation();
        unover();
      }
      if (e.key === 'Tab') {
        const L = qa('button:not(:disabled)', o);
        if (!L.length) return;
        const i = L.indexOf(document.activeElement);
        if (i < 0 || (e.shiftKey ? i === 0 : i === L.length - 1)) {
          e.preventDefault();
          L[e.shiftKey ? L.length - 1 : 0].focus();
        }
      }
    },
    true
  );
  acts.hbx = () => {
    sfx('close');
    unover();
  };
  // under the prize: what it does for this character, said before the letters are given away
  const payMore = L => {
    const r = EG.pays(h, L),
      li = it =>
        GEAR.lines(it, P0.K.s)
          .map(t => `<p class="h2">${esc(t)}</p>`)
          .join('');
    if (r.k === 'named')
      return r.us.map(u => `<div class="pym">${r.us.length > 1 ? `<b>${esc(named(u).n)}</b>` : ''}${li(GEAR.named(u, Math.max(named(u).t, top())))}</div>`).join('');
    if (r.k === 'kept') return `<div class="pym">${li(GEAR.kept(r.i, Math.max(16, top())))}</div>`;
    return r.d ? `<div class="pym"><p class="h2">${esc(r.d)}</p></div>` : '';
  };
  acts.hbread = id => {
    const L = letOf(id);
    if (!L) return;
    if (!$('ov').hidden) shut();
    const n = have(id),
      f = n >= L.need,
      S0 = srcs(L),
      sp = S0.find(k => isOpen(h, k)),
      where = S0.length
        ? S0.map(k => ATL[k]?.n)
            .filter(Boolean)
            .join(', ')
        : '';
    sfx('open');
    const o = over(
      `<div class="mid"><div class="letter k-in">${U_SET.has('letter/' + L.id) && !ART.get('letter/' + L.id) ? '' : `<div class="pi">${letPic(L)}</div>`}<p class="bd">${esc(L.t)}</p><p class="sg">${esc(L.n)}</p></div><div class="offer k-in" style="--i:1"><div class="row" style="flex-wrap:nowrap;gap:14px">${fi(rwPic(L))}<div class="sp"><small>${f ? 'Ready to trade for' : `${L.need - n} more to trade for`}</small><h3>${esc(cap(rwText(L)))}</h3>${pips(n, L.need)}</div></div>${payMore(L)}<p class="h2">Found at <b>${esc(where)}</b>${L.min > 1 ? `, tier ${L.min} or deeper` : ''}.</p></div></div><div class="acts2">${f ? `<button class="go" data-a="hbhand" data-v="${id}">Trade the set</button>` : sp ? `<button class="sp" data-a="hbseek" data-v="${sp}">Show me where</button>` : ''}<button data-a="hbpin" data-v="${id}" class="${h.pin === id ? 'on' : ''}">${h.pin === id ? 'Pinned' : 'Pin'}</button>${uWikiB('letter', id, L.n)}<button data-a="hbx">Close</button></div>`
    );
    o.addEventListener('click', e => {
      if (e.target === o || e.target.classList.contains('mid')) acts.hbx();
    });
  };
  acts.hbseek = id => {
    unover();
    S.sel = id;
    S.at = 'sea';
    draw();
  };
  acts.hbpin = id => {
    EG.pin(h, id);
    save();
    sfx('equip');
    bz('place');
    if (h.pin) toast('Pinned. The Market sells one of these');
    acts.hbread(id);
    if (S.at === 'post') {
      const y = q('.desk')?.scrollTop;
      draw();
      if (q('.desk')) q('.desk').scrollTop = y;
    }
  };
  // the hand-in: the set is gathered, sealed, opened
  acts.hbhand = id => {
    const L = letOf(id);
    let r;
    try {
      r = EG.handIn(h, id);
    } catch (e) {
      console.error(e);
      r = { ok: false };
    }
    if (!r.ok) {
      sfx('deny');
      return toast(r.why || 'You need the whole set');
    }
    changed();
    save();
    const w = r.reward || {},
      it = w.item;
    let art = rwPic(L),
      n = rwText(L),
      rr = 2,
      sub = '';
    if (it) {
      rr = it.r;
    } else if (w.cur) {
      art = em(w.cur);
      n = `${w.n} ${CUR[w.cur].n}${w.n > 1 ? 's' : ''}`;
    } else if (w.key) {
      art = `<span class="p3">${['g0', 'g1', 'g2'].map(k => `<span>${keyArt(k)}</span>`).join('')}</span>`;
      sub = 'Together they open the Gravetide.';
    } else if (w.lures) {
      art = lureArt(w.lures);
      n = manyOf(w.n, lureOf(w.lures).n);
      sub = `${w.n > 1 ? 'Lures, one for each map' : 'A lure, for one map'}. ${lureOf(w.lures).d}`;
    } else if (w.rigs) {
      art = `<span class="p3">${w.rigs.map(k => `<span>${pic([uRigArt(k)])}</span>`).join('')}</span>`;
      n = [...w.rigs.map(k => RIGS[k].n), ...(w.more ? [w.more > 1 ? `${w.more} Rising Embers` : 'a Rising Ember'] : [])].join(' and ');
      sub = w.rigs.length ? 'They wait for you in Skills.' : GEAR.EMBER.zenith.d;
      if (!w.rigs.length) art = em('zenith');
    }
    const o = over(
      `<div class="cere r${rr}" style="position:absolute;inset:0;--rc:color-mix(in srgb,var(--r) 24%,#0000)"><div class="rays"></div><div class="pile">${Array.from({ length: Math.min(9, L.need) }, (_, i) => `<i style="--i:${i};--ro:${rot(i + 2, 9).toFixed(1)}deg;--tx:${rot(i, 7).toFixed(0)}px;--ty:${rot(i + 4, 6).toFixed(0)}px;--sx:${(i % 2 ? -1 : 1) * (90 + i * 26)}"></i>`).join('')}</div></div>`
    );
    o.dataset.lock = 1;
    const C0 = q('.cere', o);
    let st = 0;
    const N = Math.min(9, L.need),
      t = [],
      at = (f, ms) => t.push(setTimeout(f, calm() ? 0 : ms));
    const open = () => {
      if (st > 1) return;
      st = 2;
      t.forEach(clearTimeout);
      C0.classList.add('open');
      setTimeout(
        () => {
          unover();
          if (!$('town').hidden) town();
          uPrize.show(it ? uPrize.item(it) : { r: 2, z: 3, art: `<span class="big">${art}</span>`, n, lines: [sub], kind: 'For the whole set' });
        },
        calm() ? 0 : 420
      );
    };
    for (let i = 0; i < N; i++)
      at(
        () => {
          sfx('card', { x: 0.3 + 0.05 * i });
          bz('tap');
        },
        105 * i + 120
      );
    at(
      () => {
        if (st) return;
        st = 1;
        const s = document.createElement('div');
        s.className = 'sealb';
        C0.append(s);
        setTimeout(
          () => {
            sfx('slam');
            bz('place');
            C0.classList.add('shake');
          },
          calm() ? 0 : 300
        );
      },
      105 * N + 420
    );
    at(open, 105 * N + 1500);
    C0.onclick = open;
  };
  // ================= SOUNDINGS =================
  const SGR = () => (typeof SGROUPS !== 'undefined' ? SGROUPS : []),
    sN = () => EG.sNodes || [],
    sOf = id => SOUNDING[id],
    onS = () => new Set(EG.plan ? EG.plan(h)?.nodes || h.plans[h.plan].nodes : h.plans[h.plan].nodes),
    sIc = { letters: 'letters', charts: 'charts', vault: 'vault', embers: 'embers', dangers: 'warn', captains: 'skull', home: 'slip' },
    ty = n => n.type || n.t || 'small',
    cost = n => n.cost ?? n.c ?? 1;
  const sHit = n => {
    const t = S.q.trim().toLowerCase();
    return t && (n.n + ' ' + (n.d || '') + ' ' + (SGR().find(g => g.g === n.g)?.n || '')).toLowerCase().includes(t);
  };
  V.sound = r => {
    const on = onS(),
      N = sN(),
      pairs = EG.sLinks?.length ? EG.sLinks : N.flatMap(n => (n.links || []).filter(a => n.id < a).map(a => [n.id, a])),
      LN = pairs.map(p => [sOf(p[0]), sOf(p[1])]).filter(p => p[0] && p[1]),
      sz = n => ({ key: 66, notable: 50, start: 74 })[ty(n)] || 30,
      isOn = n => on.has(n.id) || ty(n) === 'start',
      can = new Set(N.filter(n => !isOn(n) && (n.links || []).some(a => sOf(a) && isOn(sOf(a)))).map(n => n.id)),
      Q = Math.max(700, ...N.map(n => Math.max(Math.abs(n.x), Math.abs(n.y)) + 170)),
      gl = {};
    for (const k in sIc) gl[k] = new Path2D(IC[sIc[k]]);
    const wl = SGR()
      .map(g => {
        const M = N.filter(n => n.g === g.g);
        return M.length && { n: g.n, k: `${M.filter(n => on.has(n.id)).length} of ${M.length}`, x: avg(M.map(n => n.x)), y: Math.min(...M.map(n => n.y)) - 24 };
      })
      .filter(Boolean);
    r.innerHTML = `<div class="table sea2" id="tbl"><div class="world" id="wrl">${N.map(n => `<button class="n sn" id="sn-${n.id}" data-a="hbsn" data-v="${n.id}" style="left:${n.x}px;top:${n.y}px;--s:${sz(n)}px" aria-label="${esc(n.n)}. ${esc(n.d || '')}${isOn(n) ? '. Taken' : ''}"></button>`).join('')}</div></div>${flags()}${head('Soundings', 'Where and how you farm: these count on every map.')}<div class="top2"><button data-a="hbgo" data-v="sea">&lsaquo; Sea chart</button><div class="srch">${I('find')}<input type="search" id="sq" placeholder="Find" value="${esc(S.q)}" aria-label="Find a chart passive"></div><div class="plans" role="group" aria-label="Plan"><span>Plan</span>${[0, 1, 2].map(i => `<button data-a="hbplan" data-v="${i}" class="${h.plan === i ? 'on' : ''}" aria-pressed="${h.plan === i}" aria-label="Plan ${i + 1}">${i + 1}</button>`).join('')}</div></div><div class="sbar" id="sbar"></div>`;
    const paint = x => {
        sheetP(x, 'harbour/sound', Q);
        const P = new Set(S.pv || []),
          lineP = (a, b) => {
            const p = new Path2D();
            p.moveTo(a.x, a.y);
            p.lineTo(b.x, b.y);
            return p;
          };
        for (const [a, b] of LN) {
          const p = lineP(a, b);
          if (isOn(a) && isOn(b)) ropeP(x, p);
          else {
            x.strokeStyle = '#020405';
            x.lineWidth = 6.5;
            x.stroke(p);
            x.strokeStyle = '#4a3216';
            x.lineWidth = 4.4;
            x.stroke(p);
            x.strokeStyle = isOn(a) || isOn(b) ? '#c9944f' : '#17403a';
            x.lineWidth = 1.8;
            x.stroke(p);
          }
          if ((P.has(a.id) || isOn(a)) && (P.has(b.id) || isOn(b)) && (P.has(a.id) || P.has(b.id))) {
            x.strokeStyle = '#ffe3b5';
            x.lineWidth = 2.6;
            x.setLineDash([7, 7]);
            x.stroke(p);
            x.setLineDash([]);
          }
        }
        for (const n of N) {
          const o = isOn(n),
            T = ty(n),
            s = sz(n) * (S.sn === n.id ? 1.4 : 1),
            find = S.q.trim(),
            hit = find && sHit(n),
            g = P.has(n.id) ? '#ffd89abb' : hit ? '#ffffffaa' : o ? '#ffb45a66' : can.has(n.id) ? '#e8f4f444' : '',
            m = sprite(T === 'start' ? 'ui/med_tide' : `ui/node_${T === 'key' ? 'key' : T === 'notable' ? 'notable' : 'small'}${o ? '_on' : ''}`),
            q = s * 1.28;
          x.globalAlpha = find && !hit ? 0.28 : 1;
          if (g) x.drawImage(glowC(g), n.x - s * 0.95, n.y - s * 0.95, s * 1.9, s * 1.9);
          if (m) x.drawImage(m, n.x - q / 2, n.y - q / 2, q, q);
          if (gl[n.g] && T !== 'small' && T !== 'start') {
            const k = (s * 0.38) / 24;
            x.save();
            x.translate(n.x - 12 * k, n.y - 12 * k);
            x.scale(k, k);
            x.fillStyle = o ? '#2a1503' : '#cfdadb';
            x.fill(gl[n.g], 'evenodd');
            x.restore();
          }
        }
        x.globalAlpha = 1;
      },
      tags = (x, z, put2, d) => {
        for (const g of wl) {
          put2(word(g.n, '400 23px ' + DISP, '#f2ede2', d), g.x, g.y - 13 / z, 0.5, 1);
          put2(word(g.k, '600 13px ' + SANS, '#a9b1b0', d), g.x, g.y + 5 / z, 0.5, 1);
        }
      };
    if (!VS.sound || VS.sound.h !== h) VS.sound = { x: 0, y: -245, z: innerWidth < 700 ? 0.62 : 0.85, h };
    Wd = new World(q('#tbl'), q('#wrl'), VS.sound, { min: 0.24, max: 2, lim: Q - 60, pad: 70, Q: Q + 40, bg: '#05090b', paint, tags });
    const inp = q('#sq');
    inp.oninput = () => {
      S.q = inp.value;
      const first = S.q.trim().length > 2 && N.find(sHit);
      Wd.fresh();
      if (first) Wd.to(first.x, first.y, 0.8);
      sbar();
    };
    sbar();
  };
  const sPath = id => {
    try {
      const p = EG.sPath(h, id);
      return Array.isArray(p) ? p.map(x => x.id || x) : p?.path || [];
    } catch (e) {
      return [];
    }
  };
  function sbar() {
    const el = q('#sbar');
    if (!el) return;
    const p = pts(),
      n = S.sn && sOf(S.sn),
      on = onS();
    S.pv = null;
    Wd?.fresh();
    if (!n) {
      const hits = S.q.trim() ? sN().filter(sHit).length : 0;
      el.innerHTML = `<div class="row"><div class="sp"><h3>${S.q.trim() ? pl(hits, 'match', 'matches') : p > 0 ? pl(p, 'point') + ' to spend' : 'No points to spend'}</h3><p class="dim h2">Each new place gives a point, and every second <button class="kw" data-a="what" data-v="rough">Rough mark</button>. Refunds are free.</p></div>${on.size > 1 ? '<button data-a="hbsref">Refund all</button>' : ''}</div>`;
      return;
    }
    const has = on.has(n.id),
      P = has ? [] : sPath(n.id).filter(id => !on.has(id)),
      ct = P.reduce((a, id) => a + cost(sOf(id)), 0),
      g = SGR().find(x => x.g === n.g);
    S.pv = P;
    const free = ty(n) === 'start';
    el.innerHTML = `<div class="row" style="align-items:end"><div class="sp">${g ? `<span class="k-lab">${g.n}${ty(n) === 'key' ? ', keystone' : ty(n) === 'notable' ? ', notable' : ''}</span>` : ''}<h3>${esc(n.n)}</h3><p class="h2" style="margin-top:3px">${esc(n.d || '')}</p></div>${uWikiB('sounding', n.id === 's0' ? '' : n.id, n.n)}${free ? '' : has ? `<button data-a="hbsgo" data-v="${n.id}">Refund</button>` : `<button class="${ct <= p && P.length ? 'go' : ''}" style="flex:none" data-a="hbsgo" data-v="${n.id}" ${P.length && ct <= p ? '' : 'disabled'}>${P.length > 1 ? `Take ${P.length}` : 'Take it'}<small>${ct} of ${pl(p, 'point')}</small></button>`}</div>`;
  }
  acts.hbsn = id => {
    S.sn = S.sn === id ? null : id;
    sfx('card');
    sbar();
  };
  acts.hbsgo = async id => {
    const on = onS();
    if (on.has(id)) {
      const r = EG.sToggle(h, id);
      if (!r.ok) {
        sfx('deny');
        return toast(r?.why || 'Another mark depends on it');
      }
      sfx('close');
      save();
      S.sn = id;
      return draw();
    }
    const t = EG.sTake(h, id);
    if (!t.ok) {
      sfx('deny');
      return toast(t.why);
    }
    const P = t.took;
    save();
    bz('good');
    draw();
    for (let i = 0; i < P.length; i++) {
      const e = q('#sn-' + P[i]);
      if (e && !calm()) {
        e.classList.add('pop');
        setTimeout(() => e.classList.remove('pop'), 700);
      }
      sfx(i === P.length - 1 ? 'craft' : 'step', { x: 0.3 + i * 0.1 });
      await rm(90);
    }
  };
  acts.hbplan = i => {
    if (EG.plan) EG.plan(h, +i);
    h.plan = +i;
    S.sn = null;
    save();
    sfx('tab');
    draw();
    toast(`Plan ${+i + 1}`);
  };
  acts.hbsref = () => {
    EG.sClear(h);
    S.sn = null;
    save();
    sfx('close');
    draw();
  };

  // ================= MARKET =================
  const chObj = c => `<span class="fi">${chPic(c)}<span class="tw ${rk(c)}">${c.t}</span></span>`;
  const offArt = o => {
    const k = o.k,
      id = o.id;
    return k === 'cur'
      ? em(id)
      : k === 'lure'
        ? lureArt(id)
        : k === 'letter'
          ? id
            ? envArt(letOf(id))
            : `<span class="fi envq"><span class="pic"></span>${I('pin')}</span>`
          : k === 'chart'
            ? chObj(o.c)
            : k === 'rig'
              ? uRigPic(id)
              : k === 'item'
                ? `<span class="k-well r${o.it.r}">${itArt(o.it)}${uTierTag(o.it)}</span>`
                : I('all', 'pic');
  };
  // what it is, in one line, for the strip at the foot
  const offSay = o =>
    o.k === 'cur'
      ? CUR[o.id].d
      : o.k === 'lure'
        ? `A lure. ${LURE[o.id].d} It works on one map with a chart, then it is gone.`
        : o.k === 'rig'
          ? RIGS[o.id].d
          : o.k === 'chart'
            ? `Tier ${o.c.t}${o.c.m.length ? ': ' + o.c.m.map(m => CHARTMOD[m].t.toLowerCase()).join('. ') : ', no dangers'}.`
            : o.k === 'letter'
              ? `For ${rwText(letOf(o.id))}.`
              : '';
  const offWiki = o => {
    const q = { item: ['item', o.it?.id], rig: ['rig', o.id], lure: ['lure', o.id], cur: ['ember', o.id], letter: ['letter', o.id], chart: ['place', o.c?.cid] }[o.k];
    return !q
      ? ''
      : o.k === 'item'
        ? uWikiB(...['hbase', 'kept', 'named', 'base'].map((k, i) => [k, [o.it.h ? o.it.b : null, o.it.kp, o.it.u, o.it.b][i]]).find(x => x[1] != null), offName(o))
        : uWikiB(...q, offName(o));
  };
  const offName = o => EG.offerName(o),
    offCost = o => o.price ?? 0;
  const wr = (o, i, a, tag, cls = '') =>
    `<button class="n wr ${cls}" data-a="${a}" data-v="${i}" ${o.sold || o.got ? 'disabled' : ''}><span class="fi">${offArt(o)}</span><span class="nm3">${esc(offName(o))}</span>${tag}</button>`;
  const price = (v, no = 0) => `<span class="price ${no ? 'no' : ''}">${v}</span>`,
    MT = {
      stall: [
        'Buy',
        () => {
          const n = EG.restockIn(h);
          return n ? `New stock in ${pl(n, 'map')}.` : 'New stock after every 5 maps.';
        }
      ],
      sell: ['Sell', () => 'Tap an item to sell it for salt.']
    };
  V.market = r => {
    const O = (S.O = EG.market(h));
    let body = '';
    if (!MT[S.mk]) S.mk = 'stall';
    if (S.mk === 'stall') {
      const o = O[S.by],
        c = o?.k === 'item' && !o.sold ? uTchange(o.it) : null;
      body = `<div class="wares">${O.map((o, i) => (noPost() && o.k === 'letter' ? '' : wr(o, i, 'hbbuy', o.sold ? price('Sold', 1) : o.k === 'letter' && !o.id ? price('Open Letters', 1) : price(num(offCost(o)), offCost(o) > h.dust), (o.sold ? 'sold' : '') + (S.by === i ? ' sel' : '')))).join('')}</div>${o && !o.sold ? `<div class="mkt1"><div class="sp"><b>${esc(offName(o))}</b>${offWiki(o)}${c ? `<small>${uKindSay(o.it)}</small>${uChgHtml(c)}` : `<p>${esc(offSay(o))}</p>`}</div><button class="go" data-a="hbpay" data-v="${S.by}" ${offCost(o) > h.dust ? 'disabled' : ''}>Buy<small>${offCost(o) > h.dust ? `${num(offCost(o) - h.dust)} salt short` : num(offCost(o)) + ' salt'}</small></button></div>` : ''}`;
    }
    if (S.mk === 'sell') {
      const bag = h.bag.filter(i => i.r < 4).sort((x, y) => x.t - y.t || x.r - y.r),
        low = bag.filter(dull),
        lv = low.reduce((t, i) => t + GEAR.sell(i), 0),
        ex = shallow(),
        ev = ex.reduce((t, c) => t + saltOf(c), 0);
      body = `${low.length + ex.length ? `<div class="row" style="align-items:stretch;margin-bottom:14px">${low.length ? `<button class="sp" data-a="hbsellg">Sell ${pl(low.length, 'old item')}<small>${num(lv)} salt</small></button>` : ''}${ex.length ? `<button class="sp" data-a="hbsello">Sell ${pl(ex.length, 'low chart')}<small>${num(ev)} salt</small></button>` : ''}</div>` : ''}<div class="wares sm">${bag.map(i => `<button class="n wr" data-a="hbsell1" data-v="${i.id}" aria-label="Sell ${esc(GEAR.itemName(i))}, tier ${i.t}"><span class="k-well r${i.r}">${itArt(i)}</span>${price(num(GEAR.sell(i)))}</button>`).join('')}</div>${bag.length ? '' : '<p class="none">Your bag is empty.</p>'}`;
    }
    r.innerHTML = `${placeBg('market')}<div class="office">${flags()}${head('Market', MT[S.mk][1](), `<span id="msalt"><img src="assets/item/x_salt.webp" alt="Salt" width="28" height="28"><span class="salt k-num">${num(h.dust)}</span></span>`)}<div class="tabs2"><div class="k-tabs">${Object.entries(
      MT
    )
      .map(([k, [n]]) => `<button data-a="hbmk" data-v="${k}" aria-pressed="${S.mk === k}">${n}</button>`)
      .join('')}</div></div><div class="desk">${body}</div></div>`;
  };
  const reM = () => {
    const y = q('.desk')?.scrollTop;
    draw();
    if (q('.desk')) q('.desk').scrollTop = y || 0;
  };
  acts.hbmk = k => {
    S.mk = k;
    S.by = null;
    draw();
  };
  // the first tap shows it, the button buys it
  acts.hbbuy = i => {
    const o = S.O[i];
    if (!o) return;
    if (o.k === 'letter' && !o.id) return acts.hbgo('post');
    S.by = S.by === +i ? null : +i;
    sfx('card');
    reM();
    q('.mkt1')?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  };
  acts.hbpay = i => {
    const o = S.O[i],
      was = h.dust,
      r = EG.buy(h, +i);
    if (!r.ok) {
      sfx('deny');
      bz('deny');
      return toast(r.why.replace(/\.$/, ''));
    }
    S.by = null;
    changed();
    save();
    sfx('equip');
    bz('good');
    town();
    const s = q('#msalt .salt');
    if (s) uCount(s, h.dust, was, 500);
    toast(`Bought ${offName(o)}`);
  };
  // charts well below you, but never one you favour, have salted, drowned, waxed, or run as a course
  const shallow = () => h.charts.filter(c => c.t < top() - 3 && !h.fav.includes(c.cid) && h.done[c.cid] && !h.courses.some(k => k.cid === c.cid && k.t === c.t));
  // old: found, a good deal below what is worn in its place, and already looked at
  const dull = i => i.r < 3 && !i.nw && !inBuild(h, i).length && uTslots(i).every(s => (uTin(s)?.t || 0) > i.t + 1);
  acts.hbsell1 = id => {
    const i = h.bag.find(x => x.id == id);
    if (!i || i.r > 3) return;
    if (!dull(i) && S.s1 !== id) {
      S.s1 = id;
      sfx('card');
      return toast(`Tap again to sell ${GEAR.itemName(i)}`);
    }
    S.s1 = null;
    sellRefs([{ k: 'item', id: i.id }]);
    changed();
    town();
  };
  acts.hbsellg = () => {
    sellRefs(h.bag.filter(dull).map(i => ({ k: 'item', id: i.id })));
    changed();
    town();
  };
  acts.hbsello = () => {
    sellRefs(shallow().map(c => ({ k: 'chart', id: c.id })));
    reM();
  };

  // ================= COLLECTION =================
  const keptN = i => h.ledger.k[i] || 0;
  V.ledger = r => {
    const T = [
      ['k', 'Kept'],
      ['u', 'Named'],
      ['l', 'Letters'],
      ['b', 'Bosses'],
      ...(FOLK.met() ? [['p', 'People']] : [])
    ];
    let body = '',
      n = 0,
      of = 0;
    if (S.lg === 'k') {
      const K = KP();
      of = K.length;
      n = K.filter((k, i) => keptN(i)).length;
      body = `<div class="shr">${K.slice(0, 9)
        .map(
          (k, i) =>
            `<button class="n nic ${keptN(i) ? 'got' : ''}" style="--i:${i}" data-a="hbkp" data-v="${i}" aria-label="${esc(k.n)}${keptN(i) ? ', found' : ', not found'}"><span class="fi">${kPic(k)}</span></button>`
        )
        .join('')}</div>`;
    }
    if (S.lg === 'u') {
      const g = h.ledger?.u || {},
        L = Object.values(GEAR.NAMED)
          .filter(u => GEAR.forWhom(u, h.cls) || g[u.i])
          .sort((a, b) => a.t - b.t || a.i - b.i);
      of = L.length;
      n = L.filter(u => g[u.i]).length;
      body = `<div class="wall">${L.map(u => `<button class="n wi ${g[u.i] ? 'got' : ''}" style="--r:var(--r3);--g:${g[u.i] ? 1 : 0}" data-a="hbuq" data-v="${u.i}" aria-label="${g[u.i] ? esc(u.n) : 'Not found yet'}"><span class="fi">${uPicOf(u)}</span>${g[u.i] > 1 ? `<small>${g[u.i]}</small>` : ''}</button>`).join('')}</div>`;
    }
    if (S.lg === 'p') ({ body, n, of } = FOLK.book());
    if (S.lg === 'l') {
      const L = LT(),
        dn = h.ledger?.l || {};
      of = L.length;
      n = L.filter(l => dn[l.id] > 0).length;
      body = `<div class="wall" style="grid-template-columns:repeat(auto-fill,minmax(100px,1fr))">${L.map(l => `<button class="n wi ${have(l.id) || dn[l.id] ? 'got' : ''}" style="aspect-ratio:1.350;--r:#e8d9b4;--g:${dn[l.id] ? 1 : 0}" data-a="hbread" data-v="${l.id}" aria-label="${esc(l.n)}">${letPic(l)}<small>${Math.min(have(l.id), l.need)}/${l.need}</small></button>`).join('')}</div>`;
    }
    if (S.lg === 'b') {
      const g = h.ledger?.b || {},
        L = BOSSES.map((b, i) => ({
          id: i,
          n: b.n,
          d: b.d,
          art: ['mon/' + b.art],
          c: g[i] || 0,
          us: (b.u || [])
            .map(n => Object.values(GEAR.NAMED).find(u => u.n === n))
            .filter(u => u && GEAR.forWhom(u, h.cls))
            .map(u => u.i)
        }));
      of = L.length;
      n = L.filter(x => x.c).length;
      body = figs(L, 'b');
    }
    const say = {
      k: 'There are nine. Tap one to see where it comes from.',
      u: 'Tap one to see what it does and where to look for it.',
      l: 'Every set of letters. Tap one to read it.',
      b: 'Every boss, and what he is known for.',
      p: 'Everybody you found in danger out there.'
    }[S.lg];
    r.innerHTML = `${placeBg('ledger')}<div class="office">${flags()}${head('Collection', say, `<span class="cnt2"><b>${n}</b> of ${of}</span>`)}<div class="tabs2"><div class="k-tabs ${T.length > 5 ? 'six' : ''}">${T.map(([k, n]) => `<button data-a="hblg" data-v="${k}" ${k === 'l' ? 'class="plt"' : ''} aria-pressed="${S.lg === k}">${n}</button>`).join('')}</div></div><div class="desk">${body}</div></div>`;
  };
  const figs = L =>
    `<div class="figs">${L.map(
      (x, i) =>
        `<div class="fig k-in ${x.c ? 'got' : ''}" style="--i:${Math.min(i, 9)}"><span class="fi">${pic(x.art, I('skull'))}</span><div class="sp"><h3>${x.c ? esc(x.n) : 'Not met yet'}</h3>${x.c ? `<p class="dim h2">${esc(x.d)}</p><p class="h2 bt">Beaten ${x.c === 1 ? 'once' : x.c + ' times'}</p>` : ''}${
          x.us?.length
            ? `<div class="uw">${x.us
                .slice(0, 4)
                .map(u => {
                  const g = h.ledger?.u?.[u];
                  return `<button class="n wi ${g ? 'got' : ''}" data-a="hbuq" data-v="${u}" aria-label="${g ? esc(named(u).n) : 'Not found yet'}">${fi(uPicOf(named(u)))}</button>`;
                })
                .join('')}</div>`
            : ''
        }</div>${x.c ? uWikiB('boss', x.id, x.n) : ''}</div>`
    ).join('')}</div>`;
  acts.hblg = k => {
    S.lg = k;
    draw();
  };
  const what = (it, r) => ({ kind: GEAR.SLOT[r === 'ring' ? 'ring1' : r]?.[0].toLowerCase() || r }),
    src = (k, i) =>
      EG.ledger(h)
        .find(x => x.k === k)
        .items.find(x => x.id === i)
        ?.src.filter(t => !noPost() || !/letters from/.test(t)) || [];
  acts.hbkp = i => {
    i = +i;
    const k = KP()[i],
      g = keptN(i);
    if (!k) return;
    const it = GEAR.kept(i, 16),
      L = LT().find(l => l.rw.k === 'kept' && l.rw.i === i);
    sfx(g ? 'boon' : 'open');
    over(
      `<div class="mid r4" style="text-align:center;max-width:440px"><div style="position:relative;width:min(58vw,240px);margin:14px auto 0;aspect-ratio:1;display:grid;place-items:center"><span style="position:absolute;inset:-12%;background:radial-gradient(closest-side,${g ? '#dffcff55' : '#7fdcff2b'},#0000)"></span><span class="${g ? '' : 'sil'}" style="position:relative;width:100%;height:100%;${g ? 'filter:drop-shadow(0 0 22px #dffcff88)' : ''}">${kPic(k)}</span></div><h1 style="font-size:clamp(25px,7.4vw,34px);text-wrap:balance;margin:8px 0 2px">${esc(k.n)}</h1><p class="dim h2">Kept ${what(it, GEAR.kind(it)).kind}${g ? `. You have found ${g}` : '. Not found yet'}</p><div style="margin:14px 0 10px">${GEAR.lines(
        it,
        P0.K.s
      )
        .map(t => `<p style="font:700 18px/1.3 var(--sans);color:#f4ffff;margin:6px 0">${esc(t)}</p>`)
        .join('')}</div><div class="k-hair"></div><div style="text-align:left">${src('k', i)
        .map(t => `<p class="h2" style="display:flex;gap:9px;margin:7px 0"><span style="color:var(--thread);flex:none">${I('pin')}</span><span>${esc(t)}</span></p>`)
        .join(
          ''
        )}</div><div class="acts2">${L && !noPost() ? `<button data-a="hbread" data-v="${L.id}">Its letters</button>` : ''}${uWikiB('kept', i, k.n)}<button class="sp" data-a="hbx">Close</button></div></div>`
    );
  };
  acts.hbuq = i => {
    const u = named(i),
      g = h.ledger.u[i] || 0;
    if (!u) return;
    const it = GEAR.named(u.i, Math.max(u.t, top())),
      at = ATLAS.filter(n => BOSSES[n.boss].u?.includes(u.n) && isOpen(h, n.id)).pop();
    sheet(
      `<div class="wkr" style="display:flex;gap:14px;align-items:center;padding-right:48px">${uWikiB('named', u.i, u.n)}<span class="k-well r3" style="width:clamp(76px,24vw,104px);flex:none">${uPicOf(u)}</span><div class="sp"><h2 class="nmx" style="--r:var(--r3);color:var(--r3);font-size:clamp(22px,6.4vw,28px)">${esc(u.n)}</h2><span class="dim">Named ${what(it, GEAR.kind(it)).kind}${
        u.cls
          ? ` for the ${u.cls
              .split(',')
              .map(k => CLASSES[k].n)
              .join(' or the ')}`
          : ''
      }, ${g ? `found ${g === 1 ? 'once' : g + ' times'}` : 'not found yet'}</span></div></div><div style="margin:14px 0">${GEAR.lines(it, P0.K.s)
        .map(t => `<p>${uKw(esc(t))}</p>`)
        .join('')}</div>${u.say ? `<p class="fla" style="text-align:left">${esc(u.say)}</p>` : ''}<div class="k-hair"></div><h3>Where to look</h3>${src('u', u.i)
        .map(t => `<div class="k-line"><span>${esc(t)}</span></div>`)
        .join('')}${at ? `<button style="width:100%;margin-top:12px" data-a="hbseek2" data-v="${at.id}">Show ${at.n} on the sea chart</button>` : ''}`,
      'cloth'
    );
  };

  acts.hbseek2 = id => {
    shut();
    S.sel = id;
    S.at = 'sea';
    tab === 'atlas' ? draw() : town('atlas');
  };

  // ================= taking over the Harbour tab =================
  vAtlas = () => {
    EG.migrate(h);
    if (S.at === 'sea' && S.next) S.at = 'slip';
    S.next = 0;
    show();
  };
  acts.map = id => {
    if (S.at !== 'sea' || !root()) {
      S.at = 'sea';
      S.sel = id;
      if (tab !== 'atlas' || $('town').hidden) return town('atlas');
      return draw();
    }
    sfx('open');
    seaSel(id);
  };
  acts.atlaspass = () => {
    S.at = 'sound';
    tab === 'atlas' ? draw() : town('atlas');
  };
  const d0 = acts.done;
  acts.done = v => {
    S.at = 'slip';
    S.next = 1;
    S.ch = null;
    S.chO = null;
    S.laid = 1;
    d0(v);
  };
  // Run it again: the same place at the same depth, the same lures
  globalThis.uAgain = () => {
    const s = h.hb?.set,
      i = h.hb?.crs;
    S.h = h;
    S.at = 'slip';
    S.sel = null;
    let g = 0;
    if (i != null && h.courses[i]) g = runCourse(i);
    if (!g && s) {
      S.crs = null;
      const c = s.free
        ? EG.freeRun(h, s.cid)
        : s.key
          ? keyCh().find(k => k.cid === s.cid && k.ok) || suggest()
          : h.charts.filter(c => c.cid === s.cid).sort((a, b) => Math.abs(a.t - s.t) - Math.abs(b.t - s.t))[0] ||
            h.charts.slice().sort((a, b) => Math.abs(a.t - s.t) - Math.abs(b.t - s.t))[0] ||
            (ATL[s.cid] ? EG.freeRun(h, s.cid) : null);
      if (c && !s.free && c.cid !== s.cid) toast(`No chart left for ${ATL[s.cid]?.n || 'it'}, so this is ${place(c)}`);
      if (c) put(c);
      S.l = (h.hb.l || []).slice();
      fixL();
    }
    S.laid = 1;
    draw();
  };
  // after a fall, one button that is a fight again. The same place at the same tier if he still holds a chart for it (a chart is spent when you set out), or else the one the road asks for: g, uGoal.
  // Only a chart without dangers, and no lures: what costs him something, or makes it harder, is looked at on Set out first. null: the old way, by Set out
  globalThis.uStraight = g => {
    const s = h.hb?.set,
      ok = c => c && h.charts.includes(c) && !c.m.length && !c.kp && ATL[c.cid] && !ATL[c.cid].g,
      same = s && !s.free && !s.key && h.charts.find(c => ok(c) && c.cid === s.cid && c.t === s.t && (c.r || 0) === (s.r || 0)),
      c = same || (ok(g?.chart) && g.chart);
    uStraight.go = null;
    if (!c) return null;
    uStraight.go = () => {
      S.h = h;
      S.at = 'slip';
      S.sel = S.crs = null;
      put(c);
      const was = (h.hb?.l || []).slice();
      S.l = [];
      S.laid = 1;
      draw();
      launch();
      h.hb.l = was; /* what he had set for another time stays set */
      save();
    };
    return { c, say: same ? 'Try again' : `Straight to tier ${c.t}`, n: ATL[c.cid].n };
  };
  // on to a new place: its chart if you hold one, a plain walk if not
  acts.nextm = id => {
    takeGem();
    shut();
    S.h = h;
    S.at = 'slip';
    S.crs = null;
    const L = h.charts.filter(c => c.cid === id).sort((a, b) => b.t - a.t || b.r - a.r);
    put(L[0] || EG.freeRun(h, id));
    if (L[0]) {
      S.l = (h.hb?.l || []).slice();
      fixL();
    }
    town('atlas');
  };
  for (const k of ['g0', 'g1', 'g2', 'inv']) uWant('item/' + DKEY[k]);
  for (const p of ['envelope', 'seal']) ART.want('harbour/' + p);
  return {
    S,
    go,
    draw,
    prep,
    put,
    info,
    suggest,
    cur,
    open: k => {
      S.at = k;
      tab === 'atlas' && !$('town').hidden ? draw() : town('atlas');
    },
    course: runCourse
  };
})();
if (h && !$('town').hidden && tab === 'atlas') town('atlas');
