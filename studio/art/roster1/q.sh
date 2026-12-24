#!/bin/bash
# q.sh name [args]  quiet run
cd "$(dirname "$0")"; timeout 560 python3 "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time|$)|render  *\|" | tail -14
