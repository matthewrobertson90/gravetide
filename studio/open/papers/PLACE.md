# The place and the fight
**The Long Marsh** (Saltmarsh: best crowds). Numbers are unplayed.

## 1. Weak in the proposal
- **Weak packs with no tide or noise are chores.** Hence Call.
- **"Been round" is vague.** Count fights finished.
- **Escort, Nest, Two bosses** change nothing.
- **The window shows three squares to each side**, so packs must lie along the long ways.

## 2. The layout
`x` `y` shortcuts, shut; `1 2 3` moorings; `$` chest; `*` shrine; capitals, pack leaders.
```
00  ~~~~~~~#######~~~~~~~
01  ~~...~~#.....#~.....~
02  ~.....~#.....#~..Z..~
03  ~..K.....g.3........~
04  ~....g...............
05  ~~.....#.....#~.....~
06  ~~~...##.....#~~~.~~~
07  ~~#...#...g...#~~y~~~
08  ~.....#..#.#..#~...~~
09  ~......g......#.....~
10  ~..J...~.....~..H...~
11  ~.g....~~.I.~~......~
12  ~.....#~~...~~#..g..~
13  #....##.......##...##
14  #...###.*...g..#...##
15  ##...#...........g..#
16  ~......v..~~~.......~
17  ~.2.......~~~....G..~
18  ~......#..~$..#.....~
19  ~..g...#......##....#
20  ##...###...F..###...#
21  #....##.......##....#
22  ~.....#...g...#.....~
23  ~..E..##.....##.g...~
24  ~.......~~x~~.......~
25  ~.g....#~~.~~#...D..~
26  ~~.....#.....#......~
27  ~~~...##..C..##....~~
28  ##....#.......#...###
29  #..............g...##
30  #..B...#.g.........##
31  ~......##...##..A...~
32  ~.g...###...###.....~
33  ~~.....#.....#.....~~
34  ~~~.............g.~~~
35  ~~~~.....g......~~~~~
36  ~~~~~~#...1...#~~~~~~
37  ~~~~~~~#.....#~~~~~~~
```
Script-checked: all connects, leaders lie 7+ steps apart, a mooring is within 25.

| Mark | Place |
|---|---|
| 1, 2, 3 | The Landing, Old Weir, North Stair |
| Crowds A B D E | Cockle Bank, Eel Beds, Tern Hide, Withy Cut |
| Crowds G I J K | Long Hide, Reed Gate, Sheep Wash, Black Pool |
| Guards C F H | The Sluice, The Wreck, Tar House |
| Z | The Ferry, the hard corner |

**Loops:** 1-A-D-G-F-2-E-B, 74 steps; F-2-J-I-H, 60. `x` opens for good from the Wreck side (Landing to Wreck: 35 steps, then 17), `y` when Braddock falls.

## 3. Packs and fights
| Kind | Size | Life | Blow | Leader |
|---|---|---|---|---|
| Crowd | 8 to 10, two kinds at most | 35% | 70% | fine |
| Guard | 5, a formation | 80% | 100% | rare from tier 6 |

- A round is about 87 bodies with the life of 1.7 maps. A crowd body drops 35% of a map's.
- **Return:** a place refills after five more finished fights, once 12 squares away.
- **No tide, no noise.** Hidden cards grow once.
- **Call:** in a fight, one button brings the nearest sleeping pack within 12 steps in 2 or 3 turns (`rouse(p,'noise')`), named first: "Call Tern Hide: 9". Never above 14 awake or coming. Each called pack drops 25% more, three at most.
- **View:** centred while quiet. When a pack wakes it slides once, up to two squares, to hold everybody. In fights it also slides sideways.
- **Falling** returns you to the last mooring, keeping everything. Moorings heal and refill flasks.

## 4. The event: the Burial Party
After your second fight, five Husks and two Pallbearers (Shellbacks below tier 4) leave Cockle Bank with a coffin. Each fight you finish moves them one place, out of your sight: A, D, G, F, J, K.

Where a pack still sleeps, three join and the rest go: 7, 10, 13, 14. Each joining improves the coffin. At Black Pool they sink, returning five fights later. So hit them now, let them grow, or clear the road ahead. The plan shows their number and next place.

## 5. The hard corner: Coll Braddock
Four tiers up, a map boss's life, four full-strength Shellbacks.
- **He keeps his pier.** He wakes at three squares. End a turn west of column 14 and he goes back and mends, so trying is cheap.
- **Two beats:** a hook drags you two squares, then a heavy sweep. A Shellback between you stops the hook, so spare one.
- **From afar:** a red ring on the plan; at the neck, "Coll Braddock. Tier 9. One blow takes 80% of your life" (from FORE).
- **Beaten**, he drops from his own list and returns a tier higher.

## 6. Three map aims
Each sets `W.aim`, lays no boss, skips the "all packs done" win in `X.clear` and takes the boss's pay.

**Strip the wreck**
- *Laid:* five slabs, no fork or nook, 36 rows; a crate in each; a jetty on row 2.
- *Wins:* reaching it, even mid-fight.
- *Changes:* `X.rises` gives 2 rows every fight turn. A crate costs 4 rows and wakes the nearest pack within 6. Drowned crates are lost. Taking all five leaves about 7 fight turns.
- *Seen:* the waterline after each crate; "3 of 5". Crates pay 10, 15, 20, 25, 30%; the first holds a chart.

**The runner**
- *Laid:* five packs; a rival wearing three pieces leads the second.
- *Wins:* he dies.
- *Changes:* at 70% and 35% life he stops striking and walks three squares a turn for the far edge. Shove, freeze or block him. Ending a turn on row 0, he loses a piece, joins the next pack and mends 10%. At the last he stands.
- *Seen:* his path in amber, "Gone in 2 turns", the pieces over his bar.

**Hold the winch**
- *Laid:* one screen, 7 by 8; winch at row 4, column 3; four rocks or pools; no tide.
- *Wins:* 12 winds.
- *Changes:* a turn ended beside it winds 1, or 2 if no monster is there. Four monsters come every third turn, or when two are left; ten at most. A rare comes at 8 winds. Only 28 drop.
- *Seen:* "7 of 12", "+2 this turn", the next side marked a turn ahead.

## 7. Dull or confusing
1. **Lost:** tap a cleared place on the plan to walk there.
2. **Slow for single-target builds:** over three turns for nine, cut life to 25%.
3. **Too much at once:** the Party waits for the second visit.

## 8. Better than a map if
Per class, three visits against five maps:
- kills per turn are at least double;
- the median crowd takes two turns;
- Call is used in a quarter to three quarters of fights;
- two visits share under 60% of their route;
- crates average 3 to 4, the runner is caught early 30 to 50%, Hold lasts 7 to 10 turns.

## 9. Order
Sideways view, layout, crowds, return, Call. **Stop and play.** Then Braddock, the Party, and Hold, Strip, Runner.

Leave out: random layouts, a second place, new monsters, Rips and Sealed Holds in the Marsh.
