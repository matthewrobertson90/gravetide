# THE LOOP: how open water and charts feed each other
Charts are where you win things. Open water is where you find what to win next. A mission links them.

## 1. What is weak in the proposal
- **No end.** Packs that return and an open door give no reason to stop.
- **"One to three jobs" becomes an errand list**.
- **Moving letters and keys out of charts** guts 42 letter sets tied to charts. Open water must add, not take.
- **There is no "open water next to it".** A biome's charts are scattered (Saltmarsh: tiers 1, 2, 7, 8, 13, 14). The tie must be the biome.
- **Leaving with everything at no risk** makes every fight free.

## 2. The design
**Places.** One open water a biome, Saltmarsh first: a marker on the sea chart that lights its ten charts. The layout stays, so you can know it; who sleeps where changes.

**Tier.** You choose, up to the best you have won; it starts one below. The hard corner is two above. Open water never raises your best tier, so charts stay the ladder.

**Pay per turn**, where a plain map of that tier is 100. Targets, not measurements:

| | Open water |
|---|---|
| Experience | 110 |
| Salt, embers | 90 |
| Ordinary gear, letters | 60 |
| Named items | 35 |
| Lures | 200 |
| Charts | one every fourth pack, this biome's |
| Boss chest, gem choice, Kept, Seals, Soundings points | none |
| **All, in salt** | **85** |

A rolled chart with lures should pay 150 or more, so planning always wins.

**Pay follows life.** A monster with half the life pays half. Big weak packs cannot break the economy, yet hitting many still earns more.

**Signs.** One pack in four carries a chart, lure or letter, shown over its leader and on the plan. That makes each fork a choice.

**Packs return** once you have broken four others, never in sight.

**Missions.** One at a time, from two offered at the harbour. Swap freely. Three steps, each a clean stop:
1. Open water: find something out.
2. A named chart, given to you, its aim set by the mission.
3. Back to the open water, where something has changed.

You see the reward first and choose one of three: a Named item from a short list, two letters of your pinned set, a silver lure. Worth about 60% of a plain map.

- **The broken weir** (letter office). Find the chart in the wreck. Win Broken Weir. The water drops and a causeway opens for good, a chest beyond it.
- **The Widow** (market). Three signed packs show where she went. Beat her in that chart. Her store in the hard corner opens.

**Charts change the water.** Each Saltmarsh chart won washes in one event, and the map's end names it: "A Sealed Hold has surfaced in the Saltmarsh." Your lure decides the kind. Up to three wait, for ever. This is why you return.

**Falling.** You wake at the last mooring, keep every item, and lose 40% of the salt and experience earned since it. The corner's captain heals. Lives are not counted. Moorings bank, so the stopping question is "one more pack, or bank it?"

**Leaving.** With nobody awake, the bar works and your outing waits on your square. In a fight it opens everything, but changes wait until the fight ends. Leaving mid-fight counts as a fall. Closing the page returns you to the last mooring.

**Gear, Skills and Tree as places.** Each open water has three moorings: a store chest, a workbench, a tree post. Each opens that same screen, and once touched can be jumped to from the plan. The bar opens all three from any square without moving you. Places with wild water between, and no walk to change a gem.

**Opening.** After the sixth win, at tier 2; embers move to the seventh, beside the market. Existing characters with six wins have it at once.

**Code.** A chart id with no `ATL` row, like `abyss`. End it as "left", never "won": a win in `settle` adds to `st.maps`, which drives the guide, and offers a gem. For market restock only, six packs count as a map.

## 3. What could go wrong
1. **Aimless grind.** Signs, the washed-in event and the mission step are on the plan at once. When all are done it offers a chart.
2. **Two economies to compare.** One line each: "Charts: bosses and the best gear." "Open water: levels, charts and lures."
3. **Mission as homework.** No step is a kill count; each changes the ground or the chart.

## 4. How we will know
Each class plays three outings and three plain maps at one tier.
- Salt per turn 75 to 95% of the map's; kills per turn at least 1.6 times.
- Routes differ by a third of their squares.
- At least four choices an outing between two things in view.
- Under one tap in four is only walking.
- Given a free fourth go, three of five pick open water and at least one a chart.

If kills or choices fail, change it before adding a biome.

## 5. Leave out
Other biomes until this passes, job boards, reputation, new currency, Auto, difficulty that rises within an outing, a walkable harbour, any reward found nowhere else.

**Build order:** pay and ending; moorings and falling; signs and returns; one Sealed Hold event; the corner; the weir; the Widow. Short of time, cut the Widow.
