# Clear at a glance (7.0, 25 Dec 2026)
The owner: "make the players options more clear", "for enemies attacks make it more clear what they are threatening and how", "know what to do and what is happening to them and what they should do in response and what tools are at their disposal. It's not just about relying on Dot, the interface design needs to create a better user experience."
At any moment of a fight the screen itself must answer four questions, without a lesson and without a tap:
1. **Who is about to hurt me, and how?** A red sign on each of them: what he does, for how much, what comes with it ("Nets 235, and 2 fewer cards"). A red thread runs from him to you. The signs add up to the total on your square; what is left (ground, burns, debt, water) is named beside it. Amber signs are for what matters without hitting you (explodes in 2, heals, hits one of yours); sea green for good news (misses you, rests, frozen).
2. **What can I do about it?** Buttons over the hand, best first: step clear, shove, the card or the crew that helps most, each with its price and what you would still take. Then what is free and unused: your strike, crew who can strike, somebody to send. They show; they never act on the first tap.
3. **What do my breath and my kills buy?** The breath orb says how much what you keep braces you, and changes as you pick a card. Second Wind shows its reward at the end of the bar, says "One more kill", and is a moment when it comes. Both explain themselves at a tap.
4. **Why can I not use this card?** It says so on the card: Too far, No target, Needs 2. Crew cards say what the person is for.

## Rules
- **A note never covers what it is about.** `uTipAt()` puts it where it covers least of monsters, red, you and the buttons; with no room it shrinks to two lines and "More". Dot's cards use the same measure (`uGuideCover`) and step back while a note is open.
- **The view stays where the player puts it** and comes back when he acts, so that no blow lands off the screen. While all is quiet it leans up to two rows ahead when a pack sleeps in sight (`uLean`).
- Figures on the signs and buttons come only from `FORE` (`threat().by`, `after`, `square`). `tests/ways.js` holds the buttons to their word.
- One amber thing a screen in town; at most three ways out on a phone, four on anything wider.

## Where
`studio/ui/work/clear.js` (all of it), the 7.0 part of `fight.css`, `threads()` in `studio/fx/src/6_feel.js`, `FORE.after` in `fore.js`. Skills screen: `b.js` and `skills.css`. Fold and small tablet: `layout.css`. Checks: `tests/clear_ui.py`, `tests/ways.js`, `studio/ui/fit.py`.

## What a reader who had never seen the game said, from four pictures
He knew who would hurt him and that "Step clear" was the answer. He could not make the signs add up (they were worked out differently from the total: fixed), did not know whether "brace 65%" was already counted (now "braced"), did not know what "Send Ship's Dog" was for (now says), and lost the way out when a monster's note was open (now stays).
