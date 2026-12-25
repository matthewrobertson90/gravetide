"""rivals toolkit: creB sculpting library plus books, pages, faces, lanterns, and one aligned finish for both poses"""
import sys,importlib.util; sys.path.insert(0,'/home/claude/studio')
_s=importlib.util.spec_from_file_location('crlib','/home/claude/studio/creB/lib.py'); _m=importlib.util.module_from_spec(_s); _s.loader.exec_module(_m); globals().update({k:v for k,v in _m.__dict__.items() if not k.startswith('__')})
OD=OUT+'/rivals/'; FIN='final' in sys.argv
def U(v): return V(v).normalized()
def pageM(name='page',a='#efe0b8',b='#a58d5c',ink='#2a2420',dens=26,sheen=0):
    """parchment with ruled ledger columns, broken handwriting and a tide stain"""
    m=M(name,a,b,'#5f6d50',.35,.75,0,6,.35,streak=.35,streakc='#6b5a38',edge=.25,grime=.7); nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']; src=p.inputs['Base Color'].links[0].from_socket
    def nd(t,**k):
        x=N.new('ShaderNode'+t); [setattr(x,q,v) for q,v in k.items()]; return x
    def mth(op,x,y=0):
        q=nd('Math',operation=op); 
        for i,s in enumerate((x,y)):
            if isinstance(s,(int,float)): q.inputs[i].default_value=s
            else: L.new(s,q.inputs[i])
        return q.outputs[0]
    uv=nd('TexCoord').outputs['UV']; sp=nd('SeparateXYZ'); L.new(uv,sp.inputs[0]); u,v=sp.outputs[0],sp.outputs[1]
    line=mth('LESS_THAN',mth('ABSOLUTE',mth('SUBTRACT',mth('FRACT',mth('MULTIPLY',v,dens)),.5)),.2); mp=nd('Mapping'); mp.inputs['Scale'].default_value=(38,dens,1); L.new(uv,mp.inputs[0]); n=nd('TexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=2; L.new(mp.outputs[0],n.inputs[0]); w=mth('GREATER_THAN',n.outputs[0],.5)
    rule=mth('MAXIMUM',mth('LESS_THAN',mth('ABSOLUTE',mth('SUBTRACT',u,.16)),.012),mth('LESS_THAN',mth('ABSOLUTE',mth('SUBTRACT',u,.76)),.01)); mar=mth('MULTIPLY',mth('GREATER_THAN',u,.07),mth('LESS_THAN',u,.93)); f=mth('MULTIPLY',mth('MAXIMUM',mth('MULTIPLY',line,w),rule),mth('MULTIPLY',mar,.8)); mx=nd('Mix',data_type='RGBA'); L.new(f,mx.inputs[0]); L.new(src,mx.inputs[6]); mx.inputs[7].default_value=rgb(ink); L.new(mx.outputs[2],p.inputs['Base Color']); return m
def page(p,w,h,n,m,seed=0,curl=.25,down=(0,0,-1),torn=.25,wind=(0,0,0)):
    """hanging ledger leaf from its top edge centre p, facing n"""
    p,n,d=V(p),U(n),U(down); s=d.cross(n).normalized(); n=s.cross(d); rs=random.Random(seed); c1,c2,ph=rs.uniform(-1,1)*curl,rs.uniform(.2,1)*curl,rs.random()*6; W_=np.array(wind,float); a=[np.array(q) for q in (p,s,n,d)]
    def fn(X,Y): x=(X-.5); r=c2*(x*2)**2*w*.5*Y+c1*np.sin(Y*3+ph)*w*.5*Y+.03*w*np.sin(X*9+Y*6+ph); return a[0]+(x*w)[...,None]*a[1]+r[...,None]*a[2]+(Y*h)[...,None]*a[3]+W_*(Y**2)[...,None]
    def kp(X,Y): e=.55*fbm(np.stack([X*3,X*0,X*0+seed],-1),3,seed)+.5; return (Y<1-torn*np.clip(e,0,1))&~((np.abs(X-.5)>.5-.05*np.clip(vn(np.stack([Y*9,Y*0,X*2+seed],-1),seed),0,1)))
    o=sheet(fn,20,26,m,False,kp,.006); me=o.data; UV=me.uv_layers[0].data; k=np.empty(len(UV)*2); UV.foreach_get('uv',k); k=k.reshape(-1,2)/np.array([3,2]); UV.foreach_set('uv',k.ravel()); return o
def xf(L,p,ex,ey,ez):
    M4=Matrix((U(ex),U(ey),U(ez))).transposed().to_4x4(); M4.translation=V(p)
    for o in L: o.matrix_world=M4@o.matrix_world
from mathutils import Matrix
class grp:
    """objects made in the block are placed by matrix M afterwards"""
    def __init__(s,M=None): s.M=M
    def __enter__(s): s.b=set(bpy.data.objects); s.g=len(GL); return s
    def __exit__(s,*a):
        s.o=[o for o in bpy.data.objects if o not in s.b]
        if s.M is not None:
            for o in s.o: o.matrix_basis=s.M@o.matrix_basis
            for i in range(s.g,len(GL)): q=GL[i]; GL[i]=(s.M@V(q[0]),*q[1:])
def frame(p,z,x=(1,0,0),k=1):
    """matrix with local Z along z, local X near x"""
    z=U(z); x=V(x); x=(x-z*x.dot(z)).normalized(); y=z.cross(x); m=Matrix((x*k,y*k,z*k)).transposed().to_4x4(); m.translation=V(p); return m
def rotM(p,rx=0,ry=0,rz=0,k=1): return Matrix.Translation(V(p))@Euler([math.radians(a) for a in (rx,ry,rz)]).to_matrix().to_4x4()@Matrix.Scale(k,4)
def pivot(p,rx=0,ry=0,rz=0): return rotM(p,rx,ry,rz)@Matrix.Translation(-V(p))
def book(M_,cov,pg,metal,w=.3,h=.4,t=.09,seed=0,clasp=True):
    """closed ledger: local X width, Z height, faces -Y; spine at -X"""
    with grp(M_):
        box((.012,0,0),(w*.95,t*.78,h*.94),pg,bev=.004,dmg=.006,seed=seed,cuts=4)
        for s in (-1,1): box((0,s*t*.45,0),(w,t*.13,h),cov,bev=.008,dmg=.012,seed=seed+s,cuts=6)
        sweep([(-w*.5,0,-h*.5),(-w*.52,0,0),(-w*.5,0,h*.5)],t*.5,cov,flat=(1.05,.6),up=(0,1,0),n=16)
        for z in (-.32,-.1,.12,.34): torus((-w*.5,0,z*h),t*.53,.008,metal,(0,0,1),(0,1,0),(1.05,.65),6,18)
        if clasp:
            for z in (-.27,.27): sweep([(w*.2,-t*.54,z*h),(w*.5,-t*.5,z*h),(w*.54,0,z*h),(w*.5,t*.5,z*h)],.018,metal,flat=(.35,1),up=(0,-1,0),k=8)
        for x,z in ((.4,.42),(.4,-.42),(-.36,.42),(-.36,-.42)): ell((x*w,-t*.52,z*h),(.03,.012,.03),metal,seg=10)
        torus((.02,-t*.53,0),.05,.009,metal,(0,1,0),k=6,n=18)
def lantern(p,s,metal,col='#ffae4a',e=8,light=8,halo=.55,ax=(0,0,1),hs=1):
    """caged ship lantern, ring at the top, p = ring"""
    with grp(frame(p,ax,k=s)):
        G=bpy.data.materials.new('gl'); G.use_nodes=True; q=G.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value=rgb('#ffb45a'); q.inputs['Emission Color'].default_value=rgb(col); q.inputs['Emission Strength'].default_value=e*.32; ell((0,0,-.42),(.15,.15,.2),G,seg=20); ell((0,0,-.45),(.05,.05,.1),glow('#ffe7b0',e),seg=12)
        torus((0,0,0),.06,.016,metal,(0,1,0)); sweep([(0,0,-.05),(0,0,-.1),(0,0,-.17),(0,0,-.2)],[.03,.07,.17,.2],metal,k=20,n=12); sweep([(0,0,-.66),(0,0,-.7),(0,0,-.75)],[.2,.2,.14],metal,k=20,n=8)
        for i in range(6): a=i*math.pi/3; c,d=math.cos(a),math.sin(a); sweep([(c*.18,d*.18,-.19),(c*.205,d*.205,-.42),(c*.18,d*.18,-.67)],.014,metal,k=7)
        for z in (-.32,-.52): torus((0,0,z),.2,.011,metal)
    c=V(p)-U(ax)*.42*s
    if light: pt(c+V((0,-.3*s,-.02)),light*s*s,col,.05)
    if halo: GL.append((c,s*.75*hs,col,halo))
def head(c,m,s=1,jaw=1.,nose=1.,cheek=1.,brow=1.,open_=0,old=0,vox=.0085,eye='#cfe9ea',lit=0,lid=.45,eyecol=None,look=(0,0),mouthdark=None):
    """human head, c = centre between the ears, faces -Y, about .3 tall at s=1. returns skin object"""
    c=V(c); P=lambda x,y,z:c+V((x,y,z))*s; q=lambda *r:tuple(a*s for a in r); L=[ell(P(0,.02,.045),q(.108,.128,.115)),ell(P(0,-.03,-.05),q(.088,.095,.1)),ell(P(0,-.06-.01*open_,-.125-.03*open_),q(.052*jaw,.052,.036))]
    L+=[sweep([P(-.078,-.088,.03),P(-.042,-.118,.043*1),P(0,-.112,.032),P(.042,-.118,.043),P(.078,-.088,.03)],[.014*s,.018*brow*s,.014*s,.018*brow*s,.014*s]),sweep([P(0,-.115,.03),P(0,-.142,-.012),P(0,-.158*(.9+.1*nose),-.038),P(0,-.128,-.052)],[.012*s,.0145*s,.02*nose*s,.012*s])]
    for k in (-1,1): L+=[ell(P(k*.017,-.132,-.044),q(.014,.014,.011)),ell(P(k*.062,-.086,-.028),q(.034,.03,.024*cheek)),sweep([P(k*.052*jaw,-.055,-.132-.03*open_),P(k*.082*jaw,-.01,-.095-.015*open_),P(k*.092,.02,-.03)],[.022*s,.026*s,.02*s]),ell(P(k*.11,.02,-.005),q(.016,.028,.036))]
    z=-.083; L+=[sweep([P(-.036,-.108,z),P(-.012,-.126,z+.006),P(0,-.124,z+.003),P(.012,-.126,z+.006),P(.036,-.108,z)],[.004*s,.009*s,.008*s,.009*s,.004*s]),sweep([P(-.032,-.106,z-.013-.035*open_),P(0,-.124,z-.017-.04*open_),P(.032,-.106,z-.013-.035*open_)],[.004*s,.0105*s,.004*s])]
    h=fuse(L,None,vox*s,3); cu=[ell(P(k*.042,-.128,.006),q(.027,.026,.0155)) for k in (-1,1)]
    if open_: cu.append(ell(P(0,-.12,z-.006-.02*open_),q(.026,.034,.004+.02*open_)))
    cut(h,*cu); disp(h,.012*s*(1+old),.05*s); paint(h,m); ec=M('eyeb',eyecol or '#dfe6da','#a9bdb4',None,0,.15,0,9,.05,wet=1,edge=0,grime=.2); ir=glow(eye,lit) if lit else M('iris',eye,'#1a2a30',None,0,.1,0,9,0,wet=1,edge=0,grime=0)
    for k in (-1,1):
        e=P(k*.042,-.096,.006); ell(e,q(.024,.024,.022),ec,seg=20); d=U((look[0]-k*.0,-1,look[1])); ell(e+d*.0185*s,q(.0105,.0075,.0105),ir,seg=14)
        if not lit: ell(e+d*.0245*s,q(.0045,.003,.0045),M('pup','#06090b','#020304',None,0,.1,0,9,0,wet=1,edge=0,grime=0),seg=10)
        sweep([P(k*.018,-.112,.008+.011*(1-lid)),P(k*.043,-.124,.0165-.012*lid),P(k*.07,-.102,.007+.011*(1-lid))],[.004*s,.0075*s,.004*s],m,k=8); sweep([P(k*.019,-.11,.0),P(k*.043,-.1195,-.009),P(k*.068,-.1,.0)],[.003*s,.005*s,.003*s],m,k=8)
    if open_: ell(P(0,-.085,z-.02),q(.03,.02,.028),glow('#0a1012',0) if not mouthdark else mouthdark,seg=12)
    return h
def hair(pts,m,n=40,L=.3,r=.008,seed=0,fall=(0,0,-1),spread=.05,wave=.03):
    """locks from roots pts [(pos,normal)]"""
    rs=random.Random(seed)
    for i in range(n):
        p,nn=pts[rs.randrange(len(pts))]; p=V(p)+V([rs.gauss(0,.012) for _ in range(3)]); l=L*rs.uniform(.6,1.15); f=U(fall); s=V((rs.gauss(0,1),rs.gauss(0,1),0))*spread; ph=rs.random()*6; q=[p,p+V(nn)*.05*L/.3+f*l*.12,p+V(nn)*.07*L/.3+f*l*.45+s*.4+V((math.sin(ph),math.cos(ph),0))*wave,p+V(nn)*.05+f*l*.75+s*.8-V((math.sin(ph),math.cos(ph),0))*wave,p+V(nn)*.03+f*l+s]; sweep(q,[r*.7,r,r*1.05,r*.7,.0012],m,k=6,n=16,flat=(1,.6))
def boot(s,x,y,m,top=.42,z=0,sole=None,ang=0,k=1,r=1):
    """sea boot with turned cuff; ang turns the toe outwards"""
    with grp(rotM((x,y,z),0,0,ang*s,k)):
        q=fuse([sweep([(0,.0,top),(0,.0,top*.55),(0,.01,.1)],[.1*r,.082*r,.075*r]),sweep([(0,.04,.05),(0,-.07,.055),(0,-.17,.045)],[.066*r,.068*r,.056*r],flat=(.8,1.05),up=(0,0,1)),ell((0,.045,.035),(.055*r,.055*r,.04))],None,.013,3); disp(q,.03,.09); paint(q,m); sweep([(0,.0,top-.05),(0,0,top),(0,0,top+.05)],[.108*r,.122*r,.115*r],m,lump=.15)
        for t in (.18,.27): torus((0,.0,top*t/.42),.083*r,.009,sole or m,(0,.1,1))
def arm(a,e,w,r,cloth,m=None,folds=6,seed=1,depth=.03,tatter=.1,drop=.05,cuff=None,cr_=1.5,upto=.8,inner=None):
    """sleeved arm; returns nothing. cuff = material of a wide turned cuff"""
    a,e,w=V(a),V(e),V(w); sweep([a,e,w],[r*.8,r*.66,r*.42],m or cloth,lump=.05); sleeve([a+(a-e)*.12,a.lerp(e,.5),e,e.lerp(w,.45),e.lerp(w,upto)],[r*1.12,r*1.12,r*1.05,r*.95,r*1.0],cloth,folds,depth,drop,seed,tatter,nu=140,nv=70)
    if cuff:
        d=(w-e).normalized(); p0=e.lerp(w,upto-.32); p1=e.lerp(w,upto+.02); sleeve([p0,p0.lerp(p1,.5),p1],[r*cr_,r*cr_*1.04,r*cr_*1.08],cuff,3,.012,0,seed+3,.0,nu=90,nv=30)
def finish(name,pose,H,cz,turn=18,cx=0,el=13,size=600,k=1.0,extra=None,final_px=None,samples=None,fill=(0,0),amb=None):
    """H world height in frame. renders raw + halo data; post() aligns the pair"""
    px=(final_px or (1240 if size>700 else 820)) if FIN else (560 if size>700 else 420); samples=samples or (64 if FIN else 14); root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    root.rotation_euler=(0,0,math.radians(-turn)); s=H/2.8; rig(2.2*s,k=k); lamp((-.5*s,-4*s,2.2*s),16*k*s*s,'#cfe6e8',3*s,(0,0,1.0*s))
    if extra: extra(root)
    c=cam(H,el=el,cx=cx,cz=cz); bpy.context.view_layer.update(); R=root.matrix_world; f=render(f'rivals/{name}_{pose}',px,samples=samples)
    im=Image.open(f).convert('RGBA'); px=im.width; A=np.asarray(im).astype(np.float32)/255; h=np.zeros(A.shape[:2]+(3,),np.float32); Y,X=np.mgrid[0:px,0:px].astype(np.float32); sc=px/(H*1.06)
    for p,r,col,st in GL:
        w=w2c(bpy.context.scene,c,R@V(p)); d=np.hypot(X-w.x*px,Y-(1-w.y)*px)/(r*sc); C=np.array([int(PAL.get(col,col).lstrip('#')[i:i+2],16)/255 for i in (0,2,4)]); g=np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2; h=1-(1-h)*(1-np.clip(g[...,None]*C*st,0,1))
    np.savez_compressed(f[:-4]+'.npz',h=(h*255).astype(np.uint8)); g=w2c(bpy.context.scene,c,V((0,0,0))); print('ok',name,pose,'ground y',round(1-g.y,3),flush=True)
def post(name,size=600,topfade=0,foot=None,maxw=.95,maxh=.9,sat=1.02,con=.22):
    """one scale and shift for both poses. topfade: fraction of the frame over which ropes dissolve at the top edge"""
    D='/home/claude/gravetide/assets/mon/'; ims=[]; al=[]; H_=[]
    for p in 'ia': A=np.asarray(Image.open(f'{OD}{name}_{p}.png').convert('RGBA')).astype(np.float32)/255; ims.append(A); al.append(A[...,3]); H_.append(np.load(f'{OD}{name}_{p}.npz')['h'].astype(np.float32)/255)
    px=max(a.shape[0] for a in ims); up=lambda x,q:np.stack([np.asarray(Image.fromarray(x[...,i]).resize((q,q),Image.BICUBIC)) for i in range(x.shape[-1])],-1); ims=[a if a.shape[0]==px else up(a,px) for a in ims]; H_=[h if h.shape[0]==px else up(h,px) for h in H_]; al=[a[...,3] for a in ims]; bb=[]
    for a in al: y=np.where((a>.15).sum(1)>1)[0]; x=np.where((a>.15).sum(0)>1)[0]; bb.append((x.min(),y.min(),x.max(),y.max())); print(name,'raw',[round(float(v)/px,3) for v in bb[-1]],'CLIPPED' if (min(bb[-1][0],bb[-1][3] and bb[-1][1] if not topfade else 9)<2 or max(bb[-1][2:])>px-3) else '')
    ft=(foot*px) if foot else np.where((al[0]>.5).sum(1)>px*.004)[0].max(); Lx=min(b[0] for b in bb); Rx=max(b[2] for b in bb); T=0 if topfade else min(b[1] for b in bb); B=max(b[3] for b in bb); S=min((.94 if topfade else maxh)*size/(ft-T),maxw*size/(Rx-Lx),.045*size/(B-ft) if B>ft else 99); W=size/S; half=maxw/2*W; ix=(bb[0][0]+bb[0][2])/2; cx=min(max(ix,Rx-half),Lx+half); x0=cx-W/2; y0=ft-.94*W; out=[]; t=np.arange(size); e1=np.clip(np.minimum(t,size-1-t)/(size*.07),0,1); e1=e1*e1*(3-2*e1); ed=np.minimum.outer(e1,e1)
    for A,h in zip(ims,H_):
        a=A[...,3:]; pm=np.concatenate([A[...,:3]*a,a,h],-1); ss_=3 if W<px*1.0 else 2; ch=[np.asarray(Image.fromarray(pm[...,i]).transform((size*2,size*2),Image.AFFINE,(W/size/2,0,x0,0,W/size/2,y0),Image.BICUBIC).resize((size,size),Image.LANCZOS)) for i in range(7)]; q=np.clip(np.stack(ch,-1),0,1); a=q[...,3:4]; col=np.clip(q[...,:3]/np.maximum(a,1e-3),0,1); h=q[...,4:]
        k=np.clip((col[...,0]-.74)/.2,0,1)*np.clip((col[...,0]-col[...,2])/.1-.3,0,1); col[...,2]*=1-k*.5; col[...,1]*=1-k*{'r_twins':0,'r_magistrate':.24}.get(name,.12)  # AgX bleaches lamplight; pull it back to amber
        if name=='r_widow': k=np.clip((col[...,2]-.72)/.2,0,1)*np.clip((col[...,2]-col[...,1])/.06,0,1); col[...,1]*=1-.42*k; col[...,0]*=1-.16*k
        col=col**.93; col=col+(col*col*(3-2*col)-col)*con; g=col.mean(-1,keepdims=True); col=np.clip(g+(col-g)*sat,0,1); fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); q8=Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(size/37,14,0)).filter(ImageFilter.UnsharpMask(1.0,40,1)); col=np.asarray(q8).astype(np.float32)/255
        if topfade: f=ss(.012,topfade,(np.arange(size)/size))[:,None,None]; a=a*f
        h=h*ed[...,None]; pm=1-(1-col*a)*(1-h*(.85-.5*a)); ha=h.max(-1,keepdims=True)*.85; na=1-(1-a)*(1-ha); c=np.clip(pm/np.maximum(na,1e-3),0,1); out.append(Image.fromarray((np.concatenate([c,na],-1)*255+.5).astype(np.uint8)))
    if FIN:
        for im,s in zip(out,('','_a')): im.save(f'{D}{name}{s}.webp',quality=88,method=6)
    q=560; Wd=Image.new('RGB',(q*2+190,q),'#2c5a5c')
    for i,im in enumerate(out):
        t=im.resize((q,q),Image.LANCZOS); Wd.paste(t,(q*i,0),t)
        for j,z in enumerate((150,80)): t=im.resize((z,z),Image.LANCZOS); Wd.paste(t,(q*2+20,10+i*270+j*165),t)
    Wd.save(f'{OD}{name}_sheet.png'); print(name,'scale',round(S*px/size,3),[ [round(v/size,3) for v in o.getchannel('A').point(lambda x:255*(x>25)).getbbox()] for o in out])
def grip(w,d,ax,m,size=1,claw=None,r=1,curl=1.2,flip=1):
    """fist closed round a shaft running along ax; returns the shaft centre"""
    d=U(d); ax=U(ax); ax=(ax-d*ax.dot(d)).normalized(); pn=ax.cross(d)*flip; hand(w,d,pn,m,size,curl,claw,.12,1,r=r); return V(w)+d*.15*size+pn*.05*size
def lathe(M_,prof,m,nu=96,nv=120,thick=.02,rel=None,keep=None):
    """prof [(z,r)] smoothed; rel(U,W)->extra radius"""
    P=np.array(prof,float)
    with grp(M_):
        def fn(X,Y): D=cr(P,300); i=np.clip((Y*299).round().astype(int),0,299); r=D[i,1]+(rel(X,D[i,0]) if rel else 0); a=X*2*np.pi; return np.stack([np.sin(a)*r,-np.cos(a)*r,D[i,0]],-1)
        o=sheet(fn,nu,nv,m,True,keep,thick)
    return o
def cuff(e,w,t0,t1,r0,r1,m,trim=None,thick=.022,flare=1.0):
    """wide turned cuff, unbroken, with piping at both edges"""
    e,w=V(e),V(w); d=(w-e).normalized(); a,b=e.lerp(w,t0),e.lerp(w,t1); L=(b-a).length
    lathe(frame(a,d),[(0,r0*.86),(.02*L,r0),(L*.5,(r0+r1)*.5),(L*.97,r1),(L,r1*.97),(L*.9,r1*.8)],m,60,30,thick,lambda X,z:.02*r1/.3*fbm(np.stack([np.sin(X*6.28)*2,np.cos(X*6.28)*2,z*3],-1),3,4))
    if trim:
        for t,r in ((t0+.03*(t1-t0),r0*1.02),(t1-.04*(t1-t0),r1*1.03)): torus(e.lerp(w,t),r,.05*r1+.004,trim,d,k=8,n=36)
def openbook(M_,cov,pg,metal,w=.3,h=.4,ang=22):
    """open ledger facing -Y"""
    with grp(M_):
        for s in (-1,1):
            with grp(rotM((0,0,0),0,0,-s*ang)):
                box((s*w*.5,.03,0),(w,.02,h),cov,bev=.006,dmg=.01,seed=3+s); 
                def fn(X,Y,s=s): x=X*w*.95; return np.stack([s*x,-.012-.055*np.sin(np.clip(X*1.05,0,1)*np.pi)**.6*(1-.4*X),(.5-Y)*h*.93],-1)
                o=sheet(fn,24,8,pg,False,None,.004); u=o.data.uv_layers[0].data; k=np.empty(len(u)*2); u.foreach_get('uv',k); k=k.reshape(-1,2)/np.array([3,2]); u.foreach_set('uv',k.ravel()); box((s*w*.48,.0,0),(w*.9,.05,h*.92),pg,bev=.004,dmg=.006,seed=5,cuts=3)
