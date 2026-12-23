import sys
from PIL import Image
n=sys.argv[2:]; h=int(sys.argv[1]); I=[Image.open(f'/home/claude/studio/place/out/{x}.png').convert('RGB') for x in n]; I=[i.resize((i.width*h//i.height,h),Image.LANCZOS) for i in I]; s=Image.new('RGB',(sum(i.width for i in I)+6*len(I),h)); x=0
for i in I: s.paste(i,(x,0)); x+=i.width+6
s.save('/home/claude/studio/place/out/_sheet.png')
