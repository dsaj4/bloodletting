'use strict';
// Synthetic input for validation only. No player answers or exports written.
const assert=require('node:assert/strict');
const S=require('./first-hit-core.js');
const {report}=require('./first-hit-report.cjs');
const {pack,examples}=require('./first-hit-cases.cjs');
const tap=(tick,right=false,ok=true)=>({tick,x:right?620:340,y:700,uid:right?4:2,shown:tick-1,ok,device:'mouse'});
function make(row,presses){
  return {row,presses,result:S.replay(row,presses),view:[1200,820,1198,1],interruptions:[],forecast:'',notes:'',manual:false};
}
const streak=make(14,[tap(719,false,false),tap(840),tap(1200),tap(1224,true)]);
const missed=make(15,[tap(900),tap(1260,true),tap(1365)]);
assert.equal(streak.result.reason,'clear');
assert.equal(missed.result.reason,'follow');
assert.equal(make(14,[]).result.reason,'none');
assert.equal(make(14,[tap(839)]).result.reason,'short');
assert.equal(make(15,[tap(1005)]).result.reason,'late');
assert.equal(make(15,[tap(1140)]).result.reason,'other');
assert.deepEqual(S.probes.map((_,i)=>S.test(i).answer),['yes','no','no','yes']);
const s={id:'00000000-0000-0000-0000-000000000000',format:'T058.1',arm:'A',origin:'participant',
  seen:false,exposure:'fresh',order:[14,15],done:true,rounds:[streak,missed],
  choice:{self:{plan:'split'},fixed:{plan:'join'}},probeOrder:[0,1,2,3],
  diagnosis:S.probes.map((_,id)=>({id,answer:S.test(id).answer}))};
const sum=a=>report(a).cells.reduce((n,r)=>n+r.included,0);
assert.equal(sum([s]),1);
const short={...s,done:false,rounds:[streak]};
assert.equal(sum([short]),0);
assert.equal(sum([short,s,s]),1);assert.equal(report([short,s]).duplicates,1);
assert.equal(report([s]).cells[0].twins,1);
assert.equal(report([s]).cells[0].first.good,1);
assert.equal(report([s]).cells[0].second.follow,1);
assert.equal(report([s]).records[0].rounds[0].notReady,1);
assert.equal(report([s]).cells[0].switchToJoin,1);
assert.deepEqual(Object.keys(report([s],true)[0]),['id','attempt','prediction']);
for(const patch of [{origin:'automation'},{seen:true},{seen:null},{exposure:'unknown'},{exposure:'known'},
  {rounds:[{...streak,interruptions:[['blur',2]]},missed]},
  {rounds:[{...streak,view:[320,600,300,1]},missed]}]){
  assert.equal(sum([{...s,...patch}]),0);
}
const touch=structuredClone(s);touch.rounds[0].presses[0].device='touch';
assert.equal(sum([touch]),0);
for(const change of [a=>a.rounds[0].result.first++,a=>a.rounds[0].presses[0].x=0,
  a=>a.rounds[0].presses[0].ok=true,a=>a.rounds[0].presses[2].tick=600,a=>a.probeOrder.reverse()]){
  const copy=structuredClone(s);change(copy);assert.throws(()=>report([copy]));
}
assert.throws(()=>report([s,{...s,arm:'B'}]));
const t=pack();assert.equal(t[0],986);
for(const [joined,end] of [[false,11.817],[true,11.342]])assert.equal(S.pilot(S.open(15,joined),t).end,end);
assert.deepEqual(Object.keys(examples()),['14','15']);
console.log('OK: synthetic timing, 6 outcomes, replay, 8 exclusions, blind fields, duplicates, corrupt records, 3 fixed clocks');
