"""slot-free clay preview: runs a creature script on a numpy stand-in for bpy and rasterises it. fast.py husk hound:a -> out/creA/f_*.png"""
import sys,os; sys.path.insert(0,'/home/claude/studio/creA/fake')
import kit; from kit import *; import runpy,time,traceback
here='/home/claude/studio/creA'; src=open(here+'/sculpt.py').read().replace("sys.path.insert(0,'/home/claude/studio')","pass"); import types; S=types.ModuleType('sculpt'); sys.modules['sculpt']=S; exec(compile(src,'sculpt.py','exec'),S.__dict__)
from PIL import Image
def nr(o): v=o.v; a,b,c=(v[o.f[:,i]] for i in range(3)); n=np.cross(b-a,c-a); r=np.zeros_like(v); [np.add.at(r,o.f[:,i],n) for i in range(3)]; return r/(np.linalg.norm(r,axis=1)[:,None]+1e-12)
def curv(o,it=2):
    e=np.vstack([o.f[:,[0,1]],o.f[:,[1,2]],o.f[:,[2,0]]]); n=len(o.v); a=np.r_[e[:,0],e[:,1]];b=np.r_[e[:,1],e[:,0]]; c=np.maximum(np.bincount(a,minlength=n),1); av=lambda x:np.stack([np.bincount(a,x[b,i],n)/c for i in range(x.shape[1])],1); w=o.v
    for _ in range(it): w=av(w)
    k=((o.v-w)*nr(o)).sum(1)[:,None]; k=av(av(k))[:,0]; return k/(np.std(k)+1e-9)
def setco(o,v): o.v=np.asarray(v,float)
def setcol(o,C,m): o.c=C; o.em=m[1] if isinstance(m,tuple) else 0; return o
def joinall(L):
    if len(L)==1: return L[0]
    b=0;F=[]
    for o in L: F.append(o.f+b); b+=len(o.v); kit.ALL.remove(o)
    return O(np.vstack([o.v for o in L]),np.vstack(F))
def cut(o,keep): m=np.cumsum(keep)-1; o.f=m[o.f[keep[o.f].all(1)]]; o.v=o.v[keep]; return o
def mk(v,f,m=None,smooth=True):
    o=O(v,f)
    if m: setcol(o,np.tile(np.array(rgb(m[0])[:3]),(len(o.v),1)),m)
    return o
def pm(n,*a,emit=0,**k): return (n,emit)
def shot(name,eyes=(),h=2.3,deg=0,el=16,foot=.06,cx=0,gz=0,**k):
    px=448; z=np.full(px*px,1e9); img=np.zeros((px*px,3)); hit=np.zeros(px*px,bool); R=S.rotm((0,0,math.radians(deg))); e=math.radians(el); d=h*1.06/(2*math.tan(math.atan(18/70))); f=d/(h*1.06)
    t=np.array([cx,0,h*.47]); cp=t+np.array([0,-math.cos(e)*d,math.sin(e)*d]); fw=np.array([0,math.cos(e),-math.sin(e)]); up=np.array([0,math.sin(e),math.cos(e)])
    def proj(P): q=P-cp; w=q@fw; return q[:,0]/w*f+.5,(q@up)/w*f+.5,w
    y0=proj(np.array([[0,0,gz]]))[1][0]-foot; K=S.nz((-2.6,-3,3.6)); RM=S.nz((2.4,2.6,2))
    for o in kit.ALL:
        if o.c is None: continue
        n=nr(o)@R.T; v=o.v@R.T; fa=o.f
        # subdivide by sampling barycentric points so splats have no holes
        a,b,c=(v[fa[:,i]] for i in range(3)); L=np.max([np.linalg.norm(a-b,axis=1),np.linalg.norm(b-c,axis=1),np.linalg.norm(c-a,axis=1)],0); N=np.clip(np.ceil(L/(h/px*.8)),1,12).astype(int)
        for k_ in np.unique(N):
            I=fa[N==k_]
            for i in range(k_+1):
                for j in range(k_+1-i):
                    w=np.array([i,j,k_-i-j])/k_; q=v[I[:,0]]*w[0]+v[I[:,1]]*w[1]+v[I[:,2]]*w[2]; m=n[I[:,0]]*w[0]+n[I[:,1]]*w[1]+n[I[:,2]]*w[2]; x,y,dep=proj(q); X=(x*px).astype(int); Y=((1-(y-y0))*px).astype(int); ok=(X>=0)&(X<px)&(Y>=0)&(Y<px); ix=(Y*px+X)[ok]; dep=dep[ok]; od=np.argsort(-dep); ix=ix[od]; dep=dep[od]; s=dep<z[ix]; ix=ix[s]; dep=dep[s]; sel=np.where(ok)[0][od][s]; z[ix]=dep
                    C=o.c[I[sel,0]]*w[0]+o.c[I[sel,1]]*w[1]+o.c[I[sel,2]]*w[2]; mm=m[sel]; mm/=np.linalg.norm(mm,axis=1)[:,None]+1e-9; mm=mm*np.where(mm@fw>0.15,-1,1)[:,None]; img[ix]=C*(np.maximum(mm@K,0)[:,None]*np.array([1.5,1.3,1.05])+np.array([.12,.2,.24])+np.maximum(mm@RM,0)[:,None]*np.array([.3,1.2,1.4]))+C*min(o.em,3)*.5; hit[ix]=1
    im=np.concatenate([np.clip(img,0,1)**(1/2.2),hit[:,None]],1).reshape(px,px,4); im=Image.fromarray((im*255).astype(np.uint8),'RGBA'); im.save(f'{OUT}/creA/f_{name}_p.png'); im.save(f'{OUT}/creA/f_{name}.png'); print(name,[round(q/px,3) for q in im.getchannel('A').getbbox()],flush=True)
S.__dict__.update(mk=mk,co=lambda o:o.v.copy(),nr=nr,curv=curv,setco=setco,setcol=setcol,joinall=joinall,cut=cut,thicken=lambda o,t=0,sub=0:o,bake=lambda o:o,pm=pm,shot=shot)
P=types.ModuleType('parts'); sys.modules['parts']=P; exec(compile(open(here+'/parts.py').read(),'parts.py','exec'),P.__dict__)
J=sys.argv[1:]
for j in J:
    n,_,p=j.partition(':'); sys.argv=[n+'.py','a' if p else 'i']; t=time.time()
    try: runpy.run_path(here+'/'+n+'.py')
    except Exception: print('ERR',j,traceback.format_exc()[-700:])
    print(j,round(time.time()-t,1),'s',flush=True)
