"""16 round tokens: one harbour object each on wet slate, one camera, one light. p1_knack.py id ... [final]; no ids = all"""
from p1_lib import *
ids='rebound yard wire brittle trail pileon roll orders pincer surefeet runstart nearmiss crossed third empty deep'.split(); todo=[a for a in sys.argv[1:] if a in ids] or ids
DD='/home/claude/gravetide/assets/knack/'; os.makedirs(DD,exist_ok=True); os.makedirs(OUT+'/kn',exist_ok=True)
def kit_():
    g=globals(); m=dict(wood=M('wood','#c08c54','#5a3a20',None,0,.5,0,5,.7,st=(3,3,.4),edge=.8,wet=.3),red=M('red','#c8442c','#5c1a10','#a07a4c',.3,.45,0,5,.6,edge=.9,wet=.3),rp=M('rp','#dcbf86','#7a5e38',None,0,.8,0,20,.6),iron=M('iron','#8a979b','#30383c','#9a5230',.4,.33,.75,8,.5,edge=1,edgec='#ffffff'),brass=M('brass','#eab04e','#7a4c1c',None,0,.24,.78,9,.35,edge=1,edgec='#fff0c0'),cop=M('cop','#ee9450','#8a4018',None,0,.24,.75,9,.3,edge=1,edgec='#ffe6b8'),lea=M('lea','#9a5e36','#3a2012',None,0,.38,0,8,.5,wet=.5,edge=.9,edgec='#ffd9a0'),cork=M('cork','#b59a78','#5e4a34',None,0,.75,0,7,.9,edge=.7),wax=M('wax','#f6e8c8','#cdb084',None,0,.35,0,7,.2,sss=.3,edge=.3,wet=.3),pew=M('pew','#a8b2b4','#4a5558',None,0,.28,.7,7,.4,edge=1),skin=M('skin','#d99a74','#94583e',None,0,.45,0,6,.2,wet=.2,sss=.15,edge=.25,grime=.5)); g.update(m)
def B(p,s,m,**k): return box(p,s,m,bev=.02,dmg=.02,**k)
def sparks(c,n,L,seed,m,r=.012,up=.6):
    rs=random.Random(seed)
    for i in range(n): d=U((rs.uniform(-1,1),rs.uniform(-1,.4),rs.uniform(0,1)*up)); a=V(c)+d*L*rs.uniform(.3,.5); sweep([a,a+d*L*rs.uniform(.3,.7)],[r,r*.2],m,k=6,n=4)
def fist(p,d,sl):
    p=V(p); d=U(d); hand(p,d,(0,0,-1),skin,2.3,1.35,None,.02,1,r=1.25); sweep([p-d*.62,p-d*.3,p-d*.02],[.21,.19,.17],sl,lump=.12); torus(p-d*.02,.165,.035,sl,d)
def o_rebound():
    c=V((0.02,0,.5)); ell(c,(.56,.5,.5),cork,seg=60)
    for ax in ((.05,.1,1),(.6,-.8,.45),(-.75,-.6,.5)): x=U(ax); u=x.orthogonal().normalized(); v=x.cross(u); rope([c+(u*math.cos(q)*1+v*math.sin(q))*.545 for q in np.linspace(0,6.283,50)],.04,rp)
    torus(c+V((0,0,.58)),.11,.045,rp,(0,1,0)); rope([c+V((0,0,.6)),(-.3,.3,1.1),(-.75,.6,.7),(-1.0,.9,.1)],.045,rp); h=glow('#ffb040',5); q=c+V((.5,-.32,.1)); sparks(q,13,.55,4,h,.02,.9); GL.append((q,.5,'#ffb050',.7)); pt(q+V((.2,-.3,.2)),12,'#ffb050',.05)
def o_yard():
    for i,(a,m) in enumerate(((38,wood),(-40,red))):
        with grp(rotM((0,0,.12+.17*i),0,-3 if i else 0,a)):
            B((0,0,0),(1.62,.34,.13),m,seed=i+3); rivets([(x,y,.07) for x in (-.6,.6) for y in (-.08,.08)],.032,iron)
            for j in range(7): y=-.15+.05*j; s=1 if i else -1; L=R_.uniform(.12,.34); sweep([(s*.76,y,0),(s*(.8+L*.6),y*1.05,.01),(s*(.8+L),y*1.1,.02)],[.036,.028,.003],wood,k=6,n=8)
def o_wire():
    blk=M('blk','#3a4248','#12161a',None,0,.35,0,8,.4,wet=.6,edge=.9); e=V((.02,-.0,.62)); P=[(-1.3,-.7,.13),(-.8,-.62,.13),(-.42,-.35,.24),e]; sweep(P,.15,blk,k=20,n=60); d=U(V((.44,.35,.38))); torus(e,.15,.03,cop,d); rs=random.Random(3)
    tp=[]
    for i in range(15): u=d.orthogonal().normalized(); v=d.cross(u); a=i*2.4; r=.035*math.sqrt(i); o=(u*math.cos(a)+v*math.sin(a)); q=e+o*r; t=e+d*rs.uniform(.38,.62)+o*(r*3.2+.04); sweep([q-d*.05,q+d*.2+o*r*.4,t],[.026,.026,.014],cop,k=8); tp.append(t)
    y=glow('#ffc414',4); 
    for i in range(4): t=tp[-1-i*3]; bolt(t,t+V([(.42,-.1,.2),(.1,.1,.45),(.38,-.35,-.35),(-.3,-.1,.42)][i]),.017,y,i+3,.17,6,1)
    c=e+d*.55; GL.append((c,.85,'#ffd440',.75)); pt(c+V((0,-.3,.2)),30,'#ffd440',.08)
def o_brittle():
    ice=M('ice','#8ad4ee','#2a86b4',None,0,.12,0,4,.35,wet=1,edge=1,edgec='#ffffff',grime=.4,emit='#1a86c0',es=.3); bm0=[((1,.25,.2),.02),((-.35,1,.5),-.05)]
    for s1 in (-1,1):
        for s2 in (-1,1):
            bm=bmesh.new(); bmesh.ops.create_cube(bm,size=.98); bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=Euler((0,0,.55)).to_matrix())
            for (n,o),s in zip(bm0,(s1,s2)): n=U(n); r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=n*o,plane_no=n*s,clear_outer=True); ed=[x for x in r['geom_cut'] if isinstance(x,bmesh.types.BMEdge)]; bmesh.ops.contextual_create(bm,geom=ed)
            me=bpy.data.meshes.new('i'); bm.to_mesh(me); o=bpy.data.objects.new('i',me); bpy.context.collection.objects.link(o); n1,n2=U(bm0[0][0]),U(bm0[1][0]); o.location=-n1*s1*.055-n2*s2*.05+V((0,0,.52)); o.rotation_euler=(.05*s2,.07*s1,.04*s1*s2); b=o.modifiers.new('b','BEVEL'); b.width=.03; b.segments=2; bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='b'); me.materials.append(ice)
    for i in range(9): a=R_.uniform(2.6,6.8); r=R_.uniform(.72,.98); shard((math.cos(a)*r,math.sin(a)*r,.03),(R_.uniform(-1,1),R_.uniform(-1,1),.5),.16,.055,ice,i)
    GL.append((V((0,0,.5)),.8,'#7fdcff',.3)); pt((0,-.02,.55),5,'#9ae6ff',.04)
def o_trail():
    H_=[(-.05,.15,1.5),(-.03,.12,1.0),(.0,.05,.6),(.16,-.02,.3),(.42,-.05,.3),(.56,-.06,.52),(.5,-.06,.78)]; sweep(H_,[.085,.09,.1,.105,.1,.075,.004],iron,k=16,n=70); sweep([(.545,-.06,.55),(.42,-.06,.56),(.36,-.06,.66)],[.04,.025,.003],iron); sweep([(-.05,.16,1.28),(-.06,.17,1.62)],[.13,.14],wood); torus((-.05,.16,1.28),.13,.03,brass,(0,0,1))
    bl_=M('bl','#d01818','#5a0408',None,0,.08,0,5,.05,wet=1,edge=.2,edgec='#ff8a70',emit='#a00808',es=.12); lathe(rotM((.27,-.2,.03)),[(-.0,.004),(.02,.11),(.1,.19),(.2,.18),(.34,.08),(.46,.006)],bl_,40,40,.004); sheet(lambda A,B_:np.stack([.24+np.cos(A*6.283)*B_*.3*(1+.12*np.sin(A*19)),-.2+np.sin(A*6.283)*B_*.17*(1+.1*np.sin(A*25)),.02+0*A],-1),60,8,bl_,True,None,.015); sweep([(.2,-.05,.32),(.25,-.13,.33),(.27,-.18,.38)],[.09,.07,.05],bl_)
    for x,y,r in ((-.3,-.36,.07),(-.52,-.3,.04),(.68,-.42,.05)): ell((x,y,.015),(r*1.3,r,.02),bl_)
def o_pileon():
    cs=[M('s%d'%i,a,b,None,0,.6,0,8,.6,edge=.7) for i,(a,b) in enumerate((('#d83a20','#7a1a10'),('#e8b83a','#7a5212'),('#2a78b8','#123c60')))]
    for i,a in enumerate((-90+0,30,150)): t=math.radians(a); o=V((math.cos(t),math.sin(t),0)); fist(o*.6+V((0,0,.36)),-o,cs[i])
    h=glow('#ffc050',5); sparks((0,0,.55),10,.35,3,h,.016,1.4); GL.append((V((0,0,.55)),.4,'#ffc060',.8)); pt((0,-.1,.95),10,'#ffc060',.05)
def bell_(p,K,rx=0,ry=0):
    with grp(rotM(p,rx,ry,0,K)): lathe(rotM((0,0,0)),[(.62,.02),(.6,.14),(.56,.2),(.42,.235),(.22,.265),(.08,.33),(.0,.43),(-.01,.4)],brass,90,70,.02); [torus((0,0,z),r,q,brass,k=8,n=60) for z,r,q in ((.03,.41,.026),(.46,.235,.014),(.4,.245,.012),(.14,.31,.012))]; torus((0,0,.7),.1,.035,brass,(0,1,0)); ell((0,-.05,-.02),(.08,.08,.08),iron)
def o_roll(): bell_((0,0,.1),1.45,0,7); rope([(.12,0,1.12),(.3,.1,1.28),(.55,-.1,.9),(.62,-.4,.3),(.5,-.62,.06),(.2,-.72,.05)],.035,rp); sweep([(.2,-.72,.05),(.05,-.75,.05)],[.06,.075],rp); pt((-.3,-1,.9),10,'#ffd080',.1)
def o_orders():
    with grp(rotM((.3,.05,0),0,0,0)): lathe(rotM((0,0,0)),[(.0,.42),(.03,.43),(.08,.4),(.5,.35),(.84,.33),(.9,.35),(.92,.31),(.925,.0)],pew,80,60,.02); [torus((0,0,z),r,.022,pew,k=8,n=60) for z,r in ((.12,.4),(.72,.34))]; sweep([(.36,-.1,.78),(.62,-.18,.74),(.66,-.2,.45),(.4,-.12,.2)],[.05,.055,.05,.045],pew,flat=(1,.7))
    candle((-.5,-.3,.05),.52,.13,wax,False,3); lathe(rotM((-.5,-.3,0)),[(.0,.1),(.02,.24),(.07,.27),(.08,.24),(.04,.0)],brass,50,20,.02); sweep([(-.5,-.3,.55),(-.49,-.3,.66)],[.016,.014],M('wk','#1a1210','#0a0606',None,0,.8)); ell((-.49,-.3,.665),.02,glow('#ff5a1a',6)); GL.append((V((-.49,-.3,.67)),.12,'#ff7a30',.8)); sm=fire_mat('#a8c0c4','#e8f2f2',1.0,1.0,.66,1.75,.75); sweep([(-.49,-.3,.68),(-.42,-.3,.84),(-.56,-.28,1.02),(-.44,-.28,1.22),(-.56,-.26,1.45),(-.5,-.25,1.7)],[.014,.04,.055,.07,.085,.1],sm,n=80,k=18)
def o_pincer():
    with grp(rotM((0,.02,.16),0,0,-28)):
        for s in (-1,1):
            sweep([(s*-.24,-.95,.0),(s*-.2,-.6,0),(s*-.09,-.2,s*.02),(0,.02,s*.03),(s*.26,.22,0),(s*.36,.5,0),(s*.22,.76,0),(s*.09,.83,0)],[.055,.06,.075,.1,.1,.09,.08,.03],iron,k=14,n=90,flat=(1,.8)); ell((s*-.245,-.98,0),.085,iron); sweep([(s*-.235,-.9,0),(s*-.19,-.52,0)],[.075,.075],red,k=14)
        sweep([(0,.02,-.1),(0,.02,.13)],[.11,.11],brass,k=20,n=6)
def o_surefeet():
    with grp(rotM((.12,.12,.16),0,0,0)):
        with grp(rotM((0,0,0),0,16,0)):
            with grp(rotM((0,0,0),0,0,-68)):
                boot(1,0,0,lea,.42,0,iron,0,2.25,1.1)
                ell((0,0,1.12),(.225,.225,.05),M('dk','#0a0605','#040202',None,0,.9,0,5,0,edge=0)); torus((0,0,1.12),.25,.045,lea,k=10,n=40); sl=M('sl','#4a2c1c','#1a0e08',None,0,.5,0,8,.5,edge=.8); P=[(0,.24,.0),(.0,.1,0),(0,-.15,0),(0,-.4,0),(0,-.5,0)]
                sweep([(0,.23,.0),(0,.08,.0),(0,-.12,.0),(0,-.32,0),(0,-.5,.02)],[.15,.15,.13,.17,.1],sl,k=24,n=60,flat=(.34,1.05),up=(0,0,1)); box((0,.15,-.08),(.26,.24,.12),sl,bev=.02)
                for s in (-1,1):
                    for i in range(8): t=i/7; y=.22-.7*t; w=float(np.interp(t,[0,.2,.45,.75,1],[.12,.14,.125,.17,.09])); ell((s*w,y,-.05-.07*(y>.03)),(.034,.034,.045),iron,seg=12)
        for i,z in enumerate((.42,.54,.66,.78)): pass
    pt((-.5,-1.2,.4),9,'#ffd8a8',.1)
def o_runstart():
    rm=M('rm','#d6eef2','#7ab4c4',None,0,.12,0,7,.3,wet=1,edge=.5,grime=.2,emit='#4ab0cc',es=.25); dk=M('dk','#0a1418','#04080a',None,0,.25,0,5,.2,edge=0); rs=random.Random(5)
    with grp(rotM((.08,-.02,0),0,0,-24)):
        w=[0,.17,.215,.2,.15,.135,.17]; wl=[0,.2,.25,.23,.165,.14,.17]
        def side(P,s): return [(s*a,y,.035) for a,y in P]
        sole=[(.0,.66),(.13,.6),(.23,.4),(.235,.18),(.17,-.04),(.15,-.13)]; heel=[(.165,-.27),(.18,-.42),(.13,-.56),(0,-.61)]
        for P in (sole,heel):
            L=side(P,-1)+side(P,1)[::-1]; L=L[1:] if P is sole else L; C=np.array(L)[:,:2]; m=C.mean(0); T=cr(np.array(L+[L[0]]),90); sweep([tuple(p) for p in T],.036,rm,k=9,n=110,lump=.3); sheet(lambda A,B_,T=T,m=m:np.stack([m[0]+(np.interp(A,np.linspace(0,1,90),T[:,0])-m[0])*B_,m[1]+(np.interp(A,np.linspace(0,1,90),T[:,1])-m[1])*B_,.012+0*A],-1),80,6,dk,True,None,.01)
        for y in (.46,.32,.18,.04): [ell((x*(1 if y>.1 else .75),y,.03),(.034,.034,.03),rm,seg=12) for x in (-.13,0,.13)]
        for x,y in ((-.08,-.35),(.08,-.35),(-.07,-.47),(.07,-.47)): ell((x,y,.03),(.034,.034,.03),rm,seg=12)
        for i in range(46): a=rs.uniform(math.pi*1.02,math.pi*1.98) if i<34 else rs.uniform(-.5,3.6); r=rs.uniform(.12,.5); d=V((math.cos(a)*.75,math.sin(a)*.6,rs.uniform(.5,1.3))); p=V((math.cos(a)*.26,-.4+math.sin(a)*.26,.05)) if i<34 else V((math.cos(a)*.34,.25+math.sin(a)*.4,.03)); q=p+d*r; k=rs.uniform(.018,.05)*(1 if i<34 else .8); sweep([q-d.normalized()*k*2.2,q],[.004,k],rm,k=10,n=8)
        for i in range(9): a=math.pi*(1.08+.105*i); p=V((math.cos(a)*.27,-.38+math.sin(a)*.27,.02)); sweep([p,p+V((math.cos(a)*.1,math.sin(a)*.1,.13)),p+V((math.cos(a)*.2,math.sin(a)*.18,.2+.1*(i%2)))],[.07,.045,.008],rm,k=9,n=12)
def o_nearmiss():
    ft=M('ft','#c8965a','#a87842',None,0,.75,0,7,.6,edge=.5,grime=.7); 
    with grp(rotM((0,.05,.16),14,0,0)):
        def rel(A,z): return .02*np.sin(A*12.566+.5)
        lathe(rotM((0,0,0)),[(.0,.95),(.015,.97),(.03,.9),(.02,.6),(.04,.46),(.16,.44),(.42,.4),(.6,.35),(.66,.24),(.62,.1),(.6,.0)],ft,140,120,.03,lambda A,z:.05*np.sin(A*12.566+.6)*(z<.035)); o=bpy.context.collection.objects[-1]; torus((0,0,.13),.45,.05,red,k=10,n=60); torus((0,0,.19),.435,.03,red,k=10,n=60)
        c=V((-.06,-.385,.42)); n=U((-.12,-1,.25)); dk=M('dk','#04080a','#020304',None,0,.9,0,5,0,edge=0)
        with grp(frame(c,n)): sweep([(0,0,-.03),(0,0,.035)],[.15,.15],dk,k=24,n=4,cap=False); torus((0,0,.035),.155,.026,M('sg','#3a2010','#120804',None,0,.8),k=8,n=30); [sweep([(math.cos(a)*.16,math.sin(a)*.16,.03),(math.cos(a)*.24,math.sin(a)*.24,.05+.03*(i%2))],[.02,.003],ft,k=6,n=5) for i,a in enumerate(np.linspace(0,6.283,12)[:-1])]
def o_crossed():
    for i,s in enumerate((-1,1)):
        a=V((-s*.62,-.72,.1+.12*i)); b=V((s*.5,.58,.12+.12*i)); d=U(b-a); sweep([a,b],.06,wood,k=14,n=30,lump=.06); [wrap(a.lerp(b,t),d,.068,.02,rp,5) for t in (.84,)]; wrap(a.lerp(b,.12),d,.068,.02,rp,3); u=V((0,0,1)).cross(d).normalized(); e=b+d*.44; sweep([b-d*.1,b+d*.16],[.075,.045],iron,k=12); sweep([b+d*.1,b+d*.26,e],[.045,.04,.03],iron)
        sweep([e-d*.04,e+d*.06,e+d*.22],[.05,.06,.002],iron,k=10,flat=(1.7,.6),up=tuple(u)); [sweep([e+d*.06,e-d*.06+u*q*.12,e-d*.2+u*q*.2],[.045,.045,.003],iron,k=8) for q in (-1,1)]
def o_third():
    dk=M('dk','#a86a3a','#4a2812',None,0,.32,.7,8,.4,edge=.9,edgec='#ffcf98'); lit=M('lit','#ffcf60','#c88a2a',None,0,.2,.6,8,.3,edge=1,edgec='#fff6d8',emit='#ff9a20',es=.35)
    for i,(x,y,m) in enumerate(((.03,.04,dk),(-.06,-.02,dk),(.04,-.02,lit))):
        z=.12+.235*i
        with grp(rotM((x,y,z),2*(i-1),2*(1-i),0)):
            lathe(rotM((0,0,0)),[(-.1,.0),(-.1,.6),(-.08,.66),(.08,.66),(.1,.62),(.1,.54),(.075,.52),(.075,.0)],m,100,50,.004); torus((0,0,.085),.44,.014,m,k=6,n=60)
            sweep([(0,-.27,.09),(0,.2,.09)],.045,m,k=10); sweep([(-.24,-.08,.09),(-.17,-.24,.09),(0,-.3,.09),(.17,-.24,.09),(.24,-.08,.09)],.042,m,k=10); torus((0,.28,.09),.08,.03,m); sweep([(-.14,.12,.09),(.14,.12,.09)],.036,m,k=8); [sweep([(math.cos(a)*.65,math.sin(a)*.65,-.07),(math.cos(a)*.65,math.sin(a)*.65,.07)],.02,m,k=5,n=3) for a in np.linspace(math.pi,2*math.pi,30)]
    GL.append((V((.04,-.02,.7)),.95,'#ffb840',.45)); pt((-.2,-.5,1.5),14,'#ffc860',.1)
def o_empty():
    w=V((.12,-.42,.2)); d=U((-.1,1,.12)); hand(w,d,(0,-.12,1),skin,2.75,.16,None,.75,1,r=1.12); sl=M('sl','#3f7ca0','#143044',None,0,.6,0,8,.6,edge=.7); sweep([w-d*.75,w-d*.4,w-d*.05],[.25,.22,.2],sl,lump=.12); torus(w-d*.05,.19,.045,sl,d); pt((-.3,-.6,1.4),10,'#ffd8a8',.15)
def o_deep():
    lathe(rotM((0,.1,0)),[(.0,.42),(.08,.43),(.1,.3),(.2,.25),(.5,.25),(.56,.32),(.64,.32),(.66,.2),(.8,.1),(.98,.08),(.99,.0)],brass,80,70,.02); rivets([(math.cos(a)*.36,.1+math.sin(a)*.36,.09) for a in np.linspace(0,6.283,9)[:-1]],.04,iron); sweep([(-.15,.1,.36),(-.62,.0,.36)],[.15,.15],brass,k=24,n=8); torus((-.62,0,.36),.16,.045,brass,(1,.2,0)); sweep([(-.6,.0,.36),(-.68,-.02,.36)],[.1,.1],M('dk','#060c10','#020406',None,0,.6),k=20,n=4)
    rw=red; torus((0,.1,1.0),.36,.055,rw,(0,-.25,1),k=12,n=60); [sweep([(0,.1,1.0),(math.cos(a)*.35,.1+math.sin(a)*.35,1.0+.087*math.sin(a))],.04,rw,k=9,n=5) for a in np.linspace(0,6.283,6)[:-1]]; ell((0,.09,1.02),.085,brass)
    bb=bpy.data.materials.new('bb'); bb.use_nodes=True; N=bb.node_tree.nodes; L=bb.node_tree.links; p=N['Principled BSDF']; lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; p.inputs['Base Color'].default_value=rgb('#bfeefa'); p.inputs['Roughness'].default_value=.05; p.inputs['Emission Color'].default_value=rgb('#8fe0f4'); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=1.3; L.new(lw.outputs['Facing'],mu.inputs[0]); L.new(mu.outputs[0],p.inputs['Emission Strength']); ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.8; ad.inputs[2].default_value=.12; L.new(lw.outputs['Facing'],ad.inputs[0]); L.new(ad.outputs[0],p.inputs['Alpha'])
    for x,z,r in ((-.78,.5,.1),(-.7,.74,.14),(-.86,.98,.09),(-.66,1.14,.17),(-.88,1.36,.11),(-.55,1.42,.08)): ell((x,-.1,z),r,bb,seg=32); ell((x-r*.35,-.1-r*.8,z+r*.45),r*.14,glow('#f4ffff',4),seg=8)
SC=dict(yard=1.18,wire=1.05,brittle=.95,trail=1.12,pileon=1.08,pincer=1.22,surefeet=1.12,runstart=1.15,nearmiss=.86,crossed=1.12,empty=1.22,orders=1.08,rebound=1.1,roll=1.05)
CFG=dict(trail=(0,.08),deep=(-.14,.12),orders=(0,.05),surefeet=(0,.02),roll=(.02,.05),empty=(.0,.02),pincer=(0,-.1),yard=(0,-.12),crossed=(0,-.1),runstart=(0,-.2),nearmiss=(0,-.12),rebound=(0,.0))
def shoot(n):
    global R_; R_=random.Random(3); start(); kit_(); g0=grp(rotM((0,0,0),k=SC.get(n,1.0)));
    with g0: globals()['o_'+n]()
    sl=M('slate','#34424a','#131b20',None,0,.42,0,2.2,.6,edge=.3,wet=.12,grime=.6); g=sheet(lambda A,B_:np.stack([(A-.5)*9,(B_-.5)*9,-.03+.035*fbm(np.stack([A*14,B_*14,A*0],-1),4,3)],-1),160,160,sl,False,None,0); g.modifiers.clear()
    co=bpy.data.collections.new('objs'); [co.objects.link(o) for o in bpy.data.objects if o.type=='MESH' and o is not g]; b0=set(bpy.data.objects); rig(1.7,k=.95)
    for o in set(bpy.data.objects)-b0:
        if o.location.y>0: o.light_linking.receiver_collection=co; o.data.energy*=.8
    lamp((1.6,2.4,1.5),45,'#8fd0e0',1.2,(0,0,0)); dx,dz=CFG.get(n,(0,0)); H=2.36; cam(H,el=40,cx=dx,cz=.42+dz); c=bpy.context.scene.camera; px=384 if FIN else 256; bpy.context.view_layer.update(); import aaa; aaa._mats(2.2); f=render('kn/'+n,px,samples=48 if FIN else 14,transparent=False); A=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255; Y,X=np.mgrid[0:px,0:px].astype(np.float32); h=np.zeros_like(A); sc=px/(H*1.06)
    for p,r,col,st in GL: w=w2c(bpy.context.scene,c,V(p)); d=np.hypot(X-w.x*px,Y-(1-w.y)*px)/(r*sc); C=np.array([int(col[i:i+2],16)/255 for i in (1,3,5)]); q=np.exp(-(d*1.9)**2)*.6+np.exp(-(d*4.5)**2)*.2; h=1-(1-h)*(1-np.clip(q[...,None]*C*st,0,1))
    k=np.clip((A[...,0]-.74)/.2,0,1)*np.clip((A[...,0]-A[...,2])/.1-.3,0,1); A=A.copy(); A[...,2]*=1-k*.55; A[...,1]*=1-k*.13; o=A**.9; o=o+(o*o*(3-2*o)-o)*.4; m=o.mean(-1,keepdims=True); o=np.clip(m+(o-m)*1.0,0,1); r=np.hypot(X/px-.5,Y/px-.5); v=1-.82*ss(.3,.52,r); ink=np.array([.03,.045,.052]); o=ink*(1-v[...,None])+o*v[...,None]; o=1-(1-o)*(1-h*.8); im=Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).resize((192,192),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,60,1)); im.save(f'{OUT}/kn/t_{n}.png')
    if FIN: im.save(f'{DD}{n}.webp',quality=90,method=6)
    print('ok',n,flush=True)
import traceback
for n in todo:
    try: shoot(n)
    except Exception: print('ERR',n,traceback.format_exc()[-500:],flush=True)
