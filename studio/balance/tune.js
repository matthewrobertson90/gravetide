// tune.js tiers n L D ropes : both bots, per class, with life x L, blows x D
const G=require('path').resolve(__dirname,'../..')+'/';const V=require(G+'tests/value.js');const E=require(G+'engine.js');const [,,ts,n,L,D,R]=process.argv;const C0=JSON.parse(JSON.stringify(CURVE));
const P=E.Combat.prototype,a0=P.add,b0=P.spawnBoss;
const sc=(C,e)=>{e.hp*=+L;e.max*=+L;e.dmg*=+D};
P.add=function(...a){const e=a0.apply(this,a);if(e)sc(this,e);return e};
P.spawnBoss=function(...a){const r=b0.apply(this,a);if(this.boss&&!this.boss.sc){this.boss.sc=1;this.boss.hp*=1+(L-1)*.4;this.boss.max*=1+(L-1)*.4;this.boss.dmg*=+D}return r};
for(const t of ts.split(',').map(Number)){let o='T'+t+' ';for(const [nm,b] of [['M',V.spam],['T',V.think]]){let l=0,tu=0,f=0,k=0,s='';for(const c of (process.env.K?process.env.K.split(","):Object.keys(CLASSES))){const r=V.cell(V.team(t,0,[c],2),t,(C)=>{if(R&&!C.rp){C.rp=1;C.portals=Math.max(1,C.portals-(3-R))}b(C)},+n);l+=r.lost;tu+=r.turns;f+=r.falls;k+=r.stall;s+=c[0]+r.lost.toFixed(0)+'/'+r.turns.toFixed(0)+' '}o+=nm+' '+(l/5).toFixed(0)+'% '+(tu/5).toFixed(1)+'t f'+(f/5).toFixed(2)+(k?' STALL'+k:'')+' ['+s+'] '}console.log(o)}
