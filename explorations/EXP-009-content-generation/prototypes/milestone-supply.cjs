'use strict';
const J=require('./milestone.cjs');
const {first,again,source,sheets,pairs,simulate,profile,group,dist,sum,round,seal}=J;
const sample=(rows,m)=>{
  const x=J.score(rows,m);
  return [x.win,x.lost,x.avoidable,x.slow,x.exposed];
};
function book(slips,opts={}){
  const rows=simulate(slips,opts);
  return group(rows,r=>r.k,a=>[a.length,...['wide','dual','rule','danger'].map(m=>sample(a,m))]);
}
function run(arr){
  // Matched histories only. Commit before touching any combat result.
  const log=v=>console.log(JSON.stringify(v));
  const regular=sheets(arr,.55,'duo');
  for(const at of [0,1]){
    log({at,both:book(regular,{at})});
  }
  const high=sheets(arr,.75,'duo');
  log({rate:.75,picks:seal(high).fixed,both:book(high,{rate:.75})});
}
if(require.main===module)run(process.argv.includes('--test')?again:first);
module.exports={sample,book,run};
