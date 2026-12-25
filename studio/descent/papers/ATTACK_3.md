# ATTACK 3 (P3)

## The five faults, worst first
1. **The stake costs nothing.** You may start at any landing you have stood on, on (I assume) full life. So going up with the bag and starting again there beats going on: you give up only the powers. **Mend:** a run's first landing pays one prize, its next two, then three.
2. **Closing the page beats death.** "The floor begins again": from what life? Enter on 90%, fall to 5%, close, and you are back on about 57%. **Mend:** write down life before each enemy turn is shown. The third comes off *that*; if you have not got it, you fall. Save the dice too.
3. **The words frighten people off fights they win.** At 3 above, my careful bots won 75 of 120, yet the draft says "It would kill you" and fails its own test 1. A place rises three tiers above your win, so it says that at once. And 6.4 against 8 is neither "within 1" nor "2 above". **Mend:** whole numbers; Hard is 2 or 3 above; It would kill you is 4 or more.
4. **Two prizes break items.** *Clear Water* reopens the one gamble that ends an item, and a Named item's numbers rise 10 to 35% on each success (`X.craft`, hollow). Reopened 20 times, a Flensing Hook went from 87 to 307; 120 is the most that drops. *Cold Chisel* has no limit: rolling as finds do, about 52 made every line the best its level allows; 1 tier 16 find in 2,000 was. **Mend:** drop Clear Water; Chisel once an item, from the embers' table.
5. **The best prize comes last, when nobody needs it.** Raising a weapon from tier 4 to 16 multiplies its base by 5.1, from 13 by 1.5. By floor 16 most gear is tier 13 or better (my guess). **Mend:** *Keel Nail* at 7, *Pen* 10, *Second Sailing* 13, *Chisel* 16. The Nail lifts to its floor, never past your best tier.

## Wrongly left out
P1's packs far beneath you "wake and wade off". The brief wants a stroll through old fears; here weak ground only pays less.

## Cut
Clear Water. From 19 you choose one of two older prizes.

## How I would cheat
**Open the sea without a fight.** On a Strip the wreck chart, reaching the jetty wins with no crates opened (`aims.js`, `pick`), and `settle` then raises `h.maxTier`. Run past everybody and the sea goes back. So does No Captain, at a place already beaten. **Mend:** the sea counts only a chart whose boss fell, a runner caught, a winch wound, or three crates.

---
# Appendix: building the prizes I would keep
Not part of the 450 words. Nothing here is built. I read the code named and ran four small sums; numbers marked (try) are guesses.

**Order:** 4 Keepsake, 7 Keel Nail, 10 Pilot's Pen, 13 Second Sailing, 16 Cold Chisel. **Clear Water is refused.** If it is ever wanted, it must work on Found items only, once an item. It would still turn a 45% gamble into a sure thing for whoever has the patience.

## Shared
- **Where they live:** `h.prz = { keep: null, nail: [], pen: 0, sail: 0, chisel: 0 }`. `nail` holds the floor each came from. Not `h.cur`: everything in `CUR` has a salt price and a place in the drop tables.
- **Old saves:** `E.migrate` returns at once when `h.v === 2 && h.eg === 2`, so a new field in `S0()` never reaches a living character. Fill and check `h.prz` in `E.mend`, after its call to `E.migrate`: whole numbers from 0 to 99, nail floors from 1 to 16, `keep` a known power or null. Add it to `S0()` for new characters.
- **The bag:** it stays on the run (`h.down.bag`) and is moved into `h.prz` only by Go up, in the same `save()` that ends the run.
- **Spending:** change the item or chart, take one from `h.prz`, then one `save(1)`. The rules say yes or no in items.js and endgame.js; the page only asks them.
- **Two taps** for the Chisel, as `acts._sure` does for the Drowned Ember. One tap for the rest, because the page shows the exact result first.
- **None can be sold.** The Bench shows Nail and Chisel only to somebody who has had one, so a new player never sees an empty well.

## Keepsake (floor 4)
**Build.** On Go up, pick one of the powers you hold; `h.prz.keep = id`, one at a time. On Prepare (harbour.js, `rack`) it shows as a button that sets `S.keep`. `launch()` passes `keep` in the setup; `E.launch`, after `E.check` passes, puts `map.keep = id` on the map and clears `h.prz.keep`. The save that already follows `EG.launch` makes closing the page no use. The fight gives the power by the very function the descent uses, at the end of the `Combat` constructor and before the first hand.
**Refuse.**
- The free run without a chart, and key runs (`E.isSpecial(c)`): the Spring Tide and Under the Rip are the best paid.
- Any power that adds monsters. P2's Open Door does: each body pays through `E.onKill`, so it would be a loot power.
- Auto: `autoOk` answers no when `map.keep` is set.
- A shore trip or another descent.
**Button:** "Take Undertow". Small: "for this chart only".
**Note:** "Undertow is with you until this chart ends."
**On the landing:** "Keep one power for a chart."

## Keel Nail (floor 7)
**Build.** items.js, a new case in both functions, with `o.t` the floor:
- `X.canCraft(it, 'nail', o)`: the first line already refuses drowned items, an unfinished Graft, Kept and plain items. Then `it.il < nailTo(o)`, where `nailTo = o => dropLvl(Math.min(16, o.t, EG.topTier(o.h)), 2)`.
- `X.craft`: `it.il = nailTo(o)`. For a Found item `X.craft` already sets `it.sv` before the change, which keeps its price where it was.
- Nothing else is needed. `X.itemMods` and the weapon figure read `it.il`, and `X.canCraft` for Graft and Rising opens by itself. No line moves.
**Why it is safe.** It reaches only the level of what your own best tier drops. Weapon base at tier 4, 7, 10, 13 against 16: 5.1, 3.4, 2.3, 1.5 times less.
**Weakness.** For a Named item a second copy already does this (`X.gain` takes the higher level). It is worth most on a Found weapon, so say so.
**Refuse, with the words:**
- "It is already as strong as this nail can make it."
- "A Drowned Ember was used on this. It cannot be changed again."
- "A Kept item cannot be changed." (Those drop at the top anyway.)
- A jewel, unless its lines gain a step: "A jewel gains nothing from a nail."
- Items not worn or in the bag, such as one still in a chest.
**Button:** "Raise it". Small: "Keel Nail from floor 7".
**Before the tap:** the item's own first line, then and now, by `X.lines` on a copy, and `uLineGain`'s "+31% damage".
**Note:** "Raised to the strength of floor 7. Its lines are the same, and embers can now make them better."

## Pilot's Pen (floor 10)
**Build.** endgame.js, two functions beside `E.craftChart`, not an entry in `CC` (whose last test is `h.cur[k]`, and `E.CHART_CUR` would list it as an ember):
- `E.whyPen(h, c, out, i)` gives '' or a reason. `E.pen(h, c, out, i)` swaps one danger for one you choose: `c.m[c.m.indexOf(out)] = i; if (c.mt) delete c.mt[out]; c.salt = i; IT.chartRoll(c)`.
- `chartRoll` without `fresh` keeps the tiers of the other dangers and rolls the new one's.
- `c.salt = i` means Roll again keeps it (`E.rollChart` already honours it). That is what makes one pen worth having: write the danger you want, then roll the rest round it.
- **A swap, never an extra.** `c.r` stays true, so a chart with one written danger cannot pass for Rough and earn the Rough mark in `E.settle`.
- **Leave out aims.** A pen that writes Strip the wreck on your highest chart is the sea cheat above, in the player's hand.
**Refuse, with the words:**
- `c.free`, or `spec(c)`: "This chart cannot be changed." Drowned: the line `canC` has.
- No dangers yet: "Roll its dangers first."
- `i` already on it: "It has that one already."
- `i` in `NOBOSS(c)`: "This chart has no boss, so that would do nothing."
- `i` in `h.avoid`: allow it, but show the avoid warning, since `E.rollSafe` will then stop with its own reason.
**Button:** "Write a danger". Small: "Pilot's Pen, 1 left". Then tap the danger to strike out and the one to write; each shows what it pays.
**Note:** "Short of Breath is written in. Rolling will not remove it." If another danger was salted, add: "Thin Coat is no longer salted."

## Second Sailing (floor 13)
**Build.** Setting it puts `c.sail = 1` on the chart and takes one from `h.prz`. The mark rides in `C.map.eg.chart`, because `E.launch` copies the chart. In `E.settle`, **before** the loop over `G.charts`:
`if (res.won && c?.sail) { const b = { ...c, id: nextId() }; delete b.sail; delete b.s; h.charts.push(b); res.back = b; }`
- First, because `E.launch` has just freed a place, so there is always room; after the drops the case may be full, and `E.mend` cuts at 24.
- `delete b.s`, or the salt spent on it is charged twice in the haul.
- `loose(h)` and the harbour's bulk selling must skip `c.sail`, or a full case sells it. `sk` in harbour.js must include it, or it hides in a stack of plain ones.
- It returns drowned if it was drowned. That is the point: the eight danger chart you got once.
**Refuse, with the words:**
- "It is already marked to come back."
- Free and key runs, by `E.isSpecial(c)`: "This run has no chart to bring back." Rip Keys and Seals are not returned either.
- Lures are not returned. Say so before the tap.
- A loss, or a page closed: it is gone. A win only.
- A Strip the wreck won with no crates opened (`AIMS.stat(C).crates`): it does not come back.
**Button:** "Bring it back once". Small: "Second Sailing, 1 left".
**Note:** "Win this chart and it comes back to you, once. Lures do not."
**After the win:** "The Wreck, tier 14, is back in your charts."

## Cold Chisel (floor 16)
**Build.** items.js, a new case with `o.i` the line:
- `X.canCraft(it, 'chisel', o)`: `it.r === 2 && !it.chis && loose-or-salted line o.i && entries left`. Test the entries on a copy without line `o.i`, leaving out the family that is cut, so it can never come straight back.
- `X.craft`: `const old = it.mods.splice(o.i, 1)[0]`, `L = entries(it, x).filter(e => e.a.fam !== AFX[old.a].fam)`, `const e = roll(L)`, then `it.mods.splice(o.i, 0, mkMod(e.a.id, e.t))` and `it.chis = 1`. Put it back in the **same place**: `it.salt` is a position, and `X.rollMod` pushes to the end.
- If `o.i === it.salt`, delete `it.salt`: the salt was on the line that went.
- Use `craftFor(o.h)`, as Graft does. That table stops one step short of the best (`craftTop`), so a find can still beat it.
- `X.pool(h, it, 'chisel', i)`: the Graft branch on that same copy, so the odds are shown.
- `open()` insists on a line about how you play when none is left. Cut the only one and another of its kind comes; the pool shows this, so no extra words.
**Refuse, with the words:**
- `it.chis`: "This item has been cut once already."
- A gold line: "A gold line cannot be cut."
- Named: "Only a line of a Found item can be cut." Kept and drowned: the lines `uNo` has.
- No line picked: "Tap the line you want to cut."
**Button:** "Cut this line", then "Tap again". Small: "once for each item".
**Note:** "Cut: 12% rime resistance. In its place: 31 life."

## Tests to write first
1. Close the page on each button; reload; the prize is spent and the change made, or neither.
2. Every refusal above, from rules and page both.
3. `E.mend(JSON.parse(JSON.stringify(h)))` leaves `h.prz`, `it.chis` and `c.sail` as they were, and gives an 8.0 save an empty `h.prz`.
4. A chart that has come back does not come back again. A nailed, chiselled item sells for no more than before.
5. Bots with one of each prize a run against bots with none, after equal turns: over 10 points more tier 16 wins and the Chisel goes first.
