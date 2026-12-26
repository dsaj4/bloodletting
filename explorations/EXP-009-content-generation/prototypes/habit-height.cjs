'use strict';
const {B,assert,plans,standard,all,kits,base,batch,go,score,lift,stats,compare,round,count,freq,dist,by,tick}=require('./habit-check.cjs');
function describe(r){
  return r.battles.map(b=>({id:b.node,in:round(b.start),left:round(b.left),over:round(b.t),
    fired:b.inputs.map(x=>round(x.t)),ready:b.events.filter(e=>e.type==='ready'&&!e.side).map(e=>[round(e.t),e.sub]),
    wet:b.events.filter(e=>e.type==='sub'&&!e.side&&e.on).map(e=>[round(e.t),round(e.pool)]),blocked:round(b.me.absorbed),loss:b.reason}));
}
function grid(name,options){
  const list=[],fail=[],stable=[];
  for(const [path,p] of all.entries()){
    const rows=batch({path,...options});
    list.push(...rows);
    if(rows.every(x=>x.win))stable.push(path);else fail.push([path,freq(rows,'stop')]);
  }
  return {name,paths:stable.length,stable,stop:freq(list,'stop'),worst:dist(list.filter(v=>v.win),'low')[0],fail};
}
const changes=kit=>({
  fixed:{kit},...(['blade','shield'].includes(kit)?{up:{kit:lift(kit,2)}}:{}),
  cap3:{kit,rests:{'3C':'cap'}},cap7:{kit,rests:{'7A':'cap'}},
  forge3:{kit,rests:{'3C':'forge'}},forge7:{kit,rests:{'7A':'forge'}},
  heart:{kit,heart:1},pay5:{kit,pay:{'6C':5}},elite:{kit,path:17},
  early:{kit,path:3},restCap:{kit,rest:'cap'}
});
function table(kit){
  const samples=changes(kit);
  return Object.fromEntries(Object.entries(samples).map(([tag,o])=>{
    const t=stats(batch(o));return [tag,[t.stop,t.time[1],t.taps[1],t.left[1],t.gold[1]]];
  }));
}
function stopPress(kit='one'){
  const r=go({kit});
  return r.battles.map(b=>{
    const before=[];
    for(let k=0;k<=b.inputs.length;k++){
      const f=B.fight(b.spec,B.enemy(B.nodes[b.node].type));
      for(const step of b.inputs.slice(0,k)){f.advance(step.t);assert(f.click(step.uid))}
      f.advance(80);assert(f.done);
      before.push([k,f.win,round(f.t)]);
    }
    return [b.node,before];
  });
}
if(require.main===module){
  if(process.argv.includes('--map')){
    for(const kit of ['blade','shield']){
      console.log(JSON.stringify(grid(kit+' up',{kit:lift(kit,2)})));
      console.log(JSON.stringify(grid(kit+' cap',{kit,rest:'cap'})));
    }
  }else{
    for(const kit of ['initial','one','blade','shield'])console.log(kit,JSON.stringify(table(kit)));
    for(const kit of ['one','blade','shield'])console.log(kit,JSON.stringify(describe(go({kit}))),JSON.stringify(stopPress(kit)));
    console.log(JSON.stringify(describe(go({kit:lift('blade',2)}))));
  }
}
module.exports={describe,grid,changes,table,stopPress};
