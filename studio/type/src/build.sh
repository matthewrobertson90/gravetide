#!/bin/sh
# one command: rebuilds every font into ../out
cd "$(dirname "$0")" && mkdir -p ../out ../build && python3 build.py && python3 build_text.py
