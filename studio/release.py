"""python3 studio/release.py [--fast]   Rebuild the interface, run the checks, and give every script and stylesheet a new version number so browsers do not mix old and new files. Then commit and push main AND gh-pages (see HANDBOOK.md)."""
import re,subprocess,sys,os,time,functools; print=functools.partial(print,flush=True)
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def run(c,t=1800):   # a check that runs too long has failed, and the rest go on
    t0=time.time()
    try: r=subprocess.run(c,cwd=R,capture_output=True,text=True,timeout=t)
    except subprocess.TimeoutExpired: print('FAIL '+' '.join(c)+f' (more than {t}s)'); return False
    o=(r.stdout+r.stderr).strip().splitlines(); print(('ok   ' if r.returncode==0 else 'FAIL ')+' '.join(c)+f' ({time.time()-t0:.0f}s)'+' | '+(o[-1][:150] if o else '')); return r.returncode==0 and not any(re.search(r'\b[1-9]\d* failed',l) for l in o)
from concurrent.futures import ThreadPoolExecutor
fast='--fast' in sys.argv
ok=run(['python3','studio/ui/build.py','--go']); ok=run(['bash','studio/fx/build.sh','go']) and ok; ok=run(['python3','studio/ui/clash.py']) and ok   # two scripts with one name
ok=run(['node','studio/wiki/build.js']) and run(['node','tests/wiki.js']) and ok   # the encyclopaedia, made from the game's own data
def rules():   # without a screen
    r=run(['node','studio/ten/tools/smoke.js'])   # every card, rig, line, Named item, blend and place of the tree in some fight
    r=run(['node','tests/ten.js','60' if fast else '300','5']) and r   # careers through launch, Run, settle and the Market; saves there and back, and broken
    for t in ('widen','sea','open','hunt','aims','down','mission','people','loot','lessons','fixes','companies_rules','builds13','thirteen','words13','hints13','swallow','trycard','review13','polish13','water','tree15','fifteen_reaver','fifteen_pyre','fifteen_storm','fifteen_stalker','fifteen_binder','ahead15'): r=run(['node',f'tests/{t}.js']) and r
    return (fast or run(['node','studio/ten/tools/gates.js','6','12'])) and r
def screens():   # in a browser
    r=run(['python3','tests/town.py'])   # the town, every badge, a fight taken up again, old drawers untouched
    r=run(['python3','tests/taps.py','fold,phone']) and r; r=run(['python3','tests/thunder.py']) and r; r=run(['python3','tests/back.py']) and r; r=run(['python3','tests/take.py']) and r; r=run(['python3','tests/prize.py']) and r; r=run(['python3','tests/shores.py']) and r; r=run(['python3','tests/shorewords.py']) and r; r=run(['python3','tests/folk.py','8213','fold']) and r   # every tap answers; people and prizes on the board
    r=run(['python3','tests/goback.py']) and r; r=run(['python3','tests/polish13.py','fold,bars,phone']) and r; r=run(['python3','tests/goals.py']) and r; r=run(['python3','tests/fell.py']) and r; r=run(['python3','tests/tree15.py']) and r; r=run(['python3','tests/crowd.py','fold,phone']) and r; r=run(['python3','tests/book.py']) and r   # the encyclopaedia opened from the game, from a folder of its own
    r=run(['python3','studio/ten/tools/field.py','true','60' if fast else '200']) and r   # what End turn said against what was lost
    r=run(['python3','tests/companies.py']) and r; r=run(['python3','studio/ten/tools/field.py','ground','25' if fast else '60']) and r   # companies on four screens; what every square says against what End turn does
    return run(['python3','tests/session.py'],3000) and r   # the first three maps of all five classes, through the real screens
with ThreadPoolExecutor(2) as x: ok=all([f.result() for f in (x.submit(rules),x.submit(screens))]) and ok
if not ok: sys.exit('Not released: fix the failures above.')
p=R+'index.html'; h=open(p).read(); v=max([int(x) for x in re.findall(r'\?v=(\d+)"',h)]+[0])+1
h=re.sub(r'(<script src="[\w/]+\.js)(?:\?v=\d+)?"',rf'\1?v={v}"',h); h=re.sub(r'(<link rel="stylesheet" href="[\w/]+\.css)(?:\?v=\d+)?"',rf'\1?v={v}"',h)
open(p,'w').write(h); print('files are now version',v)
