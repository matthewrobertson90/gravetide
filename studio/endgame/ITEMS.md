# Itemisation and value: the second pillar
Owner: "extreme depth of item quality and modifiers... and perhaps most importantly value. The player must really feel the value of higher quality stuff, rather than just go through the motions blasting with whatever cards it has, spamming their way through."
Value needs three things together: many ways for an item to be good, an ability to SEE that it is good, and a game that asks for it.

## A. Affix depth (about 150-180 modifiers, from 53 now)
1. **Families and tiers.** 8 tiers per modifier, gated by item level (top tier only from tier 16 maps and bosses). Each tier has a name (affix words in the bible's voice). Top tiers are about 2.2x a middle tier, so chasing them matters. Weights differ by base: a wand favours spells, a grave axe favours iron. One modifier per family per item. 3 prefixes and 3 suffixes stay.
2. **Hybrids** (two smaller stats on one line) and **conditional** modifiers (while your ward is full, to monsters in the front row, after you play a rite, to frozen ones, on the last card of a turn).
3. **Card modifiers, which only a card game can have**: your first card each turn costs 1 less; the last card in your hand deals 40% more; +1 copy of your second skill; draw 1 when you freeze three; rites echo; the third copy of a card in a turn is free. These are the modifiers players will remember and hunt. About 30 of them, weighted to feel rare and exciting at high tier.
4. **Base quality.** Item level and make: plain, sound, fine, **masterwork** (implicit 0/+10/+20/+35%). A masterwork high-level plain base is itself a prize for crafters.
5. **Kept-by marks (provenance).** From tier 11 an item may drop marked by where the sea kept it: the six biomes and the guardians, 8 marks, each opening its own pool of about 6 exclusive modifiers. So where you farm decides what your item CAN become. Two marks on one item is a dream base.
6. **Salted modifiers.** A rare drop may have one modifier locked with salt: crafting never changes it. A salted top-tier modifier is the seed of a perfect item.
7. **Corruption** (Drowned Ember) stays as the gamble at the end.
8. Charts use the same language: tiers on chart modifiers, quality, marks from bosses, salted lines.

## B. Crafting with intent (built on the embers we have; keep it small, exact and legible)
Bench at the item: raise one chosen low-tier modifier (salt), hold prefixes or hold suffixes once (expensive), family-tuned Grafts: a Graft fed with a biome's **Tincture** adds a modifier of that family only (cinder, rime, storm, iron, murk, life/ward, cards). Imprint? no. Always show the exact pool, weights and chances before spending ("4 in 100: Sixfold of the Kiln"). A finished item should be a project with a story: base from farming, seed line, tuned grafts, a gamble.

## C. Inked cards: the deck itself becomes loot
Every copy in the deck is its own object. An **Ink** can be set on one copy of a card (your main skill's five copies can carry five different inks), so copies differ, order matters and the deck is a machine you tune, not five identical buttons. About 26 inks in 4 grades (smudged, clear, bright, perfect), e.g. *Tideline*: 60% more damage if played last. *Undertow*: returns to hand if it kills. *Lead*: costs 1 more, hits twice. *Second Name*: counts as your second skill. *Salt-stained*: 25% more for each other inked card played before it this turn. *Drowner's*: discarded unplayed, it plays itself at 40%. *Gilt*: kills with it drop 40% more. Inks drop, are farmable (their own letters, lures and rips), can be lifted for salt, never lost. Perfect inks are chase items in their own right.

## D. Seeing value
1. **Appraisal** on every item: a grade by true percentile for its base and level (Flotsam, Fair, Good Find, Great Find, Once in a Tide), its salt price (convex: the top 1% is worth hundreds of times the median), and "Who would want this": the builds it is best for, including one of yours.
2. **The drop knows.** Sound, light and pacing follow the APPRAISAL, not only the colour: a rare in the top 2% gets nearly the ceremony of a unique, with its best line shown at once. Rubbish is quiet or never shown (the filter hides by grade, tuned to the build).
3. Modifier lines show tier pips, roll quality within tier, and open to the full range. Top tier lines glow. Compare in one glance: what changes in the hand you play, not only a percentage.
4. Upgrades are felt at once: practice post in Gear shows your main card's real number changing; the first fight after an upgrade calls it out ("One hit now").
5. Stash tabs: worn, bag, bases, for later, letters/lures. Never lose a prize to a full bag.

## E. A game that asks for it
1. **Spamming must stop working around tier 6.** Measurable target with bots at gear normal for the tier: a player who plays any affordable card loses about 5% of maps at tiers 1-5, 25% at 8, 50%+ at 12; a thoughtful player about 0%, 3%, 8%. With gear two steps better, thoughtful play feels dominant again. Gear should be about 60% of power, decisions 40%.
2. Ordinary monsters show intent and ask questions that different cards, inks and items answer: shield-bearers block the first hit each turn (many small hits, or break them), menders to focus, a brute that winds up (freeze, push, kill or brace), casters that punish a full hand, swarms that punish single target, armoured things that punish small hits. A pack is a small puzzle readable in one second. Show threatened damage on the life orb before End turn.
3. Order matters: set-ups and pay-offs between the five families (frozen then iron, five murk, storm conducting) should be worth 1.5-2.5x over random order, and say so on screen when done.
4. Breath is tense: too weak a deck cannot simply play everything. No free infinite turns.
5. Curve: every three tiers something about your build gets tested (resistances, single target, defence, clear, ailment immunity on rares), so the next upgrade is always a felt need with an obvious place to farm it.
6. Never tedious: maps stay 2-4 minutes, an over-geared player still gets glorious screen clears on lower maps. That contrast IS the feeling of value.

## API (items.js, global IT; engine calls it, UI reads it)
IT.appraise(h,item) -> {grade:0-4,name,pct,salt,best:[lineIndex],who:[text],mine:bool} · IT.lines(item) -> [{text,tier,q:0-1,range,kind:'pre|suf|imp|mark|corr|card',salted,fam,top}] · IT.pool(h,item,ember,tincture) -> [{text,tier,pct}] · IT.bench(h,item,action,arg) -> {ok,cost} · item gains make 0-3, marks[], salt index, all optional so old items stay valid · INKS table, h.inks{id:count}, h.skills.main.ink[5], second.ink[3], IT.setInk(h,slot,copy,id|null), IT.inkLines(id) · IT.threat(C) -> {dmg,types,lines} for the orb · ent.intent {k,n,dmg} for ordinary monsters · events: {t:'combo',n,mul}, drop events gain grade and best.
