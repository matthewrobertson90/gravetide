from rk import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(3); m=mats(); wk=M('wk','#a88a5a','#3f2d1a','#56683c',.45,.55,0,5,.4,edge=.75,wet=.35,streak=.25); wk2=M('wk2','#74502e','#26180e','#4a5a36',.4,.5,0,5,.4,edge=.8,wet=.35); jer=M('jer','#33505c','#101e26','#4a5a3a',.3,.75,0,7,.5,edge=.7,streak=.3,wet=.15); tr=M('tr','#22333a','#0b1418','#3a4a30',.4,.5,0,6,.5,edge=.6,wet=.35); dk=m['dark']; white=M('wh','#ded8c0','#8f8a74',None,0,.5,0,9,.4,st=(3,3,.5),wet=.3)
    # pose: he stoops under the load, and straightens to throw
    if at: hip=V((.08,.05,.88)); ch=V((.06,-.12,1.36)); hc=V((.02,-.42,1.66)); TW=pivot((.08,.2,1.3),-14,17,0); shL,shR=V((-.4,-.12,1.56)),V((.48,-.12,1.56))
    else: hip=V((.02,.08,.84)); ch=V((0,-.22,1.18)); hc=V((-.03,-.62,1.3)); TW=pivot((0,.1,1.3),4,-6,0); shL,shR=V((-.46,-.2,1.34)),V((.46,-.2,1.34))
    for s in (-1,1):
        x=s*(.27+.03*at); y=(-.2 if s<0 else .1)*(1+.1*at); sweep([hip+V((s*.17,0,.02)),(x*(1.0),y*.7-.02,.58),(x,y,.36)],[.2,.15,.14],tr,lump=.1); boot(s,x,y,m['lea'],.42,0,m['iron'],16,1.4,1.2)
    # broad back, jersey, oilskin apron
    q=fuse([ell(hip,(.36,.28,.26)),ell(ch,(.46,.33,.34)),ell(ch.lerp(hip,.5)+V((0,-.06,0)),(.42,.34,.32)),ell(ch+V((0,.16,.14)),(.44,.28,.24))],None,.028,3); disp(q,.05,.12); paint(q,jer)
    A=ch+V((0,-.03,.17)); robe([(A.z,.3,.31,A.x,A.y),(ch.z-.08,.44,.37,ch.x,ch.y),(hip.z,.5,.45,hip.x-.02,hip.y-.1),(.5,.55,.5,hip.x-.05,hip.y-.1),(.24,.58,.53,hip.x-.05,hip.y-.1)],m['oil'],7,.045,5,.2,0,9,nu=340,nv=130,keep2=lambda U,W:np.abs(U-.0)*0+np.minimum(U,1-U)<.22+.1*W if 0 else np.abs(U-.5)<.25+.09*W)
    for s in (-1,1): sweep([A+V((s*.2,-.27,.02)),ch+V((s*.33,-.1,.34)),ch+V((s*.3,.2,.3))],.035,m['lea'],flat=(.35,1.3),up=(0,-1,.5),k=8)
    rope([hip+V((math.sin(q)*.49,-.09-math.cos(q)*.44,.1+.02*math.sin(q*3))) for q in np.linspace(0,6.6,40)],.028,m['rope'])
    q=hip+V((.24,-.52,.04)); sweep([q,q+V((.02,-.02,-.2))],[.02,.016],m['wood'],k=8); sweep([q+V((.02,-.02,-.18)),q+V((.03,-.02,-.36))],[.03,.004],m['iron'],flat=(.3,1),up=(0,-1,0))
    for i in range(3): p=hip+V((-.2-.09*i,-.5+.05*i,.02-.04*i)); ell(p+V((0,0,-.09)),(.06,.06,.075),m['coral'] if i!=1 else white); sweep([p+V((0,0,.08)),p],.008,m['rope'],k=6)
    # head: knitted cap, sea-white side whiskers, eyes like two harbour lights
    HM=pivot(hc,-16 if at else 2,0,10)
    with grp(HM):
        sweep([hc+V((0,.2,-.16)),hc+V((0,.05,-.04))],[.17,.13],m['skin']); head(hc,m['skin'],1.42,1.3,1.6,1.25,1.5,1.0 if at else .1,1.2,lid=.15,eye='#ffb04a',lit=5,eyecol='#ffd890',mouthdark=m_maw())
        for s in (-1,1): GL.append((hc+V((s*.06,-.2,.01)),.13,'#ffc877',.7))
        hair([(hc+V((s*(.155-.025*q),-.02-.05*q,-.02-.045*q)),V((s*.8,-.5,0))) for s in (-1,1) for q in range(4)],white,90,.24,.013,4,(0,-.1,-1),.05,.03); hair([(hc+V((x,-.13,-.19-.03*at)),V((0,-1,0))) for x in (-.09,-.05,0,.05,.09)],white,46,.24,.012,8,(0,-.15,-1),.05,.03)
        def cp(X_,Y): a=X_*2*np.pi; r=np.interp(Y,[0,.2,.5,.8,1],[.005,.12,.185,.2,.195]); z=np.interp(Y,[0,.2,.5,.8,1],[.33,.31,.2,.09,.05]); f=.008*np.cos(a*24)*ss(.1,.4,Y); return np.stack([hc.x+np.sin(a)*(r+f)+.05*(1-Y),hc.y+.02-np.cos(a)*(r+f),hc.z+z],-1)
        sheet(cp,200,40,m['knitr'],True,None,.02); [torus(hc+V((0,.02,.05+.035*i)),.205,.024,m['knitr'],(0,0,1),k=8,n=40) for i in range(2)]; ell(hc+V((.07,.02,.35)),(.05,.05,.045),m['knitr'])
    pt(hc+V((-.15,-.55,.05)),2.6,'#ffd8a8',.08)
    # the tower
    with grp(TW):
        T=[((.03,.24,1.26),.56,.44,(-4,4,0)),((-.07,.25,1.77),.5,.42,(3,-10,40)),((.09,.24,2.25),.46,.4,(-2,13,80)),((-.03,.25,2.7),.38,.36,(4,-15,20))]
        CL=[[(-1.0,.55,.24),(1.2,.5,.2)],[(-.35,.5,.27),(1.3,.6,.22)],[(-1.3,.5,.23),(.45,.45,.25)],[(-.2,.5,.2),(1.4,.55,.2)]]
        for i,(p,R,h,r) in enumerate(T): pot(rotM(p,*r),R,h,wk,wk2,m['rope'],dk,i+1,19,[(a-math.radians(r[2]),t,z) for a,t,z in CL[i]],m['coral'])
        for s in (-1,1): rope([(s*.2,-.28,1.3),(s*.38,-.3,1.7),(s*.33,-.2,2.2),(s*.2,-.12,2.7),(0,.25,3.1)],.022,m['rope'])
        for i,(x,z) in enumerate(((.5,1.72),(.56,1.52),(-.5,2.1),(.44,2.3))): sweep([(x*.8,-.12,z+.16),(x,-.16,z)],.01,m['rope'],k=6); ell((x,-.17,z-.08),(.075,.075,.095),[m['coral'],white][i%2]); torus((x,-.17,z-.08),.077,.012,white if i%2==0 else m['coral'])
        for i in range(9): kelp((R_.uniform(-.42,.42),-.24,R_.uniform(1.5,2.5)),R_.uniform(.25,.5),m['kelp'],.03,i)
    # arms, long as oars; the held pot
    if at:
        PM=rotM((-.36,-.42,2.32),24,-20,0); pc=PM@V((0,0,.2)); wL,wR=V((-.86,-.42,2.36)),V((.2,-.46,2.3)); eL,eR=V((-.92,-.3,1.86)),V((.66,-.36,1.92)); pot(PM,.46,.5,wk,wk2,m['rope'],dk,9,19,[(-.7,.5,.3),(.25,.45,.34),(.95,.6,.28)],m['coral'])
        for s,sh,e,w in ((-1,shL,eL,wL),(1,shR,eR,wR)): arm(sh,e,w,.15,jer,m['skin'],5,6+s,.03,.05,.03,upto=.42); sweep([e,e.lerp(w,.5),w],[.1,.095,.07],m['skin'],lump=.1); hand(w,(V((.25,-.1,1))if s<0 else V((-.35,-.1,1))),V((-s,0,.1)),m['skin'],1.65,.35,m['nail'],.4,s,r=1.25)
    else:
        wL=V((-1.0,-.5,.86)); eL=V((-.88,-.2,1.12)); wR=V((.6,-.56,.86)); eR=V((.86,-.12,1.02)); pot(rotM((-1.03,-.54,.2),0,5,0),.38,.42,wk,wk2,m['rope'],dk,9,17,[(-.5,.5,.3),(.55,.55,.27)],m['coral'])
        arm(shL,eL,wL,.15,jer,m['skin'],5,5,.03,.05,.03,upto=.4); sweep([eL,eL.lerp(wL,.5),wL],[.1,.095,.07],m['skin'],lump=.1); g=grip(wL,V((-.08,-.2,-1)),(1,0,0),m['skin'],1.8,m['nail'],1.2); torus(V((-1.03,-.54,.72)),.1,.02,m['rope'],(0,1,0),(0,0,1),(1.1,1))
        arm(shR,eR,wR,.15,jer,m['skin'],5,7,.03,.05,.03,upto=.4); sweep([eR,eR.lerp(wR,.5),wR],[.1,.095,.07],m['skin'],lump=.1); hand(wR,V((-.3,-.7,-.6)),V((-.6,.4,-.4)),m['skin'],1.4,.6,m['nail'],.35,1,r=1.25)
    finish('potter',pose,3.95,1.7,18,cx=-.1,k=1.0)
run('potter',build)
