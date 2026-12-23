from h import *
from a1 import crescent
from a2 import arrow
ICE=lambda g=1.3:gemmat('#f2ffff','#6fcfee','#1a5f96',g=g)
def u35(): # Hold Still: an hourglass frozen mid-fall
    L=start(); ic=ICE(); sv=M('sv','#dbe6ea','#8fa4ae',1,.25,'#ffffff',1,bump=.12,scale=4); sand=M('sand','#ffe2a0','#d8a850',0,.7,'#fff6d8',.5,bump=.5,scale=14,emit='#ffa62a',estr=.7)
    s=tube([(0,0,-1.5),(.04,0,-1.0),(-.02,0,-.35)],[.1,.1,.12],tint(L['drift'],'#e8f8ff',-1.0,-.3,.5)); wrap([(0,0,-1.3),(.035,0,-.85)],[.11,.11],L['leather'],8,.035); lathe([(.02,-.2),(.11,-.04),(.12,.08),(.09,.12)],sv,24,(0,0,-1.48))
    for z in(-.22,1.32): lathe([(.0,-.07),(.5,-.07),(.55,-.03),(.55,.03),(.5,.07),(.0,.07)],sv,48,(0,0,z)); torus((0,0,z),.555,.03,L['gold'])
    for i in range(3): a=2*pi*i/3+pi/2+.35; x,y=math.cos(a)*.47,math.sin(a)*.47; tube([(x,y,-.2),(x*1.05,y*1.05,.2),(x*.92,y*.92,.55),(x*1.05,y*1.05,.9),(x,y,1.3)],[.045,.06,.04,.06,.045],L['gold'],10)
    gp=[(.36,-.14),(.42,.04),(.36,.28),(.15,.47),(.075,.55),(.15,.63),(.36,.82),(.42,1.06),(.36,1.24)]; q=[(p.x,p.y) for p in spl([Vector((a,b,0)) for a,b in gp],6)]; g=lathe(q,glass('#5fc4f0',.05),48)
    lathe([(0,1.0),(.36,1.02),(.35,.86),(.15,.66),(.05,.56),(0,.56)],sand,40); lathe([(.37,-.13),(.36,-.02),(.2,.06),(0,.2)],sand,40); 
    for z in(.5,.42,.35,.27): ball((.012*(1 if z>.4 else -1),0,z),.022,sand,seg=10)
    rn=random.Random(4)
    for k in range(9): a=-pi/2+(k-4)*.42; z=1.36 if k%2 else -.2; crystal((math.cos(a)*.46,math.sin(a)*.46,z+(.0 if k%2 else 0)),(math.cos(a)*.9,-.35,(1.0 if k%2 else -.7)),rn.uniform(.35,.6),.085,ic,k)
    for x,l,d in((-.5,.75,(-.7,-.2,.75)),(-.38,.5,(-1,-.3,.2)),(.5,.62,(.8,-.2,.6)),(.42,.45,(1,-.3,-.1))): crystal((x*.8,-.3,1.3 if l>.55 else -.15),d,l,.12,ic,int(l*50))
    for i in range(8): a=pi+pi*i/7; crystal((math.cos(a)*.5,math.sin(a)*.5,-.24),(0,0,-1),.22+.2*(i*3%4)/3,.045,ic,i+20)
    crystal((.1,-.36,.02),(.25,-.6,.7),.55,.12,ic,5); crystal((-.12,-.38,.02),(-.35,-.6,.6),.42,.1,ic,6)
    light((0,-.8,.6),4,'#7fdcff',.1); return (.08,.34,-.2)
def bell(L,m,s,p,rot,clap=None):
    o=[lathe([(0,1.0),(.16,.98),(.3,.88),(.36,.7),(.4,.4),(.5,.14),(.66,-.02),(.68,-.08),(.6,-.09),(.46,.1),(.35,.4),(.3,.68),(.0,.8)],m,56),torus((0,0,.17),.51,.025,m),torus((0,0,.62),.385,.02,m),torus((0,0,1.08),.11,.045,m,(pi/2,0,0))]
    if clap: o+=[tube([(0,0,.7),(0,0,.1)],.04,L['iron']),ball((0,0,-.05),.17,clap,seg=24)]
    return xf(o,p,rot,s)
def u36(): # The Third Bell
    L=start(); br=M('brb','#d99a48','#7a4a20',1,.3,'#ffe4a8',1,grime='#3aa28c',gamt=.5,bump=.25,scale=4); old=M('old','#6f8f84','#3a4c48',.7,.6,'#b8d6c4',.8,grime='#2f7a68',gamt=.8,bump=.6); G=lum('#ffc83a',2.8,'#fff3c0')
    h=tube([(.02,0,-1.5),(.06,0,-.7),(0,0,.1),(.0,0,1.25)],[.1,.085,.09,.1],L['wood']); rough(h,.03,5); wrap([(.02,0,-1.35),(.055,0,-.75)],[.1,.09],L['leather'],9,.034); lathe([(.04,-.1),(.14,-.05),(.14,.05),(.1,.1)],L['bronze'],24,(.02,0,-1.52))
    # the blade is a slice of the bell's own lip
    plate([(-.05,1.02),(-.36,1.05),(-.72,1.32),(-1.02,1.42),(-1.2,1.0),(-1.22,.55),(-1.05,.1),(-.8,-.12),(-.62,.12),(-.38,.36),(-.05,.44)],br,.1,.15,smooth=7); tube([(-.78,-.12,1.14),(-.9,-.11,.86),(-.92,-.11,.6),(-.8,-.12,.28)],[.012,.03,.03,.012],G)
    bell(L,br,1.12,(1.12,0,.66),(0,-pi/2-.06,0),G); 
    # the voice coming out of it
    for r,w in((.62,.045),(.86,.034)): a=np.linspace(-.62,.62,9); tube([(.95+math.cos(t)*r,-.05,.64+math.sin(t)*r*1.0) for t in a],[.004]+[w]*7+[.004],G,10)
    lathe([(.13,-.35),(.17,-.33),(.17,-.24),(.14,-.22),(.14,.22),(.17,.24),(.17,.33),(.13,.35)],L['iron'],32,(0,0,.73))
    # the first two only warned
    for x,z,l in((.3,-.55,.34),(-.32,-.42,.3)): twist([(.04,-.08,.12),(x*.7,-.12,.0),(x,-.12,z+.36)],.028,L['rope'],8); bell(L,old,l,(x,-.12,z),(0,.18*(1 if x>0 else -1),0),L['iron'])
    light((1.0,-.5,.7),5,'#ffc84a',.08); barnacles((-.35,-.13,.55),.13,8,L['barn'],size=.05,seed=3); return (.1,.42,-.2)
def u37(): # Lone Oar
    L=start(); wd=M('oar','#b98a58','#6a4526',0,.5,'#f0d0a0',1,cav='#1c1008',kind='wood',bump=.6,scale=4,wet=.3); C=lum('#39e6d6',2.8,'#e8fffb'); rd=M('rd','#d8523e','#8a2820',0,.6,'#f6c8a0',1.2,cav='#200a08',kind='wood',bump=.5,scale=4,grime='#a07850',gamt=.45)
    s=tube([(0,0,-2.35),(.02,0,-1.1),(-.02,0,.1)],[.105,.1,.12],wd); rough(s,.03,4)
    bl=[(-.1,-.1),(.1,-.1),(.2,.12),(.42,.42),(.47,.9),(.45,1.35),(.33,1.62),(.12,1.8),(-.14,1.78),(-.36,1.58),(-.46,1.3),(-.48,.9),(-.42,.42),(-.2,.12)]
    o=sub(plate(bl,wd,.085,.07,smooth=5,flat=.03),2,.12); 
    plate([(.455,.98),(.45,1.25),(-.465,1.25),(-.475,.98)],rd,.1,.02,flat=.05); plate([(.45,1.36),(.345,1.62),(.125,1.815),(-.145,1.795),(-.375,1.59),(-.46,1.36)],L['bronze'],.105,.02,flat=.05); [rivet((x,-.11,1.43),.035,L['gold']) for x in(-.34,-.12,.12,.33)]
    tube([(0,-.09,-.05),(0,-.1,.3)],[.05,.01],wd)
    # it goes in circles
    tube([(math.cos(a)*r,-.095,.58+math.sin(a)*r) for a,r in((t*.42,.03+t*.0088) for t in range(35))],[.012]+[.03]*33+[.006],C); light((0,-.5,.6),4,'#3fe0d0',.1)
    wrap([(-.01,0,-.55),(-.02,0,-.12)],[.115,.12],L['rope'],9,.034); wrap([(0,0,-2.2),(.02,0,-1.7)],[.105,.105],L['leather'],8,.034); ball((0,0,-2.4),.15,wd,s=(1,1,.8))
    # its one rowlock, still hooked round it
    torus((.02,0,-.78),.19,.045,L['iron'],(.35,0,0)); tube([(.2,0,-.8),(.34,0,-.92),(.36,0,-1.15)],[.05,.05,.03],L['iron'])
    barnacles((.24,-.1,.36),.15,10,L['barn'],size=.055,seed=3); weed([(-.1,-.12,.0),(-.28,-.15,-.2),(-.14,-.13,-.45),(-.3,-.13,-.75)],.08,L['kelp'],2); return (.06,.62,-.38)
def u38(): # The Splintered King
    L=start(); eb=M('eb','#6e4632','#2c1a14',0,.32,'#f0bc88',1.2,cav='#0c0706',kind='wood',bump=.35,scale=4,wet=.7); raw=M('raw','#f0cf96','#b88a50',0,.7,'#fff0cc',.8,cav='#5a3a1c',kind='wood',bump=.9,scale=6); G=lum('#ff9d14',2.4,'#ffe28a')
    P=[(0,-.25),(.5,-.24),(.54,-.14),(.46,-.04),(.42,.04),(.38,.14),(.29,.36),(.27,.6),(.3,.74),(.45,.79),(.46,.88),(.33,.94),(.36,1.08),(.47,1.28),(.49,1.36),(.4,1.42),(.28,1.5),(.22,1.6),(.1,1.68),(0,1.69)]
    rn=random.Random(2); jag=[rn.uniform(-.05,.05) for _ in range(40)]
    for s in(-1,1):
        o=lathe(P,eb,56); bm=bmesh.new(); bm.from_mesh(o.data)
        r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=(-s,0,0),clear_outer=True); ed=[e for e in r['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]; f=bmesh.ops.holes_fill(bm,edges=ed)['faces']; o.data.materials.append(raw)
        for q in f: q.material_index=1; q.smooth=False
        bm.to_mesh(o.data); bm.free(); A=[o]
        for i in range(11): z=-.05+i*.15; w=.12; A.append(plate([(0,z-.1),(0,z+.05),(-s*rn.uniform(.08,.2),z+rn.uniform(.08,.26))],raw,rn.uniform(.04,.08),.02,p=(0,rn.uniform(-.22,-.05),0)))
        xf(A,(s*.04,0,-.1),(0,s*.14,0))
        for z,rr in((.83,.37),(-.12,.53)): pass
    c=sub(plate([(-.03,-.1),(.05,-.1),(.1,.3),(.16,.8),(.2,1.3),(.1,1.2),(.05,1.42),(-.04,1.24),(-.16,1.4),(-.13,.8),(-.08,.35)],G,.05,.02),1,.1); light((0,-.55,1.0),5,'#ffbf4a',.08)
    # the crown's cross, knocked loose but still his
    A=[plate([(-.07,0),(.07,0),(.055,.2),(.24,.18),(.24,.34),(.055,.32),(.07,.52),(-.07,.52),(-.055,.32),(-.24,.34),(-.24,.18),(-.055,.2)],L['gold'],.07,.04)]; xf(A,(-.32,0,1.52),(0,-.42,0))
    # iron strap that has not held
    t=torus((0,0,-.12),.55,.05,L['iron'],(0,0,0),(1.06,1,1.6)); 
    tube([(0,0,-.3),(.02,0,-.9),(0,0,-1.5)],[.12,.09,.1],eb); wrap([(.01,0,-.7),(.0,0,-1.3)],[.1,.1],L['dleather'],9,.032); lathe([(.1,-.08),(.24,-.03),(.26,.06),(.12,.14)],L['gold'],32,(0,0,-.42)); lathe([(.0,-.2),(.12,-.12),(.16,0),(.1,.1)],L['gold'],32,(0,0,-1.5))
    for i in range(7): d=Vector((rn.uniform(-1,1),-.4,rn.uniform(-.2,.9))).normalized(); p=Vector((0,-.05,.8))+d*rn.uniform(.55,.8); o=plate([(0,-.16),(.035,0),(0,.16),(-.03,.02)],raw,.03,.02); q=d.to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=p; o.data.transform(q)
    return (.1,.36,-.25)
def u39(): # Murkwater Knife
    L=start(); w=shade('murk',[(.28,'#0a0418'),(.44,'#2c0f5a'),(.54,'#7a35e0'),(.62,'#c08cff'),(.7,'#f4e6ff')],scale=2.6,dist=3,emit=.55,rough=.08); G=lum('#a45cff',2.8,'#f0e0ff'); gy=M('gy','#8e9494','#4c5252',.6,.5,'#dfe4e4',1,bump=.5,scale=5); gl=M('gl','#9a9c98','#5c5e5c',0,.6,'#d8dad4',.8,kind='leather',bump=.5)
    # a cresting wave of black water held in the shape of a blade
    o=sub(plate([(-.13,-.32),(.15,-.32),(.24,.0),(.42,.35),(.46,.75),(.3,1.15),(.02,1.42),(-.3,1.5),(-.55,1.38),(-.6,1.16),(-.46,1.04),(-.36,1.14),(-.42,1.24),(-.28,1.27),(-.12,1.08),(-.12,.8),(-.26,.45),(-.28,.0)],w,.12,.085,smooth=5),2,.09); rough(o,.045,4,3); sharp(o,60)
    tube([(.3,-.09,.1),(.43,-.05,.45),(.45,-.03,.8),(.28,-.03,1.2),(-.0,-.03,1.45),(-.32,-.03,1.53)],[.006,.025,.03,.03,.024,.006],G)
    for x,z,r in((-.62,.98,.07),(-.6,.76,.05),(-.63,.58,.032),(-.3,-.12,.05),(-.33,-.28,.03),(.52,.3,.05),(.56,.12,.032)): ball((x,-.04,z),r,w if r>.045 else G,s=(1,1,1.55),seg=20)
    for s in(-1,1): tube([(0,0,-.4),(s*.2,-.02,-.44),(s*.4,-.03,-.36),(s*.44,-.03,-.2),(s*.33,-.03,-.16),(s*.3,-.03,-.24)],[.1,.09,.075,.055,.035,.012],gy)
    tube([(0,0,-.44),(.03,0,-.8),(-.02,0,-1.2)],[.1,.11,.095],gl); wrap([(.0,0,-.5),(.03,0,-.8),(-.02,0,-1.15)],[.105,.1],gy,7,.03)
    # three drained stones and one that still has a colour
    for i,c in enumerate(('#8c8c8c','#8c8c8c','#8c8c8c')): ball((.02,-.13,-.62-i*.17),.05,gemmat('#d8d8d8','#7c8080','#2c3030',g=1),s=(1,.7,1),seg=14)
    ball((-.02,0,-1.32),.16,gemmat('#f0dcff','#9a4cf0','#25084e',g=2.2),seg=14); torus((-.02,0,-1.24),.13,.035,gy); light((-.1,-.7,.8),4,'#a868ff',.1); return (.1,.62,-.28)
def u40(): # Pallbearer
    L=start(); lq=M('lq','#4a4652','#1c1a24',.1,.2,'#c8bcd8',1,cav='#060508',kind='wood',bump=.18,scale=4,wet=1,radius=.04); G=lum('#5fe0b7',2.6,'#f0fff8')
    out=[(-.42,1.42),(.42,1.42),(.8,.72),(.44,-1.42),(-.44,-1.42),(-.8,.72)]; S=lambda k,dz=0:[(x*k+0,z*(k+(1-k)*.45)+dz) for x,z in out]
    plate(S(1.02),G,.02,.005,flat=.01,p=(0,.1,0)); plate(S(1),lq,.13,.07,flat=.05); plate(S(.93),L['bronze'],.05,.035,holes=[S(.84)],flat=.02,p=(0,-.13,0)); plate(S(.8),lq,.07,.05,flat=.03,p=(0,-.12,0))
    # window for the face, lit from inside
    torus((0,-.2,.78),.29,.05,L['gold'],(pi/2,0,0),(1,1,1.2)); plate([(math.cos(a)*.27,.78+math.sin(a)*.32) for a in np.linspace(0,2*pi,28)[:-1]],shade('win',[(0,'#eafff6'),(.3,'#5fe0b7'),(.75,'#0f6a5c'),(1,'#08302e')],'radial',4,1,.8,.1,.4,(0,0,.74),(.36,1,.42),.1),.03,.01,p=(0,-.17,0))
    sk=skull(L,(0,-.12,.77),.24,m=M('fc','#7fbfa8','#2a5c50',0,.6,None,emit='#5fe0b7',estr=.12),eye=L['void'],jaw=False); [xf(q,(0,0,0),(0,0,0),(1,1,1)) for q in sk]
    # nameplate, left blank
    plate([(-.3,.1),(.3,.1),(.34,.03),(.3,-.1),(-.3,-.1),(-.34,.03)],L['gold'],.03,.02,p=(0,-.2,.05)); [rivet((x,-.24,.05),.025,L['iron']) for x in(-.26,.26)]
    # crossed ribbon rope and four hands, one to a corner
    lathe([(.0,.0),(.09,.0),(.12,.05),(.05,.1),(0,.11)],L['gold'],24,(0,-.18,-.72),(pi/2,0,0)); 
    for a in range(4): t=a*pi/2+pi/4; plate([(math.cos(t+d)*r,-.72+math.sin(t+d)*r) for d,r in((-.35,.12),(0,.36),(.35,.12))],L['bronze'],.03,.02,p=(0,-.2,0))
    H=hand(L['iron']); 
    for x,z,r in((-.58,1.17,.75),(.58,1.17,-.75),(-.5,-1.2,2.55),(.5,-1.2,-2.55)): o=H.copy(); o.data=H.data.copy(); bpy.context.collection.objects.link(o); xf(o,(x,-.06,z),(0,-r,0),1.55)
    kill([H]); light((0,-.7,.8),3,'#5fe0b7',.06); barnacles((.5,-.2,-.62),.13,9,L['barn'],size=.055,seed=2); return (.08,.1,.28)
def u41(): # Compound Interest
    L=start(); cs=[M('co%d'%i,a,b,1,.3,e,1,bump=.2,scale=5,emit=em,estr=s) for i,(a,b,e,em,s) in enumerate((('#7a7a6a','#3c4a44','#c8d0c0',None,0),('#b98a4a','#5b3a1c','#ffdca0',None,0),('#e0a83c','#8a5418','#fff0b8',None,0),('#f0a838','#a04c14','#fff0b0','#ff5a14',.10),('#f09a30','#a83c14','#ffe08a','#ff4a10',.28)))]
    def coin(r,m,p,rot):
        o=[lathe([(0,-.09),(.92,-.09),(1,-.05),(1,.05),(.92,.09),(.84,.09),(.8,.05),(.0,.05)],m,40),lathe([(0,.0),(.36,.05),(.42,.1),(.36,.12),(.2,.1),(0,.13)],m,24)]+[tube([(math.cos(a)*.52,math.sin(a)*.52,.06),(math.cos(a)*.7,math.sin(a)*.7,.06)],.05,m,6) for a in np.linspace(0,2*pi,9)[:-1]]
        xf(o,(0,0,0),(pi/2,0,0),r); xf(o,p,rot); return o
    n=18; b=.27; pts=[]
    for i in range(n):
        t=i/(n-1); th=-2.0+4.05*pi*t*.86; r=.12*math.exp(b*th*.86+.42); pts.append((math.cos(th)*r,math.sin(th)*r,r*.42+.03,t,th))
    for i,(x,z,r,t,th) in enumerate(pts): coin(r,cs[min(4,int(t*5))],(x,-.035*i+.3,z),(.28*math.sin(i*2.1),0,.35*math.cos(i*1.7)))
    x,z,r,t,th=pts[-1]; big=coal('#ff6a14',s=9,scale=4)
    flame((x*1.0,.12-.035*n+.3,z+r*.5),r*.8,r*2.3,seed=6,n=5,lean=-.05)
    light((x-.1,-1.4,z+.2),4,'#ff8a3a',.1); return (.12,.0,.22)
def u42(): # Kindling Saint
    L=start(); T=[M('tw%d'%i,a,b,0,.65,'#f0d8a8',.9,cav='#140b06',kind='wood',bump=.8,scale=6) for i,(a,b) in enumerate((('#a5753f','#4e311b'),('#7e5632','#38210f'),('#c89c62','#6e4a26')))]; T2=[tint(t,'#120c0a',-.65,-1.1,.5) for t in T]; rn=random.Random(7)
    for i in range(34):
        a=2*pi*i/34*1.0+rn.uniform(-.08,.08); r0=.62*rn.uniform(.8,1.12); c,s=math.cos(a),math.sin(a)*.8; b=tube([(c*r0,s*r0,-1.25+rn.uniform(-.08,.12)),(c*.36,s*.36,-.6),(c*.2,s*.2,.02),(c*.3,s*.27,.34+rn.uniform(-.05,.2))],[rn.uniform(.045,.07),.06,.05,.02],T2[i%3],8)
    ball((0,0,-.4),.3,T[1],s=(1,.8,1.9)); 
    # head: a knot of wood that somebody thought looked holy
    h=skin([ball((0,-.02,.62),.25,s=(.92,.9,1.15)),tube([(0,-.24,.68),(0,-.3,.58)],[.04,.055]),tube([(-.17,-.17,.72),(0,-.24,.74),(.17,-.17,.72)],[.03,.045,.03])],None,.018,3,.02,8)
    for k in(-1,1): cut(h,ball((k*.095,-.27,.64),.055,s=(1.2,1.1,.6),seg=16))
    cut(h,ball((0,-.26,.47),.05,s=(1.3,1,.6),seg=16)); h.data.materials.clear(); h.data.materials.append(T[2]); sharp(h,50)
    for i in range(13): a=pi*(-.08+1.16*i/12); tube([(math.cos(a)*.17,.04,.62+math.sin(a)*.2),(math.cos(a)*.34,.02,.62+math.sin(a)*.34),(math.cos(a)*.5+rn.uniform(-.05,.05),0,.62+math.sin(a)*.5)],[.045,.035,.006],T[i%3],8)
    # halo of struck matches, all still burning
    torus((0,.12,.66),.62,.045,L['gold'],(pi/2,0,0)); G=lum('#ff8a2a',2.8,'#fff0b0')
    for i in range(11): a=pi*(-.14+1.28*i/10); f=lambda r:(math.cos(a)*r,.12,.66+math.sin(a)*r); tube([f(.6),f(.82)],.03,T[2],8); x,y,z=f(.86); flame((x,y-.02,z),.085,.27,firemat(z-.02,z+.27),i,3,0,.02)
    # arms: two branches raised to give
    for s in(-1,1):
        tube([(s*.2,-.1,.2),(s*.5,-.25,-.08),(s*.66,-.42,.2)],[.075,.065,.045],T[0]); [tube([(s*.66,-.42,.2),(s*(.66+d),-.46,.36),(s*(.66+d*1.7),-.44,.5)],[.03,.024,.006],T[0],8) for d in(-.08,0,.09)]
    for z,r in((-.02,.25),(-.12,.27),(-.7,.45)): torus((0,0,z),r,.04,L['rope'],(rn.uniform(-.1,.1),rn.uniform(-.1,.1),0),(1.06,.9,1))
    flame((-.28,-.55,-1.25),.24,.75,seed=3,n=4); flame((.3,-.52,-1.25),.2,.55,seed=5,n=4); flame((.02,-.6,-1.28),.16,.4,seed=8,n=3)
    light((0,-1.2,-.95),9,'#ff8a3a',.1); light((0,-.5,1.0),4,'#ff9a4a',.1); return (.12,.05,.28)
def u43(): # The Weeping Eel
    L=start(); sk=M('eel','#2f7f86','#0f3440',0,.22,'#bff4ea',.8,cav='#04161c',bump=.25,scale=6,wet=1); be=M('belly','#d8d0a0','#8a9a70',0,.3,None,bump=.2,wet=1); Y=lum('#ffe14a',2.8,'#fffbe0'); fl=[M('fa','#f3ead0','#a99768',0,.6,'#ffffff',.8,kind='cloth',bump=.6),M('fb','#e8b83c','#8a5a14',0,.6,'#fff0b8',.8,kind='cloth',bump=.6)]
    lathe([(0,-1.3),(.24,-1.29),(.3,-1.2),(.33,-.5),(.37,.4),(.41,.62),(.34,.62),(.3,.4),(0,.4)],L['dleather'],56); 
    for z,r in((-1.2,.31),(.58,.41)): torus((0,0,z),r,.045,L['bronze'])
    P=[];n=64; H=3.1
    for i in range(n+1):
        t=i/n; a=-1.1+t*H*2*pi; r=.49-.05*t+.07*t; P.append(Vector((math.cos(a)*r,math.sin(a)*r,-1.12+1.5*t)))
    # head rears off the last coil and turns to bite its own body
    e=P[-1]; P+=[Vector((.62,-.3,.62)),Vector((.72,-.5,.98)),Vector((.36,-.68,1.16)),Vector((-.05,-.74,1.02))]; k=len(P); rad=[.02+.15*min(1,i/14)**.7 for i in range(k)]; rad[-1]=.17; rad[-2]=.18
    tube(P,rad,sk,14)
    for i in range(6,k-2): 
        c=P[i]; tan=(P[i+1]-P[i-1]).normalized(); out=Vector((c.x,c.y,0)).normalized() if i<n else Vector((0,-1,0)); 
        if i%2==0: ball(c+out*rad[i]*.93,.042,Y,seg=12)
    F=[]; V=[]  # fin
    fin=[P[i]+Vector((0,0,1))*rad[i]*.0+(Vector((P[i].x,P[i].y,0)).normalized()*.6+Vector((0,0,1))*.8).normalized()*rad[i] for i in range(8,n)]
    h=Vector((-.16,-.76,.93))
    up=skin([tube([h+Vector((.12,0,.1)),h+Vector((-.1,-.04,.06)),h+Vector((-.38,-.04,-.1))],[.17,.17,.07]),ball(h+Vector((-.08,0,.13)),.13)],sk,.02,3); lo=skin([tube([h+Vector((.14,.0,-.02)),h+Vector((.0,-.02,-.18)),h+Vector((-.14,-.02,-.44))],[.15,.11,.05])],be,.02,3)
    for i in range(5): t=i/4; a=h+Vector((-.06,-.1,-.02)).lerp(Vector((-.38,-.05,-.14)),t); tube([a,a+Vector((.01,-.01,-.13+.04*t))],[.026,.002],L['bone'],6); b=h+Vector((.02,-.1,-.14)).lerp(Vector((-.14,-.06,-.38)),t); tube([b,b+Vector((-.1,-.01,.05))],[.022,.002],L['bone'],6)
    ey=h+Vector((-.1,-.15,.13)); ball(ey,.085,Y,seg=20); ball(ey+Vector((-.01,-.065,0)),.04,L['void'],s=(.5,.6,1.3),seg=12)
    C=lum('#6fe6ff',2.6); 
    for d,r in((-.2,.06),(-.42,.045)): ball(ey+Vector((.08,-.04,d)),r,C,s=(1,1,1.7),seg=16)
    bolt(h+Vector((-.38,-.05,-.12)),h+Vector((-.72,-.05,-.55)),Y,.035,.09,5,3); bolt(h+Vector((-.16,-.05,-.42)),h+Vector((-.5,-.05,-.85)),Y,.03,.08,5,6)
    A=[arrow(L,L['drift'],f) for f in fl]
    for i in range(5): a=2.4*i; d=Vector((math.cos(a)*.22-.12,.12+math.sin(a)*.12,1)).normalized(); inst(A[i%2],(math.cos(a)*.13,.08+math.sin(a)*.12,.1),d.to_track_quat('Z','Y'),1.0)
    for a in A: kill(a)
    light((-.3,-1.4,1.0),4,'#ffe066',.1); return (.12,.2,-.1)
ALL={k:(v,{}) for k,v in list(globals().items()) if k[0]=='u' and k[1:].isdigit()}
