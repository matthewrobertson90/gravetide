# builds everything first, then renders in short bursts per turn of the shared lock
import sys,time,importlib,os,shutil
from ulib import *
import kit,post
names=sys.argv[1].split(','); px,sp=500,24; A={}
for m in('a1','a2','a3','a4'): A.update(importlib.import_module(m).ALL)
os.makedirs('blend',exist_ok=True); J=[]
for k in names:
    R.seed(5); f,o=A[k]; o=dict(o); b=o.pop('bloom',.4); r=f(); shoot(k,r,px=px,samples=sp,**o); bpy.ops.wm.save_as_mainfile(filepath=f'/home/claude/studio/uniqA/blend/{k}.blend'); J.append((k,b)); print('built',k,flush=True)
while J:
    D=[]; w0=time.time()
    with open('/tmp/render.lock','w') as l:
        fcntl.flock(l,fcntl.LOCK_EX); t0=time.time(); print('waited',round(t0-w0),flush=True)
        while J and time.time()-t0<75:
            k,b=J.pop(0); t=time.time(); bpy.ops.wm.open_mainfile(filepath=f'/home/claude/studio/uniqA/blend/{k}.blend'); (os.environ.get('AAA','1')=='1' and __import__('aaa').go()); bpy.ops.render.render(write_still=True); D.append((k,b)); print('rendered',k,round(time.time()-t),flush=True)
    for k,b in D:
        w=post.finish(f'{kit.OUT}/{k}.png',f'/home/claude/studio/uniqA/final/{k}.webp',384,bloom=b,fill=.87,sat=1.0); shutil.copy(w,f'/home/claude/gravetide/assets/item/{k}.webp'); os.remove(f'blend/{k}.blend'); print('done',k,flush=True)
print('ALLDONE',flush=True)
