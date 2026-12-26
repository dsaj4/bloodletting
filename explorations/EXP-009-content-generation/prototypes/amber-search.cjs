'use strict';
const C=require('./amber.cjs');
const {B,trip,late,catalog,round,log,assert,cases,duel,med,count,clocks,slot}=C;
function screen(i,n,track){
  const opts={dam:late,take:n,...(track==='shop'?{shop:true,pay:6}:track==='std'?{pre:'stdAll',normal:true,dam:'stdAll'}:{})};
  const r=trip(i,opts),spec=r.report.spec;
  assert(r.report.node==='8A'&&r.offers[1][2]===n);
  return {spec,times:clocks(i)['8A']};
}
function test(list,n,track){
  const states=list.map(i=>screen(i,n,track)),w=B.bottles[states[0].spec.bottle].w;
  const out=[];
  for(const p of catalog(w)){
    if(!p.id.includes('H'))continue;
    for(const wait of p.id.includes('/')?['now','line']:['now']){
      const a=states.map(({spec,times})=>duel(C.P.specAt(spec,p.where),B.enemy('boss'),times,{wait}));
      const left=a.map(v=>v.win?v.left:0);
      out.push({name:p.id+(wait==='line'?'*':''),mean:round(C.sum(left)/left.length),med:med(a,'left'),taps:med(a,'taps'),
        floor:Math.min(...left),left});
    }
  }
  out.sort((a,b)=>b.mean-a.mean||a.taps-b.taps);
  const best=list.map((i,j)=>out.reduce((top,v)=>v.left[j]>top.left[j]?v:top,out[0]));
  log({n,track,scanned:out.length,top:out.slice(0,10).map(({name,mean,taps,floor})=>[name,mean,taps,floor]),
    fixed:out[0].left,names:count(best.map(v=>v.name)),oracle:best.map((v,j)=>v.left[j])});
}
if(require.main===module)for(const track of ['dam','shop','std'])for(const n of [8,11])test(cases(),n,track);
module.exports={...C,screen,test};
