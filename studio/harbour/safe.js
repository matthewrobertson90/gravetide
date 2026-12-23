(()=>{ // every way the game sells or filters without asking, against one of each precious thing
const mk=(n,o={},r=2)=>{const it=makeItem(3,r,{kind:'ring'});if(it.mods)it.mods=it.mods.slice(0,1);Object.assign(it,o);it.n=n;return it};
const make=()=>[Object.assign(EG.makeKept(0,16),{n:'KEPT'}),mk('salted',{salt:0}),mk('onemark',{marks:[2]}),mk('twomarks',{marks:[2,6]}),mk('masterwork',{make:3},0),mk('favourite',{sec:2}),mk('bases',{sec:1}),mk('UNIQUE',{},3),mk('dull',{},1)];
const out={},left=()=>h.bag.map(i=>i.n).sort();const names=make().map(i=>i.n).sort();const lost=()=>names.filter(n=>!left().includes(n));
for(const fg of [0,3]){h.fg=fg;out['drop filter '+fg]=make().filter(i=>!uKeepIt(i)).map(i=>i.n)}
h.fg=3;h.bag=make();changed();acts.salvgo();out['bag: sell all']=lost();
h.bag=make();changed();acts.hbsellg();out['market: sell dull']=lost();
h.bag=make();changed();for(const i of [...h.bag]){acts.hbsell1(i.id)}out['market: one tap each']=lost();for(const i of [...h.bag])if(i.r===4){acts.hbsell1(i.id);acts.hbsell1(i.id)}out['kept after two taps']=left().includes('KEPT');
h.charts=[{id:1,cid:'m0',t:1,r:0,m:[],q:0,cor:0},{id:2,cid:'m0',t:1,r:2,m:[1,2,3,4],q:0,cor:0,salt:1},{id:3,cid:'m20',t:2,r:0,m:[],q:0,cor:0},{id:4,cid:'m0',t:1,r:0,m:[],q:10,cor:0},{id:5,cid:'m0',t:1,r:0,m:[],q:0,cor:1}];h.fav=['m20'];acts.hbsello();out['shallow charts left']=h.charts.map(c=>c.id);
return out})()
