'use strict';
// how a hit and a blow are worked out, step by step, in the order the game does it. Used by the guides, and by check.js, which holds it against the real engine.
const CALC = {
  // o: skill {at, mult, base, dot}, gem, il (weapon item level), wd (weapon strength), wl (weapon damage line %), add, gain, inc, more [..], res, pen, frozen, asleep, cond, firm, rep, pay, crit, critM, roll, shock, hex, stagger, stone, k (constants)
  hit(o) {
    const k = o.k, L = [], step = (n, v, why, to) => { L.push([n, v, why, to]); return v; }, s = o.s, pw = 1.0322; let d;
    if (s.at) { const w = 9 * pw ** o.il * o.wd * (1 + o.wl / 100); d = step('Your weapon', w * s.mult * 1.05 ** (o.gem - 1), `${fmtN(w)} weapon damage, times ${s.mult} for this card, 5% more for each gem level past the first`, 'weapon'); }
    else d = step('The card itself', s.base * 1.05 ** (o.gem - 1) * pw ** (o.il * .7) * (1 + .6 * o.wl / 100), `${s.base}, 5% more for each gem level past the first, and it grows with your weapon`, 'spell');
    if (o.add) d = step('Added damage', d + o.add * (s.at ? s.mult : 1), s.at ? `Your added damage, times ${s.mult}` : 'Your added damage, in full', 'damage');
    if (o.gain) d = step('Gained as another family', d * (1 + o.gain / 100), `${o.gain}% of it again in another family`, 'damage');
    d = step('All your "+%" together', d * (1 + o.inc / 100), `Every +% that fits is added up first: +${o.inc}%`, 'damage');
    if (o.more) d = step('Your "% more"', d * (1 + o.more / 100), `These multiply, one after another: ${o.more}% in all`, 'damage');
    const r = Math.max(-k.resLow, Math.min(k.resMax, o.res) - o.pen); d = step('Its resistance', d * (1 - r / 100), o.pen ? `${Math.min(k.resMax, o.res)}% less your ${o.pen}% penetration leaves ${r}%` : `It resists ${r}%`, 'resistance');
    if (o.frozen) d = step('Frozen, hit by iron', d * k.ice, `${Math.round(k.ice * 100 - 100)}% more`, 'freeze');
    if (o.asleep) d = step('First card on a pack', d * k.asleep, `${Math.round(k.asleep * 100 - 100)}% more`, 'sleeping');
    if (o.cond) d = step('Your conditions', d * (1 + o.cond / 100), 'Lines that hold right now, such as "to burning monsters". They add to each other first', 'positions');
    if (o.firm) d = step('Blows you dodged', d * (1 + o.firm / 100), `${k.slip}% for each, ${k.most}% at most`, 'poise');
    if (o.rep) { const w = Math.max(k.floor / 100, (1 - k.cut / 100) ** o.rep); d = step('The same card again', d * w, `Down to ${Math.round(w * 100)}%`, 'repeat'); }
    if (o.pay) d = step('Pay-off', d * o.pay, `Times ${o.pay}`, 'payoffs');
    if (o.crit) d = step('Critical hit', d * o.critM, `Times ${o.critM}`, 'crit');
    if (o.shock) d = step('It is shocked', d * (1 + o.shock / 100), `It takes ${o.shock}% more from everything`, 'shock');
    if (o.hex) d = step('It takes more damage', d * (1 + o.hex / 100), 'Evil Eye, Weak Hull or a chalk mark. Only the strongest counts', 'weakened');
    if (o.stagger) d = step('He is staggered', d * k.stag, `${Math.round(k.stag * 100 - 100)}% more`, 'stagger');
    return L;
  },
  // o: d (the blow), phys, evade, block, armour, res, less (% less damage taken), brace, soft (where big blows are softened), barrier, ward, life
  taken(o) {
    const k = o.k, L = []; let d = o.d; const step = (n, v, why, to) => { L.push([n, v, why, to]); return v; }; step('The blow', d, 'As the red square promises, before anything of yours', 'turns');
    if (o.phys) { const r = Math.min(k.armMax, o.armour / (o.armour + k.armK * Math.max(1, d))); d = step('Armour', d * (1 - r), `Your ${fmtN(o.armour)} armour takes ${Math.round(r * 100)}% off a blow this big`, 'armour'); } else d = step('Resistance', d * (1 - Math.min(k.resYou, o.res) / 100), `${Math.min(k.resYou, o.res)}% off`, 'resistance');
    if (o.less) d = step('Less damage taken', d * (1 - o.less / 100), `${o.less}% off`, 'life'); if (o.brace) d = step('Brace', d * (1 - k.brace[o.brace] / 100), `${o.brace} breath kept: ${k.brace[o.brace]}% off`, 'brace');
    if (d > o.soft) d = step('The biggest blows are softened', o.soft + (d - o.soft) / 3, `Past ${fmtN(o.soft)}, only a third counts`, 'life');
    const b = Math.min(o.barrier, d), w = Math.min(o.ward, d - b), l = Math.max(0, d - b - w); return { L, d, barrier: b, ward: w, life: l };
  },
};
const fmtN = v => v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'm' : v >= 1e4 ? Math.round(v / 1e3) + 'k' : v >= 100 ? Math.round(v).toLocaleString('en-GB') : String(Math.round(v * 10) / 10);
if (typeof module !== 'undefined') module.exports = { CALC, fmtN };
