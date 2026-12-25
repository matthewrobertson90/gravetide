import sys; sys.path.insert(0,'/home/claude/studio/items'); sys.path.insert(1,'/home/claude/studio'); sys.path.insert(2,'/home/claude/studio/letters')
import lib as LB,inspect
from lib import *; from lib import _add
from mathutils import Matrix
from mathutils import Matrix
import time,traceback
import post
# ---- fast mesh builders: the kit versions go through bpy.ops, whose cost grows with every object in the scene
from scipy.interpolate import BSpline as _BS
def _mk(V,F,m,name='o'):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in np.asarray(V,float).tolist()],[],F); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    me.shade_smooth(); return o
_FC={}
def _grid(n,k,caps):
    q=(n,k,caps)
    if q not in _FC: _FC[q]=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)]+([tuple(range(k))[::-1],tuple((n-1)*k+j for j in range(k))] if caps else [])
    return _FC[q]
def tube(pts,rad,m=None,res=16):
    P=np.array([tuple(p) for p in pts],float); n=len(P); r=np.array(rad if isinstance(rad,(list,tuple,np.ndarray)) else [rad]*n,float)[:n]
    if n>3: d=3; t=np.r_[[0]*d,np.linspace(0,1,n-d+1),[1]*d]; u=np.linspace(0,1,min((n-3)*8+5,240)); C=_BS(t,np.c_[P,r],d)(u); P,r=C[:,:3],C[:,3]
    elif n==3: u=np.linspace(0,1,13)[:,None]; a,b,c=P; q=2*b-(a+c)/2; q=b+(q-b)*.35; r=np.interp(u[:,0],[0,.5,1],r); P=np.where(u<.5,a+(b-a)*u*2,b+(c-b)*(u*2-1))
    T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-12; k=max(4,2*(res//2)); th=np.arange(k)*2*np.pi/k; x=np.array([1.,0,0]) if abs(T[0][0])<.8 else np.array([0,1.,0]); V=np.empty((len(P),k,3))
    for i,t_ in enumerate(T): x=x-t_*x.dot(t_); x/=np.linalg.norm(x)+1e-12; y=np.cross(t_,x); V[i]=P[i]+r[i]*(np.cos(th)[:,None]*x+np.sin(th)[:,None]*y)
    return _mk(V.reshape(-1,3),_grid(len(P),k,True),m,'t')
def ball(p,r,m=None,s=(1,1,1),rot=(0,0,0),seg=48):
    k=max(8,seg); n=max(4,seg//2)+1; a=np.linspace(0,np.pi,n); a[0]=1e-3; a[-1]=np.pi-1e-3; th=np.arange(k)*2*np.pi/k; V=np.stack([np.outer(np.sin(a),np.cos(th)),np.outer(np.sin(a),np.sin(th)),np.outer(np.cos(a),np.ones(k))],-1).reshape(-1,3)*r*np.array(s,float); o=_mk(V,[f[::-1] for f in _grid(n,k,True)],m,'b'); o.location=p; o.rotation_euler=rot; o.matrix_world=Matrix.LocRotScale(Vector(p),Euler(rot),None); return o
def sharp(o,ang=30): o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(ang)); return o
def apply(o):
    b=o.matrix_basis.copy()
    if o.type!='MESH': return o
    o.data.transform(b); o.matrix_world=Matrix.Identity(4); o.data.update(); return o
def torus(p,R_,r,m=None,rot=(0,0,0),s=(1,1,1),seg=64):
    k=14; a=np.arange(seg)*2*np.pi/seg; b=np.arange(k)*2*np.pi/k; q=R_+r*np.cos(b); V=np.stack([np.outer(np.cos(a),q),np.outer(np.sin(a),q),np.outer(np.ones(seg),r*np.sin(b))],-1).reshape(-1,3); o=_mk(V,[(i*k+j,((i+1)%seg)*k+j,((i+1)%seg)*k+(j+1)%k,i*k+(j+1)%k) for i in range(seg) for j in range(k)],m,'r'); return xf(o,p,rot,s)
for _n in ('tube','ball','sharp','apply','torus'): setattr(LB,_n,globals()[_n]); setattr(kit,_n,globals()[_n])
kit.OUT='/home/claude/studio/letters/out'
_s=inspect.getsource(LB.shoot); _s=_s[:_s.rindex("; os.makedirs('/home/claude/studio/items/blend'")]
exec(_s)   # same studio light, no blend file written
BL='/home/claude/studio/letters/blend/'; os.makedirs(BL,exist_ok=True); BURST=150
def save(k): bpy.ops.wm.save_as_mainfile(filepath=BL+k+'.blend',compress=False)
def burst(J,do,after):
    """many small jobs per turn at the shared lock"""
    while J:
        done=[]
        with open('/tmp/render.lock','w') as l:
            fcntl.flock(l,fcntl.LOCK_EX); t0=time.time()
            while J and time.time()-t0<BURST:
                k=J.pop(0); t=time.time(); bpy.ops.wm.open_mainfile(filepath=BL+k[0]+'.blend')
                try: do(k); done.append(k); print('ren',k[0],round(time.time()-t,1),flush=True)
                except Exception: traceback.print_exc()
        for k in done:
            try: after(k); os.remove(BL+k[0]+'.blend')
            except Exception: traceback.print_exc()
def go(ALL,dst,px,OPT={}):
    """p = preview, f = final"""
    mode=sys.argv[1]; names=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else list(ALL); J=[]
    for k in names:
        t=time.time(); R.seed(5)
        try: r=ALL[k](); o=dict(OPT.get(k,{})); b=o.pop('bloom',.3); sat=o.pop('sat',1.12); shoot(k,r,px=240 if mode=='p' else 500,samples=10 if mode=='p' else 24,**o); save(k); J.append((k,b,sat)); print('built',k,round(time.time()-t,1),flush=True)
        except Exception: traceback.print_exc(); print('FAIL',k,flush=True)
    def after(j): k,b,sat=j; post.finish(f'{kit.OUT}/{k}.png',(f'/home/claude/studio/letters/prev/{k}.webp' if mode=='p' else f'/home/claude/gravetide/assets/{dst}/{k}.webp'),384 if mode!='p' and dst!='letter' else px,bloom=b,fill=.94 if b else .97,sat=1.12 if k[:4]=='cur_' else 1.0,rim=0); print('ok',k,flush=True)
    burst(J,lambda j:(os.environ.get('AAA','1')=='1' and __import__('aaa').go()) or bpy.ops.render.render(write_still=True),after)
def box(c,s,m,b=.03,rot=(0,0,0),seg=2):
    x,y,z=[a/2 for a in s]; o=obj([(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    if b: q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=seg; act(o); bpy.ops.object.modifier_apply(modifier='b'); sharp(o,40)
    return xf(o,c,rot)
def group(f,*a,**k):
    """objects made by f"""
    b=set(bpy.data.objects); f(*a,**k); return [o for o in bpy.data.objects if o not in b]
def feather(p,d,l,w,m,ms=None,bend=.3,seed=0,split=3):
    """vane with barb splits and a pale quill; p root, d direction in XZ (degrees from up, clockwise)"""
    rn=random.Random(seed); n=44; V=[];F=[]; a=math.radians(d); C=[]
    for i in range(n+1):
        t=i/n; b=a+bend*t; C.append((C[-1][0]+math.sin(b)*l/n,C[-1][1]+math.cos(b)*l/n,b) if C else (p[0],p[2],a))
    sp=[rn.uniform(.25,.95) for _ in range(split)]
    for i,(x,z,b) in enumerate(C):
        t=i/n; ww=w*(math.sin(pi*min(1,t*.93+.07))**.55)*(1-.25*t); 
        for k in(-1,-.5,0,.5,1):
            c=max([0]+[1-abs(t-s_)/.035 for j,s_ in enumerate(sp) if (j%2)*2-1==(k>0)*2-1]) if k else 0; q=k*ww*(1-c*.75)*(1+.06*math.sin(i*2.1+k)); up=-abs(k)*ww*.35; V.append((x+math.cos(b)*q+math.sin(b)*up,p[1]+abs(k)*ww*.3-.03*math.sin(t*3),z-math.sin(b)*q+math.cos(b)*up))
    for i in range(n):
        for j in range(4): F.append((i*5+j,i*5+j+1,i*5+6+j,i*5+5+j))
    o=obj(V,F,m,80); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.016; act(o); bpy.ops.object.modifier_apply(modifier='s')
    tube([(x,p[1]-.02,z) for x,z,b in C[::6]],[w*.09]*3+[w*.05]*(len(C[::6])-4)+[.004],ms or m,6); return o
def fmat(c,c2): return M('fe',c,c2,0,.6,None,0,camt=.3,kind='wood',bump=.5,scale=9,spec=.15)
def hook(p,s,m,a=0,tilt=0,bead=None):
    """barbed hook hanging from p, turned a about its shank"""
    k=.2; P=[(0,0,.0),(0,0,-.14),(0,0,-.27)]+[(k-k*math.cos(t),0,-.27-k*1.15*math.sin(t)) for t in (.5,1.1,1.57,2.1,2.7)]+[(2*k+.01,0,-.19),(2*k-.03,0,.0)]
    o=[tube(P,[.042,.042,.044]+[.05]*5+[.036,.004],m,10),tube([(2*k,0,-.17),(2*k-.07,0,-.25),(2*k-.12,0,-.28)],[.026,.018,.003],m,8),torus((0,0,.06),.07,.025,m,(pi/2,0,0),seg=24)]
    return xf(o,p,(0,tilt,a),(s,s,s))
def treble(p,s,m): return [q for i in range(3) for q in hook(p,s,m,a=-.45+i*2*pi/3)]
