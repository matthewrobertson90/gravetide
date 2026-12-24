"""Water, waterline, trim and save: assets/ui/logo.webp. python3 word_make.py [out.webp]"""
import sys,os; import numpy as np,cv2; from PIL import Image; import water as w
R=os.path.dirname(os.path.abspath(__file__))+'/../../../'; out=sys.argv[1] if len(sys.argv)>1 else R+'assets/ui/logo.webp'
im=np.asarray(Image.open('/home/claude/studio/out/logo/word.png')).astype('f4')/255; W=im.shape[1]; s=W/12.6; im=im.copy(); im[...,:3]=np.clip(im[...,:3],0,1)**1.12*np.array([.965,.995,.965],'f4') # a touch less pink, and the grain of the stone back in the lights
WL=.431; row=int(round(im.shape[0]/2+(.70-WL)*s)); obj=im[row-2,:,3]>.5
f=w.stand(im,s,row,int(.72*s)); f=w.line(f,s,row,.10,12.50,obj); top=int(im.shape[0]/2+(.70-1.47)*s); f=f[max(0,top):]
a=np.clip(f[...,3],0,1); c=np.where((a>.012).any(0))[0]; q=np.where((a>.012).any(1))[0]; f=f[q[0]:q[-1]+1,c[0]:c[-1]+1]; n=1400; f=cv2.resize(f,(n,round(f.shape[0]*n/f.shape[1])),interpolation=cv2.INTER_AREA); a=w.straight(f); a[...,3][a[...,3]<.006]=0; o=Image.fromarray((a*255+.5).clip(0,255).astype('u1'),'RGBA'); o.save(out,quality=88,method=6,alpha_quality=90); print(o.size,os.path.getsize(out))
