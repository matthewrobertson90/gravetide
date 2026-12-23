# let.py p|f|c names : preview, final, or only repaint
import sys,os,time,traceback
sys.path.insert(0,'/home/claude/studio/letters')
mode=sys.argv[1]; names=sys.argv[2].split(',')
if mode=='c':
    import re,math
    T='\n'.join(open(f'/home/claude/studio/letters/{f}.py').read() for f in ('s1','s2','s3','s4')); src='\n'.join(re.findall(r"^def (?:steam|caust|np_band)\(.*?(?=^\S)",T,re.M|re.S))+'\n'+'\n'.join(re.findall(r"^F0.*$",T.replace('F0={}',''),re.M))
    import brush as B; ns={'B':B,'math':math,'np':B.np}; exec(src,ns); [B.paint(n,**ns['F0'].get(n,{})) for n in names]; sys.exit()
from scene import *
import brush as B,importlib
mods=[importlib.import_module(m) for m in ('s1','s2','s3','s4') if os.path.exists(f'/home/claude/studio/letters/{m}.py')]
A={};F={}
for m in mods: A.update(m.ALL); F.update(m.F0)
J=[]
for n in names:
    t=time.time(); R.seed(5)
    try: A[n](); save(n); J.append((n,)); print('built',n,round(time.time()-t,1),flush=True)
    except Exception: traceback.print_exc(); print('FAIL',n,flush=True)
def after(j): load(j[0]); B.paint(j[0],out=mode=='f',**F.get(j[0],{})); print('ok',j[0],flush=True)
burst(J,lambda j:snap(j[0],(300,225) if mode=='p' else (W_,H_),8 if mode=='p' else 20),after)
