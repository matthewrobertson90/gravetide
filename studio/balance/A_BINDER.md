# Wakekeeper (binder), expert A
Played by hand in 4.0: a new character's maps 1 to 3, then tiers 4 and 8 (Husk), 12 (Bone Choir) and 16 (one minion, Only Child). I then wrote my cure as a patch and played it by hand on map 1, tier 8 and tier 12. That is ten maps; from tier 4 I played the opening 1 to 7 turns and let the bot finish. Bots: 24 to 40 maps a cell, so losses are plus or minus 10 points or more. The patch is `/tmp/a_binder/cure.js`, measured with `tc.js`.

## 1. What playing it is like now
- **What I play:** every Raise, then Evil Eye, then end turn. I reached map 3's boss without leaving my first square. By tier 4 I had 8 dead on 36 squares, and "If you end now you take 0" was the usual line.
- **Best moment:** tier 16 with one minion. I stepped on an air pocket, put the Old Captain beside The Piano Teacher and raised at the limit: five kills in a turn, by placement. One big named minion is more fun than nine.
- **Dullest:** turn 4 onwards of nearly every map. At tier 4 six monsters died after I pressed end turn, at tier 12 eight. I had chosen none of them.
- **Early:** map 1's boss died on his first turn to two Raise cards. **Middle:** turns 1 to 3 are tense, then it snowballs. **Late:** the same.

**Why mashing wins (tier 8, 24 maps):**
| Cause | Measured |
|---|---|
| The dead do the work | 93% of damage is theirs; my own aimed cards do 3% |
| They act alone | 40% of all damage lands after end turn |
| At the limit, Raise is the best attack | 25% of damage from one breath, no aim, always in reach |
| They soak the blows | A careless player takes 2.6 blows a map, his dead 11.4 (Wrecklight: 5.7 and 7.9) |
| They come back free after 2 turns | Stopping that alone moves careless losses from 4 to 18% |
| The second skill is dead weight | Drowned Kiss does 2.6% of a Husk's life at tier 8 and 0.9% at tier 16 |

No single cut is enough: each alone leaves careless losses at 5 to 23%.

## 2. What a map should be
### Format 1, my bet: The Wreck (rooms and doors)
A map is a plan of 8 or 9 rooms. You clear about 5, then the keeper. One room fills the screen: 7 wide by 7 deep, about 52 px a square, no scrolling.
```
 PLAN                      ROOM (7 x 7)
 [KEEPER]--[vault $]       # # # D # # #   D door, its sign shows
    |          |           . a . . . a .     what is behind it
 [nurse]--[graves +]       . . o L o . .   L leader, a archers
    |          |           ~ ~ . . . . .   o rock, ~ shallow water
 [stoker]--[pumps ~]       ~ h . . . h D   h husks, asleep
    |          |           . . . . . . .
 [START]---[crew mess]     # # # Y # # #   Y you, in the doorway
```
- **Packs:** 3 to 6, built round a leader, asleep until you come within 3 squares, strike, or spend a second turn in the room. About 20 kills a map.
- **Noise pulls you on.** After 4 turns in one room, the pack behind the nearest unopened door comes through it, with one turn's warning.
- **The tide limits you.** Turn 10: the first rooms flood. Turn 14: the keeper leaves his room and hunts you.
- **Doorways are ground.** One body wide. Hold it, shove through it, or step back and shut it for 1 breath (monsters need a turn to open it).
- **One hazard a room**, on the door sign: steam vents on a count, oil, shallow water, deep water, falling masts. It hurts both sides.
- **Turning back:** leave by the start door with your finds at any time.
- **Length:** 15 to 18 turns, about 7 minutes.
- **Others:** Wrecklight burns a room and shuts the door. Steeplejack uses the pools. Tallyman holds a doorway. Smuggler shoots and slips away. My dead follow me through, and I may go back for a good body before it floods.
- **Why I bet on it:** large squares, no camera, every room a small authored puzzle, and a route you chose.

### Format 2: The Procession (one long causeway)
Ground 7 wide by 24 deep, 8 rows in view, and the view follows you. Unlike the road on `next`, everything is already there.
```
 . . K K . . .   keeper at the far end
 . B . . . o .   B bell: bank your finds, mend
 . ~ ~ L a a .   pack 3, guards the bell
 o ~ ~ . . . .
 . . . . p > .   p patrol, path shown
 . h h . . . $   pack 2 asleep beside a chest
 . . . Y m m .   you and your dead
 = = = = = = =   the tide, one row every 2 turns
```
- Six packs: two asleep, two patrolling on a shown path, two linked (wake one, wake both). You may slip past two. Vents and deep water between them.
- Three bells: leave with your finds, or go on for +25% rarity.
- About 18 turns. Best for knives and long lines. Risks: empty walking turns, and scrolling on a phone.

**If joined:** the rooms, with Format 2's linked packs and patrols.

## 3. My class, in order of how much you will feel it
1. **Few, strong and mortal.** Limit 3, then 4 at level 14, 5 at level 34 and 6 at most. Each hits (old limit / new limit) x 0.6 as hard. A fallen one stays down. Uncommanded, he holds his square and strikes at 25%. All other "+1 minion" lines become +12% minion damage. The strike at the limit goes.
2. **Raise what fell.** The last 4 kills leave bodies. Play Raise on a body within 3 squares and he stands up there, fighting as that monster did: Husk 1 square, Tidehound 2 in a line, Skitter all round (65%), Brute three in front, Archer a line, Deacon a cross. With no body in reach you get a plain Husk beside you. Now kill order, and where you kill, build your army.
3. **The Toll.** When your aimed card hits a monster, each of your dead who can get to it in 2 squares goes and strikes it for 60%, once a turn each. This makes Drowned Kiss the heart of the class.
4. **Lay to rest.** Raise at your limit on one of your own: he bursts for 60% of his strike on everything round him, and a new one stands there with half his kills.
5. **The First Name.** Start each map with one of your dead beside you, because my tier 8 opening hand had no Raise. After a win, choose one survivor to begin the next map, keeping up to 10 kills.
6. **Show the names.** Name and kill count on the figure. At 5, 10 and 20 kills he takes +1 blow, +1 square, then a second shape. Today The Named is invisible.
7. **Three real skills.** Raise Husk uses bodies. Pyrehound eats one: +10% damage each, up to 10 a map. Bone Choir never answers the Toll; it sings when you play a rite, once for each body lying there, up to 4.
8. **Only Child:** limit 1, +70% for each place given up, and he keeps the shapes of the last two bodies he took. Last Orders goes from twice to once a turn. Stop offering Live Wire to a class that cannot shock.

**Measured, changes 1 to 4 together (careless / thinking lost, thinking turns):**
| Tier | 4.0 | Cure |
|---|---|---|
| 4 | 0 / 0%, 5.7 | 5 / 0%, 6.3 |
| 8 | 4 / 0%, 9.2 | 48 / 0%, 10.0 |
| 12 | 20 / 0%, 10.4 | 48 / 0%, 12.1 |
| 16 | 50 / 0%, 15.7 | 85 / 0%, 16.9 |

At tier 16 use x 0.85 in place of x 0.6: 71 / 0%, 14.8. Without the Toll, thinking players lose 8% and take 19.6 turns, so 1 and 3 belong together.
**More fun, by hand:** on map 1 I killed a Brute, raised him where he lay, and chose five kills the next turn. At tier 8 I lost my whole company on turn 2, raised three more, two of them on bodies, and killed four monsters that turn. On that map in 4.0 I had lost two ropes by turn 6, one by my own slip.
**Not tested:** changes 5 to 8 and the items.
**Warning:** orders cost taps. One tap on a monster should send everyone who can reach it.

## 4. Items
| Item | Turns on | Found |
|---|---|---|
| Sexton's Spade (weapon) | 8 bodies lie at once; Raise reaches 5 squares | Tier 3 up, 1 in 12 maps |
| Choirmaster's Baton (remade) | The Toll strikes twice, limit -1 | Tier 5 up, 1 in 20 |
| Ferryman's Coin (amulet) | Raise a rare monster with one of its traits; he takes 2 places | Tier 8 up, 1 in 30 |
| Hands of the Kelpmother (remade) | A blow on one of your dead gives 4% ward | Tier 6 up, 1 in 20 |
| The Parish Register (off hand) | Two survivors carry over, up to 25 kills each | Tier 11 up, 1 in 60 |
| The Splintered King (remade) | Raise the keeper you just beat for the next map: 1 blow, his own shape | Tier 14 up, 1 in 150 |

Modifiers for rares: "Raised Archers strike 20 to 45% harder" (any shape), "+15 to 40% Toll", "your dead take 1 more blow" (chest only).
**Drops:** my four maps from tier 4 gave 20 to 26 items each, and 0 to 2 upgrades in the three I checked. I want 4 to 6 a map with one worth reading. Upgrades: every map to tier 3, every second to tier 8, every fourth to tier 12, then every eighth, at +15% or better. A class unique about every 10 maps, on a named leader you can see carrying it.

## 5. When it comes online
1. **Level 1, First Name:** one named man, and Kiss sends him.
2. **Map 2, Grave Robber:** you raise a Brute and he hits three.
3. **Level 14, Company:** limit 4 and the Captain's square.
4. **Tier 8, Calling:** Parish (shapes), Hounds (eat bodies) or Choir (rites), decided by the first class unique.
5. **Tier 12, Register:** a veteran with 20 kills comes with you from map to map.

## 6. Difficulty
- **Tiers 1 and 2, too easy:** 3 to 7 turns. One map took my damage from 240 to 673. Bosses should live 3 turns.
- **Tier 3 to 5, a cliff:** a careful career lost 2 maps in 14 (tier 3 and tier 4, one of 49 turns). Husks went from 58 life to 227 in one map. Raise monster life by at most 60% a map there.
- **With my cure, too hard early for careless players:** 7 of 12 maps lost at tiers 2 and 3. Keep uncommanded strikes at 50% to tier 4, then 25%.
- **Tier 8 and 16, unfair openings:** turn 1 showed 514 damage against 667 life and ward, and 3,400 against about 1,900. Nothing should strike on turn 1.
- **Tier 8 and 12:** far too kind to a masher. **Tier 16:** good, but long.
- **Unfun:** the Potman caged my only Raise.
