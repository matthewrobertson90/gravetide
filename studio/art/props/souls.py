"""python3 souls.py "roof_f roof_0 ..." [final] : somebody in danger (people.js), and what they cling to. Kit, light and camera of places.py.
<place>_f, <place>_m: with a woman or a man on it, a lit lamp held up. <place>_0: the same without anybody, the lamp left burning on it. up_f, up_m: on the end of the rope. lamp, lamp_off: one of the three turns.
Writes assets/prop/soul_<name>.webp. All of one place are cut to the size of its first picture (locks.json), so draw that one first."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__)); exec(compile(open(HERE+'/places.py').read().split("\nif __name__=='__main__'")[0],HERE+'/places.py','exec'),globals())
_s=open(HERE+'/../heroes/p1_lib.py').read(); exec(compile(_s[_s.index('def face2('):],'face2','exec'),globals())
P.clear()
def cl(n,a,b,**k): return M(n,a,b,None,0,k.pop('rough',.6),0,k.pop('scale',5),k.pop('bump',.4),wet=k.pop('wet',.3),edge=.8,edgec='#ffe9cc',grime=.7,**k)
def bow(a,b,d): # an elbow or a knee: half way, pushed out towards d
    a,b=V(a),V(b); return a.lerp(b,.5)+V(d)
def person(M_,sex,up,hold,knees,feet,hd=(0,-.03,.64),yaw=0,tilt=0,lampk=.5,seed=0,lit=True,chest=(0,-.02,.4),elU=(-.1,-.02,-.02),elH=(.1,-.03,-.06)):
    """hips at the origin of M_, facing -Y, about .95 tall sitting. up: the hand with the lamp (our left). hold: the other"""
    f=sex=='f'; skin=M('skin','#ecb994','#a5694e',None,0,.45,0,6,.2,wet=.3,sss=.15,edge=.3,grime=.5); R_=random.Random(seed)
    coat=cl('coat','#b4482f','#4a1712') if f else cl('coat','#6d8c93','#22383f'); low=cl('low','#5f8288','#1c353c') if f else cl('low','#7a6248','#2c2018'); lin=cl('lin','#f2e6c8','#a59370',wet=.2); lea=M('lea2','#7a4a2c','#2e1a10',None,0,.42,0,8,.45,wet=.45,edge=.8,edgec='#ffd9a0'); hm=cl('hr','#8a4a26','#33170c',wet=.5) if f else cl('hr','#4a3426','#160d08',wet=.5)
    with grp(M_):
        c=V(chest); q=fuse([ell((0,0,.02),(.15,.13,.12)),sweep([(0,0,.02),tuple(c*.5),tuple(c)],[.135,.125,.15]),ell(c+V((0,.0,.03)),(.17,.12,.1))],None,.016,4); disp(q,.014,.06); paint(q,coat)
        for i,(k,t) in enumerate(zip(knees,feet)):
            s=-1 if i==0 else 1; h=(s*.07,0,.0)
            if not f: sweep([h,k,t],[.088,.074,.055],low,lump=.08,seed=i,n=40)
            d=V(t)-V(k); d.normalize(); fw=V((d.x*.2,-1,.0)) if abs(d.z)>.5 else V((0,-.2,1)); sweep([V(t)-d*.12,V(t),V(t)+fw.normalized()*.05,V(t)+fw.normalized()*.12],[.05,.05,.046,.032],lea,k=12)
        if f: # a skirt over both knees, wet and heavy
            L=[ell((0,0,.0),(.17,.15,.12))]
            for k,t in zip(knees,feet): L.append(sweep([(0,0,.02),k,tuple(V(k).lerp(V(t),.8))],[.12,.115,.135],k=18))
            K=V(knees[0]).lerp(V(knees[1]),.5); T=V(feet[0]).lerp(V(feet[1]),.5); L.append(sweep([(0,-.05,.0),tuple(K+V((0,.0,-.03))),tuple(K.lerp(T,.78))],[.12,.1,.12],k=18,flat=(1,1))); q=fuse(L,None,.014,3); disp(q,.034,.1,'CLOUDS'); disp(q,.008,.03); paint(q,low)
        else: # braces over a shirt
            for s in (-1,1): sweep([(s*.08,-.125,.06),c+V((s*.085,-.135,-.05)),c+V((s*.1,-.06,.11)),c+V((s*.07,.1,.02))],.017,lea,flat=(.4,1.2),up=(0,-1,0),n=30)
        if f: # a shawl, crossed and tucked in
            with grp(Matrix.Translation(c)): robe([(.15,.075,.07,0,.01),(.115,.14,.12,0,.01),(.03,.215,.155,0,.01),(-.1,.235,.175,0,.01)],lin,9,.02,3,.12,0,9,nu=200,nv=50,gap=(.25,.5)); [sweep([(s*.09,-.1,.12),(s*.04,-.155,.02),(-s*.03,-.16,-.1),(-s*.09,-.14,-.2)],[.03,.045,.045,.03],lin,flat=(.35,1.2),up=(0,-1,0),n=26) for s in (-1,1)]
        # arms: the one with the lamp up, the other holding on
        a=c+V((-.155,0,.05)); w=V(up); e=bow(a,w,elU); slv=coat if f else lin; arm(a,e,w,.068,slv,skin,5,3+seed,.016,.03,.03,upto=.62); hand(w,U(V(up)-e),(0,-.4,-1),skin,.62,1.1,None,.14,1,r=1.15)
        b=c+V((.155,0,.05)); w2=V(hold); e2=bow(b,w2,elH); arm(b,e2,w2,.068,slv,skin,5,5+seed,.016,.03,.03,upto=.7); hand(w2,U(w2-e2),(0,.3,-1),skin,.66,.9,None,.14,-1,r=1.15)
        # head
        h=c+V((hd[0],hd[1],hd[2]-.4)); sweep([c+V((0,.0,.08)),h+V((0,.02,-.06))],[.06,.052],skin)
        with grp(pivot(h,tilt,0,yaw)):
            face2(h,skin,1.0,iris='#3a5a5a' if f else '#4a2c1a',brow='#7a4426' if f else '#4a3020',lip='#a85040',nose=.8 if f else 1.15,smile=.0,open_=.8,old=0 if f else .3)
            o=ell(h+V((0,.045,.055)),(.127,.13,.122),hm); disp(o,.02,.05)
            if f:
                ell(h+V((0,.1,.2)),(.075,.07,.062),hm); torus(h+V((0,.09,.155)),.055,.016,lin,(0,.4,1)); hair([(h+V((s*.112,-.02,.05)),V((s,-.1,0))) for s in (-1,1)],hm,16,.2,.007,4,(0,.05,-1),.025,.02)
                [sweep([h+V((s*.01,-.1,.125)),h+V((s*.075,-.085,.095)),h+V((s*.118,-.02,.02)),h+V((s*.11,.05,-.04))],[.022,.034,.03,.02],hm,k=9,lump=.2) for s in (-1,1)]
            else:
                hair([(h+V((math.sin(a_)*.1,.04+.06*math.cos(a_),.02)),V((math.sin(a_),math.cos(a_)*.6,0))) for a_ in np.linspace(-1.5,1.5,9)],hm,34,.11,.009,4,(0,.1,-1),.02,.015); cap=cl('cap','#c7a15c','#5c4322',scale=9)
                q=fuse([ell(h+V((0,.045,.135)),(.155,.16,.055)),ell(h+V((0,.04,.1)),(.13,.135,.05))],None,.012,3); disp(q,.014,.06); paint(q,cap); sweep([h+V((-.09,-.09,.1)),h+V((0,-.17,.085)),h+V((.09,-.09,.1))],[.03,.05,.03],cap,flat=(.3,1),up=(0,0,1)); ell(h+V((0,.045,.19)),.014,cap); sweep([h+V((-.05,-.115,-.058)),h+V((0,-.135,-.05)),h+V((.05,-.115,-.058))],[.008,.018,.008],hm,lump=.3)
        g=w+U(V(up)-e)*.05*0+V((0,-.02,-.02)); 
    if lit: g=M_@(V(up)+V((-.01,-.05,.03))); lamp_(g,lampk,True,None,light=16,halo=0); q=g-V((0,0,.42*lampk)); GL.append((q,.62,'#ffae4a',.62)); GL.append((q,.2,'#ffe0a0',.6)); pt(q+V((.12,-.22,.06)),3.2,'#ffb055',.05)
def left(p,s=.55): # nobody on it any more: the lamp stays
    lamp_(p,s,True,None,light=16,halo=0); q=V(p)-V((0,0,.42*s)); GL.append((q,.62,'#ffae4a',.62)); GL.append((q,.2,'#ffe0a0',.6)); pt(q+V((.12,-.25,.05)),4,'#ffb055',.05)
def mm2():
    mm(); G.update(slt=M('slt','#7f93a0','#2a3843','#5c7a52',.4,.42,0,5,.7,edge=1,edgec='#eaf6fa',wet=.6,streak=.3),slt2=M('slt2','#5f7280','#1f2b35','#55704c',.45,.42,0,5,.7,edge=1,edgec='#dcecf2',wet=.6),
    oak=M('oak','#a8784a','#3d2616','#56684e',.2,.5,0,6,.7,st=(6,.8,1),uv=True,edge=.95,edgec='#ffe0ac',wet=.4),grn=M('grn','#4f8f82','#16393a','#7a5a40',.45,.45,0,5,.6,wet=.4,streak=.3,streakc='#c9d8cc',edge=1,edgec='#f4ead0'),crm=M('crm','#e6d8b4','#8a7a58','#6d7a58',.3,.7,0,5,.5,edge=.6,wet=.2,streak=.3,streakc='#7c6a48'))
def wet_(): return M('wt','#2a5a5e','#0c2a30',None,0,.08,0,4,.2,wet=1,edge=0)
def flot(n=5,R=1.0,seed=1): # what is adrift round it
    r=Rn(seed)
    for i in range(n): a=r.choice((-1,1))*r.uniform(.75,1.5); box((math.sin(a)*R,-math.cos(a)*.6,.015),(r.uniform(.2,.42),.07,.035),(G['oak'],G['wood2'])[i%2],(r.uniform(-.1,.1),r.uniform(-.1,.1),r.uniform(-1,1)),.01,.012,i+60,cuts=5)
# ---------- places ----------
def roof(who):
    slt,slt2,oak,brick,iron,klp,pil=g_('slt slt2 oak brick iron klp pil'); Z=.78; D=.86; X0,X1=-1.02,1.02; r=Rn(4)
    A=math.atan2(Z,D); L=math.hypot(Z,D)
    with grp(rotM((0,0,0),0,5,0)):
        for s in (-1,1):
            n=7
            for j in range(n):
                t=(j+.6)/n; y=s*D*t; z=Z*(1-t)+.03
                for i in range(11):
                    x=X0+(i+.5*(j%2))*.196
                    if x>X1+.02 or (s<0 and (j,i) in ((3,2),(4,2),(4,3),(5,8),(2,9),(1,9))) or r.random()<.02: continue
                    box((x,y,z+r.uniform(0,.012)),(.186,L/n*1.35,.028),(slt,slt2)[r.random()<.35],(-s*A+s*-.05*0+s*.07,r.uniform(-.02,.02),r.uniform(-.03,.03)),.006,.012,i*9+j,cuts=3)
            for x in np.linspace(X0+.05,X1-.05,5): box((x,s*D*.5,Z*.5-.05),(.07,L,.07),pil,(-s*A,0,0),.01,.01,3,cuts=3)
        for i in range(9): sweep([(X0+.02+i*.232,0,Z+.045),(X0+.25+i*.232,0,Z+.052)],[.085,.075],brick if i%4 else slt,flat=(1,.75),up=(0,0,1),n=8,k=16)
        for s in (-1,1): box((X0-.05,s*D*.5,Z*.5+.03),(.055,L*1.02,.17),oak,(-s*A,0,0),.012,.02,9+s,cuts=6)
        box((X0-.03,0,Z*.42),(.05,1.05,.06),pil,(0,0,0),.01,.01,4)
        # the stack, giving way
        with grp(rotM((.66,.02,.55),0,11,4)):
            k=0
            for z in range(6):
                for a,b,w,d in ((-.1,-.13,.19,.1),(.1,-.13,.19,.1),(-.1,.13,.19,.1),(.1,.13,.19,.1),(-.15,0,.1,.17),(.15,0,.1,.17)): k+=1; box((a*(1 if z%2 else .96),b,.05+z*.115),(w,d,.105),brick,(0,0,r.uniform(-.03,.03)),.012,.014,k,cuts=3)
            box((0,0,.75),(.5,.46,.08),slt,(0,0,0),.02,.02,5,cuts=5)
            for a in (-.11,.12): lathe(Matrix.Translation((a,0,.78)),[(0,.085),(.05,.075),(.2,.066),(.24,.085),(.27,.08),(.25,.05)],brick,40,30,.02)
    weeds([(-.7,-.5,.36),(-.2,-.68,.2),(.45,-.62,.24)],klp,3,(.15,.3),.03); flot(5,1.05,3)
    M_=rotM((-.32,-.05,.9),0,4,6,1.12)
    if who: person(M_,who,(-.36,-.18,.86),(.34,-.06,.02),((-.13,-.24,.02),(.14,-.24,.0)),((-.18,-.36,-.24),(.17,-.37,-.25)),yaw=10,tilt=-8,seed=1)
    else: left((-.3,-.12,1.36))
def mast(who):
    oak,pil,iron,rope_,crm,bz,klp=g_('oak pil iron rope crm bz klp'); a,b=V((.12,.06,-.1)),V((-.1,.0,2.15)); at=lambda t:a.lerp(b,t)
    sweep([a,at(.5),b],[.105,.09,.07],oak,n=80,k=22,lump=.1); [torus(at(t),.1-.03*t,.02,iron,b-a,k=7,n=30) for t in (.2,.46,.86)]
    [sweep([b+V((x,y,-.03)),b+V((x*1.6,y*1.6,h))],[.035,.003],oak,k=6,n=8) for x,y,h in ((.03,0,.2),(-.03,.01,.12),(0,-.03,.15))]
    y0=at(.82); sweep([y0+V((-.98,-.06,.13)),y0+V((0,-.1,.0)),y0+V((.92,-.06,-.2))],[.036,.055,.036],pil,n=50,k=12,lump=.08); wrap(y0+V((0,-.05,0)),b-a,.1,.026,rope_,4)
    # what is left of the sail
    def fn(X,Y): x=-.9+1.0*X; z0=1.84-.02-.13*(x+.9)/.9*1.0; return np.stack([x+.1*Y*np.sin(X*4),-.1-.22*np.sin(np.clip(Y,0,1)*2.6)*np.sin(X*3.1)**.7-.03*np.sin(X*17),z0-1.12*Y*(1-.35*X)+.04*np.sin(X*9)],-1)
    sheet(fn,240,200,crm,False,tears(5,.42,7,.35,.6),.012)
    for x,s in ((.62,1),): 
        for k in range(3): rope([at(.82)+V((.06,.02*k,0)),V((.4+.12*k,-.05-.06*k,.9)),V((.72+.16*k,-.1-.1*k,-.02))],.016,rope_)
        for j in range(5): z=.18+.27*j; t=z/1.7; rope([V((.7-.62*t,-.12+.1*t,z)),V((1.02-.86*t,-.3+.28*t,z+.01))],.012,rope_)
    # gunwale of the boat it belongs to, all but gone
    hull(rotM((.1,.05,.02),-10,6,4,1.0),1.05,.46,.34,G['grn'],G['red'],G['wood'],iron,n=4,seed=5); ell((.08,.06,.09),(.92,.36,.02),wet_())
    weeds([(-.5,-.4,.12),(.6,-.4,.16)],klp,5,(.1,.2),.03); flot(3,1.0,8)
    M_=rotM(at(.5)+V((.05,-.17,.02)),0,-4,-4,1.12)
    if who: person(M_,who,(-.38,-.12,.82),(.13,.02,.52),((-.12,-.2,.05),(.16,-.18,.0)),((-.02,.02,-.26),(.06,.03,-.3)),yaw=12,tilt=-6,seed=2,elH=(.16,-.12,-.02))
    else: left(at(.8)+V((-.42,-.14,-.02)))
def lamp_post(who):
    iron,bz,rust,klp,mst=g_('iron bz rust klp mst'); pi=M('pi','#4c5a58','#10191b','#a05a30',.45,.4,.5,5,.5,edge=1,edgec='#ffe0a8',wet=.4); B=rotM((.12,.05,0),0,6,0)
    with grp(B):
        lathe(Matrix(),[(-.05,.3),(.06,.3),(.1,.24),(.3,.2),(.36,.23),(.42,.15),(.5,.1),(1.0,.085),(1.05,.12),(1.1,.085),(1.62,.065),(1.68,.12),(1.72,.07)],pi,70,120,.02,lambda X,z:.012*np.cos(X*6.283*8)*((z>.44)&(z<1.6))); sweep([(-.36,0,1.5),(.36,0,1.5)],.03,pi,k=9); [ell((s*.38,0,1.5),.045,bz,seg=12) for s in (-1,1)]
        gl=M('dgl','#6f9a9c','#27474c',None,0,.1,0,4,.1,wet=1,edge=0); Q=[(-1,-1),(1,-1),(1,1),(-1,1)]
        sweep([(0,0,1.74),(0,0,1.8),(0,0,2.16)],[.09,.12,.19],gl,k=4,n=10); [sweep([(x*.085,y*.085,1.76),(x*.155,y*.155,2.18)],.018,bz,k=7) for x,y in Q]
        for z,w in ((1.77,.09),(2.18,.16)): [sweep([(Q[i][0]*w,Q[i][1]*w,z),(Q[(i+1)%4][0]*w,Q[(i+1)%4][1]*w,z)],.02,bz,k=7) for i in range(4)]
        lathe(Matrix.Translation((0,0,2.18)),[(0,.24),(.04,.22),(.15,.12),(.19,.05),(.24,.06),(.3,.004)],pi,40,40,.02)
    # the street has gone: a kerb and a basket of oysters
    bk=M('bk2','#c0904e','#5a3a1a',None,0,.7,0,16,.8,edge=.8); rock((.1,.05,-.02),(.62,.42,.16),mst,3); rock((-.55,.1,-.02),(.3,.26,.12),mst,6); rock((.7,-.05,-.02),(.3,.24,.13),mst,8)
    lathe(rotM((.62,-.42,.03),12,14,0),[(0,.14),(.08,.2),(.2,.23),(.22,.25),(.2,.2)],bk,60,40,.03,lambda X,z:.012*np.sin(X*6.283*16)*np.sign(np.sin(z*80))); [rock((.62+.09*math.sin(i*2.1),-.42+.07*math.cos(i*2.1),.2),(.075,.06,.03),G['barn'],i,9,.1,4) for i in range(6)]
    weeds([(-.05,-.2,.4),(.3,-.2,.38)],klp,4,(.2,.35),.03); flot(3,.95,5); c=B@V((0,0,.78)); M_=rotM(c+V((-.04,-.2,.0)),0,4,4,1.12)
    if who: person(M_,who,(-.38,-.16,.8),(.12,.1,.5),((-.13,-.14,-.02),(.17,-.12,-.03)),((-.02,.06,-.3),(.08,.06,-.32)),yaw=14,tilt=-8,seed=3,elH=(.18,-.1,-.02))
    else: left(B@V((-.37,-.02,1.46)))
def wheel(M_,R,m,hub):
    with grp(M_): torus((0,0,0),R,.05,m,n=70,k=10); torus((0,0,0),R*1.03,.022,G['iron'],n=70,k=6,s=(1.02,1.02)); lathe(Matrix(),[(-.13,.03),(-.12,.07),(-.05,.1),(.05,.1),(.12,.07),(.13,.02)],hub,30,24,.02); [sweep([(math.cos(a)*.08,math.sin(a)*.08,0),(math.cos(a)*R,math.sin(a)*R,0)],[.032,.026],m,k=8,n=12) for a in np.linspace(0,6.283,11)[:-1]]
def cart(who):
    oak,pil,iron,rope_,red,klp,grn=g_('oak pil iron rope red klp grn'); B=rotM((.02,.08,.3),8,-9,3)
    with grp(B): # on its side, the floor towards us
        for i in range(6): box((0,-.02,-.38+.155*i),(1.72,.06,.148),(oak,grn)[i in (0,5)],(0,0,0),.012,.02,i+3,cuts=9)
        for x in (-.62,0,.62): box((x,-.07,0),(.11,.07,.96),pil,(0,0,0),.012,.016,int(x*9)+20,cuts=7); 
        for z in (.4,):
            for i in range(3): box((0,.14+.19*i,z+.09),(1.72,.17,.05),(grn,red)[i==1],(0,0,0),.012,.018,40+i,cuts=9)
        for s in (-1,1): 
            for i in range(3): box((s*.86,.14+.19*i,0),(.05,.17,.86),grn,(0,0,0),.012,.018,50+i,cuts=7)
        sweep([(-.72,-.17,.0),(.0,-.18,.0)],.05,iron,k=10); wheel(frame((-.32,-.32,.03),(.06,-1,.1),(1,0,0)),.43,red,pil)
        for z in (-.18,.3): sweep([(.85,.0,z),(1.2,-.02,z+.12),(1.5,-.0,z+.3)],[.045,.04,.032],pil,k=9,n=20)
    wheel(frame((.98,-.5,.12),(-.3,-.62,.8),(1,0,0)),.36,red,pil); rope([(1.42,.0,.98),(1.2,-.3,.4),(.9,-.62,.06)],.022,rope_); weeds([(-.6,-.2,.16),(.4,-.2,.2)],klp,3,(.1,.2),.03); flot(4,1.05,6)
    M_=rotM((.18,.2,.95),0,-6,-6,1.12)
    if who: person(M_,who,(-.36,-.16,.88),(.32,-.02,.0),((-.12,-.27,.05),(.15,-.27,.03)),((-.15,-.34,-.24),(.17,-.35,-.26)),yaw=-6,tilt=-8,seed=4)
    else: left((.2,.08,1.32))
def pew(who):
    oak,pil,iron,rope_,red,klp,bz=g_('oak pil iron rope red klp bz'); ok2=M('ok2','#8f5a34','#321a10','#56684e',.2,.4,0,6,.6,st=(6,.8,1),uv=True,edge=1,edgec='#ffd8a0',wet=.25); B=rotM((0,.1,.05),-6,-10,-4)
    with grp(B):
        for i in range(3): box((0,-.32+.15*i,.42),(1.85,.145,.055),oak,(0,0,0),.012,.014,i+3,cuts=9)
        for i in range(4): box((0,.12+.03*i,.53+.15*i),(1.85,.05,.14),(ok2,oak)[i%2],(-.18,0,0),.012,.014,i+9,cuts=9)
        sweep([(-.94,.24,1.13),(.94,.24,1.13)],.055,ok2,k=12,n=12,flat=(1.3,.8)); box((0,-.3,.2),(1.8,.05,.32),ok2,(0,0,0),.012,.014,20,cuts=9)
        for s in (-1,1): # carved ends
            q=fuse([box((s*.97,-.08,.36),(.09,.72,.86),None),box((s*.97,.14,.86),(.09,.3,.4),None),sweep([(s*.92,.2,1.14),(s*1.02,.2,1.14)],.2,None,k=26),sweep([(s*.92,-.4,.72),(s*1.02,-.4,.72)],.11,None,k=20)],None,.018,1); disp(q,.02,.07); paint(q,ok2); torus((s*1.035,.2,1.14),.11,.022,ok2,(1,0,0)); torus((s*1.035,-.08,.42),.17,.022,ok2,(1,0,0)); [sweep([(s*1.035,-.08+.17*math.cos(a),.42+.17*math.sin(a)),(s*1.035,-.08,.42)],.016,ok2,k=6) for a in np.linspace(0,6.283,7)[:-1]]
        book(rotM((.55,-.25,.49),-78,0,24),red,G['crm'],bz,.22,.3,.07,3); box((-.6,-.28,.48),(.36,.26,.08),red,(0,0,.2),.04,.01,4)
    weeds([(-.8,-.5,.2),(.7,-.5,.36)],klp,5,(.1,.2),.03); flot(4,1.05,9); M_=rotM((.02,-.06,.62),0,-5,2,1.14)
    if who: person(M_,who,(-.36,-.16,.9),(.35,.16,.4),((-.11,-.27,.02),(.15,-.26,.0)),((-.15,-.3,-.28),(.16,-.3,-.3)),yaw=6,tilt=-8,seed=5)
    else: left((-.1,-.15,.96))
def boat(who):
    wood,iron,rope_,red,klp,oak,wht,bz=g_('wood iron rope red klp oak wht bz'); blu=M('blu','#4b86a8','#173648','#7a5a40',.4,.45,0,5,.6,wet=.4,streak=.4,streakc='#d9e6dc',edge=1,edgec='#f4ecd4'); M_=rotM((0,.05,.4),14,-13,4,1.12); hull(M_,1.05,.5,.5,wht,blu,wood,iron,n=6,seed=7)
    with grp(M_): rope([(1.02,0,.18),(1.12,-.2,-.1),(1.1,-.4,-.42)],.022,rope_); torus((1.0,0,.17),.05,.018,bz,(0,1,0)); [torus((x,-.47,.06),.045,.016,iron,(0,1,0)) for x in (.1,-.2)]
    # water in her already
    ell((-.08,.06,.27),(.86,.4,.02),wet_()); weeds([(-.6,-.45,.2),(.5,-.45,.5)],klp,5,(.1,.2),.03); flot(4,1.05,12); lathe(rotM((-.72,-.62,.06),70,20,0),[(0,.09),(.0,.1),(.18,.12),(.2,.13),(.18,.1)],iron,30,20,.012)
    M2=rotM((.2,.02,.62),0,-6,-2,1.14)
    if who: person(M2,who,(-.36,-.16,.9),(.34,-.12,.14),((-.12,-.2,.08),(.13,-.2,.08)),((-.14,-.26,-.18),(.13,-.26,-.18)),yaw=2,tilt=-8,seed=6)
    else: left((.14,-.1,1.04))
def cabinet(who,kind): # a shop counter, a bookcase on its back, a piano: whatever was in the house and floats
    oak,pil,iron,rope_,red,klp,bz,crm,grn=g_('oak pil iron rope red klp bz crm grn'); w=M('cab',*{'books':('#8a5634','#2e1810'),'keys':('#5b3226','#1a0c0a'),'shop':('#4f8f82','#16393a')}[kind],'#56684e',.2,.42,0,6,.6,st=(6,.8,1),uv=True,edge=1,edgec='#ffd8a0',wet=.35); B=rotM((0,.12,.03),-4,-8,-4)
    with grp(B):
        H=.72; box((0,.26,H*.5),(1.8,.05,H),w,(0,0,0),.012,.014,3,cuts=8); [box((s*.9,-.02,H*.5),(.07,.62,H),w,(0,0,0),.012,.014,5+s,cuts=7) for s in (-1,1)]; [box((0,-.2+.2*i,H+.03),(1.96,.21,.06),(w,oak)[kind=='shop'],(0,0,0),.012,.014,8+i,cuts=9) for i in range(3)]
        if kind=='books':
            r=Rn(6); [box((0,-.02,z),(1.76,.56,.045),w,(0,0,0),.01,.012,12+int(z*9),cuts=8) for z in (.05,.37)]; C=[cl('b%d'%i,a_,b_) for i,(a_,b_) in enumerate((('#a8412c','#4a1712'),('#d9c08a','#7a6238'),('#3f7480','#14313a'),('#6f7f48','#2a3318')))]
            for z0,h_ in ((.08,.27),(.4,.27)):
                x=-.84
                while x<.8:
                    t=r.uniform(.045,.09); k=h_*r.uniform(.72,.98); (r.random()<.86) and box((x+t/2,-.12,z0+k/2),(t*.94,.3,k),C[r.randrange(4)],(0,r.uniform(-.03,.05),0),.008,.006,int(x*50),cuts=3); x+=t
            for i,(x,y) in enumerate(((.62,-.5),(-.62,-.5),(.3,-.55))): box((x,y,.03),(.2,.15,.04),C[i],(.1,.1,i*1.3),.008,.006,i,cuts=3)
        if kind=='keys':
            box((0,-.2,.42),(1.7,.05,.62),w,(0,0,0),.012,.014,31,cuts=8); box((0,-.44,.5),(1.7,.36,.07),w,(0,0,0),.012,.014,33,cuts=8); iv=cl('iv','#f6ecd4','#b8a47c'); bk=cl('bk3','#1d1a18','#0a0808')
            for i in range(24): i in (5,16) or box((-.77+.067*i,-.48,.55),(.06,.25,.035),iv,(.0 if i not in (9,18) else .12,0,0),.004,.002,i,cuts=2); (i%7 not in (2,6)) and box((-.737+.067*i,-.42,.575),(.034,.15,.035),bk,(0,0,0),.004,.002,i,cuts=2)
            [sweep([(s*.8,-.56,.5),(s*.8,-.55,.25),(s*.78,-.5,-.02)],[.06,.045,.05],w,k=12) for s in (-1,1)]; [sweep([(s*.45,-.25,.86-.0),(s*.45,-.42,.84),(s*.45,-.46,.92)],.02,bz,k=8) for s in (-1,1)]
        if kind=='shop':
            [box((x,-.33,.36),(.52,.045,.5),G['crm'] if 0 else w,(0,0,0),.02,.012,int(x*9)+30,cuts=6) for x in (-.58,0,.58)]; [box((x,-.36,.36),(.36,.03,.33),oak,(0,0,0),.02,.012,int(x*9)+40,cuts=6) for x in (-.58,0,.58)]; cr_=M('crust','#d89a50','#6d3a16',None,0,.6,0,7,.5,edge=1,edgec='#ffe2a8'); [ell((x,y,.86),(.13,.1,.07),cr_,(0,0,z)) for x,y,z in ((.62,-.12,.4),(.76,.04,-.3))]; ell((.69,-.05,.96),(.12,.09,.065),cr_)
            sweep([(-.8,.0,.8),(-.8,.0,1.16)],.02,bz,k=8); sweep([(-.98,.0,1.12),(-.62,.0,1.2)],.016,bz,k=8); [lathe(Matrix.Translation((x,0,z)),[(0,.02),(.01,.08),(.035,.1)],bz,24,8,.01) for x,z in ((-.97,.93),(-.63,1.01))]; [rope([(x,0,z),(x,0,z-.16)],.006,rope_) for x,z in ((-.97,1.12),(-.63,1.2))]
    weeds([(-.8,-.35,.2),(.7,-.35,.3)],klp,5,(.1,.2),.03); flot(4,1.05,9); M_=rotM((.0,-.04,.83),0,-4,2,1.12)
    if who: person(M_,who,(-.36,-.16,.88),(.33,.02,.0),((-.12,-.25,.03),(.14,-.26,.02)),((-.14,-.33,-.25),(.16,-.33,-.26)),yaw=4,tilt=-8,seed=5)
    else: left((-.12,-.12,1.2))
def bus(who): # an omnibus, up to its windows
    oak,pil,iron,klp,bz,crm,red=g_('oak pil iron klp bz crm red'); bd=cl('bd','#b23c28','#3f120e',scale=4); gl=M('dgl3','#5f8a90','#1c3a42',None,0,.08,0,4,.1,wet=1,edge=0); lit_=mat('blit','#ffb84a',rough=.3,emit='#ff9a34',estr=2.2,ao=False,bump=0)
    with grp(rotM((0,.12,-.1),-3,-7,-4)):
        q=fuse([box((0,0,.42),(1.9,.78,.86),None)],None,.022,4); paint(q,bd); box((0,0,.88),(2.02,.92,.07),crm,(0,0,0),.03,.012,2,cuts=8); box((0,-.41,.36),(1.92,.03,.09),crm,(0,0,0),.01,.01,3,cuts=8)
        for i in range(4): x=-.69+.46*i; box((x,-.385,.63),(.36,.03,.34),lit_ if i==2 else gl,(0,0,0),.02,.002,4,cuts=2); [sweep([(x-.19*a_,-.41,.63-.18*b_),(x+.19*c_,-.41,.63+.18*d_)],.022,bz,k=7,n=5) for a_,b_,c_,d_ in ((1,1,1,-1),(1,-1,1,1),(1,1,-1,1),(-1,1,1,1))]
        for y in (-.4,.4): sweep([(-.95,y,1.12),(.95,y,1.12)],.02,bz,k=8); [sweep([(x,y,.9),(x,y,1.12)],.016,bz,k=7) for x in np.linspace(-.95,.95,6)] if y>0 or 1 else 0
        [box((x,.12,1.02),(.62,.24,.05),oak,(0,0,0),.012,.014,int(x*9)+9,cuts=6) for x in (-.55,.55)]; [box((x,.25,1.16),(.62,.04,.2),oak,(-.15,0,0),.012,.014,int(x*9)+19,cuts=6) for x in (-.55,.55)]
        GL.append((V((.23,-.42,.63)),.4,'#ffa840',.45)); wheel(frame((-.62,-.46,.06),(.02,-1,.05),(1,0,0)),.3,crm,red)
    weeds([(-.8,-.35,.3),(.7,-.35,.36)],klp,5,(.1,.2),.03); flot(4,1.05,9); M_=rotM((.05,-.2,.86),0,-3,2,1.12)
    if who: person(M_,who,(-.36,-.16,.88),(.34,-.02,.12),((-.12,-.25,.03),(.14,-.26,.02)),((-.14,-.35,-.23),(.16,-.35,-.24)),yaw=4,tilt=-8,seed=16)
    else: left((-.12,-.2,1.26))
def stair(who):
    oak,pil,iron,klp,red=g_('oak pil iron klp red'); r=Rn(3); pl=cl('pl','#c9b48c','#6a5638'); paper=cl('pap','#7f9a80','#2f443a')
    with grp(rotM((.08,.1,0),0,4,-22)):
        for i in range(4):
            z=.2*(i+1)-.06; x=-.62+.32*i; box((x,0,z),(.37,.92,.055),oak,(0,0,r.uniform(-.02,.02)),.012,.018,i,cuts=6); box((x-.16,0,z-.1),(.035,.9,.19),pl,(0,0,0),.01,.014,i+9,cuts=6); box((x+.0,0,z+.035),(.33,.46,.02),red,(0,0,0),.02,.01,i+20,cuts=6)
        box((.72,.0,.72),(.5,.94,.055),oak,(0,.05,0),.012,.02,14,cuts=6)
        for s in (-1,1): 
            box((.05,s*.46,.42),(1.55,.05,.2),pil,(0,-.56,0),.012,.018,30+s,cuts=8)
            if s>0: [sweep([(-.62+.32*i,.42,.2*i+.16),(-.62+.32*i,.42,.2*i+.62)],.026,pl,k=9) for i in range(4)]; sweep([(-.72,.42,.72),(.4,.42,1.44)],.042,pil,k=12,n=20,flat=(1,1.3)); sweep([(-.76,.42,-.05),(-.76,.42,.82)],.06,pil,k=14); ell((-.76,.42,.88),.085,oak)
        for x,h in ((.98,1.35),(.6,1.0),(.2,.72)): box((x,.56,h*.5),(.42,.06,h),paper,(0,0,0),.02,.05,int(x*9),cuts=9)
    weeds([(-.6,-.4,.12),(.4,-.45,.4)],klp,4,(.1,.25),.03); flot(4,1.0,7); M_=rotM((.44,-.42,.78),0,-2,0,1.12)
    if who: person(M_,who,(-.38,-.14,.86),(.32,.05,.02),((-.13,-.26,-.0),(.13,-.27,-.0)),((-.16,-.34,-.27),(.14,-.35,-.28)),yaw=4,tilt=-8,seed=8)
    else: left((.36,-.3,1.14))
def cask(who):
    oak,rust,rope_,klp,wood2=g_('oak rust rope klp wood2'); w=M('kw2','#a8703e','#38221a','#4b5a44',.3,.5,0,6,.6,st=(5,.8,1),uv=False,edge=.95,edgec='#ffd8a4',wet=.4); barrel(rotM((-.72,.0,.24),0,86,6),w,rust,1.55,seed=1); rope([(-.35,-.72,.05),(-.33,-.62,.42),(-.3,-.2,.86),(-.28,.3,.8)],.03,rope_); torus((.86,-.5,.03),.26,.022,rust,(.1,.1,1),n=44); barrel(rotM((.75,.35,-.2),14,24,0),w,rust,.62,seed=4); flot(5,1.0,3); weeds([(-.5,-.5,.35),(.3,-.55,.3)],klp,3,(.12,.22),.03); M_=rotM((.0,-.04,.86),0,3,0,1.12)
    if who: person(M_,who,(-.38,-.14,.84),(.3,-.1,-.06),((-.2,-.24,.0),(.2,-.24,-.02)),((-.26,-.36,-.24),(.24,-.38,-.24)),yaw=4,tilt=-8,seed=9)
    else: left((-.06,-.1,1.28))
def hives(who):
    oak,pil,rope_,klp=g_('oak pil rope klp'); st=M('strw','#d9a94e','#6a451a','#7a7a40',.2,.75,0,14,.7,edge=.9,edgec='#ffe9a8',wet=.15); dk=G['drk']
    box((0,0,.07),(1.7,.95,.08),oak,(0,.03,0),.012,.02,3,cuts=8); [box((x,0,.0),(.12,.95,.1),pil,(0,0,0),.01,.01,4) for x in (-.6,.6)]
    def skep(p,k,rz=0,ry=0):
        with grp(rotM(p,0,ry,rz,k)): [torus((0,0,.035+.062*i),.33*math.sqrt(max(.02,1-(i/8.3)**2.4)),.038,st,n=60,k=9) for i in range(8)]; ell((0,0,.18),(.3,.3,.26),st); ell((0,0,.52),(.07,.07,.05),st); ell((0,-.33,.07),(.075,.04,.06),dk)
    skep((-.5,-.05,.11),1.0); skep((.5,-.08,.11),1.0,20); skep((.0,.2,.11),1.05,9); skep((.64,-.02,.6),.72,30,14); weeds([(-.6,-.45,.1),(.5,-.48,.1)],klp,3,(.1,.2),.03); flot(4,1.05,5); M_=rotM((-.05,.06,.68),0,3,0,1.12)
    if who: person(M_,who,(-.38,-.14,.84),(.34,-.1,.06),((-.15,-.26,.04),(.15,-.27,.0)),((-.12,-.4,-.2),(.12,-.42,-.22)),yaw=4,tilt=-8,seed=10)
    else: left((-.1,-.05,1.12))
def angel(who):
    nst,nst2,klp,mst=g_('nst nst2 klp mst'); 
    with grp(rotM((.05,.1,0),0,6,-8)):
        box((0,0,.16),(1.15,.85,.34),nst2,(0,0,0),.03,.03,1,cuts=8); box((0,0,.4),(.86,.62,.2),nst,(0,0,0),.03,.02,2,cuts=8); L=[sweep([(.12,.06,.45),(.12,.05,.8),(.12,.02,1.2),(.12,.0,1.42)],[.27,.21,.19,.16]),ell((.12,-.02,1.62),(.125,.135,.15)),sweep([(.3,-.0,1.36),(.42,-.14,1.16),(.3,-.26,1.06)],[.08,.065,.05]),sweep([(-.06,-.0,1.36),(-.2,-.14,1.16),(-.02,-.27,1.06)],[.08,.065,.05])]
        for s in (-1,1): L+=[sweep([(.12+s*.08,.14,1.3),(.12+s*.36,.22,1.66),(.12+s*.52,.24,1.5),(.12+s*(.5 if s>0 else .34),.22,.8 if s>0 else 1.2)],[.09,.12,.13,.03],flat=(1.5,.35),up=(0,1,0),n=40)]
        o=fuse(L,None,.02,2); disp(o,.03,.08); disp(o,.01,.03); paint(o,nst); [sweep([(.12+x,-.2+abs(x)*.4,1.1),(.12+x*1.3,-.24+abs(x)*.4,.5)],[.012,.03],nst,k=8) for x in (-.14,-.05,.05,.14)]
        for s in (-1,1): [sweep([(.12+s*(.3+.07*k),.13,1.6-.03*k),(.12+s*(.36+.05*k),.12,1.3-.07*k),(.12+s*(.34+.05*k),.14,(1.0 if s>0 else 1.24)-.02*k)],[.03,.04,.012],nst,flat=(1.3,.5),up=(0,1,0),k=8) for k in range(4)]
    weeds([(-.1,-.1,1.3),(.35,-.1,1.1),(-.4,-.4,.32)],klp,4,(.15,.3),.03); rock((-.75,.1,-.02),(.32,.26,.16),mst,3); rock((.8,.0,-.02),(.28,.22,.13),mst,5); flot(2,1.0,5); M_=rotM((-.16,-.22,.72),0,-4,4,1.12)
    if who: person(M_,who,(-.38,-.1,.84),(.24,.02,.52),((-.13,-.2,.04),(.13,-.2,.02)),((-.12,-.2,-.24),(.13,-.2,-.25)),yaw=10,tilt=-8,seed=11,elH=(.14,-.1,-.02))
    else: left((-.28,-.24,1.2))
def tree(who):
    klp,mst,oak=g_('klp mst oak'); bk=M('bk','#8a7663','#2b211d','#55694c',.4,.55,0,5,1.1,st=(2.2,2.2,.6),edge=.95,edgec='#efd8b4',wet=.45); lf=[M('lf%d'%i,a,b,None,0,.4,0,8,.3,wet=.4,edge=.8) for i,(a,b) in enumerate((('#93a04a','#34401c'),('#c9a040','#5a3c14')))]; pr=M('pr','#e0c24a','#8a6a1c','#b85a30',.4,.3,0,4,.2,wet=.4); r=Rn(5)
    sweep([(.05,.05,-.1),(.0,.05,.4),(.06,.04,.8)],[.24,.18,.17],bk,n=50,k=26,lump=.3)
    for i,(q,w) in enumerate((([(.04,.04,.7),(-.4,-.04,.95),(-.85,-.1,1.35),(-1.05,-.1,1.7)],.13),([(.05,.05,.7),(.45,.0,1.0),(.85,-.05,1.15),(1.1,-.05,1.5)],.13),([(.05,.08,.7),(.14,.16,1.3),(.02,.15,1.8),(.2,.12,2.2)],.13),([(.0,.1,.9),(-.35,.2,1.4),(-.42,.2,1.95)],.09),([(.4,.0,.98),(.5,.12,1.45),(.62,.1,1.9)],.08))):
        sweep(q,[w*1.1]+[w*.75]*(len(q)-2)+[w*.18],bk,n=50,k=12,lump=.3,seed=i); C=cr([tuple(p) for p in q],20)
        for t in range(9,20,2):
            for j in range(3): p=V(C[t]); d=U((r.uniform(-1,1),r.uniform(-1,.2),r.uniform(-.2,1))); e=p+d*r.uniform(.14,.26); sweep([p,e],[.014,.006],bk,k=5,n=6); [ell(e+V((r.uniform(-.06,.06),r.uniform(-.05,.02),r.uniform(-.05,.05))),(.062,.012,.032),lf[r.random()<.4],(r.uniform(-1,1),r.uniform(-1,1),r.uniform(-3,3)),seg=12) for _ in range(3)]
    for p in ((-.72,-.16,1.02),(.8,-.12,.96)): ell(p,(.05,.05,.055),pr,seg=20); sweep([V(p)+V((0,0,.03)),V(p)+V((0,0,.1))],[.034,.008],pr,k=10)
    rock((0,.05,-.03),(.6,.4,.12),mst,3); weeds([(-.3,-.05,.9),(.5,-.03,.98)],klp,4,(.15,.3),.03); flot(4,1.0,3); M_=rotM((.02,-.1,.92),0,0,0,1.12)
    if who: person(M_,who,(-.36,-.18,.84),(.36,.02,.12),((-.13,-.24,.02),(.13,-.24,.02)),((-.14,-.28,-.26),(.14,-.28,-.27)),yaw=6,tilt=-8,seed=12)
    else: left((-.5,-.12,1.02))
def bed(who):
    iron,crm,oak,klp,bz=g_('iron crm oak klp bz'); wi=M('wi','#dfe6dc','#7f918e','#8a5a34',.4,.4,.2,6,.5,edge=1,edgec='#ffffff',wet=.3); sh=cl('sh','#f2ead6','#a8a088'); bl=cl('bl','#6f8f9c','#24404a',scale=8)
    with grp(rotM((0,.05,.06),5,-9,-8)):
        for x,h in ((-.95,1.05),(.95,.72)):
            for y in (-.42,.42): sweep([(x,y,-.1),(x,y,h)],.036,wi,k=12); ell((x,y,h+.03),.06,bz,seg=16)
            for z in (h-.06,.36): sweep([(x,-.42,z),(x,.42,z)],.026,wi,k=10); 
            [sweep([(x,y,.36),(x,y,h-.06)],.016,wi,k=8) for y in (-.25,-.08,.08,.25)]
        for y in (-.42,.42): sweep([(-.95,y,.33),(.95,y,.33)],.032,wi,k=10)
        q=fuse([box((0,0,.42),(1.84,.8,.2),None)],None,.02,5); disp(q,.03,.2); paint(q,sh); q=fuse([ell((-.72,.0,.6),(.18,.32,.1))],None,.02,2); disp(q,.04,.12); paint(q,sh)
        def fn(X,Y): a=(Y-.5)*2; y=np.sign(a)*np.minimum(np.abs(a)*.62,.44); z=.55-np.maximum(0,np.abs(a)*.62-.44)*1.9; return np.stack([-.2+1.1*X,y-.03*np.sign(a)*np.sin(X*19)*(np.abs(a)>.7),z+.02*np.sin(X*9+a*3)+.0*X],-1)
        sheet(fn,70,60,bl,False,None,.025)
    weeds([(-.6,-.45,.2),(.5,-.45,.3)],klp,4,(.1,.2),.03); flot(3,1.05,5); M_=rotM((.02,-.12,.7),0,-5,0,1.12)
    if who: person(M_,who,(-.38,-.14,.86),(.32,.05,-.02),((-.13,-.25,.0),(.14,-.25,.0)),((-.14,-.33,-.25),(.16,-.33,-.26)),yaw=4,tilt=-8,seed=13)
    else: left((-.1,-.1,1.1))
def balcony(who): # a theatre box, gilt and red, come away from its wall
    red,bz,oak,klp=g_('red bz oak klp'); gt=M('gt','#e2b04e','#6d4416','#3f8f7c',.25,.35,.5,6,.5,edge=1,edgec='#fff0c0',wet=.3); vel=cl('vel','#b0302a','#3f0c10',rough=.8); iv=cl('iv2','#ead9b4','#8a744c')
    with grp(rotM((0,.15,.05),0,-6,0)):
        def rel(X,z): return .02*np.cos(X*6.283*6)*(z>.2)*(z<.62)
        lathe(Matrix.Diagonal((1.35,.8,1,1)),[(-.1,.34),(.05,.46),(.18,.6),(.22,.66),(.3,.62),(.6,.62),(.68,.7),(.74,.7),(.76,.6)],iv,120,60,.04,rel); [torus((0,0,z),q_,.035,gt,s=(1.35,.8),n=100,k=8) for z,q_ in ((.22,.67),(.7,.71),(.05,.47))]
        for i in range(9): a=-1.5+.375*i; p=V((math.sin(a)*.66*1.35,-math.cos(a)*.66*.8,.46)); torus(p,.075,.02,gt,(math.sin(a),-math.cos(a),0),n=24,k=7); ell(p,(.035,.035,.04),gt,seg=12)
        ell((0,0,.6),(.84,.5,.05),vel); sweep([(math.sin(a)*.69*1.35,-math.cos(a)*.69*.8,.79) for a in np.linspace(-1.9,1.9,20)],.06,vel,n=90,k=12)
        for s in (-1,1): sweep([(s*.86,.3,.0),(s*.9,.32,.8),(s*.88,.32,1.66)],[.075,.06,.07],gt,k=16); [sweep([(s*(.84-.05*k),.24-.03*k,1.62),(s*(.72-.07*k),.18-.03*k,1.2),(s*(.86-.03*k),.2-.03*k,.82)],[.05,.075,.03],vel,k=10,lump=.2) for k in range(4)]
        sweep([(-.98,.32,1.66),(0,.3,1.82),(.98,.32,1.66)],[.07,.09,.07],gt,k=12,n=30); ell((0,.24,1.86),(.14,.06,.12),gt)
    weeds([(-.5,-.5,.25),(.5,-.5,.25)],klp,4,(.1,.2),.03); flot(4,1.05,5); M_=rotM((.02,-.22,.84),0,-3,0,1.08)
    if who: person(M_,who,(-.36,-.16,.84),(.33,-.02,.0),((-.13,-.25,.02),(.13,-.25,.02)),((-.13,-.34,-.22),(.14,-.34,-.23)),yaw=4,tilt=-8,seed=14)
    else: left((-.1,-.1,1.25))
def sill(who): # one upstairs window of a brick house
    brick,slt,oak,klp,crm=g_('brick slt oak klp crm'); r=Rn(6); gl=M('dgl2','#5f8a90','#1c3a42',None,0,.08,0,4,.1,wet=1,edge=0)
    with grp(rotM((0,.15,0),-3,5,-6)):
        k=0
        for j in range(15):
            z=.05+.125*j; w0=1.02-.05*max(0,j-9)-r.uniform(0,.08); x=-w0+(.0 if j%2 else .1)
            while x<w0-.05*(j>8)*(j-8):
                if not (abs(x+.1)<.42 and .72<z<1.72): k+=1; box((x+.1,0,z),(.205,.2,.112),brick,(0,0,r.uniform(-.02,.02)),.012,.016,k,cuts=2)
                x+=.217
        box((0,-.17,.7),(1.05,.36,.09),slt,(0,0,0),.02,.02,3,cuts=7); box((0,-.03,1.78),(1.04,.26,.14),slt,(0,0,0),.02,.02,4,cuts=7); [box((s*.4,-.04,1.23),(.06,.12,.98),crm,(0,0,0),.01,.012,5+s,cuts=5) for s in (-1,1)]; box((0,-.02,1.23),(.76,.02,.96),gl); [box((0,-.05,z),(.78,.07,.05),crm,(0,0,0),.01,.012,9,cuts=5) for z in (1.25,1.7)]; box((0,-.045,1.48),(.035,.06,.46),crm)
    weeds([(-.8,-.1,.5),(.7,-.08,.6),(-.5,-.35,.68)],klp,4,(.15,.3),.03); flot(5,1.0,5); M_=rotM((.02,-.2,.78),0,0,0,1.1)
    if who: person(M_,who,(-.38,-.1,.82),(.33,.02,.1),((-.13,-.22,.02),(.13,-.22,.02)),((-.13,-.26,-.26),(.14,-.26,-.27)),yaw=4,tilt=-8,seed=15)
    else: left((-.12,-.28,1.16))
def window(lit): # what lights in the harbour when somebody has come home
    brick,slt,oak,klp,crm,bz,red=g_('brick slt oak klp crm bz red'); r=Rn(8); wd=M('wd','#5c8f8a','#1c3b3c','#7a5a40',.35,.5,0,6,.6,st=(6,.8,1),uv=True,edge=1,edgec='#f4ead0',wet=.3)
    gl=mat('wl','#ffb14e',rough=.35,emit='#ff9428',estr=1.5,ao=False,bump=0) if lit else M('wd2','#3a5a62','#12262e',None,0,.08,0,4,.1,wet=1,edge=0); k=0
    for j in range(17):
        z=-.02+.125*j; x=-.98+(0 if j%2 else .1)
        while x<.9:
            if not (abs(x+.1)<.5 and .42<z<1.66): k+=1; box((x+.1,.02,z),(.205,.2,.112),brick,(0,0,r.uniform(-.02,.02)),.012,.016,k,cuts=2)
            x+=.217
    box((0,.06,1.0),(1.0,.02,1.3),gl); box((0,-.16,.36),(1.26,.32,.1),slt,(0,0,0),.02,.02,3,cuts=7); box((0,-.06,1.74),(1.26,.24,.16),slt,(0,0,0),.02,.02,4,cuts=7)
    for s in (-1,1): box((s*.48,-.03,1.03),(.075,.14,1.3),wd,(0,0,0),.01,.012,5+s,cuts=6)
    for z,h_ in ((.44,.07),(1.04,.06),(1.63,.07)): box((0,-.03,z),(.96,.12,h_),wd,(0,0,0),.01,.012,9,cuts=6)
    for s in (0,): box((0,-.02,1.03),(.045,.09,1.2),wd,(0,0,0),.01,.01,8,cuts=5)
    cu=cl('cu','#c8553c','#54170f') if not lit else mat('cul','#c8452c',rough=.8,emit='#c0381c',estr=.55)
    for s in (-1,1): [sweep([(s*(.43-.055*i),.02,1.6),(s*(.42-.085*i),.0,1.2),(s*(.45-.03*i),.02,.86),(s*(.44-.035*i),.02,.5)],[.03,.05,.03,.045],cu,k=9) for i in range(3)]
    for x,h_ in ((-.3,.2),(.02,.14),(.34,.18)): lathe(Matrix.Translation((x,-.2,.41)),[(0,.05),(.1,.075),(.12,.08),(.11,.06)],G['brick'],24,14,.012); [sweep([(x,-.2,.5),(x+.09*math.sin(a),-.2-.05*math.cos(a),.5+h_*.7),(x+.17*math.sin(a),-.2-.08*math.cos(a),.5+h_*.9)],[.014,.02,.004],klp,k=6,n=12) for a in np.linspace(-2.4,2.4,7)]
    if lit: GL.append((V((0,-.1,1.05)),1.25,'#ffa840',.6)); GL.append((V((0,-.1,.9)),.5,'#ffd890',.4)); pt((0,-.5,1.0),14,'#ffa84a',.2); pt((0,-.35,.6),4,'#ffb055',.1)
def up(who): # off the ground, one hand on the rope
    M_=rotM((0,0,.62),0,5,8,1.2); person(M_,who,(-.36,-.2,.5),(.06,-.08,.98),((-.1,-.14,-.16),(.1,-.06,-.2)),((-.12,-.02,-.46),(.12,.06,-.5)),yaw=8,tilt=-22,seed=7,elU=(-.12,-.04,-.08),elH=(.17,-.02,.04)); g=M_@V((.07,-.09,1.02)); rope([g+V((0,0,-.42)),g,g+V((-.03,.02,.62))],.022,G['rope']); torus(M_@V((0,0,.22)),.2,.024,G['rope'],(0,.1,1),s=(1,.85),n=40)
def onelamp(lit): lamp_((0,0,1.5),1.9,lit,light=30,halo=.8 if lit else 0)
for n_,f_,k_ in (('roof',roof,dict(W=2.5,H=2.1,turn=16,el=18)),('mast',mast,dict(W=2.3,H=2.35,turn=8,el=14)),('post',lamp_post,dict(W=1.9,H=2.45,turn=10,el=14)),('cart',cart,dict(W=2.7,H=2.0,turn=12,el=17)),('pew',pew,dict(W=2.4,H=1.95,turn=16,el=18)),('boat',boat,dict(W=2.6,H=1.85,turn=18,el=20)),
 ('books',lambda w:cabinet(w,'books'),dict(W=2.5,H=2.05,turn=14,el=18)),('piano',lambda w:cabinet(w,'keys'),dict(W=2.5,H=2.05,turn=14,el=18)),('shop',lambda w:cabinet(w,'shop'),dict(W=2.5,H=2.05,turn=14,el=18)),('stair',stair,dict(W=2.4,H=2.05,turn=6,el=17)),('cask',cask,dict(W=2.4,H=2.05,turn=14,el=17)),('hives',hives,dict(W=2.3,H=1.9,turn=14,el=17)),
 ('angel',angel,dict(W=2.1,H=2.15,turn=10,el=14)),('tree',tree,dict(W=2.6,H=2.4,turn=6,el=13)),('bed',bed,dict(W=2.5,H=1.95,turn=14,el=19)),('box',balcony,dict(W=2.5,H=2.1,turn=8,el=15)),('bus',bus,dict(W=2.5,H=2.05,turn=14,el=17)),('sill',sill,dict(W=2.4,H=2.0,turn=10,el=13))):
    for w_ in 'fm0': P[f'{n_}_{w_}']=((lambda f=f_,w=w_:f(None if w=='0' else w)),dict(k_,lockkey=n_))
for w_ in 'fm': P['up_'+w_]=((lambda w=w_:up(w)),dict(W=1.4,H=2.4,turn=10,el=10,lockkey='up'))
P['win']=(lambda:window(True),dict(W=2.0,H=2.05,turn=-10,el=4,lockkey='win')); P['win_off']=(lambda:window(False),dict(W=2.0,H=2.05,turn=-10,el=4,lockkey='win',cold=1))
P['lamp']=(lambda:onelamp(True),dict(W=1.2,H=1.8,turn=10,el=8,lockkey='lamp')); P['lamp_off']=(lambda:onelamp(False),dict(W=1.2,H=1.8,turn=10,el=8,lockkey='lamp',cold=1))
if __name__=='__main__':
    import json,time as _t
    lk_f=OP+'souls.json'
    for n in sys.argv[1].split():
        f,kw=P[n]; kw=dict(kw); key=kw.pop('lockkey'); cold=kw.pop('cold',0); t0=_t.time(); start(); G=stones(); mm2(); os.environ['AAA_KW']='{"key":64,"fill":30,"rim":128,"rim2":66,"sat":0.85,"low":0.8}' if cold else '{"key":98,"fill":20,"rim":118,"rim2":60,"sat":1.1,"low":2.4}'
        f(); q='soul_'+n; shoot2(q,**kw); D=json.load(open(lk_f)) if os.path.exists(lk_f) else {}; lock=D.get(key)
        r=grade(q,Q=96 if key=='lamp' else 288,lock=lock,sat=.8 if cold else 1.02); print(n,'%.0fs'%(_t.time()-t0),[round(float(v),3) for v in r],flush=True)
        if not lock: D[key]=[float(v) for v in r]; json.dump(D,open(lk_f,'w'))
