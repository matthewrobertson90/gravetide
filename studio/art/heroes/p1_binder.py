"""the Wakekeeper from behind: a ring of toothed horn, a spine worn down the coat, ribs fanned like wings, grave candles on the shoulders"""
from p1_lib import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(11)
    coat=M('coat','#6c4cb0','#1e1440',None,.25,.42,0,3.5,.4,wet=.35,streak=.1,streakc='#a89cc8',edge=.9,edgec='#dccfff'); coat2=M('coat2','#4c3488','#140e2a',None,0,.42,0,4,.4,wet=.35,streak=.1,streakc='#9088b0',edge=.9,edgec='#cbbcf5'); lin=M('lin','#8a2f4a','#2c0e1c',None,0,.5,0,5,.3,wet=.3); bone=M('bone','#e8d9b4','#8f7b58','#6a6a58',.25,.45,0,6,.5,edge=.7,wet=.25,grime=.9); wax=M('wax','#f4e6c4','#c9ab7c',None,0,.35,0,7,.2,sss=.3,edge=.3,wet=.3); hairm=M('hair','#3a3446','#0e0c14',None,0,.3,0,9,.3,wet=.6); brass=M('brass','#e0a850','#6a4418','#3f8a78',.25,.28,.8,9,.4,edge=1,edgec='#ffe9b0'); cord=M('cord','#a8854a','#4a3620',None,0,.8,0,20,.5); glove=M('gl','#d8cdb0','#6c6250',None,0,.5,0,9,.4,edge=.5); lea=M('lea','#3a2a2c','#120c10',None,0,.4,0,8,.4,wet=.4)
    G='#b98cff'; UP=pivot((0,0,1.1),8,6,6) if at else pivot((0,0,1.1),4,0,0); X=lambda p:UP@V(p); wd=(.3,.22,.2) if at else (.0,.06,0)
    for s in (-1,1): x=s*(.14+.08*at); y=(.2 if s>0 else -.2)*at; boot(s,x,y,lea,.46,0,None,12,1.2,1.05); sweep([(s*.12,0,1.0),(x,y,.4)],[.15,.11],lea)
    # inner gown, then the coat: tight waist, long split tails
    robe([(1.4,.26,.21,0,0),(1.1,.27,.23,0,0),(.6,.4,.36,0,.03),(.36 if at else .14,.5,.46,0,.06)],lin,9,.06,6,.15,0,9,nu=360,nv=130,wind=(wd[0]*.3,.03,.03))
    with grp(rotM((0,0,0),0,0,180)): robe([(1.55,.28,.23,0,0),(1.2,.265,.235,0,0),(.9,.42,.36,0,-.04),(.45,.68,.58,0,-.14),(.16,.86,.8,0,-.24)] if at else [(1.55,.28,.23,0,0),(1.2,.265,.235,0,0),(.9,.38,.33,0,-.03),(.45,.55,.5,0,-.1),(.05,.7,.7,0,-.2)],coat,9,.09,4,.2,0,9,wind=(-wd[0],-wd[1],wd[2]),gap=(.0,.42),nu=560,nv=200,thick=.022)
    with grp(UP):
        fuse([ell((0,.02,1.75),(.35,.23,.25)),ell((0,.04,1.95),(.2,.17,.15)),ell((0,.0,1.38),(.265,.22,.33))],coat,.03,3)
        robe([(2.06,.19,.19,0,.03),(1.97,.38,.29,0,.04),(1.78,.47,.34,0,.04),(1.62,.47,.35,0,.04)],coat2,9,.045,14,.3,0,12,nu=420,nv=90)
        # tall split collar
        for s in (-1,1):
            def cf(A,B,s=s): a=.25+A*1.75; r=.2+.11*(1-B)+.03*np.sin(A*9); return np.stack([s*np.sin(a)*r*1.15,.03+np.cos(a)*r,1.99+(1-B)*(.36-.12*np.abs(A-.45))],-1)
            sheet(cf,40,16,coat,False,None,.025); q=cf(np.linspace(0,1,24),np.zeros(24)); sweep([tuple(p) for p in q],.016,brass,k=7,n=60)
        # spine down the back
        sp=[V((0,np.interp(z,[1.05,1.25,1.5,1.8,2.0],[.28,.29,.33,.37,.33]),z)) for z in np.linspace(1.04,2.0,13)]
        for i,p in enumerate(sp):
            k=.7+.5*i/12; ell(p,(.052*k,.05,.036),bone,seg=16); sweep([p,p+V((0,.05*k,-.01)),p+V((0,.095*k,-.045))],[.03*k,.022*k,.006],bone,k=8,flat=(1,.8)); [sweep([p,p+V((s*.06*k,.02,.01)),p+V((s*.105*k,.005,.02))],[.022*k,.018*k,.007],bone,k=7) for s in (-1,1)]
        # rib fan
        for s in (-1,1):
            for i in (1,2,3):
                b=V((s*.07,.36,1.5+.12*i)); a=math.radians((14,38,60,80)[i]+(6 if at else 0)); L=(.3,.44,.58,.68)[i]*(1.12 if at else 1); o=V((s*math.cos(a),0,math.sin(a))); m=b+V((s*(.24+.02*i),.12,-.06+.03*i)); e=m+o*L; n_=m.lerp(e,.5)+V((s*.09*(1-i*.12),.05,0)); sweep([b,b.lerp(m,.6)+V((0,.05,-.01)),m,n_,e],[.03,.036,.04,.034,.004],bone,k=10,n=44,flat=(1,.65),lump=.1,seed=i)
        # belt with grave bells
        sweep([(math.sin(q)*.3,-math.cos(q)*.265,1.2+.0*q) for q in np.linspace(0,6.283,30)],.035,lea,flat=(1.2,.4),up=(0,0,1),n=80)
        for i,x in enumerate((-.24,-.13,.13,.24)): p=V((x,.24-.25*abs(x)+.06,1.16-.03*(i%2))); sweep([p,p+V((0,.01,-.07))],.008,cord,k=6); lathe(rotM(p+V((0,.02,-.15)),6),[(-.06,.052),(-.045,.044),(0,.034),(.05,.03),(.07,.008)],brass,28,20,.008)
        # head: bone skull cap, long black hair, ring of horn
        hc=V((0,-.06,2.27)); HM=pivot(hc,2 if at else -3,0,-30)
        with grp(HM):
            cap=fuse([ell(hc+V((0,.03,.07)),(.165,.19,.16)),ell(hc+V((0,.1,-.02)),(.15,.13,.12)),ell(hc+V((0,-.13,.0)),(.13,.08,.09)),ell(hc+V((0,-.2,-.05)),(.06,.06,.07))]+[ell(hc+V((s*.13,-.08,-.03)),(.045,.09,.035)) for s in (-1,1)],None,.012,4); disp(cap,.02,.06); cut(cap,*[ell(hc+V((s*.06,-.21,.015)),(.036,.05,.034)) for s in (-1,1)]); paint(cap,bone); eyes([hc+V((s*.06,-.18,.012)) for s in (-1,1)],.02,G,22,.6,.5)
            sweep([hc+V((-.02,.05,.225)),hc+V((.01,.14,.17)),hc+V((-.015,.2,.08)),hc+V((.0,.215,-.0))],.004,lea,k=6)
            ell(hc+V((0,-.03,-.1)),(.1,.11,.13),M('fc','#5a4a86','#201838',None,0,.4,0,8,.3,wet=.5))
            hair([(hc+V((math.sin(a)*.14,.03+math.cos(a)*.14,-.04)),V((math.sin(a),math.cos(a),0))) for a in np.linspace(-2.1,2.1,15) if abs(a)>.45],hairm,110,.62,.012,3,(0,.1,-1),.05,.03)
        for s in (-1,1):
            ch=X(hc)+V((0,.02,.56)); P=[]; Rr=.39
            for q in np.linspace(-2.62,-.28,14): P.append(ch+V((-s*math.sin(q)*Rr,.0,math.cos(q)*Rr*1.0)))
            r=list(np.linspace(.07,.012,14)); r[-1]=.004; P[0]=X(hc+V((s*.13,.02,.15))); sweep(P,r,bone,k=14,n=70,flat=(1,.8),lump=.12,seed=s+2)
            for i in range(1,12): p=V(P[i]); d=(ch-p).normalized(); sweep([p+d*r[i]*.5,p+d*(r[i]+.055-.002*i)+V((0,0,.012))],[.018-.0008*i,.002],bone,k=7,n=8)
            for i in (1,2,3): torus(P[i],r[i]*1.04,.01,brass,V(P[i+1])-V(P[i-1]),k=6,n=20)
        # candles on the shoulders
    for s in (-1,1):
        for i,(x,y,h) in enumerate(((.3,.14,.15),(.41,.05,.21),(.5,.13,.12))): candle(X((s*x,y,1.91-.12*(x-.3)/.2)),h,.042,wax,True,i+s*5,fh=.17 if not at else .26,lean=((.25,.1) if at else (0,0)),light=.9)
    # candle staff in the left hand
    if at: g=V((.74,-.05,1.62)); d=U((.2,.0,1)); lo=g-d*1.3; hi=g+d*.62; eL=V((.66,.12,1.55)); wL=g+V((-.1,.14,-.03)); eR=V((-.66,.0,1.72)); wR=V((-.8,-.12,2.16))
    else: g=V((.72,-.08,1.4)); d=U((.03,0,1)); lo=g-d*1.38; hi=g+d*.8; eL=V((.64,.14,1.44)); wL=g+V((-.09,.16,-.02)); eR=V((-.6,.14,1.46)); wR=V((-.68,.0,1.12))
    sL,sR=X((.36,.02,1.88)),X((-.36,.02,1.88)); sweep([lo,lo.lerp(hi,.5),hi],[.026,.03,.032],bone,k=12,n=50,lump=.15)
    for t in (.15,.32,.62,.78,.92): ell(lo.lerp(hi,t),(.045,.045,.03),bone,seg=14)
    wrap(g+d*.3,d,.036,.011,cord,5); lathe(frame(hi,d),[(-.04,.03),(0,.06),(.03,.15),(.05,.16),(.055,.0)],brass,40,20,.012); 
    for i,(x,y,h) in enumerate(((0,0,.24),(.09,.03,.14),(-.085,.02,.17),(.01,.09,.1))): candle(hi+d*.05+V((x,y,0)),h,.042,wax,True,i+20,fh=.19 if not at else .3,lean=((.3,.05) if at else (0,0)),light=1.6)
    arm(sL,eL,wL,.12,coat,glove,6,4,.03,.12,.12,upto=.78,cuff=coat2); grip(wL,g-wL,d,glove,1.3,None,1.15,1.1,1)
    arm(sR,eR,wR,.12,coat,glove,6,5,.03,.12,.12,upto=.78,cuff=coat2)
    if at: dh=U((-.25,-.05,1)); ax=U((-1,.1,.28))
    else: dh=U((-.1,0,-1)); ax=U((-.25,.35,-1))
    # hand bell
    if at:
        c=grip(wR,dh,ax,glove,1.3,None,1.15,1.1,-1); b=c+ax*.12
    else: c=grip(wR,dh,U((-.2,-1,-.0)),glove,1.3,None,1.15,1.1,-1); b=c+V((-.02,.02,-.1)); ax=U((-.12,.05,-1))
    sweep([c-ax*.12,b],.024,lea,k=10,n=8); torus(c-ax*.14,.03,.01,brass,ax.orthogonal()); K=1.35 if at else 1.15
    lathe(frame(b,ax,k=K),[(0,.03),(.02,.065),(.08,.09),(.18,.105),(.25,.14),(.285,.175),(.29,.165)],brass,60,40,.014); torus(b+ax*.27*K,.168*K,.013*K,brass,ax,k=8,n=40); torus(b+ax*.1*K,.098*K,.008*K,brass,ax,k=6,n=36); sweep([b+ax*.1*K,b+ax*.33*K],[.01,.012],lea,k=7,n=5); ell(b+ax*.32*K,.04*K,brass,seg=14)
    if at:
        GL.append((b+ax*.25,.5,G,.6)); pt(b+ax*.5+V((0,.15,0)),6,G,.05)
        flame(b+ax*.3*K,.62,.13,'#6a24ff',7,6,(-.75,.1),'#c9a8ff',7,2,.8); flame(b+ax*.16*K,.4,.09,'#6a24ff',6,14,(-.9,-.1),'#c9a8ff',4,0,.4)
    finish('h_binder',pose,3.62,1.66,cx=0 if at else -.02,k=1.0,extra=None)
build(sys.argv[1])
