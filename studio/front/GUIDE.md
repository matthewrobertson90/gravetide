# The first session (5.0)

## The story of it
You stand on a dark shore. You walk. You see them asleep. You strike first. You step out of the red. You beat something big, something good falls, and on the next map you feel it. One new thing at a time, by doing, in one short sentence.

## Who is talking
**Dot** runs the winch and holds your rope. Plain, kind, brief: the rules for her lines are in `../creative/BRAND.md`. One card, one ring, never two. "Skip" and "Turn tips off" stay hidden on a card that wants a tap until you have been stuck for 7 seconds; a card that only tells you something has "Got it". On map 1 she stands over the cards while you walk, so that she never hides who is asleep.

## The three taught shores
Laid by hand as text in `GD.LAND`, who lies there in `GD.SHORE` (guide.js); `WORLD.laid` in world.js builds them. `C.map.gd` is 1, 2 or 3, only for a new character. On maps 1 and 2 life is counted in hits of your first card and blows in shares of your life, so they feel the same for all five classes. Map 3 has the sea's own monsters, weighed by `EASE`.

| Map | Shore | Taught, in this order (lesson ids) |
|---|---|---|
| 1 | 20 rows: three asleep that one card kills, a Brute in a gap with two behind him, the boss | walk, near, strike, on, aim (what a card costs), raise (Wakekeeper), breath (end the turn), step (red squares), boss. Then the weapon he drops: wear, go, pull |
| any, when first of use | | `slip` (you dodged: the next card hits harder), `graze` (amber squares), `firm` (you braced and held) |
| 2 | 26 rows: three that only the new weapon kills in one, a Brute with deep water behind him, a leader who wears something with a chest beside him, two who hear a long fight, the boss | feel, push (walk up, shove, shove again), worn, noise, chest, swing, stag. Your class's own: sig |
| 3 | 32 rows: two packs, the split, the boss | water, split, crew, order, brace |

`sig` is the class's own, when it is first of use: False Light (which button, then where), Thunder (the card that lands it), the Slate (after the first blow), the crate (which card, then Hide, and `back` next turn), the Toll (and `body` when a body lies in reach). A card you have never held gets one line when it first comes (`c_<id>`).

**Shaped, and only this:** map 1 has no noise, no water, no Second Wind, no class button, no strip and a dealt first hand. The boss of map 1 drops one weapon that makes your first card hit about half as hard again. The boss's chest, pick one of three, starts with map 3. Noise is heard on the third turn on map 2 (`WORLD.noiseAt`). The first three wins are worth at least a level each (`GD.grow`). Maps 3 to 6: `EASE`, and `e` for each class. Maps 2 to 12: how deep charts go (`BAND`). Maps 1 to 5: no extra events, and charts come home plain. A chart in the first three maps is only spent when the map is won.

## A lesson can never get stuck
- `ask()` says what to point at from the state of the game alone, so a wrong tap or a closed page never leaves it behind. `fin()` ends it when it is done, or when the player did something else.
- `sqR(y, c)` makes every ring on the field: its middle is checked with the field's own `pickAt`, so a tap there is read as that square, whoever stands in front.
- `target()` moves the aim on to a monster first, so one tap there plays the card.
- `rep: 1` lessons (on, play, step2, breath2, nudge) are never used up. On map 1 they lead you to the end; on maps 1 to 3 `nudge` points at the next sensible thing after 14 quiet seconds.

## The harbour, one part a map (`SHOW` and `OPENS`; `h.gd.s` is maps won, up to 10)
| After map | Opens | What Dot says, in short |
|---|---|---|
| 1 | Gear | a better weapon, wear it |
| 2 | Skills | choose a gem, fit it |
| 3 | The tree. The first boss's chest | points make you stronger; I can suggest a path. The chest explains itself |
| 4 | Changing charts, the sea chart | choose where to go |
| 5 | Letters; rips, holds, rivals, bells and shrines start to appear | collect a set, trade it |
| 6 | Embers (Prepare) and the reward line | spend salt to make a map harder for better loot |
| 7 | Market, Character | sell and buy |
| 8 | Lures (once you own one, or map 9) | add something to a map |
| 9 | Inks and the bench | change one card |
| 10 | Collection, saved setups | everything is open; the Next line takes over |

Every win says what it opened, on the end-of-map screen. What a closed part would have given you is saved up. "I have played before", "Turn tips off" or a second character: everything open at once. The Named choice comes at the first tier 4 boss and explains itself. Classes open their own parts by level: `CLASSES.on`, `gift`, `KIT.from` in data.js.

**How hiding works:** `reveal()` puts `gh-<name>` on `#town` and `body` for each part still closed: gear skills tree hero case sea post rack slate market hooks inks ledger courses, plus `gh-flags` (no tabs) and `gh-quiet` (before map 4). In a fight `dress()` puts g-nomom, g-nosig, g-nostrip, g-nofl and g-nobag on `#fight`. New screens must respect them.

**The Next line** is hidden until map 4. Then it says the most useful thing to do now, and a tap takes you there.

## Trying it
`gk/play.py class size[,flags] follow|wrong|reload|skip [seconds] [maps]` plays a first session in a browser and prints `DEAD RING` when a ring does nothing. Flags: fast, flat (no WebGL, for a busy machine), nopic, mouse, r. Pictures go to `$SHOTS`. "~" times are what a player would see; wall time on a busy machine is several times longer.
`node gk/sim.js [maps a class] [1,2,3] [classes]` plays the taught maps with two bots. `gk/curve.js` plays the first twelve with three kinds of player. `gk/lose.py` checks a defeat.
State: `h.gd` { v 1, w 4, s, d lessons done, r parts opened, m chart in use, off }.
Calls: `guideStart(h)`, `guideReplay()`, `guideSkip(h)`, `guideNext()`, `guideLearn(id)`, `guideHide()`. `WORLD.loud(C)`: whether a long fight is heard on this map.
