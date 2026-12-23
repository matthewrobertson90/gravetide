const fs=require('fs');const EG=require('/home/claude/gravetide/endgame.js');
let sd=5;setRng(()=>(sd=(sd*16807)%2147483647)/2147483647);
const wrap=(h)=>JSON.stringify({heroes:[h],cur:0,snd:false,mus:false,spd:3,at:1,seen:1,sigs:{reaver:1,storm:1,pyre:1}});
// early
let h=newHero('storm');h.lvl=6;h.st.maps=3;EG.migrate(h);h.done={m0:1,m1:1};h.maxTier=1;h.cur.kindle=4;h.cur.flux=3;h.letters={l0:2};h.lures={post1:1};h.dust=60;h.charts.push({id:91,cid:'m3',t:2,r:0,m:[],q:0,cor:0});
fs.writeFileSync('early.json',wrap(h));
// mid
let d=JSON.parse(fs.readFileSync('/home/claude/studio/s_reaver.json'));h=d.heroes[0];for(const n of ATLAS)if(n.tier<=8)h.done[n.id]=1;EG.migrate(h);h.st.maps=31;h.dust=640;h.cur.tallow=6;h.cur.chart=14;h.cur.flux=22;h.avoid=[8,16];h.fav=['m20','m24'];
for(const c of h.charts.slice(0,3))EG.rollChart(c,2);for(let i=0;i<9;i++)h.charts.push(EG.dropChart(h,{id:'m24',tier:9,eg:null},9));
for(const l of LETTERS.slice(0,18))h.letters[l.id]=Math.min(l.need,1+l.i%4);h.letters.l3=4;h.lures={post1:4,post2:1,rip1:3,rip3:1,hold2:1,magpie1:3,crown2:1,chandler1:2,bell1:1,fog2:1};h.glass=44;h.rough={m20:1,m9:1};
let k=0;for(const s of EG.sNodes.filter(n=>n.type=='key').slice(0,1))EG.sTake(h,s.id);EG.sTake(h,'letters5');EG.pin(h,'l10');
EG.saveCourse(h,{n:'The Usual',cid:'m24',t:9,r:2,lures:['post1','rip1'],avoid:[8],plan:0});for(let i=0;i<9;i++)h.log.unshift({cid:'m24',n:'Bell',t:9,won:1,total:120+i*13,cost:60,profit:[40,72,-18,90,64,120,33,140,96][i],turns:7,best:{n:'Drinking Horn',v:80},course:0});h.courses[0].st={runs:9,won:9,profit:637,turns:60,best:{n:'Second Hand of the Clock',v:80}};
for(const u of [0,3,6,17,23,25,30,41])h.ledger.u[u]=1+u%3;h.ledger.b={0:4,1:2,2:3,3:1};h.ledger.r={r_widow:2};
h.ledger.n={letter:9,lure:9};fs.writeFileSync('mid.json',wrap(h));
// late
h=JSON.parse(JSON.stringify(h));h.lvl=88;for(const n of ATLAS)h.done[n.id]=1;for(const n of ATLAS.slice(0,30))h.rough[n.id]=1;h.maxTier=17;h.depth=6;h.dust=18450;h.keys={rip:2,g0:2,g1:1,g2:1,inv:1};h.charts=[];for(let i=0;i<46;i++){const c=EG.dropChart(h,{id:'m45',tier:16,eg:null},16-(i%4));if(i%3==0)EG.rollChart(c,2);if(i%11==0){c.q=20}h.charts.push(c)}EG.rollChart(h.charts[1],2);h.charts[1].cor=1;h.charts[1].m=[...h.charts[1].m,...EG.pickMods(8-h.charts[1].m.length,h.charts[1].m)];
for(const l of LETTERS)h.letters[l.id]=Math.min(l.need,(l.i*7)%(l.need+1));for(const l of LURES)h.lures[l.id]=1+(l.w%7);h.ledger.k={0:1,4:1,7:2};for(let i=0;i<40;i++)h.ledger.u[i]=1;for(let i=0;i<9;i++)h.ledger.b[i]=9-i;for(const s of SALVORS.slice(0,4))h.ledger.r[s.id]=3;h.ledger.n={letter:9,lure:9};h.held=[];for(const c in h.cur)h.cur[c]=120;
for(const id of ['letters7','charts5','rift0','captains4','bell4'])EG.sTake(h,id);EG.saveCourse(h,{n:'Rent Day',cid:'m45',t:16,r:2,lures:['crown3','post3','magpie2'],avoid:[8,16],plan:0});
fs.writeFileSync('late.json',wrap(h));console.log(EG.sPoints(h),h.charts.length,EG.slots(h));
