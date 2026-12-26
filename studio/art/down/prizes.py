"""python3 prizes.py "x_fathom x_nail x_pen x_sail x_chisel" [final] : five things brought up from the drowned town, for assets/item (384 px).
Uses props.py for the kit and materials and items/post.py for the finish. Long things lie corner to corner so that they fill the tile."""
import sys,os
_h=os.path.dirname(os.path.abspath(__file__)); exec(compile(open(_h+'/props.py').read().rsplit("if __name__=='__main__':",1)[0].replace('os.path.dirname(os.path.abspath(__file__))',repr(_h)),'props','exec'),globals()); P.clear()
import types; ps=types.ModuleType('ps'); exec(open(ST+'/art/items/post.py').read().split("\nif __name__")[0],ps.__dict__)
I4=Matrix(); tilt=lambda a,b=0:Matrix.Rotation(math.radians(a),4,'Y')@Matrix.Rotation(math.radians(b),4,'Z')
def x_fathom():
    bz,iron,rope_=g_('bz iron rope'); ring=lambda z,r,w,m=bz:torus((0,0,z),r,w,m,n=70,k=12); flat=lambda X,z:0*z
    with grp(tilt(9)):
        lathe(I4,[(-1.02,.02),(-1.0,.46),(-.95,.52),(-.88,.50),(-.82,.36),(-.74,.32),(-.66,.42),(-.60,.44),(-.56,.36)],bz,110,90,.03,flat); lathe(I4,[(.60,.36),(.64,.46),(.70,.46),(.76,.36),(.90,.20),(.97,.17),(1.0,.10),(1.02,.01)],bz,110,80,.03,flat)
        gl=bpy.data.materials.new('chim'); gl['aaa']=1; gl.use_nodes=True; N=gl.node_tree.nodes; L=gl.node_tree.links; o=N['Material Output']; t=N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(1,.93,.80,1); s=N.new('ShaderNodeBsdfGlossy'); s.inputs['Roughness'].default_value=.08; s.inputs[0].default_value=(.20,.10,.04,1); f=N.new('ShaderNodeLayerWeight'); f.inputs[0].default_value=.28; x=N.new('ShaderNodeMixShader'); e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=rgb('#ff6a10'); e.inputs[1].default_value=.30; ad=N.new('ShaderNodeAddShader'); L.new(f.outputs['Facing'],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(s.outputs[0],x.inputs[2]); L.new(x.outputs[0],ad.inputs[0]); L.new(e.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],o.inputs[0])
        lathe(I4,[(-.58,.34),(-.42,.46),(-.2,.52),(.05,.46),(.3,.36),(.62,.33)],gl,90,60,.012,flat); [ring(z,r,.028) for z,r in ((-.56,.40),(.60,.40))]
        [sweep([(math.cos(a)*r,math.sin(a)*r,z) for r,z in ((.42,-.58),(.55,-.40),(.60,-.18),(.54,.08),(.45,.32),(.42,.62))],.030,bz,k=9,n=50) for a in np.linspace(.35,6.63,6)[:-1]]
        b=portglow(); [setattr(n.inputs['From Max'],'default_value',.62) for n in b.node_tree.nodes if n.type=='MAP_RANGE']; ell((0,.12,0),(.41,.03,.60),b,seg=40)
        ell((0,0,-.12),(.13,.13,.27),mat('fl','#ffe6a8',rough=.4,emit='#ff8a1c',estr=1.5,ao=False,bump=0),seg=28); ell((0,0,-.2),(.07,.07,.13),mat('fl2','#ffffff',rough=.4,emit='#ffd070',estr=2.6,ao=False,bump=0),seg=20); lathe(I4,[(-.58,.2),(-.5,.18),(-.44,.08),(-.34,.05)],bz,40,20,.02,flat)
        torus((0,0,1.14),.14,.036,bz,(0,1,0),n=50); rope([(.0,0,1.26),(.3,-.1,1.18),(.62,-.2,.86),(.74,-.25,.4),(.66,-.3,.0)],.034,rope_); pt((0,0,-.05),45,'#ffa040',.1); barnacles(lathe(I4,[(-1.0,.46),(-.95,.525),(-.88,.505)],bz,90,20,.02,flat),24,.05,G['barn'],lambda p,n:p[0]>.1,3,2,-.2)
def x_nail():
    cu=M('cu','#c87a4a','#5a2c1c','#4fae94',.46,.40,.75,5,.7,edge=1,edgec='#ffc79a',wet=.3,streak=.3,streakc='#7fd0b4'); gr=M('gr','#5fb89c','#1f5a50','#c87a4a',.25,.65,.1,7,.8,edge=.7,edgec='#c8f0dc')
    with grp(tilt(38,24)):
        n=26; zs=np.linspace(-1.45,1.05,n); V_=[]; k=6
        for i,z in enumerate(zs):
            w=.150*min(1,.10+(z+1.45)/1.35)**.8+.012; bx=.10*math.sin((z+1.45)*1.1)-.05
            for s in range(4):
                a,b=[(1,1),(-1,1),(-1,-1),(1,-1)][s],[(-1,1),(-1,-1),(1,-1),(1,1)][s]
                for j in range(k): t=j/k; V_.append((bx+w*(a[0]*(1-t)+b[0]*t),w*(a[1]*(1-t)+b[1]*t),z))
        m=4*k; F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n-1) for j in range(m)]+[tuple(range(m))[::-1],tuple((n-1)*m+q for q in range(m))]; o=fuse([mesh(V_,F,None,None,False,'nl')],None,.018,2); disp(o,.022,.12); paint(o,cu)
        h=fuse([box((.0,0,1.12),(.56,.56,.16),None),box((.01,0,1.21),(.40,.40,.12),None)],None,.02,5); disp(h,.035,.16); paint(h,cu)
        for i,(z,r) in enumerate(((.93,.17),(.45,.12),(-.2,.10))): q=ell((.04+.06*(i%2),-.13,z),(r,.05,r*1.3),None,seg=30); disp(q,.05,.08); paint(q,gr)
        barnacles(o,34,.075,G['barn'],lambda p,n:p[2]>.1,5,2.0,-.05)
def x_pen():
    bz=G['bz']; w=M('pw','#7a3f2c','#24100c',None,0,.22,0,5,.5,st=(6,6,.7),edge=.8,edgec='#e0a070',wet=1); nb=M('nb','#ffd27a','#b07a34',None,0,.22,.95,6,.25,edge=1,edgec='#fff0c4',wet=.3); ink=mat('ink','#071a2a',rough=.04,ao=False,bump=0,wet=1)
    fl=lambda X,z:0*z
    with grp(tilt(40,12)@Matrix.Diagonal((1.45,1.45,1,1))):
        lathe(I4,[(-.42,.10),(-.30,.125),(-.05,.150),(.35,.145),(.95,.105),(1.38,.060),(1.44,.02)],w,80,80,.02,fl); lathe(I4,[(-.52,.09),(-.50,.135),(-.40,.145),(-.34,.13)],bz,70,40,.02,fl); [torus((0,0,z),r,.022,bz,n=50) for z,r in ((-.06,.152),(.02,.153),(1.30,.075))]
        # nib: a curved leaf with a slit and a breather hole
        def nib(U_,W): z=-.42-W*1.02; r=np.where(W<.35,.125+.10*np.sin(W/.35*1.57),.225*(1-((W-.35)/.65))**.85+.004); a=(U_-.5)*2.5; return np.stack([np.sin(a)*r,-np.cos(a)*r*.55+.05,z],-1)
        def keep(U_,W): return ~(((abs(U_-.5)<.013)&(W>.42))|(((U_-.5)/.10)**2+((W-.40)/.045)**2<1))
        sheet(nib,121,130,nb,False,keep,.022); dk=G['drk']; sweep([(0,.06,-.45),(0,.05,-.9),(0,-.0,-1.25)],[.10,.08,.015],dk,k=14)
        ell((0,-.03,-1.40),(.040,.030,.10),ink,seg=20); q=ell((.0,-.06,-1.16),(.095,.035,.19),ink,seg=30); disp(q,.02,.1)
    ell((-1.02,-.05,-1.42),(.15,.10,.17),ink,seg=30); ell((-1.02,-.05,-1.26),(.07,.05,.13),ink,seg=20); ell((-.72,-.05,-1.52),(.07,.05,.07),ink,seg=20)
def x_sail():
    wood,rope_,bz=g_('wood rope bz'); cv=M('cv','#d8c9a4','#8a7650','#6d7a58',.25,.8,0,4,.5,edge=.7,edgec='#fff2d0'); p1=M('p1','#b04a34','#5a1e18',None,0,.8,0,6,.5,edge=.7); p2=M('p2','#3d7f86','#163c44',None,0,.8,0,6,.5,edge=.7)
    with grp(tilt(58)):
        sweep([(0,0,-1.45),(0,0,1.18)],[.085,.10],wood,k=22,n=60,lump=.10); [sweep([(x,y,1.12),(x*1.35,y*1.3,1.24+h)],[.045,.004],wood,k=7,n=10) for x,y,h in ((.04,-.03,.22),(-.05,.0,.12),(.0,.05,.30),(.05,.04,.05))]
        def roll(U_,W): z=-1.08+W*2.0; a=U_*6.283*2.35+W*.5; r=.15+.085*U_*2.35+.022*np.sin(W*19+U_*4)+.016*np.sin(W*41+a); return np.stack([np.sin(a)*r,-np.cos(a)*r,z+.05*np.sin(a*1.0)*U_],-1)
        sheet(roll,240,110,cv,False,None,.022)
        def flap(U_,W): z=-1.0+W*1.86; d=U_*(.50+.10*np.sin(W*9)); return np.stack([.30+d*.8,-.18-.10*np.sin(U_*3+W*7)-.05*np.sin(W*23)*U_,z+.03*np.sin(U_*9)],-1)
        sheet(flap,50,100,cv,False,lambda U_,W:U_<.90+.10*np.sin(W*31)*np.sin(W*13),.024)
        def patch(c,s,m,seed):
            def g(U_,W): z=c+(W-.5)*s; a=-.25+(U_-.5)*s*2.4+.1*(W-.5); r=.405+.02*np.sin(z*19+a*3); return np.stack([np.sin(a)*r,-np.cos(a)*r,z],-1)
            sheet(g,24,24,m,False,None,.03)
            for t in np.linspace(.06,.94,6):
                for u,v in ((t,.03),(t,.97),(.03,t),(.97,t)): q=g(np.array(u),np.array(v)); q1=g(np.array(u+(.07 if u in(.03,) else -.07 if u==.97 else 0)),np.array(v+(.07 if v==.03 else -.07 if v==.97 else 0))); sweep([V(q*1.05),V(q1*1.05)],.012,cv,k=6,n=5)
        patch(-.42,.46,p1,1); patch(.38,.38,p2,2); [wrap((0,0,z),(0,0,1),.375,.036,rope_,3) for z in (-.88,.0,.78)]; rope([(.1,-.40,.0),(.34,-.46,-.08),(.5,-.44,-.32),(.46,-.42,-.5)],.03,rope_)
def x_chisel():
    st=M('cst','#7f8a8e','#262d31','#9a4e28',.45,.38,.8,5,.6,edge=1,edgec='#f4fbfa',wet=.3); br=mat('ed','#f4fafc','#c4d2d8',rough=.34,metal=.55,bump=.06,scale=3,ao=False) 
    with grp(tilt(40,28)):
        oc=lambda r:[(math.cos(a)*r,math.sin(a)*r) for a in np.linspace(.3927,6.6759,9)[:-1]]
        rows=[([(x,y) for x,y in oc(.185)],1.10),([(x,y) for x,y in oc(.20)],.7),([(x,y) for x,y in oc(.20)],-.30),([(max(-.27,min(.27,x*1.45)),y*.62) for x,y in oc(.20)],-.85),([(max(-.30,min(.30,x*1.62)),y*.36) for x,y in oc(.20)],-1.12)]
        V_=[(x,y,z) for r,z in rows for x,y in r]; F=[(i*8+j,(i+1)*8+j,(i+1)*8+(j+1)%8,i*8+(j+1)%8) for i in range(4) for j in range(8)]+[tuple(range(8)),tuple(32+q for q in range(8))[::-1]]; o=fuse([mesh(V_,F,None,None,False,'ch')],None,.016,1); cut(o,*[ell((x,-.02,z),(r,.3,r)) for x,z,r in ((.24,.18,.075),(-.235,-.42,.06))]); disp(o,.016,.1); paint(o,st)
        h=lathe(I4,[(1.02,.17),(1.05,.25),(1.12,.27),(1.20,.25),(1.24,.16),(1.25,.01)],None,70,30,.03,lambda X,z:.022*np.sin(X*6.283*7+1)*(z>1.03)); disp(h,.03,.08); paint(h,st)
        # the ground edge, with chips out of it
        W2=.325; e=mesh([(-.315,-.072,-1.08),(.315,-.072,-1.08),(.315,.072,-1.08),(-.315,.072,-1.08),(-W2,-.006,-1.42),(W2,-.006,-1.40),(W2,.006,-1.40),(-W2,.006,-1.42)],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],None,None,False,'eg'); e=fuse([e],None,.010,0); cut(e,*[ell((x,0,z),(r,.3,r*.8)) for x,z,r in ((.12,-1.43,.055),(.30,-1.41,.05),(-.17,-1.44,.035))]); paint(e,br); pt((-.95,-1.1,-1.0),14,'#e8f6ff',.2)
<<<<<<< HEAD
def x_bell():
    # a piece out of the rim of the town bell: green and dark outside, bright where it broke
    out=M('bo','#6e4422','#22150c','#3f9a84',.55,.42,.8,5,.6,edge=1,edgec='#ffd9a0',wet=.35,streak=.4,streakc='#6fcab0'); br=M('bb','#ffc65e','#b8741e',None,0,.26,.95,9,.7,edge=1,edgec='#fff2c0',wet=.2)
    prof=lambda W:.78+.62*(1-W)**2.6+.05*np.exp(-((W-.30)/.035)**2)+.04*np.exp(-((W-.40)/.025)**2)+.07*np.exp(-((W-.06)/.05)**2)
    def edge(U_,W): # inside the broken outline: jagged at the sides and top, whole along the lip
        l=.04+.16*W+.045*np.sin(W*17+.6)+.030*np.sin(W*41); r=.97-.16*W+.050*np.sin(W*13+2)+.028*np.sin(W*37+1); t=.70-.20*abs(U_-.55)*2+.05*np.sin(U_*19)+.03*np.sin(U_*47); return (U_>l)&(U_<r)&(W<t)
    def wall(d): 
        def f(U_,W): a=(U_-.5)*2.3; r=prof(W)-d; return np.stack([np.sin(a)*r,-np.cos(a)*r+1.0,-1.05+W*2.15],-1)
        return f
    with grp(tilt(-22,-30)):
        o=sheet(wall(0),260,260,out,False,edge,.05); q=sheet(wall(.20),260,260,br,False,lambda U_,W:edge((U_-.5)*.965+.5,W*1.012),.10)
        for w in (.47,.53): sweep([tuple(wall(-.012)(np.array(u),np.array(w))) for u in np.linspace(.26,.76,14)],.022,out,k=8,n=60)
    pt((.3,-1.0,.4),26,'#ffb050',.3)
D=dict(x_bell=(2.95,-.22),x_fathom=(2.75,.1),x_nail=(3.0,-.1),x_pen=(3.6,0),x_sail=(2.9,0),x_chisel=(3.1,0))
=======
def x_rope(): # goes to assets/prop/rope.webp by hand. Dot's rope at a landing: down from out of the picture to a ring and a big iron hook. No loop: it must never look like a noose
    r_,iron,bz=g_('rope iron bz')
    rope([(.02,0,2.6),(.0,0,1.6),(-.02,.0,.9),(.0,-.0,.30)],.115,r_); [wrap((.0,0,z),(0,0,1),.150,.046,r_,3) for z in (.42,.70)]; rope([(.10,-.06,.80),(.30,-.10,.72),(.36,-.12,.44),(.32,-.12,.12),(.36,-.12,-.10)],.052,r_)
    lathe(I4,[(.34,.02),(.33,.17),(.26,.20),(.12,.19),(.06,.12),(.05,.02)],iron,60,30,.02,lambda X,z:0*z); torus((0,0,-.10),.17,.055,iron,(0,1,0),n=60)
    a=np.linspace(1.75,6.15,40); P=[(0,-.02,-.22),(.02,-.03,-.42),(.05,-.04,-.58)]+[(math.cos(t)*.44*-1+.0,-.04,-1.06+math.sin(t)*.46) for t in a]; sweep(P,[.075,.08,.09]+list(np.interp(np.linspace(0,1,40),[0,.5,.85,1],[.09,.125,.075,.018])),iron,k=18,n=110)
    q=ell((-.02,-.05,-1.52),(.12,.10,.03),iron,seg=24); barnacles(q,10,.05,G['barn'],lambda p,n:True,3,2,-.2)
D=dict(x_rope=(3.5,.05),x_fathom=(2.75,.1),x_nail=(3.0,-.1),x_pen=(3.6,0),x_sail=(2.9,0),x_chisel=(3.1,0))
>>>>>>> wip/town
if __name__=='__main__':
    import time as _t
    kit.OUT=OUT_=os.environ['PROPS_OUT']; os.makedirs(OUT_+'/items',exist_ok=True)
    for n in sys.argv[1].split():
        t=_t.time(); start(); G=stones(); mm(); extra_(); os.environ['AAA_KW']='{"key":100,"fill":22,"rim":105,"rim2":56,"sat":1.08,"low":2.0}'; globals()[n](); H,cz=D[n]; rig(2.2); cam(H*1.12,el=6,cz=cz); f=render('items/'+n,560 if FIN else 300,samples=20 if FIN else 10)
        o=(GT+f'/assets/item/{n}.webp') if FIN else f'{OUT_}/items/{n}_g.webp'; ps.finish(f,o,384,bloom=.9 if n=='x_fathom' else 0,rim=.35); print('done',n,'%.0fs'%(_t.time()-t),flush=True)
