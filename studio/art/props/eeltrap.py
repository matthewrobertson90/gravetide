"""python3 eeltrap.py [final] : the wicker eel trap of the Smuggler's card, as it lies on the ground: a basket on its side with an open throat.
Same kit, light and camera as places.py (it is loaded whole), as hatch.py does it."""
import sys,os
os.environ.setdefault('PROPS_OUT','/tmp/props/out'); _here=os.path.dirname(os.path.abspath(__file__)); _pl=_here+'/places.py'; __file__=_pl
exec(compile(open(_pl).read().split("if __name__=='__main__':")[0],_pl,'exec'),globals()); P.clear()
from math import pi,sin,cos
def eeltrap_():
    bz,iron,rust,barn=g_('bz iron rust barn'); wk=M('wkr','#b08a52','#4a3420','#5d7a3c',.6,.4,0,3.2,.9,top='#6f8a48',topamt=.15,edge=.9,edgec='#efd9a4',wet=.45)
    rs=Rn(4); L=[(-.78,.17),(-.55,.29),(-.2,.37),(.2,.41),(.55,.44),(.78,.50)]  # along x: how wide the basket is there
    zc=.6
    N=18
    for i in range(N):  # the ribs
        a=2*pi*i/N; sweep([(x,cos(a)*r,zc+sin(a)*r*.86) for x,r in L],.026,wk,k=7,lump=.14,seed=i,n=30)
    for j in range(13):  # woven round, a little uneven
        x=-.76+j*.125; r=[p for p in L]; q=max(0,min(len(L)-2,next((k for k in range(len(L)-1) if L[k][0]<=x<=L[k+1][0]),0))); f=(x-L[q][0])/(L[q+1][0]-L[q][0]); R=L[q][1]+(L[q+1][1]-L[q][1])*f+.012
        sweep([(x+.014*(-1)**k+rs.uniform(-.006,.006),cos(2*pi*k/24)*R,zc+sin(2*pi*k/24)*R*.86) for k in range(25)],.024,wk,k=7,lump=.16,seed=j+30,n=60)
    sweep([(.80,cos(2*pi*k/32)*.52,zc+sin(2*pi*k/32)*.45) for k in range(33)],.055,bz,k=10,lump=.05,n=80)  # the mouth
    for i in range(12):  # the throat runs inwards
        a=2*pi*i/12; sweep([(.79,cos(a)*.46,zc+sin(a)*.40),(.5,cos(a)*.27,zc+sin(a)*.23),(.2,cos(a)*.12,zc+sin(a)*.10)],.020,rust,k=6,lump=.1,seed=i+60,n=20)
    pt((.25,0,zc),9,'#9fe05a',.2); GL.append((V((.45,0,zc)),.9,'#9fe05a',.5))
    sweep([(-.8,0,zc),(-.98,.12,.2),(-1.02,.34,.05),(-.7,.6,.04),(-.3,.68,.04)],.03,barn,k=7,lump=.12,n=40)  # its line
KW=dict(W=2.1,H=1.35,turn=38,el=40)
if __name__=='__main__':
    import time as _t; t0=_t.time(); start(); G=stones(); mm(); os.environ['AAA_KW']='{"key":78,"fill":20,"rim":112,"rim2":56,"sat":1.0,"low":2}'
    eeltrap_(); shoot2('eeltrap',**KW); r=grade('eeltrap',Q=256,maxw=.9,maxh=.86); print('eeltrap %.0fs'%(_t.time()-t0),r)
