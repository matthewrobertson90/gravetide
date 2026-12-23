import sys
from PIL import Image
out=sys.argv[1]; fs=sys.argv[2:]; I=[Image.open(f).convert('RGB') for f in fs]; h=max(i.height for i in I); 
h=min(h,1170); I=[i.resize((round(i.width*h/i.height),h)) for i in I]; o=Image.new('RGB',(sum(i.width+8 for i in I),h)); x=0
for i in I:o.paste(i,(x,0)); x+=i.width+8
o.save(out)
