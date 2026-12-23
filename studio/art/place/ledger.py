from pk import *
def frame(v): return Frame(v,0,3.0,4.0,.12) if v=='p' else Frame(v,0,2.4,3.8,.12)
def build(F,v):
    m=mats(); Pt=v=='p'; R=np.random.default_rng(7); W,H=F.Wm,F.Hm; al=[]
    if Pt: xs=(.225,.5,.775); ys=(.180,.300,.420); aw,ah=.205,.095; al=[(x,y) for y in ys for x in xs]
    else: xs=np.linspace(.10,.90,9); aw,ah=.078,.205; al=[(x,.295) for x in xs]
    wall=wood('wall','#0b0f0f','#33281e','#7a6a4a',.55,dirt=.7); ins=stone('ins','#1b2a2b','#5b645a',5,.3,mk=.3); D=.26
    def sd(X,Y):
        d=np.full(X.shape,9.)
        for a,b in al: d=np.minimum(d,arch(X,Y,(a-.5)*W,(.5-b)*H,aw*W,ah*H))
        return d
    vb=.485 if Pt else .435; carved(F,(-.02,.085 if Pt else .13,1.02,vb),sd,wall,ins,D,.010,.012,.012,1.3,face=lambda X,Y,d:.004*fbm(X*50,Y*5,4)-.006*np.exp(-((d-.045)/.004)**2)+.004*ss(.045,.04,d))
    for i,(a,b) in enumerate(al):
        F.mark(f'alcove{i+1}',a,b,aw,ah,'alcove','lit niche for one of the Nine Kept; floor of the niche is the bottom edge'); c=F.at(a,b); t=F.at(a,b-ah/2); bt=F.at(a,b+ah/2)
        lamp((c[0],.10,t[2]-.035),1.15,'#ffd9a4',.07,(c[0],.17,bt[2])); pt((c[0],D-.05,bt[2]+.06),.22,'#9ff0ea',.02); F.lights.append([[c[0],.12,t[2]-.05],list(rgb('#ffd9a0')[:3]),1.2])
        blocks([((c[0],D*.45,bt[2]+.012),(aw*W*.62,D*.55,.024))],m.lead,.006,.001,.03,i); blocks([((c[0],-.016,bt[2]-.036),(aw*W*.5,.010,.026))],m.brassc,.003,.0006,.03,i); lathe(smoothp([(0,0),(.010,.002),(.013,.014),(.006,.022),(.0,.024)]),m.brass,14,(c[0],.10,t[2]-.026))
    F.mark('plates',.5,(ys[0] if Pt else .295)+ah/2+(.012 if Pt else .015),None,None,'note','small blank brass name plate under each alcove, half its width')
    # shelves above the niches
    B=[];S=[];cols=['#33201a','#1c2f30','#4a3a22','#2a1a22','#3c4236','#5a4a30','#1a2428']
    def books(x0,x1,z,hmax,y0=.05,full=.93):
        x=x0
        while x<x1-.02:
            t=R.uniform(.018,.048); h=hmax*R.uniform(.68,.95)
            if R.random()<full: ln=R.normal(0,.03); B.append(((x+t/2,y0+.10+R.uniform(-.006,.012),z+h/2),(t-.0015,.19,h),(0,ln if abs(ln)>.03 else 0,0)))
            else: x+=.05
            x+=t
    zt=F.at(0,.085 if Pt else .13)[2]; S.append(((0,.10,zt+.0),(W*1.4,.30,.035))); books(-W*.65,W*.65,zt+.018,.24); S.append(((0,.10,zt+.29),(W*1.4,.30,.03))); books(-W*.65,W*.65,zt+.305,.24); S.append(((0,.30,zt+.4),(W*1.4,.02,1.0)))
    # cabinets below with glazed doors
    z1=F.at(0,vb)[2]; z0=F.at(0,.885 if Pt else .90)[2]; S+=[((0,-.01,z1-.02),(W*1.4,.34,.055)),((0,.34,(z1+z0)/2),(W*1.4,.02,z1-z0)),((0,.0,z0-.03),(W*1.4,.40,.06))]
    nd=2 if Pt else 4; dx0,dx1=-W*.47,W*.47; dw=(dx1-dx0)/nd; ns=4 if Pt else 3; hh=(z1-.05-z0)/ns
    for k in range(1,ns): S.append(((0,.18,z0+k*hh),(W*1.05,.28,.022)))
    for k in range(ns): books(dx0,dx1,z0+k*hh+.012,hh*.86,.10,.90)
    blocks(S,m.dark,.007,.002,.07,2); FR=[]
    for i in range(nd):
        a,b=dx0+i*dw+.008,dx0+(i+1)*dw-.008; f=.055; zt_,zb_=z1-.055,z0+.005; FR+=[((a+f/2,-.03,(zt_+zb_)/2),(f,.045,zt_-zb_)),((b-f/2,-.03,(zt_+zb_)/2),(f,.045,zt_-zb_)),(((a+b)/2,-.03,zt_-f/2),(b-a-2*f,.045,f)),(((a+b)/2,-.03,zb_+f/2),(b-a-2*f,.045,f))]
        nb=2; FR+=[((a+(b-a)*k/nb,-.03,(zt_+zb_)/2),(.018,.03,zt_-zb_-f)) for k in range(1,nb)]+[(((a+b)/2,-.03,zb_+(zt_-zb_)*k/3),(b-a-f,.03,.018)) for k in (1,2)]
        k_=(b-.028) if i%2==0 else (a+.028); lathe(smoothp([(0,0),(.012,.002),(.008,.014),(.015,.026),(0,.036)]),m.brassc,18); o=bpy.context.collection.objects[-1]; o.rotation_euler=(math.pi/2,0,0); o.location=(k_,-.052,(zt_+zb_)/2)
        o=sheet(lambda u,q:(a+u*(b-a),-.022+0*u,zb_+q*(zt_-zb_)),2,2,pane('cg','#7fa69c',.35,.06,.5))
    FR+=[((dx0-.03,-.03,(z1+z0)/2),(.05,.07,z1-z0)),((dx1+.03,-.03,(z1+z0)/2),(.05,.07,z1-z0))]; blocks(FR,m.oak,.007,.002,.05,3); blocks(B,rmap('books',cols,.6),.004,.0012,.06,4)
    sp=[]; [sp.append((p[0]+np.array([0,-.0955,(k-.5)*p[1][2]*.62]),(p[1][0]*.98,.003,.006))) for p in B[::2] for k in (.18,.82)]; blocks([(np.array(a),b) for a,b in sp],m.brassc,.001,0,.1,5)
    F.mark('cabinet',.5,(vb+(.885 if Pt else .90))/2+.01,.90,.36 if Pt else .42,'safe','glazed doors in shadow; list or detail panel')
    for i in range(nd): lamp((dx0+(i+.5)*dw,.06,z1-.09),2.6,'#ffc48a',.5,(dx0+(i+.5)*dw,.16,z0))
    # reading ledge with the open ledger's edge, lamp, and drawers
    zl=F.at(0,.925 if Pt else .95)[2]; blocks([((0,-.40,zl-.03),(W*1.5,.55,.05)),((0,-.62,zl-.30),(W*1.5,.05,.5))],m.oak,.012,.003,.07,6)
    q=F.hit(.115 if Pt else .055,.92 if Pt else .945,2,zl); 
    with grp((q[0]*.93,-.36,zl),(0,0,.4),.92,F): lantern(m,F,18,1.)
    q=F.hit(.90 if Pt else .93,.92,2,zl)[0]*.93; bs=[]; z=zl
    for i in range(3): t=R.uniform(.035,.05); bs.append(((q,-.36,z+t/2),(.26-.02*i,.19,t),(0,0,R.normal(0,.12)))); z+=t+.001
    blocks(bs,rmap('bk2',cols,.55),.006,.0015,.05,7); candle((q,-.36,z),m,.07,.022,F,1.8,4)
    lamp((-2.2,-2.6,1.9),34,'#ffc78c',.8,(0,0,-.2)); lamp((2.4,-2.4,1.2),16,'#6fc6d6',.8,(0,0,0))
def comp(F,k,out): s=PC(F,k); s.air(.0005); s.bloom(1.05,.16); s.motes(12,'#ffe2b4',(.3,1.),(0,1,.1,.9),.8,k=.35); s.finish(out,1.3)
if __name__=='__main__': go('ledger',build,comp,frame)
