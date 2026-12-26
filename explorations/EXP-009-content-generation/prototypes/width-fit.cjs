'use strict';
// For a single mouth and exactly TWO connected components (hammer +
// blade, and hammer) the transition depends on the identities and water
// edges of the two groups, who catches the stream, and how much of its
// overflow reaches the other. No relics, spouts, item upgrades or AI
// priorities. When the first contact is submerged the stream hits floor.
// If both fill there is no unfilled destination. No coordinate distinct
// poses are pruned before validating the relevant groups with B.build.
const J=require('./width-clock.cjs');
const {B,assert,play,plans,first,test,eligible,clocks,sum,round,dist,count,group}=J;
function catalog(bottle){
  const {w,h}=B.bottles[bottle],list=[];
  for(let x=1;x<=w;x++)for(let y=1;y<=h;y++){
    if(x<w)list.push([x,y,0]);
    if(y<h)list.push([x,y,1]);
  }
  const groups=new Map();
  let total=0,bottom=0,direct=0,flatDirect=0;
  for(const a of list)for(const b of list){
    // Hammers are unmodified twins. Assign #2 to the blade side.
    const ha=B.piece(2,5,...a),hb=B.piece(4,5,...b);
    const touch=(u,v)=>B.cells(u).some(([x,y])=>B.cells(v).some(([p,q])=>Math.abs(p-x)+Math.abs(q-y)<=1));
    if(touch(ha,hb))continue;
    for(let x=1;x<=w;x++)for(let y=1;y<=h;y++){
      const blade=B.piece(1,1,x,y);
      if(!touch(ha,blade)||touch(hb,blade)||!B.fits(blade,[ha,hb],{w,h}))continue;
      const parts=[blade,ha,hb];
      const s=B.build({items:parts,heart:0,bottle,hp:66,max:66});
      assert.equal(s.groups.length,2);
      const [g,z]=s.groups;
      assert.equal(g.cap,12);assert.equal(z.cap,8);
      const entry=s.flow.paths[0].to||0;
      const low=g.top===1&&z.top===1;
      total++;if(low)bottom++;if(entry===1)direct++;if(entry===1&&low)flatDirect++;
      let spill=0;
      if(entry){
        const c=s.byId[entry];c.v=c.cap;
        spill=B.route(s).rates[entry===1?4:1]||0;
      }
      const key=[g.bottom,g.top,z.bottom,z.top,entry,spill].join('/');
      if(!groups.has(key))groups.set(key,{key,pose:{1:[x,y],2:a,4:b},entry,spill,low,items:parts,n:0});
      groups.get(key).n++;
    }
  }
  return {total,direct,bottom,flatDirect,size:groups.size,groups:[...groups.values()]};
}
function compact(c){const {groups,...info}=c;return info}
function battle(spec,items,ops,delay=0){
  const f=B.fight({...spec,items},B.enemy('boss'));
  for(const t of ops){
    if(t<delay)continue;
    f.advance(t);
    if(f.done)break;
    // 19 vs 14, so first full in item order is the real pilot's priority.
    const g=f.me.groups.find(B.full);
    if(g)assert(f.click(g.id));
    if(f.done)break;
  }
  assert(f.done);
  const fired=f.events.filter(e=>!e.side&&e.type==='fire');
  return {time:round(f.t),win:f.win,life:round(f.me.hp),pressed:f.inputs.length,
    both:new Set(fired.map(e=>e.uid)).size===2,claws:f.events.filter(e=>e.side===1&&e.type==='fire'&&[4,6].includes(e.uid)).length};
}
function sweep(arr,extra=false){
  const c=catalog(0);
  // The first blade-and-hammer furnace cannot be used before 6s. The
  // tested controls include every configured wait, not arbitrary inputs.
  const waits=[0,6.6,7,7.5,8,8.5,9];
  const picked=eligible(arr);
  const all=c.groups.filter(g=>g.entry===1);
  // The first ready group is fixed for all direct entries. Between its
  // readiness and the first enemy hit, the first inspection at or after
  // the threshold determines the same entire trace, so deduplicate.
  const samples=picked.map(i=>{
    const r=play(i,{choice:extra?'extra':'cap',boss:'double',wait:0}),spec=r.report.spec,ops=clocks(i)['8A'];
    const passes=[...new Set(waits.map(t=>ops.find(x=>x>=Math.max(6,t))))];
    let best=null,duo=null,tries=0;
    for(const g of all)for(const t of passes){
      tries++;
      const z=battle(spec,g.items,ops,t);
      if(!z.win)continue;
      const out={...z,t,key:g.key,pose:g.pose,i};
      if(!best||z.time<best.time)best=out;
      if(z.both&&(!duo||z.time<duo.time))duo=out;
    }
    return {i,best,duo,tries};
  });
  const earliest=k=>{
    const a=samples.map(s=>s[k]).filter(Boolean).sort((x,y)=>x.time-y.time);
    return {n:a.length,range:dist(a,'time'),clear:a.filter(z=>!z.claws).length,fast:a[0]};
  };
  return {extra,n:picked.length,classes:all.length,runs:sum(samples.map(x=>x.tries)),best:earliest('best'),duo:earliest('duo')};
}
if(require.main===module){
  const arr=process.argv.includes('--test')?test:first;
  for(const b of [0,1])console.log(JSON.stringify(compact(catalog(b))));
  if(!process.argv.includes('--count'))for(const x of [false,true])console.log(JSON.stringify(sweep(arr,x)));
}
module.exports={catalog,compact,battle,sweep};
