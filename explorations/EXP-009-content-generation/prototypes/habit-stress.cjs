'use strict';
// Secondary stress test, after the discovery sweep. Frozen prior to
// trying the two jitter bands. The 48..78 interval intentionally straddles
// 60 ticks, the wider interval includes faster and slower responses.
const {B,go,score,seedFor,ids,sum,all,round,arms,stats,compare,reaction,assert,count,base}=require('./habit-delay.cjs');
function delays(i,floor){
  const [lo,hi]=i<=224?[48,78]:[0,120];
  let s=(Math.imul(i+1,0x41c64e6d)^Math.imul(floor+1,0x3c6ef35f))>>>0;
  return Array.from({length:30},()=>{
    s=(Math.imul(s,1664525)+1013904223)>>>0;
    return lo+Math.floor(s/2**32*(hi-lo+1));
  });
}
const costs=(i,opts)=>go({...opts,seed:seedFor(i),
  clocks:Object.fromEntries(Object.keys(B.nodes).map(k=>[k,reaction(delays(i,B.nodes[k].floor))]))});
function test(lo){
  const given=ids(lo,lo+31);
  const options=['blade','shield','right','once'];
  const scores={};
  for(const key of options){
    const a=all.flatMap((_,path)=>given.map(i=>score(costs(i,{...arms[key],path}))));
    const win=a.filter(v=>v.win);
    scores[key]=a;
    const b=given.map((_,j)=>a[base*given.length+j]);
    const full=all.flatMap((_,path)=>given.every((_,j)=>a[path*given.length+j].win)?[path]:[]);
    console.log(JSON.stringify({lo,key,stop:stats(a).stop,safe:stats(b).stop,covered:full.length,full,
      unchanged:win.filter(v=>!v.later).length,avgMoves:round(sum(a.map(v=>v.later))/a.length)}));
  }
  console.log(JSON.stringify({lo,shieldToOnce:compare(scores.shield,scores.once),
    onceToRight:compare(scores.once,scores.right),bladeToOnce:compare(scores.blade,scores.once)}));
}
if(require.main===module){test(193);test(225)}
module.exports={delays,costs,test};
