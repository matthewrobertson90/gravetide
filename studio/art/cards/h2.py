from sculpt import *; from sculpt import _add
def grid(f,nu,nv,m=None,glow=False,smooth=True):
    """parametric surface f(u,v)->(point[,glow])"""
    vs=[];g=[]
    for j in range(nv):
        for i in range(nu): q=f(i/(nu-1),j/(nv-1)); (vs.append(q[0]),g.append(q[1])) if glow else vs.append(q)
    o=mesh(vs,[(j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)],m,smooth)
    if glow: a=o.data.attributes.new('glow','FLOAT','POINT'); a.data.foreach_set('value',g)
    return o
def sweep(pts,rad,m=None,n=90,seg=48,f=None):
    P=interp(pts,n); r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(rad)),rad); vs=[]; up=V((0,1,0))
    for i in range(n):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized(); a=t.cross(up).normalized(); b=a.cross(t).normalized()
        for k in range(seg): th=k/seg*6.28318; k_=1+(f(i/(n-1),th) if f else 0); vs.append(P[i]+(a*math.cos(th)+b*math.sin(th))*float(r[i])*k_)
    return mesh(vs,[(i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k) for i in range(n-1) for k in range(seg)],m),P,r
def trident():
    begin(11); st=polish(); gold=mat('gold','#d9ac55','#40583e',rough=.33,metal=.92,scale=7,wet=.4); wood=mat('wood','#59422f','#17110d',rough=.55,scale=6,bump=.7,wet=.5); cl=mat('cl','#2f6f78','#0b2126',rough=.85,scale=9,bump=.6); barn=mat('barn','#d8d5bd','#48605a',rough=.8,scale=14)
    ob=[tube([(0,0,-3),(0,0,-1),(0,0,0)],[.075,.075,.08],wood)]
    ob.append(blade([(0,.0),(-.02,.5),(-.02,1.1),(0,1.75)],[(.15,.1),(.07,.5),(.16,1.15),(.0,1.76)],.1,st,50)); ob.append(blade([(0,.0),(.02,.5),(.02,1.1),(0,1.75)],[(-.15,.1),(-.07,.5),(-.16,1.15),(.0,1.76)],.1,st,50))
    for s in (-1,1):
        ob.append(blade([(s*.1,.0),(s*.5,.12),(s*.62,.55),(s*.6,1.0),(s*.52,1.38)],[(s*.1,.2),(s*.38,.3),(s*.47,.6),(s*.42,1.0),(s*.52,1.39)],.12,st,50)); ob.append(blade([(s*.6,.78),(s*.68,.72),(s*.78,.6)],[(s*.6,1.05),(s*.68,.86),(s*.79,.58)],.08,st,16)); ob.append(blade([(s*.1,1.18),(s*.17,1.02),(s*.24,.86)],[(s*.1,1.4),(s*.2,1.13),(s*.25,.84)],.07,st,16))
    ob+=[lathe([(.08,-.16),(.15,-.1),(.19,0),(.15,.1),(.08,.16)],gold,40,(0,0,.02)),lathe([(.08,-.05),(.12,0),(.08,.05)],gold,30,(0,0,-.3)),lathe([(.08,-.05),(.12,0),(.08,.05)],gold,30,(0,0,-.75))]
    ob.append(ball((0,-.15,.03),.075,mat('gem','#ffe066','#ff9a20',rough=.1,emit='#ffd040',estr=8,ao=False)))
    for k in range(3): ob.append(grid(lambda u,v,k=k:V((.07+u*(1.0+.2*k)*(1-.25*v),.05*math.sin(u*9+k*2+v*2)*(.3+u)-.02*k,-.32-.16*k-v*.13*(1-u*.75)-u*u*.5*(1+.4*k)+.05*math.sin(u*7+k))),50,8,cl))
    barnacles(ob[0],30,barn,2,(.02,.045),lambda p,n:p.z>-1.6 and n.y<.3); turn(allobj(),R(0,14,0)); three(('#fff0c0',1),('#58c6ff',2),None); pt((.45,-.7,1.6),70,'#ffe27a',.2); pt((0,.8,1.2),160,'#ffd84a',.3); cam0(2.7,el=-8,at=(.12,0,.55)); shoot('trident')
def railbolt():
    r=begin(12); st=mat('bs','#f2e6c0','#a88a4a',rough=.35,metal=.35,scale=4,bump=.08,wet=.4,ao=False,emit='#ffc030',estr=.22); iron=steel(.7,True); gold=mat('gold','#d9ac55','#40583e',rough=.33,metal=.92,scale=7,wet=.4); ob=[]
    ob+=[lathe([(0,1.9),(.13,1.55),(.33,1.05),(.44,.76),(.26,.68),(.17,.6),(.17,-1.9),(.12,-1.95),(.12,-2.05),(0,-2.05)],st,8,d=(1,0,0))]; ob[0].data.materials[0]=st
    for z in (.7,.5,.3,-.9,-1.1): ob.append(lathe([(.17,-.06),(.23,-.04),(.23,.04),(.17,.06)],gold,32,(z,0,0),(1,0,0)))
    for k in range(4): a=k*math.pi/2+.5; d=V((0,math.cos(a),math.sin(a))); ob.append(mesh([V((.88,0,0))+d*.12,V((.45,0,0))+d*.62,V((.62,0,0))+d*.1,V((.86,.02,0))+d*.12,V((.45,.02,0))+d*.62,V((.62,.02,0))+d*.1],[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],st,False))
    # iron plate torn open into petals
    n=13; hot=attrglow(iron,'#ff9a20',5,hot='#ffd060')
    def pf(u,v):
        a=u*6.28318; w=abs(((u*n)%1)-.5)*2; r0=.34+.1*noise.noise(V((math.cos(a)*2,math.sin(a)*2,3))); rr=r0+v*1.9; tear=max(0,1-v/.3)
        x=-.35+tear**1.4*(.62+.25*noise.noise(V((math.cos(a)*4,math.sin(a)*4,1))))*(1-w**2*.75); rad=rr+tear*(.12-.0*w); return V((x+noise.fractal(V((math.cos(a)*rad*2,math.sin(a)*rad*2,0)),1,2,4)*.05,math.cos(a)*rad,math.sin(a)*rad)),max(0,1-v/.13)**1.5
    p=grid(pf,520,70,hot,True); mod(p,'SOLIDIFY',thickness=.05); 
    for i in range(14): a=i/14*6.28; ob.append(ball((-.33,math.cos(a)*1.35,math.sin(a)*1.35),.07,iron,seg=16))
    for i in range(30): a=r.random()*6.28; x=r.uniform(-.1,1.3); d=.35+x*.45*r.random()+.1; chunk((x,math.cos(a)*d,math.sin(a)*d),r.uniform(.02,.07),iron,9,i,(1.4,.5,1))
    turn(allobj(),R(0,-9,0)); lamp((2.6,-2.6,1.6),160,'#fff0c8',1,(.8,0,0)); three(('#ffe8c0',.6),('#58c6ff',.9),None); pt((.3,-.6,.0),30,'#ffdf70',.2); pt((-.9,0,.1),90,'#ffd040',.2); cam0(3.3,az=42,el=8,at=(.42,0,.03)); shoot('railbolt')
def icewave():
    """side-on breaker: solid curling section, dark barrel under the crest, shards torn from the lip"""
    r=begin(13,('#0a3a55',.7)); m=ice('#c9f1ff','#1577ab',.1,.8,.5,2.2); fr=ice('#f6fdff','#a9e4fb',.35,.12,.4,6); body=ice('#8fdcf8','#0b4a74',.2,.4,.5,1.6); dk=mat('dk','#0b3550','#02101c',rough=.25,scale=3,bump=.6,wet=.6)
    fr_=interp([(-1.5,0,-1.2),(-.35,0,-1.08),(.38,0,-.72),(.66,0,-.1),(.48,0,.45),(.02,0,.74),(-.5,0,.68),(-.9,0,.42),(-1.12,0,.06)],90)
    back=interp([(2.9,0,-1.25),(2.2,0,-.85),(1.65,0,-.2),(1.2,0,.5),(.6,0,1.05),(-.1,0,1.2),(-.72,0,1.0),(-1.1,0,.55),(-1.16,0,.04)],90); wob=lambda p,k:V((noise.fractal(p*1.6+V((k,0,0)),1,2,5)*.05,0,noise.fractal(p*1.6+V((0,k,3)),1,2,5)*.05))
    grid(lambda u,v:(lambda p:p+wob(p,2))(fr_[int(v*89)]+V((0,-.55+u*3,0))),70,90,dk); grid(lambda u,v:(lambda p:p+wob(p,5))(back[int(v*89)]+V((0,-.55+u*3,0))),70,90,body)
    grid(lambda u,v:(lambda p:p+wob(p,1)+V((0,-.62-.16*math.sin(u*math.pi)+.09*noise.fractal(p*2.6,1,2,5),0)))(fr_[int(v*89)].lerp(back[int(v*89)],u)),60,150,body)
    for i in range(300):
        t=r.random()**.7; k=int(t*88); tan=(back[k+1]-back[k]).normalized(); nrm=V((tan.z,0,-tan.x)); y=r.uniform(-.7,1.6); d=tan*r.uniform(.8,1.3)+nrm*r.uniform(.1,.6)+V((0,r.uniform(-.35,.1),0)); s=(.4+.75*t)*r.uniform(.5,1.1); crystal(back[k]+V((0,y,0))-nrm*.03,d,.055*s+.03,.52*s,r.choice((m,m,fr)),i,r.choice((5,6)),.45)
    for i in range(120):
        t=r.random(); k=int(t*88); u=r.random(); p=fr_[k].lerp(back[k],u); tan=(back[k+1]-back[k]).normalized(); s=(.35+.6*t)*r.uniform(.5,1); crystal(p+V((0,-.68,0)),tan+V((r.uniform(-.2,.2),-.45,r.uniform(-.2,.2))),.05*s+.025,.5*s,r.choice((m,fr)),i+400,6,.5)
    for i in range(46): y=r.uniform(-.75,1.3); crystal(V((-1.08+r.uniform(-.1,.25),y,.2+r.uniform(-.1,.35))),V((-1,r.uniform(-.4,.1),r.uniform(-1.3,.0))),r.uniform(.04,.09),r.uniform(.35,.75),r.choice((m,fr)),i+700,6,.55)
    for i in range(60): a=r.random(); chunk((-1.25-a*.85,r.uniform(-.9,.4),.75-r.random()*1.5-a*.2),r.uniform(.025,.11)*(1-.4*a),fr if i%2 else m,9,i,(1.5,.6,.9))
    for i in range(50): crystal(V((r.uniform(-1.9,.5),r.uniform(-.9,.3),-1.3)),V((r.uniform(-.7,.1),-.2,1)),r.uniform(.05,.11),r.uniform(.15,.42),fr if i%2 else m,i+900,6)
    three(('#fff0d8',1.2),('#6fe0ff',2.2),('#2a7bff',1)); pt((1.6,1.0,1.7),220,'#bff0ff',.3); cam0(3.5,az=-9,el=4,at=(.12,0,-.05)); shoot('icewave')
def choir():
    r=begin(14); cl=mat('cl','#4a7386','#0b1c26',rough=.8,scale=8,bump=.6,wet=.2); bn=mat('bn','#dfe6da','#51707a',rough=.45,scale=6,bump=.4,sss=.2); th=mat('th','#fff8e6','#8a9a90',rough=.3,scale=8); 
    for i,(x,y,z,s,a,jaw) in enumerate(((0,0,0,1,0,.24),(-.92,1.0,.12,.86,16,.18),(.94,1.05,.16,.86,-18,.3))):
        M=Matrix.Translation((x,y,z))@R(-12,0,a)@Matrix.Scale(s,4); skull(bn,th,jaw,M=M@Matrix.Translation((0,-.02,.05))@Matrix.Scale(.82,4),voxel=.02 if i else .014)
        h=ball((0,.12,.18),.74,None,(.86,1.0,1.14),seg=64); cut(h,(0,-.72,-.02),.62,(.86,1.1,1.42)); mod(h,'REMESH',mode='VOXEL',voxel_size=.03); 
        me=h.data
        for v in me.vertices: a_=math.atan2(v.co.x,v.co.z); v.co+=v.co.normalized()*(math.sin(a_*13+v.co.y*5)*.018+noise.fractal(v.co*2.2,1,2,4)*.05); v.co.z+=max(0,v.co.y-.3)*.2
        c=ball((0,-.02,.1),.62,None,(.86,1.0,1.18),seg=48); mm=h.modifiers.new('b','BOOLEAN'); mm.operation='DIFFERENCE'; mm.object=c; mm.solver='EXACT'; bpy.context.view_layer.objects.active=h; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(c); _add(h,cl)
        b=cloth([(-.62,.36),(-.8,.72),(-1.2,1.0),(-1.9,1.15)],cl,11,.07,.1,i+2,sy=.8); turn([h,b],M)
        q=M@V((0,-.36,-.42)); pt(q,9*s,'#7fdcff',.06)
        for e in (-1,1): p=M@V((e*.15,-.3,.09)); ball(tuple(p),.03*s,glow('#a8f0ff',18)); pt(M@V((e*.15,-.38,.09)),.35,'#7fdcff',.03)
    three(('#ffe8c8',.55),('#6fe0ff',2.2),None); pt((0,-1.6,-1.2),40,'#58c8ff',.4); cam0(2.55,el=-3,at=(0,0,-.08)); shoot('choir')
def stag():
    r=begin(15); bn=mat('bn','#bcd2d2','#2f5668',rough=.4,scale=5,bump=.5,sss=.25,wet=.5); an=mat('an','#a8c4c8','#23434f',rough=.5,scale=7,bump=.7,wet=.4); m=ice('#d7f5ff','#2a8fc0',.1,.8,.5,3)
    sk=fuse([ball((0,.15,.35),.36,s=(1,1.05,.85)),ball((0,-.12,.2),.33,s=(1.02,.9,.8)),tube([(0,-.2,.12),(0,-.5,-.3),(0,-.72,-.8),(0,-.78,-1.02)],[.3,.22,.15,.12]),ball((-.27,-.12,.14),.15,s=(1,1,.8)),ball((.27,-.12,.14),.15,s=(1,1,.8)),tube([(-.2,-.2,-.12),(-.14,-.52,-.6),(-.1,-.74,-.98)],[.1,.09,.07]),tube([(.2,-.2,-.12),(.14,-.52,-.6),(.1,-.74,-.98)],[.1,.09,.07])],None,.015,4,.014,5,2)
    for s in (-1,1): cut(sk,(s*.31,-.3,.1),.155,(.95,1.1,.95)); cut(sk,(s*.05,-.86,-.78),.06,(.75,1.3,3.2),(.5,0,0)); cut(sk,(s*.21,-.52,-.28),.05,(.5,1,2.2),(.5,0,0))
    _add(sk,bn)
    for s in (-1,1):
        A=[(s*.17,.1,.6),(s*.42,.2,.95),(s*.82,.12,1.2),(s*1.05,-.05,1.62),(s*.95,-.15,2.08)]; tube(A,[.085,.075,.065,.05,.012],an); lathe([(.09,-.03),(.13,0),(.09,.04)],an,20,A[0],(s*.3,0,.5))
        for a,b,c,w in (((s*.34,.18,.86),(s*.36,-.15,1.1),(s*.28,-.3,1.4),.045),((s*.72,.15,1.14),(s*.6,.05,1.5),(s*.5,-.05,1.88),.045),((s*.95,.05,1.4),(s*1.25,.0,1.6),(s*1.38,-.05,1.95),.04),((s*.86,.12,1.24),(s*1.2,.15,1.22),(s*1.5,.1,1.42),.036)): tube([a,b,c],[w,w*.8,.008],an)
        for i in range(16): q=interp(A,40)[r.randrange(8,38)]; crystal(q,(r.uniform(-.25,.25),r.uniform(-.3,.1),-1),r.uniform(.014,.03),r.uniform(.12,.34),m,i,5,.7)
        ball((s*.24,-.27,.1),.042,glow('#8fe9ff',22)); pt((s*.33,-.42,.12),.8,'#7fdcff',.03)
    for i in range(60): a=r.random()*6.28; k=r.uniform(.1,.42); crystal((math.cos(a)*.3,.05+math.sin(a)*.2,.35+.2*r.random()),(math.cos(a),r.uniform(-.5,.4),r.uniform(.3,1.2)),r.uniform(.03,.06),k,m,i,6)
    for i in range(26): z=r.uniform(-1,.0); crystal((r.uniform(-.2,.2)*(1+z*.5),-.45+z*.3,z),(r.uniform(-1,1),-.3,-.8),r.uniform(.015,.03),r.uniform(.1,.26),m,i+90,5,.6)
    turn(allobj(),R(-22,-5,9)); three(('#fff0d8',.6),('#6fe0ff',2.2),('#2a7bff',2)); cam0(3.1,at=(0,0,.52)); shoot('stag')
def flower():
    r=begin(16); pet=mat('pet','#9a4fd0','#2b0c46',rough=.35,scale=4,bump=.5,sss=.35,wet=.7,ao=False); pe2=mat('pe2','#c67fe0','#4a1a6a',rough=.35,scale=5,bump=.5,sss=.4,wet=.7,ao=False); pod=mat('pod','#d4ff6a','#5f9a20',rough=.25,scale=5,emit='#a8ff3a',estr=2.2,wet=1,ao=False); stem=mat('stem','#4d6a4a','#161f1c',rough=.5,scale=6,wet=.6)
    for L,(n,ln,wd,op,lift) in enumerate(((9,1.25,.52,1.25,0),(7,.98,.46,.85,.1),(5,.66,.34,.45,.16))):
        for k in range(n):
            a0=k/n*6.283+L*.4+r.uniform(-.1,.1); l=ln*r.uniform(.9,1.1); sd=r.random()*9
            def f(u,v,l=l,a0=a0,sd=sd):
                w=wd*math.sin(math.pi*min(1,v*.93+.07)**.75)**.8; x=(u-.5)*2; bend=op+v*.9-1.0*max(0,v-.55)*(1 if L else 1.6); rr=.1+l*(math.sin(op)*v+.12*math.sin(v*3)); zz=lift+l*(math.cos(op)*v+.35*math.sin(v*2.4)*(1-.3*L)-(.62-.2*L)*max(0,v-.6)); zz+=x*x*.14*w/wd+.05*noise.noise(V((x*2,v*4,sd)))+.03*math.sin(v*16+sd)*abs(x)**2+.018*math.cos(x*9); side=x*w; return V((math.cos(a0)*rr-math.sin(a0)*side,math.sin(a0)*rr+math.cos(a0)*side,zz))
            o=grid(f,24,44,pet if (k+L)%2 else pe2); mod(o,'SOLIDIFY',thickness=.03)
    for i in range(70): a=i*2.39996; q=math.sqrt(i/70)*.3; ball((math.cos(a)*q,math.sin(a)*q,.34+.16*(1-q/.3)**.5+r.uniform(0,.05)),.045*r.uniform(.7,1.4),pod,seg=16)
    for i in range(9): a=i/9*6.28; e=(math.cos(a)*r.uniform(.35,.55),math.sin(a)*r.uniform(.35,.55),r.uniform(.85,1.1)); tube([(math.cos(a)*.12,math.sin(a)*.12,.4),(math.cos(a)*.25,math.sin(a)*.25,.8),e],[.022,.015,.01],stem); ball(e,.06,pod,seg=20)
    for i in range(12): a=i/12*6.28; tube([(0,0,-.05),(math.cos(a)*.5,math.sin(a)*.5,-.35),(math.cos(a+.3)*1.2,math.sin(a+.3)*1.2,-.3),(math.cos(a+.2)*1.9,math.sin(a+.2)*1.9,-.6)],[.13,.09,.05,.01],stem)
    pt((0,-.1,.75),26,'#b8ff50',.12); three(('#ffe2d0',.9),('#a070ff',1.8),('#7dff6a',.8)); cam0(3.0,el=42,at=(0,0,.18)); shoot('flower')
def deadhead():
    begin(17); bn=mat('bn','#c9bfe0','#3c2a60',rough=.45,scale=5,bump=.4,sss=.1); th=mat('th','#efe6ff','#6a5a90',rough=.3,scale=8); skull(bn,th,.3,M=R(-4,0,-30)); [(ball(tuple(R(-4,0,-30)@V((e*.185,-.3,.05))),.04,glow('#d9b0ff',14))) for e in (-1,1)]; three(('#e8d8ff',.75),('#8a5bff',2.0),('#5fe0b7',.6)); cam0(2.1,at=(-.02,0,-.12)); shoot('deadhead')
def crown():
    r=begin(18); ir=mat('ir','#6d6a80','#17141f',rough=.3,metal=.95,scale=6,bump=.4,wet=.5); gem=mat('gem','#c78bff','#5a18c0',rough=.05,emit='#9a40ff',estr=7,ao=False,bump=0); ob=[]
    ob.append(lathe([(.86,-.2),(.92,-.22),(.95,-.17),(.93,-.1),(.93,.1),(.96,.15),(.92,.2),(.86,.18),(.86,-.2)],ir,96))
    for i in range(12):
        a=i/12*6.283+.13; b=i%2==0; h=(1.05 if b else .62)*r.uniform(.9,1.1); d=V((math.cos(a),math.sin(a),0)); t=V((-d.y,d.x,0)); p=[d*.92+V((0,0,.1)),d*(1.02)+V((0,0,.1+h*.4)),d*(.93)+t*.05+V((0,0,.1+h*.75)),d*(1.06)+t*.1+V((0,0,.1+h))]
        ob.append(tube([tuple(x) for x in p],[.1 if b else .075,.07,.045,.004],ir))
        for k in range(3 if b else 2): s=-1 if k%2 else 1; q=V(p[1]).lerp(V(p[2]),k*.45-.15); ob.append(tube([tuple(q),tuple(q+t*s*.12+V((0,0,.06))),tuple(q+t*s*.24+V((0,0,.2)))],[.035,.025,.003],ir))
        if b: 
            g=ball(tuple(d*.965),.1,gem,s=(1,1,1.25),seg=8); _add(g,gem,False); ob.append(g); ob.append(lathe([(.1,-.02),(.14,0),(.12,.03),(.1,.02)],ir,20,d*.95,d))
    for i in range(3): ob.append(tube([(math.cos(a)*(.95+.03*math.sin(a*9+i*2)),math.sin(a)*(.95+.03*math.sin(a*9+i*2)),.08*math.sin(a*9+i*2.09)) for a in [k/60*6.283 for k in range(61)]],.026,ir))
    turn(allobj(),R(0,-9,0)); three(('#ffe6d8',1.2),('#9a6bff',2.4),('#ff6b57',1.6)); pt((0,0,.1),60,'#8a3cff',.3); cam0(2.75,el=16,at=(0,0,.32)); shoot('crown')
def cyclone():
    r=begin(19); bn=mat('bn','#eadbb8','#6a5236',rough=.5,scale=5,bump=.4); P=[bone((0,0,-.5),(0,0,.5),.085,bn),bone((0,0,-.33),(0,0,.33),.075,bn)]
    P.append(fuse([tube([(-.35,0,0),(-.1,.0,.28),(.25,0,.24),(.45,0,-.12)],[.035,.045,.04,.015])],bn,.012,2)); P.append(fuse([ball((0,0,0),.14),tube([(0,.1,0),(0,.32,.05)],[.05,.03]),tube([(-.1,0,0),(-.28,.1,0)],[.05,.02]),tube([(.1,0,0),(.28,.1,0)],[.05,.02])],bn,.014,2))
    s=skull(bn,voxel=.02,jaw=.05); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in s]; bpy.context.view_layer.objects.active=s[0]; bpy.ops.object.join(); sk=bpy.context.object
    def put(o,p,rot,s): d=bpy.data.objects.new('i',o.data); bpy.context.collection.objects.link(d); d.location=p; d.rotation_euler=rot; d.scale=(s,s,s)
    for i in range(150):
        t=(i/150)**.8; a=i*.61+r.uniform(-.3,.3); z=-1.35+2.75*t; q=.12+1.25*t**1.35+r.uniform(-.1,.12); put(P[r.choice((0,1,1,2,2,3))],(math.cos(a)*q,math.sin(a)*q,z+r.uniform(-.1,.1)),(r.uniform(1.0,2.0),r.uniform(-.5,.5),a),(.42+.55*t)*r.uniform(.8,1.1))
    for (a,t,s) in ((-1.75,.72,.52),(-.9,.47,.4),(-2.5,.42,.36),(-.55,.9,.5),(-2.75,.95,.46),(-1.5,.2,.27)): q=.2+1.25*t**1.35; put(sk,(math.cos(a)*q,math.sin(a)*q,-1.35+2.75*t),(r.uniform(-.3,.3),r.uniform(-.5,.5),a+math.pi/2+.3),s)
    for o in P+[sk]: bpy.data.objects.remove(o)
    three(('#ffe6c0',1.5),('#58d6e6',1.3),('#ff7a55',.25)); cam0(3.5,el=9,at=(0,0,.03)); shoot('cyclone')
def arrows():
    r=begin(20); st=mat('st','#dfe6e2','#7d8a8c',rough=.42,metal=.55,scale=4,bump=.08,wet=.4,ao=False); wood=mat('wood','#8a6a44','#2e2015',rough=.5,scale=8); fe=mat('fe','#e9dcc0','#6a4a3a',rough=.8,scale=8); fr=mat('fr','#c2473a','#4a1412',rough=.8,scale=8); si=mat('si','#cdbb95','#5b4a33',rough=.8,scale=20); hot=glow('#ffd9a0',3)
    for i,(y,z,d) in enumerate(((-.0,.85,.0),(-.55,.28,.0),(-.75,-.3,.0),(-.2,-.88,.0))):
        ob=[tube([(-3.2,0,0),(0,0,0)],[.032,.036],wood)]
        for s in (1,-1): ob.append(blade([(-.02,0),(.3,0),(.8,0)],[(-.26,s*.29),(.18,s*.2),(.81,0)],.09,st,30))
        ob+=[lathe([(.036,-.06),(.055,0),(.036,.06)],si,20,(-.1,0,0),(1,0,0)),lathe([(.036,-.12),(.046,0),(.036,.12)],si,20,(-.32,0,0),(1,0,0))]
        for k in range(3): a=k*2.094+.4; dd=V((0,math.cos(a),math.sin(a))); ob.append(grid(lambda u,v,dd=dd:V((-3.1+u*.8-v*.12,0,0))+dd*(.03+v*.2*math.sin(min(1,u*1.05)*math.pi)**.5),20,5,fr if k==0 else fe))
        src=V((-4.6,2.6,-.05)); tip=V((.45-abs(z)*.35,y,z)); q=(tip-src).normalized().to_track_quat('X','Z').to_matrix().to_4x4(); turn(ob,Matrix.Translation(tip)@q@R((-14,8,-6,16)[i],0,0))
    three(('#ffe6c0',1.3),('#58d6e6',2),('#ff7a55',1.3)); cam0(2.7,lens=42,at=(-.15,0,0)); shoot('arrows')
def bonehand():
    r=begin(21); bn=mat('bn','#efe0bd','#6e5a3c',rough=.42,scale=5,bump=.4,wet=.4,sss=.1); soil=mat('soil','#5b4a3a','#15120f',rough=.7,scale=5,bump=1,wet=.35); st=mat('st','#8c9a93','#2c3a3a',rough=.8,scale=4,bump=.8); kelp=mat('kelp','#4f7a4a','#142a1e',rough=.4,scale=6,wet=.7)
    F=fingers(1.35,(.25,.55,.5),.34,.3,5,1.15); rr=(.062,.054,.047)
    for f,q in enumerate(F):
        for k in range(3): bone(q[k],q[k+1],rr[k]*(1.25 if f==4 else 1.12),bn,1.22)
        d=(q[3]-q[2]).normalized(); lathe([(.05,-.02),(.045,.04),(.02,.12),(0,.2)],bn,14,q[3],d+V((0,-.35,0)))
    for f in range(4): bone(F[f][0]*.98,V((F[f][0].x*.45,.02,-.12)),.06,bn,1.25)
    bone(F[4][0],V((-.12,0,-.16)),.056,bn)
    for i in range(7): ball(((i%4-1.5)*.1,0,-.2-(i//4)*.1),.075,bn,s=(1,.9,.9),seg=20)
    bone((-.09,0,-.32),(-.13,.04,-1.5),.085,bn,1.5); bone((.1,.03,-.32),(.14,.02,-1.5),.07,bn,1.5)
    tube([(.05,-.09,-1.2),(-.2,-.12,-.75),(.12,-.16,-.45),(.02,-.12,-.1),(.3,-.1,.25),(.42,-.12,.02)],[.03,.05,.04,.045,.03,.004],kelp)
    turn(allobj(),R(0,-8,-14)); 
    grid(lambda u,v:V(((u-.5)*6,(v-.5)*6,-.98+.42*math.exp(-(((u-.5)*6)**2+((v-.5)*6)**2)/.5)-.45*math.exp(-(((u-.5)*6)**2+((v-.5)*6)**2)/.07)+noise.fractal(V((u*9,v*9,2)),1,2,6)*.09)),200,200,soil)
    for i in range(90): a=r.random()*6.28; d=.35+r.random()**1.5*1.9; k=r.uniform(.03,.12); c=chunk((math.cos(a)*d,math.sin(a)*d,-.93+.4*math.exp(-d*d/.5)+(r.random()**5)*1.0),k,soil if i%4 else st,11,i); 
    for x,y,a,h in ((-1.25,1.3,-9,1.1),(1.35,1.7,12,1.3)):
        o=ball((0,0,0),.42,None,(1,.3,1),seg=40); b=mesh([V((sx*.42,sy*.12,z)) for z in (-1.4,0) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]); q=fuse([o,b],st,.03,4,.05,3); turn([q],Matrix.Translation((x,y,-1+h*.75))@R(4,a,0))
    pt((0,.35,-.75),30,'#5fe0b7',.2); pt((0,-.5,-.85),9,'#5fe0b7',.2); three(('#ffe2b8',1.1),('#5fe0c7',1.9),None); cam0(2.7,el=6,at=(0,0,.12)); shoot('bonehand')
