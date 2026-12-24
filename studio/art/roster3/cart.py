from r3 import *
def build(pose):
    start(); at=pose=='a'; G_=mats(); bone,b2,rp,iron,rust,wood,wood2,klp,barn,brass,lea=[G_[k] for k in 'bone bone2 rope iron rust wood wood2 klp barn brass lea'.split()]; R_=random.Random(4); sail=M('sail','#8a3a30','#3a1518','#5f6b4a',.3,.8,0,5,.4,streak=.4,streakc='#c9a890')
    PM=(Matrix.Translation((0,0,-.0))@pivot((0,-.62,.0),23,-4,0)) if at else Matrix(); X=lambda *p:PM@V(p)
    tyre=M('tyre','#57504a','#1c2022','#8a4526',.55,.42,.75,7,.7,edge=1,edgec='#e8d8c4'); old=M('old','#b5a47c','#574a34','#5d6b45',.45,.55,0,6,.6,edge=.55,wet=.15,streak=.4,streakc='#4a4a34'); old2=M('old2','#94875f','#3f3a2a','#4f6245',.5,.55,0,6,.6,edge=.55,wet=.2); sk=[skullmesh(0),skullmesh(1)]; hot=glow('#ff8a2c',5)
    def wheel(c,R,n,rot,s,seed):
        """iron tyred spoked wheel, axle along x, buckled a little"""
        ax=U((1,.03*s,.05*s)); u=V((0,0,1)); u=(u-ax*u.dot(ax)).normalized(); v=ax.cross(u); c=V(c)
        q=torus(c,R,.075,tyre,ax,u,k=10,n=72); disp(q,.03,.07); barnacles(q,16,.034,barn,lambda p,n:p[2]<c.z+R*.75,seed+int(s)+5,2.4,.0); [kelp(c+(u*math.cos(b)+v*math.sin(b))*R*.97+ax*s*.05,R_.uniform(.2,.38),klp,.03,seed*7+j,.07,(0,.9,-.3) if at else (0,0,-1)) for j,b in enumerate((.4,1.5,-1.1))]; torus(c,R*.9,.045,wood2,ax,u,k=8,n=60)
        for t in (-1,1): torus(c+ax*t*.045,R*1.03,.016,iron,ax,u,k=6,n=60)
        for i in range(n):
            a=i/n*6.283+rot
            if seed==2 and i==3: b=.55
            else: b=.93
            d=u*math.cos(a)+v*math.sin(a); sweep([c+d*.08,c+d*R*.45,c+d*R*b],[.05,.036,.05],bone if (i+seed)%3==0 else wood,n=22,k=10,lump=.14,seed=i)
        for i in range(12): a=i/12*6.283; d=u*math.cos(a)+v*math.sin(a); ell(c+d*R*1.0+ax*s*.07,(.022,.022,.022),iron,seg=8)
        sweep([c-ax*.11,c-ax*.06,c+ax*.06,c+ax*.15*s if s>0 else c+ax*.11],[.1,.15,.15,.09],iron,k=18,n=16); torus(c+ax*s*.1,.12,.025,brass,ax,k=8); ell(c+ax*s*.17,(.06,.07,.07),brass,seg=14)
    wr=.6; wf=.42; rot=.5 if at else .1
    with grp(PM):
        for s in (-1,1): wheel((s*.72,.46,wr+.04),wr,10,rot,s,1+(s>0)); wheel((s*.6,-.62,wf+.02),wf,8,rot+.3,s,3)
        for y,z,w in ((.46,wr+.04,.8),(-.62,wf+.02,.68)): sweep([(-w,y,z),(0,y,z+.02),(w,y,z)],.05,iron,k=12)
        # chassis: two broken hull beams, cross planks, a backbone of vertebrae
        for s in (-1,1): box((s*.36,.0,.8),(.12,1.72,.15),wood2,(.07,0,s*.03),.02,.02,3+s,cuts=9); sweep([(s*.36,-.62,.42),(s*.36,-.6,.78)],.05,iron,k=8); sweep([(s*.36,.46,.62),(s*.36,.46,.84)],.05,iron,k=8)
        for i in range(9): y=-.76+i*.19; box((R_.uniform(-.03,.03),y,.9+.012*(i%2)),(1.02+R_.uniform(-.1,.12),.165,.05),(wood,wood2)[i%3==1],(R_.uniform(-.05,.05),R_.uniform(-.04,.04),R_.uniform(-.05,.05)),.01,.015,i+10)
        for i in range(7): # tail of vertebrae trailing off the back, low
            y=.86+.15*i; z=.92-.03*i-.012*i*i; r=.12-.012*i; ell((0,y,z),(r,.07,r),b2,seg=16); sweep([(0,y,z+r*.7),(0,y+.06,z+r*2.1)],[r*.4,.012],bone,flat=(.5,1),k=8); [sweep([(k*r*.7,y,z),(k*r*2,y+.05,z+.02)],[r*.35,.012],bone,k=8) for k in (-1,1)]
        # ribs: five hoops of whalebone bulging out and closing over the load
        for i,y in enumerate((-.72,-.36,0.02,.4,.76)):
            h=[1.72,1.98,2.1,2.0,1.72][i]; w=[.62,.74,.8,.78,.66][i]; ly=[-.22,-.1,0,.1,.26][i]
            for s in (-1,1):
                br=(i==3 and s==1); P=[(s*.12,y,.86),(s*w*.72,y+ly*.1,.93),(s*w*1.0,y+ly*.35,1.25),(s*w*.86,y+ly*.7,h-.32),(s*w*.42,y+ly*1.0,h-.04),(s*.1,y+ly*1.25,h+.06)]
                if br: P=P[:4]
                rb=sweep(P,[.06,.068,.072,.06,.045,.007] if not br else [.06,.068,.066,.05],bone,n=60,k=12,flat=(1.35,.75),up=(0,1,0),lump=.13,seed=i*2+s)
                barnacles(rb,9,.04,barn,lambda p,n:p[2]<1.5 and n[1]<.6,i*2+s+5,2.6,-.1)
                if br: [shard(V(P[-1])+V((R_.uniform(-.03,.03),R_.uniform(-.03,.03),-.03)),(R_.uniform(-.3,.3),0,1),.12,.025,bone,j) for j in range(4)]
                wrap((s*w*.72,y,.94),(s*1,0,.25),.085,.018,rp,4,seed=i)
        for s in (-1,1): # side rail lashed along the ribs
            sweep([(s*.66,-.86,1.24),(s*.79,-.3,1.27),(s*.83,.1,1.27),(s*.74,.86,1.3)],.036,wood,n=50,lump=.2,k=9)
            for y,w in ((-.74,.68),(-.36,.79),(.02,.84),(.42,.81)): wrap((s*w,y,1.27),(0,1,0),.062,.014,rp,3)
        # whale jaw as the prow: two long bones sweeping forward and up like broken shafts
        for s in (-1,1): sweep([(s*.36,-.5,.82),(s*.42,-.95,.76),(s*.36,-1.28,.86),(s*.26,-1.5,1.08+(.0 if s<0 else -.12))],[.075,.075,.06,.012 if s<0 else .035],bone,n=50,k=12,lump=.15,seed=s+3,flat=(1.2,.8)); wrap((s*.4,-.78,.78),(0,1,0),.085,.018,rp,5)
        chain([(-.36,-1.2,.85),(-.15,-1.24,.62),(.15,-1.24,.6),(.36,-1.2,.85)],.045,iron); torus((0,-1.27,.5),.075,.02,iron,(0,1,.2))
        # the heap
        n=0; Hp=[]
        for l,(z,rx,ry,m) in enumerate(((1.02,.5,.74,13),(1.2,.46,.64,12),(1.4,.38,.5,10),(1.58,.24,.32,6),(1.74,.05,.08,1))):
            for j in range(m):
                a=j/m*6.283+l*.7; r_=R_.uniform(.86,1.05); x,y=math.sin(a)*rx*r_,-math.cos(a)*ry*r_; fa=math.degrees(math.atan2(x,-y))*.55+R_.uniform(-25,25); s_=R_.uniform(.3,.38)+(.06 if m==1 else 0); p=V((x,y,z+R_.uniform(-.03,.03)))
                Mx=rotM(p,R_.uniform(-14,22),R_.uniform(-22,22),fa,s_); put(sk[n%3==1],Mx,(old,old2)[n%3==2]); Hp.append((Mx,s_)); n+=1
        for q in (0,4,11,14,22,26,33,37,41):   # a few still have a light on
            if q<len(Hp):
                Mx,s_=Hp[q]
                for k in (-1,1): p=Mx@V((k*.13,-.27,.03)); ell(p,.05*s_*1.7,hot,seg=10)
                GL.append((Mx@V((0,-.42,.03)),.16,'#ffa040',.6))
        ell((0,0,1.1),(.42,.6,.42),M('dk','#141a1c','#0a0f10',None,0,.9,0,5,.1,edge=0),seg=20)
        # lantern crook at the front corner
        P=[(-.34,-.8,.9),(-.42,-.84,1.5),(-.42,-.76,2.1),(-.36,-.86,2.38),(-.28,-1.02,2.33)]; sweep(P,[.055,.05,.042,.036,.02],b2,n=60,k=10,lump=.18); wrap((-.36,-.84,1.12),(0,0,1),.07,.017,rp,5)
        for i in range(7): kelp((R_.uniform(-.7,.7),R_.uniform(-.5,.8),1.22),R_.uniform(.35,.6),klp,.032,i,.06,(0,.9,-.5) if at else (0,0,-1))
        # one great skull lashed to the prow, both eyes lit: the only driver it has
        Mx=rotM((0,-.98,1.08),-6 if at else 4,0,-10,.56); put(sk[0],Mx,b2)
        for k in (-1,1): p=Mx@V((k*.13,-.3,.03)); ell(p,.04,glow('#ff9a3c',8),seg=12); GL.append((Mx@V((k*.13,-.4,.03)),.13,'#ffa040',.75))
        pt(Mx@V((0,-.55,.0)),.8,'#ff9a3c',.03); box((0,-.93,.86),(.74,.09,.16),wood,(.1,.03,0),.012,.02,31); wrap((0,-.93,.86),(1,0,0),.1,.02,rp,4); sweep([(-.3,-.9,.9),(-.21,-.99,1.24),(0,-1.05,1.395),(.21,-.99,1.24),(.3,-.9,.9)],.02,rp,k=8,n=40)
        for i in range(9): y=-.75+.19*i; kelp((.8*math.cos((y)*.5),y,1.24),R_.uniform(.25,.5),klp,.034,i+40,.06,(.1,.9,-.6) if at else (.05,0,-1))
    hk=X(-.28,-1.02,2.33); lantern(hk,.62,brass,'#ffae4a',8,14,.95,U((.25,-.55,.8)) if at else (0,0,1),1.1); torus(hk+V((0,0,.02)),.035,.012,iron,(1,0,0))
    if at:
        for i,(x,y,z,s_,a,b) in enumerate(((.12,-.42,2.3,.36,-25,20),(.3,.2,2.52,.34,30,-35),(.95,.25,2.1,.33,15,60),(.3,.95,2.3,.32,-10,-50))): Mx=X(x,y,z); put(sk[i%2],rotM(Mx,a,b,-20+30*i,s_),old)
        sp=glow('#ffb040',14); sp2=glow('#ff7a20',8)
        for s in (-1,1):
            c=V((s*.6,-.55,.03)); GL.append((c+V((0,.1,.08)),.5,'#ff9a3c',.85)); pt(c+V((s*.1,-.12,.12)),7,'#ff9a3c',.06)
            for i in range(44): a=R_.uniform(-.5,.75); e=R_.uniform(.02,.9); d=U((math.sin(a)*1.1+s*.5,math.cos(a)*(1 if i%4 else -.6),e*1.3)); r0=R_.uniform(.05,.3); L=R_.uniform(.12,.42); p=c+d*r0; q=p+d*L+V((0,0,-L*L*.5)); sweep([p,q],[.017,.004],(sp,sp2)[i%3==0],k=5,n=5)
    shoot('cart',pose,3.3,1.42,43,cx=-.22 if 0 else -.18,k=.95)
if __name__=='__main__':
    for p in sys.argv[1]: build(p)
