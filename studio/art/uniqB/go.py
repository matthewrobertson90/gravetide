"""go.py mode job... : builds four props, then renders them in one short lock hold; takes further jobs from queue.txt before it exits"""
import sys,time,importlib,os,shutil,traceback
sys.path.insert(0,'/home/claude/studio/uniqB')
from blib import *
import blib,lib,post,kit,grade
D='/home/claude/studio/uniqB'; A='/home/claude/gravetide/assets/item'; os.makedirs(D+'/blend',exist_ok=True); mode=sys.argv[1]
MODS=['blib','uniq1','uniq2','uniq3','base','kept','grade']
def expand(jobs):
    out=[]
    for jb in jobs:
        m,_,n=jb.partition(':'); 
        try: mm=importlib.import_module(m)
        except Exception as e: traceback.print_exc(); print('FAIL import',m,e,flush=True); continue
        out+=[(k,m) for k in mm.ALL if not n or k in n.split(',')]
    return out
def flush(B):
    while B:
        done=[]
        with open('/tmp/render.lock','w') as l:
            fcntl.flock(l,fcntl.LOCK_EX); t0=time.time()
            while B and time.time()-t0<60:
                k,b,sat=B.pop(0); t=time.time(); bpy.ops.wm.open_mainfile(filepath=f'{D}/blend/{k}.blend'); (os.environ.get('AAA','1')=='1' and __import__('aaa').go()); bpy.ops.render.render(write_still=True); done.append((k,b,sat,time.time()-t))
        for k,b,sat,t in done:
            w=post.finish(f'{kit.OUT}/{k}.png',f'{D}/{"prev" if mode=="p" else "final"}/{k}.webp',512 if k[0]=='k' else 384,bloom=b,fill=.885 if b else .9,sat=1.0,rim=0)
            if k[0]=='k': grade.kept(w)
            if mode!='p' or not os.path.exists(f'{A}/{k}.webp'): shutil.copy(w,f'{A}/{k}.webp')
            os.remove(f'{D}/blend/{k}.blend'); print('OK',k,round(t,1),flush=True)
W=expand(sys.argv[2:]); B=[]; idle=time.time()
while True:
    q=D+'/queue.txt'
    if os.path.exists(q):
        J=open(q).read().split(); os.remove(q)
        for m in MODS:
            if m in sys.modules:
                try: importlib.reload(sys.modules[m])
                except Exception as e: traceback.print_exc(); print('FAIL reload',m,flush=True)
        W=expand(J)+W
    if not W:
        if B: flush(B); idle=time.time(); continue
        if time.time()-idle>100: break
        time.sleep(2); continue
    k,m=W.pop(0)
    try:
        R.seed(5); lib.FILL=1; mm=sys.modules[m]; r=mm.ALL[k](); o=dict(mm.OPT.get(k,{})); b=o.pop('bloom',.4); sat=o.pop('sat',1.12); shoot(k,r,px=320 if mode=='p' else 640 if k[0]=='k' else 500,samples=14 if mode=='p' else 24 if k[0]=='k' else 22,**o); bpy.ops.wm.save_as_mainfile(filepath=f'{D}/blend/{k}.blend',compress=False); B.append((k,b,sat))
    except Exception as e: traceback.print_exc(); print('FAIL',k,e,flush=True)
    if len(B)>=4: flush(B)
    idle=time.time()
