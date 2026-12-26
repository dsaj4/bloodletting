'use strict';
const C=require('./four-turn.cjs');
const {first,test,batch,trip,score,log,stat,cmp,series,gate,late,kits,count,med,round,assert,shot,B}=C;
const slots={join:[1,3,2,4],blade:[4,3,2],shield:[1,4,2],hammer:[1,3,4],only:[4,2]};
function add(r,how='join',wait=false){
  const p=r.item(4);
  if(!p)return wait?late:'all';
  let total=0,where={};
  for(const id of slots[how]){
    where[id]=[total,1];
    total+=B.dimensions(r.item(id))[0];
  }
  let start=4-Math.floor(total/2);
  for(const v of Object.values(where))v[0]+=start;
  return {...(wait?late:{}),id:how,where};
}
const prize=(n,how,wait=false,keep=false)=>({take:n,dam:r=>add(r,how,wait),boss:keep?r=>add(r,how):'all'});
const offered=list=>list.map(i=>{
  const r=trip(i,{stop:'5B'});assert(r.report.win&&r.stage==='loot');return {i,loot:r.loot};
});
const group=(list,n)=>list.filter(v=>v.loot.includes(n)).map(v=>v.i);
const brief=(rows,base)=>{
  const d=rows.filter(v=>v.pass),w=rows.filter(v=>v.win);
  const mid=(a,k)=>a.length?round(med(a,k)):null;
  return [d.length,w.length,...['dam','atDam','dtime'].map(k=>mid(d,k)),mid(w,'left'),cmp(rows,base)];
};
function explore(list){
  const draws=offered(list);
  for(let n=1;n<=12;n++){
    const a=group(draws,n),rows=o=>series(a,{rest:'forge',...o});
    const base=rows({dam:late}),out={n,N:a.length,base:brief(base,base)};
    for(const how of Object.keys(slots)){
      out[how]=brief(rows(prize(n,how)),base);
      if(how==='hammer')continue;
      out[how+'Keep']=brief(rows(prize(n,how,false,true)),base);
    }
    log(out);
  }
}
if(require.main===module)explore(batch());
module.exports={...C,add,prize,offered,group,brief,slots};
