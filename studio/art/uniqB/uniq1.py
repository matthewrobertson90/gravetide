from blib import *
VO=lambda L,p,r,s=(1,1,1):ball(p,r,L['void'],s=s)
def allmesh(): return [o for o in bpy.context.scene.objects if o.type=='MESH']
def hoodshell(c,arc=.72,prof=None,fold=.03,seed=0,th=.05,peak=(1.12,.42)):
    prof=prof or [(peak[0],.05,.06,peak[1]),(1.04,.24,.3,.25),(.86,.42,.5,.1),(.5,.56,.64,.04),(.05,.58,.62,.02),(-.35,.52,.52,.04),(-.6,.62,.56,.02)]
    def warp(P,a,t):
        d=V3((P.x,P.y-.1,0)); d=d.normalized() if d.length>1e-3 else V3(); return P+d*(.022*math.sin(a*9+t*5+seed)*(t**.4)+fold*math.sin(P.z*9+a*3+seed)*(1-t))
    s=shell(prof,c,arc=(-pi/2+arc,1.5*pi-arc),seg=110,th=th,warp=warp,ang=80); br=[]
    for k in(-1,1):
        P=[]
        for z,rx,ry,cy in prof[1:]: a=-pi/2+k*arc; P.append(warp(V3((math.cos(a)*rx,cy+math.sin(a)*ry,z)),a,.5)+V3((0,-.03,0)))
        br.append(P)
    return s,br
def u13(): # What She Said: a circlet of salt that kept every word
    L=start(); R0=.8; sa=M('saltx','#f2fbfa','#a9ccd4',0,.22,'#ffffff',1,cav='#2d6470',camt=.8,bump=.12,scale=9,sss=.3,wet=.5); sil=M('sil','#b9c7cc','#55686f',1,.3,'#ffffff',1,grime='#2f8f7c',gamt=.35,bump=.25)
    lathe([(R0-.05,-.30),(R0+.0,-.33),(R0+.06,-.28),(R0+.04,-.18),(R0+.04,.02),(R0+.07,.08),(R0+.02,.13),(R0-.05,.1)],sil,96,ang=30)
    ink=lum('#58d8ff',2.4) # one unbroken line of handwriting round the band
    P=[]; rn=random.Random(3)
    for i in range(420): a=2*pi*i/420-pi/2; P.append((math.cos(a)*(R0+.052),math.sin(a)*(R0+.052),-.08+.055*math.sin(i*.9)*(.6+.6*noise.noise(V3((i*.21,2,5))))+.03*math.sin(i*2.1)))
    tube(P,.012,ink,6)
    rnd=random.Random(8)
    for i in range(34): # salt towers, tallest behind the mouth
        a=2*pi*i/34-pi/2+rnd.uniform(-.06,.06); f=max(0,math.cos(a+pi/2)); h=(.18+.75*f**2.5+.30*rnd.random())*(1 if i%2 else .62); w=rnd.uniform(.055,.10)*(1+.4*f); bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; b=o.modifiers.new('b','BEVEL'); b.width=.06; b.segments=1; o.scale=(w*1.6,w*1.6,h); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); bpy.ops.object.modifier_apply(modifier='b') if 0 else None; o.data.materials.append(sa); xf(o,(math.cos(a)*(R0-.0),math.sin(a)*(R0-.0),.08+h/2),(rnd.uniform(-.14,.14)-math.sin(a)*-.12,rnd.uniform(-.14,.14)+math.cos(a)*.14,a+rnd.uniform(-.4,.4)))
    # a gold mouth, open, still speaking light
    y=-R0-.1; g=L['gold']
    skin([tube([(-.36,y+.05,-.02),(-.2,y-.05,.12),(-.06,y-.09,.15),(0,y-.09,.11),(.06,y-.09,.15),(.2,y-.05,.12),(.36,y+.05,-.02)],[.03,.065,.075,.07,.075,.065,.03]),tube([(-.36,y+.05,-.02),(-.2,y-.06,-.17),(0,y-.10,-.24),(.2,y-.06,-.17),(.36,y+.05,-.02)],[.03,.075,.1,.075,.03])],g,.016,5); ball((0,y+.02,-.03),.17,lum('#58d8ff',3,'#f0ffff'),s=(1.45,.4,.75)); light((0,y-.4,-.02),1.6,'#58d8ff')
    for x in(-.12,-.04,.04,.12): plate([(x-.035,.075),(x+.035,.075),(x+.03,-.0),(x-.03,-.0)],L['bone'],.02,.012,p=(0,y-.02,0))
    for k,l in((-1,.3),(1,.42),(-.55,.5),(.62,.62)): a=-pi/2+k*.62; p=(math.cos(a)*(R0+.05),math.sin(a)*(R0+.05),-.32); chain([p,(p[0],p[1],-.32-l*.7)],.1,sil,.016); salt((p[0],p[1],-.36-l*.75),.03,3,sa,.055,int(l*50))
    return (.3,.03,.2)
def u14(): # Mourner's Veil
    L=start(); bk=clothm('bk','#2c3550','#0c1020','#8fa4dc',cav='#04060c'); la=bpy.data.materials.new('lace'); la.use_nodes=True; N,K,p=nodes(la); p.inputs['Base Color'].default_value=rgb('#39466e'); p.inputs['Roughness'].default_value=.5; tc=N.new('ShaderNodeTexCoord'); v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=13; K.new(tc.outputs['Object'],v.inputs['Vector']); r=N.new('ShaderNodeMapRange'); K.new(v.outputs['Distance'],r.inputs[0]); r.inputs[1].default_value=.05; r.inputs[2].default_value=.075; r.inputs[3].default_value=1; r.inputs[4].default_value=.34; K.new(r.outputs[0],p.inputs['Alpha']); sv=M('sv','#c8d2dc','#5a6a78',1,.26,'#ffffff',1)
    hoodshell(bk,.8); VO(L,(0,.1,.2),.52,(.92,.9,1.35))
    # silver mantilla comb
    for i in range(9): a=pi*(.12+.76*i/8); x,z=math.cos(a),math.sin(a); tube([(x*.34,.05,.92+z*.1),(x*.62,.12,1.05+z*.40),(x*.60,.12,1.12+z*.62)],[.03,.045,.012],sv); ball((x*.62,.10,1.10+z*.70),.045,L['pearl'],seg=16)
    tube([(math.cos(a)*.45,.02,.92+math.sin(a)*.26) for a in np.linspace(.1,pi-.1,14)],.045,sv)
    # the veil hangs where a face would be
    def vw(P,a,t): return P+V3((.05*math.sin(a*14+t*2)*t,.05*math.sin(a*11)*t,-.10*abs(math.sin(a*7))*t**6))
    s=shell([(1.02,.30,.30,-.10),(.7,.50,.56,-.08),(.2,.60,.66,-.06),(-.4,.70,.72,-.05),(-1.05,.86,.82,-.02)],la,arc=(-pi/2-1.25,-pi/2+1.25),seg=120,th=.008,warp=vw,ang=80); tube([(math.cos(a)*.88+.05*math.sin(a*14+2),-.02+math.sin(a)*.84+.05*math.sin(a*11),-1.06-.10*abs(math.sin(a*7))) for a in np.linspace(-pi/2-1.25,-pi/2+1.25,90)],.022,sv,8)
    # two lines of light where she has been crying
    t=lum('#8fa2ff',3,'#f0f2ff')
    for k in(-1,1): ball((k*.21,-.60,.34),.055,t,s=(1.5,.6,.7)); tube([(k*.21,-.655,.32),(k*.225,-.71,.05),(k*.215,-.75,-.22-.2*(k>0))],[.012,.022,.03],t); ball((k*.215,-.76,-.30-.2*(k>0)),.05,t,s=(1,1,1.5),seg=16)
    light((0,-1.1,.25),1.4,'#8fa2ff'); m=cloth([(-.5,.55),(-.7,.8),(-1.0,.98)],bk,10,.06,.3,4,sy=.7); m.modifiers[0].thickness=.04
    lathe([(0,0),(.12,0),(.14,.03),(.1,.06),(0,.07)],sv,24,(.34,-.62,.86),(pi/2-.3,0,.4)); [xf(ball((0,0,0),.11,bk,s=(.55,.35,1)),(.34+math.cos(a)*.12,-.62,.86+math.sin(a)*.12),(0,-a+pi/2,0)) for a in np.linspace(0,2*pi,6)[:-1]]
    return (.08,0,.3)
def u15(): # The Unlit Lantern
    L=start(); ir,br=L['dark'],L['bronze']; gl=bpy.data.materials.new('sg'); gl.use_nodes=True; N,K,p=nodes(gl); p.inputs['Base Color'].default_value=rgb('#0a0f14'); p.inputs['Roughness'].default_value=.08; p.inputs['Coat Weight'].default_value=1; p.inputs['Alpha'].default_value=.22
    lathe([(.0,1.02),(.14,1.0),(.20,.88),(.34,.80),(.70,.60),(.78,.50),(.74,.46),(.5,.5),(0,.5)],ir,8,ang=20); lathe([(.12,.98),(.17,1.0),(.17,1.12),(.24,1.16),(.12,1.26),(0,1.27)],br,32)
    for a in np.linspace(0,2*pi,9)[:-1]: a+=pi/8; tube([(math.cos(a)*.20,math.sin(a)*.2,.90),(math.cos(a)*.74,math.sin(a)*.74,.53)],.028,br,8)
    lathe([(.60,-.52),(.72,-.54),(.76,-.46),(.62,-.40)],ir,8,ang=20); lathe([(.56,.5),(.66,.5),(.66,.42),(.56,.42)],br,8,ang=20); lathe([(.58,-.42),(.6,-.42),(.6,.45),(.58,.45)],gl,8,ang=10)
    for a in np.linspace(0,2*pi,9)[:-1]: a+=pi/8; tube([(math.cos(a)*.645,math.sin(a)*.645,-.46),(math.cos(a)*.645,math.sin(a)*.645,.46)],.042,ir,10)
    for z in(-.1,.16): lathe([(.62,z-.022),(.665,z-.022),(.665,z+.022),(.62,z+.022)],ir,8,ang=20)
    VO(L,(0,.2,0),.46,(1,.6,1)); em=lum('#ff8a2a',3,'#ffe6b0'); ball((0,-.12,-.18),.05,em,s=(1,1,1.5)); [ball((k*.22,-.50,.045),.085,em,s=(1.7,.5,.62),rot=(0,k*.25,0)) for k in(-1,1)]; light((0,-.75,-.0),1.6,'#ff8a2a'); light((0,-.2,-.1),1.2,'#ff8a2a')
    sm=lum('#8f7fc4',1.4,'#c8bcf0'); tube([(0,-.1,1.25),(.12,-.1,1.45),(-.10,-.1,1.62),(.06,-.1,1.86)],[.05,.075,.05,.006],sm)
    # carrying ring, neck guard, chain
    tube([(-.76,0,.5),(-.98,0,.95),(-.62,0,1.5),(0,0,1.7),(.62,0,1.5),(.98,0,.95),(.76,0,.5)],.036,br); [ball((k*.77,0,.5),.07,br,seg=16) for k in(-1,1)]
    for i in range(3): lathe([(.60+.10*i,-.52-.15*i),(.70+.12*i,-.66-.15*i),(.72+.12*i,-.64-.15*i),(.62+.1*i,-.50-.15*i)],ir,64); torus((0,0,-.65-.15*i),.71+.12*i,.022,br)
    barnacles((-.55,-.62,-.84),.2,9,L['barn'],(-.5,-1,.4),.07,3); salt((.5,-.62,-.80),.16,10,L['salt'],.04,3,(.5,-1,.4)); weed([(-.5,-.45,.62),(-.68,-.6,.3),(-.58,-.66,-.05),(-.72,-.66,-.4)],.08,L['kelp'],2)
    return (.14,.05,.2)
def u16(): # Coat of Several
    L=start(); C=['#e09458','#93b05a','#f4dcae','#b87884','#c8ccb0','#7a746a']; pm=patch('hides',C,2.3,.5,'#0a0c06',.6,wet=.3); pm2=patch('hides2',C[::-1],2.8,.5,'#0a0c06',.6,wet=.3); gr=lum('#9be03a',2.2)
    b=torso(L,pm,1.0); sk=cloth([(-.4,.52),(-.8,.68),(-1.2,.9)],pm2,7,.07,.5,6,sy=.72); sk.modifiers[0].thickness=.05
    A=[tube([(k*.5,.04,.62),(k*.86,.0,.40),(k*(1.02+.06*(k>0)),-.12,-.02),(k*1.02,-.24,-.48-.1*k)],[.22,.22,.19,.21],[pm2,pm][k>0]) for k in(-1,1)]; [torus((k*1.02,-.25,-.48-.1*k),.2,.05,M('fur','#b9a88c','#5b4a38',0,.9,bump=1,scale=20),(.25,0,0)) for k in(-1,1)]
    # three collars from three owners
    for i,(m,r0) in enumerate(((L['leather'],.60),(clothm('cl2','#7a8f5a','#2c3a20'),.50),(L['bone'],.40))): shell([(.62+.10*i,r0,r0*.72,.05),(.80+.14*i,r0*.98,r0*.74,.08),(.98+.17*i,r0*1.16,r0*.9,.12)],m,arc=(-pi/2+.55+.1*i,1.5*pi-.55-.1*i),th=.05,seg=60,warp=lambda P,a,t:P+V3((0,0,.05*math.sin(a*6+i*2)*t)))
    VO(L,(0,.07,.82),.3,(1.05,.85,.35)); upd(); T=bvh(allmesh())
    for P in([(-.40,.62),(-.16,.2),(-.3,-.2),(-.1,-.62),(-.26,-1.05)],[(.46,.5),(.2,.12),(.42,-.3),(.3,-.75),(.46,-1.1)],[(-.52,-.1),(-.15,-.02),(.2,.12),(.5,.05)]): q=drape(T,P,.02,14); tube(q,.022,gr,8); stitches(q[::2],L['rope'],0,.10,.016,.07)
    # odd buttons that watch you, a hand for a clasp
    for x,z,r in((-.02,.42,.085),(.04,-.36,.07),(-.44,-.6,.06),(.12,-.72,.075)): p=onf(T,x,z,.02); ball(p,r,L['bone'],s=(1,.6,1),seg=20); ball(p+V3((0,-r*.5,0)),r*.5,gr,s=(1,.5,1),seg=14); ball(p+V3((0,-r*.72,0)),r*.2,L['void'],s=(.7,.5,1.6),seg=10)
    n0=set(allmesh()); hand(L['bone'],curls=[.5,.5,.55,.6],seg=True,wrist=.45,r=.9); M_=Matrix.LocRotScale(V3((.30,-.62,.10)),Euler((0,-1.15,0)),V3((.42,.42,.42))); [(o.data.transform(M_@o.matrix_world),setattr(o,'matrix_world',Matrix.Identity(4))) for o in set(allmesh())-n0]
    light((0,-1.2,.1),1.6,'#9be03a'); tube([(-.5,-.3,.4),(-.62,-.45,.1),(-.55,-.5,-.2)],.02,L['rope'])
    return (.08,0,.26)
def u17(): # Home by Supper
    L=start(); ir,br,wo=L['iron'],L['bronze'],L['wood']; body=torso(L,ir,1.06,.026); wm=lum('#ffb340',3,'#fff0b8'); cl=bpy.data.materials.new('ging'); cl.use_nodes=True; N,K,p=nodes(cl); tc=N.new('ShaderNodeTexCoord'); ck=N.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value=11; ck.inputs[1].default_value=rgb('#f2e8d4'); ck.inputs[2].default_value=rgb('#c8483a'); K.new(tc.outputs['Object'],ck.inputs[0]); K.new(ck.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.8
    # a front door with the light on
    y=-.62; plate([(-.24,-.42),(.24,-.42),(.24,.16),(.17,.32),(0,.40),(-.17,.32),(-.24,.16)],br,.10,.035,flat=.05,p=(0,y+.06,.10)); plate([(-.18,-.38),(.18,-.38),(.18,.14),(.12,.26),(0,.32),(-.12,.26),(-.18,.14)],wo,.10,.02,flat=.05,p=(0,y+.02,.10)); 
    for x in(-.075,.075):
        for z in(.12,.27): plate([(x-.06,z-.065),(x+.06,z-.065),(x+.06,z+.065),(x-.06,z+.065)],wm,.03,.01,p=(0,y-.08,0))
    ball((.12,y-.12,-.02),.032,L['gold'],seg=14); torus((0,y-.12,-.10),.05,.013,L['gold'],(pi/2,0,0),seg=20); light((0,y-.4,.2),2.4,'#ffb340'); lathe([(.0,0),(.34,0),(.36,.05),(.3,.08),(0,.08)],L['stone'],32,(0,y+.1,-.40))
    for i in range(-2,3): plate([(i*.10-.045,0),(i*.10+.045,0),(i*.10+.045,.05),(i*.10-.045,.05)],L['stone'],.05,.01,p=(0,y-.2,-.47)) if 0 else None
    # shoulders are the two sides of the roof
    sl=M('slate','#5e7f8c','#23363f',0,.45,'#c8e4ea',.9,wet=.4,bump=.4,scale=6)
    for k in(-1,1):
        for r_ in range(5):
            for c_ in range(5):
                q=plate([(-.12,.15),(.12,.15),(.115,-.09),(.06,-.15),(-.06,-.15),(-.115,-.09)],sl,.024,.014); d=V3((k*.80,0,-.60)); n=V3((k*.5,-.55,.667)).normalized(); w=n.cross(-d).normalized(); u=(c_-2+.5*(r_%2))*.21; mm=Matrix((w,-n,-d)).transposed().to_4x4(); mm.translation=V3((k*.34,-.02,.98))+d*(.20*r_)+w*(-k*u)*1.0+n*(.03-.012*r_); q.data.transform(mm)
        tube([(k*.05,-.40,.78),(k*.98,-.46,.12)],.045,wo)
    lathe([(.11,0),(.13,.0),(.13,.34),(.17,.36),(.17,.44),(.10,.44)],L['stone'],4,(.66,.12,.84),(0,0,pi/4)); tube([(.66,.12,1.26),(.72,.1,1.42),(.62,.1,1.55),(.72,.1,1.74)],[.05,.07,.06,.006],lum('#ffcf8a',1.2))
    # napkin at the collar, spoon and fork through the belt
    VO(L,(0,.07,.90),.28,(1.05,.85,.35)); c=cloth([(.98,.30),(.90,.42),(.74,.50)],cl,7,.03,.1,2,sy=.8,seg=100,rows=20); c.modifiers[0].thickness=.03; q=plate([(-.24,.12),(.24,.12),(0,-.22)],cl,.02,.012); xf(q,(0,-.50,.70),(-.35,0,0))
    lathe([(.56,-.08),(.60,-.08),(.61,0),(.60,.08),(.56,.08)],L['leather'],64,(0,.04,-.62),s=(1.03,.75,1))
    for k in(-1,1): tube([(k*.30,-.52,-.88),(k*.08,-.54,-.62),(-k*.12,-.54,-.42)],[.022,.018,.022],br)
    ball((-.33,-.53,-.93),.085,br,s=(.85,.4,1.2)); [tube([(.30+x,-.53,-.88),(.335+x*1.4,-.54,-.98),(.36+x*1.4,-.54,-1.09)],[.014,.016,.006],br,6) for x in(-.04,0,.04)]
    for i in range(5): x=-.52+i*.26; xf(plate([(-.15,.2),(.15,.2),(.16,-.24),(-.16,-.24)],ir,.05,.04),(x,-.40+.5*x*x,-.90),(-.12,0,x*1.1))
    barnacles((-.36,-.5,-.22),.12,7,L['barn'],size=.05,seed=3); salt((.42,-.48,-.3),.1,7,L['salt'],.03,2)
    return (.1,0,.26)
def u18(): # The Sea Went Around
    L=start(); c=clothm('sw','#c8b88e','#6e5a3c','#fff0c8'); sea=water('#0f7fa4','#d8fbff',.28); dry=lum('#ffc36a',2.4,'#fff4d4'); foam=M('foam','#ffffff','#bfe8ee',0,.5,None,0,cav='#4fa8ba',bump=.8,scale=18,sss=.3)
    torso(L,c,.88); o=cloth([(-.1,.48),(-.5,.54),(-1.0,.66),(-1.5,.78)],c,9,.06,.1,3,sy=.72); o.modifiers[0].thickness=.04; VO(L,(0,.05,.86),.27,(1.05,.85,.4)); lathe([(.32,0),(.36,.02),(.34,.14),(.30,.16)],L['gold'],48,(0,.05,.78),(.1,0,0),(1.05,.85,1))
    plate([(0,.62),(.05,.3),(.05,-.4),(.13,-1.46),(-.13,-1.46),(-.05,-.4),(-.05,.3)],dry,.02,.015,p=(0,-.60,0),rot=(.06,0,0)); light((0,-1.2,-.3),2.6,'#ffc36a',.1); tube([(0,-.55,.62),(0,-.60,.70)],.03,L['gold'])
    # two walls of water standing back from him
    for k in(-1,1): tube([(k*.46,.05,.66),(k*.62,-.02,.36),(k*.60,-.16,.02),(k*.52,-.34,-.24)],[.2,.19,.19,.22],c); torus((k*.51,-.35,-.26),.21,.035,L['gold'],(.5,0,0))
    for k in(-1,1):
        O=[tube([(k*.62,-.35,-1.50),(k*.80,-.42,-.9),(k*.90,-.38,-.2),(k*.98,-.30,.45),(k*1.10,-.28,.95),(k*1.42,-.34,1.02),(k*1.55,-.40,.78),(k*1.42,-.44,.62)],[.30,.30,.26,.25,.22,.16,.10,.04]),tube([(k*.62,.0,-1.50),(k*.86,-.05,-.7),(k*.95,.0,.0),(k*1.12,.05,.5),(k*1.40,.0,.62)],[.34,.32,.26,.18,.06]),tube([(k*.8,-.2,-1.5),(k*1.10,-.25,-1.0),(k*1.30,-.25,-.45),(k*1.55,-.28,-.35),(k*1.62,-.3,-.52)],[.26,.24,.18,.1,.03])]
        skin(O,sea,.03,5,.06,3,2+k)
        rnd=random.Random(3+k)
        for P in([(k*1.10,-.42,1.12),(k*1.42,-.46,1.14),(k*1.60,-.50,.86),(k*1.46,-.52,.62)],[(k*1.12,-.05,.66),(k*1.42,-.08,.68)],[(k*1.30,-.36,-.32),(k*1.58,-.38,-.28),(k*1.66,-.38,-.54)]):
            for q in spl(P,6): ball(q+V3((rnd.uniform(-.04,.04),rnd.uniform(-.04,.04),rnd.uniform(-.04,.04))),rnd.uniform(.045,.09),foam,seg=14)
        for i in range(7): ball((k*rnd.uniform(1.3,1.85),-.4,rnd.uniform(.3,1.35)),rnd.uniform(.02,.045),foam,seg=10)
    return (.08,0,.12)
def u19(): # Said Twice
    L=start(); c=clothm('st','#7a4fae','#2a1748','#e0c4ff'); c2=clothm('st2','#e6d7b0','#8c7648','#ffffff'); gh=bpy.data.materials.new('gh'); gh.use_nodes=True; N,K,p=nodes(gh); N.clear(); o=N.new('ShaderNodeOutputMaterial'); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.4; e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=rgb('#c98cff'); e.inputs[1].default_value=1.15; t=N.new('ShaderNodeBsdfTransparent'); mx=N.new('ShaderNodeMixShader'); r=N.new('ShaderNodeMapRange'); K.new(w.outputs['Facing'],r.inputs[0]); r.inputs[3].default_value=.10; r.inputs[4].default_value=.95; K.new(r.outputs[0],mx.inputs[0]); K.new(t.outputs[0],mx.inputs[1]); K.new(e.outputs[0],mx.inputs[2]); K.new(mx.outputs[0],o.inputs[0])
    def rb(a,b,tr):
        n0=set(allmesh()); torso(L,a,.88); q=cloth([(-.1,.47),(-.45,.55),(-.9,.76),(-1.4,.95)],a,8,.08,.12,3,sy=.72); q.modifiers[0].thickness=.04
        for k in(-1,1): tube([(k*.5,.05,.66),(k*.76,.0,.42),(k*.90,-.10,.08)],[.21,.2,.2],a); s=cloth([(.22,.2),(-.1,.27),(-.42,.40),(-.66,.48)],a,7,.04,.15,5+k,sy=.7,seg=90,rows=30); s.modifiers[0].thickness=.035; xf(s,(k*.92,-.12,.02),(-.15,-k*.3,0)); xf(torus((0,0,0),.26,.04,tr,(0,0,0),(1,.74,1)),(k*.92,-.12,.02),(-.15,-k*.3,0))
        shell([(.72,.40,.33,.06),(.95,.46,.38,.08),(1.16,.60,.5,.12)],b,arc=(-pi/2+.6,1.5*pi-.6),th=.045,seg=60); lathe([(.5,-.08),(.53,-.07),(.53,.07),(.5,.08)],b,64,(0,.03,-.2),s=(1.0,.78,1)); return set(allmesh())-n0
    A=rb(c,c2,L['gold']); VO(L,(0,.05,.84),.27,(1.05,.85,.4)); G=rb(gh,gh,gh)
    for q in G: q.location=q.location+V3((.52,.75,.26))
    # two speaking bells, joined by one ribbon of sound
    vi=lum('#c98cff',3,'#fff0ff')
    for x,z in((-.17,.40),(.19,.32)): xf([lathe([(0,.20),(.05,.20),(.085,.12),(.10,-.02),(.16,-.12),(.15,-.13),(.08,-.02),(0,.12)],L['gold'],32),torus((0,0,.22),.035,.014,L['gold'],(pi/2,0,0)),ball((0,0,-.13),.055,vi),torus((0,0,-.20),.20,.012,vi)],(x,-.72,z),(.15,.18 if x<0 else -.18,0)); tube([(x*.5,-.46,.68),(x,-.66,z+.23)],.016,L['gold'])
    [tube([(-.02,-.50,-.32),(k*.10,-.56,-.62),(k*.05,-.62,-.95),(k*.16,-.72,-1.3)],[.05,.045,.045,.05],c2) for k in(-1,1)]; light((0,-1,.4),1.5,'#c98cff'); [torus((0,-.62-.03*i,-.55-.28*i),.06,.016,vi,(pi/2,0,0),seg=20) for i in range(3)]
    return (.08,0,.10)
def u44(): # Coin for the Eyes
    L=start(); go,le=L['gold'],L['dleather']; R0=.8; G=M('coin','#ffc44a','#9a6414',1,.25,'#fff0b0',1,cav='#2a1804',bump=.15,scale=6)
    lathe([(R0-.04,-.13),(R0+.02,-.15),(R0+.04,-.12),(R0+.04,.12),(R0+.02,.15),(R0-.04,.13)],le,96); [torus((0,0,z),R0+.03,.024,go,seg=96) for z in(-.15,.15)]
    for k in(-1,1):
        a=-pi/2+k*.48; n=V3((math.cos(a),math.sin(a),0)); n0=set(allmesh())
        lathe([(0,0),(.36,0),(.385,.02),(.385,.07),(.35,.09),(.315,.07),(0,.07)],G,48)
        # a drowned king's profile, worn smooth, with one lit slot
        for i in range(28): b=2*pi*i/28; ball((math.cos(b)*.35,math.sin(b)*.35,.09),.016,G,seg=8)
        lathe([(.0,.07),(.20,.07),(.19,.10),(.0,.115)],G,32,s=(1.25,.62,1)); ball((0,0,.115),.115,lum('#ffb52e',3,'#fff6c8'),s=(1.3,.45,.35)); [tube([(math.cos(b)*.23*1.05,math.sin(b)*.2,.075),(math.cos(b)*.31,math.sin(b)*.30,.08)],[.016,.006],G,6) for b in np.linspace(0,2*pi,17)[:-1]]
        q=n.to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=n*(R0+.04); [(o.data.transform(q@o.matrix_world),setattr(o,'matrix_world',Matrix.Identity(4))) for o in set(allmesh())-n0]; p=n*(R0+.5); light(tuple(p),1.4,'#ffb52e')
        # tears of small change on chains
        for j,(da,l) in enumerate(((-.16,.55),(.0,.85),(.16,.42))): b=a+da; s=V3((math.cos(b)*(R0+.09),math.sin(b)*(R0+.09),-.36)); chain([s,s+V3((0,0,-l*.75))],.085,go,.014); c_=lathe([(0,-.014),(.085,-.014),(.095,0),(.085,.014),(0,.014)],G,24); xf(c_,s+V3((0,-.01,-l*.75-.09)),(pi/2,0,.3*j))
    # laurel of bone at the brow, tied at the back
    for i in range(16):
        a=pi*(.02+.96*i/15); 
        if i in(0,15): continue
        n=V3((math.cos(a),math.sin(a),0)); tube([n*(R0+.02)+V3((0,0,.12)),n*(R0+.10)+V3((0,0,.30)),n*(R0+.06)+V3((0,0,.46+.10*(i%2)))],[.03,.055,.008],go,10)
    for i in range(-2,3): a=-pi/2+i*.13; n=V3((math.cos(a),math.sin(a),0)); tube([n*(R0+.03)+V3((0,0,.14)),n*(R0+.10)+V3((0,0,.40)),n*(R0+.02)+V3((0,0,.78-.12*abs(i)))],[.045,.06,.008],go,10)
    barnacles((-.70,-.44,.0),.1,6,L['barn'],(-1,-.7,0),.045,3); salt((.72,-.42,.02),.08,7,L['salt'],.03,2,(1,-.7,0))
    return (.26,0,.14)
def u45(): # Dead Man's Dice
    L=start(); c=clothm('dd','#4f7a4a','#16281c','#b4e09a'); lin=clothm('dl','#c9a24a','#5e4416','#fff0b0'); s,br=hoodshell(c,.85,seed=2,peak=(1.22,.52)); VO(L,(0,.12,.22),.54,(.95,.86,1.35)); [tube(P,[.05,.075,.08,.085,.085,.08],lin) for P in br]
    pip=lum('#7dffb0',3,'#f0fff4')
    def die(p,rot,s_,faces):
        n0=set(allmesh()); bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; b=o.modifiers.new('b','BEVEL'); b.width=.12; b.segments=4; bpy.ops.object.modifier_apply(modifier='b'); o.data.materials.append(M('jetd','#1f3a34','#0a1614',0,.18,'#b8f4d4',1,wet=1,bump=.08)); sharp(o,40); PP={1:[(0,0)],2:[(-.24,.24),(.24,-.24)],3:[(-.25,.25),(0,0),(.25,-.25)],4:[(-.23,-.23),(.23,.23),(-.23,.23),(.23,-.23)],5:[(-.25,-.25),(.25,.25),(-.25,.25),(.25,-.25),(0,0)],6:[(-.22,-.27),(-.22,0),(-.22,.27),(.22,-.27),(.22,0),(.22,.27)]}
        for d,n in zip(((0,-1,0),(0,0,1),(1,0,0),(-1,0,0)),faces):
            q=V3(d).to_track_quat('Z','Y'); [ball(V3(d)*.5+q@V3((u,v,0)),.105,pip,s=(1,1,1),seg=14) for u,v in PP[n]]
        M_=Matrix.LocRotScale(V3(p),Euler(rot),V3((s_,)*3)); [(o.data.transform(M_@o.matrix_world),setattr(o,'matrix_world',Matrix.Identity(4))) for o in set(allmesh())-n0]
    die((-.21,-.50,.24),(.12,-.22,.22),.27,(1,6,4,2)); die((.22,-.50,.22),(-.05,.3,-.2),.27,(1,5,3,2)); light((0,-.95,.24),1.6,'#7dffb0')
    m=cloth([(-.42,.5),(-.56,.74),(-.8,1.02),(-1.1,1.12)],c,10,.06,.42,4,sy=.72); m.modifiers[0].thickness=.04; m2=cloth([(-.4,.53),(-.52,.70),(-.66,.86)],lin,12,.05,.3,7,sy=.76); m2.modifiers[0].thickness=.035
    for i in range(6): # a grin of teeth on a cord
        a=-pi/2+(i-2.5)*.21; tube([(math.cos(a)*.60,math.sin(a)*.56,-.42-.10*math.cos((i-2.5)*.7)),(math.cos(a)*.66,math.sin(a)*.66,-.62-.10*math.cos((i-2.5)*.7))],[.05,.01],L['bone'],8)
    chain([(.40,-.66,-.62),(.52,-.8,-.9)],.09,L['gold'],.016); die((.54,-.84,-1.06),(.5,.4,.5),.2,(6,3,5,2)); chain([(-.36,-.66,-.62),(-.44,-.8,-.8)],.09,L['gold'],.016); die((-.46,-.84,-.95),(-.3,.7,.2),.2,(4,1,2,5))
    return (.1,.0,.24)
def u46(): # Emptied Vessel
    L=start(); po=M('porc','#e8eef0','#a7bcc8',0,.2,'#ffffff',.6,cav='#24485a',bump=.04,scale=3,wet=1,sss=.1); bl=M('blue','#2f62a8','#173a70',0,.25,None,0,wet=1,bump=.05); go=L['gold']; li=lum('#7fe4ff',3,'#f4ffff')
    pr=[(1.02,.42,.34,.02),(.90,.30,.25,.02),(.72,.40,.32,.02),(.48,.74,.50,.02),(.10,.66,.48,.02),(-.30,.46,.38,.02),(-.60,.50,.42,.02),(-1.05,.70,.58,.02),(-1.42,.80,.66,.02)]
    b=shell(pr,po,th=.05,seg=140); 
    # a hole where the heart should be, broken edges, nothing in it but light
    rn=random.Random(5); hole=[(.10+math.cos(a)*(.24+rn.uniform(-.07,.08)),.28+math.sin(a)*(.26+rn.uniform(-.08,.08))) for a in np.linspace(0,2*pi,13)[:-1]]; cut(b,plate(hole,None,.6,.004,p=(0,-.7,0))); b.data.materials.clear(); b.data.materials.append(po); sharp(b,35); ball((.05,.12,.25),.33,li,s=(1.1,.5,1.1)); light((.1,-.75,.3),2.0,'#7fe4ff')
    q=ball((0,.02,1.0),.36,li,s=(1.1,.9,.12)); upd(); T=bvh(b)
    tube([p for p in [onf(T,x*1.0+.0,z,.012) for x,z in hole+hole[:1]] if p] or [(0,0,0),(0,0,.1)],.022,go,8) if 0 else None
    def ringz(z,m,r,k=0):
        i=max(j for j in range(len(pr)-1) if pr[j][0]>=z); 
        S=spl([V3(a) for a in pr],8); a=min(S,key=lambda v:abs(v[0]-z)) if 0 else None; f=[float(np.interp(-z,[-p[0] for p in pr],[p[j] for p in pr])) for j in(1,2)]; torus((0,.02,z),1,r,m,s=(1,1,1),seg=100); o=bpy.context.object; [setattr(v,'co',V3((v.co.x*1.0,v.co.y,v.co.z))) for v in ()]; o.data.transform(Matrix.Identity(4)); 
        for v in o.data.vertices: R_=math.hypot(v.co.x,v.co.y-.02); c_,s_=v.co.x/R_,(v.co.y-.02)/R_; v.co.x=c_*(f[0]+.045+(R_-1)); v.co.y=.02+s_*(f[1]+.045+(R_-1))
    [ringz(z,go,.028) for z in(.98,-.30)]; [ringz(z,bl,.022) for z in(.66,-1.02,-1.12,-1.36)]
    # blue waves painted round the skirt, gold mending the cracks
    for i in range(9): x=-.6+.15*i; P=drape(T,[(x-.07,-1.30),(x,-1.19),(x+.06,-1.24),(x+.03,-1.28)],.0,8); len(P)>3 and tube(P,.018,bl,8)
    for P in([(.32,.42),(.44,.56),(.40,.70)],[(-.12,.34),(-.30,.42),(-.36,.62),(-.50,.60)],[(.04,.02),(-.04,-.20),(.08,-.42),(.02,-.70),(.16,-.95)],[(-.04,-.20),(-.22,-.34),(-.26,-.62)],[(.34,.18),(.48,.02),(.42,-.12)]): q=drape(T,P,.0,8); len(q)>3 and tube(q,[.022]*(len(q)-1)+[.004],go,8)
    # jug-handle sleeves
    for k in(-1,1): tube([(k*.42,.02,.80),(k*.86,.0,.92),(k*1.16,-.04,.58),(k*1.08,-.08,.10),(k*.74,-.05,-.12),(k*.58,-.02,-.02)],[.09,.115,.12,.115,.10,.07],po,20); [torus(p,r,.022,go,rt) for p,r,rt in(((k*1.16,-.04,.50),.125,(0,0,0)),((k*.70,.0,.90),.115,(0,pi/2-.2*k,0)))]
    for x,z,s_ in((.52,-.02,.07),(.60,-.22,.045),(.44,.56,.05)): xf(plate([(-1,-.6),(.7,-.9),(1,.5),(-.2,1)],po,.2,.1),(x,-.95,z-.05),(.4,.5,x*9),(s_,s_,s_))
    return (.12,0,.12)
def u47(): # Eelskin Coat
    L=start(); ee=M('eel','#1f5a56','#07181c',0,.16,'#9ffbe0',.7,cav='#020808',bump=.12,scale=8,wet=1); be=M('eelb','#c8d8a0','#5f7a50',0,.22,'#ffffff',.5,wet=1,bump=.15,scale=9); fi=M('fin','#2f9c8c','#0c3a3c',0,.35,'#c8fff0',.9,sss=.2,wet=.6,bump=.4,scale=9); li=lum('#d8ff4a',3,'#fbffe0')
    torso(L,ee,.90); s=cloth([(-.35,.49),(-.7,.56),(-1.1,.74),(-1.55,.98)],ee,5,.09,.18,5,sy=.7); s.modifiers[0].thickness=.045
    for k in(-1,1): tube([(k*.48,.05,.62),(k*.78,.0,.34),(k*.92,-.12,-.06),(k*.90,-.26,-.46)],[.20,.19,.16,.15],ee); torus((k*.90,-.27,-.46),.15,.035,be,(.3,0,0)); [xf(plate([(0,-.14),(.22,.02),(.12,.04),(.26,.18),(.10,.14),(0,.20)],fi,.018,.012),(k*.90,-.05,-.02-.22*i),(0,0,0 if k>0 else pi)) for i in range(2)]
    upd(); T=bvh(allmesh()); P=drape(T,[(.03,.70),(.05,.3),(.02,-.1),(.10,-.6),(.05,-1.1),(.16,-1.52)],.02,12); tube(P,.05,be); 
    # the eel is its own collar: it comes round the neck and rests its head on the chest
    VO(L,(0,.06,.84),.27,(1.05,.85,.4)); E=[(.40,-.52,.10),(.52,-.38,.45),(.50,-.12,.82),(.20,.30,1.02),(-.24,.30,1.02),(-.52,-.08,.88),(-.42,-.42,.62),(-.14,-.60,.44)]; tube(E,[.03,.09,.14,.16,.17,.16,.15,.13],ee); skin([ball((-.02,-.66,.36),.17,s=(1.15,.9,.8)),ball((.16,-.72,.26),.12,s=(1.3,.8,.6)),ball((.13,-.70,.17),.09,s=(1.4,.75,.4))],ee,.02,4); [ball((x,-.80,z),.036,li,seg=14) for x,z in((.02,.40),(.12,.36))]; [tube([(.08+.05*i,-.79,.25),(.085+.05*i,-.80,.19)],[.014,.003],L['bone'],6) for i in range(5)]
    q=spl(E,8); 
    for i in range(4,len(q)-8,3): a=q[i]; n=V3((a.x,a.y-.05,0)).normalized(); xf(plate([(0,-.10),(.18,.04),(.22,.16),(.02,.12)],fi,.012,.01),a+V3((0,0,.10)),(0,-pi/2+.3,math.atan2(n.y,n.x)))
    # live spots down the sides
    for k in(-1,1):
        for i in range(8): z=.45-.25*i; x=k*(.36+.02*i+(.06*i*(i>4))*.6); p=onf(T,x,z,.0); p and ball(p,.042-.002*i,li,s=(1,.5,1.5),seg=12)
    light((-.4,-1,-.2),1.1,'#d8ff4a'); light((.4,-1,.2),1.1,'#d8ff4a'); lathe([(.50,-.06),(.53,-.06),(.53,.06),(.50,.06)],be,64,(0,.03,-.34),s=(1.0,.78,1))
    return (.08,0,.26)
def u48(): # Bloodglass Plate
    L=start(); gm=gemmat('#ffb0a0','#e01030','#3a0010',g=2.2,cell=3); dk=L['dark']; go=L['gold']; body=torso(L,dk,1.0,.03); hot=lum('#ff3048',2.6,'#ffd8d0'); upd(); T=bvh(body); rn=random.Random(4)
    def shard(p,d,l,w,seed):
        o=gemcut('kite',gm,1,.45,.45,8,rand=.7,seed=seed); xf(o,(0,0,0),(0,0,0),(w,w,l)); q=V3(d).normalized(); up=V3((0,-1,0)); x=q.cross(-up).normalized(); y=q.cross(x) ; m=Matrix((x,-(x.cross(q)) if 0 else q.cross(x),q)).transposed().to_4x4(); m.translation=V3(p); o.data.transform(m); return o
    # ribs of spilled glass grown out from the breastbone
    for k in(-1,1):
        for i in range(5):
            z=.52-.22*i; x=k*(.25+.02*(2-abs(i-1))); p=onf(T,x,z,.06); p and shard(p,(k*1,.12,.42-.22*i),.36-.03*i,.17,i+10*(k>0))
        for i in range(5): a=.2+.32*i; shard((k*(.74+.16*math.cos(a)),-.06+.10*(i%2),.66+.12*math.sin(a)),(k*math.cos(a)*1.0,-.12,math.sin(a)+.15),.42-.045*abs(i-2)+.12*(i==2),.15,30+i+7*(k>0)); 
        o=shell([(.33,.02,.02,0),(.30,.16,.18,0),(.17,.32,.35,0),(-.02,.40,.43,0)],dk,th=.04,seg=48); xf(o,(k*.74,.03,.56),(0,k*.5,0)); xf(torus((0,0,-.02),.415,.028,go,(0,0,0),(1,1.05,1)),(k*.74,.03,.56),(0,k*.5,0))
    shard((0,-.66,.34),(0,0,-1),.46,.22,77); ball((0,-.86,.40),.07,hot,seg=16); light((0,-1.2,.3),3,'#ff3048',.05)
    # overflow: drips that set hard
    for x,l in((-.16,.34),(-.05,.55),(.08,.42),(.2,.26)): p=onf(T,x,-.16,.03); p and (tube([p,p+V3((0,-.03,-l*.6)),p+V3((0,-.03,-l))],[.045,.032,.05],lum('#ff2038',1.5,'#ff8a90'),10))
    VO(L,(0,.07,.92),.29,(1.05,.85,.35)); lathe([(.36,0),(.33,.12),(.38,.26),(.33,.27),(.28,.1)],dk,64,(0,.07,.76),(.12,0,0),(1.05,.85,1)); torus((0,.04,1.02),.365,.028,go,(.12,0,0),(1.05,.85,1)); lathe([(.54,-.07),(.57,-.07),(.57,.07),(.54,.07)],L['dleather'],64,(0,.04,-.60),s=(1.02,.74,1)); 
    for i in range(7): x=-.54+i*.18; shard((x,-.42+.5*x*x,-.86),(x*.3,-.05,-1),.36+.06*(i%2),.13,50+i)
    return (.08,0,.26)
ALL={f'u{i}':globals()[f'u{i}'] for i in(13,14,15,16,17,18,19,44,45,46,47,48)}
OPT={k:dict(bloom=.35,k=.9) for k in ALL}
