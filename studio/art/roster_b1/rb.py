"""roster_b1 toolkit (The Town Council, The Dredger): the rivals library over creB, plus things for two very large bosses.
python3 council.py i|a [px320] [s12] [final]   builds one pose; draft renders at once, final writes a .blend, then
python3 bands.py b_council i 0 1 2 3           renders final bands (each well under 9 minutes); python3 post.py b_council grades the pair."""
import sys,os,json; sys.path.insert(0,'/home/claude/gravetide/studio'); HERE=os.path.dirname(os.path.abspath(__file__)); ART=os.path.dirname(HERE)
import kit; kit.OUT='/tmp/b1/out'; os.makedirs('/tmp/b1/out/rivals',exist_ok=True)
_s=open(ART+'/rivals/rl.py').read().replace('/home/claude/studio/creB/lib.py',ART+'/creB/lib.py')
exec(compile(_s,'rl.py','exec'),globals())
FIN='final' in sys.argv
PX=int(next((a[2:] for a in sys.argv if a.startswith('px')),320)); SM=int(next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),12))
def shoot(name,pose,H,cz,turn=14,cx=0,el=11,k=.95,extra=None,FPX=int(os.environ.get('AAA_PX',1240))):
    """the house finish (rl.finish) with the render split from the build"""
    s=H/2.8; root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    root.rotation_euler=(0,0,math.radians(-turn)); rig(2.2*s,k=k); lamp((-.5*s,-4*s,2.2*s),16*k*s*s,'#cfe6e8',3*s,(0,0,1.0*s))
    if extra: extra(root)
    _r=bpy.context.scene.render; _r.resolution_x=_r.resolution_y=PX; c=cam(H,el=el,cx=cx,cz=cz); bpy.context.view_layer.update(); R=root.matrix_world; q=1/(H*1.06); g=[]
    for p,r,col,st in GL: w=w2c(bpy.context.scene,c,R@V(p)); g.append((w.x,1-w.y,r*q,PAL.get(col,col),st))
    json.dump(g,open(f'/tmp/b1/out/{name}_{pose}.json','w')); n=sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'); print('polys',n,'objects',len(bpy.data.objects),flush=True)
    if FIN:
        sc=bpy.context.scene; sc.render.resolution_x=sc.render.resolution_y=FPX; sc.render.resolution_percentage=100; bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/b1/{name}_{pose}.blend',compress=True); print('blend saved')
    else: render(f'{name}_{pose}',PX,samples=SM)
def ropeM(n='rope',a='#b99c68',b='#54432c'): return M(n,a,b,None,0,.85,0,20,.6)
def waterM(name='water',tint='#bfe9ee',lo=.12,hi=.9,es=.12):
    """falling water: nearly clear face on, bright and wet at the edge, streaked along its length"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); nn=lambda t,**k:[(x:=N.new('ShaderNode'+t)),[setattr(x,a,b) for a,b in k.items()]][0]
    o=nn('OutputMaterial'); p=nn('BsdfPrincipled'); t=nn('BsdfTransparent'); x=nn('MixShader'); lw=nn('LayerWeight'); lw.inputs[0].default_value=.4; uv=nn('TexCoord'); mp=nn('Mapping'); mp.inputs['Scale'].default_value=(14,1.6,1); L.new(uv.outputs['UV'],mp.inputs[0]); n=nn('TexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=5; L.new(mp.outputs[0],n.inputs['Vector'])
    r=nn('MapRange'); r.inputs['From Min'].default_value=.38; r.inputs['From Max'].default_value=.68; L.new(n.outputs[0],r.inputs[0]); a=nn('Math',operation='ADD',use_clamp=True); L.new(lw.outputs['Facing'],a.inputs[0]); L.new(r.outputs[0],a.inputs[1]); q=nn('MapRange'); q.inputs['To Min'].default_value=lo; q.inputs['To Max'].default_value=hi; L.new(a.outputs[0],q.inputs[0])
    p.inputs['Base Color'].default_value=rgb(tint); p.inputs['Roughness'].default_value=.12; p.inputs['Coat Weight'].default_value=1; p.inputs['Emission Color'].default_value=rgb('#8fd8e6'); p.inputs['Emission Strength'].default_value=es; bp=nn('Bump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.03; L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal'])
    L.new(q.outputs[0],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(p.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0]); return m
def lib():
    """one shelf of materials; numbers taken from the Harbourmaster, the Magistrate and the wreck crab"""
    d={}; a=lambda n,*x,**k:d.__setitem__(n,M(n,*x,**k))
    a('wood','#8f6440','#2f1c12','#4b5a34',.3,.55,0,5,.65,st=(3,3,.6),streak=.25,streakc='#b9a58a',edge=.85,wet=.25); a('wood2','#5f4028','#1d120c','#41543f',.35,.6,0,5,.65,st=(3,3,.6),streak=.25,edge=.8,wet=.25)
    a('iron','#66727a','#20272b','#9a4a26',.55,.4,.8,7,.6,edge=1,edgec='#e6f0f0'); a('rust','#8a4a2c','#2c2220','#a5572b',.6,.5,.6,5,.7,edge=.9,streak=.35,streakc='#c9774a',edgec='#ffd2a0',wet=.15); a('steel','#b9c7ca','#48555b','#8a4a2a',.25,.3,.8,7,.4,edge=1,edgec='#f0fafa')
    a('gold','#d9a64c','#5f3f1a','#3f8a78',.3,.3,.8,9,.4,edge=.9,edgec='#ffe9b0'); a('bell','#5fae97','#1f4f49','#a9763a',.35,.42,.25,3.2,.7,edge=1,edgec='#e8c98a',streak=.5,streakc='#a9dcc6',wet=.2)
    a('skin','#a9b3a0','#4f665f','#7a5a5a',.3,.42,0,7,.5,wet=.6,sss=.14); a('skin2','#c2b496','#6f6656','#8a5a50',.35,.42,0,7,.5,wet=.6,sss=.14); a('nail','#4c4c3e','#22221c',None,0,.3,0,9,.2)
    a('bone','#f1e4c4','#9a8258','#7f8a63',.2,.42,0,6,.5,streak=.25,streakc='#6f6a4c',wet=.2,edge=.4); a('lace','#e9e2cc','#9a947f','#6b7a5a',.3,.7,0,9,.4,streak=.3); a('fur','#d9cfb4','#7f7a68','#6b7a5a',.3,.75,0,9,.6,streak=.3,streakc='#6b5a48'); a('coral','#f4efe2','#b3a894','#d98a78',.22,.5,0,8,.5,edge=.6,sss=.1)
    a('lea','#5c3a28','#20120d',None,0,.45,0,7,.5,wet=.35,edge=.8); a('rope','#b99c68','#54432c',None,0,.85,0,20,.6); a('rope2','#8f7a52','#3b2f20',None,0,.85,0,20,.6); a('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); a('kelp','#6d8a3a','#22331f',None,0,.33,0,7,.35,wet=.7); a('dark','#0f1a1e','#05090b',None,0,.8,0,6,.2,edge=0); a('wax','#d83a2c','#7a1512',None,0,.25,0,9,.2,wet=.8)
    return type('Shelf',(),d)
def drips(pts,m,L=.3,r=.012,seed=0,g=0):
    """strings and beads of water leaving points"""
    rs=random.Random(seed)
    for p in pts:
        p=V(p); l=L*rs.uniform(.3,1.2); sweep([p,p+V((0,0,-l*.4)),p+V((rs.uniform(-.01,.01),0,-l))],[r*.7,r*.45,r*.9],m,k=7,n=10)
        for j in range(rs.randint(0,2+g)): ell(p+V((rs.uniform(-.02,.02),0,-l-.08-.13*j*rs.uniform(.7,1.3))),(r*.8,r*.8,r*1.5),m,seg=8)
def turned(pts,r,m,seed=0,rings=None):
    """turned table leg bent through pts: vase, bead and reel along its length"""
    P=cr([tuple(p) for p in pts],64); t=np.linspace(0,1,64); prof=np.interp(t,[0,.05,.08,.11,.15,.22,.33,.42,.46,.49,.52,.56,.62,.72,.83,.88,.91,.94,1],[1.1,1.15,.7,1.05,.7,1.05,1.32,.85,.62,1.12,1.12,.62,.85,1.08,.72,.55,.95,.6,.7]); return sweep([tuple(p) for p in P],[float(r*q) for q in prof],m,n=130,k=16,lump=.06,seed=seed)
def ballfoot(p,d,r,claw,ballm,rng):
    """claw clutching a ball, p on the floor, d horizontal heading"""
    p=V(p); d=U(d); s=d.cross(V((0,0,1))); c=p+V((0,0,r*.95)); ell(c,(r,r,r),ballm,seg=22); top=c+V((0,0,r*1.35))
    for a in (-1.0,-.33,.33,1.0,3.14): f=d*math.cos(a)+s*math.sin(a); sweep([top-f*r*.1,c+f*r*.85+V((0,0,r*.85)),c+f*r*1.22+V((0,0,r*.1)),c+f*r*.98-V((0,0,r*.72))],[r*.36,r*.3,r*.25,r*.02],claw,k=9,n=22,lump=.15,seed=int(a*9)+rng)
def disc(p,ax,R,h,m,dome=0,k=40,rim=.0):
    """a true flat plate, not a bead: axis ax, half thickness h; dome swells the +ax face"""
    p=V(p); ax=U(ax); u=ax.orthogonal().normalized(); w=ax.cross(u); a_=[np.array(q) for q in (p,ax,u,w)]; pr=np.array([(-h,.001),(-h,R*.93),(-h*.6,R),(h*.6,R),(h,R*.94),(h+dome*.6,R*.6),(h+dome,.001)]); X=[]
    for z,r in pr: a=np.linspace(0,2*np.pi,k,endpoint=False); X.append(a_[0]+a_[1]*z+(np.cos(a)*r)[:,None]*a_[2]+(np.sin(a)*r)[:,None]*a_[3])
    n=len(pr); F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)]; o=mesh(np.vstack(X),F,m,np.zeros((n*k,2))); b=o.modifiers.new('b','BEVEL'); b.width=min(h*.5,.01); b.segments=2; b.limit_method='ANGLE'; b.angle_limit=.6; return o
