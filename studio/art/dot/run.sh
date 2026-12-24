#!/bin/bash
# sculpt, build, render, grade: ./run.sh [final]
cd /home/claude/gravetide/studio/art/dot; mkdir -p /tmp/dot
[ "$1" = final ] && G=.0095 || G=.014
python3 face.py $G >/dev/null && timeout 900 python3 -W ignore scene.py $1 2>&1 | grep -v "^00\|  im=\|  G=\|  water=" | tail -6
