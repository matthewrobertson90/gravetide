from h import *
def u0(): # One Match
    L=start(); w=tint(M('mw','#e6c48e','#a87b45',0,.6,'#fff0cc',.9,cav='#3a2412',kind='wood',bump=.6,scale=5),'#120e0d',.45,.95,.5)
    s=beam([(-.03,0,-1.45),(.03,0,-.8),(-.02,0,-.1),(.05,0,.55),(.0,0,1.0)],[.125,.13,.12,.11,.085],w,twist=.25); 
    o=ball((.0,-.06,1.1),.225,coal('#ff3a1a',s=7,scale=4.5),s=(1,1,1.3),seg=48); rough(o,.05,5)
    flame((0,.1,1.2),.56,1.5,seed=2,n=5,lean=.05); light((-.1,-.7,1.45),12,'#ff9a4a',.1); light((.4,-.3,.7),5,'#ff8a3a')
    # the box, tied shut with a wax seal: she never lit a second
    c=M('card','#c8402f','#7c1f1c',0,.7,'#ffd2b0',.9,kind='cloth',bump=.3); b=[box(-.33,.33,-.62,-.14,c,.13,.02,-.2),box(-.355,.355,-.56,-.2,M('lab','#f0dfb4','#c0a06a',0,.8,None,kind='cloth',bump=.3),.105,.01,-.245),box(-.345,.345,-.68,-.6,L['dark'],.12,.01,-.2)]
    tube([(-.02,-.37,-.52),(.02,-.37,-.32)],.028,L['wood'],8); ball((.03,-.375,-.28),.065,L['coral'],s=(1,.6,1.2),seg=16)
    for z in(-.4,): twist([(-.38,-.2,z),(-.2,-.38,z+.02),(.2,-.38,z-.02),(.38,-.2,z),(.2,.06,z),(-.2,.06,z),(-.38,-.2,z)],.03,L['rope'],14)
    for q in b: xf(q,(0,0,0),(0,0,0))
    wrap([(-.02,0,-1.25),(.03,0,-.85)],[.16,.165],L['leather'],6,.04); barnacles((-.02,-.12,-1.38),.1,6,L['barn'],size=.05,seed=2)
    return (.08,.5,-.35)
def u1(): # The Last Spark
    L=start(); cu=M('cu','#e08a4e','#7a3518',1,.3,'#ffd9b0',1,grime='#3da893',gamt=.45,bump=.25); Y=lum('#ffd91f',3,'#fffbe0',.35); C=lum('#8fdcff',2.6,'#ffffff',.4)
    tube([(0,0,-1.35),(.05,0,-.9),(0,0,-.45)],[.13,.12,.16],tint(L['wood'],'#120e0c',-.9,-.5,.3)); wrap([(0,0,-1.25),(.045,0,-.85)],[.135,.125],L['dleather'],6,.035); lathe([(.12,-.1),(.24,-.06),(.27,.02),(.2,.1),(.12,.12)],cu,32,(0,0,-.42)); wrap([(.03,0,-.8),(0,0,-.5)],[.13,.15],cu,5,.032)
    for s in(-1,1):
        tube([(s*.06,0,-.4),(s*.2,0,-.1),(s*.36,0,.3),(s*.66,0,.75),(s*.95,0,.98)],[.09,.1,.09,.075,.06],cu); wrap([(s*.13,0,-.2),(s*.33,0,.2)],[.11,.11],L['gold'],4,.03); ball((s*1.0,0,1.02),.19,L['steel'],seg=32); torus((s*.93,0,.96),.1,.035,L['gold'],(0,s*.9,0))
    for z,x,sd in((.0,.2,1),(.35,.36,2)): bolt((-x,-.05,z),(x,-.05,z+.05),C,.04,.07,5,sd,False)
    o,P=bolt((-.95,-.05,1.0),(.95,-.05,1.0),Y,.085,.18,7,4,False)
    # it leaps off the far pole and keeps going
    o,Q=bolt(P[3],(.05,-.05,2.0),Y,.085,.17,6,7); bolt(Q[3],(.62,-.05,1.85),Y,.055,.1,4,3); bolt(Q[2],(-.55,-.05,1.75),Y,.055,.1,4,5); bolt(P[6],(.45,-.05,.55),C,.025,.06,4,9)
    light((0,-.6,1.1),9,'#ffe066',.1); light((0,-.3,.4),3,'#9fe4ff')
    barnacles((.06,-.13,-1.2),.08,5,L['barn'],size=.045,seed=3); return (.08,.32,-.2)
def u2(): # Widow's Reel
    L=start(); bk=M('jet','#3a3f4a','#14161d',.3,.25,'#cfe0ee',1,cav='#050608',bump=.25,scale=5,wet=1); red=lum('#ff1430',1.6,'#ff8a80'); th=M('thr','#d8283a','#7c0f1e',0,.5,None,0,bump=.5,scale=18)
    for s in(-1,1):
        o=tube([(-.12,0,s*.1),(-.3,0,s*.42),(-.2,0,s*.85),(.2,0,s*1.2),(.6,0,s*1.28),(.74,0,s*1.5)],[.1,.14,.12,.1,.075,.03],bk); 
        for i in range(4): t=[(-.3,.5),(-.22,.8),(.0,1.05),(.3,1.23)][i]; torus((t[0]+.03,0,s*t[1]),.13,.022,L['gold'],(0,s*[.1,.45,.8,1.1][i],0))
        for x,z in((-.38,.55),(-.3,.88),(-.02,1.2)): tube([(x+.05,0,s*z),(x-.12,0,s*(z+.08)),(x-.18,0,s*(z+.24))],[.05,.035,.005],bk,8)
        ball((.62,0,s*1.3),.075,L['pearl'],seg=20)
    # the reel
    rx=-.16; ax=(pi/2,0,0)
    for y in(-.26,-.02): torus((rx,y,0),.5,.045,L['gold'],ax); [tube([(rx+math.cos(a)*.1,y,math.sin(a)*.1),(rx+math.cos(a+.25)*.3,y-.01,math.sin(a+.25)*.3),(rx+math.cos(a)*.5,y,math.sin(a)*.5)],.026,L['gold'],8) for a in np.linspace(0,2*pi,7)[:-1]]
    lathe([(.3,-.1),(.36,-.06),(.37,.06),(.3,.1)],th,48,(rx,-.14,0),ax); [torus((rx,-.23+.03*i,0),.37+.01*(i%2),.02,th,ax,seg=48) for i in range(7)]
    lathe([(.13,0),(.12,.06),(.07,.1),(0,.11)],L['gold'],32,(rx,-.27,0),ax); ball((rx,-.38,0),.065,gemmat('#ffd0c8','#e0203a','#4a0612',g=2),seg=16)
    tube([(rx,-.33,0),(rx+.2,-.36,-.13),(rx+.3,-.36,-.2)],.03,L['steel'],8); tube([(rx+.3,-.34,-.2),(rx+.3,-.52,-.2)],[.05,.06],L['bone'])
    # one string, many endings
    n=(.68,-.02,0); tube([(.66,0,1.28),n],.03,red); tube([(.66,0,-1.28),n],.03,red)
    for a in(-.34,0,.34):
        k=1.9; c,s=math.cos(a),math.sin(a); e=lambda t,o=0:(n[0]-c*t+s*o,-.42 if 0 else -.3*min(1,t/.7),n[2]+s*t+c*o); tube([e(0),e(.5),e(k)],[.03,.035,.03],L['bone']); p=plate([(0,0),(-.0,.0),(-.1,.17),(-.02,.12),(.42,0),(-.02,-.12),(-.1,-.17)][1:],L['steel'],.05,.05); xf(p,(e(k)[0],-.3,e(k)[2]),(0,0,0)); 
        xf(p,(-e(k)[0],.0,-e(k)[2])); xf(p,(e(k)[0],0,e(k)[2]),(0,pi+a,0)) if 0 else None; p.data.transform(Euler((0,pi+a,0)).to_matrix().to_4x4()); xf(p,e(k)); p.data.transform(Euler((0,0,0)).to_matrix().to_4x4())
        tube([(rx,-.3,.37*(1 if a>0 else -1 if a<0 else 0)),e(1.35,.02),e(k-.06)],.013,red,8)
    light((-.7,-.8,0),4,'#ff5a5a',.1); return (.06,.42,.25)
def crescent(c,r,a0,a1,w,n=26,barb=None):
    """tapering hook outline: w is a function of t giving half width"""
    o=[];i=[]
    for k in range(n+1):
        t=k/n; a=a0+(a1-a0)*t; ww=w(t); rr=r(t) if callable(r) else r; o.append((c[0]+math.cos(a)*(rr+ww),c[1]+math.sin(a)*(rr+ww))); i.append((c[0]+math.cos(a)*(rr-ww),c[1]+math.sin(a)*(rr-ww)))
    return o,i
def u3(): # Flensing Hook
    L=start(); st=M('fst','#b9c6c8','#6d7c80',1,.27,'#ffffff',1,grime='#8a3a1e',gamt=.6,kind='hammer',bump=.2,scale=4)
    o,i=crescent((-.2,.72),.66,-.75,3.95,lambda t:.19*(1-t)**.55*(1-.25*t)+.06*math.sin(pi*t)+.004)
    plate(o+i[::-1][1:],st,.11,.09); 
    m=i[-4]; plate([(m[0]-.02,m[1]+.05),(m[0]+.26,m[1]+.06),(m[0]+.05,m[1]+.2)],st,.06,.04) # one clean barb, inside the curve
    tube([(x,-.03,z) for x,z in i[4:-5]],[.026]*(len(i)-9),lum('#ff5a40',2.6,'#ffd0b0')); light((-.2,-.4,.72),4,'#ff6b50',.1)
    tube([(.28,0,.26),(.16,0,.0),(.1,0,-.5),(.08,0,-1.1)],[.12,.1,.085,.09],L['iron']); lathe([(.1,-.12),(.17,-.1),(.18,.1),(.1,.12)],L['bronze'],32,(.2,0,.1),(0,.35,0))
    wrap([(.13,0,-.1),(.09,0,-.85)],[.1,.095],L['rope'],13,.032)
    h=tube([(-.5,0,-1.16),(-.25,0,-1.1),(.08,0,-1.08),(.4,0,-1.1),(.66,0,-1.16)],[.11,.13,.12,.13,.11],L['wood']); rough(h,.03,5)
    for x in(-.5,.66): lathe([(.1,-.06),(.15,-.05),(.15,.05),(.08,.09)],L['bronze'],24,(x,0,-1.15),(0,pi/2 if x>0 else -pi/2,0))
    lathe([(.13,-.09),(.17,-.07),(.17,.07),(.13,.09)],L['bronze'],24,(.08,0,-1.08),(0,pi/2,0)); chain([(.55,-.1,-1.2),(.45,-.14,-1.55),(.1,-.14,-1.62),(-.12,-.12,-1.4)],.2,L['iron'],.035)
    barnacles((.33,-.12,.42),.15,9,L['barn'],size=.06,seed=4); return (.08,.42,-.3)
def u4(): # Hushblade
    L=start(); ink=M('ink','#1b2733','#0c131b',.2,.4,'#7fb6cc',.35,cav='#04070a',bump=.06,scale=4,wet=.15,radius=.02); lin=M('lin','#efe6d2','#a89c86',0,.85,'#ffffff',.5,cav='#3a322a',kind='cloth',bump=.5,scale=6)
    B=[(-.6,-.16,.16,.06),(-.2,-.2,.19,.06),(.4,-.2,.21,.055),(1.0,-.16,.21,.05),(1.45,-.06,.18,.035),(1.8,.08,.14,.006)]
    blade(B,ink,14,.5,0,1,.4); tube([(-.2,-.0,-.2),(-.2,-.0,.4),(-.16,0,1.0),(-.06,0,1.45),(.09,0,1.8)],[.02,.034,.036,.032,.008],lum('#d8f6ff',2.6,'#ffffff')); 
    # the second cut: a pale echo half a step behind the first
    for k,(d,al) in enumerate(((.42,1),(.76,.6))):
        g=lum('#8fd8f0',1.2*al,'#3f8fb0',.75); N=g.node_tree.nodes; K=g.node_tree.links; e=[n for n in N if n.type=='EMISSION'][0]; ou=[n for n in N if n.type=='OUTPUT_MATERIAL'][0]; t=N.new('ShaderNodeBsdfTransparent'); x=N.new('ShaderNodeMixShader'); x.inputs[0].default_value=.62*al; K.new(t.outputs[0],x.inputs[1]); K.new(e.outputs[0],x.inputs[2]); K.new(x.outputs[0],ou.inputs[0])
        q=blade([(z*(.97-.07*k)+.02,a*.8,b*.8,h*.2) for z,a,b,h in B[1:]],g,14,.5,0,1,.4); xf(q,(d*.2,.1+.05*k,0),(0,d*.42,0))
    # muffled: linen bound up the blade, its loose ends drifting
    for i in range(6): z=-.56+i*.105; t=torus((0,0,z),.16,.055,lin,(.0,.3+.1*(i%2),0),(1.12,.6,1.5),32)
    weed([(-.05,-.14,.02),(-.24,-.2,.12),(-.42,-.16,.34),(-.62,-.1,.32),(-.72,-.08,.06),(-.94,-.06,-.02),(-1.12,-.04,.2)],.085,lin,1,.016,.9)
    lathe([(.09,-.05),(.24,-.03),(.26,.02),(.2,.05),(.1,.06)],L['steel'],40,(0,0,-.7),s=(1,.7,1)); tube([(0,0,-.72),(0,0,-1.4)],[.085,.075],L['dleather']); wrap([(0,0,-.78),(0,0,-1.36)],[.088,.08],lin,6,.03,cross=True)
    lathe([(.03,.2),(.08,.17),(.12,.05),(.19,-.08),(.17,-.09),(.0,-.02)],L['steel'],32,(0,0,-1.56)); ball((0,0,-1.66),.13,lin,seg=20); return (.06,.66,-.25)
def u5(): # Choirmaster's Baton
    L=start(); iv=M('iv','#fbf3df','#d8c49a',0,.3,'#ffffff',.6,cav='#6a4a28',bump=.1,wet=.6); g=lum('#6ff5cc',3,'#f0fff8')
    tube([(0,0,-.3),(0,0,.6),(.0,0,2.0)],[.085,.062,.022],iv); lathe([(.0,-1.45),(.1,-1.43),(.16,-1.3),(.2,-1.05),(.14,-.75),(.09,-.6),(.1,-.5),(.16,-.42),(.12,-.32),(.07,-.25)],L['wood'],40)
    for z,r in((-1.38,.13),(-.74,.15),(-.36,.15)): torus((0,0,z),r,.035,L['gold'])
    # the choir, two rows, all mouths open
    sk=skull(L,(0,0,0),.2,eye=g,jaw=False); jaw=skin([tube([(-.29,-.02,-.3),(-.26,-.1,-.62),(-.12,-.32,-.8),(.12,-.32,-.8),(.26,-.1,-.62),(.29,-.02,-.3)],[.05,.075,.085,.085,.075,.05])],L['bone'],.03,3); m=ball((0,-.2,-.58),.17,g,s=(1.05,.5,1.0),seg=16); [xf(q,s=.4) for q in(jaw,m)]; S=sk+[jaw,m]
    for x,z,y,s,r in((-.62,.0,.06,1,.38),(.62,.0,.06,1,-.38),(-.33,-.12,-.22,1.15,.16),(.33,-.12,-.22,1.15,-.16),(-.36,.42,.12,.95,.22),(.36,.42,.12,.95,-.22),(0,.2,-.2,1.2,0)): inst(S,(x,y,z),(0,0,0) if 0 else (.12,-r,r*.5),s)
    kill(S)
    for y,z,r in((-.04,-.34,.62),(.1,.14,.5)): tube([(-r-.18,y-.02,z+.16),(-r*.6,y-.12,z-.05),(0,y-.16,z-.12),(r*.6,y-.12,z-.05),(r+.18,y-.02,z+.16)],[.02,.05,.06,.05,.02],L['gold'])
    ball((0,0,2.02),.065,g,seg=16); tube([(0,0,2.0),(.42,-.0,2.02),(.66,0,1.66),(.42,0,1.34),(.28,0,1.58),(.62,0,1.86),(1.0,0,1.6),(1.12,0,1.2)],[.045,.045,.042,.038,.034,.03,.02,.004],g); light((.1,-.6,.2),3,'#5fe0b7',.1); light((.3,-.4,1.8),3,'#5fe0b7'); return (.08,.38,-.2)
def u6(): # Only a Scratch: a cut-throat razor nobody cleaned
    L=start(); st=M('rz','#dfe7e2','#b4c0b8',.55,.3,'#ffffff',1,grime='#7fae44',gamt=.22,camt=.3,bump=.08,scale=3,cav='#5a6a58'); G=lum('#9af03c',2.8,'#f4ffd0'); mo=M('mould','#9ccf4a','#3f6a24',0,.5,'#e6ffa0',.8,cav='#12240c',bump=.6,scale=14,sss=.3,wet=.5)
    A=[plate([(-.08,-.18),(.1,-.18),(.12,.2),(.24,.34),(.24,2.0),(.1,2.16),(-.14,2.1),(-.24,1.94),(-.24,.5),(-.1,.34)],st,.05,.035,smooth=0), tube([(.2,0,.32),(.21,0,1.2),(.2,0,2.0)],[.055,.06,.055],st)]
    A.append(plate([(-.06,.02),(.05,.02),(.02,-.25),(.1,-.5),(.22,-.56),(.1,-.62),(-.04,-.48),(-.1,-.2)],st,.04,.02,smooth=3))
    A.append(zig([(-.22,-.065,1.45),(-.14,-.075,1.15),(-.2,-.075,1.0),(-.02,-.08,.78),(-.05,-.08,.66),(.12,-.08,.45)],[.006,.03,.034,.034,.026,.004],G)); A.append(zig([(-.1,-.075,.92),(.05,-.08,.98),(.12,-.08,1.12)],[.025,.018,.003],G))
    rn=random.Random(3)
    for i in range(26): t=rn.random()**1.6; x=-.22+rn.uniform(-.03,.16)*(1-t); z=.42+t*.95; A.append(ball((x,-.05,z),.028+.055*rn.random()*(1-t),mo if i%4 else G,seg=12))
    [xf(q,(0,0,0),(0,-.5,0)) for q in A]
    # bone scales, notched once for every day of the week
    B=[]
    for y in(-.1,.1): p=plate([(-.1,.12),(.1,.14),(.17,-.3),(.24,-.85),(.2,-1.45),(.05,-1.62),(-.1,-1.5),(-.1,-.9),(-.14,-.35)],L['bone'],.05,.03,p=(0,y,0),smooth=5); B.append(p)
    B+=[rivet((0,-.16,0),.07,L['gold']),rivet((.08,-.16,-1.42),.05,L['gold'])]+[tube([(-.02,-.155,-.38-i*.13),(.12,-.155,-.35-i*.13)],.016,G if i>3 else L['void'],8) for i in range(7)]
    for i in range(12): B.append(ball((.08+rn.uniform(-.13,.13),-.15,-1.3+rn.uniform(-.15,.35)),.03+.04*rn.random(),mo if i%3 else G,seg=12))
    [xf(q,(0,0,0),(0,-.95-.35,0)) for q in B]
    for p,r in(((-.72,-.05,.32),.06),((-.68,-.05,.1),.045),((-.78,-.05,-.12),.03)): ball(p,r,G,s=(1,1,1.7),seg=16)
    light((-.4,-.6,.7),4,'#9be36b',.1); return (.1,.12,-.3)
ALL={k:(v,{}) for k,v in list(globals().items()) if k[0]=='u' and k[1:].isdigit()}
ALL['u4']=(u4,{'bloom':.3})
