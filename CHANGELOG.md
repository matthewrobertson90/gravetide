# Changelog
Newest first. Every session that changes the game adds an entry here before it releases: what changed for the player, anything a later session must know, and what is still open.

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
