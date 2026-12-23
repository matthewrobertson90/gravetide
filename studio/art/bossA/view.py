import sys; from PIL import Image
d='/home/claude/gravetide/assets/mon/'
im=[Image.open(d+n+'.webp').convert('RGBA') for n in sys.argv[1:]]; s=Image.new('RGB',(960*len(im)+130,960),(38,84,88))
for i,a in enumerate(im): s.paste(a,(960*i,0),a); t=a.resize((110,110),Image.LANCZOS); s.paste(t,(960*len(im)+10,10+130*i),t)
s.save('/home/claude/studio/bossA/cache/v.png')
