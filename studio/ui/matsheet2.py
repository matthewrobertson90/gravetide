from PIL import Image
A='/home/claude/gravetide/assets/ui/'
s=Image.new('RGB',(1300,900),(40,60,60))
def P(n,x,y,w=None):
    im=Image.open((A+n if '/' not in n else A+'../'+n)+'.webp').convert('RGBA')
    if w: im=im.resize(w,Image.LANCZOS)
    s.paste(im,(x,y),im)
P('console',10,10)
for i,k in enumerate('phys fire cold light void rite'.split()):
    P('skill/'+['reapersarc','emberlob','glacierspike','stormleash','soulrend','hex'][i],10+i*200+4-40,370,(270,270)); 
    s.paste((40,60,60),(10+i*200+190,370,10+i*200+260,640)); P('rim_'+k,10+i*200,370,(190,270))
P('m_cloth',10,660,(230,230));P('m_felt',250,660,(230,230));P('m_paper',490,660,(230,230));P('sock',740,660,(120,120));P('glass',880,660,(120,120)); P('sup/lacerate',765,685,(70,70))
s.save('/home/claude/studio/ui/n/mat2.png')
