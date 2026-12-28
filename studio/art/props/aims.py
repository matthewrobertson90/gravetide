"""python3 aims.py "winch_0 winch_1 ... bell deck capbase" [final] : what the maps without a boss are about, and the base a captain stands on (12.1).
Same kit, light and camera as places.py (it is loaded whole).
winch_0..5: the capstan of places.py, its head ten degrees further each time. Six bars, so the sixth step is the first picture again: played in a row it turns.
bell: what the winch raises, on its own ring; the screen lets it up out of the water (6_aim.js). deck: a square of the wreck, seen from above, laid flat like the hatch. capbase: the same, round."""
import sys,os
os.environ.setdefault('PROPS_OUT','/tmp/props/out'); _here=os.path.dirname(os.path.abspath(__file__)); _pl=_here+'/places.py'; __file__=_pl
_src=open(_pl).read().split("if __name__=='__main__':")[0]; assert 'a=i*math.pi/3+.28' in _src and 'np.linspace(0,6.283,9)[:-1]: c,d' in _src
exec(compile(_src.replace('a=i*math.pi/3+.28','a=i*math.pi/3+.28+TURN').replace('np.linspace(0,6.283,9)[:-1]: c,d','np.linspace(TURN,6.283+TURN,9)[:-1]: c,d'),_pl,'exec'),globals()); WKW=dict(P['winch'][1]); P.clear(); TURN=0
def turned(k):
    def f():
        global TURN
        TURN=math.radians(10*k); winch()
    return f
for k in range(6): P[f'winch_{k}']=(turned(k),dict(WKW,lockkey='winch_0'))
def bell():
    bz,iron,rope_,barn,klp,rust=g_('bz iron rope barn klp rust'); bl=M('bell','#e0ae52','#6a481c','#3f8f7c',.42,.3,.7,5,.4,edge=1,edgec='#ffefc0',wet=.35); k=3.6; c=V((0,0,1.62))
    lathe(rotM(c,0,0,0,k),[(.03,.02),(.0,.07),(-.05,.115),(-.17,.14),(-.3,.175),(-.38,.225),(-.41,.23),(-.4,.2),(-.25,.13)],bl,120,100,.014); [torus(c+V((0,0,z*k)),r_*k,.032,bl,k=8,n=60) for z,r_ in ((-.07,.127),(-.24,.158),(-.33,.196))]
    # the crown it hangs by, and the first links of its chain
    torus(c+V((0,0,.16)),.16,.055,iron,(0,1,0),k=10); torus(c+V((0,0,.42)),.14,.045,iron,(1,0,0),k=10); torus(c+V((0,0,.66)),.14,.045,iron,(0,1,0),k=10)
    sweep([c+V((0,0,-1.1)),c+V((.02,0,-1.52))],.05,iron,k=8); ell(c+V((.02,0,-1.56)),.13,iron,seg=16)
    rivets([(math.sin(a)*.60,-math.cos(a)*.60,.62) for a in np.linspace(0,6.283,15)[:-1]],.03,iron); weeds([(-.62,-.45,.42),(-.4,-.66,.36),(.2,-.78,.34),(.6,-.5,.44),(.45,-.62,.36)],klp,8,(.28,.5),.045)
    GL.append((c+V((0,-.1,-.7)),1.0,'#ffae4a',.3)); pt(c+V((.3,-1.2,-.4)),18,'#ffb45a',.2)
def deck():
    bz,iron,rope_,barn,klp,rust,pil,pl2=g_('bz iron rope barn klp rust pil pl2'); rs=Rn(3); R=.9
    box((0,0,.004),(2*R,2*R,.008),G['drk'],(0,0,0),.002,0,1,cuts=1)
    # planks across, two of them broken over the open hold, and the beams they were nailed to
    for y in (-.62,.62): box((0,y,.03),(2*R,.16,.08),pil,(0,0,0),.014,.02,int(y*9)+20,cuts=8)
    for i in range(7):
        x=-.78+.26*i; m=(pl2,pil)[i%2]; j=rs.uniform(-.02,.02)
        if i in (2,3,4): [box((x+j,s*(.70-.03*(i==3)),.075),(.24,.46+.1*(i%2),.07),m,(0,0,rs.uniform(-.04,.04)),.014,.03,i*3+s+5,cuts=8) for s in (-1,1)]
        else: box((x+j,0,.075),(.24,2*R*rs.uniform(.95,1.0),.07),m,(0,0,rs.uniform(-.015,.015)),.014,.02,i,cuts=10)
        rivets([(x+j,s*.62,.115) for s in (-1,1)],.026,bz)
    # a bronze coaming round the hold, worn where ropes ran over it
    for s in (-1,1): box((0,s*.44,.12),(.96,.10,.12),bz,(0,0,0),.02,.008,s+3,cuts=6); box((s*.46,0,.12),(.10,.92,.12),bz,(0,0,0),.02,.008,s+6,cuts=6)
    pt((0,0,.05),3.5,'#ffae4a',.3); GL.append((V((0,0,.05)),.8,'#ffae4a',.35)); rope([(-.8,-.3,.13),(-.62,-.1,.13),(-.52,.05,.2),(-.3,.1,.06)],.032,rope_); weeds([(.72,-.8,.12),(-.75,.7,.12)],klp,3,(.12,.2),.03)
def capbase():
    bz,iron,rope_=g_('bz iron rope'); dk=M('cbd','#5a4a30','#1d1a14','#3f8f7c',.5,.45,.6,5,.4,edge=.7,edgec='#e8c27e',wet=.35); I=Matrix.Translation((0,0,0))
    lathe(I,[(0,.98),(.05,1.0),(.10,.97),(.13,.90),(.12,.80),(.07,.76),(.06,.4),(.06,.01)],bz,140,60,.012); torus((0,0,.105),.90,.045,bz,k=10,n=90); lathe(I,[(.066,.74),(.075,.70),(.075,.01)],dk,120,30,.01)
    # eight wedges pointing outwards, like the card of a compass, so it is told from every round thing in the game
    for i in range(8):
        a=i*math.pi/4; c,d=math.sin(a),-math.cos(a); L=(.70,.56)[i%2]; w=(.13,.09)[i%2]; o=mesh([(c*L,d*L,.085),(d*-w+c*.2,c*w+d*.2,.085),(c*.08,d*.08,.125),(d*w+c*.2,-c*w+d*.2,.085)],[(0,1,2),(0,2,3)],bz,None,False,'w'); sweep([(c*.12,d*.12,.09),(c*L*.6,d*L*.6,.10),(c*L,d*L,.085)],[.05,.045,.006],bz,k=8,n=16)
    rivets([(math.sin(a)*.83,-math.cos(a)*.83,.115) for a in np.linspace(0,6.283,17)[:-1]],.03,iron)
FKW=dict(W=2.1,H=1.0,turn=0,el=46)
P['bell']=(bell,dict(W=2.0,H=2.4,turn=12)); P['deck']=(deck,dict(FKW)); P['capbase']=(capbase,dict(FKW))
if __name__=='__main__':
    import json,time as _t
    lk_f=OP+'locks.json'
    for n in sys.argv[1].split():
        f,kw=P[n]; kw=dict(kw); key=kw.pop('lockkey',None); t0=_t.time(); start(); G=stones(); mm(); flat=n in('deck','capbase'); os.environ['AAA_KW']='{"key":100,"fill":20,"rim":112,"rim2":56,"sat":1.1,"low":2.4}' if flat or n=='bell' else '{"key":94,"fill":16,"rim":112,"rim2":56,"sat":1.1,"low":2.4}'
        f(); shoot2(n,**kw); D=json.load(open(lk_f)) if os.path.exists(lk_f) else {}; lock=D.get(key) if key and n!=key else None; r=grade(n,Q=256,lock=lock,maxw=.97 if flat else .95,maxh=.86 if flat or n=='bell' else .82); print(n,'%.0fs'%(_t.time()-t0),[round(float(v),3) for v in r],flush=True)
        if n==key: D[key]=[float(v) for v in r]; json.dump(D,open(lk_f,'w'))
