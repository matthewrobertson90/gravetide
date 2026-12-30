"""cards of 15.0: the v5 stage with its own folders. python3 b15.py boathook -q  remakes an old plate as a check"""
import sys,os; sys.path.insert(0,'/home/claude/studio/art/v5')
import base5; from base5 import *
import cards5
HERO=base5.HERO='/tmp/art/hero/'; os.makedirs(HERO,exist_ok=True); os.nice(8)
def go(G):
    a=sys.argv[1:]
    if '-q' in a: a.remove('-q'); Q.update(px=288,s=8)
    if '-m' in a: a.remove('-m'); Q.update(px=432,s=14)
    for n in a:
        t=time.time()
        try: R.seed(3); G[n](); print('DONE',n,round(time.time()-t,1),flush=True)
        except Exception: import traceback; traceback.print_exc()
if __name__=='__main__': go(vars(cards5))
