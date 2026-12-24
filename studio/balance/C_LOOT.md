# Loot and progression, as built
Numbers live in `LOOT` (items_data.js). `lootPlan()` in engine.js turns them into the plan of one map; the map, the chest and every shown chance read that plan.

## Built
- **Rarities:** Found (3 to 6 lines), Named, Kept. Internal numbers are still 2, 3, 4.
- **Lines:** new tier strengths, best three open tiers only. 156 rows: 32 marks, 10 gold, 5 for one class.
- **Lean:** 85% of finds fit your build.
- **Weapon strength:** spells and the dead grow with it (`D.wp`).
- **Leaders:** two a map wear what falls. Weapon or off hand: 12% harder blows. Other pieces: 15% more life. The hard side of a fork always has one, with a line at its best tier.
- **Boss chest:** three things, keep one. The odd one is Named, gold, or has a best-tier line.
- **Named:** choose one of three at the first boss of tier 4 or deeper. After that one is offered within 8 maps. 70% come from your class's list, missing ones first. Copies melt together.
- **Gold lines:** two a class, about 1 find in 9. The class engineers built the effects.
- **Embers:** Flux, Graft (choose one of three), Rising (you choose the line), Drowned. Embers never reach an item's best tier; only drops do. Salt can hold one line through the next Flux.
- **Advice:** `IT.compare` counts burns, bleeds and poison, and cards needed to kill an ordinary monster. `IT.tell` gives one sentence.
- **Best Foot** (boots), for anybody.

## Vanished
Plain and fine items; Kindling, Sever, Radiant, Chart and Tallow Embers; all tinctures; raising or holding lines at the bench; random salted lines; 43 line rows; nearly all gems on the ground. Small finds are salt, one number at the end. Charts are rolled with salt. Letter sets are a third shorter. Lures, letters, Soundings, rivals, Fog, Bell and Kept stayed; their texts and amounts are now true. Fog and Rips had bugs on the shore, which I fixed.

## Measured
Ten careers of 30 maps, two a class, thinking bot, Rough charts from tier 6. The first five ran on an earlier curve, and all ten before my last cut to embers and letters.

| Tiers | Items | A 10% find every | A 25% find every | Lost |
|---|---|---|---|---|
| 1-2 | 3.0 | 1.1 maps | 1.5 | 1 of 47 |
| 3-4 | 3.4 | 1.4 | 3.5 | 2 of 42 |
| 5-7 | 3.4 | 1.8 | 15 | 0 of 61 |
| 8-10 | 3.7 | 3.0 | 9 | 1 of 62 |
| 11-13 | 3.9 | 2.4 | 12 | 0 of 60 |
| 14-16 | 3.9 | 3.5 | 7 | 0 of 28 |

"Items" counts the chest piece you keep. By class, a 10% find comes every 1 to 2 maps to tier 4 and every 1 to 6 after; each cell is 1 to 8 maps, so trust only the total.

Everything that falls, after the last cut (14 maps a tier, chest piece not counted): 6.0 to 6.6 on plain charts at tiers 2, 8 and 15; 7.4 and 9.1 on Rough ones at tiers 7 and 13. Rough is still a little over 8.

## Not right yet
1. **Mashing is too safe.** Lost at tiers 3 / 5 / 8 / 12 / 16: 3 / 15 / 8 / 8 / 8% (wanted 5 / 25 / 45 / 60 / 70). The thinker lost none. 40 maps a cell; blows at tiers 12 and up were raised about a quarter afterwards and not run again. But mashers fell at least once in 18 / 53 / 57 / 33 / 30%. With three ropes, harder blows did not fix this: I tried 65% harder at tier 8 and they still lost 8%. Fewer ropes is the lever to try first.
2. **Blows are heavier than the 25 to 35% target.** At 1,650 (now 1,000) a tier 8 blow that landed took 73 to 92% of life and ward, 31% for the Tallyman. I have not measured the final curve. Lowering it makes point 1 worse.
3. **Life in cards differs too much by class** for one curve: at tier 8 about 1 card for the Wrecklight, 25 for the Steeplejack's single hit (returns and Thunder not counted).
4. Few 25% finds at tiers 5 to 7.
5. One bot map (tier 7, Rust Harbour) never ended: a Skitter was stuck behind a sleeping pack.

## Tests
items.js, endgame.js and endgame_data.js pass. endgame.js needs about 55 seconds of processor time, so longer on a busy machine. rules.js still has 60 failures; I fixed the loot ones and did not trace the rest.

## For the interface engineer
| Screen | Change |
|---|---|
| Haul | `res.salt`; `res.chest`, `res.chestKeep`, then `IT.takeChest(h, i)`; `res.named`, then `IT.takeNamed(h, i)`; `res.melt`. Both wait on the hero as `h.chest` and `h.named`, so offer them again after a closed page |
| Fight | Leaders: `wears`, `slot`, `wt` (the sentence). Chests on the shore: a fourth value `{slot, wt}`. Item drops: `up`, `tell`, `more`; sound should follow `up` |
| Bench | Four embers. Pass the hero: `craft(it, k, {h, i})`. After Graft show `it.gr`, then `IT.takeLine(it, i)`: until this exists a Graft leaves an item stuck. Rising: `IT.raisable(it)`. Salt: `IT.quote` and `IT.bench(h, it, 'salt', i)`. Remove tinctures, raise and hold |
| Item card | Lead with `IT.tell(h, it)`. Line kind `trade` is gold. Show `it.melt` |
| Charts | "Roll" costs `EG.rollCost(c)` salt. I made the harbour's button work; it needs design |
| Bag, market | Found, Named, Kept instead of rare, unique; filter "only what helps this build, and Named" |
| Noise | Use `WORLD.noiseAt(C)`, not `K.noise` |

New hero fields: `chest`, `named`, `named1`, `dry`.
