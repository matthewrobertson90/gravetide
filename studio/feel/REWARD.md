# How a reward feels (14.0, 30 Dec 2026)
The owner, 28 December: "really feel the reward ... the reward notification is too short and doesn't feel significant", "part of the same experience ... but it shouldn't always be a game changing fanfare".
The owner, 30 December, after a trip on the open shore: "we need to rethink the fanfare around item drops coz in open shore I got like 11 drops so it was pretty tedious."

## What was wrong
11.3 built one stage for one find a map: everything stops, the light gathers, it lands, "Take it". A shore gives far more in one outing, most of it for the hired hand. The same moment eleven times is no moment. It was not too loud, it came too often and in the wrong place: in the middle of what he was doing.

## The rule now
**While he plays, what he finds goes into the pack and the fight goes on. Only what is great stops him. The moment is at the end, once, with the best thing held up.**

## In the field
He knows within half a second and without reading what it was:
| | Light | Sound | The pack | The slim line | The turn waits |
|---|---|---|---|---|---|
| Salt | Lumps fly into him, one sum counts up | Ticks that climb | - | - | 0.06 s |
| **Plain**: an ember, a chart, gear no better than his own | Small and pale, gone in 0.6 s, its picture in it | A knock and a soft note | Nods | 2.2 s, grey: "No better than yours" | 0.09 s |
| **Better**: beats what he wears and what this trip has already given him for that place. Any rig | Warm and large, hangs a quarter of a second with rays, then a tail | The gold sound, a small bell | Flares | 3.4 s, gold: "Strength 7.0 to 7.3" | 0.2 s |
| **Great**: Named, Kept, the thing he hunted, and the first find of a life | The stage, as it always was | As it always was | Flares | - | Until "Take it" |

- Several at once leave 0.14 s apart, each a note higher, and are told in one line: their pictures side by side, the words of the best.
- The line lies in the header beside the pack, where nobody stands. It covers the name of the place only if there is no room beside it, and gives it back. `tests/take.py` measures that it lies on nobody, on no plate, not on End turn, the cards or Dot.
- The number on the pack goes up when the thing is there, not when it falls.
- The first find of a life is held up because it teaches what a find is. Then Dot says where it went (`uPack.tip`).
- A level reached at a landing is said in the same line. What it opened is held up at the end.
- The pack page begins with what is better than what is worn.

## At the end (`uLayPlan uLayOut` in d.js)
1. The name of the place, the bar, a level if there was one. Several levels are one moment.
2. Salt counts up. The small things run in, and gear for the hired hand that is no better lies with them.
3. The finds land, least first. What is no better than his own lies smaller. The place of the best is lit and still empty.
4. **The best one is held up**: the one that raises his strength most, with what it does and "Wear it now". If there is a Named or Kept thing that was never held up, that one instead.
5. If nothing beats what he wears, nothing is held up.

Each row has its time (`BEATS.LAY`: 0.7 s for the small things, 0.8 s for the finds): the more there is, the closer it comes. A tap puts everything down; the best is still held up, because it is the reason for the page.

## What it costs him, measured
`studio/fourteen/tools/fanfare.py`: the real fight and the real last page on a clock of their own. An outing with five purses of salt and so many things. Wait: seconds in which he cannot go on because of what he found. He presses every button the moment it is there, so reading is not counted.

| Things | 13.1, in the field: wait, full stops, buttons | 14.0 | 13.1, at the end | 14.0, at the end | 13.1, in all | 14.0, in all |
|---|---|---|---|---|---|---|
| 0 | 5.9 s, 0, 0 | 0.2 s, 0, 0 | 2.9 s | 2.4 s | 8.8 s | 2.6 s |
| 1 | 9.3 s, 1, 1 | 0.4 s, 0, 0 | 4.0 s | 6.1 s, one held up | 13.3 s | 6.5 s |
| 3 | 16.9 s, 2, 1 | 0.5 s, 0, 0 | 5.5 s | 6.2 s, one held up | 22.4 s | 6.7 s |
| 6 | 30.4 s, 5, 2 | 0.6 s, 0, 0 | 8.0 s | 6.9 s, one held up | 38.4 s | 7.5 s |
| 11 | 51.2 s, 9, 3 | 0.8 s, 0, 0 | 10.7 s | 6.7 s, one held up | 61.9 s | 7.5 s |

The last page takes longer than before when there is little, because the moment that used to be in the field is there now. Somebody who taps all the time is through it in 1.7 s (0.5 s before: then nothing was held up there). A Named thing costs what it always did, wherever it falls: it is not in these figures.

## One ladder (`worth.js`)
| | What | How |
|---|---|---|
| 1 small | salt, a small stone | A tick, a little higher each time |
| 2 plain | see above | The pack |
| 3 better | see above. A level, the first find, the best of an outing | The pack. On the stage: the light gathers 0.75 s, it lands, name, what it does for him, a button |
| 4 great | Named, a great stone, a blend | The stage with two heartbeats of dark, a shake, larger and slower |
| 5 Kept | the nine | Its own scene |

The beats of the stage are always the same: it GATHERS (light in its colour, before its name), it LANDS (flash, weight, sound, buzz), it says what it is and what it changes, it becomes YOURS (it flies to where it belongs, and that place answers).
**Nothing smaller may borrow from what is greater.** No dark, no shake and no button in the field for anything below great. That is what keeps the great ones great.

## What it says
What it is worth to HIM: strength before and after when it rises, his amounts, how many of his cards change, and in red what he would lose. The figures are those he would have with it on (`uTchange(it).K1`), the same as on every other screen.

## Where the ideas come from
The rows on Hearthstone, Overwatch, Vampire Survivors and reveals were read up in 11.3. Those on Diablo, Path of Exile and Hades are common knowledge of those games, not looked up.

| Where | What it says | Here |
|---|---|---|
| Diablo, Path of Exile | A drop is read by colour and sound before it is read; the filter shows what matters to you | Pale or warm is about him, not about the metal |
| Hades | A room's reward is quick and in your hand, the summary is at the end | The pack, then the last page |
| Balatro | A sum that climbs, each step a little higher in pitch | Salt, the run of finds |
| Hearthstone packs | Light before the card, its colour tells the worth | The stage, and the lit empty place of the best |
| Overwatch boxes | They cut an early light show because it killed the anticipation | Dark and quiet before a great thing |
| Vampire Survivors' chest | Everything stops for it, and it can be hurried | Only for what is great; a tap brings the rest |
| Writing on reveals | What is perfect the first time tires by the fiftieth | What comes often got shorter, what comes seldom did not |

Left out on purpose: reels, near misses, countdowns, anything random after the kill. What he gets was decided before.

## Rules
- A tap before the end brings all of it at once. Only the button takes it.
- All the words are in view on every screen. The picture gives way, never the words (`fit` in `prize.js`).
- Held up once: what was held up on the way (`sh` on the thing) is only laid down at the end. What he hunted has `hz` and is counted once.
- Nothing on the stage goes by itself except a level that opened nothing and a card he has just chosen.
- Calm motion: no sparks, no shaking, and the stage still waits.
- Anything new that is given in a fight is a `loot` event. `weigh` in c.js decides how much is made of it, and nobody else.
- Nobody has heard the sounds yet, and nobody has played this on a real phone.
