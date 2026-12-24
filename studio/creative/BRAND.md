# GRAVETIDE brand and tone (v3, 24 Dec 2026). This outranks BIBLE.md, KIT.md and BRIEF.md where they differ.

## Why it changed
Paari, first ten minutes: loved the spatial combat and the cards; "lots of other stuff going on that felt complex". The owner: scattered, complex from the get go, needs its own type and brand, less cringe. Diagnosis:
1. **Everything had a costume.** Every ordinary thing had a sea-word (salvor, trade, slipway, case, cradle, hooks, slate). Twenty new nouns is not a world, it is homework.
2. **Every instruction had a quip.** "It wanted 47. It got 16. That is what breath is for." One is charming. Thirty is a voice doing a voice.
3. **Everything opened at once.** Eight systems taught between maps 2 and 3.
4. **The look was borrowed.** Blackletter, wood planks with nails, gold filigree, green fog. It could be any dark fantasy game.

## The idea: THE TIDELINE
One line. Above it is ours, below it is the sea's. The game is about crossing it and getting back.
- **The mark:** an arch standing in water. It is a headstone, a doorway, a chapel window and a card. The line cuts it; what is below the line has slipped sideways.
- **The wordmark:** GRAVETIDE in our own capitals, cut by the same line. The part under water is shifted and colder. No kelp, no gold, no bevel.
- **The device:** a single thin level line is the only ornament the interface has. It is where a screen changes from place to content, and it moves: it rises over the screen when you go out and drains when you come home.
- Quiet confidence. Big painted pictures, plain panels, strong type, a lot of empty dark. If something can be removed, remove it.

## Colour
| Name | Value | Only for |
|---|---|---|
| Ink | `#0a1417`, panels `#101d21`, raised `#1a2a2f` | everything the interface sits on. Blue-black, not green |
| Salt | `#f4ecdc`, second `#b9c3c0`, faint `#8a9997` | words |
| Buoy | `#e9553b` | the ONE thing to do now. One a screen |
| Lamp | `#f3c677` | something new, warm highlight, money |
| Shallows | `#78cfc4` | breath, focus, the line itself |
Damage and rarity colours stay as they are. No wood, nails, rope borders or gold trim on interface chrome. Painted rooms, items, monsters and cards stay as painted objects: they are the game's best asset and should be the only textured things on screen.

## Type
- **Gravetide Display**, drawn for this game: flared capitals from boat names and headstones. Capitals only (small letters are smaller capitals). Titles, place names, big numbers, buttons that matter. 18px and up, never for sentences.
- **Gravetide Text**, everything else: a slightly flared sans that shares its bones. Clear numbers.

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
- **One light.** A warm lantern (`#f3c677` to `#e08a3c`) from upper left, a cold blue-white rim (`#9fd8e6`) from behind right, shadows that fall to ink `#0a1417`, never to green, brown or pure black. A place may have ONE colour of its own, in the air and the light, not in the shadows.
- **One horizon.** Every place has the level line and wet ground that mirrors it. The key art (`assets/bio/title.webp`) is the reference.
- **Nothing flat that stands in the world.** Dot, the wordmark on the title, the app icon and the marks are rendered objects in this light. Flat versions (logo.svg, mark.svg) are only for tiny sizes, loading and print.
- **The interface is made of two quiet materials from that world**: dark wet slate for panels and red boat paint for the one button, so faint you feel them more than see them. Icons are single-colour signs, as if painted on the slate.
- `python3 studio/audit_sheet.py out.jpg` puts every family on one sheet. Look at it after any art change; anything that looks as if it came from another game goes back.
