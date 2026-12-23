from PIL import Image
A='/home/claude/gravetide/assets/ui/'
s=Image.new('RGB',(1500,820),(30,40,42))
def P(n,x,y,w=None):
    im=Image.open((A+n if '/' not in n else A+'../'+n)+'.webp').convert('RGBA')
    if w: im=im.resize(w,Image.LANCZOS)
    s.paste(im,(x,y),im)
P('m_wood',0,0,(480,480));P('m_cloth',490,0,(400,400));P('m_felt',900,0,(300,300));P('m_stone',1210,0,(290,290));P('m_paper',1210,300,(290,290))
P('m_cloth',490,410);P('m_wood',0,480,(480,480))
P('tray',500,420,(264,264));P('well',780,430,(100,100));P('well_o',780,540,(100,100));P('well',30,520,(110,110));P('tray',160,520,(264,264));P('btn_prime',900,420);P('btn_plate',900,620)
P('item/helm',790,440,(80,80));P('item/axe',200,560,(180,180));P('item/ring',45,535,(80,80))
s.save('/home/claude/studio/ui/n/mat.png')
