"""python3 hatch.py "hatch hatch_on" [final] : the iron grate in the ground through which those who come later come up; _on: somebody is under it with a light.
Same kit, light and camera as places.py (it is loaded whole). It lies square to the board and nearly flat, so that whoever stands on it stands on it."""
import sys,os
os.environ.setdefault('PROPS_OUT','/tmp/props/out'); _here=os.path.dirname(os.path.abspath(__file__)); _pl=_here+'/places.py'; __file__=_pl
exec(compile(open(_pl).read().split("if __name__=='__main__':")[0],_pl,'exec'),globals()); P.clear()
def hatch_(on):
    bz,iron,rust,klp,barn=g_('bz iron rust klp barn'); st_=M('hst','#77837f','#29353a','#4f6a44',.45,.5,0,3.4,.9,top='#4d6440',topamt=.2,edge=.9,edgec='#e2ecdf',wet=.5)
    R=.74; rs=Rn(6)
    # a kerb of flat stones, sunk to their backs
    for s in (-1,1):
        for j in range(3):
            x=(-1+j)*.62; box((x,s*(R+.17),.012),(.58,.24,.09),st_,(rs.uniform(-.02,.02),0,rs.uniform(-.03,.03)),.03,.01,j+s*4+9,cuts=6); box((s*(R+.17),x,.012),(.24,.58,.09),st_,(0,rs.uniform(-.02,.02),rs.uniform(-.03,.03)),.03,.01,j+s*4+30,cuts=6)
    # what is under it: black, or a light somebody carries
    if on:
        g=portglow(); r=[n for n in g.node_tree.nodes if n.type=='MAP_RANGE'][0]; r.inputs['From Max'].default_value=.95; g.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.0
        ell((0,0,.004),(R*1.36,R*1.36,.006),g,seg=48); pt((0,0,.03),7,'#ff8a34',.3); pt((0,0,.7),5,'#ff9a44',.5); GL.append((V((0,0,.05)),1.15,'#ff8a34',.5))
    else: box((0,0,.004),(2*R,2*R,.008),G['drk'],(0,0,0),.002,0,1,cuts=1)
    # the frame, and the bars let into it
    for s in (-1,1): box((0,s*R,.05),(2*R+.16,.15,.10),bz,(0,0,0),.02,.008,s+3,cuts=6); box((s*R,0,.05),(.15,2*R+.16,.10),bz,(0,0,0),.02,.008,s+6,cuts=6)
    rivets([(sx*R,sy*R,.105) for sx in (-1,1) for sy in (-1,1)]+[(s*R,0,.105) for s in (-1,1)]+[(0,s*R,.105) for s in (-1,1)],.045,iron)
    for i in range(6): x=-.55+.22*i; sweep([(x,-R+.04,.075),(x+rs.uniform(-.012,.012),0,.08+rs.uniform(-.006,.006)),(x,R-.04,.075)],.040,rust,k=9,lump=.16,seed=i,n=26)
    for y in (-.36,.36): sweep([(-R+.04,y,.098),(0,y,.10),(R-.04,y,.098)],.034,iron,k=8,lump=.12,n=26)
    torus((0,.0,.125),.13,.026,bz,(0,.12,1),n=34); pebbles(5,[st_,barn],1.05,.95,.04,12)
KW=dict(W=2.1,H=1.0,turn=0,el=46)
P['hatch']=(lambda:hatch_(False),dict(KW,lockkey='hatch')); P['hatch_on']=(lambda:hatch_(True),dict(KW,lockkey='hatch'))
if __name__=='__main__':
    import json,time as _t
    lk_f=OP+'locks.json'
    for n in sys.argv[1].split():
        f,kw=P[n]; kw=dict(kw); key=kw.pop('lockkey'); t0=_t.time(); start(); G=stones(); mm(); os.environ['AAA_KW']='{"key":78,"fill":20,"rim":112,"rim2":56,"sat":1.0,"low":2}'
        f(); shoot2(n,**kw); D=json.load(open(lk_f)) if os.path.exists(lk_f) else {}; lock=D.get(key) if n!=key else None; r=grade(n,Q=256,lock=lock,maxw=.97,maxh=.86); print(n,'%.0fs'%(_t.time()-t0),[round(float(v),3) for v in r],flush=True)
        if n==key: D[key]=[float(v) for v in r]; json.dump(D,open(lk_f,'w'))
