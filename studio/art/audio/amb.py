"""Ambience: every layer is laid on a ring, wrapping over the end, so the loop has no seam to hide."""
from parts import *
import sys,time
class Ring:
    def __init__(s,L): s.L=n_(L); s.d=L; s.x=np.zeros((s.L,2),'f4')
    def put(s,y,t,g=0,p=0): # one event, wrapped
        if y.ndim==1: y=np.stack([y*np.cos((p+1)*np.pi/4),y*np.sin((p+1)*np.pi/4)],1)*1.414
        i=(n_(t)+np.arange(len(y)))%s.L; np.add.at(s.x,i,y*db(g)); return s
    def bed(s,x,g,a=0,b=None,seg=(6,9),xf=2.2,wid=1.,dyn=0): # endless bed from a finite recording: overlapped pieces, different ones left and right
        x=x if x.ndim==1 else x.mean(1); x=rm(cut(x,a,(b or len(x)/SR)-a),-20); D=len(x)/SR; M=np.zeros((s.L,2),'f4')
        for c in (0,1):
            t=0.; k=max(2,round(s.d/ru(*seg))); step=s.d/k
            for j in range(k):
                L=min(step+xf,D-.02); X=min(xf,L-step*.5) if L<step+xf else xf; n=n_(L)
                reps=1 if L>=step+xf-.01 else int(np.ceil((step+xf)/(L-xf*.6)))
                for q in range(reps):
                    o=int(rng.integers(0,max(1,len(x)-n))); y=x[o:o+n].copy(); w=n_(min(xf,L/2)); r=np.sin(np.linspace(0,np.pi/2,w)); y[:w]*=r; y[-w:]*=r[::-1]; y*=db(ru(-dyn,dyn)); i=(n_(j*step+q*(L-min(xf,L/2)))+np.arange(n))%s.L; np.add.at(M[:,c],i,y)
        if wid<1: m=M.mean(1,keepdims=True); M=m+(M-m)*wid
        s.x+=M*db(g); return s
    def swellby(s,per,depth): # slow tide in the level, whole turns in the loop
        t=np.arange(s.L)/s.L*2*np.pi; k=round(s.d/per); s.x*=(db(depth*(np.sin(k*t)*.5-.5)+depth*.3*np.sin((k*2+1)*t+1.3)))[:,None].astype('f4'); return s
    def room(s,room,wet,dry=0): # circular convolution
        I=IR[room]; n=s.L; J=np.zeros((n,2),'f4')
        for a in range(0,len(I),n): J[:len(I[a:a+n])]+=I[a:a+n]
        z=np.fft.irfft(np.fft.rfft(s.x,axis=0)*np.fft.rfft(J,axis=0),n,axis=0).astype('f4'); s.x=s.x*db(dry)+z*db(wet)*1.6; return s
    def add(s,o,g=0): s.x+=o.x*db(g); return s
def rl(x,lo,hi): return lp(hp(x,lo),hi)
def far(y,wet='far',tail=3,g=-3,dry=-8): return verb(y,wet,g,dry=dry,tail=tail)
def ev(R,times,fn): 
    for k,t in enumerate(times): y,g,p=fn(k); R.put(y,t+ru(-.4,.4),g+ru(-1.5,1.),p)
A={}
def amb(k,L):
    def d(f): A[k]=(L,f); return f
    return d
@amb('title',56)
def _(L): # open sea at night: long swell, a bell nobody is ringing, a rope taking weight
    a=Ring(L).bed(rl(F(371153),45,2600),-3,seg=(8,12)).swellby(9.3,7); b=Ring(L).bed(rl(F(392663),35,900),-2,seg=(9,13)); c=Ring(L).bed(rl(F(364694),160,3600),-17,1,21,wid=1).swellby(14,8); w=Ring(L).bed(rl(F(386574),40,500),-10,.3,6,seg=(4,5),xf=1.5)
    R=a.add(b).add(c).add(w); ev(R,(5,27,40.5),lambda k:(far(bbell([220,293.66,220][k],4.5,.95),tail=4),-12,[.35,.4,.3][k])); ev(R,(15,34,49),lambda k:(verb(creak([0,2,4][k],-10,1.4),'flats',-10),-20,-.45)); ev(R,(16.2,35,),lambda k:(rope(k*3+1,-7,.6),-25,-.4)); R.put(far(whale(1,-3,5),'deep',4),21,-21,-.2); return R
@amb('harbour',60)
def _(L): # under the pier: water against piles, boats easing on their lines, the lamp
    b=BL('boat'); R=Ring(L).bed(rl(b[:,0],60,5000),-5,1,40,seg=(8,11)); R.add(Ring(L).bed(rl(F(350759),180,5200),-9,.5,19)); R.add(Ring(L).bed(rl(F(399652),60,1800),-10,1,26).swellby(12,5)); R.add(Ring(L).bed(rl(F(392663),35,420),-11)); R.add(Ring(L).bed(rl(F(236285),300,3000),-27,.3,6.5,seg=(4,5),wid=.2))
    ev(R,(3,11.5,19,28,37.5,46,54),lambda k:(verb(creak([0,1,2,4,0,2,1][k],[-7,-9,-12,-10,-14,-8,-11][k],1.3),'room',-10),-19,[-.5,.4,-.2,.6,-.6,.1,.5][k])); ev(R,(4,12.6,29.5,47),lambda k:(rope(k*2,-4,.6),-22,[-.5,.4,.6,.1][k])); ev(R,(8.5,24,42,57),lambda k:(verb(pk(lp(knock([3,8,0,5][k],-9,.25),900)),'room',-9),-19,[.5,-.6,.3,-.3][k])); ev(R,(17,50),lambda k:(far(lp(fade(sp(cut(F(318092 if k else 73497),3 if k else .1,1.2),.8),.1,.5),1700)),-25,.7-k*1.3)); R.put(far(bbell(220,4,.98),tail=4),33,-17,.6); ev(R,(22,44.5),lambda k:(chain(k+1,-8,1.),-28,-.3)); return R
@amb('b0',48)
def _(L): # Saltmarsh: reeds, thin water, wind with nothing to stop it
    R=Ring(L).bed(rl(F(411846),90,5200),-7,.2,9.6,seg=(4,6),xf=1.6); R.add(Ring(L).bed(rl(F(424740),70,2600),-6,1,13).swellby(12,8)); R.add(Ring(L).bed(rl(F(350759),200,4800),-12,.5,19)); R.add(Ring(L).bed(rl(F(392663),35,500),-9))
    ev(R,(4,13,20,31,39,45),lambda k:(verb(drip(k+1,-4),'flats',-9,tail=1),-20,ru(-.7,.7))); ev(R,(9,26,37),lambda k:(verb(lp(slime(k*5,-9,.4),1500),'flats',-12,tail=1),-19,ru(-.6,.6))); R.put(far(bbell(293.66,4,1),tail=4),17,-18,-.6); R.put(far(lp(sp(cut(F(72718),4.3,1.3),.62),900),tail=4),33.5,-19,.6); return R
@amb('b1',48)
def _(L): # Cinder Coast: a town still burning at the water's edge
    R=Ring(L).bed(rl(F(387924),35,1100),-3,1,19); R.add(Ring(L).bed(rl(F(234550),250,8000),-14,1,13.5,seg=(5,6),xf=1.8)); R.add(Ring(L).bed(rl(F(392663),40,900),-8).swellby(9.6,6)); R.add(Ring(L).bed(hp(dn(F(418274),None,amt=2),700),-22,9,17.5,seg=(4,5),xf=1.2))
    ev(R,(6,19,33,44),lambda k:(far(boom([2,1,4,2][k],-9,1.6),tail=3),-18,ru(-.7,.7))); ev(R,(6.6,33.7),lambda k:(verb(stones(k*2,-6,1.2),'flats',-9),-23,.4-k)); ev(R,(12,26,40),lambda k:(verb(crack(k,-4,.3),'flats',-10),-24,ru(-.6,.6))); R.put(far(thunder(3,-3,5),tail=3),23,-19); return R
@amb('b2',48)
def _(L): # Sunken Nave: stone, drips, water where the floor was
    R=Ring(L).bed(rl(F(392668),350,6000),-15,.5,19); R.add(Ring(L).bed(rl(F(26189),50,900),-11,.3,9,seg=(5,6),xf=2)); R.add(Ring(L).bed(rl(F(350759),180,2600),-13,.5,19)); R.room('hall',-4,-3)
    E=Ring(L); ev(E,[i*2.9+.7 for i in range(16)],lambda k:(drip(k,-5+k%4*2),-17-k%3*3,ru(-.8,.8))); E.room('hall',-1,-5); R.add(E); ev(R,(8,31),lambda k:(verb(bbell([146.83,220][k],5,1),'hall',0,dry=-10),-13,.2-.5*k)); ev(R,(20,42),lambda k:(verb(chain(k+2,-10,1.),'hall',-3,dry=-8),-26,.5-k)); return R
@amb('b3',48)
def _(L): # Blightwood: soft ground, trees that lean, something under the leaves
    R=Ring(L).bed(rl(F(244296),45,1500),-4,4,12.5,seg=(5,6),xf=2); R.add(Ring(L).bed(rl(F(336652),40,900),-8,.5,9.5,seg=(5,6),xf=2).swellby(16,7)); R.add(Ring(L).bed(rl(F(352904),60,1600),-15,.5,14)); R.add(Ring(L).bed(rl(sp(F(134742),.5),120,1300),-24,.5,18))
    ev(R,(4,14,23,33,43),lambda k:(verb(creak([1,2,0,2,4][k],[-14,-17,-12,-19,-16][k],1.6),'flats',-7),-21,ru(-.7,.7))); w=dn(cut(F(144904),1,7),None); ev(R,(9,28,40),lambda k:(far(fade(bp(sp(w[n_(k*2):n_(k*2+1.6)],.7),300,2200),.4,.8),tail=2),-19,ru(-.8,.8))); ev(R,(18,37),lambda k:(verb(bone(k+2,-6,.12),'flats',-9),-25,.6-k)); return R
@amb('b4',48)
def _(L): # Whalebone Flats: dry wind through ribs
    R=Ring(L).bed(rl(F(350578),60,2400),-5,1.5,10.4,seg=(5,6),xf=2).swellby(12,8); R.add(Ring(L).bed(rl(sp(F(361414),.8),60,1700),-7,1,22)); R.add(Ring(L).bed(rl(F(395684),40,700),-9,.5,9.5,seg=(5,6),xf=2)); R.add(Ring(L).bed(rl(F(424740),2000,7000),-27,1,13).swellby(8,10))
    ev(R,(7,30),lambda k:(far(whale(k,-4,5),'deep',4,0),-26,.5-k)); cw=G('equipment-chimes-wood-rattle'); ev(R,(3,16,25,38,44),lambda k:(verb(pk(fade(sp(cut(cw,ru(0,.3),.9),ru(.42,.6)),.02,.6)),'flats',-9),-23,ru(-.7,.7))); ev(R,(20,42),lambda k:(verb(creak(k*2,-15,1.7),'flats',-8),-20,ru(-.5,.5))); return R
@amb('b5',48)
def _(L): # Glass Reef: clear shallow water, and glass that sings when it moves
    st_=BL('stream'); R=Ring(L).bed(rl(st_[:,0],400,7000),-14,5,60); R.add(Ring(L).bed(rl(F(317658),70,3000),-7,1,28).swellby(12,5)); R.add(Ring(L).bed(rl(F(364694),200,4500),-12,1,21))
    g=glass=C('Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass4_D5_Slow_2_Main.wav'); g=pk(cut(g,1,6)); ev(R,(2,18,34),lambda k:(far(fade(sp(g,[.5,.75,.5][k]),1.6,3),tail=4,g=-2),-20,[.4,-.5,0][k])); ev(R,(6,11,21,27,30,41,45),lambda k:(far(pk(fade(tune(cut(F(380669),0,1.4),[587.33,440,698.46,523.25,880,587.33,440][k],250,500),.004,1.)),tail=3,g=-4),-23,ru(-.8,.8))); ev(R,(14,37),lambda k:(verb(drip(k*3,0),'far',-7),-22,ru(-.6,.6))); return R
@amb('b6',48)
def _(L): # the drowned clock hall: it is still keeping time
    R=Ring(L).bed(rl(F(26189),50,700),-12,.3,9,seg=(5,6),xf=2); R.add(Ring(L).bed(rl(F(350759),180,3000),-9,.5,19)); R.add(Ring(L).bed(rl(F(236285),300,2500),-26,.3,6.5,seg=(4,5),wid=.4)); R.room('hall',-6,-2); T=Ring(L)
    for k in range(24): t=k*2.; T.put(pk(lp(knock([3,8][k%2],[-10,-13][k%2],.2),1100)),t,-17-(k%2)*2,.1); T.put(lp(latch(k%2,-9,.12),2600),t+.03,-30,.1); T.put(lp(thump(70,40,.2,0),260),t,-24,.1)
    T.room('hall',-5,-2); R.add(T); ev(R,(11,35),lambda k:(verb(page(k,-3,.3),'hall',-6,dry=-4),-30,.6-1.1*k)); R.put(verb(bbell(146.83,5,.95),'hall',0,dry=-8),24.,-12,.1); ev(R,(6.5,19,29,43),lambda k:(verb(drip(k,-4),'hall',-3,dry=-4),-20,ru(-.7,.7))); R.put(verb(creak(2,-15,1.6),'hall',-6),39.4,-20,-.4); return R
@amb('b7',48)
def _(L): # inside the whale: a slow heart, a breath eight seconds long
    R=Ring(L).bed(rl(sp(G('rumble-deep-rumble'),1.3),40,300),-7,2,50); u=lp(sp(F(395280)[n_(.6):n_(3.9)],.45),520); R.add(Ring(L).bed(u,-10,seg=(4,5),xf=1.6)); br=rl(sp(F(387924),.6),50,700); R.add(Ring(L).bed(br,-6,1,30).swellby(8,12)); R.add(Ring(L).bed(rl(F(350759),150,1800),-13,.5,19))
    for k in range(12): t=k*4.; R.put(lp(thump(64,36,.4,0),190),t,-7,0); R.put(lp(thump(56,34,.35,1),170),t+.42,-11,0)
    ev(R,(9,33),lambda k:(verb(whale(k,-6,5),'deep',0,dry=-6),-23,.4-.8*k)); ev(R,(3,14,22,29,41),lambda k:(verb(drip(k,-8),'deep',-2,dry=-3),-19,ru(-.7,.7))); ev(R,(18,43),lambda k:(verb(creak(0,-19,2.),'deep',-4),-19,ru(-.4,.4))); return R
def finish(R,LU): # level, tame the odd peak without touching the ring's continuity
    x=np.concatenate([R.x[-SR:],R.x,R.x[:SR]]); x=hp(x,32); x=x*db(LU-ilufs(x)); x=limit(x,-12,.2); return x   # one second of the other side each way
if __name__=='__main__':
    for k in sys.argv[1:] or list(A):
        CUR[0]='amb_'+k; seed(sum(map(ord,k))*7); t=time.time(); L,f=A[k]; R=f(L); x=finish(R,-30 if k[0]=='b' else -28); sf.write(f'out/amb_{k}.wav',x,SR,subtype='FLOAT'); s=n_(1); a=x[s-2205:s]; b=x[s+n_(L)-2205:s+n_(L)]; print(k,L,round(time.time()-t),'s',f'I{ilufs(x):.1f} m{mlufs(x):.1f} tp{tpk(x):.1f} ph{ilufs(hp(x,250,4)):.1f}','ring same:',float(np.abs(a-b).max()))
    p='/tmp/snd/used.json'; U=json.load(open(p)); U.update({k:sorted(v) for k,v in USED.items() if k}); json.dump(U,open(p,'w'),indent=0)
