from r3 import *
def build(pose):
    start(); at=pose=='a'; G_=mats(); G_['steel']=M('st2','#a9b9bc','#4a575c','#8a4a2a',.45,.38,.8,4,.45,edge=1,edgec='#f4fcfc'); bone,rp,skin,lea,iron,steel,wood,klp,barn,brass=[G_[k] for k in 'bone rope skin lea iron steel wood klp barn brass'.split()]; R_=random.Random(5)
    oil=M('oil','#cf9a36','#6a3d16','#5c6636',.5,.55,0,4,.45,wet=.12,streak=.6,streakc='#e6cf98',edge=.8); wad=M('wader','#3d5a58','#14262a','#5f6b45',.3,.42,0,5,.45,wet=.5,streak=.4,streakc='#9fb7a6',edge=.7); knit=M('knit','#5d6f78','#25333b',None,0,.85,0,16,.6,edge=.5); wr=M('wr','#b7a98a','#5b5241',None,0,.85,0,10,.6,st=(1,1,4)); beard=M('beard','#e2dccb','#8d8a7c',None,0,.55,0,9,.4)
    Z=.0 if at else .15; UP=(Matrix.Translation((.06,.05,Z))@pivot((0,0,1.15),-6,13,-22)) if at else (Matrix.Translation((0,0,Z))@pivot((0,0,1.15),14,-5,8)); X=lambda *p:UP@V(p)
    # long legs in thigh waders
    F=[(-.5,-.42,-1),(.42,.3,1)] if at else [(-.36,-.2,-1),(.27,.12,1)]
    for x,y,s in F:
        hp=V((s*.13+.05*at,0,1.13+Z)); an=V((x,y+.02,.13)); kn=hp.lerp(an,.5)+V((s*.05-(.12 if at and s<0 else 0),-.13,.03)); q=fuse([sweep([hp,hp.lerp(kn,.5),kn],[.115,.105,.082]),sweep([kn,kn.lerp(an,.4)+V((0,.03,0)),an],[.082,.085,.062]),ell(kn+V((0,-.02,0)),(.088,.088,.1))],None,.018,3); disp(q,.05,.12); disp(q,.02,.045); paint(q,wad)
        q=fuse([sweep([an+V((0,0,.12)),an,V((x,y,.06))],[.075,.075,.08]),sweep([(x,y+.05,.05),(x+s*.02,y-.1,.055),(x+s*.045,y-.23,.045)],[.075,.078,.06],flat=(.75,1.1),up=(0,0,1))],None,.016,3); disp(q,.02,.06); paint(q,lea); wrap(an+V((0,0,.13)),(0,0,1),.085,.014,rp,3,seed=s)
        c=hp.lerp(kn,.55); d=(kn-hp).normalized(); torus(c,.118,.02,lea,d); cuff(hp,kn,.42,.62,.115,.14,wad,lea)
    with grp(UP):
        q=fuse([ell((0,.03,1.72),(.23,.15,.2)),ell((0,.02,1.4),(.165,.12,.25)),ell((0,.0,1.14),(.17,.14,.12))],None,.022,3); disp(q,.03,.08); paint(q,knit)
        # oilskin tails and a rope belt
        robe([(1.3,.18,.155,0,0),(1.18,.215,.185,0,.01),(.95,.34,.28,0,.03),(.47,.52,.4,.0,.05)],oil,9,.08,4,.2,.03,7,wind=(.3,.16,.06) if at else (.02,.03,0),gap=(.16,.5),nu=380,nv=120)
        wrap((0,0,1.27),(0,0,1),.19,.024,rp,4,(1,.86))
        # whalebone cage vest: breast ribs, then two great pairs that rise past the shoulders
        sweep([(0,.2,1.2),(0,.24,1.5),(0,.2,1.86),(0,.16,2.02)],[.04,.055,.05,.03],bone,lump=.25)
        for s in (-1,1):
            for i in range(4):
                z=1.42+.125*i; w=.29+.03*i; sweep([(s*.02,.23,z+.03),(s*w*.8,.17,z+.05),(s*w*1.12,-.02,z),(s*w*.84,-.24,z-.05),(s*.07,-.3+.01*i,z-.085)],[.028,.038,.044,.037,.012],bone,n=44,flat=(1.25,.7),up=(0,0,1),lump=.12,seed=i)
            for i,(a,b,h) in enumerate(((.44,.66,2.62),(.52,.92,2.24))):
                sweep([(s*.02,.24,1.7-.18*i),(s*a*.7,.27,1.78-.14*i),(s*a*1.12,.17,1.92-.12*i),(s*b*.92,.06,h-.16),(s*b*(.86-.12*i),-.07,h+.05)],[.04,.062,.07,.054,.006],bone,n=60,k=12,flat=(1.3,.75),up=(0,1,0),lump=.14,seed=9+i); wrap((s*a*1.02,.2,1.9-.13*i),(s*1,-.25,.9),.062,.013,rp,3)
            sweep([(s*.12,-.33,1.36),(s*.16,-.34,1.6),(s*.2,-.2,1.9)],.02,lea,flat=(.4,1.3),up=(0,-1,0),k=8)
        for i in range(3): torus((0,-.31+.01*i,1.39+.125*i),.028,.009,brass,(0,1,0)); sweep([(-.07,-.3,1.375+.125*i),(.07,-.3,1.375+.125*i)],.011,rp,k=6)
        for i in range(4): t=-.1+.065*i; shard((t,-.27,1.93-.03*abs(i-1.5)),(t*.5,-.15,-1),.13,.022,bone,i)   # tooth necklace
        sweep([(-.2,-.13,1.98),(-.1,-.25,1.93),(0,-.28,1.91),(.1,-.25,1.93),(.2,-.13,1.98)],.012,lea,k=7)
        # head: gaunt, weathered, under a sou'wester with a long back brim
        HM=pivot((0,0,2.0),-9 if at else -14,-9 if at else 3,-20 if at else -4)
        with grp(HM):
            sweep([(0,.05,1.88),(0,.0,2.06)],[.1,.075],skin,k=14); hc=V((0,-.06,2.2)); head(hc,skin,1.12,1.1,1.45,1.25,1.25,.55 if at else 0,.8,eye='#8fe9ff',lit=9,lid=.3)
            for s in (-1,1): ell(hc+V((s*.047,-.128,.008)),(.019,.012,.016),glow('#6fe0ff',9),seg=12); GL.append((hc+V((s*.047,-.15,.01)),.13,'#8fe9ff',.95))
            hair([(hc+V((math.sin(a)*.09,-.075-.05*math.cos(a),-.12)),V((math.sin(a),-.7,0))) for a in np.linspace(-1.5,1.5,9)],beard,46,.27,.0105,3,(0,-.12,-1),.035,.02)
            def hat(A,B):
                a=A*2*np.pi; bk=.5+.5*np.cos(a); fr=np.clip(-np.cos(a),0,1); th=np.clip(B/.54,0,1)*1.571; rc=.168*np.sin(th)**.85; zc=.05+.2*np.clip(np.cos(th),0,1)**.9; w=ss(.56,1,B); br=w*(.085+.36*bk**1.5); dz=-w*(.27*bk**1.3)+w*.05*fr-w*w*.05*np.abs(np.sin(a))+w*.012*np.sin(a*7)+.010*np.abs(np.sin(a*3))*(1-w)*ss(.05,.3,B)
                r=rc+br; return np.stack([hc.x+np.sin(a)*r*.98,hc.y+.015+np.cos(a)*r*1.08,hc.z+.055+zc+dz],-1)
            q=sheet(hat,160,90,oil,True,None,.022); 
            c=hat(np.linspace(0,1,50),np.full(50,.56)); sweep([tuple(p) for p in c],.015,lea,k=8,n=100); 
            for s in (-1,1): sweep([hc+V((s*.165,-.0,.1)),hc+V((s*.13,-.05,-.06)),hc+V((s*.03,-.1,-.17))],.009,lea,k=6)
            barnacles(q,20,.03,barn,lambda p,n:n[2]>.2 and p[1]>-.1,3,2.4,.05); [kelp(hc+V((x,y,.1)),L,klp,.026,i+30) for i,(x,y,L) in enumerate(((-.2,.05,.42),(.22,.1,.5),(.26,.16,.38)))]; sweep([hc+V((-.15,-.07,.15)),hc+V((-.16,.0,.19)),hc+V((-.13,.08,.2))],.013,bone,k=6)
        for i in range(5): kelp((R_.uniform(-.3,.3),-.2,1.98),R_.uniform(.2,.45),klp,.022,i+3)
        # winch on the hip: drum, flanges, crank, wound line
        wc=V((.33,-.08,1.13)); ax=V((.86,-.5,.05)).normalized(); u=V((0,0,1)); u=(u-ax*u.dot(ax)).normalized(); v=ax.cross(u); sweep([wc-ax*.12,wc+ax*.16],.05,iron,k=14)
        for t in (-.1,.12): torus(wc+ax*t,.13,.026,wood,ax,k=8,n=30); [sweep([wc+ax*t,wc+ax*t+(u*math.cos(b)+v*math.sin(b))*.13],.018,wood,k=7,n=4) for b in np.linspace(.3,6.58,6)[:-1]]
        for i in range(6): torus(wc+ax*(-.07+.032*i),.085+.012*(i%2),.017,rp,ax,k=7,n=26)
        c0=wc+ax*.17; c1=c0+(u*-.6+v*.6)*.17; sweep([c0-ax*.03,c0,c1],[.02,.022,.018],iron,k=8); sweep([c1,c1+ax*.12],[.028,.024],wood,k=10); rope([(-.18,-.1,1.24),(.1,-.2,1.2),tuple(wc)],.018,rp)
        # knife and a coil on the other hip
    wcW=UP@wc
    # harpoon
    def harpoon(c,d,lb,lf,sc=1.35):
        c=V(c); d=U(d); u=d.cross(V((0,1,0))).normalized(); a,b=c-d*lb,c+d*lf; sweep([a,a.lerp(b,.33),a.lerp(b,.66),b],[.03,.035,.037,.033],wood,k=10,n=50,lump=.12); torus(a-d*.01,.045,.013,iron,u.cross(d)); torus(a+d*.05,.03,.012,iron,d)
        wrap(b-d*.05,d,.032,.012,rp,7); sweep([b-d*.02,b+d*.04,b+d*.42],[.036,.03,.02],iron,k=10,n=20); h=b+d*.38; sweep([h-d*.02,h+d*.07*sc,h+d*.17*sc,h+d*.4*sc],[.022,.06*sc,.066*sc,.003],steel,k=8,flat=(1.25,.4),up=u,n=24)
        for s in (-1,1): sweep([h+d*.13*sc+u*s*.03*sc,h+d*.02*sc+u*s*.1*sc,h-d*.13*sc+u*s*.155*sc],[.034*sc,.03*sc,.003],steel,k=8,flat=(1,.5),up=u,n=16)
        for i in range(3): sweep([b-d*(.1+.0*i),b-d*(.13+.05*i)+V((.03*i-.02,0,-.12-.04*i))],[.01,.004],rp,k=5)
        return a,h+d*.12
    if at:
        aim=U((-.84,-.5,-.27)); hc_=V((.62,.16,2.68)); tail,tip=harpoon(hc_,aim,.78,.98); dR=U((-.15,-.3,1)); wR=griph(hc_,dR,aim,skin,1.25,1,1.1); sR=X(.27,.05,1.86); eR=V((.9,.3,2.24))
        sL=X(-.27,.0,1.86); wL=V((-.9,-.62,1.86)); eL=sL.lerp(wL,.52)+V((.02,.03,-.13)); hand(wL,V((-.9,-.45,.25)),V((.3,-.4,-1)),skin,1.25,.22,None,.5,-1,r=1.05)
        GL.append((tip,0.2,'#9fe4ff',.4)); pt(tip+V((0,-.15,.05)),.7,'#bfeeff',.05)
        rope([tail,tail.lerp(wcW,.5)+V((.0,0,-.02)),wcW+V((.05,0,.09))],.021,rp)
    else:
        d=U((.56,.28,1)); hc_=X(.38,-.36,1.6); tail,tip=harpoon(hc_,d,.72,.72); dR=U((-.25,-.45,.7)); wR=griph(hc_,dR,d,skin,1.25,1,1.1); sR=X(.27,.03,1.86); eR=X(.52,-.02,1.42)
        sL=X(-.27,.03,1.86); eL=X(-.5,.06,1.45); wL=X(-.6,-.2,1.17); [torus(wL+V((-.01-.012*i,-.05,-.36-.014*i)),.17+.014*(i%3),.02,rp,(.5,-.85,.1+.07*i),(0,0,1),(1.35,.85),7,34) for i in range(5)]; hand(wL,V((-.05,-.3,-1)),V((.9,-.3,0)),skin,1.25,.75,None,.2,-1,r=1.05)
        rope([tail,tail+V((.05,-.06,-.2)),V((.33,-.42,.62)),V((.56,-.3,.66)),V((.55,-.15,.95)),wcW],.021,rp)
    for s,sh,e,w in ((-1,sL,eL,wL),(1,sR,eR,wR)):
        sweep([sh,e,w],[.075,.055,.04],skin,lump=.1); sleeve([sh+(sh-e)*.1,sh.lerp(e,.55),e.lerp(w,.16)],[.115,.1,.11],oil,6,.03,.08,3+s,.3); wrap(e.lerp(w,.7),w-e,.055,.012,wr,8,seed=s)
        ell(sh+V((0,0,.02)),(.13,.125,.12),oil)
    shoot('whaler',pose,3.2,1.5,20,cx=.08,k=.95)
if __name__=='__main__':
    for p in sys.argv[1]: build(p)
