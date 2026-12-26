'use strict';
const C=require('./timing-pair.cjs');
const {B,assert,reach,clocks,summary,cmp,stats,count,first,test}=C;
// Diagnostic only. Both simulations have to agree on a legal input after
// the opener. No playable policy has access to its other possible future.
function common(x,key,defend=false){
  const b=x[key],ts=clocks(x.i)[b.node];
  const pair=[0,1].map(()=>B.fight(b.spec,B.enemy(b.type)));
  for(const t of ts){
    for(const f of pair)f.advance(t);
    if(pair.some(f=>f.done))break;
    if(pair[1].inputs.length===0){
      for(const [j,f] of pair.entries()){
        const g=f.me.byId[1];
        if(!f.inputs.length&&B.full(g)&&(!j||f.me.pool+g.cap>=f.me.row-1e-8))assert(f.click(g.id));
      }
      continue;
    }
    const g=(defend?[1,2]:[2,1]).find(n=>pair.every(f=>B.full(f.me.byId[n])));
    if(g)for(const f of pair)assert(f.click(g));
    if(pair.some(f=>f.done))break;
  }
  const [a,d]=pair;
  assert(a.inputs[0].t<d.inputs[0].t);
  assert.deepEqual(a.inputs.slice(1),d.inputs.slice(1));
  return pair.map(f=>{
    if(!f.done)f.advance(80);
    assert(f.done);
    return {...summary({...b,win:f.win,events:f.events,t:f.t,left:f.me.hp},x.i),
      inputs:f.inputs.map(e=>[C.round(e.t),e.uid])};
  });
}
function report(batch){
  const list=batch.map(reach);
  for(const k of ['pre','boss'])for(const defend of [false,true]){
    const data=list.map(a=>common(a,k,defend));
    const now=data.map(v=>v[0]),line=data.map(v=>v[1]);
    console.log(JSON.stringify({k,defend,now:stats(now),line:stats(line),taps:count(now.map(r=>r.taps)),vs:cmp(now,line),example:data[0]}));
  }
}
if(require.main===module)report(process.argv.includes('--test')?test:first);
module.exports={common,report};
