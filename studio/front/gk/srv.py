# one live phone-size page driven over a socket. python3 srv.py [port]; d.py sends it steps
import asyncio,subprocess,sys,json
from playwright.async_api import async_playwright
P=int(sys.argv[1]) if len(sys.argv)>1 else 9377; S='/home/claude/studio/front/guide_shots/'
async def main():
    s=subprocess.Popen(['python3','-m','http.server',str(P-1000),'-d','/home/claude/gravetide'],stdout=-3,stderr=-3); U=f'http://localhost:{P-1000}/index.html'
    st={}
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        async def up(): await st['pg'].wait_for_function("document.getElementById('load').hidden",timeout=60000)
        async def one(a,out):
            k,_,v=a.partition(':'); pg=st.get('pg')
            if k=='new':
                if st.get('cx'): await st['cx'].close()
                o=v.split(','); W,H=(o[0] or '390x780').split('x'); r='r' in o[1:]
                cx=await b.new_context(viewport={'width':int(W),'height':int(H)},has_touch='m' not in o[1:],reduced_motion='reduce' if r else 'no-preference'); st['cx']=cx; pg=st['pg']=await cx.new_page(); st['er']=[]
                pg.on('pageerror',lambda e:st['er'].append((e.stack or str(e))[:600])); pg.on('console',lambda m:st['er'].append('CON '+m.text[:300]) if m.type=='error' and '404' not in m.text else None)
                for _ in range(30):
                    try: await pg.goto(U,wait_until='domcontentloaded'); break
                    except Exception: await asyncio.sleep(.2)
                await up()
            elif a=='go': await pg.reload(wait_until='domcontentloaded'); await up()
            elif k=='tap': x,y=map(float,v.split(',')); await (pg.touchscreen.tap(x,y))
            elif k=='mouse': x,y=map(float,v.split(',')); await pg.mouse.click(x,y)
            elif k=='click': await pg.click(v,timeout=4000)
            elif k=='js': 
                r=await pg.evaluate(v); out.append('-> '+json.dumps(r)[:3000]) if r is not None else None
            elif k=='w': await pg.wait_for_timeout(int(v))
            elif k=='key': await pg.keyboard.press(v)
            elif k=='s': await pg.screenshot(path=S+v+'.jpg',type='jpeg',quality=80)
            elif k=='until': await pg.wait_for_function(v,timeout=200000)
            elif k=='idle':
                for _ in range(300):
                    await pg.wait_for_timeout(60)
                    if await pg.evaluate("!C||!F.busy()&&!C.ev.length"): break
        async def h(r,w):
            L=json.loads((await r.readline()).decode()); out=[]
            try:
                for a in L: await one(a,out)
            except Exception as e: out.append('FAIL '+a+' '+str(e)[:400])
            out+=['ERR '+x for x in st.get('er',[])]; st['er']=[] if 'er' in st else []; w.write(('\n'.join(out)).encode()); await w.drain(); w.close()
        sv=await asyncio.start_server(h,'127.0.0.1',P,limit=1<<20)
        try: await sv.serve_forever()
        finally: s.kill()
asyncio.run(main())
