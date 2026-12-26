"""python3 studio/board/smoke.py : plays whole runs in the browser through the screen's own functions, fast, and reports errors, stuck turns and any figure on screen that disagrees with the rules"""
import asyncio,subprocess,os
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__));PORT=os.environ.get('PORT','7210')
JS="""async([cls,merc,seed])=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),idle=async()=>{let n=0;while(BRD.busy){document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await w(15);if(n++>1500)return false}return true};
let q=seed;const rnd=()=>(q=q*16807%2147483647)/2147483647,log=[];document.querySelector('[data-c="'+cls+'"]').click();document.querySelector('[data-m="'+merc+'"]').click();document.querySelector('[data-a=go]').click();await w(300);
for(let guard=0;guard<260;guard++){if(!await idle()){log.push('stuck');break}await w(5);const sh=document.getElementById('sheet');if(!sh.hidden){const t=sh.querySelector('h1').textContent;const c=sh.querySelector('[data-c]'),g=sh.querySelector('[data-g]');if(sh.querySelector('[data-a=again]')||/Barnabas is down/.test(t)){log.push(t+' at fight '+BRD.S.at);break}if(sh.querySelector('[data-k]')){for(const k of ['stones','cards','gear'])sh.querySelector('[data-k='+k+']')?.click();sh.querySelector('[data-a=go]').click();await w(60);continue}}
if(BRD.S.over){await w(700);continue}
const S=BRD.S,seen=[...document.querySelectorAll('#life>div')].map(e=>e.textContent).join(' ');if(!seen.includes(String(S.me.hp)))log.push('life shows '+seen+' not '+S.me.hp);
const a=BR.ahead(S),opts=[];S.hand.forEach((k,i)=>{for(const x of BR.aims(S,k)){const d=BR.look(S,i,x).reduce((v,y)=>v+(y.side==='foe'?y.d+(y.dead?6:0)+Object.values(y.st).reduce((p,n)=>p+Math.max(0,n),0):0)+(y.id==='me'&&y.st.guard?Math.min(a.me,y.st.guard)*1.3:0),0);if(d>0)opts.push([d+rnd(),i,x])}});opts.sort((x,y)=>y[0]-x[0]);
if(opts.length&&guard%9){const [,i,x]=opts[0];BRD.playCard(i,BR.aims(S,S.hand[i]).includes(x)?x:BR.aims(S,S.hand[i]).find(y=>y.y===x.y&&y.c===x.c&&String(y.dir)===String(x.dir)))}else{const st=Object.values(BR.steps(S)).filter(p=>!p.cost);if(st.length&&S.free&&rnd()<.4&&guard%2){const p=st[Math.floor(rnd()*st.length)];BRD.act(()=>BR.step(BRD.S,p.y,p.c))}else{const f=a.me,h=S.me.hp;BRD.endTurn();await idle();if(BRD.S.over!=='won'&&h-BRD.S.me.hp!==f)log.push('forecast '+f+' took '+(h-BRD.S.me.hp))}}await w(2)}
return log.join('; ')}"""
async def main():
    sv=subprocess.Popen(['python3','-m','http.server',PORT,'-d',D],stdout=-3,stderr=-3)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(args=['--no-sandbox'])
            for i,(c,m) in enumerate([('reaver','bram'),('pyre','nan'),('reaver','nan'),('pyre','bram')]):
                cx=await b.new_context(viewport={'width':690,'height':735});pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:400]))
                await pg.goto(f'http://localhost:{PORT}/index.html');await pg.wait_for_timeout(500);print(c,m,'->',await pg.evaluate(JS,[c,m,77+i]),errs[:2]);await cx.close()
            await b.close()
    finally:sv.kill()
asyncio.run(main())
