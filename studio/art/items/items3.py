from lib import *
def dup(o,mirror=True):
    q=o.copy(); q.data=o.data.copy(); bpy.context.collection.objects.link(q)
    from mathutils import Matrix
    if mirror: q.data.transform(Matrix.Scale(-1,4,(1,0,0))); q.data.flip_normals()
    return q
def helm():
    L=start()
    h=shell([(-.95,.6,.62,.0),(-.7,.6,.68,0),(-.3,.64,.76,0),(.1,.66,.78,0),(.45,.6,.7,.02),(.72,.4,.48,.04),(.86,.1,.12,.05)],L['iron'],th=.05,seg=96)
    # brow and cheek shape: a pinched beak at the front
    for v in h.data.vertices:
        if v.co.y<0: k=max(0,1-abs(v.co.x)/.34); v.co.y-=.16*k**1.5*(1 if v.co.z<.55 else max(0,1-(v.co.z-.55)/.35)); v.co.z-=.14*k*(v.co.z<-.6)
    for k in(-1,1):
        cutr=plate([(k*.09,.1),(k*.5,.22),(k*.52,.06),(k*.3,-.08),(k*.11,-.06)],None,.7,.01,smooth=4,p=(0,-.95,0)); cut(h,cutr)
        for i in range(3): cut(h,plate([(k*.14,-.36-i*.16),(k*.4,-.3-i*.16),(k*.4,-.35-i*.16),(k*.14,-.42-i*.16)],None,.7,.004,p=(0,-.95,0)))
    h.data.materials.clear(); h.data.materials.append(L['iron']); sharp(h,35)
    ball((0,.03,-.05),.62,L['void'],s=(.92,.98,1.35)); 
    for k in(-1,1): ball((k*.27,-.6,.055),.05,lum('#39e6da',3),s=(1.5,.6,.8),seg=16); light((k*.27,-.95,.06),.5,'#3fe6d6',.02)
    # gold brow, nose guard and rim
    fy=lambda x:-.80-.16*max(0,1-abs(x)/.34)**1.5+.55*x*x
    tube([(-.62,-.22,.2),(-.5,fy(-.5)+.0,.3),(-.25,fy(-.25)-.02,.23),(0,fy(0)-.03,.12),(.25,fy(.25)-.02,.23),(.5,fy(.5),.3),(.62,-.22,.2)],[.03,.05,.055,.07,.055,.05,.03],L['gold']); tube([(0,-.99,.14),(0,-1.0,-.15),(0,-.98,-.36)],[.07,.05,.02],L['gold'])
    tube([(0,-.98,.12),(0,-.96,.42),(0,-.7,.74),(0,-.2,.92),(0,.3,.86)],[.05,.05,.05,.05,.03],L['gold'])
    for a in np.linspace(-pi*.98,-pi*.02,9):
        if abs(math.cos(a))>.2: rivet((math.cos(a)*.66,math.sin(a)*.72-.02,-.86),.04,L['bronze'],(math.cos(a),math.sin(a),0))
    # broken fin crest, spined like a sailfish
    fin=[(-.85,.0),(-.75,.62),(-.5,.42),(-.32,.86),(-.1,.55),(.12,.88),(.32,.5),(.55,.68),(.7,.25),(.95,.1),(.7,-.15),(-.6,-.2)]
    f=plate(fin,M('fin','#c02a1c','#5a1010',0,.95,'#e8604a',.4,bump=.6,scale=7,spec=.05),.035,.03); xf(f,(0,.05,.82),(0,0,pi/2)); 
    for x,z in((-.75,.62),(-.32,.86),(.12,.88),(.55,.68)): tube([(.0,x*.75+.05,.8),(0,x+.05,.82+z)],[.045,.015],L['bone'],8)
    # side horns, one broken
    tube([(.62,.05,.3),(.9,.0,.38),(1.08,-.08,.66),(1.02,-.15,.98)],[.15,.13,.08,.012],L['bone']); tube([(-.62,.05,.3),(-.86,.0,.36),(-.98,-.04,.5)],[.15,.13,.1],L['bone']); 
    for k in(-1,1): torus((k*.66,.05,.31),.15,.04,L['gold'],(0,pi/2,0)); 
    barnacles((-.56,-.42,-.4),.18,10,L['barn'],(-1,-.8,0),.065,4); barnacles((.42,-.52,.5),.12,6,L['barn'],(.6,-.8,.5),.05,2); salt((.5,-.5,-.72),.12,8,L['salt'],.035,1); weed([(-.92,-.1,.42),(-.98,-.25,.1),(-.86,-.3,-.25),(-1.0,-.28,-.6)],.09,L['kelp'],2)
    return (.1,.0,.42)
def hood():
    L=start(); c=M('hc','#5d9aa0','#2a5058',0,.75,'#c4ece6',.7,cav='#061215',kind='cloth',bump=.7,scale=6); lin=M('hl','#8c3a34','#3a1518',0,.8,'#e08a78',.6,kind='cloth',bump=.5,scale=7)
    def warp(P,a,t):
        th=(a+pi/2)%(2*pi); fr=min(th,2*pi-th); fold=.022*math.sin(a*9+t*5)*(t**.4)+.03*math.sin(P.z*9+a*3)*(1-t); d=Vector((P.x,P.y-.1,0)); d=d.normalized() if d.length>1e-3 else Vector((0,0,0)); q=P+d*fold; q.y-=.12*max(0,1-fr/1.2)*math.sin(min(1,(1-t)*1.4)*pi) ; return q
    prof=[(1.12,.05,.06,.42),(1.04,.24,.3,.25),(.86,.42,.5,.1),(.5,.56,.64,.04),(.05,.58,.62,.02),(-.35,.52,.52,.04),(-.6,.62,.56,.02)]
    s=shell(prof,c,arc=(-pi/2+.72,1.5*pi-.72),seg=110,th=.05,warp=warp,ang=80)
    ball((0,.06,.25),.56,L['void'],s=(.93,.9,1.35))
    # thick rolled brim that frames the face
    brim=[]; 
    for k in(-1,1):
        P=[]
        for z,rx,ry,cy in prof[1:]: a=-pi/2+k*.72; P.append(warp(Vector((math.cos(a)*rx,cy+math.sin(a)*ry,z)),a,.5)+Vector((0,-.03,0)))
        tube(P,[.05,.075,.08,.085,.085,.08],lin); P2=[p+Vector((k*.075,-.0,.0)) for p in P]; tube(P2,.02,L['gold'],8)
    for k in(-1,1): ball((k*.17,-.5,.2),.05,lum('#39e6da',3),s=(1.3,.6,.65),seg=16); 
    light((0,-.8,.2),.7,'#3fe6d6',.02)
    # shoulder mantle with torn hem and a tooth clasp
    m=cloth([(-.42,.5),(-.56,.72),(-.8,1.0),(-1.12,1.12)],c,10,.06,.38,4,sy=.72); m.modifiers[0].thickness=.04; m2=cloth([(-.4,.52),(-.52,.68),(-.7,.86)],lin,12,.05,.3,7,sy=.76); m2.modifiers[0].thickness=.035
    lathe([(.16,0),(.17,.04),(.1,.08),(0,.09)],L['gold'],10,(0,-.6,-.5),(pi/2+.3,0,0)); ball((0,-.7,-.48),.075,gemmat('#ffe0d6','#ff6b57','#7a1420',g=2),s=(1,.7,1),seg=12)
    for k in(-1,1): chain([(k*.12,-.62,-.5),(k*.35,-.62,-.6),(k*.52,-.48,-.5)],.1,L['gold'],.018); tube([(k*.1,-.64,-.56),(k*.14,-.7,-.72),(k*.08,-.72,-.9)],[.04,.035,.006],L['bone'],8)
    barnacles((-.72,-.42,-.72),.16,8,L['barn'],(-.6,-.8,.6),.055,3); salt((.6,-.5,-.75),.15,9,L['salt'],.032,2)
    return (.1,.0,.4)
def crown():
    L=start(); R0=.78
    lathe([(R0-.05,-.42),(R0+.0,-.44),(R0+.05,-.4),(R0+.03,-.3),(R0+.03,-.1),(R0+.06,-.04),(R0+.02,.02),(R0-.05,0)],L['gold'],96,ang=30)
    for i in range(40): a=2*pi*i/40; ball((math.cos(a)*(R0+.045),math.sin(a)*(R0+.045),-.40),.035,L['gold'],seg=10)
    n=9
    for i in range(n):
        a=2*pi*i/n-pi/2; c,s=math.cos(a),math.sin(a); big=i in(0,); f=lambda r,t,z:((R0+r)*math.cos(a+t),(R0+r)*math.sin(a+t),z); h=.95 if big else (.72 if i%2==0 else .5)
        if i%2==0 or i==0:
            tube([f(.0,0,-.05),f(.05,.0,.2),f(.04,.04,.45*h+.05),f(.12,-.02,h)],[.1,.085,.06,.012],L['coral']); tube([f(.04,.02,.25*h),f(.06,.14,.5*h),f(.1,.17,.8*h)],[.055,.04,.01],L['coral']); tube([f(.04,.0,.15*h),f(.06,-.13,.38*h),f(.08,-.17,.62*h)],[.055,.04,.01],L['coral'])
        else: tube([f(.0,0,-.05),f(.06,0,.2),f(.05,0,h)],[.09,.06,.015],L['gold']); ball(f(.05,0,h+.05),.075,L['pearl'],seg=24)
        if big: q=gemcut('pear',gemmat('#e4ffff','#35d0c8','#063a4a',g=1.8),.17,.12,.55,8,rand=.5); xf(q,f(.07,0,-.19),(0,0,a+pi/2)); torus(f(.05,0,-.19),.16,.03,L['gold'],(pi/2,0,a+pi/2),(1,1,1.2))
        else: ball(f(.035,0,-.2),.075,L['pearl'] if i%2 else gemmat('#ffe0d6','#ff6b57','#7a1420',g=1.5),s=(1,1,1.2),seg=12 if i%2==0 else 24); torus(f(.03,0,-.2),.085,.02,L['gold'],(pi/2,0,a+pi/2),(1,1,1.2))
    salt((-.45,-.7,-.02),.16,14,L['salt'],.045,2,(-.3,-.6,1)); salt((.62,-.55,-.02),.12,9,L['salt'],.04,4,(.3,-.6,1)); barnacles((.3,-.82,-.28),.1,5,L['barn'],(.3,-1,0),.05,3)
    weed([(-.62,-.55,.0),(-.74,-.62,-.25),(-.62,-.62,-.5),(-.72,-.6,-.75)],.07,L['kelp'],3)
    return (.36,.04,.18)
def torso(L,m,wide=1,v=.03):
    return skin([ball((0,.02,.4),.62,s=(1.08*wide,.72,.85)),ball((0,.04,-.15),.52,s=(1.0,.7,.9)),ball((0,.04,-.55),.52,s=(1.05,.74,.7)),tube([(-.62*wide,.05,.62),(0,.1,.78),(.62*wide,.05,.62)],[.2,.24,.2])],m,v,8)
def plate_():
    L=start(); body=torso(L,L['steel'],1.05,.025)
    for v in body.data.vertices:
        x,z=v.co.x,v.co.z
        if v.co.y<0: v.co.y-=.10*math.exp(-(x/.12)**2)*max(0,1-abs(z-.1)/.8)+.05*math.exp(-((abs(x)-.32)**2+(z-.42)**2)/.05)
    sharp(body,60); fy=lambda x,z:min([v.co.y for v in body.data.vertices if abs(v.co.x-x)<.05 and abs(v.co.z-z)<.05] or [-.3])
    # gold rib lines sweeping to a centre medallion
    for k in(-1,1):
        for z0,z1,x1 in((.02,.12,.5),(-.14,-.08,.46),(-.3,-.28,.46)): tube([(x,fy(x,z)-.012,z) for x,z in [(k*(.03+(x1-.03)*t),z0+(z1-z0)*t*t+.0) for t in np.linspace(0,1,6)]],[.03,.03,.028,.026,.022,.012],L['gold'],8)
        tube([(x,fy(x,z)-.015,z) for x,z in((k*.05,.86-.1),(k*.2,.62),(k*.34,.52),(k*.52,.5))],[.035,.035,.035,.03],L['gold'],8)
    cy=fy(0,.36); lathe([(.24,0),(.25,.03),(.2,.06),(.17,.04),(.0,.05)],L['gold'],40,(0,cy+.03,.36),(pi/2,0,0)); ball((0,cy-.02,.36),.125,gemmat('#e4ffff','#35d0c8','#063a4a',g=2.2),s=(1,.6,1),seg=14); light((0,cy-.35,.36),.8,'#3fe0d0')
    for i in range(8): a=2*pi*i/8+pi/8; tube([(math.cos(a)*.2,cy-.01,.36+math.sin(a)*.2),(math.cos(a)*.27,cy+.0,.36+math.sin(a)*.27),(math.cos(a+.35)*.34,cy+.04,.36+math.sin(a+.35)*.34)],[.035,.03,.008],L['gold'],8)
    # gorget round a dark neck
    lathe([(.36,0),(.33,.1),(.3,.24),(.35,.3),(.31,.31),(.26,.2)],L['iron'],64,(0,.07,.74),(.12,0,0),(1.05,.85,1)); torus((0,.05,1.04),.345,.028,L['gold'],(.12,0,0),(1.05,.85,1)); ball((0,.07,.95),.29,L['void'],s=(1.05,.85,.35))
    # stacked pauldrons
    for k in(-1,1):
        for i in range(4):
            o=shell([(.36,.02,.02,0),(.33,.16,.18,0),(.2,.33,.36,0),(.02,.42,.44,0),(-.06,.43,.45,0)],L['steel'] if i else L['iron'],th=.035,seg=56); xf(o,(k*(.74+.045*i),.03,.62-.15*i),(0,k*(.42+.12*i),0),(1-.06*i,1-.05*i,.9)); t=torus((0,0,-.05),.445,.024,L['gold'],(0,0,0),(1,1.04,1),56); xf(t,(k*(.74+.045*i),.03,.62-.15*i),(0,k*(.42+.12*i),0),(1-.06*i,1-.05*i,.9))
        tube([(k*.78,.0,.92),(k*.92,-.02,1.1),(k*1.12,-.02,1.2)],[.09,.06,.008],L['bone']); tube([(k*.62,.0,.98),(k*.68,-.02,1.14),(k*.8,-.02,1.28)],[.075,.05,.008],L['bone'])
    # belt and tassets
    b=lathe([(.55,-.08),(.58,-.08),(.59,0),(.58,.08),(.55,.08)],L['leather'],64,(0,.04,-.62),s=(1.02,.74,1)); lathe([(.14,0),(.15,.04),(.1,.07),(0,.08)],L['gold'],8,(0,-.38,-.62),(pi/2,0,0))
    for i in range(5): x=-.52+i*.26; p=plate([(-.15,.2),(.15,.2),(.17,-.18),(.0,-.36),(-.17,-.18)],L['steel'],.05,.04); xf(p,(x,-.4+.5*x*x,-.88),(-.12,0,x*1.1)); q=plate([(-.15,.2),(.15,.2),(.17,-.18),(.0,-.36),(-.17,-.18)],L['gold'],.058,.012,holes=[[(-.12,.17),(.12,.17),(.135,-.165),(0,-.31),(-.135,-.165)]]); xf(q,(x,-.4+.5*x*x,-.88),(-.12,0,x*1.1))
    barnacles((-.36,fy(-.36,.42),.62),.17,10,L['barn'],(-.2,-1,.4),.062,3); barnacles((.95,-.33,.35),.13,7,L['barn'],(.5,-1,.1),.055,2); weed([(.62,-.38,.75),(.7,-.46,.4),(.56,-.5,.05),(.68,-.48,-.3)],.08,L['kelp'],2); salt((.34,fy(.34,-.4),-.42),.13,10,L['salt'],.035,2)
    return (.08,0,.32)
def leather():
    L=start(); le=L['leather']; body=torso(L,le,.95,.025)
    for v in body.data.vertices: v.co.x*=1+.10*max(0,-v.co.z-.35)
    body2=None; fy=lambda x,z:min([v.co.y for v in body.data.vertices if abs(v.co.x-x)<.05 and abs(v.co.z-z)<.05] or [-.3])
    # overlapping hide panels: lapels, skirt flaps, all with stitching
    def panel(pol,m,t=.03,off=.02,stitch=True):
        o=plate(pol,m,t,.02,flat=.02); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces)
        for _ in range(3): bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.1],cuts=1); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3])
        bm.to_mesh(o.data); bm.free()
        for v in o.data.vertices: v.co.y+=fy(max(-.6,min(.6,v.co.x)),max(-.85,min(.7,v.co.z)))-off
        sharp(o,50)
        if stitch:
            P=[Vector(p) for p in pol]; c=sum(P,Vector((0,0)))/len(P)
            for a,b in zip(P,P[1:]+P[:1]):
                n=int((b-a).length/.085)
                for i in range(n):
                    q=a.lerp(b,(i+.5)/n); q=q+(c-q).normalized()*.05; d=(b-a).normalized()*.024; y=fy(max(-.6,min(.6,q.x)),max(-.85,min(.7,q.y)))-off-t-.012; tube([(q.x-d.x,y,q.y-d.y),(q.x+d.x,y,q.y+d.y)],.011,L['rope'],6)
        return o
    panel([(.12,.72),(.5,.6),(.52,.1),(.44,-.4),(-.12,-.42),(-.08,.2)],L['dleather']); panel([(-.5,.6),(-.14,.72),(-.02,.42),(-.12,.05),(-.18,-.4),(-.46,-.4),(-.52,.1)],le,off=.03)
    for i in range(5): x=-.5+i*.25; o=plate([(-.17,.25),(.17,.25),(.19,-.2),(.06,-.34+.08*(i%2)),(-.17,-.24)],le if i%2 else L['dleather'],.045,.025); xf(o,(x*1.05,-.4+.45*x*x,-.86),(-.14,.04*(i-2),x*1.1))
    # wide belt, diagonal bandolier with vials, buckles
    lathe([(.53,-.09),(.57,-.09),(.58,0),(.57,.09),(.53,.09)],L['dleather'],64,(0,.04,-.55),s=(1.03,.76,1)); 
    def buckle(x,z,w,h,rot=0,y=None): o=plate([(-w,-h),(w,-h),(w,h),(-w,h)],L['gold'],.045,.03,flat=.01,holes=[[(-w*.55,-h*.5),(w*.55,-h*.5),(w*.55,h*.5),(-w*.55,h*.5)]]); xf(o,(x,(fy(x,z) if y is None else y)-.09,z),(0,rot,0)); q=tube([(-w*.8,0,0),(w*.75,-.03,0)],.018,L['gold'],8); xf(q,(x,(fy(x,z) if y is None else y)-.12,z),(0,rot,0))
    buckle(.02,-.55,.16,.13,y=-.35)
    st=[(-.52,.56),(-.25,.25),(.05,-.05),(.36,-.38)]
    S=[(x,fy(x,z)-.075,z) for x,z in [( -.52+.9*t,.58-.98*t) for t in np.linspace(0,1,9)]]; o=tube(S,.075,L['dleather'],12); [setattr(v,'co',Vector((v.co.x,v.co.y,v.co.z))) for v in o.data.vertices]
    for i in range(1,7,2):
        p=Vector(S[i]); lathe([(.055,-.13),(.06,-.1),(.06,.06),(.035,.1),(.035,.14)],lum(['#8eea3a','#35e0cf','#ff6b57'][i//2],1.3),16,p+Vector((0,-.08,0)),(0,.5,0)); lathe([(.045,.12),(.05,.13),(.045,.2)],L['wood'],12,p+Vector((0,-.08,0)),(0,.5,0)); torus(p+Vector((0,-.08,0)),.066,.018,L['gold'],(0,.5,0))
    buckle(.34,-.34,.09,.1,.8)
    # collar of ragged sailcloth, dark neck, layered shoulder caps
    ball((0,.07,.92),.3,L['void'],s=(1.05,.85,.35)); cl=M('sail','#cdbf9c','#7a6b50',0,.8,'#fff3d8',.6,kind='cloth',bump=.7,scale=6)
    for i,(z,r) in enumerate(((.8,.4),(.88,.36),(.95,.34))): tube([(math.cos(a)*r*1.05,.07+math.sin(a)*r*.86,z+.05*math.sin(a*2+i)-.05*(math.sin(a)<-.5)) for a in np.linspace(0,2*pi,14)],[.085-.01*i]*14,cl)
    for k in(-1,1):
        for i in range(3): o=shell([(.32,.02,.02,0),(.29,.16,.18,0),(.15,.31,.34,0),(-.05,.36,.4,0)],le if i%2 else L['dleather'],th=.04,seg=48); xf(o,(k*(.66+.05*i),.03,.6-.16*i),(0,k*(.5+.14*i),0),(1-.07*i,1-.06*i,.9)); [rivet((k*(.66+.05*i)+k*(.36*math.cos(b)*.8),.03+.38*math.sin(b),.52-.16*i-.2*math.cos(b)*1),.03,L['bronze'],(k*math.cos(b),math.sin(b),.2)) for b in(-1.2,-.7)]
    barnacles((.4,fy(.4,.45)-.04,.5),.13,7,L['barn'],(.2,-1,.3),.055,3); salt((-.35,-.45,-.78),.14,9,L['salt'],.034,2)
    return (.08,0,-.3)
def robe():
    L=start(); c=M('rc','#2d8088','#0f3640',0,.7,'#a8e6de',.6,cav='#041014',kind='cloth',bump=.6,scale=6); c2=M('rc2','#c9544a','#5a1c22',0,.7,'#ffb8a4',.7,kind='cloth',bump=.6,scale=6)
    torso(L,c,.88); o=cloth([(-.1,.47),(-.45,.55),(-.9,.78),(-1.4,.98)],c,9,.075,.16,3,sy=.72); o.modifiers[0].thickness=.04
    # flared sleeves hanging open
    for k in(-1,1):
        tube([(k*.5,.05,.66),(k*.72,.0,.45),(k*.86,-.08,.15)],[.21,.2,.2],c)
        s=cloth([(.25,.19),(.0,.24),(-.35,.36),(-.62,.46)],c,7,.04,.2,5+k,sy=.7,seg=90,rows=30); s.modifiers[0].thickness=.035; xf(s,(k*.88,-.1,.08),(-.15,-k*.28,0)); q=cloth([(-.02,.22),(-.3,.33),(-.55,.42)],c2,7,.04,.1,5+k,sy=.7,seg=90,rows=20); xf(q,(k*.88,-.1,.1),(-.15,-k*.28,0)); 
        t=torus((0,0,-.02),.25,.04,L['gold'],(0,0,0),(1,.74,1)); xf(t,(k*.88,-.1,.08),(-.15,-k*.28,0))
    # long stole with glowing tide runes
    rn=lum('#5ff0dc',2)
    for k in(-1,1):
        Z=[.75,.45,.1,-.3,-.7,-1.1]; Y=[-.36,-.5,-.47,-.44,-.56,-.72]; X=[.24,.2,.15,.16,.2,.25]; V=[];F=[]; q=spl([(k*x,y-.04,z) for x,y,z in zip(X,Y,Z)],8)
        for p in q: V+=[p+Vector((-.1,.01,0)),p+Vector((0,-.02,0)),p+Vector((.1,.01,0))]
        for i in range(len(q)-1): F+=[(i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)]
        s=obj(V,F,c2,60); m=s.modifiers.new('s','SOLIDIFY'); m.thickness=.03
        for e in(-.105,.105): tube([p+Vector((e,-.0,0)) for p in q[::4]],.017,L['gold'],8)
        for i in range(5): p=q[5+i*7]+Vector((0,-.045,0)); [torus(p,.045,.012,rn,(pi/2,0,0),seg=20)] if i%2 else [tube([p+Vector((-.04,0,-.04)),p+Vector((0,-.0,.05)),p+Vector((.04,0,-.04))],.013,rn,6)]
        chain([(k*.05,-.52,-.3),(k*.1,-.56,-.5),(k*.04,-.6,-.75)],.1,L['gold'],.018)
    # scallop collar behind the neck
    ball((0,.05,.86),.27,L['void'],s=(1.05,.85,.4))
    for i in range(11): a=pi*(-.08+1.16*i/10); x,z=math.cos(a),math.sin(a); tube([(x*.22,.1,.8+z*.1),(x*.45,.16,.9+z*.28),(x*.62,.12,.96+z*.42)],[.05,.075,.05],L['bone'],10); ball((x*.64,.1,.98+z*.44),.045,L['pearl'],seg=14)
    lathe([(.5,-.1),(.53,-.09),(.53,.09),(.5,.1)],c2,64,(0,.03,-.2),s=(1.0,.78,1)); lathe([(.17,0),(.18,.04),(.12,.08),(0,.09)],L['gold'],12,(0,-.4,-.2),(pi/2,0,0)); ball((0,-.5,-.2),.085,L['pearl'],seg=24); ball((0,-.56,.56),.1,gemmat('#e4ffff','#35d0c8','#063a4a',g=2),s=(1,.5,1.3),seg=12); torus((0,-.55,.56),.12,.026,L['gold'],(pi/2,0,0),(1,1,1.3)); light((0,-.9,.5),.8,'#3fe0d0')
    barnacles((-.6,-.55,-1.15),.2,10,L['barn'],(-.4,-1,.2),.065,3); weed([(.5,-.45,-.75),(.62,-.62,-1.0),(.5,-.72,-1.3)],.09,L['kelp'],2); salt((.3,-.72,-1.25),.2,12,L['salt'],.04,2)
    return (.1,0,.24)
ALL=dict(helm=helm,hood=hood,crown=crown,plate=plate_,leather=leather,robe=robe)
