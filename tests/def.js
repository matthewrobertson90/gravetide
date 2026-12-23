// the same offence behind five different defences at tier 16: node tests/def.js [maps each]
const { seedRng, playMap } = require('./sim.js'), E = require('../engine.js'), D = require('../data.js'), N = +process.argv[2] || 30;
const B = n => D.BASES.findIndex(b => b.n === n), val = (a, f) => Math.max(1, Math.round(D.AFX[a].v * f));
const KIT = {
  armour: { base: ['Iron Helm', 'Plate', 'Gauntlets', 'Greaves'], off: 'Kite Shield', mods: ['life', 'arm', 'idef', 'reg'], tree: 5 }, evasion: { base: ['Hood', 'Leathers', 'Grips', 'Treads'], off: 'Quiver', mods: ['life', 'eva', 'idef', 'lok'], tree: 7 },
  ward: { base: ['Circlet', 'Robe', 'Wraps', 'Slippers'], off: 'Tide Focus', mods: ['ward', 'iward', 'life'], tree: 2 }, vessel: { base: ['Circlet', 'Robe', 'Wraps', 'Slippers'], off: 'Tide Focus', mods: ['ward', 'iward', 'life'], tree: 2, uni: 'Emptied Vessel' },
  naked: { base: ['Circlet', 'Robe', 'Wraps', 'Slippers'], off: 'Quiver', mods: [], tree: 1 } };
for (const k in KIT) {
  const K = KIT[k], h = E.newHero('reaver'); h.lvl = 72; h.maxTier = 16; for (const s of ['lacerate', 'headsman', 'widen', 'brutality', 'multiplicity']) h.gems[s] = 5; h.gems.reapersarc = 7; h.skills.main.s = ['lacerate', 'headsman', 'widen', 'brutality', 'multiplicity']; h.skills.aura = null;
  const it = (b, mods, il = 72) => ({ id: 1, b: B(b), il, r: 2, mods: mods.filter(a => D.AFX[a].kinds.includes(D.BASES[B(b)].kind)).map(a => ({ a, t: 3, v: val(a, .62) })), n: b }); const res = ['rf', 'rc', 'rl'];
  h.gear = { weapon: it('Grave Axe', ['wl', 'aphy', 'iphy', 'cc']), off: it(K.off, [...K.mods, 'rf']), belt: it('Chain Belt', [...K.mods, 'rf', 'rc']), amulet: it('Coral Amulet', [...K.mods, ...res]), ring1: it('Murk Ring', [...K.mods, ...res]), ring2: it('Murk Ring', [...K.mods, ...res]) };
  ['helm', 'chest', 'gloves', 'boots'].forEach((s, i) => h.gear[s] = it(K.base[i], [...K.mods, res[i % 3], res[(i + 1) % 3]])); if (K.uni) h.gear.chest = E.makeItem(72, 3, { u: D.UNIQ.findIndex(u => u.n === K.uni) });
  for (const s of [6, K.tree]) { const seen = new Set(h.tree); let q = h.tree.slice(); const go = i => { if (!seen.has(i)) { seen.add(i); h.tree.push(i); } }; if (s !== 6) { go(6 * 20 + 18); let c = 7; while (c !== s) { go(c * 20); if (c !== s) go(c * 20 + 18); c = (c + 1) % 8; } go(s * 20); } for (let j = 1; j < 17; j++) go(s * 20 + j); }
  seedRng(42); let w = 0, f = 0, t = 0; for (let i = 0; i < N; i++) { const C = playMap(h, 'm' + (45 + i % 3), 0, E.rollMapMods(2)); w += C.over === 'won'; f += 3 - C.portals; t += C.turn; } const p = E.power(h);
  console.log(k.padEnd(8), 'life', p.D.life, 'ward', p.D.ward, 'armour', p.D.armour | 0, 'evasion', p.D.evasion | 0, 'dmg', Math.round(p.dmg), 'tough', Math.round(p.tough), `won ${w}/${N}, falls ${(f / N).toFixed(2)}, turns ${(t / N).toFixed(1)}`);
}
