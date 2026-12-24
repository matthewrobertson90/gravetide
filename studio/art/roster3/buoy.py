from r3 import *
def build(pose):
    start(); BK=1.17; at=pose=='a'; G_=mats(); bone,rp,iron,rust,klp,barn,brass,lea=[G_[k] for k in 'bone rope iron rust kelp barn brass lea'.split()] if 0 else [G_[k] for k in 'bone rope iron rust klp barn brass lea'.split()]; R_=random.Random(9)
    red=M('red','#b8402c','#4a1a18','#8a5a34',.5,.45,.15,4,.6,wet=.3,streak=.55,streakc='#d8b48a',edge=.9,edgec='#ffd2a0'); wht=M('wht','#efe9d4','#b5ab90','#a5572b',.25,.5,.1,4,.6,wet=.25,streak=.45,streakc='#8a4a2a',edge=.9); skin=M('skin','#c9d6c8','#6f8a84','#a5663c',.28,.42,0,7,.45,wet=.5,sss=.12,streak=.35,streakc='#8a5a3a'); klp2=M('kelp2','#4f7a4a','#16302a',None,0,.3,0,6,.35,wet=.8,edge=.7,edgec='#d8f0c0'); netm=M('net','#c2ab78','#5a4b31',None,0,.85,0,14,.4); cop=M('cop','#5fae98','#1d4a46','#b8743a',.55,.33,.55,3.5,.5,edge=1,edgec='#ffcf96',streak=.35,streakc='#a9dcc6',wet=.25); bellm=M('bell','#e6b552','#7a5420','#3f8f7c',.35,.3,.7,7,.4,edge=1,edgec='#ffefc0'); cor=M('coral','#e8674a','#8a2a24',None,0,.5,0,9,.5,edge=.9)
    LN=pivot((0,0,.1),0,(3 if at else -2),0)
    with grp(LN):
        # the buoy: a riveted drum, tarred keel, red over a white band, drawn up into a waist
        I=Matrix(); dent=lambda X,z:.022*fbm(np.stack([np.sin(X*6.283)*1.6,np.cos(X*6.283)*1.6,z*2.4],-1),3,5)
        I=Matrix.Diagonal((BK,BK,1,1)); lathe(I,[(0.0,.36),(.05,.5),(.16,.64),(.28,.705),(.36,.715)],rust,120,50,.02,dent); lathe(I,[(.34,.72),(.48,.732),(.6,.722),(.67,.68)],wht,120,40,.02,dent); q=lathe(I,[(.65,.695),(.7,.6),(.765,.47),(.86,.35),(.99,.262),(1.2,.2)],red,120,90,.02,dent)
        B0=grp(I); B0.__enter__(); rope([(math.sin(a)*.735,-math.cos(a)*.735,.345+.02*math.sin(a*3)) for a in np.linspace(0,6.283,50)],.042,rp); torus((0,0,.665),.692,.03,iron,k=10,n=80); torus((0,0,.95),.292,.026,iron,k=10,n=60)
        for z,r,n in ((.6,.735,30),(.42,.735,30),(.7,.615,26),(.22,.69,26),(.875,.345,18)): rivets([(math.sin(a)*r,-math.cos(a)*r,z) for a in np.linspace(0,6.283,n+1)[:-1]],.018,iron)
        for i in range(6): # vertical seams with straps
            a=i/6*6.283+.3; f=lambda r:(math.sin(a)*r,-math.cos(a)*r); sweep([(*f(.735),.4),(*f(.735),.62),(*f(.6),.71),(*f(.475),.775),(*f(.345),.885)],.026,iron,flat=(.35,1.3),up=(math.sin(a),-math.cos(a),.4),k=8); 
        for a in (-.75,.75,2.4,-2.4): c=V((math.sin(a)*.72,-math.cos(a)*.72,.46)); torus(c+V((math.sin(a)*.05,-math.cos(a)*.05,-.04)),.062,.018,iron,(math.cos(a),math.sin(a),.2),k=8)
        chain([(.52,-.55,.41),(.42,-.72,.2),(.2,-.78,.08),(-.05,-.8,.04),(-.32,-.84,.03)],.045,iron)
        B0.__exit__()
        # torso grows out of the paint: iron bodice, then skin
        t=fuse([ell((0,.0,1.2),(.185,.15,.16)),ell((0,.0,1.38),(.2,.15,.18)),ell((0,.02,1.55),(.24,.145,.14)),ell((-.085,-.09,1.47),(.09,.085,.09)),ell((.085,-.09,1.47),(.09,.085,.09)),sweep([(-.27,.02,1.62),(0,.02,1.65),(.27,.02,1.62)],[.085,.09,.085]),sweep([(0,.02,1.6),(0,.0,1.84)],[.09,.068])],None,.016,4); disp(t,.02,.07); paint(t,skin)
        torus((0,-.215,1.33),.055,.017,brass,(0,1,0),k=8,n=24); sweep([(0,-.21,1.33),(0,-.215,1.12)],.014,iron,k=7)
        robe([(1.52,.235,.2,0,-.015),(1.4,.225,.195,0,-.01),(1.22,.2,.17,0,0),(1.02,.27,.27,0,0)],rust,7,.02,3,.0,0,8,nu=260,nv=70)
        for z,r,ry in ((1.5,.24,.208),(1.32,.215,.185),(1.13,.215,.195)): sweep([(math.sin(a)*r,-.01-math.cos(a)*ry,z+.012*math.sin(2*a)) for a in np.linspace(0,6.283,40)],.019,iron,flat=(1.3,.5),up=(0,0,1),k=8)
        for i in range(6): z=1.12+.07*i; [ell((k*.075,-.195-.01*(i>3),z),(.014,.012,.014),brass,seg=8) for k in (-1,1)]
        B1=grp(I); B1.__enter__()
        for z,y in ((.5,.73),(.6,.725),(.74,.52),(.85,.37)): sweep([(-.1,-y,z),(-.11,-y-.07,z+.01),(.11,-y-.07,z+.01),(.1,-y,z)],.021,iron,k=8,n=30)
        # weed skirts over the shoulder of the drum: two tiers, thick at the sides
        for tier,(r,z,n,L0,L1,m) in enumerate(((.66,.7,58,.4,.62,klp2),(.45,.8,46,.3,.55,klp))):
            for i in range(n):
                a=i/n*6.283+R_.uniform(-.07,.07); 
                if abs(math.sin(a))<.42 and math.cos(a)>0 and tier==1 and i%2: continue
                if tier==0 and math.cos(a)>.6 and i%4: continue
                c,s=math.sin(a),-math.cos(a); L=min(R_.uniform(L0,L1)+(.08 if tier==0 else 0),z-.02); rr=[r+.02,r+.085,.76+.05*R_.random() if tier==0 else r+.17,(.77+.08*R_.random()) if tier==0 else r+.24]; sw=.07*(1 if at else .4)*c; P=[(c*rr[0],s*rr[0],z+.01),(c*rr[1],s*rr[1],z-L*.28),(c*rr[2]+sw*.5,s*rr[2],z-L*.64),(c*rr[3]+sw,s*rr[3],z-L)]; w=R_.uniform(.032,.055); P=[P[0],P[1],V(P[2])+V((R_.uniform(-.06,.06),0,.03)),V(P[3])+V((R_.uniform(-.09,.09),0,.05)),V(P[3])+V((R_.uniform(-.12,.12),-.02,-.02))]; sweep(P,[w*.7,w*1.1,w*1.25,w*.9,.012],m,n=40,k=8,flat=(1,.2),up=(c,s,.2),twist=R_.uniform(-2.5,2.5),lump=.55,seed=i)
        barnacles(q,34,.045,barn,lambda p,n:p[1]<.25,3,2.4,.02)
        for i in range(9): a=R_.uniform(-1.4,1.4); c=V((math.sin(a)*.73,-math.cos(a)*.73,.3)); ell(c,(.06,.05,.05),barn if i%3 else cor,seg=12)
        for i,(x,y,z) in enumerate(((.5,-.42,.64),(-.44,-.45,.66))): # coral growths
            for j in range(6): d=U((x*1.2+R_.uniform(-.4,.4),y,1.0+R_.uniform(-.3,.6))); p=V((x,y,z)); sweep([p,p+d*.09,p+d*.19+V((R_.uniform(-.05,.05),0,.02))],[.024,.02,.008],cor,k=7)
        B1.__exit__()
        # necklace of floats
        for i in range(9): a=-1.25+i*.3125; r=.205; c=V((math.sin(a)*r,-.03-math.cos(a)*.155,1.66-.085*math.cos(a))); ell(c,(.034,.034,.03),(cor,bone)[i%2],seg=12)
        # head
        HM=pivot((0,0,1.75),4 if not at else -4,3 if not at else -5,8 if not at else 0)
        with grp(HM):
            hc=V((0,-.05,1.99)); head(hc,skin,1.16,.82,.85,.9,.75,.5 if at else 0,.0,eye='#a8ffe0',lit=10,lid=.5 if not at else .3)
            for s in (-1,1): GL.append((hc+V((s*.049,-.145,.007)),.15,'#8fffd8',.95))
            rt=[(hc+V((math.sin(a)*.135,.02-.06*math.cos(a)*(1 if abs(a)<1 else -1),.1)),V((math.sin(a),.2,0))) for a in (-1.7,-1.5,-1.3,-1.15,1.15,1.3,1.5,1.7,2.1,2.5,3.1,-2.5,-2.1)]; ell(hc+V((0,.035,.06)),(.142,.143,.128),klp2,seg=24)
            hair(rt,klp2,70,.85,.017,4,(0,.02,-1),.07,.05); hair(rt,klp,26,.6,.013,5,(0,.0,-1),.09,.05)
            for s in (-1,1): sweep([hc+V((0,-.11,.175)),hc+V((s*.085,-.11,.12)),hc+V((s*.135,-.05,.0)),hc+V((s*.16,-.04,-.2)),hc+V((s*.18,-.08,-.45))],[.02,.03,.03,.026,.006],klp2,flat=(1,.5),up=(0,-1,0),lump=.3,k=10)
            # crown: ring, six bars that swell and close, bell within, lamp on top
            z0=hc.z+.15; Rb,Rm=.19,.43; torus((0,-.02,z0),Rb,.032,iron,k=10,n=44); torus((0,-.02,z0+.31),Rm*.995,.027,iron,k=8,n=56); torus((0,-.02,z0+.66),.17,.024,iron,k=8,n=40)
            for i in range(6):
                a=i/6*6.283+.28; f=lambda r,z:(math.sin(a)*r,-.02-math.cos(a)*r,z0+z); sweep([f(Rb,0),f(.34,.13),f(Rm,.31),f(.35,.5),f(.17,.66),f(.1,.74)],[.034,.032,.034,.032,.032,.028],red if i%2 else iron,n=44,k=10,lump=.14,seed=i); ell(f(Rm+.02,.31),(.024,.024,.024),brass,seg=8); sweep([f(Rb,.0),f(Rb+.09,-.02),f(Rb+.17,.05)],[.024,.02,.003],bone,k=8)
            ap=V((0,-.02,z0+.7)); SW=pivot(ap,0,42 if at else -6,0)
            with grp(SW@Matrix.Translation(ap)@Matrix.Scale(1.3,4)@Matrix.Translation(-ap)):
                bl=[(.0,.02),(-.05,.055),(-.1,.105),(-.17,.125),(-.27,.135),(-.36,.165),(-.42,.205),(-.445,.215)]; o=lathe(Matrix.Translation(ap+V((0,0,-.06))),bl,bellm,72,70,.022); [torus(ap+V((0,0,-.06+z)),r,.011,brass,k=7,n=44) for z,r in ((-.2,.13),(-.4,.198),(-.15,.123))]; torus(ap+V((0,0,-.03)),.035,.013,iron,(0,1,0)); sweep([ap+V((0,0,-.2)),ap+V((.08 if at else 0,0,-.5))],.014,iron,k=8); ell(ap+V((.09 if at else 0,0,-.54)),(.05,.05,.055),iron,seg=14)
            sweep([ap+V((0,0,.02)),ap+V((0,0,.08))],[.12,.09],iron,k=16); L=ap+V((0,0,.17)); G=bpy.data.materials.new('gl'); G.use_nodes=True; p_=G.node_tree.nodes['Principled BSDF']; p_.inputs['Base Color'].default_value=rgb('#ffb45a'); p_.inputs['Emission Color'].default_value=rgb('#ff9a34'); p_.inputs['Emission Strength'].default_value=4; ell(L,(.075,.075,.095),G,seg=20); 
            for i in range(4): a=i*1.571+.4; sweep([L+V((math.sin(a)*.085,-math.cos(a)*.085,-.09)),L+V((math.sin(a)*.1,-math.cos(a)*.1,0)),L+V((math.sin(a)*.075,-math.cos(a)*.075,.1))],.011,iron,k=6)
            sweep([L+V((0,0,.09)),L+V((0,0,.12)),L+V((0,0,.17))],[.1,.07,.008],iron,k=16); GL.append((L,.42 if not at else .55,'#ffae4a',.75)); pt(L+V((0,-.25,-.05)),5,'#ffb455',.05)
            if at: GL.append((ap+V((-.12,-.2,-.35)),.5,'#ffd27a',.35))
        # arms: low and open in welcome; flung wide to shelter
        for s in (-1,1):
            sh=V((s*.27,.02,1.61)); 
            if at: e=V((s*.68,-.0,1.72)); w=V((s*1.12,-.2,1.93)); d=V((s*.75,-.35,.5)); pn=V((-s*.25,-1,-.1))
            else: e=V((s*.5,-.02,1.28)); w=V((s*.72,-.4,1.2)); d=V((s*.45,-1,.22)); pn=V((-s*.25,.15,1))
            a=fuse([sweep([sh+V((-s*.05,0,0)),sh.lerp(e,.5),e,e.lerp(w,.4),w],[.095,.074,.06,.062,.042])],None,.014,2); disp(a,.012,.05); paint(a,skin); th=-s if True else s
            hand(w,d,pn,skin,1.32,.18 if at else .3,None,.45,(1 if U(d).cross(U(pn)).dot(V((0,0,1)))>0 else -1),r=.9); wrap(e.lerp(w,.82),w-e,.043,.012,rp,4); torus(sh.lerp(e,.45),.07,.018,brass,e-sh)
            n=17 if at else 11   # sleeves of weed, a curtain when she shelters
            for i in range(n):
                t=i/(n-1); c=(sh.lerp(e,t*2) if t<.5 else e.lerp(w,(t-.5)*1.75)); L=(R_.uniform(.45,.8)+.25*math.sin(t*3.1)) if at else R_.uniform(.25,.5); w_=R_.uniform(.03,.048); sweep([c+V((0,-.02,.04)),c+V((0,-.06,-.06)),c+V((s*.03,-.03,-L*.55)),c+V((-s*.03+R_.uniform(-.05,.05),.0,-L))],[w_*.7,w_,w_*1.05,.005],(klp2,klp)[i%3==0],n=24,k=8,flat=(1,.16),up=(0,-1,0),twist=R_.uniform(-1,1),lump=.35,seed=i)
            fn=lambda U_,W_,s=s,sh=sh,e=e,w=w:(np.array(sh)+(np.array(e)-np.array(sh))*np.clip(U_*2,0,1)[...,None]+(np.array(w)-np.array(e))*np.clip(U_*2-1,0,1)[...,None])*1+np.stack([0*U_,.03+.02*np.sin(U_*20),-W_*(.5+.25*np.sin(U_*3.1))],-1)
            if at: net(fn,13,8,netm,.011,False,lambda U_,W_:W_<.95-.4*np.abs(vn(np.stack([U_*8,U_*0,U_*0],-1),3)))
    shoot('buoy',pose,3.3,1.55,18,cx=.0,k=.95)
if __name__=='__main__':
    for p in sys.argv[1]: build(p)
