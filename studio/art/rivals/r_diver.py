from rl import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(12)
    can=M('can','#8f8a62','#3a3b2c','#4d6a4a',.45,.7,0,4,.55,streak=.55,streakc='#c9c3a0',edge=.6,wet=.2); cop=M('cop','#4fa58e','#1a4a46','#b8743a',.62,.33,.55,3.5,.5,edge=1,edgec='#ffcf96',streak=.35,streakc='#a9dcc6',wet=.25); brass=M('brass','#d3a04a','#5a3b18','#3f8a78',.45,.32,.75,9,.5,edge=.9,edgec='#ffe9b0'); lead=M('lead','#7d8a90','#2d363b','#b8b9a4',.35,.5,.5,6,.5,edge=.9); lea=M('lea','#6a4329','#26150d',None,0,.45,0,8,.5,wet=.35,edge=.9); rub=M('rub','#3c4346','#14191b','#6a7a6a',.35,.5,0,8,.4,wet=.3,edge=.8); rp=M('rope','#c2a368','#5d4a2e',None,0,.85,0,20,.6); iron=M('iron','#6b767a','#23292d','#9a4a26',.5,.38,.8,8,.5,edge=1); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); klp=M('kelp','#6d8a3a','#25371f',None,0,.35,0,7,.3,wet=.6); steel=M('steel','#8f9ca0','#3a454a','#8a4a2a',.2,.35,.8,7,.4,edge=1,edgec='#f0fafa'); red=M('red','#c04a35','#5a1c1a',None,0,.6,0,10,.4)
    UP=(Matrix.Translation((0,0,-.08))@pivot((0,0,1.0),14,-10,8)) if at else pivot((0,0,1.0),3,2,0); X=lambda p:UP@V(p)
    # legs: thick canvas with straps, lead boots
    for s in (-1,1):
        x=s*(.24+.1*at); y=(-.3 if s<0 else .2)*at-.03; q=fuse([sweep([(s*.17,.02,1.02),(x*.98,y*.6-.04,.62),(x,y+.02,.26)],[.235,.2,.165])],None,.025,2); disp(q,.09,.16); disp(q,.035,.06); paint(q,can)
        for i,z in enumerate((.36,.5)): sweep([(x+math.sin(a)*(.182+.01*i),y+.0-math.cos(a)*(.182+.01*i),z+.015*math.sin(a)) for a in np.linspace(0,6.28,24)],.024,lea,flat=(1.1,.35),up=(0,0,1),k=8); box((x-.03,y-.19,z),(.055,.02,.06),brass,bev=.005,dmg=.003)
        with grp(rotM((x,y,0),0,0,12*s)):
            q=fuse([sweep([(0,.0,.3),(0,.0,.16)],[.15,.15]),ell((0,-.12,.11),(.14,.2,.1))],None,.018,3); paint(q,lea); box((0,-.08,.035),(.3,.5,.07),lead,bev=.02,dmg=.01,seed=s+4); q=ell((0,-.22,.1),(.148,.125,.105),brass); [sweep([(k*.145,-.02+.08*j,.05),(k*.15,-.02+.08*j,.16)],.012,brass,k=6,n=4) for k in (-1,1) for j in (0,1)]; sweep([(-.15,.02,.2),(0,-.16,.215),(.15,.02,.2)],.022,lea,flat=(.4,1.2),up=(0,-1,0))
    with grp(UP):
        q=fuse([ell((0,.03,1.5),(.44,.33,.42)),ell((0,.03,1.12),(.41,.32,.26)),ell((-.3,.03,1.72),(.24,.22,.2)),ell((.3,.03,1.72),(.24,.22,.2))],None,.03,3); disp(q,.1,.2); disp(q,.04,.07); paint(q,can)
        # weight harness and belt
        for z in (1.1,1.19): sweep([(math.sin(a)*.435,.03-math.cos(a)*.35,z) for a in np.linspace(0,6.28,30)],.03,lea,flat=(1.4,.35),up=(0,0,1),k=8)
        for i in range(7): a=-1.35+i*.45; box((math.sin(a)*.45,.03-math.cos(a)*.375,1.13),(.13,.07,.16),lead,(0,0,a),.012,.008,i+5)
        for s in (-1,1): sweep([(s*.14,-.33,1.2),(s*.17,-.38,1.45),(s*.22,-.34,1.72)],.03,lea,flat=(.35,1.3),up=(0,-1,0),k=8)
        box((0,-.41,1.42),(.34,.09,.27),lead,(-.05,0,.02),.025,.012,3); [ell((x,-.465,1.42+z),.018,brass,seg=8) for x in (-.13,.13) for z in (-.095,.095)]; torus((0,-.465,1.46),.05,.013,brass,(0,1,0)); sweep([(0,-.47,1.41),(0,-.475,1.36),(.03,-.475,1.34)],.011,brass,k=8)
        # corselet
        def cf(A,B): a=A*2*np.pi; r=np.interp(B,[0,.2,.5,.8,1],[.27,.28,.4,.5,.52]); z=np.interp(B,[0,.2,.5,.8,1],[2.02,1.95,1.86,1.7,1.6]); f=np.abs(np.cos(a)); return np.stack([np.sin(a)*r*(1+.02*np.sin(a*6)),.02-np.cos(a)*r*.82,z-.09*f*ss(.4,1,B)],-1)
        sheet(cf,140,50,cop,True,None,.03); sweep([tuple(q) for q in cf(np.linspace(0,1,60),np.ones(60))],.026,brass,k=10,n=120); sweep([tuple(q) for q in cf(np.linspace(0,1,60),np.full(60,.52))],.013,brass,k=8,n=120)
        for i in range(14): c=V(cf(np.array([i/14+.02]),np.array([.88]))[0]); n=V((c.x,(c.y-.02)*1.2,.25)).normalized(); torus(c+n*.015,.024,.009,brass,n,k=6,n=12); ell(c+n*.025,(.017,.017,.017),brass,seg=8)
        # helmet
        hc=V((0,-.03,2.27)); HM=pivot((0,0,2.0),-8 if at else 2,4 if at else -3,6)
        with grp(HM):
            sweep([(0,0,1.97),(0,0,2.03),(0,0,2.08)],[.29,.315,.29],brass,k=40,n=14); [ell((math.sin(a)*.31,-math.cos(a)*.31,2.03),.021,brass,seg=8) for a in np.linspace(0,6.28,17)[:-1]]
            h=ell(hc,(.375,.38,.375),None,seg=72); h=cut(h,ell(hc+V((0,-.34,.0)),(.2,.2,.2)),ell(hc+V((0,.0,-.02)),(.335,.34,.335))); disp(h,.018,.14); disp(h,.006,.03); paint(h,cop)
            for a in (0,): sweep([hc+V((0,math.sin(t)*.385,math.cos(t)*.38)) for t in np.linspace(-.72,2.2,20)],.014,brass,k=8,flat=(1,1.6))
            for t in np.linspace(-.6,.6,8): pass
            for s in (-1,1): # side ports with grilles
                n=V((s*.92,-.38,.05)).normalized(); c=hc+n*.37; torus(c,.125,.026,brass,n,k=10,n=36); 
                gl=glow('#e8a040',1.0); ell(c-n*.03,(.1,.1,.1),gl,seg=20); u=n.orthogonal().normalized(); v=n.cross(u); [sweep([c+u*(.12*math.cos(b))+v*(.12*math.sin(b)),c+n*.035+u*(.04*math.cos(b)),c-u*(.12*math.cos(b))+v*(.12*math.sin(b))],.009,brass,k=7) for b in (.5,1.57,2.64)]; [ell(c+(u*math.cos(b)+v*math.sin(b))*.125+n*.022,.014,brass,seg=8) for b in np.linspace(0,6.28,9)[:-1]]
            n=V((0,-1,.02)).normalized(); c=hc+n*.345; torus(c,.2,.04,brass,n,(1,0,0),k=12,n=48); torus(c+n*.03,.205,.012,cop,n,(1,0,0),k=8,n=48); [ell(c+V((math.cos(b)*.205,-.035,math.sin(b)*.205)),(.021,.017,.021),brass,seg=8) for b in np.linspace(0,6.28,13)[:-1]]
            box(c+V((.235,-.01,0)),(.06,.06,.1),brass,bev=.01,dmg=.003); sweep([c+V((-.25,-.03,-.05)),c+V((-.27,-.05,.0)),c+V((-.25,-.03,.05))],.017,brass,k=8)
            # inside: lamplit green water, a calm face, small fish
            bk=bpy.data.materials.new('w'); bk.use_nodes=True; p_=bk.node_tree.nodes['Principled BSDF']; p_.inputs['Base Color'].default_value=rgb('#d08a30'); p_.inputs['Emission Color'].default_value=rgb('#e08a28'); p_.inputs['Emission Strength'].default_value=.9 if not at else 1.6; ell(hc+V((0,.14,0)),(.29,.17,.29),bk,seg=32)
            sk=M('sk','#b9a27a','#6d5b43',None,0,.5,0,8,.3,wet=.4,sss=.1); head(hc+V((0,-.09,-.03)),sk,1.18,1.1,1.1,1.1,1.1,.6 if at else 0,.6,lid=.25 if at else .55,eye='#2a1a10'); hair([(hc+V((math.sin(a)*.085,-.19-.03*math.cos(a),-.15)),V((math.sin(a),-1,0))) for a in np.linspace(-1.3,1.3,9)],M('bd','#d9c9a0','#8a7448',None,0,.5,0,9,.3),30,.16,.008,3,(0,-.2,-1),.03,.02)
            fm=M('fish','#ffb05a','#c04a20',None,0,.2,.2,12,.2,wet=1,edge=.5,emit='#ff7a20',es=.5)
            for x,y,z,s,a in ((-.12,-.3,.08,1,.3),(.1,-.31,-.1,-1,-.2),(.11,-.28,.13,-1,.5)):
                q=hc+V((x,y,z)); d=V((s*math.cos(a),0,math.sin(a))); sweep([q-d*.05,q-d*.02,q+d*.015,q+d*.045],[.006,.02,.022,.006],fm,flat=(1,.5),up=(0,0,1),k=10); sweep([q-d*.045,q-d*.085],[.006,.026],fm,flat=(1,.15),up=(0,0,1),k=8,n=6); ell(q+d*.027+V((0,-.011,.006)),.005,rub,seg=8)
            GL.append((c+V((0,-.05,0)),.4 if not at else .52,'#ffb04a',.38 if not at else .55)); pt(c+V((0,.02,.17)),2.6 if not at else 5,'#ffb455',.05)
            pt(c+V((0,-.3,0)),1.2,'#ffb455',.05)
            # lamp on the crown, air fittings and cut hoses
            sweep([hc+V((0,-.06,.36)),hc+V((0,-.07,.44))],[.07,.05],brass,k=16,n=6); L=hc+V((0,-.12,.5)); sweep([L+V((0,.12,0)),L+V((0,.03,0)),L+V((0,-.06,0)),L+V((0,-.11,0))],[.05,.085,.105,.115],brass,k=24,n=20); ell(L+V((0,-.1,0)),(.095,.04,.095),glow('#ffc060',7),seg=20); torus(L+V((0,-.115,0)),.105,.016,brass,(0,1,0),k=8,n=28); GL.append((L+V((0,-.16,0)),.42,'#ffc46a',.8)); pt(L+V((0,-.3,0)),4,'#ffc46a',.06)
            for s in (-1,1):
                b=hc+V((s*.27,.2,.14)); d=V((s*.55,.7,.35)).normalized(); sweep([b,b+d*.09,b+d*.12],[.055,.055,.065],brass,k=16,n=10); a=b+d*.1
                P=[a,a+V((s*.16,.1,.1)),a+V((s*.36,.06,-.1)),a+V((s*(.44+.12*at),-.02,-.52)),a+V((s*(.36+.3*at),-.1,-.9+.15*at)),a+V((s*(.5+.34*at),-.16,-1.12+.35*at))] if s>0 else [a,a+V((-.15,.08,.12)),a+V((-.33,.03,.0)),a+V((-.4-.1*at,-.05,-.34)),a+V((-.32-.25*at,-.1,-.62+.1*at))]
                C=cr([tuple(p) for p in P],70); sweep(C,[.046*(1+.09*(i%2)) for i in range(70)],rub,n=280,k=14); e=V(C[-1]); d=(e-V(C[-3])).normalized(); [sweep([e+V((math.cos(b),math.sin(b),0))*.03,e+d*R_.uniform(.03,.09)+V((math.cos(b),math.sin(b),0))*.045],[.016,.004],rub,k=6,n=5) for b in np.linspace(0,6,8)]
                for t in (.25,.6): torus(tuple(C[int(t*69)]),.055,.012,brass,tuple(C[int(t*69)+1]-C[int(t*69)]))
                for i in range(4): ell(e+d*(.1+.07*i)+V((R_.uniform(-.03,.03),0,.05*i)),.012+.006*R_.random(),M('bub','#c9f4f0','#7fd0d0',None,0,.05,0,5,0,wet=1,edge=0,emit='#5fd0d0',es=.5),seg=10)
            barnacles(h,46,.04,barn,lambda p,n:p[1]<.15 and (p[0]>.16 or p[2]>2.42) and p[2]>2.1,2,2.6,.0)
        for i in range(5): kelp((R_.uniform(-.45,.45),-.36,1.72),R_.uniform(.25,.5),klp,.026,i+3)
    # arms, lead gloves
    sL,sR=X((-.44,.03,1.74)),X((.44,.03,1.74))
    if at: eL,wL,dL=V((-.8,-.38,1.46)),V((-.78,-.82,1.56)),V((-.15,-1,.35)); eR,wR,dR=V((.92,-.04,1.72)),V((1.0,-.46,1.98)),V((-.1,-.9,.35))
    else: eL,wL,dL=V((-.74,-.02,1.36)),V((-.72,-.42,1.22)),V((.0,-1,.05)); eR,wR,dR=V((.76,.0,1.34)),V((.68,-.38,1.12)),V((-.12,-1,-.15))
    for s,sh,e,w in ((-1,sL,eL,wL),(1,sR,eR,wR)):
        q=fuse([sweep([sh,e,e.lerp(w,.75)],[.19,.165,.14])],None,.022,2); disp(q,.08,.14); disp(q,.035,.06); paint(q,can); d=(w-e).normalized(); cuff(e,w,.55,1.0,.125,.15,lea,brass); wrap(e.lerp(w,.5),d,.15,.015,rp,3,seed=s); 
        c=sh.lerp(e,.55); [ell(c+V((s*.13,-.1,.02)),(.03,.02,.03),brass,seg=8)]
    ga=V((.15,.1,1)) if not at else V((-.75,-.2,.55))
    if at:
        ch=grip(wR,dR,V((-.16,-.42,.85)),lead,1.75,None,1.15,1.15,1); d=V((-.16,-.42,.85)).normalized()
    else: d=V((-.12,-.12,-1)).normalized(); ch=grip(wR,dR,d,lead,1.75,None,1.15,1.15,1)
    k=1.15; a,b=ch-d*.26,ch+d*.16; sweep([a,a+d*.02,b],[.05*k,.045*k,.04*k],lea,k=12,n=10); sweep([a-d*.03,a],[.062*k,.058*k],iron,k=14,n=5); torus(b,.05*k,.014,brass,d); u=V((1,0,0)); u=(u-d*u.dot(d)).normalized(); sweep([b,b+d*.1,b+d*.36,b+d*.5],[.036*k,.034*k,.05*k,.095*k],steel,k=16,n=30,flat=(1,.42),up=tuple(u)); sweep([b+d*.5,b+d*.58],[.099*k,.102*k],M('edge','#d8e2e2','#8a979a',None,0,.2,.8,9,.2,edge=.9),k=16,n=6,flat=(1,.16),up=tuple(u))
    if at: hand(wL,dL,V((.3,-.5,-1)),lead,1.75,.45,None,.4,-1,r=1.15)
    else: # bell lamp at arm's length
        g=grip(wL,dL,V((0.0,0,1)),lead,1.75,None,1.15,1.15,-1); torus(g+V((0,0,-.09)),.1,.014,iron,(0,1,0),k=8); lantern(g+V((0,-.01,-.2)),.78,brass,'#7fe8ff',6,16,.75)
    if at: l=X((-.36,-.42,1.12)); lantern(l+V((-.12,-.06,-.02)),.6,brass,'#7fe8ff',6,12,.7,(.4,.1,1))
    finish('r_diver',pose,3.12,1.45,18,cx=0,size=600,k=1.0)
if sys.argv[1]=='post': post('r_diver',600)
else: build(sys.argv[1])
