from blib import *
from uniq1 import VO,allmesh
I=Matrix.Identity(4)
def grab(f,loc=(0,0,0),rot=(0,0,0),s=(1,1,1)):
    n0=set(allmesh()); r=f(); n=set(allmesh())-n0; M_=Matrix.LocRotScale(V3(loc),Euler(rot),V3((s,)*3 if isinstance(s,(int,float)) else s)); [(setattr(o,'data',o.data.copy()) if o.data.users>1 else None,o.data.transform(M_@o.matrix_world),setattr(o,'matrix_world',I)) for o in n]; return n,M_,r
def along(o,d,p): q=V3(d).normalized().to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=V3(p); o.data.transform(q@o.matrix_world); o.matrix_world=I; return o
def strips(pts,r,m,turns,w=.05,ph=0,flat=.35,skew=0):
    """bandage wound round a limb: flat ribbon following pts, elliptical by r=(rx,ry) lists"""
    P=[];n=int(turns*22); q=spl(pts,20)
    for i in range(n+1):
        t=i/n; f=t*(len(q)-1); a=min(int(f),len(q)-2); c=q[a].lerp(q[a+1],f-a); rx=np.interp(t,np.linspace(0,1,len(r[0])),r[0]); ry=np.interp(t,np.linspace(0,1,len(r[1])),r[1]); th=t*turns*2*pi+ph; P.append(V3((c.x+math.cos(th)*rx,c.y+math.sin(th)*ry,c.z+skew*math.cos(th))))
    V=[];F=[]
    for i,p in enumerate(P): c=q[min(int(i/n*(len(q)-1)),len(q)-1)]; o=V3((p.x-c.x,p.y-c.y,0)).normalized(); k=w*(1+.12*math.sin(i*1.7)); V+=[p+V3((0,0,-k))+o*-.006,p+o*.016,p+V3((0,0,k))+o*.0]
    for i in range(len(P)-1): F+=[(i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)]
    o=obj(V,F,m,60); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.02; act(o); bpy.ops.object.modifier_apply(modifier='s'); return o
def fwrap(J,m,r=1.12,skip=(),k=3):
    for i,f in enumerate(J):
        if i in skip: continue
        for (b,d,w,l) in f[:-1]:
            for j in range(k): along(torus((0,0,0),w*r*(1-.03*j),.022,m,(.25*(-1)**j,.2,0),seg=20),d,b+d*l*(j+.5)/k)
def u20(): # Handshake from Below
    L=start(); ice=gemmat('#f2ffff','#6fd8ff','#0b4a7a',g=2.4,cell=4); wr=clothm('wr','#c9bfa4','#6d6048'); sk=M('sk','#41545c','#1b2a30',0,.6); li=lum('#7fe0ff',3,'#ffffff')
    # the wearer's bandaged hand reaches down; the ice one has already taken it
    def top():
        P,J=hand(sk,curls=[.55,.6,.62,.6],thumb=(-.7,-.5,.35),tcurl=.5,wrist=1.15); strips([(0,.03,-1.15),(0,.03,-.45),(0,.03,-.05),(0,.03,.36)],([.29,.29,.38,.42],[.28,.28,.22,.19]),wr,9,.075); fwrap(J,wr); return J
    n,_,J=grab(top,(.20,.06,.50),(0,pi*.80,0),.92)
    def bot():
        n0=set(allmesh()); P,J=hand(ice,curls=[.62,.66,.66,.6],seg=True,gap=.012,thumb=(-.6,-.6,.4),tcurl=.45,wrist=1.2,r=.98); q=set(allmesh())-n0; a=list(q)[0]
        for o in q:
            if len(o.data.vertices)>800: decim(o,300/len(o.data.vertices)*1.0)
            bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); paint(o,3,.6)
        rn=random.Random(2)
        for i in range(16): z=-1.25+.05*i; a_=rn.uniform(0,2*pi); g=gemcut('kite',ice,1,.5,.4,8,rand=.7,seed=i); l=rn.uniform(.12,.30)*(1.4-.05*i); xf(g,(0,0,0),(0,0,0),(l*.35,l*.35,l)); along(g,(math.cos(a_),math.sin(a_)-.3,.9),(math.cos(a_)*.27,math.sin(a_)*.24,z))
        return J
    grab(bot,(-.16,-.36,-.42),(0,.14,0),.98)
    light((-.1,-1.0,.0),2.0,'#7fe0ff'); light((-.2,.4,-.9),2.5,'#7fe0ff'); ball((-.16,-.33,-1.42),.24,li,s=(1,.8,.5))
    for i in range(9): R.random(); a=i*.7; ball((math.cos(a)*(.5+.1*(i%3)),-.4,.1+.55*math.sin(a)),.022+.01*(i%2),li,seg=10)
    return (.08,-.12,.25)
def plates(J,m,go=None,arc=1.08,r=1.18,claw=None,gap=.04):
    """armoured finger lames over joints from hand()"""
    for f in J:
        for j,(b,d,w,l) in enumerate(f[:-1]):
            s=shell([(-.02,w*r,w*r*.95,0),(l*.5,w*r*1.03,w*r,0),(l*.98-gap,w*r*.88,w*r*.86,0),(l*1.04-gap,w*r*.62,w*r*.62,0)],m,arc=(-pi*arc,(arc-1)*pi),seg=20,th=.028,ang=50); Y=V3((0,1,0)); Y=(Y-d*Y.dot(d)).normalized(); X=Y.cross(d); q=Matrix((X,Y,d)).transposed().to_4x4(); q.translation=b; s.data.transform(q)
            if go: along(torus((0,0,0),w*r,.02,go,seg=24),d,b)
        if claw: b,d,w,l=f[-1]; tube([b-d*.03,b+d*.10+V3((0,-.04,0)),b+d*.24+V3((0,-.14,0))],[w*.95,w*.6,.004],claw,10)
def u21(): # Red Ledger
    L=start(); dk,go=L['dark'],L['gold']; bk=M('book','#8e1c22','#3a080e',0,.45,'#e8806a',.9,kind='leather',scale=5,bump=.4,wet=.3); pg=M('page','#cdb98c','#8a7044',0,.8,'#fff8e0',.6,bump=.2,scale=8); red=lum('#e01022',1.5,'#ff3a40')
    P,J=hand(L['dleather'],curls=[.30,.22,.22,.32],spread=1.1,wrist=.8); plates(J,dk,go); 
    for f in J[:4]: b,d,w,l=f[-1]; tube([b,b+d*.12+V3((0,-.02,0)),b+d*.36+V3((0,-.12,0))],[w*.9,w*.55,.004],bk,10); tube([b+d*.10+V3((0,-.06,0)),b+d*.34+V3((0,-.14,0))],[.012,.004],red,6)
    # the back of the hand is a ledger lying open, chained shut at the wrist
    for k in(-1,1):
        plate([(0,-.52),(k*.50,-.44),(k*.52,.36),(0,.30)],bk,.04,.02,p=(0,-.30,-.02),rot=(0,0,-k*.22)); 
        for i in range(5): plate([(0,-.46+.004*i),(k*(.46-.012*i),-.39),(k*(.47-.012*i),.31),(0,.25)],pg,.012,.006,p=(0,-.345-.024*i,-.02),rot=(0,0,-k*(.22-.045*i)))
    tube([(0,-.44,-.50),(0,-.46,-.1),(0,-.44,.26)],.026,go)
    # five-bar tallies, the last one still wet
    for k in(-1,1):
        for r_ in range(4):
            for c_ in range(2):
                x0=k*(.13+.20*c_); z0=.17-.17*r_
                if k>0 and r_==3 and c_==1: continue
                y=-.475+.015*abs(x0)*4*0-.0
                for i in range(4): tube([(x0+k*(.03*i-.045),y+.03*abs(x0),z0-.05),(x0+k*(.03*i-.045)+.006,y+.03*abs(x0)-.004,z0+.05)],.010,red,6)
                tube([(x0-.08,y+.03*abs(x0)-.01,z0-.03),(x0+.08,y+.03*abs(x0)-.01,z0+.03)],.010,red,6)
    light((0,-1.0,-.05),2.2,'#ff2b3a')
    shell([(-1.38,.52,.46,.03),(-1.05,.47,.42,.03),(-.72,.38,.34,.03),(-.52,.36,.32,.03)],bk,th=.05,seg=80)
    for z,r in((-1.38,.55),(-.56,.40)): torus((0,.03,z),r,.035,go,s=(1,.89,1))
    for i in range(3): z=-.74-.21*i; r=.41+.055*i; torus((0,.03,z),r,.045,dk,s=(1,.89,1)); chain([(math.cos(a)*(r+.05),.03+math.sin(a)*(r*.89+.05),z-.1) for a in np.linspace(-pi*.95,-pi*.05,14)],.11,go,.018) if i<2 else None
    tube([(.08,-.50,-.50),(.10,-.54,-.75),(.05,-.55,-1.0),(.12,-.56,-1.28)],.018,red); ball((.12,-.57,-1.33),.04,red,s=(1,1,1.4),seg=14)
    return (.06,.12,.24)
def u22(): # Second Hand
    L=start(); le,go=L['leather'],L['gold']; mt=lum('#4dffc8',2.6,'#f0fff8'); gh=bpy.data.materials.new('gh'); gh.use_nodes=True; N,K,p=nodes(gh); N.clear(); o=N.new('ShaderNodeOutputMaterial'); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.45; e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=rgb('#4dffc8'); e.inputs[1].default_value=1.0; t=N.new('ShaderNodeBsdfTransparent'); mx=N.new('ShaderNodeMixShader'); r=N.new('ShaderNodeMapRange'); K.new(w.outputs['Facing'],r.inputs[0]); r.inputs[3].default_value=.10; r.inputs[4].default_value=.95; K.new(r.outputs[0],mx.inputs[0]); K.new(t.outputs[0],mx.inputs[1]); K.new(e.outputs[0],mx.inputs[2]); K.new(mx.outputs[0],o.inputs[0])
    sk=M('sk','#5b4636','#2a1c14',0,.55,kind='leather',scale=7)
    P,J=hand(le,curls=[.28,.2,.22,.3],spread=1.2,wrist=.85); fwrap(J,L['dleather'],1.1,k=2)
    grab(lambda:hand(gh,curls=[.1,.08,.08,.12],spread=1.35,wrist=.85),(.46,.55,.16),(0,.32,0),1.06); grab(lambda:hand(gh,curls=[.1,.08,.08,.12],spread=1.35,wrist=.85),(.80,.95,.18),(0,.58,0),1.06)
    # a watch where the pulse should be, with only the one hand
    c=(0,-.22,-.02); lathe([(.36,-.04),(.40,.0),(.40,.07),(.35,.11),(.31,.07),(0,.06)],go,64,c,(pi/2,0,0)); lathe([(.0,.065),(.30,.065),(.30,.075),(0,.076)],M('dial','#0f2a2a','#07181a',0,.3,wet=1),48,c,(pi/2,0,0))
    for i in range(12): a=2*pi*i/12; big=i%3==0; tube([(math.cos(a)*(.21 if big else .24),-.315,-.02+math.sin(a)*(.21 if big else .24)),(math.cos(a)*.28,-.315,-.02+math.sin(a)*.28)],.014 if big else .009,mt,6)
    a=1.05; tube([(-math.cos(a)*.09,-.33,-.02-math.sin(a)*.09),(0,-.335,-.02),(math.cos(a)*.27,-.33,-.02+math.sin(a)*.27)],[.022,.02,.006],mt); ball((0,-.34,-.02),.035,go,seg=14); light((0,-.8,0),1.6,'#4dffc8')
    [tube([(math.cos(b)*.27,-.32+.004*j,-.02+math.sin(b)*.27) for b in np.linspace(a-.9+.0,a,10)],[.003+.0012*i for i in range(10)],mt,6) for j in range(1)]
    lathe([(.0,0),(.04,0),(.05,.03),(.04,.07),(0,.08)],go,14,(.43,-.25,-.02),(0,pi/2,0)); [chain([(k*.38,-.22,-.02+.0),(k*.46,-.05,-.1),(k*.40,.15,-.15)],.1,go,.018) for k in(-1,1)]
    shell([(-1.30,.46,.40,.03),(-1.0,.42,.37,.03),(-.70,.36,.32,.03),(-.50,.36,.31,.03)],le,th=.045,seg=80)
    for z,r in((-.66,.40),(-.92,.44),(-1.16,.475)): lathe([(r-.03,-.05),(r+.01,-.05),(r+.015,.05),(r-.03,.05)],L['dleather'],64,(0,.03,z),s=(1,.88,1)); b=plate([(-.09,-.09),(.09,-.09),(.09,.09),(-.09,.09)],go,.03,.02,holes=[[(-.05,-.05),(.05,-.05),(.05,.05),(-.05,.05)]]); xf(b,(-.05,.03-r*.88-.03,z))
    return (.06,.0,.22)
def u49(): # Hands of the Kelpmother
    L=start(); kp=M('kp','#4e8a3a','#16381e',0,.3,'#c0ee7a',.8,cav='#04120a',bump=.5,scale=7,wet=1,sss=.12); eg=lum('#a8ff5a',2.6,'#fbffdc'); lf=M('lf','#6fae3e','#24501f',0,.3,'#d8ff8a',.7,bump=.5,scale=9,wet=1)
    def h():
        P,J=hand(kp,curls=[.42,.40,.42,.5],spread=1.25,thumb=(-.75,-.35,.6),tcurl=.3,wrist=1.05,disp=.05)
        for f in J: b,d,w,l=f[-1]; tube([b,b+d*.12,b+d*.2+V3((.05,-.12,0)),b+d*.18+V3((.10,-.20,-.05))],[w*.9,w*.6,.03,.006],kp,10)
        for i in range(4): a=-pi*.9+i*.65; weed([(math.cos(a)*.28,math.sin(a)*.27,-.45),(math.cos(a)*.42,math.sin(a)*.42,-.75),(math.cos(a+.2)*.36,math.sin(a+.2)*.42,-1.05),(math.cos(a)*.55,math.sin(a)*.55,-1.40)],.11,lf,i)
        for i in range(3): torus((0,.03,-.5-.18*i),.285,.035,kp,(.2,.15*(-1)**i,0))
    grab(h,(-.58,0,-.1),(0,-.10,.45)); grab(h,(.58,0,-.1),(0,.10,-.45),(-1,1,1))
    # what they are carrying
    ball((0,-.36,.52),.33,L['mist'] if 'mist' in L else glass('#d8ffb0'),s=(1,1,1.1)); ball((0,-.36,.50),.20,eg); [ball((x,-.42,z),r,eg,seg=20) for x,z,r in((-.30,.20,.13),(.31,.24,.12),(.05,.10,.12),(-.12,.95,.075),(.20,1.02,.055),(.02,1.18,.04))]; light((0,-1.1,.5),2.6,'#a8ff5a'); light((0,.3,.4),2,'#a8ff5a')
    for x,z,b in((-.12,.95,-.25),(.20,1.02,.35),(.02,1.18,.05)): tube([(b*.3,-.36,.78),(b*.7,-.38,.88),(x,-.42,z-.05)],.012,lf,6)
    tube([(-.6,.1,-.55),(-.2,-.05,-.75),(.2,-.05,-.75),(.6,.1,-.55)],.07,kp); [ball((x,-.12,-.78),.08,L['pearl'],seg=20) for x in(-.2,0,.2)]
    return (.1,0,.0)
def u50(): # Final Argument
    L=start(); ir,br,go=L['iron'],L['bronze'],L['gold']; f_=lum('#ff8a2a',3,'#fff3c0')
    # a mailed fist whose knuckles are four loaded barrels
    skin([ball((0,.0,.0),.52,s=(1.05,.85,.9)),tube([(0,.02,-.2),(0,.05,-.9)],[.36,.34])],L['dleather'],.03,5)
    for i in range(4):
        x=-.42+.28*i; z=.36-.035*abs(i-1.3); c=V3((x,-.42,z)); lathe([(.10,0),(.145,.0),(.15,.10),(.125,.14),(.125,.42),(.155,.45),(.155,.56),(.10,.57),(.085,.30),(0,.28)],[br,ir][i%2],32,c+V3((0,.16,-.04)),(pi/2-.18,0,0)); ball(c+V3((0,-.13,.02)),.088,f_,s=(1,.7,1),seg=18)
        for j in range(2): q=plate([(-.13,-.13),(.13,-.13),(.13,.13),(-.13,.13)],ir,.06,.045); xf(q,(x,-.50+.04*j,.06-.27*j),(.12+.5*j,0,0))
        o=plate([(-.13,-.20),(.13,-.20),(.12,.16),(-.12,.16)],ir,.06,.045); xf(o,(x,-.02,.52-.03*abs(i-1.3)),(-1.25,0,0)); rivet((x,-.10,.60-.03*abs(i-1.3)),.035,go,(0,-.3,1))
    tube([(-.54,-.12,-.30),(-.60,-.40,-.18),(-.36,-.62,-.08),(-.05,-.66,-.06)],[.16,.17,.15,.12],ir); lathe([(.165,-.03),(.19,0),(.165,.03)],go,24,(-.56,-.36,-.19),(.9,-.4,0)); light((0,-1.3,.4),3,'#ff8a2a')
    for i,x in enumerate((-.42,-.14,.14,.42)): 
        if i in(1,3): flame((x,-.92,.34),.42,.09,'#ff7a2a',seed=i)
    # breech on the forearm: reload lever, touch-hole, three spent letters of the alphabet
    shell([(-1.42,.56,.52,.05),(-1.05,.50,.46,.05),(-.66,.42,.40,.04),(-.40,.44,.42,.03)],ir,th=.06,seg=80)
    for z,r in((-1.42,.59),(-1.02,.525),(-.42,.475)): torus((0,.05,z),r,.045,br,s=(1,.92,1)); [rivet((math.cos(a)*(r+.03),.05+math.sin(a)*(r*.92+.03),z),.035,go,(math.cos(a),math.sin(a),0)) for a in np.linspace(-pi*.92,-pi*.08,8)]
    for k in(-1,0,1): lathe([(0,-.30),(.075,-.30),(.09,-.26),(.09,.22),(.05,.30),(0,.31)],br,20,(k*.22,-.50-.03*(k==0),-.72-.0),(.10,0,0))
    tube([(.50,-.05,-.75),(.78,-.10,-.62),(.86,-.12,-.30)],[.05,.045,.045],br); ball((.87,-.12,-.24),.08,L['wood'],seg=20)
    barnacles((-.32,-.46,-1.18),.14,8,L['barn'],(-.4,-1,0),.055,3); salt((.26,-.50,-1.22),.12,8,L['salt'],.034,2)
    return (.16,.10,.42)
def u23(): # Wake Runners
    L=start(); hd=M('hd','#2a7f8a','#0e333c',0,.4,'#a8f0ea',.9,kind='leather',scale=6,bump=.35,wet=.5); se=water('#1590b8','#e8ffff',.34); fo=lum('#bff6ff',2.4)
    foot(hd,L['dleather'],top=.80,sh=(.33,.29,.25,.27),toe=(.25,.25,.23,.15)); VO(L,(.28,0,.80),.30,(1,1,.2)); torus((.28,0,.80),.33,.05,L['rope']) 
    upd(); T=bvh(allmesh()); 
    for z in(.5,.16,-.2,-.5): 
        P=[(.24+math.cos(a)*(.33-.02*(z<0)),math.sin(a)*(.33-.02*(z<0)),z+.05*math.cos(a)) for a in np.linspace(0,2*pi,26)]; tube(P,.035,L['dleather']); b=plate([(-.08,-.08),(.08,-.08),(.08,.08),(-.08,.08)],L['gold'],.03,.02,holes=[[(-.045,-.045),(.045,-.045),(.045,.045),(-.045,.045)]]); xf(b,(.10,-.33,z-.02),(0,0,-.3))
    # rope-cleated sole
    [tube([(x,-.27,-1.0),(x+.03,-.29,-.92),(x+.02,-.24,-.84)],[.035,.045,.02],L['gold'],8) for x in(-.7,-.5,-.3,-.1,.1)]
    # the wake: the wave breaks off the heel and never catches up
    O=[]
    for i,(z,l,h) in enumerate(((-.86,1.35,.30),(-.55,1.15,.42),(-.18,.95,.46),(.25,.72,.42))):
        O.append(tube([(.42,0,z),(.42+l*.45,.04*(-1)**i,z+.02),(.42+l*.85,.05*(-1)**i,z+h*.45),(.42+l,.0,z+h),(.42+l*.86,-.04,z+h*1.18),(.42+l*.72,-.05,z+h*1.0)],[.20,.20,.15,.10,.06,.02],None,14))
    O.append(tube([(.44,0,-.95),(.46,0,-.3),(.44,0,.35)],[.16,.17,.10],None)); w=skin(O,se,.026,5,.05,3,2); rn=random.Random(3)
    for i in range(26): t=rn.random(); ball((.9+t*.95,-.12-rn.random()*.1,-.80+rn.random()*1.5*(.4+t*.6)),rn.uniform(.018,.05),fo if i%3==0 else se,seg=10)
    for i,(z,l,h) in enumerate(((-.86,1.35,.30),(-.55,1.15,.42),(-.18,.95,.46),(.25,.72,.42))): tube([(.62,-.17,z+.05),(.42+l*.6,-.17,z+.12+h*.12),(.42+l*.92,-.10,z+h*.6),(.42+l*1.03,-.06,z+h*1.05),(.42+l*.86,-.10,z+h*1.24)],[.006,.022,.028,.028,.008],fo,8)
    light((1.1,-.9,-.3),1.6,'#7fe8ff'); pair(.36,.7,[o for o in allmesh() if o!=w and o.data.materials[0]!=se and o.data.materials[0]!=fo])
    return (.14,-.10,.34)
def u24(): # Stillstep
    L=start(); si=M('silk','#6d62b8','#2b2560',0,.35,'#e0d8ff',.7,bump=.12,scale=5,wet=.3,cav='#0c0a24'); go=L['gold']; li=lum('#b8a8ff',2.8,'#ffffff'); gl=glass('#d8ccff')
    P=[tube([(.3,0,-.58),(-.1,0,-.60),(-.50,0,-.68),(-.86,0,-.66),(-1.08,0,-.42),(-1.02,0,-.22),(-.88,0,-.24)],[.25,.26,.24,.17,.09,.05,.03]),ball((.34,0,-.60),.25,s=(1,1,1.1))]; o=skin(P,si,.022,5); cut(o,ball((.18,0,-.30),.26,s=(1.55,.78,.85))); o.data.materials.clear(); o.data.materials.append(si); ball((.16,0,-.52),.2,L['void'],s=(1.6,.9,.6)); ball((-.87,0,-.26),.06,L['pearl'],seg=20)
    tube([(.18+math.cos(a)*.40,math.sin(a)*.205,-.44+.12*max(0,math.cos(a))) for a in np.linspace(0,2*pi,30)],.028,go); upd(); T=bvh(allmesh())
    for k in range(3): x=-.35-.17*k; q=drape(T,[(x-.05,-.78),(x+.03,-.66),(x-.02,-.54),(x+.05,-.46)],.0); len(q)>3 and tube(q,.018,go,8)
    p=onf(T,-.30,-.60,.02); 
    # heel: an hourglass whose sand has stopped halfway
    lathe([(.15,0),(.15,.03),(0,.03)],go,32,(.42,0,-.86)); lathe([(.13,-.02),(.14,-.12),(.03,-.24),(.14,-.36),(.13,-.46)],gl,32,(.42,0,-.86)); lathe([(0,-.12),(.11,-.12),(.02,-.235),(0,-.24)],li,24,(.42,0,-.86)); lathe([(0,-.33),(.05,-.37),(.115,-.45),(0,-.45)],li,24,(.42,0,-.86)); lathe([(.15,-.49),(.16,-.46),(0,-.46)],go,32,(.42,0,-.86)); tube([(.42,0,-1.1),(.42,0,-1.2)],.008,li); [tube([(.42+math.cos(a)*.14,math.sin(a)*.14,-.86),(.42+math.cos(a)*.14,math.sin(a)*.14,-1.33)],.014,go,6) for a in(.6,2.7,4.7)]
    q=pair(.52,.66)
    # one step on still water: rings that never spread
    for i,(r,w) in enumerate(((.34,.034),(.62,.028),(.90,.02))): torus((-.02,.18,-1.40),r,w,li,s=(1.25,.75,1),seg=96)
    light((-.2,-.8,-1.1),1.6,'#b8a8ff')
    for x,z in((-.62,-1.12),(-.34,-1.0),(-.78,-.98)): ball((x,-.2,z),.045,li,s=(1,1,1.0),seg=16); 
    return (.32,0,.30)
def u51(): # Warm Feet
    L=start(); ir,br=L['iron'],L['bronze']; co=coal('#ff5a1f',s=11,scale=4.2); fl=lum('#ff7a2a',3,'#fff0b0')
    foot(co,ir,top=.72,sh=(.33,.30,.27,.27),toe=(.25,.26,.25,.18)); ball((.28,0,.74),.30,co,s=(1,1,.5))
    # stove plates with the fire showing at every joint
    g=[(-.50,.33,.31),(-.22,.35,.33),(.10,.38,.36),(.42,.42,.40)]
    for i,(z,r0,r1) in enumerate(g): lathe([(r0-.02,.0),(r0+.02,-.02),(r1+.035,.23),(r1+.01,.25),(r1-.03,.23)],ir,8 if 0 else 40,(.24,0,z)); torus((.24,0,z+.235),r1+.03,.026,br); [rivet((.24+math.cos(a)*(r1+.03),math.sin(a)*(r1+.03),z+.12),.026,br,(math.cos(a),math.sin(a),0)) for a in np.linspace(-pi*.95,-pi*.05,6)]
    for i in range(4): x=-.30-.18*i; tube([(x,-.29+.03*i,-.86),(x+.05,-.27+.03*i,-.58-.04*i),(x+.10,0,-.40-.08*i),(x+.05,.27-.03*i,-.58-.04*i),(x,.29-.03*i,-.86)],[.07,.085,.09,.085,.07],ir,12)
    # a little firebox door in the shin
    plate([(-.17,-.16),(.17,-.16),(.17,.14),(.10,.22),(-.10,.22),(-.17,.14)],br,.05,.03,p=(.20,-.42,.18),holes=[[(-.11,-.10),(.11,-.10),(.11,.11),(.06,.15),(-.06,.15),(-.11,.11)]]); plate([(-.11,-.10),(.11,-.10),(.11,.11),(.06,.15),(-.06,.15),(-.11,.11)],fl,.01,.008,p=(.20,-.40,.18)); [tube([(.20+x,-.47,.09),(.20+x,-.47,.32)],.014,ir,6) for x in(-.05,0,.05)]; light((.18,-.9,.2),2,'#ff7a2a'); light((-.5,-.7,-.7),1.2,'#ff7a2a')
    # stovepipe at the calf
    tube([(.56,.10,-.10),(.80,.10,.10),(.80,.10,.62),(.80,.10,.98)],[.09,.095,.095,.095],ir); [torus((.80,.10,z),.11,.022,br) for z in(.35,.70)]; lathe([(.17,0),(.18,.03),(.02,.14),(0,.14)],ir,20,(.80,.10,1.02)); 
    q=pair(.80,.85)
    for x,s in((.18,1),(.40,2),(.30,4)): flame((x,-.02,.74),.62+.12*(s%3),.11,'#ff6a22',seed=s)
    for x,s in((1.02,3),(1.18,6)): flame((x,.85,.74),.5,.10,'#ff6a22',seed=s)
    sp=random.Random(2); [ball((sp.uniform(-.2,1.2),-.1,sp.uniform(1.1,1.7)),sp.uniform(.012,.028),fl,seg=8) for i in range(9)]
    return (.16,0,.42)
def loopbelt(m,r=.24,rx=1.0,ry=.8,th=.04): return lathe([(rx-.05,-r),(rx,-r-.01),(rx+th,-r*.8),(rx+th,r*.8),(rx,r+.01),(rx-.05,r)],m,128,s=(1,ry/rx,1))
def vial(p,c,h=.42,r=.10,L=None,rot=(0,0,0),s=1.5,kind=0):
    li=lum(c,s); gl=glass('#ffffff'); f=.62; prof=[(0,-h),(r,-h+.02),(r*1.02,-h*.45),(r*.9,-h*.2),(r*.42,-.02),(r*.42,.06)] if kind==0 else [(0,-h),(r*.8,-h+.02),(r*1.35,-h*.62),(r*1.0,-h*.25),(r*.36,-.04),(r*.36,.06)]
    O=[lathe([(a*1.06,z) for a,z in prof],gl,24),lathe([(a*.86,z+.015) for a,z in prof[:4]]+[(0,prof[3][1]+.015)],li,24),lathe([(r*.40,.04),(r*.50,.05),(r*.46,.17),(0,.18)],L['wood'],14),torus((0,0,-.0),r*.52,.018,L['gold']),torus((0,0,-h*.5),r*1.10,.014,L['gold'])]; return xf(O,p,rot)
def u25(): # Room for More
    L=start(); sa=clothm('sash','#c0453e','#561420','#ffb8a0',wet=.2); go=L['gold']; C=['#ff6b57','#5fe0b7','#ffc247','#7fc8ff','#ff8ad0','#b8f04a','#c08cff']
    for z,r in((.12,.10),(0,.12),(-.12,.10)): tube([(math.cos(a)*1.0,math.sin(a)*.8,z+.03*math.sin(a*5+z*9)) for a in np.linspace(0,2*pi,60)],r,sa)
    # bandolier crammed two rows deep
    rn=random.Random(4); i=0
    for row,(dz,dr,n,span) in enumerate(((-.02,.12,15,1.36),(.24,.02,12,1.18))):
        for j in range(n):
            a=-pi/2+(j/(n-1)-.5)*2*span
            if abs(a+pi/2)<.24 and row==0: continue
            q=vial((0,0,0),C[(j*3+row*2)%7],.40+.16*rn.random(),.085+.025*rn.random(),L,(0,0,0),1.7,(j+row)%2); mm=Matrix.LocRotScale(V3((math.cos(a)*(1.0+dr),math.sin(a)*(.8+dr),dz+.18)),Euler((rn.uniform(-.1,.1),rn.uniform(-.22,.22),0)),V3((1,1,1))); [o.data.transform(mm) for o in q]
    for r_ in(1.10,): [torus((math.cos(a)*1.12,math.sin(a)*.92,-.02),.13,.024,L['dleather'],(0,0,a),seg=20) for a in np.linspace(-pi*.95,-pi*.05,11)]
    # the big one, grinning, that still has space
    y=-1.08; lathe([(0,-.60),(.18,-.58),(.36,-.42),(.40,-.20),(.30,.02),(.13,.14),(.12,.34),(.17,.36)],glass('#ffffff'),48,(0,y,-.10)); lathe([(0,-.56),(.17,-.54),(.33,-.41),(.36,-.24),(0,-.22)],lum('#ff6b57',2.2,'#ffe0c8'),48,(0,y,-.10)); [torus((0,y,z),r,.026,go) for z,r in((.05,.14),(-.32,.41),(.24,.18))]; [tube([(math.cos(a)*.13,y+math.sin(a)*.13,.04),(math.cos(a)*.38,y+math.sin(a)*.38,-.16),(math.cos(a)*.40,y+math.sin(a)*.40,-.34),(math.cos(a)*.16,y+math.sin(a)*.16,-.69)],.02,go,8) for a in np.linspace(0,2*pi,7)[:-1]]; lathe([(.12,0),(.13,.02),(.15,.20),(0,.22)],L['wood'],20,(.0,y,.26)); light((0,y-.6,-.3),2.0,'#ff6b57')
    # tails of the sash
    for k,x in((-1,-.62),(1,-.78)): weed([(x,-.80,-.05),(x-.10,-.95,-.45),(x+.05*k,-.92,-.80),(x-.10,-.95,-1.18)],.16,sa,k); 
    [tube([(x,-.95,-1.10),(x+.01,-.96,-1.26)],.016,go,6) for x in np.linspace(-.98,-.72,6)]
    return (.36,0,.18)
def u26(): # Threefold Knot
    L=start(); C=[('#e2571c','#ff8a3c','#7a1f08'),('#58b8e0','#a8f0ff','#12466a'),('#e8bc28','#fff07a','#7a5608')]; go=L['gold']
    RP=[M('r%d'%i,a,c,0,.65,None,0,cav='#0c0a08',bump=.6,scale=14,emit=b,estr=.18) for i,(a,b,c) in enumerate(C)]; LI=[lum(b,2.6) for a,b,c in C]
    # three laid ropes round the waist, braided
    for i in range(3):
        P=[]
        for t in np.linspace(-pi/2+.42,1.5*pi-.42,110): w=t*7+2*pi*i/3; P.append((math.cos(t)*(1.0+.10*math.cos(w)),math.sin(t)*(.8+.10*math.cos(w)),.15*math.sin(w)))
        twist(P,.105,RP[i],60,3,3)
    # the knot itself: three loops, each through the other two
    y=-.92
    for i in range(3):
        P=[]; 
        for t in np.linspace(0,2*pi,49):
            u=t; r0=.30; x=math.cos(u)*.36; z=math.sin(u)*.20+.0; a=pi/2+2*pi*i/3; X=math.cos(a)*(x+.24)-math.sin(a)*z*1.0; Z=math.sin(a)*(x+.24)+math.cos(a)*z*1.0; P.append((X,y-.10-.085*math.cos(3*u/1.0+.6),Z))
        twist(P,.115,RP[i],14,3,3); tube([(p[0],p[1]-.115,p[2]) for p in P[1:-1]],.014,LI[i],6)
    for i in range(3): a=pi/2+2*pi*i/3; light((math.cos(a)*.5,y-.8,math.sin(a)*.5),1.0,C[i][1])
    ball((0,y-.16,0),.11,L['pearl']); torus((0,y-.13,0),.13,.03,go,(pi/2,0,0))
    # tails: ember, icicle, spark
    T=[(-.40,-.02),(.0,.05),(.40,-.02)]
    for i,(x,dx) in enumerate(T): twist([(x*.6,y+.02,-.32),(x,y-.02,-.62),(x+dx,y,-.95)],.10,RP[i],5,3); lathe([(.10,-.05),(.13,0),(.13,.08),(.10,.12)],go,24,(x+dx,y,-1.02))
    flame((T[0][0]+T[0][1],y,-1.02),-.50,.10,'#ff7a2a',seed=1); g=gemcut('kite',gemmat('#f4ffff','#8fe4ff','#1c6a9a',g=2.6),1,.45,.4,8,rand=.6); xf(g,(T[1][0]+T[1][1],y,-1.30),(0,0,0),(.13,.13,.27)); 
    tube([(x+.42,y,z) for x,z in((0,-1.02),(-.07,-1.18),(.06,-1.24),(-.05,-1.40),(.05,-1.45),(-.02,-1.64))],[.03,.035,.035,.03,.025,.004],LI[2],6) if 0 else plate([(.02,-1.04),(-.10,-1.32),(.0,-1.32),(-.08,-1.62),(.14,-1.24),(.03,-1.24),(.12,-1.04)],LI[2],.03,.015,p=(T[2][0]+T[2][1]-.02,y,0))
    return (.34,0,.18)
ALL={k:v for k,v in list(globals().items()) if k[0]=='u' and k[1:].isdigit() and v.__module__=='uniq2'}
OPT={k:dict(bloom=.35,k=.9) for k in ALL}
