from scene import *; from scene import _add
import brush as B
F0={}
def l11(): # the flour has set in the shape of the cat
    L=begin('#4a5450','#1a2628',.7); planks(-5,5,-4,2.6,0,L['drift'],.8,.2,'y',.03,2); wallp(-5,5,0,5,2.6,M('wl','#4a5650','#222e2c',0,.7,'#8a9a90',.5,kind='wood',bump=.5,scale=3),.7); fl=M('flour','#eeeade','#b4b4a8',0,.75,'#ffffff',.6,camt=.75,cav='#5a6260',bump=.35,scale=7,wet=.1); sk=M('sack','#b89a68','#6e5632',0,.9,'#e8d0a0',.6,cav='#20160a',kind='cloth',bump=.8,scale=5)
    B0=[]   # curled sleeper: haunch, back, head on paws, tail round
    P=[(math.cos(a)*.62,math.sin(a)*.44,.36+.06*math.sin(a)) for a in np.linspace(-.5,4.0,12)]; B0.append(tube(P,[.24,.32,.38,.4,.42,.42,.4,.38,.36,.33,.3,.26])); B0+=[ball((.62,.02,.38),.42,s=(1,.95,.95)),ball((-.1,.15,.4),.5,s=(1.2,.8,.75))]
    hd=(-.62,-.42,.4); B0+=[ball(hd,.285,s=(1.05,.95,.88)),ball((hd[0]-.06,hd[1]-.22,hd[2]-.07),.13,s=(1.2,.8,.8))]
    for k in(-1,1): o=lathe([(.115,0),(.07,.12),(.0,.25)],None,16,s=(1,.55,1)); xf(o,(hd[0]+k*.17,hd[1]+.0,hd[2]+.19),(-.1,k*.28,0)); B0.append(o)
    B0+=[tube([(.75,-.3,.2),(.4,-.6,.14),(-.1,-.72,.13),(-.5,-.78,.14),(-.75,-.74,.15)],[.16,.13,.12,.11,.085]),tube([(-.35,-.35,.2),(-.55,-.62,.12),(-.72,-.72,.11)],[.13,.1,.09])]
    c=skin(B0,fl,.02,5,.012,7); [tube([(hd[0]+k*.07,hd[1]-.262,hd[2]+.03),(hd[0]+k*.12,hd[1]-.275,hd[2]+.0),(hd[0]+k*.18,hd[1]-.235,hd[2]+.035)],.011,L['ink'],6) for k in(-1,1)]
    bed=sheet(lambda x,y:(.34*max(0,1-((x)/1.7)**4-((y+.05)/1.25)**4)**.4+.05*nz(x*2,y*2)-.05),80,70,-1.9,1.9,-1.45,1.4,fl); spill=sheet(lambda x,y:.1*max(0,1-((x+1.2)**2/1.8+(y+1.2)**2/.55))**.6*(1+nz(x*3,y*3))-.012,60,50,-3,.6,-2.2,-.2,fl)
    cr=[]; rn=random.Random(3)
    # burst sack around the block
    def sw(P,a,t): r=1+.05*math.sin(a*7)+.04*math.sin(a*13+t*4); z=P.z+.2*math.sin(a*2+1.0)*t+.09*math.sin(a*11)*t**3; return Vector((P.x*r,P.y*r,z))
    shell([(-.02,1.5,1.12,0),(.18,1.72,1.3,0),(.42,1.66,1.25,0),(.6,1.5,1.12,0)],sk,arc=(-.25,pi+.5),seg=120,th=.035,warp=sw,ang=80); shell([(-.02,1.5,1.12,0),(.12,1.7,1.3,0),(.24,1.74,1.34,0),(.16,1.9,1.5,0)],sk,arc=(pi+.4,2*pi-.2),seg=90,th=.035,warp=lambda P,a,t:Vector((P.x*(1+.05*math.sin(a*9)),P.y*(1+.05*math.sin(a*8)),P.z+.06*math.sin(a*6)*t)),ang=80)
    lathe([(0,.0),(.3,.0),(.36,.03),(.62,.12),(.64,.15),(.6,.14),(.34,.06),(0,.05)],L['porc'],64,(1.75,-1.5,0)); torus((1.75,-1.5,.145),.6,.012,M('bl','#2a5a8a','#1a3a5a',0,.3)); torus((1.75,-1.5,.075),.3,.008,M('bl2','#2a5a8a','#1a3a5a',0,.3))
    box((-3.0,2.5,3.0),(1.4,.1,1.5),lum('#bfe0d8',1.4,'#e8fff6'),0); [box((-3.0+x,2.42,3.0+z),(w,.08,h),L['drift'],.02) for x,z,w,h in((0,0,.09,1.6),(0,0,1.5,.09),(0,.78,1.7,.14),(0,-.78,1.7,.14),(.75,0,.14,1.6),(-.75,0,.14,1.6))]
    area((-2.8,1.2,3.4),(0,-.1,.4),240,'#e4f6e8',1.1); area((-2.4,-4,2.4),(0,0,.4),60,'#ffcf98',1.4); area((3.4,1.6,1.6),(0,0,.4),70,'#6ac4cc',1); view((.2,-5.2,2.9),(.12,-.15,.45),52)
F0['l11']=dict(fog=('#3a5450',6.5,12,.45),dof=(5.6,.8),exp=1.0,fx=lambda c,d:B.motes(B.shafts(c,-.05,.02,'#dff4e4',.14,7,5),120,'#fff8e4',.5,4,(.1,.1,.9,.9),(.4,1.3)))
def stair(m,n,x0,x1,y0,z0,run,rise,seed=0,curve=0): 
    B_=[]; rn=random.Random(seed)
    for i in range(n):
        x=x0; 
        while x<x1: w=rn.uniform(.9,1.6); w=min(w,x1-x); B_.append(((x+w/2+curve*i*i,y0+i*run+run*.7,z0+i*rise-.6),(w-.03,run*1.4,rise+1.2-.0+rn.uniform(-.015,.015)))); x+=w
    return boxes(B_,m,.05,3,seed,.014)
def l12():
    L=begin('#28444a','#0c1c22',.55); st=L['wetst']; stair(st,9,-4,4,-1.2,0,.95,.42,2); bricks(-5,-2.1,-1,8,2.2,st,1.1,.5,1,4); bricks(2.4,6,-1,8,2.6,st,1.1,.5,3,4); wx=M('cw','#efe2c4','#b89c68',0,.45,bump=.2,sss=.35,wet=.3,camt=.6,cav='#5a4420'); s=1
    zz=.42*1+0; p=(-.55,.12,.63); lathe([(0,0),(.32,0),(.36,.05),(.18,.09),(.15,.16),(0,.16)],L['bronze'],48,p); lathe([(.13,.1),(.125,3.4),(.11,3.55),(.075,3.62),(0,3.58)],wx,40,p); tube([(p[0],p[1],p[2]+3.55),(p[0]+.01,p[1],p[2]+3.7),(p[0]+.05,p[1],p[2]+3.78)],.016,L['ink'],6); [tube([(p[0]+math.cos(a)*.125,p[1]+math.sin(a)*.125,p[2]+3.5),(p[0]+math.cos(a)*.14,p[1]+math.sin(a)*.14,p[2]+3.5-l)],[.02,.034],wx,8) for a,l in((-1.3,.5),(-2.2,.25),(-.4,.35))]
    pn=penny(L) if 0 else M('pen','#d08a4a','#6a3a1c',1,.3,'#ffd8a8',1,grime='#3da893',gamt=.25,bump=.2,scale=12); [coin((.14+.012*i,-.02-.01*i,.655+.042*i),.20,pn,(.02*i,.03,i)) for i in range(3)]
    for i in range(6): sheet(lambda x,y,i=i:.42*i+.018+.012*nz(x*2,y*3,i)-.035*(nz(x*1.3,y*1.5,i+4)>.12),40,14,-2.3,2.4,-1.2+i*.95-.1,-1.2+i*.95+.8,M('pud','#0e2226','#081618',0,.03,None,0,bump=0),60) if i in(0,1,2,3) else None
    water(.12,20,'#0c2c30',.25,.1,1.6,c=(0,-9.2)); area((1.6,6.5,9),(-.4,.2,1.2),900,'#bfe6ea',1.0); area((-2.6,-3.6,2.8),(-.4,0,1.6),150,'#ffd8a0',.8); area((2.6,-2,1.2),(-.3,0,1),22,'#6ac0c8',1.4); view((.35,-7.6,2.3),(.12,.3,2.05),45)
F0['l12']=dict(fog=('#5a8a90',7.5,16,.6,.8),exp=1.1,fx=lambda c,d:B.motes(B.shafts(c,.62,-.2,'#c8eef0',.11,6,2,1.3),50,'#d8f4f4',.5,3))
def l13():
    L=begin('#2c2a22','#0c1214',.5); wd=L['wood']; box((0,.4,-.12),(9,2.6,.24),wd,.04); wallp(-5,5,-1,5,1.75,M('wl','#3e4a42','#1a2422',0,.7,'#7a8a7c',.5,kind='wood',bump=.5,scale=3),.7); box((0,1.45,2.35),(9,.6,.12),wd,.03)
    rn=random.Random(8); cols=('#2f7a6a','#7a4a1c','#3a5a8a','#5a7a3a','#8a8a78')
    for i,x in enumerate(np.linspace(-3.4,3.4,12)): r=rn.uniform(.16,.26); h=rn.uniform(.5,.95); lathe([(0,0),(r,0),(r*1.05,.04),(r,h*.7),(r*.4,h*.85),(r*.38,h),(r*.5,h+.02),(0,h+.05)],M('jar%d'%i,cols[i%5],'#101a18',0,.1,'#c8e8d8',.5,wet=1,bump=.02),32,(x+rn.uniform(-.08,.08),1.4,2.41 if i%3 else 0.0))
    am=M('ambr','#8a4a18','#2c1406',0,.07,'#ffc070',.8,camt=.6,cav='#140602',bump=.02,wet=1,emit='#c86018',estr=.12); n=96; prof=[(0,0),(.5,0),(.56,.06),(.56,1.25),(.5,1.42),(.24,1.58),(.2,1.7)]; b=lathe(prof,am,n,(-.55,0,0),ang=60)
    for v in b.data.vertices:
        dx,dy=v.co.x+.55,v.co.y; a=math.atan2(dy,dx); r=math.hypot(dx,dy)
        if .1<v.co.z<1.3 and abs(a+pi/2)>.72: k=1+.045*math.cos(a*26); v.co.x=-.55+dx*k; v.co.y=dy*k
    lathe([(.2,1.68),(.27,1.7),(.28,1.84),(.2,1.88),(.0,1.88)],am,40,(-.55,0,0)); lathe([(0,1.86),(.16,1.86),(.18,2.05),(0,2.08)],L['cork'],24,(-.55,0,0))
    lb=shell([(.22,.578,.578,0),(.3,.58,.58,0),(1.0,.58,.58,0),(1.14,.578,.578,0)],M('lab','#d8caa4','#a08c60',0,.5,'#fff0d0',.4,cav='#4a3a1c',bump=.25,scale=4,wet=.5),arc=(-pi/2-.78,-pi/2+.78),seg=50,th=.012,warp=lambda P,a,t:P+Vector((-.55,0,0))+Vector((math.cos(a),math.sin(a),0))*(.07*max(0,(a+pi/2-.5)/.28)**2*(1-t*.5)),ang=80)
    # ink that has run off the label
    ink=M('run','#1e2a30','#0a1014',0,.2,wet=1,bump=.1); [tube([(-.55+math.sin(a)*.6,-math.cos(a)*.6,z),(-.55+math.sin(a+.02)*.605,-math.cos(a)*.605,z*.5+.05),(-.55+math.sin(a)*.62,-math.cos(a)*.62-.02,.015)],[.012,.016,.022],ink,8) for a,z in((-.4,.24),(-.18,.24),(.1,.23),(.33,.24))]
    sheet(lambda x,y:.012-.05*(((x+.45)/.75)**2+((y+.95)/.3)**2+.5*nz(x*2.5,y*2.5)>1),70,40,-1.6,.9,-1.5,-.5,ink,60)
    sp=lambda:(ball((0,0,0),.3,L['silver'],s=(.72,1.05,.3)),tube([(0,.28,.0),(0,.5,.09),(0,1.1,.06),(0,1.55,.02)],[.05,.035,.04,.075],L['silver']),ball((0,0,.035),.25,ink,s=(.72,1.05,.26)),ball((.0,-.15,.03),.16,ink,s=(.9,.9,.4))); o=group(sp); xf(o,(.42,-.62,.1),(0,0,-1.05),1.1)
    lathe([(0,0),(.13,0),(.12,.6),(0,.62)],M('cw','#efe2c4','#b89c68',0,.45,sss=.3),24,(2.3,.5,0)); lathe([(0,-.02),(.1,.03),(.12,.12),(.08,.25),(0,.42)],lum('#ff9a3a',3,'#fff0c0'),20,(2.3,.5,.66),s=(.8,.8,1)); light((2.2,.1,.95),60,'#ffa850',.08)
    area((-3,-2.8,3.4),(-.3,0,.8),210,'#e4ecc8',1.0); area((-2.6,1.4,3.2),(-.5,0,1),90,'#6ad0c8',.8); view((.35,-5.0,1.55),(.1,0,.92),56)
F0['l13']=dict(fog=('#2c443a',5.4,9,.5),dof=(4.9,1.0),exp=1.3,vc=(.45,.5))
def l14():
    L=begin('#8a7aa8','#2c2248',.9); bk=M('bark','#cfc4d0','#7a6a88',0,.7,'#f4ecff',.7,cav='#1c1230',kind='wood',bump=1,scale=3,wet=.2); rn=random.Random(6)
    t=skin([tube([(-1.1,.3,-3),(-1.0,.2,-1),(-.85,.1,.6),(-.95,.1,2.2),(-1.2,.2,4)],[1.0,.78,.66,.64,.7]),tube([(-.8,.1,1.7),(0,-.1,2.2),(1.0,-.25,2.3),(2.2,-.2,2.7)],[.4,.24,.16,.08]),tube([(-1.0,.1,2.4),(-1.9,0,3.1),(-2.8,.1,3.4)],[.4,.25,.12]),tube([(.9,-.24,2.3),(1.25,-.3,2.15),(1.5,-.3,2.25)],[.09,.05,.02])],bk,.035,4,.1,1.6,3,True)
    # pear, very nearly a face
    pr=M('pear','#c4b878','#7a6a48',0,.4,'#f0e8b0',.5,cav='#2c1a2c',bump=.35,scale=8,wet=.5,sss=.15); c=(.95,-.42,1.38); B0=[ball((0,0,-.18),.44,s=(1,.95,.98)),ball((0,0,.2),.27,s=(1,1,1.2)),ball((0,-.38,-.1),.085,s=(.8,1,1.5)),ball((0,-.4,-.19),.1,s=(1.1,.9,.7)),ball((-.2,-.33,-.17),.12),ball((.2,-.33,-.17),.12),tube([(-.25,-.3,.08),(-.12,-.36,.11),(-.04,-.36,.06)],.05),tube([(.25,-.3,.08),(.12,-.36,.11),(.04,-.36,.06)],.05),tube([(-.12,-.4,-.33),(0,-.43,-.31),(.12,-.4,-.33)],.032),tube([(-.1,-.385,-.4),(0,-.41,-.42),(.1,-.385,-.4)],.036)]
    f=skin(B0,pr,.014,6,.01,9); [tube([(k*.21,-.345,-.005),(k*.14,-.385,-.03),(k*.06,-.365,-.01)],.012,M('sl','#4a3420','#1c100c',0,.6),6) for k in(-1,1)]; tube([(0,0,.5),(.02,0,.68),(-.03,0,.92)],[.03,.028,.035],L['drift']); P=[o for o in bpy.data.objects if o.type=='MESH' and o!=t]; xf(P,c,(.06,.08,-.18),1.12)
    gr=M('lf','#6a7a52','#2a3430',0,.6,'#b8c890',.5,bump=.4,sss=.1); lf=lambda p,r,s: xf(plate([(0,0),(.09,.14),(.1,.3),(0,.52),(-.1,.3),(-.09,.14)],gr,.012,.006,smooth=3),p,r,s); lf((.95,-.4,2.32),(.7,1.9,.2),1.0); lf((.9,-.35,2.3),(.5,-2.2,.3),.9); lf((1.5,-.3,2.25),(.3,1.5,0),.8); lf((2.1,-.2,2.66),(.4,2.2,0),.8); lf((-2.6,0,3.4),(.4,-2.4,0),1)
    # hooked pruning knife in the trunk
    k=group(lambda:(blade([(0,-.09,.1,.035),(.4,-.1,.12,.035),(.72,-.02,.2,.03),(.95,.2,.32,.018),(1.0,.42,.425,.003)],L['steel'],14),skin([tube([(0,0,.05),(-.04,0,-.35),(.02,0,-.7),(.12,0,-.98)],[.085,.1,.09,.115])],L['wood'],.018,4),lathe([(.1,-.06),(.13,-.05),(.13,.05),(.1,.06)],L['bronze'],24),[rivet((x,-.1,z),.024,L['bronze']) for x,z in((-.03,-.3),(.0,-.6))])); xf(k,(.35,-.75,.05),(.0,-1.25,.28),.95)
    sap=M('sap','#8a5a2a','#3a1c0c',0,.08,wet=1,bump=0); tube([(-.42,-.6,.33),(-.42,-.62,.0),(-.45,-.6,-.4)],[.05,.035,.05],sap)
    for x,y,r in((3.4,5,.5),(-4.2,6,.7),(1.6,8,.5),(5.2,9,.6),(-1.8,10,.6),(-6.5,9,.5)): o=skin([tube([(x,y,-4),(x+.2,y,0),(x-.1,y,3),(x+.3,y,7)],[r,r*.8,r*.7,r*.5]),tube([(x,y,2),(x+1,y,3.2),(x+2,y,3.8)],[r*.5,r*.3,.06]),tube([(x,y,2.6),(x-1.1,y,3.7),(x-1.7,y,4.8)],[r*.5,r*.3,.06])],bk,.12,2,.15,1.5)
    [ball((x,y,z),.24,pr,s=(1,1,1.25),seg=20) for x,y,z in((2.3,3.8,2.1),(-3.0,4.6,1.2),(4.6,7,2.4),(.9,6.5,2.8))]; water(-2.2,60,'#2a1c44',0,.15,.8)
    area((-2.8,-3.4,3.6),(.2,0,1),260,'#ffe4c0',1.2); area((3,2.6,3),(0,0,1.2),420,'#a87aff',1.0); area((2.5,-2.4,.2),(.8,0,1.2),40,'#ff8a9a',1); view((.15,-5.4,1.2),(.1,0,1.02),52)
F0['l14']=dict(fog=('#6e5a92',5.6,15,.62,.9),exp=1.05,black=.2,fx=lambda c,d:B.motes(c,60,'#d8b8ff',.6,4))
def l15():
    L=begin('#4a6470','#0a1a24',.9,((.12,1,.42),'#dff4ff',.16,14)); water(0,120,'#04100f',0,.05,.35,rough=.03,ring=(0,0,9,.085,5.2)); wd=M('ow','#c09058','#5c3c20',0,.4,'#f0cc94',.8,cav='#140c06',kind='wood',bump=.4,scale=4,wet=.7)
    o=group(lambda:(tube([(0,-1.75,0),(0,-.2,.0),(0,.65,0)],[.062,.07,.066],wd),plate([(-.07,0),(-.2,.35),(-.23,.95),(-.14,1.12),(.14,1.12),(.23,.95),(.2,.35),(.07,0)],wd,.035,.02,smooth=4,p=(0,0,0),rot=(-pi/2,0,0)),[torus((0,z,0),.075,.02,L['bronze'],(pi/2,0,0)) for z in(-.1,-.2)],lathe([(.075,-.14),(.085,0),(.075,.14)],L['leather'],20,(0,-.55,0),(pi/2,0,0)),tube([(-.1,-1.75,0),(.1,-1.75,0)],.05,wd))); [xf(q,(0,.62,0),(0,0,0)) for q in [o[1]]]; xf(o,(0,-.05,.045),(.012,.12,-.92),1.15)
    area((-3.5,-3,4),(0,0,0),260,'#ffd8a4',1.4); area((2,5,4),(0,0,0),140,'#8ad8ec',1.4); view((0,-5.2,4.6),(0,.28,0),50)
F0['l15']=dict(fog=('#1c3a44',7,18,.75,.6),exp=1.0,vig=.8)
def glove(L,m,p,rot,s=.5,**k): o=hand(m,cuff=None,**k); xf(o,p,rot,s); return o
def l16():
    L=begin('#3a3a34','#14181a',.6); wallp(-5,5,-3,5,2.0,M('wl','#56635c','#28332f',0,.7,'#8a9a90',.5,kind='wood',bump=.5,scale=3),.8); ct=M('coat','#5e4a3c','#2e221c',0,.8,'#a88a70',.7,cav='#0a0706',kind='cloth',bump=.7,scale=7); dk=M('coat2','#4a392e','#241a15',0,.8,'#a88a70',.8,cav='#0a0706',kind='cloth',bump=.6,scale=7); ln=M('lin','#8a3a32','#3e1614',0,.6,bump=.4,kind='cloth')
    def cw(P,a,t): f=.03*math.sin(a*9+t*2)*t+.018*math.sin(a*17); r=1+f; fr=max(0,1-abs(a+pi/2)/.25); return Vector((P.x*r,P.y*r-.04*fr,P.z))
    b=shell([(1.62,.3,.24,0),(1.5,.62,.34,0),(1.3,.78,.42,0),(.8,.74,.45,0),(.25,.66,.42,0),(-.3,.78,.5,0),(-1.0,.95,.62,0),(-1.7,1.08,.7,0)],ct,seg=140,th=.03,warp=cw,ang=80)
    for k in(-1,1):   # sleeves, lapels, collar
        skin([tube([(k*.6,0,1.4),(k*.88,.0,1.1),(k*1.02,-.05,.4),(k*1.0,-.16,-.3)],[.26,.25,.21,.19])],ct,.03,5,.03,5,k+2); lathe([(.19,-.1),(.23,-.1),(.235,.1),(.2,.1)],dk,32,(k*1.0,-.17,-.28),(.15,0,0)); plate([(k*.04,.55),(k*.44,1.18),(k*.3,1.3),(k*.4,1.38),(k*.26,1.66),(k*.12,1.62)],dk,.03,.015,p=(0,-.47,0),rot=(-.13,0,0))
    tube([(-.27,-.2,1.6),(-.24,.15,1.72),(.24,.15,1.72),(.27,-.2,1.6)],[.05,.09,.09,.05],dk); [rivet((.06,-.5-.0*z-(.07 if z<0 else 0),z),.045,L['bronze']) for z in(.42,.12,-.18,-.5)]; plate([(-.012,-1.7),(.012,-1.7),(.012,.6),(-.012,.6)],L['ink'],.01,.003,p=(-.02,-.52,0),rot=(.09,0,0))
    lathe([(0,1.55),(.17,1.55),(.16,1.78),(.12,1.84),(0,1.86)],L['wood'],32); ball((0,0,1.95),.1,L['wood']); lathe([(.05,-3),(.05,-1.5)],L['wood'],16); 
    gc=[('#6a4a30','#2e1c10'),('#2f5a6a','#142a34'),('#8a2f2a','#3c1212'),('#7a7a5a','#3a3a28'),('#3a3a40','#16161a'),('#8a6a3a','#402c14')]; PK=[(-.42,.72,-.47),(.42,.72,-.47),(-.42,-.1,-.5),(.45,-.1,-.5),(-.5,-.95,-.66),(.52,-.95,-.66)]; rn=random.Random(5)
    for i,(x,z,y) in enumerate(PK):
        w=.24 if i<2 else .29; h=.3 if i<2 else .4; plate([(-w,h*.45),(w,h*.45),(w*.95,-h*.5),(0,-h*.62),(-w*.95,-h*.5)],dk,.05,.025,smooth=0,p=(x,y-.02,z-.1),rot=(.05,0,x*.45)); plate([(-w*1.05,.05),(w*1.05,.05),(w*1.05,-.05),(-w*1.05,-.05)],ct,.055,.02,p=(x,y-.03,z+.04),rot=(.05,0,x*.45))
        g=hand(M('gl%d'%i,*gc[i],0,.35,'#d8c8b0',.6,cav='#080606',kind='leather' if i%2 else 'cloth',bump=.4,scale=6,wet=.7),curl=[(.1,.2,.15),(.5,.6,.5),(.25,.9,.7),(.05,.1,.1),(.7,.8,.6),(.3,.35,.4)][i],splay=[.35,.15,.1,.4,.1,.3][i],seed=i,fat=1.1,wrist=.3,voxel=.035); xf(g,(0,0,0),(0,0,pi if i in(1,3,5) else 0)); xf(g,(x,y+.0,z+.16),(rn.uniform(.05,.3),[-.25,.2,.12,-.3,-.15,.35][i],0),.40 if i<2 else .46)
        tube([(x+.05,y-.1,z-.3),(x+.06,y-.12,z-.5-.1*(i%3))],[.008,.018],M('wt','#bfe4e4','#8ac4c8',0,.05,wet=1,bump=0),6)
    [o.data.transform(Matrix.Translation((.0,0,0))) for o in []]; box((-3.2,1.2,.2),(1.4,1.0,.1),L['wood'],.02); [xf(lathe([(0,-.5),(.16,-.5),(.16,.5),(0,.5)],M('bolt%d'%i,c,'#141414',0,.9,kind='cloth',bump=.5),32),(-3.2,1.2+.15*(i-1),.42+.3*(i==1)),(0,pi/2,0)) for i,c in enumerate(('#4a6a6a','#8a4a3a','#7a704a'))]; tube([(2.2,1.5,2.4),(2.6,1.2,1.0)],.0,L['ink']) if 0 else None
    area((-3.2,-3.2,3.4),(0,0,.2),240,'#ffdcae',1.3); area((3,2.0,3),(0,0,.4),320,'#6ad0dc',1.0); area((2.4,-3,-.6),(0,0,0),30,'#ff9a7a',1.2); view((.0,-6.7,.75),(0,0,.20),50)
F0['l16']=dict(fog=('#3a5850',7,12,.5),exp=1.5)
def house(x,y,z,w,d,h,m,rh=1.2):
    """gabled block, ridge running along y"""
    a,b=w/2,d/2; return obj([(x-a,y-b,z),(x+a,y-b,z),(x+a,y-b,z+h),(x,y-b,z+h+rh),(x-a,y-b,z+h),(x-a,y+b,z),(x+a,y+b,z),(x+a,y+b,z+h),(x,y+b,z+h+rh),(x-a,y+b,z+h)],[(0,1,2,3,4),(5,9,8,7,6),(0,5,6,1),(1,6,7,2),(2,7,8,3),(3,8,9,4),(4,9,5,0)],m,10)
def lampost(L,p,h,lit=1.,s=1.,ir=None,col='#ffc060'):
    x,y,z=p; ir=ir or L['iron']; lathe([(.2,0),(.22,.1),(.12,.2),(.1,.5),(.13,.55),(.07,.62),(.055,h-.1),(.1,h-.04),(.1,h)],ir,20,p,s=(s,s,1)); c=(x,y,z+h); q=[(-.2,0),(.2,0)]
    lathe([(.12,0),(.14,.03),(.24,.42),(.25,.45)],glass('#ffe8b0'),4,c,(0,0,pi/4),ang=10) if s>.5 else None; [tube([(c[0]+a*.1,c[1]+b*.1,c[2]),(c[0]+a*.175,c[1]+b*.175,c[2]+.45)],.014,ir,6) for a in(-1,1) for b in(-1,1)]; lathe([(.29,.44),(.27,.47),(.1,.62),(.05,.7),(0,.76)],ir,4,c,(0,0,pi/4),ang=10)
    if lit: ball((c[0],c[1],c[2]+.2),.075,lum(col,3,'#fff4d0'),s=(.8,.8,1.5),seg=14); light((c[0],c[1],c[2]+.2),34*lit,col,.08)
def l17():
    L=begin('#22485a','#081c2c',.7); st=L['wetst']; f=lambda y:-.0-.21*max(0,y-1.0)
    B_=[]; rn=random.Random(2); y=-4
    while y<34:
        h=rn.uniform(.4,.55)*(1+max(0,y)*.03); x=-2.6
        while x<2.6: w=rn.uniform(.45,.75)*(1+max(0,y)*.03); B_.append(((x+w/2,y+h/2,f(y)-.2+rn.uniform(-.02,.02)),(w-.04,h-.04,.4))); x+=w
        y+=h
    boxes(B_,st,.05,2,1,.01); [boxes([((k*2.75,yy,f(yy)-.05),(.35,1.4,.45)) for yy in np.arange(-4,34,1.45)],st,.05) for k in(-1,1)]
    hsm=M('hs','#4a5c62','#26343a',0,.8,'#7a9098',.4,bump=.25,scale=3)
    for k in(-1,1):
        for i in range(9): h=rn.uniform(3.2,5.2); y=1+i*3.3; house(k*4.35,y,f(y)-3,2.4,3.1,h+2.4,hsm,1.3); [box((k*3.08,y+dy,f(y)+1.6),(.05,.5,.8),M('wd','#0c1a20','#060e12',0,.1),.01) for dy in(-.7,.7)]
    for i in range(9): y=1.2+i*3.1; lampost(L,(-1.95+.17*(y-1.2),y,f(y)),2.35,1. if i<5 else 1.8,1)
    water(-.75,60,'#1c7a80',.95,.05,.8,rough=.03,c=(0,34.0)); [setattr(n.inputs[0],'default_value',1.13) for m in bpy.data.materials if m.name.startswith('water') for n in m.node_tree.nodes if n.type=='FRESNEL']
    o=group(lambda:(tube([(0,0,0),(0,0,2.75)],[.04,.034],L['wood']),lathe([(.035,2.7),(.055,2.72),(.05,2.95),(.02,3.05),(0,3.06)],L['gold'],20),tube([(0,0,2.9),(.13,0,2.95),(.17,0,3.08)],[.022,.02,.012],L['gold']))); xf(o,(-1.25,.75,.02),(-.12,-.235,0)); 
    area((3,-4,5),(-1,1,1),130,'#8ad0dc',1.4); area((-.5,-4.5,2.5),(-1.5,1,1.2),45,'#ffd8a0',1.2); view((1.05,-4.9,4.4),(-.75,3.6,.55),40)
F0['l17']=dict(fog=('#1c6a74',9,34,.40,.5),exp=2.3,bloom=.7,thr=.8)
def l18():
    L=begin('#7a8a88','#3a5058',.9); ru=M('bol','#8a5a40','#33241e',.7,.55,'#d8b090',1,grime='#a84a1c',gamt=.8,bump=.7,scale=5); flags(-6,6,-3,1.6,-1.6,L['wetst'],1.2,3); lathe([(0,-1.6),(.95,-1.6),(1.0,-1.45),(.72,-1.3),(.66,-.4),(.78,-.2),(.98,-.08),(1.0,.08),(.86,.2),(.4,.27),(0,.28)],ru,72); [rivet((math.cos(a)*.86,math.sin(a)*.86,-1.42),.07,ru,(0,0,1)) for a in np.linspace(0,2*pi,8,endpoint=False)]
    [torus((0,0,z),.74,.09,L['rope'],(.05*(-1)**i,.04,0)) for i,z in enumerate((-.72,-.9,-1.06))]; twist([(.6,-.4,-.9),(1.6,-.9,-1.45),(2.8,-.4,-1.5),(4.5,.4,-1.5)],.09,L['rope'],24)
    lt=M('wg','#b8854e','#5e3a1c',0,.5,'#ecc490',.9,cav='#1c0e06',kind='leather',bump=.55,scale=5,wet=.25)
    g=hand(lt,each=[(.5,.95,.8),(.55,.95,.85),(.6,1.0,.8),(.6,1.0,.85)],thumb=((-.7,-.5,.35),(-.25,-.85,.35),(.25,-.75,.3)),splay=.12,seed=2,fat=1.22,wrist=.25,voxel=.018,disp=.018,jit=.05); cf=shell([(-.3,.27,.2,0),(-.5,.33,.25,0),(-.8,.42,.33,0),(-.98,.46,.36,0)],lt,seg=80,th=.03,warp=lambda P,a,t:P*(1) + Vector((.02*math.sin(a*7),.02*math.cos(a*6),.03*math.sin(a*3)*t)),ang=80); [torus((0,0,z),r,.014,L['rope'],s=(1,.76,1)) for z,r in((-.86,.445),(-.55,.36))]; xf([g,cf],(0,0,0),(0,0,0)); xf([g,cf]+[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==L['rope'] and max(abs(v.co.x) for v in o.data.vertices)<.47],(.38,.0,.52),(-1.22,0,-.85),1.12)
    planks(-6,6,1.6,2.0,-1.45,L['drift'],.4,.35,'x'); water(-2.3,120,'#2a4a4c',0,.12,.8,c=(0,30)); [tube([(x,9,-4),(x+.3,9,4.5)],[.16,.06],L['drift']) for x in(-3.6,4.6)]; [tube([(x-1.1,9,2.6),(x+1.4,9,2.7)],.05,L['drift']) for x in(-3.5,4.7)]
    area((-3.4,-3,3.8),(0,0,.4),260,'#ffe0b4',1.2); area((3.2,2.6,2.6),(0,0,.4),260,'#7ad8e4',1); view((.1,-5.4,2.0),(.10,0,.50),50)
F0['l18']=dict(fog=('#8aa09a',5.5,14,.85,.6),exp=.95,dof=(4.9,.7),black=.25,vig=.5)
def l19():
    L=begin('#d8b48a','#6a6a70',1.0,((-.5,1,.22),'#ffe8b8',.35,2.5)); bn=M('bn','#e0cca4','#94785a',0,.6,'#fff4dc',.7,cav='#3a2616',bump=.7,scale=1.6); sheet(lambda x,y:-.2+.18*nz(x*.5,y*.5)+.02*math.sin(y*9+nz(x,y)*4),110,90,-14,14,-6,26,M('fl','#b89468','#6e5238',0,.8,None,0,cav='#2c1c10',bump=.5,scale=3))
    # spine running away, ribs arching
    for i in range(13): y=-.5+i*1.45; z=.32+.1*math.sin(i*.5); o=skin([ball((0,y,z),.42,s=(1,1.35,.85)),tube([(0,y,z+.2),(0,y+.12,z+.95)],[.2,.09]),tube([(-.75,y,z+.08),(0,y,z),(.75,y,z+.08)],[.1,.2,.1])],bn,.05,3,.05,3,i)
    for i in range(10):
        y=-.4+i*1.9; s=1+.25*math.sin(i/9*pi); 
        for k in(-1,1):
            if (i,k) in((1,1),): tube([(k*.4,y,.35),(k*2.0*s,y+.1,.35),(k*2.9*s,y+.1,1.0)],[.2,.22,.17],bn,14); continue
            tube([(k*.4,y,.35),(k*2.0*s,y+.1,.3),(k*3.5*s,y+.1,1.6*s),(k*3.6*s,y,3.4*s),(k*2.4*s,y-.2,4.9*s),(k*1.0*s,y-.3,5.5*s)],[.2,.24,.23,.2,.15,.03],bn,14)
    fr=M('fr','#c8dce0','#7a98a4',.7,.3,'#ffffff',1,bump=.7,scale=10,cav='#2a4450'); 
    h=group(lambda:(tube([(0,0,-.5),(0,0,1.6)],.05,fr),tube([(0,0,1.55),(0,0,4.0)],[.085,.075],M('hw','#8a7a64','#4a3c2c',0,.6,'#e8f4f4',1,kind='wood',bump=.6)),[wrap([(0,0,z),(0,0,z+.35)],.085,L['rope'],5,.028) for z in(1.6,2.3)],[plate([(0,0),(k*.28,-.0),(k*.1,.45),(0,.6)],fr,.05,.03,p=(0,0,-.2)) for k in(-1,1)],torus((0,-.0,1.5),.12,.03,fr,(pi/2,0,0)))); xf(h,(.05,.55,.75),(-.1,.14,0),1.12)
    q=(.24,.35,2.45); twist([q,(.5,.1,2.1),(.62,-.1,1.5),(.5,-.2,.9),(.6,-.25,.55)],.05,L['rope'],8); [tube([(.6,-.25,.57),(.6+.1*math.cos(a),-.25+.1*math.sin(a),.38)],[.018,.006],L['rope'],5) for a in range(6)]; 
    [crystal_((math.sin(z*7)*.07+.05+.15*z*.14,.5-.1*z,.75+z),.04+.02*(i%2)) for i,z in enumerate(np.linspace(.4,1.7,9))] if 0 else salt((.18,.42,1.5),.16,16,L['salt'],.035,2)
    area((-6,-3,6),(0,1,1.5),700,'#ffe4b4',2); area((5,8,5),(0,1,2),900,'#8ad0e0',2); view((1.5,-5.9,1.3),(-.05,2.0,2.15),33)
F0['l19']=dict(fog=('#dcbc90',8,26,.75,.5),exp=.85,clouds=('#f4dcb0',.55),black=.2,vig=.5)
def l20():
    L=begin('#3a6a7a','#143444',.8); st=M('alt','#a8b8b4','#5a7274',0,.6,'#d8e8e0',.8,cav='#12262a',bump=.6,scale=3); flags(-4,4,-3,3,0,st,2.4,2); sv=L['silver']; bn=L['bone']
    lathe([(0,.02),(.95,.02),(1.0,.05),(1.1,.16),(1.5,.24),(1.56,.27),(1.55,.3),(1.46,.29),(1.08,.21),(.96,.1),(0,.08)],sv,120); [torus((0,0,.285),1.5,.025,sv),torus((0,0,.1),.93,.014,sv),torus((0,0,.1),.55,.01,sv)]; [ball((math.cos(a)*1.3,math.sin(a)*1.3,.25),.035,sv,seg=10) for a in np.linspace(0,2*pi,28,endpoint=False)]
    b=lathe([(0,.0),(.3,.0),(.42,.03),(.46,.09),(.42,.14),(.32,.12),(.28,.07),(0,.06)],bn,64); [cut(b,xf(lathe([(0,-.5),(.055,-.5),(.055,.5),(0,.5)],None,20),(x,y,0))) for x in(-.1,.1) for y in(-.1,.1)]; xf(b,(.12,-.1,.11),(.05,-.04,.5)); 
    twist([(.02,-.17,.2),(.12,-.1,.24),(.22,-.03,.2)],.02,M('thr','#1c2a3a','#0c141c',0,.8),3); tube([(.22,-.02,.2),(.5,.2,.17),(.62,.05,.14),(.8,.25,.16)],.012,M('thr2','#1c2a3a','#0c141c',0,.8),6)
    water(1.0,14,'#5ab8bc',.96,.12,1.6,rough=.02); 
    [lathe([(0,0),(.4,0),(.44,.08),(.2,.16),(.12,.4),(.16,.5),(.1,.6),(.11,1.2)],L['gold'],40,(x,2.2,0)) for x in(-2.6,2.7)]; [lathe([(.13,1.2),(.12,2.0),(0,2.0)],M('cw','#efe2c4','#b89c68',0,.45,sss=.3),24,(x,2.2,0)) for x in(-2.6,2.7)]
    m=bpy.data.materials.new('caus'); area((-3.4,-1.0,5.5),(0,0,.1),420,'#ffeccb',.5); area((3.4,3,4),(0,0,.1),300,'#6ae0f0',1.0); view((.0,-3.4,4.7),(.02,.1,.2),50)
def caust(c,d,k=.35,col='#dffcf4',s=7,y0=0):
    a=B.fbm(B.X*s*1.33,B.Y*s*1.5,.3,3,5); b=B.fbm(B.X*s*1.33+4,B.Y*s*1.5,2.1,3,9); m=np.exp(-np.abs(a+.25*b)*16)+.7*np.exp(-np.abs(b-.2*a)*18); return c*(1+(m*k*2.2)[...,None])+(B.blur(m.astype(np.float32),1)*k*.10*(B.Y>y0))[...,None]*B.lin(col)
F0['l20']=dict(fog=('#2a7480',4.8,9,.35),exp=1.1,fx=lambda c,d:B.motes(caust(c,d,.42),50,'#e8fffa',.6,2))
def l21():
    L=begin('#2c4a50','#0c1e26',.6); flags(-6,6,-5,6,0,L['wetst'],1.3,3); 
    # the mirror is a window on a small, dry room
    a_,b_=.98,1.28; ov=[(math.cos(a)*a_,math.sin(a)*b_) for a in np.linspace(0,2*pi,56,endpoint=False)]; ov2=[(x*1.17,z*1.14) for x,z in ov]; o=group(lambda:(plate(ov2,L['silver'],.09,.06,holes=[ov]),[ball((math.cos(a)*a_*1.09,-.09,math.sin(a)*b_*1.07),.05,L['silver'],seg=14) for a in np.linspace(0,2*pi,30,endpoint=False)],tube([(0,0,-b_*1.12),(0,0,-1.75),(0,0,-2.3),(0,0,-2.75)],[.1,.075,.12,.09],L['silver']),ball((0,0,-2.85),.14,L['silver'],seg=20),torus((0,0,-1.62),.12,.035,L['silver']),[tube([(0,-.03,b_*1.12),(k*.25,-.05,b_*1.3),(k*.45,-.05,b_*1.18),(k*.35,-.05,b_*1.06)],[.07,.055,.04,.02],L['silver']) for k in(-1,1)],ball((0,-.03,b_*1.24),.1,L['pearl'],seg=20)))
    # diorama behind the glass, facing up at the viewer
    wl=M('rw','#6a7a62','#3a4a3e',0,.8,bump=.3); D=group(lambda:(box((0,2.6,0),(5,.1,5),wl,0),box((0,1.55,-1.05),(5,2.2,.1),L['wood'],0),box((.1,2.5,.15),(1.1,.12,2.4),lum('#ffcf88',1.7,'#ffe8b8'),0),[box((x,2.42,.15),(.16,.2,2.6),L['drift'],.02) for x in(-.55,.75)],box((.1,2.42,1.42),(1.46,.2,.16),L['drift'],.02),
        lathe([(0,-1.0),(.22,-1.0),(.24,-.95),(.2,-.45),(.24,-.4),(.21,-.4),(.17,-.9)],L['bronze'],32,(-.5,1.55,0)),lathe([(0,-1.0),(.36,-1.0),(.4,-.99),(0,-.985)],M('pu','#2a4a4c','#122426',0,.03,None,0,bump=0),40,(-.42,1.45,.01),s=(1.3,.8,1)),
        [tube([(-.5+x,1.55+y,-.9),(-.5+x*1.8,1.55+y,.2),(-.5+x*2+.05*(1 if x>0 else -1),1.55+y,.42),(-.5+x*2+.13*(1 if x>0 else -1),1.55+y,.34)],[.05,.03,.022,.016],L['ink'] if x>0 else L['wood']) for x,y in((.07,0),(-.08,.05))],lathe([(.045,-.7),(.1,-.35),(.075,-.1),(.03,.0)],L['ink'],8,(-.36,1.55,.1),(0,.09,0)),[ball((-.33+.05*i,1.4,-.5-.13*i),.022,M('dr','#dff6f4','#a8d8d8',0,.05,wet=1,bump=0),s=(.8,.8,1.5),seg=10) for i in range(3)]))
    ld=[light((.1,1.2,.8),18,'#ffd090',.2),light((-.9,.9,.6),8,'#a8d8d0',.2)]; sh=box((0,1.55,2.3),(5,2.2,.1),wl,0); D+=[box((k*2.3,1.55,0),(.1,2.2,5),wl,0) for k in(-1,1)]
    H=o+D+[sh]; SH=Matrix.Identity(4); SH[2][1]=.72; [q.data.transform(SH) for q in D+[sh]]; [setattr(q,'location',SH@q.location) for q in ld]; T=Matrix.Translation((.05,.35,.16))@Matrix.Rotation(.36,4,'Z')@Matrix.Rotation(-pi/2+.05,4,'X'); [q.data.transform(T) for q in H]; [setattr(q,'location',T@q.location) for q in ld]
    # hole in the floor under the mirror
    fl=[q for q in bpy.data.objects if q.type=='MESH' and q.data.materials and q.data.materials[0]==L['wetst']]; c=plate([(x*1.05,z*1.05) for x,z in ov],None,3,.01); c.data.transform(T); [cut(q,c.copy() if 0 else c) for q in fl]
    rn=random.Random(3); wt=M('wdr','#bfe0e0','#7ab0b4',0,.04,wet=1,bump=0); [ball((x_,y_,.012),rn.uniform(.02,.07),wt,s=(1,1,.3),seg=12) for x_,y_ in [(rn.uniform(-2.8,2.8),rn.uniform(-2.2,2.6)) for _ in range(60)] if ((x_-.05)/1.4)**2+((y_-.35)/1.7)**2>1]; sheet(lambda x,y:.014-.05*(nz(x*.9+3,y*.9)<.1 or ((x-.05)/1.35)**2+((y-.35)/1.6)**2<1),110,100,-4,4,-3.4,4.4,M('pud','#0e2226','#081618',0,.03,None,0,bump=0),60); pu=bpy.data.objects[-1] if 0 else [q for q in bpy.data.objects if q.type=='MESH' and q.data.materials and q.data.materials[0].name.startswith('pud')][0]; bm=bmesh.new(); bm.from_mesh(pu.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if ((f.calc_center_median().x-.05)/1.3)**2+((f.calc_center_median().y-.35)/1.55)**2<1],context='FACES'); bm.to_mesh(pu.data); bm.free()
    area((-3.2,1.4,3.8),(0,0,0),200,'#d0ecec',1.0); area((3,2.6,2.2),(0,0,0),160,'#6ad0dc',1); area((0,-4,2.5),(0,0,0),40,'#ffcf98',1.4); view((.0,-3.0,4.5),(.0,.08,.05),48)
F0['l21']=dict(exp=1.1,fog=('#143036',5.5,10,.5))
def netting(P,m,r): return [tube(p,r,m,6) for p in P]
def l22():
    L=begin('#4a6a78','#142838',.8,((.25,1,.30),'#f4f0d8',.13,7)); rp=M('nr','#6a5a40','#34291a',0,.85,'#b8a478',.5,bump=.6,scale=14); red=M('tw','#d8382c','#7a1614',0,.7,'#ff9a88',.5,bump=.6,scale=16); s=.52; rn=random.Random(4)
    def J(i,j): x=(i+(j%2)*.5)*s; z=j*s*.5; return Vector((x+.05*nz(i*.7,j*.7),.35*math.sin(x*.55+z*.3)+.08*nz(i*.9,j*.9,3)-.0,z-.10*math.cos(x*.6)))
    def hole(p): d=math.hypot((p.x-.95)/1.95,(p.z-1.75)/1.55)+.16*nz(p.x*1.3,p.z*1.3); return d<1
    for j in range(-6,18):
        for i in range(-10,12):
            a=J(i,j)
            for b in (J(i+(j%2),j+1),J(i+(j%2)-1,j+1)):
                ha,hb=hole(a),hole(b)
                if ha and hb: continue
                if ha or hb: 
                    c,d=(b,a) if ha else (a,b); e=c.lerp(d,rn.uniform(.3,.6)); e.z-=.12; tube([c,c.lerp(e,.5)+Vector((0,0,.02)),e],[.022,.02,.012],rp,6)
                else: tube([a,a.lerp(b,.5)+Vector((0,0,-.03)),b],.022,rp,6)
            if not hole(a): ball(a,.045,rp,seg=8)
    [ball((x,.35*math.sin(x*.55+1.3)-.02,4.55),.14,L['cork'],s=(1.3,1,1),seg=16) for x in np.arange(-5,5.5,.95)]; tube([(x,.35*math.sin(x*.55+1.3),4.55) for x in np.arange(-6,6.1,.8)],.04,L['rope'])
    # needle hanging from the torn edge
    nd=[(-.15,-1.1),(-.16,.55),(-.1,.85),(0,1.1),(.1,.85),(.16,.55),(.15,-1.1),(.06,-1.16),(.05,-.92),(-.05,-.92),(-.06,-1.16)]; ho=[(-.095,-.35),(-.1,.5),(-.03,.72),(-.03,.1),(.03,.1),(.03,.72),(.1,.5),(.095,-.35)]; o=group(lambda:(plate(nd,L['bone'],.05,.025,holes=[ho]),[tube([(x,-.07,-.95),(x*.9,-.07,.12)],.018,red,6) for x in np.linspace(-.1,.1,7)],[tube([(x,-.065,-.95),(x*.9,-.075,.15)],.018,red,6) for x in np.linspace(-.08,.08,6)],wrap([(0,0,-.75),(0,0,-.45)],.16,red,7,.018))); xf(o,(-.42,-.35,1.35),(.05,.32,0),1.05)
    tube([(-.12,-.42,.3+1.0),(-.55,-.35,2.1),(-.75,-.1,2.75),(-.62,.1,3.12)],.018,red,8) if 0 else tube([(-.08,-.42,1.95),(-.28,-.3,2.5),(-.62,-.1,2.85),(-.72,.12,3.05)],.02,red,8); tube([(-.7,-.4,.35),(-.85,-.35,-.1),(-.55,-.4,-.5),(-.8,-.4,-.95),(-.5,-.4,-1.3)],.018,red,8); torus((-.72,.12,3.05),.06,.02,red,(pi/2,0,0),seg=20)
    # the street beyond, through the hole
    dk=M('hs','#22343c','#101c22',0,.8,bump=.1,scale=3)
    for k,X0 in((-1,-3.4),(1,5.2)):
        for i in range(6): h=rn.uniform(2.6,4.4); y=6+i*3.2; house(X0,y,-2,2.6,3,h+1,dk,1.3); [box((X0-k*1.31,y+u,h*.3),(.03,.45,.6),lum('#ffb850',2.2,'#ffe0a0') if rn.random()<.35 else dk,0) for u in(-.7,.7)]
    water(-1.5,60,'#142c34',0,.12,1.0,c=(0,25)); area((-3,-4,3.6),(-.3,0,1.4),170,'#ffd8a4',1.2); area((3,3.2,4),(0,0,1.5),260,'#7ad8e8',1.0); view((.25,-5.4,1.5),(.3,0,1.55),46)
F0['l22']=dict(fog=('#3a6470',6.5,24,.8,.7),exp=1.05,fx=lambda c,d:B.glowat(c,.0,.0,.1,'#000000',0))
def l23():
    L=begin('#d88a6a','#3a4a68',1.0,((.7,1,.10),'#ffc890',.45,3)); wd=L['drift']; sheet(lambda x,y:-1.35+.1*nz(x,y)-3.5*sm_(-.1,.9,x*.55+y*.75-.55),90,70,-7,5,-4,4,M('gr','#5a5a3c','#2c3024',0,.9,'#a8a070',.5,bump=1,scale=6))
    P=[(-3.4,.5),(-2.1,.35),(-.95,.25)]; [tube([(x,y,-1.6),(x+.03,y,.55)],[.1,.085],wd,12) for x,y in P]; [tube([(-5,.65,z),(-3.4,.5,z+.02),(-2.1,.35,z-.03),(-.95,.25,z),(-.6,.2,z-.02)],.05,wd,10) for z in(-.35,.25)]; tube([(-.95,.2,.5),(-.8,-.05,.62),(-.93,.12,.44)],.012,L['iron'],6)
    # veil: a sheet blown over a face that is not there
    def face(u,v): # u,v in face units, returns bulge toward viewer
        g=lambda x,y,a,b:math.exp(-((u-x)/a)**2-((v-y)/b)**2); return 1.0*math.exp(-((u/.95)**2+(v/1.2)**2)**1.6)+.42*g(0,-.02,.14,.3)+.16*g(0,-.17,.2,.1)-.34*g(-.36,.18,.2,.13)-.34*g(.36,.18,.2,.13)+.15*g(-.36,.4,.26,.09)+.15*g(.36,.4,.26,.09)+.12*g(-.42,-.15,.2,.2)+.12*g(.42,-.15,.2,.2)+.16*g(0,-.46,.24,.05)+.15*g(0,-.62,.2,.06)-.14*g(0,-.54,.26,.03)+.14*g(0,-.88,.22,.14)
    nx,ny=190,150; V=[]; 
    for j in range(ny+1):
        for i in range(nx+1):
            s,t=i/nx,j/ny*2-1; w=.15+1.55*min(1,s*1.5)**.8*(1-.25*max(0,s-.7)); x=-.93+s*4.3; z=.5+.75*s+t*w*(1+.0*s)+.12*math.sin(s*7+t*2)*(1-min(1,s*2)*.4); u,v=(x-1.15)/.98,(z-1.22)/.98; b=face(u,v); calm=min(1,b*1.6); y=.12-b*.85+(1-calm)*(.13*math.sin(t*7+s*9)+.1*math.sin(s*16-t*4))*min(1,s*3); x+=.12*math.sin(t*9)*max(0,s-.75)*3*(1-calm); V.append((x,y,z))
    n=nx+1; lm=bpy.data.materials.new('lace'); lm.use_nodes=True; N=lm.node_tree.nodes; K=lm.node_tree.links; p=N.get('Principled BSDF'); p.inputs['Base Color'].default_value=rgb('#3a3444'); p.inputs['Roughness'].default_value=.55; p.inputs['Sheen Weight'].default_value=.6; o_=[q for q in N if q.type=='OUTPUT_MATERIAL'][0]; tr=N.new('ShaderNodeBsdfTransparent'); mx=N.new('ShaderNodeMixShader'); uv=N.new('ShaderNodeAttribute'); uv.attribute_name='st'; vo=N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=62; vo.inputs['Randomness'].default_value=.0; K.new(uv.outputs['Vector'],vo.inputs['Vector']); v2=N.new('ShaderNodeTexVoronoi'); v2.inputs['Scale'].default_value=4.5; K.new(uv.outputs['Vector'],v2.inputs['Vector']); r1=N.new('ShaderNodeMapRange'); K.new(vo.outputs['Distance'],r1.inputs[0]); r1.inputs[1].default_value=.30; r1.inputs[2].default_value=.42; r1.inputs[3].default_value=.62; r2=N.new('ShaderNodeMapRange'); K.new(v2.outputs['Distance'],r2.inputs[0]); r2.inputs[1].default_value=.30; r2.inputs[2].default_value=.24; ma=N.new('ShaderNodeMath'); ma.operation='MAXIMUM'; K.new(r1.outputs[0],ma.inputs[0]); m3=N.new('ShaderNodeMath'); m3.operation='MULTIPLY'; K.new(r2.outputs[0],m3.inputs[0]); m3.inputs[1].default_value=.93; K.new(m3.outputs[0],ma.inputs[1]); K.new(ma.outputs[0],mx.inputs[0]); K.new(tr.outputs[0],mx.inputs[1]); K.new(p.outputs[0],mx.inputs[2]); K.new(mx.outputs[0],o_.inputs[0])
    me=bpy.data.meshes.new('veil'); me.from_pydata(V,[],[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(ny) for i in range(nx)]); vo_=bpy.data.objects.new('veil',me); bpy.context.collection.objects.link(vo_); _add(vo_,lm); at=me.attributes.new('st','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',[c for j in range(ny+1) for i in range(nx+1) for c in(i/nx*1.6,j/ny,0)])
    hem=lambda j:[Vector(V[j*n+i]) for i in range(0,n,4)]; bl=M('hem','#1c1a24','#0c0a12',0,.6,'#6a5a70',.5); tube(hem(0),.022,bl,6); tube(hem(ny),.022,bl,6); tube([Vector(V[j*n+nx]) for j in range(0,ny+1,5)],.022,bl,6)
    [tube([(x,y,-1.3),(x+.15,y,-1.0),(x+.45,y-.05,-.8)],[.02,.014,.003],M('gs','#8a8a54','#4a5034',0,.8),5) for x,y in [(random.Random(i).uniform(-4,.6),random.Random(i+99).uniform(-1.8,.4)) for i in range(150)]]
    water(-6,300,'#4a4a60',0,.2,.5,rough=.12); area((3.4,2.6,3.0),(1,0,1.2),420,'#ffb080',1.2); area((-3.4,-2.2,3.6),(1.1,-.6,1.2),420,'#ffe0c0',.7); area((1.5,-3,-1.2),(1,0,1),40,'#8ab0ff',1.5); view((.35,-6.2,.85),(.62,0,.80),38)
def sm_(a,b,x): t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
F0['l23']=dict(fog=('#d89078',12,120,.6,.5),exp=.95,clouds=('#f4a880',.6),black=.2,vig=.5)
def l24():
    L=begin('#4a5a5c','#16242a',.8); st=L['wetst']; box((0,.6,-.4),(8,3.2,.8),st,.09); box((0,3.6,.2),(8,3,1.6),st,.09); box((0,-2.6,-1.0),(8,3.2,.8),st,.09); o=[q for q in bpy.data.objects if q.type=='MESH']
    br=M('brs','#c89a50','#5c3e1c',1,.32,'#ffe4a8',1,cav='#140c06',grime='#2f8f7c',gamt=.55,bump=.25,scale=6)
    h=group(lambda:([plate([(0,-.26),(.13,-.2),(.2,0),(.13,.2),(0,.26),(-.13,.2),(-.2,0),(-.13,-.2)],br,.045,.03,smooth=2,p=(k*.95,0,0),rot=(0,0,0)) for k in(-1,1)],[rivet((k*.95,-.05,z),.035,L['iron']) for k in(-1,1) for z in(-.17,.17)],[ball((k*.95,-.1,0),.1,br,seg=20) for k in(-1,1)],tube([(-.95,-.1,0),(-.98,-.36,-.06),(-.72,-.56,-.12),(0,-.62,-.14),(.72,-.56,-.12),(.98,-.36,-.06),(.95,-.1,0)],[.06,.065,.075,.095,.075,.065,.06],br,16),[torus((x,-.6+abs(x)*.05,-.135),.095,.024,br,(0,pi/2,0)) for x in(-.42,-.32,.32,.42)])); xf(h,(-.05,.05,.0),(-pi/2+.05,0,.22),1.25); xf(h,(0,0,.1))
    fp=M('fp','#0c1a1c','#060e10',0,.05,None,0,bump=0,wet=1)
    def pr(x,y,a,s=1): 
        o=group(lambda:[xf(lathe([(r-.011,0),(r-.009,.006),(r+.009,.006),(r+.011,0)],fp,40),(0,0,0),(0,0,0),(1,1.35,1)) for r in(.03,.065,.10,.135)]); xf(o,(x,y,.004),(0,0,a),s)
    for i,(x,y,a) in enumerate(((-1.05,-.45,.5),(-.72,-.68,.3),(-.38,-.8,.15),(.02,-.82,0),(1.5,-.5,-.7))): pr(x,y,a,.62); xf(lathe([(0,0),(.16,0),(.16,.003),(0,.004)],M('dmp','#24383c','#182a2e',0,.15,None,0,bump=0),32,s=(1,1.4,1)),(x,y,.001),(0,0,a),.7)
    sheet(lambda x,y:.012-.05*(nz(x*1.1+7,y*1.4)<.18),70,50,-4,4,-.9,2.1,M('pud','#0e2226','#081618',0,.03,None,0,bump=0),60); [plate([(math.cos(a)*r*(1+.2*math.sin(a*5+i)),math.sin(a)*r*.6) for a in np.linspace(0,2*pi,12,endpoint=False)],M('lv%d'%i,'#7a4a2a','#3a2014',0,.7),.008,.004,p=p,rot=(-pi/2,0,i)) for i,(p,r) in enumerate((((2.0,.3,.02),.14),((-2.1,.9,.02),.16),((1.5,1.3,.02),.1)))]
    [lathe([(0,0),(.07,0),(.06,.5),(0,.5)],M('cw','#efe2c4','#b89c68',0,.45,sss=.3),20,(x,2.6,1.0)) for x in(-2.4,)]; ball((-2.4,2.6,1.62),.06,lum('#ffb050',3,'#fff0c0'),s=(.8,.8,1.7),seg=14); light((-2.4,2.3,1.7),70,'#ffb060',.1)
    area((-3,-1.4,2.4),(0,0,0),170,'#ffdca8',.8); area((2.8,2.8,2.6),(0,0,0),230,'#7ad0dc',1.1); view((.05,-3.7,2.6),(.0,.02,.06),50)
F0['l24']=dict(fog=('#1c3438',5.2,9,.45),dof=(4.5,1.3),exp=1.15)
F0['l22'].pop('fx')
ALL={k:v for k,v in list(globals().items()) if k[0]=='l' and k[1:].isdigit()}
