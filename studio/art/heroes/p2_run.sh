#!/bin/bash
# run.sh p2_reaver.py i a post [final]
cd "$(dirname "$0")"; timeout 560 python3 "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time)|^$|\| " | tail -25
