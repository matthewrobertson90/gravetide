import sys
from PIL import Image
D='/home/claude/gravetide/assets/mon/'; ns=sys.argv[1:]; W=Image.new('RGB',(896,448*len(ns)),'#2c5a5c')
for i,n in enumerate(ns):
    for j,s in enumerate(('','_a')): im=Image.open(f'{D}{n}{s}.webp').convert('RGBA'); a=im.getchannel('A'); print(n+s,im.size,a.getbbox(),a.point(lambda v:255*(v>40)).getbbox()); W.paste(im,(448*j,448*i),im)
W.save('/home/claude/studio/out/creB/look.png')
