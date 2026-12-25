"""roster2 toolkit: the rivals library (studio/art/rivals/rl.py over creB/lib.py) with 448 px output for ordinary enemies, plus shells, leeches, coffins, cast nets"""
import sys,os; sys.path[:0]=['/home/claude/gravetide/studio']
import importlib.util as _u
_src=open('/home/claude/gravetide/studio/art/rivals/rl.py').read().replace("'/home/claude/studio/creB/lib.py'","'/home/claude/gravetide/studio/art/creB/lib.py'").replace("f'rivals/{name}_{pose}'","f'roster2/{name}_{pose}'").replace("OD=OUT+'/rivals/'","OD=OUT+'/roster2/'")
exec(compile(_src,'rl.py','exec'),globals())
PX=int(next((a[2:] for a in sys.argv if a.startswith('px')),224)); FIN='final' in sys.argv
_fin=finish
RAYS=[]   # light thrown through wet air: (from, towards, radius at start, radius at end, colour, strength, seed)
def finish(name,pose,H,cz,turn=18,cx=0,el=13,k=1.0,extra=None,sm=None):
    _fin(name,pose,H,cz,turn,cx,el,448,k,extra,820,sm or (56 if FIN else 12)); sc=bpy.context.scene; c=sc.camera; R=bpy.data.objects['root'].matrix_world; f=f'{OD}{name}_{pose}.npz'
    if RAYS:
        h=np.load(f)['h'].astype(np.float32)/255; px=h.shape[0]; Y,X=np.mgrid[0:px,0:px].astype(np.float32)
        for a,b,r0,r1,col,st,sd in RAYS:
            a,b=[(lambda w:np.array([w.x*px,(1-w.y)*px]))(w2c(sc,c,R@V(q))) for q in (a,b)]; k_=px/(H*1.06); r0*=k_; r1*=k_; d=b-a; L=np.hypot(*d); d/=L; t=((X-a[0])*d[0]+(Y-a[1])*d[1])/L; q=(X-a[0])*-d[1]+(Y-a[1])*d[0]; w=r0+(r1-r0)*np.clip(t,0,2); x=q/w
            g=np.exp(-(x*1.25)**4)*(1-ss(.1,1.,t))**1.3*ss(-.12,.06,t); g=g*(.62+.38*np.clip(vn(np.stack([x*3.2+sd,x*0+sd,x*0],-1),sd)+.6*vn(np.stack([x*8+sd,x*0,x*0+3],-1),sd+1)+.45,0,1.4)); C=np.array([int(col[i:i+2],16)/255 for i in (1,3,5)],np.float32); h=1-(1-h)*(1-np.clip(g[...,None]*C*st,0,1))
        np.savez_compressed(f,h=(h*255).astype(np.uint8)); RAYS.clear()
def leech(pts,r,m,sm=None,seed=0,rings=None,mouth=0,n=90):
    """fat segmented body, thin at the head end (last point), sucker at both ends"""
    D=cr([tuple(p) for p in pts],n); L=np.linalg.norm(np.diff(D,axis=0),axis=1).sum(); t=np.linspace(0,1,n); prof=np.interp(t,[0,.08,.35,.7,.92,1],[.55,.8,1.0,.78,.42,.36 if not mouth else .62]); q=rings or L/(r*.42); R=r*prof*(1+.085*np.sin(t*q*6.28))
    o=sweep(D,list(R),m,n=n,k=18,flat=(.86,1.08),lump=.05,seed=seed)
    if mouth and sm:
        T=V(D[-1]-D[-4]).normalized(); e=V(D[-1])+T*r*.25; torus(e,r*.62*mouth,r*.2*mouth,m,T,k=10,n=24); torus(e+T*r*.05,r*.4*mouth,r*.1*mouth,sm,T,k=8,n=20); ell(e-T*r*.16,(r*.46*mouth,)*3,glow('#e02c1c',1.5),seg=14); jaw=T.orthogonal().normalized(); [sweep([e+(jaw*math.cos(b)+T.cross(jaw)*math.sin(b))*r*.4*mouth+T*r*.12,e+(jaw*math.cos(b)+T.cross(jaw)*math.sin(b))*r*.2*mouth+T*r*.34,e+T*r*.36],[r*.13*mouth,r*.12*mouth,r*.03],bone_,k=7,n=8) for b in (.5,2.6,4.7)]
        for i in range(0): a=i*.698; u=T.orthogonal().normalized(); w=T.cross(u); d=u*math.cos(a)+w*math.sin(a); sweep([e+d*r*.42*mouth+T*r*.1,e+d*r*.16*mouth+T*r*.16],[r*.075*mouth,.001],bone_,k=6,n=5)
    return o
bone_=None
def setbone(m): global bone_; bone_=m; globals()['bone_']=m
def shell(p,d,up,L,m,seed=0,cup=.25,w=.85,ang=2.0,thick=.014):
    """oyster shell: hinge at p, opens along d, hollow face towards up; frilled growth rings"""
    p,d,up=V(p),U(d),V(up); up=(up-d*up.dot(d)).normalized(); s=d.cross(up); a_=[np.array(q) for q in (p,d,up,s)]
    def fn(A,B):
        a=(A-.5)*ang; e=1+.13*fbm(np.stack([A*4,A*0,A*0+seed],-1),3,seed)+.05*np.sin(A*31+seed); R=B*L*e; fr=ss(.35,1,B); c=np.sin(a*.98); x=c*R*w*(1.15-.15*B); y=np.cos(a)*R; z=cup*L*(B**2)*.8+cup*L*.7*(np.abs(A-.5)*2)**2*B + fr*L*.055*np.sin(A*24+seed*2+B*3) + L*.018*np.sign(np.sin(B*22))*fr
        return a_[0]+y[...,None]*a_[1]+z[...,None]*a_[2]+x[...,None]*a_[3]
    return sheet(fn,46,22,m,False,None,thick,'shell')
def cone(p,d,L,r0,r1,m,seed=0,wob=.08):
    p,d=V(p),U(d); u=d.orthogonal().normalized(); w=d.cross(u); a_=[np.array(q) for q in (p,d,u,w)]
    def fn(A,B): a=A*6.283; r=(r0+(r1-r0)*B)*(1+wob*np.sin(a*5+seed)*B); return a_[0]+(B*L)[...,None]*a_[1]+(np.cos(a)*r)[...,None]*a_[2]+(np.sin(a)*r)[...,None]*a_[3]
    return sheet(fn,64,20,m,True,None,.001,'cone')
def beam_mat(col,p,d,L,s=3,dens=.5,core='#fff2cc'):
    """light in air: soft at its silhouette, fading along d from p"""
    m=fire_mat(col,core,s,1.3,0,1,dens); nt=m.node_tree; N=nt.nodes; Lk=nt.links; g=N.new('ShaderNodeNewGeometry'); sb=N.new('ShaderNodeVectorMath'); sb.operation='SUBTRACT'; sb.inputs[1].default_value=p; Lk.new(g.outputs['Position'],sb.inputs[0]); dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; dt.inputs[1].default_value=U(d); Lk.new(sb.outputs[0],dt.inputs[0])
    for x in list(N):
        if x.type=='MAP_RANGE': x.inputs['From Min'].default_value=0; x.inputs['From Max'].default_value=L; x.interpolation_type='SMOOTHSTEP'; Lk.new(dt.outputs['Value'],x.inputs[0])
    return m
def post(name,maxh=.88,maxw=.94,con=.22,sat=1.02,warm=.12,q=86):
    """one scale and shift for both poses, 448 px, graded as the rest of the cast; sheet beside the nine at 70 px"""
    S0=448; D='/home/claude/gravetide/assets/mon/'; ims=[];H_=[]
    for p in 'ia':
        f=f'{OD}{name}_{p}.png'
        if not os.path.exists(f): p='i'; f=f'{OD}{name}_i.png'
        ims.append(np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255); H_.append(np.load(f[:-4]+'.npz')['h'].astype(np.float32)/255)
    px=max(a.shape[0] for a in ims); up=lambda x:x if x.shape[0]==px else np.stack([np.asarray(Image.fromarray(x[...,i]).resize((px,px),Image.BICUBIC)) for i in range(x.shape[-1])],-1); ims=[up(a) for a in ims]; H_=[up(a) for a in H_]; bb=[]
    for A in ims: a=A[...,3]; y=np.where((a>.55).sum(1)>px*.022)[0]; x=np.where((a>.55).sum(0)>1)[0]; bb.append((x.min(),y.min(),x.max(),y.max())); print(name,'raw',[round(float(v)/px,3) for v in bb[-1]],'CLIPPED' if min(bb[-1])<2 or max(bb[-1])>px-3 else '')
    ft=np.where((ims[0][...,3]>.5).sum(1)>px*.004)[0].max(); Lx=min(b[0] for b in bb); Rx=max(b[2] for b in bb); T=min(b[1] for b in bb); B=max(b[3] for b in bb); S=min(maxh*S0/(ft-T),maxw*S0/(Rx-Lx),.045*S0/(B-ft) if B>ft else 99); W=S0/S; half=maxw/2*W; ix=(bb[0][0]+bb[0][2])/2; cx=min(max(ix,Rx-half),Lx+half); x0=cx-W/2; y0=ft-.94*W; out=[]; t=np.arange(S0); e1=np.clip(np.minimum(t,S0-1-t)/(S0*.08),0,1); e1=e1*e1*(3-2*e1); ed=np.minimum.outer(e1,e1)
    for A,h in zip(ims,H_):
        a=A[...,3:]; pm=np.concatenate([A[...,:3]*a,a,h],-1); ch=[np.asarray(Image.fromarray(pm[...,i]).transform((S0*3,S0*3),Image.AFFINE,(W/S0/3,0,x0,0,W/S0/3,y0),Image.BICUBIC).resize((S0,S0),Image.LANCZOS)) for i in range(7)]; z=np.clip(np.stack(ch,-1),0,1); a=z[...,3:4]; col=np.clip(z[...,:3]/np.maximum(a,1e-3),0,1); h=z[...,4:]
        k=np.clip((col[...,0]-.74)/.2,0,1)*np.clip((col[...,0]-col[...,2])/.1-.3,0,1); col[...,2]*=1-k*.5; col[...,1]*=1-k*warm
        col=col**.95; col=col+(col*col*(3-2*col)-col)*con; g=col.mean(-1,keepdims=True); col=np.clip(g+(col-g)*sat,0,1); fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); q8=Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(12,14,0)).filter(ImageFilter.UnsharpMask(.9,40,1)); col=np.asarray(q8).astype(np.float32)/255
        h=h*ed[...,None]; pm=1-(1-col*a)*(1-h*(.92-.45*a)); ha=h.max(-1,keepdims=True)*.85; na=1-(1-a)*(1-ha); c=np.clip(pm/np.maximum(na,1e-3),0,1); out.append(Image.fromarray((np.concatenate([c,na],-1)*255+.5).astype(np.uint8)))
    if FIN or 'save' in sys.argv:
        for im,s in zip(out,('','_a')):
            for qq in (q,82,77,72,66,60):
                im.save(f'{D}{name}{s}.webp',quality=qq,method=6)
                if os.path.getsize(f'{D}{name}{s}.webp')<95000: break
            print('saved',name+s,qq,os.path.getsize(f'{D}{name}{s}.webp'))
    G=(74,92,104); Z=560; sh=Image.new('RGB',(Z*2,Z+82),G)
    for i,im in enumerate(out): t=im.resize((Z,Z),Image.LANCZOS); sh.paste(t,(Z*i,0),t)
    x=4
    for n in [name,name+'_a']+'husk hound skitter archer acolyte brute wisp crab bloater'.split()+[o for o in 'chorister bearer netter leech'.split() if o!=name]:
        im=out[0] if n==name else out[1] if n==name+'_a' else (Image.open(f'{D}{n}.webp').convert('RGBA') if os.path.exists(f'{D}{n}.webp') else None)
        if im: t=im.resize((70,70),Image.LANCZOS); sh.paste(t,(x,Z+6),t); s=Image.new('RGBA',(1,1))
        x+=74
    sh.save(f'{OD}{name}_sheet.png'); print(name,'scale',round(S*px/S0,3),[[round(v/S0,3) for v in o.getchannel('A').point(lambda x:255*(x>25)).getbbox()] for o in out])
