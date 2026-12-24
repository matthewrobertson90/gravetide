# The first session (3.0)

## Why it changed
2.1 taught well inside a fight, then taught eight systems between maps 2 and 3 and opened everything else after map 3. A real player (Paari) loved the fights and the cards and bounced off "lots of other stuff going on". Now **one new part of the game opens a map**, for ten maps, and nothing on any screen mentions a part that has not opened.

## Who is talking
**Dot** runs the winch and holds your rope (`assets/ui/dot.svg`). Plain, kind, brief. The rules for her lines are in `../creative/BRAND.md`: say what to do and why it helps, no quips, no riddles. One card, one ring, never two. "Skip" and "Turn tips off" stay hidden on a card that wants a tap until you have been stuck for 7 seconds; a card that only tells you something has "Got it".

## The ladder (`SHOW` and `OPENS` in guide.js; `h.gd.s` is maps won, up to 10)
| After map | Opens | What Dot says, in short |
|---|---|---|
| (map 1) | cards, stepping off red squares, aim, your first crew member and giving them an order, breath, your class trick, bosses | taught in the fight |
| (map 2) | striking and shoving, air pockets, walking into reach, keeping breath | taught in the fight |
| 1 | Gear | a better weapon, wear it |
| 2 | Skills | choose a gem, fit it |
| 3 | The tree | points make you stronger; I can suggest a path |
| 4 | Changing charts, the sea chart | choose where to go |
| 5 | Letters; rips, holds, rivals, bells and shrines start to appear | collect a set, trade it |
| 6 | Embers (Prepare) and the reward line | make a map harder for better loot |
| 7 | Market, Character | sell and buy |
| 8 | Lures (once you own one, or map 9) | add something to a map |
| 9 | Inks and the bench | change one card |
| 10 | Collection, saved setups | everything is open; the Next line takes over |
Every win before that says what it opened, on the end-of-map screen. What a closed part would have given you is saved up for when it opens. "I have played before", "Turn tips off", a second character or an old save: everything open at once.

## How hiding works
`reveal()` puts a class `gh-<name>` on `#town` and on `body` for each part still closed: gear skills tree hero case sea post rack slate market hooks inks ledger courses, plus `gh-flags` (no tabs at all) and `gh-quiet` (before map 4). guide.css hides tabs and flags; harbour.css and ui.css hide what is inside their own screens. New screens must respect them.

## The Next line
Hidden until map 4, when there starts to be a choice. Then one line under the header: the most useful thing to do now, and a tap takes you there.

## What is shaped, and only this
- Maps 1 and 2: where monsters stand, life counted in hits of your first card, lighter blows. Map 1: no Second Wind, one weapon and a chart from the boss. Maps 3 to 6: monster life and blows set by hand (`EASE`, and `e` for each trade). Maps 2 to 12: how deep charts go (`BAND`); on a win, charts in the case may rise a tier. Numbers and results: "The first twelve maps" in `../endgame/KNOBS.md`.
- Maps 1 to 5: no extra events, and charts come home plain, because modifiers are not explained until map 6.
- The first gem choice is three supports that fit. The first Kindling Ember puts two mild modifiers on a chart.
- At most two "first meeting" notes (a new monster or event) a map.
- A chart in the first three maps is only spent when the map is won.

## Files
`guide.js`, `guide.css` (edit directly). `gk/play.py class size[,mouse][,r][,fast][,full] follow|wrong|reload|skip [seconds]` plays a whole first session in a browser; give it 1500 seconds to see all ten maps. `gk/sim.js`, `sim3.js`, `simb.js` play the first three maps by the hundred; `gk/curve.js` plays the first twelve with three kinds of player. `gk/lose.py` checks a defeat.
State: `h.gd` { v 2, s, d lessons done, r parts opened, m chart in use, off }. A v1 save with six maps or more has everything open.
Calls: `guideStart(h)`, `guideReplay()`, `guideSkip(h)`, `guideNext()`, `guideLearn(id)`, `guideHide()`.
