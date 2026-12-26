'use strict';
// Counterfactual ways of presenting the same 12 cards. No changes to Run.draw.
const {assert,plans,route,count,round,runSet}=require('./journey.cjs');
const {cards,config,choices}=require('./slots.cjs');
const {allTriples}=require('./supply.cjs');
const others=cards.filter(x=>![2,8,11].includes(x));
function withFill(fixed){
  const fill=3-fixed.length;
  function sets(a,k){
    return !k?[[]]:a.flatMap((x,i)=>sets(a.slice(i+1),k-1).map(rest=>[x,...rest]));
  }
  return sets(others,fill).map(set=>[...fixed,...set]);
}
function distributions(){
  const rows={uniform:[allTriples()],separate:[[8],[2],[11],[]].map(withFill),
    paired:[[8,2],[11],[],[],[8,11],[2],[],[]].map(withFill)};
  // Each group has equal weight. Within a group, every legal fill is equally likely.
  function stats(groups){
    const marginal=Array(13).fill(0);
    let hit=0,both=0,multi=0,onlyShield=0;
    for(const group of groups)for(const t of group){
      assert.equal(t.length,3);assert.equal(new Set(t).size,3);
      const p=1/(group.length*groups.length);
      t.forEach(n=>marginal[n]+=p);
      const fixed=t.includes(8),pivot=t.includes(2)||t.includes(11);
      if(fixed||pivot)hit+=p;
      if(fixed&&pivot)both+=p;
      if(pivot&&!fixed)onlyShield+=p;
      if(t.filter(n=>[2,8,11].includes(n)).length>=2)multi+=p;
    }
    for(const x of cards)assert(Math.abs(marginal[x]-.25)<1e-10);
    return {hit:round(hit*100),both:round(both*100),onlyShield:round(onlyShield*100),multi:round(multi*100)};
  }
  return Object.fromEntries(Object.entries(rows).map(([k,x])=>[k,stats(x)]));
}
function match(n){
  const seed=n===2?131:3,fang=config(8,'FFF',false,seed),shield=config(n,'FPF',false,seed);
  const diffs={hp:[],time:[],total:[],presses:[],rest:[]};
  for(const times of plans){
    const [f,s]=[fang,shield].map(o=>route({...o,times}));
    assert(f.log.early.includes(n)&&s.log.early.includes(8)&&f.log.mark[0]===2);
    assert(f.report.win&&s.report.win);
    const sum=(r,g)=>r.battles.slice(1).reduce((v,b)=>v+g(b),0);
    for(const [key,measure] of Object.entries({hp:r=>r.report.left,time:r=>r.report.t,total:r=>sum(r,b=>b.t),
      presses:r=>sum(r,b=>b.inputs.length),rest:r=>r.receipts[6].hp})){
      diffs[key].push(Math.sign(round(measure(s))-round(measure(f))));
    }
  }
  return {seed,vsFang:Object.fromEntries(Object.entries(diffs).map(([k,x])=>[k,count(x)])),
    improve:[fang,shield].map(o=>count(runSet({...o,afterCamp:'hit'})))};
}
function equalOptions(n){
  const seed=n===2?131:3;
  return [n,8].map(id=>choices.map(o=>{
    const opts={...config(id,o,false,seed),camp:'hit',temple:'pulse'};
    return runSet(opts).filter(x=>x==='win').length;
  }));
}
if(require.main===module) console.log(JSON.stringify([distributions(),match(2),match(11),equalOptions(2),equalOptions(11)]));
module.exports={distributions,match,equalOptions};
