"""Pictures of the encyclopaedia: python3 studio/wiki/shot.py outdir 690x735,390x844 home card/sweep 'tree|js to run' ...   Prints script errors, missing files, small print, small targets and anything that scrolls sideways. FULL=1 for whole pages. Port 8160."""
import sys,os,subprocess,time
from playwright.sync_api import sync_playwright
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); out,sizes,steps=sys.argv[1],sys.argv[2].split(','),sys.argv[3:]; os.makedirs(out,exist_ok=True)
LOOK="""()=>{const o=[],V=document;if(V.documentElement.scrollWidth>innerWidth)o.push('sideways '+V.documentElement.scrollWidth);const w=V.createTreeWalker(V.body,4);for(let n;n=w.nextNode();){if(!n.data.trim())continue;const e=n.parentElement,f=parseFloat(getComputedStyle(e).fontSize);if(f<12&&e.offsetWidth)o.push('print '+f+' '+n.data.slice(0,20))}for(const e of V.querySelectorAll('a,button,input,summary')){if(e.closest('p,dd,td,th,li,figcaption,.sea,h2,.item,.row')||!e.offsetWidth||e.tabIndex<0||e.id==='skip')continue;const r=e.getBoundingClientRect();if(r.height<40||r.width<40)o.push('target '+Math.round(r.width)+'x'+Math.round(r.height)+' '+(e.textContent||e.id).slice(0,20))}for(const i of V.images)if(i.complete&&!i.naturalWidth)o.push('picture '+i.src);return [...new Set(o)].slice(0,8)}"""
sv=subprocess.Popen(['python3','-m','http.server','8160','-d',G],stdout=-3,stderr=-3); time.sleep(.8)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for s in sizes:
      w,h=map(int,s.split('x')); g=b.new_context(viewport={'width':w,'height':h},has_touch=w<1000).new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:300])); g.on('response',lambda r:r.status>399 and print(r.status,r.url)); g.goto('http://localhost:8160/wiki/')
      for i,st in enumerate(steps):
        a,_,js=st.partition('|'); g.evaluate("a=>{location.hash=a}",a); g.wait_for_timeout(500)
        if js: r=g.evaluate(js); g.wait_for_timeout(400); r is not None and print(a,'->',r)
        for q in g.evaluate(LOOK): print(s,a,q)
        g.screenshot(path=f"{out}/{a.replace('/','-') or 'home'}_{w}.png",full_page='FULL' in os.environ)
finally: sv.kill()
