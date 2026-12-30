"""Companies on the fight's screen (12.0): who they are and what their captain has ordered, kegs, oil, shallows, hatches, one held down, a captain falling, somebody caught between. GP=8210 python3 tests/companies.py [folder for pictures] [sizes=bars,fold,phone,side]
Checks: no error, nothing over the line along the top, no sign over the order's plate, every square of the board can be touched, and that what the screen says is what the rules say."""
import sys,os
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools'); os.environ.setdefault('GP','8210')
import field as f
from playwright.sync_api import sync_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else ''; WANT=(sys.argv[2] if len(sys.argv)>2 else 'bars,fold,phone,side').split(','); ONLY=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
if OUT: os.makedirs(OUT,exist_ok=True)
bad=0; n=0
def ok(c,m):
    global bad,n
    n+=1
    if not c: bad+=1; print('  BAD',m)
# ground by hand, ten rows of nine: . open, # rock, ~ deep, o oil, w shallows, H hatch, K keg. Then who stands where, and what else
SET="""([rows,foes,o])=>{const S=C.S,w=S.w,T=S.top;Object.assign(FIGHT.A,{late:null,sel:null,sure:null,kind:null,free:0,shut:0,hov:null,pre:null});w.hatch=[];w.things=[];w.kegs=[];S.foes=[];S.pals=[];S.fire={};S.waves=[];S.cmds=[];
 rows.forEach((r,y)=>[...r].forEach((ch,c)=>{w.g[T+y][c]={'#':1,'~':2,o:3,w:4}[ch]||0;if(ch==='H')w.hatch.push([T+y,c]);if(ch==='K')S.foes.push(FT.foe(S,'keg',T+y,c));}));
 S.me.y=T+o.me[0];S.me.c=o.me[1];S.me.hp=Math.round(S.me.max*(o.hp||1));S.me.g=0;S.me.st={};S.clear=0;S.quiet=0;S.turn=2;S.breath=3;S.free=2;S.over=null;S.order=null;S.aim=null;S.graves=[];S.struck=0;S.soul=null;
 const pk=0;w.packs[0]={...w.packs[0],name:o.n||'The Shield Wall',order:o.order||null,boss:0,waves:[]};S.ps=S.ps.map(()=>0);S.ps[0]=2;
 foes.forEach(([k,y,c,q])=>{const e=FT.foe(S,k,T+y,c,{pk,...q});if(q?.hp)e.hp=q.hp;if(o.slp)e.slp=1;S.foes.push(e);e.f=FT.way(e,S.me);if(!o.slp)FT.next(S,e);});const cap=S.foes.find(e=>e.cap);if(cap)cap.of=foes.length;if(cap&&o.order&&!o.slp)S.cmds=[{k:o.order,id:cap.id,pk}];S.n0=9;
 for(const[y,c,k,held]of o.wave||[])S.waves.push({t:S.turn+1,pk,ks:[k],L:[{p:[T+y,c],k,...(held?{held}:{})}]});
 if(o.hand){S.hand=o.hand.map((id,i)=>({id,u:900+i+(C.n%50)*20}));for(const id of o.hand)S.K.cards[id]??=FT.make(id);}
 C.past=[];C._a=null;C.n++;S.ev.length=0;F.q.length=0;F.wait=0;
 F.start({units:[S.me,...S.pals,...S.foes].filter(u=>u.hp>0).map(FIGHT.unitOf),top:T,left:S.col,fire:{},things:[],hatch:w.hatch,bio:Math.min(5,o.bio||0),look:o.bio||0,cls:S.K.cls,h:w.h,g:w.g,w:w.w,pre:[]});FIGHT.A.busy=false;document.getElementById('fight').classList.remove('g-busy');FIGHT.hand();FIGHT.paint();}"""
OPEN=['.........']*10
YARD=['.........','.#..H..#.','.........','..oo.....','..oooK...','...oo.ww.','.....www.','.........','.H.....H.','.........']
SHIELD=[['crab',2,3],['crab',2,4],['crab',2,5],['archer',0,2],['husk',4,7],['hound',5,1],['whaler',0,4,{'cap':1,'purse':120}]]
# nothing may lie over the line along the top, and the plate, the name and the buttons there not over each other
TOP="""()=>{const t=document.querySelector('.g-top').getBoundingClientRect(),v=e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).display!=='none'?r:null},o=[],L=[...document.querySelectorAll('.g-top>*,.g-ord')].filter(e=>v(e)&&!(e.classList.contains('g-eye')&&document.getElementById('fight').classList.contains('g-short'))&&!(e.classList.contains('g-cmd'))&&!(e.classList.contains('g-way')&&!e.children.length));
 for(const a of L){const r=v(a);if(r.left<-1||r.right>t.right+1||r.top<t.top-3||r.bottom>t.bottom+3)o.push(a.className+' out of the line '+[r.left,r.top,r.right,r.bottom].map(Math.round));for(const b of L)if(a!==b&&!a.contains(b)&&!b.contains(a)){const q=v(b);if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1.5&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1.5)o.push(a.className+' over '+b.className)}}
 const cv=F.cv.getBoundingClientRect(),lim=t.bottom-cv.top;if(!document.getElementById('fight').classList.contains('g-short'))for(const q of F.sl?.L||[])if(q.y0<lim-9)o.push('a sign over the line '+Math.round(q.y0)+' '+Math.round(lim));for(const e of document.querySelectorAll('.g-info,.g-hand .g-card'))if(!document.getElementById('fight').classList.contains('g-side')&&!document.getElementById('fight').classList.contains('g-wide')){const r=v(e);if(r&&r.top<t.bottom-1)o.push(e.className+' over the line')}return[...new Set(o)]}"""
# a finger in the middle of every square of the board means that square, or whoever stands on it or over it
HIT="()=>{const S=C.S,o=[];for(let y=0;y<S.w.rows;y++)for(let c=0;c<FT.cols(S);c++){const p=F.at(S.top+y,c),q=F.pickAt(p.x,p.y),u=q&&FT.at(S,...q);if(!q||(!(q[0]===S.top+y&&q[1]===c)&&!u))o.push([y,c,q])}const w=F.at(S.top+9,8).s,h=F.geo.yr(5.5)-F.geo.yr(4.5);return[o,Math.round(w),Math.round(h),Math.round(F.geo.xr(0,10)),Math.round(F.geo.xr(9,10))]}"
INFO="()=>document.querySelector('.g-info').innerText.replace(/\\s+/g,' ')"
def main():
    H=f.heroes(); s=f.serve()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for z in WANT:
            w,h=f.SIZES[z]; g=f.page(b,w,h); js=g.evaluate
            def pic(k):
                if OUT: js("()=>{F.skip=0;window._f=F.fr}"); g.wait_for_function("()=>F.fr>_f+3&&!F.pre.length",timeout=90000); g.wait_for_timeout(250); g.screenshot(path=f'{OUT}/{z}_{k}.png'); js("()=>{F.skip=1}")
            def put(k,rows,foes,**o):
                js(SET,[rows,foes,o]); f.ready(g); js("()=>{F.skip=1}"); g.wait_for_function("()=>[...F.V.values()].every(v=>v.in>=1)",timeout=60000); g.wait_for_timeout(200); check(k)
            def check(k):
                t=js(TOP); ok(not t,f'{z} {k}: {t}'); e=js("()=>ERR.splice(0)"); ok(not e,f'{z} {k}: '+' | '.join(e)[:500])
            def go(k): return not ONLY or k in ONLY
            js(f.START,[H['yard6'],dict(tier=6,bio=0,packs=2,boss='b_crab',seed=7,n='The Drowned Mile'),0]); f.ready(g); js("()=>{DB.spd=1;F.speed=1}")
            if go('kegs'):
                put('kegs',YARD,SHIELD,me=[7,4],order='ranks',wave=[[1,4,'husk']]); r=js(HIT); ok(not r[0],f'{z}: squares a finger does not find {r[0]}'); ok(r[3]>=0 and r[4]<=w,f'{z}: the board is cut off'); print(z,'a square is',r[1],'by',r[2],'the board from',r[3],'to',r[4]); pic('kegs')
                ok(js("()=>document.querySelector('.g-ord b').textContent")=='Close Ranks',f'{z}: the plate names the order'); js("()=>document.querySelector('.g-ord').click()"); t=js(INFO); ok('takes a third less' in t and 'Shove them apart' in t and '120 salt' in t and '240' in t,f'{z}: a tap on it explains: {t}'); check('order'); pic('order')
                js("()=>{const e=C.S.foes.find(e=>e.cap);FIGHT.A.sel=null;FIGHT.tap(e.y,e.c)}"); t=js(INFO); ok('Captain. Close Ranks' in t,f'{z}: the captain says so too: {t}')
                js("()=>{const e=C.S.foes.find(e=>e.prop);FIGHT.A.sel=null;FIGHT.tap(e.y,e.c)}"); t=js(INFO); ok('Goes off when anything hits it' in t,f'{z}: a keg: {t}'); pic('keg')
                for y,c,want in ((3,2,'Oil.'),(6,6,'Shallows.'),(8,1,'Hatch.')): js("([y,c])=>{FIGHT.A.sel=null;FIGHT.tap(C.S.top+y,c)}",[y,c]); t=js(INFO); ok(want in t,f'{z}: {want} {t}')
                js("()=>{FIGHT.A.sel=null;const S=C.S;S.hand=[{id:'false_',u:77}];S.K.cards.false_??=FT.make('false_');FIGHT.paint()}")
            if go('plate'):
                # the whole name of every order fits, with the company's turn and the buttons beside it
                put('plate',YARD,SHIELD,me=[7,4],order='more')
                for k in js("()=>Object.keys(ORDERS)"):
                    js("k=>{C.S.cmds=[{...C.S.cmds[0],k}];C._a=null;C.n++;FIGHT.paint()}",k); check('plate '+k); ok(js("()=>{const b=document.querySelector('.g-ord b');return b.scrollWidth<=b.clientWidth+1&&b.clientWidth>0}"),f'{z}: the plate cuts {k}')
                    # and the one he gives next, while the first still holds
                    if js("k=>!!ORDERS[k].act",k): js("k=>{C.S.cmds=[{...C.S.cmds[0],k:'more',then:k}];C._a=null;C.n++;FIGHT.A.sel=null;FIGHT.paint()}",k); check('next '+k); ok(js("()=>{const b=document.querySelector('.g-ord b');return b.scrollWidth<=b.clientWidth+1&&b.clientWidth>0}"),f'{z}: the plate cuts Next {k}'); t=js(INFO); ok('Half of them are down' in t and js("k=>ORDERS[k].n",k) in t,f'{z}: said under the board: {t}'); pic('next_'+k); js("()=>document.querySelector('.g-ord').click()"); t=js(INFO); ok('More to Come' in t and 'Next turn his order is' in t and 'It holds while' not in t,f'{z}: the plate says both: {t}')
            if go('second'):
                # half of them down: said, and a turn later it is there, on the plate and in the rules
                put('second',OPEN,[['whaler',0,4,{'cap':1,'purse':120}],['husk',2,3],['husk',2,5],['crab',3,7]],me=[8,4],order='ranks',hand=['shoulder']); js("()=>{const S=C.S;S.w.packs[0].act='all';S.foes.find(e=>e.cap).of=9;window._L=S.me.max;S.me.hp=S.me.max=9999;S.nodin=1;window.EV=[];const r=F.run;F.run=function(q){EV.push(q.t);return r.call(this,q)};F.speed=1;FIGHT.A.free=0;FIGHT.endTurn()}"); g.wait_for_function("()=>EV.includes('told')",timeout=90000); f.idle(g); ok(js("()=>C.S.cmds[0].then==='all'&&!!document.querySelector('.g-ord.soon')"),f'{z}: told'); check('told'); pic('told')
                js("()=>{F.speed=1;F.skip=0;FIGHT.A.free=0;FIGHT.endTurn();if(FIGHT.A.sure&&!FIGHT.A.busy){FIGHT.A.sure.t=0;FIGHT.endTurn()}}"); g.wait_for_function("()=>EV.includes('act')&&F.co&&F.co.t>.3",timeout=90000); ok(js("()=>F.co.n==='All at Once'"),f'{z}: the banner')
                if OUT: g.screenshot(path=f'{OUT}/{z}_act.png')
                f.idle(g); ok(js("()=>C.S.cmds[0].k==='all'&&document.querySelector('.g-ord b').textContent==='All at Once'&&!document.querySelector('.g-ord.soon')"),f'{z}: it holds'); js("()=>{F.skip=1}"); check('second'); t=js(INFO); ok('All at Once' in t,f'{z}: what it means is said: {t}'); pic('second'); js("()=>{const S=C.S;S.me.max=S.me.hp=_L;S.nodin=0;for(const e of S.foes)e.st={}}")
            if go('seep'):
                # Poison in the shallows: whoever stands in the same water has as much, on the screen as in the rules
                put('seep',YARD,[['husk',5,6],['husk',6,7],['husk',1,1]],me=[8,4]); js("()=>{const S=C.S;S.nodin=1;window._L=S.me.max;S.me.hp=S.me.max=9999;S.foes=S.foes.filter(e=>!e.prop);for(const e of S.foes){e.mv=0;e.hp=e.max=9999}S.foes[0].st.poison=40;window.EV=[];const r=F.run;F.run=function(q){EV.push(q.t);return r.call(this,q)};F.speed=1;F.skip=0;FIGHT.A.free=0;FIGHT.endTurn()}"); g.wait_for_function("()=>EV.includes('seep')",timeout=90000); f.idle(g); ok(js("()=>(L=>L[0].st.poison>0&&L[0].st.poison===L[1].st.poison&&!L[2].st.poison)(C.S.foes)"),f'{z}: the same water'); js("()=>{F.skip=1}"); check('seep'); pic('seep'); js("()=>{const S=C.S;S.me.max=S.me.hp=_L;S.nodin=0;for(const e of S.foes)e.st={}}")
            if go('eye'):
                # detailed and simple: the eye at the top; what is touched is told in full either way; and an open shore's warning fits beside the plate
                put('eye',YARD,SHIELD,me=[5,4],order='more'); d=js("()=>[FIGHT.A.I.figs,[...FIGHT.A.I.sign.values()].filter(s=>!s.to).length]"); js("()=>document.querySelector('.g-eye').click()"); t=js("()=>[FIGHT.A.I.figs,[...FIGHT.A.I.sign.values()].filter(s=>!s.to).length,!!FIGHT.A.I.ground,document.querySelector('.g-word').textContent]"); ok(d[0] and t==[False,0,True,'Simple'],f'{z}: the eye {d} {t}'); check('simple'); pic('simple')
                js("()=>{const g=FIGHT.A.I.ground.L.find(q=>!q.own&&q.k==='hurt');FIGHT.tap(g.y,g.c)}"); ok(js("()=>/^Here: .*Stay: /.test(FIGHT.A.I.say.s[0])&&FIGHT.A.I.links.length>0"),f'{z}: a touch is told in full'); js("()=>{FIGHT.A.sel=null;document.querySelector('.g-eye').click()}")
                js("()=>{const w=document.querySelector('.g-way');w._h='';w.innerHTML='<span class=\"g-uns\">12<i> things lost if you fall</i><em> at risk</em></span>'}"); check('at risk'); js("()=>{document.querySelector('.g-way')._h=''}")
            if go('fire'):
                # fire aimed at oil shows all of it; a keg hit shows how far it reaches
                put('fire',YARD,SHIELD,me=[6,3],order='ranks',hand=['runfire','shoulder']); js("()=>{const S=C.S;let b=null;S.hand.forEach((k,i)=>FT.aims(S,i).forEach(a=>{const N=FT.copy(S);N.ev=[];FT.play(N,i,a);const v=Object.keys(N.fire).length;if(!b||v>b[0])b=[v,k.u,a]}));window.B=b;FIGHT.tapCard(b[1]);b[2].self||FIGHT.tap(b[2].y,b[2].c)}"); a,c=js("()=>[B[0],(FIGHT.A.I.burn||[]).length]"); ok(a==c,f'{z}: {a} squares would burn, {c} are shown'); pic('fire')
            if go('wake'):
                put('asleep',YARD,SHIELD,me=[9,4],order='ranks',slp=1); js("()=>{const S=C.S;S.quiet=1;S.turn=0;S.cmds=[];S.ps[0]=1;C._a=null;C.n++;FIGHT.paint();FIGHT.hand()}"); pic('asleep')
                js("()=>{F.speed=1;const S=C.S;FT.wake(S,0,'near');FIGHT.act(()=>{})}"); g.wait_for_function("()=>F.co&&F.co.t>.7",timeout=60000); ok(js("()=>F.co.n==='The Shield Wall'&&F.co.o==='Close Ranks'"),f'{z}: the banner'); js("()=>{F.nap=1;F.nap0=F.step;}"); check('woken')
                if OUT: js("()=>{F.nap=0;F.co.t=.7;F.co.d=9;F.skip=0;window._f=F.fr}"); g.wait_for_function("()=>F.fr>_f+3",timeout=60000); g.screenshot(path=f'{OUT}/{z}_woken.png')
                js("()=>{F.nap=0;if(F.co)F.co.d=1}"); f.idle(g); check('woken, after')
            if go('held'):
                put('held',YARD,SHIELD[:4]+[['whaler',0,4,{'cap':1}]],me=[8,1],order='more',wave=[[8,1,'husk',1],[8,7,'hound']]); ok(js("()=>FIGHT.A.I.hats.filter(h=>h.us).length")==1,f'{z}: held down'); t=js(INFO); ok('1 more arrives' in t and '1 held down' in t,f'{z}: one comes and one is held: {t}'+str(js("()=>FIGHT.A.I.hats"))); pic('held')
            if go('between'):
                put('between',OPEN,[['husk',5,3],['husk',5,5],['brute',2,4],['archer',0,4]],me=[5,4],hp=1); a=js("()=>FIGHT.A.I.pin.length"); ok(a>=1,f'{z}: caught between'); ok('Caught between' in js(INFO),f'{z}: said: '+js(INFO)); pic('between')
                js("()=>{const e=C.S.foes[0];FIGHT.tap(e.y,e.c)}"); t=js(INFO); ok('caught between two' in t,f'{z}: he says so: {t}'); pic('between_foe')
            if go('boss'):
                # a boss with his household: a wide slam is said as the diamond it is
                put('boss',OPEN,[['b_crab',1,3,{}],['crab',1,1],['crab',1,7]],me=[6,4]); js("()=>{const S=C.S,e=S.foes.find(e=>e.boss),b=FT.loop(e).find(b=>b.k==='slam');e.int={...b,n:1,d:FT.amount?Math.round(b.d*S.B):b.d,at:[S.me.y,S.me.c]};C._a=null;C.n++;FIGHT.paint();FIGHT.tap(e.y,e.c)}"); t=js(INFO); ok('red diamond, 2 squares out' in t,f'{z}: {t}'); ok(js("()=>FT.blowCells(C.S,C.S.foes.find(e=>e.boss)).length")==13,f'{z}: thirteen squares'); check('boss'); pic('boss')
            if go('close'):
                put('close',OPEN,[['husk',1,3],['archer',0,5]],me=[8,4]); js("()=>{const e=C.S.foes[1];FIGHT.tap(e.y,e.c)}"); t=js(INFO); ok('Close in' in t,f'{z}: {t}')
            if go('broke'):
                put('broke',YARD,SHIELD[:6]+[['whaler',6,4,{'cap':1,'purse':120,'hp':1}]],me=[7,4],order='grudge',hand=['shoulder','shoulder']); js("()=>{F.speed=1;const S=C.S,e=S.foes.find(e=>e.cap);for(let i=0;i<2;i++){const a=FT.aims(S,i).find(a=>a.id===e.id||a.cells.some(p=>p[0]===e.y&&p[1]===e.c));if(a){window._b=0;const r=F.run;F.run=function(q){if(q.t==='broke')window._b=1;return r.call(this,q)};return FIGHT.playCard(S.hand[i].u,a)}}}")
                g.wait_for_function("()=>window._b&&F.B",timeout=90000)
                if OUT: js("()=>{F.skip=0;F.B.d=9;window._f=F.fr}"); g.wait_for_function("()=>F.fr>_f+4",timeout=60000); g.screenshot(path=f'{OUT}/{z}_broke.png'); js("()=>{F.B&&(F.B.d=1)}")
                f.idle(g); ok(js("()=>!C.S.cmds.length&&FT.awake(C.S).every(e=>e.st.weak>0)"),f'{z}: Weakened'); g.wait_for_timeout(1100); ok(js("()=>!document.querySelector('.g-ord')"),f'{z}: the plate is gone'); check('broke')
            if go('lit'):
                # a burning keg says that it goes off when the turn ends, and for how much if you stand by it; then a company is beaten and gives some life back
                put('lit',OPEN[:5]+['.........','....K....']+OPEN[:3],[['husk',5,5,{'hp':1}]],me=[7,4]); js("()=>{C.S.foes.find(e=>e.prop).lit=1;C._a=null;C.n++;F.rest({units:[C.S.me,...C.S.foes].map(FIGHT.unitOf),top:C.S.top,left:C.S.col,fire:{}});FIGHT.paint()}"); t=js("()=>{const S=C.S,k=S.foes.find(e=>e.prop),s=FIGHT.A.I.sign.get(k.id);return[s?.v,s?.n||0,C.ahead().hits.filter(h=>h.by===k.id&&h.id==='me').reduce((a,h)=>a+h.d,0)]}"); ok(t[0]=='Goes off' and t[1]==t[2]>0,f'{z}: a lit keg {t}'); check('lit'); pic('lit')
                js("()=>{window.HL=[];const r=F.run;F.run=function(q){if(q.mend){for(const n of F.N)n.d=0;HL.push(q.n)};return r.call(this,q)};C.S.w.mend=T10.mend;F.speed=1;FIGHT.A.free=0;FIGHT.endTurn()}"); g.wait_for_function("()=>HL.length",timeout=90000)
                if OUT: js("()=>{F.skip=0;window._f=F.fr;for(const n of F.N)n.d=9}"); g.wait_for_function("()=>F.fr>_f+3",timeout=60000); g.screenshot(path=f'{OUT}/{z}_mend.png'); js("()=>{for(const n of F.N)n.d=1;F.skip=1}")
                ok(js("()=>HL[0]===Math.round(C.S.me.max*T10.mend)"),f'{z}: what it gives back '+str(js("()=>[HL,C.S.me.max,C.S.me.hp]"))); f.idle(g); ok(js("()=>C.S.quiet"),f'{z}: and it is quiet'); check('mend')
            if go('salt'):
                # a small find is never counted as nothing
                put('salt',OPEN,[['husk',1,3]],me=[6,4]); js("()=>{F.skip=0;F.send([{t:'loot',what:{k:'salt',n:3},s:'Salt',n:3,z:1,ks:['item/x_salt'],y:C.S.me.y,c:C.S.me.c}]);window.WD=[];window.WI=setInterval(()=>F.sum?.s&&!WD.includes(F.sum.s)&&WD.push(F.sum.s),8)}"); g.wait_for_function("()=>WD.includes('+3 salt')",timeout=60000); ok(not js("()=>WD.includes('+0 salt')"),f'{z}: +0 salt'); js("()=>{clearInterval(WI);F.skip=1}"); f.idle(g)
            if go('boom'):
                # a keg that is hit is gone, and the picture agrees with the rules
                put('boom',YARD,SHIELD,me=[5,5],order='pile',hand=['shoulder']); js("()=>{const S=C.S,e=S.foes.find(e=>e.prop),a=FT.aims(S,0).find(a=>a.id===e.id||a.cells.some(p=>p[0]===e.y&&p[1]===e.c));window.HAS=!!a;if(a)FIGHT.playCard(S.hand[0].u,a)}"); ok(js("()=>HAS"),f'{z}: a card may be aimed at a keg'); f.idle(g); ok(js("()=>!C.S.foes.some(e=>e.prop&&e.hp>0)&&![...F.V.values()].some(v=>v.ty==='keg')"),f'{z}: it has gone off'); check('boom')
            g.close()
        b.close()
    s.shutdown(); print(n,'checks',f'{bad} BAD' if bad else 'all well'); sys.exit(1 if bad else 0)
if __name__=='__main__': main()
