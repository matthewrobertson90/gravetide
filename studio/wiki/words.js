'use strict';
// GRAVETIDE encyclopaedia - places where a sentence on screen and the rule behind it can be compared by machine. Each row looks both up again at every build and is only shown while they disagree.
module.exports = ({ file, num }) => {
  const L = [], ui = file('ui.js'), e = 'engine.js', say = (on, it, where) => L.push([on, it, where]), m = re => (re.exec(ui) || [])[1];
  const p = m(/worth (\d+)% of the iron and murk hit/), P = Math.round(num(e, /const POIS = ([\d.]+)/) * 100); if (p && +p !== P) say(`Glossary, Poison: "worth ${p}% of the iron and murk hit"`, `${P}% (POIS)`, 'studio/ui/work, U_KW.poison');
  const st = m(/It stacks up to (\d+) times/); if (st && !/pois\.length >= \d+\) (return|e\.pois\.shift)/.test(file(e))) say(`Glossary, Poison: "stacks up to ${st} times"`, 'No limit', 'studio/ui/work, U_KW.poison');
  const b = m(/A chance to stop a hit\. It is capped at (\d+)%/), B = num(e, /Math\.min\((\d+), S\.block\)/); if (b && +b !== B) say(`Glossary, Block: "capped at ${b}%"`, `${B}% (takeHit)`, 'studio/ui/work, U_KW.block');
  const s = m(/Block: Math\.min\((\d+), S\.block\)/); if (s && +s !== B) say(`Gear and character sheets show Block up to ${s}%`, `Only ${B}% ever counts`, 'ui.js uFig, front.js Defence');
  const w = /You can hold (\d+) charts/.exec(file('endgame_data.js'))?.[1]; if (w && +w !== EG.CAPC) say(`Warning: "You can hold ${w} charts"`, `${EG.CAPC} (CAPC)`, 'endgame_data.js WORDS.warn.full');
  if (/Casting at the limit makes all of them strike instead/.test(ui) && /fewest kills makes room/.test(SKILLS.raisehusk.d)) say('Glossary, Minion limit: "Casting at the limit makes all of them strike instead"', 'The one with the fewest kills makes room', 'studio/ui/work, U_KW.cap');
  if (/Monsters move 1 more row/.test(CHARTMODS[2].t)) say('In a Hurry: "Monsters move 1 more row each turn"', '1 more square (since 4.0 they walk by squares)', 'endgame_data.js CHARTMODS');
  if (/^40% iron resistance$/.test(Function('return ' + ui.slice(ui.indexOf('const U_MMT = ') + 14, ui.indexOf(';\n', ui.indexOf('const U_MMT = '))))().stone)) say('Trait, Stoneclad: "40% iron resistance"', `It also takes ${num('items.js', /const STONE = ([\d.]+)/)}% of its life off every hit, which matters far more to small hits`, 'studio/ui/work, U_MMT.stone');
  const t = file('studio/fight/DESIGN.md'); if (/It starts on the fifth turn, a row each turn/.test(t) && (WORLD.K.dry !== 4 || WORLD.K.tide !== 1)) say('Design document: the tide "starts on the fifth turn, a row each turn"', `After turn ${WORLD.K.dry}, ${WORLD.K.tide} rows a turn`, 'studio/fight/DESIGN.md, rule 10');
  const none = Object.keys(CLASSES).filter(c => !uniqOdds(Math.round(dropLvl(1, 2)), null, 0, newHero(c)).some(Boolean)).map(c => CLASSES[c].n); if (none.length) say(`Tier 1, ${none.join(' and ')}: a Named item should suit the class`, `Nothing is open to them that early, and the dice then fall on the first in the list, ${makeUnique(Math.round(dropLvl(1, 2)), null, 0, newHero(Object.keys(CLASSES).find(c => CLASSES[c].n === none.at(-1)))).n} (item level ${UNIQ[0].il}), whoever is asking`, 'engine.js makeUnique, uniqOdds');
  return L;
};
