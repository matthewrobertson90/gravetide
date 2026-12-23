from lib import *
def build(at):
    rn=random.Random(5)
    shell=mat('shell','#7c3423','#1d1213',rough=.42,scale=3,bump=.6,wet=.5); layer(shell,'#b98a62','spots',.62,.74,9,.55); layer(shell,'#16403f','spots',.52,.66,1.7,.8); layer(shell,'#24453a','up',.75,1.0,3,.75,.35,.7)
    limb=mat('limb','#8f3a24','#26100f',rough=.4,scale=3.5,bump=.6,wet=.55); layer(limb,'#c39a6c','spots',.62,.76,8,.55); layer(limb,'#17403e','spots',.54,.68,1.9,.75); layer(limb,'#15302e','low',.05,.75,4,.85,.25)
    tip=mat('tip','#1c1614','#4a3a2c',rough=.25,scale=8,wet=.8); pale=mat('pale','#cdb690','#7a5c40',rough=.5,scale=8); barn=mat('barn','#8f9684','#39463f',rough=.8,scale=12); tint(barn,.7,1.2)
    wood=tint(layer(grain(mat('wood','#6a5644','#1f1712',rough=.75,scale=1.6,bump=.9),2,16),'#3c5a46','up',.55,.95,3,.7,.4),.5,1.35,.12); dk=grain(mat('dk','#4b3626','#17100c',rough=.7,scale=1.6,bump=.9),2,14)
    iron=layer(mat('iron','iron','#1a2024',rough=.45,metal=.8,scale=8),'#8a4320','spots',.5,.62,7,.9,.85); kelp=tint(mat('kelp','#4f6b34','#1c3322',rough=.25,scale=5,wet=.8),.5,1.4,.1); ropem=grain(mat('rope','#a58a60','#4a3a26',rough=.9,scale=3),1,3); gold=mat('gold','#8f7440','#2f5a4e',rough=.45,metal=.75,scale=9)
    sail=sheer(layer(grain(mat('sail','#a3957a','#4c4436',rough=.9,scale=1.5,bump=.45),7,9),'#4c4a38','spots',.5,.68,2.6,.8),.3,'#e8b070'); red=sheer(layer(mat('red','#6e241f','#34100f',rough=.9,scale=4),'#2c2a24','spots',.55,.7,3,.7),.3,'#b0503a')
    lit=lava('#ff7a1e','#ffc060',3.4,2); eyeg=mat('eye','#ff3a10',emit='#ff3408',estr=1.7 if not at else 4,ao=False,bump=0); maw=lava('#ff3408','#ff9a3a',3.6 if at else 2,6)
    lift=.22 if at else 0
    with grp(T(0,.1,lift+.42)@R(-9 if at else 0,2,0)) as body:
        # carapace: broad shield, stepped lobes, spined rim
        L=[ball((0,.1,1.28),1,s=(1.72,1.18,.56)),ball((0,.25,1.55),.8,s=(1.55,1.05,.6)),ball((0,-.62,1.2),.62,s=(1.35,.75,.5)),ball((-.75,-.45,1.42),.42,s=(1.2,1,.6)),ball((.75,-.45,1.42),.42,s=(1.2,1,.6)),ball((0,-.55,1.5),.36,s=(1,1,.7))]
        for k in range(9):
            for s in (-1,1): a=math.radians(-78+k*17); c,q=math.cos(a),math.sin(a); r=1.62; p=V(s*c*r,.1+q*r*.7,1.24); L.append(sweep([p*1,p+V(s*c*.16,q*.12,.02),p+V(s*c*.34,q*.26-.03,.1+.05*(k%2))],[.17,.11,.025],None,seg=10,sub=4))
        car=fuse(L,shell,.03,5,.05,2.6,2); rough(car,.02,8,4,True)
        for i in range(70): # wart rows
            pass
        for p,q in surf(car,95,3,lambda p,q:q.z>.15 and p.y<.2): ball(p,.03+rn.random()*.045,shell,seg=10)
        und=fuse([ball((0,-.15,.98),.8,s=(1.45,1.05,.42)),ball((0,-.8,.98),.4,s=(1.1,.6,.55))],pale,.03,4,.03,4,3); layer(pale,'#3b2a20','low',1.2,1.7,4,.7)
        # face: brow, stalk eyes, mandibles, glowing throat
        brow=fuse([sweep([(-.78,-.98,1.42),(-.4,-1.2,1.52),(0,-1.27,1.45),(.4,-1.2,1.52),(.78,-.98,1.42)],[.08,.13,.1,.13,.08])]+[sweep([(s*x,-1.15,1.5),(s*x*1.05,-1.33,1.62),(s*x*1.1,-1.42,1.78)],[.08,.06,.01]) for s in (-1,1) for x in (.16,.62)],shell,.02,3,.025,7,5)
        ball((0,-1.0,1.14),.26,maw,s=(1.3,.7,.7)); pt((0,-1.45,1.1),5 if not at else 9,'#ff5a2a',.1)
        for s in (-1,1):
            e=V(s*.4,-1.33,1.66); sweep([(s*.36,-1.05,1.36),(s*.4,-1.24,1.46),e],[.1,.085,.11],limb); ball(e,.125,tip,seg=24); ball(e+V(-.01,-.045,.0),.095,eyeg,seg=24); ball(e+V(-.02,-.125,.0),.06,tip,s=(.4,.7,1.35),seg=16); sweep([e+V(-s*.16,-.05,-.02),e+V(-s*.02,-.13,.07),e+V(s*.15,-.05,.12)],[.04,.065,.04],shell); sweep([e+V(-.13,-.05,-.05),e+V(0,-.12,-.085),e+V(.13,-.05,-.05)],[.03,.04,.03],limb); pt(e+V(0,-.25,0),3 if not at else 7,'#ff6a30',.05)
            sweep([(s*.27,-1.27,1.67),(s*.4,-1.4,1.79),(s*.53,-1.27,1.71)],[.03,.06,.03],shell,flat=.6)
            for k in range(3): # layered maxillipeds
                o=.17*k+(.1 if at else 0); sweep([(s*(.12+o),-1.12+.05*k,1.32),(s*(.17+o*1.1),-1.3+.05*k,1.18),(s*(.1+o),-1.36+.06*k,.98),(s*(.02+o*.8),-1.3+.05*k,.82)],[.05,.085,.075,.02],(limb,shell,limb)[k],flat=.6); [sweep([(s*(.06+o+.03*j),-1.39+.05*k,1.2-.09*j),(s*(.0+o+.03*j),-1.46+.05*k,1.17-.09*j)],[.022,.004],pale,seg=8,sub=3) for j in range(4)]
            for k in range(7): x=s*(.05+k*.075); ribbon([(x,-1.22+.03*k,.98),(x*1.1,-1.3+.03*k,.75),(x*1.05+rn.uniform(-.05,.05),-1.24+.03*k,.5-rn.random()*.2)],[.03,.045,.01],kelp,.4,k)
            sweep([(s*.22,-1.3,1.5),(s*.4,-1.6,1.95),(s*.85,-1.6,2.12),(s*1.3,-1.5,1.9 if not at else 2.3)],[.03,.022,.015,.006],limb)
        # wrecks
        W0=set(bpy.data.objects)
        def hull(M,Ln,W,D,t0=0,t1=1,seed=0,miss=.12,n=9,ribs=10,mt=None,side=(-1,1)):
            r=random.Random(seed); w=lambda t:W*max(0,1-t**3.2)**.62*(.72+.28*min(1,t*2.5)); sh=lambda t:D*.55*t**2.6+D*.12*(1-t)**2
            def P(t,a,k=1): return M@V(t*Ln+.28*Ln*t**4*(1-abs(a))*0+math.cos(a*1.57)*0,k*w(t)*math.copysign(abs(math.sin(a*1.57))**.75,a),-D*(abs(math.cos(a*1.57))**.8)*(1-.18*t**4)*k+sh(t))
            for s in side:
                for k in range(n):
                    a0,a1=k/n,(k+1)/n; t=t0
                    while t<t1-.02:
                        q=min(t1,t+r.uniform(.22,.5)); lo=t+.006; hi=q-(r.uniform(.0,.1) if r.random()<.35 else .006); t=q
                        if r.random()<miss*(1+1.8*(k/n)) or hi-lo<.05: continue
                        out=1+r.uniform(-.012,.025); v=[];uv=[]; m=max(3,int((hi-lo)*26)); jj=[r.uniform(-.015,.015) for _ in range(4)]
                        for i in range(m+1):
                            u=lo+(hi-lo)*i/m
                            for b,(aa,kk) in enumerate(((a0+.012,out),((a0+a1)/2,out+.012),(a1-.012,out),(a1-.012,out-.06),(a0+.012,out-.06))): v.append(P(min(1,max(0,u+(jj[b%4] if i in (0,m) else 0))),s*aa,kk)); uv.append((u*Ln+k,b*.05+k*.31))
                        f=[(i*5+b,i*5+(b+1)%5,(i+1)*5+(b+1)%5,(i+1)*5+b) for i in range(m) for b in range(5)]+[(0,1,2,3,4),tuple(m*5+b for b in range(5))]; mesh(v,f,mt or wood,False,uv)
                for i in range(ribs+1): u=t0+(t1-t0)*i/ribs*.96+.01; sweep([P(u,s*a,.93 if a<.95 else .97+r.random()*.12) for a in (0,.25,.5,.75,1,1.05)],.035,dk,seg=6,sub=4)
                sweep([P(t0+(t1-t0)*i/10,s*1.0,1.03) for i in range(11)],.045,dk,seg=8,sub=3)
            st=[P(t0+(t1-t0)*i/12,0,1.05) for i in range(13)]; sweep(st,.05,dk,seg=8,sub=3); return P
        # A: bow section, prow thrust up over the left shoulder
        MA=T(.3,.35,2.12)@R(0,-27,197)@R(14,0,0); P=hull(MA,2.35,.62,.72,0,1,3,.2,9,13)
        bow=P(1,0,1); d=(MA.to_3x3()@V(1,0,.45)).normalized(); sweep([bow+V(.35,0,.2),bow+d*.3+V(0,0,.25),bow+d*1.0+V(0,0,.32)],[.075,.06,.035],wood)  # bowsprit
        with grp(T(*(bow+d*.12+V(0,-.02,-.05)))@R(20,-25,-40)@S(.36)): skull(Matrix(),gold,tip,.03,4)
        for k in range(5): a=P(.25+.13*k,.62,1.0); ball(a,.075,mat('port','#0a0c0c',rough=.9,ao=False),seg=14) if 0 else sweep([a,a+(MA.to_3x3()@V(0,1,.05))*.16],[.075,.062],iron,seg=14,sub=3)
        # B: stern castle with lit gallery windows, slumped to the right
        MB=T(1.02,.12,1.92)@R(-4,17,-16)
        with grp(MB):
            box(1.05,.85,.95,T(0,0,.42),dk)
            for i in range(8): beam((-.58,-.46,.02+i*.13),(.58,-.46,.0+i*.13),.035,.12,wood,.06,i,(0,-1,0)) if i not in (3,4,5) else None
            for i in range(8): beam((.55,-.44,.02+i*.13),(.6,.44,.0+i*.13),.035,.12,wood,.06,i+9,(1,0,0)); beam((-.55,-.44,.02+i*.13),(-.6,.44,.0+i*.13),.035,.12,wood,.06,i+19,(1,0,0))
            for i in range(4):
                x=-.39+i*.26
                if i!=2: box(.17,.03,.3,T(x,-.445,.56),lit)
                else: box(.17,.03,.3,T(x,-.445,.56),mat('blk','#050808',ao=False,bump=0))
                for q in (-.105,.0,.105): beam((x+q,-.48,.38),(x+q,-.48,.74),.022,.03,dk,0,i,(0,1,0))
                for z in (.4,.56,.73): beam((x-.13,-.485,z),(x+.13,-.485,z),.026,.03,dk,0,i)
            for z,w in ((.32,.68),(.82,.7),(1.06,.76)): sweep([(-w,-.5,z),(0,-.55,z+.02),(w,-.5,z)],.045,dk,seg=8)
            for i in range(9): x=-.6+i*.15; sweep([(x,-.52,1.08),(x,-.5,1.2),(x,-.52,1.32)],[.022,.034,.02],wood,seg=8,sub=4) if i not in (5,6) else None
            sweep([(-.66,-.52,1.33),(-.1,-.55,1.36),(.18,-.52,1.32)],.035,dk,seg=8); box(1.25,.95,.05,T(0,0,1.06),wood,.06,3); pt((-.15,-.8,.55),9,'#ffa040',.12)
            lantern((.66,-.55,1.62),.62,iron,lit,'#ffa84a',7); sweep([(.6,-.4,1.0),(.62,-.45,1.55),(.66,-.55,1.7)],.025,iron,seg=8)
        # C: keel-up skeleton at the back right
        MC=T(-.2,.95,2.35)@R(150,-14,25); hull(MC,2.2,.55,.7,0,.92,8,.62,7,11)
        # masts
        def mast(a,b,r,yards,seed):
            a,b=Vector(a),Vector(b); sweep([a,a.lerp(b,.5)+V(.03,0,0),b],[r,r*.8,r*.45],wood,seg=12); X=(b-a).normalized()
            for t in (.3,.55,.8): q=a.lerp(b,t); sweep([q-X*.04,q+X*.04],r*1.05,iron,sub=2)
            for t,w,tl in yards:
                c=a.lerp(b,t)+V(0,-r*1.3,0); u=V(math.cos(tl),-.12,math.sin(tl)); sweep([c-u*w,c-u*w*.5,c,c+u*w*.5,c+u*w],[r*.32,r*.5,r*.6,r*.5,r*.32],dk,seg=10); yield c,u*w
        tops=[]
        Y=list(mast((-.12,.35,1.8),(-.38,.5,4.75),.105,((.56,1.0,.10),(.86,.62,.13)),1))
        for (c,u),h,mt,sd,hl,wn in zip(Y,(1.12,.62),(sail,sail),(4,7),(.52,.5),((500,-900,60),(400,-900,60))):
            G=[[c+u*(j/14-1)*1 if 0 else c+u*(2*j/22-1)*.95+V(0,-.05-.3*math.sin(math.pi*j/22)*math.sin(math.pi*.75*i/16)-.045*math.sin(j*math.pi/22*9)*(1-i/18)-.05*math.sin(j*.9+i*.35+sd),-h*i/16-.03+.05*math.sin(math.pi*2*j/22*4)*(i/16)) for j in range(23)] for i in range(17)]; drape(G,lambda i,j:1.0 if i==0 and j not in (15,16,17,18) else (.9 if i==16 and j in (0,1) else 0),mt,(),16,wn,60,.3,.8,2,hl,1.7,(0,.16,.2,.85),sd)
            for k in range(9): q=c+u*(2*k/8-1)*.93; torus(.05,.014,ropem,T(*q)@R(0,90,0))
        Z=list(mast((.95,.45,2.7),(1.55,.55,4.15),.08,((.62,.62,-.28),),2)); c,u=Z[0]
        G=[[c+u*(2*j/16-1)*.95+V(0,-.05-.25*math.sin(math.pi*j/16)*math.sin(math.pi*.75*i/14)-.05*math.sin(j*1.3)*(1-i/16)-.04*math.sin(j*.9+i*.4),-.95*i/14) for j in range(17)] for i in range(15)]; drape(G,lambda i,j:1.0 if i==0 and j<13 else 0,red,(),18,(700,-500,0),140,.3,.8,2,.52,1.7,(0,.12,.3,.9),11)
        Z=list(mast((-1.0,.6,1.9),(-1.75,.8,3.35),.07,((.72,.42,.5),),3))
        cn=V(-.32,.46,4.12) # crow's nest and pennant
        with grp(T(*cn)@R(0,-5,0)):
            for i in range(12): a=i/12*6.283; sweep([(.14*math.cos(a),.14*math.sin(a),-.16),(.21*math.cos(a),.21*math.sin(a),.12)],.035,wood,seg=6,sub=2)
            for z,r in ((-.12,.165),(.08,.22)): torus(r,.02,iron,T(*(0,0,z))@R(0,0,0))
        G=[[V(-.38+j*.05,.48,4.72)+V(0,0,-(.22-.012*j)*i/4) for j in range(15)] for i in range(5)]; drape(G,lambda i,j:1.0 if j==0 else 0,red,(),14,(700,-200,60),90,.2,.4,2,.2,2,(0,0,.25,.08),3)
        for a,b,s in (((-.36,.48,4.35),(-1.7,-.2,1.75),.1),((-.36,.48,4.3),(-1.72,.8,3.3),.2),((-.36,.48,4.35),(1.5,.5,4.1),.32),((-.35,.45,4.2),(1.35,-.35,2.95),.15),((1.5,.5,4.05),(1.75,0,1.6),.08),((-.36,.46,3.9),(-.7,-.75,1.75),.06),((-.36,.46,3.9),(.35,-.75,1.75),.07),((-1.72,.8,3.3),(-1.95,.1,1.4),.05)): rope(a,b,s,.018,ropem)
        for k in range(6): t=.12+k*.12; A=V(-.36,.46,3.9); rope(A.lerp(V(-.7,-.75,1.75),1-t),A.lerp(V(.35,-.75,1.75),1-t),.01,.011,ropem)
        for o in bpy.data.objects:
            if o not in W0: o.matrix_basis=T(0,.18,1.75)@S(.9)@T(0,0,-1.75)@o.matrix_basis
        # anchor on chain, over the brow
        chain((.55,-.62,1.98),(1.12,-1.18,1.42),.12,.042,iron)
        with grp(T(1.16,-1.27,1.38)@R(8,14,-18)@S(.62)):
            sweep([(0,0,0),(0,0,-.95)],[.05,.075],iron,sub=3); sweep([(-.3,0,-.12),(.3,0,-.12)],.045,wood); sweep([(-.48,0,-.55),(-.36,0,-.86),(0,0,-1.02),(.36,0,-.86),(.48,0,-.55)],[.03,.06,.08,.06,.03],iron)
            for s in (-1,1): sweep([(s*.36,0,-.62),(s*.52,0,-.5),(s*.5,0,-.36)],[.09,.08,.01],iron,flat=.4)
            torus(.09,.025,iron,T(*(0,0,.08))@R(0,0,0))
        # wheel, loose planks, crates of dead cargo
        with grp(T(-.28,-.62,1.98)@R(68,0,-14)@S(.8)):
            torus(.3,.035,wood); ball((0,0,0),.07,gold)
            for k in range(8): a=k*.785; sweep([(0,0,0),(.3*math.cos(a),.3*math.sin(a),0),(.45*math.cos(a),.45*math.sin(a),0)],[.02,.026,.02],dk,seg=8,sub=3)
        for k in range(20): a=rn.uniform(-2.9,.1); p=V(math.cos(a)*rn.uniform(.5,1.35),.1+math.sin(a)*rn.uniform(.4,.8),1.82-.0*k); b=p+V(rn.uniform(-.5,.5),rn.uniform(-.3,.3),rn.uniform(.1,.55)); beam(p,b,.1,.035,wood,.12,k,(rn.random(),rn.random(),.3))
        for p,k,r in ((V(-1.05,-.62,1.66),.27,(15,-20,20)),(V(.3,-.82,1.72),.23,(10,12,-14))): skull(T(*p)@R(*r)@S(k*1.35),pale,None,.03,2)
        for (x,y,z,h,l,t) in ((-.72,-.7,1.62,.66,-14,1),(.02,-.88,1.72,.5,8,1),(1.42,-.5,1.5,.6,18,1),(-1.5,-.35,1.42,.55,-24,0),(.75,-.85,1.62,.4,-6,0)):
            with grp(T(x,y,z)@R(8,l,10*l/14)):
                if t: beam((0,0,-.1),(0,0,h),.085,.05,wood,.05,int(h*9),(0,1,0)); beam((-h*.32,-.03,h*.66),(h*.32,-.03,h*.7),.075,.04,wood,.05,int(h*19),(0,1,0)); torus(.06,.016,ropem,T(0,-.02,h*.68)@R(90,20,0))
                else: gs=fuse([ball((0,0,h*.55),.2,s=(1,.35,1)),box(.4,.13,h*.62,T(0,0,h*.25),None)],barn,.02,3,.02,6,3); sweep([(-.08,-.08,h*.5),(.08,-.08,h*.5)],.014,tip); sweep([(0,-.08,h*.34),(0,-.08,h*.62)],.014,tip)
        lantern((-1.35,-.75,1.95),.75,iron,lit,'#ffa84a',9); sweep([(-1.1,-.3,1.6),(-1.2,-.5,2.05),(-1.35,-.75,2.05)],[.04,.03,.02],wood)
        barnacles(car,330,.062,barn,3,lambda p,q:q.z>-.2 and p.y<.6,1.9,.16); barnacles(brow,60,.04,barn,5)
        for p,q in surf(car,46,9,lambda p,q:-.1<q.z<.75 and p.y<.25 and abs(p.x)>.35): l=rn.uniform(.35,.95); o=p+q*.04; ribbon([o,o+q*.13+V(0,0,-.05),o+q*.17+V(rn.uniform(-.1,.1),0,-l*.55),o+q*.12+V(rn.uniform(-.12,.12),0,-l)],[.03,.06,.055,.008],kelp,.45,rn.random()*9)
        for k in range(0): a=V(rn.uniform(-1,1.5),rn.uniform(-.25,.2),rn.uniform(2.1,2.9)); ribbon([a,a+V(.02,-.14,-.1),a+V(.03,-.16,-.45),a+V(.0,-.12,-.8)],[.02,.05,.04,.005],kelp,.5,k)
    # claws in local space: along +Z, dactyl on +X side, face to -Y
    def claw(M,k,op,sd,crush):
        with grp(M@S(k)):
            L=[ball((0,0,.42),.4,s=(1,.62,1.1)),ball((-.1,0,.78),.3,s=(.95,.6,1)),sweep([(-.16,0,.8),(-.3,-.02,1.2),(-.24,-.04,1.55),(-.03,-.07,1.8)],[.27,.19,.13,.02],None,flat=.75),ball((.2,0,.75),.2,s=(1,.8,1))]
            for i in range(6): L.append(sweep([(-.36-.02*i*(i<3),0,.2+i*.2),(-.47-.015*i,-.02,.27+i*.2)],[.08,.02],None,sub=3))
            p=fuse(L,limb,.024,4,.028,5,sd); rough(p,.013,11,sd,True); 
            with grp(T(.2,0,.82)@R(0,op,0)):
                D=fuse([sweep([(0,0,-.05),(.16,0,.3),(.1,-.03,.68),(-.14,-.07,.98)],[.19,.17,.115,.02],None,flat=.8)]+[sweep([(.16-.01*i,0,.1+.17*i),(.3-.03*i,-.02,.17+.17*i)],[.07,.015],None,sub=3) for i in range(4)],limb,.022,4,.02,6,sd+1)
                for i in range(6): t=i/6; ball((.02+.02*math.sin(t*3)-.1*t*t,-.03,.22+.6*t),.055*(1-t*.5)*crush,pale,s=(rn.uniform(1.3,1.8),.75,.72),seg=12)
                barnacles(D,16,.045,barn,sd+4,None,2.4,.1)
                sweep([(-.1,-.066,.93),(-.17,-.075,1.02)],[.045,.012],tip,sub=3)
            for i in range(7): t=i/7; ball((-.13-.05*math.sin(t*3.1)+.09*t*t,-.04,.92+.7*t),.06*(1-t*.5)*crush,pale,s=(rn.uniform(1.3,1.8),.75,.72),seg=12)
            sweep([(-.08,-.06,1.74),(0,-.075,1.86)],[.045,.012],tip,sub=3)
            for q,n in surf(p,60,sd,lambda q,n:n.y<.3): ball(q,.02+.03*rn.random(),limb,seg=8)
            barnacles(p,60,.05,barn,sd,None,2.4,.2)
            return p
    def arm(P,r): 
        o=fuse([sweep([P[0],P[1]],[r*.8,r*1.1],None,sub=5),ball(P[1],r*1.25),sweep([P[1],P[1].lerp(P[2],.5),P[2]],[r*.95,r*1.25,r],None,sub=5)]+[sweep([P[1],P[1]+V(0,-.1,r*1.9)],[r*.5,.01],None,sub=3)],limb,.026,4,.025,6,3); barnacles(o,24,.045,barn,6,None,2.4,.1); return o
    if at: A=[V(-1.25,-.5,1.85),V(-2.15,-.75,2.1),V(-1.76,-1.1,2.35)]; B=[V(1.25,-.5,1.85),V(2.1,-.65,2.0),V(2.15,-.95,2.35)]
    else: A=[V(-1.15,-.55,1.5),V(-1.95,-.9,1.5),V(-1.95,-1.25,1.45)]; B=[V(1.15,-.6,1.5),V(2.05,-.9,1.6),V(2.0,-1.25,1.2)]
    arm(A,.21); arm(B,.17)
    if at: claw(T(*A[2])@R(16,-10,0),1.25,36,5,1.25); claw(T(*B[2])@Matrix.Diagonal((-1,1,1,1))@R(18,-8,0),1.0,32,9,.9)
    else: claw(T(*A[2])@R(22,2,14),1.2,24,5,1.25); claw(T(*B[2])@Matrix.Diagonal((-1,1,1,1))@R(66,40,15),1.0,14,9,.9)
    # walking legs
    for s in (-1,1):
        for k in range(4):
            a=math.radians((-14,14,40,64)[k]); c,q=math.cos(a),math.sin(a); o=V(s*c*1.3,.1+q*.8,1.45+lift*.8); kn=V(s*c*(2.3+.1*k),q*1.5,2.05+.12*k+rn.uniform(-.05,.08)+lift*.5); an=V(s*c*2.85,q*2.0-.05,.95); ft=V(s*c*(2.95 if k else 2.7),q*2.1-.1,0.0)
            l=fuse([sweep([o,o.lerp(kn,.6)+V(0,0,.08),kn],[.15,.19,.13],None,flat=.8),sweep([kn,kn.lerp(an,.5)+V(s*.05,0,0),an],[.14,.15,.1],None),sweep([kn,kn+V(s*.06,-.04,.2)],[.09,.01],None,sub=3)]+[sweep([o.lerp(kn,t)+V(0,0,.12),o.lerp(kn,t)+V(0,-.03,.3)],[.06,.01],None,sub=3) for t in (.35,.65)],limb,.028,3,.025,6,k+s); sweep([an,an.lerp(ft,.45)+V(s*.06,0,0),ft],[.1,.075,.012],tip); barnacles(l,22,.05,barn,k+7,None,2,.1)
            for t in (.4,.75): p=o.lerp(kn,t)+V(0,-.1,-.02); ribbon([p,p+V(0,-.05,-.25),p+V(.03,-.02,-.55)],[.03,.045,.005],kelp,.5,k)
    turn(-13); rig(4.6,k=.8); lamp((0,-7,2.5),170,'#bfe0dc',4,(0,0,1.6)); lamp((-1,3.5,6),900,'#58d6e6',1.6,(0,0,3)); shot(6.45,13,75,-.12,.11)
    return dict(sat=1.18,fire=.8)
go('b_crab',build)
