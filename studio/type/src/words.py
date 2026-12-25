"""shape real words with HarfBuzz and draw them. words.py out.png W font.ttf|size|colour|text ... ; colour bone or amber"""
import sys,uharfbuzz as hb,cairocffi as cairo
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
C={}
class CP(BasePen):
    def __init__(s,gs,cx): super().__init__(gs); s.cx=cx
    def _moveTo(s,p): s.cx.move_to(*p)
    def _lineTo(s,p): s.cx.line_to(*p)
    def _curveToOne(s,a,b,c): s.cx.curve_to(*a,*b,*c)
    def _closePath(s): s.cx.close_path()
def font(p):
    if p not in C:
        t=TTFont(p); C[p]=(hb.Font(hb.Face(open(p,'rb').read())),t.getGlyphSet(),t.getGlyphOrder(),t['head'].unitsPerEm)
    return C[p]
def line(cx,p,txt,x,y,size,feat=None):
    f,gs,od,up=font(p); b=hb.Buffer(); b.add_str(txt); b.guess_segment_properties(); hb.shape(f,b,feat or {})
    k=size/up
    for i,q in zip(b.glyph_infos,b.glyph_positions):
        cx.save(); cx.translate(x+q.x_offset*k,y-q.y_offset*k); cx.scale(k,-k); cx.new_path(); gs[od[i.codepoint]].draw(CP(gs,cx)); cx.fill(); cx.restore(); x+=q.x_advance*k
    return x
def hexc(h): return [int(h[i:i+2],16)/255 for i in (0,2,4)]
if __name__=='__main__':
    out,W=sys.argv[1],int(sys.argv[2]); L=[a.split('|') for a in sys.argv[3:]]
    H=int(sum(float(l[1])*1.3 for l in L)+20); sf=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); cx=cairo.Context(sf); cx.set_source_rgb(*hexc('0b0f11')); cx.paint(); y=10
    for p,s,c,t in L:
        s=float(s); p='/tmp/type/build/%s.ttf'%p if '/' not in p else p
        if c=='amber': cx.set_source_rgb(*hexc('e39a3c')); cx.rectangle(0,y,W,s*1.3); cx.fill(); cx.set_source_rgb(*hexc('2a1204'))
        else: cx.set_source_rgb(*hexc('eadcc0'))
        x=16
        for part in t.split('~'): x=line(cx,p,part,x,y+s*.98,s)+s*.9
        y+=s*1.3
    sf.write_to_png(out)
