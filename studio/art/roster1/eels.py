from rk import *
def headmesh(op,mt,seed=0):
    """moray head: forward +Z, up +Y, body radius 1. returns objects"""
    b=len(bpy.data.objects); s=.045
    L=[ell((0,.1,-.1),(.98,1.02,.9)),ell((0,.28,.75),(.9,.78,1.0)),sweep([(0,.42,.9),(0,.5+.35*op,1.7),(0,.42+.75*op,2.45)],[.8,.62,.36],k=18,flat=(.82,1)),ell((0,.5+.75*op,2.45),(.36,.3,.3)),sweep([(0,-.3,.5),(0,-.45-.5*op,1.4),(0,-.38-1.05*op,2.2)],[.72,.52,.3],k=18,flat=(.62,1))]
    for k in (-1,1): L+=[ell((k*.5,.82+.1*op,1.2),(.24,.22,.34)),ell((k*.62,-.02,.35),(.42,.6,.55))]
    h=fuse(L,None,.085,3); c=[]
    if op>.25: c.append(sweep([(0,.0,.75),(0,.02-.05*op,1.6),(0,.04-.15*op,3.2)],[.34,.3+.2*op,.35+.95*op],k=16,flat=(1,1.35)))
    if c: cut(h,*c)
    disp(h,.12,.5); disp(h,.05,.16); paint(h,mt[0]); o=[h]
    n=6
    for k in (-1,1):
        for i in range(n):
            t=i/(n-1); z=1.25+1.25*t; x=k*(.5-.3*t**1.5); yu=.12+.62*op*(z-.6)/1.85; yl=-.16-.95*op*(z-.7)/1.5; l=(.3+.2*(i%2))*(.75+.4*op)
            if op>.25: o+=[sweep([(x,yu+.12,z),(x*.95,yu-l*.6,z+.03),(x*.85,yu-l,z-.12)],[.062,.046,.006],mt[2],k=7,n=8),sweep([(x*.95,yl-.12,z-.1),(x*.9,yl+l*.55,z-.08),(x*.8,yl+l*.9,z-.2)],[.06,.042,.006],mt[2],k=7,n=8)]
            else: o+=[sweep([(x*1.12,.16,z),(x*1.2,.16-l*.75,z)],[.07,.008],mt[2],k=6,n=6)]
        o+=[sweep([(k*.2,.62+.7*op,2.45),(k*.26,.85+.75*op,2.7)],[.09,.06],mt[0],k=8,n=6)]
        e=ell((k*.66,.88+.12*op,1.34),(.13,.14,.15),mt[3],seg=14); o.append(e)
    if op>.25: o+=[ell((0,-.02,1.0),(.42,.32+.2*op,.5),mt[4],seg=16),sweep([(0,-.3-.1*op,1.0),(0,-.34-.42*op,1.6),(0,-.2-.62*op,2.05)],[.24,.2,.05],mt[4],k=10,flat=(.5,1))]
    return o
def eelM(n_='eel',ca='#2c4246',cb='#081215',cc='#8f8354'):
    """black back, dull ochre belly, by position round the body"""
    m=M(n_,ca,cb,'#3f4d33',.3,.3,0,5,.5,wet=.9,edge=.5,edgec='#8fb0a8',fine=.8); N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; src=p.inputs['Base Color'].links[0].from_socket
    uv=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs['UV'],sp.inputs[0]); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(14,9,1); L.new(uv.outputs['UV'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; L.new(mp.outputs[0],n.inputs[0])
    a=N.new('ShaderNodeMath'); a.operation='SUBTRACT'; L.new(sp.outputs[0],a.inputs[0]); a.inputs[1].default_value=.5; b=N.new('ShaderNodeMath'); b.operation='ABSOLUTE'; L.new(a.outputs[0],b.inputs[0]); c=N.new('ShaderNodeMath'); c.operation='MULTIPLY_ADD'; L.new(n.outputs[0],c.inputs[0]); c.inputs[1].default_value=.22; L.new(b.outputs[0],c.inputs[2]); r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.22; r.inputs['From Max'].default_value=.31; r.inputs['To Min'].default_value=.8; r.inputs['To Max'].default_value=0; L.new(c.outputs[0],r.inputs[0])
    x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(r.outputs[0],x.inputs[0]); L.new(src,x.inputs[6]); x.inputs[7].default_value=rgb(cc); L.new(x.outputs[2],p.inputs['Base Color']); return m
def eel(P,r,c,m,fin,seed=0,taper=.12,roll=0):
    """body through P with its belly turned to the side and a low fin along the back; radius falls to a flat tail at P[0]"""
    P=np.array([tuple(p) for p in P],float); n=max(40,len(P)*7); t=np.linspace(0,1,len(P)); R=r*np.clip(taper+(1.1-taper)*np.clip(t/.45,0,1)**.7,0,1.05); D=cr(np.c_[P,R],n); C,rr=D[:,:3],D[:,3]; T,_,_=frames(C); O=C-np.array(c); O-=T*(O*T).sum(1)[:,None]; O/=np.linalg.norm(O,axis=1)[:,None]+1e-6
    for _ in range(6): O[1:-1]=(O[:-2]+O[1:-1]*2+O[2:])/4; O-=T*(O*T).sum(1)[:,None]; O/=np.linalg.norm(O,axis=1)[:,None]+1e-6
    B=np.cross(T,O); ro=roll; N=O*math.cos(ro)+B*math.sin(ro); B=np.cross(T,N); k=16; a=np.linspace(0,2*np.pi,k,endpoint=False); X=C[:,None]+rr[:,None,None]*(np.cos(a)[None,:,None]*N[:,None]+np.sin(a)[None,:,None]*B[:,None]); X=C[:,None]+(X-C[:,None])*(1+.1*fbm(X*6,3,seed))[...,None]
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; uv=np.stack(np.broadcast_arrays((a/(2*np.pi))[None],L[:,None]),-1).reshape(-1,2); i,j=np.meshgrid(np.arange(n-1),np.arange(k),indexing='ij'); j2=(j+1)%k; F=[list(q) for q in np.stack([i*k+j,i*k+j2,(i+1)*k+j2,(i+1)*k+j],-1).reshape(-1,4)]+[list(range(k))[::-1],[(n-1)*k+q for q in range(k)]]; mesh(X.reshape(-1,3),F,m,uv)
    q=int(n*.78); h=rr[:q]*(.45+.25*np.abs(np.sin(np.arange(q)*1.3)))*ss(0,8,np.arange(q))*ss(q,q-10,np.arange(q)); A=C[:q]+N[:q]*rr[:q,None]*.9; E=C[:q]+N[:q]*(rr[:q]+h)[:,None]; mesh(np.vstack([A,E]),[(g,g+1,q+g+1,q+g) for g in range(q-1)],fin).modifiers.new('s','SOLIDIFY').thickness=.012
    return C[-1],T[-1],N[-1],rr[-1]
def build(pose):
    start(); at=pose=='a'; m=mats(); em=eelM(); EM=[em,eelM('eel2','#46604f','#12211c','#a39a62'),em,eelM('eel3','#3c5666','#0e1b24','#8d9a94')]; fin=M('fin','#4f6a5c','#16262a',None,0,.35,0,7,.4,wet=.7,edge=.5); tooth=M('tooth','#f6ecd0','#c9b98a',None,0,.3,0,9,.1,edge=0,grime=.2); eye=glow('#e9ffd8',3.2); maw=M('maw','#e0705c','#8a2a26',None,0,.35,0,7,.4,wet=.6,edge=0,grime=.35,emit='#c8402c',es=.5); pup=M('pup','#06090b','#020304',None,0,.1,0,9,0,edge=0,grime=0)
    hs=[headmesh(o,(M('eh%d'%i,'#35494a','#0c181b','#5d6a44',.35,.3,0,.8,.5,wet=.9,edge=.8,edgec='#a9c4b4',fine=.6),fin,tooth,eye,maw,pup),i) for i,o in enumerate((1.0,.2))]
    c=V((0,0,.8 if not at else .84)); sq=V((1.0,.9,.92)) if not at else V((1.08,.92,.98)); R0=.64 if not at else .68; gd=U((.02,-1,.2)); ga=math.radians(35 if not at else 40)
    def shell(d,R):
        d=U(d); a=d.angle(gd)
        if a<ga*1.8: # the coils part round the light
            ax=gd.cross(d); ax=ax.normalized() if ax.length>1e-4 else V((0,0,1)); na=ga*(.95+.85*(a/(ga*1.8))); d=V(Matrix.Rotation(na,3,ax)@gd)
        return c+V((d.x*sq.x,d.y*sq.y,d.z*sq.z))*R
    def head_at(p,T,N,r,up,k,oi):
        z=U(T); u=V(up); u=(u-z*u.dot(z)).normalized(); x=u.cross(z); Mx=frame(p,z,x,r*k)
        for o in hs[oi]: q=bpy.data.objects.new('h',o.data); bpy.context.collection.objects.link(q); q.matrix_world=Mx@o.matrix_world; [setattr(q.modifiers.new(d.name,d.type),'thickness',d.thickness) for d in o.modifiers if d.type=='SOLIDIFY']
        for s in (-1,1): GL.append((Mx@V((s*.75,.9,1.4)),r*1.3,'#d8ffd0',.45))
    rs=random.Random(11)
    # coils: under layer, then outer layer
    for i in range(34):
        ax=U((rs.gauss(0,1),rs.gauss(0,1),rs.gauss(0,1))); u=ax.orthogonal().normalized(); w=ax.cross(u); a0=rs.random()*6.28; L=rs.uniform(3.4,5.6); lay=i<9; R=R0*(.72 if lay else rs.uniform(.86,1.14)); tl=rs.uniform(-.45,.45); n=34; r=rs.uniform(.052,.092)
        P=[shell(u*math.cos(a0+L*t)+w*math.sin(a0+L*t)+ax*(tl+.3*math.sin(t*8+i)+.2*math.sin(t*15+i*3)),R*(1+.1*math.sin(t*13+i*2))) for t in np.linspace(0,1,n)]; eel(P,r,c,EM[i%4],fin,i,.2,rs.uniform(-1.2,1.2))
    # the ones that look out: (direction, lift, curl, size, mouth)
    if at: HD=[((-.95,-.45,.6),.46,(-.05,.1,.12),1.3,0),((-1,-.4,-.1),.44,(0,-.1,-.12),1.1,0),((.95,-.5,.5),.44,(.1,0,.12),1.25,0),((1,-.35,-.15),.46,(0,0,-.1),1.1,0),((-.5,-.25,1),.5,(-.12,0,.08),1.2,0),((.08,-.3,1),.5,(-.05,-.1,.12),1.1,0),((-.62,-.9,-.55),.28,(-.1,-.1,-.02),1.1,0),((.5,-1,-.5),.3,(.1,-.1,0),1.2,0),((.62,-.95,.75),.3,(.12,-.1,.1),1.05,0)]
    else: HD=[((-.95,-.6,.35),.1,(.02,-.16,-.08),1.15,1),((.9,-.75,.1),.1,(-.05,-.14,.1),1.15,1),((-.4,-.55,1),.1,(-.14,-.1,-.04),1.05,1),((-.55,-.95,-.55),.1,(.16,-.1,-.02),1.1,1),((.62,-.8,.85),.1,(.1,-.14,-.08),1.05,1)]
    for i,(d,l,cu,k,oi) in enumerate(HD):
        d=U(d); r=.105*k; s=U(d.cross(V((.3*(-1)**i,.2,1)))) ; s=s if i%2 else -s; b=shell(d,R0*.98); P=[shell(d*math.cos(a)+s*math.sin(a),R0*1.0) for a in np.linspace(2.7,.55,18)]
        if at: P+=[shell(d*math.cos(.25)+s*math.sin(.25),R0*1.12),b+d*l*.45-s*.07,b+d*l*.8+s*.05,b+d*l+V(cu)*.4]
        else: P+=[shell(d*math.cos(.28)+s*math.sin(.28),R0*1.14),b+d*l*.9-s*.12+V(cu)*.3,b+d*l-s*.22+V(cu)]
        p,T,N,rr=eel(P,r,c,em,fin,40+i,.25,.9*(-1)**i); T=U(V(T)+V((0,-.35,0))*(1 if at else .6)); head_at(V(p),T,N,r,V((0,.2 if d.z<.7 else .9,1)),1.18 if at else 1.12,oi)
    # tails lying on the ground
    for i,(x,y,s_,z) in enumerate(((-.42,-.3,-1,.05),(.5,-.2,1,.05),(.62,-.1,1,1.15))): eel([(x+s_*.5,y-.02,z+.24),(x+s_*.56,y-.1,z+.1),(x+s_*.42,y-.18,z),(x+s_*.25,y-.12,z),(x+s_*.08,y-.05,z+.03),(x-s_*.1,y+.1,z+.12*(z<1)-.1*(z>1)),(x-s_*.2,y+.3,.4+.4*(z>1))],.052,c,em,fin,70+i,.1)
    # what they are holding: a lantern still lit, and a boot
    lp=c+V((.0,-.26,.42)); lantern(lp,.78,m['brass'],'#ffb04a',10,34 if at else 24,1.2 if at else .95,(.25,.1,1),1.35 if at else 1.1); pt(c+V((0,.0,0)),40 if at else 26,'#ff9a3c',.12); pt(c+gd*.62,3 if at else 1.6,'#ffb45a',.08)
    bp=c+V((.12,-.02,.3)); bm_=M('boot','#80573a','#2c190f','#5b6a3a',.35,.42,0,7,.5,wet=.5,edge=1); sl=M('sole','#a58d62','#4a3a24',None,0,.6,0,8,.5,edge=.6)
    with grp(Matrix.Translation(bp)@Matrix.Rotation(math.radians(14),4,'X')@Matrix.Rotation(math.radians(42 if not at else 50),4,'Y')@Matrix.Rotation(math.radians(108),4,'Z')@Matrix.Translation((0,0,.98))@Matrix.Rotation(math.pi,4,'X')):
        q=fuse([sweep([(0,.02,.5),(0,.02,.3),(0,.03,.12)],[.16,.125,.115]),sweep([(0,.05,.09),(0,-.1,.1),(0,-.25,.085),(0,-.36,.08)],[.11,.125,.12,.095],flat=(.95,1.05),up=(0,0,1))],None,.016,3); disp(q,.04,.12); paint(q,bm_); sweep([(0,.02,.42),(0,.02,.5),(0,.02,.56)],[.165,.185,.175],bm_,lump=.12); sweep([(0,.02,.5),(.02,.02,.75),(.04,.02,1.0)],[.13,.14,.12],m['trou'],lump=.15)
        sweep([(0,.13,.02),(0,.0,.025),(0,-.18,.015),(0,-.36,.015),(0,-.43,.03)],[.1,.09,.12,.112,.06],sl,flat=(.2,1),up=(0,0,1),k=16,n=40); sweep([(0,.13,-.012),(0,.02,-.012)],[.1,.095],sl,flat=(.42,1),up=(0,0,1),k=16,n=10); [ell((x,y,-.012),(.012,.012,.012),m['iron'],seg=8) for x,y in ((-.06,-.2),(.06,-.2),(0,-.3),(-.06,-.36),(.06,-.36))]
        for y,z in ((-.1,.2),(-.05,.27),(-.03,.34)): sweep([(-.09,y+.02,z),(0,y-.05,z+.01),(.09,y+.02,z)],.014,m['rope'],k=6)
    for i in range(10): a=rs.uniform(-2,2); kelp(shell((math.sin(a),-math.cos(a),rs.uniform(0,.8)),R0*1.12),rs.uniform(.3,.55),m['kelp'],.035,i+3)
    rope([shell((math.cos(t),-.75*abs(math.sin(t*.5))-.3,math.sin(t)*.9),R0*1.16) for t in np.linspace(.4,3.6,12)],.026,m['rope'])
    for o in [o for o in bpy.data.objects if o.name.startswith('boot')][:0]: pass
    for oo in hs:
        for o in oo: o.hide_render=True
    finish('eels',pose,3.0,1.0,14,cx=0,k=1.25)
run('eels',build)
