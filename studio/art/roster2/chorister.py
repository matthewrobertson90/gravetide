from r2 import *
def chead(c,skin,dark,s,open_,glowm,lipm,teeth):
    """round drowned singer's head, faces -Y; the mouth is a perfect lit O"""
    P=lambda x,y,z:c+V((x,y,z))*s; q=lambda *r:tuple(a*s for a in r); mz=-.062-.018*open_; mr=.036+.026*open_
    L=[ell(P(0,.02,.05),q(.122,.135,.118)),ell(P(0,-.03,-.045),q(.104,.1,.1)),ell(P(0,-.05,-.115-.035*open_),q(.066,.06,.04)),ell(P(0,-.075,mz),q(mr+.024,.05,mr+.022))]
    for k in (-1,1): L+=[ell(P(k*.07,-.078,-.03),q(.042,.034,.034)),ell(P(k*.05,-.112,.052),q(.042,.02,.014),rot=(0,k*-.5,0)),ell(P(k*.124,.02,.0),q(.018,.03,.04))]
    L+=[sweep([P(0,-.112,.05),P(0,-.142,.015),P(0,-.148,-.002)],[.012*s,.014*s,.019*s])]
    h=fuse(L,None,.0085*s,3); cut(h,*[ell(P(k*.05,-.135,.022),q(.031,.034,.021),rot=(0,k*-.35,0)) for k in (-1,1)],ell(P(0,-.14,mz),q(mr,.09,mr*1.12))); disp(h,.016*s,.05*s); paint(h,skin)
    for k in (-1,1): # blind wet eyes under heavy lids
        ell(P(k*.048,-.1,.02),q(.027,.02,.02),dark,seg=18); sweep([P(k*.02,-.118,.018),P(k*.05,-.13,.03),P(k*.08,-.108,.014)],[.005*s,.0085*s,.004*s],skin,k=8); ell(P(k*.048,-.119,.017),q(.008,.004,.008),glowm,seg=10); GL.append((P(k*.048,-.13,.018),.05*s,'#ffd890',.35))
        sweep([P(k*.05,-.128,.0),P(k*.064,-.122,-.04),P(k*.07,-.1,-.1)],[.005*s,.004*s,.002*s],dark,k=6)
    torus(P(0,-.113,mz),mr*s*1.05,.0062*s,lipm,(0,-1,.03),s=(1,1.12),k=10,n=36); ell(P(0,-.045,mz),q(mr*.93,.02,mr*1.03),glowm,seg=24)
    for i in range(7): a=(i-3)*.33; x=math.sin(a)*mr*.82; sweep([P(x,-.118,mz+math.cos(a)*mr*.98),P(x*.95,-.12,mz+math.cos(a)*mr*.98-.016)],[.0072*s,.0045*s],teeth,k=7,n=4)
    return h,P(0,-.12,mz),mr*s
def build(pose):
    start(); at=pose=='a'; R_=random.Random(5); C='#ffc06a'
    linen=M('linen','#fbf3e0','#b9b4a2','#8f9a80',.18,.7,0,5,.4,streak=.25,streakc='#8d8872',edge=.5,edgec='#fff8e6',wet=.2,grime=.5); cass=M('cass','#74303a','#1f0d16','#2f4648',.35,.55,0,4,.5,streak=.45,streakc='#b9a088',edge=.7,wet=.35); skin=M('skin','#c3d0c4','#6d8a8a','#7d6a76',.22,.36,0,7,.4,wet=.7,sss=.18,edge=.4); dark=M('dk','#141c22','#06090c',None,0,.15,0,8,.1,wet=1,edge=0); lip=M('lip','#b08f90','#5f4650',None,0,.25,0,9,.2,wet=1); bone=M('bone','#f1e6cf','#a89470',None,0,.35,0,9,.3,wet=.4); hairm=M('hair','#4a3c34','#15100f',None,0,.25,0,9,.5,wet=1,edge=.9,edgec='#c0b096')
    sho=M('sho','#dcd8cc','#6a6f72','#8a7a92',.4,.4,0,7,.7,wet=.5,streak=.4,streakc='#7a7f82',edge=.8,grime=.6); shi=M('shi','#f3ece2','#a9b4bc','#c9a9c0',.4,.16,0,4,.3,wet=1,edge=.5,grime=.6); klp=M('kelp','#6f8a45','#22331f',None,0,.32,0,6,.35,wet=.7,edge=.6); leaf=pageM('leaf','#a9b06a','#4f5f38',ink='#1c2416',dens=9); gold=M('gold','#d9a64c','#5f3f1a','#3f8a78',.35,.3,.8,9,.4,edge=.9,edgec='#ffe9b0'); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); G=glow('#ffb03c',6 if at else 3.2)
    wd=(.1,.12,.05) if at else (0,0,0)
    for s in (-1,1): # bare drowned feet
        q=fuse([ell((s*.13,-.3,.05),(.06,.12,.045)),ell((s*.13,-.2,.09),(.05,.06,.07))]+[ell((s*.13+(i-2)*.024,-.42+.012*abs(i-1.5),.032),(.017,.03,.02)) for i in range(5)],None,.012,2); paint(q,skin)
    robe([(.98,.19,.15,0,0),(.75,.27,.23,0,0),(.35,.36,.31,0,.01),(.06,.44,.39,0,.02)],cass,11,.06,3,.12,0,12,wind=wd,nu=460,nv=150)
    # surplice: bell of old linen with a dagged hem
    def hem(A,B): return B<1-.07*np.abs(np.sin(A*2*np.pi*9))
    robe([(1.14,.12,.11,0,0),(1.06,.24,.18,0,0),(.9,.29,.24,0,0),(.66,.37,.31,0,.01),(.42,.47,.4,0,.02)],linen,9,.06,7,.02,.0,12,wind=wd,nu=560,nv=170,keep2=hem)
    # arms: wide angel sleeves
    for s in (-1,1):
        sh=V((s*.2,0,1.02))
        if at: e=V((s*.46,-.04,.98)); w=V((s*.7,-.2,1.12)); d=V((s*.6,-.3,.55)); pn=V((-s*.1,-1,.6))
        else: e=V((s*.4,-.12,.74)); w=V((s*.27,-.44,.72)); d=V((-s*.3,-.55,.35)); pn=V((-s*.5,.1,.9))
        sweep([sh,e,w],[.062,.05,.034],skin); sleeve([e.lerp(sh,.35),e.lerp(w,.35),e.lerp(w,.62),e.lerp(w,.84)],[.07,.075,.08,.085],cass,6,.012,.02,4+s,.0,nu=130,nv=50); sleeve([sh+(sh-e)*.15,sh.lerp(e,.55),e,e.lerp(w,.4),e.lerp(w,.72)],[.1,.12,.14,.16,.18],linen,5,.022,.4 if at else .2,9+s,.0,nu=240,nv=100)
        hand(w,d,pn,skin,.92,.2 if at else .55,None,.75 if at else .2,-s,r=.88)
    # head
    s_=1.72; hc=V((0,-.06,1.47)); HM=pivot(V((0,.02,1.2)),2,5,0)
    if at: HM=pivot(V((0,.03,1.26)),-45,-7,4)
    with grp(HM):
        h,mp,mr=chead(hc,skin,dark,s_,1.7 if at else .7,G,lip,bone)
        cap=fuse([ell(hc+V((0,.035,.085))*s_,tuple(q*s_ for q in (.133,.143,.108))),ell(hc+V((0,.09,.0))*s_,tuple(q*s_ for q in (.12,.085,.11)))],None,.014,2); cut(cap,ell(hc+V((0,-.16,-.03))*s_,tuple(q*s_ for q in (.13,.12,.125)))); disp(cap,.02,.05); paint(cap,hairm)
        for i in range(44): a=-2.3+i*4.6/43; b=hc+V((math.sin(a)*.03,.03-math.cos(a)*.03,.198))*s_; m=hc+V((math.sin(a)*.128,.02-math.cos(a)*.142,.135))*s_; e=hc+V((math.sin(a)*.142,.02-math.cos(a)*.15,.072-.075*ss(.9,1.6,abs(a))+R_.uniform(-.045,.018)))*s_; sweep([b,b.lerp(m,.55)+V((0,0,.028)),m,e],[.006,.012,.014,.004],hairm,k=6,n=18)
    mp=HM@mp; md=(HM.to_3x3()@V((0,-1,-.03))).normalized(); GL.append((mp+md*.05,.3 if not at else .5,C,.95)); pt(mp+md*(.34 if not at else .42),3.0 if not at else 11,C,.05); sweep([(0,.02,1.05),(0,.03,1.2)],[.085,.075],skin)
    # ruff of oyster shells, two tiers like a dinner plate
    rc=V((0,.0,1.13)); lift=.5 if at else .02
    for tier,(n,L,z,li) in enumerate(((11,.5,-.03,lift-.12),(9,.34,.03,lift+.12))):
        for i in range(n):
            a=(i+.5*tier)/n*2*math.pi+.1; d=V((math.sin(a),-math.cos(a),li+R_.uniform(-.1,.1)-(.34 if not at else .5)*math.cos(a))); p=rc+V((math.sin(a)*.09,-math.cos(a)*.08,z)); shell(p,d,(0,0,1),L*R_.uniform(.88,1.1)*(1.06 if at else 1),shi if (i+tier)%3 else sho,i*3+tier*50,.2,.82,1.5)
    for i in range(8): a=-1.4+i*.4; ell(rc+V((math.sin(a)*.16,-math.cos(a)*.15,.075+.05*at)),(.019,)*3,M('prl','#fff4e6','#c9c4d0',None,0,.12,0,5,.05,wet=1,edge=0) if i==0 else bpy.data.materials['prl'],seg=12)
    # kelp hymn sheet
    if not at:
        for s in (-1,1): # an open folio of kelp leaf, turned towards us so its marks can be seen
            page((s*.122,-.62-.0,.9),.25,.36,(-s*.38,-1,.42),leaf,s+7,.1,(s*.03,-.12,-1),.1)
        sweep([(0,-.6,.9),(0,-.66,.54)],.014,klp,k=8)
        for i in range(9): x=-.24+i*.06; kelp((x,-.66,.58),.12+.12*R_.random(),klp,.02,i+3)
        for i in range(5): x=-.2+i*.1; kelp((x,-.6,.9),.1,klp,.016,i+13,.05,(x*.8,-.1,1))
        for s in (-1,1): GL.append((V((s*.1,-.68,.8)),.2,C,.18))
    else:
        for i,(p,nn,dn,z) in enumerate((((-.62,-.42,1.02),(-.5,-.8,.3),(.3,-.1,-1),.24),((.6,-.45,.72),(.4,-.9,.1),(-.35,-.1,-1),.22),((.72,-.2,1.62),(.3,-.9,-.2),(.7,.0,-.6),.18))): page(p,z*.8,z*1.1,nn,leaf,i+11,.6,dn,.22); [kelp(V(p)+V((R_.uniform(-.07,.07),0,-.03)),.2,klp,.014,i*3+j,.1,dn) for j in range(2)]
    if at: # the note itself
        d=(md+V((0,-.0,.12))).normalized(); 
        v=V((-.72,-.3,.86)); RAYS.append((mp,mp+v*1.25,mr*.9,.62,'#ffb347',1.7,3)); RAYS.append((mp,mp+v,mr*.6,.3,'#ffe6ae',1.2,8)); RAYS.append((mp,mp+V((.75,-.2,.62)),mr*.7,.3,'#ffa63c',.5,5)); RAYS.append((mp,mp+V((-.9,-.4,-.25)),mr*.7,.34,'#ffa63c',.5,6))
        for t,r,k in ((.22,.34,.75),(.45,.45,.5),(.75,.55,.3)): GL.append((mp+d*t,r,C,k))
        for i in range(16): t=R_.random()**.7; p=mp+v*(.25+t*.8)+V([R_.gauss(0,.1+.12*t) for _ in range(3)]); ell(p,(R_.uniform(.006,.013),)*3,glow('#ffc060',6),seg=8)
        for x,y in ((-.6,-.3),(.6,-.3)): pass
    bs=[o for o in bpy.data.objects if o.name.startswith('robe')]; barnacles(bs[0],40,.026,barn,lambda p,n:p[2]<.3 and p[1]<.1,3,3,.0); barnacles(bs[1],14,.024,barn,lambda p,n:p[2]<.62 and p[0]>.1 and p[1]<.1,6,3,.0)
    for i in range(6): kelp((R_.uniform(-.3,.3),-.27,1.05),R_.uniform(.18,.34),klp,.016,i+30)
    finish('chorister',pose,2.55,1.13,16,cx=0,k=1.0)
if sys.argv[1]=='P': post('chorister',.8)
else: build(sys.argv[1])
