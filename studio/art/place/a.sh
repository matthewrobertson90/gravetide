#!/bin/bash
cd /home/claude/studio/place; python3 all.py "$@" 2>&1 | grep --line-buffered -v -E '^(Fra|Saved|Time|$|Blender)|Saved:|^ Time'; [[ " $* " == *" layout "* ]] || NOBPY=1 python3 all.py "$@" 2>&1 | tail -40
