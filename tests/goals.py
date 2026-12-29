"""The charts without a boss, and who leads a company, on the fight's screen (12.1). GP=8210 python3 tests/goals.py [folder for pictures] [sizes=bars,fold,phone,side,tablet,wide]
Staged states of the winch, the wreck and the runner: the plate at the top, the words on the thing, the line under the board and End turn must all say what the rules then do; the count goes up on the screen as it does in the rules; nothing lies over the line along the top; a win and an escape end the map; no picture is black.
Then a captain: his plate, his base, the sign of his order beside the life of each of his people when it is read."""
import sys,os,io
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0]=[G+'/studio/ten/tools',G+'/tests']; os.environ.setdefault('GP','8210')
import field as f, companies as co
from PIL import Image,ImageStat
from playwright.sync_api import sync_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else ''; WANT=(sys.argv[2] if len(sys.argv)>2 else 'bars,fold,phone,side,tablet,wide').split(',')
if OUT: os.makedirs(OUT,exist_ok=True)
bad=0; n=0
def ok(c,m):
    global bad,n
    n+=1
    if not c: bad+=1; print('  BAD',m)
# me, who stands where, and how much is done
PUT="""([y,c,foes,o])=>{const S=C.S;S.me.y=y;S.me.c=c;S.me.g=0;S.me.hp=S.me.max=9999;S.waves=[];S.pals=[];S.breath=3;S.foes=S.foes.filter(e=>e.prop&&!(Math.abs(e.y-y)<2&&Math.abs(e.c-c)<2)||(o.keep&&e.run));for(const[k,a,b,q]of foes){const e=FT.foe(S,k,a,b,{pk:0,...q});S.foes.push(e);e.f=FT.way(e,S.me);FT.next(S,e);}if(o.n!=null)S.aim.n=o.n;if(o.near){const e=S.foes.find(e=>e.run),w=AIMS.way(S).path,p=w[w.length-1-o.near];e.y=p[0];e.c=p[1];}C.past=[];C._a=null;C.n++;S.ev.length=0;F.q.length=0;F.wait=0;F.co=F.B=F.capT=null;F.N=[];F.rest({units:[S.me,...S.foes].filter(u=>u.hp>0).map(FIGHT.unitOf),top:S.top,left:S.col,fire:{},aim:{...S.aim,of:AIMS.look(S).of,left:AIMS.look(S).left}});FIGHT.A.sel=null;FIGHT.hand();FIGHT.paint();}"""
SAID="()=>{const p=document.querySelector('.g-aim'),q=FIGHT.A.I.aimT;return{plate:p?.getAttribute('aria-label'),cls:p?.className||'',lit:document.querySelectorAll('.g-aim u.x').length,all:document.querySelectorAll('.g-aim u').length,tag:q?.tag,st:q?.st,ids:q?.ids?.length,info:document.querySelector('.g-info').innerText.replace(/\\s+/g,' '),end:document.querySelector('.g-end').textContent}}"
def main():
    H=f.heroes(); s=f.serve()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for z in WANT:
            g=f.page(b,*f.SIZES[z]); js=g.evaluate
            def pic(k):
                if OUT: js("()=>{F.skip=0;window._f=F.fr}"); g.wait_for_function("()=>F.fr>_f+4",timeout=60000); g.screenshot(path=f'{OUT}/{z}_{k}.png'); js("()=>{F.skip=1}")
            def check(k): t=js(co.TOP); ok(not t,f'{z} {k}: {t}'); e=js("()=>ERR.splice(0)"); ok(not e,f'{z} {k}: {e[:2]}')
            def begin(k,room): js(f.START,[H['yard6'],dict(tier=6,bio=0,packs=0,boss='b_crab',seed=7,n='The Drowned Mile',aim=k,aimroom=room),0]); f.ready(g); js("()=>{F.skip=1;DB.spd=1;DB.fig=1;OVER=null}"); f.idle(g)
            def turn(k,want):
                # what was said against what is done, and the picture never black while it happens
                a=js("()=>C.S.aim.n"); js("()=>{F.skip=0;F.speed=1;FIGHT.A.free=FIGHT.A.shut=0;FIGHT.endTurn();if(FIGHT.A.sure)FIGHT.endTurn()}"); dark=99
                for i in range(6 if z in('bars','fold') else 1): dark=min(dark,ImageStat.Stat(Image.open(io.BytesIO(g.screenshot())).convert('L').crop((20,60,340,260))).mean[0])
                ok(dark>8,f'{z} {k}: a black picture ({dark:.0f})'); f.idle(g); js("()=>{F.skip=1}"); m=js("()=>C.S.aim.n"); ok((m>a)==want,f'{z} {k}: said {want}, the count went from {a} to {m}')
            for room in (0,1):
                begin('hold',room); q=js(SAID); check('hold quiet'); ok(q['all']==5 and 'winch' in q['info'],f'{z}: before it begins {q}'); f.wake(g); f.idle(g); check('hold woken')
                js(PUT,[5,4,[['archer',0,8]],dict(n=2)]); q=js(SAID); ok(q['st']=='on' and q['tag']=='Turns' and q['lit']==2 and 'It turns when you end the turn' in q['info'],f'{z}: it turns {q}'); check('turns'); pic(f'hold{room}_turns'); turn('turns',True); ok(js(SAID)['lit']==3,f'{z}: the notch is lit'); check('turned')
                js(PUT,[5,4,[['brute',4,3]],dict(n=2)]); q=js(SAID); ok(q['st']=='jam' and q['tag']=='Blocked' and q['ids']==1 and 'It will not turn' in q['info'],f'{z}: blocked {q}'); check('blocked'); pic(f'hold{room}_blocked'); turn('blocked',False)
                js(PUT,[8,4,[['archer',0,8]],dict(n=0)]); q=js(SAID); ok(q['st']=='off' and q['tag']=='Stand next to it',f'{z}: nobody there {q}'); check('off'); pic(f'hold{room}_off'); js("()=>document.querySelector('.g-aim').click()"); ok('none of them next to it' in js(SAID)['info'],f'{z}: a tap explains'); check('told'); pic(f'hold{room}_told'); turn('off',False)
                begin('strip',room); f.wake(g); f.idle(g); at=js("()=>[C.S.aim.at[0].y,C.S.aim.at[0].c]")
                js(PUT,[8,4,[['archer',0,8]],dict(n=1)]); q=js(SAID); ok(q['tag']=='Stand here' and q['all']==4,f'{z}: the wreck, nobody on it {q}'); check('strip off'); pic(f'strip{room}_off'); turn('strip off',False)
                js(PUT,[*at,[['archer',0,8]],dict(n=1)]); q=js(SAID); ok(q['st']=='on' and 'A crate comes up' in q['info'],f'{z}: a crate {q}'); check('strip on'); pic(f'strip{room}_on'); turn('strip on',True)
                js(PUT,[*at,[['archer',0,8]],dict(n=4)]); q=js(SAID); ok(q['all']==8 and js("()=>!!document.querySelector('.g-lv')"),f'{z}: enough {q}'); check('strip enough'); pic(f'strip{room}_enough')
                begin('run',room); f.wake(g); f.idle(g); q=js(SAID); ok(js("()=>AIMS.way(C.S).n+' turns left'") in q['plate'],f'{z}: the runner {q}'); check('run'); pic(f'run{room}')
            # he gets away, and it was said
            js("()=>{const S=C.S,e=S.foes.find(e=>e.run),w=AIMS.way(S).path;S.foes=[e];[e.y,e.c]=w[w.length-1];C._a=null;C.n++;F.rest({units:[S.me,...S.foes].map(FIGHT.unitOf),top:S.top,left:S.col,fire:{},aim:{...S.aim,of:1,left:1}});FIGHT.A.sel=null;FIGHT.hand();FIGHT.paint()}"); q=js(SAID); ok(q['tag']=='Last turn' and 'He gets away' in q['end'],f'{z}: last turn {q}'); check('last'); pic('run_last')
            js("()=>{F.speed=3;FIGHT.A.free=FIGHT.A.shut=0;FIGHT.endTurn();if(FIGHT.A.sure||!FIGHT.A.busy)FIGHT.endTurn()}"); g.wait_for_function("()=>!!OVER",timeout=60000); ok(js("()=>OVER")=='lost',f'{z}: away'); check('away')
            begin('hold',0); f.wake(g); f.idle(g); js(PUT,[5,4,[['archer',0,8]],dict(n=4)]); ok('Wins the map' in js(SAID)['end'],f'{z}: End turn wins'); js("()=>{F.speed=1;FIGHT.A.free=FIGHT.A.shut=0;FIGHT.endTurn()}"); g.wait_for_function("()=>F.ring&&F.ring.t>.25",timeout=60000); check('bell'); pic('hold_won') ; g.wait_for_function("()=>!!OVER",timeout=60000); ok(js("()=>OVER")=='won',f'{z}: won')
            # the captain, in the middle of them
            js(f.START,[H['yard6'],dict(tier=6,bio=0,packs=2,boss='b_crab',seed=7,n='The Drowned Mile'),0]); f.ready(g); js("()=>{DB.fig=1}"); js(co.SET,[co.YARD,[['crab',2,3],['crab',2,5],['archer',0,2],['husk',4,7],['hound',5,1],['whaler',3,4,{'cap':1,'purse':120}],['whaler',2,7]],dict(me=[7,4],order='ranks')]); f.ready(g); js("()=>{F.skip=1}"); g.wait_for_function("()=>[...F.V.values()].every(v=>v.in>=1)",timeout=60000); g.wait_for_timeout(200)
            t=js("()=>[...F.V.values()].filter(v=>v.tag==='Captain').map(v=>v.ty)"); ok(t==['whaler'],f'{z}: one captain {t}'); check('captain'); pic('captain'); js("()=>document.querySelector('.g-ord').click()"); ok(js("()=>FIGHT.A.I.co?.ids.length")==7 or js("()=>FIGHT.A.I.co?.ids.length")==6,f'{z}: lines to all of his'); check('order'); pic('captain_order')
            js("()=>{const e=C.S.foes.find(e=>e.k==='hound');FIGHT.A.sel=null;FIGHT.tap(e.y,e.c)}"); ok('ordered by the captain (Harpooner)' in js(SAID)['info'] and js("()=>FIGHT.A.I.co.ids.length")==1,f'{z}: one of his says who leads: '+js(SAID)['info'])
            g.close(); print(z,'done',flush=True)
        b.close()
    s.shutdown(); print(n,'checks',f'{bad} BAD' if bad else 'all well'); sys.exit(1 if bad else 0)
if __name__=='__main__': main()
