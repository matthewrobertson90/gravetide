# python3 studio/balance/mightfit2.py : fits the strength scale in might.js (A) from bot fights. Put the output of studio/balance/might.js and mightx.js in /tmp/might/all.json (and c2.json) first.
# mightfit.py fits the honest Damage figure (HONEST in engine.js); this one replaced its strength half
import json,numpy as np
R=json.load(open('/tmp/might/all.json'))+(json.load(open('/tmp/might/c2.json')) if __import__('os').path.exists('/tmp/might/c2.json') else [])
CL=sorted({r['c'] for r in R}); 
ln=np.log
def G(T): return np.array([1,T,T*T])
# loss logit = a*( - w1*ln(x) - w2*ln(y) + q(T) ) + class
X=np.array([[ln(r['x']),ln(r['y']),1,r['T'],r['T']**2/10]+[r['c']==c for c in CL[1:]] for r in R],float); Y=np.array([r['lost'] for r in R])
mu=X.mean(0);sd=X.std(0);sd[2]=1;mu[2]=0;Z=(X-mu)/sd
b=np.zeros(Z.shape[1])
for _ in range(60):
    p=1/(1+np.exp(-Z@b));g=Z.T@(p-Y)+1e-3*b;H=(Z*(p*(1-p))[:,None]).T@Z+1e-3*np.eye(len(b));b-=np.linalg.solve(H,g)
p=1/(1+np.exp(-Z@b));print('logloss',-(Y*ln(np.clip(p,1e-6,1))+(1-Y)*ln(np.clip(1-p,1e-6,1))).mean())
B=b/sd;B[2]=b[2]-(b*mu/sd)[[i for i in range(len(b)) if i!=2]].sum();print(dict(zip(['dmg','tough','1','T','T2']+CL[1:],B.round(4))))
def S(r):
    f=lambda t:B[0]*ln(r['x'])+B[1]*ln(r['y'])+0
    return f
# strength here: T at which loss=8% holding y as measured at that T (approx via own rows)
from collections import defaultdict
by=defaultdict(list)
for r,z in zip(R,X@B): by[r['c'],r['t'],r['s'],r['v']].append((r['T'],z,r['lost'],r['low']))
out=[]
for k,L in by.items():
    L.sort();T=[q[0] for q in L];z=[q[1] for q in L]
    if len(L)<2: continue
    m,c=np.polyfit(T,z,1); s=(-2.44-c)/m  # 8%
    for q in L: out.append((k,q[0]-s,q[2],q[3],s))
print('par strength minus tier by class (s=0):',{c[:3]:[ (t,round(float(np.mean([o[4] for o in {(o[0],o[4]) for o in []} ] or [np.mean([o[4]-o[0][1] for o in out if o[0][0]==c and o[0][1]==t and o[0][2]==0])])),1)) for t in (3,5,8,12,16)] for c in CL})
for lo in np.arange(-6.5,7,1):
    q=[o for o in out if lo<=o[1]<lo+1]
    if q: print('gap %+.0f n %d fell %.0f%% low %.0f%%'%(lo+.5,len(q),100*np.mean([o[2] for o in q]),100*np.mean([o[3] for o in q])),{c[:3]:'%.0f'%(100*np.mean([o[2] for o in q if o[0][0]==c] or [0])) for c in CL})
