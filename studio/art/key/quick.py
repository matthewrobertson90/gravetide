import cv2,sys,numpy as np
a=cv2.imread(f'/tmp/key/{sys.argv[1]}.hdr',-1); a=np.clip(a*float(sys.argv[2]) if len(sys.argv)>2 else a,0,1); a=np.where(a<.0031,a*12.92,1.055*a**(1/2.4)-.055); cv2.imwrite(f'/tmp/key/{sys.argv[1]}.png',(a*255).astype(np.uint8))
