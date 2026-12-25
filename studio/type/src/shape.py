"""union of overlapping contours, exact curves kept"""
from pen import *
from booleanOperations.booleanOperationManager import BooleanOperationManager as BM
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.pointPen import PointToSegmentPen
class C:
    def __init__(s,c): s.c=c
    def __len__(s): return len(s.c)+1
    def drawPoints(s,pen):
        pen.beginPath(); c=s.c
        segs=c[1:]
        if len(segs[-1])==2 and False: pass
        closed=dist(segs[-1][-1],c[0])<1e-6
        q=lambda p:(p[0],p[1])
        pts=[]
        if not closed: segs=segs+[('l',c[0])]
        for sg in segs:
            if sg[0]=='l': pts.append((sg[1],'line'))
            else: pts+= [(sg[1],None),(sg[2],None),(sg[3],'curve')]
        for p,t in pts: pen.addPoint(q(p),segmentType=t,smooth=False)
        pen.endPath()
    @property
    def bounds(s):
        xs=[p for k in s.c[1:] for p in k[1:]]+[s.c[0]]
        return min(p[0] for p in xs),min(p[1] for p in xs),max(p[0] for p in xs),max(p[1] for p in xs)
def clean(c):
    """drop zero-length segments, merge collinear lines"""
    out=[c[0]]
    for s in c[1:]:
        if dist(out[-1] if len(out)==1 else out[-1][-1],s[-1])<1.2 and (s[0]=='l'): continue
        out.append(s)
    if len(out)>1 and out[-1][0]=='l' and dist(out[-1][1],out[0])<1e-6: out.pop()
    segs=out[1:]; pts=[out[0]]+[s[-1] for s in segs]
    res=[out[0]]
    for i,s in enumerate(segs):
        a=pts[i]; b=s[-1]; nx=segs[i+1] if i+1<len(segs) else ('l',out[0])
        if s[0]=='l' and nx[0]=='l':
            c2=nx[1]; L=dist(a,c2)
            if L>0 and abs((b[0]-a[0])*(c2[1]-a[1])-(b[1]-a[1])*(c2[0]-a[0]))/L<.6 and dist(a,b)+dist(b,c2)<L+1: 
                segs_next=nx; continue
        res.append(s)
    return res
def union(cs):
    rp=RecordingPen(); BM.union([C(c) for c in cs],PointToSegmentPen(rp))
    out=[];cur=None
    for op,a in rp.value:
        if op=='moveTo': cur=[tuple(map(float,a[0]))]
        elif op=='lineTo': cur.append(('l',a[0]))
        elif op=='curveTo': cur.append(('c',)+tuple(a))
        elif op=='closePath': out.append(clean(cur))
        elif op=='qCurveTo': raise Exception('q')
    return [c for c in out if abs(area(c))>40]
