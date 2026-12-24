"""roster3 toolkit: the rivals + creB sculpting library, wood/iron/bone/oilskin as mixed for the first nine, skull heaps, and the creB 448 px finish"""
import sys
_p='/home/claude/studio/art/rivals/rl.py'; exec(compile(open(_p).read().replace('/home/claude/studio/creB/','/home/claude/studio/art/creB/'),_p,'exec'),globals())
_st=start
def start(): _st(); _SK.clear()
OD=OUT+'/roster3/'; os.makedirs(OD,exist_ok=True); QK='mid' in sys.argv
def mats():
    """one shared shelf, numbers taken from archer, crab, brute and diver"""
    return dict(
    bone=M('bone','#f2e4c2','#a88f66','#7f8a63',.22,.42,0,7,.5,st=(1,1,.35),edge=.3,wet=.2,streak=.15,streakc='#6f6a4c'),
    bone2=M('bone2','#d9c69c','#7d6a4a','#66734f',.35,.5,0,6,.6,edge=.7,wet=.15,streak=.35,streakc='#5f5a40'),
    rope=M('rope','#b99c68','#54432c',None,0,.85,0,20,.6), skin=M('skin','#8fa39a','#40585a',None,0,.45,0,9,.5,wet=.5,sss=.1),
    lea=M('lea','#6a452c','#2a1a13',None,0,.45,0,8,.5,wet=.3,edge=.8), iron=M('iron','#6b767a','#23292d','#9a4a26',.5,.38,.8,8,.5,edge=1),
    rust=M('rust','#7c5a42','#2c2624','#a5572b',.6,.5,.7,9,.6,edge=.9,edgec='#ffd2a0'), brass=M('brass','#cfa24e','#5c431f','#3f8f7c',.5,.35,.8,9,.4,edge=.9),
    steel=M('steel','#c4d2d4','#4d5a60','#8a4a2a',.2,.3,.8,7,.4,edge=1,edgec='#f0fafa'), barn=M('barn','#dcd9c4','#8a968a','#5b7268',.3,.7,0,16,.5),
    klp=M('kelp','#6f9040','#25371f',None,0,.35,0,7,.3,wet=.6), wood=M('wood','#8a6a48','#33231a','#5f6b4a',.35,.75,0,7,.7,st=(6,.8,1),uv=True,edge=.9,edgec='#e8d2a8',streak=.2),
    wood2=M('wood2','#5f4a38','#1f1713','#41543f',.4,.7,0,7,.7,st=(6,.8,1),uv=True,edge=.9,edgec='#cdb48a',streak=.2))
def griph(c,d,ax,m,size=1,flip=1,r=1,curl=1.15,claw=None):
    """fist whose closed fingers hold a shaft at point c; returns the wrist"""
    d=U(d); ax=U(ax); a=(ax-d*ax.dot(d)).normalized(); pn=a.cross(d)*flip; w=V(c)-d*.15*size-pn*.05*size; hand(w,d,pn,m,size,curl,claw,.12,1,r=r); return w
_SK={}
def skullmesh(kind=0,dark=None):
    """human skull about 1 tall, face -Y, centred; kind 1 has lost its jaw"""
    k=(kind,); 
    L=[ell((0,.08,.14),(.33,.4,.33)),ell((0,-.12,.02),(.27,.24,.24)),ell((0,-.24,-.2),(.16,.13,.15)),sweep([(-.24,-.27,.12),(-.12,-.37,.14),(0,-.34,.11),(.12,-.37,.14),(.24,-.27,.12)],[.05,.06,.05,.06,.05]),ell((0,-.33,.02),(.05,.07,.09))]
    for s in (-1,1): L.append(sweep([(s*.24,-.24,-.02),(s*.29,-.1,-.05),(s*.3,.08,-.03)],[.055,.045,.04]))
    if not kind: L+=[sweep([(-.27,.02,-.12),(-.24,-.04,-.36),(-.12,-.27,-.45),(0,-.32,-.46),(.12,-.27,-.45),(.24,-.04,-.36),(.27,.02,-.12)],[.045,.06,.06,.065,.06,.06,.045])]
    o=fuse(L,None,.026,2); cu=[ell((s*.13,-.36,.03),(.095,.16,.088)) for s in (-1,1)]+[sweep([(0,-.42,.0),(0,-.4,-.075)],[.02,.045],flat=(1,1))]
    for s in (-1,1): cu.append(ell((s*.3,-.05,-.17),(.07,.12,.08)))
    cut(o,*cu)
    T=[]
    for i in range(7):
        a=(i-3)*.23; x=math.sin(a)*.15; y=-.2-.17*math.cos(a); T.append(ell((x,y,-.335),(.021,.022,.045),seg=8)); 
        if not kind: T.append(ell((x,y+.005,-.41),(.02,.02,.034),seg=8))
    bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in [o]+T]; bpy.context.view_layer.objects.active=o; bpy.ops.object.join(); o=bpy.context.object; me=o.data; bpy.data.objects.remove(o); return me
def put(me,Mx,m):
    """instances share one mesh per material"""
    k=(me.name,m.name)
    if k not in _SK: c=me.copy(); c.materials.clear(); c.materials.append(m); c.polygons.foreach_set('use_smooth',[True]*len(c.polygons)); c.polygons.foreach_set('material_index',[0]*len(c.polygons)); _SK[k]=c
    o=bpy.data.objects.new('sk',_SK[k]); bpy.context.collection.objects.link(o); o.matrix_basis=Mx; return o
def shoot(name,pose,H,cz,turn=20,cx=0,el=14,k=1.0,extra=None):
    """creB finish: turned to our left, house rig, raw + halo kept apart so the pair is graded together"""
    px=800 if FIN else 448 if QK else 300; H*=1.12; smp=36 if FIN else 14; root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    root.rotation_euler=(0,0,math.radians(-turn)); rig(2.2,k=k); lamp((-.5,-4,2.2),14*k,'#cfe6e8',3,(0,0,1.0))
    if extra: extra()
    c=cam(H,el=el,cx=cx,cz=cz); bpy.context.view_layer.update(); R=root.matrix_world; f=render(f'roster3/{name}_{pose}',px,samples=smp); h=np.zeros((px,px,3),np.float32); Y,X=np.mgrid[0:px,0:px].astype(np.float32); s=px/(H*1.06)
    for p,r,col,st in GL:
        w=w2c(bpy.context.scene,c,R@V(p)); d=np.hypot(X-w.x*px,Y-(1-w.y)*px)/(r*s); C=np.array([int(PAL.get(col,col).lstrip('#')[i:i+2],16)/255 for i in (0,2,4)]); g=np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2; h=1-(1-h)*(1-np.clip(g[...,None]*C*st,0,1))
    Image.fromarray((h*255).astype(np.uint8)).save(f[:-4]+'_h.png'); print('ok',name,pose,flush=True)
