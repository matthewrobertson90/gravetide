"""The drowned town: house fronts, iron street lamps, stone steps, cobbles. Everything in metres, a man is 1.8.
House coordinates: x runs down the street 0..w, y into the house (the front is y=0), z up from the step at the upper corner."""
from ek import *
exec(compile(open(ST+'/art/place/pk.py').read().split('# ---------------- render ----------------')[0].replace("from ek import *",""),'pk','exec'),globals())
class T: pass
def mats_():
    t=T(); t.st=stone('st','#1b2527','#66706a',1.5,.75,'#26392f',.55); t.st2=stone('st2','#232726','#7d7a6c',1.8,.7,'#2c3a30',.45); t.step=stone('step','#1b2426','#69706a',1.7,1.0,'#22352d',.5); t.trim=stone('trim','#2b3130','#8d8c7e',2.2,.7,'#2c4034',.4); t.mort=plain('mort','#0b1213',.8)
    t.slate=stone('slate','#0f171b','#37444a',2.6,1.0,'#1f3029',.5); t.iron=metal('ir','#262d30','#3a2618',.45,.42,9,'#7f8c8e'); t.brass=brass(amt=.35); t.rope=fabric('rope','#3a2e1c','#9c8557',30,150,.9,.3,.6)
    t.door=[wood('d%d'%i,a,b,'#8d8a72',.7,.8,.8,.2) for i,(a,b) in enumerate((('#0c1b1e','#1f474c'),('#1d0f0d','#5a2a22'),('#10160f','#33452f')))]; t.sash=wood('sash','#23282a','#8b8a7c','#c0bca8',.5,.8,.6,.2); t.glass=plain('glass','#04090b',.06,Specular_IOR_Level=.9); t.lit=window('#ffab4c'); t.silt=stone('silt','#23292a','#6d6f62',.9,.6,'#3a463c',.5); t.weed=weedm(); t.num=plain('num','#c9c4ae',.35); t.pot=stone('pot','#3a2119','#8c5a42',3,.5,mk=.3); return t
def weedm():
    g=G('weed'); t=g.attr('t'); return g.out(g.mix('#0c1f19','#3f6a4c',t),.35,Specular_IOR_Level=.7)
def window(col):
    "a lit pane: a curtain, a warm room behind it, brighter low down where the lamp stands"
    g=G('winlit'); o=g.obj(); n=g.noise(g.map(o,(9,1,.6)),1.,3,.5); k=g.rng(n,.35,.65,.35,1.1); g.p.inputs['Base Color'].default_value=(.01,.01,.01,1); g.set(g.p.inputs['Emission Color'],g.scale(g.mix('#b8541a',col,k),k)); g.p.inputs['Emission Strength'].default_value=2.2; g.m['lamp']=1; return g.m
def cut(iv,holes):
    "take intervals out of an interval"
    out=[iv]
    for a,b in holes: out=[q for (c,d) in out for q in ((c,min(d,a)),(max(c,b),d)) if q[1]-q[0]>.04]
    return out
def house(t,seed=0,w=4.8,slope=.5,storeys=2,lit=(),kind='eaves',detail=1,below=3.2,number=None):
    """one house as a list of loose objects. lit = indices of the windows with somebody in"""
    R=random.Random(seed); before=set(bpy.data.objects); H1=2.95; H2=2.6; zs=lambda x:-slope*x; dx=.95; dw=.98; thr=zs(dx+.5)+.34 if slope else .22; dh=2.12; fl=[thr]+[thr+H1+H2*i for i in range(storeys-1)]; top=thr+H1+H2*(storeys-1)+.12
    holes=[(dx-dw/2,dx+dw/2,thr,thr+dh+.36)]; W=[]; ww=.92
    W.append((3.05,thr+.85,ww+.12,1.5)); 
    for f in fl[1:]: W+= [(x,f+.68,ww,1.45) for x in (1.25,3.45)]
    holes+=[(x-a/2,x+a/2,z,z+h) for x,z,a,h in W]; st=R.choice((t.st,t.st,t.st2)); B=[]; z=-slope*w-below; hc=.27; j=0
    if detail:
        while z<top:
            h=min(hc*R.uniform(.88,1.14),top-z+.001); zc=z+h/2
            for a,b in cut((0,w),[(q[0],q[1]) for q in holes if q[2]-.03<zc<q[3]+.03]):
                x=a; first=(j%2)*.22
                while x<b-.02:
                    l=min(R.uniform(.34,.72)-(first if x==a else 0),b-x); l=b-x if b-x-l<.16 else l; p=R.gauss(0,.012); B.append(((x+l/2,.12+p,zc),(l-.012,.26,h-.012),(R.gauss(0,.006),R.gauss(0,.006),R.gauss(0,.006)),None)); x+=l
            z+=h; j+=1
        blocks(B,st,.028,.006,.2,seed,skip=((1,1),),name='wall')
        q=[(0,w,z,top)]; box_=[((w/2,.33,(top-below-slope*w)/2),(w,.3,top+below+slope*w))]
        # mortar behind the stones, open where the openings are
        ys=sorted({-below-slope*w,top}|{v for h in holes for v in h[2:]}); M=[]
        for a,b in zip(ys,ys[1:]):
            for c,d in cut((0,w),[(h[0],h[1]) for h in holes if h[2]-.01<(a+b)/2<h[3]+.01]): M.append((((c+d)/2,.20,(a+b)/2),(d-c,.30,b-a+.002)))
        blocks(M,t.mort,.004,0,5,1)
    else: blocks([((w/2,.2,(top-below-slope*w)/2),(w,.4,top+below+slope*w))],st,.03,0,.5,seed)
    # dressed stone: string courses, sills, lintels, door case
    D=[((w/2,-.05,fl[1]-.12 if len(fl)>1 else top-.2),(w+.02,.26,.17))]; D+=[((w/2,-.09,top-.02),(w+.04,.42,.2)),((w/2,-.04,top-.2),(w,.28,.14))]
    for x,z,a,h in W: D+=[((x,-.07,z-.07),(a+.30,.34,.13)),((x,-.02,z+h+.12),(a+.34,.26,.24))]+[((x+s*(a/2+.06),-.01,z+h/2),(.13,.24,h)) for s in (-1,1)]
    D+=[((dx+s*(dw/2+.10),-.05,thr+dh/2+.15),(.2,.34,dh+.36)) for s in (-1,1)]+[((dx,-.10,thr+dh+.48),(dw+.62,.46,.2)),((dx,-.05,thr+dh+.34),(dw+.42,.30,.12))]
    D+=[((dx,-.18,thr-.11),(dw+.55,.74,.22))]+([((dx+.12,-.30,thr-.36),(dw+.8,.9,.3)),((dx+.1,-.26,thr-.8),(dw+.7,.8,.6))] if slope else [((dx,-.42,thr-.2),(dw+.9,.7,.2))]); blocks(D,t.trim,.03,.005,.16,seed+1)
    # door: leaf, panels, knob, knocker, fanlight, number, boot scraper
    dm=t.door[R.randrange(3)]; blocks([((dx,.16,thr+dh/2),(dw,.05,dh)),((dx,.12,thr+dh+.03),(dw,.1,.07))]+[((dx+s*.22,.125,thr+c),(.34,.05,e)) for s in (-1,1) for c,e in ((.45,.62),(1.42,1.0))],dm,.012,.002,.12,seed+2)
    blocks([((dx,.2,thr+dh+.2),(dw,.02,.3))],t.lit if 'fan' in lit else t.glass,.004,0,1,3); ball((dx+.37,.06,thr+1.02),.042,t.brass,seg=12); a=np.linspace(0,6.283,18); tubes([(np.stack([dx+np.cos(a)*.075,a*0+.07,thr+1.42+np.sin(a)*.075],1),.013)],t.brass,6)
    blocks([((dx+dw/2+.13,-.235,thr+1.62),(.17,.02,.13))],t.num,.01,0,1,4); tubes([(np.array([[dx+dw/2+.10+k*.05,-.25,thr+1.585],[dx+dw/2+.10+k*.05,-.25,thr+1.655]]),.010) for k in range(1+seed%3)],t.iron,6)
    c=np.array([dx-dw/2-.1,-.42,thr]); tubes([(c+np.array([[-.16,0,-.02],[-.16,0,.22]]),.014),(c+np.array([[.16,0,-.02],[.16,0,.22]]),.014),(c+np.array([[-.2,0,.13],[.2,0,.13]]),.02)],t.iron,6)
    # sashes
    S=[]; GL=[]
    for i,(x,z,a,h) in enumerate(W):
        for zz,yy in ((z+h*.27,.13),(z+h*.75,.16)): S+=[((x+s*(a/2-.03),yy,zz),(.06,.05,h*.5)) for s in (-1,1)]+[((x,yy,zz+s*h*.245),(a,.05,.055)) for s in (-1,1)]+[((x,yy,zz),(.03,.04,h*.5)),((x,yy,zz),(a,.03,.028))]
        blocks([((x,.21,z+h/2),(a,.02,h))],t.lit if i in lit else t.glass,.004,0,2,5)
    blocks(S,t.sash,.008,0,.4,seed+3); blocks([((w/2,1.2,(top-below-slope*w)/2),(w-.1,1.7,top+below+slope*w-.1))],t.mort,.01,0,4,6)
    # roof, gutter, downpipe, chimney
    if kind=='eaves':
        n=11; P=[]
        for i in range(n):
            x=0
            while x<w: l=min(R.uniform(.3,.46),w-x+.02); y=-.28+i*.30; P.append(((x+l/2,y,top+.20+i*.21+R.gauss(0,.008)),(l-.01,.46,.035),(math.radians(33)+R.gauss(0,.015),R.gauss(0,.01),0))); x+=l
        blocks(P,t.slate,.008,.002,.3,seed+4); tubes([(np.array([[0,-.36,top+.05],[w,-.36,top+.05]]),.07)],t.iron,8)
        blocks([((w/2,.35+(i*.36),top+.05+i*.10),(w-.04,.5+i*.10,.32+i*.36)) for i in range(5)],t.mort,.01,0,3,8)
    else:
        n=7; P=[]; hh=2.3; blocks([((w/2,1.75,top+.08+hh*(i+.5)/n),(w*(1-(i+.6)/n)-.05,3.0,hh/n+.02)) for i in range(n)],t.mort,.01,0,3,8)
        for i in range(n): f=1-i/n; P.append(((w/2,.1,top+.12+hh*(i+.5)/n),(w*f+.02,.34,hh/n-.01))); P+=[((w/2+s*(w*f/2-.17),.08,top+.12+hh*(i+1)/n+.03),(.44,.44,.1)) for s in (-1,1)]
        blocks(P,st,.03,.006,.2,seed+4); blocks([((w/2,.08,top+hh+.3),(.42,.46,.3))],t.trim,.04,.005,.2,1); P=[]
        for s in (-1,1): P.append(((w/2+s*w*.24,1.8,top+hh*.55),(w*.62,3.2,.08),(0,s*math.atan2(hh,w/2),0)))
        blocks(P,t.slate,.01,.002,.4,3)
    tubes([(np.array([[w-.16,-.30,top+.02],[w-.16,-.16,top-.3],[w-.16,-.14,top-.6],[w-.16,-.14,zs(w)-.4]]),.045)]+[(np.array([[w-.16,-.14,z],[w-.16,-.14,z+.07]]),.062) for z in np.arange(zs(w),top-.5,1.4)],t.iron,8)
    cz=top+(1.0 if kind=='eaves' else .6); blocks([((w-.3+R.gauss(0,.012),1.15,cz+i*.24-.5),(.62,1.1,.225)) for i in range(9)]+[((w-.3,1.15,cz+.5),(.56,1.04,2.3))]+[((w-.3,1.15,cz+1.72),(.78,1.26,.14)),((w-.3,1.15,cz+1.86),(.68,1.16,.12))],st,.02,.005,.2,seed+6)
    for y in (.82,1.15,1.48)[:2+seed%2]: place_l([(.09,0),(.115,.04),(.10,.1),(.085,.36),(.11,.4),(.11,.46),(.07,.46),(.07,.1)],t.pot,(w-.3,y,cz+1.9))
    for i in range(5 if detail else 2): x=R.uniform(.2,w-.2); kelp((x,-.18-.16*(i%2),R.choice((fl[-1]-.05,top+.02))),R.uniform(.35,1.0),t.weed,seed*9+i,.07,5)
    return [o for o in bpy.data.objects if o not in before]
def place_l(prof,m,p,seg=16): return lathe(prof,m,seg,p)
def lamppost(t,on=True,h=4.2,gm=None):
    """cast-iron street lamp, foot at the origin. Returns objects; the flame is at (0,0,h-.02)"""
    before=set(bpy.data.objects); H=h-.42; ir=t.iron
    lathe(smoothp([(.0,-.4),(.24,-.4),(.24,.10),(.21,.14),(.21,.30),(.17,.36),(.15,.40),(.15,.78),(.17,.82),(.17,.88),(.11,.94),(.085,1.0)],4),ir,8 if 0 else 28)
    z=np.linspace(.95,H-.1,30); th=np.arange(40)/40*2*np.pi; r=lerp(.078,.050,(z-.95)/(H-1.05))[:,None]*(1+.10*np.cos(th*10))[None]; mesh('shaft',np.stack([r*np.cos(th),r*np.sin(th),np.repeat(z[:,None],40,1)],-1).reshape(-1,3),quads(30,40,True),ir,{'e':('FLOAT',np.zeros(1200)),'r':('FLOAT',np.full(1200,.5))})
    for q in (1.9,H-.62,H-.12): lathe(smoothp([(.05,q-.05),(.10,q-.02),(.105,q+.02),(.05,q+.05)],3),ir,20)
    tubes([(np.array([[-.36,0,H-.52],[.36,0,H-.52]]),np.array([.022,.022]))]+[(bez((s*.05,0,H-.95),(s*.18,0,H-.9),(s*.30,0,H-.75),(s*.31,0,H-.54),10),.014) for s in (-1,1)],ir,8); [ball((s*.37,0,H-.52),.035,ir,seg=12) for s in (-1,1)]
    # four-sided lantern: narrow foot, wide shoulder, hipped cap, vent and spike
    a0,a1=.135,.235; z0,z1=H+.06,H+.62; cs=[(1,1),(-1,1),(-1,-1),(1,-1)]; L=[]
    for x,y in cs: L.append((np.array([[x*a0,y*a0,z0],[x*a1,y*a1,z1]]),.017)); L.append((bez((0,0,H-.12),(x*.06,y*.06,H-.04),(x*a0*.9,y*a0*.9,H-.06),(x*a0,y*a0,z0),8),.013))
    for a,z_,w in ((a0,z0,.018),(a1,z1,.024)): L+=[(np.array([[cs[i][0]*a,cs[i][1]*a,z_],[cs[(i+1)%4][0]*a,cs[(i+1)%4][1]*a,z_]]),w) for i in range(4)]
    for i in range(4): 
        (x,y),(u,v)=cs[i],cs[(i+1)%4]; m0=np.array([(x+u)/2*a0,(y+v)/2*a0,z0]); m1=np.array([(x+u)/2*a1,(y+v)/2*a1,z1]); L.append((np.stack([m0,m1]),.008))
    tubes(L,ir,8,sq=.6)
    rp=[(a1*1.12,z1+.01),(a1*1.02,z1+.05),(a1*.66,z1+.17),(a1*.42,z1+.235)]; V=np.array([[x*a*1.0,y*a*1.0,z_] for a,z_ in rp for x,y in cs]); mesh('cap',V,quads(4,4,True),ir,{'e':('FLOAT',np.full(16,.4)),'r':('FLOAT',np.full(16,.5))},smooth=False); lathe(smoothp([(.12,z1+.225),(.105,z1+.30),(.13,z1+.32),(.07,z1+.40),(.03,z1+.43),(.028,z1+.48),(.04,z1+.51),(.0,z1+.62)],3),ir,20)
    g=gm or t.lampglass; V=[];
    for x,y in cs: V+=[[x*(a0-.012),y*(a0-.012),z0+.01],[x*(a1-.012),y*(a1-.012),z1-.01]]
    V=np.array(V).reshape(4,2,3).transpose(1,0,2).reshape(-1,3); mesh('pane',V,quads(2,4,True),g,{'e':('FLOAT',np.zeros(8)),'r':('FLOAT',np.full(8,.5))},smooth=False)
    if on: ball((0,0,h-.10),.05,t.flame_,(1,1,1.9),seg=14)
    return [o for o in bpy.data.objects if o not in before]
def lampglass(on,s=5.):
    "old glass: bright over the flame, dim and dirty in the corners; dark sea glass when it is out"
    g=G('lampglass'); o=g.obj(); n=g.noise(o,9,6,.65); sx=g.N.new('ShaderNodeSeparateXYZ'); g.L.new(o,sx.inputs[0]); g.m['lamp']=1
    d=g.math('ABSOLUTE',g.math('SUBTRACT',sx.outputs[2],4.08)); k=g.math('MULTIPLY',g.rng(d,.0,.36,1.25,.38),g.rng(n,.3,.7,.7,1.15)); g.p.inputs['Base Color'].default_value=rgb('#0b1c1f'); g.p.inputs['Roughness'].default_value=.12
    g.set(g.p.inputs['Emission Color'],g.scale(g.mix('#d8701c','#ffd58a',k),k)); g.p.inputs['Emission Strength'].default_value=s if on else 0; return g.m
def proto(objs,name):
    c=bpy.data.collections.new(name)
    for o in objs:
        for q in list(o.users_collection): q.objects.unlink(o)
        c.objects.link(o)
    return c
def put(c,M):
    e=bpy.data.objects.new('i',None); e.instance_type='COLLECTION'; e.instance_collection=c; bpy.context.collection.objects.link(e); e.matrix_world=M; return e
def side(s,y0,z0,x0=3.1): "house frame: x down the street, y into the house, on side s (-1 left, 1 right)"; return Matrix(((0,s,0,s*x0),(1,0,0,y0),(0,0,1,z0),(0,0,0,1)))
