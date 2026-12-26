# Clear at a glance, on the new board (Matt, 26 Dec 2026, after 9.5)
Part of the brief: it ranks with BRIEF.md, and where section 3 of that says "names and words only on the one you touch" or "no button that changes place", this wins.

## His words
> In either 7.0, 8.0 or 9.0 we did some awesome work around making it super clear in battle who was attacking whom and where damage was going to and it make it so much nicer to know what all your options were. I feel like we've lost that now.

## What happened
It was 7.0, "clear at a glance": `studio/feel/CLEAR.md`, still in 9.0. The code was `studio/ui/work/clear.js` and `threads()` in `studio/fx/src/6_feel.js`, both on the branch `release-9.0`. When the fight screen was written again for the board, `clear.js` was deleted (commit feff66f) and nothing was put in its place for the parts below. Nobody decided that: DESIGN.md does not mention it. So it is a loss and not something 9.5 was too early for.
Look at both pictures first: `clear/9.0.jpg` and `clear/9.5.jpg`. In the second, a cross of red squares says 25 and nothing on the board says who throws it. The answer, "Drowned Deacon", is in small print underneath.

| 7.0 to 9.0 had | 9.5 has |
|---|---|
| A sign on everybody who threatens you: a verb, the figure, what comes with it ("Nets 235, and 2 fewer cards") | A small mark and a figure. No verb, nothing about what comes with it. A slam says its figure on the ground, not on whoever throws it |
| A red thread from him to you | **Gone.** Only the hired hand has a line |
| "hit 271" at your own feet, and the signs add up to it | **Gone.** Only on End turn and over the life orb |
| Ways out as buttons over the hand: step clear, shove, the card or person that helps, each with its price and what you would still take | **Gone** |
| A dark card says why: No target, Too far, Needs 2 | **Gone.** It is only dark |
| The breath orb says what keeping it is worth | In the words under the board only |
| Good news said: misses you, rests, frozen | Partly |
| A note never covers what it is about | The words have their own place under the board. Better: keep |

What 9.5 does better and must stay: what a card would do to everybody before you play it, "End turn then costs 4, not 25", red squares with figures, squares behind marked with x2, which way everybody looks, the hired hand's plan, Undo.

## What to build
The same four questions, answered by the screen without a tap: who is about to hurt me and how, what can I do about it, what is my breath worth, why can I not use this card. On the new rules:
1. **Every blow has an owner you can see.** A strike: a red thread from him to whoever he will hit, you, your hired hand or one of his own. A slam: his mark and his squares belong together at a glance. A blow two turns out looks different from one due now. The sign has a verb, the figure and what comes with it.
2. **Your square says what it will cost**, before and after Guard, and the signs add up to it.
3. **Your options, not the answer.** 7.0 put the best way out first and one free step usually solved the turn. This game lives on the choice, so show the different kinds of answer side by side (move, hold, hit, shove, order your hand), each with its price and what you would still lose, in a fixed order, never ranked and never one marked as best. The first touch shows it on the board, the second does it, like everything else.
4. **A dark card says why.**
5. **A crowd stays readable.** Eight awake is the test. Threads and signs that do not concern you step back; those that do never cover each other or a head.
All figures come from the rules played on a copy (`FT.ahead`, `FT.look`, `FT.diff`), as they do now. No rule changes.

## Gate
A cold player at 690x735 who has read nothing is shown six stopped moments, two of them with seven or eight awake, and may not touch anything. He says who will hit him, for how much and from where, right in all six, and names at least two different things he could do in each. Then he plays three maps, and the turns he calls a real choice are not fewer than before: if they are, the options are giving the answer away.
Matt judges it too, on his Fold.
