# Reading the board (28 Dec 2026)
The owner: "It is not obvious what would be the resulting resolution of actions for given movements, like at what point you are no longer in range." This replaces the order of 11.0 that the exact loss shows only for the touched square.

## What others do
| Game | What it does | What we take |
|---|---|---|
| Into the Breach | Every blow is on the ground before it lands, with its figure. Nothing is hidden behind a touch | The ground answers, not the heads |
| Fire Emblem | One wash for everything that can reach you, with one edge. Touch one of them for his own field | One edge line. A field for each monster |
| XCOM 2 | A square says before you go there whom you would see and who would see you | Threads from the square you touch, not from where you stand |
| Fights in Tight Spaces | Each square you may step to says what it would cost to end there | The loss on the square, played out by the rules |

## The question at each moment
| You | The question | The answer |
|---|---|---|
| touch nothing | Where am I safe? | The ground: washes, one line, figures |
| touch a square | What happens there, and why? | You as a ghost, who finds you there, who misses, how they walk |
| touch a monster | How far does he reach? | His whole field with one outline, and his walk |
| aim a card | Who no longer hits me? | His figure struck through, and the ground as it would be |

## The grammar
**Ground says what happens to you. Heads say what somebody does. Lines say who and whom.** Nothing is said in two places.
| Mark | Means | Never |
|---|---|---|
| Pale sea light on a square | You can step there and it costs no life | |
| Dull red wash, small figure | You can step there; the figure is the life you lose if you then end the turn, Guard counted. The more, the darker | without the figure being true. Left out where a body in front hides the ground |
| Dark red, a skull | You would fall there | |
| **The one bright line** | Where safe ground meets ground they reach | round anything else |
| A drop with a number | Breath it costs to step there. While Move is open, squares that cost none say "free" | |
| Red with a hard border | A slam that lands when you end the turn | for a strike |
| Hatched, a 2 beside the figure | A slam that lands later | |
| Amber field, one outline | Everywhere the monster you touched can strike. Dashed: not this turn | at rest |
| Dashed amber box | What a keg would hurt | |
| Filled red plate over a head | He hits you, for so much | |
| Outlined plate, a glass and a number | He winds up, so many turns | |
| Struck-out figure | He hits you now, and no longer would | at rest |
| Small grey sign, no plate | He would strike and reaches nobody | |
| Round sign | He helps the others: arrow stronger, cross heals, horn calls | |
| Thin thread | From whoever strikes you, over a distance, to where you are looked at | from all of them at rest |
| Dotted red way | How he walks before he strikes | at rest |
| Whole green line, a ring | Where the one you hired walks, and whom he strikes | for a monster |
| Red plate "Falls" | The one you hired falls if you end the turn. Under the board: to whom | left out for want of room |
| "from behind", "asleep" or "unhurt" with ×2 | Why this hit counts more. The nearest of each kind in words, the rest only ×2 | on another figure |
| A thick bronze band round squares | What the map asks: end your turn there. As many pieces as turns are asked, one lit for each done | for anything that hurts |
| A plaque on the edge of a base | Who somebody is: Captain, Runner. The only words at rest, besides the state of the winch, the wreck or the boat | for figures |
| Four short orange marks round somebody's feet | He keeps the winch from turning | |
| Amber lines from the captain | To each of his, while his order is read, and for a moment when they wake | at rest |

## Calm
At rest there are no words on the board and no ways of theirs. Colours are light on wet stone: the washes are weak, the line is thin and sharp, figures are bone. Gone: the claws and broken ground of Move, the dots on every square, the slam's figure on squares that already say what you would lose, the Guard sum on your own plate (it stands under the board).
**Detailed and simple.** The owner: "It would be good to have a button that toggles between detailed and simple." The eye at the top, or V, remembered in `DB.fig`. Simple: washes, the line, plates of those who hit you, your own tag, and all that will hurt later: every slam with its hatching and its count, whoever winds one up, a keg that goes off. Left out: figures on squares you could step to, helpers, whoever reaches nobody. Detailed: all of the table. A touch is answered in full in both, and Move shows the figures in both. Until somebody has chosen: simple on the first six maps, detailed after.
A loss is never below nothing. What a beaten company gives back is said as gain on End turn.
Every figure is `FT.stand`: the step and the end of the turn played on a copy. `studio/ten/tools/field.py ground` holds it against what really happens.
