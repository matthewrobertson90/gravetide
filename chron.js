'use strict';
// GRAVETIDE - what a salvor has done: time played, records, a line of level and damage, and a journal of firsts.
// Small on purpose. Nothing here saves by itself; it rides on the saves the game already makes.
const CHRON = (() => {
  const CAP = 120, POINTS = 60, now = () => Date.now(), N = (v, d = 0) => Number.isFinite(v) ? v : d, top = h => Math.max(0, ...Object.keys(h.done || {}).filter(k => ATL[k]).map(k => Math.min(16, ATL[k].tier)), h.st?.maps ? Math.min(16, h.maxTier || 0) : 0);
  // everything worth writing down once, as short names, worked out from the salvor alone
  const facts = h => {
    const F = new Set(), L = h.ledger || {}, t = top(h); if (h.st.maps > 0) F.add('map'); for (let i = 2; i <= t; i++) F.add('tier:' + i); for (let i = 10; i <= h.lvl; i += 10) F.add('lvl:' + i);
    for (const g of ['g0', 'g1', 'g2', 'tide']) if (h.done[g]) F.add('gate:' + g); for (let i = 1; i <= h.depth; i = i < 10 ? 10 : i + 10) F.add('deep:' + i);
    const u = Object.keys(L.u || {}).length; for (const n of [1, 10, 25, 50]) if (u >= n) F.add('uniq:' + n); for (const k in L.k || {}) F.add('kept:' + k); for (const k in L.r || {}) F.add('rival:' + k); for (const k in L.b || {}) F.add('boss:' + k);
    if (h.asc) F.add('asc:' + h.asc.id); if (h.st.deaths > 0) F.add('fell'); if ((h.pages || 0) >= PAGES.n) F.add('pages'); for (let i = 1000; i <= h.st.best; i *= 10) F.add('hit:' + i); return F;
  };
  const known = new WeakMap();
  // an older save has no journal. What can be worked out is worked out, and the journal says when it began
  function open(h) {
    if (!h || !h.st) return; if (!Array.isArray(h.jr)) { h.jr = []; if (h.st.maps > 0) h.jr0 = [h.st.maps, now()]; }
    h.jr = h.jr.filter(r => Array.isArray(r) && Number.isFinite(r[0]) && Number.isFinite(r[1]) && typeof r[2] === 'string').slice(-CAP); h.hist = (Array.isArray(h.hist) ? h.hist : []).filter(r => Array.isArray(r) && r.length === 3 && r.every(Number.isFinite)).slice(-POINTS); h.played = Math.max(0, N(h.played));
    if (!h.rec || typeof h.rec !== 'object') { // the harbour keeps the last forty runs, newest first
      const R = (Array.isArray(h.log) ? h.log : []).filter(r => r && Number.isFinite(r.turns)), W = R.filter(r => r.won), q = W.length ? W.reduce((a, b) => b.turns < a.turns ? b : a) : null, r = W.length ? W.reduce((a, b) => b.total > a.total ? b : a) : null; let run = 0, best = 0, k = 0; for (const x of R) { if (x.won) k++; else k = 0; best = Math.max(best, k); } for (const x of R) { if (!x.won) break; run++; }
      h.rec = { run, streak: best, lost: R.filter(x => !x.won).length }; if (q) h.rec.fast = [q.turns, String(q.n), q.t]; if (r && r.total > 0) h.rec.rich = [r.total, String(r.n), r.t];
    }
    if (!known.has(h)) known.set(h, facts(h)); return h;
  }
  function note(h, kind, arg = '') { open(h); if (!h) return; h.jr.push([h.st.maps, Math.floor(now() / 6e4), kind, String(arg)]); while (h.jr.length > CAP) h.jr.splice(1, 1); }
  // compare with what was known a moment ago; of several steps on one ladder only the furthest is written
  function look(h) {
    if (!open(h)) return; const was = known.get(h), is = facts(h), best = {}; for (const f of is) if (!was.has(f)) { const [k, a = ''] = f.split(':'), lad = ['tier', 'lvl', 'deep', 'uniq', 'hit'].includes(k); best[lad ? k : f] = [k, a]; }
    known.set(h, is); for (const k in best) note(h, ...best[k]);
  }
  function mark(h, dmg) { if (!open(h) || !(dmg > 0)) return; h.hist = h.hist.filter(p => p[0] <= h.st.maps); const l = h.hist[h.hist.length - 1], r = [h.st.maps, h.lvl, +dmg.toPrecision(3)]; if (l && l[0] === r[0]) h.hist[h.hist.length - 1] = r; else h.hist.push(r); if (h.hist.length > POINTS) h.hist = h.hist.filter((_, i, a) => i % 2 === 0 || i > a.length - 9); }

  // ---------- where it listens ----------
  const s0 = settle; settle = (h, C) => {
    open(h); const r = s0(h, C); try {
      const R = h.rec, m = C.map; if (r.won) { R.run++; R.streak = Math.max(R.streak, R.run); if (!R.fast || r.turns < R.fast[0]) R.fast = [r.turns, m.n, m.tier]; const v = Math.round(r.haul?.total || 0); if (v > (R.rich?.[0] || 0)) R.rich = [v, m.n, m.tier]; } else { R.run = 0; R.lost++; } h.last = now(); look(h);
    } catch (e) { console.error(e); } return r;
  };
  const t0 = town; town = t => { if (h) try { open(h); if (!P0) changed(); look(h); mark(h, P0.dmg); } catch (e) { console.error(e); } return t0(t); };
  if (typeof EG !== 'undefined' && EG.handIn) { const f = EG.handIn; EG.handIn = (h, id) => { const r = f(h, id); if (r && r.ok !== false) try { note(h, 'set', id); h.rec.sets = (h.rec.sets || 0) + 1; } catch (e) { } return r; }; }
  // the clock runs only while somebody is there: the page is showing, a salvor is out, and a hand has moved in the last two minutes
  let hand = now(); for (const e of ['pointerdown', 'pointermove', 'keydown']) addEventListener(e, () => { hand = now(); }, { passive: true, capture: true });
  let beat = now(); setInterval(() => { const t = now(), d = Math.min(10, (t - beat) / 1000); beat = t; if (!h || document.hidden || !$('start').hidden || !$('load').hidden || t - hand > 12e4 && !(typeof auto !== 'undefined' && auto && C)) return; h.played = Math.round((N(h.played) + d) * 10) / 10; }, 5000);

  // ---------- words ----------
  const time = s => { s = Math.floor(N(s)); const m = Math.floor(s / 60), H = Math.floor(m / 60); return m < 1 ? 'under a minute' : H < 1 ? m + ' min' : H < 100 ? `${H} h ${m % 60} min` : H + ' hours'; };
  const short = s => { const m = Math.floor(N(s) / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h'; };
  const day = t => { if (!(t > 0)) return ''; const a = new Date(t), b = new Date(), z = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), n = Math.round((z(b) - z(a)) / 864e5); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? n + ' days ago' : date(t); };
  const date = t => { const a = new Date(t), y = a.getFullYear() !== new Date().getFullYear(); return a.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][a.getMonth()] + (y ? ' ' + a.getFullYear() : ''); };
  const the = s => s.replace(/^The /, 'the '), num0 = n => n >= 1e6 ? n / 1e6 + ' million' : n >= 1e3 ? n / 1e3 + ' thousand' : n;
  const say = (kind, a, h) => { switch (kind) { // plain text; the page escapes it
    case 'born': return 'Character created'; case 'map': return 'First map cleared'; case 'tier': return `Cleared tier ${a}`; case 'lvl': return `Level ${a}`; case 'uniq': return +a === 1 ? 'First unique' : `${a} different uniques found`;
    case 'kept': return KEPT[a] ? `Kept item found: ${KEPT[a].n}` : ''; case 'rival': return SALVOR[a] ? `Beat ${the(SALVOR[a].n)}, a rival` : ''; case 'boss': { const s = a[0] === 's', b = s ? SPRING[a.slice(1)] : BOSSES[a]; return b ? `Beat ${the(b.n)}` : ''; }
    case 'gate': return a === 'tide' ? 'Beat the Gravetide and opened the Fathoms' : ATL[a] ? `Cleared the ${ATL[a].n}` : ''; case 'deep': return `Reached Fathom ${a}`; case 'asc': { const x = h && ASC[h.cls]?.[a]; return x ? `Chose the ${x.n}` : ''; }
    case 'fell': return 'First fall'; case 'pages': return 'Found every page of the street plan'; case 'hit': return `First hit over ${num0(+a)}`; case 'set': return typeof LETTER !== 'undefined' && LETTER[a] ? `Traded in every letter from ${the(LETTER[a].n)}` : ''; } return ''; };
  // what they were doing when last seen
  const doing = h => { const r = Array.isArray(h.log) ? h.log[0] : null; return r?.n ? `${r.won ? 'Cleared' : 'Lost on'} ${r.n}` : h.st?.maps > 0 ? `${h.st.maps} maps cleared` : 'Not played yet'; };
  return { open, note, look, mark, facts, top, time, short, day, date, say, doing, last: h => N(h.last) || (h.jr0 ? N(h.at) : 0) };
})();
