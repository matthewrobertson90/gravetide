"""Small environment kit (the old studio/env/ek.py was never committed; this is what place/pk.py and this folder need of it):
numpy noise, meshes and pipes in one call, float pictures in and out of Blender, painterly smoothing."""
import os,sys,math,random,time
os.environ.setdefault('OPENCV_IO_ENABLE_OPENEXR','1')
import numpy as np,cv2
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ST=os.path.normpath(HERE+'/../..'); GT=os.path.dirname(ST); sys.path[:0]=[ST]
NB=bool(os.environ.get('NOBPY'))
if not NB:
    from kit import *; from mathutils import Matrix
    import bpy
def lin(h): h=h.lstrip('#'); c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32)
C=lin
def lerp(a,b,t): return a+(b-a)*t
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mixc(a,b,t): return a+(b-a)*np.asarray(t)[...,None]
_G=np.random.default_rng(77); _PM=_G.permutation(4096); _A=_G.uniform(0,2*np.pi,4096); _GX,_GY=np.cos(_A).astype(np.float32),np.sin(_A).astype(np.float32)
def _pn(x,y,s):
    ix,iy=np.floor(x).astype(np.int64),np.floor(y).astype(np.int64); fx,fy=(x-ix).astype(np.float32),(y-iy).astype(np.float32); u,v=fx*fx*fx*(fx*(fx*6-15)+10),fy*fy*fy*(fy*(fy*6-15)+10)
    def g(a,b): h=_PM[(_PM[(ix+a+s*131)&4095]+iy+b)&4095]; return _GX[h]*(fx-a)+_GY[h]*(fy-b)
    return lerp(lerp(g(0,0),g(1,0),u),lerp(g(0,1),g(1,1),u),v)
def fbm(x,y,o=5,s=0,ridge=False):
    x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float)); r=0; a=1.; n=0
    for i in range(o): q=_pn(x*2**i+i*17.3,y*2**i-i*9.1,int(s)+i); r=r+a*((.5-abs(q)*2) if ridge else q); n+=a; a*=.5
    return r/n*1.5
def quads(r,c,closed=False):
    i=np.arange(r*c).reshape(r,c); 
    if closed: i=np.concatenate([i,i[:,:1]],1)
    return np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
def bez(a,b,c,d,n=16):
    a,b,c=(np.array(q,float) for q in (a,b,c)); t=np.linspace(0,1,n)[:,None]
    if d is None: return a*(1-t)**2+2*b*t*(1-t)+c*t*t
    return a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+np.array(d,float)*t**3
def mesh(name,v,f,m=None,attrs=None,link=True,smooth=True):
    v=np.asarray(v,np.float32); f=np.asarray(f,np.int32); me=bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); k=f.shape[1]; me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32))
    for n,(t,a) in (attrs or {}).items(): at=me.attributes.new(n,t,'POINT'); at.data.foreach_set('color' if 'COLOR' in t else 'vector' if 'VECTOR' in t else 'value',np.asarray(a,np.float32).ravel())
    me.update(calc_edges=True); me.validate(); me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),smooth)); o=bpy.data.objects.new(name,me); 
    if m: me.materials.append(m)
    if link: bpy.context.collection.objects.link(o)
    return o
def tubes(L,m,seg=8,sq=0,wob=0,seed=0,link=True,r=.5):
    "many pipes as one mesh: L is [(points n x 3, radius or n radii)]; sq squares the section"
    V=[];F=[];k=0; th=np.arange(seg)/seg*2*np.pi+(math.pi/4 if sq else 0); q=1/np.maximum(abs(np.cos(th)),abs(np.sin(th)))**sq
    for j,(p,w) in enumerate(L):
        p=np.asarray(p,float); n=len(p); T=np.gradient(p,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; u=np.array([0,0,1.]) if abs(T[:,2]).mean()<.8 else np.array([0,1.,0]); A=np.cross(T,u); A/=np.linalg.norm(A,axis=1)[:,None]+1e-9; B=np.cross(T,A); w=np.broadcast_to(np.asarray(w,float),(n,)); R=w[:,None]*q[None]
        if wob: R=R*(1+wob*4*fbm(th[None]*1.3+j*7+seed,np.arange(n)[:,None]*.7,3,s=seed))
        g=p[:,None]+A[:,None]*(R*np.cos(th))[...,None]+B[:,None]*(R*np.sin(th))[...,None]; V.append(g.reshape(-1,3)); F.append(quads(n,seg,True)[:,::-1]+k); c0,c1=k,k+(n-1)*seg; k+=n*seg
        for c,e in ((c0,0),(c1,-1)): V.append(p[e][None]); i=np.arange(seg); F.append(np.stack([c+i,c+(i+1)%seg,np.full(seg,k),np.full(seg,k)],1)); k+=1
    F=np.vstack(F); tri=F[:,2]==F[:,3]; V=np.vstack(V)
    # caps as thin quads: double the centre point so that no face is degenerate
    for i in np.where(tri)[0]: F[i,3]=F[i,0]
    q4,t3=F[~tri],F[tri][:,:3]; me=bpy.data.meshes.new('tb'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); lo=np.concatenate([q4.ravel(),t3.ravel()]).astype(np.int32); me.loops.add(len(lo)); me.loops.foreach_set('vertex_index',lo); me.polygons.add(len(q4)+len(t3)); me.polygons.foreach_set('loop_start',np.concatenate([np.arange(len(q4))*4,len(q4)*4+np.arange(len(t3))*3]).astype(np.int32)); me.update(calc_edges=True); me.validate(); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    for n_,x in (('r',r),('e',0.)): at=me.attributes.new(n_,'FLOAT','POINT'); at.data.foreach_set('value',np.full(len(V),x,np.float32))
    o=bpy.data.objects.new('tubes',me); me.materials.append(m)
    if link: bpy.context.collection.objects.link(o)
    return o
def emis(col,s,name='emis'):
    m=bpy.data.materials.new(name); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.01,.01,.01,1); p.inputs['Emission Color'].default_value=rgb(col); p.inputs['Emission Strength'].default_value=s; return m
def exr(f):
    "float picture as an array; kept as .npy beside the .exr, since only Blender can open those here"
    n=f[:-4]+'.npy'
    if not os.path.exists(n) or os.path.getmtime(n)<os.path.getmtime(f):
        import bpy; i=bpy.data.images.load(f); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); np.save(n,a.reshape(h,w,4)[::-1].astype(np.float32)); bpy.data.images.remove(i)
    return np.load(n)
def kuwahara(u,r=2):
    "four-window painterly smoothing: flat strokes, hard edges"
    f=u.astype(np.float32); g=cv2.cvtColor(u,cv2.COLOR_RGB2GRAY).astype(np.float32); k=r+1; best=None; out=None
    for ax in (0,k-1):
        for ay in (0,k-1):
            M=cv2.blur(f,(k,k),anchor=(ax,ay)); m=cv2.blur(g,(k,k),anchor=(ax,ay)); v=cv2.blur(g*g,(k,k),anchor=(ax,ay))-m*m
            if best is None: best,out=v,M
            else: q=v<best; best=np.where(q,v,best); out=np.where(q[...,None],M,out)
    return np.clip(out,0,255).astype(np.uint8)
class Comp: # place/pk.py names it; the pictures of this folder use look.py
    bloom=motes=None
