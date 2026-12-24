"""The Smuggler from behind: peaked oilskin hood, split cloak, contraband lashed to his back, dark lantern in the left hand, poison knives in the right"""
from p2_lib import *
GR='#9dff3c'
def knife(M_,steel,grip_,L=.5,g=1.6):
    """leaf-bladed throwing knife along local Z, grip below the origin, venom running down the blade"""
    with grp(M_):
        ve=ember_('venom','#58f010',.85)
        o,X=flatblade([V((0,0,0)),V((0,0,L*.3)),V((0,0,L*.65)),V((0,0,L))],[.05,.105,.08,.004],[.022,.022,.016,.003],ve,(1,0,0),n=24)
        sweep([(0,.0,-.02),(0,0,L*.45),(0,0,L*.8)],[.012,.016,.003],steel,k=6,flat=(1.2,.8)); sweep([(-.055,0,0),(.055,0,0)],.014,steel,k=6,n=6); sweep([(0,0,0),(0,0,-.09),(0,0,-.18)],[.015,.019,.016],grip_,k=8,n=10,lump=.15); torus((0,0,-.2),.024,.008,steel,(0,1,0),k=6,n=12)
def build(pose):
    start(); at=pose=='a'; R_=random.Random(8)
    oil=M('oil','#2c5a46','#0c1d1c','#4a5a30',.25,.42,0,3.5,.3,wet=.32,streak=.15,streakc='#7fa088',edge=.45,edgec='#d8f0d0'); in_=M('in','#5a4a34','#1e1812',None,0,.75,0,6,.5,streak=.3); dark=M('dk','#39423f','#11181a',None,0,.6,0,6,.5,wet=.2); lea=M('lea','#8a5c36','#2a180f',None,0,.42,0,8,.5,wet=.4,edge=.9); iron=M('iron','#6b767a','#23292d','#8a4a2a',.4,.36,.8,8,.5,edge=1); steel=M('steel','#a9b6b2','#3d4a48',None,0,.28,.85,7,.4,edge=1,edgec='#ffffff'); brass=M('brass','#d3a04a','#5a3b18','#3f8a78',.35,.32,.75,9,.5,edge=.9,edgec='#ffe9b0'); rp=M('rope','#c2a368','#5d4a2e',None,0,.85,0,20,.6); sack=M('sack','#c0a676','#64502f','#5b6a4a',.3,.8,0,7,.6,streak=.4,streakc='#4a3d28',edge=.5); wood=M('wood','#a5763f','#3f2714','#5b6a3a',.25,.55,0,5,.7,st=(3,3,.4),edge=.7,wet=.2); klp=M('kelp','#6d8a3a','#25371f',None,0,.35,0,7,.3,wet=.6); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); wax=M('wax','#b8402c','#5a1814',None,0,.35,0,9,.3,wet=.6); glv=M('glv','#64422a','#20140d',None,0,.45,0,8,.5,wet=.3,edge=.8)
    UP=Matrix.Translation((.3,0,-.05))@pivot((0,0,1.05),18,-6,-20) if at else pivot((0,0,1.05),6,3,4); X=lambda p:UP@V(p); wd=(-.02,.26,.1) if at else (.06,.1,.02)
    F={-1:(-.3,-.42),1:(.5,.2)} if at else {-1:(-.2,-.1),1:(.24,.1)}
    # long legs, breeches into tall turned boots
    for s in (-1,1):
        x,y=F[s]; hp=X((s*.13,0,1.12)); kn=V((x*.85,y*.55-.1,.66)) if not (at and s>0) else V((.44,.02,.66)); q=fuse([sweep([hp,hp.lerp(kn,.5),kn],[.16,.135,.1]),sweep([kn,V((x,y+.02,.36))],[.1,.085])],None,.022,3); disp(q,.05,.12); paint(q,in_); tallboot(s,x,y,lea,brass,10,1.12)
    with grp(UP):
        q=fuse([ell((0,.0,1.42),(.27,.19,.33)),ell((0,.03,1.72),(.32,.19,.17)),ell((0,0,1.12),(.23,.18,.17))],None,.025,3); disp(q,.03,.1); paint(q,dark)
        # swallow-tailed cloak: two long tails with a deep split, hem swept back
        half=lambda A,B:~((np.abs(A-.5)<.0+.13*np.clip((B-.42)/.58,0,1))&(B>.42))&(B<1-.55*np.clip((np.abs(A-.5)-.27)/.23,0,1))
        cape=robe([(1.95,.15,.15,0,.02),(1.84,.33,.23,0,.05),(1.62,.4,.3,0,.07),(1.2,.4,.33,0,.1),(.75,.48,.42,0,.13),(.3,.6,.52,0,.18)],oil,7,.075,9,.13,.0,8,wind=wd,gap=(.25,.9),nu=520,nv=200,thick=.022,keep2=half)
        robe([(1.99,.15,.15,0,.02),(1.9,.32,.24,0,.05),(1.74,.44,.32,0,.07),(1.52,.48,.36,0,.09)],oil,7,.045,14,.2,0,10,nu=420,nv=90,gap=(.1,.4),thick=.022,wind=(.05,.08,.05) if at else (0,0,0))
        # contraband: a little cask and an oilcloth parcel lashed across the small of the back, wax seals
        BP=rotM((-.1,.62,1.2),0,-12 if not at else -8,14,1.05)
        with grp(BP):
            cs=lathe(frame((-.34,.0,0),(1,0,0),(0,0,1)),[(0,.002),(.005,.12),(.03,.145),(.17,.175),(.34,.19),(.51,.175),(.65,.145),(.675,.12),(.68,.002)],wood,64,60,.012,lambda A,B:-.007*(np.abs(((A*11)%1)-.5)>.45)); [torus((-.34+t,0,0),r,.013,iron,(1,0,0),k=8,n=40,s=(1,1)) for t,r in ((.07,.156),(.2,.182),(.48,.182),(.61,.156))]
            q=ell((.0,.03,.24),(.27,.13,.115)); disp(q,.09,.12); disp(q,.02,.03); paint(q,sack); [wrap((x,.03,.24),(1,0,0),.128,.014,rp,2,up=(0,1,0),jit=.05,seed=i) for i,x in enumerate((-.13,.12))]; rope([(-.27,.05,.26),(-.1,.16,.27),(.1,.165,.26),(.27,.05,.25)],.014,rp); ell((0,.165,.255),(.045,.02,.045),wax)
            for x in (-.17,.17): sweep([(x,.0,.38),(x,.13,.33),(x,.17,.2),(x,.21,.03),(x,.17,-.1),(x,.0,-.2)],.026,lea,flat=(.3,1),up=(1,0,0),k=8)
        # knife bandolier over the hood cape: hilts and venom-bright blades
        P=[V((.34,.26,1.86)),V((.12,.43,1.7)),V((-.14,.46,1.58)),V((-.33,.34,1.5))]; sweep(P,.05,lea,n=60,flat=(.25,1),up=(0,1,0),k=10)
        for i,t in enumerate((.12,.36,.62,.88)): c=V(cr([tuple(p) for p in P],50)[int(t*49)]); knife(frame(c+V((.02,.04,.05)),(-.35,.05,-1),(1,0,0),.62),steel,wax,.5)
        # hood: tall leaning peak
        hc=V((0,-.06,2.13)); HM=pivot((0,0,1.95),2 if not at else -8,0,-10 if not at else 12)
        with grp(HM):
            o=hood(hc,oil,1.06,(-.02,.24,.27),(0,-.3,-.03),(.15,.3,.2),0,.06); sweep([hc+V((0,.17,.16)),hc+V((-.03,.29,.2)),hc+V((-.05,.35,.06)),hc+V((-.06,.35,-.08)),hc+V((-.06,.36,-.17))],[.12,.075,.042,.028,.01],oil,k=16,n=40,lump=.15); torus(hc+V((-.06,.352,-.08)),.034,.012,brass,(0,.1,1)); torus(hc+V((0,.03,-.19)),.235,.022,rp,(0,.15,1),k=8,n=40,s=(1,.95)); pt(hc+V((0,-.4,0)),.6,GR,.05)
        for i in range(3): kelp((R_.uniform(-.35,.3),.4,1.56),R_.uniform(.2,.35),klp,.018,i+20)
    sL,sR=X((.3,.02,1.8)),X((-.3,.02,1.8))
    # left hand: the dark lantern, shutter a finger open
    if not at: e=V((.66,.22,1.46)); w=V((.9,.2,1.24)); ax=V((0,0,1))
    else: e=V((.68,.34,1.5)); w=V((.9,.42,1.26)); ax=U((-.26,-.12,1))
    arm(sL,e,w,.1,oil,dark,6,5,.025,.1,.05,upto=.72); cuff(e,w,.5,.92,.09,.105,lea,brass); hand(w,V((.1,-.15,-1)) if not at else V((.5,0,-.7)),V((-1,0,0)),glv,1.2,1.2,None,.12,1,r=1.1)
    c=w+V((.0,-.03,-.19)) if not at else w+V((.1,0,-.14))
    with grp(frame(c,ax,(1,0,0),.92)):
        torus((0,0,-.06),.1,.014,iron,(0,1,0),s=(1,1)); lathe(Matrix.Identity(4),[(-.17,.02),(-.2,.07),(-.24,.13),(-.27,.155)],iron,50,24,.015); lathe(Matrix.Identity(4),[(-.27,.135),(-.45,.14),(-.62,.135)],iron,60,40,.014,None,lambda A,B:~((np.abs(((A*3)%1)-.5)<.13)&(B>.16)&(B<.86))); lathe(Matrix.Identity(4),[(-.62,.16),(-.66,.165),(-.7,.12)],iron,50,10,.015); [torus((0,0,z),.147,.011,brass) for z in (-.28,-.6)]; ell((0,0,-.45),(.095,.095,.15),glow('#ff9a2a',3.2),seg=20)
    q=c-U(ax)*.42; pt(q+V((-.05,.3,0)),2.2,'#ffae4a',.05); GL.append((q,.42,'#ffb04a',.75))
    # right hand: a fan of poison knives, or the throw
    if not at: e=V((-.6,.16,1.42)); w=V((-.72,-.1,1.62)); d=V((-.35,-.15,1)); pn=V((.6,-1,0))
    else: e=V((-.28,-.3,1.8)); w=V((-.42,-.62,1.95)); d=V((-1,-.5,.35)); pn=V((0,-.6,-1))
    arm(sR,e,w,.1,oil,dark,6,4,.025,.1,.06,upto=.7); cuff(e,w,.5,.92,.09,.105,lea,brass); hand(w,d,pn,glv,1.25,.95 if not at else .25,None,.2 if not at else .5,1,r=1.1)
    if not at:
        c=w+U(d)*.2
        for i in range(5): a=math.radians(-52+26*i); dr=V((-.3+math.sin(a)*-1.0,-.06,math.cos(a))).normalized(); knife(frame(c+dr*.12+V((0,.015*i,0)),dr,(0,1,0) if 0 else (dr.z,0,-dr.x),.82),steel,lea,.5)
        pt(c+V((-.1,.25,.2)),1.6,GR,.08); GL.append((c+V((-.12,0,.28)),.5,GR,.32))
    else:
        c=w+U(d)*.2
        for i,(dx,dy,dz,k_) in enumerate(((-.02,-.25,.36,.66),(-.17,-.3,.18,.7),(-.22,-.35,-.03,.7),(-.1,-.3,-.25,.66))): p=c+V((dx,dy,dz)); dr=U((dx*1.2-.34,dy-.2,dz*.75+.08)); knife(frame(p,dr,(dr.z,0,-dr.x),k_),steel,lea,.5); GL.append((p+dr*.2,.32,GR,.4)); tr=fire_mat('#4fe010','#b8ff60',1.2,1.2,-9,9,.35); sweep([p-dr*.2,p-dr*.32,p-dr*.5],[.016,.012,.002],tr,k=8,n=10)
        pt(c+V((-.25,.25,.1)),2.2,GR,.1)
    finish2('h_stalker',pose,3.5,1.5,157,k=.95)
if __name__=='__main__': go('h_stalker',build)
