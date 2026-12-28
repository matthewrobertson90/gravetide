# Gravetide sound: where it comes from and how to rebuild it

Every sound in `assets/snd` is cut, pitched, layered and placed from the recordings below. **All of them are CC0 1.0 (public domain)**, each checked at its source: nobody has to be credited, but here they are.
A few pure sine drops under the blows, faint partials under the bells, and the rooms (impulse responses) are calculated, not recorded.

| Collection | Taken from | Licence |
| --- | --- | --- |
| VSCO 2 Community Edition, Versilian Studios (Sam Gossner) | https://github.com/sgossner/VSCO-2-CE : bass drum, contrabass | CC0 1.0 |
| Versilian Community Sample Library | https://github.com/sgossner/VCSL : bowed vibraphone, gong, wine glass | CC0 1.0 |
| Field recordings from Freesound, chosen from FSD50K one by one for their CC0 mark (table below) | https://github.com/RezAIT00/rezsfx `packs/field` | CC0 1.0 each |
| Boat by Falcet (https://freesound.org/s/439365/), Stream by gluckose (https://freesound.org/s/333987/) | https://github.com/rafaelmardojai/blanket | CC0 1.0 |
| Fantasy Weapons and Apparel SFX Library, Vehicle (19 files) | https://opengameart.org/content/fantasy-weapons-and-apparel-sfx-library (through rezsfx `packs/game`) | CC0 1.0 |
| 33 metal clang sounds from cast iron pans, bart (19 files) | https://opengameart.org/content/33-metal-clang-sounds-cast-iron-pans (through rezsfx `packs/game`) | CC0 1.0 |
| 25 CC0 mud sfx, rubberduck (19 files) | https://opengameart.org/content/25-cc0-mud-sfx (through rezsfx `packs/game`) | CC0 1.0 |
| 40 CC0 water / splash / slime SFX, rubberduck (17 files) | https://opengameart.org/content/40-cc0-water-splash-slime-sfx (through rezsfx `packs/game`) | CC0 1.0 |
| 100 CC0 metal and wood SFX, rubberduck (11 files) | https://opengameart.org/content/100-cc0-metal-and-wood-sfx (through rezsfx `packs/game`) | CC0 1.0 |
| 50 RPG sound effects, Kenney (11 files) | https://opengameart.org/content/50-rpg-sound-effects (through rezsfx `packs/game`) | CC0 1.0 |
| 75 CC0 breaking / falling / hit sfx, rubberduck (10 files) | https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx (through rezsfx `packs/game`) | CC0 1.0 |
| Impact Sounds, Kenney (10 files) | https://kenney.nl/assets/impact-sounds (through rezsfx `packs/game`) | CC0 1.0 |
| RPG Sound Pack, artisticdude (6 files) | https://opengameart.org/content/rpg-sound-pack (through rezsfx `packs/game`) | CC0 1.0 |
| Swish - bamboo stick weapon swhoshes, qubodup (5 files) | https://opengameart.org/content/swish-bamboo-stick-weapon-swhoshes (through rezsfx `packs/game`) | CC0 1.0 |
| Fantasy Accessory SFX Library, Vehicle (4 files) | https://opengameart.org/content/fantasy-accessory-sfx-library (through rezsfx `packs/game`) | CC0 1.0 |
| Fantasy Sound Effects (Tinysized SFX), Vehicle (4 files) | https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx (through rezsfx `packs/game`) | CC0 1.0 |
| Water Splash and sand footsteps, Peludo (2 files) | https://opengameart.org/content/water-splash-and-sand-footsteps (through rezsfx `packs/game`) | CC0 1.0 |
| underwater or space engine rumble, gmason (1 files) | https://opengameart.org/content/underwater-or-space-engine-rumble (through rezsfx `packs/game`) | CC0 1.0 |
| Electricity Game Sound Pack, faxcorp (1 files) | https://opengameart.org/content/electricity-game-sound-pack (through rezsfx `packs/game`) | CC0 1.0 |
| 68 Workshop Sounds, bart (1 files) | https://opengameart.org/content/68-workshop-sounds (through rezsfx `packs/game`) | CC0 1.0 |

The FSD50K collection as a whole (Fonseca, Favory, Pons, Font, Serra; https://doi.org/10.5281/zenodo.4060432) is CC BY 4.0; the individual clips used here are CC0. Not used: rezsfx `packs/foleyset` (CC BY 4.0), and blanket's waves, rain and storm (CC BY).

## To rebuild
1. `pip install pedalboard soxr soundfile scipy`. Clone the four repositories into `/tmp/snd/src` (blobless, sparse; blanket's `boat.ogg` and `stream.ogg` go to `src/blanket_cc0`), and copy `lib parts fx amb pack meas .py` to `/tmp/snd`.
2. `python3 fx.py [names]` renders effects to `/tmp/snd/out` (75 s for all), `amb.py [places]` the ambience, `meas.py` prints the level, attack and tail of each.
3. `pack.py` writes the MP3 sprites and the table inside `audio.js`.
4. `check.py` (files as a browser decodes them), `play.py` (the real game), `mix.py log.json from_ms seconds dir` (a real fight, measured).

To change one sound, edit its recipe in `fx.py`: the level is the third number (`@fx('hit', 4, -20)` is four versions at -20 LUFS). Priority, ducking and pitch spread are the `def(...)` lines in `audio.js`.
The score: `assets/mus/*.mp3` and `loops.json` (`in`, `out`, `xf`, `gain`, `src` to share a file). A track is used only if it has an entry there; `win` and `lose` need none.

## Bosses' own instruments, the score's layers, Dot
| File | From | Licence |
| --- | --- | --- |
| `assets/snd/bv_*.mp3` (`boss.py`) | VSCO 2 CE and VCSL below, plus the game's own chain, creak, drip and fire | CC0 1.0 |
| `assets/snd/din.mp3` (`din.py`), the Din and the Listener (13.0) | VSCO 2 CE (contrabass, tuba, bass drum), VCSL (gong, anvil), the game's own water, whale and chain, a bell calculated as the Bellringer's is | CC0 1.0 |
| `assets/mus/*_pulse.mp3`, `*_tension.mp3` (`studio/art/key/layers.py`) | VSCO 2 CE | CC0 1.0 |
| `assets/voice/dot/*.mp3` (`dot.py`) | spoken by the Kokoro-82M model, English voice `bf_emma`, https://huggingface.co/hexgrad/Kokoro-82M, run on our own processor with https://github.com/thewh1teagle/kokoro-onnx ; the wind behind her is our harbour ambience | model Apache 2.0, kokoro-onnx MIT |

Bosses: Bellringer a great bell (calculated from a bell's own modes, anvil for the clapper), Saint a choir under water (calculated), Dredger trombones, tuba and chain, Kilnwife a hurdy-gurdy of cellos and bowed psaltery, Barnabas a squeezebox of harmonica reeds, Mother Mildew hand chimes, plucked psaltery and a bass recorder, Vael muted horn over a didgeridoo, Isolde wine glasses and a far violin, the Furnace a pipe organ, the Gravetide basses, tuba, choir and gong, the Harbourmaster a harbour horn of tuba, trombone and bassoon with a desk bell, the Council harpsichord and gavel, the Mill Wheel slit drums and double bass.
Rebuild: blobless sparse clones of the two libraries in `/tmp/snd/src`, `pip install soundfile soxr scipy librosa`, then `python3 studio/art/audio/boss.py [names]`. It writes the MP3s and the `VOX` table in `audio.js`.
**Dot's voice is one command:** `python3 studio/art/audio/dot.py --voice A` (A, B, C, D; `--hear DIR` renders the four side by side). The words live in `voice.js`. A real actor's WAVs: `--dry FOLDER`. How to fetch the model is at the top of the script.

## Field recordings
| Recording | By | Heard in |
| --- | --- | --- |
| [07 metal](https://freesound.org/s/420107/) | 14F_Panska_Dittrichova_Diana | boss_b_dredge |
| [Ambient Wind 2 White Noise](https://freesound.org/s/395684/) | columbia23 | amb_b4 |
| [Bees](https://freesound.org/s/68891/) | simongray | boss_b_moth |
| [Bell clay pot](https://freesound.org/s/380669/) | SnazzySFX | a_chime, amb_b5, cast_cold, dropg, ward |
| [Big splash](https://freesound.org/s/316744/) | Bird_man | cast_void |
| [Birds flapping 3](https://freesound.org/s/164475/) | Adam_N | boss_b_moth |
| [Bonfire in a forest at night](https://freesound.org/s/234550/) | Electroviolence | amb_b1 |
| [Booms](https://freesound.org/s/401630/) | studiomandragore | boom, cascade, crit, ouch_big, slam |
| [Bubbles](https://freesound.org/s/317654/) | bernalchaves | flask, tonic |
| [Bubbling mud with steam](https://freesound.org/s/352904/) | ProductionNow | amb_b3, boss_b_worm, poison, summon |
| [Burning fire steam](https://freesound.org/s/213802/) | laribum | boss_b_furnace, craft, dropc, hit_fire, poison |
| [Calm wind](https://freesound.org/s/350578/) | Equality_X12 | amb_b4 |
| [Cannonball](https://freesound.org/s/162455/) | Kastenfrosch | boom, boss, boss_b_crab, boss_b_tide, boss_b_worm, bossdie, slam |
| [Chain drop](https://freesound.org/s/147589/) | satanicupsman | a_chain, amb_b2, amb_harbour, boss_b_brute, boss_b_crab, vault |
| [Chimney wind](https://freesound.org/s/26189/) | Walter_Odington | amb_b2, amb_b6 |
| [Cow Breath Multiple](https://freesound.org/s/233137/) | JarredGibb | boss_b_moth |
| [Cow moan](https://freesound.org/s/233146/) | JarredGibb | a_whale, amb_b4, amb_b7, boss_b_tide |
| [Cow Scream](https://freesound.org/s/365134/) | gibarroule | a_whale, boss_b_tide |
| [Crowd whisper](https://freesound.org/s/144904/) | sketchygio | a_whisper, amb_b3, hex |
| [Deep explosion](https://freesound.org/s/258195/) | Kodack | amb_b1 |
| [Dino Hiss Dragon Roar](https://freesound.org/s/320345/) | syrvive | boss, boss_b_furnace, boss_b_tide, boss_b_witch, boss_b_worm, bossdie, cast_void, die_big, rift, stagger |
| [Direct lightning strike](https://freesound.org/s/186907/) | Rowy101 | cast_light, hit_light, shock |
| [Distant Explosion](https://freesound.org/s/132861/) | ecfike | amb_b1 |
| [Distant thunder](https://freesound.org/s/195522/) | sarson | amb_b1 |
| [Dog growls](https://freesound.org/s/434049/) | klangfabrik | boss_b_moth, die_big, wave |
| [Dog snarl](https://freesound.org/s/341090/) | strongbot | boss_b_crab, charge |
| [Door Open and Close With a Creak](https://freesound.org/s/368094/) | ahubbar1 | boss_b_council, boss_b_crab, boss_b_wheel, slam |
| [Door squeak](https://freesound.org/s/382980/) | idabrandao | a_creak, amb_b3, amb_b4, amb_b6, amb_harbour, amb_title, boss_b_crab, boss_b_isolde, boss_b_wheel, bossdie, die_big, freeze, summon, title, unlock, vault |
| [F4 clothes in the wind](https://freesound.org/s/371717/) | Iamgiorgio | boss_b_isolde |
| [Fire massive no cracking](https://freesound.org/s/387924/) | Aegersum | amb_b1, amb_b7 |
| [Fire stick shake](https://freesound.org/s/378636/) | 13FPanska_Kolar_Jan | boss_b_moth |
| [Fire whoosh](https://freesound.org/s/244926/) | hnhnh | level, tonic |
| [Fire Wood Crackle Dry](https://freesound.org/s/418274/) | 29chaza | a_pop, amb_b1, boss_b_furnace, boss_b_witch, burn, cast_fire, dot, dropc, hit_fire |
| [Fireball Woosh](https://freesound.org/s/267887/) | wjl | a_pop, burn, cast_fire, dropc, hit_fire, rival |
| [Fireblast](https://freesound.org/s/381856/) | Cribbler | boss_b_furnace, boss_b_witch |
| [Fireblast med](https://freesound.org/s/381855/) | Cribbler | boss_b_witch, burn, cast_fire |
| [Flame in furnace](https://freesound.org/s/395883/) | jokallset | boss_b_furnace, boss_b_witch |
| [Furious sea waves hit coast's rocks](https://freesound.org/s/222468/) | theodoros_mix | boss_b_tide |
| [Gas fireplace up close](https://freesound.org/s/236285/) | mffm | amb_b6, amb_harbour |
| [Growl](https://freesound.org/s/261149/) | Chobiboko | boss, boss_b_wheel, die_big, hex, stagger, summon, wave |
| [Growling Beast](https://freesound.org/s/341178/) | pnthr | boss_b_brute, charge, wave |
| [Gull](https://freesound.org/s/73497/) | nigelcoop | a_cry, amb_harbour |
| [Hammer hitting an anvil](https://freesound.org/s/434339/) | draftcraft | craft |
| [Hiss3](https://freesound.org/s/343928/) | Reitanna | boss_b_worm, cast_cold |
| [Horse breathing](https://freesound.org/s/275388/) | metaepitome | boss_b_brute, boss_b_moth, boss_b_saint, charge, chill, drop3, flask, ouch, ouch_big, shrine |
| [Incomingwaves](https://freesound.org/s/350759/) | aerror | amb_b0, amb_b2, amb_b6, amb_b7, amb_harbour |
| [Indoor adult murmur large group](https://freesound.org/s/260123/) | SpliceSound | boss_b_council |
| [Lions two](https://freesound.org/s/69571/) | Bidone | boss_b_worm, stagger |
| [Low winds](https://freesound.org/s/244296/) | sherandu | amb_b3 |
| [Metal Boom](https://freesound.org/s/209772/) | Johnnyfarmer | amb_b1, boom, cast_void, drop3, hit_void, rift |
| [Metal pipe Swing 1](https://freesound.org/s/421094/) | Deathscyp | cast_phys, cull, dodge |
| [Metal sound 9 knife unsheathed](https://freesound.org/s/387957/) | giddster | rival |
| [Night beach waves strong wind distant](https://freesound.org/s/392663/) | corkob | amb_b0, amb_b1, amb_harbour, amb_title |
| [Night frogs](https://freesound.org/s/134742/) | ezwider | amb_b3 |
| [Pacific Beach Waves](https://freesound.org/s/371153/) | microsome | amb_title |
| [Passing train with eerie brake screech](https://freesound.org/s/382586/) | macdaddyno1 | boss_b_witch |
| [Pebbles On The Beach 02](https://freesound.org/s/245681/) | TicAshfield | tide_down |
| [River splashy](https://freesound.org/s/164039/) | loopo | boss_b_wheel |
| [Sea 01](https://freesound.org/s/425074/) | hmilleo | boss_b_isolde, boss_b_tide, bossdie, enter, tide_up, turn, wave |
| [Seagull](https://freesound.org/s/318092/) | Vurca | a_cry, amb_harbour |
| [Seagull trill and whine](https://freesound.org/s/75195/) | nigelcoop | a_cry |
| [Ship Bell Single Ring](https://freesound.org/s/353233/) | Sojan | a_bell, amb_b0, amb_b2, amb_b6, amb_harbour, amb_title, boon, boss_b_brute, boss_b_council, boss_b_isolde, boss_b_saint, boss_b_tide, bossdie, cascade, cast_rite, chain, drop1, drop2, drop3, dropc, dropg, enter, level, mom, portal, rival, shrine, stagger, tide_down, tide_up, title, turn, unlock, ward |
| [Ship horn very close](https://freesound.org/s/420716/) | tierrafilm@gmail.com | boss_b_dredge |
| [Squeaky Door Open Close](https://freesound.org/s/235620/) | vmgraw | a_creak, amb_b3, amb_harbour, amb_title, boss_b_witch, charge, slam |
| [Strong wind directly on a microphone](https://freesound.org/s/382591/) | macdaddyno1 | vault |
| [Swish whip](https://freesound.org/s/254871/) | blukotek | portal |
| [Tawny owl echoed](https://freesound.org/s/72718/) | nigelcoop | amb_b0 |
| [The Black Sea waves' rustle](https://freesound.org/s/400660/) | tomattka | turn |
| [The Sea 01](https://freesound.org/s/245683/) | TicAshfield | enter, title |
| [Thunder clap](https://freesound.org/s/240228/) | the_yura | a_thunder, cast_light |
| [Thunder crack](https://freesound.org/s/347853/) | cognito perceptu | a_thunder, cast_light |
| [Turn crank Old Metal Machine](https://freesound.org/s/395042/) | AslakHostaker | boss_b_dredge, boss_b_furnace, vault |
| [Water bubbles](https://freesound.org/s/395280/) | Sejebel | amb_b7, boss_b_crab, boss_b_saint, boss_b_worm, cast_void, hit_void, mend, ouch_big, portal |
| [Water dripping in a spooky cave in portugal](https://freesound.org/s/392668/) | corkob | amb_b2 |
| [Water Dripping Splash](https://freesound.org/s/223366/) | TitaniumTurner | a_drip, amb_b0, amb_b2, amb_b5, amb_b6, amb_b7, card, dot, dot_say, got, ui |
| [Water drips drops](https://freesound.org/s/273331/) | acmkyne | a_drip, amb_b0, amb_b2, amb_b5, amb_b6, amb_b7, card, dot, dot_say, got, ui |
| [Water splash & drops](https://freesound.org/s/387949/) | giddster | bleed, boom, boss_b_crab, bossdie, cascade, cast_phys, craft, crit, cull, die, die_big, drop1, enter, hit, miss, slam, spawn, summon, tide_down |
| [Water splash emptying a bucket](https://freesound.org/s/415668/) | wormer2 | flask |
| [Water Waves](https://freesound.org/s/364694/) | alegemaate | amb_b5, amb_title, title |
| [Waves and rocks](https://freesound.org/s/391974/) | brentsimpson | boss_b_tide, cascade, charge, tide_down, tide_up, turn |
| [Waves bouncing on port](https://freesound.org/s/399652/) | Ittaisha | amb_harbour |
| [Waves on the shore](https://freesound.org/s/317658/) | ivolipa | amb_b5 |
| [Waving torch](https://freesound.org/s/249809/) | spookymodem | boon, cast_fire, hit_fire |
| [Whoosh 1](https://freesound.org/s/389458/) | lzmraul | cast_phys, cull, dodge |
| [Wind 1](https://freesound.org/s/386574/) | ShaneF91 | amb_title |
| [Wind](https://freesound.org/s/361414/) | toiletrolltube | amb_b4, boss_b_isolde |
| [Wind blowing through leaves](https://freesound.org/s/336652/) | chrillz3r | amb_b3 |
| [Wind crossing reeds 2](https://freesound.org/s/411846/) | SamuelGremaud | amb_b0 |
| [Wind on grass](https://freesound.org/s/424740/) | Joaofmms | amb_b0, amb_b4 |
| [Wolf howl effect](https://freesound.org/s/398430/) | NaturesTemper | a_whale, amb_b4, amb_b7, amb_title, boss_b_isolde, boss_b_saint, boss_b_tide, cast_void, drop3, portal, rift |
| [Wooden Door Squeaking Opened Slowly](https://freesound.org/s/104096/) | RutgerMuller | a_creak, amb_b3, amb_b4, amb_b7, amb_harbour, amb_title, boss_b_council, boss_b_crab, boss_b_wheel, die_big, enter, slam, summon, vault |
| [Woosh Low Short 01](https://freesound.org/s/425704/) | moogy73 | cast_phys, cull, dodge |
