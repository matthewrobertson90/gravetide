#!/bin/bash
# q.sh name:pose ... : finals one after another, saved as soon as both poses exist
cd /home/claude/studio/art/roster3; for j in "$@"; do ./go.sh ${j%%:*} ${j##*:} ${M:-final}; done
