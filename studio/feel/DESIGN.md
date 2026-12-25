# Feel: why the fights are bashed through, and what 6.0 does about it (25 Dec 2026)
The owner, after 5.2: "I just don't quite enjoy the actual game play enough ... i currently just bash my way through and soak damage without realising how it happened and throw bodies and spells at the enemies." He asked for an expert's pass on feel before any rethink of the rules: giving damage, avoiding it, levelling up, better gear, a better build, choosing an ascendancy, and unlocks that are plain when they happen. "Having the player really feel what is happening and why and when."

## What was found (filmed a frame at a time with `film.py`, measured with `studio/balance/tough.js`)
1. **The monsters' whole turn takes about a second.** Burns tick, crew strike, every monster strikes, everybody walks, the new red squares appear and the next hand is dealt, on top of each other. Nobody could say who hit them.
2. **Soaking is not noticed because it is not told.** A player who never steps aside takes 2.8 whole lives of damage on a tier 3 map and still wins 37 times in 40. One who steps aside takes 0.5.
3. **The game paid you for being hit and not for getting away.** Standing on red gave +30% on the next card; stepping off gave nothing, not even a word.
4. **Damage nobody could see.** Squares that are not red could cost up to a third of a life (the graze), told only by small pale numbers on nearly every square.
5. **Numbers everywhere.** Up to 28 on the board at once. The figure over the life orb is the worst case and often not what happens.
6. **A level is a word that turns orange.** What it opened is a paragraph in a wall of orange notes under the loot. The ascendancy arrives as one of those notes ("You earned a class point") and is chosen at the bottom of the fourth tab of the Character page.
7. **Gear is put on by one button that wears everything**, and the figure it changed is small print.

## The rules of feel
- **One thing at a time.** Cause, then effect, then what it means. If two things matter, they do not happen in the same 200 ms.
- **Red hurts, and nothing else does** (big ones shake the ground round their blow: amber, and always drawn).
- **The better the play, the louder the answer.** Dodging a blow, killing two with one card and turning monsters on each other are each bigger moments than an ordinary hit.
- **Every gain is shown as a before and an after**, in the same words and place every time, and what is new is a thing with a picture, never a paragraph.
- **Small things are quick, big things stop the game.** A plain hit is over in a fifth of a second. A level is a second and a half. The path is a screen of its own. Every moment can be tapped away.
- Moments use the drowned bronze, the lantern and Gravetide Bronze (`studio/creative/BRAND.md`); no new look.

## What was built, and where
| What | Where |
|---|---|
| One blow at a time, dimming, dodges, holds, weight of hits, kills with one card | `studio/fx/src/6_feel.js`; events `tell`, `slip`, `firm`, `tale`, `sum`, `xp`, `level` from `engine.js` and `board.js` |
| +25% a dodge, +30% held with breath, 75% at most | `HOLD` in `engine.js` (`poise`, `slip`) |
| Amber: the ground a big one shakes | `BOARD.shake` |
| Two swing, the rest wait | `BOARD.queue`, `BOARD.T.turnsAt`, `T.lean` |
| "safe, +50% next card", the account of a turn, the fall, the experience line | the feel part of `studio/ui/work/c.js`, `fight.css` |
| A level, what opened, the ascendancy | `moments.js`, `moments.css`, `opensAt()` in `engine.js` |
| Gear, gems, the tree | `build.css`, `a.js`, `b.js`, `tree.js` |

## What the cold playtester said (25 Dec, before the last round of fixes)
Knowing what hit you: "mostly yes; this is the game's best part". Stepping off a 210 swing for "Dodged 196" was the best moment of the session. Ordinary packs hit too softly to be worth moving for, so blows were made fewer and bigger afterwards; nobody has played it cold since. Bashing was "fine, then boring". Tree points were the best progression moment. The ascendancy "looks superb" but came last; it now comes before the loot.
