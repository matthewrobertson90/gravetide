from lib import *
from kit import _add
def crag(m,r=.6,seed=1,s=(1,1,1),p=(0,0,0),amt=.3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r); o=bpy.context.object; sd=Vector((seed*3.7,seed*1.9,seed*5.1))
    for v in o.data.vertices: n=v.co.normalized(); v.co=v.co*(1+amt*(noise.noise(n*1.7+sd)*1.1+noise.cell(n*2.4+sd)*.35-.15))
    sm=o.modifiers.new('s','SMOOTH'); sm.iterations=2; act(o); bpy.ops.object.modifier_apply(modifier='s'); _add(o,m); return xf(o,p,(0,0,0),s)
def flamelet(p,h,w,m,lean=0): x,y,z=p; return tube([(x,y,z),(x-lean*.3-w*.3,y,z+h*.35),(x+lean*.4+w*.4,y,z+h*.7),(x+lean,y,z+h)],[w*.7,w,w*.55,.004],m,10)
def cur_kindle():
    L=start(); crag(coal('#ffb45a','#fffbe8',5),.62,1,p=(0,0,.02)); light((0,-1.1,.2),1.20,'#ffcf8a')
    # cradle: a skeletal hand cupping the first coal, crusted white with salt
    for i in range(5):
        a=[-2.5,-1.95,-1.35,-.75,-.15][i]; c,s=math.cos(a),math.sin(a); H=[.25,.5,.62,.52,.3][i]; tube([(c*.18,s*.18,-.95),(c*.6,s*.56,-.72)],[.085,.075],L['bone'],10); P=[(c*.6,s*.56,-.72),(c*.84,s*.78,-.3),(c*.82,s*.76,.1),(c*.62,s*.6,H-.02)]
        for q,t,w in zip(P,P[1:],(.075,.065,.055)): tube([q,(Vector(q)+Vector(t))/2,t],[w*1.25,w*.8,w*1.15],L['bone'],10); ball(t,w*1.3,L['bone'],seg=14)
    for a in(1.0,2.1): c,s=math.cos(a),math.sin(a); tube([(c*.2,s*.2,-.95),(c*.8,s*.76,-.4),(c*.6,s*.6,.2)],[.1,.09,.05],L['bone'])
    lathe([(.0,-.32),(.2,-.3),(.26,-.18),(.2,-.02),(.24,.06),(.12,.1)],L['bone'],20,(0,0,-1.0)); torus((0,0,-1.06),.27,.05,L['gold'])
    fm=lum('#ffb860',2.6,'#fff6da'); [flamelet((x,y,.42+z),h,w,fm,l) for x,y,z,h,w,l in((-.24,-.1,0,.55,.1,-.1),(.02,-.05,.08,.85,.13,.08),(.27,-.08,-.02,.5,.09,.1))]
    salt((-.1,-.3,-.95),.3,26,L['salt'],.075,2,(0,-1,.2)); salt((.62,-.45,-.55),.12,8,L['salt'],.05,3); return (.12,0,.1)
def cur_flux():
    L=start(); crag(coal('#39b8ff','#f0fdff',5),.5,2); light((0,-1,.1),1.05,'#7fdcff')
    # three gimbal rings knocked out of true: something that never sits still
    for r,rot,m,w in((.98,(1.2,.35,0),'iron',.085),(.82,(.5,-.6,.3),'gold',.07),(.7,(1.9,.2,1.0),'iron',.06)):
        lathe([(r-.035,-w),(r+.03,-w),(r+.045,0),(r+.03,w),(r-.035,w)],L[m],72,rot=rot)
        for i in range(10): a=2*pi*i/10; q=Euler(rot).to_matrix()@Vector((math.cos(a)*(r+.045),math.sin(a)*(r+.045),0)); rivet(q,.032,L['gold' if m=='iron' else 'bronze'],q)
    for k in(-1,1): ball((0,0,k*1.02),.12,L['gold'],seg=16)
    cr=gemmat('#ffffff','#a8ecff','#2a7fb0',g=1.5)
    for i,q in enumerate([(-.6,-.55,.5),(.7,-.45,.42),(.55,-.6,-.55),(-.75,-.4,-.35)]): o=hull([(0,0,.38),(.07,.0,.1),(-.05,.05,.1),(-.05,-.06,.1),(0,0,-.05)],cr); paint(o,i); xf(o,q,Vector(q).to_track_quat('Z','Y').to_euler())
    salt((-.55,-.65,-.62),.24,20,L['salt'],.07,2,(-.5,-1,-.5)); salt((.75,-.2,.6),.16,9,L['salt'],.055,4,(1,-.4,.6)); return (.15,0,.2)
def cur_graft():
    L=start(); crag(coal('#74d236','#f8ffe0',5,3),.56,3,s=(.92,.92,1.2),p=(0,0,-.12)); light((0,-1.1,0),1.05,'#9be36b')
    # strangling vine cage that has begun to sprout
    for k in range(3):
        P=[]
        for i in range(12): t=i/11; a=2*pi*k/3+t*5.2; r=.18+.5*math.sin(pi*(.1+.84*t)); P.append((math.cos(a)*r,math.sin(a)*r,-.98+1.72*t))
        tube(P,[.07+.035*math.sin(pi*i/11) for i in range(12)],L['drift' if k==1 else 'wood'],10)
        for i in range(2,11,2): q=Vector(P[i]); d=Vector((q.x,q.y,.25)).normalized(); tube([q,q+d*.12,q+d*.24+Vector((0,0,.06))],[.045,.03,.004],L['bone'],8)
    tube([(0,0,.6),(.05,0,.88),(-.02,0,1.05)],[.1,.06,.045],L['wood'])
    lf=M('leaf','#9be36b','#3c7a2a',0,.4,'#e6ffb8',.8,bump=.5,scale=8,sss=.2,wet=.6,emit='#6fbf3a',estr=.25)
    for a,l,z in((.5,.72,.28),(2.7,.68,.3),(-1.5,.42,.5)): d=Vector((math.cos(a),math.sin(a)*.6,0)); b=Vector((0,0,1.0)); weed([b,b+d*l*.45+Vector((0,-.04,z)),b+d*l*.8+Vector((0,-.06,z*.95)),b+d*l+Vector((0,-.05,z*.5))],.17,lf,3,.025,.25)
    for a in np.linspace(-2.9,-.2,5): tube([(math.cos(a)*.1,math.sin(a)*.1,-.92),(math.cos(a)*.34,math.sin(a)*.34,-1.08),(math.cos(a+.3)*.55,math.sin(a+.3)*.5,-1.12),(math.cos(a+.2)*.7,math.sin(a+.2)*.6,-1.3)],[.08,.06,.04,.008],L['wood'],8)
    salt((-.28,-.42,-.75),.2,16,L['salt'],.06,2); salt((.42,-.35,-.62),.12,8,L['salt'],.05,3); return (.12,0,.1)
def cur_sever():
    L=start(); m=coal('#ff3040','#ffe6d8',5)
    for k in(-1,1):
        o=crag(m,.62,4); cut(o,plate([(0,2),(k*-3,2),(k*-3,-2),(0,-2)],None,3,.001)); o.data.materials.clear(); o.data.materials.append(m); xf(o,(k*.2,0,0),(0,k*.12,0))
    light((0,-1,.1),1.20,'#e8505b')
    # an executioner's wedge driven clean through
    blade([(-1.28,-.03,.03,.03),(-.9,-.14,.14,.07),(-.2,-.17,.17,.08),(.5,-.2,.2,.08),(.62,-.21,.21,.08)],L['steel'],10,.7,.05,2,.3); xf(plate([(-.42,.0),(-.3,.16),(.3,.16),(.42,.0),(.3,-.12),(-.3,-.12)],L['gold'],.14,.05),(0,0,.72)); tube([(0,0,.8),(0,0,1.18)],[.085,.075],L['dleather']); wrap([(0,0,.84),(0,0,1.14)],[.085,.08],L['gold'],4,.02); ball((0,0,1.26),.12,L['gold'],s=(1,1,.9),seg=20)
    for k in(-1,1):
        tube([(k*.5,-.02,-.98),(k*.98,-.05,-.55),(k*1.1,-.05,.05),(k*.92,-.08,.62),(k*.55,-.12,.88)],[.05,.12,.13,.1,.01],L['iron'])
        for i in range(4):
            a=[-.62,-.2,.22,.6][i]; x=1.06-.35*a*a; tube([(k*x,-.05,a),(k*(x-.2),-.1,a+.02),(k*(x-.36),-.16,a+.03)],[.06,.045,.006],L['bone'],8)
            if i<3: torus((k*x,-.05,a+.18),.13,.025,L['gold'])
    chain([(-.5,-.05,-.95),(-.1,-.25,-1.12),(.5,-.05,-.95)],.2,L['iron'],.035)
    salt((-.75,-.2,-.72),.2,14,L['salt'],.06,2); salt((.9,-.18,.35),.14,9,L['salt'],.05,3); return (.1,.16,.2)
def cur_radiant():
    L=start(); go=L['gold']; crag(coal('#ffcc20','#fffde0',5.5),.52,5,p=(0,-.08,0)); light((0,-1.1,0),1.20,'#ffe066'); n=16
    for i in range(n):
        a=2*pi*i/n; big=i%2==0; r0,r1=.62,(1.22 if big else 1.0); w=.05 if big else .08; o=plate([(-.095,r0),(-.12,r0+.12),(-w,r0+(r1-r0)*.6),(0,r1),(w,r0+(r1-r0)*.6),(.12,r0+.12),(.095,r0)],go if big else L['bronze'],.06,.05); xf(o,(0,.02 if big else .08,0),(0,a,0))
    lathe([(.5,-.06),(.58,-.12),(.68,-.08),(.7,.02),(.62,.08),(.5,.06)],go,64,(0,.02,0),(pi/2,0,0))
    for i in range(16): a=2*pi*(i+.5)/16; ball((math.cos(a)*.62,-.12,math.sin(a)*.62),.045,L['pearl'] if i%2 else go,seg=14)
    for i in range(4): a=pi/4+i*pi/2; c,s=math.cos(a),math.sin(a); tube([(c*.62,-.1,s*.62),(c*.52,-.4,s*.52),(c*.32,-.58,s*.32)],[.07,.055,.012],go)
    salt((-.5,-.16,-.52),.2,16,L['salt'],.06,2); salt((.62,-.14,.35),.12,8,L['salt'],.045,3); return (.14,.1,.34)
def cur_zenith():
    L=start(); crag(coal('#ff55b0','#fff0fa',5.5),.46,6,p=(0,0,-.42)); light((0,-1.2,-.35),1.20,'#ff9ad5'); go=L['gold']
    # a spire: four ribs climbing to one point, pink crystals racing up the inside
    for i in range(4): a=pi/4+i*pi/2+.25; c,s=math.cos(a),math.sin(a); tube([(c*.92,s*.92,-1.0),(c*.72,s*.72,-.35),(c*.42,s*.42,.4),(c*.06,s*.06,1.2)],[.1,.085,.07,.05],go); ball((c*.94,s*.94,-1.02),.15,go,s=(1,1,.8),seg=18); tube([(c*.7,s*.7,-.3),(c*.92,s*.92,-.1),(c*.9,s*.9,.14)],[.06,.04,.008],go,8)
    for z,r in((-.72,.84),(.18,.52),(.62,.3)): lathe([(r-.03,-.04),(r+.03,-.04),(r+.03,.04),(r-.03,.04)],L['bronze'],4,(0,0,z),(0,0,.25+pi/4),ang=20)
    pk=gemmat('#ffffff','#ff8ad0','#8a1c66',g=2.2)
    for x,y,h,z,t in((0,0,.95,-.1,0),(-.2,-.12,.6,-.12,-.25),(.2,-.1,.66,-.12,.22),(.03,-.24,.45,-.14,.05)): o=hull([(math.cos(b)*.13,math.sin(b)*.13,q) for b in np.linspace(0,2*pi,6,False) for q in(0,h*.72)]+[(0,0,h)],pk); paint(o,int(h*50),.6); xf(o,(x,y,z),(0,t,0))
    tube([(0,0,1.1),(0,0,1.32)],[.075,.04],go); g=hull([(.13,0,0),(-.13,0,0),(0,.13,0),(0,-.13,0),(0,0,.26),(0,0,-.16)],pk); paint(g,3); xf(g,(0,0,1.42))
    salt((-.5,-.6,-.98),.24,18,L['salt'],.065,2); salt((.6,-.55,-.95),.18,10,L['salt'],.055,3); return (.14,0,.1)
def cur_hollow():
    L=start(); m=coal('#8a35ff','#f4e6ff',5.5,3.2,dark='#0d0a14')
    # coal burnt to a ring with nothing at its centre, held by a broken cage of black fingers
    b=torus((0,0,0),.6,.3,m,(pi/2,0,0),(1,1.15,1),96); sd=Vector((3,1,4))
    for v in b.data.vertices: v.co*=1+.16*noise.noise(v.co*2.2+sd)+.05*noise.cell(v.co*4)
    ball((0,.12,0),.42,mat('blk','#020104','#000000',rough=1,ao=False,bump=0),s=(1,.3,1)); torus((0,-.02,0),.32,.022,lum('#c08aff',3),(pi/2,0,0)); light((0,-1,0),1.05,'#b57bff'); ball((0,-.06,0),.07,lum('#d9b0ff',3),s=(.42,.4,2.6),seg=20)
    for i in range(7):
        a=2*pi*i/7+.4; c,s=math.cos(a),math.sin(a); br=i in(1,4); P=[(c*.62,.5,s*.62),(c*1.02,.25,s*1.02),(c*1.1,-.15,s*1.1)]+([] if br else [(c*.92,-.46,s*.92),(c*.6,-.52,s*.6)]); tube(P,[.12,.12,.09] if br else [.12,.12,.1,.08,.01],L['dark']); rivet((c*1.13,.12,s*1.13),.05,L['bronze'],(c,0,s))
    lathe([(.7,-.05),(.85,-.05),(.85,.05),(.7,.05)],L['dark'],7,(0,.5,0),(pi/2,0,0),ang=15)
    salt((-.72,-.3,-.68),.24,20,L['salt'],.07,2,(-.5,-1,-.4)); salt((.98,-.1,.3),.14,8,L['salt'],.05,3,(1,-.6,.2)); return (.1,0,.28)
def cur_chart():
    L=start(); go=L['gold']; crag(coal('#ff6a1e','#fff0c8',5.5),.44,8,p=(0,-.14,0)); light((0,-1.1,0),1.20,'#ff7a45')
    # square navigator's compass, corner pointers, needle locked across the coal
    sq=[(-.95,-.95),(.95,-.95),(.95,.95),(-.95,.95)]; hole=[(math.cos(a)*.6,math.sin(a)*.6) for a in np.linspace(0,2*pi,40,False)]; plate(sq,L['iron'],.13,.08,flat=.06,holes=[hole]); plate([(x*.97,y*.97) for x,y in sq],go,.15,.03,flat=.1,holes=[[(x*.86,y*.86) for x,y in sq]]); torus((0,-.12,0),.62,.055,go,(pi/2,0,0))
    for i in range(24): a=2*pi*i/24; l=.1 if i%2 else .16; tube([(math.cos(a)*.68,-.14,math.sin(a)*.68),(math.cos(a)*(.68+l),-.14,math.sin(a)*(.68+l))],.018,go,6)
    for i in range(4): a=pi/4+i*pi/2; c,s=math.cos(a),math.sin(a); ball((c*1.13,-.1,s*1.13),.12,L['pearl'],seg=20); torus((c*1.13,-.06,s*1.13),.13,.035,go,(pi/2,0,0)); o=plate([(-.12,.86),(0,1.22),(.12,.86),(0,.94)],go,.09,.05); xf(o,(0,-.05,0),(0,i*pi/2,0))
    n=plate([(-.1,0),(0,.92),(.1,0),(0,-.92)],L['steel'],.05,.09); xf(n,(0,-.62,0),(0,.62,0)); n=plate([(-.1,0),(0,.92),(.1,0)],L['coral'],.055,.085); xf(n,(0,-.625,0),(0,.62,0)); ball((0,-.66,0),.1,go,s=(1,.7,1),seg=20)
    salt((-.72,-.18,-.74),.22,18,L['salt'],.065,2); barnacles((.76,-.16,.62),.16,8,L['barn'],size=.06,seed=3); return (.16,.0,.3)
def liquid(col,hot,deep):
    m=bpy.data.materials.new('liq'); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; p=N.get('Principled BSDF'); tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2; no.inputs['Distortion'].default_value=2.2; no.inputs['Detail'].default_value=4; K.new(tc.outputs['Object'],no.inputs[0]); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.45; s=N.new('ShaderNodeMath'); s.operation='MULTIPLY'; K.new(lw.outputs['Facing'],s.inputs[0]); s.inputs[1].default_value=.38; a=N.new('ShaderNodeMath'); a.operation='SUBTRACT'; K.new(no.outputs['Fac'],a.inputs[0]); K.new(s.outputs[0],a.inputs[1]); r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position=.12; E[0].color=rgb(deep); E[1].position=.66; E[1].color=rgb(hot); e=E.new(.4); e.color=rgb(col); K.new(a.outputs[0],r.inputs[0]); K.new(r.outputs[0],p.inputs['Base Color']); K.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.22; p.inputs['Roughness'].default_value=.25; return m
def corked(L,z,r):
    lathe([(r*.78,-.1),(r*.82,.1),(r*1.05,.13),(r*1.0,.36),(r*.9,.4),(0,.4)],L['wood'],32,(0,0,z)); wx=M('wax','#e8553f','#8e2018',0,.25,'#ffb09a',.6,bump=.2,scale=5,wet=1,sss=.2); lathe([(r*1.2,-.12),(r*1.24,.02),(r*1.2,.12),(r*1.1,.16)],wx,48,(0,0,z))
    for i in range(7): a=2*pi*i/7+.4; l=[.3,.14,.36,.2,.1,.28,.16][i]; tube([(math.cos(a)*r*1.18,math.sin(a)*r*1.18,z),(math.cos(a)*r*1.24,math.sin(a)*r*1.24,z-l*.6),(math.cos(a)*r*1.2,math.sin(a)*r*1.2,z-l)],[.05,.045,.055],wx,8)
def flask_life():
    L=start(); prof=[(.0,-1.0),(.34,-.99),(.62,-.86),(.8,-.55),(.84,-.22),(.74,.12),(.5,.38),(.3,.52),(.24,.66),(.24,.95),(.32,1.0),(.31,1.05),(.22,1.05)]
    lathe(prof,glass('#ffe6dc'),96,ang=80); lathe([(r*.93,z*.95) for r,z in prof[:6]]+[(.62,.16),(0,.17)],liquid('#e81c1c','#ff7a3a','#4a0410'),80,ang=60); light((0,-1.6,-.3),0.60,'#ff6b57')
    bb=lum('#ffc0a0',2); [ball((x,y,z),r,bb,seg=12) for x,y,z,r in((-.3,-.68,-.3,.05),(.22,-.74,-.1,.035),(.05,-.76,-.45,.06),(.35,-.62,-.5,.04),(-.12,-.74,.02,.03))]
    corked(L,1.06,.25); [torus((0,0,.6+i*.055),.275,.036,L['rope']) for i in range(4)]
    for i in range(5): a=-pi/2+(i+.5)*2*pi/5; c,s=math.cos(a),math.sin(a); tube([(c*r*1.045,s*r*1.045,z) for r,z in((.3,-1.02),(.64,-.86),(.82,-.55),(.86,-.2),(.75,.13),(.5,.4),(.3,.54))],[.05,.05,.045,.04,.04,.045,.05],L['gold'],10)
    torus((0,0,-.98),.4,.07,L['gold']); torus((0,0,.53),.32,.05,L['gold']); twist([(.25,-.1,.68),(.52,-.3,.5),(.42,-.62,.2),(.5,-.72,-.1)],.04,L['rope'],6); ball((.5,-.78,-.2),.1,L['bone'],s=(1,.7,1.3),seg=16)
    barnacles((-.6,-.5,-.72),.18,9,L['barn'],(-.7,-1,-.2),.07,3); salt((.5,-.55,-.78),.16,10,L['salt'],.045,2,(.5,-1,-.3)); return (.12,.24,.1)
def flask_tonic():
    L=start(); prof=[(.0,-1.1),(.44,-1.1),(.52,-1.02),(.42,-.6),(.36,-.2),(.4,.2),(.5,.5),(.46,.68),(.26,.82),(.22,.95),(.22,1.15),(.3,1.2),(.29,1.25),(.2,1.25)]
    lathe(prof,glass('#dcfff4'),8,ang=20); lathe([(r*.9,z*.97) for r,z in prof[:6]]+[(.42,.36),(0,.37)],liquid('#08b890','#7affc8','#023a44'),8,ang=20); light((0,-1.4,-.2),0.60,'#5fe0b7')
    bb=lum('#c8ffe8',2); [ball((x,y,z),r,bb,seg=12) for x,y,z,r in((-.1,-.46,-.7,.05),(.13,-.4,-.4,.035),(.0,-.4,0,.045),(.12,-.42,.2,.03))]
    corked(L,1.27,.23); [torus((0,0,.86+i*.055),.255,.034,L['rope']) for i in range(4)]
    for z,r in((-1.06,.55),(-.2,.4),(.56,.52)): lathe([(r-.04,-.06),(r+.02,-.06),(r+.035,0),(r+.02,.06),(r-.04,.06)],L['bronze'],8,(0,0,z),ang=20)
    for i in range(4): a0=-pi/2+i*pi/2+.5; tube([(math.cos(a0+t*1.5)*r,math.sin(a0+t*1.5)*r,z) for t,r,z in((0,.6,-1.1),(.2,.56,-.8),(.45,.47,-.45),(.7,.45,-.1),(.9,.5,.2),(1.0,.62,.42),(.9,.7,.5))],[.085,.075,.065,.055,.045,.035,.01],L['bronze'],10)
    barnacles((.34,-.44,-.95),.15,8,L['barn'],(.5,-1,.0),.06,3); salt((-.34,-.48,-1.0),.15,10,L['salt'],.045,2); weed([(.24,-.2,.75),(.42,-.5,.5),(.3,-.55,.15),(.44,-.55,-.2)],.07,L['kelp'],2); return (.12,-.2,.1)
ALL={k:v for k,v in globals().items() if k[:4] in('cur_','flas')}
