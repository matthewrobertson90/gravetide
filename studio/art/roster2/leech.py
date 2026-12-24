from r2 import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(23); C='#ff7a5a'
    linen=M('linen','#f8f1e0','#aaa695','#7d8a6c',.2,.65,0,5,.4,streak=.3,streakc='#8d8872',edge=.5,edgec='#fffaf0',wet=.2); dress=M('dress','#6d8296','#26323f','#5a6a50',.3,.6,0,6,.45,streak=.4,streakc='#b4bcc0',edge=.7,wet=.3); skin=M('skin','#c9cfbe','#74867f','#7a5a6c',.28,.38,0,8,.4,wet=.7,sss=.18); nail=M('nail','#4a463c','#211f1a',None,0,.3,0,9,.2); bone=M('bone','#f2e4c2','#a88f66',None,0,.3,0,7,.3,wet=.5); setbone(bone); hairm=M('hair','#5a3a2c','#1a100e',None,0,.3,0,9,.4,wet=.8,edge=.8,edgec='#cba98a')
    L1=M('l1','#6b4a34','#1c1210','#9a5a2a',.35,.22,0,5,.4,wet=1,edge=.6,edgec='#e0b890',sss=.05); L2=M('l2','#4f5636','#151a12','#a86a2e',.35,.22,0,5,.4,wet=1,edge=.6,edgec='#cfd0a0',sss=.05); L3=M('l3','#7a3a3c','#22100f','#4f4a30',.35,.2,0,5,.4,wet=1,edge=.6,edgec='#f0b8a0',sss=.08); LM=[L1,L2,L3]; suck=M('suck','#ff8a70','#a83a30',None,0,.2,0,9,.2,wet=1,edge=.5,emit='#ff4a2a',es=.5 if not at else .9); enam=M('enam','#f4f4ec','#c2ccc8','#5a4a3a',.14,.12,0,5,.2,wet=1,edge=.3); blue=M('blue','#3f6f96','#1c3a55',None,0,.15,0,9,.1,wet=1,edge=.6); brass=M('brass','#d9a64c','#5f3f1a','#3f8a78',.35,.3,.8,9,.4,edge=.9,edgec='#ffe9b0'); thr=M('thr','#c8483a','#6b1c18',None,0,.7,0,12,.3); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); water=M('water','#6a3a30','#1c1010',None,0,.05,0,5,.1,wet=1,edge=0)
    UP=pivot((0,-.1,1.0),34,-11,-8) if at else pivot((0,0,1.0),3,0,0); X=lambda p:UP@V(p); XD=lambda d:(UP.to_3x3()@V(d))
    # below the waist she is leeches: a skirt of them, fat and wet, treading the floor
    k=0
    for ring,(n,r0,r1,rad) in enumerate(((8,.12,.3,.12),(12,.22,.5,.125),(12,.3,.68,.108))):
        for i in range(n):
            a=(i+.5*ring)/n*6.283+R_.uniform(-.08,.08); s,c=math.sin(a),-math.cos(a); q=R_.uniform(.88,1.12); lift=R_.random()<.5 and ring>0; z1=.05 if not lift else R_.uniform(.14,.4)*(1.25 if at else 1); w=R_.uniform(-.09,.09); lean=(.1*c-.1 if at else 0)
            P=[(s*r0*.7,c*r0*.6,1.12),(s*(r0+.1),c*(r0+.08),.98-.05*ring),(s*(r0+.18)*q+w,c*(r0+.14)*q+lean*.3,.62-.06*ring),(s*r1*.95*q-w,c*r1*.85*q+lean*.6,.26),(s*r1*1.05*q,c*r1*.95*q+lean,.075),(s*(r1+.12)*q+w*.6,c*(r1+.1)*q+lean,z1)]
            leech(P,rad*R_.uniform(.88,1.15),LM[k%3],suck,k,None,1.15 if lift else 0); k+=1
    with grp(UP):
        q=fuse([ell((0,0,1.24),(.2,.165,.2)),ell((0,-.02,1.5),(.25,.2,.2)),ell((0,.02,1.62),(.24,.16,.12))],None,.025,3); paint(q,dress)
        robe([(1.72,.17,.14,0,0),(1.62,.3,.21,0,0),(1.42,.28,.235,0,-.01),(1.2,.225,.19,0,0),(1.06,.33,.27,0,0),(.96,.38,.31,0,0)],dress,12,.03,6,.12,0,14,nu=380,nv=100)
        robe([(1.8,.1,.1,0,-.0),(1.73,.17,.14,0,-.0),(1.69,.21,.17,0,-.01)],linen,6,.01,3,0,0,nu=160,nv=24); torus((0,-.02,1.19),.235,.03,linen,(0,0,1),s=(1,.86),k=8,n=36)
        # bib and long apron, thrown over the mass
        def bib(A,B): x=(A-.5)*(.34+.06*np.cos(B*6.2)+.06*B); return np.stack([x,-.238-.03*np.cos(x*6)-.02*np.sin(B*3)+.012*np.sin(x*40)*(np.abs(A-.5)*2)**2+.008*np.sin(B*30)*(np.abs(A-.5)*2)**3,1.6-.42*B+.012*np.cos(x*30)*(1-B)],-1)
        sheet(bib,24,24,linen,False,None,.014); [sweep([(s*.15,-.24,1.6),(s*.17,-.14,1.72),(s*.13,.1,1.7)],.028,linen,flat=(.25,1),up=(0,-.3,1)) for s in (-1,1)]
        # the stitched mark on the bib: a drop over a level line
        sweep([(-.05,-.283,1.36),(0,-.29,1.36),(.05,-.283,1.36)],.009,thr,k=6); sweep([(0,-.288,1.52),(-.035,-.287,1.44),(0,-.29,1.405),(.035,-.287,1.44),(0,-.288,1.52)],.0085,thr,k=6,n=30)
    def ap(A,B):
        a=(A-.5)*(1.35+.02*B); r=np.interp(B,[0,.12,.5,1],[.25,.41,.62,.74]); f=.035*np.sin(a*7+1)*ss(.05,.6,B)+.018*np.sin(a*15+2)*B; p0=np.array(X((0,0,1.19))); x=np.sin(a)*(r+f); y=-np.cos(a)*(r+f)*.9; z=-1.0*B*.98; w=1-ss(0,.35,B); return np.stack([x+p0[0]*w,y+p0[1]*w-(.12*np.sin(B*3.1) if at else 0),p0[2]+z*(p0[2]-.14)/.98-.02],-1)
    ao=sheet(ap,110,70,linen,False,lambda A,B:B<1-.1*np.clip(fbm(np.stack([A*7,A*0,A*0],-1),3,5)+.5,0,1.2),.014); 
    for i in range(5): # leeches that have climbed the apron
        A,B=[(.3,.3),(.72,.42),(.42,.62),(.62,.75),(.2,.72)][i]; p=lambda a,b:ap(np.array([a]),np.array([b]))[0]+np.array([0,-.035,0]); leech([p(A,B),p(A+.03,B+.07),p(A-.02,B+.14),p(A+.02,B+.2)],.036,LM[i%3],None,i,None,0,50)
    # head: a kind closed-eyed smile, leeches at the temples, winged cap
    with grp(UP):
        hc=V((0,-.06,1.98)); sweep([(0,.02,1.7),hc+V((0,.03,-.1))],[.075,.06],skin); HM=pivot(hc,-34 if at else 4,-9 if not at else 9,-4)
        with grp(HM):
            mth=glow('#ff5a34',4); head(hc,skin,1.32,.86,.85,1.05,.75,1.5 if at else 0,.1,lid=.98 if not at else .0,eye='#ff7a5a',lit=9 if at else .2,eyecol='#ff9a70' if at else '#b9bdae',mouthdark=mth if at else None)
            if at: [GL.append((hc+V((s*.05,-.16,.01)),.15,C,.95)) for s in (-1,1)]; GL.append((hc+V((0,-.16,-.13)),.16,C,.8)); [leech([hc+V((x*.5,-.1,-.13)),hc+V((x,-.2,-.15)),hc+V((x*2.2,-.33,-.19+.05*abs(x)*10)),hc+V((x*3+.02,-.42,-.12))],.032,LM[j],suck,j,None,1.3,50) for j,x in enumerate((-.035,.005,.045))]
            else: sweep([hc+V((-.062,-.112,-.083)),hc+V((-.035,-.138,-.103)),hc+V((0,-.15,-.108)),hc+V((.035,-.138,-.103)),hc+V((.062,-.112,-.083))],[.002,.008,.01,.008,.002],M('lip','#b8564a','#6b241f',None,0,.25,0,9,.1,wet=1),k=8); [sweep([hc+V((s*.022,-.138,.004)),hc+V((s*.05,-.15,-.008)),hc+V((s*.08,-.124,.004))],[.003,.0055,.003],hairm,k=7) for s in (-1,1)]
            cap=fuse([ell(hc+V((0,.04,.06)),(.15,.16,.145)),ell(hc+V((0,.09,-.06)),(.13,.1,.13))],None,.012,3); cut(cap,ell(hc+V((0,-.15,-.045)),(.127,.16,.16))); disp(cap,.02,.05); paint(cap,hairm)
            for s in (-1,1): leech([hc+V((s*.135,-.06,.06)),hc+V((s*.17,-.09,-.02)),hc+V((s*.15,-.1,-.11)),hc+V((s*.165,-.08,-.2)),hc+V((s*.15,-.08,-.27))],.03,LM[1 if s>0 else 2],None,s+4,None,0,60)
            # starched cap: a crown band and two great folded wings
            def wing(A,B,s): # A along the wing, B across the fold
                sp=np.sin(A*np.pi*.5); x=s*(.03+.66*A); z=.2+.13*np.sin(A*2.9)+.05*A+(.16*(1-.2*A))*np.abs(B*2-1)**1.3; y=.02+(B-.5)*(.4+.1*np.sin(A*3.1))-.06*A; dr=-.15*A**3; return np.stack([hc.x+x,hc.y+y,hc.z+z*.92+dr],-1)
            for s in (-1,1): sheet(lambda A,B,s=s:wing(A,B,s)+.008*fbm(np.stack([A*5,B*5,A*0+s],-1),3,4)[...,None],40,24,linen,False,None,.018); [sweep([tuple(q) for q in wing(np.linspace(0,1,14),np.full(14,b),s)],.011,linen,k=7,n=40) for b in (0.,1.)]; sweep([tuple(q) for q in wing(np.full(12,1.),np.linspace(0,1,12),s)],.011,linen,k=7,n=40)
            lathe(rotM(hc+V((0,.01,.09)),-10,0,0),[(0,.158),(.02,.165),(.09,.16),(.11,.15)],linen,60,24,.014,lambda A,z:.004*np.sin(A*50)); ell(hc+V((0,.03,.17)),(.135,.13,.075),linen); sweep([hc+V((-.02,-.142,.14)),hc+V((0,-.146,.17)),hc+V((.02,-.142,.14)),hc+V((0,-.146,.115)),hc+V((-.02,-.142,.14))],.007,thr,k=6)
            [sweep([hc+V((s*.13,.03,.08)),hc+V((s*.19,.08,-.1)),hc+V((s*.21,.08,-.32)),hc+V((s*(.25+.1*at),.06,-.5))],[.03,.045,.05,.04],linen,n=40,flat=(.14,1),up=(s,-.6,0),lump=.25,seed=s+3) for s in (-1,1)]
    # six arms, the lower ones where no arm should be
    if at: AR=[(-1,1.6,(-.66,-.5,1.84),(-.84,-.98,1.98)),(1,1.6,(.42,-.5,1.9),(.6,-.95,2.05)),(-1,1.46,(-.74,-.55,1.4),(-.94,-1.05,1.44)),(1,1.46,(.62,-.45,1.38),(.96,-.8,1.46)),(-1,1.32,(-.6,-.68,.98),(-.62,-1.15,.92)),(1,1.32,(.52,-.6,1.0),(.42,-1.1,.95))]
    else: AR=[(-1,1.6,(-.5,-.02,1.42),(-.17,-.36,1.68)),(1,1.6,(.58,.0,1.62),(.74,-.22,1.96)),(-1,1.46,(-.55,-.1,1.12),(-.25,-.55,1.1)),(1,1.46,(.55,-.1,1.12),(.27,-.55,1.1)),(-1,1.34,(-.68,.02,1.12),(-.82,-.16,.76)),(1,1.34,(.66,.02,1.02),(.8,-.14,.68))]
    for i,(s,z,e,w) in enumerate(AR):
        sh=X((s*(.25-.03*(i//2)),-.0,z)); e,w=V(e),V(w); r=(.085,.078,.07)[i//2]; sweep([sh,e,w],[.055,.046,.032],skin,lump=.08); sleeve([sh+(sh-e)*.12,sh.lerp(e,.35),sh.lerp(e,.85),e.lerp(w,.12)],[r*1.1,r*1.45,r*1.35,r*.9],dress,8,.025,.03,3+i,0,nu=150,nv=56); cuff(e,w,.02,.3,r*.95,r*.98,linen,None,.016)
        if at: d=V((w-e).normalized()+V((0,-.5,.12))); pn=V((-s*.1,-.1,-1)) if i<4 else V((0,-.3,1)); hand(w,d,pn,skin,1.3,.36,nail,.75,s*(1 if i<4 else -1),r=.82)
        elif i==0: hand(w,(.42,-.2,.75),(.6,.6,-.2),skin,1.05,.5,nail,.05,-1,curls=[.02,1.25,1.35,1.4],r=.8)
        elif i==1: hand(w,(.1,-.1,1),(-.4,-1,.1),skin,1.1,.18,nail,.5,-1,r=.8)
        elif i in (2,3): hand(w,(-s*.55,-.7,.1),(-s*.1,.0,1),skin,1.1,.45,nail,.3,-s,r=.82)
        else: hand(w,(s*.05,-.25,-1),(-s*1,-.3,0),skin,1.1,.42,nail,.5,s,r=.82)
        if at and i in (0,1,3,4): dd=(w-e).normalized(); leech([e.lerp(w,.3)+V((0,-.02,-.09)),w+dd*.05+V((s*.05,-.03,-.13)),w+dd*.22+V((s*.12,-.05,-.13)),w+dd*.36+V((s*.1,-.05,-.03))],.062,LM[i%3],suck,i+9,None,1.3,70); GL.append((w+dd*.4+V((s*.1,-.08,-.02)),.12,C,.45))
    # enamel basin
    bp=V((0,-.68,1.13)) if not at else V((0,9,.66)); bm=rotM(bp,8,0,0); at or lathe(bm,[(-.09,.02),(-.09,.13),(-.07,.17),(.0,.235),(.02,.262)],enam,80,50,.014); at or lathe(bm,[(.012,.25),(.024,.272),(.03,.262)],blue,80,14,.012)
    if not at:
        with grp(bm):
            sweep([(0,0,-.03),(0,0,-.018)],[.2,.205],water,k=30,n=4)
            leech([(-.12,.02,-.02),(-.06,-.08,.05),(.04,-.14,.05),(.1,-.22,.06),(.12,-.29,-.02),(.11,-.3,-.16)],.045,L1,suck,3,None,1.1,70); leech([(.12,.04,-.03),(.03,.02,.06),(-.08,.0,.04),(-.14,-.05,-.03)],.042,L3,None,4,None,0,60); leech([(-.1,.1,-.02),(-.16,.04,.09),(-.24,-.02,.06),(-.3,-.04,-.06)],.036,L2,suck,5,None,1.1,60)
    if not at: # glass thermometer held up like a candle
        w=V(AR[1][3]); GL.append((w+V((.03,-.1,.3)),.0001,C,0))
    barnacles(ao,16,.024,barn,lambda p,n:p[2]<.5 and n[1]<0,3,3,.0)
    finish('leech',pose,3.3,1.38,15,cx=-.1,k=1.05)
if sys.argv[1]=='P': post('leech',.9)
else: build(sys.argv[1])
