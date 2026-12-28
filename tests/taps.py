"""GP=8208 python3 tests/taps.py [sizes] [folder for pictures]   What a finger may rely on in a fight, proved with real taps on the fight's own page.
P1 tapping anybody or anything never stops the board. P3 a tap while they are still moving is kept and done after, or dropped with a word, and never becomes a walk.
P8 End turn and what wakes a pack are in different places, and hammering End turn wakes nobody. P9 End turn asks once more if you or the one you hired would fall. P10 a tap that does nothing says why, and the card stays chosen."""
import sys,os,json,subprocess,threading,http.server,functools
from playwright.sync_api import sync_playwright
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT=int(os.environ.get('GP',8110)); OUT=sys.argv[2] if len(sys.argv)>2 else ''
SIZES={'fold':(690,735),'low':(690,600),'phone':(390,844),'wide':(1280,720),'side':(844,390)}; WANT=(sys.argv[1] if len(sys.argv)>1 and sys.argv[1] else ','.join(SIZES)).split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
class Srv(http.server.ThreadingHTTPServer):
    allow_reuse_address=True; daemon_threads=True
    def handle_error(self,*a): pass
s=Srv(('127.0.0.1',PORT),functools.partial(Q,directory=G)); threading.Thread(target=s.serve_forever,daemon=True).start()
H=json.loads(subprocess.run(['node','-e',"const {hero,C}=require('%s/studio/ten/tools/par.js');console.log(JSON.stringify({yard:hero(C.PLANS.yard,6,3),wall:hero(C.PLANS.wall,14,3)}))"%G],check=True,capture_output=True,text=True).stdout)
bad=0; n=0
# a fight set out by hand on open ground: you in the middle, whoever is asked for round you. what: extra lines of js
SET="""([foes,hand,what])=>{const S=C.S,w=S.w;FIGHT.A.late=FIGHT.A.sel=FIGHT.A.sure=FIGHT.A.kind=null;FIGHT.A.free=FIGHT.A.shut=0;
 for(let y=S.top;y<S.top+w.rows;y++)for(let c=0;c<w.w;c++)w.g[y][c]=0;w.hatch=[];w.kegs=[];S.cmds=[];w.g[S.top+7][0]=1;w.g[S.top+7][6]=2;w.things=[];
 S.me.y=S.top+4;S.me.c=3;S.me.hp=S.me.max;S.me.g=0;S.me.st={};S.pals=[];S.waves=[];S.fire={};S.clear=0;S.quiet=0;S.turn=2;S.breath=3;S.free=1;S.nc=0;S.order=null;S.moved=0;S.aim=null;S.over=null;S.graves=[(S.top+6)*w.w+1];
 S.foes=S.foes.filter(e=>e.slp);foes.forEach(([k,y,c,hp])=>{const e=FT.foe(S,k,S.top+y,c,{pk:0});if(hp)e.hp=hp;S.foes.push(e);e.f=FT.way(e,S.me);FT.next(S,e);});S.n0=9;
 S.hand=[];hand.forEach((id,i)=>S.hand.push({id,u:900+i+(C.n%50)*20}));for(const id of hand)S.K.cards[id]??=FT.make(id);
 const pal=(k,y,c,o)=>S.pals.push({id:'p'+(700+S.pals.length),side:'us',k,n:k,y:S.top+y,c,s:1,hp:30,max:30,g:0,st:{},f:[-1,0],int:null,oaths:[],...o}),foe=i=>S.foes.filter(e=>!e.slp)[i];eval(what||'');
 C.past=[];C._a=null;C.n++;S.ev.length=0;F.q.length=0;F.wait=0;F.start({units:[S.me,...S.pals,...S.foes].filter(u=>u.hp>0&&u.y>=S.top-2).map(FIGHT.unitOf),top:S.top,left:S.col,fire:{},things:[],bio:0,cls:S.K.cls,h:w.h,g:w.g,w:w.w,pre:[]});FIGHT.A.busy=false;document.getElementById('fight').classList.remove('g-busy');FIGHT.hand();FIGHT.paint();document.querySelector('.g-word').hidden=true;}"""
AT="([y,c])=>{const p=F.at(C.S.top+y,c),r=F.cv.getBoundingClientRect();return[p.x+r.left,p.y+r.top]}"
WORD="()=>{const w=document.querySelector('.g-word');return w.hidden?'':w.textContent}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for z in WANT:
        w,h=SIZES[z]; g=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True).new_page(); g.set_default_timeout(90000); g.goto(f'http://127.0.0.1:{PORT}/studio/ten/tools/field.html')
        js=g.evaluate
        def ok(c,m):
            global n,bad
            n+=1
            if not c: bad+=1; print('  BAD',z,m)
        def errs(m):
            if os.environ.get('SAY'): print('   ',m,flush=True)
            e=js("()=>ERR.splice(0)"); ok(not e,m+' '+' | '.join(e)[:400])
        def tap(y,c): x,q=js(AT,[y,c]); g.touchscreen.tap(x,q)
        def card(i): x,q=js("i=>{const r=document.querySelector(`.g-card[data-u=\"${C.S.hand[i].u}\"]:not(.gone)`).getBoundingClientRect();return[r.left+r.width*.45,r.top+r.height*.5]}",i); g.touchscreen.tap(x,q)
        def btn(k): r=js("k=>{const b=document.querySelector(`.g-b[data-g=\"${k}\"]`);if(!b)return null;const r=b.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}",k); return r
        def press(k): r=btn(k); g.touchscreen.tap((r[0]+r[2])/2,(r[1]+r[3])/2)
        def slow(): js("()=>{F.speed=.004}") # they take their time, so that a tap surely comes meanwhile
        def idle(): js("()=>{F.speed=3}"); g.wait_for_function("()=>{if(FIGHT.A.busy)F.hurry();return !FIGHT.A.busy}",timeout=90000)
        def put(foes,hand=(),what=''): js(SET,[foes,list(hand),what]); g.wait_for_timeout(350)
        def sel(): return js("()=>FIGHT.A.sel&&FIGHT.A.sel.t")
        def pic(k):
            if OUT: os.makedirs(OUT,exist_ok=True); js("()=>{F.skip=0}"); g.wait_for_timeout(1500); g.screenshot(path=f'{OUT}/{z}_{k}.png'); js("()=>{F.skip=1}")
        js("([h0,M])=>{h=h0;DB.spd=3;fight(M);}",[H['yard'],dict(tier=6,bio=0,packs=2,boss='b_crab',seed=7,n='The Drowned Mile')]); g.wait_for_function("()=>F&&F.g",timeout=90000); js("()=>{F.skip=1}")
        # P1: everybody and everything there is to touch, and after each the board still answers: a square shows, and a second touch walks there
        T="pal('rod',4,1,{thing:1,n:'Rod',hp:1,max:1});pal('decoy',2,2,{thing:1,n:'Decoy'});pal(Object.keys(HIRES)[0],5,2,{id:'p0',pal:1,n:HIRES[Object.keys(HIRES)[0]].n});pal('husk',5,4,{pal:1,dead:1,n:'Old Tam'});"
        for k,(y,c) in dict(rod=(4,1),decoy=(2,2),hired=(5,2),raised=(5,4),you=(4,3),monster=(1,5),grave=(6,1),rock=(7,0),water=(7,6),empty=(3,3)).items():
            put([['brute',1,5]],[],T); tap(y,c); errs('P1 touching '+k); ok(sel()!=None,'P1 '+k+' says nothing: '+js(WORD)); ok(len(js("()=>document.querySelector('.g-info').textContent"))>8,'P1 no words for '+k)
            if k in('decoy','rod'): pic(k)
            if k in('hired','raised'): tap(y,c) # put him down again: with him in hand a square is an order
            if k=='empty': tap(y,c)
            else: tap(3,3); ok(sel()=='sq','P1 after '+k+' the board does not answer'); tap(3,3)
            ok(js("()=>FIGHT.A.busy||C.S.me.y===C.S.top+3"),'P1 after '+k+' no walk'); idle(); errs('P1 after '+k)
        # P3
        near=[['brute',3,3],['archer',0,0]]
        put(near,['shoulder','shoulder']); slow(); press('end'); ok(js("()=>FIGHT.A.busy"),'P3 the turn ends'); u=js("()=>C.S.hand[0]?.u"); card(0); ok(js("()=>FIGHT.A.late?.u")==u,'P3 a card touched meanwhile is kept'); idle(); ok(js("()=>FIGHT.A.sel?.u")==u,'P3 and is chosen when the board is free'); errs('P3')
        put([['brute',3,3],['brute',1,0]],['shoulder','shoulder']); m=js("()=>[C.S.me.y,C.S.me.c]"); slow(); press('end'); u=js("()=>C.S.hand[0].u"); q=js("()=>{const e=FT.awake(C.S)[0],v=F.V.get(e.id);return[v.y-C.S.top,v.c]}"); card(0); tap(*q); ok(js("()=>!!FIGHT.A.late?.at"),'P3 card and target are kept'); idle(); ok(js("u=>FIGHT.A.sel?.u===u",u) and (js("()=>!!FIGHT.A.hov") or js(WORD)),'P3 card and target: shown, or a word why not'); ok(js("()=>[C.S.me.y,C.S.me.c]")==m and sel()=='card','P3 nobody walked')
        put([['brute',3,3],['brute',1,0]],['shoulder','shoulder']); slow(); press('end'); u=js("()=>C.S.hand[0].u"); card(0); tap(*q); tap(*q); js("()=>{F.speed=3}"); g.wait_for_function("u=>!FIGHT.A.busy&&!FIGHT.A.late||(F.hurry(),!C.S.hand.some(k=>k.u===u))",arg=u); ok(not js("u=>C.S.hand.some(k=>k.u===u)",u) or js("()=>C.S.foes.some(e=>!e.slp&&e.hp<e.max)") or js(WORD),'P3 touched twice meanwhile, it is played'); idle(); errs('P3')
        put([['husk',3,3,1],['brute',0,6]],['shoulder','shoulder']); card(0); slow(); tap(3,3); tap(3,3); ok(js("()=>FIGHT.A.busy"),'P3 the blow is played'); dead=js("()=>[...F.V.values()].some(v=>!v.dead&&!v.ally&&v.y===C.S.top+3&&v.c===3)"); tap(3,3); wd=js(WORD); idle(); wd=wd or js(WORD); ok(wd,'P3 a tap on one who falls: a word '+str(dead)); ok(sel()!='sq','P3 a tap on one who falls is no way to walk'); tap(3,3); ok(js("()=>C.S.me.y-C.S.top")==4 ,'P3 and nobody walked')
        put(near,[]); slow(); press('end'); tap(6,5); ok(js(WORD)=='They are still moving','P3 an empty square meanwhile: a word'); idle(); ok(sel()==None and js("()=>C.S.me.y-C.S.top")==4,'P3 an empty square meanwhile is no walk')
        # P9
        put([['husk',3,3]],[],"S.me.hp=1;S.breath=0"); t0=js("()=>C.S.turn"); js("()=>{const b=document.querySelector('.g-end');b.click();b.click()}"); ok(not js("()=>FIGHT.A.busy"),'P9 a double tap is no answer'); g.wait_for_timeout(60); tx=js("()=>document.querySelector('.g-end').innerText"); ok('You fall' in tx and 'anyway' in tx and js("()=>C.S.turn")==t0 and not js("()=>C.S.over"),'P9 it asks: '+tx+js("()=>JSON.stringify([FIGHT.A.sure,FIGHT.A.busy,FIGHT.A.word,FIGHT.risk(),FIGHT.A.free,performance.now()])")); pic('ask'); g.wait_for_timeout(450)
        tap(3,2); ok('anyway' not in js("()=>document.querySelector('.g-end').innerText"),'P9 anything else takes the question back'); press('end'); g.wait_for_timeout(460); js("()=>{OVER=null}"); press('end'); ok(js("()=>C.S.over")=='lost','P9 the second tap ends the turn'); g.wait_for_timeout(200)
        g.wait_for_function("()=>OVER",timeout=90000); js("([h0,M])=>{h=h0;fight(M);}",[H['yard'],dict(tier=6,bio=0,packs=2,boss='b_crab',seed=7,n='The Drowned Mile')])
        for who,o,asks in (('the one you hired',"pal(Object.keys(HIRES)[0],2,3,{id:'p0',pal:1,n:'Pell',hp:1});",1),('one of the raised dead',"pal('husk',2,3,{pal:1,dead:1,hp:1,n:'Tam'});",0)):
            put([['husk',1,3]],[],o+"S.me.y=S.top+6;C._a=null;"); fell=js("()=>C.ahead().fell.some(i=>i[0]==='p')"); ok(fell,'P9 '+who+' would fall'); slow(); press('end'); g.wait_for_timeout(40); ok(js("()=>FIGHT.A.busy")==(not asks),'P9 '+who+(' is asked about' if asks else ' is not asked about')); idle()
        # P10, and the card stays in hand and chosen
        def word(want,m):
            wd=js(WORD); ok(wd==want,f'P10 {m}: "{wd}", not "{want}"'); js("()=>{document.querySelector('.g-word').hidden=true}")
        put([['brute',1,3],['brute',4,6]],['shoulder']); u=js("()=>C.S.hand[0].u"); card(0); tap(1,3); word('Too far','a monster out of reach'); pic('word'); tap(5,3); word('Nobody there','an empty square'); tap(4,3); word('Not on yourself','yourself'); tap(7,0); word('Rock in the way','a rock'); ok(js("()=>FIGHT.A.sel?.u")==u and len(js("()=>C.S.hand"))==1,'P10 the card is still chosen')
        put([['brute',3,3]],['shoulder'],"S.breath=0;S.free=0"); card(0); tap(3,3); word('No breath','no breath for the card'); ok(sel()=='card','P10 the card is still chosen'); card(0); tap(5,3); word('No breath','no breath to walk'); tap(7,6); word('Deep water','water')
        put([['brute',0,0]],[]); tap(0,6); word('Too far','a square too far'); press('undo'); word('Nothing to undo','undo'); press('drink'); word('Life is full','flask')
        slow(); press('end'); press('undo'); ok(js(WORD) in('They are still moving',),'P10 a button while they move: '+js(WORD)); idle(); errs('P10')
        # P8
        js("([h0,M])=>{h=h0;fight(M);}",[H['wall'],dict(tier=6,bio=0,packs=3,boss='b_crab',seed=11,n='The Drowned Mile')]); g.wait_for_timeout(500)
        for _ in range(12):
            if js("()=>!!FIGHT.onNext()"): break
            js("()=>FIGHT.press('end')"); idle()
        ok(js("()=>C.S.quiet&&!!FIGHT.onNext()"),'P8 a pack is next'); f0=js("()=>C.S.fights"); e,o=btn('end'),btn('on'); ok(o and (o[3]<=e[1]-4 or o[2]<=e[0]-4 or o[1]>=e[3]+4 or o[0]>=e[2]+4),f'P8 apart: End {e} and Wake {o}'); ok(o and o[0]>=0 and o[1]>=0 and o[2]<=w and o[3]<=h and o[3]-o[1]>=44,'P8 all of Wake is on the screen '+str(o)); pic('wake')
        press('end'); ok(js(WORD)=='Nobody is awake','P8 End says why it does nothing: '+js(WORD))
        for _ in range(4): g.touchscreen.tap((e[0]+e[2])/2,(e[1]+e[3])/2); g.keyboard.press('e')
        ok(js("()=>C.S.fights")==f0 and js("()=>C.S.quiet"),'P8 End and E wake nobody'); press('on'); idle(); ok(js("()=>C.S.fights")==f0+1,'P8 Wake them wakes them')
        # the last of them falls when the turn ends, and the finger goes on hammering where End turn is
        put([['husk',0,0,1]],[],"foe(0).st.poison=9;S.ps=S.ps.map(x=>x||0);"); f0=js("()=>C.S.fights"); e=btn('end')
        for _ in range(16): g.touchscreen.tap((e[0]+e[2])/2,(e[1]+e[3])/2); g.keyboard.press('e'); g.wait_for_timeout(110)
        idle(); ok(js("()=>C.S.quiet&&C.S.fights")==f0,'P8 hammering End turn woke a pack'); errs('P8'); print(z,'done'); g.close()
    b.close()
s.shutdown(); print(n,'checks',f'{bad} BAD' if bad else 'all well'); sys.exit(1 if bad else 0)
