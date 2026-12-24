"""The Tallyman from behind: tusk-crowned helm, oxblood storm coat, a whale's shoulder-blade on his back with the debts cut into it, and a flensing glaive"""
from p2_lib import *
CO='#ff5a3c'
def build(pose):
    start(); at=pose=='a'; R_=random.Random(3)
    coat=M('coat','#5a2826','#1c0f12','#283034',.32,.5,0,4,.5,wet=.4,streak=.35,streakc='#8f6a58',edge=.6,edgec='#ffcaa8'); dark=M('dk','#3a4146','#12181b',None,0,.6,0,6,.5,streak=.3,wet=.2); lea=M('lea','#7a5232','#26150d',None,0,.45,0,8,.5,wet=.35,edge=.9); iron=M('iron','#77838a','#242b30','#9a4a26',.45,.36,.8,7,.6,edge=1,wet=.2); steel=M('steel','#8f9b9d','#39454a','#8a4a2a',.25,.28,.85,6,.4,edge=1,edgec='#ffffff'); bone=M('bone','#e2d6b8','#8f7a55','#7a5a42',.25,.42,0,5,.5,sss=.08,wet=.25,streak=.25,streakc='#5a4a33',edge=.6); red=M('red','#96382a','#3c1214',None,0,.4,0,5,.6,wet=.6,sss=.1,edge=.7); rp=M('rope','#c2a368','#5d4a2e',None,0,.85,0,20,.6); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); brass=M('brass','#d3a04a','#5a3b18','#3f8a78',.35,.32,.75,9,.5,edge=.9,edgec='#ffe9b0'); klp=M('kelp','#6d8a3a','#25371f',None,0,.35,0,7,.3,wet=.6); wood=M('wood','#8a6a44','#38261a',None,0,.6,0,5,.6,st=(3,3,.4),edge=.6); ember=ember_('ember','#ff3612',3.6 if at else 3.0); cut_=glow('#3a0f0a',.4)
    UP=Matrix.Translation((.28,0,-.06))@pivot((0,0,1.0),12,-9,-24) if at else pivot((0,0,1.0),3,0,0); X=lambda p:UP@V(p); wd=(.34,.22,.1) if at else (.02,.03,0)
    F={-1:(-.3,-.32),1:(.64,.26)} if at else {-1:(-.25,-.06),1:(.25,.06)}
    for s in (-1,1):
        x,y=F[s]; sweep([(s*.17,0,1.0),(x*.95,y*.7-.03,.6),(x,y,.3)],[.2,.17,.14],dark,lump=.08); boot(s,x,y,lea,.4,0,iron,14,1.5,1.12)
    robe([(1.3,.42,.33,0,0),(1.0,.5,.4,0,0),(.62,.62,.5,0,.03),(.3,.75,.6,0,.07)],coat,7,.085,6,.09,0,9,nu=420,nv=150,wind=wd,gap=(.2,.5),keep2=lambda A,B:~((np.abs(A-.52)<.006+.05*np.clip(B-.35,0,1))&(B>.35)),thick=.03)
    with grp(UP):
        q=fuse([ell((0,.02,1.5),(.5,.34,.42)),ell((0,.06,1.86),(.52,.31,.24)),ell((0,.0,1.15),(.42,.34,.25))],None,.03,3); disp(q,.07,.25); disp(q,.02,.06); paint(q,coat)
        for z,r in ((1.12,.05),): sweep([(math.sin(a)*.49,.0-math.cos(a)*.41,z+.02*math.sin(a*2)) for a in np.linspace(0,6.28,40)],r*1.5,lea,flat=(1,.28),up=(0,0,1),k=10)
        rope([(math.sin(a)*.51,-math.cos(a)*.43,1.2+.025*math.sin(a*3)) for a in np.linspace(0,6.4,40)],.028,rp); rope([(math.sin(a)*.52,-math.cos(a)*.44,1.255+.02*math.sin(a*2+1)) for a in np.linspace(0,6.4,40)],.026,rp)
        # shoulder yoke
        cape=robe([(2.12,.2,.2,0,.03),(2.03,.44,.33,0,.06),(1.84,.62,.43,0,.06),(1.6,.67,.47,0,.05)],coat,8,.05,14,.22,0,12,nu=420,nv=100,gap=(.05,.3),thick=.028)
        # pauldrons: crusted red one on the blade arm, dished iron on the other
        q=fuse([ell((-.6,.03,1.92),(.27,.27,.22),rot=(0,-.35,0)),ell((-.5,.12,2.0),(.18,.17,.13)),ell((-.72,.1,1.82),(.15,.18,.14))],None,.022,3); disp(q,.09,.12); disp(q,.03,.04); paint(q,red); barnacles(q,34,.05,barn,lambda p,n:n[2]>-.2,4,3.0,-.1)
        for i,(r,z,x) in enumerate(((.3,1.9,.62),(.265,1.79,.7),(.23,1.68,.75))):
            o=ell((x,.03,z),(r,r*1.02,.17),None,(0,.5,0)); cut(o,ell((x-.02,.03,z-.07),(r*.93,r*.95,.17),None,(0,.5,0))); disp(o,.03,.12); paint(o,iron)
            rivets([(x+.93*r*math.cos(a)*.88+.05,.03+.93*r*math.sin(a),z-.02-.5*r*math.cos(a)*.88+.05) for a in np.linspace(-.6,2.6,6)],.018,brass)
        # the tally: a whale's shoulder-blade lashed to his back
        BM=rotM((-.17,.5,1.62),-7,-4,20,1.06); 
        with grp(BM):
            q=fuse([sweep([(0,0,.44),(0,.03,.26),(0,.04,.02),(0,.02,-.26),(.0,-.02,-.4)],[.13,.17,.3,.39,.36],flat=(.17,1),up=(0,1,0),k=28),ell((0,0,.42),(.16,.085,.11)),sweep([(.02,.05,.34),(.16,.1,.05),(.31,.05,-.34)],[.045,.045,.03]),sweep([(-.36,.0,-.36),(-.12,.02,-.45),(.1,.02,-.43),(.37,.0,-.35)],[.05,.05,.055,.05],k=12)],None,.013,3); cut(q,ell((0,.03,.41),(.05,.2,.05)),ell((-.2,.0,-.52),(.09,.2,.07)),ell((.33,0,-.5),(.12,.2,.08))); disp(q,.035,.1); disp(q,.012,.03); paint(q,bone)
            Tl=[((-.2+.115*i+R_.uniform(-.01,.01),0,.1+R_.uniform(-.02,.02)),(-.25+.13*i,0,-.3-.03*(i%2))) for i in range(4)]+[((-.32,0,-.2),(.26,0,.0))]
            for i,(a,b) in enumerate(Tl):
                a,b=V(a),V(b); P=[]
                for t in np.linspace(0,1,9):
                    p=a.lerp(b,t); h=q.ray_cast(p+V((0,.6,0)),V((0,-1,0))); P.append(V((p.x,(h[1].y if h[0] else .06)+.006*(i==4),p.z)))
                w=.027; ws=[.3,.9,1,1,.95,.95,.85,.7,.2]; sweep([p+V((0,.006,0)) for p in P],[w*.8*x for x in ws],ember,k=8,flat=(.4,1),up=(0,1,0)); sweep([p-V((0,.003,0)) for p in P],[w*1.95*x for x in ws],cut_,k=8,flat=(.32,1),up=(0,1,0))
            pt((0,.35,-.1),2.0 if at else .9,'#ff3a1a',.1); GL.append((V((-.02,.1,-.1)),.62 if at else .5,CO,.6 if at else .42))
        for a,b in (((-.4,.38,2.02),(.42,.36,1.2)),((.4,.38,2.02),(-.42,.36,1.2))): rope([a,V(a).lerp(V(b),.25)+V((0,.13,0)),V(a).lerp(V(b),.75)+V((0,.12,0)),b],.024,rp)
        # ledger, tally sticks and pennies on the belt
        book(rotM((.38,.4,.96),6,-6,205,.72),lea,bone,brass,.34,.42,.13,3)
        for i in range(5): sweep([(-.3-.04*i,.42-.015*i,1.12),(-.31-.05*i,.47-.015*i,.86-.03*(i%2))],[.02,.017],bone,k=7,n=8,lump=.2,seed=i)
        # standing collar, gorget and helm
        lathe(frame((0,.06,1.98),(0,.12,1),k=1),[(0,.27),(.1,.27),(.2,.3),(.235,.31)],coat,90,40,.035,None,lambda A,B:np.abs(((A+.0)%1)-.0)>.1)
        hc=V((0,-.05,2.3)); HM=pivot((0,0,2.1),6 if not at else -2,0,-4 if not at else 14)
        with grp(HM):
            lathe(frame((0,-.05,2.06),(0,.05,1)),[(0,.34),(.03,.33),(.09,.28),(.16,.26)],iron,90,40,.024,lambda A,B:.012*np.sin(A*2*np.pi*14)*(B<.05)); h=ell(hc,(.27,.3,.3),None,seg=64); disp(h,.03,.13); disp(h,.01,.03); paint(h,iron)
            sweep([hc+V((0,math.sin(t)*.31,math.cos(t)*.31)) for t in np.linspace(-1.3,2.2,20)],.03,brass,flat=(.5,1.2),k=8); 
            for z,r in ((-.02,.302),(-.17,.268)): sweep([hc+V((math.sin(a)*r,-math.cos(a)*r*1.1,z)) for a in np.linspace(0,6.28,40)],.03,iron,flat=(1.1,.45),up=(0,0,1),k=8); rivets([hc+V((math.sin(a)*(r+.014),-math.cos(a)*(r+.014)*1.1,z)) for a in np.linspace(0,6.28,15)],.016,brass)
            for s in (-1,1):
                for j,(x,y,z,l,o,rr) in enumerate(((.13,.04,.25,.78,.18,.062),(.21,.07,.14,.6,.33,.055),(.27,.03,.0,.44,.4,.046))):
                    b=hc+V((s*x,y,z)); d=V((s*(.35+.35*j),.12,1-.28*j)).normalized(); e=b+d*l*.45+V((s*.07*(1+.5*j),.03,0)); t=b+V((s*(o*.62),.05,l)); sweep([b-d*.06,b+d*l*.18,e,e.lerp(t,.6)+V((s*.02,0,0)),t],[rr*1.12,rr,rr*.8,rr*.45,.004],bone,k=14,n=50,lump=.1,seed=j+s); wrap(b+d*.035,d,rr*1.12,.014,rp,4,seed=j)
            barnacles(h,16,.04,barn,lambda p,n:p[0]<-.02 and p[1]>0,2,3,-.2); pt(hc+V((0,-.5,.0)),1.6,'#ff3a20',.05); GL.append((hc+V((-.16,-.3,.0)),.26,CO,.35))
        for i in range(5): kelp((R_.uniform(-.55,.5),.42+.05*R_.random(),1.62),R_.uniform(.2,.42),klp,.022,i+20)
        barnacles(cape,16,.035,barn,lambda p,n:p[0]>.1 and p[1]>.1,7,2.4,.0)
    # the glaive: ash pole, iron socket, long flensing blade
    if not at: g=V((-.98,-.02,1.16)); ax=U((-.07,-.05,1)); lo=g-ax*1.0; L=1.46
    else: g=V((-.5,-.5,1.66)); ax=U((-.8,-.12,.58)); lo=g-ax*1.08; L=1.45
    bl0=lo+ax*L; side=U(V((-1,-.15,0))-ax*V((-1,-.15,0)).dot(ax)) if not at else U(V((-.2,.55,-1))-ax*V((-.2,.55,-1)).dot(ax))
    sweep([lo,lo.lerp(bl0,.5),bl0],[.034,.038,.036],wood,k=12,n=40,lump=.06); sweep([bl0-ax*.2,bl0-ax*.05,bl0+ax*.1],[.05,.062,.055],iron,k=12); wrap(bl0-ax*.12,ax,.055,.015,rp,6); wrap(lo+ax*.5,ax,.04,.013,rp,7); wrap(g,ax,.042,.013,lea,9); sweep([lo-ax*.1,lo,lo+ax*.08],[.012,.05,.045],iron,k=12)
    P=[bl0-ax*.02,bl0+ax*.22+side*.05,bl0+ax*.58+side*.08,bl0+ax*.95-side*.0,bl0+ax*1.27-side*.24]; o,E_=flatblade(P,[.1,.25,.34,.29,.01],[.045,.04,.032,.022,.004],steel,side,edge=(glow('#ff2008',1.6 if at else .7),.007 if not at else .01),nick=.12)
    sweep([bl0+ax*.03-side*.08,bl0+ax*.1-side*.16,bl0+ax*.02-side*.26],[.04,.03,.004],steel,k=8)
    for i in range(3): torus(bl0+ax*(.22+.13*i)-side*.02,.022,.007,brass,ax.cross(side),k=6,n=12)
    if at: [GL.append((P[i],.4,CO,.22)) for i in (1,2,3)]
    # arms
    sR=X((-.52,.02,1.86)); sL=X((.52,.02,1.86))
    if not at:
        w=shaft(g,(-.75,-.6,-.1),ax,lea,1.5,1); e=V((-.84,.3,1.46)); arm(sR,e,w,.175,coat,dark,6,4,.03,.12,.05,upto=.7); cuff(e,w,.42,.86,.15,.17,lea,brass)
        e=V((.92,.24,1.42)); w=V((1.0,.12,1.02)); arm(sL,e,w,.175,coat,dark,6,5,.03,.12,.05,upto=.7); cuff(e,w,.42,.9,.15,.17,lea,brass); hand(w,V((-.08,-.1,-1)),V((-1,-.2,0)),lea,1.5,1.15,None,.12,1,r=1.15)
        p=w+V((-.03,-.04,-.24)); chain([p,p+V((.0,.02,-.16)),p+V((.01,.03,-.36))],.026,iron); q=p+V((.01,.03,-.46)); ell(q,(.085,.085,.1),iron); torus(q+V((0,0,.11)),.03,.011,iron,(0,1,0))
    else:
        w=shaft(g,(-.35,-.75,.25),ax,lea,1.5,1); e=V((-.86,.02,1.42)); arm(sR,e,w,.175,coat,dark,6,4,.03,.12,.05,upto=.7); cuff(e,w,.42,.86,.15,.17,lea,brass)
        g2=g-ax*.78; w=shaft(g2,(-.35,-.75,.1),ax,lea,1.5,-1); e=V((.62,.0,1.28)); arm(sL,e,w,.175,coat,dark,6,5,.03,.12,.05,upto=.7); cuff(e,w,.42,.86,.15,.17,lea,brass)
    finish2('h_reaver',pose,3.9,1.68,157,k=.9)
if __name__=='__main__': go('h_reaver',build)
