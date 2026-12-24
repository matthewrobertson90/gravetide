# Tallyman (reaver): first expert

Played on 4.0: three maps by hand from start to finish, then seven at tiers 4, 8, 8, 12, 12, 16, 16, begun by hand and finished by the bot. Builds: Sweep with shoves, and Bone Maelstrom with Bad Debt. Also 87 bot maps, and 12 more that logged every hit.

## 1. What it is like now
**Best moment.** Tier 8, turn 1, nine monsters. I dropped the Diver in the gap. Five were pushed into each other, Wrecking Yard and Rebound went off, four died, for 2 breath. Next best: at tier 16 a pack swung at him, hit each other, and two died.
**Dullest.** Walking after the last archer. Then the boss: 6 of 16 turns at tier 4, the same cards at a slab that cannot be pushed.
**What I play:** step next to three of them, Foghorn, Gravequake or Sweep, then leave by the one square that is not red. A good loop, but any class could play it.
- **Early (1 to 3):** 4 to 8 turns, life never under two thirds.
- **Middle (4 to 8):** the best part. Pushing starts to work.
- **Late (9 on):** all or nothing. Kill them, or stand where nobody aims.

**The class does not work.** Debt is for a man who takes hits. The probe:

| Tier | Hits to life a map | Middle hit, % of life | Average damage from debt |
|---|---|---|---|
| 4 | 0.3 | 131 | +2% |
| 8 | 1.3 | 238 | +3% |
| 12 | 2.0 | 129 | +1% |
| 16 | 4.0 | 134 | +11% |

One hit past ward is a fall. I never looked at the slate.

**Pushing is everybody's, and it ignores your build.** A bump hurts both monsters for half a Husk's life: 4,700 at tier 8, 19,000 at tier 12, 66,000 at tier 16. My Sweep did about 4,000, 19,000 and 28,000. By tier 16 a bare hand beats my weapon.

## 2. What a map should be
### Format one: Low Tide (my bet)
A map is one real place, and it is all there from the start. The tide is out, you walk in, everything is asleep.
- **Size.** 7 wide, 26 deep. The screen shows 7 by 8 and follows you, so squares are about 52 px. Drag to look ahead.
- **Packs.** Five, 3 to 6 bodies each, about 20 kills with the boss. Nothing refills. Two sleep on your way. One **patrols** a dotted line, 2 squares a turn. Two are **chained**: wake one and the other arrives two turns later. One of the five **guards** something in a side pocket you may skip.
- **Waking.** A pack wakes, all of it, when you come within 3 squares or hurt one. The ring is drawn. Your first card on sleepers deals 50% more. You choose the square, the angle and what is behind them.
- **Walking.** When nobody is awake there is no turn to end. Tap any square you can see and you go there. That is one step of the tide and a fresh hand.
- **Fair.** Nobody off the screen can strike. A woken pack never strikes in the turn it wakes.
- **Ground, one kind a biome, same for both sides.** Mooring posts (a body pushed into one takes a bump). Open water (a common monster pushed in is gone; fine and rare ones take two bumps and climb out next turn). Kelp (blocks shots). Oil, ice and vents as in the draft.
- **Pull.** Each beaten pack adds a rung to the haul: +1 item choice in the boss chest, so 0 to 5. The tide bar has 26 steps; fights and walks use one each. At 18 the way behind you floods and sleepers wake at 5 squares. At 26 the boss comes to you with everybody left.
- **Turning back.** Two bell posts. Ring one while nobody is awake: leave with what you carry, without the chest.
- **Length.** 14 to 18 fighting turns and 5 walks. About 6 minutes.

```
      0 1 2 3 4 5 6        P post  ~ open water  k kelp
r0    . . B B B . .        B boss (3 x 2)
r1    . . B B B . .
r2    . P . . . P .
r3    . . . . . . .
r4    ~ ~ . . . ~ ~        the gap: hold it, or push them off it
r5    . . . b . . .        b bell post
r6    . c c P . . .        c pack 4 --+ chained
r7    . c c . . . .                   |
r8    ~ ~ . . . . .                   |
r9    . . . . d d P        d pack 3 --+
r10   . P . . d d .
r11   ~ ~ ~ . . ~ ~
r12   * g g . . . .        g guards, * strongbox (you may skip it)
r13   P g . . k k .
r14   . . . . . . .
r15   : : : a : : :        a patrol, on its dotted line
r16   . . . a a . .
r17   ~ . . b . . ~        b bell post
r18   ~ . P . P . ~
r19   . . s s . . .        s pack 1, asleep
r20   . . s s k . .
r21-25  the shore. You start here.
```
**For the others.** Pyre draws a pack into False Light on oil. Storm wakes two packs at once. The Smuggler opens with Contraband. The Wakekeeper keeps his dead between packs, so losing one matters.
**Risk: sameness.** It needs about 12 hand-made stretches of 7 by 8 a biome, also mirrored.

### Format two: The List
A hunt in a drowned quarter of town, 11 wide and 12 deep, seen 7 by 8 at a time with a small map in the corner. Pinned at the top is a list of **three names**: rares with 4 or 5 guards each, in the yard, the church and the pier, each with its own ground. Small pairs patrol the streets between.
- You choose the order. Each name shows one trait and one item it carries. Cross one off and the rest **inherit** his trait, and their items go up one step. The last name is a real fight with three traits.
- After each name you may walk to the ferry and leave. Cross off all three and the Harbourmaster comes to the ferry instead.
- 16 kills, 12 to 16 turns, 5 minutes. No tide.
- Doorways are one square wide: heaven for shoves and nets, poor for Storm.

It has better decisions between fights, but roaming on a phone means checking a small map. **I bet on Low Tide**, and would steal the inheritance rule for its boss: he takes the trait of any leader you skipped.

## 3. My class, in order of how much you will feel it
1. **Debt you want to owe** (replaces f_slate). 70% of each blow to your life goes on the slate. It falls due three turns after the first line is written, not on a clock. A kill clears 12% of your life, a leader 30%, a boss stagger all of it. +1% damage for each 1% owed, up to 60%. **Paid in Full:** clear the last of it by killing, and everything next to you takes 100% of your main card, plus 1% for each 1% cleared since it was last empty, and you get 1 breath. Once a turn.
2. **Blows a body can take** (whole game). At the life expected of a tier: ordinary 25 to 35%, heavy 60 to 80%, a full pack 110 to 130%. Without this, change 1 is dead.
3. **Heavy Hands** (new, from level 1). Your first shove each turn is free and goes 2 squares. For every class, a bump becomes 40% of your main card to each. For you, 100%.
4. **Boathook** (new second skill at the start; Gravequake arrives at level 5). 1 breath, straight line, 4 squares, 1.6 times weapon damage. Drags the first body to you. Every body it is dragged past takes 60%. Ends the chasing.
5. **Foghorn becomes Last Call.** 1 breath. Every awake monster within 4 squares goes for you next turn. Barrier worth 40% of life, next card 40% more, draw 1. Was +60% and draw 1.
6. **Flensing Sweep follows through.** 2.5 down to 2.3 times weapon damage, but a kill lets you step into the empty square free, once a turn. Sure Feet stops being compulsory.
7. **Two real paths.** *Breakwater:* Up to the Neck becomes "if you did not walk this turn, shoves are free (4 at most) and blows do 30% less". *Bad Debt:* On Credit becomes "with no breath left, a card costs 8% of your life, written on the slate, 3 a turn".
8. **Keystone, Interest Only** (Shambles). Your slate never falls due. It grows 10% a turn, you cannot leech, and you fall when it reaches your full life.

**Diver:** at most 3 pushes.

## 4. Items
| Item | What it turns on | When |
|---|---|---|
| **The Harbour Wall**, shield | Pushed into a post or the edge, a monster is bumped twice | Tier 3, any leader |
| **Red Ledger**, gloves (rework) | Bad Debt's credit rule without the path; +2% leech | Tier 4, any boss |
| **Tow Rope**, belt | Walk away from a monster and it is dragged 2 squares after you, once a turn | Tier 6, guards |
| **Receipt**, amulet | Paid in Full reaches 2 squares and draws 2 | Tier 9, bosses |
| **Two Shores**, axe (rework) | Sweep also hits the three squares behind the first three, for 60% | Tier 12, one named boss |
| **Modifiers** | Bump +20 to 60% (gloves). Kills clear 2 to 5% more (belt). Shove +1 square (boots, tier 9, rare). First Boathook each turn costs nothing (weapon, tier 12, rare) | as shown |

**Pace now.** 14 to 53 items a map from tier 12, and 9 of 24 maps held no upgrade worth 3%. In one career the best find at tier 9 was a *plain* weapon, +21%.
**What would excite me.** Early: 3 to 4 items a map, one worth wearing. Tier 5 to 10: 3 to 5 items, an upgrade of 8% or more every second map, a build item every five or six. Late: 4 to 6 items, an upgrade every fourth map, a chase item about every twenty, and it changes what I do.

## 5. When it comes online
1. **Level 1, the Hook.** Shove free, drag them in, sweep.
2. **Level 5, the Quake.** Hook two together, then hit the pile.
3. **Tier 4, level 12: the Wall.** Yard and Rebound. Posts are now weapons.
4. **Tier 8, level 22: the Slate.** Last Call, take the blows, Paid in Full.
5. **Tier 12, level 32: the choice.** Stand still and throw them about, or play on credit. Receipt or Two Shores finishes it.

## 6. Difficulty (thinking bot unless said)
| Tier | Found | Verdict |
|---|---|---|
| 1 to 3 | 12 maps, no loss, one fall; bosses last two to four turns by hand | Too easy. Teach one danger a map |
| 4 to 5 | 13 maps, no loss, 7 to 37 turns | Right, but the length is a lottery |
| 6 to 8 | 15 maps, no loss. Mashing lost 4 of 5 at 8 and 9 | Right |
| 9 | 4 losses in 6, maps of 11 to 53 turns | A wall. It should be a step |
| 10 to 15 | 1 loss in 13 | Fine; easier than 9 |
| 16 to 17 | 1 loss in 13, 10 to 25 turns | Slightly easy |

**Unfair:** at tier 12 the first screen showed 2,600 damage against 1,180 life and ward before I had played. A Barnacle Brute showed 7,200 on one square against 1,100.
**A bag of life:** a rare Potman with 83,000 at tier 8, twenty Sweeps.
