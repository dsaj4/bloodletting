'use strict';
const C=require('./early.cjs');
const {B,assert,round,clocks,log,run,stats,batch,start,begin,combine,med,delta,num,count}=C;
const split={1:[1,1],2:[3,1]},splitG={3:[1,1],2:[3,1]},tri={1:[1,1],2:[3,1],3:[3,3]};
const weak=(f,g)=>!g.pierce&&g.hit&&f.foe.shield>=g.hit?false:g;
const clot=(f,g)=>!g.pierce&&g.hit&&f.foe.shield>0&&f.foe.hp>g.hit-f.foe.shield+1e-8?false:g;
const tactics={full:{},ready:{wait:'now'},smart:{wait:weak},finish:{wait:clot},
  blade:{how:'blade'},guard:{how:'guard'},single:{how:'hammer'},
  std:{how:'stdAll'},top:{how:'initialBoard'},split:{how:split},splitG:{how:splitG},tri:{how:tri},
  block:{wait:8},later:{wait:10},end:{wait:12}};
tactics.top.how={1:[3,5],2:[2,3],3:[4,2]};
function screen(a,node,menu,opts={}){
  const base=run(a,{node,stop:true});
  for(const [id,plan] of Object.entries(menu)){
    const v=run(a,{node,...opts,...plan,stop:true});
    const z=stats(v);
    log({node,id,pass:z.w,med:z.mid.slice(1,5),full:z.full,tap:z.tap,vs:delta(v,base)});
  }
}
if(require.main===module)for(const node of ['3A','3B'])screen(batch(),node,tactics);
module.exports={...C,tactics,weak,clot,screen};
