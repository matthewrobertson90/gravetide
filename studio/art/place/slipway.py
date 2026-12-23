from pk import *
def frame(v): return Frame(v,17,3.5,4.2,.30,(0,0,1.45)) if v=='p' else Frame(v,17,2.7,4.0,.25,(0,0,1.35))
WZ=-.95
def sky(dx,dy,dz,s):
    a=ang(dx,dy,dz,(-.18,1,.13)); X=dx/np.maximum(dy,.1); Z=dz/np.maximum(dy,.1); g=mixc(C('#2c6a70')*.55,C('#061a22')*.6,ss(0,.35,Z)**.7)+np.exp(-a*7)[...,None]*C('#bfe6d4')*.35; n=np.clip(.5+1.1*fbm(X*2.2+2,Z*9,6,s=4),0,1); g=g*(.55+.8*n)[...,None]
    # drowned town: roofs and one steeple against the glow
    u=X*26; h=np.zeros_like(X)
    for k,(sc,am,sd) in enumerate(((1.,.030,3),(2.3,.017,8))): i=np.floor(u*sc); q=(np.sin(i*12.9898+sd)*43758.5453)%1; f=u*sc-i; h=np.maximum(h,am*(.35+q)+(q>.45)*am*.7*(1-abs(f-.5)*2))
    st=.10*np.clip(1-abs(X-.145)/.010,0,1)+.05*(abs(X-.145)<.013); h=np.maximum(h,st)*ss(.9,.5,abs(X)); m=ss(-.0012,.0012,h-Z); g=g*(1-m[...,None])+mixc(C('#3a8486')*.42,C('#0c2a30')*.75,ss(-.005,.07,Z))*m[...,None]
    i=np.floor(X*330); j=np.floor(Z*330); q=(np.sin(i*12.9898+j*78.233)*43758.5453)%1; w=(q>.986)*(Z<h*.8)*(Z>.003); g=g+w[...,None]*C('#ffb45a')*2.2; return g
def build(F,v):
    m=mats(); Pt=v=='p'; R=np.random.default_rng(6); bed=(.5,.505,.50,.235) if Pt else (.40,.55,.27,.40); H,W=F.Hm,F.Wm; wd=leafy('weed','#0d2a22','#3f8a68',.4); barn=plain('barn','#8d978a',.7)
    c=F.at(bed[0],bed[1]); bw,bh=bed[2]*W,bed[3]*H; rx=lambda x,y,h=0: c+F.r*x+F.u*y-F.f*h
    rot=(math.pi/2-F.pitch,0,0) # local x right, y up the bed, z towards the viewer
    # the bed itself: oak surround, sunk dark leather
    lea=fabric('lea','#0a1413','#20302c',8,140,.6,.15,.5,.4); pad=.075; carved(F,(bed[0]-(bw/2+pad)/W,bed[1]-(bh/2+pad)/H,bed[0]+(bw/2+pad)/W,bed[1]+(bh/2+pad)/H),lambda X,Y:rrect(X,Y,(bed[0]-.5)*W,(.5-bed[1])*H,bw,bh,.02),m.oak,lea,.045,.006,.010,.012,1.4,floor=lambda X,Y,d:.004*fbm(X*6,Y*6,4),face=lambda X,Y,d:.003*fbm(X*5,Y*50,4)); F.mark('chartbed',*bed,'recess','sunk leather bed, square to the eye; lay the chart exactly here')
    with grp(tuple(c),rot):
        blocks([((0,0,-.115),(bw+2*pad,bh+2*pad,.12))]+[((sx*(bw/2+pad+.03),0,-.03),(.07,bh+2*pad+.16,.13)) for sx in(-1,1)],m.oak,.012,.003,.06,1)
        I=[]; 
        for sx in(-1,1):
            for sy in(-1,1): I+=[((sx*(bw/2+.012),sy*(bh/2+pad-.022),.010),(.15,.04,.012)),((sx*(bw/2+pad-.022),sy*(bh/2+.012),.010),(.04,.15,.012))]
        blocks(I,m.brass,.004,.001,.03,2); rivets([(p[0][0]+d*(p[1][0]>.1),p[0][1]+d*(p[1][1]>.1),.017) for p in I for d in(-.05,.05)],(0,0,1),m.brassc,.007)
        # hull-like ribs clasping the bed
        for y in(-bh*.33,bh*.05,bh*.42):
            for sx in(-1,1): x=bw/2+pad+.06; tubes([(bez((sx*(x-.25),y,-.22),(sx*(x+.16),y,-.24),(sx*(x+.19),y+.01,.02),(sx*(x+.06),y+.03,.15),16),np.linspace(.056,.030,16))],m.oak,10,sq=.7,wob=.02,seed=3); rivets([(sx*(x+.035),y,.075)],(0,0,1),m.iron,.014)
    # sledge under it and rails down to the water
    deckz=0.; edge=.95
    foot=[]; 
    for sx in(-1,1): foot+=[((c[0]+sx*(bw/2-.04),.34,.17),(.13,1.9,.16)),((c[0]+sx*(bw/2-.04),.30,.55),(.11,.12,.86),(.30,0,0)),((c[0]+sx*(bw/2-.04),-.10,.50),(.10,.10,.75),(-.12,0,0))]
    foot+=[((c[0],-.52,.20),(bw+.16,.12,.14)),((c[0],1.05,.20),(bw+.16,.12,.14))]; blocks(foot,m.oak,.014,.004,.07,3)
    for sx in(-1,1):
        for y in(-.42,.95): lathe([(.0,-.045),(.10,-.045),(.115,-.03),(.115,.03),(.10,.045),(.03,.045),(0,.045)],m.iron,30); o=bpy.context.collection.objects[-1]; o.rotation_euler=(0,math.pi/2,0); o.location=(c[0]+sx*(bw/2+.055),y,.115)
    sl=math.atan2(-WZ+.35,5.0); 
    for sx in(-1,1): blocks([((c[0]+sx*(bw/2-.04),-1.2,.015),(.07,4.4,.05)),((c[0]+sx*(bw/2-.04),edge+2.6,-.63),(.07,5.4,.05),(-sl,0,0))],m.iron,.008,.003,.1,4)
    n=26; pl=[((R.normal(0,.03),-3.2+i*.165,-.04+R.normal(0,.004)),(7.5,.158,.08),(0,0,R.normal(0,.003))) for i in range(n)]; blocks(pl,m.oak,.010,.004,.09,5)
    L=5.6; pl=[((R.normal(0,.05),edge+.1+(i+.5)*.22*math.cos(sl),-.045-(i+.5)*.22*math.sin(sl)+R.normal(0,.008)),(4.2,.20,.09),(-sl,0,R.normal(0,.01))) for i in range(25)]; blocks(pl,m.grey,.012,.006,.12,6)
    P=[(R.uniform(-2,2)*1.0,edge+.3+t*math.cos(sl),-.0-t*math.sin(sl)+.0) for t in R.uniform(1.2,4.2,240)]; barnacles(P,(0,0,1),barn,.03,1)
    # sea
    o=sheet(lambda u,q:((u-.5)*260,edge+.6+q**2.6*260,WZ+0*u),60,120,water('sea','#02161c',.42,1.5,.05,(1,.55,1),dist=.10))
    # piles and mooring posts
    for i,(u,y,h) in enumerate(((-1.75,2.2,1.05),(1.85,2.6,1.25),(-2.3,4.6,.9),(2.4,5.2,.8),(-3.2,8,.7),(3.5,9,.7),(1.2,11,.35),(-1.0,14,.3))):
        lathe([(.15,-3),(.155,-.2),(.14,h-.03),(.10,h),(0,h+.01)],m.grey,22,(u,y,0),wob=.10,seed=i,fine=5); barnacles([(u+math.cos(a)*.15,y+math.sin(a)*.15,z) for a,z in zip(R.uniform(3.2,6.2,50),R.uniform(WZ,WZ+.7,50))],(0,-1,.1),barn,.032,i)
        if i<4: rope([(u+math.cos(t)*.165,y+math.sin(t)*.165,h-.35+.012*t) for t in np.linspace(0,14,60)],.018,m.rope)
    # moored boat out on the water
    def hull(u_,q): a=(u_-.5)*2; w=(1-abs(a)**2.6)*.42; t=q*math.pi; return a*1.7,-np.cos(t)*w,-.05+.42*abs(np.cos(t))**1.5+.20*abs(a)**3
    with grp((-1.35 if Pt else -3.2,7.5,WZ-.02),(0,.03,.35)): sheet(hull,60,24,m.dark,.03)
    with grp((-1.0 if Pt else -2.9,7.4,WZ+.33),(0,0,0),1.,F): F.light((0,0,.12),14,'#ffa64e',.05,1.4); lantern(m,None)
    # beam over the slip, three chains, three hooks
    bz=F.at(.5,.155 if Pt else .12)[2]; by=.15; b=F.hit(.5,.155 if Pt else .125,1,by); 
    posts=F.hit(-.02 if Pt else .055,.5,1,by)[0],F.hit(1.02 if Pt else .945,.5,1,by)[0]
    blocks([((0,by,b[2]),(posts[1]-posts[0]+.3,.15,.15))]+[((x,by+.02,b[2]/2),(.17,.17,b[2]+.1)) for x in posts]+[((x+s*.27,by,b[2]-.27),(.72,.09,.10),(0,s*math.pi/4,0)) for x,s in zip(posts,(1,-1))],m.oak,.014,.004,.07,8)
    hu=(.235,.5,.765) if Pt else (.24,.40,.56); hv=.290 if Pt else .245
    for i,u in enumerate(hu):
        tip=F.hit(u,hv,1,by-.10); zt=tip[2]+.172; chain((tip[0]-.054,by-.10,b[2]+.02),(tip[0]-.054,by-.10,zt+.01),m.iron,.05,.0062)
        with grp((tip[0]-.054,by-.10,zt)): hook(m,m.iron,.20,.0115)
        blocks([((tip[0]-.054,by-.075,b[2]),(.06,.03,.17))],m.iron,.005,.002,.03,i); F.mark(f'hook{i+1}',u,hv,kind='hook',note='bowl of the hook: hang the lure ring here, body falls below')
        F.mark(f'lure{i+1}',u,hv+(.043 if Pt else .055),.17 if Pt else .09,.075 if Pt else .11,'slot','room for the lure under its hook')
    sp=(.5,.0) ; e=F.hit(.905 if Pt else .665,hv-.02 if Pt else hv-.02,1,by-.03); 
    # a fourth, spare ring for the last lure slot
    if Pt: q=F.at(.125,.515,.05)
    else: q=F.at(.215,.55,.05)
    th=np.linspace(0,6.283,33); tubes([(np.stack([q[0]+np.cos(th)*.045,np.full(33,q[1]),q[2]-.045+np.sin(th)*.045],1),.008)],m.iron,8); lathe([(0,0),(.018,0),(.015,.03),(0,.032)],m.iron,14,(q[0],q[1]+.012,q[2])); F.markp('ring4',q-np.array([0,0,.09]),kind='hook',note='spare iron ring beside the bed; the fourth lure slot when it opens'); chain((q[0],q[1]+.01,q[2]+.02),(q[0]-.03,by,b[2]-.05),m.iron,.045,.0052)
    # launch plate and lever at the front of the deck
    pl=(.40,.805,.60,.082) if Pt else (.40,.885,.27,.10); pc=F.at(pl[0],pl[1],.35); s=(F.A-.35)/F.A; pw,ph=pl[2]*W*s,pl[3]*H*s
    pc=F.o+F.ray(pl[0],pl[1])*(F.A-.35)
    with grp(tuple(pc),rot):
        blocks([((0,0,-.03),(pw+.05,ph+.05,.05))],m.oak,.012,.003,.05,9); blocks([((0,0,.0),(pw,ph,.022))],metal('plate','#23292b','#4a2614',.42,.45),.008,.0022,.03,10); rivets([(sx*(pw/2-.03),sy*(ph/2-.03),.011) for sx in(-1,1) for sy in(-1,1)],(0,0,1),m.iron,.012); blocks([((sx*pw*.36,-ph/2-.22,-.05),(.09,.5,.08)) for sx in(-1,1)],m.oak,.01,.003,.06,11)
    F.mark('plate',*pl,'surface','blank iron plate for the launch wording'); 
    lu,lv=(.845,.875) if Pt else (.655,.93); pv=F.o+F.ray(lu,lv)*(F.A-.42); Lh=.62 if Pt else .60
    with grp(tuple(pv),rot):
        th=np.linspace(.55,math.pi-.75,30); 
        for x in(-.052,.052): sheet(lambda u,q:(x+0*u,(.10+.13*q)*np.sin(.35+u*(math.pi-.7)),(.10+.13*q)*np.cos(.35+u*(math.pi-.7))-.02),40,5,m.iron,.012)
        blocks([((0,-.05,-.03),(.19,.12,.20)),((0,-.20,-.05),(.24,.22,.16))],m.black,.012,.004,.04,12); a=.24; d=np.array([math.sin(-.10),math.cos(a)*1,math.sin(a)]); P=np.outer(np.linspace(-.05,1,12),d*Lh); tubes([(P,np.interp(np.linspace(0,1,12),[0,.12,.7,.72,1],[.040,.034,.024,.024,.022]))],m.iron,14); e=d*Lh
        tubes([(np.array([d*Lh*.74,d*Lh*.78,d*Lh*.97,d*Lh*1.03]),np.array([.026,.036,.038,.026]))],wood('grip','#2a1a12','#6e4a30','#b08a5c',.7),16); lathe([(0,-.02),(.030,-.015),(.034,.0),(.030,.015),(0,.02)],m.brass,20,tuple(d*Lh*1.05)); lathe([(0,-.085),(.045,-.085),(.05,-.07),(.05,.07),(.045,.085),(0,.085)],m.iron,24); o=bpy.context.collection.objects[-1]; o.rotation_euler=(0,math.pi/2,0)
    A=np.array(Euler(rot).to_matrix()); F.markp('lever_pivot',pv,kind='prop',note='axle of the launch lever'); F.markp('lever_grip',pv+A@(d*Lh*.9),w=.12 if Pt else .06,h=.09 if Pt else .12,kind='prop',note='wooden grip; press target')
    # clutter kept to the edges
    q=F.hit(.10 if Pt else .10,.93,2,.0); rope([(q[0]+math.cos(t)*(.20-.009*t*.5),q[1]+math.sin(t)*(.20-.009*t*.5),.02+.0048*t) for t in np.linspace(0,26,130)],.024,m.rope)
    kelp((posts[0]+.1,by-.08,b[2]-.05),.7,wd,1,.04,5); kelp((posts[1]-.15,by-.08,b[2]-.05),.55,wd,2,.04,5); kelp((c[0]+bw/2+.1,.0,.55),.5,wd,5,.03,4)
    lx=F.hit(.09 if Pt else .125,.24,1,by-.12); 
    with grp((lx[0],by-.13,b[2]-(.62 if Pt else .60)),(0,0,.4),.95,F): lantern(m,F,26,1.)
    chain((lx[0],by-.13,b[2]-.05),(lx[0],by-.13,b[2]-(.62 if Pt else .60)+.44),m.iron,.045,.005)
    if not Pt:
        with grp((1.55,-.35,.0),(0,0,.4),1.,F): lathe([(.25,0),(.30,.12),(.32,.35),(.30,.58),(.25,.70),(0,.70)],m.oak,30,wob=.03,fine=3); [lathe([(q_,z),(q_+.006,z+.03),(q_,z+.06)],m.iron,30) for q_,z in ((.292,.09),(.306,.54))]
        with grp((1.55,-.38,.70),(0,0,0),.9,F): lantern(m,F,14,1.)
    lamp((-2.3,-2.6,3.4),95,'#ffc78c',.9,tuple(c)); lamp((2.0,4.5,3.4),75,'#6fd0e0',1.6,(0,0,.6)); lamp((1.8,-2.2,.8),9,'#ff7a55',.8,tuple(c)); lamp((-.6,18,5),420,'#9fdcd0',5,(0,2,WZ))
def comp(F,k,out): s=PC(F,k,sky); s.mist('#2f7276',.80,4.5,26,WZ+.3,WZ+4.5,.5); s.air(.00026); s.bloom(1.,.18); s.motes(14,'#bfe8dc',(.3,1.1),(0,1,.1,.9),.8,k=.35); s.finish(out,1.2)
if __name__=='__main__': go('slipway',build,comp,frame)
