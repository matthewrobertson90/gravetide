# Gravetide handbook
For whoever works on the game next. Read this and `CHANGELOG.md` first; open the other documents only when the job needs them.

## What it is
A single-player card game with the build depth of Path of Exile and its endgame loop: run charts, roll them for danger and pay, farm a chosen thing, grow a build. Phone first, in a browser. Static files: no build server, no network except Firebase for accounts.
- Play: https://matthewrobertson90.github.io/gravetide/ (GitHub Pages serves the `gh-pages` branch)
- Code: https://github.com/matthewrobertson90/gravetide (`main` and `gh-pages` are kept identical)

## What the owner wants, in his words
- "satisfying build to clear maps and get loot and create builds with deep items and skills"; "gradual but oh so rewarding power creep".
- It must look like "a proper AAA game", not "a simple flash game". Menu objects and game screen must feel production quality.
- "truly unique - not just generic classes and damage types. I dont want them to be alien, but we do want creative ideas that work".
- Quality must be felt: not "spamming their way through the game".
- Clear chase items (like Mageblood) and target farming (like divination cards).
- A new player is pulled in by the first session. Friends who get the link have their own characters.
- Deep, but "more intuitive": complexity arrives one thing at a time. Not "cringe". "A genuinely consistent and high production AAA game quality vibe across every screen, object, asset, voice, text, brand ... nothing in here is piecemeal."
- Since 26 December: "playing a board game where positioning matters"; progress smooth and earned from early to late; smart, fun combinations win big, one card or one trick does not. The game in one sentence: every turn you choose between hitting, holding and moving, and everything you find changes that choice.
- Since 28 December (12.0): fights were too easy and repetitive: "mobs die before they can really get coordinated", "the last guy often flees". Bigger boards, configured monsters that work together, more varied maps, clear intentions of enemies. "I like feeling powerful": change who comes and where they stand before you weaken a combination.
Never add timers, gacha, streak pressure or other dark patterns.

## Start a session
```
git clone https://github.com/matthewrobertson90/gravetide && cd gravetide
bash studio/setup.sh      # links /home/claude/gravetide and /home/claude/studio to this clone; the tools use those paths
```
## Where things are
All scripts share one global scope: a top-level name may be declared only once (`studio/ui/clash.py` looks). Order: `index.html`. Each file says at its top what it does and what it gives to others; `studio/ten/CONTRACT.md` says how they fit.
| Part | File | Edit here |
|---|---|---|
| **Cards, words, monsters, bosses, rules, tree places, hired hands: the numbers and texts** | `fight_data.js` (`T10` is the curve, `CARDS RIGS WORDS FOES BOSS RULES WARDS HIRES OATHS`) | itself |
| **The rules of a fight**: pure functions on plain state | `fight.js` (`FT`). A figure on the screen always comes from here, played on a copy: `FT.ahead look diff danger` | itself |
| **Companies, scenes, rooms of bosses, the climb of life and blows** | `shore10.js` (`COMPANY LANDS ROOMS FORK PAR`, `company scene seat lay`, `life blow`) | itself |
| **Captains' orders, the ground, kegs** | words `ORDERS GROUND PROPS` and figures `T10` (fight_data.js), rules `under pinch closing slick` (fight.js) | itself |
| Items, the tree, strength, what a map pays, blends | `build10.js` (`GEAR`) | itself |
| **Somebody in danger**: who, where, what they give, what became of them | `people.js` (`PEOPLE`), screens `studio/ui/work/folk.js`, drawn by `studio/fx/src/6_soul.js` | itself, then build |
| **Signatures of the classes**: words and figures `SIGS TAKES` (fight_data.js), rules `SIGX`, `FT.sig` (fight.js) | screen `studio/ui/work/sig.js` | itself, then build |
| **Places of the tree that work again**, kept builds, practice, first win with a place | `WORKS` (fight_data.js), `works` (build10.js), `keepBuild practice firstWith` (engine.js), why: `studio/thirteen/BUILDS.md` | screens `studio/ui/work/b.js`, then build |
| Dot's spoken lines | `voice.js`, `assets/voice/dot`, made by `studio/art/audio/dot.py --voice A` | itself |
| One outing: Undo, saving in the middle, spoils, fights from before 12.0 (`Run.widen`) | `run10.js` (`Run`) | itself |
| Charts that ask for something else than a boss | `aims.js`; how it stands, for every screen: `AIMS.look` and `say`; drawn by `studio/fx/src/6_aim.js` | itself, then build |
| Open shores, missions, the sea going back, **the hunt** (`K.hunt`, `OPEN.hunt huntAt huntPick huntUp worth`; how hard he is: `studio/open/hunt.js`, what a shore is worth: `studio/open/worth.js`) | `open.js`, screens `studio/ui/work/hunt.js` and `wide.js` | itself, then build |
| The way down: floors, doors, powers, prizes; below floor 16 the stacked dangers (`DEEPS`), Bell Bronze, `blend`, the deepest floor of each build | `down.js` (numbers in `K`) | itself |
| The ladder, the Next line, the chart that moves you on (`moves moveSay ensure`) | `goal.js` | itself |
| Strength in five words | `might.js` | itself |
| **What Dot says after a fall** (13.0): two hints at most, one on the fight and one on the build, each with a door | `hints.js` (`HINTS`: `FIGHT BUILD`), what she knows of the fight `Run.rec see` (run10.js), kept in `h.tip` | itself; shown by `uTips tipgo` in d.js, b.js, deep.js, then build. `tests/hints13.js` |
| Charts, dangers, lures, letters, Market, Soundings | `endgame_data.js`, `endgame.js` (`EG`) | itself |
| Characters, saves, settling a map | `engine.js` | itself |
| The story | `story.js`, `studio/ui/work/tale.js` | itself, then build |
| First maps: lessons, Dot, what the harbour opens and when | `first.js` (`GUIDE`, `FIRST`), lessons in `EG.FIRST`, the cards for what opens in `tale.js` `U_OPENS` | itself |
| Harbour, letters, Market, sea chart | `harbour.js` | itself |
| Title, characters, accounts | `front.js`, `chron.js`, `account.js`, `account_config.js`, `lib/firebase.js` | itself |
| **Town, Gear, Skills, the fight screen, spoils, ladder, shores, the way down, blending, the encyclopaedia's door** | `ui.js`, `index.html` | **`studio/ui/work/`** (a town, b Gear and Skills, c the fight, sig the class's seal and the hand, d spoils, folk people, ladder, tale, hunt, wide, deep, blend, word), then `python3 studio/ui/build.py --go` |
| **The battlefield** (WebGL2), signs, threads, marks on the ground | `battle.js` | **`studio/fx/src/`** (`6_ten.js` the board, `6_sight.js` what each square costs and how far they reach, `6_ground.js` light and dark on the stones, `6_say.js` everything that flies and where it may lie, `6_din.js` the Din and the Listener (its picture: `studio/art/listener`, six openings of its jaws with a map of how high and how near each point is; look at the strike as a strip of pictures after any change), `6_mob.js` kegs, hatches, pennants, who is caught between, `6_lamp.js` who is lit, `6_hit.js` how blows land, `6_take.js` what you win, `6_soul.js` people and prizes, `6_aim.js` captains and what a map without a boss asks for), then `studio/fx/build.sh go` |
| **How much is made of a reward** (`BEATS`: small, good, fine, great, Kept) | `worth.js`, why: `studio/feel/REWARD.md` | itself |
| **The stage a reward is held up on, and the pack in a fight** (`uPrize uPack`) | `ui.js` | `studio/ui/work/prize.js`, `prize.css`, then build |
| The tree's screen: the ground of each place, crossings, the choice of three, the note for characters from before 15.0 | `tree.js`; where the stones lie: `TREE` in build10.js; `CLASSW CROSS WARDS.way` in fight_data.js; why: `studio/fifteen/` | itself. `python3 tests/tree15.py [folder] [sizes]`, `node tests/tree15.js` |
| Levels and unlocks | `moments.js` | itself |
| **The encyclopaedia** | `wiki/` | **`studio/wiki/`**, then `node studio/wiki/build.js`. Made from the game's own data: run it after any change of numbers |
| The look | `bronze.css`, `skin.css`, `layout.css`; the fight `fight.css`; town `town.css build.css skills.css harbour.css`; the way down `deep.css` | themselves; bronze parts from `studio/art/bronze/` |
| Sound, music, typefaces, title, pictures | `audio.js` with `assets/snd mus`; `studio/type/src`; `studio/art/` (Blender, `pip install bpy`) | sources in `studio/art` |

The rows in bold on the right are generated. Editing the result loses the change at the next build.

## The fight since 12.0
- **Board**: `T10.cols` 9, `T10.rows` 10. Write no other number: `FT.cols(S)`, `S.w.rows`. One free step, before the first card. Eight awake at most (`T10.most`), the rest wait.
- **Company**: one of thirty in `SHORE.COMPANY`. In all about seven at tiers 3 to 5, nine at 7 to 9, eleven from 13 on, those who come later counted. `h.co` keeps the last five met out of the next map.
- **Captain and order**: from tier 3, not on the first six maps. `S.cmds` holds the orders, `FT.under(S, e, k)` asks. Two possible orders for each company, one of six.
- **Second order** (14.1): from tier `T10.act`, `turns_` in fight.js: `cmds[].then` said, a round later `k` with `was`. `act` lies on the pack, from `a` in `COMPANY`.
- **The tree** (15.0): `CLASSW` gives each class three places, `CROSS` a crossing for each two of them. Where the stones lie: `TREE` in build10.js (`STREET` templates, `TURN`, `RV`), screen `tree.js`. Ids are never removed or renumbered; if stones move, raise `h.tv` in `mendHero`, which walks old trees again (`GEAR.rewalk`), and run `tests/tree15.js`.
- **Crossings** (15.0): rules `x_a_b` in `RULES`, each by its own few lines in fight.js (grep the id). `works` asks for cards of both kinds. A card in several working places takes the strongest lift and `WORKS.more` for each other one.
- **Water** (14.1): `seep` levels Poison in and beside the same shallows (`pool shores`), a step out counts twice for Bleed (`shift`).
- **Waves**: `S.waves`. They come up through hatches if there are any in view, shown a turn before. A hatch is drawn as a grate and called Hatch. Held down: `T10.lid`, `T10.lidHit`.
- **Ground** in `S.w.g`: 1 rock, 2 deep water, 3 oil, 4 shallows. Kegs are in `S.foes` with `prop: 1`: use `FT.awake` when you mean monsters.
- **Kinds of ground**: `SHORE.LANDS`, six for charts, `street` for the way down. The chart's number decides (`E.lands`, `landOf` in endgame.js).
- **Reading the board**: `studio/thirteen/READING.md`: what the board says lies on it as things (`assets/prop/gear.webp`, made by `studio/art/ground`). Ground says what happens to you, heads what somebody does, lines who and whom. Every figure on a square is `FT.stand`, every reach `FT.reach`. The eye (V, `DB.fig`): detailed or simple.

**To add a card**: a line in `CARDS` after its class's own (`rung` opens it; never 1 to 4 for a card in `PICKS`), a picture (`studio/art/cards15/README.md`), two lines in `PATCH` and small ones, `NEAR`-style fits come from `WORKS[].ok`, short chips in `sig.js`, a plan in `studio/ten/tools/plans.js` with its note in `studio/wiki/notes.js`, cases in `tests/fifteen_<class>.js`. New state on `S` goes into `copy`, `start` and `fresh`. A text longer than Eel Trap's makes the whole hand fall back to short labels on the Fold.
**To add a company**: a line in `COMPANY` (`n t o o2 C F S L B W d`), its answer in `ANSWERS` in `studio/wiki/companies.js` (the build stops without one), then `tests/companies_rules.js`, `tests/wiki.js` and `studio/twelve/tools/mobs.js` with `V=2` to compare it with the others.
**To add a scene**: ten rows of nine letters in `LANDS[kind].T`; the letters are explained above `LANDS`. The last three rows are the player's, so nobody stands there. There must be a way through from below. What a kind says of itself (`d`) must stay true. Look at it in the browser. A boss's room (`ROOMS`) has nine rows: `tools/rooms.js` checks those.
**To add an order**: a line in `ORDERS` (`n ic d ask`), its figure in `T10`, its rule in `fight.js` where `under(S, e, 'key')` is asked, `HOWTO` and the picture in `studio/wiki/companies.js`, a case in `tests/companies_rules.js`, then give it to companies as `o` or `o2`. One sentence; the screen's figures must have it counted in.

## Documents
`studio/creative/BRAND.md` first, before any visual or written change. `studio/twelve/`: `DESIGN.md` (why companies), `ORDERS.md` (names every part uses), `DECISIONS.md` (what was chosen without asking the owner), `READING.md` (the grammar of the board), `RESEARCH.md` (other games), `BALANCE.md`, `CLASS_BRIEF.md`. Where they differ from the code, the code is right. `studio/eleven/`: `ORDERS.md` (what the owner asked for in 11.0, and the names every part uses), `BALANCE.md` (the figures of 11.0). `studio/ten/`: `BRIEF.md`, `CLEAR.md`, `ENDGAME.md` (what the owner asked for), `DESIGN.md` (why it is as it is), `TABLES.md` (every figure, made by `tools/tables.js`), `CONTRACT.md` (how the parts talk), `BALANCE.md` (what stood out and what was done), `PROGRESS.md`. `studio/creative/BIBLE.md` world and names. `studio/descent/STORY.md`. `studio/front/RESET.md` the resets. Folders `fight balance feel open endgame` under `studio` are about games before 10.0.

## Words the player sees
Character (the word salvor is only for story). Class (Wrecklight `pyre`, Steeplejack `storm`, Tallyman `reaver`, Smuggler `stalker`, Wakekeeper `binder`). Breath: mana. Rite: a utility card. Prepare: the drawer on Set out with embers, lures, saved setups and keys. Chart: a map item. Company: those who fight together. Captain: who leads them. Order: what he has told them. Purse: his salt. Hatch: where more of them come up. Kind of ground: what a chart lies on. Open shore: a lasting place to roam. Landing: a lantern there that heals and that you can travel to; below, every third floor, where the rope hangs. Strength: your number on the scale of the tiers. The way down: the drowned street. Keeper: the boss who holds a landing. Power: what bends a rule for one run. Prize: what comes up by the rope. Trip: from setting out to coming home. Rope: a life. Lure: like a scarab. Letters: like divination cards. Kept: the chase uniques. Salt: money. Embers: crafting currency. Soundings: atlas passives. Brace: breath kept at end of turn cuts blows by 30, 50 or 65%. Footing: how many different ways a captain, rival or boss must be shaken before he goes down (never: trouble, off his feet). The Din: how loud you have been; the Listener: who comes up when it is full. Burn, Poison and Bleed on you have no name together. Hold your square: a whole turn without moving. Reach, move, strike, shove, red squares, air pocket, crew, knack: see the fight document.

## Tests and looking at it
- Everything before a release: `python3 studio/release.py` (about 20 minutes; `--fast` leaves out the gates). A test that fails prints SEED: run it again with `SEED=number` before you call it rare.
- One at a time: `node studio/ten/tools/smoke.js` (every card, rig, line, Named item and all blends), `tests/ten.js` (careers and saves), `sea open aims down mission wiki fixes .js`, `tests/town.py` (the town and every badge), `tests/book.py`, `tests/session.py [classes] [maps]` (first maps through the real screen), `tests/account.mjs` (needs the emulator in `studio/front/emu`; can never reach the live project).
- **Figures on the screen against what happened**: `python3 studio/ten/tools/field.py true 200`. Pictures of the fight: `field.py shots fold,phone,tablet,wide crowd,eight,opt`. A finger: `field.py touch`.
- Balance: `tools/classes.js` (all fifteen plans side by side; `G=fair,noguard,hard2,hard3,guardfirst,bash`, `TS=` tiers, `E=` tries a change), `career.js` (careers by outing), `late.js` (maps and descents, how often a find changes the build), `piece.js` (one stone with and without), `pieces.js`, `tricks.js`, `gates.js`. Bots judge balance, never fun.
- **Twelve's own**: `tests/companies_rules.js [maps]` (each rule by hand, then maps at random), `tests/widen.js` (fights of 11.3 taken up and played out; slow), `python3 studio/ten/tools/field.py ground` (the figure on each square against what happens), `tests/companies.py [folder] [sizes]` (all of it on the screen). `studio/twelve/tools/`: `mobs.js` (ordinary fights), `kit.js` (fifteen plans in two versions of the game), `bosses.js`, `rooms.js`, `down.js`, `old113.js` (makes the sample for widen.js), `quiz.py` (pictures for a reading test). `companies.py`, `field.py ground`, `places.py` and `town10.py` are not in `release.py`: run them by hand.
- **The board's words**: `GP=8212 python3 tests/crowd.py [sizes] [folder]` (nothing written on the board lies on anything else, measured in every picture). By hand, not in `release.py`. About two minutes a size.
- **13.0**: `node tests/words13.js` (what the texts say about footing, the Din and Burn, Poison and Bleed on you, against the rules).
- **13.0, the last screens**: `node tests/polish13.js` (what a blow is made of, the way out of the Listener, what a find takes away, prizes that repeat nothing), `GP=8214 python3 tests/polish13.py [sizes] [folder]` (squares under tall figures, plates for helpers, short sheets, names under the board, Dot's box). By hand.
- **13.0, play**: `node tests/swallow.js [maps]` (whom the Listener is said to take and which bells a card rings, against what happens), `node tests/trycard.js` (a new card taken along for one map), `python3 tests/goback.py [folder]` (Back with the page's real history; `tests/back.py` is about getting behind a boss), `studio/thirteen/tools/maw.js` (is it better to stay in its mouth).
- **15.0**: `node tests/fifteen_<class>.js` (new cards, crossings, doors by hand and in whole fights), `node tests/tree15.js` (old trees walked again), `tests/tree15.py [folder] [sizes]` (the tree on six screens).
- **14.1**: `node tests/water.js` (water, the second order, how a fall stood), `tests/fell.py [folder]` (the page after a fall on seven sizes, and its button). `companies.py` has `plate second seep`.
- **12.1**: `tests/goals.py [folder] [sizes]` (the winch, the wreck, the runner and the captain: what the screen says against what the rules do). By hand, not in `release.py`.
- **Eleven's own**: `tests/taps.py [fold,phone,...]` (every tap answers), `tests/thunder.py` (the Steeplejack's seal), `tests/back.py [folder for pictures]` (how to get behind a boss, shown step by step), `tests/take.py [folder] [sizes]` (chests, what flies into the pack, the slim line, what is held up), `studio/fourteen/tools/fanfare.py` (seconds and taps that finding things costs), `tests/prize.py` (the stage on every screen, the pack, the end of a map, the opening), `tests/shores.py [folder]` (the sea going back, a shore and the hunt under Set out), `tests/hunt.js` (its rules), `python3 tests/shorewords.py [folder] [sizes]` (14.0: every word about the hunt against the rules: who, where, how hard, how many figures, what a place draws off, that nobody is led; by hand, builds `battle.js` first), `studio/open/worth.js [n] [turns] [tiers]` (what a shore is worth against charts), `tests/folk.py PORT fold` (one rescued, one lost, a prize won), `tests/people.js loot.js lessons.js`, `studio/ten/tools/opens.js` (what opens after each map). `studio/eleven/tools/`: `turns.js bosses.js climb.js runaway.js strip.py` (a blow as a strip of pictures). `GP=PORT` gives field.py and session.py a port of their own. The harness lists its own files (`studio/ten/tools/town.py`, `field.html`): a new part goes in there too.
- **Cold players**: `node studio/ten/tools/mkcold.js out.json plan tier`, `python3 studio/ten/tools/seat.py serve PORT out.json 690x735` ("-" for a new player), then `seat.py PORT tap X Y , wait 800`. They read nothing and look only at the picture.
- ALWAYS look at pictures after a change to a screen: 690x735 (his Fold, open), 690x600 (the same with the browser's bars), 390x844, 820x1180, 1280x720, 844x390.
- In node `globalThis.X` exists for every module, in a browser not for a `const`.
- Browser flags for headless WebGL: `--no-sandbox --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.

## Rules that must not be broken
- In the drawing of the field a thing has no body (`v.B`): whatever goes into the list that is drawn is a `thing`, or it stops every picture. A picture that throws leaves the board black: play a map with a prize and a person in it before every release (`tests/folk.py`).
- Figures on the screen are true. Nothing is rolled after the deal. No free way out of a fight. A card or a look ahead never changes the real save (`FT.copy`, `aim` is plain data).
- Saves: `SAVE_GEN` in engine.js. Within a generation saves only gain fields: a default in `newHero`, a repair in `mendHero` (and `GEAR.mendItem`, `EG.mend`, `OPEN.mend`, `DOWN.mend`). Never remove or renumber ids. How to reset: `studio/front/RESET.md`.
- Firestore rules: `studio/front/firestore.rules` is the master copy; a change must also be pasted into the Firebase console, or saving breaks.
- An option shows itself, never which one is best.
- Text that quotes a number reads it from the data. Names typed by players are escaped. No pictures of, or names from, other games.

## Release
1. Add an entry to `CHANGELOG.md`. Update this file if anything here is no longer true.
2. `python3 studio/release.py` (builds, tests, raises the `?v=` numbers).
3. Keep the version that is live as its own branch (`release-X.Y`) first. `git add -A && git commit -m "Gravetide X.Y: ..."`, then `git push origin main && git push origin main:gh-pages`.
4. Play a map on the live link. Pages takes a minute or two; players' browsers may keep an old copy for about ten minutes.
There is also a copy inside Claude (artifact `ae4db0ac-9690-4162-96c2-0521b22f9f65`, private to the owner, at most 512 files). Update it only when asked: publish the changed files over it.

## Notes for the machine
Usually 2 cores and 8 GB. No more than 4 Blender jobs at once, or the machine runs out of memory and restarts; `kit.py` enforces it. Commands are limited to about ten minutes. Blender needs `pip install bpy`.

## Next
`studio/NEXT.md`.
