"""a drowned singer raised on your side, from behind: pale robe split down the spine over a mint light, wide ruff, veiled head"""
from p2_lib import *
MI='#78cfc4'
def build(pose):
    start(); at=pose=='a'; R_=random.Random(4)
    rb=M('rb','#7fa6a6','#274548','#4a6a5a',.25,.6,0,4,.4,streak=.4,streakc='#c4d8d0',edge=.4,wet=.2); inn=M('inn','#33484c','#101a1d',None,0,.7,0,6,.4); ruff=M('ruff','#e6e0cb','#8f937f','#6d7a5c',.25,.7,0,6,.4,edge=.5,wet=.1); bone=M('bone','#efe3c6','#a08a62',None,0,.4,0,6,.4,sss=.1,wet=.2); skin=M('skin','#8fa9a4','#4a6468',None,0,.45,0,9,.4,wet=.5,sss=.12); gold=M('gold','#c79a4a','#5a3b18','#3f8f7c',.45,.35,.75,9,.5,edge=.9,edgec='#ffe9b0'); rp=M('rope','#a58a5c','#54432c',None,0,.85,0,20,.6); klp=M('kelp','#5f7a35','#23351f',None,0,.35,0,7,.3,wet=.6); barn=M('barn','#cfcdb8','#7f8b80','#5b7268',.35,.7,0,16,.5); lit=ember_('soul','#2fd0b8',2.6 if at else 1.5)
    UP=pivot((0,0,1.0),-9,0,6) if at else pivot((0,0,1.0),7,0,0)
    robe([(1.72,.2,.16,0,0),(1.3,.27,.22,0,0),(.7,.36,.31,0,.02),(.04,.56,.5,0,.05)],inn,11,.06,2,.08,0,9,nv=150,nu=360)
    # outer robe: split from between the shoulders to the hem, light standing in the gap
    wd=(.05,.2,.05) if at else (0,.02,0)
    robe([(1.86,.16,.15,0,.02),(1.7,.33,.25,0,.03),(1.3,.35,.29,0,.05),(.7,.45,.38,0,.1),(.06,.68,.58,0,.17)],rb,11,.075,5,.13,.02,8,nu=520,nv=190,wind=wd,thick=.024,keep2=lambda A,B:~((np.minimum(A,1-A)<.012+.05*np.sin(np.pi*np.clip((B-.1)/.55,0,1))**.8*(B>.1)*(B<.65)+(.0+.05*np.clip((B-.65)/.35,0,1))*(B>.65))&(B>.1)))
    sp=[V((0,.24,1.66)),V((0,.27,1.45)),V((0,.29,1.2)),V((0,.32,.95))]; q=sweep(sp,[.05,.1,.095,.04],lit,n=50,flat=(.35,1),up=(0,1,0),k=14,lump=.1)
    for i in range(9): p=V(cr([tuple(a) for a in sp],50)[3+i*5]); ell(p+V((0,.055,0)),(.03,.035,.02),bone,seg=12); [sweep([p+V((0,.045,0)),p+V((s*.07,.045,.008)),p+V((s*.15,-.0,-.025))],[.012,.012,.009],bone,k=8,n=14) for s in (-1,1)]
    pt(V((0,.75,1.35)),2.4 if at else 1.3,MI,.1); GL.append((V((0,.3,1.33)),.62 if at else .5,MI,.6 if at else .45))
    with grp(UP):
        # two-tier ruff, wet and drooping
        for z,r,k_,sd in ((1.86,.5,15,2),(1.95,.38,12,5)):
            def fn(A,B,z=z,r=r,k_=k_,sd=sd): a=A*2*np.pi; R=.13+(r-.13)*B; w=np.sin(a*k_+sd)*(.02+.055*B); return np.stack([np.sin(a)*R,.02-np.cos(a)*R*.86,z-.11*B**2+w+.04*fbm(np.stack([np.cos(a)*2,np.sin(a)*2,B*0+sd],-1),2,sd)*B],-1)
            sheet(fn,420,24,ruff,True,tears(sd,.14,9,.0,.5),.014)
        hc=V((0,-.04,2.16)); HM=pivot((0,0,1.98),-22 if at else 10,0,-6)
        with grp(HM):
            ell(hc+V((0,.01,-.16)),(.1,.1,.14),skin); ell(hc,(.17,.2,.22),skin)
            # veil bound with a cord, falling behind; a thin crown of candles gone out
            robe([(2.41,.02,.02,0,-.03),(2.37,.12,.14,0,-.02),(2.24,.195,.22,0,.0),(2.08,.2,.22,0,.03),(1.86,.24,.24,0,.1),(1.62,.27,.26,0,.17)],rb,8,.04,11,.2,.0,9,nu=360,nv=120,gap=(.25,.75),thick=.016)
            torus(hc+V((0,.0,.09)),.212,.026,gold,(0,.12,1),(1,0,0),(.94,1.06),10,44)
            for i in range(9):
                a=-2.0+i*.5; p=hc+V((math.sin(a)*.2,math.cos(a)*.22,.1)); l=(.15,.2,.13,.22,.24,.2,.14,.19,.12)[i]; sweep([p,p+V((0,0,l))],[.026,.022],ruff,k=9,n=10,lump=.2,seed=i); flame(p+V((0,0,l+.03)),.1 if not at else .16,.025,'#2fd0b8',2.6,i,core='#d8fff6',n=2,light=0,halo=.35)
            pt(hc+V((0,-.5,0)),2.2 if at else 1.0,MI,.06); GL.append((hc+V((0,-.25,0)),.5 if at else .36,MI,.45))
    for s in (-1,1):
        sh=UP@V((s*.27,.0,1.7))
        if at: e=V((s*.6,.02,1.72)); w=V((s*.78,-.12,2.12)); d=V((s*.35,-.1,1)); pn=V((-s*.3,-1,0))
        else: e=V((s*.5,.02,1.26)); w=V((s*.4,-.42,1.3)); d=V((-s*.6,-.6,.35)); pn=V((-s*.3,0,1))
        sweep([sh,e,w],[.085,.065,.042],skin); sleeve([sh,sh.lerp(e,.6),e,e.lerp(w,.5),e.lerp(w,.84)],[.12,.135,.15,.175,.2],rb,8,.04,.5 if not at else .72,7+s,.25,nu=260,nv=120); sleeve([e,e.lerp(w,.5),e.lerp(w,.92)],[.08,.09,.1],inn,7,.02,.15,3+s,.2); hand(w,d,pn,skin,1.2,.4 if at else .6,bone,.5 if at else .2,-s,r=.9); wrap(e.lerp(w,.95),w-e,.05,.013,gold,3)
    if not at: openbook(rotM((0,-.66,1.42),-35,0,0,.9),inn,ruff,gold,.3,.4)
    bs=[o for o in bpy.data.objects if o.name.startswith('robe')]; barnacles(bs[1],50,.035,barn,lambda p,n:p[2]<.45,4,2.5,.05)
    for i in range(4): kelp((R_.uniform(-.3,.35),.38,1.5),R_.uniform(.25,.45),klp,.02,i+9)
    finish2('m_choir',pose,3.1,1.35,157,k=.85)
if __name__=='__main__': go('m_choir',build,h=.8)
