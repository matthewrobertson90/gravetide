Overnight build: Gravetide 9.0, "further out, further down". I am asleep, so don't stop to ask me anything. Make the call, write down why, and carry on until it is finished. Use sub-agents freely, about three at once, each with one small job, its own files, port and branch.

Start from the branch `next`. Read studio/NEXT.md, then studio/open/DESIGN.md, then studio/descent/BRIEF.md, which holds this brief.

THE GOAL
I want a player to always know what they are working towards. They should feel strong against some things and weak against others, so that they keep playing to bring the harder, more rewarding content within reach. The whole game should fit one sentence: charts make you strong enough to go further out, and going further out leads to the way down.

WHAT I FOUND PLAYING 8.0
- On the Marsh I didn't know what I was doing or why, and I couldn't see how it linked to charts.
- I never felt inclined to use Gear, Skills and Tree as places on the map.
- I didn't know the game already had an endless mode. That is the real fault: our goals are hidden.

PART 1: TELL THE TRUTH ABOUT STRENGTH
The Damage figure on the character sheet can be up to ten times what is really dealt at the top tier, and it misjudges some classes more than others. Replace it with an honest one, checked with studio/balance/dps.js for all five classes at tiers 3 to 16. Then use it: every place, boss and depth says plainly whether you are too weak, a fair match or far too strong for it. When you fall, say what beat you and the one or two things that would have helped most.

PART 2: A WORLD WITH FIXED STRENGTHS
- Remove the tier choice from the open shores. The near side is always weak and the far side always deadly, so ground that once frightened you becomes ground you stroll through. Work out how the Marsh and the Ribs share the range from the first tiers to the last, so nobody runs out of places that test them.
- Remove Gear, Skills and Tree as locations. The bottom menu already does that job. Keep healing and quick travel if they earn their place.
- Make the link to charts something you need and can see happen, not a loot bonus. Winning a chart should visibly open or change something out there.
- Show one ladder: what you have beaten, what is next, what lies far beyond, and what each pays. Let me see the frightening things long before I can beat them.
- Weak ground pays little, so that nobody farms it for ever.

PART 3: THE DESCENT
One endless, roguelike test that replaces the Fathoms and is reached by the ways down on the shore. Prove one entrance first.
- You bring your full build. On top of it, each run offers temporary powers that bend how that build plays, so two runs with one character feel different. The blessings already in the game are a starting point, not the answer.
- It is a fixed ladder that gets harder with depth. It never scales to the player, so a better build goes deeper.
- Give me real decisions: which way down, which power, and whether to bank what I have or risk it for more.
- Mark my deepest point, and name the next big reward a few levels below it.
- Its rewards are of a kind charts cannot give, such as rare ways to shape a chart or to change an item I already love. Charts must stay the best place for ordinary gear, and nobody should feel forced to descend.
- A first run takes about ten minutes. Losing should make me want to go straight back in.
- Only if one entrance is proven do you add others, and each must change a rule, not the scenery.

HOW TO WORK
1. Before designing, play 8.0 yourself, and look at how the best roguelikes and action RPGs handle visible goals, risk and run variety. Take principles, never names or art.
2. Have at least three experts write separate proposals, then attack each other's. Choose, and write one short design with the reasons. Last time I found their logic was strongest on what goes stale and weakest on proving that something stays fun, so make each of them say how we would know they are wrong.
3. Build Part 1, then Part 2, then the smallest playable Part 3. Play each before starting the next.
4. Bots check balance and nothing else. Fun is judged by cold players in a real browser at my Fold's size (690x735) who have read no documents. Between them they must cover all five classes. After ten minutes ask each one: what are you working towards, why are you here, what would you do next, and what is out of your reach? If they cannot answer, it isn't done.
5. After a loss in the descent, ask whether they would go again at once, and why. If most would not, change it and try again with new players. If it still fails, leave the descent out and tell me honestly. Parts 1 and 2 must stand on their own.
6. Cut as much as you add. Anything that needs explaining twice gets simplified or removed.

AIM HIGH
I don't want a feature that works. I want the first sight of the way down to give me a chill, a run I nearly won to stay in my head, and a returning player to feel how far they have come. Give the descent its own sense of place, sound and danger, to the same standard as the best art in the game. If you have an idea that serves the goal better than mine, argue for it, prove it and use it.

MUST HOLD
Existing characters and saves keep working, including everyone's Fathom depth and shore progress, and no character is reset. Charts stay. The bottom menu works from anywhere. No timers, dailies, streaks or other pressure. The drowned bronze look, and everything clear on screen as in studio/feel/CLEAR.md. New things arrive one at a time. A fight must have no free way out, including closing the page.

RELEASE
Keep today's live version as the branch release-8.0 first. Then I approve a push to main and gh-pages for whatever passes every check and plays well. Release Parts 1 and 2 without the descent if the descent isn't good enough, and leave that on `next`.

FINISH WITH
What I can play and what to try first. What you decided and why. What the cold players said in their own words, including the bad. What failed or was left out, what you did not test, and what you would do next. Update the changelog, handbook, NEXT.md and the gravetide skill.
