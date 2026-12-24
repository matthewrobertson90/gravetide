"""the five crew: living harbour people. p1_crew.py deckhand|bell|lamp|net|captain i|a|c [final]   c = card picture, from the front"""
from p1_lib import *
def FACE(hc):
    k=dict(deckhand=dict(s=1.26,wide=1.12,iris='#40220f',brow='#241410',lip='#a8483a',nose=1.1,smile=.7),bell=dict(s=1.34,kid=1,wide=1.04,iris='#3a86a0',brow='#8a4c22',lip='#c0604e',nose=.75,smile=1.3,look=(.12,.0)),lamp=dict(s=1.34,kid=1,wide=1.0,iris='#3e2210',brow='#1c100c',lip='#b05a4c',nose=.8,smile=1.1,look=(-.15,.05)),net=dict(s=1.24,old=.7,wide=1.0,iris='#5a7a5a',brow='#cfc8b8',lip='#a85a48',nose=1.15,smile=1.0),captain=dict(s=1.24,old=.55,wide=1.02,iris='#4f86a8',brow='#efe9dc',lip='#a05a4c',nose=1.25,smile=.2))[who]; face2(hc,skin,**k); pt(hc+V((-.35,-.85,.02)),9,'#ffc890',.12); pt(hc+V((.3,-.8,-.15)),5 if who=='lamp' else 2.5,'#ffd8b8',.15)
who,pose=sys.argv[1:3]; at=pose=='a'; card=pose=='c'; start(); R_=random.Random(4); HX=0
SK=dict(deckhand=('#a86a44','#5a2f1e'),bell=('#e0a07c','#8a4c38'),lamp=('#96603f','#4c2a1c'),net=('#c98a62','#6e402c'),captain=('#d8987a','#8a4a3a'))[who]
skin=M('skin',*SK,None,0,.45,0,6,.2,wet=.2,sss=.15,edge=.25,grime=.55); lea=M('lea','#7a4a2c','#2e1a10',None,0,.42,0,8,.45,wet=.35,edge=.8,edgec='#ffd9a0'); wood=M('wood','#b8854e','#50331d',None,0,.55,0,5,.7,st=(3,3,.4),edge=.7,wet=.2); rp=M('rope','#d2b47a','#6c5230',None,0,.8,0,20,.6); iron=M('iron','#6a767a','#262d31','#8a4a2a',.45,.38,.8,8,.4,edge=.9); brass=M('brass','#e2a648','#70481a',None,0,.25,.8,9,.35,edge=1,edgec='#ffe9b0'); gold=M('gold','#f0bc58','#8a5c1e',None,0,.25,.75,9,.2,edge=1,edgec='#fff0c0')
def _hem(seed=1,tatter=.35,strips=9,holes=0,start=.55): return lambda U,W: W<1-tatter*np.clip(fbm(np.stack([np.cos(U*6.283)*4,np.sin(U*6.283)*4,U*0+seed],-1),2,seed)*.5+.5,0,1)
robe.__globals__['tears']=sleeve.__globals__['tears']=_hem  # living people mend their clothes: no slits or holes
def cl(n,a,b,**k): return M(n,a,b,None,0,k.pop('rough',.6),0,k.pop('scale',5),k.pop('bump',.4),wet=k.pop('wet',.2),edge=.7,edgec=k.pop('edgec','#ffe6c8'),grime=.8,**k)
def legs(tr,w=1,top=.46,st=(0,0),bt=None,k=1,bare=False):
    """st = (spread, stride) used in the attack"""
    for s in (-1,1):
        x=s*(.17*w+st[0]); y=(-.24 if s<0 else .2)*st[1]; kn=V((x+s*.02,y*.7-.05,.62)); sweep([(s*.12*w,0,1.06),(s*.16*w,0,.92),kn,(x,y,.3)],[.17*w,.165*w,.12*k,.1*k],tr,lump=.07,seed=s); boot(s,x,y,bt or lea,top,0,iron,14,1.25,1.05*k)
def torso(m,w=1,z=0):
    return fuse([ell((0,.03,1.74+z),(.38*w,.25,.25)),ell((0,.05,1.92+z),(.23*w,.18,.14)),ell((0,.0,1.38+z),(.3*w,.25,.33)),ell((0,0,1.12+z),(.29*w,.24,.18))],m,.03,4)
def limb(s,e,w,cloth,upto=.72,r=.125,cuff_=None,sh=(.37,.02,1.85),wd=1):
    a=X((s*sh[0]*wd,sh[1],sh[2])); ell(a+V((-s*.02,0,.0)),tuple(r*q*(.88 if who=='captain' else 1) for q in (1.42,1.36,1.34)),cloth); arm(a,e,w,r,cloth,skin,5,4+s,.022,.03,.03,upto=upto,cuff=cuff_); q=V(e).lerp(V(w),upto-.03); (None if cuff_ else lathe(frame(q,V(w)-V(e)),[(-.07,r*.9),(-.055,r*1.1),(0,r*1.13),(.055,r*1.06),(.07,r*.88),(.05,r*.6)],cloth,40,24,.012)); return a
def neck(hc): sweep([X((0,.03,1.9)),hc+V((0,.03,-.06))],[.1,.085],skin)
def face(hc,s=1.12,yaw=None,tilt=0,hairm=None,**k):
    """returns the matrix block; the head turns to our right in the back view, to us on the card"""
    M_=pivot(hc,tilt,0,(6 if card else -38) if yaw is None else yaw); return M_
def mop(hc,m,s,n=90,L=.16,seed=1,down=.02,r=.011,back=True):
    ell(hc+V((0,.035,.05))*s,(.124*s,.138*s,.125*s),m,seg=36); pts=[]
    for i in range(70):
        a=R_.uniform(-2.4,2.4); e=R_.uniform(-.15,1.4); d=V((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e))); pts.append((hc+V((d.x*.122,.035+d.y*.134,.05+d.z*.122))*s,d))
    hair(pts,m,n,L,r,seed,(0,.15,-1),.03,.02)
def lampb(p,s=.42): lantern(p,s,brass,'#ffae4a',9,22,.75); pt(V(p)+V((-.05,.25,-.18)),4,'#ffa850',.05)
UP=pivot((0,0,1.05),4,0,0); X=lambda p:UP@V(p); NAME='c_'+who; H=3.3; cx=0; CZ=2.0; CH=1.75
if who=='deckhand':
    jer=stripes(cl('jer','#e6d6b0','#a08c64',scale=9,bump=.6),'#2c4a68',8,.42); tr=cl('tr','#3c5670','#141f2c'); red=cl('red','#d0402c','#5a140e'); W=1.22
    if at: UP=pivot((0,0,1.05),17,4,-4)
    legs(tr,1.2,.5,(.1,1) if at else (.03,0),k=1.12)
    with grp(UP):
        torso(jer,W); robe([(1.32,.36,.3,0,0),(1.18,.37,.31,0,0),(1.0,.385,.33,0,0),(.93,.38,.33,0,0)],jer,16,.02,3,.0,0,9,nu=240,nv=40)
        for s in (-1,1): sweep([(s*.24,-.26,1.14),(s*.25,-.29,1.6),(s*.25,-.16,1.95),(s*.24,.08,2.03),(s*.17,.27,1.8),(s*.04,.29,1.42),(s*.09,.29,1.14)],.038,lea,flat=(.35,1.3),up=(0,1,0),n=70)
        sweep([(math.sin(q)*.4,-math.cos(q)*.335,1.13) for q in np.linspace(0,6.283,30)],.045,lea,flat=(1.2,.4),up=(0,0,1),n=80); torus((0,.02,2.03),.145,.035,jer,(0,-.2,1)); hc=V((0,-.06,2.2)); sweep([(0,.03,1.9),(0,-.02,2.14)],[.12,.1],skin)
        with grp(face(hc,tilt=-6 if at else 0)):
            (lambda *a,**k: FACE(hc) if card else head(*a,**k))(hc,skin,1.16,1.15,1.1,1.15,.9,0,.1,lid=.3,eye='#5a3a20',eyecol='#efe8da'); hm=cl('hr','#2c1c18','#0c0808',wet=.4); mop(hc,hm,1.12,40,.2)
            # headscarf knotted at the nape
            o=fuse([ell(hc+V((0,.03,.075)),(.162,.178,.145)),ell(hc+V((0,.17,-.0)),(.07,.05,.05))],None,.012,4); cut(o,ell(hc+V((0,-.16,-.06)),(.2,.16,.13))); disp(o,.02,.08); paint(o,red)
            for s in (-1,1): sweep([hc+V((0,.2,.0)),hc+V((s*.06,.27,-.05)),hc+V((s*.09,.27,-.22))],[.025,.045,.02],red,flat=(1,.35),up=(0,1,0))
            sweep([hc+V((s_*.03,.17,-.05+0*s_)) for s_ in (-1,1)],.05,hm); sweep([hc+V((0,.16,-.06)),hc+V((.02,.24,-.25)),hc+V((.0,.27,-.5))],[.05,.05,.02],hm,lump=.25)
    # hatch cover
    if at: Mh=frame((-.74,-.72,1.5),(-.2,-.5,1.1),(1,-.45,0))
    elif card: Mh=frame((-.5,-.5,1.28),(-.1,.1,1),(1,.35,0))
    else: Mh=frame((-.68,-.2,1.1),(.04,-.1,1),(1,-.42,0))
    hw=cl('hw','#b0763e','#4a2a16',wet=.35); hp=cl('hp','#b8442e','#5a1c14',wet=.35)
    with grp(Mh):
        for i in range(5): box(((i-2)*.172,0,R_.uniform(-.012,.012)),(.165,.055,1.06),hp if i==2 else wood,bev=.012,dmg=.012,seed=i+1)
        for z in (-.34,.34): box((0,.05,z),(.84,.05,.12),hw,bev=.012,seed=9); box((0,-.045,z),(.86,.02,.1),iron,bev=.006,dmg=.004,seed=5); rivets([(x,.08,z) for x in (-.34,-.17,0,.17,.34)]+[(x,-.06,z) for x in (-.34,-.17,0,.17,.34)],.022,iron)
        sweep([(-.13,.05,.0),(-.11,.13,0),(.11,.13,0),(.13,.05,0)],.026,lea,k=9); torus((0,-.07,0),.09,.018,iron,(0,1,0))
        for x in (-.43,.43): box((x,0,0),(.035,.075,1.08),iron,bev=.008,dmg=.006,seed=4)
    hd=Mh@V((0,.15,0)); ax=(Mh@V((1,0,0))-Mh@V((0,0,0)))
    if at: eR=V((-.72,-.02,1.6)); eL=V((.62,.05,1.42)); wL=V((.5,-.42,1.5))
    else: eR=V((-.72,.18,1.42)); eL=V((.7,.1,1.42)); wL=V((.72,-.02,1.08))
    d=U(hd-eR); wR=hd-d*.17; limb(-1,eR,wR,jer,.45,.15,wd=W); grip(wR,d,ax,skin,1.4,None,1.25,1.15,1)
    limb(1,eL,wL,jer,.45,.15,wd=W); hand(wL,(-.3,-1,.1) if at else (.05,-.15,-1),(0,-.3,1) if at else (-1,-.2,0),skin,1.4,.9 if at else .5,None,.15,-1 if at else -1,r=1.2)
    lp=X((.4,.3,1.12)); lampb(lp,.42); CZ=1.98; CH=1.28
elif who=='bell':
    jer=cl('jer','#3a86a0','#123440',scale=9,bump=.6); tr=cl('tr','#7a5a3c','#33231a'); cap=cl('cap','#8a5a3a','#38221a',rough=.7); W=.86; Z=-.3
    UP=pivot((0,0,.85),12,10,-14) if at else pivot((0,0,.85),3,-4,0)
    for s in (-1,1):
        x=s*(.14+.1*at); y=(-.2 if s<0 else .2)*at; sweep([(s*.1,0,.86),(s*.13,0,.75),(x,y*.7-.03,.48)],[.14,.14,.12],tr,lump=.08); robe([(.56,.13,.13,x,y*.7),(.4,.135,.135,x,y*.8-.0)],tr,6,.015,3,.12,0,8,nu=90,nv=20); sweep([(x,y*.7-.02,.5),(x,y,.2),(x,y,.1)],[.07,.055,.05],skin); boot(s,x,y,lea,.26,0,iron,14,1.1,1.0)
    with grp(UP):
        torso(jer,W,Z) ; robe([(1.05,.27,.23,0,0),(.8,.3,.26,0,0),(.72,.295,.255,0,0)],jer,12,.02,3,.0,0,9,nu=220,nv=40); sweep([(0,.03,1.6),(0,-.02,1.84)],[.09,.075],skin)
        torus((0,.02,1.67),.13,.035,jer,(0,-.15,1)); [torus((0,.015,.98+.17*i),1,.02,cl('st','#efe2c0','#a08a60'),(0,0,1),(1,0,0),(.275+.03*(i>1),.24),6,40) for i in range(0)]
        hc=V((0,-.05,1.92))
        with grp(face(hc,tilt=-6)):
            (lambda *a,**k: FACE(hc) if card else head(*a,**k))(hc,skin,1.2,.85,.85,1.05,.6,.6 if at else 0,0,lid=.12,eye='#3f7a8a',eyecol='#f2ece0'); hm=cl('hr','#b86a30','#4e260f',wet=.3); mop(hc,hm,1.2,130,.17,2)
            def ct(A,B): a=A*2*np.pi; r=np.interp(B,[0,.3,.6,.85,1],[.005,.13,.2,.205,.165]); z=np.interp(B,[0,.3,.6,.85,1],[.235,.225,.18,.13,.085]); return np.stack([hc.x+np.sin(a)*r+.02,hc.y+.02-np.cos(a)*r*1.05,hc.z+z+.012*np.sin(a*8)*np.sin(B*3)],-1)
            sheet(ct,90,40,cap,True,None,.02); ell(hc+V((.02,.02,.24)),(.022,.022,.012),cap); sweep([hc+V((-.13,-.13,.085)),hc+V((0,-.27,.07)),hc+V((.13,-.13,.085))],[.03,.05,.03],cap,flat=(.3,1.2),up=(0,0,1))
        # neckerchief: the one hot colour
        red=cl('red','#e0572e','#6a1c10'); robe([(1.73,.11,.11,0,.0),(1.62,.2,.17,0,.01),(1.56,.23,.2,0,.01)],red,8,.02,5,.1,0,9,nu=160,nv=30); sweep([(0,.2,1.6),(.01,.25,1.5),(.0,.26,1.38)],[.09,.06,.008],red,flat=(.25,1.2),up=(0,1,0))
    def bell(p,ax,K):
        lathe(frame(p,ax,k=K),[(-.03,.02),(0,.07),(.03,.1),(.1,.118),(.2,.13),(.28,.165),(.325,.215),(.33,.2)],brass,80,60,.018); [torus(V(p)+U(ax)*z*K,r*K,q*K,gold,ax,k=8,n=48) for z,r,q in ((.3,.2,.014),(.09,.12,.008),(.12,.123,.008))]; torus(V(p)-U(ax)*.07*K,.05*K,.018*K,brass,U(ax).orthogonal()); sweep([V(p)+U(ax)*.1*K,V(p)+U(ax)*.34*K],.014*K,iron); ell(V(p)+U(ax)*.35*K,.05*K,iron,seg=16)
    K=1.55
    if at:
        b=V((-1.05,-.5,1.62)); ax=U((-1,-.35,.25)); eR=V((-.52,-.1,1.42)); wR=V((-.72,-.38,1.56)); eL=V((.1,-.42,1.35)); wL=V((-.38,-.58,1.42)); ring=b-ax*.11*K; bell(b,ax,K); rope([wL+V((-.06,-.03,.02)),wR+V((-.1,-.08,0)),ring],.022,rp); pt(b+ax*.6+V((0,.2,.1)),9,'#ffc060',.05); GL.append((b+ax*.45,.5,'#ffc860',.5))
        for r in (.3,.42,.54): pass
        limb(-1,eR,wR,jer,.5,.1,sh=(.36,.02,1.53),wd=W); grip(wR,ring-wR,(0,.4,1),skin,1.15,None,1.05,1.15,1); limb(1,eL,wL,jer,.5,.1,sh=(.36,.0,1.53),wd=W); grip(wL,ring-wL,(0,.4,1),skin,1.15,None,1.05,1.15,1)
    else:
        b=V((-.52,.02,.98)) if not card else V((-.24,-.5,1.33)); ax=U((-.05,.03,-1)); ring=b-ax*.11*K; bell(b,ax,K); 
        S_=[ring,X((-.4,.18,1.3)),X((-.1,.29,1.52)),X((.2,.12,1.68)),X((.22,-.12,1.6)),X((-.05,-.27,1.35)),ring] if not card else [ring,X((-.3,-.25,1.35)),X((-.3,-.05,1.64)),X((-.1,.22,1.6)),X((.2,.08,1.7)),X((.2,-.17,1.62)),X((.02,-.3,1.4)),ring]
        sweep(S_,.04,lea,flat=(.35,1.3),up=(0,1,0),n=110); eR=V((-.56,.12,1.25)); wR=V((-.6,-.12,1.12)); eL=V((.48,.1,1.2)); wL=V((.42,-.16,1.02))
        if card: eR=V((-.6,-.02,1.15)); wR=V((-.62,-.4,1.12)); eL=V((.5,-.02,1.15)); wL=V((.1,-.55,1.14))
        limb(-1,eR,wR,jer,.55,.1,sh=(.36,.02,1.53),wd=W); hand(wR,U(b-wR) if card else (.2,-.1,-1),(.4,-.3,-.6) if card else (.9,0,0),skin,1.15,.4,None,.2,1,r=1.05); limb(1,eL,wL,jer,.55,.1,sh=(.36,.02,1.53),wd=W); hand(wL,U(b-wL+V((0,0,-.1))) if card else (-.1,-.2,-1),(-.8,0,-.2),skin,1.15,.45,None,.2,-1,r=1.05); GL.append((b+ax*.45,.25,'#ffc060',.3))
    lampb(X((.3,.24,.86)),.36); H=3.15; CZ=1.67; CH=1.2
elif who=='lamp':
    oil=cl('oil','#f0bc34','#8a5a12',wet=.6,rough=.35,scale=4); und=cl('und','#3c4c60','#161e2a'); W=.86; Z=-.3
    UP=pivot((0,0,.85),14,6,-8) if at else pivot((0,0,.85),3,0,0); wd=(.1,.08,.03) if at else (0,0,0)
    for s in (-1,1): x=s*(.13+.09*at); y=(-.24 if s<0 else .2)*at; sweep([(s*.1,0,.86),(x,y*.7-.03,.48),(x,y,.25)],[.14,.11,.09],und); boot(s,x,y,cl('bt','#4a5a4a','#161e1a',wet=.6),.4,0,iron,14,1.05,1.1)
    robe([(1.12,.25,.21,0,0),(.85,.3,.27,0,0),(.42,.44,.4,0,.03)],oil,8,.045,4,.05,0,9,nu=360,nv=120,wind=wd,thick=.02)
    with grp(UP):
        torso(oil,W,Z); robe([(1.79,.13,.13,0,.02),(1.69,.3,.24,0,.03),(1.5,.38,.3,0,.03),(1.1,.41,.35,0,.03)],oil,8,.03,9,.05,0,9,nu=320,nv=70,thick=.018); hc=V((0,-.05,1.92))
        with grp(face(hc,tilt=-6)):
            (lambda *a,**k: FACE(hc) if card else head(*a,**k))(hc,skin,1.2,.82,.85,1.1,.6,0,0,lid=.12,eye='#4a2c1a',eyecol='#f2ece0'); hm=cl('hr','#33211c','#0e0909',wet=.4); mop(hc,hm,1.18,40,.12,3)
            # sou'wester: round crown, long brim down the neck
            def sw(A,B): a=A*2*np.pi; r=np.interp(B,[0,.15,.35,.55,.62,1],[.004,.1,.165,.185,.195,.33]); bk=.5-.5*np.cos(a); z=np.interp(B,[0,.15,.35,.55,.62,1],[.27,.255,.19,.09,.07,.0]); f=ss(.6,1,B); r=r*(1-f*.18*(1-bk)); return np.stack([hc.x+np.sin(a)*r,hc.y+.02-np.cos(a)*r*(1.08+.18*f*bk),hc.z+.01+z-f*.09*bk+f*.02*np.sin(a*3)+(.05+.075*(1-bk) if card else 0)],-1)
            sheet(sw,110,60,oil,True,None,.02); [sweep([tuple(sw(np.array([u]),np.array([v]))[0]*1.0) for v in np.linspace(.05,.6,9)],.008,oil,k=6) for u in (0,.25,.5,.75)]
            for s in (-1,1): # plaits
                p=hc+V((s*.13,.08,-.05)); [ell(p+V((s*.02*i*.5,.02+.012*i,-.055*i)),(.036-.002*i,.036-.002*i,.04),hm,seg=14) for i in range(6)]; torus(p+V((s*.06,.09,-.33)),.02,.012,cl('rb','#e0572e','#6a1c10'),(0,0,1)); ell(p+V((s*.065,.095,-.39)),(.026,.026,.06),hm)
    if at: lo=V((-.12,-.12,1.02)); hi=V((-.86,-.72,1.72)); d=U(hi-lo); gR=lo.lerp(hi,.62); gL=lo.lerp(hi,.2)
    elif card: lo=V((-.5,-.42,.5)); hi=V((-.44,-.44,1.72)); d=U(hi-lo); gR=lo.lerp(hi,.72); gL=None
    else: lo=V((-.56,-.16,.55)); hi=V((-.6,-.18,1.9)); d=U(hi-lo); gR=lo.lerp(hi,.55); gL=None
    sweep([lo,lo.lerp(hi,.5),hi],.032,wood,k=12,lump=.08); wrap(gR+d*.18,d,.036,.012,rp,5); ell(lo,.045,brass); ls=.86; ld=d if at else V((0,0,1)); lt=hi+ld*.77*ls; lathe(frame(hi,ld),[(-.08,.04),(-.02,.05),(.02,.13),(.03,.0)],brass,30,20,.01); lantern(lt,ls,brass,'#ffb04a',14,52 if at else 30,1.15,ld,1.5 if at else 1.25); lc=lt-ld*.4*ls; pt(lc+V((0,.4,.02)),24 if at else 12,'#ffb050',.1); GL.append((lc,1.0 if at else .6,'#ffb458',.35))
    eR=V((-.52,.05,1.3)) if not at else V((-.5,.02,1.42)); dr=U(gR-eR); wR=gR-dr*.16; limb(-1,eR,wR,oil,.78,.1,sh=(.36,.02,1.53),wd=W); grip(wR,dr,d,skin,1.15,None,1.05,1.15,1)
    if at: eL=V((.38,-.2,1.2)); dr=U(gL-eL); wL=gL-dr*.16; limb(1,eL,wL,oil,.78,.1,sh=(.36,.0,1.53),wd=W); grip(wL,dr,d,skin,1.15,None,1.05,1.15,-1)
    else: eL=V((.48,.1,1.2)); wL=V((.46,-.1,.95)); limb(1,eL,wL,oil,.8,.1,sh=(.36,.02,1.53),wd=W); hand(wL,(-.05,-.2,-1),(-1,0,0),skin,1.15,.45,None,.2,-1,r=1.05)
    H=3.05; CZ=1.78; CH=1.36
elif who=='net':
    jer=cl('jer','#7c8a4e','#2c3420',scale=9,bump=.6); tr=cl('tr','#5c4a40','#241c1a'); ap=cl('ap','#c08a54','#5c381e'); nm=M('nm','#dcc68e','#8a6c3c',None,0,.7,0,20,.3,edge=.3,grime=.5); cork=cl('cork','#e07a34','#7a3414'); W=1.02
    UP=pivot((0,0,1.05),12,2,-10) if at else pivot((0,0,1.05),7,0,0); legs(tr,1,.46,(.09,1) if at else (0,0),cl('bt','#4c4a44','#1a1816',wet=.5))
    with grp(UP):
        torso(jer,W); robe([(1.32,.31,.26,0,0),(1.1,.33,.28,0,0),(.88,.36,.31,0,0)],jer,12,.025,3,.0,0,9,nu=240,nv=50); robe([(1.24,.33,.28,0,0),(1.0,.36,.31,0,0),(.55,.42,.36,0,-.02)],ap,6,.03,6,.05,0,8,nu=200,nv=70,gap=None,keep2=lambda A,B:np.abs(A-.5)<.2); sweep([(math.sin(q)*.345,-math.cos(q)*.295,1.22) for q in np.linspace(0,6.283,30)],.024,ap,n=70)
        sweep([(0,.03,1.9),(0,-.03,2.14)],[.1,.09],skin); hc=V((0,-.08,2.18))
        with grp(face(hc,tilt=0)):
            (lambda *a,**k: FACE(hc) if card else head(*a,**k))(hc,skin,1.12,.95,1.2,1.05,1.0,0,.6,lid=.4,eye='#4a6a58',eyecol='#ece6d8'); hm=cl('hr','#d8d2c2','#7e786c',wet=.2,edgec='#ffffff'); mop(hc,hm,1.12,60,.1,3); (sweep([hc+V((math.sin(a)*.135,.0-math.cos(a)*.115,.135+.03*math.cos(a))) for a in np.linspace(-1.6,1.6,11)],[.05]*11,hm,lump=.12) if card else None); ell(hc+V((0,.17,.13)),(.085,.08,.08),hm); wrap(hc+V((0,.13,.11)),(0,.8,.5),.06,.012,cork,2); sweep([hc+V((-.07,.17,.2)),hc+V((.1,.2,.05))],[.012,.008],wood); # bun with a netting needle
        # rolled net round the shoulders and a swag down the back
        def coil(z,rx,ry,r,m,ph=0): 
            pts=np.array([(math.sin(a)*rx,.045-math.cos(a)*ry,z+.03*math.sin(a*2+ph)-.05*math.cos(a)) for a in np.linspace(0,6.283,40)]); sweep([tuple(p) for p in pts],r*.8,cl('nd','#6a5430','#2a2014'),n=110,k=12,lump=.3); rs=np.random.RandomState(int(ph*10)+3)
            for i in range(14):
                o=rs.uniform(0,6.28); tw=rs.choice([-1,1])*rs.uniform(3,6); q=[]
                for j,p in enumerate(cr(pts,90)): a=j/89*6.283; q.append(p+r*np.array([math.sin(a)*math.cos(o+tw*a),-math.cos(a)*math.cos(o+tw*a),math.sin(o+tw*a)]))
                sweep([tuple(p) for p in q],.009,nm,n=180,k=6)
        coil(1.86,.47,.36,.085,nm); coil(1.98,.36,.29,.07,nm,1) if not at else None
        if not at:
            for s,x0,x1,z1 in ((1,.3,-.05,1.02),(-1,-.3,.1,.94)): pass
            def sg(A,B): x=(A-.5)*(.74-.12*np.sin(B*np.pi)); return np.stack([x+.05*np.sin(B*4),.38+.05*np.cos(x*4)+.05*np.sin(B*3.1)+.025*np.sin(x*22+B*2),1.86-B*(.92-.35*(np.abs(A-.5)*2)**2)],-1)
            net(sg,20,24,nm,.0085,False); e=sg(np.linspace(0,1,12),np.ones(12)); rope([tuple(p) for p in e],.02,rp); [ell(tuple(p+np.array([0,.03,-.02])),(.05,.05,.062),cork,seg=16) for p in e[1::2]]
    def flo(p,r=.1): ell(p,r,FL,seg=28); [torus(p,r*1.02,.009,rp,a) for a in ((1,0,0),(0,1,0),(0,0,1))]; GL.append((V(p),r*2.6,'#ffb050',.55)); pt(V(p)+V((0,r*2.4,0)),3,'#ffa848',.04)
    FL=glow('#ff9a30',1.7); flo(X((-.36,.3,1.02)),.105); flo(X((.36,.27,1.08)),.075) if not at else None
    if at:
        c=V((-1.12,-.45,1.75)); n_=U((-.5,.75,.35)); u=U(V((0,0,1))-n_*n_.z); v=n_.cross(u); ca,ua,va,na=[np.array(q) for q in (c,u,v,n_)]
        def pf(x,y): r=np.hypot(x,y); a=np.arctan2(y,x); k=1+.09*np.sin(a*5+1)+.05*np.sin(a*9); q=r/.72; return ca+(x*k*1.08)[...,None]*ua+(y*k)[...,None]*va+(-.3*(1-np.clip(q,0,1))**1.6+.06*np.sin(a*5)*q)[...,None]*na
        net(lambda A,B:pf(((A-.5)+(B-.5))*1.44*.74,((A-.5)-(B-.5))*1.44*.74),25,25,nm,.0085,False,lambda A,B:np.hypot(A-.5,B-.5)*1.44*1.05<.72); q=np.linspace(0,6.283,60); rope([tuple(p) for p in pf(np.cos(q)*.72,np.sin(q)*.72)],.02,rp); q=q[:-1:6]; [ell(tuple(p),(.055,.055,.055),cork,seg=16) for p in pf(np.cos(q)*.72,np.sin(q)*.72)]
        eR=V((-.6,-.1,1.62)); wR=V((-.72,-.42,1.7)); top=V(tuple(pf(np.array([0.]),np.array([0.]))[0])); rope([wR+V((-.08,-.1,.0)),(wR+top)*.5+V((0,0,-.05)),top],.018,rp); limb(-1,eR,wR,jer,.5,.125); hand(wR,(-.75,-.5,.3),(0,0,-1),skin,1.3,.3,None,.45,-1,r=1.05); eL=V((.62,-.1,1.7)); wL=V((.78,-.3,1.98)); limb(1,eL,wL,jer,.5,.125); hand(wL,(.2,-.4,1),(-.4,-1,0),skin,1.3,.35,None,.4,1,r=1.05)
    else:
        eR=V((-.58,.1,1.42)); wR=V((-.5,-.3,1.3)) ; eL=V((.6,.1,1.42)); wL=V((.5,-.32,1.36)); limb(-1,eR,wR,jer,.5,.125); hand(wR,(.5,-.7,.1),(.3,0,-1),skin,1.3,.6,None,.2,-1,r=1.05); limb(1,eL,wL,jer,.5,.125); hand(wL,(-.5,-.7,.1),(-.3,0,-1),skin,1.3,.6,None,.2,1,r=1.05)
        def wk(A,B): x=(A-.5)*.62; return np.stack([x,-.56+.03*np.sin(x*9+B*3)-.05*B,1.42-.08*np.cos(x*5)-B*.55*(1-.3*np.abs(A-.5))],-1)
        net(wk,16,14,nm,.0085,False); sweep([(-.28,-.62,1.36),(-.02,-.66,1.44)],[.02,.006],wood)
    CZ=1.95; CH=1.22
elif who=='captain':
    navy=cl('navy','#34507e','#0f1930',wet=.35,scale=4,edgec='#cfe0ff'); lin=cl('lin','#a23a2a','#40120e'); tr=cl('tr','#5a5a66','#1c1c26'); blk=cl('blk','#2e2c36','#0b0a10',wet=.6,rough=.3,edgec='#c8d4ea'); W=1.02
    UP=pivot((0,0,1.05),10,4,-8) if at else pivot((0,0,1.05),2,0,0); wd=(.16,.12,.06) if at else (0,.02,0); legs(tr,1,.62,(.08,1) if at else (0,0),blk)
    with grp(rotM((0,0,0),0,0,180)): co=robe([(1.5,.31,.26,0,0),(1.2,.3,.26,0,0),(.9,.4,.35,0,-.03),(.36,.54,.5,0,-.1)],navy,8,.055,4,.04,0,9,wind=(-wd[0],-wd[1],wd[2]),gap=(.0,.3),nu=480,nv=160,thick=.024)
    with grp(UP):
        torso(navy,W); sweep([(math.sin(q)*.325,-math.cos(q)*.28,1.22) for q in np.linspace(0,6.283,30)],.04,blk,flat=(1.2,.4),up=(0,0,1),n=80); [ell((s*.1,.27,1.22),(.03,.016,.03),gold,seg=14) for s in (-1,1)]
        robe([(2.02,.13,.13,0,.02),(1.95,.27,.23,0,.03),(1.8,.42,.32,0,.03),(1.62,.46,.35,0,.03)],navy,8,.03,9,.03,0,9,nu=340,nv=70,thick=.02,gap=(.25,.5)); z=np.linspace(-2.62,2.62,34); sweep([(math.sin(math.pi-a)*.475,.03-math.cos(math.pi-a)*.365,1.625) for a in z],.014,gold,k=7,n=120)
        for s in (-1,1): # epaulettes, buttons, collar
            ell((s*.36,.02,1.99),(.13,.12,.035),gold,(0,s*.35,0)); [sweep([(s*(.36+.12*math.cos(a)),.02+.12*math.sin(a),1.965),(s*(.38+.135*math.cos(a)),.02+.135*math.sin(a),1.88)],.013,gold,k=6,n=6) for a in np.linspace(-1.7,1.7,11)]; [ell((s*.1,-.275+.02*abs(i-2),1.78-.13*i),(.022,.012,.022),gold,seg=12) for i in range(5)]
        sweep([(math.sin(a)*.15,.02-math.cos(a)*.14,2.07) for a in np.linspace(.5,5.78,24)],.05,navy,flat=(.4,1.4),up=(1,0,0),n=60); sweep([(math.sin(a)*.165,.02-math.cos(a)*.155,2.13) for a in np.linspace(.5,5.78,24)],.011,gold,k=7,n=60); sweep([(0,.03,1.95),(0,-.03,2.2)],[.1,.09],skin)
        hc=V((0,-.06,2.26))
        with grp(face(hc,tilt=-3)):
            (lambda *a,**k: FACE(hc) if card else head(*a,**k))(hc,skin,1.12,1.0,1.35,1.1,1.2,.5 if at else 0,.7,lid=.35,eye='#4f86a0',eyecol='#efe9dc'); hm=cl('hr','#eee8da','#98917f',wet=.15,edgec='#ffffff'); mop(hc,hm,1.12,150,.24,3); hair([(hc+V((math.sin(a)*.1,-.05-.075*math.cos(a),-.1-.02*math.cos(a))),V((math.sin(a)*.6,-1,0))) for a in np.linspace(-1.7,1.7,13)]+[(hc+V((x,-.145,-.068)),V((x*4,-1,0))) for x in (-.05,-.025,.025,.05)],hm,150,.24,.012,2,(0,-.15,-1),.04,.02); ell(hc+V((0,-.09,-.15)),(.085,.06,.07),hm)
            with grp(rotM(hc+V((0,.02,.1)),-5,4,0)):
                lathe(rotM((0,0,0)),[(.0,.16),(.03,.163),(.2,.158),(.38,.168),(.47,.185),(.485,.16),(.487,.0)],blk,80,50,.014,lambda A,z:.006*np.sin(A*12)*np.sin(z*9)); lathe(rotM((0,0,0)),[(.045,.15),(.02,.18),(.0,.23),(.015,.29),(.045,.31)],blk,80,24,.02,lambda A,z:.01*np.sin(A*12.6)); torus((0,0,.05),.168,.03,gold,s=(1,1),k=10,n=50); torus((0,0,.052),.172,.02,lin,k=10,n=50); torus((0,0,.045),.31,.009,gold,k=6,n=60)
                with grp(rotM((0,-.17,.13))): sweep([(0,0,-.05),(0,0,.05)],.011,gold); torus((0,0,.06),.02,.007,gold,(0,1,0)); sweep([(-.05,0,-.01),(0,0,-.055),(.05,0,-.01)],.01,gold)
            pp=hc+V((-.035,-.13,-.08)); pp=pp+V((0,0,-.01)); sweep([pp,pp+V((-.06,-.1,-.05)),pp+V((-.1,-.15,-.05))],[.009,.011,.02],wood); sweep([pp+V((-.1,-.155,-0.070)),pp+V((-.1,-.155,-0.010))],.027,wood,k=12); ell(pp+V((-.1,-.155,-0.005)),(.02,.02,.012),glow('#ff7a20',6),seg=10); GL.append((pp+V((-.1,-.155,0.000)),.08,'#ff9040',.6)) if card else None
    def trump(m,d,K=1): d=U(d); lathe(frame(m,d,k=K),[(-.04,.045),(-.02,.052),(.0,.03),(.12,.034),(.45,.075),(.68,.125),(.8,.185),(.84,.225),(.85,.21)],brass,60,80,.012); [torus(V(m)+d*z*K,r*K,.01*K,gold,d,k=7,n=30) for z,r in ((.12,.04),(.45,.082),(.84,.22))]; o=d.orthogonal(); 
    if at: g=V((-.72,-.45,2.05)); d=U((-.8,-.5,.3)); trump(g-d*.2,d,1.12); eR=V((-.62,-.02,1.72)); eL=V((.6,.12,1.5)); wL=V((.36,.36,1.3)); GL.append((g+d*.7,.3,'#ffd080',.35))
    elif card: g=V((-.34,-.5,1.52)); d=U((-.55,-.25,.9)); trump(g-d*.2,d,.95); eR=V((-.62,-.05,1.45)); eL=V((.6,.1,1.45)); wL=V((.5,-.25,1.2))
    else: g=V((-.66,-.1,1.14)); d=U((-.28,-.2,-1)); trump(g-d*.2,d,.95); eR=V((-.6,.14,1.5)); eL=V((.6,.12,1.5)); wL=V((.3,.4,1.26))
    dr=U(g-eR); wR=g-dr*.16; gl=cl('gl','#efe6d0','#a89a7c'); sk0=skin; 
    limb(-1,eR,wR,navy,.72,.125,cuff_=lin); grip(wR,dr,d,gl,1.3,None,1.1,1.15,1); limb(1,eL,wL,navy,.72,.125,cuff_=lin); hand(wL,(-1,.1,-.1) if not card else (-.3,-.6,-1),(0,-1,0) if card else (0,.3,1),gl,1.15,.95,None,.2,1,r=1.1)
    lampb(X((.4,.2,1.16)),.42); H=3.5; CZ=2.17; CH=1.5
if card: pt(V((-.9,-1.6,CZ+.35)),30,'#ffb060',.15); finish(NAME,'c',CH,CZ,el=4,k=1.05,turn=14,fpx=620,fs=64)
else: finish(NAME,pose,H,H*.45,cx=dict(bell=.34,lamp=.25,net=.34).get(who,.15),k=1.0,fpx=640,fs=40)
