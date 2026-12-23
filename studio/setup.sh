#!/bin/bash
# Run once in a fresh session, from the clone: bash studio/setup.sh
# The tools use two fixed paths. This points them at the clone, so nothing else needs changing.
R="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p /home/claude /tmp/hb
for p in gravetide:"$R" studio:"$R/studio"; do n=/home/claude/${p%%:*}; t=${p#*:}; [ -e "$n" ] && [ ! -L "$n" ] && [ "$n" != "$t" ] && { echo "$n already exists and is not a link: move it away first"; exit 1; }; [ "$n" = "$t" ] || ln -sfn "$t" "$n"; done
python3 -c "import playwright, PIL" 2>/dev/null || pip install --break-system-packages -q playwright pillow
ls /opt/pw-browsers >/dev/null 2>&1 || python3 -m playwright install chromium
node --check /home/claude/gravetide/ui.js && echo "ready: $(sed -n 's/^## \(.*\)/\1/p' "$R/CHANGELOG.md" | head -1)"
