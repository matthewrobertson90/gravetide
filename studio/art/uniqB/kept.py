from blib import *
def allm(): return [o for o in bpy.context.scene.objects if o.type=='MESH']
def S(): return kept(start())
def k0(): # Harbourmaster's Chain
    L=S(); mo,ta=L['moon'],L['tarn']
    loop=[(math.cos(a)*1.02,math.sin(a)*.84,.02) for a in np.linspace(-pi/2+.42,1.5*pi-.42,22)]
    ls=chain(loop,.50,mo,.088,.70)
    for i in range(0,len(ls),4): ls[i].data.materials[0]=[L['nacre'],L['tarn']][i//4%2]
    th=[(math.cos(a)*(1.02+.10*math.sin(a*13)),math.sin(a)*(.84+.09*math.sin(a*13)),.02+.12*math.cos(a*13)) for a in np.linspace(-pi/2-1.35,-pi/2+3.9,150)]; thread(th,L['red'],.026)
    dkk=M('dkk','#3d4a4c','#12191b',1,.36,'#e6efe6',1,cav='#020405',grime='#2c7468',gamt=.5,bump=.4,kind='hammer',scale=5)
    # ship's wheel clasp with the tide standing in its hub
    y=-.98; torus((0,y,0),.42,.06,mo,(pi/2,0,0)); torus((0,y-.03,0),.42,.028,L['nacre'],(pi/2,0,0),(.86,.86,.86)); lathe([(.2,-.03),(.23,.02),(.2,.08),(.16,.06)],mo,48,(0,y,0),(pi/2,0,0)); xf([plate([(-.17,-.20),(.17,-.20),(.19,.04),(.12,.10),(-.12,.10),(-.19,.04)],dkk,.09,.035,flat=.05),tube([(-.10,0,.08),(-.10,0,.22),(0,0,.30),(.10,0,.22),(.10,0,.08)],.035,mo),plate([(-.09,-.15),(.09,-.15),(.09,.0),(.05,.06),(0,.075),(-.05,.06),(-.09,.0)],L['lit'],.02,.008,p=(0,-.085,0)),*[tube([(x,-.115,-.15),(x,-.115,.05)],.012,dkk,6) for x in(-.045,0,.045)],tube([(-.09,-.115,-.05),(.09,-.115,-.05)],.012,dkk,6)],(0,y-.10,-.02)); light((0,y-.5,0),1.2,'#8feaff',.03)
    for i in range(8):
        a=2*pi*i/8+pi/8; f=lambda r,yy=0:(math.cos(a)*r,y+yy,math.sin(a)*r); tube([f(.2),f(.42),f(.47),f(.55),f(.63),f(.67)],[.034,.04,.03,.05,.045,.012],mo,12); ball(f(.42,-.055),.032,L['lit'],seg=12)
    # the tide, stopped in its tracks and shackled at both ends
    dk=engrave(M('dkir','#4a585a','#161f22',1,.36,'#e6efe6',1,cav='#020405',grime='#2c7468',gamt=.55,bump=.5,kind='hammer',scale=5))
    for s in(-1,1): xf([torus((0,0,0),.17,.055,dk,s=(1,1,1)),torus((0,0,.13),.15,.045,mo),torus((0,0,-.12),.15,.045,mo),*[rivet((math.cos(a)*.21,math.sin(a)*.21,0),.035,mo,(math.cos(a),math.sin(a),0)) for a in np.linspace(0,2*pi,9)[:-1]]],(s*.93,y+.16,-.66),(0,-s*.25,0)); chain([(s*.80,y+.24,-.10),(s*.92,y+.18,-.46)],.24,dk,.045)
    P=[(-.60,y+.14,-.47),(-.42,y+.05,-.42),(-.16,y,-.62),(.12,y,-.96),(.5,y+.05,-1.16),(.84,y+.1,-1.0),(.93,y+.16,-.72)]; w=[.10,.125,.14,.14,.135,.125,.11]
    skin([tube(P,w,None),tube([(-x,yy-.05,z) for x,yy,z in P],w,None),ball((0,y,-.82),.18),*[tube([(s*(.30+.22*i),y-.10,-1.06+.05*i),(s*(.34+.22*i),y-.20,-.94+.05*i),(s*(.42+.22*i),y-.20,-.98+.05*i)],[.06,.05,.02],None) for s in(-1,1) for i in range(3)]],L['sea'],.02,4,.05,4,3,True); [tube([(s*(.2+.2*i),y-.13,-.98-.03*i),(s*(.30+.2*i),y-.14,-1.05-.02*i),(s*(.42+.2*i),y-.12,-1.06+.01*i)],[.004,.016,.004],L['lit'],6) for s in(-1,1) for i in range(3)]
    upd(); T=bvh(allm()); crust(L,T,[(-.98,.02,'b',.12),(.86,-.98,'s',.13),(-.30,-.34,'s',.08),(.34,.30,'s',.06)]); return (.4,0,.2)
def k1(): # Everybody's Coat
    L=S(); mo=L['moon']; W=['#fffaf0','#a9d3d8','#fff0d6','#5f96a2','#f6fbf4','#c9c2e0','#fffaf0','#86bcc4']
    pm=patch('pw',W,2.1,.6,'#05161a',.6,emit=.09,seamw=.022); pm2=patch('pw2',W[::-1],2.6,.6,'#05161a',.6,emit=.09,seamw=.022); 0; ball((0,.0,-1.42),.6,L['lit'],s=(1.25,.85,.12)); light((0,-.2,-1.75),3,'#8fe9ff')
    t=torso(L,pm,.95); sk=cloth([(-.35,.5),(-.7,.62),(-1.1,.86),(-1.5,1.04)],pm,8,.07,.1,3,sy=.7); sk.modifiers[0].thickness=.045
    # it stands open, and the inside is lit
    plate([(-.02,.75),(.07,.4),(.09,-.2),(.24,-1.5),(-.24,-1.5),(-.09,-.2),(-.07,.4)],L['lit'],.02,.02,p=(0,-.42,0)) if 0 else None
    G=[]
    for k in(-1,1):
        q=tube([(k*.5,.04,.66),(k*.82,.0,.42),(k*1.0,-.1,.02),(k*1.06,-.2,-.42)],[.2,.2,.19,.23],pm2); G.append(q); torus((k*1.06,-.21,-.42),.225,.04,mo,(.2,0,0)); ball((k*1.06,-.22,-.45),.2,L['soft'],s=(1,1,.3))
    # the other sleeves: everyone else still has their arms round it
    for i,(k,z0,z1,x1,z2) in enumerate(((-1,.5,.28,.3,.12),(1,.32,-.02,-.3,-.2),(-1,-.02,-.3,.26,-.52),(1,-.1,-.42,-.2,-.86))):
        m=[pm2,pm][i%2]; P=[(k*.4,.35,z0+.05),(k*.72,.02,z0),(k*.6,-.42,z1),(k*.2,-.66,(z1+z2)/2),(x1,-.7-.04*i,z2)]; tube(P,[.15,.16,.15,.14,.165],m); d=(V3(P[-1])-V3(P[-2])).normalized(); o=torus((0,0,0),.165,.034,mo,seg=32); qq=d.to_track_quat('Z','Y').to_matrix().to_4x4(); qq.translation=V3(P[-1]); o.data.transform(qq); b=ball((0,0,0),.15,L['lit'],s=(1,1,.25),seg=24); b.data.transform(Matrix.Identity(4)); b.location=(0,0,0); b.data.transform(qq)
    # tall collar, light where a neck would be
    shell([(.62,.44,.36,.06),(.86,.40,.36,.08),(1.12,.5,.42,.14)],pm2,arc=(-pi/2+.5,1.5*pi-.5),th=.05,seg=60); ball((0,.07,.76),.3,L['lit'],s=(1.1,.8,.3)); light((0,-.5,.95),1.6,'#bff4ff')
    upd(); T=bvh([o for o in bpy.context.scene.objects if o.type=='MESH'])
    P=drape(T,[(-.46,.8),(-.16,.62),(.1,.36),(-.12,.06),(.22,-.24),(.02,-.62),(.3,-.95),(.12,-1.42)],.035,14); stitches(P,L['red'],.085,.05,.026); thread([P[-1],P[-1]+V3((.06,-.06,-.12)),P[-1]+V3((-.02,-.05,-.3)),P[-1]+V3((.08,-.04,-.42))],L['red'],.024)
    for i,(x,z) in enumerate(((-.3,.55),(.36,.56),(-.42,-.7),(.42,-.55),(.5,-1.1),(-.4,-1.2))):
        p=onf(T,x,z,.03); 
        if p: [lambda:ball(p,.07,L['nacre'],s=(1,.5,1),seg=16),lambda:torus(p,.06,.026,mo,(pi/2,0,0),seg=20),lambda:lathe([(0,0),(.08,0),(.075,.04),(0,.05)],mo,6,p,(pi/2,0,0))][i%3]()
    crust(L,T,[(-.62,-1.25,'s',.16),(.58,-1.32,'b',.12),(-.46,.70,'b',.10),(.40,.72,'s',.09)]); tk=M('tk','#f0d9a8','#b08a4e',0,.7,'#ffffff',.5); [ (lambda p: p and (thread([p,p+V3((0,-.04,-.10))],L['red'],.012), xf(plate([(-.06,-.10),(.06,-.10),(.06,.08),(0,.12),(-.06,.08)],tk,.014,.008),p+V3((0,-.05,-.20)),(0,.2*(i-1),0))))(onf(T,x,z,.03)) for i,(x,z) in enumerate(((-.34,.30),(-.52,-.45),(.48,-.80)))]
    return (.1,0,.26)
def k2(): # What the Rope Was Holding: a hand charm on a silver chain
    L=S(); mo=L['moon']; rp=M('wrope','#e8dfc6','#988c6c',0,.7,'#ffffff',.5,cav='#0a1a1c',camt=1,bump=.7,scale=14)
    P,J=hand(L['nacre'],curls=[.52,.42,.42,.55],seg=True,gap=.02,r=1.12,wrist=.56,spread=1.2,thumb=(-.8,-.35,.45),tcurl=.45)
    for f in J:
        for (b,d,w,l) in f[:-1]: o=torus((0,0,0),w*.86,.022,mo,seg=24); q=d.to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=b; o.data.transform(q)
    c=(0,-.52,.42); ball(c,.2,L['lit']); ball(c,.29,L['mist']); torus(c,.30,.018,mo,(.5,.3,0)); torus(c,.33,.014,mo,(1.2,-.5,0))
    for i in range(8): a=2*pi*i/8; l=.60 if i%2==0 else .42; tube([(math.cos(a)*.2,-.52,.42+math.sin(a)*.2),(math.cos(a)*l,-.54,.42+math.sin(a)*l)],[.045,.004],L['lit'],8)
    light((0,-1.0,.5),2.4,'#cff8ff',.05)
    # tide-worn cuff, a band of small waves between two rims, closed by a cap and bail
    lathe([(.29,-.80),(.36,-.82),(.39,-.77),(.355,-.72),(.35,-.50),(.39,-.45),(.36,-.40),(.30,-.41)],mo,64,(0,.03,0),s=(1,.92,1))
    for n in range(12): a0=2*pi*n/12; tube([(math.cos(a0+t)*.365,.03+math.sin(a0+t)*.337,-.65+z) for t,z in((0,-.02),(.14,.02),(.27,.10),(.36,.11),(.38,.05),(.32,.03))],[.01,.022,.024,.02,.014,.004],L['nacre'],8)
    lathe([(0,-.88),(.30,-.87),(.35,-.80),(0,-.79)],mo,48,(0,.03,0),s=(1,.92,1)); [torus((s*.44,.03,-.64),.075,.028,mo,(pi/2,0,0)) for s in(-1,1)]
    # one short scrap of rope, still in the fingers beside the stone
    A=[(.50,-.30,.30),(.40,-.42,.50),(.42,-.46,.72),(.52,-.40,.88)]; twist(A,.055,rp,5,3)
    for e,s in((A[0],-1),(A[-1],1)): [tube([e,(e[0]+.03+.03*i,e[1]-.03*(i%2),e[2]+s*.07),(e[0]+.05+.055*i,e[1]-.03,e[2]+s*(.13+.02*(i%3)))],[.018,.013,.004],rp,6) for i in range(-2,3)]
    # the string round the finger, so as not to forget
    b,d,w,l=J[1][1]; g=b+d*l*.55; q=d.to_track_quat('Z','Y').to_matrix(); thread([g+q@V3((math.cos(a)*(w+.02),math.sin(a)*(w+.02),.055*(a/6.28-1.5))) for a in np.linspace(0,2*pi*3,60)],L['red'],.032); p=g+V3((.02,-w-.03,0))
    for k in(-1,1): thread([p,p+V3((k*.16,-.05,.13)),p+V3((k*.27,-.05,.02)),p+V3((k*.13,-.05,-.05)),p],L['red'],.024); thread([p,p+V3((k*.10,-.06,-.12)),p+V3((k*.16,-.06,-.22))],L['red'],.022)
    upd(); T=bvh(allm()); crust(L,T,[(-.26,-.12,'s',.08),(.22,-.72,'s',.06)])
    # fine flat curb chain laid out in front of it, as in a jeweller's tray, with its clasp
    for s_ in(-1,1): chain([(s_*.50,.03,-.66),(s_*.76,.06,-.64),(s_*.98,.0,-.80),(s_*.92,-.10,-1.02),(s_*.56,-.18,-1.18),(s_*.13,-.20,-1.24)],.155,mo,.027,.78)
    torus((.08,-.20,-1.24),.085,.028,mo,(pi/2,0,0)); pod((-.17,-.20,-1.235),(.01,-.20,-1.24),.055,.042,mo); ball((-.08,-.26,-1.235),.026,L['lit'],seg=12)
    return (.08,0,.14)
def k3(): # The Unposted Letter
    L=S(); pa=M('paper','#f4e8c8','#cbb583',0,.50,'#fff6da',1,cav='#1a1a12',camt=1,bump=.3,scale=3,sss=.12,wet=.3,grime='#7a6a42',gamt=.5,radius=.02); ps=script(M('paper2','#f4e8c8','#cbb583',0,.50,'#fff6da',1,cav='#1a1a12',camt=1,bump=.3,scale=3,sss=.12,wet=.3,grime='#7a6a42',gamt=.5,radius=.02),'#12303c',10)
    def fold(V,F,m,t=.035):
        o=obj(V,F,m,8); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=t; act(o); bpy.ops.object.modifier_apply(modifier='s'); b=o.modifiers.new('b','BEVEL'); b.width=.008; b.segments=1; bpy.ops.object.modifier_apply(modifier='b'); return sharp(o,12)
    # folded face: two sheets meeting on a keel, cheeks tucked like an envelope
    for k in(-1,1):
        f=fold([(0,-.80,.42),(k*.68,-.18,.42),(k*.64,-.10,-.35),(k*.40,-.22,-.95),(0,-.72,-1.18),(0,-.88,-.1),(k*.66,.5,.42),(k*.50,.5,-.55)],[(0,1,2,5),(5,2,3,4)],pa)
        cut(f,plate([(k*.10,.09),(k*.36,.26),(k*.56,.27),(k*.50,.08),(k*.16,-.10)],None,.8,.004,p=(0,-.8,0))); f.data.materials.clear(); f.data.materials.append(pa); f.data.polygons.foreach_set('material_index',[0]*len(f.data.polygons)); sharp(f,12)
    ball((0,.02,.0),.5,L['void'],s=(1.02,.9,1.15)); [ball((k*.27,-.46,.09),.075,L['lit'],s=(1.5,.7,.9),seg=16) for k in(-1,1)]; [light((k*.27,-.62,.09),.9,'#7fe8ff',.02) for k in(-1,1)]; ball((0,.12,-.1),.6,L['nacre'],s=(1.05,.8,1.35)) if 0 else None
    # envelope flap across the mouth and cheeks, written on
    for k in(-1,1): fold([(k*.70,-.17,-.22),(0,-.93,-.52),(0,-.80,-1.22),(k*.44,-.28,-1.02)],[(0,1,2,3)],ps,.03)
    # paper boat crown
    for s in(-1,1):
        fold([(-1.12,s*.02,.62),(0,s*.86,.36),(1.12,s*.02,.62),(0,s*.10,1.62)],[(0,1,3),(1,2,3)],ps if s<0 else pa)
        fold([(-1.22,s*.04,.72),(0,s*.98,.24),(1.22,s*.04,.72),(1.0,s*.10,.98),(0,s*.84,.66),(-1.0,s*.10,.98)],[(0,1,4,5),(1,2,3,4)],pa)
    ball((0,0,.62),.4,L['lit'],s=(1.6,.9,.3))
    ik=M('ink','#1d5f86','#0a2a44',0,.2,None,0,wet=1,bump=.05); 
    # seal of still light, tied once with red
    lathe([(.0,0),(.2,.0),(.235,.03),(.22,.07),(.17,.06),(.15,.045),(0,.05)],L['nacre'],40,(0,-.97,.62),(pi/2+.18,0,0)); ball((0,-1.03,.62),.10,L['lit'],s=(1,.45,1)); torus((0,-1.02,.62),.13,.018,L['moon'],(pi/2+.18,0,0))
    upd(); T=bvh([o for o in bpy.context.scene.objects if o.type=='MESH' and o.name not in()])
    for pts in ([(0,.62),(0,.8),(.0,1.2),(.0,1.58)],[(0,.24),(0,.0),(0,-.5),(0,-1.18)],[(-.2,.45),(-.6,.6),(-1.0,.8)],[(.2,.45),(.6,.6),(1.0,.8)]): thread(drape(T,pts,.03),L['red'],.026)
    for k in(-1,1): p=V3((0,-1.10,.47)); thread([p,p+V3((k*.18,-.03,.05)),p+V3((k*.34,.02,-.03)),p+V3((k*.18,-.03,-.09)),p],L['red'],.026); thread([p,p+V3((k*.05,-.02,-.16)),p+V3((k*.10,.0,-.36))],L['red'],.024)
    for x,z,l in((-.62,.56,.40),(-.38,.44,.62),(.30,.42,.50),(.66,.58,.34),(-.30,-.02,.42),(.33,.0,.30)): q=drape(T,[(x,z),(x+.015,z-l*.5),(x,z-l)],.004,6); len(q)>4 and tube(q,[.006]+[.014]*(len(q)-2)+[.026],ik,8)
    crust(L,T,[(-.92,.74,'s',.12),(.42,-.85,'b',.10),(-.44,-.62,'s',.09),(.86,.82,'s',.08)]); return (.03,0,.24)
def k4(): # Hands That Let Go
    L=S(); mo,na=L['moon'],L['nacre']; allp=[]
    TIP={}
    for k in(-1,1):
        n0=set(bpy.context.scene.objects); P,J=hand(na,curls=[.20,.14,.16,.24],seg=True,gap=.022,wrist=.66,spread=1.25,thumb=(-.85,-.25,.5),tcurl=.2,r=1.22)
        for f in J:
            for (b,d,w,l) in f[:-1]:
                ball(b,w*.62,L['lit'],seg=16); o=lathe([(w*.98,-.02),(w*1.14,.0),(w*1.12,.09),(w*.98,.11)],mo,24); q=d.to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=b+d*l*.42; o.data.transform(q)
            j0=f[0][0]; ball(j0+V3((0,-.06,.02)),f[0][2]*.95,mo,s=(1,.8,1),seg=20)
            b,d,w,l=f[-1]; pod(b+d*.02,b+d*.10+V3((0,.0,0)),w*.95,w*.35,mo)
        # rope burn across the palm, still bright
        for zz in(.02,.17): tube([(-.40,-.06,zz-.06),(-.2,-.165,zz-.02),(0,-.195,zz+.0),(.2,-.165,zz+.03),(.40,-.06,zz+.07)],.05,L['tarn']); [tube([(-.36+.09*i,-.20+.55*(-.36+.09*i)**2,zz-.09+.012*i),(-.30+.09*i,-.225+.55*(-.33+.09*i)**2,zz+.05+.012*i)],.013,L['lit'],6) for i in range(9)]
        for i,(r0,z) in enumerate(((.36,-.70),(.43,-.92),(.53,-1.18))): lathe([(r0-.05,-.10),(r0+.02,-.11),(r0+.08,-.03),(r0+.07,.08),(r0-.02,.11)],[mo,L['tarn'],mo][i],64,(0,.03,z),s=(1,.8,1))
        ball((0,.03,-.92),.2,L['lit'],s=(1,.8,1.5)); new=[o for o in bpy.context.scene.objects if o not in n0]
        M_=Matrix.LocRotScale(V3((k*.86,.0,-.05)),Euler((0,k*.30,0)),V3((-1 if k<0 else 1,1,1))); [o.data.transform(M_@o.matrix_world) or setattr(o,'matrix_world',Matrix.Identity(4)) for o in new]
        TIP[k]=[M_@f[2][0] for f in J]+[M_@f[-1][0] for f in J]
    # the red thread, already slipping off the fingers
    a,b=TIP[-1],TIP[1]; Z=lambda p,q,s:[p,p.lerp(q,.25)+V3((0,-.1,-s*.8)),p.lerp(q,.5)+V3((0,-.12,-s)),p.lerp(q,.75)+V3((0,-.1,-s*.8)),q]
    off=V3((0,-.13,0)); thread(Z(a[4]+off,b[4]+off,.42),L['red'],.026); thread(Z(a[0]+off,b[0]+off,.62),L['red'],.026); thread(Z(a[4]+off,b[1]+off,.1),L['red'],.026)
    # what was let go
     
    for s in(-1,1):
        plate([(0,.02),(s*.16,.20),(s*.42,.30),(s*.78,.16),(s*.52,.12),(s*.60,.02),(s*.36,.03),(s*.40,-.08),(s*.16,-.06),(0,-.10)],L['lit'],.03,.03,smooth=5,p=(0,-.1,1.56),rot=(-.35,0,0))
    tube([(0,-.34,1.50),(0,-.2,1.56),(0,.0,1.54),(0,.24,1.44)],[.02,.075,.07,.02],L['lit']); plate([(-.03,0),(.03,0),(.12,-.26),(0,-.2),(-.12,-.26)],L['lit'],.02,.015,p=(0,-.04,1.46))
    light((0,-.7,.9),2.5,'#cff8ff')
    upd(); T=bvh(allm()); crust(L,T,[(-.50,-1.0,'s',.13),(.62,-1.12,'b',.13),(-1.0,-.25,'b',.09),(1.05,-.1,'s',.08)]); return (.06,0,.12)
def k5(): # Shoes by the Door
    L=S(); na,mo=L['nacre'],L['moon']
    foot(na,None,top=.02,sh=(.33,.28,.27,.27),toe=(.27,.29,.31,.24),voxel=.024); sole(mo,-1.08,.62,.29)
    tube([(.27+math.cos(a)*.34,math.sin(a)*.34,.03+.05*math.cos(a)) for a in np.linspace(0,2*pi,30)],.055,mo); ball((.27,0,.04),.31,L['lit'],s=(1,1,.3))
    upd(); T=bvh([o for o in bpy.context.scene.objects if o.type=='MESH'])
    # wave-cut toecap and welt light
    P=drape(T,[(-.44,-.86),(-.36,-.66),(-.46,-.52),(-.34,-.42)],.02); tube(P,.028,mo); stitches(drape(T,[(-.9,-.80),(-.5,-.79),(0,-.79),(.5,-.79)],.02),L['lit'],.05,.05,.018); 
    q=drape(T,[(.5,-.1),(.42,-.35),(.52,-.62)],.02); tube(q,.028,mo); lathe([(0,0),(.1,.0),(.12,.03),(.08,.06),(0,.07)],mo,8,onf(T,.3,-.42,.0),(pi/2,0,0)); ball(onf(T,.3,-.42,.07),.05,L['lit'],seg=14)
    # lacing along the instep in the one red thread
    prev=None
    for i in range(5):
        x=-.02-.095*i; z=-.02-.11*i; h=T.ray_cast(V3((x-1.2,0,z+1.2)),V3((1,0,-1)))[0]
        if not h: continue
        a=h+V3((.05,-.21,-.07)); b=h+V3((.05,.21,-.07)); m_=h+V3((-.035,0,.035)); torus(a+V3((0,-.015,0)),.03,.014,mo,(pi/2,0,0),seg=16); thread([a,m_+V3((0,-.1,0)),m_+V3((.02,.1,.02)),b],L['red'],.027)
        if prev: thread([prev,m_+V3((0,-.02,.04)),b],L['red'],.024)
        prev=a
        if i==0: top=m_
    for k in(-1,1): thread([top,top+V3((-.12,-.18+.12*k,.16)),top+V3((-.26,-.24+.2*k,.06)),top+V3((-.12,-.14+.1*k,-.02)),top],L['red'],.027)
    thread([top,top+V3((-.1,-.28,-.1)),top+V3((-.12,-.33,-.4)),top+V3((-.3,-.36,-.62)),top+V3((-.5,-.38,-.8))],L['red'],.025)
    # the sea still stands in them where somebody was
    crownsplash((.27,0,.06),.2,.72,7,L['sea'],.24,r=.075,seed=4); crownsplash((.27,0,.0),.07,1.02,3,L['sea'],.10,r=.09,seed=8,base=False)
    crust(L,T,[(-.84,-.62,'s',.10),(.50,-.60,'b',.10),(-.2,-.72,'s',.07)]); light((-.1,-.7,.5),1.6,'#cff8ff'); pair(.74,.66)
    return (.2,0,.42)
def k6(): # Two of a Kind
    L=S(); mo,na=L['moon'],L['nacre']; gm=gemmat('#eafcf6','#7cc8cf','#0c3a48',g=1.7,cell=4)
    def one(m,m2):
        n0=set(bpy.context.scene.objects); band(m,.66,.10,1.3,.6)
        for s in(-1,1):
            for y in(-.16,.16): tube([onband(pi/2+s*.95,.70,y=y*.6),onband(pi/2+s*.62,.80,y=y),onband(pi/2+s*.36,.94,y=y*1.5),(s*.24,y*1.7,.80),(s*.16,y*1.3,.86)],[.03,.05,.05,.042,.014],m2)
            tube([onband(pi/2+s*t,.70+.05*math.sin(i*pi/2),y=-.17) for i,t in enumerate(np.linspace(1.0,2.4,10))],[.01]+[.024]*8+[.006],m2,8)
        lathe([(.12,-.14),(.26,-.04),(.32,.06),(.28,.09)],m2,40,(0,0,.52)); g=gemcut('round',gm,.36,.27,.5,8,rand=.6); xf(g,(0,0,.72),(-pi/2,0,0)); light((0,-.5,.8),1.0,'#dffcff')
        for i in range(12): a=2*pi*i/12; ball((math.cos(a)*.325,math.sin(a)*.325,.62),.032,L['lit'],seg=10)
        return [o for o in bpy.context.scene.objects if o not in n0]
    a=one(L['ogold'],na); b=one(na,mo)
    for o in a: o.matrix_world=Matrix.LocRotScale(V3((-.36,-.10,0)),Euler((0,-.42,.42)),V3((1,1,1)))@o.matrix_world
    for o in b: o.matrix_world=Matrix.LocRotScale(V3((.36,.10,0)),Euler((0,.42,-.42)),V3((1,1,1)))@o.matrix_world
    upd(); T=bvh([o for o in a+b if o.type=='MESH']); c=V3((0,-.3,-1.0))
    # bound together where they cross
    A=[]
    for x,z in((0,-.96),(.0,-1.02)): pass
    for w in range(5): A+=[(math.cos(t)*(.17+.01*w),-.0+math.sin(t)*.30,-.80+.035*w) for t in np.linspace(0,2*pi,18,endpoint=False)]
    thread(A,L['red'],.027); p=V3((0,-.31,-.72))
    for k in(-1,1): thread([p,p+V3((k*.2,-.06,.17)),p+V3((k*.38,-.04,.03)),p+V3((k*.2,-.06,-.08)),p],L['red'],.028); thread([p,p+V3((k*.1,-.04,-.24)),p+V3((k*.22,-.02,-.38)),p+V3((k*.18,.0,-.56))],L['red'],.026)
    for s in(-1,1): tube([(s*.10,-.24,-.62),(s*.22,-.30,-.42),(s*.12,-.32,-.22)],[.06,.045,.01],na); tube([(s*.20,-.29,-.46),(s*.36,-.30,-.36)],[.04,.01],na)
    crust(L,T,[(-.86,-.70,'s',.10),(.86,-.62,'b',.09),(.6,.10,'s',.07)]); return (.16,0,0)
def k7(): # The Harbour Bell
    L=S(); mo,na=L['moon'],L['nacre']
    lathe([(.0,.92),(.2,.92),(.36,.84),(.43,.66),(.46,.3),(.53,-.05),(.68,-.40),(.90,-.68),(1.0,-.82),(.96,-.88),(.86,-.8),(.62,-.45),(.44,-.1),(.36,.5),(0,.7)],mo,128,ang=40); 
    for z,r in((.68,.44),(.56,.455),(-.52,.785),(-.62,.86)): torus((0,0,z),r,.024,na if z in(.56,-.5) else L['tarn'],seg=96)
    # a harbour in relief: rolling waves and a lit town above them
    rad=lambda z:float(np.interp(z,[-.68,-.40,-.05,.3,.66],[.90,.68,.53,.46,.43]))
    for i in range(11):
        a0=2*pi*i/11-pi/2; P=[]
        for t in np.linspace(0,1,12): u=t*2*pi*1.05; P.append((a0+.42*t-.13*math.sin(u)*.8,-.33+.13*(1-math.cos(u))*.75+.05*t))
        tube([(math.cos(a)*(rad(z)+.012),math.sin(a)*(rad(z)+.012),z) for a,z in P],[.02,.03,.036,.04,.04,.036,.03,.026,.022,.018,.012,.006],na,8)
        h=.10+.13*((i*7)%4)/3; 
        for j in range(2):
            a=a0+.28*j; z0=.02; hh=h*(1 if j==0 else .6); q=[(math.cos(a+u)*(rad(z)+.018),math.sin(a+u)*(rad(z)+.018),z) for u,z in((-.09,z0),(.09,z0),(.09,z0+hh),(0,z0+hh+.09),(-.09,z0+hh),(-.09,z0))]; tube(q,.013,na,6); ball((math.cos(a)*(rad(z0+hh*.6)+.015),math.sin(a)*(rad(z0+hh*.6)+.015),z0+hh*.6),.03,L['lit'],seg=10)
    # the crack it was given, full of light
    tube([(math.cos(a)*(r+.012),math.sin(a)*(r+.012),z) for a,z,r in((-1.95,-.84,1.0),(-2.02,-.7,.92),(-1.9,-.56,.80),(-2.0,-.4,.68),(-1.9,-.22,.60),(-1.98,-.02,.53),(-1.92,.14,.49))],[.06,.045,.036,.03,.022,.016,.004],L['lit'],8)
    # clapper: a standing drop of sea; water thrown from the lip
    ball((0,-.1,-.98),.2,L['lit'],s=(1,1,1.15)); ball((0,0,-.80),.8,L['soft'],s=(1,1,.1)); crownsplash((0,0,-.98),.98,.30,13,L['sea'],.16,r=.055,seed=3,base=True); light((0,-.9,-1.1),2,'#bff4ff')
    # yoke: two leaping fish, nose to nose
    for k in(-1,1):
        tube([(k*.12,0,.92),(k*.40,0,1.02),(k*.52,0,1.26),(k*.34,0,1.5),(k*.09,0,1.52)],[.055,.12,.13,.10,.045],na,20); [xf(plate([(0,-.05),(.16,.16),(.22,.10),(.2,-.02),(.24,-.14),(.16,-.18)],mo,.02,.015),(k*.12 if 0 else k*.18,0,.96),(0,0 if k>0 else pi,0)) if 0 else None]; plate([(k*.55,1.16),(k*.86,1.34),(k*.74,1.1),(k*.84,.94),(k*.56,1.02)],mo,.025,.02); ball((k*.24,-.10,1.51),.03,L['lit'],seg=12)
        for j in range(4): a=.2+j*.35; p=(k*(.40+.1*math.sin(a*1.6)),-.12,1.06+.1*j); torus(p,.05,.012,mo,(pi/2,0,0),seg=16)
    torus((0,0,1.60),.15,.05,mo,(pi/2,0,0))
    thread([(0,0,1.68),(.06,-.14,1.58),(.03,-.16,1.40),(-.03,-.12,1.12),(.05,-.28,.98),(.26,-.48,.72),(.33,-.52,.3),(.42,-.62,-.1),(.62,-.74,-.6),(.72,-.86,-.95),(.66,-.88,-1.2)],L['red'],.03); [thread([(.66,-.88,-1.18),(.66+.05*k,-.88,-1.32),(.66+.10*k,-.88,-1.5+.03*abs(k))],L['red'],.018) for k in(-2,-1,0,1,2)]; torus((.66,-.88,-1.2),.045,.026,L['red'])
    upd(); T=bvh(allm()); crust(L,T,[(-.62,-.66,'b',.14),(.50,-.52,'s',.10),(-.30,.62,'s',.08),(.28,.08,'b',.07)]); return (.13,-.12,.0)
def k8(): # Somebody's Heart
    L=S(); mo,na=L['moon'],L['nacre']; gm=gemmat('#f2fffa','#8fd6de','#0d4658',g=3.0,cell=3)
    h=skin([ball((-.26,0,.22),.46,s=(1,.8,1)),ball((.30,-.02,.26),.42,s=(1,.8,1)),ball((-.02,-.05,-.12),.56,s=(1.05,.86,1)),ball((.12,-.04,-.52),.36,s=(1,.9,1.1)),ball((.2,-.02,-.86),.17,s=(1,1,1.2))],None,.04,6); decim(h,.055); h.data.materials.clear(); h.data.materials.append(gm); paint(h,3,.5)
    N,K,p=nodes(gm); g2=N.new('ShaderNodeTexCoord'); vm=N.new('ShaderNodeVectorMath'); vm.operation='DISTANCE'; vm.inputs[1].default_value=(.02,-.5,.12); K.new(g2.outputs['Object'],vm.inputs[0]); mr=N.new('ShaderNodeMapRange'); K.new(vm.outputs['Value'],mr.inputs[0]); mr.inputs[1].default_value=.02; mr.inputs[2].default_value=.66; mr.inputs[3].default_value=1; mr.inputs[4].default_value=0; mc=N.new('ShaderNodeMix'); mc.data_type='RGBA'; K.new(mr.outputs[0],mc.inputs[0]); K.new(p.inputs['Emission Color'].links[0].from_socket,mc.inputs[6]); mc.inputs[7].default_value=(3.6,.95,.20,1); md=N.new('ShaderNodeMix'); md.data_type='RGBA'; K.new(mr.outputs[0],md.inputs[0]); K.new(p.inputs['Base Color'].links[0].from_socket,md.inputs[6]); md.inputs[7].default_value=(.30,.07,.03,1); K.new(md.outputs[2],p.inputs['Base Color']); K.new(mc.outputs[2],p.inputs['Emission Color']); light((.0,-1.1,.1),.6,'#ffd0a0')
    # silver branches where the vessels went, open at the ends and lit within
    def pipe(P,r):
        tube(P,r,mo,20); d=(V3(P[-1])-V3(P[-2])).normalized(); q=d.to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=V3(P[-1]); e=r[-1]; o=torus((0,0,0),e*1.02,e*.26,na,seg=32); o.data.transform(q); b=ball((0,0,0),e*.9,L['lit'],s=(1,1,.3),seg=20); b.data.transform(q)
    pipe([(-.02,.02,.4),(-.06,.02,.78),(.10,.02,1.10),(.40,.0,1.16),(.60,-.04,.94)],[.2,.19,.17,.15,.14]); pipe([(-.02,.02,.95),(-.1,.0,1.2),(-.08,-.02,1.42)],[.1,.09,.085]); pipe([(.14,.02,1.08),(.16,.0,1.3),(.24,-.02,1.46)],[.1,.08,.075]); pipe([(-.3,.05,.5),(-.44,.05,.86),(-.66,.02,1.06)],[.17,.14,.12]); pipe([(-.55,.05,.3),(-.86,.02,.4),(-1.02,.0,.34)],[.14,.11,.10]); pipe([(.55,.05,.35),(.82,.02,.52),(1.0,-.02,.5)],[.14,.11,.095])
    upd(); T=bvh(h)
    # silver roots gripping the stone
    for P in([(-.34,.62),(-.44,.3),(-.3,-.05),(-.36,-.32)],[(-.44,.3),(-.62,.1),(-.6,-.15)],[(.3,.66),(.42,.36),(.34,.05),(.46,-.22),(.36,-.5)],[(.34,.05),(.12,-.12),(.1,-.4)],[(.42,.36),(.62,.2),(.62,.0)]): q=drape(T,P,.01); tube(q,[max(.008,.042*(1-i/len(q))) for i in range(len(q))],mo,10)
    # bound by one thread, tied by somebody who meant it
    for n,z in(((.35,.1,1),-.12),((-.42,.05,1),-.02),((.1,.0,1),-.38),((1,.05,.35),.0)): thread(girdle(T,(.0,-.02,z),n,.025),L['red'],.026)
    p=onf(T,.04,-.06,.05); ball(p,.05,L['red'],s=(1.2,1,.9),seg=14)
    for k in(-1,1): thread([p,p+V3((k*.2,-.09,.18)),p+V3((k*.38,-.06,.05)),p+V3((k*.2,-.09,-.06)),p],L['red'],.03); thread([p,p+V3((k*.09,-.08,-.24)),p+V3((k*.22,-.05,-.44)),p+V3((k*.16,-.05,-.66))],L['red'],.027)
    crust(L,T,[(-.52,.42,'s',.12),(.42,-.38,'b',.11),(.10,-.82,'s',.08)]); return (.1,.0,.3)
ALL={f'k{i}':globals()[f'k{i}'] for i in range(9)}
OPT={f'k{i}':dict(bloom=.3,sat=1.12,k=.88,rimk=1.05) for i in range(9)}

OPT['k2']=dict(OPT['k2'],k=1.2,rimk=1.2)
