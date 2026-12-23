"""place kit: menu environments. Every camera is square-on to a reference plane (table top, wall or tilted bed) with a shifted lens,
so anything on that plane keeps exact screen percentages while the room around it has true perspective."""
import sys,os,json,time; sys.path.insert(0,'/home/claude/studio'); sys.path.insert(0,'/home/claude/studio/env')
from ek import *
NB=bool(os.environ.get('NOBPY'))
if not NB: from mathutils import Matrix
PO='/home/claude/studio/place/out'; PA='/home/claude/gravetide/assets/place'
nr=lambda a: np.asarray(a,float)/(np.linalg.norm(a)+1e-12)
class Frame:
    def __init__(s,var,pitch,Hm,A,off=0,c0=(0,0,0),size=None):
        s.var=var; s.W,s.H=size or ((900,1600) if var=='p' else (1600,1000)); s.Hm=Hm; s.Wm=Hm*s.W/s.H; s.A=A; s.off=off; s.c0=np.array(c0,float); a=math.radians(pitch); s.pitch=a
        s.r=np.array([1,0,0.]); s.f=np.array([0,math.cos(a),-math.sin(a)]); s.u=np.array([0,math.sin(a),math.cos(a)]); s.F=A/Hm; s.sh=-off/Hm; s.o=s.c0-s.f*A+s.u*off; s.marks={}; s.lights=[]; s.beams=[]
    def at(s,u,v,h=0): return s.c0+s.r*(u-.5)*s.Wm+s.u*(.5-v)*s.Hm-s.f*h
    def proj(s,p): d=np.asarray(p,float)-s.o; z=d@s.f; return (.5+s.F*(d@s.r)/z*s.H/s.W,.5+s.sh-s.F*(d@s.u)/z)
    def ray(s,u,v): return s.f+s.r*((u-.5)*s.W/s.H/s.F)+s.u*((.5+s.sh-v)/s.F)
    def hit(s,u,v,axis,val): "where the sight line through a screen point meets the plane x, y or z = val"; d=s.ray(u,v); t=(val-s.o[axis])/d[axis]; return s.o+d*t
    def camera(s):
        c=bpy.data.cameras.new('c'); c.sensor_fit='VERTICAL'; c.sensor_height=24; c.lens=24*s.F; c.shift_y=s.sh; c.clip_end=3000; c.clip_start=.02; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; o.location=s.o; o.rotation_euler=(math.pi/2-s.pitch,0,0)
    def mark(s,k,u,v,w=None,h=None,kind='recess',note=''): s.marks[k]=dict(x=round(u*100,1),y=round(v*100,1),w=None if w is None else round(w*100,1),h=None if h is None else round(h*100,1),kind=kind,note=note)
    def markp(s,k,p,**a): u,v=s.proj(p); s.mark(k,u,v,**a)
    def light(s,p,e,col,r=.03,air=1.): pt(tuple(p),e,col,r); s.lights.append([list(map(float,p)),list(rgb(col)[:3]),float(e)*air])
    def beam(s,c,a,b,d,col,k=1,nx=1,ny=1,bar=.06): s.beams.append([list(map(float,q)) for q in (c,a,b,nr(d))]+[[x*k for x in rgb(col)[:3]],nx,ny,bar])
# ---------------- node helper ----------------
class G:
    def __init__(s,name): s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.N=s.t.nodes; s.L=s.t.links; s.p=s.N.get('Principled BSDF')
    def set(s,sock,v):
        if isinstance(v,(int,float)) or (isinstance(v,(tuple,list))): sock.default_value=v
        elif isinstance(v,str): sock.default_value=rgb(v)
        else: s.L.new(v,sock)
    def math(s,op,a,b=0,c=None):
        n=s.N.new('ShaderNodeMath'); n.operation=op; s.set(n.inputs[0],a); s.set(n.inputs[1],b)
        if c is not None: s.set(n.inputs[2],c)
        return n.outputs[0]
    def attr(s,n,o='Fac'): a=s.N.new('ShaderNodeAttribute'); a.attribute_name=n; return a.outputs[o]
    def map(s,v,sc=(1,1,1),lo=(0,0,0)): m=s.N.new('ShaderNodeMapping'); s.L.new(v,m.inputs[0]); m.inputs['Scale'].default_value=sc; m.inputs['Location'].default_value=lo; return m.outputs[0]
    def noise(s,v,sc,d=6,r=.6,dist=0): n=s.N.new('ShaderNodeTexNoise'); s.L.new(v,n.inputs['Vector']); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=r; n.inputs['Distortion'].default_value=dist; return n.outputs['Fac']
    def vor(s,v,sc,feat='F1'): n=s.N.new('ShaderNodeTexVoronoi'); n.feature=feat; s.L.new(v,n.inputs['Vector']); n.inputs['Scale'].default_value=sc; return n.outputs['Distance']
    def rng(s,v,a,b,c=0,d=1): n=s.N.new('ShaderNodeMapRange'); n.interpolation_type='SMOOTHSTEP'; s.set(n.inputs[0],v); [s.set(n.inputs[i+1],q) for i,q in enumerate((a,b,c,d))]; return n.outputs[0]
    def mix(s,a,b,f,mode='MIX'): n=s.N.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode; n.clamp_factor=True; s.set(n.inputs[0],f); s.set(n.inputs[6],a); s.set(n.inputs[7],b); return n.outputs[2]
    def bump(s,h,st=.5,d=.02,n=None): b=s.N.new('ShaderNodeBump'); s.set(b.inputs['Strength'],st); b.inputs['Distance'].default_value=d; s.L.new(h,b.inputs['Height']); (s.L.new(n,b.inputs['Normal']) if n else 0); return b.outputs[0]
    def pos(s): g=s.N.new('ShaderNodeNewGeometry'); return g.outputs['Position']
    def obj(s): return s.N.new('ShaderNodeTexCoord').outputs['Object']
    def ao(s,d=.12,n=4): a=s.N.new('ShaderNodeAmbientOcclusion'); a.samples=n; a.inputs['Distance'].default_value=d; return a.outputs['AO']
    def scale(s,c,f): n=s.N.new('ShaderNodeVectorMath'); n.operation='SCALE'; s.L.new(c,n.inputs[0]); s.set(n.inputs[3],f); return n.outputs[0]
    def out(s,col=None,rough=None,normal=None,metal=None,**k):
        for a,v in (('Base Color',col),('Roughness',rough),('Normal',normal),('Metallic',metal)): 
            if v is not None: s.set(s.p.inputs[a],v)
        for a,v in k.items(): s.set(s.p.inputs[a.replace('_',' ')],v)
        return s.m
# ---------------- materials ----------------
def wood(name,lo='#1d1712',hi='#5b4530',wear='#a08660',wet=.5,grain=1.,dirt=.8,salt=0.,var=.3):
    g=G(name); v=g.attr('gc','Vector'); r=g.attr('r'); e=g.attr('e'); w=g.pos()
    fib=g.noise(g.map(v,(.9*grain,16*grain,16*grain)),2.,9,.68,.6); ring=g.noise(g.map(v,(.5,5,5)),2.2,4,.5,1.8); st=g.noise(w,1.7,5,.6); pit=g.noise(g.map(v,(2.2,55,55)),1.5,4,.7)
    c=g.mix(lo,hi,g.rng(g.math('ADD',g.math('MULTIPLY',fib,.62),g.math('MULTIPLY',ring,.42)),.38,.66)); crack=g.rng(pit,.60,.68); c=g.mix(c,(.008,.010,.010,1),g.math('MULTIPLY',crack,.75))
    c=g.mix(c,g.scale(c,.42),g.rng(st,.45,.7)); c=g.scale(c,g.rng(r,0,1,1-var,1+var)); ed=g.math('MULTIPLY',e,g.rng(g.noise(w,14,5,.65),.38,.62)); c=g.mix(c,wear,g.math('MULTIPLY',ed,.7))
    if salt: c=g.mix(c,'#9fb0a8',g.math('MULTIPLY',g.rng(g.noise(w,5,8,.7),.56,.72),salt))
    if dirt: c=g.mix(c,(.006,.013,.014,1),g.math('MULTIPLY',g.rng(g.ao(.14),.95,.35),dirt))
    ro=g.rng(g.noise(w,2.3,5,.6),.38,.62,.62-.10*wet,.62-.50*wet); ro=g.math('ADD',ro,g.math('MULTIPLY',crack,.2)); h=g.math('ADD',g.math('MULTIPLY',fib,1.),g.math('MULTIPLY',crack,-.8))
    return g.out(c,ro,g.bump(h,.55,.006),Specular_IOR_Level=.5)
def metal(name,base='#4a5054',dirt_='#5c2d18',amt=.5,rough=.38,sc=9,wear='#b9c2c4',patr=.85):
    "iron with rust, or brass with verdigris: bright metal on edges, oxide in the noise and corners"
    g=G(name); w=g.pos(); n=g.noise(w,sc,8,.68); n2=g.noise(w,sc*5,5,.6); k=g.rng(n,.62-amt*.35,.72-amt*.3); k=g.math('MAXIMUM',k,g.math('MULTIPLY',g.rng(g.ao(.05),.8,.3),min(1,amt*1.5))); e=g.attr('e'); c=g.mix(g.mix(base,wear,g.math('MULTIPLY',e,.6)),g.mix(dirt_,g.scale(g.mix(dirt_,dirt_,0.),.35),n2),k)
    return g.out(c,g.mix((rough,)*3+(1,),(patr,)*3+(1,),k),g.bump(g.math('ADD',n2,g.math('MULTIPLY',k,.6)),.4,.004),g.math('SUBTRACT',1,g.math('MULTIPLY',k,.92)))
def iron(**k): return metal('iron',**k)
def brass(name='brass',amt=.4,**k): return metal(name,'#a9803a','#2f5f52',amt,.28,wear='#f0d490',**k)
def fabric(name,lo,hi,sc=8,weave=260,rough=.9,sheen=.5,stain=.5,bump=.35,crease=0,shade=None):
    g=G(name); w=g.pos(); n=g.noise(w,sc,8,.65); s=g.noise(w,1.6,5,.6,.6); f=g.noise(w,weave,2,.5); c=g.mix(lo,hi,g.rng(n,.36,.66)); c=g.mix(c,g.scale(c,.45),g.math('MULTIPLY',g.rng(s,.48,.68),stain)); c=g.scale(c,g.rng(f,.3,.7,.7,1.25)); h=g.math('MULTIPLY',f,.25)
    if crease: h=g.math('ADD',h,g.math('MULTIPLY',g.rng(g.vor(g.pos(),crease,'DISTANCE_TO_EDGE'),.0,.05),.6))
    c=g.mix(c,(.004,.012,.013,1),g.math('MULTIPLY',g.rng(g.ao(.16),.9,.3),.7)); return g.out(c,rough,g.bump(h,bump,.004),Sheen_Weight=sheen,Sheen_Roughness=.4)
def oilcloth(name,lo='#0c2224',hi='#1d4042',rough=.32):
    g=G(name); w=g.pos(); n=g.noise(w,5,8,.65); cr=g.rng(g.vor(g.map(w,(1,1,1)),3.2,'DISTANCE_TO_EDGE'),0,.006); fine=g.noise(w,90,3,.6); wv=g.noise(w,2.1,4,.5,1.2); c=g.mix(lo,hi,g.rng(n,.35,.68)); return g.out(c,g.rng(n,.35,.65,rough,rough+.28),g.bump(fine,.12,.002,g.bump(g.math('ADD',wv,g.math('MULTIPLY',cr,.012)),.35,.04)))
def paper(name,lo='#6b5a3c',hi='#b6a47c',rough=.85,sc=4):
    g=G(name); w=g.pos(); n=g.noise(w,sc,9,.68); s=g.noise(w,sc*.4,5,.6,1); c=g.mix(lo,hi,g.rng(n,.33,.66)); c=g.mix(c,g.scale(c,.4),g.rng(s,.5,.72)); return g.out(c,rough,g.bump(n,.25,.01))
def stone(name,lo='#1a2628',hi='#4d5a58',sc=2.2,wet=.5,moss='#22382e',mk=.5,vc=False):
    g=G(name); w=g.pos(); n=g.noise(w,sc,10,.68); n2=g.noise(w,sc*9,6,.65); n3=g.noise(w,sc*.45,4,.6); c=g.mix(lo,hi,g.rng(n,.34,.68)); c=g.scale(c,g.rng(n2,.3,.7,.65,1.3)); c=g.mix(c,moss,g.math('MULTIPLY',g.rng(n3,.5,.66),mk)); c=g.scale(c,g.rng(g.attr('r'),0,1,.72,1.28)); c=g.mix(c,'#8b978c',g.math('MULTIPLY',g.math('MULTIPLY',g.attr('e'),g.rng(n2,.4,.6)),.45)); c=g.mix(c,(.005,.014,.016,1),g.math('MULTIPLY',g.rng(g.ao(.25),.95,.35),.85))
    return g.out(c,g.rng(n3,.35,.65,.75-.2*wet,.75-.58*wet),g.bump(g.math('ADD',n,g.math('MULTIPLY',n2,.45)),.7,.03))
def plain(name,col,rough=.5,metal_=0,var=.25,sc=20,**k):
    g=G(name); w=g.pos(); n=g.noise(w,sc,6,.65); c=g.mix(g.mix(col,(0,0,0,1),.55),col,g.rng(n,.35,.65)); c=g.scale(c,g.rng(g.attr('r'),0,1,1-var,1+var)); return g.out(c,rough,g.bump(n,.25,.005),metal_,**k)
def rmap(name,cols,rough=.6,sc=30,emit=0):
    "per-part colour picked from a list by the r attribute: books, letters, bottles"
    g=G(name); r=g.N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; e=r.color_ramp.elements; n=len(cols); e[0].color=rgb(cols[0]); e[0].position=0; e[1].color=rgb(cols[1]); e[1].position=1/n
    for i in range(2,n): q=e.new(i/n); q.color=rgb(cols[i])
    g.L.new(g.attr('r'),r.inputs[0]); w=g.pos(); q=g.noise(w,sc,7,.66); c=g.scale(r.outputs[0],g.rng(q,.3,.7,.45,1.2)); c=g.mix(c,'#b8a684',g.math('MULTIPLY',g.math('MULTIPLY',g.attr('e'),g.rng(g.noise(w,sc*2,4,.6),.45,.6)),.4)); c=g.mix(c,(.004,.010,.011,1),g.math('MULTIPLY',g.rng(g.ao(.08),.9,.3),.8)); return g.out(c,rough,g.bump(q,.3,.004))
def pane(name,tint='#9fc8c0',refl=.12,rough=.04,dirt_=.25,emit=None,es=0):
    "thin glass: clear with a fresnel sheen and grime, lets lamp light straight through"
    g=G(name); tr=g.N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=rgb(tint); gl=g.N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=rough; gl.inputs[0].default_value=(1,1,1,1); lw=g.N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; f=g.math('ADD',g.math('MULTIPLY',lw.outputs['Fresnel'],.8),refl*.3); x=g.N.new('ShaderNodeMixShader'); g.set(x.inputs[0],f); g.L.new(tr.outputs[0],x.inputs[1]); g.L.new(gl.outputs[0],x.inputs[2]); w=g.pos(); n=g.noise(w,7,8,.7); d=g.N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=rgb('#46605a'); y=g.N.new('ShaderNodeMixShader'); g.set(y.inputs[0],g.math('MULTIPLY',g.rng(n,.45,.75),dirt_)); g.L.new(x.outputs[0],y.inputs[1]); g.L.new(d.outputs[0],y.inputs[2]); g.L.new(g.bump(g.noise(w,9,2,.5),.12,.02),gl.inputs['Normal']); g.L.new(y.outputs[0],g.N.get('Material Output').inputs[0]); return g.m
def water(name='water',col='#03141a',rip=.35,sc=2.4,rough=.03,stretch=(1,1.0,1),clear=0,dist=.05,tint='#4fa39a'):
    g=G(name); w=g.map(g.pos(),stretch); n=g.math('ADD',g.noise(w,sc,5,.55,.7),g.math('MULTIPLY',g.noise(w,sc*4.5,4,.6,.4),.25)); b=g.bump(n,rip,dist)
    if not clear: return g.out(col,rough,b,Specular_IOR_Level=.8)
    tr=g.N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=tuple(lerp(1,q,1-clear) for q in rgb(tint)[:3])+(1,); gl=g.N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=rough; g.L.new(b,gl.inputs['Normal']); fr=g.N.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.33; g.L.new(b,fr.inputs['Normal']); x=g.N.new('ShaderNodeMixShader'); g.set(x.inputs[0],g.math('ADD',g.math('MULTIPLY',fr.outputs[0],1.),.03)); g.L.new(tr.outputs[0],x.inputs[1]); g.L.new(gl.outputs[0],x.inputs[2]); g.L.new(x.outputs[0],g.N.get('Material Output').inputs[0]); return g.m
# ---------------- geometry ----------------
def _axis(L,b,step):
    n=max(1,int(round((L-4*b)/step))) if L>5*b else 1; b=min(b,L*.24); mid=np.linspace(-L/2+2*b,L/2-2*b,n+1); return np.r_[-L/2,-L/2+.45*b,-L/2+b,mid,L/2-b,L/2-.45*b,L/2]
def blocks(spec,m=None,bevel=.008,wear=.002,step=.12,seed=0,link=True,name='blocks',skip=()):
    """many worn, bevelled blocks as one mesh. spec: (centre, size, rot3 or None, r or None). Attributes: e edge wear, r per-block random, gc grain coordinates along the longest side"""
    R=np.random.default_rng(seed); VV=[];FF=[];E=[];RR=[];GC=[];k=0
    for sp in spec:
        c,s=np.asarray(sp[0],float),np.asarray(sp[1],float); rot=sp[2] if len(sp)>2 else None; rr=sp[3] if len(sp)>3 and sp[3] is not None else R.random(); off=R.uniform(-50,50,3); b=min(bevel,s.min()*.3); ax=[_axis(s[i],b,step) for i in range(3)]; order=np.argsort(-s); M=np.array(Euler(rot).to_matrix()) if rot is not None and not isinstance(rot,np.ndarray) else rot
        for a in range(3):
            for sg in (-1,1):
                if (a,sg) in skip: continue
                i,j=[q for q in range(3) if q!=a]; U,Q=np.meshgrid(ax[i],ax[j]); P=np.zeros(U.shape+(3,)); P[...,i]=U; P[...,j]=Q; P[...,a]=sg*s[a]/2; h=s/2-b; cl=np.clip(P,-h,h); d=P-cl; l=np.linalg.norm(d,axis=-1,keepdims=True); P=cl+d/np.maximum(l,1e-9)*b*(l>1e-9); ed=np.minimum(s[i]/2-abs(U),s[j]/2-abs(Q)); e=np.exp(-ed/(b*1.6))
                if wear:
                    nz=fbm(U*7+off[0]+a*9,Q*7+off[1]+sg*5,3,s=3); P[...,a]+=sg*nz*wear; ch=np.maximum(0,fbm(U*11+off[2],Q*11+off[0]+a*3,3,s=9)-.1)*e*wear*5; P-=P/np.maximum(np.linalg.norm(P,axis=-1,keepdims=True),1e-6)*ch[...,None]
                G_=P[...,order]+off; q=P@M.T if M is not None else P; r_,c_=U.shape; f=quads(r_,c_); 
                flip=(sg>0)==(a==1); f=f[:,::-1] if flip else f; VV.append((q+c).reshape(-1,3)); FF.append(f+k); E.append(e.ravel()); RR.append(np.full(e.size,rr)); GC.append(G_.reshape(-1,3)); k+=e.size
    o=mesh(name,np.vstack(VV),np.vstack(FF),m,attrs={'e':('FLOAT',np.concatenate(E)),'r':('FLOAT',np.concatenate(RR))},link=link); at=o.data.attributes.new('gc','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.vstack(GC).astype(np.float32).ravel()); return o
def lathe(prof,m=None,seg=40,p=(0,0,0),link=True,wob=0,seed=0,r=.5,fine=1):
    "turned object: prof is [(radius,z)] bottom to top"
    pr=np.array(prof,float); 
    if fine>1: t=np.arange(len(pr)); T=np.linspace(0,len(pr)-1,(len(pr)-1)*fine+1); pr=np.stack([np.interp(T,t,pr[:,i]) for i in (0,1)],1)
    th=np.arange(seg)/seg*2*np.pi; rr=pr[:,0:1]*(1+wob*fbm(np.cos(th)[None]*2+seed,np.sin(th)[None]*2+pr[:,1:2]*3,3,s=seed)) if wob else np.repeat(pr[:,0:1],seg,1); v=np.stack([rr*np.cos(th),rr*np.sin(th),np.repeat(pr[:,1:2],seg,1)],-1).reshape(-1,3); o=mesh('lathe',v,quads(len(pr),seg,True),m,link=link,attrs={'r':('FLOAT',np.full(len(v),r)),'e':('FLOAT',np.zeros(len(v)))}); o.location=p; return o
def smoothp(p,n=6):
    "round a lathe profile with Catmull-Rom"
    p=np.array(p,float); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); t=np.linspace(0,1,n,endpoint=False)[:,None]; o=[.5*((2*q[i])+(-q[i-1]+q[i+1])*t+(2*q[i-1]-5*q[i]+4*q[i+1]-q[i+2])*t**2+(-q[i-1]+3*q[i]-3*q[i+1]+q[i+2])*t**3) for i in range(1,len(q)-2)]; o=np.vstack(o+[p[-1:]]); o[:,0]=np.maximum(o[:,0],0); return o
def pip(pts,r,m,seg=10,closed=False,sq=0): "smooth pipe through points"; p=np.array(pts,float); p=cr(p,closed); return tubes([(p,r if np.isscalar(r) else np.interp(np.linspace(0,1,len(p)),np.linspace(0,1,len(r)),r))],m,seg,sq=sq)
def cr(p,closed=False,n=8):
    p=np.array(p,float)
    if len(p)<3: return p
    q=np.vstack([p[-1],p,p[0],p[1]]) if closed else np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); t=np.linspace(0,1,n,endpoint=False)[:,None]; o=[.5*((2*q[i])+(-q[i-1]+q[i+1])*t+(2*q[i-1]-5*q[i]+4*q[i+1]-q[i+2])*t**2+(-q[i-1]+3*q[i]-3*q[i+1]+q[i+2])*t**3) for i in range(1,len(q)-2)]; return np.vstack(o+[p[:1] if closed else p[-1:]])
def rope(pts,r,m,twist=None,closed=False):
    "three-strand laid rope"
    p=cr(pts,closed,10); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; n=max(12,int(d[-1]/(r*.55))); t=np.linspace(0,d[-1],n); p=np.stack([np.interp(t,d,p[:,i]) for i in range(3)],1); T=np.gradient(p,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; up=np.where(abs(T[:,2:3])<.9,[[0,0,1.]],[[0,1.,0]]); A=np.cross(T,up); A/=np.linalg.norm(A,axis=1)[:,None]; B=np.cross(T,A); ph=t/(r*(twist or 1.25)); return tubes([(p+A*(np.cos(ph+k*2.094)*r*.5)[:,None]+B*(np.sin(ph+k*2.094)*r*.5)[:,None],r*.56) for k in range(3)],m,7)
def chain(p0,p1,m,L=.05,w=.0065,sag=0):
    p0,p1=np.array(p0,float),np.array(p1,float); D=np.linalg.norm(p1-p0); n=max(2,int(D/(L*.72))); P=[]
    for i in range(n):
        t=(i+.5)/n; c=p0+(p1-p0)*t+np.array([0,0,-sag*4*t*(1-t)]); d=nr((p1-p0)/D+np.array([0,0,-sag*4*(1-2*t)/max(D,1e-6)])); s=nr(np.cross(d,[0.3,.9,.1])) ; s2=np.cross(d,s); a=s if i%2 else s2; th=np.linspace(0,2*np.pi,17); P.append((c+np.outer(np.cos(th),d)*L*.5+np.outer(np.sin(th),a)*L*.30,w))
    return tubes(P,m,7)
class grp:
    "with grp(loc,rot,scale): everything built inside is moved as one"
    def __init__(s,loc=(0,0,0),rot=(0,0,0),sc=1,F=None): s.M=Matrix.Translation(Vector(loc))@Euler(rot).to_matrix().to_4x4()@Matrix.Scale(sc,4); s.F=F
    def __enter__(s): bpy.context.view_layer.update(); s.b=set(bpy.data.objects); s.n=len(s.F.lights) if s.F else 0; return s
    def __exit__(s,*a):
        bpy.context.view_layer.update()
        for o in bpy.data.objects:
            if o not in s.b: o.matrix_world=s.M@o.matrix_world
        if s.F:
            for l in s.F.lights[s.n:]: l[0]=list(s.M@Vector(l[0]))
        bpy.context.view_layer.update()
# ---------------- props ----------------
class M_: pass
def mats():
    "shared materials, made on demand"
    m=M_(); m.oak=wood('oak'); m.dark=wood('dark','#0d0f0e','#2f2a22','#6d6048',.6); m.grey=wood('grey','#1a2020','#56584e','#98988a',.7,salt=.35); m.iron=iron(); m.black=metal('blackiron','#20262a','#3a2216',.35,.42); m.brass=brass(); m.brassc=brass('brassc',.12); m.rope=fabric('rope','#3a2e1c','#9c8557',30,150,.9,.3,.6); m.wax=plain('wax','#d8c7a0',.45,Subsurface_Weight=.4,Subsurface_Scale=.02); m.glass=pane('glass','#e8f2ea',.1,.05,.12); m.pap=paper('pap'); m.lead=metal('lead','#59646a','#38423f',.5,.5); m.flame=emis('#ffb45a',38); m.copper=metal('copper','#9a4f2c','#2f6f60',.5,.32,wear='#e89a68'); return m
def flame(p,m,s=1): return lathe(smoothp([(0,0),(.006*s,.006*s),(.009*s,.018*s),(.005*s,.038*s),(0,.056*s)]),m.flame,14,p)
def candle(p,m,h=.12,r=.022,F=None,e=2.,seed=0,air=1.):
    R=random.Random(seed); lathe([(r*1.25,0),(r*1.1,.01),(r,.02),(r*.97,h*.6),(r*1.04,h*.92),(r*.96,h),(r*.7,h-.006),(0,h-.010)],m.wax,22,p,wob=.10,seed=seed,fine=3)
    for i in range(4): a=R.uniform(0,6.28); q=np.array(p)+[math.cos(a)*r*.98,math.sin(a)*r*.98,h]; tubes([(np.array([q,q-[0,0,h*R.uniform(.2,.6)]]).repeat(1,0),np.array([.004,.005]))],m.wax,8)
    f=np.array(p)+[0,0,h+.004]; flame(f,m,.9)
    if F: F.light(f+[0,0,.03],e,'#ffa24a',.012,air)
def lantern(m,F=None,e=30,air=1.,hang=.25,s=1.):
    "ship's lantern, origin at the middle of its base, about 0.42 tall"
    lathe(smoothp([(0,0),(.095,0),(.105,.012),(.105,.030),(.088,.042),(.080,.055),(.030,.060),(.026,.085),(.012,.092),(0,.092)],4),m.brass,36); lathe([(.070,.055),(.082,.09),(.086,.15),(.080,.21),(.066,.25)],m.glass,32,fine=3)
    lathe(smoothp([(.068,.246),(.092,.250),(.096,.262),(.078,.285),(.050,.305),(.042,.318),(.052,.330),(.040,.348),(.018,.356),(.0,.358)],4),m.brass,36); P=[]
    for i in range(6): a=i/6*6.283; P.append((np.array([[math.cos(a)*q,math.sin(a)*q,z] for q,z in ((.094,.03),(.098,.09),(.100,.15),(.096,.21),(.088,.258))]),.0042))
    for z,q in ((.105,.099),(.195,.098)): th=np.linspace(0,6.283,41); P.append((np.stack([np.cos(th)*q,np.sin(th)*q,th*0+z],1),.0036))
    tubes(P,m.brass,8); th=np.linspace(-.35,math.pi+.35,22); tubes([(np.stack([np.cos(th)*.088,th*0,.30+np.sin(th)*hang*.62],1),.0045)],m.black,8); flame((0,0,.093),m,2.0)
    if F: F.light((0,0,.15),e,'#ffa64e',.022,air)
def hook(m,mt=None,L=.16,r=.008): # origin at eye, hanging down -z, opening to +x
    t=np.linspace(0,1,20); a=np.linspace(math.pi*.98,math.pi*2.32,26); R=L*.27; P=np.vstack([[[0,0,-L*.0],[0,0,-L*.4]],[[R+math.cos(q)*R-0,0,-L*.62+math.sin(q)*R] for q in a]]); P[:,0]-=np.linspace(0,1,len(P))*0; tubes([(P,np.r_[np.full(len(P)-6,r),np.linspace(r,r*.25,6)])],mt or m.iron,10); th=np.linspace(0,6.283,25); tubes([(np.stack([np.cos(th)*L*.09,th*0,L*.09+np.sin(th)*L*.09],1),r*.8)],mt or m.iron,8)
def bottle(m,mt,h=.2,r=.045,cork=True,seed=0,letter=False,neck=.32):
    lathe(smoothp([(0,.004),(r*.9,.002),(r,.012),(r,h*(1-neck)*.86),(r*.82,h*(1-neck)*1.02),(r*.36,h*(1-neck*.62)),(r*.32,h*.96),(r*.42,h*.965),(r*.42,h),(r*.26,h)],3),mt,28,r=random.Random(seed).random())
    if cork: lathe([(r*.27,h*.95),(r*.29,h*1.06),(0,h*1.062)],m.pap,14)
    if letter: lathe([(r*.34,h*.06),(r*.36,h*.6),(r*.1,h*.61),(0,h*.6)],m.pap,14,(r*.12,0,0))
def rivets(ps,n,m,r=.010):
    "domed nail heads facing direction n"
    n=nr(n); a=nr(np.cross(n,[.3,.2,.93])); b=np.cross(n,a); th=np.arange(10)/10*6.283; VV=[];FF=[];k=0
    for p in ps:
        for q,h in ((1,0),(.86,.42),(.5,.68),(.05,.78)): VV.append(np.asarray(p)+(np.outer(np.cos(th),a)+np.outer(np.sin(th),b))*r*q+n*r*h)
        FF.append(quads(4,10,True)+k); k+=40
    return mesh('riv',np.vstack(VV),np.vstack(FF),m)
def barnacles(ps,n,m,r=.02,seed=0):
    R=np.random.default_rng(seed); VV=[];FF=[];k=0; n=nr(n); a=nr(np.cross(n,[.3,.2,.93])); b=np.cross(n,a); th=np.arange(9)/9*6.283
    for p in ps:
        s=r*R.uniform(.35,1.2); j=1+R.uniform(-.18,.18,9)
        for q,h in ((1,-.1),(.8,.45),(.52,.75),(.40,.72),(.30,.3)): VV.append(np.asarray(p)+(np.outer(np.cos(th)*j,a)+np.outer(np.sin(th)*j,b))*s*q+n*s*h)
        FF.append(quads(5,9,True)+k); k+=45
    return mesh('barn',np.vstack(VV),np.vstack(FF),m)
def kelp(p,L,m,seed=0,w=.03,n=5,d=(0,0,-1)):
    "hanging weed"
    R=np.random.default_rng(seed); vs=[];fs=[];ts=[];k=0; d=nr(d); sd=np.array([1,0,0.])
    for i in range(n):
        t=np.linspace(0,1,14); l=L*R.uniform(.5,1); ph=R.uniform(0,6); q=np.asarray(p)+sd*R.uniform(-.5,.5)*w*n*.5+np.outer(t*l,d)+np.outer(np.sin(t*7+ph)*w*.35*t,sd)+np.outer(np.cos(t*5+ph)*w*.5*t,[0,1,0]); ww=w*.4*(1-t**3)*(1+.3*np.sin(t*20+ph)); v=np.stack([q-np.outer(ww,sd),q+np.outer(ww,sd*.9+np.array([0,.4,0]))],1).reshape(-1,3); vs.append(v); ts.append(np.repeat(t,2)); fs.append(quads(14,2)+k); k+=28
    return mesh('kelp',np.vstack(vs),np.vstack(fs),m,attrs={'t':('FLOAT',np.concatenate(ts))})
def sheet(fn,nu,nv,m,thick=0,name='sheet',attrs=None):
    "surface from fn(u,v)->x,y,z arrays, u and v in 0..1"
    u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv)); x,y,z=fn(u,v); o=mesh(name,np.stack(np.broadcast_arrays(x,y,z),-1).reshape(-1,3),quads(nv,nu),m)
    if thick: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick
    return o
# ---------------- recessed surfaces ----------------
def rrect(X,Y,cx,cy,w,h,r=.01): "signed distance to a rounded rectangle, negative inside"; dx=abs(X-cx)-w/2+r; dy=abs(Y-cy)-h/2+r; return np.hypot(np.maximum(dx,0),np.maximum(dy,0))+np.minimum(np.maximum(dx,dy),0)-r
def arch(X,Y,cx,cy,w,h):
    "round-headed niche, Y up"; r=w/2; top=cy+h/2-r; d1=np.maximum(abs(X-cx)-r,np.maximum(Y-top,cy-h/2-Y)); d2=np.hypot(X-cx,Y-top)-r; return np.where(Y>top,d2,np.maximum(abs(X-cx)-r,cy-h/2-Y))
def carved(F,box,sdf,m0,m1,depth=.06,lip=.006,lipw=.010,wall=.010,step=1.6,floor=None,face=None):
    "a flat face covering the screen box, with every place where sdf<0 sunk by depth and edged with a rolled lip. sdf works in metres on the plane"
    u0,v0,u1,v1=box; nu=int((u1-u0)*F.W/step); nv=int((v1-v0)*F.H/step); U,Q=np.meshgrid(np.linspace(u0,u1,nu),np.linspace(v0,v1,nv)); X=(U-.5)*F.Wm; Y=(.5-Q)*F.Hm; d=sdf(X,Y).astype(np.float32); k=ss(0,-wall,d); H=-depth*k+lip*np.exp(-((d-lipw*.8)/lipw)**2)*(1-k)
    if floor is not None: H=H+floor(X,Y,d)*k
    if face is not None: H=H+face(X,Y,d)*(1-k)
    P=F.c0+F.r*X[...,None]+F.u*Y[...,None]-F.f*H[...,None]; q=quads(nv,nu)[:,::-1]; o=mesh('carved',P.reshape(-1,3),q,m0,attrs={'e':('FLOAT',(np.exp(-((d-lipw*.8)/lipw)**2)*.6*(1-k)).ravel()),'r':('FLOAT',np.full(U.size,.5)),'d':('FLOAT',d.ravel())}); at=o.data.attributes.new('gc','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.stack([X,Y,X*0],-1).astype(np.float32).ravel()); o.data.materials.append(m1); kf=(k.ravel()[q[:,0]]>.93).astype(np.int32); o.data.polygons.foreach_set('material_index',kf); return o
# ---------------- render ----------------
def shoot2(F,name,scale,samples,bounces=5):
    sc=bpy.context.scene; r=sc.render; r.resolution_x=int(F.W*scale); r.resolution_y=int(F.H*scale); r.resolution_percentage=100; r.film_transparent=True; sc.view_settings.view_transform='Raw'
    try: sc.view_settings.look='None'
    except Exception: pass
    s=r.image_settings; s.file_format='OPEN_EXR'; s.color_mode='RGBA'; s.color_depth='32'; c=sc.cycles; c.samples=samples; c.max_bounces=bounces; c.diffuse_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=14; c.sample_clamp_indirect=4; c.sample_clamp_direct=0; c.use_denoising=True; c.adaptive_threshold=.04; c.use_adaptive_sampling=True
    try: c.use_light_tree=True
    except Exception: pass
    m=bpy.data.materials.new('aux'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); g=N.new('ShaderNodeNewGeometry'); a=N.new('ShaderNodeVectorMath'); a.inputs[1].default_value=(500,500,500); L.new(g.outputs['Position'],a.inputs[0]); e=N.new('ShaderNodeEmission'); L.new(a.outputs[0],e.inputs[0]); L.new(e.outputs[0],N.new('ShaderNodeOutputMaterial').inputs[0])
    t=time.time(); lk=open('/tmp/render.lock','w'); fcntl.flock(lk,fcntl.LOCK_EX); t1=time.time(); r.filepath=f'{PO}/{name}_b.exr'; bpy.ops.render.render(write_still=True); t2=time.time(); bpy.context.view_layer.material_override=m; c.samples=4; c.use_denoising=False; c.use_adaptive_sampling=False; c.max_bounces=0; r.filepath=f'{PO}/{name}_x.exr'; bpy.ops.render.render(write_still=True); bpy.context.view_layer.material_override=None; fcntl.flock(lk,fcntl.LOCK_UN); print(f'{name} waited {t1-t:.0f}s render {t2-t1:.0f}+{time.time()-t2:.0f}s',flush=True)
    for q in 'bx': np.save(f'{PO}/{name}_{q}.npy',exr(f'{PO}/{name}_{q}.exr')); os.remove(f'{PO}/{name}_{q}.exr')
    json.dump(dict(marks=F.marks,lights=F.lights,beams=F.beams),open(f'{PO}/{name}.json','w'))
class PC:
    def __init__(s,F,name,sky=None):
        s.F=F; s.name=name; b=np.nan_to_num(np.load(f'{PO}/{name}_b.npy')); x=np.load(f'{PO}/{name}_x.npy'); s.j=json.load(open(f'{PO}/{name}.json')); s.h,s.w=b.shape[:2]; s.a=np.clip(b[...,3],0,1); s.c=np.clip(b[...,:3],0,40); al=np.maximum(x[...,3:4],1e-4); s.p=x[...,:3]/al-500; s.U,s.Q=np.meshgrid((np.arange(s.w)+.5)/s.w,(np.arange(s.h)+.5)/s.h); s.U=s.U.astype(np.float32); s.Q=s.Q.astype(np.float32)
        s.d=(F.f[None,None]+F.r[None,None]*((s.U-.5)*F.W/F.H/F.F)[...,None]+F.u[None,None]*((.5+F.sh-s.Q)/F.F)[...,None]).astype(np.float32); s.z=np.where(x[...,3]>.02,(s.p-F.o)@F.f,900).astype(np.float32); s.R=np.linalg.norm(s.d,axis=-1)
        if sky is not None: dd=s.d/s.R[...,None]; s.c+=sky(dd[...,0],dd[...,1],np.maximum(dd[...,2],.0015),s)*(1-s.a[...,None])
    def _q(s,a,q=4): return cv2.resize(a.astype(np.float32),(max(8,s.w//q),max(8,s.h//q)),interpolation=cv2.INTER_AREA)
    def _up(s,a): return cv2.resize(a.astype(np.float32),(s.w,s.h),interpolation=cv2.INTER_CUBIC)
    def fog(s,dens,col,p=1.): f=(1-np.exp(-(s.z*dens)**p))[...,None]; s.c=s.c*(1-f)+C(col)*f; return s
    def air(s,k=.004,minh=.05):
        "closed-form light scattered towards us by the damp air around every lamp, stopped by whatever stands in front"
        d=s._q(s.d/s.R[...,None]); z=s._q(np.minimum(s.z,13)*s.R); acc=np.zeros(d.shape,np.float32)
        for p,c,e in s.j['lights']:
            v=np.array(p)-s.F.o; b=d@v; h=np.sqrt(np.maximum((v@v)-b*b,minh**2)); acc+=((np.arctan((z-b)/h)+np.arctan(b/h))/h*e*k)[...,None]*np.array(c)
        s.c+=np.maximum(s._up(acc),0); return s
    def beams(s,k=1.,n=56,fall=.12,seed=3,far=30,ns=1.1):
        z=s._q(np.minimum(s.z,far)); d=s._q(s.d); acc=np.zeros(d.shape,np.float32); j=np.random.default_rng(1).random(z.shape).astype(np.float32)
        for c,a,b,D,col,nx,ny,bar in s.j['beams']:
            I=np.linalg.inv(np.stack([a,b,D],1)); o=I@(s.F.o-np.array(c)); dd=d@I.T; g=np.zeros(z.shape,np.float32)
            for i in range(n):
                t=(i+j)/n*z; A=o[0]+dd[...,0]*t; B=o[1]+dd[...,1]*t; l=o[2]+dd[...,2]*t; e=.04+.02*np.maximum(l,0); q=ss(1+e,1-e,abs(A))*ss(1+e,1-e,abs(B))*(l>0)*np.exp(-np.maximum(l,0)*fall)
                if nx>1: q=q*ss(bar-e*nx*.5,bar+e*nx*.5,abs(((A+1)/2*nx)%1-0)*1.*(((A+1)/2*nx)%1<.5)+(1-((A+1)/2*nx)%1)*(((A+1)/2*nx)%1>=.5))
                if ny>1: q=q*ss(bar-e*ny*.5,bar+e*ny*.5,np.minimum(((B+1)/2*ny)%1,1-((B+1)/2*ny)%1))
                g+=q*z/n
            P=s.F.o+d*(z*.6)[...,None]; nz=np.clip(.7+.7*fbm(P[...,0]*ns+P[...,1]*ns*.5,P[...,2]*ns+P[...,1]*ns*.4,4,s=seed),.2,1.6); acc+=(cv2.GaussianBlur(g,(0,0),1.2)*nz)[...,None]*np.array(col)
        s.c+=np.maximum(s._up(acc),0)*k; return s
    def mist(s,col,k,z0,z1,lo,hi,sc=.8,seed=4): "drifting mist between heights lo..hi and depths z0..z1"; n=np.clip(.5+1.1*fbm(s.U*5*sc*s.F.W/s.F.H,s.Q*11*sc,5,s=seed),0,1.2); m=(ss(z0,z1,s.z)*ss(hi,lo,s.p[...,2])*n*k)[...,None]; m=np.where(s.a[...,None]>.5,m,0); s.c=s.c*(1-m)+C(col)*m; return s
    bloom=Comp.bloom
    def motes(s,n,col,size=(.5,2),area=(0,1,0,1),glow=1.,seed=1,k=.6): return Comp.motes(s,n,col,size,area,glow,seed,None,k)
    def calm(s,box,k=.4,dark=1.,soft=.12,blur=.012):
        "quiet the reading area: softer texture and lower light inside box (u0,v0,u1,v1)"
        u0,v0,u1,v1=box; m=(ss(u0-soft,u0+soft,s.U)*ss(u1+soft,u1-soft,s.U)*ss(v0-soft*.6,v0+soft*.6,s.Q)*ss(v1+soft*.6,v1-soft*.6,s.Q))[...,None]; q=cv2.GaussianBlur(s.c,(0,0),s.h*blur); s.c=(s.c*(1-m*k)+q*m*k)*(1-m*(1-dark)); return s
    def finish(s,out=None,expo=1.,contrast=1.12,sat=1.04,shadow='#0b2f33',shk=.12,high='#ffeed2',vig=.35,paint=.28,pr=1.7,grain=1.4,gamma=1.):
        c=np.maximum(s.c,0)*expo; c=c*(c*2.51+.03)/(c*(c*2.43+.59)+.14); c=np.clip(c,0,1)**(1/2.2); c=np.clip(.42+(c-.42)*contrast,0,1)**gamma; l=(c@np.array([.3,.59,.11]))[...,None]; c=np.clip(l+(c-l)*sat,0,1); hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]); sh=hx(shadow); c=c+sh*shk/.16*(1-l)**4*.9*(1-c); c=c*lerp(1,hx(high),ss(.45,1,l)*.6)
        r=np.sqrt(((s.U-.5)*1.05)**2+((s.Q-.5)*.95)**2); v=(1-vig*ss(.34,.78,r))[...,None]; c=c*(v+(1-v)*sh*.4); u=(np.clip(c,0,1)*255).astype(np.uint8); f=max(s.w,s.h)/1600; k=kuwahara(u,max(1,round(pr*f))) if paint else u; d=u*(1-paint)+k*paint; b=cv2.GaussianBlur(d.astype(np.float32),(0,0),1.1*f+.3); d=d+(d-b)*.55; d+=np.random.default_rng(1).normal(0,grain,(s.h,s.w,1)); u=np.clip(d,0,255).astype(np.uint8); im=Image.fromarray(u); im.save(f'{PO}/{s.name}.png')
        g=cv2.cvtColor(u,cv2.COLOR_RGB2GRAY)/255.; q=g[int(s.h*.15):int(s.h*.85)]; print(s.name,'middle: mean %.2f p95 %.2f p99 %.2f'%(q.mean(),np.percentile(q,95),np.percentile(q,99)))
        if out: im.resize((s.F.W,s.F.H),Image.LANCZOS).save(out,quality=86,method=6)
        return im
def base(amb=.25,col=(.03,.075,.095,1)): reset(); w=bpy.context.scene.world.node_tree.nodes['Background']; w.inputs[0].default_value=col; w.inputs[1].default_value=amb
def go(name,build,comp,frame,variants='pw'):
    """python3 s.py [scale] [samples] [variant] [save]; NOBPY=1 does only the composite; 'layout' only writes marks"""
    a=sys.argv[1:]; sc=float(a[0]) if a else .32; n=int(a[1]) if len(a)>1 else 24; vs=[x for x in a[2:] if x in ('p','w')] or list(variants)
    for v in vs:
        F=frame(v); k=f'{name}_{v}'
        if NB: comp(F,k,f"{PA}/{name}{'_w' if v=='w' else ''}.webp" if 'save' in a or sc>=.6 else None)
        else:
            t=time.time(); base(); F.camera(); build(F,v); print('build %.0f'%(time.time()-t),len(bpy.data.objects),flush=True)
            if 'layout' in a: json.dump(dict(marks=F.marks,lights=F.lights,beams=F.beams),open(f'{PO}/{k}.json','w'))
            else: shoot2(F,k,sc,n)
