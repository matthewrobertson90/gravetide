# START HERE (26 Dec 2026, night): 9.5 is live, 10.0 is next
The prompt is `studio/ten/HANDOVER.md`, the state `studio/ten/PROGRESS.md`, the brief `studio/ten/BRIEF.md` with `studio/ten/CLEAR.md` and `studio/ten/ENDGAME.md`. Everything below is older.

# NOW: 10.0 (26 Dec 2026)
**Matt played the board prototype against the old fight and chose the board.** The next job is 10.0: `studio/ten/BRIEF.md`, started with `studio/ten/PROMPT.md`. It outranks everything below about fights, items, crew and economy, the standing order "no new systems" included. It changes nothing about the world, the story or the look.

# START HERE: after 9.0 (26 Dec 2026)
**9.0 is "further out, further down": `studio/descent/DESIGN.md`, its entry in `CHANGELOG.md`, and what cold players said in `studio/descent/cold/`.** 8.0 is the branch `release-8.0`.
**Ask the owner first:** does he know, without thinking, what he is working towards? After a fall below, does he press "Go again"? Which powers does he always take, and which never? Does the story pull or get in the way?
Known and open from 9.0:
- **No cold player fell for real while trying their best.** Of eight who went down, two went up by choice, one gave up in a stalemate, one let himself fall, four ran out of moves alive. So "do you press Go again after a real fall?" rests on two staged losses (both yes) and on what the others guessed (all yes). The last tuning (floors shorter, blows harder, only rest mends, keepers with the life of eight) was measured with bots only. If the owner is never in danger, raise `K.bite`; if he is always dead at the same keeper, lower `K.keep.hp`.
- What cold players still complained of, and it was not touched: figures and labels pile up in a crowd, above all at a boss who calls others; the way out buttons change places; a raised card tapped again is played and does not go back down; long help is cut behind "More"; who your character is and why he goes is not told before tier 12.
- The Keel Nail offers items it would hardly help; the figure before and after says so.
- Nobody has felt it on a real Fold, by thumb, or listened to it. The street's sound is made from sounds the game already had (`studio/art/audio/down.py`).
- The words are fitted to a careful bot. Guards of strength 10 to 13 are still harder than their word at an even match (about 40 in 100 fall, 9 promised), and weak places kill a bot 3 to 8 times in 100 where the words promise under 1. Measure with `KIND=2 node studio/open/fair.js`, change `K.lift` in open.js.
- The burial party's strength was set by guess. The bell and the corners were measured on 54 and 79 fights.
- The marsh pays little gear by design (a tenth to a third of a chart's); its named first prizes carry it.
- "What the owner may want back": the choice of tier on the shore, and Auto below. Both were cut on purpose.
Next jobs, in order: 1. what he says after playing. 2. Fights in a crowd: tall figures hide squares and labels pile up (nearly every cold player said so). 3. More floors: rooms with a job other than "kill them" (aims.js could go below). 4. Classes closer. 5. Controller support for the ROG Ally X.

# After 8.0 (26 Dec 2026)
8.0 was open shores. Of its open points these still stand: nobody has beaten Coll Braddock or Silas Oake in a browser; Hold the winch is the easiest of the three aims, and it and The runner take half the turns of a boss map for the same pay; notes at the top left can cover a threat sign at the edge. Everything about choosing a tier, landings for Gear, Skills and Tree, and closing the page is changed by 9.0.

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
