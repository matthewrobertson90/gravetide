# python3 studio/balance/mightfit.py a.json b.json : fits the honest Damage figure and the strength scale to what studio/balance/might.js measured
import json,sys,numpy as np
R=[r for f in sys.argv[1:] for r in json.load(open(f))]; CL=[c for c in ['pyre','storm','reaver','stalker','binder'] if sum(r['c']==c for r in R)>150]; R=[r for r in R if r['c'] in CL]; own=[r for r in R if r['T']==r['t']]; print(len(R),'rows')
K=[1,2,3,4,5,8,12,14,15,16]; V=[130,330,900,2050,3800,13500,53000,97000,143000,200000]; life=lambda t: np.exp(np.interp(t,K,np.log(V)))
for c in CL:
    D=[r for r in own if r['c']==c]; x=np.log([r['dmg'] for r in D]); y=np.log([r['dealt'] for r in D]); a,b=np.polyfit(x,y,1); e=y-(a*x+b)
    print(c,'exp %.3f k %.4f  spread %.0f%%  worst x%.2f'%(a,np.exp(b),(np.exp(e.std())-1)*100,np.exp(np.abs(e).max())), 'n',len(D))
A=np.array([[np.log(r['dmg'])]+[r['c']==c for c in CL] for r in own],float); y=np.log([r['dealt'] for r in own]); s,*_=np.linalg.lstsq(A,y,rcond=None); e=y-A@s; print('one exponent %.3f'%s[0],dict(zip(CL,np.exp(s[1:]).round(4))),'spread %.0f%%'%((np.exp(e.std())-1)*100))
# within one class and tier: does a build with a bigger figure deal more?
G={}
for r in own: G.setdefault((r['c'],r['t']),[]).append(r)
X=[];Y=[]
for g in G.values():
    x=np.log([r['dmg'] for r in g]);yy=np.log([r['dealt'] for r in g]); X+=list(x-x.mean());Y+=list(yy-yy.mean())
print('inside one class and tier: slope %.2f, correlation %.2f'%(np.polyfit(X,Y,1)[0],np.corrcoef(X,Y)[0,1]))
print('dealt a turn in plain monster lives, at par:',{t:round(float(np.mean([r['dealt']/life(t) for r in own if r['t']==t and r['s']==0])),2) for t in sorted({r['t'] for r in own})})
print('tough at par by tier:',{t:int(np.exp(np.mean([np.log(r['tough']) for r in own if r['t']==t and r['s']==0]))) for t in sorted({r['t'] for r in own})})
# strength: hit = the tier whose usual character of this class has this figure, last = the same for toughness, S = w hit + (1-w) last + b. Even odds and steepness from who fell
from math import log
TT=sorted({r['t'] for r in own}); P={}
for c in CL:
    for k in ('dmg','tough'):
        y=[np.mean([log(r[k]) for r in own if r['c']==c and r['t']==t and r['s']==0]) for t in TT]; P[c,k]=np.polyfit(TT,y,2)
def inv(c,k,v):
    p=P[c,k]; t=np.linspace(-3,24,2701); y=np.polyval(p,t); d=np.polyval(np.polyder(p),t); y=np.where(d<=0.03,np.nan,y); i=np.nanargmin(abs(y-log(v))); return t[i]
def data(rows): return np.array([[inv(r['c'],'dmg',r['dmg']),inv(r['c'],'tough',r['tough']),r['T'],r['lost'],r['low']] for r in rows])
Z=data(R); best=None
for w in np.arange(0,1.01,.1):
    for a in np.arange(.6,2.6,.1):
        for m in np.arange(0,4,.1):
            q=1/(1+np.exp(-a*(Z[:,2]-(w*Z[:,0]+(1-w)*Z[:,1])-m))); q=np.clip(q,.01,.99); L=-(Z[:,3]*np.log(q)+(1-Z[:,3])*np.log(1-q)).mean()
            if best is None or L<best[0]: best=(L,w,a,m)
print('strength: log loss %.3f, weight of damage %.1f, steepness %.1f, even odds at +%.1f'%best); w=best[1]
S=w*Z[:,0]+(1-w)*Z[:,1]
for lo,hi in ((-9,-2.5),(-2.5,-1.5),(-1.5,-.5),(-.5,.5),(.5,1.5),(1.5,2.5),(2.5,3.5),(3.5,9)):
    i=(Z[:,2]-S>=lo)&(Z[:,2]-S<hi); print('place minus strength %+.0f..: n %d fell %.0f%% lowest life %.0f%%'%((lo+hi)/2,i.sum(),100*Z[i,3].mean() if i.any() else 0,100*Z[i,4].mean() if i.any() else 0), {c[:3]:'%.0f%%'%(100*np.mean([r['lost'] for r,s in zip(R,S) if r['c']==c and lo<=r['T']-s<hi] or [0])) for c in CL})
print('curves',{c+'.'+k:[round(float(x),5) for x in P[c,k]] for c,k in P})
