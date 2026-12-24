from lib import *
import lib; lib.tears=lambda *a,**k:(lambda U,W:U>-1)   # her clothes are mended, not torn
def skinM():
    m=M('skin','#ffffff','#ffffff',None,0,.64,0,8,.6,wet=.04,sss=.06,edge=.25,grime=.8); nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']
    a=N.new('ShaderNodeVertexColor'); a.layer_name='c'; old=p.inputs['Base Color'].links[0].from_socket; n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=9; n.inputs['Detail'].default_value=7
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[0].color=(.62,.56,.52,1); r.color_ramp.elements[1].position=.62; r.color_ramp.elements[1].color=(1.08,1.05,1,1); tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],n.inputs[0]); L.new(n.outputs[0],r.inputs[0])
    def mul(x,y): q=N.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type='MULTIPLY'; q.inputs[0].default_value=1; L.new(x,q.inputs[6]); L.new(y,q.inputs[7]); return q.outputs[2]
    L.new(mul(mul(a.outputs[0],r.outputs[0]),old),p.inputs['Base Color']); return m
def face(look=(.32,-1,.02)):
    z=np.load('/tmp/dot/face.npz'); o=mesh(z['v'],z['f'],None,name='face'); me=o.data; at=me.color_attributes.new('c','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[z['c'],np.ones(len(z['c']))].astype(np.float32).ravel()); o.data.materials.append(skinM())
    s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=2
    wh=M('eyeb','#c4b59e','#9c8c7c',None,0,.6,0,5,.03,wet=0,edge=0,grime=.35); ir=M('iris','#6b3f1c','#3a1f0e',None,0,.6,0,14,0,wet=0,edge=0,grime=0); pu=M('pup','#050506','#020203',None,0,.6,0,9,0,wet=0,edge=0,grime=0); cl=glow('#ffd9a0',3.2)
    for k in (-1,1):
        c=V((k*.32,-.63,.1)); R=.19; ball(c,R,wh); d=V(look).normalized(); q=d.to_track_quat('Z','Y').to_matrix().to_4x4()
        for r,h,mt in ((.112,.012,ir),(.058,.019,pu)):
            e=ball((0,0,0),1,mt,(r,r,.03),seg=32); a=math.sqrt(R*R-r*r); e.matrix_world=Matrix.Translation(c+d*(a+h-.003))@q
        up=V((0,0,1)); rt=d.cross(up).normalized(); ball(c+d*(R+.012)-rt*.034+up*.012,.019,cl,seg=12)
    return o
from mathutils import Matrix
def knit(pts,rad,m,flat=(1,.7),up=None,cols=11,row=.085,amp=.035,seed=0,sag=.05,cap=True):
    """fat knitted tube: every stitch is a modelled V"""
    P=np.array([tuple(p) for p in pts],float); R=np.array(rad if isinstance(rad,(list,tuple)) else [rad]*len(P),float); D0=cr(np.c_[P,R],400); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(D0[:,:3],axis=0),axis=1))]; nv=int(L[-1]/row*9); s=np.linspace(0,L[-1],nv); D=np.stack([np.interp(s,L,D0[:,i]) for i in range(4)],-1); C,R=D[:,:3],D[:,3]
    T,N,B=frames(C,up); 
    def fn(U,W):
        i=np.clip((W*(nv-1)).round().astype(int),0,nv-1); a=U*2*np.pi; t=np.abs(((U*cols)%1)*2-1); h=np.abs(np.sin(np.pi*(s[i]/row+.55*t)))**.7*np.sin(np.pi*np.clip(t*.94+.03,0,1))**.5
        r=R[i]*(1+.13*fbm(np.stack([np.cos(a)*1.2,np.sin(a)*1.2,s[i]*2.2+seed],-1),3,seed))+amp*(h-.6); 
        if cap: r=r*np.clip(np.minimum(s[i],L[-1]-s[i])/.12,0,1)**.4
        return C[i]+(np.cos(a)*r*flat[0])[...,None]*N[i]+(np.sin(a)*r*flat[1])[...,None]*B[i]
    return sheet(fn,cols*10,nv,m,True,None,.006)
def plait(pts,r,m,tie,seed=0):
    P=np.array([tuple(p) for p in pts],float); C=cr(P,150); T,N,B=frames(C,(1,0,0)); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; w=L/L[-1]; rs=np.random.RandomState(seed); taper=(1-.45*w)
    for q in range(3):
        a=L/(r*5.2)*2*np.pi+q*2.094; c=C+(np.sin(a)*r*.62*taper)[:,None]*N+(np.sin(2*a)*r*.42*taper)[:,None]*B
        t2,n2,b2=frames(c,(0,1,0))
        sweep(c,[float(x) for x in r*.40*taper],m,n=150,k=10)
        for j in range(17):
            b=rs.uniform(0,6.28); rr=r*(.43+.05*rs.rand())*taper; sweep(c+(np.cos(b)*rr)[:,None]*n2+(np.sin(b)*rr)[:,None]*b2,[float(x) for x in r*.075*taper],m,n=150,k=5)
    e,d=V(C[-1]),V(T[-1]); wrap(e,d,r*.42,r*.13,tie,4)
    for j in range(46):
        o=V(rs.normal(0,r*.2,3)); f=(d+V(rs.normal(0,.22,3))).normalized(); sweep([e+o*.6,e+o+f*.12,e+o*1.7+f*rs.uniform(.2,.34)],[r*.09,r*.09,.002],m,k=5,n=8)
def souwester(m,seam,drop):
    """crown of six gores, short turned up front brim, long back brim, rows of stitching"""
    cy=.1
    def base(a,Y):
        t=np.clip(Y/.42,0,1); u=np.clip((Y-.42)/.58,0,1); f=(1+np.cos(a))/2; b=(1-np.cos(a))/2
        th=t*np.pi/2; rx=.9*np.sin(th)**.82; ry=1.02*np.sin(th)**.82; z=.62+.98*np.cos(th)**.9
        k_=ss(.38,.80,b); n2=np.sin(a)**2; L=.17*f**1.5+.17*n2+.46*k_; dz=.24*f**2*u**1.1-.07*n2*u-1.22*k_*u**1.05
        rx=rx+L*u*.98; ry=ry+L*u; z=z-.10*b*t+dz+.025*fbm(np.stack([np.cos(a)*1.5,np.sin(a)*1.5,Y*2],-1),3,4)*(1+2.6*u)
        return rx,ry,z,t,u
    def fn(X_,Y):
        a=X_*2*np.pi; rx,ry,z,t,u=base(a,Y); g=np.abs(((a/(2*np.pi)*6+.5)%1)-.5)*2; puff=.042*(1-(1-g)**3)*np.sin(np.clip(t,0,1)*np.pi)**.6*(u<=0)
        seamr=.0; st=-.012*np.exp(-(((u*6)%1-.5)/.16)**2)*(u>.05)*(u<.95); wr=.022*fbm(np.stack([np.sin(a)*2.4,np.cos(a)*2.4,Y*5],-1),4,8)
        k=1+(puff+wr); return np.stack([np.sin(a)*rx*k,cy-np.cos(a)*ry*k,z+st+wr*.7],-1)
    o=sheet(fn,420,190,m,True,None,.05)
    P=lambda a,Y,lift=0:V((math.sin(a)*(q:=base(np.array(a),np.array(Y)))[0]*(1+lift),cy-math.cos(a)*q[1]*(1+lift),float(q[2])+lift*.6))
    sweep([P(a,.995) for a in np.linspace(0,2*np.pi,90)],.036,seam,k=10,n=300,lump=.12)            # bound edge
    sweep([P(a,.425,.03) for a in np.linspace(0,2*np.pi,60)],.032,seam,k=9,n=220,flat=(1,1))        # welt where crown meets brim
    for i in range(6):
        a=(i+.5)*np.pi/3+np.pi/6*0; sweep([P(a,y,.012) for y in np.linspace(.03,.42,12)],.026,seam,k=8,n=60)
        for y in np.linspace(.09,.4,13):
            for sd in (-1,1): p=P(a+sd*.055/max(.25,math.sin(y/.42*1.57)),y,.03); q=P(a+sd*.055/max(.25,math.sin(y/.42*1.57)),y+.014,.03); sweep([p,q],.0085,drop[1],k=5,n=5)
    ball(P(0,.0)+V((0,0,.02)),.075,seam,(1,1,.5))
    rs=np.random.RandomState(4)                                                                       # beads of water hanging off the brim and standing on the crown
    for a in rs.uniform(-1.5,1.5,13): p=P(a,.997); r=rs.uniform(.018,.034); ball(p+V((0,-.01,-.045)),r,drop[0],(1,1,1.45),seg=14)
    return P
def coatbody(m,m2,brass,rp):
    robe([(-1.35,.5,.5,0,.12),(-1.62,.78,.62,0,.12),(-1.86,1.28,.78,0,.14),(-2.2,1.62,.92,0,.14),(-2.9,1.74,1.05,0,.1),(-3.9,1.8,1.1,0,.1)],m,7,.05,6,0,0,1,nu=520,nv=200,thick=.05,fold0=.35)
# from rivals/rl.py
class grp:
    """objects made in the block are placed by matrix M afterwards"""
    def __init__(s,M=None): s.M=M
    def __enter__(s): s.b=set(bpy.data.objects); s.g=len(GL); return s
    def __exit__(s,*a):
        s.o=[o for o in bpy.data.objects if o not in s.b]
        if s.M is not None:
            for o in s.o: o.matrix_basis=s.M@o.matrix_basis
            for i in range(s.g,len(GL)): q=GL[i]; GL[i]=(s.M@V(q[0]),*q[1:])
def arm(a,e,w,r,cloth,m=None,folds=6,seed=1,depth=.03,tatter=.1,drop=.05,cuff=None,cr_=1.5,upto=.8,inner=None):
    """sleeved arm; returns nothing. cuff = material of a wide turned cuff"""
    a,e,w=V(a),V(e),V(w); sweep([a,e,w],[r*.8,r*.66,r*.42],m or cloth,lump=.05); sleeve([a+(a-e)*.12,a.lerp(e,.5),e,e.lerp(w,.45),e.lerp(w,upto)],[r*1.12,r*1.12,r*1.05,r*.95,r*1.0],cloth,folds,depth,drop,seed,tatter,nu=140,nv=70)
    if cuff:
        d=(w-e).normalized(); p0=e.lerp(w,upto-.32); p1=e.lerp(w,upto+.02); sleeve([p0,p0.lerp(p1,.5),p1],[r*cr_,r*cr_*1.04,r*cr_*1.08],cuff,3,.012,0,seed+3,.0,nu=90,nv=30)
