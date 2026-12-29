"""The town in a browser, with a bot in place of the fight screen. Used by town_shots.py and tests/town.py. While b.js is still the old one, stub_b.js stands in for Gear, Skills and the tree.
from town import Town ; with Town(690, 735) as t: t.new('reaver') ; t.map() ; t.shot('name')"""
import os,re,threading,http.server,functools
from playwright.sync_api import sync_playwright
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))+'/'; W=G+'studio/ui/work/'; OUT='/tmp/glue/'; os.makedirs(OUT,exist_ok=True); PORT=8120
rd=lambda p: open(p,encoding='utf8').read()
# STUB=1 python3 ...: the stand-in even when b.js is the new one
NEWB=lambda: not os.environ.get('STUB') and 'BASES' not in rd(W+'b.js') and 'uTchange' in rd(W+'b.js')
NEWT=lambda: NEWB() and 'GEAR.TREE' in rd(G+'tree.js')
def ui():
    b=rd(W+'b.js') if NEWB() else rd(G+'studio/ten/tools/stub_b.js'); return ''.join([rd(W+'a.js'),b,*(rd(W+f) for f in ('c.js','sig.js','d.js','prize.js','folk.js','hunt.js','wide.js','ladder.js','deep.js','blend.js','tale.js','word.js')),*([] if NEWT() or not NEWB() else ['\nvar vTree;\n'+[l for l in rd(G+'studio/ten/tools/stub_b.js').split('\n') if l.startswith('vTree =')][0]])])
def index():
    h=rd(G+'index.html'); L=''.join(re.findall(r'<script src=[^>]*></script>',h)); C=''.join(re.findall(r'<link rel="stylesheet"[^>]*>',h))
    if not NEWT(): L=re.sub(r'<script src="tree\.js[^>]*></script>','',L)
    L+='<script src="/bots.js"></script>'; t=rd(W+'index.tpl.html').replace('/*CSS*/',rd(W+'kit.css')+rd(W+'ui.css')).replace('<!--SCRIPTS-->',L); t=re.sub(r'<link rel="stylesheet"[^>]*>','',t); return t.replace('</head>',C+'</head>')
BOTS=lambda: "(() => { const module = {}, process = { env: {} }, require = () => ({}); "+rd(G+'studio/ten/tools/bot.js')+"\n; globalThis.BOTS = module.exports; })();"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        p=self.path.split('?')[0]; f={'/':index,'/index.html':index,'/ui.js':ui,'/bots.js':BOTS}.get(p)
        if not f: return super().do_GET()
        b=f().encode(); self.send_response(200); self.send_header('Content-Type','text/html; charset=utf-8' if p[-3:]!='.js' else 'text/javascript; charset=utf-8'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
# in place of the fight screen: a bot plays the Run to its end and the same finish() is called
BOT="""(o) => { globalThis.BOTO = o; fight = (M, snap) => { C = new Run(h, M, snap); $('town').hidden = true; $('fight').hidden = false; if (BOTO.hold) return; BOTS.seed(BOTO.seed || h.st.maps + 5); let g = 0; while (!C.over && g++ < 260) { const S = C.S; if (S.quiet) { if (!BOTS.walkOn(S)) break; C.touch(); } else BOTS.BOT.think(S, { tries: BOTO.tries || 8 }); S.ev.length = 0; } if (BOTO.won && C.over !== 'won') C.S.over = 'won'; if (BOTO.lose || !C.over) C.S.over = 'lost'; finish(C); }; }"""
class Town:
    def __init__(s,w=690,h=735,bot=True,touch=True,errs=None): s.w,s.h,s.bot,s.touch=w,h,bot,touch; s.errs=[] if errs is None else errs
    def __enter__(s):
        s.srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=G)); s.srv.daemon_threads=True; threading.Thread(target=s.srv.serve_forever,daemon=True).start()
        s.pw=sync_playwright().start(); s.b=s.pw.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); s.c=s.b.new_context(viewport={'width':s.w,'height':s.h},has_touch=s.touch); s.c.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort()); s.open(); return s
    def open(s,store=None):
        s.g=g=s.c.new_page(); g.on('pageerror',lambda e: s.errs.append('page: '+str(e)[:300]+' '+str(getattr(e,'stack',''))[:500])); g.on('console',lambda m: m.type=='error' and 'ERR_FAILED' not in m.text and 'gstatic' not in m.text and s.errs.append('console: '+m.text[:300]))
        if store: g.add_init_script("if (!sessionStorage.x) { sessionStorage.x = 1; const S = "+store+"; for (const k in S) localStorage.setItem(k, S[k]); }")
        g.goto(f'http://127.0.0.1:{PORT}/'); g.wait_for_function("()=>typeof FRONT!=='undefined'&&$('load').hidden",timeout=60000); s.bot and g.evaluate(BOT,{'tries':8}); g.wait_for_timeout(300)
    def __exit__(s,*a): s.b.close(); s.pw.stop(); s.srv.shutdown(); s.srv.server_close()
    def js(s,c,*a): return s.g.evaluate(c,*a)
    def tap(s,q,wait=350): s.g.locator(q).first.click(timeout=6000); s.g.wait_for_timeout(wait)
    def shot(s,n): s.g.wait_for_timeout(450); p=f'{OUT}{n}_{s.w}.png'; s.g.screenshot(path=p); return p
    # a character without the front screens. more: javascript that changes h
    def new(s,cls='reaver',more=''): s.js("([k,m])=>{const x=newHero(k);Object.assign(x,{hid:uHid(),name:'Abel Nott',born:Date.now(),at:Date.now(),jr:[]});DB.heroes.push(x);DB.cur=DB.heroes.length-1;h=x;new Function('h',m)(x);changed();save();uPlay(DB.cur);}",[cls,more]); s.g.wait_for_timeout(500)
    def map(s,wait=2600): s.js("()=>acts.hbhaul()"); s.g.wait_for_function("()=>!$('ov').hidden&&/uhaul|grw/.test($('sheet').className)",timeout=30000); s.g.wait_for_timeout(wait)
