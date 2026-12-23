from pk import *
def frame(v): return Frame(v,90,1.5,2.4,-.42) if v=='p' else Frame(v,90,1.2,2.0,-.36)
def build(F,v):
    m=mats(); Pt=v=='p'; W,H=F.Wm,F.Hm; R=np.random.default_rng(8); fel=(.035,.115,.965,.905) if Pt else (.055,.13,.945,.90); ftm=fabric('felt','#061a1b','#0e3233',7,330,.95,.35,.5,.3)
    sd=lambda X,Y: rrect(X,Y,((fel[0]+fel[2])/2-.5)*W,(.5-(fel[1]+fel[3])/2)*H,(fel[2]-fel[0])*W,(fel[3]-fel[1])*H,.05)
    carved(F,(-.02,-.02,1.02,1.02),sd,m.oak,ftm,.030,.007,.012,.012,1.6,floor=lambda X,Y,d:.0022*fbm(X*7,Y*7,4,s=2),face=lambda X,Y,d:-.004*ss(.004,0,abs(((Y+.03*0)/.105)%1-.5)*.105)*1.0+.0015*fbm(X*6,Y*60,4)-.0025*np.exp(-((d-.030)/.0025)**2)); zf=-.03
    F.mark('felt',(fel[0]+fel[2])/2,(fel[1]+fel[3])/2,fel[2]-fel[0],fel[3]-fel[1],'safe','sunk felt; everything inside the rim is quiet')
    # brass studs and corner plates on the rim
    c=[((fel[0]+fel[2])/2-.5)*W,(.5-(fel[1]+fel[3])/2)*H]; hw,hh=(fel[2]-fel[0])*W/2+.028,(fel[3]-fel[1])*H/2+.028; st=[]
    for t in np.arange(-hw+.09,hw-.08,.047): st+=[(c[0]+t,c[1]+hh,.004),(c[0]+t,c[1]-hh,.004)]
    for t in np.arange(-hh+.09,hh-.08,.047): st+=[(c[0]-hw,c[1]+t,.004),(c[0]+hw,c[1]+t,.004)]
    rivets(st,(0,0,1),m.brass,.0062)
    # oilcloth runner where the hand is laid out
    oc=(.09,.165,.91,.585) if Pt else (.17,.20,.83,.62); cc=F.at((oc[0]+oc[2])/2,(oc[1]+oc[3])/2); ow,oh=(oc[2]-oc[0])*W,(oc[3]-oc[1])*H
    def cl(u,q):
        x=(u-.5)*ow; y=(.5-q)*oh; e=np.minimum(ow/2-abs(x),oh/2-abs(y)); r=np.hypot(ow/2-abs(x),oh/2-abs(y)); curl=.022*ss(.09,0,r)*(np.where((x>0)==(y>0),1.,.25)); hem=.0016*np.exp(-((e-.010)/.0016)**2); return cc[0]+x+.004*fbm(y*8,y*0,3),cc[1]+y+.004*fbm(x*8,x*0+5,3),zf+.006+.0022*fbm(x*5,y*5,4,s=9)+curl-hem
    sheet(cl,300,260,oilcloth('oil','#0a2a2d','#16454a',.50),.0015); F.mark('oilcloth',(oc[0]+oc[2])/2,(oc[1]+oc[3])/2,oc[2]-oc[0],oc[3]-oc[1],'surface','oilcloth runner for the main skill or the deck')
    # props on the rim and in the corners
    q=F.at(.075,.925) if Pt else F.at(.03,.80)
    CO=[]
    for i in range(16): k=i%3; x,y=[(0,0),(.034,.012),(.012,-.034)][k]; lathe(smoothp([(0,.003),(.011,.003),(.0125,.0038),(.0135,.002),(.0135,0)],2),m.brassc if i%4 else m.copper,24,(q[0]+x+R.normal(0,.0012),q[1]+y+R.normal(0,.0012),.004+(i//3)*.0038))
    cup=F.at(.93,.075) if Pt else F.at(.968,.18); lathe(smoothp([(0,.004),(.030,.0),(.032,.010),(.033,.06),(.036,.075),(.0335,.075),(.030,.055),(.029,.032),(0,.031)],4),m.lead,36,(cup[0],cup[1],.0),wob=.02); lathe([(0,.050),(.0305,.050)],plain('rum','#1a0b06',.05),30,(cup[0],cup[1],0)); pip([(cup[0]+.033,cup[1],.06),(cup[0]+.058,cup[1]+.006,.052),(cup[0]+.056,cup[1]+.006,.022),(cup[0]+.032,cup[1],.014)],.0045,m.lead)
    # face-down deck, worn backs
    d=F.at(.90,.945) if Pt else F.at(.970,.62); cb=rmap('cardb',['#3a1518','#4a1c1c','#351316'],.6); blocks([((d[0]+R.normal(0,.001),d[1]+R.normal(0,.001),.004+i*.0022),(.075,.105,.0016),(0,0,1.45+R.normal(0,.03))) for i in range(14)],cb,.001,.0003,.03,5)
    blocks([((d[0]-.12,d[1]+.006,.004),(.075,.105,.0018),(0,0,1.9)),((d[0]-.155,d[1]-.006,.007),(.075,.105,.0018),(0,0,1.25))] if Pt else [((d[0]-.004,d[1]+.16,.004),(.075,.105,.0018),(0,0,.3))],cb,.001,.0003,.03,6)
    # clasp knife and pipe on the near rim
    kn=F.at(.42,.955) if Pt else F.at(.40,.96); blocks([((kn[0]+.075,kn[1],.012),(.11,.019,.015),(0,0,.05))],m.dark,.006,.001,.015,9); rivets([(kn[0]+.045,kn[1]-.001,.0195),(kn[0]+.105,kn[1]+.002,.0195)],(0,0,1),m.brass,.004); sheet(lambda u,w:(kn[0]+.022-u*.11,kn[1]-.002-u*.005+(w-.5)*.019*(1-u**2.4),.012+.0025*(1-abs(w-.5)*2)*(1-u)),40,7,m.iron)
    # lantern standing on the far rim, candle opposite; the light itself hangs over the table
    lp=F.at(.13 if Pt else .10,.045 if Pt else .052)
    with grp((lp[0],lp[1],0),(0,0,.6),.55,F): lantern(m,F,4.5,1.)
    cd=F.at(.72 if Pt else .90,.055 if Pt else .055); lathe(smoothp([(0,.002),(.038,.002),(.044,.010),(.042,.012),(.034,.006),(0,.006)],3),m.brass,32,(cd[0],cd[1],0)); candle((cd[0],cd[1],.006),m,.075,.017,F,.55,3)
    lamp((-.10,.62,1.05),7,'#ffbe78',.16,(0,.10,0)); lamp((-1.1,.9,1.3),17,'#ffd2a0',.4,(0,0,0)); lamp((1.4,.8,1.0),11,'#62bccf',.5,(0,0,0))
def comp(F,k,out): s=PC(F,k); s.air(.0006); s.bloom(1.1,.14); s.finish(out,1.3,vig=.4)
if __name__=='__main__': go('cardtable',build,comp,frame)
