"""The Town Council: five drowned aldermen grown into one long bench-table that walks on turned legs. On it stands the lamp they paid to put out. None of them will look at it."""
from rb import *
def build(pose):
    start(); at=pose=='a'; D=lib(); D.skin=M('skinc','#d6dec2','#668078','#7a5a62',.42,.4,0,9,1.0,wet=.75,sss=.12,streak=.3,streakc='#6d8a72',grime=.8); D.skin2=M('skind','#dccaa8','#83705f','#8a4f4c',.42,.4,0,9,1.0,wet=.75,sss=.12,streak=.3,streakc='#7a8a68',grime=.8); R_=random.Random(7); sn,cs=math.sin,math.cos; TZ=1.3; L_=(1 if at else 0); RX,RY=1.62,1.55
    gowns=[M('g%d'%i,a,b,c,.4,.55,0,4,.5,streak=.45,streakc=s,edge=.7,wet=.35) for i,(a,b,c,s) in enumerate((('#4f8496','#16303c','#4d5a38','#9fb0a8'),('#94699f','#33203e','#4a4a3a','#a99ab0'),('#d0402f','#5c1418','#4a3a30','#c9a088'),('#5f9068','#1a382c','#6a5a34','#a9b89a'),('#a47a3c','#3a2412','#4b5a34','#c9b68a')))]
    wine=M('wine','#8a3a34','#3a1218','#5a4a34',.35,.6,0,5,.5,streak=.35,wet=.3); dark=M('under','#33424a','#10191e','#3a4a40',.35,.6,0,5,.5,streak=.35,wet=.3); baize=M('baize','#3f8a68','#0f3026','#5a5a34',.3,.75,0,4,.5,streak=.3,streakc='#a9b89a',edge=.6,wet=.2); hat=M('hatm','#3a3f44','#0f1417','#5a5a40',.3,.5,0,5,.5,streak=.3,edge=.9,wet=.35); red=M('redlea','#9a3a2c','#35100e','#3a3a2a',.4,.45,0,5,.5,edge=.8,wet=.3); pg=pageM('pg','#fff0cc','#c2aa78',dens=16); pg2=pageM('pg2','#d3b98a','#7a5a34',dens=13); W=waterM(); GH='#a8ffe0'
    AM=lambda a,r=0:V((sn(a)*(RX+r),-RY+cs(a)*(RY+r),0)); N_=lambda a:U((sn(a)*1.0,cs(a)*1.1,0))   # table centre line, outward normal
    lift=.42 if at else .3; TILT=pivot((0,0,1),4 if at else 0,-3 if at else 1.5,0)
    with grp(Matrix.Translation((0,0,lift))@TILT) as TB:
        # ---- the table: one thick top bent like a jury bench, moulded edge, plank seams
        A0=math.radians(80); prof=cr([(-.43,.0),(-.41,.05),(-.36,.07),(-.2,.072),(-.165,.055),(-.13,.072),(.05,.072),(.085,.055),(.12,.072),(.36,.07),(.41,.05),(.43,0),(.4,-.05),(.36,-.06),(.34,-.12),(-.34,-.12),(-.36,-.06),(-.4,-.05),(-.43,0)],120)
        def tf(Q,B):
            a=(B-.5)*2*A0; i=np.clip((Q*119).astype(int),0,119); d,z=prof[i,0],prof[i,1]; e=fbm(np.stack([a*3,d*4,z*9],-1),3,4)*.02; return np.stack([np.sin(a)*(RX+d+e),-RY+np.cos(a)*(RY+d+e),TZ-.07+z+e*.6],-1)
        sheet(tf,120,260,D.wood,True,None,.012,'top')
        for s in (-1,1): # carved end caps
            c=AM(s*A0)+V((0,0,TZ-.09)); n=N_(s*A0); tn=V((s*n.y,-s*n.x,0)); 
            with grp(frame(c,(0,0,1),n)): box((0,0,0),(.9,.07,.2),D.wood2,(0,0,0),.02,.01,5+s); 
            torus(c+tn*.05,.075,.02,D.gold,tn); ell(c+tn*.05,(.05,.05,.05),D.gold,seg=14)
        # apron rail with carved arches and roundels, on the side we see
        def af(Q,B): a=(B-.5)*2*A0*.97; z=TZ-.17-Q*(.24+.07*np.abs(np.cos(a*7.5))); return np.stack([np.sin(a)*(RX-.3),-RY+np.cos(a)*(RY-.3),z],-1)
        sheet(af,14,200,D.wood2,False,None,.07,'apron')
        for i in range(-3,4):
            if i==0: continue
            a=i*.4188; p=AM(a,-.35)+V((0,0,TZ-.3)); n=-N_(a); torus(p,.075,.016,D.gold,n,k=7,n=24); ell(p,(.045,.045,.045),D.wood,seg=14)
        # torn green baize thrown over the front edge
        def bf(A,B):
            a=(A-.5)*2.15; f=.5*np.sin(a*19+1.5*np.sin(a*5))+.5*np.sin(a*31+2); d=np.interp(B,[0,.36,.42,.47,1],[.12,-.40,-.455,-.465,-.45]); z=np.interp(B,[0,.36,.42,.47,1],[.018,.018,.005,-.05,-.62]); h=np.clip((B-.42)/.58,0,1); d=d-h*(.05+.055*f); return np.stack([np.sin(a)*(RX+d),-RY+np.cos(a)*(RY+d),TZ+z+.012*fbm(np.stack([a*4,B*4,a*0],-1),3,2)],-1)
        kp=tears(5,.5,13,.12,.5); sheet(bf,360,90,baize,False,lambda A,B:kp(A,B)|(B<.45),.014,'baize'); rope([bf(np.array([u]),np.array([.44]))[0]+np.array([0,-.012,0]) for u in np.linspace(.01,.99,30)],.016,D.gold,n=300)
        # the arms of the town: a lantern under a snuffer, on a brass boss
        p=V((0,AM(0,-.52).y,TZ-.27)); lathe(frame(p,(0,-1,.05),(1,0,0)),[(0,.24),(.03,.25),(.05,.235),(.04,.2),(.06,.17),(.075,.02)],D.gold,60,30,.02); ell(p+V((0,-.075,-.03)),(.07,.03,.09),D.wax,seg=16); sweep([p+V((0,-.08,.17)),p+V((0,-.1,.12)),p+V((0,-.09,.03))],[.008,.04,.1],D.bell,k=14,n=12)
        # one curtain of robes under the bench: where five bodies become one
        def uf(A,B): a=(A-.5)*2*1.42; f=np.abs(np.sin(a*8+1.4*np.sin(a*3)))+.4*np.abs(np.sin(a*17)); r=.2+.12*B+.1*(f-.6)*(.3+B); return np.stack([np.sin(a)*(RX+r),-RY+np.cos(a)*(RY+r),TZ-.05-B*(.92+.12*np.sin(a*4))],-1)
        sheet(uf,420,90,dark,False,tears(8,.55,15,.1,.4),.016,'under')
        # ---- things on the table
        lp=AM(.03,-.16)+V((0,0,TZ+.75*1.25)); LS=1.25; lantern(lp,LS,D.gold,'#ffae4a',9,30,.95,(0,0,1)); GL.append((lp-V((0,0,.42*LS)),1.5,'#ff9a3c',.34)); torus(lp+V((0,0,-.76*LS)),.2,.03,D.iron); [ell(lp+V((cs(b)*.21,sn(b)*.21,-.76*LS)),.022,D.gold,seg=8) for b in np.linspace(0,6.28,9)]
        for i in range(70): b=R_.random()*6.28; r=R_.uniform(.2,.62)**1.1; q=lp+V((cs(b)*r*1.1,sn(b)*r*.45-.02,0)); h=max(0,.1-.18*abs(r-.28))*R_.random(); disc((q.x,q.y,TZ+.014+h),(R_.uniform(-.25,.25),R_.uniform(-.35,.1),1),.045,.009,D.gold,0,18)
        for i,(a,n_) in enumerate(((.52,3),(-1.1,4),(1.16,4))):
            q=AM(a,-.02)+V((0,0,TZ+.02))
            for j in range(n_): book(rotM(q+V((R_.uniform(-.03,.03),0,.045+.085*j)),90,0,math.degrees(-a)+R_.uniform(-25,25),.95),(red,D.lea,baize)[(i+j)%3],pg2,D.gold,.3,.4,.085,i*5+j,False)
        def quill(q,l=(.25,.1,1)): sweep([q,q+U(l)*.2,q+U(l)*.42],[.006,.007,.004],D.bone,k=6); sweep([q+U(l)*.14,q+U(l)*.3+V((.02,0,0)),q+U(l)*.5+V((.06,0,0))],[.01,.055,.004],D.lace,flat=(.12,1),up=(0,-1,0),k=8,n=16)
        for a in (.34,.82): q=AM(a,-.22)+V((0,0,TZ+.0)); sweep([q,q+V((0,0,.06)),q+V((0,0,.1)),q+V((0,0,.12))],[.07,.075,.035,.045],D.bell,k=16,n=14); quill(q+V((0,0,.1)),(.3*(1 if a>0 else -1),0,1))
        for a,h in ((-.86,.16),(-.95,.12),(1.0,.2),(-1.28,.17)): # candles they have put out
            q=AM(a,-.27)+V((0,0,TZ)); lathe(frame(q,(0,0,1)),[(0,.09),(.02,.095),(.03,.04),(.05,.045)],D.gold,30,12,.012); sweep([q+V((0,0,.03)),q+V((0,0,.03+h))],[.036,.031],D.lace,k=12,n=10,lump=.35); sweep([q+V((0,0,.03+h)),q+V((.008,0,.07+h))],.005,D.dark,k=5)
            for j in range(4): b=R_.random()*6.3; sweep([q+V((cs(b)*.034,sn(b)*.034,.03+h)),q+V((cs(b)*.045,sn(b)*.045,.03+h*R_.uniform(.2,.6)))],[.008,.012],D.lace,k=6)
        q=AM(.42,-.3)+V((0,0,TZ+.03)); sweep([q,q+V((.1,.0,.03)),q+V((.36,.05,.02))],.011,D.gold,k=7); sweep([q+V((-.1,-.02,.0)),q,q+V((.0,.0,.07))],[.055,.04,.01],D.gold,k=14,n=12) # the snuffer
        for i in range(9): a=R_.uniform(-1.3,1.3); q=AM(a,R_.uniform(-.34,-.1)); sheet((lambda q,b,c:(lambda A,B:np.stack([q.x+(A-.5)*.24*np.cos(b)-(B-.5)*.32*np.sin(b),q.y+(A-.5)*.24*np.sin(b)+(B-.5)*.32*np.cos(b),TZ+.024+c*.002+.03*np.sin(A*3)*B],-1)))(q,R_.uniform(-.6,.6),i),10,12,pg if i%2 else pg2,False,None,.004)
        for i in range(12): a=-1.25+i*.225+R_.uniform(-.06,.06); kelp(AM(a,-.44)+V((0,0,TZ-.02)),R_.uniform(.3,.75),D.kelp,.035,i+3)
        drips([AM(a,-.44)+V((0,0,TZ-.13)) for a in np.linspace(-1.3,1.3,20)],W,.45,.013,4,1)
    TX=Matrix.Translation((0,0,lift))@TILT
    # ---- it walks: turned legs, bent like a crab's, claw feet clutching glass balls
    glassb=M('ballg','#4f9a92','#123a3c',None,0,.12,0,4,.1,wet=1,edge=0,grime=.4)
    LG=[(-1.36,-.1,1.15,.62,1.0),(-.98,-.25,.85,.5,.72),(-.52,-.27,.5,.42,.62),(-.1,-.27,.34,.36,.6),(.36,-.27,.4,.4,.62),(.8,-.25,.7,.45,.7),(1.34,-.1,1.15,.6,1.0),(-1.1,.3,1.2,.5,.95),(1.12,.3,1.25,.5,.95),(-.5,.3,1,.3,.7),(.5,.3,1,.3,.7)]
    for i,(a,r,out,fd,kz) in enumerate(LG):
        h=TX@(AM(a,r)+V((0,0,TZ-.16))); s=1 if a>0 else -1; big=abs(a)>1.05
        if r>0: d=U((sn(a)*1.6,cs(a)*.5,0))
        else: d=U((s*.95,-.5,0)) if big else U((sn(a)*.9,-1,0))
        up_=0; wk=(.2,-.17,.2,-.16,.17,-.2,-.16,.1,-.1,0,0)[i]
        if at and i in (0,3,5): up_=(.34,0,0,.2,0,.24)[i]
        kn=h+d*(.44 if big else .34)+V((-wk*.8,0,.2 if big else -.3)); ft=V((h.x,h.y,0))+d*(.72 if big else .42)+V((wk,0,up_)); ft.z=up_; an=ft+V((0,0,.3)); turned([h,h.lerp(kn,.6)+V((0,0,.07 if big else 0)),kn,kn.lerp(an,.5)+d*.09,an+V((0,0,-.12))],.108 if r<0 else .09,D.wood if i%2 else D.wood2,i)
        ell(kn+d*.02,(.105,.105,.105),D.wood,seg=18); torus(kn,.1,.022,D.gold,(kn-h)); ballfoot(ft,d,.115,D.gold if i%3==0 else D.bone,glassb,i)
        if i%2==0: wrap(h.lerp(kn,.55),kn-h,.1,.014,D.rope,3,seed=i)
        for j in range(5): b=R_.random()*6.28; q=kn.lerp(an,R_.uniform(.1,.9)); ell(q+V((cs(b)*.07,sn(b)*.07,0)),.022*R_.uniform(.6,1.2),D.barn,seg=8)
    # ---- the councillors
    def fb(P,r,m,n=260,sd=0,ex=None):
        C_=cr([tuple(p) for p in P],60); sweep(C_,r*.75,m,n=80,k=10); T_,N2,B_=frames(C_); rs=random.Random(sd); vs=[];fs=[]
        for i in range(n): k=rs.randrange(60); a=rs.random()*6.28; d=N2[k]*cs(a)+B_[k]*sn(a); p=C_[k]+d*r*.6; e=C_[k]+d*r*1.35+T_[k]*rs.uniform(-.6,.6)*r+np.array([0,0,-r*.55]); w_=np.cross(d,T_[k]+.3*d)*r*.2; b=len(vs); vs+=[p-w_,p+w_,(p+e)/2+w_*.8+d*r*.1,(p+e)/2-w_*.8+d*r*.1,e]; fs+=[(b,b+1,b+2,b+3),(b+3,b+2,b+4)]
        mesh(vs,fs,m)
    def chairback(M_,h,w,crest,sd):
        with grp(M_):
            for s in (-1,1): sweep([(s*w*.5,0,1.25),(s*w*.52,.02,1.7),(s*w*.5,.03,h-.25)],[.055,.05,.045],D.wood2,k=12,n=40,lump=.08); turned([(s*w*.5,.03,h-.27),(s*w*.5,.03,h-.05),(s*w*.5,.03,h+.16)],.055,D.wood,sd,None); ell((s*w*.5,.03,h+.17),(.05,.05,.06),D.gold,seg=14)
            box((0,.03,1.95),(w*.92,.04,h-1.55-.2),red,bev=.02,dmg=.02,seed=sd); 
            for s in (-1,1): rivets([(s*w*.41,0,z) for z in np.arange(1.5,h-.35,.13)],.018,D.gold)
            P=[(-w*.52,0,h-.1),(-w*.32,-.01,h-.09),(-w*.2,-.01,h+.02),(0,-.02,h+crest*.6),(w*.2,-.01,h+.02),(w*.32,-.01,h-.09),(w*.52,0,h-.1)]; sweep(P,[.045,.05,.06,.075,.06,.05,.045],D.wood,k=14,n=60,flat=(1,.7),up=(0,0,1),lump=.12,seed=sd)
            if crest>.12: # scallop and bell
                c=V((0,-.06,h+crest*.6)); [sweep([c+V((0,0,-.05)),c+V((sn(b)*.12,-.02,cs(b)*.14)),c+V((sn(b)*.24,0,cs(b)*.27))],[.02,.035,.03],D.gold,k=8,n=16,flat=(1,.6)) for b in np.linspace(-1.35,1.35,9)]
    def tricorne(c,m,s=1,low=0,trim=None):
        with grp(rotM(c,0,0,0,s)):
            q=fuse([ell((0,.02,.03),(.15,.16,.12)),ell((0,.02,.0),(.165,.175,.05))],None,.014,3); disp(q,.02,.1); paint(q,m)
            def bf_(A,B): a=A*6.2832; r=.15+B*.23*(1+.12*np.cos(3*a+3.14159)); up_=.30*B**1.35*np.clip(.55-.62*np.cos(3*a+3.14159),0,1.2); r=r*(1-.42*B*np.clip(-np.cos(3*a+3.14159),0,1)); return np.stack([np.sin(a)*r,.02-np.cos(a)*r,-.01+up_+.01*np.sin(a*11)*B],-1)
            sheet(bf_,120,26,m,True,None,.018); 
            if trim: a=np.linspace(0,1,90); sweep([tuple(bf_(np.array([u]),np.array([1.]))[0]) for u in a],.014,trim,k=7,n=200)
    def body(i,k,a,rz,gm,arms,hd,style,wide=1.,ln=0,up_=0):
        """local frame: seat on the floor, facing -Y; arms = [(s,elbow,wrist,dir,palm,curl,grip axis or None)]"""
        p=AM(a,.66); Mx=TX@rotM((p.x,p.y,up_),0,0,rz,k)@pivot((0,0,1.0),ln,0,0)
        with grp(Mx) as G:
            w=wide; q=fuse([ell((0,.03,1.55),(.33*w,.27*w,.4)),ell((0,.05,1.98),(.36*w,.25*w,.22)),ell((0,.05,2.13),(.2,.17,.14))],None,.035,3); paint(q,dark)
            robe([(2.12,.25*w,.21*w,0,-.01),(1.9,.32*w,.28*w,0,-.03),(1.5,.36*w,.33*w,0,-.04),(.7,.36*w,.34*w,0,0)],wine if i==2 else dark,5,.02,6+i,0,0,nu=200,nv=70); [ell((0,-.31*w-.035*sn((j+.5)/5*3.14)-.02,1.95-.115*j),(.024,.018,.024),D.gold,seg=10) for j in range(5)]
            robe([(2.26,.17,.16,0,.04),(2.16,.36*w,.27*w,0,.04),(1.95,.5*w,.36*w,0,.04),(1.5,.54*w,.42*w,0,.04),(.95,.56*w,.46*w,0,.05),(.62,.6*w,.5*w,0,.06)],gm,10,.065,9+i,.2,.0,10,gap=(.25,.5),nu=360,nv=120)
            sh=[]
            for s,e,wr,d,pn,cu,ax in arms:
                sp=V((s*.36*w,.03,2.02)); e,wr=V(e),V(wr); sweep([sp,e,wr],[.1,.085,.05],dark); dd=(wr-e).normalized()
                sleeve([sp+V((-s*.05,0,.03)),sp.lerp(e,.5),e,e.lerp(wr,.4),e.lerp(wr,.74)],[.135,.15,.16,.18,.215],gm,8,.045,.24,5+s+i*3,.12,nu=200,nv=80); sleeve([e.lerp(wr,.52),e.lerp(wr,.78),e.lerp(wr,.97)],[.07,.095,.125],D.lace,9,.02,.07,9+s+i,.2,nu=140,nv=32)
                if ax is None: hand(wr,d,pn,D.skin2 if i%2 else D.skin,1.45,cu if not isinstance(cu,list) else .9,D.nail,.28,s if V(pn).z<.2 else -s,cu if isinstance(cu,list) else None,1.05); sh.append(None)
                else: sh.append(grip(wr,d,ax,D.skin2 if i%2 else D.skin,1.5,D.nail,1.1,1.15,1 if s>0 else -1))
            style(G,sh)
            hc=V((0,-.07,2.44)); HM=pivot(hc+V((0,.04,-.16)),hd.get('rx',0),hd.get('ry',0),hd.get('rz',0))
            sweep([(0,.04,2.12),hc+V((0,.03,-.1))],[.1,.085],D.skin2 if i%2 else D.skin)
            with grp(HM@Matrix.Translation(hc+V((0,0,-.18)))@Matrix.Scale(hd.get('k',1.16),4)@Matrix.Translation(-hc-V((0,0,-.18)))): hd['f'](hc)
        return Mx,sh
    def facings(m,w=1.,sd=0,cape=None):
        for s in (-1,1): fb([(s*.12,-.16,2.2),(s*.2*w,-.31*w,2.0),(s*.22*w,-.4*w,1.7),(s*.24*w,-.42*w,1.3)],.042,m,260,s+2+sd)
        if cape: robe([(2.26,.17,.15,0,.03),(2.17,.37*w,.27*w,0,.04),(1.98,.52*w,.38*w,0,.04),(1.86,.55*w,.41*w,0,.04)],cape,8,.035,13+sd,.0,0,10,nu=260,nv=60,gap=(.25,.42)); fb([(sn(a)*.565*w,.04-cs(a)*.425*w,1.85+.012*sn(a*5)) for a in np.linspace(.45,2*np.pi-.45,16)],.046,m,520,5+sd)
        robe([(2.3,.13,.125,0,-.0),(2.24,.165,.15,0,-.01),(2.19,.2,.18,0,-.02)],D.lace,12,.014,4+sd,.05,0,nu=180,nv=20); [page((s*.045,-.2,2.21),.09,.3,(s*.15,-1,.25),D.lace,s+5+sd,.12,(s*.05,-.28,-1),.08) for s in (-1,1)]
    def office(w,r,big=1.,m=None): chain([(-.36*w,-.22*w,2.13),(-.25*w,-.4*w,1.9),(0,-.47*w,1.74),(.25*w,-.4*w,1.9),(.36*w,-.22*w,2.13)],r,m or D.gold); c=V((0,-.5*w,1.64)); torus(c,.085*big,.018*big,D.gold,(0,1,0),k=8,n=28); ell(c+V((0,.005,0)),(.075*big,.02,.075*big),D.wax,seg=18); sweep([c+V((0,-.02,-.05*big)),c+V((0,-.02,.03*big))],[.035*big,.008],D.gold,k=12,n=8)
    def eyes_(hc,s=1.,st=.8,r=.16): [GL.append((hc+V((k*.042*s,-.16*s,.006)),r,GH,st)) for k in (-1,1)]
    def aged(h,hc,sd,n=20): # what the sea has done to them
        barnacles(h,n,.021,D.barn,lambda p,q:(p[0]-hc.x)*(-1)**sd>.045 and p[1]<hc.y+.05 and abs(p[2]-hc.z)>.03,sd,5,-.15)
    def whiskers(hc,s,m,sd,L=.34):
        for k in (-1,1): hair([(hc+V((k*s*.092,-.03*s-.02*j,.035*s-.025*j*s)),V((k*.8,-.5,0))) for j in range(4)],m,34,L,.013,sd+k,(k*.12,-.06,-1),.05,.03)
    op=1.0 if at else 0; EL=6 if at else 2.6
    # 1 the Treasurer: thin, stovepipe hat, turned clean away with a hand up as a blinker
    def f1(hc):
        s=1.3; h_=head(hc,D.skin,s,.75,1.7,1.5,1.3,op*.9,1.1,lid=.35,eye=GH,lit=EL); eyes_(hc,s); aged(h_,hc,1); whiskers(hc,s,D.fur,1,.36)
        with grp(rotM(hc+V((0,.03,.13)),-7,5,0)):
            lathe(None,[(.0,.31),(-.012,.3),(.0,.17),(.12,.158),(.3,.165),(.46,.185),(.475,.17),(.48,.02)],hat,90,70,.018,lambda X,z:.012*fbm(np.stack([np.sin(X*6.28)*2,np.cos(X*6.28)*2,z*5],-1),3,3)+.02*np.sin(X*6.28*2)*(z<.02)); wrap((0,0,.05),(0,0,1),.17,.018,D.wax,2)
            [ell((sn(b)*.17,-cs(b)*.17,z),.03*R_.uniform(.6,1.2),D.barn,seg=8) for b,z in ((.4,.12),(.7,.16),(.55,.2),(.2,.15),(1.0,.12),(-.8,.36),(-.6,.4))]
        [kelp(hc+V((x,-.12,.14)),R_.uniform(.2,.4),D.kelp,.022,int(x*50)+9) for x in (-.24,.2,.27)]
    def s1(G,sh):
        facings(D.fur,.85,1); office(.85,.022,.7)
        if not at: # money bag hugged to the chest
            c=V((-.1,-.52,1.55)); q=fuse([ell(c,(.17,.15,.17)),ell(c+V((0,0,.17)),(.07,.07,.07))],None,.018,4); disp(q,.04,.1); paint(q,D.lea); wrap(c+V((0,0,.16)),(0,0,1),.065,.012,D.rope,3); [sweep([c+V((b*.03,-.03,.2)),c+V((b*.08,-.04,.3))],[.05,.03],D.lea,k=9,n=8,lump=.3) for b in (-1,0,1)]
    if at: a1=[(-1,(-.72,-.12,2.25),(-.72,-.42,2.72),(-.2,-.3,1),(0,-1,.1),.25,None),(1,(.62,-.35,1.95),(.5,-.75,2.2),(.1,-.6,.9),(0,-1,-.3),.3,None)]
    else: a1=[(-1,(-.6,-.18,1.62),(-.22,-.6,1.68),(1,-.1,-.1),(0,1,.2),.55,None),(1,(.6,-.22,1.95),(.36,-.42,2.42),(-.12,-.15,1),(-.6,1,0),.12,None)]
    # 2 the fat Alderman in a wig of white coral, both hands over his eyes
    def f2(hc):
        s=1.35; h_=head(hc,D.skin2,s,1.45,1.2,1.5,1.4,op*1.1,.7,lid=.35,eye=GH,lit=EL); q=fuse([ell(hc+V((k*.1,-.06,-.15)),(.075,.075,.075)) for k in (-1,1)]+[ell(hc+V((0,-.03,-.23)),(.15,.13,.075))],None,.016,4); paint(q,D.skin2)
        aged(h_,hc,2,14)
        if at: eyes_(hc,s)
        cap=fuse([ell(hc+V((0,.05,.14)),(.2,.2,.17)),ell(hc+V((0,.11,-.02)),(.21,.16,.2))],None,.018,3); cut(cap,ell(hc+V((0,-.17,-.05)),(.15,.19,.17))); disp(cap,.05,.07); paint(cap,D.coral)
        for k in (-1,1):
            for r in range(6): o=hc+V((k*(.2+.014*r),-.06+.01*r,.13-.088*r)); torus(o,.036,.026,D.coral,(k*.35,-1,.05),k=9,n=18); sweep([o,o+V((k*.01,.18,0))],[.054,.06],D.coral,k=12,n=12,lump=.25,seed=r)
        for j in range(5): b=-.9+j*.45; torus(hc+V((sn(b)*.15,-.11*cs(b)-.02,.2)),.032,.022,D.coral,(sn(b)*.6,-1,.5),k=8,n=16)
        def br(p,d,l,r,dep,sd):
            rr=random.Random(sd); d=U(d); e=p+d*l; sweep([p,p.lerp(e,.5)+V((rr.uniform(-.1,.1)*l,0,0)),e],[r,r*.85,r*.7],D.coral,k=8,n=10,lump=.2,seed=sd)
            if dep<=0: ell(e,(r*.8,)*3,D.coral,seg=10); return
            for q in range(2): br(e,(d+V((rr.uniform(-.75,.75),rr.uniform(-.4,.4),rr.uniform(0,.35)))).normalized(),l*rr.uniform(.62,.85),r*.7,dep-1,sd*3+q+1)
        for j,(x,dx,l) in enumerate(((-.12,-.8,.13),(.12,.8,.13),(0,.05,.17))): br(hc+V((x,.05,.27)),V((dx,.05,1)),l,.032,3,j+3)
    def s2(G,sh): facings(D.fur,1.22,7,gowns[1]); office(1.22,.028,.9)
    if at: a2=[(-1,(-.85,-.3,1.85),(-.62,-.72,1.62),(.1,-.9,-.35),(0,-.3,-1),.9,(1,0,0)),(1,(.85,-.3,2.0),(.7,-.66,2.35),(-.1,-.3,1),(0,-1,0),.9,(1,0,.2))]
    else: a2=[(-1,(-.62,-.45,1.86),(-.24,-.42,2.28),(.42,-.05,1),(.0,1,0),.12,None),(1,(.62,-.45,1.86),(.24,-.42,2.28),(-.42,-.05,1),(.0,1,0),.12,None)]
    # 3 the Mayor: coins on his eyes, the great gavel
    coin=M('coin','#f0bc58','#8a5c22','#3f8a78',.15,.3,.55,9,.3,edge=.9,edgec='#fff0c0',emit='#c87a20',es=.3)
    def f3(hc):
        s=1.62; h_=head(hc,D.skin,s,1.25,1.8,1.6,1.0,op*1.25,1.0,lid=1.0,eye='#222a33',lit=0,eyecol='#6a7a72'); q=fuse([ell(hc+V((k*.115,-.06,-.18)),(.07,.08,.1)) for k in (-1,1)],None,.016,4); paint(q,D.skin)
        for k in (-1,1):
            c=hc+V((k*.079,-.178,.004)); n=V((k*.34,-1,.1)); disc(c+U(n)*.01,n,.06,.012,glow('#e8942a',4.5) if at else coin); torus(c+U(n)*.022,.054,.007,D.gold,n,k=8,n=30); torus(c+U(n)*.024,.028,.008,D.gold,n,k=6,n=18); sweep([c+V((0,.0,-.05)),c+V((k*.012,.0,-.12)),c+V((k*.02,.03,-.2))],[.012,.016,.004],D.kelp if not at else glow('#e8942a',2),k=7); GL.append((c+V((0,-.04,0)),.3 if at else .16,'#ffb040',.85 if at else .45)); 
            pass
        aged(h_,hc,3,26); whiskers(hc,s,D.fur,5,.3); hair([(hc+V((x,-.2,-.105)),V((x*4,-1,0))) for x in (-.05,-.025,.025,.05)],D.fur,26,.2,.011,8,(0,-.1,-1),.06,.02); [kelp(hc+V((x,-.2+abs(x)*.2,.22)),R_.uniform(.25,.5),D.kelp,.03,int(x*50)+30) for x in (-.42,-.34,.38,.46)]
        HT=pivot(hc+V((0,.05,.15)),-13,0,0)
        with grp(HT): tricorne(hc+V((0,.03,.2)),hat,1.5,0,D.gold)
        hc=hc+V((.02,-.0,.1)); torus(hc+V((.17,-.19,.27)),.05,.016,D.wax,(.5,-1,.1),k=8,n=20); ell(hc+V((.17,-.2,.27)),.03,D.gold,seg=12)
        [ell(hc+V((x,-.2+.1*abs(x),z)),.034*R_.uniform(.6,1.2),D.barn,seg=8) for x,z in ((-.2,.2),(-.24,.25),(-.17,.24),(-.27,.2),(-.21,.3),(.05,.42))]
    def s3(G,sh):
        facings(D.fur,1.1,20,gowns[2]); office(1.1,.042,1.35); chain([(-.47,-.22,2.08),(-.36,-.46,1.72),(0,-.56,1.5),(.36,-.46,1.72),(.47,-.22,2.08)],.034,D.gold)
        g=sh[0]; ax=GAX; hh=g+ax*(.8 if at else .9); lo=g-ax*(.42 if at else .2); sweep([lo,g,hh],[.045,.036,.044],D.wood,k=14,n=30,lump=.06); ell(lo,(.06,.06,.06),D.gold,seg=14); wrap(g+ax*.2,ax,.046,.012,D.rope,5)
        f=V((1,.42,.0)) if not at else V((.55,.75,-.1)); f=(f-ax*f.dot(ax)).normalized(); f=ax.cross(f).normalized() if 0 else f
        P=[hh+f*t for t in (-.36,-.33,-.25,-.2,-.1,.1,.2,.25,.33,.36)]; sweep(P,[.17,.215,.205,.165,.19,.19,.165,.205,.215,.17],D.wood,k=26,n=70,lump=.07,seed=3)
        for t,r in ((-.2,.182),(.2,.182),(-.3,.222),(.3,.222)): torus(hh+f*t,r,.024,D.gold,f,k=8,n=40)
        torus(hh,.2,.02,D.iron,f,k=8,n=36); [ell(hh+f*s*.375,(.09,.09,.09),D.gold,seg=16) for s in (-1,1)]; [ell(hh+f*t+V((sn(b)*.19,-.12,cs(b)*.12)),.032*R_.uniform(.6,1.2),D.barn,seg=8) for t,b in ((.08,.5),(.12,1.),(-.06,.2),(.05,1.4))]
    if at: GAX=U((-.5,-.62,.62)); a3=[(-1,(-.66,-.05,2.5),(-.62,-.4,2.86),(-.1,-.5,.9),(0,-1,0),1,GAX),(1,(.8,-.3,1.5),(.5,-.6,1.02),(-.05,-.9,-.32),(0,-.3,-1),.28,None)]
    else: GAX=U((-.27,-.14,-.85)); a3=[(-1,(-.76,-.16,1.86),(-.54,-.6,2.02),(.25,-1,.0),(0,-1,0),1,GAX),(1,(.7,-.15,1.62),(.44,-.6,1.5),(-.3,-.9,-.1),(0,0,-1),.3,None)]
    # 4 the Clerk of the Rates: hair piled like a wreck, hides behind the open ledger
    def f4(hc):
        s=1.25; h_=head(hc,D.skin2,s,.78,1.1,1.6,1.2,op,1.2,lid=.45,eye=GH,lit=EL,look=(.5,0)); eyes_(hc,s)
        hm=M('hairg','#c9d0c4','#4f5c5a',None,0,.4,0,9,.4,wet=.6); q=fuse([ell(hc+V((0,.05,.1)),(.165,.17,.15)),ell(hc+V((0,.07,.3)),(.15,.15,.17)),ell(hc+V((.02,.08,.47)),(.1,.1,.1))],None,.016,3); cut(q,ell(hc+V((0,-.17,-.02)),(.13,.17,.14))); disp(q,.03,.06); paint(q,hm)
        aged(h_,hc,5,16)
        for j in range(7): z=.12+.066*j; r=.168-.011*j; rope([hc+V((sn(b)*r,.07-cs(b)*r,z+.02*sn(b*2+j))) for b in np.linspace(0,6.28,30)],.036-.002*j,hm,turns=11)
        hair([(hc+V((x,-.07,.12+.3*abs(x))),V((x*3,-1,.2))) for x in (-.14,-.1,.1,.14)],hm,16,.3,.007,6,(0,-.2,-1),.09,.05)
        for k in (-1,1): 
            for r in range(3): torus(hc+V((k*.165,-.03,-.0-.075*r)),.03,.021,hm,(k*.6,-1,0),k=8,n=16)
        for b in (-.8,-.35,.2,.75): d=V((sn(b),-.1,cs(b))); p=hc+V((0,.03,.36)); sweep([p,p+d*.2,p+d*.34],[.012,.016,.022],D.bone,k=7); ell(p+d*.36,.03,D.gold,seg=10)
    def s4(G,sh):
        facings(D.fur,.9,30); office(.9,.022,.75)
        if at: book(rotM((.02,-.47,1.72),-6,8,0,1.15),red,pg,D.gold,.3,.4,.1,4)
        if not at: openbook(rotM((0,-.62,2.13),-12,0,0,1.25),red,pg,D.gold,.3,.4,24)
        for j,s in enumerate(np.linspace(-1.1,1.1,9)): ell((sn(s)*.19,-.02-cs(s)*.19,2.28-.03*cs(s)),.026,D.lace,seg=10)
    if at: a4=[(-1,(-.55,-.28,1.66),(-.2,-.56,1.7),(1,-.15,.1),(0,1,.1),.5,None),(1,(.72,-.05,2.2),(.8,-.3,2.68),(.2,-.2,1),(0,-1,.1),.25,None)]
    else: a4=[(-1,(-.55,-.3,1.72),(-.36,-.6,1.98),(.0,-.25,1),(.35,.6,0),.5,None),(1,(.55,-.3,1.72),(.36,-.6,1.98),(.0,-.25,1),(-.35,.6,0),.5,None)]
    # 5 the Beadle: oldest, sunk under a bicorne, turned the other way, cane in hand
    def f5(hc):
        s=1.35; h_=head(hc,D.skin,s,1.0,1.9,1.4,1.7,op*.8,1.4,lid=.5,eye=GH,lit=EL,look=(.6,-.2)); eyes_(hc,s)
        aged(h_,hc,6,20)
        with grp(rotM(hc+V((0,.0,.1)),-4 if at else 7,0,0,1.3)):
            q=fuse([ell((0,.02,.03),(.15,.15,.11)),ell((0,.02,.0),(.16,.17,.05))],None,.014,3); paint(q,hat)
            for f_ in (-1,1): 
                def bc(A,B,f_=f_): x=(A-.5)*2; return np.stack([x*.36*(1-.12*B),f_*(.12*(1-x*x)**.5+.03)*(1-.5*B)+.02+.0*x,-.05-.06*x*x+B*(.27*(1-x*x)**.7+.035)],-1)
                sheet(bc,50,18,hat,False,None,.02); sweep([tuple(bc(np.array([u]),np.array([1.]))[0]) for u in np.linspace(0,1,30)],.013,D.gold,k=7,n=60)
            torus((.0,-.13,.1),.045,.014,D.gold,(0,-1,.2)); ell((0,-.13,.1),.03,D.wax,seg=12)
        hair([(hc+V((k*.1,-.1,-.1)),V((k*.4,-.6,0))) for k in (-1,0,1)]+[(hc+V((0,-.14,-.15)),V((0,-1,0)))],D.fur,46,.42,.014,3,(0,-.12,-1),.06,.03)
    def s5(G,sh):
        facings(D.fur,1.,40,gowns[4]); office(1.,.024,.8); ax=CAX; g=sh[1]; sweep([g-ax*(.75 if not at else .55),g,g+ax*.62],[.026,.03,.034],D.wood,k=12,n=24,lump=.06); q=g+ax*.66; ell(q,(.085,.085,.1),D.bell,seg=20); torus(q-ax*.09,.05,.016,D.gold,ax); sweep([q+ax*.08,q+ax*.16],[.03,.004],D.gold,k=8)
    if at: CAX=U((.35,-.1,.9)); a5=[(-1,(-.6,-.3,1.8),(-.35,-.72,1.62),(.1,-.9,-.3),(0,-.3,-1),.9,None),(1,(.72,-.05,2.2),(.78,-.42,2.55),(-.1,-.7,.6),(0,-1,0),1,CAX)]
    else: CAX=U((.05,-.02,1)); a5=[(-1,(-.55,-.3,1.7),(-.1,-.62,1.5),(.7,-.6,-.1),(0,0,-1),.35,None),(1,(.64,-.15,1.65),(.5,-.56,1.78),(-.1,-1,.1),(0,-1,0),1,CAX)]
    u=.34 if at else 0
    SP=[(0,1.12,-1.08,42,a1,dict(f=f1,rz=-38 if not at else -46,ry=5,rx=-4 if not at else -8),s1,.82,2 if not at else 8,u*.8),(1,1.14,-.6,16,a2,dict(f=f2,rz=0 if not at else -12,ry=0,rx=6 if not at else -6),s2,1.22,2 if not at else 10,u*.9),(2,1.42,.02,0,a3,dict(f=f3,rz=0 if not at else 4,ry=6 if not at else 9,rx=-5 if not at else 6),s3,1.08,0 if not at else 9,u*.9),(3,1.18,.58,-16,a4,dict(f=f4,rz=26 if not at else 30,ry=-7,rx=2),s4,.86,0 if not at else 8,u*1.05),(4,1.02,1.19,-40,a5,dict(f=f5,rz=52 if not at else 48,ry=-6,rx=8 if not at else -4),s5,1.,6 if not at else 10,u)]
    for i,k,a,rz,am,hd,st,w,ln,up_ in SP:
        p=AM(a,1.08 if i==2 else .98); h=(3.05,3.2,4.0,3.2,2.75)[i]; chairback(TX@rotM((p.x,p.y,(.05 if at else 0)),-(9+3*(i%2))*L_-3,((-1)**i)*(4*L_)+(i-2)*2,rz*.8),h,(.85,.98,1.12,.9,.95)[i],.3 if i==2 else .1,i+3)
        body(i,k,a,rz,gowns[i],am,hd,st,w,ln,up_)
    # ---- one body: shoulders grown together, one chain of office through all five
    C5=[]
    for i,k,a,rz,am,hd,st,w,ln,up_ in SP:
        p=AM(a,.66); Mx=TX@rotM((p.x,p.y,up_),0,0,rz,k)@pivot((0,0,1.0),ln,0,0); C5.append([Mx@V((s*.47*w,-.1,1.98)) for s in (-1,1)]+[Mx@V((s*.4*w,.1,1.8)) for s in (-1,1)])
    for i in range(4):
        A,B=C5[i][1],C5[i+1][0]; A2,B2=C5[i][3],C5[i+1][2]; m_=A2.lerp(B2,.5)+V((0,.05,-.12)); q=fuse([sweep([A2,m_,B2],[.2,.17,.2],None,k=14),sweep([A2+V((0,.02,-.4)),m_+V((0,.02,-.42)),B2+V((0,.02,-.4))],[.24,.22,.24],None,k=14)],None,.035,3); disp(q,.09,.16); paint(q,dark); barnacles(q,40,.05,D.barn,lambda p,n:n[1]<.3,i+3,3,-.1)
        for j in range(4): kelp(A.lerp(B,j/3)+V((0,-.12,-.05)),R_.uniform(.35,.7),D.kelp,.035,i*7+j)
        chain([A,A.lerp(B,.25)+V((0,-.2,-.24)),A.lerp(B,.5)+V((0,-.24,-.32)),A.lerp(B,.75)+V((0,-.2,-.24)),B],.036,D.gold)
    # ---- the motion is carried
    if at:
        rs=random.Random(12); PP=[]
        n_=0
        for i in range(400):
            t=rs.uniform(-1.75,1.75); rr=rs.uniform(.98,1.42); b=sn(t)*2.05*rr+.05; z=2.75+cs(t)*2.0*rr; y=rs.uniform(-.7,.5)
            if (b<-.35 and z>3.75 and b>-2.05) or abs(b)>2.75: continue   # the gavel's road
            if any((V((b,0,z))-V((q[0],0,q[1]))).length<.33 for q in PP): continue
            PP.append((b,z)); n=V((rs.uniform(-.8,.8),-1,rs.uniform(-.7,.9))); page((b,y,z),.29*rs.uniform(.8,1.2),.4*rs.uniform(.8,1.15),n,pg if i%4 else pg2,i,.9,(rs.uniform(-1,1),rs.uniform(-.4,.4),-rs.uniform(-.3,1)),.12); n_+=1
            if n_>24: break
        for i,q in enumerate(((-2.4,-.4,3.55),(-2.55,-.3,2.75),(-1.25,.2,5.05),(-1.0,-1.9,.95),(1.5,-1.7,.75),(.25,-1.9,.5),(-2.2,-1.2,1.2),(2.35,-.5,1.35))): page(q,.32,.44,(rs.uniform(-.7,.7),-1,rs.uniform(-.2,.9)),pg if i%4 else pg2,i+60,.9,(rs.uniform(-1,1),-.3,rs.uniform(-1,.2)),.12)
        for i in range(16): b=rs.uniform(-1.6,1.6); q=V((b,rs.uniform(-1.5,-.7),rs.uniform(1.6,2.3))); d=U((rs.uniform(-1,1),-.6,rs.uniform(-1,1))); disc(q,d,.05,.01,D.gold,0,18)
    def ex(root):
        for o in bpy.data.objects:
            if o.type=='LIGHT' and o.data.type=='AREA' and o.location.z<1.2: o.data.energy*=.42; o.location.x*=1.25
    shoot('b_council',pose,7.0,2.76,12,cx=.06,el=12,k=1.24,extra=ex)
if __name__=='__main__': build(sys.argv[1])
