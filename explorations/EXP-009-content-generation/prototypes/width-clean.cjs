'use strict';
// Actual shop draw only. Use top-left, outside the mouth and the side
// exit column. Keep both hammers and compare the same purchased relic.
const C=require('./width-clock.cjs');
const {B,first,test,play,act,plans,eligible,clocks,assert,detail,fires,by,count,report,round,sum,dist}=C;
function attempt(i,choice='wide',mode='split',delay=null){
  let relic,ops={};
  const r=act(i,{choice,ops,shop:r=>{
    if(r.shelf[3]===17)return;
    assert(r.buy(3));relic=r.item(r.uid);
    const t=delay??(7+r.hero.extra/2);
    ops['8A']=clocks(i)['8A'].filter(v=>v>=t);
  },boss:r=>relic?{...C.layouts[mode],[relic.uid]:[1,r.box.h]}:C.layouts.shield});
  if(!relic)return null;
  const b=r.report,n=relic.n;
  const acts=fires(b),checks=acts.filter(e=>n===16||e.shield>0);
  const lost=checks.filter(e=>n===15?e.shield!==9:![16,21].includes(e.hit)).length;
  return {i,n,off:b.events.filter(e=>!e.side&&e.type==='relic'&&e.uid===relic.uid&&!e.on).length,
    checks:checks.length,lost,time:round(b.t),win:b.win,claws:fires(b,1).length>1,left:round(b.left)};
}
function audit(arr){
  const a=eligible(arr);
  const configs=[['wide','split'],['cap','stand',7],['wide','guard'],['cap','standG',7]];
  for(const [choice,k,d] of configs){
    const v=a.map(i=>attempt(i,choice,k,d)).filter(Boolean);
    const result=by(v,'n',z=>[z.length,...['win','checks','off','lost','claws'].map(key=>sum(z.map(s=>Number(s[key]))))]);
    console.log(JSON.stringify({choice,k,result}));
  }
}
if(require.main===module)audit(process.argv.includes('--test')?test:first);
module.exports={attempt,audit};
