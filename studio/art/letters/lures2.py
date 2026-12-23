from lures import *
import lures as Q
def key(L,m,bend=0,z=(0,.0)):
    P=[(0,0,.22),(0,0,0),(bend*.3,0,-.25),(bend,0,-.5),(bend*1.5,0,-.62)]; tube(P,[.075,.07,.07,.07,.07],m); a=-bend*.9; return a,(bend*1.35,-.55)
def rip1(g=1):
    L=begin(1); lathe([(0,-.56),(.3,-.56),(.33,-.5),(.4,.46),(.37,.54),(0,.55)],L['cork'],64); T=[(-.02,.5),(.1,.28),(.0,.16),(.16,-.02),(.05,-.12),(.1,-.42),(-.05,-.2),(-.14,-.1),(-.06,.05),(-.17,.16),(-.05,.28)]; b=plate([(x*1.2,z) for x,z in T],None,.5,.01,p=(0,-.5,0)); cut([o for o in bpy.data.objects if o.data.materials and o.data.materials[0]==L['cork']][0],b); sharp([o for o in bpy.data.objects if o.data.materials and o.data.materials[0]==L['cork']][0],40); ball((0,-.06,0),.22,lum('#8a3cff',2.6,'#b98aff',.3),s=(1,.6,2.3)); light((0,-.5,0),2.5,'#a35cff',.04)
    [torus((0,0,z),.375,.03,L['tin']) for z in(.36,-.44)]; [wrap([(-.02,0,.18),(0,0,.0)],.385,L['rope'],2,.022)]; dress(L,1,[('#8a5cff','#2e1470'),('#6fe0ff','#0f5a80')],.56,-.6); return (.1,.05,.2)
def rip2(g=2):
    L=begin(2); ball((0,0,0),.56,glass('#d8ccff'),seg=64); T=[(-.05,.42),(.09,.24),(.0,.12),(.18,.0),(.06,-.08),(.14,-.24),(.0,-.44),(-.06,-.2),(-.18,-.12),(-.08,.02),(-.2,.12),(-.07,.24)]; plate(T,lum('#8a3cff',2.6,'#c79aff',.3),.03,.01); [tube([(x*.9,0,z*.9),(x*1.6,-.1,z*1.3),(x*2.0,-.05,z*1.15)],[.03,.018,.003],lum('#7a3cf0',2),6) for x,z in T[1::2]]; light((0,-.7,0),2,'#a35cff',.05)
    [torus((0,0,0),.585,.032,L['silver'],r) for r in((0,0,0),(pi/2,0,.7),(pi/2,0,-.7))]; [lathe([(.2,-.05),(.24,0),(.2,.06),(.08,.1),(0,.1)],L['silver'],40,(0,0,k*.54),(0 if k>0 else pi,0,0)) for k in(-1,1)]; dress(L,2,[('#8a5cff','#2e1470'),('#6fe0ff','#0f5a80')],.64,-.66); return (.1,.08,.2)
def hold(g):
    L=begin(g); m=L['m']; be=.2 if g==1 else 0
    if g<3:
        [torus((x,0,z),.2 if g==1 else .19,.058,m,(pi/2,0,0),(1.05,1,1)) for x,z in((-.2,.42),(.2,.42),(0,.66))[:3 if g==2 else 2]]; torus((0,0,.45),.12,.04,m,(pi/2,0,0)) if g==2 else ball((0,0,.32),.1,m)
        if g==2: gemq('round','#fff0c8','#ffb030','#6a3000',.09,(0,-.06,.45))
    else:   # the bow is a little strongbox
        box((0,0,.38),(.82,.4,.36),L['wood'],.04); lathe([(0,-.41),(.2,-.41),(.2,.41),(0,.41)],L['wood'],48,(0,0,.58),(0,pi/2,0),(1,1,1)); [box((x,0,.4),(.08,.45,.42),m,.02) for x in(-.36,0,.36)]; [torus((x,0,.58),.21,.035,m,(0,pi/2,0),(1.2,1,1)) for x in(-.36,0,.36)]; [box((0,0,z),(.88,.45,.06),m,.02) for z in(.22,.56)]; gemq('round','#ffd0c0','#ff4a3a','#5a0810',.1,(0,-.26,.48)); light((0,-.6,.5),2,'#ffc84a')
    tube([(0,0,.26),(0,0,0),(be*.25,0,-.3),(be,0,-.55),(be*1.7,0,-.72)],.075 if g<3 else .085,m); [torus((0,0,z),.09,.035,m) for z in(.2,.12)]
    M_=Matrix.Translation((be*1.2,0,-.58))@Matrix.Rotation(-be*2.4,4,'Y'); bits=[(.0,.34,.12),(-.14,.24,.1)] if g==1 else [(.06,.36,.1),(-.06,.24,.08),(-.17,.38,.1)]
    for z,w,h in bits: o=box((w/2+.03,0,z),(w,.11,h),m,.015); o.data.transform(M_)
    if g>1: o=box((.4,0,-.05),(.09,.1,.34),m,.015); o.data.transform(M_)
    if g==3: [gemq('lozenge','#fff0c8','#ffb030','#6a3000',.07,(0,-.09,z)) for z in(-.08,-.28)]
    if g==1: salt((.0,-.08,.1),.1,6,L['salt'],.035,2); barnacles((-.26,-.05,.36),.1,6,L['barn'],size=.045,seed=3)
    # the padlock it is meant for
    lx,lz=-.42,-.38; s=(1,1.05,1.15)[g-1]; box((lx,-.1,lz),(.34*s,.16,.32*s),L['iron'] if g==1 else m if g==3 else L['steel'],.045); torus((lx,-.1,lz+.18*s),.11*s,.035,L['steel'],(pi/2,0,0),(1,1,1.35)); ball((lx,-.19,lz+.03),.04,L['void'],seg=12); box((lx,-.19,lz-.05),(.035,.02,.1),L['void'],0); chain([(lx,-.05,lz+.3),(-.24,-.12,.12),(0,-.1,.1)],.11,L['iron'] if g<3 else m,.018)
    zt=(.5,.82,.76)[g-1]; dress(L,g,[('#c98a4a','#5a2c12'),('#f0dca8','#9a7430')],zt,-.74,fz=-.45); return (.06,.12,.2)
def rival1(g=1):
    L=begin(1); mud=M('mud','#6a5238','#2c2014',0,.5,None,0,bump=1,scale=6,wet=.6,cav='#0c0804'); lt=L['leather']
    o=skin([tube([(.12,0,.55),(.12,0,.2),(.1,0,-.15)],[.27,.24,.23]),ball((.1,0,-.3),.24),tube([(.05,0,-.36),(-.2,-.02,-.38),(-.45,-.03,-.4)],[.23,.21,.18])],lt,.022,5,.015,6); cut(o,xf(lathe([(0,-.1),(.21,-.1),(.21,.4),(0,.4)],None,32),(.12,0,.55)));
    torus((.12,0,.56),.255,.035,L['dleather']); so=skin([ball((.12,0,-.54),.24,s=(1,1,.3)),ball((-.18,-.01,-.55),.22,s=(1.4,1,.27)),ball((-.42,-.02,-.55),.2,s=(1,1,.28))],mud,.02,3,.05,5); skin([ball((.25,-.12,-.4),.15,s=(1.3,1,.8)),ball((-.35,-.12,-.45),.15,s=(1.6,.9,.6)),ball((.0,-.18,-.44),.12,s=(1.6,.7,.6))],mud,.018,2,.07,6,3); box((.2,0,-.62),(.24,.36,.12),L['dleather'],.03)
    [wrap([(.12,0,z),(.12,0,z+.02)],.26,L['rope'],1.0,.022) for z in(.05,.2)]; [torus((-.02-.05*i,-.0,-.08-.09*i),.2,.018,L['rope'],(.0,.75,0)) for i in range(2)]; rivet((.1,-.26,.36),.04,L['tin']); tube([(-.13,0,.54),(0,0,.74),(.36,0,.54)],.02,L['iron'],6)
    dress(L,1,[('#e04a3a','#5a0f14'),('#3a4448','#12181a')],.66,-.64,fz=-.5); return (.12,.3,.12)
def rival2(g=2):
    L=begin(2); sole=[(0,-.62),(.13,-.56),(.17,-.42),(.13,-.2),(.14,0),(.22,.22),(.2,.46),(.06,.6),(-.1,.56),(-.19,.4),(-.19,.16),(-.13,-.05),(-.13,-.3),(-.16,-.45),(-.11,-.57)]
    for k,dz,mt,lm in((-1,.06,L['silver'],None),(1,-.06,L['dark'],'#ff3a2a')):
        o=group(lambda:(plate(sole,mt,.07,.04,smooth=4),[box((0,-.075,z),(.24,.04,.045),lum(lm,2.4,'#ff9a6a') if lm else L['iron'],.008) for z in(.42,.32,.22,.12)],[box((0,-.075,z),(.17,.04,.04),lum(lm,2.4,'#ff9a6a') if lm else L['iron'],.008) for z in(-.36,-.45)],[rivet((x,-.07,z),.022,L['steel']) for x,z in((.12,.0),(-.09,-.02),(.0,.53),(0,-.56))])); 
        if k<0: [q.data.transform(Matrix.Scale(-1,4,(1,0,0))) for q in o]; [q.data.flip_normals() for q in o]
        xf(o,(k*.24,0 if k<0 else -.04,dz),(0,k*.12,0),1.05)
    light((.24,-.5,0),1.5,'#ff3a2a'); tube([(-.24,0,.68),(-.14,0,.78),(0,0,.82),(.14,0,.72),(.24,0,.56)],.03,L['silver']); chain([(-.4,0,.05),(0,-.1,-.1),(.4,0,-.05)],.1,L['silver'],.016)
    dress(L,2,[('#e04a3a','#5a0f14'),('#3a4448','#12181a')],.8,-.66,fz=-.45); return (.08,.12,.2)
def rival3(g=3):
    r=Q.rival(3); L=dict(lib()); g_=M('g','#d9a441','#7a4f18',1,.3,'#ffe9ae',1,cav='#1b1408',bump=.22); pp=M('pp','#f0e0b8','#c8ac74',0,.7,'#fff6de',.6,cav='#4a3216',bump=.25,sss=.1)
    plate([(-.62,-.62),(.62,-.62),(.62,-.1),(0,-.42),(-.62,-.1)],pp,.03,.015,p=(0,-.5,-.02)); plate([(-.62,-.1),(.62,-.1),(.62,-.16),(0,-.48),(-.62,-.16)],g_,.035,.012,p=(0,-.51,-.02)); plate([(-.64,-.64),(.64,-.64),(.64,-.58),(-.64,-.58)],g_,.04,.012,p=(0,-.51,-.02)); [plate([(k*.58,-.62),(k*.64,-.62),(k*.64,-.08),(k*.58,-.12)],g_,.04,.012,p=(0,-.51,-.02)) for k in(-1,1)]
    lathe([(0,-.05),(.15,-.05),(.17,0),(.13,.05),(.1,.03),(0,.03)],M('wx','#d8402e','#7a1a14',0,.25,'#ffb09a',.6,wet=1),32,(0,-.56,-.42),(pi/2,0,0)); return r
def shrine1(g=1):
    L=begin(1); mc='#5fe0b7'; o=lathe([(0,-.3),(.28,-.3),(.34,-.26),(.66,-.06),(.7,-.05),(.69,-.0),(.62,.0),(.32,-.2),(0,-.22)],L['tin'],72); lathe([(0,-.1),(.5,-.1),(.53,-.09),(.53,-.12)],M('milk','#fbf8ea','#dfe6dc',0,.15,None,0,camt=.1,bump=.02,wet=1,sss=.4),64)
    wx=M('cw','#f4ead0','#cdb890',0,.4,bump=.15,sss=.4,wet=.4,camt=.4); [(lathe([(.1*s,-.12),(.09*s,h-.02),(.07*s,h),(0,h-.02)],wx,28,(x,y,0)),flame((x,y,h),.9*s,mc,'#9affd8')) for x,y,h,s in((0,.05,.22,1.1),(-.26,-.05,.06,.75),(.25,-.1,.0,.7))]; light((0,-.6,.2),2.5,mc,.05)
    for a in(0,2.1,4.2): tube([(math.cos(a+.5)*.68,math.sin(a+.5)*.68,-.02),(math.cos(a+.5)*.5,math.sin(a+.5)*.5,.6),(0,0,.88)],.018,L['iron'],6)
    barnacles((-.45,-.42,-.18),.12,6,L['barn'],(-.4,-1,-.2),.05,2); tube([(0,0,-.3),(0,0,-.56)],.03,L['iron']); dress(L,1,[('#5fe0b7','#10584a'),('#f0e6c8','#9a8450')],.86,-.6,fz=-.42); return (.36,.05,.14)
def shrine2(g=2):
    r=Q.shrine(2); pp=M('pp','#f4e8c8','#c8ac74',0,.7,'#fffbe8',.7,cav='#4a3216',bump=.2,sss=.1); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith(('cw','lum'))]
    o=[plate([(-.22,-.4),(.22,-.4),(.22,.28),(-.22,.28)],pp,.015,.008,p=(0,-.06,0)),plate([(-.22,-.4),(.22,-.4),(0,-.02)],pp,.02,.008,p=(0,-.1,0)),plate([(-.22,.28),(.22,.28),(0,-.1)],pp,.02,.008,p=(0,-.13,0))]; lathe([(0,-.04),(.08,-.04),(.09,0),(.06,.03),(0,.02)],lum('#2fd09a',2.4,'#8affd0'),24,(0,-.17,-.06),(pi/2,0,0)); light((0,-.6,-.05),4,'#5fe0b7',.05)
    wx=M('cw','#f4ead0','#cdb890',0,.4,bump=.15,sss=.4,wet=.4); [(lathe([(.065,-.48),(.06,h-.48),(0,h-.48)],wx,20,(x,-.3,0)),flame((x,-.3,h-.48),.55,'#5fe0b7','#9affd8')) for x,h in((-.36,.2),(.36,.14),(.22,.08))]; return r
def bell1(g=1):
    L=begin(1); col=M('coll','#b8322a','#5a1414',0,.5,'#ff9a80',.7,kind='leather',bump=.4,scale=6); o=ball((0,0,-.06),.44,L['tin'],s=(1,1,.98)); cut(o,box((0,0,-.4),(.09,1.2,.5),None,0)); cut(o,box((0,0,-.4),(1.2,.09,.5),None,0)); [cut(o,ball((math.cos(a)*.45,math.sin(a)*.45,-.16),.085)) for a in(-pi/2,0,pi)]; ball((0,0,-.06),.36,L['void']); ball((.03,-.2,-.24),.14,L['iron'],seg=20); torus((0,0,-.02),.45,.04,L['tin'])
    torus((0,.0,.42),.62,.075,col,(1.35,0,0),(1,1,.62)); box((0,-.02,1.03),(.3,.2,.16),L['tin'],.04); dress(L,1,[('#ffcf4a','#8a5210'),('#f2e6c4','#8a744a')],.98,-.5,fz=-.3); return (.15,.15,.18)
def bell2(g=2):
    r=Q.bell(2); s=M('sl','#e6eef4','#8fa2b0',1,.2,'#ffffff',1,cav='#14222c',bump=.08); tube([(0,0,.62)]+[(.12+(.32-.035*i*.5)*(1-math.cos(i*.7))*.5*(1 if 1 else 0)+math.sin(i*.7)*.26*(1-i*.05),.1,.75+.22*math.sin(i*.7+1.2)*(1-i*.05)-.1) for i in range(1,15)],.035,s) if 0 else [torus((0,.1,.72),q,.028,s,(pi/2,0,0)) for q in(.17,.25)]; return r
def fog1(g=1):
    L=begin(1); wl=M('wool','#dfe8ea','#94aab4',0,.95,None,0,camt=.7,cav='#4a6a78',bump=.5,scale=16,sss=.2); rn=random.Random(2); ball((0,0,0),.4,wl)
    for i in range(20): torus((0,0,0),.42+.012*(i%4),.032,wl,(rn.uniform(0,pi),rn.uniform(0,pi),rn.uniform(0,pi)),seg=48)
    fm=M('fogm','#eaf8ff','#9cc8e0',0,.9,None,0,camt=.25,cav='#5a90b0',bump=.2,scale=3,sss=.6,emit='#a8dcff',estr=.25); 
    for k in(-1,1): fuse([tube([(k*.2,-.35,-.38),(k*.5,-.38,-.34),(k*.72,-.3,-.12),(k*.6,-.3,.06),(k*.5,-.3,-.08)],[.05,.12,.1,.06,.012]),ball((k*.44,-.36,-.38),.14,seg=20),ball((k*.62,-.32,-.24),.11,seg=20)],fm,.022,3,.04,6,k+3)
    tube([(.3,-.3,.2),(.52,-.3,.1),(.7,-.25,.3),(.62,-.25,.5),(.8,-.2,.56)],.03,wl,8); [tube([(x,-.4+abs(x)*.3,.1),(x+.02,-.46+abs(x)*.3,-.2),(x,-.42+abs(x)*.3,-.5-.2*(i%2))],[.01,.018,.022],lum('#5ab8e8',1.2,'#a0dcff'),6) for i,x in enumerate(())]
    dress(L,1,[('#c4e6f4','#4a86a4'),('#f4fbff','#9ab8c8')],.46,-.46,fz=-.3); return (.1,.05,.2)
def fog2(g=2):
    L=begin(2); fm=M('fogm','#eaf8ff','#9cc8e0',0,.9,None,0,camt=.25,cav='#5a90b0',bump=.2,scale=3,sss=.6,emit='#a8dcff',estr=.28); wd=M('mw','#e2c08a','#a87c48',0,.7,'#fff0cc',.8,cav='#2a1808',kind='wood',bump=.4,scale=5)
    box((0,0,-.18),(.2,.2,.86),wd,.025); box((0,0,.12),(.205,.205,.2),M('ch','#3a2a22','#120c0a',0,.8,bump=.6,scale=9),.025); skin([ball((0,0,.36),.2,s=(1,1,1.25)),ball((.03,0,.24),.15)],M('mh','#3e5a78','#14222e',0,.45,'#9ac8e8',.7,bump=.6,scale=9,wet=.9),.018,4,.025,6)
    for k in(-1,1): fuse([tube([(k*.06,-.05,.5),(k*.3,-.15,.62),(k*.55,-.15,.4),(k*.42,-.2,.12),(k*.26,-.2,.22),(k*.34,-.2,.34)],[.04,.1,.13,.11,.07,.015]),ball((k*.5,-.15,.46),.17,seg=20),ball((k*.62,-.12,.24),.13,seg=20),ball((k*.24,-.12,.6),.12,seg=20)],fm,.022,3,.05,5,k+3)
    for z in(-.06,-.52): lathe([(.13,-.06),(.18,-.05),(.2,0),(.18,.05),(.13,.06)],L['silver'],4,(0,0,z),(0,0,pi/4),ang=25)
    gemq('oval','#ffffff','#9adfff','#1c5a86',.09,(0,-.16,-.29)); ball((0,-.21,.2),.045,lum('#ff8a4a',2),seg=12)
    dress(L,2,[('#c4e6f4','#4a86a4'),('#f4fbff','#9ab8c8')],.6,-.62,fz=-.35); return (.08,.35,.2)
def fog3(g=3):
    r=Q.fog(3); G=M('g','#d9a441','#7a4f18',1,.3,'#ffe9ae',1,cav='#1b1408',bump=.22); lathe([(.3,.4),(.44,.44),(.4,.52),(.22,.6),(.18,.7),(0,.7)],G,48); lathe([(0,-.72),(.36,-.72),(.42,-.62),(.3,-.5),(0,-.48)],G,48); return r
def post1(g=1):
    L=begin(1); w,h=.46,.56; P=[]; n=7
    for (x0,z0),(x1,z1),k in(((-w,-h),(w,-h),n),((w,-h),(w,h),n+1),((w,h),(-w,h),n),((-w,h),(-w,-h),n+1)):
        dx,dz=(x1-x0)/k,(z1-z0)/k; l=math.hypot(dx,dz); nx,nz=dz/l,-dx/l
        for i in range(k):
            for t,q in((.0,0),(.28,0),(.36,-.045),(.5,-.065),(.64,-.045),(.72,0)): P.append((x0+dx*(i+t)+nx*q,z0+dz*(i+t)+nz*q))
    plate(P,L['paper'],.03,.01); ink=M('ink','#c8402e','#8a1c1a',0,.7,None,0,bump=.2,camt=.2); plate([(-.36,-.46),(.36,-.46),(.36,.46),(-.36,.46)],ink,.034,.004,p=(0,-.003,0)); sky=M('sk','#f0dcb0','#d8b880',0,.7,None,0,bump=.1,camt=.2); plate([(-.31,-.41),(.31,-.41),(.31,.41),(-.31,.41)],sky,.038,.004,p=(0,-.006,0))
    plate([(-.31,-.41),(.31,-.41),(.31,-.14),(.2,-.1),(.08,-.16),(-.05,-.1),(-.18,-.16),(-.31,-.1)],M('se','#1f6a70','#0f3a44',0,.6,None,0,camt=.2),.042,.004,p=(0,-.008,0)); plate([(-.2,-.12),(.2,-.12),(.26,.0),(-.26,.0)],ink,.044,.004,p=(0,-.01,0)); plate([(-.02,.02),(-.02,.34),(-.2,.04)],ink,.044,.003,p=(0,-.01,0)); plate([(.03,.02),(.03,.3),(.2,.04)],ink,.044,.003,p=(0,-.01,0))
    for i in range(3): torus((.2,-.06,.28),.12+.05*i,.012,L['dark'],(pi/2,0,0),(1,1,1),40)
    plate([(-.54,-.66),(.54,-.66),(.54,-.6),(-.54,-.6)],L['tin'],.05,.02); plate([(-.54,.6),(.54,.6),(.54,.66),(-.54,.66)],L['tin'],.05,.02); salt((-.36,-.06,-.46),.1,8,L['salt'],.035,2); dress(L,1,[('#f2e4c0','#a88850'),('#e0493a','#6a1416')],.68,-.66,fz=-.5); return (.06,.18,.2)
def post2(g=2):
    L=begin(2); e=[(-.66,-.42),(.66,-.42),(.66,.42),(-.66,.42)]; plate(e,L['paper'],.05,.02); plate([(-.64,.41),(.64,.41),(0,-.12)],L['paper'],.03,.012,p=(0,-.05,0)); [plate([(k*.65,-.4),(k*.65,.36),(k*.08,-.04)],L['paper'],.02,.01,p=(0,-.035,0)) for k in(-1,1)]
    pts=[(math.cos(a)*(.25+.03*math.sin(a*5+1)+.02*math.sin(a*9)),math.sin(a)*(.25+.03*math.sin(a*4))) for a in np.linspace(0,2*pi,40,endpoint=False)]; plate(pts,L['wax'],.07,.05,p=(0,-.11,-.08)); torus((0,-.175,-.08),.165,.022,L['wax'],(pi/2,0,0)); plate([(-.03,-.1),(.03,-.1),(.03,.1),(-.03,.1)],L['wax'],.03,.01,p=(0,-.18,-.08)); plate([(-.09,.02),(.09,.02),(.09,.06),(-.09,.06)],L['wax'],.03,.01,p=(0,-.18,-.08)); torus((0,-.18,.05),.035,.014,L['wax'],(pi/2,0,0),seg=20); tube([(-.1,-.19,-.12),(0,-.19,-.2),(.1,-.19,-.12)],.016,L['wax'],6)
    o=group(lambda:(box((0,0,0),(.15,.15,.8),L['wax'],.03),lathe([(.1,-.09),(.13,0),(.1,.09)],L['silver'],4,(0,0,-.2),(0,0,pi/4),ang=20))); xf(o,(.36,-.2,.4),(0,-.65,0)); [tube([(x,-.2,.22),(x,-.21,.22-l),(x,-.21,.2-l)],[.035,.03,.042],L['wax'],8) for x,l in((.08,.2),(.14,.1))]
    [tube([(sx*.68,-.03,sz*.28),(sx*.7,-.05,sz*.46),(sx*.5,-.03,sz*.46)],.035,L['silver']) for sx in(-1,1) for sz in(-1,1)]; tube([(-.5,0,.44),(-.2,0,.62),(0,0,.66),(.2,0,.62),(.5,0,.44)],.026,L['silver']); dress(L,2,[('#f2e4c0','#a88850'),('#e0493a','#6a1416')],.62,-.5,fz=-.3); return (.08,-.12,.2)
def post3(g=3):
    L=begin(3); m=L['gold']; o=group(lambda:(lathe([(0,-.17),(.32,-.17),(.36,-.14),(.36,.14),(.32,.17),(0,.17)],m,72,(0,0,0),(pi/2,0,0)),box((.42,0,.24),(.72,.26,.2),m,.04),box((.74,0,.24),(.1,.3,.24),m,.03),torus((-.42,0,.1),.09,.03,m,(pi/2,0,0)))); b=o[0]; cut(b,box((.16,0,.36),(.2,.4,.12),None,0,rot=(0,.5,0))); ball((0.08,0,.12),.1,L['cork'],seg=20); torus((0,-.18,0),.25,.025,m,(pi/2,0,0)); gemq('round','#ffd8cc','#ff5a48','#6a0c14',.17,(0,-.2,0)); xf(o,(-.1,0,0),(0,-.3,0))
    for k in(-1,1):
        w=[plate([(0,-.09),(.6-.07*i,-.06),(.76-.09*i,.04),(.52-.07*i,.12),(0,.1)],L['paper'],.014,.008,p=(0,.02*i,0),rot=(0,-.95+.36*i,0)) for i in range(4)]
        if k<0: [q.data.transform(Matrix.Scale(-1,4,(1,0,0))) for q in w]; [q.data.flip_normals() for q in w]
        xf(w,(k*.2,.22,.12),s=1.15)
    chain([(-.42,0,.2),(-.2,0,.45),(0,0,.6)],.12,m,.02); dress(L,3,[('#f2e4c0','#a88850'),('#e0493a','#6a1416')],.62,-.5,fz=-.35); return (.08,.12,.12)
def pencil(L,l,m,r=.1,body=None):
    lathe([(r*.35,-l*.5+.1),(r,-l*.5+.34),(r,-l*.5+.34)],M('sh','#e8c890','#b88a50',0,.7,'#fff0cc',.6,kind='wood',bump=.4),6,ang=10); lathe([(0,-l*.5),(r*.38,-l*.5+.11)],L['void'],12); lathe([(r,-l*.5+.32),(r*1.02,-l*.5+.34),(r*1.02,l*.5)],body,6,ang=10); lathe([(r*1.1,l*.5-.14),(r*1.18,l*.5-.1),(r*1.1,l*.5-.05),(r*1.18,l*.5),(0,l*.5+.02)],m,24)
def chart1(g=1):
    r=Q.chart(1); L=lib(); T=M('tin','#97a4a2','#56625f',1,.42,'#e6eeec',1,grime='#8a4a26',gamt=.6,bump=.4); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='MESH' and -.4<min(v.co.y for v in o.data.vertices)<-.13 and max(abs(v.co.x) for v in o.data.vertices)<.45 and min(v.co.z for v in o.data.vertices)>-.42 and max(v.co.z for v in o.data.vertices)<.42]
    o=group(lambda:pencil(L,1.15,T,.14,M('pb','#2f9a98','#0e4a50',0,.5,'#a0ecdc',1,cav='#04181c',bump=.3))); xf(o,(0,-.2,.0),(0,-.62,0)); o2=[torus((x,-.02,z),.3,.026,L['rope'],(0,-.95+pi/2,0),(1.0,1,1)) for x,z in((-.05,-.04),(.02,.02),(.09,.08))]; return r
def dividers(L,m,s=1,y=-.3,sp=.42):
    o=[]; 
    for k in(-1,1): o+=group(lambda:(tube([(0,0,0),(k*.12,0,-.25),(k*sp*.75,0,-.8)],[.06,.055,.035],m),tube([(k*sp*.75,0,-.8),(k*sp,0,-1.12)],[.03,.004],L['steel'])))
    o+=[lathe([(0,-.09),(.12,-.09),(.13,0),(.12,.09),(0,.09)],m,32,(0,0,.0),(pi/2,0,0)),torus((0,0,.17),.07,.03,m,(pi/2,0,0),seg=24),tube([(-.17,0,-.45),(0,-.02,-.4),(.17,0,-.45)],.02,m)]; return xf(o,(0,y,.52),s=s)
def chart2(g=2):
    r=Q.chart(2); L=lib(); B=M('br','#e0b060','#8a5a20',1,.28,'#fff0b8',1,cav='#1b1408',grime='#2f8f7c',gamt=.2,bump=.15); dividers(L,B,.98); return r
def chart3(g=3):
    r=Q.chart(3); L=lib(); G=M('g','#e6b04a','#8a5a1c',1,.26,'#fff0b8',1,cav='#1b1408',bump=.15); o=group(lambda:(pencil(L,1.5,G,.095,M('pb','#1f8a94','#0a3a48',0,.25,'#a0ecdc',.8,wet=1,cav='#04181c',bump=.1)),lathe([(.1,-.05),(.125,0),(.1,.05)],G,6,(0,0,.3)),gemcut('round',gemmat('#ffe0d0','#ff5a48','#6a0c14',g=1.7),.09,.06,.55,8,p=(0,0,.78),rot=(-pi/2,0,0)))); xf(o,(.04,-.42,.02),(0,-.7,0)); return r
def chandler1(g=1):
    L=begin(1); wx=M('cw','#f0d8a8','#c89858',0,.4,bump=.25,sss=.5,wet=.5,camt=.5,cav='#6a3a14'); lathe([(0,-.42),(.44,-.42),(.52,-.3),(.56,-.28),(.54,-.24),(.46,-.26),(.4,-.36),(0,-.36)],L['tin'],64); torus((.6,0,-.28),.12,.03,L['tin'],(pi/2,0,0)); skin([lathe([(0,-.38),(.3,-.38),(.29,.08),(.24,.14),(.12,.08),(0,.06)],None,40)]+[tube([(math.cos(a)*.28,math.sin(a)*.28,.08),(math.cos(a)*.31,math.sin(a)*.31,.05-l),(math.cos(a)*.3,math.sin(a)*.3,-l)],[.05,.05,.065]) for a,l in((-1.1,.3),(-1.8,.16),(-2.5,.34),(-.3,.2),(.6,.3))]+[ball((-.18,-.12,-.36),.18,s=(1.4,1,.35))],wx,.018,3,.008,5)
    tube([(0,0,.05),(.02,0,.16),(0,0,.24)],.024,L['void'],8); flame((0,-.02,.14),1.05,'#ff8a2a','#ffd070'); light((0,-.5,.3),3,'#ff7a2a',.06); c=skin([ball((.2,-.38,-.22),.11),ball((.3,-.34,-.2),.08)],coal('#ff6a1a','#ffd070',4.5,6),.014,2,.03,5)
    [tube([(math.cos(a)*.52,math.sin(a)*.52,-.26),(math.cos(a)*.5,math.sin(a)*.5,.4),(0,0,.86)],.018,L['iron'],6) for a in(.3,2.5,4.4+.25)]; tube([(0,0,-.4),(0,0,-.56)],.03,L['iron']); dress(L,1,[('#ff8a3a','#8a2410'),('#ffd06a','#a8560e')],.82,-.58,fz=-.42); return (.16,.05,.16)
def beak(L,k):
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='MESH' and min(v.co.x for v in o.data.vertices)>.74]
def magpie1(g=1):
    r=Q.magpie(1); L=metals(lib()); beak(L,1); b=lathe([(0,-.02),(.15,-.03),(.19,.01),(.17,.045),(.14,.03),(0,.02)],M('bt','#ffd24a','#b87a18',1,.18,'#fff6c8',1,bump=.05),40); [cut(b,xf(lathe([(0,-.2),(.028,-.2),(.028,.2),(0,.2)],None,12),(x,y,0))) for x in(-.05,.05) for y in(-.05,.05)]; xf(b,(.94,-.04,.04),(pi/2,0,.3)); return r
def magpie2(g=2):
    r=Q.magpie(2); return r
def magpie3(g=3):
    r=Q.magpie(3); L=lib(); beak(L,3); feather((.62,-.14,-.02),62,1.0,.17,fmat('#f8f4e8','#c8c0ac'),L['gold'],-1.1,4); feather((.62,-.17,-.02),66,.62,.1,fmat('#2f86c8','#101c48'),L['gold'],-1.0,6); torus((.72,-.14,.04),.06,.022,L['gold'],(0,pi/2-.5,0),seg=24); return r
def crown2(g=2):
    L=begin(2); m=L['silver']; gd=L['gold']; nv=M('nv','#2a3a6a','#0f1834',0,.85,'#8aa0e0',.4,kind='cloth',bump=.6,scale=8); ball((0,.05,.05),.6,nv,s=(1.15,.35,.95)); an=lambda:(tube([(0,0,.3),(0,0,-.36)],.05,m),tube([(-.18,0,.2),(.18,0,.2)],.04,m),tube([(-.32,0,-.14),(-.26,0,-.32),(0,0,-.42),(.26,0,-.32),(.32,0,-.14)],[.02,.055,.07,.055,.02],m),[plate([(k*.24,-.16),(k*.42,-.18),(k*.35,.0)],m,.03,.015) for k in(-1,1)],torus((0,0,.38),.075,.028,m,(pi/2,0,0),seg=24)); xf(group(an),(0,-.3,-.08),s=1.0)
    for k in(-1,1):
        for i in range(7): t=i/6; a=-1.45+t*2.1; x,z=k*math.cos(a)*.6,math.sin(a)*.56-.02; plate([(0,-.12),(.06,0),(0,.13),(-.06,0)],m,.03,.015,p=(x,-.2,z),rot=(0,k*(pi/2-a-1.25),0)); plate([(0,-.1),(.045,0),(0,.11),(-.045,0)],m,.03,.012,p=(x*.86,-.24,z*.88),rot=(0,k*(pi/2-a-.5),0))
    cr=group(lambda:(lathe([(.2,-.04),(.24,-.04),(.25,0),(.24,.05),(.2,.05)],gd,48),[tube([(math.cos(a)*.23,math.sin(a)*.23,0),(math.cos(a)*.29,math.sin(a)*.29,.24)],[.045,.008],gd) for a in np.linspace(0,2*pi,7,endpoint=False)],[ball((math.cos(a)*.29,math.sin(a)*.29,.26),.035,L['pearl'],seg=12) for a in np.linspace(0,2*pi,7,endpoint=False)],ball((0,0,.06),.19,M('ve','#7a34b0','#2a0c4a',0,.9,'#c890ff',.4)))); xf(cr,(0,-.22,.46),(.2,0,0),1.15); gemq('pear','#ecd8ff','#9a4cff','#2a0a66',.1,(0,-.4,-.02))
    dress(L,2,[('#a868ff','#3a1070'),('#f0e6d0','#8a7a5a')],.76,-.62,fz=-.3); return (.08,.1,.12)
def crown3(g=3):
    r=Q.crown(3); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('velv')]
    for o in bpy.data.objects:   # lift the crown so there is room for its owner
        if o.type=='MESH' and min(v.co.z for v in o.data.vertices)>-.36 and max(abs(v.co.x) for v in o.data.vertices)<.75: o.data.transform(Matrix.Translation((0,0,.30)))
    bn=M('sk','#d8d4b8','#7a8a78',0,.5,'#fff6dc',.8,cav='#1a2420',bump=.4,scale=6,sss=.1,wet=.4); h=skin([ball((0,.02,.05),.47,s=(1,1.02,1)),ball((0,-.12,-.32),.33,s=(1,.95,.9)),tube([(-.36,-.24,-.2),(0,-.46,-.12),(.36,-.24,-.2)],.09),ball((0,-.2,-.56),.2,s=(1.2,1,.7))],bn,.018,4,.012,5)
    [cut(h,ball((k*.17,-.5,-.26),.125,s=(1.05,1.3,.85))) for k in(-1,1)]; cut(h,ball((0,-.5,-.42),.06,s=(.8,1.4,1.3))); h.data.materials.clear(); h.data.materials.append(bn); ball((0,-.04,-.2),.36,M('vd','#050d10','#020506',0,.9,bump=0)); [ball((k*.17,-.42,-.27),.05,lum('#9a4cff',3,'#e0c0ff'),seg=16) for k in(-1,1)]; light((0,-.75,-.25),1.2,'#a868ff',.03); [box((x,-.41+abs(x)*.5,-.58),(.055,.05,.1),bn,.012) for x in(-.17,-.1,-.035,.035,.1,.17)]; return r
def gem3(g=3):
    L=begin(3); m=L['gold']; lathe([(.0,-.98),(.06,-.7),(.1,-.4),(.13,-.2)],m,40); [tube([(0,0,-.32),(k*.3,0,-.02),(k*.42,0,.32),(k*.28,0,.66),(0,0,.84)],[.09,.075,.07,.07,.08],m) for k in(-1,1)]; gemq('oval','#e8fff4','#2fe090','#03402c',.4,(0,-.06,.3),g=1.8,d=.55,rand=.55,seed=3); torus((0,-.02,.3),.37,.035,m,(pi/2,0,0),(.92,1,1.18))
    for i in range(8):
        a=2*pi*i/8+pi/8; c_,s_=math.cos(a),math.sin(a); gemq('round',*(('#ffe0e8','#ff4a78','#5a0824') if i%2 else ('#fff0c8','#ffb030','#6a3000')),.085,(c_*.46,-.08,.31+s_*.55)); torus((c_*.46,-.03,.31+s_*.55),.09,.025,m,(pi/2,0,0),seg=24)
    P=[(-.02,-.28,.42),(.4,-.22,.62),(.72,-.1,.3),(.4,-.2,-.05),(-.1,-.2,-.2),(-.5,-.15,-.05),(-.62,-.1,-.35),(-.3,-.1,-.55)]; tube(P[1:],.022,M('th','#ff6b8a','#8a1c3a',0,.7,bump=.3),8); light((0,-.8,.3),1.5,'#6fffb8',.05); dress(L,3,[('#5fe0a0','#0c5a3a'),('#ffd8e0','#a84a60')],.88,-.78,fz=-.4); return (.06,.1,.2)
for g in(1,2,3): ALL['hold%d'%g]=(lambda g=g:hold(g))
for n in 'rip1 rip2 rival1 rival2 rival3 shrine1 shrine2 bell1 bell2 fog1 fog2 fog3 post1 post2 post3 chart1 chart2 chart3 chandler1 magpie1 magpie2 magpie3 crown2 crown3 gem3'.split(): ALL[n]=globals()[n]
def rip3():
    r=Q.rip(3); L=lib(); g=M('g','#e6b04a','#8a5a1c',1,.26,'#fff0b8',1,cav='#1b1408',bump=.15)
    for a in np.linspace(0,2*pi,16,endpoint=False): box((math.cos(a)*.44,-.09,math.sin(a)*.52),(.1 if abs(a%(pi/2))<.01 else .05,.03,.02),g,.004,rot=(0,-a,0))
    xf([plate([(-.06,0),(0,.42),(.06,0)],M('nd','#e8402e','#a01c14',0,.3,'#ffb0a0'),.02,.012),plate([(-.06,0),(0,-.42),(.06,0)],L['bone'],.02,.012),ball((0,-.02,0),.06,g,seg=16)],(0,-.2,0),(0,.75,0)); return r
ALL['rip3']=rip3
if __name__=='__main__': go(ALL,'lure',224,{k:dict(bloom=.4) for k in ALL})
