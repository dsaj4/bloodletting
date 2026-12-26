'use strict';
// Compare the reachable paths around the whole act. Visible 4B mark can
// inform a decision. The result of 5B, boss cadence and seed cannot.
const C=require('./width-clock.cjs');
const {assert,first,test,play,rows,report,vs,eligible,plans,round,dist,fires,clocks,group,count,sum}=C;
const strategies={
  wide:plans.wide, bothWide:{...plans.wide,pre:'double'},fastPre:{...plans.wide,pre:'heavyB'},
  old:plans.old,bothOld:{...plans.old,pre:'double'},
  holdPre:{...plans.wide,pre:'lineBlade'},oldGuard:plans.guard,oldFast:plans.sThree,trade:plans.sell,ignore:plans.pass
};
function controls(arr){
  const ids=eligible(arr),log=v=>console.log(JSON.stringify(v));
  const all=Object.fromEntries(Object.entries(strategies).map(([k,o])=>[k,rows(ids,o)]));
  for(const [k,a] of Object.entries(all)){
    const ref=k==='bothOld'?all.bothWide:all.fastPre;
    log([k,report(a),vs(ref,a).all]);
  }
  const s=all.wide;
  const old=all.old,roll=rows(ids,plans.roll);
  log({wait5vsOld:vs(all.holdPre,old).all,
    equalBoss:roll.every((v,j)=>v.time===old[j].time&&v.claws===old[j].claws),
    gains:s.filter((v,j)=>!v.claws&&old[j].claws).map(v=>v.i),
    losses:s.filter((v,j)=>v.claws&&!old[j].claws).map(v=>v.i),
    preLater:ids.filter(i=>play(i).battles[1].t>play(i,plans.old).battles[1].t).length});
  const why=C.by(s,r=>r.extra,a=>({
    later:a.filter(r=>r.third>=11.375).length,
    ready:dist(a,'ready'),success:dist(a.filter(r=>!r.claws),'third'),
    fail:a.filter(r=>r.claws).map(r=>[r.i,r.first,r.ready,r.second,r.third])}));
  log(why);
}
function drive(i,{choice='wide',boss='split',threshold=7,gap=0.2}={}){
  // Artificial timing only, for an explicitly marked laboratory drill.
  // Checks start at the chosen instant. The real engine handles full,
  // opposing actions and the order of the two eligible releases.
  const ts=[];
  for(let frame=Math.round(threshold*120);frame<60*120;frame+=Math.round(gap*120))ts.push(frame/120);
  const r=play(i,{choice,boss,wait:0,ts});
  assert.equal(r.report.node,'8A');
  return r;
}
function stress(arr){
  const log=v=>console.log(JSON.stringify(v));
  const cases=eligible(arr),held=cases.map(i=>play(i));
  for(const pre of [0,1]){
    const s=held.find(r=>r.hero.extra===pre);
    assert(s);const i=s.runId,t=7+pre/2;
    const trials=[t-1/120,t,t+1/120,8].map(threshold=>{
      const r=drive(i,{threshold});
      const b=r.report,ready=b.events.find(e=>!e.side&&e.type==='ready'&&e.uid===4);
      return [round(threshold),round(fires(b)[0].pool),round(ready.t),round(b.t),round(b.left),fires(b,1).length];
    });
    const byDelay=[.1,.2,.3,.4,.5,.6].map(gap=>{
      const r=drive(i,{threshold:t,gap});
      return [gap,round(r.report.t),fires(r.report,1).length];
    });
    log({i,pre,trials,byDelay});
  }
}
if(require.main===module){
  const arr=process.argv.includes('--test')?test:first;
  controls(arr);stress(arr);
}
module.exports={...C,controls,strategies,drive,stress};
