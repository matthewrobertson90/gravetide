from r2 import *
OUTL=[(-.13,-.62),(.13,-.62),(.27,.26),(.17,.62),(-.17,.62),(-.27,.26)]   # coffin outline, head end up
def slab(y0,y1,m,k=1.0,seed=0,seams=4):
    """hexagon of planks between two depths"""
    n=26; m_=46; vs=[];fs=[]
    def hw(z): return np.interp(z,[-.62,.26,.62],[.13,.27,.17])*k
    Z=np.linspace(-.62*k,.62*k,m_); X=np.linspace(-1,1,n); XX,ZZ=np.meshgrid(X,Z); W=hw(ZZ/k)
    def layer(y,sg): 
        x=XX*W; g=np.abs(((x/.27+1)*seams*.5)%1-.5); groove=.012*ss(.44,.5,g); gr=.006*fbm(np.stack([x*26,ZZ*2.2,x*0+seed],-1),3,seed); return np.stack([x,np.full_like(x,y)+sg*(gr-groove),ZZ],-1).reshape(-1,3)
    a,b=layer(y0,-1),layer(y1,1); N=n*m_; I=np.arange(N).reshape(m_,n); q=lambda A:np.stack([A[:-1,:-1],A[:-1,1:],A[1:,1:],A[1:,:-1]],-1).reshape(-1,4); f=np.vstack([q(I),q(I)[:,::-1]+N]); per=np.r_[I[0,:],I[1:,-1],I[-1,-2::-1],I[-2:0:-1,0]]; nx=np.roll(per,-1); f=np.vstack([f,np.stack([per,per+N,nx+N,nx],-1)]); 
    return mesh(np.vstack([a,b]),f,m,np.r_[np.stack([a[:,0]*3,a[:,2]*3],-1),np.stack([b[:,0]*3,b[:,2]*3],-1)])
def coffin(M_,wood,wood2,brass,iron,rp,pale,open_,hinge,C,barn,k=1.0,fingers=None,lit=1):
    """small coffin, faces -Y, lid hinged on side hinge (+1 right) and opened by open_ degrees"""
    with grp(M_):
        D=.3; slab(D-.03,D,wood,1,3)
        for i in range(6):
            a,b=V((OUTL[i][0],0,OUTL[i][1])),V((OUTL[(i+1)%6][0],0,OUTL[(i+1)%6][1])); d=(b-a); L=d.length; ang=math.atan2(d.x,d.z); box(((a+b)/2+V((0,D/2,0))),(.034,D,L+.03),wood if i%2 else wood2,(0,ang,0),.008,.012,i+4,7)
            for t in (.2,.8): ell(a.lerp(b,t)+V((0,.02,0)),(.014,.014,.014),brass,seg=8)
            for y in (.045,.255): sweep([a+V((0,y,0)),b+V((0,y,0))],.0205,iron if 0 else brass,flat=(1,1),k=7,n=8)
        G=M('lin','#a9c9cc','#3f6f7d','#54706a',.3,.6,0,7,.6,emit='#5cc4ea',es=.07*lit,streak=.3,streakc='#3f5a58') ; o=slab(D-.075,D-.05,G,.9,5); 
        nt=G.node_tree; N=nt.nodes; Lk=nt.links; tc=N.new('ShaderNodeTexCoord'); mp_=N.new('ShaderNodeMapping'); mp_.inputs['Scale'].default_value=(1/.24,0,1/.6); mp_.inputs['Location'].default_value=(0,0,-.1); gr=N.new('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'; pw=N.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=1.9; ml=N.new('ShaderNodeMath'); ml.operation='MULTIPLY'; ml.inputs[1].default_value=2.6*lit**.6; Lk.new(tc.outputs['Object'],mp_.inputs[0]); Lk.new(mp_.outputs[0],gr.inputs[0]); Lk.new(gr.outputs[1],pw.inputs[0]); Lk.new(pw.outputs[0],ml.inputs[0]); Lk.new(ml.outputs[0],N['Principled BSDF'].inputs['Emission Strength']) # the light that gets one of them up again
        for z,r_ in ((.14,.34),(-.14,.3),(.36,.2)): GL.append((V((0,.1,z)),r_*k,'#a8e6ff',.55*lit**.5))
        for i in range(7): z=-.5+i*.15; sweep([(-.2*np.interp(z,[-.62,.26,.62],[.6,1.2,.8]),D-.085,z+.03*math.sin(i*2)),(0,D-.1,z-.03),(.2*np.interp(z,[-.62,.26,.62],[.6,1.2,.8]),D-.085,z+.03*math.cos(i*3))],.014,G,k=7,n=16)
        for s in (-1,1): # quilted, ruined lining at the rim
            for i in range(9): z=-.52+i*.125; x=s*(np.interp(z,[-.62,.26,.62],[.13,.27,.17])-.035); ell((x,.07,z),(.028,.05,.075),pale,seg=12)
        for s in (-1,1): # rope handles
            for z in (.18,-.22): x=s*(np.interp(z,[-.62,.26],[.13,.27])+.015); torus((x,.15,z+.09),.028,.009,brass,(1,0,0),k=6,n=14); torus((x,.15,z-.09),.028,.009,brass,(1,0,0),k=6,n=14); rope([(x+s*.02,.15,z+.09),(x+s*.06,.13,z+.02),(x+s*.06,.13,z-.05),(x+s*.02,.15,z-.09)],.013,rp)
        with grp(pivot((hinge*.27,0,0),0,0,hinge*-open_ if 0 else -hinge*open_)):
            slab(-.05,-.005,wood2,1.07,9); 
            for i in range(6): a,b=V((OUTL[i][0]*1.05,-.045,OUTL[i][1]*1.05)),V((OUTL[(i+1)%6][0]*1.05,-.045,OUTL[(i+1)%6][1]*1.05)); sweep([a,b],.019,brass,k=7,n=8); ell(a+V((0,-.012,0)),(.03,.02,.03),brass,seg=10)
            # tide mark: a brass anchorless plate, and a level line with a half sun, the town's sign for gone under
            box((0,-.062,.26),(.2,.018,.12),brass,(0,0,0),.006,.006,3,4); sweep([(-.07,-.076,.245),(.07,-.076,.245)],.007,iron,k=6); sweep([(math.cos(a)*.045,-.076,.245+math.sin(a)*.045) for a in np.linspace(0,math.pi,9)],.006,iron,k=6)
            for z in (-.08,-.34): box((0,-.058,z),(.34 if z>-.2 else .27,.02,.05),iron,(0,0,.0),.005,.008,int(z*50),5); [ell((s*(.13 if z>-.2 else .1),-.074,z),(.015,.012,.015),brass,seg=8) for s in (-1,1)]
        if fingers: # somebody inside is holding the rim
            s,z=fingers
            for i in range(4): zz=z+i*.047; x=s*np.interp(zz,[-.62,.26,.62],[.13,.27,.17]); sweep([(x-s*.05,.06,zz+.01),(x-s*.012,-.026,zz+.006),(x+s*.022,-.035,zz),(x+s*.036,.02,zz-.004),(x+s*.034,.05,zz-.006)],[.017,.019,.018,.016,.009],pale,k=9,n=18)
    c=M_@V((0,.02,.08)); GL.append((c,.75*k,C,.55*lit)); n=(M_.to_3x3()@V((0,-1,0))).normalized(); return c,n
def build(pose):
    start(); at=pose=='a'; R_=random.Random(12); C='#7fdcff'
    coat=M('coat','#454c5c','#0e1118','#34504e',.35,.38,0,4,.5,wet=.7,streak=.5,streakc='#9aa6ae',edge=.9,edgec='#dfe8f2'); coat2=M('coat2','#5a5668','#15131d','#3a4a4a',.3,.42,0,5,.5,wet=.6,streak=.4,streakc='#a9a7b4',edge=.8,edgec='#e4e0f0'); vest=M('vest','#4a2a32','#180c10',None,0,.5,0,6,.5,streak=.4,streakc='#8d8078',edge=.6); shirt=M('shirt','#d6cfbb','#7f7f74','#6f7a58',.3,.7,0,6,.45,streak=.4,streakc='#5a5648'); skin=M('skin','#c2bfae','#6f7a78','#7a5f68',.28,.4,0,8,.45,wet=.6,sss=.15); glove=M('glove','#e9e3d2','#8f9088','#6f7a58',.3,.6,0,8,.5,streak=.35,streakc='#6b6656',edge=.4,wet=.2); hairm=M('hair','#a39d94','#3a3a40',None,0,.35,0,9,.45,wet=.7,edge=.7); lea=M('lea','#54402f','#1a100c',None,0,.38,0,8,.5,wet=.6,edge=.9)
    wood=M('wood','#9a6c43','#38231a','#4f6a4a',.35,.5,0,5,.7,st=(5,5,.7),edge=.9,wet=.3,streak=.3); wood2=M('wood2','#b07e4e','#46291b','#4f6a4a',.32,.45,0,5,.7,st=(5,5,.6),edge=.9,wet=.35,streak=.35); brass=M('brass','#d9a64c','#5f3f1a','#3f8a78',.45,.3,.8,9,.5,edge=.9,edgec='#ffe9b0'); iron=M('iron','#6b777a','#20272b','#9a4a26',.5,.4,.8,8,.6,edge=1,edgec='#e6f0f0'); rp=M('rope','#c2a368','#5d4a2e',None,0,.85,0,20,.6); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); klp=M('kelp','#6d8a4a','#22331f',None,0,.32,0,6,.35,wet=.7,edge=.6); pale=M('pale','#cfe3e6','#7d9ba6',None,0,.45,0,8,.4,wet=.4,sss=.1)
    wd=(.12,.14,.05) if at else (0,0,0); tw=pivot((0,0,1.0),6,3,-16) if at else pivot((0,0,1.0),0,0,0); X=lambda p:tw@V(p)
    for s in (-1,1):
        x=s*.19+(.0 if not at else s*.1); y=(-.16 if s>0 else .2)*at-.06; sweep([(s*.17,.02,1.0),(x,y-.02,.55),(x,y+.02,.2)],[.16,.125,.1],coat2,lump=.12); boot(s,x+s*.02,y,lea,.3,0,iron,14,1.18,1.12)
    # frock coat, open over the waistcoat; shoulders far in front of the hips
    with grp(tw):
        q=fuse([ell((0,-.06,1.32),(.34,.27,.36)),ell((0,-.12,1.66),(.44,.29,.26)),ell((0,.12,1.78),(.36,.26,.2)),ell((0,-.02,1.0),(.33,.26,.2))],None,.035,3); paint(q,vest)
        for i in range(5): ell((0,-.345-.02*math.sin(i),1.56-.1*i),(.019,.014,.019),brass,seg=10)
        robe([(1.9,.24,.22,0,-.06),(1.8,.5,.36,0,-.06),(1.5,.5,.38,0,-.02),(1.1,.47,.38,0,.02),(.7,.58,.48,0,.06),(.3,.68,.56,0,.12)],coat,10,.075,9,.2,.02,9,wind=wd,gap=(.16,.36),nu=540,nv=190)
        robe([(1.96,.23,.22,0,-.08),(1.86,.5,.37,0,-.08),(1.66,.64,.46,0,-.06),(1.44,.68,.5,0,-.04)],coat2,11,.05,4,.12,0,12,gap=(.24,.5),nu=420,nv=90); robe([(1.98,.2,.2,0,-.1),(1.9,.42,.33,0,-.09),(1.74,.55,.42,0,-.07)],coat,10,.035,14,.1,0,12,gap=(.24,.42),nu=380,nv=60)
        # the white mourning scarf, knotted at the hip
        P=[(.3,-.32,1.9),(.1,-.47,1.66),(-.14,-.5,1.38),(-.36,-.42,1.14)]; sweep(P,[.07,.085,.085,.06],shirt,n=60,flat=(.2,1),up=(-.3,-1,.2),lump=.22); q=V((-.38,-.44,1.12)); ell(q,(.07,.05,.06),shirt); [sweep([q,q+V((-.03*j-.02,-.05,-.18)),q+V((-.05*j,-.04,-.42-.1*j))],[.03,.065,.075],shirt,n=30,flat=(.2,1),up=(0,-1,0),lump=.25,seed=j,twist=.5) for j in (0,1)]
        robe([(1.99,.11,.1,0,-.24),(1.92,.16,.13,0,-.25)],shirt,6,.012,3,0,0,nu=140,nv=20)
        # long face sunk in front of the shoulders
        hc=V((-.0,-.46,1.86)); HM=pivot(hc,10 if not at else -2,-6,2 if not at else 12)
        with grp(HM):
            head(hc,skin,1.22,.86,1.35,1.05,1.7,.9 if at else 0,1.0,lid=.6 if not at else .2,eye='#bff0ff',lit=2.4 if not at else 5,eyecol='#c9d2cf')
            for k in (-1,1): GL.append((hc+V((k*.051,-.16,.008)),.09,C,.7))
            hair([(hc+V((k*(.12+.012*j),-.06+.03*j,-.02-.035*j)),V((k,-.5,0))) for k in (-1,1) for j in range(4)],hairm,54,.3,.0095,5,(0,-.12,-1),.03,.025) # weeping side whiskers
            hair([(hc+V((k*.02,.0,.155)),V((k*.8,-.2,.6))) for k in (-1,1)],hairm,16,.26,.008,8,(0,.1,-1),.09,.03)
            # low flat undertaker's hat with crape round it
            H0=hc+V((0,.02,.1)); lathe(rotM(H0,-7,4,0),[(.0,.25),(.012,.27),(.03,.25),(.035,.155),(.06,.15),(.13,.156),(.19,.165),(.2,.14),(.202,.02)],coat,72,90,.014,lambda A,z:.008*np.sin(A*12.57)*(z<.034)+.006*fbm(np.stack([A*9,z*9,z*0],-1),2,3)); lathe(rotM(H0,-7,4,0),[(.045,.166),(.08,.17),(.115,.17)],coat2,60,20,.012,lambda A,z:.006*np.sin(A*60))
            for j in range(3): b=H0+V((.12+.03*j,.1,.08)); kelp(b,.6,coat2,.05,j+4,.07,(.25,.15,-1)) if 0 else sweep([b,b+V((.09,.03,-.12)),b+V((.13+.05*j,.0,-.36)),b+V((.16+.07*j+.2*at,.02,-.62-.06*j))],[.03,.05,.055,.02],coat2,n=40,flat=(.12,1),up=(-.6,-1,0),lump=.3,seed=j,twist=.8)
    # coffin
    if not at: cm=rotM((.1,.36,1.93),-4,13,4,1.36); c,n=coffin(cm,wood,wood2,brass,iron,rp,pale,42,1,C,barn,fingers=(-1,.02)); pt(c+n*.2+V((-.12,0,.1)),7,C,.08)
    else: cm=rotM((-.46,-.72,1.2),-4,-33,2,1.3); c,n=coffin(cm,wood,wood2,brass,iron,rp,pale,118,-1,C,barn,fingers=(1,.1),lit=1.9); pt(c+n*.35,16,C,.1); pt(c+n*.12,5,C,.08)
    if at:
        d=(n+V((-1.1,0,.35))).normalized(); RAYS.append((c-n*.05,c+d*.95,.42,.8,'#8fdcff',1.15,4))
        for i in range(18): t=R_.random(); p=c+n*(.1+t*.6)+V([R_.gauss(0,.18) for _ in range(3)]); ell(p,(R_.uniform(.006,.013),)*3,glow('#a8e8ff',5),seg=8)
        GL.append((c+n*.2,1.0,C,.6)); GL.append((c+n*.1,.45,'#d8f4ff',.6))
    # straps over both shoulders
    if not at:
        for s in (-1,1): rope([(s*.2,.3,1.98),(s*.23,.02,2.0),(s*.25,-.3,1.86),(s*.27,-.44,1.6),(s*.3,-.36,1.3),(s*.4,.1,1.2)],.026,rp)
    # arms, too long, in white gloves
    for s in (-1,1):
        sh=X((s*.44,-.08,1.74))
        if at: e,w,d,ax,pn=((V((-.78,-.02,1.86)),V((-.72,-.42,2.02)),(-.25,-.9,-.05),None,(.15,-.1,-1)) if s<0 else (V((.62,-.3,1.22)),V((.3,-.66,.78)),(-.75,-.4,.1),None,(-.2,.3,1)))
        else: e,w,d,ax,pn=((V((-.74,-.1,1.3)),V((-.4,-.52,1.2)),(.75,-.12,.4),None,(.2,1,-.2)) if s<0 else (V((.72,.0,1.24)),V((.74,-.2,.78)),(.02,-.12,-1),None,(-.6,-.5,0)))
        arm(sh,e,w,.13,coat,coat2,7,3+s,.035,.12,.07,upto=.72); cuff(e,w,.66,.86,.1,.112,coat2,None,.02); cuff(e,w,.84,.95,.072,.07,shirt,None,.012); hand(w,d,pn,glove,1.5,1.0 if (at or s<0) else .32,None,.3,-s if 0 else (1 if s<0 else -1),r=.92)
    bs=[o for o in bpy.data.objects if o.name.startswith('robe')]; barnacles(bs[0],70,.036,barn,lambda p,n:p[2]<.8 and p[1]<.2,3,3,.0); barnacles(bs[1],26,.034,barn,lambda p,n:p[0]>.3,6,3,.0)
    for i in range(7): kelp((R_.uniform(-.6,.6),-.3,1.55),R_.uniform(.25,.5),klp,.024,i+30)
    finish('bearer',pose,3.0,1.36,16,cx=0,k=1.1)
if sys.argv[1]=='P': post('bearer',.9)
else: build(sys.argv[1])
