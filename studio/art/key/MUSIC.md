# The score
Made in the owner's Suno account (model v6.1), workspace "Gravetide 5.1 score", two takes of each of six cues. All in D minor. Mastered and looped by `master.py`: find two bars that match, cross-fade 1.6 s, level to about -18 LUFS (harbour), -17.5 (shores), -15.5 (boss).
| File | Cue | Where |
|---|---|---|
| title | Title | title screen, plays after the bell |
| town | Harbour | harbour and all its tabs |
| map0 | Shore cold | cold shores (map4 points to it) |
| map1 | Shore ember | burning shores (map2) |
| map3 | Shore strange | strange shores (map5); the take came in C minor and is raised two semitones |
| boss | Boss | every boss |
| win, lose | cut from the cues | the end of a map |
To change a cue: download the other take from Suno, run `master.py` on it, replace the MP3 and its line in `assets/mus/loops.json`.

## Layers (27 Dec 2026)
A cue in a fight is three files that start together and stay on one clock; the engine only moves their faders (`audio.js`, `lane`, `layer`, `layerTick`).
| File | Sounds | When |
|---|---|---|
| `map0.mp3` | the cue as it was | always; darker and quieter while nobody is awake |
| `map0_pulse.mp3` | hand drum, bass drum, plucked double bass | somebody is awake |
| `map0_tension.mp3` | cello strokes on every eighth, tremolo strings, a horn that swells over four bars | End turn would hurt badly, or a boss is under half; stays six seconds at least |

A rush opens everything for 3.6 seconds. Phones with little memory play the cue alone. `loops.json`: `layers` names the files, `bpm` and `beats` the measured time, `bar1` the first full bar. The calls: `mood({ awake, danger, half })`, `scoreLift()`; without them the engine reads `intensity()`.

**How they were made.** Our cues are finished mixes. Splitting one into drums and harmony smears it and was not used. The layers are played instead, from recorded instruments (VSCO 2 CE, CC0), by `layers.py`: every cue keeps strict time, so the script measures the tempo, the beats the cue leans on and its bass notes, and plays there. `python3 studio/art/key/layers.py map1` makes a cue's two layers again.
**Checked** by `python3 studio/art/audio/score.py` (the real engine, offline): layers within half a millisecond of the cue before and after the loop, also when they arrive late; together 1 to 1.5 LU over the cue alone; no peak over -3.6 dB.
Two loops used to lose part of a bar at the join (harbour a beat, strange shores more than half a bar) and the boss's joined two passages that did not match. All three now come round on the beat.

## Dropping in the theme
**Everything in D minor, 4/4, 76 beats a minute** (the boss too: his drums play twice as fast inside it). One tempo and one key let places cross-fade.
| Cue | Files, all WAV | Length |
|---|---|---|
| Title | `title_base` | 2:00 to 2:30 |
| Harbour | `town_base` | 2:00 to 2:30 |
| Shores: cold, burning, strange | `map0_base` `map1_base` `map3_base`, each with `_pulse` and `_tension` | 2:00 to 2:30 |
| Boss | `boss_base` `boss_pulse` `boss_tension` | 2:00 to 2:30 |
| End of a map | `win` 8 s, `lose` 9 s | cut by hand to `assets/mus/win.mp3`, `lose.mp3` |

1. Settle the theme in Suno. Make every other cue as a **Cover** of it, with the prompts below. Reject a take that changes key, speeds up or slows down.
2. For a shore or the boss, open the chosen take and get its **stems**. They come from one song, so they fit. Mix them down to three files of the same start and length: *base* = strings, voice, piano, pads; *pulse* = drums, percussion, bass; *tension* = whatever is left that pushes: brass, synth, high strings. Never use stems of two different takes together.
3. Drop them in, one command a cue:
   `python3 studio/art/key/theme.py map0 --bpm 76 --base map0_base.wav --pulse map0_pulse.wav --tension map0_tension.wav`
   It finds a loop of whole bars, cuts the three alike, sets the loudness and writes `loops.json`. With only a base, leave the other two out and run `layers.py map0` afterwards.
4. `python3 studio/art/audio/score.py map0`. It must end with `bad 0`. Then listen.

### The prompts (Suno: Custom, Instrumental on)
**Theme** (also the title): `solo cello theme, four-bar melody, D minor, 76 bpm, 4/4, strict tempo, low wordless male choir, bowed double bass, felt piano, slow swell of the sea, wide cold room, restrained, mournful but kind, cinematic game score, no drums, no fade out`
**Harbour**, Cover: `same melody, harbour at evening, concertina and plucked guitar, soft cello, felt piano, warm small wooden room, resting, D minor, 76 bpm, 4/4, strict tempo, no drums, no fade out`
**Shore, cold**, Cover: `same melody broken into fragments, solo cello, bowed vibraphone, sparse plucked double bass, soft hand drum far away, fog, slow walking, D minor, 76 bpm, 4/4, strict tempo, no fade out`
**Shore, burning**, Cover: `same melody, low, solo viola and bass clarinet, dulcimer, hand drum with a limp, dry heat, embers, D minor, 76 bpm, 4/4, strict tempo, no fade out`
**Shore, strange**, Cover: `same melody turned upside down, glass harmonica, detuned piano, breathy choir, slow heartbeat drum, uneasy, underwater, D minor, 76 bpm, 4/4, strict tempo, no fade out`
**Boss**, Cover: `same melody in low brass and full choir, driving taiko and timpani in double time, cello ostinato in eighth notes, tubular bell, storm, relentless, D minor, 76 bpm, 4/4, strict tempo, no fade out`
**Exclude, for all**: `electronic beat, synth lead, electric guitar, lyrics, pop, trailer braams, key change, tempo change, rubato, fade out`
**More pulse or tension**, when a take has too little: Cover the chosen shore again, adding `percussion and bass only` or `tremolo strings and low brass only`. Suno may move the bars, so use that only if `score.py` and your ears agree; `layers.py` is the safe way.

## Next: one theme (the owner's idea, 25 Dec)
Settle one piece as the theme (start from Title, take 1, unless he prefers another). In Suno use it as the audio prompt (Cover, or Upload/Reuse audio) with written guidance for each place: harbour (warm, small, resting), three shores (sparse, walking), boss (the same tune, low drums, much more intense), win (four bars resolved), lose (two bars, unresolved). Keep D minor and the tempo so that tracks can cross-fade. His Edge has to be awake.
