from rl import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(44)
    bellm=M('bell','#6cb59c','#1f4a46','#b8783c',.42,.36,.4,3.4,.55,edge=1,edgec='#ffdca0',streak=.45,streakc='#b8e6d2',wet=.25); brass=M('brass','#d3a04a','#5a3b18','#3f8a78',.35,.32,.75,9,.5,edge=.9,edgec='#ffe9b0'); iron=M('iron','#66727a','#20272b','#9a4a26',.5,.38,.8,8,.5,edge=1); wood=M('wood','#8f6a44','#38251a','#5b6a3a',.3,.6,0,5,.7,st=(3,3,.5),edge=.6,streak=.2); skin=M('skin','#b9bfae','#7a8b84','#a88a84',.2,.42,0,7,.3,wet=.45,sss=.2); coat=M('coat','#b58a3a','#4e3514','#5b6a3a',.35,.5,0,4,.5,streak=.4,streakc='#d8c890',edge=.7,wet=.3); knit=M('knit','#7a3a34','#2e1414',None,0,.8,0,9,.6,st=(1,1,4),edge=.6); trou=M('tr','#4a5a60','#1a2428',None,0,.7,0,6,.5,streak=.3); pap=M('pap','#c9a878','#6d5232','#5f6d50',.3,.7,0,5,.4,streak=.4,streakc='#6b5a38',edge=.6); pap2=M('pap2','#a9835a','#54381f','#4d5a40',.3,.7,0,5,.4,streak=.4,streakc='#3f3420',edge=.6); pap3=M('pap3','#7f9a94','#34504e',None,0,.7,0,5,.4,streak=.4,edge=.6); rp=M('rope','#e0c795','#8a7044',None,0,.8,0,20,.5); wool=[M('w%d'%i,a,b,None,0,.8,0,5,.5,streak=.3,edge=.6) for i,(a,b) in enumerate((('#8a3a34','#34120f'),('#2f5a5e','#10262a'),('#4a4a62','#1a1a28')))]; hairm=M('hair','#b89a62','#5a4424',None,0,.4,0,9,.4,wet=.5); klp=M('kelp','#6d8a3a','#25371f',None,0,.35,0,7,.3,wet=.6); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); lip=M('lip','#a8807a','#6d4a48',None,0,.4,0,9,.2,wet=.5)
    UP=pivot((0,0,.55),9,-8,-6) if at else pivot((0,0,.55),3,0,0); X=lambda p:UP@V(p)
    # bare feet, rolled trousers
    for s in (-1,1):
        x=s*(.115+.06*at); y=(-.2 if s<0 else .16)*at-.04; q=fuse([sweep([(x,y+.03,.3),(x,y+.03,.1)],[.043,.036]),ell((x,y+.045,.04),(.038,.045,.04)),sweep([(x,y+.02,.06),(x+s*.012,y-.05,.045),(x+s*.02,y-.105,.028)],[.036,.04,.034])]+[ell((x+s*.02+(k-2)*.0165,y-.142-.012*(1 if k*s==-0 else 0)+abs(k-(0 if s>0 else 4))*.006,.02),(.0095+.003*(k==(0 if s>0 else 4)),.018,.0125)) for k in range(5)],None,.0085,2); paint(q,skin)
        sweep([(s*.085,.0,.66),(x*.97,y*.6,.45),(x,y+.02,.27)],[.105,.095,.085],trou,lump=.12); torus((x,y+.02,.28),.085,.02,trou,(0,.1,1),k=9)
    with grp(UP):
        q=fuse([ell((0,.0,.74),(.165,.13,.17)),ell((0,.02,.9),(.15,.11,.1))],None,.02,3); paint(q,knit); 
        for i in range(7): torus((0,.0,.62+.045*i),.172-.004*abs(i-3),.009,knit,(0,0,1),s=(1,.8),k=6,n=30)
        # a grown man's oilskin, cut down with a knife
        robe([(.97,.1,.09,0,.01),(.93,.19,.14,0,.01),(.8,.215,.17,0,.01),(.55,.27,.22,0,.02),(.4,.31,.26,0,.03)],coat,8,.035,12,.22,0,9,nu=360,nv=120,gap=(.3,.75),wind=(.06,.06,.03) if at else (0,0,0))
        a=np.linspace(0,6.4,30); rope([(math.sin(q)*.245,.015-math.cos(q)*.2,.62+.01*math.sin(q*3)) for q in a],.013,rp)
        sweep([(.13,-.215,.67),(.15,-.235,.6),(.165,-.225,.52)],[.017,.016,.004],M('kn','#cfdcdc','#7f9094',None,0,.2,.8,9,.2),flat=(.3,1),up=(0,-1,0)); sweep([(.12,-.215,.74),(.13,-.22,.67)],.017,wood,k=8) # the small knife, put away in the string
        torus((0,-.05,.965),.085,.035,wool[0],(0,-.25,1),k=10,n=26); page((-.07,-.115,.95),.09,.26,(-.2,-1,.2),wool[0],3,.2,(-.05,-.15,-1),.1)
        # carrying frame
        for s in (-1,1):
            sweep([(s*.17,.17,.6),(s*.42,.24,1.05),(s*.62,.3,1.6),(s*.64,.3,2.42)],[.035,.037,.037,.035],wood,k=12,n=40,lump=.08); sweep([(s*.11,-.09,.97),(s*.135,-.155,.86),(s*.16,-.1,.7),(s*.16,.1,.62)],.022,wool[2],flat=(.35,1.3),up=(0,-1,0),k=8); sweep([(s*.11,-.09,.97),(s*.13,.05,1.02),(s*.36,.22,1.1)],.018,rp,k=8)
            wrap((s*.63,.3,2.3),(0,0,1),.05,.014,rp,5)
        sweep([(-.8,.3,2.3),(0,.29,2.36),(.8,.3,2.3)],[.042,.055,.042],wood,k=14,n=40,lump=.07); sweep([(-.35,.24,.98),(.35,.24,.98)],.03,wood,k=10,n=8)
    # the bell, hung from the crossbar so it can swing
    top=V((0,.29,2.3)); BA=UP@pivot(top,-40,8,0) if at else UP@pivot(top,11,0,0)
    with grp(BA):
        z0=1.31; B=lambda z:z0+z
        def rel(A,z):
            z=z-z0; r=0*z
            for c,h,w in ((.075,.02,.018),(.135,.012,.012),(.64,.014,.014),(.7,.013,.012),(.3,.008,.008),(.34,.008,.008)): r=r+h*np.exp(-((z-c)/w)**4)
            return r+.007*fbm(np.stack([np.sin(A*6.28)*4,np.cos(A*6.28)*4,z*7],-1),3,3)
        bl=lathe(Matrix.Translation((0,.29,0)),[(B(.92),.02),(B(.915),.15),(B(.87),.26),(B(.76),.315),(B(.58),.335),(B(.38),.365),(B(.2),.42),(B(.08),.5),(B(0),.545)],bellm,240,150,.045,rel)
        for i in range(18): # cast lettering, too worn to read
            a=-2.1+i*.25; p=V((math.sin(a)*.345,.29-math.cos(a)*.345,B(.5))); t=V((math.cos(a),math.sin(a),0)); nn=V((math.sin(a),-math.cos(a),0))
            for j in range(R_.choice((1,2,2,3))): x=(j-.8)*.03; sweep([p+t*x+nn*.012+V((0,0,-.035)),p+t*(x+R_.uniform(-.014,.014))+nn*.008+V((0,0,.035))],.008,brass,k=5,n=5)
        for a in (-.7,0,.7): torus((a*.14,.29,B(.965)),.085,.028,bellm,(math.cos(a),0,math.sin(a)),(0,0,1),(1.2,1),10,20)
        rope([(.09*math.cos(q),.29+.075*math.sin(q*1),2.3+.075*math.sin(q)+.004*q) for q in np.linspace(0,18,50)],.016,rp)
        sweep([(0,.29,B(.6)),(0,.29,B(.1)),(0,.29,B(-.02))],[.02,.026,.03],iron); ell((0,.29,B(-.02)),(.095,.095,.1),iron,seg=20); sweep([(0,.29,B(-.1)),(0,.29,B(-.17))],[.03,.026],iron)
        for i in range(4): kelp((R_.uniform(-.4,.4),-.08,B(.2)),R_.uniform(.15,.3),klp,.022,i+3)
        barnacles(bl,34,.04,barn,lambda p,n:p[2]<B(.45) and p[0]>.05,5,2.2,.0)
    if 0: # rings of sound are left to the effects layer
        c=BA@V((0,.29,1.25)); ax=(BA.to_3x3()@V((0,0,-1))).normalized()
        for i,(d,r) in enumerate(((.16,.6),(.36,.78),(.6,.94))): 
            u=ax.orthogonal().normalized(); v=ax.cross(u); q=np.linspace(0,6.283,90); rr=[r*(1+.012*math.sin(t*9+i)) for t in q]; sweep([c+ax*d+(u*math.cos(t)+v*math.sin(t))*k for t,k in zip(q,rr)],.009-.002*i,fire_mat('#7ff0d8','#d8fff4',4-i,.5,-5,50,1),k=8,n=180)
        GL.append((c+ax*.15,.6,'#7ff0d8',.35)); pt(c+ax*.25,3,'#8ff5e0',.1)
    # everything he has been asked to fetch
    def parcel(p,s,m,rot,sd):
        with grp(rotM(p,*rot)):
            box((0,0,0),s,m,bev=.022,dmg=.02,seed=sd,cuts=7); a,b,c=[q/2+.006 for q in s]
            for o in (-.02,.02): sweep([(o+.02,-b,-c),(o,-b,c),(o,b,c),(o,b,-c),(o+.02,-b,-c)],.008,rp,k=6,n=60) if 0 else [sweep([(o,-b*sg,-c),(o,-b*sg-.004*sg,0),(o,-b*sg,c)],.008,rp,k=6,n=8) for sg in (-1,1)]
            sweep([(-a,-b,.01),(0,-b-.005,.0),(a,-b,.01)],.008,rp,k=6,n=8); sweep([(0,-b,c),(0,0,c+.004),(0,b,c)],.008,rp,k=6,n=8); torus((-.03,-b-.012,.02),.024,.006,rp,(.2,1,.2)); torus((.03,-b-.012,.02),.024,.006,rp,(-.2,1,.2)); [sweep([(0,-b-.01,0),(sg*.025,-b-.02,-.05),(sg*.03,-b-.012,-.1)],.006,rp,k=5) for sg in (-1,1)]
    with grp(UP):
        for a in (((-.72,.28,1.78),(.32,.26,.24),pap,(0,8,-12),1),((-.7,.3,2.02),(.26,.24,.2),pap3,(0,-9,10),2),((-.6,.3,1.52),(.24,.22,.18),pap2,(0,-14,6),3),((.72,.3,1.68),(.28,.26,.32),pap2,(0,-6,14),4),((.7,.28,1.98),(.33,.24,.2),pap,(0,7,-8),5),((-.38,.32,2.47),(.36,.28,.2),pap2,(0,5,8),6),((.06,.33,2.5),(.34,.3,.25),pap,(0,-4,-6),7),((-.24,.32,2.68),(.27,.24,.17),pap3,(0,-10,-14),8),((.09,.32,2.72),(.22,.2,.16),pap,(0,9,12),9)): parcel(*a)
        # two stolen helms and a tricorn's worth of other people's coats
        for p,m,rx,ry,k in (((.44,.26,2.44),iron,-6,14,1.0),((-.17,.26,2.8),brass,-4,-12,.85)):
            lathe(rotM(p,rx,ry,8,k),[(.19,.005),(.18,.07),(.13,.13),(.03,.162),(-.06,.168),(-.1,.215),(-.115,.22)],m,60,50,.014,lambda A,z:.006*np.cos(A*6.283*2)); 
            with grp(rotM(p,rx,ry,8,k)): sweep([(0,-.17,.02),(0,-.13,.14),(0,0,.2),(0,.13,.14)],.016,m,flat=(1.6,.7),up=(0,0,1)); sweep([(0,-.17,.0),(0,-.185,-.1),(0,-.175,-.17)],[.018,.02,.012],m); [ell((math.sin(a)*.2,-math.cos(a)*.2,-.085),.012,brass,seg=8) for a in np.linspace(-2,2,9)]
        for i,(p,m,L) in enumerate((((.76,.22,1.52),0,.62),((.86,.3,2.28),1,.6),((-.84,.26,2.28),2,.62),((-.78,.22,1.42),1,.46))):
            for j in range(3): page((p[0]+(j-1)*.075,p[1]-.03*j,p[2]+.02*(j==1)),.17,L*(.8+.13*j),((j-1)*.6,-1,.1),wool[m],i*5+j,.5,(.03*(j-1),0,-1),.15,(.12*at,.05*at,.06*at))
            if i in (0,2): sweep([V(p)+V((-.1,-.05,0)),V(p)+V((0,-.08,.04)),V(p)+V((.1,-.05,0))],.025,wool[m],k=8)
        lantern((.88,.2,1.98),.001,brass,light=0,halo=0)
        for P in ([(-.95,.1,1.9),(-.6,.12,1.7),(-.64,.3,1.4)],[(.92,.12,1.85),(.6,.13,1.65),(.63,.3,1.4)],[(-.6,.15,2.36),(-.2,.13,2.6),(.3,.13,2.6),(.62,.2,2.34)]): sweep(P,.012,rp,k=7,n=40)
        # head
        hc=V((0,-.06,1.13)); HM=Matrix.Translation((0,-.03,.03))@pivot(hc,-14 if at else -5,3,4)@Matrix.Translation(hc)@Matrix.Scale(1.2,4)@Matrix.Translation(-hc)
        with grp(HM):
            sweep([(0,.0,.94),(0,-.02,1.05)],[.05,.045],skin); head(hc,skin,.98,.72,.72,1.0,.35,.55 if at else 0,.0,lid=0,eye='#9ffbe6',lit=5.5 if at else 3.6,eyecol='#eef4e8'); 
            for s in (-1,1): GL.append((hc+V((s*.042,-.13,.006)),.15 if at else .11,'#8ff5e0',.75)); ell(hc+V((s*.043,-.118,.006)),(.021,.012,.02),glow('#5fe0cf',4.5 if at else 3),seg=16); ell(hc+V((s*.043,-.129,.006)),(.007,.004,.008),M('pup','#06181a','#020808',None,0,.1,0,9,0,edge=0,grime=0),seg=10)
            if not at: sweep([hc+V((-.036,-.112,-.079)),hc+V((0,-.128,-.086)),hc+V((.036,-.112,-.079))],[.002,.0045,.002],lip,k=7)
            hair([(hc+V((math.sin(a)*.1,-.03-.09*math.cos(a),.085)),V((math.sin(a),-math.cos(a),0))) for a in np.linspace(-1.9,1.9,13)],hairm,60,.12,.0085,3,(0,-.12,-1),.03,.02)
            # sou'wester, several sizes too large, pushed back
            def ht(A,Y): a=A*6.2832; r=np.interp(Y,[0,.12,.32,.5,.56,1],[.004,.08,.13,.147,.15,.25]); z=np.interp(Y,[0,.12,.32,.5,.56,1],[.215,.205,.15,.08,.065,.01]); q=ss(.56,1,Y); f=np.cos(a); r=r+q*(-f)*.1*(f<0)-q*.03*(f>0); z=z+q*(.055*f*(f>0)-.09*(-f)*(f<0))+.008*fbm(np.stack([np.sin(a)*2,np.cos(a)*2,Y*3],-1),3,2); return np.stack([hc.x+np.sin(a)*r,hc.y+.02-np.cos(a)*r,hc.z+.02+z],-1)
            sheet(ht,120,60,coat,True,None,.016); [sweep([tuple(ht(np.array([k/6]),np.array([t]))[0]*1.0) for t in np.linspace(.05,.52,8)],.006,coat,k=6,n=24) for k in range(6)]; sweep([tuple(q) for q in ht(np.linspace(0,1,50),np.ones(50))],.011,coat,k=8,n=100)
            for s in (-1,1): sweep([hc+V((s*.13,-.01,.05)),hc+V((s*.115,-.05,-.06)),hc+V((s*.03,-.085,-.165))],.008,rp,k=6)
    pt(X((-.12,-.6,1.12)),4.5,'#ffe0b8',.05); pt(BA@V((0,.29,1.55)),2.5 if at else .2,'#7ff0d8',.1)
    # arms: one lantern, one bell-rope
    sL,sR=X((-.15,.0,.9)),X((.15,.0,.9))
    if at: eL,wL,dL=V((-.42,-.32,.82)),V((-.52,-.6,1.02)),V((-.2,-1,.2)); eR,wR,dR=V((.42,-.12,1.02)),V((.42,-.38,1.24)),V((-.1,-.6,.8))
    else: eL,wL,dL=V((-.36,-.06,.7)),V((-.44,-.33,.82)),V((-.1,-1,.15)); eR,wR,dR=V((.33,-.02,.68)),V((.33,-.28,.84)),V((-.05,-.8,.5))
    for s,sh,e,w in ((-1,sL,eL,wL),(1,sR,eR,wR)): arm(sh,e,w,.066,coat,skin,5,6+s,.022,.1,.05,upto=.78); torus(e.lerp(w,.76),.066,.017,coat,w-e,k=9)
    g=grip(wL,dL,(1,.05,.12),skin,.78,None,1.05,1.12,-1); st0=g+V((.1,.02,-.015)); st1=g+V((-.32,-.05,.1)); sweep([st0,g,st1],[.017,.018,.014],wood,k=9,n=20,lump=.1); lp=st1+V((.01,-.0,-.05)); chain([st1,lp],.013,iron); lantern(lp,.62,brass,'#ffb04a',8,16,.85,(.3*at,.1*at,1))
    r_=BA@V((0,.29,1.1)); rx=V((-.1,.1,1)); g2=grip(wR,dR,rx,skin,.78,None,1.1,1.12,1); P=[g2-V((0,.02,.36)),g2-V((.0,0,.12)),g2,g2+V((.0,.03,.12)),(V((.62,.05,1.35)) if not at else g2.lerp(r_,.55)+V((.08,-.04,.05))),r_ if at else X((.54,.0,1.42))]; rope(P,.017,rp)
    ell(P[0],(.032,.032,.04),rp,seg=12)
    finish('r_boy',pose,3.35,1.55,16,cx=0,size=600,k=1.0)
if sys.argv[1]=='post': post('r_boy',600)
else: build(sys.argv[1])
