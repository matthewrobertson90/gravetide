"""quick proofs straight from the drawing. proof.py nodes out.png w glyphs... | text out.png w size 'line' ..."""
import sys,cairocffi as cairo
from glyphs import G
from shape import union
def path(cx,cs):
    for c in cs:
        cx.move_to(*c[0])
        for s in c[1:]:
            if s[0]=='l': cx.line_to(*s[1])
            else: cx.curve_to(*[v for p in s[1:] for v in p])
        cx.close_path()
def nodes(out,w,names,raw=False,sz=420,cols=6):
    g=G(w); rows=-(-len(names)//cols); W,H=sz*cols,int(sz*1.08)*rows
    sf=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); cx=cairo.Context(sf); cx.set_source_rgb(.043,.06,.067); cx.paint()
    k=sz/1050
    for i,n in enumerate(names):
        cs=union(g.draw(n)); xs=[p[0] for c in cs for p in [c[0]]+[s[-1] for s in c[1:]]]
        cx.save(); cx.translate((i%cols)*sz+(sz-(max(xs)+min(xs))*k)/2,(i//cols)*int(sz*1.08)+sz*.80); cx.scale(k,-k)
        cx.set_line_width(1.5); cx.set_source_rgb(.2,.3,.3)
        for y in (0,505,700): cx.move_to(min(xs)-60,y);cx.line_to(max(xs)+60,y);cx.stroke()
        path(cx,cs); cx.set_source_rgb(.918,.863,.753); cx.fill()
        for c in cs:
            pr=c[0]
            for s in c[1:]+[('l',c[0])]:
                if s[0]=='c':
                    cx.set_source_rgb(.2,.65,.7); cx.set_line_width(1.5)
                    cx.move_to(*pr);cx.line_to(*s[1]);cx.move_to(*s[3]);cx.line_to(*s[2]);cx.stroke()
                cx.set_source_rgb(.9,.25,.1); cx.rectangle(s[-1][0]-4,s[-1][1]-4,8,8); cx.fill(); pr=s[-1]
        cx.restore()
    sf.write_to_png(out)
if __name__=='__main__':
    nodes(sys.argv[2],float(sys.argv[3]),sys.argv[4:],cols=min(6,len(sys.argv)-4))
