"""python3 gear.py ["rope float ..."] [final] : what lies on the ground of a fight and hangs over heads (13.0): the net line round safe ground, cast tallies, glass, hooks, coals.
Seen from straight above, two units to a square, in the light and metals of places.py (it is loaded whole). Raw pictures go to $GEAR_OUT (/tmp/gear), cut.py makes assets/prop/gear.webp of them."""
import sys,os
_here=os.path.dirname(os.path.abspath(__file__)); _pl=os.path.normpath(_here+'/../props/places.py'); __file__=_pl
exec(compile(open(_pl).read().split("if __name__=='__main__':")[0],_pl,'exec'),globals()); P.clear()
import kit
from kit import render,cam,mat
OUT_=os.environ.get('GEAR_OUT','/tmp/gear'); os.makedirs(OUT_,exist_ok=True)
FINE='final' in sys.argv; PX=150 if FINE else 70 # points to a unit
def metals():
    G.update(brz=M('brz','#a07a48','#64462a','#3a7f72',.12,.36,.85,3,.3,edge=1,edgec='#ffe0a0',wet=.3),
     blk=M('blk','#4a4844','#262624','#2c5a52',.12,.5,.6,3,.35,edge=.9,edgec='#c9a470',wet=.35),
     face=M('face','#12181a','#0b1012','#14302c',.12,.6,.2,4,.2,edge=.0,wet=.3),
     ena=M('ena','#8a1a10','#6a120b','#2a1410',.08,.22,.1,6,.25,edge=.3,edgec='#ffb48a',wet=.6),
     eng=M('eng','#164a46','#103836','#3a2410',.08,.25,.1,6,.25,edge=.3,edgec='#bff0e4',wet=.6),
     hemp=M('hemp','#cdb488','#6d5836','#5d6a48',.3,.75,0,14,.7,edge=.6,edgec='#fff0cc',wet=.25),
     steel=M('steel','#8e989c','#2a3234','#7a3a22',.4,.32,.85,6,.45,edge=1,edgec='#ffffff',wet=.3),
     brst=M('brst','#8a8f8e','#22282a','#8a3a20',.55,.4,.7,6,.5,edge=1,edgec='#ffe9d0',wet=.3),
     hk=M('hk','#d0483a','#4a1512','#7a8a8c',.3,.35,.7,5,.4,edge=1,edgec='#ffd8c8',wet=.5),
     bonem=M('bonem','#d9c49a','#6a5230','#3a5a50',.35,.5,.1,6,.4,edge=.9,edgec='#fff2d0',wet=.3))
def rr(w,h,c,n=6):
    p=[]
    for sx,sy,a0 in ((1,1,0),(-1,1,1),(-1,-1,2),(1,-1,3)):
        for i in range(n+1): a=(a0+i/n)*math.pi/2; p.append((sx*(w/2-c)+c*math.cos(a),sy*(h/2-c)+c*math.sin(a),0))
    return p
def slab_(w,h,c,t,m,z=0):
    bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,y,z)) for x,y,_ in rr(w,h,c,10)]); ex=bmesh.ops.extrude_face_region(bm,geom=[f]); [setattr(v,'co',v.co+V((0,0,t))) for v in ex['geom'] if isinstance(v,bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('s'); bm.to_mesh(me); o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o
def plate(w,h,m,face,riv=1,rim=.075,cord=False):
    """a cast plate: heavy rim, sunk face, a rivet at each end. Its middle is plain, so that it can be drawn longer"""
    slab_(w-.05,h-.05,h*.30,.10,face); q=[(x,y,.10) for x,y,_ in rr(w-rim*2,h-rim*2,h*.28,8)]; sweep(q+[q[0]],rim,m,n=160,k=12,cap=False,lump=.05); q=[(x*(1-.22/w),y*(1-.22/h),.115) for x,y,_ in rr(w-rim*2,h-rim*2,h*.22,8)]; sweep(q+[q[0]],.018,m,n=140,k=6,cap=False)
    if riv: rivets([(s*(w/2-.21),0,.11) for s in(-1,1)],.045,m)
def twist(r=.07,p=.5,m=None,L=3.4,rs=.62,n=3):
    for j in range(n):
        pts=[(-L/2+L*i/160,math.cos(2*math.pi*(L*i/160/p+j/n))*r*rs,r+math.sin(2*math.pi*(L*i/160/p+j/n))*r*rs) for i in range(161)]; sweep(pts,r*.74,m,n=220,k=9)
def rope_(): twist(.085,.5,G['hemp'])
def chain():
    for i in range(-6,7):
        x=i*.25; f=i%2; c=[(x+.19*math.cos(a)*1.0,(.085*math.sin(a) if f else .02*math.sin(a)),.06+(0 if f else .075*math.sin(a))) for a in np.linspace(0,2*math.pi,25)]; sweep(c,.034,G['brst'],n=60,k=9,cap=False)
def gls(c,d,e=.5,es=.35):
    m=mat('glz'+c,d,c,rough=.08,bump=.05,scale=3,emit=c,estr=es,wet=1,ao=False); return m
def float_():
    r=.34; ell((0,0,r*.8),r,gls('#5fb8a2','#174a44',es=.28),seg=64); h=G['hemp']
    for a in(0,60,120):
        c=[(r*1.02*math.sin(t)*math.cos(math.radians(a)),r*1.02*math.sin(t)*math.sin(math.radians(a)),r*.8+r*1.02*math.cos(t)) for t in np.linspace(-1.6,1.6,30)]; sweep(c,.017,h,n=60,k=7)
    for k,z in((.52,.86),(.88,.48)): torus((0,0,r*.8+r*z),r*k*1.03,.016,h,k=7,n=60)
    torus((0,0,r*1.84),.05,.022,h,k=8,n=30)
def bead(): ell((0,0,.12),.16,gls('#58d8c0','#125a50',es=.5),seg=48); torus((0,0,.1),.175,.035,G['brz'],k=9,n=60)
def cab(c,d,es):
    def f(): ell((0,0,.05),(.36,.36,.26),gls(c,d,es=es),seg=64); torus((0,0,.08),.41,.075,G['brz'],k=12,n=90); torus((0,0,.12),.33,.02,G['brz'],k=8,n=90)
    return f
def skullt():
    slab_(.98,.98,.49,.09,G['blk']); torus((0,0,.10),.44,.07,G['blk'],k=12,n=90); b=G['bonem']; dk=mat('hol','#050303','#000000',rough=.9,ao=False,bump=0)
    ell((0,.07,.10),(.265,.235,.13),b,seg=48); ell((0,-.13,.11),(.155,.13,.10),b,seg=32); [ell((s*.105,.03,.205),(.078,.085,.05),dk,seg=24) for s in(-1,1)]; ell((0,-.075,.215),(.03,.045,.03),dk,seg=16); [box((x,-.215,.17),(.016,.10,.10),dk,bev=.002) for x in(-.07,0,.07)]
def anch():
    m=G['brz']; sweep([(0,.30,.08),(0,-.36,.08)],[.05,.062],m,n=30,k=12); torus((0,.40,.07),.095,.032,m,k=10,n=40); sweep([(-.20,.22,.09),(.20,.22,.09)],[.036,.036],m,n=20,k=10); [ell((s*.21,.22,.09),.052,m,seg=20) for s in(-1,1)]
    A=[(.40*math.sin(t),-.02-.36*math.cos(t),.08) for t in np.linspace(-1.28,1.28,30)]; sweep(A,[.034+.036*math.cos(t*1.1)**2 for t in np.linspace(-1.28,1.28,30)],m,n=60,k=12)
    for s in(-1,1): mesh([(s*.38,.20,.09),(s*.25,-.05,.09),(s*.47,-.04,.09),(s*.37,.02,.16)],[(0,1,3),(0,3,2),(1,2,3)],m,None,False,'fl')
def hook1(x,y,a,s=1):
    m=G['hk']; R_=lambda p:(x+s*(p[0]*math.cos(a)-p[1]*math.sin(a)),y+s*(p[0]*math.sin(a)+p[1]*math.cos(a)),p[2]); sweep([R_(p) for p in[(0,.34,.05),(0,0,.05),(.02,-.18,.05),(.13,-.27,.06),(.25,-.18,.07),(.26,-.02,.08)]],[.058*s]*5+[.006],m,n=60,k=10); sweep([R_(p) for p in[(.255,-.09,.075),(.17,-.02,.09)]],[.04*s,.004],m,n=12,k=7); torus(R_((0,.38,.05)),.085*s,.032*s,m,k=8,n=30)
def hooks(): hook1(-.26,.12,.35,1.5); hook1(.34,.05,-.5,1.35)
def coals():
    rs=Rn(4); hot=fireM(1.1,5); ash=mat('ash','#241c18','#0a0706',rough=.9,bump=.6,scale=9); crackle(ash,'#ff4a0c',6,.05,2.2,.7)
    for i in range(22): a=rs.random()*6.28; d=rs.uniform(.05,.62); rock((math.cos(a)*d,math.sin(a)*d*.85,.04),(rs.uniform(.07,.15),rs.uniform(.07,.13),.07),ash if i%4 else hot,i,8,.1,3)
def spores():
    rs=Rn(7); k=mat('kel','#5f7a2e','#22301a',rough=.45,bump=.4,scale=6,wet=.5); cap=mat('cap','#a8c43c','#4c7420',rough=.35,bump=.3,scale=5,emit='#7fb02a',estr=.05,wet=.6)
    for i in range(16):
        a=i/16*6.28+rs.uniform(-.2,.2); L=rs.uniform(.38,.72); b=rs.uniform(-.6,.6); sweep([(0,0,.03),(math.cos(a)*L*.5,math.sin(a)*L*.5,.09),(math.cos(a+b*.5)*L,math.sin(a+b*.5)*L,.04)],[.05,.045,.004],k,n=24,k=7,flat=(1,.4))
    for i in range(9): a=rs.random()*6.28; d=rs.uniform(0,.36); ell((math.cos(a)*d,math.sin(a)*d,.13),rs.uniform(.05,.115),cap,seg=20)
def harp():
    m=G['steel']; sweep([(-.52,0,.07),(.18,0,.07)],[.045,.04],m,n=30,k=10); mesh([(.62,0,.07),(.14,.17,.07),(.22,0,.15),(.14,-.17,.07),(.22,0,.0)],[(0,1,2),(0,2,3),(0,4,1),(0,3,4),(1,4,2),(2,4,3)],m,None,False,'hd'); [sweep([(.02,s*.03,.07),(-.16,s*.19,.07)],[.034,.004],m,n=14,k=8) for s in(-1,1)]; torus((-.56,0,.07),.075,.026,m,k=9,n=36)
def peg(): 
    m=M('pgm','#f0b45a','#b87a34',None,0,.4,.6,3,.2,edge=1,edgec='#fff0c0',wet=.2); mesh([(-.24,.24,.05),(.24,.24,.05),(.0,-.44,.05),(-.15,.16,.2),(.15,.16,.2),(0,-.28,.17)],[(0,1,4,3),(1,2,5,4),(2,0,3,5),(3,4,5)],m,None,False,'pg')
R_={'rope':(rope_,2.9,.5),'chain':(chain,2.6,.36),'float':(float_,.9,.9),'bead':(bead,.5,.5),'cab_burn':(cab('#ff7a10','#7a2004',.45),1.04,1.04),'cab_poison':(cab('#86c21e','#24500c',.3),1.04,1.04),'cab_bleed':(cab('#e8241c','#5c060a',.35),1.04,1.04),'cab_out':(cab('#2c3a3c','#0c1416',.0),1.04,1.04),
 'tally':(lambda:plate(1.6,.74,G['brz'],G['face']),1.66,.8),'red':(lambda:plate(1.6,.74,G['brz'],G['ena'],0),1.66,.8),'held':(lambda:plate(1.6,.74,G['blk'],G['face'],0),1.66,.8),'sea':(lambda:plate(1.6,.74,G['brz'],G['eng'],0),1.66,.8),
 'skull':(skullt,1.06,1.06),'anchor':(anch,1.06,1.06),'hooks':(hooks,1.5,1.5),'coals':(coals,1.6,1.6),'spores':(spores,1.6,1.6),'harp':(harp,1.4,.5),'peg':(peg,.6,.8)}
if __name__=='__main__':
    want=sys.argv[1].split() if len(sys.argv)>1 and sys.argv[1]!='final' else list(R_); kit.OUT=OUT_
    for n in want:
        f,w,h=R_[n]; start(); G=stones(); mm(); metals(); f(); H=max(w,h); o=cam(H/1.06,el=90,cz=0); o.data.type='ORTHO'; o.data.ortho_scale=H; os.environ['AAA_KW']='{"key":88,"fill":20,"rim":60,"rim2":40,"top":30,"sat":1.08,"low":1.0,"exp":0.2,"kpos":[-0.9,0.95,1.15]}'
        g=globals(); render(n,round(w*PX),round(h*PX),samples=40 if FINE else 16); print(n,flush=True)
