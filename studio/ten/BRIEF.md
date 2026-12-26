# Gravetide 10.0: "Hold your ground" (brief, 26 Dec 2026)
Written by the session that built and tested the board prototype, after reading 9.0. **Matt has chosen the board over a trimmed version of the old fight.** This brief outranks older documents where they disagree about fights, items, crew, growth and money. 9.0's world, ladder, story, look and sound stay.

## 1. The game in one sentence
**Every turn you choose between hitting, holding and moving, and everything you find changes that choice.**
His words: "more like they are playing a board game where positioning matters and less just moving out of a damage square and then lobbing damage"; "a mix of defensive and offensive options and you have to feel the natural push and pull"; "a single mercenary that you also gear"; buffs and debuffs, but "mindful of complexity creep". The other half is his oldest wish: "gradual but oh so rewarding power creep", a build that melts old maps.

## 2. What we know
| Measured | Old fight (8.0; 9.0 kept it) | The board |
|---|---|---|
| Turns that held a real choice (one critic's labels) | 15%; 38% at fair tier 13 | 70 to 72% fresh, **50% with a finished build** |
| Threatened turns where one free step solves everything | 88 to 100% (9.0) | about 24% |
| Main card in hand | 82 to 100% of turns (9.0) | most played card is 14% of plays |
| Attack only / step off and attack | wins most early maps | 0 of 160 / 1 of 160 runs |
| Never play Guard cards, attacks instead | n/a | 92% of runs won falls to 75% |
| Take no finds | n/a | 91% falls to 53% |
| Critic's marks: choice, position, tension, readable | 4, 3, 5, 4 | 8, 9, 8, **6** (was 8 before crowds) |
| Critic's marks: next power, tempo | **9, 7** | 7, 6 |
Cold players of 9.0 said the same as our judges: "Every turn is the same", "the boss board is unreadable", "no danger", bosses too long, one tap sometimes fires and sometimes aims.
**Money and finds, 9.0**: ten careers of 150 maps by a thinking bot that wears what scores best and never shops, so its hoards show what comes in, not what a player would keep.
| Maps | Something better to wear | Maps lost | Embers held at the end | Salt held |
|---|---|---|---|---|
| 1 to 10 | after 99% | 2% | 13 | 900 |
| 11 to 30 | 98% | 2% | 44 | 5,200 |
| 31 to 60 | 61% | 2% | 96 | 10,000 |
| 61 to 100 | 26% | 1% | 166 | 16,300 |
| 101 to 150 | 13% | 0% | 254 | 24,800 |
Gear is never a decision for thirty maps, then hardly ever comes, and by then nothing is dangerous: tier 16 was reached by about map 48. Two and a half items a map throughout, nearly all Found.
Weak ground, finished builds, inputs a kill: 5.0 at even strength, 3.5 with weak monsters. **With "half the pack dead, the rest run": 2.5 and 1.9.** Today's game is 1.9. That rule is how melting survives.
Still unproven, and yours to prove: that growth over many hours makes turns richer, not emptier; that one careful turn at a time does not solve everything (a one-turn planner won 190 of 200); that crowds can be read on his Fold.
Sources: `studio/board/DESIGN.md`, `studio/board/judges/J2_REPORT.md` and `J2_LOG2.md`. Read those three, not the rest.

## 3. The fight: settled rules
Start from `studio/board/rules.js`; its `RULE` table holds the tuned numbers.
1. **Two kinds of blow.** A strike is aimed at a person: it walks up and hits if it can reach. A slam is aimed at the ground: red squares, and monsters standing there are hit too. Every monster is built from these. This difference is the whole fight: with slams alone the prototype was 8.0 again.
2. **One pool of breath** for hitting, guarding and walking: 3, and 4 only as something a build earns. One free square a turn, no more, and no pay for dodging.
3. **Guard belongs to your square.** Half stays each turn; all of it goes when you move or are moved.
4. **Draw 4, keep 1.** From behind, double. Monsters turn when they act.
5. **Nine words, the same on you as on them:** Guard, Might, Burn, Poison, Bleed, Chill, Shock, Exposed, Weakened. Whole numbers, never a chance. A tenth word must replace one.
6. **Nothing is rolled after the deal.** No dodge roll, no critical roll, no block roll. End turn says exactly what gets through, and Undo works until a new card is seen.
7. **A pack breaks.** When half of a pack is dead the rest run if they are weaker than you, or when one hurt monster is left. They drop what they carry. Never bosses.
8. **Life is the slow resource of a map.** It does not come back between packs, except by flasks, landings and what your build earns, so a careless win costs you later.
Problems you must solve, by design and then by test:
- **One careful turn solves it.** Make threats span two or three turns: blows that grow, words that add up, a wave shown a turn ahead, a call you may stop now or suffer later.
- **Finished builds play themselves** (the Wall, the Second). Every map and boss brings at least one foe or piece of ground that breaks that build's habit, and still lets it win by playing otherwise.
- **Reading a crowd.** At most eight awake; one figure a square; a body in front thins; names and words only on the one you touch; aim by touching the square, with one rule for taps everywhere: first touch shows, second does it, and Undo is there. No button that changes place.

## 4. Growth: each source has one job
If two sources do the same thing, cut one.
| Source | Its only job |
|---|---|
| **Cards** | What you can do. Your deck is **six kinds, two copies of each**: twelve cards. Start with four kinds of three; the fifth and sixth places open early. (Two of each won 79% where the hand-made decks won 92%, 24 runs: a little harder, and it cannot be spammed.) |
| **Rigs** (today's supports) | How one card lands: its shape, reach, order or target. "Boathook takes two." Never "+20% damage". One place a card, three at the end |
| **Tree** | Rules of your own body and your words. About 90 stones that each change a rule and 15 great ones, short paths between, the small ones honest whole numbers. Start from the 17 `STONES` |
| **Gear** | Amounts, and on a Found item from tier 4 exactly one line that changes a rule or a card. Named and Kept items make builds |
| **The hired hand** | A second body with its own job, gear and stones |
| **Levels** | Open places and give a little life |
| **Soundings** | Where and how you farm |
| **Powers below** | One run only |
**Numbers stay countable.** A blow, a Guard card and a life bar can be added up in your head at every tier, and nothing in a fight passes three figures except boss life. From tier 1 to 16 amounts grow about six times (roughly 12% a tier), where monster life now grows 1,500 times. Power comes from rules. A usual hero two tiers ahead should feel it, and five ahead should melt the place.
**A finished build must be absurd.** The four in `BUILDS` are the bar: "absurd and different". Each class needs three, each played differently from the first card, and the player should see the shape of one coming from about tier 5.

## 5. Classes
Five, with the names, art and stories they have. Eight or nine cards of their own each, and about fourteen anybody can find. Reuse skill art and ids.
- **Tallyman**: Guard, Bleed, shoves, holding ground. **Wrecklight**: fire on the ground, lures, Burn. Both exist in the prototype.
- **Steeplejack**: Shock, lines and rods. The third card in a turn brings Thunder, so order matters.
- **Smuggler**: Poison, decoys, getting behind. Plays most with moving, and pays for it in Guard.
- **Wakekeeper**: hires nobody. Raises up to three strong, named dead who stand where they fell and use the hired hand's rules. The dead are the class.

## 6. One hired hand
Crew cards, knacks and their buttons go. In their place one person: a job, three pieces of gear (weapon, coat, charm), two stones, their plan drawn before you end the turn, **one order a turn**, and you may change places with them. Six to hire, each asking for a different kind of fight; make them from today's crew and their art. If they fall they are back for the next map. Say it before it happens: "Bram falls".

## 7. Foes
All 21 monsters, the rivals and the 13 bosses, in strikes and slams, as data, each with **one question it asks** written beside it. A boss is a loop of three or four shown steps with a turn in the middle, dead or victorious in 8 to 12 turns at even strength. No sponges: if a turn neither hurts him nor saves you, his life is too high. Barnabas is the model.

## 8. Places
- **Shores, charts, the ladder, the sea going back, the story: kept.** A fair chart is two or three real packs and a boss, 14 to 20 turns. A Weak one is over in 5 to 8.
- **Every chart danger is rewritten to change how you fight, not to add life or damage.**
- **The way down is kept**, with its doors, cold, rope and prizes. Its nine powers are rewritten for the new rules. It is where finished builds are tested.
- **Strength** and the five words are fitted again from new bots. They must be true.
- **Auto goes.** He does not want an idler; breaking packs is what a strong build gets instead. The same key may play out a won fight.

## 9. The economy
Principle: **you are paid for danger, not for time or kills**, and everything you hold has one place it comes from, one use, and one question.
| You hold | From | Used for | The question |
|---|---|---|---|
| Salt | everything | rolling charts, hiring, the Market | risk now or a sure thing |
| Embers (the four) | dangers, holds | changing one item | finish this one or wait for better |
| Letters | their own places | a named thing | what am I hunting |
| Charts and lures | charts | the next bet | how dangerous, and for what |
- A map's pay is set by its strength and dangers when you set out, so breaking a pack loses nothing.
- **Fewer finds, and level ones.** Two items a map at most. Something better after about two maps in three up to tier 4, then one in three to tier 16, and never under one in six up to map 150. Half of them should make you stop and choose. Show what an item would change in your cards, not a score.
- **The top is not the end.** Tier 16 comes at about map 60 to 80. After it the chase is rules, not amounts: Named and Kept items, a second build worth making, deeper floors. Changing build must be cheap enough to do for fun.
- **Each place owns something.** Charts: your gear. **Shores: the hired hand's gear**, so the marsh has a reason of its own. The way down: prizes. Letters: the thing you are hunting. Bosses: their Named items.
- **Go:** inks, quality, lure grades, Rip Glass (a Rip gives its key outright), resistances, critical chance, evasion, block, ward as a second life bar, and every "x% increased". What they stood for comes back as Guard, words, and hits from behind.
- About 60 item lines replace the 244, in three plain kinds: an amount, a word, a rule.
- **Bad luck always moves something you can see**, as now. No timers, streaks or gacha.
- Prove it with careers by bots that also spend: nothing piles up without a use, nothing stops you playing.

## 10. Screens
The drowned bronze look, the typeface, the art, the sound and the bottom menu stay. Skills becomes your six cards, laid out as cards. The hired hand has a tab beside your gear. The first session teaches one thing a map: strike, Guard, walking, a slam, from behind, the hired hand. Every sentence follows `studio/creative/BRAND.md`.
The encyclopaedia (`studio/wiki`) is rebuilt from the new files, goes live in its own folder, and opens from the menu and from any word or item you hold.

## 11. Saves
**CHANGED by Matt, 26 Dec 2026, 16:00: "this is too big a change to waste time and energy working out how to migrate existing characters. Lets make this a forced account reset". So: a new SAVE_GEN, nothing is converted, everyone starts a new character, logins stay. The old records are not deleted or written to, so release-9.0 still opens them. The rest of this section is void.**

No character is reset. Each keeps name, class, level, story, ladder, letters, charts, prizes, salt, embers and Named and Kept items. The tree is refunded. Found items become items of the same kind, rank and name with new lines, and anything that no longer exists is paid out in salt and shown once: "What the tide changed". Old crew and inks count towards hiring.
**Nobody can lose anything, and the way is already built:** every generation of saves (`SAVE_GEN` in engine.js, `studio/front/RESET.md`) has its own drawer in the browser and its own records online, and a newer game never writes to an older one. So 10.0 is a new generation that **converts** the old characters where 5.0 only listed them. Copy, never move, once each, and safe to repeat if it is cut off halfway or done on two devices. No change to the Firestore rules. Test it with old saves of every class, all those in `studio/harbour`, signed in and as a guest.

## 12. How to build it
- The live window is already 7 squares wide, 8 deep. Put the new rules in **one file of plain data and pure functions** (`fight.js`), taken from `studio/board/rules.js`, inside today's shores. Look-ahead, Undo, bots, figures and the saved fight then all come from copying one state, and `fore.js`, most of `snap.js` and `Combat` can go.
- **Keep the WebGL field.** Translate the new events to those `battle.js` already draws. Do not ship the prototype's screen; take its ideas.
- Take the old fight out completely. No switch between the two.
- Not everything needs a new picture: use what exists before making any.
- Faults the encyclopaedia found in the old data (`studio/board/DESIGN.md`) must not come across.

## 13. Stages. Each has a gate; do not start the next until it is passed
**A. One class, the whole way.** The Tallyman and two hired hands in the real game, from the first map to tier 16, with gear, rigs, tree, money, eight monsters and four bosses. Three finished builds. This answers the open question, so spend the most thought here.
**B. The rest.** The other four classes, all foes, bosses, dangers, places, powers, letters and Named items.
**C. The shell.** First session, screens, conversion of saves, strength words, encyclopaedia, sound.
**D. Release.** Full checks, cold players, old saves, live.

| Gate | Pass |
|---|---|
| Habits lose | From tier 5, attack only, guard only and step-and-attack bots each win under 15% of fair maps |
| Thinking wins, not always | A one-turn planner wins 85 to 93% of fair maps, 50 to 70% of Hard ones, and loses life in most |
| Guard and walking matter | Taking either away costs a planner at least 15 points |
| No one-card game | No card is over 25% of plays; no deck of one idea bought early beats the game |
| Builds are different | The three builds of a class share under half their plays; each has a boss that troubles it |
| Growth enriches | A cold player's own count of real choices: 60% or more, **both** fresh and with a finished build |
| Melting | Five tiers up: 2 inputs a kill or fewer, 8 turns a map or fewer |
| Finds matter | A career that takes no finds stops before tier 6; over careers of 150 maps the targets in section 9 are met, and maps at your own strength still cost lives at map 150 |
| Screen is true | The figure on End turn is right in 100% of 2,000 played turns |
| Readable | Cold players at 690x735 can say, in a crowd, who will hit them and for how much |
| Classes | Fair-map wins within 8 points of each other |
| Wants more | After 20 minutes most cold players would start another map at once and can name the find that changed how they play |
If a gate fails, change the design, not the gate, and try again with new players. Bots judge balance; only cold players judge fun. Labels by the person who built it do not count.
**If stage A fails three times, stop and tell Matt.** Do not build four more classes on it.

## 14. Yours to decide
Everything not marked as settled in section 3 or promised in section 11. If you know better than this brief, prove it with a test, do it, and write down why.

Tools behind the figures in section 2: `studio/ten/tools`.
