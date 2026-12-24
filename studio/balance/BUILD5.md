# Building 5.0: rules for everybody who works at the same time
The owner wants "the ultimate game play experience". The format is decided: studio/fight/DECISION5.md and studio/fight/WORLD.md. The experts' papers are studio/balance/A_*.md and R1_*.md. This is a real build, not a prototype: finish what you start, make it feel good, and measure it.

**Never** run git, publish, start further agents, or rewrite a shared file whole: other people are editing the same tree right now. Change shared files with small exact replacements (the Edit tool), read the spot again just before you edit, and run `node --check` after. Old ids, saves and numbers do NOT have to stay compatible: every character is reset in 5.0. Still, do not rename ids needlessly.

| Who | Owns | May touch with small edits |
|---|---|---|
| director | world.js, ground.js, board.js, engine.js outside loot, tests/value.js, sim.js | all |
| field | studio/fx/src (battle.js is generated) | |
| fight interface | studio/ui/work/c.js and the fight part of ui.css and index.tpl.html | |
| loot | items.js, items_data.js, the loot part of engine.js (makeItem, makeUnique, dropRates, drop, give, settle, gemChoice), endgame.js, endgame_data.js, UNIQ in data.js that are not a class's own | harbour.js where a rule vanishes |
| five class engineers | cls_CLASS.js; their class's rows in CLASSES, ASC, SKILLS, SUPPORTS, CREW, KNACKS, KIT, UNIQ (data.js) and their keystones (tree_data.js) | crew.js, engine.js hooks |
| reset | front.js, account.js, chron.js, a.js (mend, load, save), studio/front/firestore.rules | |

Where new class mechanics go: `cls_<class>.js`, wrapping Combat.prototype as crew.js does. Text a player reads: plain words, numbers taken from the data, no jokes, British spelling, no "AoE", "tile", "proc".

How to play: `node studio/lab/lab.js PORT`, then `curl -s localhost:PORT --data-binary 'help'`. The lab loads the files when it starts: restart it after a change. If somebody's half-made edit breaks loading, wait 30 seconds and try again; if it stays broken, tell its owner by SendMessage.
Machine: 2 cores for everybody. One bot run at a time, under two minutes. Measure with a script of your own on `V.cell(V.team(tier, 0, ['pyre'], 2), tier, bot, 12)` (tests/value.js; bots V.spam = careless masher, V.think = thinks one step). Delete /tmp/gt_heroes*.json after item or class changes.

Shared targets, so that classes and loot meet in the middle (typical character of the tier):
- Life in cards of the main skill: small monsters 1, ordinary 2, a fine leader 4 to 5, a rare 8, a rival 12, a boss 5 to 7 whole turns.
- A pack takes 3 to 4 turns, a map 13 to 20. Masher (V.spam) loses 5 / 25 / 45 / 60 / 70% at tiers 3 / 5 / 8 / 12 / 16. Thinker (V.think) at most 0 / 1 / 3 / 6 / 12%.
- A character's toughness: an ordinary blow takes 25 to 35% of life and ward, a heavy one 60%.
- Nobody plays a class's best turn by pressing one card. Every class has: something to set up, something that cashes it in, and a reason to stand on one square rather than another.
