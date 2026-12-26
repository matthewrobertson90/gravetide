"""Does every town screen fit? Opens each at five sizes and prints one line a fault, then a count.
python3 studio/ui/fit.py [--save mid] [--size 690x735] [--only gear] [--shots DIR] [--strict]     PORT picks the port.
Faults: a button under 40px, text under 12.5px, words or buttons cut off by their own box or the window, two buttons on top of each other, a badge on a word.
Words you can look up inside a sentence (.kw) are not counted as small: layout.css widens where they can be tapped."""
import asyncio,json,os,sys,subprocess
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); PORT=int(os.environ.get('PORT',8790))
arg=lambda k,d=None:sys.argv[sys.argv.index(k)+1] if k in sys.argv else d
SIZES=[(arg('--size'))] if arg('--size') else ['390x844','690x735','829x590','820x1180','1280x720']
HB="shut();acts.tab('atlas');acts.hbgo('%s')"; UP="(h.bag.find(i=>isUp(i)&&i.r>2)||h.bag.find(isUp)||h.bag[0])"
SCREENS=[('set out',HB%'slip'),('open shore',HB%'slip'+";h.st.maps=Math.max(h.st.maps,30);acts.hbway(1)"),('the ladder',"acts.ladder()"),('ladder rung',"acts.lrung('marsh.F')"),('ladder top',"document.querySelector('.lls').scrollTop=0"),('sea goes back',"shut();uRise(OPEN.rise(h,5),5);uRiseSkip()"),('missions',"acts.riseno();acts.mspick()"),('mission taken',"OPEN.take(h,'weir');shut();acts.hbway(1)"),('chart again',"acts.hbway(0)"),('prepare',HB%'slip'+";HB.S.prep||acts.hbprep()"),('charts',HB%'slip'+";HB.S.prep&&acts.hbprep();acts.hbcase()"),('charts select',"acts.hbbulk()"),('chart detail',"acts.hbclose();acts.hbchart()"),
 ('rewards',"shut();acts.hbodds()"),('setups',"shut();acts.hbcourses()"),('lure',"acts.hbclose();acts.hblure(0)"),('sea chart',"acts.hbclose();acts.hbgo('sea')"),('a place',"document.querySelector('.loc.done,.loc.open').click()"),('soundings',"acts.hbgo('sea');document.querySelector('.low [data-v=sound]')?.click()"),
 ('letters',HB%'post'),('letters all',"acts.hblf('all')"),('a letter',"document.querySelector('.set').click()"),
 *[('market '+k,f"document.querySelector('.hbx')?.remove();acts.hbgo('market');document.querySelector('[data-a=hbmk][data-v={k}]')?.click()") for k in ('stall','sell','swap','bait')],
 *[(f'collection {i+1}',f"acts.hbgo('ledger');document.querySelectorAll('[data-a=hblg]')[{i}]?.click()") for i in range(6)],
 ('gear',"h.ui={...h.ui,gr:0,it:0};acts.tab('gear')"),('gear more',"h.ui.gr=1;town()"),('item',f"h.ui.gr=0;town();showItem({UP})"),('item foot',"uScr().scrollTop=9e3"),('item details',f"h.ui.it=1;showItem({UP})"),('item worn',"h.ui.it=0;acts.worn('weapon')"),('bench',"acts.bench()"),
 ('embers',"shut();acts.benchs()"),('sell extras',"shut();acts.salv()"),('skills',"shut();acts.tab('skills')"),('tree',"acts.tab('tree')"),
 *[('character '+k,f"acts.tab('hero');document.querySelector('[data-a=hetab][data-v={k}]').click()") for k in ('over','prog','nums','trade')],
 ('menu',"acts.menu()"),('settings',"acts.settings()"),('how to play',"acts.help()"),('characters',"shut();acts.salvors()"),
 ('loot',"FRONT.play(DB.cur??0);acts.tab('atlas');DB.seen=1;fight(mapInfo(h,'m4',0,[]));C.offer=null;C.over='won';C.ev=[];F.q=[];for(let i=0;i<14;i++)C.loot.push(makeItem(60,i%3));ended=true;finish()"),('loot foot',"uSkip();uScr().scrollTop=9e3;document.querySelector('.hw')?.scrollTo(0,9e3)")]
CHECK=r"""()=>{const W=innerWidth,H=innerHeight,out=[],say=(k,e,x='')=>out.push(k+': '+nm(e)+(x?' '+x:'')),nm=e=>`"${(e.getAttribute?.('aria-label')||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,44)}" <${e.dataset?.a||e.className||e.tagName}>`;
const cs=e=>getComputedStyle(e),up=(e,f)=>{for(;e&&e!==document.body;e=e.parentElement)if(f(e))return e;return null},map=e=>e.closest('.world,.tv,.tvt,svg');
const clip=(e,r)=>{let b={l:r.left,t:r.top,r:r.right,b:r.bottom};up(e.parentElement,p=>{const s=cs(p);if(s.overflowX!=='visible'||s.overflowY!=='visible'){const q=p.getBoundingClientRect();b.l=Math.max(b.l,q.left);b.t=Math.max(b.t,q.top);b.r=Math.min(b.r,q.right);b.b=Math.min(b.b,q.bottom)}});b.l=Math.max(0,b.l);b.t=Math.max(0,b.t);b.r=Math.min(W,b.r);b.b=Math.min(H,b.b);return b};
const top=(e,b)=>{if(b.r-b.l<3||b.b-b.t<3)return 0;const s=cs(e);if(s.visibility==='hidden')return 0;const x=document.elementsFromPoint((b.l+b.r)/2,(b.t+b.b)/2),n=x.find(q=>!['gd'].includes(q.id));if(!n)return 0;if(n===e||e.contains(n)||n.contains(e))return 1;return s.pointerEvents==='none'&&!n.closest('.dr,.shade,#ov,#nav,#top')},seen=(e,b)=>top(e,b)&&!up(e,p=>+cs(p).opacity<.1);
const B=[...document.querySelectorAll('button,input,summary,a[href]')].filter(e=>!e.closest('[hidden],#gd,#toast')).map(e=>{const r=e.getBoundingClientRect();return{e,r,b:clip(e,r)}}).filter(q=>seen(q.e,q.b));
for(const{e,r,b}of B){if(Math.min(r.width,r.height)<39.5&&e.type!=='range'&&!e.matches('.kw'))say('small',e,`${r.width|0}x${r.height|0}`);if(!map(e)&&!up(e,p=>/auto|scroll/.test(cs(p).overflowX)&&p.scrollWidth>p.clientWidth+2)&&(r.left<-1||r.right>W+1||b.r-b.l<r.width-3))say('cut off',e,'by the side')}
const stk=e=>up(e,p=>/sticky|absolute|fixed/.test(cs(p).position)&&!p.matches('.scr,.hb,.office,.slip,.stage'));
for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const p=B[i],q=B[j];if(p.e.contains(q.e)||q.e.contains(p.e)||map(p.e)||map(q.e)||stk(p.e)!==stk(q.e)&&(p.e.closest('.foot,.haul,.pair,.acts,.hsec,#fbar')||q.e.closest('.foot,.haul,.pair,.acts,.hsec')))continue;const w=Math.min(p.b.r,q.b.r)-Math.max(p.b.l,q.b.l),h=Math.min(p.b.b,q.b.b)-Math.max(p.b.t,q.b.t);if(w>3&&h>3)say('overlap',p.e,`and ${nm(q.e)} ${w|0}x${h|0}`)}
const root=document.querySelector('.hbx')||(!document.getElementById('ov').hidden?document.getElementById('sheet'):!document.getElementById('start').hidden?document.getElementById('start'):document.getElementById('town')),done=new Set(),w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
while(w.nextNode()){const t=w.currentNode,e=t.parentElement;if(!t.data.trim()||e.closest('[hidden],style,script,.refl'))continue;const g=document.createRange();g.selectNodeContents(t);const r=g.getBoundingClientRect();if(!r.width||cs(e).clipPath!=='none')continue;const b=clip(e,r);if(!seen(e,b))continue;const k=e.className+t.data;if(done.has(k))continue;done.add(k);
 const z=parseFloat(cs(e).fontSize)*(e.offsetHeight?e.getBoundingClientRect().height/e.offsetHeight:1);if(z<12.45)say('tiny',e,z.toFixed(1)+'px');
 if(!map(e)){const sc=up(e,p=>/auto|scroll/.test(cs(p).overflowX)&&p.scrollWidth>p.clientWidth+2);if(!sc&&(r.width-(b.r-b.l)>2))say('cut off',e,'sideways');const hc=up(e,p=>cs(p).overflowY!=='visible');if(hc&&hc.id!=='sheet'&&cs(hc).overflowY==='hidden'&&(r.bottom>hc.getBoundingClientRect().bottom+4||r.top<hc.getBoundingClientRect().top-4)&&!hc.matches('.table,.hb'))say('cut off',e,'by its box')}}
for(const e of root.querySelectorAll('.bdg')){const p=e.closest('button');if(!p)continue;const q=e.getBoundingClientRect(),b=clip(e,q);if(q.width&&seen(p,clip(p,p.getBoundingClientRect()))){const hd=document.getElementById('top').getBoundingClientRect();if(b.b-b.t<q.height-2||b.r-b.l<q.width-2||e.closest('#main')&&q.top<hd.bottom-1&&q.bottom>hd.top)say('cut off',p,'badge');for(const t of p.querySelectorAll('span'))for(const n of t.childNodes)if(n.nodeType===3&&n.data.trim()){const g=document.createRange();g.selectNodeContents(n);const x=g.getBoundingClientRect();if(Math.min(x.right,q.right)-Math.max(x.left,q.left)>1&&Math.min(x.bottom,q.bottom)-Math.max(x.top,q.top)>5)say('badge on a word',p)}}}
return out}"""
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',str(PORT),'-d',ROOT],stdout=-3,stderr=-3); n=0; shots=arg('--shots'); only=arg('--only'); shots and os.makedirs(shots,exist_ok=True); await asyncio.sleep(.6)
    save=open(f"{ROOT}/studio/harbour/{arg('--save','mid')}.json").read().replace('"cls"','"gen":5,"cls"')
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox'])
            async def one(z):
                nonlocal n; W,H=map(int,z.split('x')); cx=await b.new_context(viewport={'width':W,'height':H},has_touch=W<1000,reduced_motion='reduce'); await cx.add_init_script("if(!localStorage['gravetide.save.v5'])localStorage['gravetide.save.v5']="+json.dumps(save))
                pg=await cx.new_page(); pg.on('pageerror',lambda e:print(z,'PAGEERR',str(e)[:300])); await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='domcontentloaded'); await pg.wait_for_function("document.getElementById('load').hidden",timeout=90000); await pg.wait_for_timeout(500)
                await pg.evaluate("DB.nopush=1;h.gd={...h.gd,off:1};document.getElementById('gd')?.setAttribute('hidden','')")
                for name,js in SCREENS:
                    try: await pg.evaluate("()=>{"+js+"}")
                    except Exception as e: print(z,name,'could not open:',str(e).split('\n')[0][:140]); continue
                    if only and not any(name.startswith(o) for o in only.split(',')): continue
                    await pg.wait_for_timeout(1500 if name in('loot','sea chart','tree') else 600)
                    F=await pg.evaluate(CHECK); n+=len(F)
                    for f in F: print(z,name,f)
                    if shots: await pg.screenshot(path=f"{shots}/{z}_{name.replace(' ','_')}.png")
            for i in range(0,len(SIZES),2): await asyncio.gather(*map(one,SIZES[i:i+2]))
            await b.close()
    finally: sv.kill()
    print(n,'faults'); sys.exit(1 if n and '--strict' in sys.argv else 0)
asyncio.run(main())
