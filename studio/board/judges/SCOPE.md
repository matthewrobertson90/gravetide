# Two games, A and B
Same world, art and studio. They differ in how a fight works.
- **A** (`/home/claude/judge/A`): a whole game. Five classes, levels, gear, a passive tree of 800 stones, supports, knacks, crew, 16 tiers of maps. A map is a walk through several packs to a boss.
- **B** (`/home/claude/judge/B`): a slice. Two classes, two hired hands, three fights and a boss, one card and one piece of gear for the hired hand found after each. It has no levels, tree or gear of your own yet. Judge what is there; when you look ahead, say clearly that you are looking ahead.
The question behind the comparison: which way of fighting is the better base for a game people play for hundreds of hours, where characters grow through items, skills, supports and a passive tree, and builds "come online"?
Nobody will be pleased or upset by either answer. A, B, "neither" and "parts of each" are all acceptable.
## Tools
- A, bots and characters: `A/tests/value.js` (`V.par(class,tier,step,{v})` makes a character; `V.fight(hero,tier,bot,seed)` plays a map; `V.think`, `V.spam`), `A/tests/careful.js`, `A/studio/balance/*.js`, and `A/studio/lab` (the real rules through text, see its README). Classes: pyre, storm, reaver, stalker, binder.
- B, rules and bots: `B/rules.js` (plain data state; `BR.copy`, `play`, `step`, `end`, `ahead`, `look`, `aims`, `danger`), `B/bots.js` (`node bots.js runs think|bash|wall|dodge tries hard`).
- In the browser: `python3 A/seat.py PORT 690x735 CLASS TIER` and `python3 B/seat.py PORT 690x735` (read the first lines of each). Run them with nohup in the background and stop them when done.
Do not look outside /home/claude/judge (nor at /home/claude/gravetide, /home/claude/w, /tmp/idea, chats, or the web pages of this project): other people's opinions are there and you must form your own. Change nothing in A or B: copy what you need to your own folder. Do not start sub-agents. The machine has 2 cores and another judge shares it: no more than one heavy process at a time.
