# The reset of characters (5.0), and how to do the next one

The owner, 25 Dec 2026: "lets reset player characters this time - theres no point in migrating. Just make sure existing users dont experience glitches from their characters now all of a sudden being reset."

## What a player sees
- The first time they come to the title: one sheet, "Gravetide has been rebuilt", who they had (name, level, deepest place), four lines on what is new, one button, Make a new character. It waits for that button. Reloaded before the button: it is still there. After the button: never again, on any device of that account.
- Settings, Old characters (also a link under Characters): the list, to look at. Nobody on it can be played.
- Sound, music, speed, graphics, vibration and the sign-in are as they left them. Lessons already learned are forgotten, because the game they taught is gone.
- An old save code pasted in says why it cannot be loaded and adds the names to the list.

## How it works
**One number: `SAVE_GEN` in engine.js.** `newHero` stamps it on every character (`h.gen`). `mend()` keeps only characters with today's number; any other becomes one line in `DB.old`.

| Where | 4.0 and before | 5.0 |
|---|---|---|
| Guest drawer in the browser | `gravetide.save.v1` | `gravetide.save.v5` |
| Account drawers | `gravetide.save.v1.u.UID`, `.m.`, `.lost.` | the same names with `v5` |
| Record of a character online | `users/UID/salvors/HID`, `sum.v` 21 | a new HID, `sum.v` 50 (`SAVE_GEN * 10`) |
| Copy inside Claude | `data/users/ID/gravetide` | `data/users/ID/gravetide5` |

- **5.0 never writes to anything old.** The raw old saves stay on the device and in the account, letter for letter. That is the safety copy, and it is why no old tab can do harm: it writes to its own drawer and its own records, which 5.0 only reads.
- **A 4.0 page meeting a 5.0 record** sees a `sum.v` above its own 21, leaves it alone and says "A newer version of the game saved some of your characters. Reload this page to get it." That check was already in 4.0.
- **No change to the Firestore rules.** Same fields, same sizes. `DB.old` and `DB.told` are ordinary settings, so they follow the account inside the `settings` text. Old records do not count towards the eight places. Deleting the account deletes old and new.
- The first look: no `v5` drawer, so `uDrawer()` calls `uPast()`, which reads the newest older drawer for settings and names.
- Signing in: only this generation's guests are offered to an account. Old ones stay where they are. Their names go along when the guest's new character does, or when the account is new.
- Shown once: `DB.told` (the generation last explained) and `gravetide.told` on the device (ids already shown), so a 4.0 tab that writes old settings back does not bring the sheet back.

`DB.old` holds `{ hid, n name, c class, l level, t highest tier, d deepest Fathom, g beat the Gravetide, m maps, w last played }`, at most 40.

## Two tabs
`save()` looks at the drawer before writing (`uJoin`). New, newer or deleted characters from another tab are taken in first. The character in play in this tab wins over its copy in another.

## mend()
Still the place for new fields: give them a default in `newHero`, and mend fills them in. Unknown skills, items, uniques, charts, supports and tree stones are dropped without a word. The test damages saves at random and opens every screen; if it reports something after your change, repair it in `mend()` or `EG.mend`.
Found on the way: until 5.0, mend cut every character's `at` (when it last changed) down to 1e12 at each load, so "the newer wins" between two devices was often wrong. Fixed.

## The next reset
1. Raise `SAVE_GEN` by one.
2. In front.js rewrite `NEWS` and the words of the sheet.
3. Run the tests below. Nothing else changes: drawers, records and the list follow the number.

A smaller change that must keep an old page from loading new characters: use a `V` between the tens in account.js (51, 52), and keep `(d.sum.v || 0) < SAVE_GEN * 10` as the line for old ones.

## Tests
- `python3 tests/migrate.py --old DIR` (10 minutes on a busy machine): 50 old saves, damaged ones, the whole way with a reload at every step, two tabs, a 4.0 tab beside it, the next reset, today's saves damaged at random (`FUZZ=200` for more).
- `node tests/account.mjs reset` with `OLD=DIR` and the Auth emulator: accounts.
- A 4.0 copy: for every file outside assets, studio and tests, `git show <4.0 commit>:FILE > DIR/FILE`, and link assets.
- The picture tools (`studio/look.py`, `harbour/shot.py`, `fight/play.py`, `tour.py`, `ui/shot.py`) stamp their old sample characters with `gen: 5` when they load them. A tool that writes `gravetide.save.v1` will meet the sheet.
