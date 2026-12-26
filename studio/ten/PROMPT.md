/anthropic-skills:gravetide Build Gravetide 10.0, "Hold your ground", and release it.

I played the new board against the old fight and I have chosen the board. 10.0 puts that fight into the real game and rebuilds cards, items, tree, crew, foes and economy around it. The world, story, ladder, look and sound of 9.0 stay. The game in one sentence: every turn you choose between hitting, holding and moving, and everything you find changes that choice.

START
Fetch the branch `idea/board`: it is 9.0 plus the prototype. If studio/ten/PROGRESS.md exists there or on `next`, this is a continuation: read it and carry on from where it stops. If not, bring `next` up to `idea/board` and work on `next`. Read studio/ten/BRIEF.md in full, which is my brief and outranks older documents about fights, items and economy. Then read only what it names. Do not replay or re-measure 8.0 or 9.0: that work is done.

HOW TO WORK
- Don't stop to ask me. Make the call, write down why, carry on. The two exceptions are stage A failing its gates three times, and anything that could lose somebody's save.
- First write studio/ten/DESIGN.md, short: every card, rig, stone, item line, foe and price as data tables, so the whole game can be checked on paper before it is code. Have one fresh critic attack it once, fix it, then build.
- Follow the four stages in order, A (one class, first map to tier 16), B, C, D, each with its gates. Stage A proves the idea, so spend your best thinking there.
- This will be longer than one session. Commit and push to `next` after every finished piece, and keep PROGRESS.md true at all times: done, next, decisions, numbers against the gates, known faults. If you run out, I will paste this same prompt again.
- Spend tokens on the game. Use bots before players, small runs before large, and read parts of files, not whole ones. Use sub-agents for separate jobs with their own files, port and folder, three at most at once, each with a brief of its own rather than everything you know. No reports nobody will read.
- Fun is judged only by cold players in a real browser at 690x735 who have read nothing: two for stage A, one for each other class, two at the end, and new ones after any change they caused.
- Cut as you go. When 10.0 is done the old fight, crew cards, inks and everything else the brief retires must be gone from the code, not hidden.

AIM HIGH
I want to look at a turn and feel torn. I want to find an item and rethink my deck. I want a finished build to be ridiculous and still need me. I want to go back to a place that scared me and wash it away in a few plays. If a part works but isn't exciting, it isn't finished.

MUST HOLD
No character is reset, and every 9.0 save is kept untouched so we can go back. No timers, dailies, streaks or gacha. The figures on screen are always true. Everything can be read and tapped on my Fold. The bottom menu works from anywhere. No free way out of a fight. The drowned bronze look.

RELEASE
Keep today's live version as the branch release-9.0 before anything else. When every gate in the brief is passed and studio/release.py is clean, including first sessions for all five classes and old saves of all five, I approve the push of 10.0 to `main` and `gh-pages`. Then check the live link. If a gate has not passed, leave the live game alone, keep the work on `next`, and tell me which gate and why. Never release part of it: a game with half a new fight is worse than either.

FINISH WITH
What to play first. How it did against each gate, including the ones it only just passed. What the cold players said in their own words, bad included. What you changed from my brief and why, what is untested, and what you would do next. Update the changelog, handbook, NEXT.md and the encyclopaedia, and propose the update to the gravetide skill.
