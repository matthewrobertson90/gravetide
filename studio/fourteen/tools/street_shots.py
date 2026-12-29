"""Pictures of the way down in every state, on all six sizes. GP=8305 python3 studio/fourteen/tools/street_shots.py HEROES_DIR OUT_DIR [states] [sizes]
states: sight gate1 gate5 gateall gatedeep doors keeper rope1 rope3 ropeall up upbest fell fellbag. One sheet a state: OUT_DIR/STATE.jpg. HEROES_DIR is what street.js has written (HEROES=)."""
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','ten','tools')); import town
from PIL import Image
town.PORT=int(os.environ.get('GP','8305')); H,OUT=sys.argv[1],sys.argv[2]; os.makedirs(OUT,exist_ok=True)
SIZES=[(690,600),(690,735),(390,844),(820,1180),(1280,720),(844,390)]
ALL='sight gate1 gate5 gateall gatedeep doors keeper rope1 rope3 ropeall up upbest fell fellbag'.split()
want=sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3]!='all' else ALL
if len(sys.argv)>4: SIZES=[tuple(map(int,s.split('x'))) for s in sys.argv[4].split(',')]
SET="""([j,m])=>{ $('deep')?.remove(); C=null; $('ov').hidden=true; const g=JSON.parse(j), x=newHero(g.cls); Object.assign(x,g,{hid:'pic1',name:'Abel Nott',born:1,at:1,jr:[]}); x.st={...x.st,maps:m.maps||12}; x.maxTier=m.tier; x.sea=m.tier; x.hunted=0; DB.heroes=[x]; DB.cur=0; h=x; mendHero(h); STORY.state(h).told={way:1}; const d=DOWN.state(h); Object.assign(d,m.d||{}); delete h.news; changed(); }"""
def hero(n): return open(f'{H}/{n}.json').read()
KEEP={'id':'keep','n':6,'pw':['p_pair']}
D={'gate1':('wall8_1',dict(tier=7)),'gate5':('yard8_2',dict(tier=8,d=dict(deep=5,had=dict(keep=1),runs=2,falls=1,prz=[KEEP],builds=[dict(k='x',n='Old',f=5,w=[])]))),
 'gateall':('ledger14_1',dict(tier=14,d=dict(deep=13,had=dict(keep=1,nail=1,pen=1,sail=1,chisel=1),runs=14,falls=6,prz=[KEEP,dict(id='nail',n=9),dict(id='pen',n=9)]))),
 'gatedeep':('ledger14_1',dict(tier=16,d=dict(deep=23,bell=1,had=dict(keep=1,nail=1,pen=1,sail=1,chisel=1),runs=30,falls=12,prz=[])))}
RUN="""([from,k,bag,why])=>{ if(!F)F={stop(){}}; acts.shut?.(); if($('deep'))$('deep').remove(); const R=C=new Run(h,DOWN.start(h,from,[])); const W=R.way; $('town').hidden=true; W.best=DOWN.mark(h);
 if(k==='doors'){ uAsk(R); return }
 const n=from+(k==='keeper'?2:3); W.n=n;
 if(k==='keeper'){ W.ask={k:'rope',n:from,got:[]}; W.n=n; DOWN.stay(R); R.S.me.hp=Math.round(R.S.me.max*.52); uAsk(R); return }
 W.bag=bag; W.ropes=Math.max(1,Math.round(why||1)); W.won=3; W.n=n+3*(W.ropes-1); R.S.me.hp=Math.round(R.S.me.max*.61); W.ask={k:'rope',n:W.n,got:bag.slice(-W.ropes),first:W.n>DOWN.mark(h)}; h.down.deep=Math.max(h.down.deep,W.n);
 if(k==='rope'){ uAsk(R); return }
 W.xp=20; W.mine=0;
 if(k==='up'){ DOWN.up(R); uDownEnd(R); return }
 W.ask=null; W.n+=2; h.down.deep=Math.max(h.down.deep,W.n-1); R.S.foes=[]; R.map.n='Floor '+W.n; R.S.by=''; DOWN.stay; const q={k:'door'}; W.ask={k:'rope',n:W.n-1,got:[]}; W.n-=1; DOWN.stay(R); DOWN.enter(R,0); R.S.me.hp=0; R.S.over='lost'; R.S.by=k==='fell'?'The Kelper':'The Kelper'; uDownEnd(R); }"""
z=lambda *a:[dict(id=i,n=n) for i,n in a]
FALL=[]
def go(t,s):
    js=t.js
    if s=='sight': js(SET,[hero('wall8_1'),dict(tier=7,maps=10)]); js("()=>{delete STORY.state(h).told.way; const c=STORY.next(h)||{id:'way'}; $('town').hidden=false; uSight(STORY.CARDS.find(c=>c.id==='way'))}"); return
    if s in D: js(SET,[hero(D[s][0]),D[s][1]]); js("()=>{$('town').hidden=false;acts.down()}"); s!='gate1' and js("()=>{const b=[...document.querySelectorAll('#deep [data-a=dpow]')].slice(0,2).map(b=>b.dataset.v);b.forEach(v=>acts.dpow(v))}"); return
    base=dict(doors='gate1',keeper='gate5',rope1='gate1',rope3='gate5',ropeall='gatedeep',up='gate1',upbest='gateall',fell='gate1',fellbag='gate5')[s]; js(SET,[hero(D[base][0]),D[base][1]])
    a=dict(doors=[3,'doors',[],0],keeper=[3,'keeper',[],0],rope1=[3,'rope',z(('keep',6)),1],rope3=[3,'rope',z(('nail',6),('nail',9),('pen',9)),2],ropeall=[15,'rope',z(('nail',18),('bell',18),('named',18),('pen',21),('sail',21),('bell',21),('named',21)),2],
      up=[3,'up',z(('keep',6)),1],upbest=[9,'up',z(('nail',12),('pen',15),('chisel',15)),2],fell=[3,'fell',[],1],fellbag=[3,'fell',z(('nail',6),('nail',9),('pen',9)),2])[s]
    for b in a[2]:
        if b['id']=='named': b['L']=[1,2]
    js(RUN,a)
pics={s:[] for s in want}; errs=[]
for w,hh in SIZES:
    with town.Town(w,hh,errs=errs) as t:
        t.new('reaver')
        for s in want:
            try: go(t,s)
            except Exception as e: errs.append(f'{s} {w}: {str(e)[:400]}'); continue
            t.g.wait_for_timeout(1300); p=f'{OUT}/{s}_{w}x{hh}.png'; t.g.screenshot(path=p); pics[s].append(p)
            o=t.js("""()=>{const e=$('deep');if(!e)return 'no screen';const o=[];if(e.scrollHeight>e.clientHeight+2)o.push('scrolls '+(e.scrollHeight-e.clientHeight));for(const b of e.querySelectorAll('button,h1,p,small,b,strong')){const r=b.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||r.top<-1)&&!b.closest('.dbl'))o.push((b.textContent||b.className).trim().slice(0,40)+' out of view')}return o.slice(0,4).join('; ')}""")
            if o: print(s,f'{w}x{hh}',o)
for s in want:
    P=[Image.open(p).convert('RGB') for p in pics[s]]
    if not P: continue
    P=[p.resize((int(p.width*620/p.height),620)) if p.height>620 else p for p in P]; rows=[P[:4],P[4:]]; W=max(sum(p.width+8 for p in r) for r in rows if r); HT=sum(max(p.height for p in r)+8 for r in rows if r); S=Image.new('RGB',(W,HT),(90,90,90)); y=0
    for r in rows:
        x=0
        for p in r: S.paste(p,(x,y)); x+=p.width+8
        y+=max([p.height for p in r],default=0)+8
    S.save(f'{OUT}/{s}.jpg',quality=88)
print('errors',errs[:8])
