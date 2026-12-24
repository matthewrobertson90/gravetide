"""two more round tokens on the same slate as the other sixteen: knack5.py blind graveside [final]"""
import sys; sys.path.insert(0,'/home/claude/studio/art/heroes')
_s=open('/home/claude/studio/art/heroes/p1_knack.py').read().replace("ids='rebound","ids='blind graveside rebound"); _a=_s.index("import traceback\nfor n in todo"); exec(compile(_s[:_a],'knack','exec')); import kit; os.makedirs(OUT+'/kn',exist_ok=True)
def o_blind():
    # a carved sailor with his back to us, looking the wrong way, and what he has not seen
    bl=M('bl','#4f9cc8','#173c58',None,0,.42,0,6,.5,edge=1,edgec='#dff4ff',wet=.4); wh=M('wh','#eadfc4','#9a8a68',None,0,.5,0,8,.4,edge=.8); sk2=M('sk2','#d6a074','#80502e',None,0,.45,0,6,.4,edge=.6)
    with grp(rotM((-.30,.30,.0),0,0,-14,1.12)):
        lathe(rotM((0,0,0)),[(.0,.0),(.0,.36),(.05,.40),(.11,.38),(.13,.0)],wood,60,20,.01)
        for s in (-1,1): sweep([(s*.12,0,.1),(s*.13,0,.35),(s*.11,0,.55)],[.10,.105,.12],M('tr','#54606a','#1c242c',None,0,.55,0,6,.5,edge=.8))
        lathe(rotM((0,0,0)),[(.42,.0),(.42,.27),(.48,.285),(.72,.25),(.95,.27),(1.05,.20),(1.10,.09),(1.12,.0)],bl,70,40,.012); torus((0,0,.62),.262,.022,lea,k=8,n=50)
        for s in (-1,1): sweep([(s*.22,0,1.0),(s*.33,.02,.82),(s*.31,.05,.58)],[.10,.095,.075],bl); ell((s*.305,.05,.52),(.065,.065,.075),sk2)
        # square collar with two white bands down his back
        o=box((0,-.262,.92),(.34,.03,.26),bl,bev=.008,dmg=.004); [box((0,-.284,.92+z),(.34-.04*i,.012,.018),wh,bev=.003,dmg=.002) for i,z in enumerate((-.10,-.065))]
        ell((0,0,1.27),(.185,.185,.20),sk2); lathe(rotM((0,.0,1.32)),[(.0,.19),(.05,.20),(.10,.24),(.16,.245),(.20,.20),(.21,.0)],wh,60,24,.008); torus((0,0,1.37),.202,.03,bl,k=8,n=50); [sweep([(s*.02,-.2,1.36),(s*.06,-.25,1.24),(s*.05,-.25,1.10)],[.022,.03,.018],bl,flat=(.35,1.3),up=(0,1,0)) for s in(-1,1)]
    st=M('st','#dfe8ea','#8a9aa0',None,0,.18,.85,6,.2,edge=1,edgec='#ffffff',wet=.3); a=V((1.18,-1.02,.80)); b=V((-.02,.02,.92)); d=U(b-a); u=U(V((0,0,1))-d*d.z); q=d.cross(u)
    P=[a+d*.50,a+d*.8,a+d*1.15,a+d*1.42,a+d*1.62]; W_=[.12,.125,.11,.075,.004]; n=60; D=cr(np.c_[np.array([tuple(p) for p in P]),W_],n); X_=np.stack([D[:,:3]+np.array(tuple(u))*(h*D[:,3:4])+np.array(tuple(q))*(t*D[:,3:4]) for h,t in ((1,0),(.25,.16),(-.75,.12),(-1.0,0),(-.75,-.12),(.25,-.16))],1); F=[[i*6+j,i*6+(j+1)%6,(i+1)*6+(j+1)%6,(i+1)*6+j] for i in range(n-1) for j in range(6)]+[list(range(6))]; mesh(X_.reshape(-1,3),F,st,np.zeros((n*6,2)),smooth=False)
    sweep([a+d*.50-u*.20,a+d*.50+u*.20],[.045,.045],brass,k=12); sweep([a-d*.1,a+d*.2,a+d*.48],[.10,.085,.075],lea,lump=.05); wrap(a+d*.24,d,.088,.017,rp,8); ell(a-d*.14,.10,brass); pt(a+d*1.1+V((-.3,-.6,.5)),9,'#ffe0b0',.1)
def o_graveside():
    sd=M('sand','#c2a87e','#574630',None,0,.34,0,7,.9,edge=.3,wet=.55); dd=M('dead','#aab0c8','#4c4a70',None,0,.42,0,6,.3,wet=.4,sss=.1,edge=.5,edgec='#e8dcff'); sl=M('sl','#6a5a86','#241c3a',None,0,.6,0,8,.6,edge=.7,edgec='#d8c8ff',wet=.3); o0=V((.02,.05,0))
    sheet(lambda A,B_:np.stack([o0.x+np.cos(A*6.283)*B_*1.08,o0.y+np.sin(A*6.283)*B_*.86,.34*np.exp(-((B_-.30)/.20)**2)*(1+.35*fbm(np.stack([np.cos(A*6.283)*3,np.sin(A*6.283)*3,B_*4],-1),4,2))+.10*(1-B_)-.02-.10*np.clip((B_-.86)/.14,0,1)+.03*(B_>.3)*(B_<.9)+.03*(1-B_**2)*fbm(np.stack([np.cos(A*6.283)*B_*9,np.sin(A*6.283)*B_*9,A*0],-1),3,5)],-1),150,60,sd,True,None,.02)
    rs=random.Random(4); [ell((math.cos(a)*r,math.sin(a)*r*.85,.03),(k,k*.9,k*.7),sd,seg=14) for a,r,k in ((rs.uniform(0,6.28),rs.uniform(.75,1.15),rs.uniform(.03,.09)) for i in range(22))]
    w=V((.0,.05,.80)); d=U((-.10,-.02,1)); sweep([w-d*.75,w-d*.34,w-d*.06],[.25,.23,.205],sl,lump=.14); torus(w-d*.06,.20,.045,sl,d); [shard(tuple(w-d*.05+V((math.cos(a)*.18,math.sin(a)*.18,0))),(math.cos(a)*.5,math.sin(a)*.5,.5),.10,.05,sl,i) for i,a in enumerate(np.linspace(0,6.28,7)[:-1])]
    ax=V((.90,-.12,.30)); ax=(ax-d*ax.dot(d)).normalized(); hc=grip(w,d,ax,dd,2.75,None,1.05,1.2,1)
    g=[o for o in ()]; c=V(hc); sweep([c-ax*.62,c,c+ax*.72],[.074,.066,.074],wood,k=14,lump=.04); 
    h=c+ax*.74; z=U(V((0,0,1))-ax*ax.z); M4=frame(h,z,tuple(ax))
    with grp(M4@Matrix.Scale(1.18,4)): lathe(rotM((0,0,0)),[(-.40,.0),(-.40,.15),(-.36,.175),(-.24,.175),(-.20,.13),(.10,.135),(.16,.13)],iron,40,30,.005); sweep([(0,0,.12),(0,0,.28),(.0,0,.44)],[.13,.10,.02],iron,flat=(1.1,.55),up=(1,0,0)); torus((0,0,-.0),.14,.022,brass,(0,0,1))
    GL.append((w+V((0,0,.25)),1.0,'#a87cff',.5)); pt((-.5,.55,.9),26,'#a87cff',.1); pt((.0,-.85,.45),6,'#b890ff',.12)
SC.update(blind=.88,graveside=1.12); CFG.update(blind=(.04,.18),graveside=(.10,.30))
import traceback
for n in todo:
    try: shoot(n)
    except Exception: print('ERR',n,traceback.format_exc()[-900:],flush=True)
