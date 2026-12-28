"""Twelve pictures and their answers for a reading test (READING.md): can somebody who only looks say where it is safe? python3 quiz.py [folder/]"""
import sys; import os,json; G_=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); sys.path[:0]=[G_+'/tests',G_+'/studio/ten/tools']; os.environ.setdefault('GP','8260'); O=sys.argv[1] if len(sys.argv)>1 else '/tmp/8260/quiz/'; os.makedirs(O,exist_ok=True); sys.argv=['x']
import field as f, companies as c
from playwright.sync_api import sync_playwright
H=f.heroes(); s=f.serve()
W1=['..#...#..','.........','...~~....','...~~....','.........','..ooo....','.oooo..K.','.....#...','.........','.........']
W2=['.........','.#..H..#.','.........','.....ww..','..#..www.','.........','.K....#..','.........','.H.....H.','.........']
SP=[('fold',c.OPEN,[['husk',3,4],['hound',4,7],['archer',0,5],['husk',5,2],['brute',2,3],['whaler',0,4,{'cap':1}],['acolyte',1,8],['lamplighter',1,1]],dict(me=[6,4],order='pile'),''),
('phone',c.YARD,[['husk',4,2],['hound',3,6],['archer',0,3],['whaler',0,4,{'cap':1,'purse':90}],['acolyte',1,7],['brute',4,5],['lamplighter',1,1],['crab',2,4]],dict(me=[6,3],order='pile',bio=2),''),
('fold',W1,[['husk',4,5],['archer',0,4],['netter',1,7],['hound',4,1],['husk',2,6],['crab',3,2],['whaler',1,1]],dict(me=[7,3],bio=4,wave=[[0,3,'husk']]),''),
('phone',c.OPEN,[['b_crab',2,3,{}],['crab',2,1],['husk',3,7],['archer',0,6]],dict(me=[6,4],bio=5),''),
('fold',W2,[['acolyte',0,2],['acolyte',0,6],['husk',4,4],['husk',3,3],['bloater',5,2],['hound',2,7]],dict(me=[7,4],bio=1,order='quick'),''),
('phone',W2,[['netter',1,3],['archer',0,8],['husk',5,5],['skitter',4,1],['skitter',5,8],['leech',3,4],['lamplighter',0,4,{'cap':1}]],dict(me=[8,4],bio=3,order='shields',hp=.7),''),
('fold',c.OPEN,[['husk',3,4],['hound',4,7],['archer',0,5],['husk',5,2],['brute',2,3],['whaler',0,4,{'cap':1}],['acolyte',1,8]],dict(me=[6,4],order='pile'),'sq'),
('phone',W1,[['husk',4,5],['archer',0,4],['netter',1,7],['hound',4,1],['husk',2,6]],dict(me=[7,3],bio=4),'sq'),
('fold',c.OPEN,[['b_brute',2,4,{}],['hound',3,1],['hound',4,8],['husk',4,3]],dict(me=[6,5],bio=2),'sq'),
('phone',c.YARD,[['husk',4,2],['hound',3,6],['archer',0,3],['crab',2,4],['husk',2,8]],dict(me=[7,4]),'foe'),
('fold',W2,[['hound',2,7],['husk',4,4],['archer',0,2],['netter',1,5],['crab',3,3]],dict(me=[7,4],bio=5),'foe'),
('phone',c.OPEN,[['husk',1,2],['archer',0,3],['hound',2,7],['netter',1,5],['husk',2,4],['bloater',4,1],['lamplighter',0,6],['whaler',0,1,{'cap':1}]],dict(me=[6,5],order='quick',bio=1),'')]
ANS="""([i,mode])=>{const S=C.S,g=FIGHT.A.grs.find(g=>!g.after&&g.B===S)||{L:[]},P=FT.ahead(S),rc=q=>[q.y-S.top+1,q.c-S.col+1],nm=id=>{const e=S.foes.find(e=>e.id===id);return e?{name:FT.D(e).n,square:rc(e)}:{name:id}},
 L=g.L.filter(q=>!q.own),H=[...new Set(P.hits.filter(h=>h.id==='me').map(h=>h.by))].map(nm),q=L.filter(q=>!FT.at(S,q.y,q.c))[(i*7+3)%Math.max(1,L.filter(q=>!FT.at(S,q.y,q.c)).length)],o={you:rc(S.me),safe_squares:g.L.filter(q=>q.k==='safe').map(rc),you_fall_on:g.L.filter(q=>q.k==='fall').map(rc),lose_if_you_stay:P.dead?'you fall':P.me,who_hits_you_if_you_stay:H};
 if(q)o.named_square={square:rc(q),safe:q.k==='safe',lose:q.k==='fall'?'you fall':q.n,breath:q.cost};const sl=FIGHT.A.sel;
 if(sl?.t==='sq'){const N=FT.copy(S);FT.step(N,sl.y,sl.c);const A=FT.ahead(N),x=FT.stand(S,sl.y,sl.c),t=new Set(A.hits.filter(h=>h.id==='me').map(h=>h.by));o.touched_square={square:rc(sl),lose:x.dead?'you fall':x.me,safe:!x.dead&&!x.me,who_hits_you_there:[...t].map(nm),who_no_longer_does:[...new Set(P.hits.filter(h=>h.id==='me').map(h=>h.by))].filter(b=>!t.has(b)).map(nm)}}
 if(sl?.t==='foe'){const e=S.foes.find(e=>e.id===sl.id),R=FT.reach(S,e);o.note='A monster is touched: the outline is where he can strike this turn. The ground of losses is not shown.';o.touched_monster={...nm(e.id),can_strike:R.cells.map(([y,c])=>rc({y,c})),hits_you_now:!!R.hit,this_turn:!!R.now,ends_on:rc({y:R.to[0],c:R.to[1]})};const y=S.me.y+1,c=S.me.c;o.touched_monster.named_square={square:rc({y,c}),in_his_reach:R.cells.some(p=>p[0]===y&&p[1]===c)}}return o}"""
out={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); G={}
    for i,(z,R,L,o,mode) in enumerate(SP):
        if z not in G:
            g=G[z]=f.page(b,*f.SIZES[z]); g.evaluate(f.START,[H['yard6'],dict(tier=6,bio=0,packs=2,boss='b_crab',seed=7,n='The Drowned Mile'),0]); f.ready(g)
        g=G[z]; js=g.evaluate; js("()=>{F.skip=1}"); js(c.SET,[R,L,dict({'hp':1,'hand':['shoulder','sweep','stand']},**o)]); f.ready(g); js("()=>{F.skip=1}"); g.wait_for_function("()=>[...F.V.values()].every(v=>v.in>=1)&&FIGHT.A.I.ground.done",timeout=60000)
        if mode=='sq': js("i=>{const L=FIGHT.A.I.ground.L.filter(q=>!q.own&&q.k!=='fall'&&!FT.at(C.S,q.y,q.c)),q=L.filter(q=>i%2?q.k==='safe':q.k==='hurt')[2]||L[0];FIGHT.tap(q.y,q.c)}",i)
        if mode=='foe': js("()=>{const e=C.S.foes.find(e=>e.k==='hound');FIGHT.tap(e.y,e.c)}")
        js("()=>{F.skip=0;window._f=F.fr}"); g.wait_for_function("()=>F.fr>_f+4&&!F.pre.length",timeout=90000); g.wait_for_timeout(300); n=f'q{i+1:02d}'; g.screenshot(path=O+n+'.png'); w,h=f.SIZES[z]; out[n+'.png']={'size':f'{w}x{h}',**js(ANS,[i,mode])}
        for y,cc in out[n+'.png']['safe_squares']: assert 1<=y<=10 and 1<=cc<=9
    for g in G.values(): print([x[:90] for x in g.evaluate("()=>ERR")])
    b.close()
json.dump(out,open(O+'answers.json','w'),indent=1); print({k:(len(v['safe_squares']),v['lose_if_you_stay'],len(v['who_hits_you_if_you_stay'])) for k,v in out.items()})
