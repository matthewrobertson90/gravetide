# Changelog
Newest first. Every session that changes the game adds an entry here before it releases: what changed for the player, anything a later session must know, and what is still open.

## 4.0.2 (25 Dec 2026)
- New players could get stuck in their first map. A lit square, or a crew member, that stood behind another figure could not be tapped: the figure in front took the tap. The square under the finger is now asked first (`pickAt` in `studio/fx/src/6_board.js`), and Dot's ring round a crew member sits on their square.

## 4.0.1 (24 Dec 2026)
- A new Smuggler could get stuck in the first fight: an aim that hits nobody now snaps to the nearest one that hits somebody, for every card.

## 4.0 (24 Dec 2026): on the board
Why: the owner said it "feels like just spamming cards kills enemies" while the grid went unused, that he wanted combos that reward you and a build that "comes online", and that it should feel more like Duelyst. Plan and rules: `studio/fight/DESIGN.md`.
- **You stand on the board.** Six by six squares. One free move a turn, one free strike at something next to you, a shove for 1 breath. Moves can be taken back.
- **Red squares.** Every monster shows where its blow will land. Step off and it misses. Whoever stands there is hit, monsters too. Every kind of monster has its own shape, and so does every boss move.
- **Cards have a reach**, and some push. Air pockets give breath. Once a turn a card can be swapped.
- **Crew**: ten people you put on the board and command, or leave to act by themselves. Three places (level 1, 6, 14). The Wakekeeper's dead now stand on the board too.
- **Knacks**: sixteen rules that go off by themselves and set each other off. Five places (level 3, 8, 15, 24, 34). Second Wind fills from combos as well as kills.
- The Skills screen shows every crew member and knack, found or not, and what each does.
- **The same skill twice in a row hits 25% weaker each time** (`REPEAT`), until you do anything else: another card, a strike, a shove, an order.
- Kill skulls are now certain kills. Bosses are a little smaller and stand on their own squares.
- Stay over one wave too long and the tide comes in: monsters hit harder, then the water hurts you too.
- Bosses' side effects (hush, levy, rot, drain) only work if the blow lands on you.
- Toughness reads lower than in 3.1 (up to a third for heavy armour), because blows are bigger and can be stepped away from.
- Fewer, tougher monsters. Loot and experience for a whole map are about what they were. Bracing is 30, 50 and 65%.
- New first session, help pages and figures: five characters, ten crew, three raised dead, all seen from behind.
- Characters from before 4.0 are given the crew and knacks their level has earned (`IT.migrate`).
A later session must know: `board.js` (where everybody stands, blows, monsters' turns, threat) and `crew.js` (crew, knacks, commands) are new and load after `items.js`. `BOARD.squares()` is the only place that says where a blow lands. `CREWB.fire()` is the only way a knack goes off. Crew and knack ids live in `h.gems`, `h.skills.crew` and `h.skills.kn`; never rename them. `C.grid` holds -1 for you and -10 and below for your own.

## 3.1 (24 Dec 2026): the new bosses in their own bodies
- The Town Council, the Dredger, the Mill Wheel, Isolde Without Shore and the Furnace Below: final art, movement, special effects and voices.

## 3.0 (24 Dec 2026): one world
Why: a friend loved the fights and cards but found "lots of other stuff going on that felt complex". The owner agreed, and asked for a proper brand, less cringe, one consistent look and far more enemies.
- **One new thing a map.** The harbour opens over ten maps, one part at a time (`studio/front/GUIDE.md`). Dot, who runs the winch, explains it plainly.
- **Simpler screens, same depth.** Set out is a place, its danger and one button; charts, embers and lures are under Prepare. Gear, Skills and item sheets keep their detail behind More and Details, which remember how you left them. New passive tree, Character, Letters, Market and Collection screens.
- **Our own brand** (`studio/creative/BRAND.md`): the tideline. Gravetide Display (drawn for the game) and Gravetide Text, a carved wordmark and icon, new key art, slate panels, one red button, the line that rises when you set out and drains when you come home, a four-note motif.
- **One world.** Battlefields regraded with wet, mirroring ground; monsters have reflections; rooms, portraits and charts share one light. Dot is sculpted like everyone else.
- **Every line of text rewritten.** Plain instructions; the stories of Hob Lantry, Ansa Crewe and Mr Pellow told in order along the chart.
- **12 new enemies, 16 formations, 3 new bosses**, and two gate guardians with bodies of their own (`studio/creative/ROSTER.md`).
- Old characters carry over whole. Guests' characters move into an account when they sign in.
A later session must know: `--p1..--p3` are backgrounds, not colours. `studio/ui/type/logo.py` makes only the flat marks; the rendered wordmark and icons come from `studio/art/logo/`. `h.ui` and `h.hb.pr` hold which drawers are open; `h.gd` is version 2. `studio/out/` is scratch and not kept.

## 2.1 (24 Dec 2026): accounts, menus, first session
- Title screen, eight named save slots, character creation, one menu everywhere, settings in one place.
- Accounts through Firebase (Google, or email with password). Each person has their own salvors on any device. Playing as a guest still works, and a guest's salvors can be brought into an account.
- The Hero tab is now Salvor: Overview, Progress (goals, chart ladder, collections, records, journal), Numbers, Trade.
- A taught first session: the voice on the rope. Starts in a fight, opens the menus one at a time, and leaves a "Next" line that carries on after the lessons.
- The workshop (`studio/`) moved into this repository.

## 2.0 (24 Dec 2026): endgame overhaul
- Charts you roll and bait, a 109-point sea chart, 43 letter sets, 9 Kept, 6 rivals, the Harbourmaster.
- 182 modifiers in 8 tiers, 26 inks in 4 grades, appraisals, bench, tinctures, 57 uniques with their own art. An 800-node tree.
- Brace: breath kept at the end of a turn softens blows. Every menu rebuilt as a place.
- Balanced by a team of six. Results and open points are in `studio/HANDBOOK.md`.

## 1.0 (23 Dec 2026)
- First playable version: 5 trades, skills, supports, tree, 16 tiers, WebGL battlefield.
