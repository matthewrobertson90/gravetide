"""python3 studio/release.py [--fast]   Rebuild the interface, run the checks, and give every script and stylesheet a new version number so browsers do not mix old and new files. Then commit and push main AND gh-pages (see HANDBOOK.md)."""
import re,subprocess,sys,os,time
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def run(c,t=900):
    t0=time.time(); r=subprocess.run(c,cwd=R,capture_output=True,text=True,timeout=t); o=(r.stdout+r.stderr).strip().splitlines(); print(('ok   ' if r.returncode==0 else 'FAIL ')+' '.join(c)+f' ({time.time()-t0:.0f}s)'+' | '+(o[-1][:150] if o else '')); return r.returncode==0 and not any(re.search(r'\b[1-9]\d* failed',l) for l in o)
ok=run(['python3','studio/ui/build.py','--go'])
for t in ['rules','items','board','tree','endgame','endgame_data','cls_pyre','cls_stalker','storm','binder','shore','world','aims','clear','graze','feel','open','down','snap','ways']+([] if '--fast' in sys.argv else ['fuzz','fuzz2']): ok=run(['node',f'tests/{t}.js']) and ok
ok=run(['python3','tests/play.py']) and ok
if '--fast' not in sys.argv: ok=run(['python3','studio/descent/tools/resume.py']) and ok   # closing the page in a fight is no way out
if '--fast' not in sys.argv: ok=run(['python3','tests/clear_ui.py'],1500) and ok
if '--fast' not in sys.argv: ok=run(['python3','tests/migrate.py']) and ok   # characters from every older version
if not ok: sys.exit('Not released: fix the failures above.')
p=R+'index.html'; h=open(p).read(); v=max([int(x) for x in re.findall(r'\?v=(\d+)"',h)]+[0])+1
h=re.sub(r'(<script src="[\w/]+\.js)(?:\?v=\d+)?"',rf'\1?v={v}"',h); h=re.sub(r'(<link rel="stylesheet" href="[\w/]+\.css)(?:\?v=\d+)?"',rf'\1?v={v}"',h)
open(p,'w').write(h); print('files are now version',v)
