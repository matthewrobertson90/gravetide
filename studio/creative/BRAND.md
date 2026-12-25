# GRAVETIDE brand and tone (v5, 25 Dec 2026, game 5.1). This outranks BIBLE.md, KIT.md and BRIEF.md where they differ.

## Why the look changed in 5.1
The owner: the board and the monsters "have awesome design and feel", but the rest was "a good game trapped in a basic border". A first answer with bronze, rope and parchment was turned down: "it looks like it was made in the 90s. The font, the borders, the textures, it's a bit word art." The measure he set is the interface of a modern AAA game. So: **light, scale, depth and air do the work.** No textures on chrome, no bevels, no ornate borders, no outlined or gradient lettering, no painted buttons.

## Why the words changed (3.0, still true)
Paari, first ten minutes: loved the spatial combat and the cards; "lots of other stuff going on that felt complex". The owner: scattered, complex from the get go, needs its own type and brand, less cringe. Diagnosis:
1. **Everything had a costume.** Every ordinary thing had a sea-word (salvor, trade, slipway, case, cradle, hooks, slate). Twenty new nouns is not a world, it is homework.
2. **Every instruction had a quip.** "It wanted 47. It got 16. That is what breath is for." One is charming. Thirty is a voice doing a voice.
3. **Everything opened at once.** Eight systems taught between maps 2 and 3.
4. **The look was borrowed.** Blackletter, wood planks with nails, gold filigree, green fog. It could be any dark fantasy game.

## The idea: ONE LANTERN, DEEP WATER
The player is one small warm light on a very large, very dark sea. Every screen is that picture again.
- **The title** says it: GRAVE stands over the water, its reflection reads TIDE, and one figure with a lantern stands between them. The wordmark is that render (`assets/bio/title_p|title_l.webp`, made by `studio/art/key/title.py`); `logo.svg` is the flat form for small sizes.
- **Pictures are places, words lie on them.** The harbour is a real sea chart seen from the air, with lit towns (`assets/harbour/seachart.webp`, built from the game's own chart points by `studio/art/key/chart.py`). The passive tree is glass beads in deep water; a bead you own has an ember inside and its thread glows.
- **Depth instead of boxes.** Something in front is lighter and has a soft shadow. Something behind is darker and hazier. If a panel needs an outline to be seen, the picture behind it is wrong.
- **Whatever is lit has a broken reflection under it**, as the title has. The one solid button, the chosen tab and the names of places stand over water (`assets/ui/water/`, drawn by `studio/art/key/reflect.py`; rules under "light over water" in `skin.css`). Quiet buttons are dark glass with a fine waterline along the foot. A thing's worth is the light it lies in, not a frame. This is our signature: use it on what is chosen or lit, never as decoration on everything.
- **The device** is still the water: it rises over the screen when you go out and drains when you come home.
- If something can be removed, remove it.

## Colour
| Name | Value | Only for |
|---|---|---|
| Deep | `#05090b`, panels a breath lighter | everything the interface sits on. Near black, neutral, never slate blue or green |
| Bone | `#efe7d6`, second `#b9c3c0`, faint `#8a9997` | words, and the ONE solid button a screen (dark words on bone, a warm glow round it) |
| Lantern | `#f0c283` | something new, chosen, yours; money |
| Breath | `#8fd3cb` | breath, focus and where you can walk, nothing else |
| Blow | `#d2402c` | red squares, boss life, danger. Never a button |
Damage and rarity colours stay as they are.

## Type
- **Viaoda Libre** (OFL, `assets/ui/title.woff2`; family name in CSS stays "Gravetide Display"): names of places, people and bosses, and screen titles. 22px and up, one weight, never capitals only, never numbers, never a button or a sentence.
- **Hanken Grotesk** (OFL, 500, 600, 700; family name in CSS stays "Gravetide Text"): everything else, numbers and buttons too.
- Hierarchy comes from size and air. Sentence case everywhere. No tracked-out small capitals. On the battlefield numbers are flat with one soft shadow (`5_text.js`).

## Sound
One room, one key. The score is in D minor: a lone cello and low choir over water, a little warmth in the harbour, drums only for bosses. Effects are real recordings, never beeps: rope, wood, wet stone, bell, breath. The interface makes small, dry, close sounds; the sea makes large, distant ones. Sources: `studio/art/audio/SOURCES.md`.

## Sizes
Phone, tablet, handheld (ROG Ally X, 1280 to 1920 wide by 720 to 1080) and desktop each have their own layout at the end of `skin.css`. On a wide screen the fight fills the window: hand in the middle, life and breath to its left, End turn to its right.

## Tone
A working harbour with something badly wrong with the sea. People here are competent, a bit tired, kind to each other. The game trusts the picture to be eerie and lets the words be normal.
1. **Instructions are plain and do one job.** Say what to do and why it helps, in under 14 words where possible. No quip, no riddle, no moral at the end. "Skulls mark who dies. Tap the group."
2. **Use the ordinary word** unless the odd one teaches you the rule. Breath, brace, ward earn their place. Slipway, cradle, slate do not.
3. **Flavour lives in its own places**: chart epigraphs, letters, unique items, boss names, class lines. It never interrupts, never explains itself, and is one short line. If a menu, button, toast or error has a joke in it, take it out.
4. **Specific beats mysterious.** A name, a job, an object. Never an aphorism, never "the sea" as a wise narrator commenting on the player, never a sentence that ends by winking ("Good.", "Mostly.", "You will see.").
5. **Do not personify the interface.** Not "the tide is feeling kind". "Choose a blessing for this map."
6. Banned shapes: two clipped sentences where the second undercuts the first; "X does not Y. It Zs."; "That is what X is for."; "so are you"; "Nobody asked"; anything a fortune cookie would say.
Before / after: "Somebody let go of this. Tap it." > "A better weapon. Tap it." / "Owes the sea one death. Pays with other people's." > "Takes hits now, pays for them later." / "A quiet place pays badly. Worse company, better pay." > "Burn an ember to make this map harder and pay more."

## Dot
The guide is a person. **Dot** runs the winch: she is on the other end of your rope and talks to you over it. Sixties, practical, unhurried, likes you. She says what a good colleague would say, and shuts up in between. She never speaks in riddles, never hints that she knows a secret, never calls you anything but your name or nothing. She may be dry about once every ten lines.

## Words the player sees (old > new)
Salvor(s) > character(s). Trade > class. Chart (tab) > Harbour. Slipway > Set out. Case > Charts. Haul to launch > Set out. Ledger > Collection. The Slack Market > Market. The Dead Letter Office > Letters. Courses > Saved setups. Danger words (Paddling, Damp, Bad) > "Danger" and its dots. Pegs, the board, sign the book, sign on, off the board > slots, new character, delete.
Kept as they are: breath, brace, Second Wind, rite, vow, rope (say "3 ropes: you can fall twice" once), embers, salt, lures, letters, Soundings (always with "chart passives" beside it), Kept, Fathoms, and the five class names, family names, monster, item, card and place names.
Ids, handles (`data-a`, `data-v`, `data-g`), saved fields and function names never change.

## One new thing a map (`guide.js`)
After map 1 gear. 2 skills. 3 the tree. 4 choose your chart, and the sea chart. 5 letters. 6 embers and danger. 7 market and character. 8 lures. 9 inks and the bench. 10 collection and saved setups; everything is open. Until a system opens, nothing on any screen mentions it; what it would have given you is quietly saved up, so it arrives with something in it. "I have played before" opens everything at once.

## Layout rules
- A screen answers one question. Set out: where next? Gear: is this better? Skills: what does this card do? Tree: what next?
- Three levels: one hero object, one line of facts, one button. Anything else goes behind a labelled drawer that remembers whether you left it open.
- At most seven tappable things in view on a first visit to any screen.
- One badge colour, only when there is something worth doing now.

## One world: how every picture, object and panel belongs together
The owner, 24 Dec: "NOT something where a new brand has been bolted on ... a consistent feel across every single element of the game." So:
- **The anchor is the creature and item art** (assets/mon, item, skill, lure, letter): sculpted in 3D, painterly, tactile, wet; barnacle, bone, bronze, rope, oilskin, old paint. Everything else is brought to it, never the other way round.
- **One light** (`studio/aaa.py`, used by every render through `kit.py`: camera-fixed studio rig, fine grain, uneven gloss, quieter colour). A warm lantern (`#f3c677` to `#e08a3c`) from upper left, a cold blue-white rim (`#9fd8e6`) from behind right, shadows that fall to ink `#0a1417`, never to green, brown or pure black. A place may have ONE colour of its own, in the air and the light, not in the shadows.
- **One horizon.** Every place has the level line and wet ground that mirrors it. The title picture is the reference.
- **Nothing flat that stands in the world.** Dot, the wordmark on the title, the app icon and the marks are rendered objects in this light. Flat versions (logo.svg, mark.svg) are only for tiny sizes, loading and print.
- **The interface has no material.** It is light on deep water. Icons are single-colour signs.
- `python3 studio/audit_sheet.py out.jpg` puts every family on one sheet. Look at it after any art change; anything that looks as if it came from another game goes back.
