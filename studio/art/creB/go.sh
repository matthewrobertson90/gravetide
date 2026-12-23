#!/bin/bash
# go.sh name [i|a] [final]
cd /home/claude/studio/creB; n=$1; shift; python3 $n.py "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time|$)|^[0-9:.]+ +render" | tail -14; python3 post.py $n $(echo "$@"|grep -o final)
