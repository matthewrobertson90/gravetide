import sys
from PIL import Image
d,out,cols,big,*n=sys.argv[1:]; cols=int(cols);big=int(big); n=[k for k in n if __import__('os').path.exists(f'{d}/{k}.webp')]; r=-(-len(n)//cols); S=Image.new('RGB',(cols*big,r*big+76),(16,40,45))
for i,k in enumerate(n):
    m=Image.open(f'{d}/{k}.webp').convert('RGBA'); q=m.resize((big,big),Image.LANCZOS); S.paste(q,(i%cols*big,i//cols*big),q); q=m.resize((72,72),Image.LANCZOS); S.paste(q,(i*74,r*big+2),q)
S.save(out)
