'use strict';
const C=require('./early-search.cjs');
const {B,assert,log,round,num,sum,count,clocks,run,batch,start,begin,combine,stats,med,delta,buy,sell,weak}=C;
const policy=(pay=0,slot=4,liquidate=false)=>r=>{
  if(slot!==null){assert(r.buy(slot));if(liquidate)sell(r,r.uid)}
  buy(r,pay);
};
const simple={
  blade:{how:'blade'},guard:{how:'guard'},all:{how:'all'},weak:{how:'all',wait:weak},
  late:{how:'all',wait:8},guardNow:{how:'guard',wait:'now'},
  topG:{how:{2:[2,3],3:[4,3]}},topB:{how:{2:[2,3],1:[4,3]}}
};
const loan={
  h:{how:'loan'},g:{how:'withG'},b:{how:'withB'},
  all4:{how:[1,2,3,4]},low:{how:[1,3,4]},
  hNow:{how:'loan',wait:'now'},gNow:{how:'withG',wait:'now'},bNow:{how:'withB',wait:'now'},
  lowWeak:{how:[1,3,4],wait:weak},gLate:{how:'withG',wait:8},bLate:{how:'withB',wait:8}
};
function best(menu,axis='end'){
  const better=(x,y)=>x.w!==y.w?x.w:x[axis]!==y[axis]?x[axis]>y[axis]:x.taps!==y.taps?x.taps<y.taps:x.t<y.t;
  return Object.values(menu).reduce((a,b)=>a.map((v,j)=>better(b[j],v)?b[j]:v));
}
function table(a,node,pay,menu){
  const scores={};
  for(const [label,plan] of Object.entries(menu)){
    scores[label]=run(a,{node,pay,...plan,stop:true}).map(x=>({...x,label}));
  }
  return scores;
}
function test(a,node,n,extra={}){
  const menu={...simple,...(n?loan:{}),...extra},plans={};
  let base;
  for(const price of [0,1,2,'shield','pierce']){
    const s=table(a,node,policy(price,n?4:null),menu);
    const high=best(s);
    if(!price)base=high;
    plans[price]={s,high};
    log({node,n,price,nr:a.length,ready:stats(high),vs:delta(high,base),fast:count(high.map(x=>x.label)),
      can: Object.entries(s).map(([k,q])=>[k,stats(q).full,stats(q).w]).sort((x,y)=>y[1]-x[1]).slice(0,3)});
  }
  return plans;
}
function divide(a){
  const sections=Object.groupBy(a,i=>start(i).initial[4]);
  for(const node of ['3A','3B']){
    test(a,node,0);
    for(const [n,v] of Object.entries(sections))test(v,node,+n);
  }
}
if(require.main===module)divide(batch());
module.exports={...C,policy,simple,loan,best,table,test,divide};
