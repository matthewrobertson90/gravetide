# NEXT JOB, in the owner's words: `studio/descent/BRIEF.md` (26 Dec 2026)
He played 8.0: the Marsh was okay, but he did not know what he was doing there or why, saw no link to charts, and never wanted Gear, Skills and Tree as places. He did not know the Fathoms existed. So: honest strength, a world with fixed strengths, visible goals, then one descent. This comes before the "Next jobs" listed under 8.0. Start only when he asks for it.
This job overrides "no new systems" (his 5.0 order, below and in the skill) for the descent only. It also replaces the 8.0 question "which shore does he like more?": he has answered.

# START HERE: after 8.0 (26 Dec 2026)
**8.0 is live (`main` and `gh-pages`); 7.0 is the branch `release-7.0`.** Read its entry in `CHANGELOG.md` and `studio/open/DESIGN.md`.
**Ask the owner first:** does the open shore feel like a place he wants to go back to, and do the three new chart kinds break up "kill, forward, boss"? Which of the two shores does he like more, and why? Grow the one he names.
Known and open from 8.0:
- Everything about it was judged by bots, one expert through the text lab (all five classes) and two cold players in a browser (Wrecklight, Tallyman, a little Smuggler). Nobody has felt it on a real Fold, by thumb, or listened to it.
- No person has beaten Coll Braddock or Silas Oake in the browser, or played The runner to its end there. The bots beat both corners with every class in most tries at tier 10; at tier 5 a Wakekeeper bot never beat Braddock, and Wrecklight and Steeplejack bots take 30 to 45 turns (`brave` bots step off his pier and he mends).
- The Marsh is the less varied of the two: away from the burial party and the Ferry it is "walk, wake, burn". Give its places different jobs next, rather than adding a third shore.
- Hold the winch is the easiest of the three aims. The runner and the winch take half the turns of a boss map for the same pay.
- Closing the page in the middle of a fight on the shore puts you back at the square where you last stood quietly, for nothing.
- With a full company, the Wakekeeper's walk to a far place wakes a pack about twice in a thousand.
- Notes at the top left can still cover a threat sign at the edge.
Next jobs, in order: 1. what he says after playing. 2. Jobs for the Marsh's places. 3. The honest damage figure and the classes closer (below, still not done). 4. Controller support for the ROG Ally X.

# After 7.0: handover (25 Dec 2026)
**7.0 is about being clear: `studio/feel/CLEAR.md`.** The question from 6.0 still stands (are the fights fun now?), and there is a new one: on his Fold, does he always know who threatens him and what he can do? Ask which sign or button he ignores, and cut it.
**What he asked for next (25 Dec, late):** "Currently it feels like you do the same thing over and over: kill a bunch of monsters, go forward, kill some more, forward again, boss. How can we create more variety?" He wants ideas first.
Open from 7.0: not felt on a real Fold or by thumb; a crowd at the top of the field can wear signs over each other's heads; long gem lists scroll; Soundings' plan buttons are 36px wide on phones; whether the ways out make it too easy.

# After 6.0: handover (25 Dec 2026)
**6.0 is about how the fight feels, on the 5.0 rules and the 5.2 look.** Read its entry in `CHANGELOG.md` and `studio/feel/DESIGN.md`.
**The question that decides what comes next:** does the owner enjoy the fights now? He said that if they still are not fun after this pass, the design of play itself is to be rethought. Ask him first, and ask which: is it not clear, not tense, or not satisfying? Do not start on a redesign without his word.
Known and open from 6.0:
- A cold playtester who bashed still won maps 1 to 3; the bots say a basher wins map 3 about 3 times in 4 and tier 3 9 in 10. Whether early maps should bite sooner is the owner's call (`EASE` in guide.js).
- The figure on your square is the worst case (no luck counted), so it can say "you fall" when you would have lived.
- A burning monster with an hourglass over it still strikes before it dies.
- Dot's lessons can cover monsters or the boss's bar.
- Not felt on a real phone, by ear, or on Safari. Timings are in `FEEL` (`studio/fx/src/6_feel.js`).
- 6.1: Auto is held to the best tier won by hand at each place, never at gates. Its pay is untouched and the Fathoms still have it: ask the owner if either feels wrong.
Balance with 6.0 (`tough.js`, careful lost and median lowest life / careless lost): tier 3 0 of 60, 100% / 4 of 40. Tier 5 1 of 60, 87% / 13. Tier 8 3 of 60, 81% / 26. Tier 12 0 of 60, 79% / 28. Tier 16 5 of 60, 73% / 33.

# After 5.2: handover for a fresh session (25 Dec 2026)
**5.2 is the look the owner chose: drowned bronze and our own typeface.** Do not go back to plain or to faked materials.
**5.1 changed how the game looks and sounds, not how it plays.** Read its entry in `CHANGELOG.md` and `studio/creative/BRAND.md`. Everything below about play is as 5.0 left it and still open.
Open from 5.1: the owner's ear on the music and sounds (a second take of each cue is in his Suno workspace "Gravetide 5.1 score"); speed on a real phone, since the canvas is larger; Safari; controller support, which the game has never had, for the ROG Ally X.

5.0 went live on `main` and `gh-pages` (the two are kept the same). `next` is where new work starts. **To go back to 4.0.2:** branch `release-4.0.2` on GitHub holds it: `git push -f origin release-4.0.2:gh-pages` (and `:main`). Characters made in 5.0 would then not be seen by the old version, so do it soon or not at all. (GitHub refused the tag `v4.0.2`, so the branch stands in for it.)
Read `studio/HANDBOOK.md`, the 5.0 entry in `CHANGELOG.md`, `studio/fight/DECISION5.md` and `WORLD.md`. Papers of every expert and playtester: `studio/balance/` (`B2_*` are the latest class verdicts, `COLD5.md` the playtester who had read nothing).

## What the owner wants (standing orders)
1. Shore format stays. **No new systems: cut, clarify, polish.**
2. Toughness must matter to careful play. Big blows avoidable, a little always gets through, holding ground pays. 50 to 70% median lowest life from tier 5 is a guide; soften grazes if they feel like a tax. Always show the exact figure before the turn ends, and always leave something to do about it.
3. Every Found item has a line that changes how you play.
4. Damage growth compressed, classes closer: about 100k at tier 9 and 400k at tier 13, monster life to match.
5. Characters were reset once, for 5.0. Do not do it again without his word.
Earlier words of his are in the HANDBOOK ("What the owner wants").

## Done in 5.0
The shore, all five classes reworked, two rounds of second experts, loot by leaders, reset of characters, new art. After the owner's review: grazes, standing firm and softening by tier (`HOLD`, `usualLife` in engine.js; `CURVE.pool` in items_data.js); play lines on every Found item, three or four lines each (`roleOf`, `MORE`, `LOOT.caps`, `LOOT.lines` in items_data.js); one figure for damage everywhere, after bracing (`FORE`); the graze on your own square (`F.own`, 6_board.js); the playtester's faults: Character page crash, false "nothing left to do", crushed blessing cards, disagreeing figures, coach rings round hidden buttons, water cost in life, a tap that closes a tooltip no longer walks you, Skills text over the card, the second rite card one map earlier for the Wakekeeper.

## Not done
- **Damage compression (left out of 5.0).** Measured: the sheet's "Damage" is what is far too big and too uneven, not the damage dealt. True damage a turn (`node studio/balance/dps.js 9,13,16 8`) at tiers 9 / 13 / 16: Wrecklight 99 / 364 / 1288k, Steeplejack 98 / 527 / 1056k, Tallyman 85 / 200 / 878k, Smuggler 101 / 290 / 1349k, Wakekeeper 105 / 394 / 1605k. So tiers 9 and 13 already average about 98k and 355k. The sheet shows up to ten times that at tier 16 (Wakekeeper 15.8m against 1.6m). Plan: in `power()` (engine.js) shown = k(class) x (old figure)^0.8, fitted to the dps table; then lift the Tallyman at tier 11 to 13; then trim tier 14 to 16.
- The second full cold playtest was skipped at the owner's word. The Smuggler has had no toughness expert. No expert has played whole maps by hand with grazes on.
- Points 4 and 5 of `B2_BINDER.md`: the lifted Kiss showing its parts, and a raise saying what it will do.

## Checked on the live link (25 Dec, in Edge, as a guest)
5.0 loads (files at `?v=10`), a new Wrecklight won map 1 (played by the autopilot), the Character page opens, a 4.0-style save shows "Gravetide has been rebuilt" and goes on to a new character. No console errors. For this test on the sample saves in `studio/harbour/`, remove `gen` from the characters and `told` from the save, or the sheet is rightly not shown.

## Known faults and doubts
- Careless play is punished harder than planned (see the table).
- The Steeplejack is hardly ever hit: it evades about half of what lands and Slipstream gives a free step. Its Slipstream text promises more evasion than the 60% cap allows.
- Standing firm rarely comes up. Nobody but the Tallyman wants to be hit yet.
- Boss blows at tier 16 (3,000 to 24,000 before softening, against about 1,500 life) decide most careful losses there.
- Tallyman maps take 23 to 33 turns from tier 8 (wanted 11 to 20).
- `IT.threat` (the bots' rough figure) once read 0 when 161 landed, tier 5 Wakekeeper. The screen uses `FORE.threat`; not traced.
- From COLD5: a gem can lower one card while raising total damage, unexplained; upgrades are always green, so gear is seldom a decision; the desktop harbour has three different left edges and an empty lower gear page.
- Never tested on a real phone (speed, heat, thumbs), by ear, with a screen reader, or with a live Google sign-in.

## Balance now (25 Dec, `studio/balance/tough.js`)
| tier | careful lost | his median lowest life | the same with half the life | careless lost |
|---|---|---|---|---|
| 3 | | | | 3 of 40 |
| 5 | 0 of 80 | 79% | 4 of 80 | 19 of 40 |
| 8 | 1 of 80 | 73% | 10 of 80 | 34 of 40 |
| 12 | 3 of 80 | 76% | 11 of 80 | 30 of 40 |
| 16 | 5 of 80 | 66% | 18 of 80 | 34 of 40 |
Targets: careful at most 0 / 1 / 3 / 6 / 12% and careless about 5 / 25 / 45 / 60 / 70% at tiers 3 / 5 / 8 / 12 / 16. Found lines: 45% how you play, 34% defence, 21% plain numbers.

## The next five jobs, in order
1. **Listen.** Ask the owner how the first three maps and a tier 5 map felt, grazes above all. Fix what he names.
2. **The honest damage figure**, then bring the classes closer (above). Re-measure with `dps.js` and `tough.js`.
3. **Careless play back towards 25 / 45 / 60 / 70%** at tiers 5 to 16, by blows (`CURVE.dmg`), without making careful play safer. Tier 16 boss blows at the same time.
4. **A fresh cold playtest** on a phone screen: three maps with two classes, then a tier 5 map. Same brief as for COLD5 (its rules are at the top of that paper).
5. **Smuggler and Steeplejack toughness**, one expert each with `studio/balance/BRIEF_T.md`; try the Steeplejack's proposal: a graze cannot be evaded, and is softer (`graze` .35, `scrape` .22).

## Lessons for whoever directs
- Few agents at once (three): the account has a five-hour spend limit, and it has stopped a night's work once. Short briefs, fresh agents rather than huge resumed ones.
- Two agents sharing /tmp file names overwrote each other's scripts. Give each a folder and a port.
- Halving life in a test must hook `Combat.rebuild`: a blessing works the sheet out again and gives the life back.
