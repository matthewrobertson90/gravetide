"""Build Gravetide Bronze. python3 build.py  ->  ../out/bronze-400.woff2, bronze-700.woff2"""
import sys,math,unicodedata,numpy as np
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from glyphs import G
from shape import union
from pen import *
import kernfix
NAMES={'space':32,'exclam':33,'quotedbl':34,'numbersign':35,'dollar':36,'percent':37,'ampersand':38,'quotesingle':39,'parenleft':40,'parenright':41,'asterisk':42,'plus':43,'comma':44,'hyphen':45,'period':46,'slash':47,
'colon':58,'semicolon':59,'less':60,'equal':61,'greater':62,'question':63,'at':64,'bracketleft':91,'backslash':92,'bracketright':93,'underscore':95,'bar':124,
'exclamdown':0xa1,'guillemotleft':0xab,'degree':0xb0,'periodcentered':0xb7,'guillemotright':0xbb,'questiondown':0xbf,'multiply':0xd7,'divide':0xf7,'AE':0xc6,'ae':0xe6,'Oslash':0xd8,'oslash':0xf8,'Eth':0xd0,'eth':0xf0,'Thorn':0xde,'thorn':0xfe,'germandbls':0xdf,
'OE':0x152,'oe':0x153,'dotlessi':0x131,'endash':0x2013,'emdash':0x2014,'quoteleft':0x2018,'quoteright':0x2019,'quotesinglbase':0x201a,'quotedblleft':0x201c,'quotedblright':0x201d,'quotedblbase':0x201e,'bullet':0x2022,'ellipsis':0x2026,'guilsinglleft':0x2039,'guilsinglright':0x203a,'minus':0x2212}
DIG=['zero','one','two','three','four','five','six','seven','eight','nine']
for i,d in enumerate(DIG): NAMES[d]=48+i
for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz': NAMES[c]=ord(c)
LIG={'fi':('f','i'),'fl':('f','l'),'f_f':('f','f'),'T_h':('T','h')}
MARK={'\u0300':'grave','\u0301':'acute','\u0302':'circumflex','\u0303':'tilde','\u0308':'dieresis','\u030a':'ring','\u0327':'cedilla','\u030c':'caron','\u0304':'macron'}
COMP={}
for u in list(range(0xc0,0x180)):
    d=unicodedata.normalize('NFD',chr(u))
    if len(d)==2 and d[1] in MARK and d[0].isalpha() and (u<0x100 or chr(u) in 'ĀāĒēĪīŌōŪūŠšŽžČčĚěŘřŇňŸ'): COMP[u]=(d[0],MARK[d[1]])
UPM=1000
def flat(c,n=14):
    P=[c[0]]
    for s in c[1:]+[('l',c[0])]:
        p0=P[-1]
        if s[0]=='l':
            m=max(1,int(dist(p0,s[1])/8)); P+=[(p0[0]+(s[1][0]-p0[0])*i/m,p0[1]+(s[1][1]-p0[1])*i/m) for i in range(1,m+1)]
        else:
            for i in range(1,n*2+1):
                t=i/(n*2);u=1-t; P.append(tuple(u**3*p0[j]+3*u*u*t*s[1][j]+3*u*t*t*s[2][j]+t**3*s[3][j] for j in (0,1)))
    return P
ST=8; Y0=-240; NY=150
BIG=2000
def profile(cs):
    L=np.full(NY,BIG,float); R=np.full(NY,-BIG,float)
    for c in cs:
        for x,y in flat(c):
            i=int((y-Y0)/ST)
            if 0<=i<NY: L[i]=min(L[i],x); R[i]=max(R[i],x)
    return L,R
UPPER=set('ABCDEFGHIJKLMNOPQRSTUVWXYZ')|{'AE','OE','Oslash','Eth','Thorn','T_h'}
def zone(n):
    if n in UPPER or n in DIG or n in('ampersand','question','exclam','percent','dollar','numbersign','germandbls','slash','backslash'): return 0,700
    if n in('quoteleft','quoteright','quotedblleft','quotedblright','quotesingle','quotedbl','degree','asterisk'): return 470,750
    if n in('period','comma','ellipsis','quotesinglbase','quotedblbase'): return 0,130
    if n in('plus','minus','equal','multiply','divide','less','greater'): return 145,545
    if n in('parenleft','parenright','bracketleft','bracketright','bar'): return -100,700
    return 0,505
def rows(a,b): return slice(int((a+4-Y0)/ST),int((b-4-Y0)/ST)+1)
def spacing(n,cs,w):
    L_=lambda a,b:a+(b-a)*w
    a,b=zone(n); L,R=profile(cs); z=rows(a,b); l,r=L[z],R[z]
    ok=l<BIG
    if not ok.any(): return 60,60
    xl,xr=l[ok].min(),r[ok].max(); fig=n in DIG
    up=b-a>560
    tgt=(L_(104,95) if up else L_(82,74)); dep=(105 if up else 88)
    if fig: tgt=L_(80,72)
    l=np.where(ok,l,BIG);r=np.where(ok,r,-BIG)
    ls=tgt-np.minimum(l-xl,dep).mean(); rs=tgt-np.minimum(xr-r,dep).mean()
    if n in('period','comma','ellipsis','quotesinglbase','quotedblbase','colon','semicolon','quoteleft','quoteright','quotedblleft','quotedblright','quotesingle','quotedbl'): ls=max(ls,L_(50,46)); rs=max(rs,L_(50,46))
    if n in('plus','minus','equal','multiply','divide','less','greater'): ls=rs=L_(54,50)
    adj=kernfix.SB.get(n,(0,0)); ls+=adj[0]; rs+=adj[1]
    floor=L_(12,10); ls=max(ls,floor-0); rs=max(rs,floor)
    return ls-xl, xr+rs   # shift, advance before shift
def smear(p,sgn):
    """distance profile that also feels shapes just above and below"""
    q=p.copy(); 
    for k in range(1,14):
        d=k*ST*1.0
        for s_ in (-k,k):
            v=np.roll(p,s_)
            if s_>0: v[:s_]=-sgn*BIG*-1 if 0 else (BIG if sgn>0 else -BIG)
            else: v[s_:]=(BIG if sgn>0 else -BIG)
            q=np.minimum(q,v+d) if sgn>0 else np.maximum(q,v-d)
    return q
def draw(gl,cs,comps=()):
    tp=TTGlyphPen(None); cp=Cu2QuPen(tp,.45)
    if cs:
        big=max(cs,key=lambda c:abs(area(c)))
        if area(big)>0: cs=[reverse(c) for c in cs]
        for c in cs:
            r=lambda p:(round(p[0],2),round(p[1],2))
            cp.moveTo(r(c[0]))
            for s in c[1:]:
                if s[0]=='l': cp.lineTo(r(s[1]))
                else: cp.curveTo(*map(r,s[1:]))
            cp.closePath()
    g=tp.glyph(dropImpliedOnCurves=True); return g
def build(w,out,ver='1.000'):
    g=G(w); L_=g.L
    shapes={};adv={}
    for n in [n for n in NAMES if n!='space']+list(LIG):
        cs=union(g.draw(n)); sh,x1=spacing(n,cs,w); cs=[[ (round(c[0][0]+sh,2),c[0][1]) ]+[(s[0],)+tuple((p[0]+sh,p[1]) for p in s[1:]) for s in c[1:]] for c in cs]
        shapes[n]=cs; adv[n]=round(x1+sh)
    adv['space']=round(L_(214,206)); shapes['space']=[]
    # tabular figures: one width, optically centred
    tw=round(max(adv[d] for d in DIG if d!='one')*.985)
    for d in DIG:
        k=(tw-adv[d])/2; shapes[d+'.tnum']=move(shapes[d],k); adv[d+'.tnum']=tw
    order=['.notdef']+list(shapes)
    glyphs={}
    for n,cs in shapes.items(): glyphs[n]=draw(n,cs)
    glyphs['.notdef']=draw('',[[(60,0),('l',(60,700)),('l',(440,700)),('l',(440,0))],[(110,50),('l',(390,50)),('l',(390,650)),('l',(110,650))]]); adv['.notdef']=500
    # marks
    cmap={v:k for k,v in NAMES.items()}; cmap[0xa0]='space'; cmap[0xad]='hyphen'; cmap[0x2bc]='quoteright'
    cap_up=g.H-g.X+L_(0,4)
    for m in sorted(set(MARK.values())):
        cs=union(getattr(g,'m_'+m)()); glyphs[m+'comb']=draw('',cs); adv[m+'comb']=0; order.append(m+'comb')
    bases={}
    def cx(n):
        z=profile(shapes[n]); b=n; y=rows(380,500) if n not in UPPER else rows(560,690)
        if n in 'AaTtIiLJ' : pass
        l,r=z[0][y],z[1][y]; ok=l<BIG; full=(min(p[0] for c in shapes[n] for p in flat(c))+max(p[0] for c in shapes[n] for p in flat(c)))/2
        top=(l[ok].min()+r[ok].max())/2
        return {'A':top+6,'a':top}.get(n,.5*full+.5*top)
    comps={}
    for u,(b,m) in COMP.items():
        bb={'i':'dotlessi','j':'dotlessj'}.get(b,b); n='uni%04X'%u
        x=cx(bb); up=cap_up if b in UPPER else 0
        if m=='cedilla': x=x+L_(4,4); up=0
        tp=TTGlyphPen(dict.fromkeys(order)); tp.addComponent(bb,(1,0,0,1,0,0)); tp.addComponent(m+'comb',(1,0,0,1,round(x),round(up))); glyphs[n]=tp.glyph()
        a=adv[bb]
        adv[n]=a; order.append(n); cmap[u]=n; bases.setdefault(b,[]).append(n)
    for k,m in ((0x60,'grave'),(0xb4,'acute'),(0xa8,'dieresis'),(0xb8,'cedilla')):
        n=m+'.sp'; tp=TTGlyphPen(dict.fromkeys(order)); tp.addComponent(m+'comb',(1,0,0,1,170,0)); glyphs[n]=tp.glyph(); adv[n]=340; order.append(n); cmap[k]=n
    fb=FontBuilder(UPM,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
    gt=fb.font['glyf']
    met={}
    for n in order:
        gg=gt[n]; gg.recalcBounds(gt); met[n]=(int(adv[n]),getattr(gg,'xMin',0) or 0)
    fb.setupHorizontalMetrics(met); fb.setupHorizontalHeader(ascent=940,descent=-260,lineGap=0)
    sty='Regular' if w==0 else 'Bold'; wc=400 if w==0 else 700
    fb.setupNameTable(dict(copyright='Copyright 2026 Matt Robertson',familyName='Gravetide Bronze',styleName=sty,uniqueFontIdentifier=ver+';GravetideBronze-'+sty,fullName='Gravetide Bronze'+('' if w==0 else ' Bold'),version='Version '+ver,psName='GravetideBronze-'+sty,description='Display face for the game Gravetide: letters cut in drowned bronze.'),mac=False)
    fb.setupOS2(version=4,sTypoAscender=940,sTypoDescender=-260,sTypoLineGap=0,usWinAscent=990,usWinDescent=290,sxHeight=505,sCapHeight=700,usWeightClass=wc,usWidthClass=5,fsSelection=(0x40 if w==0 else 0x20)|0x80,achVendID='GRVT',fsType=0,ulUnicodeRange1=3,ulCodePageRange1=1)
    fb.setupPost(underlinePosition=-120,underlineThickness=60,keepGlyphNames=False)
    fb.font['head'].macStyle=0 if w==0 else 1
    from fontTools.ttLib import newTable
    ga=newTable('gasp'); ga.version=1; ga.gaspRange={0xffff:0xf}; fb.font['gasp']=ga
    K=kern(shapes,adv,w); fea='languagesystem DFLT dflt; languagesystem latn dflt;\nfeature liga {\n sub f f by f_f; sub f i by fi; sub f l by fl; sub T h by T_h;\n} liga;\nfeature tnum {\n'+''.join(' sub %s by %s.tnum;\n'%(d,d) for d in DIG)+'} tnum;\n'
    right={'f_f':'f'}; members={n:[n]+bases.get(n,[]) for n in shapes}
    lft=sorted({a for a,b in K}); rgt=sorted({b for a,b in K})
    fea+=''.join('@L_%s=[%s];\n'%(a.replace('.','_'),' '.join(members[a])) for a in lft)+''.join('@R_%s=[%s];\n'%(a.replace('.','_'),' '.join(members[a])) for a in rgt)
    fea+='feature kern {\n'+''.join(' pos @L_%s @R_%s %d;\n'%(a.replace('.','_'),b.replace('.','_'),v) for (a,b),v in sorted(K.items()))+'} kern;\n'
    addOpenTypeFeaturesFromString(fb.font,fea)
    fb.font.flavor='woff2'; fb.font.save(out)
    f=fb.font; f.flavor=None; f.save(out.replace('/out/','/build/').replace('.woff2','.ttf'))
    print(out,len(order),'glyphs',len(K),'class pairs',sum(len(members[a])*len(members[b]) for a,b in K),'pairs; tnum',tw)
    return K
def kern(shapes,adv,w):
    L_=lambda a,b:a+(b-a)*w
    U=list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'); lo=list('abcdefghijklmnopqrstuvwxyz'); P=['period','comma','quoteright','quoteleft','quotedblright','quotedblleft','quotesingle','quotedbl','hyphen','endash','colon','semicolon','exclam','question','parenleft','parenright','slash','ampersand','ellipsis']
    left=U+lo+P+DIG+['f_f','fi','fl','T_h','percent']; right=U+lo+P+DIG+['percent','degree']
    prof={n:profile(shapes[n]) for n in set(left+right)}
    R={n:smear(np.where(prof[n][1]>-BIG,adv[n]-prof[n][1],BIG),1) for n in left}
    Lp={n:smear(prof[n][0],1) for n in right}
    lam=62.
    def E(a,b,k):
        g=np.maximum(R[a]+Lp[b]+k,-20); g=g[rows(-208,752)]
        capb=(zone(a)[1]>=690) and (zone(b)[1]>=690)
        return np.exp(-g/lam).sum()*ST
    e=lambda a,b:E(a,b,0)
    lcT=np.mean([e('n','n'),e('o','o'),e('n','o'),e('o','n'),e('h','n')]); ucT=np.mean([e('H','H'),e('O','O'),e('H','O'),e('O','H')]); mixT=np.mean([e('H','n'),e('H','o'),e('O','o'),e('B','a')])
    fgT=np.mean([e('zero','zero'),e('eight','three')])
    K={}
    for a in left:
        for b in right:
            ua=a in UPPER; ub=b in UPPER; pa=a in P; pb=b in P
            if a in DIG and b in DIG: T=fgT;d=.3
            elif ua and ub: T=ucT;d=.7
            elif ua or ub: T=mixT;d=.8
            else: T=lcT;d=.7
            if pa or pb: d=.85; T=T*.62 if (b in('period','comma','ellipsis','quoteright','quoteleft','quotedblright','quotedblleft','quotesingle','quotedbl') or a in('period','comma','quoteright','quoteleft','quotedblright','quotedblleft','quotesingle','quotedbl','ellipsis')) else T*.8
            if b in('exclam','question','colon','semicolon','parenright') or a=='parenleft': 
                continue
            if e(a,b)>T: 
                lo_,hi=0,90
            else: lo_,hi=-170,0
            for _ in range(14):
                m=(lo_+hi)/2
                if E(a,b,m)>T: lo_=m
                else: hi=m
            k=(lo_+hi)/2; k=k*d if k<0 else min(k*.7,45)
            mn=(R[a]+Lp[b])[rows(-208,752)].min()   # never closer than this
            if k<0: k=min(0,max(k,(L_(78,68) if ua and ub else L_(56,50))-mn))
            if not (pa or pb or a in DIG or b in DIG) and not (ua and ub) and mn<L_(50,44): k=max(k,min(L_(50,44)-mn,34))
            if (pa or pb) and k>0: k=0
            Q=('quoteright','quoteleft','quotedblright','quotedblleft','quotesingle','quotedbl')
            if k<0 and b in Q and a not in ('A','L','period','comma'): k=0
            if k<0 and a in Q and b not in ('A','J','period','comma'): k=max(k,-20) if b in 'acdegoqs' and a not in('quotesingle','quotedbl') else 0
            if k<0 and (b in Q or a in Q): k=max(k,-70)
            if k==0 and b in('quoteright','quotedblright') and a in lo and a!='f': k=-12
            if k<0 and (a in('hyphen','endash') or b in('hyphen','endash')): k=max(k*.6,-50)
            if k<0 and ((pa and b in DIG) or (pb and a in DIG)) and '7' not in (a,b) and 'seven' not in (a,b): k=max(k,-8)
            k=round(k/2)*2
            if abs(k)>=10: K[a,b]=int(k)
    for p,v in kernfix.KERN.items():
        if v==0: K.pop(p,None)
        else: K[p]=v
    for p,v in kernfix.ADD.items(): K[p]=K.get(p,0)+v
    return K
if __name__=='__main__':
    import os; o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); os.makedirs(o+'/build',exist_ok=True)
    for w,f in ((0,'400'),(1,'700')):
        if len(sys.argv)<2 or f in sys.argv[1:]: build(w,os.path.abspath(o)+'/out/bronze-%s.woff2'%f)
