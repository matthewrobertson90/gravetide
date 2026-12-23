import json
d=json.load(open('gi/package/icons.json'))['icons']
import sys
from PIL import Image
names=[n for n in sys.argv[2].split() if n in d or print("no",n)]
body=''.join(f'<g transform="translate({(i%10)*130},{i//10*150}) scale(.25)">{d[n]["body"]}</g><text x="{(i%10)*130}" y="{i//10*150+142}" font-size="11">{n}</text>' for i,n in enumerate(names))
open(sys.argv[1],'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="1300" height="{(len(names)+9)//10*150}"><rect width="100%" height="100%" fill="#fff"/>{body}</svg>')
