"""props toolkit: the roster3 sculpting library plus rocks, hulls, crystals, fungus, a buried base and the 384 px finish. Everything that stands on the shore of 5.0 is made with it."""
import sys
_p='/home/claude/studio/art/roster3/r3.py'; exec(compile(open(_p).read(),_p,'exec'),globals())
OP=OUT+'/props/'; os.makedirs(OP,exist_ok=True); FIN='final' in sys.argv; Rn=random.Random
def rock(p,s,m,seed=0,planes=16,rgh=.07,sub=6,rot=(0,0,0),hard=.03):
    """boulder: a ball shaved by random planes, then weathered. s = half sizes"""
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); D=np.array([v.co[:] for v in bm.verts]); F=[[v.index for v in f.verts] for f in bm.faces]; bm.free(); rs=np.random.RandomState(seed); N=rs.normal(size=(planes,3)); N/=np.linalg.norm(N,axis=1)[:,None]; h=rs.uniform(.62,.95,planes)
    r=h/np.maximum(D@N.T,.05); r=np.minimum(r,1.15); k=1/hard; rr=-np.log(np.exp(-k*r).sum(1)+np.exp(-k*1.12))/k; X=D*rr[:,None]; X*=(1+rgh*fbm(X*2.4,4,seed)+rgh*.45*-np.abs(fbm(X*5,3,seed+9)))[:,None]; X=X*np.array(s)
    R=np.array(Euler([math.radians(a) for a in rot]).to_matrix()); return mesh(X@R.T+np.array(p,float),F,m,np.zeros((len(X),2)),name='rock')
def pebbles(n,m,R=1.1,ry=.7,size=.07,seed=1,front=True):
    rs=Rn(seed); ms=m if isinstance(m,list) else [m]
    for i in range(n): a=rs.uniform(-1.9,1.9) if front else rs.uniform(-3.1,3.1); k=rs.uniform(.86,1.08); s=size*rs.uniform(.45,1.3); rock((math.sin(a)*R*k,-math.cos(a)*ry*k,s*.25),(s*1.25,s,s*.7),ms[i%len(ms)],seed*50+i,9,.05,3)
def crystal(p,d,L,w,mt,seed=0,k=6,tip=.3,bev=.0065):
    """hexagonal shard with a leaning point; edges take their own bright material. mt=(face,edge)"""
    rs=np.random.RandomState(seed); p,d=V(p),U(d); u=d.orthogonal().normalized(); v=d.cross(u); a=np.linspace(0,2*np.pi,k,endpoint=False)+rs.uniform(-.22,.22,k)+rs.rand()*6; rr=w*rs.uniform(.8,1.1,k); f=lambda t,s,j:p+d*(L*t)+(u*math.cos(a[j])+v*math.sin(a[j]))*(rr[j]*s); P=[f(-.05,.72,j) for j in range(k)]+[f(1-tip+rs.uniform(-.09,.09),1.0,j) for j in range(k)]; q=rs.uniform(-.25,.25,2)*w; P.append(p+d*L+u*q[0]+v*q[1])
    F=[[j,(j+1)%k,k+(j+1)%k,k+j] for j in range(k)]+[[k+j,k+(j+1)%k,2*k] for j in range(k)]+[list(range(k))[::-1]]; o=mesh([x[:] for x in P],F,mt[0],None,False,'cry'); o.data.materials.append(mt[1]); b=o.modifiers.new('b','BEVEL'); b.width=min(bev,w*.14); b.segments=1; b.limit_method='ANGLE'; b.angle_limit=.3; b.material=1; return o
def glassM(col,deep,edge,e=.35):
    """clouded sea glass: dark heart, lit rim"""
    def one(n,c,em,es,ro):
        m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.6; no.inputs['Detail'].default_value=6; no.inputs['Distortion'].default_value=1.4; L.new(tc.outputs['Object'],no.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.66; r.color_ramp.elements[0].color=rgb(deep if n=='gf' else c); r.color_ramp.elements[1].color=rgb(c); L.new(no.outputs[0],r.inputs[0]); sx=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sx.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.0; mr.inputs['From Max'].default_value=.85; mr.inputs['To Min'].default_value=.22; L.new(sx.outputs[2],mr.inputs[0]); vm=N.new('ShaderNodeVectorMath'); vm.operation='SCALE'; L.new(r.outputs[0],vm.inputs[0]); L.new(mr.outputs[0],vm.inputs['Scale']); L.new(vm.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=ro; p.inputs['Emission Strength'].default_value=es; p.inputs['Coat Weight'].default_value=.6; p.inputs['Coat Roughness'].default_value=.06; p.inputs['Transmission Weight'].default_value=.25 if n=='gf' else 0; L.new(vm.outputs[0],p.inputs['Emission Color']) if n=='gf' else p.inputs['Emission Color'].__setattr__('default_value',rgb(em))
        return m
    return one('gf',col,col,e,.12),one('ge',edge,edge,e*.55,.2)
def crackle(m,col='#ff5410',s=3.2,w=.026,es=4.2,cover=.5,black=None):
    """hot cracks through a stone material; cover 0..1 = how much of it still burns"""
    N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); wn=N.new('ShaderNodeTexNoise'); wn.inputs['Scale'].default_value=s*1.2; wn.inputs['Detail'].default_value=4; L.new(tc.outputs['Object'],wn.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[0].default_value=.16; L.new(tc.outputs['Object'],mx.inputs[6]); L.new(wn.outputs[1],mx.inputs[7]); vo=N.new('ShaderNodeTexVoronoi'); vo.feature='DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value=s; L.new(mx.outputs[2],vo.inputs[0])
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=0; e[0].color=(1,1,1,1); e[1].position=w*2.2; e[1].color=(0,0,0,1); q=e.new(w*.7); q.color=(.42,.42,.42,1); L.new(vo.outputs[0],r.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.7; n.inputs['Detail'].default_value=3; L.new(tc.outputs['Object'],n.inputs[0]); r2=N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=1-cover-.05; r2.color_ramp.elements[1].position=1-cover+.09; L.new(n.outputs[0],r2.inputs[0]); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(r.outputs[0],mu.inputs[0]); L.new(r2.outputs[0],mu.inputs[1]); m3=N.new('ShaderNodeMath'); m3.operation='MULTIPLY'; m3.inputs[1].default_value=es; L.new(mu.outputs[0],m3.inputs[0]); p.inputs['Emission Color'].default_value=rgb(col); L.new(m3.outputs[0],p.inputs['Emission Strength']); return m
def fireM(es=2.6,sc=3.2,name='fireM'):
    """banked fire: red heart to amber, never white"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=1.2; L.new(tc.outputs['Object'],n.inputs[0]); r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.33; e[0].color=rgb('#5a0e04'); e[1].position=.7; e[1].color=rgb('#ffa52e'); q=e.new(.5); q.color=rgb('#ff4c0a'); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Base Color'].default_value=rgb('#2a0a04'); p.inputs['Emission Strength'].default_value=es; return m
def post_(x,y,r,h,m,seed=0,lean=(0,0),cap=None,band=None,broken=0,z=-.1):
    """driven timber pile, split and worn at the top"""
    rs=Rn(seed); o=sweep([(x,y,z),(x+lean[0]*.5,y+lean[1]*.5,h*.5),(x+lean[0],y+lean[1],h)],[r*1.04,r,r*.96],m,n=70,k=40,lump=.1,seed=seed,up=(0,1,0)); me=o.data; C=V((x+lean[0],y+lean[1],0))
    for v in me.vertices:
        a=math.atan2(v.co.x-x,v.co.y-y); g=abs(noise.noise(V((math.cos(a)*4,math.sin(a)*4,seed+v.co.z*.4)))); f=1-.16*max(0,.22-g)/.22; cx,cy=x+lean[0]*v.co.z/h,y+lean[1]*v.co.z/h; v.co.x=cx+(v.co.x-cx)*f; v.co.y=cy+(v.co.y-cy)*f
        if broken and v.co.z>h*.7: v.co.z+=broken*(noise.noise(V((v.co.x*9,v.co.y*9,seed)))-.1)*((v.co.z-h*.7)/(h*.3))
    if band: [torus((x+lean[0]*t,y+lean[1]*t,h*t),r*1.03,.026,band,(lean[0],lean[1],h),k=8,n=40) for t in (band and (.86,))]
    return o
def cap_(p,r,h,m,stem=None,under=None,ax=(0,0,1),seed=0,sh=1,spots=None,rim=.18,k=1.0):
    """mushroom: domed cap with a curled lip and gills"""
    F=frame(p,ax); w=lambda X,z:r*.1*fbm(np.stack([np.sin(X*6.283)*1.5,np.cos(X*6.283)*1.5,z*3],-1),3,seed)-r*.035*np.abs(np.sin(X*6.283*13+np.sin(X*19)))**.5*(z<h*.55)
    lathe(F,[(h,.01),(h*.97,r*.3),(h*.82,r*.62),(h*.5,r*.9),(h*.12,r*1.02),(-h*rim*.4,r*1.0),(-h*rim,r*.93)],m,80,60,.02*k,w); 
    if under: lathe(F,[(-h*rim*.8,r*.95),(h*.0,r*.7),(h*.12,r*.35),(h*.05,r*.12)],under,120,24,.006,lambda X,z:r*.0+.02*r*np.sin(X*6.283*30))
    if spots:
        rs=Rn(seed)
        for i in range(9): a=rs.random()*6.28; q=rs.uniform(.15,.85); z=h*(1-q**2.3)*.97; ell(F@V((math.cos(a)*r*q,math.sin(a)*r*q,z)),(r*.09*rs.uniform(.5,1.4),)*3,spots,seg=12)
    return F
def bury(z=0):
    """whatever is under the ground is cut away"""
    dg=bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        Mw=o.matrix_world; bb=[(Mw@V(c)).z for c in o.bound_box]
        if min(bb)>=z-.004: continue
        if max(bb)<=z: bpy.data.objects.remove(o); continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me; bm=bmesh.new(); bm.from_mesh(me); inv=Mw.inverted(); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=inv@V((0,0,z)),plane_no=(Mw.transposed()@V((0,0,1,0))).to_3d().normalized(),clear_inner=True); bm.to_mesh(me); bm.free()
def shoot2(name,W=2.3,H=1.9,turn=20,el=16,k=1.0,cx=0,ground='#1a2c2e',fill=0,rim=None):
    """house rig over an unseen wet floor that darkens and lights the base; raw picture and halo kept apart"""
    px=500 if FIN else 340; smp=28 if FIN else 14; bury(); root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    root.rotation_euler=(0,0,math.radians(-turn)); rig(2.2,k=k*1.05); lamp((-.5,-4,2.2),(18+fill)*k,'#cfe6e8',3,(0,0,.8))
    if rim: lamp((2.2,1.6,1.4),160,rim,1.2,(0,0,.6))
    bpy.ops.mesh.primitive_plane_add(size=9,location=(0,0,-.004)); g=bpy.context.object; g.visible_camera=False; paint(g,mat('floor',ground,rough=.45,ao=False,bump=0))
    S=max(W,H)*1.22; c=cam(S,el=el,cx=cx,cz=H*.46); bpy.context.view_layer.update(); R=root.matrix_world; f=render(f'props/{name}',px,samples=smp); h=np.zeros((px,px,3),np.float32); Y,X=np.mgrid[0:px,0:px].astype(np.float32); s=px/(S*1.06)
    for p,r,col,st in GL:
        w=w2c(bpy.context.scene,c,R@V(p)); d=np.hypot(X-w.x*px,Y-(1-w.y)*px)/(r*s); C=np.array([int(PAL.get(col,col).lstrip('#')[i:i+2],16)/255 for i in (0,2,4)]); q=np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2; h=1-(1-h)*(1-np.clip(q[...,None]*C*st,0,1))
    Image.fromarray((h*255).astype(np.uint8)).save(f[:-4]+'_h.png'); print('ok',name,flush=True)
def grade(name,Q=384,maxw=.95,maxh=.8,sat=1.02,con=.24,amber=1,base=.88,lock=None):
    """creB grade; the base stands at 88% of the height. lock=(scale,cx,ft) keeps two states of one thing aligned"""
    r=Image.open(f'{OP}{name}.png').convert('RGBA'); px=r.width; g=Image.open(f'{OP}{name}_h.png').resize((px,px),3); a=np.asarray(r.getchannel('A')); y=np.where((a>60).sum(1)>2)[0]; x=np.where((a>60).sum(0)>2)[0]; L,T,Rr,B=x.min(),y.min(),x.max(),y.max()
    if min(L,T)<2 or max(Rr,B)>px-3: print('CLIPPED',name,L,T,Rr,B)
    ft=np.where((a>128).sum(1)>px*.02)[0].max(); S=min(maxh*Q/(ft-T),maxw*Q/(Rr-L)); cx=(L+Rr)/2
    if lock: S,cx,ft=[v*k for v,k in zip(lock,(1/px,px,px))]
    W=Q/S; x0=cx-W/2; y0=ft-base*W; t=np.arange(Q); e=np.clip(np.minimum(t,Q-1-t)/30,0,1); e=e*e*(3-2*e); ed=np.minimum.outer(e,e)
    A=np.asarray(r).astype(np.float32)/255; h=np.asarray(g.convert('RGB')).astype(np.float32)/255; pm=np.concatenate([A[...,:3]*A[...,3:],A[...,3:],h],-1); ch=[np.asarray(Image.fromarray(pm[...,i]).transform((Q*3,Q*3),Image.AFFINE,(W/Q/3,0,x0,0,W/Q/3,y0),Image.BICUBIC).resize((Q,Q),Image.LANCZOS)) for i in range(7)]; q=np.clip(np.stack(ch,-1),0,1); a=q[...,3:4]; col=np.clip(q[...,:3]/np.maximum(a,1e-3),0,1); h=q[...,4:]*ed[...,None]
    k=np.clip((col[...,0]-.74)/.2,0,1)*np.clip((col[...,0]-col[...,2])/.1-.3,0,1)*amber; col[...,2]*=1-k*.45; col[...,1]*=1-k*.1
    col=1-(1-col)*(1-h*.45); col=col**.95; col=col+(col*col*(3-2*col)-col)*con; m=col.mean(-1,keepdims=True); col=np.clip(m+(col-m)*sat,0,1); fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); col=np.asarray(Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(12,14,0)).filter(ImageFilter.UnsharpMask(.9,40,1))).astype(np.float32)/255
    ha=h.max(-1,keepdims=True)*.9*(1-a); na=1-(1-a)*(1-ha); c=np.clip((col*a+h*(1-a)*.95)/np.maximum(na,1e-3),0,1); c[na[...,0]<.004]=0; im=Image.fromarray((np.concatenate([c,na],-1)*255+.5).astype(np.uint8)); im.save(f'{OP}{name}_g.png')
    if FIN: im.save(f'/home/claude/gravetide/assets/prop/{name}.webp',quality=86,method=6,alpha_quality=92)
    return S*px,cx/px,ft/px
def stones():
    """the shared shelf plus this shore's stones"""
    G=mats(); G.update(
    mst=M('mst','#8f9a8c','#3a4745','#55683a',.5,.5,0,3.2,.8,top='#5f7a3e',topamt=.38,edge=.8,wet=.45,streak=.3,streakc='#c9d2bd'),
    mud=M('mud','#5a5f4c','#232c2a',None,0,.35,0,4,.7,wet=.7,edge=.3), slag=M('slag','#5a4a48','#17171c','#7c3a28',.3,.42,.15,3.4,.9,wet=.35,edge=.95,edgec='#e8b9a0'),
    nst=M('nst','#a9b3ba','#4a5866','#5a7a78',.35,.55,0,3,.55,edge=.95,edgec='#f2f4ee',wet=.3,streak=.35,streakc='#dfe6e2'), nst2=M('nst2','#8b97a3','#39465a','#4e6a5a',.4,.55,0,3,.6,edge=.9,wet=.3,streak=.25),
    bark=M('bark','#7a6470','#261d2b','#4d5a44',.4,.6,0,5,1.0,st=(2.2,2.2,.6),edge=.95,edgec='#e2c8c8',wet=.4), heart=M('heart','#b08a78','#4c3340',None,0,.6,0,6,.7,edge=.6),
    sand=M('sand','#b89a70','#5e4836',None,0,.65,0,3.5,.6,wet=.25,edge=.3), sst=M('sst','#b39a7a','#574334','#7a6a4a',.4,.6,0,3.2,.8,edge=.9,wet=.25,streak=.3),
    rst=M('rst','#6d8a92','#1f3a48','#7a4a58',.45,.45,0,3.4,.8,edge=.8,wet=.6,top='#3f8a86',topamt=.25),
    salt=M('salt','#fbf6ea','#b8c4c0',None,0,.6,0,16,.8,edge=.3,wet=.3), wax=M('wax','#f3e3bd','#b99a68',None,0,.45,0,8,.3,sss=.2,edge=.3),
    red=M('red','#b8402c','#4a1a18','#8a5a34',.5,.45,.1,4,.6,wet=.3,streak=.5,streakc='#d8b48a',edge=.9,edgec='#ffd2a0'), wht=M('wht','#e6e2d2','#9aa39a','#7a5a40',.35,.5,0,5,.6,wet=.3,streak=.45,streakc='#7a5136',edge=.8), sea=M('sea','#4f8f92','#1f4a52','#7a6248',.45,.45,0,5,.6,wet=.35,streak=.45,streakc='#c9d8cc',edge=.95,edgec='#f0ead2'),
    brick=M('brick','#a5583e','#4a241f','#2a2426',.45,.7,0,7,.7,edge=.8,edgec='#f0b890',wet=.2)); return G
def candle(p,h,r,m,seed=0,lit=True,halo=.5):
    p=V(p); sweep([p,p+V((0,0,h*.5)),p+V((.0,0,h))],[r*1.25,r,r*.92],m,k=14,lump=.12,seed=seed); rs=Rn(seed)
    for i in range(4): a=rs.random()*6.28; q=V((math.cos(a)*r*.9,math.sin(a)*r*.9,0)); sweep([p+q+V((0,0,h)),p+q*1.1+V((0,0,h*rs.uniform(.3,.7)))],[r*.25,r*.32],m,k=7)
    if lit: c=p+V((0,0,h+r*1.5)); sweep([c-V((0,0,r*1.2)),c-V((0,0,r*.2)),c+V((0,0,r*2.6))],[r*.25,r*.62,.002],glow('#ffb347',7),k=12); GL.append((c,r*7+.05,'#ffae4a',halo)); pt(c+V((0,-r*2,r)),.9,'#ffa040',.03)
def weeds(ps,m,seed=0,L=(.2,.4),w=.03,d=(0,0,-1)):
    rs=Rn(seed)
    for i,p in enumerate(ps): kelp(p,rs.uniform(*L),m[i%len(m)] if isinstance(m,list) else m,w,seed*31+i,.05,d)
def grass(n,m,R=1.05,ry=.6,h=.3,seed=0,arc=1.8):
    rs=Rn(seed)
    for i in range(n):
        a=rs.uniform(-arc,arc); k=rs.uniform(.85,1.05); x,y=math.sin(a)*R*k,-math.cos(a)*ry*k
        for j in range(4): q=rs.uniform(-.13,.13); H=h*rs.uniform(.5,1.1); sweep([(x,y,-.02),(x+q*.3,y,H*.6),(x+q*1.6,y-.03,H)],[.014,.012,.002],m,k=5,n=12,flat=(1,.35))
