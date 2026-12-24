#!/bin/bash
# q.sh name name ... : finals one after another, each saved as soon as it is graded
cd /home/claude/studio/art/props; for n in "$@"; do timeout 900 python3 props.py $n final 2>&1 | grep -E "^ok|^$n|CLIP|Error|Trace"; done
