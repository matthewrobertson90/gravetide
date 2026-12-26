/anthropic-skills:gravetide Take Gravetide from 9.5 to 10.0 and release it.

9.5 is live (`main` and `gh-pages`, 26 Dec 2026). It is the new board fight with the whole game rebuilt around it, put out early. You finish it. The game in one sentence: every turn you choose between hitting, holding and moving, and everything you find changes that choice.

START
Fetch `matthewrobertson90/gravetide` and work on the branch `next`. Read studio/ten/PROGRESS.md first (where it stands, numbers against every gate, known faults), then studio/ten/BRIEF.md, studio/ten/CLEAR.md and studio/ten/ENDGAME.md, which together are my brief and outrank older documents. Then CONTRACT.md for how the parts fit. Read DESIGN.md and TABLES.md in parts, when you need them. studio/HANDBOOK.md and studio/NEXT.md still describe the old game. Don't measure again what PROGRESS.md already has.

THE ORDER
1. Bring back "clear at a glance", in CLEAR.md. 7.0 to 9.0 showed who was attacking whom, where the damage was going and what all my options were, and the new fight screen lost it without anybody deciding that. Look at the two pictures in studio/ten/clear before anything else. It comes first because every player who judges the other gates looks through this screen. Show my options, never which one is best.
2. The gates that fail and are not about late finds. Leaving out Guard cards must cost 15 points (now 4 to 10). Classes within 8 points of each other at a fair map (now 79 to 94). Hard maps won 50 to 70% (now about 39). A Tallyman's fair maps 85 to 93% (now 79 to 85). Tier 16 at map 60 to 80 (now 48 to 61). A career with no finds stops before tier 6 (now 6.4). Then count End turn over the full 2,000 turns.
3. The endgame in ENDGAME.md: pushing below floor 16, and blending two Named items. It is one loop: push deeper, bring back something rare, change the build with it, push deeper again. It also answers the gate about late finds. Read what is measured there first: finished builds fall at about floor 11 today, so the numbers above floor 16 must be fitted again before the dangers below it mean anything.
4. What players named and is still open, listed in PROGRESS.md: a Guard build that wins easy fights with Stand Fast and End turn, archers who hide behind cover for ever, buttons below the fold, figures that cover each other, lures and Rough marks that nothing explains.
5. The rest of the game around it: the guided first session (one lesson a map), sound for the new fight, the encyclopaedia opening from any word, card, item or monster you touch, letters that pay another class's item, a test that follows one mission from end to end, the rope screen looked at in a browser, tests/account.mjs brought up to date for signing in and out in the middle of a fight.
6. One cold player for each of the other four classes, then fix what they find, then two last ones.
7. Cut the dead code (guide.js, what is left of the prototype and the old fight), write HANDBOOK.md and NEXT.md again, release.

HOW TO WORK
- Don't stop to ask me. Make the call, write down why, carry on. The one exception is anything that could lose somebody's save.
- If a gate fails, change the design, not the gate. If one still fails after three honest tries, leave it, tell me the number and why, and go on with the rest, but don't release.
- Commit and push to `next` after every finished piece and keep PROGRESS.md true at all times. If you run out, I will paste this same prompt again.
- Spend tokens on the game. Bots before players, small runs before large, parts of files and not whole ones. Sub-agents for separate jobs with their own files, port and folder, three at most at once, each with a short brief of its own. Read what they change before you commit it: one of them once took out the sea going back because its brief was careless, and another gave a second function a name that was taken, which shut the Skills page. The same carelessness lost clear at a glance. Before a screen or a file is replaced, list what the old one did for the player and say what becomes of each.
- Fun is judged only by cold players in a real browser at 690x735 who have read nothing. `studio/ten/tools/mkcold.js` makes the save and `seat.py` is their seat.
- The tests now print a SEED when they fail; run it again with SEED=number before you call anything rare.

AIM HIGH
I want to look at a turn and feel torn. I want to find an item and rethink my deck. I want a finished build to be ridiculous and still need me. I want to go back to a place that scared me and wash it away in a few plays. If a part works but isn't exciting, it isn't finished.

MUST HOLD
Characters made in 9.5 carry on into 10.0 with everything they have: SAVE_GEN stays 10, and the save only gains fields. Older saves stay untouched. The sea going back, fixed strengths, first prizes, the one ladder and the one Next line stay. No timers, dailies, streaks or gacha. The figures on screen are always true. Everything can be read and tapped on my Fold. The bottom menu works from anywhere. No free way out of a fight. The drowned bronze look.

RELEASE
Keep 9.5 as the branch release-9.5 before anything else. When every gate in BRIEF.md, CLEAR.md and ENDGAME.md is passed and studio/release.py is clean, including first sessions for all five classes and 9.5 characters of all five carried over whole, I approve the push of 10.0 to `main` and `gh-pages`. Then check the live link. If a gate has not passed, leave the live game alone and tell me which and why.

FINISH WITH
What to play first. How it did against each gate, including the ones it only just passed. What the cold players said in their own words, bad included. What you changed from my brief and why, what is untested, and what you would do next. Update the changelog, handbook, NEXT.md and the encyclopaedia, and propose the update to the gravetide skill.
