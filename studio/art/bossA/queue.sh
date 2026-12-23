#!/bin/bash
# sequential queue: each arg "script pose px samples flags"
for j in "$@"; do set -- $j; echo "== $j"; timeout 550 python3 $1.py $2 ${6:-p} $3 $4 $5 2>&1 | grep -v "^Fra\|Saved" | tail -8; done
