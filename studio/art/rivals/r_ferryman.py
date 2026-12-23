from rl import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(3)
    oil=M('oil','#5a6a4a','#1b2a24','#6d7a45',.35,.42,0,4,.45,wet=.55,streak=.5,streakc='#a9b89a',edge=.7); hatm=M('hat','#77623f','#2b2217','#4c5a34',.35,.5,0,6,.5,wet=.4,edge=.7); under=M('un','#38464c','#141d22',None,0,.7,0,6,.5,streak=.3); skin=M('skin','#a8a690','#5d6358','#7a5a50',.3,.45,0,7,.5,wet=.5,sss=.12); nail=M('nail','#4c4c3e','#22221c',None,0,.35,0,9,.2); lea=M('lea','#5a3c28','#21150e',None,0,.45,0,8,.5,wet=.35,edge=.8); wood=M('wood','#a07c50','#432e1c','#5b6a3a',.35,.6,0,5,.7,st=(3,3,.4),edge=.6,streak=.2,wet=.15); iron=M('iron','#5c676b','#20272b','#8a4a2a',.55,.42,.8,8,.5,edge=.9); brass=M('brass','#c79a4a','#5a3b18','#3f8a78',.4,.35,.75,9,.5,edge=.9,edgec='#ffe9b0'); cop=M('cop','#d08a50','#6b3517','#3f8a78',.35,.3,.7,9,.35,edge=.9,edgec='#ffe0b0'); beard=M('beard','#c3c0a6','#6f7466','#5b6a3a',.3,.6,0,9,.4,st=(3,3,.5),wet=.2); pen=M('pen','#ffb070','#c06a30',None,0,.25,.4,9,.3,emit='#ff9a4a',es=.55); rp=M('rope','#b2945f','#57452c',None,0,.85,0,20,.6); klp=M('kelp','#6d8a3a','#25371f',None,0,.35,0,7,.3,wet=.6); white=M('white','#e4dcc2','#a8987a',None,0,.6,0,8,.4,edge=.4); barn=M('barn','#cfcdb8','#7f8b80','#5b7268',.35,.7,0,16,.5)
    UP=pivot((0,0,1.0),16,-9,0) if at else pivot((0,0,1.0),9,0,0); X=lambda p:UP@V(p); wd=(.2,.12,.06) if at else (0,0,0)
    for s in (-1,1):
        x=s*(.2+.08*at); y=(-.24 if s<0 else .16)*at-.05; sweep([(s*.15,0,1.0),(x,y,.6),(x,y,.35)],[.17,.13,.12],under,lump=.08); boot(s,x,y,lea,.42,0,iron,14,1.3,1.15)
    robe([(1.35,.36,.28,0,0),(1.0,.42,.34,0,.0),(.6,.48,.4,0,.02),(.33,.52,.44,0,.03)],under,10,.06,6,.22,0,9,nu=360,nv=120,wind=wd)
    with grp(UP):
        fuse([ell((0,.05,1.75),(.42,.3,.3)),ell((0,.16,1.95),(.36,.26,.22)),ell((0,.02,1.4),(.36,.28,.35))],under,.035,3)
        cape=robe([(2.14,.16,.16,0,.02),(2.03,.42,.32,0,.07),(1.75,.6,.44,0,.07),(1.25,.7,.52,0,.06),(.72,.8,.6,0,.08)],oil,10,.075,9,.2,.0,10,wind=wd,gap=(.12,.5),nu=520,nv=180)
        robe([(2.18,.2,.19,0,.02),(2.08,.42,.33,0,.06),(1.86,.58,.44,0,.06),(1.68,.63,.48,0,.06)],oil,9,.045,14,.18,0,12,nu=420,nv=90,gap=(.05,.25))
        # pennies sewn all over the cape
        dg=bpy.context.evaluated_depsgraph_get(); 
        for o,n,sd in ((cape,120,1),):
            me=o.data; rs=np.random.RandomState(sd); got=[]; fs=list(me.polygons)
            for q in rs.permutation(len(fs)):
                f=fs[q]; c=f.center; nn=f.normal
                if c.y>.25 or c.z<.85 or c.z>2.0: continue
                if nn.y*(c.y-.07)+nn.x*c.x<0: nn=-nn
                if any((c-g).length<.085 for g in got): continue
                got.append(c.copy()); r=rs.uniform(.026,.036); ax=(nn+V(rs.normal(0,.18,3))).normalized()
                with grp(frame(c+nn*.02,ax)): sweep([(0,0,-.005),(0,0,.005)],r,cop if rs.rand()<.6 else brass,k=14,n=4); torus((0,0,.006),r*.86,.0035,cop,k=5,n=14); ell((0,0,.007),(r*.35,r*.45,.004),brass,seg=8)
                if len(got)>=n: break
        # head: face in the shade of the hat, long wet beard, two pennies for eyes
        hc=V((0,-.2,2.2)); HM=pivot(hc,-15 if not at else -24,0,8)
        with grp(HM):
            head(hc,skin,1.18,1.12,1.35,1.2,1.4,.7 if at else 0,1.0,lid=.3); 
            for s in (-1,1): e=hc+V((s*.0495,-.135,.008)); 
            for s in (-1,1):
                with grp(frame(hc+V((s*.052,-.168,.004)),(s*.12,-1,.05))): sweep([(0,0,-.004),(0,0,.006)],.036,pen,k=18,n=4); torus((0,0,.007),.027,.004,brass,k=5,n=16)
                GL.append((hc+V((s*.05,-.17,.008)),.07,'#ffc27a',.5))
            pt(hc+V((-.1,-.4,-.02)),1.6,'#ffc890',.05); bd=[(hc+V((math.sin(a)*.1,-.05-.075*math.cos(a),-.11-.015*math.cos(a))),V((math.sin(a)*.5,-1,-.1))) for a in np.linspace(-1.5,1.5,13)]+[(hc+V((x,-.14,-.068)),V((x*4,-1,0))) for x in (-.05,-.025,.025,.05)]
            hair(bd,beard,150,.5,.0135,2,(.05,-.12,-1),.045,.03); hair([(hc+V((s*.12,.02+.03*q,.03)),V((s,0,0))) for s in (-1,1) for q in (-1,0,1)],beard,34,.36,.012,5,(0,.0,-1),.03,.02)
            def ht(X_,Y): a=X_*2*np.pi; r=np.interp(Y,[0,.12,.3,.4,.46,.75,1],[.01,.1,.15,.165,.18,.36,.47]); z=np.interp(Y,[0,.12,.3,.4,.46,.75,1],[.3,.295,.2,.1,.075,.035,-.045]); q=ss(.45,1,Y); r=r*(1+.05*fbm(np.stack([np.cos(a)*1.5,np.sin(a)*1.5,Y*2],-1),3,2)); z=z+q*(.05*np.sin(a*2+.6)+.05*fbm(np.stack([np.cos(a)*2,np.sin(a)*2,Y*0+4],-1),3,7))+.03*q*np.cos(a); return np.stack([hc.x+np.sin(a)*r,hc.y+.02-np.cos(a)*r*1.02,hc.z+.055+z],-1)
            sheet(ht,150,70,hatm,True,lambda A,B:~((B>.9)&(vn(np.stack([A*22,A*0,A*0],-1),3)>.45)),.022); wrap(hc+V((0,.02,.15)),(0,0,1),.175,.016,rp,3)
            for i in range(5): kelp(hc+V((.2+.05*i,-.25+.1*i,.07)),R_.uniform(.18,.35),klp,.02,i)
            torus(hc+V((-.1,-.15,.155)),.028,.006,cop,(.4,1,0)); 
    # oar, twice his height, blade broken
    if at: gA,gB=V((-.62,-.72,1.62)),V((.52,-.5,1.98)); d=(gA-gB).normalized(); lo=gB-d*.95; hi=gA+d*.95
    else: gA=V((-.63,-.42,1.38)); d=V((-.045,-.04,1)).normalized(); lo=gA-d*1.36; hi=gA+d*1.78; gB=None
    def oar(lo,hi):
        d=(hi-lo).normalized(); u=(V((0,-1,0)) if abs(d.y)<.8 else V((0,0,1))); sweep([lo,lo.lerp(hi,.35),lo.lerp(hi,.72)],[.036,.042,.044],wood,k=14,n=50,lump=.06)
        b0=lo.lerp(hi,.7); L=(hi-b0).length; n=(u-d*u.dot(d)).normalized(); s=d.cross(n)
        def bl(X_,Y): x=X_*2-1; w=np.interp(Y,[0,.2,.45,.8,1],[.045,.075,.15,.17,.17])
        def fn(X_,Y):
            a=X_*2*np.pi; w=np.interp(Y,[0,.12,.3,.6,1],[.046,.085,.2,.235,.215]); t=np.interp(Y,[0,.3,1],[.044,.036,.02]); br=1-.27*(np.clip(fbm(np.stack([np.sin(a)*3,Y*0,Y*0+2],-1),3,4)*.5+.85*np.sin(a)+.35,0,1.2))*ss(.7,1,Y); return np.array(b0)+(Y*br*L)[...,None]*np.array(d)+(np.sin(a)*w)[...,None]*np.array(s)+(np.cos(a)*t)[...,None]*np.array(n)
        sheet(fn,60,60,wood,True,None,.01); [wrap(lo.lerp(hi,t),d,.05,.013,rp,k) for t,k in ((.655,6),(.3,4))]
        for t in (.79,.84): sweep([b0+d*L*(t-.7)*2.2+s*-.12-n*.0+n*.03,b0+d*L*(t-.7)*2.2+n*.045,b0+d*L*(t-.7)*2.2+s*.12+n*.03],.012,iron,flat=(.4,1.6),up=tuple(n)); sheet(lambda X_,Y:fn(X_,.42+.2*Y)*1.0+np.array(n)*.006*np.sign(np.cos(X_*2*np.pi))[...,None],60,16,white,True,lambda X_,Y:fbm(np.stack([X_*14,Y*5,Y*0],-1),3,8)>-.28,.008)
        for i in range(0): sweep([b0+d*L*(.88+.02*i)+s*(-.12+.055*i),b0+d*L*(1.02+.05*(i%2))+s*(-.13+.06*i)+n*.01],[.014,.002],wood,k=5,n=5)
        return d,n,s
    d,n,s_=oar(lo,hi)
    # lantern from the oar
    q=lo.lerp(hi,.63) if not at else lo.lerp(hi,.8); a=q+n*.05; e=q+V((-.2,-.12,.1)) if not at else q+V((-.02,-.08,-.06)); sweep([a,a.lerp(e,.6)+V((0,0,.05)),e,e+V((-.02,0,-.05))],[.016,.014,.012,.01],iron); lp=e+V((-.02,0,-.12)); chain([e+V((-.02,0,-.02)),lp],.016,iron); lantern(lp,.5,brass,'#ffb04a',8,14,.8,(.35*at,0.1*at,1))
    # arms out from under the cape
    sL,sR=X((-.46,.03,1.9)),X((.46,.03,1.9))
    if at: eL=V((-.82,-.3,1.5)); wL=gA+V((.06,.17,-.05)); eR=V((.84,-.1,1.62)); wR=gB+V((.1,.19,-.04))
    else: eL=V((-.8,-.02,1.52)); wL=gA+V((.12,.18,.03)); eR=V((.62,.0,1.38)); wR=V((.56,-.42,1.16))
    arm(sL,eL,wL,.14,oil,skin,6,4,.03,.12,.09,upto=.72); wrap(eL.lerp(wL,.85),wL-eL,.066,.013,rp,4); grip(wL,gA-wL,d,skin,1.35,nail,1.2,1.12,-1)
    arm(sR,eR,wR,.14,oil,skin,6,5,.03,.12,.09,upto=.72); wrap(eR.lerp(wR,.85),wR-eR,.066,.013,rp,4)
    if at: grip(wR,gB-wR,d,skin,1.35,nail,1.2,1.12,1)
    else: # palm out for the fare
        hand(wR,V((-.25,-1,.1)),V((0,-.2,1)),skin,1.35,.4,nail,.3,-1,r=1.12); c=wR+V((-.06,-.24,.05)); [sweep([c+V((.03*i-.02,.02*i,.012*i)),c+V((.03*i-.02,.02*i,.012*i+.01))],.035,cop,k=14,n=4) for i in range(3)]
    # belt purse, rope, barnacles
    pr=X((.2,-.46,1.0)); 
    a=np.linspace(0,6.6,40); rope([X((math.sin(q)*.47,.02-math.cos(q)*.4,1.14+.02*math.sin(q*3))) for q in a],.026,rp); 
    q=fuse([ell(pr+V((0,0,-.04)),(.11,.08,.12)),ell(pr+V((0,0,.08)),(.05,.04,.05))],lea,.014,3); wrap(pr+V((0,0,.06)),(0,0,1),.05,.01,rp,3); sweep([pr+V((0,0,.1)),X((.16,-.4,1.14))],.012,rp)
    barnacles(cape,60,.035,barn,lambda p,n:p[2]<1.25,4,2.4,.0)
    for i in range(6): kelp(X((R_.uniform(-.4,.4),-.44,1.7)),R_.uniform(.25,.5),klp,.024,i+20)
    finish('r_ferryman',pose,3.35,1.55,20,cx=-.1 if not at else -.1,size=600,k=.95)
if sys.argv[1]=='post': post('r_ferryman',600)
else: build(sys.argv[1])
