from paint import *; from comp import C
import glob; o=[]
for n in C:
    a=cv2.imread(DST+n+'.webp')[48:336]; o.append(cv2.copyMakeBorder(cv2.resize(a,(100,75),interpolation=cv2.INTER_AREA),4,4,4,4,cv2.BORDER_CONSTANT,value=(50,45,20)))
while len(o)%7: o.append(o[0]*0)
s=np.vstack([np.hstack(o[i:i+7]) for i in range(0,len(o),7)]); cv2.imwrite('wip/contact.png',cv2.resize(s,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC))
