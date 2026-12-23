from pk import *
def frame(v): return Frame(v,0,3.0,4.2,.15) if v=='p' else Frame(v,0,2.45,4.2,.12)
def build(F,v):
    m=mats(); R=np.random.default_rng(4); Pt=v=='p'
    # the hole bank: big empty holes in the middle, small full ones round them
    cols,rows=(4,4) if Pt else (6,3); u0,u1,v0,v1=(.12,.88,.145,.60) if Pt else (.24,.76,.13,.63); a=F.at(u0,v0); b=F.at(u1,v1); cw=(b[0]-a[0])/cols; ch=(a[2]-b[2])/rows; D=.34; T=.022; S=[]
    for i in range(cols+1): S.append(((a[0]+i*cw,D/2,(a[2]+b[2])/2),(T,D,a[2]-b[2]+T)))
    for j in range(rows+1): S.append(((0,D/2+.004,a[2]-j*ch),(b[0]-a[0]+T,D,T)))
    for j in range(rows):
        for i in range(cols):
            cx=a[0]+(i+.5)*cw; cz=a[2]-(j+.5)*ch; uu,vv=F.proj((cx,0,cz)); w=(cw-T)/F.Wm; h=(ch-T)/F.Hm; F.mark(f'hole_r{j+1}c{i+1}',uu,vv,w,h,'pigeonhole','empty; stand the bottle on its floor')
    # small holes in the outer field
    sw=.17; sh=.135; zt=2.2; let=[];ros=[];bots=[]
    def field(x0,x1,z0,z1,d=.26,full=.62):
        nx=max(1,round((x1-x0)/sw)); nz=max(1,round((z1-z0)/sh)); w=(x1-x0)/nx; h=(z1-z0)/nz
        for i in range(nx+1): S.append(((x0+i*w,d/2,(z0+z1)/2),(.013,d,z1-z0+.013)))
        for k in range(nz+1): S.append((((x0+x1)/2,d/2+.003,z0+k*h),(x1-x0+.013,d,.013)))
        for i in range(nx):
            for k in range(nz):
                cx=x0+(i+.5)*w; bz=z0+k*h+.007
                if R.random()<full:
                    n=R.integers(1,5); z=bz
                    if R.random()<.45:
                        for q in range(n+1): t=R.uniform(.004,.012); let.append(((cx+R.normal(0,.008),.06+R.uniform(-.02,.05)+.05,z+t/2),(w*R.uniform(.6,.82),.18,t),(0,R.normal(0,.03),R.normal(0,.06)))); z+=t+.0015
                    else:
                        for q in range(n): t=R.uniform(.004,.010); let.append(((cx-w*.3+q*w*.16+R.uniform(0,.01),.12+R.uniform(-.02,.03),bz+h*.36),(t,.16,h*R.uniform(.55,.75)),(0,R.uniform(-.25,.25),0)))
                elif R.random()<.35: bots.append((cx,.13,bz))
    x0,x1=a[0]-T/2-.006,b[0]+T/2+.006; W=F.Wm/2+.45; top=a[2]+T/2+.006; bot=b[2]-T/2-.006
    field(-W,W,top,zt); field(-W,x0,bot-.0,top); field(x1,W,bot-.0,top)
    blocks(S,m.dark,.005,.0018,.09,1); blocks([((0,.36,0),(2*W+1,.02,6))],m.dark); L=rmap('letters',['#8f8160','#b3a078','#6e624a','#9a8a6a','#7a3a30','#a8987a','#5d6a62'],.85); blocks(let,L,.0015,.001,.08,2)
    gl=pane('bg','#6fb0a0',.2,.05,.2); [_b(m,gl,p,R) for p in bots[:26]]
    # face mouldings of the main bank, brass number plates
    f=.045; blocks([((0,-.012,a[2]+.03),(b[0]-a[0]+.13,.05,f)),((0,-.012,b[2]-.03),(b[0]-a[0]+.13,.05,f)),((a[0]-.035,-.012,(a[2]+b[2])/2),(f,.05,a[2]-b[2]+.02)),((b[0]+.035,-.012,(a[2]+b[2])/2),(f,.05,a[2]-b[2]+.02))],m.oak,.012,.003,.08,3)
    blocks([((a[0]+(i+.5)*cw,-.004,a[2]-j*ch),(.075,.010,.017)) for i in range(cols) for j in range(1,rows+1)],m.brassc,.003,.0004,.05,4)
    # ladder rail and ladder at the side
    zr=F.at(0,.115)[2]; pip([(-W,-.10,zr),(W,-.10,zr)],.013,m.brass); lx=F.at(.945 if Pt else .90,0)[0]
    for dx in(-.13,.13): blocks([((lx+dx,-.17,-.1),(.035,.05,2.9),(.05,0,0))],m.oak,.008,.003,.1,5)
    blocks([((lx,-.17-(z+.1)*.05,z),(.26,.03,.026)) for z in np.arange(-1.3,1.4,.24)],m.oak,.008,.002,.1,6)
    # counter
    cz=F.at(0,.695 if Pt else .735)[2]; blocks([((x,-.62,cz-.035),(.0+2.6,.30,.07),None) for x in(0,)]+[((0,-.93,cz-.035),(2*W,.31,.07))]+[((0,-.36,cz-.035),(2*W,.24,.07))],m.oak,.014,.003,.06,7)
    n=7 if Pt else 11; pw=2*W/n; blocks([((-W+(i+.5)*pw,-1.0,cz-.75),(pw-.012,.05,1.36)) for i in range(n)],m.dark,.01,.003,.1,8); blocks([((0,-1.04,cz-.10),(2*W,.05,.06)),((0,-1.05,cz-1.0),(2*W,.06,.12))],m.oak,.012,.003,.1,9)
    blocks([((0,-.74,cz+.002),(F.Wm*.62 if Pt else F.Wm*.42,.46,.006))],oilcloth('ink','#0b2a2c','#1b4a48'),.003,.001,.08,1) # ink blotter on the counter
    # lamp left, bell and stamps right
    lp=F.hit(.115 if Pt else .13,.70 if Pt else .74,2,cz); 
    with grp((lp[0],-.72,cz),(0,0,.4),1.05,F): lantern(m,F,30,1.)
    bx=F.at(.84 if Pt else .85,0)[0]*.86
    with grp((bx,-.76,cz)): lathe(smoothp([(.062,0),(.064,.010),(.056,.014),(.050,.020),(.049,.034),(.038,.056),(.014,.066),(0,.067)],4),m.brassc,36); lathe(smoothp([(.006,.066),(.006,.078),(.011,.082),(.008,.090),(0,.092)]),m.brassc,16)
    ST=[]
    for i in range(9): ST.append(((bx-.20+R.normal(0,.004),-.60,cz+.004+i*.0085),(.15,.10,.007),(0,0,R.normal(0,.08))))
    blocks(ST,L,.0015,.0006,.05,8); lathe(smoothp([(.030,0),(.031,.03),(.012,.045),(.010,.07),(.019,.09),(.012,.105),(0,.107)],3),m.oak,20,(bx-.20,-.60,cz+.082))
    with grp((bx+.13,-.62,cz),(0,0,.3)): bottle(m,pane('inkb','#1c4a58',.3,.05,.2),.10,.032,neck=.25)
    # light: lantern, weak cold window from the right, coral ember stove low
    F.light(F.at(.5,.02)+np.array([0,-.75,.0]),16,'#ffb468',.05,.5); lamp((2.6,-3,2.4),60,'#6fb8c8',.8,(0,0,0)); lamp((-2.2,-2.6,1.8),42,'#ffcf98',.9,(0,0,-.1))
    F.beam((1.35,-1.9,1.9),(.0,.35,0),(0,0,.45),(-1,.62,-.72),'#6fb8c8',.10,2,3,.06)
    F.mark('counter',.5,.765 if Pt else .81,.62 if Pt else .42,.05,'surface','ink cloth on the counter; the handed-in letter lies here'); F.mark('front',.5,.88 if Pt else .92,.8,.14,'safe','plain counter front, darkest area; buttons')
def _b(m,gl,p,R):
    with grp(p,(0,0,R.uniform(0,6))): bottle(m,gl,.105,.027,True,int(R.integers(99)),True)
def comp(F,k,out): s=PC(F,k); s.fog(.03,'#12343a'); s.air(.00028); s.beams(1.); s.bloom(1.1,.16); s.motes(12,'#ffd9a0',(.3,1.),(0,1,.05,.8),1.,k=.4); s.finish(out,1.6)
if __name__=='__main__': go('office',build,comp,frame)
