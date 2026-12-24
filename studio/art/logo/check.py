"""the wordmark on the key art at phone size (390 wide, 2x), desktop size and close up"""
import sys; from PIL import Image; R='/home/claude/gravetide/'; k=Image.open(R+'assets/bio/title.webp').convert('RGB'); L=Image.open(sys.argv[1]).convert('RGBA')
def on(bg,w,y): l=L.resize((w,round(L.height*w/L.width)),3); bg.paste(l,((bg.width-w)//2,y),l); return bg
h=844; ph=k.resize((round(1600*h/1400),h)); x=(ph.width-390)//2; ph=on(ph.crop((x,0,x+390,420)),330,60)
d=k.resize((1000,875)).crop((0,0,1000,420)); d=on(d,800,60); C=k.resize((1400,1225)).crop((0,0,1400,300)); C=on(C,1400,60)
O=Image.new('RGB',(1400,730)); O.paste(ph,(0,0)); O.paste(d,(400,0)); O.paste(C,(0,430)); O.save(sys.argv[2])
