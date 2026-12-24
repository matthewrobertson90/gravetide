"""the burning hound on your side: charred hide, cinder in the seams, mint rope collar. Built from creA/hound.py"""
import sys; sys.path[:0]=['/home/claude/studio','/home/claude/studio/art/creA','/home/claude/studio/art/heroes']
import kit, os; os.makedirs('/tmp/p2out/creA',exist_ok=True); kit.OUT='/tmp/p2out'
from parts import *
import p2_lib as P2
kit.OUT='/tmp/p2out'; MI='#78cfc4'; CI='#ff7a45'
A=len(sys.argv)>1 and sys.argv[1]=='a'; FIN='final' in sys.argv; reset(); M=Mats(); rnd=random.Random(5)
# spine line and legs
if not A:
    SP=[V(0,-.52,.88),V(0,-.3,.98),V(0,0,.95),V(0,.28,.9),V(0,.55,.86)]; hd=V(-.03,-.93,.74); hr=(.1,.05,-.18); jaw=.5; ch=V(0,-.27,.74)
    FL=[(V(-.15,-.4,.8),V(-.21,-.2,.5),V(-.2,-.5,.27),V(-.21,-.62,.0)),(V(.15,-.36,.8),V(.21,-.1,.5),V(.2,-.22,.2),V(.2,-.32,.0))]
    HL=[(V(-.12,.5,.8),V(-.2,.22,.5),V(-.19,.55,.28),V(-.2,.42,.0)),(V(.12,.54,.8),V(.2,.36,.47),V(.19,.8,.3),V(.2,.72,.0))]; TL=[V(0,.62,.85),V(.02,.85,.86),V(.1,1.1,.7),V(.05,1.35,.72),V(-.1,1.5,.92)]
else:
    SP=[V(0,-.62,1.2),V(0,-.4,1.22),V(0,-.1,1.1),V(0,.2,.95),V(0,.45,.82)]; hd=V(-.04,-1.03,1.22); hr=(-.12,.1,-.16); jaw=1.05; ch=V(0,-.4,.98)
    FL=[(V(-.15,-.52,1.04),V(-.25,-.5,.72),V(-.24,-.78,.55),V(-.25,-.95,.42)),(V(.15,-.5,1.04),V(.27,-.6,.74),V(.26,-.94,.78),V(.27,-1.14,.68))]
    HL=[(V(-.12,.4,.76),V(-.21,.14,.48),V(-.19,.5,.28),V(-.2,.4,.0)),(V(.12,.44,.76),V(.21,.34,.42),V(.19,.78,.28),V(.2,.76,.0))]; TL=[V(0,.52,.8),V(.02,.76,.82),V(.08,1.0,1.0),V(.02,1.2,1.25),V(-.1,1.22,1.5)]
F=SDF(); sp=curve(SP,40); at=lambda t: sp[int(round(t*39))]
F.ell(ch,(.165,.33,.23),((-.25 if A else 0),0,0)); F.chain([p+V(0,0,-.06) for p in SP],[.1,.1,.075,.07,.1],.06); F.chain([ch+V(0,.2,-.02),at(.62)+V(0,0,-.12),at(.9)+V(0,0,-.09)],[.13,.075,.12],.08); F.ell(at(.95)+V(0,0,-.08),(.14,.18,.13),k=.06)
F.ell(at(.62)+V(0,.0,-.3),(.12,.2,.12),k=.09,op='s')
for a in (-1,1):
    F.chain([at(.12)+V(a*.06,0,-.03),at(.4)+V(a*.075,0,-.05),at(.75)+V(a*.06,0,-.03),at(.98)+V(a*.05,0,-.03)],[.035,.045,.045,.03],.02)
    for i in range(7):
        t=.22+i*.062; p=at(t); q=ch+V(0,(i-3)*.075+.02,0); w=.178*math.sqrt(max(.1,1-((i-3)/5.2)**2)); F.chain([p+V(a*.05,0,-.03),V(a*w,p[1]+.03,(p[2]*.55+q[2]*.45)),V(a*w*.92,q[1]+.02,q[2]-.1),V(a*w*.45,q[1]-.03,q[2]-.2)],[.016,.02,.018,.013],.016)
        F.chain([V(a*w*1.02,p[1]+.068,(p[2]*.55+q[2]*.45)),V(a*w*.95,q[1]+.058,q[2]-.1),V(a*w*.5,q[1]+.01,q[2]-.19)],[.012,.016,.008],.014,op='s')
# neck cords
hb=hd+V(0,.16,.03); F.chain([at(.08),(at(0)+hb)/2+V(0,0,.05),hb],[.1,.085,.08],.06)
for a in (-1,1):
    for i in range(3): F.chain([ch+V(a*(.13-.03*i),-.1-.05*i,.12-.12*i),(ch+hb)/2+V(a*(.1-.02*i),-.03,.06-.07*i),hb+V(a*.06,.0,-.03*i)],[.035,.036,.022],.016)
paws=[]
for (s,e,w,p),side in zip(FL,(-1,1)):
    F.cap(s+V(side*-.01,.02,.1),s+(e-s)*.5,.07,.075,.04,fib=6,amp=.016); F.cap(s+V(0,-.05,0),e,.075,.045,.03,fib=7,amp=.015); F.cap(s+V(0,.14,.0),e+V(0,.03,.02),.06,.035,.03,fib=6,amp=.013); F.ell(e+V(0,.03,.02),.036,k=.02); m=e+(w-e)*.35; F.chain([e,m+V(side*.012,0,0),w],[.042,.052,.028],.02); F.cap(e,w,.028,.022,.012); F.ell(w,.034,k=.015); paws.append((w,p,side))
for (h,k,o_,p),side in zip(HL,(-1,1)):
    F.cap(h+V(0,-.03,.02),k,.105,.05,.05,fib=7,amp=.02); F.cap(h+V(0,.08,0),k+V(0,.07,-.03),.09,.04,.03,fib=6,amp=.016); F.ell(k,.045,k=.02); m=k+(o_-k)*.35+V(0,.02,.0); F.chain([k,m,o_],[.05,.055,.02],.03); F.cap(k,o_,.026,.02,.012); F.ell(o_+V(0,.015,0),.032,k=.015); paws.append((o_,p,side))
cl=[]
for w,p,side in paws:
    b=p+V(0,.05,.06); d=nz(p-w); fw=nz(V(0,-1,0) if p[2]<.1 else V(0,-1,-.35)); F.cap(w,b,.026,.034,.015); 
    for i in range(4):
        u=(i-1.5); x=V(1,0,0); k1=b+fw*.07+x*u*.032+V(0,0,.01); k2=k1+fw*.055+x*u*.01+V(0,0,-.045); F.cap(b+x*u*.018,k1,.022,.02,.012); F.cap(k1,k2,.021,.016,.01); cl.append(sweep([k2-fw*.01,k2+fw*.035+V(0,0,.008),k2+fw*.075+V(0,0,-.03)],[.016,.012,.001],None,10,7))
T=curve(TL,30); F.chain(TL,[.055,.042,.032,.022,.008],.04,n=26)
body=F.mesh(.0105 if FIN else .012)
disp(body,lambda v:(fbm(v*[1,1,1],6,5,2)-.5)*.03+(fbm(v,18,3,3)-.5)*.012)
def flesh(v,n,C):
    low=ss(.45,.1,v[:,2]) if not A else 0*v[:,0]; C=C*(1-.45*low)[:,None]+lin('#23343a')*(.45*low)[:,None]; 
    t=(ss(.56,.7,fbm(v,3.2,4,31))*.75)[:,None]; C=C*(1-t)+lin('#5a4a44')*t   # clinging scraps of drowned pale hide
    return C
dress(body,'#4a4240','#15181b',M.wet,c3='#2c3236',scale=6,s=3,edge=1.05,cav=.92,paint=flesh,spots=.2,grime=.5 if not A else .2,grz=.4)
# ------ head: long angler-jawed skull
def head():
    G=SDF(); G.ell((0,.1,.06),(.135,.19,.125)); G.chain([(0,.02,.07),(0,-.22,.03),(0,-.42,-.01),(0,-.5,-.02)],[.115,.082,.06,.05],.06)
    for a in (-1,1):
        G.chain([(a*.1,.12,.16),(a*.1,-.02,.155),(a*.05,-.14,.1)],[.03,.045,.025],.03); G.chain([(a*.07,-.24,-.0),(a*.14,-.08,.0),(a*.155,.1,.0)],[.03,.036,.03],.03); G.ell((a*.115,-.045,.085),(.05,.075,.045),(0,0,a*.4),k=.02,op='s'); G.ell((a*.045,-.46,.03),(.018,.045,.02),k=.012,op='s'); G.chain([(a*.05,-.15,.075),(a*.045,-.42,.035)],[.014,.012],.012); G.ell((a*.085,-.24,.03),(.03,.1,.02),k=.03,op='s')
    G.ell((0,-.2,-.09),(.055,.34,.055),k=.02,op='s'); te=[]
    for a in (-1,1):
        for i in range(9):
            y=-.5+i*.048; x=.035+.045*ss(-.52,-.1,y); L=(.13,.07,.1,.06,.09,.05,.07,.05,.04)[i]*(1+rnd.uniform(-.15,.15)); q=V(a*x,y,-.045+.004*i); te.append(sweep([q+V(0,0,.02),q+V(a*.012,-.01,-L*.6),q+V(a*.0,.008,-L)],[.015,.01,.001],None,10,7))
    J=SDF(); jt=[]
    for a in (-1,1):
        J.chain([(a*.12,.1,-.0),(a*.11,-.02,-.085),(a*.07,-.25,-.11),(a*.03,-.45,-.1),(0,-.485,-.095)],[.032,.05,.036,.032,.034],.025)
        for i in range(8):
            y=-.47+i*.05; x=.03+.045*ss(-.5,-.1,y); L=(.14,.06,.1,.055,.08,.05,.06,.04)[i]; q=V(a*x,y,-.09); jt.append(sweep([q-V(0,0,.02),q+V(a*.018,-.012,L*.6),q+V(a*.012,.0,L)],[.015,.01,.001],None,10,7))
    J.ell((0,-.2,-.105),(.055,.22,.02),k=.03); g=G.mesh(.0065); j=J.mesh(.0065)
    for q,sd in ((g,1),(j,2)): disp(q,lambda v:(fbm(v,14,5,sd)-.5)*.018+(fbm(v*[1,.3,1],40,3,sd)-.5)*.006)
    def dk(v,n,C): d=np.linalg.norm((np.abs(v)-[.115,-.045,.085])*[1,.8,1],axis=1); C=C*(1-.9*ss(.075,.035,d))[:,None]; m=ss(-.03,-.06,v[:,2])*ss(.07,.04,np.abs(v[:,0])); return C*(1-.75*m)[:,None]
    dress(g,'#dccfae','#94805f',M.bone,c3='#7a4f49',scale=11,s=2,edge=.5,cav=.9,paint=dk); dress(j,'#cdbd99','#7d6b52',M.bone,c3='#6f4643',scale=11,s=4,edge=.5,cav=.9,paint=lambda v,n,C:C*(1-.7*ss(.05,.03,np.abs(v[:,0]))*ss(-.12,-.09,v[:,2]))[:,None]); te=joinall(te); jt=joinall(jt); [dress(q,'#f0e6c8','#a88f5c',M.bone,scale=14,edge=.2,cav=.4) for q in (te,jt)]
    ear=[]
    for a in (-1,1):   # torn fin ears on rays
        for i in range(5): t=i/4; b=V(a*.12,.12+.02*i,.13-.03*i); d=nz((a*(.75+.2*t),.75+.1*t,.95-1.1*t)); ear.append((b,d,.27-.05*t))
    er=joinall([sweep([b,b+d*L*.6+V(0,.02,0),b+d*L+V(0,.06,-.02)],[.012,.008,.002],None,12,7) for b,d,L in ear]); mb=[]
    for a in (0,1):
        R=ear[a*5:a*5+5]
        def fn(u,w): f=u*3.999; i=int(f); k=f-i; P=lambda r:r[0]+r[1]*r[2]*w+V(0,.05*w*w,-.02*w); q=P(R[i])*(1-k)+P(R[i+1])*k; return q-R[2][1]*math.sin(math.pi*k)*.05*w
        s,uv=sheet(fn,37,16); cut(s,(uv[:,1]<.92-.3*np.sin(math.pi*((uv[:,0]*4)%1))-.2*fbm(co(s),12,3,a))&(fbm(co(s),16,3,5)<.66)); thicken(s,.006); mb.append(s)
    dress(er,'#b9a37f','#5a3b3a',M.bone,scale=12); mb=joinall(mb); dress(mb,'#a86a5e','#3f4a50',M.wet,c3='#6f8f86',scale=8,edge=.5); H=[g,te,er,mb]; Jm=[j,jt]
    for q in Jm: v=co(q)-V(0,.08,-.0); setco(q,v@rotm((jaw,0,.04)).T+V(0,.08,0))
    return H+Jm
S=1.0; H=head(); W=lambda p: V(*p)*S@rotm(hr).T+hd
for q in H: xf(q,hd,hr,S)
E=[]
for a in (-1,1): eyeball(M,W((a*.105,-.05,.082)),.019,MI,4); E.append((W((a*.13,-.08,.085)),MI,4)); pt(tuple(W((a*.17,-.1,.09))),.03,MI,.02)
# spines and torn sail
sps=[];R=[]
for i in range(11):
    t=i/10; b=at(.05+.93*t)+V(0,0,.0); L=(.2,.36,.44,.42,.37,.32,.28,.25,.2,.17,.12)[i]*(1+rnd.uniform(-.1,.1)); d=nz((rnd.uniform(-.06,.06),.35+.45*t,1)); 
    R.append((b,d,L)); sps.append(sweep([b-d*.05,b+d*L*.55+V(0,-.015,0),b+d*L+V(0,.05,0)],[.034,.02,.002],None,24,9,ridg=.07,rn=7))
    for a in (-1,1): 
        if i%2: q=b+V(a*.07,.03,-.05); sps.append(sweep([q,q+V(a*.09,.1,.1)*(1.2-.5*t),q+V(a*.11,.2,.14)*(1.2-.5*t)],[.02,.012,.001],None,12,8))
for i in range(5): q=T[6+i*4]; sps.append(sweep([q,q+V(0,.03,.1-.012*i),q+V(0,.07,.13-.012*i)],[.014,.008,.001],None,10,7))
sps=joinall(sps); dress(sps,'#d9c9a2','#6b5140',M.bone,c3='#7d8f7c',scale=9,s=5,edge=.6,paint=lambda v,n,C:C)
def fn(u,w):
    f=u*9.999; i=int(f); k=f-i; P=lambda r:r[0]+r[1]*r[2]*w*.86+V(0,.03*w*w,0); q=P(R[i])*(1-k)+P(R[i+1])*k; return q+V(.02*math.sin(w*5+i),0,-.06*w*math.sin(math.pi*k))
s,uv=sheet(fn,121,26); cut(s,(uv[:,1]<.86-.34*np.sin(math.pi*((uv[:,0]*10)%1))-.32*fbm(co(s),7,3,2))&(fbm(co(s),11,3,5)<.64)); thicken(s,.007); dress(s,'#c0502a','#4a1c16',M.wet,c3='#2a2422',scale=7,edge=.6)
# cinder: glowing seams between the ribs and down the haunches, fire along the spine
cz=P2.ember_('cinder','#ff3204',3.6 if A else 2.6); dg=bpy.context.evaluated_depsgraph_get(); from mathutils.bvhtree import BVHTree; bv=BVHTree.FromObject(body,dg)
def seam(P,w):
    Q=[]
    for p in curve(P,14): h_=bv.find_nearest(Vector(p)); Q.append(np.array(h_[0])+np.array(h_[1])*.002)
    P2.sweep(Q,[.001,w,w*.8,w*1.1,w*.7,w,.001] if 0 else [w*.55*(.25+.9*abs(math.sin(i*2.3+P[0][1]*40))**1.5)*(1-abs(i/6.5-1)**3) for i in range(14)],cz,k=7,n=40)
for a in (-1,1):
    for i in range(6):
        t=.24+i*.068; p=at(t); seam([p+V(a*.12,.04,-.04),V(a*.24,p[1]+.06,p[2]-.14),V(a*.22,p[1]+.05,p[2]-.27)],.012)
    (h0,k0,o0,p0)=HL[0 if a<0 else 1]; seam([h0+V(a*.14,.02,.06),h0*.5+k0*.5+V(a*.12,.05,0),k0+V(a*.07,.05,.02)],.013); seam([h0+V(a*.12,.12,.0),h0*.6+k0*.4+V(a*.1,.14,0)],.01); (s0,e0,w0,p0)=FL[0 if a<0 else 1]; seam([s0+V(a*.1,.02,.06),s0*.5+e0*.5+V(a*.1,.05,0)],.012)
P2.GL.clear()
for i,t in enumerate((.12,.3,.48,.66,.84)):
    b=at(t)+V(0,.03,.06); P2.flame(b,(.42,.52,.5,.42,.34)[i]*(1.25 if A else 1),.1,'#ff5a18',3.4,20+i,(0,.55),core='#ffc060',n=5,light=.55,halo=.35)
b=T[-1]; P2.flame(b,.34,.075,'#ff5a18',3.4,31,(0,.3),core='#ffc060',light=.5,halo=.4)
for p_,r_,c_,s_ in P2.GL: E.append((np.array(p_),CI,r_*s_*62))
# rusted collar, broken chain
cn=(at(0)+hb)/2+V(0,.0,.0); ax=nz(hb-at(0)); u=nz(np.cross(ax,(1,0,0))); w=np.cross(ax,u); r=.135; ring=[cn+r*(math.cos(t)*u*1.05+math.sin(t)*w) for t in np.linspace(0,2*math.pi,18)]; col=[sweep([q+ax*o_ for q in ring],.02,None,60,8,flat=1.5) for o_ in (-.022,.022)]
lo=min(ring,key=lambda q:q[2]); pr=lo.copy(); dr=V(.0,.0,-1) if not A else nz((.1,.7,-.75))
for i in range(6):
    c=pr+dr*.05; o_=V(1,0,0) if i%2 else nz(np.cross(dr,(1,0,0))); col.append(sweep([c+dr*math.cos(t)*.043+o_*math.sin(t)*.026 for t in np.linspace(0,2*math.pi,13)],.0105,None,26,7)); pr=pr+dr*.062
col=joinall(col); disp(col,lambda v:(fbm(v,20,3,3)-.5)*.01); dress(col,'#8b8d88','#4a4643',M.iron,c3='#a8542a',scale=12,edge=1)
# three turns of mint rope: whose dog it is
mr=[rope([cn+ax*o_+(r+.035)*(math.cos(t)*u*1.05+math.sin(t)*w) for t in np.linspace(0,2*math.pi,26)],.034) for o_ in (-.07,.0,.07)]; mr.append(rope([cn+(r+.04)*w*1.0+V(0,0,.02),cn+w*(r+.09)+V(0,.1,-.12),cn+w*(r+.07)+V(0,.16,-.34)],.026)); dress(joinall(mr),'#8ff0e2','#2f9c90',M.rope,scale=9,s=4,edge=.4); E.append((cn+V(0,.08,.1),MI,11)); pt(tuple(cn+V(-.35,.3,.3)),.7,MI,.05)
bn=barnacles(body,[(at(.93)+V(.12,.0,-.05),.15),(at(.93)+V(-.13,.0,-.08),.14),(at(.1)+V(-.13,0,-.1),.1),(FL[0][0]+V(-.07,0,.0),.09)],14,(.014,.036),3); paint_barn(bn,M)
k=[kelp(at(.55)+V(-.08,0,-.02),.42,.03,3),kelp(at(.7)+V(-.08,0,-.02),.36,.024,4),kelp(at(.3)+V(-.12,0,-.02),.3,.024,8),kelp(T[14],.35,.026,6)]; dress(joinall(k),'#3a3a30','#14201c',M.kelp,scale=8,s=1,edge=.6)
n='m_hound'+('_a' if A else ''); shot(n,E,2.72,samples=14 if FIN else 12,ss_=2 if FIN else 1,deg=128,dest=n if FIN else None,cx=-.12 if not A else -.06,foot=.129 if not A else .105)
