import sys,time,importlib
from lib import *
import os
import post
mode=sys.argv[1]; mods=sys.argv[2].split(','); names=sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3]!='all' else None
PX=384
px,sp=(384,24) if mode=='p' else (560,24)
OPT={}
J=[]
for m in mods:
    M_=importlib.import_module(m); fn=getattr(M_,'ALL',None) or {k:v for k,v in vars(M_).items() if callable(v) and getattr(v,'__module__','')==m}
    for k,f in fn.items():
        if names and k not in names: continue
        t=time.time(); R.seed(5)
        try: r=f(); o=dict(getattr(M_,'OPT',{}).get(k,{})); b=o.pop('bloom',.35); d=o.pop('dir','item'); shoot(k,r,px=px,samples=sp,**o); J.append((k,b,d)); print('built',k,round(time.time()-t,1),flush=True)
        except Exception as e: import traceback; traceback.print_exc(); print('FAIL',k,e,flush=True)
# render in short bursts: hold the shared lock about a minute, then let the next job in
while J:
    done=[]
    with open('/tmp/render.lock','w') as l:
        fcntl.flock(l,fcntl.LOCK_EX); t0=time.time()
        while J and time.time()-t0<(45 if mode=='p' else 60):
            k,b,d=J.pop(0); t=time.time(); bpy.ops.wm.open_mainfile(filepath=f'/home/claude/studio/items/blend/{k}.blend'); (os.environ.get('AAA','1')=='1' and __import__('aaa').go()); bpy.ops.render.render(write_still=True); done.append((k,b,d)); print('rendered',k,round(time.time()-t,1),flush=True)
    for k,b,d in done:
      w=post.finish(f'{kit.OUT}/{k}.png',f'/home/claude/studio/items/{"prev" if mode=="p" else "final"}/{d}/{k}.webp',PX,bloom=b,fill=.94 if b else .97,sat=1.12 if k[:4] in('cur_','flas') else 1.0,rim=0)
      if mode!='p' and not os.environ.get('HOLD'): import shutil; shutil.copy(w,f'/home/claude/gravetide/assets/{d}/{k}.webp')
      print('saved',k,flush=True)
for f in os.listdir('/home/claude/studio/items/blend'): os.remove('/home/claude/studio/items/blend/'+f)
print('ALLDONE',flush=True)
