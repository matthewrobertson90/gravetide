#!/bin/bash
# waits its turn for a Blender slot, however long the studio queue is
cd /home/claude/studio/uniqA; setsid nohup timeout 5000 python3 go.py $1 $2 $3 > log_$4.txt 2>&1 < /dev/null &
