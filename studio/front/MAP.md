# Gravetide 2.1: where everything is

## Before: every place a player could go, and what was wrong
| Moment | Where | What they need | What was wrong |
|---|---|---|---|
| Arriving | the class carousel, or straight into the Slipway | to know what this is, and one button | no title, no sign of whose game it is |
| Choosing a trade | carousel | how it plays, how hard, what it is called | flavour first, no difficulty, no name |
| Between maps | Chart (Slipway, Sea chart, Letters, Market, Ledger), Gear, Skills, Tree, Hero | what is waiting, what is next | fine; kept |
| On a map | fight, with a back arrow | to pause, look something up, leave | the arrow only offered to leave |
| Any time | Hero, Settings | sound, help, other characters, backup | four taps deep, inside a character |
| Looking back | five totals at the foot of Numbers | proof that time went somewhere | no history at all |

## Now
```
TITLE  Begin or Continue | Salvors | Settings | account line
  SALVORS  eight pegs: tap to play, ... to rename or delete, empty peg to sign on
    CREATE  swipe five trades, then sign a name, then go out
IN GAME  header: portrait (character) | name, level | Damage, Toughness | MENU
  Chart    Slipway, Sea chart, Letters, Market, Ledger
  Gear | Skills | Tree
  Salvor   Overview | Progress | Numbers | Trade
MENU (town and fights)  Resume | Leave this map (fights) | Salvors | How to play | Settings | Account | Quit to title
```
One home each: sound, speed, picture, vibration, lessons and backup are in Settings only. Loot filter stays in Gear, beside the bag it filters. Totals moved from Numbers to Progress. The Ledger is the catalogue (what exists, where from); Progress is the diary, and its rows open the Ledger. Switching salvor is on the Salvors screen only.

Back (Android, browser, Escape) undoes one thing: sheet, drawer, harbour page, tab, screen. In a fight it opens the menu. On the title it leaves.

## Handles for lessons (stable)
- Header `[data-g=hero]`, `[data-g=level]`, `[data-g=power]`, `[data-g=menu]`. In a fight the menu is `#fmenu`.
- Tabs `#nav [data-g=tab-atlas]`, `tab-gear`, `tab-skills`, `tab-tree`, `tab-hero`. The label of the last one is now "Salvor".
- Harbour flags `.flags [data-v=slip|sea|post|market|ledger]`.
- Character sections `[data-g=sec-over]`, `sec-prog`, `sec-nums`, `sec-trade`. Goals `[data-g=goals]`.
- Screens `#start[data-s=title|salvors|create]`; the name form is `form[data-f=name]`.

## Calls
- `guideStart(h)` is called once after a new salvor is saved and made current, with every front screen closed. If it returns `false` or does not exist, the Slipway opens as before.
- `guideReplay()` is called by Settings, Replay the lessons. Without it the old hints are reset.
- `FRONT.play(i)`, `FRONT.title()`, `FRONT.at()` (`title`, `salvors`, `create` or null), `CHRON.note(h, kind, arg)`.

## Saved with each salvor
`hid name born last played`; `jr` journal rows `[map, minutes since 1970, kind, arg]`, 120 at most; `hist` `[map, level, damage]`, thinned to 60; `rec` records. The spec's name `log` was already taken by the harbour's run history (last 40 runs), so the journal is `jr`.

## Guests, accounts and codes
- One prompt per device (`DB._kept`), to a guest with at least one map cleared. It waits for the guide: only when lessons are off, or its last word (`h.gd.d.bye`) is said, and `#gd` has been hidden for 3 seconds in town with no sheet open. The standing reminders are the title's account line and the menu.
- A save code adds or updates the salvors in it and leaves everyone else, for guests and accounts alike. `src` on an added salvor stops the same code making twins.

## Items and skills in 5.0
```
HAUL  what fell, least to best > THE BOSS'S CHEST (open, look, keep one) > A NAMED ITEM (once, tier 4) > reward > harbour
ITEM  verdict, side by side, Details | BENCH: lines, four embers, one sentence, one button
SKILLS  from 600 px: the build as rows on the left, the chosen part on the right, main card first | phone: the rows, each opens its own page (Back to your build)
SET OUT  place, shore in one line, danger, reward | tap the name: the shore in words, his shelf, dangers | Prepare: roll with salt
```
On a phone the rows open the Skills tab from map 3 on (`uBuildOn()`); before that, and always from 600 px, it opens on the main card, because the lessons point there. Coming up is hidden until then.
Handles: finds `[data-a=peek][data-v=ITEM ID]`; `#hgo` (`tochest`, `tonamed`); `#sheet.chest3` with `chopen`, `chpick`, `chtake`; `#sheet.named3` with `nmpick`, `nmtake`; reward `.pick [data-a=gp]`; bench `cpick`, `bln`, `craft`, `bsalt`, `grtake`; Skills (7.0): the rows and a phone's steps are `.mini[data-a=gemsl]` (`data-v` main, second, rite, aura, crew, kn, next), inside `.ubuild` only when a phone shows the list alone; sockets `.sk1[data-a=supsl]` on a card's own part; gems `.pg[data-g]`; places `.tms`, what you own `.tmp`; `skuse`, `tkset`, `setsup`, `sugsup`, `inkset` in `.skft`.
