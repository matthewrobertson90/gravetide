from lib import *
def build(pose):
    start(); at=pose=='a'; Z=-.13 if at else 0
    oil=M('oil','#3f6a5f','#142b2c','#6d7a45',.3,.42,0,4,.45,wet=.45,streak=.45,streakc='#9fb7a6',edge=.7); oil2=M('oil2','#2c4a4e','#0f1f24','#4c5a3a',.3,.5,0,5,.5,wet=.3,streak=.3,edge=.6)
    bone=M('bone','#f2e4c2','#a88f66','#7f8a63',.22,.42,0,7,.5,st=(1,1,.35),edge=.3,wet=.2,streak=.15,streakc='#6f6a4c'); rp=M('rope','#b2945f','#57452c',None,0,.85,0,20,.6); skin=M('skin','#8fa39a','#40585a',None,0,.45,0,9,.5,wet=.5,sss=.1); lea=M('lea','#6a452c','#2a1a13',None,0,.45,0,8,.5,wet=.3,edge=.8); iron=M('iron','#59656a','#23292d','#8a4a2a',.5,.4,.8,9,.5,edge=.9); klp=M('kelp','#6d8a3a','#25371f',None,0,.35,0,7,.3,wet=.6); netm=M('net','#a99468','#5a4b31',None,0,.85,0,14,.4); wrapm=M('wr','#b7a98a','#5b5241',None,0,.85,0,10,.6,st=(1,1,4))
    barn=M('barn','#cfcdb8','#7f8b80','#5b7268',.35,.7,0,16,.5)
    # legs: bone-thin, bandaged, in torn sea boots
    for s in (-1,1):
        fx=s*(.13+.17*at)+(-.03 if at else 0); fy=(-.2 if s<0 else .16)*at-.04; sweep([(s*.1,0,.95+Z),(fx*1.05,fy-.07,.52),(fx,fy,.1)],[.075,.055,.045],wrapm,lump=.12,k=12); q=fuse([sweep([(fx,fy,.36),(fx,fy+.01,.18),(fx,fy,.07)],[.085,.065,.07]),ell((fx,fy-.1,.045),(.062,.15,.05))],lea,.014,3); disp(q,.025,.07); wrap((fx,fy,.33),(0,0,1),.085,.013,rp,3)
    # torso + tunic + coat
    fuse([ell((0,.02,1.55+Z),(.2,.13,.3)),ell((0,.02,1.05+Z),(.15,.12,.2))],oil2,.03,3)
    robe([(1.86+Z,.16,.13,0,0),(1.6+Z,.22,.16,0,0),(1.2+Z,.155,.135,0,0),(.85+Z,.21,.17,0,0),(.24+Z*.3,.3,.25,0,0)],oil2,9,.055,3,.45,.08,8,wind=(.12,.05,0) if at else (0,0,0))
    wrap((0,.0,1.2+Z),(0,0,1),.175,.022,rp,4,(1,.88)); 
    for i in range(3): sweep([(-.13+.03*i,-.02-.13,1.72+Z-.16*i),(.02,-.2,1.64+Z-.16*i),(.17,-.1,1.72+Z-.16*i)],.009,rp)
    sweep([(.2,.05,1.85+Z),(.05,-.2,1.6+Z),(-.17,-.1,1.25+Z)],[.03,.032,.03],lea,flat=(.4,1.2),up=(0,-1,0))
    cw=(.62,.35,.1) if at else (.1,.1,0)
    robe([(1.97+Z,.13,.13,0,.02),(1.86+Z,.25,.17,0,.03),(1.5+Z,.29,.19,0,.07),(.9+Z,.36,.24,0,.12),(.1,.5,.3,0,.18)],oil,11,.085,7,.28,.06,9,wind=cw,gap=(.55,1.05),nu=460,nv=170)
    robe([(2.0+Z,.12,.12,0,0),(1.93+Z,.25,.19,0,0),(1.76+Z,.35,.235,0,0),(1.5+Z,.36,.25,0,.01)],oil,9,.05,11,.55,.05,12,nv=90,wind=(.1,0,.03) if at else (0,0,0))
    # net mantle with floats
    def nf(U,W): a=U*2*np.pi; r=.27+.13*ss(0,.5,W)+.03*np.sin(a*5); return np.stack([np.sin(a)*r,.01-np.cos(a)*r*.72,1.95+Z-W*(.62+.16*np.sin(a*2+1)+.1*np.sin(a*5))],-1)
    net(nf,34,11,netm,.0065,True,lambda U,W:(vn(np.stack([U*9,W*4,W*0],-1),4)<.45))
    for i,a in enumerate((-.9,-.2,.5,1.2)): ball((math.sin(a)*.4,-math.cos(a)*.3,1.42+Z-.05*(i%2)),.035,M('fl','#c9674a','#6b2f22',None,0,.5,0,9,.4),seg=16)
    # head: hollow hood, drowned jaw in shadow, cold eyes
    hc=V((-.05 if at else 0,-.08,2.17+Z)); hood(hc,oil,.92,tip=(.14 if at else .03,.3,.42),peak=.06,open_=(.135,.3,.19)); sk=fuse([ell(hc+V((0,-.02,-.02)),(.115,.12,.14)),ell(hc+V((0,-.09,-.13)),(.075,.07,.065))],None,.011,2); cut(sk,*[ell(hc+V((s*.045,-.14,.0)),(.034,.05,.03)) for s in (-1,1)],ell(hc+V((0,-.17,-.065)),(.018,.03,.03))); paint(sk,M('skl','#6f7f78','#26383a',None,0,.5,0,9,.4)); eyes([hc+V((s*.045,-.115,.0)) for s in (-1,1)],.022,'#6fe9ff',30,1.1,.22)
    for i in range(6): sweep([hc+V(((i-2.5)*.02,-.15,-.115)),hc+V(((i-2.5)*.02,-.16,-.15))],[.008,.003],bone,k=6)
    for i in range(7): r=random.Random(i); kelp(hc+V((r.uniform(-.2,.2),-.12,-.12)),r.uniform(.25,.55),klp,.022,i,dirn=(.5*at,0,-1))
    # quiver of harpoons
    qd=V((.34,.12,1)).normalized(); q0=V((.12,.24,1.2+Z)); sweep([q0,q0+qd*.35,q0+qd*.75],[.075,.095,.11],lea,lump=.1); wrap(q0+qd*.68,qd,.11,.014,rp,3); wrap(q0+qd*.2,qd,.09,.014,rp,3)
    def harpoon(a,b,glowtip=False,sc=1):
        a,b=V(a),V(b); d=(b-a).normalized(); u=d.cross(V((0,1,0))).normalized(); sweep([a,a.lerp(b,.5),b],[.013*sc,.015*sc,.013*sc],lea,k=8,lump=.15); mt=M('ice','#bff4ff','#4fc3e6',None,0,.15,0,8,.3,emit='#2fb4e8',es=1.3) if glowtip else iron
        sweep([b-d*.03,b+d*.05*sc,b+d*.24*sc],[.02*sc,.036*sc,.002],mt,k=6,flat=(1,.45),up=u)
        for s in (-1,1): sweep([b+d*.08*sc,b+d*.0+u*s*.05*sc,b-d*.07*sc+u*s*.085*sc],[.018*sc,.014*sc,.002],mt,k=6)
        wrap(b-d*.05,d,.017*sc,.007*sc,rp,4)
        for s in (-1,1): sweep([a+d*.02,a+d*.03+u*s*.05*sc,a-d*.1*sc+u*s*.075*sc],[.006,.028*sc,.003],bone,k=8,flat=(.2,1),up=d.cross(u))
    for i in range(4): t=(i-1.5); e=q0+qd*(1.12+.1*(i%2)+.05*i)+V((t*.085,.02,0)); harpoon(q0+qd*.1,e)
    # BOW
    if at:
        aim=V((-.74,-.67,-.02)).normalized(); up=(V((0,0,1))+V((.42,-.38,0))*1.25); up=(up-aim*up.dot(aim)).normalized(); shL,shR=V((-.2,-.06,1.84+Z)),V((.2,.06,1.86+Z)); g=shL+aim*.62+V((0,0,.02)); nock=V((.1,-.27,1.93+Z))
    else: aim=V((-.93,-.36,0)).normalized(); up=V((-.05,-.05,1)).normalized(); shL,shR=V((-.23,0,1.86)),V((.23,.02,1.86)); g=V((-.72,-.34,1.42)); nock=None
    HB=1.36; bp=lambda o,h:g+aim*o+up*h; bend=.14 if at else 0
    for s in (-1,1):
        P=[(0,0),(.06,.16),(.115,.38),(.06,.66),(-.12-bend*.5,.95),(-.3-bend,1.17),(-.33-bend*1.3,1.3),(-.22-bend*1.4,HB+.04)]; R=[.042,.055,.068,.064,.052,.04,.032,.006]; sweep([bp(o,h*s) for o,h in P],R,bone,n=80,k=14,flat=(1.25,.7),up=aim,lump=.13,seed=s+3)
        for i,(o,h) in enumerate(((.15,.3),(.17,.48),(.11,.66),(.0,.84))): shard(bp(o,h*s),aim+up*s*.55,.12-.012*i,.03,bone,i)
        wrap(bp(.09,.24*s),up,.06,.013,rp,5,(1.2,.8),aim); wrap(bp(-.22-bend*.8,1.06*s),up*s-aim*.7,.045,.011,rp,4)
    wrap(g,up,.05,.015,lea,8); tips=[bp(-.33-bend*1.25,s*1.25) for s in (-1,1)]; strm=M('str','#d8f2ee','#8fc0c4',None,0,.4,0,8,.1,emit='#8fe6f2',es=1.2)
    mid=nock if at else bp(-.35,0); sweep([tips[0],mid],.0085,strm,k=6,n=4); sweep([mid,tips[1]],.0085,strm,k=6,n=4)
    for i,(h,L) in enumerate(((-.7,.3),(.72,.42),(-.45,.22),(.5,.25))): kelp(bp(.04,h),L,klp,.022,i+20)
    for i in range(3): c=bp(.08,.3)+V((-.02*i,-.03,-.14-.09*i)); sweep([bp(.08,.3),c],.004,rp,n=3,k=5); ball(c,.026,bone,seg=12)
    # arms
    eL=shL.lerp(g,.5)+(V((0,.02,-.05)) if at else V((-.02,.12,-.1))); wL=g-(g-eL).normalized()*.07
    sweep([shL,eL,wL],[.07,.05,.036],skin,lump=.1); sleeve([shL+V((.03,.02,.02)),shL.lerp(eL,.55),eL.lerp(wL,.35)],[.1,.095,.12],oil,7,.03,.2,3,.6,wind=(.1,0,0) if at else (0,0,0)); wrap(eL.lerp(wL,.72),wL-eL,.05,.012,wrapm,7)
    hand(wL-aim*.02,aim*.7+up*.35 if at else aim*.8+up*-.1,V((.35,-.85,0)) if at else V((.2,-1,.1)),skin,1.05,1.25,bone,.12,-1,r=1.1)
    if at: eR=V((.5,.2,1.95+Z)); wR=nock+V((.06,.02,.0))
    else: eR=V((.4,.1,1.46)); wR=V((.46,-.18,1.12))
    sweep([shR,eR,wR],[.07,.05,.036],skin,lump=.1); sleeve([shR+V((-.03,0,.02)),shR.lerp(eR,.55),eR.lerp(wR,.35)],[.1,.095,.12],oil,7,.03,.2,5,.6); wrap(eR.lerp(wR,.72),wR-eR,.05,.012,wrapm,7)
    if at: hand(wR,(nock-eR).normalized()*.6+V((-.4,-.2,0)),V((0,.2,-1)),skin,1.0,.95,bone,.1,1); harpoon(nock,g+aim*.36,True,1.35); GL.append((g+aim*.45,.3,'#7fdcff',.7)); pt(g+aim*.45+V((0,-.1,.05)),2.5,'#7fdcff',.05)
    else: hand(wR,V((.05,-.25,-1)),V((-.9,-.2,0)),skin,1.1,1.0,bone,.12,1,r=1.1); harpoon((.47,-.12,1.5),(.38,-.34,.52),True,1.15); GL.append((V((.37,-.35,.45)),.2,'#7fdcff',.7)); pt((.36,-.45,.45),1,'#7fdcff',.05)
    finish('archer',pose,3.02,1.42,20,cx=-.12,k=.85)
if __name__=='__main__':
    for p in ('ia' if len(sys.argv)<2 or sys.argv[1] not in 'ia' else sys.argv[1]): build(p)
