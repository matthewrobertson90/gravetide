from h import *
def red_(m,k=.3):
    m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=k; m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.2; return m
def pawn(m,h=1,r=1):
    return lathe([(0,0),(.34*r,0),(.36*r,.06),(.3*r,.12),(.2*r,.2),(.13*r,.42),(.12*r,.58),(.2*r,.62),(.2*r,.66),(.1*r,.7),(.21*r,.78),(.255*r,.92),(.2*r,1.07),(.08*r,1.15),(0,1.16)],m,28)
def u34(): # A Held Breath: a rib cage closed round one bubble
    L=start(); sv=M('sv','#e4ecec','#93a6ac',1,.24,'#ffffff',1,bump=.12,scale=4,cav='#0c1a24'); B=shade('br',[(0,'#e8fdff'),(.22,'#8fe2ff'),(.5,'#2f9cf0'),(.8,'#0f4cc0'),(1.02,'#0a2466')],'radial',2.4,2,.7,.05,1,(-.12,-.3,.22),(.72,.72,.86),.22)
    ball((0,0,.06),.58,B,s=(1,.92,1.18),seg=72)
    # the breath itself, curled up asleep
    tube([(.18,-.5,-.28),(-.12,-.56,-.3),(-.27,-.55,-.02),(-.08,-.56,.24),(.2,-.54,.16),(.17,-.56,-.06),(-.0,-.57,-.02)],[.006,.045,.06,.06,.05,.035,.008],lum('#dffaff',2.4))
    ball((-.24,-.44,.42),.075,lum('#ffffff',2),s=(1.3,.5,.8),seg=16)
    tube([(0,.6,1.05),(0,.66,.4),(0,.66,-.3),(0,.55,-.85)],[.08,.1,.1,.07],sv)
    for i in range(5):
        z=.66-.31*i; w=[.56,.74,.82,.78,.62][i]
        for s in(-1,1): e=[.10,.12,.14,.3,.42][i]; tube([(0,.62,z+.14),(s*w*.75,.5,z+.17),(s*w*1.06,.02,z+.04),(s*w*.86,-.5,z-.1),(s*e,-.68+.05*(i>2),z-.15)],[.05,.062,.07,.062,.05 if i<3 else .012],sv)
    tube([(0,-.7,.62),(0,-.73,.2),(0,-.72,-.18),(0,-.64,-.42)],[.09,.075,.085,.02],sv)
    for s in(-1,1): tube([(0,-.68,.68),(s*.28,-.6,.86),(s*.56,-.2,.92)],[.075,.055,.05],sv)
    lathe([(.1,-.05),(.17,-.02),(.17,.05),(.11,.09)],L['gold'],32,(0,0,1.0)); torus((0,0,1.2),.13,.04,L['gold'],(pi/2,0,0)); tube([(0,.6,1.0),(0,.2,1.12),(0,0,1.02)],[.07,.07,.08],sv)
    light((0,-.95,.15),2.5,'#6fc8ff',.1); return (.1,.05,.4)
def u56(): # Crowd of One
    L=start(); ru=red_(gemmat('#ff7a60','#f0182c','#6a0614',g=2.6)); dk=[gemmat('#a84a52','#4a1020','#12030a',g=.4,cell=4),gemmat('#8a4a5a','#381024','#0e0308',g=.4,cell=4)]
    p=pawn(ru,1,1); paint(p,3,.3); xf(p,(0,0,-.55),(0,0,0),(1.35,1.35,1.75)); G=lum('#ff5a48',2.8,'#ffe0c0')
    # everybody else leans in; every one of them has the same face
    for k,(n,r,s0,lz) in enumerate(((7,.72,.82,-.6),(11,1.16,.66,-.62))):
        for i in range(n):
            a=2*pi*(i+.5*(k==1)+.25)/n; c,s=math.cos(a),math.sin(a); q=pawn(dk[(i+k)%2]); paint(q,i,.35); sc=s0*(1+.1*math.sin(i*2.3))*(1.12 if s>0.2 else .9 if s<-.5 else 1); xf(q,(0,0,0),(0,0,0),sc); ax=Vector((c,s*.8,0)); lean=.24+.1*k
            o=ball((0,0,.92*sc),.1*sc,G,s=(1,1,.55),seg=12); t=-ax.normalized(); xf(o,(t.x*.2*sc,t.y*.2*sc,0)); xf([q,o],(c*r,s*r*.8,lz),(-t.y*lean,t.x*lean,0))
    d=lathe([(0,-.5),(.55,-.4),(1.1,-.18),(1.42,-.05),(1.44,.04),(1.3,.08),(0,.08)],L['stone'],22,(0,0,-.7),s=(1,.82,1),ang=20); rough(sub(d,2,.12),.12,3,2); sharp(d,30); salt((.9,-.75,-.66),.2,12,L['salt'],.05,3,(0,-.4,1))
    light((0,-.62,.5),5,'#ff5a50',.08); light((0,0,1.5),4,'#ff7a60',.1); return (.36,.03,.1)
def claws(L,m,n,r,ph=0,sx=1,sz=1,y=-.3):
    for i in range(n): a=2*pi*i/n+ph; c,s=math.cos(a)*sx,math.sin(a)*sz; tube([(c*r*.5,.62,s*r*.5),(c*r*.95,.4,s*r*.95),(c*r*1.1,.02,s*r*1.1),(c*r*1.0,y+.02,s*r*1.0),(c*r*.8,y-.08,s*r*.8)],[.09,.11,.12,.08,.015],m)
def b32(): # Red: a hot three-cornered stone in iron hooks
    L=start(); gemcut('trillion',red_(gemmat('#ff9a7c','#ee2430','#5a0410',g=1.5)),.98,.62,.52,9,rand=.55,seed=4); claws(L,L['iron'],3,.9,pi/2); 
    f=lambda a:.98/(1+.24*math.cos(3*(a-pi/2)+pi))*.96; tube([(math.cos(a)*f(a),.12,math.sin(a)*f(a)-.06) for a in np.linspace(0,2*pi,60)],.065,L['iron'],10)
    light((0,-.9,-.1),2,'#ff5a4a',.1); barnacles((-.62,-.05,-.6),.16,8,L['barn'],(-.4,-1,-.4),.07,3); return (.12,.0,.3)
def b33(): # Blue: a drop in pale silver
    L=start(); sv=M('sv','#dce8ea','#8fa4ae',1,.24,'#ffffff',1,bump=.12,scale=4); gemcut('pear',gemmat('#e6fbff','#2486f0','#06164e',g=1.5),.92,.6,.5,9,rand=.55,seed=7)
    P=lambda a:((lambda c,s:(c*(.92-.42*max(0,s)**1.1)*.92,(s*1.25-.18 if s>0 else s*.95-.18)))(math.cos(a),math.sin(a))); tube([(P(a)[0]*.93,.12,P(a)[1]*.93) for a in np.linspace(pi/2,2.5*pi,60)],.05,sv,10)
    for a in(-pi/2,-.35,pi+.35): x,z=P(a); tube([(x*.5,.6,z*.5),(x*.97,.35,z*.97),(x*1.04,.0,z*1.04),(x*.9,-.3,z*.9),(x*.72,-.36,z*.74)],[.07,.09,.09,.06,.012],sv)
    lathe([(.0,.3),(.07,.24),(.1,.12),(.2,0),(.14,-.1),(.0,-.12)],sv,32,(0,.05,1.0)); torus((0,.05,1.36),.12,.035,sv,(pi/2,0,0)); light((0,-.9,-.2),2,'#4fb4ff',.1); salt((.55,-.05,-.72),.15,11,L['salt'],.05,3); return (.12,.12,.3)
def b34(): # Green: a square-cut slab in verdigris and weed
    L=start(); gemcut('emerald',red_(gemmat('#b4ffa8','#1fb656','#04381e',g=1.5)),.98,.6,.58,8,rand=.55,seed=5); o=[(-.5,1),(.5,1),(.8,.7),(.8,-.7),(.5,-1),(-.5,-1),(-.8,-.7),(-.8,.7)]
    plate([(x*1.12,z*1.08) for x,z in o],L['bronze'],.1,.05,holes=[[(x*.93,z*.94) for x,z in o]],flat=.05,p=(0,.1,0))
    for x,z in((-.66,.86),(.66,.86),(.66,-.86),(-.66,-.86)): tube([(x*.7,.5,z*.7),(x*1.1,.3,z*1.08),(x*1.1,-.1,z*1.08),(x*.92,-.34,z*.93),(x*.76,-.36,z*.78)],[.08,.1,.1,.07,.015],L['bronze'])
    weed([(-.8,-.3,.35),(-.92,-.36,-.0),(-.72,-.4,-.35),(-.8,-.4,-.7),(-.5,-.42,-.95),(-.2,-.38,-1.1)],.13,L['kelp'],2); barnacles((-.62,-.12,-.9),.16,8,L['barn'],(-.3,-1,-.4),.07,5); light((0,-.9,0),2,'#6ff08a',.1); return (.12,.14,.3)
ALL={k:(v,{}) for k,v in list(globals().items()) if k[0]in'ub' and k[1:].isdigit()}
