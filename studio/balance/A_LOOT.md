# A: loot and progression

**How I tested.** One map whole by hand (Tallyman, tier 1). On eight more I played the opening turns and a bot finished: Tallyman tiers 2, 2, 5, 8, 16; Wrecklight 1, 4, 12. That is short of the ten by hand you asked for. Then one bot career of 50 maps for each of those two, and a scratch copy of the rules with my numbers for 40 maps each. One seed a class, so trust the big differences only. Storm, Smuggler and Wakekeeper were measured as typical characters, not played.

## 1. What it is like now
**Best moment.** Tier 8, three Glass Rays round me, a blow of 1.8k coming and 676 life. I found the one safe square from which a sweep killed two of them, and took nothing. No item had a part in it.

**Dullest.** Reading the bag. Tier 8 gave 19 items; the best was worth 1%. By map 3 the Tallyman had found four rare weapons: one he could use, two bows, and a minion sceptre.

- **Early:** a rare weapon from the first boss (+29 to 36%) is the best drop in the game. Then piles die to one card. One turn on a tier 4 map (two cards) dropped seven things: hood, letter, lure, tincture, circlet, chart, lure.
- **Middle:** items stop mattering. The Wrecklight went from map 11 to 25 (tiers 5 to 11) through 305 items, and not one was worth 10%.
- **Late:** 25 to 42 items a map. On map 31 he found **Compound Interest**: damage x4. It can drop from tier 5 and is worth +99% there. That is the game we want, 25 maps late and by luck.

What felt like loot was the mid-map blessing ("1 more area radius") and an ink that made a card free. They change the next turn. "2% more damage to monsters next to you" does not.

## Why loot is dead: four causes
1. **Lines are tiny.** On a typical tier 8 character, 72 to 76% of lines are the two worst tiers, 10 to 24% of the best value.
2. **Three trades of five do not need gear.** Damage from all twelve slots together:

| | tier 5 | tier 8 | tier 12 | tier 16 | tree at 12 |
|---|---|---|---|---|---|
| Wrecklight | x1.6 | x1.6 | x1.9 | x3.2 | x9.8 |
| Steeplejack | x2.0 | x1.9 | x1.8 | x2.2 | x6.2 |
| Wakekeeper | x2.1 | x1.9 | x1.9 | x3.2 | x11.6 |
| Tallyman | x3.1 | x3.6 | x5.6 | x12.7 | x9.2 |
| Smuggler | x6.6 | x8.3 | x8.9 | x19.6 | x6.1 |

Attacks grow with the weapon. Spells and the dead grow with gem level (x1.139 each), so a wand is decoration.

3. **Drops do not know who you are.** Bases and lines are nearly even across trades.
4. **About ten kinds of thing drop.**

## 2. What a map should be
### Format one, my bet: The Wreck
A map is the plan of a sunken ship: 9 rooms, 3 across and 3 deep, joined by doors. A room is one 7 x 7 board (squares about 52 px at 390). The plan is a strip above the board; tap it to open.

```
        THE PLAN                    A ROOM (7 x 7)
 [BOSS ]=[ ?  ]=[coat]          . . . D . . .    D door
    |       |      |            # . . . . ~ ~    # crate, blocks shots
 [ink ]=[bell ]=[AXE*]          # . b b . ~ ~    ~ water
    |       |      |            . . . L . . .    L leader, wears the axe
 [quiet]=[YOU ]=[ring]          . b . . . . #    b sleepers
  water rises from the bottom   . . . . . . .
                                . . . Y . . .    Y you
```
- **You see the loot first.** Each leader wears what he drops and uses it on you: an axe leader hits harder. The plan shows the slot of each, and a named item glows.
- **One pack a room, 3 to 5 monsters**, asleep until you step within 3 squares, hit one, or make a kill. A room with its door open to a fight wakes after 3 turns, and comes through that door.
- **The water is the clock.** From turn 9 the bottom row of rooms floods, then a row every 7 turns. Flooded rooms cost 2 breath a turn and their loot is gone. The plan says when.
- **You fight 4 or 5 rooms of 9.** The boss room is open from the start.
- **Turning back:** a hatch in the start room and one in each corner ends the map with what you carry. Fall, and you lose the best thing you carry. That is the bet.
- **Ground:** one thing a room, for both sides. Crates, shallow water, oil, a drop into the hold you can shove things down.
- **End:** boss, then his chest: three items, keep one. 14 to 20 turns, 18 to 22 kills.

Why it suits everyone: doorways make lines for Smuggler and Steeplejack, corners for the Tallyman, oil and clumps of sleepers for the Wrecklight, and the Wakekeeper's dead hold a door. It needs a new board a room, not a scrolling one.

### Format two: Low Water
One open seabed, 13 x 13, seen through a 7 x 8 window that follows you. The boss is asleep in the middle, in sight. Five packs sit round the edge, each guarding something. Two patrol a path drawn on the sand.
- The tide is out for 16 turns, then takes one ring of squares every 2 turns and drives everything left towards the middle.
- **Noise:** each skill card makes 1, an explosion 2. At 6 the nearest pack wakes, so cheap turns are quiet.
- Choose the order, lure one pack into another, wake the boss early, or leave by the causeway. 16 to 22 turns.

**I would bet on the Wreck.** Everything fits one screen, the choice is made with your eyes on the loot, and each room can be a small designed puzzle. Low Water is grander, but on a phone you fight what you cannot see.

## 3. The pace of a career
"Gear" is the damage all slots together should multiply by. "Tree" needs about a quarter off its plain increased damage from level 20.

| Tier | Level | Gear | Tree | A 10% find every | What should happen |
|---|---|---|---|---|---|
| 1 to 2 | 1 to 5 | x2.5 | x1.8 | map | First weapon. Main card kills a Husk in one |
| 3 to 4 | 6 to 12 | x4 | x2.5 | 1.5 maps | **First named item, chosen from 3** |
| 5 to 7 | 13 to 20 | x6 | x3 | 2 maps | **First trade line.** The build has a rule |
| 8 to 10 | 21 to 28 | x9 | x4 | 3 maps | **Second named item**; rule meets rule |
| 11 to 13 | 29 to 34 | x15 | x6 | 4 maps | Biome lines, tier 2 lines. Finish slots |
| 14 to 16 | 35 to 45 | x25 | x8 | 5 maps | Top lines, chase items |
| past 16 | 45+ | +8% a tier | | 8 to 10 | Perfecting |

Half the steps should be 25% or more up to tier 7, a quarter after.

## 4. The loot system
### Tested: fewer, stronger, yours
In the scratch copy I made spells and the dead use weapon strength, raised the weakest lines, leaned drops to the build, removed plain and fine drops, and raised monster life and blows to match.

| Maps | | items a map | one in how many is worth 10%+ | maps with such a find |
|---|---|---|---|---|
| Wrecklight 1 to 10 | 4.0 / mine | 16.9 / 3.6 | 12 / 3 | 6 / 8 of 10 |
| Wrecklight 11 to 25 | | 20.3 / 2.6 | none in 305 / 7 | 0 / 5 of 15 |
| Tallyman 11 to 25 | | 26.7 / 3.9 | 67 / 5 | 4 / 7 of 15 |
| Tallyman 26 to 40 | | 42.1 / 3.9 | 90 / 5 | 5 / 8 of 15 |

A seventh of the items, more good finds. Two warnings. The Wrecklight lost 5 of maps 11 to 25 (0 in 4.0), so my monsters were too hard for him. And the gear of a typical tier 16 Wrecklight came to x90, far over my x25.

### Rarities: three
**Found** (3 to 6 lines), **Named**, **Kept**. Plain and fine go. Everything small becomes salt without a word: one number at the end.

### Number of drops

| | Worn by leaders | Boss chest | Named |
|---|---|---|---|
| Tiers 1 to 4 | 1 | see 3, keep 1 | **choose 1 of 3 at the first tier 4 boss** |
| 5 to 10 | 1 to 2 | see 3, keep 1 | about 1 in 5 maps |
| 11 to 16 | 2 | see 3, keep 1 | about 1 in 4 maps |

- Chest: always one for damage, one for staying alive, one odd (a trade line, or a base for another build).
- Named: 70% from your trade's list, ones you lack first. Never more than 8 maps without; the count is shown.
- A second copy melts into the first: the higher item level, and the better of each number.
- 15% of drops ignore your trade, so a surprise or another character's prize still happens.

### Lines
- **Strength by tier**, best to worst: 92-100, 78-88, 66-76, 56-64, 47-54, 39-45, 32-37, 26-30% of the best value (the worst was 10-16%). Level gates stay. Only the best three open tiers roll: 15, 35, 50.
- **Lean:** lines your build wants (7+ in `BUILDS`) x2, lines it cannot use (3 or less) x0.2. I tested 2.5; it ran hot.
- **Lines on an item:** 3 or 4 below level 20, 4 or 5 to level 47, 4 to 6 above.
- **Weapon strength for all.** Spells and the dead: `base x 1.05^(level-1) x 1.0322^(item level x 0.7) x make x (1 + 0.6 x weapon damage line)`. A wand becomes the best thing a caster can find.
- **Cut** 182 lines to about 110. First to go: item quantity and rarity, plain or inked cards, cards held, no breath left, the turn after losing life.
- Anything that counts waves or a crowd must be rewritten for small packs: `c_crowd`, `cd_wave`, `cd_open`, Crowd of One, Everybody's Coat.

### Trade lines: new, two a trade
Gold, one an item, only on gloves, boots, off hand and amulet, from item level 22 (tier 5). About 1 Found item in 8. Never crafted.

| Trade | Line | Line |
|---|---|---|
| Wrecklight | Emberlob leaves its square burning 2 turns, 40% a turn | False Light pulls from 2 squares further |
| Steeplejack | Stormleash jumps back to its first target for 60% | Thunder also shocks |
| Tallyman | Flensing Sweep also hits the squares behind you for 50% | Clearing debt gives 1 breath, once a turn |
| Smuggler | Eel Knives go through the first monster | Contraband hits 40% harder for each turn hidden, up to 2 |
| Wakekeeper | A raised Husk strikes as it arrives | A Named who falls leaves you 1 breath |

### Six build-making Named items
Existing ones do half this work: Compound Interest, Weeping Eel, Flensing Hook, Murkwater Knife and Choirmaster's Baton should be the tier 4 choices. Only Murkwater Knife must move, from item level 25 to 18. New:

| Item | Rule | From |
|---|---|---|
| Left On All Night (Wrecklight, off hand) | False Light explodes on two turns running, the second time for 150% | tier 8 |
| Every Other Sunday (Steeplejack, amulet) | Thunder comes on every second card, at 65% | tier 8 |
| Paid in Full (Tallyman, gloves) | When you pay a debt, everything next to you takes 5 times what you paid | tier 8 |
| False Bottom (Smuggler, chest) | Contraband hides two cards | tier 8 |
| One Good Man (Wakekeeper, helm) | You can raise one only. He has the life and blows of all of them | tier 8 |
| Best Foot (anyone, boots) | After you move 2 squares, your next card reaches 2 further | tier 5 |

**Chase:** the nine Kept, tier 14 and up, 1 in 60 boss kills, plus their letter sets. Each boss shows its shelf of three Named on the chart. Your missing ones show as outlines.

### Crafting is the floor, drops are the ceiling
Seven gear embers and seven tinctures become **four embers**; about 1 a map to tier 6, then 2 (now 3 to 9).
- **Flux:** roll all lines again. On a Named item, its numbers.
- **Graft:** shows three lines for your build. Take one.
- **Rising:** raise a line you choose by one tier, as far as tier 2.
- **Drowned:** the gamble, as now.

Top lines, trade lines and rules only drop. Inks stay, and drop as cards: about 1 in 3 maps.

### Making a drop an event
1. The leader wears it, so you wanted it before it fell.
2. It lies on its square, lit, until you step there or the room is clear.
3. The card says one thing: **"Emberlob 1.2k to 1.6k. Kills a Husk in one."** The lines are one tap away. `IT.compare(...).cards` already has those numbers.
4. Sound follows how much better it is for you, not the colour.
5. One filter switch: "Only what helps this build, and Named".

### Where it is built

| Change | Where |
|---|---|
| Tier strength, odds | `TIER_F`, `TIER_W` in items_data.js |
| Lines on an item | `countW`, items.js |
| Lean | `table()`, items.js (add the build to its memo key); `makeItem(il, r, {h})`, engine.js; `IT.pool` must use the same lean or its odds lie |
| Which bases fit | new `IT.fitsBase(h, base)`; used in `makeItem` |
| Weapon strength | `derive` and `buildSkill`, engine.js; add `wlocal` to the spell and minion `BUILDS`, and retag it in `AFXTAG` |
| Counts, chest | `dropRates`, `Combat.drop`, `give`, engine.js; `res.choice` in `settle` already offers gems, so copy it |
| Worn by leaders | the pack maker sets `e.wears`; `drop` gives that item |
| Named by trade, no long gaps | `makeUnique`, `uniqShare`, `uniqP`; new `h.dry`; `UNIQ[].cls` |
| Trade lines | `AFFIX` rows with `cls: 'trade', own: 'pyre'`; filter in `table()` |
| Embers | `CUR`, `X.canCraft`, `X.craft`, `X.pool`, `TINCTURES`, `SALT` |
| Other makers of items | `EG.chest`, `EG.onKill` (rip jewels), `EG.rareWith`, market, ui.js `buyrare` |
| Afterwards | `node items.js ref 8000`, delete the PARS file, `tests/items.js`, `tests/value.js` |

My working copy is `/tmp/a_loot/g`, the difference `/tmp/a_loot/proto.diff` (a hack: the hero is a global called LEAN).

## 5. When a build comes online
1. **Armed**, level 2: first boss weapon.
2. **Named**, level 10 to 12, tier 4: choose 1 of 3. This is the build.
3. **Trained**, level 14 to 18, tiers 5 to 7: first trade line and the third knack.
4. **Doubled**, level 22 to 28, tiers 8 to 10: second Named item, whose rule feeds the first.
5. **Finished**, level 35+, tier 14: top lines, then a Kept item that breaks a rule.

## 6. Difficulty now (careful bot, 4.0)

| Tiers | Lost, Wrecklight | Lost, Tallyman | |
|---|---|---|---|
| 1 to 8 | 0 of 20 | 0 of 15 | Too easy to tier 5 |
| 9 to 11 | 0 of 5 | 3 of 7 | All three at tier 9, in a row |
| 12 | 4 of 5 | 0 of 1 | A wall for the Wrecklight |
| 13 to 15 | 7 of 15 | 0 of 5 | His damage had stopped growing |
| 16 to 17 | 1 of 5 | 5 of 22 | One Wrecklight map lost on turn 1: unfair |

Maps from tier 8 took about 20 turns in the middle case, often 30 to 40, once 80. The wall is a loot fault: the monsters grew and his gear did not.

**Monsters to go with this loot** (`CURVE`, my tested numbers cut by about a fifth, so not yet tested). Life: tier 1 150, 3 700, 5 2,700, 8 14,000, 12 78,000, 14 150,000, 15 215,000, 16 340,000. Blows: 42, 165, 620, 2,150, 4,400, 5,600, 7,200, 10,000. Those are for today's packs; small packs need more life each.
