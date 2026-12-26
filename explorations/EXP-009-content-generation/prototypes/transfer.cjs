'use strict';
// Follow-up, after inspecting the invented fights. No re-tuning in this check.
// At full HP, use the same two placements and four policies on all existing opponents.
// Compare them *pairwise* and also compare the best results available to each side.
const assert=require('node:assert/strict');
const {B,player,plans,standard,compare,count,round}=require('./trial.cjs');
const positions=[[1,1],[3,2]],behaviors=['ready','feed','clear','both'];
function run(k,pos,p,times){
  const f=B.fight(player(1,1,[2,5],[3,3],pos),B.enemy(k));
  const cup=f.me.byId[1],hammer=f.me.byId[2];
  for(const t of times){
    f.advance(t);
    if(f.done)break;
    const ready=f.me.groups.filter(g=>B.full(g) &&
      !((p==='feed'||p==='both')&&g===cup&&!hammer.stat.used)&&
      !((p==='clear'||p==='both')&&g.hit&&f.foe.shield>0));
    ready.sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if(ready.length)assert(f.click(ready[0].id));
    if(f.done)break;
  }
  assert(f.done);
  return {win:f.win,hp:round(f.me.hp),enemy:round(f.foe.hp),end:round(f.t),shield:round(f.me.ledger.absorbed)};
}
function results(k){
  assert.deepEqual(plans[16],standard);
  const matrix=plans.map(t=>positions.map(pos=>behaviors.map(p=>run(k,pos,p,t))));
  const select=(v,j)=>j===4?v.reduce((a,b)=>a.hp>=b.hp?a:b):v[j];
  const summary=[...behaviors,'best'].map((p,i)=>{
    const rows=matrix.map(pair=>pair.map(v=>select(v,i)));
    return {p,join:count(rows.map(([a,b])=>compare(b,a))),
      wins:positions.map((_,i)=>rows.filter(v=>v[i].win).length),
      standard:rows[16].map(v=>v.hp)};
  });
  return summary;
}
if(require.main===module){
  for(const k of Object.keys(B.enemyInfo))console.log(k,JSON.stringify(results(k)));
}
module.exports={run,results};
