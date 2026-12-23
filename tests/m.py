from PIL import Image
import os
def m(fs,out):
    fs=[f for f in fs if os.path.exists(f)];I=[Image.open(f) for f in fs];o=Image.new('RGB',(390*len(I),780))
    for i,x in enumerate(I):o.paste(x,(390*i,0))
    o.save(out)
C=['binder','storm','reaver','stalker','pyre']
m([f'/tmp/a{i}.png' for i in range(4)],'/tmp/A.png');m([f'/tmp/a{i}.png' for i in (4,5,6)]+['/tmp/d_binder.png'],'/tmp/A2.png');m([f'/tmp/b_{c}.png' for c in C],'/tmp/B.png');m([f'/tmp/c_{c}.png' for c in C],'/tmp/CC.png')
