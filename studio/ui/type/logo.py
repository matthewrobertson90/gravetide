"""The wordmark and the mark, as SVG paths from our own letters. Writes assets/ui/logo.svg, assets/ui/mark.svg, icon-192.png, icon-512.png and logo_light.svg for posters."""
import math,os; from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon,box,Point; from shapely.ops import unary_union as U; from shapely import affinity as A
from fontTools.pens.basePen import BasePen
import display as DD
D=os.path.dirname(os.path.abspath(__file__))+'/'; O=D+'../../../'; SALT,SEA,LAMP,INK='#f4ecdc','#78cfc4','#f3c677','#0a1417'
def word(t,track=70):
    c=DD.Cut(1400,262,134,40,1.0); L=DD.letters(c); f=TTFont(D+'gt-display.ttf'); hm=f['hmtx']; K={}
    for lk in f['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            st=getattr(st,'ExtSubTable',st)
            if st.Format==1:
                for g,ps in zip(st.Coverage.glyphs,st.PairSet):
                    for r in ps.PairValueRecord: K.setdefault((g,r.SecondGlyph),(r.Value1.XAdvance if r.Value1 else 0) or 0)
            else:
                for g in st.Coverage.glyphs:
                    a=st.ClassDef1.classDefs.get(g,0)
                    for h in f.getGlyphOrder():
                        b=st.ClassDef2.classDefs.get(h,0); v=st.Class1Record[a].Class2Record[b].Value1; x=getattr(v,'XAdvance',0) or 0
                        if x: K.setdefault((g,h),x)
    x=0; out=[]
    for i,ch in enumerate(t):
        g=DD.tidy(L[ch]); g=A.translate(g,-g.bounds[0]+hm[ch][1]+x); out.append(g); x+=hm[ch][0]+track+(K.get((ch,t[i+1]),0) if i+1<len(t) else 0)
    return out
def wet(g,y,amp=30,wave=150,cuts=((.56,.035),(.80,.07)),slip=26): # what is under the line: bent by the water, slid to one side, and broken twice near the foot
    b=g.bounds[1]; d=y-b; low=g.intersection(box(-9999,b-9,99999,y-10)).segmentize(7); bands=[]; t=y-10
    for f,q in cuts: e=y-d*f; bands.append((e,t)); t=e-d*q
    bands.append((b-9,t)); out=[]
    def bend(x,yy,z=None): u=(y-yy)/d; import numpy as np; u=np.asarray(u); return np.asarray(x)+slip*np.minimum(u*5,1)+amp*(.45+.8*u)*np.sin((y-np.asarray(yy))/wave*6.283),yy
    from shapely.ops import transform
    for lo,hi in bands:
        q=low.intersection(box(-9999,lo,99999,hi))
        if not q.is_empty: out.append(transform(bend,q))
    return out
def path(g,fy,k=.1):
    d=''
    for q in getattr(g,'geoms',[g]):
        if q.geom_type!='Polygon': continue
        for r in [q.exterior,*q.interiors]:
            P=list(r.simplify(.8).coords)[:-1]; d+='M'+'L'.join(f'{x*k:.1f} {(fy-y)*k:.1f}' for x,y in P)+'Z'
    return d
def logo():
    L=word('GRAVETIDE'); W=U(L); H=1400; y=H*DD.WL-DD.Cut(1400,262,134,40,1).T*.5-6; x0,_,x1,_=W.bounds; up=W.intersection(box(x0-9,y,x1+9,H+99)); dn=wet(W,y); m=560; k=.1
    line=f'<path d="M{(x0-m)*k:.0f} {(H+60-y)*k+.6:.1f}H{(x1+m)*k:.0f}" stroke="url(#l)" stroke-width="1.5"/>'
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{(x0-m)*k:.0f} 0 {(x1-x0+2*m)*k:.0f} {(H+110)*k:.0f}"><defs><linearGradient id="l" gradientUnits="userSpaceOnUse" x1="{(x0-m)*k:.0f}" x2="{(x1+m)*k:.0f}" y1="0" y2="0"><stop stop-color="{SEA}" stop-opacity="0"/><stop offset=".12" stop-color="{SEA}"/><stop offset=".88" stop-color="{SEA}"/><stop offset="1" stop-color="{SEA}" stop-opacity="0"/></linearGradient><linearGradient id="w" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{(H+60-y)*k:.0f}" y2="{(H+60)*k:.0f}"><stop stop-color="#a9ded6"/><stop offset="1" stop-color="#4f9c97"/></linearGradient></defs><path fill="{SALT}" d="{path(up,H+60)}"/><path fill="url(#w)" d="{path(U(dn),H+60)}"/>{line}</svg>'
    open(O+'assets/ui/logo.svg','w').write(s); print('logo',len(s))
def arch(cx,w,y0,h): r=w/2; return U([box(cx-r,y0,cx+r,y0+h-r),Point(cx,y0+h-r).buffer(r,64)])
def mark():
    # 1000 square; the stone stands in the water, its door is open and somebody has left a light on
    a=arch(500,430,120,740); door=arch(500,186,-10,540); st=a.difference(door); y=372; up=st.intersection(box(0,y,1000,1000)); dn=wet(st,y,amp=17,wave=112,slip=12,cuts=((.50,.06),(.80,.10))); lamp=Point(500,470).buffer(38,32); ref=[box(500-w,yy,500+w,yy+h) for w,yy,h in ((30,318,20),(19,276,13),(10,244,9))]
    body=f'<path fill="{SALT}" d="{path(up,1000,1)}"/><path fill="{SEA}" d="{path(U(dn),1000,1)}"/><path fill="{LAMP}" d="{path(lamp,1000,1)}{path(U(ref),1000,1)}"/><path d="M150 {1000-y+4}H850" stroke="{SEA}" stroke-width="9" stroke-linecap="round"/>'
    open(O+'assets/ui/mark.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="130 100 740 800">{body}</svg>')
    open(D+'icon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><defs><radialGradient id="g" cx=".5" cy=".5" r=".6"><stop stop-color="#1c3238"/><stop offset="1" stop-color="{INK}"/></radialGradient></defs><rect width="1000" height="1000" fill="url(#g)"/><g transform="translate(0,-8)">{body}</g></svg>')
if __name__=='__main__':
    logo(); mark()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox'])
        for n in (192,512):
            g=b.new_page(viewport=dict(width=n,height=n)); g.set_content(f'<style>*{{margin:0}}svg{{width:{n}px;height:{n}px;display:block}}</style>'+open(D+'icon.svg').read()); g.screenshot(path=f'/tmp/icon-flat-{n}.png') # the real icons are rendered: studio/art/logo
        g=b.new_page(viewport=dict(width=1300,height=760)); g.set_content(f'<body style="margin:0;background:{INK};padding:30px"><div style="width:1000px">'+open(O+'assets/ui/logo.svg').read()+'</div><div style="width:340px;margin:20px 0">'+open(O+'assets/ui/logo.svg').read()+'</div><div style="display:flex;gap:20px;align-items:end">'+''.join(f'<div style="width:{w}px">'+open(D+'icon.svg').read()+'</div>' for w in (300,96,48,28))+'</div>'); g.screenshot(path='/tmp/logo.png'); b.close()
