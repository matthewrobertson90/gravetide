"""Harbourmaster's arena: the long room of a flooded customs house"""
import sys; sys.path.insert(0,'/home/claude/studio/env')
from ek import *
NAME='b6'; SUN=sund(.5,.115); FAR=41.; PX=8.4; TOP=9.5
def sky(dx,dy,dz):
    a=ang(dx,dy,dz,SUN); e=np.clip(dz/.4,0,1); g=mixc(C('#4f9a98')*.5,C('#07222e')*.5,ss(0,.9,e)**.8)+np.exp(-a*4)[...,None]*C('#bfe8dc')*.3; d,l,_=clouds(dx,dy,dz,SUN,.8,.12,61,.42,2.6,.14,(1,1.1),.3); col=mixc(C('#051a22')*.6,C('#5f9c98')*.6,l); return g*(1-.85*d[...,None])+col*.85*d[...,None]
def land(X,Y):
    s=1.55; u=(X+Y)/1.4142/s; w=(Y-X)/1.4142/s; iu,iw=np.floor(u),np.floor(w); fx,fy=u-iu,w-iw; e=np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy))*s; hs=lambda k:((np.sin(iu*127.1+iw*311.7+k*74.7)*43758.5453)%1); mid=np.exp(-(X/(3.6+Y*.12))**4)*np.exp(-((Y-10)/8)**4); base=.10+.04*mid+.13*fbm(X*.17,Y*.17,5,s=5)+ss(5.6,7.8,abs(X))*.20
    z=base+(hs(1)-.5)*.045*(1-.4*mid)+((hs(2)-.5)*(fx-.5)+(hs(3)-.5)*(fy-.5))*.07*(1-.3*mid)-ss(.045,.0,e)*.07-ss(.88,.94,hs(4))*(1-mid*.9)*.14+.008*fbm(X*4,Y*4,4,s=2); wet=ss(.035,-.01,z-.05); damp=ss(.28,.06,z); n=fbm(X*.8,Y*.8,5,s=31); vein=ss(.06,.0,abs(fbm(X*1.1+hs(6)*9,Y*1.1+hs(7)*9,5,s=12))); dark=((iu+iw)%2)<.5
    c=np.where(dark[...,None],mixc(C('#18282b'),C('#2c4240'),ss(-.4,.5,n)),mixc(C('#5c6a62'),C('#8c9484'),np.clip(hs(5)*.5+ss(-.4,.5,n)*.6,0,1))*(1-.38*mid)[...,None]); c=mixc(c,np.where(dark[...,None],C('#6e8078'),C('#3a4a48')),vein*.35); c=mixc(c,C('#3a5a46'),ss(.05,.45,fbm(X*.7,Y*.7,5,s=37))*.55); c=mixc(c,C('#0c1a1a'),ss(.05,.0,e)*.6); c=mixc(c,c*np.array([.40,.46,.48]),damp*.75); c=mixc(c,C('#0f3a40'),wet); return dict(z=np.where(z<.05,.05,z),col=c,rough=np.clip(lerp(lerp(.55,.20,damp),.03,wet),.03,1),wet=wet)
def lathe6(pr,m,seg=40): pr=np.array(pr,float); th=np.arange(seg)/seg*2*np.pi; v=np.stack([pr[:,0:1]*np.cos(th),pr[:,0:1]*np.sin(th),np.repeat(pr[:,1:2],seg,1)],-1).reshape(-1,3); return mesh('l',v,quads(len(pr),seg,True),m,link=False)
def lant(br,fl):
    P=[(np.array([[math.cos(a)*.26,math.sin(a)*.26,z] for z in(0,.35,.7)]),.02) for a in np.arange(6)/6*6.283]; o=tubes(P,br,6,link=False); a=lathe6([(0,-.05),(.32,-.05),(.32,.02),(.26,.05),(0,.05)],br); b=lathe6([(.30,.68),(.33,.72),(.22,.92),(.07,1.0),(.07,1.1),(0,1.1)],br); c=lathe6([(.0,.12),(.10,.14),(.13,.28),(.08,.48),(0,.6)],fl); return [o,a,b,c]
def build(q=1.):
    reset(); camera(); world(sky,.5); R=random.Random(12); RN=np.random.default_rng(5); terrain(land,ground_mat(.35,9,.03),int(1050*q),int(800*q),dmax=120); sunl(SUN*np.array([1,1,1.])+np.array([.0,0,.42]),2.2,'#b8e6e0',2.5).visible_glossy=False; lamp((0,22,8.5),900,'#8fd0c8',5,(0,30,0)); lamp((-6,-3,12),1000,'#ffdcb0',4,(0,9,0))
    st=stuff('st','#1c2c2e','#87907f',.7,.9,.8,top='#4a6652',topk=.88,wetz=1.1,wetc=.42); wood=stuff('wood','#120f0c','#5e452e',.55,2.0,.9,wetz=.7,grain=(1,1,7)); woodh=stuff('woodh','#120f0c','#54402b',.55,2.0,.9,wetz=.5,grain=(1,7,7)); iron=stuff('iron','#0f1718','#4a5450',.45,5,.6,metal=.6); rust=stuff('rust','#1a1412','#6e4028',.55,5,.6,metal=.5); br=stuff('br','#4a3416','#d0a04e',.32,3,.4,metal=.9); fl=emis('#ffb45a',22); kel=leafy('kelp','#12261f','#4f7a58',.35); warm=emis('#ffb866',3.0)
    Y=[7.8+i*6.6 for i in range(6)]
    # columns: stone plinth, fluted iron shaft, bracketed capital
    seg=48; zs=np.concatenate([np.linspace(-.4,2.0,30),np.linspace(2.05,TOP-1,40),np.linspace(TOP-.95,TOP,16)]); th=np.arange(seg)/seg*2*np.pi; T,Z=np.meshgrid(th,zs); sq=1/np.maximum(abs(np.cos(T)),abs(np.sin(T)))**.92; r=np.where(Z<1.35,.92*sq,np.where(Z<1.6,.78*sq,np.where(Z<1.95,.62+.10*np.sin((Z-1.6)*18),.44+.030*np.cos(T*12)))); r=np.where(Z>TOP-1,.46+.5*ss(TOP-1,TOP-.1,Z)**1.6,r); r=r*(1+.04*fbm(np.cos(T)*3,np.sin(T)*3+Z,5,s=3)); V1=np.stack([np.cos(T)*r,np.sin(T)*r,Z],-1).reshape(-1,3); F1=quads(len(zs),seg,True); cz=V1[F1].mean(1)[:,2]; pa=mesh('pl',V1,F1[cz<1.62],st,link=False); pb=mesh('sh',V1,F1[cz>=1.62],iron,link=False)
    for i,y in enumerate(Y):
        for s in(-1,1):
            for o in(pa,pb): inst(o,(s*PX,y,0),1.05,(0,0,0))
            for d in(-1,1): t=np.linspace(0,1,12); 
    A=[]
    for i,y in enumerate(Y):
        # arched iron roof ribs with a tie rod, one of them fallen in
        t=np.linspace(0,math.pi,40); k=(t<1.0)|(t>2.35) if i==1 else np.ones(40,bool); P=np.stack([-np.cos(t)*PX,0*t+y,TOP+np.sin(t)*6.2],1)
        for sel in ((t<1.0),(t>2.35)) if i==1 else (k,): A.append((P[sel],.20)); A.append(((P*[.955,1,1]-[0,0,.62])[sel],.09))
        if i!=1:
            for j in range(1,39,2): A.append((np.array([P[j],P[j+1]*[.955,1,1]-[0,0,.62]]),.05))
            A.append((np.array([[-PX,y,TOP+.6],[PX,y,TOP+.6]]),.055))
        for s in(-1,1): A.append((bez((s*PX,y,TOP-1.8),(s*(PX-.3),y,TOP-.3),(s*(PX-1.9),y,TOP+.5),None,12),.09))
    for x_ in(0,.36,.7,1.02,1.35): 
        for s in(-1,1): 
            if x_ or s>0: A.append((np.array([[s*math.sin(x_)*PX,yy,TOP+math.cos(x_)*6.2] for yy in np.linspace(3 if x_>.8 else 20,FAR,16)]),.07))
    for s in(-1,1): A.append((np.array([[s*PX,yy,TOP+.02] for yy in np.linspace(3,FAR,16)]),.24)); A.append((np.array([[s*PX,yy,TOP-1.2] for yy in np.linspace(3,FAR,16)]),.09))
    tubes(A,iron,10,sq=.6,wob=.02,seed=3)
    # aisle walls: pigeonholed shelves of impounded goods, tall lights above
    for s in(-1,1):
        yy,zz=np.meshgrid(np.linspace(3,FAR,240),np.linspace(-.5,TOP+.4,80)); f=quads(80,240); cy=yy.ravel()[f].mean(1); cz=zz.ravel()[f].mean(1); k=abs(((cy-Y[0])/6.6)%1-.5)*6.6; win=(k<1.5)&(k>.0)&(cz>5.1)&(cz<8.6)&(abs(k-.75)>.07)&(abs((cz-5.1)%1.15)>.06); o=mesh('aisle',np.stack([s*(PX+4.2)+.08*fbm(yy,zz,4,s=9),yy,zz],-1).reshape(-1,3),f[~win],st); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.6
        for j in range(5): box((.7,FAR-4,.10),woodh,8,.02,j,p=(s*(PX+3.7),(FAR+4)/2,.9+j*.95))
        for yy_ in np.arange(5,FAR,1.65): box((.7,.10,4.6),wood,4,.02,int(yy_*3),p=(s*(PX+3.7),yy_,2.4))
    cr=[box((1,1,1),woodh,6,.05,k,link=False) for k in range(3)]; brl=lathe6([(0,-.6),(.42,-.6),(.52,-.25),(.55,0),(.52,.25),(.42,.6),(0,.6)],wood,28); hoop=lathe6([(.54,.16),(.57,.18),(.57,.28),(.535,.30)],rust,28); ho2=lathe6([(.535,-.30),(.57,-.28),(.57,-.18),(.54,-.16)],rust,28)
    for s in(-1,1):
        for yy_ in np.arange(5.8,FAR-1,1.65):
            for j in range(5):
                if R.random()<.8:
                    w=R.uniform(.35,.75); inst(R.choice(cr),(s*(PX+3.6),yy_+R.uniform(-.3,.3),.95+j*.95+w*.4),(w*.8,w*1.3,w*.8),(0,0,R.gauss(0,.12)))
    def barrel(p,sc=1,rot=(0,0,0)): 
        for o in(brl,hoop,ho2): inst(o,p,sc,rot)
    # counters with brass grilles down both sides, green lamps on them
    for s in(-1,1):
        for y0,L in((9.4,5.2),(16.2,5.0),(23,5.2),(29.6,5.0)):
            if s>0 and y0==16.2: continue
            x=s*(PX-1.0); box((1.1,L,.14),woodh,8,.02,int(y0),p=(x,y0+L/2-1.0,1.55)); box((.9,L-.2,1.7),wood,6,.02,int(y0)+1,p=(x,y0+L/2-1.0,.7)); P=[(np.array([[x-s*.4,y0-1.0+q,1.6],[x-s*.4,y0-1.0+q,2.75]]),.022) for q in np.arange(.25,L,.24)]+[(np.array([[x-s*.4,y0-1.0,z],[x-s*.4,y0-1.0+L,z]]),.035) for z in(1.75,2.75)]; tubes(P,br,6)
            for q in np.arange(.4,L-.3,.62): box((.05,.5,.40),wood,3,.01,int(q*9),p=(x-s*.47,y0-1+q,.95))
            inst(lathe6([(0,0),(.16,0),(.14,.05),(.03,.08),(.03,.40),(0,.40)],br),(x,y0+.2,1.6)); inst(lathe6([(.04,.62),(.20,.54),(.26,.40),(.25,.39),(.18,.50),(.03,.58)],emis('#3fae86',.5)),(x,y0+.2,1.6)); pt((x,y0+.2,1.98),55,'#ffbe70',.06)
    # far wall with the tide dial above the Harbourmaster's bench
    cz0=9.7; RR=3.9; n=260; xx,zz=np.meshgrid(np.linspace(-PX-.5,PX+.5,n),np.linspace(-.5,17,260)); f=quads(260,n); cx=xx.ravel()[f].mean(1); cz=zz.ravel()[f].mean(1); r=np.hypot(cx,cz-cz0); hole=(r<RR); 
    for c in(-6.4,6.4): hole|=(abs(cx-c)<1.0*np.sqrt(np.clip(1-np.clip((cz-7.4)/1.4,0,1)**2,0,1)))&(cz>3.0)&(cz<8.8)&(abs(cx-c)>.06)&(abs((cz-3)%1.4)>.07)
    o=mesh('front',np.stack([xx,FAR+.12*fbm(xx*.9,zz*.9,5,s=8)-.3*(abs(np.hypot(xx,zz-cz0)-RR-.3)<.35),zz],-1).reshape(-1,3),f[~hole&(np.hypot(cx/ (PX+.6),np.maximum(cz-TOP,0)/6.6)<1.02)],st); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.8; m.offset=1
    # dial: milk glass lit from behind, brass numerals as notches, one hand stopped near high water
    nr_,na=60,160; rr,aa=np.meshgrid(np.linspace(0,RR,nr_),np.linspace(0,2*np.pi,na)); g=bpy.data.materials.new('dial'); g.use_nodes=True; N=g.node_tree.nodes; L=g.node_tree.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.8; no.inputs['Detail'].default_value=8; L.new(tc.outputs['Object'],no.inputs['Vector']); cr_=N.new('ShaderNodeValToRGB'); cr_.color_ramp.elements[0].position=.35; cr_.color_ramp.elements[0].color=rgb('#a4561c'); cr_.color_ramp.elements[1].position=.62; cr_.color_ramp.elements[1].color=rgb('#ffd890'); L.new(no.outputs['Fac'],cr_.inputs[0]); L.new(cr_.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=1.15; p.inputs['Base Color'].default_value=(.02,.015,.01,1)
    mesh('dial',np.stack([rr*np.cos(aa),0*rr+FAR+.15,cz0+rr*np.sin(aa)],-1).reshape(-1,3),quads(na,nr_),g); P=[(np.array([[math.cos(t)*k,FAR-.2,cz0+math.sin(t)*k] for t in np.linspace(0,6.2832,80)]),w) for k,w in((RR+.05,.26),(RR*.78,.05),(RR*.55,.07),(.5,.10))]
    for i in range(48): t=i/48*6.2832; a,b=(RR*.80,RR*.97) if i%4==0 else (RR*.88,RR*.96); P.append((np.array([[math.cos(t)*k,FAR-.12,cz0+math.sin(t)*k] for k in(a,b)]),.085 if i%4==0 else .03))
    for i in range(8): t=i/8*6.2832; P.append((np.array([[math.cos(t)*k,FAR-.05,cz0+math.sin(t)*k] for k in(.5,RR*.55)]),.035))
    tubes(P,iron,8); th_=1.05; tubes([(np.array([[-math.cos(th_)*.9,FAR-.35,cz0-math.sin(th_)*.9],[0,FAR-.35,cz0],[math.cos(th_)*RR*.55,FAR-.35,cz0+math.sin(th_)*RR*.55],[math.cos(th_)*RR*.92,FAR-.35,cz0+math.sin(th_)*RR*.92]]),np.array([.20,.13,.10,.03]))],iron,8,flat=.4)
    # the bench: a pulpit of a desk on three steps, with an empty tall chair
    for j in range(3): box((9-1.5*j,3.6-.7*j,.42),st,8,.03,j,p=(0,FAR-3.0+.2*j,.25+.4*j))
    box((5.6,1.0,2.0),wood,8,.03,5,p=(0,FAR-3.2,2.2)); box((6.1,1.3,.16),woodh,8,.03,6,p=(0,FAR-3.2,3.25))
    for x in np.arange(-2.3,2.4,.92): box((.72,.10,1.3),woodh,4,.02,int(x*9)+40,p=(x,FAR-3.74,2.2))
    box((1.7,.3,3.4),wood,6,.04,9,p=(0,FAR-1.6,4.4)); [lathe6([(0,0),(.12,0),(.16,.2),(.05,.4),(0,.5)],br)]; 
    for s in(-1,1): inst(lathe6([(0,0),(.16,.04),(.20,.2),(.10,.36),(.04,.55),(0,.6)],br),(s*.85,FAR-1.6,6.1),1.1)
    LT=lant(br,fl)
    def lan(p,s=1,e=120):
        for o in LT: inst(o,p,s,(0,0,R.uniform(0,6)))
        pt((p[0],p[1],p[2]+.35*s),e,'#ffa24a',.12)
    lan((-2.2,FAR-3.3,3.33),.9,200); lan((2.2,FAR-3.3,3.33),.9,200)
    CH=[]
    for x,y,z in((-3.6,11.8,6.6),(3.9,15.5,6.0),(-3.8,24.5,6.8),(3.6,28,6.4)): lan((x,y,z),1.1,420); CH.append((np.array([[x,y,z+1.2],[x,y,TOP+6]]),.035))
    # cargo hook and great scale pans hanging out over the floor's edge
    for x,y,z in((-5.2,14.4,4.6),(5.6,21.0,4.8)):
        CH.append((np.array([[x,y,z+.5],[x,y,TOP+5]]),.05)); t=np.linspace(math.pi,-math.pi*.35+math.pi*0,18); tubes([(np.vstack([[[x-.28,y,z+.55]],np.stack([x+np.cos(t)*.28,0*t+y,z+np.sin(-t+0)*.32],1)]),np.linspace(.09,.03,19))],rust,8)
    tubes(CH,iron,6)
    # drowned office furniture, crates and barrels against the columns
    for x,y,s,rz in((-6.3,7.6,1.1,.3),(-5.6,8.9,.8,.9),(6.4,8.2,1.2,-.2),(6.6,16.6,1.3,.5),(5.6,18.0,.9,.1),(-6.6,20.5,1.2,.3),(6.3,24.9,1.2,.7),(-6.2,27.2,1.2,.2)): inst(R.choice(cr),(x,y,s*.36),(s,s*.9,s*.8),(R.gauss(0,.08),R.gauss(0,.08),rz))
    inst(cr[1],(6.2,8.3,1.25),.7,(0,.05,.5)); barrel((-6.9,10.2,.55),1.0,(.1,0,0)); barrel((5.5,9.9,.42),.95,(math.pi/2,.0,.9)); barrel((7.0,17.9,.55),1.1); barrel((-5.4,21.8,.4),1,(math.pi/2,0,.3)); barrel((-6.9,14.4,.5),1.05,(.0,.1,0))
    for x,y,rz,t in((-4.9,10.8,.5,1.35),(5.1,13.1,2.3,1.5),(-5.2,17.2,2.0,.1)):
        S=[((0,0,.75),(.75,.75,.09)),((0,.35,1.35),(.75,.09,1.2))]+[((a,b,.35),(.09,.09,.75)) for a in(-.31,.31) for b in(-.31,.31)]; M=Euler((t if t>1 else 0,0,rz)).to_matrix()
        for c,sz in S: q_=M@Vector(c); box(sz,woodh,3,.02,3,p=(x+q_.x,y+q_.y,q_.z*1+(.35 if t>1 else 0)),rot=(t if t>1 else 0,0,rz))
    # papers afloat, weed on everything
    pm=stuff('pap','#6a6048','#b0a684',.7,3,.2)
    for _ in range(80):
        y=5.5+R.random()**1.3*26; x=R.uniform(-1,1)*min(7.5,y*.6); 
        if abs(x)<y*.30: continue
        box((.30,.42,.012),pm,3,.012,_,p=(x,y,.075),rot=(R.gauss(0,.03),R.gauss(0,.03),R.uniform(0,6)))
    W=[tuft(kel,26,.9,.25,.035,1.0,s) for s in range(4)]
    for _ in range(240):
        i=R.randrange(6); s=R.choice((-1,1)); a=R.uniform(0,6.28); inst(R.choice(W),(s*PX+math.cos(a)*1.15,Y[i]+math.sin(a)*1.15,.05),R.uniform(.4,1.1),(0,0,a))
    for i in range(6):
        for s in(-1,1):
            for k in range(3): inst(R.choice(W),(s*PX+R.uniform(-.8,.8),Y[i]-.7,TOP-1.0+R.uniform(0,.8)),(1,1,1.8),(math.pi,0,R.uniform(0,6)))
def comp(out=None):
    s=Comp(NAME,sky); s.fog(95,1.4,'#1f5a5c',low=.34,lowh=1.6,lowd=24,nscale=.10,sun=SUN,suncol='#c98a48',sunk=7,skyband=.03,lowstart=12); s.merge(); s.shafts(.5,.115,.15,1.1,col='#ffd090'); s.bloom(1.1,.2); s.motes(80,'#ffd9a0',(.4,1.7),(0,1,.1,.9),1.3,k=.55)
    return s.finish(expo=1.15,shadow='#0b2f33',shk=.13,high='#fff0d4',sat=1.0,contrast=1.2,paint=.42,calm=.5,out=out)
if __name__=='__main__': main(NAME,build,comp,'6')
