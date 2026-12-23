from rl import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(5)
    coat=M('coat','#2f5358','#0f2229','#4d5a38',.4,.55,0,3.2,.5,wet=.35,streak=.55,streakc='#9fb0a0',edge=.7); coat2=M('coat2','#24434a','#0b1a20','#46502f',.35,.6,0,4,.5,wet=.3,streak=.4,edge=.6); wine=M('wine','#6e2632','#2a0e17','#3a3a2a',.3,.7,0,5,.5,streak=.3,wet=.2); gold=M('gold','#c79a4a','#5a3b18','#3f8a78',.45,.35,.75,9,.5,edge=.9,edgec='#ffe9b0')
    bell=M('bell','#5fae97','#1f4f49','#a9763a',.3,.42,.25,3.2,.7,edge=1,edgec='#e8c98a',streak=.5,streakc='#a9dcc6',wet=.2); wood=M('wood','#7a573a','#2c1c12','#4b5a34',.3,.7,0,5,.7,st=(.35,2,2),streak=.2,edge=.6); iron=M('iron','#5c676b','#20272b','#8a4a2a',.55,.42,.8,8,.5,edge=.9); skin=M('skin','#8fa79d','#3f5d60','#6d5563',.25,.4,0,6,.55,wet=.6,sss=.12); nail=M('nail','#3c4c48','#1b2524',None,0,.3,0,9,.2,wet=.6)
    lea=M('lea','#5c3a28','#20120d',None,0,.45,0,7,.5,wet=.35,edge=.8); pg=pageM(); pg2=pageM('page2','#d3c092','#8a7448',dens=22); rps=[M('r%d'%i,a,b,None,0,.85,0,18,.6,grime=.9) for i,(a,b) in enumerate((('#cdb07a','#6d5733'),('#a88e60','#4a3b26'),('#7f7052','#352c1f')))]; red=M('red','#e0483a','#7a1a1c',None,0,.7,0,18,.5,emit='#c8281e',es=.25); klp=M('kelp','#6d8a3a','#25371f',None,0,.35,0,7,.3,wet=.6); barn=M('barn','#d6d3bd','#7f8b80','#5b7268',.35,.7,0,16,.5)
    covs=[M('c%d'%i,a,b,'#4b5a34',.3,.55,0,7,.5,wet=.2,edge=.9,edgec='#d9b98a') for i,(a,b) in enumerate((('#6a3324','#2b120d'),('#2f5a4e','#10261f'),('#7a5a2c','#33220f')))]
    DZ=.5; UP=Matrix.Translation((0,0,DZ))@(pivot((0,0,1.35),10,-13,4) if at else Matrix.Identity(4)); wd=(.28,.1,.05) if at else (0,0,0)
    # legs and great sea boots
    for s in (-1,1):
        x=s*(.33+.1*at); y=-.12+(-.22 if s<0 else .2)*at; sweep([(s*.25,.02,1.75),(x,y+.02,.7)],[.24,.2],coat2,lump=.08); boot(s,x,y,lea,.4,0,iron,16,1.75,1.12)
    # coat: two layers, open at the front over a wine waistcoat
    robe([(1.95,.58,.45,0,-.02),(1.6,.62,.49,0,-.03),(1.2,.66,.53,0,-.04)],wine,7,.03,3,.12,0,9,nu=360,nv=70)
    robe([(1.95,.56,.46,0,0),(1.5,.68,.56,0,.02),(.8,.86,.7,0,.06),(.06,1.05,.82,0,.12)],coat2,13,.09,8,.22,.0,11,wind=wd,gap=(.3,.4),nu=460)
    with grp(UP):
        robe([(2.42,.3,.25,0,0),(2.2,.6,.42,0,-.03),(1.75,.62,.46,0,-.04),(1.3,.58,.45,0,-.02)],wine,7,.03,3,.0,0,9,nu=360,nv=90); fuse([ell((0,.05,2.1),(.7,.42,.42)),ell((0,.04,1.6),(.58,.4,.45))],coat2,.05,3)
        robe([(2.58,.27,.24,0,.02),(2.46,.6,.4,0,.03),(2.2,.86,.52,0,.03),(1.8,.82,.54,0,.03),(1.35,.7,.53,0,.03)],coat,7,.045,12,.0,0,9,nu=420,nv=110,gap=(.22,.3))
    robe([(2.05,.71,.54,0,.03),(1.8,.74,.57,0,.04),(1.35,.9,.68,0,.07),(.7,1.08,.82,0,.12),(.05,1.28,.96,0,.18)],coat,12,.1,21,.16,.0,11,wind=wd,gap=(.26,.5),nu=560,nv=190)
    # mooring line belts and the hanging ledgers of the skirt
    for z,r,mm in ((1.93,.034,rps[0]),(1.85,.038,rps[1]),(1.76,.034,rps[0])): a=np.linspace(-.15,2*np.pi+.2,40); rope([(math.sin(q)*(.76+.02*math.sin(q*3)),.03-math.cos(q)*.6,z+.03*math.sin(q*2+z*9)) for q in a],r,mm)
    k=0
    for row,(z,rx,ry,h,w,n,g) in enumerate(((.95,1.08,.84,.62,.33,13,.75),(1.35,1.0,.76,.6,.31,13,.62),(1.68,.86,.65,.52,.28,12,.55))):
        for i in range(n):
            a=g+(2*np.pi-2*g)*(i+.5*(row%2)*.6+.2)/n; 
            if abs(a-math.pi)<.7: continue
            k+=1; nn=V((math.sin(a),-math.cos(a)*1.2,.18)); page((math.sin(a)*rx,.06-math.cos(a)*ry,z+R_.uniform(-.05,.05)),w*R_.uniform(.85,1.1),h*R_.uniform(.8,1.2),nn,pg if k%3 else pg2,k,.3,(math.sin(a)*.24,-math.cos(a)*.2,-1),.3,wd)
    def bk(p,a,sc,ci,tilt,sd):
        book(rotM(p,8,tilt,math.degrees(a),sc),covs[ci],pg,gold,.3,.4,.1,sd); q=V(p); sweep([q+V((-.05,0,.2*sc)),(math.sin(a)*.76,.03-math.cos(a)*.62,1.9)],.022,lea,flat=(.35,1),up=(0,-1,0)); sweep([q+V((.07,0,.2*sc)),(math.sin(a)*.76+.06,.03-math.cos(a)*.62,1.9)],.022,lea,flat=(.35,1),up=(0,-1,0))
    openbook(rotM((-.84,-.8,1.3),-14,4,-38,1.35),covs[0],pg,gold); [chain([(-.84+.3*q,-.78-.12*(q+1),1.52),(-.52+.12*q,-.56,1.85)],.02,iron) for q in (-1,1)]; bk((.72,-.8,1.4),.75,1.25,1,-8,2); bk((1.12,-.42,1.15),1.2,1.1,2,5,3)
    def cab(): # the office he carries on his back: pigeonholes, rolled charts, a chair crest
        for x in (-.93,0,.93): box((x,.72,2.35),(.09,.34,2.0),wood,(0,0,0),.02,.012,int(x*9)+20)
        for z in (1.4,1.9,2.4,2.84,3.28): box((0,.72,z),(2.0,.36,.07),wood,(0,0,0),.015,.012,int(z*10))
        box((0,.9,2.35),(1.9,.03,1.95),coat2)
        for i in range(34): x=R_.uniform(-.85,.85); z=R_.choice((1.96,2.46,2.9))+R_.uniform(0,.2); sweep([(x,.5+R_.uniform(-.06,.03),z),(x+R_.uniform(-.04,.04),.85,z)],R_.uniform(.03,.05),pg2 if i%2 else pg,k=10,n=5)
        for s in (-1,1):
            sweep([(s*.93,.72,3.3),(s*.95,.72,3.42),(s*1.0,.72,3.55),(s*1.03,.72,3.68)],[.07,.05,.085,.01],gold,n=24)
            for i in range(5): x=s*(.42+.11*i); sweep([(x,.66,3.1),(x+s*(.05+.05*i),.62,3.42+.12*math.sin(i*2.4)+.05*i)],[.048,.052],(pg,pg2)[i%2],k=12,n=6); torus((x+s*.025*(1+i),.64,3.3),.055,.012,red if i==2 else rps[2],(s*.2,0,1),k=6,n=14)
    # chest: buttons, chain of office, seal, sash of mooring line
    with grp(UP):
        for s in (-1,1):
            for i in range(5): z=2.24-.18*i; x=s*(.17-.012*i); y=-.5-.02*math.sin(i); ell((x,y-.0,z),(.042,.025,.042),gold,seg=14); torus((x,y-.018,z),.034,.007,gold,(0,1,0),k=6,n=16)
            sweep([(s*.24,-.27,2.56),(s*.33,-.46,2.38),(s*.3,-.56,2.05),(s*.26,-.58,1.7)],[.07,.13,.11,.05],coat,flat=(.16,1),up=(0,-1,0),n=30,lump=.1); sweep([(s*.2,-.31,2.55),(s*.21,-.52,2.36),(s*.2,-.6,2.05),(s*.215,-.62,1.7)],.014,gold,k=8,n=30)
        chain([(-.62,-.33,2.42),(-.4,-.6,2.08),(0,-.68,1.86),(.4,-.6,2.08),(.62,-.33,2.42)],.045,gold); torus((0,-.7,1.7),.13,.022,gold,(0,1,-.1),k=8,n=32); ell((0,-.69,1.7),(.12,.025,.12),bell,seg=24); 
        sweep([(0,-.73,1.64),(0,-.735,1.72)],[.05,.02],gold,k=14); ell((0,-.735,1.765),(.02,.012,.02),gold,seg=10); 
        for i in range(12): a=i*math.pi/6; ell((math.sin(a)*.155,-.7,1.7+math.cos(a)*.155),.016,gold,seg=8)
        # shoulder cape of ledger leaves, three deep
        k=100
        for row,(z,rx,ry,h,w,n) in enumerate(((2.1,.99,.66,.5,.28,17),(2.3,.95,.63,.46,.27,16),(2.47,.8,.54,.42,.25,15))):
            for i in range(n):
                a=.5+(2*np.pi-1.0)*(i+.5*(row%2))/n
                if abs(a-math.pi)<.5 : continue
                k+=1; page((math.sin(a)*rx,.03-math.cos(a)*ry,z+R_.uniform(-.03,.03)),w*R_.uniform(.9,1.15),h*R_.uniform(.85,1.15),(math.sin(a),-math.cos(a),.35),pg if k%4 else pg2,k,.35,(math.sin(a)*.5,-math.cos(a)*.42,-1),.22,(.12*at,.05*at,.08*at))
        cab()
        # epaulettes: coiled hawser with hanging bights
        for s in (-1,1):
            c=V((s*.72,.02,2.5)); ax=V((s*.42,-.1,1)).normalized(); u=V((1,0,0)); u=(u-ax*u.dot(ax)).normalized(); w=ax.cross(u); q=[]
            for i in range(66): a=i/12*2*math.pi; r=.27-.0165*i/12*3.2; q.append(c+(u*math.cos(a)+w*math.sin(a))*r+ax*(.02+.022*i/12))
            rope(q,.034,rps[0],n=300)
            for j in range(3): a=s*(.5+j*.5); p=c+V((math.sin(a)*.24,-math.cos(a)*.24,-.03)); rope([p,p+V((s*.09,-.1,-.2)),p+V((s*.05,-.09,-.42-.08*j)),p+V((s*.16,-.02,-.3)),p+V((s*.2,.05,-.02))],.02,rps[1])
            ell(c+ax*.1,(.07,.07,.05),gold,seg=16)
        # standing collar
        robe([(2.8,.35,.32,0,.03),(2.66,.31,.28,0,.03),(2.5,.36,.31,0,.03)],coat,5,.01,31,0,0,nu=200,nv=40,gap=(.62,.35),thick=.03); sweep([(math.sin(a)*.36,.03-math.cos(a)*.33,2.8) for a in np.linspace(.62,2*np.pi-.62,20)],.016,gold,k=8)
        # ---- the bell
        BM=Matrix.Translation((0,0,2.68))@(rotM((0,0,0),-6,17,0,1.22) if at else rotM((0,0,0),5,-2,0,1.18))@Matrix.Translation((0,0,-2.68))
        with grp(BM):
            B=lambda z:2.68+z
            def rel(X,z):
                z=z-2.68; r=0*z
                for c,h,w in ((.055,.016,.014),(.1,.01,.01),(.5,.012,.012),(.54,.012,.01),(.2,.008,.007)): r=r+h*np.exp(-((z-c)/w)**4)
                return r+.006*fbm(np.stack([np.sin(X*6.28)*4,np.cos(X*6.28)*4,z*9],-1),3,3)
            crk=lambda X,Y:~((np.abs(X-.165-.02*np.sin(Y*23)-.012*np.sin(Y*61))<.008*ss(.45,.95,Y)+.0)&(Y>.45))
            lathe(None,[(B(.72),.02),(B(.71),.12),(B(.67),.215),(B(.58),.262),(B(.45),.28),(B(.3),.3),(B(.17),.335),(B(.07),.395),(B(.0),.43)],bell,220,150,.035,rel,crk)
            for i in range(16): # cast letters round the shoulder
                a=-2.0+i*.265; p=V((math.sin(a)*.292,-math.cos(a)*.292,B(.52))); n=V((math.sin(a),-math.cos(a),0)); t=V((math.cos(a),math.sin(a),0)); 
                for j in range(R_.choice((1,2,2))): x=(j-.5)*.03; sweep([p+t*x+V((0,0,-.022)),p+t*(x+R_.uniform(-.012,.012))+V((0,0,.022))],.006,gold,k=5,n=5)
            hd=head((0,-.135,B(.41)),bell,2.15,1.02,1.0,1.1,1.25,open_=.9 if at else 0,old=.6,eye='#ffcf7a',eyecol='#ffcf7a',lit=9 if at else 5,lid=.1 if at else .82)
            if at: [ell((s*.09,-.135-.226,B(.42)),(.05,.045,.036),glow('#ff9a2a',6),seg=18) for s in (-1,1)]; ell((0,-.135-.225,B(.41)-.235),(.062,.05,.06),glow('#ff8a20',5),seg=18); GL.append((V((0,-.4,B(.1))),.4,'#ffa040',.6))
            else:
                for s in (-1,1): ell((s*.09,-.135-.214,B(.43)),(.054,.036,.033),bell,seg=18)
            for s in (-1,1): p=V((s*.09,-.4,B(.405))); GL.append((p,.3 if at else .16,'#ffb04a',.75 if at else .45)); sweep([p+V((s*.0,.0,-.01)),p+V((s*.014,.02,-.12)),p+V((s*.01,.045,-.27))],[.008,.007,.002],glow('#ff8a24',2.2 if at else 1.2),k=6)
            # clapper hung with a lamp, light spilling under the lip
            sweep([(0,.02,B(.2)),(0,.02,B(-.04))],[.03,.035],iron); ell((0,.02,B(-.05)),(.085,.085,.09),glow('#ffb04a',5),seg=20); GL.append((V((0,-.2,B(-.04))),.62 if at else .42,'#ffa040',.75 if at else .55)); pt((0,-.32,B(-.09)),16 if at else 9,'#ffab4a',.07); pt((0,.0,B(.12)),14,'#ffab4a',.07)
            barnacles(hd,14,.032,barn,lambda p,n:p[0]>.09 and p[2]<B(.32),3,6,-.2)
            # crown loops and the headstock timber, worn like an admiral's hat
            for a in (-.6,0,.6): torus((a*.13,0,B(.75)),.075,.024,bell,(math.cos(a),.0,math.sin(a)),(0,0,1),(1.2,1),10,20)
            sweep([(-.78,.02,B(.62)),(-.6,.0,B(.74)),(-.3,-.0,B(.9)),(0,-.0,B(.97)),(.3,0,B(.9)),(.6,0,B(.74)),(.78,.02,B(.62))],[.035,.075,.125,.16,.125,.075,.035],wood,n=90,k=22,flat=(1,.8),up=(0,0,1),lump=.12)
            for x,r in ((-.24,.15),(.24,.15)): sweep([(x,-.115,B(.66)),(x,-.135,B(.92)),(x,-.06,B(1.09-.02)),(x,.06,B(1.07)),(x,.135,B(.92)),(x,.115,B(.66))],.032,iron,flat=(.35,1),up=(0,-1,0),n=40); [ell((x,-.15,B(z)),.018,iron,seg=8) for z in (.74,.86,.97)]
            sweep([(-.72,-.05,B(.7)),(-.3,-.125,B(.98)),(0,-.14,B(1.07)),(.3,-.125,B(.98)),(.72,-.05,B(.7))],.016,gold,n=40)
            torus((0,-.16,B(.95)),.075,.02,gold,(0,1,-.1)); ell((0,-.16,B(.95)),(.065,.03,.065),red,seg=18); ell((0,-.19,B(.95)),.022,gold,seg=12)
            for s,cl in ((-1,'#58e08a'),(1,'#ff5a3c')): # starboard and port lights
                e=V((s*.76,.0,B(.62))); chain([e,e+V((s*.01,0,-.12))],.02,iron); lantern(e+V((s*.01,0,-.12)),.38,gold,cl,7,10,.7,(0.12*s*at,0,1))
            for i in range(5): kelp((R_.uniform(-.6,.6),-.1,B(.78)),R_.uniform(.2,.42),klp,.022,i+3)
    # ---- arms
    X=lambda p:UP@V(p)
    sL,sR=X((-.76,.02,2.32)),X((.76,.02,2.32))
    if at: eL,wL,dL=V((-1.3,-.4,2.15)),V((-.78,-1.05,1.72)),V((.55,-1,-.2)); eR,wR,dR=V((1.38,-.1,3.3)),V((1.3,-.4,3.95)),V((-.15,-.5,.85)); axL=V((-.55,.18,1)); axR=V((-.25,.2,.95))
    else: eL,wL,dL=V((-1.27,-.02,2.2)),V((-1.3,-.62,2.45)),V((.12,-1,.22)); eR,wR,dR=V((1.25,.0,2.12)),V((1.2,-.62,2.02)),V((-.15,-1,.0)); axL=V((-.1,.1,1)); axR=V((.08,.08,1))
    fists=[]
    for s,sh,e,w,d,ax in ((-1,sL,eL,wL,dL,axL),(1,sR,eR,wR,dR,axR)):
        arm(sh,e,w,.215,coat,skin,7,4+s,.045,.0,.08,None,1.45,.8); dd=(w-e).normalized(); cuff(e,w,.42,.86,.25,.3,wine,gold); torus(e.lerp(w,.72),.295,.012,gold,dd,k=6,n=36)
        for j in range(3): a=j*.7-.7; u=dd.orthogonal().normalized(); v=dd.cross(u); ell(e.lerp(w,.71)+(V((s*.8,-.4,.3)).normalized()*.33+dd*0),.03,gold,seg=10) if j==1 else None
        wrap(e.lerp(w,.97),dd,.105,.018,rps[1],4,seed=s+2); fists.append(grip(w,d,ax,skin,1.95,nail,1.12,1.15,1 if s>0 else -1)) 
    # ---- everybody's ropes
    top=6.0; n=0
    def line(g,ax,tx,ty,m,r,slack=0,tail=1,sd=0):
        rr=random.Random(sd); a=U(ax); j=V((rr.uniform(-.05,.05),rr.uniform(-.04,.04),0)); g=g+j; t=V((tx,ty,top)); mid=g.lerp(t,.45)+V((slack,0,-abs(slack)*.4)); P=[g-a*.12,g,g+a*.3,mid,t]
        if tail: # loose end falls from the bottom of the fist
            L=rr.uniform(.35,1.0); b=g-a*.14; sw=rr.uniform(-.2,.2); P=[b+V((sw*1.3+(.35*at),-.05-.1*rr.random(),-L)),b+V((sw*.6+.14*at,-.08,-L*.6)),b+V((0,-.03,-L*.2))]+P[1:]
        rope(P,r,m); 
        if rr.random()<.5: # tally tag
            q=g.lerp(t,rr.uniform(.12,.3)); q=V((q.x,q.y,q.z)); torus(q,.035,.008,gold,(0,0,1)); box(q+V((.0,-.05,-.09)),(.09,.016,.13),gold if sd%2 else wood,(0,rr.uniform(-.4,.4),rr.uniform(-.5,.5)),.006,.004,sd,3)
    for s,g,ax,spread in ((-1,fists[0],axL,(-2.0,-.6)),(1,fists[1],axR,(.55,1.95) if not at else (.55,1.7))):
        N=9
        for i in range(N): n+=1; f=i/(N-1); line(g,ax,spread[0]+(spread[1]-spread[0])*f,.1+.5*math.sin(i*2.3),rps[(i+n)%3],(.026,.019,.032)[i%3],((-1)**i*.09*(i%3))*(0 if at else 1),i%2==0,n+int(s*7))
    # ropes made fast to the coat behind him, and the single red one
    for i,(x,tx) in enumerate(((-.55,-1.0),(-.3,-.35),(.35,.3),(.6,1.15),(-.75,-1.45),(.78,1.5))): rope([X((x,.45,2.0)),X((x*1.15,.5,2.7)),V((tx*.8,.6,4.5)),V((tx,.7,top))],.024,rps[i%3])
    g=fists[0 if not at else 1]; a=U(axL if not at else axR); P=[g-a*.7+V((.12,-.1,-.12)),g-a*.35+V((.03,-.07,0)),g+V((0,-.06,0)),g+a*.4+V((.03,-.06,0)),V((-.95 if not at else .95,-.2,4.6)),V((-.8 if not at else .7,-.2,top))]; rope(P,.024,red)
    # lashing bights with hooks in the attack, coils lying at his feet
    if at:
        for i,(P,mm) in enumerate((([(-.75,-1.05,1.6),(-1.05,-1.35,1.0),(-1.5,-1.3,1.05),(-1.72,-1.2,1.5)],rps[0]),([(-.7,-1.05,1.6),(-.5,-1.5,.85),(-.8,-1.6,.42),(-1.25,-1.5,.5)],rps[1]),([(1.3,-.45,3.8),(1.65,-.7,3.1),(1.72,-.8,2.4),(1.5,-.95,1.9)],rps[0]))):
            rope(P,.032,mm); e=V(P[-1]); d=(e-V(P[-2])).normalized(); u=d.orthogonal().normalized() if abs(d.x)<.1 else (V((0,0,1))-d*d.z).normalized()*(1 if i<2 else -1); torus(e+d*.02,.045,.014,iron,d.cross(u)); sweep([e+d*.05,e+d*.2,e+d*.33+u*.05,e+d*.36+u*.16,e+d*.27+u*.23,e+d*.17+u*.2],[.028,.034,.036,.032,.022,.003],iron,n=40)
    for i,(x,y,r,m_) in enumerate(((-1.0,-.35,.26,rps[0]),(.98,-.42,.24,rps[1]))):
        q=[(x+math.cos(a)*r*(1+.05*math.sin(a*1.7)),y+math.sin(a)*r*.8,.035+.05*a/6.28) for a in np.linspace(0,6.28*3.2,60)]; rope(q,.033,m_,n=260)
    # lantern at the belt
    lp=V((-.3,-.86,1.72)); chain([lp+V((0,.08,.13)),lp],.024,iron); lantern(lp+V((-.12*at,-.05*at,0)),.62,gold,'#ffae4a',8,22,.6,(.15*at,0,1))
    bs=[o for o in bpy.data.objects if o.name.startswith('robe')]; barnacles(bs[3],80,.05,barn,lambda p,n:p[2]<.75 and p[1]<.3,4,2.2,.0); 
    for i in range(9): a=R_.uniform(-2.2,2.2); kelp((math.sin(a)*.82,-math.cos(a)*.66,1.8),R_.uniform(.3,.8),klp,.035,i+40)
    finish('b_harbour',pose,4.85,2.28,14,cx=0,el=11,size=960,k=.95)
if sys.argv[1]=='post': post('b_harbour',960,topfade=.13)
else: build(sys.argv[1])
