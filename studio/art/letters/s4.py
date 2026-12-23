from scene import *
import brush as B
from s3 import prints,steam
from s2 import caust,lampost
F0={}
def l34():
    L=begin('#c89878','#4a5a78',1.0,((.25,1,.13),'#ffd8a8',.4,3)); 
    # waves stopped mid-break: steep glassy crests in ranks
    wm=M('gls','#2a7a80','#0c3440',0,.05,None,0,camt=.25,bump=.12,scale=3,wet=1,emit='#1c7a7a',estr=.10); fo=M('fo','#eef6f0','#a8c4c4',0,.5,None,0,bump=.8,scale=14,sss=.2)
    def wave(y0,h,x0,x1,ph,seed):
        nx,ny=130,34; V=[]
        for j in range(ny+1):
            t=j/ny
            for i in range(nx+1):
                x=x0+(x1-x0)*i/nx; k=h*(.55+.45*math.sin(x*.8+ph)+.25*nz(x*.7,seed)); k=max(k,.08)
                if t<.55: s=t/.55; y=y0+2.4*(1-s)**1.0+.1; z=k*s**1.7   # long back
                else: s=(t-.55)/.45; a=s*2.7; y=y0-.32*k*math.sin(a)*1.2-.05+ (0 if s<.6 else (s-.6)*.0); z=k*(.72+.28*math.cos(a)) if s<.75 else k*(.72+.28*math.cos(.75*2.7))-(s-.75)*k*2.6; y=y if s<.75 else y0-.32*k*math.sin(.75*2.7)*1.2+(s-.75)*.9
                V.append((x,y+.12*math.sin(x*1.3+ph)+.04*nz(x*2,t*3,seed),z-.75))
        n=nx+1; obj(V,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(ny) for i in range(nx)],wm,85); rn=random.Random(seed)
        for i in range(0,nx,1):
            p=Vector(V[int(ny*.66)*n+i]); k=p.z+.75
            if k>.45 and rn.random()<.8: ball(p+Vector((rn.uniform(-.05,.05),-.02,rn.uniform(-.02,.05))),rn.uniform(.02,.065),fo,seg=8)
            if k>.6 and rn.random()<.35: ball(p+Vector((rn.uniform(-.1,.1),-rn.uniform(.05,.3),rn.uniform(-.05,.28))),rn.uniform(.008,.028),fo,seg=8)
    wave(3.2,1.0,-7,7,.4,1); wave(6.2,1.25,-10,10,2.0,2); wave(10,1.4,-14,14,4.1,3); wave(15,1.5,-19,19,.9,4); wave(21,1.6,-26,26,3,5); water(-.86,200,'#1a4a54',0,.03,.5,rough=.06,c=(0,70))
    st=M('qu','#3a4448','#161e22',0,.7,'#8a9a98',.5,bump=.5,scale=2); 
    for k,x in((-1,-7.5),(1,8.5)): bricks(x-3.2,x+2.8,-1.4,.6,17,st,1.4,.5,2,3)
    lathe([(.8,-1),(.7,1),(.55,3.2),(.72,3.25),(.72,3.4),(.4,3.45),(.4,4.0),(.55,4.05),(0,4.6)],st,28,(5.9,17,0)); ball((5.9,17,3.7),.3,lum('#ffc070',3,'#fff4d0'),seg=14); rn=random.Random(3)
    for i in range(9): x=-14+i*1.5; h=rn.uniform(1.2,2.4); box((x,24,h/2),(1.4,1,h),st,.03); xf(box((0,0,0),(1.1,1.1,1.1),st,.02),(x,24,h),(0,pi/4,0))
    [ (tube([(x,12,-.6),(x+.4,12,3.4)],.05,st,6),tube([(x-.7,12,2.4),(x+1.2,12,2.6)],.03,st,6),skin([ball((x,12,-.4),.6,s=(1.9,.7,.5))],st,.08,2)) for x in(-3.8,)]
    br=M('br','#eab85a','#8a5a1c',1,.2,'#fff4c8',1,cav='#1b1008',grime='#3da893',gamt=.2,bump=.06,scale=4)
    o=group(lambda:lathe([(0,-.14),(.23,-.14),(.255,-.11),(.255,.11),(.23,.14),(0,.14)],br,64,(0,0,0),(pi/2,0,0))); cut(o[0],box((.13,0,.27),(.13,.2,.12),None,0,rot=(0,.5,0))); o+=group(lambda:(box((.33,0,.17),(.62,.2,.15),br,.035),box((.62,0,.17),(.07,.24,.19),br,.02),torus((0,-.145,0),.17,.016,br,(pi/2,0,0)),torus((-.29,0,.07),.07,.022,br,(pi/2,0,0)),ball((.04,-.0,.06),.075,L['cork'],seg=16)))
    xf(o,(.12,0,-.3),(0,-1.15,0),1.35); xf(o,(-.25,-1.35,.98)); q=[Vector(v.co) for v in o[-2].data.vertices]; c=sum(q,Vector())/len(q); chain([tuple(c+Vector((0,0,.05))),(c.x+.0,-1.35,c.z+.5),(c.x+.03,-1.35,c.z+1.6)],.105,br,.017); 
    area((-2.6,-4.2,3),(-.2,-1.3,.9),90,'#ffe4b8',1.0); area((2.2,.6,2.2),(-.2,-1.3,.9),60,'#ffb890',.6); area((-6,-3,6),(0,8,0),500,'#a8d8e0',3); view((.1,-4.6,1.0),(.0,2,.72),42)
F0['l34']=dict(fog=('#c8a08a',10,45,.75,.4),exp=.95,clouds=('#f0c0a0',.5),black=.2,vig=.5)
def l35():
    L=begin('#2a2c28','#101416',.5); wd=M('cn','#6a4430','#2c180e',0,.28,'#c08c60',.8,cav='#080402',kind='wood',bump=.35,scale=4,wet=.7); wallp(-7,7,-3,6,3.6,M('wl','#44584e','#1e2c28',0,.7,'#7c9484',.4,kind='wood',bump=.5,scale=2.5),.9); box((0,-.55,-.3),(12,1.6,.25),wd,.05); box((0,-1.2,-1.4),(12,.2,2.1),wd,.03); 
    ir=L['bronze']; tube([(-7,1.7,2.55),(7,1.7,2.55)],.055,ir); [tube([(x,1.7,2.55),(x,3.5,2.8)],.04,ir) for x in(-3.3,3.3)]; rn=random.Random(4); hw=M('hg','#9a7650','#4a3420',0,.5,'#e0c090',.8,kind='wood',bump=.3)
    def hanger(x,ry): o=group(lambda:(tube([(-.62,0,-.42),(-.3,0,-.24),(0,0,-.14),(.3,0,-.24),(.62,0,-.42)],[.04,.05,.055,.05,.04],hw),tube([(0,0,-.14),(0,0,.06),(.1,0,.14),(.1,0,.26),(0,0,.32),(-.09,0,.25)],.018,L['iron'],8))); xf(o,(x,1.7,2.33),(0,0,ry)); return o
    for x in np.arange(-5.2,5.3,.42):
        if .6<x<2.6: continue
        hanger(x,pi/2-.35+rn.uniform(-.25,.25)-.12*x*.4)
    # the last coat: heavy, shoulders filled by nobody
    ct=M('ct','#5a2a2c','#22100f',0,.75,'#c07a70',.6,cav='#080303',kind='cloth',bump=.6,scale=7,wet=.3); hanger(1.6,.12); C=group(lambda:(shell([(2.18,.2,.16,0),(2.05,.5,.24,0),(1.85,.66,.32,0),(1.2,.62,.36,0),(.4,.66,.36,0),(-.6,.8,.44,0),(-1.5,.92,.5,0)],ct,seg=130,th=.03,warp=lambda P,a,t:Vector((P.x*(1+.035*math.sin(a*8+t)*t+.02*math.sin(a*15)),P.y*(1+.09*math.sin(a*8+t)*t),P.z)),ang=80),[skin([tube([(k*.5,0,1.98),(k*.76,0,1.6),(k*.84,-.02,.9),(k*.86,-.06,.15)],[.2,.23,.19,.18])],ct,.03,5,.025,5,k+2) for k in(-1,1)],[plate([(k*.02,.95),(k*.36,1.65),(k*.24,1.8),(k*.33,1.9),(k*.18,2.2),(k*.08,2.12)],ct,.03,.015,p=(0,-.37,0)) for k in(-1,1)],[rivet((.05,-.4,z),.04,L['bronze']) for z in(.8,.45,.1)])); xf(C,(1.6,1.7,0),(0,0,.12)); weed([(1.5,1.28,1.2),(1.35,1.2,.8),(1.5,1.2,.4)],.05,L['kelp'],2)
    # the ticket
    tk=M('tk','#ecdcae','#c0a468',0,.7,'#fffbe0',.5,camt=.5,cav='#4a3216',bump=.15,scale=4); T=group(lambda:(plate([(-.52,-.3),(.52,-.3),(.52,-.08),(.45,0),(.52,.08),(.52,.3),(-.52,.3),(-.52,.08),(-.45,0),(-.52,-.08)],tk,.014,.006),[plate([(-.44,z-.006),(.44,z-.006),(.44,z+.006),(-.44,z+.006)],L['ink'],.004,.001,p=(0,-.016,0)) for z in(-.235,.235)],text('207',.36,M('num','#b8342a','#8a201a',0,.7,bump=0,camt=0),(0,-.018,0)))); xf(T,(0,0,0),(-pi/2,0,0)); [q.data.transform(q.matrix_world) or setattr(q,'matrix_world',Matrix.Identity(4)) for q in T] if 0 else None; xf(T,(-.75,-.78,-.155),(.0,.0,.22),1.15)
    lathe([(.0,-.17),(.34,-.17),(.36,-.13),(.3,-.05),(.31,.1),(.2,.24),(.06,.3),(.06,.34),(.1,.38),(0,.42)],M('bell','#e0ac54','#86561e',1,.2,'#fff0c0',1,bump=.04,scale=4),56,(1.15,-.65,0)); water(-3.2,30,'#10282c',0,.1,1.2)
    tube([(-1.4,.6,6),(-1.4,.6,3.4)],.02,L['iron']); lathe([(.05,.32),(.12,.26),(.5,-.0),(.52,-.03),(.47,.0),(.1,.2),(0,.2)],M('shade','#1f6a5c','#0c3a34',0,.2,'#b8f0dc',.8,wet=1,bump=.05),48,(-1.4,.6,3.15)); ball((-1.4,.6,3.1),.12,lum('#ffc868',3,'#fff4d0'),seg=18); light((-1.4,.5,2.85),230,'#ffc878',.15); area((3.6,-.5,3.4),(1.4,1.6,1),150,'#6ad0d8',1.0); area((0,-4.5,2),(0,0,0),40,'#c8e0d0',2); view((-.05,-5.0,1.55),(.12,.6,.88),42)
F0['l35']=dict(fog=('#24403a',6.2,11,.5),exp=2.1,dof=(5.4,.35))
def l36():
    L=begin('#4a6468','#12262e',.75); st=L['wetst']; flags(-6,6,-6,.6,0,st,1.15,4,.5); box((0,.75,-.13),(12,.62,.42),st,.08); bricks(-6,6,-4,-.3,.75,st,1.1,.45,3,.5); water(-1.7,120,'#040f12',0,.03,.5,rough=.02,c=(0,61)); 
    sk=M('skin','#b08a72','#6a4640',0,.5,'#e8c4a8',.4,camt=.6,cav='#3a1a18',bump=.35,scale=7,sss=.25,wet=.35); sl=M('slv','#3a5058','#18262c',0,.9,'#8aa8ac',.5,kind='cloth',bump=.7,scale=6,wet=.3); 
    rp=[(-.35,-3.6,1.0),(-.12,-1.6,.95),(.02,-.35,.86),(.1,.55,.55),(.13,1.02,.16),(.14,1.12,-.4),(.14,1.13,-1.0),(.14,1.13,-3.4)]; rr=M('rop','#c8b080','#7a6238',0,.6,None,0,cav='#2a1c0e',bump=.5,scale=14,wet=.6); twist(rp,.092,rr,34,3,24)
    def fist(k,at,yaw,roll):
        # fingers wrapped round the rope, which runs along local Y through the origin
        Bp=[ball((0,-.02,.20),.25,s=(.80,1.12,.62)),ball((k*-.18,-.12,.08),.15,s=(1,1.2,1))]
        for i in range(4):
            y=.24-.158*i; r=(.083,.088,.085,.074)[i]; P=[(k*-.17,y-.02,.24),(k*.05,y,.295),(k*.215,y+.005,.19),(k*.235,y+.01,.0),(k*.12,y+.015,-.165),(k*-.05,y+.015,-.16),(k*-.12,y+.01,-.07)]; Bp.append(tube(P,[r*1.15,r*1.12,r*1.12,r,r*.95,r*.85,r*.7])); Bp.append(ball(P[1],r*1.22,seg=16)); Bp.append(ball(P[2],r*1.14,seg=16))
        Bp.append(tube([(k*-.2,-.25,.12),(k*-.28,-.05,.0),(k*-.2,.14,-.02),(k*-.05,.24,.075),(k*.08,.27,.15)],[.12,.11,.095,.088,.065])); Bp.append(tube([(0,-.2,.2),(k*-.02,-.42,.26),(k*-.03,-.75,.34)],[.19,.155,.17])); h=skin(Bp,sk,.013,3,.008,9,k+2)
        w=lathe([(.16,.0),(.2,-.02),(.23,-.5),(.27,-1.6),(.3,-3)][::-1],sl,48); q=Vector((k*.03,-.6,.31)); xf(w,q,Vector((k*.02,.98,-.18)).to_track_quat('Z','Y').to_euler()); T=[h,w]
        sc=M('scr%d'%k,'#8a2a26','#5a1414',0,.35,bump=.3,wet=.6)   # scraped knuckles
        T+=[ball((k*.05,.24-.158*i,.295+(.083,.088,.085,.074)[i]*1.02),.042,sc,s=(1.2,.8,.28),seg=12) for i in range(4)]
        xf(T,(0,0,0),(-.10,roll,0)); xf(T,at,(0,0,yaw),1.12); return T
    fist(1,(.0,-.62,.90),-.05,.25); fist(-1,(-.07,-1.55,.965),-.08,-.25)
    dr=M('dr','#cfeeee','#8ac8cc',0,.03,wet=1,bump=0); [ball((x,y,z),r,dr,s=(.85,.85,1.5),seg=10) for x,y,z,r in((.03,-.2,.68,.026),(.05,.1,.6,.02),(.0,-.75,.66,.024),(-.06,-1.45,.72,.024),(.14,1.1,-.62,.022))]; sheet(lambda x,y:.012-.05*(nz(x*.9+2,y*1.1)<.12),70,60,-3,3,-3,.4,M('pud','#0e2226','#081618',0,.03,None,0,bump=0),60)
    ball((-5.5,26,3.2),.25,lum('#ffc070',3,'#fff4d0'),seg=12); light((-5.5,25,3),200,'#ffb060',.2)
    area((-2.8,-2.2,3.6),(0,-.8,.8),170,'#ffe0b4',.9); area((2.6,1.8,3.0),(0,-.6,.8),240,'#7adce8',.9); view((3.6,-1.5,2.35),(-.1,-.28,.42),42)
F0['l36']=dict(fog=('#2c4a50',5.5,24,.8,.7),exp=1.6,dof=(4.0,.5),vig=.7)
def l37():
    L=begin('#22282a','#0c1214',.5); wd=M('ph','#6e4c34','#2c1a10',0,.5,'#c09468',.8,cav='#080503',kind='wood',bump=.5,scale=4,wet=.15); cw,ch=1.02,.78; nx,ny=8,7; x0=-cw*nx/2; z0=-ch*ny/2
    [box((x0+i*cw,.0,0),(.07,1.3,ch*ny),wd,.012) for i in range(nx+1)]; [box((0,-.0,z0+j*ch),(cw*nx+.07,1.32,.07),wd,.012) for j in range(ny+1)]; box((0,.68,0),(cw*nx,.06,ch*ny),M('bk','#3a2a1e','#1a100a',0,.8,kind='wood',bump=.4),0); br=M('lb','#c89a50','#6a4620',1,.35,'#ffe4a8',.9,grime='#2f8f7c',gamt=.3,bump=.1); 
    [box((x0+(i+.5)*cw,-.665,z0+j*ch),(.34,.02,.06),br,.006) for i in range(nx) for j in range(ny)]; du=M('dust','#8a8a78','#5a5a4c',0,1,bump=.4,scale=9)
    # the one letter
    i,j=4,3; cx=x0+(i+.5)*cw; cz=z0+j*ch+.035; pp=M('env','#f0e2ba','#c8ac74',0,.7,'#fffbe4',.6,camt=.6,cav='#4a3216',bump=.15,scale=3,sss=.1); a=.0; E=[]
    e=group(lambda:(plate([(-.42,0),(.42,0),(.42,.52),(-.42,.52)],pp,.014,.006),plate([(-.42,0),(.42,0),(.02,.27)],pp,.012,.005,p=(0,-.022,0)),[plate([(k*.42,0),(k*.42,.50),(k*.04,.25)],pp,.012,.005,p=(0,-.014,0)) for k in(-1,1)]))
    # torn flap, bent out toward us in strips
    tr=group(lambda:[obj([(x_,0,.52),(x_+.10,0,.52),(x_+.09+.0*s,-.13-.02*s,.60+.02*s),(x_+.02,-.14,.61+.01*s),(x_+.05+.02*math.sin(s*3),-.25-.05*math.sin(s*2.1),.57+.05*math.sin(s*1.7))],[(0,1,2,3),(3,2,4)],pp) for s,x_ in enumerate(np.arange(-.42,.40,.105))]); [ (setattr(m_:=q.modifiers.new('s','SOLIDIFY'),'thickness',.012)) for q in tr]
    xf(e+tr,(cx-.02,-.42,cz+.01),(-.13,-.05,.10),1.0); ball((cx,-.3,cz+.34),.05,lum('#ff7a4a',2.2,'#ffd0a0'),s=(3.2,.3,1.2),seg=16) ; light((cx,-.50,cz+.60),2.2,'#ff7a48',.03); light((cx,-.2,cz+.3),6,'#ffb070',.05)
    wt=M('wdr','#bfe0e0','#7ab0b4',0,.04,wet=1,bump=0); xf(lathe([(0,0),(.3,0),(.28,.01),(0,.012)],wt,30),(cx+.02,-.56,cz+.002),s=(1.2,.3,1)); tube([(cx+.1,-.655,cz),(cx+.1,-.68,cz-.06),(cx+.11,-.675,cz-.4)],[.02,.018,.026],wt,8)
    # a few cobwebbed corners: dust sheets on the shelves
    rn=random.Random(3); [box((x0+(q+.5)*cw,-.2,z0+r*ch+.04),(cw*.9,.8,.006),du,0) for q in range(nx) for r in range(ny) if rn.random()<.7]; [tube([(x0+q*cw+.04,-.5,z0+(r+1)*ch-.25),(x0+q*cw+.12,-.5,z0+(r+1)*ch-.12),(x0+q*cw+.28,-.5,z0+(r+1)*ch-.04)],.004,du,4) for q,r in((1,2),(5,4),(6,2),(2,5),(3,1))]
    area((-3.4,-4,3.2),(.4,0,0),220,'#ffe0b0',1.0); area((3.8,-2.4,1.2),(.4,0,0),70,'#6ac8d0',1.0); view((-.42,-5.0,.42),(.36,0,.02),50)
F0['l37']=dict(fog=('#142024',5.2,9,.3),exp=1.9,vc=(.55,.5),vig=.8)
def l38():
    L=begin('#2e545a','#0c2228',.7); from s2 import stair
    # steps descend toward the viewer into the water
    st=L['wetst']; B_=[]; rn=random.Random(4)
    for i in range(9):
        x=-2.3
        while x<2.3: w=min(rn.uniform(.9,1.5),2.3-x); B_.append(((x+w/2,i*.85+.42,(i-1)*.42-.6),(w-.03,.95,1.2+rn.uniform(-.02,.02)))); x+=w
    boxes(B_,st,.06,3,1,.012); boxes([((x_,-.9-.85*k,-1.02-.42*k),(4.6,.9,1.2)) for k in(0,1,2) for x_ in(0,)],st,.06,3,2,.01)
    [bricks(-1.0,9,-2,8,0,st,1.0,.45,5+k,.5) for k in(0,)]; w1=[o for o in bpy.data.objects if o.type=='MESH'][-1]; w2=w1.copy(); w2.data=w1.data.copy(); bpy.context.collection.objects.link(w2); xf(w1,(-2.55,0,0),(0,0,pi/2)); xf(w2,(2.55,0,0),(0,0,pi/2)); bricks(-3,3,3.0,9,7.8,st,1.0,.45,9,.4)
    water(-.17,12,'#0e4a50',.72,.06,1.4,rough=.02,c=(0,-5.72),sx=1)
    rd=M('mit','#d8362c','#8a1a18',0,.9,'#ff8a78',.4,cav='#3a0a0a',camt=.9,bump=.5,scale=10,wet=.35); g=hand(rd,curl=(.12,.2,.2),thumb=((-.8,-.2,.45),(-.55,-.2,.75),(-.3,-.15,.9)),mitten=True,splay=.02,jit=.02,wrist=.2,fat=1.1,voxel=.024,disp=.0,seed=2)
    # knit: ribs pressed along the length
    for v in g.data.vertices: c=v.co; v.co=c+v.normal*(.011*abs(math.sin(c.x*34))*abs(math.sin(c.z*30+(int(c.x*34/pi)%2)*1.57))*2)
    sharp(g,80); cf=[torus((0,0,-.30-.075*i),.245+.004*i,.045,rd,s=(1,.62,1)) for i in range(5)]
    for t_ in cf: 
        for v in t_.data.vertices: v.co+=v.normal*.010*math.sin(math.atan2(v.co.y,v.co.x)*26)
    G=[g]+cf; xf(G,(0,0,0),(-pi/2,0,0)); xf(G,(-.05,.42,.17),(.03,.04,-.55),1.0)
    yn=M('yarn','#d8362c','#8a1a18',0,.9,None,0,camt=.5,bump=.6,scale=20); twist([(.16,.13,.12),(.45,-.0,.03),(.62,-.12,-.02),(.55,-.35,-.22),(.75,-.7,-.45),(.45,-1.05,-.55),(.7,-1.5,-.85),(.5,-2.0,-.95)],.026,yn,30,2,14); xf(lathe([(0,0),(.62,0),(.6,.006),(0,.008)],M('pu','#0c1a1c','#081214',0,.03,None,0,bump=0),40),(-.05,.45,.001),s=(1.2,.5,1))
    [ball((x,y,z),r,M('dr','#dff6f4','#a8d8d8',0,.05,wet=1,bump=0),s=(1,1,.4),seg=10) for x,y,z,r in((.6,.3,.01,.04),(-.75,.25,.01,.05),(-.95,.6,.01,.03))]
    area((.6,5.8,6.5),(0,.4,.2),620,'#dcf4ec',1.2); area((-1.8,-2.6,3.4),(0,.3,.1),110,'#ffd8ac',.9); pt((.4,-1.4,-.9),14,'#3ad0c8',.3); view((.35,-3.6,2.35),(.0,.62,.12),44)
F0['l38']=dict(fog=('#5a9494',5.5,13,.7,.7),exp=1.1,dof=(4.6,.7),fx=lambda c,d:B.shafts(c,.55,-.2,'#d0f4ec',.10,6,3,1.2),vig=.7)
def l39():
    L=begin('#4a5c66','#1a2a34',.7); planks(-4,4,-3.4,1.6,0,M('fl','#7a5640','#321e12',0,.35,'#c49a70',.7,cav='#0a0604',kind='wood',bump=.4,scale=3,wet=.6),.62,.2,'y',.02,3)
    # doorway open on the night quay
    wl=M('wl','#6a7a70','#34443e',0,.7,'#a0b0a0',.4,kind='wood',bump=.4,scale=2.5); [box((k*3.4,1.75,2.5),(4.0,.25,6),wl,.02) for k in(-1,1)]; [box((k*1.42,1.62,1.9),(.2,.4,4.2),L['drift'],.03) for k in(-1,1)]; box((0,1.7,.03),(3.0,.5,.12),L['drift'],.03); [box((k*3.5,1.58,.22),(3.9,.08,.44),L['drift'],.02) for k in(-1,1)]
    xf(box((0,0,0),(2.6,.12,4.2),M('dr','#2f5a56','#143230',0,.5,'#8ac0b0',.7,kind='wood',bump=.4,scale=3),.03),(1.4+.75,2.75,1.95),(0,0,1.05)); flags(-6,6,2.0,9,-.08,L['wetst'],1.2,5); water(-.6,120,'#1c3c48',0,.08,.9,c=(0,69.3))
    # mat
    mt=M('mat','#a07e4e','#4e3a20',0,.95,None,0,camt=.9,cav='#120c06',bump=1,scale=22); m=sheet(lambda x,y:.07+.018*abs(nz(x*14,y*14)),110,60,-1.25,1.25,-1.0,.55,mt); box((0,-.22,.03),(2.5,1.55,.06),mt,.02); [box((0,y,.075),(2.5,.06,.02),L['red'],.005) for y in(-.86,.41)]; dm=M('dmp','#3a2a18','#1c140a',0,.3,None,0,bump=.8,scale=22,wet=.5)
    lt=M('sho','#5a3628','#24120c',0,.3,'#b88058',.9,cav='#080303',kind='leather',bump=.25,scale=6,wet=.7); so=L['dleather']
    def shoe(k,p,a):
        # toe toward -Y
        o=skin([ball((0,-.52,.10),.2,s=(1,1.15,.62)),ball((-.01*k,-.25,.13),.205,s=(1,1.3,.8)),ball((0,.1,.17),.17,s=(1,1.4,1.0)),ball((0,.36,.19),.175,s=(1,1.0,1.1)),tube([(0,-.05,.2),(0,.2,.27),(0,.4,.32)],[.13,.15,.15])],lt,.014,5,.004,8); cut(o,xf(lathe([(0,-.12),(.115,-.12),(.135,.2),(0,.2)],None,32,s=(1,2.0,1)),(0,.19,.27),(.12,0,0))); q=[o,tube([(math.cos(t)*.128,.19+math.sin(t)*.262,.318+.02*math.sin(t)) for t in np.linspace(0,2*pi,18)],.018,so,8)]
        q.append(plate([(0,-.76),(.13,-.70),(.2,-.5),(.19,-.25),(.14,0),(.17,.3),(.12,.5),(0,.54),(-.12,.5),(-.17,.3),(-.14,0),(-.19,-.25),(-.2,-.5),(-.13,-.70)],so,.028,.012,smooth=3,rot=(-pi/2,0,0))); q.append(box((0,.36,-.035),(.3,.32,.08),so,.02)); q+=[box((0,-.10,.31),(.24,.10,.02),lt,.01),rivet((0,-.12,.33),.03,L['bronze'],(0,0,1))]
        q+=[ball((0,.12,.18),.1,M('ind','#1a1210','#080504',0,.9),s=(1,2.2,.3),seg=16)]; xf(q,(0,0,.08)); xf(q,p,(0,0,a),1.12); return q
    shoe(1,(.29,-.12,.07),.10); shoe(-1,(-.29,-.17,.07),-.07); wp=M('wp','#1c1612','#0c0a08',0,.03,None,0,bump=0,wet=1)
    prints([(.24,1.12,.012,pi+.05,1),(-.25,.86,.012,pi-.05,-1)],wp,1.25); prints([(.3,2.75,-.05,pi+.1,-1),(-.1,2.25,-.05,pi,1),(.62,3.6,-.05,pi+.2,-1),(.25,4.4,-.05,pi+.2,1),(.95,5.3,-.05,pi+.2,-1)],M('wp2','#b8dce0','#7ab0bc',0,.02,None,0,bump=0,wet=1),1.3)
    [xf(lathe([(0,0),(r,0),(r*.8,.006),(0,.008)],wp,24),(x,y,.008)) for x,y,r in((.5,.7,.06),(-.1,1.3,.05),(.05,.66,.04),(-.55,.6,.05))]
    tube([(-3.3,1.4,2.6),(-2.6,1.2,2.6)],.02,L['iron']) ; light((-2.0,-2.4,2.9),150,'#ffc078',.25); area((.6,6,5),(0,1,0),420,'#9ad8ec',1.6); area((3,-2,2.2),(0,0,.2),30,'#8ac0c8',1.2); view((.55,-3.75,2.55),(.02,.55,.28),43)
F0['l39']=dict(fog=('#6a98a4',6.0,18,.8,.6),exp=1.4,dof=(4.4,.6))
def l40():
    L=begin('#d8925a','#2a3450',.7); st=M('sil','#8a9490','#465654',0,.6,'#c4ccc0',.8,cav='#0c1414',bump=.6,scale=4,wet=.35); box((0,.3,-.25),(9,2.2,.5),st,.06); [bricks(x0,x1,0,6,.8,st,.9,.45,3,.7) for x0,x1 in((-5,-2.7),(2.7,5))]; ir=L['iron']; [box((x,1.0,2.4),(.1,.12,4.8),ir,.02) for x in(-1.3,1.3)]; [box((0,1.0,z),(5.4,.12,.1),ir,.02) for z in(.05,3.1)]
    # the great lamp: stacked prism rings round a white core
    c=(0.35,5.2,1.55); gl=M('fres','#ffe0a0','#d08a3a',0,.06,'#fff8e0',.8,camt=.4,cav='#6a2a08',bump=0,wet=1,emit='#ffb040',estr=.55); br=L['bronze']
    for i in range(-6,7):
        z=c[2]+i*.27; r=1.18*math.sqrt(max(.1,1-(i/9.0)**2)); lathe([(r-.16,-.115),(r,-.085),(r+.05,0),(r,.085),(r-.16,.115)],gl,72,(c[0],c[1],z),ang=20)
    ball(c,.55,lum('#ffd070',3,'#ffffff'),s=(1,1,1.15),seg=32); [tube([(c[0]+math.cos(a)*1.3,c[1]+math.sin(a)*1.3,c[2]-2.1),(c[0]+math.cos(a)*1.32,c[1]+math.sin(a)*1.32,c[2]+2.1)],.05,br) for a in np.linspace(-pi/2+.45,1.5*pi+.45,8,endpoint=False)]; [torus((c[0],c[1],c[2]+k*2.0),1.3,.09,br) for k in(-1,1)]; light((c[0],c[1]-1.6,c[2]),900,'#ffc060',.7)
    # thin gold ring standing on edge, half a coin's face on its bezel
    g=M('rg','#f0c050','#a06c1c',1,.16,'#fff6c8',1,cav='#3a1c06',bump=.04,scale=5); R_=.5; hc=.52
    o=[lathe([(R_-.028,-.05),(R_+.02,-.055),(R_+.035,0),(R_+.02,.055),(R_-.028,.05)],g,110,(0,0,0),(pi/2,0,0))]
    hl=[(math.cos(a)*.31,math.sin(a)*.31) for a in np.linspace(pi/2,1.5*pi,26)]; jag=[(.02,-.2),(-.03,-.1),(.03,.0),(-.02,.12),(.02,.22)]; b=group(lambda:(plate(hl+jag,g,.035,.018),tube([(x*.9-.004,-.035,z*.9) for x,z in hl[1:-1]],.012,g,8),
        skin([ball((-.10,-.03,.03),.125,s=(.85,.32,1.15)),tube([(-.02,-.045,.12),(.0,-.05,.05),(.02,-.05,.0),(-.01,-.045,-.03)],[.02,.026,.028,.015]),tube([(-.03,-.05,-.045),(.0,-.05,-.055)],.014),tube([(-.03,-.045,-.085),(-.02,-.045,-.1)],.02),tube([(-.12,-.03,-.06),(-.13,-.03,-.2)],[.05,.075]),tube([(-.2,-.03,.1),(-.13,-.04,.17),(-.04,-.04,.165)],[.035,.04,.02])],g,.009,2))); xf(b,(0,0,0),s=1.35); xf(b,(.03,-.02,R_+.17)); O=o+b; xf(O,(0,0,0),(0,0,.42),1.0); xf(O,(-.52,-.35,hc*1.0+.01),(-.05,.0,0))
    salt((.55,-.55,.02),.25,12,L['salt'],.035,3,(0,0,1)); ball((1.9,-.3,.06),.07,st,seg=10); lathe([(0,0),(.32,0),(.33,.004),(0,.006)],M('pu','#1a1410','#0c0a08',0,.03,None,0,bump=0),40,(1.1,-.5,.001),s=(1.5,.7,1)); [xf(lathe([(0,0),(q,0),(q*.8,.012),(0,.018)],M('wd%d'%i,'#d8e8e0','#a0c0bc',0,.04,wet=1,bump=0),20),(x,y,.002)) for i,(x,y,q) in enumerate(((-.1,-.7,.05),(.1,-.55,.03),(-1.5,-.6,.045)))]
    area((-3,-2.6,2.4),(-.7,-.4,.6),70,'#ffe0b8',.7); area((2.6,-2.0,2.8),(-.6,-.4,.5),50,'#6ac0dc',.9); view((-.25,-4.3,1.25),(.10,.3,.84),46)
F0['l40']=dict(exp=.72,bloom=.7,thr=1.3,dof=(4.0,1.2),fog=('#e89a50',5,30,.2),fx=lambda c,d:B.glowat(c+B.lin('#ffb858')*(np_band(B))[...,None],.565,.36,.3,'#ff9a40',.35),vc=(.45,.5),vig=.6)
def np_band(B): # the beam
    import numpy as np
    y=B.Y-(.36-.10*(B.X-.565)); return np.exp(-(y/(.035+.10*np.abs(B.X-.565)))**2)*.20*(1-np.exp(-np.abs(B.X-.565)*6))
def l41():
    L=begin('#2a8a90','#0c3a4a',.8); bz=M('bz','#a07848','#4c3a22',1,.42,'#ffdca0',1,cav='#0c1410',grime='#3aa898',gamt=.75,bump=.45,scale=4); sheet(lambda x,y:-.35+.25*nz(x*.5,y*.5)+.05*math.sin(y*6+3*nz(x,y)),110,90,-9,9,-6,14,M('sd','#8ab0a0','#3e6a68',0,.8,None,0,cav='#12343a',bump=.5,scale=4))
    prof=[(0,2.55),(.35,2.6),(.72,2.5),(.86,2.2),(.92,1.5),(1.08,.8),(1.42,.25),(1.58,.0),(1.6,-.08),(1.5,-.1),(1.3,.18),(.95,.8),(.75,1.5),(0,2.2)]; b=lathe(prof,bz,150,ang=50); [torus((0,0,z),r,.035,bz) for z,r in((2.2,.87),(2.08,.88),(1.0,1.03),(.9,1.06),(.18,1.49))]; [xf(torus((0,0,0),.17,.065,bz,(pi/2,0,0),(1,1,1.2)),(math.cos(a)*.2,math.sin(a)*.2,2.78),(0,0,a+pi/2)) for a in(0,pi/2,pi,1.5*pi)]; ball((0,0,2.7),.2,bz)
    # tallies in fives, scratched bright through the green
    sc=M('scr','#f0c888','#b88a48',1,.25,'#fff4d0',.5,bump=0,camt=0,emit='#d8a050',estr=.12); rad=lambda z:float(np.interp(z,[.0,.25,.8,1.5],[1.58,1.42,1.08,.92])); rn=random.Random(6)
    for row,(z0,z1) in enumerate(((.30,.50),(.58,.78))):
        a=-pi+.12
        while a<-.1:
            for k in range(5 if rn.random()>.05 else 3):
                j=[rn.uniform(-.012,.012) for _ in range(3)]
                if k<4: P=[(a+k*.036+j[0],z1+j[1]),(a+k*.036+j[2],(z0+z1)/2),(a+k*.036+j[1],z0+j[0])]
                else: P=[(a-.025,z0+.03),(a+.055,(z0+z1)/2),(a+.135,z1-.03)]
                tube([(math.cos(q)*(rad(z)+.008),math.sin(q)*(rad(z)+.008),z) for q,z in P],[.007,.011,.005],sc,5)
            a+=.205
    ball((0,-.1,-.05),.24,L['iron']); barnacles((-1.05,-.75,1.9-.6),.3,16,L['barn'],(-.8,-1,.2),.07,3) if 0 else barnacles((-1.2,-.85,.12),.32,18,L['barn'],(-.8,-1,.5),.07,3); barnacles((.55,-.72,2.0),.22,12,L['barn'],(.5,-1,.1),.055,5); weed([(1.0,-1.2,-.3),(1.3,-1.4,.5),(1.1,-1.3,1.2),(1.35,-1.2,2.0)],.12,L['kelp'],2); weed([(-2.0,.4,-.3),(-2.3,.3,.8),(-2.0,.4,1.7),(-2.35,.3,2.8)],.16,L['kelp'],4); weed([(2.6,1.2,-.3),(2.9,1.2,1.0),(2.6,1.2,2.2)],.16,L['kelp'],7)
    T=[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name.split('.')[0] in('bz','scr','iron','barn')]; xf(T,(-.25,0,-.12),(.04,.13,0))
    twist([(.16,0,2.95),(.3,-.05,3.4),(.2,.0,3.9),(.42,.0,4.3)],.06,L['rope'],8); [tube([(.42,0,4.28),(.42+.10*math.cos(a),.1*math.sin(a),4.45),(.42+.2*math.cos(a+.3),.18*math.sin(a),4.55)],[.022,.012,.003],L['rope'],5) for a in range(7)]
    fs=M('fs','#0e3a42','#0a2a32',0,.8,bump=0); [skin([ball((x,y,z),.16,s=(1.8,.35,.7)),plate([(-.28,0),(-.5,.15),(-.5,-.15)],None,.02,.005,p=(x,y,z))],fs,.03,2) for x,y,z in((3.0,6,3.2),(3.6,6.4,3.5),(2.5,6.6,3.6),(4.1,6.2,3.0),(-3.6,8,4.2))]; [ball((rn.uniform(-.5,1.2),-1.3,rn.uniform(.8,4.6)),rn.uniform(.02,.055),glass('#e0ffff'),seg=10) for _ in range(20)]
    area((1.2,1.5,9),(0,0,1),1300,'#c8fff0',1.6); area((-3.6,-4,3.4),(0,0,1),330,'#ffeccc',1.2); area((3.4,2.4,2),(0,0,1),240,'#4ae0e8',1.2); view((.25,-8.3,1.5),(.02,0,1.62),46)
F0['l41']=dict(fog=('#1c8088',7.0,17,.92,.6),exp=1.05,black=.3,fx=lambda c,d:B.motes(B.shafts(c,.62,-.2,'#c0fff0',.24,7,4,1.4),70,'#c8fff4',.5,3),vig=.55)
def l42():
    L=begin('#221416','#0a0a0e',.4); planks(-5,5,-4,4,0,M('tb','#4a3228','#1a0f0c',0,.5,'#9a7058',.6,cav='#050303',kind='wood',bump=.6,scale=3,wet=.2),1.0,.2,'x',.02,3); tn=M('tn','#a8926a','#5a4a34',1,.34,'#fff0c8',1,cav='#0c0805',grime='#8a3a24',gamt=.45,bump=.25,scale=4); en=M('lid','#a83a34','#5a1816',.3,.35,'#ffb8a0',.9,cav='#140404',grime='#6a4a34',gamt=.3,bump=.2,scale=5,wet=.4)
    lathe([(0,0),(.82,0),(.86,.04),(.86,.78),(.83,.8),(.80,.78),(.80,.08),(0,.08)],tn,96); [torus((0,0,z),.865,.02,tn) for z in(.1,.66)]
    ho=lum('#ff5a34',3,'#ffd8a8',.35); lathe([(0,.35),(.5,.38),(.79,.5),(.79,.3),(0,.3)],lum('#ff4a28',2.2,'#ff8a50'),64); h=skin([ball((-.10,0,.52),.23),ball((.12,.02,.52),.21),tube([(-.2,0,.45),(0,0,.22),(.2,0,.45)],[.16,.14,.14])],coal('#ff4a1c','#ffb070',3,3.6,'#3a100c'),.018,4,.02,4)
    ld=group(lambda:(lathe([(0,.06),(.7,.05),(.88,.0),(.9,-.16),(.87,-.16),(.85,-.01),(0,.03)],en,96),torus((0,0,.052),.62,.018,tn),[plate([(0,0),(.09,.16),(0,.36),(-.09,.16)],tn,.012,.006,p=(0,0,0),rot=(-pi/2,0,a)) for a in np.linspace(0,2*pi,6,endpoint=False)])); [q.data.transform(Matrix.Translation((0,0,.058))) for q in ld[2:]]; xf(ld,(.06,.10,1.28),(-.38,.16,.2))
    light((0,-.05,1.0),75,'#ff5a30',.18); light((0,-1.15,1.0),18,'#ff6a3c',.12); light((-1.05,.1,1.0),14,'#ff6a3c',.12); light((1.05,.1,1.0),14,'#ff6a3c',.12)
    rn=random.Random(8); cols=[('#e8dcc0','#b09a70',0),('#2f6a7a','#14343e',0),('#c89a4a','#6a4418',1),('#8a2f2a','#4a1212',0),('#d8d8d0','#8a9494',1),('#3a4a3a','#182018',0),('#efe6d8','#c0b0a0',0)]; ms=[M('bt%d'%i,a,b,m_,.25,'#fff4e0',.8,cav='#0a0604',bump=.1,scale=8,wet=.4 if not m_ else 0) for i,(a,b,m_) in enumerate(cols)]
    def bt(p,r,m,n,rot):
        o=lathe([(0,.0),(.72*r,.0),(.8*r,r*.02),(r*.95,r*.02),(r,r*.10),(r*.93,r*.2),(r*.78,r*.17),(r*.7,r*.09),(0,r*.08)],m,32,ang=35); [cut(o,xf(lathe([(0,-1),(r*.13,-1),(r*.13,1),(0,1)],None,10),(math.cos(a)*r*.3,math.sin(a)*r*.3,0))) for a in np.linspace(0,2*pi,n,endpoint=False)]; xf(o,p,rot)
    for R_,n,ph in((1.32,17,0),(1.86,23,.1),(2.45,29,.2)):
        for i in range(n): a=2*pi*i/n+ph; r=rn.uniform(.095,.15); bt((math.cos(a)*(R_+.02*rn.uniform(-1,1)),math.sin(a)*(R_+.02*rn.uniform(-1,1)),.006),r,ms[rn.randrange(7)],rn.choice((2,4)),(rn.uniform(-.06,.06),rn.uniform(-.06,.06),rn.random()*6) if rn.random()<.85 else (rn.uniform(.3,.6),0,a))
    [bt((x,y,z),.11,ms[i%7],4,(rn.uniform(-.8,.8),rn.uniform(-.8,.8),0)) for i,(x,y,z) in enumerate(((.95,-.5,1.02),(-1.02,-.3,1.2),(.25,-1.0,1.32),(-.5,-.85,.98)))]
    area((-3.2,-1.6,4.2),(0,0,.4),60,'#ffd8b0',1.0); area((3.2,2.6,3.0),(0,0,.4),170,'#4ab8c8',1.0); area((-3,2.6,2.0),(0,0,.4),80,'#4ab8c8',1.0); view((.12,-4.4,3.0),(.0,-.02,.42),46)
F0['l42']=dict(fog=('#2a1014',5.5,10,.35),exp=1.1,bloom=.8,thr=.8,dof=(5.3,.7),fx=lambda c,d:B.motes(c,46,'#ff8a50',1.6,5,(.2,.02,.8,.6),(.3,1.3)))
ALL={k:v for k,v in list(globals().items()) if k[0]=='l' and k[1:].isdigit()}
