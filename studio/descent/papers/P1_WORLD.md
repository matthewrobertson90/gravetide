# P1: one number, one sea
**You, every place, chart and depth share one scale.**
Played: Wakekeeper, tier 4. One careless map turn took 341 of my 425 life. On the Marsh I killed five at once, for no reason. Nothing said Braddock (171,000 life) was hopeless.

## 1. What you work towards
**Ten minutes.** The ladder has you at 4, Braddock at 12. You sweep Cockle Bank (2). Past it, street lamps burn under black water: "The way down. Win a tier 4 chart and the sea goes back." You win; it dries; you descend.
**Week three.** You are 13. Tier 14 dries Oake's Skull; depth 16 holds the next prize. Cockle Bank runs from you.

## 2. Strength
The sheet's Damage becomes:
> **Strength 6.** You hit like 7. You last like 5.

*Hit like N*: a turn really deals 4½ plain monsters' life at tier N (`dps.js`: 3.6 to 6.6). *Last like N*: the same for blows. Strength is the middle.
From bots at 4, 8 and 12 (+1, -1 untested):

| Gap | Maps won | On screen |
|---|---|---|
| -4 or less | 60/60 | Far beneath you |
| -3 to -1 | 45/45 | Easy |
| 0, +1 | 45/45 | A fair match |
| +2, +3 | 56/90 | Hard |
| +4 or more | 14/75 | It would kill you |

Shown on plan, chart, sign, stair and Call: "Coll Braddock. Strength 12. It would kill you. A plain blow is 1,950. You have 466."

**A fall:**
> **You fell at the Long Hide.** Strength 7. You last like 3.
> **What did it:** Tidehound 284, the water 57.
> **That turn:** one step left was safe, and free.
> **Your build:** boots and helm are from strength 1. *[See them]*

The turn line comes from `FORE`, only when true; the build line when one half trails by 2.

## 3. The world
Fixed for ever:
- **Marsh:** Cockle Bank 2, Eel Beds 3, Sluice 4, Tern Hide 4, Withy Cut 5, Wreck 6, Long Hide 7, Sheep Wash 8, Reed Gate 8, Tar House 9, Black Pool 10, **Braddock 12**.
- **Ribs:** Cooper's Hut 7, Slipway 8, Tail Bank 9, Harpoon Row 10, Try Pots 11, Knuckles 12, Bell 13, Kelp Racks 13, Flensing Yard 14, Salt Pans 15, Gull Flat 16, **Oake 17**.

They overlap from 7 to 12. Call brings nothing over 2 above your place.

**The link: each new tier you win sends the sea back.** A place dries once you win three tiers below it. Until then its lamps show through the water. The chart says: "Win this and the sea goes back from the Long Hide." Then the plan opens once, the waterline slides and the place rises dripping. Repeat wins do not.

**The ladder** at 690x735: plan left (336 wide), ladder right (318), strongest on top, 44px rows:
```
19 THE GRAVETIDE    It would kill you
12 Coll Braddock    It would kill you
10 Black Pool       under water: win tier 7
 7 Long Hide        A fair match [Go]
-- YOU ARE 6 ------------------------
 5 Withy Cut        beaten
 v The way down     deepest 8. At 10: the Fold
```
**Pay.** A first win gives one prize, named beforehand. Then: fair or harder, 85% of a chart; easy, a quarter, in salt; far beneath, nothing. Packs 6 beneath you wake and wade off.

## 4. The way down
**Entrance:** at the Long Hide's edge, a drowned street, going down. As you look, the last lamp goes out.
**Depth N is strength N**, never scaled. A floor is one screen, three turns. At 7, 10, 13 and on, a guardian stands before **a rope**. A first run, from 4: eight floors, ten minutes. Start at any rope reached, or whose tier you have won.
**Doors:** two, showing who waits and which power. Life carries over.
**Powers**, five at most:
- **Undertow** drags everyone awake a square to you. Wrecklight: through fire. Smuggler: onto the knife.
- **Long Arm:** shoves run until stopped. Tallyman clears rows; Steeplejack aligns Thunder.
- **Held Breath:** stand still, keep unspent breath. Steeplejack: one huge turn. Smuggler: a longer ambush.
- **Restless:** bodies burst next turn. Wakekeeper: raise or leave? Tallyman: grenades.
- **Red Air:** pay life for breath. Wakekeeper's Kiss repays it; Tallyman gambles.
- **Cold Feet:** squares you leave freeze. Smuggler stabs the stuck; Wrecklight: ice or fire?

**Risk:** "Go up with 2, or on to 13 for 4. Fall and you have none." Your mark stays.
**Rewards:** the *Pen* (7) replaces one line, which no ember does. The *Fold* (10) joins two charts, both bosses. The *Ring* (13) moves a playing line between items. No gear or higher numbers, so nobody is forced.
**`h.depth`** stays: your mark starts at 16 + `h.depth`.

## 5. Cut
Tier choice. Gear, Skills and Tree landings (not lanterns). Washed-up things. Rising corners. The endless mission. Refill counts (one read "-29 fights"). Call's second and third bonus. Fathoms and their Auto.

## 6. Stale first
Guardians by run twelve, powers by fifteen, the sea after tier 14.

## 7. I am wrong if
1. Under 4 of 5 cold players can name a place beyond them and the chart that opens it: drop the sea, open everything.
2. Any class wins under 80% of "fair" or over 50% of "would kill you": drop the number, judge by past wins. (Close: Steeplejack 12 won 3 of 3 at +4.)
3. Under 3 of 5 go straight back down: drop the descent. Over 80% leave at the first rope: drop ropes.
