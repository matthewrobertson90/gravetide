# Expert A, Wrecklight (pyre)
**Basis.** Ten maps opened by hand on 4.0 (tiers 1, 2, 2, 4, 4, 8, 8, 12, 12, 16); two finished entirely by hand, the rest closed by the bot. Bots: three careers of 20 maps, 30 maps comparing two builds, 12 careless maps, so small samples. My two formats are unplayed designs.

## 1. What it is like now
**Best moment (tier 12, fire-spreading build).** Monsters bunched up on my False Light. After one Murkbloom, one Emberlob killed two and the fire jumped and killed four more. That is the class, and it hides behind an ascendancy node.

**Best pack (tier 4).** Five monsters: a rare Tidehound, a fine Lamplighter, a Brute, two small ones. Three turns, and every card mattered.

**Dullest.** Tier 1: the first card kills all four Husks. Tier 16: nine Tidehounds in two rows. Tier 8: a Glass Ray with 90k life when my card did 4.5k; it took ten turns to die.

**What I play.** Evil Eye, Emberlob where most stand, second Emberlob "tired", Burn the Boats if near, step off red. Boss: Emberlob, Boats, Emberlob, every turn.

Early (tiers 1-3) is too easy, but every map improves you. Middle (4-7) is flat: no losses, no new toy. Late (8+), one mistake is a fall.

**The damage number lies.** Swapping a tier 12 character to burning dropped sheet damage from 298k to about 190k. The bot was faster and safer with it, winning 15 of 15 against 13 of 15:

| Tier | Blast build, turns | Burn build, turns |
|---|---|---|
| 8 | 13.0 | 8.4 |
| 12 | 14.4 | 7.2 |
| 16 | 9.8 | 8.4 |

The upgrade arrows steer players away from the better build.

## 2. What a map should be
### Format 1: The Dark Shore (my bet)
One continuous place, **7 wide and 24 deep**, dark, seen through a 7 x 8 window that follows you. Squares are about 55 px at 390 px. Drag to look ahead.

- **Nothing awake: you walk freely**, no turns, no cards.
- **Five packs of 4 to 6 stand there from the start**, as dim shapes. Two sleep alone. One patrols a marked loop. Two are roped: wake one, wake both.
- **Waking.** You come within 2 squares, or you hit one. A light or noise within 3 squares wakes only those it reaches, so you can pull two from six. An unhurt sleeper takes 50% more from the first blow.
- **Leaders carry their prize in sight.**
- **Three beacons.** Lighting one costs 2 breath and wakes its guards. It is your checkpoint, refills flasks, offers one blessing of two, and takes 10% off the boss.
- **What pulls you on:** the tide. From turn 8 it swallows the nearest row every second turn, shown two turns ahead. It stops one row short of your last beacon.
- **What turns you back:** two side pockets, each a leader and a chest. There is time for one, or both if you fight brilliantly. At any beacon you may go home with what you hold and give up the boss prize.
- **Ground, one kind a biome plus rock:** oil (burns), shallows (carries storm), deep water (drowns the shoved; leaders take 25% of life instead).
- **End:** the lighthouse, a still 7 x 8 arena with two pieces of ground to use.
- **Length:** 16 to 22 turns, 20 to 26 kills. At a guessed 18 seconds a turn, that is 5 to 7 minutes.

```
 r0  . . B B . . .    B boss, 3 x 2 lighthouse floor
 r1  . # B B . # .    # rock
 r2  . . . . . . .
 r3  # # . * . # #    * beacon 3
 r4  . z z o o . .    z sleeper   o oil
 r5  . z L o o # .    L leader, prize in sight
 r6  . . z . . # $    $ side pocket, chest and leader
 r7  # . . . . . L
 r8  # # . p . # #    p patrol, its loop is marked
 r9  . . . p . . .
 r10 . ~ ~ * ~ ~ .    ~ deep water, beacon 2 on a causeway
 r11 . ~ ~ . ~ ~ .
 r12 . z z . z z .    roped packs either side
 r13 . z L . L z .
 r14 $ # . . . # .    (rows 15-23: beacon 1, first pack, start)
```
**For the others.** Storm: shallows and roped packs make long chains. Reaver: rock necks two squares wide, and deep water to shove into. Stalker: the first blow on sleepers, and slipping past a pack. Wakekeeper: the dead hold a neck, but they wake sleepers too, so sending everybody forward is punished.

**Main risk:** pulling monsters one by one, safely and slowly. Tide, ropes and one light a turn should answer it. Test that first.

### Format 2: The Burning Wreck
A ship of **nine rooms, 3 x 3, each 6 x 6 and one full screen**. A small plan shows all nine, and each door shows what is behind it: pack size, ground, prize.

- **Doors are one square wide.** Monsters follow through them. Fire, water and lightning cross them.
- **The Captain hunts you.** His mark moves one room on the plan every 3 turns, and he takes over any room he enters. From tier 8, survivors join him.
- **You choose where to meet him.** Lay the trap, then ring the bell to call him.
- **Going on:** each cleared room gives a prize or a hold over him (his rope, his hook: one boss move removed). Most maps clear 4 or 5 rooms. You may fall back to a cleared room, still trapped.
- **End:** the Captain sinks, or you leave by the boat in a corner room.
- **Length:** 15 to 20 turns.

```
[start ]-[ 4 z  ]-[ $ L ]
    |        |        |
[ oil 5]-[ kegs ]=[CAPTAIN] -> moves in 2
    |                 |
[ 3 z* ]-[ pool ]-[ boat ]
```
**I bet on The Dark Shore.** It feels like running a map, and False Light becomes a way to choose your fight. If you join them, bring in the Captain: from tier 8, the boss leaves his lighthouse at turn 18.

**For any format:** packs of 4 to 6; small ones die to one card, ordinary ones to two, leaders to five or six; no monster above 8 cards except bosses.

## 3. My class, most felt first
1. **False Light is aimed.** Now it lands wherever the first skill card lands. New: a free button once a turn, any empty square within 4. It draws the 3 nearest within 3 squares. At the end of the monsters' turn it explodes for 60% of the main card, **plus 25% for each monster caught**, up to 185%.
2. **Fire stays on the ground.** Emberlob leaves fire on its centre square for 2 turns, Burn the Boats on the squares next to you. Standing in it or entering it: 35% of the main card, you included at 8% of life. Oil burns 3 turns at double. Replaces the 60% and 50% burn chances: these cards now always burn.
3. **Chain fire for every Wrecklight, at level 10.** A burning monster that dies passes 70% of its remaining burn to all neighbours. Count it on screen: "Fire x6". At x4, gain 1 breath, once a turn. Ashmother's first node becomes "fire jumps 2 squares and passes on 100%".
4. **Burn the Boats is the finisher.** Radius 1 instead of 2, base 39 kept. Every burning square on screen also goes up: 45% to it and its neighbours, at most 3 hits a monster, and the fires go out. Cost 2.
5. **New skill, Tar Barrel**, replaces Wrong Stars in the Wrecklight's gem choices from level 5. Cost 1, rolls 4 squares in a line, 30% of a normal hit, pushes the first monster 1, leaves oil on 3 squares.
6. **Powder Boy is a bomb you set off.** Your fire or False Light touching him explodes him for 180% within 1 square (now 150%, only when he falls).
7. **Evil Eye marks one monster:** 60% more damage for 3 turns, and it jumps to the nearest when that one dies. Replaces 30% on everybody.
8. **Two keystones on the tree.** *Walk Through It*: your fire cannot hurt you, you deal 30% more while standing in it, your ward does not return. *Never Goes Out*: ground fire lasts until used, but you have no False Light.

Also: show "one hit" and "over three turns" on the sheet, and use the second for this class's upgrade arrows.

## 4. Items
| Item | What it turns on | Found |
|---|---|---|
| **One Match** (staff, reworked) | Chain fire jumps 1 further. Your first skill each turn hits one square only, for 60% more | tier 3+ |
| **Tar Coat** (chest) | You leave oil where you walk, 3 squares a turn. 40% less damage from your own fire | tier 5+ |
| **Compound Interest** (off-hand, reworked) | Each chain kill adds 8% to later burns, up to 80%, until a turn without a chain | tier 6+ |
| **The Second Lamp** (off-hand) | Two False Lights, each 30% weaker | tier 8+ |
| **Warm Feet** (boots, reworked) | Once a turn, step from one burning square to any other within 5 | tier 10+ |
| **"Long-burning"** (rare weapon or gloves) | Ground fire lasts 1 more turn. Only one can be worn | tier 4+ |

**How they drop:** carried in sight by a leader or inside a side pocket, never from a small monster. A first build item is certain by map 10, chosen from two for your class. After that, about one in 12 maps; chase versions one in 50.

**Measured in 4.0 (60 bot maps):** 17 items a map. Upgrades worth 3% or more: 3.2 a map in tiers 1-3, 1.2 in tiers 4-7, 1.0 in tiers 8-10. After tier 3, 15 of 42 maps had none.

**What would excite me:**

| Tiers | Items a map | A real upgrade |
|---|---|---|
| 1-3 | 3 | every map, 15-25% |
| 4-9 | 3-4 | every second map, 10-15% |
| 10-16 | 4-5 | every fourth map, 8-12%, or a rule change |

No rare should have more than four lines, and one should speak to a skill, crew or knack.

## 5. When the build comes online
1. **Level 1, Bait:** aimed False Light, Emberlob.
2. **Level 5, Fuel:** Tar Barrel or Powder Boy.
3. **Level 10 (about tier 4), It Spreads:** chain fire and its counter.
4. **Tier 5-6, The Harvest:** first ascendancy node and first build item; Boats cashes in a burning screen.
5. **Tier 10, Pick your fire:** Warm Feet, The Second Lamp or a keystone.

## 6. Difficulty
| Tiers | Bot result | Verdict |
|---|---|---|
| 1-3 | 0 of 18 lost, 8 turns | Fights too easy. Make the first pack last two turns |
| 4-7 | 0 of 27 lost, 0.2 falls; careless won 4 of 4 at tier 4 | Too easy. Aim for 0.5 falls and 3% lost |
| 8-10 | 4 of 15 lost, 1.4 falls, 18 turns | A cliff. Aim for 8% lost, 14-18 turns |
| 12-16, typical characters | 2 of 20 lost; careless lost 3 of 4 at tier 12 | About right, but through one-hit deaths |

**Unfair:** blows. Damage grows while toughness stands still, 2.3k at level 15 and 2.3k at level 25 in one career. Tier 8 showed 1.1k, tier 12 2.0k and tier 16 3.4k in one turn, against 572, 1.2k and 1.7k of life and ward. Cap an ordinary blow at 45% of life and ward, a leader's at 60%, a boss's marked blow at 80%.

**Also unfair:** a Bloater bursting beside me took 56 of 141 life unannounced. Mark its burst squares when a card would kill it.
