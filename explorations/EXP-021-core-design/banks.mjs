// Try to exploit the 16 L threshold with actual offers and legal placements.
// A capacity-first player takes multiples of 4, large first. An opportunist only
// changes the loadout at 6B. Both see only the current stock and enemy.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,makeRunner,seedAt,routes,place,position } from './r1.mjs';
import { runBuild,identify,families,value } from './builds.mjs';
import { setting } from './threshold.mjs';
import { alter } from './assault.mjs';
import { noShop } from './rounds.mjs';
import { finishLower,repeat,traits } from './sluice.mjs';
import { check } from './ceiling.mjs';

const goals=['free','pivot',...Object.keys(families),'stock','size'];
const score=(n,items,pol)=>value(n,items,pol)+(B.cards[n].cap===8?60:B.cards[n].cap===4?30:0);
const w=p=>B.dimensions({...p,r:+(B.cards[p.n].h>1)})[0];
function fillSixteen(r,pol){
  const keep=position(r.hero).find(p=>p[2]===5);
  const pool=r.hero.items.filter(p=>p.uid!==keep[0]&&!B.cards[p.n].relic&&[4,8].includes(B.cards[p.n].cap));
  const mark=p=>value(p.n,r.hero.items,pol);
  const rank=(a,b)=>mark(b)-mark(a)||a.uid-b.uid;
  // In this pool each 4 L costs one slot and each 8 L costs two.
  assert(pool.every(p=>w(p)*4===B.cards[p.n].cap));
  const small=pool.filter(p=>w(p)===1).sort(rank),large=pool.filter(p=>w(p)===2).sort(rank);
  const candidates=[];
  for(let big=0;big<=2;big++){
    const little=4-2*big;
    if(small.length<little||large.length<big)continue;
    const group=[...small.slice(0,little),...large.slice(0,big)].sort(rank);
    if(r.hero.items.length-1-group.length>B.config.stock)continue;
    candidates.push({group,score:group.reduce((sum,p)=>sum+mark(p),0)});
  }
  if(!candidates.length)return;
  const best=candidates.sort((a,b)=>b.score-a.score)[0].group;
  let x=1;
  const pins=[keep];
  for(const p of best){
    pins.push([p.uid,x,1,+(B.cards[p.n].h>1)]);
    x+=w(p);
  }
  place(r,pins);
  assert.equal(traits(B.preview(r.hero)).cap,16);
}

function inspect(g){
  const d=identify(g);
  return {did:d.did,ready:d.ready,gun:g.foe.max===78?check(g).fires.length:null};
}
function course(play,seed,path,kit,goal,allow){
  const pol=setting(kit+'-'+(goal==='stock'||goal==='size'?'free':goal));
  let before=null,cap=null,selected=false,ids;
  const q=runBuild(play,seed,path,pol,{
    value:goal==='size'?score:value,
    before(r,id){
      if(id!=='6B')return;
      before=traits(B.preview(r.hero))?.cap;
      if((goal==='stock'||goal==='size')&&before!==16) fillSixteen(r,pol);
      cap=traits(B.preview(r.hero))?.cap;
      ids=r.hero.items.filter(p=>p.x).map(p=>p.n);
    },
    prep(r,id){if(id==='3B')alter(r.opponent,'disc')},
    control(r,id){
      if(allow&&id==='6B'&&cap===16){
        selected=true;
        return {...repeat,method:'supply'};
      }
      return repeat;
    }
  });
  const gate=q.fights.find(f=>f.id==='6B'),end=q.fights.at(-1);
  const did=[...new Set(q.fights.flatMap(f=>f.battle.detail.did))];
  return {w:q.win,selected,before,cap,ids,gate:gate?.battle.win??null,here:gate?.battle.detail.did??[],
    at:gate?.hp??null,did,last:end.id,h:end.battle.hp,half:q.win&&end.battle.hp>=end.max/2,
    quiet:q.win&&end.battle.detail.gun===0};
}
function run(n,stream) {
  const water=finishLower();
  const play=makeRunner(45000,inspect,v=>v.method!=='supply'||water(v));
  const show=o=>writeSync(1,JSON.stringify(o)+'\n');
  const kits=['thin','bell'];
  show({n,stream,kits,goals,noShop});
  for(let i=0;i<n;i++)for(let path=0;path<routes.length;path++)for(const kit of kits) {
    const seed=seedAt(stream,i),tests={};
    for(const goal of goals){
      const a=course(play,seed,path,kit,goal,false);
      const b=course(play,seed,path,kit,goal,true);
      assert.deepEqual([a.before,a.cap,a.at,a.ids],[b.before,b.cap,b.at,b.ids]);
      assert.equal(b.selected,a.cap===16);
      if(!b.selected)assert.deepEqual(a,b);
      if(goal==='stock'){
        const z=tests.free[0];
        assert.deepEqual([a.at,a.before],[z.at,z.cap]);
        if(a.before===a.cap)assert.deepEqual([a,b],tests.free);
      }
      tests[goal]=[a,b];
    }
    show({seed,path,kit,tests});
  }
}
if(import.meta.main)run(Number(process.argv[2]||40),process.argv[3]||'banks-1');
