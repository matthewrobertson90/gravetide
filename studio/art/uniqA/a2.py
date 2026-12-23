from h import *
def u7(): # Two Shores
    L=start(); st=L['steel']; rk=M('cliff','#a89a7c','#5d5a4c',0,.8,'#e8dcc0',.9,cav='#14150f',bump=.9,scale=5,wet=.2); gr=M('turf','#6fae4a','#2c5a2c',0,.8,'#c8f08a',.8,cav='#0b1a0e',bump=.8,scale=12)
    h=tube([(.0,0,-1.6),(.03,0,-.9),(0,0,-.35)],[.12,.1,.13],L['wood']); rough(h,.03,5)
    for s in(-1,1):
        h=tube([(s*.02,0,-.6),(s*.1,0,-.3),(s*.24,0,.0),(s*.28,0,.5),(s*.24,0,1.1)],[.08,.09,.085,.08,.07],L['wood']); rough(h,.03,5)
        plate([(s*x,z) for x,z in [(.2,.95),(.45,1.05),(.85,1.38),(1.05,1.5),(1.24,1.1),(1.3,.55),(1.22,.0),(1.0,-.42),(.82,-.28),(.45,.08),(.2,.15)]],st,.1,.17,smooth=6)
        # each blade carries its own coast, torn where the two used to join
        rn=random.Random(3 if s>0 else 8); co=[(.17+rn.uniform(-.05,.07),z) for z in np.linspace(1.12,.0,9)]; o=sub(plate([(s*x,z) for x,z in co+[(.45,.14),(.72,.02),(.86,.3),(.9,.62),(.82,1.02),(.62,1.0),(.42,.96)]],rk,.17,.05,flat=.1),2,.1); rough(o,.09,4,s+2); sharp(o,40)
        o=sub(plate([(s*x,z) for x,z in [(.2,1.17),(.42,1.02),(.62,1.06),(.8,1.08),(.84,.86),(.66,.84),(.5,.78),(.3,.88),(.2,.8)]],gr,.2,.06,flat=.1),2,.1); rough(o,.08,5,s+4); sharp(o,40)
        salt((s*.2,-.16,.3),.12,10,L['salt'],.035,3+s); torus((s*.24,0,1.12),.085,.03,L['gold'])
        for i in range(3): rivet((s*(1.0+.02*i),-.105,.95-i*.35),.04,L['gold'])
    # the sea between
    w=shade('sea2',[(.3,'#0a5a6a'),(.5,'#16b8b8'),(.62,'#6ff0e0'),(.7,'#effffa')],scale=2.6,dist=2.5,emit=.75); o=sub(plate([(-.24,1.22),(-.05,1.1),(.1,1.2),(.24,1.05),(.2,.6),(.23,.1),(.1,-.25),(0,-.42),(-.1,-.25),(-.23,.1),(-.18,.6)],w,.09,.04),2,.08); rough(o,.06,5); sharp(o,60)
    for k,(x,z) in enumerate(((-.04,-.5),(.05,-.68),(-.02,-.86))): ball((x,-.12,z),.06-.012*k,lum('#4ff0e0',2),s=(1,1,1.5),seg=16)
    light((0,-.5,.5),5,'#3fe0d0',.1)
    lathe([(.12,-.1),(.18,-.08),(.18,.08),(.12,.1)],L['bronze'],32,(0,0,-.55)); wrap([(0,0,-1.45),(.03,0,-.85)],[.125,.11],L['leather'],9,.034); lathe([(.05,-.12),(.16,-.06),(.16,.05),(.1,.1)],L['bronze'],24,(0,0,-1.66)); return (.1,.32,-.22)
def wave(cx,cz,r,m,y=0,flip=1,th=.09):
    o,i=crescent((cx,cz),r,-.4 if 0 else 0,1,lambda t:0)
def u8(): # Drowned Sun
    L=start(); g=M('sg','#e8a83c','#8a4a14',1,.28,'#fff0b8',1,cav='#1b1008',grime='#2fa08c',gamt=.45,bump=.2,scale=4); c=(0,0,.62)
    s=tube([(0,0,-1.45),(.03,0,-.9),(0,0,.0)],[.1,.095,.12],L['bronze']); wrap([(.01,0,-1.25),(.03,0,-.75)],[.11,.105],L['dleather'],8,.034); lathe([(.09,-.12),(.17,-.06),(.13,.02),(.19,.08),(.1,.14)],L['gold'],32,(0,0,-.2)); lathe([(.0,-.2),(.09,-.05),(.13,.04),(.09,.1)],L['gold'],24,(0,0,-1.45))
    o=ball((0,-.06,c[2]),.5,coal('#ff6a14',s=5,scale=2.6,hi=.8),s=(1,.62,1),seg=64); rough(o,.03,4); torus(c,.56,.085,g,(pi/2,0,0))
    for i in range(12):
        a=2*pi*i/12+pi/2; l=1.22 if i%2==0 else 1.0; f=lambda r,t:(c[0]+math.cos(a+t)*r,0,c[2]+math.sin(a+t)*r)
        if i%2==0: plate([(math.cos(a+t)*r,c[2]+math.sin(a+t)*r) for r,t in((.56,-.2),(l+.08,0),(.56,.2))],g,.09,.07)
        else: tube([f(.5,0),f(.62,.1),f(.74,-.1),f(l+.04,.06)],[.095,.09,.06,.005],g)
    # the tide has it by the throat, and its fire burns cold there
    w=shade('sea3',[(.3,'#063848'),(.48,'#0e8c98'),(.6,'#45e0dc'),(.7,'#f0fffb')],scale=3.2,dist=2,emit=.6)
    O=[]
    for k in range(2):
        n=26; o,i=crescent((0,c[2]),[.66,.73][k],[3.0,3.75][k],[6.45,5.95][k],lambda t:.13*math.sin(pi*min(1,t))**.7+.004); O.append(plate(o+i[::-1],w,.06,.03,p=(0,[-.2,-.1,.12][k],[0,-.1,.04][k])))
    for a,b in((6.42,1),): x,z=math.cos(a)*.68,c[2]+math.sin(a)*.68; tube([(x+.02,-.18,z-.12),(x+.08,-.2,z+.12),(x-.02,-.22,z+.32),(x-.2,-.22,z+.32),(x-.24,-.22,z+.16),(x-.14,-.22,z+.12)],[.1,.12,.1,.075,.05,.01],w)
    fm=firemat(-.1,.6,'#dffcff','#4fd2ff','#1550d8',1.1)
    for x,z,h,sd in((-.56,.2,.7,1),(.5,.02,.6,4)): flame((x,-.3,z),.2,h,fm,sd,5,.1 if x>0 else -.1)
    for i,(x,z) in enumerate(((-.2,-.1),(.16,-.16),(.02,-.34))): ball((x,-.2,z),.055-.01*i,w,s=(1,1,1.5),seg=16)
    light((0,-.8,c[2]+.1),10,'#ff8a3a',.1); light((0,-.7,0),4,'#4fd2ff',.1); weed([(.05,-.1,-.25),(.18,-.13,-.45),(.06,-.12,-.68),(.16,-.12,-.92)],.07,L['kelp'],2); return (.08,.4,-.22)
def u9(): # The Shut Door
    L=start(); pn=M('paint','#3f9088','#235a5a',0,.55,'#e0b98a',1.2,cav='#0a1716',grime='#7a5636',gamt=.55,kind='wood',bump=.5,scale=4,wet=.2,radius=.04); ow=L['wood']; G=lum('#ffb347',2.6,'#ffe9b0')
    box(-.8,.8,-1.2,1.22,G,.02,.005,.0)  # light behind it
    for x in(-.86,.86): box(x-.1,x+.1,-1.28,1.3,ow,.14,.03)
    box(-1.02,1.02,1.24,1.46,ow,.17,.04); box(-.98,.98,-1.42,-1.28,L['stone'],.2,.04,-.03)
    for i in range(4): a=-.69+i*.345; box(a+.006,a+.339,-1.17,1.18,pn,.07,.02,-.07)
    for z in(.78,-.82): # strap hinges
        plate([(-.78,z-.07),(-.78,z+.07),(.1,z+.05),(.2,z+.13),(.42,z),(.2,z-.13),(.1,z-.05)],L['iron'],.03,.025,p=(0,-.16,0)); [rivet((x,-.2,z),.04,L['bronze']) for x in(-.65,-.38,-.1,.2)]
    # boards nailed over it from this side
    for (x0,z0,x1,z1),y in(((-.98,.18,.98,.56),-.25),((-.98,.12,.98,-.42),-.31)):
        b=beam([(x0,y,z0),((x0+x1)/2,y+.0,(z0+z1)/2+.02),(x1,y,z1)],.14,L['drift'],.045,.3); 
        for x,z in((x0,z0),(x1,z1)): [rivet((x*.9+dx,y-.05,(z0+z1)/2+(z-(z0+z1)/2)*.9+dz),.045,L['steel']) for dx,dz in((-.04,.05),(.05,-.04))]
    lathe([(.15,0),(.15,.03),(.05,.05),(.05,.12),(.12,.17),(.12,.24),(.0,.28)],L['gold'],32,(.56,-.14,-.42),(pi/2,0,0),(1,1,1)); plate([(.45,-.58),(.67,-.58),(.67,-.9),(.45,-.9)],L['gold'],.03,.02,p=(0,-.15,0)); ball((.56,-.18,-.68),.07,G,s=(1,.5,1),seg=16); plate([(.525,-.7),(.595,-.7),(.63,-.87),(.49,-.87)],G,.012,.005,p=(0,-.19,0))
    for i in range(4): x=-.45+i*.12; tube([(x,-.145,-.45-.02*i),(x+.05,-.15,-.7),(x+.04,-.145,-1.0+.05*i)],[.004,.026,.004],L['void'],6)
    # one lantern slot of light under the sill
    light((.56,-.45,-.7),2,'#ffb347'); light((0,-.5,-1.25),3,'#ffb347',.1); barnacles((-.82,-.16,-1.05),.17,10,L['barn'],size=.065,seed=3); salt((.8,-.18,-1.18),.14,10,L['salt'],.05,2); return (.06,.05,.42)
def u10(): # The Looking Pool: a stone basin the shape of an eye
    L=start(); st=M('bs','#b9c4b8','#66787a',0,.7,'#e2ebe0',.9,cav='#0c1a1c',bump=.8,scale=5,wet=.35)
    al=lambda k,n=24:[(math.cos(a)*1.2*k,(math.sin(a)*(.72 if math.sin(a)>0 else .62))*k*(1-.35*abs(math.cos(a))**4)) for a in [2*pi*i/n for i in range(n)]]
    out=al(1.12); inn=al(.8)
    o=sub(plate(out,st,.24,.1,smooth=3,holes=[inn],flat=.1),2,.09); rough(o,.05,4,2); sharp(o,50)
    w=shade('eye',[(0,'#01070c'),(.165,'#01070c'),(.2,'#d8fff6'),(.24,'#2fe6d2'),(.4,'#0c8c98'),(.47,'#032c3a'),(.52,'#9fe8e0'),(.8,'#3a8f98'),(1,'#0b3a44')],'radial',7,1.5,.7,.35,.15,(.02,0,0),(1,1,1),.12)
    plate(al(.86),w,.03,.01,smooth=3,p=(0,-.04,0)); ball((-.17,-.1,.2),.075,lum('#ffffff',2),s=(1.2,.3,.8),seg=16)
    for r in(.62,.74): torus((.02,-.075,0),r,.008,lum('#bffff4',1),(pi/2,0,0),(1,1,.6))
    # the bowl under it and a carved foot
    lathe([(.18,-1.35),(.52,-1.34),(.55,-1.22),(.34,-1.12),(.2,-.95),(.22,-.75),(.5,-.6)],st,40,(0,.12,0)); torus((0,.12,-.95),.24,.05,L['gold'])
    # reeds stand along the bank like lashes
    for i in range(9):
        a=pi*(.09+.82*i/8); x,z=math.cos(a)*1.2,math.sin(a)*.76*(1-.3*abs(math.cos(a))**4); l=.42+.16*(i%2); d=Vector((math.cos(a)*.75,-.05,1)).normalized(); b=Vector((x,-.0,z)); 
        tube([b,b+d*l*.55+Vector((0,0,.0)),b+d*l+Vector((math.cos(a)*.12,0,0))],[.04,.034,.012],L['kelp'],8)
        if i%2==0: q=b+d*l*.86; tube([q-d*.1,q+d*.12+Vector((math.cos(a)*.03,0,0))],[.06,.06],L['wood'],10)
    for z,r in((-.42,.075),(-.66,.055),(-.84,.035)): ball((.78,-.25,z-.15),r,lum('#45e6d6',2.4),s=(1,1,1.6),seg=16)
    light((0,-.8,0),4,'#3fe0d0',.15); barnacles((-.9,-.2,-.38),.2,11,L['barn'],size=.07,seed=5); weed([(-.55,-.24,-.5),(-.62,-.28,-.75),(-.48,-.22,-1.0)],.09,L['kelp'],4); return (.32,.04,.25)
def arrow(L,sh,fl,l=1.5,head=False):
    o=[tube([(0,0,0),(0,0,l)],[.024,.024],sh,6)]
    for j in range(3): f=plate([(.012,l-.42),(.13,l-.3),(.15,l-.02),(.012,l+.04)],fl,.012,.01); xf(f,(0,0,0),(0,0,j*2.094+.5)); o.append(f)
    o.append(ball((0,0,l+.05),.032,sh,seg=8))
    if head: o.append(plate([(0,-.24),(.09,.03),(.0,.0),(-.09,.03)],L['steel'],.03,.02))
    return o
def u11(): # Uncounted Quiver
    L=start(); fl=[M('f%d'%i,a,b,0,.6,'#ffffff',.8,kind='cloth',bump=.6) for i,(a,b) in enumerate((('#f3ead0','#a99768'),('#ff6b57','#8e2a2a'),('#e8d8b0','#94784a'),('#49b8b0','#17575e')))]; Y=lum('#ffcf3a',2.6)
    lathe([(.0,-1.25),(.3,-1.24),(.36,-1.12),(.38,-.7),(.42,-.1),(.46,.12),(.46,.18),(.38,.18),(.34,0),(.0,.0)],L['leather'],64,s=(1,.8,1))
    for z,r,h in((-1.12,.37,.16),(.1,.465,.16)): lathe([(r-.03,-h/2),(r+.03,-h/2+.02),(r+.03,h/2-.02),(r-.03,h/2)],L['bronze'],64,(0,0,z),s=(1,.8,1)); [rivet((math.cos(a)*(r+.03),math.sin(a)*(r+.03)*.8,z),.032,L['gold'],(math.cos(a),math.sin(a),0)) for a in np.linspace(pi*1.05,pi*1.95,8)]
    # tallies scratched in the hide until he gave up
    n=0
    for row in range(3):
        for g in range(3 if row<2 else 1):
            for i in range(4 if row<2 else 2): x=-.27+g*.2+i*.036; z=-.2-row*.27; y=-math.sqrt(max(0,1-(x/.42)**2))*.42*.8-.012+.012*row; tube([(x,y,z),(x+.006,y,z-.17)],.011,L['bone'],6)
            if row<2: x=-.27+g*.2; y=-math.sqrt(max(0,1-((x+.05)/.42)**2))*.42*.8-.024+.012*row; tube([(x-.03,y,z-.13),(x+.14,y,z-.04)],.011,L['bone'],6)
    A=[arrow(L,L['drift'],f) for f in fl]; H=arrow(L,L['drift'],fl[0],1.15,True); rn=random.Random(9)
    for i in range(46):
        a=2.399*i; r=math.sqrt((i+.5)/46); x,y=math.cos(a)*r,math.sin(a)*r; tl=x*1.18; ty=y*.7; d=Vector((tl,ty,1.25-.75*r*r+rn.uniform(-.1,.1))).normalized(); q=d.to_track_quat('Z','Y'); inst(A[(i*7)%4 if rn.random()<.7 else 0],(x*.3,y*.24,-.25-rn.random()*.22),q,1.0)
    G=arrow(L,Y,Y,1.5); inst(G,(-.05,-.2,-.05),Vector((-.18,-.12,1)).to_track_quat('Z','Y'),1.12); kill(G)
    for p,d,s in(((.62,-.2,-.1),(.35,-.1,-1),1),((-.72,-.2,.05),(-.3,-.1,-1),.95),((.95,-.1,.35),(.7,0,-.75),.9)): inst(H,p,(Vector(d)*-1).to_track_quat('Z','Y') if 0 else (-Vector(d)).to_track_quat('Z','Y'),s*.8)
    for a in A+[H]: kill(a)
    light((-.2,-.8,1.1),4,'#ffd060',.1); barnacles((-.24,-.28,-1.05),.14,9,L['barn'],size=.055,seed=3); return (.14,.22,-.1)
def u12(): # Kennel Heart
    L=start(); ir=M('hrt','#b03a3c','#4a1520',.2,.35,'#ffc0a8',1,cav='#0c0608',grime='#7a3a1c',gamt=.35,kind='hammer',bump=.35,scale=4,wet=.4); G=lum('#ff4a36',2.8,'#ffd090')
    h=skin([ball((-.36,0,.3),.5,s=(1,.8,1)),ball((.36,0,.27),.48,s=(1,.8,1)),ball((0,0,-.02),.7,s=(1.06,.7,1)),tube([(0,0,-.1),(.02,0,-.6),(.05,0,-1.0),(.1,0,-1.3)],[.66,.5,.26,.06])],None,.025,8,.05,3,3)
    # the hatch cut into it
    ar=[(-.27,-.42),(.27,-.42),(.27,.1)]+[(math.cos(a)*.27,.1+math.sin(a)*.27) for a in np.linspace(0,pi,9)[1:]]
    cut(h,plate(ar,None,.4,.01,flat=.5,p=(0,-.6,0))); h.data.materials.clear(); h.data.materials.append(ir); sharp(h,50)
    ball((0,-.2,-.1),.33,coal('#ff2a14',s=10,scale=3),s=(1,.5,1.3),seg=48)
    plate([(x*1.18,z*1.12-.0) for x,z in ar],L['iron'],.07,.03,holes=[ar],flat=.05,p=(0,-.5,0)); [tube([(x,-.52,-.42),(x,-.52,.1+math.sqrt(max(0,.0729-x*x)))],.028,L['steel'],8) for x in(-.13,0,.13)]
    # ears up, listening
    for s in(-1,1):
        plate([(s*.18,.62),(s*.68,.62),(s*.84,1.0),(s*.72,1.42),(s*.42,1.1)],ir,.09,.08,smooth=5,p=(0,.05,0)); plate([(s*.34,.74),(s*.62,.74),(s*.7,1.0),(s*.67,1.2),(s*.48,1.02)],M('ear','#d86a58','#7a2a2c',0,.5,None),.05,.04,smooth=5,p=(0,-.03,0))
    # spiked collar, leashes, empty collars
    q=[(math.cos(a)*(.6),-.02+math.sin(a)*.52,-.62+.0*math.cos(a)) for a in np.linspace(0,2*pi,24)]; b=lathe([(.5,-.1),(.56,-.1),(.58,.1),(.52,.1)],L['leather'],64,(0,-.0,-.62),(0,0,0),(.96,.84,1)); 
    for i in range(12): a=2*pi*i/12+.26; c,s=math.cos(a),math.sin(a); lathe([(.075,0),(.055,.04),(.0,.24)],L['steel'],16,(c*.55,s*.48,-.62),tuple(Vector((c,s,0)).to_track_quat('Z','Y').to_euler()))
    torus((0,-.56,-.72),.09,.026,L['gold'],(pi/2,0,0)); plate([(-.13,-.82),(.13,-.82),(.16,-.95),(0,-1.1),(-.16,-.95)],L['gold'],.04,.03,p=(0,-.56,0))
    for (x,z),s in(((-.95,-1.0),1),((.92,-1.15),2)): chain([(x*.62,-.1,-.6),(x*.85,-.14,-.52),(x*1.0,-.16,-.78)],.15,L['iron'],.026); torus((x,-.16,z),.2,.055,L['dleather'],(pi/2,0,0),(1,1,.85)); [rivet((x+math.cos(a)*.2,-.23,z+math.sin(a)*.17),.028,L['gold']) for a in np.linspace(0,2*pi,7)[:-1]]
    light((0,-.8,-.1),6,'#ff5a3a',.06); barnacles((.55,-.36,.42),.14,8,L['barn'],size=.06,seed=4); return (.1,.05,.32)
from a1 import crescent
ALL={k:(v,{}) for k,v in list(globals().items()) if k[0]=='u' and k[1:].isdigit()}
