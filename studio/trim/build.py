"""python3 studio/trim/build.py OUT [all]   Makes the page in OUT from the repository. With `all`, every picture and sound is copied (used once, to see what the maps ask for); otherwise only those in files.txt"""
import os,re,sys,shutil,subprocess
D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(D));O=sys.argv[1];ALL=len(sys.argv)>2
shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
s=open(R+'/index.html').read()
css=re.findall(r'<link rel="stylesheet" href="([\w.]+)\?v=\d+">',s);js=re.findall(r'<script src="([\w.]+)\?v=\d+"></script>',s);js=[f for f in js if f!='account_config.js'] # without it the game has no accounts at all
head='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Gravetide: today, trimmed</title>
<meta name="claude:search" content="A playable test page for Gravetide, a card game of fights on a drowned shore. It plays one map of today's game with a ready made character, as the Tallyman or the Wrecklight, at tier 4, 9 or 13. The same map can be played under today's rules or under trimmed rules: steps cost breath, two copies of a card at most, and a hand of four. It shows turns, life lost and what beat you, so the two can be compared.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><meta name="theme-color" content="#05090b">
'''
st=s.index('<style>');body=s[st:]
body=re.sub(r'\?v=\d+','',body);body=body.replace('<script src="account_config.js"></script>','')
# one sheet and two scripts instead of forty files: joined as they are, in the game's own order, never shortened
k=js.index('art.js');body=re.sub(r'<link rel="stylesheet" href="[\w.]+">','',body);body=re.sub(r'(<script src="[\w.]+"></script>\s*)+','',body)
join=lambda L,c:''.join(c%f+open(R+'/'+f).read().rstrip()+'\n' for f in L)
open(O+'/style.css','w').write(join(css,'/* ===== %s ===== */\n')+open(D+'/trim.css').read());open(O+'/rules.js','w').write("'use strict';\n"+join(js[:k],'// ===== %s =====\n'));open(O+'/screens.js','w').write("'use strict';\n"+join(js[k:],'// ===== %s =====\n'))
i=body.index('</head>');body=body[:i]+'<link rel="stylesheet" href="style.css"><script src="guard.js"></script>'+body[i:]
j=body.rindex('</body>');body=body[:j]+''.join(f'<script src="{f}"></script>' for f in ['rules.js','screens.js','trim.js'])+body[j:]
open(O+'/index.html','w').write(head+body)
shutil.copy(D+'/guard.js',O);heroes=subprocess.check_output(['node',D+'/heroes.js'],cwd=R,text=True);files='// every file is here\n'
if ALL: shutil.copytree(R+'/assets',O+'/assets')
else:
    L=[l.strip() for l in open(D+'/files.txt') if l.strip()]
    for f in L: os.makedirs(os.path.dirname(O+'/'+f),exist_ok=True);shutil.copy(R+'/'+f,O+'/'+f)
    names=sorted(f[7:-5] for f in L if f.endswith('.webp'))
    files=("// the pictures that came along: the page never asks for another. Made by studio/trim/build.py\nconst TRIM_FILES = new Set('"+' '.join(names)+"'.split(' '));\n{ const g = ART.get.bind(ART), w = ART.want.bind(ART), has = p => TRIM_FILES.has(p); ART.get = p => has(p) ? g(p) : null; ART.want = p => has(p) ? w(p) : Promise.resolve(null); }\n")
open(O+'/rules.js','a').write(files) # before the screens load, since some of them ask for pictures straight away
open(O+'/trim.js','w').write("'use strict';\n"+heroes+''.join(f'// ===== studio/trim/{f} =====\n'+open(D+'/'+f).read() for f in ['maps.js','trim.js','page.js']))
A=sorted(os.path.relpath(os.path.join(p,f),O) for p,_,F in os.walk(O) for f in F);n=sum(os.path.getsize(O+'/'+f) for f in A)
if not ALL: open(os.path.dirname(os.path.abspath(O))+'/trim_files.txt','w').write('\n'.join(A)+'\n')
print(len(A),'files,',round(n/1e6,1),'MB')
