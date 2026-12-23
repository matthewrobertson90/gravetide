# GRAVETIDE 2.0: the endgame and the production pass
Read ../BRIEF.md (machine and art rules) and ../creative/BIBLE.md (world, voice, banned words) first. Owner loves Path of Exile, Magic, Balatro, Slay the Spire; is time-poor; plays on a phone; wants extreme build and farming depth without a campaign, no time-gating and no gacha. Learn from what makes mapping games compelling; never copy names, art, text or a signature item outright.

## 1. The loop, in one sentence
Every map is a bet you build yourself: pick a chart, roll its dangers, bait it, run it, and see exactly what it was worth.

Four clocks must always be ticking, and the player must be able to see the next tick of each:
| Clock | Every | What pays |
|---|---|---|
| Hand | few seconds | kills, Second Wind, drops that ring |
| Map | 2-4 minutes | boss, toll shop, gem, haul total in salt |
| Session | 20-40 minutes | a letter set handed in, a Rip Key, a gate, a new location, a plan finished |
| Season of play | days | the Nine Kept, the Ledger, deep Fathoms, Spring Tide bosses |
Rewarding, not exploitative: odds are shown honestly, bad luck always moves a visible deterministic track, nothing expires, no daily chores, no streak you lose by going to bed, every map end is a clean stopping place.

## 2. Vocabulary
Chart (a map you own) · Slipway (where you launch: chart + lures) · Lures (bait: add content to the next map) · Letters (bottled letters; a full set handed in at the Dead Letter Office returns the thing its writer lost) · Kept (the nine chase items: the sea refuses to give them back) · Salt (the money; it is the old `dust` field) · Slack Market (buy, sell, exchange) · Soundings (the atlas tree) · Ledger (collection log and odds) · Course (a saved farming setup) · Haul (what a map was worth in salt) · Spring Tide (harder version of a pinnacle boss)

## 3. Charts
`{id,cid:nodeId,t:tier,r:0|1|2,m:[MAPMOD idx],q:0-20,cor:0|1}` kept in `h.charts` (cap 60, stack identical plain ones in the UI).
- A location has a base tier. Charts of it drop at base tier or, once you have cleared higher, redrawn at any tier up to 16, so a favourite place stays worth farming for ever.
- Charts drop from monsters and always from bosses (at least one, usually +1 tier). Drops lean to the current location's neighbours and to up to 3 **favoured** locations the player marks. Sustain on rolled charts should be about 1.1, so rolling pays for itself.
- Never a soft lock: any opened location can always be walked for free at base tier as a plain run with no lures and half loot; the Market sells charts too.
- First clear of a location gives a Soundings point; a second mark, "Rough", for clearing it with a rare chart at tier 6 or more, gives another.
- **Rolling** uses embers already in the game: Kindling (plain to rare, 4-6 mods), Flux/Chart Ember (reroll), Sever (remove one), Drowned (corrupt: +1 tier, or 8 mods, or a hidden "nobody has been here" chart with +50% everything, or nothing), and new Tallow Ember (`tallow`, +5% quality to 20%, charts only).
- Each mod is a danger AND a payment. Extend MAPMOD so every mod carries its own payouts, e.g. {iiq,iir,pack,letters,embers,charts,lures,gear}. Grow to about 28 mods, in three weights. A mod must change how you play or what you earn; players will hunt specific rolls.
- QoL that makes it fun on a phone: an **avoid list** (mods my build cannot run) and "Roll until safe" which spends embers and stops; bulk roll of a whole stack.

## 4. Lures (12 kinds, 3 grades: tin, silver, gold). 3 slots; a 4th opens after the Gravetide
Kinds: rip, hold, rival, shrine, bell, fog, post (letters), chart, chandler (embers), magpie (uniques), crown (boss), gem. id = kind+grade, e.g. `post3`. Grade 1 adds, grade 2 adds and improves, grade 3 transforms (one bold rule, e.g. gold post: every letter that drops is from this location's own list; gold crown: the boss returns once at half life, dropping again). Same kind cannot be stacked. 3 of one grade upgrade to 1 of the next at the Market.

## 5. Mechanics, each owning a kind of loot so that a strategy is a choice
| Mechanic | Play | Owns |
|---|---|---|
| Rip | extra dense monsters, 3 turns | jewels, Rip Glass. 60 glass = Rip Key = "Under the Rip", a timed arena with its own list |
| Sealed Hold | ambush then chest | embers, lures |
| Rival | a named wanderer with real gear (6 named, below) | uniques from that rival's own short list |
| Shrine | blessing for the map | speed and quantity |
| **Drowned Bell** (new) | kills leave names; when the map is cleared the bell tolls and you spend tolls in a small shop of 6 offers, may reroll, may "hold" one offer for next time | choice: the anti-bad-luck mechanic. Can offer letters, uniques, lures, rarely a Kept |
| **Fog** (new) | choose to walk in at a wave; each turn inside thickens it: monsters +8%, reward steps up; leave by clearing before 5 turns | letters, corrupted things |

## 6. Letters (target farming). About 42 sets
`{id,n:writer,need:3-13,src:[nodeIds] or {bio|boss|mech},min:tier,w:weight,rw:reward,t:letter text,lost:short name of the thing}`; owned counts in `h.letters`.
Rewards: a named unique; one of a small family; a rare with a guaranteed top-tier modifier for a slot; a corrupted unique; 10-20 of an ember; a bundle of gold lures; a gem +2 ranks; a gate or Rip Key; and, for five very rare sets of 9-13, a specific Kept item. Every one of the 52 locations has 1-3 letters so every place has a reason. The location sheet always shows "Found here", your 3/7, and the rough chance per run at the current roll.

## 7. The Nine Kept (rarity 4, "Kept", colour sea-white #dffcff with a red thread)
Chase items that rewrite a build and make other people's builds look silly. Each has at most 3 lines, one enormous. Each has one boss source (about 1-2%), one letter set, and a whisper of a global chance at tier 14+. Slots: belt, chest, helm, gloves, boots, amulet, ring, weapon-or-off, jewel. Starting ideas, improve them, keep them clear of any known game's items:
1 **Harbourmaster's Chain** (belt): both flasks pour themselves at the start of every turn and never run dry. 2 **Everybody's Coat** (chest): each rare you kill leaves you one of its traits as a blessing until the map ends. 3 **What the Rope Was Holding** (amulet): you also have every node of your trade's other ascendancy. 4 **The Unposted Letter** (helm): your second skill also uses your main skill's supports. 5 **Hands That Let Go** (gloves): each different card you play in a turn echoes once. 6 **Shoes by the Door** (boots): Second Wind always takes 3 kills. 7 **Two of a Kind** (ring): modifiers on your other ring count twice. 8 **The Harbour Bell** (off hand): the first time each turn a wave breaks, take another turn's breath and cards. 9 **Somebody's Heart** (jewel): takes every notable in the sector of its socket.

## 8. Soundings (atlas tree)
A real tree, 90-110 small nodes, notables and 10 keystones; about 60-65% can be filled at the end. Wheels for each mechanic, plus Letters, Charts, Embers, Packs, Captains (bosses), Dangers (rolled mods). Keystones change the game, e.g. **No Captain** (maps have no boss, 40% more monsters), **One Trade** (only your most invested mechanic can appear, and it appears twice), **Bare Hook** (lures do nothing; chart modifiers pay 70% more), **Post Road** (letters triple, no gear drops below unique), **Deep Pockets**. Three saved plans, free to switch and refund. Old `h.atlas` points are refunded on migration.

## 9. Haul, Courses, Ledger
- Everything has a salt value (`saltOf(thing)`), honest and stable. Map end shows Haul: total, best find, what the strategy cost (chart, embers, lures) and profit. History per Course: runs, average profit, average turns, best find. This is the player's proof that a strategy works.
- A Course saves location, tier, rarity rule, avoid list, lures and Soundings plan. "Run again" rebuilds it in one tap from stock and says what is missing.
- The Market: sell anything for salt; exchange embers at posted rates; buy charts, tin lures, a rare for one slot, and one **pinned** letter per restock at a high price (restocks every 5 maps, not by clock).
- The Ledger: every unique, Kept, letter, rival, boss: silhouette until found, where it comes from, your odds and count.
- Map end also shows "Nearly there": the three tracks closest to finishing.

## 10. The ladder
T1-5 learn (charts, first letters, one lure slot) · T6-10 roll and bait · T11-15 a Course of your own · T16 farm · Gates: each gate boss drops its Seal, a set of 3 different Seals launches the Gravetide · Spring Tide versions of gates and Tide (after the first kill, need gold crown lure or paid Seals): Kept sources · Under the Rip · **The Harbourmaster** (new pinnacle, boss index 9, art `b_harbour`): opened by an invitation from clearing the Rough mark on 24 locations and then by rare drops · Fathoms, endless, with chart-like rolls.
Named rivals (monster art ids `r_*`): r_ferryman, r_widow, r_diver, r_twins, r_magistrate, r_boy.

## 11. Files and ownership (hard boundaries)
| File | Owner |
|---|---|
| endgame_data.js: LURES, LETTERS, KEPT, RIVALS, SOUNDINGS text and layout, CHARTMODS, market tables, all words | Content designer |
| endgame.js, engine.js, data.js, tests | Systems designer |
| harbour.js, harbour.css, assets/harbour/: Chart tab, Slipway, chart case, letters, Soundings, Market, Ledger, Courses, bell shop, fog prompt | Harbour UI engineer |
| studio/ui/work (ui.js, index.html), assets/ui: shell, Gear, Skills, Tree, Hero, item sheet, combat HUD, hand, map-end | Interface production lead |
| studio/fx/src (battle.js), assets/fx | Battlefield engineer |
| assets/item/u<i>.webp, k<i>.webp, b<i>.webp, lure/, letter/, chart/, place/, mon/r_*, mon/b_harbour | Artists |
Script order: assets, audio, data, endgame_data, engine, endgame, art, battle, ui, harbour. Classic scripts sharing globals; nothing bundled. harbour.js replaces old behaviour by assigning vAtlas, acts.map, acts.atlaspass etc.

## 12. Logic API (endgame.js provides; UI codes against exactly this; missing data must degrade gracefully)
```
EG.migrate(h)                      idempotent; called at boot, on load and newHero. Adds h.eg=2,h.charts,h.fav[],h.lures{},h.letters{},h.keys{rip,g0,g1,g2,inv},h.glass,h.plans[3]{n,nodes[]},h.plan,h.rough{},h.ledger{u:{},k:{},r:{},b:{}},h.courses[],h.avoid[],h.market,h.log[]
EG.chartName(c) .chartInfo(h,c,lures) -> {n,tier,bio,boss,mods:[{i,text,pay:[text]}],stats:{iiq,iir,pack,letters,embers,charts,lures,gear},mech:[{k,n,pct}],letters:[{L,have,need,pct}],uniques:[{u,pct}],kept:[{k,pct}],saltIn,danger:0-5,warn:[text]}
EG.canCraftChart(h,c,cur) .craftChart(h,c,cur) .rollSafe(h,c,avoid) -> {ok,spent{},why}
EG.freeRun(h,nodeId) -> chart ; EG.launch(h,{chart,lures[],course}) -> map for new Combat(h,map) (consumes)
EG.sLinks/EG.sNodes (Soundings graph) .sPoints(h) .sCan(h,id) .sToggle(h,id) .sPath(h,id) .sSum(h) ; .plan(h,i)
EG.handIn(h,letterId) -> {ok,reward:{kind,item|cur|lures|gem|key,n}} ; EG.letterOf(id)
EG.saltOf(x) .sell(h,refs) .market(h) -> offers[] .buy(h,i) .exchange(h,from,to,n) .upgradeLure(h,id) .makeRipKey(h)
EG.saveCourse(h,c) .runCourse(h,i) -> {ok,missing[],setup}
EG.ledger(h) -> sections[{n,items:[{id,n,got,count,src:[text],pct,art}]}]
EG.nearly(h) -> up to 5 {n,have,need,art,go}
settle() result gains: haul{total,cost,profit,best,lines[]}, charts[], lures{}, letters{}, glass, keys{}, bell:{tolls,offers[]}|null, nearly[], notes[]
EG.bellBuy(h,res,i) .bellReroll(h,res) .bellHold(h,res,i)
Combat: C.offerFog (like C.offer) with C.takeFog(bool); snap().fog={on,turns,step}; snap().tolls; waves k:'fog','bell'; rivals carry e.name and ty 'r_*'; events drop k:'letter'|'chart'|'lure'|'glass'|'key'|'kept', and {t:'fog',step}, {t:'toll',n}
```
Art keys (ART.get, fall back in order): unique `item/u<i>` then base `item/b<i>` then `item/<ic>`; kept `item/k<i>`; lure `lure/<id>`; letter `letter/<id>`; chart `chart/<bio>`; places `place/<name>`: slipway, locker, cardtable, treefloor, mirror, office, market, ledger.

## 13. Production bar: why it still reads as a skinned web page, and the cure
1. **Everything shouts equally.** Gold carved frame around every box, button, tile and chip. Cure: three layers. PLACE (each tab is a real place, a rendered scene you are standing at), SURFACE (one large quiet material lying in it: chart paper, oilcloth, slate, felt), OBJECT (things you touch). Ornate frames only for the single most important object on a screen; cut frame use by about 70%. Plain information sits straight on the surface with spacing and hairlines.
2. **Objects do not sit in the world.** Items look like stickers. Cure: recessed trays with inner shadow, contact shadow under every object, one shared light from upper left, a slight overlap of the tray lip, rarity as light coming from behind and beneath the object, never a flat coloured fill.
3. **Repeated icons.** 57 uniques share 23 pictures. Cure: own art per unique, per base, per chart, lure and letter.
4. **Buttons all look alike.** One primary per screen (a physical thing), secondary quiet, tertiary text only. Press depth, release spring, sound, haptic (navigator.vibrate) on all.
5. **Web-page scrolling lists.** Prefer one composed screen, drawers and flips. Long help text goes behind a tap.
6. **HUD is a row of widgets.** Make it one sculpted console the orbs, flasks, signature and End turn belong to. Cards never overflow the screen edge, always readable, with believable weight.
7. **Creatures are stills.** They must breathe, turn, wind up, strike, stagger and fall; stand IN the ground with shadow, wet reflection and foreground in front of them; effects must frame them, not hide them. A frozen frame should show who is there and what just hit them.
8. **Type and spacing.** One scale (13, 15, 17, 21, 28, 40), 8 px grid, aligned baselines, optical centring, no orphan words, numbers tabular. Contrast 4.5:1.
9. **Every reward has a performance.** Drop, pick-up, reveal, place in the bag, each with timing, sound and light scaled to worth. Kept: the whole game holds its breath.
Judge against the best shipped mobile card and action RPG games, side by side at phone size. If a screenshot could be mistaken for a web app with a theme, it fails.
