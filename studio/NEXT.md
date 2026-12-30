# START HERE: after 15.0 (31 Dec 2026)
15.0: no more wheels; three places at every door, fifteen crossings, 25 new cards (`CHANGELOG.md`). Why and how `studio/fifteen/DESIGN.md`, decisions `studio/fifteen/DECISIONS.md`. To go back: `release-14.1`, `release-14.0`.
**Ask the owner first:**
1. Which place did he go for, and did it feel like a choice? Did he find a crossing by himself?
2. Which new card does he keep, which does he never play? Is one of the early cards still doing all the work?
3. His old characters: are they still themselves?
4. Which decision in `studio/fifteen/DECISIONS.md` would he have made differently?
**Known and left:** somebody without a plan wins more than he should (65% careful, 100 maps; 49 before); decks that live in one place only fall behind at tier 16 (Kiln, Spire, Gate, Long Count); the Wakekeeper's Parish decks still win most (about 90%); the Steeplejack is still the weakest (59); the pictures of Loose Slate and Down the Slip are the weakest of the 25.

## After 14.1
14.1: how near a fall was and a short way back, water that carries Poison and tears a Bleed open, a second order at half a company (`CHANGELOG.md`, `studio/fourteen/DECISIONS.md` at the end). To go back: `release-14.0`. **Ask him:** does he use the water on purpose; is a second order felt as a turn of the fight or as one more sign; does he press Try again?
14.0 took the errands away: Next follows the charts, the shore and the way down are temptations with a stake, finds go into the pack (`CHANGELOG.md`). Why and how: `studio/fourteen/`. To go back: `release-13.1`, `release-13.0`, `release-12.1`.
**Ask the owner first:**
1. Does he now go to the shore or down the street by himself, or does he forget that they are there? If he forgets: make the temptation larger, never bring the errands back.
2. On the shore: does he go straight, or thin the people first? If always one of them, the other is not worth it.
3. Are finds still felt in the field, or too quiet now? Is the one moment at the end the right size?
4. Is a fall after "the road goes straight to this one" fair, or does the jump go too far?
5. Does he stake the bag at the rope?
6. Which of `studio/fourteen/DECISIONS.md` would he have made differently?
**Still open from 13:** does he hold back because of the bells, or ring them on purpose? Did he feel a place of the tree come online? Is there a wall, above all at tiers 6 to 8? Can he read a crowded board? Do Dot's questions after a fall help or nag? How do the bells and the Listener sound?
Still unanswered from 12: does he go for the captain; is the bell of the winch worth it the tenth time; do the iron tags read as "bad"; is 9 by 10 large enough for his thumb. From 11: which of Dot's four voices.

## Waiting for him
1. **The Suno theme.** `studio/art/key/MUSIC.md`, "Dropping in the theme": file names, key, tempo, prompts. `studio/art/key/theme.py` puts it in.
2. **Dot's voice.** Now A. `python3 studio/art/audio/dot.py --voice B` changes all twenty-two lines (needs the model files, links at the top of the script).

## Standing orders
Figures always true. Readable on his Fold (690x735, with browser bars 690x600). The bottom menu works anywhere. No timers, dailies, streaks or gacha (three kills in one turn is a rule of the fight, not a streak). No free way out of a fight. Drowned bronze. The sea goes back, places have fixed strengths and first prizes, one ladder, one Next line, and that line is the road: never a place on a shore, a person or a floor (14.0). Nothing asks for small things. In the field only what is great stops him. Characters carry over: never reset them again without his word. Change what a piece asks before its number; keep finished builds ridiculous. An option shows itself, never which one is best.

## Next, in this order
1. What he says after playing, above all on a real phone: speed, light, sound have only been measured here, never seen or heard on one.
1b. Dot's line on leaving the wreck with monsters standing has no recording yet (`python3 studio/art/audio/dot.py`). A new player who only knows two cards still loses half of his first eight maps as a Wakekeeper. The careful Steeplejack loses 17% of a bar a map early on. Named finds may repeat a card change he already has.
1c. 13.0, known and left: a build with more different ways in it does not win more than one with few (`BALANCE.md`); real choice two tiers over a map is 19%; bosses last about 5 turns, not 6 to 9; the Steeplejack is about ten points behind the others; the new ground has not been timed on a phone.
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
