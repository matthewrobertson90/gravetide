"""The fight on its own, looked at and proved. field.py shots [sizes=all] [scenes=all] | field.py true [turns=200] | field.py ground [states=200] | field.py touch | field.py time
Heroes are grown by par.js. Pictures and heroes go to /tmp/field."""
import sys,os,json,subprocess,threading,http.server,functools,time
from playwright.sync_api import sync_playwright
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); PORT=int(os.environ.get('GP',8110)); T='/tmp/field'+(str(PORT) if PORT!=8110 else ''); os.makedirs(T,exist_ok=True)
SIZES={'fold':(690,735),'phone':(390,844),'tablet':(820,1180),'wide':(1280,720),'bars':(690,600),'side':(844,390)}
BOSSES=['b_crab','b_brute','b_saint','b_dredge','b_witch','b_moth','b_worm','b_isolde','b_furnace','b_tide','b_harbour','b_council','b_wheel']
def heroes():
    p=T+'/heroes.json'
    if not os.path.exists(p):
        js="const {hero,C}=require('%s/studio/ten/tools/par.js');const o={};for(const [n,t] of [['wall',1],['yard',6],['ledger',14],['fuse',6],['wall',14]])o[n+t]=hero(C.PLANS[n],t,3);require('fs').writeFileSync('%s',JSON.stringify(o))"%(G,p)
        subprocess.run(['node','-e',js],check=True)
    return json.load(open(p))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
class Srv(http.server.ThreadingHTTPServer):
    allow_reuse_address=True; daemon_threads=True
    def handle_error(self,*a): pass # a page that was closed while a picture was still coming
def serve():
    s=Srv(('127.0.0.1',PORT),functools.partial(Q,directory=G)); s.daemon_threads=True; threading.Thread(target=s.serve_forever,daemon=True).start(); return s
def page(b,w,h_,touch=True):
    c=b.new_context(viewport={'width':w,'height':h_},device_scale_factor=float(os.environ.get('DS',1)),has_touch=touch); g=c.new_page(); os.environ.get('PACK') and g.add_init_script("window.uPack={rank:()=>({up:0,say:'',tiny:''}),badge(){},tell(){},level(){},hush(){},shut(){},up:()=>0,open(){},tip:()=>''};window.uPrize={up:()=>0,kill(){},hush(){}};window.uHunt={same:()=>0}"); g.on('console',lambda m: m.type=='error' and 'favicon' not in m.text and print('  console',m.text[:300])); g.goto(f'http://127.0.0.1:{PORT}/studio/ten/tools/field.html'); return g
START="([h0,M,wake])=>{h=h0;OVER=null;fight(M);}"
IDLE="()=>!FIGHT.A.busy"
def idle(g,ms=40000):
    k=g.evaluate("()=>{const k=F.skip||0;F.skip=1;F.hurry();return k}"); g.wait_for_function(IDLE,timeout=ms); g.evaluate("k=>{F.skip=k}",k) # played out without paying for the pictures
def wake(g,n=14):
    for _ in range(n):
        if g.evaluate("()=>!!OVER||!C.S.quiet"): return
        g.evaluate("()=>FIGHT.press('on')"); idle(g)
def ready(g): g.wait_for_function("()=>F&&F.g&&!F.open&&[...F.V.values()].every(v=>!F.unseen(v))",timeout=60000)
def shot(g,name): g.evaluate("()=>{F.skip=1}"); g.wait_for_function("()=>[...F.V.values()].every(v=>v.in>=1||v.dead)&&!F.N.length&&!F.B&&!F.co",timeout=60000); g.evaluate("()=>{F.skip=0;window._f=F.fr}"); g.wait_for_function("()=>F.fr>_f+2",timeout=60000); g.screenshot(path=f'{T}/{name}.png'); print(T+'/'+name+'.png')
# scene: hero, map, what is done before the picture
SC={
 'walk':('yard6',dict(tier=6,bio=0,packs=3,boss='b_crab'),""),
 'start':('wall1',dict(tier=1,bio=0,packs=2,boss='b_crab'),"W"),
 'crowd':('yard6',dict(tier=6,bio=2,packs=3,boss='b_saint'),"WEE"),
 'eight':('wall14',dict(tier=14,bio=3,packs=3,boss='b_crab'),"8"),
 'seven':('yard6',dict(tier=6,bio=1,packs=3,boss='b_crab'),"7"),
 'm3':('fuse6',dict(tier=6,bio=3,packs=3,boss='b_brute'),"WE"),
 'm4':('ledger14',dict(tier=14,bio=5,packs=3,boss='b_furnace'),"WE"),
 'opt':('ledger14',dict(tier=14,bio=1,packs=3,boss='b_furnace'),"WEo"),
 'gd':('fuse6',dict(tier=6,bio=3,packs=3,boss='b_brute'),"WEg"),
 'card':('ledger14',dict(tier=14,bio=1,packs=3,boss='b_furnace'),"WEc"),
 'warded':('yard6',dict(tier=6,bio=1,packs=3,boss='b_crab'),"7w"),
 'aim':('yard6',dict(tier=6,bio=2,packs=3,boss='b_saint'),"WEa"),
 'foe':('yard6',dict(tier=6,bio=4,packs=3,boss='b_dredge'),"WEf"),
}
def play(g,s):
    for k in s:
        if k=='W': wake(g)
        elif k=='E': g.evaluate("()=>{if(!C.S.over&&!C.S.quiet&&!C.ahead().dead)FIGHT.endTurn()}"); idle(g)
        elif k in '78': wake(g); g.evaluate("(n)=>{const S=C.S,K=n>7?['acolyte','brute','archer','netter','hound','whaler','bearer','crab']:['husk','archer','hound','brute','acolyte','bloater','lamplighter'],at=[[1,2],[1,4],[1,6],[3,3],[4,5],[4,2],[3,8],[5,6]];S.foes=S.foes.filter(e=>e.slp);const m=S.me;K.slice(0,n).forEach((k,i)=>{let[y,c]=at[i];y+=S.top;while(FT.at(S,y,c)||FT.wall(S,y,c)||FT.wet(S,y,c)){c=(c+1)%S.w.w;if(!c)y++}S.foes.push(FT.foe(S,k,y,c,{pk:0}));});for(const e of FT.awake(S)){FT.next(S,e);const t=FT.prey(S,e);e.f=FT.way(e,t);if(['cross','net','slam','drop','pot'].includes(e.int.k))e.int.at=[t.y,t.c];}S.n0=n;S.ev.length=0;C._a=null;C.n++;F.rest({units:[S.me,...S.pals,...S.foes].filter(u=>u.hp>0&&u.y>=S.top-2).map(FIGHT.unitOf),top:S.top,left:S.col,fire:{}});FIGHT.paint();FIGHT.hand();}",int(k)); g.wait_for_timeout(700); ready(g)
        elif k=='w': g.evaluate("()=>{const L=FT.awake(C.S);['warded','stone','warded','stone'].forEach((t,i)=>{if(L[i])L[i].tr=t});C.n++;F.rest({units:[C.S.me,...C.S.pals,...C.S.foes].filter(u=>u.hp>0&&u.y>=C.S.top-2).map(FIGHT.unitOf),top:C.S.top,left:C.S.col,fire:{}});FIGHT.paint();}"); g.wait_for_timeout(1500)
        elif k=='a': g.evaluate("()=>{const S=C.S,i=S.hand.findIndex((k,i)=>FT.aims(S,i).some(a=>!a.self));if(i>=0)FIGHT.tapCard(S.hand[i].u)}"); g.wait_for_timeout(900)
        elif k=='g': g.wait_for_timeout(300); g.evaluate("()=>document.querySelector('[data-v=hit]').click()")
        elif k=='o': g.wait_for_timeout(400); g.evaluate("()=>{document.querySelector('[data-v=move]').click()}")
        elif k=='c': g.evaluate("()=>{const S=C.S;let b=null;S.hand.forEach((k,i)=>{for(const a of FT.aims(S,i)){if(a.self)continue;const v=FT.look(S,i,a).filter(x=>x.side==='foe').reduce((s,x)=>s+x.d,0);if(!b||v>b[0])b=[v,k.u,a];}});if(b){FIGHT.tapCard(b[1]);FIGHT.tap(b[2].y,b[2].c);}}")
        elif k=='f': g.evaluate("()=>{const e=FT.awake(C.S)[0];if(e)FIGHT.tap(e.y,e.c)}")
def main():
    a=sys.argv[1:] or ['shots']; H=heroes(); s=serve(); bad=0
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        if a[0]=='shots':
            sz=SIZES if len(a)<2 or a[1]=='all' else {k:SIZES[k] for k in a[1].split(',')}; sc=list(SC)+['boss'] if len(a)<3 else a[2].split(',')
            for z,(w,h_) in sz.items():
                g=page(b,w,h_)
                for n in sc:
                    if n.startswith('b_') or n=='boss':
                        k='b_crab' if n=='boss' else n; hh,M,do='wall14',dict(tier=14,bio=BOSSES.index(k)%6,bossN=BOSSES.index(k),packs=0,boss=k),'WEf'
                    else: hh,M,do=SC[n]
                    g.evaluate(START,[H[hh],{**M,'seed':7,'n':'The Drowned Mile'},0]); ready(g); play(g,do); shot(g,f'{z}_{n}')
                e=g.evaluate("()=>ERR"); bad+=len(e); [print('  ERR',x[:500]) for x in e[:4]]
        elif a[0]=='true':
            want=int(a[1]) if len(a)>1 else 200; g=page(b,690,735); g.evaluate("()=>{DB.spd=3;}"); turns=0; m=0; t0=time.time(); acts=0
            while turns<want:
                hh=list(H)[m%len(H)]; t={'1':1,'6':6,'4':14}[hh[-1]]; g.evaluate(START,[H[hh],dict(tier=t,bio=m%6,packs=1+m%3,boss=BOSSES[m%13],bossN=m%13,seed=100+m,n='Map'),0]); m+=1; ready(g); g.evaluate("()=>{F.skip=1}")
                for _ in range(120):
                    r=g.evaluate(TRUE); acts+=r['n']
                    if r.get('bad'): bad+=1; print('  BAD',hh,r['bad'])
                    turns+=r['turn']
                    if r['over'] or turns>=want: break
                e=g.evaluate("()=>ERR.splice(0)"); bad+=len(e); [print('  ERR',x[:600]) for x in e[:4]]
            print(f'{turns} turns, {acts} acts, {m} maps, {time.time()-t0:.0f}s:', 'all true' if not bad else f'{bad} BAD')
        elif a[0]=='ground': # every figure and every wash on the ground against the step and the end of the turn as the rules play them; and in each state one of them walked and played for good
            want=int(a[1]) if len(a)>1 else 200; g=page(b,690,735); g.evaluate("()=>{DB.spd=3;window.SEEN=0;window.OVL=0}"); states=0; m=0; sq=0; t0=time.time()
            while states<want:
                hh=list(H)[m%len(H)]; t={'1':1,'6':6,'4':14}[hh[-1]]; g.evaluate(START,[H[hh],dict(tier=t,bio=m%6,packs=1+m%3,boss=BOSSES[m%13],bossN=m%13,seed=300+m,n='Map'),0]); m+=1; ready(g); g.evaluate("()=>{F.skip=1}")
                for _ in range(90):
                    r=g.evaluate(GROUND); states+=r['st']; sq+=r['sq']
                    for x in r['bad'][:3]: bad+=1; print('  BAD',hh,x)
                    if r['over'] or states>=want: break
                e=g.evaluate("()=>ERR.splice(0)"); bad+=len(e); [print('  ERR',x[:600]) for x in e[:4]]
            print(f'{states} states, {sq} squares, {m} maps, {time.time()-t0:.0f}s:', 'all true' if not bad else f'{bad} BAD')
        elif a[0]=='touch': # the same with a real finger and a real mouse: tap a card, tap a square twice, drag, menu, leave
            for z,(w,h_) in SIZES.items():
                g=page(b,w,h_); g.evaluate(START,[H['yard6'],dict(tier=6,bio=0,packs=2,boss='b_crab',seed=7,n='Map'),0]); ready(g); g.evaluate("()=>{F.skip=1}")
                at="([y,c])=>{const p=F.at(y,c),r=F.cv.getBoundingClientRect();return[p.x+r.left,p.y+r.top]}"
                def ok(c,m):
                    nonlocal bad
                    if not c: bad+=1; print('  BAD',z,m)
                q=g.evaluate("()=>{const p=FIGHT.nextWalk();return[p.y,p.c]}"); x,y=g.evaluate(at,q); g.touchscreen.tap(x,y); ok(g.evaluate("()=>FIGHT.A.sel?.t")=='sq','first touch shows the way'); g.touchscreen.tap(x,y); idle(g); ok(g.evaluate("()=>[C.S.me.y,C.S.me.c]")==q,'second touch walks'); wake(g)
                for how in ('tap','drag'):
                    r=g.evaluate("()=>{if(C.S.quiet||C.S.over)return null;for(let i=0;i<C.S.hand.length;i++)for(const a of FT.aims(C.S,i))if(!a.self)return[C.S.hand[i].u,a.y,a.c];return null}")
                    if not r: ok(how=='drag','no card to try'); continue
                    n=g.evaluate("()=>C.S.hand.length+C.S.breath*10"); bx=g.locator(f'.g-card[data-u="{r[0]}"]:not(.gone)').bounding_box(); x,y=g.evaluate(at,r[1:]); cx,cy=bx['x']+bx['width']*.4,bx['y']+bx['height']*.45
                    if how=='tap':
                        g.touchscreen.tap(cx,cy); ok(g.evaluate("()=>FIGHT.A.sel?.u")==r[0],'card lifts'); g.touchscreen.tap(x,y); ok(g.evaluate("()=>C.S.hand.length+C.S.breath*10")==n,'first touch only shows'); g.touchscreen.tap(x,y)
                    else: g.mouse.move(cx,cy); g.mouse.down(); g.mouse.move((cx+x)/2,(cy+y)/2,steps=4); g.mouse.move(x,y,steps=4); g.mouse.up()
                    ok(g.evaluate("n=>FIGHT.A.busy||C.S.hand.length+C.S.breath*10!==n",n),how+' plays it'); idle(g)
                over=g.evaluate("()=>{const f=document.querySelector('.g-board').getBoundingClientRect(),G=F.geo,L=[...document.querySelectorAll('.g-card:not(.gone),.g-orb,.g-b,.g-info')].map(e=>e.getBoundingClientRect());const x0=G.xr(0,T10.rows),x1=G.xr(T10.cols,T10.rows);return[Math.round(x0),Math.round(x1),Math.round(G.top),Math.round(G.bot),L.filter(r=>r.left<x1-3&&r.right>x0+3&&r.top<G.bot-3&&r.bottom>G.top+3).length,...[...document.querySelectorAll('.g-card:not(.gone),.g-orb,.g-b,.g-info')].filter(e=>{const r=e.getBoundingClientRect();return r.left<x1-3&&r.right>x0+3&&r.top<G.bot-3&&r.bottom>G.top+3}).map(e=>e.className)]}"); ok(over[4]==0,'something lies over the board '+str(over[4:])); ok(over[0]>=0 and over[1]<=w,'the board is cut off'); print(z,'board',over)
                g.locator('.g-menu').click(); ok(g.locator('.g-sheet').is_visible(),'menu'); g.screenshot(path=f'{T}/{z}_menu.png'); g.locator('[data-g=leave]').click(); g.wait_for_function("()=>OVER"); e=g.evaluate("()=>ERR"); bad+=len(e); [print('  ERR',v[:500]) for v in e[:4]]
        elif a[0]=='time':
            g=page(b,690,735)
            CLK="""async f=>{let ms=0;const o=F.step;F.step=function(d){ms+=d;return o.call(this,d)};f();const ok=FIGHT.A.busy;while(FIGHT.A.busy)await new Promise(r=>setTimeout(r,8));F.step=o;return ok?Math.round(ms*1000):0}"""; TT=[]; K=[]
            for sd in range(7,17):
                g.evaluate(START,[H['wall14'],dict(tier=14,bio=0,packs=3,boss='b_crab',seed=sd),0]); ready(g); g.evaluate("()=>{F.skip=1}"); wake(g)
                for _ in range(3):
                    r=g.evaluate("async()=>{const clk="+CLK+""";const S=C.S;if(S.quiet||S.over||C.ahead().dead)return null;const n=FT.awake(S).length;const c={},r0=F.run;F.run=function(e){c[e.t]=(c[e.t]||0)+1;return r0.call(this,e)};const ms=await clk(()=>{FIGHT.A.free=0;FIGHT.endTurn()});F.run=r0;return[n,ms,Object.entries(c).join(' ')]}""")
                    if r and r[0]>3 and r[1]: TT.append(r[1]); print(r[0],'awake,',r[1],'ms at speed 1',r[2] if r[1]>2900 else '',flush=True)
                    r=g.evaluate("async()=>{const clk="+CLK+""";let S=C.S,b=null;if(S.quiet||S.over)return null;S.hand.forEach((k,i)=>{for(const a of FT.aims(S,i)){const v=FT.look(S,i,a).filter(x=>x.side==='foe').reduce((s,x)=>s+x.d,0);if(v>0&&(!b||v>b[0]))b=[v,k,a]}});if(!b)return null;const id=b[1].id;return[id,await clk(()=>FIGHT.playCard(b[1].u,b[2])),FT.awake(C.S).length]}""")
                    if r and r[1]: K.append(r[1]); print('   card',*r,flush=True)
            for n,L in (('turns',TT),('cards',K)): L.sort(); L and print(n,len(L),'middle',L[len(L)//2],'worst',L[-1],'ms')
        b.close()
    s.shutdown(); sys.exit(1 if bad else 0)
# up to a whole turn by the same functions the finger uses: cards, steps and orders at random, some of them undone, then End turn, and what it said against what it cost
TRUE="""async()=>{
 const wait=async()=>{const t=performance.now();while(FIGHT.A.busy){F.hurry();if(performance.now()-t>25000)throw Error('stuck '+JSON.stringify(F.q[0]));await new Promise(r=>setTimeout(r,4));}},R=Math.random,any=L=>L[Math.floor(R()*L.length)];let n=0;const out=(o)=>({n,turn:0,over:!!C.S.over,...o}),pos=()=>JSON.stringify([...F.V.values()].filter(v=>!v.dead&&!v.leave).map(v=>[v.id,v.y,v.c,v.hp,v.g]).sort()),rul=()=>JSON.stringify([C.S.me,...C.S.pals,...C.S.foes].filter(u=>u.hp>0&&u.y>=C.S.top-2&&!((u.slp||u.prop)&&u.y>=C.S.top+C.S.w.rows)).map(u=>[u.id,u.y,u.c,u.hp,u.g]).sort());
 await wait();if(C.S.quiet){FIGHT.press('on');n++;await wait();return out(C.S.over?{}:pos()!==rul()?{bad:'picture differs '+pos()+' '+rul()}:{});}
 for(let g=0;g<9&&!C.S.over&&!C.S.quiet&&R()<.8;g++){const S=C.S,q=R();if(q<.7){const us=S.hand.map((k,i)=>[k.u,FT.aims(S,i)]).filter(x=>x[1].length);if(!us.length)break;const [u,L]=any(us),a=any(L);FIGHT.tapCard(u);FIGHT.paint();if(a.self)FIGHT.tapCard(u);else{FIGHT.tap(a.y,a.c);FIGHT.tap(a.y,a.c);}}else if(q<.88){const T=Object.values(FT.steps(S));if(!T.length)continue;const p=any(T);if(FT.at(S,p.y,p.c))continue;FIGHT.tap(p.y,p.c);FIGHT.tap(p.y,p.c);}else{const p=S.pals.find(p=>p.hp>0&&!p.thing),O=p&&FT.orderOk(S,p);if(!O)continue;FIGHT.tap(p.y,p.c);const e=C.S.foes.find(e=>e.id===any(O.ids)),t=e?[e.y,e.c]:any(O.at);FIGHT.tap(...t);FIGHT.tap(...t);}
  n++;await wait();if(!C.S.over&&C.canUndo&&R()<.2){FIGHT.press('undo');await wait();}if(!C.S.over&&pos()!==rul())return out({bad:'picture differs '+pos()+' '+rul()});}
 if(C.S.over||C.S.quiet)return out({});
 const S0=C.S,hp=S0.me.hp,txt=document.querySelector('.g-end').textContent,m=/lose (\\d+)/.exec(txt),fall=/You fall/.test(txt),won=/Wins|Clears/.test(txt),fell=/(\\w+) falls?/.exec(txt.replace('You fall',''));FIGHT.A.free=FIGHT.A.shut=0;document.querySelector('.g-end').click();if(!FIGHT.A.busy&&FIGHT.A.sure){FIGHT.A.sure.t=0;document.querySelector('.g-end').click();}n++;await wait();const lost=hp-Math.max(0,C.S.me.hp),said=m?+m[1]:0;
 let bad='';if(fall){if(C.S.over!=='lost')bad='said You fall';}else if(won){if(!C.S.quiet&&C.S.over!=='won')bad='said Wins';}else if(said!==lost)bad='said '+txt+' lost '+lost;if(!C.S.over&&!bad&&pos()!==rul())bad='picture differs after the turn '+pos()+' '+rul();return out({turn:1,...(bad?{bad}:{})});}"""
GROUND="""async()=>{
 const nap=ms=>new Promise(r=>setTimeout(r,ms)),wait=async()=>{const t=performance.now();while(FIGHT.A.busy){F.hurry();if(performance.now()-t>25000)throw Error('stuck '+JSON.stringify(F.q[0]));await nap(4);}},R=Math.random,any=L=>L[Math.floor(R()*L.length)],bad=[];
 await wait();const out=(o={})=>({st:0,sq:0,bad,over:!!C.S.over,...o});if(C.S.over)return out();if(C.S.quiet){FIGHT.press('on');await wait();return out();}
 if(R()<.5){const us=C.S.hand.map((k,i)=>[k.u,FT.aims(C.S,i)]).filter(x=>x[1].length);if(us.length){const [u,L]=any(us);FIGHT.playCard(u,any(L));await wait();if(C.S.over||C.S.quiet)return out();}}
 const S=C.S,g=FIGHT.A.I.ground;for(let i=0;i<400&&!g.done;i++)await nap(5);if(!g.done||g.B!==S)bad.push('the ground is not worked out');
 const want=1+Object.values(FT.steps(S)).filter(p=>!FT.at(S,p.y,p.c)?.thing).length;if(g.L.length!==want)bad.push('squares '+g.L.length+' of '+want);
 const real=(y,c)=>{const N=FT.copy(S);N.ev=[];if(y!==S.me.y||c!==S.me.c)FT.step(N,y,c);if(!N.over&&!N.quiet)FT.end(N);return[Math.max(0,S.me.hp-Math.max(0,N.me.hp)),N.over==='lost'];};
 for(const q of g.L){const[n,d]=real(q.y,q.c),k=d?'fall':n>0?'hurt':'safe';if(q.k!==k||(!d&&q.n!==n))bad.push([q.y-S.top,q.c,q.k,q.n,'really',k,n].join(' '));}
 F.text(0);const B=(F.sl?.L||[]).filter(q=>q.b);for(let i=0;i<B.length;i++)for(let j=0;j<i;j++){const a=B[i],b=B[j],w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),h=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);if(w>4&&h>4)bad.push('two plates over each other '+[a.u.v.id,b.u.v.id,Math.round(w),Math.round(h)]);}
 const q=any(g.L.filter(q=>q.own||!FT.at(S,q.y,q.c)).filter(q=>q.k!=='fall'))||g.L[0],hp=S.me.hp,n=q.n;if(!q.own){FIGHT.walkTo(q.y,q.c);await wait();}
 if(!C.S.over&&!C.S.quiet){FIGHT.A.free=0;FIGHT.endTurn();await wait();}const lost=Math.max(0,hp-Math.max(0,C.S.me.hp));if(q.k!=='fall'&&lost!==n)bad.push('walked to '+[q.y-S.top,q.c]+': said '+n+', lost '+lost);return out({st:1,sq:g.L.length});}"""
if __name__=='__main__': main()
