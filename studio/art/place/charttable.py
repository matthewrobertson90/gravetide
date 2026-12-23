from pk import *
def frame(v): return Frame(v,90,1.6,2.6,-.45) if v=='p' else Frame(v,90,1.25,2.1,-.38)
def cpaper():
    g=G('cp'); w=g.pos(); n=g.noise(w,4,9,.68); s=g.noise(w,1.5,6,.6,1); c=g.scale(g.attr('Col','Color'),g.rng(n,.3,.7,.6,1.35)); c=g.mix(c,g.scale(c,.45),g.rng(s,.5,.72)); f=g.noise(w,120,3,.6); return g.out(c,g.rng(n,.35,.65,.5,.8),g.bump(g.math('ADD',n,g.math('MULTIPLY',f,.2)),.3,.008))
def build(F,v):
    m=mats(); Pt=v=='p'; W,H=F.Wm,F.Hm; R=np.random.default_rng(5); n=8 if Pt else 7; bw=1.3*H/n
    blocks([((R.uniform(-.05,.05),-.65*H+(i+.5)*bw,-.03),(W*1.5,bw-.004,.06)) for i in range(n)],m.oak,.006,.003,.035,2)
    pr=(.055,.118,.945,.872) if Pt else (.055,.105,.945,.885); c=F.at((pr[0]+pr[2])/2,(pr[1]+pr[3])/2); pw,ph=(pr[2]-pr[0])*W,(pr[3]-pr[1])*H; nu,nv=(480,820) if Pt else (820,500); u,q=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv)); x=(u-.5)*pw; y=(.5-q)*ph
    e=np.minimum(pw/2-abs(x),ph/2-abs(y)); cr_=np.hypot(pw/2-abs(x),ph/2-abs(y)); z=.007+.004*fbm(x*4,y*4,4,s=3)+.030*ss(.05,0,ph/2-abs(y))*(.4+.8*np.clip(fbm(x*5,y*0+2,2)+.5,0,1))*ss(.12,.3,cr_)+.018*ss(.04,0,pw/2-abs(x))*np.clip(fbm(y*5,x*0+7,2)+.4,0,1)*ss(.12,.3,cr_)
    for fx in ((0,) if Pt else (-pw/4,pw/4)): z-=.0012*np.exp(-((x-fx)/.007)**2)
    for fy in ((-ph/4,ph/4) if Pt else (0,)): z-=.0012*np.exp(-((y-fy)/.007)**2)
    z=np.maximum(z,.001); jx=.012*fbm(y*9,y*0+1,4)*ss(.03,0,pw/2-abs(x)); jy=.012*fbm(x*9,x*0+4,4)*ss(.03,0,ph/2-abs(y))
    f=fbm(x*2.1+4,y*2.1,6,.5,s=21); land=ss(.17,.19,f); col=mixc(C('#1b3a3c'),C('#2c4c48'),ss(-.5,.2,f)); col=mixc(col,C('#4b4a36'),land*.8); line=np.zeros_like(f)
    for lv,k in ((.18,.9),(.10,.42),(.03,.32),(-.04,.24),(-.12,.18)): gy,gx=np.gradient(f); line=np.maximum(line,k*ss(1.7,.5,abs(f-lv)/(np.hypot(gx,gy)+1e-6)))
    col=mixc(col,C('#0a1a1c'),line*.75); px=pw/nu
    for a in np.arange(12)/12*math.pi: s_=x*math.sin(a)-(y+ph*.18)*math.cos(a)+pw*.0; col=mixc(col,C('#8a8060'),ss(1.0,.2,abs(s_)/px)*.09)
    b=ss(.0022,.0008,abs(e-.026))+.7*ss(.0016,.0006,abs(e-.034)); tick=(ss(.034,.0335,e)*ss(.026,.0265,e))*(((np.where(pw/2-abs(x)<ph/2-abs(y),y,x)/.05)%1)<.5); col=mixc(col,C('#0b1718'),np.clip(b,0,1)*.7+tick*.45); col=mixc(col,C('#5a5138'),ss(.016,.002,e)*.55)
    cc=np.ones((nv,nu,4),np.float32); cc[...,:3]=np.clip(col,0,1); mesh('chart',np.stack([c[0]+x+jx,c[1]+y+jy,z],-1).reshape(-1,3),quads(nv,nu)[:,::-1],cpaper(),attrs={'Col':('FLOAT_COLOR',cc)}).modifiers.new('s','SOLIDIFY').thickness=.0012
    # a second sheet peeping out beneath
    blocks([((c[0]+.02,c[1]-.012,.0012),(pw*1.015,ph*1.012,.0014),(0,0,-.018))],m.pap,.0008,.0,.05,3)
    F.mark('chart',(pr[0]+pr[2])/2,(pr[1]+pr[3])/2,pr[2]-pr[0],pr[3]-pr[1],'safe','open sheet; lay the live chart over it, or let it show through'); 
    def weight(p,s=1,k=0):
        lathe(smoothp([(0,0),(.034,0),(.037,.004),(.037,.022),(.034,.027),(.022,.030),(.011,.034),(.008,.042),(.014,.050),(.015,.057),(.009,.064),(0,.066)],5),m.brass if k%2 else m.brassc,44,(p[0],p[1],.012)); o=bpy.context.collection.objects[-1]; o.scale=(s,s,s)
    ws=((.095,.135),(.905,.135),(.095,.855),(.905,.855)) if Pt else ((.075,.14),(.925,.14),(.075,.855),(.925,.855))
    for i,(a,b_) in enumerate(ws): weight(F.at(a,b_),1.05,i); F.mark(f'weight{i+1}',a,b_,.09 if Pt else .045,.05 if Pt else .075,'prop','brass weight')
    # near edge: brass bound lip of the table, dividers, rule, pencil
    ye=F.at(0,.955)[1]; blocks([((0,ye-.0,.006),(W*1.5,.012,.022))],m.brass,.003,.0008,.03,4)
    rv=.915 if Pt else .93; r0=F.at(.40 if Pt else .30,rv); L=.40 if Pt else .5
    for dy in(-.017,.017): blocks([((r0[0]+dy*1.2,r0[1]+dy,.007),(L,.026,.009),(0,0,.015))],m.dark,.002,.0008,.03,5)
    for t in(-.32,.32): blocks([((r0[0]+t*L,r0[1],.0135),(.012,.052,.003),(0,0,.45))],m.brass,.001,.0003,.02,6)
    rivets([(r0[0]+t*L+dy*(-.35)*1,r0[1]+dy,.0145) for t in(-.32,.32) for dy in(-.017,.017)],(0,0,1),m.brass,.0045)
    d=F.at(.86 if Pt else .74,.925 if Pt else .94); hinge=np.array([d[0]+.09,d[1]+.012,.012])
    for a in(3.02,3.32): p=np.array([math.cos(a),math.sin(a),0]); tubes([(np.array([hinge,hinge+p*.09,hinge+p*.155,hinge+p*.21]),np.array([.0065,.0058,.0045,.0008]))],m.brassc,10)
    lathe(smoothp([(0,-.004),(.012,-.004),(.013,.004),(.009,.010),(0,.012)],3),m.brass,24,tuple(hinge)); 
    # far edge: lantern, inkwell and quill, coil
    lp=F.at(.13 if Pt else .055,.055 if Pt else .055)
    with grp((lp[0],lp[1],0),(0,0,.3),.56,F): lantern(m,F,5,1.)
    ik=F.at(.86 if Pt else .93,.06 if Pt else .055); lathe(smoothp([(0,0),(.026,0),(.028,.006),(.025,.026),(.013,.034),(.014,.040),(.010,.041),(.009,.03),(0,.03)],4),m.lead,30,(ik[0],ik[1],0)); fe=np.array([ik[0],ik[1],.03]); tp=fe+[-.10,.045,.10]; tubes([(cr([fe,fe+[-.045,.012,.06],tp]),np.linspace(.0018,.0007,17))],m.wax,6)
    def quill(u,q): t=u; b_=cr([fe+[-.030,.008,.04],fe+[-.06,.02,.072],tp],n=20); i=np.clip((t*(len(b_)-1)).astype(int),0,len(b_)-1); p=b_[i]; w=.017*np.sin(np.pi*np.clip(t*.93+.07,0,1))**.6*(1-.10*((t*41)%1>.8)); return p[...,0]+(q-.5)*w*.5,p[...,1]+(q-.5)*w*1.6,p[...,2]+abs(q-.5)*.006
    sheet(quill,80,9,plain('fea','#a9a48e',.7)); rp=F.at(.52 if Pt else .50,.045 if Pt else .035); rope([(rp[0]-.12,rp[1]+.02,.010),(rp[0]-.05,rp[1]-.004,.010),(rp[0]+.02,rp[1]+.012,.010),(rp[0]+.09,rp[1]-.002,.010),(rp[0]+.17,rp[1]+.03,.010)],.009,m.rope)
    lamp((-1.2,1.0,1.3),32,'#ffc588',.35,(0,.0,0)); lamp((1.5,.9,1.0),11,'#62bccf',.5,(0,0,0)); lamp((.0,.2,2.6),3.5,'#ffd9b0',1.2,(0,0,0))
def comp(F,k,out): s=PC(F,k); s.air(.0006); s.bloom(1.1,.14); s.finish(out,1.2,vig=.45)
if __name__=='__main__': go('charttable',build,comp,frame)
