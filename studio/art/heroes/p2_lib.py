"""heroes seen from behind (Tallyman, Smuggler): the rivals toolkit plus one finish and one post anchored on the feet"""
import sys; sys.path.insert(0,'/home/claude/studio')
import kit
A_='/home/claude/studio/art/'; OUT_='/tmp/p2out'
_c=open(A_+'rivals/rl.py').read().replace('/home/claude/studio/creB/lib.py',A_+'creB/lib.py')
exec(compile(_c,'rl.py','exec'),globals())
kit.OUT=OUT_; FIN='final' in sys.argv; MON='/home/claude/gravetide/assets/mon/'
def shaft(c,d,ax,m,size=1.35,flip=1,nail=None,r=1.12):
    """fist closed round a shaft whose centre is c; returns the wrist"""
    c=V(c); d=U(d); ax=U(ax); a=(ax-d*ax.dot(d)).normalized(); pn=a.cross(d)*flip; w=c-d*.15*size-pn*.05*size; hand(w,d,pn,m,size,1.2,nail,.12,1,r=r); return w
def flatblade(P,W,T,m,up,n=90,edge=None,seed=0,nick=.0):
    """single-edged blade: P centre line, W full widths, T spine thickness, up = the side the edge is on"""
    D=cr(np.c_[np.array([tuple(p) for p in P],float),W,T],n); C=D[:,:3]; Tn=np.gradient(C,axis=0); Tn/=np.linalg.norm(Tn,axis=1)[:,None]; u=np.array(U(up)); E=u-Tn*(Tn@u)[:,None]; E/=np.linalg.norm(E,axis=1)[:,None]; N=np.cross(Tn,E); w=np.maximum(D[:,3],.002); t=np.maximum(D[:,4],.001)
    nk=nick*np.clip(vn(np.stack([np.arange(n)*.35,np.zeros(n),np.zeros(n)+seed],-1),seed)-.2,0,1); sec=[(-.5,.5),(-.46,.9),(-.2,1),(.12,.8),(.14,.62),(.5,0),(.14,-.62),(.12,-.8),(-.2,-1),(-.46,-.9),(-.5,-.5)]; k=len(sec)
    X=np.stack([C+E*((s-(nk if s==.5 else 0))*w)[:,None]+N*(h*t)[:,None]*.5 for s,h in sec],1); F=[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(n-1) for j in range(k)]+[list(range(k)),[(n-1)*k+j for j in range(k)][::-1]]
    o=mesh(X.reshape(-1,3),F,m,np.zeros((n*k,2)),smooth=False)
    if edge: sweep(X[int(n*.05):-1,5]-E[int(n*.05):-1]*.004,edge[1],edge[0],n=n,k=5)
    return o,X
def finish2(name,pose,H,cz,face=157,el=13,k=1.0,cx=0,extra=None,samples=None,px=None):
    """turned so the figure walks away from us and a little to our right; lights stay with the camera"""
    px=px or (800 if FIN else 400); root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    root.rotation_euler=(0,0,math.radians(face)); s=H/2.8; rig(2.2*s,k=k); lamp((-.5*s,-4*s,2.2*s),16*k*s*s,'#cfe6e8',3*s,(0,0,1.0*s))
    if extra: extra(root)
    c=cam(H,el=el,cx=cx,cz=cz); bpy.context.view_layer.update(); R=root.matrix_world; f=render(f'{name}_{pose}',px,samples=samples or (60 if FIN else 14)); sc=px/(H*1.06); g=w2c(bpy.context.scene,c,V((0,0,0))); L=[]
    for p,r,col,st in GL: w=w2c(bpy.context.scene,c,R@V(p)); L.append((w.x,1-w.y,r/(H*1.06),*[int(PAL.get(col,col).lstrip('#')[i:i+2],16)/255 for i in (0,2,4)],st))
    np.savez(f[:-4]+'.npz',L=np.array(L).reshape(-1,7),g=np.array([g.x,1-g.y])); print('ok',name,pose,flush=True)
def post2(name,size=448,h=.85,foot=.012,sat=1.02,con=.22,save=True,scale=None,shift=0,amber=.12):
    """one scale and one anchor (the feet) for both poses. foot: how far the soles fall below the ground origin, in frames"""
    Q=[Image.open(f'{OUT_}/{name}_{p}.png').convert('RGBA') for p in 'ia']; Z=[np.load(f'{OUT_}/{name}_{p}.npz') for p in 'ia']; out=[]; px=Q[0].width; a=np.asarray(Q[0])[...,3]; ys=np.where((a>60).sum(1)>1)[0]; top,bot=ys.min(),ys.max(); S=scale or h*size/(bot-top); fy=bot/px-Z[0]['g'][1]
    for im,z in zip(Q,Z):
        q=im.width; s=S*px/q; W=size/s; gx=z['g'][0]*q; gy=(z['g'][1]+fy)*q; x0=gx-W*(.5+shift); y0=gy-.94*W; A=np.asarray(im).astype(np.float32)/255; al=A[...,3:]; pm=np.concatenate([A[...,:3]*al,al],-1); b=np.where(al[...,0]>.15); print(name,'px x %.2f..%.2f y %.2f..%.2f'%tuple(v/size for v in ((b[1].min()-x0)*s,(b[1].max()-x0)*s,(b[0].min()-y0)*s,(b[0].max()-y0)*s)))
        if min(b[1].min(),b[0].min())<2 or max(b[1].max(),b[0].max())>q-3: print('  CLIPPED IN RENDER')
        t=np.clip(np.stack([np.asarray(Image.fromarray(pm[...,i]).transform((size*3,size*3),Image.AFFINE,(W/size/3,0,x0,0,W/size/3,y0),Image.BICUBIC).resize((size,size),Image.LANCZOS)) for i in range(4)],-1),0,1); a=t[...,3:]; col=np.clip(t[...,:3]/np.maximum(a,1e-3),0,1)
        k=np.clip((col[...,0]-.74)/.2,0,1)*np.clip((col[...,0]-col[...,2])/.1-.3,0,1); col[...,2]*=1-k*.5; col[...,1]*=1-k*amber
        col=col**.93; col=col+(col*col*(3-2*col)-col)*con; g=col.mean(-1,keepdims=True); col=np.clip(g+(col-g)*sat,0,1); fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); col=np.asarray(Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(size/37,14,0)).filter(ImageFilter.UnsharpMask(1.0,40,1))).astype(np.float32)/255
        if name=='h_reaver': # the tone curve greys the cut tally; bring it back to live coral
            Y,X=np.mgrid[0:size,0:size].astype(np.float32); x,y,r=z['L'][0][:3]; near=np.clip(1.3-np.hypot(X-(x*q-x0)*s,Y-(y*q-y0)*s)/(r*q*s*.62),0,1)**.4; sat_=(col[...,0]-col[...,2])/np.maximum(col[...,0],.05); m_=(ss(.56,.70,sat_)*ss(.38,.55,col[...,0])*near)[...,None]; col=col*(1-m_)+np.clip(np.array([1.0,.33,.20])*(.62+.5*col[...,:1]),0,1)*m_
        Y,X=np.mgrid[0:size,0:size].astype(np.float32); h_=np.zeros((size,size,3),np.float32)
        for x,y,r,R_,G_,B_,st in z['L']: d=np.hypot(X-(x*q-x0)*s,Y-(y*q-y0)*s)/(r*q*s); g=np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2; h_=1-(1-h_)*(1-np.clip(g[...,None]*np.array([R_,G_,B_])*st,0,1))
        e=np.clip(np.minimum(np.arange(size),size-1-np.arange(size))/(size*.07),0,1); e=e*e*(3-2*e); h_=h_*np.minimum.outer(e,e)[...,None]; P=1-(1-col*a)*(1-h_*(.85-.5*a)); ha=h_.max(-1,keepdims=True)*.85; na=1-(1-a)*(1-ha); out.append(Image.fromarray((np.concatenate([np.clip(P/np.maximum(na,1e-3),0,1),na],-1)*255+.5).astype(np.uint8)))
    if save:
        for im,s in zip(out,('','_a')): im.save(f'{MON}{name}{s}.webp',quality=88,method=6)
    for im,s in zip(out,'ia'): im.save(f'{OUT_}/{name}_{s}_p.png')
    sheet2(name,out); return out
def sheet2(name,out,ref=('husk','brute')):
    q=600; W=Image.new('RGB',(q*2+330,q),'#16252a'); D=[Image.open(f'{MON}{r}.webp').convert('RGBA') for r in ref]
    for i,im in enumerate(out): t=im.resize((q,q),Image.LANCZOS); W.paste(t,(q*i,0),t)
    for j,im in enumerate([D[0],*out,D[1]]):
        t=im.resize((70,70),Image.LANCZOS); W.paste(t,(q*2+10+j*78,10),t); u=t.resize((160,160),Image.BICUBIC); W.paste(u,(q*2+5+(j%2)*160,100+(j//2)*170),u); m=Image.new('RGBA',(70,70),'#e8e2d0'); W.paste(m,(q*2+10+j*78,470),t.getchannel('A'))
    W.save(f'{OUT_}/{name}_sheet.png')
def go(name,build,**k):
    """python3 p2_x.py i a post [final]"""
    for p in 'ia':
        if p in sys.argv: build(p)
    if 'post' in sys.argv: post2(name,**k)
def ember_(name,col,s=1.0):
    """light with no lit surface under it, so the colour stays its own"""
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Roughness'].default_value=.3; p.inputs['Emission Color'].default_value=rgb(col); p.inputs['Emission Strength'].default_value=s; return m
def tallboot(s,x,y,m,trim,ang=10,k=1.1,top=.62,r=1.,sole=None):
    boot(s,x,y,m,.36/k*1.0,0,sole or trim,ang,k,r); lathe(rotM((x,y,0)),[(.3,.095*r*k),(.4,.1*r*k),(top-.13,.115*r*k),(top-.12,.14*r*k),(top-.02,.155*r*k),(top,.15*r*k),(top-.03,.12*r*k)],m,60,50,.014,lambda A,B:.01*fbm(np.stack([np.sin(A*6.28)*2,np.cos(A*6.28)*2,B*3],-1),3,4)); torus((x,y,.36),.108*r*k,.012,trim,(0,.1,1))
