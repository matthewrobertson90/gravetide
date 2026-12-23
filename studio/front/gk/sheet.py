import sys
from PIL import Image
S='/home/claude/studio/front/guide_shots/'; o=sys.argv[1]; I=[Image.open(S+f+'.jpg').convert('RGB') for f in sys.argv[2:]]; n=min(5,len(I)); w,h=I[0].size; r=(len(I)+n-1)//n; T=Image.new('RGB',((w+6)*n,(h+6)*r),'#f0f')
for i,x in enumerate(I): T.paste(x,(i%n*(w+6),i//n*(h+6)))
T.save(f'/tmp/{o}.jpg',quality=82)
