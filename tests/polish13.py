"""The last screens of 13.0, with real taps. GP=8214 python3 tests/polish13.py [sizes=fold,bars,phone] [folder for pictures]
1 every square you can reach, under big figures, plates and pennants: the finger chooses the square, with Move open and with a card in hand. 2 blows on your helpers have no plate until he or they are touched, "Captain" hides beside plates.
5 the sheets of the Din and of a leader are short, the rest is behind More. 7 what Wake them does is drawn before it is pressed. 8 whoever hits you says in one line what it is made of. 3 the name of everybody in danger stands under the board, however much else there is to say. 11 Dot is out of the way of what is read"""
import sys,os
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0]=[G+'/studio/ten/tools',G+'/tests']; os.environ.setdefault('GP','8214')
import field as f, crowd_set
from playwright.sync_api import sync_playwright
WANT=(sys.argv[1] if len(sys.argv)>1 and sys.argv[1] else 'fold,bars,phone').split(','); OUT=sys.argv[2] if len(sys.argv)>2 else ''
if OUT: os.makedirs(OUT,exist_ok=True)
bad=n=0
def ok(c,m):
    global bad,n; n+=1
    if not c: bad+=1; print('  BAD',m,flush=True)
    return c
SET=crowd_set.SET
INFO="()=>document.querySelector('.g-info').innerText.replace(/\\s+/g,' ')"
# of every square that is lit or can be walked to: does a finger on it, in its middle and towards its corners, mean it
MISS="""(card)=>{const S=C.S,I=F.I,r=F.cv.getBoundingClientRect(),o=[];let k=0;const L=card?[...I.lit].map(q=>[Math.floor(q/F.wd),q%F.wd]):Object.values(FT.steps(S)).map(p=>[p.y,p.c]);for(const[y,c]of L){const m=F.at(y,c),a=F.at(y,c-1),b=F.at(y-1,c),w=Math.abs(m.x-a.x),h=Math.abs(m.y-b.y);for(const[u,v]of[[0,0],[-.3,-.25],[.3,-.25],[-.3,.25],[.3,.25]]){k++;const q=F.pickAt(m.x+u*w,m.y+v*h);if(!q||q[0]!==y||q[1]!==c)o.push([y-S.top,c,u,v,q&&q[0]-S.top,q&&q[1]])}}return[k,o]}"""
AT="([y,c])=>{const p=F.at(C.S.top+y,c),r=F.cv.getBoundingClientRect();return[p.x+r.left,p.y+r.top]}"
BIG=[['whaler',3,4,{'cap':1}],['brute',4,2],['brute',4,6],['acolyte',2,5],['archer',1,2],['bearer',5,5]]
CAP="const k=S.foes.filter(e=>!e.slp)[0];S.cmds=[{id:k.id,k:'ranks',pk:0}];k.foot=2;k.ways=[];"
with sync_playwright() as p:
    s=f.serve(); H=f.heroes(); b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for z in WANT:
        w,h=f.SIZES[z]; g=f.page(b,w,h); g.set_default_timeout(90000); js=g.evaluate
        def put(foes,hand=(),what='',at=(6,4)): js(SET,[foes,list(hand),what,list(at)]); g.wait_for_timeout(500)
        def pic(k):
            if OUT: js("()=>{F.skip=0}"); g.wait_for_timeout(900); g.screenshot(path=f'{OUT}/{z}_{k}.png')
        def tap(y,c): g.touchscreen.tap(*js(AT,[y,c]))
        def move(): js("()=>{const b=document.querySelector('[data-v=move]');if(b.getAttribute('aria-pressed')!=='true')b.click()}"); g.wait_for_timeout(300)
        js(f.START,[H['yard6'],dict(tier=6,bio=0,packs=2,boss='b_crab',seed=7,n='The Drowned Mile')]); g.wait_for_function("()=>F&&F.g&&!F.open"); f.idle(g)
        # 7
        q=js("()=>C.S.quiet&&{b:!!document.querySelector('.g-on'),p:F.I.path?.map(p=>p.join())||null,me:[C.S.me.y,C.S.me.c].join()}"); 
        for _ in range(6):
            if not q or q['b']: break
            js("()=>FIGHT.press('end')"); f.idle(g); q=js("()=>C.S.quiet&&{b:!!document.querySelector('.g-on'),p:F.I.path?.map(p=>p.join())||null,me:[C.S.me.y,C.S.me.c].join()}")
        if ok(q and q['b'] and q['p'] and len(q['p'])>1,f'{z}: the way to them is drawn: {q}'): pic('wake'); js("()=>FIGHT.press('on')"); f.idle(g); ok(js("()=>[C.S.me.y,C.S.me.c].join()") in q['p'],f'{z}: and it is the way he walks')
        # 1
        for name,foes,what,at in (('captain',BIG,CAP,(6,4)),('boss',[['b_brute',2,3],['brute',4,5],['whaler',1,6,{'cap':1}]],'',(5,3)),('far edge',[['whaler',1,3,{'cap':1}],['brute',1,5],['brute',2,1]],'',(3,3))):
            put(foes,['smoke','slip','lob'],what,at); js("()=>{C.S.me.g=400;C._a=null;C.n++;FIGHT.paint()}"); move(); k,o=js(MISS,0); ok(k>30 and not o,f'{z} {name}: {len(o)} of {k} spots mean something else {o[:4]}'); pic('move_'+name.replace(' ','_'))
            T=js("()=>Object.values(FT.steps(C.S)).filter(p=>[...F.V.values()].some(v=>!v.ally&&!v.dead&&v.y+v.h===p.y+1+(v.boss?1:1)&&Math.abs(v.c-p.c)<2||v.y===p.y+1&&v.c===p.c)).slice(0,6).map(p=>[p.y-C.S.top,p.c])")
            for y,c in T:
                js("()=>{FIGHT.A.sel=null;FIGHT.A.free=FIGHT.A.shut=0;FIGHT.paint()}"); move(); tap(y,c); q=js("()=>{const s=FIGHT.A.sel;return s&&[s.t,s.y-C.S.top,s.c]}"); ok(q==['sq',y,c],f'{z} {name}: a tap at {y},{c} meant {q}')
            js("()=>{FIGHT.A.sel=FIGHT.A.kind=null;FIGHT.paint();FIGHT.tapCard(C.S.hand[1].u)}"); g.wait_for_timeout(250); k,o=js(MISS,1); ok(k>0 and not o,f'{z} {name}: with a card in hand {len(o)} of {k} {o[:4]}')
        # 2
        PAL="S.pals.push({id:'p0',side:'us',pal:1,k:Object.keys(HIRES)[0],n:'Bram',y:S.top+5,c:1,s:1,hp:20,max:60,g:0,st:{},f:[-1,0],int:null,oaths:[]});"
        put([['husk',4,1],['husk',5,0],['whaler',2,2,{'cap':1}],['brute',5,5]],[],PAL+CAP.replace('[0]',"[2]")); q=js("()=>({to:[...F.I.sign].filter(([i,q])=>q.to==='pal'&&i[0]==='e').length,hit:C.ahead().hits.filter(h=>h.id==='p0').length,falls:F.I.sign.get('p0')?.v,fell:C.ahead().fell.includes('p0'),me:[...F.I.sign].filter(([i,q])=>q.to==='me').length})"); ok(q['hit']>0 and q['to']==0,f'{z}: no plates for blows on him {q}'); ok((q.get('falls')=='Falls')==q['fell'],f'{z}: one word if he falls {q}'); pic('helper')
        js("()=>FIGHT.tap(C.S.top+5,1)"); g.wait_for_timeout(300); ok(js("()=>[...F.I.sign].filter(([i,q])=>q.to==='pal'&&i[0]==='e').length")>0,f'{z}: touched, they are told in full')
        ok(js("()=>F.I.links.filter(l=>l.c==='me').every(l=>!F.I.sign.get(l.a)?.kept)||!!FIGHT.A.sel"),f'{z}: chains only from what gets through')
        # 8 and 5
        put([['husk',5,4,{'cap':1}],['husk',7,4],['husk',6,3]],[],CAP+"S.din=2;S.foes.filter(e=>!e.slp)[1].st.might=20;C.map.tier=S.w.tier=9;S.w.early=0;S.me.g=0;S.breath=0;S.moved=1;"); e=js("()=>document.querySelector('.g-end').innerText.replace(/\\s+/g,' ')"); pic('blows'); print('  ',z,'End turn:',e)
        tap(7,4); g.wait_for_timeout(300); t=js(INFO); m=js("()=>document.querySelector('.g-made')?.innerText"); ok(m and 'own blow' in m and 'Might 20' in m and 'the bells' in m,f'{z}: what it is made of: {m}'); print('  ',z,m); pic('made')
        ok(js("()=>{const m=document.querySelector('.g-made');if(!m)return false;const N=m.innerText.match(/\\u2212?\\d+/g).map(s=>+s.replace('\\u2212','-'));return N[0]===N.slice(1).reduce((a,b)=>a+b,0)}"),f'{z}: and it adds up')
        js("()=>{FIGHT.A.sel=null;FIGHT.paint()}"); tap(5,4); g.wait_for_timeout(300); hh=js("()=>document.querySelector('.g-info').scrollHeight"); ok(hh<270,f'{z}: the sheet of a captain is {hh} high'); ok(js("()=>!!document.querySelector('.g-ways')"),f'{z}: the rest is behind More'); pic('captain')
        js("()=>{FIGHT.A.sel=null;FIGHT.paint();FIGHT.press('din')}"); g.wait_for_timeout(300); q=js("()=>({h:document.querySelector('.g-info').scrollHeight,w:document.querySelector('.g-info').innerText.split(/\\s+/).length,p:document.querySelectorAll('.g-dpic i').length})"); ok(q['w']<62 and q['h']<190 and q['p']==4,f'{z}: the sheet of the Din {q}'); pic('din'); js("()=>document.querySelector('.g-ways').click()"); g.wait_for_timeout(200); ok('swallows' in js(INFO),f'{z}: and the rest'); pic('din_more')
        # 4
        js("()=>{FIGHT.A.sel=null;FIGHT.A.more=null}"); put([['husk',5,4],['husk',4,3]],[],"C.map.tier=S.w.tier=9;S.w.early=0;S.din=4;S.rise={y:S.me.y,c:S.me.c};S.free=1;S.breath=3;S.me.g=0;"); t=js(INFO); o=js("()=>FT.wayOut(C.S)"); ok('Out from here: ' in t if o['cost'] else 'for nothing' in t,f'{z}: the way out {o}: {t[:160]}'); pic('maw')
        js("()=>{C.S.breath=0;C.n++;C._a=null;FIGHT.paint()}"); t=js(INFO); ok('cannot walk out' in t or 'cannot get out' in t,f'{z}: no way out {t[:160]}')
        # second list. A: yours who die by the card itself, first of all
        BURST="C.map.tier=S.w.tier=6;S.foes.filter(e=>!e.slp).forEach(e=>{e.hp=1;e.tr='burst'});"
        js("()=>{FIGHT.A.sel=FIGHT.A.more=null}"); put([['husk',5,2],['husk',5,3]],['smoke','lob'],PAL.replace('hp:20','hp:3').replace("+5,c:1","+5,c:4")+BURST); q=js("()=>{const S=C.S,i=S.hand.findIndex(k=>k.id==='lob');FIGHT.tapCard(S.hand[i].u);FIGHT.tap(S.top+5,3);const N=FIGHT.A.pre?.N;return{t:document.querySelector('.g-info').innerText.replace(/\\s+/g,' '),dead:!!N&&!(N.pals.find(p=>p.id==='p0')?.hp>0)}}"); ok(q['dead'],f'{z}: he dies by it {q}'); ok('falls at once' in q['t'] and 'no longer falls' not in q['t'],f'{z}: said: {q}'); ok(q['t'].replace('Emberlob','').strip().startswith('Bram falls at once'),f'{z}: and first: {q}'); print('  ',z,q['t'][:170]); pic('burst')
        # B: worse than before, by how much and by whom
        js("()=>{FIGHT.A.sel=null}"); put([['husk',5,4],['hound',0,0]],[],"S.me.hp=9;S.me.g=0;"); q=js("()=>{const S=C.S,a=FT.ahead(S),N=FT.copy(S);N.me.hp=5;const b=JSON.parse(JSON.stringify({hits:a.hits,dead:1,me:9}));b.hits.push({by:FT.awake(S)[1].id,id:'me',d:18,g:0});b.N=a.N;const L=[FIGHT.costsT(a,b),FIGHT.costsT({...a,dead:false,hits:[],me:0},b),FIGHT.costsT(a,a)];return{L,dead:a.dead,by:a.hits.reduce((s,h)=>s+h.d-h.g,0)-9}}"); ok(q['dead'],f'{z}: he falls {q}'); a,bb,cc=q['L']; ok(f"fall by {q['by']+18}, not {q['by']}: the Tidehound reaches you now" in a,f'{z}: {a}'); ok('you fall by' in bb and 'reach you now' in bb,f'{z}: {bb}'); ok(f"still fall by {q['by']}" in cc and 'strikes last' in cc,f'{z}: {cc}'); print('  ',z,a)
        # a step that kills him: said, and the board still answers
        js("()=>{FIGHT.A.sel=null}"); put([['husk',0,0]],[],"S.me.hp=3;S.me.st={bleed:9};S.me.raw=null;S.me.g=0;"); js("()=>FIGHT.tap(C.S.top+7,4)"); t=js(INFO); ok('You fall by this, to Bleed' in t,f'{z}: a step that kills him: {t[:120]}')
        # C: the wreck, both of its rooms, on every row it can stand on
        for room in(0,1):
            js("([h0,M])=>{h=h0;OVER=null;fight(M)}",[H['yard6'],dict(tier=6,bio=0,packs=0,boss='b_crab',aim='strip',aimroom=room,seed=7,n='The Drowned Mile')]); g.wait_for_function("()=>F&&F.g&&!F.open&&!FIGHT.A.busy"); f.wake(g); js("()=>{F.skip=0}")
            q=js("""()=>{const o=[],S=C.S,W=S.aim.at,x=F.x,on=(y,c)=>W.some(p=>p.y===y&&p.c===c),near=[];S.foes=S.foes.filter(e=>e.slp);S.waves=[];for(const p of W)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const y=p.y+a,c=p.c+b;if(!on(y,c)&&FT.on(S,y,c)&&!FT.wall(S,y,c)&&!FT.wet(S,y,c)&&!near.some(q=>q[0]===y&&q[1]===c))near.push([y,c])}
              S.foes.push(FT.foe(S,'brute',S.top,0,{pk:0}));for(const e of FT.awake(S))FT.next(S,e);
              for(const[y,c]of near){S.me.y=y;S.me.c=c;C._a=null;C.n++;S.ev.length=0;FIGHT.A.sel=FIGHT.A.kind=null;F.rest(FIGHT.view());FIGHT.paint();const b=F.aimBox(x,F.big_())[0],e=document.querySelector('.g-end').innerText,t=document.querySelector('.g-info').innerText;if(!b)o.push([y,c,'no words']);else{const r=F.at(...b.at),w=r.s;if(!on(...b.at)||b.x0<r.x-w*.5||b.x1>r.x+w*.5||b.y0<r.y-w*.5||b.y1>r.y+w*.5)o.push([y,c,b.at,'not inside its square'])}if(!/ot on the wreck/.test(e))o.push([y,c,e]);if(!/beside the wreck, not on it/.test(t))o.push([y,c,t])}
              S.me.y=W[0].y;S.me.c=W[0].c;C._a=null;C.n++;F.rest(FIGHT.view());FIGHT.paint();const e=document.querySelector('.g-end').innerText;if(/ot on the wreck/.test(e))o.push(['on it',e]);S.me.y=near[near.length-1][0];S.me.c=near[near.length-1][1];C._a=null;C.n++;F.rest(FIGHT.view());FIGHT.paint();return{o,n:near.length,e:document.querySelector('.g-end').innerText.replace(/\\s+/g,' ')}}"""); ok(q['n']>3 and not q['o'],f"{z}: the wreck, room {room}: {q['o'][:3]}"); pic(f'wreck{room}'); print('  ',z,q['n'],q['e'])
        g.close()
    b.close()
# 3 and 11: the whole page, with everybody there is
import town; town.PORT=int(os.environ['GP'])+20; from town import Town
for z in WANT:
    w,h=f.SIZES[z]
    with Town(w,h,bot=False) as t:
        g=t.g; t.new('reaver',"h.lvl=12;h.st.maps=9;h.maxTier=6;h.sea=2;h.done={m0:1,m1:1,m3:2,m4:2};h.cp=2;h.cards0=[];h.hired={bram:1};h.hand='bram';h.gd={v:10,r:{},d:{},off:1};h.deck=GEAR.cardsOf(h.cls,12).slice(0,GEAR.places(12));"); g.wait_for_timeout(400)
        t.js("()=>{uSkip();if(!$('ov').hidden)shut();const M=EG.build(h,{chart:{id:7,cid:'m4',t:6,r:0,m:[],aim:null}});M.aim=null;M.seed=5;M.soul='hetty';mapGo(M);DB.spd=3}")
        g.wait_for_function("()=>C&&!$('fight').hidden&&F&&F.g&&!F.open&&!FIGHT.A.busy",timeout=90000)
        for _ in range(14):
            if t.js("()=>!!C.S.soul"): break
            t.js("()=>C.S.quiet&&FIGHT.press('on')"); g.wait_for_function("()=>!FIGHT.A.busy",timeout=60000)
        # one after another in the worst case: burning and poisoned, bells, the hand about to fall, more on the way
        r=t.js("""()=>{const o=[],S=C.S,s=S.soul,I=document.querySelector('.g-info'),put=(id,left)=>{s.id=id;s.st='wait';s.t=left;S.din=2;S.w.tier=9;S.w.early=0;S.me.g=0;S.me.st={burn:9,poison:7,bleed:3};for(const p of S.pals)p.hp=1;S.waves=[{t:S.turn+1,ks:['husk','husk'],pk:0,x:1,bx:1,L:null}];C._a=null;C.n++;FIGHT.A.sel=FIGHT.A.kind=null;I._h=null;FIGHT.paint()};for(const p of PEOPLE.list)for(const left of[3,2,1]){put(p.id,left);const x=I.querySelector('.g-soul')?.innerText||'';if(!x.includes(p.n)||!/Stand next to (her|him)/.test(x)||/^[\\s,]/.test(x.trim()))o.push(p.n+' '+left+': '+x);const all=I.innerText.replace(/\\s+/g,' ');if(/(^|[.:] ?),|: ?$/.test(all.trim()))o.push('a broken line: '+all)}return{o,n:PEOPLE.list.length,last:I.innerText.replace(/\\s+/g,' '),cls:I.className}}"""); ok(r['n']==24 and not r['o'],f"{z}: names {r['o'][:3]}"); print('  ',z,r['last'][:200],r['cls'])
        if OUT: g.wait_for_timeout(700); g.screenshot(path=f'{OUT}/{z}_soul.png')
        # Dot
        t.js("()=>{h.gd.off=0;C.S.soul=null;C.S.me.st={};C._a=null;C.n++;FIGHT.paint()}"); g.wait_for_timeout(300); t.js("()=>GUIDE.dot('<b>Too much to read?</b> The eye at the top shows less.')"); g.wait_for_timeout(3000)
        LAP="""()=>{const c=document.querySelector('.gd-gc'),b=document.getElementById('gd');if(b.hidden||b.style.visibility==='hidden')return 0;const r=c.getBoundingClientRect(),o=F.cv.getBoundingClientRect();let n=0;for(const x of F.sl?.L||[]){const l=Math.max(0,Math.min(x.x1+o.left,r.right)-Math.max(x.x0+o.left,r.left))*Math.max(0,Math.min(x.y1+o.top,r.bottom)-Math.max(x.y0+o.top,r.top));n+=l}const I=document.querySelector('.g-info').getBoundingClientRect();return Math.round(n+Math.max(0,Math.min(I.right,r.right)-Math.max(I.left,r.left))*Math.max(0,Math.min(I.bottom,r.bottom)-Math.max(I.top,r.top)))}"""
        q=t.js(LAP); ok(q<300,f'{z}: Dot lies over what is read: {q} '+str(t.js("()=>JSON.stringify([document.querySelector('.gd-gc').getBoundingClientRect(),(F.sl?.L||[]).map(x=>[x.x0|0,x.y0|0,x.x1|0,x.y1|0,x.mine?'you':x.u?.v.ty]),document.querySelector('.g-info').getBoundingClientRect(),F.cv.getBoundingClientRect()])")))
        if OUT: g.screenshot(path=f'{OUT}/{z}_dot.png')
        t.js("()=>{const e=FT.awake(C.S)[0];FIGHT.tap(e.y,e.c)}"); g.wait_for_timeout(400); q=t.js(LAP); ok(q<300,f'{z}: and once somebody is touched: {q}')
        if OUT: g.screenshot(path=f'{OUT}/{z}_dot2.png')
print(n,'looked at,',bad,'failed'); sys.exit(1 if bad else 0)
