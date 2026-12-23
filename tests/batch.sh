#!/bin/bash
# tests/batch.sh <careers> <mode> <out> <skill...>: one skill at a time, appending, so a long run can be watched or resumed
n=$1; m=$2; o=$3; shift 3; : > "$o"; for k in "$@"; do node "$(dirname "$0")/skills.js" $n $m $k >> "$o"; done; echo END >> "$o"
