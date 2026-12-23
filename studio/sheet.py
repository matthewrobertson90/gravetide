import sys,os
from PIL import Image
# contact sheet: python3 sheet.py out.png size cols files...
o,s,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F=[f for f in sys.argv[4:] if '/_' not in f];r=(len(F)+c-1)//c;b=Image.new('RGB',(s*c,s*r),(38,72,76))
for i,f in enumerate(F):
    m=Image.open(f).convert('RGBA');m.thumbnail((s,s));b.paste(m,(i%c*s+(s-m.width)//2,i//c*s+(s-m.height)//2),m)
b.save(o)
