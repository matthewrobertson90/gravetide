from r2 import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(17); C='#8ff0c8'
    dress=M('dress','#8aa3ae','#2c3f4a','#6d6a3a',.35,.6,0,4,.5,streak=.45,streakc='#a9b2a4',edge=.7,wet=.3,grime=.6); ap=M('ap','#a58c62','#4a3822','#4f6a4a',.3,.7,0,5,.5,streak=.4,streakc='#3a3024',edge=.7); shawl=M('shawl','#8a5a70','#33202f','#3f5a50',.3,.7,0,6,.6,streak=.3,edge=.8,wet=.2); red=M('red','#cf4f38','#6b1c18','#7d6a4a',.25,.6,0,6,.45,streak=.35,streakc='#e0b89a',edge=.7,wet=.2); skin=M('skin','#c9b79a','#77695a','#8a5a50',.35,.42,0,7,.5,wet=.5,sss=.15); nail=M('nail','#6b6a58','#2d2d26',None,0,.3,0,9,.2); hairm=M('hair','#c9c4b4','#5a5a56',None,0,.4,0,9,.4,wet=.6)
    cord=M('cord','#ecd9a4','#a3854e',None,0,.8,0,12,.3,edge=.3); cord2=M('cord2','#b5a36a','#5d5230',None,0,.8,0,12,.3,edge=.4); cork=M('cork','#e0733f','#8a2f1c','#d9c8a0',.2,.5,0,8,.5,edge=.9,wet=.2); lead=M('lead','#8f9da2','#3a464b',None,0,.35,.75,9,.6,edge=1,edgec='#f0f8f8'); bone=M('bone','#f2e4c2','#a88f66',None,0,.4,0,7,.4,wet=.2); lea=M('lea','#5a3c28','#21150e',None,0,.45,0,8,.5,wet=.35,edge=.8); klp=M('kelp','#6d8a4a','#22331f',None,0,.32,0,6,.35,wet=.7,edge=.6); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); rp=M('rope','#c2a368','#5d4a2e',None,0,.85,0,20,.6)
    def flt(p,s=1,ax=(0,0,1),big=0): # cork float or lead weight threaded on a line
        ax=U(ax); p=V(p)
        if big: ell(p,(.05*s,.05*s,.062*s),cork,rot=tuple(ax.to_track_quat('Z','Y').to_euler()),seg=16); torus(p,.049*s,.007*s,cord,ax,k=6,n=18)
        else: sweep([p-ax*.045*s,p,p+ax*.045*s],[.022*s,.034*s,.022*s],lead,k=9,n=8,lump=.15)
    wd=(.06,.12,.04) if at else (0,0,0); UP=pivot((0,0,1.0),-2,4,-6) if at else pivot((0,0,1.0),8,0,0); X=lambda p:UP@V(p)
    for s in (-1,1): boot(s,s*.17+(s*.1 if at else 0),(-.2 if s<0 else .12)*at-.12,lea,.26,0,rp,16,.98,.95)
    robe([(1.18,.24,.2,0,0),(1.0,.32,.27,0,0),(.6,.42,.36,0,.01),(.13,.55,.47,0,.03)],dress,13,.075,3,.16,.02,11,wind=wd,nu=480,nv=160)
    robe([(1.2,.25,.21,0,-.01),(.9,.36,.32,0,-.01),(.4,.46,.42,0,-.02)],ap,6,.05,9,.3,.02,8,wind=wd,nu=360,nv=120,gap=None,keep2=lambda A,B:np.abs(A-.5)>.0) if 0 else None
    # nets she cannot get out of: thrown over the skirt, dragging behind
    def skirtnet(r0,z0,z1,sd,r1):
        def f(A,B): a=A*2*np.pi; r=r0+(r1-r0)*B+.05*np.sin(a*5+sd)*B; z=z0+(z1-z0)*B-.1*np.sin(a*2+sd)*(.3+B); return np.stack([np.sin(a)*r,-np.cos(a)*r*.88,np.maximum(z,.02)],-1)
        return f
    f1=skirtnet(.33,1.2,.42,1,.58); net(f1,34,10,cord2,.0085,True,lambda A,B:vn(np.stack([A*8,B*4,A*0],-1),4)<.55)
    f2=skirtnet(.34,1.1,.66,4,.52); net(f2,26,6,cord,.009,True,lambda A,B:vn(np.stack([A*7,B*4,A*0],-1),9)<.45)
    for i in range(12): a=i/12+.02; p=f1(np.array([a]),np.array([1.0]))[0]; flt(p+np.array([0,-.02,0]),1.15,(1,0,.3) ,i%3==0)
    for i in range(7): a=(-1.4+i*.47)/6.283; p=f2(np.array([a%1]),np.array([1.0]))[0]; flt(p+np.array([0,-.03,0]),.95,(1,0,.2),1)
    with grp(UP):
        q=fuse([ell((0,.02,1.2),(.25,.2,.2)),ell((0,.04,1.45),(.29,.23,.24)),ell((0,.12,1.62),(.25,.2,.16))],None,.03,3); paint(q,dress); robe([(1.66,.3,.24,0,.02),(1.4,.33,.27,0,0),(1.16,.27,.23,0,0)],dress,7,.03,6,0,0,nu=260,nv=70)
        wrap((0,0,1.16),(0,0,1),.27,.02,rp,2,flat=(1,.86)); 
        robe([(1.8,.13,.13,0,.02),(1.7,.31,.25,0,.03),(1.52,.42,.33,0,.03),(1.3,.45,.36,0,.02)],shawl,10,.05,11,.42,.03,15,gap=(.12,.5),nu=420,nv=90)
        def sf(A,B): a=(A-.5)*5.2; r=np.interp(B,[0,1],[.24,.46]); z=np.interp(B,[0,1],[1.76,1.36]); return np.stack([np.sin(a)*r,.02-np.cos(a)*r*.84,z],-1)
        net(sf,24,6,cord2,.007,False,None)
        for i in range(8): a=-2+i*.57; flt((math.sin(a)*.47,.02-math.cos(a)*.41,1.33),.8,(1,0,0),i%2)
        # head pushed forward on a bent neck, red headscarf, bun full of netting needles
        hc=V((0,-.2,1.99)) if not at else V((0,-.27,1.86)); sweep([(0,.02,1.66),hc+V((0,.04,-.12))],[.09,.062],skin); HM=pivot(hc,-6 if not at else -14,4,-4 if not at else 10)
        with grp(HM):
            head(hc,skin,1.3,.8,1.75,1.45,1.15,.85 if at else .0,1.3,lid=.3 if at else .5,eye='#a8ffdc',lit=5 if at else 2.8,eyecol='#dfe6cf'); ell(hc+V((0,-.09,-.165)),(.03,.04,.028),skin)
            for k in (-1,1): GL.append((hc+V((k*.055,-.165,.008)),.12,C,.8))
            sc=fuse([ell(hc+V((0,.035,.055)),(.168,.182,.16)),ell(hc+V((0,.09,-.05)),(.13,.11,.13)),ell(hc+V((0,.0,-.15)),(.085,.09,.05))],None,.013,4); cut(sc,ell(hc+V((0,-.17,-.03)),(.12,.18,.142))); disp(sc,.03,.07); paint(sc,red)
            sweep([hc+V((math.sin(a)*.137,-.115*math.cos(a)-.0,.045+.108*math.cos(a))) for a in np.linspace(-1.75,1.75,16)],.017,red,k=8,lump=.2)
            for s in (-1,1): sweep([hc+V((0,-.09,-.19)),hc+V((s*.07,-.12,-.2)),hc+V((s*.13,-.1,-.27))],[.016,.034,.022],red,n=20,flat=(.4,1),up=(0,-1,0),lump=.2,seed=s+2)
            hair([(hc+V((k*.085,-.1,.09)),V((k*.5,-.6,0))) for k in (-1,1)],hairm,16,.2,.006,3,(0,-.05,-1),.05,.02)
            b=hc+V((0,.11,.19)); 
            for j in range(3): torus(b+V((0,0,.035*j)),.085-.018*j,.036,hairm,(.1*j,.2,1),k=9,n=24)
            for j,a in enumerate((-.95,-.3,.45,1.05)): d=V((math.sin(a),-.1,math.cos(a))); p=b-d*.1; u=V((0,-1,0)); v=d.cross(u).normalized(); sweep([p,p+d*.2,p+d*.4,p+d*.5],[.014,.029,.032,.004],bone,k=8,n=22,flat=(.35,1),up=u); [torus(p+d*.39,.018,.005,bone,u,d,k=5,n=12)]
    # endless arms
    if at: AR=[(s,V((s*.3,.04,1.72)),V((s*.76,-.06,1.86+.06*s)),V((s*.88,-.4,2.32-.03*s)),V((s*.1,-.45,1)),V((-s*.3,-1,-.3))) for s in (-1,1)]
    else: AR=[(-1,V((-.32,-.02,1.6)),V((-1.0,.0,1.78)),V((-.88,-.58,1.42)),V((-.1,-.3,1)),V((.9,-.6,.1))),(1,V((.32,-.02,1.6)),V((1.02,.0,1.62)),V((.88,-.56,1.24)),V((.1,-.3,1)),V((-.9,-.6,.1)))]
    for s,sh,e,w,d,pn in AR:
        sh=X(sh) if 0 else sh; sweep([sh,e,w],[.062,.046,.033],skin,lump=.1); sleeve([sh+(sh-e)*.1,sh.lerp(e,.4),sh.lerp(e,.78)],[.12,.13,.105],dress,4,.022,.07,3+s,.0,nu=150,nv=50); q=sh.lerp(e,.78); torus(q,.082,.024,dress,e-sh,k=8,n=24)
        wrap(e.lerp(w,.55),w-e,.047,.008,cord,4,seed=s); hand(w,d,pn,skin,1.5,.2 if not at else .5,nail,.8 if not at else .5,(1 if s<0 else -1),r=.95)
    if not at:
        a_,b_=AR[0][3]+U(AR[0][4])*.24,AR[1][3]+U(AR[1][4])*.24
        # cat's cradle: diamonds stretched from finger to finger, the rest of the net hanging in a belly
        def cf(A,B):
            top=np.array(a_)*(1-A)[...,None]+np.array(b_)*A[...,None]; w_=1-.26*B*(1-.25*B); x=(A-.5)*np.linalg.norm(np.array(b_)-np.array(a_))*w_; sag=.1*(1-(2*A-1)**2); z=top[...,2]-sag-B*(.16+.5*(1-(2*A-1)**2)**.8); y=top[...,1]-.1*np.sin(B*3)-.05; return np.stack([x,y,z],-1)
        n,m=13,6
        for i in range(-m,n+1):   # two families of crossing cords make diamonds
            for sg in (1,-1):
                P=[]
                for t in np.linspace(0,1,14):
                    u=(i+t*m)/n; u=u if sg>0 else 1-u
                    if -.001<=u<=1.001: P.append(cf(np.array([u]),np.array([t]))[0])
                if len(P)>2: sweep(P,.0105,cord,k=6,n=len(P)*4)
        ed=[cf(np.array([u]),np.array([0.]))[0] for u in np.linspace(0,1,16)]; rope(ed,.014,cord); lo=[cf(np.array([u]),np.array([1.]))[0] for u in np.linspace(0,1,20)]; rope(lo,.015,cord); 
        for u in (0.,1.): rope([cf(np.array([u]),np.array([t]))[0] for t in np.linspace(0,1,8)],.012,cord)
        for i in range(9): p=cf(np.array([(i+.5)/9]),np.array([1.]))[0]; flt(p+np.array([0,-.01,-.035]),1.3,(0,0,1) if i%2==0 else (1,0,0),i%2)
        for i in range(6): p=cf(np.array([(i+.5)/6]),np.array([0.]))[0]; flt(p+np.array([0,-.02,.0]),.95,(1,0,0),1)
        for s,(aa,h) in ((-1,(a_,AR[0])),(1,(b_,AR[1]))): # loops round the fingers
            for j in range(3): sweep([V(aa)+V((0,-.02,.05-.05*j)),V(aa)+V((-s*.16,-.05,-.02-.06*j)),V(aa)+V((-s*.34,-.06,-.13-.05*j))],.008,cord,k=6)
        sweep([V(a_)+V((0,0,.03)),V((0,-.72,1.36)),V(b_)+V((0,0,-.08))],.0085,cord,k=6,n=40); sweep([V(a_)+V((0,0,-.08)),V((0,-.74,1.38)),V(b_)+V((0,0,.05))],.0085,cord,k=6,n=40)
    else:
        # the throw: a round cast net opening over her head like a sea creature, weights flying
        c=np.array((-.0,-.6,2.6)); ax=np.array(U((-.16,-.86,.5))); u=np.array(U((1,0,-.13))); v=np.cross(ax,u); v=v/np.linalg.norm(v); n,mr=22,7
        def nf(a,t): # flung unevenly: high on her right, lagging on her left, hem scalloped between the weights
            w_=float(vn(np.array([math.cos(a)*1.3+t*.5,math.sin(a)*1.3,t*1.4]),7)); w2=float(vn(np.array([math.cos(a)*2.6,math.sin(a)*2.6,t*2.5]),3)); r=t*(1+.16*w_+.07*w2)*(1-.07*t**6*(.5+.5*math.cos(a*n))); d=.42*(1-t**1.7)-.3*t**2*w_; off=(1-t)*.22
            return c+u*(math.cos(a+w2*.1*t)*r*1.02+off)+v*(math.sin(a+w2*.1*t)*r*.47-off*.3)-ax*d
        for i in range(n):
            for sg in (1,-1): P=[nf(2*math.pi*(i+sg*t*3.4)/n,t) for t in np.linspace(.1,1,16)]; sweep(P,[.0108]*16,cord,k=6,n=52)
        for t,r in ((.1,.012),(1.,.017)): sweep([nf(a,t) for a in np.linspace(0,2*math.pi,60)],r,cord,k=7,n=150)
        for i in range(n): a=2*math.pi*(i+.5)/n; p=nf(a,1.); o=(p-c); o/=np.linalg.norm(o); q=p+o*.075; (abs(p[0]-.05)<.3 and o[2]<0) or (sweep([p,q],.006,cord,k=5,n=4),flt(q+o*.03,1.35,o,i%2))
        for s in (-1,1): w=AR[(s+1)//2][3]+U(AR[(s+1)//2][4])*.16; best=min((nf(a,t) for a in np.linspace(0,6.28,60) for t in (.4,.6,.8)),key=lambda q:(q-np.array(w)).dot(q-np.array(w))); rope([tuple(w),tuple((np.array(w)+best)/2+np.array([0,0,.03])),tuple(best)],.014,cord)
        w=AR[1][3]; rope([tuple(nf(0,.1)),(.1,-.45,2.2),(.45,-.4,2.05),(.62,-.45,1.5),(.5,-.5,1.0),(.62,-.45,.6)],.013,cord)
    bs=[o for o in bpy.data.objects if o.name.startswith('robe')]; barnacles(bs[0],50,.03,barn,lambda p,n:p[2]<.5 and p[1]<.2,3,3,.0)
    for i in range(9): a=-1.3+i*.33; kelp((math.sin(a)*.4,-math.cos(a)*.36,.95),R_.uniform(.25,.5),klp,.022,i+30)
    finish('netter',pose,3.5,1.66,14,cx=0,k=1.05)
if sys.argv[1]=='P': post('netter',.9)
else: build(sys.argv[1])
