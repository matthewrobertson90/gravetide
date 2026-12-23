from PIL import Image, ImageFilter
import glob
Z=256; S=Image.new('RGBA',(Z*4,Z*4)); n=0
for i in range(13):
    try: a=Image.open(f'/home/claude/studio/fx/raw/fore/{i:02d}.png').convert('RGBA').resize((Z-4,Z-4),Image.LANCZOS)
    except Exception: continue
    S.paste(a,(i%4*Z+2,i//4*Z+2)); n+=1
S.save('/home/claude/gravetide/assets/fx/fore.webp',quality=86,method=6); print(n,'pieces')
