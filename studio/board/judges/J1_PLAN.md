# Plan, written before any measuring
Seen so far: the rules of both, one pack of A and one fight of B by hand, and a check that A's and B's bots run (win counts of 10 at three tiers; B's own bot won 40 of 40). No experiment below has been run.

## How the two are made comparable
A has grown characters; B has none. So:
- A is taken at tier 8 (middle) with its own `par` characters, and at tier 3 and 16 where cheap. B is taken with its starting decks plus finds. A map in A (several packs and a boss) stands against a run in B (three fights and a boss).
- One planner for both. It tries K whole turns (random legal acts, plus the simple plays below), plays the enemy's answer, and keeps the best by one formula: my life share, minus lambda times enemy life share left. Lambda is tuned for each game on separate seeds. In A each plan is judged on dice other than those the player will get. In B the draw pile is reshuffled in the planner, so it cannot peek.
- One rule of thumb for both, "THUMB": take the best free step (least damage forecast by the game itself, ties to where the most cards reach), then play whatever does most damage per breath, then end. "MASH": play random legal cards at a sensible target, never look at danger.
- Difficulty is matched, not taken as found: monster life and damage are scaled until THUMB wins about half. Then skill is compared.
- Bots measure structure, not joy. Nobody here laughs. That limit stands over everything.

## 1. Is there a real push and pull? (designed to embarrass A)
Principle: a decision is interesting when no option is best at everything (Sid Meier; Slay the Spire's attack or block, Into the Breach's kill or save).
Measure: turns with an enemy awake, about 200 each. Try about 200 plans a turn. Take the most harm any plan does, and the least damage taken by any plan, each judged on fresh dice. FREE LUNCH = one plan gets 90% of the most harm and takes at most 5% of my life more than the safest plan. No weights needed.
Also: the price in harm (share) of taking the safest plan.
Favours a game if its free lunch share is lower by 15 points. Neither if within 15. Both bad if both above 60%.

## 2. Does one rule of thumb play the game? (designed to embarrass A)
Principle: mastery; a game "solved" by one rule turns to chores (Koster). Known failure of auto-battlers; strength of chess-likes.
Measure at matched difficulty: win share of MASH, THUMB, planner. 100+ maps or runs each.
Lift = planner's win odds against THUMB's. Favours the game with the larger planner win share, if 15 points apart. If THUMB wins at the game's own difficulty over 90%, it is "solved as shipped".

## 3. Does looking ahead pay, and is it tense?
Principle: planning depth (Into the Breach), near misses and comebacks (Slay the Spire bosses).
Measure at matched difficulty: planner that only counts harm done now, planner that also sees the enemy's answer, planner that sees one more turn of play after that. And in fights won: how often my life fell under 35%; and how well the state at half time tells the winner.
Favours the game with 10 points more gain from the second look, and more low-life wins by 10 points.

## 4. Do positions decide the play? (designed to embarrass B: it claims to be the board game)
Principle: a board matters when moving the pieces changes the answer.
Measure: 100+ states each. Best plan found; then the enemies and I are dropped on other free squares, same hand, same life. How far the set of cards played changes (Jaccard distance), less the change seen when the same position is solved twice (noise). Also the value lost when nobody may walk.
Favours a game if its net change is higher by .10.

## 5. Does a build change the play, not the numbers? (designed to embarrass B)
Principle: build identity (Path of Exile, Hades). A new build must feel like a new game.
Measure: a play fingerprint for each map or run, made of shares only, never sizes: cards by kind, share of harm from hits, burns and poisons, others on my side and shoves, squares walked, distance kept, turns standing still, blows taken. A: every class, 4 builds with different main skills. B: both classes, 4 decks and gears each. How often can the build be told from one map or run by nearest average (leave one out), over chance? And how far apart are builds inside a class, against the scatter inside a build.
Favours the higher separation by 25%. Expect A.

## 6. Does one piece matter?
Principle: every reward must be a decision (Slay the Spire's card reward; PoE's one great drop).
Measure: add one thing to an ordinary character who cannot die, same seeds. A: each support, knack, and Named item that fits. B: each found card and each piece of gear. Share of pieces that change turns to win by 10% or more, or damage taken by 20% or more; and whether the play fingerprint moves.
Favours the higher share by 15 points. Too much (over 60% on one piece, turns halved) is a warning.

## 7. LOOKING AHEAD: can B carry ordinary growth? (designed to embarrass B)
Principle: power growth must open plays, not only raise figures; and it must not dissolve the game (the PoE clear-speed problem; the reason Slay the Spire keeps numbers small).
Mock: ten steps of growth (sharper cards, more guard, life, a 4th and 5th breath, a 5th and 6th card, supports, tree rules), monsters raised so that the planner's fights stay the same length. Measure free lunch share and planner against THUMB at step 0, 5, 10.
B fails if free lunch at step 10 is above A's at tier 16, or the planner's lift falls under a third of what it was. B passes if both hold.
Also fixed figures (bump 4, drown, burn +1, poison) under numbers 10 and 100 times bigger: what share of harm do they keep?

## 8. Extreme builds and cheap tricks (designed to embarrass both)
Principle: Magic's combo decks; degenerate play removes the game (infinite block, stall).
B: eight extreme builds through the mock; each must win in its own way. A: extremes through its own items and tree. For each: does it become something new, or does it break (no harm taken and won before the enemy acts, a loop, or a turn with no end)? Tricks: one-card decks, stand still, never attack, guard for ever, shove into the deep.
A trick that wins 90% at the game's own difficulty is a fail. More fails is worse. Count extremes that are new in kind (fingerprint far from every ordinary build).

## 9. Weak ground and three hundred maps (designed to embarrass B)
Principle: the farm loop (PoE, Diablo). Power is felt when old ground falls fast.
Measure in inputs (a step, a card with its target, an order, end turn), not guessed seconds: a map at level; a map 8 tiers down in A; in B a run at step 0 and a step 10 mock on step 0 monsters. Per monster killed, and for 300 maps of 30 monsters. Time given only as inputs times 3 seconds for a thinking player.
Favours a game if inputs a kill are 30% lower on weak ground.

## 10. Is the twentieth time still new?
Principle: variety and surprise (roguelikes); sameness kills endless games.
Measure: for one character, 20 maps or runs. Turn pattern = which kinds of card, how many, walked or not. Share of the commonest pattern, and the effective number of patterns, on equal numbers of turns. Also the effective number of different opening turns on the same fight in B.
Favours the higher effective number by 25%.

## Verdict rule
(a) = 1, 2, 3, 4. (b) = 5, 6, 8. (c) = 7, 8, 9, 10. Majority, then judgement, and I will say when judgement overrules the count.
