"""paints the cards of 15.0 from their plates: python3 p15.py longline haulin [final]"""
import sys,os; os.nice(8); sys.path[:0]=['/home/claude/studio/art/v5','/home/claude/studio/art/cards']; HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.abspath(HERE+'/../../..')
import comp5; from comp5 import *
paint.HERO='/tmp/art/hero/'; paint.SCR='/tmp/art/out/'; paint.DST=ROOT+'/assets/skill/' if 'final' in sys.argv else '/tmp/art/out/'
C={}
def card(f): C[f.__name__]=f; return f
def fl(c,x,y,w=.12,k=1.6,col='#ffe9a0'): return c+(np.exp(-np.abs(Y-y)/.003)*np.exp(-np.abs(X-x)/w))[...,None]*lin(col)*k
def floor(c,n,k=1.05,y0=-.02,y1=.2,**q): h,a=hero(n,**q); f=sm(y0,y1,Y); return over(c,h*f[...,None]*k,a*f)
def rain(seed,ang=-62,n=260,k=.7,col=(.75,1,1.05)):
    a=math.radians(ang); return tint(np.clip(sparks(n,lambda r,m:(r.random(m)*1.1,r.random(m)*1.1,-math.cos(a)+r.normal(0,.05,m),-math.sin(a)+r.normal(0,.05,m)),seed,(.4,1.6),(6,30)),0,1.2),'bone',k)*np.float32(col)
def mist(c,y,h,seed,k=.35,col='#5a8a96'): return lay(c,fogbank(y,h,seed,3,.8)*k,lin(col))
def foam(c,blobs,seed,k=1.,sun='#fff0d8',amb='#5f8f9c',fr=7.,er=.6,dens=34.):
    """a burst of spray: a lit cloud with the house light on it"""
    a,l,_=cloud(blobs,(-.55,-.55,-.62),((.5,.5,0,.1,0),),seed,fr,er,dens,44); col=lin(sun)*(l*1.7)[...,None]+lin(amb)*(a*.30)[...,None]; return over(c,col*k,np.clip(a,0,1))
exec(open(HERE+'/paints.py').read())
if __name__=='__main__':
    for n in sys.argv[1:]:
        if n in C: C[n](); print('painted',n,flush=True)
