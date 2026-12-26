'use strict';
const C=require('./four-check.cjs');
const {B,trip,score,series,late,prize,batch,log,round,offered,group,stat,med,count,cmp,shot,assert}=C;
const low={dam:late,boss:r=>+r.hero.hp.toFixed(1)<50?'guard':'all'};
function lastCheck(a){
  const run=o=>series(a,{rest:'forge',...o}),lateRun=run({dam:late}),adaptive=run(low),early=run({}),rested=run({dam:late,rest:'heal'});
  const alt=run({dam:late,boss:'guard'}),plain=run({shop:true});
  const loss=v=>v.filter(x=>!x.win).map(x=>x.i);
  const gain=lateRun.map((v,j)=>[round(v.dam-early[j].dam),v.dtime-early[j].dtime,v.atDam-early[j].atDam]);
  log({N:a.length,loss:[early,lateRun,adaptive,rested,alt,plain].map(loss),gain:count(gain),changed:adaptive.filter(v=>v.changes).map(x=>x.i),vs:cmp(adaptive,lateRun),vsHeal:cmp(adaptive,rested),start:count(lateRun.map(v=>v.max)),
    taps:count(adaptive.map(v=>v.taps)),heal:stat(rested),no:stat(plain)});
}
function duel(i,n,rest,o={}){
  const r=trip(i,{...prize(n,'shield',false,true),rest,...o}),b=r.report,v=score(r);
  const hit=shot(b)[1];
  assert.equal(b.node,'8A');
  return {...v,quick:!!hit&&hit.t<11.375-1e-8,preTime:+shot(r.battles[1])[1].t.toFixed(1),
    strike:hit&&round(hit.t),claws:shot(b,1).filter(e=>[4,6].includes(e.uid)).length};
}
const select=(a,b,fn)=>a.map((v,j)=>fn(v,j)?v:b[j]);
function examine(a){
  const draws=offered(a);
  for(const n of [8,11]){
    const arr=group(draws,n),collect=(rest,o)=>arr.map(i=>duel(i,n,rest,o));
    const heal=collect('heal'),forge=collect('forge'),lateUse=collect('heal',{dam:late});
    const habit=select(forge,heal,v=>v.preTime<=11.3);
    const best=select(forge,heal,(v,j)=>v.left>heal[j].left);
    const shop=collect('heal',{shop:true,pay:6});
    const all=series(arr,{dam:late});
    const until=(rows,sub)=>rows.filter((v,j)=>forge[j].quick===sub);
    const compare=a=>[cmp(a,heal),cmp(a,forge),cmp(a,best)];
    log({n,total:arr.length,w:[heal,forge,shop].map(z=>z.filter(v=>v.win).length),vs:cmp(forge,heal),
      quick:cmp(until(forge,true),until(heal,true)),slow:cmp(until(forge,false),until(heal,false)),
      healVsAll:cmp(heal,all),forgeVsAll:cmp(forge,all),claws:[count(heal.map(v=>v.claws)),count(forge.map(v=>v.claws))],
      later:cmp(lateUse,heal),habit:compare(habit),shop:compare(shop),early:count(forge.map(v=>v.quick))});
  }
  const both=draws.filter(v=>v.loot.includes(8)&&v.loot.includes(11)).map(v=>v.i);
  const get=(n,r)=>both.map(i=>duel(i,n,r));
  const h8=get(8,'heal'),h11=get(11,'heal'),f8=get(8,'forge'),f11=get(11,'forge');
  const best=(a,b)=>select(a,b,(v,j)=>v.left>=b[j].left);
  log({both:both.length,pairs:both.slice(0,8),heal:cmp(h8,h11),forge:cmp(f8,f11),free:cmp(best(h8,f8),best(h11,f11))});
}
if(require.main===module){if(process.argv.includes('--last'))lastCheck(batch());examine(batch())}
module.exports={...C,duel,examine,lastCheck,low};
