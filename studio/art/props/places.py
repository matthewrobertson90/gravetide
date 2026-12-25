"""python3 places.py "land_gear winch ..." [final] : landings, salvage and warnings for the open areas (7.x).
Same kit, light and camera as props.py. Works from whichever checkout this file is in: reads the kit from there, writes finals (256 px)
to that checkout's assets/prop, and scratch to $PROPS_OUT (default /tmp/props/out). An _off or closed state needs its lit or open twin rendered first."""
import sys,os,io,builtins
sys.dont_write_bytecode=True
HERE=os.path.dirname(os.path.abspath(__file__)); ST=os.path.normpath(HERE+'/../..'); GT=os.path.dirname(ST); sys.path[:0]=[ST,HERE]
import kit; kit.OUT=os.environ.get('PROPS_OUT','/tmp/props/out'); import aaa
_open=builtins.open; _fix=lambda s:s.replace('/home/claude/studio',ST).replace('/home/claude/gravetide',GT)
def _o(f,mode='r',*a,**k):
    if isinstance(f,str) and f.endswith('.py') and mode=='r': return io.StringIO(_fix(_open(_fix(f)).read()))
    return _open(f,mode,*a,**k)
builtins.open=_o
exec(compile(_o(HERE+'/pk.py').read(),HERE+'/pk.py','exec'),globals())
exec(compile(_o(HERE+'/props.py').read().replace('from pk import *; ','').split("if __name__=='__main__'")[0],HERE+'/props.py','exec'),globals())
builtins.open=_open; P.clear(); G=None
Q_=256
def mm():
    """this family's own metals: cast bronze worn bright on the edges, green in the hollows"""
    G.update(bz=M('bz','#c8924a','#4a3118','#3f8f7c',.48,.34,.8,6,.45,edge=1,edgec='#ffe2a6',wet=.25),
    pil=M('pil','#7d5c3e','#2a1c15','#4d5e48',.3,.55,0,6,.8,st=(6,.8,1),uv=True,edge=.95,edgec='#eccb98',wet=.4,streak=.15),
    pl2=M('pl2','#9a7048','#35221a','#4d5e48',.28,.55,0,6,.7,st=(6,.8,1),uv=True,edge=.95,edgec='#f4d2a0',wet=.4),
    drk=M('drk','#141b1d','#080c0e',None,0,.8,0,5,.1,edge=0))
def lamp_(p,s,lit=True,metal=None,col='#ffae4a',halo=.8,light=20,hs=1.1):
    """the lantern of props.py, lit, or cold with dark sea glass"""
    b=set(bpy.data.materials); lantern(p,s,metal or G['bz'],col,9,light if lit else 0,halo if lit else 0,hs=hs); torus(p,.075*s,.02*s,metal or G['bz'],(0,1,0))
    for m in set(bpy.data.materials)-b:
        q=m.node_tree.nodes['Principled BSDF']
        if not lit and m.name.split('.')[0] in('gl','glow'):
            q.inputs['Emission Strength'].default_value=0; q.inputs['Base Color'].default_value=rgb('#3f6f76' if m.name[:3]=='gl.' or m.name=='gl' else '#0c1a1e'); q.inputs['Roughness'].default_value=.1; q.inputs['Coat Weight'].default_value=1
        elif lit and col!='#ffae4a' and m.name.split('.')[0]=='gl': q.inputs['Base Color'].default_value=rgb(col)
def landpost(x,y,h,lit,s=1.45,seed=3):
    """a landing: one stout pile, bronze collar and cradle, the lantern standing on it"""
    pil,bz,rope_,barn,iron=g_('pil bz rope barn iron'); r=.2; o=post_(x,y,r,h,pil,seed); barnacles(o,40,.055,barn,lambda p,n:p[2]<.6 and n[1]<.4,3,2.2,-.1)
    lathe(Matrix.Translation((x,y,h-.2)),[(0,r*1.02),(.02,r*1.17),(.16,r*1.17),(.2,r*1.3),(.25,r*1.34),(.29,r*1.15),(.3,.02)],bz,70,40,.02); rivets([(x+math.sin(a)*r*1.18,y-math.cos(a)*r*1.18,h-.11) for a in np.linspace(0,6.283,11)[:-1]],.026,iron); wrap((x,y,h-.38),(0,0,1),r*1.08,.034,rope_,4)
    lamp_((x,y,h+.08+.75*s),s,lit); return h+.08+.45*s
def slab(M_,m,rim,seed=0,w=.46,h=.7,t=.05):
    """a playing card cast as a plate: rounded, with a bronze edge; foot of the card at the origin"""
    with grp(M_):
        c=.07; pts=[(sx*(w/2-c)+c*math.cos(a),0,z+c*math.sin(a)) for sx,z,a0 in ((1,h-c,0),(-1,h-c,1.571),(-1,c,3.1416),(1,c,4.712)) for a in (a0+.05,a0+.52,a0+1.05,a0+1.52)]
        bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,-t/2,z)) for x,_,z in pts]); ex=bmesh.ops.extrude_face_region(bm,geom=[f]); [setattr(v,'co',v.co+V((0,t,0))) for v in ex['geom'] if isinstance(v,bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('cd'); bm.to_mesh(me); o=bpy.data.objects.new('cd',me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
        sweep(pts+[pts[0]],.034,rim,n=110,k=9,cap=False); q=[(x*.78,-t/2-.004,(z-h/2)*.84+h/2) for x,_,z in pts]; sweep(q+[q[0]],.012,rim,n=90,k=6,cap=False)
def sign(M_,k,m):
    """raised bronze signs, drawn not written: flame, blade, wave"""
    with grp(M_):
        y=-.04
        if k==0: sweep([(.0,y,.2),(-.09,y,.28),(-.05,y,.4),(.02,y,.52)],[.05,.07,.045,.004],m,n=30); sweep([(.02,y,.19),(.09,y,.27),(.075,y,.38)],[.05,.05,.004],m,n=24)
        if k==1: sweep([(0,y,.25),(0,y,.44),(0,y,.6)],[.042,.036,.004],m,n=24,k=8,flat=(.7,1),up=(0,1,0)); sweep([(-.115,y,.27),(-.05,y,.235),(.05,y,.235),(.115,y,.27)],[.014,.022,.022,.014],G['bz'],n=24); sweep([(0,y,.23),(0,y,.14)],.02,G['bz']); ell((0,y,.12),.03,G['bz'],seg=12)
        if k==2: [sweep([(-.13,y,z),(-.065,y,z+.05),(0,y,z),(.065,y,z-.05),(.13,y,z)],[.012,.026,.026,.026,.012],m,n=40) for z in (.25,.36,.47)]
def foot(seed=0,R=1.0,ry=.62,n=9): 
    mst,barn,mud,klp=g_('mst barn mud klp'); pebbles(n,[mst,barn,mud],R,ry,.075,seed); grass(5,klp,R*.95,ry*.8,.3,seed+3)
# ---------- landings ----------
def land_gear_(lit):
    bz,iron,pl2,rope_,klp,mst,red,sea=g_('bz iron pl2 rope klp mst red sea'); landpost(0,.2,1.15,lit)
    an=M('an','#7f8a8e','#1f2629','#8a4a2a',.35,.32,.75,5,.5,edge=1,edgec='#f4fbfa',wet=.3)
    # anvil on its block
    b=lathe(Matrix.Translation((-.62,-.22,0)),[(-.05,.33),(.1,.33),(.33,.31),(.35,.28),(.355,.01)],pl2,80,40,.02,lambda X,z:.02*np.abs(np.sin(X*25))+.01*np.sin(X*60)); torus((-.62,-.22,.2),.335,.03,iron,n=50)
    with grp(rotM((-.6,-.22,.35),0,0,8,1.2)):
        o=fuse([box((0,0,.05),(.5,.32,.1),None),box((0,0,.13),(.36,.24,.09),None),box((0,0,.22),(.2,.17,.16),None),box((.05,0,.37),(.56,.23,.16),None),sweep([(-.2,0,.38),(-.36,0,.385),(-.58,0,.43)],[.105,.085,.012],flat=(1,1))],None,.016,3); disp(o,.012,.05); paint(o,an)
    # round shield, leaning on the post
    d=U((.12,-1,.32)); F=frame((.56,-.3,.52),d,(0,0,1)); R=.52
    with grp(F):
        lathe(Matrix(),[(.17,.01),(.15,.16),(.1,.32),(.03,.47),(0,.52)],sea,120,60,.03,lambda X,z:0*z); [sweep([(math.cos(a)*r,math.sin(a)*r,.2-.17*(r/R)**2) for r in (.08,.25,.4,.52)],.036,bz,flat=(.5,1.2),up=(0,0,1),k=8) for a in (0,1.571,3.1416,4.712)]
        torus((0,0,.02),R,.055,bz,k=10,n=80); lathe(Matrix(),[(.31,.01),(.29,.08),(.22,.14),(.17,.19),(.15,.2)],bz,50,30,.02); rivets([(math.cos(a)*R,math.sin(a)*R,.07) for a in np.linspace(.39,6.67,9)[:-1]],.034,iron); torus((0,0,.17),.2,.02,bz,k=7,n=40)
    rock((.1,-.12,.06),(.36,.26,.17),mst,3); rock((-.25,.42,.08),(.4,.3,.2),mst,4); foot(5)
def land_skills_(lit):
    bz,iron,pil,pl2,rope_,klp,mst=g_('bz iron pil pl2 rope klp mst'); landpost(-.5,.24,1.15,lit)
    # a small round table, one leg, brass-bound
    c=V((.38,-.08,0)); lathe(Matrix.Translation(c),[(-.05,.3),(.05,.28),(.1,.12),(.3,.085),(.46,.13),(.5,.2)],pil,50,50,.02); lathe(Matrix.Translation(c),[(.48,.01),(.48,.56),(.52,.6),(.56,.58),(.57,.01)],pl2,110,40,.01,lambda X,z:0*z); torus(c+V((0,0,.52)),.6,.035,bz,n=90,k=9)
    E=[M('en%d'%i,a,b,'#3a3a30',.25,.3,.15,5,.35,edge=.7,edgec='#ffe8c0',wet=.5) for i,(a,b) in enumerate((('#a83c2a','#4a1512'),('#d9c79c','#8d7448'),('#2f8286','#123c44')))]
    for i,(k,a,y) in enumerate(((0,-33,.06),(2,33,.02),(1,0,-.06))):
        L=rotM(c+V((math.sin(math.radians(a))*.2,y-.06,.56)),-13,a,0,1.2)@Matrix.Translation((0,0,.0)); slab(L,E[(0,2,1)[i]],bz,i); sign(L,k,bz if k!=1 else G['iron'])
    sweep([c+V((-.3,-.24,.585)),c+V((.3,-.24,.585))],.045,bz,k=10); rope([c+V((.5,-.25,.6)),c+V((.62,-.25,.42)),c+V((.56,-.38,.05)),c+V((.3,-.5,.03))],.026,rope_)
    rock((-.72,-.1,.06),(.26,.22,.18),mst,3); rock((-.3,.45,.08),(.42,.3,.2),mst,4); foot(6)
def portglow():
    m=bpy.data.materials.new('pg'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); g=N.new('ShaderNodeVectorMath'); g.operation='LENGTH'; L.new(tc.outputs['Object'],g.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs['From Max'].default_value=.17; L.new(g.outputs['Value'],mr.inputs[0]); r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.1; e[0].color=rgb('#ffb040'); e[1].position=1; e[1].color=rgb('#5a1e04'); q=e.new(.55); q.color=rgb('#e8761a'); L.new(mr.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=1.5; p.inputs['Base Color'].default_value=rgb('#6a2a08'); p.inputs['Roughness'].default_value=.12; p.inputs['Coat Weight'].default_value=1; return m
def port_(p,R,lit,d=(0,-1,.12)):
    """a porthole hung like fruit, banked low so the lantern stays the brightest thing"""
    bz,iron=g_('bz iron')
    with grp(frame(p,d,(1,0,0))):
        g=portglow() if lit else M('pgd','#47797f','#1c3c42',None,0,.1,0,4,.1,wet=1,edge=0)
        lathe(Matrix(),[(.05,.01),(.04,R*.5),(.0,R*.9)],g,40,14,.01); torus((0,0,0),R,R*.26,bz,k=10,n=44); lathe(Matrix(),[(-.09,.01),(-.08,R*.7),(-.02,R*1.05)],bz,40,14,.01); rivets([(math.cos(a)*R,math.sin(a)*R,R*.26) for a in np.linspace(.3,6.583,7)[:-1]],R*.13,iron); [sweep([(-math.cos(a)*R,-math.sin(a)*R,R*.3),(0,0,R*.42),(math.cos(a)*R,math.sin(a)*R,R*.3)],R*.075,bz,k=7) for a in (0,1.571)]
        torus((0,R*1.35,-.02),R*.24,R*.09,bz,(1,0,0) if 0 else (0,0,1),k=7)
    if lit: GL.append((V(p),R*2.1,'#ff9a3a',.42)); pt(V(p)+V((0,-.22,0)),.6,'#ffa040',.05)
def land_tree_(lit):
    klp,mst,barn=g_('klp mst barn'); bk=M('bk','#8a7663','#2b211d','#55694c',.4,.55,0,5,1.1,st=(2.2,2.2,.6),edge=.95,edgec='#efd8b4',wet=.45)
    sweep([(.05,.1,-.1),(.02,.08,.28),(.12,.05,.62),(-.03,.0,.98),(.04,0,1.3)],[.36,.25,.215,.2,.15],bk,n=90,k=40,lump=.3); [sweep([(.05+math.sin(a)*.3,.1-math.cos(a)*.27,.0),(.03+math.sin(a+.3)*.21,.08-math.cos(a+.3)*.2,.35),(.09+math.sin(a+.7)*.17,.04-math.cos(a+.7)*.17,.75),(math.sin(a+1)*.14,-math.cos(a+1)*.13,1.1)],[.075,.06,.05,.03],bk,lump=.3,k=9,seed=i) for i,a in enumerate(np.linspace(-2.4,2.4,6))]
    roots(.04,.08,.28,bk,9,.5,.1,4,.16)
    B=[([(.0,0,.9),(-.36,-.06,1.2),(-.72,-.1,1.36),(-1.02,-.1,1.74)],.13),([(.02,0,1.2),(-.2,.05,1.62),(-.42,.0,1.95),(-.42,0,2.3)],.12),([(.03,0,1.22),(.16,0,1.65),(.1,0,2.05),(.26,0,2.4)],.11),([(.05,0,1.15),(.42,.02,1.5),(.7,.0,1.72),(.98,0,2.08)],.12),([(.02,-.02,.85),(.36,-.14,1.14),(.74,-.2,1.22),(1.08,-.2,1.4)],.12)]
    rs=Rn(5)
    for i,(q,w) in enumerate(B):
        sweep(q,[w*1.15,w*.8,w*.52,w*.13],bk,n=60,k=14,lump=.35,seed=i+2); C=cr([tuple(p) for p in q],20)
        for j,t in enumerate((8,11,14,17)):
            p=V(C[t]); d=U(C[t]-C[t-1]); s=(1 if j%2 else -1); e=U((d.x*.6+s*d.z*.8,rs.uniform(-.3,.3),d.z*.5+abs(d.x)*.4+.35)); L=rs.uniform(.26,.42); a=p+e*L*.5+V((s*.03,0,.02)); sweep([p,a,p+e*L+V((0,0,.05))],[w*.34,w*.24,.006],bk,n=20,k=8,lump=.3,seed=j); f=U((e.x-s*.7,0,e.z+.2)); sweep([a,a+f*L*.38],[w*.18,.005],bk,n=10,k=6)
    for x,y,z,R in ((-.72,-.24,1.62,.18),(-.36,-.2,2.06,.165),(.1,-.2,1.76,.175),(.36,-.18,2.2,.15),(.72,-.2,1.95,.18),(-.42,-.26,1.02,.14)): port_((x,y,z),R,lit)
    rope([(.68,-.24,1.26),(.7,-.25,1.1)],.02,G['rope']); lamp_((.7,-.27,1.08),1.18,lit,halo=.8); wrap((.7,-.2,1.21),(1,.0,.15),.08,.022,G['rope'],3,up=(0,0,1))
    rock((-.5,.1,.05),(.34,.28,.2),mst,3); rock((.5,.2,.05),(.4,.3,.2),mst,6); weeds([(-.6,-.12,1.28),(-.82,-.12,1.42),(.5,-.2,1.12),(.92,-.2,1.24)],klp,4,(.2,.34),.03); foot(8,.85,.55)
for n_,f_,kw_ in (('land_gear',land_gear_,dict(W=2.15,H=2.35,turn=14)),('land_skills',land_skills_,dict(W=2.15,H=2.35,turn=12)),('land_tree',land_tree_,dict(W=2.35,H=2.45,turn=8))):
    P[n_]=((lambda f=f_:f(True)),dict(kw_,lockkey=n_)); P[n_+'_off']=((lambda f=f_:f(False)),dict(kw_,lockkey=n_,cold=1))
#GROUP2
if __name__=='__main__':
    import json,time as _t
    lk_f=OP+'locks.json'
    for n in sys.argv[1].split():
        f,kw=P[n]; kw=dict(kw); key=kw.pop('lockkey',None); cold=kw.pop('cold',0); t0=_t.time(); start(); G=stones(); mm(); os.environ['AAA_KW']='{"key":64,"fill":30,"rim":128,"rim2":66,"sat":0.85,"low":0.8}' if cold else '{"key":94,"fill":16,"rim":112,"rim2":56,"sat":1.1,"low":2.4}'
        f(); shoot2(n,**kw); D=json.load(open(lk_f)) if os.path.exists(lk_f) else {}; lock=D.get(key) if key and n!=key else None
        r=grade(n,Q=Q_,lock=lock,sat=.8 if cold else 1.02,maxw=.95,maxh=.82)
        print(n,'%.0fs'%(_t.time()-t0),[round(float(v),3) for v in r],flush=True)
        if n==key: D[key]=[float(v) for v in r]; json.dump(D,open(lk_f,'w'))
