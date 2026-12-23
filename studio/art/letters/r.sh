# r.sh script mode names sheetpx cols dir
cd /home/claude/studio/letters; (time python3 $1 $2 $3) > log 2>&1; grep -E 'ok|FAIL|Error|line|real' log | tail -${T:-40}
