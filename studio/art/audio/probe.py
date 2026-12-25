# contact sheet of source recordings: python3 -I probe.py out.png file...
import sys,glob,numpy as np,soundfile as sf,os
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from scipy.signal import stft
F=sys.argv[2:]; n=len(F); C=4; R=-(-n//C); f,ax=plt.subplots(R,C,figsize=(20,2.3*R),squeeze=False)
for a in ax.flat: a.axis('off')
for a,p in zip(ax.flat,F):
    x,sr=sf.read(p,always_2d=True); m=x.mean(1); m=m[:sr*30]
    q,t,Z=stft(m,sr,nperseg=2048,noverlap=1024); D=20*np.log10(abs(Z)+1e-7); D-=D.max(); k=max(1,D.shape[1]//400); D=D[:,:D.shape[1]//k*k].reshape(D.shape[0],-1,k).max(2)
    a.axis('on'); a.pcolormesh(np.linspace(0,len(m)/sr,D.shape[1]),q[1:],D[1:],vmin=-80,vmax=0,cmap='magma'); a.set_yscale('log'); a.set_ylim(40,16000)
    r=20*np.log10(np.sqrt((m**2).mean())+1e-9); a.set_title(f'{os.path.basename(p)[:44]} {x.shape[1]}ch {len(x)/sr:.1f}s {r:.0f}',fontsize=8); a.tick_params(labelsize=5)
plt.tight_layout(); plt.savefig(sys.argv[1],dpi=62)
