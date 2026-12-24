"""the Steeplejack from behind: copper sunburst of lightning rods on a climbing frame, coils of rope, bare working legs, a long copper rod"""
from p1_lib import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(7)
    slk=M('slk','#3a78aa','#12293c',None,.3,.36,0,3.5,.4,wet=.5,streak=.12,streakc='#9cc0c8',edge=.9,edgec='#cfeaf6'); slk2=M('slk2','#2c5e8a','#0e2032',None,0,.36,0,4,.4,wet=.5,streak=.12,streakc='#8ab0bc',edge=.9,edgec='#bfe0f0'); trou=M('tr','#4a4a50','#17191e','#4a3a2c',.4,.6,0,6,.5,streak=.3,wet=.2); lea=M('lea','#8a5630','#2e1a0e',None,0,.42,0,8,.5,wet=.4,edge=.9,edgec='#ffd9a0'); iron=M('iron','#6a767a','#242b2f','#8a4a2a',.45,.38,.8,8,.5,edge=.9); cop=M('cop','#e08a48','#7a3614','#3f9a82',.32,.26,.8,8,.45,edge=1,edgec='#ffe0a8'); cop2=M('cop2','#f0a050','#8a4418',None,0,.22,.85,9,.3,edge=1,edgec='#ffe8b0'); rp=M('rope','#d0b076','#6a5230',None,0,.8,0,20,.6); por=M('por','#e8e4d4','#9aa49c',None,0,.15,0,8,.1,wet=1,edge=.3); glove=M('gl','#a06a3a','#3a2212',None,0,.5,0,9,.5,edge=.8); skin=M('sk','#c89a78','#6a4a3c',None,0,.45,0,7,.4,sss=.1); vol=glow('#ffc020',5); arcm=glow('#ffb414',3.6)
    UP=pivot((0,0,1.05),10,-6,-6) if at else pivot((0,0,1.05),4,0,0); X=lambda p:UP@V(p); wd=(-.2,.16,.1) if at else (-.02,.03,0)
    # climber's legs: gaiters, straps, spiked irons
    for s in (-1,1):
        x=s*(.2+.13*at); y=(-.3 if s>0 else .22)*at; kn=V((x+s*.03,y*.7-.06,.66)); an=V((x,y,.3))
        sweep([(s*.13,.0,1.08),(s*.17,.0,.92),kn,an],[.17,.165,.12,.1],trou,lump=.1,seed=s); boot(s,x,y,lea,.54,0,iron,14,1.3,1.08)
        for z,q in ((.36,.125),(.48,.135),(.6,.14)): torus((x,y*(1-.25*(z>.55))-.0,z),q,.016,lea if z<.59 else rp,(0,.06,1),k=7,n=24)
        sweep([(x+s*.13,y+.0,.1),(x+s*.13,y,.52)],.02,iron,flat=(.5,1.3)); sweep([(x+s*.13,y,.12),(x+s*.2,y-.02,.05),(x+s*.21,y-.03,-.0)],[.018,.014,.003],iron)
        ell(kn+V((0,-.08,.02)),(.1,.07,.12),lea)
    # short storm coat with two tails
    with grp(rotM((0,0,0),0,0,180)): robe([(1.55,.3,.24,0,0),(1.24,.29,.25,0,0),(1.0,.43,.36,0,-.04),(.54,.62,.54,0,-.13)] if at else [(1.55,.3,.24,0,0),(1.24,.29,.25,0,0),(1.0,.4,.35,0,-.03),(.48,.52,.45,0,-.08)],slk,7,.07,4,.22,0,8,wind=(-wd[0],-wd[1],wd[2]),gap=(.02,.5),nu=460,nv=130,thick=.022)
    with grp(UP):
        fuse([ell((0,.02,1.74),(.41,.26,.27)),ell((0,.05,1.94),(.24,.19,.15)),ell((0,.01,1.38),(.29,.23,.33))],slk,.03,3)
        robe([(2.1,.18,.18,0,.03),(1.98,.4,.31,0,.04),(1.76,.52,.38,0,.04),(1.6,.53,.4,0,.04)],slk2,8,.045,14,.2,0,12,nu=420,nv=90)
        # rope coils round the shoulders, thick, as in the portrait
        for i,(z,rx,ry) in enumerate(((1.8,.545,.42),(1.885,.5,.385),(1.965,.43,.335),(2.04,.33,.27))): rope([(math.sin(a)*rx,.045-math.cos(a)*ry,z+.018*math.sin(a*3+i)-.03*math.cos(a)) for a in np.linspace(0,6.283,44)],.042,rp if i%2==0 else lea)
        # harness and the climbing frame
        for s in (-1,1): sweep([(s*.36,-.2,1.9),(s*.38,.2,1.86),(s*.2,.36,1.5),(s*.14,.33,1.2)],.035,lea,flat=(.4,1.4),up=(0,1,0))
        a=np.linspace(0,6.283,30); sweep([(math.sin(q)*.335,.01-math.cos(q)*.29,1.2) for q in a],.05,lea,flat=(1.2,.4),up=(0,0,1),n=80); 
        for x in (-.26,-.09,.09,.26): box((x,.02+.29*math.cos(x*2.2)+.03,1.2),(.09,.03,.11),cop,bev=.01,seed=3)
        sweep([(0,.4,1.12),(0,.43,1.6),(-.03,.42,1.85),(-.12,.27,1.99)],[.03,.036,.034,.028],cop,k=12)
        for z in (1.34,1.5,1.66,1.82): lathe(rotM((0,.42,z)),[(-.05,.04),(-.03,.075),(0,.05),(.02,.075),(.045,.04)],por,24,24,.008)
        sweep([(-.24,.37,1.42),(0,.42,1.4),(.24,.37,1.42)],.022,cop2)
        # hood
        hc=V((0,-.07,2.26)); HM=pivot(hc,2 if at else -4,0,-32)
        with grp(HM):
            cowl(hc,M('hd','#3f86b8','#1a3c56',None,0,.75,0,5,.6,wet=.05,edge=.9,edgec='#bfe0f0'),1.16,cop2,(0,.3,-.16)); head(hc+V((0,-.06,-.02)),cop,1.12,.9,1.4,1.2,1.4,0,.5,lit=7,eye='#ffe066',vox=.012); pt(hc+V((0,-.45,-.03)),3.5,'#ffd860',.05); GL.append((hc+V((0,-.3,0)),.18,'#ffd040',.4))
            sweep([hc+V((math.sin(q)*.245,-.12-.05*math.cos(q)*0,-.02+math.cos(q)*.27)) for q in np.linspace(-2.4,2.4,20)],.02,cop2)
    # the sunburst: a copper ring behind the head, seven rods
    RC=X((-.12,.25,2.36)); ux=(X((.88,.25,2.36))-RC); uz=(X((-.12,.25,3.36))-RC); R=.4; ay=ux.cross(uz); torus(RC,R,.036,cop,ay,ux,k=12,n=64); torus(RC+ay*-.03,R-.055,.012,cop2,ay,ux,k=8,n=60); tips=[]
    for i in range(7):
        q=(i-3)*math.radians(33); d=ux*math.sin(q)+uz*math.cos(q); L=.4 if i==3 else (.24 if i%2 else .33); b=RC+d*(R-.02); e=b+d*L; sweep([b,b.lerp(e,.5),e],[.022,.016,.004],cop2,k=9); tips.append(e); ell(b,.05,cop,seg=14)
        for t in (.25,.4,.55): torus(b.lerp(e,t),.028-.012*t,.008,cop,d,k=6,n=14)
        ell(e,.02,vol,seg=10); GL.append((e,.12,'#ffd84a',.5 if at else .35))
    for i in range(16): q=i/16*6.283; d=ux*math.sin(q)+uz*math.cos(q); ell(RC+d*R+ay*-.036,.012,cop2,seg=8)
    P=[(0,1),(1,2)] if not at else [(i,i+1) for i in range(6)]
    for i,(a_,b_) in enumerate(P): bolt(tips[a_],tips[b_],.0085 if at else .007,arcm,i+2,.13,7,1 if at else 0); GL.append((tips[a_].lerp(tips[b_],.5),.24,'#ffd84a',.4))
    # copper rod
    if at: g=V((.66,-.12,2.2)); d=U((.42,-.02,1)); lo=g-d*1.05; hi=g+d*.68; eL=V((.68,.04,1.7)); wL=g+V((-.05,.13,-.13)); eR=V((-.76,.02,1.56)); wR=V((-1.0,-.2,1.32))
    else: g=V((.7,-.1,1.42)); d=U((.035,-.02,1)); lo=g-d*1.4; hi=g+d*1.12; eL=V((.68,.12,1.44)); wL=g+V((-.08,.17,-.02)); eR=V((-.64,.14,1.44)); wR=V((-.62,.02,1.08))
    sL,sR=X((.4,.02,1.86)),X((-.4,.02,1.86)); sweep([lo,hi],[.034,.034],cop,k=14,n=30); sweep([hi,hi+d*.2,hi+d*.42],[.03,.02,.003],cop2,k=10); ell(hi,.068,cop,seg=20); torus(hi-d*.07,.05,.014,cop2,d); torus(hi+d*.07,.045,.012,cop2,d); tp=hi+d*.42
    for q in range(4): u=(ux*math.cos(q*1.571+.6)+ay*math.sin(q*1.571+.6)); sweep([hi+d*.03,hi+u*.11+d*.07,hi+u*.15+d*.2],[.014,.012,.002],cop2,k=8)
    wrap(g+d*.52,d,.04,.012,cop2,9); wrap(g-d*.3,d,.042,.013,rp,6); 
    for t in (.3,): lathe(frame(hi-d*t,d),[(-.05,.04),(-.03,.08),(0,.05),(.02,.08),(.045,.04)],por,24,24,.008)
    cb=[lo.lerp(hi,.62),X((.6,.5,1.28 if not at else 1.5)),X((.25,.55,1.16)),X((0,.44,1.34))]; sweep(cb,.016,cop2,k=8,n=60)
    ell(tp,.022,vol,seg=10); GL.append((tp,.34 if at else .2,'#ffe066',.8 if at else .5)); pt(tp+V((0,.12,.05)),16 if at else 4,'#ffd860',.05)
    if at:
        bolt(tp,tp+V((.34,.02,-.3)),.01,arcm,5,.16,7,1); bolt(tp,tips[5],.014,arcm,8,.13,9,2); bolt(hi,tips[6],.009,arcm,12,.16,8,1); bolt(lo.lerp(hi,.95),hi+V((.3,.05,-.42)),.009,arcm,17,.16,8,1); GL.append((hi,.8,'#ffd84a',.45)); pt(hi+V((-.15,.4,-.1)),16,'#ffd860',.05); pt(RC+ay*-.3+uz*.3,10,'#ffd860',.05)
    arm(sL,eL,wL,.135,slk,glove,6,4,.03,.12,.04,upto=.72,cuff=lea); grip(wL,g-wL,d,glove,1.35,None,1.15,1.12,1)
    arm(sR,eR,wR,.135,slk,glove,6,5,.03,.12,.04,upto=.72,cuff=lea); 
    # hammer in the other hand
    dh=U((-.35,.1,-1)) if not at else U((-1,-.1,.5)); ax=U((-.55,-.6,-.1)) if not at else U((-.25,0,1)); hc_=grip(wR,dh,ax,glove,1.35,None,1.12,1.12,-1); a0,a1=hc_-ax*.16,hc_+ax*.42; sweep([a0,a1],[.022,.026],lea,k=10); u=U(ax.cross(V((0,.3,1)) if not at else V((0,1,0)))); sweep([a1-u*.12,a1-u*.1,a1+u*.05,a1+u*.16],[.05,.05,.04,.012],iron,k=8)
    # coil on the hip
    c=X((-.42,.36,.98)); [torus(c+V((0,.0,-.04))+V((R_.uniform(-.02,.02),.02*i,R_.uniform(-.02,.02))),.13,.02,rp,(-.7,1,0),(0,0,1),(1.25,1),8,30) for i in range(4)]
    finish('h_storm',pose,3.62,1.66,cx=-.08,k=1.0)
build(sys.argv[1])
