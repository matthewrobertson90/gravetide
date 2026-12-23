from pk import *
def frame(v): return Frame(v,90,1.5,2.3,-.50) if v=='p' else Frame(v,90,1.15,1.9,-.40)
def slots(F,v):
    if v=='p': u0,v0,s,g=.10,.158,.17,.04; asp=F.W/F.H
    else: u0,v0,s,g=.075,.205,.078,.0155; asp=F.W/F.H
    sh=s*asp; gu=g if v=='w' else (.80-4*s)/3; gv=gu*asp*.86; c=lambda i:u0+s/2+i*(s+gu); r=lambda j:v0+sh/2+j*(sh+gv); out={}
    out['weapon']=(c(0),(r(0)+r(1))/2,s,2*sh+gv); out['off']=(c(3),(r(0)+r(1))/2,s,2*sh+gv)
    for k,i,j in (('helm',1,0),('amulet',2,0),('chest',1,1),('belt',2,1),('gloves',0,2),('ring1',1,2),('ring2',2,2),('boots',3,2)): out[k]=(c(i),r(j),s,sh)
    return out,(u0,v0,u0+4*s+3*gu,v0+3*sh+2*gv)
def build(F,v):
    m=mats(); Pt=v=='p'; R=np.random.default_rng(3); S,B=slots(F,v); lea=fabric('lea','#141210','#33281e',9,120,.55,.1,.5,.5); felt=fabric('felt','#071a1c','#0f3234',9,300,.95,.3,.4)
    pu=.035 if Pt else .02; pv=.022 if Pt else .03; T=(B[0]-pu,B[1]-pv,B[2]+pu,B[3]+pv); W,H=F.Wm,F.Hm
    def sd(X,Y):
        d=np.full(X.shape,9.)
        for k,(a,b,w,h) in S.items(): d=np.minimum(d,rrect(X,Y,(a-.5)*W,(.5-b)*H,w*W,h*H,.016))
        return d
    carved(F,T,sd,lea,felt,.055,.006,.007,.010,1.5,floor=lambda X,Y,d:.010*np.exp(d/.02)*0+.004*fbm(X*9,Y*9,3),face=lambda X,Y,d:.0025*fbm(X*30,Y*30,3)-.004*np.exp(-((d-.016)/.0022)**2))
    for k,(a,b,w,h) in S.items(): F.mark(k,a,b,w,h,'recess')
    # stitches of waxed thread along each recess
    P=[]
    for a,b,w,h in S.values():
        q=.016; c=F.at(a,b); x,y=w*W/2+q,h*H/2+q; per=[(-x,-y,x,-y),(x,-y,x,y),(x,y,-x,y),(-x,y,-x,-y)]
        for x0,y0,x1,y1 in per:
            L=math.hypot(x1-x0,y1-y0); n=int(L/.015)
            for i in range(1,n): t=(i+.2)/n; e=(i+.75)/n; P.append((np.array([[c[0]+x0+(x1-x0)*t,c[1]+y0+(y1-y0)*t,-.001],[c[0]+x0+(x1-x0)*(t+e)/2,c[1]+y0+(y1-y0)*(t+e)/2,.0035],[c[0]+x0+(x1-x0)*e,c[1]+y0+(y1-y0)*e,-.001]]),.0011))
    tubes(P,plain('thread','#8c7a55',.7),5)
    # chest walls round the tray, iron strap and corners
    a=F.at(T[0],T[1]); b=F.at(T[2],T[3]); th=.045 if Pt else .04; cx,cy=(a[0]+b[0])/2,(a[1]+b[1])/2; lw,lh=b[0]-a[0],a[1]-b[1]; z=.012
    blocks([((cx,b[1]-th/2,z-.10),(lw+2*th,th,.24)),((a[0]-th/2,cy,z-.10),(th,lh,.24)),((b[0]+th/2,cy,z-.10),(th,lh,.24)),((cx,a[1]+th/2,z-.10),(lw+2*th,th,.24))],m.oak,.007,.0022,.03,1)
    I=[]
    for sx in(-1,1):
        for y in(a[1]+th*.5,b[1]-th*.5): x=cx+sx*(lw/2+th/2); I+=[((x-sx*.035,y,z+.0205),(.13,th+.008,.007)),((x,y-np.sign(y-cy)*.035,z+.0207),(th+.008,.13,.007))]
    for t in((.28,.72) if Pt else (.3,.7)): I.append(((a[0]+lw*t,b[1]-th/2,z+.0205),(.05,th+.008,.007)))
    blocks(I,m.iron,.003,.0012,.02,2); rivets([(p[0][0]+dx,p[0][1]+dy,z+.024) for p in I for dx,dy in ((( -p[1][0]*.36,0),(p[1][0]*.36,0)) if p[1][0]>p[1][1] else ((0,-p[1][1]*.36),(0,p[1][1]*.36)))],(0,0,1),m.iron,.0065)
    # hasp hanging over the front edge
    hx=cx; blocks([((hx,b[1]-th-.012,z-.01),(.055,.012,.085)),((hx,b[1]-th*.5,z+.024),(.055,th*1.3,.008))],m.brass,.003,.001,.02,3); th_=np.linspace(0,6.283,25); tubes([(np.stack([hx+np.cos(th_)*.017,b[1]-th-.030-np.sin(th_)*.021,np.full(25,z+.02)],1),.0045)],m.brass,8)
    # open lid standing up behind, planked, with hooks
    yl=a[1]+th+.012; n=8 if Pt else 9; lx0,lx1=(-W*.62,W*.62) if Pt else (cx-lw*.60,cx+lw*.60); pw=(lx1-lx0)/3; blocks([((( lx0+lx1)/2,yl+.02,z+.05+i*.135),(lx1-lx0,.03,.131)) for i in range(7)],m.dark,.006,.002,.05,4); blocks([((x,yl-.004,z+.45),(.045,.016,.9)) for x in ((lx0+.16,lx1-.16) if Pt else (lx0+.05,lx1-.05))],m.iron,.003,.0015,.04,5)
    hv=.066 if Pt else .125
    for i,u in enumerate((.2,.4,.6,.8) if Pt else (.13,.21,.29,.37)):
        p=F.hit(u,hv-(.022 if Pt else .030),1,yl-.012)
        with grp(p,(-.3,0,math.pi*.5*0),.72): hook(m,m.brass,.13,.0065)
        blocks([((p[0],p[1]+.004,p[2]+.012),(.026,.008,.04))],m.brass,.003,.0005,.02,i)
        q=np.array(p)+[.025,-.0245,-.079]; F.markp(f'hook{i+1}',q,kind='hook',note='bowl of a brass hook on the lid; hang flask or key here')
    lp=F.hit(.055 if Pt else .035,.055 if Pt else .10,2,z+.25)
    # bench boards
    zb=-.10; n=9 if Pt else 11; bw=(H*1.5)/n
    if Pt: blocks([((R.uniform(-.1,.1),-H*.75+(i+.5)*bw,zb-.03),(W*1.8,bw-.005,.06)) for i in range(n)],m.oak,.006,.003,.04,6)
    else: blocks([((R.uniform(-.1,.1),-H*.75+(i+.5)*bw,zb-.03),(W*1.5,bw-.005,.06)) for i in range(n)],m.oak,.006,.003,.04,6)
    # bag laid open: oilcloth sheet with folded rim
    o0=(.075,.565,.925,.875) if Pt else (.50,.20,.955,.86); c=F.at((o0[0]+o0[2])/2,(o0[1]+o0[3])/2); ow,oh=(o0[2]-o0[0])*W*1.03,(o0[3]-o0[1])*H*1.03; K=.92
    def cl(u,q):
        x=(u-.5)*ow; y=(.5-q)*oh; e=np.minimum(ow/2-abs(x),oh/2-abs(y)); wv=.010*fbm(x*6,y*6,4,s=4); rim=.022*np.exp(-((e-.018)/.014)**2)*(1+.4*fbm(x*14,y*14,3,s=7)); jx=.010*fbm(y*7,y*0+3,3)*np.sign(x)*ss(.05,0,ow/2-abs(x)); jy=.010*fbm(x*7,x*0+8,3)*np.sign(y)*ss(.05,0,oh/2-abs(y)); return c[0]+x+jx,c[1]+y+jy,zb+.012+wv*.6*ss(0,.1,e)+rim
    sheet(cl,260,220,oilcloth('oil','#081d1f','#123335',.36),0); F.mark('bag',(o0[0]+o0[2])/2,(o0[1]+o0[3])/2,o0[2]-o0[0],o0[3]-o0[1],'safe','oilcloth laid open on the bench; bag grid')
    es=[]
    for i in range(7 if Pt else 5): u=lerp(o0[0]+.04,o0[2]-.04,i/(6 if Pt else 4)); p=F.at(u,o0[1]+.0065); lathe(smoothp([(.012,0),(.012,.004),(.008,.006),(.0055,.004),(.0052,0)],3),m.brass,20,(p[0],p[1],zb+.036)); es.append(p)
    rope([(p[0]+(.02 if i%2 else -.02),p[1]+.022*(1 if i%2 else -.4),zb+.05) for i,p in enumerate(es)],.0055,m.rope)
    # bench clutter at the margins
    lx=F.at(.10 if Pt else .985,0)[0]
    if Pt:
        p=F.at(.93,.925); rope([(p[0]+math.cos(t)*(.075-.004*t*.6),p[1]+math.sin(t)*(.075-.004*t*.6),zb+.012+.0022*t) for t in np.linspace(0,18,80)],.010,m.rope); p=F.at(.07,.93)
        with grp((p[0],p[1],zb),(math.pi/2,0,1.1)): bottle(m,pane('b1','#5aa08c',.3,.05,.2),.17,.032)
        kn=F.at(.42,.935)
    else:
        p=F.at(.40,.90); rope([(p[0]+math.cos(t)*(.075-.004*t*.6),p[1]+math.sin(t)*(.075-.004*t*.6),zb+.012+.0022*t) for t in np.linspace(0,18,80)],.010,m.rope); kn=F.at(.18,.90)
    blocks([((kn[0]+.10,kn[1],zb+.012),(.10,.018,.014),(0,0,.12)),((kn[0]+.045,kn[1]-.0065,zb+.012),(.010,.034,.016),(0,0,.12))],m.dark,.005,.001,.02,9); sheet(lambda u,q:(kn[0]+.04-u*.15,kn[1]-.007-u*.018+(q-.5)*.022*(1-u**2.2),zb+.012+.003*(1-abs(q-.5)*2)*(1-u)),40,7,m.iron)
    # light
    with grp(F.hit(.06 if Pt else .47,.085 if Pt else .055,2,z+.03) if 0 else (F.at(-.02,0)[0] if Pt else F.at(.468,0)[0],F.at(0,.135 if Pt else .11)[1]-.0,zb),(0,0,.5),.62,F): lantern(m,F,5,1.)
    lamp((-1.15,.05,1.35),34,'#ffc98c',.30,(.0,.12,0)); o=lamp((1.35,.0,1.1),14 if Pt else 8,'#69c4d6',.35,(0,.2,0)); o.visible_glossy=False; lamp((.5,-1.4,1.2),2.0,'#ff8a66',.6,(0,0,0))
def comp(F,k,out): s=PC(F,k); s.air(.0006); s.bloom(1.1,.14); s.finish(out,1.2 if F.var=='p' else 1.0)
if __name__=='__main__': go('locker',build,comp,frame)
