"""python3 studio/art/lineup.py out.jpg id id ...  the creatures standing together on a wet dark ground"""
import sys; from PIL import Image,ImageDraw,ImageFont,ImageFilter
G='/home/claude/gravetide/'; out,ids=sys.argv[1],sys.argv[2:]; n=len(ids); S=Image.new('RGB',(330*n+60,620),'#0a1417'); g=Image.new('L',(1,620)); [g.putpixel((0,y),int(60*max(0,1-abs(y-420)/300))) for y in range(620)]; S.paste(Image.new('RGB',S.size,'#4a6a75'),(0,0),g.resize(S.size)); d=ImageDraw.Draw(S); f=ImageFont.truetype(G+'studio/ui/type/gt-display.ttf',26)
import json,subprocess; N=json.loads(subprocess.run(['node','-e',"const D=require('"+G+"data.js');console.log(JSON.stringify(Object.fromEntries(Object.entries(D.MON).map(([k,v])=>[k,v.n]))))"],capture_output=True,text=True).stdout)
for i,k in enumerate(ids):
    im=Image.open(G+f'assets/mon/{k}.webp').convert('RGBA'); x=30+330*i-59; y=70; r=im.transpose(Image.FLIP_TOP_BOTTOM).resize((448,200)).filter(ImageFilter.GaussianBlur(3)); r.putalpha(r.getchannel('A').point(lambda v:v*.22)); S.paste(r,(x,y+421-12),r); S.paste(im,(x,y),im); w=d.textlength(N[k],font=f); d.text((x+224-w/2,560),N[k],font=f,fill='#f4ecdc')
S.save(out,quality=90)
