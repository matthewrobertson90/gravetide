"""contact sheet: python3 sheet.py out.jpg id ...   (/tmp/art/out first, then assets/skill), each full and at 60 px"""
import sys,os; from PIL import Image,ImageDraw; R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')
ids=sys.argv[2:]; w=300; n=min(6,len(ids)); r=-(-len(ids)//n); S=Image.new('RGB',(w*n,(w+76)*r),'#05090b'); d=ImageDraw.Draw(S)
for i,k in enumerate(ids):
    f=f'/tmp/art/out/{k}.png'; f=f if os.path.exists(f) else f'{R}/assets/skill/{k}.webp'; a=Image.open(f).convert('RGB'); x,y=i%n*w,i//n*(w+76); S.paste(a.resize((w-4,w-4),1),(x,y)); S.paste(a.resize((60,60),1),(x+4,y+w+4)); d.text((x+74,y+w+20),k,fill='#eee3cd')
S.save(sys.argv[1],quality=90)
