# The endgame of 10.0 (Matt, 26 Dec 2026, after 9.5 went live)
Part of the brief: it ranks with BRIEF.md. It takes over the brief's target for late finds.

## His words
> I also want to add an endgame to 10.0, after the failing gates that are not about late finds. It is one loop: push deeper on the way down, bring back something rare, use it to change the build, push deeper again.
> 1. Pushing. Below floor 16 the way down gets harder through dangers that break a build's habits (Guard that fades, ground that moves you, foes who will not come near), and only then through life and damage. Record the deepest floor for each build. No timer.
> 2. Blending. Two Named items of the same slot become one that carries both rules, and the second is used up. It needs a material found only on deep floors.
> Gates: a finished build still has a real choice on at least 60% of turns on a floor that is a fair match, judged by a cold player. Over 150 maps and descents, something that changes the build turns up at least once in six.

## What the next session should know before designing (measured on 9.5)
- **Finished builds do not live at floor 16 today.** `T=16 node tests/down.js 5 6` (six runs each, 15 builds and the five averages, a bot): the middle run ends at floor 11, the best at 17, and 64 of 90 fell to a keeper. Builds differ a lot: back 8, storm 8, brew 14, decoy 16.
- The reason is the curve, not the rooms. `DOWN.K.tier(n)` has a square in it: floor 8 is strength 18, floor 12 is 30, floor 16 is 44, floor 20 is 62. A finished build at tier 16 is about 16 to 17. So "below floor 16" is now a wall of life and damage, which is what he does not want. The part above it has to be fitted again too: a finished build should come to floor 16 as a fair match, and from there the numbers should nearly stand still while the dangers stack.
- That moves the strength of every rung on the ladder below floor 4, the keepers, Hob on floor 12, and the words. Run `sea.js`, `down.js` and `scale.js` again after it.
- Named items by slot: weapon 16, off hand 13, coat 11, amulet 11, gloves 6, ring 6, helm 5, boots 5, belt 4, and the nine Kept beside them. So a belt has 6 blends and a weapon 120. Every pair has to be played by `smoke.js`: endless loops have already come from two lines on one card.
- An item with a name is `{ u }`, its rules are `GEAR.rulesOf`, its text `GEAR.lines`, and saves are cleaned by `GEAR.mendItem`, which throws away what it does not know. Characters of 9.5 must carry on, so a blend is a field that is added, and an older save without it is still whole.
- The floor's dangers are the same idea as the charts' (`CHARTMODS`, `RULES`), and chart dangers can be read in the Set out screen already.
- `DOWN.state(h).deep` is one number a character. "Each build" needs an answer to what a build is. A suggestion: the great stones and Named items worn when the run began, under a name the player can read, for example "The Wall, floor 19".

## Open for the next session to decide, and write down why
What the material is called and from which floor it comes; whether a Kept item may be blended (a suggestion: no); whether a blend may be blended again (a suggestion: no, or everything ends in one item); what is shown before he agrees, since the second item is gone for good; whether the pictures of both are shown.

## How the second gate is measured
`career.js` for 150 maps and descents, by a bot that goes down when the Next line says so. Something changes the build when wearing or blending it changes a rule or a card, not only an amount.
