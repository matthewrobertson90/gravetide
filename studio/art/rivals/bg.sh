#!/bin/bash
cd /home/claude/studio/rivals; python3 batch.py "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time|$)|render  *\|"
