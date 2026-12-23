from scene import *
import brush as B
F0={}
def prints(P,m,s=1.,sh=False):
    """foot marks as shallow wet dents: (x,y,z,angle,left)"""
    for x,y,z,a,k in P:
        q=[(0,-.3),(.075,-.25),(.075,-.1),(.05,.02),(.1,.16),(.1,.27),(.03,.33),(-.05,.31),(-.075,.2),(-.05,.05),(-.06,-.1),(-.07,-.24)]; o=plate([(u*k,v) for u,v in q],m,.006,.003,smooth=3,rot=(-pi/2,0,0)); xf(o,(x,y,z),(0,0,a),s)
def l25():
    L=begin('#d8b8a0','#5a7a90',1.0,((-.55,1,.12),'#ffe0b0',.4,2.5)); 
    pts=[]; 
    for i in range(16): y=.35+i*.62; x=.55+.25*math.sin(i*.35)+i*.22; pts.append((x+(.13 if i%2 else -.13),y,.0,2.95+.15*math.sin(i),1 if i%2 else -1))
    def g(x,y):
        h=.03*nz(x*1.3,y*1.3)+.012*math.sin(y*16+4*nz(x*.8,y*.8))
        for px_,py,_,a,k in pts:
            dx,dy=x-px_,y-py; 
            if abs(dx)<.4 and abs(dy)<.5: q=((dx*math.cos(a)+dy*math.sin(a))/.12)**2+((-dx*math.sin(a)+dy*math.cos(a))/.29)**2; h+=-.17*math.exp(-q*q)+.05*math.exp(-(q-2.2)**2)
        d=math.hypot(x,y); return h-.05*math.exp(-d*d/.02)+.035*math.exp(-(d-.2)**2/.006)
    sheet(g,300,270,-9,9,-2.4,12,M('sn','#b8a080','#6a5a48',0,.42,None,0,cav='#2c2620',bump=.35,scale=12,wet=.55),90)
    st=M('st','#d8e4e8','#7a8c96',1,.16,'#ffffff',1,cav='#14222c',bump=.03,scale=3); gh=bpy.data.materials.new('ghost'); gh.use_nodes=True; p=gh.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=rgb('#e8f4fa'); p.inputs['Metallic'].default_value=.8; p.inputs['Roughness'].default_value=.25; p.inputs['Alpha'].default_value=.17
    def ti(k,m,b=0): return tube([(k*.02,0,.92),(k*.14,0,1.0),(k*.185,0,1.14),(k*(.19+b*.15),0,1.7),(k*(.19+b*.55),0,2.3),(k*(.19+b),0,2.72)],[.05,.055,.055,.055,.055,.055],m,12)
    [ti(k,st) for k in(-1,1)]; [ti(k,gh,b) for k in(-1,1) for b in(-.10,-.05,.05,.10)]; tube([(0,0,-.3),(0,0,.95)],.055,st); ball((0,0,.93),.075,st)
    def ring(r,al):
        m=gh.copy(); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=al; m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=0; m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.95,.85,1); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.6; torus((0,.05,2.35),r,.007,m,(pi/2,0,0),(1,1,1),80)
    ring(.45,.35); ring(.68,.22); ring(.95,.12)
    [torus((0,0,.012),r,.008,bpy.data.materials['sn']) for r in(.32,.45,.6)]
    water(-.03,160,'#6a7c84',0,.08,1.0,rough=.08,c=(0,89)); area((-4,-1.0,2.2),(0.4,.6,.6),260,'#ffe4c0',.7); area((3.4,2.5,3),(0,0,1.4),260,'#a0d8f0',1.0); view((-1.0,-5.3,2.9),(.62,.9,1.12),46)
F0['l25']=dict(fog=('#dcc0a8',7,40,.7,.5),dof=(4.8,.7),exp=.92,clouds=('#f8dcc0',.5),black=.2,vig=.45)
def l26():
    L=begin('#5a7a80','#1c343c',.9); bn=M('bn','#e0d0ac','#94805c',0,.6,'#fff4dc',.7,cav='#2c2014',bump=.5,scale=5); rn=random.Random(5)
    for i in range(150):
        y=rn.uniform(-3.2,13); w=1.9; x=rn.uniform(-w,w); a=rn.uniform(-.5,.5)+pi/2*(rn.random()<.75); l=rn.uniform(.5,1.0); z=-.12+.22*(1-(x/w)**2)+rn.uniform(-.06,.05); d=Vector((math.sin(a),math.cos(a),rn.uniform(-.1,.1)))*l/2; r=rn.uniform(.06,.1); c=Vector((x,y,z)); A,B_=c-d,c+d; tube([A,c.lerp(A,.4),c.lerp(B_,.4),B_],[r*1.2,r*.75,r*.75,r*1.2],bn,10); s=d.cross(Vector((0,0,1))).normalized()*r*.7; [ball(e+k*s,r*1.05,bn,seg=12) for e in(A,B_) for k in(-1,1)]
    for x,y in((-1.35,.2),(1.3,2.2),(-.9,4.2),(1.2,-1.6)): o=skin([ball((0,0,.0),.3,s=(.88,1.1,.92)),ball((0,-.2,-.16),.2,s=(1,.8,.9))],bn,.022,4,.01,8); [cut(o,ball((k*.1,-.34,-.08),.075)) for k in(-1,1)]; cut(o,ball((0,-.38,-.19),.035)); xf(o,(x,y,.2),(0.1,0,rn.uniform(-.5,.5)))
    t=L['tin']; o=group(lambda:(box((0,0,.25),(1.25,.85,.5),t,.05),[box((0,0,z),(1.29,.89,.035),t,.012) for z in(.06,.47)],box((0,-.44,.3),(.2,.04,.24),L['bronze'],.02),ball((0,-.465,.32),.03,L['void'],seg=10),box((0,-.465,.27),(.02,.02,.07),L['void'],0))); cut(o[0],box((0,0,.4),(1.13,.73,.5),None,0)); ld=group(lambda:(box((0,.0,.05),(1.29,.89,.1),t,.045),torus((0,0,.12),.16,.025,L['iron'],(pi/2,0,0)),plate([(-.025,-.12),(.025,-.12),(.025,.12),(-.025,.12)],L['ink'],.01,0,p=(0,0,.0)))); xf(ld,(0,-.42,0)); xf(ld,(0,.42,.52),(-1.95+.0,0,0)) if 0 else xf(ld,(0,.86,.88),(-1.9+pi,0,0)); 
    pn=M('pen','#d08a4a','#6a3a1c',1,.25,'#ffd8a8',1,grime='#3da893',gamt=.3,bump=.2,scale=12); C=[(rn.uniform(-.5,.5),rn.uniform(-.3,.3),rn.uniform(.18,.3),(rn.uniform(-.4,.4),rn.uniform(-.4,.4),0)) for _ in range(34)]; q=[coin((x,y,z),.115,pn,r) for x,y,z,r in C]; P=o+ld+[a for b in q for a in b]; xf(P,(-.35,-.55,.17),(.04,-.07,.32),1.1)
    for i in range(24): t_=i/23; x=.35+2.5*t_**1.1+rn.uniform(-.1,.1); y=-1.05-.35*math.sin(t_*3)+rn.uniform(-.12,.12)+.9*t_; z=.24-.36*max(0,t_-.35)*1.3; coin((x,y,z),.115,pn,(rn.uniform(-.2,.2),rn.uniform(-.2,.2),0))
    water(-.13,120,'#123a42',.25,.14,1.1,rough=.05); area((-3.2,-3,3.6),(0,-.4,.2),220,'#ffdcac',1.1); area((3,3,3.2),(0,0,.2),300,'#7adce8',1.1); pt((-.3,-.6,.9),4,'#ffc080',.1); view((.35,-4.9,2.45),(.35,-.05,.3),46)
F0['l26']=dict(fog=('#5a8488',5.5,16,.85,.7),dof=(4.9,.8),exp=1.05,clouds=('#8ab0ac',.5))
def l27():
    L=begin('#1c2426','#0a1012',.45); wallp(-5,5,-4,5,.2,M('wl','#5a4434','#2a1c14',0,.6,'#a88460',.6,cav='#0a0604',kind='wood',bump=.6,scale=3),.75,2); pp=M('ppr','#e4d6ae','#b8a070',0,.75,'#fff6de',.4,cav='#5a4020',bump=.12,scale=2.5,sss=.05); w,h=1.12,1.72
    def f(x,z): c=math.exp(-((x-w)**2+(z+h)**2)/.25)*.42+math.exp(-((x+w)**2+(z+h)**2)/.15)*.2; return -.03-c-.03*nz(x*1.2,z*1.2)-.015*math.sin(z*3.6)
    V=[];nx,nyy=70,110
    for j in range(nyy+1):
        for i in range(nx+1): x=-w+2*w*i/nx; z=-h+2*h*j/nyy; e=.02*nz(x*4,z*4); V.append((x*(1+e*(abs(x)>w-.04)),f(x,z)+.1,z+e*(abs(z)>h-.04)))
    n=nx+1; obj(V,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(nyy) for i in range(nx)],pp,80)
    ink=M('ik','#2a2a30','#16161c',0,.8,bump=0,camt=0); rd=M('tick','#a83a28','#7a2018',0,.6,bump=0,camt=0); hot=lum('#ff5a3a',1.6,'#ff8a60'); rn=random.Random(9); Y=lambda x,z:f(x,z)+.085
    text('MERRIAL',.24,ink,(0,Y(0,1.45),1.46)); text('PASSENGERS',.1,ink,(0,Y(0,1.25),1.24)); R_=17
    for i in range(R_+1):
        z=1.05-i*.148; last=i==R_
        if not last:
            for x0,k in((-.78,rn.uniform(.45,.72)),(.18,rn.uniform(.18,.34))):   # a clerk's hand: broken wavering strokes
                x=x0
                while x<x0+k: l=rn.uniform(.05,.13); P=[(x+u*l,Y(x+u*l,z)-.002,z+rn.uniform(-.022,.026)) for u in np.linspace(0,1,5)]; tube(P,.0075,ink,4); x+=l+.022
            tube([(x_,Y(x_,z-.05),z-.052) for x_ in np.linspace(-.95,.95,5)],.0025,ink,4)
        a=.72 if not last else .72; tk=[(a,z+.0),(a+.045,z-.045),(a+.15,z+.075)]; tube([(x,Y(x,q)-.004,q) for x,q in tk],[.013,.016,.008] if not last else [.02,.025,.012],rd if not last else hot,6)
    light((.8,-.12,1.05-R_*.148),.35,'#ff6a4a',.02)
    [(ball((x,-.02,z),.05,L['bronze'],seg=16)) for x,z in((-1.0,1.6),(1.0,1.6))]; 
    # stain and drips
    ir=L['iron']; tube([(1.9,.1,2.6),(1.5,-.5,2.75),(.7,-.95,2.6),(.35,-1.0,2.3)],.04,ir); lathe([(.05,.3),(.1,.26),(.16,.12),(.42,-.1),(.44,-.12),(.4,-.1),(.13,.08),(0,.1)],M('shade','#1f6a5c','#0c3a34',0,.2,'#b8f0dc',.8,wet=1,bump=.05),48,(.35,-1.0,2.05),(.12,.12,0)); ball((.35,-1.0,1.98),.1,lum('#ffc868',3,'#fff4d0'),seg=18); light((.33,-1.02,1.8),75,'#ffc878',.12); light((-2.2,-1.2,-1.6),14,'#4ab8c8',.4)
    wt=M('wdr','#c8d8c8','#8aa8a0',0,.04,wet=1,bump=0); [ball((x,Y(x,z)-.0,z),rn.uniform(.012,.028),wt,s=(1,.5,1.3),seg=10) for x,z in[(rn.uniform(-1.05,1.05),rn.uniform(-1.7,.2)) for _ in range(26)]]; [tube([(x,Y(x,-1.7),-1.7),(x,.05,-1.95),(x+.01,.06,-2.5)],[.012,.01,.016],wt,6) for x in(-.4,.62)]
    area((-3,-3,1.0),(0,0,0),26,'#8ac8c8',1.4); view((-.28,-5.6,-.2),(.06,0,-.02),44,-2.5)
F0['l27']=dict(exp=1.6,vc=(.52,.42),vig=.75,sat=1.0,fog=('#122022',5.4,8,.2))
def l28():
    L=begin('#5a7c7c','#22383c',.8); ml=M('tub','#c0ccc4','#74887f',0,.4,'#eef6ee',.7,cav='#1c2c2c',bump=.35,scale=3,wet=.4); flags(-6,6,-4,3,-1.55,L['wetst'],1.2,3); bricks(-6,6,-2,5,3,M('tl','#6a8a86','#3a5452',0,.3,'#b0ccc4',.6,cav='#142422',bump=.2,wet=.5),.8,.42,2,.2,bev=.03,jy=.01)
    lathe([(0,-1.5),(1.55,-1.5),(1.7,-1.42),(1.62,-1.2),(1.75,-.6),(1.92,-.1),(2.05,-.02),(2.08,.08),(2.0,.16),(1.86,.14),(1.76,0),(1.6,-.6),(1.2,-1.2),(0,-1.3)],ml,110,(.2,.4,0),s=(1.2,.82,1)); water(-.16,1,'#6aa09a',.4,.1,2.2) and None; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='MESH' and len(o.data.vertices)==4]; wm=[m for m in bpy.data.materials if m.name.startswith('water')][0]; lathe([(0,-.12),(1.74,-.12),(1.74,-.121),(0,-.121)],wm,80,(.2,.4,0),s=(1.2,.82,1))
    rb=M('plug','#8a2f26','#3e1210',0,.4,'#e88a70',.8,bump=.2,scale=8,wet=.5); px_=-.45; e=lambda x:.4-.82*math.sqrt(max(0,2.03**2-((x-.2)/1.2)**2)); y0=e(px_); br=L['bronze']; chain([(px_+.35,y0+1.0,-.2),(px_+.2,y0+.45,.02),(px_+.08,y0+.12,.22),(px_,y0-.08,.12),(px_-.02,y0-.15,-.25),(px_,y0-.17,-.62)],.13,M('chn','#e0c890','#8a6a3a',1,.25,'#fff0c8',1,bump=.05),.02)
    lathe([(0,.16),(.06,.16),(.08,.1),(.2,.08),(.26,.05),(.25,.0),(.2,-.02),(.17,-.2),(.14,-.23),(0,-.23)],rb,48,(px_,y0-.2,-.82),(.22,.1,0),1.25); torus((px_,y0-.2,-.58),.05,.016,br,(pi/2,0,0)); [ball((px_+.03,y0-.24,z),.022,M('dr','#dff6f4','#a8d8d8',0,.05,wet=1,bump=0),s=(.8,.8,1.6),seg=10) for z in(-1.2,-1.36)]; xf(lathe([(0,0),(.4,0),(.4,.004),(0,.005)],M('pu','#0c1a1c','#081214',0,.03,None,0,bump=0),40),(px_,y0-.35,-1.54),s=(1.5,.8,1))
    # stool with folded towel
    [tube([(2.55+sx*.42,-1.35+sy*.3,-1.5),(2.55+sx*.36,-1.35+sy*.26,-.55)],.05,L['wood']) for sx in(-1,1) for sy in(-1,1)]; box((2.55,-1.35,-.5),(1.15,.85,.1),L['wood'],.03); tw=M('tow','#e8e0cc','#b0a68c',0,.95,None,0,camt=.8,cav='#5a5444',kind='cloth',bump=.8,scale=9); 
    for i in range(3): o=box((2.55,-1.35,-.36+.165*i),(.98-.02*i,.68,.165),tw,.075,rot=(0,0,.03*i),seg=4); [None for v in o.data.vertices]
    for z in(-.29,): box((2.55,-1.7,z+.17),(.96,.012,.05),L['red'],.004); 
    rn=random.Random(3)
    # wet marks that lead from bath to towel
    prints([(1.2,-1.85,-1.53,-1.9,1),(1.7,-2.0,-1.53,-1.7,-1)],M('fp','#0c1c1e','#060e10',0,.04,None,0,bump=0),1.0)
    ball((-2.9,1.2,1.9),.12,lum('#ffc070',3,'#fff4d0'),seg=16); tube([(-2.9,2.9,1.7),(-2.9,1.2,1.7)],.03,br); light((-2.9,.9,1.9),110,'#ffc070',.15); area((-3,-3.4,3.2),(0,-.5,-.2),130,'#fff0d4',1.4); area((3.6,1.6,3.2),(0,0,0),220,'#7adce0',1.2); view((.35,-6.2,1.65),(.55,0,-.22),50)
def steam(c,d,box=(.1,.0,.9,.6),k=.5,col='#e8f4ee',seed=3):
    n,_,_=B.warp(B.X*1.1,B.Y*.7+.2*B.X,1.9,.38,5,seed); m=np.clip(.38+B.blur(n,2.5)*1.5,0,1)*B.sm(box[0]-.1,box[0]+.15,B.X)*B.sm(box[2]+.1,box[2]-.15,B.X)*B.sm(box[3]+.08,box[3]-.12,B.Y)*B.sm(box[1]-.15,box[1]+.2,B.Y)*k; m=m[...,None]; return c*(1-m)+B.lin(col)*m
F0['l28']=dict(fog=('#7a9a94',6,11,.55),exp=.95,black=.3,fx=lambda c,d:steam(c,d,(.12,.0,.8,.56),.8))
def l29():
    L=begin('#8ab0ac','#d0e4d8',.25); st=M('cs','#5c7470','#24383a',0,.5,'#a0b8ae',.7,cav='#081214',bump=.7,scale=3,wet=.4); R0=2.0; rn=random.Random(2); B_=[]
    for r in range(15):
        z=-r*.52; n=16
        for i in range(n): a=(i+.5*(r%2))/n*2*pi; B_.append(((math.cos(a)*(R0+.2),math.sin(a)*(R0+.2),z),(.42,2*pi*R0/n+.02+rn.uniform(-.04,.0),.49),a))
    boxes(B_,st,.05,2,3,.02); water(-7.0,6,'#0a3038',.2,.12,1.4,rough=.03)
    wd=L['wood']; lx=.0; ly=1.35; tilt=lambda z:ly+.02*z
    [tube([(k*.5,ly+.35,1.2),(k*.5,ly-.1,-3),(k*.5,ly-.55,-7.5)],.075,wd,14) for k in(-1,1)]; RG=[.6-.62*i for i in range(13)]; [tube([(-.52,ly+.28-.107*(1.2-z),z),(.52,ly+.28-.107*(1.2-z),z)],.055,wd,12) for z in RG]
    z=RG[2]; y=ly+.28-.107*(1.2-z); g=M('gj','#cfe4de','#8ab0ac',0,.25,None,0,camt=.0,bump=.0); jx=.02
    j=lathe([(0,.0),(.3,.0),(.35,.04),(.35,.55),(.31,.66),(.24,.7),(.24,.78)],glass('#dcfff4'),64,(jx,y-.1,z+.06)); fg=bpy.data.materials.new('breath'); fg.use_nodes=True; N=fg.node_tree.nodes; p=N['Principled BSDF']; p.inputs['Base Color'].default_value=rgb('#e8f4ee'); p.inputs['Roughness'].default_value=.9; p.inputs['Emission Color'].default_value=rgb('#bfe8dc'); p.inputs['Emission Strength'].default_value=.16; no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=4; no.inputs['Detail'].default_value=8; mr=N.new('ShaderNodeMapRange'); fg.node_tree.links.new(no.outputs[0],mr.inputs[0]); mr.inputs[1].default_value=.35; mr.inputs[2].default_value=.68; mr.inputs[3].default_value=.05; mr.inputs[4].default_value=.5; fg.node_tree.links.new(mr.outputs[0],p.inputs['Alpha']); lathe([(0,.03),(.31,.03),(.325,.06),(.325,.54),(.28,.64)],fg,48,(jx,y-.1,z+.06))
    lathe([(0,.72),(.23,.72),(.25,.8),(.29,.82),(.29,.92),(0,.94)],L['cork'],32,(jx,y-.1,z+.06)); [torus((jx,y-.1,z+.82),.255,.022,L['rope']) for _ in(1,)]; twist([(jx+.24,y-.1,z+.8),(jx+.36,y+.0,z+.45),(jx+.42,y+.1,z+.0)],.022,L['rope'],8); light((jx-.1,y-.75,z+.9),7,'#ffe0a8',.1)
    area((-.6,-.6,4.2),(0,.6,-3),520,'#f0f4dc',1.0); pt((.5,-.6,-6.2),70,'#4ad8d0',.4); view((-.18,-2.1,2.55),(.08,1.0,-1.25),36)
F0['l29']=dict(fog=('#0c3a42',4.2,10,.7),dof=(4.2,1.0),exp=1.05,vig=.85)
def l30():
    L=begin('#28302e','#0e1416',.5); wd=M('org','#5c3422','#24120c',0,.3,'#b07a50',.8,cav='#060302',kind='wood',bump=.3,scale=4,wet=.6); iv=M('iv','#eadfc0','#b8a478',0,.3,'#fffbe8',.6,cav='#3a2c18',bump=.08,scale=4,wet=.6); eb=M('eb','#1c1a1c','#08080a',0,.25,'#6a6a70',.7,wet=.6,bump=.05); br=M('br','#dca850','#80521c',1,.22,'#ffeab8',1,cav='#1b1008',grime='#3da893',gamt=.35,bump=.1,scale=4)
    for m_,(y,z) in enumerate(((-.9,0),(.55,.38))):   # two manuals
        n=26; w=.34; boxes([(((i-n/2+.5)*w,y,z-.06-(.045 if (m_==0 and i in(12,13)) else 0)),(w-.018,1.35,.12)) for i in range(n)],iv,.014,2,m_); boxes([(((i-n/2+1)*w,y+.24,z+.05),(.19,.82,.14)) for i in range(n) if i%7 not in(2,6)],eb,.025,2,m_); box((0,y+.72,z+.1),(9.4,.12,.36),wd,.03)
    box((0,-1.68,-.12),(9.4,.22,.3),wd,.05); box((0,2.0,1.3),(9.4,.3,1.8),wd,.05); [ (lathe([(0,0),(.09,0),(.1,.05),(.07,.12),(.05,.16),(.05,.3)],iv,20,(x,1.84,z),(pi/2,0,0))) for x in(-3.0,-2.6,-2.2,2.2,2.6,3.0) for z in(.8,1.15,1.5)]; [lathe([(0,2.2),(.17,2.2),(.17,2.55),(.13,2.6),(.17,2.66),(.17,6),(0,6)],L['tin'],28,((i-6)*.5,2.4,0)) for i in range(13)]
    # ear trumpet lying across the keys
    P=spl([(1.65,-.75,.62),(1.0,-.85,.5),(.35,-.95,.38),(-.25,-1.05,.28),(-.75,-1.12,.24),(-1.12,-1.2,.32),(-1.28,-1.26,.27)],10); n=len(P); r=[ .062+.50*(1-i/(n-1))**3.2 for i in range(n)]; t=tube(P,r,br,28); cut(t,xf(lathe([(.02,-.55),(.09,-.3),(.23,-.12),(.46,0.02),(.5,.3),(0,.3)],None,40),(1.65,-.75,.62),((P[0]-P[4]).to_track_quat('Z','Y').to_euler()))); d=(P[0]-P[4]).normalized(); E=d.to_track_quat('Z','Y').to_euler(); xf(torus((0,0,0),.555,.04,br,seg=72),tuple(P[0]),E); [xf(torus((0,0,0),r[i]+.012,.018,br),tuple(P[i]),(P[i-1]-P[i+1]).to_track_quat('Z','Y').to_euler()) for i in(12,26,44)]; ball(tuple(P[-1]),.08,L['bone'],s=(1.2,1,1),seg=20)
    wt=M('sw','#5a9a98','#1c4a4e',0,.03,None,0,camt=.1,bump=0,wet=1,emit='#4ac0b8',estr=.02); tube([(-1.32,-1.28,.25),(-1.45,-1.36,.17),(-1.5,-1.45,.06),(-1.48,-1.62,.05),(-1.5,-1.8,.0),(-1.5,-1.83,-.5),(-1.52,-1.84,-1.4)],[.035,.03,.035,.045,.04,.03,.035],wt,12); xf(lathe([(0,0),(.26,0),(.2,.012),(0,.018)],wt,32),(-1.5,-1.32,.005),s=(1.3,.7,1)); [xf(lathe([(0,0),(q,0),(q*.8,.012),(0,.018)],wt,24),(x,y,.004),s=(1.2,.8,1)) for x,y,q in((-.95,-1.4,.1),(-2.0,-1.2,.13),(-1.9,-1.5,.06))]
    lathe([(0,0),(.12,0),(.11,.7),(0,.72)],M('cw','#efe2c4','#b89c68',0,.45,sss=.3),24,(-2.9,.95,.5)); ball((-2.9,.95,1.36),.075,lum('#ffb050',3,'#fff0c0'),s=(.8,.8,1.8),seg=14); light((-2.8,.7,1.5),70,'#ffb868',.1)
    area((-3,-3.4,3.6),(0,-.8,.2),210,'#ffe0b0',1.1); area((3.4,.4,3.2),(0,-.6,.2),170,'#6ad4dc',1.0); view((-.45,-4.9,2.6),(-.32,-.40,.26),44)
F0['l30']=dict(fog=('#1c2e30',5.6,10,.5),dof=(4.8,.9),exp=1.3)
def l31():
    L=begin('#d0dad6','#a8bcbc',1.0); lt=M('gl','#6a4630','#2e1c10',0,.5,'#c09870',.8,cav='#120a06',kind='leather',bump=.45,scale=5,wet=.3); br=M('br','#e0ac54','#86561e',1,.22,'#fff0c0',1,cav='#1b1008',grime='#3da893',gamt=.3,bump=.08,scale=4); ena=M('ena','#f0ead4','#d0c4a0',0,.3,None,0,camt=.3,bump=.04)
    g=hand(lt,curl=(.42,.55,.5),splay=.3,seed=3,fat=1.18,wrist=1.6,voxel=.02,disp=.014,thumb=((-.75,-.55,.45),(-.35,-.85,.55),(.0,-.75,.6)),jit=.15); cf=group(lambda:(lathe([(.27,-.55),(.31,-.6),(.31,-.72),(.27,-.76)],L['dleather'],48,s=(1,.8,1)),lathe([(.29,-.75),(.42,-.8),(.5,-1.6),(.58,-2.6)],M('slv','#2a4048','#141f26',0,.9,'#7a98a0',.4,kind='cloth',bump=.7,scale=6),48,s=(1,.8,1)))); H=[g]+cf; xf(H,(0,0,0),(-1.18,0,0)); xf(H,(.05,-.1,-.42),(0,0,-.32),1.5)
    c=group(lambda:(lathe([(0,-.12),(.6,-.12),(.7,-.06),(.72,.06),(.68,.1),(.64,.04),(0,.03)],br,80),lathe([(0,.031),(.63,.031),(.63,.04),(0,.04)],ena,64),[box((math.sin(a)*.56,math.cos(a)*.56,.045),(.02 if i%3 else .035,.07 if i%3 else .11,.006),L['ink'],0,rot=(0,0,-a)) for i,a in enumerate(np.linspace(0,2*pi,24,endpoint=False))],xf(plate([(0,.44),(.07,.07),(.44,0),(.07,-.07),(0,-.44),(-.07,-.07),(-.44,0),(-.07,.07)],M('rs','#2a6a74','#143840',0,.5,bump=0),.006,.003,rot=(-pi/2,0,0)),(0,0,.045)),lathe([(0,.04),(.05,.04),(.03,.14),(0,.15)],br,20),torus((0,.8,0),.13,.03,br)))
    xf(c,(-.02,-.05,.22),(.62,.06,-.2),1.12)
    # needle: bent straight up and out toward the eye
    O=Vector((-.02,-.14,.42)); e=Vector((.16,-1.35,1.62)); nm=M('nd','#e8402e','#a01c14',0,.25,'#ffc0a8',1,wet=.6); V_=[O+Vector((0,.42,-.28)),O+Vector((0,.15,-.05)),O+Vector((0,-.1,.12)),O+(e-O)*.5,O+(e-O)]; tube(V_[:3],[.012,.05,.055],L['iron'],10); 
    dirn=(e-O).normalized(); s=dirn.cross(Vector((0,0,1))).normalized(); u=s.cross(dirn); V=[]; 
    for t,w,h in((.05,.05,.04),(.35,.065,.05),(.66,.075,.055),(.68,.22,.07),(1.08,.002,.002)): p=O+(e-O)*t; V+=[p-s*w,p+u*h,p+s*w,p-u*h]
    obj(V,[(i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j) for i in range(4) for j in range(4)]+[(0,1,2,3)],nm,20); sheet_=lathe([(.64,.06),(.5,.16),(.3,.21)],glass('#f0ffff'),64); xf(sheet_,(-.02,-.05,.22),(.62,.06,-.2),1.12); bpy.data.objects.remove(sheet_)
    chain([(.02,.72,.72),(.35,.85,.5),(.8,.6,.0),(1.05,.4,-.5),(1.0,.2,-1.3)],.13,br,.022)
    area((-3,-3,4),(0,0,.2),260,'#fff0d8',1.4); area((3,2,3),(0,0,.2),200,'#c0f0f8',1.4); view((.0,-4.6,2.7),(.05,0,.02),48)
F0['l31']=dict(fog=('#c4d2ce',5.1,8.5,.82,.3),exp=.88,vig=.4,black=.2,bloom=.25,dof=(4.4,1.6),sat=1.05,fx=lambda c,d:steam(c,d,(-.2,.62,1.2,1.2),.45,'#cddad6',6))
def l32():
    L=begin('#c8d8d0','#7aa0a8',1.0); wt=L['wetst']; sheet(lambda x,y:-.5+.08*nz(x*.8,y*.8)+.012*math.sin(y*14+3*nz(x,y))-.10*max(0,y-1.5),120,110,-8,8,-4,9,M('sn','#bca888','#7a6a50',0,.45,None,0,cav='#3a3224',bump=.35,scale=10,wet=.5)); rk=M('rk','#7a8884','#3c4c4c',0,.65,'#b4c4bc',.8,cav='#141e20',bump=.8,scale=2.4,wet=.3)
    a_,b_,c_=1.75,1.25,.42; r=skin([ball((0,0,0),1,s=(a_,b_,c_)),ball((-.9,.7,-.3),.7,s=(1.2,.8,.7)),ball((.8,.6,-.35),.6,s=(1.2,.8,.7))],rk,.045,3,.05,1.6,4)
    def out(u,v): # 0 legs .. 1 straps
        au=abs(u)
        if v<.20: return .05<au<.33
        if v<.27: return .05-(v-.20)*.7<au<.33
        if v<.70: return au<.33-.075*math.exp(-((v-.50)/.10)**2)
        if v<.78: return au<.33-(v-.70)*1.2
        return .125<au<.235-(v-.78)*.1
    V=[];ix={};F=[];M1=[];nx,ny=100,150
    for j in range(ny):
        for i in range(nx):
            u=(i/(nx-1)-.5)*.74; v=j/(ny-1)
            if not out(u,v): continue
            x,y=u*2.1,(v-.5)*2.05; z=c_*math.sqrt(max(.02,1-(x/a_)**2-(y/b_)**2))+.055+.016*math.sin(u*34+v*7)*math.sin(v*17)+.012*nz(u*6,v*6); ix[i,j]=len(V); V.append((x+.05*math.sin(v*5),y,z))
    for (i,j) in ix:
        q=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
        if all(k in ix for k in q): F.append(tuple(ix[k] for k in q)); M1.append(int(j/ny*17)%2)
    red=M('s1','#d23c30','#8a1c1a',0,.6,'#ffa090',.3,kind='cloth',bump=.5,scale=9,wet=.4); wh=M('s2','#f2ead8','#c4b898',0,.6,None,0,camt=.6,kind='cloth',bump=.5,scale=9,wet=.4); me=bpy.data.meshes.new('suit'); me.from_pydata(V,[],F); so=bpy.data.objects.new('suit',me); bpy.context.collection.objects.link(so); me.materials.append(red); me.materials.append(wh); me.polygons.foreach_set('material_index',M1); me.shade_smooth(); q=so.modifiers.new('s','SOLIDIFY'); q.thickness=.04; act(so); bpy.ops.object.modifier_apply(modifier='s'); [xf(o,(-1.35,.35,.10),(.62,0,.16),1.0) for o in(r,so)]
    wd=M('wdr','#a8c8c4','#6a9494',0,.04,wet=1,bump=0); None
    # the buoy
    rb=M('buoy','#d8382a','#7a1612',.2,.4,'#ffb09a',.9,cav='#280806',grime='#5a3020',gamt=.45,bump=.35,scale=4,wet=.4); bo=group(lambda:(lathe([(0,-.62),(.35,-.55),(.72,-.25),(.8,.05),(.7,.3),(.42,.62),(.22,1.05),(.2,1.1),(0,1.12)],rb,72),torus((0,0,.05),.8,.05,rb),lathe([(.735,.2),(.765,.12),(.775,.02)][::-1]+[(.72,.3)],L['porc'],72,s=(1.012,1.012,1)),torus((0,0,1.2),.12,.035,L['iron'],(pi/2,0,0)),[tube([(math.cos(a)*.2,math.sin(a)*.2,1.08),(math.cos(a)*.16,math.sin(a)*.16,1.35)],.02,L['iron'],6) for a in(0,2.1,4.2)])); xf(bo,(1.0,-.05,.0),(.1,.2,.3),1.0); barnacles((1.0,-.72,-.32),.4,20,L['barn'],(0,-1,-.3),.055,4); weed([(1.4,-.7,-.2),(1.7,-1.0,-.42),(2.2,-1.2,-.45),(2.6,-1.0,-.45)],.1,L['kelp'],3); twist([(1.1,.4,-.45),(2.4,1.6,-.5),(3.0,4,-.7),(3.4,7,-1.1)],.045,L['rope'],40)
    gr=[]; water(-.86,160,'#6a9494',0,.1,.9,rough=.1,c=(0,82.5)); [torus((0,82,0),.1,.1,wt) for _ in()]; area((-3.6,-3.4,4.2),(-.2,0,0),260,'#ffeccc',1.4); area((3.4,2.4,3.4),(.4,0,.2),260,'#a0e4ee',1.2); view((.0,-5.4,2.0),(-.1,.0,.1),48)
F0['l32']=dict(fog=('#c4d4cc',6,26,.95,.6),exp=.9,clouds=('#e4ece4',.5),black=.2,vig=.42,dof=(5.6,.6))
def l33():
    L=begin('#8aa8b0','#2c4a5c',.95,((.5,1,.08),'#ffd8b0',.4,2.2)); 
    P=[]; [P.append((.95+i*.17+(.14 if i%2 else -.14),.7+i*.72,0,-.25,1 if i%2 else -1)) for i in range(11)]
    def g(x,y):
        h=-.0+.025*nz(x*1.2,y*1.2)+.01*math.sin(y*13+4*nz(x*.7,y*.7))-.06*max(0,y-5)
        for px_,py,_,a,k in P:
            dx,dy=x-px_,y-py
            if abs(dx)<.4 and abs(dy)<.5: q=((dx*math.cos(a)+dy*math.sin(a))/.12)**2+((-dx*math.sin(a)+dy*math.cos(a))/.28)**2; h+=-.11*math.exp(-q*q)+.03*math.exp(-(q-2.2)**2)
        return h
    sheet(g,210,240,-5,6,-2.6,11,M('sn','#a89478','#5e5244',0,.4,None,0,cav='#2c2620',bump=.35,scale=12,wet=.55),90)
    wd=M('case','#6a3c26','#2a140c',0,.25,'#c88a5c',.9,cav='#0c0503',kind='wood',bump=.25,scale=4,wet=.8); vl=M('vel','#b02c44','#6a1428',0,.95,'#d85a70',.2,camt=.9,cav='#160308',bump=.4,scale=12); st=M('gun','#c4ccd0','#5a666c',1,.24,'#ffffff',1,cav='#10181c',bump=.08); br=L['gold']
    gp=[(-.95,.09),(.12,.1),(.2,.13),(.33,.08),(.46,-.04),(.62,-.32),(.72,-.36),(.76,-.28),(.7,-.14),(.62,.05),(.5,.2),(.3,.26),(.1,.24),(-.95,.23)]; W0,D0=2.7,1.85
    b=box((0,0,.18),(W0,D0,.36),wd,.03); cut(b,box((0,0,.36),(W0-.16,D0-.16,.44),None,0)); bed=box((0,0,.17),(W0-.17,D0-.17,.26),vl,.02)
    def gun(p,a,mir,scale=1.): return dict(loc=p,rot=(-pi/2,0,a),s=scale)
    dv=M('dvel','#3a0c16','#1c0509',0,.95,None,0,bump=.4,scale=12); 
    for y_ in(-.52,.28): h_=plate(gp,dv,.012,.004,smooth=3); xf(h_,(0,0,0),(-pi/2,0,0),1.12); xf(h_,(-.12,y_,.302)); q_=spl([(x*1.14,z*1.14) for x,z in gp],3,True); tube([(-.12+p.x,y_+p.y,.31) for p in q_]+[(-.12+q_[0].x,y_+q_[0].y,.31)],.026,vl,8)
    G=group(lambda:(plate([(.05,.07),(.2,.12),(.33,.07),(.46,-.05),(.62,-.32),(.72,-.36),(.76,-.28),(.7,-.14),(.62,.05),(.5,.19),(.3,.24),(-.55,.17),(-.58,.1)],L['wood'],.075,.05,smooth=3),tube([(-.95,0,.2),(.2,0,.2)],[.052,.07],st,16),lathe([(.05,-.02),(.066,-.02),(.066,.03),(.03,.03)],br,20,(-.95,0,.2),(0,pi/2,0)),plate([(.02,.12),(.34,.13),(.36,.25),(.05,.25)],st,.09,.02),tube([(.28,-.06,.24),(.34,-.07,.38),(.44,-.07,.42)],[.03,.028,.015],st,8),torus((.2,0,.02),.105,.02,br,(pi/2,0,0),(1.2,1,.85)),tube([(.18,0,.1),(.2,0,.0)],.014,st,6),lathe([(0,0),(.07,0),(.08,.05),(0,.08)],br,20,(.735,0,-.33),(0,2.3,0)),torus((-.4,0,.17),.07,.016,br,(0,pi/2,0)))); xf(G,(0,0,0),(-pi/2,0,0),1.08); xf(G,(-.12,.28,.36))
    ld=group(lambda:(box((0,.0,0),(W0,D0,.16),wd,.03),box((0,0,-.085),(W0-.16,D0-.16,.02),vl,.005),plate([(math.cos(a)*.2,math.sin(a)*.13) for a in np.linspace(0,2*pi,24,endpoint=False)],br,.006,.003,rot=(-pi/2,0,0),p=(0,0,-.1)))); xf(ld,(0,D0/2,0)); xf(ld,(0,D0/2,.4),(1.30,0,0)); [box((x,D0/2+.0,.37),(.24,.06,.08),br,.012) for x in(-.8,.8)]
    q=[lathe([(0,0),(.06,0),(.06,.18),(.03,.24),(.02,.3)],br,16,(.95,.62,.22),(0,.0,0))]; coin((.95,.62,.3),.0,br) if 0 else None; A_=[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name.split('.')[0] in('case','vel','dvel','gun','gold','wood')]; xf(A_,(-.55,-.35,.02),(0,0,.24),.98)
    water(-.12,160,'#3c5c68',0,.1,1.0,rough=.07,c=(0,86.2)); area((-3.2,-3,3.8),(-.4,0,.2),200,'#ffe4bc',1.1); area((3.4,2.6,3),(0,0,.2),260,'#8ad8ee',1.1); view((.25,-4.7,3.7),(.28,.62,.1),44)
F0['l33']=dict(fog=('#a0b4b4',6.5,24,.8,.5),dof=(5.0,.6),exp=1.0,clouds=('#e0c8b4',.5),black=.25,vig=.5)
ALL={k:v for k,v in list(globals().items()) if k[0]=='l' and k[1:].isdigit()}
