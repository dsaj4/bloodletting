'use strict';
// One-factor replay and a separate, implementable, post-reveal policy.
// Waiting for an observed elite uses no information at milestone time.
const J=require('./milestone.cjs');
const {assert,B,source,probe,pairs,first,again,times,sheets,round,count,sum,group}=J;
function sample(tick){
  const s=source(1424,'bank');
  const t=times(s.i,0);
  const u=t.indexOf(5.675);
  assert(u>0&&t[u-1]<tick/B.HZ&&tick/B.HZ<t[u+1]);
  const edited=t.with(u,tick/B.HZ);
  const r=probe(s,['elite','rush'],{change:'dual',kit:'shield',policy:'wait',clocks:[edited,times(s.i,1)]});
  const [a,b]=r.probes;
  const hit=r.battles[0].events.find(e=>e.side&&e.type==='fire'&&e.hit);
  const cast=r.battles[0].events.filter(e=>!e.side&&e.type==='fire');
  assert.equal(cast[0].t,tick/B.HZ);
  return [tick,round(cast[0].t),hit.damage,a.after.hp,b.left,b.win,cast.slice(1).map(e=>round(e.t))];
}
function pivot(){
  const a=[681,705,706,720].map(sample);
  assert.deepEqual(a.map(r=>r[5]),[false,false,true,true]);
  for(const r of a)assert.deepEqual(r[6],a[0][6]);
  return a;
}
function intervention(slips){
  const arr=slips.filter(s=>['bank','cover'].includes(s.k));
  const lines=pairs.filter(p=>p.includes('elite'));
  return group(arr,s=>s.k,g=>{
    const results=g.flatMap(s=>lines.map(p=>{
      const opts={change:'dual',kit:'shield',policy:'wait'};
      const raw=source(s.i,s.k),x=probe(raw,p,opts);
      const clocks=p.map((k,j)=>times(s.i,j).filter(t=>k!=='elite'||t>=6));
      const y=probe(raw,p,{...opts,clocks});
      return {i:s.i,rule:s.plan.rule,shift:[x,y].map(r=>r.report.win?'W':'L').join('')};
    }));
    const audit=a=>({n:a.length,v:count(a.map(r=>r.shift)),affected:new Set(a.filter(r=>r.shift==='LW').map(r=>r.i)).size});
    return {all:audit(results),picked:audit(results.filter(r=>r.rule==='D'))};
  });
}
if(require.main===module){
  console.log(JSON.stringify(pivot()));
  console.log(JSON.stringify(intervention(sheets(process.argv.includes('--test')?again:first))));
}
module.exports={pivot,intervention};
