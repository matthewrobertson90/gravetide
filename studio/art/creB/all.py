"""all.py [final] name[:pose] ... : one Blender slot, several creatures"""
from lib import *
import importlib,subprocess,traceback,time,gc
for a in [a for a in sys.argv[1:] if a!='final']:
    n,_,ps=a.partition(':'); t=time.time()
    try:
        m=importlib.import_module(n)
        for p in ps or 'ia': m.build(p); gc.collect()
        print('TIME',n,round(time.time()-t),flush=True); subprocess.run([sys.executable,'post.py',n]+(['final'] if 'final' in sys.argv else []))
    except Exception: traceback.print_exc()
    sys.stdout.flush()
print('ALLDONE',flush=True)
