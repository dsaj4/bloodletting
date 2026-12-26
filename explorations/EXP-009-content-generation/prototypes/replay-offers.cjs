'use strict';
// Post-hoc transfer test. The policy sees the current offer only. Future supply is audited separately.
const {B,assert,count,run,plans,round}=require('./replay.cjs');
const {plan}=require('./replay-study.cjs');
const {result,match}=require('./replay-fight.js');
const pool=Array.from({length:12},(_,i)=>i+1);
function offers(seed){
  const r=new B.Run(seed);
  const first=r.draw(pool,3),mark=r.draw([1,2])[0];
  r.draw([1,2]);const next=r.draw(pool,3);r.stock();
  return {first,mark,next,shop:r.shelf};
}
const source=o=>o.first.includes(4)?'first':o.next.includes(4)?'next':o.shop.includes(4)?'shop':'miss';
function byStage(seed,style='shield'){
  const a=plan(1,0);
  const temp=style==='shield'?{1:[1,1],2:[2,4],3:[4,4]}:style==='edge'?{1:[4,4],2:[2,4],3:[5,1]}:'base';
  const present=r=>r.acquired.first?'first':r.acquired['5B']?'5B':r.acquired.bell?'bell':temp;
  return {...a,seed,first:r=>r.loot.includes(4)?4:0,
    reward:r=>!r.acquired.first&&r.node.id==='5B'&&r.loot.includes(4)?4:0,
    shop:r=>{
      r.log.shelf=[...r.shelf];
      if(!r.acquired.first&&!r.acquired['5B']&&r.shelf.includes(4)){
        assert(r.buy(r.shelf.indexOf(4)));r.acquired.bell=r.uid;
      }
      a.shop(r);
    },kits:{'5B':present,'8A':present}};
}
function audit(seeds){
  const found={},hist={},firsts={};
  for(const seed of seeds){
    const z=offers(seed),k=source(z);
    hist[k]=(hist[k]||0)+1;
    found[k+'-'+z.mark]??=seed;
    for(const n of z.first)firsts[n+'-'+z.mark]??=seed;
  }
  return {hist,found,firsts};
}
function test(o){
  const info=offers(o.seed);
  return count(plans.map(times=>{
    const r=run({...o,times});
    assert.deepEqual(r.log['1A'],info.first);assert.equal(r.log.mark,info.mark);
    if(r.log['5B'])assert.deepEqual(r.log['5B'],info.next);
    if(r.log.shelf)assert.deepEqual(r.log.shelf,info.shop);
    if(!r.report.win)return r.report.node;
    return result(r.game).shots?'shot':'zero';
  }));
}
function work(){
  const ids=Array.from({length:4096},(_,i)=>i);
  const {hist,found,firsts}=audit(ids);
  assert.equal(Object.keys(found).length,8);assert.equal(Object.keys(firsts).length,24);
  console.log('supply',hist,audit(ids.map(i=>Math.imul(i,0x9e3779b1)>>>0)).hist);
  for(const [k,seed] of Object.entries(found)){
    const values=['base','shield','edge'].map(st=>test(byStage(seed,st)));
    for(const t of values.slice(1))assert.equal(t[k.startsWith('miss')?'shot':'zero'],64);
    console.log(k,seed,values);
  }
  for(let n=1;n<=12;n++){
    const both=[2,1].map(j=>test({...plan(1,n),seed:firsts[n+'-'+j]}));
    console.log(n,both);
  }
  for(const [i,n] of [[0,0],[1,4],[1,8],[2,0],[3,0]]){
    const rows=plans.map(times=>run({...plan(i,n),times}).battles);
    const vals=rows.map(bs=>[round(bs.reduce((z,b)=>z+b.t,0)),bs.reduce((z,b)=>z+b.inputs.length,0)]);
    console.log('combat only',i,n,vals[16],[0,1].map(k=>[Math.min(...vals.map(a=>a[k])),Math.max(...vals.map(a=>a[k]))]));
  }
}
function sameStart(){
  const data={};
  for(const [i,seed] of [23,1,2570].entries()){
    const z=offers(seed);
    assert.deepEqual(z.first,[3,6,8]);assert.equal(z.mark,2);
    for(const [j,temp] of ['base','shield'].entries()){
      const o=byStage(seed,temp),r=run(o),b=r.report;
      assert.equal(b.node,'8A');assert.deepEqual(r.log['1A'],z.first);
      assert.deepEqual(r.log['5B'],z.next);assert.deepEqual(r.log.shelf,z.shop);
      const q=B.enemy('boss'),policy='ready';
      const f=match(b.spec,q,plans[16],policy);
      assert.deepEqual(f.events,b.events);
      data['o'+i+j]={q,hero:b.spec,policy,route:r.path,cash:r.gold,expected:result(f),
        previous:r.battles.slice(0,-1).map(x=>[x.node,round(x.left)]),source:source(z),seed};
    }
  }
  return data;
}
if(require.main===module){
  if(process.argv[2]==='--json')process.stdout.write(JSON.stringify(sameStart()));
  else{
    work();
    const text=require('node:fs').readFileSync(require('node:path').join(__dirname,'replay.html'),'utf8');
    const inline=text.match(/<script id="offers" type="application\/json">([^<]+)<\/script>/);
    assert(inline&&inline[1]===JSON.stringify(sameStart()),'stale offer data');
  }
}
module.exports={offers,byStage,audit,source};
