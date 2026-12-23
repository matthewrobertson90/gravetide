from lib import *
def build(pose):
    start(); at=pose=='a'
    sh=M('shell','#a34c38','#3a1c24','#6f7350',.5,.42,0,3.4,.7,wet=.5,top='#8fa08a',topamt=.12,streak=.3,edge=.6,edgec='#ffd8b0'); cl=M('claw','#ad5140','#3f1c28','#8f8462',.5,.42,0,4.6,.8,wet=.45,top='#7f8f78',topamt=.1,streak=.35,edge=.7,edgec='#ffe0bd'); tip=M('tip','#efdcb6','#5a3a30',None,0,.35,0,6,.4,wet=.4); und=M('und','#c9a183','#5d4844',None,0,.45,0,6,.5,wet=.4)
    wood=M('wood','#8a6a48','#33231a','#5f6b4a',.35,.75,0,7,.7,st=(6,.8,1),uv=True,edge=.9,edgec='#e8d2a8',streak=.2); wood2=M('wood2','#5f4a38','#1f1713','#41543f',.4,.7,0,7,.7,st=(6,.8,1),uv=True,edge=.9,edgec='#cdb48a',streak=.2); iron=M('iron','#7c5a42','#2c2624','#a5572b',.6,.5,.7,9,.6,edge=.9,edgec='#ffd2a0'); brass=M('brass','#cfa24e','#5c431f','#3f8f7c',.5,.35,.8,9,.4,edge=.9); barn=M('barn','#dcd9c4','#8a968a','#5b7268',.3,.7,0,16,.5); rp=M('rope','#b99c68','#54432c',None,0,.85,0,20,.6); klp=M('kelp','#6f9040','#25371f',None,0,.35,0,7,.3,wet=.6); sail=M('sail','#c9c0a2','#6a6a58','#5f6b4a',.3,.8,0,5,.4,streak=.4,streakc='#4f5344')
    ti=.2 if at else 0; Z=.82+.1*at; Y=0
    def T(x,y,z): c,s=math.cos(ti),math.sin(ti); return V((x,y*c+z*s*.6,Z+z*c-y*s)) # rear up: front rises
    # carapace
    parts=[ell(T(0,.08,.02),(.86,.62,.36),rot=(-ti,0,0)),ell(T(0,.2,.2),(.66,.5,.3),rot=(-ti,0,0)),ell(T(-.45,.1,.12),(.4,.45,.3)),ell(T(.45,.1,.12),(.4,.45,.3)),ell(T(0,-.36,.0),(.5,.24,.22))]
    for s in (-1,1):
        for i in range(5): a=.35+i*.36; d=V((math.sin(a)*s,-math.cos(a)*.7,0)); p=T(math.sin(a)*s*.8,.08-math.cos(a)*.56,.03); parts.append(sweep([p-d*.1,p+d*.06+V((0,0,.02)),p+d*.17+V((0,0,.06))],[.12,.08,.012]))
    c=fuse(parts,sh,.02,5); disp(c,.09,.2); disp(c,.03,.06); 
    u=fuse([ell(T(0,-.12,-.18),(.62,.44,.2)),*[ell(T((i-2)*.2,-.44,-.14),(.13,.1,.16)) for i in range(5)]],und,.022,4); disp(u,.025,.06)
    # face: maxillipeds, stalk eyes under a brow of hull timber
    for s in (-1,1):
        for j in range(2): sweep([T(s*(.05+.09*j),-.56,.02),T(s*(.075+.1*j),-.64,-.1),T(s*(.03+.08*j),-.62,-.26)],[.05,.055,.018],und,lump=.15)
        for j in range(2): sweep([T(s*(.12+.05*j),-.56,.06),T(s*(.2+.12*j),-.85,.22),T(s*(.34+.2*j),-.95,.42+.1*at)],[.018,.011,.003],cl,k=8)
        e0=T(s*.17,-.5,.12); e1=T(s*.23,-.66,.33+.05*at); sweep([e0,e0.lerp(e1,.5)+V((s*.03,0,0)),e1],[.055,.042,.05],cl,k=12); q=ell(e1+V((0,0,.03)),(.078,.075,.085),M('eyeb','#122022','#050a0b',None,0,.12,0,6,.1,wet=1,ao=0) if 0 else und); ell(e1+V((0,-.03,.04)),(.07,.07,.07),M('eyeb','#16292a','#060c0d',None,0,.15,0,6,.1,wet=1)); eyes([e1+V((-.012,-.068,.05))],.046,'#4fe0a8',8,1.1,.25); ell(e1+V((-.02,-.112,.052)),(.009,.008,.034),bpy.data.materials['eyeb'])
    # legs: four a side, arched and armoured
    for s in (-1,1):
        for i in range(4):
            a=[.75,1.2,1.65,2.1][i]; d=V((math.sin(a)*s,-math.cos(a),0)); r=random.Random(i*2+s); b=T(d.x*.6,.1+d.y*.42,-.12); L=[.62,.72,.7,.6][i]; k=b+d*L*.55+V((0,0,.3+.05*(i%2)+.05*at)); f=V((b.x+d.x*L*1.02,b.y+d.y*L*1.02,.02+(.18 if at and i==0 else 0))); m=k.lerp(f,.42)+d*.07
            q=fuse([sweep([b,b.lerp(k,.5)+V((0,0,.05)),k],[.1,.115,.085],flat=(1,.75),up=(0,0,1)),ell(k,(.095,.095,.095))],cl,.019,3); disp(q,.035,.08); q=fuse([sweep([k,k.lerp(m,.6)+d*.02,m],[.08,.085,.06])],cl,.019,2); disp(q,.03,.07); sweep([m-V((0,0,-.03)),m.lerp(f,.45)+d*.025,f],[.062,.046,.006],tip,lump=.12); 
            for j in range(3): p=b.lerp(k,.35+.25*j); shard(p+V((0,0,.08)),d*.5+V((0,0,1)),.1,.028,cl,j)
    # claws: a huge crusher on our left, a slim shear on the right
    def claw(p0,p1,p2,d,up,size,op,seed):
        p0,p1,p2,d,up=V(p0),V(p1),V(p2),V(d).normalized(),V(up); up=(up-d*up.dot(d)).normalized(); w=d.cross(up); z=size
        q=fuse([sweep([p0,p0.lerp(p1,.5)+V((0,0,.05)),p1],[.12,.13,.13]),sweep([p1,p1.lerp(p2,.5),p2],[.13,.16,.12])],cl,.021,3); disp(q,.05,.1)
        c0=p2+d*.3*z; P=lambda a,b,c=0:p2+d*a*z+up*b*z+w*c*z
        q=fuse([sweep([P(-.02,0),P(.15,0),P(.38,0),P(.6,-.03)],[.12*z,.25*z,.32*z,.22*z],k=22,flat=(1.05,.68),up=up),sweep([P(.45,-.12),P(.72,-.2),P(.98,-.13),P(1.14,.03)],[.2*z,.15*z,.1*z,.012],k=16,flat=(1,.8),up=up),*[ell(P(.68+.12*i,-.075+.02*i),(.05*z-.006*i,)*3) for i in range(4)]],cl,.019,4); disp(q,.07*z,.14); disp(q,.02,.045)
        h=P(.5,.16); R=lambda a,b:h+(d*(a*math.cos(op)-b*math.sin(op))+up*(a*math.sin(op)+b*math.cos(op)))*z
        q=fuse([sweep([R(-.08,0),R(.18,.12),R(.45,.09),R(.66,-.09)],[.13*z,.14*z,.1*z,.012],k=16,flat=(1,.8),up=up),*[ell(R(.2+.11*i,.0+.005*i),(.042*z,)*3) for i in range(4)]],cl,.018,3); disp(q,.04*z,.1); disp(q,.015,.04)
        sweep([P(.95,-.135),P(1.05,-.08),P(1.16,.05)],[.075*z,.05*z,.004],tip); sweep([R(.45,.085),R(.57,.03),R(.68,-.11)],[.078*z,.055*z,.004],tip)
        for i in range(6): shard(P(.05+.1*i,.2+.07*math.sin(i*.6),0),up+d*.2+w*.2*(i%2-.5),.13*z,.045*z,cl,i)
        return q,P
    if at: q,P=claw(T(-.6,-.25,0),(-1.0,-.45,1.2),(-1.0,-.5,1.38),(-.12,-.3,1),(.9,-.2,.2),1.08,.75,1); q2,P2=claw(T(.55,-.3,-.02),(.92,-.62,.85),(.95,-.82,.92),(.05,-1,.18),(-.35,0,1),.74,.7,2)
    else: q,P=claw(T(-.6,-.25,-.02),(-1.12,-.4,.66),(-1.2,-.62,.5),(.42,-.4,.8),(.8,.1,-.3),1.08,.42,1); q2,P2=claw(T(.55,-.3,-.04),(.98,-.42,.78),(1.04,-.64,.58),(-.5,-.62,.12),(-.1,.1,1),.74,.42,2)
    k_=[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==cl and len(o.data.vertices)>1500]
    for i,o in enumerate(k_): barnacles(o,26 if i<10 else 12,.034,barn,lambda p,n:n[1]<.4 and n[2]>-.5,7+i,3.5,.12)
    # wreck fused to the shell: bent hull strakes, ribs, wheel, mast stump
    def on(x,y): # height of the shell top
        k=1-(x/.92)**2-((y-.12)/.72)**2; return .1+.46*math.sqrt(max(.02,k))
    for i in range(6):
        y=-.3+i*.155; pts=[T(x,y+.02*math.sin(x*4+i),on(x,y)+.05+.012*(i%2)) for x in np.linspace(-.74+.1*(i%3),.7-.13*((i+1)%3),7)]; mm=[wood,wood2][i%2]; sweep(pts,.082,mm,n=60,k=12,flat=(.36,1),up=(0,0,1),lump=.16,seed=i,cap=True); rivets([p+V((0,0,.032)) for p in pts[1::2]],.018,iron)
    for i,x in enumerate((-.55,-.2,.2,.55)): # hull ribs curving up like a broken ribcage
        for s in ((1,) if 1 else (1,-1)): h=[.42,.62,.5,.34][i]; b=T(x,.42,on(x,.42)); sweep([T(x,-.12,on(x,-.12)+.05),T(x,.2,on(x,.2)+.09),b+V((x*.1,.1,.12)),b+V((x*.35,.16,h*.6)),b+V((x*.3,.04,h))],[.05,.06,.065,.055,.035],wood2,n=50,k=8,flat=(1,.75),lump=.2,seed=i+20)
    # ship's helm: the silhouette hook
    hc=T(.12,.22,.86); ax=V((-.12,-1,.12)).normalized(); R=.38; u=V((1,0,0)); u=(u-ax*u.dot(ax)).normalized(); v=ax.cross(u); rt=.25
    torus(hc,R,.045,wood,ax,u,k=8,n=56); torus(hc-ax*-.035,R,.02,brass,ax,u,k=6,n=56); torus(hc,R*.62,.02,wood2,ax,u,k=7,n=40); q=ell(hc,(.095,.09,.095),brass); torus(hc+ax*.07,.055,.014,iron,ax)
    for i in range(8):
        if i==6: continue
        a=i/8*6.283+rt; d=u*math.cos(a)+v*math.sin(a); e=R+(.22 if i not in (1,) else .07); sweep([hc,hc+d*R*.5,hc+d*R,hc+d*(R+.06),hc+d*(R+.12),hc+d*e],[.03,.024,.034,.022,.034,.02],wood,n=40,k=9,lump=.12,seed=i)
    post=T(.12,.3,.3); sweep([post,hc-ax*.05+V((0,0,0))],[.1,.075],wood2,lump=.15); rope([hc+u*-.33+v*-.12,hc+V((-.25,.0,-.45)),T(-.45,-.1,on(-.45,-.1)+.12),T(-.7,-.2,.2)],.022,rp)
    # snapped mast with a rag of sail, leaning the other way
    mb=T(-.42,.3,.4); mt=mb+V((-.24,.06,.72)); sweep([mb,mb.lerp(mt,.5),mt],[.085,.072,.06],wood,lump=.12,k=12); 
    for i in range(6): a=i*1.05; shard(mt+V((math.cos(a)*.035,math.sin(a)*.035,-.03)),V((math.cos(a)*.2-.2,math.sin(a)*.2,1)),.1+.05*(i%3),.026,wood,i)
    wrap(mb.lerp(mt,.6),mt-mb,.08,.02,rp,4); yb=mb.lerp(mt,.72); ya,yc=yb+V((-.3,-.09,.08)),yb+V((.26,-.09,-.06)); sweep([ya,yb+V((0,-.09,0)),yc],[.025,.035,.022],wood2,lump=.2)
    def sf(U,W): x=np.array(ya)+(np.array(yc)-np.array(ya))*(.08+.84*U[...,None]); x=x.copy(); x[...,2]-=W*(.5+.1*np.sin(U*7)); x[...,1]-=.05*np.sin(U*13+W*3)*W+.09*np.sin(W*3); return x
    sheet(sf,160,90,sail,False,lambda U,W:(W<.95-.6*np.abs(fbm(np.stack([U*7,U*0,U*0+2],-1),3,3)))&(fbm(np.stack([U*7,W*6,U*0],-1),3,8)<.42),.012)
    barnacles(c,110,.06,barn,lambda p,n:n[2]>-.2 and (abs(p[0])>.42 or p[1]<-.35),5,2.0,.0); barnacles(c,80,.028,barn,lambda p,n:n[2]>-.2,6,3,.1)
    chain([T(.5,-.2,on(.5,-.2)+.1),T(.62,-.5,.1),T(.3,-.6,-.05),T(.12,-.56,.1)] if 0 else [T(.25,-.34,on(.25,-.34)+.09),T(.52,-.44,.16),T(.74,-.3,.02),T(.8,-.1,-.2)],.035,iron)
    for i in range(18): r=random.Random(i); x=r.uniform(-.75,.75); y=r.uniform(-.35,-.1); kelp(T(x,y,on(x,y)+.06),r.uniform(.25,.6),klp,.032,i,.06,(x*.25,-.55,-1))
    finish('crab',pose,2.72,1.24,18,cx=-.03,el=16,k=1.0)
if __name__=='__main__':
    for p in ('ia' if len(sys.argv)<2 or sys.argv[1] not in 'ia' else sys.argv[1]): build(p)
