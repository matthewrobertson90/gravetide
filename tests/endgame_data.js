'use strict';
// node tests/endgame_data.js [svgpath]   validates endgame_data.js
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..'), D = require('../data.js'), X = require('../items_data.js'), G = require('../endgame_data.js');
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const uniq = (a, w) => ok(new Set(a).size === a.length, w + ' ids not unique');
const nodes = [...Array(48).keys()].map(i => 'm' + i).concat('g0', 'g1', 'g2', 'tide'), stat = k => k in D.STAT, U = i => i >= 0 && i < D.UNIQ.length;
const fxOk = (fx, w) => { for (const k in fx) ok(k in G.EFFECT && Number.isFinite(fx[k]), `${w}: effect ${k}`); };
// loads as a classic script between data.js and every other script, with no clashing names
{ const T = f => [...fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^(?:const|let|class|function)\s+(?:\[([^\]]+)\]|\{([^}]+)\}|([\w$]+))/gm)].flatMap(m => (m[1] || m[2] || m[3]).split(',').map(s => s.trim())), mine = T('endgame_data.js');
  for (const l of fs.readFileSync(path.join(dir, 'endgame_data.js'), 'utf8').matchAll(/^const (?:[\w$]+) = .*?;$/gm)) void l; mine.push('U_', 'us_');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'endgame_data.js')) { const o = new Set(T(f)); for (const m of mine) ok(!o.has(m), `${m} also declared in ${f}`); }
  try { const c = vm.createContext({ console, Math }); for (const f of ['data.js', 'endgame_data.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), c, { filename: f }); ok(vm.runInContext('SOUNDINGS.length', c) > 0, 'classic load'); } catch (e) { ok(0, 'classic load: ' + e.message); } }
// lures
ok(G.LURES.length === 36, 'lure count'); uniq(G.LURES.map(l => l.id), 'lure'); uniq(G.LURES.map(l => l.n), 'lure name'); G.LURES.forEach(l => { fxOk(l.fx, l.id); ok(l.d && l.n && l.art, l.id + ' text'); });
for (const k in G.MECH) ok(G.LUREKIND[G.MECH[k].lure] && k in G.EFFECT, 'mech ' + k);
// chart modifiers
ok(G.CHARTMODS.length === 28, 'chartmod count'); uniq(G.CHARTMODS.map(m => m.n), 'chartmod'); D.MAPMOD.slice(0, 17).forEach((M, i) => ok(JSON.stringify(Object.entries(M[1]).slice(0, 1)) === JSON.stringify(Object.entries(G.CHARTMODS[i].m).slice(0, 1)), 'MAPMOD order ' + i));
G.CHARTMODS.forEach(m => { fxOk(m.m, m.n); fxOk(m.pay, m.n); ok(m.c >= 1 && m.c <= 3 && Object.keys(m.pay).every(k => G.PAYTEXT[k]), m.n + ' pay'); });
// letters
uniq(G.LETTERS.map(l => l.id), 'letter'); uniq(G.LETTERS.map(l => l.lost), 'letter lost'); const cur = { ...D.CUR, ...G.EMBERNEW }, slots = new Set(D.BASES.map(b => b.kind));
for (const l of G.LETTERS) {
  const s = l.src, r = l.rw; ok(Array.isArray(s) ? s.every(x => nodes.includes(x)) : s.mech in G.MECH, l.id + ' source'); ok(l.need >= 3 && l.need <= 13 && l.min >= 1 && l.min <= 16 && l.w > 0 && l.salt > 0, l.id + ' numbers'); ok(l.t.split(/[.?](?:\s|$)/).filter(Boolean).length <= 3 && l.art && l.rt && !/undefined|null/.test(l.rt), l.id + ' text');
  const min = Array.isArray(s) ? Math.max(l.min, ...[]) : l.min, us = r.us || (r.u != null ? [r.u] : []);
  ok({ uniq: () => U(r.u), fam: () => us.every(U) && us.length > 1, cuniq: () => us.every(U), mod: () => D.AFX[r.a]?.kinds.includes(r.slot), cur: () => r.id in cur && r.n > 0, lures: () => G.LURE[r.id], gem: () => D.TYPES.includes(r.ty), key: () => ['rip', 'seals', 'inv'].includes(r.id), kept: () => G.KEPT[r.i] }[r.k](), l.id + ' reward');
  if (!l.src.mech && !l.src.includes('tide')) ok(l.src.some(x => (x[0] === 'g' ? 16 : Math.floor(+x.slice(1) / 3) + 1) <= 16), l.id + ' reachable');
}
for (const id of nodes) { const c = G.lettersAt(id).length; ok(c >= 1 && c <= 3, `${id} has ${c} letters`); }
// kept
ok(G.KEPT.length === 9, 'kept count'); uniq(G.KEPT.map(k => k.id), 'kept'); uniq(G.KEPT.map(k => k.f), 'kept rule');
G.KEPT.forEach((k, i) => { ok(k.id === 'k' + i && D.BASES[k.b]?.kind === k.slot, k.id + ' base'); ok(Object.keys(k.m).every(stat) && !stat(k.f), k.id + ' stats'); ok(Object.keys(k.m).length + k.rules.length <= 3 && k.fl && k.art, k.id + ' lines'); ok(k.src.mech === 'under' || k.src.boss >= 0 && k.src.boss <= 9, k.id + ' source'); ok(G.LETTERS.filter(l => l.rw.k === 'kept' && l.rw.i === i).length === 1, k.id + ' letter set'); });
// rivals and the Harbourmaster
ok(G.SALVORS.length === 6, 'rivals'); const all = new Set(); G.SALVORS.forEach(r => { r.us.forEach(u => { ok(U(u), r.id + ' unique'); all.add(u); }); ok(D.TYPES.includes(r.el) && r.mods.every(m => m in D.MMOD) && r.say && r.die && r.art, r.id); }); uniq(G.SALVORS.map(r => r.id), 'rival');
for (const m of [...G.HARBOURMASTER.mv, ...G.HARBOURMASTER.mv2]) ok(m in D.MOVES || m in G.HARBOURMOVES, 'move ' + m); ok(Object.keys(G.HARBOURMOVES).every(m => !(m in D.MOVES)), 'move clash');
// bell, market
G.BELL.pool.forEach(o => ok(o.c > 0 && (o.k !== 'cur' || o.id in cur), 'bell ' + o.k)); for (const k in cur) ok(G.SALT.cur[k] > 0 && G.MARKET.curn[k] > 0, 'salt ' + k);
// soundings
const S = G.SOUNDINGS, by = G.SOUNDING; uniq(S.map(s => s.id), 'sounding'); ok(S.length >= 90 && S.length <= 110, 'sounding count ' + S.length); ok(S.filter(s => s.type === 'key').length === 10, 'keystones');
S.forEach(s => { fxOk(s.fx, s.id); ok(s.n && s.d && !/\{v\}|undefined/.test(s.d) && !Object.keys(s.fx).some(k => s.d.startsWith(k + '.')), s.id + ' text ' + s.d); s.links.forEach(l => ok(by[l]?.links.includes(s.id), s.id + ' link')); ok(new Set(s.links).size === s.links.length, s.id + ' double link'); });
{ const seen = new Set(['s0']), q = ['s0']; while (q.length) for (const l of by[q.pop()].links) if (!seen.has(l)) { seen.add(l); q.push(l); } ok(seen.size === S.length, `connected ${seen.size}/${S.length}`); }
let md = 1e9; for (let i = 0; i < S.length; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(S[i].x - S[j].x, S[i].y - S[j].y); md = Math.min(md, d); ok(d >= 46, `${S[i].id} ${S[j].id} ${d.toFixed(1)} apart`); }
const E = S.flatMap(s => s.links.filter(l => l > s.id).map(l => [s, by[l]])), o3 = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
E.forEach(([a, b], i) => { for (let j = 0; j < i; j++) { const [c, d] = E[j]; if ([a, b].some(p => p === c || p === d)) continue; ok(!(o3(a, b, c) !== o3(a, b, d) && o3(c, d, a) !== o3(c, d, b)), `cross ${a.id}-${b.id} ${c.id}-${d.id}`); } S.forEach(p => { if (p === a || p === b) return; const L = Math.hypot(b.x - a.x, b.y - a.y), t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / L / L)), d = Math.hypot(p.x - a.x - t * (b.x - a.x), p.y - a.y - t * (b.y - a.y)); ok(d >= 24, `${p.id} lies on ${a.id}-${b.id} (${d.toFixed(0)})`); }); });
const pts = S.reduce((a, s) => a + s.cost, 0), xs = S.map(s => s.x), ys = S.map(s => s.y);
// declared effect keys are all used; words
const used = new Set([...G.LURES.map(l => l.fx), ...G.CHARTMODS.flatMap(m => [m.m, m.pay]), ...S.map(s => s.fx)].flatMap(o => Object.keys(o))); for (const k in G.EFFECT) if (!used.has(k)) console.log('note: effect never used:', k);
const BAN = /\b(ancient|eldritch|abyss\w*|void|chaos|arcane|doom\w*|dread\w*|shadow\w*|souls?|lich|demons?|nova|fury|wrath|legendary|chosen|destiny|realms?|from beyond|exalted|scarabs?|divination|mageblood|headhunter|exile|atlas|sextant|maven|harbinger|delirium|breach|essence)\b/i, SKIP = new Set(['ty', 'el', 'id', 'k', 'g', 'mech', 'f', 'links', 'type', 'EFFECT']);
(function walk(o, p) { if (typeof o === 'string') { ok(!BAN.test(o), `banned word at ${p}: ${o}`); ok(!/[!\u2014]/.test(o), `mark at ${p}: ${o}`); } else if (o && typeof o === 'object') for (const k in o) if (!SKIP.has(k)) walk(o[k], p + '.' + k); })(G, 'data');
if (process.argv[2]) { const c = { start: '#fff', small: '#5fe0b7', notable: '#cdbb95', key: '#ff6b57' }; fs.writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-740 -740 1480 1480" width="1000" height="1000"><rect x="-740" y="-740" width="1480" height="1480" fill="#0b2f33"/>${E.map(([a, b]) => `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#6b9a96" stroke-width="3"/>`).join('')}${S.map(s => `<circle cx="${s.x}" cy="${s.y}" r="${{ start: 24, small: 11, notable: 17, key: 23 }[s.type]}" fill="${c[s.type]}"/>`).join('')}</svg>`); }
console.log(`${n} checks, ${bad} failed. ${S.length} soundings costing ${pts} (100 points fill ${(10000 / pts).toFixed(0)}%), ${Math.max(...xs) - Math.min(...xs)} x ${Math.max(...ys) - Math.min(...ys)}, closest ${md.toFixed(0)}. ${G.LETTERS.length} letters. Uniques on no rival: ${D.UNIQ.filter(u => !all.has(u.i)).map(u => u.n).join(', ') || 'none'}`); process.exit(bad ? 1 : 0);
