"""look.py names... : finished pieces beside a husk at field size over mid teal, large and at 55 px"""
import sys,os
from PIL import Image
A='/home/claude/gravetide/assets/'; O='/home/claude/studio/out/props/'; N=sys.argv[1:]; q=330; c=min(4,len(N)); r=-(-len(N)//c); S=Image.new('RGB',(c*q,r*(q+66)),'#2c5a5c'); hk=Image.open(A+'mon/husk.webp').convert('RGBA')
for i,n in enumerate(N):
    f=O+n+'_g.png'; im=Image.open(f if os.path.exists(f) else A+f'prop/{n}.webp').convert('RGBA'); x,y=i%c*q,i//c*(q+66); t=im.resize((q,q),3); S.paste(t,(x,y),t)
    for j,(k,z) in enumerate(((im,55),(hk,64),(im,64),(im.convert('RGBA'),40))): t=k.resize((z,z),3); S.paste(t,(x+8+j*72,y+q+62-z),t)
S.save(os.environ.get('L','/tmp/p/look.png'))
