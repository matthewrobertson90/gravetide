# 14.0: one road, and two places worth leaving it for
The owner, 30 December 2026, after levelling a character on 13.1 through levels 7 to 10: "there was too much telling me to do the open shore and way down gametypes in piecemeal ways where there was very easy goals like get to level 6 and kill this specific mob in open shore. I found myself feeling like these were chores. Also we need to rethink the fanfare around item drops coz in open shore I got like 11 drops so it was pretty tedious."

## What was measured first (`studio/fourteen/tools/road.js`: a bot that does what the Next line says, on 13.1)
- From the seventh map won, about 50 of the next 64 outings were sent to a shore or down the street, one errand at a time: "Clear Cooper's Hut. The first time, it gives a Boarding Axe", "Reach floor 6 of the way down", "Go after Wilf. He comes out after 5 places". The next chart came up 9 times.
- It goes on when he is far too strong: strength 13.5 with a tier 10 chart waiting, and Next still says "Go after Wilf". The road forward disappears behind errands.
- All of it opens at once: the win at tier 7 says "The sea goes back from Cockle Bank, 9 more places, the Ribs and the way down".
- On the shore itself three voices ask at the same time: the hunt ("5 to go"), the mission ("Open the chest at the Wreck") and every place ("First: a Boat Pistol whose hits leave Burn").
- 42 trips of five fights: 116 things held up over the board, 86 of them a full stop with a button. Most were gear for the hired hand, who has three places to wear it. A first long trip is 8 to 12.

## The idea
**The road is charts, and only the road says what is next. The open shore and the way down never ask for anything. Each is one standing temptation with something at stake, and you go because you want it.**
And for what you find: **out there things go into the pack. Only what is great stops you. The moment is at the end, once, with everything in it.**

## Rules for every part
1. The Next line, the goal at the end of a map, the ladder's "Next" and every badge: the road only (charts, gates, the tide, the Harbourmaster, Hob after the tide). Never a place on a shore, a hunt or a floor.
2. No counters to fill, no lists to clear. If a sentence tells the player to clear, reach, open or beat something small, it goes. What a place gives may be said when he looks at that place.
3. One new kind of outing at a time: the Long Marsh after 7 maps won, the way down after 10, the Ribs after 14 (and tier 6). Nobody loses what he has already had open.
4. A trip may stop him with a full screen about twice: for what he came for, and at the end. Named and Kept always stop him.
5. Take away before you add. No new currency, meter, tab or setting.
6. Everything in the skill's standing orders holds: figures true, saves only gain fields, no timers or streaks, plain words, one amber button a screen, `BRAND.md`.

## A. The road (agent road)
`goal.js`: `rungs` keeps what has weight: chart tiers, the two corners, the bell, gates, tide, Harbourmaster, floor 12 (Hob). Places on the shores, floors with a prize and the first sight of the street are no rungs any more. `next` chooses among tiers, gates, tide and Harbourmaster only; floor 12 after the tide; a deeper landing only when nothing else in the game is left. Being too strong for the next tier is no reason to leave the road: climb. When the next step is too hard, or he has just been beaten: a chart he can win, and one sentence that the shore and the way down (those that are open) also make him stronger. He chooses.
Also: `opens` cadence as it is seen (`first.js` QUEUE and TELL, `story.js` card `way`), what is said when the sea goes back (`uRise`, `GOAL.back`): a full page only when a shore opens, a corner or the bell comes up; the rest is one line at the end of the map. The dot on "Open shore" under Set out only until he has been there once. The Character page's list (`front.js`). One telling for each opening, not two.

## B. The shore's rules (agent shore)
`open.js`, all of it. **The hunt is out from the start.** Three people have something (as now), you choose whom. That one is on the shore the moment you set out, at a named place, with `need` of his people round him. **Every place you beat draws people away from him** (what `worth` says: 1, 2 or 3). Go straight for him if you dare, or thin them first. Nothing is ever locked, nothing has to be counted off. People drawn away stay away: over trips, home or fallen, on both shores, until he is beaten.
Names every part uses:
- `OPEN.hunt(h)` gives `{ w, need, n, left, on, big, it, L, till, S, S0 }`: `need` how many were with him, `n` how many are drawn away, `left = need - n`, `S` his strength with those who are left (what the words Weak to It would kill you are asked with), `S0` with nobody left. `out` is gone.
- `OPEN.huntAt(h, p)` the key of the place where he is on shore p: chosen once a hunt and kept, a place that has been beaten if there is one, so that he hides no first prize.
- `OPEN.huntPick(h, i)` may change at any time while he is asleep, on a trip as well: the one on the shore changes places with the new one. Those drawn away stay away.
- `OPEN.huntUp(R)` his pack as before; people leave it while he sleeps, before your eyes if they are in view. Event `{ t: 'hunt', gone, left }` when some leave, `{ t: 'hunt', won }` when he falls.
- Balance: full company = Hard for somebody of his strength (careful bot about 55 to 65%, ordinary 35 to 45), nobody left = Fair to Easy (careful 90 or more). Going straight there and thinning first must both be sensible, a trip is worth 80 to 120% of charts for the same turns (`studio/open/worth.js`). For somebody far stronger than the sea he has won, he grows with him within reason, so that he stays a fight.
**First prizes**: only guards, the bell and the corner have one that can be held (C F H Z of the Marsh, C H I N Z of the Ribs, and one rig a shore at a place of your choice). The other places give salt, experience and their line of the story. `OPEN.prize` gives null for them.
**Gear for the hired hand**: less often, and never a piece that is no better than what he wears in that place: that is salt on the spot. A trip of six fights brings about two to four things in all beside salt.
**Missions** ask for nothing: whatever their steps want counts from what was ever done there (`met` and the rest), nobody is told to do it, and when the last piece falls into place it pays. The chart step stays (the chart lies in his case and says for whom). Text of the open one only on the plan.
**Opening**: `OPEN.opens(h, 'ribs')` from 14 maps, `OPEN.dry(h, 'marsh', 'stair')` and `DOWN.opens` from 10. A character that has had them open before 14.0 keeps them: mark it in `mend`, and see to it that a new character is not taken for an old one.
Tests: `tests/hunt.js open.js mission.js sea.js`, balance, `studio/open/DESIGN.md`.

## C. The shore's screens (agent screens)
`studio/ui/work/hunt.js wide.js`, their styles. Set out, shore: what do you want to win, who has it, where he is and how hard it is now with his people, one button. On the board: one strip (the thing, who, where, how hard, his people as small figures, not a bar to fill) and nothing else that asks. The rows beside the plan say what a place does for the hunt ("draws two away") and its strength. No mission text outside the plan. When people leave him it is felt, small. When he is beaten: his thing held up, then whom next, or home.

## D. What you find (agent loot)
`worth.js`, `6_take.js`, `c.js` (lootT, given), `prize.js`, `d.js` (the end), `studio/feel/REWARD.md`. In every kind of outing:
- Salt: as now, but the turn does not wait for it.
- Everything up to Found (items r 0 to 2, embers, rigs, charts, letters): a light in its colour leaves the body, flies to the pack at the top, the pack answers, a slim line says what it was and, if it beats what he wears, how much ("Strength 7.0 to 7.3"). Nothing goes dark, nothing waits, no button. Several at once come one after another as a run of notes and are told in one line.
- Named, Kept, and what he chose on the hunt: the stage, as now.
- The very first find of a character: the stage, because it teaches what a find is.
- The end of an outing is where it is felt: salt, the small things in a run, then the finds landing quickly, and the best one held up on the stage, once, if it is worth it to him. Named and Kept that were not held up yet always are. Never more than one stage beside those.
- Gear for the hired hand lies with the small things unless it is better than what he wears.
- A level reached on a trip: no full stop in the middle of an outing.

## E. The way down (agent street)
`deep.js`, its styles, `down.js` where it needs to. It must stop reading as a list of floors to tick off. The gate asks one thing: how far down can you get, and what would you stake. The prizes shown together as one row, those he has had lit, not "At floor 6: Keel Nail" as the next errand; the same at the end of a run. The first run must not be easy: start where the first floor is a fair match. Keep the rope, the bag, the doors.

## F. After that
Merge, rebuild, `road.js` again, all tests, cold players at levels 7 to 10, fresh eyes on every claim, release as 14.0.

## Decisions
Every part writes the decisions of taste it takes, with what else was weighed, to `studio/fourteen/decisions_<part>.md` (a table: decision, chosen, also considered, why). They are put together in `DECISIONS.md` and the owner reads them.
