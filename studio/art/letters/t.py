import sys,time; sys.path.insert(0,'/home/claude/studio/letters')
from scene import *; import brush as B,importlib,traceback
A={}; [A.update(importlib.import_module(m).ALL) for m in('s1','s2','s3','s4')]
for n in sys.argv[1].split(','):
    t=time.time()
    try: A[n](); print('built',n,round(time.time()-t,1),flush=True)
    except Exception: traceback.print_exc(); print('FAIL',n,flush=True)
