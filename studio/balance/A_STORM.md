# Storm (Steeplejack): first expert

**What I did.** By hand: a new character's first three maps (bot took the last turn of the third), then the opening packs of six more at tiers 4, 8, 8, 12, 16, 16, which a bot finished. Two builds: Count (cheap cards into Thunder) and Shove (Rimewave or Undertow with Live Wire, Rebound, Wrecking Yard). By bot: two careers (44 maps), 36 maps comparing builds, 102 testing rules in a scratch copy. Small samples: trust big gaps only.

## 1. What it is like now
**Best.** Tier 8: a pack of Bloaters had taken my first turn's cards. I stepped clear of the burst and played a *free* Slipstream. It was the fourth card, Thunder rolled, three died. Tier 16: Slipstream, Stormleash, Slipstream, Stormleash; the fourth card killed four hounds of 110k. **Setting up the count, then choosing which card lands it, is the class.**

**Dullest.** Map 1, card 1: one Stormleash kills the whole pack. Thunder needs survivors, so the signature does almost nothing before the boss.

**Worst.** Tier 12: I killed the last monster with my move and breath spent. The next pack appeared mid-turn, already aiming, and I fell with no possible answer. Efficient play was punished. **Never bring in monsters mid-turn, whatever format wins.**

- **Early (tiers 1 to 3):** 3 to 7 turns a map, no life lost. A hand is often four identical cards.
- **Tier 4, online:** Slipstream, The Caller, Stormleash (with Third Time) took about 800 off three monsters and 350 off two more, for one breath once she was down. Superb.
- **Tier 5, stuck:** a rare Brute has 34k life and a full turn on one body does about 2k. Lightning has nobody to jump to. The bot spent turns 14 to 20 taking 11k off one Brute; three of its eight career losses were tier 5 maps of 35 to 51 turns.
- **Late:** ten monsters on 36 squares is unreadable, but the turns are the best in the game. Hands reach ten cards.

**What I play:** Slipstream, Bell Boy, Stormleash, Thunder. Thunderhead last or never: at tier 2 it did 153 to each for 3 breath, while three Stormleashes did 132, 99 and 74.

## 2. What a map should be

### A. The Climb (my bet)
One real place you cross, not a board that refills.
- **Size:** 7 wide, 26 deep. A 7 x 8 view follows you (squares about 54 px at 390). Drag to look on.
- **Packs:** four of 3 to 6, plus a boss, 20 to 25 kills. Each is *asleep somewhere for a reason*: round a fire, guarding a chest, walking a dotted path, nesting in a pool. Its leader and its prize show from 6 squares off.
- **Waking:** a chalk line is drawn 3 squares round each pack. Cross it, hit one, or make a loud noise within 5 (Thunder, blasts, a crew death) and all wake. A waking pack spends its first turn standing up and showing blows, never landing one.
- **Quiet:** with nobody awake there are no turns. Tap where to go. Crew follow. Leaving a fight gives a full hand, breath and ward, never life. **The count carries over**, so I arrive with Thunder loaded.
- **Greed:** wake a second pack while the first lives and both leaders roll their drop twice, best kept. You do this to yourself, on purpose.
- **Fork:** rocks split the way for 5 rows. Signs show both packs and prizes.
- **Pull:** in fights only, the tide behind you rises a row every 2 turns. Prizes left behind drown. Standing in it costs 15% life a turn.
- **Turning back:** the other lane, a chest, or a gap that only two can reach through.
- **End:** a bare 7 x 7 roof. The boss wakes when you cross the last line.
- **Length:** 3 to 4 turns a pack, 5 to 6 for the boss: 17 to 22 turns, 5 to 7 minutes (target, not measured).

```
      c0 1 2 3 4 5 6
 r7   .  .  .  .  .  .  .    # rock     ~ shallow water
 r8   .  H  .  K* .  H  .    K* rare leader, asleep
 r9   -  -  -  -  -  -  -    chalk line: cross it, they wake
 r10  .  ~  ~  #  .  .  .    left: a pool, 4 hounds, a chest
 r11  h  ~  h  #  .  A  .    right: 2 archers, short way up
 r12  $  h  h  #  A  .  .    $ chest
 r13  ~  ~  .  #  .  .  .
 r14  .  .  .  Y  .  .  .    you, count 2 of 3
 =====tide, two rows below you, rising=====
```
**Storm:** pull hounds into the pool and open with a loaded count. *Pyre:* False Light calls sleepers onto oil. *Reaver:* rocks to shove into; debt waits in the quiet. *Stalker:* chalk line at 2, so he sneaks past or strikes first. *Binder:* send one of the dead to wake a pack.

### B. The Yard
One fixed 7 x 8 screen, no waves. You stand in a yard with five shut gates, each with a sign: what is behind it, what it pays.
- **You** open a gate at the start of a turn. That pack comes out of *that* gate two turns later.
- Open three to unlock the boss bell; the other two are greed. Two gates in one turn: both prizes improve one step.
- **The ground keeps everything:** burnt oil, ice, crew, rods. You build a killing floor.
- Unopened gates are lost. 18 to 22 turns, 25 kills.

```
      [Husks/ring] [BELL] [Brute/gloves]
      .  .  .  .  .  .  .
      .  #  .  .  .  #  .
 [Hounds] ~  ~  .  !  .  [Archers]    ! rod
      .  ~  ~  Y  .  .  .
      .  .  .  .  .  #  .
              [Deacon/2 embers]
```
Cheap, no camera, lovely for traps. But it is still a room, not running a map.

**Bet: The Climb.** It feels like running a map, asks "wake it or not" all the way, and makes noise a real cost for area classes. Keep the Yard as one special map type.

## 3. My class, in order of how much you feel it
1. **Lightning comes back.** If Stormleash runs out of new monsters it returns for 30%, until it has struck four times: 1.9 times damage on a lone target. Tested at tiers 5, 8, 16, 18 maps a side: **losses 6 to 0, turns 18.9 to 10.8.** Two returns at 18% left turns at 18.9 (2 losses), so the number is sensitive. Start at 30% with base 22 to 20, because small packs make lone targets common. Round and Round and The Weeping Eel then raise returns to 60%.
2. **What it owes passes on.** If a monster dies before Thunder, its debt goes to the nearest within 2. Tested alone: turns 18.9 to 15.9, losses 6 to 5, so mostly feel, but Thunder then works from map 1. Print the debt on each monster, with a skull when it kills.
3. **Thunderhead becomes a cloud.** Cost 3 to 2. A 3 x 3 cloud up to 3 squares away for 2 turns: 100% now, 60% again each time Thunder rolls. "Hits everybody anywhere" cannot live on a long map.
4. **The Rod (new crew, replaces the Gunner in the kit).** Cost 1, 3 blows, never moves, placed within 3. Lightning may jump to it from 4 squares and on, using no jump. Thunder hits all beside it for 40% of the main card. Slot 2, level 6.
5. **Thunder gets a build.** Today no item, tree stone, support or knack mentions it; only two class points do. Add a pair to the Steeple, take one: *Quick Count* (every second card, 35% instead of 55%) or *Hold Your Breath* (cards 25% less, Thunder 100%).
6. **Thunderclap (new skill).** Cost 1, base 14, hits everything beside you and pushes it 1. Shove becomes a storm build without borrowing Rimewave. Level 8. Count and Shove each lost 5 of 18 bot maps, so keep both strengths.
7. **Earthed.** Each Thunder gives ward worth 10% of your maximum, up to twice a turn. Bot toughness sat near 3,000 from level 11 to 26 while damage rose from 3k to 41k.
8. **Smaller hands.** Limit 8, not 10. For storm, a card drawn over the limit is discarded and counts towards Thunder, once a turn. The Caller costs 2, repeats at 30%.

## 4. Items
| Item | Does | From | Drops |
|---|---|---|---|
| Tuning Fork, off hand | Rites count twice towards Thunder | tier 4 | any leader |
| The Late Bell, amulet | Unused breath, up to 2, adds to the count at turn end | tier 6 | bell packs |
| Lightning Rod, staff | Your Rods repeat Thunder's hit at 50% | tier 8 | storm leaders |
| Wet Coat, chest | Shallow water counts as shocked; Thunder fills a pool | tier 8 | Saltmarsh, Glass Reef boss |
| Thirteenth Stroke, gloves | Every fourth Thunder hits twice | tier 12 | bosses |
| *of the Count*, modifier | Thunder deals 8 to 30% more | tier 3 | weapon, gloves, amulet |

**Pace.** From level 14 the two bot careers found 506 items in 25 maps; 13 were worth 3% or more. Many carried iron or minion damage. I want: tiers 1 to 3, 3 items a map, one worn. Tiers 4 to 8, 3 to 5, an upgrade every second map. Tiers 9 to 16, 4 to 6, an upgrade every 3 to 4 maps, each at least 8%. Half of all damage modifiers should suit your class. One build-making item by tier 5, a second by tier 9.

## 5. When it comes online
1. **Level 1, First Roll:** debt passes on, so the third card always does something.
2. **Level 6, The Rod:** you choose where lightning goes.
3. **Level 8, Third Time or Thunderclap:** Count or Shove begins.
4. **Tier 4, first class point:** choose Long Count or Rolling Thunder *first*.
5. **Tier 9, Tuning Fork with Hold Your Breath:** one free rite finishes a pack.

## 6. Difficulty
| Tier | Now | Wanted |
|---|---|---|
| 1 | One card clears a pack; boss 314 life, dead turn 5 | Husks take two cards; boss 6 turns |
| 2 | Boss 991 on one map, 3,300 on another | Within 30% of each other |
| 4 | Packs right; boss 23k with a 6.2k rare beside it | Boss 15k, one rare |
| 5 | Unfair to storm: rare Brute 34k; career bot lost 3 of 7 | Rare life at most 8 ordinary monsters' (now about 30 Skitters) |
| 8 | One blow up to 950 against 580 to 640 life and ward | Ordinary blow at most 45% of it, leader 70%, boss may kill |
| 12 | Bot lost 1 of 12, 23 turns; mid-turn arrivals kill | 18 turns |
| 16 | Bot lost 6 of 12, 22 turns; nine hounds each deadly | 5 monsters, 20 turns, 25% lost by a good player |
