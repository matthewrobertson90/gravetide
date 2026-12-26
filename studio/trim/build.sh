#!/bin/bash
# bash studio/trim/build.sh   makes /home/claude/trim (the page) and /home/claude/trim_files.txt (its files, one a line) from the repository
set -e; D=$(cd "$(dirname "$0")" && pwd); python3 "$D/build.py" "${1:-/home/claude/trim}"
