# GRAVETIDE - studio brief (read all of it before starting)
A single-player card game that must FEEL like an endgame action RPG and LOOK like a big-budget one. The owner saw a vector prototype and said it looks like "a simple flash game"; he wants graphics orders of magnitude better. Phone first (Android Chrome, 390x780 portrait), also desktop. Static files only, no build step, no network.

Game code: /home/claude/gravetide (index.html, data.js content, engine.js rules, art.js old vector fallback art, battle.js battlefield, ui.js town and input, assets.js loader). Tests in tests/. Screenshots: see tests/shot2.py and tests/play.py for driving it with Playwright (--no-sandbox; software WebGL works with --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader).
Render kit: /home/claude/studio/kit.py (Blender 5.3.1 as `bpy`, Cycles CPU). husk_test.py is a rough worked example. Write your scripts in /home/claude/studio/<yourjob>/ with `import sys; sys.path.insert(0,'/home/claude/studio')`.

## Art direction
World: a drowned kingdom. The Gravetide is a sea that raises its dead. Dark fantasy, painterly realism, tactile and WET: barnacles, kelp, rope, salt crust, rusted iron, verdigris, bone, torn sailcloth, lantern light. Think hand-finished miniatures lit for a film. Not cartoonish, not clean, not generic. No gore. All designs ORIGINAL: do not copy any existing game's characters, icons, logos or interface.
Light: warm key from upper left, hard cold cyan rim from behind, faint coral kick (kit.rig). Shadows go to deep teal (#0b2f33), never pure black. Accents: coral #ff6b57, mint #5fe0b7, bone #f1e6cf, old gold #cdbb95. Damage types: fire #ff7a45, cold #7fdcff, lightning #ffe066, physical #e9d8bd, void #b57bff.
Readability rule: monsters show at 60-90 px on a phone. Exaggerate silhouette, big readable shapes first, one focal point (eyes, lantern, maw), strong value contrast, THEN detail. Check your work downscaled to 80 px over a mid teal ground as well as full size.
Craft: layered modelling (fuse + displacement), several materials per asset, secondary props, asymmetry, wear, wetness. A smooth grey blob or visible primitive is a failure. Iterate: render, LOOK at the image with Read, be your own harshest critic, fix, repeat. Expect 4 or more passes per asset. Bring the last pass to a standard you would put on a store page.

## Machine rules
Two CPU cores shared by the whole team. Render only through kit.render (it queues on a lock) or, in your own bpy code, take the same /tmp/render.lock. Preview at 256 px and 12 samples; finals at 48-96 samples. Keep voxel sizes sane (0.02-0.03; 0.012 for heads) so a script runs under about 60 s. Never kill other people's processes. No commands over 9 minutes.
Do not spawn further agents. Edit only the files your job owns. Never run git, never publish.
VERSION 2 work: read endgame/DESIGN.md too. The live site is a separate copy; only the director publishes. /home/claude/studio/look.py and tour.py take screenshots over http.

## Asset contract (WebP, quality about 86, alpha where transparent, written to /home/claude/gravetide/assets/)
- mon/<id>.webp and mon/<id>_a.webp: idle and attack pose, 448x448, facing the camera and slightly to our left, transparent, feet at 94% of height, same scale and position in both. ids: husk hound skitter archer acolyte brute wisp crab bloater.
- mon/<boss>.webp and _a: 960x960, same rules. ids: b_crab b_witch b_saint b_moth b_brute b_worm b_tide.
- bio/<0-5>.webp: battlefield, 1600x1500 opaque. HORIZON AT 30% FROM THE TOP. Below it, clear flat ground seen from about 35 degrees for a 6-wide grid, with interest at the sides and far edge and low contrast in the middle. Must also crop well to the central 60% width. Biome names and colours are in data.js BIOMES.
- bio/title.webp 1600x1400 key art, bio/atlas.webp 1600x1600 sea chart, bio/tree.webp 1600x1600 dark carved ground for the passive tree.
- skill/<id>.webp: 384x384 full-bleed illustrations for every id in SKILLS, RITES and AURAS (33). They sit on cards, cropped to about 4:3, and show at 100 px wide.
- sup/<id>.webp: 160x160 transparent, one per SUPPORTS id (26): cut gemstones with an engraved sigil.
- item/<ic>.webp: 256x256 transparent, one per distinct `ic` in BASES; also item/cur_<id>.webp for the 8 embers in CUR, item/flask_life.webp, item/flask_tonic.webp.
- ui/*.webp: owned by the interface job. fx/*.webp: owned by the effects job.
Runtime loads art with ART.get('mon/husk') (null until ready).
Report back in under 150 words: what you delivered, what is weakest, anything unfinished. No file dumps.

## MEMORY RULE (added after the machine crashed and rebooted)
7 GB RAM for everyone. kit.py now holds one of two Blender slots from import until your process exits, so your script may wait its turn; that is normal, allow long timeouts. ALWAYS import kit before bpy, never import bpy without it, never run two Blender scripts at once yourself, and end scripts promptly. Do not hold big numpy arrays (work at final size, float32). Close Chromium when a test ends. Save every finished asset to assets/ immediately, as soon as it is decent, then improve it; nothing in /tmp survives.
