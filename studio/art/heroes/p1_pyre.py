"""the Wrecklight from behind: charred antlers, red wrecker's coat burning at the hem, kindling on the back, lantern on a crook"""
from p1_lib import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(5)
    coat=ember(M('coat','#a03a22','#3a120e','#5a2a1c',.3,.42,0,4,.45,wet=.45,streak=.15,streakc='#c9805a',edge=.8,edgec='#ffc79a'),'#ff3c0a',6,(.12,.62),6,.022); lin=M('lin','#2c1a18','#0e0a0c',None,0,.6,0,5,.4); cape=M('cape','#4a3a36','#17110f','#6a2c1c',.35,.45,0,6,.6,wet=.4,edge=.9,edgec='#e8a47c',streak=.25,streakc='#a08070'); hoodm=M('hood','#5a302a','#1c100f','#2c2422',.4,.45,0,6,.6,wet=.4,edge=.9,edgec='#f0b08c'); char=ember(M('char','#6a4c3a','#1a1210',None,0,.6,0,7,.7,edge=1,edgec='#e0a884',st=(2,2,.6)),'#ff4a10',7,None,3.2,.022); wood=M('wood','#a07a4c','#40291a','#5b6a3a',.25,.6,0,5,.7,st=(3,3,.4),edge=.7,wet=.2); rp=M('rope','#c2a266','#5f4a2c',None,0,.8,0,20,.6); lea=M('lea','#6a4128','#25160e',None,0,.42,0,8,.5,wet=.4,edge=.9); iron=M('iron','#5c676b','#20272b','#8a4a2a',.55,.4,.8,8,.5,edge=.9); brass=M('brass','#d09a48','#5a3b18','#7a4a28',.3,.32,.75,9,.5,edge=.9,edgec='#ffe9b0'); glove=M('gl','#7a5034','#2a1a10',None,0,.5,0,9,.5,edge=.8); hot=glow('#ff5a14',7); mask=ember(M('mask','#8a5a40','#2a1812',None,0,.5,0,8,.6,edge=.9),'#ffb050',9,None,9,.03)
    UP=pivot((0,0,1.0),13,-7,-8) if at else pivot((0,0,1.0),5,1,0); X=lambda p:UP@V(p); wd=(-.22,.12,.06) if at else (-.03,.05,0)
    for s in (-1,1):
        x=s*(.19+.1*at); y=(-.26 if s>0 else .2)*at; sweep([(s*.14,0,1.0),(x,y,.6),(x,y,.35)],[.17,.14,.12],lin); boot(s,x,y,lea,.46,0,iron,14,1.3,1.1)
    robe([(1.4,.3,.24,0,0),(1.0,.36,.3,0,0),(.6,.44,.38,0,.02),(.3,.5,.44,0,.03)],lin,9,.05,6,.2,0,9,nu=320,nv=110,wind=wd)
    with grp(rotM((0,0,0),0,0,180)): robe([(1.5,.3,.25,0,0),(1.2,.31,.26,0,0),(.9,.44,.37,0,-.03),(.6,.6,.5,0,-.08),(.32,.72,.6,0,-.13)],coat,9,.1,11,.3,.02,10,wind=(-wd[0],-wd[1],wd[2]),gap=(.02,.36),nu=560,nv=200,thick=.02)
    with grp(UP):
        fuse([ell((0,.03,1.72),(.4,.27,.28)),ell((0,.06,1.95),(.24,.2,.16)),ell((0,.02,1.36),(.31,.25,.35))],coat,.035,3)
        # layered shoulder cape, ragged like burnt sailcloth
        robe([(2.1,.17,.17,0,.03),(1.98,.42,.32,0,.05),(1.74,.56,.42,0,.05),(1.33,.6,.47,0,.06)],cape,8,.055,9,.36,.02,12,wind=(wd[0]*.5,wd[1]*.5,.02),nu=480,nv=130)
        robe([(2.14,.19,.19,0,.03),(2.03,.4,.31,0,.05),(1.84,.53,.4,0,.05),(1.72,.55,.42,0,.05)],hoodm,9,.045,14,.35,0,14,nu=420,nv=90)
        # kindling slung across the small of the back
        kc=V((0,.44,1.2)); 
        for i in range(17):
            a=i*2.4; r=.035*math.sqrt(i); o=V((0,math.cos(a)*r*.8,math.sin(a)*r)); L=.62*R_.uniform(.75,1.1); q=R_.uniform(-.05,.05); t=.16; p0=kc+o+V((-L,q,-L*t+R_.uniform(-.04,.04))); p1=kc+o+V((L,-q,L*t+R_.uniform(-.04,.04))); sweep([p0,p0.lerp(p1,.35)+V((0,.02,.02)),p0.lerp(p1,.7),p1],[.02,.03,.032,.024],wood if i%3 else char,k=9,lump=.2,seed=i); 
            if i%2==0: e=p0 if i%4 else p1; ell(e,.024,hot,seg=10); GL.append((e,.1,'#ff7a30',.4))
        ax=V((1,0,.16)); [wrap(kc+ax*t,ax,.165,.017,rp,3,seed=int(t*9)) for t in (-.3,.3)]
        for s in (-1,1): sweep([kc+ax*s*.3+V((0,.1,.13)),V((s*.33,.44,1.55)),V((s*.33,.36,1.85)),V((s*.3,.05,2.05))],.034,lea,flat=(.4,1.3),up=(0,1,0))
        # head turned to our right: hood, ember mask, driftwood antlers
        hc=V((0,-.08,2.24)); HM=pivot(hc,4 if at else -2,0,-34)
        with grp(HM):
            cowl(hc,hoodm,1.2,rp,(0,.26,-.12)); robe([(2.36,.2,.23,0,.0),(2.2,.27,.29,0,.02),(2.04,.36,.36,0,.05),(1.92,.42,.4,0,.07)],hoodm,7,.04,21,.25,0,10,nu=300,nv=70,gap=(.75,.7)); head(hc+V((0,-.06,-.02)),mask,1.12,.9,1.5,1.2,1.4,.0,.5,lit=6,eye='#ffb050',vox=.012); pt(hc+V((0,-.45,-.05)),4,'#ff7a30',.05); GL.append((hc+V((0,-.3,0)),.2,'#ff7a30',.4))
            hair([(hc+V((s*.13,-.17,.02-.03*q)),V((s*.6,-.6,0))) for s in (-1,1) for q in (0,1,2)],M('lock','#c0502c','#4a160c',None,0,.4,0,9,.3,wet=.4),36,.5,.013,4,(0,-.05,-1),.04,.03)
            for s in (-1,1):
                b=hc+V((s*.12,.02,.2)); P=[b,b+V((s*.12,.02,.14)),b+V((s*.3,.03,.26)),b+V((s*.36,.0,.48)),b+V((s*.52,-.03,.68))]; sweep(P,[.062,.055,.05,.042,.02],char,lump=.3,seed=s+3,k=12)
                for q,d,L,r in ((1,(s*.1,.0,1),.3,.036),(2,(s*1,.02,.35),.34,.036),(3,(-s*.45,0,1),.27,.03),(3,(s*1,0,.25),.2,.024)):
                    d=U(d); e=P[q]+d*L; sweep([P[q],P[q]+d*L*.5+V((0,0,-.03)),e],[r,r*.85,r*.4],char,lump=.3,seed=q+s,k=10); ell(e,r*.5,hot,seg=10); GL.append((e,.1,'#ff7a30',.45))
                ell(P[-1],.02,hot,seg=10); GL.append((P[-1],.11,'#ff7a30',.5))
    sL,sR=X((.4,.02,1.88)),X((-.4,.02,1.88))
    if at: g=V((.8,-.12,2.02)); d=U((.32,.03,1)); lo=g-d*1.0; hi=g+d*.72; eL=V((.74,.02,1.6)); wL=g+V((-.08,.13,-.12)); eR=V((-.78,.0,1.58)); wR=V((-1.08,-.18,1.8))
    else: g=V((.72,-.12,1.38)); d=U((.03,-.02,1)); lo=g-d*1.36; hi=g+d*1.05; eL=V((.7,.1,1.42)); wL=g+V((-.08,.17,-.02)); eR=V((-.66,.12,1.42)); wR=V((-.84,.02,1.1))
    sweep([lo,lo.lerp(hi,.33),lo.lerp(hi,.66),hi],[.042,.04,.044,.036],wood,k=12,lump=.14,n=60); [wrap(lo.lerp(hi,t),d,.045,.013,rp,n) for t,n in ((.93,5),(.45,4))]
    o=U((1,.12,0)); c=hi; sweep([c-d*.06,c+d*.1+o*.02,c+d*.2+o*.14,c+d*.15+o*.3,c+d*.03+o*.32],[.03,.027,.025,.021,.015],iron); h=c+d*.03+o*.32
    if at: la=U((-.75,0,.55)); lp=h+V((.04,0,-.03)); lantern(lp,.86,brass,'#ff8a34',11,30,1.0,la,1.25); lc=lp-la*.36
    else: lp=h+V((0,0,-.1)); chain([h,lp],.016,iron); lantern(lp,.86,brass,'#ff8a34',10,24,.9,(0,.05,1),1.1); lc=lp+V((0,0,-.36))
    pt(lc+V((-.1,.35,.0)),26 if at else 16,'#ff8a40',.1)
    if at:
        flame(lc+V((0,0,.1)),.5,.17,'#ff4a08',9,4,(.45,.05),'#ffb040',7,2,.9)
        for i in range(26): p=lc+V((R_.gauss(.02,.2),R_.gauss(0,.1),R_.gauss(-.25,.22))); ell(p,R_.uniform(.006,.015),hot,seg=6); GL.append((p,.05,'#ff8a40',.4))
    arm(sL,eL,wL,.14,coat,glove,6,4,.03,.12,.05,upto=.75,cuff=cape); grip(wL,g-wL,d,glove,1.35,None,1.15,1.12,1)
    arm(sR,eR,wR,.14,coat,glove,6,5,.03,.12,.05,upto=.75,cuff=cape)
    if at: hand(wR,(-.8,-.2,.6),(-.1,-1,.5),glove,1.35,.35,None,.35,1,r=1.1); q=wR+V((-.2,-.14,.2)); flame(q,.34,.11,'#ff4a08',9,9,(-.15,0),'#ffb040',6,1.2,.7)
    else: hand(wR,(-.12,-.12,-1),(.75,-.6,0),glove,1.35,.42,None,.18,1,r=1.12)
    # flasks of lamp oil on the hip
    for i,x in enumerate((-.34,-.2)): p=X((x,.36-.0*i,1.0)); lathe(rotM(p,8,0,0),[(-.13,.02),(-.12,.06),(0,.065),(.05,.03),(.09,.024)],brass,30,24,.008); sweep([p+V((0,0,.08)),X((x,.3,1.2))],.01,rp)
    finish('h_pyre',pose,3.5,1.58,cx=-.12 if at else -.06,k=1.0)
build(sys.argv[1])
