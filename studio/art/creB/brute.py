from lib import *
def build(pose):
    start(); at=pose=='a'
    skin=M('skin','#6f8f92','#24434c','#4c5a3a',.4,.46,0,2.6,.7,wet=.6,sss=.08,top='#93a58e',topamt=.06,streak=.3,edge=.55)
    belly=skin; iron=M('iron','#7a4a30','#3a2620','#a5572b',.55,.6,.55,6,.7,edge=.8,streak=.25,top='#7d8f86',topamt=.15,edgec='#e8c9a0'); dk=M('dk','#57636a','#232c31','#7a3f24',.4,.42,.8,8,.5)
    barn=M('barn','#cfcdb8','#7f8b80','#5b7268',.35,.7,0,16,.5,edge=.7); rp=M('rope','#a58a5c','#54432c',None,0,.85,0,20,.6); lea=M('lea','#4b3526','#1d1512',None,0,.5,0,8,.5,wet=.3); clo=M('clo','#5b3038','#22161d','#2f3d38',.4,.85,0,6,.5,streak=.2); klp=M('kelp','#5f7a35','#23351f',None,0,.35,0,7,.3,wet=.6); bone=M('bone','#dccba2','#85714d',None,0,.5,0,8,.4)
    S=[-1,1]; lean=-.16 if at else 0
    # anchor arm is OUR left (-x); in attack it is hauled overhead and the brute crouches
    D=V((.06,-.04,-.16)) if at else V((0,0,0)); tw=.1 if at else 0
    shL,shR=V((-.74,.06+tw,1.62+.1*at))+D,V((.74,.06-tw,1.6-.06*at))+D
    if at: elL,wrL=V((-1.12,.02,1.86)),V((-.98,-.2,2.22)); elR,wrR=V((1.12,-.28,1.1)),V((.98,-.74,1.02))
    else: elL,wrL=V((-1.12,-.06,1.14)),V((-.98,-.42,.8)); elR,wrR=V((1.12,-.02,1.12)),V((1.02,-.32,.7))
    E=lambda p,q,rot=(0,0,0):ell(V(p)+D,q,None,rot)
    parts=[E((0,.12,1.5),(.62,.42,.46)),E((0,.3,1.84),(.64,.36,.32)),E((0,-.06,1.05),(.46,.4,.4)),E((0,.02,.75),(.42,.34,.26)),
      E((-.27,-.3,1.42),(.31,.16,.2),(0,.25,.15)),E((.27,-.3,1.42),(.31,.16,.2),(0,-.25,-.15)),E((-.42,.16,1.98),(.32,.3,.2)),E((.42,.16,1.96),(.32,.3,.2)),E((0,-.16,1.7),(.15,.2,.16)),E((-.43,-.02,1.18),(.16,.26,.3)),E((.43,-.02,1.18),(.16,.26,.3))]
    for q in range(3): parts+=[E((s_*.13,-.4+.02*q,1.2-.16*q),(.12,.09,.075)) for s_ in S]
    for sh,e,w in ((shL,elL,wrL),(shR,elR,wrR)):
        ud=(e-sh).normalized(); fd=(w-e).normalized(); fr=V((0,-1,0)); parts+=[ell(sh+V((0,0,.04)),(.35,.34,.31)),ell(sh-ud*-.12+fr*.12,(.24,.2,.24)),sweep([sh,sh.lerp(e,.5),e],[.2,.2,.15],k=20),ell(sh.lerp(e,.55)+fr*.09,(.17,.16,.23)),ell(sh.lerp(e,.6)-fr*.1,(.16,.15,.22)),sweep([e,e.lerp(w,.3),e.lerp(w,.65),w],[.16,.235,.2,.14],k=20),ell(e.lerp(w,.3)+fr*.07+V((.06*(1 if e.x>0 else -1),0,.04)),(.17,.15,.2))]
    st=.14 if at else 0
    for s in S: f=(-.12 if s<0 else .1)*(1+at); hp=V((s*.24,.02,.74))+D; kn=V((s*(.34+st),-.1+f*.7,.44)); parts+=[sweep([hp,kn.lerp(hp,.45),kn],[.25,.25,.17],k=20),ell(kn+V((0,-.05,.02)),(.15,.12,.13)),sweep([kn,kn+V((0,.03,-.15)),(s*(.36+st),.0+f,.1)],[.16,.18,.13],k=20),ell((s*(.36+st),-.09+f,.075),(.17,.23,.085))]
    b=fuse(parts,skin,.021,4); disp(b,.035,.3); disp(b,.03,.1); disp(b,.012,.035)
    for s in S:
        f=(-.12 if s<0 else .1)*(1+at)
        for i in range(3): c=V((s*(.36+st)+(i-1)*.1,-.28+f+abs(i-1)*.03,.055)); sweep([c+V((0,.04,.01)),c+V((0,-.03,.012)),c+V((0,-.085,-.025))],[.05,.045,.012],bone)
    # tiny head thrust out from under the hump: dark scalp, ember eyes, huge tusked underjaw
    hd_=M('head','#3f5a5c','#142a30','#4c5a3a',.35,.42,0,7,.6,wet=.5,edge=.6); hz=1.73; hy=-.5; h=V((0,hy,hz))+D; j=-.05 if at else 0
    q=fuse([ell(h,(.135,.15,.13)),ell(h+V((0,-.1,.045)),(.13,.055,.035)),ell(h+V((0,-.13,-.02)),(.035,.05,.04)),*[ell(h+V((s*.09,-.06,-.045)),(.055,.07,.04)) for s in S]],hd_,.011,2); cut(q,*[ell(h+V((s*.058,-.155,.003)),(.036,.05,.022),rot=(0,s*.35,0)) for s in S]); paint(q,hd_); disp(q,.012,.03)
    q=fuse([sweep([h+V((-.13,-.02,-.05)),h+V((-.115,-.12,-.13+j)),h+V((0,-.19,-.15+j)),h+V((.115,-.12,-.13+j)),h+V((.13,-.02,-.05))],[.045,.055,.065,.055,.045]),ell(h+V((0,-.08,-.15+j)),(.1,.1,.045))],hd_,.012,2); disp(q,.015,.04)
    for s in S: sweep([h+V((s*.085,-.17,-.12+j)),h+V((s*.115,-.225,-.05+j)),h+V((s*.1,-.225,.045+j))],[.03,.026,.003],bone,k=10)
    for i in range(6): x=(i-2.5)*.027; sweep([h+V((x,-.205+abs(x)*.3,-.125+j)),h+V((x,-.215+abs(x)*.3,-.065+j+.012*(i%2)))],[.014,.004],bone,k=6)
    ell(h+V((0,-.13,-.075+j*.4)),(.075,.03,.03),M('maw','#2a1012','#120608',None,0,.4)); eyes([h+V((s*.058,-.125,.003)) for s in S],.021,'#ff8a3c',30,1.25,.35)
    barnacles(q,8,.022,barn,lambda p,n:n[2]<.2,3,6,-1)
    # chain slung from the shoulder plate
    chain([V((-.5,-.28,1.66))+D,V((-.25,-.55,1.32))+D,V((.12,-.58,1.24))+D,V((.5,-.4,1.52))+D],.042,dk)
    # hull plates and barnacle reef on the hump
    for i in range(3): 
        c=V((.68+.06*i,.0-.09*i,1.97-.13*i))+D; q=ell(c,(.3-.02*i,.3,.09),dk,(.25,.55+.22*i,-.1)); disp(q,.02,.1); rivets([c+V((math.cos(a)*.24,math.sin(a)*.25-.03,.03-math.cos(a)*.17)) for a in np.linspace(2.6,5.8,6)],.02,iron)
    barnacles(b,120,.075,barn,lambda p,n:p[2]>1.55+D.z and n[2]>.0 and (p[0]<.45) and not(abs(p[0])<.2 and p[1]<-.2),1,1.6,-.25); barnacles(b,70,.035,barn,lambda p,n:p[2]>1.2 and p[0]<.3 and n[1]<.3,2,2.4,.12); barnacles(b,60,.04,barn,lambda p,n:p[2]<1.2 and p[2]>.1 and n[1]<.4,3,2.6,.25)
    for i,(x,y,z,h) in enumerate([(-.5,.25,1.98,.34),(-.28,.3,2.04,.42),(-.72,.2,1.94,.26),(-.05,.33,2.08,.3)]):
        x,y,z=x+D.x,y+D.y,z+D.z+.03; h*=1.15 # dead-coral spines
        for j in range(4): a=j*1.9+i; sweep([(x,y,z-.08),(x+math.cos(a)*.05,y,z+h*.4),(x+math.cos(a)*.16-.03,y+math.sin(a)*.05,z+h*(1-.13*j))],[.045,.032,.008],M('cor','#c9604a','#6b2b2c',None,0,.6,0,12,.5) if i==j==0 else bpy.data.materials['cor'],k=9,lump=.3)
    # skirt, belt, kelp
    robe([(.88+D.z,.47,.39,D.x,D.y-.02),(.7+D.z,.5,.42,D.x,D.y-.02),(.42+D.z*.6,.54,.44,0,-.02),(.2,.56,.45,0,-.02)],clo,12,.06,4,.65,.1,8,nv=90); wrap(V((0,-.02,.86))+D,(0,0,1),.47,.035,rp,3,(1,.86)); sk=fuse([ell(V((0,-.47,.8))+D,(.09,.07,.1)),ell(V((0,-.5,.72))+D,(.06,.05,.05))],None,.012,2); cut(sk,*[ell(V((s*.036,-.55,.8))+D,(.024,.04,.024)) for s in S]); paint(sk,bone)
    for i in range(16): a=random.Random(i).uniform(-1.9,1.9); kelp(V((math.sin(a)*.49,-.03-math.cos(a)*.42,.84))+D,random.Random(i).uniform(.25,.55),klp,.035,i)
    for i in range(9): r=random.Random(i+50); kelp(V((r.uniform(-.55,.55),-.3,1.56-r.random()*.1))+D,r.uniform(.2,.42),klp,.028,i+50)
    # free hand
    d=(wrR-elR).normalized(); hand(wrR-d*.06,(V((-.25,-.8,.35)) if at else V((-.15,-.5,-1))),(V((-.7,.1,-.5)) if at else V((-.55,.85,-.3))),skin,1.75,.45 if at else .42,None,.55 if at else .3,-1 if at else 1,r=1.75); wrap(wrR-d*.12,d,.18,.03,rp,4)
    # ANCHOR fused to the other arm
    d=(wrL-elL).normalized()
    if at: ax=V((.5,-.1,.62)).normalized(); 
    else: ax=V((-.02,-.16,-1)).normalized()
    side=V((1,0,0)); side=(side-ax*side.dot(ax)).normalized(); base=wrL-ax*.12; L=.76 if not at else .74; end=base+ax*L; W=.52
    sweep([base-ax*.12,base+ax*.2,end+ax*.04],[.1,.095,.125],iron,n=20,k=8,lump=.12,up=side)
    arc=[]
    for t in np.linspace(-1,1,13): arc.append(end+side*(math.sin(t*1.25)*W)-ax*((1-math.cos(t*1.25))*W*.95))
    sweep(arc,[.045,.08,.095,.105,.112,.12,.135,.12,.112,.105,.095,.08,.045],iron,n=50,k=10,flat=(1,.9),lump=.14)
    for s in S: # flukes
        i=0 if s<0 else -1; j=2 if s<0 else -3; t=(arc[i]-arc[j]).normalized(); out=(side*s*.8+ax*.5).normalized(); nn=ax.cross(side); c=arc[i]; v=[c+t*.24,c-t*.08+out*.19,c-t*.16,c-t*.05-out*.22]; vs=[q+nn*.045 for q in v]+[q-nn*.035 for q in v]; o=mesh([tuple(q) for q in vs],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],iron,np.zeros((8,2)),False); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=4,use_grid_fill=True); bm.to_mesh(o.data); bm.free(); disp(o,.03,.08)
    st_=base+ax*.1; nn=ax.cross(side); sweep([st_-nn*.26,st_,st_+nn*.26],[.045,.055,.045],M('wood','#7a5b3c','#33241a',None,0,.8,0,9,.7),lump=.2); 
    wrap(wrL-ax*.02,(d+ax*.4),.18,.034,rp,5); chain([wrL+V((.05,-.18,.05)),base+ax*.3+nn*-.1+side*.1,base+ax*.42-nn*.05-side*.1,end-ax*.08+side*.12-nn*.1],.036,dk)
    ob=bpy.data.objects.new('x',None)
    for i in range(5): r=random.Random(i+90); q=arc[r.choice([1,3,4,8,9,11])]; kelp(q,r.uniform(.15,.35),klp,.025,i+90)
    for o in [o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==iron and len(o.data.vertices)>400][:2]: barnacles(o,26,.035,barn,None,5,4,.1)
    finish('brute',pose,3.0,1.36,16,cx=-.05,k=.85)
if __name__=='__main__':
    for p in ('ia' if len(sys.argv)<2 or sys.argv[1] not in 'ia' else sys.argv[1]): build(p)
