"""python3 pennon.py "pennon" [final] : the mark of a captain: a bronze pennant on an iron staff. The sign of his order is laid on it by the screen (6_mob.js).
Same kit, light and camera as places.py. The staff's foot is at 88% of the height, the middle of the plate at 34%."""
import sys,os
os.environ.setdefault('PROPS_OUT','/tmp/props/out'); _here=os.path.dirname(os.path.abspath(__file__)); _pl=_here+'/places.py'; __file__=_pl
exec(compile(open(_pl).read().split("if __name__=='__main__':")[0],_pl,'exec'),globals()); P.clear()
def pennon():
    bz,iron,rope_=g_('bz iron rope'); pl=M('pn','#c08a48','#4a3118','#3f8f7c',.40,.36,.8,4,.35,edge=1,edgec='#ffe2a6',wet=.2)
    sweep([(-.62,.06,-.1),(-.62,.06,1.2),(-.62,.06,2.62)],[.06,.055,.045],iron,n=40,k=12,lump=.06)
    sweep([(-.62,.06,2.6),(-.62,.06,2.72),(-.62,.06,2.96)],[.06,.10,.004],bz,n=24,k=12); torus((-.62,.06,2.56),.075,.026,bz,n=30)
    sweep([(-.72,0,2.40),(0,-.01,2.42),(.66,0,2.40)],.045,iron,k=10,n=40); [ell((x,0,2.40),(.075,.075,.075),bz,seg=16) for x in (-.76,.70)]
    # the plate: square above, swallow-tailed below, its edge turned up
    q=[(-.50,2.34),(.56,2.34),(.56,1.02),(.03,1.30),(-.50,1.02)]; o=mesh([(x,-.05,z) for x,z in q]+[(x,.03,z) for x,z in q],[(0,1,2,3,4),(9,8,7,6,5)]+[(i,5+i,5+(i+1)%5,(i+1)%5) for i in range(5)],None,None,False,'pn'); o=fuse([o],None,.02,2); disp(o,.012,.12); paint(o,pl)
    e=[(x,-.07,z) for x,z in q]; [sweep([e[i],e[(i+1)%5]],.040,bz,n=22,k=9) for i in range(5)]; rivets([(x,-.10,2.26) for x in (-.42,.48)],.04,iron)
    for x in (-.32,.03,.38): torus((x,-.0,2.38),.075,.024,rope_,(1,0,0),n=24)
P['pennon']=(pennon,dict(W=1.7,H=3.0,turn=10,el=12))
if __name__=='__main__':
    import time as _t
    for n in sys.argv[1].split():
        f,kw=P[n]; t0=_t.time(); start(); G=stones(); mm(); os.environ['AAA_KW']='{"key":100,"fill":20,"rim":112,"rim2":56,"sat":1.1,"low":2.4}'
        f(); shoot2(n,**kw); r=grade(n,Q=192,maxw=.97,maxh=.86); print(n,'%.0fs'%(_t.time()-t0),[round(float(v),3) for v in r],flush=True)
