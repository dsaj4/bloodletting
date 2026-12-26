'use strict';
// Later control. Give the same lower pair the right to stop clicking.
// The scheduler knows only the number of prior successful releases.
const {B,assert,plans,ids,go,clocks,seedFor,stats,score,extra,discover,options,compare,round,dist,run}=require('./habit-money.cjs');
function limit(times,cap){
  return function*(f){
    for(const t of times){
      if(f.inputs.length===cap){yield 80;return}
      yield t;
    }
  };
}
function restHands(i,cap,first=Infinity,o=options.safe){
  const raw=clocks(i);
  return go({...o,seed:seedFor(i),clocks:{...raw,'1A':limit(raw['1A'],first),'8A':limit(raw['8A'],cap)}});
}
function inspect(list){
  const a=list.map(i=>score(run(i,options.safe)));
  const b=list.map(i=>score(run(i,options.guard)));
  for(const [cap,first] of [[2,Infinity],[2,1],[1,Infinity]]){
    const all=list.map(i=>restHands(i,cap,first));
    const s=all.map(score);
    const delta=base=>s.flatMap((v,i)=>v.win&&base[i].win?[{time:round(v.time-base[i].time),left:round(v.left-base[i].left)}]:[]);
    console.log(JSON.stringify({cap,first:String(first),summary:stats(s),versusNormal:compare(a,s),
      addedTime:dist(delta(a),'time'),addedVsGuard:dist(delta(b),'time'),
      lossAfterTwo:dist(all.filter(q=>q.report.win).map(q=>({last:round(q.report.t-q.report.inputs.at(-1).t)})),'last')}));
  }
}
if(require.main===module){
  for(const list of [discover,extra,ids(385,512)])inspect(list);
}
module.exports={restHands,limit,inspect};
