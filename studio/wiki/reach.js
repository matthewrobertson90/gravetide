'use strict';
// GRAVETIDE encyclopaedia - what a character can really get. Every class is dressed with every pair of its skills and with every rite, crew member and knack in turn, and the game's own rules are asked: can this gem be offered, can this line fall, can this Named item fall.
module.exports = ({ file }) => {
  const src = file('items.js'), at = src.lastIndexOf('\n  return X;'); if (at < 0) throw Error('items.js: cannot find where IT returns'); const M = { exports: {} }, was = globalThis.IT; Function('module', 'exports', 'require', src.slice(0, at) + '\n  X.table = table;' + src.slice(at))(M, M.exports, () => ({})); const T = M.exports.table; globalThis.IT = was;
  const can = { gem: {}, mod: {}, unique: {} }, put = (o, id, c) => { (o[id] ??= new Set()).add(c); }, R = Object.keys(RITES), CR = Object.keys(CREW), KN = Object.keys(KNACKS), all = [...Object.keys(SKILLS), ...Object.keys(SUPPORTS), ...R, ...Object.keys(AURAS), ...CR, ...KN], loads = {};
  for (const c in CLASSES) {
    const S = GEMS.own[c].filter(id => SKILLS[id]), L = loads[c] = []; for (const a of S) for (const b of S) if (a !== b) L.push([a, b]); let n = 0;
    for (const [a, b] of L) { const h = newHero(c); h.lvl = 60; h.maxTier = 16; Object.assign(h.skills, { main: { ...h.skills.main, id: a, s: [null, null, null, null, null] }, second: { ...h.skills.second, id: b, s: [null, null, null, null] } }); const reach = id => !GEMS_OWNER(id) || GEMS_OWNER(id).includes(c); const rs = R.filter(reach), cs = CR.filter(reach), ks = KN.filter(reach); h.skills.rite = rs[n % rs.length]; h.skills.crew = [0, 1, 2].map(i => cs[(n * 3 + i) % cs.length]); h.skills.kn = [0, 1, 2, 3, 4].map(i => ks[(n * 5 + i) % ks.length]); n++; h.tree = [TREE_START[c], ...TREE.filter(q => q.t === 'socket').map(q => q.id)];
      for (const id of all) if (gemFits(h, id)) put(can.gem, id, c); for (const s in SUPPORTS) { h.skills.main.s = [s, null, null, null, null]; for (const id of ['wire', 'brittle', 'trail', 'detonate']) if (gemFits(h, id)) put(can.gem, id, c); } h.skills.main.s = [null, null, null, null, null];
      for (const u of UNIQ) if (IT.fitsNamed(h, u)) put(can.unique, u.i, c);
      for (const base of BASES) for (let il = 22; il < 80; il += 50) for (const e of T({ b: base.i, il, marks: il > 60 ? [0, 1, 2, 3, 4, 5, 6, 7] : [], mods: [] }, IT.forHero(h))) put(can.mod, e.a.id, c); }
  }
  for (const a of AFFIX) if (a.cls === 'trade') put(can.mod, a.id, a.own);
  return can;
};
function GEMS_OWNER(id) { const o = Object.keys(GEMS.own).filter(c => GEMS.own[c].includes(id)); return o.length ? o : null; }
