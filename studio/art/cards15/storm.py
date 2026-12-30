from shelf import *
from pyre import lantern
def icem(g=1.6,cell=4): return gemmat('#f4ffff','#8fd4ee','#0d3f62',g=g,cell=cell)
def shard(m,p,d,r,l,seed=0,k=5):
    """a long splinter of ice from p along d"""
    rn=random.Random(seed*7+1); a0=rn.random()*6; V=[]
    for z,q in ((0,.55),(l*rn.uniform(.35,.55),1)): V+=[(math.cos(a0+i/k*2*pi)*r*q*rn.uniform(.7,1.15),math.sin(a0+i/k*2*pi)*r*q*rn.uniform(.7,1.15),z+rn.uniform(-.06,.06)*l) for i in range(k)]
    V.append((rn.uniform(-.2,.2)*r,rn.uniform(-.2,.2)*r,l)); o=hull(V,m); q=V3(d).normalized().to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=V3(p); o.data.transform(q); paint(o,seed,.7); return o
def icicle(m,p,l,r,seed=0):
    rn=random.Random(seed); p=V3(p); return tube([p+V3((0,0,.03)),p+V3((rn.uniform(-.01,.01),0,-l*.3)),p+V3((rn.uniform(-.02,.02),0,-l*.7)),p+V3((0,0,-l))],[r,r*.8,r*.4,.004],m,10)
def frostm(name='fr'): return M(name,'#eef8fa','#a8cfdc',0,.35,'#ffffff',.5,cav='#3a6a80',bump=.9,scale=14,sss=.25,wet=.5)
def clearice(): 
    m=M('cice','#e4f6fb','#9fd0e2',0,.06,'#ffffff',.6,cav='#0c3a54',bump=.35,scale=5,sss=.2,wet=1,emit='#4fb0d8',estr=.05); m.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.55; m.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.3; return m
def slate(m,w,h,t,M_,seed=0,brk=0):
    """one hung slate, w by h, its foot chipped"""
    rn=random.Random(seed); n=7; P=[(-w/2,h/2),(w/2,h/2)]+[(w/2-w*i/n,-h/2+rn.uniform(-.02,.035)*h) for i in range(n+1)]
    if brk: P=[(-w/2,h/2),(w*.22,h/2),(w*.30,h*.36),(w*.42,h*.30),(w/2,h*.12)]+P[2:]
    o=plate(P,m,t,.02); o.data.transform(M_); return o
def rooffrost():
    L=start(); sl=[M('sl%d'%i,a,b,0,.28,'#9fb8c4',.7,cav='#020507',bump=.8,scale=4,wet=.8) for i,(a,b) in enumerate((('#3c4a56','#151d25'),('#2e3a46','#10171d'),('#47545c','#1a2329')))]; fr=frostm(); ice=clearice(); bk=M('brick','#7a4a38','#33201a',0,.45,'#c89a80',.8,cav='#0a0604',bump=.9,scale=5,wet=.4); rn=random.Random(3)
    # the ridge runs from front left up into the picture on the right; both slopes fall away
    ang=48; G=T_((.0,0,.55),(0,0,-58))
    def slope(k):
        S=Matrix.Rotation(math.radians(k*0),4,'Z')@(Matrix.Rotation(pi,4,'Z') if k<0 else I4)@Matrix.Rotation(math.radians(-(90-ang)),4,'X')
        for r in range(8):
            for c in range(-7,8):
                x=c*.50+.25*(r%2); z=-.30-r*.44; m_=S@T_((x,-.05+.012*rn.random()-.02,z),(-4,0,rn.uniform(-2,2))); slate(sl[rn.randrange(3)],.485,.66,.028,G@m_,r*20+c)
                f=noise.noise(V3((x*1.1,k*3,2.0)))*1.1+1.9-(r*.44) # frost comes down from the ridge in tongues
                if f>0:
                    l=min(1,f*1.3)*.60; n=9; w=.23; P=[(-w,.30),(w,.30)]+[(w-2*w*i/n,.30-l*(.75+.45*noise.noise(V3((x*3+i*.55,r*2.1,k+5))))) for i in range(n+1)]; o=plate(P,fr,.022,.018); o.data.transform(G@S@T_((x,-.095,z),(-4,0,0))); rough(o,.02,9,r)
                    if rn.random()<.35: icicle(ice,(0,0,0),rn.uniform(.10,.30),.028,r+c).data.transform(G@S@T_((x+rn.uniform(-.2,.2),-.10,z-.33)))
    slope(1); slope(-1)
    for i in range(-6,7): o=tube([(i*.56-.27,0,.02),(i*.56+.27,0,.03)],.13,sl[1],14); o.data.transform(G); q=skin([ball((i*.56+rn.uniform(-.25,.25),rn.uniform(-.07,.07),.13),rn.uniform(.10,.17),s=(1.6,.8,.42),seg=14) for _ in range(5)],fr,.03,2,.02,12); q.data.transform(G)
    with group(G@T_((1.15,0,0))):
        for r in range(9):
            for i in range(3):
                for q in ((-1,0),(1,0)): block(bk,((i-1)*.27+.0,q[0]*.27,-.35+r*.155),(.26,.13,.145),(0,0,0),r*9+i,.03)
            for y in(-.13,.13): [block(bk,(x,y,-.35+r*.155),(.13,.26,.145),(0,0,0),r*7+int(x*9),.03) for x in(-.36,.36)]
        plate([(-.52,-.40),(.52,-.40),(.52,.40),(-.52,.40)],bk,.07,.03,p=(0,0,1.02),rot=(-pi/2,0,0)); lathe([(.20,0),(.17,.45),(.21,.47),(.21,.56),(.15,.56)],bk,28,(0,0,1.07)); skin([ball((rn.uniform(-.5,.5),rn.uniform(-.38,.38),1.10),rn.uniform(.10,.2),s=(1.4,1.2,.45),seg=14) for _ in range(26)],fr,.03,3,.03,10); [icicle(ice,(x,-.41,1.0),rn.uniform(.12,.40),.035,int(x*40)) for x in np.arange(-.46,.5,.11)]; [icicle(ice,(-.53,y,1.0),rn.uniform(.12,.40),.035,int(y*40)) for y in np.arange(-.36,.4,.11)]
    lamp((-3.2,-3,3.2),150,'#ffcf90',1.1); lamp((3,3,3),900,'#9fd8e6',1.,(0,0,.5)); lamp((-3,2.4,2.4),420,'#9fd8e6',1.,(0,0,.5)); lamp((0,-4,4),90,'#a8d8ee',2.); cam0(4.0,el=14,at=(.0,0,.62)); shootc('rooffrost')
def looseslate():
    L=start(); sl=M('sl','#2c4a5e','#0e1a24',0,.50,'#6f93a6',.2,cav='#030608',bump=1.,scale=3.2,wet=.12,radius=.05); dk=M('dk','#0c1216','#04070a',0,.5,'#24343c',.6,cav='#010203',bump=.7,scale=4,wet=.6); ir=iron_('nl',.6); rn=random.Random(6)
    with group(T_((.10,-.5,.16),(-24,32,-30))):
        P=[(-.80,1.12),(.80,1.12),(.82,-.34),(.70,-.42),(.62,-.40),(.44,-.62),(.36,-.60),(.12,-.86),(-.02,-.84),(-.20,-1.02),(-.44,-1.06),(-.60,-1.14),(-.82,-1.10)]
        for i,(dx,q) in enumerate(((0,1),(.02,.985),(-.015,.97),(.02,.95))): pl_=plate([(x*q+dx,z*q) for x,z in P],sl,.045,.022,p=(0,(i-1.5)*.066,0),holes=[[(hx+.05*math.cos(a),.86+.05*math.sin(a)) for a in np.linspace(0,2*pi,13)[:-1]] for hx in(-.50,.50)]); rough(pl_,.012,5,i)
        tube([(-.50,-.28,.92),(-.50,-.10,.865),(-.50,.2,.80)],[.075,.036,.01],ir,10); barnacles((-.45,-.13,-.62),.22,9,L['barn'],(0,-1,0),.05,4)
    for i in range(46):
        a=rn.uniform(-.6,1.9); d=rn.uniform(1.0,2.3); r=rn.uniform(.03,.15)*(1.25-d*.3); o=hull([(rn.uniform(-1,1)*r*1.6,rn.uniform(-.3,.3)*r,rn.uniform(-1,1)*r) for _ in range(9)],sl); a-=.75; xf(o,(.1+math.cos(a)*d,rn.uniform(-1.2,.2),.25+math.sin(a)*d),(rn.uniform(0,6),rn.uniform(0,6),rn.uniform(0,6)))
    # the gable it came off
    with group(T_((-1.35,2.2,1.05),(0,38,0))):
        for r in range(4):
            for c in range(-5,6): slate(dk,.52,.62,.04,T_((c*.55+.27*(r%2),-.03*r,-r*.42),(-8,0,rn.uniform(-3,3))),r*9+c)
    lights(150,1100,520,0,1.05); lamp((3.2,-2.6,1.4),120,'#9fd8e6',1.4); cam0(3.7,el=0,at=(0,0,.10)); shootc('looseslate')
def icerope():
    L=start(); rp=M('rp','#b08a58','#54381c',0,.5,'#e8d0a0',.5,cav='#140a04',bump=.7,scale=12,wet=.4); ice=clearice(); fr=frostm(); bk=M('brick','#6a4032','#2a1a16',0,.45,'#c89a80',.8,cav='#0a0604',bump=.9,scale=5,wet=.4); rn=random.Random(2)
    f=lambda t:V3((-2.6+5.2*t,-.55+.9*t*0,.95-.55*t+.0-.34*math.sin(pi*t))); P=[f(t) for t in np.linspace(-.05,1.05,14)]; twist(P,.20,rp,13,3,10)
    # glaze: bulges of ice hugging the rope, and the row of icicles under it
    B=[]
    for i in range(60): t=rn.uniform(.0,1); c=f(t); a=rn.uniform(0,6.28); B.append(ball(c+V3((rn.uniform(-.05,.05),math.cos(a)*.13,math.sin(a)*.13+.02)),rn.uniform(.08,.17),s=(1.9,.8,.8),seg=12))
    skin(B,ice,.028,5)
    for i in range(44): t=(i+rn.uniform(-.3,.3))/43; c=f(t); l=rn.uniform(.18,.55)*(1.25 if i%5==0 else 1)+(.75 if i%9==4 else 0); icicle(ice,c+V3((0,rn.uniform(-.10,.02),-.14)),l,.045+.05*l,i)
    skin([ball(f(rn.random())+V3((0,rn.uniform(-.08,.08),.19)),rn.uniform(.06,.11),s=(2.2,1,.5),seg=12) for _ in range(60)],fr,.026,2,.02,12)
    for sx,x0,z0 in ((-1,-2.35,.25),(1,2.45,-.30)):
        for r in range(17):
            for i in range(3): block(bk,(x0+(i-1)*.44+.2*(r%2),.42,z0-1.9+r*.235),(.42,.5,.215),(0,0,0),r*9+i+(50 if sx>0 else 0),.03)
    for sg,x0,t in ((-1,-1.72,.17),(1,1.90,.865)): c=f(t)
    lights(300,980,460,30,1.1,(0,0,.2)); cam0(3.7,el=-3,at=(0,0,.05)); shootc('icerope')
def icebreak():
    L=start(); ice=icem(2.0); cic=clearice(); ir=iron_('hm',.4); wo=grain(M('hl','#a8703c','#3c2010',0,.42,'#f0c890',.9,cav='#0c0603',kind='wood',bump=.9,scale=5,wet=.5),(3,3,.3)); rn=random.Random(5); hit=V3((0,-.1,-.12))
    with group(T_((-.42,-.15,.50),(0,-38,14))): # head lies along X, handle goes up and left
        lathe([(0,-.62),(.24,-.62),(.29,-.56),(.29,-.36),(.21,-.28),(.21,.22),(.24,.28),(.20,.40),(.05,.72),(0,.72)],ir,8,rot=(0,pi/2,pi),ang=20); torus((0,0,0),.23,.03,ir,(0,pi/2,0),(1.3,1,1)); tube([(0,0,-.30),(0,0,.4),(.02,0,1.4),(.0,0,2.9)],[.095,.10,.085,.10],wo,14); wrap([(0,0,1.4),(0,0,2.6)],[.10,.10],L['rope'],12,.03)
    for i in range(58):
        a=rn.uniform(-.25,pi+.25) if i%4 else rn.uniform(0,6.28); d=V3((math.cos(a),rn.uniform(-.9,.35),math.sin(a)*.95-.08)).normalized(); l=rn.uniform(.45,1.5)*(1.2 if i%3 else .7); shard(ice,hit+d*rn.uniform(.12,.35)+V3((0,.2,-.2)),d,rn.uniform(.06,.17),l,i)
    for x,y,z,r,s in((-.75,.25,-.95,.72,1),(.62,.2,-.95,.80,2),(-.05,.45,-1.05,.75,3),(1.45,.35,-1.2,.45,4),(-1.5,.3,-1.2,.45,5),(.1,-.5,-1.25,.42,6)): q=random.Random(s); V=[]; o=hull([(x+r*q.choice((-1,1))*q.uniform(.6,1),y+r*q.choice((-1,1))*q.uniform(.5,.8),z+r*q.choice((-1,1))*q.uniform(.6,1)) for _ in range(18)],cic); paint(o,s,.6)
    for i in range(50): a=rn.uniform(0,pi); d=rn.uniform(1.,2.2); shard(ice,(math.cos(a)*d,rn.uniform(-1,.3),-.1+math.sin(a)*d),(rn.gauss(0,1),rn.gauss(0,1),rn.gauss(0,1)),.035,.14,i+90,4)
    pt(hit+V3((0,.25,-.25)),70,'#8fdcff',.1); lights(360,900,420,30,1.05); cam0(3.75,el=6,at=(0,0,.10)); print('HIT',onscreen(hit)); shootc('icebreak')
def tapping():
    L=start(); br=M('kb','#d0a050','#6a4218',1,.24,'#ffeab8',1,cav='#140a04',grime='#3da893',gamt=.4,bump=.25,scale=6); wo=woodm('kb2','#8a5a34','#341c0e',(.3,3,3),.7); bk=M('ebon','#1a1614','#0a0807',0,.15,'#8a7a70',.6,bump=.1,wet=1); co=M('cw','#e08a4a','#7a3a18',1,.26,'#ffe0b0',1,cav='#1a0a04',bump=.2,scale=6); ir=iron_('ks',.3); st=pool(M('ds','#1c1612','#080605',0,.55,None,0,bump=.6,scale=5,wet=.1),1.6,3.4)
    with group(T_((.05,0,0),(0,0,-24))):
        block(wo,(0,0,.14),(2.9,1.5,.28),(0,0,0),1,.012); plate([(-1.15,-.42),(1.15,-.42),(1.25,0),(1.15,.42),(-1.15,.42),(-1.25,0)],br,.04,.025,p=(0,0,.32),rot=(-pi/2,0,0),smooth=0)
        for y in (-.34,.34): lathe([(.13,.34),(.12,.42),(.07,.46),(.065,.80),(.10,.84),(.10,1.0),(.05,1.06),(0,1.06)],br,28,(.15,y,0))
        tube([(.15,-.44,.92),(.15,.44,.92)],.05,ir,12); [lathe([(0,0),(.09,0),(.09,.06),(0,.06)],br,18,(.15,k*.46,.92),(-k*pi/2,0,0)) for k in(-1,1)]
        tube([(1.10,0,.88),(.55,0,.93),(.15,0,.95),(-.45,0,1.02),(-1.02,0,1.08)],[.07,.085,.12,.08,.06],br,16); lathe([(.05,-.10),(.07,.05),(.12,.09),(.36,.13),(.38,.19),(.30,.25),(0,.27)],bk,48,(-1.05,0,1.08),(0,-.06,0)); lathe([(.0,.34),(.12,.34),(.12,.40),(.06,.44),(.05,.60),(0,.60)],br,24,(-.62,0,0)); tube([(-.62,0,1.03),(-.62,0,.74)],[.05,.03],ir,12); lathe([(0,.42),(.09,.42),(.09,.50),(.05,.52),(.05,1.18),(.11,1.18),(.11,1.24),(0,1.24)],br,20,(.92,0,0)); P=[V3((.55+.075*math.cos(a),.075*math.sin(a),.36+.52*a/(9*2*pi))) for a in np.linspace(0,18*pi,190)]; tube(P,.016,ir,6)
        for y in(-.52,.52): lathe([(.09,.28),(.09,.40),(.13,.40),(.13,.48),(.05,.50),(.05,.62),(.11,.62),(.11,.68),(0,.70)],br,24,(1.18,y,0)); [tube([(1.18+.11*math.cos(a),y+.11*math.sin(a),.545) for a in np.linspace(0,9,16)]+[(1.6,y*1.2,.50),(2.1,y*1.9,.22),(3.0,y*2.0,.08),(4.,y*3,.05)],.035,co,8)]
    M0=T_((.05,0,0),(0,0,-24)); q=M0@V3((-.62,0,.67)); pt(q+V3((-.05,-.25,.05)),60,'#7ac8ff',.05); pt(q+V3((0,.3,.2)),30,'#7ac8ff',.05)
    plate([(-6,-6),(6,-6),(6,6),(-6,6)],st,.03,.01,p=(0,0,-.04),rot=(-pi/2,0,0)); lights(330,760,340,20,1.1,(0,0,.5)); cam0(3.55,el=20,at=(.02,0,.46)); W1=[[onscreen(M0@V3(p)) for p in((1.18,y,.55),(1.6,y*1.2,.50),(2.1,y*1.9,.22),(3.0,y*2.0,.08))] for y in(-.52,.52)]; print('Q',onscreen(q),'W',W1); shootc('tapping')
if __name__=='__main__': go(vars())
