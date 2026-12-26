'use strict';
// Added after 961-1216. Frozen for 1217-1472. All decisions still take
// only the projection; knowing a future tag is a separate, named variant.
const J=require('./milestone.cjs');
const {first,again,seal,sheets,score,group,sig,profile,choose,simulate}=J;
function decide(v){
  const proven=v.cup||v.hit>=2;
  const cautious=proven||v.dual>=49||(v.dual>=48&&v.limit===60);
  const simple=proven||v.limit===60;
  return {gear:proven?'D':'W',marked:simple?'D':'W',cautious:cautious?'D':'W'};
}
function order(v,noDam){
  if(noDam&&v.dual>=41)return 'D';
  return decide(v).cautious;
}
function follow(slips){
  return slips.map(s=>({...s,plan:{...s.plan,...decide(s.v),
    noDam:order(s.v,true),hasDam:order(s.v,false)}}));
}
function cut(rows){
  return group(rows,r=>r.k,a=>{
    const modes={base:r=>r.plan.rule,gear:r=>decide(r.v).gear,
      marked:r=>decide(r.v).marked,cautious:r=>decide(r.v).cautious,
      signal:r=>order(r.v,r.risk===0)};
    return Object.fromEntries(Object.entries(modes).map(([m,f])=>{
      const v=score(a,f);return [m,[v.lost,v.avoidable,v.slow,v.wait,v.exposed]];
    }));
  });
}
if(require.main===module){
  const arr=process.argv.includes('--test')?again:first;
  const slips=follow(sheets(arr));
  console.log(JSON.stringify(seal(slips)));
  if(!process.argv.includes('--seal'))console.log(JSON.stringify(cut(simulate(slips))));
}
module.exports={decide,order,follow,cut};
