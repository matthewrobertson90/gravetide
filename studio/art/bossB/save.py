import sys
from post import *
s,p=sys.argv[1:3]; k={'brute':('b','b_brute',.08),'worm':('w','b_worm',.06),'tide':('t','b_tide',.03)}[s]; post(f'{k[0]}_{p}',f"/home/claude/gravetide/assets/mon/{k[1]}{'_a' if p=='attack' else ''}.webp",lift=k[2]); print('SAVED',s,p)
