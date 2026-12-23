"""marks without Blender: every bpy call is swallowed, the placement maths runs for real"""
import sys,os; os.environ['NOBPY']='1'; from unittest.mock import MagicMock
import pk, ek, json, importlib, numpy as np, traceback; from scipy.spatial.transform import Rotation as Ro
class Eu:
    def __init__(s,r): s.m=Ro.from_euler('xyz',[float(x) for x in r]).as_matrix()
    def to_matrix(s): return s.m
mm=lambda *a,**k: MagicMock()
class NG:
    def __init__(s,*a,**k): pass
    def __enter__(s): return s
    def __exit__(s,*a): pass
new=dict(bpy=MagicMock(),bmesh=MagicMock(),Euler=Eu,Vector=lambda v:np.array(v,float),Matrix=MagicMock(),noise=MagicMock(),pt=mm,lamp=mm,ball=mm,mat=mm,mesh=mm,tubes=mm,grp=NG,blocks=mm,carved=mm,lathe=mm,sheet=mm,G=mm,box=mm,rock=mm,tuft=mm,leafy=mm,inst=mm,sunl=mm,emis=mm,random=__import__('random'),bottle=mm,rivets=mm,barnacles=mm,kelp=mm,candle=mm,lantern=mm,rope=mm,chain=mm,hook=mm,flame=mm,mats=mm)
for f in ('wood','metal','iron','brass','fabric','oilcloth','paper','stone','plain','rmap','pane','water'): new[f]=mm
for k,v in new.items(): setattr(pk,k,v); setattr(ek,k,v)
for nm in 'slipway locker cardtable treefloor mirror office market ledger charttable'.split():
    M=importlib.import_module(nm)
    for v in 'pw':
        try: F=M.frame(v); M.build(F,v); json.dump(dict(marks=F.marks,lights=F.lights,beams=F.beams),open(f'{pk.PO}/{nm}_{v}.json','w')) if not os.path.exists(f'{pk.PO}/{nm}_{v}_b.npy') or 'force' in sys.argv else None
        except Exception: print('FAIL',nm,v); traceback.print_exc()
import layout
