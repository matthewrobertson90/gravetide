import sys,time,importlib,os,shutil,gc
from ulib import *
import kit,post
mode,mods=sys.argv[1],sys.argv[2].split(','); names=sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3] else None
px,sp=(320,16) if mode=='p' else (500,24)
for m in mods:
    M_=importlib.import_module(m)
    for k,(f,o) in M_.ALL.items():
        if names and k not in names: continue
        t=time.time(); R.seed(5)
        try:
            o=dict(o); b=o.pop('bloom',.4); r=f(); shoot(k,r,px=px,samples=sp,**o); t1=time.time()
            with open('/tmp/render.lock','w') as l: fcntl.flock(l,fcntl.LOCK_EX); t2=time.time(); (os.environ.get('AAA','1')=='1' and __import__('aaa').go()); bpy.ops.render.render(write_still=True)
            os.makedirs('prev',exist_ok=True); w=post.finish(f'{kit.OUT}/{k}.png',f'/home/claude/studio/uniqA/{"prev" if mode=="p" else "final"}/{k}.webp',384,bloom=b,fill=.87,sat=1.0)
            if mode=='p' and False: pass
            if mode!='p': shutil.copy(w,f'/home/claude/gravetide/assets/item/{k}.webp')
            print('done',k,round(t1-t),round(time.time()-t2),flush=True)
        except Exception as e: import traceback; traceback.print_exc(); print('FAIL',k,flush=True)
print('ALLDONE',flush=True)
