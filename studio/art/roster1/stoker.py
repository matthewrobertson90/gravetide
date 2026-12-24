from rk import *
def ember(name,hot='#ffb24a',cold='#3a0d06',s=5,scale=9,lo=.42,hi=.62):
    """banked coal: dark crust with burning cracks"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=5; L.new(tc.outputs['Object'],n.inputs[0]); r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=lo; e[0].color=rgb(cold); e[1].position=hi; e[1].color=rgb(hot); q=e.new((lo+hi)/2); q.color=rgb('#ff5a1c'); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=s; p.inputs['Base Color'].default_value=(.01,.01,.01,1); return m
def m_black(): return bpy.data.materials.get('blk') or M('blk','#0c1114','#030405',None,0,.9,0,6,.1,edge=0,grime=0)
def mk(n): return bpy.data.materials.get('hole') or glow('#c8360c',1.4)
def cowl(p,yaw,s,m,lit,hm,cold,tilt=0,seed=0):
    """ship's ventilator: straight pipe, elbow, trumpet mouth"""
    with grp(rotM(p,tilt,0,yaw,s)):
        q=sweep([(0,.02,-.1),(0,.02,.12),(0,.02,.3),(0,-.02,.44),(0,-.13,.53),(0,-.24,.54)],[.105,.105,.11,.135,.18,.235],m,n=50,k=28,lump=.05,seed=seed,cap=False)
        torus((0,-.27,.54),.235,.034,m,(0,1,.0),(1,0,0),k=10,n=36); [ell((0,-.262,.54),(.215,.012,.215),mk('hole') ,seg=28),ell((-.0,-.27,.52),(.19,.02,.19),hm,seg=28)] if lit else [ell((0,-.262,.54),(.215,.02,.215),m_black(),seg=28),ell((.03,-.268,.47),(.11,.016,.08),cold,seg=16)]
        for z in (0.03,.2): torus((0,.02,z),.112,.02,m)
        rivets([(math.sin(a)*.125,.02-math.cos(a)*.125,.115) for a in np.linspace(-1.6,1.6,6)],.014,m)
        if lit:
            pass
        for a in (.5,1.55,2.6): sweep([(math.cos(a)*.21,-.285,.54+math.sin(a)*.21),(0,-.315,.54),(-math.cos(a)*.21,-.285,.54-math.sin(a)*.21)],.014,m,k=7); ell((0,-.32,.54),(.035,.02,.035),m,seg=12)
def build(pose):
    start(); at=pose=='a'; m=mats(); S=(-1,1); ir=M('boil','#4e5658','#1d2224','#a4532a',.62,.5,.6,3.5,.7,edge=1,edgec='#f0cfa6',streak=.3,streakc='#7d3d20',top='#8a4a2a',topamt=.1,wet=.15); ir2=M('boil2','#6f6a60','#2a2725','#a4532a',.4,.4,.8,7,.5,edge=1,edgec='#ffe0b0'); sk=M('sk','#8f8a80','#3d3b3a','#7a4436',.45,.5,0,5,.6,wet=.5,sss=.1,edge=.6,streak=.35,streakc='#1c1c1e'); shirt=M('shirt','#6a4038','#23120f','#2c2a2a',.4,.8,0,6,.5,edge=.6); hot=ember('hot','#ffc860','#c02a04',4,7,.38,.66); coal=ember('coal','#ffd06a','#2c0803',8,9,.4,.58); cold=ember('cold','#a83a14','#050304',.5,9,.62,.8); tr=M('tr','#2b2c30','#0d0f12','#5a3420',.35,.6,0,6,.5,edge=.6,wet=.2)
    D=V((0,-.02,.0)) if at else V((0,0,-.04)); lean=pivot((0,0,.8),-9 if at else 7,0,0); X=lambda p:lean@(V(p)+D)
    dz,dr=1.17,.335   # furnace mouth
    for s in S:
        x=s*(.33+.08*at); y=(-.16 if s<0 else .08); sweep([(s*.24,.02,.86),(x*1.05,y*.7-.05,.56),(x,y,.34)],[.27,.215,.165],tr,lump=.12); boot(s,x,y,m['lea'],.42,0,m['iron'],18,1.45,1.25)
    prof=[(.74,.40),(.82,.52),(.98,.6),(1.2,.635),(1.42,.62),(1.6,.55),(1.72,.42),(1.8,.24)]
    def rel(A,z):
        r=.016*fbm(np.stack([np.sin(A*6.28)*2.2,np.cos(A*6.28)*2.2,z*3],-1),4,3)
        for c in (.86,1.56): r=r+.026*(np.abs(z-c)<.045)
        return r
    with grp(lean@Matrix.Translation(D)):
        PP=np.array(prof)
        def kp(A,W): z=cr(PP,300)[np.clip((W*299).round().astype(int),0,299)][...,0]; x=np.sin(A*6.2832)*.63; return ~((np.cos(A*6.2832)>0)&(np.hypot(x,z-dz)<dr-.01))
        body=lathe(Matrix.Scale(1,4),prof,ir,260,170,.05,rel,kp); 
        for a in np.linspace(0,6.283,34,endpoint=False):
            for z,r in ((.86,.6),(1.56,.6)): ell((math.sin(a)*r,-math.cos(a)*r,z),.021,ir2,seg=8)
        for a in (-1.25,1.25): 
            for z in np.linspace(.96,1.46,7): r=np.interp(z,PP[:,0],PP[:,1])+.012; ell((math.sin(a)*r,-math.cos(a)*r,z),.018,ir2,seg=8)
        # mouth: flange, clamps, liner, fire
        fc=V((0,-.61,dz)); [torus(fc+V((0,y,0)),dr+q,t,ir2,(0,1,0),k=12,n=60) for y,q,t in ((.03,.03,.055),(-.04,0,.03))]
        for a in np.linspace(.3,6.58,10,endpoint=False): ell(fc+V((math.cos(a)*(dr+.045),-.03,math.sin(a)*(dr+.045))),(.026,.03,.026),ir,seg=10)
        ell((0,-.18,dz),(.4,.3,.38),ember('liner','#ffa030','#6a1204',3.6 if at else 1.4,4,.34,.7),seg=30)
        rs=random.Random(4)
        for i in range(34): x=rs.uniform(-.3,.3); b=-.2+.0*x+rs.uniform(-.05,.09)-.3*x*x; q=ell((x,rs.uniform(-.56,-.36),dz+b+(.0 if at else 0)),rs.uniform(.045,.075),coal,seg=10); disp(q,.05,.05)
        hinge=V((dr+.09,-.6,dz))
        with grp(Matrix.Translation(hinge)@Euler((0,0,math.radians(-128 if at else 0))).to_matrix().to_4x4()@Matrix.Translation(-hinge)):
            y=-.665; d0=V((0,y,dz)); torus(d0,dr-.02,.045,ir2,(0,1,0),k=12,n=60); 
            def disc(A,W): r=W*(dr-.01); return np.stack([np.sin(A*6.2832)*r,np.full(A.shape,y)-.05*(1-W**2)+.006*fbm(np.stack([np.sin(A*6.28)*r*9,np.cos(A*6.28)*r*9,W*0],-1),3,2),dz+np.cos(A*6.2832)*r],-1)
            def slit(A,W): r=W*dr; x=np.sin(A*6.2832)*r; z=np.cos(A*6.2832)*r; g=np.zeros(A.shape,bool); 
            sheet(disc,220,60,ir,True,lambda A,W:~sum([(np.abs(np.cos(A*6.2832)*W*dr-zz)<.026)&(np.abs(np.sin(A*6.2832)*W*dr)<ww) for zz,ww in ((.15,.17),(.05,.235),(-.05,.235),(-.15,.17))]).astype(bool),.035)
            if not at: ell((0,y+.05,dz),(.27,.02,.24),ember('sl','#ffc46a','#ff5a1c',5,5,.3,.65),seg=30)
            for zz in (.1,0,-.1): pass
            for z in (.17,-.17): sweep([hinge+V((.03,-.06,z)),(0,y-.05,dz+z*1.35),(-.2,y-.03,dz+z*1.3)],.03,ir2,flat=(.45,1.3),up=(0,-1,0),k=8)
            sweep([(-.24,y-.03,dz),(-.27,y-.12,dz),(-.36,y-.13,dz)],[.03,.028,.022],m['brass'],k=9); ell((-.39,y-.13,dz),.04,m['brass'],seg=14)
        for z in (.17,-.17): sweep([hinge+V((0,0,z-.06)),hinge+V((0,0,z+.06))],.042,ir2,k=10)
        if at:
            for i,(x,h,r) in enumerate(((-.17,.42,.06),(.03,.62,.075),(.19,.38,.055),(-.06,.4,.05))): flame((x,-.62,dz-.16),h,r,'#ff5210',9,i,(.05,-.35),'#fff0a8',4,.7,.22)
        # yoke of pipes over the shoulders, gauge, belt
        sweep([(-.58,.12,1.62),(-.3,.2,1.86),(0,.24,1.92),(.3,.2,1.86),(.58,.12,1.62)],.085,ir2,k=14,n=50,lump=.05)
        sweep([(.2,-.5,1.62),(.36,-.52,1.5),(.47,-.46,1.3),(.5,-.38,.98)],.032,m['brass'],k=9); 
        with grp(frame((-.25,-.53,1.63),(-.25,-1,.35))): sweep([(0,0,-.05),(0,0,.03)],.085,m['brass'],k=22,n=4); ell((0,0,.036),(.07,.07,.006),M('dial','#efe6c8','#c9bb90',None,0,.4,0,9,.1,edge=0),seg=18); sweep([(0,0,.045),(.045,.03,.045)],[.007,.004],m['coral'],k=5)
        V_=[((-.5,.1,1.72),-14,1.0,-8,True),((.0,.34,1.84),0,1.02,0,at),((.5,.1,1.72),14,1.0,-8,at)]
        for i,(p,yw,s,t,l) in enumerate(V_): cowl(p,yw,s*1.12,ir2 if 0 else ir,l,hot,cold,t,i); q=V(p)+V((math.sin(math.radians(yw))*.36,-.36,.6)); 
        for i,(p,yw,s,t,l) in enumerate(V_):
            if l: q=V(p)+V((math.sin(math.radians(yw))*.3,-.32,.6)); GL.append((q,.5 if at else .42,'#ff8a34',.8)); pt(q+V((0,-.15,0)),2.5,'#ff7a2c',.1)
            if l and at: flame(q+V((0,-.02,-.1)),.62,.12,'#ff4a10',4.5,30+i,(.1*(i-1),-.2),'#ffd070',4,.3,0)
    # belt, braces, skirt of leather
    robe([(.92,.56,.52,0,.0),(.7,.56,.53,0,0),(.46,.58,.55,0,0)],m['lea'],8,.05,4,.35,0,8,nu=320,nv=80); rope([(math.sin(q)*.61,-math.cos(q)*.58,.86+.02*math.sin(q*3)) for q in np.linspace(0,6.6,40)],.034,m['rope'])
    # head, sunk between the pipes
    hc=X((0,-.4,1.93)); HM=pivot(hc,-22 if at else -4,0,8)
    sweep([X((0,-.05,1.72)),hc+V((0,.08,-.06))],[.26,.17],sk,k=18)
    with grp(HM):
        head(hc,sk,1.5,1.35,1.3,1.3,1.6,1.0 if at else .0,1.0,lid=.2,eye='#ffb45a',lit=5,eyecol='#f0d8a0',mouthdark=glow('#ff5a14',1.8) if at else None)
        for s in S:
            e=hc+V((s*.063,-.185,.012)); torus(e,.052,.016,m['brass'],(s*.15,1,0),k=8,n=24); ell(e,(.046,.012,.046),glow('#ff9a3c',2.6),seg=16); GL.append((e,.16,'#ff9a3c',.6))
        sweep([hc+V((-.17,-.05,.02)),hc+V((-.12,-.165,.015))],.014,m['lea'],k=7); sweep([hc+V((.17,-.05,.02)),hc+V((.12,-.165,.015))],.014,m['lea'],k=7); sweep([hc+V((-.02,-.2,.02)),hc+V((.02,-.2,.02))],.014,m['brass'],k=7)
        def cp(A,Y): a=A*2*np.pi; r=np.interp(Y,[0,.35,.7,.85,1],[.005,.16,.225,.215,.19]); z=np.interp(Y,[0,.35,.7,.85,1],[.205,.195,.13,.09,.06]); return np.stack([hc.x+np.sin(a)*(r+.008*np.cos(a*8)),hc.y+.03-np.cos(a)*(r*1.03),hc.z+z+.012*fbm(np.stack([np.sin(a)*2,np.cos(a)*2,Y*3],-1),3,2)],-1)
        sheet(cp,120,40,shirt,True,None,.02); sheet(lambda A,Y:np.stack([hc.x+(A-.5)*.34,hc.y-.14-.13*np.sin(A*np.pi)*Y-.03*np.sin(A*np.pi),hc.z+.085-.03*Y-.05*(2*A-1)**2],-1),30,12,m['lea'],False,None,.02)
    # arms of a man who has shovelled for forty years
    if at: eL,wL=X((-.98,-.05,1.5)),X((-1.1,-.4,1.84)); eR,wR=X((1.0,-.08,1.36)),X((1.2,-.42,1.66))
    else: eL,wL=V((-.98,-.02,1.14)),V((-.98,-.42,1.04)); eR,wR=V((1.0,.0,1.16)),V((.98,-.36,.82))
    for s,e,w in ((-1,eL,wL),(1,eR,wR)):
        sh=X((s*.6,.04,1.52)); f=(w-e).normalized(); q=fuse([ell(sh,(.25,.25,.24)),sweep([sh,sh.lerp(e,.5),e],[.19,.19,.135],k=18),ell(sh.lerp(e,.55)+V((0,-.06,0)),(.16,.15,.2)),sweep([e,e.lerp(w,.35),e.lerp(w,.75),w],[.135,.17,.13,.1],k=18)],None,.022,4); disp(q,.04,.14); disp(q,.015,.04); paint(q,sk)
        sleeve([sh-(e-sh)*.25,sh,sh.lerp(e,.35),sh.lerp(e,.55)],[.2,.27,.245,.235],shirt,6,.03,.03,8+s,.3,nu=150,nv=60); torus(e.lerp(w,.82),.125,.03,m['lea'],f,k=9)
    # shovel
    if at: ax=U((-.42,-.12,1)); g=grip(wL,V((-.1,-1,.25)),ax,sk,1.95,None,1.35,1.15,-1); lo,hi=g-ax*.62,g+ax*.42; bl=ax
    else: ax=U((.05,.1,1)); g=grip(wL,V((-.1,-1,-.1)),ax,sk,1.95,None,1.35,1.15,-1); hi,lo=g+ax*.55,g-ax*.5; bl=-ax
    a0=lo if at else hi; b0=hi if at else lo; sweep([a0,a0.lerp(b0,.5),b0],[.036,.04,.042],m['wood'],k=12,lump=.08); sx=U(V((1,.25,0))-bl*V((1,.25,0)).dot(bl)); nn=U(bl.cross(sx)); nn=nn if nn.y<0 else -nn
    sweep([a0-sx*.13,a0,a0+sx*.13],.034,m['wood'],k=9); wrap(b0-bl*.05,bl,.05,.014,m['rope'],4)
    def blade(A,Y): x=(A-.5)*2; w=.215*(1-.12*Y+.05*np.sin(Y*3)); w=w*np.sqrt(np.clip(1-np.clip((Y-.72)/.3,0,1)**2*.75,0,1)); q=x*w; d=.07*x*x-.02+.05*(Y-.4)**2+.006*fbm(np.stack([x*2,Y*4,x*0],-1),3,3); return np.array(b0-bl*.03)+q[...,None]*np.array(sx)+(Y*.52)[...,None]*np.array(bl)+(-d)[...,None]*np.array(-nn)
    sheet(blade,40,40,ir2,False,lambda A,Y:~((Y>.9)&(vn(np.stack([A*14,A*0,A*0],-1),4)>.35)),.026); sweep([b0-bl*.14,b0+bl*.2],[.06,.03],ir2,k=10)
    for x in (-1,1): sweep([tuple(blade(np.array([.5+.5*x]),np.array([t]))[0]) for t in np.linspace(0,.7,6)],.016,ir2,k=6)
    # other hand
    if at: hand(wR,V((.35,-.6,.75)),V((-.3,-.7,-.4)),sk,2.0,.3,m['nail'],.6,-1,r=1.35)
    else: hand(wR,V((-.1,-.45,-.9)),V((-.7,.5,0)),sk,1.65,.75,m['nail'],.3,1,r=1.35)
    fw=X((0,-1.0,dz)); pt(fw,11 if at else 3,'#ff7a2c',.15); GL.append((X((0,-.66,dz+.05)),1.0 if at else .55,'#ff7a30',.5 if at else .45))
    barnacles(body,34,.034,m['barn'],lambda p,n:p[2]<1.05 and abs(p[0])>.36,4,2.4,.0)
    finish('stoker',pose,3.6,1.46,16,cx=-.12,k=.95)
run('stoker',build,foot=.889)
