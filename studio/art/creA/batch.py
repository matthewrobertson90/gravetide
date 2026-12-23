"""batch.py [final] husk hound:a ... several poses in one Blender slot; previews always go to out/creA"""
import sys, runpy, traceback, gc, time
J=sys.argv[1:]; X=[a for a in J if a in('final','save')]; J=[a for a in J if a not in X]
sys.path.insert(0,'/home/claude/studio'); import kit, sculpt, parts  # kit first: later files are read once the slot is held
for j in J:
    n,_,p=j.partition(':'); sys.argv=[n+'.py']+(['a'] if p else ['i'])+X; t=time.time(); print('==',j,time.strftime('%H:%M:%S'),flush=True)
    try: sculpt.T0[0]=time.time(); g=runpy.run_path(n+'.py'); g.clear()
    except Exception: print('ERR',traceback.format_exc()[-900:],flush=True)
    gc.collect()
print('ALLDONE',flush=True)
