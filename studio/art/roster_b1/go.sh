#!/bin/bash
# go.sh council|dredge "i a" [px320 s10 final]  builds poses one after another, then grades the drafts
cd /home/claude/gravetide/studio/art/roster_b1; n=$1; ps=$2; shift 2
for p in $ps; do s=$SECONDS; timeout 530 python3 $n.py $p "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time|$)|render  *\|" | tail -12; echo $p $((SECONDS-s))s; done
[[ "$*" == *final* ]] || python3 post.py b_$n
