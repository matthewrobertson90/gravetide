"""Build Gravetide Text: a recut of Commissioner (SIL OFL) with flared stems, and g j y redrawn with the Bronze fish-hook."""
import os,sys,re
from fontTools.ttLib import TTFont,newTable
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools import subset
from build import draw,flat,DIG
from glyphs import G
from shape import union
from pen import *
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.abspath(HERE+'/../out'); BLD=os.path.abspath(HERE+'/../build')
class T(G):
    """the Bronze drawing tuned to text proportions; k: 0=500, .5=600, 1=700"""
    def __init__(s,k,stem,thin,X):
        super().__init__(k); s.s=stem; s.t=thin; s.X=X; s.f=11-k*2; s.fb=22; s.dr=24; s.DE=-204; s.ov=11; s.J=34+k*6; s.ys=(stem*1.07,stem*.80); s.bk=.72; s.F=s.f
MEAS={}
def build(wt):
    f=TTFont(HERE+'/ofl/commissioner-latin-full-normal.woff2')
    f=instantiateVariableFont(f,dict(wght=wt,slnt=0,FLAR=100,VOLM=100)); f.flavor=None
    gs=f.getGlyphSet(); gl=f['glyf']; k=(wt-500)/200
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    import numpy as np
    def ray(ch,y=None,x=None):
        """stroke thicknesses along a horizontal (y) or vertical (x) ray"""
        from fontTools.pens.basePen import BasePen
        pts=[]; cur=[]
        class P(BasePen):
            def _moveTo(s,p): s.p=p;s.st=p
            def _lineTo(s,q): pts.append((s.p,q)); s.p=q
            def _curveToOne(s,a,b,c):
                p0=s.p
                for i in range(1,33):
                    t=i/32;u=1-t; q=tuple(u**3*p0[j]+3*u*u*t*a[j]+3*u*t*t*b[j]+t**3*c[j] for j in (0,1)); pts.append((s.p,q)); s.p=q
            def _closePath(s): pts.append((s.p,s.st))
        gs[ch].draw(P(gs)); i=1 if y is not None else 0; v=y if y is not None else x; r=[]
        for a,b in pts:
            if (a[i]-v)*(b[i]-v)<0: t=(v-a[i])/(b[i]-a[i]); r.append(a[1-i]+t*(b[1-i]-a[1-i]))
        r.sort(); return [r[j+1]-r[j] for j in range(0,len(r)-1,2)]
    st=ray('n',y=300)[0]/2; th=ray('o',x=597)[0]/2; ob=ray('o',y=497)[0]/2
    X=f['OS/2'].sxHeight/2; print(wt,'stem %.0f thin %.0f bowl %.0f xh %.0f'%(st,th,ob,X))
    g=T(k,st,th,X)
    old={c:(f['hmtx'][c],gl[c]) for c in 'gjy'}
    sb=dict(g=(38-k*8,46-k*8),y=(6,6),j=None)
    for c in 'gyj':
        cs=union(xf(getattr(g,'g_'+{'j':'dotlessj'}.get(c,c))(),a=2,d=2))
        L=min(p[0] for q in cs for p in flat(q)); R=max(p[0] for q in cs for p in flat(q))
        if c=='j':   # keep the stem where i has it
            iL=min(x for x,_ in gl['i'].getCoordinates(gl)[0]); dx=f['hmtx']['i'][1]+ (f['hmtx']['i'][0]-f['hmtx']['i'][1]*2)/2-g.s
            adv=f['hmtx']['i'][0]
        elif c=='g': 
            adv=round(g.L(456,500)*2+ (f['hmtx']['d'][1]) + f['hmtx']['d'][0]-f['hmtx']['d'][1]-(max(x for x,_ in gl['d'].getCoordinates(gl)[0])-0)*1 + 60)
            dx=f['hmtx']['d'][1]; adv=round(dx+g.L(456,500)*2+f['hmtx']['d'][0]-max(x for x,_ in gl['d'].getCoordinates(gl)[0]))
        else:
            top=[p[0] for q in cs for p in flat(q) if p[1]>X*1.2]; dx=f['hmtx']['v'][1]-min(top); adv=round(max(top)-min(top)+2*f['hmtx']['v'][1])
        cs=move(cs,dx,0); ng=draw(c,cs)
        if c=='j':   # the dot is i's own
            from fontTools.pens.ttGlyphPen import TTGlyphPen
            rp=DecomposingRecordingPen(gs); gs['i'].draw(rp); tp=TTGlyphPen(None); ng.draw(tp,None); grp=[]
            for op,a in rp.value:
                if op=='moveTo': grp.append([])
                grp[-1].append((op,a))
            for q in grp:
                if min(p[1] for _,a in q for p in a if p)>X*2+20:
                    for op,a in q: getattr(tp,op)(*a)
            ng=tp.glyph()
        gl[c]=ng; ng.recalcBounds(gl); f['hmtx'][c]=(adv,ng.xMin)
    # tabular figures behind tnum
    cm=f.getBestCmap(); dg=[cm[48+i] for i in range(10)]; tw=round(max(f['hmtx'][d][0] for d in dg)*.985); order=f.getGlyphOrder()
    import copy
    for d in dg:
        n=d+'.tnum'; q=copy.deepcopy(gl[d]); w=f['hmtx'][d][0]; dx=round((tw-w)/2)
        q.coordinates.translate((dx,0)) if q.numberOfContours>0 else [setattr(c,'x',c.x+dx) for c in q.components]
        q.recalcBounds(gl); order=order+[n]; f.setGlyphOrder(order); gl.glyphs[n]=q; gl.glyphOrder=order; f['hmtx'][n]=(tw,q.xMin)
    f['maxp'].numGlyphs=len(order)
    addtnum(f,dg)
    # overlap removal so that outlines and shadows render cleanly
    from fontTools.ttLib.removeOverlaps import removeOverlaps
    try: removeOverlaps(f)
    except Exception as e: print('overlaps kept:',e)
    U=list(range(0x20,0x7f))+list(range(0xa0,0x100))+[0x131,0x152,0x153,0x160,0x161,0x178,0x17d,0x17e,0x2bc,0x2013,0x2014,0x2018,0x2019,0x201a,0x201c,0x201d,0x201e,0x2022,0x2026,0x2039,0x203a,0x2190,0x2191,0x2192,0x2193,0x2212,0x2122,0x20ac]
    o=subset.Options(); o.layout_features=['kern','liga','calt','ccmp','mark','mkmk','tnum','frac','locl','rvrn']; o.name_IDs=['*']; o.notdef_outline=True; o.hinting=False; o.glyph_names=False
    s=subset.Subsetter(o); s.populate(unicodes=U); s.subset(f)
    for t in ('STAT','fvar','avar','MVAR','DSIG','prep','fpgm','cvt '):
        if t in f: del f[t]
    sty={500:'Medium',600:'SemiBold',700:'Bold'}[wt]; N=f['name']
    cr=str(N.getDebugName(0)); N.names=[]
    for i,v in {0:cr+'. Modified as Gravetide Text, 2026: instanced and flared, g j y redrawn, tabular figures and metrics added.',1:'Gravetide Text'+('' if wt==700 else ' '+sty),2:'Bold' if wt==700 else 'Regular',3:'1.000;GravetideText-'+sty,4:'Gravetide Text '+sty,5:'Version 1.000',6:'GravetideText-'+sty,
        13:'This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org',14:'https://openfontlicense.org',16:'Gravetide Text',17:sty}.items(): N.setName(v,i,3,1,0x409)
    h=f['hhea']; q=f['OS/2']; h.ascent=q.sTypoAscender=1880; h.descent=q.sTypoDescender=-520; h.lineGap=q.sTypoLineGap=0; q.usWinAscent=2060; q.usWinDescent=560
    q.usWeightClass=wt; q.fsSelection=(0x20 if wt==700 else 0x40)|0x80; f['head'].macStyle=1 if wt==700 else 0; q.achVendID='GRVT'; q.fsType=0
    f['gasp']=newTable('gasp'); f['gasp'].version=1; f['gasp'].gaspRange={0xffff:0xf}
    f.save(BLD+'/text-%d.ttf'%wt); f.flavor='woff2'; f.save(OUT+'/text-%d.woff2'%wt); print(wt,len(f.getGlyphOrder()),'glyphs, tnum',tw)
def addtnum(f,dg):
    """append a tnum feature to the existing GSUB"""
    from fontTools.ttLib.tables import otTables as ot
    from fontTools.otlLib.builder import buildLookup,buildSingleSubstSubtable
    g=f['GSUB'].table; lk=buildLookup([buildSingleSubstSubtable({d:d+'.tnum' for d in dg})]); g.LookupList.Lookup.append(lk); g.LookupList.LookupCount=len(g.LookupList.Lookup)
    fr=ot.FeatureRecord(); fr.FeatureTag='tnum'; fr.Feature=ot.Feature(); fr.Feature.FeatureParams=None; fr.Feature.LookupListIndex=[len(g.LookupList.Lookup)-1]; fr.Feature.LookupCount=1
    g.FeatureList.FeatureRecord.append(fr); i=len(g.FeatureList.FeatureRecord)-1; g.FeatureList.FeatureCount=i+1
    for sr in g.ScriptList.ScriptRecord:
        for ls in [sr.Script.DefaultLangSys]+[l.LangSys for l in sr.Script.LangSysRecord]:
            if ls: ls.FeatureIndex.append(i); ls.FeatureCount=len(ls.FeatureIndex)
if __name__=='__main__':
    for w in (500,600,700): build(w)
    lic=open(HERE+'/ofl/COMMISSIONER-LICENSE.txt').read()
    open(OUT+'/OFL.txt','w').write('Gravetide Text is a modified version of Commissioner.\n\n'+lic)
