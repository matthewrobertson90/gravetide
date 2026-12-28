"""How to get behind a boss is shown on the board, one thing at a time, until it has been done once. python3 tests/back.py [pictures folder] [classes]   Port 8216, or GP."""
import sys,os
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import town; town.PORT=int(os.environ.get('GP','8216')); from town import Town
OUT=sys.argv[1] if len(sys.argv)>1 else ''
HERO="h.lvl=9;h.st.maps=9;h.maxTier=2;h.sea=2;h.done={m0:1,m1:1,m3:2,m4:2};h.cp=2;h.cards0=[];h.gd={v:10,r:{},d:{}};h.deck=[...GEAR.STARTDECK[h.cls]];"
MAP="()=>{uSkip();if(!$('ov').hidden)shut();const M=EG.build(h,{chart:{id:7,cid:'m4',t:1,r:0,m:[],aim:null}});M.aim=null;M.seed=5;M.soul=null;mapGo(M)}"
# an open floor, the boss awake in the middle of it and looking at you, you right in front of him, and these cards in your hand
SET="""([ids,maps])=>{const S=C.S,b=S.foes.find(e=>e.boss)||FT.foe(S,'b_crab',S.top+2,S.col+3,{});S.foes=[b];h.st={...h.st,maps};const d=GUIDE.st().d;for(const k in d)if(/back/.test(k))delete d[k];for(const r of S.w.g)r.fill(0);b.slp=0;b.hp=b.max=900;b.y=S.top+2;b.c=S.col+3;b.f=[1,0];b.st={};S.me.y=b.y+2;S.me.c=b.c;S.me.hp=S.me.max=900;S.quiet=0;S.turn=Math.max(1,S.turn);S.waves=[];S.pals=[];S.cnt={};let u=9000;S.hand=ids.map(id=>({id,u:u++}));for(const id of ids)S.K.cards[id]??=FT.make(id);S.breath=3;S.free=1;b.int={k:'claw',d:9,go:1,n:1};C._a=null;C.n++;FIGHT.A.wayK='';F.start({units:[S.me,b].map(FIGHT.unitOf),top:S.top,left:S.col,fire:{},bio:C.map.bio??0,look:C.map.look,cls:S.K.cls,boss:C.map.bossN,h:C.w.h,g:C.w.g,w:C.w.w,things:[],pre:[]});FIGHT.A.sel=null;FIGHT.paint();FIGHT.hand()}"""
SEE="()=>{const w=FIGHT.A.wayW,I=FIGHT.A.I;return {say:I.say?[].concat(I.say.s).join(' '):'',glow:document.querySelectorAll('.g-card.teach:not(.gone)').length,w,line:FIRST.bossLine(C),did:!!GUIDE.st().d.did_back}}"
STEP="()=>{const w=FIGHT.A.wayW;FIGHT.act(R=>R.step(...w.step))}"
CARD="()=>{const w=FIGHT.A.wayW,i=C.S.hand.findIndex(k=>k.u===(w.u||w.hu)),b=C.S.foes.find(e=>e.boss),a=FT.aims(C.S,i).find(a=>w.u?a.y===w.at[0]&&a.c===w.at[1]:a.id===b.id||a.cells.some(p=>FT.at(C.S,...p)===b));FIGHT.act(R=>R.play(i,a))}"
bad=0
def ok(c,m):
    global bad
    if not c: bad+=1; print('BAD ',m)
def idle(g): g.evaluate("()=>F.hurry()"); g.wait_for_function("()=>!FIGHT.A.busy",timeout=40000); g.wait_for_timeout(200)
for cls,ids,line,size in [('reaver',['shoulder','sweep','stand'],'bossshove',(690,735)),('pyre',['false_','runfire','shutter'],'bosslamp',(690,600)),('storm',['clap','leash','belt'],'bossshove',(390,844)),('stalker',['decoy','gut','coat'],'bossdecoy',(1280,720)),('binder',['toll','kiss','shroud'],'boss',(690,735))]:
    if len(sys.argv)>2 and cls not in sys.argv[2].split(','): continue
    with Town(*size,bot=False) as t:
        g=t.g; t.new(cls,HERO); g.evaluate(MAP); g.wait_for_function("()=>C&&!$('fight').hidden&&F&&F.g&&!F.open&&!FIGHT.A.busy&&F.pre.length<1",timeout=90000)
        def pic(n):
            g.wait_for_timeout(700)
            if OUT: g.screenshot(path=f'{OUT}/{cls}_{n}.png')
        # nobody but him may be there: the map is walked until he is on the board
        g.evaluate(SET,[ids,2]); v=g.evaluate(SEE); ok(not v['say'] and v['line']=='boss',f'{cls}: said before the map that teaches turning {v}')
        g.evaluate(SET,[ids,9]); g.wait_for_function("()=>F&&F.g&&!F.open&&!FIGHT.A.busy&&F.pre.length<1&&[...F.V.values()].every(v=>v.in>=1)",timeout=60000); g.evaluate('()=>{FIGHT.paint();FIGHT.hand()}'); g.evaluate("()=>GUIDE.hush()"); v=g.evaluate(SEE); pic(1); ok(v['line']==line,f"{cls}: her line {v['line']}, wanted {line}")
        if cls=='binder': ok(not v['say'],f'{cls}: {v}'); continue
        n=g.evaluate('()=>FIGHT.A.I.two.length'); ok(n==4,f'{cls}: {n} squares marked behind him, wanted 4')
        ok(v['say'].startswith('Step here first') and v['w']['step'],f'{cls}: first {v}')
        g.evaluate(STEP); idle(g); v=g.evaluate(SEE); pic(2); ok(v['say'].startswith('Now ') and v['glow']==1,f'{cls}: second {v}')
        g.evaluate(CARD); idle(g); v=g.evaluate(SEE); pic(3); ok(v['say'].startswith('Behind it') and v['glow']==1 and not v['did'],f'{cls}: third {v}')
        g.evaluate(CARD); idle(g); v=g.evaluate(SEE); ok(v['did'] and not v['say'] and v['line']=='boss',f'{cls}: afterwards {v}')
        for x in t.errs[:3]: bad+=1; print('  ERR',cls,str(x)[:300])
print('getting behind a boss:','%d BAD'%bad if bad else 'all well'); sys.exit(1 if bad else 0)
