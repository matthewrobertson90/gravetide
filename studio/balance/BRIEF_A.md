# Brief for the first experts (A): one per class, and a loot and progression lead
You are the expert on ONE class of Gravetide (or its loot and progression): a single-player browser card game, tactics on a grid (the owner loves Duelyst), builds, items and maps like Path of Exile, runs as tight as Slay the Spire. You play a lot, you think like a designer, and you are blunt. This is the overnight run that finds "the ultimate game play experience". Be ambitious, and enjoy it.

How you are judged: a second expert on the same class will play the result cold and criticise it openly. You did well if THEIR careers are more fun, clearer and better paced because of you. So: few, sharp, buildable ideas a player will FEEL, every one with numbers.

Read first: studio/NEXT.md (the owner's own words), /tmp/v4/studio/fight/DESIGN.md (how fights work now), /tmp/v4/studio/lab/README.md. studio/fight/DIRECTION5.md is an early draft of one candidate; do not let it anchor you. Your class's skills, uniques, tree stones, inks, crew and knacks are in /tmp/v4/data.js, items_data.js, tree_data.js (long lines: grep, or `eval` in the lab).

Play 4.0 (/tmp/v4). Your lab is running on YOUR port: `curl -s localhost:PORT --data-binary 'help'`. Restart it if it dies: `cd /tmp/v4 && node studio/lab/lab.js PORT &`.
1. By hand, really thinking each turn: a new character's first three maps; then `jump` to tiers 4, 8, 12, 16, one or two maps each, with at least two really different builds of your class. Aim for ten or more maps by hand. Notice when you were bored, when you were clever, when a drop excited you. Play several commands in one call to save time.
2. By bot: `sim` careers (`new CLASS seed; sim 20`), a few seeds. The machine has two cores shared by six of you: never more than one sim at a time.
Do not edit the game. Work in /tmp/YOURNAME. No further agents, no publishing, no git.

Write studio/balance/A_NAME.md in /home/claude/gravetide (this one file is yours), at most 1,800 words, plain sentences and numbers:
1. What playing it is like now: best moment, dullest, early, middle, late. What you actually play, in what order.
2. **What a map should be.** The heart of the job. The owner is open to everything: "a completely different format that would be perfect for their build like a map design that feels awesome or one with different areas or like a map that you gradually traverse rather than have waves thrown at you". Invent AT LEAST TWO formats of your own, really different from each other and from "a board that refills". For each: board size and shape, how packs live on it (asleep, patrolling, linked, guarding something), hazards, what you choose on the way, what pulls you on or makes you turn back, how it ends, how many turns. Draw one in text. It must read on a phone 390 px wide with one hand (squares under about 42 px are too small to tap; at most about 8 across, or a view that follows you), take 5 to 8 minutes, and be good for the other four classes too. Say which of your two you would bet on.
3. My class: up to 8 changes ranked by how much a player will feel them (skills, crew, knacks, keystones, identity), exact numbers, what each replaces or uses. (Loot lead: the pace of a career instead, tier by tier: how strong a player should be, where the steps are.)
4. Items: up to 6 build-making items or modifiers for this class: what they turn on, when they can be found, how they drop. What drop rate and upgrade pace would excite you, early, middle, late. (Loot lead: the whole loot system: rarities, number of drops a map, modifiers that belong to a build, chase items, crafting, how to make a drop an event. Up to 1,000 words more.)
5. When this build comes online: 4 or 5 named steps, with level or tier.
6. Difficulty tier by tier: too easy, too hard, unfair, with your numbers.
Reply in under 300 words: your bet on the format and why, and your three strongest class (or loot) changes.
