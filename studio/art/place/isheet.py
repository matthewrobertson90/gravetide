import glob
from PIL import Image
K=[f'ink_{i}' for i in range(6)]+[f'tinct_{f}' for f in 'fire cold light phys void life card'.split()]; s=Image.new('RGB',(7*230,540),'#1c3a3c')
import os
for i,k in enumerate(K):
    p=f'out/i_{k}_s.png'
    if os.path.exists(p): a=Image.open(p); r,c=(0,i) if i<6 else (1,i-6); s.paste(a,(c*230,r*230),a); b=a.resize((56,56),Image.LANCZOS); s.paste(b,(i*70,475),b)
s.save('out/_sheet.png')
