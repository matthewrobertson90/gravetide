#!/bin/bash
# go.sh "name name ..." [final] : sculpt, render, grade, one process each file
cd /home/claude/studio/art/props; timeout 590 python3 props.py "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time|$)|^[0-9:.]+ +(render|blend)|warn" | tail -30
