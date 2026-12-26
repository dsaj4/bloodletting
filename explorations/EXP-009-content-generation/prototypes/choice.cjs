'use strict';
// T-047. Only use real Run transactions. Never edit a balance or a combat stat here.
const J=require('./replay.cjs'),{B,assert,plans,standard,round,count,run}=J;
const {result}=require('./replay-fight.js');
const roads=J.paths.filter(path=>path[1]==='2A');
const spend=r=>{while(r.can(6))assert(r.refine(2,'hit'))};
function pay(r,k){
  if(typeof k==='function')return k(r);
  if(k==='all')return spend(r);
  if(k==='pierce')return assert(r.refine(2,k));
  if(k==='guard')return assert(r.refine(3,'shield'));
  assert(Number.isInteger(k)&&k>=0);
  for(let i=0;i<k;i++)assert(r.refine(2,'hit'));
}
function trial({road=2,now=0,later=0,...other}={}){
  return run({path:roads[road],shop:r=>{
    const k=r.node.id;
    r.log[k]={before:r.gold,hp:round(r.hero.hp),offer:[...r.shelf]};
    pay(r,k==='2A'?now:later);
    Object.assign(r.log[k],{left:r.gold,after:round(r.hero.hp)});
  },...other});
}
function end(r){
  if(!r.report.win)return r.report.node;
  return result(r.game).shots?'win':'zero';
}
const matrix=o=>plans.map(times=>end(trial({...o,times})));
const stat=a=>[a.filter(x=>x==='win'||x==='zero').length,a.filter(x=>x==='zero').length];
const cells=[0,1,2,'pierce','guard'];
function sweep(){
  assert.equal(roads.length,11);
  return roads.map((path,road)=>[path.slice(2,-2).join(' '),...[0,'all'].map(later=>
    cells.map(now=>stat(matrix({road,now,later}))))]);
}
if(require.main===module)console.log(JSON.stringify(sweep()));
module.exports={...J,result,roads,pay,spend,trial,end,matrix,stat,cells,sweep};
