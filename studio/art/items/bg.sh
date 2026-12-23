#!/bin/bash
# bg.sh log mode mods names sheet dir
cd /home/claude/studio/items; N=40 setsid nohup ./run.sh $2 $3 $4 $5 $6 > $1 2>&1 < /dev/null &
