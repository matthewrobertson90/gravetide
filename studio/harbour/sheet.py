from PIL import Image,ImageDraw
import sys
L=sys.argv[2:]; I=[]
for p in L:
    im=Image.open(p if '/' in p else f'/home/claude/studio/harbour/raw/{p}.png').convert('RGBA'); im.thumbnail((420,420)); I.append(im)
S=Image.new('RGB',(4*430,((len(I)+3)//4)*430),'#12484c')
for i,im in enumerate(I): S.paste(im,(i%4*430+5,i//4*430+5),im)
S.save(sys.argv[1])
