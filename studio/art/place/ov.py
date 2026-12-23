import sys,json
from PIL import Image,ImageDraw
J=json.load(open('/home/claude/studio/place/layout.json')); I=[]
for a in sys.argv[1:]:
    s,v=a.split(':'); im=Image.open(f'/home/claude/gravetide/assets/place/{s}'+('_w' if v=='w' else '')+'.webp').convert('RGB'); d=ImageDraw.Draw(im); W,H=im.size
    for k,m in J[s][v].items():
        x,y=m['x']/100*W,m['y']/100*H
        if m['w'] and m['h']: w,h=m['w']/200*W,m['h']/200*H; d.rectangle((x-w,y-h,x+w,y+h),outline='#ff4060',width=2); d.text((x-w+4,y-h+2),k,fill='#ffff60')
        else: d.line((x-10,y,x+10,y),fill='#40ff80',width=3); d.line((x,y-10,x,y+10),fill='#40ff80',width=3); d.text((x+8,y+4),k,fill='#ffff60')
    I.append(im.resize((im.width*800//im.height,800)))
s=Image.new('RGB',(sum(i.width for i in I),800)); x=0
for i in I: s.paste(i,(x,0)); x+=i.width
s.save('/home/claude/studio/place/out/_ov.png')
