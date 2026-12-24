"""strip.py out.jpg : the four new enemies beside the old cast, full size and at 70 px as shape alone"""
import sys; from PIL import Image
D='/home/claude/gravetide/assets/mon/'; N=[i+s for i in 'chorister bearer netter leech'.split() for s in ('','_a')]; O='husk hound skitter archer acolyte brute wisp crab bloater'.split(); G=(74,92,104); W=Image.new('RGB',(1792,896+170),G); ld=lambda n:Image.open(D+n+'.webp').convert('RGBA')
for i,n in enumerate(N): m=ld(n); assert m.size==(448,448); W.paste(m,(i%4*448,i//4*448),m)
for i,n in enumerate(N+O): t=ld(n).resize((70,70),Image.LANCZOS); W.paste(t,(10+i*78,906),t); W.paste((12,18,22),(10+i*78,986),t.getchannel('A'))
W.save(sys.argv[1],quality=92)
