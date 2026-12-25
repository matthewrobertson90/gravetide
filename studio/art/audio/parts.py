"""Shared building blocks: the material palette of the drowned town."""
from lib import *
import lib
VP='VSCO 1 Percussion/'; SC='Strings/Solo Contrabass/'
drum=lambda i=0,s='fff': VG(VP+f'drums/bass/bdrum_{s}_*.wav',i)
def thump(f0=95,f1=42,d=.3,i=0,g=0,real=1.): # a blow with mass: sine drop under a real bass drum
    m=Mix(d+.25); y=sub(f0,f1,d); m(y,0,g-7); m(lp(hp(sat(y,7),100),650),0,g-10) # the sine, and its own overtones for small speakers
    m(pk(lp(hit(sp(drum(i,'muted_fff'),ru(.92,1.05)*real),0,d+.2),1100)),0,g-3)
    return m.x
def knock(i,s=0,d=.18): return pk(hit(sp(GG('hardware-wood-hit',i),st(s)),0,d))       # wet timber
def crack(i,s=0,d=.3): return pk(hit(sp(GG('hardware-wood-cracking' if i%2 else 'break-wood-breaking',i),st(s)),0,d))
def bone(i,s=0,d=.12): return pk(hit(sp(GG('equipment-wood-twigs-break' if i%3 else 'break-wood-breaking',i),st(s)),0,d))
def clang(i,s=0,d=1.2): return pk(hit(sp(hp(G(f'clang-cast-iron-clangs-{i%33+1}'),110),st(s)),0,d,r=d*.6))   # old iron
def mud(i,s=0,d=.22): return pk(hp(hit(sp(GG('mud-mud',i),st(s)),0,d),70))
def slime(i,s=0,d=.3): return pk(hp(hit(sp(GG('slime-slime',i),st(s)),0,d),60))
def splash(i,s=0,d=.6):
    L=[('slime-splash',3),('slime-splash',9),('slime-splash',12),('slime-splash',6),('shore-beach-splash',0),('shore-beach-splash',1)]; n,k=L[i%len(L)]; return pk(hit(sp(GG(n,k),st(s)),0,d))
def drops(d,n,amp=lambda u:1-u*.7,pit=(.7,1.5)): return grain(hp(F(387949),250),d,n,(.03,.11),pit,amp)
def drip(i,s=0): x=F(273331) if i%2 else F(223366); return pk(hp(hit(sp(x,st(s)),i//2,.22),300))
def rope(i,s=0,d=.3,at=0): return pk(hp(fade(cut(sp(GG('arsenal-quiver-leather-squeeze',i),st(s)),at,d),.012,d*.4),120))
def cloth(i,s=0,d=.25): return pk(hp(fade(cut(sp(GG('kenney-rpg-cloth',i),st(s)),0,d),.006,d*.5),130))
def latch(i=0,s=0,d=.12): return pk(hit(sp(G('kenney-rpg-metal-latch' if i%2 else 'kenney-rpg-metal-click'),st(s)),0,d))
def page(i,s=0,d=.3): return pk(hp(hit(sp(GG('kenney-rpg-book-flip',i),st(s)),0,d),180))
def chain(i=0,s=0,d=.9): o=[0,1,2,3,5,8,11]; return pk(hp(hit(sp(F(147589),st(s)),o[i%7],d,r=d*.5),140))
def creak(i=0,s=-5,d=1.1): # timber under load
    x=[lambda:cut(F(104096),.05,2.2),lambda:cut(F(382980),3.7,1.8),lambda:cut(F(382980),1.6,1.6),lambda:cut(F(368094),.3,1.1),lambda:cut(F(235620),3.6,2.4)][i%5](); x=dn(x,None); return pk(bell(hp(fade(cut(sp(x,st(s)),0,d),.03,d*.4),90),420,4))
def bbell(f,d=5,soft=.5,i=0): # the bell-buoy: a ship's bell, its hum an octave under, and dark iron from a tubular bell
    x=F(353233); x=cut(x,0); y=sp(x,f/f0(x,380,620,.3)); m=Mix(d); hi=2600 if soft<.6 else 1500
    y=dec(np.pad(y,(0,max(0,n_(d)-len(y)))),d*1.5); m(rm(lp(y,hi if f<700 else hi*1.4,1),-20),0,0)
    z=sp(x,f/2/f0(x,380,620,.3)); m(rm(lp(np.pad(z,(0,max(0,n_(d)-len(z))))[:n_(d)],f*1.3),-20),.002,-3)
    m(rm(tone([(f*.5,.5,d),(f*1.0016,1,d*.8),(f*.9984,.7,d*.75),(f*2.0,.12,d*.35),(f*3.0,.05,d*.2)],d,.006),-20),0,-4); r=m.x; return pk(fade(r,.002,d*.4))
def tub(f,d=6,i=0): # tubular bell tuned by its strike tone partial
    L={0:'chimes_D3_ff_rr1',1:'chimes_C3_f_rr1',2:'chimes_D4_ff_rr2'}[i]; x=C('Idiophones/Struck Idiophones/Tubular Bells 1/'+L+'.wav'); return x
def vibow(i,f,d=5): # bowed metal
    n=['A2','E3','G3','D4','A4','E5'][i]; x=C(f'Idiophones/Struck Idiophones/Vibraphone/Bowed/Vibes_bowed_{n}_rr1_Main.wav'); b={'A2':110,'E3':164.8,'G3':196,'D4':293.7,'A4':440,'E5':659.3}[n]; e=f0(x,b*.9,b*1.12,1.5,2.) if n!='A2' else f0(x,200,900,1.5,2.)/round(f0(x,200,900,1.5,2.)/110); return pk(fade(cut(sp(dn(x,None,amt=1.2),f/e),0,d),.05,d*.4))
def bass(note,f,d=4,kind='SusNV',v='v1'): # contrabass
    x=VG(SC+f'{kind}/BKCtbss_{kind}_{note}_*.wav',0); e=f0(x,f*.45,f*2.2,.6,1.2); r=min([e,e/2,e/3,e*2],key=lambda q:abs(np.log2(q/f))); return pk(fade(cut(sp(x,f/r),0,d),.02,d*.4))
def inkey(x,lo=60,hi=700,t0=.8,d=2.): # a sung or moaned note is moved to the nearest of D F G A C, so it never argues with the score
    if len(x)<n_(t0+.4): t0=.1
    f=f0(x,lo,hi,t0,d); c=[k+12*o for o in range(-4,4) for k in (0,3,5,7,10)]; s=12*np.log2(f/293.6648); return sp(x,st(min(c,key=lambda q:abs(q-s))-s))
def whale(i=0,s=0,d=4): # slow bodies far out: a cow's moan and a howl, slowed until they are something else
    if i%3==0: x=cut(F(233146),.45,1.35); x=sp(x,.42)
    elif i%3==1: x=cut(F(398430),1,6); x=sp(x,.38)
    else: x=cut(F(365134),9.4,2.1); x=sp(x,.3)
    x=inkey(sp(dn(x,None),st(s))); x=fade(cut(x,0,d),.25,min(1.2,d*.35)); return pk(lp(hp(x,45),900))
def growl(i=0,s=0,d=2,at=None):
    x=[lambda:cut(F(341178),.1,1.8),lambda:cut(F(261149),0,1.9),lambda:cut(F(434049),5.4,1.6),lambda:cut(F(69571),12.5,1.0),lambda:cut(F(320345),2.8,2.6),lambda:cut(F(341090),4,3)][i%6](); return pk(fade(sp(dn(x,None,amt=1.3),st(s))[:n_(d)],.03,min(.6,d*.3)))
def breath(i=0,s=0,d=1): x=cut(F(275388),[.5,1.05,1.65,2.6][i%4],.55) if i<4 else cut(F(233137),[.3,2.7][i%2],.6); return pk(fade(sp(x,st(s))[:n_(d)],.06,min(.25,d*.4)))
def whoosh(i=0,s=0,d=.5): x=GG('bamboo-bamboo-swoosh',i*5+2) if i%2 else [F(425704),F(389458),F(421094)][i//2%3]; return pk(hp(fade(sp(x,st(s))[:n_(d)],.004,min(.12,d*.4)),60))
def swell(x,d,cv=2.5): x=x[:n_(d)]; u=np.linspace(0,1,len(x))**cv; return fade(x*(u if x.ndim==1 else u[:,None]).astype('f4'),.005,.012)
def fire(i=0,s=0,d=1,at=0): x=[lambda:cut(F(381856),.15+at,2.2),lambda:cut(F(267887),0,1.2),lambda:cut(F(244926),.2+at,3),lambda:cut(F(249809),[0.15,.8,1.6,3.3][int(at)%4],.7),lambda:cut(F(381855),.1,2.3)][i%5](); return pk(fade(sp(x,st(s))[:n_(d)],.004,min(.6,d*.45)))
def crackle(d=1,g=1,t=0): return pk(fade(hp(dn(cut(F(418274),10+t,d),None,amt=2.2),500),.01,.3))
def ice(i=0,s=0,d=.4): L=['kenney-impact-impact-glass-medium','kenney-impact-impact-glass-light','break-glass-hit','kenney-impact-impact-glass-heavy']; return pk(hit(sp(GG(L[i%4],i),st(s)),0,d))
def zap(i=0,s=0,d=.4): # electricity: the crackle recording, chopped, with the first metre of a direct strike
    x=GG('voltage-crackle-electricity-loop',0); x=np.concatenate([x]*5); return pk(hp(fade(sp(x,st(s))[n_(.03*i):n_(.03*i+d)],.001,d*.6),500))
def strike(d=1.5): return pk(fade(cut(F(186907),5.28,d+.1),.001,d*.6))
def thunder(i=0,s=0,d=4): x=[lambda:cut(F(347853),.85,8),lambda:cut(F(240228),2.,9),lambda:cut(F(96079),3.4,12),lambda:cut(F(195522),5.5,9)][i%4](); return pk(fade(sp(x,st(s))[:n_(d)],.004,d*.5))
def boom(i=0,s=0,d=1.6): x=[lambda:F(162455),lambda:F(209772),lambda:F(132861),lambda:cut(F(401630),2.25,1.35),lambda:F(258195)][i%5](); return pk(hit(sp(x,st(s)),0,d,r=d*.6))
def stones(i=0,s=0,d=1.2): x=GG('break-rock-falling',i); return pk(hp(fade(sp(x,st(s))[:n_(d)],.002,d*.4),70))
def gong(i=0,s=0,d=4): x=C(f'Idiophones/Struck Idiophones/Gong 1/'+['gong_f','gong_mf','gong_2_f','gong_scrape_mf'][i%4]+'.wav'); return pk(fade(sp(x,st(s))[:n_(d)],.002,d*.5))
def low(x,f): return lp(x,f)
