from lib import *
def axe():
    L=start(); 
    pts=[(-.06,0,-1.05),(.05,0,-.5),(-.03,0,.1),(.02,0,.95)]; haft=tube(pts,[.085,.07,.068,.08],L['wood']); rough(haft,.03,5)
    wrap([(-.05,0,-.92),(.035,0,-.4)],[.085,.08],L['leather'],9,.03); wrap([(.0,0,-.06),(.0,0,.06)],[.075,.075],L['rope'],4,.02)
    # bearded blade like a breaking wave, sharpened by a wide chamfer
    bl=[(-.02,.82),(-.3,.9),(-.62,1.12),(-.92,1.2),(-1.06,.86),(-1.08,.45),(-.98,.05),(-.78,-.22),(-.66,-.12),(-.58,.12),(-.42,.3),(-.2,.38),(-.02,.4)]
    plate(bl,L['steel'],.10,.15,smooth=7); plate([(-.0,.76),(-.3,.83),(-.55,.95),(-.72,.92),(-.76,.62),(-.72,.36),(-.55,.42),(-.32,.46),(-.0,.47)],L['bronze'],.125,.03,smooth=6)
    plate([(.0,.8),(.24,.78),(.42,.86),(.7,1.02),(.56,.72),(.42,.5),(.22,.44),(0,.42)],L['steel'],.09,.07,smooth=6)
    # gold inlay: rising tide curls
    for y in (-.13,.13):
        tube([(-.14,y,.52),(-.34,y,.5),(-.56,y,.6),(-.6,y,.76),(-.46,y,.8),(-.42,y,.7),(-.5,y,.67)],[.012,.022,.026,.024,.02,.016,.01],L['gold'],8)
        tube([(-.1,y,.7),(-.24,y,.72),(-.33,y,.68)],[.012,.02,.008],L['gold'],8)
    lathe([(.1,-.29),(.13,-.27),(.13,-.2),(.105,-.18),(.105,.18),(.13,.2),(.13,.27),(.1,.29)],L['bronze'],32,(0,0,.61)); 
    ball((0,-.12,.61),.072,gemmat('#ffd0c0','#ff6b57','#7a1420',g=2),s=(1,.7,1.25),seg=20); torus((0,-.11,.61),.082,.018,L['gold'],(pi/2,0,0),(1,1,1.2))
    lathe([(.05,0),(.09,.03),(.11,.1),(.09,.16),(.12,.2),(.06,.24)],L['bronze'],24,(-.065,0,-1.2)); lathe([(.09,0),(.075,.06),(.02,.22),(0,.26)],L['bone'],16,(.02,0,.92))
    barnacles((-.68,-.09,1.0),.16,9,L['barn'],size=.05,seed=3); barnacles((.03,-.075,.2),.09,6,L['barn'],size=.036,seed=4); salt((-.2,-.12,.4),.1,8,L['salt'],.02,2)
    weed([(.02,-.08,.32),(.12,-.12,.12),(.04,-.1,-.12),(.16,-.12,-.34)],.05,L['kelp'],1); weed([(-.02,-.08,.33),(-.12,-.13,.14),(-.08,-.12,-.05)],.04,L['kelp'],2)
    return (.12,.62,-.38)
def sword():
    L=start()
    blade([(-.42,-.15,.15,.05),(-.2,-.17,.16,.052),(.2,-.18,.17,.05),(.6,-.19,.2,.045),(.95,-.13,.26,.04),(1.2,.02,.27,.03),(1.42,.24,.262,.008)],L['steel'],14,.62,.10,2,.55)
    # wave-tooth back edge
    for i in range(5): z=-.12+i*.22; plate([(-.13,z-.09),(-.19,z-.06),(-.29,z+.1),(-.24,z+.1),(-.17,z+.08),(-.13,z+.1)],L['steel'],.035,.03,smooth=3)
    for i in range(6): z=-.2+i*.17; tube([(-.03,-.075,z),(.03,-.08,z+.05),(-.02,-.075,z+.1)],[.006,.017,.006],lum('#38e0d0',5,edge=.7),6)
    # scallop shell guard
    for s in (-1,1):
        tube([(0,-.01,-.5),(s*.22,-.03,-.52),(s*.4,-.04,-.42),(s*.47,-.02,-.27),(s*.38,0,-.23)],[.075,.07,.06,.045,.02],L['bronze'])
    V=[]; 
    for i in range(9):
        a=pi*(1.12+.76*i/8); tube([(0,-.1,-.42),(math.cos(a)*.16,-.17,-.42+math.sin(a)*.12*-1),(math.cos(a)*.3,-.1,-.42-math.sin(a)*.24)],[.02,.036,.05],L['gold'],10)
    ball((0,-.1,-.44),.1,L['pearl'],s=(1,.8,1),seg=32); torus((0,-.09,-.44),.1,.022,L['gold'],(pi/2,0,0))
    lathe([(.07,0),(.075,.1),(.065,.3),(.07,.42)],L['dleather'],24,(0,0,-.95)); wrap([(0,0,-.94),(0,0,-.54)],[.07,.07],L['bronze'],7,.017)
    lathe([(.04,0),(.1,.02),(.12,.07),(.1,.12),(.06,.15)],L['bronze'],32,(0,0,-1.08)); ball((0,0,-1.14),.085,L['pearl'],seg=32)
    for s in range(3): a=2*pi*s/3+.5; tube([(math.cos(a)*.08,math.sin(a)*.08,-1.05),(math.cos(a)*.1,math.sin(a)*.1,-1.13),(math.cos(a)*.03,math.sin(a)*.03,-1.22)],[.02,.022,.01],L['gold'],8)
    barnacles((.05,-.05,.0),.12,8,L['barn'],size=.036,seed=8); barnacles((-.4,-.09,-.42),.08,5,L['barn'],size=.034,seed=2); salt((.1,-.05,-.3),.09,9,L['salt'],.022,3)
    weed([(.1,-.1,-.5),(.24,-.13,-.68),(.14,-.12,-.86),(.24,-.13,-1.04)],.05,L['kelp'],1)
    return (.1,.78,-.3)
def shield():
    L=start(); out=[(-.78,.92),(-.4,1.0),(0,1.06),(.4,1.0),(.78,.92),(.82,.5),(.72,0),(.42,-.62),(0,-1.12),(-.42,-.62),(-.72,0),(-.82,.5)]
    dome=lambda o,k=.32:([setattr(v,'co',Vector((v.co.x,v.co.y+k*(v.co.x**2*.9+(v.co.z*.8)**2*.5),v.co.z))) for v in o.data.vertices],o)[1]
    def sub(o,n=2):
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces)
        for _ in range(n): bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.12],cuts=1); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3])
        bm.to_mesh(o.data); bm.free(); return o
    # planks clipped to the outline: vertical boards of drowned timber
    P=spl(out,6,True)
    def span(x): zs=[]; 
    n=7
    for i in range(n):
        a=-.76+i*1.52/n+.008; b=-.76+(i+1)*1.52/n-.008; pol=[]
        def zat(x):
            zz=[p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]) for p,q in zip(P,P[1:]+P[:1]) if (p[0]-x)*(q[0]-x)<=0 and p[0]!=q[0]]; return (min(zz),max(zz)) if zz else (0,0)
        xs=np.linspace(a,b,5); lo=[(x,zat(x)[0]+.05) for x in xs]; hi=[(x,zat(x)[1]-.05) for x in xs[::-1]]; o=sub(plate(lo+hi,L['wood'],.05,.018,flat=.03),3); dome(o); sharp(o,40)
    inner=[(x*.86,z*.87+.01) for x,z in out]
    dome(sub(plate(out,L['iron'],.085,.035,smooth=6,holes=[inner],flat=.05),2)); dome(sub(plate([(x*.99,z*.99) for x,z in out],L['gold'],.1,.015,smooth=6,holes=[[(x*.945,z*.95) for x,z in out]],flat=.05),2))
    # iron cross bands and anchor boss
    for pol in ([(-.7,.42),(.7,.42),(.68,.24),(-.68,.24)],[(-.09,.95),(.09,.95),(.07,-.85),(-.07,-.85)]): dome(sub(plate(pol,L['iron'],.075,.02,flat=.05),3))
    for k in range(26): q=P[int(k*len(P)/26)]; x,z=q[0]*.93,q[1]*.935; rivet((x,-.09+.32*(x*x*.9+(z*.8)**2*.5),z),.032,L['bronze'])
    Y=-.09
    lathe([(.36,0),(.35,.04),(.3,.06),(.28,.05),(.25,.12),(.17,.2),(.08,.235),(0,.24)],L['iron'],48,(0,Y+.06,.33),(pi/2,0,0)); torus((0,Y-.01,.33),.325,.034,L['gold'],(pi/2,0,0))
    # drowned eye set in the boss
    ball((0,Y-.13,.33),.13,lum('#22d3c4',5,edge=.6),s=(1,.6,1)); torus((0,Y-.12,.33),.15,.034,L['gold'],(pi/2,0,0))
    for i in range(8): a=2*pi*i/8+.39; tube([(math.cos(a)*.17,Y-.13,.33+math.sin(a)*.17),(math.cos(a+.3)*.25,Y-.1,.33+math.sin(a+.3)*.25),(math.cos(a+.2)*.31,Y-.03,.33+math.sin(a+.2)*.31)],[.03,.03,.012],L['gold'],8)
    light((0,Y-.35,.33),2.2,'#3fe6d6')
    barnacles((-.42,.02,-.42),.24,16,L['barn'],size=.075,seed=1); barnacles((.6,.06,.78),.16,10,L['barn'],size=.06,seed=6); salt((-.28,-.03,-.62),.13,12,L['salt'],.035,4)
    weed([(.05,-.12,.1),(.12,-.14,-.15),(-.0,-.1,-.4),(.1,-.0,-.75),(.0,.05,-1.05)],.09,L['kelp'],1); weed([(.0,-.12,.1),(-.1,-.13,-.1),(-.02,-.1,-.3)],.07,L['kelp'],3)
    # gouges
    for a,b in (((.28,-.06,.0),(.55,-.02,-.2)),((.3,-.06,-.1),(.5,-.02,-.26))): tube([a,((a[0]+b[0])/2,a[1]+.02,(a[2]+b[2])/2),b],[.004,.02,.004],L['void'],6)
    return (.1,.06,.42)
def ring():
    L=start(); 
    # band seen from the front and above; the setting stands on top
    b=torus((0,0,-.28),.62,.12,L['gold'],(pi/2,0,0),(1,1,1),96)
    for v in b.data.vertices: r=math.hypot(v.co.x,v.co.z+.28); a=math.atan2(v.co.z+.28,v.co.x); v.co.y*=1.35+.5*max(0,math.sin(a))**3
    for s in (-1,1):
        for i in range(3): a=pi/2+s*(.42+i*.3); tube([(math.cos(a)*.7,-.2,-.28+math.sin(a)*.7),(math.cos(a+s*.12)*.79,-.03,-.28+math.sin(a+s*.12)*.79),(math.cos(a+s*.24)*.7,.2,-.28+math.sin(a+s*.24)*.7)],[.02,.045,.02],L['gold'],10)
        # tentacles that hold the stone
        for y in (-.16,.16): tube([(s*.5,y*.8,.18),(s*.44,y*1.4,.42),(s*.36,y*1.9,.62),(s*.2,y*1.9,.74),(s*.1,y*1.5,.7)],[.07,.075,.06,.045,.02],L['gold'],12)
    lathe([(.18,-.1),(.3,0),(.36,.1),(.38,.16),(.33,.17)],L['gold'],40,(0,0,.36)); 
    g=gemcut('round',gemmat('#e4ffff','#35c9c4','#063a4a',g=1.6),.4,.3,.58,8,rand=.5); xf(g,(0,0,.58),(-pi/2,0,0)); xf(g,(0,0,0),(0,0,.2))
    for i in range(16): a=2*pi*i/16; ball((math.cos(a)*.38,math.sin(a)*.38,.53),.035,L['gold'],seg=12)
    barnacles((-.55,-.16,-.68),.14,8,L['barn'],size=.055,seed=2); salt((.5,-.15,-.68),.1,8,L['salt'],.03,2); salt((-.3,-.2,.42),.06,6,L['salt'],.024,5)
    return (.5,.16,.5)
