#!/bin/bash
# go.sh name [i|a|ia] [mid|final]
cd /home/claude/studio/art/roster3; n=$1; p=$2; shift 2
timeout 530 python3 $n.py $p "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time|$)|^[0-9:.]+ +render" | tail -14; python3 post.py $n "$@"
