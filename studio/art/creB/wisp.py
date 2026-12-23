from lib import *
def build(pose):
    start(); at=pose=='a'; C='#38d8e8'
    sail=M('sail','#8fb3ad','#2f5358','#5d6d4c',.3,.75,0,4,.4,streak=.5,streakc='#3f5a58',edge=.5); dark=M('dark','#27474f','#0b1d23','#46543a',.3,.7,0,5,.4,streak=.4,edge=.5); bone=M('bone','#f1e4c4','#9a8258',None,0,.4,0,6,.5,streak=.35,streakc='#55503c',wet=.2,edge=.4); iron=M('iron','#7a6a55','#2b2a2a','#9a5028',.6,.5,.7,9,.6,edge=.9,edgec='#ffd9a0'); rp=M('rope','#a58a5c','#54432c',None,0,.85,0,20,.6); klp=M('kelp','#6f8f45','#25371f',None,0,.35,0,7,.3,wet=.6); barn=M('barn','#cfcdb8','#7f8b80','#5b7268',.35,.7,0,16,.5)
    B=V((-.03,-.1,1.62)) if not at else V((-.06,-.2,1.66))   # chest
    # ghost body: spiralling torn sailcloth with no legs, tapering to a curled tail
    tl=[(1.98,.12,.12,B.x,B.y+.1),(1.8,.3,.23,B.x,B.y+.12),(1.45,.36,.28,B.x+.02,B.y+.14),(1.05,.27,.22,.08,.06),(.65,.17,.14,.2,.05),(.3,.09,.08,.14,.0),(.06,.03,.03,-.08,-.08)]
    if at: tl=[(2.02,.12,.12,B.x,B.y+.1),(1.86,.32,.23,B.x,B.y+.12),(1.5,.4,.3,B.x+.04,B.y+.18),(1.1,.3,.24,.16,.16),(.72,.18,.15,.36,.18),(.4,.1,.08,.52,.1),(.14,.03,.03,.5,-.05)]
    robe(tl,sail,8,.06,3,.1,.12,7,gap=(.62,.32),nu=420,nv=220,keep2=None); robe([(z,rx*.8,ry*.8,cx,cy+.02) for z,rx,ry,cx,cy in tl],dark,7,.04,6,.12,.1,7,gap=(.5,.2),nv=200)
    # long streamers peeling off the tail
    for i in range(11):
        r=random.Random(i+3); a=r.uniform(-2.8,2.8); z=r.uniform(.85,1.5); x0=B.x*.6+math.sin(a)*.3; y0=.05-math.cos(a)*.24; sg=1 if x0>0 else -1; L=r.uniform(.45,.85); k=1.5 if at else 1
        sweep([(x0,y0,z),(x0+sg*.08*k,y0,z-L*.35),(x0+sg*.02+.08*k,y0+.03,z-L*.7),(x0+sg*.05*k+.02,y0,z-L*1.1),(x0-sg*.05*k,y0,z-L*1.45)],[.05,.075,.06,.035,.003],[sail,dark][i%2],n=60,flat=(.1,1),up=(r.uniform(-.5,.5),-1,0),twist=r.uniform(-1.2,1.2),lump=.35,seed=i)
    # shoulder mantle
    robe([(2.04+.04*at,.13,.13,B.x,B.y+.1),(1.95+.04*at,.3,.22,B.x,B.y+.1),(1.75+.06*at,.43,.28,B.x,B.y+.1),(1.42+.1*at,.5,.3,B.x,B.y+.12)],sail,9,.05,9,.75,.1,10,gap=(.35,.95),nv=110,wind=(.0,.12,.1) if at else (0,0,0))
    # iron ship lantern hung in the open chest
    lc=B+V((0,-.12,-.17)); hh=.25
    for z,r,rr in ((-hh,.175,.026),(-hh+.05,.19,.018),(hh-.04,.19,.018),(hh,.165,.026)): torus(lc+V((0,0,z)),r,rr,iron,(0,0,1),k=8,n=32)
    for i in range(6): a=i/6*6.283+.35; d=V((math.sin(a),-math.cos(a),0)); sweep([lc+d*.18+V((0,0,-hh)),lc+d*.215,lc+d*.17+V((0,0,hh))],.014,iron,k=7)
    ell(lc+V((0,0,-hh-.02)),(.17,.17,.05),iron); sweep([lc+V((0,0,-hh-.02)),lc+V((0,0,-hh-.1)),lc+V((0,0,-hh-.2))],[.09,.05,.006],iron,lump=.1); cap=fuse([ell(lc+V((0,0,hh+.02)),(.18,.18,.09)),ell(lc+V((0,0,hh+.11)),(.07,.07,.05))],iron,.014,2); torus(lc+V((0,0,hh+.19)),.05,.013,iron,(0,1,0))
    flame(lc+V((0,0,-.12)),.44,.125,'#17a9d0',4.5 if not at else 6,5,n=6,light=1.6 if not at else 2.6,halo=0); ball(lc+V((0,0,-.08)),.07,glow('#8feaff',7),seg=20); GL.append((lc,.62 if not at else .8,C,.8 if not at else 1))
    for s in (-1,1): chain([B+V((s*.3,-.02,.24)),lc+V((s*.16,-.08,.34)),lc+V((s*.04,-.02,hh+.2))],.021,iron)
    # cowl + long bone mask with broken antler-like driftwood horns
    hc=B+V((0,-.02,.62)) if not at else B+V((-.03,-.14,.56)); hood(hc,sail,1.12,tip=(.12,.42,.28) if not at else (.16,.55,.12),open_=(.17,.32,.24),peak=.03); 
    mk=fuse([ell(hc+V((0,-.12,.05)),(.15,.12,.15)),sweep([hc+V((0,-.16,.04)),hc+V((0,-.24,-.12)),hc+V((0,-.25,-.27))],[.115,.082,.045],k=18),*[ell(hc+V((s*.075,-.2,.085)),(.07,.04,.028),rot=(0,s*.5,0)) for s in (-1,1)],*[ell(hc+V((s*.095,-.17,-.045)),(.05,.05,.04)) for s in (-1,1)]],None,.0105,2)
    cut(mk,*[ell(hc+V((s*.075,-.235,.025)),(.046,.07,.034),rot=(0,s*.45,0)) for s in (-1,1)],*[ell(hc+V((s*.02,-.31,-.16)),(.011,.05,.035),rot=(0,s*.15,0)) for s in (-1,1)]); disp(mk,.012,.05); paint(mk,bone); eyes([hc+V((s*.073,-.19,.024)) for s in (-1,1)],.026,'#7ff4ff',22,.9,.12)
    # hanging jaw
    jd=.1 if at else .02; jw=fuse([sweep([hc+V((-.1,-.12,-.1)),hc+V((-.06,-.2,-.24-jd)),hc+V((0,-.235,-.31-jd)),hc+V((.06,-.2,-.24-jd)),hc+V((.1,-.12,-.1))],[.02,.026,.034,.026,.02])],bone,.0105,2)
    for i in range(7): t=(i-3)/3; sweep([hc+V((t*.055,-.225+abs(t)*.03,-.27-jd+abs(t)*.03)),hc+V((t*.055,-.23+abs(t)*.03,-.225-jd+abs(t)*.03))],[.011,.004],bone,k=6)
    # sea-dragon crest: bone rays with torn membrane between them
    mem=M('mem','#4fc0ae','#174a55','#a8604a',.35,.4,0,6,.4,wet=.4,edge=.6,emit='#1f8f98',es=.35); tips=[]; angs=[-1.5,-1.05,-.6,-.1,.42,.92,1.4]; ln=[.4,.46,.58,.6,.34,.5,.42]; fl=.12 if at else 0
    def ray(q,t): a=np.interp(q,range(7),angs)*(1+fl*.6); L=np.interp(q,range(7),ln)*(1+fl); d=np.array([math.sin(a),0,math.cos(a)]); return np.array(hc)+np.array([0,.02,.05])+d*(.17+L*t)+np.array([.2*math.sin(a*1.1+.25)*t*t,.2*t*t*(1-fl*3),-.2*abs(math.sin(a))*t*t])
    for q in range(7): sweep([ray(q,t) for t in (0,.35,.7,1)],[.026,.02,.012,.003],bone,n=36,k=9,lump=.2,seed=q)
    for q in range(6):
        def fn(U,W,q=q):
            out=np.zeros(U.shape+(3,))
            for i in range(U.shape[0]):
                t=W[i,0]; A=ray(q,t); Bq=ray(q+1,t); u=U[i][:,None]; out[i]=A*(1-u)+Bq*u; b=4*U[i]*(1-U[i]); c=(np.array(hc)-out[i]); out[i]+=c*(.3*t*b)[:,None]; out[i][:,1]+=.05*b
            return out
        sheet(fn,30,40,mem,False,lambda U,W,q=q:(W<1.0-.4*np.abs(fbm(np.stack([U*4,U*0+q,U*0],-1),2,q)))&(fbm(np.stack([U*3,W*5,U*0+q],-1),2,q+4)<.62),.008)
    for s in (-1,1): kelp(hc+V((s*.2,-.08,.1)),.42,klp,.022,s+4)
    rope([hc+V((-.2,-.12,-.17)),hc+V((0,-.23,-.2)) if 0 else hc+V((-.1,-.05,-.27)),hc+V((.2,-.1,-.17))],.014,rp)
    # arms: hollow sleeves with long bone fingers
    for s in (-1,1):
        sh=B+V((s*.3,.06,.22))
        if at: e=B+V((s*.58,-.12,.3)); w=B+V((s*.8,-.38,.5)); d=V((s*.25,-.8,.5)); pn=V((-s*.4,-.4,-.7)); W=(s*.1,.25,-.02)
        else: e=B+V((s*.55,-.04,-.08)); w=B+V((s*.66,-.32,-.1+(.14 if s<0 else 0))); d=V((s*.25,-.5,-.55)); pn=V((-s*.8,-.3,-.35)); W=(s*.05,.06,-.05)
        sleeve([sh,sh.lerp(e,.55),e,e.lerp(w,.5),w],[.12,.13,.13,.14,.15],sail,8,.045,.62 if at else .7,12+s,.65,nu=260,nv=130,wind=W,holes=.08); sweep([e,w],[.03,.022],bone); hand(w,d,pn,bone,1.55,.42,None,.45,-s,r=.62); wrap(w-(w-e)*.08,w-e,.036,.011,rp,4)
        if at: flame(w+d.normalized()*.12+V((0,0,.06)),.34,.075,'#17a9d0',4.5,7+s,(s*.1,.0),light=1.2,halo=.8)
    # loose fire licking up behind the shoulders and round the tail
    for i,(x,y,z,h,r) in enumerate([(-.27,.22,1.98,.44,.075),(.3,.24,1.95,.52,.08),(.02,.32,2.1,.62,.08)]): flame(B+V((x,y+.1,z-1.62)),h*(1.35 if at else 1),r,'#17a9d0',2.6,i+20,(x*.5,.1),light=.5,halo=.55,n=3)
    q=V((.12,-.02,.72)) if not at else V((.32,.05,.75)); pt(q,2.5,C,.1); GL.append((q,.45,C,.45))
    m=[o for o in bpy.data.objects if o.name.startswith('robe')][2]; barnacles(m,30,.032,barn,lambda p,n:p[2]>1.7 and p[1]<.1,3,3,.02)
    for i in range(6): r=random.Random(i+70); kelp(B+V((r.uniform(-.42,.42),-.17,.05)),r.uniform(.25,.5),klp,.022,i+70)
    finish('wisp',pose,3.0,1.46,16,cx=.0,k=.85)
if __name__=='__main__':
    for p in ('ia' if len(sys.argv)<2 or sys.argv[1] not in 'ia' else sys.argv[1]): build(p)
