from rl import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(21); C='#ffe066'
    coat=M('coat','#8d8a4e','#33381f','#3f6a5a',.35,.6,0,4,.5,streak=.4,streakc='#b9b08a',edge=.7,wet=.2); pt_=[M('p%d'%i,a,b,None,0,.7,0,7,.5,streak=.3,edge=.8) for i,(a,b) in enumerate((('#9a4a38','#3f1a16'),('#3f7a78','#143034'),('#c2a45c','#5c4622'),('#5a5f86','#20233a')))]; dress=M('dress','#a9b3a4','#4a5a56','#6b7a55',.3,.6,0,5,.45,streak=.35,wet=.3); skin=M('skin','#c0c7b4','#74857f','#7d6a72',.25,.42,0,8,.4,wet=.5,sss=.15); nail=M('nail','#6b6a58','#2d2d26',None,0,.3,0,9,.2); hairm=M('hair','#5a4a3a','#1d1713',None,0,.3,0,9,.4,wet=.8,edge=.8,edgec='#cbb89a'); bone=M('bone','#f2e4c2','#a88f66','#7f8a63',.2,.4,0,7,.5,st=(1,1,.35),edge=.3,wet=.2); rp=M('rope','#c2a368','#5d4a2e',None,0,.85,0,20,.6); netm=M('net','#c9b27a','#6a5836',None,0,.85,0,14,.4); lea=M('lea','#5a3c28','#21150e',None,0,.45,0,8,.5,wet=.35,edge=.8); red=M('red','#d8503f','#7a201c',None,0,.6,0,12,.4); brass=M('brass','#c79a4a','#5a3b18','#3f8a78',.4,.35,.75,9,.5,edge=.9,edgec='#ffe9b0'); cork=M('cork','#c9674a','#6b2f22',None,0,.5,0,9,.4); thread=M('thr','#d8c89a','#8a7448',None,0,.8,0,16,.3)
    wd=(0,.1,.05) if at else (0,0,0); lean=8 if at else 3
    SM=[pivot((s*.12,0,1.0),7 if at else 4,s*lean,0) for s in (-1,1)]
    # four thin legs in odd stockings
    for s in (-1,1):
        for j,(dx,dy) in enumerate(((.13,-.14),(.3,.02))):
            x=s*(dx+.05*at*(j+.5)); y=dy-.02; sweep([(s*(dx-.04),0,.95),(x,y+.01,.52),(x,y+.02,.12)],[.075,.05,.04],pt_[(j*2+(s>0))%4] if j==0 else dress,lump=.1); q=fuse([sweep([(x,y+.02,.3),(x,y+.02,.16),(x,y+.01,.06)],[.062,.055,.06]),ell((x+s*.03,y-.07,.045),(.055,.125,.045),rot=(0,0,s*.35))],lea,.013,3); disp(q,.02,.06); [wrap((x,y+.02,.2+.05*k),(0,0,1),.06,.006,rp,1) for k in (0,1)]
    robe([(1.5,.32,.2,0,0),(1.2,.34,.24,0,0),(.8,.42,.32,0,0),(.38,.52,.4,0,0)],dress,13,.05,3,.25,0,11,nu=420,nv=130,wind=wd)
    # the one coat: wide, buttoned round both of them
    c0=robe([(2.0,.3,.15,0,.02),(1.9,.47,.24,0,.02),(1.6,.5,.29,0,.02),(1.25,.54,.33,0,.02),(.85,.68,.43,0,.04),(.42,.86,.56,0,.08)],coat,11,.07,17,.1,.0,10,wind=wd,gap=(.03,.2),nu=560,nv=190)
    # patches stitched on the coat
    from mathutils.bvhtree import BVHTree
    bv=BVHTree.FromPolygons([v.co for v in c0.data.vertices],[tuple(f.vertices) for f in c0.data.polygons])
    def on(x,z,off=.018): h=bv.ray_cast(V((x,-2,z)),V((0,1,0))); return (h[0]+V((0,-off,0)),h[1]) if h[0] and h[0].y<.1 else (None,None)
    for i,(x,z,w,h,m) in enumerate(((-.36,1.42,.13,.15,0),(.3,1.12,.15,.13,1),(-.44,.9,.16,.17,2),(.46,.78,.15,.18,3),(.36,1.62,.1,.1,2),(-.3,1.16,.09,.1,3),(-.62,.68,.13,.13,1),(.62,1.0,.12,.12,0),(.22,.84,.1,.12,2))):
        n=9; G=[]; ok=True; tl=R_.uniform(-.25,.25)
        for a in range(n):
            for b in range(n):
                dx,dz=(a/(n-1)-.5)*w,(b/(n-1)-.5)*h; p,_=on(x+dx*math.cos(tl)-dz*math.sin(tl),z+dx*math.sin(tl)+dz*math.cos(tl)); ok=ok and p is not None; G.append(p)
        if not ok: continue
        o=mesh([tuple(p) for p in G],[(a*n+b,a*n+b+1,(a+1)*n+b+1,(a+1)*n+b) for a in range(n-1) for b in range(n-1)],pt_[m]); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.014; so.offset=0
        edge=[G[b] for b in range(n)]+[G[a*n+n-1] for a in range(n)]+[G[(n-1)*n+b] for b in range(n-1,-1,-1)]+[G[a*n] for a in range(n-1,-1,-1)]; cp=V((sum(p.x for p in G)/n/n,0,sum(p.z for p in G)/n/n))
        for p in edge[::2]: d=V((p.x-cp.x,0,p.z-cp.z)).normalized(); sweep([p-d*.012+V((0,-.01,0)),p+V((0,-.016,0)),p+d*.018+V((0,-.004,0))],.0045,thread,k=5,n=5)
    for i in range(5): p,_=on(.04,1.82-.14*i,.02); (p is not None) and (ell(p,(.028,.014,.028),bone if i%2 else brass,seg=12),sweep([p+V((-.05,.0,0)),p+V((0,-.012,.004)),p+V((.03,-.01,0))],.007,rp,k=6))
    # shawl of net with cork floats over both pairs of shoulders
    def nf(A,B): a=A*2*np.pi; r=np.interp(B,[0,.3,1],[.36,.53,.6]); z=np.interp(B,[0,.3,1],[2.0,1.86,1.52])-.1*np.abs(np.cos(a*2))*B; return np.stack([np.sin(a)*r,.02-np.cos(a)*r*.62,z],-1)
    net(nf,44,11,netm,.0065,True,lambda A,B:(vn(np.stack([A*9,B*4,B*0],-1),4)<.5))
    for i in range(9): a=-1.7+i*.42; ell((math.sin(a)*.6,.02-math.cos(a)*.385,1.5-.1*abs(math.cos(a*2))),(.034,.034,.042),cork,seg=12)
    heads=[]
    for si,s in enumerate((-1,1)):
        with grp(SM[si]):
            sweep([(s*.17,.02,1.86),(s*.19,-.02,2.14)],[.075,.052],skin); robe([(2.08,.06,.06,s*.18,-.01),(2.02,.1,.1,s*.175,0),(1.95,.16,.14,s*.17,.01)],dress,9,.02,5+si,.2,0,12,nu=200,nv=30)
            hc=V((s*.2,-.05,2.25)); HM=pivot(hc,3 if not at else -4,-s*3,s*(27 if not at else 22)); heads.append(SM[si]@HM@hc)
            with grp(HM):
                head(hc,skin,.95,.78,1.25,1.2,.9,.8 if at else 0,.55,lid=.12 if at else .42,eye=C,lit=6 if at else 3,eyecol='#e9ecd8')
                for k in (-1,1): GL.append((hc+V((k*.04,-.13,.006)),.12 if at else .08,C,.6))
                cap=fuse([ell(hc+V((0,.03,.045)),(.119,.135,.118)),ell(hc+V((0,.08,-.02)),(.1,.09,.11))],None,.012,2); cut(cap,ell(hc+V((0,-.14,-.02)),(.092,.13,.115))); disp(cap,.02,.05); paint(cap,hairm)
                for i in range(26): a=-1.45+i*2.9/25; b=hc+V((math.sin(a)*.1,-.085*math.cos(a)+.0,.115-.02*math.cos(a))); sweep([b,hc+V((math.sin(a)*.128,.02,.11)),hc+V((math.sin(a)*.09,.13,.02))],[.008,.012,.008],hairm,k=6,n=16)
                hair([(hc+V((k*.1,-.05,.03)),V((k,-.4,0))) for k in (-1,1)],hairm,12,.32,.007,7+si,(0,0,-1),.03,.02)
                sweep([hc+V((math.sin(a)*.125,.01-math.cos(a)*.13,.085+.02*math.cos(a))) for a in np.linspace(-1.4,1.4,14)],.011,red if si else pt_[1],k=8)
    # the shared plait: arches between the crowns, then down
    a_,b_=[h+V((-s*.05,.1,.05)) for h,s in zip(heads,(-1,1))]; top=(a_+b_)/2+V((0,.02,.2 if not at else .3))
    def plait(P,r,n): 
        C_=cr([tuple(p) for p in P],n); T_,N_,B_=frames(C_); L=np.linalg.norm(np.diff(C_,axis=0),axis=1).sum(); w=np.linspace(0,L/(r*4.6)*2*np.pi,n)
        for k in range(3): f=w+k*2.094; sweep(C_+r*.95*(np.sin(f)[:,None]*N_+.55*np.sin(2*f)[:,None]*B_),[r*.62]*n,hairm,n=n,k=8,flat=(1,1),lump=.12)
    plait([a_,a_.lerp(top,.55)+V((-.03,0,.03)),top+V((-.02,0,.0)),top.lerp(b_,.45)+V((.03,0,.03)),b_],.042,130); 
    q=top+V((0,-.0,-.02)); P=[q,q+V((.0,-.1,-.02)),q+V((.0,-.17,-.16)),(q+V((.0,-.17,-.4))),V((.0,-.36,1.62)),V((.0,-.42,1.3)) if not at else V((.12,-.52,1.36))]; plait(P,.045,150); e=V(P[-1]); wrap(e,(0,0,1),.05,.01,red,4); hair([(e,V((0,-.2,-1)))],hairm,18,.2,.008,3,(.2*at,-.05,-1),.03,.02); torus(q+V((0,-.08,.0)),.06,.014,red,(0,1,.4))
    # four arms, four needles
    tips=[]
    A=[] 
    for si,s in enumerate((-1,1)):
        sh1=SM[si]@V((s*.36,-.08,1.86)); sh2=SM[si]@V((s*.42,.08,1.8))
        if at: A+=[(s,sh1,V((s*.6,-.5,1.78)),V((s*.5,-.88,1.92)),V((s*.05,-.6,.8)),V((s*.28,-.45,.8))),(s,sh2,V((s*.8,-.02,1.84)),V((s*.9,-.24,2.2)),V((s*.15,-.3,.9)),V((s*.3,-.2,.9)))]
        else: A+=[(s,sh1,V((s*.56,-.32,1.46)),V((s*.27,-.62,1.44)),V((-s*.7,-.6,.15)),V((-s*.4,-.12,.9))),(s,sh2,V((s*.82,.0,1.5)),V((s*.86,-.36,1.72)),V((s*.0,-.75,.6)),V((s*.3,-.12,.95)))]
    for i,(s,sh,e,w,d,ax) in enumerate(A):
        arm(sh,e,w,.088 if i%2 else .082,coat if i%2 else dress,skin,6,i+3,.03,.25,.08,upto=.6); wrap(e.lerp(w,.72),w-e,.042,.007,red if i%2 else rp,3,seed=i); ax=U(ax); g=grip(w,d,ax,skin,1.02,nail,.92,1.12,1 if s>0 else -1)
        L=.5; t0=g-ax*.13; t1=g+ax*L; u=(V((0,-1,0))-ax*(-ax.y)).normalized(); v=ax.cross(u); 
        # netting needle: flat bone shuttle with an open eye, a tongue and wound twine
        def nd(A_,B,t0=t0,ax=ax,u=u,v=v): a=A_*2*np.pi; LL=.66; w_=np.interp(B,[0,.05,.12,.7,.86,1],[.02,.036,.034,.04,.03,.003]); return np.array(t0)+(B*LL)[...,None]*np.array(ax)+(np.sin(a)*w_)[...,None]*np.array(v)+(np.cos(a)*w_*.34)[...,None]*np.array(u)
        sheet(nd,40,60,bone,True,lambda A_,B:~((np.abs(B-.7)<.11)&(np.abs(np.sin(A_*6.283))<.55)),.006); sweep([t0+ax*.4,t0+ax*.45,t0+ax*.51],[.007,.006,.004],bone,k=6)
        sweep([g+ax*(.09+.0042*k)+(v*math.cos(k*.9)*.046+u*math.sin(k*.9)*.024) for k in range(44)],.0055,(thread,cork,pt_[1],thread)[i],k=5,n=200)
        t1=t0+ax*.66; tips.append(t1); ell(t1,(.017,.017,.017),glow('#ffe890',9),seg=10); GL.append((t1,.3 if at else .2,C,.95)); pt(t1+V((0,-.1,0)),2.6 if at else 1.2,C,.04)
        for k in range(8 if at else 5): # spark spurs
            a=R_.random()*6.28; l=R_.uniform(.06,.15)*(1.5 if at else 1); dd=(v*math.cos(a)+ax*math.sin(a)+u*R_.uniform(-.3,.3)).normalized(); m1=t1+dd*l*.45+v*R_.uniform(-.025,.025); sweep([t1,m1,m1+dd*l*.2+ax*R_.uniform(-.03,.03),t1+dd*l],[.006,.005,.004,.001],glow('#ffb81a',4.5),k=5,n=12)
    def bolt(a,b,sd,r=.0085,amp=.09,n=13):
        rr=random.Random(sd); a,b=V(a),V(b); P=[a.lerp(b,k/n)+(V([rr.gauss(0,1) for _ in range(3)])*amp*math.sin(math.pi*k/n)**.5*.55 if 0<k<n else V((0,0,0)))+V((0,0,.12*math.sin(math.pi*k/n))) for k in range(n+1)]
        for p,q in zip(P,P[1:]): sweep([p,q],[r,r],glow('#ffc21a',4.5),k=6,n=2)
        for k in (n//3,2*n//3): p=P[k]; e=p+V((rr.uniform(-.14,.14),-.02,rr.uniform(-.2,.12))); m=p.lerp(e,.5)+V((rr.uniform(-.03,.03),0,.03)); sweep([p,m,e],[r*.7,r*.5,.001],glow('#ffb81a',4),k=5,n=6)
        for k in range(0,n+1,3): GL.append((P[k],.17,C,.5))
    if at: bolt(tips[1],tips[0],1); bolt(tips[0],tips[2],2,.011,.08); bolt(tips[2],tips[3],3); pt((0,-1.1,2.3),6,C,.1)
    else:
        bolt(tips[0],tips[2],4,.004,.02,6)
        # the work between them: twine from needle to needle and a corner of net
        sweep([tips[1]-V((0,0,.1)),(-.62,-.6,1.74),A[0][3]+V((0,-.1,.02))],.006,thread,k=5,n=40); sweep([tips[3]-V((0,0,.1)),(.62,-.6,1.74),A[2][3]+V((0,-.1,.02))],.006,thread,k=5,n=40)
    # work basket net trailing from the hem
    if 0: net(lambda A_,B:np.stack([(A_-.5)*(.5+.25*B)*1.0+.0,-.46-.08*np.sin(A_*7)*B-.1*B,1.34-.9*B+.06*np.sin(A_*9)*B+(.28*(2*A_-1)**2)*(1-B)],-1),16,20,netm,.006,False,lambda A_,B:(vn(np.stack([A_*7,B*8,B*0],-1),6)<.45))
    finish('r_twins',pose,3.17,1.48,10,cx=0,size=600,k=1.0)
if sys.argv[1]=='post': post('r_twins',600)
else: build(sys.argv[1])
