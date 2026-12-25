# P2: the run (Wrecklight, tier 7)
**Played:** one tier 7 map (opening pack and half the boss by hand) and one Marsh visit (first fight by hand); a bot played the rest. One coal on the Marsh killed three and lit four; on the map three coals went on one square. I also ran descents in the real rules with bots, all classes: they measure strength, not fun.

## 1. Working towards
- **First ten minutes:** win the chart the ladder names, and a causeway rises to the Wreck. A stair goes down through its hull, lamps burning underwater.
- **Week three:** "Deepest: 17. At 19: Summons."

## 2. Strength
On every place, boss, chart and stair: **You are too weak**, **A fair match** or **You are far too strong**. Beneath: "About 9 turns to kill. His worst blow takes 80% of you."

A fall says: "Saint Undertow's Slam took your last 391. **Most help: one step left; you had a free move. Next: rime resistance.**" The game replays the turn with each remedy to pick two.

## 3. The shores
- **Marsh 3 to 10**, south to north; Braddock 11. **Ribs 10 to 17**; Oake 18. Beyond, only stairs.
- **Causeways rise** when you first win charts of tier 4, 6 and 9. The Wreck needs 6.
- **Ladder at 690x735:** one column, seven rows of 84 pixels: number, picture, name, verdict, pay. Your next goal is in the middle; far rungs are silhouettes.
- Places three or more below your best tier pay a quarter of the salt and no finds.

## 4. The run
**A level's number is its strength**, on the charts' scale. The stair starts at 8.

**Shape.** One 7x8 room, five or six monsters, no walking. Every fourth level (11, 15, 19, 23) is a **keeper**: a boss set three tiers lower with half his life. Then a landing. Under the Rip already plays rooms in a row (`nextWave`, `GROUND.advance`, `offerRoad`), so life and powers carry over.

**Which way.** After an ordinary level, two stairs show who waits and what it gives: a power, 25% life, or a second prize. Better gift, worse guard.

**Powers.** One of three at the door and after each keeper; more by stair. Never one your build already has.

| Power | Rule | Wrecklight | Another class | Hook |
|---|---|---|---|---|
| Both Hands | Main card also casts your second, free | Coals set off your fires: stand close | Wakekeeper: raising also strikes | `k_pair` |
| On Tick | Short of breath, pay 8% life for each | Empty the hand, then hide | Tallyman: goes on the slate | `f_credit` |
| Long Swell | They act every second turn, twice as hard | Burn one turn, run the next | Steeplejack: bank Thunder on the free turn | `k_berth`, `more_taken` |
| One Trade | Second skill leaves; two more of your main | All coals, no burst | Wakekeeper: raise every turn | `f_alone`, `copies` |
| Full Hands | Draw 2 more, 1 less breath; unplayed cards fly at them | Hold cards while fire works | Smuggler: hide one, throw the rest | `cd_throw`, `draw`, `mana` |
| Heave | First shove free, three squares | Push them into fire | Smuggler: push, then shoot | `f_heavy`, `shoveN` |
| Open Door | Three more a room; 8% more damage for each awake | More to spread fire | Tallyman: more kills to wipe marks | `f_crowd`, wave size |
| Loud Bell | Rooms open with double breath and cards | Oil, coal, burst at once | Steeplejack: early Thunder | `k_bell` |

All go in `C.temp`, like blessings. Loud Bell needs a line (`openWave` skips it in rooms); One Trade must rebuild the deck. Leave out lending another class's sign: `sig()` draws only one.

**Risk.** Each landing adds a prize to your bag. **Go up** keeps it; **go down** stakes it. One life. A fall, or closing the page in a fight, loses the bag, never your depth. The wall remembers: "Saint Undertow, 15. He had 11% left."

**Start** at any landing you have reached. Landings two or more above your deepest pay nothing.

**Prizes.** No gear, salt or numbers, so nobody must descend.
- **Keepsake (11):** one power from this run, for one chart.
- **Second Sailing (15):** a chart returns once after you win it.
- **Summons (19):** choose a chart's boss.
- **Clear Water (23):** an item closed by a Drowned Ember can be changed again.

Fixed the first time, then one of two.

**`h.depth`:** Fathom N is level 16+N. Clearing a deeper level raises it. Owners start nearby.

**Length.** Tier 6 bots reached the first landing in 31 of 50 runs, around turn 24, and fell around turn 37. That is over ten minutes; trim keepers' life first.

## 5. Cut
Fathoms and their Auto; tier choice; Gear, Skills and Tree landings (healing and jumping stay); chart finds washing ashore; the endless mission; climbing hard corners; the Damage figure; plain blessings below.

## 6. Stale first
Rooms after about 15 runs, powers after 25 (guesses).

## 7. I am wrong if
1. **Powers do not bend.** They added no depth for bots. If fewer than 6 of 10 players can say what they did differently, keep only those they name.
2. **No near misses.** With full bosses, 46 of 50 bot runs ended at one, typically with 68% of his life left. Softened, 16 of 50 did; three came within 20%. If under 1 in 5 human falls are that close, drop keepers.
3. **Nobody stakes.** If over 80% or under 20% go up at the first landing, drop the bag. If fewer than 6 of 10 go again at once, leave the descent out.
