# Expert A: the Smuggler (stalker)
**Evidence.** Nine maps at tiers 1, 1, 2, 4, 4, 8, 8, 12, 16. Only the first two were by hand to the end; in the rest I played the first 1 to 7 turns and the good bot finished. Four builds: knives; knives with Detonate; Murkbloom with Detonate; Bottled Storm in lines. I also tried a rough mock-up of sleeping monsters. Bots: two careers of 20 maps, and 36 single maps from tier 4 to 17. Small samples.

## 1. What it is like now
**What I play, every turn:** step one square (Running Start, 35% more), Slipstream, Eel Knives, Bottled Storm, Eel Knives, end. It barely changes to tier 16.

**Best moments**
- Tier 2: a Shellback took 38 from my knives. I walked round it and the same card did 156 (about 115 without Running Start).
- Tier 4: I stepped in, killed three archers with a hidden card, crossed an air pocket to safety, then popped a Stoker between two Shellbacks. Seven kills, every step mattered.
- Tier 8: three Murkblooms over two turns, then Detonate. Six monsters died to one card, one a rare.

**Dullest**
- Aiming. With 7 to 12 monsters out, most cards hit nearly everybody from anywhere.
- Dodging. The red squares can say twice my life, and one free step almost always solves it.

**Early** is quick (maps 1 and 2 took 3 or 4 turns each). **Middle** drags: 23 to 30 turns a map, worst 58. **Late** is noise: 97 kills in one tier 12 map, and 57 items in one tier 16 map.

**The class is not what it says**
- *"Poisons from a distance."* One poison adds 36% of its hit over three turns, and a monster holds 30 at most; the oldest is thrown away. A few knife cards fill it.
- *"Saves the best card."* The game picks the card, usually for one turn: 40% more on one card in five.

## 2. What a map should be
**A rule every format needs.** Spread must stop at one square. I cut a pack to four monsters and both my cards still hit all four. I then set `BOARD.T.fan` from 2.9 to 1.5 and `T.jump` from 2.3 to 1.5: knives hit two, and I had to choose which. (Bottled Storm still hit all four; see change 5.) **Without this, no board will save us.**

### Format one: the Night Run (my bet)
One long shore, 7 wide and 30 deep. The view, 7 by 8, follows you: squares about 52 px.

- **Packs live there.** Seven packs of 3 to 5, about 26 monsters, all placed from the start. Most sleep. Two walk a dotted path you can see. Nothing refills.
- **Nobody awake, no turns.** Tap a square and walk there. A turn starts when you play a card or somebody wakes.
- **Waking.** Whoever you hit wakes, and anybody within one square of them. Waking costs them their next turn. In my mock-up it did not, and they were on me at once: the ambush was wasted.
- **Lookouts.** One in each pack is awake and lights three squares. Step in the light and the pack goes first. Kill him in one card and the rest sleep on.
- **Bells.** Two packs are linked. Kill the ringer within two turns or the second pack comes.
- **The tide** covers one row behind you every third turn. You may set up, but not retreat for ever.
- **The gate** opens when 3 of the 7 pack leaders are dead. The other four packs are your choice, and each sits on a crate that shows its slot and colour before you fight.
- **Two forks:** left is narrow and rocky, good for lines; right is open, with tar or a shallow pool.
- **The end:** a boss on his own 7 by 7 ground. Then one offer: leave, or take **One More Cove**, a last pack a tier harder with a double crate. Fall there and you lose that crate only.
- **Length:** three to five packs at 3 turns, boss 4 to 5: 13 to 20 turns, 5 to 8 minutes.

```
 . . . B B . .    boss ground
 # # = G = # #    G gate: 3 leaders
 . z . . . c .    c crate: gloves, gold
 . Z z . # z .    Z leader, z asleep
 . . . . # Z z
 # . . # # . .    fork: rock | tar
 . . * . . ~ ~    * lit square
 . * L * . ~ ~    L lookout
 . z z . . . .
 . . . # . . .
 . . @ . . . .    @ you
 w w w w w w w    w tide
```
**Other classes.** The Wrecklight lures sleepers onto tar. The Steeplejack wakes a pack in a pool. The Tallyman wades in, and settles his debt between packs. The Wakekeeper's dead walk with him, and hit sleepers only when sent.
**Risk:** empty walking. Never more than three empty rows.

### Format two: the Customs House
Nine rooms, three by three, joined by doors. Each is a 6 by 6 board, squares about 60 px.

- Each door has a sign: who is inside, what the ground is, what the prize is.
- Clear any four, then the strongroom, which is the boss.
- Rooms differ: powder store (kegs), flooded hall (one pool), long gallery (lines), ice house, chapel (bodies to raise).
- **The clock:** on your fourth turn in a room, the nearest uncleared neighbours come through the door. Shutting it costs 1 breath and holds them for two turns.
- **Turning back:** leave by the front door with what you have, or go a room deeper for a better colour.
- **Length:** four rooms at 3 to 4 turns, boss 4: 16 to 20 turns.

```
[powder]-[ICE  ]-[STRONG]
   |        |       |
[pool  ]-[YOU  ]-[gallery]
   |        |       |
[chapel]-[store]-[door  ]
```
Easier to build and read, but less like running a map, and doorways make area cards strong again.

**I bet on the Night Run.** Contraband finally makes sense there. In the mock-up I spent one quiet turn placing a Gunner and hiding two cards, then opened with five. Borrow the House's rooms as side places.

## 3. My class, by how much you will feel it
1. **Contraband is your choice.** Drag one card to the crate at any time. It gains 50% a turn, up to 200% at four turns, and the crate shows the number. It is free to play. Second slot at level 10. *Replaces the automatic rule (40%, up to 120%).*
2. **Blind Side.** Knives and bolts deal 60% more to a monster that is asleep, or facing away from you. *Replaces Running Start in the kit.* Monsters already have a facing; draw it.
3. **Poison that counts.** One poison is 20% of the hit a turn for 3 turns (60%, was 36%). No limit of 30: show one number, "Poison 4,100 a turn". Cut the knives' own hit by 20%.
4. **Call It In** at level 5, a class rite made from Detonate: 1 breath, one square and those beside it, 80% of the poison left goes off and is used up. A kill passes half its poison to its neighbours. *Replaces Slipstream as the default rite.*
5. **Bottled Storm is a line, not a net.** Each monster it passes through adds 25% to the next, up to 75%. *Replaces Forking as its starting support with Bodkin.* In my line build one corner hit three and most squares one or two: my best aiming all night.
6. **Decoy Boy**, crew at level 6: 1 breath, falls to two blows. He carries a lantern up to four squares away. Sleepers within three walk to him and turn their backs on you. *Replaces the Gunner in the kit.*
7. **Ascendancies that differ.** Eelmonger is poison and clouds: Murkbloom stays two turns and poisons whoever walks in. Moonless is hiding: one more crate, and kills with hidden cards wake nobody. *Replaces Fistfuls and Round Corners.*
8. **Keystone, False Papers:** packs do not wake until your third card. You draw one card fewer.

## 4. Items
| Item | What it turns on | From |
|---|---|---|
| **One Eel** (quiver) | All your knives become one knife with 85% of their total. A build for hiding, leaders and bosses | tier 4 |
| **The Long Cellar** (belt) | Two more crates. Hidden cards grow to six turns (300%). You draw one fewer | tier 6 |
| **Only a Scratch** (knife, exists) | A death passes on all its poison, not half | tier 5 |
| **Bill of Lading** (amulet) | Call It In goes off again next turn for half | tier 8 |
| **The Back Stairs** (boots) | Blind Side also works from either side. After a blind kill, move again free | tier 8 |
| **Moth's Coat** (chest) | Lookouts do not see you until you are next to them. Once a pack, Contraband thrown at a sleeper goes back in the crate | tier 12, bosses only |

**Class modifiers, in place of "4% more to burning monsters":** Blind Side 15 to 45%; Contraband growth 5 to 20% a turn; poison lasts 1 turn more; line gain 5 to 15%; Decoy stands one more blow.

**How they drop.** Four in ten rares carry one class modifier. Crates show their slot, so chasing gloves is a choice of path. Each boss owns two named uniques, listed on the chart.

**What I got from the two careers:**

| Tiers | Items a map | Worth 3% or more | Maps with one worth 15% |
|---|---|---|---|
| 1-2 | 6 | 3.6 | 6 of 7 |
| 3-4 | 16 | 2.4 | 2 of 12 |
| 5-7 | 22 | 2.8 | 4 of 10 |
| 8-11 | 28 | 1.1 | 2 of 11 |

The one real event: a unique weapon at tier 10 took damage from 34k to 81k, and the next map took 14 turns, not 58. **Build around that.**

**What would excite me:**

| Tiers | Items a map | Upgrade |
|---|---|---|
| 1-3 | 2-3 | One each map, 15 to 40% |
| 4-10 | 3-5 | 10% every second map; 25% or a new rule every fifth |
| 11-16 | 4-6 | 5% every third; a chase item about every tenth |

## 5. When it comes online
1. **Level 1, the line-up:** two in one bolt.
2. **Level 5, prime and cash:** poison twice, Call It In.
3. **Level 10 (tier 4), two crates:** plan a turn ahead. Both careers lost here, so power must arrive first.
4. **Level 18 to 20 (tier 6 to 7), the trade:** Eelmonger or Moonless.
5. **Tier 8 to 10, the engine:** One Eel, Long Cellar or Bill of Lading changes what a turn is.

## 6. Difficulty (good bot, unless I say)
- **Tiers 1-2:** too easy at first: two maps of 3 to 4 turns.
- **Tiers 3-4:** 2 of 12 lost, both first tries at tier 4 (43 and 37 turns). A wall of life, not danger.
- **Tiers 5-7:** 1 of 10 lost, 30 turns a map. Too long. Cut monster life by a third.
- **Tiers 8-11:** 1 of 11 lost, 28 turns a map. Ready-made tier 8 characters do 27k to 36k damage; careers arrived with 14k and 26k. Tests on them flatter us.
- **Tier 12:** the careless bot lost 3 of 3. Fair, but 12 monsters at once cannot be read.
- **Tier 16:** the careless bot won 3 of 3. Its character did 11 times the damage of the tier 12 one (1.5m against 132k); the same monsters had about 3 times the life. **The end is easier than the middle.**
- **Unfair:** at tier 8, turn 1 can mark you for twice your life. Nothing should strike first unless you woke it.
