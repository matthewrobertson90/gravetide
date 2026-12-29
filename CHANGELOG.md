# Changelog
Newest first. Every session that changes the game adds an entry here before it releases: what changed for the player, anything a later session must know, and what is still open.

## 13.1 (29 Dec 2026): danger bites, and what cold players tripped over
Why: three people who had never seen the game played 13.0 or what came just before it. One said "threats look huge and rarely land"; another gave tension, power and one more map 9 of 10 and clarity 5.
- **Danger bites a little more, after a cold player.** Breath kept quiets one bell a turn, however much is kept. Where a place works Guard grows 2 and 3 times, not 2.5 and 4.5. Blows at tiers 2 to 4 are harder. On his first six maps a Wakekeeper has one of his dead beside him as a fight begins. "Easy" begins half a tier under you.
- **While you choose a square, the square wins**: a tap on a lit square takes it, also under a tall monster.
- **Less in a tight corner**: at rest plates only for blows on you, "Falls" over whoever of yours would die, chains only for what gets through your Guard, dots under life bars are signs.
- **Why a blow is so large**: touch it for its parts; End turn names the largest reason.
- The Din and leaders are told in three lines with a picture, the rest behind More. The way out of the Listener says what it really costs.
- Finds do not repeat a line you wear while another is of use; "You lose" compares what you really have.
@@LAST@@
A later session must know: `T10.din.hush`, `WORKS.g`, tests `polish13.js` and `polish13.py`, tools `first8.js` (the first eight maps by class) and `guard.js`.

## 13.0 (29 Dec 2026): the Din, builds that come online, a board made of light
Why: the owner: "a bit too easy still", "genuine tradeoffs", no lethal Burn one can do nothing about; the detailed board "too messy and busy"; "you quickly become a beast by default", he wants step changes as in Path of Exile; then: a planned build must still need skill, and "a bad build really shouldnt be able to win reliably"; tips after a death that point in a direction. 12.5 was the pre-release of the same day; everything of its entry below holds, with these changes. Characters carry on.
- **The build decides, and so does play.** From tier 6 to 13 monsters grow up to 1.6 times on top of the old curve; a place of the tree that works gives it back: its cards do 2.5 times as much, 4.5 in full, and 25 or 50% more life. Bots on 60 characters never used for tuning, tiers 8 to 16, level with the map, maps won by a careful, an ordinary and a careless player: planned 91, 71, 24; two half plans 81, 64 (careless not run); no plan 52, 23 (12.1, other maps: planned 88, 53, 18, no plan 80, 48, 13).
- **Strength figures dropped** from about tier 6 on, most for whoever has no place that works: they are fitted to the new monsters. Fair means fair again.
- **After a fall Dot asks a question or two** made of that very fight, one about how it went and one about the build, each with a door to where something can be done (`hints.js`, record `Run.rec`). To be read again in Builds.
- **The Listener says whom he will take**, before the card that rings the last bell, and what staying costs you, Guard or not. One square is free as he opens. He takes 25% of you, 20% of leaders, leaves no grave. Cards that ring by themselves carry a small bell. The bells begin at tier 5.
- **The board again, after two cold players gave the crowded one 4 of 10**: safe ground is stone in the light, danger is dark water with a red lip. Rope, anchors, the captain's rays and figures on squares at rest are gone. Blows add up in one figure over each body, two words at most, plates keep off you and off each other (`tests/crowd.py` measures it).
- **First bosses** last three turns or more. Bosses have more life and softer blows, and want four ways to be shaken.
- **A new card with a full deck** comes along for one map, then you say which one stays.
- Practise has words of its own; Back puts down what you hold, then closes, then goes up a page; captain's orders, the Slate and footing say in one line what they are.
- Plant a Rod and Round the Back give less Guard.
- Mended: a fall on an open shore after changing the deck in town never ended; the Market's one-tap sale and a full bag on a shore sold parts of kept builds; "On now" in Builds was wrong; a sleeping boss could not be previewed; things lost from a very full bag on reload.
A later session must know: `studio/thirteen/` (`BALANCE.md` chapter 0 for the figures as they are, `BUILDS.md`, `READING.md`, `DECISIONS.md` for every decision of taste with what else was weighed), and the tools `table.js` (build by skill), `weigh.js`, `ways.js`, `maw.js`.
Open: the first maps are still gentle for somebody careful; a build with more different ways does not win more; the best Guard cards of a finished build still answer a very large blow; without a plan the drop from tier 7 to 9 is steep; the way down was not measured again; sounds heard by nobody, the new ground timed on no phone; no player has yet fallen and heard Dot's questions.

## 12.5 (29 Dec 2026): the Din, builds that come online, a board made of things. PRE-RELEASE of 13.0
Why: the owner: "a bit too easy still"; more genuine tradeoffs; no lethal Burn you can do nothing about; the detailed board "too messy"; "you quickly become a beast by default", he wants step changes as a build comes online. Put out early so that he can play while the last calibration is done. Characters carry on. **Difficulty is not final.** Not all release tests were run on it (what was: end of this entry).
- **The Din.** Four ship's bells on End turn. Every death, and each card after your third in a turn, rings one; each bell adds 2% of your life to every blow on you. At four the Listener opens under your feet and, after their turn, swallows whoever still stands there: monsters whole, you for 30% of your life. Kept breath and holding your square quiet it. From tier 4. The tide of the ninth turn is gone.
- **Burn, Poison and Bleed on you have an answer.** Walk: Burn halves with each square. Hold your square: Bleed closes. Keep breath: Poison halves. New ones wait a turn, they are a share of your life, a full block leaves nothing, a flask takes them off.
- **Captains, rivals and bosses have footing**: a turn takes at most a share of their life until you have shaken them in several different ways. Then they go down, and all that was held back lands.
- **A place of the tree can work again**: its great stone, two more and cards that go with it, and those cards do twice as much; with five stones, three times.
- **Builds** (Skills, from level 5): keep six, put one on again whole, practise with nothing at stake, a reward for the first win with each place.
- **The board is told by things**: a net line round safe ground, bronze tallies, coals, hooks and spores, chains, cast plates.
- The last three of a company hit half as hard again; more come up on turn 2; whoever reached nobody walks further.
Run on it: all node tests of the rules, the encyclopaedia, taps on the Fold, a Tallyman's first three maps through the real screen, all 13 bosses drawn, 110 turns of figures against the rules, a save of 12.1. Not run: the other four classes' first maps after the last fix, town, prize, shores, folk, gates.
A later session must know: `studio/thirteen/` (`ORDERS.md`, `BALANCE.md`, `BUILDS.md`, `READING.md`, `DECISIONS.md`).

## 12.1 (28 Dec 2026): who leads them, what the map asks, and what tier a thing is
Why: the owner: it is not clear who the captain of a company is; on charts without a boss "its not clear from the animations and visuals what we need to do", the winch above all; item tiers should be clearer "than just a little white number". Found on the way: when the winch turned or a crate came up the rules said so and the screen did nothing at all.
- **The captain** stands on a round bronze base with a plaque that says Captain, is an eighth larger than others of his kind, and his pennant is larger. When they wake, lines run from him to each of his. The order at the top has his face on it; tap it, or him, and the lines come back. Tap one of his and it says who leads.
- **What the map asks stands at the top all the time** ("Hold the winch", a notch for each turn that counts, one lit for each that is done), as soon as you see the place. Tap it for the rule. When it begins, the name and the rule are said once, large.
- **The winch turns.** Its bars go round, the chain runs in, and a sunken bell comes up out of the water a fifth at a time, and rings when it is up. One bronze band round the squares that count is the count as well. On it stands Turns, Blocked or Stand next to it; whoever blocks it is marked and named.
- **The wreck is an open hold.** Each turn on it a crate breaks out and goes up on the rope. Before, it was two crates on the ground.
- **The runner** has a plaque; his whole way is a line with an arrow for each of his turns, a light runs along it, and the turns left stand on his boat. All of it turns red for the last two.
- All of these answer to what you are looking at: touch a square or hold a card and see whether the winch would turn. End turn says "winch turns" or "crate comes up".
- **Tiers of items** stand on a cast tag, "T10", everywhere an item is shown: lit when as high as the highest tier you have won, bronze up to three under it, iron further behind. The page of an item says it in words.
No rule, figure or monster was changed, and no character.
A later session must know: how an aim stands is `AIMS.look(S, P)` (st: on, jam, off, done, go, last), and the plate, the board, the words and End turn all read it: change it there. Drawing: `studio/fx/src/6_aim.js` (`goal` at start, `aim` with the units, `I.aimT`, `I.co`, `tag` on a unit). Pictures: `studio/art/props/aims.py`. Red ground is only ever ground where you are hurt: blocked is said by a plate, never by red squares. Tier: `uTierTag uTierSay` in a.js, `.ttg` in build.css. Test: `tests/goals.py [folder] [sizes]`, not in release.py.
Open: sounds are those there are, in a new order, heard by nobody; a captain in the top row still stands partly under the line along the top; not seen on a real phone.

## 12.0 (28 Dec 2026): companies
Why: the owner: fights are too easy and repetitive. He walks up to mobs and chains Thunder; "mobs die before they can really get coordinated", and "the last guy often flees". He wants bigger boards, configured monsters that work together, more varied maps, and clear intentions of enemies. Measured in 11.3 (`studio/twelve/DESIGN.md`): on charts three tiers under him a pack lasted 1.4 turns, and 81% of its monsters never struck once. Characters carry on: no reset, and a map half played is carried over to the larger board.
- **A larger board**: 9 squares wide and 10 deep, 90 in place of 56. Still one free step, and only before your first card.
- **Companies.** Thirty written groups with a name and a plan: who stands in front, who shoots over them, who comes round the side, who comes up later. More of them than before, and the rank and file have less life each. Up to eight are awake at once (five before). Walk up to them and they come to meet you as they wake; hit them asleep and they only get up. The last five companies you met are left out of the next map.
- **Captains and orders.** From tier 3 every company has a captain, and while he stands one order holds for all of them: Close Ranks, One for One, Shields Up, On the Double, More to Come or Pile In. When he falls the order is over, the others are Weakened for 2 turns, and his purse of salt is yours: double if at least half of his company were left, those still on their way counted.
- **Nobody runs because others are down.** When three or fewer are left and nobody is on his way, they walk a square further and close in.
- **Caught between two.** Two of them on opposite sides of you both hit half as hard again. A rock, deep water or somebody of yours at your back prevents it.
- **Hatches.** Those who come later come up through grates in the ground, and you see where a turn before. Stand on one, or put somebody of yours there, and he stays down, but he beats against it and that hurts. Held two turns running, he drowns. A rod or a decoy holds once and breaks.
- **Powder kegs, oil and shallows.** A keg goes off when anything hits it, and can be shoved and dragged. Fire on one square of oil runs through all of it. A step out of shallows counts as two. All of it works on them and on you.
- **More varied maps.** Every chart lies on one of six kinds of ground, always the same for that chart and written on it: streets, causeway, open yards, islands, wharf, wrecks. Five scenes each, some of them turned round. The way down has six scenes of its own, and each door says who is behind it, who comes later and what the captain has ordered. The three aims have two rooms each, and the open shores have hatches, kegs, oil and shallows.
- **Bosses** have four rooms from tier 3 on, and from tier 5 a few of their own people. Slams that were three squares by three are wider. A boss more than three squares away walks a square further.
- **The board says what each square costs.** Pale: safe. Red with a figure: the life you lose if you step there and end the turn. A skull: you would fall. One bright line where safe ground ends. Drops: the breath a step costs. Touch a monster for everything he can reach, or a square for who finds you there; hold a card over somebody and see who no longer hits you.
- **The eye** at the top (V on a keyboard) changes between detailed and simple. Simple on the first six maps, detailed after that, until you choose.
- **Life and pay.** A beaten company gives back 12% of your life on a chart, 10% on an open shore, nothing on the way down. The fuller companies pay more: about 15% more experience and an eighth more salt a map, before the purses, and somebody who wears a find on about one map in three (one in five before).
- **Cards and stones for monsters who stand further apart.** What went over to "everyone next to them" now reaches two squares, Pass It On and Turncoat too. The Wrecklight has more life (64, was 51), stronger Guard cards, and fire from his own cards does not burn him where he stands on oil.
- The first six maps teach what they taught: no captains, no side rooms, no strange ground. Dot has a line for each new thing the first time you meet it, also for characters far along.
- **The five classes, each looked after by somebody who learned it and played it** (`studio/twelve/classes/`). Tallyman: Rooted lets him step once without losing Guard, Stand Fast keeps anybody from catching him between two, drowning somebody counts as a shove into something. Wrecklight: Pass It On reaches 3 squares, Slow Fuse sets fire round whoever goes up, Walking Torch is safe from fire on the ground, Tar Barrel doubles Burn. Steeplejack: Shock jumps to nobody twice, and from the third jump does half unless it is a boss or captain or stands beside a rod or in shallows; Live Wire and Thunderclap do more as third card. Smuggler: decoys draw from 3 squares, Murkbloom also hits, two lines on Collar Up cost 9 Guard each. Wakekeeper: her dead come up out of hatches and hold them, the bell sends them further.
Numbers: A careful bot (40 tries a turn, `classes.js 2 40`): even match 92% won (120 maps, standard error 2 to 3; Tallyman 88, Wrecklight 88, Steeplejack 100, Smuggler 88, Wakekeeper 96, each 24 maps, so about 6 either way), two tiers over it 58% (90 maps; Tallyman 61, Wrecklight 39, Steeplejack 56, Smuggler 72, Wakekeeper 61). Ordinary companies at tier 11: 5.5 turns, 39% never touch him, 23% of life a company. The first eight maps of new characters with the quick bot: 100, 100, 87, 93, 80, 87, 77, 80%. Bosses 93%, 7.2 turns.
Players: Players who knew nothing, one map each on the last build but one: Steeplejack tier 11: 11 turns, a real choice in 8, 106 of 132 life lost, tension 8, choice 8, power 8, one more 8 (the same class the same afternoon: 2 of 10, no life lost, tension 4, choice 3). Wrecklight tier 10: 21 turns, a choice in 7, tension 5, choice 5, power 9, one more 8. New Tallyman, three maps: tension 5, choice 7, power 9, one more 8. Done after them: an order to your hired hand shows what it costs you, first bosses last longer, no raw names, "Wake them" chooses its square.
A later session must know: why is `studio/twelve/DESIGN.md`, the names every part uses are in `ORDERS.md`, what was decided without asking the owner is in `DECISIONS.md`, the grammar of the board in `READING.md`. Companies, scenes and seats: `shore10.js` (`COMPANY LANDS ROOMS PAR`, `company scene seat lay`). Orders, ground, kegs: `ORDERS GROUND PROPS` in `fight_data.js`, figures in `T10`. In a fight: `S.cmds` the orders that hold, `e.cap`, `S.w.hatch`, `S.waves[].L[].held`, kegs in `S.foes` with `prop: 1` (`FT.awake` leaves them out), `FT.under pinch closing reach stand`. Nobody may write 7 or 8 for the board: `T10.rows`, `FT.cols(S)`. `h.co` the last five companies met, `DB.fig` the eye. `Run.widen` carries over fights from before. New drawing: `studio/fx/src/6_mob.js 6_sight.js`. New tests: `companies_rules.js widen.js companies.py`, and `field.py ground`. Tools: `studio/twelve/tools`. The figure of the loss on every square replaces the rule of 11.0 that only the touched square shows it.
Open: `studio/NEXT.md`. Not checked on a real phone. The Wrecklight is still the calmest fight and the weakest two tiers up; crowds in the upper rows cover one another.

## 11.3 (28 Dec 2026)
Why: the owner: the reward notice "is too short and doesn't feel significant"; passives and levels should "all feel like part of the same experience", while salt or a small passive is "rewarding to some extent" and never "a game changing fanfare"; he wants to see mid map what he has found and what he wears; the opening should wait; and after a map the finds were oddly sized and placed.
- **One stage for everything you are given.** Light in its colour first, then it lands, then what it is and what it does for you, then "Take it" and it flies to where it belongs. A find, a rig, a level, a great stone, a set of letters, a blend and the prize of a hunt all use it. It stays until you take it; a tap before the end only brings the rest at once.
- **Four sizes, so that the great ones stay great.** Salt and small stones tick, each a little higher, and never stop you. An ember hangs for a good second. A find that makes you stronger stops the fight; one that does not is shown smaller and goes by itself. A Named item or a great stone has two heartbeats of dark before it.
- **The pack**: a button at the top of every fight (P on a keyboard). What you have found and the salt, what is safe if you fall, what each find would change; and your gear, cards and tree to read. The fight stands still behind it. Nothing can be changed there. On an open shore, between fights, a button leads to town.
- **The end of a map lays everything out** on the page of the result, small things first, the salt counting up, the best last and largest, all of it in view; then Next. The name of a map you won lands with weight. Before, tiny pictures jumped about at the top of an empty page with Wear and Sell already under them.
- A card you choose is held up as it goes into your deck, and the stage says in red what a find would cost you.
- **The opening waits** on each of its four pictures for Continue.
- What you pick up is laid out at the end from the first map on: salt and embers were left out there until the Market and the bench had opened, though you had seen them fall.
- No tip of Dot's lies over the pack or over what is held up.
- Repaired on the way: Skills on a Fold with the browser's bars drew its last row a few pixels under the menu with some gear (now far rarer: a Wakekeeper in about one build in fifteen, and the page says that it goes on); a Named item said figures without itself on you ("2 Bleed" there, 3 on the next page); long names of maps broke in two on a small phone at the end of a map.
A later session must know: how much is made of what is `worth.js` (`BEATS`), why is `studio/feel/REWARD.md`. Stage and pack: `studio/ui/work/prize.js` (`uPrize uPack`), styles `prize.css`. In the field a find is only a light (`orb` in `6_take.js`); `F.give` holds it up, `F.pin` stops the queue, `F.nap` stops the picture under the pack. `UT.peek(el)` is the tree to read. `sh` on what lies in `S.got`: it has been held up. Tests that play through the screen must take what is held up (`#prize .go`). `tests/prize.py`. `#uni`, `uMoment`, `uUnique`, `uReveal` are gone.
Open: sounds are those there are, in a new order, heard by nobody; a power of the way down is shown on the board, not on the stage.

## 11.2 (28 Dec 2026)
Why: the owner asked whether the open shore really makes a player want to go, whether he knows it is worth his time, and whether it is. Measured: it was not. With its first prizes gone a shore made a character 0.13 to 0.39 stronger in 70 turns, charts 0.76 to 1.27. It gave gear only for the hired hand, and a trip had no aim and no end.
- **The hunt: a chart gives what it gives, on a shore you choose.** Three people have one thing each (gear for where you are worst dressed, a rig that fits your deck, embers or more gear), shown with what it does for your own cards and your strength. Say whom you go after, beat places worth 5, and that one comes out on the shore wearing it. Beat him and it is yours at once.
- **Nothing is ever lost of it**: what you have beaten stays counted at home, after a fall and on either shore, and if he beats you he is still out.
- **Every sixth hunt all three have a Named item**, and it takes 8.
- **The win is a moment**: the thing alone, what it changes, "Wear it now" on the spot. Then the next three, and the shore has filled up again.
- **The game sends you there when it is worth it**: the Next line says who has what, once at the beginning, when somebody is out, after a chart that beat you, and when nothing else is a match.
- Set out opens on the hunt; a place on the map still shows its own prize. The first sight of a shore shows the three things. While you walk one line says how far you are.
- Repaired on the way: the words on Walk on and in the rows beside the plan lay on the bronze; the second line of Call was cut off; a shore where only people far beneath you were left never filled up again; the plan broke if the burial party was tapped.
A shore is now worth about 80 to 119% of the same turns on charts, and a hunt is as long as a chart (about 17 turns). Charts keep the tiers, most charts, letters, lures and the rig after every third.
Two players who knew nothing each won a hunt and said they would do another. What they named and what was done: the prize undersold itself (now strength before and after, and "empty now"), the win went by unseen (now its own moment), the line named the wrong person after a change of mind, he fell too fast to a strong build (more life), offers repeated each other. They have not played it since.
A later session must know: rules `OPEN.hunt huntPick huntUp worth huntShore`, figures `OPEN.K.hunt`, state `h.open.hunt`; pack kind 6; `hunt` on a foe; screens `studio/ui/work/hunt.js`; `tests/hunt.js`; `studio/open/worth.js` compares a shore with charts. No character was reset.
Open: above tier 11 little on the Marsh counts, so hunts lead to the Ribs. The players also said: "Move free" often costs breath for farther squares; name plates cover people at the edge of the window; an emptied chest still looked full to one of them.

## 11.1.1 (27 Dec 2026)
Why: the owner sent a picture of "The sea goes back" on his Fold: "I have no idea what its trying to tell me". The words scrolled over the title, the explanation stood in the pink of a warning, the foot was cut off, and it named fourteen places at once.
- **It says one thing**: a new shore is called by its name ("The Long Marsh is open"), one map instead of two, three lines (what the numbers are and what yours is, prizes, that it takes no chart), one place to begin with, one button. Later tides: what you beat, what is dry, the best match. Nothing scrolls. The way down is left out: it has its own scene next.
- **The open shore under Set out has its own arrangement.** It used the one of a chart: with the browser's bars on a Fold the button lay on the tabs and the names of the shores were two tall columns; on a tablet the words were a strip one word wide; on a phone on its side half was under the menu.
A later session must know: `uRise` in `ladder.js`; the rules are the last blocks of `further.css`; `tests/shores.py [folder]` looks at both on six screens.

## 11.1 (27 Dec 2026)
Why: the owner: "when i walk over a chest or win an item from a monster, i want to feel this more viscerally. Basically any time I get something mid map/run i want to really feel it". Goes live together with 11.0.2 below.
- **A chest is thrown open above you**: lid, light, a fountain of salt whose lumps fly into you one after another, each with a click a little higher than the last, while the sum counts up; then a thump. The lid, its light and its sound were made long ago and had never once been seen: `run` gave `lid` the square under the wrong name (`wy`, not `y`). On the open shores a chest did not even ask for it.
- **A find is held up**: it leaps out of whoever wore it, hangs large in the light of its worth with its name and what it does for you, then drives into you: jolt, ring, sparks, sound, and a buzz on a phone. Plain finds take under a second, fine ones 1.3, Named and Kept 2, and the shore goes dark behind those.
- Embers, charts and powers of the way down come the same way. An ember in a chest used to be given without a word.
- One tap hastens it like everything else. With calm motion nothing shakes and it is shorter.
A later session must know: all of it is `studio/fx/src/6_take.js` (`take leaves lands grains held chestUp`), told by `lootT` in `c.js` (`ks s sub n r z`); `wornFly` is gone. `tests/take.py [folder] [sizes]` steps the clock by hand and draws strips. Its light is soft fans, not a sunburst: hard rays looked like a slot machine. `tests/lessons.js` searches deeper: it failed at random when a deck without a shove was asked for a hit from behind.
Open: sounds chosen from those there are and not heard by anybody; the buzz not felt on a phone.

## 11.0.2 (27 Dec 2026)
Why: the owner: Dot "makes a big deal about the importance of getting behind them but this is nearly impossible given how mana expensive moving is". He was right: walking from a boss's front to his back takes the free step and all three breath. The cheap way (step to his front corner, then shove: that corner is now behind him) was written nowhere, and the board marked only two of the four squares that count as behind.
- **Dot says what your deck can do** when a boss wakes: step to its corner and shove it, or throw a light, or set a decoy, or use the card that gets you behind it. A deck with none of these, and anybody who has done it once, hears "See what it means to do, and stand somewhere else." Five recordings (voice A).
- **The board shows it, one thing at a time**: the square to step to, then the card and where to aim it, then the hit. Only if the turn leaves breath for that hit. From the map that teaches turning (the sixth) until a boss has been hit from behind once, on three maps with a boss at most, and never with tips off. Existing characters see it too.
- **All four squares behind a boss are marked.** The two far corners always counted and were not shown.
- **The glow on a card that a lesson is about can be seen.** A stronger rule in `fight.css` had hidden it, and the mark on cards of the kind you tapped, since 11.0.
- The encyclopaedia explains the corner, and no longer lists Boathook among the cards that get you behind: a drag turns a boss towards you.
A later session must know: `FT.wayBehind(S)` finds the way by playing copies (1 to 7 ms, 43 at most in node); `GUIDE.behind bossLine`, `did_back back_n` in the guide's state; `wayBack` in `c.js`; `tests/back.py` plays it for every class and is in `release.py`. No rule of the fight and no number changed.
Open: starting decks could get behind a boss with a hit left on about a third of boss turns, the Wakekeeper on 5%. The marks for small monsters still leave out their corners. Nobody new has played it.

## 11.0.1 (27 Dec 2026)
Why: the owner, playing a Steeplejack: "the thunder animation tracker thing down the bottom ... doesn't seem to light up". It showed only Thunder stored in rods, and a new Steeplejack has no rod, so it stayed dark while he played three cards and Thunder struck.
- **The Steeplejack's seal counts to Thunder**, rod or no rod: a lamp for each card played this turn, amber glass and "next card" when the next one brings it, a flare when it strikes, then "struck" until the turn ends. The lamps answer at once and do not wait for the board. With The Thirteenth Stroke it is amber from the first card on.
- What the rods hold is a small figure at the seal's corner; it breathes while more would be stored at End turn. Tapping the seal says how many cards are missing, and speaks of rods stored only to somebody who has one.
A later session must know: `FT.sig` of a Steeplejack also gives `nc next struck up rod`; `tests/thunder.py` plays it through the screen; `field.py` can be imported. No rule and no save changed.
Open: a Steeplejack without a rod still has no use for Charged Rods, his signature, until he owns Plant a Rod.

## 11.0 (27 Dec 2026)
Why: the owner played 10.0 and sent five large orders and a list of twenty-five smaller ones: `studio/eleven/ORDERS.md`, with the names every part uses. In one sentence: every escape costs something, every class has one thing of its own, a good turn pays for itself, people are at stake, and the picture says who will hit you. Characters of 10.0 carry on: no reset.
- **Step first, then play.** The free square ends with your first card. After that a step costs a breath. Squares that a card, a rig or a stone gives you stay.
- **You see who will hit you.** Your lantern falls on whoever will hit you if you end the turn now, and the rest stand dim, so most of the signs are gone. With Move open, small marks on each square say who could reach you there: claws for strikes, broken ground for a slam. The exact loss is shown for the square you touch and no other.
- **One signature a class**, from the first map. The Tallyman borrows a breath a turn on the slate, and a kill wipes the mark. The Smuggler hides one card a fight, and it costs nothing from behind. A burning monster that dies passes its fire to one beside it (Wrecklight). Cards that bring no Thunder wait in the rods (Steeplejack). Whoever a Wakekeeper raises keeps what that monster was good at. From the third map on, about one pack in three is one your class would rather not meet.
- **Three in one turn** give a breath and a card, once a turn. **No more than five are awake at once**: the rest wait at the edge and come in when there is room.
- **Bosses turn.** They still do not budge, but once a turn a shove, a drag, a false light or a decoy turns them a quarter, and what they are winding up goes with them: a charge runs the new way, rows change places, a call comes to nothing. Each of the thirteen has something to line up. Bosses up to tier 8 have less life.
- **Every find changes a card you own**, a little up to tier 3 and by more from tier 4. Whoever wears it has it on, and you can read it before you win it. You choose one of two cards after your first map and again after your second. The first stones of the tree hold a rule and not only an amount.
- **People in danger.** On about one map in four somebody with a name is caught by the water near a pack, for three turns. Reach them, or beat the pack in time, and a window lights in the harbour for good; they offer you a card, a helper or a favour. Fail, and you may meet them again among the drowned. There are twenty-four.
- **Look and sound.** Blows have a wind-up and a reaction in three sizes, the biggest kept for great turns, and finished builds play faster. The music is one theme in layers, each boss has an instrument, and Dot speaks twenty-two short lines. The harbour at night is a rendered picture with real windows.
- **Taps.** Nothing freezes the board, a tap while things move is kept or answered, and one that does nothing says why. End turn and Wake them stand apart, and End turn asks once more if you or your helper would fall.
- **The harbour opens one part a map**, and the request for an account has moved out of the way.
- **Words.** The first six maps teach in this order: play a card, Guard, step first, who is lit, your signature, shove or turn. A deck that cannot shove is taught to hit from behind. The encyclopaedia has pages for the signatures, turning a boss, three in one turn, lamplight, the marks of Move, what a leader wears, the cards you choose and all twenty-four people. Figures in Named items, small lines and dangers that were only true for a beginner now grow with you or are left out.
Numbers (bots, `studio/eleven/BALANCE.md`): new characters win 100, 97, 92, 88, 87, 93, 92% of maps 1 to 7; tier 16 is first won around map 56 to 73. Classes at a fair map lie between 88 and 98%. The Yard went from 88 to 100% and Round the Back from 63 to about 90. No turn without end was found: 22 cards at most.
- **After three players who knew nothing** (`studio/eleven/PLAYERS.md`): a boss hit from behind turns to face you; Burn, Poison or Bleed takes half a boss's life at most in one go, and he shakes off half of it once; deep floors no longer jump from no danger to certain death; every card and step you look at says what End turn would then cost; a found line always does something for you; a won map at your strength always leaves an item.
Open: `studio/NEXT.md`.
A later session must know: `T10` holds the new figures (`free most rush store debt`); `SIGS TAKES sigText` (fight_data.js) and `SIGX FT.sig` (fight.js) are the signatures; `S.soul` and `people.js` the people, `h.folk*` what became of them; `e.wears` the prize; `FT.threat` who could reach a square and `FT.stand` the exact loss there; `FT.turnsTo` which way somebody turns; `swing` and `astray` turn a boss; `S.foot` the free squares a card ends. All new hero fields are mended for old saves. In first.js the lesson is `EG.FIRST[n].les`, `or` is the one for a deck that cannot do it, and `MET` what Dot says when a thing is first there. `GEAR.fill` puts a character's figures into a text. Tests: `tests/lessons.js people.js loot.js taps.py`. Tools: `studio/eleven/tools`.

## 10.0 (27 Dec 2026): the whole way, from the first map to the deep floors
Why: the owner asked for 9.5 to be finished overnight. Brief: `studio/ten/BRIEF.md`; tonight's orders: `studio/ten/TONIGHT.md`; every measured outlier: `studio/ten/BALANCE.md`. Characters of 9.5 and 9.6 carry on: no reset.
- **The classes are closer.** The Tallyman won 59% of his middle maps where the others won 89 to 94. He was walked and dragged off his square by three bosses. Now Rooted allows one step a turn, **whoever is dragged or shoved keeps half of his Guard (everybody, once a round)**, Flensing Sweep hits harder and guards, Last Call costs nothing, and the Mill Wheel and Isolde are a little softer. The Steeplejack's Thunder and Safety Belt give less.
- **Strong pieces ask for something.** Turncoat needs a friend standing beside the one you turn. Kit Marlow wastes half his keg on one alone. Never Heard to Complain works once a fight for all your dead together. Ferryman's Coin gives 2 Might and a card, once a turn.
- **Weak pieces have a use.** Evil Eye marks everyone round its target. Plant a Rod and Burial at Sea give more. Compound Interest, Gull's Eye, Warm Feet and the Harbourmaster's Chain each have a rule their builds lacked (nobody can drag or shove whoever wears the Chain).
- **Named by cold players, one of each class.** The first hand always holds something to hit with. Those on their way are said from the moment a pack wakes, with how many and when. Burn and poison say that they work after the monsters have struck, and a sign says "then dies" over whoever strikes once more. Whoever lies at the far end of charts up to tier 4 always carries something. Embers have one name everywhere, those you cannot use yet are not dropped, and a refusal says the true reason. Skills says which card you know and do not play. Selling asks first.
A later session must know: `S.tug` (dragged this round), `S.walked1` (one step, for Rooted), `S.psaved`; rules `moor`, `sagain`. Gone: `guide.js`, `studio/board`, `studio/lab`, `studio/front/gk`.
- **Taps are safe.** A tap on a square that is not lit puts the card down and never walks; a tap meant for somebody who has just died is not a step. While nobody is awake a walk goes round those who sleep, if there is a way.
- **Whoever fights for you takes his Guard along** when he moves. Shroud says what each of your dead gets.
- **The way down begins where it is worth your time**: at any landing whose next floor would be easy for you. A power you turned down is not held out again while there are others. From floor 5 companies stand wider and a third of them comes a turn or two later, from a side that is shown.
- Embers are introduced when you have found your first.
What cold players said, good and bad: `studio/ten/PROGRESS.md`.

## 9.6 (27 Dec 2026): clear at a glance, and a fair start
Why: the owner played 9.5 as a new Tallyman and was far too strong early, mostly from Hooks Outward; did not know he had to pick tier 3 and then tier 4 charts, or what the shore was for; and missed what 7.0 had shown on the fight screen. Characters of 9.5 carry on.
- **Clear at a glance is back.** Over everybody awake a sign says what he does, for how much and what comes with it, and a thread runs from him to whom he finds; those that find you add up to what your own square says, before and after Guard. Hit, Guard, Move, Shove and Order stand under the board in a fixed order: touch one and every square or card of that kind says what End turn would then cost. None is marked as best: the first version put the best result on the button, and a cold player stopped thinking and looked for "lose 0". While you look at a card or a square, signs, threads and total show what would then be. A dark card says why, breath says what keeping it is worth, and where the undertow or a harpoon will leave you is marked.
- **The start is fair.** Hooks Outward hurts only those a card of yours hit that turn, and gives half until you have Rooted (a bot that only guarded won 98% of tier 2 maps with it; now none). Guard cards give 60 to 100% more and blows are harder to match, so leaving Guard cards out costs about 20 points. Keep the Count spends half of your Guard, unless you have Rooted: a cold player won everything with it and Stand Fast. Nobody shoots from behind cover for ever: after three turns without a shot he comes looking. The last of a pack runs at turn 12.
- **The way on is marked.** The chart that moves you on says so and why, and you are never without one you can use. Charts, letters, dangers, the Long Marsh, the Market, lures and Soundings open one after another, each with one card: what it is, why you want it now, and a button that goes there.
- **The first six maps teach by doing**: the lesson stands at the top of the fight until it has been done, its cards glow.
- The encyclopaedia opens at any monster, card, item, rig or word you touch, also in the middle of a fight. Lures and Rough marks are explained. A letter always pays something your class can use. The rope of the way down has a picture and says what going on would mean.
- Fixed: hiring was called for on Skills and done in Gear; other badges that did not clear; the fourth card on Skills under the menu in a browser with bars; an order given in the last turn of a fight carried into the next; guests with tips on were never asked to make an account; a mission's prize lost by falling on the way home.
- Below floor 16 of the way down (new): strength nearly stands still and dangers pile up, the same ones for your character every time; from floor 18 each landing gives Bell Bronze, which makes one item out of two Named ones, and one of two Named items; the deepest floor of each build is kept.
A later session must know: `GOAL.ensure moves moveSay`, `GUIDE.due heard lesson offers saw`, `studio/ui/work/{blend,word}.js`, `DOWN.deeps build_ blend`, `it.u2`, tests `mission.js book.py`. Tonight's orders: `studio/ten/TONIGHT.md`.

## 9.5 (26 Dec 2026): stand your ground, an early look at 10.0
Why: the owner chose the board (`studio/board`) over the old fight, and asked for this early version to be live while 10.0 is finished. His brief: `studio/ten/BRIEF.md`. The design: `studio/ten/DESIGN.md`, every figure in `studio/ten/TABLES.md`, how the parts fit: `CONTRACT.md`, what is done and what is not: `PROGRESS.md`.
**Everybody begins again.** The owner chose a forced reset over converting characters (`SAVE_GEN` 10). Old characters are kept where they were and never written to; the branch `release-9.0` still opens them.
- **A new fight.** A board of 7 by 8, all of it on the screen. Three breath for hitting, guarding and walking, one free step. Strikes find you, slams hit the ground and whoever stands there. Guard belongs to your square. From behind, double. Whoever sleeps is hit from behind. End turn says exactly what you will lose and where it comes from, and Undo works until you see a new card. Nothing is rolled after the deal.
- **Six kinds of card, two of each**, and a line on every found item from tier 4 that changes one of them. 59 cards, 22 rigs, 99 card lines, 76 Named items and the nine Kept, each with a rule.
- **A new tree**: 15 places, 90 stones that each change a rule, 15 great ones. Taking back is free.
- **One hired hand** with a job, gear, stones and one order a turn. Six to hire. The Wakekeeper has his dead instead.
- **Packs break**: weaker ones run when half are down, and drop what they carry.
- 21 monsters, 6 rivals and 13 bosses in strikes and slams, 20 dangers that change how you fight, open shores, missions, three other aims for charts and the way down on the new rules.
- **The sea still goes back.** Every place on the shore has a fixed strength, winning a chart of a tier you have never won uncovers the next ones and shows you which, places still under water say what opens them, each pays one named prize the first time (mostly gear for the hired hand), and one ladder with one Next line covers charts, places, bosses, gates and the floors of the way down (`goal.js`, `ladder.js`, `tests/sea.js`). It had been lost in the rewrite (an instruction to the helper said "at the tier you choose"); the owner noticed.
- **Gone**: the old fight, crew cards, knacks, inks, quality, resistances, critical hits, evasion, ward, ascendancies, jewels, Rip Glass and Auto.
A later session must know: rules in `fight_data.js`, `fight.js`, `shore10.js`, `build10.js`, `run10.js`; the fight screen in `studio/ui/work/c.js` and `studio/fx/src/6_ten.js`. `node studio/ten/tools/smoke.js` plays every card, line and stone; `gates.js` measures the brief's gates; `tests/session.py` plays the first maps of each class through the real screen.
Judged by two cold players so far, both on the Tallyman (`studio/ten/PROGRESS.md`). Open: everything in that file under Next.

## 9.0 (26 Dec 2026): further out, further down
Why: the owner played 8.0 and did not know what he was doing on the Marsh or why, saw no link to charts, never wanted Gear, Skills and Tree as places, and did not know the Fathoms existed. His brief: `studio/descent/BRIEF.md`. The design, who argued what, and how we would know it is wrong: `studio/descent/DESIGN.md`. In one sentence: **charts make you strong enough to go further out, and going further out leads to the way down.**
- **One honest number.** You, every chart, place, boss and floor have a strength on one scale, that of the chart tiers, and five words say how a thing stands to you: Weak, Easy, A fair match, Hard, It would kill you. They come from how often a careful player fell in 1,620 measured cases. The Damage figure is now about what you deal in a turn (it was up to ten times too high).
- **A fall tells you why**: what hit you, and the one or two things that would have helped most.
- **Shores have fixed strengths.** No tier to choose. **Win a chart of a tier you have never won and the sea goes back**: a place that lay under water comes up, and you are shown it. Each place gives one named prize the first time. Weak ground pays little or nothing.
- **One ladder** of everything there is: beaten, next, out of reach, what each gives and what opens it. One line, "Next", is the same everywhere and takes you there; under it the question the story leaves open.
- **The way down** (from tier 4) takes the place of the Fathoms: a drowned street with its lamps lit, one room a floor, one life, your whole build, no Auto, and the cold takes a tenth of your life at every door: only rest, landings and flasks give it back. Nine powers that bend the rules, two doors after every floor, a boss at every third, and there a rope: go up with the bag, or go on and stake it. Five prizes charts cannot give (Keepsake, Keel Nail, Pilot’s Pen, Second Sailing, Cold Chisel). Old Fathom depth counts: Fathom 1 is floor 17.
- **A story**: Dot’s cards as the sea goes back, a line for every place and floor, and "What you know so far" on the Character screen. Nothing of it during a fight. `studio/descent/STORY.md`.
- **No free way out**: a fight is written down exactly as it stands, on charts, shores and below. Close the page and you come back to the same turn.
- Strike and Shove beside the fight now do it, where they only showed the monster; Call asks before it brings a pack. The sea "reaching you" is no longer said where there is none.
- **Gone**: the choice of shore tier, Gear, Skills and Tree as places, what washed ashore, corners that climb, the endless mission, the second and third bonus for calling, the Fathoms and their Auto.
A later session must know: `might.js` (strength; numbers in `A`), `down.js` (the way down; `K`, `POW`, `PRIZES`), `story.js`, `snap.js` (a fight as plain data; anything new that a fight remembers must survive it: `tests/snap.js`), `studio/ui/work/{ladder,deep,tale}.js`, `further.css`, `deep.css`. `h.sea` is the best tier really won, `h.down` and `h.tale` are new, all mended for old saves. Whoever wraps `fight` or `mapGo` must pass every argument on, or a fight taken up again starts afresh. Tests: `tests/down.js`, `tests/snap.js`, `studio/descent/tools/resume.py`. Measuring: `studio/open/fair.js`, `studio/descent/tools/floors.js`.
Measured: falls by a careful bot against the words, 1,620 cases (`might.js`); shores pay about 85% of a chart of the same strength in salt and experience, and little gear; bots going down win 5 to 7 floors in 23 to 43 turns and seven in ten fall to a keeper (`floors.js`). Fun was judged by thirteen cold players in a real browser at 690x735, all five classes: `studio/descent/cold/`, and what each round changed is section 9 of the design.
The live version before it is kept as the branch `release-8.0`.
Open: see `studio/NEXT.md`.

## 8.0 (26 Dec 2026): open shores
Why: the owner: maps feel like "kill, forward, kill, forward, boss". He wanted maps to be like strikes in Destiny, one thing among others, and beside them bigger open areas that loop, where a build can be let loose, with events, much harder enemies and missions, all one picture with the endgame. The design, who argued what, and why: `studio/open/DESIGN.md`.
- **Two open shores**, under Set out beside your charts. No chart, no cost, no end, no water behind you. You choose the tier, up to the best you have won. **The Long Marsh** opens after 7 won maps, **the Ribs** after 18 (and after a visit to the Marsh).
- **Crowds** of 7 to 9 weak monsters, guards where the loops meet, and a plan that shows who sleeps where and what they carry. Places fill up again as you clear others.
- **Call**: in a fight, one button brings the next pack to you. Called while four or more still stand it is worth 25% more, and 50 and 75% for a second and third in the same fight, which also hit harder. One more monster swings each turn while they live.
- **The burial party** (Marsh) carries a coffin from place to place and grows. **The bell** (Ribs) brings a crowd from every side, up to three times, for more each time. Fall, and it is empty.
- **Hard corners**: Coll Braddock at the Ferry and Silas Oake at the Skull, four tiers above you, each a tier more after every win.
- **Gear, Skills and Tree are landings** you can jump to, with a lantern that heals. **The bar at the foot works from anywhere** and brings you back to the same square. In a fight the menu opens the same five to look at, with the fight frozen. Leaving a fight costs a rope, like a fall.
- **Missions**, one at a time, no expiry: shore, then a chart that is given to you, then the shore again, changed for good. Four told once, one that goes on for ever. You see the three rewards first and choose one.
- **Every won chart feeds the shore**: something washes up there.
- **Three things a chart can ask for instead of a boss** (about one in three, from 7 won maps): **Strip the wreck** (crates that pay more and bring the water up; get to the jetty), **The runner** (a rival with three pieces of gear who makes for the far end twice), **Hold the winch** (one place, wind it 13 times while they come).
A later session must know: `open.js` holds the shores (numbers in `K`, places in `PLACES`), `aims.js` the three aims, `studio/ui/work/wide.js` and `open.css` the screens. `C.W.fmt === 'open'` is an open shore, and the window slides sideways too (`W.ox`). What a character has done there is `h.open`, mended in `OPEN.mend`; a chart may carry `aim`, `who`, `ms`. Old saves need nothing. Tests: `tests/open.js`, `tests/aims.js`. Tools: `studio/open/compare.js` (shore against maps), `studio/open/shot.py`.
Measured with the careful bot, all classes, tiers 5 and 10: kills a turn 2.0 to 2.8 times a plain map, three or more at once 4 to 6 times as often, experience about the same, pay about the same as a plain chart. A rolled chart pays more.
Released 26 Dec 2026 after the full checks. The live version before it is kept as the branch `release-7.0`.
Open: see `studio/NEXT.md`.

## 7.0 (25 Dec 2026): clear at a glance
Why: the owner, on his Fold, could not move the view and make it stay, notes covered the monsters they were about, and the Skills screen did not show what could be changed. Then: make the player's options, his breath, his crew and the enemies' blows plain in the interface itself, not through Dot. The rules: `studio/feel/CLEAR.md`.
- **The view stays where you put it.** Drag up or down, tap or drag the strip, wheel or arrow keys, the whole length of the shore. Taps work from there. "Back to you" brings it back, and so does anything you do. It leans ahead by itself when a pack sleeps in sight.
- **Notes keep off the fight**, and shrink when there is no room. Dot steps back while one is open.
- **A sign on everybody who threatens you**: what he does, for how much, what comes with it, and a thread from him to you. The signs add up to the total.
- **Ways out as buttons**: step clear, shove, the card or crew that helps most, with the price and what you would still take. Free strikes and idle crew are offered too.
- **Breath** shows how much it braces you, before and after the card in your hand; a tap shows the table. **Second Wind** shows what it gives and how near it is, and is a moment when it comes.
- **Dark cards say why.** Crew cards say what each is for. The note on a monster says what to do about him.
- **Skills is one screen**: the whole build on one side, what you are changing on the other. On a phone the list comes first.
- **Fold and small tablets** have their own layout of every town screen. One lit button a screen; badges beside their words; "You give up" above the figures.
- **Fixed: The Rod stopped the fight.** With a Steeplejack's Rod on the shore the monsters' turn threw an error in every browser (`globalThis.STORM` is not there for a `const`), since 5.0. The rule tests run in node, where it is.
No rules, numbers or saves changed. A later session must know: `clear.js` is a new part of `ui.js`; `F.pk0` is now any number of rows; `FORE.threat` also gives `by`, `FORE.after(C, key, f)` is what a turn would cost after f; never write `globalThis.X` for something declared with `const`. New checks: `tests/ways.js`, `tests/clear_ui.py` (six minutes), `studio/ui/fit.py`.
Released 26 Dec 2026 after the full checks. The live version before it is kept as the branch `release-6.1`.
Open: not felt on a real Fold. Many signs at once can still cover the heads of a crowd at the top of the field. Long gem lists scroll.

## 6.1 (25 Dec 2026): Auto goes no deeper than you have won
Why: Auto was opened by the place alone, so one win at a low tier let it play that place at tier 16 with dangers, for full pay. The owner asked for the rule below.
- **Auto plays a place up to the highest tier you have won there yourself.** Win there at a higher tier and the end of the map says "Auto can now play X up to tier N".
- **Gates, the Gravetide and their Spring Tides are always played by hand.** The Fathoms keep Auto.
- Characters from before start at each place's own tier: the tier of past wins was never kept.
A later session must know: `h.done[id]` now holds the best tier won (an old 1 means the place's own tier); it is still only ever tested as true or false elsewhere. `autoTier` and `autoOk` in engine.js are the one rule. Dangers are not looked at, a run with no boss does not raise the tier, and pay under Auto is unchanged.
Open: Auto wins about 3 plain tier 16 maps in 4 or better (12 runs a cell, `tests/value.js high`), so whether hands-off farming pays too well is still to be judged. Whether the Fathoms should keep it is the owner's call.

## 6.0 (25 Dec 2026): every blow counts
Why: the owner, after 5.2: "I just don't quite enjoy the actual game play enough ... i currently just bash my way through and soak damage without realising how it happened." He asked for an expert's pass on how it feels to give and avoid damage, level up, get gear, build and choose an ascendancy, before any rethink of the rules. What was found and the rules of feel: `studio/feel/DESIGN.md`.
- **The monsters strike one at a time.** Whoever is about to hit you is lit, the rest go dark, only his squares stay red. The figure is as big as the hurt and has his name under it. What does not concern you is over at once. The next hand is dealt when they are done. A tap hurries them.
- **Dodging pays.** Every blow that was meant for you and lands where you no longer stand makes your next card hit 25% harder, up to 75%. You see it the moment you step clear ("safe, +50% next card"). Taking one with breath kept to brace gives 30%, once a turn. Taking one without gives nothing (it used to). The Tallyman gets his either way.
- **Red hurts and nothing beside it does**, except round the blows of bosses, rivals and rares: they shake the ground, drawn in amber, and softer than before.
- **Far fewer numbers.** Figures stand only on squares where a blow lands, and over each monster a card would hit. The card's note is one or two lines; "Why" has the rest.
- **After their turn, one line**: what it cost, who did it, what you dodged. **A fall stops the game** and says what did it.
- **Hits have weight** by how much of him they take. Two or more killed with one card is called out.
- **You level up on the shore**, the moment you earn it: life and ward are full again. A line of experience runs along the top of a fight.
- **A level is a moment**, with what it opened as things with pictures. The end of a map answers one question at a time: the bar fills, what opened, your ascendancy, the loot.
- **The ascendancy opens by itself** when you earn it, full screen: two ways to compare, the choice, the change in your portrait, and the first upgrade at once. It was a line of text and a list on the fourth tab. The Class tab shows both from the start.
- **Gear lands.** Each piece flies to its place and Damage and Toughness count up. An item that costs more than 8% of the other figure is "a trade", and "Wear upgrades" leaves it for you to decide. The tree lights stone by stone and names three directions. A gem shows the card before and after.
- **Fewer, bigger blows.** At most two ordinary monsters swing at you in one turn (three from tier 9), each 45% harder; the others wait, and go first next time (`BOARD.T.turnsAt`, `lean`).
- A staggered boss no longer shrugs off a big turn. Playing one skill over and over stops getting weaker at 55%, not 40%.
- Found by a cold playtest and fixed: **you could be drawn on a square you were not standing on** after Walk on (very likely part of why blows made no sense); a boss drawing back read as "safe"; the last stretch to a boss had no Walk on; first gems on offer now always help; no boss twice running in the first maps.
A later session must know: `tell`, `slip`, `tale`, `sum`, `xp` and `level` are new events (engine.js, board.js), staged in `studio/fx/src/6_feel.js` (`FEEL` holds the timings). `HOLD` in engine.js has the percentages. `h.xp` is paid during the map (`C.xpPaid`), so `settle()` pays only the rest. `opensAt()` is the one list of what a level opens. Levels on the shore are off in tests unless `Combat.live` is set, and on the taught maps. `studio/feel/film.py` films a fight on its own clock, a frame every so many ms: use it for anything that is about time.
Open: whether it is fun is for the owner to say. Not felt on a real phone. The damage compression and the honest damage figure are still to do (`studio/NEXT.md`).

## 5.2 (25 Dec 2026): drowned bronze
Why: the owner liked 5.1's pictures and layouts but found its menus "clean" and plain, "full circle". Shown three materials on one screen, he chose drowned bronze, and asked for a typeface of our own.
- **Every part of the interface is cast bronze**, modelled and lit like the monsters: sheets, buttons, sockets, cards, the life and breath portholes, badges, switches, the rail along the foot of the town.
- **The passive tree and Soundings are portholes** joined by bronze rods: dark sea in them until they are yours, then your lantern. Keystones are ship's wheels.
- **What a thing is worth is the metal it is set in**: iron, pewter, brass, copper, pearl.
- **Gravetide Bronze**, a display typeface drawn for the game, and Gravetide Text to read by.
- **A new title picture** in those letters.
No rules, numbers or saves changed. A later session must know: `bronze.css` is linked last and wins over `skin.css`. The parts are made by `studio/art/bronze`, the type by `studio/type/src`. Read `studio/creative/BRAND.md` first: it says what was turned down and why.

## 5.1 (25 Dec 2026): one lantern, deep water
Why: the owner said the board and the monsters look great while everything round them was "super bland", "a good game trapped in a basic border". A first redesign was turned down as "made in the 90s, a bit word art". He asked for the standard of a modern AAA game on every screen, then for the same from the pictures, the sounds and the music. No rules, numbers or saves changed.
- **A new face.** The title is a rendered scene: GRAVE over black water, TIDE in its reflection, one lantern between them. New icon, loading screen, link picture and opening story.
- **New type and one quiet interface.** Viaoda Libre for names, Hanken Grotesk for the rest. Near-black depth and light in place of slate, borders and red paint. One bone-coloured button a screen.
- **Light over water**: the main button, the chosen tab and place names carry the title's broken reflection, and it ripples when you press.
- **A real sea chart**: an archipelago seen from the air, with lit towns, made from the game's own chart points. The passive tree and Soundings are glass beads in deep water, lit from inside when you own them. Both are sharp at any zoom.
- **The fight fills the screen.** The shore runs on under your cards. The boss has his name over one thin line of life. Flat, clean numbers. No painted outlines round figures.
- **Laid out for each screen**: phone, tablet, ROG Ally X, desktop, and a phone on its side. On the wide ones every screen shares one left and one right edge, and the picture runs up behind the header.
- **A score**: title, harbour, three shores, bosses, victory and defeat, all in one key.
- **Real recorded sound** in place of the synthesiser: 102 sounds in 273 versions, a voice for every boss, ambience for each place.
- **New renders of the whole cast**: bosses, rivals, monsters, heroes, crew, crew and skill cards, items and Named items, with studio light and finer materials. The five class portraits, the inks, tinctures and keys were only regraded, because their scenes are missing.
- Fixed: the drop-target outline leaked on to notes; the first lessons' boss marker.
A later session must know: `skin.css` is linked last and holds the 5.1 look and every layout; edit it directly. The canvas now runs on under the hand (`Hc` in `4_field.js` is the canvas height, `H` the field's). `audio.js` plays files only (`assets/snd`, `assets/mus`, `loops.json`); sources and rebuild steps in `studio/art/audio/SOURCES.md`, the score in `studio/art/key/MUSIC.md`. `studio/aaa.py` is the render pass for all art, switched on in `kit.py`.
Open: nobody has listened to it but by measurement; not run on a real phone or on Safari; the canvas is larger than in 5.0, so watch speed on phones.

## 5.0 (25 Dec 2026): the shore
Why: the owner asked for fights that mean something instead of crowds that die to one area card, for the feel of running a map, for rare drops that matter to the build, and for classes balanced by experts who play them. Five class experts and a loot lead played 4.0, invented formats, built three in rules and played all three. The shore won with every one of them. Five fresh experts then played it cold, twice, and changed it both times. Decision and rules: `studio/fight/DECISION5.md`, `WORLD.md`. The papers: `studio/balance/`.
- **A map is one shore that you walk**, 7 squares wide and 25 to 45 rows long, seen through a window 8 rows high. Packs of 3 to 5 are asleep in it from the start. They wake when you come within two squares, when a card reaches them, or from the noise of a fight that lasts. The first card on a pack hits the monster you aim at 40% harder. The tide comes in behind you. Forks have a hard side that pays.
- **The boss is there from the start**, asleep at the end. His first blow is shown when he wakes. He cannot be emptied in one turn: past 30% of his life lost in a turn, a quarter of the rest gets through.
- **A blow catches you in passing.** Beside a red square you take part of it, never more than a third of an ordinary life. Two squares away, nothing. Your own square says exactly what ending the turn will cost, and walking, bracing, shoving or killing always cuts it. Stand on the red, live, and your next card hits 30% harder.
- **Life matters now.** Big blows are softened by what is usual for the tier, not by your own life, so more life is worth having.
- **One figure for damage**, on squares, over bosses and on the life orb: what you will really take, bracing counted.
- **The ground has rules**: rock, deep water, oil, shallows, ice, vents, spores.
- **Every Found item has a line that changes how you play**, and only three or four lines.
- **Far less loot, and you see it before you fight for it.** A leader wears what he drops. The item says what it does for your build. From tier 5 your first boss offers three Named items, each for a different build of your class.
- **All five classes reworked.** Wrecklight: bait, oil and fire that jumps. Steeplejack: every third card is Thunder, with rods and clouds. Tallyman: borrow, owe, and wipe the slate with kills. Smuggler: hide a card, strike from behind, call the poison in. Wakekeeper: raise a monster on its own body and he strikes the way it did. New skills, crew, knacks, Named items and a reworked tree, each with its own picture.
- **Builds come online in steps**: a gift or a rule at nearly every early level, a second and third main card on offer from maps 4 and 9, a notable by the sixth passive point.
- Playing the strongest card at the best target no longer carries a class, the Wakekeeper included.
- At most two new charts a map; 24 held.
- **Characters start again.** Those from before 5.0 cannot come along. The game says so once, shows who they were, and keeps their names in Settings. Settings and accounts stay.
A later session must know: `world.js` (where everything on the shore is, waking, tide), `ground.js` and the five `cls_*.js` files are new and are loaded in that order (see `index.html`). All scripts share one global scope: two files must not declare the same top-level name. `Combat.aimed` says who the first-card bonus is for. `Combat.bossTakes` limits a boss's loss a turn, and the kill skull asks it. `SAVE_GEN` in engine.js is the character generation.

## 4.0.2 (25 Dec 2026)
- New players could get stuck in their first map. A lit square, or a crew member, that stood behind another figure could not be tapped: the figure in front took the tap. The square under the finger is now asked first (`pickAt` in `studio/fx/src/6_board.js`), and Dot's ring round a crew member sits on their square.

## 4.0.1 (24 Dec 2026)
- A new Smuggler could get stuck in the first fight: an aim that hits nobody now snaps to the nearest one that hits somebody, for every card.

## 4.0 (24 Dec 2026): on the board
Why: the owner said it "feels like just spamming cards kills enemies" while the grid went unused, that he wanted combos that reward you and a build that "comes online", and that it should feel more like Duelyst. Plan and rules: `studio/fight/DESIGN.md`.
- **You stand on the board.** Six by six squares. One free move a turn, one free strike at something next to you, a shove for 1 breath. Moves can be taken back.
- **Red squares.** Every monster shows where its blow will land. Step off and it misses. Whoever stands there is hit, monsters too. Every kind of monster has its own shape, and so does every boss move.
- **Cards have a reach**, and some push. Air pockets give breath. Once a turn a card can be swapped.
- **Crew**: ten people you put on the board and command, or leave to act by themselves. Three places (level 1, 6, 14). The Wakekeeper's dead now stand on the board too.
- **Knacks**: sixteen rules that go off by themselves and set each other off. Five places (level 3, 8, 15, 24, 34). Second Wind fills from combos as well as kills.
- The Skills screen shows every crew member and knack, found or not, and what each does.
- **The same skill twice in a row hits 25% weaker each time** (`REPEAT`), until you do anything else: another card, a strike, a shove, an order.
- Kill skulls are now certain kills. Bosses are a little smaller and stand on their own squares.
- Stay over one wave too long and the tide comes in: monsters hit harder, then the water hurts you too.
- Bosses' side effects (hush, levy, rot, drain) only work if the blow lands on you.
- Toughness reads lower than in 3.1 (up to a third for heavy armour), because blows are bigger and can be stepped away from.
- Fewer, tougher monsters. Loot and experience for a whole map are about what they were. Bracing is 30, 50 and 65%.
- New first session, help pages and figures: five characters, ten crew, three raised dead, all seen from behind.
- Characters from before 4.0 are given the crew and knacks their level has earned (`IT.migrate`).
A later session must know: `board.js` (where everybody stands, blows, monsters' turns, threat) and `crew.js` (crew, knacks, commands) are new and load after `items.js`. `BOARD.squares()` is the only place that says where a blow lands. `CREWB.fire()` is the only way a knack goes off. Crew and knack ids live in `h.gems`, `h.skills.crew` and `h.skills.kn`; never rename them. `C.grid` holds -1 for you and -10 and below for your own.

## 3.1 (24 Dec 2026): the new bosses in their own bodies
- The Town Council, the Dredger, the Mill Wheel, Isolde Without Shore and the Furnace Below: final art, movement, special effects and voices.

## 3.0 (24 Dec 2026): one world
Why: a friend loved the fights and cards but found "lots of other stuff going on that felt complex". The owner agreed, and asked for a proper brand, less cringe, one consistent look and far more enemies.
- **One new thing a map.** The harbour opens over ten maps, one part at a time (`studio/front/GUIDE.md`). Dot, who runs the winch, explains it plainly.
- **Simpler screens, same depth.** Set out is a place, its danger and one button; charts, embers and lures are under Prepare. Gear, Skills and item sheets keep their detail behind More and Details, which remember how you left them. New passive tree, Character, Letters, Market and Collection screens.
- **Our own brand** (`studio/creative/BRAND.md`): the tideline. Gravetide Display (drawn for the game) and Gravetide Text, a carved wordmark and icon, new key art, slate panels, one red button, the line that rises when you set out and drains when you come home, a four-note motif.
- **One world.** Battlefields regraded with wet, mirroring ground; monsters have reflections; rooms, portraits and charts share one light. Dot is sculpted like everyone else.
- **Every line of text rewritten.** Plain instructions; the stories of Hob Lantry, Ansa Crewe and Mr Pellow told in order along the chart.
- **12 new enemies, 16 formations, 3 new bosses**, and two gate guardians with bodies of their own (`studio/creative/ROSTER.md`).
- Old characters carry over whole. Guests' characters move into an account when they sign in.
A later session must know: `--p1..--p3` are backgrounds, not colours. `studio/ui/type/logo.py` makes only the flat marks; the rendered wordmark and icons come from `studio/art/logo/`. `h.ui` and `h.hb.pr` hold which drawers are open; `h.gd` is version 2. `studio/out/` is scratch and not kept.

## 2.1 (24 Dec 2026): accounts, menus, first session
- Title screen, eight named save slots, character creation, one menu everywhere, settings in one place.
- Accounts through Firebase (Google, or email with password). Each person has their own salvors on any device. Playing as a guest still works, and a guest's salvors can be brought into an account.
- The Hero tab is now Salvor: Overview, Progress (goals, chart ladder, collections, records, journal), Numbers, Trade.
- A taught first session: the voice on the rope. Starts in a fight, opens the menus one at a time, and leaves a "Next" line that carries on after the lessons.
- The workshop (`studio/`) moved into this repository.

## 2.0 (24 Dec 2026): endgame overhaul
- Charts you roll and bait, a 109-point sea chart, 43 letter sets, 9 Kept, 6 rivals, the Harbourmaster.
- 182 modifiers in 8 tiers, 26 inks in 4 grades, appraisals, bench, tinctures, 57 uniques with their own art. An 800-node tree.
- Brace: breath kept at the end of a turn softens blows. Every menu rebuilt as a place.
- Balanced by a team of six. Results and open points are in `studio/HANDBOOK.md`.

## 1.0 (23 Dec 2026)
- First playable version: 5 trades, skills, supports, tree, 16 tiers, WebGL battlefield.
