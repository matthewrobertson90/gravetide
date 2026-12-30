'use strict';
// GRAVETIDE 11: somebody in danger. On about one map in four a person with a name is caught by the water close to one of the packs, and has three turns. No screen in here. Loaded after aims.js.
//   Which map, and who: PEOPLE.mark (EG.build) from the chart and from who has been met. Where: only when the pack wakes, three to five steps from where you stand then, on the side they are on (come).
//   Safe: you, your hired hand or one of your dead stands next to them at any moment, or the pack is beaten in time. Up the rope and gone. Nobody attacks them, they stand in nobody's way, there is nothing to guard.
//   S.soul = { id, n, y, c, t (turns left, this one too), st: wait safe lost }, plain data. One a map, and it stays on S until the map is over.
//   h.folk = { id: safe | lost | rest }. h.folkNew: who has come home and has not been shown yet. h.folkGift: what somebody offers, one of up to three, waiting. h.folkOwe: who will offer something after that. h.folkAt: the count of maps
if (typeof module !== 'undefined') Object.assign(globalThis, require('./engine.js'));
const PEOPLE = (() => {
  const X = {},
    K = (X.K = {
      from: 3, // maps won before the first of them
      turns: 3,
      near: 3, // steps until you stand next to them: from, to, and if there is no such square
      far: 5,
      any: [2, 9],
      p: t => (t < 4 ? 28 : 46), // percent of the maps that could have somebody. From tier 4 a third of them ask for something else (aims.js)
      sure: 6, // never more maps than this without anybody
      back: 3, // maps before somebody lost can be met again
      ghost: 25,
      bounty: 0.35, // of the map's salt
      late: 9, // cards from this level on are not taught to somebody
      old: 7 // below this one
    });
  // n, job, g (her, him), where: goes on after the name and a comma. call: what they shout. thanks: when they are up the rope. lost: when you meet them again among the drowned
  X.list = [
    { id: 'hetty', n: 'Hetty Blythe', g: 'her', job: 'laundress', where: 'on a sinking roof', kind: 'card', call: 'The slates are going! Over here!', thanks: 'I went back for my mother’s irons. I had to leave them.', lost: 'Her sleeves are rolled up for work.' },
    { id: 'joseph', n: 'Joseph Akers', g: 'him', job: 'carter', where: 'on an overturned cart', kind: 'helper', call: 'My leg is caught! Can you reach me?', thanks: 'The leg will mend. If you see a grey mare, she answers to Duchess.', lost: 'He has a halter wound round one wrist.' },
    { id: 'elsie', n: 'Elsie Dunmore', g: 'her', job: 'schoolteacher', where: 'on a floating pew', kind: 'favour', call: 'The pew’s going over! Please hurry!', thanks: 'I came for the school register. There are thirty names in it.', lost: 'The school register is buttoned inside her coat.' },
    { id: 'walter', n: 'Walter Goss', g: 'him', job: 'ferry clerk', where: 'up a broken mast', kind: 'card', call: 'The mast is splitting under me!', thanks: 'I was up there since noon. My wife will have gone to the quay.', lost: 'He has that day’s tickets in his hand.' },
    { id: 'bridie', n: 'Bridie Kell', g: 'her', job: 'oyster seller', where: 'holding on to a lamp post', kind: 'helper', call: 'Don’t go past! I’m up here!', thanks: 'I sold oysters under that lamp for twenty years.', lost: 'She carries her basket level, as if it were full.' },
    { id: 'miriam', n: 'Dr Miriam Ellacott', g: 'her', job: 'doctor', where: 'on top of a carriage', kind: 'favour', call: 'The horses are gone and it’s moving!', thanks: 'I was on my way to a patient. Which way is Reedbank?', lost: 'Her bag is shut, and everything in it is dry.' },
    { id: 'fergus', n: 'Fergus Tait', g: 'him', job: 'chimney sweep', where: 'on a leaning chimney', kind: 'card', call: 'It’s leaning! I can feel it move!', thanks: 'I swept that chimney every spring. The nest in it was empty.', lost: 'The water has not washed the soot off him.' },
    { id: 'nora', n: 'Nora Pennick', g: 'her', job: 'baker', where: 'on a floating shop counter', kind: 'helper', call: 'I can’t swim! I never learned!', thanks: 'I light the oven at four. Come by and there will be a loaf.', lost: 'There is flour in the seams of her apron.' },
    { id: 'gwen', n: 'Gwen Arkell', g: 'her', job: 'net dryer', where: 'in a boat with no oars', kind: 'favour', call: 'There’s a hole in the boat!', thanks: 'I thought it was my brother’s boat. It has the same blue stripe.', lost: 'She looks into every boat she passes.' },
    { id: 'isaac', n: 'Isaac Thorley', g: 'him', job: 'clockmender', where: 'on a window ledge', kind: 'card', call: 'The water’s at the sill! Hurry!', thanks: 'I came to stop the clock. It has kept the children awake for a week.', lost: 'His watch is still going.' },
    { id: 'maud', n: 'Maud Fairlie', g: 'her', job: 'midwife', where: 'on the last step of a stair', kind: 'helper', call: 'There’s one step left and I’m on it!', thanks: 'I left the kettle on at the Carters’. The baby is a girl.', lost: 'She turns her head whenever somebody calls out.' },
    { id: 'percy', n: 'Percy Lambourne', g: 'him', job: 'piano tuner', where: 'on top of a piano', kind: 'favour', call: 'It won’t float for long! Help!', thanks: 'Only two notes had gone. I would have liked to finish it.', lost: 'A tuning key sticks out of his top pocket.' },
    { id: 'cora', n: 'Cora Whitlock', g: 'her', job: 'omnibus driver', where: 'on the roof of an omnibus', kind: 'card', call: 'All the way up! On the roof!', thanks: 'I counted eleven passengers off before me. Did they get home?', lost: 'She holds her hands as if she had the reins.' },
    { id: 'luke', n: 'Luke Sorrell', g: 'him', job: 'gravedigger', where: 'on a stone angel', kind: 'helper', call: 'The ground’s gone soft! I’m up here!', thanks: 'My spade is still down there. I will go back for it in daylight.', lost: 'His hands are folded on his chest when he stands still.' },
    { id: 'edmund', n: 'Edmund Sayle', g: 'him', job: 'beekeeper', where: 'on a stack of beehives', kind: 'favour', call: 'They’re too cold to sting! Come on!', thanks: 'The queen is alive. I have her in a matchbox.', lost: 'There is a matchbox in his closed hand.' },
    { id: 'hugh', n: 'Hugh Dacre', g: 'him', job: 'signalman', where: 'on a signal ladder', kind: 'card', call: 'The ladder’s coming away!', thanks: 'The green lamp was lit. I put it out, so no boat follows it in.', lost: 'He raises one arm, as he did to stop the boats.' },
    { id: 'phoebe', n: 'Phoebe Larch', g: 'her', job: 'night nurse', where: 'on a hospital bed', kind: 'helper', call: 'The bed’s going down! Can you see me?', thanks: 'The ward is empty. I looked in every bed to be sure.', lost: 'Her watch is pinned upside down, so that she can read it.' },
    { id: 'sarah', n: 'Sarah Linnet', g: 'her', job: 'seamstress', where: 'in the top of a pear tree', kind: 'favour', call: 'The branch is cracking! Please!', thanks: 'There was one pear left on it. You have it.', lost: 'She has a row of pins along her collar.' },
    { id: 'tobias', n: 'Tobias Wray', g: 'him', job: 'cooper', where: 'on a floating barrel', kind: 'card', call: 'It’s letting in water! Throw me something!', thanks: 'I made that barrel the year I was married. I would like it back.', lost: 'He carries three iron hoops over his shoulder.' },
    { id: 'ines', n: 'Ines Carvalho', g: 'her', job: 'ship’s cook', where: 'on an upturned boat', kind: 'helper', call: 'My hands are slipping! Be quick!', thanks: 'I cooked for nine men on that boat. Tell me who else you found.', lost: 'She has a ladle pushed through her belt.' },
    { id: 'george', n: 'George Ambrose', g: 'him', job: 'toy seller', where: 'on a shop sign', kind: 'favour', call: 'Up here, on the sign! It’s swinging!', thanks: 'My grandson asked for the tin drum in the window. I got it.', lost: 'A tin drum hangs round his neck.' },
    { id: 'rosa', n: 'Rosa Delmar', g: 'her', job: 'singer', where: 'in a theatre box', kind: 'card', call: 'The stairs have gone! Look up!', thanks: 'I sang to stay awake. I have no voice left to thank you with.', lost: 'Her mouth still makes the words of a song.' },
    { id: 'samuel', n: 'Samuel Treece', g: 'him', job: 'night watchman', where: 'on the arm of a crane', kind: 'helper', call: 'I’m on the crane! It’s tipping!', thanks: 'I watched this quay for nine winters. Tonight I am going to bed.', lost: 'He holds up a lantern that has been out for years.' },
    { id: 'alice', n: 'Alice Penhale', g: 'her', job: 'bookbinder', where: 'on a floating bookcase', kind: 'favour', call: 'Never mind the books! Take my hand!', thanks: 'I saved one of them. It was the nearest, and it is about knots.', lost: 'She holds a book, and there are no words left in it.' }
  ];
  const BY = (X.by = Object.fromEntries(X.list.map(p => [p.id, p]))),
    own = (o, k) => Object.prototype.hasOwnProperty.call(o, k),
    Ob = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
    Ar = v => (Array.isArray(v) ? v : []),
    // luck that belongs to a chart: the same chart, the same answer
    dice = (k, n) => {
      let t = Math.imul((k ^ Math.imul(n, 0x9e3779b1)) | 0, 0x5bd1e995);
      t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d);
      return ((t ^ (t >>> 13)) >>> 0) / 4294967296;
    };

  // ---------- a character's half ----------
  X.fresh = () => ({ folk: {}, folkNew: [], folkGift: null, folkOwe: [], folkAt: { n: 0, last: 0, lost: {} } });
  const at = h => (h.folkAt?.lost ? h.folkAt : (h.folkAt = X.fresh().folkAt));
  X.mend = h => {
    const f = Ob(h.folk),
      a = Ob(h.folkAt),
      N = v => (Number.isFinite(v) ? Math.max(0, Math.min(1e6, Math.floor(v))) : 0),
      ids = L => [...new Set(Ar(L).filter(k => typeof k === 'string' && own(BY, k) && h.folk[k] === 'safe'))];
    h.folk = {};
    for (const k in f) if (own(BY, k) && ['safe', 'lost', 'rest'].includes(f[k])) h.folk[k] = f[k];
    h.folkAt = { n: N(a.n), last: 0, lost: {} };
    h.folkAt.last = Math.min(N(a.last), h.folkAt.n);
    for (const k in h.folk) if (h.folk[k] === 'lost') h.folkAt.lost[k] = Math.min(N(Ob(a.lost)[k]), h.folkAt.n);
    h.folkNew = ids(h.folkNew);
    h.folkOwe = ids(h.folkOwe);
    const g = h.folkGift;
    if (g != null) {
      const o = own(BY, g.id) ? Ar(g.opts).map(mendOpt).filter(Boolean) : [];
      h.folkGift = !own(BY, g.id) ? null : o.length && o.length === Ar(g.opts).length ? { id: g.id, kind: g.kind === 'card' || g.kind === 'helper' ? g.kind : 'favour', opts: o } : offer(h, BY[g.id]);
    }
    if (!h.folkGift) next(h);
    h.folkOwe = h.folkOwe.filter(k => k !== h.folkGift?.id);
    return h;
  };
  const mendOpt = o => {
    if (!o || typeof o !== 'object') return null;
    const n = Math.floor(o.n),
      num = n >= 1 && n <= 1e6;
    if (o.k === 'card') return own(CARDS, o.id) ? { k: 'card', id: o.id } : null;
    if (o.k === 'hand') return own(HIRES, o.id) ? { k: 'hand', id: o.id } : null;
    if (o.k === 'item') {
      const it = GEAR.mendItem(o.it);
      return it ? { k: 'item', it } : null;
    }
    if (o.k === 'salt') return num ? { k: 'salt', n } : null;
    const T = { cur: CUR, lure: LURE, letter: LETTER }[o.k];
    return T && num && own(T, o.id) ? { k: o.k, id: o.id, n } : null;
  };

  // ---------- which map ----------
  // m: the map EG.build has made of the chart. k: the chart's number. Nothing is changed on h: the map says who is on it, and settle writes down what became of them
  X.mark = (h, m, k) => {
    m.soul = m.ghost = null;
    const f = Ob(h.folk),
      a = Ob(h.folkAt),
      n = (a.n || 0) + 1,
      gone = a.last ? n - a.last : 99;
    if (m.g || !m.packs || !ATL[m.id]) return m;
    const left = X.list.filter(p => !f[p.id]),
      none = left.length === X.list.length;
    /* nobody met yet: on the fourth map, unless it asks for something else, and on the fifth whatever it asks. They are close to whichever pack wakes first, so nobody walks past them */
    m.soul1 = none && h.st.maps >= K.from && (!(m.aim || m.chart.ms) || h.st.maps > K.from) ? 1 : 0;
    if (m.soul1) m.soul = left[0].id;
    if (m.soul1 || m.chart.ms) return m;
    if (!m.aim && left.length && gone > 1 && h.st.maps >= K.from && (gone > K.sure || dice(k, 1) * 100 < K.p(m.tier))) m.soul = left[Math.floor(dice(k, 2) * left.length)].id;
    else if (!m.les) {
      const L = X.list.filter(p => f[p.id] === 'lost' && n - (Ob(a.lost)[p.id] || 0) >= K.back);
      if (L.length && dice(k, 3) * 100 < K.ghost) m.ghost = L[Math.floor(dice(k, 4) * L.length)].id;
    }
    return m;
  };
  // the ground: which pack they are close to, and who among the drowned was somebody. R: the Run
  X.lay = R => {
    const M = R.map,
      w = R.w,
      L = w.packs.filter(p => !p.boss && !p.opt && p.mem.length),
      d = n => dice(R.seed | 0, n);
    if (M.soul && own(BY, M.soul) && L.length) w.soul = { id: M.soul, pk: L[Math.floor(d(5) * L.length)].i, ...(M.soul1 ? { any: 1 } : {}) };
    if (M.ghost && own(BY, M.ghost)) {
      const free = L.flatMap(p => p.mem.filter(e => !e.carry && !FOES[e.k].rival)),
        F = free.filter(e => e.lead),
        e = (F.length ? F : free.sort((a, b) => FOES[b.k].w - FOES[a.k].w))[0];
      if (e) {
        const T = Object.keys(TRAITS);
        e.nm = BY[M.ghost].n;
        e.r = Math.max(1, e.r || 0);
        e.tr ||= T[Math.floor(d(6) * T.length)];
        e.carry = { k: 'salt', n: Math.max(1, Math.round(GEAR.salt(M.tier) * K.bounty)), folk: M.ghost };
      }
    }
  };

  // ---------- in the fight: called by fight.js, on S or on a copy of it ----------
  const F = (FT.FOLK = {}),
    ours = S => [S.me, ...S.pals.filter(p => !p.thing)].filter(u => u.hp > 0),
    set = (S, st) => {
      S.soul.st = st;
      FT.tell(S, { t: 'soul', st, id: S.soul.id, y: S.soul.y, c: S.soul.c, left: S.soul.t });
    };
  // the pack has woken. Where: a square of deep water or a rock before open sand, so that nobody wants to stand there; among them rather than behind you
  X.spots = S => {
    const W = FT.walks(S, S.me, K.any[1]),
      bad = FT.awake(S),
      o = [];
    for (let y = S.top; y < S.top + S.w.rows; y++)
      for (let c = S.col; c < S.col + FT.cols(S); c++) {
        if (!FT.on(S, y, c) || FT.at(S, y, c)) continue;
        const q = { y, c, s: 1 },
          n = Math.min(
            99,
            ...FT.box(S, y, c, 1)
              .filter(p => p[0] !== y || p[1] !== c)
              .map(p => W[FT.key(S, ...p)]?.n ?? 99)
          );
        if (n < K.any[0] || n > K.any[1] || ours(S).some(u => Math.max(Math.abs(u.y - q.y), Math.abs(u.c - q.c)) <= 1)) continue;
        const g = S.w.g[y][c],
          up = S.me.y - y;
        o.push({
          y,
          c,
          n,
          v:
            (n >= K.near && n <= K.far ? 20 : 0) -
            Math.abs(n - 4) +
            (g === 2 ? 3 : g === 1 ? 2 : 0) +
            Math.min(3, bad.filter(e => FT.gap(e, q) <= 2).length) * 1.2 +
            (up < 0 ? -3 : Math.min(4, up) * 0.5) +
            dice(S.w.soul.pk * 97 + y * 13 + c, S.w.h)
        });
      }
    return o.sort((a, b) => b.v - a.v);
  };
  F.wake = (S, pk) => {
    const w = S.w.soul;
    if (!w || (!w.any && w.pk !== pk) || S.soul || !own(BY, w.id)) return;
    const p = X.spots(S)[0];
    if (!p) return;
    S.soul = { id: w.id, n: BY[w.id].n, y: p.y, c: p.c, t: K.turns, st: 'wait' };
    set(S, 'wait');
  };
  // somebody of yours has moved, or got up: is he next to them
  F.near = S => {
    if (S.soul?.st === 'wait' && ours(S).some(u => Math.max(Math.abs(u.y - S.soul.y), Math.abs(u.c - S.soul.c)) <= 1)) set(S, 'safe');
  };
  // the turn is over and the fight goes on
  F.end = S => {
    if (S.soul?.st !== 'wait') return;
    F.near(S);
    if (S.soul.st !== 'wait') return;
    S.soul.t--;
    set(S, S.soul.t > 0 ? 'wait' : 'lost');
  };
  // nobody of them is left standing
  F.rest = S => {
    if (S.soul?.st === 'wait') set(S, 'safe');
  };
  // for the bots
  X.worth = S => (!S.soul ? 0 : S.soul.st === 'safe' ? 12 : S.soul.st === 'lost' ? -4 : S.soul.t * 2 - FT.gap(S.me, { y: S.soul.y, c: S.soul.c, s: 1 }));

  // ---------- words ----------
  const T_ = ['', 'One turn', 'Two turns', 'Three turns'];
  // for the fight. P: FT.ahead (R.ahead()), so that what the end of this turn brings is known. st: far (nobody seen yet), wait, safe, lost. now: it will be too late when you end this turn
  X.say = (S, P) => {
    const s = S?.soul;
    if (!s) {
      const w = S?.w?.soul;
      return w && own(BY, w.id) && S.quiet && !S.over && (w.any ? S.ps.includes(1) : S.ps[w.pk] === 1) ? { st: 'far', t: 'Somebody is calling', sub: 'They are close to the next company.' } : null;
    }
    const p = BY[s.id];
    if (!p) return null;
    if (s.st === 'safe') return { st: 'safe', t: `${p.n} is up the rope`, sub: p.thanks };
    if (s.st === 'lost') return { st: 'lost', t: `${p.n} went under`, sub: 'You may meet again, among the drowned.' };
    const N = P?.N?.soul?.st,
      n = T_[s.t] || `${s.t} turns`;
    return {
      st: 'wait',
      left: s.t,
      now: N === 'lost',
      t: `${p.n}, ${p.where}`,
      sub: N === 'safe' ? `Safe when you end this turn.` : s.t === 1 ? `This is the last turn. Stand next to ${p.g}.` : `${n}. Stand next to ${p.g}, or beat the company first.`,
      call: p.call
    };
  };
  // somebody among the drowned who has a name you know: { e, id, n, job, say }
  X.ghost = S => {
    const e = S.foes.find(e => e.hp > 0 && e.carry?.folk && own(BY, e.carry.folk)),
      p = e && BY[e.carry.folk];
    return p ? { e: e.id, id: p.id, n: p.n, job: p.job, say: p.lost } : null;
  };
  // everybody, for the harbour: st is safe, lost, rest or null (not met yet)
  X.all = h => X.list.map(p => ({ ...p, st: Ob(h.folk)[p.id] || null }));

  // ---------- home ----------
  // They were up the rope before you were: what they give is yours even if you fell or left. Lost is lost as well. Somebody who still waited when you fell is neither, and may be met again
  X.settle = (h, C, res) => {
    const a = at(h),
      s = C.S.soul;
    h.folk ||= {};
    a.n++;
    res.folk = res.rest = null;
    if (s && own(BY, s.id)) {
      if (s.st === 'wait' && res.won) s.st = 'safe'; /* the boss is down, and they are out of danger with him */
      a.last = a.n;
      if (s.st !== 'wait' && !h.folk[s.id]) {
        h.folk[s.id] = s.st;
        res.folk = { id: s.id, st: s.st };
        if (s.st === 'lost') a.lost[s.id] = a.n;
        else {
          (h.folkNew ||= []).push(s.id);
          (h.folkOwe ||= []).push(s.id);
          next(h);
        }
      }
    }
    for (const g of C.S.got)
      if (g.folk && h.folk[g.folk] === 'lost') {
        h.folk[g.folk] = 'rest';
        delete a.lost[g.folk];
        res.rest = g.folk;
      }
    return res;
  };
  // the window has been shown
  X.seen = h => {
    h.folkNew = [];
  };
  const next = h => {
    while (!h.folkGift && h.folkOwe?.length) h.folkGift = offer(h, BY[h.folkOwe.shift()]);
  };

  // ---------- what they offer: made once, when they are safe, and written down, so that it is the same however often it is looked at ----------
  const some = (L, n) => {
      const o = [];
      L = L.slice();
      while (L.length && o.length < n) o.push(L.splice(Math.floor(rng() * L.length), 1)[0]);
      return o;
    },
    top = h => Math.max(1, Math.min(16, h.maxTier || 1));
  function offer(h, p) {
    let L = [],
      kind = p.kind;
    if (kind === 'card') {
      // one of two cards that a later level opens: from three levels on, the nearest five
      const had = new Set([...GEAR.cardsOf(h.cls, h.lvl), ...(h.cards0 || []), ...(h.cardPick || []), ...h.deck]);
      const C = GEAR.cardsOf(h.cls, 99)
          .filter(c => !had.has(c) && (CARDS[c].rung < K.late || h.lvl >= K.old))
          .sort((a, b) => CARDS[a].rung - CARDS[b].rung),
        far = C.filter(c => CARDS[c].rung > h.lvl + 2);
      L = some((far.length > 1 ? far : C).slice(0, 5), 2).map(id => ({ k: 'card', id }));
      if (L.length < 2) kind = 'favour';
    }
    if (kind === 'helper') {
      // somebody who would come out with you before their level or without pay, and a piece of gear for whoever does
      const H = h.cls === 'binder' ? [] : Object.keys(HIRES).filter(k => !h.hired?.[k]),
        early = H.filter(k => HIRES[k].rung > h.lvl);
      L = some(early.length > 1 ? early : H, 2).map(id => ({ k: 'hand', id }));
      L.push(...some(['hweapon', 'hcoat', 'hcharm'], 3 - L.length).map(kind => ({ k: 'item', it: GEAR.found(h.cls, Math.max(2, top(h)), { h: 1, kind }) })));
    }
    if (kind === 'favour') {
      const pay = GEAR.salt(top(h)),
        // a set of letters of which one is missing, and what it pays is worth something to him
        P = LETTERS.filter(l => l.w >= 1 && l.min <= Math.max(3, top(h)) && (h.letters?.[l.id] || 0) < l.need - 1),
        c = some(top(h) < 4 ? ['flux', 'zenith'] : ['flux', 'graft', 'zenith', 'hollow'], 1)[0],
        l = some(P, 1)[0];
      L = some(
        [
          { k: 'cur', id: c, n: c === 'flux' ? 3 : c === 'graft' ? 2 : 1 },
          { k: 'lure', id: some(LURES, 1)[0].id, n: 2 },
          l && { k: 'letter', id: l.id, n: l.need - 1 - (h.letters?.[l.id] || 0) },
          { k: 'salt', n: Math.round(pay * 4) }
        ].filter(Boolean),
        3
      );
    }
    return { id: p.id, kind, opts: L };
  }
  const LEAD = { card: 'will teach you one of these.', helper: 'has found you some help.', favour: 'wants you to have one of these.' };
  // for the screen, or null: { id, n, job, say (their thanks), kind, lead, opts: [{ i, k, id, it, count, n (its name), d (what it does) }] }
  X.gift = h => {
    const g = h.folkGift,
      p = g && BY[g.id];
    if (!p) return null;
    const K_ = GEAR.kit(h),
      opts = g.opts.map((o, i) => {
        const r = { i, k: o.k, id: o.id, it: o.it || null, count: o.n || 1, n: '', d: '' };
        if (o.k === 'card') Object.assign(r, { n: CARDS[o.id].n, d: `A card you would otherwise get at level ${CARDS[o.id].rung}.` });
        if (o.k === 'hand') Object.assign(r, { n: HIRES[o.id].n, d: `${HIRES[o.id].job} Comes out with you for nothing${HIRES[o.id].rung > h.lvl ? `, before level ${HIRES[o.id].rung}` : ''}.` });
        if (o.k === 'item') Object.assign(r, { n: GEAR.itemName(o.it), d: [h.cls === 'binder' ? 'For your dead to wear.' : 'For your hired hand to wear.', ...GEAR.lines(o.it, K_.s)].join(' ') });
        if (o.k === 'cur') Object.assign(r, { n: o.n > 1 ? `${o.n} ${CUR[o.id].n}s` : CUR[o.id].n, d: CUR[o.id].d || '' });
        if (o.k === 'lure') Object.assign(r, { n: manyOf(o.n, LURE[o.id].n), d: LURE[o.id].d });
        if (o.k === 'letter') Object.assign(r, { n: `${o.n} letter${o.n > 1 ? 's' : ''} from ${LETTER[o.id].n.replace(/^The /, 'the ').split(',')[0]}`, d: `One more makes the set. It pays: ${EG.pays(h, LETTER[o.id]).n}.` });
        if (o.k === 'salt') Object.assign(r, { n: `${o.n} salt`, d: 'To spend as you like.' });
        return r;
      });
    return { id: p.id, n: p.n, job: p.job, say: p.thanks, kind: g.kind, lead: `${p.n} ${LEAD[g.kind]}`, opts };
  };
  // he takes the i-th. { ok, why, k, id, it, count, in (a card that went straight into the deck) }
  X.take = (h, i) => {
    const o = h.folkGift?.opts[i];
    if (!o) return { ok: false, why: 'There is nothing to choose.' };
    const r = { ok: true, why: '', k: o.k, id: o.id, it: o.it || null, count: o.n || 1 },
      add = (t, k, n) => {
        t[k] = (t[k] || 0) + n;
      };
    if (o.k === 'item') {
      if (h.bag.length >= BAG) return { ok: false, why: 'Your bag is full. Sell something first.' };
      o.it.nw = 1;
      h.bag.push(o.it);
    }
    if (o.k === 'card' && !h.cards0?.includes(o.id)) {
      h.cards0 = [...(h.cards0 || []), o.id];
      const D = h.deck.filter(Boolean);
      if (D.length < GEAR.places(h.lvl) && !D.includes(o.id)) {
        h.deck = [...D, o.id];
        r.in = 1;
      }
    }
    if (o.k === 'hand') {
      (h.hired ||= {})[o.id] = 1;
      if (!h.hand && h.cls !== 'binder') h.hand = o.id;
    }
    if (o.k === 'cur') add(h.cur, o.id, o.n);
    if (o.k === 'lure' || o.k === 'letter') {
      add(o.k === 'lure' ? h.lures : h.letters, o.id, o.n);
      if (h.ledger?.n) add(h.ledger.n, o.k, o.n);
      if (o.k === 'letter' && h.ledger?.l) h.ledger.l[o.id] ??= 0;
    }
    if (o.k === 'salt') h.dust += o.n;
    h.folkGift = null;
    next(h);
    return r;
  };
  return X;
})();
if (typeof module !== 'undefined') {
  module.exports = { ...require('./engine.js'), PEOPLE };
  globalThis.PEOPLE = PEOPLE;
}
