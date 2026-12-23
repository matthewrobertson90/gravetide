"""python3 all.py scale samples scene:pw,scene:p ... [layout] : several scenes in one Blender slot"""
import sys; A=sys.argv[1:]; from pk import *; import importlib,traceback
sc,n=float(A[0]),int(A[1])
for it in A[2].split(','):
    nm,_,vs=it.partition(':'); M=importlib.import_module(nm)
    for v in (vs or 'pw'):
        try:
            F=M.frame(v); k=f'{nm}_{v}'
            if NB:
                if os.path.exists(f'{PO}/{k}_b.npy'): M.comp(F,k,f"{PA}/{nm}{'_w' if v=='w' else ''}.webp")
            else:
                base(); F.camera(); M.build(F,v)
                if 'layout' in A: json.dump(dict(marks=F.marks,lights=F.lights,beams=F.beams),open(f'{PO}/{k}.json','w')); print('layout',k,flush=True)
                else:
                    shoot2(F,k,sc,n)
                    if 'now' in A: import subprocess; print(subprocess.run(['python3',f'{nm}.py',str(sc),str(n),v,'save'],env={**os.environ,'NOBPY':'1'},capture_output=True,text=True).stdout[-300:],flush=True)
        except Exception: print('FAIL',nm,v); traceback.print_exc()
