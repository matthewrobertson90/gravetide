#!/bin/bash
# run.sh scene scale samples [p|w] [save]
cd /home/claude/studio/place; python3 $1.py "${@:2}" 2>&1 | grep -v -E '^(Fra|Saved|Time|$|Blender)|Saved:|^ Time' ; NOBPY=1 python3 $1.py "${@:2}" 2>&1 | tail -20
