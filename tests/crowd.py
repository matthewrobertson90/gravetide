"""Nothing written on the board lies on anything else (13.0). GP=8212 python3 tests/crowd.py [sizes=fold,phone,wide,bars] [folder for pictures]
Every picture of the overlay is measured in the page, not looked at: each word and figure as it is drawn, each plate over a head, your own plate, you.
At rest, in crowds set out by hand (three round you, a boss, a captain, the winch). In bursts: cards with many hits on many bodies and the whole of their turn, picture by picture.
T words or figures on each other. L something that flies over a plate or over somebody's life. P plates on each other, or on you. Counted in pictures, two are let pass; the worst are named. Also: no line of words under the board is cut, and nothing lies over End turn."""
import sys,os,json
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0]=[G+'/studio/ten/tools',G+'/tests']; os.environ.setdefault('GP','8212')
import field as f
from playwright.sync_api import sync_playwright
WANT=(sys.argv[1] if len(sys.argv)>1 and sys.argv[1] else 'fold,phone,wide,bars').split(','); OUT=sys.argv[2] if len(sys.argv)>2 else ''
if OUT: os.makedirs(OUT,exist_ok=True)
# whoever stands where, by hand, on open ground
SET="""([foes,hand,what,at])=>{const S=C.S,w=S.w;FIGHT.A.late=FIGHT.A.sel=FIGHT.A.sure=FIGHT.A.kind=null;FIGHT.A.free=FIGHT.A.shut=0;for(let y=S.top;y<S.top+w.rows;y++)for(let c=0;c<w.w;c++)w.g[y][c]=0;w.hatch=[];w.kegs=[];S.cmds=[];w.things=[];
S.me.y=S.top+at[0];S.me.c=at[1];S.me.max=S.me.hp=900;S.me.g=12;S.me.st={};S.pals=[];S.waves=[];S.fire={};S.clear=0;S.quiet=0;S.turn=2;S.breath=9;S.free=1;S.nc=0;S.order=null;S.moved=0;S.over=null;S.graves=[];S.din=0;S.rise=null;
S.foes=S.foes.filter(e=>e.slp&&!e.boss);foes.forEach(([k,y,c,q])=>{const e=FT.foe(S,k,S.top+y,c,{pk:0,...q});S.foes.push(e);e.f=FT.way(e,S.me);FT.next(S,e);});S.n0=9;S.hand=[];hand.forEach((id,i)=>S.hand.push({id,u:900+i+(C.n%50)*20}));for(const id of hand)S.K.cards[id]??=FT.make(id);eval(what||'');
C.past=[];C._a=null;C.n++;S.ev.length=0;F.q.length=0;F.wait=0;F.N.length=0;F.B=F.co=null;F.start({units:[S.me,...S.pals,...S.foes].filter(u=>u.hp>0&&u.y>=S.top-2).map(FIGHT.unitOf),top:S.top,left:S.col,fire:{},things:[],bio:0,cls:S.K.cls,h:w.h,g:w.g,w:w.w,pre:[]});for(const v of F.V.values())v.in=1;F.unseen=()=>false;FIGHT.A.busy=false;document.getElementById('fight').classList.remove('g-busy');FIGHT.hand();FIGHT.paint();}"""
HOOK="""()=>{const X=F.x,t0=F.text;window.CROWD={n:0,T:0,L:0,P:0,W:{}};let R=null,kind='';
const say=(k,m)=>{CROWD.W[k+' '+m]=(CROWD.W[k+' '+m]||0)+1},put=(s,x,y,w,h)=>{if(!R||X.globalAlpha<.2||w<2)return;const m=X.getTransform(),d=F.d,a=m.a,b=m.d;const q={s:String(s),x0:(m.e+a*x-a*w/2)/d,x1:(m.e+a*x+a*w/2)/d,y0:(m.f+b*y)/d,y1:(m.f+b*(y+h))/d,k:kind};if(!R.some(o=>o.s===q.s&&Math.abs(o.x0-q.x0)<4&&Math.abs(o.y0-q.y0)<5))R.push(q)};
const ft=X.fillText;X.fillText=function(s,x,y,m){if(R&&String(s).trim()){const M=X.measureText(s),w=M.width,al=X.textAlign,cx=al==='left'||al==='start'?x+w/2:x;put(s,cx,y-M.actualBoundingBoxAscent,w,M.actualBoundingBoxAscent+M.actualBoundingBoxDescent)}return ft.apply(this,arguments)};
const di=X.drawImage;X.drawImage=function(im,...a){if(R&&/^(nums|banner)$/.test(kind)&&im&&im.getContext){const [x,y,w,h]=a.length>4?a.slice(4):a,e=.21*h,q=R[R.length-1],M=X.getTransform(),x0=(M.e+M.a*(x+e))/F.d,x1=(M.e+M.a*(x+w-e))/F.d,y0=(M.f+M.d*(y+.27*h))/F.d;if(a.length>4&&q&&q.fig===im&&Math.abs(q.y0-y0)<1&&x0<q.x1+3&&x1>q.x0-3){q.x0=Math.min(q.x0,x0);q.x1=Math.max(q.x1,x1)}else put(im._s||'figure',x+w/2,y+.27*h,w-2*e,.37*h),R.length&&(R[R.length-1].fig=im)}return di.call(this,im,...a)};
for(const k of ['nums','banner','company','bar']){const o=F[k];if(o)F[k]=function(...a){const z=kind;kind=k;const r=o.apply(this,a);kind=z;return r}}
F.text=function(dt){R=[];kind='';t0.call(this,dt);const L=R;R=null;const lap=(a,b)=>Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)),ar=a=>Math.max(1,(a.x1-a.x0)*(a.y1-a.y0));CROWD.n++;let t=0,l=0,p=0;
for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)if(!(L[i].k==='bar'&&L[j].k==='bar'&&F.busy())&&lap(L[i],L[j])>.1*Math.min(ar(L[i]),ar(L[j]))){t=1;say('T',(L[j].k+':'+L[j].s+' / '+L[i].k+':'+L[i].s).replace(/\\d+/g,'9'))}
const calm=!F.busy(),D=calm&&(F.I.sign?.size||F.I.mine)&&F.sl?.I===F.I?F.sl.L:[],z=F.big_(),B=[...F.V.values()].filter(v=>!v.dead&&!v.leave&&v.ty!=='keg'&&v.in>.4&&!(v.slk>.5)).map(v=>{const p=F.at(v.Y,v.X),w=p.s*(v.boss?1.6:.7);return{x0:p.x-w/2,x1:p.x+w/2,y0:p.y+p.s*(v.boss?.36:.23),y1:p.y+p.s*(v.boss?.36:.23)+5*z}});
const V=F.g?.view,un=q=>q;for(const q of L)if(q.k==='nums'||q.k==='banner'||q.k==='company'){for(const o of D)if(lap(q,o)>.05*Math.min(ar(q),ar(o))){l=1;say('L',(q.k+' over a plate: '+q.s).replace(/\\d+/g,'9'))}if(q.k==='nums')for(const o of B)if(lap(q,o)>.12*ar(o)){l=1;say('L',(q.k+' over a life bar: '+q.s).replace(/\\d+/g,'9'))}}
const m=F.hero&&F.place(F.hero),me=m&&{x0:m.p.x-m.S*.17,x1:m.p.x+m.S*.17,y0:m.y-m.S*.8,y1:m.y};
for(let i=0;i<D.length;i++){if(me&&!D[i].mine&&lap(D[i],me)>.12*ar(D[i])){p=1;say('P','a plate over you: '+(D[i].u?.v.ty))}if(me&&D[i].mine&&lap(D[i],me)>.12*ar(D[i])){p=1;say('P','your own plate over you')}for(let j=0;j<i;j++)if(lap(D[i],D[j])>4){p=1;say('P','two plates: '+(D[i].u?.v.ty||'yours')+' / '+(D[j].u?.v.ty||'yours'))}}
CROWD.T+=t;CROWD.L+=l;CROWD.P+=p;}}"""
DOM="""()=>{const o=[],i=document.querySelector('.g-info'),r=i.getBoundingClientRect(),e=document.querySelector('.g-end'),q=e.getBoundingClientRect(),d=document.querySelector('.g-din')?.getBoundingClientRect(),low=Math.min(r.bottom,d&&d.left<r.right&&d.right>r.left?d.top+2:1e9);const w=document.createTreeWalker(i,4);let n;while(n=w.nextNode()){if(!n.data.trim()||!n.parentElement.checkVisibility())continue;const a=document.createRange();a.selectNodeContents(n);for(const b of a.getClientRects())if(b.height&&b.bottom-b.height*.18>low+1){o.push('cut: '+n.data.trim().slice(0,40)+' '+Math.round(b.bottom-low));break}}
const s=getComputedStyle(document.querySelector('.g-din')||e);if(s.outlineStyle!=='none')o.push('a box over End turn');return o}"""
R3=[['crab',5,4],['husk',3,4],['skitter',4,3],['archer',1,4],['brute',2,6]]
CASES={ # who, cards, what else, you, what is played
 'ring':(R3,['quake','brace','wave'],'',(4,4)),
 'edge':([['husk',0,8],['archer',0,7],['husk',2,8],['crab',4,8],['netter',1,6]],['quake','wave','ledge'],'',(3,8)),
 'far':([['husk',0,2],['archer',0,3],['archer',0,4],['acolyte',0,5],['whaler',1,3],['skitter',1,4],['husk',2,4]],['wave','clap','quake'],'',(3,4)),
 'low':([['crab',8,4],['husk',9,3],['eels',9,5],['skitter',8,5],['bloater',7,3],['whaler',5,4]],['quake','brace','quake'],'',(9,4)),
 'boss':([['b_brute',2,3],['husk',4,3],['skitter',5,5],['archer',1,7]],['quake','wave','brace','ledge'],"S.foes.at(-4).boss=1;S.foes.at(-4).foot=S.foes.at(-4).foot0=3",(5,4)),
 'eight':([['husk',3,3],['husk',3,4],['husk',3,5],['skitter',4,3],['skitter',4,5],['crab',5,3],['crab',5,4],['crab',5,5]],['quake','wave','quake'],'',(4,4)),
 'lead':([['netter',2,4,{'cap':'husk'}],['husk',3,3],['archer',1,5],['crab',4,5],['acolyte',1,2]],['quake','wave'],'S.foes.at(-5).foot=S.foes.at(-5).foot0=3',(4,4)),
}
def main():
    H=f.heroes(); s=f.serve(); bad=0; tot=dict(n=0,T=0,L=0,P=0); CASE=os.environ.get("CASE","").split(",") if os.environ.get("CASE") else list(CASES)
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for z in WANT:
            g=f.page(b,*f.SIZES[z]); g.set_default_timeout(90000); js=g.evaluate
            js(f.START,[H['yard6'],dict(tier=6,bio=0,packs=2,boss='b_crab',seed=7,n='The Drowned Mile'),0]); f.ready(g); js("()=>{F.skip=1;DB.fig=1;DB.spd=1}"); js(HOOK)
            def snap(k,say=1):
                nonlocal bad
                r=js("()=>{const r=CROWD;window.CROWD={n:0,T:0,L:0,P:0,W:{}};return r}")
                for q in 'nTLP': tot[q]+=r[q]
                o=js(DOM); e=js("()=>ERR.splice(0)")
                if r['T']+r['L']+r['P']>2 or o or e: # one or two pictures while they pass each other are nobody's fault
                    bad+=1; print(f"  {z} {k}: {r['n']} pictures, T {r['T']} L {r['L']} P {r['P']}",o or '',e[:2] or ''); [print('     ',n,w) for w,n in sorted(r['W'].items(),key=lambda x:-x[1])[:4]]
            def pic(k):
                if OUT: js("()=>{F.skip=0;window._f=F.fr}"); g.wait_for_function("()=>F.fr>_f+3"); g.screenshot(path=f'{OUT}/{z}_{k}.png'); js("()=>{F.skip=1}")
            for k,(foes,hand,what,at) in ((k,CASES[k]) for k in CASE):
                js(SET,[foes,hand,what,list(at)]); g.wait_for_timeout(500); pic(k); snap(k+' at rest')
                # every card held over somebody, then played
                for u in range(len(hand)):
                    if js("()=>!!C.S.over"): break
                    a=js("()=>{const S=C.S;for(let i=0;i<S.hand.length;i++){let b=null;for(const a of FT.aims(S,i)){const n=a.self?1:a.cells.filter(p=>FT.at(S,...p)?.side==='foe').length;if(n&&(!b||n>b[0]))b=[n,a]}if(b)return[S.hand[i].u,b[1].self?[S.me.y,S.me.c]:[b[1].y,b[1].c]]}return null}")
                    if not a: break
                    js("([u,p])=>{FIGHT.tapCard(u);if(FIGHT.A.sel&&!FIGHT.A.pre)FIGHT.tap(...p)}",a); g.wait_for_timeout(250); pic(f'{k}_held{u}'); snap(f'{k} card {u} held')
                    js("([u,p])=>FIGHT.tap(...p)",a)
                    if OUT: js("()=>{F.skip=0}"); g.wait_for_timeout(260); g.screenshot(path=f'{OUT}/{z}_{k}_fly{u}.png'); js("()=>{F.skip=1}")
                    g.wait_for_function(f.IDLE); g.wait_for_timeout(500); snap(f'{k} card {u} played')
                if js("()=>!!C.S.over"): continue
                js("()=>{FIGHT.A.sel=null;FIGHT.A.free=FIGHT.A.shut=0;FIGHT.endTurn();if(FIGHT.A.sure)FIGHT.endTurn()}")
                if OUT: js("()=>{F.skip=0}"); g.wait_for_timeout(900); g.screenshot(path=f'{OUT}/{z}_{k}_theirs.png'); js("()=>{F.skip=1}")
                g.wait_for_function(f.IDLE); g.wait_for_timeout(700); snap(k+' their turn')
            g.context.close()
        b.close()
    s.shutdown(); print(f"{tot['n']} pictures of the overlay: words on words {tot['T']}, flying over a plate or a life {tot['L']}, plates on plates or on you {tot['P']}"); print('CLEAR' if not bad else f'{bad} places'); sys.exit(1 if bad else 0)
main()
