from rl import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(31); C='#ff7a2a'
    red=M('red','#a5302c','#3a0d12','#4a3a30',.4,.55,0,4,.5,streak=.45,streakc='#b9a088',edge=.7,wet=.3); dark=M('dark','#4a2a2e','#170c10','#3a4a40',.35,.6,0,5,.5,streak=.3,wet=.2); fur=M('fur','#d9cfb4','#7f7a68','#6b7a5a',.3,.75,0,9,.6,streak=.3,streakc='#6b5a48'); coral=M('coral','#f4efe2','#b3a894','#d98a78',.22,.5,0,8,.5,edge=.6,sss=.1); skin=M('skin','#b9a892','#6d6258','#8a4a42',.35,.42,0,7,.5,wet=.5,sss=.15); nail=M('nail','#5a4c40','#2a221c',None,0,.3,0,9,.2); lace=M('lace','#e9e2cc','#9a947f','#6b7a5a',.3,.7,0,9,.4,streak=.3); brass=M('brass','#d9a64c','#5f3f1a','#3f8a78',.35,.3,.8,9,.4,edge=.9,edgec='#ffe9b0'); iron=M('iron','#66727a','#20272b','#9a4a26',.5,.38,.8,7,.6,edge=1,edgec='#e6f0f0'); wood=M('wood','#8a5f3c','#38231a','#4b5a34',.25,.5,0,5,.6,st=(3,3,.5),edge=.7,wet=.2); lea=M('lea','#4a3024','#1a100c',None,0,.4,0,8,.5,wet=.4,edge=.8); rp=M('rope','#c2a368','#5d4a2e',None,0,.85,0,20,.6); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); pg=pageM('pg','#d9b878','#7a5226',dens=20); wax=M('wax','#d83a2c','#7a1512',None,0,.25,0,9,.2,wet=.8); klp=M('kelp','#5d7a3a','#22331f',None,0,.35,0,7,.3,wet=.6)
    UP=pivot((0,0,1.0),10,9,-10) if at else pivot((0,0,1.0),-2,0,0); X=lambda p:UP@V(p); wd=(-.12,.12,.05) if at else (0,0,0)
    for s in (-1,1): # buckled shoes, stockings
        x=s*(.2+.1*at); y=(-.2 if s<0 else .14)*at-.1; sweep([(s*.18,0,.95),(x,y+.04,.5),(x,y+.05,.12)],[.14,.105,.06],lace,lump=.08); q=fuse([ell((x+s*.02,y-.05,.06),(.082,.17,.062)),ell((x,y+.05,.1),(.07,.08,.08))],None,.014,3); disp(q,.015,.06); paint(q,lea); box((x+s*.02,y-.13,.12),(.1,.05,.075),brass,(-.5,0,0),.012,.004)
    robe([(1.3,.42,.36,0,0),(1.0,.5,.42,0,0),(.6,.54,.46,0,.01),(.24,.6,.5,0,.03)],dark,12,.06,4,.16,0,10,nu=420,nv=130,wind=wd)
    with grp(UP):
        q=fuse([ell((0,.0,1.35),(.47,.42,.42)),ell((0,.04,1.75),(.42,.32,.3)),ell((0,.06,1.98),(.27,.22,.15))],None,.035,3); paint(q,dark)
        # belly: buttoned waistcoat strained to its limit
        robe([(1.86,.36,.3,0,0),(1.6,.46,.41,0,-.02),(1.3,.5,.46,0,-.01),(1.02,.44,.4,0,0)],dark,5,.02,6,0,0,nu=300,nv=90)
        for i in range(6): z=1.72-.115*i; ell((.0,-.42-.05*math.sin((i+.5)/6*3.14)-.005,z),(.024,.018,.024),brass,seg=12)
        chain([(-.3,-.4,1.34),(-.16,-.49,1.24),(0,-.49,1.28)],.016,brass)
    r1=robe([(2.0,.24,.2,0,.03),(1.92,.46,.33,0,.03),(1.6,.62,.46,0,.03),(1.15,.68,.52,0,.04),(.6,.78,.6,0,.07),(.17,.9,.68,0,.12)] if not at else [tuple([*X((cx,cy,z))][2:])+(rx,ry)+(X((cx,cy,z)).x,X((cx,cy,z)).y) for z,rx,ry,cx,cy in ((2.0,.24,.2,0,.03),(1.92,.46,.33,0,.03),(1.6,.62,.46,0,.03),(1.15,.68,.52,0,.04),(.6,.78,.6,-.04,.02),(.2,.92,.7,-.1,.0))],red,12,.085,9,.18,.0,10,wind=wd,gap=(.22,.62),nu=560,nv=200)
    with grp(UP):
        # fur-edged facings and tippet
        def fb(P,r,n=300,sd=0): # clumped wet fur roll
            C_=cr([tuple(p) for p in P],60); sweep(C_,r*.75,fur,n=80,k=10); T_,N_,B_=frames(C_); rs=random.Random(sd); vs=[];fs=[]
            for i in range(n): k=rs.randrange(60); a=rs.random()*6.28; d=N_[k]*math.cos(a)+B_[k]*math.sin(a); p=C_[k]+d*r*.6; e=C_[k]+d*r*1.35+T_[k]*rs.uniform(-.6,.6)*r+np.array([0,0,-r*.55]); sd_=np.cross(d,T_[k]+.3*d)*r*.2; b=len(vs); vs+=[p-sd_,p+sd_,(p+e)/2+sd_*.8+d*r*.1,(p+e)/2-sd_*.8+d*r*.1,e]; fs+=[(b,b+1,b+2,b+3),(b+3,b+2,b+4)]
            mesh(vs,fs,fur)
        for s in (-1,1): fb([(s*.13,-.22,2.02),(s*.2,-.4,1.8),(s*.22,-.5,1.5),(s*.24,-.52,1.15)],.05,420,s+2)
        cp=robe([(2.06,.2,.18,0,.02),(1.98,.44,.32,0,.03),(1.78,.6,.44,0,.03),(1.62,.64,.47,0,.03)],red,8,.04,13,.0,0,10,nu=360,nv=80,gap=(.22,.4)); fb([(math.sin(a)*.655,.03-math.cos(a)*.49,1.6+.015*math.sin(a*5)) for a in np.linspace(.42,2*np.pi-.42,16)],.055,700,5)
        # bands and jabot
        robe([(2.09,.15,.14,0,-.01),(2.03,.19,.17,0,-.015),(1.99,.23,.2,0,-.02)],lace,12,.014,4,.05,0,nu=220,nv=24)
        for s in (-1,1): page((s*.05,-.225,2.0),.095,.34,(s*.15,-1,.25),lace,s+5,.12,(s*.05,-.28,-1),.08)
        # chain of office
        chain([(-.42,-.27,1.95),(-.3,-.52,1.68),(0,-.6,1.5),(.3,-.52,1.68),(.42,-.27,1.95)],.032,brass); torus((0,-.61,1.38),.085,.018,brass,(0,1,0),k=8,n=28); ell((0,-.605,1.38),(.075,.02,.075),wax,seg=18)
        for s in (-1,1): sweep([(0,-.63,1.43),(s*.035,-.632,1.36)],.007,brass,k=6,n=4)
        # head: jowls, spectacles like stove doors, white coral wig
        hc=V((0,-.1,2.28)); HM=pivot(hc,6 if at else 3,3,8)
        with grp(HM):
            head(hc,skin,1.12,1.45,1.25,1.5,1.5,1.0 if at else 0,.8,lid=.35,eye=C,lit=2,mouthdark=glow('#ff6a1a',3) if at else None); q=fuse([ell(hc+V((s*.085,-.06,-.13)),(.06,.065,.06)) for s in (-1,1)]+[ell(hc+V((0,-.03,-.2)),(.12,.11,.06))],None,.014,4); paint(q,skin)
            for s in (-1,1):
                c=hc+V((s*.056,-.168,.004)); n=V((s*.16,-1,.02)); torus(c,.05,.0115,brass,n,k=9,n=30); sweep([c-U(n)*-.0,c+U(n)*.008],[.045,.036],glow('#ff7a1e',9 if at else 5),k=22,n=4); GL.append((c+V((0,-.03,0)),.26 if at else .19,C,.95)); sweep([c+V((s*.05,0,.01)),c+V((s*.085,.08,.015)),c+V((s*.09,.17,.01))],.007,brass,k=6)
                pt(c+V((0,-.12,-.02)),.9,C,.02)
            sweep([hc+V((-.012,-.175,.012)),hc+V((0,-.185,.022)),hc+V((.012,-.175,.012))],.007,brass,k=7)
            cap=fuse([ell(hc+V((0,.05,.1)),(.165,.17,.13)),ell(hc+V((0,.1,-.02)),(.17,.13,.17))],None,.016,3); cut(cap,ell(hc+V((0,-.14,-.03)),(.125,.16,.14))); disp(cap,.05,.06); paint(cap,coral)
            # curls: rows of coral rolls, then branching coral breaking out of the crown
            for s in (-1,1):
                for r in range(7):
                    z=.12-.075*r; o=hc+V((s*(.165+.012*r),-.05+.01*r,z)); torus(o,.03,.021,coral,(s*.35,-1,.05),k=9,n=18); sweep([o+V((0,.0,0)),o+V((s*.01,.16,.0))],[.045,.05],coral,k=12,n=12,lump=.25,seed=r)
                    if r>2: o2=o+V((s*.07,.03,-.03)); torus(o2,.027,.019,coral,(s*.5,-1,.05),k=8,n=16); sweep([o2,o2+V((s*.01,.14,0))],[.04,.045],coral,k=12,n=10,lump=.25,seed=r+20)
            for j in range(5): a=-.9+j*.45; o=hc+V((math.sin(a)*.12,-.09*math.cos(a)-.02,.155)); torus(o,.026,.018,coral,(math.sin(a)*.6,-1,.5),k=8,n=16)
            def br(p,d,l,r,dep,sd):
                rr=random.Random(sd); d=U(d); e=p+d*l; m=p.lerp(e,.5)+V((rr.uniform(-.1,.1)*l,rr.uniform(-.1,.1)*l,0)); sweep([p,m,e],[r,r*.85,r*.7],coral,k=8,n=10,lump=.2,seed=sd)
                if dep<=0: ell(e,(r*.8,)*3,coral,seg=10); return
                for k in range(2 if dep<3 else 3): nd=(d+V((rr.uniform(-.75,.75),rr.uniform(-.4,.4),rr.uniform(0,.35)))).normalized(); br(e,nd,l*rr.uniform(.62,.85),r*.7,dep-1,sd*3+k+1)
            for i,(x,y,dx,l) in enumerate(((-.1,.03,-.75,.12),(.1,.04,.8,.13),(0,.06,.05,.15),(-.05,.1,-.35,.12),(.06,.1,.4,.12))): br(hc+V((x,y,.2)),V((dx,.05,1)),l,.026,3,i+3)
            barnacles(cap,12,.022,barn,None,2,5,-.2)
    # arms
    sL,sR=X((-.46,.02,1.83)),X((.46,.02,1.83))
    if at: eL,wL,dL=V((-.84,-.3,1.72)),V((-.88,-.72,1.95)),V((-.1,-.7,.75)); eR,wR,dR=V((.86,-.06,2.12)),V((.7,-.42,2.42)),V((-.4,-.7,.5)); ax=V((.62,.1,.52)).normalized(); 
    else: eL,wL,dL=V((-.8,-.06,1.42)),V((-.72,-.5,1.58)),V((-.02,-.9,.5)); eR,wR,dR=V((.86,.0,1.42)),V((.62,-.44,1.6)),V((-.35,-.9,.3)); ax=V((.42,.32,1)).normalized()
    for s,sh,e,w in ((-1,sL,eL,wL),(1,sR,eR,wR)):
        sweep([sh,e,w],[.13,.1,.06],dark); sleeve([sh+V((-s*.04,0,.03)),sh.lerp(e,.5),e,e.lerp(w,.4),e.lerp(w,.72)],[.17,.18,.19,.21,.24],red,8,.05,.26,5+s,.12,nu=260,nv=110,wind=wd); sleeve([e.lerp(w,.55),e.lerp(w,.78),e.lerp(w,.97)],[.075,.1,.135],lace,10,.025,.08,9+s,.2,nu=180,nv=40)
    # gavel: an anchor on a long haft
    g=grip(wR,dR,ax,skin,1.32,nail,1.18,1.15,1)

    hd=g+ax*(.82 if at else .95); lo=g-ax*(.6 if at else .5)
    sweep([lo,g,hd],[.035,.034,.04],wood,k=14,n=30,lump=.06); sweep([lo-ax*.05,lo+ax*.03],[.05,.045],iron,k=14,n=6); [wrap(g+ax*t,ax,.043,.011,rp,5) for t in (.28,)]
    f=V((-.8,-.5,.6)) if at else V((-.9,-.42,.3)); f=(f-ax*f.dot(ax)); f=f.normalized(); sweep([hd-ax*.14,hd+ax*.2],[.062,.055],iron,k=14,n=10,lump=.08); torus(hd+ax*.27,.075,.022,iron,f.cross(ax),k=8,n=22)
    for s in (-1,1):
        P=[hd+ax*.13,hd+ax*.12+f*s*.16,hd+ax*.04+f*s*.31,hd-ax*.12+f*s*.4]; sweep(P,[.062,.06,.05,.03],iron,k=14,n=40,flat=(1.15,.85),up=tuple(ax),lump=.06); q=V(P[-1]); d=(f*s*.35-ax).normalized(); n=ax.cross(f).normalized(); sweep([q-d*.12+f*s*.02,q-d*.0+f*s*.05,q+d*.15],[.03,.1,.004],iron,k=10,n=24,flat=(.35,1),up=tuple((f*s-ax*.0+ax*.4)))
    sweep([hd-ax*.02-ax.cross(f)*.15,hd-ax*.02+ax.cross(f)*.15],[.09,.09],iron,k=18,n=8); [torus(hd-ax*.02+ax.cross(f)*t,.092,.014,brass,ax.cross(f)) for t in (-.11,.11)]
    chain([hd+ax*.3,hd+ax*.2+V((.12,-.1,-.2)),hd-ax*.05+V((.1,-.12,-.35)),g+ax*.38],.026,iron); o_=[x for x in bpy.data.objects][-60:]
    # smouldering warrant
    u=V((.12,.05,1)).normalized() if not at else V((-.18,-.1,1)).normalized(); w0=grip(wL,dL,(1,.1,.15) if not at else (1,-.1,.1),skin,1.32,nail,1.1,1.15,-1); n=V((.18,-1,.12)); 
    em=pageM('em','#e0bd78','#8a5a26',dens=18); 
    W_=.34; H_=.62; nn=(n-u*n.dot(u)).normalized(); sx=u.cross(nn).normalized()*-1
    def wf(A,B,o=0): x=(A-.5)*W_; z=(B-.32)*H_; return np.array(w0+nn*.05)+x[...,None]*np.array(sx)+z[...,None]*np.array(u)+(.05*np.sin(B*5+A*2)+.03*np.sin(A*6.3)+o)[...,None]*np.array(nn)
    lim=lambda A:.8+.16*vn(np.stack([A*4,A*0,A*0+.5],-1),7)+.05*vn(np.stack([A*14,A*0,A*0],-1),9)
    o=sheet(wf,60,80,em,False,lambda A,B:B<lim(A),.006); l=o.data.uv_layers[0].data; k=np.empty(len(l)*2); l.foreach_get('uv',k); k=k.reshape(-1,2)/np.array([3,2]); l.foreach_set('uv',k.ravel())
    char=M('char','#1a0d08','#050303',None,0,.9,0,9,.4,edge=0); sheet(lambda A,B:wf(A,B,.004),60,80,char,False,lambda A,B:(B<lim(A)+.004)&(B>lim(A)-.07-.03*vn(np.stack([A*9,B*9,B*0],-1),3)),.009); em_=glow('#ff5a14',9); sheet(lambda A,B:wf(A,B,.007),90,160,em_,False,lambda A,B:np.abs(B-lim(A)-.002)<.016,.01)
    e=[V(wf(np.array([t]),lim(np.array([t])))[0]) for t in np.linspace(.08,.92,5)]
    for i,p in enumerate(e): flame(p,(.17 if not at else .34)*R_.uniform(.7,1.2),.04 if not at else .062,'#ff6a14',6,i,(.25 if not at else .5,0),core='#ffa53a',n=3,light=.5 if not at else 1.2,halo=.55)
    ws=V(wf(np.array([.5]),np.array([.08]))[0]); ell(ws+nn*.02,(.05,.025,.05),wax,seg=18); sweep([ws,ws+V((-.03,-.03,-.1)),ws+V((-.02,-.02,-.22))],.02,wax,flat=(.15,1),up=(0,-1,0)); 
    for i in range(22 if at else 12): p=e[i%5]+V((R_.gauss(.08,.12),R_.gauss(0,.05),R_.uniform(.12,.55))); ell(p,.004+.007*R_.random(),glow('#ff8a2a',9),seg=6)
    barnacles(r1,60,.036,barn,lambda p,n:p[2]<.5 and p[1]<.3,3,2.6,.0)
    for i in range(6): kelp((R_.uniform(-.6,.6),-.5,.95),R_.uniform(.25,.5),klp,.024,i+8)
    # tide-swollen law book under the belt
    bp=X((.36,-.52,1.05)); book(rotM(bp,6,-8,28,.8),lea,pageM('p3'),brass,.3,.4,.12,3)
    finish('r_magistrate',pose,3.42,1.62,18,cx=.08,size=600,k=1.0)
if sys.argv[1]=='post': post('r_magistrate',600)
else: build(sys.argv[1])
