"""Every effect, designed: transient + body + texture + tail. run: python3 fx.py [names]  -> out/<name>_<i>.wav"""
from parts import *
import lib,sys,time
X={}
def fx(name,n=1,L=-20,ch=1,mx=None,lo=28):
    def d(f): X[name]=dict(f=f,n=n,L=L,ch=ch,mx=mx,lo=lo); return f
    return d
A4,D5,C5,F5=440.,587.33,523.25,698.46
glassD=lambda: C('Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass4_D5_Slow_2_Main.wav')
tremE=lambda a,b: VG(SC+'Trem/BKCtbss_Trem_E0_v1_rr1.wav')[n_(a):n_(b)]
def tremD(a,b): return sp(tremE(a,b),73.42/82.41)   # E string tremolo let down to D
def under(a,b,f,r=1): return rm(fade(lp(sp(F(395280)[n_(a):n_(b)],r),f),.05,min(.5,(b-a)*.35)),-20)   # bubbles heard from below the surface
# ================= interface: small, dry, close =================
@fx('ui',4,-31,mx=.14)
def _(i): m=Mix(.3); m(lp(knock([4,6,1,7][i],5,.05),3200),0,-4); m(drip(i,7)[:n_(.06)],.006,-13); m(sub(210,120,.05,.01),0,-9); return verb(m.x,'room',-20,tail=.1)
@fx('tab',3,-29,mx=.3)
def _(i): m=Mix(.5); m(lp(knock([2,5,8][i],0,.09),2600),0,-3); m(rope(i*3,2,.16),.012,-8); m(lp(knock([5,8,2][i],-3,.09),1700),.09,-9); return verb(m.x,'room',-18,tail=.15)
@fx('open',3,-28,mx=.5)
def _(i): m=Mix(.8); m(lp(knock(i+3,-4,.14),1800),0,-4); m(cloth(i,-2,.28),.004,-6); m(rope(4+i,-2,.25),.03,-9); m(latch(1,-5),.17,-15); return verb(m.x,'room',-15,tail=.2)
@fx('close',3,-28,mx=.45)
def _(i): m=Mix(.7); m(lp(knock(i,-6,.16),1500),0,0); m(cloth(i+1,-4,.2),.01,-9); m(sub(130,74,.12,.02),0,-9); m(latch(0,-6),.03,-17); return verb(m.x,'room',-15,tail=.18)
@fx('deny',2,-27,mx=.4)
def _(i): # a door that is barred: two dull pushes, no pitch
    m=Mix(.6)
    for t,g in((0,0),(.105,-3)): m(lp(knock(8-i,-9,.12),900),t,g); m(sub(105,66,.12,.02),t,g-2); m(lp(latch(1,-10),1700),t+.01,g-13)
    return verb(m.x,'room',-17,tail=.12)
@fx('draw',5,-30,mx=.25)
def _(i): m=Mix(.4); m(page(i,1+i*.4,.14),0,0); m(rope(i,5,.08),.03,-16); return lp(verb(m.x,'room',-22,tail=.08),7500)
@fx('card',4,-28,mx=.22)
def _(i): m=Mix(.4); m(page(i+2,-3,.09),0,-3); m(lp(knock([1,4,6,7][i],3,.05),2600),.012,-3); m(drip(i,4)[:n_(.05)],.03,-18); return verb(m.x,'room',-20,tail=.1)
@fx('play',4,-22.5,mx=.6)
def _(i): # a card laid down on a wet hatch
    m=Mix(.7); m(page(i,-5,.12),0,-7); m(whoosh(1+2*i,1,.12),0,-12); m(thump(118,58,.16,i),.042,-2); m(lp(knock(i+2,-5,.16),2200),.042,-2); m(mud(i*3+1,2,.14),.05,-12); return verb(m.x,'room',-13,tail=.3)
@fx('shuffle',2,-29,mx=.75)
def _(i):
    m=Mix(.9)
    for k in range(9): m(page(k+i,ru(-3,2),.07),k*.055+(ru(0,.018) if k else 0),ru(-7,-1),ru(-.2,.2))
    return verb(m.x,'room',-19,tail=.12)
@fx('equip',3,-24,mx=.8)
def _(i): # oilskin, strap, iron buckle, weight settling
    m=Mix(1.); m(lp(knock(i+4,-4,.1),1800),0,-9); m(cloth(i,-3,.25),0,-5); m(rope(6+i,-4,.3),.05,-7); m(pk(hit(GG('arsenal-belt-buckle',i),0,.3)),.17,-7); m(thump(105,60,.16,i),.16,-6); m(clang(9+i,-8,.4),.175,-19); return verb(m.x,'room',-14,tail=.3)
@fx('craft',3,-20,mx=1.8)
def _(i): # iron on iron over the water-barrel: strike, answer, quench
    m=Mix(1.8); an=pk(hit(F(434339),1+i,.9)); m(tune(an,1174.66,600,4000,.01,.2),0,-13); m(clang([9,29,14][i],-7,1.),0,-4); m(thump(110,52,.2,i),0,-4); m(clang([29,14,9][i],-2,.8),.21+i*.012,-11,.2); m(rm(fade(hp(cut(F(213802),2+i,.9),1200),.05,.7),-20),.3,-13); m(drops(.5,9),.32,-20); return verb(m.x,'room',-10,tail=.5)
@fx('got',3,-29,mx=.4)
def _(i): m=Mix(.5); m(lp(knock(i+1,1,.07),2400),0,-5); m(cloth(i,2,.12),.004,-7); m(drip(i+1,3)[:n_(.08)],.03,-14); return verb(m.x,'room',-19,tail=.12)
@fx('dot_say',4,-31,mx=.24)
def _(i): m=Mix(.4); m(lp(knock([2,7,4,8][i],[-2,0,2,-1][i],.09),1700),0,-2); m(drip(i,-3)[:n_(.07)],.012,-15); return verb(m.x,'room',-18,tail=.12)
# ================= the brand =================
def motif(m,t0=0,g=0,sl=1.,d=5,soft=.5,down=1):
    for t,f,v,p in((0,A4,-3.5,-.25),(.62,D5,0,.18),(1.72,C5,-4.5,-.12),(2.3,F5,-1,.22)): m(bbell(f/down,d,soft),t0+t*sl,g+v,p)
@fx('title',1,-21,2,8.5)
def _(i): # the buoy rocks twice, out past the harbour mouth
    m=Mix(7); motif(m,.45,-4,1,4.6,.6); y=verb(m.x,'far',-8); y=verb(y,'flats',-16)
    q=Mix(len(y)/SR); q(y); s=fade(cut(F(245683),2,6),1.4,3.2); q(rm(lp(s,900),-34),0,0,-.3,.8); q(rm(lp(fade(cut(F(364694),3,6),1.2,3),1800),-38),0,0,.3,.9); q(creak(1,-9,1.3),.9,-27,-.4); return q.x
@fx('tide_up',1,-20,2,3.2)
def _(i): # water comes in round the ankles and closes
    m=Mix(2.6); w=cut(F(391974),18.2,2.6); m(env(rm(w,-16),[(0,-24),(.55,0),(1.1,-6),(2.6,-40)]),0,0,-.35,.8); w=cut(F(425074),6.6,2.4); m(env(rm(w,-16),[(0,-30),(.6,0),(1.2,-8),(2.4,-40)]),.04,-2,.4,.8); m(splash(0,-5,.6),.5,-10); m(bbell(A4/2,2,.9),.62,-13); return verb(m.x,'flats',-15,tail=1.2)
@fx('tide_down',1,-20.5,2,3.2)
def _(i): # and draws off over stones
    m=Mix(2.4); w=rev(cut(F(391974),18.2,2.2)); m(env(rm(w,-16),[(0,-8),(.2,0),(1,-7),(2.2,-44)]),0,-1,.35,.8); m(env(rm(hp(cut(F(245681),0,1.7),300),-18),[(0,-14),(.4,0),(1.7,-30)]),.12,-5,-.3,.7); m(drops(1.1,14),.5,-17); m(bbell(F5/2,2,.9),.55,-13); return verb(m.x,'flats',-15,tail=1.2)
@fx('unlock',1,-22,2,2.6)
def _(i): m=Mix(2.4); m(latch(1,-7),0,-9); m(lp(knock(3,-7,.2),1500),.02,-5); m(creak(2,-6,.7),.04,-22); m(bbell(C5,1.8,.6),.1,-11,-.15); m(bbell(F5,2.1,.6),.36,-8,.15); return verb(m.x,'flats',-13,tail=1.)
@fx('level',1,-16,2,5.4)
def _(i): # the lamp is turned up: a held bass, bowed iron rising to the bell
    m=Mix(5); m(thump(80,36,.6,1),0,-3); m(rm(bass('D1',73.42,4.6),-20),0,-1); m(swell(rm(vibow(0,220,2.2),-22),2.1,1.4),0,-3,-.4,.4); m(fade(rm(vibow(3,293.66,4),-22),.5,2),.35,-3,.35,.4); m(fade(rm(vibow(4,440,3.6),-22),.7,2),.7,-6,-.2,.5); motif(m,.55,-10,.62,3.6,.5); m(fire(2,-3,1.6),.0,-16,0,.6); m(rm(fade(glassD()[:n_(4)],1.2,1.5),-24),.9,-3,.2,.5); return verb(m.x,'far',-12)
# ================= blows =================
def blow(i,f=(105,48),d=.2,g=0): # the shared weight under every element
    m=Mix(.9); m(thump(f[0]*ru(.95,1.06),f[1]*ru(.95,1.05),d,i),0,g); m(lp(pk(hit(sp(GG('kenney-impact-impact-punch-heavy',i),ru(.75,.9)),0,.2)),2600),0,g-3); return m
@fx('hit',4,-20,mx=.5)
def _(i): m=blow(i); m(knock(i,-3,.12),0,-6); m(mud(i*2,-2,.18),.012,-8); m(drops(.25,4),.03,-15); return verb(m.x,'flats',-23,tail=.45)
@fx('hit_phys',5,-20,mx=.55)
def _(i): # bone and old iron
    m=blow(i); m(bone(i,-4,.12),0,-3); m(clang([10,4,15,21,7][i],-5,.32),.001,-9); m(crack(i,-2,.16),.012,-8); m(mud(i*3,-3,.18),.02,-11); return verb(m.x,'flats',-23,tail=.45)
@fx('hit_fire',5,-20,mx=.7)
def _(i): # a lungful of flame hitting something wet
    m=blow(i,(92,44)); m(fire(3,ru(-3,0),.45,at=i),0,-3); m(fire(1,3+ru(-1,1),.35),0,-6); m(crackle(.4,1,i*.8),.05,-9); m(rm(fade(hp(cut(F(213802),1+i,.4),2500),.01,.35),-20),.06,-9); return verb(m.x,'flats',-24,tail=.45)
@fx('hit_cold',5,-20,mx=.6)
def _(i): # river ice giving way
    m=blow(i,(110,55),.15,-2); m(ice(3,-7+i,.2),0,-3); m(ice(i,-3,.3),.004,-6); m(grain(ice(0,2,.4),.3,7,(.02,.06),(.9,1.5),lambda u:1-u*.8),.03,-14); m(knock(i+3,-9,.12),0,-9); return verb(lp(m.x,9500),'flats',-21,tail=.5)
@fx('hit_light',5,-20,mx=.6)
def _(i): # a dry snap to earth, then the smell of it
    m=blow(i,(98,46),.16,-3); m(hp(sp(strike(.5),1.25+.08*i),90),0,-1); m(zap(i,-2,.28),.004,-7); m(zap(i+5,3,.1),.12+.02*i,-14); return verb(m.x,'flats',-20,tail=.5)
@fx('hit_void',5,-20,mx=.8)
def _(i): # sound pulled in, then a body under water
    m=Mix(1); m(swell(lp(rev(splash(i,-12,.4)),1500),.1,1.5),0,-6); m(pk(lp(boom(1,-9,.7),420)),.055,-1); m(thump(74,33,.32,i),.055,0); m(lp(slime(i*3,-9,.35),1300),.06,-6); m(under(.6+i*.4,1.1+i*.4,700),.1,-6); return verb(m.x[n_(.047):],'flats',-19,tail=.6)
@fx('dot',5,-29,mx=.35)
def _(i): m=Mix(.5); m(crackle(.2,1,i*1.3),0,-7); m(slime(i*2+1,2,.16),0,-4); m(drip(i,-2)[:n_(.09)],.03,-10); return verb(m.x,'flats',-26,tail=.2)
@fx('crit',4,-15.5,mx=1.1)
def _(i): # the same blow, meant
    m=Mix(1.3); m(thump(150,38,.42,i),0,1); m(boom(3,-1+i*.5,.6),0,-5); m(crack(i*2,-5,.3),0,-1); m(bone(i,-7,.14),.004,-3); m(clang([10,14,29,4][i],-9,.8),.002,-6); m(splash(i+2,-4,.5),.035,-10); m(drops(.6,10),.08,-15); return verb(sat(m.x*.8,1.5),'flats',-17,tail=.8)
@fx('cull',3,-16,mx=1.2)
def _(i): # one long blade stroke, then the weight dropping
    m=Mix(1.3); m(pk(hit(sp(GG('arsenal-sword-table-leg-scrape',i),.8),0,.3)),0,-10); m(whoosh(0,-2,.3),0,-6); m(thump(88,36,.35,i),.13,1); m(crack(1,-7,.25),.13,-3); m(lp(slime(i*2,-7,.3),2000),.14,-4); m(knock(8,-10,.2),.3,-10); m(drops(.5,8),.2,-14); return verb(m.x,'flats',-18,tail=.8)
@fx('boom',4,-15,mx=2.)
def _(i): # a hold going up under a hull
    m=Mix(2.1); m(boom([0,3,1,0][i],[-2,-1,-4,-5][i],1.5),0,0); m(thump(130,30,.7,i),0,0); m(crack(i,-4,.3),0,-6); m(stones(i,-4,.9),.09,-9,.1,.5); m(splash([0,3,2,1][i],-6,.6),.12,-8,0,.4); m(drops(1.1,18),.3,-15); return verb(sat(m.x*.75,1.4),'flats',-13,tail=1.2)
@fx('die',6,-21.5,mx=.9)
def _(i): # wet bones coming apart and going down
    m=Mix(1.); m(pk(lp(sp(fade(GG('rpg-npc-shade-shade',[0,3,6,8,11,13][i]),.004,.1),.66),1700)),0,-7); m(bone(i,-5,.12),0,-4); m(bone(i+2,-8,.12),.07+.01*i,-7); m(thump(96,48,.2,i),.05,-3); m(mud(i*4,-4,.22),.09,-6); m(splash(i+1,-3,.35),.12,-9); m(drops(.4,6),.2,-15); return verb(m.x,'flats',-20,tail=.6)
@fx('die_big',3,-17,mx=2.2)
def _(i): m=Mix(2.3); m(growl([1,4,2][i],-9,1.1),0,-3); m(crack(i*2,-8,.3),.02,-3); m(creak(i,-12,.8),.1,-12); m(thump(82,34,.4,i),.0,-2); m(thump(70,29,.5,i+1),.42,0); m(splash(0 if i%2 else 3,-7,.6),.44,-4,0,.4); m(bone(i,-10,.14),.3,-7); m(stones(i+2,-6,.7),.47,-14,0,.5); m(drops(.9,16),.6,-13); return verb(m.x,'flats',-11,tail=1.)
@fx('miss',3,-28,mx=.45)
def _(i): m=Mix(.6); m(whoosh(1+2*i,-1,.3),0,0); m(drops(.2,3),.12,-15); return verb(m.x,'flats',-24,tail=.3)
@fx('shot',3,-24,mx=.6)
def _(i): m=Mix(.7); m(lp(knock(i+5,2,.08),4000),0,-3); m(pk(hit(sp(GG('arsenal-arrow-grab-from-quiver',i),.9),0,.1)),0,-11); m(whoosh(5+2*i,2,.28),.02,-6); return verb(m.x,'flats',-20,tail=.4)
# ================= you =================
@fx('ouch',4,-17,mx=.9)
def _(i): # close: oilskin, ribs, breath knocked out. No voice, only air
    m=Mix(1.); m(thump(140,50,.26,i),0,1); m(lp(pk(hit(sp(GG('kenney-impact-impact-punch-heavy',i+1),.8),0,.25)),2400),0,-1); m(cloth(i,-6,.2),0,-9); m(crack(i+1,-6,.15),.004,-10); m(lp(breath(i%4,3,.35),2600),.07,-11); m(mud(i*3+2,-4,.18),.02,-11); return verb(m.x,'room',-15,tail=.3)
@fx('ouch_big',2,-13.5,2,3.4)
def _(i): # the lights go: a blow, then your own blood and the water over your ears
    m=Mix(3.2); m(thump(170,31,.85,i),0,2); m(boom(3,-3,1.),0,-4); m(crack(2+i,-7,.3),0,-3); m(clang(29,-12,1.2),.002,-8); m(splash(0,-6,.6),.05,-9,0,.5); m(lp(breath(1,1,.5),1800),.14,-10); m(env(under(.6,3.4,420),[(0,-20),(.5,0),(2,-6),(2.8,-40)]),.25,-2,0,.9)
    for t,g in((.75,-6),(.97,-10),(1.7,-11),(1.92,-15)): m(lp(thump(62,38,.22,i),240),t,g)
    return verb(m.x,'flats',-12,tail=1.4)
@fx('block',4,-18,mx=1.)
def _(i): # iron-bound wood taking it
    m=Mix(1.); m(knock([0,3,8,2][i],-7,.25),0,-1); m(thump(112,58,.2,i),0,-2); m(clang([2,12,19,27][i],-7,.9),.001,-3); m(clang([5,8,24,17][i],-1,.4),.012,-13); return verb(m.x,'flats',-19,tail=.6)
@fx('dodge',3,-24,mx=.6)
def _(i): m=Mix(.7); m(whoosh(i*2,-2,.4),0,-2); m(cloth(i+1,-1,.24),.03,-6); m(mud(i*5,0,.16),.17,-9); return verb(m.x,'flats',-24,tail=.3)
@fx('ward',3,-19,mx=1.4)
def _(i): # lantern glass and salt: struck, holding
    m=Mix(1.5); m(ice(3,-10,.25),0,-6); m(fade(tune(pk(cut(F(380669),0,1.2)),D5,250,500),.001,.8),0,-5); m(bbell(A4,1.1,.4),.004,-9); m(thump(104,62,.16,i),0,-4); m(grain(ice(1,4,.3),.4,6,(.02,.05),(1,1.6)),.04,-20); return verb(m.x,'flats',-12,tail=.8)
@fx('flask',2,-21,mx=1.5)
def _(i): # cork, three swallows, warmth
    m=Mix(1.6); m(pk(hit(GG('accessory-bottle-glass-uncork',i),0,.12)),0,-5)
    for k,t in enumerate((.18,.4,.63)): m(lp(pk(hit(sp(F(317654),[.95,1.05,.88][k]),0,.22)),1100),t,-4-k)
    m(rm(fade(cut(F(415668),.4,.8),.1,.4),-30),.15,0); m(fade(rm(vibow(0,220,1.2),-22),.35,.7),.45,-4); m(lp(breath(3,-4,.5),1500),.85,-17); return verb(m.x,'room',-13,tail=.3)
@fx('tonic',2,-21,mx=1.5)
def _(i): m=Mix(1.6); m(pk(hit(GG('accessory-bottle-glass-uncork',i+2),0,.12)),0,-5); m(lp(pk(hit(sp(F(317654),1.25),0,.2)),1600),.16,-5); m(lp(pk(hit(sp(F(317654),1.4),0,.2)),1800),.33,-6); m(fade(rm(vibow(4,440,1.2),-24),.25,.7),.35,-3); m(fire(2,2,.7),.4,-15); return verb(m.x,'room',-12,tail=.3)
# ================= ailments =================
@fx('freeze',3,-19,mx=1.4)
def _(i): # ice walks over it and locks
    m=Mix(1.5); m(grain(ice(0,-4,.4),.32,16,(.02,.07),(.7,1.4),lambda u:.3+u),0,-4); m(crack(2+i,4,.25),.05,-11); m(ice(3,-11,.3),.3,-2); m(thump(120,52,.2,i),.3,-3); m(creak(1+i%2,2,.5),.02,-21); m(grain(ice(1,-1,.3),.5,8,(.02,.06),(.8,1.4),lambda u:1-u),.36,-13); return verb(lp(m.x,9000),'flats',-16,tail=.8)
@fx('chill',3,-25,mx=.8)
def _(i): m=Mix(.9); m(grain(ice(0,-2+i,.4),.35,9,(.02,.06),(.8,1.4),lambda u:1-u*.6),0,-3); m(lp(breath(i,4,.4),3000),0,-15); return verb(lp(m.x,8500),'flats',-13,tail=.5)
@fx('burn',3,-24,mx=.9)
def _(i): m=Mix(1.); m(fire(4,2,.6),0,-4); m(crackle(.7,1,i*1.7),.02,-3); m(lp(fire(1,-4,.4),500),0,-6); return verb(m.x,'flats',-23,tail=.4)
@fx('shock',3,-24,mx=.7)
def _(i): m=Mix(.8); m(zap(i,-4,.3),0,-3); m(zap(i+6,-1,.12),.16,-7); m(hp(sp(strike(.2),1.6),200),0,-7); return verb(m.x,'flats',-20,tail=.4)
@fx('poison',3,-24,mx=.9)
def _(i): m=Mix(1.); m(lp(rm(fade(cut(F(352904),2+i*3,.6),.02,.4),-20),2400),0,-6); m(slime(i*3+1,-4,.3),0,-3); m(slime(i*2,-8,.3),.17,-8); m(rm(fade(hp(cut(F(213802),4,.5),3000),.05,.4),-20),.03,-16); return verb(m.x,'flats',-23,tail=.4)
@fx('bleed',3,-24,mx=.6)
def _(i): m=Mix(.7); m(pk(hit(sp(GG('kenney-rpg-knife-slice',i),.72),0,.18)),0,-5); m(slime(i*2+4,-2,.2),.02,-3); m(drops(.25,5),.08,-10); return verb(m.x,'flats',-24,tail=.3)
@fx('hex',2,-24,mx=1.6)
def _(i): # somebody says your name into the water
    m=Mix(1.7); w=dn(cut(F(144904),2.2+i*1.7,.9),None); m(fade(rm(lp(sp(w,.62),2600),-20),.08,.6),0,-2); m(fade(rm(bp(rev(w),500,2600),-24),.1,.4),.2,-4,.4); m(lp(growl(1,-13,.9),400),0,-9); return verb(m.x,'flats',-9,tail=.9)
@fx('mend',2,-26,mx=1.3)
def _(i): m=Mix(1.4); m(lp(rm(fade(cut(F(395280),1+i,.7),.1,.4),-20),1200),0,-4); m(fade(rm(vibow(0,146.8,1.),-22),.25,.6),.05,-5); return verb(m.x,'flats',-14,tail=.6)
# ================= casting =================
@fx('cast_fire',3,-17,mx=1.6)
def _(i): # lamp oil catching all at once
    m=Mix(1.8); m(fire(4,-1+i,1.4),0,0,0,.3); m(fire(1,-4,.9),.005,-1); m(fire(3,-4,.7,at=i),0,-4); m(thump(90,40,.45,i),.005,-2); m(crackle(1.,1,i*1.5),.14,-8); return verb(m.x,'flats',-17,tail=1.)
@fx('cast_cold',3,-18,mx=1.6)
def _(i): # breath off deep water, freezing as it goes
    m=Mix(1.8); m(rm(lp(sp(cut(F(343928),0,.9),.62),4200),-18),0,-3,0,.3); m(grain(ice(0,-3+i,.4),.6,16,(.03,.09),(.6,1.3),lambda u:.5+.5*np.sin(np.pi*u)),.03,-5); m(ice(3,-13,.3),.0,-5); m(thump(105,46,.3,i),.0,-4); m(fade(tune(pk(cut(F(380669),0,1.2)),D5,250,500),.002,.9),.01,-16); return verb(lp(m.x,9500),'flats',-14,tail=1.2)
@fx('cast_light',3,-15.5,mx=2.2)
def _(i): # down the lightning rod
    m=Mix(2.4); m(sp(strike(2.),[1,.88,1.1][i]),0,2); m(sat(hp(sp(strike(.4),1.7),900),3),0,-7); m(zap(i,-1,.35),0,-7); m(thump(120,34,.5,i),.004,0); m(zap(i+4,-5,.2),.22+.03*i,-13); m(thunder(i%2,2,1.8),.05,-6,0,.6); return verb(m.x,'flats',-17,tail=1.4)
@fx('cast_void',3,-17,mx=2.)
def _(i): # the tide goes out of the air, and comes back
    m=Mix(2.2); m(swell(lp(rev(sp(cut(F(316744),0,1.),.7)),1400),.12,2.),0,-4,0,.5); m(lp(boom(1,-10,1.),380),.11,1); m(thump(66,27,.8,i),.11,1); m(lp(growl(4,-15,1.1),600),.12,-5); m(under(.7+i*.5,1.7+i*.5,620),.2,-4,0,.6); m(whale(1,-5,1.2),.1,-15); return verb(m.x,'far',-13,tail=1.4)
@fx('cast_phys',4,-17.5,mx=1.2)
def _(i): # iron through air into something that gives
    m=Mix(1.4); m(whoosh([0,1,4,3][i],-2,.24),0,-5); m(thump(108,40,.32,i),.085,1); m(clang([10,14,4,21][i],-6,.8),.085,-6); m(crack(i,-5,.22),.086,-4); m(mud(i*4+1,-5,.22),.1,-8); m(drops(.4,6),.15,-15); return verb(m.x,'flats',-18,tail=.8)
@fx('cast_rite',3,-19,mx=2.8)
def _(i): # a low bell and rope drawn through the hand
    m=Mix(2.8); m(bbell([146.83,220,174.61][i],2.6,.9),0,0); m(rm(bass('D1',73.42,2.2),-22),.0,-2); m(rope(i*2,-5,.5),.02,-12); m(fade(rm(vibow(0,220,2),-24),.4,1.2),.08,-4); m(thump(80,45,.25,i),0,-5); return verb(m.x,'far',-12,tail=1.4)
@fx('summon',2,-17.5,mx=2.4)
def _(i): # hands up out of the mud
    m=Mix(2.5)
    for k in range(6): m(mud(k*3+i,-7,.24),.0+k*.085,-9+k,ru(-.4,.4))
    m(lp(rm(cut(F(352904),3,.9),-20),1500),0,-5); m(creak(i,-9,.8),.05,-17); m(bone(i,-7,.12),.33,-6); m(bone(i+2,-9,.12),.47,-5); m(thump(74,33,.45,i),.56,0); m(growl(1,-10,.9),.45,-7); m(splash(3,-5,.5),.56,-7); m(drops(.7,12),.7,-13); return verb(m.x,'flats',-12,tail=1.)
@fx('minion',4,-25,mx=.45)
def _(i): m=Mix(.6); m(bone(i,-2,.1),0,-2); m(whoosh(3+i*2,0,.18),0,-9); m(mud(i*2,0,.13),.05,-7); return verb(m.x,'flats',-24,tail=.3)
# ================= the enemy =================
@fx('spawn',5,-27,mx=.6)
def _(i): m=Mix(.7); m(mud(i*4+2,-6,.24),0,-2); m(splash(i+1,-5,.3),.05,-8); m(lp(thump(78,46,.16,i),300),.01,-6); m(drops(.2,4),.15,-14); return verb(m.x,'flats',-20,tail=.4)
@fx('step',6,-28,mx=.42)
def _(i): m=Mix(.5); m(mud(i*4,-3,.2),0,-1); m(sub(90,52,.09,.02),.005,-9); m(splash(i,2,.2),.03,-13); return verb(m.x,'flats',-24,tail=.3)
@fx('slam',3,-13,2,3.2)
def _(i): # the whole sea bed jumps
    m=Mix(3.); m(thump(150,25,1.2,i),0,3); m(boom([0,3,0][i],-6,1.7),0,0,0,.3); m(pk(hit(sp(drum(i),.8),0,1.6)),0,-2); m(crack(i,-9,.35),0,-3); m(clang(29-i,-14,1.4),.002,-9); m(stones(i,-7,1.2),.12,-7,.2,.7); m(stones(i+3,-3,.8),.3,-11,-.3,.7); m(splash(0,-8,.7),.1,-6,-.2,.8); m(creak(i+3,-13,1.),.15,-15,.3); m(drops(1.6,30),.35,-12); return verb(sat(m.x*.7,1.5),'flats',-9,tail=1.8)
@fx('stagger',3,-14.5,2,3.)
def _(i): # a shell or a spine giving way, and a bell-clear note of iron
    m=Mix(2.8); m(crack(1,-10,.35),0,0); m(crack(i*2,-6,.3),.03,-3); m(thump(125,33,.6,i),0,1); m(clang([29,9,14][i],-10,1.9),.001,-1); m(tune(pk(cut(F(353233),.03,2.4)),293.66,380,620),.002,-9); m(growl([3,1,4][i],-8,1.2),.1,-7); m(grain(crack(0,-3,.3),.6,12,(.02,.06),(.6,1.3),lambda u:1-u),.08,-8); m(splash(3,-6,.5),.3,-10,0,.5); return verb(m.x,'flats',-10,tail=1.4)
@fx('charge',2,-18,2,3.4)
def _(i): # it draws breath. So does the water
    m=Mix(3.2); d=1.35; m(swell(rm(growl(5 if i else 0,-12,d),-18),d,1.6),0,0,0,.3); m(swell(rm(lp(rev(cut(F(391974),18.4,1.6)),1600),-18),d,2.2),0,-3,0,.9); m(swell(rm(tremD(.5,2.3),-20),d,1.8),0,-3)
    for k in range(6): m(lp(thump(58,36,.2,k),200),d*(1-.68**k)+.02,-13+k*2)
    m(creak(4,-14,.8),.5,-19); m(lp(breath(1,-9,.9),900),1.3,-10); return verb(m.x,'flats',-12,tail=1.5)
@fx('turn',2,-25,2,3.6)
def _(i): # the tide steps in one pace
    m=Mix(3.2); a=[(425074,6.4),(391974,19.0),(364694,8.)][i]; m(env(rm(lp(cut(F(a[0]),a[1],2.9),3200),-18),[(0,-26),(.7,0),(1.5,-6),(2.9,-40)]),0,0,-.3,.9); m(env(rm(cut(F(400660),3+i*5,2.4),-20),[(0,-30),(.9,0),(2.4,-34)]),.25,-6,.4,.7); m(lp(thump(56,33,.5,i),180),.05,-7); m(bbell(A4/4,2.2,1),.02,-14)
    for k,(t,p) in enumerate(((.25,-.5),(.55,.45),(.86,-.3))): m(mud(k*3+i,-6,.2),t,-15,p); m(sub(80,46,.12,.02),t,-18)
    return verb(m.x,'flats',-14,tail=1.2)
@fx('wave',2,-20,2,3.4)
def _(i): # more of them, walking in with the water
    m=Mix(3.); m(env(rm(cut(F(425074),6.2+i*.2,2.8),-18),[(0,-24),(.6,0),(1.5,-8),(2.8,-40)]),0,-1,-.2,.9); m(lp(growl([1,2][i],-11,1.4),900),.25,-8,.3); m(lp(growl([2,0][i],-14,1.2),700),.6,-12,-.5)
    for k in range(7): m(mud(k*2+i,-7,.2),.35+k*.13+ru(0,.05),-14,ru(-.7,.7))
    m(lp(thump(60,32,.5,i),200),.4,-6); return verb(m.x,'far',-12,tail=1.4)
# ================= places and moments =================
@fx('enter',1,-18,2,6)
def _(i): # over the side, on to the flats: rope, water, and then how big it is
    m=Mix(5); m(rope(2,-6,.5),0,-10); m(creak(0,-10,.9),.05,-20,-.3); m(swell(rm(lp(rev(cut(F(425074),6.6,2.2)),2200),-18),.7,1.8),0,-3,0,.8); m(splash(0,-5,.6),.68,-3); m(mud(3,-6,.24),.72,-5); m(thump(84,32,.8,1),.68,0); m(env(rm(lp(cut(F(245683),3,4),1100),-24),[(0,-20),(.8,0),(4,-40)]),.7,0,0,1); m(bbell(146.83,3.6,.9),.72,-9,.2); m(rm(bass('D1',73.42,3.4),-24),.72,-2); m(drops(1.,14),.85,-14); return verb(m.x,'far',-10)
@fx('portal',1,-15,2,6)
def _(i): # a rope parts. You go under
    m=Mix(5.5); m(rope(5,-8,.3),0,-6); m(crack(2,-3,.2),.02,-3); m(pk(hit(sp(F(254871),.6),0,.4)),.02,-3); m(thump(120,24,1.6,0),.05,2); m(lp(splash(0,-9,.8),900),.12,-2,0,.7); m(env(under(.5,None or 3.9,520),[(0,-16),(.5,0),(3.4,-36)]),.35,2,0,.9); m(whale(1,-7,4),.4,-8); m(bbell(73.42,4,1),.1,-3); m(bbell(87.31,3.4,1),.9,-12); return verb(m.x,'deep',-9)
@fx('rift',1,-15,2,5.6)
def _(i): # the air opens like a seam in a sail
    m=Mix(4.6); m(swell(rm(whale(1,3,1.2),-18),.5,2),0,-6); m(sp(pk(hit(GG('equipment-cover-paper-tear',1),0,1.)),.4),.08,-6,0,.6); m(lp(boom(1,-11,1.2),420),.5,2); m(thump(95,24,1.3,1),.5,2); m(rm(gong(3,-9,3.6),-18),.45,-5,0,.4); m(lp(growl(4,-14,2.2),700),.5,-5); m(grain(ice(0,-8,.4),1.6,26,(.03,.1),(.4,1.1),lambda u:1-u),.55,-13); return verb(m.x,'deep',-12)
@fx('vault',1,-16.5,2,4.6)
def _(i): # a sealed hold, opened
    m=Mix(3.8); m(pk(hit(F(395042),2,.9)),0,-7); m(chain(1,-5,.8),.05,-11,.3); m(creak(2,-13,1.3),.25,-9,0,.3); m(lp(creak(0,-17,1.2),700),.3,-7); m(knock(8,-14,.4),1.02,0); m(thump(92,30,.7,2),1.02,1); m(clang(29,-14,1.8),1.02,-6); m(rm(vibow(2,220,2.2),-24),1.,-3,.2,.4); m(rm(fade(hp(cut(F(382591),2,1.6),200),.05,1.2),-22),1.0,-10); return verb(m.x,'hall',-12,tail=2)
@fx('rival',1,-17,2,4.4)
def _(i): # boots, a blade, somebody else's lantern being uncovered
    m=Mix(3.8)
    for k,t in enumerate((0,.42)): m(mud(4+k*7,-5,.24),t,-3,-.2+.3*k); m(thump(78,40,.22,k),t,-3)
    m(pk(cut(F(387957),.4,1.6)),.82,-4,.2); m(bbell(174.61,2.6,.9),.84,-7); m(rm(tremD(.4,2.8),-20),.5,-4,0,.4); m(thump(98,34,.6,1),.84,0); m(fire(1,-2,.6),.86,-14); return verb(fade(m.x,0,.8),'flats',-9,tail=1.6)
@fx('shrine',1,-18,2,6)
def _(i): m=Mix(5); m(bbell(146.83,4.6,.8),0,-2); m(bbell(293.66,4,.6),.9,-9,.3); m(fade(rm(vibow(0,220,4),-22),1.,1.8),.15,-3,-.3,.4); m(fade(rm(vibow(3,293.66,3.6),-22),1.1,1.6),.5,-5,.3,.4); m(rm(bass('D1',73.42,4),-24),0,-2); m(lp(breath(2,-8,.8),1500),.2,-16); return verb(m.x,'hall',-9)
@fx('boon',1,-19,2,4.8)
def _(i): m=Mix(4); m(fire(3,-3,.7,at=2),0,-13); m(bbell(A4/2,3,.7),0,-4,-.2); m(bbell(D5/2,3,.7),.3,-3,.2); m(fade(rm(vibow(0,220,3.2),-22),.6,1.6),.1,-4,0,.5); m(rm(bass('D1',73.42,3.2),-24),0,-2); return verb(m.x,'far',-10,tail=2)
# ================= momentum: tuned to D, the engine moves it by steps =================
@fx('mom',2,-18.5,mx=1.6)
def _(i): m=Mix(1.7); m(thump(110,55,.2,i),0,-3); m(bbell(293.66,1.5,.5),0,-2); m(rm(bass('D1',146.8,1.),-22),0,-4); m(rope(i,-2,.2),0,-14); return verb(m.x,'flats',-16,tail=.8)
@fx('chain',2,-26,mx=.6)
def _(i): m=Mix(.7); m(clang([19,24][i],-4,.12),0,-10); m(bbell(293.66,.55,.4),0,-2); m(lp(knock(4+i,0,.06),2000),0,-7); return verb(m.x,'flats',-20,tail=.4)
@fx('cascade',2,-15,2,3.2)
def _(i): # one after another after another
    m=Mix(2.8); m(swell(rm(rev(cut(F(391974),18.4,1.2)),-18),.26,1.6),0,-4,0,.8)
    for k,t in enumerate((.24,.33,.41,.52)): m(crack(k+i,-4-k*2,.22),t,-7+k,[-.5,.5,-.2,.1][k]); m(thump(120-k*14,44-k*5,.3,k),t,-6+k*2)
    m(boom(3,-5,1.1),.52,-2); m(bbell(146.83,2,.7),.52,-5); m(splash(0,-6,.6),.55,-7,0,.6); m(drops(1.,18),.65,-13); return verb(m.x,'flats',-10,tail=1.4)
# ================= loot: weight, not coins =================
@fx('drop0',4,-29,mx=.4)
def _(i): m=Mix(.5); m(lp(knock([0,3,5,8][i],-2,.13),1900),0,-1); m(mud(i*3,1,.1),.004,-12); return verb(m.x,'flats',-25,tail=.25)
@fx('drop1',3,-25,mx=.9)
def _(i): # Found: a dull clink on wet wood
    m=Mix(1.); m(lp(knock([3,8,0][i],-4,.16),1700),0,0); m(lp(clang([19,24,12][i],-3,.5),3600),.006,-8); m(tune(pk(cut(F(353233),.03,.8)),293.66,380,620)[:n_(.7)],.008,-15); m(drops(.2,3),.05,-17); return verb(m.x,'flats',-19,tail=.6)
@fx('dropc',3,-25,mx=.9)
def _(i): # an ember: hot iron set down in the wet
    m=Mix(1.); m(lp(clang([5,17,24][i],-5,.5),4200),0,-5); m(rm(fade(hp(cut(F(213802),2+i*2,.7),1800),.003,.6),-20),.01,-9); m(crackle(.5,1,i+1),.03,-13); m(fire(1,-5,.4),0,-12); m(bbell(220,.8,.6),.004,-12); return verb(m.x,'flats',-20,tail=.6)
@fx('dropg',2,-20,mx=2.4)
def _(i): # a stone with light in it
    m=Mix(2.4); m(pk(hit(sp(GG('kenney-impact-impact-mining',i),.8),0,.2)),0,-9); m(ice(1,-14,.25),0,-8); m(fade(tune(pk(cut(F(380669),0,2.)),A4,250,500),.001,1.2),.002,-6); m(fade(rm(glassD()[n_(1.):n_(3.)],-24),.35,1.2),.05,-4,.0,.3); m(bbell(D5/2,1.8,.6),.09,-9); m(thump(92,50,.16,i),0,-9); return verb(lp(m.x,8000),'far',-11,tail=1.2)
@fx('drop2',2,-17.5,2,4.6)
def _(i): # Named: bowed metal rising into one low bell
    m=Mix(3.8); m(lp(knock(8,-8,.25),1400),0,-3); m(thump(86,40,.35,i),0,-3); m(env(rm(vibow([2,0][i],220,3.4),-18),[(0,-24),(.55,0),(3.4,-20)]),0,0,-.3,.4); m(env(rm(vibow(3,293.66,3.),-20),[(0,-30),(.7,0),(3,-22)]),.1,-2,.35,.4); m(bbell(146.83,3.2,.7),.42,-1); m(bbell(293.66,2.6,.5),.425,-11,.2); m(clang(29,-12,1.4),.0,-13); return verb(m.x,'far',-10,tail=1.6)
@fx('drop3',1,-14,2,11)
def _(i): # Kept: everything stops. Then the buoy, from very deep. The strike lands .2 s in, as the picture expects
    m=Mix(8.5); T=.2; m(swell(rm(lp(rev(breath(3,-4,.5)),2400),-20),T,1.2),0,-10); m(thump(72,27,1.9,1),T,1); m(lp(boom(1,-12,1.4),260),T,-3); m(pk(gong(2,-12,6)),T,-15,0,.4); m(bbell(73.42,7,1),T,-1); m(rm(bass('D1',73.42,6),-22),T+.1,-2)
    motif(m,T+.75,-2,1.12,5.2,.55,2); motif(m,T+.76,-14,1.12,4.6,.4,1)
    m(env(rm(vibow(0,220,6),-20),[(0,-34),(2.2,-2),(6,-26)]),T+.4,-3,-.5,.5); m(env(rm(vibow(2,174.61,6),-20),[(0,-40),(2.8,-2),(6,-26)]),T+.9,-4,.5,.5); m(env(rm(whale(1,2,5),-20),[(0,-30),(2,-2),(5,-30)]),T+1.4,-9,.2,.7); return verb(m.x,'deep',-9)
# ================= one-shots of the place =================
@fx('a_creak',4,-26,mx=1.8)
def _(i): m=Mix(1.6); m(creak([0,1,2,4][i],[-9,-7,-11,-12][i],1.3),0,0); m(rope(i*3,-7,.5),.1,-12); return verb(m.x,'flats',-13,tail=.7)
@fx('a_bell',2,-26,mx=5.6)
def _(i): return verb(bbell([146.83,220][i],5.4,.85),'far',-9,tail=2)
@fx('a_drip',4,-28,mx=.8)
def _(i): m=Mix(.8); m(drip(i*3+i%2,-3),0,0); m(drip(i*2+1,1),.17+.05*i,-8); return verb(m.x,'hall',-10,tail=.7)
@fx('a_chain',4,-25,mx=1.5)
def _(i): m=Mix(1.5); m(lp(chain(i,-7,1.),4200),0,0); m(chain(i+2,-10,.9),.11,-7); m(lp(clang(12+i,-9,.5),2500),.02,-10); return verb(m.x,'flats',-15,tail=.6)
@fx('a_cry',3,-30,mx=3)
def _(i): # a gull so far out that it could be a person
    x=[lambda:cut(F(75195),0,.85),lambda:cut(F(318092),2.9,1.),lambda:cut(F(73497),.1,1.)][i](); m=Mix(1.8); m(lp(fade(sp(x,.78),.05,.4),1900),0,0); return verb(m.x,'far',-3,dry=-9,tail=2.2)
@fx('a_whale',3,-25,mx=5)
def _(i): return verb(whale(i,[0,0,-2][i],4),'deep',-7,tail=2.5)
@fx('a_chime',3,-26,mx=2.6)
def _(i): # net floats and lantern glass moving against each other
    m=Mix(2.2)
    for k in range(4): m(tune(pk(cut(F(380669),0,1.2)),[A4,D5,F5,C5,D5,A4][(k+i)%6],250,500),(0 if k==0 else ru(0,.05))+k*ru(.12,.2),-3-k*2.5,ru(-.5,.5))
    m(ice(1,-9,.2),0,-14); return verb(m.x,'far',-11,tail=1.4)
@fx('a_thunder',2,-24,mx=5)
def _(i): return verb(thunder(i,-2,4.6),'far',-15,tail=1.5)
@fx('a_whisper',4,-28,mx=2.6)
def _(i): w=dn(cut(F(144904),[1.2,2.9,4.6,6.2][i],1.3),None); m=Mix(1.9); m(fade(rm(bp(sp(w,.8),350,4200),-20),.15,.6),0,0,-.2); m(fade(rm(bp(rev(sp(w,.7)),350,3000),-22),.2,.5),.2,-4,.4); return verb(m.x,'far',-5,tail=.9)
@fx('a_pop',4,-26,mx=.7)
def _(i): m=Mix(.7); m(crackle(.35,1,2+i*1.1),0,-3); m(fire(1,-6,.3),0,-7); m(bone(i,-3,.08),0,-12); return verb(m.x,'flats',-20,tail=.4)
# ================= the bosses =================
def rise(m,t=0,g=0,i=0): m(thump(110,26,1.4,i),t,g+2); m(boom(0,-8,1.8),t,g-3,0,.3); m(rm(lp(gong(0,-10,4),900),-18),t,g-6)
@fx('boss',1,-14.5,2,6)
def _(i): m=Mix(5); rise(m); m(growl(4,-9,2.6),.35,-3); m(lp(growl(1,-15,2.4),700),.4,-2); m(rm(bass('D1',73.42,4),-20),.2,-3); m(splash(0,-9,.8),.1,-8,0,.8); return verb(m.x,'far',-9,tail=2)
@fx('boss_b_crab',1,-14.5,2,6.5)
def _(i): # Old Barnabas: a wreck getting up. Hull timber, claws on planking, a shell full of water
    m=Mix(5.2); rise(m,.45,-1); m(creak(0,-16,2.2),0,-4,-.5); m(creak(2,-19,2.2),.5,-3,.5); m(creak(3,-14,1.6),1.3,-7,-.2)
    for k,t in enumerate((.45,.62,.74,1.35,1.5,2.3,2.42)): m(knock([8,0,3][k%3],-10,.2),t,-4,[-.6,.6][k%2]); m(bone(k,-9,.12),t+.012,-5,[-.6,.6][k%2])
    m(lp(slime(3,-15,.8),1200),.9,-6); m(under(.6,3,900),1.,-2,0,.8); m(lp(growl(5,-17,2.6),500),1.,-3); m(chain(4,-9,1.1),1.9,-13,.4); m(drops(2.4,34),1.,-13); return verb(m.x,'flats',-9,tail=2)
@fx('boss_b_witch',1,-14.5,2,6.5)
def _(i): # The Kilnwife: an oven door, the draught, and a scream made of fire
    m=Mix(5.4); m(clang(29,-17,1.6),0,-1); m(creak(4,-12,1.2),.05,-13); m(thump(95,28,1.1,1),0,1); m(fire(0,-7,3),.25,0,-.3,.6); m(fire(4,-12,3.2),.3,-1,.35,.6); m(env(rm(cut(F(395883),1,4),-18),[(0,-24),(.8,0),(2.4,-4),(4,-40)]),.25,-3,0,.8); y=cut(F(382586),5.4,1.9); m(fade(rm(bp(sp(dn(y,None),.55),250,2600),-20),.5,1.2),.75,-6,.1,.5); m(lp(growl(4,-7,2.4),1500),.8,-4); m(crackle(2.4,1,2),.6,-7,-.4); m(crackle(2.,1,4),1.,-9,.5); return verb(m.x,'hall',-12,tail=2)
@fx('boss_b_saint',1,-15.5,2,8)
def _(i): # Saint Undertow: the chapel bell under water, and a held note that will not resolve
    m=Mix(6.4); m(bbell(146.83,6,.8),0,2); m(bbell(155.56,4.6,.9),1.35,-6,.3); m(thump(80,28,1.2,0),0,-1); m(env(rm(vibow(0,220,5),-18),[(0,-24),(1.4,0),(5,-24)]),.3,-1,-.5,.5); m(env(rm(vibow(3,293.66,5),-18),[(0,-26),(1.7,0),(5,-24)]),.6,-3,.5,.5); m(env(rm(vibow(1,349.23,4.6),-18),[(0,-30),(2,0),(4.6,-24)]),.9,-6,0,.6); m(env(under(.4,3.9,500),[(0,-20),(1,0),(3.5,-34)]),.3,-3,0,.9); m(lp(breath(3,-9,1.),1300),.9,-13); m(whale(1,3,3.6),1.2,-11,.2); return verb(m.x,'hall',-7)
@fx('boss_b_moth',1,-15,2,6.5)
def _(i): # Mother Mildew: many damp wings, and a breath that has been sick for years
    m=Mix(5.2)
    for t,p,r in((0,-.6,.5),(.35,.6,.42),(1.1,-.2,.36)): m(pk(fade(lp(sp(cut(F(164475),0,3),r),1800),.05,1.)[:n_(3.2)]),t,-3,p)
    m(thump(74,27,1.,1),.1,0); m(rm(fade(lp(sp(cut(F(68891),2,3),.42),1600),.6,1.5),-24),.3,-1,0,.9); m(lp(breath(0,-13,1.3),1500),.6,-2); m(lp(breath(4,-12,1.3),1700),1.9,-4,.2); m(lp(growl(2,-13,2.),900),.7,-6); m(grain(F(378636),2.6,30,(.02,.07),(.4,.9)),.3,-20); return verb(m.x,'flats',-9,tail=2.2)
@fx('boss_b_brute',1,-14,2,8)
def _(i): # The Bellringer: he drags the bell in on its chain, and swings it once
    m=Mix(6.4)
    for k in range(4): m(chain(k,-10,1.1),.0+k*.24,-9+k,[-.6,-.3,.1,.4][k])
    m(lp(rm(cut(GG('workshop-workshop-dragging-metal',0),0,1.4),-20),2600),0,-3,-.3); m(mud(3,-9,.3),.35,-6); m(thump(70,34,.4,0),.35,-4); m(thump(120,24,1.7,1),1.15,3); m(bbell(73.42,5,.7),1.15,3); m(bbell(146.83,4.4,.5),1.152,-4); m(clang(29,-19,2.4),1.15,-3); m(rm(gong(0,-7,4.6),-18),1.15,-7,0,.4); m(growl(0,-13,1.8),2.,-5); m(lp(breath(3,-10,1.),1400),3.,-11); return verb(m.x,'hall',-10,tail=2.4)
@fx('boss_b_worm',1,-14.5,2,6.5)
def _(i): # Vael, the Lamprey King: a throat with rings of teeth in it
    m=Mix(5.2); rise(m,.1,-2); m(growl(4,-14,3.4),.2,1,0,.3); m(lp(growl(3,-12,2.2),1200),.3,-1); m(rm(sp(F(395280)[n_(.5):],.5),-18),.2,-3,.3,.6); m(rm(sp(cut(F(352904),2,3),.6),-20),.3,-3,-.3,.6)
    for k in range(9): m(slime(k*2,-10-k%3*2,.4),.4+k*.22+ru(0,.06),-9,ru(-.6,.6))
    m(grain(pk(hit(GG('arsenal-sword-table-leg-scrape',0),0,.4)),1.5,20,(.02,.06),(.5,1.)),1.4,-18); m(rm(sp(cut(F(343928),0,.9),.42),-20),2.2,-8); return verb(m.x,'flats',-9,tail=2.2)
@fx('boss_b_isolde',1,-15.5,2,8)
def _(i): # Isolde Without Shore: a call across open water, sail and wind, no answer
    m=Mix(6.4); m(env(rm(cut(F(361414),1,6),-20),[(0,-24),(1.4,0),(4,-4),(6,-36)]),0,-2,0,.9); h=inkey(sp(dn(cut(F(398430),.9,6.4),None),.78),150,600,2.5,2.5); m(fade(rm(h[:n_(5.4)],-18),.3,2),.5,0,-.15,.4); m(fade(rm(lp(sp(h,.5),900),-20)[:n_(5)],.8,2),1.,-3,.4,.6); m(pk(sp(cut(F(371717),1.3,1.),.55)),.05,-7,.4); m(creak(1,-14,1.8),.3,-12,-.4); m(thump(78,29,1.2,1),.5,-1); m(bbell(146.83,4,.95),.55,-8); m(env(rm(cut(F(425074),6.4,3),-20),[(0,-24),(.8,0),(3,-36)]),2.,-7,0,.9); return verb(m.x,'far',-6)
@fx('boss_b_furnace',1,-14.5,2,7)
def _(i): # The Furnace Below: pistons, a door, a roar with paper burning in it
    m=Mix(5.8)
    for k,t in enumerate((0,.62,1.24)): m(thump(84,34,.45,k),t,-2+k); m(clang([9,14,29][k],-15,1.1),t,-6+k); m(lp(rm(cut(F(395042),1.7,.5),-20),2200),t+.05,-7)
    m(fade(rm(hp(cut(F(213802),1,1.2),700),-22),.02,1.),.3,-7,.4); m(clang(29,-20,2.),1.86,0); m(thump(105,25,1.6,1),1.86,3); m(fire(0,-10,3.4),1.88,1,0,.7); m(env(rm(sp(cut(F(395883),2,5),.7),-18),[(0,-10),(.4,0),(2,-4),(3.8,-40)]),1.86,0,0,.8); m(lp(growl(4,-17,2.8),700),1.95,0); m(crackle(2.6,1,3),2.1,-9,-.4); return verb(m.x,'hall',-12,tail=2)
@fx('boss_b_council',1,-15,2,7)
def _(i): # The Town Council: a gavel, chairs, a room murmuring, drowned
    m=Mix(5.6)
    for t,g in((0,-2),(.42,0),(.84,1)): m(knock(8,-6,.35),t,g+1); m(knock(0,-13,.4),t,g-2); m(thump(98,40,.3,0),t,g-3)
    w=dn(cut(F(260123),4,4.4),None,amt=1.2); m(env(rm(lp(sp(w,.62),1100),-18),[(0,-20),(.7,0),(2.6,-3),(4.4,-36)]),1.0,0,-.2,.8); m(env(rm(lp(sp(rev(w),.5),700),-18),[(0,-24),(1,0),(4.4,-30)]),1.2,-2,.4,.8); m(creak(0,-13,1.4),1.1,-12,-.5); m(creak(3,-11,1.2),1.9,-15,.5); m(thump(74,26,1.4,1),1.3,1); m(bbell(146.83,4,.95),1.32,-4); m(bbell(155.56,3.4,1),1.34,-14); return verb(m.x,'hall',-10,tail=2.4)
@fx('boss_b_dredge',1,-14.5,2,7)
def _(i): # The Dredger: a winch taking up slack, buckets, an engine that was never told to stop
    m=Mix(5.8); e=G('rumble-deep-rumble'); m(env(rm(e[n_(3):n_(8)],-16),[(0,-20),(1.,0),(3.4,-2),(5,-36)]),0,-2,0,.6)
    for k in range(7): m(clang([5,8,17][k%3],-12,.35),.15+k*.19,-9+k*.4,-.5); m(lp(pk(hit(sp(F(395042),.6),k%4,.25)),1800),.17+k*.19,-9,-.4)
    m(rm(sp(cut(F(420107),0,3),.42),-20),.6,-3,.3,.5); m(clang(29,-18,2),1.6,-1); m(thump(100,25,1.5,0),1.6,3); m(stones(1,-9,1.2),1.7,-5,.4,.6); m(stones(4,-11,1.2),2.1,-7,-.3,.6); m(splash(0,-10,.8),1.8,-6,0,.8); y=F(420716); m(env(rm(sp(y,73.42/f0(y,100,160,1,2)),-18)[:n_(3.4)],[(0,-12),(.3,0),(2.2,-2),(3.4,-34)]),1.75,-2,0,.4); return verb(m.x,'far',-11,tail=2.2)
@fx('boss_b_wheel',1,-14.5,2,7.5)
def _(i): # The Mill Wheel: it turns slowly, and each paddle comes down
    m=Mix(6.2)
    for k,t in enumerate((.2,1.25,2.3)): m(creak([0,2,3][k],-20+k,1.6),t-.2,-3,[-.4,.4,0][k],.3); m(knock([8,0,3][k],-14,.5),t+.62,-2+k); m(thump(86,28,.9,k),t+.62,-1+k); m(splash([0,3,0][k],-9,.7),t+.66,-5+k,[-.3,.3,0][k],.6)
    m(env(rm(cut(F(164039),1,4.8),-24),[(0,-24),(1,0),(3.4,-3),(4.8,-36)]),.3,-6,0,.9); m(lp(growl(1,-19,3),420),2.6,-3); m(rm(sp(cut(GG('break-rock-falling',3),0,.8),.4),-20),1.9,-7); return verb(m.x,'flats',-9,tail=2.2)
@fx('boss_b_tide',1,-13,2,11)
def _(i): # The Gravetide: nothing, then all of it
    m=Mix(8.6); m(swell(rm(lp(rev(cut(F(391974),17,3)),900),-18),1.5,2.4),0,-3,0,1); T=1.5; m(thump(90,21,2.6,1),T,4); m(boom(0,-12,2.6),T,-1,0,.5); m(env(rm(sp(cut(F(425074),6,9),.55),-15),[(0,-6),(.5,0),(3,-3),(6.4,-36)]),T,1,0,1); m(env(rm(cut(F(222468),3,6),-20),[(0,-4),(1,0),(6,-36)]),T,-3,0,1); m(bbell(73.42,6,.85),T,1); m(bbell(77.78,5,.95),T+1.5,-8,.3); m(whale(1,-9,5.6),T+.5,0,-.3,.4); m(whale(0,-5,5),T+1.3,-2,.4,.4); m(whale(2,-10,5),T+2.2,-3,0,.5); m(lp(growl(4,-20,4.4),420),T+.6,1); m(rm(bass('D1',73.42,6),-20),T,-3); return verb(m.x,'deep',-10,tail=3)
@fx('bossdie',1,-13.5,2,10)
def _(i): # it comes down in three pieces, and the sea has it back
    m=Mix(8); m(crack(1,-10,.35),0,0); m(thump(150,25,1.5,0),0,3); m(boom(0,-6,2),0,-1,0,.4); m(growl(4,-12,2.6),.05,-1,0,.3); m(clang(29,-16,2),.002,-6)
    for k,t in enumerate((.62,1.15,1.95)): m(thump(88-k*8,30-k*2,.7,k),t,k-1); m(crack(k*2,-9-k,.35),t,-5,[-.4,.4,0][k]); m(stones(k,-8,1.2),t+.03,-7,[.4,-.4,0][k],.6)
    m(creak(2,-17,1.6),.7,-8,.3); m(splash(0,-9,.8),1.95,-1,0,.8); m(env(rm(cut(F(425074),6.2,5),-18),[(0,-16),(.6,0),(2,-5),(5,-40)]),1.95,-1,0,1); m(drops(2.6,40),2.2,-13); m(bbell(146.83,5,.8),2.9,-5,-.1); m(bbell(220,4.6,.7),3.7,-9,.2); m(env(rm(vibow(0,220,4.6),-20),[(0,-30),(1.6,0),(4.6,-30)]),2.7,-7,0,.6); return verb(m.x,'far',-9)
AIR={k:-13 for k in 'hit hit_phys hit_fire hit_cold hit_light crit cull boom die die_big ouch block slam stagger cast_phys cast_fire cast_light cast_cold freeze summon bossdie rival vault ouch_big boss_b_crab boss_b_witch boss_b_worm boss_b_furnace boss_b_dredge boss_b_wheel boss_b_council boss_b_brute boss'.split()}; AIR.update(hit_void=-20,cast_void=-20,burn=-14,hex=-16,mom=-15,drop1=-15,spawn=-16,cascade=-15,rift=-17,portal=-22)
def render(n):
    x=X[n]; r=[]
    for i in range(x['n']):
        CUR[0]=n; seed(sum(map(ord,n))*131+i); y=x['f'](i); r.append(done(y,x['L'],x['ch']==1,x['mx'],x['lo'],A=AIR.get(n),D=x.get('D') or (7. if x['L']>-17.6 else 5.)))
    return r
if __name__=='__main__':
    os.makedirs('/tmp/snd/out',exist_ok=True); names=sys.argv[1:] or list(X); t0=time.time(); bad=0
    for n in names:
        try:
            for i,y in enumerate(render(n)): sf.write(f'/tmp/snd/out/{n}_{i}.wav',y,SR,subtype='FLOAT')
        except Exception as e:
            import traceback; bad+=1; print('FAIL',n,traceback.format_exc()[-420:])
    print('done',len(names),'bad',bad,round(time.time()-t0),'s')
    p='/tmp/snd/used.json'; U=json.load(open(p)) if os.path.exists(p) else {}; U.update({k:sorted(v) for k,v in USED.items() if k}); json.dump(U,open(p,'w'),indent=0)
