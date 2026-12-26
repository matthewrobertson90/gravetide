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
Never add timers, gacha, streak pressure or other dark patterns.

## Start a session
```
git clone https://github.com/matthewrobertson90/gravetide && cd gravetide
bash studio/setup.sh      # links /home/claude/gravetide and /home/claude/studio to this clone; the tools use those paths
```
## Where things are
| Part | File | Edit here |
|---|---|---|
| Content and base numbers | `data.js` | itself |
| Monsters, formations, bosses (rules and numbers explained in `studio/creative/ROSTER.md`) | `data.js` MON, FORMS, BOSSES; `items_data.js` INTENT; `items.js` | itself |
| Items: modifiers, inks, marks, difficulty curve, monster intents | `items_data.js`, `items.js` | itself |
| Passive tree | `tree_data.js` (data), `tree.js` (screen) | itself |
| Endgame: charts, lures, letters, Kept, rivals, Soundings | `endgame_data.js`, `endgame.js` | itself |
| **The fight: rules in plain words** | `studio/fight/DECISION5.md` (why the shore), `studio/fight/WORLD.md` (its rules), `studio/fight/DESIGN.md` (4.0: squares, blows, crew) | itself |
| The shore: packs, waking, the window, the tide, chests, the boss's seat | `world.js` | itself |
| **Open shores: the places, crowds, calling, the burial party, the bell, landings, falling, missions** | `open.js` (numbers in `K`, places drawn as text in `PLACES`, missions in `MISSIONS`); why in `studio/open/DESIGN.md`; checks in `tests/open.js` | itself |
| Their screens: the walk, the plan, in and out of town with a fight frozen, missions | `studio/ui/work/wide.js` (joined last), `open.css` (linked last); the choice under Set out is `shore()` in `harbour.js` | themselves, then build |
| **Strength: one number for you and everything you can go to, the five words, why you fell** | `might.js` (fitted by `studio/balance/might.js`, `mightx.js`, `mightfit.py`); the honest Damage figure is `HONEST` in `engine.js`: `power().dmg` is what is shown, `power().raw` what choices between things use | itself |
| **The ladder, the next goal, the plan, the sea going back** | `studio/ui/work/ladder.js`, `further.css`; the rungs are `OPEN.rungs` (open.js) and the floors `down.js` adds | themselves, then build |
| **The way down: floors, doors, powers, keepers, the rope, prizes and their use** | `down.js` (numbers in `K`, powers in `POW`, prizes in `PRIZES`); why in `studio/descent/DESIGN.md`; checks in `tests/down.js`; how deep bots get: `studio/descent/tools/floors.js` | itself |
| Its screens | `studio/ui/work/deep.js`, `deep.css`; pictures from `studio/art/down/`, its sound from `studio/art/audio/down.py` | themselves, then build |
| **The story: Dot's cards, what you know so far** | `story.js`, `studio/ui/work/tale.js`; every word and why: `studio/descent/STORY.md`. A line for each place is `LINES` in `open.js`, for each floor `FLOORS` in `down.js` | themselves |
| A fight written down exactly as it stands, and taken up again | `snap.js` (`SNAP.of`, `back`, `show`), kept in `h.pending.snap` by `pend()`; checks in `tests/snap.js` | itself |
| What a map asks of you other than its boss: Strip the wreck, The runner, Hold the winch | `aims.js` (numbers in `K`), marked `map.aim` elsewhere; checks in `tests/aims.js` | itself |
| Ground and what it does | `ground.js` | itself |
| The five classes' own rules, buttons and bot | `cls_pyre.js`, `cls_storm.js`, `cls_reaver.js`, `cls_stalker.js`, `cls_binder.js` | itself |
| What a turn or a card will do, before you press | `fore.js` | itself |
| The board: reach, moves, shoves, monsters' turns, where blows land, threat, autopilot | `board.js` | itself |
| **Feel: the order and weight of what happens in a fight** | `studio/fx/src/6_feel.js` (timings in `FEEL`), `HOLD` in `engine.js`, `fight.css`, the feel part of `studio/ui/work/c.js`; why in `studio/feel/DESIGN.md` | themselves, then build |
| **Clear at a glance: camera, notes, signs, ways out, breath, Second Wind** | `studio/ui/work/clear.js`, end of `fight.css`; rules in `studio/feel/CLEAR.md` | themselves, then build |
| Skills screen; Fold and small tablet layouts | `studio/ui/work/b.js` and `skills.css`; `layout.css` (both linked last) | themselves |
| Moments: a level, what opened, the ascendancy | `moments.js`, `moments.css`; what a level opens is `opensAt()` in `engine.js` | itself |
| Feedback on gear, gems and the tree | `build.css`, `studio/ui/work/a.js`, `b.js`, `tree.js` | themselves |
| Who may use the Auto button | `autoTier`, `autoOk` in `engine.js` (best tier won is kept in `h.done[id]`) | itself |
| Crew, commands, knacks | `crew.js`; tables CREW, KNACKS, KIT in `data.js` | itself |
| Rules of a fight, heroes, drops | `engine.js` | itself |
| Harbour screens (Slipway, sea chart, Letters, Market, Ledger, bench) | `harbour.js`, `harbour.css` | itself |
| Title, salvors, creation, menu, settings, account sheets, Salvor tab | `front.js`, `front.css`, `chron.js` (journal, play time) | itself |
| Accounts and cloud saves | `account.js`, `account_config.js`, `lib/firebase.js` (made by `studio/front/emu/build_lib.sh`) | itself |
| **Town, gear, skills, hand, fight interface** | `ui.js`, `index.html` | **`studio/ui/work/`** (a, b, c, clear, d, wide.js; kit.css, ui.css; index.tpl.html), then `python3 studio/ui/build.py --go` |
| **Battlefield (WebGL2) and animation** | `battle.js` | **`studio/fx/src/`**, then `studio/fx/build.sh go` |
| First session, lessons, Next line | `guide.js`, `guide.css` | itself |
| **The look since 5.2** | `bronze.css`, linked last; layouts and the rest in `skin.css` before it | themselves; the bronze parts (`assets/ui/bronze`) come from `studio/art/bronze/` |
| Sound and score (files, no synthesiser) | `audio.js`, `assets/snd`, `assets/mus` | itself; sounds are made by `studio/art/audio/` (`SOURCES.md`), the score is in `studio/art/key/MUSIC.md` |
| Typefaces | `assets/ui/bronze-*.woff2`, `text-*.woff2` | `studio/type/src` (`sh build.sh`) |
| Title picture, sea chart, icon | `assets/bio/title_*`, `sea_*`, `assets/harbour/seachart.webp`, `sound.webp` | `studio/art/key/` (title, chart, parts) |
| Pictures | `assets/`, loaded by `assets.js`; `art.js` is the old vector fallback | made in Blender: `studio/art/`, `studio/kit.py`, and the render pass `studio/aaa.py` (since 5.1) |

The two bold rows are generated files. Editing them directly loses the change at the next build.
Script order in `index.html` matters: data files, engine, items, board, crew, ground, world, the classes, endgame, art, battle, ui, then the screens: see the file itself. All of them share one global scope, so a top-level name may be declared only once.

## Documents
**`studio/creative/BRAND.md` first, before any visual or written change: idea, colour, type, tone, words, one world.** `studio/creative/ROSTER.md` enemies, formations, bosses. `studio/creative/BIBLE.md` world, voice, names. `studio/endgame/DESIGN.md` endgame systems. `ITEMS.md` itemisation. `KNOBS.md` every balance dial and where it is. `studio/ui/KIT.md` interface parts and tokens. `studio/front/MAP.md` screens and stable handles. `studio/front/GUIDE.md` the first session beat by beat. `studio/front/SETUP.md` Firebase and how to look after it. `studio/BRIEF.md` art direction and asset sizes (its machine rules are from the first build).

## Words the player sees
Character (the word salvor is only for story). Class (Wrecklight `pyre`, Steeplejack `storm`, Tallyman `reaver`, Smuggler `stalker`, Wakekeeper `binder`). Breath: mana. Rite: a utility card. Prepare: the drawer on Set out with embers, lures, saved setups and keys. Chart: a map item. Open shore: a lasting place to roam. Landing: a lantern there that heals and that you can travel to; below, every third floor, where the rope hangs. Strength: your number on the scale of the tiers. The way down: the drowned street. Keeper: the boss who holds a landing. Power: what bends a rule for one run. Prize: what comes up by the rope. Trip: from setting out to coming home. Rope: a life. Lure: like a scarab. Letters: like divination cards. Kept: the chase uniques. Salt: money. Embers: crafting currency. Soundings: atlas passives. Brace: breath kept at end of turn cuts blows by 30, 50 or 65%. Reach, move, strike, shove, red squares, air pocket, crew, knack: see the fight document.

## Tests and looking at it
- `node tests/rules.js items.js board.js world.js open.js aims.js down.js snap.js clear.js shore.js storm.js cls_pyre.js cls_stalker.js binder.js tree.js endgame.js endgame_data.js fuzz.js fuzz2.js` (one at a time) must all pass.
- Open shore against plain maps, class by class: `node studio/open/compare.js 5,10 3` (`P=ribs`, `K=pyre`, `CALL=0`, `BRAVE=1`). Pictures of it: `python3 studio/open/shot.py out.jpg 690x735 pyre 5 go walk end`. In the text lab: `shore`, `plan`, `to A`, `call`, `mission weir`, `aimgo strip`.
- To add an open shore: draw it in `PLACES` (loops, no dead ends: `tests/open.js` checks that no single square cuts it in two), give it a biome, spots, three landings, a boss, `from`, and one event of its own. Everything else follows. Props: `studio/art/props/places.py "names" final`.
- **A seat at the real game for somebody who only looks and taps** (cold players): `python3 studio/descent/tools/seat.py serve 9001 save.json` in the background, then `seat.py 9001 tap 345 600 , wait 800`; the picture is `/tmp/seat_9001.jpg`. Characters for them: `node studio/descent/tools/mkcold.js /tmp/cold`. What they were asked and said: `studio/descent/cold/`.
- Pictures of the way down: `bash studio/descent/tools/shot.sh out.jpg 690x735 pyre "js:acts.down()"`.
- Playing it as text, turn by turn, with no screen: `node studio/lab/lab.js 7011`, then `curl -s localhost:7011 --data-binary 'help'`. Give every player his own port and folder. This is how the class experts work.
- Difficulty by tier and class, careless and thinking: `node studio/balance/tune.js 5,8,12,16 12 1 1` (tiers, maps a class, times life, times blows; `K=pyre` for one class).
- `python3 tests/play.py` plays through a real browser. `python3 tests/clear_ui.py` tries the fight's controls at four sizes (six minutes), `node tests/ways.js` whether the ways out keep their word, `python3 studio/ui/fit.py` whether every town screen fits.
- The tests in node do not see everything: there `globalThis.X` exists for every module, in a browser it does not for a `const`.
- Balance: `tests/farm.js 120 16` (pay by strategy), `tests/career.js`, `tests/cls.js`, `tests/value.js`, `tests/careful.js`. Hero caches in `/tmp/gt_heroes*.json` must be deleted after any change to rules or items.
- After changing item odds or modifiers: `node items.js ref` rebuilds the appraisal table.
- Everything on one sheet: `python3 studio/audit_sheet.py out.jpg`. Creatures in a row: `python3 studio/art/lineup.py out.jpg id id`.
- Pictures: `python3 studio/look.py out.png 390 844 pyre 0 5 5000,12000` (a fight: class, biome, tier, times in ms). `python3 studio/harbour/shot.py out.png mid 390x844 "acts.tab('gear')@@900" ...` (any screen; saves new, early, mid, late; `!` before a step takes no picture). ALWAYS look at the pictures after an interface change, at 390x844 and 1280x800.
- **A fight filmed on its own clock**, a frame every so many ms of game time: `python3 studio/feel/film.py out.jpg 390x844 pyre 5 0 120x24 "cmd:Walk on" card:0 card:0 +end`. For anything about order, speed or what covers what.
- A fight by touch, a picture after each step: `python3 studio/fight/play.py out.jpg 390x844 pyre 5 0 card:0 card:0 sq:4,3 end`.
- First session: `studio/front/gk/play.py class size follow|wrong|reload|skip`; `gk/sim.js` for its odds.
- Old characters (the reset, `studio/front/RESET.md`): `python3 tests/migrate.py` (5 to 10 minutes, before every release). `--old DIR` also runs a copy of 4.0 beside today's page.
- Accounts: `cd studio/front/emu && npm install --legacy-peer-deps`, `npx firebase emulators:start --only auth --project demo-gravetide`, then `node tests/account.mjs`. Tests can never reach the live project.
- Browser flags for headless WebGL: `--no-sandbox --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.

## Rules that must not be broken
- Characters carry the generation they were made in (`SAVE_GEN` in engine.js, 5 since 5.0). Those of an earlier one are only remembered, never loaded: `studio/front/RESET.md`. Within a generation saves must keep working. New hero fields get a default in `newHero` and are repaired in `mend()` (a.js). Browser key `gravetide.save.v5`; accounts have their own keys. Never remove or renumber content ids already in saves (items, modifiers, gems, tree stones, charts, letters): add new ones at the end.
- Firestore rules: `studio/front/firestore.rules` is the master copy. A change must also be pasted into the Firebase console, or saving breaks. The rules list the exact fields a save may have.
- `h.gd.v` stays 1 for good: a page still running 2.1 throws the guide's state away on any other number, and with it the map being played. Use `h.gd.w`.
- A guest character leaves the browser's guest drawer only after it has reached the account (`moved()` in account.js).
- Text that quotes a number must read it from the data.
- Names typed by players are escaped everywhere.
- No pictures of, or names from, other games.

## Release
1. Add an entry to `CHANGELOG.md`. Update this file if anything here is no longer true.
2. `python3 studio/release.py` (builds, tests, raises the `?v=` numbers).
3. `git add -A && git commit -m "Gravetide X.Y: ..."`, then `git push origin main && git push origin main:gh-pages`.
4. Pages takes a minute or two; players' browsers may keep an old copy for about ten minutes.
There is also a copy inside Claude (artifact `ae4db0ac-9690-4162-96c2-0521b22f9f65`, private to the owner, at most 512 files). Update it only when asked: publish the changed files over it.

## Notes for the machine
Usually 2 cores and 8 GB. No more than 4 Blender jobs at once, or the machine runs out of memory and restarts; `kit.py` enforces it. Commands are limited to about ten minutes. Blender needs `pip install bpy`.

## Next
`studio/NEXT.md`: what is open after 5.0 and 5.1 and what the owner asked for in his own words.

Balance numbers, known faults and the next jobs are in `studio/NEXT.md`.
- `node studio/balance/tough.js 5,8,12,16 16 1` (life x1 or .5, `spam` for the careless bot): losses and how low life gets. `node studio/balance/dps.js 9,13,16 8`: true damage a turn beside the sheet's. `node tests/graze.js`: the figure shown is right and something can always be done.
