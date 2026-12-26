'use strict';
// T-052: one factual line after a defeat. No patch to Run or to combat.
const I=require('./growth.cjs');
const {B,assert,tick,round,run,plans,end,shots}=I;
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const Hz=B.HZ;
const base=plans[41];
const originalTip='试试让骨锤直承心血，或在预警时释放护盾。';
const arms={original:originalTip,blank:'',ready:'第二锤蓄满后，直到战败还有 0.33 秒，期间没有释放。',
  trigger:'第一锤把敌心打到 19.76 L，蓄满的右刃随即出手。'};
function purchase(h){
  return h===6?{hammer:h,blade:0,off:'34'}:{hammer:h,blade:5-h,off:''};
}
const at=(ts,k)=>[...new Set([...ts,k/Hz])].sort((a,b)=>a-b);
// Valid only for this reached 6A layout. Every extra inspection is scheduled
// relative to that attempt's own readiness. No future inputs are observed.
function plan(ts,where='same',delay=30){
  if(where==='same')return ts;
  assert(['first','second'].includes(where));
  const ready=where==='first'?600:tick(ts.find(t=>tick(t)>=600))+360;
  return at(ts,ready+delay);
}
function journey(h=6,i=41,where='same',delay=30,boss='blade',ts=plans[i]){
  return run({...purchase(h),boss},plan(ts,where,delay),ts);
}
const own=(r,type)=>r.events.filter(e=>e.type===type&&!e.side);
function events(b){
  const ready=own(b,'ready'),fire=own(b,'fire');
  const right=b.events.find(e=>e.side&&e.uid===2&&e.type==='fire');
  const first=fire[0],next=fire[1];
  return {first:first&&tick(first.t),second:next&&tick(next.t),
    ready:ready[1]&&tick(ready[1].t),right:right&&tick(right.t),stop:tick(b.t)};
}
function replay(b,inputs=b.inputs){
  const f=B.fight(b.spec,B.enemy(B.nodes[b.node].type));
  for(const step of inputs){
    f.advance(step.t);
    if(!f.done)f.click(step.uid);
  }
  if(!f.done)f.advance(80);
  assert(f.done);
  return f;
}
function check(b){
  const f=replay(b);
  assert.equal(f.t,b.t);
  assert.deepEqual(f.events,b.events);
  assert.deepEqual(f.inputs,b.inputs);
  assert.deepEqual(f.me.ledger,b.me);
  assert.equal(f.win,b.win);
  return f;
}
// These two predicates describe the 6A hammer + fang setup ONLY.
// The timing line requires an actual unused second refill, not a projected one.
function eligibility(b){
  assert.equal(b.node,'6A');
  const a=events(b),fire=own(b,'fire')[0];
  const ready=!!(a.ready!==undefined&&!a.second&&a.ready<a.stop);
  let trigger=false;
  if(fire&&fire.enemy<20-1e-8&&fire.enemy+fire.damage>=20-1e-8&&a.right===a.first){
    const shadow=B.fight(b.spec,B.enemy('rush'));
    shadow.advance(fire.t);
    assert(B.full(shadow.foe.byId[2])&&!shadow.done);
    assert(!shadow.events.some(e=>e.side&&e.type==='fire'&&e.uid===2));
    assert(shadow.foe.hp>=20-1e-8);
    trigger=b.events.indexOf(fire)<b.events.findIndex(e=>e.side&&e.uid===2&&e.type==='fire');
  }
  return {ready,trigger};
}
function report(){
  const b=journey().battles[2],f=check(b),fire=own(b,'fire')[0],e=events(b);
  assert.deepEqual(eligibility(b),{ready:true,trigger:true});
  assert.equal(b.inputs.length,1);
  assert.equal(e.first,612);assert.equal(e.ready,972);assert.equal(e.stop,1012);
  assert.equal(fire.enemy.toFixed(2),'19.76');
  assert.equal(((e.stop-e.ready)/Hz).toFixed(2),'0.33');
  assert.equal(b.events.filter(v=>v.side&&v.type==='warn').length,0);
  assert(!b.spec.items.some(p=>B.cards[p.n].shield));
  assert.equal(b.events[0].rates[2],2.4);
  const code=readFileSync(resolve(__dirname,'../../../prototypes/first-playable/src/game.js'),'utf8');
  assert(code.includes(originalTip)&&code.includes('l.damage>0?')&&b.me.damage>0&&!b.me.overflow);
  const fmt=n=>Number(n.toFixed(1));
  const stats=[b.start,b.me.heart,b.me.damage,b.me.overflow,b.me.heal,b.left].map(fmt);
  const g=f.me.byId[2];
  return {stats,spec:b.spec,summary:{hit:fmt(g.stat.hit),heal:fmt(g.stat.heal),used:g.stat.used,shield:fmt(b.me.absorbed)},
    time:b.t.toFixed(2),trace:f.trace.map(row=>row.map(round)),fires:own(b,'fire').map(x=>tick(x.t)),arms};
}
function twins(){
  const shift=base.map(q=>tick(q)===964?957/Hz:q);
  const twins=[base,shift].map(ts=>[ts,at(ts,600),at(ts,1002)].map(t=>run(purchase(6),t,base)));
  assert.deepEqual(twins[0][0].battles,twins[1][0].battles);
  const result=twins.map(set=>set.map(r=>[end(r),events(r.battles[2])]));
  assert.equal(result[0][1][0],'zero');assert.equal(result[1][1][0],'6A');
  for(const set of result)assert.equal(set[2][0],'zero');
  return result;
}
function earlierBoss(){
  // Fix the actual 8A entry. Try all legal advances of either of the two presses,
  // and release any third refill immediately if it appears before death.
  const b=journey(4,41,'same',30,'fang').battles[3];
  check(b);assert(!b.win);
  const [a,z]=b.inputs.map(x=>tick(x.t));
  let tried=0,wins=0,third=0;
  const stops=new Set();
  for(let x=600;x<=a;x++)for(let y=x+360;y<=z;y++){
    const f=B.fight(b.spec,B.enemy('boss'));
    f.advance(x/Hz);assert(f.click(2));
    f.advance(y/Hz);assert(f.click(2));
    f.advance(20);
    // Reject the proof if a third opportunity arises.
    assert(f.done);if(own(f,'ready').length>2)third++;
    stops.add(tick(f.t));tried++;wins+=+f.win;
  }
  assert.equal(third,0);assert.equal(wins,0);
  return {start:round(b.start),a,z,tried,wins,third,stops:[...stops],foeLeft:round(replay(b).foe.hp)};
}
function inspect50(){
  const b=journey(5,49).battles[2],f=B.fight(b.spec,B.enemy('rush'));
  const state=()=>[tick(f.t),round(f.foe.hp),f.foe.hp.toFixed(1),f.events.some(e=>e.side&&e.uid===2&&e.type==='fire')];
  f.advance(650/Hz);assert(f.click(2));const at=state();f.advance(651/Hz);
  const pair=[at,state()];
  assert.deepEqual(pair,[[650,20,'20.0',false],[651,19.98,'20.0',true]]);
  assert.deepEqual(eligibility(b),{ready:true,trigger:false});
  return pair;
}
if(require.main===module){
  const {stats,summary,time,fires}=report();
  console.log(JSON.stringify({stats,summary,time,fires,twins:twins(),boss:earlierBoss(),hud:inspect50()}));
}
module.exports={...I,report,arms,plan,purchase,journey,events,replay,check,eligibility,twins,earlierBoss,inspect50};
