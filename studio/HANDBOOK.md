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
| **The fight: plan and rules in plain words** | `studio/fight/DESIGN.md` | itself |
| The board: reach, moves, shoves, monsters' turns, where blows land, threat, autopilot | `board.js` | itself |
| Crew, commands, knacks | `crew.js`; tables CREW, KNACKS, KIT in `data.js` | itself |
| Rules of a fight, heroes, drops | `engine.js` | itself |
| Harbour screens (Slipway, sea chart, Letters, Market, Ledger, bench) | `harbour.js`, `harbour.css` | itself |
| Title, salvors, creation, menu, settings, account sheets, Salvor tab | `front.js`, `front.css`, `chron.js` (journal, play time) | itself |
| Accounts and cloud saves | `account.js`, `account_config.js`, `lib/firebase.js` (made by `studio/front/emu/build_lib.sh`) | itself |
| **Town, gear, skills, hand, fight interface** | `ui.js`, `index.html` | **`studio/ui/work/`** (a, b, c, d.js; kit.css, ui.css; index.tpl.html), then `python3 studio/ui/build.py --go` |
| **Battlefield (WebGL2) and animation** | `battle.js` | **`studio/fx/src/`**, then `studio/fx/build.sh go` |
| First session, lessons, Next line | `guide.js`, `guide.css` | itself |
| Sound (synthesised) | `audio.js` | itself |
| Type, wordmark, link preview | `assets/ui/gt-*.woff2`, `logo.webp`, `share.jpg` | `studio/ui/type/`, `studio/art/logo/` |
| Pictures | `assets/`, loaded by `assets.js`; `art.js` is the old vector fallback | made in Blender: `studio/art/` and `studio/kit.py` |

The two bold rows are generated files. Editing them directly loses the change at the next build.
Script order in `index.html` matters: data files, engine, items, board, crew, endgame, art, battle, ui, then the screens.

## Documents
**`studio/creative/BRAND.md` first, before any visual or written change: idea, colour, type, tone, words, one world.** `studio/creative/ROSTER.md` enemies, formations, bosses. `studio/creative/BIBLE.md` world, voice, names. `studio/endgame/DESIGN.md` endgame systems. `ITEMS.md` itemisation. `KNOBS.md` every balance dial and where it is. `studio/ui/KIT.md` interface parts and tokens. `studio/front/MAP.md` screens and stable handles. `studio/front/GUIDE.md` the first session beat by beat. `studio/front/SETUP.md` Firebase and how to look after it. `studio/BRIEF.md` art direction and asset sizes (its machine rules are from the first build).

## Words the player sees
Character (the word salvor is only for story). Class (Wrecklight `pyre`, Steeplejack `storm`, Tallyman `reaver`, Smuggler `stalker`, Wakekeeper `binder`). Breath: mana. Rite: a utility card. Prepare: the drawer on Set out with embers, lures, saved setups and keys. Chart: a map item. Lure: like a scarab. Letters: like divination cards. Kept: the chase uniques. Salt: money. Embers: crafting currency. Soundings: atlas passives. Fathoms: endless depth. Brace: breath kept at end of turn cuts blows by 30, 50 or 65%. Reach, move, strike, shove, red squares, air pocket, crew, knack: see the fight document.

## Tests and looking at it
- `node tests/rules.js items.js board.js tree.js endgame.js endgame_data.js fuzz.js fuzz2.js` (one at a time) must all pass. `python3 tests/play.py` plays through a real browser.
- Balance: `tests/farm.js 120 16` (pay by strategy), `tests/career.js`, `tests/cls.js`, `tests/value.js`, `tests/careful.js`. Hero caches in `/tmp/gt_heroes*.json` must be deleted after any change to rules or items.
- After changing item odds or modifiers: `node items.js ref` rebuilds the appraisal table.
- Everything on one sheet: `python3 studio/audit_sheet.py out.jpg`. Creatures in a row: `python3 studio/art/lineup.py out.jpg id id`.
- Pictures: `python3 studio/look.py out.png 390 844 pyre 0 5 5000,12000` (a fight: class, biome, tier, times in ms). `python3 studio/harbour/shot.py out.png mid 390x844 "acts.tab('gear')@@900" ...` (any screen; saves new, early, mid, late; `!` before a step takes no picture). ALWAYS look at the pictures after an interface change, at 390x844 and 1280x800.
- A fight by touch, a picture after each step: `python3 studio/fight/play.py out.jpg 390x844 pyre 5 0 card:0 card:0 sq:4,3 end`.
- First session: `studio/front/gk/play.py class size follow|wrong|reload|skip`; `gk/sim.js` for its odds.
- Old characters: `python3 tests/migrate.py` (2 minutes, before every release): 42 saves from 1.0, 2.0 and 2.1. `--old DIR` also opens today's saves in an older copy of the game.
- Accounts: `cd studio/front/emu && npm install --legacy-peer-deps`, `npx firebase emulators:start --only auth --project demo-gravetide`, then `node tests/account.mjs`. Tests can never reach the live project.
- Browser flags for headless WebGL: `--no-sandbox --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.

## Rules that must not be broken
- Old saves must keep working. New hero fields get a default in `newHero` and are repaired in `mend()` (a.js). Browser key `gravetide.save.v1`; accounts have their own keys. Never remove or renumber content ids already in saves (items, modifiers, gems, tree stones, charts, letters): add new ones at the end.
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
The plan for 5.0, what Matt asked for and what is already on the branch `next`: `studio/NEXT.md`. Read it before anything else if the job is 5.0.

## Open points (4.0)
Balance, share of maps lost by a careless player / a thinking one, with hands-off fair characters (`tests/value.js` bots `V.spam` and `V.think`, 24 characters a tier):

| tier | lost | turns |
|---|---|---|
| 3 | 15% / 1% | 9 / 9 |
| 8 | 38% / 1% | 13 / 16 |
| 12 | 58% / 2% | 13 / 18 |
| 16 | 66% / 11% | 11 / 18 |

Somebody who only plays the strongest card at the best target, never moving, loses nearly every map from tier 8, except the Binder (13% at tier 8, 31% at tier 12).
In 3.1 the same comparison was 10 / 8 at tier 5 and 35 / 12 at tier 12, so thinking was worth far less. Loot, embers and experience a map are within a tenth of 3.1.
- The thinking player may now be too safe up to tier 12. People play worse than the bot, so wait for what they say before raising it.
- Fights are longer at high tiers for the Tallyman, the Stalker and the storm class (18 to 26 turns at tier 12 to 16, 3.1 had 8 to 10). The fire and binder classes finish in 6 to 13.
- The life warning (`IT.threat`) is exact on about 91% of turns, too high on 7% and too low on 2%, because monsters killed by each other's blows change what follows. The red squares themselves are always exact.
- From the fourth turn of the rising tide the water takes a growing share of life wherever you stand (`IT.tide`). It exists to end stalemates.
- Crew and knacks not yet found show in grey on the Skills screen. Knacks have a level like any other gem.
- Soundings has no Suggest. Ink advice only knows the most general cases.
- Not checked: real phones (speed, heat, thumb reach on the back rows), sound by ear, screen readers on the new board, live Google sign-in, and what the Auto quality setting does with ten sculpted figures on the board at once.

