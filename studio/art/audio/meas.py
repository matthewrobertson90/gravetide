import sys,glob,json; sys.path.insert(0,'/tmp/snd')
from lib import *
import fx
rows=[]
pat=sys.argv[1:] ; T=0; TS=0
for n,x in fx.X.items():
    if pat and n not in pat: continue
    for i in range(x['n']):
        y,_=sf.read(f'out/{n}_{i}.wav',dtype='float32'); m=y if y.ndim==1 else y.mean(1); d=len(m)/SR
        if y.ndim==2: TS+=d
        else: T+=d
        e=np.abs(m); w=n_(.001); q=np.maximum.reduceat(e,np.arange(0,len(e),w)); a=int(np.argmax(q>q.max()*.35)); first=int(np.argmax(q>q.max()*.05))
        S=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/SR); c=(S*f).sum()/S.sum(); lo=S[f<120].sum()/S.sum(); end=20*np.log10(np.abs(m[-n_(.01):]).max()/e.max()+1e-9)
        L=mlufs(y); ph=mlufs(hp(y,250,4)); tp=tpk(y); corr=1 if y.ndim==1 else np.corrcoef(y[:,0],y[:,1])[0,1]; fl=[]
        if abs(L-x['L'])>1: fl.append(f"LOUD{L-x['L']:+.1f}")
        if tp>-1: fl.append('PEAK')
        if abs(m.mean())>.001: fl.append('DC')
        if end>-46: fl.append('TAIL')
        if ph<L-9: fl.append('PHONE')
        if x['mx'] and d>x['mx']-.02: fl.append('cutmx')
        rows.append((n,i)); 
        if i==0 or [z for z in fl if z!='cutmx']: print(f'{n:15}{i} {d:5.2f}s L{L:6.1f} ph{ph:6.1f} tp{tp:5.1f} att{first:4d}/{a:4d}ms cen{c:6.0f} sub{lo:4.2f} end{end:5.0f} r{corr:5.2f}',*fl)
print(f'mono {T:.0f}s stereo {TS:.0f}s')
