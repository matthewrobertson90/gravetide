"""batch.py px samples script:pose ... : one slot, several renders in turn"""
import sys,runpy,traceback; sys.path.insert(0,'/home/claude/studio/bossB'); import bk,gc
px,smp=sys.argv[1:3]
for j in sys.argv[3:]:
    s,p=j.split(':'); sys.argv=[s,p,px,smp]; print('START',j,flush=True)
    try: runpy.run_path('/home/claude/studio/bossB/'+s+'.py')
    except Exception: traceback.print_exc()
    gc.collect()
print('BATCHDONE',flush=True)
