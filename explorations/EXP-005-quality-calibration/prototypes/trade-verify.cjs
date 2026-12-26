'use strict';
// Full rerun with --all covers all 462 x 64 warning comparisons. No generated files.
const assert=require('node:assert/strict');
const C=require('./trade-combat.cjs'),E=require('./trade-economy.cjs');
const {plans}=require('./matrix.cjs');
const deep=assert.deepEqual;
function sampleStrip(){
  const c=C.layouts(4).find(x=>x.id==='3511');
  const out={};
  for(const gap of [200,400])for(const delay of [1.2,1.35,1.5])for(const save of [false,true]){
    const z=C.play(c,plans[gap===200?16:40],delay,1.1,false,true,save);
    const take=(side,kind,id)=>z.events.find(e=>e[1]===side&&e[2]===kind&&(!id||e[3]===id));
    const blade=take('own','fire',1);
    out[[gap,delay,Number(save)].join('/')]=[take('enemy','warn',4)?.[0],take('enemy','fire',4)?.[0]??null,
      take('enemy','unshield')?.[0]??null,blade?.[0],blade?.[4],blade?.[5],
      z.firstBreak,z.end,z.hp];
  }
  return out;
}
const page=require('node:fs').readFileSync(require('node:path').join(__dirname,'trade-window.html'),'utf8');
const strip=JSON.parse(page.split('<script id="rows" type="application/json">')[1].split('</script>')[0]);
deep(strip,sampleStrip());
console.log('All 12 timeline scenarios match their replays.');
if(process.argv.includes('--strip'))process.exit(0);
const aggregates=E.run();
deep(aggregates.cash.ordinary.best,{4:4,6:80,7:136});
deep(aggregates.cash.elite.best,{6:35,8:85});
deep(aggregates.cash.canBuy,[0,30,30]);
assert.equal(aggregates.cash.checks,192);
assert.equal(aggregates.cash.moreIfMax,8);
for(const t of aggregates.tests){
  deep(t.counts,{'111':10,'001':1});
  const [,pair]=t.early.find(([k])=>k.endsWith('3B'));
  deep(pair.map(o=>o.hp),[12.33,12.33]);
}
for(const r of E.match('3A'))deep(r.summary,{pierce:56,twice:296,draw:154});
for(const r of E.match('3B')){
  deep(r.wins,{both:441,neither:14,pierce:51,twice:0});
  deep([r.fix.any,r.fix.shield,r.fix.blade,r.fix.min],[51,51,51,16]);
  deep(r.picks.pierce.across64,[44,1]);
  assert.equal(r.fix.first.across64,57);
}
console.log('Reward, shop, routes and rearrangement checks passed.');
const data=C.run();
for(const [n,miss] of [[8,0],[9,28],[4,58]]){
  for(const gap of [200,400]){
    const {supply,ready}=data[n+'-'+gap];
    deep([supply.direct.expected,supply.direct.short],[390,miss]);
    deep([supply.upstream.total,supply.upstream.any,supply.upstream.heldAny],[38,0,38]);
    deep([ready.pair.gain,ready.pair.loss,ready.midOnly],[0,0,0]);
  }
}
deep(data['4-400'].slow.totals.map(t=>[t.wins,t.interrupts]),[[27,164],[23,168],[23,168]]);
deep(data['4-200'].slow.totals.map(t=>[t.wins,t.interrupts]),[[23,163],[23,174],[23,174]]);
for(const row of C.layouts(4).filter(x=>['3511','3521','3531','3551'].includes(x.id))){
  const scenarios=[[1.2,false],[1.5,false],[1.5,true]].map(([delay,save])=>{
    const result=C.play(row,plans[40],delay,1.1,false,true,save);
    const expire=result.events.find(e=>e[1]==='enemy'&&e[2]==='unshield')[0];
    const blade=result.events.find(e=>e[1]==='own' && e[2]==='fire' && e[3]===1);
    return [expire,blade[0],blade[4],blade[5],result.firstBreak,result.end,result.hp];
  });
  deep(scenarios,[[13.075,13.2,5,0,null,18,2.5],[13.375,13.2,0,5,18.4,19.25,0],
    [13.375,13.6,5,0,null,18,2.5]]);
  console.log(row.id,JSON.stringify(scenarios));
}
console.log('Preview, warning and four paired timelines passed.');
if(process.argv.includes('--all')){
  const clocks=C.follow(plans.map((_,i)=>i));
  const sum=fn=>clocks.reduce((acc,r)=>acc+fn(r),0);
  const pair=k=>['unchangedWin','gain','loss','unchangedLoss'].map(a=>sum(r=>r[k][a]));
  const summary={wins:pair('ww'),interrupts:pair('ib'),
    after:sum(r=>r.addedAfter),lossWithBreak:sum(r=>r.lostAndInterrupted),
    clocksImproving:clocks.filter(r=>r.ww.gain>0).length,
    clocksRegressing:clocks.filter(r=>r.ww.loss>0).length};
  console.log(summary);
  deep(summary,{wins:[1512,49,178,27829],interrupts:[4876,5378,0,19314],
    after:4,lossWithBreak:15,clocksImproving:13,clocksRegressing:9});
}
