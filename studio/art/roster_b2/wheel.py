"""The Mill Wheel: Josiah Grist and the five men who went in after him, still turning. The axle has an eye.
One half of the wheel burns and one half is ice; both halves are nailed to the wheel, so they turn with it."""
from b2 import *
def emberw(m,cut=.47,scale=3.2,es=7,col='#ff5a10',w=.022):
    """live embers in the seams of a material"""
    nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=6; L.new(tc.outputs['Object'],n.inputs[0]); g=N.new('ShaderNodeValToRGB'); e=g.color_ramp.elements; e[0].position=cut-w; e[0].color=(0,0,0,1); e[1].position=cut+w; e[1].color=(0,0,0,1); q=e.new(cut); q.color=rgb(col); L.new(n.outputs[0],g.inputs[0]); L.new(g.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=es; return m
def waterM(name,col,tint_,s=.6,dens=.8,sc=(14,1.1,1)):
    """falling water: bright threads with gaps between, a little light of its own"""
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']; o=[x for x in N if x.type=='OUTPUT_MATERIAL'][0]; p.inputs['Base Color'].default_value=rgb(col); p.inputs['Roughness'].default_value=.08; p.inputs['Emission Color'].default_value=rgb(tint_); p.inputs['Emission Strength'].default_value=s; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=sc; L.new(tc.outputs['UV'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.; n.inputs['Detail'].default_value=5; L.new(mp.outputs[0],n.inputs[0]); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.4; r.inputs[2].default_value=.6; r.inputs[3].default_value=.12; r.inputs[4].default_value=dens; L.new(n.outputs[0],r.inputs[0]); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.6; bp.inputs['Distance'].default_value=.05; L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal']); t=N.new('ShaderNodeBsdfTransparent'); mx=N.new('ShaderNodeMixShader'); L.new(r.outputs[0],mx.inputs[0]); L.new(t.outputs[0],mx.inputs[1]); L.new(p.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); return m
def build(pose):
    start(); at=pose=='a'; R_=random.Random(29); CW,CC='#ff8a3a','#7fdcff'
    # every material twice: [warm half, frozen half]
    wood=[emberw(M('wdW','#5e3a24','#1a0d08','#120a08',.45,.6,0,3,.75,(1,1,.4),edge=.8,edgec='#c88a58',wet=.25),.42,2.0,4,'#ff5a10',.012),M('wdC','#3f7488','#0d2836','#86bccc',.25,.35,0,3,.7,(1,1,.4),edge=.8,edgec='#c0e4ee',wet=.8,top='#cfeaf2',topamt=.4)]
    dark=[M('dkW','#3f281c','#120a07','#0c0705',.4,.6,0,4,.7,edge=.85,edgec='#e0a070',wet=.2),M('dkC','#33515e','#0e1f28','#6f9aa8',.25,.35,0,4,.6,edge=.8,edgec='#a8d0dc',wet=.8,top='#b8d8e2',topamt=.35)]
    iron=[M('irW','#6a4a3a','#1f1512','#a04a1e',.5,.4,.7,6,.6,edge=.95,edgec='#ffc890'),M('irC','#6f8a94','#1f2d34','#5f8a98',.3,.3,.6,6,.5,edge=.9,edgec='#c8ecf4',wet=.6)]
    skin=[M('skW','#e8c4a0','#8a5c44','#7a4a3a',.15,.36,0,8,.35,wet=.7,sss=.15),M('skC','#dff2f6','#7fa8ba','#f0fbff',.2,.25,0,8,.35,wet=1,sss=.2,edge=.6,edgec='#ffffff')]
    coat=[M('ctW','#54231c','#1c0a09','#4a3a20',.35,.6,0,6,.5,edge=.7,edgec='#e8a070',wet=.3,streak=.2,streakc='#c8a070'),M('ctC','#2a4a5e','#0d1c28','#5f8898',.2,.45,0,6,.5,edge=.7,edgec='#a8d0e0',wet=.7,top='#c0dce6',topamt=.3)]
    flour=M('flour','#efe8d8','#a39a86','#6f7a78',.3,.7,0,6,.4,edge=.5,streak=.3,streakc='#7d8a86'); hairm=[M('hrW','#5a3520','#1c0e08',None,0,.35,0,9,.4,wet=.7,edge=.8,edgec='#e0a070'),M('hrC','#b8d0d8','#4a6a78',None,0,.3,0,9,.4,wet=1,edge=.8,edgec='#ffffff')]; nail=M('nail','#55504a','#2a2522',None,0,.3,0,9,.2)
    ice=M('ice','#8fd4ea','#2f7f9c',None,0,.08,0,4,.35,wet=1,sss=.3,edge=.8,edgec='#ffffff',grime=.6,emit='#1f7fa8',es=.1); stone=M('stone','#7f8a86','#2d3a3c','#4a6a50',.4,.7,0,4,.8,edge=.7,wet=.45); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); klp=M('klp','#58743a','#1f3820','#8a6a2a',.3,.2,0,5,.4,wet=1,edge=.7,edgec='#c0cf80'); ropem=M('rope','#b39465','#4e3b25',None,0,.8,0,9,.5,edge=.7); brass=M('brass','#d09c4a','#5f3f1a','#3f8a78',.4,.35,.85,7,.4,edge=.95,edgec='#ffe9b0'); sack=M('sack','#b59a6a','#5a4526','#4c5a48',.35,.8,0,7,.6,edge=.6)
    watC=waterM('watC','#6cbcd4','#2a9ac0',.16,.85,(3,2.2,1)); watW=waterM('watW','#86b8bc','#3f8a94',.12,.85,(3,2.2,1)); foam=M('foam','#8fc0cc','#3f7484',None,0,.2,0,8,.4,wet=1,edge=.4)
    ZC,RR,YD=2.3,1.72,.4; ROT=120 if at else 0
    WM=(pivot((0,.1,.55),17,5,4)@rotM((0,-.1,0)) if at else pivot((0,0,.55),1,-1.5,0))@rotM((0,0,ZC),0,ROT,0)
    X=lambda p:WM@V(p); pol=lambda th,r,y=0:V((math.sin(math.radians(th))*r,y,math.cos(math.radians(th))*r)); sd=lambda th:0 if (th%360)>180 else 1   # warm on our left
    woods=[]
    with grp(WM):
        for y in (-YD,YD):
            for i in range(12): # felloes
                a0=i*30; s=sd(a0+15); r=RR*(1+R_.uniform(-.012,.012)); P=[pol(a0+1.0+t*28,r,y+R_.uniform(-.012,.012)) for t in np.linspace(0,1,7)]; o=sweep(P,[.15,.158,.16,.157,.16,.158,.15],wood[s],n=26,k=12,flat=(.98,.62),up=(0,0,1) if abs(math.sin(math.radians(a0+15)))<.7 else (1,0,0),lump=.1,seed=i); woods.append((o,s))
                c=pol(a0,r,y-(.09 if y<0 else -.09)); q=frame(c,(0,-1,0),pol(a0+90,1))
                with grp(q): box((0,0,0),(.3,.2,.035),iron[s],bev=.01,dmg=.008,seed=i,cuts=3); [ell((x,z,.03),.024,iron[s],seg=8) for x in (-.1,.1) for z in (-.05,.05)]
        for s in (0,1): # the iron tyre, whole, so the wheel stays a wheel
            for y in (-YD-.06,YD+.06): sweep([pol((181 if s==0 else 1)+t_*178,RR+.13,y) for t_ in np.linspace(0,1,24)],.05,iron[s],n=110,k=8,flat=(.8,1.5),up=(0,1,0))
            sweep([pol((181 if s==0 else 1)+t_*178,RR-.17,-YD-.06) for t_ in np.linspace(0,1,24)],.028,iron[s],n=110,k=8)
        for i in range(18): # paddles, some smashed
            a=i*20+10; s=sd(a); br=i in (2,7,13); L=.36 if br else .56; 
            with grp(frame(pol(a,RR+.02+L*.5-.12),pol(a,1),(0,1,0))): o=box((0,0,0),(YD*2.45,.07,L),wood[s],bev=.012,dmg=.035 if br else .018,seed=i,cuts=8); box((-.3,-.05,-.03),(.05,.04,L*.9),iron[s],bev=.006,dmg=.006,seed=i+3,cuts=3); box((.3,-.05,-.03),(.05,.04,L*.9),iron[s],bev=.006,dmg=.006,seed=i+4,cuts=3)
            woods.append((o,s))
        for y in (-YD,YD):
            for i in range(6): # spokes in pairs
                a=30+60*i; s=sd(a)
                for q in (-1,1): p0=pol(a+q*14,.5,y*.95); p1=pol(a+q*4.2,RR-.05,y); o=sweep([p0,p0.lerp(p1,.5)+V((0,R_.uniform(-.02,.02),0)),p1],[.088,.078,.085],wood[s],n=20,k=8,lump=.14,seed=i+q); woods.append((o,s))
                torus(pol(a,1.12,y),.15,.03,iron[s],pol(a,1),s=(1.25,.75),k=8,n=26) if y<0 else None
        # sole boards between the rims
        for i in range(24):
            a=i*15+7.5; s=sd(a)
            if i in (3,9,15,16,21): continue
            with grp(frame(pol(a,RR-.17),pol(a,1),(0,1,0))): box((0,0,0),(YD*2,.38,.035),dark[s],bev=.008,dmg=.012,seed=i,cuts=4)
        # hub
        lathe(frame((0,.5,0),(0,-1,0)),[(0,.4),(.1,.5),(.4,.56),(.72,.56),(.9,.52),(1.0,.5),(1.03,.44),(.96,.38)],dark[0],90,50,.04,lambda A,z:.02*np.abs(np.sin(A*6.28*8))); 
        for s in (0,1): [sweep([pol((190 if s==0 else 10)+t*160,.585,y) for t in np.linspace(0,1,14)],.045,iron[s],n=50,k=8,flat=(.6,1.3)) for y in (.0,-.36)]; [ell(pol((195 if s==0 else 15)+22*j,.52,-.5),.034,brass,seg=10) for j in range(8)]
        # the eye
        ew=M('eyew','#ead9c0','#b98a70','#a83a2a',.35,.12,0,7,.15,wet=1,sss=.1,edge=.0,grime=.3); ell((0,-.36,0),(.4,.33,.4),ew,seg=48); lk=V((-.03,-1,.0)).normalized(); ic=V((0,-.36,0))
        irW,irC=glow('#ff7a1a',3.2 if at else 2),glow('#3fc4ff',3.2 if at else 2)
        for j in range(44): a=j*8.18+R_.uniform(-2,2); m=irW if sd(a)==0 else irC; q0=pol(a,.085,0); q1=pol(a,.2+R_.uniform(-.012,.012),0); f=lambda q:ic+V((q.x,-.33*math.sqrt(max(0,1-(q.x**2+q.z**2)/.16))-.012,q.z)); sweep([f(q0),f(q0.lerp(q1,.5)),f(q1)],[.011,.014,.008],m,k=6,n=8)
        pu=M('pup','#05080a','#020304',None,0,.05,0,9,0,wet=1,edge=0,grime=0); ell(ic+V((0,-.318,0)),(.095 if not at else .06,.03,.115 if not at else .14),pu,seg=28); torus(ic+V((0,-.285,0)),.21,.018,pu,(0,1,0),k=8,n=44); GL.append((ic+V((-.1,-.35,0)),.5,CW,.5 if at else .35)); GL.append((ic+V((.1,-.35,0)),.5,CC,.5 if at else .35))
        for j in range(9): a=j*40+12; sweep([ic+V((q.x,-.33*math.sqrt(max(0,1-(q.x**2+q.z**2)/.16))-.002,q.z)) for q in (pol(a,.24),pol(a+9,.29),pol(a+2,.35))],[.003,.005,.007],coat[0],k=5,n=14)
        op=.17 if not at else .27  # heavy lids of tarred timber
        for k in (-1,1):
            for l in range(3): sweep([(-.47,-.42,k*.02),(-.28,-.62-.03*l,k*(op*.8+.07*l)),(0,-.72-.02*l,k*(op+.075*l)),(.28,-.62-.03*l,k*(op*.8+.07*l)),(.47,-.42,k*.02)],[.02,.05,.055,.05,.02],dark[l%2] if l!=1 else dark[0],n=40,k=9,flat=(.8,1.1),lump=.18,seed=l+k*3)
    GL.append((X(pol(-75,1.25,-.5)),1.6,CW,.12)); GL.append((X(pol(80,1.3,-.5)),1.6,CC,.08)); pt(X(pol(-90,1.1,-1.6)),13,'#ff8a3a',.4); pt(X(pol(90,1.1,-1.6)),13,'#4fbcff',.4); pt(X(pol(-90,1.1,.1)),16,'#ff6a1a',.2); pt(X(pol(90,1.1,.1)),14,'#3fb0ff',.2)
    # ---- the miller and the five who went in after him
    def man(th,s,k,arms,hy=(0,0,0),miller=False,open_=.6,seed=0,y=-.26):
        with grp(WM@rotM(pol(th,.56,y),0,th,0,k)):
            mt=flour if miller else coat[s]; q=fuse([ell((0,0,.05),(.17,.13,.18)),ell((0,-.02,.36),(.21,.15,.2)),ell((0,.02,.5),(.24,.12,.1)),sweep([(0,.0,.52),(0,-.03,.72)],[.075,.06])],None,.022,3); paint(q,skin[s])
            robe([(.6,.13,.1,0,0),(.53,.235,.14,0,0),(.36,.235,.175,0,-.01),(.12,.2,.155,0,0),(-.1,.24,.19,0,0)],mt,12,.028,seed+2,.3,.04,12,nu=240,nv=80,gap=(.12,.35) if not miller else None)
            if miller: sweep([(-.13,-.15,.56),(-.1,-.2,.3),(-.12,-.2,.02)],.024,sack,flat=(.3,1)); sweep([(.13,-.15,.56),(.1,-.2,.3),(.12,-.2,.02)],.024,sack,flat=(.3,1))
            for j,(e,w,d,pn,cu) in enumerate(arms):
                sg=(-1,1)[j]; a=V((sg*.2,0,.5)); e,w=V(e),V(w); sweep([a,e,w],[.06,.05,.034],skin[s]); sleeve([a+(a-e)*.12,a.lerp(e,.6),e,e.lerp(w,.4)],[.078,.085,.085,.09],mt,7,.02,.06,seed+j,.35,nu=120,nv=50); hand(w,d,pn,skin[s],1.15,cu,nail,.35,-sg,r=.85)
            c=V((0,-.1,.86)); 
            with grp(pivot(c-V((0,0,.12)),*hy)):
                head(c,skin[s],1.28,.95,1.25 if miller else 1.0,.9,1.2,open_,.5,.0085,CW if s==0 else CC,5,.35,None,(0,0),M('mth%d'%seed,'#1a0c0a','#0a0505',None,0,.4)); GL.append((c+V((0,-.18,.0)),.2,(CW,CC)[s],.5))
                if miller:
                    lathe(rotM(c+V((0,.03,.07)),-12,0,0),[(0,.182),(.06,.188),(.1,.21),(.18,.25),(.25,.21),(.28,.03)],flour,50,30,.014,lambda A,z:.012*np.sin(A*30)*(z>.08)); [sweep([c+V((g*.005,-.215,-.08)),c+V((g*.065,-.225,-.095)),c+V((g*.14,-.175,-.15)),c+V((g*.2,-.14,-.11))],[.016,.032,.024,.003],hairm[1],k=8,n=20) for g in (-1,1)]
                else:
                    cp=fuse([ell(c+V((0,.03,.055)),(.16,.178,.143)),ell(c+V((0,.08,-.05)),(.138,.113,.138))],None,.014,3); cut(cp,ell(c+V((0,-.163,-.05)),(.125,.15,.17))); paint(cp,hairm[s]); hr=[(c+V((math.sin(a)*.15,.04-math.cos(a)*.15,.04)),(math.sin(a),-math.cos(a)*.3,.2)) for a in np.linspace(.9,5.4,16)]; hair(hr,hairm[s],16,.26,.013,seed,(R_.uniform(-.5,.5),.1,-1),.06)
                    cm_=(coat[s],dark[s],sack)[seed%3]; lathe(rotM(c+V((0,.02,.07)),-14,0,0),[(0,.176),(.04,.185),(.075,.2),(.11,.185),(.135,.1),(.14,.01)],cm_,44,24,.014,lambda A,z:.01*np.sin(A*25)*(z>.03)); sweep([c+V((-.13,-.13,.075)),c+V((-.07,-.22,.06)),c+V((0,-.25,.055)),c+V((.07,-.22,.06)),c+V((.13,-.13,.075))],[.02,.045,.05,.045,.02],cm_,k=10,n=24,flat=(.35,1.1),up=(0,0,1))
                if s==1 and not miller: [shard(c+V((R_.uniform(-.1,.1),R_.uniform(-.05,.1),.13)),(R_.uniform(-.5,.5),R_.uniform(-.3,.3),1),R_.uniform(.1,.22),.028,ice,j) for j in range(5)]
            if s==1: [shard(V((R_.uniform(-.24,.24),R_.uniform(-.1,.05),R_.uniform(.45,.6))),(R_.uniform(-.7,.7),R_.uniform(-.6,.1),1),R_.uniform(.12,.28),.035,ice,j+9) for j in range(6)]
    G_=lambda x,z,o=-.52:(x,o,z)
    f=-.95 if at else -.62   # how far the reaching arms come out at us
    man(0,1,1.12,[((-.42,-.32,.7),(-.62,-.55,1.05),(-.25,-.15,1),(.3,-.9,0),.35),((.42,-.3,.68),(.66,-.5,1.02),(.3,-.15,1),(-.3,-.9,0),.35)],(12,0,6),True,1.0,1)
    man(-60,0,1,[((-.42,-.3,.72),(-.5,f,1.2),(-.1,-.6,.7),(.2,-.8,-.4),.25),((.36,-.35,.62),(.42,-.52,1.02),(0,.1,1),(0,-1,0),1.0)],(8,0,-14),False,.9,2)
    man(-120,0,1,[((-.36,-.3,.66),(-.4,-.5,1.0),(0,.1,1),(0,-1,0),1.0),((.45,-.4,.66),(.5,f-.1,1.02),(.15,-.7,.5),(-.2,-.7,-.5),.25)],(4,0,18),False,1.1,3)
    man(60,1,1,[((-.36,-.35,.64),(-.42,-.52,1.0),(0,.1,1),(0,-1,0),1.0),((.45,-.3,.74),(.56,f,1.24),(.2,-.6,.7),(-.2,-.8,-.3),.2)],(8,0,14),False,.9,4)
    man(120,1,1,[((-.45,-.4,.6),(-.52,f-.1,.98),(-.15,-.7,.5),(.2,-.7,-.5),.25),((.36,-.3,.7),(.42,-.5,1.04),(0,.1,1),(0,-1,0),1.0)],(4,0,-16),False,1.2,5)
    man(180,0,1,[((-.4,-.35,.68),(-.52,-.6,1.1),(-.1,-.5,.8),(.2,-.8,-.4),.3),((.4,-.35,.68),(.52,-.7,1.1),(.1,-.5,.8),(-.2,-.8,-.4),.3)],(6,0,0),False,1.0,6)
    # debris: a ladder, a chair, a cartwheel, millstone quarter, sacks, a lantern still lit on the warm side
    with grp(WM):
        for q in (-1,1): sweep([pol(-98,1.0,-.5)+V((0,0,q*.13)),pol(-94,2.25,-.62)+V((0,0,q*.12))],[.035,.035],dark[0],k=8,n=20,lump=.1)
        for j in range(5): c=pol(-98,1.0,-.5).lerp(pol(-94,2.25,-.62),.1+.2*j); sweep([c+V((0,0,-.13)),c+V((0,0,.13))],.022,wood[0],k=7,n=8)
        c=pol(148,1.78,-.55); torus(c,.36,.04,dark[1],(.25,-1,.1),k=8,n=40); [sweep([c,c+V((math.cos(a),.25*math.cos(a),math.sin(a)))*.35],.024,dark[1],k=7,n=8) for a in np.arange(7)*.8976]; ell(c,(.07,.1,.07),iron[1])
        for a,r in ((-32,1.95),(-150,1.72)): o=ell(pol(a,r,-.45),(.2,.17,.24),sack); disp(o,.06,.12); torus(pol(a,r+.18,-.45),.07,.02,ropem,pol(a,1))
        for th0,th1,s in ((-172,-100,0),(-70,-15,0),(20,75,1),(100,165,1)): chain([pol(t,1.72+.05*math.sin(t*.2),-.6) for t in np.linspace(th0,th1,9)],.05,iron[s])
        for i in range(9): a=R_.uniform(-170,170); wrap(pol(a,RR,-YD),pol(a+90,1),.17,.02,ropem,3,(1,.8),seed=i)
        # ice on the cold half: ridges and spears standing outward
        for i in range(46): a=R_.uniform(6,174); r=R_.choice((RR,RR,RR+.35,1.1)); d=pol(a+R_.uniform(-25,25),1)+V((0,R_.uniform(-.7,.1),0)); L=R_.uniform(.12,.42)*(1.3 if r>1.5 else .8); shard(pol(a,r,R_.uniform(-.55,-.2)),d,L,R_.uniform(.03,.065),ice,i)
        for i in range(20): a=R_.uniform(8,172); o=ell(pol(a,RR,-.5),(R_.uniform(.09,.2),.07,R_.uniform(.07,.13)),ice,(0,math.radians(a),0),16)
        # fire on the warm half
        for i,(a,h) in enumerate(((-20,.42),(-48,.55),(-78,.5),(-112,.42),(-160,.35))): p=WM@pol(a,RR+.22,-.35); mi=WM.inverted(); 
    lt=X(pol(-90,2.0,-.62)); lantern(lt+V((0,0,.1)),.72,brass,'#ffae4a',8,16,.6)
    for i,(a,h) in enumerate(((-22,.42),(-46,.6),(-74,.5),(-108,.46),(-140,.4),(-164,.34))): p=X(pol(a,RR+.12,-.38)); flame(p,h,.13,'#ff5a10',6,i+5,((.25,0) if not at else (.7,-.2)),'#ffd070',4,.8,.35)
    # icicles: they hang true from the cold rim
    for i in range(26): a=R_.uniform(20,170); p=X(pol(a,RR-.1,-.45)); sweep([p,p+V((0,0,-.12)),p+V((0,-.01,-R_.uniform(.25,.62)))],[.04,.028,.002],ice,k=7,n=14,lump=.2,seed=i)
    # ---- water: off the paddles and down
    def fall(p,w,L,m,seed,bow=(0,0),n=3):
        p=V(p); rs=random.Random(seed)
        for q in range(int(26*w*n/1.5)):
            x=(rs.choice((-.36,-.05,.3))+rs.gauss(0,.08))*w; k=rs.uniform(.4,1.05); y=rs.uniform(-.1,.08); a=p+V((x,y,rs.uniform(-.05,.05))); l=L*k; r=.009+.045*rs.random()**3; P=[a+V((bow[0]*f*k+rs.uniform(-.02,.02),bow[1]*f*k-.05*math.sin(f*3),-l*f**1.6)) for f in np.linspace(0,1,7)]; sweep(P,[r*.5,r*1.3,r,r*1.2,r*.8,r*.9,.001],m,k=7,n=44,flat=(.6,1.2),lump=.5,seed=q)
            if q%3==0: [ell(P[-1]+V((rs.uniform(-.06,.06),rs.uniform(-.05,.05),-rs.uniform(.02,.3))),rs.uniform(.008,.02),m,seg=8) for _ in range(2)]
    if not at:
        for i,(a,w,b) in enumerate(((-118,.5,-.16),(-96,.4,-.2),(-146,.6,-.05),(100,.42,.2),(122,.5,.16),(150,.55,.04))): p=X(pol(a,RR+.22,-.3)); fall(p,w,p.z-.12,watW if a<0 else watC,i,(b,-.12))
        for i,a in enumerate((-35,28)): p=X(pol(a,RR+.3,-.42)); fall(p,.3,.8,watW if a<0 else watC,i+9,(.3*(-1 if a<0 else 1),-.3),2)
    else:
        for i in range(12): # flung off the rim
            a=i*30+8; p=X(pol(a-ROT*0,RR+.42,-.3)); t=(WM.to_3x3()@pol(a+90,1)).normalized(); o=(WM.to_3x3()@pol(a,1)).normalized(); s=sd(a); r=R_.uniform(.7,1.1); sweep([p,p+t*.3*r+o*.12,p+t*.62*r+o*.16+V((0,-.1,-.06)),p+t*.95*r+o*.1+V((0,-.2,-.2))],[.05,.08,.04,.002],watW if s==0 else watC,k=12,n=40,flat=(.5,1.3),up=(0,1,0),lump=.6,seed=i); [ell(p+t*rr*r+o*.16+V((R_.uniform(-.1,.1),-.15,R_.uniform(-.15,.1))),R_.uniform(.007,.02),foam,seg=8) for rr in (.55,.75,.9,1.05,1.15)]
        for i,(x,z,s) in enumerate(((-1.35,1.5,0),(-.9,.95,0),(1.35,1.5,1),(.9,.95,1))): fall((x,-.75,z),.5,z-.1,watC if i%2 else watW,i,(.1*(1 if x>0 else -1),-.3))
    # ---- the race: broken masonry, two millstones, wet ground
    for i in range(34):
        s=-1 if i%2 else 1; l=i//2; c=l//5; x=s*(1.0+.32*(l%5)+.12*(c%2)+R_.uniform(-.03,.03)); z=.13+.24*c
        if c==2 and l%5>1 or c==3 or l%5>3: continue
        box((x,-.42+R_.uniform(-.05,.05)+.12*(l%5)*.4,z),(.33,.42,.23),stone,(R_.uniform(-.06,.06),R_.uniform(-.06,.06),R_.uniform(-.12,.12)),.045,.009,i,5); ell((x+R_.uniform(-.1,.1),-.62+.05*(l%5),z+.09),(R_.uniform(.05,.1),.06,.03),klp,seg=10)
    for s in (-1,1): o=sweep([(s*1.95,.25,.0),(s*1.5,.4,1.1),(s*1.02,.55,2.3)],[.14,.13,.12],dark[0 if s<0 else 1],n=30,k=8,lump=.14); box((s*1.55,.35,.95),(.9,.1,.16),dark[0 if s<0 else 1],(0,s*-.5,0),seed=s+5)
    def mill(p,rx,rz,r): 
        with grp(rotM(p,rx,0,rz)): o=lathe(Matrix(),[(0,.12),(.0,r*.9),(.03,r),(.17,r),(.2,r*.93),(.2,.13)],stone,70,40,.04,lambda A,z:.0+.012*np.sin(A*6.28*12)*(z>.15)); [sweep([(math.cos(a)*.16,math.sin(a)*.16,.235),(math.cos(a+.5)*r*.9,math.sin(a+.5)*r*.9,.235)],.016,dark[0],k=6,n=10) for a in np.arange(10)*.628]
        return o
    m1=mill((-1.15,-1.02,.42),66,-22,.46); m2=mill((1.05,-1.05,.05),4,20,.44)
    for x,y,k in ((.35,-1.0,.24),(.62,-1.12,.19),(-.45,-1.08,.2)): o=ell((x,y,k*.6),(k,k*.85,k*.72),sack); disp(o,.07,.14); 
    for i in range(26): a=R_.uniform(-1.7,1.7); ell((math.sin(a)*R_.uniform(1.1,1.95),-.35-math.cos(a)*R_.uniform(.5,.95),.05),(R_.uniform(.05,.14),R_.uniform(.05,.12),R_.uniform(.04,.09)),stone if i%3 else ice,seg=10)
    for i in range(16): a0=R_.uniform(-1.4,1.0); r=R_.uniform(1.25,1.95); sweep([(math.sin(a0+t)*r,-.3-math.cos(a0+t)*r*.62,.02+.015*math.sin(t*9)) for t in np.linspace(0,R_.uniform(.25,.6),9)],[.003]+[.03]*7+[.003],foam,k=6,n=36,flat=(.35,1),up=(0,0,1),lump=.6,seed=i)
    for i in range(70 if not at else 120): x=R_.gauss(0,1.2); ell((x,-.9-R_.random()*.5,.05+abs(R_.gauss(0,.3 if not at else .7))),R_.uniform(.006,.018),foam,seg=7)
    barnacles(m1,30,.05,barn,None,2); [barnacles(o,16,.045,barn,lambda p,n:p[2]<1.7,i,2.2,.0) for i,(o,s) in enumerate(woods[:12]) if s==0]
    for i in range(8): p=X(pol(R_.choice((-1,1))*R_.uniform(20,160),RR-.1,-.5)); kelp(p,R_.uniform(.4,.8),klp,.035,i)
    finish('b_wheel',pose,5.9,2.42,20,cx=0,el=11,k=.92)
if sys.argv[1]=='P': post('b_wheel')
else: build(sys.argv[1])
