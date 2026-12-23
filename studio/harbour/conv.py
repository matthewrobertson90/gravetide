from PIL import Image; import os
O='/home/claude/gravetide/assets/harbour/'; R='raw/'
for n,w,q in [('cradle',1100,84),('cup',240,86),('track',1100,84),('handle',240,88),('seal',200,86),('bell',520,86),('flag',240,84),('shrine',1080,82),('table',960,80),('case',200,86),('book',200,86)]:
    if not os.path.exists(R+n+'.png'): continue
    im=Image.open(R+n+'.png')
    if n in('case','book','bell'): im=im.crop(im.getbbox())
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),1)
    im.save(O+n+'.webp',quality=q,method=6); print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'KB')
