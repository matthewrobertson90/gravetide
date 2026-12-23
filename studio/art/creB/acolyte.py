from lib import *
def build(pose):
    start(); at=pose=='a'; C='#7fdcff'
    robeM=M('robe','#6b3550','#23121f','#3a4a4a',.35,.75,0,4,.4,streak=.5,streakc='#a9a79a',edge=.55,wet=.12); inn=M('inn','#2a2b3a','#0d0f17',None,0,.8,0,6,.4,streak=.3); gold=M('gold','#d2a550','#5f3f1a','#3f8f7c',.45,.35,.75,9,.5,edge=.9,edgec='#ffe9b0'); stole=M('st','#d9c594','#7d6438','#7d8a63',.3,.75,0,6,.5,streak=.3,streakc='#4a4233'); bone=M('bone','#efe3c6','#a08a62',None,0,.4,0,6,.4,sss=.1,wet=.2,streak=.2,streakc='#4a4433'); skin=M('skin','#93a8a6','#4a6468',None,0,.45,0,9,.4,wet=.5,sss=.12); iron=M('iron','#6b777a','#23292d','#8a4a2a',.4,.38,.85,10,.4,edge=.9); barn=M('barn','#cfcdb8','#7f8b80','#5b7268',.35,.7,0,16,.5); klp=M('kelp','#5f7a35','#23351f',None,0,.35,0,7,.3,wet=.6); rp=M('rope','#a58a5c','#54432c',None,0,.85,0,20,.6)
    mit=M('mit','#cdb98c','#5c4327','#2f6f69',.42,.6,0,5,.6,st=(1,1,.4),streak=.4,streakc='#3a3226',edge=.7)
    zt=.05 if at else 0
    # under robe pooling on the ground, outer cope open at the front
    robe([(1.72+zt,.2,.16,0,0),(1.4,.25,.2,0,0),(.8,.34,.29,0,0),(.25,.46,.4,0,0),(.03,.58,.52,0,-.02)],inn,13,.07,2,.12,0,9,nv=170)
    robe([(1.8+zt,.17,.15,0,.02),(1.66+zt,.31,.23,0,.02),(1.3,.35,.27,0,.03),(.7,.46,.36,0,.06),(.2,.62,.48,0,.1),(.02,.72,.58,0,.13)],robeM,12,.085,5,.2,.06,8,gap=(.25,.75),nu=520,nv=180,wind=(.06,.1,.05) if at else (0,0,0))
    # layered shoulder cape with a gold torque and pendant weights
    robe([(1.86+zt,.13,.13,0,0),(1.78+zt,.27,.2,0,0),(1.62+zt,.4,.28,0,0),(1.36+zt,.45,.33,0,.01)],robeM,9,.04,8,.4,.03,14,nv=90)
    torus((0,-.02,1.8+zt),.2,.028,gold,(0,-.15,1),(1,0,0),(1,.8),10,40)
    for i in range(13): a=(i-6)*.24; p=V((math.sin(a)*.37,-math.cos(a)*.28-.04,1.63+zt)); q=V((math.sin(a)*.21,-math.cos(a)*.17-.02,1.79+zt)); sweep([q,q.lerp(p,.5)+V((0,-.02,.02)),p],.007,gold,k=6); sweep([p,p+V((0,-.01,-.035)),p+V((0,-.005,-.075))],[.01,.024,.004],bone if i%2 else gold,k=8)
    # stole: two long bone-gold bands with carved marks
    for s in (-1,1):
        P=[V((s*.09,-.21,1.74+zt)),V((s*.13,-.33,1.45)),V((s*.13,-.37,1.0)),V((s*.15,-.46,.6)),V((s*.17,-.53,.3))]; sweep(P,[.05,.062,.066,.072,.078],stole,n=90,flat=(.13,1),up=(0,-1,0),lump=.1,seed=s+3)
        for i in range(6): t=cr([tuple(p) for p in P],60)[14+i*8]; t=V(t)+V((0,-.018,0)); torus(t,.036,.009,gold,(0,-1,.2)); ball(t,.013,glow('#e8553f',1.2),seg=10); sweep([t+V((-.035,0,-.055)),t+V((0,-.004,-.075)),t+V((.035,0,-.055))],.006,gold,k=5)
        for i in range(5): p=P[-1]+V(((i-2)*.03,0,-.0)); sweep([p,p+V((0,-.01,-.1-.02*(i%2)))],[.009,.005],gold,k=6)
    # belt chain
    chain([(-.27,-.18,1.12),(-.1,-.38,1.05),(.12,-.38,1.04),(.28,-.18,1.12)],.026,iron); chain([(.1,-.39,1.04),(.12,-.44,.75),(.05,-.5,.55)],.022,iron); q=(.05,-.52,.48); torus(q,.045,.012,gold,(0,-1,0)); 
    # head: bowed, blind bone mask, weeping light
    hc=V((0,-.1,2.03+zt)) if not at else V((0,-.12,2.08)); ell(hc+V((0,.03,-.02)),(.14,.15,.18),inn)
    f=fuse([ell(hc+V((0,-.04,0)),(.128,.13,.17)),ell(hc+V((0,-.12,-.13)),(.06,.05,.06)),sweep([hc+V((0,-.165,.07)),hc+V((0,-.195,-.02)),hc+V((0,-.18,-.05))],[.016,.024,.018]),*[ell(hc+V((s*.055,-.14,.055)),(.055,.035,.018),rot=(0,s*.35,0)) for s in (-1,1)]],None,.0105,2); cut(f,*[ell(hc+V((s*.055,-.185,.018)),(.036,.045,.017),rot=(0,s*.3,0)) for s in (-1,1)],ell(hc+V((0,-.2,-.105)),(.028,.04,.006+.02*at))); paint(f,bone); eyes([hc+V((s*.055,-.142,.018)) for s in (-1,1)],.02,'#9ff0ff',16,.7,.1)
    for s in (-1,1): sweep([hc+V((s*.055,-.172,-.005)),hc+V((s*.062,-.168,-.06)),hc+V((s*.055,-.155,-.12))],[.005,.004,.002],glow('#2f9cc8',1),k=6)
    # fluke mitre: flares and forks like a whale tail
    base=hc+V((0,.02,.1)); H=.6
    def mf(U,W):
        a=U*2*np.pi; sx,cy=np.sin(a),-np.cos(a); w=np.interp(W,[0,.2,.45,.7,.88,1],[.15,.16,.175,.24,.35,.45]); d=np.interp(W,[0,.3,.7,1],[.15,.13,.075,.02]); x=np.sign(sx)*np.abs(sx)**.8*w; q=np.abs(x)/.45; z=W*H*(.72+.62*q**1.5)-.05*(1-W)*cy; rib=.012*np.abs(np.sin(x*48/(.4+w*2)))*ss(.1,.4,W); return np.stack([base.x+x,base.y+cy*(d+rib)+.12*W**2,base.z+z],-1)
    sheet(mf,260,110,mit,True,None,.02)
    for W0,r in ((.03,.022),(.16,.014)): 
        U=np.linspace(0,1,48,endpoint=False); X=mf(U,np.full(48,W0)); C0=X.mean(0); X=C0+(X-C0)*1.06; sweep(np.vstack([X,X[:1]]),r,gold,n=140,k=8)
    for s in (-1,1): # gold spine edges and horn tips
        X=mf(np.full(14,.25 if s>0 else .75),np.linspace(.03,1,14)); X[:,0]+=s*.008; sweep(np.vstack([X,X[-1:]+np.array([[s*.07,.02,.13]])]),[.02]*10+[.024,.022,.018,.012,.003],gold,n=70,k=10,lump=.15)
    X=mf(np.full(8,.0),np.linspace(.1,1,8)); X[:,1]-=.012; sweep(X,[.02,.017,.015,.013,.012,.011,.01,.008],gold,n=40,k=8); g=V(X[3])+V((0,-.02,0)); torus(g,.055,.013,gold,(0,-1,.1)); ball(g,.034,glow('#3fb8e8',2.5),seg=16); GL.append((g,.22,C,.55))
    for q in (-.17,.17,-.09,.09): 
        X=mf(np.full(8,q%1),np.linspace(.2,.97,8)); X[:,1]-=.01; sweep(X,[.006,.01,.011,.012,.012,.012,.011,.005],gold,n=40,k=7)
    # veil and kelp from the mitre
    for s in (-1,1): 
        P=[base+V((s*.15,-.03,.02)),base+V((s*.23,-.02,-.2)),base+V((s*.25,-.1,-.45)),base+V((s*.25,-.18,-.72))]; sweep(P,[.035,.05,.055,.05],stole,flat=(.12,1),up=(s,-.5,0),n=50,lump=.2); kelp(base+V((s*.17,-.08,-.05)),.5,klp,.025,s+5)
    # arms and hanging sleeves
    for s in (-1,1):
        sh=V((s*.28,0,1.66+zt))
        if at: e=V((s*.6,-.1,1.62)); w=V((s*.74,-.3,1.98)); d=V((s*.12,-.12,1)); pn=V((-s*.45,-1,.3))
        else: e=V((s*.52,-.16,1.24)); w=V((s*.21,-.52,1.27)); d=V((-s*.72,-.42,.12)); pn=V((-s*.25,0,1))
        sweep([sh,e,w],[.085,.065,.042],skin); sleeve([sh,sh.lerp(e,.6),e+V((0,-.02,0)),e.lerp(w,.5),e.lerp(w,.82)],[.12,.135,.15,.17,.19],robeM,8,.045,.52 if not at else .7,7+s,.35,nu=260,nv=120); sleeve([e,e.lerp(w,.5),e.lerp(w,.9)],[.08,.09,.1],inn,7,.02,.18,3+s,.2)
        wrap(e.lerp(w,.93),w-e,.05,.014,gold,3); hand(w,d,pn,skin,1.25,.42 if at else .55,bone,.55 if at else .25,-s,r=.9)
        chain([w+V((0,.0,-.05)),w+V((s*.05,-.03,-.25)),w+V((s*.16,.02,-.42)),e+V((s*.02,-.1,-.25))],.02,iron)
        if at: flame(w+d.normalized()*.3+V((-s*.02,-.1,0)),.46,.105,'#1fa8e0',4.5,4+s,(s*.12,0),light=1.3)
    if not at: flame(V((0,-.68,1.42)),.36,.095,'#1fa8e0',4.5,2,light=1.5); 
    # censer on its long chain
    if at: top=V((-.72,-.25,1.55)); cp=V((-1.0,-.45,.75)); 
    else: top=V((-.55,-.2,1.12)); cp=V((-.8,-.38,.42))
    ax=(top-cp).normalized(); chain([top,top.lerp(cp,.5)+V((0,0,-.03)),cp+ax*.24],.026,iron); 
    pr=[(-.17,.02),(-.15,.05),(-.11,.115),(-.02,.145),(.07,.12),(.1,.13),(.13,.1),(.19,.05),(.24,.02)]; u=ax.orthogonal().normalized(); v=ax.cross(u)
    def cf(U,W): a=U*2*np.pi; h=np.interp(W,np.linspace(0,1,9),[p[0] for p in pr]); r=np.interp(W,np.linspace(0,1,9),[p[1] for p in pr])*(1+.03*np.cos(a*8)); return np.array(cp)+np.array(ax)*h[...,None]+r[...,None]*(np.cos(a)[...,None]*np.array(u)+np.sin(a)[...,None]*np.array(v))
    sheet(cf,96,60,gold,True,lambda U,W:~((np.abs(((U*8)%1)-.5)<.26)&(np.abs(W-.36)<.1))&~((np.abs(((U*8+.5)%1)-.5)<.2)&(np.abs(W-.7)<.045)),.014); ball(cp,.075,glow('#4fc8ee',5),seg=20); pt(cp+V((0,-.22,0)),1.0,C); GL.append((cp,.4,C,.5))
    for i in range(3): a=i*2.09; sweep([cp+(u*math.cos(a)+v*math.sin(a))*.13+ax*.08,cp+(u*math.cos(a)+v*math.sin(a))*.09+ax*.18,cp+ax*.27],.006,iron,k=6)
    # sea growth on the hem
    bs=[o for o in bpy.data.objects if o.name.startswith('robe')]; barnacles(bs[1],70,.035,barn,lambda p,n:p[2]<.45 and p[1]<.1,4,2.5,.05); barnacles(bs[2],18,.03,barn,lambda p,n:p[0]>.1 and p[1]<0,6,3,.05)
    for i in range(6): r=random.Random(i+9); kelp((r.uniform(-.35,.35),-.33,1.42+zt),r.uniform(.2,.4),klp,.022,i+9)
    finish('acolyte',pose,3.1,1.47,18,cx=-.06,k=.95)
if __name__=='__main__':
    for p in ('ia' if len(sys.argv)<2 or sys.argv[1] not in 'ia' else sys.argv[1]): build(p)
