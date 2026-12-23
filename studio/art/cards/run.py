from sculpt import *
import time, traceback, importlib
a=sys.argv[1:]
if '-q' in a: a.remove('-q'); Q.update(px=300,s=12)
mods=[importlib.import_module(m) for m in ('h1','h2','h3') if os.path.exists(f'/home/claude/studio/cards/{m}.py')]
for n in a:
    t=time.time()
    try: next(getattr(m,n) for m in mods if hasattr(m,n) and getattr(getattr(m,n),'__module__','')==m.__name__)(); print('DONE',n,round(time.time()-t,1),flush=True)
    except Exception: traceback.print_exc()
