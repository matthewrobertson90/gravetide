#!/bin/bash
# run.sh name [ia] [final|pxN|save]   builds the poses in one Blender process, then aligns, grades and makes the review sheet
cd /home/claude/gravetide/studio/art/roster2; timeout 535 python3 run.py "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time|$)|render  *\||^[0-9:. ]+ *render"
