#!/bin/bash
# joins the parts and swaps battle.js in one step, only if it parses
G="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$G/studio/fx/src" && cat 1_gl.js 1b_rig.js 2_fx.js 3_skills.js 4_field.js 4b_life.js 5_text.js 6_read.js 6_new.js 6_shore.js 6_ten.js 6_soul.js 6_hit.js 6_take.js 6_lamp.js 6_mob.js 6_gear.js 6_ground.js 6_sight.js 6_din.js 6_aim.js 6_say.js 7_end.js > ../battle.new.js && node --check ../battle.new.js && [ "$1" = go ] && cp ../battle.new.js $G/.battle.tmp && mv $G/.battle.tmp $G/battle.js; wc -c ../battle.new.js
