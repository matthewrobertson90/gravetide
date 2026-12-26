# The board: a different fight (prototype, 26 Dec 2026)
Branch `idea/board`, folder `studio/board`. **Not part of the live game.** Nothing outside this folder was changed, and nothing in the game loads it.

## His words
"Fights are very messy and there is a lot of noise ... more like they are playing a board game where positioning matters and less just moving out of a damage square and then lobbing damage at the enemies ... crew a bit clunky and taking up even more squares ... a single mercenary that you also gear ... you just get so many cards easily giving you your whole combo ... like in Slay the Spire you have a mix of defensive and offensive options and you have to feel the natural push and pull." Then: buffs and debuffs, "mindful of complexity creep".

## What was measured in 8.0 (bots, tiers 3, 8 and 14, all classes)
- You start a fighting turn on red about half the time. A free step gets you off it 92 to 100% of the time, and you can still attack from there 75 to 98% of the time.
- Your main attack is in the opening hand 80 to 100% of turns, from a deck of 14 to 18 cards that are only 5 or 6 different cards.
- Without crew, losses and turns a map hardly change. Making every step cost a breath takes losses at tiers 5 and 12 from 3 of 160 to 30 of 160: the free step is the biggest single dial in the game.

## The rules that make the difference
1. **Two kinds of blow.** A *strike* is aimed at a person: it walks up, then hits if it can reach. A *slam* is aimed at the ground: red squares, monsters are hit too. The first version had only red squares and a bot that steps off and attacks won 140 of 160 runs, almost unhurt: it was 8.0 again. Strikes are what makes Guard, gaps, cover, shoves and kill order matter.
2. **One pool of breath** (3) for attack, guard and footwork. One free square a turn, not two.
3. **Guard belongs to the square.** Half of it stays each turn, all of it goes when you move or are moved.
4. **Holding pays**: finish a turn where you began it and have 1 more breath next turn.
5. **Twelve cards, few copies, draw four, keep one.** A combo is put together over two or three turns.
6. **From behind: half as much again.** Monsters turn when they act, so shoves, hooks, lures and the hired hand make openings.
7. **Nine words**, the same on you as on them: Guard, Might, Burn, Poison, Bleed, Chill, Shock, Exposed, Weakened. Whole numbers, never a chance.
8. **One hired hand** with a job, three gear slots, their own plan shown before you end the turn, and one order a turn.
9. **Nothing is rolled** after the deal, so End turn says exactly what gets through, and there is Undo until you see a new card.

## How we would know it is wrong
- He plays it and still steps back and lobs. Then strikes are too weak or too avoidable.
- He never plays Guard except when he has nothing else. Then Guard is a tax.
- He stops reading the hired hand. Then it is crew again, with a name.
- The third run feels like the first.

## What it would mean for the game (only if he wants it)
| Part | What happens |
|---|---|
| Shore, charts, open shores, ladder, art, sound, tree shape, item ranks | Kept |
| Every class's cards, monster blows, bosses | Rewritten to strikes and slams |
| Life, armour, evasion, ward | Need a job again: how much Guard you make, keep and start with |
| Ailments and the five pay-offs | Become the nine words. Chances become amounts. |
| Crew cards, 6 crew knacks, 15 crew modifiers | Become the hired hand and their gear. Old characters get theirs converted. |
| Wakekeeper | The dead are the class: 2 or 3 strong ones, no hired hand, or the hired hand is one of them |
| Numbers | The prototype uses small whole numbers. The tiers can multiply them, but a blow should stay countable in cards. |
| Bots, honest Damage figure of 9.0, first session | Refitted |
| Length | A fight here is 4 to 15 turns. A map cannot have six of these: two or three real fights and quick ones between, and a build far above its ground must still blast through. **The biggest risk, not tested here.** |

## Files
`rules.js` (all rules, no screen), `board.js`, `board.css`, `index.html`, `sound.js`, `art/` and `snd/` (copies of the game's own). `node bots.js 40 bash|wall|dodge|think`, `python3 smoke.py` (whole runs in the browser), `shot.py` (pictures), `seat.py` (a seat for a playtester).

## Private pages (claude.ai, only the owner sees them)
The board: see `slug` in the handover. The encyclopaedia: `3c9d74c9-ad53-4b90-87f5-5439305f12ba` (rebuild with `node studio/wiki/build.js`, copy the result under /home/claude and publish those files).

## First cold player (won both runs first try, wanted one more, "not a third: I was never in danger")
Best moments: False Light dragging the Deacon into the Brute's swing; choosing Guard over leaving a red 26. Worst: Burn far too strong, a boss who never moved, taps that did something else, a rules page with no way out. All fixed after the test and checked by script, not by a second cold player. Exposed, Chill and Shock went unnoticed; Guard beside Keep the Count is the attack, so it is not a choice there.

## Bots after the fixes (40 runs a cell, 160 in all)
Attack only 3 won, guard first 70, step off and attack 43, looking one turn ahead 80 of 80 (72 of 80 in harder water).

## Faults found in the live game by the encyclopaedia (8.0, not fixed here)
Vow of Rime is never offered. Threefold Knot cannot drop. Block is shown up to 60% but only 40 counts (engine.js 161 and 612). The glossary says poison is 12% and stacks to 30: the code uses 20% and no limit. A warning says 60 charts, the limit is 24. "In a Hurry" still speaks of rows. Stoneclad's text leaves out its 1.5% off every hit. 17 written rules are given by nothing.

## Two independent judges (26 Dec 2026): `judges/`
Both compared the live game (A) with the board (B) without being told who made which. Both said: B's fight is the better base, A is the better game, **do not rebuild yet**.
Round two must prove, in this order: 1. Guard matters (a planner with no Guard cards still wins 100%; 48% of threatened turns have a free answer; nobody threatens in about 6 turns of 10). 2. Growth changes how you play (finds made no difference to runs won in `judges/finds.js`): rule-changing finds, two finished absurd builds (the Wall, Slow Fuse). 3. Outgrown ground falls fast: crowds of 8 to 12 weak bodies, about two inputs a kill (now 3.7 in a mock, A 1.9). 4. Shuffled boards. 5. Cheap wins closed: one-card decks, endless Guard, Poison growing with the square of its number.
The other way, to be weighed honestly: keep A's fight and change three rules (a step costs breath and pays no bonus, two copies of a card at most, a smaller hand).
Faults seen in A: a strike sometimes does nothing with a script error (reading 'dmg'); lessons cover Step clear; the forecast ignores the dodge roll; "Walk on to the boss" bounced between two squares.

## Round two (26 Dec 2026, afternoon)
Page `95cbf079-511d-4252-ab5e-f612223fbc76`. The other way, today's game with three cheap changes: page `30f34252-05b6-43a6-a45c-2403477c9af3`, source `studio/trim`.
New: 17 stones that each change a rule, four finished builds, waves shown a turn ahead, shuffled ground, places swapped with the hired hand, double from behind, Guard cards bigger, blows harder. Gone: the extra breath for standing still.
Bots (`exam.js`, 24 runs a line, one turn of looking ahead): whole deck 92%, Guard cards swapped for attacks 75%, never walking 63%; finds nothing 53% against everything 91% (32 runs, before the last retune). Attack only 0 of 160, step off and attack 1 of 160 (before the last retune).
The critic's second sitting (before the fixes below): choice 8, legibility 6 (was 8), tension 8, competence 8, positioning 9, tempo 6, next power 7, build 8, surprise 6, one more 7. Real choices 72% of fresh turns, 50% of finished-build turns. "B's fight is the better base" 88%; "could last hundreds of hours" 60%.
Fixed after it: the boss's two-turn figure, the hired hand's fall forecast and told, where their blow will leave a monster, aiming at a monster behind somebody, taps that walked too far, cards that changed places after Undo, Turncoat on a boss, finds for finished builds, a foil for the Wall and the Second. Not seen again by the critic.
Open: finished builds beat every test (10 of 10 each), the Wall and the Second nearly play themselves; one boss; crowds are hard to read on a phone.
Trimmed game: difficulty and length hardly move, a safe step that still lets you attack is there as often as before. It changes the texture of a turn more than its decisions.
Correction: the strike that does nothing (reading 'dmg') happens only when a fight starts without a visit to the harbour, as our tools do. No way was found for a player to meet it. One-line fix in `studio/trim/NOTES.md`.
