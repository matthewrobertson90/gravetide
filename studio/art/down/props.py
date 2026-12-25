"""python3 props.py "stair stair_shut lamppost lamppost_off" [final] : the head of the stair and a street lamp of the drowned town, for the shore.
Same kit, light and camera as props/places.py (it is loaded whole); the stair is 512 px because it covers three squares by two."""
import sys,os
os.environ.setdefault('PROPS_OUT','/tmp/art_down/props'); _here=os.path.dirname(os.path.abspath(__file__)); _pl=os.path.normpath(_here+'/../props/places.py'); __file__=_pl
exec(compile(open(_pl).read().split("if __name__=='__main__':")[0],_pl,'exec'),globals()); P.clear()
import numpy as np
def water_(name,glow=0,disc=None,col='#04161b'):
    "black standing water; clear enough to see the lamps under it. disc=(cx,cy,rx,ry): fades out at a ragged edge"
    m=bpy.data.materials.new(name); m['aaa']=1; m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); g=N.new('ShaderNodeNewGeometry'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=3.2; n.inputs['Detail'].default_value=3; L.new(g.outputs['Position'],n.inputs['Vector']); b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.22; b.inputs['Distance'].default_value=.05; L.new(n.outputs[0],b.inputs['Height'])
    t=N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(.52,.66,.62,1); gl=N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.06; gl.inputs[0].default_value=(.004,.006,.007,1) if disc else (.10,.13,.14,1); L.new(b.outputs[0],gl.inputs['Normal']); f=N.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.38; L.new(b.outputs[0],f.inputs['Normal']); x=N.new('ShaderNodeMixShader'); L.new(f.outputs[0],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(gl.outputs[0],x.inputs[2]); last=x
    if disc:
        # a body to it, so that it hides what is deep and keeps an outline of its own on the ground
        d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=rgb(col); y=N.new('ShaderNodeMixShader'); y.inputs[0].default_value=.70; L.new(t.outputs[0],y.inputs[1]); L.new(d.outputs[0],y.inputs[2]); L.new(y.outputs[0],x.inputs[1])
        tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(-.1/2.15,0,0); mp.inputs['Scale'].default_value=(1/2.15,1/1.52,0); L.new(tc.outputs['Object'],mp.inputs[0]); ln=N.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; L.new(mp.outputs[0],ln.inputs[0]); ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L.new(n.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=.42; L.new(ln.outputs['Value'],ad.inputs[2]); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.98; mr.inputs[2].default_value=1.17; L.new(ad.outputs[0],mr.inputs[0]); t2=N.new('ShaderNodeBsdfTransparent'); last=N.new('ShaderNodeMixShader'); L.new(mr.outputs[0],last.inputs[0]); L.new(x.outputs[0],last.inputs[1]); L.new(t2.outputs[0],last.inputs[2])
    L.new(last.outputs[0],o.inputs[0]); return m
def plane_(x0,x1,y0,y1,z,m):
    o=mesh([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m,None,False,'pl'); return o
SX0,SX1,SY,TR,RI=-1.05,1.72,.80,.34,.15
def lamphead(p,s,lit,ir,bz):
    """street lantern of the drowned town: four panes, wide shoulder, hipped cap, a spike"""
    p=V(p); a0,a1,h=.12*s,.215*s,.46*s; cs=[(1,1),(-1,1),(-1,-1),(1,-1)]; q=lambda i,a,z:p+V((cs[i%4][0]*a,cs[i%4][1]*a,z))
    for i in range(4): sweep([q(i,a0,0),q(i,a1,h)],.024*s,ir,k=8,n=10); [sweep([q(i,a,z),q(i+1,a,z)],w*s,bz,k=8,n=10) for a,z,w in ((a0,0,.026),(a1,h,.034))]; sweep([p+V((0,0,-.16*s)),q(i,a0*.9,-.10*s),q(i,a0,0)],.018*s,ir,k=7,n=14)
    gl=mat('ltg','#ffc060' if lit else '#28525a',rough=.12,emit='#ffa63a' if lit else None,estr=5 if lit else 0,ao=False,bump=0)
    if not lit: gl.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1
    k=.9; vs=[q(i,a0*k,.01) for i in range(4)]+[q(i,a1*k,h-.01) for i in range(4)]; mesh([v[:] for v in vs],[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],gl,None,False,'pn')
    if lit: ell(p+V((0,0,h*.42)),(.05*s,.05*s,.12*s),mat('fl','#fff0c0',rough=.4,emit='#ffe2a0',estr=16,ao=False,bump=0),seg=16)
    zs=[(a1*1.22,h+.01*s),(a1*1.05,h+.06*s),(a1*.62,h+.19*s),(a1*.40,h+.27*s)]
    for (a,z),(c,w) in zip(zs,zs[1:]):
        o=mesh([q(i,a,z)[:] for i in range(4)]+[q(i,c,w)[:] for i in range(4)],[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],None,None,False,'cp'); m_=o.modifiers.new('s','SOLIDIFY'); m_.thickness=.02*s; m_=o.modifiers.new('d','SUBSURF'); m_.subdivision_type='SIMPLE'; m_.levels=m_.render_levels=4; paint(o,ir)
    [sweep([q(i,zs[0][0],zs[0][1]),q(i,zs[1][0],zs[1][1]),q(i,zs[2][0],zs[2][1]),q(i,zs[3][0],zs[3][1])],.017*s,bz,k=7,n=24) for i in range(4)]
    lathe(Matrix.Translation(p+V((0,0,h+.25*s)))@Matrix.Scale(s,4),[(0,.10),(.05,.09),(.07,.125),(.10,.12),(.15,.06),(.19,.03),(.22,.045),(.26,.03),(.36,.004)],bz,40,40,.01,lambda X,z:0*z)
    if lit: c=p+V((0,0,h*.45)); GL.append((c,1.0*s,'#ffae4a',.62)); GL.append((c,.36*s,'#ffe2a0',.45)); pt(c+V((0,-.34*s,0)),16*s*s,'#ffb04a',.12); pt(c+V((-.3*s,.1,-.2)),7*s*s,'#ffa040',.1)
def streetlamp(x,y,h,lit,s=1.,seed=1,z=0):
    ir,bz,barn,klp=[G[k] for k in ('ltp','bz','barn','klp')]; T_=Matrix.Translation((x,y,z)); w=lambda X,z:0*z
    b=lathe(T_,[(-.1,.25),(.08,.25),(.10,.21),(.14,.20),(.18,.215),(.21,.17),(.27,.135),(.52,.125),(.56,.155),(.61,.155),(.64,.10),(.70,.085)],ir,90,70,.02,lambda X,z:.012*np.abs(np.sin(X*3.1416*8))*(z>.24)*(z<.52)); lathe(T_,[(.66,.074),(h*.6,.062),(h,.05)],ir,60,60,.015,lambda X,z:.007*np.cos(X*6.283*9))
    [torus((x,y,z+t),r,.024,bz,n=36) for t,r in ((.60,.15),(h*.62,.075),(h-.03,.066))]; L=.30*s; zb=z+h-.12
    sweep([(x-L,y,zb),(x+L,y,zb)],.022,ir,k=8); [ell((x+c*L,y,zb),.038,bz,seg=14) for c in (-1,1)]; [sweep([(x+c*.05,y,zb-.30),(x+c*.17,y,zb-.24),(x+c*.24,y,zb-.02)],.015,ir,k=7) for c in (-1,1)]
    lamphead((x,y,z+h+.16*s),s,lit,ir,bz); barnacles(b,34,.045,barn,lambda p,n:n[1]<.4,seed,2.2,-.15); return h
def extra_():
    G.update(ltp=M('ltp','#5d6f70','#1b2628','#8a4a28',.42,.42,.6,7,.5,edge=1,edgec='#d8efe8',wet=.4), qst=M('qst','#98a096','#3d4a48','#4f6a44',.5,.5,0,3.0,.8,top='#587040',topamt=.30,edge=.95,edgec='#eef0de',wet=.5,streak=.3), qs2=M('qs2','#7f8a86','#2f3d3e','#4f6a44',.45,.45,0,3.4,.8,top='#4d6440',topamt=.22,edge=.95,edgec='#e2ecdf',wet=.65))
def stair_(shut):
    extra_(); q1,q2,mst,mud,barn,klp,rope_,iron,bz=g_('qst qs2 mst mud barn klp rope iron bz'); rs=Rn(4); D=-1.42 if shut else 0
    with grp(Matrix.Translation((0,0,D))):
        # steps, each a long worn stone
        for i in range(10): x=SX0+TR*(i+.5); z=-RI*(i+1); box((x,0,z-.12),(TR+.05,2*SY+.1,.26),q2,(0,rs.uniform(-.02,.02),rs.uniform(-.012,.012)),.03,.012,i+5,cuts=9)
        # quay round the head: sides, far end, some of it gone
        for sy in (-1,1):
            x=SX0-.02; j=0
            while x<SX1+.1:
                l=rs.uniform(.38,.56); k=sy>0 and j==5; hh=.20+rs.uniform(-.03,.05)
                if not k: box((x+l/2,sy*(SY+.17),hh/2-.02),(l-.03,.34,hh+.06),(q1,q2)[(j+sy)%2],(rs.uniform(-.05,.05),rs.uniform(-.04,.04),rs.uniform(-.05,.05)),.045,.014,j*3+sy+20,cuts=6)
                box((x+l/2,sy*(SY+.10),-.46),(l+.02,.26,.86),q2,(0,0,0),.03,.012,j+60,cuts=6); x+=l; j+=1
        for j,y in enumerate((-.62,-.2,.24,.64)):
            if j!=1: box((SX1+.20,y,.08),(.36,.40,.24),(q2,q1)[j%2],(rs.uniform(-.06,.06),rs.uniform(-.05,.05),rs.uniform(-.06,.06)),.045,.014,j+80,cuts=6)
            box((SX1+.16,y,-.5),(.28,.46,.9),q2,(0,0,0),.03,.02,j+90,cuts=6)
        for j,(x,y,a,b) in enumerate(((-1.30,-.44,.46,.5),(-1.32,.06,.48,.46),(-1.28,.50,.44,.42),(-1.74,-.22,.38,.5),(-1.72,.28,.36,.46))): box((x,y,.03),(a,b,.13),(q1,q2)[j%2],(rs.uniform(-.04,.04),rs.uniform(-.04,.04),rs.uniform(-.08,.08)),.035,.012,j+100,cuts=6)
        for (x,y) in ((-1.50,-1.04),(-1.50,1.04)): box((x,y,.06),(.62,.56,.24),q1,(0,0,.05*y),.045,.014,int(x*9+y*30),cuts=6); streetlamp(x,y,1.72,not shut,.98,int(y*9)+20,.16)
        rope([(-1.44,.98,1.08),(-.9,.92,.62),(-.3,.88,.44),(.1,.86,.42)],.034,rope_); sweep([(.1,.90,-.1),(.1,.90,.46)],.03,iron); torus((.1,.87,.45),.055,.016,iron,(1,0,0)); rope([(.1,.86,.42),(.5,.76,.0),(1.2,.74,-.75)],.034,rope_); wrap((-1.50,1.04,1.08),(0,0,1),.09,.03,rope_,4)
        rock((1.3,-1.28,.03),(.34,.26,.2),mst,4); rock((.2,-1.30,.0),(.26,.2,.14),mst,6,sub=5); rock((2.1,.5,.05),(.3,.3,.2),mst,7); weeds([(-.5,-SY-.36,.2),(.55,-SY-.36,.19),(.9,-SY-.36,.2),(1.4,SY+.02,.18)],klp,5,(.14,.24),.04)
        weeds([(-.1+.35*i,SY-.03,.1) for i in range(5)],klp,9,(.3,.55),.04)
    if not shut:
        # it burns down there
        plane_(SX0,SX1+.02,-SY-.02,SY+.02,-.56,water_('wt')); pt((1.15,0,-.95),110,'#ff9a34',.12); pt((.55,0,-.74),55,'#ffa040',.1); pt((1.45,.3,-1.0),36,'#ff9430',.1); pt((-.55,-.1,.75),16,'#ffc890',.25); pt((-.1,-.3,.35),6,'#ffb060',.2); ell((1.15,.05,-1.0),(.11,.11,.18),mat('dl','#ffe2a0',rough=.4,emit='#ffb850',estr=20,ao=False,bump=0)); ell((.62,.45,-.82),(.055,.055,.09),mat('dl2','#ffe2a0',rough=.4,emit='#ffb850',estr=16,ao=False,bump=0))
        GL.append((V((1.0,.2,-.25)),1.1,'#ff9a34',.50)); GL.append((V((1.1,.1,-.7)),.5,'#ffd080',.5)); pt((.7,.1,.55),12,'#ff9a3a',.3)
        pebbles(11,[mst,barn,mud],1.5,1.25,.07,3); grass(7,klp,1.55,1.15,.32,3)
        # the ground hides the outside of the pit
        X0_,X1_=SX0-.05,SX1+.30; Y_=SY+.30; pts=[(-9,-9),(9,-9),(9,9),(-9,9),(X0_,-Y_),(X1_,-Y_),(X1_,Y_),(X0_,Y_)]; o=mesh([(x,y,-.004) for x,y in pts],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mst,None,False,'hold'); o.is_holdout=True
    else:
        # the tide is over it: a sheet of black water with a ragged edge, and somebody's lamp still burning under it
        n=80; th=np.linspace(0,2*np.pi,n,endpoint=False); r=1+.07*np.sin(th*3+1)+.05*np.sin(th*5+2)+.03*np.sin(th*9); vs=[(.1,0,.012)]+[(.1+math.cos(a)*2.15*k,math.sin(a)*1.52*k,.012) for a,k in zip(th,r)]; w=water_('wt',disc=1); mesh(vs,[(0,1+i,1+(i+1)%n) for i in range(n)],w,None,False,'sea'); 
        o=mesh([(x*1.0,y,.004) for x,y,_ in vs[1:]]+[(x*9,y*9,.004) for x,y,_ in vs[1:]],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mst,None,False,'hold'); o.is_holdout=True
        pt((.75,0,-1.0),120,'#ff9a34',.2); pt((-.1,0,-1.1),26,'#ff9a34',.2); ell((.8,-.02,-1.0),(.045,.045,.075),mat('dl','#ffe2a0',rough=.4,emit='#ffb850',estr=22,ao=False,bump=0)); GL.append((V((.8,-.02,-1.0)),1.05,'#ff8f30',.46)); ell((-.05,.3,-.75),(.03,.03,.05),mat('dl3','#ffe2a0',rough=.4,emit='#ffb850',estr=14,ao=False,bump=0)); GL.append((V((-.05,.3,-.75)),.3,'#ffb060',.4)); GL.append((V((.8,-.02,-1.0)),.36,'#ffc878',.6))
        for a in (3.5,3.72,4.6,5.75): rock((.1+math.cos(a)*2.17,math.sin(a)*1.54,.0),(rs.uniform(.08,.2),rs.uniform(.08,.14),rs.uniform(.05,.1)),(mst,mud)[int(a*10)%2],int(a*30),9,.05,4)
        for a in (-.1,.5,1.3,2.6): rock((.1+math.cos(a)*2.17,math.sin(a)*1.54,.0),(rs.uniform(.1,.2),.12,.09),mst,int(a*30)+99,9,.05,4)
        grass(5,klp,1.95,1.25,.34,3); torus((-1.50,-1.04,.012),.16,.012,iron,n=40); torus((-1.50,1.04,.012),.16,.012,iron,n=40)
def lamppost_(lit): extra_(); mst,barn,mud,klp=g_('mst barn mud klp'); box((0,0,.03),(.62,.6,.18),G['qst'],(0,0,.1),.045,.014,3,cuts=6); streetlamp(0,0,1.36,lit,1.28,3,.1); weeds([(.1,-.12,.72),(-.06,-.12,.7),(.05,-.1,1.05)],klp,4,(.14,.3),.03); rock((-.34,-.1,.03),(.18,.16,.11),mst,3,sub=5); rock((.36,.08,.03),(.2,.17,.13),mst,6,sub=5); pebbles(7,[mst,barn],.5,.36,.06,8); grass(4,klp,.5,.3,.26,3)
ST_=dict(W=3.9,H=2.75,turn=-20,el=31)
P['stair']=(lambda:stair_(False),dict(ST_,lockkey='stair',nobury=1)); P['stair_shut']=(lambda:stair_(True),dict(ST_,lockkey='stair',nobury=1))
P['lamppost']=(lambda:lamppost_(True),dict(W=1.35,H=2.85,turn=16,lockkey='lamppost')); P['lamppost_off']=(lambda:lamppost_(False),dict(W=1.35,H=2.85,turn=16,lockkey='lamppost',cold=1))
if __name__=='__main__':
    import json,time as _t,inspect
    src=_fix(_open(_pl.replace('places.py','pk.py')).read()); lk_f=OP+'locks.json'; bury0=bury
    for n in sys.argv[1].split():
        f,kw=P[n]; kw=dict(kw); key=kw.pop('lockkey',None); cold=kw.pop('cold',0); nb=kw.pop('nobury',0); big=n[:5]=='stair'; t0=_t.time(); start(); G=stones(); mm()
        # places.py renders 500 px for a 256 px prop; the stair needs twice that
        i=src.index('def shoot2('); s=src[i:src.index('\ndef grade(',i)].replace('px=500 if FIN else 340',"px=760 if FIN else 460" if big else 'px=420 if FIN else 340').replace('smp=28','smp=20'); s=s.replace('location=(0,0,-.004)','location=(0,0,-2.6)') if nb else s; exec(s,globals()); bury=(lambda *a:None) if nb else bury0
        os.environ['AAA_KW']='{"key":64,"fill":30,"rim":128,"rim2":66,"sat":0.85,"low":0.8}' if cold else '{"key":94,"fill":16,"rim":112,"rim2":56,"sat":1.1,"low":2.4}'
        f(); shoot2(n,**kw); D=json.load(open(lk_f)) if os.path.exists(lk_f) else {}; lock=D.get(key) if key and n!=key else None
        if lock and not FIN and 0: lock=None
        r=grade(n,Q=512 if big else 256,lock=lock,sat=.8 if cold else 1.02,maxw=.97,maxh=.86); print(n,'%.0fs'%(_t.time()-t0),[round(float(v),3) for v in r],flush=True)
        if n==key: D[key]=[float(v) for v in r]; json.dump(D,open(lk_f,'w'))
