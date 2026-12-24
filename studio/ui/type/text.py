"""Gravetide Text: Commissioner (OFL) with its flare turned up, cut to two weights and to the characters we use. Renamed, as the licence asks of a changed font."""
import os; from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont as inst; from fontTools import subset
D=os.path.dirname(os.path.abspath(__file__))+'/'; O=D+'../../../assets/ui/'
for w in (500,700):
    f=TTFont(D+'commissioner-latin-full-normal.woff2')
    if w==500: print({a.axisTag:(a.minValue,a.defaultValue,a.maxValue) for a in f['fvar'].axes})
    f=inst(f,{'wght':w,'FLAR':70,'VOLM':0,'slnt':0}); f.flavor='woff2'
    for n in f['name'].names:
        if n.nameID in (1,16): n.string='Gravetide Text'
        if n.nameID in (4,): n.string=f'Gravetide Text {w}'
        if n.nameID==6: n.string=f'GravetideText-{w}'
    f.save(O+f'gt-text-{w}.woff2'); print(w,os.path.getsize(O+f'gt-text-{w}.woff2'),sorted({r.FeatureTag for r in f['GSUB'].table.FeatureList.FeatureRecord}))
