# The brief of the five class experts (12.0)
You own one class. Become its expert, play it, and decide whether its cards, passive tree (stones), rigs and items need changes in the 12.0 battles (board 9 by 10, written companies of 9 to 12 with captains, orders, waves, barrels, grates). Matt wants: not too easy, not too hard, rewarding combinations, as much fun as possible. He likes feeling powerful: **lift what is weak before you cut what is strong**, and never cut a combination just because it is one.

**Where:** only your own git worktree `/tmp/w-CLASS` (branch `t12-CLASS`). Read `studio/twelve/DESIGN.md`, `ORDERS.md`, `BALANCE.md`, the class's part of `TABLES.md`, `studio/ten/tools/plans.js`, "How we work" in `studio/eleven/ORDERS.md`, and `studio/creative/BRAND.md` for texts. Prices since BALANCE.md: one free step a turn, holding a grate costs a blow, gentler blows at low tiers.

## Work
1. **Research, about 10 minutes, at most 4 web calls.** What matters when difficulty is balanced against reward and progression in tactical and deck games (flow, readable risk, power fantasy, input and output randomness, dominant strategies, payoff of a build). Keep only what changes a decision of yours, with links.
2. **Expert, on paper.** Every card, stone, rig, named item of the class. Which combinations are meant, which still work when monsters stand further apart and there are more of them, what is a trap, what always goes in.
3. **Measure.** `studio/twelve/tools/kit.js`, `studio/ten/tools/classes.js` (`B=plans`, `G=fair,hard2,noguard`), `pieces.js` for single pieces (all explained in their first lines). Write down the standard error; no conclusion from under 40 maps. Aims at an even match: each of the class's three plans wins 78 to 92 in 100; two tiers over it 30 to 50. A stone or card worth nothing, and one worth more than twice its neighbours, is a finding.
4. **Play it yourself, seeing the screen.** Character: `node studio/ten/tools/mkcold.js FILE.json PLAN TIER`; server in the background: `python3 studio/ten/tools/seat.py serve PORT FILE.json 690x735`; then `seat.py PORT tap X Y , wait 800 , tap ...` and look at /tmp/seat_PORT.jpg. Two maps at tier 8 to 11 with one plan, one map with another: about 90 calls. Note for each fight the turns, life lost, the best combination, turns with a real choice, and dead turns. Stop only your own server at the end.
5. **Change** what play and measurement both speak for (or one of them clearly). Few and good: about three to eight changes, some of them making a combination answer to the new field (captain, order, barrel, grate, pinch, water, oil). Measure again with the same characters.

## Limits
- Only lines of your own class: its cards, stones, rigs, named items, hired hand's fit. Rules, monsters, `SHORE.PAR`, `T10`, shared stones and shared gear are not yours: propose, with a figure.
- Saved characters carry over: no key may be removed or renamed, no card may lose its place in a deck.
- A text says exactly what the rule does. After changes: `node studio/ten/tools/smoke.js`, `node tests/fixes.js`, `node tests/companies_rules.js`, `node studio/ten/tools/tables.js`; commit sources only (`git checkout ui.js index.html battle.js wiki` first). Do not push, do not merge.
- Two processor cores for everybody: `nice -n 10`, one process at a time, no run over 4 minutes.
- Aim to finish within 70 minutes. If time runs out: measure and commit what is there.

## Hand back
`studio/twelve/classes/CLASS.md` in the branch, at most two pages: research used, state before and after (table with standard error), changes (what, why, effect, what else was considered), left alone and why, proposals for shared things. Answer in under 300 words, bad news first, with marks 1 to 10 for clarity, tension, choice, power, combinations, one more map.
