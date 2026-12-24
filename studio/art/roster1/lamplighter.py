from rk import *
def chimney(p,s,g,cap,m,lit=0,ax=(0,0,1),fl=None):
    """glass lamp chimney hung by its crimped top; p = top"""
    with grp(frame(p,ax,(1,0,0),s)):
        lathe(Matrix.Identity(4),[(-.06,.055),(-.16,.05),(-.26,.06),(-.34,.1),(-.42,.105),(-.5,.07),(-.54,.075)],g,26,26,.012)
        sweep([(0,0,-.075),(0,0,-.03)],.066,cap,k=14,n=5); torus((0,0,.0),.03,.01,cap,(0,1,0)); torus((0,0,-.53),.078,.013,cap)
        if lit: sweep([(0,0,-.47),(0,0,-.39),(0,0,-.27)],[.02,.042,.004],fl,k=10); GL.append((V((0,0,-.39)),.34*s,'#ffa94a',.75))
def build(pose):
    start(); at=pose=='a'; m=mats(); S=(-1,1); R_=random.Random(7)
    coat=M('coat','#5a688c','#1a2136','#4a5a44',.35,.55,0,4,.5,streak=.4,streakc='#93a2ac',edge=.85,wet=.35); coat2=M('coat2','#38425e','#10151f',None,0,.6,0,5,.5,edge=.6,streak=.2); hatm=M('hatm','#3a3f4e','#10141c','#4a4436',.3,.45,0,6,.5,edge=.9,wet=.3); wax=M('wax','#f1e2b8','#c79a5a',None,0,.35,0,4,.3,wet=.5,sss=.3,edge=.3,grime=.5); vest=M('vest','#8a4a30','#3a1a12',None,0,.6,0,7,.5,edge=.6); skin=M('sk','#c4b79c','#7a705c','#8a5a48',.25,.4,0,7,.4,wet=.5,sss=.2); g=glassM('g','#7fa8a4'); gl=glassM('gl','#ffdca0','#ff9a30',.9); fl=glow('#ffc060',9)
    # he walks in to light the next one
    if at: hip=V((.12,.06,1.36)); ch=V((-.02,-.12,1.98)); hc=V((-.2,-.34,2.38)); F=[V((-.34,-.42,0)),V((.44,.26,0))]
    else: hip=V((.02,.04,1.42)); ch=V((.04,-.02,2.06)); hc=V((.0,-.17,2.5)); F=[V((-.2,-.08,0)),V((.24,.04,0))]
    for s,f in zip(S,F):
        h=hip+V((s*.1,0,0)); top=f+V((-s*.02,.03,.52)); k=h.lerp(top,.5)+V((s*.05,-.12,0)); sweep([h,h.lerp(k,.6),k,k.lerp(top,.4)+V((0,.04,0)),top+V((0,.03,.06))],[.1,.08,.062,.066,.045],m['trou'],lump=.12)
        for j in range(3): wrap(k.lerp(top,.35+.2*j),top-k,.066,.011,m['rope'],2)
        # shoe on its step, stilt lashed up the shin
        sweep([top+V((0,.07,.05)),top+V((0,-.06,.045)),top+V((s*.02,-.2,.03)),top+V((s*.03,-.27,.05))],[.055,.058,.045,.018],m['lea'],flat=(.8,1),up=(0,0,1)); ell(top+V((s*.01,-.12,.09)),(.03,.012,.026),m['brass'],seg=12); box(top+V((s*.005,-.05,-.02)),(.17,.32,.06),m['wood'],(0,0,s*.1),seed=3)
        o=V((s*.085,.05,0)); up=(k-f).normalized(); sweep([f+o*.6,top+o,k.lerp(top,.3)+o*1.05],[.034,.045,.03],m['wood'],k=10,n=24,lump=.12); sweep([f+o*.6+V((0,0,.0)),f+o*.6+up*.11],[.05,.045],m['iron'],k=10,n=6); sweep([top+V((0,-.1,-.05)),f+o*.6+up*.28],[.024,.022],m['wood'],k=8); wrap(k.lerp(top,.45)+o*.5,top-k,.095,.014,m['rope'],3); wrap(top+o*.5+V((0,0,.12)),(0,0,1),.095,.014,m['rope'],3)
    ax=(ch-hip).normalized(); q=fuse([ell(hip,(.16,.13,.14)),ell(hip.lerp(ch,.5),(.14,.11,.24)),ell(ch,(.2,.14,.2)),ell(ch+ax*.12,(.22,.12,.1))],vest,.02,3)
    for i in range(6): p=hip.lerp(ch,.1+.17*i)+V((0,-.15,0)); ell(p,(.016,.012,.016),m['brass'],seg=8)
    # long coat, tails to the stilts
    w=(.18,.14,.1) if at else (.03,.03,0); sh=ch+ax*.2
    rb=robe([(sh.z,.1,.1,sh.x,sh.y),(sh.z-.07,.28,.19,sh.x,sh.y),(ch.z-.05,.3,.22,ch.x,ch.y),(hip.z+.18,.2,.18,hip.x,hip.y),(hip.z-.05,.31,.26,hip.x,hip.y),(hip.z-.45,.48,.38,hip.x+.02,hip.y+.05),(hip.z-.86,.64,.5,hip.x+.03,hip.y+.08)],coat,8,.055,5,.3,.0,9,nu=460,nv=200,gap=(.22,.75),wind=w)
    robe([(sh.z+.03,.1,.11,sh.x,sh.y),(sh.z-.05,.33,.22,sh.x,sh.y),(sh.z-.2,.44,.3,sh.x,sh.y),(sh.z-.38,.52,.36,sh.x,sh.y)],coat2,9,.04,14,.22,0,12,nu=360,nv=80,gap=(.1,.35),wind=(w[0]*.4,w[1]*.4,0))
    lathe(frame(sh+V((0,0,-.02)),ax+V((0,-.15,0))),[(0,.13),(.1,.15),(.2,.19),(.26,.215)],coat,80,24,.025,lambda A,z:.02*np.cos(A*6.28*2),lambda A,W:~((np.cos(A*6.2832)>.93-.25*W)))
    page(sh+V((-.0,-.17,-.0)),.14,.34,(-.1,-1,.1),vest,3,.3,(-.05*at,-.1,-1),.2)
    # glass chimneys, hung in ranks like a pedlar's stock
    n=0
    for row,(zz,rx,ry,cnt,sp,sc) in enumerate(((sh.z-.34,.5,.38,7,1.9,.66),(hip.z-.02,.33,.31,5,1.7,.66),(hip.z-.4,.51,.43,7,2.1,.74))):
        c0=(sh if row==0 else hip); c0=V((c0.x,c0.y,0))+(V((0,0,0)) if row<2 else V((.02+w[0]*.2,.04+w[1]*.2,0))); hoop=[]
        for i in range(cnt):
            a=-sp+2*sp*i/(cnt-1); 
            if row>0 and abs(a)<.55: continue
            p=c0+V((math.sin(a)*rx,-math.cos(a)*ry,zz)); lit=(i*2+row)%3==0; chimney(p,sc*R_.uniform(.9,1.1),gl if lit else g,m['brass'],m,lit,(math.sin(a)*-.12+R_.uniform(-.08,.08)-w[0]*.8,.08,1),fl); hoop.append(p)
        for side in (-1,1):
            q=[p+V((0,0,.02)) for p in hoop if (p.x-c0.x)*side>0]
            if len(q)>1: sweep(q,.013,m['brass'],k=7,n=40)
    # face: gaunt, long-nosed, waxen
    HM=pivot(hc,-14 if at else -3,0,14 if at else 8)
    with grp(HM@Matrix.Translation(hc)@Matrix.Scale(1.18,4)@Matrix.Translation(-hc)):
        sweep([sh+V((0,-.02,-.05)),hc+V((0,.05,-.08))],[.075,.062],skin); head(hc,skin,1.18,.82,.95,.7,1.3,.9 if at else .12,1.3,lid=.1,eye='#ffc060',lit=5,eyecol='#ffdf9a',mouthdark=m_maw()); sweep([hc+V((0,-.11,.028)),hc+V((0,-.165,.0)),hc+V((0,-.225,-.045)),hc+V((0,-.222,-.078))],[.013,.022,.019,.006],skin,k=12,n=24,lump=.08)
        for s in S: GL.append((hc+V((s*.05,-.16,.01)),.12,'#ffd48a',.75))
        def tilt(p): return hc+V((p[0],p[1]+.03,p[2]))
        def ht(A,Y): a=A*2*np.pi; r=np.interp(Y,[0,.02,.12,.4,.62,.7,.74,1],[.002,.14,.168,.155,.142,.148,.15,.27]); z=np.interp(Y,[0,.02,.12,.4,.62,.7,.74,1],[.56,.562,.555,.34,.16,.1,.08,.075]); q=ss(.74,1,Y); r=r+.008*fbm(np.stack([np.sin(a)*2,np.cos(a)*2,Y*4],-1),3,2); z=z+q*(.05*np.sin(a)**2-.03*np.cos(a))+.03*np.sin(a+1)*(1-Y); x=.05*np.sin((1-Y)*3.0)*(1-Y); return np.stack([hc.x+np.sin(a)*r+x,hc.y+.03-np.cos(a)*r*1.04,hc.z+.03+z],-1)
        sheet(ht,140,110,hatm,True,None,.02); [torus(tilt((.012,0,.155)),.153,.022,vest,(0,0,1),k=8,n=40)]
        sweep([tuple(q) for q in ht(np.linspace(0,1,50),np.ones(50))],.014,hatm,k=8,n=100)
        # wax: a crown of candle ends and their runs down the crown and over the brim
        for i in range(16):
            a=i/16*6.283+R_.uniform(-.15,.15); L=R_.uniform(.25,.6); pts=[tuple(ht(np.array([a/6.2832%1]),np.array([t]))[0]) for t in np.linspace(.03,.05+L,7)]; pts=[V(p)+V((math.sin(a),-math.cos(a),.1))*.014 for p in pts]; sweep(pts,[.03,.03,.024,.021,.02,.024,.027],wax,k=9,n=26,lump=.15,seed=i)
        for i in range(8):
            a=-1.95+i*.55; 
            if abs(a)<.65: continue
            p=V(ht(np.array([a/6.2832%1]),np.array([.985]))[0]); L=R_.uniform(.05,.16); sweep([p+V((0,0,.02)),p+V((0,0,-L*.5)),p+V((0,0,-L))],[.022,.015,.017],wax,k=8,n=14)
        q=fuse([ell(tilt((.0,0,.6)),(.15,.15,.035))]+[ell(tilt((math.sin(i)*.1,math.cos(i)*.1,.61)),(.05,.05,.03)) for i in range(6)],wax,.014,2)
        for x,y,h,b in ((-.07,-.05,.17,1),(.06,-.07,.12,1),(.02,.06,.22,1)):
            sweep([tilt((x,y,.6)),tilt((x*1.05,y,.6+h*.5)),tilt((x*1.1,y,.6+h))],[.04,.034,.032],wax,k=12,n=14,lump=.12); t=tilt((x*1.1,y,.6+h)); sweep([t,t+V((0,0,.03))],.005,m['iron'],k=5); flame(t+V((0,0,.03)),.13,.03,'#ff8a30',6,int(h*100),(0,0),'#fff0b8',2,.12,.9)
    pt(HM@(hc+V((-.18,-.5,-.02))),3.2,'#ffd6a0',.05)
    # pole: brass hook at the end, and a flame that does not go out
    if at: gR=V((.46,-.36,2.02)); tip=V((-1.3,-.72,.98)); d=(tip-gR).normalized(); lo=gR-d*.62; gL=gR+d*.86
    else: gL=V((-.52,-.42,1.86)); d=U((-.05,.0,1)); lo=gL-d*1.62; tip=gL+d*1.12; gR=None
    sweep([lo,lo.lerp(tip,.4),tip],[.03,.034,.026],m['wood'],k=12,n=50,lump=.08); 
    for t in (.06,.45,.93): sweep([lo.lerp(tip,t-.02),lo.lerp(tip,t+.02)],.042,m['brass'],k=12,n=6)
    sd=V((1,0,0)); sd=U(sd-d*sd.dot(d)) if not at else U(V((0,0,1))-d*V((0,0,1)).dot(d)); sweep([tip-d*.12,tip-d*.1-sd*.12,tip+d*.04-sd*.19,tip+d*.14-sd*.12],[.022,.022,.02,.008],m['brass'],k=9)
    sweep([tip-d*.02,tip+d*.05,tip+d*.1],[.035,.06,.075],m['brass'],k=16,n=12); torus(tip+d*.1,.075,.014,m['brass'],d)
    fp=tip+d*.1; k=1.5 if at else 1; flame(fp+V((0,0,.03)),.46*k,.095*k,'#ff6a1a',7,3,(-.25 if at else .08,-.05),'#fff0b0',6 if at else 5,2.5*k,1.2); pt(fp+V((.05,-.2,.15)),5*k,'#ffa24a',.08)
    if at: # and what it touches takes
        for i in range(9): a=R_.uniform(.2,2.9); r=R_.uniform(.18,.5); q=fp+V((math.cos(a)*r-.05,R_.uniform(-.15,.1),math.sin(a)*r+.1)); ell(q,R_.uniform(.012,.024),glow('#ffc060',8),seg=8); GL.append((q,.07,'#ffa040',.7))
    # arms
    sL,sR=sh+V((-.26,.0,-.1)),sh+V((.26,.0,-.1))
    if at: eR=V((.62,.06,1.86)); eL=V((-.5,-.2,1.72)); wL=gL+V((.03,.2,.08)); wR=gR+V((.04,.22,.0))
    else: eL=V((-.5,-.02,1.62)); wL=gL+V((.08,.22,-.02)); eR=V((.44,.0,1.66)); wR=V((.42,-.36,1.8))
    arm(sL,eL,wL,  .1,coat,skin,6,4,.022,.12,.08,cuff=coat2,cr_=1.35,upto=.8); arm(sR,eR,wR,  .1,coat,skin,6,5,.022,.12,.08,cuff=coat2,cr_=1.35,upto=.8)
    grip(wL,gL-wL,d,skin,1.3,None,.95,1.12,-1)
    if at: grip(wR,gR-wR,d,skin,1.3,None,.95,1.12,1)
    else: # the other hand holds up a chimney to the light
        gp=grip(wR,V((-.1,-1,.35)),(0,.1,1),skin,1.3,None,.95,.95,1); chimney(gp+V((0,-.02,.42)),.9,gl,m['brass'],m,1,(0,0,1),fl); pt(gp+V((0,-.3,.12)),1.2,'#ffa94a',.05)
    barnacles(rb,26,.026,m['barn'],lambda p,n:p[2]<hip.z-.4,4,2.6,.0)
    for i in range(4): a=(-1)**i*R_.uniform(1.3,2.0); kelp(hip+V((math.sin(a)*.36,-math.cos(a)*.34,-.3)),R_.uniform(.25,.45),m['kelp'],.02,i)
    finish('lamplighter',pose,3.9,1.74,16,cx=-.12 if not at else -.25,k=1.05)
run('lamplighter',build)
