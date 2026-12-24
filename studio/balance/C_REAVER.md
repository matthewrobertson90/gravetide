# Tallyman (reaver): what was built
Rules: `cls_reaver.js`. Numbers: `SLATE` in data.js. Checks: tests/rules.js (10, all pass).

## The loop
Shove them into something, take their blows on the slate with Last Call, clear it by killing before it falls due.

| Part | As built |
|---|---|
| **Slate** | 70% of each blow is written down, due three turns after the first line. A kill clears 12%, a leader 30%, a broken boss guard all of it. +1% damage for each 1% owed, up to 60%. The clock stops while nobody is awake. |
| **Paid in Full** | Clear the last of it: 60% of the main card to all next to you, +2% for each 1% cleared, up to 220%, and 1 breath. Once a turn. |
| **Heavy Hands** | First shove each turn is free and goes 2 squares. A bump is 100% of the main card to both. |
| **Boathook** | Second skill from the start. As the paper. A boss stays and you are pulled to it. |
| **Last Call** (was Foghorn) | Next card +40%, draw 1, monsters within 4 come for you only. **Every blow until your next turn goes on the slate.** Anyone without a slate gets a barrier of 25% of life. |
| **Sweep** | 2.3. A kill with it gives one more move, once a turn. |
| **Breakwater** | Up to the Neck: if you have not walked, 3 free shoves (not 4) and 30% less damage. Firm Footing: bumps +30%. |
| **Bad Debt** | On Credit: 8% of life a missing breath, 3 cards a turn, on the slate. |
| **Interest Only** | Shambles keystone. Never due, grows 10% a turn, up to +100% damage, no leech, you fall at 100%. |
| **Items** | The Harbour Wall, Tow Rope, Receipt (new); Red Ledger, Two Shores (reworked). |

**One new thing at a time:** 1 Sweep and Boathook (the first map deals only Sweeps), 2 Last Call, 3 first knack, 4 crew, 5 Gravequake.

**For everybody:** a bump takes 40% of your main card from each, 1.6 times that into rock. `BOARD.bump(C, e, rock)` is both the number shown and the number dealt. No ambush bonus.

## Changed from the paper, and why
- **The slate takes its share before ward, and counts in life and ward together.** Built as written it was dead again: 0.4 of a life owed a map, Paid in Full once in ten maps. Now a careless player owes 2.6 to 3.4 pools a map and sees Paid in Full about twice.
- **Last Call's barrier became "all on the slate".** The barrier ate the blows the slate needs. This is now the class's set-up.
- **Paid in Full grows with what you clear.**
- **Follow through is a free move**, not a step into the exact square.

## Not built
The four item lines have working stats but no rows in the item tables, which loot owns: `bumpP` (gloves, 20 to 60), `slateK` (belt, 2 to 5), `shoveN` (boots, 1, rare), `f_hookfree` (weapon, rare). `t_debtair` now reads "Paid in Full gives 1 more breath".

## Played by hand
Not the full list the brief asks for. By hand: the first map's opening pack, single fights at tiers 8, 12 and 16, and two turns of a boss at 8. Levels 2 to 11 and tier 5 were played by the bot. Tier 12 was Bad Debt, tier 16 a Breakwater build with Interest Only.
- Best: tier 16, seven awake. Last Call twice, 52% owed, then a shove and a Sweep at +52%.
- One free shove killed three Choristers at tier 8, so bumps lost the ambush bonus.

## Measured
Bots, 18 maps a cell, 25 Dec about 01:40, while loot and monster numbers were still moving.

| Tier | Careless: lost, turns, falls | Thinker: lost, turns, falls | Target lost (careless / thinker) |
|---|---|---|---|
| 3 | 0%, 18.4, 0.06 | 0%, 11.9, 0 | 5 / 0 |
| 5 | 0%, 25.1, 0.39 | 0%, 16.6, 0 | 25 / 1 |
| 8 | 0%, 21.2, 0.39 | 0%, 16.3, 0.33 | 45 / 3 |
| 12 | 6%, 21.1, 0.83 | 0%, 13.1, 0.28 | 60 / 6 |
| 16 | 0%, 16.5, 0.56 | 6%, 13.4, 0.28 | 70 / 12 |

Map length is on target for the thinker. **The careless player is far too safe, and that target is missed.** At tier 8 it was the same for all five classes (9 maps each, lost 0 to 22%), so I left it for the monsters' numbers and did not tune the class down. It needs measuring again when they settle.

Tier 12, 12 maps, thinker turns: base 16.2, Breakwater 15.6, Bad Debt 13.9, Two Shores 11.1 (probably too strong).

## Still open
- The thinking bot shoves well but does not set up the slate: it owes 0.2 to 0.9 of a pool a map.
- The end-of-turn warning is one row short when the tide is about to rise (shown 157, took 192). It is in WORLD, not here.
- tests/board.js still assumes the old board; 17 checks failed there when I last ran it.
- Boathook's picture is a copy of the harpoon's.
