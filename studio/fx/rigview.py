"""rigview.py out.png bio 'ty:act:t1,t2,..' ... : one creature close up, stepped clock. act idle walk atk hit die stg enter ; CROP px"""
import asyncio,sys,os,io,threading,http.server,functools
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/studio/fx/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS=open('/home/claude/studio/fx/scene.js').read()
SET="""async ([ty,act,sz,crit])=>{ const X=F.FX; F.V.clear(); X.reset(); X.g=F.g; F.q=[]; F.wait=0; F.N=[]; F.L=[]; F.B=null; F.foc.t=0; F.bk=0; for(const k of ['mon/'+ty,'mon/'+ty+'_a']){ await ART.want(k); for(let i=0;i<200&&!F.g.T.has(k);i++){ pixels_(k); F.g.ups=0; F.g.pic(k,()=>pixels_(k)); await new Promise(r=>setTimeout(r,10)); } }
 const boss=ty.startsWith('b_'); if(boss){ const i=BOSSES.findIndex(b=>b.art===ty); if(i>=0)C.map.boss=i; }
 const e={id:9001,ty,boss:boss?1:0,...(ty[0]==='r'?{rival:1,name:SALVOR[ty].n}:{}),r:boss?3:ty[0]==='r'?2:0,mods:[],y:boss?0:3,c:boss?2:2,w:boss?2:1,h:boss?2:1,hp:100,max:100}; if(act==='walk')e.y=1; C.ents.set(9001,{...e,burn:null,pois:[],boss:boss?BOSSES[C.map.boss]:0,int:'slam',stag:0});
 F.run({t:'spawn',e,boss:boss?1:0}); const v=F.V.get(9001); v.sz=sz; v.ph=1; v.B.gt=9; F.wait=0; if(act!=='enter'){ v.in=1; v.roar=1; F.foc.t=0; F.foc.z=1; F.shake=0; X.reset(); F.skip=1; for(let i=0;i<30;i++)F.step(1/60); }
 const go={walk:()=>{ v.X=0;v.c=0;v.Y=v.y=3; F.run({t:'move',id:9001,y:3,c:5}); },atk:()=>F.run({t:'atk',id:9001,big:boss?1:0,k:'slam'}),cast:()=>F.run({t:'atk',id:9001,rng:1,big:boss?1:0,k:'volley'}),hit:()=>F.run({t:'hit',id:9001,d:50,ty:'phys',crit:1,hp:60}),die:()=>{F.run({t:'hit',id:9001,d:50,ty:'phys',crit:1,hp:0});F.run({t:'die',id:9001,y:3,c:2,r:0,boss:boss})},stg:()=>F.run({t:'stagger',id:9001}),chg:()=>F.run({t:'charge',id:9001}),frz:()=>F.run({t:'ail',id:9001,k:'freeze'})}[act]; go&&go(); F.wait=0; }"""
SEEN=set()
async def main():
    out,bio=sys.argv[1],int(sys.argv[2]); W,Hh=390,780; rowsT=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            cx=await b.new_context(viewport={'width':W,'height':Hh},device_scale_factor=1); pg=await cx.new_page(); await pg.add_init_script('globalThis.FXQ=%s;'%os.environ.get('Q','3')); pg.on('pageerror',lambda e:(e.stack or '')[:200] in SEEN or SEEN.add((e.stack or '')[:200]) or 'uCoach' in (e.stack or '') or print('ERR',(e.stack or str(e))[:900])); pg.on('console',lambda m:print('LOG',m.text[:900]) if m.type in('warning','error') and '404' not in m.text and 'GPU stall' not in m.text else None)
            src=open('/home/claude/studio/fx/battle.new.js').read().replace('return { num, calm, Field };','globalThis.pixels_=pixels; return { num, calm, Field };')
            await pg.route('**/battle.js*',lambda r:r.fulfill(body=src,content_type='text/javascript')); await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='load',timeout=90000); await pg.evaluate(JS); await pg.add_style_tag(content='#fld>*:not(canvas),#coach,.coach,[id*=coach]{display:none!important}'); await pg.evaluate('b=>T.set(b,"none","")',bio); await pg.evaluate('DB.coach=65535'); box=lambda ty: (0,0,390,400) if ty.startswith('b_') else (0,60,390,452)
            for s in sys.argv[3:]:
                a=s.split(':'); ts=[float(x) for x in a[2].split(',')]; await pg.evaluate(SET,[a[0],a[1],float(a[3]) if len(a)>3 else 2.4,1]); prev=0; T=[]
                for t in ts:
                    await pg.evaluate('d=>T.go(d)',max(.001,t-prev)); prev=t; im=Image.open(io.BytesIO(await pg.locator('#fld').screenshot(timeout=120000))).convert('RGB').crop(box(a[0])); ImageDraw.Draw(im).text((4,4),f'{a[0]} {a[1]} {t}',fill=(255,255,255)); T.append(im)
                rowsT.append(T)
        finally: await b.close()
    w=max(im.width for T in rowsT for im in T); h=max(im.height for T in rowsT for im in T); cy=0; n=max(map(len,rowsT)); o=Image.new('RGB',(w*n,(h-cy)*len(rowsT))); [o.paste(im.crop((0,cy,w,h)),(i*w,j*(h-cy))) for j,T in enumerate(rowsT) for i,im in enumerate(T)]; k=min(1,1950/o.width,1950/o.height); o.resize((int(o.width*k),int(o.height*k)),Image.LANCZOS).save(out)
asyncio.run(main())
