# 10.0: the design, short
Every card, stone, foe and price is in `TABLES.md`, made from the code by `tools/tables.js`. This page says why. The brief is `BRIEF.md`.

## One turn
Your board is what you see: 7 squares wide, 8 deep. 3 breath, one free square, draw 4, keep 1. You hit, you guard, you walk, all from the same 3. Then whoever you hired acts (their plan is drawn beforehand), then the monsters. End turn says exactly what you will lose. Undo until you see a new card.
- **Strikes** walk up and find you. Stepping off does not help: be out of reach, put something in between, shove or chill or kill them, or take it on Guard.
- **Slams** are on the ground. Whoever stands there is hit, his friends as well.
- **Guard is where you stand.** Half stays each turn, none of it comes with you.
- **From behind, double.** They turn when they act, so shoves, drags, your hired hand and a turned back make openings.
- **Asleep counts as from behind.** Packs wake three steps away by the way you would walk, so rock is a wall to their ears too. You choose the first blow.

## Why a careful turn does not solve everything
Blows two turns out (the Brute, the Cart, most of every boss), Might handed round by Lamplighters and bells, words that add up on you, second waves shown a turn before they come, and from the ninth turn the tide gives them all Might. Life does not come back between packs. Two flasks.

## Numbers
You have four: Life, Strike, Guard, Craft (your Burn, Poison and Bleed). A card says the figure it will really do. Your amounts grow about sixfold to tier 16, monsters about fourteenfold, and the difference is what your rules have to be worth. That is on purpose: at tier 16 somebody with good amounts and no rules is at tier 9.

## What each thing you find is for
Cards are what you can do (six kinds, two of each; four of three at first, the fifth at level 4, the sixth at 9). Rigs are how one card lands. Stones are rules of your body and your words. Gear is amounts, and from tier 4 every found item changes one card. Named and Kept items carry two or three rules and make builds. The hired hand is a second body: a job, three pieces of gear, two stones of their own.

## The Tallyman's three
- **The Wall.** Rooted, Hooks Outward, Is That All, Shared Oilskin with Bram. Stands in the worst place on the board and swings his own Guard. Hates being dragged (Harpooner, Saint Undertow, the Dredger).
- **The Yard.** Wrecking Yard, Good Shoulders, Splinters, Note the Sound, with Nan. Hardly hits anybody: throws them into rock, water and each other. Hates being alone with somebody he cannot shift (every boss, so he needs what they call).
- **The Ledger.** Long Ledger, Rough Handling, Paid in Full. Every square a monster moves costs it. Hates those who stand still (Archers, Deacons) and whoever comes in the last wave.

## Decisions that differ from the brief, and why
1. Ascendancy paths go. A great stone does the same job, and the brief says to cut one of two.
2. One life a map, not three ropes: life is the slow resource, so falling has to mean something. You keep what you picked up.
3. Monsters grow faster than "about six times", see Numbers. No figure but a boss's life passes 999.
4. Burn grows, and Poison and Bleed fall, by a quarter and not by 1, so that they mean the same at tier 1 and 16.
5. No characters are converted: Matt's change of 26 December.

## What the critic found (26 Dec) and what was done
Endless Guard from two lines on one card: a card that costs nothing draws once a turn, and a deck always has as many kinds as it has places. Lines no longer depend on the order worn. A stone whose rule you also wear gives its point back, so a Named item is never dead. Named and Kept items rise with the highest tier you have won. The third-stroke Might lasts until your next turn. Whoever thaws cannot be chilled again before he has acted. Long Stride and Slip By draw only if you end in the right place. Open the Book reaches 2 and makes a boss take his Bleed. Rooted also opens Keep the Count to everyone next to you. A boss cannot be shoved, but once a turn he counts as shoved into something. Fine and rare ones climb out of deep water. Isolde keeps only her own rows dry, the Mill Wheel has a gap you walk in step with, the Dredger's bucket is shared out. The Lost Keeper heals his nearest, the Potman can catch his own. Shoulder is there from the first level, the first find changes a card you have. New: Last Entry, Ballast, Open Door. Not taken: Both Hands, Undertaker's Knot, Passed Along (later, if there is room).

## Decided while building (27 Dec 2026), where it differs from the brief
- The row Hit, Guard, Move, Shove, Order shows price and number of ways, not the best result: with results on it a cold player stopped thinking (`CLEAR.md` asked for the outcome). Touch a kind and every way says its own.
- Guard belongs to your square, but whoever is dragged or shoved keeps half, once a round (`S.tug`), and those who fight for you carry theirs. Three bosses beat the Tallyman only by moving him.
- Rooted allows one step a turn (`S.walked1`).
- The rope lets you down to any landing whose next floor is easy for you, trodden or not: a finished character had eight floors without a decision.
- Nothing you cannot use yet is dropped (embers before tier 4), and the first boss of every early map carries something.
- No reset for 10.0: characters of 9.5 only gain fields.
