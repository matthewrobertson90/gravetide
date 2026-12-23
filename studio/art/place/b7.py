"""Under the Rip: the sea floor inside a torn seam of water"""
import sys; sys.path.insert(0,'/home/claude/studio/env')
from ek import *
NAME='b7'; SUN=sund(.47,.10)
def edge(y): "x of the seam centre line"; return .9*np.sin(y*.045+.4)-.55+0.012*y
def sky(dx,dy,dz):
    a=ang(dx,dy,dz,SUN); X=dx/np.maximum(dy,.08); Z=dz/np.maximum(dy,.08); n=fbm(X*6,Z*2.2,6,s=4); g=mixc(C('#7fe0d0')*.55,C('#06242e')*.6,ss(.0,.5,a)); g=g+np.exp(-a*7)[...,None]*C('#d8fff0')*.8; return g*(.75+.6*n)[...,None]
def land(X,Y):
    ax=abs(X)/(Y*.627); mid=np.exp(-(X/(3.6+Y*.14))**4)*np.exp(-((Y-10)/8)**4); w=X*.35+fbm(X*.22,Y*.22,4,s=3)*2.2; rp=np.sin((Y*1.9+w*2.2)+fbm(X*.6,Y*.6,4,s=5)*3.2); rp=1-abs(rp)**.8; big=.16+.40*fbm(X*.12,Y*.12,5,s=1); z=lerp(big,.12+.10*fbm(X*.3,Y*.3,4,s=9),mid*.8)+rp*(.075-.030*mid)+.03*fbm(X*2.2,Y*2.2,5,s=2); z+=ss(.70,1.2,ax)*.9*np.exp(-Y/50); z=np.maximum(z,.02); wet=ss(.05,.02,z); damp=ss(.35,.06,z)
    n=fbm(X*.6,Y*.6,6,s=31); c=mixc(C('#28444a'),C('#7f8f86'),ss(-.35,.45,n+rp*.18)); c=mixc(c,C('#b9b49c'),ss(.25,.55,fbm(X*2,Y*2,5,s=33))*.5); c=mixc(c,C('#4a3a5e'),ss(.1,.5,fbm(X*.35,Y*.35,5,s=36))*.45); c=mixc(c,c*np.array([.42,.52,.56]),damp*.7); c=mixc(c,C('#0a333a'),wet); return dict(z=z,col=c,rough=np.clip(lerp(lerp(.75,.25,damp),.03,wet),.03,1),wet=wet)
def H(x,y): return float(land(np.array([[x]],float),np.array([[y]],float))['z'][0,0])
def watermat():
    "standing water seen from the side: black heart, light caught in ridges, foam on the torn lip"
    m=bpy.data.materials.new('wall'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; c=attr(N,'Col'); e=attr(N,'Em'); L.new(c.outputs['Color'],p.inputs['Base Color']); L.new(c.outputs['Color'],p.inputs['Emission Color']); L.new(e.outputs['Fac'],p.inputs['Emission Strength']); r=attr(N,'Rgh'); L.new(r.outputs['Fac'],p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value=.8
    g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,.35); L.new(g.outputs['Position'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.4; n.inputs['Detail'].default_value=8; n.inputs['Distortion'].default_value=.8; L.new(mp.outputs[0],n.inputs['Vector']); b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.55; b.inputs['Distance'].default_value=.25; L.new(n.outputs['Fac'],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal']); return m
def wall(s,wm):
    nu,nv=620,330; y=2.5+np.linspace(0,1,nu)**2.1*150; t=np.linspace(0,1,nv); Y,T=np.meshgrid(y,t); hgt=17+Y*.10; base=8.0+Y*.17+1.5*fbm(Y*.11,Y*0+s*7,4,s=12); prof=1-1.02*ss(.25,1.,T)**1.5+.10*np.sin(T*math.pi); gap=.55+Y*.010+.9*np.clip(fbm(Y*.22,Y*0+s*3,5,s=15)+.3,0,1); xx=gap+(base-gap)*np.clip(prof,0,1.2)
    f1=fbm(Y*.35+T*1.6,T*3.2+s*5,6,s=21); f2=fbm(Y*1.3+T*4,T*1.3+s*9,5,s=23,ridge=True); xx=xx-(f1*1.6+f2*.55)*(1-.72*T)*(.5+Y*.02)**.5; Z=T*hgt*(1+.06*fbm(Y*.3,Y*0+2+s,4,s=25)); X=s*xx+edge(Y)
    foot=ss(.09,.0,T); lip=ss(.88,1.0,T+.05*f1); k=np.clip(.5+f1*1.1+f2*.35,0,1.4); c=mixc(C('#03161c'),C('#0f4a54'),k); c=mixc(c,C('#3fae9e'),np.clip(ss(.55,1.1,k)*ss(.2,.95,T)+lip*.6,0,1)*.8); vio=ss(.1,.5,fbm(Y*.07+3,T*1.1+s*4,4,s=28))*(1-lip); c=mixc(c,C('#2a1c52'),vio*.55); fo=np.clip(ss(.45,.8,foot+f2*.5+.25*f1)*foot+lip*ss(.0,.5,f2+.3),0,1); c=mixc(c,C('#d6efe2'),fo*.85); em=.05+.30*ss(.25,1,T)*k+1.5*lip*(.5+k)+.12*fo; col=np.ones(X.shape+(4,),np.float32); col[...,:3]=c
    q=quads(nv,nu); q=q if s<0 else q[:,::-1]; return mesh('w',np.stack([X,Y,Z],-1).reshape(-1,3),q,wm,attrs={'Col':('FLOAT_COLOR',col),'Em':('FLOAT',em),'Rgh':('FLOAT',lerp(.10,.8,fo))})
def build(q=1.):
    reset(); camera(); world(sky,.7); R=random.Random(4); RN=np.random.default_rng(4); terrain(land,ground_mat(.5,8,.04),int(1050*q),int(800*q),dmax=300); wm=watermat(); [wall(s,wm) for s in(-1,1)]
    sunl(SUN*np.array([1,1,1.])+np.array([0,-.1,.55]),3.2,'#c8fff0',3); lamp((-6,-3,12),1100,'#ffdcb4',4,(0,10,0)); lamp((0,40,30),16000,'#8ff0dc',7,(0,30,0)); lamp((-5,16,3),500,'#58d6e6',3,(-7,18,3)); lamp((6,22,3),500,'#9a7cff',3,(8,24,4))
    wood=stuff('wood','#0f1212','#5a5244',.6,2.0,.9,wetz=.4,grain=(1,1,7)); woodh=stuff('woodh','#0f1212','#5e5646',.6,2.0,.9,wetz=.4,grain=(7,1,1)); iron=stuff('iron','#121616','#6a4630',.5,4,.8,metal=.4,top='#5a7a6a',topk=.8); bone=stuff('bone','#5a5240','#d8ccb0',.55,3,.6,wetz=.15); reef=stuff('reef','#12262c','#5c7a74',.6,2,.9,top='#7f9486',topk=.85,wetz=.3); cor=stuff('cor','#4e1a1e','#c85a48',.5,3,.6); st=stuff('st','#1c2c30','#78857c',.7,1.2,.8,top='#48665a',topk=.86,wetz=.4); weed=leafy('weed','#103028','#55a884',.5); br=stuff('br','#4a3416','#c79a4a',.35,3,.5,metal=.9); fl=emis('#ffb45a',26)
    # a whale's ribs, half in the wall of water and half out
    P=[]; 
    for i in range(9):
        y=13+i*2.1; s=(1-.045*abs(i-3)**1.5)*5.4; x0=-9.4+i*.25
        P.append((bez((x0-1.2,y,-.3),(x0-2.0,y,s*.9),(x0+1.4,y+.4,s*1.35),(x0+3.4,y+.7,s*.62),18),np.linspace(.27,.07,18)*(1+.12*np.sin(np.arange(18)*1.7))))
    P.append((bez((-10.6,11,.2),(-11,17,.7),(-9.6,25,.6),(-8.0,33,.0),26),.42*(1+.35*np.sin(np.arange(26)*2.5)))); tubes(P,bone,12,wob=.05,seed=3)
    # a ship standing on its bow in the right-hand wall
    P=[];cx,cy=11.0,24.0
    def hp(u,v): "u 0 bow..1 stern, v -1..1 round the section"; a=v*1.45; w=3.4*math.sin(min(1,u*1.5)*math.pi/2)**.8; return np.array([math.sin(a)*w,0,-math.cos(a)*w*1.0])
    M=np.array(Euler((math.radians(12),math.radians(-24),math.radians(24))).to_matrix())
    for i in range(12):
        u=.08+i/11*.92; P.append((np.array([M@(hp(u,v)[[0,2,1]]*np.array([1,1,1])+np.array([0,0,u*15-1.6]))+[cx,cy,0] for v in np.linspace(-1,1,16)]),.17))
    for v in np.linspace(-1,1,13):
        if v in(.5,): continue
        us=np.linspace(.06,1.0-.25*abs(math.sin(v*7)),16); P.append((np.array([M@(hp(u,v)[[0,2,1]]*1.05+np.array([0,0,u*15-1.6]))+[cx,cy,0] for u in us]),.20))
    tubes(P,wood,8,sq=.8,wob=.05,seed=5); mast=np.array([M@np.array([0,3.0,z])+[cx,cy,0] for z in(3,10,17)]); tubes([(mast,np.array([.32,.26,.14]))],wood,10)
    # anchor, great, driven in on the right; chain running back to the light
    def anchor(p,s,rot):
        A=[(np.array([[0,0,0],[0,0,3.4]]),.17),(bez((-1.55,0,1.05),(-1.2,0,-.25),(0,0,-.32),(0,0,-.3),12),np.linspace(.10,.20,12)),(bez((1.55,0,1.05),(1.2,0,-.25),(0,0,-.32),(0,0,-.3),12),np.linspace(.10,.20,12)),(np.array([[-1.05,.0,2.85],[1.05,0,2.85]]),.12)]+[(np.array([[s_*1.55,0,1.35],[s_*1.36,0,.86],[s_*1.02,0,.80]]),np.array([.03,.26,.10])) for s_ in(-1,1)]+[(np.array([[math.cos(t)*.33,0,3.72+math.sin(t)*.33] for t in np.linspace(0,6.29,24)]),.075)]; o=tubes(A,iron,12,wob=.04); o.location=p; o.scale=(s,)*3; o.rotation_euler=rot
    anchor((6.6,12.4,.1),1.15,(.25,.42,-.3)); C_=[]; path=bez((7.9,13.3,3.6),(8.6,16,.3),(6.4,20,.2),(9.5,30,1.0),60)
    for i in range(60):
        c=path[i]; d=path[min(i+1,59)]-path[max(i-1,0)]; d/=np.linalg.norm(d); a=np.cross(d,[0,0,1.]); a/=np.linalg.norm(a); b=np.cross(d,a); s=a if i%2 else b; t=np.linspace(0,6.29,14); C_.append((c+[0,0,.12]+np.outer(np.cos(t),d)*.26+np.outer(np.sin(t),s)*.15,.05))
    tubes(C_,iron,6)
    # what the sea kept: a street lamp still lit, a door, chairs, a bell
    def post(x,y,s,rot,e):
        o=tubes([(np.array([[0,0,-.3],[0,0,3.2]]),np.array([.10,.065])),(bez((0,0,3.2),(0,0,3.7),(.5,0,3.75),(.55,0,3.45),12),.045)]+[(np.array([[.55+math.cos(a)*.17,math.sin(a)*.17,2.82],[.55+math.cos(a)*.22,math.sin(a)*.22,3.3],[.55,0,3.5]]),.018) for a in np.arange(5)/5*6.28],iron,8); f=ball((0,0,0),.10,fl,s=(1,1,1.7),seg=12); f.parent=o; f.location=(.55,0,3.03); o.location=(x,y,H(x,y)); o.rotation_euler=rot; o.scale=(s,)*3; p=Euler(rot).to_matrix()@Vector((.55*s,0,3.03*s)); pt((x+p.x,y+p.y,H(x,y)+p.z),e,'#ffa24a',.15)
    post(-5.4,11.6,1.0,(.0,.10,.2),260); post(5.0,19.5,1.05,(0,-.12,2.9),330); post(-5.6,27,1.1,(0,.05,.1),420); post(4.6,38,1.2,(0,-.05,3.0),520)
    def chair(x,y,rz,t):
        M=Euler((t,0,rz)).to_matrix(); z0=H(x,y)
        for c,sz in [((0,0,.75),(.75,.75,.09)),((0,.35,1.05),(.09,.09,.6)),((0,.35,1.45),(.75,.08,.35)),((-.33,.35,1.2),(.08,.08,.95)),((.33,.35,1.2),(.08,.08,.95))]+[((a,b,.35),(.08,.08,.75)) for a in(-.31,.31) for b in(-.31,.31)]: q_=M@Vector(c); box(sz,woodh,3,.02,3,p=(x+q_.x,y+q_.y,z0+q_.z+(.32 if abs(t)>1 else -.08)),rot=(t,0,rz))
    chair(-4.5,9.2,2.5,.0); chair(4.9,10.2,-2.4,1.45); chair(-6.4,16.0,2.2,.15); chair(5.8,16.6,3.4,-.2)
    box((1.5,.12,2.9),wood,8,.03,7,p=(-7.4,9.3,1.35),rot=(-.14,.08,.55)); box((.2,.3,3.2),wood,8,.03,8,p=(-8.0,8.95,1.4),rot=(-.14,.08,.55)); box((.2,.3,3.2),wood,8,.03,8,p=(-6.75,9.75,1.4),rot=(-.14,.08,.55)); b=ball((-7.0,9.3,1.35),.06,br)
    # stones, coral, weed, bones
    RK=[rock(reef,s,5,.45,.4,s=(1,.85,.7)) for s in range(5)]
    for _ in range(330):
        y=5.5+R.random()**1.5*60; x=R.uniform(-1,1)*(5+y*.24); ax=abs(x)/(y*.627); s=R.uniform(.03,.08) if ax<.58 else R.uniform(.12,.75); inst(R.choice(RK),(x+edge(y),y,H(x+edge(y),y)-s*.15),s,(R.gauss(0,.2),R.gauss(0,.2),R.uniform(0,6)))
    CR=[tree(i,1.6,.07,cor,5,(2,3),.8,0,link=False,seg=5,roots=0,gnarl=.15,ratio=.8) for i in range(3)]
    for _ in range(46):
        y=6.5+R.random()**1.3*30; s_=R.choice((-1,1)); x=s_*(y*.627*.66+R.random()*2.4); inst(R.choice(CR),(x,y,H(x,y)-.05),R.uniform(.35,1.0),(R.gauss(0,.15),R.gauss(0,.15),R.uniform(0,6)))
    W=[tuft(weed,26,1.5,.25,.05,1.0,s) for s in range(4)]
    for _ in range(420):
        y=5.4+R.random()**1.4*36; s_=R.choice((-1,1)); x=s_*(y*.627*.64+abs(R.gauss(0,1.6))); inst(R.choice(W),(x,y,H(x,y)-.03),R.uniform(.3,1.1),(0,0,R.uniform(0,6)))
    rb=[tubes([(bez((0,0,0),(.2,0,.5),(.9,0,.6),(1.2,0,.1),10),np.linspace(.07,.025,10))],bone,8,link=False)]; sk=None
    for _ in range(40):
        y=7+R.random()**1.2*26; s_=R.choice((-1,1)); x=s_*(y*.627*.6+abs(R.gauss(0,1.2))); inst(rb[0],(x,y,H(x,y)-.05),R.uniform(.5,1.2),(R.gauss(0,.4),R.gauss(0,.4),R.uniform(0,6)))
    # great fish shapes hang inside the walls
def comp(out=None):
    s=Comp(NAME,sky); s.fog(110,1.25,'#1f6a6c',low=.38,lowh=2.2,lowd=30,nscale=.09,sun=SUN,suncol='#d6fff0',sunk=5,sunk_=0,skyband=.05,lowstart=13) if 0 else s.fog(110,1.25,'#1f6a6c',low=.38,lowh=2.2,lowd=30,nscale=.09,sun=SUN,suncol='#8fd8c8',sunk=6,skyband=.05,lowstart=13); s.merge(); s.shafts(.47,.10,.30,.8,L=1.2); s.bloom(1.1,.2); s.motes(120,'#c8fff0',(.4,1.8),(0,1,.05,.95),1.4,k=.6)
    return s.finish(expo=1.1,shadow='#0b2f33',shk=.13,high='#f2fff4',sat=1.05,contrast=1.24,paint=.42,calm=.35,out=out)
if __name__=='__main__': main(NAME,build,comp,'7')
