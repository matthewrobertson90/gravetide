# START HERE: after 12.1 (28 Dec 2026)
12.1 made three things plain to see: who the captain is, what a chart without a boss asks for, and what tier an item is (`CHANGELOG.md`). **Ask him:** does he know at a glance what to do at the winch, the wreck and the runner? Is the bell worth it the tenth time? Is the captain clear on his Fold in a full crowd? Do the lit, bronze and iron tags help, or does he read iron as "bad"?
12.0 changed the fight: a board of 9 by 10, written companies with captains and orders, hatches, kegs, oil and shallows, six kinds of ground, and a board that says what each square costs. Why: `studio/twelve/DESIGN.md`. What was decided without asking him: `studio/twelve/DECISIONS.md`. How to add to it: `studio/HANDBOOK.md`. Win rates and what the last players said: `CHANGELOG.md`, 12.0. To go back: branch `release-11.3`, if the release made it (step 3 of the release).
**Ask the owner first:**
1. Do they now get to work together before they die, and does he stop to think? Does he still feel powerful?
2. Does he go for the captain, and is it always right to? If so, the orders do not matter.
3. Can he see at a glance where it is safe? Does he play detailed or simple, and is the figure on every square a help or too much?
4. Is 9 by 10 large enough, and are the squares large enough for his thumb on the Fold?
5. Are the fights too long, or the monsters' turn too slow with eight awake?
6. Do the kinds of ground feel different, and does he choose a chart for its ground?
7. Which of the decisions in `DECISIONS.md` would he have made differently?
Still unanswered from 11: is one button for each find right or one too many the twentieth time, and does he use the pack? Does he go to the open shore by himself, and is five places the right length of a hunt? Did he try to reach somebody in danger, and was it worth it? How do the sounds and the buzz feel on his phone? Which of Dot's four voices? Has he a Suno theme?

## Waiting for him
1. **The Suno theme.** `studio/art/key/MUSIC.md`, "Dropping in the theme": file names, key, tempo, prompts. `studio/art/key/theme.py` puts it in.
2. **Dot's voice.** Now A. `python3 studio/art/audio/dot.py --voice B` changes all twenty-two lines (needs the model files, links at the top of the script).

## Standing orders
Figures always true. Readable on his Fold (690x735, with browser bars 690x600). The bottom menu works anywhere. No timers, dailies, streaks or gacha (three kills in one turn is a rule of the fight, not a streak). No free way out of a fight. Drowned bronze. The sea goes back, places have fixed strengths and first prizes, one ladder, one Next line. Characters carry over: never reset them again without his word. Change what a piece asks before its number; keep finished builds ridiculous. An option shows itself, never which one is best.

## Next, in this order
1. What he says after playing, above all on a real phone: speed, light, sound have only been measured here, never seen or heard on one.
2. The Wrecklight: tension 5 for a player at an even match, yet only 39% two tiers over it. The Steeplejack won 100% of 24 even maps with a careful bot. The proposals of the class experts for shared rules (One for One once a card, kegs hurt you less) are in `studio/twelve/classes/`.
3. Named by the last players and not changed: tall monsters hide you and one another in the upper rows; Dot's or the hired hand's words cover figures when a fight opens; Weakened, Might and Bleed are not explained when a new player first meets them; a square that is struck a turn later is red and says safe; a full-screen find in the middle of an early fight.
4. Ideas from `studio/twelve/RESEARCH.md` not built: a lit square in the middle worth a breath, a captain who changes once when half of his company are down. High ground is the next kind of ground (`DECISIONS.md`, 10).
5. How often the captain falls first has not been counted. Above about two in three, his place or his purse is wrong.
6. How long the monsters' turn takes with eight awake has not been reported.
7. Measured before 12.0, measure again: a finished Parish (Wakekeeper) beat half the bosses of its strength in under 4 turns, while Clap, Arc, Decoy and Yard took 9 to 13; the Mill Wheel and Saint Undertow were much harder two tiers up than the Dredger, the Bellringer and the Council (`studio/twelve/tools/bosses.js`, `GAP=2`).
8. The way down has a new board, scenes and companies.
9. Not measured one by one: most Named items, most rigs, blends beyond the six tried, the small lines of tiers 1 to 3.
10. A Steeplejack starts without a rod, so his signature (Charged Rods) does nothing until he finds Plant a Rod. Ask the owner whether he should start with one.
11. A Wakekeeper could get behind a boss with a hit left on about 5% of boss turns, the other classes on about 30 to 40% (`FT.wayBehind`, before 12.0). Ask whether his dead should count for more there. The corners behind small monsters count but are not marked.
12. Controller for the ROG Ally X; Safari; live Google sign-in.
13. The shore: an emptied chest that still looked full to one player; the Marsh has little to do above tier 11.
14. Skills at 690x640: a Wakekeeper's last row still ends a few pixels under the menu in about one build in fifteen (`sn1 sn2` in `vSkills`); the page says that it goes on.
15. A new player at the start said: "Move free, 25 squares" is free for one step only; a tip covers the boss. Each square now shows its price in breath: look whether that settles the first.
16. "How to play" (`HELP` in front.js, What will hit you) still tells of claws and broken ground with Move open. The board now shows washes and figures instead.
