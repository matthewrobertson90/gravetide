"""one Blender slot, jobs read line by line from jobs.txt (editable while running); exits 90 s after the list is empty"""
import sys; sys.argv=['x']; from pk import *; import subprocess,importlib,traceback
J='/home/claude/studio/place/jobs.txt'; idle=0
def sub(*a): print(subprocess.run(['python3',*a],env={**os.environ,'NOBPY':'1'},capture_output=True,text=True).stdout[-300:].strip(),flush=True)
while idle<30:
    L=[l for l in open(J).read().split('\n') if l.strip()]
    if not L: idle+=1; time.sleep(3); continue
    idle=0; a=L[0].split(); open(J,'w').write('\n'.join(L[1:])); print('>>',L[0],flush=True)
    try:
        if a[0]=='ink': sys.argv=['inks.py']+a[1:]; exec(compile(open('inks.py').read(),'inks.py','exec'),{'__name__':'inks'}); sys.argv=['x']
        elif a[0] in('b6','b7'): M=importlib.import_module(a[0]); importlib.reload(M); M.build(.6 if float(a[1])<.6 else .9); shoot(a[0],float(a[1]),int(a[2])); sub(a[0]+'.py',a[1],a[2],'save')
        else: M=importlib.import_module(a[0]); importlib.reload(M); F=M.frame(a[1]); base(); F.camera(); M.build(F,a[1]); shoot2(F,f'{a[0]}_{a[1]}',float(a[2]),int(a[3])); sub(a[0]+'.py',a[2],a[3],a[1],'save')
    except Exception: traceback.print_exc()
