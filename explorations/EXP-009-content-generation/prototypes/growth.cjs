'use strict';
// T-051. Reuse real stages and purchases. Alter only player choices.
// Index 41 is the 42nd control schedule. Times are seconds at 120 ticks/s.
const I=require('./path.cjs');
const {B,assert,play,melt,route,plans,standard,brief,end,round,count}=I;
const {example}=require('./path-batch.cjs');
const H=B.HZ,focus=41;
const tick=t=>Math.round(t*H);
const get=(r,id)=>r.battles.find(b=>b.node===id);
function timing(times,policy='ready'){
  if(policy==='ready')return times;
  const list=times.slice(),i=list.findIndex(t=>t>=5);
  assert(i>=0);
  if(policy==='skip')list.splice(i,1);
  else {
    // One EXTRA inspection, using only the actual first release and the 3s submerged refill.
    // The check is a player action, not an automatic attack or input queue.
    assert(Number.isInteger(policy)&&policy>=0);
    list.push(list[i]+3+policy/H);list.sort((a,b)=>a-b);
  }
  return list;
}
function run(o={},times=plans[focus],last=times){
  const {hammer=6,blade=0,seed=345,enemy='6A',first=1,history='hold',past=plans[57],
    setup='fang',off='34',boss='blade',policy='ready'}=o;
  const r=new B.Run(seed);r.acquired={};r.log={};
  for(const id of ['1A','2A','3B','4A','5A',enemy,'7A','8A']){
    assert(r.enter(id));
    if(r.stage==='prep'){
      const lever={1:'direct',3:history,6:setup,8:boss}[id[0]];
      const schedule=id==='1A'?standard:id==='3B'?past:id==='8A'?last:timing(times,policy);
      const piece=lever==='fang'?'gift':lever;
      play(r,'base',schedule,id==='6B'?'clear':'ready',s=>I.arrange(s,{},piece));
      if(r.stage==='end')return r;
      r.log[id]=[...r.loot];
      const n=id==='1A'?first:id==='3B'?8:0;
      assert(r.reward(n));
      if(n)r.acquired[id==='1A'?'first':id]=r.uid;
      if(r.stage==='bonus')assert(r.improve(0));
    }else if(id==='2A'){
      assert(r.refine(1,'pierce'));assert(r.leave());
    }else if(id==='4A'){
      r.log.mark=[...r.mark];assert(r.replace(0,1)&&r.confirm()&&r.leave());
    }else if(id==='5A'){
      for(const uid of off)melt(r,+uid);
      r.log.wallet=r.gold;
      for(const [uid,n] of [[2,hammer],[1,blade]])for(let i=0;i<n;i++)assert(r.refine(uid,'hit'));
      r.log.walletAfter=r.gold;assert(r.leave());
    }else {assert.equal(id,'7A');assert(r.refine(2,'hit'))}
  }
  return r;
}
function many(o={},cross=false){
  return plans.map((t,i)=>run(o,t,cross?plans[(i*23+5)%64]:t));
}
const results=rs=>count(rs.map(end));
const score=rs=>[rs.filter(r=>r.report.win).length,rs.filter(r=>end(r)==='zero').length];
function shots(b){
  return b.events.filter(e=>e.type==='fire').map(e=>[tick(e.t),e.side,e.uid,e.hit,e.healed,round(e.enemy)]);
}
function clock(r){
  const b=r.battles[2];
  return {actions:shots(b),ready:b.events.filter(e=>!e.side&&e.type==='ready').map(e=>tick(e.t)),
    stop:tick(b.t),left:round(b.left),reason:b.reason,finish:end(r),boss:r.battles[3]?shots(r.battles[3]):[]};
}
// Reconstruct only the post-release input boundary with a genuine reached 6A spec.
// The hero and enemy still run on the unmodified clock, including natural loss.
function resolve(spec,first,second){
  const f=B.fight(spec,B.enemy('rush'));
  f.advance(first/H);assert(f.click(2));
  f.advance(second/H);
  if(!f.done)assert(f.click(2));
  if(!f.done)f.advance(30);
  return f;
}
function windowAt(hammer,at=612){
  const b=run({hammer}).battles[2],f=resolve(b.spec,at,30*H);
  const full=f.events.filter(e=>!e.side&&e.type==='ready')[1];
  const awake=f.events.find(e=>e.side&&e.type==='fire'&&e.uid===2);
  const start=tick(full.t),stop=tick(f.t);
  assert(resolve(b.spec,at,start).win);
  assert(resolve(b.spec,at,stop-1).win);
  assert(!resolve(b.spec,at,stop).win);
  return {hammer,at,wake:tick(awake.t),start,stop,n:stop-start,cause:f.reason};
}
function compare(){
  const base=many(),skip=many({policy:'skip'}),fork=many({hammer:4,blade:2});
  const both=base.map((r,i)=>end(r)+'/'+end(skip[i]));
  for(const [i,t] of plans.entries()){
    const old=route(example('early',8),t);
    assert.deepEqual(brief(old),brief(base[i]));
    assert.deepEqual(shots(old.battles[2]),shots(base[i].battles[2]));
    if(old.report.win)assert.deepEqual(shots(old.battles[3]),shots(fork[i].battles[3]));
  }
  const alarm=[0,24,30,39,40].map(policy=>[policy,results(many({policy}))]);
  const widths=[4,5,6].map(hammer=>windowAt(hammer));
  const controls=[
    {setup:'blade'},{setup:'hammer'},
    {setup:'shield',off:'14',boss:'fang'},
    {setup:()=>({3:[1,1],2:[2,1],5:[4,1]}),off:'14',boss:'fang'},
    {hammer:5,off:'4',setup:()=>({3:[1,1],2:[2,1],5:[4,1]})}
  ].map(c=>results(many(c)));
  const stats=[4,5,6].map(hammer=>{
    const rs=many({hammer});
    const labels=rs.map(r=>{
      const x=shots(r.battles[2]),first=x.find(a=>!a[1]),trigger=x.find(a=>a[1]&&a[2]===2);
      return [first[0]===trigger[0],first[5],!r.report.win];
    });
    return [hammer,labels.filter(a=>a[0]).length,labels.filter(a=>a[0]&&a[2]).length,
      labels.filter(a=>!a[0]&&a[2]).length,labels.filter(a=>a[0]&&+a[1].toFixed(1)===20).length];
  });
  return {base:results(base),split:results(fork),skip:count(both),skipExample:clock(skip[focus]),
    alarm,widths,controls,stats};
}
if(require.main===module)console.log(JSON.stringify(compare()));
module.exports={...I,run,many,results,score,shots,clock,timing,windowAt,resolve,compare,tick,focus};
