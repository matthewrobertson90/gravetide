// fresh 5.0 characters for looking at the screens: node mksave.js [outdir]. new, early, mid, late (a reaver, a storm), and one of each class
const G='/home/claude/gravetide/',fs=require('fs'),out=process.argv[2]||__dirname;process.argv.length=2;
const E=require(G+'engine.js'),EG=require(G+'endgame.js'),V=require(G+'tests/value.js');let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;E.setRng(r);
const wrap=(h,x={})=>JSON.stringify({heroes:[h],cur:0,snd:false,mus:false,spd:3,at:1,seen:1,told:5,sigs:{reaver:1,storm:1,pyre:1,stalker:1,binder:1},...x}),put=(n,h)=>{EG.mend?.(h);fs.writeFileSync(`${out}/${n}.json`,wrap(h));console.log(n,h.cls,h.lvl,h.bag.length,h.charts.length);};
const open=h=>{h.gd={v:1,w:4,s:10,d:{},r:{},off:1};return h;},grow=(h,t,n,o={})=>{open(h);h.name=o.name||'Hollis';h.hid='t'+h.cls+t;h.maxTier=t;h.st.maps=t*3;for(const a of ATLAS)if(a.tier<=t)h.done[a.id]=1;EG.migrate(h);const il=E.dropLvl(t,1);
 for(let i=0;i<n;i++)h.bag.push(E.makeItem(il-(i%3)*3,2,{h}));for(let i=0;i<(t>3?2:0);i++)h.bag.push(E.makeUnique(il,null,0,h));if(t>5){const g=E.makeItem(il,2,{h,kind:'gloves'});IT.tradeOn(g,h.cls);h.bag.push(g);}
 h.cur={flux:3+t*2,graft:2+t,zenith:1+t,hollow:1+(t>>1)};h.dust=60*t;const at=ATLAS.filter(a=>a.tier<=t+1);h.charts=[];for(let i=0;i<4+t;i++){const a=at[at.length-1-(i*3)%at.length],c=EG.dropChart(h,{id:a.id,tier:a.tier,eg:null},Math.max(1,t-(i%3)));if(t>4&&i%2)EG.rollChart(c,1+(i%4==1));h.charts.push(c);}
 for(const l of LETTERS.slice(0,2+t))h.letters[l.id]=Math.min(l.need,1+l.i%4);if(t>5)h.lures={post1:4,rip1:3,hold2:1,crown2:1};for(const k in GEMN)if(r()<GEMN[k]*Math.min(1,t/9))h.gems[k]=1+(r()*3|0);return h;},GEMN={};
for(const k of [...Object.keys(SUPPORTS),...Object.keys(CREW),...Object.keys(KNACKS),...Object.keys(SKILLS)])GEMN[k]=SKILLS[k]?.2:.55;
put('new',(()=>{const h=newHero('pyre');EG.migrate(h);return h;})());
{const h=V.team(2,0,['storm'],1)[0];put('early',grow(h,2,4));} put('mid',grow(V.team(8,0,['reaver'],1)[0],8,14)); {const h=grow(V.team(15,0,['pyre'],1)[0],16,30);h.keys={rip:2,g0:2,g1:1,g2:1,inv:1};h.glass=44;put('late',h);}
for(const c of ['pyre','storm','reaver','stalker','binder'])for(const t of [1,4,7])put(`c_${c}_${t}`,grow(V.team(t,0,[c],1)[0],t,8));
