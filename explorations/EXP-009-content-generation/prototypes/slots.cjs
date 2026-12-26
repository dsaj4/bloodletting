'use strict';
const {B,assert,count,round,route,plans,state}=require('./journey.cjs');
const ids=['5B','6B','8A'];
const choices=['PPP','FFF','FPP','PFP','PPF','FFP','FPF','PFF']; // F first reward, P pact.
const cards=Array.from({length:12},(_,i)=>i+1);
function offers(seed,pool=cards){
  // The only draws through 4B are the opening reward and the two temple marks.
  const r=new B.Run(seed);
  const offered=r.draw(pool,3);
  const mark=r.draw([1,2])[0];r.draw([1,2]);
  return {offered,bonus:mark===1};
}
function locate(n,bonus){
  for(let s=0;s<5000;s++){
    const a=offers(s);
    if(a.bonus===bonus&&a.offered.includes(n))return s;
  }
  assert.fail('missing offer');
}
function config(n,order,bonus=false,seed=locate(n,bonus)){
  assert(choices.includes(order));
  const slot=(r,p)=>({...p,[r.acquired.early]:[4,4]});
  return {seed,early:n,via:'5B',temple:'split',
    kit:Object.fromEntries(ids.map((id,i)=>[id,order[i]==='P'?'pierce':'base'])),
    edit:Object.fromEntries(ids.filter((id,i)=>order[i]==='F').map(id=>[id,slot]))};
}
function row(n,order,bonus=false,override={}){
  const cfg=config(n,order,bonus);
  return plans.map(times=>{
    const r=route({...cfg,times,...override});
    assert.equal(r.log.mark[0]===1,bonus);
    assert(r.log.early.includes(n));
    return state(r);
  });
}
const codes={win:'W','5B':'5','6B':'6','8A':'8'};
const line=xs=>xs.map(x=>codes[x]).join('');
const wins=s=>[...s].filter(x=>x==='W').length;
function matrix(bonus){
  const out={};
  for(const n of cards){
    out[n]={PPP:line(row(n,'PPP',bonus))};
    for(const o of choices.slice(1))out[n][o]=line(row(n,o,bonus));
    if(n===9)assert.equal(new Set(Object.values(out[n])).size,1);
  }
  return out;
}
function gain(routes,baselines,mods){
  const indices=plans.map((_,i)=>i);
  const any=(set,i)=>set.some(o=>routes[o][i]==='W');
  return indices.filter(i=>!any(baselines,i)&&any(mods,i));
}
function rank(r){
  return choices.map(o=>[o,wins(r[o])]).sort((a,b)=>b[1]-a[1])[0];
}
function report(out){
  console.log('n',choices.join(' '),'new schedules vs both fixed, best, rescues by that one plan');
  for(const n of cards){
    const r=out[n],fixed=choices.slice(0,2);
    const [o,w]=rank(r);
    console.log(n,choices.map(k=>wins(r[k])).join(' '),gain(r,fixed,choices.slice(2)).length,o,w,gain(r,fixed,[o]).length);
  }
}
if(require.main===module){
  const bonus=process.argv.includes('--bonus'),data=matrix(bonus);
  if(process.argv.includes('--json'))console.log(JSON.stringify(data));else report(data);
}
module.exports={B,assert,count,round,route,plans,state,ids,choices,cards,offers,locate,config,row,line,wins,matrix,gain,rank,report};
