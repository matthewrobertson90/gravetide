"""Inline kit.css + ui.css into index.html, join the script parts into ui.js, check, and with --go install. Script tags always come from the LIVE index.html, because other people add theirs there."""
import re,subprocess,sys,os
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'; W=G+'studio/ui/work/'  # whichever copy this file is in
def put(p,s):
    t=p+'.tmp'; open(t,'w').write(s); os.replace(t,p)
js=''.join(open(W+f).read() for f in ('a.js','b.js','c.js','d.js','ladder.js','tale.js')); put(W+'ui.js',js)
r=subprocess.run(['node','--check',W+'ui.js'],capture_output=True,text=True); print(r.stderr[:900] or 'ok',len(js))
L=open(G+'index.html').read(); live=''.join(re.findall(r'<script src=[^>]*></script>',L)); # wide.js, deep.js and ladder_shore.js wait for a later stage, as do open, aims, down and guide in index.html
links=''.join(re.findall(r'<link rel="stylesheet"[^>]*>',L))
h=open(W+'index.tpl.html').read().replace('/*CSS*/',open(W+'kit.css').read()+open(W+'ui.css').read()).replace('<!--SCRIPTS-->',live); h=re.sub(r'<link rel="stylesheet"[^>]*>','',h).replace('</head>',links+'</head>'); put(W+'index.html',h)
print(live.count('<script'),'scripts',links); 
if r.returncode==0 and '--go' in sys.argv: put(G+'ui.js',js); put(G+'index.html',h); print('installed')
