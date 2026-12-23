"""PIL only, no Blender slot. board.py out name... ; board.py save name..."""
import sys; from PIL import Image
O='/home/claude/studio/out/creA/'
if sys.argv[1]=='save':
    for n in sys.argv[2:]: Image.open(O+n+'_p.png').save(f'/home/claude/gravetide/assets/mon/{n}.webp',quality=88,method=6)
else:
    N=sys.argv[2:]; S=Image.new('RGB',(460*len(N),600),'#24565a')
    for i,n in enumerate(N):
        im=Image.open(O+n+'_p.png'); S.paste(im,(i*460+6,4),im); t=im.resize((80,80),Image.LANCZOS); S.paste(t,(i*460+20,490),t); q=Image.new('RGBA',(80,80),'#081416'); S.paste(q,(i*460+130,490),t.getchannel('A')); t=t.resize((160,160),3); S.paste(t,(i*460+250,440),t)
    S.save(O+sys.argv[1]+'.png')
