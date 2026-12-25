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
        elif lit and col!='#ffae4a' and m.name.split('.')[0] in('gl','glow'): q.inputs['Base Color'].default_value=rgb(col); q.inputs['Emission Color'].default_value=rgb('#ff1c08' if m.name[:4]!='glow' else '#ff5a20'); q.inputs['Emission Strength'].default_value*=.5 if m.name[:4]!='glow' else .22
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
# ---------- things to work, open and reach ----------
@piece(W=2.35,H=1.5,turn=14,el=20)
def winch():
    bz,iron,pil,pl2,rope_,barn,klp,mst,rust=g_('bz iron pil pl2 rope barn klp mst rust')
    # ship's capstan on a square of its own deck: whelps, a bronze head, six bars, rope with a load on it
    for i in range(6): box((-.75+.3*i,.0,.09),(.285,1.45,.13),(pil,pl2)[i%2],(0,0,(i%3-1)*.012),.012,.02,i,cuts=9)
    for y in (-.62,.62): box((0,y,.02),(1.9,.15,.14),pil,(0,0,0),.014,.02,9,cuts=9)
    lathe(Matrix.Translation((0,0,.14)),[(0,.5),(.04,.52),(.1,.5),(.13,.42),(.14,.3)],bz,80,30,.02); rivets([(math.sin(a)*.46,-math.cos(a)*.46,.255) for a in np.linspace(0,6.283,13)[:-1]],.03,iron)
    lathe(Matrix.Translation((0,0,.2)),[(0,.36),(.1,.3),(.3,.25),(.5,.28),(.62,.36)],pl2,90,50,.02); 
    for a in np.linspace(0,6.283,9)[:-1]: c,d=math.sin(a),-math.cos(a); sweep([(c*.4,d*.4,.24),(c*.32,d*.32,.42),(c*.31,d*.31,.62),(c*.4,d*.4,.84)],[.05,.045,.045,.055],pil,flat=(1,1.2),up=(c,d,0),n=30,k=10)
    lathe(Matrix.Translation((0,0,.84)),[(0,.3),(.0,.46),(.03,.5),(.11,.5),(.15,.47),(.26,.47),(.3,.5),(.38,.5),(.42,.44),(.5,.24),(.54,.1),(.55,.01)],bz,110,80,.02,lambda X,z:0*z)
    for i in range(6):
        a=i*math.pi/3+.28; c,d=math.sin(a),-math.cos(a); L=1.12; box((c*.485,d*.485,1.045),(.17,.05,.15),iron,(0,0,a),.012,.004,i+40,cuts=3); sweep([(c*.4,d*.4,1.045),(c*.8,d*.8,1.055),(c*L,d*L,1.06)],[.058,.052,.04],pl2,n=24,k=12,lump=.08,seed=i); torus((c*(L-.05),d*(L-.05),1.06),.046,.016,bz,(c,d,0),k=7,n=20); GL
    wrap((0,0,.52),(0,0,1),.395,.045,rope_,4,jit=.05,seed=2); rope([(-.3,-.3,.48),(-.55,-.52,.36),(-.8,-.62,.24),(-1.08,-.72,.05)],.042,rope_)
    for i in range(3): torus((.78,-.68,.05+.06*i),.19-.012*i,.036,rope_,(.05*i,-.08,1),n=34)
    with grp(rotM((.62,-.35,.16),0,0,30)): sweep([(0,0,.06),(-.16,0,.1),(-.3,0,.04)],[.05,.05,.03],iron,k=8)
    weeds([(-.85,-.7,.13),(-.4,-.74,.13),(.3,-.74,.14)],klp,4,(.1,.16),.03); pebbles(9,[mst,barn],1.08,.86,.06,3); grass(3,klp,1.0,.7,.22,5)
def crate_(open_):
    bz,iron,pil,rope_,barn,klp,mst,rust=g_('bz iron pil rope barn klp mst rust'); w=M('crw','#a0764c','#38241a','#4d6450',.35,.5,0,6,.75,st=(6,.8,1),uv=True,edge=.95,edgec='#f6d6a4',wet=.5); X,Y,Z=.66,.56,1.0; n=4
    for i in range(n):
        z=.08+Z*(i+.5)/n
        for s in (-1,1): box((0,s*Y,z),(2*X,.07,Z/n*.93),w,(0,0,0),.012,.012,i*3+s,cuts=8); box((s*X,0,z),(.07,2*Y,Z/n*.93),w,(0,0,0),.012,.01,i*3+s+30,cuts=8)
    box((0,0,.1),(2*X,2*Y,.06),w,(0,0,0),.01,.01,3)
    # battens, a brace, iron corners
    for sy in (-1,1):
        for x in (-X+.07,X-.07): box((x,sy*(Y+.055),.58),(.16,.06,1.08),pil,(0,0,0),.014,.018,int(50+x*9),cuts=8)
        for z in (.15,1.01): box((0,sy*(Y+.05),z),(2*X-.28,.055,.15),pil,(0,0,0),.014,.018,int(60+z*9),cuts=8)
    box((0,-Y-.05,.58),(1.26,.05,.14),pil,(0,.58,0),.014,.018,71,cuts=8)
    for sx in (-1,1):
        for y in (-Y+.07,Y-.07): box((sx*(X+.055),y,.58),(.06,.16,1.08),pil,(0,0,0),.014,.018,int(80+y*9),cuts=8)
        for z in (.15,1.01): box((sx*(X+.05),0,z),(.055,2*Y-.28,.15),pil,(0,0,0),.014,.018,int(90+z*9),cuts=8)
        for z in (.12,1.04): box((sx*(X-.02),-Y-.095,z),(.24,.025,.17),rust,(0,0,0),.008,.006,5,cuts=3); rivets([(sx*(X-.02)+k*.07,-Y-.115,z) for k in (-1,1)],.024,iron)
    lid=lambda:([box((-.51+.34*i,0,0),(.325,2*Y+.2,.07),w,(0,0,(i%2-.5)*.015),.012,.008,i+110,cuts=9) for i in range(4)],[box((0,y,.06),(2*X+.12,.15,.06),pil,(0,0,0),.014,.018,int(120+y*9),cuts=9) for y in (-.4,.4)])
    if not open_:
        with grp(rotM((0,0,1.12),0,0,1)): lid()
        # rope both ways round, a fat knot on top
        T=1.24; [rope(q,.042,rope_) for q in ([(.02,-Y-.13,.02),(.02,-Y-.15,.5),(.02,-Y-.15,1.08),(.02,-Y-.06,T),(0,0,T+.03),(0,Y+.05,T)],[(-X-.12,-.04,.02),(-X-.13,-.04,.6),(-X-.12,-.04,1.1),(-X-.04,-.04,T),(0,-.04,T+.05),(X+.04,-.04,T),(X+.12,-.04,1.1),(X+.13,-.04,.6),(X+.12,-.04,.02)])]
        for a,r in ((0,.1),(1.2,.085)): torus((0,-.03,T+.09),r,.042,rope_,(math.sin(a),.4,math.cos(a)),n=26)
        rope([(.05,-.05,T+.08),(.24,-.3,T+.03),(.3,-Y-.13,1.12),(.27,-Y-.16,.84)],.034,rope_); torus((0.02,-Y-.17,.62),.07,.04,rope_,(0,1,.3),n=24)
    else:
        with grp(rotM((.93,.16,.5),0,66,-3)): lid()
        straw=M('straw','#e2b45e','#6d4a1e',None,0,.7,0,12,.4,edge=.5); ell((0,0,.66),(.58,.48,.36),straw); r_=Rn(4)
        for i in range(70): a=r_.random()*6.28; q=math.sqrt(r_.random()); x,y=math.cos(a)*q*.52,math.sin(a)*q*.42; z=.72+.29*math.sqrt(max(0,1-q*q)); d=V((r_.uniform(-1,1),r_.uniform(-1,1),r_.uniform(.0,.7))); sweep([V((x,y,z)),V((x,y,z+.03))+d*.08,V((x,y,z))+d*.17],[.012,.011,.004],straw,n=7,k=5)
        gl=mat('cg','#ffb84a',rough=.2,emit='#ff9e30',estr=5,ao=False,bump=0); ell((-.06,-.1,1.08),(.21,.21,.21),gl); [torus((-.06,-.1,1.08),.22,.022,bz,ax,k=7,n=36) for ax in ((1,0,0),(0,0,1),(0,1,0))]; torus((-.06,-.1,1.34),.05,.018,bz,(0,1,0))
        lathe(rotM((.33,.08,.92),14,20,0),[(0,.1),(.2,.12),(.27,.06),(.38,.05),(.4,.065)],bz,40,40,.02); sweep([(-.42,.1,.85),(-.5,.14,1.3)],[.034,.028],bz); torus((-.505,.14,1.36),.06,.022,bz,(.2,1,0))
        pt((0,-.05,1.5),22,'#ffb04a',.15); pt((0,-.85,1.5),7,'#ffb04a',.1); GL.append((V((-.03,-.1,1.15)),1.1,'#ffb84e',.95)); GL.append((V((-.06,-.1,1.1)),.45,'#ffe2a0',.6))
        rope([(-X-.1,-.3,.9),(-X-.2,-.4,.4),(-X-.05,-Y-.2,.05),(-.35,-Y-.32,.04),(-.05,-Y-.24,.05)],.04,rope_)
    b=box((-X+.1,-Y-.03,.3),(.3,.14,.5),w,(0,0,0),.02,.02,8); barnacles(b,34,.06,barn,lambda p,n:n[1]<-.3,3,2,-.45); b2=box((X+.02,-.25,.25),(.14,.4,.4),w,(0,0,0),.02,.02,9); barnacles(b2,24,.055,barn,lambda p,n:n[0]>.3,5,2,-.6)
    weeds([(.38,-Y-.1,1.02),(.46,-Y-.1,1.04),(-.4,-Y-.1,1.0),(X+.1,-.3,1.0),(-.5,-Y-.1,.95)],klp,6,(.25,.5),.036); pebbles(9,[mst,barn],.95,.8,.065,31); grass(3,klp,.9,.6,.26,7)
P['crate']=(lambda:crate_(False),dict(W=2.7,H=1.3,turn=18,el=26,lockkey='crate_open',mw=.84)); P['crate_open']=(lambda:crate_(True),dict(W=2.7,H=1.3,turn=18,el=26,lockkey='crate_open',mw=.84))
@piece(W=2.9,H=1.75,turn=9,el=24)
def jetty():
    bz,iron,pil,pl2,rope_,barn,klp,mst,rust=g_('bz iron pil pl2 rope barn klp mst rust'); w3=M('w3','#b78a5c','#3d281b','#56684e',.25,.55,0,6,.7,st=(6,.8,1),uv=True,edge=.95,edgec='#fae0b2',wet=.45)
    # the end of a jetty: it comes towards us, piles at the corners, a ladder down, a lamp to steer for
    Z=.62
    for i in range(8): t=i/7; box((0,-.62+.27*i,Z),(1.52+.05*math.sin(i*5),.25,.085),(w3,pl2)[i%3==1],(0,(i%3-1)*.012,(i%2-.5)*.03),.014,.022,i+3,cuts=9); rivets([(s*.6,-.62+.27*i,Z+.05) for s in (-1,1)],.022,iron)
    for s in (-1,1): box((s*.6,.3,Z-.13),(.15,2.0,.17),pil,(0,0,0),.014,.02,20+s,cuts=9)
    box((0,-.74,Z-.12),(1.62,.13,.2),pil,(0,.01,0),.016,.02,24,cuts=9)
    L=[post_(-.8,-.66,.155,1.02,pil,3,(-.02,0),band=rust,broken=.08),post_(.8,-.66,.155,2.2,pil,5,(.02,0),band=rust,broken=.04),post_(-.82,.95,.14,1.1,pil,6),post_(.82,.95,.14,1.05,pil,7)]; [barnacles(o,34,.055,barn,lambda p,n:p[2]<.42 and n[1]<.4,i+3,2.2,-.15) for i,o in enumerate(L[:2])]
    # lamp on an arm over the end
    sweep([(.8,-.66,1.92),(.66,-.7,2.24),(.42,-.74,2.36),(.22,-.78,2.28)],[.05,.05,.045,.03],iron,n=40,k=10); wrap((.81,-.66,1.84),(0,0,1),.165,.032,rope_,4); lathe(Matrix.Translation((.82,-.66,2.17)),[(0,.17),(.07,.18),(.13,.12),(.17,.01)],bz,40,24,.02); lamp_((.22,-.8,2.21),1.2,True,light=26)
    # rope rail, ladder, fender
    rope([(-.8,-.66,.9),(-.86,.1,.66),(-.82,.95,.92)],.034,rope_); wrap((-.81,-.66,.88),(0,0,1),.165,.034,rope_,3); rope([(.84,-.6,1.2),(.86,.2,.84),(.82,.95,.95)],.034,rope_)
    for s in (-1,1): sweep([(-.12+s*.2,-.86,-.05),(-.12+s*.2,-.85,.4),(-.12+s*.2,-.82,.86),(-.12+s*.2,-.7,.92)],.036,bz,k=9,n=30)
    for z in (.12,.31,.5): sweep([(-.33,-.865,z),(.09,-.865,z)],.03,bz,k=8)
    lathe(rotM((.42,-.84,.5),0,0,0),[(-.34,.03),(-.3,.09),(-.16,.12),(.0,.1),(.06,.03)],rope_,40,40,.02,lambda X,z:.012*np.sin(z*90+X*12)); rope([(.42,-.84,.55),(.44,-.8,.7)],.02,rope_)
    torus((-.42,-.3,Z+.08),.14,.034,rope_,(0,.05,1),n=30); torus((-.42,-.3,Z+.14),.12,.034,rope_,(.05,0,1),n=30)
    weeds([(-.7,-.8,.5),(-.55,-.82,.52),(.3,-.82,.52),(.62,-.82,.5),(-.86,-.8,.8)],klp,5,(.22,.42),.036); rock((-1.0,-.45,.05),(.24,.22,.17),mst,4,sub=5); rock((1.02,-.5,.05),(.22,.2,.15),mst,5,sub=5); pebbles(8,[mst,barn],1.0,.95,.06,33)
# ---------- grave things and warnings ----------
@piece(W=2.8,H=1.45,turn=30,el=28)
def coffin():
    bz,iron,pil,pl2,rope_,barn,klp,mst,rust=g_('bz iron pil pl2 rope barn klp mst rust'); w=M('cof','#6b5544','#211815','#4a6a60',.45,.5,0,6,.75,st=(6,.8,1),uv=True,edge=1,edgec='#ecd2a6',wet=.5,streak=.25)
    # set down for a moment on two low trestles, on its bearers' poles; the bell is at the head
    Z=.5; out=[(-1.0,.25),(-.5,.47),(1.05,.21)]
    def prism(k,z0,z1,m,b=.02,seed=0,sm=0):
        q=[(x*(1+(k-1)*.45),y*k) for x,y in out]; q=q+[(x,-y) for x,y in q[::-1]]; bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,y,z0)) for x,y in q]); ex=bmesh.ops.extrude_face_region(bm,geom=[f]); vs=[v for v in ex['geom'] if isinstance(v,bmesh.types.BMVert)]; [setattr(v,'co',V((v.co.x*(1-sm*.4),v.co.y*(1-sm),z1))) for v in vs]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.triangulate(bm,faces=bm.faces[:]); me=bpy.data.meshes.new('pr'); bm.to_mesh(me); o=bpy.data.objects.new('pr',me); bpy.context.collection.objects.link(o); return fuse([o],None,.022,2)
    b=prism(1,Z,Z+.42,None); disp(b,.02,.1); 
    # planked sides: grain by hand, since the block has no uv
    wd=M('cofb','#6b5544','#211815','#4a6a60',.45,.5,0,3.2,.8,st=(.7,5,5),edge=1,edgec='#ecd2a6',wet=.5,streak=.2); paint(b,wd)
    l=prism(1.1,Z+.42,Z+.5,None); disp(l,.012,.08); paint(l,wd); l2=prism(.9,Z+.49,Z+.57,None,sm=.2); disp(l2,.015,.1); paint(l2,wd)
    for z,k in ((Z+.06,1.03),(Z+.47,1.12),(Z+.565,.76)): q=[(x*(1+(k-1)*.45),y*k,z) for x,y in out]; q=q+[(x,-y,z) for x,y,z in q[::-1]]; [sweep([q[i],q[(i+1)%6]],.026,bz,n=12,k=8,flat=(1,.8)) for i in range(6)]
    for x,yy in ((-.5,.47),(.42,.31)): sweep([(x,-yy-.02,Z),(x,-yy-.035,Z+.42),(x,-yy*.72,Z+.585),(x,0,Z+.59),(x,yy*.72,Z+.585),(x,yy+.035,Z+.42)],.05,bz,flat=(.35,1.3),up=(0,0,1),k=10,n=60); rivets([(x,-yy-.055,Z+z) for z in (.1,.3)],.026,iron)
    # a lamp-ring boss, nothing written
    with grp(Matrix.Translation((-.03,0,Z+.575))): torus((0,0,.02),.13,.026,bz,n=40); [sweep([(math.cos(a)*.13,math.sin(a)*.13,.02),(math.cos(a)*.05,math.sin(a)*.05,.035)],.017,bz,k=7) for a in np.linspace(0,6.283,7)[:-1]]
    # poles and lashings
    for s in (-1,1): sweep([(-1.5,s*.5,Z-.03),(0,s*.5,Z-.06),(1.5,s*.5,Z-.03)],[.05,.062,.05],pl2,n=60,k=14,lump=.1,seed=s+3); [torus((x*1.44,s*.5,Z-.03),.058,.018,bz,(1,0,0),k=7) for x in (-1,1)]; [wrap((x,s*.5,Z-.05),(1,0,0),.085,.027,rope_,3,up=(0,0,1)) for x in (-.72,.7)]
    for x in (-.78,.78): box((x,0,Z-.15),(.15,1.26,.12),pil,(0,0,0),.014,.018,int(x*9)+30,cuts=8); [sweep([(x+t*.03,s*.5,Z-.14),(x+t*.2,s*.6,-.03)],[.055,.05],pil,k=9,lump=.1,n=18) for s in (-1,1) for t in (-1,1)]
    # the bell, on a small bronze yoke
    c=V((-.8,0,Z+1.4)); sweep([(-.8,-.3,Z+.5),(-.8,-.3,Z+1.2),(-.8,-.15,Z+1.42),(-.8,0,Z+1.48),(-.8,.15,Z+1.42),(-.8,.3,Z+1.2),(-.8,.3,Z+.5)],.034,iron,n=70,k=9)
    bl=M('bell','#e0ae52','#6a481c','#3f8f7c',.42,.3,.7,5,.4,edge=1,edgec='#ffefc0',wet=.2); lathe(rotM(c,0,0,0,1.35),[(.03,.02),(.0,.06),(-.05,.105),(-.17,.13),(-.3,.165),(-.38,.215),(-.41,.22),(-.4,.19),(-.25,.13)],bl,80,60,.018); [torus(c+V((0,0,z*1.35)),r*1.35,.015,bl,k=7,n=44) for z,r in ((-.07,.118),(-.31,.178))]; sweep([c+V((0,0,-.2)),c+V((.0,0,-.6))],.014,iron,k=7); ell(c+V((0,0,-.63)),.06,iron,seg=14); GL.append((c+V((-.05,-.2,-.2)),.26,'#ffd890',.25))
    for o,n,sd in ((b,130,3),(l,110,5),(l2,60,9)): barnacles(o,n,.06,barn,lambda p,n:(p[0]>.42 or p[0]<-.6) and n[1]<.5,sd,2.0,-.3)
    weeds([(-.9,-.36,Z+.46),(-.2,-.47,Z+.46),(-.1,-.46,Z+.46),(.6,-.33,Z+.46),(.68,-.32,Z+.46),(1.1,-.1,Z+.46)],klp,6,(.25,.5),.038); rope([(1.2,-.52,Z-.05),(1.22,-.55,.25),(1.1,-.64,.03),(.85,-.7,.03)],.026,rope_); pebbles(10,[mst,barn],1.15,.62,.06,41); grass(4,klp,1.15,.55,.26,9)
@piece(W=2.9,H=1.6,turn=26,el=18)
def wreck():
    wood,wood2,rope_,iron,rust,barn,klp,sea,red,mst,mud,bz,pil=g_('wood wood2 rope iron rust barn klp sea red mst mud bz pil')
    # the fore half of a fishing boat, nose up out of the mud, broken off behind the mast step
    pt_=M('hp','#5f8f8e','#1d3f45','#6a4a34',.5,.5,0,5,.7,edge=1,edgec='#f2e6c6',wet=.5,streak=.4,streakc='#c9d8cc'); M_=rotM((-.42,.05,.5),16,-27,0,1.28); hull(M_,1.22,.62,.74,pt_,red,wood,iron,hole=(.38,-.52,.17,.2),n=7,seed=4,cutx=-.12)
    with grp(M_):
        for t,s_,h in ((-.2,-1,.24),(-.22,1,.4),(-.02,1,.16)): y=.6*s_; sweep([(t,y*.35,-.68),(t,y*.85,-.44),(t-.02,y*1.02,-.05),(t-.03,y*1.0,h)],[.05,.046,.042,.03],pil,k=9,lump=.15,n=36)
        for i in range(4): x=.42+.2*i; wd=1.12*(1-((x-.1)/1.2)**2.4); box((x,0,.02+.08*x*x),(.185,max(.12,wd*.92),.045),wood,(0,-.08*i,0),.012,.018,i+7,cuts=7)
        sweep([(1.0,0,.22),(1.35,0,.36),(1.75,0,.5)],[.06,.052,.036],pil,k=12,lump=.1); wrap((1.2,0,.3),(1,0,.35),.075,.024,rope_,3,up=(0,0,1)); torus((1.66,0,.47),.055,.018,bz,(1,0,.3),k=7)
        lathe(frame((.92,-.3,-.05),(.25,-1,.05),(0,0,1)),[(0,.02),(.02,.09),(.05,.12),(.06,.1),(.03,.05)],bz,30,20,.01)
    # mast stump, broken ribs, planks washed out
    sweep([(-.28,.1,.1),(-.44,.12,.8),(-.56,.14,1.3)],[.1,.09,.075],wood,k=16,lump=.14,n=40); [sweep([(-.56+a,.14+b,1.26),(-.58+a*1.6,.14+b*1.6,1.26+h)],[.03,.003],wood,k=6,n=8) for a,b,h in ((.03,.0,.2),(-.03,.02,.13),(0,-.04,.16))]; wrap((-.5,.13,1.02),(-.18,0,1),.098,.026,rope_,4)
    rope([(-.52,.13,1.05),(-.1,-.0,.96),(.5,-.1,1.2),(1.2,0,1.7)],.02,rope_)
    # what still burns inside
    c=V((-.3,-.16,.46)); lamp_((c.x,c.y,c.z+.36),.72,True,light=22,halo=.0); GL.append((c,.85,'#ffae4a',.85)); GL.append((c,.32,'#ffd890',.5)); pt(c+V((.45,.05,.15)),14,'#ff9a3a',.12); pt(c+V((-.1,-.4,.1)),5,'#ffa040',.1)
    rock((.1,.15,-.05),(1.15,.6,.24),mud,9,10,.08); rock((-.95,.2,.08),(.36,.3,.24),mst,4); rock((.95,.2,.1),(.42,.3,.3),mst,7); rock((.35,-.52,.04),(.28,.2,.16),mst,8,sub=5)
    box((-1.05,-.3,.07),(.8,.17,.06),wood2,(.1,.1,.35),.012,.02,41,cuts=9); box((-.7,-.58,.05),(.62,.14,.05),pt_,(0,.05,-.25),.012,.02,42,cuts=9)
    torus((.78,-.5,.06),.15,.036,rope_,(.1,-.2,1),n=30); weeds([(.35,-.5,1.0),(.45,-.48,1.05),(.7,-.42,1.2),(.15,-.52,.9),(.8,-.38,1.25)],klp,7,(.3,.55),.04); pebbles(10,[mst,barn,mud],1.15,.62,.07,44); grass(6,klp,1.1,.5,.36,3)
@piece(W=2.75,H=2.35,turn=12)
def ferry():
    bz,iron,pil,pl2,rope_,barn,klp,mst,rust,red=g_('bz iron pil pl2 rope barn klp mst rust red'); ch=M('chn','#8c8f8c','#2c2624','#a5572b',.5,.42,.65,8,.5,edge=1,edgec='#ffe6cc',wet=.3)
    # the chain ferry's post: three piles bolted into one, a chain as thick as a leg, and a red lamp nobody lit
    o=post_(-.1,.1,.27,1.42,pil,3,band=None,broken=.0); post_(-.42,.3,.17,1.16,pil,6,(.06,0),broken=.12); post_(.24,.32,.17,1.2,pil,8,(-.05,0),broken=.12); barnacles(o,46,.06,barn,lambda p,n:p[2]<.5 and n[1]<.4,3,2.2,-.15)
    for z in (.42,1.24): torus((-.1,.1,z),.285,.045,iron,n=60,k=8); rivets([(-.1+math.sin(a)*.32,.1-math.cos(a)*.32,z) for a in np.linspace(-1.2,1.2,5)],.034,rust)
    lathe(Matrix.Translation((-.1,.1,1.34)),[(0,.28),(.03,.32),(.12,.32),(.17,.26),(.24,.12),(.25,.01)],rust,70,30,.02)
    lamp_((-.1,.1,1.55+.75*1.22),1.22,True,rust,'#ff2a12',.8,22)
    # turns round the post, then away under the water both sides
    r=.125; T=[]; n=34
    for i in range(n+1): a=i/n*2*math.pi*2-.9; T.append((-.1+math.sin(a)*.41,.1-math.cos(a)*.41*1.0,.7+.3*(i/n)-.0))
    chain([(-1.12,-.35,-.05),(-.95,-.36,.16),(-.7,-.34,.42)]+T[3:-2:3]+[(.5,-.3,.86),(.82,-.42,.45),(1.12,-.5,.0)],r,ch,.31)
    chain([(.62,-.5,.05),(.35,-.62,.04),(.0,-.64,.05),(-.35,-.62,.04)],.105,ch,.31)
    # iron staple and a warning board, painted out
    box((-.1,-.24,.56),(.02,.02,.02),iron)
    rock((-.62,.1,.07),(.36,.3,.24),mst,4); rock((.62,.2,.07),(.38,.3,.24),mst,5); rock((-.15,-.3,.02),(.3,.22,.13),mst,6,sub=5); weeds([(-.28,-.16,.95),(.05,-.17,1.1),(.3,.14,1.05),(-.45,.12,1.0)],klp,4,(.28,.5),.038); foot(12,1.0,.6,9)
def bone_(): return M('bone','#efe2c4','#6b5238','#7d8a70',.55,.35,0,4.5,.6,st=(1,1,3),edge=1,edgec='#fff6dc',wet=.25,streak=.3)
def rib(a,b,top,r,m,seed=0,n=60):
    """one rib: thick at the foot, thinning as it bends over"""
    sweep([a,(a[0]*1.08+b[0]*-.08,a[1],top*.45),(a[0]*.86+b[0]*.14,a[1]*.8+b[1]*.2,top*.84),b],[r,r*.95,r*.8,r*.42],m,flat=(1,.72),n=n,k=16,lump=.1,seed=seed)
@piece(W=2.7,H=2.5,turn=14)
def ribbell():
    bz,iron,rope_,barn,klp,mst=g_('bz iron rope barn klp mst'); bn=bone_()
    # two ribs of a whale lashed at the top, and the whalers' bell hung between them
    for s in (-1,1): rib((s*1.02,.02,-.1),(s*-.14,0,2.18),2.2,.17,bn,s+4)
    rib((-.78,.42,-.1),(-.5,.36,1.35),1.35,.12,bn,9); rib((.8,.42,-.1),(.62,.36,1.0),1.0,.12,bn,12)
    wrap((0,0,2.04),(1,0,0),.17,.034,rope_,5,up=(0,0,1)); wrap((0,0,2.0),(0,0,1),.2,.03,rope_,3)
    bl=M('bell','#e0ae52','#6a481c','#3f8f7c',.42,.3,.7,5,.4,edge=1,edgec='#ffefc0',wet=.2); c=V((0,0,1.78)); k=2.55
    lathe(rotM(c,0,0,0,k),[(.03,.02),(.0,.07),(-.05,.115),(-.17,.14),(-.3,.175),(-.38,.225),(-.41,.23),(-.4,.2),(-.25,.13)],bl,110,90,.014); [torus(c+V((0,0,z*k)),r_*k,.026,bl,k=8,n=60) for z,r_ in ((-.07,.127),(-.24,.158),(-.33,.196))]
    torus(c+V((0,0,.12)),.1,.035,iron,(0,1,0),k=9); sweep([c+V((0,0,-.5)),c+V((.02,0,-1.12))],.03,iron,k=8); ell(c+V((.02,0,-1.16)),.115,iron,seg=16)
    rope([c+V((.02,0,-1.24)),c+V((.06,-.12,-1.5)),(.34,-.42,.05),(.6,-.5,.03)],.03,rope_)
    GL.append((c+V((0,-.1,-.6)),.9,'#ffae4a',.35)); pt(c+V((.3,-.9,-.3)),16,'#ffb45a',.2)
    rock((-1.0,.12,.05),(.36,.3,.24),mst,4); rock((1.02,.12,.05),(.36,.3,.22),mst,6); pebbles(10,[mst,barn,bn],1.1,.6,.07,14); grass(4,klp,1.1,.5,.26,3)
@piece(W=2.8,H=2.1,turn=18)
def ribs():
    barn,klp,mst,rope_=g_('barn klp mst rope'); bn=bone_()
    # a run of the spine with its ribs still standing
    for i in range(5):
        x=-1.0+.5*i; h=(1.15,1.7,1.9,1.55,.8)[i]; rib((x,-.42,-.1),(x+.1,.0,h),h,.1,bn,i); rib((x+.04,.5,-.1),(x+.1,.1,h*.96),h*.96,.1,bn,i+9)
        ell((x+.1,.28,.16),(.17,.15,.14),bn,seg=20); box((x+.1,.28,.36),(.07,.07,.26),bn,(0,.12,0),.02,.02,i,cuts=4)
    pebbles(12,[mst,barn,bn],1.2,.6,.07,21); weeds([(-.5,-.38,.9),(.0,-.36,1.1),(.5,-.36,.9)],klp,4,(.25,.45),.036); grass(6,klp,1.2,.5,.3,7)
@piece(W=2.7,H=1.9,turn=-24)
def skull():
    barn,klp,mst,iron,rust=g_('barn klp mst iron rust'); bn=bone_()
    # a whale's skull, chin on the flats: a long flat beak, a low broad brow, and a diver's red lamp set down inside
    o=ell((.62,.12,.46),(.56,.62,.44),bn,seg=48); disp(o,.05,.5)
    sweep([(.95,.05,.62),(.3,.03,.66),(-.4,.0,.5),(-1.0,-.02,.3),(-1.42,-.03,.16)],[.36,.36,.27,.17,.07],bn,flat=(1.25,.62),up=(0,0,1),k=28,n=90,lump=.09,seed=3)
    for s in (-1,1): sweep([(.95,s*.5,.16),(.2,s*.56,.07),(-.7,s*.32,.05),(-1.5,s*.04,.08)],[.13,.12,.09,.05],bn,k=14,n=60,lump=.08,seed=s+3); sweep([(.62,s*.56,.18),(.46,s*.6,.44),(.12,s*.42,.62)],[.09,.075,.09],bn,k=12,n=40,lump=.08,seed=s+7)
    for i in range(4): ell((1.12+.13*i,.12+.03*i,.3-.05*i),(.1,.17-.02*i,.17-.025*i),bn,seg=20)
    dk=G['drk']; ell((.34,-.36,.36),(.2,.2,.14),dk,seg=24); c=V((.32,-.5,.3)); lamp_((c.x,c.y,c.z+.2),.42,True,rust,'#ff2a12',.0,10); GL.append((c,.55,'#ff3a1a',.7)); pt(c+V((-.1,-.35,.1)),9,'#ff4a20',.12)
    rock((.0,.4,.0),(1.2,.45,.14),mst,9); rock((1.0,-.35,.03),(.34,.28,.18),mst,5); pebbles(10,[mst,barn,bn],1.25,.6,.07,33); weeds([(-.1,-.3,.6),(.75,-.45,.7)],klp,5,(.25,.45),.036); grass(5,klp,1.2,.5,.3,5)

if __name__=='__main__':
    import json,time as _t
    lk_f=OP+'locks.json'
    for n in sys.argv[1].split():
        f,kw=P[n]; kw=dict(kw); key=kw.pop('lockkey',None); cold=kw.pop('cold',0); mw,mh=kw.pop('mw',.95),kw.pop('mh',.82); t0=_t.time(); start(); G=stones(); mm(); os.environ['AAA_KW']='{"key":64,"fill":30,"rim":128,"rim2":66,"sat":0.85,"low":0.8}' if cold else '{"key":94,"fill":16,"rim":112,"rim2":56,"sat":1.1,"low":2.4}'
        f(); shoot2(n,**kw); D=json.load(open(lk_f)) if os.path.exists(lk_f) else {}; lock=D.get(key) if key and n!=key else None
        r=grade(n,Q=Q_,lock=lock,sat=.8 if cold else 1.02,maxw=mw,maxh=mh)
        print(n,'%.0fs'%(_t.time()-t0),[round(float(v),3) for v in r],flush=True)
        if n==key: D[key]=[float(v) for v in r]; json.dump(D,open(lk_f,'w'))
