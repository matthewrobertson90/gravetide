"""The Steeplejack's seal counts to Thunder, with a rod and without. python3 tests/thunder.py   Port 8214, or GP."""
import sys,os,json,subprocess
os.environ.setdefault('GP','8214')
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import field as f
from playwright.sync_api import sync_playwright
H=json.loads(subprocess.check_output(['node','-e',"const {hero,C}=require('%s/studio/ten/tools/par.js');console.log(JSON.stringify(hero(C.PLANS.thunder,6,3)))"%G])); H['deck']=['leash','belt','tick','climb','rod','bottle']
SEAL="()=>{const e=document.querySelector('.g-sig');return [e.querySelectorAll('b i.on').length,e.classList.contains('lit'),e.querySelector('em').textContent,e.querySelector('.gl').textContent]}"
GIVE="(ids)=>{const S=C.S;let u=9000+S.turn*10;S.hand=ids.map(id=>({id,u:u++}));S.breath=9;S.me.hp=S.me.max=900;for(const e of S.foes)e.hp=e.max=900;C._a=null;C.n++;FIGHT.paint();FIGHT.hand()}"
PLAY="()=>{const a=FT.aims(C.S,0)[0];FIGHT.act(R=>R.play(0,a))}"
END="()=>{FIGHT.press('end');if(FIGHT.A.sure&&!FIGHT.A.busy){FIGHT.A.sure.t=0;FIGHT.press('end')}}"
bad=0
def eq(n,g,want):
    global bad
    f.idle(g); g.wait_for_timeout(100); v=g.evaluate(SEAL)
    if v!=want: bad+=1; print('BAD ',n,v,'wanted',want)
s=f.serve()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=f.page(b,690,735); g.evaluate(f.START,[H,dict(tier=1,bio=0,packs=2,boss='b_crab',seed=7,n='Map'),0]); f.ready(g); f.wake(g)
    g.evaluate(GIVE,['tick']*4); eq('no card',g,[0,False,'',''])
    for n,w in enumerate([[1,False,'',''],[2,True,'next card',''],[3,False,'struck','']]): g.evaluate(PLAY); eq(f'card {n+1}, no rod',g,w)
    g.evaluate(END); eq('a new turn',g,[0,False,'',''])
    g.evaluate(GIVE,['rod']+['tick']*4); g.evaluate(PLAY); eq('a rod',g,[1,False,'','+1']); g.evaluate(PLAY); eq('two to store',g,[2,True,'next card','+2'])
    g.evaluate(END); eq('stored',g,[0,False,'','+2'])
    e=g.evaluate('()=>ERR'); bad+=len(e); [print('  ERR',x[:300]) for x in e[:3]]
print('the seal of Thunder:','%d BAD'%bad if bad else 'all well'); sys.exit(1 if bad else 0)
