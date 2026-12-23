from rl import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(8)
    blk=M('blk','#3a3448','#0c0b14','#2c4a4a',.35,.38,0,4,.4,wet=.5,streak=.5,streakc='#8a93a0',edge=.8,edgec='#cfd6ea'); blk2=M('blk2','#4a4266','#14121f',None,0,.35,0,5,.4,wet=.5,streak=.35,streakc='#a7a0b8',edge=.7,edgec='#d8cfe8'); jet=M('jet','#2a2734','#08080c',None,0,.12,0,8,.1,wet=1,edge=.8,edgec='#cfd6ff'); skin=M('skin','#eef0e4','#a9b8b8','#7d6a86',.25,.4,0,8,.4,wet=.5,sss=.15); glove=M('glove','#4a4056','#16121e',None,0,.4,0,9,.5,wet=.4,edge=.9,edgec='#e6dcf2'); lace=M('lace','#cfc8bc','#7d7f86',None,0,.7,0,9,.4,streak=.3,streakc='#5a5a66'); gold=M('gold','#f0c264','#8a5f22',None,0,.2,.8,9,.2,edge=.9,edgec='#fff0c8'); silv=M('silv','#c8d4d6','#5a686e',None,0,.25,.8,9,.2,edge=.9); wood=M('wood','#a06a40','#432414','#5b6a3a',.25,.45,0,5,.6,wet=.3,edge=.7); hair_=M('hair','#8d8a92','#3b3a44',None,0,.4,0,9,.4,wet=.5); klp=M('kelp','#6d8a4a','#22331f',None,0,.32,0,6,.35,wet=.7,edge=.6); klp2=M('kelp2','#4f6a56','#16262a',None,0,.32,0,6,.35,wet=.7,edge=.6); barn=M('barn','#cfcdb8','#7f8b80','#5b7268',.35,.7,0,16,.5); G='#b57bff'
    line=M('line','#b06cff','#7a3ce0',None,0,.4,0,8,.1,emit='#7a1cf0',es=1.1)
    UP=pivot((0,0,1.25),5,-10,-6) if at else pivot((0,0,1.25),0,3,0); X=lambda p:UP@V(p); wd=(.25,.1,.03) if at else (.04,.03,0)
    # gown: narrow to the knee, then breaking into a long wet train of kelp to our right
    for s in (-1,1): 
        q=fuse([ell((s*.1-.03,-.36,.05),(.055,.13,.045)),ell((s*.1-.03,-.22,.09),(.05,.07,.08))],None,.013,3); paint(q,jet)
    robe([(1.42,.17,.14,0,0),(1.2,.27,.23,0,0),(.8,.33,.29,0,.02),(.4,.42,.38,.03,.06),(.03,.62,.52,.12,.14)],blk2,9,.09,3,.06,0,12,wind=(.1,.05,0) if at else (0,0,0),nu=460,nv=170)
    robe([(1.44,.18,.15,0,0),(1.22,.3,.25,0,0),(.9,.37,.32,0,.02),(.55,.45,.4,.04,.07)],blk,8,.075,5,.3,.0,9,wind=wd,nu=440,nv=130)
    robe([(1.46,.18,.15,0,0),(1.3,.31,.26,0,.02),(1.05,.4,.34,.02,.06),(.86,.42,.36,.03,.08)],blk2,10,.05,9,.45,.0,11,wind=wd,nu=400,nv=90,gap=(.3,.8))
    for i in range(34): # train
        t=R_.random(); a=V((.12+.3*t,.1+.35*R_.random(),1.15-.85*t)); L=.5+.55*R_.random(); w_=R_.uniform(.028,.05); e=V((.55+.42*R_.random()+.18*at,.12+.3*R_.random(),.03+.05*R_.random())); m=a.lerp(e,.45)+V((.02,.02,.1)); sweep([a,a.lerp(m,.5)+V((.03,-.02,.04)),m,e.lerp(m,.4)+V((0,-.03,-.02)),e,e+V((.12+.1*R_.random(),-.06,.0))],[w_*.5,w_,w_*1.15,w_,w_*.8,.004],klp if i%3 else klp2,n=46,k=10,flat=(1,.12),up=(R_.uniform(-.5,.5),-1,.4),twist=R_.uniform(-2.5,2.5),lump=.4,seed=i)
    for i in range(12): a=-1.3+i*.24; kelp((math.sin(a)*.38,.03-math.cos(a)*.33,.9),R_.uniform(.35,.75),klp if i%2 else klp2,.026,i+60)
    with grp(UP):
        fuse([ell((0,0,1.86),(.2,.135,.17)),ell((0,0,1.62),(.155,.12,.2)),ell((0,0,1.42),(.17,.14,.12)),sweep([(0,.02,1.95),(0,-.02,2.18)],[.075,.058])],blk,.02,3)
        for s in (-1,1): # leg of mutton shoulders
            pass
        sweep([(math.sin(a)*.078,-.012-math.cos(a)*.075,2.11+.01*math.cos(a)) for a in np.linspace(0,6.28,20)],.02,jet,k=10); robe([(2.13,.07,.07,0,-.01),(2.07,.085,.08,0,-.01),(1.99,.15,.12,0,-.01)],lace,14,.018,4,.2,0,14,nu=220,nv=36,thick=.006)
        for i in range(9): ell((0,-.138+.02*math.sin(i*.35)-.008*(i>5),1.95-.062*i),(.014,.01,.014),jet,seg=12)
        ell((0,-.125,2.07),(.034,.015,.044),jet,seg=16); torus((0,-.13,2.07),.036,.006,gold,(0,1,0),s=(1,1.25),k=6,n=22)
        for i in range(13): a=-1.5+i*.25; p=V((math.sin(a)*.2,-math.cos(a)*.145,1.88-.04*math.cos(a*2))); sweep([p,p+V((0,-.006,-.04))],[.012,.004],jet,k=7,n=5)
        # head
        hc=V((0,-.045,2.3)); HM=pivot(hc,-2 if at else 6,4,10)
        with grp(HM):
            head(hc,skin,.98,.78,1.1,1.15,.85,.75 if at else 0,.35,lid=.25 if at else .5,eye='#c79bff',lit=5 if at else 2.2,eyecol='#d8d4e6',mouthdark=glow('#7a35d8',1.5) if at else None)
            for s in (-1,1): GL.append((hc+V((s*.041,-.13,.006)),.16 if at else .09,G,.7)); sweep([hc+V((s*.035,-.128,-.01)),hc+V((s*.045,-.118,-.055)),hc+V((s*.04,-.1,-.11))],[.0045,.004,.0015],jet,k=6)
            sweep([hc+V((-.03,-.123,-.0815)),hc+V((0,-.128,-.08)),hc+V((.03,-.123,-.0815))],[.003,.007,.003],M('lip','#5a2a48','#2c1226',None,0,.3,0,9,.1,wet=.6),k=8) if not at else None
            hair([(hc+V((s*.095,-.03+.03*q,.08-.02*q)),V((s,-.3,0))) for s in (-1,1) for q in range(3)],hair_,44,.55,.009,4,(.0,.03,-1),.03,.02); ell(hc+V((0,.04,.07)),(.122,.12,.11),hair_)
            pt(hc+V((-.12,-.42,.06)),1.5,'#e6dcff',.05)
            # tall comb of black coral carrying the veil
            for i in range(9): a=(i-4)*.2; b=hc+V((math.sin(a)*.1,.03,.14)); h=.36-.035*abs(i-4); d=V((math.sin(a)*.95,.08,math.cos(a))); sweep([b,b+d*h*.5+V((R_.uniform(-.015,.015),0,0)),b+d*h],[.017,.013,.004],jet,k=8); 
            for r_ in (.12,.22): sweep([hc+V((math.sin(a)*(.1+r_*.95),.04,.14+math.cos(a)*r_)) for a in np.linspace(-.8,.8,9)],.009,jet,k=7)
            for i in range(7): a=(i-3)*.27; ell(hc+V((math.sin(a)*.112,-.075-.03*math.cos(a),.125+.015*math.cos(a))),(.018,.016,.018),jet if i%2 else silv,seg=12)
            # veil: net over the comb, long behind, lifted off the face
            lm=M('veil','#8f8aa6','#4a4660',None,0,.6,0,9,.2,edge=0,grime=.2,emit='#5a4a8a',es=.05)
            def vf(A,B):
                a=(A-.5)*3.9+math.pi; t=B; r=np.interp(t,[0,.12,.3,.55,1],[.05,.3,.27,.36,.56]); z=np.interp(t,[0,.1,.3,.55,1],[.53,.45,.12,-.5,-1.35]); f=.03*np.sin(a*9+2*np.sin(a*3))*ss(.1,.7,t)+.012*np.sin(a*21+t*3)*ss(.2,.9,t); r=r+f; w=t*t; return np.stack([hc.x+np.sin(a)*r*(1.05-.35*(1-ss(0,.3,t)))+w*(.42 if at else .1)+w*.1*np.sin(t*7),hc.y+.06-np.cos(a)*r*.72+w*.1,hc.z+z+w*(.4 if at else 0)*(.5+.5*np.sin(a*1.5))],-1)
            sheet(vf,300,150,blk,False,lambda A,B:(B<1-.16*np.clip(fbm(np.stack([A*14,A*0,A*0],-1),3,5)+.5,0,1.3)),.006)
            net(lambda A,B:vf(A,B)+np.array([0,-.0,.0])+.012*np.stack([np.sin((A-.5)*3.9+math.pi),-np.cos((A-.5)*3.9+math.pi),A*0],-1),90,48,lm,.0022,False,None)
            def ff(A,B): a=(A-.5)*2.5; r=np.interp(B,[0,.2,.6,1],[.12,.165,.19,.21]); return np.stack([hc.x+np.sin(a)*r+(.1*B*B if at else 0),hc.y-.01-np.cos(a)*r*1.02-(.10*B*B if at else 0),hc.z+.17-B*(.1 if at else .115)+.01*np.sin(a*9)],-1)
            net(ff,30,12,lm,.0022,False,None); sweep([tuple(q) for q in ff(np.linspace(0,1,24),np.ones(24))],.006,lace,k=6,n=60)
    # arms: puffed shoulders, tight sleeves, lace, gloves
    sL,sR=X((-.2,.0,1.92)),X((.2,.0,1.92))
    if at: eL,wL,dL=V((-.56,-.2,1.78)),V((-.86,-.42,2.05)),V((-.35,-.3,1)); eR,wR,dR=V((.52,-.02,1.72)),V((.52,-.42,1.6)),V((-.1,-1,.05))
    else: eL,wL,dL=V((-.42,-.05,1.5)),V((-.36,-.42,1.76)),V((.02,-.18,1)); eR,wR,dR=V((.42,.0,1.48)),V((.38,-.38,1.3)),V((-.12,-1,.0))
    for s,sh,e,w in ((-1,sL,eL,wL),(1,sR,eR,wR)):
        sweep([sh,e,w],[.062,.048,.034],blk,lump=.08); q=sh.lerp(e,.18); d=(e-sh).normalized(); sleeve([sh-d*.04+V((-s*.03,0,.02)),sh.lerp(e,.12),sh.lerp(e,.4),sh.lerp(e,.72)],[.06,.15,.15,.06],blk2,9,.035,.02,3+s,0,nu=170,nv=60)
        for t in (.2,.45,.7): wrap(e.lerp(w,t),w-e,.05,.007,jet,2,seed=s)
        sleeve([e.lerp(w,.62),e.lerp(w,.8),e.lerp(w,.98)],[.045,.075,.115],lace,10,.02,.06,7+s,.25,nu=160,nv=36)
    tips=[]
    hand(wL,dL,V((.25,-1,.1)) if not at else V((.6,-1,.0)),glove,1.12,.13 if not at else .3,None,.55,1 if False else -1,r=.86)
    # seven rings: found along the fingers of the raised hand
    d=U(dL); pn=V((.25,-1,.1)) if not at else V((.6,-1,0)); pn=(pn-d*pn.dot(d)).normalized(); s_=d.cross(pn)*-1; cu=.13 if not at else .3; k=0
    for i in range(4):
        o_=1.5-i; b=wL+d*.13*1.12+s_*(o_*.031*1.12); a=.55*o_*.45; dd=d*math.cos(a)+s_*math.sin(a); f=dd*math.cos(cu*.75)+pn*math.sin(cu*.75); L=[.085,.1,.095,.075][i]*1.12
        for t in ((.4,.68) if i<3 else (.5,)):
            c=b+f*L*t; torus(c,.0225,.0085,gold if k%3 else silv,f,k=8,n=18); g=c-pn*0+pn*0+V((0,-.024,0)); ell(g,(.011,.009,.011),glow(('#a050ff','#ff5a50','#50e0ff')[k%3],2.5),seg=10); k+=1
    GL.append((wL+d*.22+V((0,-.05,0)),.2,'#ffd27a',.35))
    # reel
    rc=grip(wR,dR,(1,.1,.12),glove,1.12,None,.86,1.15,1); ax=V((1,.12,.15)).normalized() if not at else V((1,.3,.1)).normalized()
    c=rc+ax*-.0+V((-.0,-.0,0)); sweep([c+ax*.09,c-ax*.1],.018,wood,k=10,n=8); cc=c-ax*.2
    for t in (-.075,.075): torus(cc+ax*t,.15,.02,wood,ax,k=10,n=32); [sweep([cc+ax*t,cc+ax*t+(ax.orthogonal().normalized()*math.cos(a)+ax.cross(ax.orthogonal().normalized())*math.sin(a))*.15],.013,wood,k=7,n=4) for a in np.linspace(0,6.28,6)[:-1]]
    u=ax.orthogonal().normalized(); v=ax.cross(u); sweep([cc+ax*(.065*math.sin(i*.31))+(u*math.cos(i*.45)+v*math.sin(i*.45))*(.095+.012*math.sin(i*.31)) for i in range(150)],.0065,line,k=6,n=600); sweep([cc-ax*.09,cc+ax*.1],.022,silv,k=10,n=6); sweep([cc-ax*.09,cc-ax*.1+u*.09,cc-ax*.15+u*.09],.011,silv,k=8); GL.append((cc,.3,G,.6)); pt(cc+V((0,-.22,0)),1.6,G,.05)
    def hook(p,d,s=1): p=V(p); d=U(d); u=(V((0,0,1))-d*d.z); u=u.normalized() if u.length>.2 else V((1,0,0)); torus(p,.012*s,.004*s,silv,d.cross(u)); sweep([p+d*.01*s,p+d*.07*s,p+d*.11*s+u*.02*s,p+d*.115*s+u*.055*s,p+d*.08*s+u*.075*s,p+d*.05*s+u*.055*s],[.008*s,.009*s,.01*s,.009*s,.007*s,.001],silv,n=26,k=8)
    s0=cc+V((-.05,-.1,.0))
    if at:
        for P in ([s0,(.1,-.85,1.75),(-.4,-.95,2.35),(-.95,-.8,2.62),(-1.32,-.7,2.3),(-1.22,-.7,1.85)],[s0,(-.0,-.9,1.25),(-.45,-1.05,1.45),(-.86,-1.0,1.2),(-1.08,-.9,.82)],[s0,(.25,-.95,1.05),(-.2,-1.15,.7),(-.68,-1.1,.62),(-.95,-1.0,.32)]):
            sweep(P,.0085,line,k=6,n=90); e=V(P[-1]); hook(e,e-V(P[-2]),2.0); GL.append((e,.16,G,.6))
    else:
        P=[s0,(.15,-.62,1.2),(-.05,-.62,.95),(-.12,-.6,.72)]; sweep(P,.007,line,k=6,n=60); hook(P[-1],(0,0,-1),1.7); GL.append((V((-.12,-.62,.65)),.14,G,.5)); P=[wL+U(dL)*.1+V((.04,-.05,0)),(-.2,-.6,1.55),(.05,-.62,1.32),s0]; sweep(P,.007,line,k=6,n=60)
    # bone needle case and shears at the waist
    p=X((-.12,-.27,1.34)); chain([X((-.06,-.2,1.46)),p,p+V((-.01,-.02,-.16))],.012,silv); 
    for s in (-1,1): c=p+V((s*.018-.01,-.03,-.2)); torus(c,.022,.006,silv,(0,1,0)); sweep([c+V((0,0,-.02)),c+V((-s*.02,0,-.08)),c+V((-s*.012,0,-.18))],[.007,.01,.002],silv,k=6,flat=(1,.4),up=(1,0,0))
    bs=[o for o in bpy.data.objects if o.name.startswith('robe')]; barnacles(bs[0],50,.028,barn,lambda p,n:p[2]<.3 and p[1]<.3,3,3,.0)
    finish('r_widow',pose,3.02,1.4,16,cx=0 if not at else -.08,size=600,k=1.12)
if sys.argv[1]=='post': post('r_widow',600)
else: build(sys.argv[1])
