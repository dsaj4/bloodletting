'use strict';
const {B,assert,plans,standard,base,all,kits,go,score,batch,stats,count,round,freq,dist}=require('./habit.cjs');
function atlas(kit){
  const grid=all.map((p,path)=>{
    const a=batch({path,kit});
    assert(a.every(v=>v.later===0));
    return {path,win:a.filter(v=>v.win).length,states:freq(a,'stop'),a};
  });
  const rows=grid.flatMap(v=>v.a),stable=grid.filter(x=>x.win===plans.length);
  const out={kit,all:stable.map(v=>v.path),mix:grid.filter(x=>x.win>0&&x.win<plans.length).map(x=>[x.path,x.win]),
    freq:freq(rows,'stop'),always:stable.length,
    picks:stable.map(v=>[v.path,dist(v.a,'taps')[2],dist(v.a,'time')[1],dist(v.a,'low')[0]])};
  return {out,grid};
}
function events(r){
  return r.battles.map(b=>[b.node,round(b.start),round(b.left),round(b.t),
    b.inputs.map(a=>[a.uid,round(a.t)]),b.reason]);
}
function checkOne(){
  const r=go({kit:'one'});
  assert.equal(r.battles[0].moves,1);
  for(const b of r.battles){
    const h=B.build(b.spec);
    assert.equal(h.groups.length,1);
    assert.equal(h.byId[1].cap,16);
    assert.equal(h.byId[1].shield,7);
    assert.equal(h.byId[1].hit,19);
  }
  return events(r);
}
if(require.main===module){
  console.log(JSON.stringify(checkOne()));
  for(const kit of Object.keys(kits)){
    const {out}=atlas(kit);console.log(JSON.stringify(out));
  }
}
module.exports={atlas,events,checkOne};
