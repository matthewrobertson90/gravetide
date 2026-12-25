"""heroes seen from behind: the rivals toolkit with a back-view finish. Model faces -Y, so on screen LEFT = model +X.
run: python3 p1_pyre.py i|a [final]; python3 p1_post.py h_pyre [final]"""
import sys,importlib.util,types
S='/home/claude/studio'; sys.path.insert(0,S)
import kit; kit.OUT='/tmp/p1out'
_src=open(S+'/art/rivals/rl.py').read().replace("'/home/claude/studio/creB/lib.py'","'/home/claude/studio/art/creB/lib.py'"); exec(compile(_src,'rl.py','exec'),globals())
OUT='/tmp/p1out'; TURN=-155
def Xf(M_,p): return M_@V(p)
def ember(m,col='#ff5a1e',s=5,z=None,scale=6,w=.035,inv=False):
    """glowing cracks along a noise contour; z=(lo,hi) fades them out upwards in object space"""
    nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=4; n.inputs['Distortion'].default_value=.5; L.new(tc.outputs['Object'],n.inputs['Vector'])
    def mth(op,a,b=0):
        q=N.new('ShaderNodeMath'); q.operation=op
        for i,x in enumerate((a,b)):
            if isinstance(x,(int,float)): q.inputs[i].default_value=x
            else: L.new(x,q.inputs[i])
        return q.outputs[0]
    d=mth('ABSOLUTE',mth('SUBTRACT',n.outputs[0],.5)); f=mth('POWER',mth('MAXIMUM',mth('SUBTRACT',1,mth('DIVIDE',d,w)),0),1.5)
    if z:
        sp=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sp.inputs[0]); r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=z[0]; r.inputs['From Max'].default_value=z[1]; r.inputs['To Min'].default_value=1; r.inputs['To Max'].default_value=0; L.new(sp.outputs[2],r.inputs[0]); f=mth('MULTIPLY',f,r.outputs[0])
    p.inputs['Emission Color'].default_value=rgb(col); L.new(mth('MULTIPLY',f,s),p.inputs['Emission Strength']); return m
def bolt(a,b,r,m,seed=0,amp=.16,n=9,fork=0):
    rs=random.Random(seed); a,b=V(a),V(b); L=(b-a).length; P=[a]
    for i in range(1,n): P.append(a.lerp(b,i/n)+V([rs.uniform(-1,1)*amp*L for _ in range(3)])*(1-abs(2*i/n-1)*.4))
    P.append(b)
    for p,q in zip(P,P[1:]): sweep([p,q],[r,r*.9],m,k=6,n=3)
    for i in range(fork): p=P[rs.randrange(2,n-1)]; bolt(p,p+V((rs.uniform(-1,1),rs.uniform(-.3,.3),rs.uniform(-.8,.6))).normalized()*L*.32,r*.6,m,seed+31+i,amp*1.2,5)
def candle(p,h,r,wax,fl=True,seed=0,col='#ffb648',fh=.17,lean=(0,0),light=.6):
    p=V(p); rs=random.Random(seed); sweep([p,p+V((0,0,h*.5)),p+V((0,0,h))],[r*1.1,r,r*.92],wax,k=14,lump=.1,seed=seed)
    for i in range(5): a=rs.random()*6.28; d=V((math.cos(a),math.sin(a),0))*r*.93; sweep([p+d+V((0,0,h)),p+d*1.06+V((0,0,h*.8)),p+d*1.08+V((0,0,h*rs.uniform(.25,.65)))],[r*.2,r*.22,r*.3],wax,k=7)
    if fl: flame(p+V((0,0,h+fh*.2)),fh,r*.75,col,9,seed,lean,'#fff2c0',1,light,.8)
def finish(name,pose,H,cz=None,cx=0,el=14,k=1.0,extra=None,samples=None,turn=TURN,fpx=720,fs=44):
    px=fpx if FIN else 440; samples=samples or (fs if FIN else 14); root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    root.rotation_euler=(0,0,math.radians(-turn)); s=H/2.8; rig(2.2*s,k=k); lamp((-.5*s,-4*s,2.2*s),30*k*s*s,'#cfe6e8',3*s,(0,0,1.0*s))
    if extra: extra(s)
    c=cam(H,el=el,cx=cx,cz=H*.47 if cz is None else cz); bpy.context.view_layer.update(); R=root.matrix_world; f=render(f'{name}_{pose}',px,samples=samples)
    im=Image.open(f).convert('RGBA'); px=im.width; A=np.asarray(im).astype(np.float32)/255; h=np.zeros(A.shape[:2]+(3,),np.float32); Y,X=np.mgrid[0:px,0:px].astype(np.float32); sc=px/(H*1.06)
    for p,r,col,st in GL:
        w=w2c(bpy.context.scene,c,R@V(p)); d=np.hypot(X-w.x*px,Y-(1-w.y)*px)/(r*sc); C=np.array([int(PAL.get(col,col).lstrip('#')[i:i+2],16)/255 for i in (0,2,4)]); g=np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2; h=1-(1-h)*(1-np.clip(g[...,None]*C*st,0,1))
    g=w2c(bpy.context.scene,c,V((0,0,0))); np.savez_compressed(f[:-4]+'.npz',h=(h*255).astype(np.uint8),g=np.array([g.x,1-g.y])); print('ok',name,pose,'ground',round(1-g.y,3),flush=True)
def cowl(c,m,s=1,trim=None,tip=(0,.3,-.1),seed=0):
    """smooth oilskin hood: a taut crown, a soft peak falling behind, pulled folds and a raised centre seam; open at the front (-Y)"""
    c=V(c); t=V(tip)*s; P=lambda x,y,z:c+V((x,y,z))*s
    L=[ell(P(0,.02,.0),(.205*s,.23*s,.245*s)),sweep([P(0,.0,.12),c+t*.55+V((0,0,.1*s)),c+t],[.17*s,.11*s,.035*s],k=18),ell(P(0,.03,-.24),(.24*s,.2*s,.12*s)),ell(P(0,-.13,.1),(.165*s,.13*s,.125*s))]
    for k in (-1,1):
        for y0,z0 in ((-.14,.2),(-.02,.16),(.08,.05)): L.append(sweep([P(k*.1,y0,z0),P(k*.2,y0+.05,z0-.16),P(k*.2,y0+.1,-.2),P(k*.15,.2,-.3)],[.012*s,.024*s,.022*s,.012*s],k=8))
    o=fuse(L,None,.013,4); cut(o,ell(P(0,-.32,-.03),(.15*s,.3*s,.2*s))); disp(o,.02*s,.22*s,'CLOUDS',2); disp(o,.006*s,.03*s); paint(o,m)
    if trim:
        bpy.context.view_layer.update(); pts=[]
        for q in np.linspace(-.5,2.35,16):
            d=V((0,math.sin(q),math.cos(q))); hit,l,n,_=o.ray_cast(o.matrix_world.inverted()@(P(0,.02,0)+d*2),-d)
            if hit: pts.append(o.matrix_world@l+n*.004)
        if len(pts)>3: sweep(pts,.011*s,trim,k=7,n=70,flat=(.7,1.6),up=(1,0,0))
    return o
def stripes(m,col,n=9,w=.42,seed=0):
    """woven bands across a jersey, by object height"""
    nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']; src=p.inputs['Base Color'].links[0].from_socket; tc=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],s.inputs[0]); a=N.new('ShaderNodeMath'); a.operation='MULTIPLY'; a.inputs[1].default_value=n; L.new(s.outputs[2],a.inputs[0]); f=N.new('ShaderNodeMath'); f.operation='FRACT'; L.new(a.outputs[0],f.inputs[0]); g=N.new('ShaderNodeMath'); g.operation='LESS_THAN'; g.inputs[1].default_value=w; L.new(f.outputs[0],g.inputs[0]); k=N.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=.88; L.new(g.outputs[0],k.inputs[0]); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(k.outputs[0],x.inputs[0]); L.new(src,x.inputs[6]); x.inputs[7].default_value=rgb(col); L.new(x.outputs[2],p.inputs['Base Color']); return m
def face2(c,m,s=1.2,kid=0,old=0,wide=1,iris='#4a2c1a',brow='#2a1a14',lip='#9a4a3c',nose=1,smile=.5,look=(0,0),open_=0):
    """a warm living face for the card pictures: clear eyes, brows and mouth. faces -Y"""
    c=V(c); P=lambda x,y,z:c+V((x,y,z))*s; e_=lambda p,r,mm=None,rot=(0,0,0):ell(P(*p),tuple(a*s for a in r),mm,rot); W=wide; ch=.0*kid
    L=[e_((0,.02,.045),(.112,.13,.118)),e_((0,-.035,-.045),(.092*W,.09,.095)),e_((0,-.062,-.118+.018*kid),(.046*W,.05,.038)),e_((0,-.088,.055),(.078,.036,.05))]
    for k in (-1,1): L+=[e_((k*.05*W,-.094,-.045+.004*kid),(.034+.004*kid,.026,.03)),e_((k*.056*W,-.045,-.098),(.032,.04,.034)),e_((k*.112*W,.015,-.0),(.014,.026,.036)),sweep([P(k*.018,-.121,.04),P(k*.045,-.12,.05),P(k*.075,-.098,.04)],[.008*s,.0115*s,.008*s])]
    n=nose; L+=[sweep([P(0,-.112,.035),P(0,-.133,-.0),P(0,-.137-.016*n,-.026)],[.009*s,.011*s,.0165*s*n]),e_((.014*n,-.13,-.031),(.0115,.012,.009)),e_((-.014*n,-.13,-.031),(.0115,.012,.009)),e_((0,-.112,-.077),(.034,.018,.02)),e_((0,-.106,-.108),(.024,.016,.014))]
    h=fuse(L,None,.0065*s,5); cu=[e_((k*.042,-.128,.012),(.0232+.003*kid,.022,.0122+.006*kid)) for k in (-1,1)]
    if open_: cu.append(e_((0,-.128,-.082),(.022,.022,.011*open_)))
    cut(h,*cu); 
    if old: disp(h,.012*s*old,.045*s)
    paint(h,m); ew=M('ew','#e6dac6','#b8a894',None,0,.12,0,9,0,wet=1,edge=0,grime=.1); ir=M('ir',iris,iris,None,0,.08,0,9,0,wet=1,edge=0,grime=0,emit=iris,es=.04); pu=M('pu','#050608','#020203',None,0,.08,0,9,0,wet=1,edge=0,grime=0); br=M('br',brow,brow,None,0,.8,0,9,.2,edge=0,grime=.2); ls=M('ls','#2a1410','#140a08',None,0,.5,0,9,0,edge=0,grime=0); lp=M('lp',lip,lip,None,0,.35,0,9,.1,wet=.5,edge=.1,grime=.3)
    for k in (-1,1):
        q=P(k*.042,-.0975,.012); ell(q,(.0245*s,.0235*s,.0225*s),ew,seg=28); d=U((look[0],-1,look[1])); R=1+.14*kid; ell(q+d*.0165*s,(.0122*R*s,.0092*s,.0122*R*s),ir,seg=22); ell(q+d*.0215*s,(.006*R*s,.005*s,.006*R*s),pu,seg=16); ell(q+d*.0262*s+V((-.0045,0,.0055))*s,(.0026*s,)*3,glow('#fff4dc',4),seg=8)
        t=.0092+.006*kid-.0025*old; sweep([P(k*.0165,-.1165,.010),P(k*.03,-.1245,.012+t*.9),P(k*.046,-.1245,.012+t),P(k*.066,-.111,.014)],[.0022*s,.0036*s,.0042*s,.0022*s],ls,k=8,n=24); sweep([P(k*.017,-.1185,.016),P(k*.04,-.127,.021+t),P(k*.068,-.112,.018)],[.003*s,.0055*s,.003*s],m,k=8,n=20)
        sweep([P(k*.018,-.1165,.006),P(k*.042,-.1215,-.005-.002*kid),P(k*.064,-.109,.004)],[.002*s,.0035*s,.002*s],m,k=8,n=20)
        sweep([P(k*.02,-.1295,.045),P(k*.043,-.1335,.0575),P(k*.07,-.114,.05)],[.0045*s,.007*s*(1+.3*old),.002*s],br,k=8,n=20,lump=.15)
    z=-.081; u=.009*smile; sweep([P(-.03,-.119,z+u),P(-.011,-.1305,z+.0035),P(0,-.1305,z+.0015),P(.011,-.1305,z+.0035),P(.03,-.119,z+u)],[.0018*s,.0055*s,.005*s,.0055*s,.0018*s],lp,n=30); sweep([P(-.027,-.119,z+u-.002),P(0,-.1295,z-.0085-.014*open_),P(.027,-.119,z+u-.002)],[.0018*s,.0065*s,.0018*s],lp,n=26); sweep([P(-.032,-.1185,z+u),P(0,-.1325,z-.002),P(.032,-.1185,z+u)],[.0012*s,.0018*s,.0012*s],ls,n=26) if not open_ else sweep([P(-.014,-.124,z+.001),P(.014,-.124,z+.001)],[.006*s,.006*s],ew,n=8)
    return h
